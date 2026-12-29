/**
 * SABR 2D LIVING 60FPS ANIMATED WORLDS (WORLDS 9–16)
 *
 * Eight bespoke, genuinely animated 1080×1920 @ 60fps pure-2D cel-shaded worlds where
 * every focal subject physically moves in real time (ZERO static AI pictures/slideshows!):
 *   9.  `sabr_hourglass_sanctuary`   — Real 60fps falling golden sand stream, draining upper bulb & growing cone
 *   10. `sabr_sundial_courtyard`     — Real sweeping sunbeam, live rotating gnomon shadow & swaying olive trees
 *   11. `sabr_mushaf_rehal_light`    — Real 60fps curved Bezier turning Mushaf pages on carved rehal (0 fake text, 0 tasbih!)
 *   12. `sabr_breaking_chains_void`  — Real 60fps tension vibration -> chain snap physics, recoiling links & molten sparks
 *   13. `sabr_opening_arch_doors`    — Real 60fps 3D-projected cedar sanctuary doors swinging open into golden dawn rays
 *   14. `sabr_fountain_ripples_night`— Real 60fps falling droplets & concentric expanding water ripples + swaying mosque lantern
 *   15. `sabr_olive_cliff_dawn`      — Real 60fps aerodynamic wind-swaying olive tree, detaching leaves & rising Fajr sunrise
 *   16. `sabr_geometric_girih_dome`  — Real 60fps unfolding Islamic 8/12-point sacred girih geometry & voice-reactive light
 *
 * STRICT SALAFI HALAL COMPLIANCE:
 *   - 100% pure inanimate architecture, nature, geometric craft & symbolic physics (ZERO humans/faces/animals/birds).
 *   - ZERO tasbih / prayer beads (misbaha), ZERO Aladdin / genie oil lamps, ZERO occult symbols, ZERO fake Arabic text.
 *   - 100% deterministic seeded PRNG (ZERO Math.random(), zero flicker at 60fps).
 */

import type { Sabr2DBeatPlan } from "./sabr-2d-worlds";

const W = 1080;
const H = 1920;
const INK_DARK = "#0B0E14";

export interface LivingWorldCameraHint {
  zoom: number;
  panX: number;
  panY: number;
  parallaxNormX: number;
}

