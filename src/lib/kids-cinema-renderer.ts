/**
 * KIDS-CINEMA FRAME RENDERER — animates multi-plane 2.5D parallax procedural & AI plates
 * at 60fps with real-time per-shot controls, 14 camera moves, 16 live atmosphere layers,
 * Sabr & SafiDeen volumetric beams, 9 transitions, and real-time color grading.
 *
 * STRICT HALAL: 100% people-free / animal-free backgrounds; optional back-view faceless
 * silhouette ONLY when `characterMode === "faceless_silhouettes"` and `!spec.symbolicOnly`.
 */
import type { Image, SKRSContext2D } from "@napi-rs/canvas";
import { mulberry32 } from "./noor-atmosphere-engine";
import { deriveDefaultAtmosphere } from "./kids-cinema-presets";
import { hexToRgba, mixHex } from "./kids-cinema-style-bible";
import { renderShaykh3DStoryLayer } from "./shaykh-3d-rig";
import type { TikTokOklchWorldPalette } from "./tiktok-islamic-cinema-director";
import {
  KIDS_PLATE_H,
  KIDS_PLATE_W,
  clampShotControls,
  type KidsCinemaAtmosphereKind,
  type KidsCinemaCameraMove,
  type KidsCinemaCharacterMode,
  type KidsCinemaForegroundKind,
  type KidsCinemaPalette,
  type KidsCinemaRenderAssets,
  type KidsCinemaShotControls,
  type KidsCinemaStyleMode,
  type KidsCinemaTimedShot,
} from "./kids-cinema-types";

const W = 1080;
const H = 1920;
const TRANSITION_SEC = 0.72;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  phase: number;
  rot: number;
}

interface DecodedLayerImage {
  depth: number;
  image: Image;
}

interface DecodedShot {
  timed: KidsCinemaTimedShot;
  image: Image;
  layerImages: DecodedLayerImage[];
  stars: Particle[];
  motes: Particle[];
  precip: Particle[];
  foliage: Particle[];
  shimmers: Particle[];
  grainPts: Array<{ x: number; y: number; light: boolean }>;
  beamX: number;
  worldPalette: TikTokOklchWorldPalette;
}

export interface DecodedKidsCinemaAssets {
  characterMode: KidsCinemaCharacterMode;
  styleMode?: KidsCinemaStyleMode;
  seed?: number;
  shots: DecodedShot[];
}

export function toWorldPalette(p: KidsCinemaPalette): TikTokOklchWorldPalette {
  return {
    skyZenith: p.skyTop,
    skyMid: p.skyMid,
    skyHorizon: p.horizon,
    celestialCore: mixHex(p.light, "#FFFFFF", 0.4),
    celestialGlow: p.light,
    farHorizon: p.far,
    midPlane: p.mid,
    nearArchitecture: p.near,
    groundTop: p.mid,
    groundBottom: p.near,
    specularHighlight: mixHex(p.light, "#FFFFFF", 0.5),
    accentPrimary: p.accent,
    accentWarm: p.light,
    hazeRgba: hexToRgba(p.horizon, 0.18),
    vignetteDark: mixHex(p.near, "#000000", 0.5),
  };
}

let sharedKidsGrainTiles: any[] | null = null;
let sharedKidsTransCanvas: any = null;

async function ensureKidsGrainTiles(): Promise<void> {
  if (sharedKidsGrainTiles && sharedKidsTransCanvas) return;
  try {
    const { createCanvas } = await import("@napi-rs/canvas");
    if (!sharedKidsTransCanvas) {
      sharedKidsTransCanvas = createCanvas(W, H);
    }
    if (!sharedKidsGrainTiles) {
      const tiles: any[] = [];
      for (let t = 0; t < 8; t++) {
        const tile = createCanvas(256, 256);
        const tCtx = tile.getContext("2d");
        const img = tCtx.createImageData(256, 256);
        const data = img.data;
        const prng = mulberry32((0x61d5001 + t * 7919) >>> 0);
        for (let i = 0; i < data.length; i += 4) {
          const n = prng() - prng(); // [-1..1] triangular 35mm grain
          const lum = n >= 0 ? 252 : 6;
          const a = Math.min(7, Math.round(Math.abs(n) * 7));
          data[i] = lum;
          data[i + 1] = lum;
          data[i + 2] = lum;
          data[i + 3] = a;
        }
        tCtx.putImageData(img, 0, 0);
        tiles.push(tile);
      }
      sharedKidsGrainTiles = tiles;
    }
  } catch {
    // Graceful fallback if canvas creation is unavailable
  }
}

export async function decodeKidsCinemaAssets(
  assets: KidsCinemaRenderAssets,
  loadImage: (src: Buffer) => Promise<Image>,
): Promise<DecodedKidsCinemaAssets | null> {
  const fs = await import("node:fs/promises");
  await ensureKidsGrainTiles();
  const shots: DecodedShot[] = [];
  for (const timed of assets.shots) {
    let image: Image;
    try {
      image = await loadImage(await fs.readFile(timed.plate.filePath));
    } catch (e) {
      console.warn(
        `[kids-cinema] Could not decode plate for shot ${timed.spec.shotIndex}:`,
        (e as Error)?.message,
      );
      continue;
    }

    const layerImages: DecodedLayerImage[] = [];
    if (Array.isArray(timed.plate.layers) && timed.plate.layers.length > 0) {
      for (const layer of timed.plate.layers) {
        try {
          const buf = await fs.readFile(layer.filePath);
          const lImg = await loadImage(buf);
          layerImages.push({
            depth: Number.isFinite(layer.depth) ? layer.depth : 0.5,
            image: lImg,
          });
        } catch {
          layerImages.length = 0;
          break;
        }
      }
      layerImages.sort((a, b) => a.depth - b.depth);
    }

    const rand = mulberry32(
      (assets.plan.seed ^ Math.imul(timed.spec.shotIndex + 7, 0x85ebca6b)) >>> 0,
    );
    const spec = timed.spec;
    const layout = timed.plate.layout;

    // Stars pool (plate space)
    const stars: Particle[] = [];
    const skyMax = Math.max(0.22, layout.skyBottom01 || 0.36);
    for (let i = 0; i < 110; i++) {
      const x = rand() * KIDS_PLATE_W;
      const y = Math.pow(rand(), 1.3) * skyMax * KIDS_PLATE_H * 0.92;
      if (layout.moon) {
        const dx = x / KIDS_PLATE_W - layout.moon.x01;
        const dy = y / KIDS_PLATE_H - layout.moon.y01;
        if (Math.hypot(dx, dy * 1.78) < layout.moon.r01 * 2.3) continue;
      }
      stars.push({
        x,
        y,
        vx: 0,
        vy: 0,
        r: 0.8 + rand() * 1.9,
        a: 0.4 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
        rot: 0,
      });
    }

    // Glow / dust motes pool (screen space)
    const motes: Particle[] = [];
    for (let i = 0; i < 64; i++) {
      motes.push({
        x: rand() * W,
        y: rand() * H,
        vx: (rand() - 0.5) * 18,
        vy: -8 - rand() * 18,
        r: 1.2 + rand() * 3.1,
        a: 0.25 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
        rot: rand() * Math.PI * 2,
      });
    }

    // Rain / snow pool (screen space)
    const precip: Particle[] = [];
    for (let i = 0; i < 160; i++) {
      precip.push({
        x: rand() * W,
        y: rand() * H,
        vx: -55 - rand() * 45,
        vy: 1250 + rand() * 520,
        r: 1.3 + rand() * 2.2,
        a: 0.25 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
        rot: rand() * Math.PI * 2,
      });
    }

    // Leaves / petals pool (screen space)
    const foliage: Particle[] = [];
    for (let i = 0; i < 42; i++) {
      foliage.push({
        x: rand() * W,
        y: rand() * H,
        vx: 22 + rand() * 34,
        vy: 55 + rand() * 65,
        r: 5 + rand() * 7,
        a: 0.45 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
        rot: rand() * Math.PI * 2,
      });
    }

    // Water shimmer glints (plate space below horizon)
    const shimmers: Particle[] = [];
    const hyPx = (layout.horizonY01 || 0.62) * KIDS_PLATE_H;
    for (let i = 0; i < 44; i++) {
      shimmers.push({
        x: rand() * KIDS_PLATE_W,
        y: hyPx + 24 + Math.pow(rand(), 1.35) * (KIDS_PLATE_H - hyPx - 80),
        vx: 0,
        vy: 0,
        r: 16 + rand() * 46,
        a: 0.22 + rand() * 0.5,
        phase: rand() * Math.PI * 2,
        rot: 0,
      });
    }

    // Deterministic film grain coordinates
    const grainPts: Array<{ x: number; y: number; light: boolean }> = [];
    for (let i = 0; i < 420; i++) {
      grainPts.push({
        x: rand() * W,
        y: rand() * H,
        light: i % 2 === 0,
      });
    }

    shots.push({
      timed,
      image,
      layerImages,
      stars,
      motes,
      precip,
      foliage,
      shimmers,
      grainPts,
      beamX: 0.42 + rand() * 0.16,
      worldPalette: toWorldPalette(spec.palette),
    });
  }
  if (!shots.length) return null;
  return {
    characterMode: assets.plan.characterMode,
    styleMode: assets.plan.styleMode,
    seed: assets.plan.seed,
    shots,
  };
}

