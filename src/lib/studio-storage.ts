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

async function resolveContainedStudioPath(
  rootDir: string,
  segments: string[],
  allowRoot = false,
): Promise<string> {
  const path = await import("node:path");
  const resolvedRoot = path.resolve(rootDir);
  if (segments.length === 0) {
    if (allowRoot) return resolvedRoot;
    throw new Error("Studio storage path requires at least one segment.");
  }
  for (const seg of segments) {
    if (typeof seg !== "string" || !seg.trim() || seg.includes("\0")) {
      throw new Error(`Invalid studio storage path segment: "${String(seg)}"`);
    }
    if (path.isAbsolute(seg)) {
      throw new Error(`Absolute path not allowed inside studio storage: "${seg}"`);
    }
  }
  const resolvedTarget = path.resolve(resolvedRoot, ...segments);
  const rootPrefix = resolvedRoot.endsWith(path.sep) ? resolvedRoot : `${resolvedRoot}${path.sep}`;
  if (resolvedTarget === resolvedRoot) {
    if (allowRoot) return resolvedRoot;
    throw new Error("Studio file path cannot point to the root directory itself.");
  }
  if (!resolvedTarget.startsWith(rootPrefix)) {
    throw new Error(`Path traversal blocked outside studio data dir: "${segments.join("/")}"`);
  }
  return resolvedTarget;
}

function assertSafeJobId(jobId: string): string {
  const clean = String(jobId ?? "").trim();
  if (!clean || clean.includes("\0") || clean.includes("/") || clean.includes("\\") || clean.includes("..")) {
    throw new Error(`Invalid studio job ID: "${String(jobId)}"`);
  }
  return clean;
}

export async function getStudioSubdirPath(...segments: string[]): Promise<string> {
  const fs = await import("node:fs/promises");
  const dir = await getStudioDataDir();
  const target = await resolveContainedStudioPath(dir, segments, true);
  await fs.mkdir(target, { recursive: true }).catch(() => {});
  return target;
}

export async function getStudioFilePath(filename: string): Promise<string> {
  const dir = await getStudioDataDir();
  return resolveContainedStudioPath(dir, [filename], false);
}

export async function getJobMp4Path(jobId: string): Promise<string> {
  return getStudioFilePath(`${assertSafeJobId(jobId)}.mp4`);
}

export async function getJobAudioPath(jobId: string): Promise<string> {
  return getStudioFilePath(`${assertSafeJobId(jobId)}_audio.mp3`);
}

export async function getJobThumbnailPath(jobId: string): Promise<string> {
  return getStudioFilePath(`${assertSafeJobId(jobId)}_thumbnail.jpg`);
}
