// Client-side TikTok-format video renderer.
// Composites background + word-by-word Bulgarian captions synced to audio,
// records via MediaRecorder. Returns an MP4 (when supported) or WebM Blob.
// Arabic is intentionally omitted from video output so the Bulgarian text
// always fits the 1080x1920 safe area at a comfortable size.

import type { RenderOptions } from "./render-photo";
import {
  getSafeZone,
  scaleSafeZone,
  REFERENCE_PILL_STANDARDS,
  getSubtitleAnchorY,
  isWithinSafeZone,
  clampToSafeZone,
  type SafeZoneGeometry,
  type PlatformSafeZoneProfile,
} from "./safe-zone";
import { analyzeAndFixRenderPayloadSync } from "./render-analyzer";
import { normalizeBulgarianNumbersForTts } from "./bulgarian-numbers";

export type WordSegment = { start: number; end: number };

export type VideoOptions = RenderOptions & {
  audioUrl?: string | null;
  /** When true, fail rendering instead of silently creating a muted video. */
  requireAudio?: boolean;
  /** Optional looping background video (e.g. Pexels stock MP4). Overrides backgroundUrl. */
  backgroundVideoUrl?: string | null;
  /** seconds; used when no audio is provided */
  fallbackDuration?: number;
  /** Per-Arabic-word timing in seconds, aligned to audioUrl. */
  wordSegments?: WordSegment[];
  ayahBounds?: {
    ayah: number;
    start: number;
    end: number;
    arabic: string;
    english: string;
    bulgarian?: string;
    segments?: Array<{ start: number; end: number }>;
  }[];
  /** Total Arabic words — used with wordSegments to derive reveal progress. */
  arabicWordCount?: number;
  /** Per-Bulgarian-word timings (from ElevenLabs with-timestamps), aligned to audioUrl. */
  bulgarianWordTimings?: WordSegment[];
  /** Video quality. 1080p uses high bitrate but may crash iPhone Safari. */
  quality?: "1080p" | "720p";
  /** Optional multi-scene B-Roll clips and timed segments */
  bRollUrls?: string[];
  bRollSegments?: Array<{
    url: string;
    start?: number;
    end?: number;
    duration?: number;
    theme?: string;
  }>;
};

let W = 1080;
let H = 1920;
let SAFE = { top: 320, bottom: 280, side: 180 };

const HIGHLIGHT_KEYWORDS =
  /^(Аллах|Коран|Корана|Пророк|Пророкът|Хадис|Сура|Аят|Рай|Дженнет|Дженнета|Дуа|Иман|Благословение|Милост|Търпение|Надежда|Успех|Мухаммад|Господ|Господар|Победа|Спокойствие|Защита|Сърце|Сърцето|Живот|Време|Времето|Истина|Истината|Светлина|Зло|Добро|Вяра|Вярата)[.,!?…]?$/i;

function configureCanvasSize(
  ios: boolean,
  quality?: "1080p" | "720p",
  platformProfile?: PlatformSafeZoneProfile | string,
): { scale: number; sz: SafeZoneGeometry } {
  const is1080p = quality !== "720p"; // Strictly 1080p (1080x1920) by default
  const scale = is1080p ? 1 : 720 / 1080;
  W = is1080p ? 1080 : 720;
  H = is1080p ? 1920 : 1280;
  const baseSz = getSafeZone(platformProfile || "tiktok");
  const sz = is1080p ? baseSz : scaleSafeZone(baseSz, scale);
  SAFE = {
    top: sz.SAFE_TOP,
    bottom: sz.SAFE_BOTTOM,
    side: sz.SAFE_LEFT,
  };
  return { scale, sz };
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = window.setTimeout(
      () => reject(new Error("Фоновото изображение се зарежда твърде бавно")),
      10_000,
    );
    img.crossOrigin = "anonymous";
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error("Не успях да заредя фоновото изображение"));
    };
    img.src = src;
  });
}

function isIOSDevice() {
  return (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function waitForVideoReady(video: HTMLVideoElement, timeoutMs = 8_000): Promise<boolean> {
  if (video.readyState >= 2) return Promise.resolve(true);
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      video.onloadeddata = null;
      video.oncanplay = null;
      video.onerror = null;
      resolve(ok);
    };
    const timer = window.setTimeout(() => finish(false), timeoutMs);
    video.onloadeddata = () => finish(true);
    video.oncanplay = () => finish(true);
    video.onerror = () => finish(false);
  });
}

