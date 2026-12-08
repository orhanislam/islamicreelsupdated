/**
 * VISUAL UNIQUENESS LEDGER — remembers the last N videos' shot fingerprints, environments,
 * variation keys, and plate pHashes so the Art Director and Plate Generator never repeat a look
 * within a video or across consecutive videos. Also tracks the daily AI image budget
 * (`KIDS_CINEMA_DAILY_IMAGE_CAP`, default 60).
 */
import { mutateCollectionJson, readCollectionJson } from "./studio-db";
import { hammingHex } from "./generated-asset-cache";
import type { KidsCinemaShotSpec } from "./kids-cinema-types";

const LEDGER_FILE = "kids_cinema_ledger.json";
export const MAX_VIDEOS = 100;

export interface LedgerVideoEntry {
  jobId: string;
  createdAt: number;
  fingerprints: string[];
  pHashes: string[];
  summaries: string[];
  /** v3: ordered environment IDs used in this video for cross-video cooldown rotation. */
  environments?: string[];
  /** v3: per-shot deterministic variation keys recorded for exact collision prevention. */
  variationKeys?: string[];
}

export interface LedgerState {
  videos: LedgerVideoEntry[];
  dailyImages: Record<string, number>;
}

const EMPTY: LedgerState = { videos: [], dailyImages: {} };

export function getDailyImageCap(): number {
  const v = Number(
    typeof process !== "undefined" ? process.env?.KIDS_CINEMA_DAILY_IMAGE_CAP : undefined,
  );
  return Number.isFinite(v) && v >= 0 ? Math.floor(v) : 160;
}

function todayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

const STOP = new Set([
  "a",
  "an",
  "the",
  "of",
  "with",
  "and",
  "in",
  "on",
  "at",
  "to",
  "for",
  "from",
  "small",
  "large",
  "soft",
  "gentle",
  "warm",
]);

/** Order-independent token fingerprint of a shot's visual identity. */
export function shotFingerprint(
  spec: Pick<
    KidsCinemaShotSpec,
    "environment" | "timeOfDay" | "weather" | "lighting" | "keyElements"
  >,
): string {
  const tokens = new Set<string>([
    `env:${spec.environment}`,
    `tod:${spec.timeOfDay}`,
    `wx:${spec.weather}`,
    `lt:${spec.lighting}`,
  ]);
  for (const el of spec.keyElements || []) {
    for (const w of String(el)
      .toLowerCase()
      .split(/[^a-z]+/)) {
      if (w.length > 2 && !STOP.has(w)) tokens.add(w);
    }
  }
  return Array.from(tokens).sort().join("|");
}

/**
 * Deterministic, compact variation key capturing a shot's full visual recipe
 * (environment + time + weather + lighting + framing + anchor).
 */
export function computeVariationKey(
  spec: Pick<
    KidsCinemaShotSpec,
    | "environment"
    | "timeOfDay"
    | "weather"
    | "lighting"
    | "shotType"
    | "foreground"
    | "subjectAnchor"
  >,
): string {
  const fg = spec.foreground || "none";
  const anchorSlug = String(spec.subjectAnchor || "")
    .toLowerCase()
    .split(/[^a-z0-9\u0400-\u04ff]+/i)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .slice(0, 4)
    .join("-");
  return `${spec.environment}__${spec.timeOfDay}__${spec.weather}__${spec.lighting}__${spec.shotType}__${fg}${anchorSlug ? `__${anchorSlug}` : ""}`;
}

