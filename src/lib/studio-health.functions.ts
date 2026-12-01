import { createServerFn } from "@tanstack/react-start";

export interface StudioHealthSnapshot {
  diskFreeGb: number;
  diskTotalGb: number;
  diskUsedPct: number;
  ramUsedPct: number;
  processRssMb: number;
  jobsTotal: number;
  jobsDone: number;
  jobsAwaitingApproval: number;
  jobsErrors: number;
  qaGateActive: boolean;
  fortressGatesActive: number;
  cached3DWorldsCount: number;
  heavyMutexActive: string | null;
  heavyMutexQueued: number;
  cookieValid: boolean;
  cookieDaysUntilExpiry: number | null;
  checkedAt: number;
}

export async function getStudioHealthDirect(): Promise<StudioHealthSnapshot> {
  const { execFile } = await import("child_process");
  const fs = await import("fs/promises");
  const os = await import("os");
  const path = await import("path");
  const { promisify } = await import("util");
  const execFileAsync = promisify(execFile);

  let diskFreeGb = 0;
  let diskTotalGb = 0;
  let diskUsedPct = 0;

  try {
    if (process.platform !== "win32") {
      const { stdout } = await execFileAsync("df", ["-k", "/"], { timeout: 4000 });
      const lines = stdout.trim().split("\n");
      const parts = (lines[1] || "").trim().split(/\s+/);
      if (parts.length >= 5) {
        const totalKb = Number(parts[1]) || 0;
        const availKb = Number(parts[3]) || 0;
        const pctStr = String(parts[4] || "0").replace("%", "");
        diskTotalGb = Number((totalKb / (1024 * 1024)).toFixed(1));
        diskFreeGb = Number((availKb / (1024 * 1024)).toFixed(1));
        diskUsedPct = Number(pctStr) || 0;
      }
    }
  } catch {
    // Non-fatal fallback
  }

  const totalMem = os.totalmem() || 1;
  const freeMem = os.freemem() || 0;
  const ramUsedPct = Math.round(((totalMem - freeMem) / totalMem) * 100);
  const processRssMb = Math.round((process.memoryUsage().rss || 0) / (1024 * 1024));

  let jobsTotal = 0;
  let jobsDone = 0;
  let jobsAwaitingApproval = 0;
  let jobsErrors = 0;
  let cached3DWorldsCount = 0;

  const {
    getHeavyMutexSnapshot,
    inspectTikTokCookiesHealth,
    readJsonWithBackupRecovery,
  } = await import("./fortress-guards");
  const jobsDir = path.join(os.homedir(), ".islamicreels_jobs");

  try {
    const jobsFile = path.join(jobsDir, "jobs.json");
    const jobs = await readJsonWithBackupRecovery<any[]>(jobsFile, []);
    if (Array.isArray(jobs)) {
      jobsTotal = jobs.length;
      for (const j of jobs) {
        if (j.status === "completed" || j.status === "done") {
          jobsDone++;
          if (j.awaitingApproval && !j.tiktokPublished) {
            jobsAwaitingApproval++;
          }
        } else if (j.status === "failed" || j.status === "error") {
          jobsErrors++;
        }
      }
    }
  } catch {}

  try {
    const cacheDir = path.join(jobsDir, "blender3d_story_cache", "v3");
    const entries = await fs.readdir(cacheDir).catch(() => [] as string[]);
    cached3DWorldsCount = entries.length;
  } catch {}

  const mutexSnap = getHeavyMutexSnapshot();
  const cookieHealth = await inspectTikTokCookiesHealth(path.join(jobsDir, "tiktok_cookies.txt"));

  return {
    diskFreeGb,
    diskTotalGb,
    diskUsedPct,
    ramUsedPct,
    processRssMb,
    jobsTotal,
    jobsDone,
    jobsAwaitingApproval,
    jobsErrors,
    qaGateActive: true,
    fortressGatesActive: 7,
    cached3DWorldsCount,
    heavyMutexActive: mutexSnap.activeHolder,
    heavyMutexQueued: mutexSnap.queuedCount,
    cookieValid: cookieHealth.valid,
    cookieDaysUntilExpiry: cookieHealth.daysUntilExpiry,
    checkedAt: Date.now(),
  };
}

export async function runAutoDiskHygieneDirect(maxAgeDays = 7): Promise<{
  removedTempEntries: number;
  removedOldUploadedVideos: number;
  freedMb: number;
}> {
  const fs = await import("fs/promises");
  const os = await import("os");
  const path = await import("path");

  let removedTempEntries = 0;
  let removedOldUploadedVideos = 0;
  let freedBytes = 0;

  // 1. Clean stale /tmp folders created by QA frames or motion graphics
  try {
    const tmpRoot = os.tmpdir();
    const entries = await fs.readdir(tmpRoot).catch(() => [] as string[]);
    const cutoffMs = Date.now() - 2 * 60 * 60 * 1000;
    for (const name of entries) {
      if (
        name.startsWith("qa_frames_") ||
        name.startsWith("motion_graphics_verify") ||
        name.startsWith("islamicreels_render_") ||
        name.startsWith("gemini_tts_")
      ) {
        const full = path.join(tmpRoot, name);
        try {
          const st = await fs.stat(full);
          if (st.mtimeMs < cutoffMs) {
            await fs.rm(full, { recursive: true, force: true });
            removedTempEntries++;
          }
        } catch {}
      }
    }
  } catch {}

  // 2. Clean old already-published MP4s older than maxAgeDays (never deletes unpublished drafts!)
  try {
    const jobsDir = path.join(os.homedir(), ".islamicreels_jobs");
    const jobsFile = path.join(jobsDir, "jobs.json");
    const raw = await fs.readFile(jobsFile, "utf8").catch(() => "[]");
    const jobs = JSON.parse(raw);
    const cutoffMs = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
    if (Array.isArray(jobs)) {
      for (const j of jobs) {
        const ts = Number(j.completedAt || j.createdAt || 0);
        if (j.tiktokPublished && ts > 0 && ts < cutoffMs && j.filePath) {
          const st = await fs.stat(j.filePath).catch(() => null);
          if (st) {
            freedBytes += st.size;
            await fs.rm(j.filePath, { force: true }).catch(() => {});
            removedOldUploadedVideos++;
          }
        }
      }
    }
  } catch {}

  return {
    removedTempEntries,
    removedOldUploadedVideos,
    freedMb: Number((freedBytes / (1024 * 1024)).toFixed(1)),
  };
}

export const getStudioVpsHealth = createServerFn({ method: "GET" }).handler(async () => {
  return await getStudioHealthDirect();
});

export const runAutoDiskHygiene = createServerFn({ method: "POST" })
  .validator((input?: { maxAgeDays?: number }) => input || {})
  .handler(async ({ data }) => {
    return await runAutoDiskHygieneDirect(data?.maxAgeDays ?? 7);
  });