function keepBackgroundVideoLooping(video: HTMLVideoElement) {
  let loopSeeking = false;
  const replay = () => {
    if (loopSeeking) return;
    try {
      loopSeeking = true;
      if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = 0.01;
      void video
        .play()
        .catch(() => undefined)
        .finally(() => {
          loopSeeking = false;
        });
    } catch {
      loopSeeking = false;
    }
  };
  video.onended = replay;
  video.onpause = () => {
    if (!video.src || loopSeeking) return;
    void video.play().catch(() => undefined);
  };
  return replay;
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function smootherstep01(v: number): number {
  const x = Math.max(0, Math.min(1, v));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  iw: number,
  ih: number,
  t: number,
  applyZoom = true,
) {
  // Only apply C2-eased Ken Burns zoom to still photos; keep video frames 1:1 crisp without subpixel jitter
  const zoom = applyZoom ? 1 + 0.06 * smootherstep01(t) : 1;
  const r = Math.max(W / iw, H / ih) * zoom;
  const w = iw * r;
  const h = ih * r;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

function wrapWords(ctx: CanvasRenderingContext2D, words: string[], maxWidth: number): string[][] {
  const lines: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    // If a single unbroken word exceeds maxWidth, break it into character chunks
    if (ctx.measureText(w).width > maxWidth) {
      if (cur.length) {
        lines.push(cur);
        cur = [];
      }
      let chunk = "";
      for (const char of w) {
        if (ctx.measureText(chunk + char).width > maxWidth && chunk) {
          lines.push([chunk]);
          chunk = char;
        } else {
          chunk += char;
        }
      }
      if (chunk) cur.push(chunk);
      continue;
    }

    const test = [...cur, w].join(" ");
    if (ctx.measureText(test).width > maxWidth && cur.length) {
      lines.push(cur);
      cur = [w];
    } else cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines;
}

function balanceWordsIntoTwoLinesCanvas(
  ctx: CanvasRenderingContext2D,
  words: string[],
  maxWidth: number,
): string[][] {
  if (!words || words.length <= 1) return [words];
  let bestSplit = Math.ceil(words.length / 2);
  let bestScore = Infinity;

  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(" ");
    const l2 = words.slice(i).join(" ");
    const w1 = ctx.measureText(l1).width;
    const w2 = ctx.measureText(l2).width;

    const overflow = Math.max(0, w1 - maxWidth) + Math.max(0, w2 - maxWidth);
    const diff = Math.abs(w1 - w2);
    const score = diff + overflow * 50;

    if (score < bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }

  return [words.slice(0, bestSplit), words.slice(bestSplit)];
}

/**
 * Pick a single font size that fits the FULL Bulgarian text in the available
 * area. We use the full text (not just the revealed portion) so the layout
 * stays stable as words progressively appear.
 */
function chooseFontSize(
  ctx: CanvasRenderingContext2D,
  fullText: string,
  maxWidth: number,
  maxHeight: number,
  scale: number = 1.0,
): { fontSize: number; lineHeight: number } {
  const words = fullText.split(/\s+/).filter(Boolean);
  // Long hadiths cannot fit professionally as one giant block. Pick a readable
  // size, then paginate the wrapped lines so every part of the text appears.
  const wordCount = words.length;
  const readableMax =
    wordCount > 40 ? 64 : wordCount > 28 ? 75 : wordCount > 18 ? 88 : wordCount > 10 ? 98 : 112;
  const maxSize = Math.round(readableMax * scale);
  const minSize = Math.round(36 * scale);
  for (let size = maxSize; size >= minSize; size -= 2) {
    ctx.font = `700 ${size}px 'Outfit', 'Inter', sans-serif`;
    const lines = wrapWords(ctx, words, maxWidth);
    const lh = Math.round(size * 1.34);
    const maxLinesPerPage = Math.max(1, Math.floor(maxHeight / lh));
    const allLinesFit = lines.every((line) => {
      const lineStr = line.join(" ");
      return ctx.measureText(lineStr).width <= maxWidth + 0.01;
    });
    if (lines.length <= maxLinesPerPage && allLinesFit) return { fontSize: size, lineHeight: lh };
  }
  const size = minSize;
  return { fontSize: size, lineHeight: Math.round(size * 1.34) };
}

type CaptionPage = {
  lines: string[][];
  startWord: number;
  endWord: number;
  baseYStart: number;
};

function buildCaptionPages(
  lines: string[][],
  lineHeight: number,
  style: RenderOptions["style"],
): CaptionPage[] {
  const verticalForText = H - SAFE.top - SAFE.bottom;
  const maxLinesPerPage = Math.max(1, Math.floor(verticalForText / lineHeight));
  const pages: CaptionPage[] = [];
  let lineIndex = 0;
  let wordIndex = 0;

  while (lineIndex < lines.length) {
    const pageLines = lines.slice(lineIndex, lineIndex + maxLinesPerPage);
    const count = pageLines.reduce((sum, line) => sum + line.length, 0);
    const blockH = pageLines.length * lineHeight;
    const baseYStart = H * 0.6;
    pages.push({ lines: pageLines, startWord: wordIndex, endWord: wordIndex + count, baseYStart });
    lineIndex += pageLines.length;
    wordIndex += count;
  }

  return pages.length ? pages : [{ lines: [], startWord: 0, endWord: 0, baseYStart: H / 2 }];
}

function pickMimeType(ios: boolean): string {
  // iOS Safari can preview/save MP4, but cannot reliably play WebM. Also,
  // asking Safari for an exact codec string often reports support but creates
  // files that the native player refuses to open. Prefer the plain container.
  const candidates = ios
    ? [
        "video/mp4;codecs=avc1.64002A", // High Profile Level 4.2 for pristine 1080p
        "video/mp4;codecs=avc1.4D402A", // Main Profile Level 4.2
        "video/mp4;codecs=avc1.42E02A", // Baseline Profile Level 4.2
        "video/mp4",
        "video/mp4;codecs=avc1.42E01F",
      ]
    : [
        "video/webm;codecs=vp9,opus", // VP9 High Quality 1080p
        "video/mp4;codecs=avc1.64002A",
        "video/mp4;codecs=avc1.4D402A",
        "video/mp4;codecs=avc1.42E02A",
        "video/webm;codecs=vp8,opus",
        "video/webm",
        "video/mp4",
      ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) return c;
  }
  return ios ? "" : "video/webm";
}

function normalizeRecordedMime(type: string | undefined, fallback: string) {
  const out = (type || fallback || "video/webm").split(";")[0].trim().toLowerCase();
  return out || "video/webm";
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawReferencePill(ctx: CanvasRenderingContext2D, text: string, sz: SafeZoneGeometry) {
  if (!text || !text.trim()) return;
  const clean = text
    .replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "")
    .trim()
    .toUpperCase();
  if (!clean) return;

  ctx.save();
  const scale = sz.W / 1080;
  let fs = Math.round(58 * scale);
  ctx.font = `800 ${fs}px 'Outfit', 'Inter', sans-serif`;

  // Format into two balanced lines for a punchy, prominent 2-line header like in TikTok
  const words = clean.split(/\s+/).filter(Boolean);
  let lines: string[] = [clean];
  if (words.length >= 2) {
    let bestIdx = 1;
    let minDiff = Infinity;
    for (let i = 1; i < words.length; i++) {
      const l1 = words.slice(0, i).join(" ");
      const l2 = words.slice(i).join(" ");
      const diff = Math.abs(l1.length - l2.length);
      if (diff < minDiff) {
        minDiff = diff;
        bestIdx = i;
      }
    }
    lines = [words.slice(0, bestIdx).join(" "), words.slice(bestIdx).join(" ")];
  }

  const maxHeaderW = Math.min(sz.W_SAFE, Math.round(760 * scale));
  while (fs > Math.round(38 * scale)) {
    ctx.font = `800 ${fs}px 'Outfit', 'Inter', sans-serif`;
    const maxLineWidth = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (maxLineWidth <= maxHeaderW) break;
    fs -= 2;
  }

  const lh = Math.round(fs * 1.25);
  const startY = sz.SAFE_TOP + Math.round(25 * scale);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  // Pro TikTok/Reels title outline and shadow with big white letters
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(7.5, fs * 0.12);
  ctx.shadowColor = "rgba(0, 0, 0, 0.90)";
  ctx.shadowBlur = Math.max(16, fs * 0.24);
  ctx.shadowOffsetY = Math.max(3, fs * 0.05);

  lines.forEach((line, idx) => {
    const y = startY + idx * lh + lh / 2;
    ctx.strokeText(line, sz.CENTER_X, y);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(line, sz.CENTER_X, y);
  });

  ctx.restore();
}

export async function renderVideo(opts: VideoOptions): Promise<{ blob: Blob; mimeType: string }> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error(
      "Този браузър не поддържа директно видео рендиране. Избери 'Сървърно рендиране' от падащото меню за 100% стабилност.",
    );
  }

  // 0. Render Quality & Halal Compliance Auto-Remediator
  try {
    const analysis = analyzeAndFixRenderPayloadSync(opts);
    opts = { ...opts, ...analysis.data };
    console.log(
      `[render-video] 🛡️ Render Analyzer: ${analysis.report.issuesFound} inspected, ${analysis.report.issuesFixed} auto-fixed.`,
    );
    for (const act of analysis.report.actionsTaken) {
      console.log(`  ✔ [auto-fix] ${act}`);
    }
  } catch (e) {
    console.warn("[render-video] Pre-render analyzer non-fatal warning:", e);
  }

  const ios = isIOSDevice();
  const { scale, sz } = configureCanvasSize(ios, opts.quality, opts.subtitlePosition);
  const videoBitsPerSecond = opts.quality === "720p" ? 14_000_000 : 28_000_000;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  let attachedCanvas: HTMLElement | null = null;
  let createdObjectUrl: string | null = null;
  const detachCanvas = () => {
    if (attachedCanvas?.isConnected) attachedCanvas.remove();
    attachedCanvas = null;
    if (createdObjectUrl) {
      URL.revokeObjectURL(createdObjectUrl);
      createdObjectUrl = null;
    }
  };

  let bgVideo: HTMLVideoElement | null = null;
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let audioEndedAtWall: number | null = null;
  let videoStream: MediaStream | null = null;
  const multiBgScenes: Array<{ video: HTMLVideoElement; start: number; end: number }> = [];

  try {
    if (ios) {
      // iOS can suspend MediaRecorder tracks from canvases that are never
      // attached to the page. Keep a tiny live canvas mounted during render.
      canvas.style.cssText = [
        "position:fixed",
        "top:0",
        "left:0",
        `width:${W}px`,
        `height:${H}px`,
      ].join(";");

      const wrapper = document.createElement("div");
      wrapper.style.cssText = [
        "position:fixed",
        "top:0",
        "left:0",
        "width:20px",
        "height:20px",
        "overflow:hidden",
        "z-index:9999",
        "pointer-events:none",
        "opacity:0.02",
      ].join(";");

      wrapper.appendChild(canvas);
      document.body.appendChild(wrapper);
      attachedCanvas = wrapper;
    }

    try {
      await Promise.all([
        document.fonts.load("700 72px 'Cormorant Garamond'"),
        document.fonts.load("500 28px 'Inter'"),
      ]);
    } catch {
      /* best-effort */
    }

    // background — video has priority on desktop. On iOS Safari, recording a
    // canvas that is continuously fed by an HTMLVideoElement is still unreliable:
    // the visual track can freeze or the recorder can fail around the source
    // clip's loop boundary while audio keeps going. For iPhone/iPad we render
    // from the selected poster/image with Ken Burns movement instead, which keeps
    // the subtitle/video timeline deterministic until the narration ends.
    multiBgScenes.length = 0;
    const hasMultiSegments = Array.isArray(opts.bRollSegments) && opts.bRollSegments.length > 1;
    if (hasMultiSegments && opts.bRollSegments) {
      for (let i = 0; i < opts.bRollSegments.length; i++) {
        const seg = opts.bRollSegments[i];
        if (!seg?.url) continue;
        const v = document.createElement("video");
        v.crossOrigin = "anonymous";
        v.src = seg.url;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "auto";
        keepBackgroundVideoLooping(v);
        multiBgScenes.push({
          video: v,
          start: Number(seg.start) || i * 4,
          end: Number(seg.end) || (i + 1) * 4,
        });
      }
      if (multiBgScenes.length > 0) {
        bgVideo = multiBgScenes[0].video;
        await waitForVideoReady(bgVideo, 6_000).catch(() => {});
      }
    } else {
      const useBackgroundVideo = Boolean(opts.backgroundVideoUrl);
      if (useBackgroundVideo && opts.backgroundVideoUrl) {
        bgVideo = document.createElement("video");
        bgVideo.crossOrigin = "anonymous";
        let videoSrc = opts.backgroundVideoUrl;
        try {
          // Preload the entire video into RAM to prevent network buffering
          // from pausing the video during the real-time render.
          const res = await fetch(videoSrc, { cache: "force-cache" });
          if (res.ok) {
            const b = await res.blob();
            videoSrc = URL.createObjectURL(b);
            createdObjectUrl = videoSrc;
          }
        } catch {
          /* ignore, use original URL */
        }
        bgVideo.src = videoSrc;
        bgVideo.muted = true;
        bgVideo.loop = false;
        bgVideo.playsInline = true;
        bgVideo.preload = "auto";
        keepBackgroundVideoLooping(bgVideo);
        const ready = await waitForVideoReady(bgVideo, 10_000);
        if (!ready) {
          console.warn("[render-video] background video unavailable, falling back to image");
          bgVideo.src = "";
          bgVideo = null;
        }
      }
    }
    const bg =
      !bgVideo && opts.backgroundUrl ? await loadImage(opts.backgroundUrl).catch(() => null) : null;

    // audio — decoded into an AudioBuffer so it is guaranteed to be captured by
    // MediaRecorder. createMediaElementSource silently outputs silence when the
    // audio URL is cross-origin without permissive CORS, which previously
    let audioDest: MediaStreamAudioDestinationNode | null = null;
    let audioStartCtxTime = 0;
    let renderStartedAt = 0;
    let duration = opts.fallbackDuration ?? 8;
    let audioBufDuration = 0;

    if (opts.audioUrl) {
      try {
        const res = await withTimeout(
          fetch(opts.audioUrl, { mode: "cors", credentials: "omit", cache: "no-store" }),
          15_000,
          "Аудиото се зарежда твърде бавно",
        );
        if (!res.ok) throw new Error(`audio fetch ${res.status}`);
        const arr = await withTimeout(
          res.arrayBuffer(),
          15_000,
          "Аудио файлът не се изтегли докрай",
        );
        if (arr.byteLength < 512) throw new Error("audio payload too small");

        const AC: typeof AudioContext =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtx = new AC();

        const originalBuf = await withTimeout(
          audioCtx.decodeAudioData(arr.slice(0)),
          15_000,
          "Аудиото не можа да се декодира",
        );

        // The fix for iOS Safari audio truncation:
        // Safari's MediaStreamDestinationNode has massive internal latency.
        // If we stop the video when the real audio ends, the last ~1 second of audio
        // is completely dropped. To fix this, we create a new AudioBuffer that is
        // longer than the original, and fill the end with silence.
        // This physically forces Safari to flush the real audio into the MP4 file.
        const silencePadding = 1.0;
        const paddedBuf = audioCtx.createBuffer(
          originalBuf.numberOfChannels,
          originalBuf.length + originalBuf.sampleRate * silencePadding,
          originalBuf.sampleRate,
        );

        // Copy original audio into the new buffer (the rest remains silent 0s)
        for (let channel = 0; channel < originalBuf.numberOfChannels; channel++) {
          paddedBuf.copyToChannel(originalBuf.getChannelData(channel), channel, 0);
        }

        // Zero Dead Air: video ends tightly when the last spoken word finishes
        const maxTimingEnd = Array.isArray(opts.bulgarianWordTimings) && opts.bulgarianWordTimings.length > 0
          ? Math.max(...opts.bulgarianWordTimings.map((t: any) => Number(t.end) || 0))
          : 0;

        if (maxTimingEnd > 0) {
          const tightDur = Number((maxTimingEnd + 0.15).toFixed(2));
          duration = tightDur;
          audioBufDuration = tightDur;
          console.log(
            `[render-video] Zero Dead Air: Last word ends at ${maxTimingEnd.toFixed(2)}s -> tight duration: ${tightDur.toFixed(2)}s (buffer was ${originalBuf.duration.toFixed(2)}s)`
          );
        } else {
          duration = originalBuf.duration;
          audioBufDuration = originalBuf.duration;
        }

        audioDest = audioCtx.createMediaStreamDestination();
        audioSource = audioCtx.createBufferSource();
        audioSource.buffer = paddedBuf; // Play the padded buffer

        // We manually detect completion in the draw loop, so we don't strictly
        // rely on onended, but we leave it as a fallback.
        audioSource.onended = () => {
          // onended will now fire 2 seconds AFTER the real audio finishes
          if (audioEndedAtWall === null) {
            audioEndedAtWall = renderStartedAt
              ? (performance.now() - renderStartedAt) / 1000
              : duration;
          }
        };

        audioSource.connect(audioDest);
        console.log(
          "[render-video] audio decoded:",
          originalBuf.duration.toFixed(2),
          "s, padded to:",
          paddedBuf.duration.toFixed(2),
          "s",
        );
      } catch (err) {
        console.error("[render-video] AUDIO FAILED - silent video:", err);
        if (audioCtx) {
          await audioCtx.close().catch(() => undefined);
          audioCtx = null;
        }
        if (opts.requireAudio) {
          throw new Error(
            "Аудиото не можа да се зареди за видеото. Опитай пак с бутона 'Чуй гласа' и после рендирай.",
          );
        }
        audioDest = null;
        audioSource = null;
      }
    }

    // stream — add audio onto the existing video stream so tracks share lifetime.
    const fps = 30; // Strictly 30 FPS as requested
    // Keep a normal fixed-FPS canvas stream on iOS. `captureStream(0)` manual
    // mode is inconsistently implemented in mobile Safari and can make the
    // recorder never produce a playable final file. We still call requestFrame()
    // every draw as an extra nudge where browsers support it.
    const manualCanvasCapture = false;
    try {
      videoStream = canvas.captureStream(manualCanvasCapture ? 0 : fps);
    } catch {
      // Some browsers reject captureStream(0); fall back to a normal fixed-FPS
      // stream and still manually request frames below when possible.
      videoStream = canvas.captureStream(fps);
    }
    let canvasVideoTrack = videoStream.getVideoTracks()[0] as
      (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
    if (manualCanvasCapture && !canvasVideoTrack?.requestFrame) {
      // Manual streams need requestFrame(). If the browser lacks it, recreate a
      // normal FPS stream so the video track cannot stay stuck on the first frame.
      videoStream.getTracks().forEach((track) => track.stop());
      videoStream = canvas.captureStream(fps);
      canvasVideoTrack = videoStream.getVideoTracks()[0] as
        (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
    }
    canvasVideoTrack?.addEventListener?.("ended", () =>
      console.warn("[render-video] canvas video track ended before recorder stopped"),
    );
    let lastCanvasRequestTime = 0;
    const requestCanvasFrame = () => {
      const nowMs = performance.now();
      if (nowMs - lastCanvasRequestTime >= 33) {
        lastCanvasRequestTime = nowMs;
        try {
          canvasVideoTrack?.requestFrame?.();
        } catch {
          /* ignore */
        }
      }
    };
    const forceCanvasCommit = () => {
      // iOS Safari can delay committing 2D canvas updates into the captured
      // stream unless layout/painting notices the canvas changed. Reading a tiny
      // pixel is cheap at 720p and forces the backing store to stay current.
      if (!ios) return;
      try {
        ctx.getImageData(0, 0, 1, 1);
      } catch {
        /* ignore */
      }
    };
    if (audioDest) {
      for (const t of audioDest.stream.getAudioTracks()) videoStream.addTrack(t);
    }

    const requestedMimeType = pickMimeType(ios);
    if (ios && !requestedMimeType.includes("mp4")) {
      throw new Error(
        "iPhone не поддържа MP4 в този браузър. Моля, превключи на 'Сървърно рендиране' за професионално 1080p качество без прекъсване.",
      );
    }
    const recorder = new MediaRecorder(videoStream, {
      mimeType: requestedMimeType,
      videoBitsPerSecond,
      audioBitsPerSecond: 192_000,
    });
    const recordedMimeType = normalizeRecordedMime(recorder.mimeType, requestedMimeType);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onerror = (e) => console.error("[render-video] recorder error", e);

    // Split the Bulgarian text into subtitle-style PHRASES (one chunk shown
    // at a time, like real subtitles). Phrases break on punctuation, with a
    // soft cap on words per phrase so nothing overflows the safe area.
    const cleanBulgarianText = (opts.bulgarian || "")
      .replace(/<break[^>]*\/>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\.{2,}/g, " ")
      .replace(/…+/g, " ")
      .trim();
    const hasExplicitTimings = Array.isArray(opts.bulgarianWordTimings) && opts.bulgarianWordTimings.length > 0;
    const filteredExplicitTimings = hasExplicitTimings
      ? (opts.bulgarianWordTimings as any[]).filter((t) => /[\p{L}\p{N}]/u.test(String(t?.word || "")))
      : [];
    const allWords = filteredExplicitTimings.length > 0
      ? filteredExplicitTimings.map((t) => String(t.word || "").toUpperCase())
      : cleanBulgarianText
          .split(/\s+/)
          .filter((w) => /[\p{L}\p{N}]/u.test(w))
          .map((w) => w.toUpperCase());
    const maxW = Math.min(sz.W_SAFE, Math.round(680 * scale));
    const verticalForText = sz.H_SAFE;
    const UNIFORM_CANVAS_FS = Math.round(76 * scale);

    const MAX_WORDS_PER_PHRASE = 7;
    const MIN_WORDS_PER_PHRASE = 2;
    type Phrase = {
      words: string[];
      startWord: number;
      endWord: number;
      exactStart?: number;
      exactEnd?: number;
    };
    const phrases: Phrase[] = [];
    if (opts.ayahBounds && Array.isArray(opts.ayahBounds) && opts.ayahBounds.length > 0) {
      const bounds = opts.ayahBounds;
      const totalEngLen =
        bounds.reduce((acc: number, b) => acc + (b.english ? b.english.length : 10), 0) || 1;
      let wordIdx = 0;
      for (let bIdx = 0; bIdx < bounds.length; bIdx++) {
        const b = bounds[bIdx];
        const isLast = bIdx === bounds.length - 1;
        let ayahWords: string[];
        if (b.bulgarian && typeof b.bulgarian === "string" && b.bulgarian.trim().length > 0) {
          ayahWords = b.bulgarian.split(/\s+/).filter(Boolean).map((w) => w.toUpperCase());
        } else {
          const ratio = (b.english ? b.english.length : 10) / totalEngLen;
          const count = isLast
            ? allWords.length - wordIdx
            : Math.max(1, Math.round(allWords.length * ratio));
          ayahWords = allWords.slice(wordIdx, Math.min(allWords.length, wordIdx + count));
        }
        if (ayahWords.length > 0) {
          const bStart = Number(b.start) || 0;
          const bEnd = Number(b.end) || bStart + 5;
          const bDur = Math.max(0.5, bEnd - bStart);

          // Slice long ayahs into uniform 2-line TikTok phrases at UNIFORM_CANVAS_FS
          ctx.font = `800 ${UNIFORM_CANVAS_FS}px 'Outfit', 'Inter', sans-serif`;
          const subChunks: string[][] = [];
          let curSub: string[] = [];
          for (const w of ayahWords) {
            const testSub = [...curSub, w];
            const testLines = wrapWords(ctx, testSub, maxW);
            if (testLines.length > 2 && curSub.length > 0) {
              subChunks.push(curSub);
              curSub = [w];
            } else {
              curSub.push(w);
              if (
                (/[.!?…;:—]$/.test(w) && curSub.length >= 2) ||
                curSub.length >= MAX_WORDS_PER_PHRASE
              ) {
                subChunks.push(curSub);
                curSub = [];
              }
            }
          }
          if (curSub.length > 0) subChunks.push(curSub);

          const totalSubCost =
            subChunks.reduce((acc, sc) => acc + sc.join(" ").length + sc.length * 2, 0) || 1;
          let cumSubCost = 0;
          let subWordCursor = wordIdx;

          for (let sIdx = 0; sIdx < subChunks.length; sIdx++) {
            const sc = subChunks[sIdx];
            const scCost = sc.join(" ").length + sc.length * 2;
            const sStart = bStart + (cumSubCost / totalSubCost) * bDur;
            cumSubCost += scCost;
            const sEnd =
              sIdx === subChunks.length - 1
                ? bEnd
                : bStart + (cumSubCost / totalSubCost) * bDur;
            phrases.push({
              words: sc,
              startWord: subWordCursor,
              endWord: subWordCursor + sc.length,
              exactStart: sStart,
              exactEnd: sEnd,
            });
            subWordCursor += sc.length;
          }
        }
        wordIdx += ayahWords.length;
      }
    } else {
      let cur: string[] = [];
      let curStart = 0;
      const flush = () => {
        if (!cur.length) return;
        phrases.push({ words: cur, startWord: curStart, endWord: curStart + cur.length });
        curStart += cur.length;
        cur = [];
      };
      for (let i = 0; i < allWords.length; i++) {
        const w = allWords[i];

        const testCur = [...cur, w];
        ctx.font = `800 ${UNIFORM_CANVAS_FS}px 'Outfit', 'Inter', sans-serif`;
        const testLines = wrapWords(ctx, testCur, maxW);
        if (testLines.length > 2 && cur.length > 0) {
          flush();
        }

        if (
          cur.length >= 3 &&
          filteredExplicitTimings[i] &&
          filteredExplicitTimings[i - 1] &&
          Number(filteredExplicitTimings[i].start) - Number(filteredExplicitTimings[i - 1].end) >= 0.50
        ) {
          flush();
        }

        cur.push(w);
        const endsSentence = /[.!?…]$/.test(w);
        const endsClause = /[,;:—]$/.test(w) && cur.length >= MIN_WORDS_PER_PHRASE;
        if (
          (endsSentence && cur.length >= 2) ||
          endsClause ||
          cur.length >= MAX_WORDS_PER_PHRASE
        ) {
          flush();
        }
      }
      flush();
    }

    // Per-word timings.
    //   1) Bulgarian per-word timings from ElevenLabs (best accuracy)
    //   2) Arabic per-word timings from Quran.com (for ayah recitations)
    //   3) Weighted-cost heuristic distributed across the audio duration
    const bgSegs = (filteredExplicitTimings.length > 0 ? filteredExplicitTimings : (opts.bulgarianWordTimings ?? []))
      .filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end))
      .slice(0, allWords.length);
    const hasBgSegments = bgSegs.length > 0;
    if (hasBgSegments && bgSegs.length < allWords.length) {
      console.warn(
        "[render-video] Bulgarian word timings are incomplete; remaining words use fallback timing",
        { timings: bgSegs.length, words: allWords.length },
      );
    }
    const segs = opts.wordSegments ?? [];
    const arCount = opts.arabicWordCount ?? segs.length;
    const hasArSegments = !hasBgSegments && segs.length > 0 && arCount > 0;

    // Match subtitle reveal timeline to full audio duration
    const revealDuration = Math.max(0.5, duration - 0.05);

    const speechCost = (w: string) => {
      let cost = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55;
      if (/[.!?…]$/.test(w)) cost += 3.5;
      else if (/[,;:—]$/.test(w)) cost += 1.8;
      return cost;
    };
    const costs = allWords.map(speechCost);
    const cumCost: number[] = [0];
    for (let i = 0; i < costs.length; i++) cumCost.push(cumCost[i] + costs[i]);
    const totalCost = cumCost[cumCost.length - 1] || 1;
    void arCount;

    // Build per-word [start,end] times.
    const wordTimes: { start: number; end: number }[] = new Array(allWords.length);
    if (hasBgSegments) {
      const lastEnd = bgSegs[bgSegs.length - 1].end || duration;
      const missing = Math.max(0, allWords.length - bgSegs.length);
      const fallbackWindow = missing
        ? Math.min(revealDuration * 0.55, Math.max(1.2, revealDuration - lastEnd))
        : 0;
      const timedEnd = missing ? Math.max(0.2, revealDuration - fallbackWindow) : revealDuration;
      // Only scale if timestamps exceed the audio duration; never artificially stretch them if they finish early.
      const scl = lastEnd > 0 && lastEnd > timedEnd ? timedEnd / lastEnd : 1;
      for (let i = 0; i < bgSegs.length; i++) {
        wordTimes[i] = { start: bgSegs[i].start * scl, end: bgSegs[i].end * scl };
      }
      if (missing) {
        const fromCost = cumCost[bgSegs.length];
        const remainingCost = Math.max(0.001, totalCost - fromCost);
        const fromTime = bgSegs[bgSegs.length - 1].end * scl;
        const toTime = revealDuration;
        const span = Math.max(0.08, toTime - fromTime);
        for (let i = bgSegs.length; i < allWords.length; i++) {
          const s = fromTime + ((cumCost[i] - fromCost) / remainingCost) * span;
          const e = fromTime + ((cumCost[i + 1] - fromCost) / remainingCost) * span;
          wordTimes[i] = { start: s, end: e };
        }
      }
    } else if (opts.ayahBounds && Array.isArray(opts.ayahBounds) && opts.ayahBounds.length > 0) {
      const bounds = opts.ayahBounds;
      const totalEngLen =
        bounds.reduce((acc: number, b) => acc + (b.english ? b.english.length : 10), 0) || 1;
      let wordIdx = 0;
      for (let bIdx = 0; bIdx < bounds.length; bIdx++) {
        const b = bounds[bIdx];
        const isLast = bIdx === bounds.length - 1;
        let ayahWords: string[];
        if (b.bulgarian && typeof b.bulgarian === "string" && b.bulgarian.trim().length > 0) {
          ayahWords = b.bulgarian.split(/\s+/).filter(Boolean);
        } else {
          const ratio = (b.english ? b.english.length : 10) / totalEngLen;
          const count = isLast
            ? allWords.length - wordIdx
            : Math.max(1, Math.round(allWords.length * ratio));
          ayahWords = allWords.slice(wordIdx, Math.min(allWords.length, wordIdx + count));
        }

        const bStart = Number(b.start) || 0;
        const bEnd = Number(b.end) || bStart + 5;
        const bDur = Math.max(0.2, bEnd - bStart);

        const ayahCosts = ayahWords.map((w) => 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55);
        const ayahTotalCost = ayahCosts.reduce((sum, c) => sum + c, 0) || 1;
        let ayahCumCost = 0;

        const interpolateSegTime = (frac: number, segs?: Array<{ start: number; end: number }>) => {
          if (frac <= 0) return bStart;
          if (frac >= 1) return bEnd;
          if (!Array.isArray(segs) || segs.length === 0) {
            return bStart + frac * bDur;
          }
          const x = frac * segs.length;
          const k = Math.min(segs.length - 1, Math.floor(x));
          const r = x - k;
          const sStart = Number(segs[k].start) || bStart;
          const sEnd = Number(segs[k].end) || bEnd;
          return sStart + r * (sEnd - sStart);
        };

        for (let w = 0; w < ayahWords.length; w++) {
          const fracS = ayahCumCost / ayahTotalCost;
          ayahCumCost += ayahCosts[w];
          const fracE = ayahCumCost / ayahTotalCost;
          const idx = wordIdx + w;
          if (idx < wordTimes.length) {
            wordTimes[idx] = {
              start: Math.round(interpolateSegTime(fracS, b.segments) * 1000) / 1000,
              end: Math.round(interpolateSegTime(fracE, b.segments) * 1000) / 1000,
            };
          }
        }
        wordIdx += ayahWords.length;
      }
    } else if (hasArSegments) {
      const scale = 1; // DO NOT scale exact reciter segment timestamps
      const segDurs = segs.map((s) => Math.max(0.1, (s.end - s.start) * scale));
      const cumAudio = [0];
      for (let i = 0; i < segDurs.length; i++) cumAudio.push(cumAudio[i] + segDurs[i]);
      const totalAudio = cumAudio[cumAudio.length - 1] || duration;

      for (let i = 0; i < allWords.length; i++) {
        const fracS = cumCost[i] / totalCost;
        const fracE = cumCost[i + 1] / totalCost;
        const targetAudioS = fracS * totalAudio;
        const targetAudioE = fracE * totalAudio;

        let sIdx = 0;
        while (sIdx < segs.length - 1 && cumAudio[sIdx + 1] < targetAudioS) sIdx++;
        const remAudioS = (targetAudioS - cumAudio[sIdx]) / segDurs[sIdx];
        const start = (segs[sIdx].start + remAudioS * (segs[sIdx].end - segs[sIdx].start)) * scale;

        let eIdx = 0;
        while (eIdx < segs.length - 1 && cumAudio[eIdx + 1] < targetAudioE) eIdx++;
        const remAudioE = (targetAudioE - cumAudio[eIdx]) / segDurs[eIdx];
        const end = (segs[eIdx].start + remAudioE * (segs[eIdx].end - segs[eIdx].start)) * scale;

        wordTimes[i] = { start, end };
      }
    } else {
      for (let i = 0; i < allWords.length; i++) {
        const s = (cumCost[i] / totalCost) * revealDuration;
        const e = (cumCost[i + 1] / totalCost) * revealDuration;
        wordTimes[i] = { start: s, end: e };
      }
    }

    // Compute each phrase's [start,end] from word timings, plus pre-wrapped lines.
    type RenderPhrase = Phrase & {
      start: number;
      end: number;
      fontSize: number;
      lineHeight: number;
      lines: string[][];
    };
    const isCenter =
      opts.subtitlePosition === "center" ||
      (opts.subtitlePosition as string) === "middle" ||
      opts.style === "centered" ||
      (opts.style as string) === "center";
    const rawAnchorY = getSubtitleAnchorY(sz, opts.style || opts.subtitlePosition);
    const pillTotalHeight = Math.round(
      (REFERENCE_PILL_STANDARDS.FONT_SIZE +
        REFERENCE_PILL_STANDARDS.PAD_Y * 2 +
        REFERENCE_PILL_STANDARDS.MIN_VERTICAL_GAP) *
        scale,
    );
    const availableVertical = isCenter
      ? sz.H_SAFE
      : Math.max(200, rawAnchorY - (sz.SAFE_TOP + pillTotalHeight));

    const phraseRender: RenderPhrase[] = phrases.map((p) => {
      const start = p.exactStart ?? wordTimes[p.startWord]?.start ?? 0;
      const end = p.exactEnd ?? wordTimes[p.endWord - 1]?.end ?? revealDuration;
      let fs = UNIFORM_CANVAS_FS; // Strictly uniform font size across all phrases for TikTok
      ctx.font = `800 ${fs}px 'Outfit', 'Inter', sans-serif`;

      // Scale down only if a single unusually long compound word exceeds maxW
      while (fs > Math.round(48 * scale)) {
        const longestWordWidth = Math.max(...p.words.map((w) => ctx.measureText(w).width));
        if (longestWordWidth <= maxW) break;
        fs -= 2;
        ctx.font = `800 ${fs}px 'Outfit', 'Inter', sans-serif`;
      }
      
      const lines =
        p.words.length >= 2
          ? balanceWordsIntoTwoLinesCanvas(ctx, p.words, maxW)
          : wrapWords(ctx, p.words, maxW);
      const lh = Math.round(fs * 1.25);
      return { ...p, start, end, fontSize: fs, lineHeight: lh, lines };
    });
    if (phraseRender.length) {
      // Do NOT force phraseRender[0].start = 0 here.
      // When ElevenLabs provides exact timestamps, the first word may have a
      // small leading offset (e.g. 0.3s of TTS silence before speech begins).
      // Forcing it to 0 makes subtitles appear before the speaker's voice.
      for (let i = 0; i < phraseRender.length - 1; i++) {
        // Make phrase boundaries contiguous: no overlapping timestamps or gaps
        phraseRender[i].end = phraseRender[i + 1].start;
      }
      phraseRender[phraseRender.length - 1].end = revealDuration;
    }

    // Snapshot canvas for fallback when the background video is seeking/buffering.
    let bgSnapshot: ImageData | null = null;
    const saveBgSnapshot = () => {
      try {
        bgSnapshot = ctx.getImageData(0, 0, W, H);
      } catch {
        /* ignore */
      }
    };

    // Track which subtitle phrases have been drawn at least once.
    const shownPhrases = new Set<number>();
    const hasAyahBounds =
      opts.ayahBounds && Array.isArray(opts.ayahBounds) && opts.ayahBounds.length > 0;
    const MIN_PHRASE_DISPLAY = 0; // Exactly 0 to eliminate any frame jumping/flickering between phrases
    // Track how long the current phrase has been on-screen.
    let currentPhraseShownSince = -1;
    let lastPhraseIdx = -1;

    // Cache static linear/radial gradients to avoid per-frame GC pressure in drawFrame
    let cachedBgGrad: CanvasGradient | null = null;
    let cachedOvGrad: CanvasGradient | null = null;
    let cachedVigGrad: CanvasGradient | null = null;

    const getBgGrad = () => {
      if (!cachedBgGrad) {
        cachedBgGrad = ctx.createLinearGradient(0, 0, 0, H);
        cachedBgGrad.addColorStop(0, "#0d2a24");
        cachedBgGrad.addColorStop(1, "#1a4d3e");
      }
      return cachedBgGrad;
    };

    const getOvGrad = () => {
      if (!cachedOvGrad) {
        cachedOvGrad = ctx.createLinearGradient(0, 0, 0, H);
        cachedOvGrad.addColorStop(0, "rgba(0,0,0,0.25)");
        cachedOvGrad.addColorStop(0.5, "rgba(0,0,0,0.05)");
        cachedOvGrad.addColorStop(1, "rgba(0,0,0,0.45)");
      }
      return cachedOvGrad;
    };

    const getVigGrad = () => {
      if (!cachedVigGrad) {
        cachedVigGrad = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.7);
        cachedVigGrad.addColorStop(0, "rgba(0,0,0,0)");
        cachedVigGrad.addColorStop(1, "rgba(0,0,0,0.20)");
      }
      return cachedVigGrad;
    };

    const drawFrame = (elapsed: number) => {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const t = Math.min(1, elapsed / duration);

      // Pick the active phrase, enforcing exact start/end window for Ayah bounds.
      let activePhraseIdx = -1;
      for (let i = 0; i < phraseRender.length; i++) {
        if (hasAyahBounds) {
          if (elapsed >= phraseRender[i].start - 0.01 && elapsed < phraseRender[i].end) {
            activePhraseIdx = i;
            break;
          }
        } else {
          if (phraseRender[i].start <= elapsed + 0.02) activePhraseIdx = i;
          else break;
        }
      }
      // If we'd jump past phrases that were never shown, force-show them first (only for non-Ayah bounds).
      if (!hasAyahBounds && activePhraseIdx > lastPhraseIdx + 1) {
        for (let skip = lastPhraseIdx + 1; skip < activePhraseIdx; skip++) {
          if (!shownPhrases.has(skip)) {
            activePhraseIdx = skip;
            break;
          }
        }
      }
      // Enforce minimum display time for current phrase (skipped for ayahBounds).
      if (
        MIN_PHRASE_DISPLAY > 0 &&
        lastPhraseIdx >= 0 &&
        activePhraseIdx > lastPhraseIdx &&
        currentPhraseShownSince >= 0
      ) {
        const displayedFor = elapsed - currentPhraseShownSince;
        if (displayedFor < MIN_PHRASE_DISPLAY) {
          activePhraseIdx = lastPhraseIdx;
        }
      }
      // Track phrase transitions.
      if (activePhraseIdx !== lastPhraseIdx) {
        currentPhraseShownSince = elapsed;
        lastPhraseIdx = activePhraseIdx;
      }
      if (activePhraseIdx >= 0) shownPhrases.add(activePhraseIdx);
      const activePhrase = activePhraseIdx >= 0 ? phraseRender[activePhraseIdx] : null;
      // Caption is done only when ALL phrases have been shown at least once
      // AND we've reached the end timing of the last phrase.
      const allPhrasesShown = phraseRender.length === 0 || shownPhrases.size >= phraseRender.length;
      const lastPhraseTimingDone =
        phraseRender.length === 0 ||
        (activePhraseIdx === phraseRender.length - 1 &&
          elapsed >= phraseRender[phraseRender.length - 1].end - 0.01);
      const captionDone = allPhrasesShown && lastPhraseTimingDone;

      // background — multi-scene dynamic video switching or single looping video
      let backgroundDrawn = false;
      let activeVid = bgVideo;
      if (multiBgScenes.length > 0) {
        const match = multiBgScenes.find((s) => elapsed >= s.start && elapsed < s.end);
        if (match?.video) {
          activeVid = match.video;
        }
      }

      if (activeVid) {
        const ready = activeVid.readyState >= 2 && !activeVid.seeking;
        // Pre-emptive loop: seek back before the video reaches its natural end.
        if (ready && Number.isFinite(activeVid.duration) && activeVid.duration > 0) {
          if (activeVid.currentTime >= activeVid.duration - 0.5) {
            saveBgSnapshot();
            activeVid.currentTime = 0.01;
            void activeVid.play().catch(() => undefined);
          }
        }
        if (ready) {
          try {
            if ((activeVid.paused || activeVid.ended) && !activeVid.seeking) {
              void activeVid.play().catch(() => undefined);
            }
            drawCover(
              ctx,
              activeVid,
              activeVid.videoWidth || 1080,
              activeVid.videoHeight || 1920,
              t,
              false,
            );
            backgroundDrawn = true;
            // Save a snapshot for fallback during future seeks.
            saveBgSnapshot();
          } catch (err) {
            console.warn("[render-video] background video frame skipped", err);
          }
        }
        // When the video element is seeking/buffering, draw the last known frame.
        if (!backgroundDrawn && bgSnapshot) {
          try {
            ctx.putImageData(bgSnapshot, 0, 0);
            backgroundDrawn = true;
          } catch {
            /* ignore */
          }
        }
      }
      if (!backgroundDrawn && bg) {
        drawCover(ctx, bg, bg.width, bg.height, t, true);
        backgroundDrawn = true;
      }
      if (!backgroundDrawn) {
        ctx.fillStyle = getBgGrad();
        ctx.fillRect(0, 0, W, H);
      }

      // overlay + vignette (lightened to keep stock videos vibrant and colorful)
      ctx.fillStyle = getOvGrad();
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = getVigGrad();
      ctx.fillRect(0, 0, W, H);

      // corner accents (skip for minimal)
      if (opts.style !== "minimal") {
        ctx.strokeStyle = "rgba(212,175,55,0.55)";
        ctx.lineWidth = 2 * scale;
        const m = 80 * scale,
          cl = 70 * scale;
        ctx.beginPath();
        ctx.moveTo(m, m + cl);
        ctx.lineTo(m, m);
        ctx.lineTo(m + cl, m);
        ctx.moveTo(W - m - cl, m);
        ctx.lineTo(W - m, m);
        ctx.lineTo(W - m, m + cl);
        ctx.moveTo(m, H - m - cl);
        ctx.lineTo(m, H - m);
        ctx.lineTo(m + cl, H - m);
        ctx.moveTo(W - m - cl, H - m);
        ctx.lineTo(W - m, H - m);
        ctx.lineTo(W - m, H - m - cl);
        ctx.stroke();
      }

      if (activePhrase) {
        const isFirstPhrase = activePhraseIdx === 0;
        const isLastPhrase = activePhraseIdx === phraseRender.length - 1;
        const sinceStart = elapsed - activePhrase.start;
        const tillEnd = activePhrase.end - elapsed;

        // Clean swap between phrases with C2-eased start/end fade-in and fade-out
        const alphaIn = isFirstPhrase ? smootherstep01(sinceStart / 0.16) : 1.0;
        const alphaOut = isLastPhrase ? smootherstep01(tillEnd / 0.16) : 1.0;
        const alpha = Math.min(alphaIn, alphaOut);
        const popScale = 1.0;

        // Big bold viral TikTok font (matching reference style)
        ctx.font = `800 ${activePhrase.fontSize}px 'Outfit', 'Inter', sans-serif`;
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";

        const blockH = activePhrase.lines.length * activePhrase.lineHeight;
        const isCenter =
          opts.subtitlePosition === "center" ||
          (opts.subtitlePosition as string) === "middle" ||
          opts.style === "centered" ||
          (opts.style as string) === "center";
        const rawAnchorY = getSubtitleAnchorY(sz, opts.style || opts.subtitlePosition);
        let baseY: number;
        let centerY: number;

        if (isCenter) {
          baseY = rawAnchorY - blockH / 2 + activePhrase.lineHeight * 0.75;
          centerY = rawAnchorY;
        } else {
          const maxAllowedBottomY =
            sz.BOTTOM_MAX_Y - Math.ceil(activePhrase.fontSize * 0.35 * 1.14);
          const targetBottomY = Math.min(rawAnchorY, maxAllowedBottomY);
          baseY = targetBottomY - (activePhrase.lines.length - 1) * activePhrase.lineHeight;
          const fontAscent = Math.ceil(activePhrase.fontSize * 0.85);
          const minTopY =
            sz.SAFE_TOP +
            Math.round(
              REFERENCE_PILL_STANDARDS.FONT_SIZE * scale +
                REFERENCE_PILL_STANDARDS.PAD_Y * 2 * scale +
                REFERENCE_PILL_STANDARDS.MIN_VERTICAL_GAP * scale,
            ) +
            fontAscent;
          baseY = Math.max(minTopY, baseY);
          centerY = baseY + blockH / 2 - activePhrase.lineHeight * 0.75;
        }

        ctx.save();
        ctx.translate(sz.CENTER_X, centerY);
        ctx.scale(popScale, popScale);
        ctx.translate(-sz.CENTER_X, -centerY);

        ctx.globalAlpha = alpha;
        ctx.textAlign = "center";
        ctx.lineJoin = "round";

        // Pro TikTok/Reels caption styling: crisp opaque black outline with deep subtle drop shadow
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = Math.max(8.5, activePhrase.fontSize * 0.12);
        ctx.shadowColor = "rgba(0, 0, 0, 0.90)";
        ctx.shadowBlur = Math.max(16, activePhrase.fontSize * 0.22);
        ctx.shadowOffsetY = Math.max(3, activePhrase.fontSize * 0.05);

        const themeColor =
          opts.tiktokTheme === "emerald"
            ? "#32CD32"
            : opts.tiktokTheme === "neon"
              ? "#00FFFF"
              : opts.tiktokTheme === "fire"
                ? "#FF6B00"
                : opts.tiktokTheme === "box"
                  ? "#FF3B30"
                  : opts.tiktokTheme === "classic"
                    ? "#FFFFFF"
                    : "#FFD700";

        let currentWordOffset = 0;
        for (let i = 0; i < activePhrase.lines.length; i++) {
          const lineWords = activePhrase.lines[i];
          const y = baseY + i * activePhrase.lineHeight;

          // Calculate horizontal starting position for centered line
          const totalLineWidth = lineWords.reduce((acc, w, idx) => {
            return (
              acc +
              ctx.measureText(w).width +
              (idx < lineWords.length - 1 ? ctx.measureText(" ").width : 0)
            );
          }, 0);
          let cursorX = sz.CENTER_X - totalLineWidth / 2;

          for (let wIdx = 0; wIdx < lineWords.length; wIdx++) {
            const wordStr = lineWords[wIdx].toUpperCase();
            const globalIdx = activePhrase.startWord + currentWordOffset + wIdx;
            const wTiming = wordTimes[globalIdx];
            const activeEnd =
              globalIdx + 1 < activePhrase.endWord && wordTimes[globalIdx + 1]
                ? Math.max(wTiming?.end ?? 0, wordTimes[globalIdx + 1].start)
                : (wTiming?.end ?? 0);
            // Smooth C2 attack/release envelope (0.06s attack, 0.08s release) eliminates 1-frame karaoke scale snap!
            const attackEnv = wTiming ? smootherstep01((elapsed - wTiming.start) / 0.06) : 0;
            const releaseEnv = wTiming ? smootherstep01((activeEnd + 0.08 - elapsed) / 0.08) : 0;
            const wordEmphasis = wTiming ? Math.min(attackEnv, releaseEnv) : 0;
            const isActive = Boolean(wTiming && elapsed >= wTiming.start && elapsed < activeEnd + 0.02);
            const isKeyword = !hasBgSegments && HIGHLIGHT_KEYWORDS.test(wordStr);

            const wordWidth = ctx.measureText(wordStr).width;
            const centerX = cursorX + wordWidth / 2;

            ctx.save();
            if (wordEmphasis > 0.005) {
              const wordScale = 1.0 + 0.10 * wordEmphasis;
              ctx.translate(centerX, y);
              ctx.scale(wordScale, wordScale);
              ctx.translate(-centerX, -y);
            }
            if (isActive) {
              ctx.fillStyle = themeColor;
              ctx.shadowColor = themeColor;
              ctx.shadowBlur = Math.max(16, activePhrase.fontSize * (0.22 + 0.08 * wordEmphasis));
            } else if (isKeyword) {
              ctx.fillStyle = themeColor;
            } else {
              ctx.fillStyle = "#FFFFFF";
            }

            ctx.textAlign = "center";
            ctx.strokeText(wordStr, centerX, y);
            ctx.fillText(wordStr, centerX, y);
            ctx.restore();

            cursorX += wordWidth + ctx.measureText(" ").width;
          }
          currentWordOffset += lineWords.length;
        }
        ctx.restore();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
      }
      const rawTop = (opts.topic || opts.reference || "").trim();
      let pillText = rawTop;
      if (pillText.includes("] ")) {
        const after = pillText.split("] ").slice(1).join("] ").trim();
        if (after) pillText = after;
      } else if (pillText.includes("]")) {
        const after = pillText.split("]").slice(1).join("]").replace(/^[:\-–—\s]+/, "").trim();
        if (after) pillText = after;
      } else if (pillText.includes("•")) {
        const parts = pillText.split("•").map((p) => p.trim()).filter(Boolean);
        const nonCitation = parts.find((p) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p));
        if (nonCitation) pillText = nonCitation;
      } else if (/\s+[-–—]\s+/.test(pillText)) {
        const parts = pillText.split(/\s+[-–—]\s+/).map((p) => p.trim()).filter(Boolean);
        const nonCitation = parts.find((p) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p));
        if (nonCitation) pillText = nonCitation;
      }
      pillText = pillText.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
      if (pillText) {
        drawReferencePill(ctx, pillText, sz);
      }
      // Safari/iOS can stop emitting canvas frames during long recordings if the
      // canvas appears static around a background-video loop boundary. A tiny,
      // visually-imperceptible heartbeat pixel keeps the captured video track
      // active while subtitles/audio continue.
      ctx.save();
      ctx.globalAlpha = 0.012;
      ctx.fillStyle = Math.floor(elapsed * fps) % 2 ? "#000" : "#fff";
      ctx.fillRect(0, 0, 1, 1);
      ctx.restore();
      forceCanvasCommit();
      requestCanvasFrame();
      return { captionDone };
    };

    // Start the moving background before the recorder/audio, then draw a real
    // first frame. This prevents iOS from recording audio over a black/blank
    // video track at the beginning.
    if (multiBgScenes.length > 0) {
      for (const sc of multiBgScenes) {
        sc.video.play().catch(() => {});
      }
      await new Promise<void>((resolve) => {
        if (ios) setTimeout(resolve, 15);
        else requestAnimationFrame(() => resolve());
      });
    } else if (bgVideo) {
      try {
        await withTimeout(bgVideo.play(), 3_000, "Фоновото видео не стартира навреме");
      } catch {
        /* ignore */
      }
      await new Promise<void>((resolve) => {
        if (ios) setTimeout(resolve, 15);
        else requestAnimationFrame(() => resolve());
      });
    }
    drawFrame(0);

    // Pass a 1000ms timeslice to constantly flush the iOS hardware encoder.
    // Without a timeslice, the internal AVAssetWriter buffer fills up after
    // exactly 15 seconds at 720p, causing it to silently drop the video track
    // while the audio track continues.
    recorder.start(1000);

    await new Promise<void>((resolve) => {
      if (ios)
        setTimeout(() => {
          drawFrame(0);
          resolve();
        }, 15);
      else
        requestAnimationFrame(() => {
          drawFrame(0);
          resolve();
        });
    });

    const startedAt = performance.now();
    renderStartedAt = startedAt;
    const hasAudio = Boolean(audioCtx && audioSource);

    if (audioCtx && audioSource) {
      if (audioCtx.state === "suspended") {
        try {
          await withTimeout(audioCtx.resume(), 3_000, "Аудио системата не стартира навреме");
        } catch {
          /* ignore */
        }
      }
      audioStartCtxTime = audioCtx.currentTime;
      try {
        audioSource.start(0);
      } catch {
        /* ignore */
      }
    }

    await new Promise<void>((resolveDraw) => {
      let done = false;
      let lastAudioElapsed = 0;
      let lastAudioProgressWall = 0;
      let rafId: number | null = null;
      let lastFrameTime = 0;
      const frameInterval = 1000 / fps;
      const scheduleDraw = () => {
        if (ios) {
          rafId = window.setTimeout(draw, 15);
        } else {
          rafId = requestAnimationFrame(draw);
        }
      };
      const finish = () => {
        if (!done) {
          done = true;
          if (rafId !== null) {
            if (ios) window.clearTimeout(rafId);
            else cancelAnimationFrame(rafId);
          }
          clearTimeout(safety);
          resolveDraw();
        }
      };
      // Hard safety cap — only for broken browser encoders. Normal completion is
      // Failsafe timeout in case the MediaRecorder drops frames indefinitely
      const isHeadless = navigator.userAgent.includes("HeadlessChrome");
      const timeoutSeconds = isHeadless ? 600 : duration + 45; // Allow 10 minutes for server-side rendering
      const safety = setTimeout(() => {
        console.warn("[render-video] safety timeout reached, finishing render");
        finish();
      }, timeoutSeconds * 1000);

      function draw() {
        if (done) return;
        const now = performance.now();
        lastFrameTime = now;

        // Wall clock drives the loop end (reliable). Audio clock drives text
        // reveal sync when it's actually advancing; otherwise fall back to
        // wall clock so a stuck AudioContext can't hang the render.
        const wall = (now - startedAt) / 1000;
        // --- Audio elapsed calculation ---
        const audioElapsed = audioCtx ? Math.max(0, audioCtx.currentTime - audioStartCtxTime) : 0;
        if (!audioCtx || audioElapsed > lastAudioElapsed + 0.015) {
          lastAudioElapsed = audioElapsed;
          lastAudioProgressWall = wall;
        }
        const audioClockStale = hasAudio && wall > 1.25 && wall - lastAudioProgressWall > 1.25;

        // When ayahBounds are present, subtitles must be precisely locked to the
        // actual audio playback position — never race ahead via wall clock.
        // The wall clock can run faster than audio decode on some devices, causing
        // subtitles to jump to the next ayah while the reciter is still on the previous one.
        let elapsed: number;
        if (
          opts.ayahBounds &&
          opts.ayahBounds.length > 0 &&
          hasAudio &&
          audioElapsed > 0.05 &&
          !audioClockStale
        ) {
          // Use audio clock exclusively — it's locked to real playback
          elapsed = Math.min(duration, audioElapsed);
        } else {
          const clockElapsed = hasAudio && !audioClockStale ? audioElapsed : wall;
          // Use audio clock as the sole authority for subtitle timing from t=0.000s.
          // Never let wall clock race ahead of audio — that causes subtitles to
          // appear before the speaker actually pronounces the word.
          elapsed = Math.min(duration, clockElapsed);
        }
        const { captionDone } = drawFrame(elapsed);

        // --- Audio completion detection ---
        // We manually poll audioCtx.currentTime against the REAL audio duration (not the silence padding)
        if (audioDest && audioEndedAtWall === null && audioCtx && audioBufDuration > 0) {
          const ctxElapsed = audioCtx.currentTime - audioStartCtxTime;
          if (ctxElapsed >= audioBufDuration - 0.05) {
            audioEndedAtWall = wall;
            console.log(`[render-video] real audio ended at wall=${wall.toFixed(2)}s`);
          }
        }

        const wallDone = wall >= duration + 0.4;
        const audioTailDone = hasAudio && audioEndedAtWall !== null && wall >= audioEndedAtWall;
        const audioFallbackDone = hasAudio && audioElapsed >= duration - 0.05;
        const silentVideoDone = !hasAudio && wall >= duration;
        const playbackDone = Boolean(
          wallDone || audioTailDone || audioFallbackDone || silentVideoDone,
        );

        if (!playbackDone) {
          scheduleDraw();
        } else {
          console.log(
            `[render-video] FINISH: wall=${wall.toFixed(2)}s duration=${duration.toFixed(2)}s`,
          );
          finish();
        }
      }
      draw();
    });

    const blob = await new Promise<Blob>((resolve, reject) => {
      let resolved = false;
      let stopRequested = false;
      let keepPainting = true;
      let finalPaintTimer: number | null = null;
      const finalize = () => {
        if (resolved) return;
        resolved = true;
        keepPainting = false;
        if (finalPaintTimer !== null) window.clearTimeout(finalPaintTimer);
        window.clearTimeout(fallbackTimer);
        if (!chunks.length) {
          reject(new Error("Браузърът не върна видео данни. Опитай пак след refresh."));
          return;
        }
        resolve(new Blob(chunks, { type: recordedMimeType }));
      };

      const paintFinalFrame = () => {
        if (!keepPainting) return;
        const wall = (performance.now() - startedAt) / 1000;
        drawFrame(wall);
        finalPaintTimer = window.setTimeout(paintFinalFrame, Math.round(1000 / fps));
      };
      paintFinalFrame();

      recorder.onstop = finalize;
      recorder.onerror = (e) => {
        console.error("[render-video] recorder error", e);
        finalize();
      };
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
        // Some iOS builds emit the final MP4 data but never dispatch `stop`.
        // Give the native muxer a short beat, then finalize the complete chunk.
        if (ios && stopRequested && e.data.size) window.setTimeout(finalize, 600);
      };

      const fallbackTimer = window.setTimeout(
        () => {
          if (chunks.length) finalize();
          else
            reject(
              new Error(
                "iPhone/Safari не финализира видеото поради недостиг на памет. Моля, превключи на 'Сървърно рендиране (Фонов режим)'.",
              ),
            );
        },
        ios ? 20_000 : 5_000,
      );

      window.setTimeout(
        () => {
          stopRequested = true;
          try {
            // Important: do NOT call requestData() before stop for Safari MP4.
            // It can create a partial fMP4 chunk before the final moov atom, and
            // concatenating that chunk makes a file that iPhone says cannot play.
            if (!ios && !recordedMimeType.includes("mp4")) {
              try {
                recorder.requestData();
              } catch {
                /* ignore */
              }
            }
            if (recorder.state !== "inactive") recorder.stop();
            else finalize();
          } catch (e) {
            console.error("[render-video] recorder stop failed", e);
            finalize();
          }
        },
        ios ? 3500 : 350,
      );
    });
    if (blob.size < 1024) {
      throw new Error(
        "Видеото не се записа правилно в браузъра. Моля, превключи на 'Сървърно рендиране (Фонов режим)' за 100% гарантиран резултат.",
      );
    }
    if (ios && !recordedMimeType.includes("mp4")) {
      throw new Error(
        "iPhone получи неподдържан формат от браузъра. Превключи на 'Сървърно рендиране (Фонов режим)'.",
      );
    }
    return { blob, mimeType: recordedMimeType };
  } finally {
    if (audioSource && audioEndedAtWall === null) {
      try {
        audioSource.stop();
      } catch {
        /* ignore */
      }
    }
    if (multiBgScenes.length > 0) {
      for (const sc of multiBgScenes) {
        sc.video.onpause = null;
        sc.video.onended = null;
        sc.video.pause();
        sc.video.src = "";
      }
    } else if (bgVideo) {
      bgVideo.onpause = null;
      bgVideo.onended = null;
      bgVideo.pause();
      bgVideo.src = "";
    }
    if (videoStream) {
      videoStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          /* ignore */
        }
      });
    }
    if (audioCtx) await audioCtx.close().catch(() => undefined);
    detachCanvas();
  }
}
