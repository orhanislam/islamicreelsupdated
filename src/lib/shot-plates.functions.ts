/**
 * KIDS-CINEMA STORYBOARD SERVER FUNCTIONS (Create page "Кадри" panel)
 *
 *  planKidsCinemaStoryboard          -> unique shot list for the current script (AI/grammar director)
 *  startKidsCinemaStoryboardPlates   -> background generation of all non-locked plates
 *  getKidsCinemaStoryboardStatus     -> live progress + crisp 270x480 WebP previews + 2.5D layer WebPs + uniqueness audit
 *  regenerateKidsCinemaShot          -> new variant for one shot (optionally with edited description)
 *  getKidsCinemaUsage                -> today's AI image budget
 *  updateKidsCinemaShotControls      -> 0ms real-time shot controls / camera / transition / atmosphere / foreground update
 *  applyKidsCinemaPresetToStoryboard -> apply curated Sabr / SafiDeen / Ghibli preset to one or all shots
 *  swapKidsCinemaShotScene           -> swap shot environment/time/weather/lighting with strict zero intra-video repeat guard
 *  getKidsCinemaUniquenessReport     -> combined cross-video ledger stats + plate cache stats + storyboard uniqueness audit
 */
import { createServerFn } from "@tanstack/react-start";
import { mutateCollectionJson, readCollectionJson } from "./studio-db";
import { emitStudioEvent } from "./studio-events";
import { recordStudioTelemetry } from "./studio-telemetry";
import {
  KIDS_VISUAL_PRESETS,
  deriveDefaultAtmosphere,
  deriveDefaultForeground,
} from "./kids-cinema-presets";
import {
  ALL_KIDS_CINEMA_ATMOSPHERE_KINDS,
  ALL_KIDS_CINEMA_CAMERA_MOVES,
  ALL_KIDS_CINEMA_ENVIRONMENTS,
  ALL_KIDS_CINEMA_FOREGROUND_KINDS,
  ALL_KIDS_CINEMA_LIGHTING_RECIPES,
  ALL_KIDS_CINEMA_TIMES_OF_DAY,
  ALL_KIDS_CINEMA_TRANSITIONS,
  ALL_KIDS_CINEMA_WEATHERS,
  clampShotControls,
  type KidsCinemaAtmosphereKind,
  type KidsCinemaCameraMove,
  type KidsCinemaEnvironment,
  type KidsCinemaForegroundKind,
  type KidsCinemaLightingRecipe,
  type KidsCinemaPlateLayout,
  type KidsCinemaPlateRecord,
  type KidsCinemaShotControls,
  type KidsCinemaShotPlan,
  type KidsCinemaShotSpec,
  type KidsCinemaTimeOfDay,
  type KidsCinemaTransition,
  type KidsCinemaWeather,
} from "./kids-cinema-types";

export interface StoryboardUniquenessAudit {
  zeroIntraRepeats: boolean;
  duplicateEnvironments: string[];
  duplicateShotIndices: number[];
  maxHistorySimilarity: number;
  uniqueEnvironmentCount: number;
}

export interface KidsCinemaLedgerStats {
  trackedVideos: number;
  totalRecordedShots: number;
  uniqueEnvironmentsUsed: number;
  recentEnvironmentCooldowns: string[];
  dailyUsed: number;
  dailyCap: number;
}

export interface KidsCinemaPlateCacheStats {
  plateCount: number;
  totalBytes: number;
  totalMb: number;
  capMb: number;
}

export interface KidsCinemaUniquenessReport extends KidsCinemaLedgerStats {
  ledger: KidsCinemaLedgerStats;
  cache: KidsCinemaPlateCacheStats;
  plateCache: KidsCinemaPlateCacheStats;
  uniqueness: StoryboardUniquenessAudit | null;
}

interface PersistedStoryboardEntry {
  id: string;
  createdAt: number;
  updatedAt: number;
  plan: KidsCinemaShotPlan;
  plates: KidsCinemaPlateRecord[];
  error?: string;
}

interface StoryboardState {
  id: string;
  createdAt: number;
  updatedAt: number;
  plan: KidsCinemaShotPlan;
  plates: Map<number, KidsCinemaPlateRecord>;
  running: Set<number>;
  error?: string;
}

const STORYBOARDS_FILE = "kids_cinema_storyboards.json";
const MAX_STORYBOARDS = 40;
const STORYBOARD_TTL_MS = 24 * 3600_000;

const STORE_KEY = "__KIDS_CINEMA_STORYBOARDS_V1__";
const CONTROL_TELEMETRY_KEY = "__KIDS_CINEMA_CTRL_TEL_V1__";

function store(): Map<string, StoryboardState> {
  const g = globalThis as unknown as Record<string, unknown>;
  if (!g[STORE_KEY]) g[STORE_KEY] = new Map<string, StoryboardState>();
  const m = g[STORE_KEY] as Map<string, StoryboardState>;
  // GC: keep 40 most recent, drop > 24h old (never evict actively running storyboards)
  const now = Date.now();
  for (const s of m.values()) {
    if (s.running.size === 0 && now - s.updatedAt > STORYBOARD_TTL_MS) {
      m.delete(s.id);
    }
  }
  if (m.size > MAX_STORYBOARDS) {
    const sorted = [...m.values()].sort((a, b) => b.updatedAt - a.updatedAt);
    for (const s of sorted.slice(MAX_STORYBOARDS)) {
      if (s.running.size === 0) m.delete(s.id);
    }
  }
  return m;
}