/** C2-continuous quintic smootherstep (zero acceleration/jerk discontinuity at t=0, 0.5, 1). */
const easeInOut = (t: number) => {
  const c = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return c * c * c * (c * (c * 6 - 15) + 10);
};
const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);

/**
 * Computes the overscan-safe camera & 2.5D parallax transform for all 14 `KidsCinemaCameraMove`s.
 */
export function cameraTransform(
  move: KidsCinemaCameraMove,
  p: number,
  tSec: number,
  controls?: Partial<KidsCinemaShotControls>,
): {
  x: number;
  y: number;
  k: number;
  dx: number;
  dy: number;
  parallaxX: number;
  parallaxY: number;
  rotRad: number;
} {
  const ctrl = clampShotControls(controls);
  const safeT = Number.isFinite(tSec) ? tSec : 0;
  const speedP = clamp01(p * ctrl.cameraSpeed);
  const e = easeInOut(speedP);
  const amp = ctrl.cameraIntensity;
  const overX = (KIDS_PLATE_W - W) / 2; // 54
  const overY = (KIDS_PLATE_H - H) / 2; // 96

  // Focus bias (-0.5..0.5) steers zoom & parallax anchor toward (focusX01, focusY01)
  const fxBias = (0.5 - ctrl.focusX01) * overX * 1.1;
  const fyBias = (0.5 - ctrl.focusY01) * overY * 0.9;

  // Subtle organic cinema-rig handheld breath so fast cameraSpeed shots never dead-freeze at speedP=1
  const breatheK = 0.0026 * Math.max(0.35, amp) * Math.sin(safeT * 0.52);
  const breatheX = Math.sin(safeT * 0.41 + 0.5) * 2.8 * Math.max(0.35, amp);
  const breatheY = Math.cos(safeT * 0.35 + 0.2) * 2.2 * Math.max(0.35, amp);

  let k = 1.03;
  let dx = 0;
  let dy = 0;
  let parallaxX = Math.cos(safeT * 0.55 + 0.6) * 26 + fxBias * 0.45;
  let parallaxY = Math.sin(safeT * 0.42 + 0.3) * 18 + fyBias * 0.35;
  let rotRad = 0;

  switch (move) {
    case "push_in":
      k = 1.01 + 0.085 * amp * e + breatheK;
      dx = fxBias * e + breatheX;
      dy = fyBias * e + breatheY;
      parallaxX += (0.35 + e * 0.85) * 42 * Math.max(0.35, amp);
      parallaxY += (0.25 + e * 0.65) * 28 * Math.max(0.35, amp);
      break;
    case "pull_out":
      k = 1.01 + 0.085 * amp * (1 - e) + breatheK;
      dx = fxBias * (1 - e) + breatheX;
      dy = fyBias * (1 - e) + breatheY;
      parallaxX += (1.1 - e * 0.75) * 42 * Math.max(0.35, amp);
      parallaxY -= (0.9 - e * 0.6) * 26 * Math.max(0.35, amp);
      break;
    case "pan_left":
      k = 1.035 + breatheK;
      dx = overX * 0.85 * amp * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = dx * 1.45 + 34;
      break;
    case "pan_right":
      k = 1.035 + breatheK;
      dx = -overX * 0.85 * amp * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = dx * 1.45 - 34;
      break;
    case "tilt_down_reveal":
      k = 1.04 + breatheK;
      dx = breatheX;
      dy = overY * 0.88 * amp * (1 - 2 * e) + breatheY * 0.5;
      parallaxY = dy * 1.25 + 30;
      break;
    case "tilt_up":
      k = 1.04 + breatheK;
      dx = breatheX;
      dy = -overY * 0.88 * amp * (1 - 2 * e) + breatheY * 0.5;
      parallaxY = dy * 1.25 - 30;
      break;
    case "dolly_parallax_left":
      k = 1.055 + breatheK;
      dx = overX * 0.95 * amp * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = dx * 2.1 + 52;
      break;
    case "dolly_parallax_right":
      k = 1.055 + breatheK;
      dx = -overX * 0.95 * amp * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = dx * 2.1 - 52;
      break;
    case "crane_up_reveal":
      k = 1.06 - 0.03 * Math.min(1, amp) * e + breatheK;
      dy = -overY * 0.85 * amp * (1 - 2 * e) + breatheY * 0.5;
      dx = Math.sin(e * Math.PI) * 16 * amp + breatheX * 0.5;
      parallaxY = dy * 1.5 - 36;
      parallaxX += 28;
      break;
    case "crane_down_settle":
      k = 1.025 + 0.045 * amp * e + breatheK;
      dy = overY * 0.85 * amp * (1 - 2 * e) + breatheY * 0.5;
      dx = breatheX * 0.6;
      parallaxY = dy * 1.5 + 36;
      parallaxX -= 28;
      break;
    case "orbit_drift": {
      const ang = (e * Math.PI * 0.85 + safeT * 0.22) * Math.max(0.35, ctrl.cameraSpeed);
      k = 1.055 + breatheK;
      dx = Math.cos(ang) * overX * 0.72 * amp + fxBias * 0.35;
      dy = Math.sin(ang) * overY * 0.45 * amp + fyBias * 0.35;
      parallaxX = Math.cos(ang) * 64 * Math.max(0.4, amp);
      parallaxY = Math.sin(ang) * 38 * Math.max(0.4, amp);
      break;
    }
    case "rack_focus_pull":
      k = 1.025 + 0.065 * amp * e + breatheK;
      dx = fxBias * (0.4 + 0.6 * e) + breatheX;
      dy = fyBias * (0.4 + 0.6 * e) + breatheY;
      parallaxX += (e - 0.25) * 54 * Math.max(0.4, amp);
      parallaxY += (0.5 - e) * 32 * Math.max(0.4, amp);
      break;
    case "dutch_drift_soft":
      k = 1.072 + breatheK;
      rotRad = Math.sin(safeT * 0.55 * ctrl.cameraSpeed + 0.4) * 0.018 * amp;
      dx = Math.sin(safeT * 0.4 * ctrl.cameraSpeed) * 24 * amp;
      dy = Math.cos(safeT * 0.35 * ctrl.cameraSpeed) * 22 * amp;
      parallaxX = 44 * Math.cos(safeT * 0.5 + 0.3);
      break;
    case "static_breathe":
    default:
      k = 1.025 + 0.016 * amp * Math.sin(safeT * 0.55 * ctrl.cameraSpeed);
      dx = Math.sin(safeT * 0.32 * ctrl.cameraSpeed) * 10 * amp + fxBias * 0.25;
      dy = Math.cos(safeT * 0.38 * ctrl.cameraSpeed) * 8 * amp + fyBias * 0.25;
      parallaxX = 36 * Math.cos(safeT * 0.45 + 0.5);
      parallaxY = 22 * Math.sin(safeT * 0.38 + 0.2);
      break;
  }

  // Smooth C∞ soft-clamp translation inside overscan bounds so zero black borders & zero clamp-edge jerk can ever show
  const minK = rotRad !== 0 ? 1.065 : 1.005;
  k = Math.max(minK, Number.isFinite(k) ? k : 1.02);
  const dw = KIDS_PLATE_W * k;
  const dh = KIDS_PLATE_H * k;
  const maxDx = Math.max(0, (dw - W) / 2 - (rotRad !== 0 ? 22 : 1));
  const maxDy = Math.max(0, (dh - H) / 2 - (rotRad !== 0 ? 26 : 1));
  dx = maxDx > 0 ? maxDx * Math.tanh(dx / maxDx) : 0;
  dy = maxDy > 0 ? maxDy * Math.tanh(dy / maxDy) : 0;

  return {
    x: (W - dw) / 2 + dx,
    y: (H - dh) / 2 + dy,
    k,
    dx,
    dy,
    parallaxX,
    parallaxY,
    rotRad,
  };
}