export function jaccard(a: string, b: string): number {
  const A = new Set(a.split("|").filter(Boolean));
  const B = new Set(b.split("|").filter(Boolean));
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

export const SPEC_SIMILARITY_LIMIT = 0.55;
export const PHASH_DISTANCE_LIMIT = 10;

function extractEnvironmentsFromEntry(v: LedgerVideoEntry): string[] {
  if (Array.isArray(v.environments) && v.environments.length > 0) {
    return v.environments.filter((e): e is string => typeof e === "string" && e.length > 0);
  }
  const derived: string[] = [];
  for (const fp of v.fingerprints || []) {
    for (const tok of String(fp).split("|")) {
      if (tok.startsWith("env:") && tok.length > 4) {
        derived.push(tok.slice(4));
      }
    }
  }
  return derived;
}

export async function readLedger(): Promise<LedgerState> {
  const st = await readCollectionJson<LedgerState>(LEDGER_FILE, EMPTY);
  return { videos: Array.isArray(st?.videos) ? st.videos : [], dailyImages: st?.dailyImages || {} };
}

/**
 * Counts how many times each environment appeared across the most recent `windowVideos`
 * ledger entries so the Art Director can rotate away from recently used scenes.
 */
export function getRecentEnvironmentCounts(
  state: LedgerState,
  windowVideos = 12,
): Map<string, number> {
  const counts = new Map<string, number>();
  if (!state?.videos?.length || windowVideos <= 0) return counts;
  const recent = [...state.videos]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, windowVideos);
  for (const v of recent) {
    for (const env of extractEnvironmentsFromEntry(v)) {
      counts.set(env, (counts.get(env) || 0) + 1);
    }
  }
  return counts;
}

/** Compact "avoid" list for the LLM prompt (most recent first). */
export function buildAvoidList(state: LedgerState, max = 24): string[] {
  const out: string[] = [];
  for (const v of [...state.videos].sort((a, b) => b.createdAt - a.createdAt)) {
    for (const s of v.summaries || []) {
      if (out.length >= max) return out;
      out.push(s);
    }
    if (out.length < max && (!v.summaries || v.summaries.length === 0)) {
      for (const env of extractEnvironmentsFromEntry(v)) {
        if (out.length >= max) return out;
        out.push(env);
      }
    }
  }
  return out;
}

export function maxSimilarityToHistory(
  fp: string,
  state: LedgerState,
  excludeJobId?: string,
): number {
  let best = 0;
  for (const v of state.videos) {
    if (excludeJobId && v.jobId === excludeJobId) continue;
    for (const f of v.fingerprints || []) best = Math.max(best, jaccard(fp, f));
  }
  return best;
}

export function isNearDuplicatePlate(
  pHash: string,
  state: LedgerState,
  excludeJobId?: string,
): boolean {
  for (const v of state.videos) {
    if (excludeJobId && v.jobId === excludeJobId) continue;
    for (const h of v.pHashes || []) if (hammingHex(pHash, h) < PHASH_DISTANCE_LIMIT) return true;
  }
  return false;
}

/**
 * Audits a planned shot list for strict intra-video uniqueness (zero duplicate environments,
 * zero duplicate variationKeys) and measures maximum similarity against cross-video ledger history.
 */
export function auditPlanUniqueness(
  shots: KidsCinemaShotSpec[],
  ledger?: LedgerState,
  excludeJobId?: string,
): {
  zeroIntraRepeats: boolean;
  duplicateEnvironments: string[];
  duplicateShotIndices: number[];
  maxHistorySimilarity: number;
  uniqueEnvironmentCount: number;
} {
  const envCounts = new Map<string, number>();
  const seenEnvs = new Set<string>();
  const seenKeys = new Set<string>();
  const duplicateShotIndices: number[] = [];

  shots.forEach((shot, idx) => {
    const env = shot.environment;
    envCounts.set(env, (envCounts.get(env) || 0) + 1);
    const key = shot.variationKey || computeVariationKey(shot);
    const isDupEnv = seenEnvs.has(env);
    const isDupKey = seenKeys.has(key);
    if (isDupEnv || isDupKey) {
      duplicateShotIndices.push(idx);
    }
    seenEnvs.add(env);
    seenKeys.add(key);
  });

  const duplicateEnvironments = Array.from(envCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([env]) => env);

  let maxHistorySimilarity = 0;
  if (ledger && Array.isArray(ledger.videos) && ledger.videos.length > 0) {
    for (const shot of shots) {
      const sim = maxSimilarityToHistory(shotFingerprint(shot), ledger, excludeJobId);
      if (sim > maxHistorySimilarity) maxHistorySimilarity = sim;
    }
  }

  return {
    zeroIntraRepeats: duplicateEnvironments.length === 0 && duplicateShotIndices.length === 0,
    duplicateEnvironments,
    duplicateShotIndices,
    maxHistorySimilarity,
    uniqueEnvironmentCount: seenEnvs.size,
  };
}