function getControlTelemetryThrottleMap(): Map<string, number> {
  const g = globalThis as unknown as Record<string, unknown>;
  if (!g[CONTROL_TELEMETRY_KEY]) g[CONTROL_TELEMETRY_KEY] = new Map<string, number>();
  return g[CONTROL_TELEMETRY_KEY] as Map<string, number>;
}

function serializeStoryboardState(state: StoryboardState): PersistedStoryboardEntry {
  return {
    id: state.id,
    createdAt: state.createdAt,
    updatedAt: state.updatedAt,
    plan: state.plan,
    plates: Array.from(state.plates.values()).sort((a, b) => a.shotIndex - b.shotIndex),
    ...(state.error ? { error: state.error } : {}),
  };
}

async function persistStoryboardState(state: StoryboardState): Promise<void> {
  const snapshot = serializeStoryboardState(state);
  const now = Date.now();
  await mutateCollectionJson<PersistedStoryboardEntry[], void>(STORYBOARDS_FILE, [], (cur) => {
    const rawList = Array.isArray(cur)
      ? cur
      : Array.isArray((cur as unknown as { storyboards?: PersistedStoryboardEntry[] })?.storyboards)
        ? (cur as unknown as { storyboards: PersistedStoryboardEntry[] }).storyboards
        : [];
    const kept = rawList.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        item.id !== snapshot.id &&
        now - Number(item.updatedAt || item.createdAt || 0) <= STORYBOARD_TTL_MS,
    );
    const next = [snapshot, ...kept]
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, MAX_STORYBOARDS);
    return { next };
  });
}

async function getOrHydrateStoryboard(id: string): Promise<StoryboardState | null> {
  const mem = store().get(id);
  if (mem) return mem;

  const raw = await readCollectionJson<PersistedStoryboardEntry[]>(STORYBOARDS_FILE, []).catch(
    () => [] as PersistedStoryboardEntry[],
  );
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as unknown as { storyboards?: PersistedStoryboardEntry[] })?.storyboards)
      ? (raw as unknown as { storyboards: PersistedStoryboardEntry[] }).storyboards
      : [];
  const now = Date.now();
  const entry = list.find(
    (item) =>
      item &&
      item.id === id &&
      item.plan &&
      Array.isArray(item.plan.shots) &&
      now - Number(item.updatedAt || item.createdAt || 0) <= STORYBOARD_TTL_MS,
  );
  if (!entry) return null;

  // Re-check store in case a concurrent call hydrated first
  const raced = store().get(id);
  if (raced) return raced;

  const fs = await import("node:fs/promises");
  const { getCachedPlate, getCachedPlateLayers } = await import("./generated-asset-cache");
  const plates = new Map<number, KidsCinemaPlateRecord>();

  if (Array.isArray(entry.plates)) {
    for (const rec of entry.plates) {
      if (!rec || !Number.isInteger(rec.shotIndex)) continue;
      let filePath = rec.filePath;
      let ok = false;
      if (typeof filePath === "string" && filePath.length > 0) {
        const st = await fs.stat(filePath).catch(() => null);
        ok = Boolean(st?.isFile() && st.size >= 512);
      }
      if (!ok && rec.cacheKey) {
        const cached = await getCachedPlate(rec.cacheKey).catch(() => null);
        if (cached) {
          filePath = cached.filePath;
          ok = true;
        }
      }
      if (!ok) continue;

      let layers = Array.isArray(rec.layers) ? rec.layers : undefined;
      if ((!layers || layers.length === 0) && rec.cacheKey) {
        const diskLayers = await getCachedPlateLayers(rec.cacheKey).catch(() => []);
        if (diskLayers.length > 0) layers = diskLayers;
      }
      plates.set(rec.shotIndex, {
        ...rec,
        filePath,
        ...(layers && layers.length > 0 ? { layers } : {}),
      });
    }
  }

  const hydrated: StoryboardState = {
    id: entry.id,
    createdAt: Number(entry.createdAt) || now,
    updatedAt: Number(entry.updatedAt) || now,
    plan: entry.plan,
    plates,
    running: new Set<number>(),
    ...(entry.error ? { error: entry.error } : {}),
  };
  store().set(id, hydrated);
  return hydrated;
}

function emitStoryboardUpdated(state: StoryboardState, reason?: string): void {
  emitStudioEvent({
    type: "storyboard:updated",
    storyboardId: state.id,
    completedCount: state.plates.size,
    totalCount: state.plan.shots.length,
    runningCount: state.running.size,
    reason,
    timestamp: Date.now(),
  });
}

function assertStoryboardId(id: unknown): string {
  const s = String(id || "");
  if (!/^sb_[a-z0-9_]{6,40}$/i.test(s)) throw new Error("Невалиден storyboard id");
  return s;
}

