import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { emitStudioEvent } from "./studio-events";
import { getStudioFilePath } from "./studio-storage";

/**
 * NUR STUDIO — UNIFIED TRANSACTIONAL DATA REPOSITORY & OPTIONAL SUPABASE MIRROR
 *
 * Eliminates cross-module lost-update race conditions on `jobs.json`, `program_progress.json`,
 * and shared studio collections via a singleton `globalThis` lock map (`__NUR_STUDIO_DB_V2__`).
 *
 * Provides:
 *  - Serialized read-modify-write transactions (`withCollectionLock`, `mutateStudioJobs`)
 *  - Automatic payload compaction (`compactStudioJobForDisk`) keeping `jobs.json` < 80 KB
 *  - Cross-device 7-Day Weekly Program completion sync (`program_progress.json`)
 *  - Non-blocking Optional Supabase Cloud Mirror when `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` exist
 */

const GLOBAL_DB_STATE_KEY = "__NUR_STUDIO_DB_V2__";

interface StudioDbGlobalState {
  locks: Map<string, Promise<unknown>>;
  mirrorTimers: Map<string, ReturnType<typeof setTimeout>>;
  lastSupabaseMirrorAt: number;
  lastSupabasePullAt: number;
  lastSupabaseMirrorOk: boolean | null;
  supabaseTableMode: "studio_collections" | "legacy_translations_cache" | "unknown";
}

function getDbState(): StudioDbGlobalState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_DB_STATE_KEY]) {
    g[GLOBAL_DB_STATE_KEY] = {
      locks: new Map<string, Promise<unknown>>(),
      mirrorTimers: new Map<string, ReturnType<typeof setTimeout>>(),
      lastSupabaseMirrorAt: 0,
      lastSupabasePullAt: 0,
      lastSupabaseMirrorOk: null,
      supabaseTableMode: "unknown",
    } satisfies StudioDbGlobalState;
  }
  const st = g[GLOBAL_DB_STATE_KEY] as StudioDbGlobalState;
  if (typeof st.lastSupabasePullAt !== "number") st.lastSupabasePullAt = 0;
  if (!st.supabaseTableMode) st.supabaseTableMode = "unknown";
  return st;
}

/**
 * Acquires a strict FIFO promise lock for `collectionKey` across all SSR modules & chunks.
 */
export function withCollectionLock<T>(
  collectionKey: string,
  fn: () => Promise<T>,
): Promise<T> {
  const state = getDbState();
  const prev = state.locks.get(collectionKey) ?? Promise.resolve();
  const next = prev.then(
    () => fn(),
    () => fn(),
  );
  state.locks.set(
    collectionKey,
    next.catch(() => {}),
  );
  return next;
}

// ============================================================================
// OPTIONAL SUPABASE CLOUD MIRROR ADAPTER (ZERO-CONFIG LOCAL BY DEFAULT)
// ============================================================================

