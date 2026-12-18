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
  drawSabr2DLiveKinematicActor,
  solveSabr2DStickmanSkeleton,
  isSabrSalahAction,
  isSabrWalkingAction,
  computeSabrZeroSlipWalkPlacement,
  getSabrDefaultStepHz,
  SABR_STEP_STRIDE_LOCAL,
  type Sabr2DActionId,
  type Sabr2DGarmentColor,
  type Sabr2DGarmentMode,
  type Sabr2DKufiColor,
  type Sabr2DLiveActorAnchors,
  type Sabr2DLiveKinematicPose,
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

export type SabrLiveForegroundKind =
  | "arch_frame"
  | "olive_branches"
  | "cliff_silhouette"
  | "colonnade_pillars"
  | "desert_rocks"
  | "mist_veil";

export type SabrLiveActorAction = Exclude<Sabr2DActionId, "cradle_light">;

export interface SabrLiveApiOptions {
  p: number;
  t: number;
  voice: number;
  pulse?: number;
  beatSeed: number;
  allowActor: boolean;
  allowBirthTopic?: boolean;
  beatDurationSec?: number;
  staticActorX?: boolean;
  detectedWalkSpan?: { startX: number; endX: number };
  onCameraApplied?: () => void;
  onActorHeadRendered?: (headBox: {
    x: number;
    y: number;
    r: number;
    hasKufi?: boolean;
    style?: string;
  }) => void;
}

export interface SabrLiveCanvasApi {
  readonly W: number;
  readonly H: number;
  readonly CX: number;
  readonly CY: number;
  readonly INK: string;
  readonly allowActor: boolean;
  /** 0..1 speech word-onset emphasis pulse (Kalima-Sync) */
  readonly pulse: number;
  /** 0..1 smooth 60fps organic breathing wave */
  readonly breath: number;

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

  // 2.5D Multi-plane camera & parallax depth layers (centered at 540, 960)
  camera: (zoom: number, panX?: number, panY?: number, rotDeg?: number) => void;
  layer: (depth: number, drawFn: () => void) => void;

  // Skies, celestial bodies, clouds, horizons, atmospheric haze & grounds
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
  atmosphereHaze: (
    yCenter: number,
    height?: number,
    colorHex?: string,
    alpha?: number,
  ) => void;
  ground: (
    yTop: number,
    fillHex: string,
    accentHex?: string,
    style?: SabrLiveGroundStyle,
    vitality01?: number,
  ) => void;

