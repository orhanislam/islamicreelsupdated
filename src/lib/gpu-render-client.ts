/**
 * Nur Studio — Universal Google Colab GPU Render Client
 *
 * When `COLAB_GPU_WORKER_URL` (or legacy `BLENDER_GPU_WORKER_URL`) is configured and reachable,
 * transparently offloads ALL heavy renders to a Google Colab NVIDIA GPU (T4 / L4 / A100):
 *   1. Full `executeRenderTask` renders (Autopilot 24/7, Sabr 2D, Kids Cinema, Live TikTok Cinema,
 *      Tanzil Vector, Pexels B-Roll, Carousel Video, Remotion 3D+2D, Blender 3D) -> NVENC + CUDA
 *   2. Full Nur Pazar Halal 2D Story Ads (1080p60) -> CUDA Whisper + NVENC
 *   3. Blender 4.2 Cycles OPTIX/CUDA 3D scene bundles
 *   4. CUDA faster-whisper word-level forced alignment
 *   5. ONNX CUDA Depth-Anything-V2 4-layer 3D parallax splitting
 *   6. ONNX CUDA RIFE v4.25 2x lossless PNG interpolation
 *
 * Uses Cloudflare-safe async job submission + polling (`/jobs/submit` -> `/jobs/{id}` -> `/jobs/{id}/download`)
 * so long renders never hit Cloudflare's 100s HTTP 524 idle timeout.
 *
 * If unset, running inside the Colab worker (`NUR_IS_COLAB_WORKER=1`), or unreachable, returns `null`
 * so every caller falls back cleanly to local CPU/GPU execution with zero downtime.
 */

export interface GpuWorkerHealthStatus {
  configured: boolean;
  reachable: boolean;
  url?: string;
  engine?: string;
  gpuAvailable?: boolean;
  gpuSummary?: string;
  nvencAvailable?: boolean;
  cudaWhisper?: boolean;
  onnxCuda?: boolean;
  nodeVersion?: string;
  blender?: string;
  capabilities?: string[];
  busy?: boolean;
  activeJob?: string | null;
}

export function isRunningInsideColabWorker(): boolean {
  if (typeof process === "undefined") return false;
  const flag = (process.env?.NUR_IS_COLAB_WORKER || "").trim().toLowerCase();
  return flag === "1" || flag === "true" || flag === "yes";
}