export async function recordVideoInLedger(
  entry: Omit<LedgerVideoEntry, "createdAt">,
): Promise<void> {
  const normalizedEnvs =
    Array.isArray(entry.environments) && entry.environments.length > 0
      ? entry.environments
      : extractEnvironmentsFromEntry({ ...entry, createdAt: 0 });
  const normalizedVarKeys = Array.isArray(entry.variationKeys) ? entry.variationKeys : [];

  await mutateCollectionJson<LedgerState, void>(LEDGER_FILE, EMPTY, (cur) => {
    const videos = (Array.isArray(cur?.videos) ? cur.videos : []).filter(
      (v) => v.jobId !== entry.jobId,
    );
    videos.push({
      ...entry,
      environments: normalizedEnvs,
      variationKeys: normalizedVarKeys,
      createdAt: Date.now(),
    });
    videos.sort((a, b) => b.createdAt - a.createdAt);
    return { next: { videos: videos.slice(0, MAX_VIDEOS), dailyImages: cur?.dailyImages || {} } };
  });
}

/** Atomically reserves `n` images from today's budget. Returns how many were granted. */
export async function reserveDailyImages(n: number): Promise<number> {
  const cap = getDailyImageCap();
  return mutateCollectionJson<LedgerState, number>(LEDGER_FILE, EMPTY, (cur) => {
    const key = todayKey();
    const daily: Record<string, number> = {};
    // keep only the last 7 days
    for (const [k, v] of Object.entries(cur?.dailyImages || {})) {
      if (Date.now() - Date.parse(k) < 7 * 86400_000) daily[k] = v;
    }
    const used = daily[key] || 0;
    const granted = Math.max(0, Math.min(n, cap - used));
    daily[key] = used + granted;
    return { next: { videos: cur?.videos || [], dailyImages: daily }, result: granted };
  });
}

/** Return unused reservations (e.g. on cache hits or failures before the API call). */
export async function releaseDailyImages(n: number): Promise<void> {
  if (n <= 0) return;
  await mutateCollectionJson<LedgerState, void>(LEDGER_FILE, EMPTY, (cur) => {
    const key = todayKey();
    const daily = { ...(cur?.dailyImages || {}) };
    daily[key] = Math.max(0, (daily[key] || 0) - n);
    return { next: { videos: cur?.videos || [], dailyImages: daily } };
  });
}

export async function getDailyImageUsage(): Promise<{ used: number; cap: number }> {
  const st = await readLedger();
  return { used: st.dailyImages[todayKey()] || 0, cap: getDailyImageCap() };
}

/**
 * Returns aggregated cross-video uniqueness & daily AI budget telemetry for Studio UI and `/api/health`.
 */
export async function getLedgerUniquenessStats(): Promise<{
  trackedVideos: number;
  totalRecordedShots: number;
  uniqueEnvironmentsUsed: number;
  recentEnvironmentCooldowns: string[];
  dailyUsed: number;
  dailyCap: number;
}> {
  const st = await readLedger();
  const uniqueEnvs = new Set<string>();
  let totalRecordedShots = 0;

  for (const v of st.videos) {
    const envs = extractEnvironmentsFromEntry(v);
    for (const e of envs) uniqueEnvs.add(e);
    totalRecordedShots += Math.max(
      v.fingerprints?.length || 0,
      envs.length,
      v.variationKeys?.length || 0,
    );
  }

  const recentCounts = getRecentEnvironmentCounts(st, 8);
  const recentEnvironmentCooldowns = Array.from(recentCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([env]) => env);

  return {
    trackedVideos: st.videos.length,
    totalRecordedShots,
    uniqueEnvironmentsUsed: uniqueEnvs.size,
    recentEnvironmentCooldowns,
    dailyUsed: st.dailyImages[todayKey()] || 0,
    dailyCap: getDailyImageCap(),
  };
}
