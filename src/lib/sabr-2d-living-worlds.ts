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
    tiltRad?: number,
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
  return x * x * (3 - 2 * x);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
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

  // Brass chain
  ctx.strokeStyle = "#3A2C1A";
  ctx.lineWidth = Math.max(2.5, 3.8 * scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, chainLen);
  ctx.stroke();

  ctx.strokeStyle = "#C89B46";
  ctx.lineWidth = Math.max(1.2, 1.8 * scale);
  ctx.setLineDash([7 * scale, 5 * scale]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, chainLen);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.translate(0, chainLen);

  // Outer warm glow halo
  const glowR = 148 * scale * flicker;
  const halo = ctx.createRadialGradient(0, 62 * scale, 6 * scale, 0, 62 * scale, glowR);
  halo.addColorStop(0, `rgba(255, 214, 112, ${(0.52 * flicker).toFixed(3)})`);
  halo.addColorStop(0.45, `rgba(240, 165, 58, ${(0.22 * flicker).toFixed(3)})`);
  halo.addColorStop(1, "rgba(240, 150, 45, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 62 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Top dome cap
  ctx.fillStyle = "#8C6324";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.2 * scale;
  ctx.beginPath();
  ctx.moveTo(-22 * scale, 28 * scale);
  ctx.quadraticCurveTo(-18 * scale, 6 * scale, 0, 0);
  ctx.quadraticCurveTo(18 * scale, 6 * scale, 22 * scale, 28 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hexagonal glass body
  const glassGrad = ctx.createRadialGradient(0, 60 * scale, 4 * scale, 0, 60 * scale, 46 * scale);
  glassGrad.addColorStop(0, "#FFF9D6");
  glassGrad.addColorStop(0.45, "#F9C75B");
  glassGrad.addColorStop(1, "#C97E22");
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-26 * scale, 28 * scale);
  ctx.lineTo(26 * scale, 28 * scale);
  ctx.lineTo(21 * scale, 96 * scale);
  ctx.lineTo(-21 * scale, 96 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Architectural vertical brass mullions & inner pointed arch tracery
  ctx.strokeStyle = "#4A3114";
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(-9 * scale, 28 * scale);
  ctx.lineTo(-7 * scale, 96 * scale);
  ctx.moveTo(9 * scale, 28 * scale);
  ctx.lineTo(7 * scale, 96 * scale);
  ctx.stroke();

  // Live flickering candle flame inside glass
  const flameH = (20 + Math.sin(tSec * 16.5 + phase) * 3.5) * scale;
  const flameLean = Math.sin(tSec * 12.2 + phase) * 3.2 * scale;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(0, 74 * scale);
  ctx.quadraticCurveTo(-8 * scale, 62 * scale, flameLean, 74 * scale - flameH);
  ctx.quadraticCurveTo(8 * scale, 62 * scale, 0, 74 * scale);
  ctx.closePath();
  ctx.fill();

  // Bottom tapered brass finial
  ctx.fillStyle = "#7D5820";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.0 * scale;
  ctx.beginPath();
  ctx.moveTo(-24 * scale, 96 * scale);
  ctx.lineTo(24 * scale, 96 * scale);
  ctx.lineTo(9 * scale, 114 * scale);
  ctx.lineTo(0, 128 * scale);
  ctx.lineTo(-9 * scale, 114 * scale);
  ctx.closePath();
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
  helpers.drawCrescentMoon(
    ctx,
    winCx - 145,
    730,
    26,
    "#F6D57C",
    "#0E1F3A",
    0.2,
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

  // Soft diagonal dawn light shaft drifting smoothly across the window
  const beamShift = Math.sin(tSec * 0.45) * 28;
  const beamGrad = ctx.createLinearGradient(
    winCx - 180 + beamShift,
    600,
    winCx + 240 + beamShift,
    1460,
  );
  beamGrad.addColorStop(0, "rgba(255, 224, 140, 0)");
  beamGrad.addColorStop(0.28, "rgba(255, 224, 140, 0.20)");
  beamGrad.addColorStop(0.7, "rgba(255, 206, 108, 0.08)");
  beamGrad.addColorStop(1, "rgba(255, 200, 90, 0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(winCx - 240 + beamShift, 560);
  ctx.lineTo(winCx - 40 + beamShift, 560);
  ctx.lineTo(winCx + 340 + beamShift, 1480);
  ctx.lineTo(winCx + 60 + beamShift, 1480);
  ctx.closePath();
  ctx.fill();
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
    const u = (g.phase + tSec * g.speed) % 1;
    // Quadratic fall (y = 0.5 g t^2) for authentic gravity acceleration!
    const fallY = waistY + u * u * streamLen;
    const spread = (1 - Math.abs(u - 0.5) * 0.4) * g.xSpread * (0.35 + u * 0.75);
    const gx = hx + spread;
    ctx.fillStyle = g.bright ? "#FFF7D1" : "#E5AE44";
    ctx.globalAlpha = u > 0.92 ? (1 - u) * 12 : 0.92;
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

  // Sweeping solar halo & directional light rays moving in real time!
  const sunX = 540 + Math.sin(sunAngle) * 380;
  const sunY = 480 + Math.abs(sunAngle) * 140;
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

  // 4. Gently swaying courtyard potted olive trees flanking the sundial
  const drawCourtyardOlive = (ox: number, oy: number, dir: 1 | -1) => {
    const sway = Math.sin(tSec * 2.1 + ox * 0.01) * 9;
    ctx.save();
    ctx.translate(ox, oy);
    // Terracotta planter
    ctx.fillStyle = "#8C4A2B";
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-42, -56);
    ctx.lineTo(42, -56);
    ctx.lineTo(30, 0);
    ctx.lineTo(-30, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swaying curved fronds
    for (let f = -2; f <= 2; f++) {
      const ang = f * 0.34 + sway * 0.015 * dir;
      ctx.save();
      ctx.translate(0, -56);
      ctx.rotate(ang);
      ctx.fillStyle = f % 2 === 0 ? "#245C3E" : "#1A452E";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-22, -58, 0, -112);
      ctx.quadraticCurveTo(22, -58, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  drawCourtyardOlive(140, floorY + 75, 1);
  drawCourtyardOlive(940, floorY + 75, -1);

  // 5. MONUMENTAL ANIMATED GOLDEN BRASS SUNDIAL (Live rotating shadow!)
  const cx = 540;
  const dialCy = 985;

  // Fluted bronze-and-marble pedestal column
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

  // Capital molding rings
  helpers.traceRoundedRect(ctx, cx - 78, dialCy + 125, 156, 36, 12);
  ctx.fill();
  ctx.stroke();

  // Feathered seamless golden sun-shaft descending smoothly from high sky (ZERO flat horizontal top edge!)
  ctx.save();
  const coneGrad = ctx.createLinearGradient(sunX, -120, cx, dialCy + 480);
  coneGrad.addColorStop(0, "rgba(255, 232, 162, 0)");
  coneGrad.addColorStop(0.28, "rgba(255, 232, 162, 0.14)");
  coneGrad.addColorStop(0.68, "rgba(248, 206, 108, 0.12)");
  coneGrad.addColorStop(1, "rgba(248, 198, 92, 0)");
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(sunX - 160, -120);
  ctx.lineTo(sunX + 160, -120);
  ctx.lineTo(cx + 310, dialCy + 520);
  ctx.lineTo(cx - 310, dialCy + 520);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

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

  // LIVE 60FPS SWEEPING GNOMON SHADOW pointing physically AWAY from the moving sun across the brass dial!
  const awayFromSunAngle = Math.atan2(dialCy - sunY, cx - sunX) - tilt;
  const shadowAngle = awayFromSunAngle + Math.sin(tSec * 0.8) * 0.025;
  const shadowLenX = Math.cos(shadowAngle) * 202;
  const shadowLenY = Math.sin(shadowAngle) * 172;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 240, 204, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(12, 16, 26, 0.54)";
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(shadowLenX + 18, shadowLenY + 12);
  ctx.lineTo(shadowLenX - 18, shadowLenY - 12);
  ctx.closePath();
  ctx.fill();

  // Glowing golden pulse mark right along the shadow tip (highlighting the blessed hour!)
  const tipGlowR = 32 + Math.sin(tSec * 4.5) * 6 + voiceEnergy * 14;
  const tipGlow = ctx.createRadialGradient(shadowLenX, shadowLenY, 2, shadowLenX, shadowLenY, tipGlowR);
  tipGlow.addColorStop(0, "rgba(255, 244, 196, 0.72)");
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
  // 1. Peaceful nocturnal stone sanctuary interior
  const bg = ctx.createLinearGradient(0, -140, 0, H + 120);
  bg.addColorStop(0, "#070B14");
  bg.addColorStop(0.5, "#111B2B");
  bg.addColorStop(1, "#090F1A");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, H + 360);

  // 2. Tall arched mashrabiya stone window on left casting live diagonal silver-gold moonlight
  const winCx = 310 + cam.parallaxNormX * 18;
  const winBaseY = 1230;
  ctx.save();
  tracePointedIslamicArch(ctx, winCx, winBaseY, 210, 740);
  ctx.save();
  ctx.clip();
  const nightSky = ctx.createLinearGradient(0, 480, 0, winBaseY);
  nightSky.addColorStop(0, "#0A1730");
  nightSky.addColorStop(0.6, "#183052");
  nightSky.addColorStop(1, "#374F66");
  ctx.fillStyle = nightSky;
  ctx.fillRect(winCx - 240, 460, 480, 800);
  helpers.drawStarfield(ctx, tSec, 940, 0.8, cam.parallaxNormX * 12);
  helpers.drawCrescentMoon(ctx, winCx + 52, 680, 30, "#F9E29A", "#10213D", -0.2);

  // Geometric wooden mashrabiya lattice bars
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
  ctx.restore();
  // Re-trace the pointed Islamic arch path before stroking stone frame!
  tracePointedIslamicArch(ctx, winCx, winBaseY, 210, 740);
  ctx.strokeStyle = "#2C3A4E";
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // Softly feathered diagonal volumetric moonbeam spilling from the arched window onto the Mushaf!
  const beamSway = Math.sin(tSec * 0.7) * 18;
  const moonGrad = ctx.createLinearGradient(winCx - 80, 520, 760 + beamSway, 1540);
  moonGrad.addColorStop(0, "rgba(210, 232, 255, 0)");
  moonGrad.addColorStop(0.24, "rgba(210, 232, 255, 0.16)");
  moonGrad.addColorStop(0.62, "rgba(255, 224, 146, 0.14)");
  moonGrad.addColorStop(1, "rgba(255, 210, 110, 0)");
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.moveTo(winCx - 185, 680);
  ctx.quadraticCurveTo(winCx, 515, winCx + 185, 680);
  ctx.lineTo(1040 + beamSway, 1520);
  ctx.lineTo(310 + beamSway, 1620);
  ctx.closePath();
  ctx.fill();

  // 3. Dark polished wooden sanctuary table / floor surface (clean — ZERO tasbih beads!)
  const floorY = 1445;
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H + 120);
  floorGrad.addColorStop(0, "#241C16");
  floorGrad.addColorStop(0.35, "#1A1410");
  floorGrad.addColorStop(1, "#0C0907");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-180, floorY, W + 360, H - floorY + 200);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-180, floorY);
  ctx.lineTo(W + 180, floorY);
  ctx.stroke();

  // Subtle woven deep-emerald prayer mat resting neatly on floor (zero tasbih beads!)
  ctx.save();
  ctx.fillStyle = "#16503B";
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
  ctx.strokeStyle = "#D4A84E";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(205, 1644);
  ctx.lineTo(875, 1644);
  ctx.lineTo(955, 1785);
  ctx.lineTo(125, 1785);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // 4. CARVED DARK-WALNUT REHAL STAND & OPEN MUSHAF WITH LIVE 60FPS TURNING PAGE!
  const mx = 540;
  const spineY = 1235;

  // Radiant golden spiritual light rising gently from the open Mushaf
  const glowR = 320 + Math.sin(tSec * 2.1) * 24 + voiceEnergy * 70;
  const bookGlow = ctx.createRadialGradient(mx, spineY - 55, 14, mx, spineY - 55, glowR);
  bookGlow.addColorStop(0, `rgba(255, 236, 170, ${(0.44 + voiceEnergy * 0.16).toFixed(3)})`);
  bookGlow.addColorStop(0.5, "rgba(244, 186, 76, 0.16)");
  bookGlow.addColorStop(1, "rgba(244, 186, 76, 0)");
  ctx.fillStyle = bookGlow;
  ctx.beginPath();
  ctx.arc(mx, spineY - 55, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Carved wooden X-rehal legs
  ctx.fillStyle = "#4D2F1C";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5.5;
  // Back leg
  ctx.beginPath();
  ctx.moveTo(mx - 235, spineY - 45);
  ctx.lineTo(mx - 175, spineY - 72);
  ctx.lineTo(mx + 225, floorY + 55);
  ctx.lineTo(mx + 150, floorY + 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Front leg
  ctx.fillStyle = "#623C24";
  ctx.beginPath();
  ctx.moveTo(mx + 235, spineY - 45);
  ctx.lineTo(mx + 175, spineY - 72);
  ctx.lineTo(mx - 225, floorY + 55);
  ctx.lineTo(mx - 150, floorY + 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark emerald-and-gold embossed leather book covers
  ctx.fillStyle = "#124231";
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

  // Static left & right stacked cream parchment page blocks
  const drawPageWing = (side: -1 | 1) => {
    const grad = ctx.createLinearGradient(mx, spineY, mx + side * 260, spineY - 120);
    grad.addColorStop(0, "#D9C79E");
    grad.addColorStop(0.22, "#F9F0D6");
    grad.addColorStop(0.85, "#F2E4BE");
    grad.addColorStop(1, "#DFCCA0");
    ctx.fillStyle = grad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.5;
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
    ctx.lineTo(mx + side * 268, spineY - 110);
    ctx.bezierCurveTo(
      mx + side * 178,
      spineY - 102,
      mx + side * 78,
      spineY - 52,
      mx,
      spineY + 6,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pure geometric gold ornamental border lines (ZERO fake letters/gibberish text!)
    ctx.strokeStyle = "rgba(196, 146, 52, 0.72)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx + side * 34, spineY - 36);
    ctx.quadraticCurveTo(mx + side * 136, spineY - 104, mx + side * 226, spineY - 118);
    ctx.stroke();
  };
  drawPageWing(-1);
  drawPageWing(1);

  // LIVE 60FPS CURVED BEZIER TURNING PARCHMENT PAGE!
  // Smoothly arches from right page stack (+258, -134) cleanly over to left page stack (-258, -134)
  const cycleSec = 3.0;
  const rawPhase = (tSec % cycleSec) / cycleSec;
  const turnU = rawPhase < 0.78 ? easeInOutCubic(rawPhase / 0.78) : 1;
  const pageAngle = lerp(0.46, Math.PI - 0.46, turnU); // rests exactly along the V-wings at both ends!
  const pageLen = 286;
  const tipX = mx + Math.cos(pageAngle) * pageLen;
  const tipY = spineY - 10 - Math.sin(pageAngle) * pageLen * 0.92;
  const curlArc = Math.sin(turnU * Math.PI);
  const ctrlX = mx + Math.cos(pageAngle - 0.28 * curlArc) * (pageLen * 0.56);
  const ctrlY = spineY - 10 - Math.sin(pageAngle - 0.22 * curlArc) * (pageLen * 0.98) - curlArc * 64;

  // Dynamic turning leaf shading (bright golden edge catches moonlight at apex!)
  const leafGrad = ctx.createLinearGradient(mx, spineY - 10, tipX, tipY);
  leafGrad.addColorStop(0, "#E4D1A5");
  leafGrad.addColorStop(0.5, curlArc > 0.25 ? "#FFFDF2" : "#F6E8C4");
  leafGrad.addColorStop(1, "#F4E2B6");
  ctx.save();
  ctx.fillStyle = leafGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(mx, spineY - 10);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.lineTo(tipX, tipY + 12);
  ctx.quadraticCurveTo(ctrlX, ctrlY + 14, mx, spineY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden shimmer edge along the crest of the curling page
  ctx.strokeStyle = `rgba(255, 240, 182, ${(0.45 + curlArc * 0.52).toFixed(3)})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(mx, spineY - 10);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  ctx.restore();

  // Rising golden light ribbons & motes gently floating up from the turning page
  for (let i = 0; i < 16; i++) {
    const u = ((tSec * 0.32 + i * 0.19) % 1 + 1) % 1;
    const px = mx + Math.sin(tSec * 1.4 + i * 1.9) * (95 + u * 120);
    const py = spineY - 40 - u * 440;
    const alpha = Math.sin(u * Math.PI) * (0.45 + voiceEnergy * 0.35);
    ctx.fillStyle = `rgba(255, 224, 134, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.5 + (i % 3) * 1.6, 0, Math.PI * 2);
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
  const vibAmp = isSnapped ? Math.exp(-postSnapT * 6.5) * 14 : preTension * 7.5;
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

  // Recoil displacement and natural whip droop after the snap
  const recoilDist = isSnapped ? easeOutQuart(postSnapT) * 235 : 0;
  const whipWave = isSnapped
    ? Math.sin(postSnapT * Math.PI * 3.5) * Math.exp(-postSnapT * 3.2) * 58
    : 0;

  // Draw Left Chain (6 links) and Right Chain (6 links) recoiling outward
  for (const side of [-1, 1] as const) {
    const baseTilt = -0.24;
    for (let k = 6; k >= 1; k--) {
      const linkDist = k * 92 + recoilDist * (1 - k * 0.08);
      const droop = isSnapped ? easeOutCubic(postSnapT) * (7 - k) * 22 : 0;
      const lx = centerX + side * Math.cos(baseTilt) * linkDist;
      const ly =
        centerY +
        side * Math.sin(baseTilt) * linkDist +
        vibY * (1 - k * 0.12) +
        droop +
        whipWave * (1 - k * 0.14);
      const rot = baseTilt + (isSnapped ? side * easeOutCubic(postSnapT) * 0.36 * (1 - k * 0.12) : 0);
      const heat = k === 1 ? (isSnapped ? Math.max(0, 1 - postSnapT * 1.6) : preTension) : 0;
      drawIronLink(lx, ly, rot, 58, k % 2 === 0 ? 28 : 19, k % 2 === 0, heat);
    }
  }

  // Center link: intact & heating before snap, split into 2 flying glowing shards after snap!
  if (!isSnapped) {
    drawIronLink(centerX, centerY + vibY, -0.24, 62, 30, true, preTension);
    // Growing fracture flash at the exact break point
    const crackR = 26 + preTension * 68;
    const crackGlow = ctx.createRadialGradient(centerX, centerY + vibY, 4, centerX, centerY + vibY, crackR);
    crackGlow.addColorStop(0, `rgba(255, 250, 220, ${(preTension * 0.92).toFixed(3)})`);
    crackGlow.addColorStop(0.45, `rgba(255, 192, 72, ${(preTension * 0.55).toFixed(3)})`);
    crackGlow.addColorStop(1, "rgba(255, 160, 40, 0)");
    ctx.fillStyle = crackGlow;
    ctx.beginPath();
    ctx.arc(centerX, centerY + vibY, crackR, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Expanding golden liberation shockwave ring!
    const ringR = 35 + easeOutQuart(postSnapT) * 440;
    const ringAlpha = Math.max(0, (1 - postSnapT * 1.15) * 0.68);
    if (ringAlpha > 0.01) {
      ctx.strokeStyle = `rgba(255, 220, 124, ${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(2, (1 - postSnapT) * 14);
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center radiant burst glow fading smoothly
    const burstAlpha = Math.exp(-postSnapT * 2.8) * (0.85 + voiceEnergy * 0.25);
    const burstR = 240 + easeOutCubic(postSnapT) * 180;
    const burst = ctx.createRadialGradient(centerX, centerY, 8, centerX, centerY, burstR);
    burst.addColorStop(0, `rgba(255, 252, 232, ${clamp01(burstAlpha).toFixed(3)})`);
    burst.addColorStop(0.35, `rgba(255, 198, 78, ${clamp01(burstAlpha * 0.65).toFixed(3)})`);
    burst.addColorStop(1, "rgba(255, 150, 40, 0)");
    ctx.fillStyle = burst;
    ctx.beginPath();
    ctx.arc(centerX, centerY, burstR, 0, Math.PI * 2);
    ctx.fill();

    // Two broken iron link halves flying away with angular spin & gravity
    for (const s of [-1, 1] as const) {
      const dt = postSnapT * 1.65;
      const sx = centerX + s * (72 + dt * 210);
      const sy = centerY - dt * 135 + 0.5 * 460 * dt * dt;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(s * dt * 4.2);
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(0, 0, 34, s === -1 ? Math.PI * 0.5 : -Math.PI * 0.5, s === -1 ? Math.PI * 1.5 : Math.PI * 0.5);
      ctx.stroke();
      ctx.strokeStyle = "#8C7D6E";
      ctx.lineWidth = 14;
      ctx.stroke();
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
  dawnSky.addColorStop(0, "#1C3554");
  dawnSky.addColorStop(0.45, "#B06D32");
  dawnSky.addColorStop(0.82, "#F6CA70");
  dawnSky.addColorStop(1, "#FFF7D4");
  ctx.fillStyle = dawnSky;
  ctx.fillRect(cx - doorHalfW - 20, floorY - doorH - 20, doorHalfW * 2 + 40, doorH + 40);

  // Rising sunrise disc
  const sunY = lerp(floorY - 40, floorY - 190, openU);
  const sGlow = ctx.createRadialGradient(cx, sunY, 16, cx, sunY, 240);
  sGlow.addColorStop(0, "#FFFFFF");
  sGlow.addColorStop(0.32, "rgba(255, 232, 162, 0.85)");
  sGlow.addColorStop(1, "rgba(255, 198, 92, 0)");
  ctx.fillStyle = sGlow;
  ctx.beginPath();
  ctx.arc(cx, sunY, 240, 0, Math.PI * 2);
  ctx.fill();

  // Serene distant layered emerald hills beyond doorway
  ctx.fillStyle = "#1F4F42";
  ctx.beginPath();
  ctx.moveTo(cx - 240, floorY);
  ctx.quadraticCurveTo(cx - 90, floorY - 110, cx + 20, floorY - 58);
  ctx.quadraticCurveTo(cx + 125, floorY - 125, cx + 240, floorY - 40);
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
    woodGrad.addColorStop(0, "#2E1C11");
    woodGrad.addColorStop(0.55, "#4E301D");
    woodGrad.addColorStop(1, "#70482A");
    ctx.fillStyle = woodGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.5;

    ctx.beginPath();
    ctx.moveTo(hingeX, floorY - doorH);
    ctx.lineTo(innerEdgeX, floorY - doorH + perspectiveDip);
    ctx.lineTo(innerEdgeX, floorY - perspectiveDip * 0.45);
    ctx.lineTo(hingeX, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass geometric door boss panels & circular brass pull ring
    if (leafProjW > 42) {
      ctx.strokeStyle = "#D4A346";
      ctx.lineWidth = 3;
      const midX = lerp(hingeX, innerEdgeX, 0.5);
      const insetW = leafProjW * 0.3;
      ctx.strokeRect(
        Math.min(midX - insetW, midX + insetW),
        floorY - 430 + perspectiveDip * 0.5,
        insetW * 2,
        150,
      );
      ctx.strokeRect(
        Math.min(midX - insetW, midX + insetW),
        floorY - 240 + perspectiveDip * 0.25,
        insetW * 2,
        165,
      );
      // Brass ring pull
      ctx.beginPath();
      ctx.ellipse(
        lerp(hingeX, innerEdgeX, 0.78),
        floorY - 265,
        Math.max(4, leafProjW * 0.08),
        14,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
  }

  ctx.restore(); // end arch clip
  tracePointedIslamicArch(ctx, cx, floorY, doorHalfW, doorH);
  ctx.strokeStyle = "#3E4A5C";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.restore();

  // 4. Receding vaulted corridor pointed stone arches framing depth!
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

    tracePointedIslamicArch(ctx, acx, floorY, a.hw, a.h);
    ctx.strokeStyle = `rgba(246, 200, 96, ${(0.12 + openU * 0.32 * (1 - i * 0.22)).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // 5. Polished dark marble corridor floor with EXPANDING GOLDEN LIGHT FAN!
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H + 120);
  floorGrad.addColorStop(0, "#1A2232");
  floorGrad.addColorStop(0.5, "#101622");
  floorGrad.addColorStop(1, "#070A10");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-180, floorY, W + 360, H - floorY + 200);

  // Perspective marble floor tiles
  ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
  ctx.lineWidth = 2;
  for (let gx = -4; gx <= 4; gx++) {
    ctx.beginPath();
    ctx.moveTo(cx + gx * 68, floorY);
    ctx.lineTo(cx + gx * 265, H + 120);
    ctx.stroke();
  }

  // Expanding trapezoid of radiant dawn light spilling across the marble floor
  const spillTopHalfW = lerp(34, doorHalfW - 8, openU);
  const spillBotHalfW = lerp(110, 520, openU);
  const floorLight = ctx.createLinearGradient(0, floorY, 0, H + 40);
  floorLight.addColorStop(0, `rgba(255, 238, 178, ${(0.36 + openU * 0.44 + voiceEnergy * 0.1).toFixed(3)})`);
  floorLight.addColorStop(0.5, `rgba(246, 198, 88, ${(0.14 + openU * 0.24).toFixed(3)})`);
  floorLight.addColorStop(1, "rgba(246, 180, 68, 0)");
  ctx.fillStyle = floorLight;
  ctx.beginPath();
  ctx.moveTo(cx - spillTopHalfW, floorY);
  ctx.lineTo(cx + spillTopHalfW, floorY);
  ctx.lineTo(cx + spillBotHalfW, H + 60);
  ctx.lineTo(cx - spillBotHalfW, H + 60);
  ctx.closePath();
  ctx.fill();

  // Feathered radial volumetric dawn glow streaming softly through the opening gap (zero flat top edge!)
  const rayAlpha = 0.14 + openU * 0.22 + voiceEnergy * 0.08;
  const rayGrad = ctx.createLinearGradient(cx, floorY - 520, cx, floorY + 340);
  rayGrad.addColorStop(0, "rgba(255, 238, 182, 0)");
  rayGrad.addColorStop(0.32, `rgba(255, 238, 182, ${rayAlpha.toFixed(3)})`);
  rayGrad.addColorStop(0.72, `rgba(255, 218, 130, ${(rayAlpha * 0.52).toFixed(3)})`);
  rayGrad.addColorStop(1, "rgba(255, 210, 110, 0)");
  ctx.fillStyle = rayGrad;
  ctx.beginPath();
  ctx.moveTo(cx - spillTopHalfW * 0.85, floorY - 520);
  ctx.lineTo(cx + spillTopHalfW * 0.85, floorY - 520);
  ctx.lineTo(cx + spillBotHalfW * 0.9, floorY + 340);
  ctx.lineTo(cx - spillBotHalfW * 0.9, floorY + 340);
  ctx.closePath();
  ctx.fill();

  // Two gently swaying architectural mosque lanterns anchored seamlessly to the vaulted arch ribs (clear of top captions!)
  drawHangingMosqueLantern(ctx, 218 + cam.parallaxNormX * 32, 540, 115, 0.85, tSec, 0.3, voiceEnergy);
  drawHangingMosqueLantern(ctx, 862 + cam.parallaxNormX * 32, 540, 115, 0.85, tSec, 2.1, voiceEnergy);
  helpers.drawGlowMotesLayer(ctx, tSec, 0.45 + openU * 0.4, true, cam.parallaxNormX * 28);
}

// ============================================================================
// WORLD 14: SABR_FOUNTAIN_RIPPLES_NIGHT (Real 60fps droplets, ripples & mosque lantern!)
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
  bg.addColorStop(1, "#13293A");
  ctx.fillStyle = bg;
  ctx.fillRect(-180, -180, W + 360, waterHorizonY + 220);

  helpers.drawStarfield(ctx, tSec, 720, 0.65, cam.parallaxNormX * 14);

  // Subtle shadowed courtyard stone arcade behind basin
  ctx.save();
  ctx.translate(cam.parallaxNormX * 20, 0);
  for (let i = -1; i <= 3; i++) {
    const ax = 180 + i * 240;
    tracePointedIslamicArch(ctx, ax, waterHorizonY, 102, 410);
    ctx.fillStyle = "#09111E";
    ctx.fill();
    ctx.strokeStyle = "#1E3044";
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  // Overhead sculpted courtyard stone arch framing the lantern mount cleanly below the caption zone
  ctx.strokeStyle = "#1B2A3E";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(140, 740);
  ctx.quadraticCurveTo(cx, 560, 940, 740);
  ctx.stroke();
  ctx.restore();

  // 2. Carved basalt octagonal water basin rim & shimmering deep-teal reflection pool
  const poolGrad = ctx.createLinearGradient(0, waterHorizonY, 0, H + 120);
  poolGrad.addColorStop(0, "#0E2D3B");
  poolGrad.addColorStop(0.35, "#0A212E");
  poolGrad.addColorStop(0.75, "#071722");
  poolGrad.addColorStop(1, "#040C14");
  ctx.fillStyle = poolGrad;
  ctx.fillRect(-180, waterHorizonY, W + 360, H - waterHorizonY + 200);

  // Carved stone basin coping edges framing left/right foreground
  ctx.fillStyle = "#1A2533";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-180, waterHorizonY);
  ctx.lineTo(W + 180, waterHorizonY);
  ctx.lineTo(W + 180, waterHorizonY + 34);
  ctx.lineTo(-180, waterHorizonY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. HANGING GEOMETRIC PIERCED-BRASS MOSQUE LANTERN MOUNTED TO THE OVERHEAD ARCH (Zero Aladdin lamp, clear of captions!)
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

  // Shimmering broken water reflection of the lantern & crescent moon on the pool surface!
  const poolCenterY = 1455;
  ctx.save();
  for (let s = 0; s < 16; s++) {
    const sy = waterHorizonY + 65 + s * 36;
    const wave = Math.sin(tSec * 3.4 - s * 0.65) * (18 + s * 2.2);
    const halfW = Math.max(22, 130 - Math.abs(s - 6) * 14);
    const alpha = Math.max(0.05, 0.34 - Math.abs(s - 6) * 0.035) * (0.85 + voiceEnergy * 0.3);
    ctx.fillStyle = `rgba(255, 208, 104, ${alpha.toFixed(3)})`;
    helpers.traceRoundedRect(ctx, lantern.bulbX + wave - halfW, sy, halfW * 2, 11, 5);
    ctx.fill();
  }
  ctx.restore();

  // 4. LIVE 60FPS FALLING WATER DROPLETS & CONCENTRIC EXPANDING RIPPLE RINGS!
  const dropPeriod = 1.65;
  const dropPhase = (tSec % dropPeriod) / dropPeriod;

  // Falling gleaming droplet before impact (0.00..0.28)
  if (dropPhase < 0.28) {
    const fallU = dropPhase / 0.28;
    const dy = lerp(waterHorizonY - 210, poolCenterY, fallU * fallU);
    ctx.fillStyle = "#DFF7FF";
    ctx.beginPath();
    ctx.moveTo(cx, dy - 16);
    ctx.quadraticCurveTo(cx + 9, dy + 4, cx, dy + 11);
    ctx.quadraticCurveTo(cx - 9, dy + 4, cx, dy - 16);
    ctx.fill();
  }

  // 5 overlapping concentric ripples continuously expanding across the pool surface!
  for (let r = 0; r < 5; r++) {
    const rawCycles = (tSec - 0.28 * dropPeriod) / dropPeriod - r * 0.2;
    const age = ((rawCycles % 1) + 1) % 1;
    const u = age;
    const rx = 28 + easeOutCubic(u) * 440;
    const ry = rx * 0.31;
    const alpha = Math.pow(1 - u, 1.45) * (0.68 + voiceEnergy * 0.2);

    ctx.save();
    ctx.strokeStyle =
      r % 2 === 0
        ? `rgba(248, 214, 128, ${alpha.toFixed(3)})`
        : `rgba(148, 224, 240, ${(alpha * 0.82).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, (1 - u) * 5.5);
    ctx.beginPath();
    ctx.ellipse(cx, poolCenterY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Soft crown splash sparkle right on droplet impact
  if (dropPhase >= 0.28 && dropPhase < 0.44) {
    const spU = (dropPhase - 0.28) / 0.16;
    const spAlpha = 1 - spU;
    for (let k = -2; k <= 2; k++) {
      const sx = cx + k * (14 + spU * 28);
      const sy = poolCenterY - Math.sin(spU * Math.PI) * (28 - Math.abs(k) * 5);
      ctx.fillStyle = `rgba(255, 244, 206, ${spAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 * (1 - spU * 0.5), 0, Math.PI * 2);
      ctx.fill();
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

  // Animated valley mist ribbon drifting smoothly across the gorge
  const mistDrift = Math.sin(tSec * 0.55) * 65;
  const valleyMist = ctx.createLinearGradient(0, 1360, 0, 1620);
  valleyMist.addColorStop(0, "rgba(255, 212, 138, 0.14)");
  valleyMist.addColorStop(0.5, "rgba(180, 206, 224, 0.12)");
  valleyMist.addColorStop(1, "rgba(18, 28, 42, 0)");
  ctx.fillStyle = valleyMist;
  ctx.fillRect(-180 + mistDrift, 1360, W + 360, 260);

  // 3. Foreground rocky cliff promontory on left
  ctx.save();
  ctx.translate(cam.parallaxNormX * 42, 0);
  const cliffGrad = ctx.createLinearGradient(0, 1360, 420, H + 100);
  cliffGrad.addColorStop(0, "#2B3442");
  cliffGrad.addColorStop(0.45, "#19202B");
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

  // Warm dawn rim light catching the right cliff stone ridge
  ctx.strokeStyle = "rgba(248, 202, 106, 0.45)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(140, 1390);
  ctx.lineTo(410, 1437);
  ctx.lineTo(536, 1525);
  ctx.stroke();

  // 4. ANCIENT GNARLED OLIVE TREE WITH REAL 60FPS AERODYNAMIC WIND SWAY & SCALLOPED FOLIAGE!
  const trunkBaseX = 240;
  const trunkBaseY = 1418;
  const trunkSway = wind * 16;

  // Twisted trunk & rooted grip on cliff stone
  ctx.fillStyle = "#261B15";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(trunkBaseX - 88, trunkBaseY + 24);
  ctx.quadraticCurveTo(trunkBaseX - 38, trunkBaseY - 68, trunkBaseX - 32 + trunkSway * 0.25, 1140);
  ctx.quadraticCurveTo(trunkBaseX - 10 + trunkSway * 0.55, 995, trunkBaseX + 95 + trunkSway, 885);
  ctx.lineTo(trunkBaseX + 132 + trunkSway, 905);
  ctx.quadraticCurveTo(trunkBaseX + 42 + trunkSway * 0.5, 1045, trunkBaseX + 54 + trunkSway * 0.25, 1175);
  ctx.quadraticCurveTo(trunkBaseX + 68, trunkBaseY - 45, trunkBaseX + 115, trunkBaseY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Organic scalloped foliage canopy clusters flexing in wind waves (NOT plain ovals!)
  const drawBranchCluster = (
    bx: number,
    by: number,
    rx: number,
    ry: number,
    phase: number,
    rimGold: boolean,
  ) => {
    const sx = Math.sin(tSec * 2.4 + phase) * 14 + wind * 18;
    const sy = Math.cos(tSec * 1.9 + phase) * 6;
    ctx.save();
    ctx.translate(bx + sx, by + sy);
    ctx.rotate(sx * 0.0045);

    const cGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
    cGrad.addColorStop(0, "#153326");
    cGrad.addColorStop(0.62, "#224E38");
    cGrad.addColorStop(1, rimGold ? "#6A8247" : "#153024");
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.5;

    // 9-lobe organic scalloped botanical silhouette
    const lobes = 9;
    ctx.beginPath();
    for (let k = 0; k < lobes; k++) {
      const a0 = (k / lobes) * Math.PI * 2;
      const a1 = ((k + 1) / lobes) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      const p0x = Math.cos(a0) * rx * 0.86;
      const p0y = Math.sin(a0) * ry * 0.86;
      const p1x = Math.cos(a1) * rx * 0.86;
      const p1y = Math.sin(a1) * ry * 0.86;
      const puff = 1.14 + (k % 2) * 0.08;
      const cxL = Math.cos(aMid) * rx * puff;
      const cyL = Math.sin(aMid) * ry * puff;
      if (k === 0) ctx.moveTo(p0x, p0y);
      ctx.quadraticCurveTo(cxL, cyL, p1x, p1y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm golden Fajr sunlight catching the windward scalloped rim
    if (rimGold) {
      ctx.strokeStyle = `rgba(248, 212, 116, ${(0.34 + dawnU * 0.38).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.88, ry * 0.88, 0, -0.68, 0.72);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawBranchCluster(145, 975, 165, 86, 0.2, false);
  drawBranchCluster(330, 885, 195, 98, 1.1, true);
  drawBranchCluster(495, 965, 152, 74, 2.0, true);
  drawBranchCluster(240, 810, 175, 82, 2.9, true);
  drawBranchCluster(430, 825, 145, 68, 3.8, true);
  ctx.restore();

  // 5. LIVE 60FPS DETACHING OLIVE LEAVES TUMBLING ACROSS THE DAWN GORGE!
  const leafColors = ["#E6B84C", "#4E9A68", "#D48C3B"] as const;
  for (let i = 0; i < OLIVE_LEAVES.length; i++) {
    const lf = OLIVE_LEAVES[i];
    const age = (tSec + lf.phase) % 4.6;
    const x = lf.bx + age * lf.speedX * 1.05 + Math.sin(tSec * 2.15 + lf.phase) * 10;
    if (x > W + 120) continue;
    const y = lf.by + age * lf.speedY + Math.sin(age * 3.8 + lf.phase) * 34;
    const rot = age * lf.spin;
    const alpha = clamp01(age * 2.5) * clamp01((W + 100 - x) / 160);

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
