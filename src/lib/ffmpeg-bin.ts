import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";

let cachedFfmpeg: string | null = null;
let cachedFfprobe: string | null = null;

function isRunnable(bin: string): boolean {
  if (!bin) return false;
  if (bin.includes("/") && !fs.existsSync(bin)) return false;
  try {
    execFileSync(bin, ["-version"], { stdio: "ignore", timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

export function resolveFfmpegBin(preferred?: string): string {
  if (preferred && isRunnable(preferred)) return preferred;
  if (cachedFfmpeg) return cachedFfmpeg;

  for (const cand of ["ffmpeg", "/usr/bin/ffmpeg", "/usr/local/bin/ffmpeg"]) {
    if (isRunnable(cand)) {
      cachedFfmpeg = cand;
      return cand;
    }
  }

  try {
    const req = createRequire(import.meta.url);
    const mod = req("@ffmpeg-installer/ffmpeg");
    const instPath = mod?.path || mod?.default?.path;
    if (typeof instPath === "string" && isRunnable(instPath)) {
      cachedFfmpeg = instPath;
      return instPath;
    }
  } catch {}

  return preferred || "ffmpeg";
}

export function resolveFfprobeBin(preferred?: string): string {
  if (preferred && isRunnable(preferred)) return preferred;
  if (cachedFfprobe) return cachedFfprobe;

  for (const cand of ["ffprobe", "/usr/bin/ffprobe", "/usr/local/bin/ffprobe"]) {
    if (isRunnable(cand)) {
      cachedFfprobe = cand;
      return cand;
    }
  }

  // Fallback alongside @ffmpeg-installer/ffmpeg binary if present
  try {
    const req = createRequire(import.meta.url);
    const mod = req("@ffmpeg-installer/ffmpeg");
    const instPath: string | undefined = mod?.path || mod?.default?.path;
    if (instPath) {
      const siblingProbe = instPath.replace(/ffmpeg(\.exe)?$/i, "ffprobe$1");
      if (siblingProbe !== instPath && isRunnable(siblingProbe)) {
        cachedFfprobe = siblingProbe;
        return siblingProbe;
      }
    }
  } catch {}

  return preferred || "ffprobe";
}
