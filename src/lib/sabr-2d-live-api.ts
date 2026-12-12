/**
 * @sabr.stories4 Graphic-Novel Live 60fps Canvas 2D Drawing API
 *
 * Provides ~28 curated, composable cel-shaded & dark-stage 1080x1920 @ 60fps
 * primitives + `api.inkShape(...)` bespoke vector drawing helper so AI-generated
 * per-sentence live code renders with consistent graphic-novel artistry, bold
 * `#15141A` ink outlines, smooth 60fps motion, zero static-photo stiffness, and
 * 100% strict Salafi Halal compliance:
 *   - ZERO facial features, ears, or separated fingers
 *   - ZERO tasbih / prayer beads / misbaha
 *   - ZERO Aladdin / genie oil lamps (only architectural hanging mosque lanterns)
 *   - ZERO animals, birds, women, musical instruments, or occult symbols
 *   - ZERO `Math.random()` (100% deterministic seeded PRNG for flicker-free 60fps)
 */

import {
  drawSabr2DStickman,
  type Sabr2DActionId,
  type Sabr2DKufiColor,
  type Sabr2DPropId,
  type Sabr2DRenderStyle,
} from "./sabr-2d-stickman-rig";

export const SABR_LIVE_W = 1080;
export const SABR_LIVE_H = 1920;
const INK = "#15141A";

export type SabrLiveCelestialKind =
  | "crescent"
  | "full_moon"
  | "dawn_sun"
  | "zenith_radiance";

export type SabrLiveHorizonKind =
  | "mountains"
  | "dunes"
  | "hills"
  | "mosque_skyline"
  | "sea_waves"
  | "cliff_ridge"
  | "cypress_garden";

export type SabrLiveGroundStyle =
  | "meadow_grass"
  | "desert_sand"
  | "stone_courtyard"
  | "marble_tiles"
  | "water_mirror"
  | "dark_void"
  | "mountain_path"
  | "cracked_earth";

export type SabrLiveParticleKind =
  | "rising_motes"
  | "golden_sparks"
  | "wind_leaves"
  | "dust_drift"
  | "rain_mist";

export type SabrLiveActorAction = Exclude<Sabr2DActionId, "cradle_light">;

export interface SabrLiveApiOptions {
  p: number;
  t: number;
  voice: number;
  beatSeed: number;
  allowActor: boolean;
  allowBirthTopic?: boolean;
  onCameraApplied?: () => void;
}

export interface SabrLiveCanvasApi {
  readonly W: number;
  readonly H: number;
  readonly CX: number;
  readonly CY: number;
  readonly INK: string;
  readonly allowActor: boolean;

  // Math, easing & deterministic PRNG
  clamp: (v: number, lo: number, hi: number) => number;
  clamp01: (v: number) => number;
  lerp: (a: number, b: number, t: number) => number;
  smoothstep: (v: number) => number;
  easeOut: (v: number) => number;
  easeInOut: (v: number) => number;
  easeOutBack: (v: number) => number;
  range: (v: number, start: number, end: number) => number;
  sin: (rad: number) => number;
  cos: (rad: number) => number;
  rand: (index: number) => number;

  // Camera transform (centered at 540, 960)
  camera: (zoom: number, panX?: number, panY?: number, rotDeg?: number) => void;

  // Skies, celestial bodies, clouds, horizons & grounds
  sky: (
    topHex: string,
    midHex: string,
    botHex: string,
    horizonGlowHex?: string,
    horizonY?: number,
  ) => void;
  celestial: (
    kind: SabrLiveCelestialKind,
    x: number,
    y: number,
    r: number,
    alpha?: number,
  ) => void;
  stars: (count?: number, seedOffset?: number, maxY?: number, alpha?: number) => void;
  clouds: (
    count?: number,
    yBase?: number,
    speed?: number,
    fillHex?: string,
    rimHex?: string,
    alpha?: number,
  ) => void;
  horizon: (
    kind: SabrLiveHorizonKind,
    yBase: number,
    fillHex: string,
    rimHex?: string,
    seedOffset?: number,
  ) => void;
  ground: (
    yTop: number,
    fillHex: string,
    accentHex?: string,
    style?: SabrLiveGroundStyle,
    vitality01?: number,
  ) => void;

  // Architectural & landscape elements
  arch: (
    cx: number,
    baseY: number,
    w: number,
    h: number,
    opts?: {
      wallHex?: string;
      trimHex?: string;
      innerTopHex?: string;
      innerBotHex?: string;
      doorOpen01?: number;
      glowHex?: string;
      glowAlpha?: number;
    },
  ) => void;
  pillar: (
    x: number,
    baseY: number,
    w: number,
    h: number,
    fillHex?: string,
    rimHex?: string,
  ) => void;
  hangingLantern: (
    x: number,
    topY: number,
    chainLen: number,
    scale?: number,
    swayAmp?: number,
  ) => void;
  oliveTree: (
    x: number,
    baseY: number,
    height: number,
    windStrength?: number,
    leafFall01?: number,
  ) => void;
  pathway: (
    xBot: number,
    xTop: number,
    yBot: number,
    yTop: number,
    wBot: number,
    wTop: number,
    fillHex?: string,
    glow01?: number,
  ) => void;
  bridge: (
    x1: number,
    x2: number,
    yBase: number,
    archH: number,
    build01?: number,
    fillHex?: string,
  ) => void;
  tent: (x: number, baseY: number, scale?: number, windPhase?: number) => void;
  lightShafts: (
    xOrigin: number,
    yOrigin: number,
    spreadW: number,
    length: number,
    count?: number,
    colorHex?: string,
    alpha?: number,
  ) => void;

  // Living 60fps Salafi-Halal focal metaphors
  hourglass: (cx: number, cy: number, scale?: number, drain01?: number) => void;
  sundial: (cx: number, cy: number, scale?: number, shadowAngleRad?: number) => void;
  mushaf: (
    cx: number,
    cy: number,
    scale?: number,
    open01?: number,
    pageTurnCycle?: number,
  ) => void;
  scale: (cx: number, cy: number, scale?: number, tiltRad?: number) => void;
  chains: (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    break01?: number,
  ) => void;
  waterRipples: (
    cx: number,
    cy: number,
    maxR?: number,
    count?: number,
    dropProgress01?: number,
  ) => void;
  scroll: (cx: number, cy: number, scale?: number, unroll01?: number) => void;
  geometricStar: (
    cx: number,
    cy: number,
    radius: number,
    rotRad?: number,
    unfold01?: number,
    colorHex?: string,
  ) => void;
  shield: (cx: number, cy: number, scale?: number, pulse01?: number) => void;
  heartVessel: (
    cx: number,
    cy: number,
    scale?: number,
    purify01?: number,
  ) => void;
  seedToSprout: (
    cx: number,
    baseY: number,
    scale?: number,
    grow01?: number,
  ) => void;
  boat: (
    x: number,
    waterY: number,
    scale?: number,
    bobPhase?: number,
    sailFill01?: number,
  ) => void;
  key: (cx: number, cy: number, scale?: number, turn01?: number) => void;
  prayerMat: (cx: number, y: number, scale?: number, glow01?: number) => void;
  candle: (cx: number, cy: number, scale?: number, flickerPhase?: number) => void;

  // Weather, glow & bespoke graphic-novel custom drawing helper
  rain: (intensity?: number, angleRad?: number, colorHex?: string) => void;
  lightning: (progress01: number, x?: number) => void;
  particles: (
    kind: SabrLiveParticleKind,
    count?: number,
    colorHex?: string,
    yMin?: number,
    yMax?: number,
  ) => void;
  glow: (
    x: number,
    y: number,
    radius: number,
    colorHex: string,
    alpha?: number,
  ) => void;
  inkShape: (
    drawPathFn: () => void,
    fillStyle: string | any,
    strokeWidth?: number,
    rimHex?: string,
  ) => void;

  // Strictly Salafi-gated faceless minimalist 2D silhouette actor
  actor: (
    x: number,
    floorY: number,
    scale: number,
    action: SabrLiveActorAction | "cradle_light",
    opts?: {
      facing?: 1 | -1;
      prop?: Sabr2DPropId;
      kufiColor?: Sabr2DKufiColor;
      style?: Sabr2DRenderStyle;
      drawReflection?: boolean;
    },
  ) => void;
}

// ============================================================================
// DETERMINISTIC HELPERS & COLOR CONVERSION
// ============================================================================