  // Architectural & landscape set-pieces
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
      fullWall?: boolean;
    },
  ) => void;
  courtyardArcade: (
    yBase: number,
    archCount?: number,
    wallHex?: string,
    trimHex?: string,
    glowHex?: string,
  ) => void;
  mihrab: (
    cx: number,
    baseY: number,
    scale?: number,
    glow01?: number,
  ) => void;
  minaret: (
    x: number,
    baseY: number,
    height?: number,
    glow01?: number,
  ) => void;
  fountain: (
    cx: number,
    baseY: number,
    scale?: number,
    flow01?: number,
  ) => void;
  lecternTable: (
    cx: number,
    baseY: number,
    width?: number,
    height?: number,
    woodHex?: string,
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
    showPlinth?: boolean,
  ) => void;
  qalamScroll: (
    cx: number,
    cy: number,
    scale?: number,
    write01?: number,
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

  // Foreground 2.5D framing, bokeh, weather, glow & bespoke custom vector art
  foreground: (
    kind: SabrLiveForegroundKind,
    darkHex?: string,
    rimHex?: string,
  ) => void;
  bokeh: (count?: number, colorHex?: string, alpha?: number) => void;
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

  // Strictly Salafi-gated faceless minimalist 2D cloaked silhouette actor
  actor: (
    x: number,
    floorY: number,
    scale: number,
    action: SabrLiveActorAction | "cradle_light",
    opts?: {
      facing?: 1 | -1;
      prop?: Sabr2DPropId;
      kufiColor?: Sabr2DKufiColor;
      garmentColor?: Sabr2DGarmentColor;
      garmentMode?: Sabr2DGarmentMode;
      walkStartX?: number;
      walkEndX?: number;
      style?: Sabr2DRenderStyle;
      drawReflection?: boolean;
    },
  ) => void;

  /**
   * 100% LIVE parametric 2-bone IK faceless actor (ZERO canned/pre-recorded actions!).
   * Returns exact world joint anchors (`frontHand`, `backHand`, `shoulder`, `head`, `pelvis`)
   * so custom live-drawn props lock directly onto the character's hands!
   */
  poseActor: (
    x: number,
    floorY: number,
    scale: number,
    pose: Sabr2DLiveKinematicPose,
    opts?: {
      facing?: 1 | -1;
      kufiColor?: Sabr2DKufiColor;
      garmentColor?: Sabr2DGarmentColor;
      garmentMode?: Sabr2DGarmentMode;
      style?: Sabr2DRenderStyle;
      drawReflection?: boolean;
    },
  ) => Sabr2DLiveActorAnchors | null;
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
  const pulse = clamp01Num(opts.pulse ?? voice * 0.65);
  const breath = 0.5 + 0.5 * Math.sin(t * 1.45);
  const beatSeed = Math.floor(opts.beatSeed || 1);
  const allowActor = Boolean(opts.allowActor);
  const allowBirthTopic = Boolean(opts.allowBirthTopic);
  const beatDurationSec = Math.max(1.2, Number(opts.beatDurationSec) || 3.1);
  let cameraApplied = false;
  let camZoom = 1;
  let camPanX = 0;
  let camPanY = 0;
  let inExplicitLayer = false;

  const rand = (index: number) => hash01(beatSeed * 131.7 + index * 17.31 + 0.5);

  let activeLayerOffsetX = 0;
  let activeLayerOffsetY = 0;
  let activeLayerZoom = 1;

  /**
   * Multi-plane 2.5D parallax depth helper relative to the active `depth = 1.0` hero stage.
   * `depth < 1` = distant background (moves slower), `depth = 1` = hero stage, `depth > 1` = close foreground (glides faster).
   */
  const withParallaxDepth = (depth: number, drawFn: () => void, isExplicit = false) => {
    const d = clampNum(depth, 0, 1.75);
    const prevExplicit = inExplicitLayer;
    const prevLayerOffsetX = activeLayerOffsetX;
    const prevLayerOffsetY = activeLayerOffsetY;
    const prevLayerZoom = activeLayerZoom;
    if (isExplicit) inExplicitLayer = true;
    ctx.save();
    if (Math.abs(d - 1) > 0.01) {
      // Combine active camera pan with subtle continuous 2.5D drift so foreground/background separate organically at 60fps
      const driftX = lerpNum(-22, 22, p) + Math.sin(t * 0.68 + beatSeed * 0.17) * 4.5;
      const driftY = Math.cos(t * 0.54 + beatSeed * 0.23) * 2.5;
      const effPanX = cameraApplied ? camPanX + driftX * 0.45 : driftX;
      const effPanY = cameraApplied ? camPanY + driftY * 0.45 : driftY;
      const offsetX = (d - 1) * effPanX;
      const offsetY = (d - 1) * effPanY * 0.72;
      const relZoom = cameraApplied
        ? clampNum(lerpNum(1, camZoom, d) / Math.max(0.5, camZoom), 0.86, 1.24)
        : clampNum(1 + (d - 1) * 0.06, 0.92, 1.14);

      ctx.translate(W * 0.5 + offsetX, H * 0.5 + offsetY);
      ctx.scale(relZoom, relZoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      activeLayerOffsetX = prevLayerOffsetX + offsetX * prevLayerZoom;
      activeLayerOffsetY = prevLayerOffsetY + offsetY * prevLayerZoom;
      activeLayerZoom = prevLayerZoom * relZoom;
    }
    try {
      drawFn();
    } finally {
      ctx.restore();
      inExplicitLayer = prevExplicit;
      activeLayerOffsetX = prevLayerOffsetX;
      activeLayerOffsetY = prevLayerOffsetY;
      activeLayerZoom = prevLayerZoom;
    }
  };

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
    ctx.beginPath();
    drawPathFn();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeWidth > 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = clampNum(strokeWidth, 1, 14);
      ctx.stroke();
    }
    if (rimHex) {
      ctx.strokeStyle = rgbaOf(rimHex, 0.55);
      ctx.lineWidth = Math.max(1.5, strokeWidth * 0.55);
      ctx.stroke();
    }
    ctx.restore();
  };

  let camRot = 0;
  let drewScenePrayerMat = false;

  const reportHeadToScreen = (
    wx: number,
    wy: number,
    wr: number,
    kufiColor?: string,
    style?: string,
  ) => {
    if (!opts.onActorHeadRendered) return;
    // Apply active parallax layer transform first, then camera transform
    const lx = W * 0.5 + activeLayerOffsetX + (wx - W * 0.5) * activeLayerZoom;
    const ly = H * 0.5 + activeLayerOffsetY + (wy - H * 0.5) * activeLayerZoom;
    const dx = (lx - W * 0.5) * camZoom;
    const dy = (ly - H * 0.5) * camZoom;
    const cosR = Math.cos(camRot);
    const sinR = Math.sin(camRot);
    const sx = W * 0.5 + camPanX + dx * cosR - dy * sinR;
    const sy = H * 0.5 + camPanY + dx * sinR + dy * cosR;
    opts.onActorHeadRendered({
      x: sx,
      y: sy,
      r: wr * activeLayerZoom * camZoom,
      hasKufi: Boolean(kufiColor && kufiColor !== "none"),
      style,
    });
  };

  const api: SabrLiveCanvasApi = {
    W,
    H,
    CX: W * 0.5,
    CY: H * 0.5,
    INK,
    allowActor,
    pulse,
    breath,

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
      const floatX = Math.sin(t * 0.74 + beatSeed * 0.31) * 3.2;
      const floatY = Math.cos(t * 0.61 + beatSeed * 0.47) * 2.2;
      const z = clampNum(zoom, 0.88, 1.52);
      const px = clampNum(panX, -260, 260) + floatX;
      const py = clampNum(panY, -260, 260) + floatY;
      const rot = clampNum(rotDeg, -4.5, 4.5) * (Math.PI / 180);
      camZoom = z;
      camPanX = px;
      camPanY = py;
      camRot = rot;
      ctx.translate(W * 0.5 + px, H * 0.5 + py);
      if (Math.abs(rot) > 1e-5) ctx.rotate(rot);
      ctx.scale(z, z);
      ctx.translate(-W * 0.5, -H * 0.5);
      opts.onCameraApplied?.();
    },

    layer(depth: number, drawFn: () => void) {
      if (typeof drawFn !== "function") return;
      withParallaxDepth(depth, drawFn, true);
    },

    sky(topHex, midHex, botHex, horizonGlowHex, horizonY = 1280) {
      ctx.save();
      const grad = ctx.createLinearGradient(0, -180, 0, H + 180);
      grad.addColorStop(0, topHex || "#071022");
      grad.addColorStop(0.54, midHex || "#152B4E");
      grad.addColorStop(1, botHex || "#274060");
      ctx.fillStyle = grad;
      ctx.fillRect(-380, -380, W + 760, H + 760);
      if (horizonGlowHex) {
        const hy = clampNum(horizonY, 440, 1750);
        glow(W * 0.5, hy, 820, horizonGlowHex, 0.42 + voice * 0.08 + pulse * 0.06);
      }
      ctx.restore();
    },

    celestial(kind, x, y, r, alpha = 1) {
      const a = clamp01Num(alpha);
      const rad = clampNum(r, 14, 280);
      // Caption Safe-Zone Auto-Guard: NEVER place moons/suns directly behind top Bulgarian captions (x=185..895, y<460)
      let cx = x;
      let cy = y;
      if (cx > 185 && cx < 895 && cy < 465) {
        if (kind === "dawn_sun" || kind === "zenith_radiance" || rad > 76) {
          cy = Math.max(515, cy);
        } else {
          cx = cx < W * 0.5 ? Math.min(cx, 156) : Math.max(cx, 924);
          cy = clampNum(cy, 155, 425);
        }
      }

      const drawBody = () => {
        ctx.save();
        ctx.globalAlpha = a;
        const pulseBoost = pulse * 0.06 + voice * 0.06;
        if (kind === "crescent") {
          glow(cx, cy, rad * 3.4, "#FBE59B", 0.34 + pulseBoost);
          ctx.save();
          ctx.translate(cx, cy);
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
          glow(cx, cy, rad * 3.9, "#E8F0FF", 0.36 + pulseBoost);
          const mg = ctx.createRadialGradient(cx - rad * 0.25, cy - rad * 0.25, rad * 0.1, cx, cy, rad);
          mg.addColorStop(0, "#FFFDF5");
          mg.addColorStop(0.75, "#E8DEC0");
          mg.addColorStop(1, "#C9B98E");
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === "dawn_sun") {
          glow(cx, cy, rad * 5.2, "#FFBD59", 0.52 + pulseBoost);
          glow(cx, cy, rad * 2.4, "#FFF0B3", 0.65);
          const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          sg.addColorStop(0, "#FFFDF0");
          sg.addColorStop(0.65, "#FFD670");
          sg.addColorStop(1, "#F59E0B");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        } else {
          glow(cx, cy, rad * 4.5, "#FCE399", 0.56 + pulseBoost);
          glow(cx, cy, rad * 1.9, "#FFFFFF", 0.55);
        }
        ctx.restore();
      };

      if (inExplicitLayer) drawBody();
      else withParallaxDepth(0.18, drawBody);
    },

    stars(count = 65, seedOffset = 0, maxY = 1080, alpha = 0.85) {
      const drawStars = () => {
        const n = Math.min(180, Math.max(4, Math.floor(count)));
        ctx.save();
        for (let i = 0; i < n; i++) {
          const s = seedOffset * 97 + i;
          const sx = lerpNum(-150, W + 150, rand(s * 3 + 1));
          const sy = lerpNum(30, clampNum(maxY, 240, H), rand(s * 3 + 2));
          const sr = lerpNum(1.2, 3.6, rand(s * 3 + 3));
          const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * (1.8 + rand(s * 5) * 2.6) + i * 2.1));
          ctx.fillStyle = rgbaOf(i % 5 === 0 ? "#FCE29A" : "#E8F1FF", alpha * tw);
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      if (inExplicitLayer) drawStars();
      else withParallaxDepth(0.12, drawStars);
    },

    clouds(
      count = 5,
      yBase = 620,
      speed = 24,
      fillHex = "#243652",
      rimHex = "#E9C46A",
      alpha = 0.62,
    ) {
      const drawClouds = () => {
        const n = Math.min(14, Math.max(1, Math.floor(count)));
        ctx.save();
        for (let i = 0; i < n; i++) {
          const span = W + 660;
          const baseX = rand(i * 11 + 31) * span;
          const rawDrift = baseX + t * speed * (0.7 + rand(i * 11 + 32) * 0.6);
          const drift = (((rawDrift % span) + span) % span) - 330;
          const cy = yBase + (rand(i * 11 + 33) - 0.5) * 220;
          const cw = lerpNum(240, 480, rand(i * 11 + 34));
          const ch = cw * lerpNum(0.28, 0.38, rand(i * 11 + 35));
          ctx.globalAlpha = clamp01Num(alpha * lerpNum(0.65, 1, rand(i * 11 + 36)));
          traceSmoothCloudPath(ctx, drift, cy, cw, ch);
          ctx.fillStyle = fillHex;
          ctx.fill();
          if (rimHex) {
            ctx.strokeStyle = rgbaOf(rimHex, 0.32);
            ctx.lineWidth = 2.6;
            ctx.stroke();
          }
        }
        ctx.restore();
      };
      if (inExplicitLayer) drawClouds();
      else withParallaxDepth(0.30, drawClouds);
    },

    horizon(kind, yBase, fillHex, rimHex, seedOffset = 0) {
      const drawHorizon = () => {
        const y0 = clampNum(yBase, 520, H - 80);
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        if (kind === "mountains") {
          // Far atmospheric secondary ridge for deeper perspective
          ctx.beginPath();
          ctx.moveTo(-300, H + 260);
          ctx.lineTo(-300, y0 + 30);
          for (let i = 0; i <= 6; i++) {
            const px = lerpNum(-280, W + 280, i / 6);
            const py = y0 - (145 + rand(seedOffset + 41 + i * 9) * 150) + 80;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(W + 300, H + 260);
          ctx.closePath();
          ctx.fillStyle = rgbaOf(fillHex, 0.52);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(-280, H + 260);
          ctx.lineTo(-280, y0 + 80);
          const peaks = 7;
          for (let i = 0; i <= peaks; i++) {
            const px = lerpNum(-260, W + 260, i / peaks);
            const peakH = (i % 2 === 0 ? 110 : 210) + rand(seedOffset + i * 7) * 140;
            const py = y0 - peakH + 120;
            if (i === 0) ctx.lineTo(px, py);
            else {
              const prevX = lerpNum(-260, W + 260, (i - 1) / peaks);
              ctx.quadraticCurveTo((prevX + px) * 0.5, py + 48, px, py);
            }
          }
          ctx.lineTo(W + 280, H + 260);
          ctx.closePath();
          ctx.fillStyle = fillHex;
          ctx.fill();
          if (rimHex) {
            ctx.strokeStyle = rgbaOf(rimHex, 0.48);
            ctx.lineWidth = 3.5;
            ctx.stroke();
          }
        } else if (kind === "dunes") {
          ctx.beginPath();
          ctx.moveTo(-280, H + 260);
          ctx.lineTo(-280, y0 - 15);
          ctx.bezierCurveTo(220, y0 - 135, 580, y0 + 45, W + 280, y0 - 55);
          ctx.lineTo(W + 280, H + 260);
          ctx.closePath();
          ctx.fillStyle = rgbaOf(fillHex, 0.55);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(-280, H + 260);
          ctx.lineTo(-280, y0 + 20);
          ctx.bezierCurveTo(140, y0 - 110, 420, y0 + 90, 720, y0 - 65);
          ctx.bezierCurveTo(920, y0 - 140, 1120, y0 - 20, W + 280, y0 + 30);
          ctx.lineTo(W + 280, H + 260);
          ctx.closePath();
          ctx.fillStyle = fillHex;
          ctx.fill();
          if (rimHex) {
            ctx.strokeStyle = rgbaOf(rimHex, 0.58);
            ctx.lineWidth = 4;
            ctx.stroke();
          }
        } else if (kind === "hills") {
          ctx.beginPath();
          ctx.moveTo(-280, H + 260);
          ctx.lineTo(-280, y0 + 40);
          for (let i = 0; i < 4; i++) {
            const x1 = lerpNum(-280, W + 280, i / 4);
            const x2 = lerpNum(-280, W + 280, (i + 1) / 4);
            const hBump = 70 + rand(seedOffset + i * 5) * 90;
            ctx.quadraticCurveTo((x1 + x2) * 0.5, y0 - hBump, x2, y0 + 18);
          }
          ctx.lineTo(W + 280, H + 260);
          ctx.closePath();
          ctx.fillStyle = fillHex;
          ctx.fill();
          if (rimHex) {
            ctx.strokeStyle = rgbaOf(rimHex, 0.42);
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        } else if (kind === "mosque_skyline") {
          ctx.fillStyle = fillHex;
          ctx.fillRect(-280, y0, W + 560, H - y0 + 260);
          // Central grand dome + twin flanking domes + slender minarets
          const domes = [
            { cx: 540, r: 152, y: y0 + 6 },
            { cx: 295, r: 88, y: y0 + 16 },
            { cx: 785, r: 88, y: y0 + 16 },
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
            ctx.fillRect(d.cx - 3, d.y - d.r * 1.56, 6, d.r * 0.24);
            if (rimHex) {
              ctx.strokeStyle = rgbaOf(rimHex, 0.44);
              ctx.lineWidth = 2.8;
              ctx.stroke();
            }
          }
          for (const mx of [190, 890]) {
            const mh = 275;
            ctx.fillRect(mx - 13, y0 - mh, 26, mh + 20);
            ctx.fillRect(mx - 22, y0 - mh + 68, 44, 12);
            ctx.beginPath();
            ctx.moveTo(mx - 15, y0 - mh);
            ctx.lineTo(mx, y0 - mh - 50);
            ctx.lineTo(mx + 15, y0 - mh);
            ctx.closePath();
            ctx.fill();
            // Warm sanctuary window glints
            glow(mx, y0 - mh + 96, 22, rimHex || "#FAD67A", 0.35);
          }
        } else if (kind === "sea_waves") {
          ctx.fillStyle = fillHex;
          ctx.fillRect(-280, y0, W + 560, H - y0 + 260);
          for (let row = 0; row < 9; row++) {
            const ry = y0 + 18 + row * row * 8.5;
            const phase = t * (1.2 + row * 0.22) + row * 1.7;
            ctx.strokeStyle = rgbaOf(rimHex || "#F5D07E", 0.34 - row * 0.025);
            ctx.lineWidth = 2.5 + row * 0.4;
            ctx.beginPath();
            for (let x = -140; x <= W + 140; x += 36) {
              const wy = ry + Math.sin(x * 0.014 + phase) * (4 + row * 1.4);
              if (x === -140) ctx.moveTo(x, wy);
              else ctx.lineTo(x, wy);
            }
            ctx.stroke();
          }
        } else if (kind === "cliff_ridge") {
          ctx.beginPath();
          ctx.moveTo(-280, H + 260);
          ctx.lineTo(-280, y0 - 40);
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
          ctx.fillRect(-280, y0, W + 560, H - y0 + 260);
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
      };

      if (inExplicitLayer) drawHorizon();
      else withParallaxDepth(0.48, drawHorizon);
    },

    atmosphereHaze(yCenter, height = 220, colorHex = "#E9C46A", alpha = 0.22) {
      const yc = clampNum(yCenter, 360, H + 60);
      const hh = clampNum(height, 60, 720) * 0.5;
      const a = clamp01Num(alpha) * (0.9 + 0.1 * breath);
      if (a <= 0.004) return;
      ctx.save();
      const hg = ctx.createLinearGradient(0, yc - hh, 0, yc + hh);
      hg.addColorStop(0, rgbaOf(colorHex, 0));
      hg.addColorStop(0.5, rgbaOf(colorHex, a));
      hg.addColorStop(1, rgbaOf(colorHex, 0));
      ctx.fillStyle = hg;
      ctx.fillRect(-340, yc - hh, W + 680, hh * 2);

      // Gentle drifting horizontal elliptical mist ribbons (unclipped — reaches exact alpha=0 at perimeter!)
      for (let i = 0; i < 3; i++) {
        const span = W + 700;
        const wx = (((rand(i * 19 + 7) * span + t * (16 + i * 7)) % span) - 350);
        const wy = yc + (i - 1) * hh * 0.30;
        const rx = 340;
        const ry = Math.max(36, hh * 0.85);
        ctx.save();
        ctx.translate(wx, wy);
        ctx.scale(1, ry / rx);
        const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, rx);
        rg.addColorStop(0, rgbaOf(colorHex, a * 0.55));
        rg.addColorStop(1, rgbaOf(colorHex, 0));
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    },

    ground(yTop, fillHex, accentHex = "#E9C46A", style = "stone_courtyard", vitality01 = 0.5) {
      const gy = clampNum(yTop, 820, H - 40);
      ctx.save();
      const grad = ctx.createLinearGradient(0, gy, 0, H + 120);
      grad.addColorStop(0, fillHex);
      grad.addColorStop(0.58, rgbaOf(fillHex, 0.92));
      grad.addColorStop(1, "#090C14");
      ctx.fillStyle = grad;
      ctx.fillRect(-340, gy, W + 680, H - gy + 340);

      // Soft atmospheric horizon mist straddling gy so the ground blends cinematically with the horizon
      const mistG = ctx.createLinearGradient(0, gy - 54, 0, gy + 56);
      mistG.addColorStop(0, rgbaOf(accentHex, 0));
      mistG.addColorStop(0.48, rgbaOf(accentHex, 0.16 + voice * 0.04));
      mistG.addColorStop(1, rgbaOf(accentHex, 0));
      ctx.fillStyle = mistG;
      ctx.fillRect(-340, gy - 54, W + 680, 110);

      // Subtle rim-lit horizon edge instead of a harsh 4px black scissor line
      ctx.strokeStyle = rgbaOf(accentHex, 0.32);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-320, gy);
      ctx.lineTo(W + 320, gy);
      ctx.stroke();

      if (style === "stone_courtyard" || style === "marble_tiles") {
        const vpX = W * 0.5;
        // Subtle tonal stone slab shading
        for (let r = 0; r < 6; r++) {
          const f0 = (r * r) / 36;
          const f1 = ((r + 1) * (r + 1)) / 36;
          const y0 = lerpNum(gy, H + 60, f0);
          const y1 = lerpNum(gy, H + 60, f1);
          for (let c = -5; c < 5; c++) {
            if ((r + c + 10) % 2 !== 0) continue;
            const x0Top = vpX + lerpNum(c * 78, c * 265, f0);
            const x1Top = vpX + lerpNum((c + 1) * 78, (c + 1) * 265, f0);
            const x1Bot = vpX + lerpNum((c + 1) * 78, (c + 1) * 265, f1);
            const x0Bot = vpX + lerpNum(c * 78, c * 265, f1);
            ctx.fillStyle = rgbaOf(accentHex, style === "marble_tiles" ? 0.065 : 0.038);
            ctx.beginPath();
            ctx.moveTo(x0Top, y0);
            ctx.lineTo(x1Top, y0);
            ctx.lineTo(x1Bot, y1);
            ctx.lineTo(x0Bot, y1);
            ctx.closePath();
            ctx.fill();
          }
        }

        ctx.strokeStyle = rgbaOf(accentHex, style === "marble_tiles" ? 0.25 : 0.16);
        ctx.lineWidth = 2.0;
        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(vpX + i * 78, gy);
          ctx.lineTo(vpX + i * 265, H + 120);
          ctx.stroke();
        }
        for (let r = 1; r <= 7; r++) {
          const frac = (r * r) / 49;
          const ry = lerpNum(gy, H + 60, frac);
          ctx.beginPath();
          ctx.moveTo(-280, ry);
          ctx.lineTo(W + 280, ry);
          ctx.stroke();
        }
        if (style === "marble_tiles") {
          glow(W * 0.5, gy + 130, 460, accentHex, 0.18);
        }
      } else if (style === "meadow_grass") {
        const blades = 56;
        for (let i = 0; i < blades; i++) {
          const gx = lerpNum(-60, W + 60, i / (blades - 1)) + (rand(i * 7 + 1) - 0.5) * 18;
          const baseY = gy + rand(i * 7 + 2) * 210;
          const bh = lerpNum(28, 76, rand(i * 7 + 3));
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
        glow(W * 0.5, gy + 90, 460, accentHex, 0.24);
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
      const hasDoor = typeof archOpts.doorOpen01 === "number";
      const doorOpen01 = clamp01Num(archOpts.doorOpen01 ?? 1);
      const glowHex = archOpts.glowHex || "#F9D67A";
      const glowAlpha = clamp01Num(
        archOpts.glowAlpha ?? (hasDoor ? 0.14 + 0.52 * doorOpen01 : 0.26),
      );
      const fullWall = archOpts.fullWall ?? w >= 285;

      ctx.save();
      const pad = Math.max(44, w * 0.18);
      const portalLeft = cx - w * 0.5 - pad;
      const portalRight = cx + w * 0.5 + pad;
      const portalTop = baseY - h - pad * 0.96;

      // 1. Flanking courtyard sanctuary wall wings with stepped Islamic merlons (eliminates floating rectangular box!)
      if (fullWall) {
        const wingTop = portalTop + pad * 0.38;
        const wingGrad = ctx.createLinearGradient(0, wingTop, 0, baseY);
        wingGrad.addColorStop(0, wallHex);
        wingGrad.addColorStop(1, "#111724");
        inkShape(
          () => {
            ctx.beginPath();
            ctx.moveTo(-260, baseY);
            ctx.lineTo(-260, wingTop);
            // Stepped ornamental merlons along left & right parapet
            for (let mx = -240; mx < W + 240; mx += 68) {
              if (mx + 44 > portalLeft - 8 && mx < portalRight + 8) continue;
              ctx.lineTo(mx, wingTop);
              ctx.lineTo(mx + 8, wingTop - 22);
              ctx.lineTo(mx + 22, wingTop - 34);
              ctx.lineTo(mx + 36, wingTop - 22);
              ctx.lineTo(mx + 44, wingTop);
            }
            ctx.lineTo(W + 260, wingTop);
            ctx.lineTo(W + 260, baseY);
            ctx.closePath();
          },
          wingGrad,
          4.0,
        );

        // Subtle horizontal ashlar stone courses on wings
        ctx.strokeStyle = rgbaOf(trimHex, 0.12);
        ctx.lineWidth = 1.8;
        for (let sy = wingTop + 72; sy < baseY - 30; sy += 86) {
          ctx.beginPath();
          ctx.moveTo(-240, sy);
          ctx.lineTo(portalLeft, sy);
          ctx.moveTo(portalRight, sy);
          ctx.lineTo(W + 240, sy);
          ctx.stroke();
        }
      }

      // 2. Monumental central Pishtaq portal frame with sculpted cornice & plinth bases
      const frameGrad = ctx.createLinearGradient(portalLeft, portalTop, portalRight, baseY);
      frameGrad.addColorStop(0, wallHex);
      frameGrad.addColorStop(0.65, "#1A2334");
      frameGrad.addColorStop(1, "#101622");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(portalLeft, portalTop, w + pad * 2, baseY - portalTop);
        },
        frameGrad,
        4.4,
      );
      // Top architectural cornice crown + stepped merlons on pishtaq
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(portalLeft - 14, portalTop - 22, w + pad * 2 + 28, 24, 5);
        },
        wallHex,
        3.8,
        trimHex,
      );
      // Recessed rectangular pishtaq frame line & spandrel rosettes
      ctx.strokeStyle = rgbaOf(trimHex, 0.42);
      ctx.lineWidth = 2.8;
      ctx.strokeRect(portalLeft + 18, portalTop + 18, w + pad * 2 - 36, baseY - portalTop - 28);
      for (const side of [-1, 1]) {
        const rx = cx + side * (w * 0.36);
        const ry = portalTop + pad * 0.62 + h * 0.06;
        const rr = Math.min(24, w * 0.055);
        ctx.strokeStyle = rgbaOf(trimHex, 0.58);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rx, ry, rr * 0.48, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Inner arch recessed sky / sanctuary light + 3D stone intrados depth
      ctx.save();
      tracePointedArchPath(ctx, cx, baseY, w, h);
      ctx.clip();
      const ig = ctx.createLinearGradient(cx, baseY - h, cx, baseY);
      ig.addColorStop(0, innerTopHex);
      ig.addColorStop(1, innerBotHex);
      ctx.fillStyle = ig;
      ctx.fillRect(cx - w * 0.6, baseY - h - 14, w * 1.2, h + 28);

      // 3D recessed inner stone arch thickness (intrados)
      const depthW = Math.min(30, w * 0.075);
      ctx.strokeStyle = rgbaOf("#0B0F19", 0.62);
      ctx.lineWidth = depthW * 2;
      tracePointedArchPath(ctx, cx + depthW * 0.55, baseY, w, h - depthW * 0.35);
      ctx.stroke();
      ctx.strokeStyle = rgbaOf(trimHex, 0.35);
      ctx.lineWidth = 2.4;
      tracePointedArchPath(ctx, cx + depthW * 0.35, baseY, w - depthW, h - depthW * 0.5);
      ctx.stroke();

      if (glowAlpha > 0.01) {
        glow(cx, baseY - h * 0.44, w * 0.78, glowHex, glowAlpha + pulse * 0.06);
      }

      // 4. Optional 3D-foreshortened coffered wooden sanctuary doors
      if (hasDoor) {
        const swingAngle = easeInOutCubic(doorOpen01) * 1.22;
        const cosA = Math.max(0.11, Math.cos(swingAngle));
        const sinA = Math.sin(swingAngle);
        const leafW = w * 0.5 * cosA;
        const perspTop = sinA * Math.min(34, h * 0.048);
        const perspBot = -sinA * Math.min(26, h * 0.036);

        const drawDoorLeaf = (side: -1 | 1) => {
          const hingeX = cx + side * w * 0.5;
          const freeX = hingeX - side * leafW;
          const wg = ctx.createLinearGradient(hingeX, baseY - h, freeX, baseY);
          wg.addColorStop(0, "#633E24");
          wg.addColorStop(0.55, "#462A16");
          wg.addColorStop(1, "#26150B");

          inkShape(
            () => {
              ctx.beginPath();
              ctx.moveTo(hingeX, baseY - h);
              ctx.lineTo(freeX, baseY - h + perspTop);
              ctx.lineTo(freeX, baseY + perspBot);
              ctx.lineTo(hingeX, baseY);
              ctx.closePath();
            },
            wg,
            3.8,
          );

          // Carved coffer panels & brass studs
          if (cosA > 0.22) {
            ctx.strokeStyle = rgbaOf(trimHex, 0.42);
            ctx.lineWidth = 2.2;
            for (const pyFrac of [0.24, 0.54, 0.78]) {
              const pTop = baseY - h * pyFrac;
              const pH = h * 0.18;
              const x1 = lerpNum(hingeX, freeX, 0.18);
              const x2 = lerpNum(hingeX, freeX, 0.82);
              ctx.beginPath();
              ctx.moveTo(x1, pTop);
              ctx.lineTo(x2, pTop + perspTop * 0.5);
              ctx.lineTo(x2, pTop + pH + perspTop * 0.3);
              ctx.lineTo(x1, pTop + pH);
              ctx.closePath();
              ctx.stroke();
            }
            // Brass knocker ring
            ctx.strokeStyle = trimHex;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.ellipse(
              lerpNum(hingeX, freeX, 0.78),
              baseY - h * 0.43 + perspTop * 0.3,
              11 * cosA,
              11,
              0,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
          }
        };

        drawDoorLeaf(-1);
        drawDoorLeaf(1);
      }
      ctx.restore();

      // 5. Re-trace arch cleanly for golden voussoir trim & crisp ink outline
      tracePointedArchPath(ctx, cx, baseY, w, h);
      ctx.strokeStyle = trimHex;
      ctx.lineWidth = 8.5;
      ctx.stroke();
      tracePointedArchPath(ctx, cx, baseY, w, h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.0;
      ctx.stroke();

      // Flared stone plinth bases flanking the doorway
      for (const side of [-1, 1]) {
        const bx = side < 0 ? portalLeft - 10 : cx + w * 0.5;
        const bw = pad + 10;
        inkShape(
          () => {
            ctx.beginPath();
            ctx.roundRect(bx, baseY - 26, bw, 26, 4);
          },
          wallHex,
          3.6,
          trimHex,
        );
      }

      // 6. Warm feathered golden light-spill trapezoid cast across the courtyard floor below baseY
      const spillStrength = hasDoor ? doorOpen01 * glowAlpha : glowAlpha * 0.75;
      if (spillStrength > 0.04 && baseY < H - 20) {
        const openSpan = hasDoor ? w * lerpNum(0.08, 0.94, easeInOutCubic(doorOpen01)) : w * 0.88;
        const spillLen = Math.min(340, H - baseY + 60);
        const sg = ctx.createLinearGradient(cx, baseY, cx, baseY + spillLen);
        sg.addColorStop(0, rgbaOf(glowHex, clamp01Num(spillStrength * 0.62)));
        sg.addColorStop(0.55, rgbaOf(glowHex, clamp01Num(spillStrength * 0.22)));
        sg.addColorStop(1, rgbaOf(glowHex, 0));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(cx - openSpan * 0.5, baseY);
        ctx.lineTo(cx + openSpan * 0.5, baseY);
        ctx.lineTo(cx + openSpan * 1.25 + 90, baseY + spillLen);
        ctx.lineTo(cx - openSpan * 1.25 - 90, baseY + spillLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    courtyardArcade(
      yBase,
      archCount = 3,
      wallHex = "#253248",
      trimHex = "#E6BB5F",
      glowHex = "#FAD67B",
    ) {
      const n = Math.max(3, Math.min(5, Math.round(archCount)));
      const margin = 44;
      const totalSpan = W - margin * 2;
      const bayW = totalSpan / n;
      const archW = bayW * 0.78;
      const archH = Math.min(540, archW * 1.55);
      const wallTop = yBase - archH - 96;

      ctx.save();
      // Continuous riwaq upper stone wall & stepped merlons
      const wg = ctx.createLinearGradient(0, wallTop, 0, yBase);
      wg.addColorStop(0, wallHex);
      wg.addColorStop(1, "#121826");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-220, yBase);
          ctx.lineTo(-220, wallTop);
          for (let mx = -200; mx < W + 200; mx += 64) {
            ctx.lineTo(mx, wallTop);
            ctx.lineTo(mx + 8, wallTop - 20);
            ctx.lineTo(mx + 20, wallTop - 32);
            ctx.lineTo(mx + 32, wallTop - 20);
            ctx.lineTo(mx + 40, wallTop);
          }
          ctx.lineTo(W + 220, wallTop);
          ctx.lineTo(W + 220, yBase);
          ctx.closePath();
        },
        wg,
        4.0,
      );

      // Decorative horizontal frieze band above arches
      ctx.strokeStyle = rgbaOf(trimHex, 0.45);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-200, wallTop + 34);
      ctx.lineTo(W + 200, wallTop + 34);
      ctx.stroke();

      // Pointed arcade bays with warm recessed sanctuary glow & hanging lamps
      for (let i = 0; i < n; i++) {
        const acx = margin + bayW * (i + 0.5);
        ctx.save();
        tracePointedArchPath(ctx, acx, yBase, archW, archH);
        ctx.clip();
        const bg = ctx.createLinearGradient(acx, yBase - archH, acx, yBase);
        bg.addColorStop(0, "#0A1324");
        bg.addColorStop(1, "#233652");
        ctx.fillStyle = bg;
        ctx.fillRect(acx - archW * 0.6, yBase - archH - 10, archW * 1.2, archH + 20);
        glow(acx, yBase - archH * 0.48, archW * 0.72, glowHex, 0.28 + (i === Math.floor(n / 2) ? 0.16 : 0) + pulse * 0.05);
        api.hangingLantern(acx, yBase - archH + 10, archH * 0.26, 0.62, 0.05);
        ctx.restore();

        tracePointedArchPath(ctx, acx, yBase, archW, archH);
        ctx.strokeStyle = trimHex;
        ctx.lineWidth = 6.5;
        ctx.stroke();
        tracePointedArchPath(ctx, acx, yBase, archW, archH);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.6;
        ctx.stroke();

        // Floor warm reflection spill from each bay
        const sg = ctx.createLinearGradient(acx, yBase, acx, yBase + 180);
        sg.addColorStop(0, rgbaOf(glowHex, 0.22));
        sg.addColorStop(1, rgbaOf(glowHex, 0));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(acx - archW * 0.42, yBase);
        ctx.lineTo(acx + archW * 0.42, yBase);
        ctx.lineTo(acx + archW * 0.75, yBase + 180);
        ctx.lineTo(acx - archW * 0.75, yBase + 180);
        ctx.closePath();
        ctx.fill();
      }

      // Slender marble columns between arcade bays
      const colW = Math.max(26, bayW * 0.15);
      const colH = archH * 0.58;
      for (let i = 0; i <= n; i++) {
        const colX = margin + bayW * i;
        api.pillar(colX, yBase, colW, colH, "#3B4A62", trimHex);
      }
      ctx.restore();
    },

    mihrab(cx, baseY, scaleVal = 1, glow01 = 0.75) {
      const s = clampNum(scaleVal, 0.45, 1.85);
      const g = clamp01Num(glow01);
      const mw = 310 * s;
      const mh = 510 * s;
      ctx.save();

      // Sculpted outer Qibla frame with geometric tile border
      const frameW = mw * 1.46;
      const frameH = mh * 1.18;
      const fg = ctx.createLinearGradient(cx - frameW * 0.5, baseY - frameH, cx + frameW * 0.5, baseY);
      fg.addColorStop(0, "#1E383B");
      fg.addColorStop(0.55, "#152831");
      fg.addColorStop(1, "#0E1922");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(cx - frameW * 0.5, baseY - frameH, frameW, frameH, 10 * s);
        },
        fg,
        4.2,
        "#E6BD62",
      );

      // Inner geometric border frame
      ctx.strokeStyle = rgbaOf("#F0CA70", 0.52);
      ctx.lineWidth = 3 * s;
      ctx.strokeRect(
        cx - frameW * 0.44,
        baseY - frameH + 22 * s,
        frameW * 0.88,
        frameH - 32 * s,
      );

      // Concave Qibla niche recess
      ctx.save();
      tracePointedArchPath(ctx, cx, baseY, mw, mh);
      ctx.clip();
      const ng = ctx.createRadialGradient(cx, baseY - mh * 0.56, 18 * s, cx, baseY - mh * 0.4, mw * 0.95);
      ng.addColorStop(0, "#FFE9A6");
      ng.addColorStop(0.38, "#C98F39");
      ng.addColorStop(0.78, "#293E52");
      ng.addColorStop(1, "#101B2B");
      ctx.fillStyle = ng;
      ctx.fillRect(cx - mw * 0.6, baseY - mh - 10, mw * 1.2, mh + 20);
      glow(cx, baseY - mh * 0.5, mw * 0.75, "#FFE18C", 0.42 * g + pulse * 0.08);

      // Concentric scalloped shell ribs radiating from niche apex
      ctx.strokeStyle = rgbaOf("#FFF4CC", 0.28);
      ctx.lineWidth = 2.2 * s;
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath();
        ctx.moveTo(cx, baseY - mh * 0.92);
        ctx.quadraticCurveTo(cx + k * 42 * s, baseY - mh * 0.65, cx + k * 54 * s, baseY - mh * 0.42);
        ctx.stroke();
      }
      api.hangingLantern(cx, baseY - mh + 12 * s, mh * 0.26, 0.72 * s, 0.05);
      ctx.restore();

      // Twin marble colonnettes supporting the Mihrab arch
      api.pillar(cx - mw * 0.49, baseY, 26 * s, mh * 0.56, "#D9CBB0", "#F0CA70");
      api.pillar(cx + mw * 0.49, baseY, 26 * s, mh * 0.56, "#D9CBB0", "#F0CA70");

      tracePointedArchPath(ctx, cx, baseY, mw, mh);
      ctx.strokeStyle = "#F0C96E";
      ctx.lineWidth = 8 * s;
      ctx.stroke();
      tracePointedArchPath(ctx, cx, baseY, mw, mh);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4 * s;
      ctx.stroke();

      // Warm floor sanctuary spill
      if (g > 0.05) {
        glow(cx, baseY + 24 * s, 210 * s, "#FAD77E", 0.28 * g);
      }
      ctx.restore();
    },

    minaret(x, baseY, height = 620, glow01 = 0.65) {
      const h = clampNum(height, 260, 1180);
      const g = clamp01Num(glow01);
      const wBase = h * 0.145;
      ctx.save();

      // Plinth base
      const stoneGrad = ctx.createLinearGradient(x - wBase * 0.7, baseY, x + wBase * 0.7, baseY);
      stoneGrad.addColorStop(0, "#46556E");
      stoneGrad.addColorStop(0.52, "#2B384E");
      stoneGrad.addColorStop(1, "#161E2D");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(x - wBase * 0.66, baseY - h * 0.18, wBase * 1.32, h * 0.18);
        },
        stoneGrad,
        4.0,
        "#E5BA5E",
      );

      // Tapered octagonal shaft
      const shaftBotY = baseY - h * 0.18;
      const shaftTopY = baseY - h * 0.68;
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x - wBase * 0.52, shaftBotY);
          ctx.lineTo(x - wBase * 0.40, shaftTopY);
          ctx.lineTo(x + wBase * 0.40, shaftTopY);
          ctx.lineTo(x + wBase * 0.52, shaftBotY);
          ctx.closePath();
        },
        stoneGrad,
        4.0,
      );

      // Illuminated lancet windows along shaft
      for (const yf of [0.34, 0.52]) {
        const wy = baseY - h * yf;
        glow(x, wy, wBase * 0.55, "#FDE193", 0.36 * g);
        inkShape(
          () => {
            tracePointedArchPath(ctx, x, wy + 18, wBase * 0.30, 38);
          },
          "#FBE094",
          2.6,
        );
      }

      // Corbelled Sherefe balcony
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x - wBase * 0.42, shaftTopY);
          ctx.lineTo(x - wBase * 0.70, shaftTopY - 22);
          ctx.lineTo(x + wBase * 0.70, shaftTopY - 22);
          ctx.lineTo(x + wBase * 0.42, shaftTopY);
          ctx.closePath();
        },
        "#38475F",
        3.8,
        "#E8BF66",
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(x - wBase * 0.66, shaftTopY - 40, wBase * 1.32, 18);
        },
        "#2A364B",
        3.6,
        "#E8BF66",
      );

      // Upper lantern drum
      const drumTopY = baseY - h * 0.84;
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(x - wBase * 0.31, drumTopY, wBase * 0.62, shaftTopY - 40 - drumTopY);
        },
        stoneGrad,
        3.8,
      );
      glow(x, (drumTopY + shaftTopY - 40) * 0.5, wBase * 1.1, "#FDE296", 0.46 * g + pulse * 0.1);

      // Conical spire + gleaming brass crescent finial
      const spireApexY = baseY - h;
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(x - wBase * 0.36, drumTopY);
          ctx.lineTo(x, spireApexY);
          ctx.lineTo(x + wBase * 0.36, drumTopY);
          ctx.closePath();
        },
        "#1B2A3E",
        3.8,
        "#E8BF66",
      );
      ctx.strokeStyle = "#F4CC70";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x, spireApexY);
      ctx.lineTo(x, spireApexY - 26);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, spireApexY - 36, 10, 0.3 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();

      // Soft expanding spiritual call-to-prayer light rings around upper balcony
      if (g > 0.1) {
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const rf = ((t * 0.35 + rIdx * 0.5) % 1 + 1) % 1;
          const rr = lerpNum(wBase * 0.6, wBase * 2.4, easeOutCubic(rf));
          ctx.strokeStyle = rgbaOf("#FCE39C", (1 - rf) * 0.34 * g);
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(x, drumTopY + 24, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    fountain(cx, baseY, scaleVal = 1, flow01 = 1) {
      const s = clampNum(scaleVal, 0.45, 1.9);
      const fl = clamp01Num(flow01);
      ctx.save();
      ctx.translate(cx, baseY);
      ctx.scale(s, s);

      // Cool turquoise-gold oasis mist glow
      glow(0, -64, 260, "#7CE8D8", 0.22 * fl + voice * 0.05);
      glow(0, -18, 220, "#F9D982", 0.16);

      // 1. Wide carved octagonal marble outer basin
      const marbleSide = ctx.createLinearGradient(-205, 0, 205, 0);
      marbleSide.addColorStop(0, "#8B95A6");
      marbleSide.addColorStop(0.45, "#E3DED2");
      marbleSide.addColorStop(1, "#576173");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-202, -14);
          ctx.lineTo(-202, 26);
          ctx.quadraticCurveTo(0, 82, 202, 26);
          ctx.lineTo(202, -14);
          ctx.closePath();
        },
        marbleSide,
        4.2,
        "#F2CF7B",
      );
      // Outer basin rim & glowing turquoise water surface
      inkShape(
        () => {
          ctx.beginPath();
          ctx.ellipse(0, -14, 204, 56, 0, 0, Math.PI * 2);
        },
        "#D8D2C3",
        4.0,
      );
      const waterGrad = ctx.createRadialGradient(0, -18, 12, 0, -14, 184);
      waterGrad.addColorStop(0, "#9BF4E5");
      waterGrad.addColorStop(0.55, "#2C9392");
      waterGrad.addColorStop(1, "#134757");
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(0, -14, 184, 46, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated water surface ripples in lower pool
      for (let i = 0; i < 3; i++) {
        const rf = ((t * 0.55 + i / 3) % 1 + 1) % 1;
        ctx.strokeStyle = rgbaOf("#D8FFF8", (1 - rf) * 0.55 * fl);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, -14, lerpNum(34, 174, rf), lerpNum(10, 42, rf), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Fluted central marble pedestal & scalloped upper basin
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-36, -14);
          ctx.quadraticCurveTo(-24, -64, -30, -112);
          ctx.lineTo(30, -112);
          ctx.quadraticCurveTo(24, -64, 36, -14);
          ctx.closePath();
        },
        marbleSide,
        3.8,
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-104, -118);
          ctx.quadraticCurveTo(-88, -82, 0, -78);
          ctx.quadraticCurveTo(88, -82, 104, -118);
          ctx.closePath();
        },
        marbleSide,
        3.8,
        "#F2CF7B",
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.ellipse(0, -118, 104, 26, 0, 0, Math.PI * 2);
        },
        "#288C8E",
        3.6,
      );

      // Central carved stone finial nozzle
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-16, -118);
          ctx.quadraticCurveTo(-12, -152, 0, -176);
          ctx.quadraticCurveTo(12, -152, 16, -118);
          ctx.closePath();
        },
        "#DFD9CA",
        3.6,
      );

      // 3. Living 60fps parabolic water jets + cascading droplets
      if (fl > 0.05) {
        const jets = [-1, -0.58, -0.24, 0.24, 0.58, 1];
        for (let j = 0; j < jets.length; j++) {
          const dir = jets[j];
          const peakH = (58 + (1 - Math.abs(dir)) * 32) * fl;
          const endX = dir * 84;
          const endY = -118;
          const shimmer = 0.65 + 0.35 * Math.sin(t * 7 + j * 1.4);

          ctx.strokeStyle = rgbaOf("#DDFBFF", 0.78 * shimmer);
          ctx.lineWidth = 3.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(dir * 5, -172);
          ctx.quadraticCurveTo(dir * 46, -172 - peakH, endX, endY);
          ctx.stroke();

          // Travelling water droplets along parabolic arc + overflow cascade into outer pool
          for (let d = 0; d < 3; d++) {
            const u = ((t * 1.65 + j * 0.21 + d / 3) % 1 + 1) % 1;
            const p0x = dir * 5;
            const p0y = -172;
            const p1x = dir * 46;
            const p1y = -172 - peakH;
            const dx = (1 - u) * (1 - u) * p0x + 2 * (1 - u) * u * p1x + u * u * endX;
            const dy = (1 - u) * (1 - u) * p0y + 2 * (1 - u) * u * p1y + u * u * endY;
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(dx, dy, 3.0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Overflow stream from upper basin rim down into lower pool
          const overX = dir * 96;
          ctx.strokeStyle = rgbaOf("#B9F6FF", 0.52 * shimmer);
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(overX, -108);
          ctx.quadraticCurveTo(overX * 1.15, -62, overX * 1.24, -14);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    lecternTable(cx, baseY, width = 420, height = 190, woodHex = "#5A3821") {
      const w = clampNum(width, 180, 780);
      const h = clampNum(height, 80, 380);
      const topY = baseY - h;
      const depthH = Math.min(46, w * 0.105);

      ctx.save();
      // Ground contact shadow
      ctx.fillStyle = "rgba(7, 10, 18, 0.44)";
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 4, w * 0.54, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Back turned legs (drawn behind front apron)
      const backW = w * 0.82;
      for (const side of [-1, 1]) {
        const lx = cx + side * (backW * 0.44);
        inkShape(
          () => {
            ctx.beginPath();
            ctx.roundRect(lx - 11, topY - depthH * 0.4, 22, h + depthH * 0.2, 5);
          },
          "#2B180D",
          3.4,
        );
      }

      // Front turned legs & carved Moorish arch apron
      const legGrad = ctx.createLinearGradient(cx - w * 0.5, topY, cx + w * 0.5, baseY);
      legGrad.addColorStop(0, woodHex);
      legGrad.addColorStop(1, "#2A170C");
      for (const side of [-1, 1]) {
        const lx = cx + side * (w * 0.45);
        inkShape(
          () => {
            ctx.beginPath();
            ctx.roundRect(lx - 14, topY + 12, 28, h - 12, 6);
          },
          legGrad,
          3.8,
        );
      }

      // Carved front apron with decorative arch cutout
      const apronH = Math.min(54, h * 0.34);
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.46, topY + 14);
          ctx.lineTo(cx + w * 0.46, topY + 14);
          ctx.lineTo(cx + w * 0.46, topY + 14 + apronH);
          ctx.lineTo(cx + w * 0.22, topY + 14 + apronH);
          ctx.quadraticCurveTo(cx, topY + 14 + apronH * 0.25, cx - w * 0.22, topY + 14 + apronH);
          ctx.lineTo(cx - w * 0.46, topY + 14 + apronH);
          ctx.closePath();
        },
        legGrad,
        3.8,
        "#E5B95C",
      );

      // 3D perspective tabletop surface (receding trapezoid so props placed at y = baseY - height sit ON TOP!)
      const topSurfaceGrad = ctx.createLinearGradient(cx, topY - depthH, cx, topY + 16);
      topSurfaceGrad.addColorStop(0, "#7B4F31");
      topSurfaceGrad.addColorStop(1, woodHex);
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - backW * 0.5, topY - depthH);
          ctx.lineTo(cx + backW * 0.5, topY - depthH);
          ctx.lineTo(cx + w * 0.52, topY);
          ctx.lineTo(cx - w * 0.52, topY);
          ctx.closePath();
        },
        topSurfaceGrad,
        3.8,
        "#F0C86E",
      );
      // Front tabletop thickness bevel
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(cx - w * 0.52, topY, w * 1.04, 16, 4);
        },
        woodHex,
        3.8,
      );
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
      // Caption Safe-Zone Framing Guard: ceiling-mounted chains (topY < 455) inside the caption box auto-frame the outer margins!
      let lxPos = x;
      if (topY < 455 && lxPos > 158 && lxPos < 922) {
        lxPos = lxPos < W * 0.5 ? Math.min(lxPos, 126) : Math.max(lxPos, 954);
      }
      const sway = Math.sin(t * 1.65 + lxPos * 0.01) * clampNum(swayAmp, 0, 0.25);
      const flicker = 0.88 + 0.12 * Math.sin(t * 7.2 + lxPos);
      ctx.save();
      ctx.translate(lxPos, topY);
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
      glow(0, ly + 42 * s, 165 * s, "#FCD36B", 0.48 * flicker + voice * 0.1 + pulse * 0.06);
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
        const rawCycle = t * (0.28 + rand(i * 5 + 1) * 0.24) + rand(i * 5 + 2);
        const cycle = ((rawCycle % 1) + 1) % 1;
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
      // Extend foreground paths smoothly past bottom of screen so they never end in a boxy horizontal cutoff!
      const effYBot = yBot >= 1560 ? Math.max(yBot, H + 160) : yBot;
      const ctrlMidY = (yTop + effYBot) * 0.5;
      const ctrlRightX = (xTop + xBot) * 0.5 + wBot * 0.24;
      const ctrlLeftX = (xTop + xBot) * 0.5 - wBot * 0.24;

      ctx.save();
      const grad = ctx.createLinearGradient(xTop, yTop, xBot, effYBot);
      grad.addColorStop(0, rgbaOf(fillHex, 0.88));
      grad.addColorStop(0.65, rgbaOf(fillHex, 0.58));
      grad.addColorStop(1, rgbaOf(fillHex, 0.26));
      ctx.beginPath();
      ctx.moveTo(xTop - wTop * 0.5, yTop);
      ctx.lineTo(xTop + wTop * 0.5, yTop);
      ctx.quadraticCurveTo(ctrlRightX, ctrlMidY, xBot + wBot * 0.5, effYBot);
      ctx.lineTo(xBot - wBot * 0.5, effYBot);
      ctx.quadraticCurveTo(ctrlLeftX, ctrlMidY, xTop - wTop * 0.5, yTop);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Stroke ONLY the left and right perspective curbs (NEVER a horizontal cutoff box across the bottom!)
      ctx.strokeStyle = rgbaOf("#FFE6A3", 0.40 * clamp01Num(glow01));
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xTop + wTop * 0.5, yTop);
      ctx.quadraticCurveTo(ctrlRightX, ctrlMidY, xBot + wBot * 0.5, effYBot);
      ctx.moveTo(xTop - wTop * 0.5, yTop);
      ctx.quadraticCurveTo(ctrlLeftX, ctrlMidY, xBot - wBot * 0.5, effYBot);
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

    mushaf(cx, cy, scale = 1, open01 = 1, pageTurnCycle = t * 0.55, showPlinth = true) {
      const s = clampNum(scale, 0.4, 2.2);
      const op = clamp01Num(open01);
      const turn = ((pageTurnCycle % 1) + 1) % 1;
      const turnE = easeInOutCubic(turn);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, -64, 310, "#FCE299", 0.38 * op + voice * 0.08 + pulse * 0.08);

      // Grounded carved stone/walnut plinth cushion so rehal legs never float in mid-air
      if (showPlinth) {
        ctx.fillStyle = "rgba(6, 9, 16, 0.42)";
        ctx.beginPath();
        ctx.ellipse(0, 146, 185, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        const plinthGrad = ctx.createLinearGradient(-175, 118, 175, 148);
        plinthGrad.addColorStop(0, "#3D2719");
        plinthGrad.addColorStop(0.5, "#634027");
        plinthGrad.addColorStop(1, "#29190F");
        inkShape(
          () => {
            ctx.beginPath();
            ctx.roundRect(-174, 122, 348, 26, 9);
          },
          plinthGrad,
          3.8,
          "#E6BC63",
        );
      }

      // Carved wooden rehal X-stand
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-145, 128);
          ctx.lineTo(122, -46);
          ctx.lineTo(142, -25);
          ctx.lineTo(-115, 128);
          ctx.closePath();
        },
        "#5A361E",
        4,
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(145, 128);
          ctx.lineTo(-122, -46);
          ctx.lineTo(-142, -25);
          ctx.lineTo(115, 128);
          ctx.closePath();
        },
        "#734729",
        4,
      );

      // Emerald & gold leather Mushaf outer binding beneath pages
      const spread = lerpNum(44, 178, op);
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(0, 22);
          ctx.quadraticCurveTo(-spread * 0.54, -22, -spread - 10, -6);
          ctx.lineTo(-spread - 20, -96);
          ctx.quadraticCurveTo(-spread * 0.54, -118, 0, -60);
          ctx.quadraticCurveTo(spread * 0.54, -118, spread + 20, -96);
          ctx.lineTo(spread + 10, -6);
          ctx.quadraticCurveTo(spread * 0.54, -22, 0, 22);
          ctx.closePath();
        },
        "#17493B",
        3.8,
        "#E7BD62",
      );

      // Open Mushaf cream parchment pages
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
      ctx.strokeStyle = "rgba(196, 148, 52, 0.60)";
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

      // True 3D foreshortened turning page arc (NEVER collapses into a 1D vertical spike at turnE=0.5!)
      if (op > 0.4) {
        const angle = lerpNum(0.10, Math.PI - 0.10, turnE);
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const freeBotX = cosA * spread * 0.90;
        const freeBotY = -14 - sinA * 48;
        const freeTopX = cosA * spread * 0.94 - sinA * 22;
        const freeTopY = freeBotY - 82;
        const bellyBowX = sinA * 28;

        // Soft cast shadow on open spread beneath turning page
        ctx.fillStyle = `rgba(28, 20, 12, ${(0.18 * sinA).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.quadraticCurveTo(freeBotX * 0.55 + 10, -24, freeBotX + 14, -14);
        ctx.lineTo(freeTopX + 14, -92);
        ctx.quadraticCurveTo(freeTopX * 0.55 + 10, -108, 0, -64);
        ctx.closePath();
        ctx.fill();

        const pageGrad = ctx.createLinearGradient(0, -40, freeBotX + bellyBowX, -60);
        pageGrad.addColorStop(0, "#EAD9B5");
        pageGrad.addColorStop(0.55, "#FFF9EA");
        pageGrad.addColorStop(1, "#F3E3BE");

        inkShape(
          () => {
            ctx.beginPath();
            ctx.moveTo(0, 12);
            ctx.quadraticCurveTo(
              freeBotX * 0.48 + bellyBowX,
              lerpNum(12, freeBotY, 0.55) - 18 * sinA,
              freeBotX,
              freeBotY,
            );
            ctx.lineTo(freeTopX, freeTopY);
            ctx.quadraticCurveTo(
              freeTopX * 0.48 + bellyBowX,
              lerpNum(-64, freeTopY, 0.55) - 18 * sinA,
              0,
              -64,
            );
            ctx.closePath();
          },
          pageGrad,
          3.1,
        );
      }

      // Subtle rising Noor motes above open Mushaf
      if (op > 0.35) {
        for (let m = 0; m < 5; m++) {
          const mf = ((t * 0.42 + m * 0.21) % 1 + 1) % 1;
          const mx = (m - 2) * 34 + Math.sin(t * 2.1 + m) * 10;
          const my = -78 - mf * 96;
          glow(mx, my, 14, "#FFE79E", (1 - mf) * 0.55);
        }
      }
      ctx.restore();
    },

    qalamScroll(cx, cy, scaleVal = 1, write01 = p) {
      const s = clampNum(scaleVal, 0.45, 2.1);
      const w01 = clamp01Num(write01);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, -20, 270, "#FAD984", 0.28 + voice * 0.08 + pulse * 0.07);

      // Angled walnut writing desk stand beneath scroll
      const deskGrad = ctx.createLinearGradient(-190, -110, 190, 130);
      deskGrad.addColorStop(0, "#6E462A");
      deskGrad.addColorStop(1, "#2F1B0E");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-172, -108);
          ctx.lineTo(172, -108);
          ctx.lineTo(206, 118);
          ctx.lineTo(-206, 118);
          ctx.closePath();
        },
        deskGrad,
        4.0,
        "#E5BA5F",
      );

      // S-curved 3D illuminated cream parchment resting on desk
      const parchGrad = ctx.createLinearGradient(-145, -100, 155, 105);
      parchGrad.addColorStop(0, "#FCF3DC");
      parchGrad.addColorStop(0.65, "#F2E0B6");
      parchGrad.addColorStop(1, "#DEC490");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-142, -96);
          ctx.quadraticCurveTo(0, -106, 142, -96);
          ctx.lineTo(168, 98);
          ctx.quadraticCurveTo(0, 110, -168, 98);
          ctx.closePath();
        },
        parchGrad,
        3.8,
      );
      // Rolled top & bottom parchment cylinders
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(-156, -112, 312, 24, 11);
        },
        "#E7CFA0",
        3.6,
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(-182, 88, 364, 26, 12);
        },
        "#DEC28E",
        3.6,
      );

      // Golden illuminated geometric border
      ctx.strokeStyle = "rgba(194, 144, 46, 0.62)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-124, -74);
      ctx.lineTo(124, -74);
      ctx.lineTo(144, 72);
      ctx.lineTo(-144, 72);
      ctx.closePath();
      ctx.stroke();

      // 4 progressive golden geometric lines written right-to-left (Arabic flow, ZERO gibberish characters!)
      const totalLines = 4;
      const lineProg = w01 * totalLines;
      let nibX = 96;
      let nibY = -44;
      ctx.lineCap = "round";
      for (let i = 0; i < totalLines; i++) {
        const lp = clamp01Num(lineProg - i);
        if (lp <= 0.005) continue;
        const ly = -44 + i * 32;
        const rightX = 104 + i * 4;
        const leftX = -(104 + i * 4);
        const curX = lerpNum(rightX, leftX, lp);
        ctx.strokeStyle = "#C68E2B";
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(rightX, ly);
        ctx.quadraticCurveTo(lerpNum(rightX, curX, 0.5), ly - 4 * Math.sin(lp * Math.PI), curX, ly);
        ctx.stroke();

        // Subtle geometric diamond accents along completed segments
        if (lp > 0.45) {
          const dx = lerpNum(rightX, leftX, 0.35);
          ctx.fillStyle = "#E4AE43";
          ctx.beginPath();
          ctx.arc(dx, ly - 9, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        nibX = curX;
        nibY = ly;
      }

      // Animated carved reed Qalam pen gliding smoothly at the active writing nib!
      const microOscX = Math.sin(t * 11.5) * 3.5 * (w01 < 0.99 ? 1 : 0.2);
      const microOscY = Math.abs(Math.cos(t * 11.5)) * -4.2 * (w01 < 0.99 ? 1 : 0.2);
      const qx = nibX + microOscX;
      const qy = nibY + microOscY;
      glow(qx, qy, 34, "#FFE494", 0.58);

      ctx.save();
      ctx.translate(qx, qy);
      ctx.rotate(-0.62 + Math.sin(t * 5.2) * 0.04);
      // Pen shadow on parchment
      ctx.strokeStyle = "rgba(32, 22, 12, 0.26)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(4, 8);
      ctx.lineTo(148, 42);
      ctx.stroke();
      // Split calligraphy reed nib
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(26, -8);
          ctx.lineTo(26, 8);
          ctx.closePath();
        },
        "#E5B85B",
        2.8,
      );
      // Bamboo/walnut reed shaft with brass band
      const reedGrad = ctx.createLinearGradient(24, -10, 178, 10);
      reedGrad.addColorStop(0, "#8C5932");
      reedGrad.addColorStop(0.5, "#B57947");
      reedGrad.addColorStop(1, "#59351C");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.roundRect(24, -8.5, 158, 17, 7);
        },
        reedGrad,
        3.4,
      );
      inkShape(
        () => {
          ctx.beginPath();
          ctx.rect(36, -9, 12, 18);
        },
        "#F0C86B",
        2.6,
      );
      ctx.restore();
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
      const halfH = lerpNum(32, 182, u);
      const waveX = Math.sin(t * 1.6) * 5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      glow(0, 0, 265, "#F8D788", 0.28 * u + pulse * 0.06);

      // S-curved 3D shaded parchment body
      const parchG = ctx.createLinearGradient(-145, -halfH, 145, halfH);
      parchG.addColorStop(0, "#FDF4DD");
      parchG.addColorStop(0.55, "#F3E1B9");
      parchG.addColorStop(1, "#DEC492");
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(-138, -halfH);
          ctx.quadraticCurveTo(0, -halfH - 10, 138, -halfH);
          ctx.bezierCurveTo(148 + waveX, -halfH * 0.3, 130 - waveX, halfH * 0.3, 142, halfH);
          ctx.quadraticCurveTo(0, halfH + 10, -142, halfH);
          ctx.bezierCurveTo(-152 - waveX, halfH * 0.3, -134 + waveX, -halfH * 0.3, -138, -halfH);
          ctx.closePath();
        },
        parchG,
        4,
      );

      // Decorative geometric gold border + central Rub el-Hizb rosette (ZERO gibberish letters)
      if (halfH > 54) {
        ctx.strokeStyle = "rgba(186, 136, 46, 0.65)";
        ctx.lineWidth = 2.8;
        ctx.strokeRect(-114, -halfH + 24, 228, Math.max(12, halfH * 2 - 48));

        if (u > 0.35) {
          ctx.save();
          ctx.translate(0, -halfH + 54);
          for (let sq = 0; sq < 2; sq++) {
            ctx.save();
            ctx.rotate((sq * Math.PI) / 4);
            ctx.strokeRect(-14, -14, 28, 28);
            ctx.restore();
          }
          ctx.restore();
        }

        const lines = Math.floor(u * 4);
        for (let i = 0; i < lines; i++) {
          const ly = -halfH + 92 + i * 44;
          if (ly > halfH - 36) break;
          ctx.beginPath();
          ctx.moveTo(-84, ly);
          ctx.quadraticCurveTo(0, ly - 5, 84, ly);
          ctx.stroke();
        }
      }

      // Turned walnut rollers with gleaming brass end-finials
      const rollerGrad = ctx.createLinearGradient(0, -18, 0, 18);
      rollerGrad.addColorStop(0, "#8A5430");
      rollerGrad.addColorStop(0.5, "#5E361C");
      rollerGrad.addColorStop(1, "#381E0E");
      for (const ry of [-halfH - 16, halfH - 16]) {
        ctx.save();
        ctx.translate(0, ry + 16);
        inkShape(() => { ctx.beginPath(); ctx.roundRect(-184, -10, 26, 20, 7); }, "#E6BC62", 3.4);
        inkShape(() => { ctx.beginPath(); ctx.roundRect(158, -10, 26, 20, 7); }, "#E6BC62", 3.4);
        inkShape(() => { ctx.beginPath(); ctx.roundRect(-164, -17, 328, 34, 14); }, rollerGrad, 4);
        ctx.restore();
      }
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
      drewScenePrayerMat = true;
      const s = clampNum(scaleVal, 0.4, 2.2);
      ctx.save();
      if (glow01 > 0.05) glow(cx, y, 250 * s, "#F9D67A", 0.24 * glow01);
      // Generously proportioned perspective woven prayer rug so Qiyam, Ruku & full Sujood stay 100% framed inside!
      const topHalfW = 148 * s;
      const botHalfW = 204 * s;
      const topY = y - 34 * s;
      const botY = y + 38 * s;
      ctx.strokeStyle = "#D9A944";
      ctx.lineWidth = Math.max(1.4, 2.0 * s);
      for (let i = 0; i < 5; i++) {
        const frac = (i + 0.5) / 5;
        const fy = lerpNum(topY + 4 * s, botY - 4 * s, frac);
        const lx = lerpNum(cx - topHalfW, cx - botHalfW, frac);
        const rx = lerpNum(cx + topHalfW, cx + botHalfW, frac);
        ctx.beginPath();
        ctx.moveTo(lx, fy);
        ctx.lineTo(lx - 10 * s, fy);
        ctx.moveTo(rx, fy);
        ctx.lineTo(rx + 10 * s, fy);
        ctx.stroke();
      }
      inkShape(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - topHalfW, topY);
          ctx.lineTo(cx + topHalfW, topY);
          ctx.lineTo(cx + botHalfW, botY);
          ctx.lineTo(cx - botHalfW, botY);
          ctx.closePath();
        },
        "#1A5E4A",
        4,
        "#E5B95C",
      );
      ctx.strokeStyle = "#E9C46A";
      ctx.lineWidth = 2.8 * s;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW + 18 * s, topY + 6 * s);
      ctx.lineTo(cx + topHalfW - 18 * s, topY + 6 * s);
      ctx.lineTo(cx + botHalfW - 22 * s, botY - 7 * s);
      ctx.lineTo(cx - botHalfW + 22 * s, botY - 7 * s);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + topHalfW * 0.52, topY + 10 * s);
      ctx.lineTo(cx + (topHalfW + botHalfW) * 0.42, (topY + botY) * 0.5);
      ctx.lineTo(cx + botHalfW * 0.52, botY - 11 * s);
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

    foreground(kind, darkHex = "#0A101C", rimHex = "#E9C46A") {
      const drawForeground = () => {
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        if (kind === "arch_frame") {
          // Close 2.5D Moorish arch frame around outer borders — keeps top caption corridor (x=165..915, y=135..455) 100% clear!
          ctx.beginPath();
          ctx.moveTo(-220, -220);
          ctx.lineTo(W + 220, -220);
          ctx.lineTo(W + 220, H + 220);
          ctx.lineTo(-220, H + 220);
          ctx.closePath();

          // Inner cutout window (counter-clockwise)
          ctx.moveTo(92, H + 160);
          ctx.lineTo(990, H + 160);
          ctx.lineTo(990, 420);
          ctx.quadraticCurveTo(988, 92, W * 0.5, 58);
          ctx.quadraticCurveTo(92, 92, 92, 420);
          ctx.closePath();

          ctx.fillStyle = darkHex;
          ctx.fill("evenodd");

          // Warm golden inner rim light along foreground arch silhouette
          ctx.strokeStyle = rgbaOf(rimHex, 0.42);
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(92, H + 120);
          ctx.lineTo(92, 420);
          ctx.quadraticCurveTo(92, 92, W * 0.5, 58);
          ctx.quadraticCurveTo(988, 92, 990, 420);
          ctx.lineTo(990, H + 120);
          ctx.stroke();
        } else if (kind === "colonnade_pillars") {
          for (const side of [-1, 1]) {
            const px = side < 0 ? 32 : W - 32;
            const pw = 128;
            const pg = ctx.createLinearGradient(px - pw * 0.5, 0, px + pw * 0.5, 0);
            pg.addColorStop(side < 0 ? 0 : 1, darkHex);
            pg.addColorStop(side < 0 ? 1 : 0, "#172338");
            ctx.fillStyle = pg;
            ctx.fillRect(px - pw * 0.5, -120, pw, H + 260);
            ctx.strokeStyle = rgbaOf(rimHex, 0.36);
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(px - side * pw * 0.5, -120);
            ctx.lineTo(px - side * pw * 0.5, H + 140);
            ctx.stroke();
          }
        } else if (kind === "olive_branches") {
          const sway = Math.sin(t * 1.85) * 14;
          for (const side of [-1, 1]) {
            const rootX = side < 0 ? -45 : W + 45;
            const rootY = side < 0 ? 545 : 610;
            const tipX = side < 0 ? 185 + sway * 0.5 : W - 185 + sway * 0.5;
            const tipY = rootY + 95 + sway * 0.7;

            ctx.strokeStyle = darkHex;
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.moveTo(rootX, rootY);
            ctx.quadraticCurveTo((rootX + tipX) * 0.5, rootY + 18, tipX, tipY);
            ctx.stroke();

            for (let k = 0; k < 7; k++) {
              const f = (k + 1) / 7.5;
              const lx = lerpNum(rootX, tipX, f);
              const ly = lerpNum(rootY, tipY, f) + (k % 2 === 0 ? -18 : 22);
              const lRot = (side < 0 ? 0.45 : Math.PI - 0.45) + (k % 2 === 0 ? -0.38 : 0.42) + sway * 0.012;
              ctx.save();
              ctx.translate(lx, ly);
              ctx.rotate(lRot);
              ctx.fillStyle = darkHex;
              ctx.beginPath();
              ctx.ellipse(20, 0, 26, 9.5, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = rgbaOf(rimHex, 0.38);
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (kind === "cliff_silhouette" || kind === "desert_rocks") {
          for (const side of [-1, 1]) {
            ctx.beginPath();
            if (side < 0) {
              ctx.moveTo(-180, H + 180);
              ctx.lineTo(-180, 1545);
              ctx.lineTo(135, 1615);
              ctx.lineTo(310, 1745);
              ctx.lineTo(445, H + 180);
            } else {
              ctx.moveTo(W + 180, H + 180);
              ctx.lineTo(W + 180, 1525);
              ctx.lineTo(W - 155, 1605);
              ctx.lineTo(W - 335, 1755);
              ctx.lineTo(W - 470, H + 180);
            }
            ctx.closePath();
            ctx.fillStyle = darkHex;
            ctx.fill();
            ctx.strokeStyle = rgbaOf(rimHex, 0.38);
            ctx.lineWidth = 3.5;
            ctx.stroke();
          }
        } else {
          // mist_veil
          const mg = ctx.createLinearGradient(0, H - 420, 0, H + 100);
          mg.addColorStop(0, rgbaOf(rimHex, 0));
          mg.addColorStop(0.52, rgbaOf(rimHex, 0.14));
          mg.addColorStop(1, rgbaOf(darkHex, 0.65));
          ctx.fillStyle = mg;
          ctx.fillRect(-260, H - 420, W + 520, 520);
        }
        ctx.restore();
      };

      if (inExplicitLayer) drawForeground();
      else withParallaxDepth(1.36, drawForeground);
    },

    bokeh(count = 12, colorHex = "#FDE29B", alpha = 0.18) {
      const drawBokeh = () => {
        const n = Math.min(24, Math.max(3, Math.floor(count)));
        const baseA = clamp01Num(alpha) * (0.85 + 0.15 * breath + pulse * 0.2);
        if (baseA <= 0.004) return;
        ctx.save();
        for (let i = 0; i < n; i++) {
          const r1 = rand(i * 17 + 91);
          const r2 = rand(i * 17 + 92);
          const r3 = rand(i * 17 + 93);
          const spanY = H - 360;
          const bx = lerpNum(-60, W + 60, r1) + Math.sin(t * (0.5 + r3 * 0.6) + i) * 38;
          const by = H + 60 - (((r2 * spanY + t * (22 + r3 * 28)) % spanY + spanY) % spanY);
          // Keep top caption box clear of bright foreground bokeh blobs
          if (by < 470 && bx > 160 && bx < 920) continue;
          const rad = lerpNum(22, 66, r3);
          const g = ctx.createRadialGradient(bx, by, rad * 0.1, bx, by, rad);
          g.addColorStop(0, rgbaOf(colorHex, baseA * 0.85));
          g.addColorStop(0.65, rgbaOf(colorHex, baseA * 0.38));
          g.addColorStop(1, rgbaOf(colorHex, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      if (inExplicitLayer) drawBokeh();
      else withParallaxDepth(1.48, drawBokeh);
    },

    rain(intensity = 0.75, angleRad = 0.22, colorHex = "#A7C8EB") {
      const count = Math.floor(clampNum(intensity, 0.1, 1.5) * 90);
      const dx = Math.sin(angleRad) * 62;
      const dy = Math.cos(angleRad) * 62;
      const spanX = W + 400;
      const spanY = H + 300;
      ctx.save();
      ctx.strokeStyle = rgbaOf(colorHex, 0.44);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (let i = 0; i < count; i++) {
        const speed = 1300 + rand(i * 5 + 1) * 700;
        const rx = ((((rand(i * 5 + 2) * spanX + t * speed * Math.sin(angleRad)) % spanX) + spanX) % spanX) - 200;
        const ry = ((((rand(i * 5 + 3) * spanY + t * speed) % spanY) + spanY) % spanY) - 150;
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
          glow(px, py, rad * 3.4, colorHex, 0.42 + voice * 0.16 + pulse * 0.1);
          ctx.fillStyle = rgbaOf(colorHex, 0.85);
          ctx.beginPath();
          ctx.arc(px, py, rad * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === "wind_leaves") {
          const leafSpanX = W + 300;
          px = ((((r1 * leafSpanX + t * (160 + r3 * 140)) % leafSpanX) + leafSpanX) % leafSpanX) - 150;
          py = yMin + ((((r2 * spanY + Math.sin(t * 2.8 + i) * 64) % spanY) + spanY) % spanY);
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
          const dustSpanX = W + 240;
          px = ((((r1 * dustSpanX + t * (28 + r3 * 36)) % dustSpanX) + dustSpanX) % dustSpanX) - 120;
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
      const resolvedProp: Sabr2DPropId | undefined =
        drewScenePrayerMat &&
        (actorOpts.prop === "prayer_mat" ||
          (actorOpts.prop === undefined && isSabrSalahAction(safeAction)))
          ? "none"
          : actorOpts.prop;

      const clampedScale = clampNum(scaleVal, 0.55, 1.48);
      const facing: 1 | -1 = actorOpts.facing === -1 ? -1 : 1;
      let finalX = clampNum(x, 120, W - 120);
      let finalWalkCycle: number | undefined;

      if (isSabrWalkingAction(safeAction)) {
        const stepWorldPx = SABR_STEP_STRIDE_LOCAL * clampedScale;
        if (
          Number.isFinite(actorOpts.walkStartX) &&
          Number.isFinite(actorOpts.walkEndX)
        ) {
          const sx = clampNum(actorOpts.walkStartX as number, 110, W - 110);
          const ex = clampNum(actorOpts.walkEndX as number, 110, W - 110);
          finalX = lerpNum(sx, ex, p);
          const totalSteps = Math.max(0.5, Math.abs(ex - sx) / stepWorldPx);
          finalWalkCycle = p * totalSteps * 0.5;
        } else if (opts.detectedWalkSpan) {
          const sx = clampNum(opts.detectedWalkSpan.startX, 110, W - 110);
          const ex = clampNum(opts.detectedWalkSpan.endX, 110, W - 110);
          finalX = lerpNum(sx, ex, p);
          const totalSteps = Math.max(0.5, Math.abs(ex - sx) / stepWorldPx);
          finalWalkCycle = p * totalSteps * 0.5;
        } else if (opts.staticActorX) {
          const wp = computeSabrZeroSlipWalkPlacement({
            baseX: finalX,
            progress01: p,
            beatDurationSec,
            scale: clampedScale,
            facing,
            action: safeAction,
            minX: 135,
            maxX: W - 135,
          });
          finalX = wp.x;
          finalWalkCycle = wp.walkCycle;
        } else {
          finalWalkCycle = p * beatDurationSec * getSabrDefaultStepHz(safeAction) * 0.5;
        }
      }

      const resolvedFloorY = clampNum(floorY, 920, H - 140);
      const resolvedStyle = actorOpts.style || "cel_outlined";
      const resolvedKufi = actorOpts.kufiColor || "gold";
      const drawOpts = {
        x: finalX,
        floorY: resolvedFloorY,
        scale: clampedScale,
        facing,
        tSec: t,
        beatProgress01: p,
        walkCycle: finalWalkCycle,
        style: resolvedStyle,
        action: safeAction,
        prop: resolvedProp,
        kufiColor: resolvedKufi,
        garmentColor: actorOpts.garmentColor,
        garmentMode: actorOpts.garmentMode,
        voiceEnergy: Math.min(1, voice * 0.75 + pulse * 0.35),
        drawReflection: Boolean(actorOpts.drawReflection),
      };
      drawSabr2DStickman(ctx, drawOpts);
      if (opts.onActorHeadRendered) {
        const sk = solveSabr2DStickmanSkeleton(drawOpts);
        reportHeadToScreen(
          sk.headCenter.x,
          sk.headCenter.y,
          Math.max(sk.headRx, sk.headRy),
          resolvedKufi,
          resolvedStyle,
        );
      }
    },

    poseActor(x, floorY, scaleVal, livePose, actorOpts = {}) {
      // HARD SALAFI RUNTIME LOCK: never render any human silhouette on symbolic-only beats!
      if (!allowActor) return null;
      const clampedScale = clampNum(scaleVal, 0.55, 1.48);
      const resolvedFloorY = clampNum(floorY, 920, H - 140);
      const resolvedStyle = actorOpts.style || "cel_outlined";
      const resolvedKufi = actorOpts.kufiColor || "gold";
      const anchors = drawSabr2DLiveKinematicActor(ctx, {
        x: clampNum(x, 110, W - 110),
        floorY: resolvedFloorY,
        scale: clampedScale,
        facing: actorOpts.facing === -1 ? -1 : 1,
        tSec: t,
        beatProgress01: p,
        beatDurationSec,
        voiceEnergy: Math.min(1, voice * 0.75 + pulse * 0.35),
        style: resolvedStyle,
        kufiColor: resolvedKufi,
        garmentColor: actorOpts.garmentColor,
        garmentMode: actorOpts.garmentMode,
        drawReflection: Boolean(actorOpts.drawReflection),
        suppressPrayerMat: drewScenePrayerMat,
        pose: livePose || {},
      });
      reportHeadToScreen(
        anchors.head.x,
        anchors.head.y,
        anchors.head.r,
        resolvedKufi,
        resolvedStyle,
      );
      return anchors;
    },
  };

  return api;
}

/**
 * Cohesive studio finishing pass applied in screen-space after each live beat renders:
 *   1. Soft optical cinema vignette around outer borders
 *   2. Gentle top-corridor contrast veil so bright skies never wash out white+gold Bulgarian captions
 *   3. Subtle warm Kalima-Sync highlight bloom synchronized to speech word pulses
 */
export function applySabrStudioCinemaGrade(
  ctx: any,
  opts: { voice?: number; pulse?: number; tSec?: number } = {},
): void {
  const W = SABR_LIVE_W;
  const H = SABR_LIVE_H;
  const pulse = clamp01Num(opts.pulse ?? 0);
  const voice = clamp01Num(opts.voice ?? 0);
  const tSec = Number.isFinite(opts.tSec) ? (opts.tSec as number) : 0;

  ctx.save();
  // 1. Top caption readability contrast veil (y = 0..465)
  const topVeil = ctx.createLinearGradient(0, 0, 0, 465);
  topVeil.addColorStop(0, "rgba(4, 7, 15, 0.32)");
  topVeil.addColorStop(0.65, "rgba(4, 7, 15, 0.14)");
  topVeil.addColorStop(1, "rgba(4, 7, 15, 0)");
  ctx.fillStyle = topVeil;
  ctx.fillRect(0, 0, W, 465);

  // 2. Theatrical split-tone optical cinema lens vignette (cool midnight indigo outer corners)
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.52, W * 0.36, W * 0.5, H * 0.52, H * 0.65);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(0.68, "rgba(4, 8, 18, 0.09)");
  vig.addColorStop(1, "rgba(3, 6, 15, 0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 3. Subtle warm golden anamorphic Kalima-Sync glow breath across center hero stage
  const bloomA = 0.022 + voice * 0.020 + pulse * 0.032;
  const bloom = ctx.createRadialGradient(W * 0.5, H * 0.54, 40, W * 0.5, H * 0.54, 700);
  bloom.addColorStop(0, `rgba(255, 226, 154, ${bloomA.toFixed(3)})`);
  bloom.addColorStop(0.55, `rgba(244, 188, 92, ${(bloomA * 0.45).toFixed(3)})`);
  bloom.addColorStop(1, "rgba(244, 188, 92, 0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  // 4. Whisper-subtle bottom cinema frame grounding gradient (keeps TikTok UI zone anchored)
  const botVeil = ctx.createLinearGradient(0, H - 220, 0, H);
  botVeil.addColorStop(0, "rgba(3, 6, 14, 0)");
  botVeil.addColorStop(1, "rgba(3, 6, 14, 0.28)");
  ctx.fillStyle = botVeil;
  ctx.fillRect(0, H - 220, W, 220);

  // 5. Delicate foreground depth dust motes when tSec is supplied (1.4x parallax studio air)
  if (tSec > 0) {
    for (let i = 0; i < 6; i++) {
      const mx = (((i * 211 + tSec * (14 + (i % 3) * 5)) % (W + 100)) + (W + 100)) % (W + 100) - 50;
      const my = 540 + ((i * 187) % 1020) + Math.sin(tSec * 1.1 + i * 2.1) * 20;
      const r = 3.2 + (i % 3) * 1.8;
      const a = (0.14 + pulse * 0.08) * (0.65 + 0.35 * Math.sin(tSec * 1.9 + i));
      const mg = ctx.createRadialGradient(mx, my, 0, mx, my, r * 3.0);
      mg.addColorStop(0, `rgba(255, 236, 178, ${a.toFixed(3)})`);
      mg.addColorStop(1, "rgba(255, 236, 178, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, r * 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Concise API reference injected into the Gemini 60fps Live Animation Coder system prompt.
 */
export const SABR_LIVE_API_PROMPT_REFERENCE = `
=== SABR 2D LIVE 60FPS STUDIO CINEMA API (1080x1920 @ 60fps, @sabr.stories4 Graphic-Novel Style) ===
Your function body receives: (ctx, api, p, t, voice)
  - p: normalized beat progress 0..1 (smoothly advances 0.0 -> 1.0 over the beat)
  - t: continuous elapsed seconds (for waves, rain, wind, flames, particles, stars)
  - voice: 0..1 live narrator voice energy
  - api.pulse: 0..1 Kalima-Sync word-onset emphasis pulse (peaks smoothly on each spoken word!)
  - api.breath: 0..1 smooth 60fps organic breathing sine wave
  - Canvas size: api.W = 1080, api.H = 1920, api.CX = 540, api.CY = 960
  - SAFE LAYOUT: Keep y = 0..465 open atmospheric sky/dark upper framing so top white+gold Bulgarian captions stay crystal clear! Place hero visual storytelling across y = 520..1620!

MATH & DETERMINISTIC PRNG (NEVER use Math.random()!):
  api.clamp(v,lo,hi), api.clamp01(v), api.lerp(a,b,u), api.smoothstep(u), api.easeOut(u), api.easeInOut(u), api.easeOutBack(u), api.range(p,start,end), api.sin(x), api.cos(x), api.rand(idx)

2.5D MULTI-PLANE CAMERA & PARALLAX LAYERS:
  api.camera(zoom, panX, panY, rotDeg)  // Call ONCE at top! Supports multi-angle zooms 0.95..1.48x (wide 1.0, medium knee-up 1.24, close-up detail 1.38, tracking panX -45..45)!
  api.layer(depth, () => { ... })       // Optional explicit 2.5D parallax plane: 0.25 far background, 0.72 midground, 1.0 hero stage, 1.32 close foreground!

PLANE 1 & 2 — SKIES, CELESTIAL, HORIZONS, HAZE & GROUNDS (ALWAYS call api.sky(...) first!):
  api.sky(topHex, midHex, botHex, horizonGlowHex?, horizonY?)
  api.celestial("crescent"|"full_moon"|"dawn_sun"|"zenith_radiance", x, y, r, alpha?)  // Keep moons at x<=160 or x>=920 when y<460!
  api.stars(count, seedOffset?, maxY?, alpha?)
  api.clouds(count, yBase, speed, fillHex?, rimHex?, alpha?)
  api.horizon("mountains"|"dunes"|"hills"|"mosque_skyline"|"sea_waves"|"cliff_ridge"|"cypress_garden", yBase, fillHex, rimHex?, seedOffset?)
  api.atmosphereHaze(yCenter, height?, colorHex?, alpha?)  // Soft volumetric mist separating horizon from midground!
  api.ground(yTop, fillHex, accentHex?, "meadow_grass"|"desert_sand"|"stone_courtyard"|"marble_tiles"|"water_mirror"|"dark_void"|"mountain_path"|"cracked_earth", vitality01?)

PLANE 3 — ARCHITECTURAL & NATURE SET-PIECES (Museum-grade 3D Islamic architecture):
  api.arch(cx, baseY, w, h, { wallHex?, trimHex?, innerTopHex?, innerBotHex?, doorOpen01?, glowHex?, glowAlpha?, fullWall? })
  api.courtyardArcade(yBase, archCount?, wallHex?, trimHex?, glowHex?)
  api.mihrab(cx, baseY, scale?, glow01?)
  api.minaret(x, baseY, height?, glow01?)
  api.fountain(cx, baseY, scale?, flow01?)
  api.lecternTable(cx, baseY, width?, height?, woodHex?) // Top surface is topY = baseY - height - 12: place hourglass at cy = topY - 196*scale, mushaf at cy = topY - 144*scale, qalamScroll at cy = topY - 116*scale, candle at cy = topY - 66*scale!
  api.pillar(x, baseY, w, h, fillHex?, rimHex?)
  api.hangingLantern(x, topY, chainLen, scale?, swayAmp?)   // Vertical mosque lantern (keep topY=0 lanterns at x<=130 or x>=950; NEVER Aladdin oil lamp!)
  api.oliveTree(x, baseY, height, windStrength?, leafFall01?)
  api.pathway(xBot, xTop, yBot, yTop, wBot, wTop, fillHex?, glow01?)
  api.bridge(x1, x2, yBase, archH, build01?, fillHex?)
  api.tent(x, baseY, scale?, windPhase?)
  api.lightShafts(xOrigin, yOrigin, spreadW, length, count?, colorHex?, alpha?)

LIVING 60FPS FOCAL METAPHORS (100% Salafi Halal):
  api.hourglass(cx, cy, scale?, drain01?)
  api.sundial(cx, cy, scale?, shadowAngleRad?)
  api.mushaf(cx, cy, scale?, open01?, pageTurnCycle?, showPlinth?)
  api.qalamScroll(cx, cy, scale?, write01?)
  api.scale(cx, cy, scale?, tiltRad?)
  api.chains(x1, y1, x2, y2, break01?)
  api.waterRipples(cx, cy, maxR?, count?, dropProgress01?)
  api.scroll(cx, cy, scale?, unroll01?)
  api.geometricStar(cx, cy, radius, rotRad?, unfold01?, colorHex?)
  api.shield(cx, cy, scale?, pulse01?)
  api.heartVessel(cx, cy, scale?, purify01?)
  api.seedToSprout(cx, baseY, scale?, grow01?)
  api.boat(x, waterY, scale?, bobPhase?, sailFill01?)
  api.key(cx, cy, scale?, turn01?)
  api.prayerMat(cx, y, scale?, glow01?)
  api.candle(cx, cy, scale?, flickerPhase?)

PLANE 4 — FOREGROUND 2.5D FRAMING, BOKEH, WEATHER & CUSTOM BESPOKE ART:
  api.foreground("arch_frame"|"olive_branches"|"cliff_silhouette"|"colonnade_pillars"|"desert_rocks"|"mist_veil", darkHex?, rimHex?)
  api.bokeh(count?, colorHex?, alpha?)
  api.rain(intensity?, angleRad?, colorHex?)
  api.lightning(progress01, x?)
  api.particles("rising_motes"|"golden_sparks"|"wind_leaves"|"dust_drift"|"rain_mist", count?, colorHex?, yMin?, yMax?)
  api.glow(x, y, radius, colorHex, alpha?)
  api.inkShape(() => { ctx.beginPath(); ... }, fillStyle, strokeWidth?, rimHex?) // Draw bespoke custom cel-shaded speech-specific props & details with bold #15141A graphic-novel outlines!

100% LIVE PARAMETRIC 2-BONE IK FACELESS ACTOR — ZERO PRE-RECORDED ACTIONS!
(ONLY when allowActor === TRUE! NEVER call when allowActor === FALSE! NEVER hand-draw human heads/bodies with inkShape!):
  const rig = api.poseActor(x, floorY, scale, {
    locomotion: "stand" | "walk" | "kneel" | "sit" | "salah_qiyam" | "salah_ruku" | "salah_sujood" | "salah_jalsah",
    crouch: 0..1,          // Continuous smooth knee/hip bend (0 = upright, 0.5 = bending, 1 = deep crouch/kneel)
    seatHeight: 0..90,     // When locomotion === "sit": 0 = seated on floor/rug, 60 = seated on bench/chair
    strideSpread: 16..42,  // Foot stance width when standing
    torsoLean: -0.25..0.75,// Spine forward/back lean in radians (+ = lean forward, - = lean back)
    headTilt: -0.45..0.55, // Head pitch in radians (- = gaze up at sky/light, + = look down at hands/book/water)
    walk: { startX: 280, endX: 680, stepHz: 1.85 }, // Automatic 0.000px ZERO-SLIP 2-bone IK stride when locomotion === "walk"!
    frontHand: { dx: 52, dy: -24 } /* OR { worldX: 610, worldY: 1320 } */, // Live 2-bone IK front hand target! (+dx forward, -dy up, +dy down from shoulder, OR exact canvas worldX/worldY!)
    backHand:  { dx: 34, dy: -10 } /* OR { worldX: 575, worldY: 1335 } */, // Live 2-bone IK back hand target!
  }, {
    facing: 1 | -1,
    kufiColor: "gold" | "terracotta" | "teal" | "emerald" | "none",
    garmentColor: "ivory" | "sand" | "slate" | "emerald" | "navy",
    garmentMode: "travel_tunic" | "flowing_thobe",
    style: "cel_outlined" | "void_glow",
    drawReflection: false,
  });
  // Returns rig = { x, floorY, head: {x,y,r}, shoulder: {x,y}, chest: {x,y}, pelvis: {x,y}, frontHand: {x,y}, backHand: {x,y} } (or null if allowActor=false)!
  // ATTACH LIVE-CODED PROPS DIRECTLY TO HANDS: Use rig.frontHand.x, rig.frontHand.y (after checking if (rig)) with api.inkShape(...) to animate ANY brand-new live interaction (cup, scroll, pen, coin, sapling, lantern, key, staff, stone, water drops) or call api.poseActor TWICE for 2 interacting Muslim brothers (e.g. hero's frontHand worldX/worldY resting gently on companion.shoulder.x, companion.shoulder.y)!
  // AUTHENTIC SUNNAH SALAH: When depicting Islamic prayer pillars, set locomotion to "salah_qiyam", "salah_ruku", "salah_sujood", or "salah_jalsah" so Bukhari 822 Sunnah bone alignment is 100% preserved!
`.trim();