export function getSupabaseMirrorCredentials(): { url: string; serviceKey: string } | null {
  if (typeof process === "undefined") return null;
  const url = String(
    process.env?.SUPABASE_URL || process.env?.VITE_SUPABASE_URL || "",
  ).trim();
  const serviceKey = String(process.env?.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (url.startsWith("http") && serviceKey.length > 20) {
    return { url, serviceKey };
  }
  return null;
}

export function isSupabaseCloudMirrorEnabled(): boolean {
  return getSupabaseMirrorCredentials() !== null;
}

export function getSupabaseMirrorTelemetry(): {
  enabled: boolean;
  lastMirroredAt: number;
  lastPulledAt: number;
  lastOk: boolean | null;
  tableMode: "studio_collections" | "legacy_translations_cache" | "unknown";
} {
  const st = getDbState();
  return {
    enabled: isSupabaseCloudMirrorEnabled(),
    lastMirroredAt: st.lastSupabaseMirrorAt,
    lastPulledAt: st.lastSupabasePullAt,
    lastOk: st.lastSupabaseMirrorOk,
    tableMode: st.supabaseTableMode,
  };
}

/**
 * Thread-safe atomic JSON collection reader backed by `.bak` self-healing recovery.
 */
export async function readCollectionJson<T>(filename: string, fallback: T): Promise<T> {
  return withCollectionLock(filename, async () => {
    const filePath = await getStudioFilePath(filename);
    return await readJsonWithBackupRecovery<T>(filePath, fallback);
  });
}

/**
 * Thread-safe atomic JSON collection read-modify-write transaction with optional cloud mirror.
 */
export async function mutateCollectionJson<T, R = T>(
  filename: string,
  fallback: T,
  mutator: (
    current: T,
  ) =>
    | Promise<{ next: T; result?: R; skipWrite?: boolean; mirrorKey?: string }>
    | { next: T; result?: R; skipWrite?: boolean; mirrorKey?: string },
): Promise<R> {
  return withCollectionLock(filename, async () => {
    const filePath = await getStudioFilePath(filename);
    const current = await readJsonWithBackupRecovery<T>(filePath, fallback);
    const outcome = await mutator(current);
    if (!outcome.skipWrite) {
      await writeJsonWithBackup(filePath, outcome.next);
      if (outcome.mirrorKey) {
        const snapshot = outcome.next;
        scheduleSupabaseMirror(outcome.mirrorKey, async () => snapshot);
      }
    }
    return (outcome.result !== undefined ? outcome.result : (outcome.next as unknown as R));
  });
}

function isMissingStudioCollectionsTableError(err: unknown): boolean {
  const msg = String((err as any)?.message || (err as any)?.details || err || "").toLowerCase();
  const code = String((err as any)?.code || "");
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("studio_collections") &&
      (msg.includes("does not exist") || msg.includes("could not find the table"))
  );
}

function canonicalizeJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeJsonValue(item));
  }
  if (value && typeof value === "object") {
    const src = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(src).sort()) {
      const v = src[key];
      if (v !== undefined) {
        sorted[key] = canonicalizeJsonValue(v);
      }
    }
    return sorted;
  }
  return value;
}

export async function computePayloadChecksumSha256(payload: unknown): Promise<string> {
  const crypto = await import("node:crypto");
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(canonicalizeJsonValue(payload ?? null)), "utf8")
    .digest("hex");
}

async function computeLegacyPayloadChecksumSha256(payload: unknown): Promise<string> {
  const crypto = await import("node:crypto");
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(payload ?? null), "utf8")
    .digest("hex");
}

export async function pullCollectionFromSupabaseDirect<T = unknown>(
  collectionKey: string,
): Promise<{ found: boolean; mirroredAtIso?: string; checksum?: string; data?: T }> {
  const creds = getSupabaseMirrorCredentials();
  if (!creds) return { found: false };
  const st = getDbState();
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(creds.url, creds.serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1. Primary Native JSONB Table (`public.studio_collections`)
    if (st.supabaseTableMode !== "legacy_translations_cache") {
      const { data: nativeRow, error: nativeErr } = await supabase
        .from("studio_collections")
        .select("payload, checksum, updated_at")
        .eq("collection_key", collectionKey)
        .maybeSingle();

      if (!nativeErr) {
        st.supabaseTableMode = "studio_collections";
        if (nativeRow && nativeRow.payload !== undefined && nativeRow.payload !== null) {
          // Verify SHA-256 payload checksum on Cloud Pull if stored (supports canonical JSONB + legacy checksum)
          if (typeof nativeRow.checksum === "string" && /^[a-f0-9]{64}$/i.test(nativeRow.checksum)) {
            const storedChecksum = nativeRow.checksum.toLowerCase();
            const expectedCanonical = await computePayloadChecksumSha256(nativeRow.payload);
            if (expectedCanonical !== storedChecksum) {
              const expectedLegacy = await computeLegacyPayloadChecksumSha256(nativeRow.payload);
              if (expectedLegacy !== storedChecksum) {
                st.lastSupabaseMirrorOk = false;
                return { found: false };
              }
            }
          }
          st.lastSupabasePullAt = Date.now();
          st.lastSupabaseMirrorOk = true;
          return {
            found: true,
            mirroredAtIso:
              typeof nativeRow.updated_at === "string" ? nativeRow.updated_at : undefined,
            checksum: typeof nativeRow.checksum === "string" ? nativeRow.checksum : undefined,
            data: nativeRow.payload as T,
          };
        }
      } else if (isMissingStudioCollectionsTableError(nativeErr)) {
        st.supabaseTableMode = "legacy_translations_cache";
      }
    }

    // 2. Transparent Legacy Fallback (`public.translations_cache`)
    const { data: row, error } = await supabase
      .from("translations_cache")
      .select("bulgarian_text")
      .eq("content_hash", `nur_studio_mirror_v2:${collectionKey}`)
      .maybeSingle();

    if (error || !row || typeof row.bulgarian_text !== "string") {
      return { found: false };
    }
    const parsed = JSON.parse(row.bulgarian_text) as {
      mirroredAtIso?: string;
      collectionKey?: string;
      checksum?: string;
      data?: T;
    };
    st.lastSupabasePullAt = Date.now();
    st.lastSupabaseMirrorOk = true;
    return {
      found: parsed?.data !== undefined,
      mirroredAtIso: parsed?.mirroredAtIso,
      checksum: parsed?.checksum,
      data: parsed?.data,
    };
  } catch {
    st.lastSupabaseMirrorOk = false;
    return { found: false };
  }
}

