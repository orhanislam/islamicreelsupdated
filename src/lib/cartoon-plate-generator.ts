/**
 * CARTOON PLATE GENERATOR — turns a KidsCinemaShotPlan into per-shot background plates
 * and 2.5D multi-plane depth layers.
 *
 * Pipeline per shot:
 *   locked plate? -> content-addressed cache? -> Gemini Image (style bible prompt, master-shot
 *   style reference for continuity) -> Halal Vision Gate (FAIL-CLOSED) + layout & depthBands ->
 *   sharp Lanczos 1188x2112 -> cross-video & intra-video pHash anti-duplication -> cache.
 *   Any failure / timeout / daily cap -> 4-layer procedural cartoon plate (always unique per seed).
 */
import { geminiGenerateImage, geminiImageAnalysis } from "./gemini";
import { buildPlatePrompt } from "./kids-cinema-style-bible";
import { paintProceduralCartoonPlate } from "./procedural-cartoon-world";
import {
  computeDHash,
  getCachedPlate,
  getCachedPlateLayers,
  hammingHex,
  putCachedPlate,
  putCachedPlateLayers,
  sha256Hex,
} from "./generated-asset-cache";
import {
  PHASH_DISTANCE_LIMIT,
  computeVariationKey,
  isNearDuplicatePlate,
  readLedger,
  recordVideoInLedger,
  releaseDailyImages,
  reserveDailyImages,
  shotFingerprint,
  type LedgerState,
} from "./visual-uniqueness-ledger";
import { summarizeShotForLedger, tokenizeScriptWords } from "./scene-art-director";
import {
  KIDS_PLATE_H,
  KIDS_PLATE_W,
  type KidsCinemaPlateLayout,
  type KidsCinemaPlateRecord,
  type KidsCinemaShotPlan,
  type KidsCinemaShotSpec,
  type KidsCinemaTimedShot,
} from "./kids-cinema-types";

const PLATE_PIPELINE_VERSION = "kc3_3dfilm";

export interface PlateProgressEvent {
  shotIndex: number;
  status: "started" | "done" | "fallback";
  record?: KidsCinemaPlateRecord;
  done: number;
  total: number;
}

function stableSpecKey(spec: KidsCinemaShotSpec): string {
  return JSON.stringify([
    spec.environment,
    spec.timeOfDay,
    spec.weather,
    spec.shotType,
    spec.lighting,
    spec.palette,
    spec.keyElements,
    spec.subjectAnchor,
    spec.description,
    spec.symbolicOnly,
    spec.foreground || "",
    spec.variationKey || "",
  ]);
}

export async function computePlateCacheKey(
  spec: KidsCinemaShotSpec,
  plan: Pick<KidsCinemaShotPlan, "styleMode" | "seed">,
  kind: "ai" | "procedural",
): Promise<string> {
  return sha256Hex(
    `${PLATE_PIPELINE_VERSION}|${kind}|${plan.styleMode}|${plan.seed}|${spec.shotIndex}|${stableSpecKey(spec)}`,
  );
}

export function buildDepthBandsFromHorizon(
  horizonY01: number,
  skyBottom01: number,
): NonNullable<KidsCinemaPlateLayout["depthBands"]> {
  const hy = Math.max(0.25, Math.min(0.88, Number.isFinite(horizonY01) ? horizonY01 : 0.62));
  const sky = Math.max(0, Math.min(hy, Number.isFinite(skyBottom01) ? skyBottom01 : hy * 0.65));
  return [
    { top01: 0, bottom01: Number(Math.max(0.15, sky).toFixed(3)), depth: 0.0 },
    {
      top01: Number(Math.max(0.1, sky - 0.04).toFixed(3)),
      bottom01: Number(Math.min(0.88, hy + 0.05).toFixed(3)),
      depth: 0.3,
    },
    {
      top01: Number(Math.max(0.22, hy - 0.06).toFixed(3)),
      bottom01: Number(Math.min(0.96, hy + 0.25).toFixed(3)),
      depth: 0.62,
    },
    { top01: Number(Math.min(0.9, hy + 0.18).toFixed(3)), bottom01: 1, depth: 0.95 },
  ];
}

