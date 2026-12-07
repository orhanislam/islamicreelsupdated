import { createNoise2D } from "simplex-noise";
import type { TikTokOklchWorldPalette } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 8.1 — OPTIMIZED 5-PASS FILM FINISH STAGE
 *
 * Keeps full-frame post-FX well within CPU budget while preserving theatrical animated-film polish:
 *   1. Two-step Downscaled Highlight Bloom (`1080x1920 -> 270x480 -> 135x240 -> blur(4px) -> 540x960 -> screen @ 0.28` across stage `[180..1620]`)
 *   2–5. Shot-cached `1080x1920` combined `source-over` Film Overlay (`0..3` at 24fps):
 *        - Painterly Simplex FBM weave
 *        - Warm-highlight / deep-shadow split-tone glaze
 *        - Optical vignette (`420 -> 1250`)
 *        - Balanced 256x256 film grain pattern
 */

const W = 1080;
const H = 1920;

let sharedBloom135A: any = null;
let sharedBloom135B: any = null;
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

function getGrainTiles(createOffscreenCanvas: (w: number, h: number) => any): any[] {
  if (sharedGrainTiles) return sharedGrainTiles;
  sharedGrainTiles = [];
  for (let t = 0; t < 4; t++) {
    const tile = createOffscreenCanvas(256, 256);
    const tCtx = tile.getContext("2d");
    const img = tCtx.createImageData(256, 256);
    const data = img.data;
    const prng = makePrng(0x51a7001 + t * 7919);
    for (let i = 0; i < data.length; i += 4) {
      // Translucent zero-mean grain speckles for fast single `source-over` bake
      const n = prng() - prng(); // [-1..1] triangular
      const darkOrLight = n >= 0 ? 255 : 0;
      const a = Math.min(24, Math.round(Math.abs(n) * 20));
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
      const n1 = noise2d(x * 0.022, y * 0.036);
      const n2 = noise2d(x * 0.068 + 13.7, y * 0.095 - 5.3) * 0.5;
      const n3 = noise2d(x * 0.17 - 4.1, y * 0.21 + 9.2) * 0.25;
      const fbm = (n1 + n2 + n3) / 1.75; // ~ [-1..1]
      const idx = (y * 270 + x) * 4;
      // Warm highlight strokes vs cool brush valley glaze via alpha-weighted wash
      if (fbm >= 0) {
        data[idx] = 250;
        data[idx + 1] = 236;
        data[idx + 2] = 205;
        data[idx + 3] = Math.min(26, Math.round(fbm * 24));
      } else {
        data[idx] = 10;
        data[idx + 1] = 16;
        data[idx + 2] = 30;
        data[idx + 3] = Math.min(28, Math.round(-fbm * 26));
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
): any[] {
  const keyStr = `${shotKey}|${palette?.specularHighlight || ""}|${palette?.vignetteDark || ""}`;
  if (sharedBakedOverlays && cachedFinishShotKey === keyStr) {
    return sharedBakedOverlays;
  }
  cachedFinishShotKey = keyStr;

  if (!sharedBakedOverlays) {
    sharedBakedOverlays = Array.from({ length: 4 }, () => createOffscreenCanvas(W, H));
  }

  const seedNum =
    typeof shotKey === "number"
      ? Math.abs(Math.floor(shotKey)) + 17
      : Array.from(String(shotKey)).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const painterly = getPainterlyCanvas(seedNum, createOffscreenCanvas);
  const grains = getGrainTiles(createOffscreenCanvas);

  // Build static Painterly + Split-Tone + Vignette onto overlay 0, then fan out to 1..3 + bake each grain tile
  const baseOv = sharedBakedOverlays[0];
  const baseCtx = baseOv.getContext("2d");
  baseCtx.clearRect(0, 0, W, H);

  // Pass 2: Painterly FBM gouache weave
  baseCtx.drawImage(painterly, 0, 0, W, H);

  // Pass 3: Split-tone glaze (warm sky lift + cool shadow anchor)
  const splitGrad = baseCtx.createLinearGradient(0, 0, 0, H);
  splitGrad.addColorStop(0, "rgba(252, 230, 184, 0.05)");
  splitGrad.addColorStop(0.48, "rgba(128, 128, 128, 0)");
  splitGrad.addColorStop(1, "rgba(11, 22, 40, 0.11)");
  baseCtx.fillStyle = splitGrad;
  baseCtx.fillRect(0, 0, W, H);

  // Pass 4: Optical cinema vignette (420 -> 1250)
  const vig = baseCtx.createRadialGradient(W * 0.5, H * 0.46, 420, W * 0.5, H * 0.46, 1250);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(0.68, "rgba(4, 6, 12, 0.08)");
  vig.addColorStop(1, "rgba(2, 4, 9, 0.42)");
  baseCtx.fillStyle = vig;
  baseCtx.fillRect(0, 0, W, H);

  // Copy base glaze to slots 1..3 first, then stamp each deterministic grain tile across all 4
  for (let t = 1; t < 4; t++) {
    const oCtx = sharedBakedOverlays[t].getContext("2d");
    oCtx.clearRect(0, 0, W, H);
    oCtx.drawImage(baseOv, 0, 0);
  }
  for (let t = 0; t < 4; t++) {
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
  },
): void {
  const { frameCanvas, tSec, shotKey, createOffscreenCanvas, palette } = opts;
  if (!frameCanvas || !createOffscreenCanvas) return;

  if (!sharedBloom135A) sharedBloom135A = createOffscreenCanvas(135, 240);
  if (!sharedBloom135B) sharedBloom135B = createOffscreenCanvas(135, 240);
  if (!sharedBloom540) sharedBloom540 = createOffscreenCanvas(540, 960);

  // 1. Fast Direct Bloom (`1080x1920 -> 135x240 -> blur(3.5px) -> 540x960 -> imageSmoothing=false screen [180..1620]`)
  const b135ACtx = sharedBloom135A.getContext("2d");
  b135ACtx.filter = "none";
  b135ACtx.clearRect(0, 0, 135, 240);
  b135ACtx.drawImage(frameCanvas, 0, 0, 135, 240);

  const b135BCtx = sharedBloom135B.getContext("2d");
  b135BCtx.clearRect(0, 0, 135, 240);
  b135BCtx.filter = "blur(3.5px)";
  b135BCtx.drawImage(sharedBloom135A, 0, 0, 135, 240);
  b135BCtx.filter = "none";

  const b540Ctx = sharedBloom540.getContext("2d");
  b540Ctx.filter = "none";
  b540Ctx.clearRect(0, 0, 540, 960);
  b540Ctx.drawImage(sharedBloom135B, 0, 0, 540, 960);

  ctx.save();
  ctx.filter = "none";
  // Full-frame, smoothed bloom: the former 180..1620 band left visible horizontal seams on
  // smooth painted skies (Kids-Cinema plates) and blocky edges with smoothing disabled.
  ctx.imageSmoothingEnabled = true;
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.28;
  ctx.drawImage(sharedBloom540, 0, 0, 540, 960, 0, 0, W, H);
  ctx.restore();

  // Passes 2-5 combined in ONE fast cached 1080x1920 source-over overlay (selected at 24fps)
  const overlays = getOrBuildBakedFinishOverlays(shotKey, palette, createOffscreenCanvas);
  const grainIdx = Math.abs(Math.floor(tSec * 24)) % overlays.length;
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(overlays[grainIdx], 0, 0);
  ctx.restore();
}