export async function mirrorCollectionToSupabaseDirect(
  collectionKey: string,
  payload: unknown,
): Promise<boolean> {
  const creds = getSupabaseMirrorCredentials();
  if (!creds) return false;
  const st = getDbState();
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(creds.url, creds.serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const checksum = await computePayloadChecksumSha256(payload);

    // 1. Primary Native JSONB Upsert into `public.studio_collections`
    if (st.supabaseTableMode !== "legacy_translations_cache") {
      const { error: nativeErr } = await supabase.from("studio_collections").upsert(
        {
          collection_key: collectionKey,
          schema_version: 3,
          payload,
          checksum,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "collection_key" },
      );

      if (!nativeErr) {
        st.supabaseTableMode = "studio_collections";
        st.lastSupabaseMirrorAt = Date.now();
        st.lastSupabaseMirrorOk = true;
        return true;
      }
      if (isMissingStudioCollectionsTableError(nativeErr)) {
        st.supabaseTableMode = "legacy_translations_cache";
      }
    }

    // 2. Fallback Upsert into `public.translations_cache` when migration is pending
    const serialized = JSON.stringify({
      mirroredAtIso: new Date().toISOString(),
      collectionKey,
      checksum,
      data: payload,
    });
    const { error } = await supabase.from("translations_cache").upsert(
      {
        content_hash: `nur_studio_mirror_v2:${collectionKey}`,
        source_text: `nur_studio_collection:${collectionKey}`,
        bulgarian_text: serialized,
      },
      { onConflict: "content_hash" },
    );
    const ok = !error;
    st.lastSupabaseMirrorAt = Date.now();
    st.lastSupabaseMirrorOk = ok;
    return ok;
  } catch {
    st.lastSupabaseMirrorOk = false;
    return false;
  }
}

export function scheduleSupabaseMirror(collectionKey: string, loader: () => Promise<unknown>): void {
  if (!isSupabaseCloudMirrorEnabled()) return;
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") return;

  const st = getDbState();
  const existing = st.mirrorTimers.get(collectionKey);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(async () => {
    st.mirrorTimers.delete(collectionKey);
    try {
      const data = await loader();
      await mirrorCollectionToSupabaseDirect(collectionKey, data);
    } catch {
      // Non-fatal background mirror
    }
  }, 1500);
  (timer as any)?.unref?.();
  st.mirrorTimers.set(collectionKey, timer);
}

// ============================================================================
// UNIFIED `jobs.json` TRANSACTIONAL REPOSITORY
// ============================================================================

export const MAX_PERSISTED_STUDIO_JOBS = 1000;

export function compactStudioJobForDisk<T extends Record<string, any>>(job: T): T {
  if (!job || typeof job !== "object") return job;
  const copy: Record<string, any> = { ...job };
  if (copy.status === "completed") {
    if (copy.data && typeof copy.data === "object") {
      const dataCopy = { ...copy.data };
      delete dataCopy.audioBase64;
      delete dataCopy.backgroundBase64;
      if (typeof dataCopy.audioUrl === "string" && dataCopy.audioUrl.startsWith("data:")) {
        delete dataCopy.audioUrl;
      }
      copy.data = dataCopy;
    }
    if (copy.hasThumbnail && copy.thumbnailDataUrl) {
      delete copy.thumbnailDataUrl;
    }
  }
  return copy as T;
}