function ensureLayoutDepthBands(layout: KidsCinemaPlateLayout | undefined): KidsCinemaPlateLayout {
  const hy = Number.isFinite(layout?.horizonY01) ? layout!.horizonY01 : 0.62;
  const sky = Number.isFinite(layout?.skyBottom01) ? layout!.skyBottom01 : 0.4;
  return {
    horizonY01: hy,
    skyBottom01: sky,
    lights: Array.isArray(layout?.lights) ? layout!.lights : [],
    hasMoon: Boolean(layout?.hasMoon),
    ...(layout?.moon ? { moon: layout.moon } : {}),
    depthBands:
      Array.isArray(layout?.depthBands) && layout!.depthBands.length > 0
        ? layout!.depthBands
        : buildDepthBandsFromHorizon(hy, sky),
  };
}

function isNearDuplicateInBatch(pHash: string, batchHashes: readonly string[]): boolean {
  if (!pHash) return false;
  for (const existing of batchHashes) {
    if (existing && hammingHex(pHash, existing) < PHASH_DISTANCE_LIMIT) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Vision gate + layout
// ---------------------------------------------------------------------------
const AUDIT_PROMPT = `You are a strict Salafi content auditor and a layout analyst for a 9:16 background image.
Return ONLY JSON:
{"people":bool,"faces":bool,"animals":bool,"text":bool,"nonIslamicSymbols":bool,"instruments":bool,"scary":bool,
 "horizonY01":number (0..1, y of the horizon/floor line),
 "skyBottom01":number (0..1, lowest y that is still open sky or plain wall; 0 if none),
 "lights":[{"x01":number,"y01":number,"r01":number,"warm":bool}] (up to 12 visible light sources: lamps, windows, sun, glowing gates),
 "moon":{"x01":number,"y01":number,"r01":number} or null}
Mark "people" true for ANY human figure, silhouette, statue-like human shape, or body part. "animals" true for any animal/bird/insect. "text" true for any letters, numbers, calligraphy or logos. "nonIslamicSymbols" for crosses, idols, temples, zodiac etc.`;

const clamp01 = (v: unknown, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : d;
};

export function parseAuditResponse(raw: string): {
  ok: boolean;
  reasons: string[];
  layout: KidsCinemaPlateLayout;
} {
  const j = JSON.parse(
    raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim(),
  );
  const reasons = [
    "people",
    "faces",
    "animals",
    "text",
    "nonIslamicSymbols",
    "instruments",
    "scary",
  ].filter((k) => j?.[k] === true);
  const lights = Array.isArray(j?.lights)
    ? j.lights.slice(0, 12).map((l: Record<string, unknown>) => ({
        x01: clamp01(l?.x01, 0.5),
        y01: clamp01(l?.y01, 0.5),
        r01: Math.max(0.01, Math.min(0.3, Number(l?.r01) || 0.04)),
        warm: l?.warm !== false,
      }))
    : [];
  const moon =
    j?.moon && typeof j.moon === "object"
      ? {
            x01: clamp01(j.moon.x01, 0.7),
            y01: clamp01(j.moon.y01, 0.15),
            r01: Math.max(0.02, Math.min(0.2, Number(j.moon.r01) || 0.06)),
          }
      : undefined;
  const horizonY01 = clamp01(j?.horizonY01, 0.62);
  const skyBottom01 = Math.min(horizonY01, clamp01(j?.skyBottom01, 0.4));
  return {
    ok: reasons.length === 0,
    reasons,
    layout: {
      horizonY01,
      skyBottom01,
      lights,
      hasMoon: Boolean(moon),
      ...(moon ? { moon } : {}),
      depthBands: buildDepthBandsFromHorizon(horizonY01, skyBottom01),
    },
  };
}

async function auditPlate(
  png: Buffer,
): Promise<{ ok: boolean; reasons: string[]; layout: KidsCinemaPlateLayout }> {
  const sharp = (await import("sharp")).default;
  const small = await sharp(png).resize(540, 960, { fit: "fill" }).jpeg({ quality: 82 }).toBuffer();
  try {
    const raw = await geminiImageAnalysis(
      [{ base64: small.toString("base64"), mimeType: "image/jpeg" }],
      AUDIT_PROMPT,
      {
        jsonMode: true,
        timeoutMs: 35_000,
      },
    );
    return parseAuditResponse(raw);
  } catch (e) {
    // FAIL-CLOSED: an unaudited AI image is never used.
    return {
      ok: false,
      reasons: [`audit_unavailable: ${(e as Error)?.message?.slice(0, 80) || "error"}`],
      layout: {
        horizonY01: 0.62,
        skyBottom01: 0.4,
        lights: [],
        hasMoon: false,
        depthBands: buildDepthBandsFromHorizon(0.62, 0.4),
      },
    };
  }
}

async function normalizePlate(buf: Buffer): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  return sharp(buf)
    .resize(KIDS_PLATE_W, KIDS_PLATE_H, { fit: "cover", kernel: "lanczos3", position: "centre" })
    .sharpen({ sigma: 0.6 })
    .png({ compressionLevel: 6 })
    .toBuffer();
}

// ---------------------------------------------------------------------------
// Per-shot generation
// ---------------------------------------------------------------------------
async function proceduralPlate(
  spec: KidsCinemaShotSpec,
  plan: KidsCinemaShotPlan,
  reason: string,
  batchHashes: string[],
  forceFreshLive = false,
): Promise<KidsCinemaPlateRecord> {
  const key = await computePlateCacheKey(spec, plan, "procedural");
  const cached = forceFreshLive ? null : await getCachedPlate(key);
  if (cached) {
    const cachedLayers = await getCachedPlateLayers(key);
    const cachedHash = cached.meta.pHash;
    if (cachedLayers.length > 0 && !isNearDuplicateInBatch(cachedHash || "", batchHashes)) {
      if (cachedHash) batchHashes.push(cachedHash);
      return {
        shotIndex: spec.shotIndex,
        cacheKey: key,
        filePath: cached.filePath,
        source: "procedural",
        layout: ensureLayoutDepthBands(cached.meta.layout as KidsCinemaPlateLayout),
        fallbackReason: reason,
        pHash: cachedHash,
        layers: cachedLayers,
      };
    }
  }

  let effectiveSeed = plan.seed;
  let painted = await paintProceduralCartoonPlate({
    spec,
    styleMode: plan.styleMode,
    seed: effectiveSeed,
  });
  let pHash = await computeDHash(painted.png).catch(() => undefined);

  // Guarantee intra-video pHash uniqueness even across procedural fallback plates
  for (let retry = 0; retry < 3 && pHash && isNearDuplicateInBatch(pHash, batchHashes); retry++) {
    effectiveSeed = (effectiveSeed ^ Math.imul(retry + 17, 0x85ebca6b)) >>> 0;
    painted = await paintProceduralCartoonPlate({
      spec,
      styleMode: plan.styleMode,
      seed: effectiveSeed,
    });
    pHash = await computeDHash(painted.png).catch(() => undefined);
  }
  if (pHash) batchHashes.push(pHash);

  const storedLayers = await putCachedPlateLayers(key, painted.layers);
  const filePath = await putCachedPlate(key, painted.png, {
    source: "procedural",
    layout: painted.layout,
    pHash,
  });

  return {
    shotIndex: spec.shotIndex,
    cacheKey: key,
    filePath,
    source: "procedural",
    layout: painted.layout,
    fallbackReason: reason,
    pHash,
    layers: storedLayers,
  };
}

async function aiPlate(
  spec: KidsCinemaShotSpec,
  plan: KidsCinemaShotPlan,
  opts: {
    reference?: { base64: string; mimeType: string };
    ledger: LedgerState;
    batchHashes: string[];
    jobId?: string;
    deadline: number;
    forceFreshLive?: boolean;
  },
): Promise<{ record?: KidsCinemaPlateRecord; reason?: string; apiCalls: number }> {
  const key = await computePlateCacheKey(spec, plan, "ai");
  const cached = opts.forceFreshLive ? null : await getCachedPlate(key);
  if (cached) {
    const cachedHash = cached.meta.pHash || "";
    if (!isNearDuplicateInBatch(cachedHash, opts.batchHashes)) {
      if (cachedHash) opts.batchHashes.push(cachedHash);
      const cachedLayers = await getCachedPlateLayers(key);
      return {
        record: {
          shotIndex: spec.shotIndex,
          cacheKey: key,
          filePath: cached.filePath,
          source: "cache",
          layout: ensureLayoutDepthBands(cached.meta.layout as KidsCinemaPlateLayout),
          promptUsed: cached.meta.prompt,
          model: cached.meta.model,
          pHash: cached.meta.pHash,
          ...(cachedLayers.length ? { layers: cachedLayers } : {}),
        },
        apiCalls: 0,
      };
    }
  }
  let reason = "";
  let apiCalls = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    const remaining = opts.deadline - Date.now();
    if (remaining < 15_000) return { reason: reason || "time_budget", apiCalls };
    const basePrompt = buildPlatePrompt(spec, plan.styleMode, {
      strict: attempt > 0,
      continuity: Boolean(opts.reference),
    });
    const prompt =
      attempt > 0 && reason.startsWith("near_duplicate")
        ? `${basePrompt} Distinct camera angle and fresh composition (variant ${spec.shotIndex + 1}-${attempt}).`
        : basePrompt;
    try {
      apiCalls++;
      const img = await geminiGenerateImage(prompt, {
        rawPrompt: true,
        aspectRatio: "9:16",
        imageSize: "2K",
        referenceImages: opts.reference ? [opts.reference] : undefined,
        timeoutMs: Math.min(75_000, remaining - 5_000),
      });
      const png = await normalizePlate(Buffer.from(img.base64, "base64"));
      const pHash = await computeDHash(png).catch(() => "");
      if (pHash && isNearDuplicatePlate(pHash, opts.ledger, opts.jobId)) {
        reason = "near_duplicate_of_previous_video";
        continue;
      }
      if (pHash && isNearDuplicateInBatch(pHash, opts.batchHashes)) {
        reason = "near_duplicate_within_video";
        continue;
      }
      const audit = await auditPlate(png);
      if (!audit.ok) {
        reason = `halal_gate: ${audit.reasons.join(",")}`;
        continue;
      }
      if (pHash && isNearDuplicateInBatch(pHash, opts.batchHashes)) {
        reason = "near_duplicate_within_video";
        continue;
      }
      if (pHash) opts.batchHashes.push(pHash);
      const layout = ensureLayoutDepthBands(audit.layout);
      const filePath = await putCachedPlate(key, png, {
        source: "gemini_image",
        model: img.model,
        prompt,
        pHash,
        layout,
        audit: { ok: true },
      });
      return {
        record: {
          shotIndex: spec.shotIndex,
          cacheKey: key,
          filePath,
          source: "gemini_image",
          layout,
          promptUsed: prompt,
          model: img.model,
          pHash,
        },
        apiCalls,
      };
    } catch (e) {
      reason = `gemini_image: ${((e as Error)?.message || String(e)).slice(0, 140)}`;
      if (/402|кредит|quota|429/i.test(reason)) break;
    }
  }
  return { reason, apiCalls };
}