function assertShotIndex(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(15, Math.floor(n)));
}

function clampText(v: unknown, max: number): string {
  return String(v ?? "").slice(0, max);
}

function assertEnumValue<T extends string>(
  raw: unknown,
  allowed: readonly T[],
  errorBg: string,
): T {
  const val = String(raw ?? "");
  if (!(allowed as readonly string[]).includes(val)) {
    throw new Error(errorBg);
  }
  return val as T;
}

function lruGet(cache: Map<string, string>, key: string): string | undefined {
  const hit = cache.get(key);
  if (hit !== undefined) {
    cache.delete(key);
    cache.set(key, hit);
  }
  return hit;
}

function lruSet(cache: Map<string, string>, key: string, val: string, maxEntries: number): void {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, val);
  while (cache.size > maxEntries) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

async function previewDataUrl(filePath: string): Promise<string | null> {
  try {
    const sharp = (await import("sharp")).default;
    const buf = await sharp(filePath)
      .resize(270, 480, { fit: "cover" })
      .webp({ quality: 80 })
      .toBuffer();
    return `data:image/webp;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

async function layerPreviewDataUrl(filePath: string): Promise<string | null> {
  try {
    const sharp = (await import("sharp")).default;
    const buf = await sharp(filePath)
      .resize(216, 384, { fit: "cover" })
      .webp({ quality: 74, alphaQuality: 80 })
      .toBuffer();
    return `data:image/webp;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

const previewCache = new Map<string, string>();
const layerPreviewCache = new Map<string, string>();

async function cachedPreview(rec: KidsCinemaPlateRecord): Promise<string | null> {
  const key = `${rec.cacheKey}:270x480`;
  const hit = lruGet(previewCache, key);
  if (hit) return hit;
  const url = await previewDataUrl(rec.filePath);
  if (url) lruSet(previewCache, key, url, 240);
  return url;
}

async function cachedLayerPreviews(rec: KidsCinemaPlateRecord): Promise<string[]> {
  let layers = rec.layers;
  if ((!layers || layers.length === 0) && rec.cacheKey) {
    const { getCachedPlateLayers } = await import("./generated-asset-cache");
    const diskLayers = await getCachedPlateLayers(rec.cacheKey).catch(() => []);
    if (diskLayers.length > 0) {
      rec.layers = diskLayers;
      layers = diskLayers;
    }
  }
  if (!layers || layers.length === 0) return [];

  const ordered = [...layers].sort((a, b) => a.depth - b.depth);
  const urls = await Promise.all(
    ordered.map(async (layer, idx) => {
      const cacheKey = `${layer.cacheKey || `${rec.cacheKey}_L${idx}`}:216x384`;
      const hit = lruGet(layerPreviewCache, cacheKey);
      if (hit) return hit;
      const url = await layerPreviewDataUrl(layer.filePath);
      if (url) lruSet(layerPreviewCache, cacheKey, url, 400);
      return url;
    }),
  );

  return urls.every((u): u is string => typeof u === "string" && u.length > 0) ? urls : [];
}

function fallbackComputeVariationKey(
  spec: Pick<
    KidsCinemaShotSpec,
    "environment" | "timeOfDay" | "weather" | "lighting" | "shotType" | "foreground" | "subjectAnchor"
  >,
): string {
  const anchorSlug = String(spec.subjectAnchor || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return [
    spec.environment,
    spec.timeOfDay,
    spec.weather,
    spec.lighting,
    spec.shotType,
    spec.foreground || "none",
    anchorSlug,
  ].join(":");
}

async function computeShotVariationKey(
  spec: Pick<
    KidsCinemaShotSpec,
    "environment" | "timeOfDay" | "weather" | "lighting" | "shotType" | "foreground" | "subjectAnchor"
  >,
): Promise<string> {
  const ledgerMod = (await import("./visual-uniqueness-ledger")) as Record<string, unknown>;
  if (typeof ledgerMod.computeVariationKey === "function") {
    return (
      ledgerMod.computeVariationKey as (
        s: Pick<
          KidsCinemaShotSpec,
          | "environment"
          | "timeOfDay"
          | "weather"
          | "lighting"
          | "shotType"
          | "foreground"
          | "subjectAnchor"
        >,
      ) => string
    )(spec);
  }
  return fallbackComputeVariationKey(spec);
}

async function computeStoryboardUniqueness(
  shots: KidsCinemaShotSpec[],
): Promise<StoryboardUniquenessAudit> {
  const ledgerMod = await import("./visual-uniqueness-ledger");
  const ledger = await ledgerMod
    .readLedger()
    .catch(() => ({ videos: [], dailyImages: {} }));
  const modAny = ledgerMod as Record<string, unknown>;
  if (typeof modAny.auditPlanUniqueness === "function") {
    return (
      modAny.auditPlanUniqueness as (
        s: KidsCinemaShotSpec[],
        l: typeof ledger,
      ) => StoryboardUniquenessAudit
    )(shots, ledger);
  }
  const seen = new Map<string, number>();
  const dupSet = new Set<string>();
  const dupIndices: number[] = [];
  let maxHistorySimilarity = 0;
  shots.forEach((s, idx) => {
    const prev = seen.get(s.environment);
    if (prev !== undefined) {
      dupSet.add(s.environment);
      if (!dupIndices.includes(prev)) dupIndices.push(prev);
      dupIndices.push(idx);
    } else {
      seen.set(s.environment, idx);
    }
    const sim = ledgerMod.maxSimilarityToHistory(ledgerMod.shotFingerprint(s), ledger);
    if (sim > maxHistorySimilarity) maxHistorySimilarity = sim;
  });
  return {
    zeroIntraRepeats: dupSet.size === 0,
    duplicateEnvironments: Array.from(dupSet),
    duplicateShotIndices: dupIndices.sort((a, b) => a - b),
    maxHistorySimilarity: Math.round(maxHistorySimilarity * 1000) / 1000,
    uniqueEnvironmentCount: seen.size,
  };
}

async function loadLedgerStats(): Promise<KidsCinemaLedgerStats> {
  const ledgerMod = await import("./visual-uniqueness-ledger");
  const modAny = ledgerMod as Record<string, unknown>;
  if (typeof modAny.getLedgerUniquenessStats === "function") {
    return await (modAny.getLedgerUniquenessStats as () => Promise<KidsCinemaLedgerStats>)();
  }
  const [st, usage] = await Promise.all([
    ledgerMod.readLedger().catch(() => ({ videos: [], dailyImages: {} })),
    ledgerMod.getDailyImageUsage().catch(() => ({ used: 0, cap: 60 })),
  ]);
  const envSet = new Set<string>();
  let totalRecordedShots = 0;
  for (const v of st.videos) {
    const fps = Array.isArray(v.fingerprints) ? v.fingerprints : [];
    totalRecordedShots += fps.length;
    for (const fp of fps) {
      const m = fp.match(/(?:^|\|)env:([a-z0-9_]+)/i);
      if (m?.[1]) envSet.add(m[1]);
    }
  }
  return {
    trackedVideos: st.videos.length,
    totalRecordedShots,
    uniqueEnvironmentsUsed: envSet.size,
    recentEnvironmentCooldowns: Array.from(envSet).slice(0, 12),
    dailyUsed: usage.used,
    dailyCap: usage.cap,
  };
}

function pickUniqueFromPool<T>(arr: readonly T[], count: number, rand: () => number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (copy.length > 0 && out.length < count) {
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  }
  return out;
}

export const planKidsCinemaStoryboard = createServerFn({ method: "POST" })
  .validator(
    (input: {
      title?: string;
      script: string;
      styleMode?: string;
      characterMode?: string;
      durationSec?: number;
    }) => ({
      title: clampText(input?.title, 300),
      script: clampText(input?.script, 6000),
      styleMode: clampText(input?.styleMode, 40),
      characterMode: clampText(input?.characterMode, 40),
      durationSec:
        Number(input?.durationSec) > 0 ? Math.min(600, Number(input.durationSec)) : undefined,
    }),
  )
  .handler(async ({ data }) => {
    if (!data.script.trim()) throw new Error("Липсва текст на скрипта");
    const { planKidsCinemaShots } = await import("./scene-art-director");
    const { normalizeCharacterMode, normalizeStyleMode } = await import("./kids-cinema-pipeline");
    const plan = await planKidsCinemaShots({
      title: data.title,
      script: data.script,
      styleMode: normalizeStyleMode(data.styleMode),
      characterMode: normalizeCharacterMode(data.characterMode),
      durationSec: data.durationSec,
    });
    const now = Date.now();
    const id = `sb_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const state: StoryboardState = {
      id,
      createdAt: now,
      updatedAt: now,
      plan,
      plates: new Map(),
      running: new Set(),
    };
    store().set(id, state);
    await persistStoryboardState(state);
    emitStoryboardUpdated(state, "planned");
    recordStudioTelemetry({
      level: "info",
      category: "render",
      messageBg: `Планиран Kids Cinema сториборд (${plan.shots.length} уникални кадъра, стил: ${plan.styleMode}).`,
      meta: {
        storyboardId: id,
        shotCount: plan.shots.length,
        styleMode: plan.styleMode,
        directorSource: plan.source,
      },
    });
    return { storyboardId: id, plan };
  });

async function runGeneration(state: StoryboardState, shotIndices: number[]) {
  if (shotIndices.length === 0) return;
  const { generateShotPlates } = await import("./cartoon-plate-generator");
  const subPlan: KidsCinemaShotPlan = {
    ...state.plan,
    shots: state.plan.shots.filter((s) => shotIndices.includes(s.shotIndex)),
  };
  state.error = undefined;
  for (const i of shotIndices) state.running.add(i);
  emitStoryboardUpdated(state, "generation_started");

  try {
    await generateShotPlates({
      plan: subPlan,
      recordInLedger: false,
      onProgress: (e) => {
        if (e.record) {
          state.plates.set(e.shotIndex, e.record);
          state.running.delete(e.shotIndex);
          state.updatedAt = Date.now();
          emitStoryboardUpdated(state, "plate_ready");
          recordStudioTelemetry({
            level: "info",
            category: "render",
            messageBg: `Готов 2.5D фон за кадър #${e.shotIndex + 1} (${e.record.source}) в сториборд ${state.id}.`,
            meta: {
              storyboardId: state.id,
              shotIndex: e.shotIndex,
              source: e.record.source,
              completedCount: state.plates.size,
              totalCount: state.plan.shots.length,
            },
          });
          void persistStoryboardState(state).catch(() => {});
        }
      },
    });
  } catch (e) {
    state.error = (e as Error)?.message?.slice(0, 200) || "Грешка при генериране";
    recordStudioTelemetry({
      level: "warn",
      category: "render",
      messageBg: `Грешка при генериране на фон за сториборд ${state.id}: ${state.error}`,
      meta: { storyboardId: state.id },
    });
  } finally {
    for (const i of shotIndices) state.running.delete(i);
    state.updatedAt = Date.now();
    await persistStoryboardState(state).catch(() => {});
    emitStoryboardUpdated(state, state.error ? "generation_error" : "generation_completed");
  }
}

