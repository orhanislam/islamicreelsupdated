import * as culori from "culori";
import { createNoise2D } from "simplex-noise";
import type { TikTokOklchWorldPalette } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 8.2 — OPTIMIZED 5-PASS FILM FINISH STAGE
 *
 * Keeps full-frame post-FX well within CPU budget while preserving theatrical animated-film polish:
 *   1. Dual-Radius Highlight Halation Bloom (`135x240` tight specular + wide warm halation -> `screen`)
 *   2–5. Shot-cached `1080x1920` combined `source-over` Film Overlay (`0..7` at 24fps):
 *        - Fine-grain Simplex FBM micro-weave (zero blotchy camo patches on obsidian/midnight darks)
 *        - Palette-aware warm-highlight / deep-shadow split-tone glaze
 *        - Palette-anchored optical cinema vignette (`440 -> 1280`)
 *        - Balanced 256x256 triangular film grain pattern
 */

const W = 1080;
const H = 1920;

let sharedBloom135A: any = null;
let sharedBloom135B: any = null;
let sharedBloom135Wide: any = null;
let sharedBloom540: any = null;
let sharedPainterly270: any = null;
let sharedGrainTiles: any[] | null = null;
let sharedBakedOverlays: any[] | null = null;
let cachedFinishShotKey: string | null = null;

function makePrng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GRAIN_TILE_COUNT = 8;