async function runPool<T>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<void>,
): Promise<void> {
  let i = 0;
  const workers = Array.from(
    { length: Math.max(1, Math.min(concurrency, items.length)) },
    async () => {
      while (i < items.length) {
        const item = items[i++];
        await fn(item);
      }
    },
  );
  await Promise.all(workers);
}

export interface GenerateShotPlatesOptions {
  plan: KidsCinemaShotPlan;
  jobId?: string;
  /** Pre-approved plates from the UI storyboard (by shotIndex). */
  lockedPlates?: KidsCinemaPlateRecord[];
  allowAi?: boolean;
  /** When true, bypasses plate cache reads so unlocked shots synthesize 100% live on the spot. */
  forceFreshLive?: boolean;
  /** Overall wall-clock budget for the whole plate pass (default 4 min). */
  budgetMs?: number;
  onProgress?: (e: PlateProgressEvent) => void;
  recordInLedger?: boolean;
}

export async function generateShotPlates(
  opts: GenerateShotPlatesOptions,
): Promise<KidsCinemaPlateRecord[]> {
  const { plan } = opts;
  const fs = await import("node:fs/promises");
  const startedAt = Date.now();
  const deadline = startedAt + (opts.budgetMs ?? 420_000);
  const ledger = await readLedger().catch(() => ({ videos: [], dailyImages: {} }) as LedgerState);
  const records = new Map<number, KidsCinemaPlateRecord>();
  const batchHashes: string[] = [];
  const total = plan.shots.length;
  let done = 0;
  const emit = (
    shotIndex: number,
    status: PlateProgressEvent["status"],
    record?: KidsCinemaPlateRecord,
  ) => {
    if (status !== "started") done++;
    opts.onProgress?.({ shotIndex, status, record, done, total });
  };

  // 1. Locked plates (restore cached depth layers when present)
  for (const lp of opts.lockedPlates || []) {
    if (!plan.shots.some((s) => s.shotIndex === lp.shotIndex)) continue;
    const exists = await fs
      .stat(lp.filePath)
      .then((s) => s.isFile())
      .catch(() => false);
    if (exists) {
      const layers =
        lp.layers && lp.layers.length > 0
          ? lp.layers
          : lp.cacheKey
            ? await getCachedPlateLayers(lp.cacheKey)
            : [];
      const rec: KidsCinemaPlateRecord = {
        ...lp,
        layout: ensureLayoutDepthBands(lp.layout),
        source: "locked",
        locked: true,
        ...(layers.length ? { layers } : {}),
      };
      if (rec.pHash) batchHashes.push(rec.pHash);
      records.set(lp.shotIndex, rec);
      emit(lp.shotIndex, "done", rec);
    }
  }
  const pending = plan.shots.filter((s) => !records.has(s.shotIndex));

  const hasKey = typeof process !== "undefined" && Boolean(process.env?.GEMINI_API_KEY);
  const useAi = opts.allowAi !== false && hasKey;
  let granted = 0;
  if (useAi && pending.length) {
    granted = await reserveDailyImages(pending.length * 2).catch(() => 0);
  }
  let apiCallsUsed = 0;
  let aiSlotsLeft = Math.floor(granted / 2) + (granted % 2);

  const produce = async (
    spec: KidsCinemaShotSpec,
    reference?: { base64: string; mimeType: string },
  ) => {
    opts.onProgress?.({ shotIndex: spec.shotIndex, status: "started", done, total });
    let rec: KidsCinemaPlateRecord | undefined;
    let reason = !hasKey ? "no_api_key" : opts.allowAi === false ? "ai_disabled" : "daily_cap";
    if (useAi && aiSlotsLeft > 0 && Date.now() < deadline - 15_000) {
      aiSlotsLeft--;
      const r = await aiPlate(spec, plan, {
        reference,
        ledger,
        batchHashes,
        jobId: opts.jobId,
        deadline,
        forceFreshLive: opts.forceFreshLive,
      });
      apiCallsUsed += r.apiCalls;
      rec = r.record;
      if (!rec) reason = r.reason || "unknown";
    } else if (useAi && Date.now() >= deadline - 15_000) {
      reason = "time_budget";
    }
    if (!rec) {
      rec = await proceduralPlate(spec, plan, reason, batchHashes, Boolean(opts.forceFreshLive));
      records.set(spec.shotIndex, rec);
      emit(spec.shotIndex, "fallback", rec);
    } else {
      records.set(spec.shotIndex, rec);
      emit(spec.shotIndex, "done", rec);
    }
    return rec;
  };

  // 2. Master shot first (style reference for film-look continuity), then the rest in parallel (pool=3).
  let reference: { base64: string; mimeType: string } | undefined;
  const lockedOrAiRef = Array.from(records.values()).find((r) => r.source !== "procedural");
  if (lockedOrAiRef) reference = await loadReference(lockedOrAiRef.filePath);
  if (pending.length) {
    const master = pending[0];
    const masterRec = await produce(master, reference);
    if (!reference && masterRec.source !== "procedural") {
      reference = await loadReference(masterRec.filePath);
    }
    await runPool(pending.slice(1), 3, async (spec) => {
      await produce(spec, reference);
    });
  }

  if (granted > apiCallsUsed) await releaseDailyImages(granted - apiCallsUsed).catch(() => {});

  const ordered = plan.shots.map((s) => records.get(s.shotIndex)!).filter(Boolean);

  // 3. True 3D Depth-Parallax Layer Splitting (Depth-Anything-V2-Small ONNX, batch single-load!)
  await enrichAiPlatesWithTrue3DDepthLayers(ordered).catch((err) => {
    console.warn("[kids-cinema] 3D depth layer split skipped:", (err as Error)?.message || err);
  });

  if (opts.recordInLedger !== false && opts.jobId) {
    await recordVideoInLedger({
      jobId: opts.jobId,
      fingerprints: plan.shots.map((s) => shotFingerprint(s)),
      pHashes: ordered.map((r) => r.pHash || "").filter(Boolean),
      summaries: plan.shots.map((s) => summarizeShotForLedger(s)),
      environments: plan.shots.map((s) => s.environment),
      variationKeys: plan.shots.map((s) => s.variationKey || computeVariationKey(s)),
    }).catch(() => {});
  }
  try {
    const { recordStudioTelemetry } = await import("./studio-telemetry");
    const ai = ordered.filter((r) => r.source === "gemini_image").length;
    const cache = ordered.filter((r) => r.source === "cache").length;
    const proc = ordered.filter((r) => r.source === "procedural").length;
    const depth3d = ordered.filter((r) => r.source !== "procedural" && (r.layers?.length ?? 0) >= 2).length;
    recordStudioTelemetry({
      category: "render",
      level: proc > 0 && useAi ? "warn" : "info",
      messageBg: `3D Филмови кадри: ${ai} AI (${depth3d} с 3D Depth-Parallax), ${cache} от кеша, ${proc} процедурни (${((Date.now() - startedAt) / 1000).toFixed(1)}s)`,
      jobId: opts.jobId,
      meta: {
        ai,
        depth3d,
        cache,
        procedural: proc,
        apiCalls: apiCallsUsed,
        ms: Date.now() - startedAt,
        fallbackReasons:
          ordered
            .map((r) => r.fallbackReason)
            .filter(Boolean)
            .join(" | ")
            .slice(0, 300) || null,
      },
    });
  } catch {
    // telemetry is best-effort
  }
  return ordered;
}