export const startKidsCinemaStoryboardPlates = createServerFn({ method: "POST" })
  .validator((input: { storyboardId: string; skipShotIndices?: number[] }) => ({
    storyboardId: assertStoryboardId(input?.storyboardId),
    skip: Array.isArray(input?.skipShotIndices)
      ? input.skipShotIndices.map(Number).filter(Number.isInteger).slice(0, 16)
      : [],
  }))
  .handler(async ({ data }) => {
    const state = await getOrHydrateStoryboard(data.storyboardId);
    if (!state) throw new Error("Storyboard-ът е изтекъл. Генерирайте кадрите отново.");
    const todo = state.plan.shots
      .map((s) => s.shotIndex)
      .filter((i) => !data.skip.includes(i) && !state.running.has(i));
    void runGeneration(state, todo);
    return { started: todo.length };
  });

export const regenerateKidsCinemaShot = createServerFn({ method: "POST" })
  .validator((input: { storyboardId: string; shotIndex: number; description?: string }) => ({
    storyboardId: assertStoryboardId(input?.storyboardId),
    shotIndex: assertShotIndex(input?.shotIndex),
    description: input?.description ? clampText(input.description, 420) : undefined,
  }))
  .handler(async ({ data }) => {
    const state = await getOrHydrateStoryboard(data.storyboardId);
    if (!state) throw new Error("Storyboard-ът е изтекъл.");
    const idx = state.plan.shots.findIndex((s) => s.shotIndex === data.shotIndex);
    if (idx === -1) throw new Error("Няма такъв кадър");

    const directorMod = await import("./scene-art-director");
    const { mulberry32 } = await import("./noor-atmosphere-engine");
    const rand = mulberry32((Date.now() ^ (data.shotIndex * 2654435761)) >>> 0);
    const cur = state.plan.shots[idx];
    const usedOtherEnvs = new Set<KidsCinemaEnvironment>(
      state.plan.shots.filter((_, j) => j !== idx).map((s) => s.environment),
    );

    const mutateFn = directorMod.mutateForUniqueness as (
      spec: KidsCinemaShotSpec,
      r: () => number,
      usedEnvs?: Set<KidsCinemaEnvironment>,
    ) => KidsCinemaShotSpec;

    let next = data.description
      ? { ...cur, description: directorMod.sanitizeDescription(data.description, cur.description) }
      : mutateFn(cur, rand, usedOtherEnvs);

    // Guarantee zero intra-video environment collision even after mutation
    if (usedOtherEnvs.has(next.environment)) {
      next = { ...next, environment: cur.environment };
    }

    // Fresh variant marker guarantees a new content-addressed cache key even for identical text
    const subjectAnchor = `${next.subjectAnchor.replace(/ \(variant \d+\)$/, "")} (variant ${Math.floor(rand() * 9000) + 1000})`;
    const variationKey = await computeShotVariationKey({
      environment: next.environment,
      timeOfDay: next.timeOfDay,
      weather: next.weather,
      lighting: next.lighting,
      shotType: next.shotType,
      foreground: next.foreground,
      subjectAnchor,
    });
    next = {
      ...next,
      subjectAnchor,
      variationKey,
    };

    state.plan = {
      ...state.plan,
      seed: (state.plan.seed + 1) >>> 0,
      shots: state.plan.shots.map((s, i) => (i === idx ? next : s)),
    };
    state.plates.delete(data.shotIndex);
    state.updatedAt = Date.now();
    await persistStoryboardState(state);
    emitStoryboardUpdated(state, "shot_regenerating");
    recordStudioTelemetry({
      level: "info",
      category: "render",
      messageBg: `Регенериране на кадър #${data.shotIndex + 1} (${next.environment}) в сториборд ${state.id}.`,
      meta: {
        storyboardId: state.id,
        shotIndex: data.shotIndex,
        environment: next.environment,
      },
    });
    void runGeneration(state, [data.shotIndex]);
    return { plan: state.plan };
  });

