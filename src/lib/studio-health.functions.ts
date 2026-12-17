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

  const { getStudioDataDir } = await import("./studio-storage");
  const jobsDirForDisk = await getStudioDataDir();

  try {
    if (typeof (fs as any).statfs === "function") {
      const sfs = await (fs as any).statfs(jobsDirForDisk);
      const bsize = Number(sfs.bsize) || 4096;
      const totalBytes = Number(sfs.blocks) * bsize;
      const availBytes = Number(sfs.bavail ?? sfs.bfree) * bsize;
      if (totalBytes > 0) {
        diskTotalGb = Number((totalBytes / (1024 * 1024 * 1024)).toFixed(1));
        diskFreeGb = Number((availBytes / (1024 * 1024 * 1024)).toFixed(1));
        diskUsedPct = Math.min(100, Math.max(0, Math.round(((totalBytes - availBytes) / totalBytes) * 100)));
      }
    }
  } catch {
    // Fallback to df on POSIX if statfs is unavailable
  }

  if (diskTotalGb <= 0 && process.platform !== "win32") {
    try {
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
    } catch {
      // Non-fatal fallback
    }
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
  } = await import("./fortress-guards");
  const { readStudioJobs } = await import("./studio-db");
  const jobsDir = jobsDirForDisk;

  try {
    const jobs = await readStudioJobs<any>();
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
    cookieValid: cookieHealth.validSessionFound,
    cookieDaysUntilExpiry: cookieHealth.daysUntilExpiry,
    checkedAt: Date.now(),
  };
}