/** Draws a procedural foreground silhouette at `depth = 1.05` for single-image AI plates. */
function drawLiveForegroundSilhouette(
  ctx: SKRSContext2D,
  kind: KidsCinemaForegroundKind | undefined,
  palette: KidsCinemaPalette,
  shiftX: number,
  shiftY: number,
  alpha: number,
  tSec = 0,
) {
  if (!kind || kind === "none") return;
  const col = hexToRgba(mixHex(palette.near, "#03050B", 0.58), 0.9 * alpha);
  ctx.save();
  ctx.translate(shiftX * 0.45, shiftY * 0.35);
  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  switch (kind) {
    case "arch_frame":
      ctx.beginPath();
      ctx.rect(-80, -80, W + 160, H + 160);
      ctx.moveTo(46, H + 80);
      ctx.lineTo(46, 360);
      ctx.quadraticCurveTo(46, 85, W / 2, 42);
      ctx.quadraticCurveTo(W - 46, 85, W - 46, 360);
      ctx.lineTo(W - 46, H + 80);
      ctx.closePath();
      ctx.fill("evenodd");
      break;
    case "window_frame":
      ctx.beginPath();
      ctx.rect(-80, -80, W + 160, H + 160);
      ctx.rect(44, 64, W - 88, H - 140);
      ctx.fill("evenodd");
      break;
    case "bookshelf_edge":
      ctx.fillRect(-60, -60, 118, H + 120);
      ctx.fillRect(W - 58, -60, 118, H + 120);
      break;
    case "curtain_drape":
      for (const s of [0, 1]) {
        const edge = s === 0 ? -40 : W + 40;
        const dir = s === 0 ? 1 : -1;
        const drapeWave = Math.sin(tSec * 1.15 + s * 1.7) * 14;
        const hemWave = Math.sin(tSec * 1.45 + s * 2.1 + 0.8) * 18;
        ctx.beginPath();
        ctx.moveTo(edge, -40);
        ctx.lineTo(edge + dir * 190, -40);
        ctx.quadraticCurveTo(edge + dir * (85 + drapeWave), H * 0.45, edge + dir * (55 + hemWave * 0.6), H * 0.72);
        ctx.lineTo(edge + dir * (95 + hemWave), H + 40);
        ctx.lineTo(edge, H + 40);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case "palm_fronds":
    case "olive_branches":
      for (const pass of [
        { scaleW: 1.55, aMul: 0.28 },
        { scaleW: 1.0, aMul: 0.85 },
      ]) {
        ctx.save();
        ctx.globalAlpha *= pass.aMul;
        ctx.lineCap = "round";
        for (const s of [0, 1]) {
          const ox = s === 0 ? -18 : W + 18;
          const dir = s === 0 ? 1 : -1;
          const swayY = Math.sin(tSec * 1.15 + s * 1.9) * 10;
          const swayX = Math.cos(tSec * 0.85 + s * 1.3) * 6;
          // Graceful tapered main olive bough
          ctx.lineWidth = 6.5 * pass.scaleW;
          ctx.beginPath();
          ctx.moveTo(ox, 68);
          ctx.quadraticCurveTo(
            ox + dir * (115 + swayX * 0.5),
            122 + swayY * 0.4,
            ox + dir * (225 + swayX),
            218 + swayY,
          );
          ctx.stroke();

          // Natural alternating pointed almond olive leaves along curve
          for (let k = 0; k < 8; k++) {
            const u = (k + 0.6) / 8.5;
            const omt = 1 - u;
            const p1x = ox + dir * (115 + swayX * 0.5);
            const p1y = 122 + swayY * 0.4;
            const p2x = ox + dir * (225 + swayX);
            const p2y = 218 + swayY;
            const lx = omt * omt * ox + 2 * omt * u * p1x + u * u * p2x;
            const ly = omt * omt * 68 + 2 * omt * u * p1y + u * u * p2y;
            const leafSide = k % 2 === 0 ? 1 : -1;
            const leafAng =
              dir * (0.48 + leafSide * 0.52) + Math.sin(tSec * 2.1 + k * 1.2 + s) * 0.06;
            const leafLen = (30 - u * 8) * pass.scaleW;
            const leafWid = (8.5 - u * 1.8) * pass.scaleW;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(leafAng);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(leafLen * 0.5, -leafWid, leafLen, 0);
            ctx.quadraticCurveTo(leafLen * 0.5, leafWid, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      }
      break;
    default:
      for (const s of [0, 1]) {
        const rx = s === 0 ? 70 : W - 70;
        ctx.beginPath();
        ctx.moveTo(rx - 190, H + 60);
        ctx.quadraticCurveTo(rx, H - 180, rx + 190, H + 60);
        ctx.closePath();
        ctx.fill();
      }
      break;
  }
  ctx.restore();
}

function drawHorizonFog(
  ctx: SKRSContext2D,
  palette: KidsCinemaPalette,
  hyScreen: number,
  fogAmount: number,
  alpha: number,
  tSec: number,
) {
  if (fogAmount <= 0.01) return;
  const fh = 150 + fogAmount * 140;
  const g = ctx.createLinearGradient(0, hyScreen - fh, 0, hyScreen + fh * 0.9);
  g.addColorStop(0, hexToRgba(palette.horizon, 0));
  g.addColorStop(0.5, hexToRgba(palette.horizon, Math.min(0.55, fogAmount * 0.42) * alpha));
  g.addColorStop(1, hexToRgba(palette.horizon, 0));
  ctx.save();
  ctx.fillStyle = g;
  const drift = Math.sin(tSec * 0.25) * 35;
  ctx.fillRect(-60 + drift, hyScreen - fh, W + 120, fh * 1.9);
  ctx.restore();
}

function drawMultiPlaneOrStripParallax(
  ctx: SKRSContext2D,
  shot: DecodedShot,
  cam: ReturnType<typeof cameraTransform>,
  ctrl: KidsCinemaShotControls,
  tSec: number,
  alpha: number,
) {
  const spec = shot.timed.spec;
  const layout = shot.timed.plate.layout;
  const hyScreen = (layout.horizonY01 || 0.62) * H + cam.dy * 0.5;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (cam.rotRad !== 0) {
    ctx.translate(W / 2, H / 2);
    ctx.rotate(cam.rotRad);
    ctx.translate(-W / 2, -H / 2);
  }

  const isAiPlate = shot.timed.plate.source !== "procedural";

  if (shot.layerImages.length >= 2) {
    // Calibrate true 3D depth-parallax displacement: AI depth-segmented layers use refined
    // Hollywood 35mm cinema dolly separation so foreground objects glide naturally across
    // occlusion-inpainted backgrounds with ZERO seam gaps or ghost edges.
    const parallaxMul = isAiPlate ? 0.54 : 1.0;
    const depthScaleMul = isAiPlate ? 0.044 : 0.055;
    let fogInjected = false;
    for (let i = 0; i < shot.layerImages.length; i++) {
      const layer = shot.layerImages[i];
      const d = layer.depth;
      const rel = d - 0.45;
      const shiftX = cam.dx + rel * cam.parallaxX * ctrl.parallaxDepth * parallaxMul;
      const shiftY = cam.dy + rel * cam.parallaxY * ctrl.parallaxDepth * parallaxMul;
      const depthScale = 1 + Math.max(0, d - 0.12) * depthScaleMul * ctrl.parallaxDepth;
      const minCoverK = Math.max(
        cam.k * depthScale,
        (W + Math.abs(shiftX) * 2 + 8) / KIDS_PLATE_W,
        (H + Math.abs(shiftY) * 2 + 8) / KIDS_PLATE_H,
      );
      const dw = KIDS_PLATE_W * minCoverK;
      const dh = KIDS_PLATE_H * minCoverK;
      let lx = (W - dw) / 2 + shiftX;
      let ly = (H - dh) / 2 + shiftY;
      if (i === 0) {
        lx = Math.min(0, Math.max(W - dw, lx));
        ly = Math.min(0, Math.max(H - dh, ly));
      }

      if (!fogInjected && d >= 0.55) {
        drawHorizonFog(ctx, spec.palette, hyScreen, ctrl.fogAmount * (isAiPlate ? 0.65 : 1), alpha, tSec);
        fogInjected = true;
      }

      ctx.drawImage(layer.image, lx, ly, dw, dh);
    }
    if (!fogInjected) {
      drawHorizonFog(ctx, spec.palette, hyScreen, ctrl.fogAmount * (isAiPlate ? 0.65 : 1), alpha, tSec);
    }
  } else {
    // Single-image AI plate: 100% continuous tear-free cinema camera dolly/pan/tilt (NO horizontal strip slicing
    // and NO crude flat Canvas foreground silhouettes pasted over photorealistic 3D film renders!).
    const baseShiftX = cam.dx;
    const baseShiftY = cam.dy;
    const baseK = Math.max(
      cam.k,
      (W + Math.abs(baseShiftX) * 2 + 12) / KIDS_PLATE_W,
      (H + Math.abs(baseShiftY) * 2 + 12) / KIDS_PLATE_H,
    );
    const bDw = KIDS_PLATE_W * baseK;
    const bDh = KIDS_PLATE_H * baseK;
    const bx = Math.min(0, Math.max(W - bDw, (W - bDw) / 2 + baseShiftX));
    const by = Math.min(0, Math.max(H - bDh, (H - bDh) / 2 + baseShiftY));
    ctx.drawImage(shot.image, bx, by, bDw, bDh);

    drawHorizonFog(ctx, spec.palette, hyScreen, ctrl.fogAmount * (isAiPlate ? 0.55 : 1), alpha, tSec);
    if (!isAiPlate) {
      const fgShiftX = (1.05 - 0.45) * cam.parallaxX * ctrl.parallaxDepth;
      const fgShiftY = (1.05 - 0.45) * cam.parallaxY * ctrl.parallaxDepth;
      drawLiveForegroundSilhouette(ctx, spec.foreground, spec.palette, fgShiftX, fgShiftY, alpha, tSec);
    }
  }

  ctx.restore();
}

/**
 * Renders plate-space & screen-space volumetric lighting + ALL 16 `KidsCinemaAtmosphereKind`s.
 */
function drawAtmosphereAndBeams(
  ctx: SKRSContext2D,
  shot: DecodedShot,
  cam: ReturnType<typeof cameraTransform>,
  ctrl: KidsCinemaShotControls,
  tSec: number,
  voiceEnergy: number,
  alpha: number,
) {
  const spec = shot.timed.spec;
  const layout = shot.timed.plate.layout;
  const atmosList: KidsCinemaAtmosphereKind[] =
    Array.isArray(spec.atmosphere) && spec.atmosphere.length > 0
      ? spec.atmosphere
      : deriveDefaultAtmosphere(spec);
  const atmosSet = new Set<KidsCinemaAtmosphereKind>(atmosList);

  const dens = ctrl.atmosphereDensity;
  const lightMul = ctrl.lightIntensity * (1 + voiceEnergy * 0.24);
  if (dens <= 0.01 && lightMul <= 0.01) return;

  // ── 1. Plate-space atmospheric & lighting layers ──
  ctx.save();
  ctx.translate(cam.x, cam.y);
  ctx.scale(cam.k, cam.k);

  // aurora_soft (upper sky ribbons)
  if (atmosSet.has("aurora_soft") && dens > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const skyH = Math.max(360, (layout.skyBottom01 || 0.38) * KIDS_PLATE_H);
    for (let b = 0; b < 3; b++) {
      const waveX = KIDS_PLATE_W * (0.22 + b * 0.28) + Math.sin(tSec * 0.45 + b * 1.8) * 90;
      const g = ctx.createLinearGradient(0, 40, 0, skyH);
      const col = b % 2 === 0 ? "#5EEAD4" : spec.palette.accent;
      g.addColorStop(0, hexToRgba(col, 0));
      g.addColorStop(0.45, hexToRgba(col, Math.min(0.32, 0.13 * dens) * alpha));
      g.addColorStop(1, hexToRgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(waveX, skyH * 0.48, 220, skyH * 0.42, -0.18 + b * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // stars_twinkle
  if (atmosSet.has("stars_twinkle") && dens > 0.02) {
    const count = Math.min(shot.stars.length, Math.round(shot.stars.length * Math.min(1.4, dens)));
    for (let i = 0; i < count; i++) {
      const s = shot.stars[i];
      const tw = 0.5 + 0.5 * Math.sin(tSec * (1.5 + (s.phase % 1.8)) + s.phase);
      ctx.fillStyle = `rgba(255,250,235,${Math.min(1, s.a * tw * alpha * Math.min(1.4, dens)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // shooting_star (C∞ sin² ignition + tail elongation + fade = 0% cycle=0 pop!)
  if (atmosSet.has("shooting_star") && dens > 0.05) {
    const cycle = (((tSec * 0.35 + shot.beamX) % 1) + 1) % 1;
    if (cycle < 0.38) {
      const prog = cycle / 0.38;
      const sinProg = Math.sin(prog * Math.PI);
      const env = sinProg * sinProg * (1 - prog * 0.25);
      const sx = KIDS_PLATE_W * (0.78 - prog * 0.48);
      const sy = KIDS_PLATE_H * (0.08 + prog * 0.16);
      const tailLen = 0.35 + 0.65 * sinProg * sinProg;
      const tailX = sx + 130 * tailLen;
      const tailY = sy - 58 * tailLen;
      const g = ctx.createLinearGradient(sx, sy, tailX, tailY);
      g.addColorStop(0, `rgba(255,252,235,${(0.9 * env * alpha).toFixed(3)})`);
      g.addColorStop(1, "rgba(255,252,235,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  }

  // clouds_drift (wide padded horizontal wrap with C∞ sin² edge fade)
  if (atmosSet.has("clouds_drift") && dens > 0.02) {
    const skyY = Math.max(220, (layout.skyBottom01 || 0.35) * KIDS_PLATE_H * 0.65);
    const cloudSpan = KIDS_PLATE_W + 640;
    for (let c = 0; c < 3; c++) {
      const u = ((((tSec * (14 + c * 6) + c * 420) % cloudSpan) + cloudSpan) % cloudSpan) / cloudSpan;
      const cx = u * cloudSpan - 320;
      const cy = skyY + (c - 1) * 70;
      const sinEdge = Math.sin(u * Math.PI);
      const edgeFade = sinEdge * sinEdge;
      const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 240);
      g.addColorStop(0, hexToRgba(spec.palette.horizon, Math.min(0.28, 0.12 * dens) * alpha * edgeFade));
      g.addColorStop(1, hexToRgba(spec.palette.horizon, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 240, 68, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // lantern_flicker & light halos at layout.lights
  if (lightMul > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const extraFlicker = atmosSet.has("lantern_flicker") ? 1.35 : 1.0;
    layout.lights.forEach((l, i) => {
      const x = l.x01 * KIDS_PLATE_W;
      const y = l.y01 * KIDS_PLATE_H;
      const r = Math.max(16, l.r01 * KIDS_PLATE_W * 1.65);
      const fl =
        0.72 + 0.28 * Math.sin(tSec * (4.8 + (i % 3)) + i * 1.7) * Math.sin(tSec * 2.2 + i);
      const col = l.warm ? spec.palette.light : "#CFE0FF";
      const a = Math.min(0.65, 0.22 * fl * lightMul * extraFlicker) * alpha;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, hexToRgba(col, a));
      g.addColorStop(1, hexToRgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    });

    // Moon halo pulse
    if (layout.moon) {
      const mx = layout.moon.x01 * KIDS_PLATE_W;
      const my = layout.moon.y01 * KIDS_PLATE_H;
      const mr = layout.moon.r01 * KIDS_PLATE_W * (3 + 0.25 * Math.sin(tSec * 0.85));
      const g = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr);
      g.addColorStop(0, hexToRgba("#FFF4D6", Math.min(0.38, 0.13 * lightMul) * alpha));
      g.addColorStop(1, "rgba(255,244,214,0)");
      ctx.fillStyle = g;
      ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    }

    // Volumetric lighting recipes (14-layer Gaussian-feathered champagne cone & 9-band off-top diagonal god rays)
    const lighting = String(spec.lighting);
    if (
      lighting === "safideen_champagne_cone" ||
      lighting === "divine_beam" ||
      spec.symbolicOnly
    ) {
      const cx =
        lighting === "safideen_champagne_cone"
          ? ctrl.focusX01 * KIDS_PLATE_W
          : shot.beamX * KIDS_PLATE_W;
      const topY = -140;
      const bottom = (layout.horizonY01 || 0.62) * KIDS_PLATE_H + 300;
      const breathe = 0.78 + 0.22 * Math.sin(tSec * 1.5) + voiceEnergy * 0.15;
      const beamCol = lighting === "safideen_champagne_cone" ? "#F8E3A8" : "#FFF3D0";
      const coreCol = "#FFF9E6";
      const conePeakA = Math.min(0.42, 0.20 * breathe * lightMul) * alpha;
      const coneLayers = 14;
      for (let li = 0; li < coneLayers; li++) {
        // Outer wide atmospheric skirt (li=0) -> tight luminous optical core (li=coneLayers-1)
        const frac = li / (coneLayers - 1);
        const widthMul = 1.62 - frac * 1.38; // 1.62x -> 0.24x
        const topHalf = 58 * widthMul;
        const botHalf = 310 * widthMul;
        const layerWeight = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
        const layerA = (conePeakA / 4.8) * (0.28 + 0.92 * layerWeight);
        const col = frac > 0.65 ? coreCol : beamCol;
        const g = ctx.createLinearGradient(0, topY, 0, bottom);
        g.addColorStop(0, hexToRgba(col, layerA * 0.55));
        g.addColorStop(0.18, hexToRgba(col, layerA));
        g.addColorStop(0.62, hexToRgba(col, layerA * 0.48));
        g.addColorStop(1, hexToRgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - topHalf, topY);
        ctx.lineTo(cx + topHalf, topY);
        ctx.lineTo(cx + botHalf, bottom);
        ctx.lineTo(cx - botHalf, bottom);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (
      lighting === "sabr_warm_window" ||
      lighting === "god_rays_arches" ||
      lighting === "golden_hour_sun" ||
      atmosSet.has("god_rays")
    ) {
      const rayCol = lighting === "sabr_warm_window" ? "#FFD588" : spec.palette.light;
      const rayAngle = lighting === "sabr_warm_window" ? 0.34 : 0.40;
      const rayFeatherBands = 9;
      for (let i = 0; i < 4; i++) {
        const drift = Math.sin(tSec * 0.3 + i * 1.3) * 34;
        const rayPeakA = Math.min(0.24, (0.068 + 0.024 * Math.sin(tSec * 0.85 + i)) * lightMul) * alpha;
        const halfBaseW = 48 + i * 8;
        const rayLen = KIDS_PLATE_H + 560;
        ctx.save();
        // Anchor well above overscanned plate (-340px) so rotated top edge NEVER enters visible canvas!
        ctx.translate(KIDS_PLATE_W * (0.28 + i * 0.21) + drift, -340);
        ctx.rotate(rayAngle);
        for (let b = 0; b < rayFeatherBands; b++) {
          const frac = b / (rayFeatherBands - 1);
          const wScale = 1.75 - frac * 1.48; // wide soft halo -> luminous core
          const topHalf = halfBaseW * 0.72 * wScale;
          const botHalf = halfBaseW * 1.95 * wScale;
          const gauss = Math.exp(-Math.pow((1 - frac) * 1.9, 2));
          const bandA = (rayPeakA / 3.9) * (0.26 + 0.88 * gauss);
          const g = ctx.createLinearGradient(0, 0, 0, rayLen);
          g.addColorStop(0, hexToRgba(rayCol, 0));
          g.addColorStop(0.14, hexToRgba(rayCol, bandA * 0.85));
          g.addColorStop(0.45, hexToRgba(rayCol, bandA));
          g.addColorStop(0.82, hexToRgba(rayCol, bandA * 0.28));
          g.addColorStop(1, hexToRgba(rayCol, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-topHalf, 0);
          ctx.lineTo(topHalf, 0);
          ctx.lineTo(botHalf, rayLen);
          ctx.lineTo(-botHalf, rayLen);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // water_shimmer (C∞ smooth squared-sine pulse, 0% derivative kink!)
  if (atmosSet.has("water_shimmer") && dens > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const n = Math.min(shot.shimmers.length, Math.round(28 * Math.min(1.5, dens)));
    for (let i = 0; i < n; i++) {
      const s = shot.shimmers[i];
      const wave = 0.5 + 0.5 * Math.sin(tSec * 2.4 + s.phase);
      const pulse = wave * wave;
      ctx.strokeStyle = hexToRgba(spec.palette.light, s.a * pulse * 0.55 * alpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const sway = Math.sin(tSec * 1.2 + s.phase) * 14;
      ctx.moveTo(s.x - s.r / 2 + sway, s.y);
      ctx.lineTo(s.x + s.r / 2 + sway, s.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // heat_haze
  if (atmosSet.has("heat_haze") && dens > 0.02) {
    const hy = (layout.horizonY01 || 0.62) * KIDS_PLATE_H;
    for (let k = 0; k < 3; k++) {
      const y = hy - 20 + k * 45 + Math.sin(tSec * 2.1 + k) * 10;
      const g = ctx.createLinearGradient(0, y - 35, 0, y + 35);
      g.addColorStop(0, hexToRgba(spec.palette.light, 0));
      g.addColorStop(0.5, hexToRgba(spec.palette.light, Math.min(0.18, 0.07 * dens) * alpha));
      g.addColorStop(1, hexToRgba(spec.palette.light, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, y - 35, KIDS_PLATE_W, 70);
    }
  }

  // fog_roll (exact period-matched 3-tile seamless drift using stretched radial gradient = 0% sharp oval edges!)
  if (atmosSet.has("fog_roll") && dens > 0.02) {
    const hy = (layout.horizonY01 || 0.62) * KIDS_PLATE_H;
    const period = KIDS_PLATE_W * 1.45;
    const rx = KIDS_PLATE_W * 0.82;
    const ry = 92;
    const aspectX = rx / ry;
    for (let b = 0; b < 2; b++) {
      const off = (((tSec * (16 + b * 10)) % period) + period) % period;
      const peakA = Math.min(0.30, 0.13 * dens) * alpha;
      const fy = hy + b * 90;
      for (const tile of [-1, 0, 1]) {
        const fx = off + tile * period;
        if (fx + rx < -40 || fx - rx > KIDS_PLATE_W + 40) continue;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(aspectX, 1);
        const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, ry);
        rg.addColorStop(0, hexToRgba(spec.palette.horizon, peakA));
        rg.addColorStop(0.52, hexToRgba(spec.palette.horizon, peakA * 0.42));
        rg.addColorStop(1, hexToRgba(spec.palette.horizon, 0));
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, ry, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  ctx.restore();

  // ── 2. Screen-space atmosphere particles (foreground parallax depth) ──
  ctx.save();

  // candle_breath (warm breathing aura synced with voiceEnergy)
  if (atmosSet.has("candle_breath") && lightMul > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const cx = ctrl.focusX01 * W;
    const cy = Math.max(H * 0.45, ctrl.focusY01 * H + 120);
    const pulse = 1 + 0.12 * Math.sin(tSec * 3.1) + voiceEnergy * 0.18;
    const r = 340 * pulse;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
    g.addColorStop(0, hexToRgba("#FFD27D", Math.min(0.38, 0.16 * lightMul) * alpha));
    g.addColorStop(1, "rgba(255,210,125,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }

  // glow_motes & dust_motes (generous 96px off-screen wrap buffer > max halo radius + C∞ pulse = 0% edge pop!)
  if ((atmosSet.has("glow_motes") || atmosSet.has("dust_motes")) && dens > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const isGlow = atmosSet.has("glow_motes");
    const count = Math.min(shot.motes.length, Math.round((isGlow ? 42 : 32) * Math.min(1.5, dens)));
    const pad = isGlow ? 88 : 56;
    const spanW = W + pad * 2;
    const spanH = H + pad * 2;
    for (let i = 0; i < count; i++) {
      const p = shot.motes[i];
      const x = ((((p.x + p.vx * tSec + Math.sin(tSec * 0.8 + p.phase) * 20) % spanW) + spanW) % spanW) - pad;
      const y = ((((p.y + p.vy * tSec) % spanH) + spanH) % spanH) - pad;
      const glowWave = 0.5 + 0.5 * Math.sin(tSec * 1.9 + p.phase);
      const pulse = isGlow ? 0.35 + 0.65 * glowWave * glowWave + voiceEnergy * 0.2 : 0.55;
      const r = isGlow ? p.r * 2.3 : p.r * 1.1;
      const col = isGlow ? mixHex(spec.palette.light, "#FFE9A6", 0.45) : "#FFF8EA";
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8);
      g.addColorStop(0, hexToRgba(col, Math.min(0.85, p.a * pulse * alpha * Math.min(1.4, dens))));
      g.addColorStop(1, hexToRgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 2.8, y - r * 2.8, r * 5.6, r * 5.6);
    }
    ctx.restore();
  }

  // rain (2-depth tapered motion-blurred streaks with soft head-to-tail alpha falloff)
  if (atmosSet.has("rain") && dens > 0.02) {
    const count = Math.min(shot.precip.length, Math.round(130 * Math.min(1.5, dens)));
    const spanW = W + 128;
    const spanH = H + 144;
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const p = shot.precip[i];
      const isNear = i % 3 === 0;
      const depthMul = isNear ? 1.15 : 0.72;
      const y = ((((p.y + p.vy * depthMul * tSec) % spanH) + spanH) % spanH) - 72;
      const x = ((((p.x + p.vx * depthMul * tSec) % spanW) + spanW) % spanW) - 64;
      const lenSec = isNear ? 0.032 : 0.022;
      const dx = p.vx * depthMul * lenSec;
      const dy = p.vy * depthMul * lenSec;
      const baseA = Math.min(0.46, (isNear ? 0.24 : 0.13) * p.a * dens) * alpha;
      const g = ctx.createLinearGradient(x, y, x + dx, y + dy);
      g.addColorStop(0, "rgba(220, 234, 250, 0)");
      g.addColorStop(0.75, `rgba(224, 238, 252, ${(baseA * 0.85).toFixed(3)})`);
      g.addColorStop(1, `rgba(245, 250, 255, ${baseA.toFixed(3)})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = isNear ? 1.75 : 1.05;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // snow (depth-of-field radial bokeh snowflakes — zero flat hard-edged circles!)
  if (atmosSet.has("snow") && dens > 0.02) {
    const count = Math.min(shot.precip.length, Math.round(85 * Math.min(1.5, dens)));
    const spanW = W + 112;
    const spanH = H + 112;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const p = shot.precip[i];
      const isBokehNear = i % 5 === 0;
      const speedY = isBokehNear ? 74 + (i % 4) * 16 : 42 + (i % 5) * 12;
      const swayAmp = isBokehNear ? 36 : 22;
      const x = ((((p.x + Math.sin(tSec * (0.75 + (i % 3) * 0.18) + p.phase) * swayAmp) % spanW) + spanW) % spanW) - 56;
      const y = ((((p.y + speedY * tSec) % spanH) + spanH) % spanH) - 56;
      const r = isBokehNear ? p.r * 3.1 : p.r * 1.65;
      const coreA = p.a * (isBokehNear ? 0.42 : 0.72) * alpha;
      const fg = ctx.createRadialGradient(x, y, 0, x, y, r);
      fg.addColorStop(0, `rgba(248, 252, 255, ${coreA.toFixed(3)})`);
      fg.addColorStop(0.45, `rgba(236, 246, 255, ${(coreA * 0.52).toFixed(3)})`);
      fg.addColorStop(1, "rgba(230, 242, 255, 0)");
      ctx.fillStyle = fg;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  // leaves & petals (wide padded off-screen wrap buffer + organic 3D flutter tilt & oscillation)
  if ((atmosSet.has("leaves") || atmosSet.has("petals")) && dens > 0.02) {
    const isPetals = atmosSet.has("petals");
    const count = Math.min(shot.foliage.length, Math.round(28 * Math.min(1.5, dens)));
    const spanW = W + 112;
    const spanH = H + 112;
    for (let i = 0; i < count; i++) {
      const p = shot.foliage[i];
      const x = ((((p.x + p.vx * tSec + Math.sin(tSec * 1.3 + p.phase) * 34) % spanW) + spanW) % spanW) - 56;
      const y = ((((p.y + p.vy * tSec) % spanH) + spanH) % spanH) - 56;
      const col = isPetals
        ? i % 2 === 0
          ? "#FFD1DF"
          : "#FFF2F6"
        : i % 2 === 0
          ? "#E07A2E"
          : "#F2B84B";
      const flutter = 0.52 + 0.24 * Math.sin(tSec * 2.6 + p.phase);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot + tSec * 1.4 + Math.sin(tSec * 2.6 + p.phase) * 0.35);
      ctx.fillStyle = hexToRgba(col, p.a * alpha);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * flutter, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/** Faceless back-view silhouette (optional character mode). Never drawn for symbolic shots. */
function drawFacelessSilhouette(
  ctx: SKRSContext2D,
  shot: DecodedShot,
  localT: number,
  alpha: number,
  voiceEnergy = 0,
) {
  const spec = shot.timed.spec;
  if (spec.symbolicOnly || spec.shotType === "detail") return;
  const hy = shot.timed.plate.layout.horizonY01 * H;
  const baseY = Math.min(H - 470, hy + 210);
  // Organic C∞ dual-harmonic breathing, gentle weight shift, subtle contemplation head drift & delayed robe hem sway
  const breath = Math.sin(localT * 1.65) * (2.6 + voiceEnergy * 1.6) + Math.sin(localT * 0.82 + 0.6) * 0.9;
  const weightShift = Math.sin(localT * 0.58) * 7.5;
  const robeSway = Math.sin(localT * 1.15 - 0.65) * 5.2;
  const sleeveSway = Math.sin(localT * 1.35 - 0.45) * 3.6;
  const headDriftX = Math.sin(localT * 0.72 + 0.4) * 3.8;
  const headNodY = Math.sin(localT * 1.05 + 0.2) * 2.8 - breath * 0.65;
  const x = W * 0.5 + weightShift;
  const col = mixHex(spec.palette.near, "#000000", 0.52);
  const colLift = mixHex(spec.palette.mid, spec.palette.light, 0.22);
  const rimAlpha = (0.44 + 0.12 * Math.sin(localT * 1.65) + voiceEnergy * 0.08) * alpha;
  ctx.save();
  ctx.globalAlpha = alpha * 0.96;

  // Dual-layer soft radial ambient occlusion contact shadow grounding figure on terrain
  const aoGrad = ctx.createRadialGradient(x + robeSway * 0.35, baseY + 5, 6, x + robeSway * 0.35, baseY + 5, 62);
  aoGrad.addColorStop(0, `rgba(2, 4, 10, ${(0.52 * alpha).toFixed(3)})`);
  aoGrad.addColorStop(0.55, `rgba(2, 4, 10, ${(0.24 * alpha).toFixed(3)})`);
  aoGrad.addColorStop(1, "rgba(2, 4, 10, 0)");
  ctx.save();
  ctx.translate(x + robeSway * 0.35, baseY + 4);
  ctx.scale(1, 0.24);
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle vertical atmospheric light-wrap gradient on sleeves & robe (avoids flat cardboard black)
  const robeGrad = ctx.createLinearGradient(x, baseY - 190, x, baseY);
  robeGrad.addColorStop(0, mixHex(col, colLift, 0.30));
  robeGrad.addColorStop(0.45, col);
  robeGrad.addColorStop(1, mixHex(col, "#000000", 0.38));
  ctx.fillStyle = robeGrad;

  // Subtle contemplative back-view sleeve shoulders gently lifting with breath
  ctx.beginPath();
  ctx.moveTo(x - 31 - breath * 0.25, baseY - 166 - breath);
  ctx.quadraticCurveTo(x - 50 - breath * 0.4, baseY - 134 - breath * 0.5, x - 44 + sleeveSway, baseY - 96);
  ctx.quadraticCurveTo(x - 35, baseY - 96, x - 33, baseY - 128);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 31 + breath * 0.25, baseY - 166 - breath);
  ctx.quadraticCurveTo(x + 50 + breath * 0.4, baseY - 134 - breath * 0.5, x + 44 + sleeveSway, baseY - 96);
  ctx.quadraticCurveTo(x + 35, baseY - 96, x + 33, baseY - 128);
  ctx.closePath();
  ctx.fill();

  // Flowing back-view robe torso
  ctx.beginPath();
  ctx.moveTo(x - 38 + robeSway * 0.6, baseY);
  ctx.quadraticCurveTo(x - 45 - breath * 0.35 + robeSway * 0.3, baseY - 120, x - 31 - breath * 0.25, baseY - 170 - breath);
  ctx.quadraticCurveTo(x, baseY - 187 - breath * 1.25, x + 31 + breath * 0.25, baseY - 170 - breath);
  ctx.quadraticCurveTo(x + 45 + breath * 0.35 + robeSway * 0.45, baseY - 120, x + 38 + robeSway, baseY);
  ctx.closePath();
  ctx.fill();

  // Back-view faceless head + softly shaded kufi cap (spherical gradient instead of flat white half-circle)
  const hx = x + headDriftX;
  const hyHead = baseY - 196 + headNodY;
  const headGrad = ctx.createRadialGradient(hx, hyHead - 6, 3, hx, hyHead, 21);
  headGrad.addColorStop(0, mixHex(col, colLift, 0.24));
  headGrad.addColorStop(1, col);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(hx, hyHead, 19.5, 0, Math.PI * 2);
  ctx.fill();

  const kufiGrad = ctx.createLinearGradient(hx, hyHead - 22, hx, hyHead - 6);
  kufiGrad.addColorStop(0, mixHex(spec.palette.light, "#FFF8E7", 0.55));
  kufiGrad.addColorStop(0.65, mixHex(spec.palette.light, spec.palette.mid, 0.48));
  kufiGrad.addColorStop(1, mixHex(spec.palette.near, spec.palette.light, 0.22));
  ctx.fillStyle = kufiGrad;
  ctx.beginPath();
  ctx.ellipse(hx, hyHead - 10.5, 16.5, 9.5, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Dual-edge warm backlight cinema rim highlight wrapping both shoulders & head crown
  ctx.lineCap = "round";
  const rimGrad = ctx.createLinearGradient(x, baseY - 188, x, baseY - 18);
  rimGrad.addColorStop(0, hexToRgba(spec.palette.light, rimAlpha));
  rimGrad.addColorStop(0.55, hexToRgba(spec.palette.light, rimAlpha * 0.58));
  rimGrad.addColorStop(1, hexToRgba(spec.palette.light, 0));
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 2.1;
  // Right shoulder & robe rim
  ctx.beginPath();
  ctx.moveTo(x + 2, baseY - 184 - breath * 1.2);
  ctx.quadraticCurveTo(x + 31 + breath * 0.25, baseY - 170 - breath, x + 43 + breath * 0.35 + robeSway * 0.4, baseY - 118);
  ctx.quadraticCurveTo(x + 42 + robeSway * 0.7, baseY - 60, x + 38 + robeSway, baseY - 8);
  ctx.stroke();
  // Left shoulder & robe backlight rim (slightly softer for natural directional depth)
  ctx.globalAlpha = alpha * 0.74;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.moveTo(x - 2, baseY - 184 - breath * 1.2);
  ctx.quadraticCurveTo(x - 31 - breath * 0.25, baseY - 170 - breath, x - 43 - breath * 0.35 + robeSway * 0.3, baseY - 118);
  ctx.quadraticCurveTo(x - 42 + robeSway * 0.45, baseY - 60, x - 38 + robeSway * 0.6, baseY - 8);
  ctx.stroke();
  ctx.restore();
}

function lerpShotControls(
  a: KidsCinemaShotControls,
  b: KidsCinemaShotControls,
  t: number,
): KidsCinemaShotControls {
  const u = clamp01(t);
  const lerp = (x: number, y: number) => x + (y - x) * u;
  return {
    cameraIntensity: lerp(a.cameraIntensity, b.cameraIntensity),
    cameraSpeed: lerp(a.cameraSpeed, b.cameraSpeed),
    parallaxDepth: lerp(a.parallaxDepth, b.parallaxDepth),
    atmosphereDensity: lerp(a.atmosphereDensity, b.atmosphereDensity),
    lightIntensity: lerp(a.lightIntensity, b.lightIntensity),
    fogAmount: lerp(a.fogAmount, b.fogAmount),
    warmth: lerp(a.warmth, b.warmth),
    saturation: lerp(a.saturation, b.saturation),
    vignette: lerp(a.vignette, b.vignette),
    grain: lerp(a.grain, b.grain),
    focusX01: lerp(a.focusX01, b.focusX01),
    focusY01: lerp(a.focusY01, b.focusY01),
  };
}

function applyShotGrading(
  ctx: SKRSContext2D,
  shot: DecodedShot,
  ctrl: KidsCinemaShotControls,
  tSec: number,
  blendedPalette?: { near: string; accent: string },
  scrimAlpha = 1,
) {
  const nearCol = blendedPalette?.near ?? shot.timed.spec.palette.near;
  const accentCol = blendedPalette?.accent ?? shot.timed.spec.palette.accent;

  // 1. Warmth (-1 cool moonlight .. +1 warm amber)
  if (Math.abs(ctrl.warmth) > 0.01) {
    ctx.save();
    if (ctrl.warmth > 0) {
      const w = ctrl.warmth;
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = `rgba(255,176,76,${(w * 0.34).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = `rgba(255,196,112,${(w * 0.11).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    } else {
      const c = -ctrl.warmth;
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = `rgba(78,148,255,${(c * 0.34).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = `rgba(110,175,255,${(c * 0.1).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // 2. Saturation (0..2)
  if (Math.abs(ctrl.saturation - 1) > 0.02) {
    ctx.save();
    if (ctrl.saturation < 1) {
      ctx.globalCompositeOperation = "saturation";
      ctx.fillStyle = `rgba(128,128,128,${(1 - ctrl.saturation).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    } else {
      const boost = Math.min(1, ctrl.saturation - 1);
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = hexToRgba(accentCol, boost * 0.16);
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // 3. Vignette (0..1) + smoothly blended top/bottom cinema title/subtitle readability scrims (0% p=0.5 flash!)
  if (ctrl.vignette > 0.01) {
    const cx = ctrl.focusX01 * W;
    const cy = ctrl.focusY01 * H;
    const g = ctx.createRadialGradient(cx, cy, H * 0.26, W / 2, H / 2, H * 0.8);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, hexToRgba(mixHex(nearCol, "#000000", 0.68), Math.min(0.88, ctrl.vignette * 0.82)));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (scrimAlpha > 0.005) {
    const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.28);
    topScrim.addColorStop(0, `rgba(3, 6, 14, ${(0.72 * scrimAlpha).toFixed(3)})`);
    topScrim.addColorStop(0.62, `rgba(3, 6, 14, ${(0.34 * scrimAlpha).toFixed(3)})`);
    topScrim.addColorStop(1, "rgba(3, 6, 14, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, H * 0.28);

    const botScrim = ctx.createLinearGradient(0, H * 0.68, 0, H);
    botScrim.addColorStop(0, "rgba(3, 6, 14, 0)");
    botScrim.addColorStop(0.45, `rgba(3, 6, 14, ${(0.44 * scrimAlpha).toFixed(3)})`);
    botScrim.addColorStop(1, `rgba(3, 6, 14, ${(0.82 * scrimAlpha).toFixed(3)})`);
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, H * 0.68, W, H * 0.32);
  }

  // 4. Deterministic 24fps 35mm fine film grain tile (zero chunky 2x2 digital confetti speckles!)
  if (ctrl.grain > 0.02) {
    const frameStep = Math.abs(Math.floor(tSec * 24));
    if (sharedKidsGrainTiles && sharedKidsGrainTiles.length > 0) {
      const tile = sharedKidsGrainTiles[frameStep % sharedKidsGrainTiles.length];
      ctx.save();
      const pat = ctx.createPattern(tile, "repeat");
      if (pat) {
        ctx.globalAlpha = Math.min(1, ctrl.grain * 1.15);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    } else {
      const ox = ((frameStep * 173) % 97) - 48;
      const oy = ((frameStep * 293) % 131) - 65;
      const ga = Math.min(0.06, ctrl.grain * 0.055);
      const count = Math.min(shot.grainPts.length, Math.round(240 * ctrl.grain));
      ctx.save();
      for (let i = 0; i < count; i++) {
        const pt = shot.grainPts[i];
        const gx = (((pt.x + ox * (i % 3 === 0 ? -1 : 1)) % W) + W) % W;
        const gy = (((pt.y + oy * (i % 2 === 0 ? 1 : -1)) % H) + H) % H;
        ctx.fillStyle = pt.light ? `rgba(255,250,240,${ga.toFixed(3)})` : `rgba(0,0,0,${ga.toFixed(3)})`;
        ctx.fillRect(gx, gy, 1, 1);
      }
      ctx.restore();
    }
  }
}

function drawShot(
  ctx: SKRSContext2D,
  decoded: DecodedKidsCinemaAssets,
  shot: DecodedShot,
  tSec: number,
  voiceEnergy: number,
  alpha: number,
) {
  if (alpha <= 0.002) return;
  const spec = shot.timed.spec;
  const ctrl = clampShotControls(spec.controls);
  const localT = Math.max(0, tSec - shot.timed.startSec);
  const dur = Math.max(0.5, shot.timed.endSec - shot.timed.startSec);
  const cam = cameraTransform(spec.camera, localT / dur, tSec, ctrl);

  drawMultiPlaneOrStripParallax(ctx, shot, cam, ctrl, tSec, alpha);
  drawAtmosphereAndBeams(ctx, shot, cam, ctrl, tSec, voiceEnergy, alpha);
  if (decoded.characterMode === "faceless_silhouettes") {
    drawFacelessSilhouette(ctx, shot, localT, alpha, voiceEnergy);
  } else if (decoded.characterMode === "shaykh_3d_halal") {
    renderShaykh3DStoryLayer({
      ctx,
      canvasW: W,
      canvasH: H,
      horizonY01: shot.timed.plate.layout.horizonY01,
      spokenText: spec.text || spec.description || "",
      environmentHint: spec.environment,
      shotIndex: spec.shotIndex,
      videoSeed: decoded.seed ?? 7,
      symbolicOnly: spec.symbolicOnly,
      localSec: localT,
      alpha,
    });
  }
}

/** Renders all 9 `KidsCinemaTransition`s cleanly between `prev` and `shot` with C∞ zero-slope envelopes. */
function renderShotWithTransition(
  ctx: SKRSContext2D,
  decoded: DecodedKidsCinemaAssets,
  prev: DecodedShot | undefined,
  shot: DecodedShot,
  p: number,
  tSec: number,
  voiceEnergy: number,
) {
  if (p >= 1 || !prev) {
    drawShot(ctx, decoded, shot, tSec, voiceEnergy, 1);
    return;
  }

  const kind = shot.timed.spec.transitionIn;
  const e = easeInOut(p);
  const s = Math.sin(clamp01(p) * Math.PI);
  const bell = s * s; // C∞ zero-derivative bell envelope at p=0 & p=1
  const ctrl = clampShotControls(shot.timed.spec.controls);

  switch (kind) {
    case "fade_black": {
      // Iris-feathered palette-anchored velvet dip (perimeter closes ahead of optical center!)
      const crossU = clamp01((p - 0.42) / 0.16);
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      if (crossU > 0.001) {
        drawShot(ctx, decoded, shot, tSec, voiceEnergy, easeInOut(crossU));
      }
      const dipAlpha = bell * 0.985;
      if (dipAlpha > 0.002) {
        const darkHex = mixHex(shot.timed.spec.palette.near, "#03050A", 0.72);
        const centerA = dipAlpha * (0.76 + 0.24 * dipAlpha);
        const edgeA = clamp01(dipAlpha * 1.08);
        ctx.save();
        const irisG = ctx.createRadialGradient(W * 0.5, H * 0.48, 120, W * 0.5, H * 0.48, 1180);
        irisG.addColorStop(0, hexToRgba(darkHex, centerA));
        irisG.addColorStop(0.62, hexToRgba(darkHex, (centerA + edgeA) * 0.5));
        irisG.addColorStop(1, hexToRgba(darkHex, edgeA));
        ctx.fillStyle = irisG;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      break;
    }
    case "light_flash": {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      drawShot(ctx, decoded, shot, tSec, voiceEnergy, e);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bloomCol = mixHex(shot.timed.spec.palette.light, "#FFF7E2", 0.55);
      const rg = ctx.createRadialGradient(W * 0.5, H * 0.44, 24, W * 0.5, H * 0.44, 1180);
      rg.addColorStop(0, hexToRgba("#FFFDF5", 0.54 * bell));
      rg.addColorStop(0.45, hexToRgba(bloomCol, 0.34 * bell));
      rg.addColorStop(1, hexToRgba(bloomCol, 0.08 * bell));
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      break;
    }
    case "match_moon": {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      drawShot(ctx, decoded, shot, tSec, voiceEnergy, e);
      const mx = (shot.timed.plate.layout.moon?.x01 ?? 0.68) * W;
      const my = (shot.timed.plate.layout.moon?.y01 ?? 0.16) * H;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(mx, my, 10, mx, my, 460);
      g.addColorStop(0, hexToRgba("#FFF8E0", 0.52 * bell));
      g.addColorStop(0.45, hexToRgba(shot.timed.spec.palette.light, 0.24 * bell));
      g.addColorStop(1, "rgba(255,245,214,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      break;
    }
    case "parallax_wipe": {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      if (e > 0.002) {
        // 14-band C2-feathered diagonal optical dissolve (zero razor-sharp vertical knife cut!)
        const slant = 64;
        const featherHalfW = 68;
        const totalTravel = W + slant + featherHalfW * 2;
        const wipeEase = 0.5 - 0.5 * Math.cos(clamp01(p) * Math.PI);
        const seamTopX = W + slant + featherHalfW - totalTravel * wipeEase;
        const seamBotX = seamTopX - slant;

        if (sharedKidsTransCanvas) {
          const tCtx = sharedKidsTransCanvas.getContext("2d");
          tCtx.clearRect(0, 0, W, H);
          drawShot(tCtx, decoded, shot, tSec, voiceEnergy, 1);

          // 1. Solid revealed right region cleanly behind the feathered leading edge
          const solidTopX = seamTopX + featherHalfW;
          const solidBotX = seamBotX + featherHalfW;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(solidTopX, 0);
          ctx.lineTo(W + slant + featherHalfW * 2, 0);
          ctx.lineTo(W + slant + featherHalfW * 2, H);
          ctx.lineTo(solidBotX, H);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(sharedKidsTransCanvas, 0, 0);
          ctx.restore();

          // 2. 14-band C2-feathered diagonal dissolve zone across [-featherHalfW .. +featherHalfW]
          const stripCount = 14;
          const stripW = (featherHalfW * 2) / stripCount;
          for (let si = 0; si < stripCount; si++) {
            const frac = (si + 0.5) / stripCount;
            const offsetA = -featherHalfW + si * stripW;
            const offsetB = offsetA + stripW + 0.8;
            ctx.save();
            ctx.globalAlpha = easeInOut(frac);
            ctx.beginPath();
            ctx.moveTo(seamTopX + offsetA, 0);
            ctx.lineTo(seamTopX + offsetB, 0);
            ctx.lineTo(seamBotX + offsetB, H);
            ctx.lineTo(seamBotX + offsetA, H);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(sharedKidsTransCanvas, 0, 0);
            ctx.restore();
          }
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(seamTopX, 0);
          ctx.lineTo(W + slant, 0);
          ctx.lineTo(W + slant, H);
          ctx.lineTo(seamBotX, H);
          ctx.closePath();
          ctx.clip();
          drawShot(ctx, decoded, shot, tSec, voiceEnergy, 1);
          ctx.restore();
        }

        // Angled optical screen-blended golden light-leak veil masking the dissolve band
        if (bell > 0.002) {
          const seamMidX = (seamTopX + seamBotX) * 0.5;
          const angle = Math.atan2(H, seamBotX - seamTopX) - Math.PI * 0.5;
          const diagLen = Math.hypot(W, H) + 220;
          ctx.save();
          ctx.translate(seamMidX, H * 0.5);
          ctx.rotate(angle);
          ctx.globalCompositeOperation = "screen";
          const seam = ctx.createLinearGradient(-110, 0, 110, 0);
          seam.addColorStop(0, "rgba(255,235,180,0)");
          seam.addColorStop(0.28, hexToRgba(shot.timed.spec.palette.light, 0.16 * bell));
          seam.addColorStop(0.5, hexToRgba("#FFF7DF", 0.32 * bell));
          seam.addColorStop(0.72, hexToRgba(shot.timed.spec.palette.light, 0.16 * bell));
          seam.addColorStop(1, "rgba(255,235,180,0)");
          ctx.fillStyle = seam;
          ctx.fillRect(-110, -diagLen * 0.5, 220, diagLen);
          ctx.restore();
        }
      }
      break;
    }
    case "lantern_iris": {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      const cx = ctrl.focusX01 * W;
      const cy = ctrl.focusY01 * H;
      // Exact max distance to all 4 canvas corners guarantees 100% coverage before p=1 (0% corner pop!)
      const maxR =
        Math.max(
          Math.hypot(cx, cy),
          Math.hypot(W - cx, cy),
          Math.hypot(cx, H - cy),
          Math.hypot(W - cx, H - cy),
        ) + 16;
      const r = maxR * e;
      if (r > 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        drawShot(ctx, decoded, shot, tSec, voiceEnergy, 1);
        ctx.restore();
        // Soft feathered radial iris ring bloom (screen blend instead of hard stroked outline!)
        const ringHalf = Math.max(12, 34 * easeInOut(r / 32));
        const rIn = Math.max(0.5, r - ringHalf);
        const rOut = r + ringHalf;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const ig = ctx.createRadialGradient(cx, cy, rIn, cx, cy, rOut);
        ig.addColorStop(0, "rgba(255,240,190,0)");
        ig.addColorStop(0.48, hexToRgba(shot.timed.spec.palette.light, 0.36 * bell));
        ig.addColorStop(0.62, hexToRgba("#FFF9E6", 0.24 * bell));
        ig.addColorStop(1, "rgba(255,240,190,0)");
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case "page_turn": {
      drawShot(ctx, decoded, shot, tSec, voiceEnergy, 1);
      const featherHalfW = 46;
      const turnX = (W + featherHalfW * 2) * (1 - e) - featherHalfW;
      if (sharedKidsTransCanvas) {
        const tCtx = sharedKidsTransCanvas.getContext("2d");
        tCtx.clearRect(0, 0, W, H);
        drawShot(tCtx, decoded, prev, tSec, voiceEnergy, 1);

        const solidRightX = turnX - featherHalfW;
        if (solidRightX > 0.5) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, solidRightX, H);
          ctx.clip();
          ctx.drawImage(sharedKidsTransCanvas, 0, 0);
          ctx.restore();
        }
        const stripCount = 12;
        const stripW = (featherHalfW * 2) / stripCount;
        for (let si = 0; si < stripCount; si++) {
          const frac = 1 - (si + 0.5) / stripCount;
          const sx = turnX - featherHalfW + si * stripW;
          ctx.save();
          ctx.globalAlpha = easeInOut(frac);
          ctx.beginPath();
          ctx.rect(sx, 0, stripW + 0.8, H);
          ctx.clip();
          ctx.drawImage(sharedKidsTransCanvas, 0, 0);
          ctx.restore();
        }
      } else if (turnX > 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, turnX, H);
        ctx.clip();
        drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
        ctx.restore();
      }
      if (bell > 0.005) {
        const curl = ctx.createLinearGradient(turnX - 54, 0, turnX + 64, 0);
        curl.addColorStop(0, "rgba(255,245,220,0)");
        curl.addColorStop(0.42, `rgba(255,245,220,${(0.32 * bell).toFixed(3)})`);
        curl.addColorStop(0.62, `rgba(6,8,16,${(0.38 * bell).toFixed(3)})`);
        curl.addColorStop(1, "rgba(6,8,16,0)");
        ctx.fillStyle = curl;
        ctx.fillRect(turnX - 54, 0, 118, H);
      }
      break;
    }
    case "ink_bloom": {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      const maxR = Math.hypot(W, H) * 0.72;
      const baseR = maxR * e;
      if (baseR > 0.5) {
        const onsetA = easeInOut(clamp01(p / 0.16));
        ctx.save();
        ctx.beginPath();
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 + 0.4;
          const bx = W * 0.5 + Math.cos(ang) * baseR * 0.24;
          const by = H * 0.5 + Math.sin(ang) * baseR * 0.28;
          ctx.moveTo(bx + baseR * 0.78, by);
          ctx.arc(bx, by, baseR * 0.78, 0, Math.PI * 2);
        }
        ctx.clip();
        drawShot(ctx, decoded, shot, tSec, voiceEnergy, onsetA);
        ctx.restore();
      }
      break;
    }
    case "light_leak_sweep": {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      drawShot(ctx, decoded, shot, tSec, voiceEnergy, e);
      const sweepX = -320 + (W + 640) * e;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const lg = ctx.createLinearGradient(sweepX - 240, 0, sweepX + 240, H * 0.3);
      lg.addColorStop(0, "rgba(255,180,80,0)");
      lg.addColorStop(0.5, hexToRgba("#FFB85C", 0.58 * bell));
      lg.addColorStop(1, "rgba(255,180,80,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      break;
    }
    case "dissolve":
    default: {
      drawShot(ctx, decoded, prev, tSec, voiceEnergy, 1);
      drawShot(ctx, decoded, shot, tSec, voiceEnergy, e);
      break;
    }
  }
}

export function findActiveShotIndex(decoded: DecodedKidsCinemaAssets, tSec: number): number {
  const shots = decoded.shots;
  for (let i = shots.length - 1; i >= 0; i--) {
    if (tSec >= shots[i].timed.startSec) return i;
  }
  return 0;
}

export function renderKidsCinemaFrame(params: {
  ctx: SKRSContext2D;
  decoded: DecodedKidsCinemaAssets;
  tSec: number;
  voiceEnergy?: number;
}): { shotIndex: number; palette: TikTokOklchWorldPalette } {
  const { ctx, decoded } = params;
  const safeT = Number.isFinite(params.tSec) ? params.tSec : 0;
  const voiceEnergy = clamp01(params.voiceEnergy ?? 0);

  const idx = findActiveShotIndex(decoded, safeT);
  const shot = decoded.shots[idx];
  const prev = idx > 0 ? decoded.shots[idx - 1] : undefined;
  const sinceStart = safeT - shot.timed.startSec;
  const kind = shot.timed.spec.transitionIn;
  const transDur =
    kind === "fade_black"
      ? TRANSITION_SEC * 1.35
      : kind === "match_moon" || kind === "page_turn"
        ? TRANSITION_SEC * 1.25
        : TRANSITION_SEC;
  const p = prev ? clamp01(sinceStart / transDur) : 1;

  ctx.save();
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;

  renderShotWithTransition(ctx, decoded, prev, shot, p, safeT, voiceEnergy);
  const nextCtrl = clampShotControls(shot.timed.spec.controls);
  const easeP = easeInOut(p);
  const blendedCtrl =
    prev && p < 1
      ? lerpShotControls(clampShotControls(prev.timed.spec.controls), nextCtrl, easeP)
      : nextCtrl;
  // C2 smooth palette & scrim crossfade across transitions (eliminates p=0.5 color/vignette snap!)
  const blendedPalette =
    prev && p < 1
      ? {
          near: mixHex(prev.timed.spec.palette.near, shot.timed.spec.palette.near, easeP),
          accent: mixHex(prev.timed.spec.palette.accent, shot.timed.spec.palette.accent, easeP),
        }
      : undefined;
  const prevScrim = prev && prev.timed.plate.source !== "procedural" ? 1 : 0;
  const nextScrim = shot.timed.plate.source !== "procedural" ? 1 : 0;
  const scrimAlpha = prev && p < 1 ? prevScrim + (nextScrim - prevScrim) * easeP : nextScrim;
  applyShotGrading(ctx, shot, blendedCtrl, safeT, blendedPalette, scrimAlpha);

  ctx.restore();
  return { shotIndex: shot.timed.spec.shotIndex, palette: shot.worldPalette };
}