export const updateKidsCinemaShotControls = createServerFn({ method: "POST" })
  .validator(
    (input: {
      storyboardId: string;
      shotIndex: number;
      controls?: Partial<KidsCinemaShotControls>;
      camera?: KidsCinemaCameraMove;
      transitionIn?: KidsCinemaTransition;
      atmosphere?: KidsCinemaAtmosphereKind[];
      foreground?: KidsCinemaForegroundKind;
    }) => {
      const storyboardId = assertStoryboardId(input?.storyboardId);
      const shotIndex = assertShotIndex(input?.shotIndex);
      const controls =
        input?.controls && typeof input.controls === "object" ? input.controls : undefined;
      const camera =
        input?.camera !== undefined
          ? assertEnumValue(
              input.camera,
              ALL_KIDS_CINEMA_CAMERA_MOVES,
              "Невалидно движение на камерата",
            )
          : undefined;
      const transitionIn =
        input?.transitionIn !== undefined
          ? assertEnumValue(
              input.transitionIn,
              ALL_KIDS_CINEMA_TRANSITIONS,
              "Невалиден преход между кадрите",
            )
          : undefined;
      let atmosphere: KidsCinemaAtmosphereKind[] | undefined;
      if (input?.atmosphere !== undefined) {
        if (!Array.isArray(input.atmosphere)) {
          throw new Error("Невалиден списък с атмосферни слоеве");
        }
        const dedup = new Set<KidsCinemaAtmosphereKind>();
        for (const item of input.atmosphere.slice(0, 8)) {
          const checked = assertEnumValue(
            item,
            ALL_KIDS_CINEMA_ATMOSPHERE_KINDS,
            "Невалиден атмосферен слой",
          );
          dedup.add(checked);
        }
        atmosphere = Array.from(dedup);
      }
      const foreground =
        input?.foreground !== undefined
          ? assertEnumValue(
              input.foreground,
              ALL_KIDS_CINEMA_FOREGROUND_KINDS,
              "Невалиден елемент на преден план",
            )
          : undefined;
      return {
        storyboardId,
        shotIndex,
        controls,
        camera,
        transitionIn,
        atmosphere,
        foreground,
      };
    },
  )
  .handler(async ({ data }) => {
    const state = await getOrHydrateStoryboard(data.storyboardId);
    if (!state) throw new Error("Storyboard-ът е изтекъл.");
    const idx = state.plan.shots.findIndex((s) => s.shotIndex === data.shotIndex);
    if (idx === -1) throw new Error("Няма такъв кадър");

    const cur = state.plan.shots[idx];
    const nextControls = clampShotControls({ ...cur.controls, ...(data.controls || {}) });
    const nextShot: KidsCinemaShotSpec = {
      ...cur,
      controls: nextControls,
      ...(data.camera !== undefined ? { camera: data.camera } : {}),
      ...(data.transitionIn !== undefined ? { transitionIn: data.transitionIn } : {}),
      ...(data.atmosphere !== undefined ? { atmosphere: data.atmosphere } : {}),
      ...(data.foreground !== undefined ? { foreground: data.foreground } : {}),
    };

    // 0ms instant real-time control update — preserves existing `state.plates` cache without regenerating!
    state.plan = {
      ...state.plan,
      shots: state.plan.shots.map((s, i) => (i === idx ? nextShot : s)),
    };
    state.updatedAt = Date.now();
    await persistStoryboardState(state);
    emitStoryboardUpdated(state, "controls_updated");

    const telThrottle = getControlTelemetryThrottleMap();
    const prevTelAt = telThrottle.get(state.id) || 0;
    if (state.updatedAt - prevTelAt > 1500) {
      telThrottle.set(state.id, state.updatedAt);
      if (telThrottle.size > 120) {
        const firstKey = telThrottle.keys().next().value;
        if (firstKey) telThrottle.delete(firstKey);
      }
      recordStudioTelemetry({
        level: "info",
        category: "render",
        messageBg: `Обновени реално-времеви визуални контроли за кадър #${data.shotIndex + 1} (${state.id}).`,
        meta: {
          storyboardId: state.id,
          shotIndex: data.shotIndex,
          parallaxDepth: nextControls.parallaxDepth,
          camera: nextShot.camera,
        },
      });
    }

    return { plan: state.plan };
  });