function clampNum(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01Num(v: number): number {
  return clampNum(v, 0, 1);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstepNum(v: number): number {
  const x = clamp01Num(v);
  return x * x * (3 - 2 * x);
}

function easeOutCubic(v: number): number {
  const x = clamp01Num(v);
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

function easeInOutCubic(v: number): number {
  const x = clamp01Num(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBackNum(v: number): number {
  const x = clamp01Num(v);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function hash01(seed: number): number {
  let x = (Math.floor(seed * 2654435761) ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x / 4294967296;
}

function hexToRgbTuple(hex: string, fallback: [number, number, number] = [245, 200, 108]): [number, number, number] {
  if (typeof hex !== "string") return fallback;
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  } else if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  }
  return fallback;
}

function rgbaOf(hex: string, alpha: number, fallback?: [number, number, number]): string {
  const [r, g, b] = hexToRgbTuple(hex, fallback);
  return `rgba(${r}, ${g}, ${b}, ${clamp01Num(alpha).toFixed(3)})`;
}

function tracePointedArchPath(ctx: any, cx: number, baseY: number, w: number, h: number): void {
  const halfW = w * 0.5;
  const springY = baseY - h * 0.56;
  const apexY = baseY - h;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx - halfW, springY);
  ctx.quadraticCurveTo(cx - halfW, apexY + h * 0.14, cx, apexY);
  ctx.quadraticCurveTo(cx + halfW, apexY + h * 0.14, cx + halfW, springY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
}

function traceSmoothCloudPath(ctx: any, cx: number, cy: number, w: number, h: number): void {
  const hw = w * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy);
  ctx.bezierCurveTo(cx - hw - w * 0.04, cy - h * 0.52, cx - hw * 0.45, cy - h * 0.72, cx - hw * 0.28, cy - h * 0.56);
  ctx.bezierCurveTo(cx - hw * 0.18, cy - h * 1.06, cx + hw * 0.24, cy - h * 1.08, cx + hw * 0.34, cy - h * 0.62);
  ctx.bezierCurveTo(cx + hw * 0.66, cy - h * 0.76, cx + hw * 1.05, cy - h * 0.42, cx + hw, cy);
  ctx.quadraticCurveTo(cx, cy + h * 0.08, cx - hw, cy);
  ctx.closePath();
}

// ============================================================================
// MAIN LIVE CANVAS API FACTORY
// ============================================================================

export function createSabrLiveCanvasApi(ctx: any, opts: SabrLiveApiOptions): SabrLiveCanvasApi {
  const W = SABR_LIVE_W;
  const H = SABR_LIVE_H;
  const p = clamp01Num(opts.p);
  const t = Number.isFinite(opts.t) ? opts.t : 0;
  const voice = clamp01Num(opts.voice);
  const beatSeed = Math.floor(opts.beatSeed || 1);
  const allowActor = Boolean(opts.allowActor);
  const allowBirthTopic = Boolean(opts.allowBirthTopic);
  let cameraApplied = false;

  const rand = (index: number) => hash01(beatSeed * 131.7 + index * 17.31 + 0.5);

  const glow = (x: number, y: number, radius: number, colorHex: string, alpha = 0.45) => {
    const r = Math.max(4, Math.min(1800, radius));
    const a = clamp01Num(alpha);
    if (a <= 0.002) return;
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgbaOf(colorHex, a));
    g.addColorStop(0.42, rgbaOf(colorHex, a * 0.44));
    g.addColorStop(1, rgbaOf(colorHex, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const inkShape = (
    drawPathFn: () => void,
    fillStyle: string | any,
    strokeWidth = 4.2,
    rimHex?: string,
  ) => {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    drawPathFn();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (rimHex) {
      ctx.strokeStyle = rgbaOf(rimHex, 0.55);
      ctx.lineWidth = Math.max(1.5, strokeWidth * 0.6);
      ctx.stroke();
    }
    if (strokeWidth > 0) {
      drawPathFn();
      ctx.strokeStyle = INK;
      ctx.lineWidth = clampNum(strokeWidth, 1, 14);
      ctx.stroke();
    }
    ctx.restore();
  };

  const api: SabrLiveCanvasApi = {
    W,
    H,
    CX: W * 0.5,
    CY: H * 0.5,
    INK,
    allowActor,

    clamp: clampNum,
    clamp01: clamp01Num,
    lerp: lerpNum,
    smoothstep: smoothstepNum,
    easeOut: easeOutCubic,
    easeInOut: easeInOutCubic,
    easeOutBack: easeOutBackNum,
    range: (v, a, b) => (b <= a ? (v >= b ? 1 : 0) : clamp01Num((v - a) / (b - a))),
    sin: Math.sin,
    cos: Math.cos,
    rand,

    camera(zoom: number, panX = 0, panY = 0, rotDeg = 0) {
      if (cameraApplied) return;
      cameraApplied = true;
      const z = clampNum(zoom, 0.88, 1.32);
      const px = clampNum(panX, -220, 220);
      const py = clampNum(panY, -220, 220);
      const rot = clampNum(rotDeg, -4.5, 4.5) * (Math.PI / 180);
      ctx.translate(W * 0.5 + px, H * 0.5 + py);
      if (Math.abs(rot) > 1e-5) ctx.rotate(rot);
      ctx.scale(z, z);
      ctx.translate(-W * 0.5, -H * 0.5);
      opts.onCameraApplied?.();
    },

    sky(topHex, midHex, botHex, horizonGlowHex, horizonY = 1280) {
      ctx.save();
      const grad = ctx.createLinearGradient(0, -180, 0, H + 180);
      grad.addColorStop(0, topHex || "#071022");
      grad.addColorStop(0.54, midHex || "#152B4E");
      grad.addColorStop(1, botHex || "#274060");
      ctx.fillStyle = grad;
      ctx.fillRect(-320, -320, W + 640, H + 640);
      if (horizonGlowHex) {
        const hy = clampNum(horizonY, 400, 1750);
        glow(W * 0.5, hy, 760, horizonGlowHex, 0.42 + voice * 0.08);
      }
      ctx.restore();
    },

    celestial(kind, x, y, r, alpha = 1) {
      const a = clamp01Num(alpha);
      const rad = clampNum(r, 14, 280);
      ctx.save();
      ctx.globalAlpha = a;
      if (kind === "crescent") {
        glow(x, y, rad * 3.2, "#FBE59B", 0.34);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.26);
        const startA = -Math.PI * 0.38;
        const endA = Math.PI * 0.38;
        const cg = ctx.createLinearGradient(-rad, -rad, rad * 0.5, rad);
        cg.addColorStop(0, "#FFF9DF");
        cg.addColorStop(0.65, "#F9DE8E");
        cg.addColorStop(1, "#E3B857");
        ctx.beginPath();
        ctx.arc(0, 0, rad, startA, endA, true);
        ctx.bezierCurveTo(
          -rad * 0.24,
          rad * 0.48,
          -rad * 0.24,
          -rad * 0.48,
          Math.cos(startA) * rad,
          Math.sin(startA) * rad,
        );
        ctx.closePath();
        ctx.fillStyle = cg;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(2, rad * 0.045);
        ctx.stroke();
        ctx.restore();
      } else if (kind === "full_moon") {
        glow(x, y, rad * 3.8, "#E8F0FF", 0.36);
        const mg = ctx.createRadialGradient(x - rad * 0.25, y - rad * 0.25, rad * 0.1, x, y, rad);
        mg.addColorStop(0, "#FFFDF5");
        mg.addColorStop(0.75, "#E8DEC0");
        mg.addColorStop(1, "#C9B98E");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === "dawn_sun") {
        glow(x, y, rad * 5.2, "#FFBD59", 0.52 + voice * 0.1);
        glow(x, y, rad * 2.4, "#FFF0B3", 0.65);
        const sg = ctx.createRadialGradient(x, y, 0, x, y, rad);
        sg.addColorStop(0, "#FFFDF0");
        sg.addColorStop(0.65, "#FFD670");
        sg.addColorStop(1, "#F59E0B");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      } else {
        glow(x, y, rad * 4.5, "#FCE399", 0.56 + voice * 0.12);
        glow(x, y, rad * 1.9, "#FFFFFF", 0.55);
      }
      ctx.restore();
    },

    stars(count = 65, seedOffset = 0, maxY = 1080, alpha = 0.85) {
      const n = Math.min(180, Math.max(4, Math.floor(count)));
      ctx.save();
      for (let i = 0; i < n; i++) {
        const s = seedOffset * 97 + i;
        const sx = lerpNum(-120, W + 120, rand(s * 3 + 1));
        const sy = lerpNum(30, clampNum(maxY, 240, H), rand(s * 3 + 2));
        const sr = lerpNum(1.2, 3.6, rand(s * 3 + 3));
        const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * (1.8 + rand(s * 5) * 2.6) + i * 2.1));
        ctx.fillStyle = rgbaOf(i % 5 === 0 ? "#FCE29A" : "#E8F1FF", alpha * tw);
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    clouds(
      count = 5,
      yBase = 620,
      speed = 24,
      fillHex = "#243652",
      rimHex = "#E9C46A",
      alpha = 0.62,
    ) {
      const n = Math.min(14, Math.max(1, Math.floor(count)));
      ctx.save();
      for (let i = 0; i < n; i++) {
        const span = W + 620;
        const baseX = rand(i * 11 + 31) * span;
        const drift = ((baseX + t * speed * (0.7 + rand(i * 11 + 32) * 0.6)) % span) - 310;
        const cy = yBase + (rand(i * 11 + 33) - 0.5) * 220;
        const cw = lerpNum(240, 480, rand(i * 11 + 34));
        const ch = cw * lerpNum(0.28, 0.38, rand(i * 11 + 35));
        ctx.globalAlpha = clamp01Num(alpha * lerpNum(0.65, 1, rand(i * 11 + 36)));
        traceSmoothCloudPath(ctx, drift, cy, cw, ch);
        ctx.fillStyle = fillHex;
        ctx.fill();
        if (rimHex) {
          ctx.strokeStyle = rgbaOf(rimHex, 0.28);
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    horizon(kind, yBase, fillHex, rimHex, seedOffset = 0) {
      const y0 = clampNum(yBase, 520, H - 80);
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      if (kind === "mountains") {
        ctx.beginPath();
        ctx.moveTo(-260, H + 260);
        ctx.lineTo(-260, y0 + 80);
        const peaks = 7;
        for (let i = 0; i <= peaks; i++) {
          const px = lerpNum(-240, W + 240, i / peaks);
          const peakH = (i % 2 === 0 ? 110 : 210) + rand(seedOffset + i * 7) * 140;
          const py = y0 - peakH + 120;
          if (i === 0) ctx.lineTo(px, py);
          else {
            const prevX = lerpNum(-240, W + 240, (i - 1) / peaks);
            ctx.quadraticCurveTo((prevX + px) * 0.5, py + 48, px, py);
          }
        }
        ctx.lineTo(W + 260, H + 260);
        ctx.closePath();
        ctx.fillStyle = fillHex;
        ctx.fill();
        if (rimHex) {
          ctx.strokeStyle = rgbaOf(rimHex, 0.45);
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }
      } else if (kind === "dunes") {
        ctx.beginPath();
        ctx.moveTo(-260, H + 260);
        ctx.lineTo(-260, y0 + 20);
        ctx.bezierCurveTo(140, y0 - 110, 420, y0 + 90, 720, y0 - 65);
        ctx.bezierCurveTo(920, y0 - 140, 1120, y0 - 20, W + 260, y0 + 30);
        ctx.lineTo(W + 260, H + 260);
        ctx.closePath();
        ctx.fillStyle = fillHex;
        ctx.fill();
        if (rimHex) {
          ctx.strokeStyle = rgbaOf(rimHex, 0.55);
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      } else if (kind === "hills") {
        ctx.beginPath();
        ctx.moveTo(-260, H + 260);
        ctx.lineTo(-260, y0 + 40);
        for (let i = 0; i < 4; i++) {
          const x1 = lerpNum(-260, W + 260, i / 4);
          const x2 = lerpNum(-260, W + 260, (i + 1) / 4);
          const hBump = 70 + rand(seedOffset + i * 5) * 90;
          ctx.quadraticCurveTo((x1 + x2) * 0.5, y0 - hBump, x2, y0 + 18);
        }
        ctx.lineTo(W + 260, H + 260);
        ctx.closePath();
        ctx.fillStyle = fillHex;
        ctx.fill();
        if (rimHex) {
          ctx.strokeStyle = rgbaOf(rimHex, 0.4);
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else if (kind === "mosque_skyline") {
        ctx.fillStyle = fillHex;
        ctx.fillRect(-260, y0, W + 520, H - y0 + 260);
        // Central grand dome + twin flanking domes + slender minarets
        const domes = [
          { cx: 540, r: 148, y: y0 + 6 },
          { cx: 295, r: 86, y: y0 + 16 },
          { cx: 785, r: 86, y: y0 + 16 },
          { cx: 110, r: 64, y: y0 + 24 },
          { cx: 970, r: 64, y: y0 + 24 },
        ];
        for (const d of domes) {
          ctx.beginPath();
          ctx.moveTo(d.cx - d.r, d.y);
          ctx.quadraticCurveTo(d.cx - d.r, d.y - d.r * 1.15, d.cx, d.y - d.r * 1.38);
          ctx.quadraticCurveTo(d.cx + d.r, d.y - d.r * 1.15, d.cx + d.r, d.y);
          ctx.closePath();
          ctx.fill();
          // Finial spire
          ctx.fillRect(d.cx - 3, d.y - d.r * 1.56, 6, d.r * 0.24);
          if (rimHex) {
            ctx.strokeStyle = rgbaOf(rimHex, 0.42);
            ctx.lineWidth = 2.8;
            ctx.stroke();
          }
        }
        // Slender minarets
        for (const mx of [190, 890]) {
          const mh = 270;
          ctx.fillRect(mx - 13, y0 - mh, 26, mh + 20);
          ctx.fillRect(mx - 22, y0 - mh + 68, 44, 12);
          ctx.beginPath();
          ctx.moveTo(mx - 15, y0 - mh);
          ctx.lineTo(mx, y0 - mh - 48);
          ctx.lineTo(mx + 15, y0 - mh);
          ctx.closePath();
          ctx.fill();
        }
      } else if (kind === "sea_waves") {
        ctx.fillStyle = fillHex;
        ctx.fillRect(-260, y0, W + 520, H - y0 + 260);
        // Animated horizontal wave crests & shimmer
        for (let row = 0; row < 9; row++) {
          const ry = y0 + 18 + row * row * 8.5;
          const phase = t * (1.2 + row * 0.22) + row * 1.7;
          ctx.strokeStyle = rgbaOf(rimHex || "#F5D07E", 0.34 - row * 0.025);
          ctx.lineWidth = 2.5 + row * 0.4;
          ctx.beginPath();
          for (let x = -120; x <= W + 120; x += 36) {
            const wy = ry + Math.sin(x * 0.014 + phase) * (4 + row * 1.4);
            if (x === -120) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
      } else if (kind === "cliff_ridge") {
        ctx.beginPath();
        ctx.moveTo(-260, H + 260);
        ctx.lineTo(-260, y0 - 40);
        ctx.lineTo(240, y0 - 20);
        ctx.lineTo(430, y0 + 42);
        ctx.lineTo(540, y0 + 220);
        ctx.lineTo(580, H + 260);
        ctx.closePath();
        ctx.fillStyle = fillHex;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.stroke();
        if (rimHex) {
          ctx.strokeStyle = rgbaOf(rimHex, 0.58);
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-220, y0 - 40);
          ctx.lineTo(240, y0 - 20);
          ctx.lineTo(430, y0 + 42);
          ctx.stroke();
        }
      } else {
        // cypress_garden
        ctx.fillStyle = fillHex;
        ctx.fillRect(-260, y0, W + 520, H - y0 + 260);
        for (let i = 0; i < 11; i++) {
          const cx = lerpNum(-40, W + 40, i / 10) + (rand(seedOffset + i) - 0.5) * 45;
          const th = lerpNum(120, 230, rand(seedOffset + i + 20));
          const sway = Math.sin(t * 1.5 + i * 0.9) * 7;
          ctx.beginPath();
          ctx.moveTo(cx - 24, y0 + 10);
          ctx.quadraticCurveTo(cx - 28 + sway * 0.4, y0 - th * 0.55, cx + sway, y0 - th);
          ctx.quadraticCurveTo(cx + 28 + sway * 0.4, y0 - th * 0.55, cx + 24, y0 + 10);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    },

    ground(yTop, fillHex, accentHex = "#E9C46A", style = "stone_courtyard", vitality01 = 0.5) {
      const gy = clampNum(yTop, 820, H - 40);
      ctx.save();
      const grad = ctx.createLinearGradient(0, gy, 0, H + 120);
      grad.addColorStop(0, fillHex);
      grad.addColorStop(1, "#0B0E16");
      ctx.fillStyle = grad;
      ctx.fillRect(-300, gy, W + 600, H - gy + 320);

      // Subtle horizon ink edge
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-300, gy);
      ctx.lineTo(W + 300, gy);
      ctx.stroke();

      if (style === "stone_courtyard" || style === "marble_tiles") {
        const vpX = W * 0.5;
        const vpY = gy - 260;
        ctx.strokeStyle = rgbaOf(accentHex, style === "marble_tiles" ? 0.24 : 0.16);
        ctx.lineWidth = 2.2;
        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(vpX + i * 76, gy);
          ctx.lineTo(vpX + i * 260, H + 120);
          ctx.stroke();
        }
        for (let r = 1; r <= 7; r++) {
          const frac = (r * r) / 49;
          const ry = lerpNum(gy, H + 60, frac);
          ctx.beginPath();
          ctx.moveTo(-260, ry);
          ctx.lineTo(W + 260, ry);
          ctx.stroke();
        }
        if (style === "marble_tiles") {
          glow(W * 0.5, gy + 120, 420, accentHex, 0.16);
        }
      } else if (style === "meadow_grass") {
        // Slender organic Bezier grass blades waving continuously at 60fps
        const blades = 52;
        for (let i = 0; i < blades; i++) {
          const gx = lerpNum(-60, W + 60, i / (blades - 1)) + (rand(i * 7 + 1) - 0.5) * 18;
          const baseY = gy + rand(i * 7 + 2) * 180;
          const bh = lerpNum(28, 72, rand(i * 7 + 3));
          const wave = Math.sin(t * 2.8 + gx * 0.012 + i * 0.4) * (12 + voice * 8);
          ctx.strokeStyle = i % 3 === 0 ? accentHex : fillHex;
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(gx, baseY);
          ctx.quadraticCurveTo(gx + wave * 0.45, baseY - bh * 0.55, gx + wave, baseY - bh);
          ctx.stroke();
        }
      } else if (style === "desert_sand") {
        for (let i = 0; i < 8; i++) {
          const sy = gy + 36 + i * 72;
          ctx.strokeStyle = rgbaOf(accentHex, 0.24 - i * 0.02);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-180, sy);
          ctx.bezierCurveTo(280, sy - 24, 680, sy + 26, W + 180, sy - 10);
          ctx.stroke();
        }
      } else if (style === "water_mirror") {
        glow(W * 0.5, gy + 90, 440, accentHex, 0.24);
        for (let i = 0; i < 12; i++) {
          const ry = gy + 24 + i * 44;
          const shift = Math.sin(t * 1.9 + i * 1.1) * 34;
          const rw = lerpNum(120, 420, rand(i * 5 + 1));
          ctx.strokeStyle = rgbaOf(accentHex, 0.28 - i * 0.015);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(W * 0.5 - rw * 0.5 + shift, ry);
          ctx.lineTo(W * 0.5 + rw * 0.5 + shift, ry);
          ctx.stroke();
        }
      } else if (style === "cracked_earth") {
        const vit = clamp01Num(vitality01);
        // Cracks fade as vitality01 increases and green grass sprouts!
        if (vit < 0.92) {
          ctx.strokeStyle = rgbaOf(INK, (1 - vit) * 0.72);
          ctx.lineWidth = 3.2;
          for (let i = 0; i < 16; i++) {
            const cx = lerpNum(80, W - 80, rand(i * 9 + 1));
            const cy = gy + 30 + rand(i * 9 + 2) * 360;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + (rand(i * 9 + 3) - 0.5) * 90, cy + 32);
            ctx.lineTo(cx + (rand(i * 9 + 4) - 0.5) * 120, cy + 78);
            ctx.stroke();
          }
        }
        if (vit > 0.12) {
          const n = Math.floor(38 * vit);
          for (let i = 0; i < n; i++) {
            const sx = lerpNum(60, W - 60, rand(i * 13 + 5));
            const sy = gy + 20 + rand(i * 13 + 6) * 240;
            const sh = lerpNum(18, 56, vit) * lerpNum(0.6, 1.1, rand(i * 13 + 7));
            const sw = Math.sin(t * 2.4 + i) * 7;
            ctx.strokeStyle = "#34A853";
            ctx.lineWidth = 3.4;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(sx + sw * 0.5, sy - sh * 0.5, sx + sw, sy - sh);
            ctx.stroke();
          }
        }
      } else if (style === "mountain_path") {
        ctx.fillStyle = rgbaOf(accentHex, 0.22);
        ctx.beginPath();
        ctx.moveTo(W * 0.5 - 32, gy);
        ctx.lineTo(W * 0.5 + 32, gy);
        ctx.lineTo(W * 0.5 + 220, H + 120);
        ctx.lineTo(W * 0.5 - 220, H + 120);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    arch(cx, baseY, w, h, archOpts = {}) {
      const wallHex = archOpts.wallHex || "#243045";
      const trimHex = archOpts.trimHex || "#E5B95C";
      const innerTopHex = archOpts.innerTopHex || "#0A1426";
      const innerBotHex = archOpts.innerBotHex || "#2A3E5C";
      const doorOpen01 = clamp01Num(archOpts.doorOpen01 ?? 0);
      const glowHex = archOpts.glowHex || "#F9D67A";
      const glowAlpha = clamp01Num(archOpts.glowAlpha ?? (doorOpen01 > 0.05 ? 0.55 * doorOpen01 : 0.22));

      ctx.save();
      // Outer architectural frame
      const pad = w * 0.14;
      const frameGrad = ctx.createLinearGradient(cx - w * 0.5 - pad, baseY - h - pad, cx + w * 0.5 + pad, baseY);
      frameGrad.addColorStop(0, wallHex);
      frameGrad.addColorStop(1, "#121826");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(cx - w * 0.5 - pad, baseY - h - pad * 0.85, w + pad * 2, h + pad * 0.85);
        },
        frameGrad,
        4.5,
      );

      // Inner arch recessed sky / sanctuary light
      ctx.save();
      tracePointedArchPath(ctx, cx, baseY, w, h);
      ctx.clip();
      const ig = ctx.createLinearGradient(cx, baseY - h, cx, baseY);
      ig.addColorStop(0, innerTopHex);
      ig.addColorStop(1, innerBotHex);
      ctx.fillStyle = ig;
      ctx.fillRect(cx - w * 0.6, baseY - h - 10, w * 1.2, h + 20);

      if (glowAlpha > 0.01) {
        glow(cx, baseY - h * 0.42, w * 0.72, glowHex, glowAlpha);
      }

      // Optional swinging twin wooden sanctuary doors
      if (typeof archOpts.doorOpen01 === "number") {
        const swingAngle = easeInOutCubic(doorOpen01) * 1.18;
        const leafW = (w * 0.5) * Math.max(0.14, Math.cos(swingAngle));
        const woodGrad = ctx.createLinearGradient(cx - w * 0.5, baseY - h, cx + w * 0.5, baseY);
        woodGrad.addColorStop(0, "#5C3A21");
        woodGrad.addColorStop(1, "#2D1A0E");

        // Left leaf
        ctx.fillStyle = woodGrad;
        ctx.fillRect(cx - w * 0.5, baseY - h, leafW, h);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - w * 0.5, baseY - h, leafW, h);
        // Brass ring on left leaf
        ctx.strokeStyle = trimHex;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx - w * 0.5 + leafW * 0.82, baseY - h * 0.42, 11 * Math.max(0.35, Math.cos(swingAngle)), 0, Math.PI * 2);
        ctx.stroke();

        // Right leaf
        ctx.fillStyle = woodGrad;
        ctx.fillRect(cx + w * 0.5 - leafW, baseY - h, leafW, h);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.strokeRect(cx + w * 0.5 - leafW, baseY - h, leafW, h);
        ctx.strokeStyle = trimHex;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx + w * 0.5 - leafW * 0.82, baseY - h * 0.42, 11 * Math.max(0.35, Math.cos(swingAngle)), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Re-trace arch cleanly for trim & crisp ink outline (Canvas2D ctx.restore doesn't restore path!)
      tracePointedArchPath(ctx, cx, baseY, w, h);
      ctx.strokeStyle = trimHex;
      ctx.lineWidth = 7;
      ctx.stroke();
      tracePointedArchPath(ctx, cx, baseY, w, h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.stroke();
      ctx.restore();
    },

    pillar(x, baseY, w, h, fillHex = "#344157", rimHex = "#E5B95C") {
      ctx.save();
      const grad = ctx.createLinearGradient(x - w * 0.5, baseY, x + w * 0.5, baseY);
      grad.addColorStop(0, fillHex);
      grad.addColorStop(0.62, "#1F293B");
      grad.addColorStop(1, "#121826");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(x - w * 0.5, baseY - h, w, h);
        },
        grad,
        4,
      );
      // Capital & plinth
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(x - w * 0.68, baseY - h - 18, w * 1.36, 26);
        },
        fillHex,
        3.8,
        rimHex,
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(x - w * 0.64, baseY - 22, w * 1.28, 22);
        },
        fillHex,
        3.8,
      );
      ctx.restore();
    },

    hangingLantern(x, topY, chainLen, scale = 1, swayAmp = 0.08) {
      const s = clampNum(scale, 0.35, 2.2);
      const sway = Math.sin(t * 1.65 + x * 0.01) * clampNum(swayAmp, 0, 0.25);
      const flicker = 0.88 + 0.12 * Math.sin(t * 7.2 + x);
      ctx.save();
      ctx.translate(x, topY);
      ctx.rotate(sway);

      // Suspension chain
      ctx.strokeStyle = "#B8934A";
      ctx.lineWidth = 3.2 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, chainLen);
      ctx.stroke();

      const ly = chainLen;
      // Soft radial & feathered downward glow (architectural vertical mosque lantern — NEVER Aladdin genie lamp!)
      glow(0, ly + 42 * s, 165 * s, "#FCD36B", 0.48 * flicker + voice * 0.1);
      // Brass dome cap
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-24 * s, ly + 18 * s);
          ctx.quadraticCurveTo(0, ly - 10 * s, 24 * s, ly + 18 * s);
          ctx.closePath();
        },
        "#C89D4A",
        3.4,
      );
      // Glowing glass chamber
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-22 * s, ly + 18 * s);
          ctx.lineTo(-16 * s, ly + 72 * s);
          ctx.lineTo(16 * s, ly + 72 * s);
          ctx.lineTo(22 * s, ly + 18 * s);
          ctx.closePath();
        },
        "#FFE89C",
        3.4,
      );
      // Inner flame core
      glow(0, ly + 46 * s, 18 * s, "#FFFFFF", 0.85 * flicker);
      // Center vertical fretwork rib
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(0, ly + 18 * s);
      ctx.lineTo(0, ly + 72 * s);
      ctx.stroke();
      // Bottom finial
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-16 * s, ly + 72 * s);
          ctx.lineTo(0, ly + 92 * s);
          ctx.lineTo(16 * s, ly + 72 * s);
          ctx.closePath();
        },
        "#B68938",
        3.4,
      );
      ctx.restore();
    },

    oliveTree(x, baseY, height, windStrength = 1, leafFall01 = 0.6) {
      const h = clampNum(height, 140, 820);
      const sway = Math.sin(t * 1.9 + x * 0.01) * 16 * windStrength;
      ctx.save();
      // Curved organic trunk
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x - h * 0.085, baseY);
          ctx.quadraticCurveTo(x - h * 0.04, baseY - h * 0.45, x - h * 0.025 + sway * 0.4, baseY - h * 0.72);
          ctx.lineTo(x + h * 0.032 + sway * 0.4, baseY - h * 0.72);
          ctx.quadraticCurveTo(x + h * 0.02, baseY - h * 0.45, x + h * 0.095, baseY);
          ctx.closePath();
        },
        "#3A2618",
        4.2,
      );

      // Clean scalloped foliage puffs (no angle-wrap notch!)
      const puffs = [
        { dx: -h * 0.24, dy: -h * 0.68, rx: h * 0.24, ry: h * 0.14 },
        { dx: h * 0.22, dy: -h * 0.66, rx: h * 0.23, ry: h * 0.13 },
        { dx: -h * 0.10, dy: -h * 0.84, rx: h * 0.27, ry: h * 0.15 },
        { dx: h * 0.14, dy: -h * 0.81, rx: h * 0.24, ry: h * 0.14 },
      ];
      for (let i = 0; i < puffs.length; i++) {
        const pf = puffs[i];
        const px = x + pf.dx + sway * (0.65 + i * 0.1);
        const py = baseY + pf.dy + Math.cos(t * 2.1 + i) * 3;
        const lobes = 10;
        const grad = ctx.createRadialGradient(px + pf.rx * 0.35, py - pf.ry * 0.25, 10, px, py, pf.rx * 1.2);
        grad.addColorStop(0, "#3D7048");
        grad.addColorStop(1, "#1C3B29");
        inkShape(
          () => {
            ctx.beginPath();
            for (let k = 0; k < lobes; k++) {
              const a0 = (k / lobes) * Math.PI * 2;
              const a1 = ((k + 1) / lobes) * Math.PI * 2;
              const aMid = (a0 + a1) * 0.5;
              const x0 = px + Math.cos(a0) * pf.rx;
              const y0 = py + Math.sin(a0) * pf.ry;
              const xm = px + Math.cos(aMid) * pf.rx * 1.15;
              const ym = py + Math.sin(aMid) * pf.ry * 1.15;
              const x1 = px + Math.cos(a1) * pf.rx;
              const y1 = py + Math.sin(a1) * pf.ry;
              if (k === 0) ctx.moveTo(x0, y0);
              ctx.quadraticCurveTo(xm, ym, x1, y1);
            }
            ctx.closePath();
          },
          grad,
          4,
        );
      }

      // Drifting detached olive leaves
      const leafCount = Math.floor(14 * clamp01Num(leafFall01));
      for (let i = 0; i < leafCount; i++) {
        const cycle = (t * (0.28 + rand(i * 5 + 1) * 0.24) + rand(i * 5 + 2)) % 1;
        const lx = x + sway + cycle * 420 * windStrength + (rand(i * 5 + 3) - 0.3) * 120;
        const ly = baseY - h * 0.72 + cycle * h * 0.55 + Math.sin(t * 4.5 + i * 2) * 18;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(t * 2.2 + i * 1.3);
        ctx.fillStyle = i % 2 === 0 ? "#E6B450" : "#56A368";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    pathway(xBot, xTop, yBot, yTop, wBot, wTop, fillHex = "#D7B98A", glow01 = 0.4) {
      ctx.save();
      const grad = ctx.createLinearGradient(xTop, yTop, xBot, yBot);
      grad.addColorStop(0, rgbaOf(fillHex, 0.92));
      grad.addColorStop(1, rgbaOf(fillHex, 0.45));
      ctx.beginPath();
      ctx.moveTo(xTop - wTop * 0.5, yTop);
      ctx.lineTo(xTop + wTop * 0.5, yTop);
      ctx.quadraticCurveTo((xTop + xBot) * 0.5 + wBot * 0.28, (yTop + yBot) * 0.5, xBot + wBot * 0.5, yBot);
      ctx.lineTo(xBot - wBot * 0.5, yBot);
      ctx.quadraticCurveTo((xTop + xBot) * 0.5 - wBot * 0.28, (yTop + yBot) * 0.5, xTop - wTop * 0.5, yTop);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = rgbaOf("#FFE6A3", 0.42 * clamp01Num(glow01));
      ctx.lineWidth = 3;
      ctx.stroke();
      if (glow01 > 0.1) {
        glow(xTop, yTop, 180, "#FCD77C", 0.35 * glow01);
      }
      ctx.restore();
    },

    bridge(x1, x2, yBase, archH, build01 = 1, fillHex = "#4B5568") {
      const b = easeOutCubic(clamp01Num(build01));
      const curX2 = lerpNum(x1, x2, b);
      const midX = (x1 + curX2) * 0.5;
      ctx.save();
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x1, yBase + 60);
          ctx.lineTo(x1, yBase);
          ctx.quadraticCurveTo(midX, yBase - archH * b, curX2, yBase);
          ctx.lineTo(curX2, yBase + 60);
          ctx.quadraticCurveTo(midX, yBase - archH * b + 64, x1, yBase + 60);
          ctx.closePath();
        },
        fillHex,
        4.2,
        "#E5B95C",
      );
      ctx.restore();
    },

    tent(x, baseY, scale = 1, windPhase = t * 2.2) {
      const s = clampNum(scale, 0.4, 2.2);
      const flutter = Math.sin(windPhase) * 6 * s;
      ctx.save();
      // Warm interior glow
      glow(x, baseY - 46 * s, 110 * s, "#F8C768", 0.4);
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x - 130 * s, baseY);
          ctx.quadraticCurveTo(x - 62 * s + flutter * 0.5, baseY - 78 * s, x, baseY - 128 * s);
          ctx.quadraticCurveTo(x + 64 * s + flutter, baseY - 76 * s, x + 135 * s, baseY);
          ctx.closePath();
        },
        "#3A2B26",
        4.2,
      );
      // Lit doorway triangle
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x - 32 * s, baseY);
          ctx.lineTo(x, baseY - 82 * s);
          ctx.lineTo(x + 32 * s, baseY);
          ctx.closePath();
        },
        "#F5C563",
        3.2,
      );
      ctx.restore();
    },

    lightShafts(xOrigin, yOrigin, spreadW, length, count = 4, colorHex = "#FDE29B", alpha = 0.24) {
      const n = Math.min(8, Math.max(1, Math.floor(count)));
      const a = clamp01Num(alpha) * (0.88 + 0.12 * Math.sin(t * 1.4) + voice * 0.12);
      ctx.save();
      // Soft atmospheric origin halo so mid-sky light sources blend organically without a hard cut line
      glow(xOrigin, yOrigin + length * 0.06, Math.max(70, spreadW * 0.28), colorHex, a * 0.72);
      for (let i = 0; i < n; i++) {
        const frac = n === 1 ? 0.5 : i / (n - 1);
        const angle = lerpNum(-0.42, 0.42, frac) + Math.sin(t * 0.7 + i) * 0.03;
        const bx = xOrigin + Math.sin(angle) * length;
        const by = yOrigin + Math.cos(angle) * length;
        const bw = (spreadW / n) * 1.35;
        const gx = ctx.createLinearGradient(xOrigin, yOrigin, bx, by);
        gx.addColorStop(0, rgbaOf(colorHex, 0));
        gx.addColorStop(0.14, rgbaOf(colorHex, a));
        gx.addColorStop(0.64, rgbaOf(colorHex, a * 0.34));
        gx.addColorStop(1, rgbaOf(colorHex, 0));
        ctx.fillStyle = gx;
        ctx.beginPath();
        ctx.moveTo(xOrigin - bw * 0.14, yOrigin);
        ctx.lineTo(xOrigin + bw * 0.14, yOrigin);
        ctx.lineTo(bx + bw * 0.68, by);
        ctx.lineTo(bx - bw * 0.68, by);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    hourglass(cx, cy, scale = 1, drain01 = p) {
      const s = clampNum(scale, 0.4, 2.2);
      const d = clamp01Num(drain01);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, 0, 260, "#F5CA68", 0.24 + voice * 0.08);

      // Ornate top & bottom brass caps
      const brass = ctx.createLinearGradient(-120, 0, 120, 0);
      brass.addColorStop(0, "#8C6322");
      brass.addColorStop(0.45, "#F2CF78");
      brass.addColorStop(1, "#7A5218");
      inkShape(() => { ctx.beginPath(); ctx.roundRect(-124, -196, 248, 28, 10); }, brass, 4);
      inkShape(() => { ctx.beginPath(); ctx.roundRect(-124, 168, 248, 28, 10); }, brass, 4);
      // Side pillars
      inkShape(() => { ctx.beginPath(); ctx.rect(-104, -168, 14, 336); }, brass, 3.4);
      inkShape(() => { ctx.beginPath(); ctx.rect(90, -168, 14, 336); }, brass, 3.4);

      // Glass bulbs
      const traceGlass = () => {
        ctx.beginPath();
        ctx.moveTo(-82, -166);
        ctx.bezierCurveTo(-82, -46, -14, -18, -8, 0);
        ctx.bezierCurveTo(-14, 18, -82, 46, -82, 166);
        ctx.lineTo(82, 166);
        ctx.bezierCurveTo(82, 46, 14, 18, 8, 0);
        ctx.bezierCurveTo(14, -18, 82, -46, 82, -166);
        ctx.closePath();
      };
      ctx.save();
      traceGlass();
      ctx.fillStyle = "rgba(186, 224, 255, 0.14)";
      ctx.fill();
      ctx.clip();

      // Top remaining sand
      const topH = lerpNum(138, 12, d);
      ctx.fillStyle = "#E8B64D";
      ctx.beginPath();
      ctx.moveTo(-82, -topH);
      ctx.quadraticCurveTo(0, -topH + 14 * d, 82, -topH);
      ctx.lineTo(8, 0);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();

      // Accumulating bottom sand mound
      const botH = lerpNum(16, 134, d);
      const moundPeakY = 166 - botH * 0.74;

      // Live falling golden sand stream connecting cleanly into mound peak
      if (d < 0.99) {
        const streamEndY = Math.min(165, moundPeakY + 10);
        ctx.strokeStyle = "#FBE08C";
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(0, streamEndY);
        ctx.stroke();
        const streamLen = Math.max(24, streamEndY);
        for (let i = 0; i < 12; i++) {
          const gy = ((t * 230 + i * (streamLen / 12)) % streamLen);
          ctx.fillStyle = "#FFF1B8";
          ctx.beginPath();
          ctx.arc(Math.sin(t * 14 + i) * 2.8, gy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        glow(0, moundPeakY + 2, 22, "#FFE596", 0.55);
      }

      ctx.fillStyle = "#E4AE42";
      ctx.beginPath();
      ctx.moveTo(-82, 166);
      ctx.quadraticCurveTo(0, 166 - botH * 1.45, 82, 166);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Re-trace glass outline + specular reflection
      traceGlass();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-64, -145);
      ctx.quadraticCurveTo(-56, -64, -18, -24);
      ctx.stroke();
      ctx.restore();
    },

    sundial(cx, cy, scale = 1, shadowAngleRad = lerpNum(-1.1, 1.0, p)) {
      const s = clampNum(scale, 0.4, 2.2);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, -40, 250, "#F9D070", 0.25);

      // Perspective stone dial plate
      const plateGrad = ctx.createRadialGradient(-30, -20, 15, 0, 0, 210);
      plateGrad.addColorStop(0, "#E7D5B3");
      plateGrad.addColorStop(1, "#8A7758");
      inkShape(() => { ctx.beginPath(); ctx.ellipse(0, 18, 210, 92, 0, 0, Math.PI * 2); }, "#5A4D38", 4.2);
      inkShape(() => { ctx.beginPath(); ctx.ellipse(0, 0, 210, 92, 0, 0, Math.PI * 2); }, plateGrad, 4.2);

      // Hour tick engravings
      ctx.strokeStyle = "rgba(44, 34, 20, 0.65)";
      ctx.lineWidth = 3;
      for (let i = -5; i <= 5; i++) {
        const a = (i / 6) * Math.PI * 0.85 - Math.PI * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 145, Math.sin(a) * 62);
        ctx.lineTo(Math.cos(a) * 188, Math.sin(a) * 80);
        ctx.stroke();
      }

      // Sweeping dark shadow cast by gnomon
      const sx = Math.cos(shadowAngleRad - Math.PI * 0.5) * 172;
      const sy = Math.sin(shadowAngleRad - Math.PI * 0.5) * 74;
      ctx.fillStyle = "rgba(18, 16, 22, 0.52)";
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(10, 8);
      ctx.lineTo(sx, sy);
      ctx.closePath();
      ctx.fill();

      // Brass gnomon fin
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-14, 10);
          ctx.lineTo(14, 10);
          ctx.lineTo(0, -124);
          ctx.closePath();
        },
        "#E5B95C",
        3.8,
      );
      ctx.restore();
    },

    mushaf(cx, cy, scale = 1, open01 = 1, pageTurnCycle = t * 0.55) {
      const s = clampNum(scale, 0.4, 2.2);
      const op = clamp01Num(open01);
      const turn = ((pageTurnCycle % 1) + 1) % 1;
      const turnE = easeInOutCubic(turn);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, -60, 290, "#FCE299", 0.36 * op + voice * 0.08);

      // Carved wooden rehal X-stand
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-145, 130);
          ctx.lineTo(120, -45);
          ctx.lineTo(140, -24);
          ctx.lineTo(-115, 130);
          ctx.closePath();
        },
        "#5A361E",
        4,
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(145, 130);
          ctx.lineTo(-120, -45);
          ctx.lineTo(-140, -24);
          ctx.lineTo(115, 130);
          ctx.closePath();
        },
        "#734729",
        4,
      );

      // Open Mushaf pages
      const spread = lerpNum(40, 175, op);
      // Left page
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(0, 14);
          ctx.quadraticCurveTo(-spread * 0.52, -32, -spread, -14);
          ctx.lineTo(-spread - 12, -96);
          ctx.quadraticCurveTo(-spread * 0.52, -118, 0, -64);
          ctx.closePath();
        },
        "#FAF0D7",
        3.6,
      );
      // Right page
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(0, 14);
          ctx.quadraticCurveTo(spread * 0.52, -32, spread, -14);
          ctx.lineTo(spread + 12, -96);
          ctx.quadraticCurveTo(spread * 0.52, -118, 0, -64);
          ctx.closePath();
        },
        "#F5E6C4",
        3.6,
      );

      // Pure decorative golden ornamental frame lines (ZERO gibberish letters!)
      ctx.strokeStyle = "rgba(196, 148, 52, 0.58)";
      ctx.lineWidth = 2.4;
      for (const side of [-1, 1]) {
        for (let r = 0; r < 4; r++) {
          const ry = -80 + r * 18;
          ctx.beginPath();
          ctx.moveTo(side * 22, ry + 8);
          ctx.quadraticCurveTo(side * spread * 0.52, ry - 12, side * (spread - 24), ry - 2);
          ctx.stroke();
        }
      }

      // Live curved Bezier turning page flipping right -> left
      if (op > 0.4) {
        const px = lerpNum(spread * 0.92, -spread * 0.92, turnE);
        const liftY = Math.sin(turnE * Math.PI) * 95;
        inkShape(
          () => {
            ctx.beginPath();
            ctx.moveTo(0, 12);
            ctx.quadraticCurveTo(px * 0.5, -28 - liftY * 0.55, px, -16 - liftY);
            ctx.lineTo(px * 1.04, -96 - liftY);
            ctx.quadraticCurveTo(px * 0.5, -116 - liftY * 0.55, 0, -64);
            ctx.closePath();
          },
          "#FFF8E6",
          3.2,
        );
      }
      ctx.restore();
    },

    scale(cx, cy, scaleVal = 1, tiltRad = Math.sin(t * 1.4) * 0.16) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      const tilt = clampNum(tiltRad, -0.42, 0.42);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, -60, 260, "#F6CA65", 0.24);

      // Pedestal & center column
      inkShape(() => { ctx.beginPath(); ctx.roundRect(-84, 146, 168, 28, 8); }, "#C6973F", 4);
      inkShape(() => { ctx.beginPath(); ctx.rect(-12, -135, 24, 285); }, "#DFB357", 4);

      // Tilting beam
      const lx = -Math.cos(tilt) * 165;
      const ly = -124 - Math.sin(tilt) * 165;
      const rx = Math.cos(tilt) * 165;
      const ry = -124 + Math.sin(tilt) * 165;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();
      ctx.strokeStyle = "#F0C869";
      ctx.lineWidth = 7;
      ctx.stroke();

      // Two hanging pans
      const drawPan = (px: number, py: number, glowing: boolean) => {
        const panY = py + 128;
        ctx.strokeStyle = "#D4A84F";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 52, panY);
        ctx.moveTo(px, py);
        ctx.lineTo(px + 52, panY);
        ctx.stroke();
        if (glowing) glow(px, panY - 12, 74, "#FFE28A", 0.55);
        inkShape(
          () => {
            ctx.beginPath();
            ctx.moveTo(px - 58, panY);
            ctx.quadraticCurveTo(px, panY + 34, px + 58, panY);
            ctx.closePath();
          },
          "#D9AA4E",
          3.8,
        );
      };
      drawPan(lx, ly, tilt < 0);
      drawPan(rx, ry, tilt >= 0);
      ctx.restore();
    },

    chains(x1, y1, x2, y2, break01 = 0) {
      const br = clamp01Num(break01);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const angle = Math.atan2(dy, dx);
      const links = Math.max(5, Math.min(18, Math.round(dist / 52)));
      const midIdx = Math.floor(links * 0.5);
      const snap = clamp01Num((br - 0.38) / 0.62);
      const strainShake = br < 0.42 ? Math.sin(t * 36) * (6 * br) : 0;

      ctx.save();
      for (let i = 0; i < links; i++) {
        const frac = i / (links - 1);
        let lx = lerpNum(x1, x2, frac);
        let ly = lerpNum(y1, y2, frac) + strainShake * Math.sin(frac * Math.PI);
        let lRot = angle;
        if (snap > 0) {
          const isLeft = i < midIdx;
          const distMid = Math.abs(i - midIdx) / Math.max(1, midIdx);
          const fall = easeOutCubic(snap) * (1 - distMid * 0.65);
          lx += (isLeft ? -1 : 1) * fall * 95;
          ly += fall * fall * 240;
          lRot += (isLeft ? -1 : 1) * fall * 1.15;
        }
        if (snap > 0.08 && i === midIdx) continue;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(lRot);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.roundRect(-24, -12, 48, 24, 12);
        ctx.stroke();
        ctx.strokeStyle = i === midIdx && br > 0.2 ? "#FFD479" : "#6A7485";
        ctx.lineWidth = 6.5;
        ctx.stroke();
        ctx.restore();
      }

      // Snap flash & golden sparks at break point
      if (snap > 0.02 && snap < 0.85) {
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5;
        glow(mx, my, lerpNum(40, 240, snap), "#FFE082", (1 - snap) * 0.9);
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2 + 0.3;
          const r = snap * lerpNum(80, 260, rand(k * 7 + 1));
          ctx.fillStyle = rgbaOf("#FFE082", 1 - snap);
          ctx.beginPath();
          ctx.arc(mx + Math.cos(a) * r, my + Math.sin(a) * r + snap * snap * 70, 5 * (1 - snap * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    },

    waterRipples(cx, cy, maxR = 260, count = 5, dropProgress01 = (t * 0.75) % 1) {
      const n = Math.min(10, Math.max(2, Math.floor(count)));
      const dp = ((dropProgress01 % 1) + 1) % 1;
      ctx.save();
      // Falling sparkling droplet hitting center
      if (dp < 0.35) {
        const df = dp / 0.35;
        const dy = lerpNum(cy - 340, cy, df * df);
        glow(cx, dy, 28, "#BCEBFF", 0.55);
        ctx.fillStyle = "#E6F8FF";
        ctx.beginPath();
        ctx.moveTo(cx, dy - 18);
        ctx.quadraticCurveTo(cx + 9, dy, cx, dy + 8);
        ctx.quadraticCurveTo(cx - 9, dy, cx, dy - 18);
        ctx.fill();
      }
      // Expanding perspective concentric ripples
      for (let i = 0; i < n; i++) {
        const rf = ((t * 0.45 + i / n) % 1 + 1) % 1;
        const rx = lerpNum(14, maxR, easeOutCubic(rf));
        const ry = rx * 0.32;
        ctx.strokeStyle = rgbaOf("#AEE5FF", (1 - rf) * 0.72);
        ctx.lineWidth = lerpNum(4.5, 1.4, rf);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },

    scroll(cx, cy, scaleVal = 1, unroll01 = easeOutCubic(p)) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      const u = clamp01Num(unroll01);
      const halfH = lerpNum(28, 175, u);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, 0, 240, "#F8D788", 0.25 * u);

      // Parchment body
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(-135, -halfH, 270, halfH * 2);
        },
        "#F5E4BE",
        4,
      );
      // Decorative geometric gold borders (no unreadable gibberish letters)
      ctx.strokeStyle = "rgba(182, 134, 48, 0.6)";
      ctx.lineWidth = 3;
      ctx.strokeRect(-114, -halfH + 22, 228, Math.max(8, halfH * 2 - 44));
      const lines = Math.floor(u * 5);
      for (let i = 0; i < lines; i++) {
        const ly = -halfH + 56 + i * 48;
        if (ly > halfH - 36) break;
        ctx.beginPath();
        ctx.moveTo(-84, ly);
        ctx.lineTo(84, ly);
        ctx.stroke();
      }
      // Wooden rollers
      inkShape(() => { ctx.beginPath(); ctx.roundRect(-162, -halfH - 18, 324, 34, 14); }, "#704224", 4);
      inkShape(() => { ctx.beginPath(); ctx.roundRect(-162, halfH - 16, 324, 34, 14); }, "#704224", 4);
      ctx.restore();
    },

    geometricStar(cx, cy, radius, rotRad = t * 0.28, unfold01 = 1, colorHex = "#F4CA64") {
      const r = clampNum(radius, 36, 420) * easeOutCubic(clamp01Num(unfold01));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotRad);
      glow(0, 0, r * 1.45, colorHex, 0.26 + voice * 0.08);
      // 8-point Rub el-Hizb interlocking squares + inner star
      for (let sq = 0; sq < 2; sq++) {
        ctx.save();
        ctx.rotate((sq * Math.PI) / 4);
        ctx.strokeStyle = rgbaOf(colorHex, 0.9);
        ctx.lineWidth = 5.5;
        ctx.strokeRect(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36);
        ctx.restore();
      }
      // 12-point inner rosette
      ctx.strokeStyle = rgbaOf("#FFF1C2", 0.72);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rad = i % 2 === 0 ? r * 0.96 : r * 0.48;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    },

    shield(cx, cy, scaleVal = 1, pulse01 = 0.5) {
      const s = clampNum(scaleVal, 0.4, 2.2) * (1 + Math.sin(t * 2.6) * 0.025 + pulse01 * 0.04);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, 0, 220, "#68E3B5", 0.34 + pulse01 * 0.16);
      const grad = ctx.createLinearGradient(-110, -140, 110, 150);
      grad.addColorStop(0, "#1D5E4A");
      grad.addColorStop(0.55, "#113B32");
      grad.addColorStop(1, "#0B2420");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(0, -146);
          ctx.lineTo(118, -94);
          ctx.quadraticCurveTo(116, 48, 0, 154);
          ctx.quadraticCurveTo(-116, 48, -118, -94);
          ctx.closePath();
        },
        grad,
        4.6,
        "#F2C96B",
      );
      // Inner golden octagonal star
      ctx.strokeStyle = "#F5CF74";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -6, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },

    heartVessel(cx, cy, scaleVal = 1, purify01 = p) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      const clean = easeInOutCubic(clamp01Num(purify01));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, 0, lerpNum(120, 320, clean), "#FCD977", lerpNum(0.12, 0.62, clean) + voice * 0.1);

      // Ornate Islamic teardrop/medallion mirror-heart vessel
      const traceVessel = () => {
        ctx.beginPath();
        ctx.moveTo(0, -155);
        ctx.bezierCurveTo(135, -75, 138, 70, 0, 158);
        ctx.bezierCurveTo(-138, 70, -135, -75, 0, -155);
        ctx.closePath();
      };

      // Blend from dark rusted iron -> radiant polished gold
      const g = ctx.createRadialGradient(-24, -40, 18, 0, 0, 165);
      g.addColorStop(0, clean > 0.4 ? "#FFF2BE" : "#6D5446");
      g.addColorStop(0.55, clean > 0.4 ? "#E5B44D" : "#3E2D28");
      g.addColorStop(1, clean > 0.4 ? "#8B5E1A" : "#1F1818");
      inkShape(traceVessel, g, 4.8, "#F8D57A");

      // Dissolving rust patches retreating downward as purify01 rises
      if (clean < 0.94) {
        ctx.save();
        traceVessel();
        ctx.clip();
        ctx.fillStyle = rgbaOf("#4A2C22", (1 - clean) * 0.85);
        const rustTop = lerpNum(-160, 165, clean);
        ctx.fillRect(-160, rustTop, 320, 340);
        // Glowing cleansing wave line
        ctx.strokeStyle = "#FFF1B8";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-150, rustTop);
        ctx.quadraticCurveTo(0, rustTop - 22 + Math.sin(t * 6) * 8, 150, rustTop);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    seedToSprout(cx, baseY, scaleVal = 1, grow01 = p) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      const g = clamp01Num(grow01);
      const stemH = lerpNum(12, 230, easeOutCubic(g)) * s;
      const sway = Math.sin(t * 2.2) * 10 * s * g;
      ctx.save();
      glow(cx, baseY - stemH * 0.6, 170 * s * g, "#6EE7B7", 0.32 * g);
      // Soil mound
      inkShape(
        () => {
          ctx.beginPath();
          ctx.ellipse(cx, baseY + 8 * s, 96 * s, 28 * s, 0, Math.PI, Math.PI * 2);
          ctx.closePath();
        },
        "#3D2B1F",
        4,
      );
      // Growing curved stem
      ctx.strokeStyle = INK;
      ctx.lineWidth = 11 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.quadraticCurveTo(cx + sway * 0.5, baseY - stemH * 0.5, cx + sway, baseY - stemH);
      ctx.stroke();
      ctx.strokeStyle = "#48B56A";
      ctx.lineWidth = 6 * s;
      ctx.stroke();

      // Unfurling leaves
      const leafP = clamp01Num((g - 0.25) / 0.75);
      if (leafP > 0.02) {
        const pairs = [0.48, 0.78, 0.98];
        for (let i = 0; i < pairs.length; i++) {
          const lp = clamp01Num((leafP - i * 0.18) / 0.55);
          if (lp <= 0.01) continue;
          const ly = baseY - stemH * pairs[i];
          const lx = cx + sway * pairs[i];
          const lw = (54 - i * 8) * s * easeOutBackNum(lp);
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(dir * (0.48 - lp * 0.14));
            inkShape(
              () => {
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(dir * lw * 0.55, -lw * 0.45, dir * lw, -lw * 0.12);
                ctx.quadraticCurveTo(dir * lw * 0.52, lw * 0.32, 0, 0);
                ctx.closePath();
              },
              "#54C276",
              3.2,
            );
            ctx.restore();
          }
        }
      }
      ctx.restore();
    },

    boat(x, waterY, scaleVal = 1, bobPhase = t * 2.1, sailFill01 = 0.85) {
      const s = clampNum(scaleVal, 0.35, 2.0);
      const bobY = Math.sin(bobPhase) * 9 * s;
      const roll = Math.cos(bobPhase) * 0.055;
      const billow = lerpNum(18, 62, clamp01Num(sailFill01)) * s;
      ctx.save();
      ctx.translate(x, waterY + bobY);
      ctx.rotate(roll);
      // Wooden hull
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-132 * s, -22 * s);
          ctx.lineTo(138 * s, -34 * s);
          ctx.quadraticCurveTo(96 * s, 26 * s, 56 * s, 26 * s);
          ctx.lineTo(-76 * s, 26 * s);
          ctx.quadraticCurveTo(-112 * s, 20 * s, -132 * s, -22 * s);
          ctx.closePath();
        },
        "#5B361E",
        4.2,
      );
      // Mast
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8 * s;
      ctx.beginPath();
      ctx.moveTo(-10 * s, -24 * s);
      ctx.lineTo(-10 * s, -238 * s);
      ctx.stroke();
      // Lateen cream sail billowing in wind
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-10 * s, -228 * s);
          ctx.quadraticCurveTo(billow, -138 * s, 118 * s, -54 * s);
          ctx.quadraticCurveTo(28 * s, -68 * s, -10 * s, -48 * s);
          ctx.closePath();
        },
        "#F5E9CE",
        3.8,
      );
      ctx.restore();
    },

    key(cx, cy, scaleVal = 1, turn01 = p) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      const rot = lerpNum(-0.45, 0.45, easeInOutCubic(clamp01Num(turn01)));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(s, s);
      glow(0, 0, 210, "#FCE08B", 0.34 + clamp01Num(turn01) * 0.25);
      // Ornate bow ring
      ctx.strokeStyle = INK;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(-92, 0, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#F0C45C";
      ctx.lineWidth = 13;
      ctx.stroke();
      // Shaft & Islamic geometric bit teeth
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(-48, -10, 212, 20, 8);
          ctx.rect(96, 8, 18, 42);
          ctx.rect(134, 8, 18, 52);
        },
        "#EAB94F",
        4,
      );
      ctx.restore();
    },

    prayerMat(cx, y, scaleVal = 1, glow01 = 0.35) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      ctx.save();
      if (glow01 > 0.05) glow(cx, y, 220 * s, "#F9D67A", 0.24 * glow01);
      // Perspective woven prayer rug (strictly ZERO tasbih / prayer beads!)
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - 110 * s, y - 48 * s);
          ctx.lineTo(cx + 110 * s, y - 48 * s);
          ctx.lineTo(cx + 168 * s, y + 54 * s);
          ctx.lineTo(cx - 168 * s, y + 54 * s);
          ctx.closePath();
        },
        "#1A5947",
        4,
        "#E5B95C",
      );
      // Inner mihrab border motif
      ctx.strokeStyle = "#E9C46A";
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(cx - 88 * s, y - 34 * s);
      ctx.lineTo(cx + 88 * s, y - 34 * s);
      ctx.lineTo(cx + 134 * s, y + 40 * s);
      ctx.lineTo(cx - 134 * s, y + 40 * s);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    },

    candle(cx, cy, scaleVal = 1, flickerPhase = t * 8.5) {
      const s = clampNum(scaleVal, 0.4, 2.2);
      const flick = Math.sin(flickerPhase) * 4 * s;
      ctx.save();
      glow(cx, cy - 88 * s, 210 * s, "#FFCE67", 0.46 + voice * 0.12);
      // Wax pillar candle
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(cx - 26 * s, cy - 52 * s, 52 * s, 118 * s, 8 * s);
        },
        "#F5E8CE",
        3.8,
      );
      // Flame teardrop
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx, cy - 54 * s);
          ctx.bezierCurveTo(cx + 22 * s, cy - 72 * s, cx + 14 * s + flick, cy - 104 * s, cx + flick * 0.8, cy - 122 * s);
          ctx.bezierCurveTo(cx - 14 * s + flick, cy - 104 * s, cx - 22 * s, cy - 72 * s, cx, cy - 54 * s);
          ctx.closePath();
        },
        "#FFD56B",
        2.8,
      );
      glow(cx + flick * 0.3, cy - 84 * s, 18 * s, "#FFFFFF", 0.85);
      ctx.restore();
    },

    rain(intensity = 0.75, angleRad = 0.22, colorHex = "#A7C8EB") {
      const count = Math.floor(clampNum(intensity, 0.1, 1.5) * 90);
      const dx = Math.sin(angleRad) * 62;
      const dy = Math.cos(angleRad) * 62;
      ctx.save();
      ctx.strokeStyle = rgbaOf(colorHex, 0.44);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (let i = 0; i < count; i++) {
        const speed = 1300 + rand(i * 5 + 1) * 700;
        const rx = ((rand(i * 5 + 2) * (W + 400) + t * speed * Math.sin(angleRad)) % (W + 400)) - 200;
        const ry = ((rand(i * 5 + 3) * (H + 300) + t * speed) % (H + 300)) - 150;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + dx, ry + dy);
        ctx.stroke();
      }
      ctx.restore();
    },

    lightning(progress01: number, x = 540) {
      const flash = Math.exp(-Math.pow((clamp01Num(progress01) - 0.5) * 9, 2));
      if (flash < 0.05) return;
      ctx.save();
      ctx.fillStyle = rgbaOf("#E0F2FE", flash * 0.28);
      ctx.fillRect(-200, -200, W + 400, H + 400);
      ctx.strokeStyle = rgbaOf("#F8FAFC", flash * 0.95);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      let bx = x;
      let by = 180;
      ctx.moveTo(bx, by);
      for (let seg = 1; seg <= 7; seg++) {
        bx += (seg % 2 === 0 ? -1 : 1) * lerpNum(28, 72, rand(seg * 19));
        by += 125;
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
      ctx.restore();
    },

    particles(kind, count = 28, colorHex = "#FDE29B", yMin = 380, yMax = 1640) {
      const n = Math.min(90, Math.max(4, Math.floor(count)));
      ctx.save();
      for (let i = 0; i < n; i++) {
        const r1 = rand(i * 13 + 1);
        const r2 = rand(i * 13 + 2);
        const r3 = rand(i * 13 + 3);
        const spanY = Math.max(120, yMax - yMin);
        let px = lerpNum(-40, W + 40, r1);
        let py = yMin + r2 * spanY;
        const speed = 42 + r3 * 88;

        if (kind === "rising_motes" || kind === "golden_sparks") {
          py = yMax - (((r2 * spanY + t * speed) % spanY + spanY) % spanY);
          px += Math.sin(t * (1.2 + r3 * 1.5) + i) * 32;
          const rad = kind === "golden_sparks" ? lerpNum(2.5, 6.2, r3) : lerpNum(3, 8, r3);
          glow(px, py, rad * 3.4, colorHex, 0.42 + voice * 0.16);
          ctx.fillStyle = rgbaOf(colorHex, 0.85);
          ctx.beginPath();
          ctx.arc(px, py, rad * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === "wind_leaves") {
          px = (((r1 * (W + 300) + t * (160 + r3 * 140)) % (W + 300)) - 150);
          py = yMin + ((r2 * spanY + Math.sin(t * 2.8 + i) * 64 + spanY) % spanY);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t * 2.5 + i);
          ctx.fillStyle = i % 2 === 0 ? colorHex : "#4EA064";
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          // dust_drift / rain_mist
          px = (((r1 * (W + 240) + t * (28 + r3 * 36)) % (W + 240)) - 120);
          py += Math.sin(t * 1.1 + i) * 24;
          const rad = lerpNum(4, 14, r3);
          ctx.fillStyle = rgbaOf(colorHex, 0.22);
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    },

    glow,
    inkShape,

    actor(x, floorY, scaleVal, action, actorOpts = {}) {
      // HARD SALAFI RUNTIME LOCK: never render any human silhouette on symbolic-only beats!
      if (!allowActor) return;
      const safeAction: Sabr2DActionId =
        action === "cradle_light" && !allowBirthTopic ? "stand_humble" : action;
      drawSabr2DStickman(ctx, {
        x: clampNum(x, 120, W - 120),
        floorY: clampNum(floorY, 920, H - 140),
        scale: clampNum(scaleVal, 0.55, 1.48),
        facing: actorOpts.facing === -1 ? -1 : 1,
        tSec: t,
        beatProgress01: p,
        style: actorOpts.style || "cel_outlined",
        action: safeAction,
        prop: actorOpts.prop || "none",
        kufiColor: actorOpts.kufiColor || "gold",
        voiceEnergy: voice,
        drawReflection: Boolean(actorOpts.drawReflection),
      });
    },
  };

  return api;
}

/**
 * Concise API reference injected into the Gemini 60fps Live Animation Coder system prompt.
 */
export const SABR_LIVE_API_PROMPT_REFERENCE = `
=== SABR 2D LIVE 60FPS CANVAS API (1080x1920 @ 60fps, @sabr.stories4 Graphic-Novel Style) ===
Your function body receives: (ctx, api, p, t, voice)
  - p: normalized beat progress 0..1 (smoothly advances 0.0 -> 1.0 over the beat)
  - t: continuous elapsed seconds (for waves, rain, wind, flames, particles, stars)
  - voice: 0..1 live narrator voice energy (subtle glow/pulse accent)
  - Canvas size: api.W = 1080, api.H = 1920, api.CX = 540, api.CY = 960
  - SAFE LAYOUT: Keep y = 0..470 open atmospheric sky/dark arch so top white+gold Bulgarian captions stay crystal clear! Place hero visual storytelling across y = 520..1580!

MATH & DETERMINISTIC PRNG (NEVER use Math.random()!):
  api.clamp(v,lo,hi), api.clamp01(v), api.lerp(a,b,u), api.smoothstep(u), api.easeOut(u), api.easeInOut(u), api.easeOutBack(u), api.range(p,start,end), api.sin(x), api.cos(x), api.rand(idx)

CAMERA (call ONCE at top before drawing):
  api.camera(zoom, panX, panY, rotDeg)  // e.g. api.camera(api.lerp(1.0, 1.09, api.easeInOut(p)), api.lerp(-18, 18, p), 0, 0)

SKIES, CELESTIAL, HORIZONS & GROUNDS (ALWAYS call api.sky(...) first for full-bleed opaque backdrop!):
  api.sky(topHex, midHex, botHex, horizonGlowHex?, horizonY?)
  api.celestial("crescent"|"full_moon"|"dawn_sun"|"zenith_radiance", x, y, r, alpha?)
  api.stars(count, seedOffset?, maxY?, alpha?)
  api.clouds(count, yBase, speed, fillHex?, rimHex?, alpha?)
  api.horizon("mountains"|"dunes"|"hills"|"mosque_skyline"|"sea_waves"|"cliff_ridge"|"cypress_garden", yBase, fillHex, rimHex?, seedOffset?)
  api.ground(yTop, fillHex, accentHex?, "meadow_grass"|"desert_sand"|"stone_courtyard"|"marble_tiles"|"water_mirror"|"dark_void"|"mountain_path"|"cracked_earth", vitality01?)

ARCHITECTURE & LANDSCAPE:
  api.arch(cx, baseY, w, h, { wallHex?, trimHex?, innerTopHex?, innerBotHex?, doorOpen01?, glowHex?, glowAlpha? })
  api.pillar(x, baseY, w, h, fillHex?, rimHex?)
  api.hangingLantern(x, topY, chainLen, scale?, swayAmp?)   // Architectural mosque lantern (NEVER Aladdin oil lamp!)
  api.oliveTree(x, baseY, height, windStrength?, leafFall01?)
  api.pathway(xBot, xTop, yBot, yTop, wBot, wTop, fillHex?, glow01?)
  api.bridge(x1, x2, yBase, archH, build01?, fillHex?)
  api.tent(x, baseY, scale?, windPhase?)
  api.lightShafts(xOrigin, yOrigin, spreadW, length, count?, colorHex?, alpha?)

LIVING 60FPS FOCAL METAPHORS (100% Salafi Halal):
  api.hourglass(cx, cy, scale?, drain01?)
  api.sundial(cx, cy, scale?, shadowAngleRad?)
  api.mushaf(cx, cy, scale?, open01?, pageTurnCycle?)
  api.scale(cx, cy, scale?, tiltRad?)
  api.chains(x1, y1, x2, y2, break01?)
  api.waterRipples(cx, cy, maxR?, count?, dropProgress01?)
  api.scroll(cx, cy, scale?, unroll01?)
  api.geometricStar(cx, cy, radius, rotRad?, unfold01?, colorHex?)
  api.shield(cx, cy, scale?, pulse01?)
  api.heartVessel(cx, cy, scale?, purify01?)   // Dark rusted iron -> glowing golden purity
  api.seedToSprout(cx, baseY, scale?, grow01?)
  api.boat(x, waterY, scale?, bobPhase?, sailFill01?)
  api.key(cx, cy, scale?, turn01?)
  api.prayerMat(cx, y, scale?, glow01?)
  api.candle(cx, cy, scale?, flickerPhase?)

WEATHER, EFFECTS & CUSTOM BESPOKE ART:
  api.rain(intensity?, angleRad?, colorHex?)
  api.lightning(progress01, x?)
  api.particles("rising_motes"|"golden_sparks"|"wind_leaves"|"dust_drift"|"rain_mist", count?, colorHex?, yMin?, yMax?)
  api.glow(x, y, radius, colorHex, alpha?)
  api.inkShape(() => { ctx.beginPath(); ... }, fillStyle, strokeWidth?, rimHex?) // Draw ANY unique bespoke custom cel-shaded object with bold #15141A graphic-novel outlines!

MINIMALIST FACELESS 2D ACTOR (ONLY when allowActor === TRUE! NEVER call when allowActor === FALSE!):
  api.actor(x, floorY, scale, "walk_storm"|"shield_wind"|"walk_suitcase"|"sit_bench_wait"|"stand_humble"|"salah_ruku_sujood"|"dua_raised"|"climb_burden"|"lantern_walk"|"read_mushaf"|"turn_from_phone", { facing?: 1|-1, prop?: "none"|"umbrella_briefcase"|"umbrella_only"|"briefcase"|"suitcase"|"glowing_light"|"lantern"|"mushaf"|"prayer_mat"|"burden_stone"|"phone_distraction", kufiColor?: "gold"|"terracotta"|"teal"|"emerald"|"none", style?: "cel_outlined"|"void_glow", drawReflection?: boolean })
`.trim();