export async function runAutoDiskHygieneDirect(maxAgeDays = 7): Promise<{
  removedTempEntries: number;
  removedOldUploadedVideos: number;
  removedOrphanedUploads: number;
  removedOrphanedStems: number;
  freedMb: number;
}> {
  const fs = await import("fs/promises");
  const os = await import("os");
  const path = await import("path");

  let removedTempEntries = 0;
  let removedOldUploadedVideos = 0;
  let removedOrphanedUploads = 0;
  let removedOrphanedStems = 0;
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

  // 2. Clean old already-published MP4s, orphaned product_uploads clips & orphaned job stems
  try {
    const { getStudioDataDir } = await import("./studio-storage");
    const { mutateStudioJobs } = await import("./studio-db");
    const jobsDir = await getStudioDataDir();
    const cutoffMs = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
    const activeReferencedUploadNames = new Set<string>();
    const knownJobIds = new Set<string>();

    await mutateStudioJobs(async ({ jobs, save }) => {
      let jobsMetadataUpdated = false;
      for (const j of jobs) {
        if (!j || !j.id) continue;
        knownJobIds.add(String(j.id));

        if (j.status === "queued" || j.status === "rendering") {
          const localClip = j.data?.localBackgroundVideoPath;
          if (typeof localClip === "string" && localClip.trim()) {
            activeReferencedUploadNames.add(path.basename(localClip.trim()));
          }
          const candidateMediaUrls: unknown[] = [
            j.data?.audioUrl,
            j.data?.backgroundUrl,
            j.data?.backgroundVideoUrl,
            ...(Array.isArray(j.data?.bRollUrls) ? j.data.bRollUrls : []),
            ...(Array.isArray(j.data?.bRollSegments)
              ? j.data.bRollSegments.map((seg: any) => seg?.url)
              : []),
          ];
          for (const urlField of candidateMediaUrls) {
            if (typeof urlField === "string" && urlField.startsWith("/api/studio/media/")) {
              activeReferencedUploadNames.add(
                decodeURIComponent(urlField.slice("/api/studio/media/".length)).trim(),
              );
            }
          }
        }

        const ts = Number(j.tiktokPublishedAt || j.completedAt || j.createdAt || 0);
        if (j.tiktokPublished && ts > 0 && ts < cutoffMs) {
          const candidatePaths = new Set<string>([
            path.join(jobsDir, `${j.id}.mp4`),
            path.join(jobsDir, `${j.id}_audio.mp3`),
          ]);
          if (typeof j.filePath === "string" && j.filePath.trim()) {
            candidatePaths.add(j.filePath.trim());
          }
          let cleanedThisJob = false;
          for (const target of candidatePaths) {
            const st = await fs.stat(target).catch(() => null);
            if (st && st.isFile()) {
              freedBytes += st.size;
              await fs.rm(target, { force: true }).catch(() => {});
              if (target.toLowerCase().endsWith(".mp4")) {
                cleanedThisJob = true;
              }
            }
          }
          if (cleanedThisJob) {
            removedOldUploadedVideos++;
            j.diskCleanedAt = Date.now();
            jobsMetadataUpdated = true;
          }
        }
      }
      if (jobsMetadataUpdated) {
        await save(jobs, { reason: "auto_disk_hygiene" });
      }
    });

    // 3. Prune unreferenced raw clips in `product_uploads/prod_*` & `studio_media_uploads/media_*` older than 24h
    const uploadMaxAgeMs = Math.min(24 * 60 * 60 * 1000, Math.max(0, maxAgeDays) * 24 * 60 * 60 * 1000);
    const uploadCutoffMs = Date.now() - uploadMaxAgeMs;
    for (const [subDir, prefix] of [
      ["product_uploads", "prod_"],
      ["studio_media_uploads", "media_"],
      ["webhook_slides", "slide_"],
    ] as const) {
      const uploadsDir = path.join(jobsDir, subDir);
      const uploadFiles = await fs.readdir(uploadsDir).catch(() => [] as string[]);
      for (const fname of uploadFiles) {
        if (!fname.startsWith(prefix)) continue;
        if (activeReferencedUploadNames.has(fname)) continue;
        const fullClipPath = path.join(uploadsDir, fname);
        const st = await fs.stat(fullClipPath).catch(() => null);
        if (st && st.isFile() && st.mtimeMs <= uploadCutoffMs) {
          freedBytes += st.size;
          await fs.rm(fullClipPath, { force: true }).catch(() => {});
          removedOrphanedUploads++;
        }
      }
    }

    // 4. Prune orphaned sidecar audio/text stems (>24h old) whose jobId was evicted or deleted from jobs.json
    const rootFiles = await fs.readdir(jobsDir).catch(() => [] as string[]);
    for (const fname of rootFiles) {
      const m = fname.match(/^(job_[a-zA-Z0-9_-]+)_(audio\.mp3|caption\.txt|pinned_comment\.txt)$/);
      if (!m) continue;
      const jobId = m[1];
      if (knownJobIds.has(jobId)) continue;
      const fullStemPath = path.join(jobsDir, fname);
      const st = await fs.stat(fullStemPath).catch(() => null);
      if (st && st.isFile() && st.mtimeMs <= uploadCutoffMs) {
        freedBytes += st.size;
        await fs.rm(fullStemPath, { force: true }).catch(() => {});
        removedOrphanedStems++;
      }
    }
  } catch {}

  const freedMb = Number((freedBytes / (1024 * 1024)).toFixed(1));
  if (
    removedTempEntries > 0 ||
    removedOldUploadedVideos > 0 ||
    removedOrphanedUploads > 0 ||
    removedOrphanedStems > 0
  ) {
    import("./studio-telemetry")
      .then((t) =>
        t.recordStudioTelemetry({
          level: "info",
          category: "hygiene",
          messageBg: `Авто-хигиена: освободени ${freedMb} MB (${removedTempEntries} врем. папки, ${removedOldUploadedVideos} архивирани MP4, ${removedOrphanedUploads} продуктови клипа).`,
        }),
      )
      .catch(() => {});
  }

  return {
    removedTempEntries,
    removedOldUploadedVideos,
    removedOrphanedUploads,
    removedOrphanedStems,
    freedMb,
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