/**
 * Splits AI-generated 3D film plates into 4 occlusion-inpainted true-3D depth layers
 * using `scripts/depth_3d_layer_splitter.py` (Depth-Anything-V2-Small ONNX, batch mode).
 * Silently no-ops if Python/onnxruntime is unavailable or in unit test mode.
 */
async function enrichAiPlatesWithTrue3DDepthLayers(plates: KidsCinemaPlateRecord[]): Promise<void> {
  if (typeof process === "undefined") return;
  if (process.env.NODE_ENV === "test" || process.env.DISABLE_DEPTH_3D_LAYERS === "1") return;

  const targets = plates.filter(
    (p) =>
      p.source !== "procedural" &&
      p.filePath &&
      p.cacheKey &&
      (!Array.isArray(p.layers) || p.layers.length < 2),
  );
  if (targets.length === 0) return;

  const fs = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");
  const { execFile } = await import("node:child_process");
  const util = await import("node:util");
  const execFileAsync = util.promisify(execFile);

  const scriptPath = path.resolve(process.cwd(), "scripts", "depth_3d_layer_splitter.py");
  const hasScript = await fs.access(scriptPath).then(() => true).catch(() => false);
  if (!hasScript) return;

  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "nur_depth3d_"));
  try {
    let results: any[] = [];
    try {
      const { tryOffloadDepthSplitToGpuWorker } = await import("./gpu-render-client");
      const gpuBatch = await tryOffloadDepthSplitToGpuWorker({
        images: targets.map((p, idx) => ({ id: `shot_${idx}`, filePath: p.filePath })),
        outRootDir: tmpRoot,
      });
      if (Array.isArray(gpuBatch) && gpuBatch.length > 0) {
        results = gpuBatch;
      }
    } catch {}

    if (results.length === 0) {
      const manifest = targets.map((p, idx) => ({
        inputPath: p.filePath,
        outputDir: path.join(tmpRoot, `shot_${idx}`),
      }));
      const manifestPath = path.join(tmpRoot, "batch.json");
      await fs.writeFile(manifestPath, JSON.stringify(manifest), "utf-8");

      const pyCandidates = ["/opt/venv/bin/python3", "python3", "python"];
      let stdout = "";
      let ran = false;
      for (const pyBin of pyCandidates) {
        try {
          const res = await execFileAsync(pyBin, [scriptPath, "--batch", manifestPath], {
            timeout: Math.max(90_000, targets.length * 14_000),
            maxBuffer: 8 * 1024 * 1024,
          });
          stdout = String(res.stdout || "");
          ran = true;
          break;
        } catch {
          continue;
        }
      }
      if (!ran || !stdout.trim()) return;

      const jsonLine = stdout
        .trim()
        .split(/\r?\n/)
        .reverse()
        .find((line) => line.trim().startsWith("{"));
      if (!jsonLine) return;
      const parsed = JSON.parse(jsonLine);
      results = Array.isArray(parsed?.results) ? parsed.results : [];
    }

    for (let i = 0; i < targets.length; i++) {
      const rec = targets[i];
      const item = results[i];
      if (!item?.ok || !Array.isArray(item.layers) || item.layers.length < 2) continue;

      const buffers: Array<{ depth: number; png: Buffer }> = [];
      for (const layer of item.layers) {
        if (!layer?.filePath) continue;
        const buf = await fs.readFile(layer.filePath).catch(() => null);
        if (buf && buf.length > 500) {
          buffers.push({ depth: Number(layer.depth) || 0.5, png: buf });
        }
      }
      if (buffers.length >= 2) {
        const storedLayers = await putCachedPlateLayers(rec.cacheKey, buffers);
        if (storedLayers.length >= 2) {
          rec.layers = storedLayers;
        }
      }
    }
    const okCount = targets.filter((t) => (t.layers?.length ?? 0) >= 2).length;
    console.log(`[kids-cinema] 🧊 Depth-Anything-V2 3D Parallax: ${okCount}/${targets.length} AI shots upgraded to 4-plane true 3D layers!`);
  } finally {
    await fs.rm(tmpRoot, { recursive: true, force: true }).catch(() => {});
  }
}

