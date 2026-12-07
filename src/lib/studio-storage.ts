/**
 * NUR STUDIO — UNIFIED SERVER DATA DIRECTORY & ASSET PATH REGISTRY
 *
 * Centralizes all file-system resolution for server jobs, audio stems, thumbnails,
 * configuration, analytics ledger, AI memory, 3D assets, galleries, and generation history.
 *
 * Supports `process.env.NUR_STUDIO_DATA_DIR` override for Docker/VPS volumes and
 * isolated E2E test sandboxes while defaulting seamlessly to `~/.islamicreels_jobs`.
 */

export async function getStudioDataDir(): Promise<string> {
  const os = await import("node:os");
  const path = await import("node:path");
  const fs = await import("node:fs/promises");

  const envOverride =
    typeof process !== "undefined" && typeof process.env?.NUR_STUDIO_DATA_DIR === "string"
      ? process.env.NUR_STUDIO_DATA_DIR.trim()
      : "";

  const dir = envOverride
    ? path.resolve(envOverride)
    : path.join(os.homedir(), ".islamicreels_jobs");

  await fs.mkdir(dir, { recursive: true }).catch(() => {});
  return dir;
}

export async function getStudioSubdirPath(...segments: string[]): Promise<string> {
  const path = await import("node:path");
  const fs = await import("node:fs/promises");
  const dir = await getStudioDataDir();
  const target = path.join(dir, ...segments);
  await fs.mkdir(target, { recursive: true }).catch(() => {});
  return target;
}

export async function getStudioFilePath(filename: string): Promise<string> {
  const path = await import("node:path");
  const dir = await getStudioDataDir();
  return path.join(dir, filename);
}

export async function getJobMp4Path(jobId: string): Promise<string> {
  return getStudioFilePath(`${jobId}.mp4`);
}

export async function getJobAudioPath(jobId: string): Promise<string> {
  return getStudioFilePath(`${jobId}_audio.mp3`);
}

export async function getJobThumbnailPath(jobId: string): Promise<string> {
  return getStudioFilePath(`${jobId}_thumbnail.jpg`);
}