export function capStudioJobsList(jobs: any[], maxJobs = MAX_PERSISTED_STUDIO_JOBS): any[] {
  if (!Array.isArray(jobs)) return [];
  if (jobs.length <= maxJobs) return jobs.map((j) => compactStudioJobForDisk(j));

  const pinned = jobs.filter(
    (j) =>
      j &&
      (j.status === "rendering" ||
        j.status === "queued" ||
        j.scheduledPublishAtMs ||
        j.scheduledPublishDate ||
        (j.awaitingApproval && !j.tiktokPublished)),
  );
  const pinnedIds = new Set(pinned.map((j) => j.id));
  const others = jobs.filter((j) => j && !pinnedIds.has(j.id));
  return [...pinned, ...others]
    .slice(0, Math.max(maxJobs, pinned.length))
    .map((j) => compactStudioJobForDisk(j));
}

async function readJobsUnlocked(): Promise<any[]> {
  const filePath = await getStudioFilePath("jobs.json");
  const parsed = await readJsonWithBackupRecovery<any[]>(filePath, []);
  return Array.isArray(parsed) ? parsed : [];
}

async function writeJobsUnlocked(
  jobs: any[],
  options?: { reason?: string; skipEvent?: boolean; skipSitemapSync?: boolean },
): Promise<void> {
  const filePath = await getStudioFilePath("jobs.json");
  const normalized = capStudioJobsList(jobs);
  await writeJsonWithBackup(filePath, normalized);

  if (!options?.skipEvent) {
    emitStudioEvent({
      type: "jobs:changed",
      reason: options?.reason,
      timestamp: Date.now(),
    });
  }

  if (!options?.skipSitemapSync) {
    import("./public-videos-seo.functions")
      .then((m) => m.syncPublicVideoSitemapOnDisk())
      .catch(() => {});
  }

  scheduleSupabaseMirror("jobs_meta", async () => {
    const latest = await readStudioJobs<any>();
    return latest.slice(0, 60).map((j) => ({
      id: j.id,
      title: j.title,
      status: j.status,
      createdAt: j.createdAt,
      completedAt: j.completedAt,
      tiktokPublished: j.tiktokPublished,
      tiktokPublishedAt: j.tiktokPublishedAt,
      diskCleanedAt: j.diskCleanedAt,
    }));
  });
}

/**
 * Thread-safe read of `jobs.json` serialized behind the global jobs lock.
 */
export async function readStudioJobs<T = any>(): Promise<T[]> {
  return withCollectionLock("jobs.json", async () => {
    return (await readJobsUnlocked()) as T[];
  });
}

/**
 * Executes an atomic read-modify-write transaction over `jobs.json`.
 * All server modules (`render`, `autopilot`, `carousel-video`, `studio-health`, `studio-backup`)
 * share this exact `globalThis` lock, preventing lost-update race conditions.
 */
export async function mutateStudioJobs<R = void>(
  mutator: (ctx: {
    jobs: any[];
    save: (nextJobs?: any[], saveOpts?: { reason?: string; skipEvent?: boolean }) => Promise<void>;
  }) => Promise<R> | R,
): Promise<R> {
  return withCollectionLock("jobs.json", async () => {
    let currentJobs = await readJobsUnlocked();
    const save = async (
      nextJobs?: any[],
      saveOpts?: { reason?: string; skipEvent?: boolean },
    ) => {
      if (Array.isArray(nextJobs)) {
        currentJobs = nextJobs;
      }
      await writeJobsUnlocked(currentJobs, saveOpts);
    };
    return await mutator({ jobs: currentJobs, save });
  });
}

/**
 * Convenience atomic single-job updater by `jobId`.
 * Returns `true` if the job was found and saved.
 */
export async function updateStudioJobById(
  jobId: string,
  updater: (job: Record<string, any>) => void | false,
  options?: { reason?: string; skipEvent?: boolean },
): Promise<boolean> {
  if (!jobId) return false;
  return mutateStudioJobs(async ({ jobs, save }) => {
    const idx = jobs.findIndex((j) => j && j.id === jobId);
    if (idx === -1) return false;
    const res = updater(jobs[idx]);
    if (res === false) return false;
    await save(jobs, options);
    return true;
  });
}

