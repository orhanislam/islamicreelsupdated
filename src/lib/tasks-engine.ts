import { createServerFn } from "@tanstack/react-start";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { emitStudioEvent } from "./studio-events";
import { withCollectionLock } from "./studio-db";
import { getStudioFilePath } from "./studio-storage";

export interface BackgroundTaskRecord {
  id: string;
  type:
    | "plan_generation"
    | "batch_generation"
    | "autopilot_cycle"
    | "explained_proposal_generation";
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  title: string;
  message: string;
  createdAt: number;
  updatedAt: number;
  attempts?: number;
  payload: any;
  result?: any;
  error?: string | null;
}

const GLOBAL_ACTIVE_TASKS_KEY = "__NUR_ACTIVE_PROCESSING_TASKS_V2__";

function getActiveInFlightTaskIds(): Set<string> {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_ACTIVE_TASKS_KEY]) {
    g[GLOBAL_ACTIVE_TASKS_KEY] = new Set<string>();
  }
  return g[GLOBAL_ACTIVE_TASKS_KEY] as Set<string>;
}

export function markTaskInFlight(id: string): void {
  getActiveInFlightTaskIds().add(id);
}

export function unmarkTaskInFlight(id: string): void {
  getActiveInFlightTaskIds().delete(id);
}

async function getTasksFilePath(): Promise<string> {
  return await getStudioFilePath("background_tasks.json");
}

function withTasksLock<T>(fn: () => Promise<T>): Promise<T> {
  return withCollectionLock("background_tasks.json", fn);
}

async function readTasksUnlocked(): Promise<BackgroundTaskRecord[]> {
  try {
    const filePath = await getTasksFilePath();
    const tasks = await readJsonWithBackupRecovery<BackgroundTaskRecord[]>(filePath, []);
    return Array.isArray(tasks) ? tasks.sort((a, b) => b.createdAt - a.createdAt) : [];
  } catch {
    return [];
  }
}

async function writeTasksUnlocked(tasks: BackgroundTaskRecord[]): Promise<void> {
  const filePath = await getTasksFilePath();
  const sorted = [...tasks].sort((a, b) => b.createdAt - a.createdAt);
  const cappedTasks = sorted.length > 200 ? sorted.slice(0, 200) : sorted;
  await writeJsonWithBackup(filePath, cappedTasks);
}

export async function listTasks(): Promise<BackgroundTaskRecord[]> {
  return withTasksLock(() => readTasksUnlocked());
}

export async function getTask(id: string): Promise<BackgroundTaskRecord | null> {
  const tasks = await listTasks();
  return tasks.find((t) => t.id === id) || null;
}

export async function saveTasksList(tasks: BackgroundTaskRecord[]): Promise<void> {
  return withTasksLock(() => writeTasksUnlocked(tasks));
}

export async function createTask(
  type:
    | "plan_generation"
    | "batch_generation"
    | "autopilot_cycle"
    | "explained_proposal_generation",
  title: string,
  message: string,
  payload: any,
): Promise<BackgroundTaskRecord> {
  return withTasksLock(async () => {
    const tasks = await readTasksUnlocked();
    const now = Date.now();
    const id = `task_${now}_${Math.random().toString(36).substring(2, 7)}`;
    const newTask: BackgroundTaskRecord = {
      id,
      type,
      status: "queued",
      progress: 0,
      title,
      message,
      createdAt: now,
      updatedAt: now,
      attempts: 0,
      payload,
    };
    tasks.unshift(newTask);
    await writeTasksUnlocked(tasks);
    emitStudioEvent({
      type: "task:updated",
      taskId: newTask.id,
      status: newTask.status,
      progress: newTask.progress,
      title: newTask.title,
      message: newTask.message,
      timestamp: now,
    });
    return newTask;
  });
}

/**
 * Atomically claims the oldest `"queued"` task in strict FIFO order and marks it `"processing"`.
 */
