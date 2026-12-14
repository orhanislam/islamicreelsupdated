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

const nvencProbeCache = new Map<string, boolean>();
let loggedNvencActive = false;

/**
 * Probes whether the resolved FFmpeg binary can encode via NVIDIA `h264_nvenc` on an actual GPU
 * (e.g. Google Colab T4/L4/A100 or local CUDA workstation). Cached per binary path; returns false
 * cleanly on CPU-only hosts or when `NUR_DISABLE_NVENC=1`.
 */
export function detectNvencSupport(ffmpegBin?: string): boolean {
  const disabled = (process.env.NUR_DISABLE_NVENC || "").trim().toLowerCase();
  if (disabled === "1" || disabled === "true" || disabled === "yes") return false;

  const bin = resolveFfmpegBin(ffmpegBin);
  const cached = nvencProbeCache.get(bin);
  if (cached !== undefined) return cached;

  let ok = false;
  try {
    execFileSync(
      bin,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-f",
        "lavfi",
        "-i",
        "color=c=black:s=64x64:d=0.04:r=25",
        "-frames:v",
        "1",
        "-c:v",
        "h264_nvenc",
        "-pix_fmt",
        "yuv420p",
        "-f",
        "null",
        "-",
      ],
      { stdio: "ignore", timeout: 5000 },
    );
    ok = true;
    if (!loggedNvencActive) {
      loggedNvencActive = true;
      console.log(`[ffmpeg-gpu] ⚡ NVIDIA h264_nvenc hardware encoder verified & active (${bin})`);
    }
  } catch {
    ok = false;
  }

  nvencProbeCache.set(bin, ok);
  return ok;
}

export interface H264EncoderArgsOptions {
  ffmpegBin?: string;
  mode: "master" | "fast" | "lossless" | "intermediate";
  crf?: number;
  maxrateKbps?: number;
  bufsizeKbps?: number;
  fps?: number;
  gop?: number;
  refs?: number;
  bframes?: number;
  x264Preset?: string;
  x264Params?: string;
  includeMovflagsFaststart?: boolean;
  includeColorMetadata?: boolean;
}

/**
 * Builds H.264 FFmpeg CLI argument tokens (`["-c:v", ...]`), automatically using
 * NVIDIA `h264_nvenc` when a GPU is available and preserving exact `libx264` settings on CPU.
 */
export function getH264VideoEncoderArgs(opts: H264EncoderArgsOptions): string[] {
  const useNvenc = detectNvencSupport(opts.ffmpegBin);
  const includeColor = opts.includeColorMetadata !== false;
  const colorArgs = includeColor
    ? [
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_range",
        "tv",
      ]
    : [];

  if (useNvenc) {
    if (opts.mode === "lossless") {
      return [
        "-c:v",
        "h264_nvenc",
        "-preset",
        "p1",
        "-rc",
        "constqp",
        "-qp",
        "10",
        "-pix_fmt",
        "yuv420p",
      ];
    }
    if (opts.mode === "intermediate") {
      return [
        "-c:v",
        "h264_nvenc",
        "-preset",
        "p2",
        "-rc",
        "constqp",
        "-qp",
        String(opts.crf ?? 12),
        ...colorArgs,
        "-pix_fmt",
        "yuv420p",
      ];
    }
    const cq = Math.max(12, Math.min(28, Math.round(opts.crf ?? (opts.mode === "master" ? 15 : 18))));
    const args: string[] = [
      "-c:v",
      "h264_nvenc",
      "-tag:v",
      "avc1",
      "-preset",
      opts.mode === "master" ? "p5" : "p4",
      "-tune",
      "hq",
      "-profile:v",
      "high",
      "-level",
      "4.2",
      "-pix_fmt",
      "yuv420p",
      ...colorArgs,
      "-rc",
      "vbr",
      "-cq",
      String(cq),
      "-b:v",
      "0",
      "-spatial-aq",
      "1",
      "-temporal-aq",
      "1",
      "-rc-lookahead",
      "20",
    ];
    if (opts.includeMovflagsFaststart) {
      args.push("-movflags", "+faststart");
    }
    if (opts.maxrateKbps) {
      args.push("-maxrate", `${opts.maxrateKbps}k`);
    }
    if (opts.bufsizeKbps) {
      args.push("-bufsize", `${opts.bufsizeKbps}k`);
    }
    if (typeof opts.bframes === "number") {
      args.push("-bf", String(opts.bframes));
    }
    if (typeof opts.fps === "number") {
      args.push("-r", String(opts.fps), "-vsync", "cfr");
    }
    if (typeof opts.gop === "number") {
      args.push("-g", String(opts.gop), "-keyint_min", String(opts.gop));
    }
    return args;
  }

  // CPU fallback: exact existing libx264 flags preserved verbatim
  if (opts.mode === "lossless") {
    return [
      "-c:v",
      "libx264",
      "-threads",
      "0",
      "-preset",
      opts.x264Preset || "ultrafast",
      "-profile:v",
      "high444",
      "-qp",
      "0",
      "-pix_fmt",
      "yuv420p",
    ];
  }
  if (opts.mode === "intermediate") {
    return [
      "-c:v",
      "libx264",
      "-threads",
      "0",
      "-preset",
      opts.x264Preset || "veryfast",
      "-crf",
      String(opts.crf ?? 10),
      ...colorArgs,
      "-pix_fmt",
      "yuv420p",
    ];
  }
  const args: string[] = [
    "-c:v",
    "libx264",
    "-threads",
    "0",
    "-tag:v",
    "avc1",
    "-preset",
    opts.x264Preset || (opts.mode === "master" ? "veryfast" : "veryfast"),
    "-profile:v",
    "high",
    "-level",
    "4.2",
    "-pix_fmt",
    "yuv420p",
    ...colorArgs,
  ];
  if (opts.includeMovflagsFaststart) {
    args.push("-movflags", "+faststart");
  }
  args.push("-crf", String(opts.crf ?? (opts.mode === "master" ? 14 : 18)));
  if (opts.maxrateKbps) {
    args.push("-maxrate", `${opts.maxrateKbps}k`);
  }
  if (opts.bufsizeKbps) {
    args.push("-bufsize", `${opts.bufsizeKbps}k`);
  }
  if (typeof opts.refs === "number") {
    args.push("-refs", String(opts.refs));
  }
  if (typeof opts.bframes === "number") {
    args.push("-bf", String(opts.bframes));
  }
  if (typeof opts.fps === "number") {
    args.push("-r", String(opts.fps), "-vsync", "cfr");
  }
  if (typeof opts.gop === "number") {
    args.push("-g", String(opts.gop), "-keyint_min", String(opts.gop));
  }
  if (opts.mode === "master") {
    args.push("-sc_threshold", "0", "-flags", "+cgop");
  }
  if (opts.x264Params) {
    args.push("-x264-params", opts.x264Params);
  }
  return args;
}

/**
 * Converts `getH264VideoEncoderArgs` into paired `fluent-ffmpeg` `.outputOptions([...])` strings.
 */
export function getFluentFfmpegH264Options(opts: H264EncoderArgsOptions): string[] {
  const tokens = getH264VideoEncoderArgs(opts);
  const paired: string[] = [];
  for (let i = 0; i < tokens.length; i += 2) {
    if (i + 1 < tokens.length) {
      paired.push(`${tokens[i]} ${tokens[i + 1]}`);
    } else {
      paired.push(tokens[i]);
    }
  }
  return paired;
}