// ============================================================================
// 7-DAY WEEKLY PROGRAM PROGRESS SYNC (`program_progress.json`)
// ============================================================================

export interface WeeklyProgramProgressState {
  completedSlots: Record<string, boolean>;
  updatedAtMs: number;
}

const updateProgramInputSchema = z.object({
  completedSlots: z.record(z.boolean()).optional(),
  slotId: z.string().trim().min(1).max(120).optional(),
  completed: z.boolean().optional(),
  resetAll: z.boolean().optional(),
});

async function readProgramProgressUnlocked(): Promise<WeeklyProgramProgressState> {
  const filePath = await getStudioFilePath("program_progress.json");
  const raw = await readJsonWithBackupRecovery<Partial<WeeklyProgramProgressState>>(filePath, {
    completedSlots: {},
    updatedAtMs: 0,
  });
  const completedSlots: Record<string, boolean> = {};
  if (raw && raw.completedSlots && typeof raw.completedSlots === "object") {
    for (const [k, v] of Object.entries(raw.completedSlots)) {
      if (typeof k === "string" && k.length <= 120 && Boolean(v)) {
        completedSlots[k] = true;
      }
    }
  }
  return {
    completedSlots,
    updatedAtMs: typeof raw?.updatedAtMs === "number" ? raw.updatedAtMs : 0,
  };
}

export async function readWeeklyProgramProgressDirect(): Promise<WeeklyProgramProgressState> {
  return withCollectionLock("program_progress.json", () => readProgramProgressUnlocked());
}

export async function updateWeeklyProgramProgressDirect(
  input: z.infer<typeof updateProgramInputSchema>,
): Promise<WeeklyProgramProgressState> {
  const parsed = updateProgramInputSchema.parse(input);
  return withCollectionLock("program_progress.json", async () => {
    const current = await readProgramProgressUnlocked();
    let nextMap: Record<string, boolean> = { ...current.completedSlots };

    if (parsed.resetAll) {
      nextMap = {};
    } else if (parsed.completedSlots) {
      // Merge client & server completed slots losslessly unless explicitly false
      for (const [slotKey, val] of Object.entries(parsed.completedSlots)) {
        if (val) nextMap[slotKey] = true;
        else delete nextMap[slotKey];
      }
    }

    if (parsed.slotId) {
      if (parsed.completed) {
        nextMap[parsed.slotId] = true;
      } else {
        delete nextMap[parsed.slotId];
      }
    }

    const nextState: WeeklyProgramProgressState = {
      completedSlots: nextMap,
      updatedAtMs: Date.now(),
    };
    const filePath = await getStudioFilePath("program_progress.json");
    await writeJsonWithBackup(filePath, nextState);

    emitStudioEvent({
      type: "program:updated",
      completedCount: Object.keys(nextMap).length,
      timestamp: nextState.updatedAtMs,
    });

    scheduleSupabaseMirror("program_progress", async () => nextState);
    return nextState;
  });
}

export const getWeeklyProgramProgress = createServerFn({ method: "GET" }).handler(async () => {
  return await readWeeklyProgramProgressDirect();
});

export const updateWeeklyProgramProgress = createServerFn({ method: "POST" })
  .validator((input: z.infer<typeof updateProgramInputSchema>) =>
    updateProgramInputSchema.parse(input || {}),
  )
  .handler(async ({ data }) => {
    return await updateWeeklyProgramProgressDirect(data);
  });

// ============================================================================
// TRANSACTIONAL AI ASSISTANT CHAT HISTORY (`assistant_chat_history.json`)
// ============================================================================

export const MAX_PERSISTED_CHAT_MESSAGES = 250;