export interface LivingWorldSharedHelpers {
  drawStarfield: (
    ctx: any,
    tSec: number,
    maxY: number,
    alphaScale: number,
    parallaxX: number,
  ) => void;
  drawCrescentMoon: (
    ctx: any,
    cx: number,
    cy: number,
    radius: number,
    fillColor: string,
    cutoutColor: string,
    glowAlpha?: number,
  ) => void;
  drawLightRaysLayer: (
    ctx: any,
    tSec: number,
    voiceEnergy: number,
    parallaxX: number,
  ) => void;
  drawGlowMotesLayer: (
    ctx: any,
    tSec: number,
    alphaScale: number,
    goldOnly: boolean,
    parallaxX: number,
  ) => void;
  traceRoundedRect: (
    ctx: any,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => void;
}

// ============================================================================
// DETERMINISTIC MATH & SEEDED PARTICLE TABLES (ZERO PER-FRAME ALLOCATIONS)
// ============================================================================

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** C2 quintic smootherstep (eliminates piecewise cubic jerk discontinuity at t=0.5) */
function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutQuart(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SandGrain {
  phase: number;
  xSpread: number;
  speed: number;
  r: number;
  bright: boolean;
}

interface ChainSpark {
  vx: number;
  vy: number;
  len: number;
  width: number;
  delay: number;
  life: number;
  gold: boolean;
}

interface OliveLeaf {
  bx: number;
  by: number;
  speedX: number;
  speedY: number;
  phase: number;
  size: number;
  spin: number;
  tone: 0 | 1 | 2;
}

interface CloudPuff {
  x0: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
}

const SAND_GRAINS: readonly SandGrain[] = (() => {
  const rnd = createSeededRng(0x5ab8901);
  const out: SandGrain[] = [];
  for (let i = 0; i < 110; i++) {
    out.push({
      phase: rnd(),
      xSpread: (rnd() - 0.5) * 14,
      speed: 0.95 + rnd() * 0.45,
      r: 1.5 + rnd() * 2.1,
      bright: rnd() > 0.35,
    });
  }
  return out;
})();

const CHAIN_SPARKS: readonly ChainSpark[] = (() => {
  const rnd = createSeededRng(0x5ab8902);
  const out: ChainSpark[] = [];
  for (let i = 0; i < 68; i++) {
    const angle = rnd() * Math.PI * 2;
    const speed = 220 + rnd() * 680;
    out.push({
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 180,
      len: 12 + rnd() * 28,
      width: 2.2 + rnd() * 3.0,
      delay: rnd() * 0.14,
      life: 0.48 + rnd() * 0.65,
      gold: rnd() > 0.28,
    });
  }
  return out;
})();

const OLIVE_LEAVES: readonly OliveLeaf[] = (() => {
  const rnd = createSeededRng(0x5ab8903);
  const out: OliveLeaf[] = [];
  for (let i = 0; i < 38; i++) {
    out.push({
      bx: 180 + rnd() * 440,
      by: 780 + rnd() * 420,
      speedX: 165 + rnd() * 220,
      speedY: -45 + rnd() * 145,
      phase: rnd() * 10,
      size: 9 + rnd() * 11,
      spin: (rnd() > 0.5 ? 1 : -1) * (2.0 + rnd() * 3.8),
      tone: (i % 3) as 0 | 1 | 2,
    });
  }
  return out;
})();

const COURTYARD_CLOUDS: readonly CloudPuff[] = (() => {
  const rnd = createSeededRng(0x5ab8904);
  const out: CloudPuff[] = [];
  for (let i = 0; i < 6; i++) {
    out.push({
      x0: rnd() * 1500,
      y: 230 + rnd() * 410,
      scale: 0.8 + rnd() * 0.75,
      speed: 14 + rnd() * 20,
      alpha: 0.16 + rnd() * 0.14,
    });
  }
  return out;
})();

// Shared Islamic pointed arch helper
function tracePointedIslamicArch(
  ctx: any,
  cx: number,
  baseY: number,
  halfW: number,
  archH: number,
): void {
  const springY = baseY - archH * 0.56;
  const peakY = baseY - archH;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx - halfW, springY);
  ctx.bezierCurveTo(
    cx - halfW,
    springY - archH * 0.24,
    cx - halfW * 0.42,
    peakY + archH * 0.08,
    cx,
    peakY,
  );
  ctx.bezierCurveTo(
    cx + halfW * 0.42,
    peakY + archH * 0.08,
    cx + halfW,
    springY - archH * 0.24,
    cx + halfW,
    springY,
  );
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
}

/**
 * Renders a smooth multi-band Gaussian-feathered volumetric light shaft (ZERO razor-sharp polygon edges!).
 */
function drawFeatheredVolumetricShaft(
  ctx: any,
  opts: {
    topX: number;
    topY: number;
    topHalfW: number;
    botX: number;
    botY: number;
    botHalfW: number;
    rgbTop: [number, number, number];
    rgbMid: [number, number, number];
    rgbBot?: [number, number, number];
    peakAlpha: number;
    fadeTopStop?: number;
    midStop?: number;
    bands?: number;
    composite?: "screen" | "source-over";
  },
): void {
  const {
    topX,
    topY,
    topHalfW,
    botX,
    botY,
    botHalfW,
    rgbTop,
    rgbMid,
    rgbBot = rgbMid,
    peakAlpha,
    fadeTopStop = 0.22,
    midStop = 0.62,
    bands = 12,
    composite = "screen",
  } = opts;
  if (peakAlpha <= 0.002) return;
  ctx.save();
  ctx.globalCompositeOperation = composite;
  for (let i = 0; i < bands; i++) {
    const frac = bands > 1 ? i / (bands - 1) : 1;
    const wMul = 1.55 - frac * 1.28; // wide soft atmospheric skirt -> luminous core
    const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
    const a = (peakAlpha / (bands * 0.36)) * (0.26 + 0.90 * gauss);
    const th = topHalfW * wMul;
    const bh = botHalfW * wMul;
    const g = ctx.createLinearGradient(topX, topY, botX, botY);
    if (fadeTopStop > 0.001) {
      g.addColorStop(0, `rgba(${rgbTop[0]}, ${rgbTop[1]}, ${rgbTop[2]}, 0)`);
      g.addColorStop(fadeTopStop, `rgba(${rgbTop[0]}, ${rgbTop[1]}, ${rgbTop[2]}, ${a.toFixed(4)})`);
    } else {
      g.addColorStop(0, `rgba(${rgbTop[0]}, ${rgbTop[1]}, ${rgbTop[2]}, ${a.toFixed(4)})`);
    }
    g.addColorStop(midStop, `rgba(${rgbMid[0]}, ${rgbMid[1]}, ${rgbMid[2]}, ${(a * 0.56).toFixed(4)})`);
    g.addColorStop(1, `rgba(${rgbBot[0]}, ${rgbBot[1]}, ${rgbBot[2]}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(topX - th, topY);
    ctx.lineTo(topX + th, topY);
    ctx.lineTo(botX + bh, botY);
    ctx.lineTo(botX - bh, botY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws an authentic hanging geometric pierced-brass Islamic mosque lantern
 * (strictly vertical architectural lantern on a chain — NEVER an Aladdin genie oil lamp!).
 */
function drawHangingMosqueLantern(
  ctx: any,
  pivotX: number,
  pivotY: number,
  chainLen: number,
  scale: number,
  tSec: number,
  phase: number,
  voiceEnergy: number,
): { bulbX: number; bulbY: number } {
  const swingRad =
    Math.sin(tSec * 1.45 + phase) * 0.068 +
    Math.sin(tSec * 2.8 + phase * 1.7) * 0.018;
  const flicker =
    0.88 +
    Math.sin(tSec * 11.4 + phase) * 0.06 +
    Math.sin(tSec * 23.1 + phase * 2.1) * 0.03 +
    voiceEnergy * 0.12;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(swingRad);

  // Interlocking forged brass chain links (zero flat dashed-line look)
  const linkStep = Math.max(8, 12 * scale);
  const linkCount = Math.max(3, Math.ceil(chainLen / linkStep));
  for (let i = 0; i < linkCount; i++) {
    const ly = i * linkStep + linkStep * 0.5;
    if (ly > chainLen + 2) break;
    const isEdge = i % 2 === 1;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = Math.max(2.6, 4.2 * scale);
    ctx.beginPath();
    ctx.ellipse(0, ly, (isEdge ? 2.2 : 4.2) * scale, 6.2 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = isEdge ? "#A97D32" : "#DFB458";
    ctx.lineWidth = Math.max(1.2, 2.0 * scale);
    ctx.beginPath();
    ctx.ellipse(0, ly, (isEdge ? 2.2 : 4.2) * scale, 6.2 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(0, chainLen);

  // Dual-pass screen-blended warm optical lantern aura
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const glowR = 165 * scale * flicker;
  const halo = ctx.createRadialGradient(0, 62 * scale, 6 * scale, 0, 62 * scale, glowR);
  halo.addColorStop(0, `rgba(255, 224, 134, ${(0.56 * flicker).toFixed(3)})`);
  halo.addColorStop(0.38, `rgba(244, 174, 62, ${(0.24 * flicker).toFixed(3)})`);
  halo.addColorStop(0.75, `rgba(235, 148, 42, ${(0.06 * flicker).toFixed(3)})`);
  halo.addColorStop(1, "rgba(240, 150, 45, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 62 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Top suspension ring & sculpted pierced brass ogee dome cap
  ctx.strokeStyle = "#E0B456";
  ctx.lineWidth = Math.max(1.8, 2.6 * scale);
  ctx.beginPath();
  ctx.arc(0, -3 * scale, 5.5 * scale, 0, Math.PI * 2);
  ctx.stroke();

  const capGrad = ctx.createLinearGradient(-24 * scale, 0, 24 * scale, 0);
  capGrad.addColorStop(0, "#5B3E15");
  capGrad.addColorStop(0.36, "#DFB256");
  capGrad.addColorStop(0.72, "#986B26");
  capGrad.addColorStop(1, "#472E0E");
  ctx.fillStyle = capGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.0 * scale;
  ctx.beginPath();
  ctx.moveTo(-26 * scale, 28 * scale);
  ctx.bezierCurveTo(-22 * scale, 12 * scale, -10 * scale, 8 * scale, 0, 0);
  ctx.bezierCurveTo(10 * scale, 8 * scale, 22 * scale, 12 * scale, 26 * scale, 28 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Decorative brass gallery collar band
  ctx.fillStyle = "#C6953B";
  ctx.fillRect(-28 * scale, 26 * scale, 56 * scale, 5.5 * scale);
  ctx.strokeRect(-28 * scale, 26 * scale, 56 * scale, 5.5 * scale);

  // Hexagonal faceted amber glass body
  const glassGrad = ctx.createRadialGradient(0, 62 * scale, 4 * scale, 0, 62 * scale, 48 * scale);
  glassGrad.addColorStop(0, "#FFFDF0");
  glassGrad.addColorStop(0.34, "#FFE188");
  glassGrad.addColorStop(0.72, "#E8A236");
  glassGrad.addColorStop(1, "#9B5816");
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-26 * scale, 31 * scale);
  ctx.lineTo(26 * scale, 31 * scale);
  ctx.lineTo(21 * scale, 96 * scale);
  ctx.lineTo(-21 * scale, 96 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Architectural vertical brass mullions & pierced Islamic pointed arch tracery inside glass
  ctx.strokeStyle = "#4A3114";
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.moveTo(-10 * scale, 31 * scale);
  ctx.lineTo(-8 * scale, 96 * scale);
  ctx.moveTo(10 * scale, 31 * scale);
  ctx.lineTo(8 * scale, 96 * scale);
  // Pointed inner arch tracery across center pane
  ctx.moveTo(-10 * scale, 50 * scale);
  ctx.quadraticCurveTo(-5 * scale, 37 * scale, 0, 34 * scale);
  ctx.quadraticCurveTo(5 * scale, 37 * scale, 10 * scale, 50 * scale);
  ctx.stroke();

  // Live flickering candle flame with soft luminous halo & crisp ivory core
  const flameH = (21 + Math.sin(tSec * 16.5 + phase) * 3.2) * scale;
  const flameLean = Math.sin(tSec * 12.2 + phase) * 2.8 * scale;
  const flameHalo = ctx.createRadialGradient(flameLean * 0.4, 65 * scale, 1, 0, 65 * scale, 18 * scale);
  flameHalo.addColorStop(0, "rgba(255, 255, 245, 0.92)");
  flameHalo.addColorStop(0.55, "rgba(255, 214, 110, 0.45)");
  flameHalo.addColorStop(1, "rgba(255, 190, 72, 0)");
  ctx.fillStyle = flameHalo;
  ctx.beginPath();
  ctx.arc(0, 65 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(0, 76 * scale);
  ctx.quadraticCurveTo(-7.5 * scale, 63 * scale, flameLean, 76 * scale - flameH);
  ctx.quadraticCurveTo(7.5 * scale, 63 * scale, 0, 76 * scale);
  ctx.closePath();
  ctx.fill();

  // Subtle specular glass highlight along left bevel pane
  ctx.strokeStyle = "rgba(255, 252, 232, 0.36)";
  ctx.lineWidth = 2.0 * scale;
  ctx.beginPath();
  ctx.moveTo(-21 * scale, 36 * scale);
  ctx.lineTo(-17 * scale, 90 * scale);
  ctx.stroke();

  // Bottom tapered brass finial with ornamental pendant bead
  ctx.fillStyle = capGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 2.8 * scale;
  ctx.beginPath();
  ctx.moveTo(-24 * scale, 96 * scale);
  ctx.lineTo(24 * scale, 96 * scale);
  ctx.lineTo(10 * scale, 114 * scale);
  ctx.lineTo(0, 129 * scale);
  ctx.lineTo(-10 * scale, 114 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#DFB358";
  ctx.beginPath();
  ctx.arc(0, 133 * scale, 3.8 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  const totalDist = chainLen + 62 * scale;
  return {
    bulbX: pivotX - Math.sin(swingRad) * totalDist,
    bulbY: pivotY + Math.cos(swingRad) * totalDist,
  };
}

function drawDriftingSoftCloud(
  ctx: any,
  cx: number,
  cy: number,
  scale: number,
  color: string,
  alpha: number,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  // Single unified closed cloud silhouette path (ZERO internal alpha overlap seam!)
  ctx.beginPath();
  ctx.moveTo(-125, 36);
  ctx.bezierCurveTo(-138, 6, -110, -24, -76, -20);
  ctx.bezierCurveTo(-68, -56, -16, -68, 12, -40);
  ctx.bezierCurveTo(38, -62, 86, -46, 92, -14);
  ctx.bezierCurveTo(126, -14, 140, 14, 126, 36);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// WORLD 9: SABR_HOURGLASS_SANCTUARY (Real 60fps flowing golden sand physics!)
// ============================================================================

export function drawWorldHourglassSanctuary(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  // 1. Deep night-to-emerald sanctuary stone chamber backdrop
  const bg = ctx.createLinearGradient(0, -120, 0, H + 120);
  bg.addColorStop(0, "#070B14");
  bg.addColorStop(0.42, "#0E1728");
  bg.addColorStop(0.75, "#152336");
  bg.addColorStop(1, "#0B111C");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, H + 360);

  // 2. Arched twilight window behind the hourglass showing starry sky & distant minaret
  const winCx = 540 + cam.parallaxNormX * 22;
  const winBaseY = 1480;
  ctx.save();
  tracePointedIslamicArch(ctx, winCx, winBaseY, 325, 920);
  ctx.save();
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(0, 520, 0, winBaseY);
  skyGrad.addColorStop(0, "#091326");
  skyGrad.addColorStop(0.55, "#142947");
  skyGrad.addColorStop(0.88, "#294662");
  skyGrad.addColorStop(1, "#6C5840");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(winCx - 360, 500, 720, 1020);

  helpers.drawStarfield(ctx, tSec, 1040, 0.72, cam.parallaxNormX * 14);
  // Position crescent cleanly in the upper-right arch sky well above the hourglass top bar (topCapY=735)
  helpers.drawCrescentMoon(
    ctx,
    winCx + 68,
    644,
    25,
    "#F8DC88",
    "#0B1830",
    0.34,
  );

  // Distant silhouettes of mosque dome & minaret framed through window
  ctx.fillStyle = "#101A2C";
  ctx.beginPath();
  ctx.arc(winCx + 115, 1340, 88, Math.PI, 0);
  ctx.fillRect(winCx + 27, 1340, 176, 150);
  ctx.fillRect(winCx - 165, 1150, 32, 340);
  ctx.moveTo(winCx - 169, 1150);
  ctx.lineTo(winCx - 149, 1070);
  ctx.lineTo(winCx - 129, 1150);
  ctx.fill();

  // 12-layer Gaussian-feathered diagonal dawn light shaft drifting smoothly across the window
  const beamShift = Math.sin(tSec * 0.45) * 28;
  drawFeatheredVolumetricShaft(ctx, {
    topX: winCx - 130 + beamShift,
    topY: 530,
    topHalfW: 115,
    botX: winCx + 195 + beamShift,
    botY: 1490,
    botHalfW: 165,
    rgbTop: [255, 228, 150],
    rgbMid: [255, 206, 112],
    rgbBot: [255, 198, 92],
    peakAlpha: 0.22,
    fadeTopStop: 0.24,
    midStop: 0.68,
    bands: 12,
  });
  ctx.restore();

  // Re-trace the pointed Islamic arch path before stroking its carved stone surround!
  tracePointedIslamicArch(ctx, winCx, winBaseY, 325, 920);
  ctx.strokeStyle = "#2E3A4D";
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // 3. Carved basalt stone sill/pedestal in foreground
  const sillY = 1465;
  const sillGrad = ctx.createLinearGradient(0, sillY, 0, H + 120);
  sillGrad.addColorStop(0, "#2C3545");
  sillGrad.addColorStop(0.18, "#1F2735");
  sillGrad.addColorStop(1, "#0B1018");
  ctx.fillStyle = sillGrad;
  ctx.fillRect(-160, sillY, W + 320, H - sillY + 200);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-160, sillY);
  ctx.lineTo(W + 160, sillY);
  ctx.stroke();

  // 4. MONUMENTAL ANIMATED BRASS & GLASS HOURGLASS (Real 60fps draining sand!)
  const hx = 540;
  const topCapY = 735;
  const waistY = 1100;
  const botCapY = 1465;
  const bulbHalfW = 166;
  const waistHalfW = 17;

  // Smooth strictly monotonic drain progression across the beat (never jumping backwards!)
  const drainFrac = clamp(0.16 + smoothstep(progress01) * 0.68, 0.14, 0.88);
  const topRemaining = 1 - drainFrac;

  // Warm ambient brass glow behind hourglass
  const ambGlow = ctx.createRadialGradient(hx, waistY, 40, hx, waistY, 390);
  ambGlow.addColorStop(0, `rgba(246, 198, 92, ${(0.24 + voiceEnergy * 0.12).toFixed(3)})`);
  ambGlow.addColorStop(0.55, "rgba(218, 152, 52, 0.08)");
  ambGlow.addColorStop(1, "rgba(180, 120, 40, 0)");
  ctx.fillStyle = ambGlow;
  ctx.beginPath();
  ctx.arc(hx, waistY, 390, 0, Math.PI * 2);
  ctx.fill();

  // Ground contact shadow
  ctx.fillStyle = "rgba(4, 6, 10, 0.56)";
  ctx.beginPath();
  ctx.ellipse(hx, botCapY + 12, 224, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glass interior shape helper
  const traceGlassPath = () => {
    ctx.beginPath();
    ctx.moveTo(hx - bulbHalfW, topCapY + 34);
    ctx.bezierCurveTo(
      hx - bulbHalfW - 8,
      topCapY + 195,
      hx - waistHalfW - 14,
      waistY - 92,
      hx - waistHalfW,
      waistY,
    );
    ctx.bezierCurveTo(
      hx - waistHalfW - 14,
      waistY + 92,
      hx - bulbHalfW - 8,
      botCapY - 195,
      hx - bulbHalfW,
      botCapY - 34,
    );
    ctx.lineTo(hx + bulbHalfW, botCapY - 34);
    ctx.bezierCurveTo(
      hx + bulbHalfW + 8,
      botCapY - 195,
      hx + waistHalfW + 14,
      waistY + 92,
      hx + waistHalfW,
      waistY,
    );
    ctx.bezierCurveTo(
      hx + waistHalfW + 14,
      waistY - 92,
      hx + bulbHalfW + 8,
      topCapY + 195,
      hx + bulbHalfW,
      topCapY + 34,
    );
    ctx.closePath();
  };

  // Translucent smoked glass fill
  ctx.save();
  traceGlassPath();
  const glassTint = ctx.createLinearGradient(hx - bulbHalfW, 0, hx + bulbHalfW, 0);
  glassTint.addColorStop(0, "rgba(180, 214, 245, 0.16)");
  glassTint.addColorStop(0.5, "rgba(18, 28, 46, 0.34)");
  glassTint.addColorStop(1, "rgba(255, 226, 158, 0.18)");
  ctx.fillStyle = glassTint;
  ctx.fill();

  // Clip inside glass to draw live draining upper sand, falling stream, & growing lower mound
  ctx.clip();

  // 4a. Upper draining sand reservoir with gentle concave funnel dip
  const upperTopY = lerp(waistY - 22, topCapY + 108, topRemaining);
  const funnelDip = 18 + Math.sin(tSec * 4.2) * 3.5;
  const upperSandGrad = ctx.createLinearGradient(hx - 150, upperTopY, hx + 150, waistY);
  upperSandGrad.addColorStop(0, "#E0A942");
  upperSandGrad.addColorStop(0.45, "#F9D97A");
  upperSandGrad.addColorStop(1, "#B67D24");
  ctx.fillStyle = upperSandGrad;
  ctx.beginPath();
  ctx.moveTo(hx - bulbHalfW - 20, upperTopY);
  ctx.quadraticCurveTo(hx, upperTopY + funnelDip, hx + bulbHalfW + 20, upperTopY);
  ctx.lineTo(hx + bulbHalfW + 20, waistY + 4);
  ctx.lineTo(hx - bulbHalfW - 20, waistY + 4);
  ctx.closePath();
  ctx.fill();

  // Shimmering ridge highlight on upper sand surface
  ctx.strokeStyle = "#FFF1BC";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(hx - bulbHalfW + 18, upperTopY + 2);
  ctx.quadraticCurveTo(hx, upperTopY + funnelDip + 2, hx + bulbHalfW - 18, upperTopY + 2);
  ctx.stroke();

  // 4b. Lower growing golden sand mound
  const moundBaseY = botCapY - 30;
  const moundPeakY = lerp(moundBaseY - 42, waistY + 135, drainFrac);
  const lowerSandGrad = ctx.createLinearGradient(hx - 165, moundPeakY, hx + 165, moundBaseY);
  lowerSandGrad.addColorStop(0, "#FFF0B0");
  lowerSandGrad.addColorStop(0.42, "#F2C058");
  lowerSandGrad.addColorStop(1, "#9B661B");
  ctx.fillStyle = lowerSandGrad;
  ctx.beginPath();
  ctx.moveTo(hx - bulbHalfW - 10, moundBaseY + 10);
  ctx.quadraticCurveTo(hx - 78, lerp(moundBaseY, moundPeakY, 0.62), hx, moundPeakY);
  ctx.quadraticCurveTo(hx + 78, lerp(moundBaseY, moundPeakY, 0.62), hx + bulbHalfW + 10, moundBaseY + 10);
  ctx.closePath();
  ctx.fill();

  // 4c. LIVE 60FPS FALLING GOLDEN SAND STREAM & SPARKLING GRAINS!
  const streamLen = Math.max(40, moundPeakY - waistY + 14);
  const streamCoreGrad = ctx.createLinearGradient(hx, waistY, hx, moundPeakY);
  streamCoreGrad.addColorStop(0, "rgba(255, 245, 200, 0.92)");
  streamCoreGrad.addColorStop(0.5, "rgba(246, 200, 96, 0.85)");
  streamCoreGrad.addColorStop(1, "rgba(255, 232, 160, 0.95)");
  ctx.strokeStyle = streamCoreGrad;
  ctx.lineWidth = 5.5 + Math.sin(tSec * 18) * 1.1;
  ctx.beginPath();
  ctx.moveTo(hx, waistY - 4);
  ctx.lineTo(hx + Math.sin(tSec * 8.5) * 1.6, moundPeakY + 4);
  ctx.stroke();

  // Individual gravity-accelerated falling sand grains + bouncing splash sparkles at mound apex
  for (let i = 0; i < SAND_GRAINS.length; i++) {
    const g = SAND_GRAINS[i];
    const u = ((g.phase + tSec * g.speed) % 1 + 1) % 1;
    // Quadratic fall (y = 0.5 g t^2) for authentic gravity acceleration!
    const fallY = waistY + u * u * streamLen;
    // C∞ smooth sand stream belly (replaces C0 Math.abs(u - 0.5) V-cusp at u=0.5!)
    const bellySin = Math.sin(u * Math.PI);
    const spread = (0.8 + 0.2 * bellySin * bellySin) * g.xSpread * (0.35 + u * 0.75);
    const gx = hx + spread;
    const grainEnv = smoothstep(u / 0.08) * (1 - smoothstep((u - 0.90) / 0.10));
    ctx.fillStyle = g.bright ? "#FFF7D1" : "#E5AE44";
    ctx.globalAlpha = 0.92 * grainEnv;
    ctx.beginPath();
    ctx.arc(gx, fallY, g.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Impact sparkle glow where sand strikes lower pyramid apex
  const impactR = 26 + Math.sin(tSec * 14) * 6 + voiceEnergy * 12;
  const impGrad = ctx.createRadialGradient(hx, moundPeakY, 2, hx, moundPeakY, impactR);
  impGrad.addColorStop(0, "rgba(255, 250, 224, 0.85)");
  impGrad.addColorStop(0.5, "rgba(248, 204, 96, 0.35)");
  impGrad.addColorStop(1, "rgba(248, 204, 96, 0)");
  ctx.fillStyle = impGrad;
  ctx.beginPath();
  ctx.arc(hx, moundPeakY, impactR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end glass clip

  // Crisp glass rim & glossy curved highlights
  traceGlassPath();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 252, 238, 0.48)";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hx - bulbHalfW + 24, topCapY + 72);
  ctx.bezierCurveTo(
    hx - bulbHalfW + 18,
    topCapY + 180,
    hx - 78,
    waistY - 96,
    hx - 40,
    waistY - 34,
  );
  ctx.moveTo(hx - bulbHalfW + 26, botCapY - 82);
  ctx.bezierCurveTo(
    hx - bulbHalfW + 20,
    botCapY - 190,
    hx - 76,
    waistY + 115,
    hx - 42,
    waistY + 52,
  );
  ctx.stroke();

  // Ornate carved brass frame: 2 twin side pillars + top & bottom tiered plinths
  const drawBrassPillar = (px: number) => {
    const pGrad = ctx.createLinearGradient(px - 18, 0, px + 18, 0);
    pGrad.addColorStop(0, "#7C561E");
    pGrad.addColorStop(0.38, "#F0C766");
    pGrad.addColorStop(0.75, "#A8772A");
    pGrad.addColorStop(1, "#5C3D12");
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.rect(px - 14, topCapY + 28, 28, botCapY - topCapY - 56);
    ctx.fill();
    ctx.stroke();

    // Central ornamental brass knuckle ring
    ctx.beginPath();
    ctx.ellipse(px, waistY, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawBrassPillar(hx - 196);
  drawBrassPillar(hx + 196);

  const drawBrassCap = (cy: number, isTop: boolean) => {
    const cGrad = ctx.createLinearGradient(hx - 230, 0, hx + 230, 0);
    cGrad.addColorStop(0, "#6E4B18");
    cGrad.addColorStop(0.28, "#F2CA6C");
    cGrad.addColorStop(0.62, "#C4913A");
    cGrad.addColorStop(1, "#543710");
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 5.5;

    helpers.traceRoundedRect(ctx, hx - 228, cy - 22, 456, 44, 16);
    ctx.fill();
    ctx.stroke();

    const innerY = isTop ? cy + 16 : cy - 42;
    helpers.traceRoundedRect(ctx, hx - 198, innerY, 396, 26, 8);
    ctx.fill();
    ctx.stroke();
  };
  drawBrassCap(topCapY + 12, true);
  drawBrassCap(botCapY - 12, false);
}

// ============================================================================
// WORLD 10: SABR_SUNDIAL_COURTYARD (Live rotating sun shaft & sweeping shadow!)
// ============================================================================

export function drawWorldSundialCourtyard(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  // Smooth continuous sun progression across the sky (golden afternoon -> pre-Maghrib Friday hour!)
  const sunProg = clamp01(0.18 + progress01 * 0.64 + Math.sin(tSec * 0.35) * 0.04);
  const sunAngle = lerp(-0.85, 0.85, sunProg); // sweeps smoothly left-to-right

  // 1. Rich luminous sky shifting gently from deep twilight teal to warm amber horizon
  const sky = ctx.createLinearGradient(0, -140, 0, 1280);
  sky.addColorStop(0, "#0A172A");
  sky.addColorStop(0.45, "#152E47");
  sky.addColorStop(0.78, "#294D5D");
  sky.addColorStop(1, "#C98C42");
  ctx.fillStyle = sky;
  ctx.fillRect(-180, -180, W + 360, 1500);

  // Drifting high twilight clouds
  for (const cl of COURTYARD_CLOUDS) {
    const cx = (((cl.x0 + tSec * cl.speed + cam.parallaxNormX * 22) % 1680) + 1680) % 1680 - 280;
    drawDriftingSoftCloud(ctx, cx, cl.y, cl.scale, "#32516B", cl.alpha);
  }

  // Sweeping solar halo & directional light rays moving along a true C∞ solar elevation arc (zero V-kink at zenith!)
  const sunX = 540 + Math.sin(sunAngle) * 380;
  const sunY = 472 + (1 - Math.cos(sunAngle)) * 310;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 440);
  sunGlow.addColorStop(0, "rgba(255, 240, 182, 0.56)");
  sunGlow.addColorStop(0.38, "rgba(248, 194, 88, 0.22)");
  sunGlow.addColorStop(1, "rgba(248, 180, 72, 0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 440, 0, Math.PI * 2);
  ctx.fill();

  // 2. Andalusian mosque courtyard colonnade background
  const wallTopY = 1045;
  const floorY = 1480;
  ctx.save();
  ctx.translate(cam.parallaxNormX * 22, 0);

  // Distant minaret silhouette
  ctx.fillStyle = "#142033";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4;
  ctx.fillRect(118, 690, 56, 400);
  ctx.strokeRect(118, 690, 56, 400);
  ctx.fillRect(102, 742, 88, 22);
  ctx.strokeRect(102, 742, 88, 22);
  ctx.beginPath();
  ctx.arc(146, 690, 28, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Courtyard sandstone arcade wall & green glazed roof eaves
  const wallGrad = ctx.createLinearGradient(0, wallTopY, 0, floorY);
  wallGrad.addColorStop(0, "#7C7566");
  wallGrad.addColorStop(0.65, "#4E4D49");
  wallGrad.addColorStop(1, "#2A2F38");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-160, wallTopY, W + 320, floorY - wallTopY);

  // Deep emerald roof tile band
  ctx.fillStyle = "#16523C";
  ctx.fillRect(-160, wallTopY - 24, W + 320, 34);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.strokeRect(-160, wallTopY - 24, W + 320, 34);

  // Repeating pointed courtyard arches
  const archXs = [60, 270, 480, 690, 900, 1110];
  for (const ax of archXs) {
    tracePointedIslamicArch(ctx, ax, floorY, 82, 335);
    ctx.fillStyle = "#131C2B";
    ctx.fill();
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Emerald zellige dado panel between arches
    ctx.fillStyle = "#1A5F46";
    ctx.fillRect(ax + 82, floorY - 120, 46, 120);
    ctx.strokeRect(ax + 82, floorY - 120, 46, 120);
  }
  ctx.restore();

  // 3. Perspective courtyard stone floor
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H + 120);
  floorGrad.addColorStop(0, "#3A3C42");
  floorGrad.addColorStop(0.45, "#282C36");
  floorGrad.addColorStop(1, "#121620");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-180, floorY, W + 360, H - floorY + 200);
  ctx.strokeStyle = "rgba(11, 14, 20, 0.55)";
  ctx.lineWidth = 2.5;
  for (let r = 0; r < 6; r++) {
    const ry = floorY + r * r * 18 + 26;
    ctx.beginPath();
    ctx.moveTo(-160, ry);
    ctx.lineTo(W + 160, ry);
    ctx.stroke();
  }

  // 4. Gently swaying sculpted terracotta potted courtyard olive trees flanking the sundial
  const drawCourtyardOlive = (ox: number, oy: number, dir: 1 | -1) => {
    const sway = Math.sin(tSec * 2.1 + ox * 0.01) * 7.5;
    ctx.save();
    ctx.translate(ox, oy);

    // Grounded contact shadow beneath planter
    ctx.fillStyle = "rgba(6, 9, 14, 0.44)";
    ctx.beginPath();
    ctx.ellipse(0, 3, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted terracotta planter with rim collar & warm sunlit shading
    const potG = ctx.createLinearGradient(-44, 0, 44, 0);
    potG.addColorStop(0, "#6E351B");
    potG.addColorStop(0.38, "#AE5E36");
    potG.addColorStop(0.76, "#854323");
    potG.addColorStop(1, "#4F2411");
    ctx.fillStyle = potG;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-38, -54);
    ctx.lineTo(38, -54);
    ctx.lineTo(28, 0);
    ctx.lineTo(-28, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Molded terracotta lip rim
    helpers.traceRoundedRect(ctx, -45, -66, 90, 14, 5);
    ctx.fill();
    ctx.stroke();

    // Slender woody olive trunk + branching sprays with silver-sage & sunlit golden-green olive leaves
    ctx.strokeStyle = "#3E2A1C";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.quadraticCurveTo(sway * 0.35 * dir, -96, sway * 0.65 * dir, -124);
    ctx.stroke();

    const spraySpecs = [
      { ang: -0.68, len: 66, col: "#1C4931" },
      { ang: -0.34, len: 82, col: "#265E3F" },
      { ang: 0.04, len: 92, col: "#316F4A" },
      { ang: 0.38, len: 80, col: "#255A3C" },
      { ang: 0.72, len: 64, col: "#1B462F" },
    ];
    for (const sp of spraySpecs) {
      const a = sp.ang + sway * 0.011 * dir;
      ctx.save();
      ctx.translate(sway * 0.3 * dir, -92);
      ctx.rotate(a);
      ctx.strokeStyle = "#2E2014";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -sp.len);
      ctx.stroke();
      for (let lf = 1; lf <= 4; lf++) {
        const ly = -(lf / 4.4) * sp.len;
        const side = lf % 2 === 0 ? 1 : -1;
        ctx.save();
        ctx.translate(0, ly);
        ctx.rotate(side * 0.62);
        ctx.fillStyle = lf >= 3 ? "#4E8354" : sp.col;
        ctx.beginPath();
        ctx.ellipse(side * 12, 0, 14, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  };
  drawCourtyardOlive(140, floorY + 75, 1);
  drawCourtyardOlive(940, floorY + 75, -1);

  // 5. MONUMENTAL ANIMATED GOLDEN BRASS SUNDIAL (Live rotating shadow!)
  const cx = 540;
  const dialCy = 985;

  // Fluted bronze-and-marble pedestal column with vertical fluting grooves
  const colGrad = ctx.createLinearGradient(cx - 72, 0, cx + 72, 0);
  colGrad.addColorStop(0, "#634B24");
  colGrad.addColorStop(0.36, "#DFB763");
  colGrad.addColorStop(0.7, "#9B7634");
  colGrad.addColorStop(1, "#3F2E14");
  ctx.fillStyle = colGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(cx - 58, dialCy + 145);
  ctx.lineTo(cx + 58, dialCy + 145);
  ctx.lineTo(cx + 76, H + 80);
  ctx.lineTo(cx - 76, H + 80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle sculpted vertical column flutes
  ctx.strokeStyle = "rgba(44, 30, 10, 0.34)";
  ctx.lineWidth = 2.4;
  for (const fx of [-32, -12, 12, 32]) {
    ctx.beginPath();
    ctx.moveTo(cx + fx, dialCy + 165);
    ctx.lineTo(cx + fx * 1.24, H + 40);
    ctx.stroke();
  }

  // Capital molding rings
  helpers.traceRoundedRect(ctx, cx - 78, dialCy + 125, 156, 36, 12);
  ctx.fill();
  ctx.stroke();
  helpers.traceRoundedRect(ctx, cx - 68, dialCy + 160, 136, 16, 6);
  ctx.fill();
  ctx.stroke();

  // 14-band Gaussian-feathered volumetric golden sun-shaft descending smoothly from moving sun (ZERO razor-sharp polygon edges!)
  drawFeatheredVolumetricShaft(ctx, {
    topX: sunX,
    topY: -140,
    topHalfW: 135,
    botX: cx + (cx - sunX) * 0.22,
    botY: dialCy + 540,
    botHalfW: 265,
    rgbTop: [255, 238, 178],
    rgbMid: [250, 208, 114],
    rgbBot: [244, 188, 86],
    peakAlpha: 0.22 + voiceEnergy * 0.05,
    fadeTopStop: 0.22,
    midStop: 0.64,
    bands: 14,
  });

  // Tilted elliptical brass sundial face (ZERO letters/numerals — pure geometric tick marks!)
  ctx.save();
  ctx.translate(cx, dialCy);
  const tilt = 0.22;
  ctx.rotate(tilt);

  // Brass rim depth edge
  ctx.fillStyle = "#6B4B19";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(-18, 14, 248, 212, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Main brushed brass face
  const faceGrad = ctx.createRadialGradient(-45, -45, 22, 0, 0, 265);
  faceGrad.addColorStop(0, "#FFF0B5");
  faceGrad.addColorStop(0.42, "#E3B656");
  faceGrad.addColorStop(0.82, "#B3802B");
  faceGrad.addColorStop(1, "#7B5318");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 246, 210, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner concentric engraved geometric rings
  ctx.strokeStyle = "#5A3B12";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 206, 175, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 152, 129, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 24 radial geometric hour/sub-hour tick marks (strictly ZERO numerals/letters!)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const r0 = isMajor ? 0.56 : 0.78;
    const r1 = 0.96;
    ctx.strokeStyle = isMajor ? "#4D320E" : "rgba(77, 50, 14, 0.55)";
    ctx.lineWidth = isMajor ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 206 * r0, Math.sin(a) * 175 * r0);
    ctx.lineTo(Math.cos(a) * 206 * r1, Math.sin(a) * 175 * r1);
    ctx.stroke();
  }

  // LIVE 60FPS SWEEPING GNOMON SHADOW with 4-layer soft penumbra feathering pointing physically AWAY from the sun!
  const awayFromSunAngle = Math.atan2(dialCy - sunY, cx - sunX) - tilt;
  const shadowAngle = awayFromSunAngle + Math.sin(tSec * 0.8) * 0.025;
  const shadowLenX = Math.cos(shadowAngle) * 202;
  const shadowLenY = Math.sin(shadowAngle) * 172;
  const perpX = -Math.sin(shadowAngle);
  const perpY = Math.cos(shadowAngle);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 240, 204, 0, 0, Math.PI * 2);
  ctx.clip();
  for (const pass of [
    { wBase: 16, wTip: 32, a: 0.12 },
    { wBase: 12, wTip: 23, a: 0.17 },
    { wBase: 9, wTip: 16, a: 0.24 },
    { wBase: 6, wTip: 10, a: 0.30 },
  ]) {
    ctx.fillStyle = `rgba(12, 16, 26, ${pass.a.toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(-perpX * pass.wBase, -perpY * pass.wBase);
    ctx.lineTo(perpX * pass.wBase, perpY * pass.wBase);
    ctx.lineTo(shadowLenX + perpX * pass.wTip, shadowLenY + perpY * pass.wTip);
    ctx.lineTo(shadowLenX - perpX * pass.wTip, shadowLenY - perpY * pass.wTip);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing golden pulse mark right along the shadow tip (highlighting the blessed hour!)
  const tipGlowR = 34 + Math.sin(tSec * 4.5) * 6 + voiceEnergy * 14;
  const tipGlow = ctx.createRadialGradient(shadowLenX, shadowLenY, 2, shadowLenX, shadowLenY, tipGlowR);
  tipGlow.addColorStop(0, "rgba(255, 246, 202, 0.78)");
  tipGlow.addColorStop(0.55, "rgba(255, 212, 108, 0.28)");
  tipGlow.addColorStop(1, "rgba(255, 204, 92, 0)");
  ctx.fillStyle = tipGlow;
  ctx.beginPath();
  ctx.arc(shadowLenX, shadowLenY, tipGlowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Raised triangular brass gnomon blade casting the shadow
  const gnomonGrad = ctx.createLinearGradient(-20, -140, 80, 10);
  gnomonGrad.addColorStop(0, "#FFF2BE");
  gnomonGrad.addColorStop(0.5, "#D9A645");
  gnomonGrad.addColorStop(1, "#6C4A18");
  ctx.fillStyle = gnomonGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.lineTo(22, -6);
  ctx.lineTo(74, -138);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center brass boss
  ctx.fillStyle = "#F4CF74";
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// WORLD 11: SABR_MUSHAF_REHAL_LIGHT (True 60fps curved Bezier turning pages!)
// ============================================================================

export function drawWorldMushafRehalLight(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  _progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  // 1. Peaceful nocturnal stone sanctuary interior with subtle ashlar stone depth
  const bg = ctx.createLinearGradient(0, -140, 0, H + 120);
  bg.addColorStop(0, "#060A13");
  bg.addColorStop(0.48, "#101B2D");
  bg.addColorStop(1, "#080E18");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, H + 360);

  // Subtle ambient stone masonry block courses catching soft reflected moonlight
  ctx.save();
  ctx.strokeStyle = "rgba(130, 165, 210, 0.055)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) {
    const ry = 460 + row * 86;
    ctx.beginPath();
    ctx.moveTo(-160, ry);
    ctx.lineTo(W + 160, ry);
    ctx.stroke();
    const xOff = (row % 2) * 95;
    for (let col = -1; col <= 7; col++) {
      const cx = col * 190 + xOff + cam.parallaxNormX * 8;
      ctx.beginPath();
      ctx.moveTo(cx, ry);
      ctx.lineTo(cx, ry + 86);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 2. Tall arched mashrabiya stone window on left casting live multi-shaft moonlight
  const winCx = 310 + cam.parallaxNormX * 18;
  const winBaseY = 1230;
  ctx.save();
  // Soft ambient moonlight halo spilling onto inner stone reveal around window
  const revealGlow = ctx.createRadialGradient(winCx, 900, 90, winCx, 900, 420);
  revealGlow.addColorStop(0, "rgba(182, 216, 255, 0.16)");
  revealGlow.addColorStop(1, "rgba(182, 216, 255, 0)");
  ctx.fillStyle = revealGlow;
  ctx.beginPath();
  ctx.arc(winCx, 900, 420, 0, Math.PI * 2);
  ctx.fill();

  tracePointedIslamicArch(ctx, winCx, winBaseY, 210, 740);
  ctx.save();
  ctx.clip();
  const nightSky = ctx.createLinearGradient(0, 480, 0, winBaseY);
  nightSky.addColorStop(0, "#09152B");
  nightSky.addColorStop(0.58, "#173154");
  nightSky.addColorStop(1, "#3B5670");
  ctx.fillStyle = nightSky;
  ctx.fillRect(winCx - 240, 460, 480, 800);
  helpers.drawStarfield(ctx, tSec, 940, 0.85, cam.parallaxNormX * 12);
  helpers.drawCrescentMoon(ctx, winCx + 52, 680, 32, "#FCE59D", "#10213D", 0.36);

  // Sculpted wooden mashrabiya geometric lattice bars + diagonal diamond tracery
  ctx.strokeStyle = "#141D2B";
  ctx.lineWidth = 7;
  for (let gx = winCx - 180; gx <= winCx + 180; gx += 72) {
    ctx.beginPath();
    ctx.moveTo(gx, 480);
    ctx.lineTo(gx, winBaseY);
    ctx.stroke();
  }
  for (let gy = 560; gy <= winBaseY; gy += 92) {
    ctx.beginPath();
    ctx.moveTo(winCx - 220, gy);
    ctx.lineTo(winCx + 220, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(198, 224, 255, 0.14)";
  ctx.lineWidth = 2;
  for (let gy = 560; gy <= winBaseY - 92; gy += 92) {
    for (let gx = winCx - 180; gx <= winCx + 108; gx += 72) {
      ctx.beginPath();
      ctx.moveTo(gx + 36, gy + 8);
      ctx.lineTo(gx + 64, gy + 46);
      ctx.lineTo(gx + 36, gy + 84);
      ctx.lineTo(gx + 8, gy + 46);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Recessed stone arch frame with moonlit inner edge highlight & beveled window sill
  tracePointedIslamicArch(ctx, winCx, winBaseY, 210, 740);
  ctx.strokeStyle = "#34455E";
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.strokeStyle = "rgba(210, 232, 255, 0.32)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Carved stone window sill ledge
  ctx.fillStyle = "#29374B";
  ctx.fillRect(winCx - 232, winBaseY - 6, 464, 24);
  ctx.fillStyle = "rgba(216, 236, 255, 0.30)";
  ctx.fillRect(winCx - 232, winBaseY - 6, 464, 4);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(winCx - 232, winBaseY - 6, 464, 24);
  ctx.restore();

  // 3 multi-band Gaussian-feathered diagonal moonlight god-rays streaming smoothly from the mashrabiya arch onto the Mushaf!
  const beamSway = Math.sin(tSec * 0.7) * 16;
  for (let b = 0; b < 3; b++) {
    const xShift = (b - 1) * 76;
    const alphaScale = b === 1 ? 1.0 : 0.56;
    drawFeatheredVolumetricShaft(ctx, {
      topX: winCx - 22 + xShift,
      topY: 545 + b * 24,
      topHalfW: b === 1 ? 82 : 64,
      botX: 625 + xShift * 1.35 + beamSway,
      botY: 1620,
      botHalfW: b === 1 ? 210 : 165,
      rgbTop: [212, 234, 255],
      rgbMid: [255, 224, 152],
      rgbBot: [255, 210, 110],
      peakAlpha: 0.145 * alphaScale,
      fadeTopStop: 0.28,
      midStop: 0.64,
      bands: 10,
    });
  }

  // 3. Dark polished walnut sanctuary floor surface with subtle plank sheen (ZERO tasbih beads!)
  const floorY = 1445;
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H + 120);
  floorGrad.addColorStop(0, "#2A2018");
  floorGrad.addColorStop(0.35, "#1C1510");
  floorGrad.addColorStop(1, "#0B0806");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-180, floorY, W + 360, H - floorY + 200);

  // Subtle golden light reflection pool on the dark wood floor beneath the glowing Mushaf
  const floorPool = ctx.createRadialGradient(540, floorY + 85, 25, 540, floorY + 85, 360);
  floorPool.addColorStop(0, "rgba(255, 214, 128, 0.22)");
  floorPool.addColorStop(0.55, "rgba(210, 226, 255, 0.08)");
  floorPool.addColorStop(1, "rgba(210, 226, 255, 0)");
  ctx.fillStyle = floorPool;
  ctx.beginPath();
  ctx.ellipse(540, floorY + 85, 360, 88, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-180, floorY);
  ctx.lineTo(W + 180, floorY);
  ctx.stroke();

  // Ornate deep-emerald prayer mat resting neatly on floor with geometric diamond corner accents & tassels
  ctx.save();
  ctx.fillStyle = "rgba(4, 6, 10, 0.45)";
  ctx.beginPath();
  ctx.moveTo(156, 1628);
  ctx.lineTo(924, 1628);
  ctx.lineTo(1030, 1820);
  ctx.lineTo(50, 1820);
  ctx.closePath();
  ctx.fill();

  const matGrad = ctx.createLinearGradient(0, 1620, 0, 1810);
  matGrad.addColorStop(0, "#1C5E45");
  matGrad.addColorStop(0.55, "#144935");
  matGrad.addColorStop(1, "#0E3626");
  ctx.fillStyle = matGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(160, 1620);
  ctx.lineTo(920, 1620);
  ctx.lineTo(1020, 1810);
  ctx.lineTo(60, 1810);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Double gold ornamental woven border
  ctx.strokeStyle = "#DFB356";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(202, 1642);
  ctx.lineTo(878, 1642);
  ctx.lineTo(958, 1788);
  ctx.lineTo(122, 1788);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = "rgba(244, 206, 118, 0.55)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(222, 1654);
  ctx.lineTo(858, 1654);
  ctx.lineTo(928, 1775);
  ctx.lineTo(152, 1775);
  ctx.closePath();
  ctx.stroke();

  // Delicate ivory-gold woven fringe along left & right rug edges
  ctx.strokeStyle = "rgba(232, 205, 148, 0.72)";
  ctx.lineWidth = 2.2;
  for (let f = 0; f < 8; f++) {
    const u = f / 7;
    const lx = lerp(160, 60, u);
    const rx = lerp(920, 1020, u);
    const fy = lerp(1624, 1806, u);
    ctx.beginPath();
    ctx.moveTo(lx, fy);
    ctx.lineTo(lx - 18, fy + 2);
    ctx.moveTo(rx, fy);
    ctx.lineTo(rx + 18, fy + 2);
    ctx.stroke();
  }
  ctx.restore();

  // 4. CARVED DARK-WALNUT REHAL STAND & OPEN MUSHAF WITH LIVE 60FPS TURNING PAGE!
  const mx = 540;
  const spineY = 1235;

  // Grounded contact shadow directly beneath carved Rehal feet
  const rehalSh = ctx.createRadialGradient(mx, floorY + 56, 30, mx, floorY + 56, 265);
  rehalSh.addColorStop(0, "rgba(4, 3, 2, 0.62)");
  rehalSh.addColorStop(0.65, "rgba(4, 3, 2, 0.28)");
  rehalSh.addColorStop(1, "rgba(4, 3, 2, 0)");
  ctx.fillStyle = rehalSh;
  ctx.beginPath();
  ctx.ellipse(mx, floorY + 56, 265, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Radiant golden spiritual light rising gently from the open Mushaf
  const glowR = 340 + Math.sin(tSec * 2.1) * 24 + voiceEnergy * 75;
  const bookGlow = ctx.createRadialGradient(mx, spineY - 60, 16, mx, spineY - 60, glowR);
  bookGlow.addColorStop(0, `rgba(255, 240, 178, ${(0.48 + voiceEnergy * 0.16).toFixed(3)})`);
  bookGlow.addColorStop(0.45, "rgba(244, 186, 76, 0.20)");
  bookGlow.addColorStop(1, "rgba(244, 186, 76, 0)");
  ctx.fillStyle = bookGlow;
  ctx.beginPath();
  ctx.arc(mx, spineY - 60, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Carved walnut X-rehal legs with wood bevel shading & central brass rosette inlay
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  // Back leg
  const backWood = ctx.createLinearGradient(mx - 235, spineY - 72, mx + 225, floorY + 55);
  backWood.addColorStop(0, "#5E3A22");
  backWood.addColorStop(0.55, "#422716");
  backWood.addColorStop(1, "#2A180D");
  ctx.fillStyle = backWood;
  ctx.beginPath();
  ctx.moveTo(mx - 235, spineY - 45);
  ctx.lineTo(mx - 175, spineY - 72);
  ctx.lineTo(mx + 225, floorY + 55);
  ctx.lineTo(mx + 150, floorY + 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front leg with warm key-lit walnut grain bevel
  const frontWood = ctx.createLinearGradient(mx + 235, spineY - 72, mx - 225, floorY + 55);
  frontWood.addColorStop(0, "#7E5031");
  frontWood.addColorStop(0.5, "#5B3720");
  frontWood.addColorStop(1, "#382112");
  ctx.fillStyle = frontWood;
  ctx.beginPath();
  ctx.moveTo(mx + 235, spineY - 45);
  ctx.lineTo(mx + 175, spineY - 72);
  ctx.lineTo(mx - 225, floorY + 55);
  ctx.lineTo(mx - 150, floorY + 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved golden inlay edge & central brass hinge diamond on X-rehal intersection
  ctx.strokeStyle = "rgba(232, 186, 98, 0.44)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(mx + 196, spineY - 52);
  ctx.lineTo(mx - 180, floorY + 46);
  ctx.stroke();
  ctx.fillStyle = "#D4A346";
  ctx.beginPath();
  ctx.moveTo(mx, spineY + 64);
  ctx.lineTo(mx + 16, spineY + 80);
  ctx.lineTo(mx, spineY + 96);
  ctx.lineTo(mx - 16, spineY + 80);
  ctx.closePath();
  ctx.fill();

  // Dark emerald-and-gold embossed leather book covers
  const coverGrad = ctx.createLinearGradient(mx - 285, spineY - 122, mx + 285, spineY + 14);
  coverGrad.addColorStop(0, "#1A5741");
  coverGrad.addColorStop(0.5, "#0F3829");
  coverGrad.addColorStop(1, "#184F3B");
  ctx.fillStyle = coverGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(mx, spineY + 14);
  ctx.lineTo(mx - 285, spineY - 96);
  ctx.lineTo(mx - 266, spineY - 122);
  ctx.lineTo(mx, spineY - 8);
  ctx.lineTo(mx + 266, spineY - 122);
  ctx.lineTo(mx + 285, spineY - 96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Static left & right stacked cream parchment page blocks with gilded leaf striations
  const drawPageWing = (side: -1 | 1) => {
    const grad = ctx.createLinearGradient(mx, spineY, mx + side * 260, spineY - 120);
    grad.addColorStop(0, "#D3BE92");
    grad.addColorStop(0.22, "#FCF4DD");
    grad.addColorStop(0.84, "#F3E4BE");
    grad.addColorStop(1, "#DCC695");
    ctx.fillStyle = grad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(mx, spineY - 10);
    ctx.bezierCurveTo(
      mx + side * 78,
      spineY - 78,
      mx + side * 175,
      spineY - 135,
      mx + side * 260,
      spineY - 134,
    );
    ctx.lineTo(mx + side * 268, spineY - 108);
    ctx.bezierCurveTo(
      mx + side * 178,
      spineY - 100,
      mx + side * 78,
      spineY - 50,
      mx,
      spineY + 8,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fine gilded stacked page-edge thickness striations (gives authentic multi-hundred-page depth!)
    ctx.strokeStyle = "rgba(176, 134, 62, 0.45)";
    ctx.lineWidth = 1.6;
    for (let p = 1; p <= 3; p++) {
      const d = p * 5.2;
      ctx.beginPath();
      ctx.moveTo(mx + side * 12, spineY - 10 + d);
      ctx.bezierCurveTo(
        mx + side * 84,
        spineY - 68 + d,
        mx + side * 178,
        spineY - 122 + d,
        mx + side * 263,
        spineY - 126 + d,
      );
      ctx.stroke();
    }

    // Pure geometric gold ornamental border lines (ZERO fake letters/gibberish text!)
    ctx.strokeStyle = "rgba(202, 152, 54, 0.78)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx + side * 34, spineY - 36);
    ctx.quadraticCurveTo(mx + side * 136, spineY - 104, mx + side * 226, spineY - 118);
    ctx.stroke();
  };
  drawPageWing(-1);
  drawPageWing(1);

  // LIVE 60FPS CURVED BEZIER TURNING PARCHMENT PAGE! (Smooth rise/settle envelope eliminates 3s wrap pop)
  const cycleSec = 3.0;
  const rawPhase = ((tSec % cycleSec) + cycleSec) % cycleSec / cycleSec;
  const turnU = rawPhase < 0.78 ? easeInOutCubic(rawPhase / 0.78) : 1;
  const pageAlpha = smoothstep(rawPhase / 0.08) * (1 - smoothstep((rawPhase - 0.84) / 0.14));
  const pageAngle = lerp(0.46, Math.PI - 0.46, turnU);
  const pageLen = 286;
  const tipX = mx + Math.cos(pageAngle) * pageLen;
  const tipY = spineY - 10 - Math.sin(pageAngle) * pageLen * 0.92;
  const curlArc = Math.sin(turnU * Math.PI);
  const ctrlX = mx + Math.cos(pageAngle - 0.28 * curlArc) * (pageLen * 0.56);
  const ctrlY = spineY - 10 - Math.sin(pageAngle - 0.22 * curlArc) * (pageLen * 0.98) - curlArc * 64;

  // Dynamic soft shadow thrown by the curling page onto the underlying parchment wing!
  if (curlArc > 0.04 && pageAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= pageAlpha;
    const shSide = turnU < 0.5 ? 1 : -1;
    const shReach = lerp(180, 65, curlArc);
    const shGrad = ctx.createLinearGradient(mx, spineY - 10, mx + shSide * shReach, spineY - 95);
    shGrad.addColorStop(0, `rgba(62, 42, 18, ${(0.28 * curlArc).toFixed(3)})`);
    shGrad.addColorStop(1, "rgba(62, 42, 18, 0)");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.moveTo(mx, spineY - 10);
    ctx.lineTo(mx + shSide * shReach, spineY - 95);
    ctx.lineTo(mx + shSide * shReach, spineY - 72);
    ctx.lineTo(mx, spineY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Dynamic turning leaf shading (bright golden edge catches moonlight at apex!)
  if (pageAlpha > 0.01) {
    const leafGrad = ctx.createLinearGradient(mx, spineY - 10, tipX, tipY);
    leafGrad.addColorStop(0, "#E4D1A5");
    leafGrad.addColorStop(0.5, curlArc > 0.25 ? "#FFFDF2" : "#F6E8C4");
    leafGrad.addColorStop(1, "#F4E2B6");
    ctx.save();
    ctx.globalAlpha *= pageAlpha;
    ctx.fillStyle = leafGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(mx, spineY - 10);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.lineTo(tipX, tipY + 12);
    ctx.quadraticCurveTo(ctrlX, ctrlY + 14, mx, spineY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden shimmer edge along the crest of the curling page
    ctx.strokeStyle = `rgba(255, 242, 188, ${(0.52 + curlArc * 0.45).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(mx, spineY - 10);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();
    ctx.restore();
  }

  // Rising golden spiritual light motes + floating moonbeam dust bokeh
  for (let i = 0; i < 20; i++) {
    const u = ((tSec * 0.30 + i * 0.17) % 1 + 1) % 1;
    const px = mx + Math.sin(tSec * 1.35 + i * 1.9) * (95 + u * 135);
    const py = spineY - 36 - u * 470;
    const alpha = Math.sin(u * Math.PI) * (0.48 + voiceEnergy * 0.34);
    const r = 2.4 + (i % 3) * 1.6;
    const mg = ctx.createRadialGradient(px, py, 0, px, py, r * 3.2);
    mg.addColorStop(0, `rgba(255, 236, 174, ${alpha.toFixed(3)})`);
    mg.addColorStop(1, "rgba(255, 212, 118, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(px, py, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================================================
// WORLD 12: SABR_BREAKING_CHAINS_VOID (Real 60fps snap physics & molten sparks!)
// ============================================================================

export function drawWorldBreakingChainsVoid(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  _cam: LivingWorldCameraHint,
  _helpers: LivingWorldSharedHelpers,
): void {
  // 1. Deep obsidian chamber with pulsing golden forge atmosphere
  const bg = ctx.createRadialGradient(540, 1080, 50, 540, 1080, 1180);
  bg.addColorStop(0, "#1C1A22");
  bg.addColorStop(0.45, "#0D1018");
  bg.addColorStop(1, "#04060A");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, H + 360);

  // Subtle drifting dark atmospheric mist rings
  const mistShift = Math.sin(tSec * 0.65) * 40;
  const mist = ctx.createRadialGradient(540 + mistShift, 1080, 40, 540 + mistShift, 1080, 540);
  mist.addColorStop(0, "rgba(245, 178, 62, 0.14)");
  mist.addColorStop(0.6, "rgba(95, 72, 42, 0.06)");
  mist.addColorStop(1, "rgba(10, 12, 18, 0)");
  ctx.fillStyle = mist;
  ctx.beginPath();
  ctx.arc(540 + mistShift, 1080, 540, 0, Math.PI * 2);
  ctx.fill();

  // Physics timeline:
  //   0.00..0.28 -> Chain pulls taut, vibrates, center link heats to molten gold
  //   0.28..1.00 -> SNAP! Left & right chains whip backward with damped recoil + 68 sparks fly!
  const snapAt = 0.28;
  const isSnapped = progress01 >= snapAt;
  const postSnapT = isSnapped ? clamp01((progress01 - snapAt) / (1 - snapAt)) : 0;
  const preTension = isSnapped ? 1 : easeInOutCubic(progress01 / snapAt);
  // Continuous 60fps snap attack envelope (0..1 over ~0.06 of post-snap) removes single-frame flash/vibration/shard pop
  const snapAttack = smoothstep(postSnapT / 0.075);
  const vibAmp = isSnapped
    ? lerp(7.5, 13.5, snapAttack) * Math.exp(-postSnapT * 5.8)
    : preTension * 7.5;
  const vibY = Math.sin(tSec * 52) * vibAmp;

  const centerX = 540;
  const centerY = 1090;

  const drawIronLink = (
    lx: number,
    ly: number,
    rot: number,
    rx: number,
    ry: number,
    isFront: boolean,
    moltenGlow01: number,
  ) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);

    // Link outer iron ring
    const grad = ctx.createLinearGradient(-rx, -ry, rx, ry);
    if (moltenGlow01 > 0.1) {
      grad.addColorStop(0, "#E09A42");
      grad.addColorStop(0.5, "#746B65");
      grad.addColorStop(1, "#2A2E38");
    } else {
      grad.addColorStop(0, isFront ? "#7A8391" : "#555E6B");
      grad.addColorStop(0.5, isFront ? "#464E5B" : "#343B46");
      grad.addColorStop(1, "#1D222B");
    }

    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = grad;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Metallic rim highlight
    ctx.strokeStyle =
      moltenGlow01 > 0.2
        ? `rgba(255, 224, 130, ${(0.45 + moltenGlow01 * 0.5).toFixed(3)})`
        : "rgba(218, 228, 242, 0.34)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, -4, rx - 3, ry - 4, 0, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  };

  // Recoil displacement and natural whip droop after the snap (C1 smooth start with easeInOut / snapAttack)
  const recoilDist = isSnapped ? easeOutCubic(postSnapT) * snapAttack * 235 : 0;
  const whipWave = isSnapped
    ? Math.sin(postSnapT * Math.PI * 3.5) * Math.exp(-postSnapT * 3.2) * snapAttack * 54
    : 0;

  // Draw Left Chain (6 links) and Right Chain (6 links) recoiling outward
  for (const side of [-1, 1] as const) {
    const baseTilt = -0.24;
    for (let k = 6; k >= 1; k--) {
      const linkDist = k * 92 + recoilDist * (1 - k * 0.08);
      const droop = isSnapped ? easeOutCubic(postSnapT) * snapAttack * (7 - k) * 22 : 0;
      const lx = centerX + side * Math.cos(baseTilt) * linkDist;
      const ly =
        centerY +
        side * Math.sin(baseTilt) * linkDist +
        vibY * (1 - k * 0.12) +
        droop +
        whipWave * (1 - k * 0.14);
      const rot = baseTilt + (isSnapped ? side * easeOutCubic(postSnapT) * snapAttack * 0.36 * (1 - k * 0.12) : 0);
      const heat = k === 1 ? (isSnapped ? Math.max(0, 1 - postSnapT * 1.6) : preTension) : 0;
      drawIronLink(lx, ly, rot, 58, k % 2 === 0 ? 28 : 19, k % 2 === 0, heat);
    }
  }

  // Center link: cross-fades cleanly out over snapAttack while split shards separate smoothly from exact link bounds!
  const intactAlpha = isSnapped ? 1 - snapAttack : 1;
  if (intactAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= intactAlpha;
    drawIronLink(centerX, centerY + vibY, -0.24, 62, 30, true, preTension);
    ctx.restore();
  }

  // Continuous fracture -> liberation flash glow (seamless radius & alpha across snapAt!)
  const crackR = isSnapped
    ? lerp(94, 240 + easeOutCubic(postSnapT) * 165, snapAttack)
    : 26 + preTension * 68;
  const crackAlpha = isSnapped
    ? lerp(0.92, 0.85 + voiceEnergy * 0.15, snapAttack) * Math.exp(-postSnapT * 2.8)
    : preTension * 0.92;
  if (crackAlpha > 0.01) {
    const crackGlow = ctx.createRadialGradient(centerX, centerY + vibY * intactAlpha, 6, centerX, centerY + vibY * intactAlpha, crackR);
    crackGlow.addColorStop(0, `rgba(255, 252, 230, ${clamp01(crackAlpha).toFixed(3)})`);
    crackGlow.addColorStop(0.4, `rgba(255, 196, 76, ${clamp01(crackAlpha * 0.62).toFixed(3)})`);
    crackGlow.addColorStop(1, "rgba(255, 150, 40, 0)");
    ctx.fillStyle = crackGlow;
    ctx.beginPath();
    ctx.arc(centerX, centerY + vibY * intactAlpha, crackR, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isSnapped) {
    // 3-pass screen-blended optical golden liberation shockwave (soft feathered aura + luminous filament!)
    const ringR = 28 + easeOutCubic(postSnapT) * 440;
    const ringAlpha = Math.max(0, snapAttack * (1 - postSnapT * 1.12) * 0.72);
    if (ringAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const pass of [
        { lw: Math.max(6, (1 - postSnapT) * 34), a: 0.16, col: "248, 186, 72" },
        { lw: Math.max(3, (1 - postSnapT) * 14), a: 0.36, col: "255, 218, 120" },
        { lw: Math.max(1.5, (1 - postSnapT) * 4.5), a: 0.82, col: "255, 250, 224" },
      ]) {
        ctx.strokeStyle = `rgba(${pass.col}, ${(ringAlpha * pass.a).toFixed(3)})`;
        ctx.lineWidth = pass.lw;
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Two asymmetrical fractured forged-iron link halves with glowing molten fracture tips (zero cartoon U-eyes!)
    for (const s of [-1, 1] as const) {
      const dt = postSnapT * 1.65;
      const sx = centerX + s * (42 + dt * 245);
      const sy = centerY + vibY * (1 - snapAttack) - dt * (s === -1 ? 155 : 105) + 0.5 * 490 * dt * dt;
      const heatGlow = clamp01(1 - postSnapT * 1.45);
      ctx.save();
      ctx.globalAlpha *= snapAttack;
      ctx.translate(sx, sy);
      ctx.rotate(-0.24 * (1 - snapAttack) + s * (0.45 + dt * (s === -1 ? 4.4 : 3.5)));
      ctx.lineCap = "butt";
      const a0 = s === -1 ? Math.PI * 0.42 : -Math.PI * 0.58;
      const a1 = s === -1 ? Math.PI * 1.56 : Math.PI * 0.52;
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 24, 0, a0, a1);
      ctx.stroke();
      ctx.strokeStyle = "#7D7268";
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 24, 0, a0, a1);
      ctx.stroke();
      // Molten orange-white snapped fracture faces on both broken tips
      if (heatGlow > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (const tipA of [a0, a1]) {
          const tx = Math.cos(tipA) * 44;
          const ty = Math.sin(tipA) * 24;
          const tg = ctx.createRadialGradient(tx, ty, 1, tx, ty, 20 * heatGlow + 6);
          tg.addColorStop(0, `rgba(255, 250, 224, ${(0.95 * heatGlow).toFixed(3)})`);
          tg.addColorStop(0.45, `rgba(255, 174, 62, ${(0.62 * heatGlow).toFixed(3)})`);
          tg.addColorStop(1, "rgba(255, 110, 24, 0)");
          ctx.fillStyle = tg;
          ctx.beginPath();
          ctx.arc(tx, ty, 20 * heatGlow + 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 68 ballistic molten gold sparks with gravity arcs & motion-blur streaks!
    const gravity = 820;
    ctx.lineCap = "round";
    for (let i = 0; i < CHAIN_SPARKS.length; i++) {
      const sp = CHAIN_SPARKS[i];
      const age = postSnapT * 1.35 - sp.delay;
      if (age <= 0 || age > sp.life) continue;
      const lifeRatio = 1 - age / sp.life;
      const px = centerX + sp.vx * age;
      const py = centerY + sp.vy * age + 0.5 * gravity * age * age;
      const prevAge = Math.max(0, age - 0.032);
      const px0 = centerX + sp.vx * prevAge;
      const py0 = centerY + sp.vy * prevAge + 0.5 * gravity * prevAge * prevAge;

      ctx.strokeStyle = sp.gold
        ? `rgba(255, 228, 134, ${clamp01(lifeRatio * 1.1).toFixed(3)})`
        : `rgba(255, 152, 58, ${clamp01(lifeRatio).toFixed(3)})`;
      ctx.lineWidth = sp.width * (0.4 + 0.6 * lifeRatio);
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
  }
}

// ============================================================================
// WORLD 13: SABR_OPENING_ARCH_DOORS (Real 60fps 3D perspective doors opening!)
// ============================================================================

export function drawWorldOpeningArchDoors(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  const cx = 540;
  const floorY = 1465;

  // Smooth 60fps door opening progression (starts cracked ajar -> swings grandly open!)
  const openU = easeInOutCubic(clamp01(0.08 + progress01 * 0.86));

  // 1. Dark obsidian vaulted stone corridor base
  ctx.fillStyle = "#080C14";
  ctx.fillRect(-180, -180, W + 360, H + 360);

  // 2. Radiant golden dawn sanctuary landscape revealed BEHIND the opening doors
  const doorHalfW = 205;
  const doorH = 620;
  ctx.save();
  tracePointedIslamicArch(ctx, cx, floorY, doorHalfW, doorH);
  ctx.save();
  ctx.clip();

  const dawnSky = ctx.createLinearGradient(0, floorY - doorH, 0, floorY);
  dawnSky.addColorStop(0, "#152B4A");
  dawnSky.addColorStop(0.38, "#8F542A");
  dawnSky.addColorStop(0.75, "#F4BE62");
  dawnSky.addColorStop(1, "#FFF8D8");
  ctx.fillStyle = dawnSky;
  ctx.fillRect(cx - doorHalfW - 20, floorY - doorH - 20, doorHalfW * 2 + 40, doorH + 40);

  // Rising sunrise disc & 5-band Gaussian-feathered volumetric sunrise rays inside doorway (ZERO razor-sharp triangles!)
  const sunY = lerp(floorY - 45, floorY - 210, openU);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let r = -3; r <= 3; r++) {
    const rayA = -Math.PI * 0.5 + r * 0.24 + Math.sin(tSec * 0.4 + r) * 0.02;
    const isCore = Math.abs(r) <= 1;
    for (let bi = 0; bi < 5; bi++) {
      const frac = bi / 4;
      const halfAng = (0.145 - frac * 0.105) * (isCore ? 1.15 : 0.92);
      const gauss = Math.exp(-Math.pow((1 - frac) * 1.7, 2));
      const a = (isCore ? 0.145 : 0.095) * (0.28 + 0.85 * gauss);
      const rg = ctx.createLinearGradient(cx, sunY, cx + Math.cos(rayA) * 440, sunY + Math.sin(rayA) * 440);
      rg.addColorStop(0, `rgba(255, 250, 222, ${a.toFixed(4)})`);
      rg.addColorStop(0.55, `rgba(255, 228, 152, ${(a * 0.48).toFixed(4)})`);
      rg.addColorStop(1, "rgba(255, 224, 146, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(cx, sunY);
      ctx.lineTo(cx + Math.cos(rayA - halfAng) * 460, sunY + Math.sin(rayA - halfAng) * 460);
      ctx.lineTo(cx + Math.cos(rayA + halfAng) * 460, sunY + Math.sin(rayA + halfAng) * 460);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  const sGlow = ctx.createRadialGradient(cx, sunY, 18, cx, sunY, 260);
  sGlow.addColorStop(0, "#FFFFFF");
  sGlow.addColorStop(0.32, "rgba(255, 236, 174, 0.88)");
  sGlow.addColorStop(0.68, "rgba(255, 198, 92, 0.32)");
  sGlow.addColorStop(1, "rgba(255, 198, 92, 0)");
  ctx.fillStyle = sGlow;
  ctx.beginPath();
  ctx.arc(cx, sunY, 260, 0, Math.PI * 2);
  ctx.fill();

  // Layered misty distant dawn mountains & foreground emerald cypress hills
  ctx.fillStyle = "rgba(86, 98, 108, 0.56)";
  ctx.beginPath();
  ctx.moveTo(cx - 240, floorY);
  ctx.quadraticCurveTo(cx - 115, floorY - 190, cx + 10, floorY - 115);
  ctx.quadraticCurveTo(cx + 120, floorY - 185, cx + 240, floorY - 95);
  ctx.lineTo(cx + 240, floorY + 20);
  ctx.lineTo(cx - 240, floorY + 20);
  ctx.closePath();
  ctx.fill();

  const hillGrad = ctx.createLinearGradient(0, floorY - 130, 0, floorY);
  hillGrad.addColorStop(0, "#245C4C");
  hillGrad.addColorStop(1, "#12352C");
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 240, floorY);
  ctx.quadraticCurveTo(cx - 90, floorY - 115, cx + 20, floorY - 60);
  ctx.quadraticCurveTo(cx + 125, floorY - 128, cx + 240, floorY - 42);
  ctx.lineTo(cx + 240, floorY + 20);
  ctx.lineTo(cx - 240, floorY + 20);
  ctx.closePath();
  ctx.fill();

  // 3. TWIN CARVED CEDAR-AND-BRASS DOORS SWINGING OPEN IN 3D FORESHORTENED PERSPECTIVE!
  const swingAngle = openU * 1.36;
  const leafProjW = Math.max(26, Math.cos(swingAngle) * doorHalfW);
  const perspectiveDip = Math.sin(swingAngle) * 34;

  for (const side of [-1, 1] as const) {
    const hingeX = cx + side * doorHalfW;
    const innerEdgeX = hingeX - side * leafProjW;

    const woodGrad = ctx.createLinearGradient(hingeX, 0, innerEdgeX, 0);
    woodGrad.addColorStop(0, "#27170E");
    woodGrad.addColorStop(0.5, "#4A2D1B");
    woodGrad.addColorStop(0.88, "#6E4527");
    woodGrad.addColorStop(1, "#9B683A");
    ctx.fillStyle = woodGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.2;

    ctx.beginPath();
    ctx.moveTo(hingeX, floorY - doorH);
    ctx.lineTo(innerEdgeX, floorY - doorH + perspectiveDip);
    ctx.lineTo(innerEdgeX, floorY - perspectiveDip * 0.45);
    ctx.lineTo(hingeX, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm golden backlit edge rim catching sunrise along the opening inner door thickness!
    ctx.strokeStyle = `rgba(255, 224, 146, ${(0.45 + openU * 0.45).toFixed(3)})`;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(innerEdgeX, floorY - doorH + perspectiveDip);
    ctx.lineTo(innerEdgeX, floorY - perspectiveDip * 0.45);
    ctx.stroke();

    // Carved recessed panels, geometric star bosses & 3D gleaming brass pull ring (C2 smooth fade, ZERO binary pop!)
    const detailFade = smoothstep((leafProjW - 28) / 26);
    if (detailFade > 0.01) {
      ctx.save();
      ctx.globalAlpha *= detailFade;
      const midX = lerp(hingeX, innerEdgeX, 0.5);
      const insetW = leafProjW * 0.30;
      const pLeft = Math.min(midX - insetW, midX + insetW);
      for (const [py, ph] of [
        [floorY - 432 + perspectiveDip * 0.5, 152],
        [floorY - 242 + perspectiveDip * 0.25, 166],
      ]) {
        // Recessed shadow bevel
        ctx.fillStyle = "rgba(18, 10, 6, 0.34)";
        ctx.fillRect(pLeft, py, insetW * 2, ph);
        ctx.strokeStyle = "#D4A346";
        ctx.lineWidth = 2.6;
        ctx.strokeRect(pLeft, py, insetW * 2, ph);
        ctx.strokeStyle = "rgba(255, 232, 168, 0.34)";
        ctx.lineWidth = 1.4;
        ctx.strokeRect(pLeft + 6, py + 6, Math.max(4, insetW * 2 - 12), ph - 12);
      }

      // Gleaming brass backplate & circular brass ring pull
      const ringX = lerp(hingeX, innerEdgeX, 0.78);
      const ringRx = Math.max(4.5, leafProjW * 0.085);
      ctx.fillStyle = "#B88836";
      ctx.beginPath();
      ctx.ellipse(ringX, floorY - 278, ringRx * 0.72, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFE296";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(ringX, floorY - 262, ringRx, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore(); // end arch clip
  tracePointedIslamicArch(ctx, cx, floorY, doorHalfW, doorH);
  ctx.strokeStyle = "#3E4A5C";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.restore();

  // 4. Receding vaulted corridor pointed stone arches with voussoir joints catching dawn rim light!
  const archLayers = [
    { hw: 268, h: 730, col: "#172030" },
    { hw: 365, h: 900, col: "#111826" },
    { hw: 495, h: 1120, col: "#0B101A" },
  ];
  for (let i = 0; i < archLayers.length; i++) {
    const a = archLayers[i];
    const pShift = cam.parallaxNormX * (16 + i * 16);
    ctx.save();
    ctx.fillStyle = a.col;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.rect(-200, -200, W + 400, floorY + 200);
    const acx = cx + pShift;
    const springY = floorY - a.h * 0.56;
    const peakY = floorY - a.h;
    ctx.moveTo(acx - a.hw, floorY);
    ctx.lineTo(acx - a.hw, springY);
    ctx.bezierCurveTo(
      acx - a.hw,
      springY - a.h * 0.24,
      acx - a.hw * 0.42,
      peakY + a.h * 0.08,
      acx,
      peakY,
    );
    ctx.bezierCurveTo(
      acx + a.hw * 0.42,
      peakY + a.h * 0.08,
      acx + a.hw,
      springY - a.h * 0.24,
      acx + a.hw,
      springY,
    );
    ctx.lineTo(acx + a.hw, floorY);
    ctx.closePath();
    ctx.fill("evenodd");

    // Subtle stone masonry voussoir joints flanking inner arch piers
    ctx.strokeStyle = `rgba(246, 200, 96, ${(0.07 + openU * 0.14 * (1 - i * 0.25)).toFixed(3)})`;
    ctx.lineWidth = 1.8;
    for (let k = 1; k <= 5; k++) {
      const jy = floorY - k * (a.h * 0.11);
      ctx.beginPath();
      ctx.moveTo(acx - a.hw, jy);
      ctx.lineTo(acx - a.hw - 28, jy);
      ctx.moveTo(acx + a.hw, jy);
      ctx.lineTo(acx + a.hw + 28, jy);
      ctx.stroke();
    }

    tracePointedIslamicArch(ctx, acx, floorY, a.hw, a.h);
    ctx.strokeStyle = `rgba(248, 206, 108, ${(0.16 + openU * 0.36 * (1 - i * 0.22)).toFixed(3)})`;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.restore();
  }

  // 5. Polished dark marble corridor floor with EXPANDING GOLDEN LIGHT FAN & specular core!
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H + 120);
  floorGrad.addColorStop(0, "#1D2638");
  floorGrad.addColorStop(0.5, "#101622");
  floorGrad.addColorStop(1, "#070A10");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-180, floorY, W + 360, H - floorY + 200);

  // Perspective marble floor tiles + horizontal reflection courses
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  for (let gx = -4; gx <= 4; gx++) {
    ctx.beginPath();
    ctx.moveTo(cx + gx * 68, floorY);
    ctx.lineTo(cx + gx * 265, H + 120);
    ctx.stroke();
  }
  for (const ty of [1510, 1580, 1685, 1815]) {
    ctx.beginPath();
    ctx.moveTo(-160, ty);
    ctx.lineTo(W + 160, ty);
    ctx.stroke();
  }

  // Expanding feathered radiant dawn light spilling smoothly across the marble floor
  const spillTopHalfW = lerp(34, doorHalfW - 8, openU);
  const spillBotHalfW = lerp(110, 520, openU);
  drawFeatheredVolumetricShaft(ctx, {
    topX: cx,
    topY: floorY,
    topHalfW: spillTopHalfW,
    botX: cx,
    botY: H + 60,
    botHalfW: spillBotHalfW,
    rgbTop: [255, 244, 198],
    rgbMid: [248, 202, 98],
    rgbBot: [246, 180, 68],
    peakAlpha: 0.36 + openU * 0.38 + voiceEnergy * 0.08,
    fadeTopStop: 0,
    midStop: 0.44,
    bands: 20,
  });

  // Bright central specular sunrise reflection streak on polished marble threshold
  drawFeatheredVolumetricShaft(ctx, {
    topX: cx,
    topY: floorY,
    topHalfW: spillTopHalfW * 0.38,
    botX: cx,
    botY: floorY + 290,
    botHalfW: spillBotHalfW * 0.34,
    rgbTop: [255, 252, 232],
    rgbMid: [255, 242, 192],
    rgbBot: [255, 238, 178],
    peakAlpha: 0.24 + openU * 0.30,
    fadeTopStop: 0,
    midStop: 0.52,
    bands: 8,
  });

  // 12-layer Gaussian-feathered volumetric dawn god-beam streaming softly through the opening gap
  const rayAlpha = 0.16 + openU * 0.24 + voiceEnergy * 0.08;
  drawFeatheredVolumetricShaft(ctx, {
    topX: cx,
    topY: floorY - 520,
    topHalfW: spillTopHalfW * 0.88,
    botX: cx,
    botY: floorY + 370,
    botHalfW: spillBotHalfW * 0.92,
    rgbTop: [255, 240, 188],
    rgbMid: [255, 218, 130],
    rgbBot: [255, 210, 110],
    peakAlpha: rayAlpha,
    fadeTopStop: 0.30,
    midStop: 0.72,
    bands: 12,
  });

  // Two gently swaying architectural mosque lanterns anchored seamlessly to the vaulted arch ribs
  drawHangingMosqueLantern(ctx, 218 + cam.parallaxNormX * 32, 540, 115, 0.85, tSec, 0.3, voiceEnergy);
  drawHangingMosqueLantern(ctx, 862 + cam.parallaxNormX * 32, 540, 115, 0.85, tSec, 2.1, voiceEnergy);
  helpers.drawGlowMotesLayer(ctx, tSec, 0.48 + openU * 0.42, true, cam.parallaxNormX * 28);
}

// ============================================================================
// WORLD 14: SABR_FOUNTAIN_RIPPLES_NIGHT (Real 60fps droplets, silky water caustics & mosque lantern!)
// ============================================================================

export function drawWorldFountainRipplesNight(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  _progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  const cx = 540;
  const waterHorizonY = 1140;

  // 1. Deep nocturnal courtyard arches background
  const bg = ctx.createLinearGradient(0, -140, 0, waterHorizonY);
  bg.addColorStop(0, "#050912");
  bg.addColorStop(0.55, "#0D1A2B");
  bg.addColorStop(1, "#142D40");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, waterHorizonY + 220);

  helpers.drawStarfield(ctx, tSec, 720, 0.68, cam.parallaxNormX * 14);

  // Sculpted shadowed courtyard stone arcade behind basin catching subtle golden lantern rim light
  ctx.save();
  ctx.translate(cam.parallaxNormX * 20, 0);
  for (let i = -1; i <= 3; i++) {
    const ax = 180 + i * 240;
    tracePointedIslamicArch(ctx, ax, waterHorizonY, 102, 410);
    ctx.fillStyle = "#08101C";
    ctx.fill();
    ctx.strokeStyle = "#22384E";
    ctx.lineWidth = 6;
    ctx.stroke();
    // Delicate warm inner arch edge catching lantern reflection
    tracePointedIslamicArch(ctx, ax, waterHorizonY, 96, 402);
    ctx.strokeStyle = "rgba(246, 206, 118, 0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Overhead sculpted courtyard stone arch framing the lantern mount cleanly below the caption zone
  ctx.strokeStyle = "#1D2E42";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(140, 740);
  ctx.quadraticCurveTo(cx, 560, 940, 740);
  ctx.stroke();
  ctx.strokeStyle = "rgba(245, 206, 118, 0.24)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(148, 746);
  ctx.quadraticCurveTo(cx, 568, 932, 746);
  ctx.stroke();
  ctx.restore();

  // 2. Carved basalt octagonal water basin rim & deep reflective nocturnal teal pool
  const poolGrad = ctx.createLinearGradient(0, waterHorizonY, 0, H + 120);
  poolGrad.addColorStop(0, "#103242");
  poolGrad.addColorStop(0.32, "#0B2330");
  poolGrad.addColorStop(0.72, "#071722");
  poolGrad.addColorStop(1, "#030A12");
  ctx.fillStyle = poolGrad;
  ctx.fillRect(-180, waterHorizonY, W + 360, H - waterHorizonY + 200);

  // Subtle softly rippled inverted reflections of the courtyard arches across the dark pool!
  ctx.save();
  ctx.beginPath();
  ctx.rect(-180, waterHorizonY + 34, W + 360, H - waterHorizonY);
  ctx.clip();
  ctx.globalAlpha = 0.24;
  ctx.translate(cam.parallaxNormX * 20, waterHorizonY + 34);
  ctx.scale(1, -0.58);
  ctx.translate(0, -waterHorizonY);
  for (let i = -1; i <= 3; i++) {
    const ax = 180 + i * 240 + Math.sin(tSec * 1.4 + i) * 5;
    tracePointedIslamicArch(ctx, ax, waterHorizonY, 102, 410);
    ctx.fillStyle = "#04080E";
    ctx.fill();
    ctx.strokeStyle = "#2E4F69";
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();

  // Carved beveled stone basin coping ledge framing horizon edge
  const copeGrad = ctx.createLinearGradient(0, waterHorizonY, 0, waterHorizonY + 34);
  copeGrad.addColorStop(0, "#2A394C");
  copeGrad.addColorStop(0.35, "#1C2837");
  copeGrad.addColorStop(1, "#101824");
  ctx.fillStyle = copeGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-180, waterHorizonY);
  ctx.lineTo(W + 180, waterHorizonY);
  ctx.lineTo(W + 180, waterHorizonY + 34);
  ctx.lineTo(-180, waterHorizonY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 224, 148, 0.22)";
  ctx.fillRect(-180, waterHorizonY + 2, W + 360, 3);

  // 3. HANGING GEOMETRIC PIERCED-BRASS MOSQUE LANTERN MOUNTED TO THE OVERHEAD ARCH
  const lantern = drawHangingMosqueLantern(
    ctx,
    cx + cam.parallaxNormX * 20,
    650,
    130,
    1.18,
    tSec,
    0.8,
    voiceEnergy,
  );

  // 4. SILKY CINEMA NIGHT WATER REFLECTION:
  // Soft vertical amber-gold glow column + 36 fine sinusoidal caustic shimmer threads (NO chunky flat bars!)
  const poolCenterY = 1455;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-180, waterHorizonY + 34, W + 360, H - waterHorizonY);
  ctx.clip();

  // Soft vertical volumetric glow reflected in deep water directly under the swaying lantern (seamless zero-edge feather!)
  ctx.save();
  ctx.translate(lantern.bulbX, poolCenterY - 25);
  ctx.scale(0.62, 1.0);
  const refColGrad = ctx.createRadialGradient(0, -15, 16, 0, 0, 380);
  refColGrad.addColorStop(0, `rgba(255, 224, 138, ${(0.34 + voiceEnergy * 0.12).toFixed(3)})`);
  refColGrad.addColorStop(0.45, "rgba(240, 178, 72, 0.14)");
  refColGrad.addColorStop(0.82, "rgba(240, 178, 72, 0.03)");
  refColGrad.addColorStop(1, "rgba(240, 178, 72, 0)");
  ctx.fillStyle = refColGrad;
  ctx.fillRect(-420, -420, 840, 840);
  ctx.restore();

  // 36 fine, organically undulating caustic shimmer ribbons tapering smoothly toward edges
  for (let s = 0; s < 36; s++) {
    const u = s / 35; // 0 (near stone rim) -> 1 (foreground pool)
    const sy = waterHorizonY + 48 + Math.pow(u, 1.18) * 610;
    const distFromCenter = Math.abs(u - 0.42);
    const envelope = Math.exp(-distFromCenter * distFromCenter * 8.5);
    const wave1 = Math.sin(tSec * 3.1 - s * 0.58) * (10 + u * 26);
    const wave2 = Math.cos(tSec * 2.2 + s * 1.15) * (6 + u * 12);
    const halfW = (28 + envelope * 112) * (0.76 + 0.24 * Math.sin(tSec * 2.7 + s * 1.3));
    const coreA = (0.08 + envelope * 0.44) * (0.86 + voiceEnergy * 0.24);
    const lineH = 2.0 + u * 2.6;
    const rx = lantern.bulbX + wave1 + wave2 * 0.4;

    const shimGrad = ctx.createLinearGradient(rx - halfW, sy, rx + halfW, sy);
    shimGrad.addColorStop(0, "rgba(255, 204, 96, 0)");
    shimGrad.addColorStop(0.28, `rgba(255, 214, 118, ${(coreA * 0.62).toFixed(3)})`);
    shimGrad.addColorStop(0.5, `rgba(255, 244, 198, ${coreA.toFixed(3)})`);
    shimGrad.addColorStop(0.72, `rgba(255, 214, 118, ${(coreA * 0.62).toFixed(3)})`);
    shimGrad.addColorStop(1, "rgba(255, 204, 96, 0)");

    ctx.fillStyle = shimGrad;
    ctx.fillRect(rx - halfW, sy - lineH * 0.5, halfW * 2, lineH);
  }

  // Subtle cool silvery-teal mist hovering gently along the stone water basin edge
  const mistGrad = ctx.createLinearGradient(0, waterHorizonY + 34, 0, waterHorizonY + 135);
  mistGrad.addColorStop(0, "rgba(130, 204, 224, 0.14)");
  mistGrad.addColorStop(1, "rgba(130, 204, 224, 0)");
  ctx.fillStyle = mistGrad;
  ctx.fillRect(-180, waterHorizonY + 34, W + 360, 105);
  ctx.restore();

  // 5. LIVE 60FPS FALLING WATER DROPLETS & CONCENTRIC EXPANDING RIPPLE RINGS!
  const dropPeriod = 1.65;
  const dropPhase = (((tSec % dropPeriod) + dropPeriod) % dropPeriod) / dropPeriod;

  // Falling gleaming droplet before impact (0.00..0.28) with smooth fade-in/out envelope
  if (dropPhase < 0.28) {
    const fallU = dropPhase / 0.28;
    const dropEnv = smoothstep(fallU / 0.16) * (1 - smoothstep((fallU - 0.88) / 0.12));
    const dy = lerp(waterHorizonY - 210, poolCenterY, fallU * fallU);
    ctx.save();
    ctx.globalAlpha *= dropEnv;
    const dropGrad = ctx.createRadialGradient(cx - 2, dy, 1, cx, dy, 14);
    dropGrad.addColorStop(0, "#FFFFFF");
    dropGrad.addColorStop(0.5, "#DCF6FF");
    dropGrad.addColorStop(1, "rgba(160, 226, 245, 0.6)");
    ctx.fillStyle = dropGrad;
    ctx.beginPath();
    ctx.moveTo(cx, dy - 18);
    ctx.quadraticCurveTo(cx + 9, dy + 4, cx, dy + 11);
    ctx.quadraticCurveTo(cx - 9, dy + 4, cx, dy - 18);
    ctx.fill();
    ctx.restore();
  }

  // 5 overlapping concentric ripples continuously expanding across the pool surface with bright crest glints!
  for (let r = 0; r < 5; r++) {
    const rawCycles = (tSec - 0.28 * dropPeriod) / dropPeriod - r * 0.28;
    const age = ((rawCycles % 1.4) + 1.4) % 1.4;
    if (age > 1.35) continue;
    const u = age / 1.35;
    const rx = 20 + easeOutCubic(u) * 463;
    const ry = rx * 0.31;
    const birthFade = smoothstep(u / 0.08);
    const alpha = birthFade * Math.pow(1 - u, 1.42) * (0.72 + voiceEnergy * 0.2);

    ctx.save();
    // Subtle dark trough shadow just outside ripple crest for realistic 3D water relief
    ctx.strokeStyle = `rgba(2, 8, 14, ${(alpha * 0.45).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, (1 - u) * 7.5);
    ctx.beginPath();
    ctx.ellipse(cx, poolCenterY + 3, rx + 2, ry + 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Luminous golden / silver-teal crest ring
    ctx.strokeStyle =
      r % 2 === 0
        ? `rgba(255, 224, 138, ${alpha.toFixed(3)})`
        : `rgba(162, 232, 246, ${(alpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.4, (1 - u) * 4.8);
    ctx.beginPath();
    ctx.ellipse(cx, poolCenterY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Bright specular catch-light on front & back crests directly beneath lantern
    ctx.strokeStyle = `rgba(255, 250, 220, ${(alpha * 0.82).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, (1 - u) * 3.2);
    ctx.beginPath();
    ctx.ellipse(cx, poolCenterY, rx, ry, 0, Math.PI * 0.38, Math.PI * 0.62);
    ctx.stroke();
    ctx.restore();
  }

  // Soft crown splash sparkle right on droplet impact (C2 smooth attack-decay bell, ZERO single-frame pop!)
  if (dropPhase >= 0.28 && dropPhase < 0.44) {
    const spU = (dropPhase - 0.28) / 0.16;
    const spAlpha = smoothstep(spU / 0.18) * (1 - smoothstep((spU - 0.42) / 0.58));
    if (spAlpha > 0.008) {
      for (let k = -2; k <= 2; k++) {
        const sx = cx + k * (12 + spU * 30);
        const sy = poolCenterY - Math.sin(spU * Math.PI) * (32 - Math.abs(k) * 5.5);
        ctx.fillStyle = `rgba(255, 246, 212, ${spAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.0 * (1 - spU * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// ============================================================================
// WORLD 15: SABR_OLIVE_CLIFF_DAWN (Real 60fps wind-swept olive tree & sunrise!)
// ============================================================================

export function drawWorldOliveCliffDawn(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  const dawnU = clamp01(0.15 + progress01 * 0.72);
  const wind = 0.65 + Math.sin(tSec * 2.15) * 0.35 + Math.sin(tSec * 4.7) * 0.14;

  // 1. Live animated Fajr sky transitioning warmly as dawn crests the horizon
  const sky = ctx.createLinearGradient(0, -140, 0, 1460);
  sky.addColorStop(0, "#081020");
  sky.addColorStop(0.42, "#14223B");
  sky.addColorStop(0.74, "#2A3E52");
  sky.addColorStop(0.92, "#B86E32");
  sky.addColorStop(1, "#F4C466");
  ctx.fillStyle = sky;
  ctx.fillRect(-180, -180, W + 360, 1750);

  helpers.drawStarfield(ctx, tSec, 720, Math.max(0.15, 0.78 - dawnU * 0.52), cam.parallaxNormX * 14);

  // Rising golden Fajr sun glow cresting behind distant mountain ridge
  const sunX = 760 + cam.parallaxNormX * 18;
  const sunY = lerp(1355, 1140, dawnU);
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 22, sunX, sunY, 540);
  sunHalo.addColorStop(0, `rgba(255, 246, 206, ${(0.72 + voiceEnergy * 0.15).toFixed(3)})`);
  sunHalo.addColorStop(0.35, "rgba(248, 190, 86, 0.38)");
  sunHalo.addColorStop(0.7, "rgba(210, 116, 46, 0.14)");
  sunHalo.addColorStop(1, "rgba(180, 90, 35, 0)");
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 540, 0, Math.PI * 2);
  ctx.fill();

  // 5-band Gaussian-feathered golden Fajr crepuscular dawn rays fanning gently above the horizon
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let r = -2; r <= 2; r++) {
    const rayA = -Math.PI * 0.58 + r * 0.28 + Math.sin(tSec * 0.35 + r * 1.4) * 0.025;
    for (let bi = 0; bi < 5; bi++) {
      const frac = bi / 4;
      const halfAng = 0.14 - frac * 0.10;
      const gauss = Math.exp(-Math.pow((1 - frac) * 1.75, 2));
      const a = (0.042 + dawnU * 0.038) * (0.28 + 0.85 * gauss);
      const rg = ctx.createLinearGradient(sunX, sunY, sunX + Math.cos(rayA) * 760, sunY + Math.sin(rayA) * 760);
      rg.addColorStop(0, `rgba(255, 238, 178, ${a.toFixed(4)})`);
      rg.addColorStop(0.55, `rgba(248, 194, 96, ${(a * 0.45).toFixed(4)})`);
      rg.addColorStop(1, "rgba(240, 170, 72, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(rayA - halfAng) * 780, sunY + Math.sin(rayA - halfAng) * 780);
      ctx.lineTo(sunX + Math.cos(rayA + halfAng) * 780, sunY + Math.sin(rayA + halfAng) * 780);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Drifting golden-rimmed dawn clouds
  for (const cl of COURTYARD_CLOUDS) {
    const cx = (((cl.x0 + tSec * cl.speed * 1.15) % 1680) + 1680) % 1680 - 280;
    drawDriftingSoftCloud(ctx, cx, cl.y + 180, cl.scale, "#3C4C63", cl.alpha * 1.1);
  }

  // 2. Layered misty valley ridges in depth parallax
  const drawRidge = (baseY: number, color: string, pFactor: number, peaks: number[]) => {
    ctx.save();
    ctx.translate(cam.parallaxNormX * pFactor, 0);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-220, H + 120);
    ctx.lineTo(-220, baseY);
    for (let i = 0; i < peaks.length; i++) {
      const px = -140 + i * 240;
      ctx.quadraticCurveTo(px + 120, baseY - peaks[i], px + 240, baseY - peaks[i] * 0.35);
    }
    ctx.lineTo(W + 220, H + 120);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawRidge(1340, "#1D2C3F", 18, [120, 75, 165, 110, 145, 95]);
  drawRidge(1455, "#142030", 30, [95, 130, 65, 115, 85, 105]);

  // Feathered zero-top-edge valley mist drifting organically across the dawn gorge (ZERO hard horizontal stripe!)
  const mistDrift = Math.sin(tSec * 0.55) * 65;
  const valleyMist = ctx.createLinearGradient(0, 1295, 0, 1665);
  valleyMist.addColorStop(0, "rgba(255, 212, 138, 0)");
  valleyMist.addColorStop(0.28, "rgba(255, 214, 142, 0.14)");
  valleyMist.addColorStop(0.62, "rgba(182, 208, 228, 0.12)");
  valleyMist.addColorStop(1, "rgba(18, 28, 42, 0)");
  ctx.fillStyle = valleyMist;
  ctx.fillRect(-180 + mistDrift, 1295, W + 360, 370);

  // Soft sunlit mist wisps floating along valley floor
  for (let m = 0; m < 3; m++) {
    const mx = 260 + m * 310 + Math.sin(tSec * 0.42 + m * 2.1) * 58;
    const my = 1445 + (m % 2) * 55;
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(1, 0.24);
    const mg = ctx.createRadialGradient(0, 0, 18, 0, 0, 310);
    mg.addColorStop(0, "rgba(255, 224, 164, 0.13)");
    mg.addColorStop(0.6, "rgba(185, 212, 232, 0.06)");
    mg.addColorStop(1, "rgba(185, 212, 232, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, 310, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Sculpted foreground basalt cliff promontory with geological strata facets & warm dawn bounce
  ctx.save();
  ctx.translate(cam.parallaxNormX * 42, 0);
  const cliffGrad = ctx.createLinearGradient(0, 1360, 480, H + 100);
  cliffGrad.addColorStop(0, "#333D4E");
  cliffGrad.addColorStop(0.42, "#1D2533");
  cliffGrad.addColorStop(1, "#0B0E15");
  ctx.fillStyle = cliffGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-200, H + 140);
  ctx.lineTo(-200, 1410);
  ctx.lineTo(140, 1388);
  ctx.lineTo(410, 1435);
  ctx.lineTo(540, 1525);
  ctx.lineTo(480, 1675);
  ctx.lineTo(610, H + 140);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Internal chiseled basalt cliff strata catching warm golden dawn light on east-facing rock faces
  ctx.fillStyle = "rgba(86, 72, 58, 0.28)";
  ctx.beginPath();
  ctx.moveTo(410, 1435);
  ctx.lineTo(540, 1525);
  ctx.lineTo(480, 1675);
  ctx.lineTo(355, 1620);
  ctx.lineTo(300, 1475);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(10, 14, 22, 0.42)";
  ctx.beginPath();
  ctx.moveTo(-40, 1435);
  ctx.lineTo(240, 1470);
  ctx.lineTo(345, 1665);
  ctx.lineTo(220, H + 100);
  ctx.lineTo(-140, H + 100);
  ctx.closePath();
  ctx.fill();

  // Warm dawn rim light catching the right cliff stone ridge
  ctx.strokeStyle = `rgba(255, 214, 126, ${(0.48 + dawnU * 0.28).toFixed(3)})`;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(140, 1390);
  ctx.lineTo(410, 1437);
  ctx.lineTo(536, 1525);
  ctx.stroke();

  // 4. ANCIENT GNARLED OLIVE TREE WITH REAL 60FPS AERODYNAMIC WIND SWAY & SCULPTED UNIFIED CANOPY!
  const trunkBaseX = 240;
  const trunkBaseY = 1418;
  const trunkSway = wind * 16;

  // Ground contact shadow gripping cliff stone
  ctx.fillStyle = "rgba(6, 8, 12, 0.52)";
  ctx.beginPath();
  ctx.ellipse(trunkBaseX + 12, trunkBaseY + 26, 135, 22, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Twisted trunk & rooted grip on cliff stone with warm eastern dawn bark rim
  const barkG = ctx.createLinearGradient(trunkBaseX - 80, 0, trunkBaseX + 145, 0);
  barkG.addColorStop(0, "#1D140F");
  barkG.addColorStop(0.55, "#33241B");
  barkG.addColorStop(1, "#583E28");
  ctx.fillStyle = barkG;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(trunkBaseX - 92, trunkBaseY + 24);
  ctx.quadraticCurveTo(trunkBaseX - 38, trunkBaseY - 68, trunkBaseX - 32 + trunkSway * 0.25, 1140);
  ctx.quadraticCurveTo(trunkBaseX - 10 + trunkSway * 0.55, 995, trunkBaseX + 95 + trunkSway, 885);
  ctx.lineTo(trunkBaseX + 132 + trunkSway, 905);
  ctx.quadraticCurveTo(trunkBaseX + 42 + trunkSway * 0.5, 1045, trunkBaseX + 54 + trunkSway * 0.25, 1175);
  ctx.quadraticCurveTo(trunkBaseX + 68, trunkBaseY - 45, trunkBaseX + 118, trunkBaseY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Secondary structural olive boughs reaching into left & right crown tiers
  ctx.strokeStyle = "#2E2017";
  ctx.lineCap = "round";
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(trunkBaseX + 20 + trunkSway * 0.45, 1055);
  ctx.quadraticCurveTo(trunkBaseX - 45 + trunkSway * 0.65, 990, 145 + trunkSway * 0.8, 975);
  ctx.moveTo(trunkBaseX + 52 + trunkSway * 0.55, 1010);
  ctx.quadraticCurveTo(trunkBaseX + 165 + trunkSway * 0.78, 985, 475 + trunkSway * 0.95, 965);
  ctx.stroke();

  // Subtle sunlit amber rim along right edge of olive trunk
  ctx.strokeStyle = `rgba(248, 202, 112, ${(0.32 + dawnU * 0.25).toFixed(3)})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(trunkBaseX + 130 + trunkSway, 908);
  ctx.quadraticCurveTo(trunkBaseX + 44 + trunkSway * 0.5, 1045, trunkBaseX + 56 + trunkSway * 0.25, 1175);
  ctx.stroke();

  // Sculpted unified multi-depth olive foliage canopy (soft shaded interior -> dappled sunlit sage highlights, ZERO flat pancake outlines!)
  const canopyClusters = [
    { bx: 145, by: 975, rx: 168, ry: 88, ph: 0.2, rim: false },
    { bx: 495, by: 965, rx: 158, ry: 78, ph: 2.0, rim: true },
    { bx: 240, by: 815, rx: 180, ry: 84, ph: 2.9, rim: true },
    { bx: 430, by: 830, rx: 152, ry: 72, ph: 3.8, rim: true },
    { bx: 330, by: 890, rx: 204, ry: 102, ph: 1.1, rim: true },
  ];

  const traceScallopedCrown = (rx: number, ry: number, lobes = 11) => {
    ctx.beginPath();
    for (let k = 0; k < lobes; k++) {
      const a0 = (k / lobes) * Math.PI * 2;
      const a1 = ((k + 1) / lobes) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      const p0x = Math.cos(a0) * rx * 0.85;
      const p0y = Math.sin(a0) * ry * 0.85;
      const p1x = Math.cos(a1) * rx * 0.85;
      const p1y = Math.sin(a1) * ry * 0.85;
      const puff = 1.14 + (k % 2) * 0.09;
      const cxL = Math.cos(aMid) * rx * puff;
      const cyL = Math.sin(aMid) * ry * puff;
      if (k === 0) ctx.moveTo(p0x, p0y);
      ctx.quadraticCurveTo(cxL, cyL, p1x, p1y);
    }
    ctx.closePath();
  };

  // Pass A: Unified outer ink silhouette + deep shadowed foliage base (so clusters merge into ONE organic tree crown!)
  for (const cl of canopyClusters) {
    const sx = Math.sin(tSec * 2.4 + cl.ph) * 12 + wind * 17;
    const sy = Math.cos(tSec * 1.9 + cl.ph) * 5;
    ctx.save();
    ctx.translate(cl.bx + sx, cl.by + sy);
    ctx.rotate(sx * 0.004);
    traceScallopedCrown(cl.rx, cl.ry);
    ctx.fillStyle = "#10281E";
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  // Pass B: Rich volumetric olive-sage body shading + dappled golden Fajr foliage catchlights
  for (const cl of canopyClusters) {
    const sx = Math.sin(tSec * 2.4 + cl.ph) * 12 + wind * 17;
    const sy = Math.cos(tSec * 1.9 + cl.ph) * 5;
    ctx.save();
    ctx.translate(cl.bx + sx, cl.by + sy);
    ctx.rotate(sx * 0.004);
    const cGrad = ctx.createRadialGradient(cl.rx * 0.38, -cl.ry * 0.15, 16, 0, 0, cl.rx * 1.15);
    cGrad.addColorStop(0, cl.rim ? "#7A9450" : "#306145");
    cGrad.addColorStop(0.48, "#25543B");
    cGrad.addColorStop(0.84, "#163829");
    cGrad.addColorStop(1, "#10281E");
    traceScallopedCrown(cl.rx * 0.96, cl.ry * 0.95);
    ctx.fillStyle = cGrad;
    ctx.fill();

    // Soft backlit golden Fajr sunlight wrapping the eastern windward leaves
    if (cl.rim) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rimG = ctx.createRadialGradient(cl.rx * 0.72, -cl.ry * 0.08, 4, cl.rx * 0.65, 0, cl.rx * 0.65);
      rimG.addColorStop(0, `rgba(255, 224, 132, ${(0.34 + dawnU * 0.28).toFixed(3)})`);
      rimG.addColorStop(1, "rgba(255, 212, 110, 0)");
      ctx.fillStyle = rimG;
      traceScallopedCrown(cl.rx * 0.96, cl.ry * 0.95);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();

  // 5. LIVE 60FPS DETACHING OLIVE LEAVES TUMBLING ACROSS THE DAWN GORGE!
  const leafColors = ["#E6B84C", "#4E9A68", "#D48C3B"] as const;
  for (let i = 0; i < OLIVE_LEAVES.length; i++) {
    const lf = OLIVE_LEAVES[i];
    const age = (((tSec + lf.phase) % 4.6) + 4.6) % 4.6;
    const x = lf.bx + age * lf.speedX * 1.05 + Math.sin(tSec * 2.15 + lf.phase) * 10;
    if (x > W + 120) continue;
    const y = lf.by + age * lf.speedY + Math.sin(age * 3.8 + lf.phase) * 34;
    const rot = age * lf.spin;
    // Smooth birth, end-of-cycle (before age=4.6 wrap), and right-edge exit fade (0% mid-air pop)
    const alpha =
      smoothstep(age / 0.42) *
      smoothstep((4.6 - age) / 0.55) *
      smoothstep((W + 100 - x) / 160);
    if (alpha < 0.008) continue;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = leafColors[lf.tone];
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, lf.size, lf.size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// ============================================================================
// WORLD 16: SABR_GEOMETRIC_GIRIH_DOME (Real 60fps unfolding Islamic sacred geometry!)
// ============================================================================

export function drawWorldGeometricGirihDome(
  ctx: any,
  _beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: LivingWorldCameraHint,
  helpers: LivingWorldSharedHelpers,
): void {
  const cx = 540;
  const cy = 1090;

  // 1. Deep royal obsidian-emerald dome vault backdrop
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 1180);
  bg.addColorStop(0, "#122B2D");
  bg.addColorStop(0.42, "#0B1624");
  bg.addColorStop(0.82, "#070B13");
  bg.addColorStop(1, "#04060A");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, H + 360);

  helpers.drawStarfield(ctx, tSec, 1520, 0.55, cam.parallaxNormX * 14);

  // Voice-reactive golden sanctuary aura behind the rotating mandala dome
  const pulse = 1 + Math.sin(tSec * 1.9) * 0.045 + voiceEnergy * 0.14;
  const auraR = 460 * pulse;
  const aura = ctx.createRadialGradient(cx, cy, 24, cx, cy, auraR);
  aura.addColorStop(0, `rgba(255, 226, 138, ${(0.34 + voiceEnergy * 0.18).toFixed(3)})`);
  aura.addColorStop(0.45, "rgba(28, 126, 98, 0.18)");
  aura.addColorStop(1, "rgba(8, 14, 22, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Helper: draw an N-point Islamic star polygon (Rub el Hizb / Khatam / 12-point Girih)
  const drawStarRosette = (
    points: number,
    outerR: number,
    innerR: number,
    rotRad: number,
    strokeColor: string,
    fillColor: string,
    lineW: number,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineW;
    ctx.stroke();
    ctx.restore();
  };

  // Smooth unfolding entrance + continuous counter-rotating 60fps geometric harmony!
  const unfold = smoothstep(clamp01(0.22 + progress01 * 0.85));
  const rotSlow = tSec * 0.16;
  const rotCounter = -tSec * 0.24;

  // Outer 12-point carved dome ribs
  drawStarRosette(
    12,
    430 * unfold * pulse,
    315 * unfold * pulse,
    rotSlow,
    "rgba(232, 188, 92, 0.45)",
    "rgba(16, 46, 42, 0.34)",
    3.5,
  );

  // Interlocking dual squares (authentic Islamic 8-point Rub el Hizb) counter-rotating smoothly!
  for (let sq = 0; sq < 2; sq++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotCounter + (sq * Math.PI) / 4);
    const s = 262 * unfold * pulse;
    ctx.fillStyle = sq === 0 ? "rgba(21, 74, 58, 0.42)" : "rgba(18, 52, 68, 0.38)";
    ctx.strokeStyle = "#E8BC5E";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.rect(-s, -s, s * 2, s * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Concentric engraved brass astrolabe rings with orbiting golden bead markers
  const ringRadii = [385, 285, 188];
  for (let rIdx = 0; rIdx < ringRadii.length; rIdx++) {
    const r = ringRadii[rIdx] * unfold * pulse;
    ctx.strokeStyle =
      rIdx === 1
        ? "rgba(248, 212, 118, 0.62)"
        : "rgba(220, 178, 86, 0.32)";
    ctx.lineWidth = rIdx === 1 ? 3.2 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting luminous geometry vertices
    const nodeCount = 8 + rIdx * 4;
    for (let n = 0; n < nodeCount; n++) {
      const a = (n / nodeCount) * Math.PI * 2 + (rIdx % 2 === 0 ? rotSlow : rotCounter) * 1.4;
      const nx = cx + Math.cos(a) * r;
      const ny = cy + Math.sin(a) * r;
      ctx.fillStyle = "#FCE092";
      ctx.beginPath();
      ctx.arc(nx, ny, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mid 12-point luminous golden star rosette
  drawStarRosette(
    12,
    218 * unfold * pulse,
    128 * unfold * pulse,
    rotSlow * 1.65,
    "#F8D378",
    "rgba(240, 192, 84, 0.16)",
    4,
  );

  // Inner 8-point crisp radiant star core
  drawStarRosette(
    8,
    118 * unfold * pulse,
    56 * unfold * pulse,
    rotCounter * 1.8,
    "#FFF4CC",
    "rgba(255, 224, 134, 0.38)",
    3.5,
  );

  // Glowing golden center jewel dot
  const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62 * pulse);
  coreGlow.addColorStop(0, "#FFFFFF");
  coreGlow.addColorStop(0.45, "rgba(255, 222, 128, 0.72)");
  coreGlow.addColorStop(1, "rgba(255, 200, 90, 0)");
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 62 * pulse, 0, Math.PI * 2);
  ctx.fill();

  helpers.drawGlowMotesLayer(ctx, tSec, 0.65 + voiceEnergy * 0.25, true, cam.parallaxNormX * 26);
}