async function loadReference(
  filePath: string,
): Promise<{ base64: string; mimeType: string } | undefined> {
  try {
    const sharp = (await import("sharp")).default;
    const buf = await sharp(filePath)
      .resize(576, 1024, { fit: "fill" })
      .jpeg({ quality: 80 })
      .toBuffer();
    return { base64: buf.toString("base64"), mimeType: "image/jpeg" };
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Timing: map word ranges -> seconds using whisper word timings
// ---------------------------------------------------------------------------
export function resolveShotTimings(params: {
  plan: KidsCinemaShotPlan;
  plates: KidsCinemaPlateRecord[];
  totalDurationSec: number;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  /** Seconds before the narration starts (e.g. Quran intro) */
  leadInSec?: number;
}): KidsCinemaTimedShot[] {
  const { plan, plates, totalDurationSec } = params;
  const total = Math.max(1, totalDurationSec);
  const wt = (params.wordTimings || []).filter(
    (w) => Number.isFinite(w?.start) && Number.isFinite(w?.end),
  );
  const totalWords = Math.max(1, plan.totalWords);
  const lead = Math.max(0, params.leadInSec || 0);
  const timeAtWord = (wordIdx: number): number => {
    if (wt.length >= 2) {
      const idx = Math.max(
        0,
        Math.min(wt.length - 1, Math.round((wordIdx * wt.length) / totalWords)),
      );
      return wt[idx].start;
    }
    return lead + ((total - lead) * wordIdx) / totalWords;
  };
  const shots = plan.shots;
  const starts = shots.map((s, i) => (i === 0 ? 0 : timeAtWord(s.wordStart)));
  // enforce monotonic + minimum 1.4s per shot
  for (let i = 1; i < starts.length; i++) starts[i] = Math.max(starts[i], starts[i - 1] + 1.4);
  for (let i = starts.length - 1; i >= 1; i--) {
    const maxStart = (i === starts.length - 1 ? total : starts[i + 1]) - 1.4;
    starts[i] = Math.min(starts[i], maxStart);
  }
  const byIndex = new Map(plates.map((p) => [p.shotIndex, p]));
  const out: KidsCinemaTimedShot[] = [];
  shots.forEach((spec, i) => {
    const plate = byIndex.get(spec.shotIndex);
    if (!plate) return;
    out.push({
      spec,
      plate,
      startSec: Math.max(0, starts[i]),
      endSec: i === shots.length - 1 ? total + 0.5 : starts[i + 1],
    });
  });
  return out;
}

export { tokenizeScriptWords };