export const applyKidsCinemaPresetToStoryboard = createServerFn({ method: "POST" })
  .validator(
    (input: {
      storyboardId: string;
      presetId: string;
      shotIndex?: number;
      applyAtmosphere?: boolean;
      applyLighting?: boolean;
    }) => ({
      storyboardId: assertStoryboardId(input?.storyboardId),
      presetId: clampText(input?.presetId, 80).trim(),
      shotIndex:
        input?.shotIndex !== undefined && input?.shotIndex !== null
          ? assertShotIndex(input.shotIndex)
          : undefined,
      applyAtmosphere: input?.applyAtmosphere !== false,
      applyLighting: input?.applyLighting !== false,
    }),
  )
  .handler(async ({ data }) => {
    const state = await getOrHydrateStoryboard(data.storyboardId);
    if (!state) throw new Error("Storyboard-ът е изтекъл.");
    const preset = KIDS_VISUAL_PRESETS.find((p) => p.id === data.presetId);
    if (!preset) throw new Error("Невалиден визуален пресет");

    if (
      data.shotIndex !== undefined &&
      !state.plan.shots.some((s) => s.shotIndex === data.shotIndex)
    ) {
      throw new Error("Няма такъв кадър");
    }

    const clampedPresetControls = clampShotControls(preset.controls);
    const updatedShots = state.plan.shots.map((shot) => {
      if (data.shotIndex !== undefined && shot.shotIndex !== data.shotIndex) {
        return shot;
      }
      const nextLighting =
        data.applyLighting && preset.lighting
          ? shot.symbolicOnly &&
            preset.lighting !== "divine_beam" &&
            preset.lighting !== "noor_orb" &&
            preset.lighting !== "safideen_champagne_cone"
            ? shot.lighting
            : preset.lighting
          : shot.lighting;
      return {
        ...shot,
        controls: { ...clampedPresetControls },
        ...(data.applyAtmosphere && preset.atmosphere
          ? { atmosphere: [...preset.atmosphere] }
          : {}),
        lighting: nextLighting,
      };
    });

    // Preserve existing `state.plates` cache unless user explicitly regenerates
    state.plan = {
      ...state.plan,
      shots: updatedShots,
    };
    state.updatedAt = Date.now();
    await persistStoryboardState(state);
    emitStoryboardUpdated(state, "preset_applied");
    recordStudioTelemetry({
      level: "info",
      category: "render",
      messageBg:
        data.shotIndex !== undefined
          ? `Приложен пресет „${preset.labelBg}“ върху кадър #${data.shotIndex + 1}.`
          : `Приложен пресет „${preset.labelBg}“ върху всички ${state.plan.shots.length} кадъра.`,
      meta: {
        storyboardId: state.id,
        presetId: preset.id,
        shotIndex: data.shotIndex ?? -1,
      },
    });
    return { plan: state.plan };
  });