export async function claimNextQueuedTask(): Promise<BackgroundTaskRecord | null> {
  return withTasksLock(async () => {
    const tasks = await readTasksUnlocked();
    // `tasks` is sorted newest-first; iterate from the back for true FIFO fairness
    let targetIdx = -1;
    for (let i = tasks.length - 1; i >= 0; i--) {
      if (tasks[i]?.status === "queued") {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx === -1) return null;

    const now = Date.now();
    const current = tasks[targetIdx];
    const claimed: BackgroundTaskRecord = {
      ...current,
      status: "processing",
      progress: Math.max(current.progress || 0, 5),
      attempts: (current.attempts || 0) + 1,
      updatedAt: now,
    };
    tasks[targetIdx] = claimed;
    markTaskInFlight(claimed.id);
    await writeTasksUnlocked(tasks);

    emitStudioEvent({
      type: "task:updated",
      taskId: claimed.id,
      status: claimed.status,
      progress: claimed.progress,
      title: claimed.title,
      message: claimed.message,
      timestamp: now,
    });
    return claimed;
  });
}

/**
 * Recovers orphaned `"processing"` tasks left behind by a crashed or restarted server process.
 * Tasks not present in `getActiveInFlightTaskIds()` are returned to `"queued"` (up to `maxAttempts`).
 */
export async function recoverInterruptedBackgroundTasksDirect(options?: {
  maxAttempts?: number;
}): Promise<{ requeuedCount: number; failedCount: number }> {
  const maxAttempts = Math.max(1, options?.maxAttempts ?? 2);
  const inFlight = getActiveInFlightTaskIds();

  return withTasksLock(async () => {
    const tasks = await readTasksUnlocked();
    let requeuedCount = 0;
    let failedCount = 0;
    const now = Date.now();

    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      if (!t || t.status !== "processing") continue;
      if (inFlight.has(t.id)) continue;

      const attempts = Number(t.attempts || 1);
      if (attempts >= maxAttempts) {
        tasks[i] = {
          ...t,
          status: "failed",
          progress: 100,
          error: "Прекъсната фонова задача след рестарт на сървъра (надхвърлен лимит опити).",
          updatedAt: now,
        };
        failedCount++;
      } else {
        tasks[i] = {
          ...t,
          status: "queued",
          progress: 0,
          message: "Автоматично възстановена задача след рестарт...",
          updatedAt: now,
        };
        requeuedCount++;
      }
    }

    if (requeuedCount > 0 || failedCount > 0) {
      await writeTasksUnlocked(tasks);
      for (const t of tasks) {
        if (t.updatedAt === now) {
          emitStudioEvent({
            type: "task:updated",
            taskId: t.id,
            status: t.status,
            progress: t.progress,
            title: t.title,
            message: t.message,
            timestamp: now,
          });
        }
      }
    }

    return { requeuedCount, failedCount };
  });
}

export async function updateTask(
  id: string,
  updates: Partial<BackgroundTaskRecord>,
): Promise<BackgroundTaskRecord | null> {
  return withTasksLock(async () => {
    const tasks = await readTasksUnlocked();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const now = Date.now();
    tasks[idx] = {
      ...tasks[idx],
      ...updates,
      updatedAt: now,
    };
    if (tasks[idx].status === "completed" || tasks[idx].status === "failed") {
      unmarkTaskInFlight(id);
    }
    await writeTasksUnlocked(tasks);
    emitStudioEvent({
      type: "task:updated",
      taskId: tasks[idx].id,
      status: tasks[idx].status,
      progress: tasks[idx].progress,
      title: tasks[idx].title,
      message: tasks[idx].message,
      timestamp: now,
    });
    return tasks[idx];
  });
}

export async function deleteTask(id: string): Promise<boolean> {
  return withTasksLock(async () => {
    const tasks = await readTasksUnlocked();
    const filtered = tasks.filter((t) => t.id !== id);
    if (filtered.length === tasks.length) return false;
    unmarkTaskInFlight(id);
    await writeTasksUnlocked(filtered);
    return true;
  });
}

export async function clearCompletedTasks(): Promise<void> {
  return withTasksLock(async () => {
    const tasks = await readTasksUnlocked();
    const active = tasks.filter((t) => t.status === "queued" || t.status === "processing");
    await writeTasksUnlocked(active);
  });
}

export async function clearAllTasks(): Promise<void> {
  return withTasksLock(async () => {
    getActiveInFlightTaskIds().clear();
    await writeTasksUnlocked([]);
  });
}

export async function getBackgroundTasksTelemetrySnapshot(): Promise<{
  queuedCount: number;
  processingCount: number;
}> {
  const tasks = await listTasks();
  let queuedCount = 0;
  let processingCount = 0;
  for (const t of tasks) {
    if (t.status === "queued") queuedCount++;
    else if (t.status === "processing") processingCount++;
  }
  return { queuedCount, processingCount };
}

export const listBackgroundTasksFn = createServerFn({ method: "GET" }).handler(async () => {
  return await listTasks();
});