function smootherstep01(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function hexToRgba(hex: string | undefined, alpha: number, fallbackRgb: [number, number, number]): string {
  const a = Math.max(0, Math.min(1, alpha));
  if (hex) {
    try {
      const c = culori.rgb(hex);
      if (c && Number.isFinite(c.r) && Number.isFinite(c.g) && Number.isFinite(c.b)) {
        const r = Math.round(Math.max(0, Math.min(1, c.r)) * 255);
        const g = Math.round(Math.max(0, Math.min(1, c.g)) * 255);
        const b = Math.round(Math.max(0, Math.min(1, c.b)) * 255);
        return `rgba(${r}, ${g}, ${b}, ${a.toFixed(4)})`;
      }
    } catch {
      // fall back to default RGB
    }
  }
  return `rgba(${fallbackRgb[0]}, ${fallbackRgb[1]}, ${fallbackRgb[2]}, ${a.toFixed(4)})`;
}

function getGrainTiles(createOffscreenCanvas: (w: number, h: number) => any): any[] {
  if (sharedGrainTiles) return sharedGrainTiles;
  sharedGrainTiles = [];
  for (let t = 0; t < GRAIN_TILE_COUNT; t++) {
    const tile = createOffscreenCanvas(256, 256);
    const tCtx = tile.getContext("2d");
    const img = tCtx.createImageData(256, 256);
    const data = img.data;
    const prng = makePrng(0x51a7001 + t * 7919);
    for (let i = 0; i < data.length; i += 4) {
      // Ultra-fine cinema grain (alpha ceiling <= 6/255 so crisp 1080p micro-detail is never veiled!)
      const n = prng() - prng(); // [-1..1] triangular
      const darkOrLight = n >= 0 ? 255 : 0;
      const a = Math.min(6, Math.round(Math.abs(n) * 6));
      data[i] = darkOrLight;
      data[i + 1] = darkOrLight;
      data[i + 2] = darkOrLight;
      data[i + 3] = a;
    }
    tCtx.putImageData(img, 0, 0);
    sharedGrainTiles.push(tile);
  }
  return sharedGrainTiles;
}

function getPainterlyCanvas(
  shotSeed: number,
  createOffscreenCanvas: (w: number, h: number) => any,
): any {
  if (!sharedPainterly270) {
    sharedPainterly270 = createOffscreenCanvas(270, 480);
  }
  const pCtx = sharedPainterly270.getContext("2d");
  const img = pCtx.createImageData(270, 480);
  const data = img.data;
  const noise2d = createNoise2D(makePrng(shotSeed || 17));

  for (let y = 0; y < 480; y++) {
    for (let x = 0; x < 270; x++) {
      // High-frequency fine painterly linen micro-weave (prevents low-frequency beige camo blotches on dark skies!)
      const n1 = noise2d(x * 0.095, y * 0.145);
      const n2 = noise2d(x * 0.21 + 13.7, y * 0.29 - 5.3) * 0.5;
      const n3 = noise2d(x * 0.44 - 4.1, y * 0.52 + 9.2) * 0.25;
      const fbm = (n1 + n2 + n3) / 1.75; // ~ [-1..1]
      const idx = (y * 270 + x) * 4;
      if (fbm >= 0) {
        data[idx] = 248;
        data[idx + 1] = 234;
        data[idx + 2] = 204;
        data[idx + 3] = Math.min(4, Math.round(fbm * 4.5));
      } else {
        data[idx] = 8;
        data[idx + 1] = 13;
        data[idx + 2] = 24;
        data[idx + 3] = Math.min(6, Math.round(-fbm * 6.5));
      }
    }
  }
  pCtx.putImageData(img, 0, 0);
  return sharedPainterly270;
}

function getOrBuildBakedFinishOverlays(
  shotKey: string | number,
  palette: TikTokOklchWorldPalette | undefined,
  createOffscreenCanvas: (w: number, h: number) => any,
  native3DSharpMode = false,
): any[] {
  const keyStr = `${shotKey}|${native3DSharpMode ? "3dsharp" : "2d"}|${palette?.specularHighlight || ""}|${palette?.accentWarm || ""}|${palette?.vignetteDark || ""}`;
  if (sharedBakedOverlays && cachedFinishShotKey === keyStr) {
    return sharedBakedOverlays;
  }
  cachedFinishShotKey = keyStr;

  if (!sharedBakedOverlays || sharedBakedOverlays.length !== GRAIN_TILE_COUNT) {
    sharedBakedOverlays = Array.from({ length: GRAIN_TILE_COUNT }, () => createOffscreenCanvas(W, H));
  }

  const seedNum =
    typeof shotKey === "number"
      ? Math.abs(Math.floor(shotKey)) + 17
      : Array.from(String(shotKey)).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const grains = getGrainTiles(createOffscreenCanvas);

  // Build static Split-Tone + Vignette (+ ultra-subtle fine linen weave for 2D illustrated worlds)
  const baseOv = sharedBakedOverlays[0];
  const baseCtx = baseOv.getContext("2d");
  baseCtx.clearRect(0, 0, W, H);

  if (!native3DSharpMode) {
    const painterly = getPainterlyCanvas(seedNum, createOffscreenCanvas);
    baseCtx.drawImage(painterly, 0, 0, W, H);
  }

  // Pass 3: Palette-aware split-tone glaze (warm highlight sky lift + cool/palette shadow anchor)
  const warmHex = palette?.specularHighlight || palette?.accentWarm;
  const darkHex = palette?.vignetteDark;
  const splitGrad = baseCtx.createLinearGradient(0, 0, 0, H);
  splitGrad.addColorStop(0, hexToRgba(warmHex, 0.032, [252, 230, 184]));
  splitGrad.addColorStop(0.46, "rgba(128, 128, 128, 0)");
  splitGrad.addColorStop(1, hexToRgba(darkHex, 0.10, [10, 18, 34]));
  baseCtx.fillStyle = splitGrad;
  baseCtx.fillRect(0, 0, W, H);

  // Pass 4: Optical cinema vignette (440 -> 1280) anchored to shot's palette shadow tone
  const vig = baseCtx.createRadialGradient(W * 0.5, H * 0.46, 440, W * 0.5, H * 0.46, 1280);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(0.68, hexToRgba(darkHex, 0.06, [4, 6, 12]));
  vig.addColorStop(1, hexToRgba(darkHex, 0.38, [2, 4, 9]));
  baseCtx.fillStyle = vig;
  baseCtx.fillRect(0, 0, W, H);

  // Copy base glaze to slots 1..N-1 first, then stamp each subtle deterministic grain tile across all 8
  for (let t = 1; t < GRAIN_TILE_COUNT; t++) {
    const oCtx = sharedBakedOverlays[t].getContext("2d");
    oCtx.clearRect(0, 0, W, H);
    oCtx.drawImage(baseOv, 0, 0);
  }
  for (let t = 0; t < GRAIN_TILE_COUNT; t++) {
    const oCtx = sharedBakedOverlays[t].getContext("2d");
    const pat = oCtx.createPattern(grains[t], "repeat");
    if (pat) {
      oCtx.fillStyle = pat;
      oCtx.fillRect(0, 0, W, H);
    }
  }

  return sharedBakedOverlays;
}

export function applyCinemaFilmFinish(
  ctx: any,
  opts: {
    frameCanvas: any;
    tSec: number;
    shotKey: string | number;
    createOffscreenCanvas: (w: number, h: number) => any;
    palette?: TikTokOklchWorldPalette;
    native3DSharpMode?: boolean;
  },
): void {
  const { frameCanvas, tSec, shotKey, createOffscreenCanvas, palette, native3DSharpMode = false } = opts;
  if (!frameCanvas || !createOffscreenCanvas) return;

  if (!sharedBloom135A) sharedBloom135A = createOffscreenCanvas(135, 240);
  if (!sharedBloom135B) sharedBloom135B = createOffscreenCanvas(135, 240);
  if (!sharedBloom135Wide) sharedBloom135Wide = createOffscreenCanvas(135, 240);
  if (!sharedBloom540) sharedBloom540 = createOffscreenCanvas(540, 960);

  // 1. DUAL-RADIUS HIGHLIGHT-ONLY OPTICAL HALATION BLOOM:
  //    Soft-knee threshold strictly bright lantern/sun/flame highlights (luma > 218) BEFORE blurring,
  //    keeping RGB unpremultiplied in ImageData so colors stay luminous & saturated instead of darkened!
  const b135ACtx = sharedBloom135A.getContext("2d");
  b135ACtx.filter = "none";
  b135ACtx.clearRect(0, 0, 135, 240);
  b135ACtx.drawImage(frameCanvas, 0, 0, 135, 240);

  const rawImg = b135ACtx.getImageData(0, 0, 135, 240);
  const px = rawImg.data;
  const lumaThreshold = 218;
  const invSpan = 1 / (255 - lumaThreshold);
  let brightWeight = 0;
  for (let i = 0; i < px.length; i += 4) {
    const luma = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    if (luma <= lumaThreshold) {
      px[i] = 0;
      px[i + 1] = 0;
      px[i + 2] = 0;
      px[i + 3] = 0;
    } else {
      const rawK = Math.min(1, (luma - lumaThreshold) * invSpan);
      const k = rawK * rawK * rawK * (rawK * (rawK * 6 - 15) + 10);
      // Keep crisp unpremultiplied RGB with gentle warm-gold film halation lift, drive intensity cleanly via alpha
      px[i] = Math.min(255, Math.round(px[i] * 1.04));
      px[i + 1] = Math.min(255, Math.round(px[i + 1] * 0.99));
      px[i + 2] = Math.min(255, Math.round(px[i + 2] * 0.92));
      px[i + 3] = Math.round(255 * k);
      brightWeight += k;
    }
  }
  b135ACtx.putImageData(rawImg, 0, 0);

  // Continuous C2 bloom onset fade (eliminates binary brightCount pop across adjacent 60fps frames!)
  const bloomFade = smootherstep01((brightWeight - 4) / 16);
  if (bloomFade > 0.002) {
    // Tier A: Tight crisp specular bloom (blur 2.4px)
    const b135BCtx = sharedBloom135B.getContext("2d");
    b135BCtx.clearRect(0, 0, 135, 240);
    b135BCtx.filter = "blur(2.4px)";
    b135BCtx.drawImage(sharedBloom135A, 0, 0, 135, 240);
    b135BCtx.filter = "none";

    // Tier B: Wide soft Kodak-style optical halation veil (blur 6.2px)
    const b135WCtx = sharedBloom135Wide.getContext("2d");
    b135WCtx.clearRect(0, 0, 135, 240);
    b135WCtx.filter = "blur(6.2px)";
    b135WCtx.drawImage(sharedBloom135A, 0, 0, 135, 240);
    b135WCtx.filter = "none";

    const b540Ctx = sharedBloom540.getContext("2d");
    b540Ctx.filter = "none";
    b540Ctx.clearRect(0, 0, 540, 960);
    b540Ctx.globalCompositeOperation = "source-over";
    b540Ctx.globalAlpha = 0.72;
    b540Ctx.drawImage(sharedBloom135B, 0, 0, 540, 960);
    b540Ctx.globalCompositeOperation = "screen";
    b540Ctx.globalAlpha = 0.45;
    b540Ctx.drawImage(sharedBloom135Wide, 0, 0, 540, 960);
    b540Ctx.globalAlpha = 1;
    b540Ctx.globalCompositeOperation = "source-over";

    ctx.save();
    ctx.filter = "none";
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = (native3DSharpMode ? 0.16 : 0.23) * bloomFade;
    ctx.drawImage(sharedBloom540, 0, 0, 540, 960, 0, 0, W, H);
    ctx.restore();
  }

  // Passes 2-5 combined in ONE fast cached 1080x1920 source-over overlay (8-frame 24fps grain cycle)
  const overlays = getOrBuildBakedFinishOverlays(shotKey, palette, createOffscreenCanvas, native3DSharpMode);
  const grainIdx = Math.abs(Math.floor(tSec * 24)) % overlays.length;
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(overlays[grainIdx], 0, 0);
  ctx.restore();
}