export const swapKidsCinemaShotScene = createServerFn({ method: "POST" })
  .validator(
    (input: {
      storyboardId: string;
      shotIndex: number;
      environment?: KidsCinemaEnvironment;
      timeOfDay?: KidsCinemaTimeOfDay;
      weather?: KidsCinemaWeather;
      lighting?: KidsCinemaLightingRecipe;
    }) => ({
      storyboardId: assertStoryboardId(input?.storyboardId),
      shotIndex: assertShotIndex(input?.shotIndex),
      environment:
        input?.environment !== undefined
          ? assertEnumValue(
              input.environment,
              ALL_KIDS_CINEMA_ENVIRONMENTS,
              "Невалидна кинематографична среда",
            )
          : undefined,
      timeOfDay:
        input?.timeOfDay !== undefined
          ? assertEnumValue(
              input.timeOfDay,
              ALL_KIDS_CINEMA_TIMES_OF_DAY,
              "Невалиден час от денонощието",
            )
          : undefined,
      weather:
        input?.weather !== undefined
          ? assertEnumValue(
              input.weather,
              ALL_KIDS_CINEMA_WEATHERS,
              "Невалидно метеорологично време",
            )
          : undefined,
      lighting:
        input?.lighting !== undefined
          ? assertEnumValue(
              input.lighting,
              ALL_KIDS_CINEMA_LIGHTING_RECIPES,
              "Невалидно осветление",
            )
          : undefined,
    }),
  )
  .handler(async ({ data }) => {
    const state = await getOrHydrateStoryboard(data.storyboardId);
    if (!state) throw new Error("Storyboard-ът е изтекъл.");
    const idx = state.plan.shots.findIndex((s) => s.shotIndex === data.shotIndex);
    if (idx === -1) throw new Error("Няма такъв кадър");

    const cur = state.plan.shots[idx];
    const environment = data.environment ?? cur.environment;

    // Enforce strict zero intra-video scene repetition
    const isDuplicateInVideo = state.plan.shots.some(
      (s, j) => j !== idx && s.environment === environment,
    );
    if (isDuplicateInVideo) {
      throw new Error(
        "Тази сцена вече се използва в друг кадър от същото видео — изберете уникална среда",
      );
    }

    const timeOfDay = data.timeOfDay ?? cur.timeOfDay;
    const weather = data.weather ?? cur.weather;
    const lighting = data.lighting ?? cur.lighting;

    const [styleBible, { mulberry32 }] = await Promise.all([
      import("./kids-cinema-style-bible"),
      import("./noor-atmosphere-engine"),
    ]);
    const rand = mulberry32((Date.now() ^ (data.shotIndex * 2654435761)) >>> 0);

    const basePalKey = styleBible.basePaletteKeyFor(timeOfDay, environment);
    const basePal =
      styleBible.KIDS_BASE_PALETTES[basePalKey] || styleBible.KIDS_BASE_PALETTES.tahajjud_night;
    const palette = styleBible.varyPalette(basePal, rand, 1);

    const elementPool = styleBible.KEY_ELEMENT_POOLS[environment];
    const keyElements =
      Array.isArray(elementPool) && elementPool.length > 0
        ? pickUniqueFromPool(elementPool, 4, rand)
        : cur.keyElements;

    const atmosphere = deriveDefaultAtmosphere({ environment, timeOfDay, weather, lighting });
    const foreground = deriveDefaultForeground(
      { environment, shotType: cur.shotType },
      Math.floor(rand() * 1024),
    );

    const envPrompt =
      styleBible.ENVIRONMENT_PROMPTS[environment] || environment.replace(/_/g, " ");
    const description = `${envPrompt}, featuring ${keyElements.join(", ")}`;
    const baseAnchor = cur.symbolicOnly
      ? "a gentle beam of light and an empty place of honor (the noble person is never shown)"
      : lighting === "divine_beam" || lighting === "safideen_champagne_cone"
        ? "a soft beam of light falling on the main subject, symbolizing guidance"
        : `${keyElements[0] || environment.replace(/_/g, " ")} as the focal point`;
    const subjectAnchor = `${baseAnchor} (variant ${Math.floor(rand() * 9000) + 1000})`;

    const variationKey = await computeShotVariationKey({
      environment,
      timeOfDay,
      weather,
      lighting,
      shotType: cur.shotType,
      foreground,
      subjectAnchor,
    });

    const nextShot: KidsCinemaShotSpec = {
      ...cur,
      environment,
      timeOfDay,
      weather,
      lighting,
      palette,
      keyElements,
      atmosphere,
      foreground,
      description,
      subjectAnchor,
      variationKey,
    };

    state.plan = {
      ...state.plan,
      seed: (state.plan.seed + 1) >>> 0,
      shots: state.plan.shots.map((s, i) => (i === idx ? nextShot : s)),
    };
    state.plates.delete(data.shotIndex);
    state.updatedAt = Date.now();
    await persistStoryboardState(state);
    emitStoryboardUpdated(state, "scene_swapped");
    recordStudioTelemetry({
      level: "info",
      category: "render",
      messageBg: `Сменена сцена за кадър #${data.shotIndex + 1} -> ${environment} (${timeOfDay}, ${weather}).`,
      meta: {
        storyboardId: state.id,
        shotIndex: data.shotIndex,
        environment,
        timeOfDay,
        weather,
        lighting,
      },
    });
    void runGeneration(state, [data.shotIndex]);
    return { plan: state.plan };
  });

