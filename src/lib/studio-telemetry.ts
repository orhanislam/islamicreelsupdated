import { createServerFn } from "@tanstack/react-start";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { emitStudioEvent } from "./studio-events";
import { getStudioFilePath } from "./studio-storage";
import { withCollectionLock } from "./studio-db";

/**
 * NUR STUDIO — STRUCTURED TELEMETRY RING-BUFFER & REAL-TIME DIAGNOSTICS
 *
 * Maintains a bounded 250-event ring buffer in memory (`globalThis.__NUR_STUDIO_TELEMETRY_V1__`),
 * persists debounced snapshots to `studio_telemetry.json`, and streams every event live
 * over `/api/studio-events` (`telemetry:entry`) to the Studio Live Console.
 */

export type StudioTelemetryLevel = "info" | "warn" | "error";
export type StudioTelemetryCategory =
  | "render"
  | "autopilot"
  | "qa_healer"
  | "hygiene"
  | "publisher"
  | "security"
  | "system";

export interface StudioTelemetryEntry {
  id: string;
  timestamp: number;
  level: StudioTelemetryLevel;
  category: StudioTelemetryCategory;
  messageBg: string;
  jobId?: string;
  meta?: Record<string, string | number | boolean | null>;
}

const MAX_TELEMETRY_ENTRIES = 250;
const GLOBAL_TELEMETRY_KEY = "__NUR_STUDIO_TELEMETRY_V1__";

interface TelemetryGlobalState {
  entries: StudioTelemetryEntry[];
  hydratedFromDisk: boolean;
  flushTimer: ReturnType<typeof setTimeout> | null;
}

function getTelemetryState(): TelemetryGlobalState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_TELEMETRY_KEY]) {
    g[GLOBAL_TELEMETRY_KEY] = {
      entries: [],
      hydratedFromDisk: false,
      flushTimer: null,
    } satisfies TelemetryGlobalState;
  }
  return g[GLOBAL_TELEMETRY_KEY] as TelemetryGlobalState;
}

async function ensureHydratedFromDisk(): Promise<void> {
  const state = getTelemetryState();
  if (state.hydratedFromDisk) return;
  state.hydratedFromDisk = true;
  try {
    const filePath = await getStudioFilePath("studio_telemetry.json");
    const diskEntries = await readJsonWithBackupRecovery<StudioTelemetryEntry[]>(filePath, []);
    if (Array.isArray(diskEntries) && diskEntries.length > 0) {
      const mergedMap = new Map<string, StudioTelemetryEntry>();
      for (const item of [...state.entries, ...diskEntries]) {
        if (item && typeof item.id === "string") {
          mergedMap.set(item.id, item);
        }
      }
      state.entries = Array.from(mergedMap.values())
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, MAX_TELEMETRY_ENTRIES);
    }
  } catch {
    // Non-fatal hydration
  }
}

function scheduleTelemetryDiskFlush(): void {
  const state = getTelemetryState();
  if (state.flushTimer) return;
  const delayMs =
    typeof process !== "undefined" && process.env?.NODE_ENV === "test" ? 25 : 800;
  state.flushTimer = setTimeout(() => {
    state.flushTimer = null;
    withCollectionLock("studio_telemetry.json", async () => {
      await ensureHydratedFromDisk();
      const filePath = await getStudioFilePath("studio_telemetry.json");
      await writeJsonWithBackup(filePath, state.entries.slice(0, MAX_TELEMETRY_ENTRIES));
    }).catch(() => {});
  }, delayMs);
  (state.flushTimer as any)?.unref?.();
}

export function recordStudioTelemetry(input: {
  level?: StudioTelemetryLevel;
  category: StudioTelemetryCategory;
  messageBg: string;
  jobId?: string;
  meta?: Record<string, string | number | boolean | null>;
}): StudioTelemetryEntry {
  const state = getTelemetryState();
  const now = Date.now();
  const entry: StudioTelemetryEntry = {
    id: `tel_${now}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now,
    level: input.level || "info",
    category: input.category,
    messageBg: String(input.messageBg || "").trim().slice(0, 600),
    ...(input.jobId ? { jobId: input.jobId } : {}),
    ...(input.meta ? { meta: input.meta } : {}),
  };

  state.entries.unshift(entry);
  if (state.entries.length > MAX_TELEMETRY_ENTRIES) {
    state.entries.length = MAX_TELEMETRY_ENTRIES;
  }

  emitStudioEvent({
    type: "telemetry:entry",
    entry,
    timestamp: now,
  });

  scheduleTelemetryDiskFlush();
  return entry;
}

export async function listStudioTelemetryDirect(options?: {
  limit?: number;
  category?: StudioTelemetryCategory | "all";
  level?: StudioTelemetryLevel | "all";
}): Promise<StudioTelemetryEntry[]> {
  await ensureHydratedFromDisk();
  const state = getTelemetryState();
  const limit = Math.min(MAX_TELEMETRY_ENTRIES, Math.max(1, Number(options?.limit) || 120));

  return state.entries
    .filter((e) => {
      if (options?.category && options.category !== "all" && e.category !== options.category) {
        return false;
      }
      if (options?.level && options.level !== "all" && e.level !== options.level) {
        return false;
      }
      return true;
    })
    .slice(0, limit);
}

export async function clearStudioTelemetryDirect(): Promise<{ cleared: boolean }> {
  const state = getTelemetryState();
  state.entries = [];
  state.hydratedFromDisk = true;
  if (state.flushTimer) {
    clearTimeout(state.flushTimer);
    state.flushTimer = null;
  }
  await withCollectionLock("studio_telemetry.json", async () => {
    const filePath = await getStudioFilePath("studio_telemetry.json");
    await writeJsonWithBackup(filePath, []);
  }).catch(() => {});
  return { cleared: true };
}

export const listStudioTelemetry = createServerFn({ method: "POST" })
  .validator(
    (input?: {
      limit?: number;
      category?: StudioTelemetryCategory | "all";
      level?: StudioTelemetryLevel | "all";
    }) => input || {},
  )
  .handler(async ({ data }) => {
    return await listStudioTelemetryDirect(data);
  });

export const clearStudioTelemetry = createServerFn({ method: "POST" }).handler(async () => {
  return await clearStudioTelemetryDirect();
});