export function getConfiguredGpuWorkerUrl(): string | null {
  if (typeof process === "undefined") return null;
  if (isRunningInsideColabWorker()) return null;
  const raw =
    process.env?.COLAB_GPU_WORKER_URL ||
    process.env?.BLENDER_GPU_WORKER_URL ||
    "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

export function getConfiguredGpuWorkerToken(): string {
  if (typeof process === "undefined") return "";
  return (
    process.env?.COLAB_GPU_WORKER_TOKEN ||
    process.env?.BLENDER_GPU_WORKER_TOKEN ||
    ""
  ).trim();
}

function buildAuthHeaders(json = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (json) headers["Content-Type"] = "application/json";
  const token = getConfiguredGpuWorkerToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

let cachedHealthProbe: { url: string; ts: number; status: GpuWorkerHealthStatus } | null = null;

export async function checkGpuWorkerHealthDirect(opts?: {
  bypassCache?: boolean;
  timeoutMs?: number;
}): Promise<GpuWorkerHealthStatus> {
  const url = getConfiguredGpuWorkerUrl();
  if (!url) return { configured: false, reachable: false };

  const now = Date.now();
  const cacheTtlMs = cachedHealthProbe?.status.reachable ? 20_000 : 3_000;
  if (!opts?.bypassCache && cachedHealthProbe && cachedHealthProbe.url === url && now - cachedHealthProbe.ts < cacheTtlMs) {
    return cachedHealthProbe.status;
  }

  let status: GpuWorkerHealthStatus = { configured: true, reachable: false, url };
  try {
    const isServerlessWake = /\.modal\.run$/i.test(new URL(url).hostname);
    const defaultTimeoutMs = isServerlessWake ? 18_000 : 6_000;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts?.timeoutMs ?? defaultTimeoutMs);
    const res = await fetch(`${url}/health`, { method: "GET", signal: ctrl.signal }).finally(() =>
      clearTimeout(timer),
    );
    if (res.ok) {
      const json: any = await res.json();
      status = {
        configured: true,
        reachable: Boolean(json?.ok),
        url,
        engine: String(json?.engine || ""),
        gpuAvailable: Boolean(json?.gpuAvailable),
        gpuSummary: String(json?.gpuSummary || ""),
        nvencAvailable: Boolean(json?.nvencAvailable),
        cudaWhisper: Boolean(json?.cudaWhisper),
        onnxCuda: Boolean(json?.onnxCuda),
        nodeVersion: String(json?.nodeVersion || ""),
        blender: String(json?.blender || ""),
        capabilities: Array.isArray(json?.capabilities) ? json.capabilities.map(String) : [],
        busy: Boolean(json?.busy),
        activeJob: json?.activeJob ?? null,
      };
    }
  } catch {
    status = { configured: true, reachable: false, url };
  }

  cachedHealthProbe = { url, ts: now, status };
  return status;
}

/** Backward-compatible alias used by existing Blender 3D health checks. */
export const checkGpuBlenderWorkerHealthDirect = checkGpuWorkerHealthDirect;

function collectSafeRenderEnvOverrides(): Record<string, string> {
  if (typeof process === "undefined") return {};
  const keys = [
    "GEMINI_API_KEY",
    "PEXELS_API_KEY",
    "ELEVENLABS_API_KEY",
    "ELEVENLABS_VOICE_ID",
    "HF_TOKEN",
    "FAL_KEY",
    "HIGGSFIELD_API_KEY",
    "HIGGSFIELD_API_SECRET",
    "NUR_WHISPER_MODEL",
    "BLENDER_FRAME_INTERP_MODE",
  ];
  const out: Record<string, string> = {};
  for (const k of keys) {
    const v = (process.env?.[k] || "").trim();
    if (v) out[k] = v;
  }
  return out;
}

async function extractZipBufferToDir(zipBuf: Buffer, outDir: string): Promise<void> {
  const JSZip = (await import("jszip")).default;
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");

  const zip = await JSZip.loadAsync(zipBuf);
  const outRoot = path.resolve(outDir);
  await fs.mkdir(outRoot, { recursive: true });

  for (const [relName, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    const safeRel = path.normalize(relName).replace(/^(\.\.[/\\])+/, "");
    const dest = path.resolve(outRoot, safeRel);
    if (!dest.startsWith(outRoot)) continue;
    await fs.mkdir(path.dirname(dest), { recursive: true });
    const data = await entry.async("nodebuffer");
    await fs.writeFile(dest, data);
  }
}

/**
 * Submits a long-running GPU render job via the Cloudflare-safe async queue
 * (`/jobs/submit` -> poll `/jobs/{id}` -> `/jobs/{id}/download`) and returns the resulting ZIP buffer.
 * Returns `null` if the worker doesn't support `/jobs/submit` (404) or fails cleanly.
 */
async function runAsyncGpuJob(params: {
  baseUrl: string;
  kind: "render_task" | "nur_pazar_ad" | "blender_3d";
  payload: Record<string, any>;
  timeoutMs: number;
  logPrefix: string;
  onPollProgress?: (elapsedSec: number, status: string) => void;
}): Promise<{ zipBuf: Buffer; gpuSec?: string } | { unsupported404: true } | null> {
  const { baseUrl, kind, payload, timeoutMs, logPrefix, onPollProgress } = params;
  const headers = buildAuthHeaders(true);

  const subCtrl = new AbortController();
  const subTimer = setTimeout(() => subCtrl.abort(), 30_000);
  let submitRes: Response;
  try {
    submitRes = await fetch(`${baseUrl}/jobs/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify({ kind, payload }),
      signal: subCtrl.signal,
    });
  } catch (err: any) {
    console.warn(`${logPrefix} Submit failed:`, err?.message || err);
    return null;
  } finally {
    clearTimeout(subTimer);
  }

  if (submitRes.status === 404) {
    return { unsupported404: true };
  }
  if (!submitRes.ok) {
    const errTxt = await submitRes.text().catch(() => "");
    console.warn(`${logPrefix} Submit HTTP ${submitRes.status}: ${errTxt.slice(0, 260)}`);
    return null;
  }

  const subJson: any = await submitRes.json().catch(() => null);
  const jobId = String(subJson?.jobId || "");
  if (!jobId) return null;

  console.log(`${logPrefix} ⚡ Submitted GPU job ${jobId} to Colab Worker (${baseUrl})`);

  const deadline = Date.now() + timeoutMs;
  let consecutivePollErrors = 0;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const pCtrl = new AbortController();
      const pTimer = setTimeout(() => pCtrl.abort(), 15_000);
      const pRes = await fetch(`${baseUrl}/jobs/${encodeURIComponent(jobId)}`, {
        method: "GET",
        headers: buildAuthHeaders(false),
        signal: pCtrl.signal,
      }).finally(() => clearTimeout(pTimer));

      if (!pRes.ok) {
        consecutivePollErrors++;
        if (consecutivePollErrors >= 5) {
          console.warn(`${logPrefix} Poll HTTP ${pRes.status} x${consecutivePollErrors}; aborting GPU offload.`);
          return null;
        }
        continue;
      }

      consecutivePollErrors = 0;
      const st: any = await pRes.json();
      const elapsedSec = Number(st?.elapsedSec || 0);
      onPollProgress?.(elapsedSec, String(st?.status || "running"));

      if (st?.status === "done") {
        const dCtrl = new AbortController();
        const dTimer = setTimeout(() => dCtrl.abort(), 180_000);
        const dlRes = await fetch(`${baseUrl}/jobs/${encodeURIComponent(jobId)}/download`, {
          method: "GET",
          headers: buildAuthHeaders(false),
          signal: dCtrl.signal,
        }).finally(() => clearTimeout(dTimer));
        if (!dlRes.ok) {
          console.warn(`${logPrefix} Download HTTP ${dlRes.status}`);
          return null;
        }
        const zipBuf = Buffer.from(await dlRes.arrayBuffer());
        return { zipBuf, gpuSec: dlRes.headers.get("x-nur-gpu-sec") || String(elapsedSec) };
      }

      if (st?.status === "error") {
        console.warn(`${logPrefix} Remote GPU job failed: ${String(st?.error || "unknown").slice(0, 400)}`);
        return null;
      }
    } catch (pollErr: any) {
      consecutivePollErrors++;
      if (consecutivePollErrors >= 6) {
        console.warn(`${logPrefix} Poll error x${consecutivePollErrors}:`, pollErr?.message || pollErr);
        return null;
      }
    }
  }

  console.warn(`${logPrefix} Timed out waiting for Colab GPU job ${jobId} after ${Math.round(timeoutMs / 1000)}s.`);
  return null;
}

// ============================================================================
// 1. FULL `executeRenderTask` OFFLOAD (Autopilot, Sabr 2D, Kids Cinema, Carousel, Remotion, 3D)
// ============================================================================

export async function tryOffloadFullRenderTaskToGpuWorker(params: {
  data: Record<string, any>;
  targetOutputPath?: string;
  onProgress?: (pct: number) => void;
  timeoutMs?: number;
}): Promise<{
  mp4Path?: string;
  mp4Buffer?: Buffer;
  size: number;
  auditReport?: any;
  renderQualityTelemetry?: any;
  gpuWorkerSec?: number;
} | null> {
  const fullOffloadFlag = (process.env?.NUR_COLAB_FULL_OFFLOAD || "").trim().toLowerCase();
  if (fullOffloadFlag === "0" || fullOffloadFlag === "false") return null;

  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl) return null;

  const health = await checkGpuWorkerHealthDirect();
  if (!health.reachable || !health.capabilities?.includes("render_task")) {
    return null;
  }

  const fs = (await import("node:fs")).promises;
  const os = await import("node:os");
  const path = await import("node:path");

  const payloadData: Record<string, any> = { ...params.data };
  delete payloadData.targetOutputPath;

  // Inline local audio file as data URI so Colab has the exact audio buffer without local disk access
  const inlineLocalAudio = async (filePath: string): Promise<string | null> => {
    try {
      const stat = await fs.stat(filePath);
      if (stat.size > 25 * 1024 * 1024) return null;
      const buf = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const mime = ext === ".wav" ? "audio/wav" : ext === ".m4a" ? "audio/mp4" : "audio/mpeg";
      return `data:${mime};base64,${buf.toString("base64")}`;
    } catch {
      return null;
    }
  };

  if (typeof payloadData.audioFilePath === "string" && payloadData.audioFilePath.trim()) {
    const inlined = await inlineLocalAudio(payloadData.audioFilePath.trim());
    if (inlined) {
      payloadData.audioUrl = inlined;
      delete payloadData.audioFilePath;
    } else {
      return null;
    }
  } else if (
    typeof payloadData.audioUrl === "string" &&
    (payloadData.audioUrl.startsWith("/") || /^[A-Za-z]:[\\/]/.test(payloadData.audioUrl)) &&
    !payloadData.audioUrl.startsWith("/api/studio/media/")
  ) {
    const inlined = await inlineLocalAudio(payloadData.audioUrl);
    if (inlined) {
      payloadData.audioUrl = inlined;
    } else {
      return null;
    }
  } else if (typeof payloadData.audioUrl === "string" && payloadData.audioUrl.startsWith("/api/studio/media/")) {
    const { getStudioDataDir } = await import("./studio-storage");
    const mediaPath = path.join(await getStudioDataDir(), payloadData.audioUrl.slice("/api/studio/media/".length));
    const inlined = await inlineLocalAudio(mediaPath);
    if (inlined) {
      payloadData.audioUrl = inlined;
    } else {
      return null;
    }
  }

  // Local uploaded Google Flow / studio media video clips live on this server's disk;
  // render locally with FFmpeg so multi-clip uploads never fail on a remote Colab worker.
  const usesLocalStudioVideoBg =
    payloadData.visualMode === "google_flow_clips" ||
    (typeof payloadData.backgroundVideoUrl === "string" &&
      payloadData.backgroundVideoUrl.startsWith("/api/studio/media/")) ||
    (typeof payloadData.backgroundUrl === "string" &&
      payloadData.backgroundUrl.startsWith("/api/studio/media/")) ||
    (Array.isArray(payloadData.bRollUrls) &&
      payloadData.bRollUrls.some((u: unknown) => typeof u === "string" && u.startsWith("/api/studio/media/"))) ||
    (Array.isArray(payloadData.bRollSegments) &&
      payloadData.bRollSegments.some(
        (seg: any) => typeof seg?.url === "string" && seg.url.startsWith("/api/studio/media/"),
      ));
  if (usesLocalStudioVideoBg) {
    return null;
  }

  // Inline local background video if small enough (<= 35 MB)
  let inlinedBackgroundVideoBase64: string | undefined;
  let inlinedBackgroundVideoExt: string | undefined;
  if (typeof payloadData.localBackgroundVideoPath === "string" && payloadData.localBackgroundVideoPath.trim()) {
    try {
      const bgPath = payloadData.localBackgroundVideoPath.trim();
      const st = await fs.stat(bgPath);
      if (st.size > 35 * 1024 * 1024) {
        return null;
      }
      inlinedBackgroundVideoBase64 = (await fs.readFile(bgPath)).toString("base64");
      inlinedBackgroundVideoExt = path.extname(bgPath) || ".mp4";
      delete payloadData.localBackgroundVideoPath;
    } catch {
      return null;
    }
  }

  console.log(
    `[colab-gpu] ⚡ Offloading full render task (${payloadData.visualMode || "default"}) to Google Colab GPU (${health.gpuSummary || "GPU"}, NVENC=${health.nvencAvailable ? "ON" : "OFF"}, CUDA-Whisper=${health.cudaWhisper ? "ON" : "OFF"})...`,
  );
  params.onProgress?.(12);

  const jobRes = await runAsyncGpuJob({
    baseUrl,
    kind: "render_task",
    payload: {
      data: payloadData,
      envOverrides: collectSafeRenderEnvOverrides(),
      ...(inlinedBackgroundVideoBase64
        ? { inlinedBackgroundVideoBase64, inlinedBackgroundVideoExt }
        : {}),
    },
    timeoutMs: params.timeoutMs ?? 15 * 60 * 1000,
    logPrefix: "[colab-gpu:render-task]",
    onPollProgress: (elapsedSec) => {
      const approx = Math.min(92, Math.max(18, Math.round(18 + (elapsedSec / 140) * 74)));
      params.onProgress?.(approx);
    },
  });

  if (!jobRes || "unsupported404" in jobRes) return null;

  const tmpExtract = await fs.mkdtemp(path.join(os.tmpdir(), "nur_colab_task_"));
  try {
    await extractZipBufferToDir(jobRes.zipBuf, tmpExtract);
    const mp4Tmp = path.join(tmpExtract, "render.mp4");
    const metaTmp = path.join(tmpExtract, "result.json");
    const stat = await fs.stat(mp4Tmp).catch(() => null);
    if (!stat || stat.size < 10_000) return null;

    const meta: any = JSON.parse(await fs.readFile(metaTmp, "utf-8").catch(() => "{}"));
    params.onProgress?.(98);

    if (params.targetOutputPath) {
      await fs.mkdir(path.dirname(params.targetOutputPath), { recursive: true }).catch(() => {});
      await fs.copyFile(mp4Tmp, params.targetOutputPath);
      console.log(
        `[colab-gpu] ✅ Received ${(stat.size / (1024 * 1024)).toFixed(2)} MB GPU-rendered MP4 in ${jobRes.gpuSec || meta.elapsedSec || "?"}s -> ${params.targetOutputPath}`,
      );
      return {
        mp4Path: params.targetOutputPath,
        size: stat.size,
        auditReport: meta.auditReport ?? null,
        renderQualityTelemetry: meta.renderQualityTelemetry ?? null,
        gpuWorkerSec: Number(jobRes.gpuSec || meta.elapsedSec || 0) || undefined,
      };
    }

    const mp4Buffer = await fs.readFile(mp4Tmp);
    console.log(
      `[colab-gpu] ✅ Received ${(stat.size / (1024 * 1024)).toFixed(2)} MB GPU-rendered MP4 in ${jobRes.gpuSec || meta.elapsedSec || "?"}s`,
    );
    return {
      mp4Buffer,
      size: stat.size,
      auditReport: meta.auditReport ?? null,
      renderQualityTelemetry: meta.renderQualityTelemetry ?? null,
      gpuWorkerSec: Number(jobRes.gpuSec || meta.elapsedSec || 0) || undefined,
    };
  } finally {
    await fs.rm(tmpExtract, { recursive: true, force: true }).catch(() => {});
  }
}

// ============================================================================
// 2. FULL NUR PAZAR 2D STORY AD (1080p60) OFFLOAD
// ============================================================================

export async function tryOffloadNurPazarAdToGpuWorker(params: {
  campaignId: string;
  customNote?: string;
  voiceChoice?: string;
  outputDir: string;
  filePrefix?: string;
  fps?: number;
  onProgress?: (pct: number) => void;
  timeoutMs?: number;
}): Promise<{
  mp4Path: string;
  coverPath: string;
  captionPath: string;
  durationSec: number;
  fps: number;
  sizeMb: number;
  shotCount: number;
  liveCodedShots: number;
  salafiReport: any;
  ttsEngineUsed: string;
  voiceUsed: string;
  plan: any;
  usedEdgeTts: boolean;
  spokenPriceCheck: any;
} | null> {
  const fullOffloadFlag = (process.env?.NUR_COLAB_FULL_OFFLOAD || "").trim().toLowerCase();
  if (fullOffloadFlag === "0" || fullOffloadFlag === "false") return null;

  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl) return null;

  const health = await checkGpuWorkerHealthDirect();
  if (!health.reachable || !health.capabilities?.includes("nur_pazar_ad")) {
    return null;
  }

  console.log(
    `[colab-gpu] ⚡ Offloading Nur Pazar 1080p60 2D Story Ad (${params.campaignId}) to Google Colab GPU (${health.gpuSummary || "GPU"}, NVENC=${health.nvencAvailable ? "ON" : "OFF"})...`,
  );
  params.onProgress?.(10);

  const jobRes = await runAsyncGpuJob({
    baseUrl,
    kind: "nur_pazar_ad",
    payload: {
      campaignId: params.campaignId,
      customNote: params.customNote || null,
      voiceChoice: params.voiceChoice || "auto_premium",
      fps: params.fps || 60,
      filePrefix: params.filePrefix || `nurpazar_${params.campaignId}`,
      envOverrides: collectSafeRenderEnvOverrides(),
    },
    timeoutMs: params.timeoutMs ?? 12 * 60 * 1000,
    logPrefix: "[colab-gpu:nur-pazar-ad]",
    onPollProgress: (elapsedSec) => {
      const approx = Math.min(94, Math.max(15, Math.round(15 + (elapsedSec / 90) * 79)));
      params.onProgress?.(approx);
    },
  });

  if (!jobRes || "unsupported404" in jobRes) return null;

  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");

  await fs.mkdir(params.outputDir, { recursive: true });
  await extractZipBufferToDir(jobRes.zipBuf, params.outputDir);

  const resultPath = path.join(params.outputDir, "result.json");
  const meta: any = JSON.parse(await fs.readFile(resultPath, "utf-8"));
  await fs.unlink(resultPath).catch(() => {});

  const mp4Path = path.join(params.outputDir, meta.mp4File);
  const coverPath = path.join(params.outputDir, meta.coverFile);
  const captionPath = path.join(params.outputDir, meta.captionFile);

  const mp4Stat = await fs.stat(mp4Path).catch(() => null);
  if (!mp4Stat || mp4Stat.size < 10_000) return null;

  params.onProgress?.(100);
  console.log(
    `[colab-gpu] ✅ Nur Pazar 2D Ad rendered on Colab GPU in ${jobRes.gpuSec || meta.elapsedSec || "?"}s -> ${meta.mp4File} (${meta.sizeMb} MB)`,
  );

  return {
    mp4Path,
    coverPath,
    captionPath,
    durationSec: Number(meta.durationSec || 0),
    fps: Number(meta.fps || params.fps || 60),
    sizeMb: Number(meta.sizeMb || Number((mp4Stat.size / (1024 * 1024)).toFixed(2))),
    shotCount: Number(meta.shotCount || 0),
    liveCodedShots: Number(meta.liveCodedShots || 0),
    salafiReport: meta.salafiReport ?? { passed: true, score: 100, issues: [] },
    ttsEngineUsed: String(meta.ttsEngineUsed || "colab-gpu"),
    voiceUsed: String(meta.voiceUsed || params.voiceChoice || "auto_premium"),
    plan: meta.plan,
    usedEdgeTts: Boolean(meta.usedEdgeTts),
    spokenPriceCheck: meta.spokenPriceCheck ?? {
      checked: false,
      valid: true,
      transcript: "",
      violations: [],
      wrongAmounts: [],
    },
  };
}

// ============================================================================
// 3. BLENDER 4.2 CYCLES 3D STORY BUNDLE OFFLOAD
// ============================================================================

export async function tryOffloadBlenderStoryToGpuWorker(params: {
  manifest: Record<string, any>;
  storyOutDir: string;
  shardIndex?: number;
  timeoutMs?: number;
}): Promise<any | null> {
  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl) return null;

  const timeoutMs = params.timeoutMs ?? 12 * 60 * 1000;
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");

  try {
    console.log(`[gpu-cycles] Offloading 1080p Cycles Ultra render to Cloud GPU Worker (${baseUrl})...`);

    // Prefer Cloudflare-safe async queue; fall back cleanly to legacy synchronous /render-story-bundle
    let zipBuf: Buffer | null = null;
    const asyncRes = await runAsyncGpuJob({
      baseUrl,
      kind: "blender_3d",
      payload: {
        manifest: params.manifest,
        ...(typeof params.shardIndex === "number" ? { shardIndex: params.shardIndex } : {}),
      },
      timeoutMs,
      logPrefix: "[gpu-cycles]",
    });

    if (asyncRes && !("unsupported404" in asyncRes)) {
      zipBuf = asyncRes.zipBuf;
    } else if (asyncRes && "unsupported404" in asyncRes) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      const res = await fetch(`${baseUrl}/render-story-bundle`, {
        method: "POST",
        headers: buildAuthHeaders(true),
        body: JSON.stringify({
          manifest: params.manifest,
          ...(typeof params.shardIndex === "number" ? { shardIndex: params.shardIndex } : {}),
        }),
        signal: ctrl.signal,
      }).finally(() => clearTimeout(timer));
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        console.warn(`[gpu-cycles] Worker HTTP ${res.status}: ${errTxt.slice(0, 240)}`);
        return null;
      }
      zipBuf = Buffer.from(await res.arrayBuffer());
    }

    if (!zipBuf) return null;

    await extractZipBufferToDir(zipBuf, params.storyOutDir);

    const outRoot = path.resolve(params.storyOutDir);
    const outMetaPath = path.join(outRoot, "story_manifest_out.json");
    const outMeta = JSON.parse(await fs.readFile(outMetaPath, "utf-8"));
    for (const sc of outMeta.scenes || []) {
      if (sc.framesDirRel) {
        sc.framesDir = path.resolve(outRoot, sc.framesDirRel);
      } else if (typeof sc.index === "number") {
        sc.framesDir = path.join(outRoot, `scene_${String(sc.index).padStart(2, "0")}`);
      }
    }
    console.log(
      `[gpu-cycles] Cloud GPU Worker completed ${outMeta.scenes?.length || 0} native 1080p scenes in ${outMeta.gpuWorkerSec || "?"}s!`,
    );
    return outMeta;
  } catch (err: any) {
    console.warn(`[gpu-cycles] GPU offload unavailable, falling back cleanly to CPU pipeline:`, err?.message || err);
    return null;
  }
}

// ============================================================================
// 4. CUDA WHISPER FORCED WORD ALIGNMENT OFFLOAD
// ============================================================================

export async function tryOffloadWhisperAlignToGpuWorker(params: {
  audioBuffer?: Buffer;
  audioPath?: string;
  expectedText: string;
  timeoutMs?: number;
}): Promise<Array<{ word: string; start: number; end: number }> | null> {
  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl) return null;

  const health = await checkGpuWorkerHealthDirect();
  if (!health.reachable || !health.capabilities?.includes("whisper_align")) {
    return null;
  }

  try {
    const fs = (await import("node:fs")).promises;
    const path = await import("node:path");
    const audioBuf = params.audioBuffer ?? (params.audioPath ? await fs.readFile(params.audioPath) : null);
    if (!audioBuf || audioBuf.length < 128) return null;
    const audioExt = params.audioPath ? path.extname(params.audioPath) || ".mp3" : ".mp3";

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), params.timeoutMs ?? 60_000);
    const res = await fetch(`${baseUrl}/whisper-align`, {
      method: "POST",
      headers: buildAuthHeaders(true),
      body: JSON.stringify({
        audioBase64: audioBuf.toString("base64"),
        audioExt,
        expectedText: params.expectedText,
      }),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));

    if (!res.ok) return null;
    const json: any = await res.json();
    if (json?.ok && Array.isArray(json?.timings) && json.timings.length > 0) {
      console.log(
        `[colab-gpu:whisper] ⚡ CUDA Whisper aligned ${json.timings.length} words in ${json.gpuWorkerSec || "?"}s`,
      );
      return json.timings;
    }
    return null;
  } catch {
    return null;
  }
}

// ============================================================================
// 5. ONNX CUDA DEPTH-ANYTHING-V2 PARALLAX SPLITTER OFFLOAD
// ============================================================================

export async function tryOffloadDepthSplitToGpuWorker(params: {
  images: Array<{ id: string; filePath?: string; pngBuffer?: Buffer }>;
  outRootDir: string;
  timeoutMs?: number;
}): Promise<Array<{ id: string; ok: boolean; layers: Array<{ depth: number; filePath: string }> }> | null> {
  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl || !params.images.length) return null;

  const health = await checkGpuWorkerHealthDirect();
  if (!health.reachable || !health.capabilities?.includes("depth_split")) {
    return null;
  }

  try {
    const fs = (await import("node:fs")).promises;
    const path = await import("node:path");

    const encodedImages: Array<{ id: string; pngBase64: string }> = [];
    for (const item of params.images) {
      const buf = item.pngBuffer ?? (item.filePath ? await fs.readFile(item.filePath) : null);
      if (!buf) return null;
      encodedImages.push({ id: item.id, pngBase64: buf.toString("base64") });
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), params.timeoutMs ?? 90_000);
    const res = await fetch(`${baseUrl}/depth-split`, {
      method: "POST",
      headers: buildAuthHeaders(true),
      body: JSON.stringify({ images: encodedImages }),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));

    if (!res.ok) return null;
    const zipBuf = Buffer.from(await res.arrayBuffer());
    await extractZipBufferToDir(zipBuf, params.outRootDir);

    const manifestPath = path.join(params.outRootDir, "depth_manifest.json");
    const parsed: any = JSON.parse(await fs.readFile(manifestPath, "utf-8"));
    const results = (parsed?.results || []).map((r: any) => ({
      id: String(r.id || ""),
      ok: Boolean(r.ok),
      layers: (r.layers || []).map((l: any) => ({
        depth: Number(l.depth) || 0.5,
        filePath: l.filePathRel ? path.resolve(params.outRootDir, l.filePathRel) : String(l.filePath || ""),
      })),
    }));
    console.log(
      `[colab-gpu:depth] ⚡ CUDA Depth-Anything-V2 split ${results.length} image(s) in ${parsed.gpuWorkerSec || "?"}s`,
    );
    return results;
  } catch {
    return null;
  }
}

// ============================================================================
// 6. ONNX CUDA RIFE v4.25 2x FRAME INTERPOLATION OFFLOAD
// ============================================================================

export async function tryOffloadRifeToGpuWorker(params: {
  inputDir: string;
  outputDir: string;
  multiplier?: number;
  timeoutMs?: number;
}): Promise<boolean> {
  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl) return false;

  const health = await checkGpuWorkerHealthDirect();
  if (!health.reachable || !health.capabilities?.includes("rife_interpolate")) {
    return false;
  }

  try {
    const JSZip = (await import("jszip")).default;
    const fs = (await import("node:fs")).promises;
    const path = await import("node:path");

    const files = (await fs.readdir(params.inputDir))
      .filter((f) => f.toLowerCase().endsWith(".png"))
      .sort();
    if (files.length < 2) return false;

    const zip = new JSZip();
    for (const f of files) {
      zip.file(f, await fs.readFile(path.join(params.inputDir, f)));
    }
    const payloadBuf = await zip.generateAsync({ type: "nodebuffer", compression: "STORE" });

    const mult = params.multiplier ?? 2;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), params.timeoutMs ?? 95_000);
    const res = await fetch(`${baseUrl}/rife-interpolate?multiplier=${mult}`, {
      method: "POST",
      headers: { ...buildAuthHeaders(false), "Content-Type": "application/zip" },
      body: new Uint8Array(payloadBuf),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));

    if (!res.ok) return false;
    const outZipBuf = Buffer.from(await res.arrayBuffer());
    await extractZipBufferToDir(outZipBuf, params.outputDir);
    console.log(
      `[colab-gpu:rife] ⚡ CUDA RIFE ${mult}x interpolated ${files.length} frames in ${res.headers.get("x-nur-gpu-sec") || "?"}s`,
    );
    return true;
  } catch {
    return false;
  }
}