export const getKidsCinemaUniquenessReport = createServerFn({ method: "POST" })
  .validator((input?: { storyboardId?: string }) => ({
    storyboardId: input?.storyboardId ? assertStoryboardId(input.storyboardId) : undefined,
  }))
  .handler(async ({ data }): Promise<KidsCinemaUniquenessReport> => {
    const { getPlateCacheStats } = await import("./generated-asset-cache");
    const [ledger, cache] = await Promise.all([
      loadLedgerStats(),
      getPlateCacheStats().catch(() => ({
        plateCount: 0,
        totalBytes: 0,
        totalMb: 0,
        capMb: 2048,
      })),
    ]);

    let uniqueness: StoryboardUniquenessAudit | null = null;
    if (data.storyboardId) {
      const state = await getOrHydrateStoryboard(data.storyboardId);
      if (state) {
        uniqueness = await computeStoryboardUniqueness(state.plan.shots);
      }
    }

    return {
      ...ledger,
      ledger,
      cache,
      plateCache: cache,
      uniqueness,
    };
  });

export const getKidsCinemaStoryboardStatus = createServerFn({ method: "POST" })
  .validator((input: { storyboardId: string }) => ({
    storyboardId: assertStoryboardId(input?.storyboardId),
  }))
  .handler(async ({ data }) => {
    const state = await getOrHydrateStoryboard(data.storyboardId);
    if (!state) return { found: false as const };

    const plates = await Promise.all(
      state.plan.shots.map(async (s) => {
        const rec = state.plates.get(s.shotIndex);
        const [previewUrl, layerPreviewUrls] = rec
          ? await Promise.all([cachedPreview(rec), cachedLayerPreviews(rec)])
          : [null, [] as string[]];
        return {
          shotIndex: s.shotIndex,
          running: state.running.has(s.shotIndex),
          cacheKey: rec?.cacheKey || null,
          source: rec?.source || null,
          fallbackReason: rec?.fallbackReason || null,
          previewUrl,
          layout: (rec?.layout || null) as KidsCinemaPlateLayout | null,
          layerPreviewUrls,
        };
      }),
    );

    const { getDailyImageUsage } = await import("./visual-uniqueness-ledger");
    const [usage, uniqueness] = await Promise.all([
      getDailyImageUsage().catch(() => ({ used: 0, cap: 0 })),
      computeStoryboardUniqueness(state.plan.shots),
    ]);

    return {
      found: true as const,
      plan: state.plan,
      plates,
      error: state.error || null,
      usage,
      uniqueness,
    };
  });

export const getKidsCinemaUsage = createServerFn({ method: "GET" }).handler(async () => {
  const { getDailyImageUsage } = await import("./visual-uniqueness-ledger");
  return getDailyImageUsage();
});