function getSofiaDateKeyForChat(d: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Sofia",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

async function ensureMidnightChatStampUnlocked(filePath: string): Promise<{
  cleared: boolean;
  dateKey: string;
}> {
  const fs = await import("node:fs/promises");
  const stampFile = `${filePath}.bgdate`;
  const todayKey = getSofiaDateKeyForChat(new Date());

  let recordedKey = "";
  try {
    recordedKey = (await fs.readFile(stampFile, "utf-8")).trim();
  } catch {
    try {
      const st = await fs.stat(filePath);
      recordedKey = getSofiaDateKeyForChat(new Date(st.mtimeMs));
    } catch {
      recordedKey = todayKey;
    }
  }

  if (recordedKey && recordedKey !== todayKey) {
    await writeJsonWithBackup(filePath, []);
    await fs.writeFile(stampFile, todayKey, "utf-8").catch(() => {});
    emitStudioEvent({
      type: "chat:updated",
      reason: "midnight_reset",
      messageCount: 0,
      timestamp: Date.now(),
    });
    return { cleared: true, dateKey: todayKey };
  }

  if (!recordedKey) {
    await fs.writeFile(stampFile, todayKey, "utf-8").catch(() => {});
  }
  return { cleared: false, dateKey: todayKey };
}

function capChatMessages<T>(messages: T[]): T[] {
  if (!Array.isArray(messages)) return [];
  if (messages.length <= MAX_PERSISTED_CHAT_MESSAGES) return messages;
  return messages.slice(messages.length - MAX_PERSISTED_CHAT_MESSAGES);
}

export async function ensureAssistantChatMidnightResetDirect(): Promise<{
  cleared: boolean;
  dateKey: string;
}> {
  return withCollectionLock("assistant_chat_history.json", async () => {
    const filePath = await getStudioFilePath("assistant_chat_history.json");
    return await ensureMidnightChatStampUnlocked(filePath);
  });
}

export async function readAssistantChatDirect<T = Record<string, any>>(): Promise<T[]> {
  return withCollectionLock("assistant_chat_history.json", async () => {
    const filePath = await getStudioFilePath("assistant_chat_history.json");
    await ensureMidnightChatStampUnlocked(filePath);
    const list = await readJsonWithBackupRecovery<T[]>(filePath, []);
    return Array.isArray(list) ? list : [];
  });
}

export async function mutateAssistantChatDirect<T = Record<string, any>, R = T[]>(
  mutator: (
    current: T[],
  ) =>
    | Promise<{ next: T[]; result?: R; skipWrite?: boolean; reason?: string }>
    | { next: T[]; result?: R; skipWrite?: boolean; reason?: string },
): Promise<R> {
  return withCollectionLock("assistant_chat_history.json", async () => {
    const filePath = await getStudioFilePath("assistant_chat_history.json");
    await ensureMidnightChatStampUnlocked(filePath);
    const rawCurrent = await readJsonWithBackupRecovery<T[]>(filePath, []);
    const current = Array.isArray(rawCurrent) ? rawCurrent : [];
    const outcome = await mutator(current);
    if (!outcome.skipWrite) {
      const capped = capChatMessages(outcome.next);
      await writeJsonWithBackup(filePath, capped);
      const fs = await import("node:fs/promises");
      await fs
        .writeFile(`${filePath}.bgdate`, getSofiaDateKeyForChat(new Date()), "utf-8")
        .catch(() => {});
      emitStudioEvent({
        type: "chat:updated",
        reason: outcome.reason || "mutated",
        messageCount: capped.length,
        timestamp: Date.now(),
      });
      scheduleSupabaseMirror("assistant_chat", async () => capped.slice(-120));
    }
    return (outcome.result !== undefined ? outcome.result : (outcome.next as unknown as R));
  });
}

export async function clearAssistantChatDirect(): Promise<void> {
  await withCollectionLock("assistant_chat_history.json", async () => {
    const fs = await import("node:fs/promises");
    const filePath = await getStudioFilePath("assistant_chat_history.json");
    await writeJsonWithBackup(filePath, []);
    await fs
      .writeFile(`${filePath}.bgdate`, getSofiaDateKeyForChat(new Date()), "utf-8")
      .catch(() => {});
    emitStudioEvent({
      type: "chat:updated",
      reason: "cleared",
      messageCount: 0,
      timestamp: Date.now(),
    });
    scheduleSupabaseMirror("assistant_chat", async () => []);
  });
}

const cloudSyncInputSchema = z.object({
  mode: z.enum(["push", "pull"]).default("push"),
});

export interface StudioCloudSyncResult {
  ok: boolean;
  enabled: boolean;
  mode: "push" | "pull";
  syncedCollections: string[];
  messageBg: string;
}

/**
 * Bidirectional Supabase Cloud Sync (`push` local studio collections to cloud or `pull` & merge cloud state).
 * Safely redacts secrets on push and preserves existing server secrets on pull via `mergeMaskedSecret`.
 */
export async function syncStudioStateWithSupabaseDirect(
  mode: "push" | "pull" = "push",
): Promise<StudioCloudSyncResult> {
  if (!isSupabaseCloudMirrorEnabled()) {
    return {
      ok: false,
      enabled: false,
      mode,
      syncedCollections: [],
      messageBg:
        "Supabase Cloud Sync не е конфигуриран (липсват SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY в .env). Работи в 100% локален режим.",
    };
  }

  const syncedCollections: string[] = [];

  if (mode === "push") {
    const { exportStudioBackupSnapshotDirect } = await import("./studio-backup.functions");
    const snap = await exportStudioBackupSnapshotDirect({
      includeRawSecrets: false,
      schemaVersion: 4,
    });
    const pairs: Array<[string, unknown]> = [
      ["jobs_meta", snap.jobsMetadata ?? []],
      ["program_progress", snap.weeklyProgramProgress ?? { completedSlots: {}, updatedAtMs: 0 }],
      ["generation_history", snap.generationHistory ?? []],
      ["analytics_ledger", snap.analyticsLedger ?? []],
      ["ai_memory", snap.aiMemory],
      ["autopilot_config", snap.autopilotConfig],
      ["shop_auto_reply", snap.shopAutoReplyConfig ?? null],
      ["assistant_chat", snap.assistantHistory ?? []],
      ["meshy_registry", snap.meshyRegistry ?? []],
      ["open_higgsfield_gallery", snap.openHiggsfieldGallery ?? []],
    ];

    for (const [key, payload] of pairs) {
      if (payload !== undefined && payload !== null) {
        const ok = await mirrorCollectionToSupabaseDirect(key, payload);
        if (ok) syncedCollections.push(key);
      }
    }

    return {
      ok: syncedCollections.length > 0,
      enabled: true,
      mode: "push",
      syncedCollections,
      messageBg:
        syncedCollections.length > 0
          ? `Успешен облачен запис в Supabase (${syncedCollections.length} колекции синхронизирани с SHA-256 контролна сума, тайните са маскирани).`
          : "Неуспешен запис към Supabase — проверете връзката и миграцията studio_collections.",
    };
  }

  // Pull & merge non-destructively via importStudioBackupSnapshotDirect
  const [jobsMeta, prog, hist, ledger, mem, apCfg, shopCfg, chatHist, meshyReg, hfGal] =
    await Promise.all([
      pullCollectionFromSupabaseDirect<Record<string, unknown>[]>("jobs_meta"),
      pullCollectionFromSupabaseDirect<WeeklyProgramProgressState>("program_progress"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>[]>("generation_history"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>[]>("analytics_ledger"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>>("ai_memory"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>>("autopilot_config"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>>("shop_auto_reply"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>[]>("assistant_chat"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>[]>("meshy_registry"),
      pullCollectionFromSupabaseDirect<Record<string, unknown>[]>("open_higgsfield_gallery"),
    ]);

  const syntheticSnapshot: Record<string, unknown> = {
    schemaVersion: 4,
    studioName: "Nur Studio OS",
    secretsRedacted: true,
  };

  if (jobsMeta.found && Array.isArray(jobsMeta.data)) {
    syntheticSnapshot.jobsMetadata = jobsMeta.data;
    syncedCollections.push("jobs_meta");
  }
  if (prog.found && prog.data) {
    syntheticSnapshot.weeklyProgramProgress = prog.data;
    syncedCollections.push("program_progress");
  }
  if (hist.found && Array.isArray(hist.data)) {
    syntheticSnapshot.generationHistory = hist.data;
    syncedCollections.push("generation_history");
  }
  if (ledger.found && Array.isArray(ledger.data)) {
    syntheticSnapshot.analyticsLedger = ledger.data;
    syncedCollections.push("analytics_ledger");
  }
  if (mem.found && mem.data) {
    syntheticSnapshot.aiMemory = mem.data;
    syncedCollections.push("ai_memory");
  }
  if (apCfg.found && apCfg.data) {
    syntheticSnapshot.autopilotConfig = apCfg.data;
    syncedCollections.push("autopilot_config");
  }
  if (shopCfg.found && shopCfg.data) {
    syntheticSnapshot.shopAutoReplyConfig = shopCfg.data;
    syncedCollections.push("shop_auto_reply");
  }
  if (chatHist.found && Array.isArray(chatHist.data)) {
    syntheticSnapshot.assistantHistory = chatHist.data;
    syncedCollections.push("assistant_chat");
  }
  if (meshyReg.found && Array.isArray(meshyReg.data)) {
    syntheticSnapshot.meshyRegistry = meshyReg.data;
    syncedCollections.push("meshy_registry");
  }
  if (hfGal.found && Array.isArray(hfGal.data)) {
    syntheticSnapshot.openHiggsfieldGallery = hfGal.data;
    syncedCollections.push("open_higgsfield_gallery");
  }

  if (syncedCollections.length === 0) {
    return {
      ok: false,
      enabled: true,
      mode: "pull",
      syncedCollections: [],
      messageBg: "В Supabase все още няма записани облачни колекции за възстановяване.",
    };
  }

  const { importStudioBackupSnapshotDirect } = await import("./studio-backup.functions");
  await importStudioBackupSnapshotDirect(syntheticSnapshot);

  return {
    ok: true,
    enabled: true,
    mode: "pull",
    syncedCollections,
    messageBg: `Успешно изтеглени и обединени ${syncedCollections.length} колекции от Supabase Cloud!`,
  };
}

export const syncStudioStateWithSupabase = createServerFn({ method: "POST" })
  .validator((input?: { mode?: "push" | "pull" }) => cloudSyncInputSchema.parse(input || {}))
  .handler(async ({ data }) => {
    return await syncStudioStateWithSupabaseDirect(data.mode);
  });

let bootHydrationPromise: Promise<void> | null = null;

/**
 * On ephemeral cloud containers (e.g. Hugging Face Spaces rebuilds), automatically
 * restores studio collections from Supabase Cloud Mirror when local disk starts empty,
 * and hydrates TikTok cookies from `TIKTOK_COOKIES_TXT` / `TIKTOK_COOKIES_BASE64` Space Secrets.
 */
export function ensureEphemeralContainerBootHydrationDirect(): Promise<void> {
  if (bootHydrationPromise) return bootHydrationPromise;
  bootHydrationPromise = (async () => {
    try {
      const fs = await import("node:fs/promises");
      const { getStudioFilePath } = await import("./studio-storage");

      if (isSupabaseCloudMirrorEnabled()) {
        const cfgPath = await getStudioFilePath("autopilot_config.json");
        const hasLocalCfg = await fs
          .stat(cfgPath)
          .then((st) => st.size > 10)
          .catch(() => false);
        if (!hasLocalCfg) {
          console.log("[studio-db] ☁️ Fresh container disk detected -> pulling studio state from Supabase Cloud...");
          const res = await syncStudioStateWithSupabaseDirect("pull");
          if (res.ok) {
            console.log(`[studio-db] ✅ Restored ${res.syncedCollections.length} collections from Supabase Cloud.`);
          }
        }
      }

      const rawCookiesB64 =
        typeof process !== "undefined" ? String(process.env?.TIKTOK_COOKIES_BASE64 || "").trim() : "";
      const rawCookiesTxt =
        typeof process !== "undefined" ? String(process.env?.TIKTOK_COOKIES_TXT || "").trim() : "";
      const envCookies =
        (rawCookiesB64 ? Buffer.from(rawCookiesB64, "base64").toString("utf-8").trim() : "") ||
        rawCookiesTxt;

      if (envCookies.length > 40) {
        const { saveDirectTikTokCookiesDirect } = await import("./autopilot.functions");
        const syncRes = await saveDirectTikTokCookiesDirect(envCookies);
        console.log(
          `[studio-db] 🔐 Hydrated TikTok cookies from secret (${syncRes.cookieSizeBytes}B, pythonDaemon=${syncRes.syncedToPythonDaemon}).`,
        );
      }
    } catch (err) {
      console.warn("[studio-db] Non-fatal boot hydration note:", err);
    }
  })();
  return bootHydrationPromise;
}
