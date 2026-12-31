/**
 * CINEMA ATMOSPHERE FX — Deterministic 60fps 2D Lighting LUTs, Framing Grammar,
 * 35mm Foreground Depth Parallax, and Signature Cinema Transitions.
 *
 * Shared between Sabr 2D (Dawah) and Nur Pazar 2D (Commerce).
 * 100% deterministic (zero Math.random()), 100% Salafi Halal (zero faces, zero animals/birds).
 */

import {
  LIGHTING_MOOD_GRADES,
  type CinemaFramingGrammarId,
  type CinemaTransitionId,
  type ForegroundDepthLayerId,
  type LightingMoodId,
} from "./creative-genome-ledger";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** C2 quintic smootherstep (f'=f''=0 at 0 & 1; smooth inflection at 0.5) */
function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
}

/** C3 septic smootherstep (f'=f''=f'''=0 at 0 & 1) for dramatic whip/portal transitions */
function easeInOutQuart(t: number): number {
  const u = clamp01(t);
  return u * u * u * u * (35 - 84 * u + 70 * u * u - 20 * u * u * u);
}

/** C∞ smooth bell envelope (0 and zero slope at t=0 and t=1, peak 1 at t=0.5) */
function smoothBell(t: number): number {
  const s = Math.sin(clamp01(t) * Math.PI);
  return s * s;
}

function seeded01(seed: number, idx: number): number {
  let x = (seed ^ Math.imul(idx + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. DYNAMIC LIGHTING MOOD & ATMOSPHERIC LUT GRADING
// ─────────────────────────────────────────────────────────────────────────────

export function applyLightingMoodGrade(
  ctx: any,
  W: number,
  H: number,
  moodId: LightingMoodId | undefined,
  tSec: number,
  architectureSeed = 1,
): void {
  if (!moodId) return;
  const grade = LIGHTING_MOOD_GRADES[moodId];
  if (!grade) return;

  ctx.save();
  try {
    // 1) Sky-to-horizon atmospheric tint wash
    ctx.globalCompositeOperation = grade.overlayBlend;
    ctx.globalAlpha = grade.overlayAlpha;
    const skyWash = ctx.createLinearGradient(0, 0, 0, H);
    skyWash.addColorStop(0, grade.skyTopTint);
    skyWash.addColorStop(0.58, grade.skyBottomTint);
    skyWash.addColorStop(1, grade.shadowTint);
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, W, H);

    // 2) Directional volumetric light shafts & ambient glow (rotates gently by architectureSeed & time)
    ctx.globalCompositeOperation = "screen";
    const shaftPhase = Math.sin(tSec * 0.45 + (architectureSeed % 17)) * 0.04;
    const angle = grade.sunAngleRad + shaftPhase;
    const anchorX = W * (0.5 + Math.sin(angle) * 0.42);
    const anchorY = H * 0.08;
    const beamGrad = ctx.createRadialGradient(anchorX, anchorY, 20, anchorX, anchorY, H * 0.85);
    beamGrad.addColorStop(0, grade.accentGlow);
    beamGrad.addColorStop(0.35, grade.fogColor);
    beamGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, W, H);

    // Three feathered directional volumetric god-ray shafts (7-band Gaussian off-top light origin)
    const rayOriginY = -120;
    const rayDirX = Math.sin(angle) * -0.45;
    const moodRayBands = 7;
    for (let r = -1; r <= 1; r++) {
      const raySpread = r * 0.26 + Math.sin(tSec * 0.55 + r * 1.9 + architectureSeed) * 0.03;
      const targetX = anchorX + (rayDirX + raySpread) * H * 0.88;
      const targetY = H * 0.84;
      const baseHalfTop = 22 + (r === 0 ? 12 : 0);
      const baseHalfBot = 175 + (r === 0 ? 55 : 0);
      const rayPulse = 0.072 + 0.024 * Math.sin(tSec * 0.9 + r * 2.1);
      const rayG = ctx.createLinearGradient(anchorX, rayOriginY, targetX, targetY);
      rayG.addColorStop(0, "rgba(0,0,0,0)");
      rayG.addColorStop(0.16, grade.accentGlow);
      rayG.addColorStop(0.62, grade.fogColor);
      rayG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rayG;
      for (let bi = 0; bi < moodRayBands; bi++) {
        const frac = bi / (moodRayBands - 1);
        const wScale = 1.68 - frac * 1.42; // wide outer atmospheric skirt -> soft core
        const halfTop = baseHalfTop * wScale;
        const halfBot = baseHalfBot * wScale;
        const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
        ctx.globalAlpha = (rayPulse / 3.4) * (0.28 + 0.88 * gauss);
        ctx.beginPath();
        ctx.moveTo(anchorX - halfTop, rayOriginY);
        ctx.lineTo(anchorX + halfTop, rayOriginY);
        ctx.lineTo(targetX + halfBot, targetY);
        ctx.lineTo(targetX - halfBot, targetY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 3) Soft elliptical horizon atmospheric mist (never cuts a hard uniform stripe across foreground props!)
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 0.52;
    const fogY = H * (0.61 + (seeded01(architectureSeed, 3) - 0.5) * 0.05);
    ctx.save();
    ctx.translate(W * 0.5, fogY);
    ctx.scale(1.0, 0.24);
    const fogR = W * 0.78;
    const fogGrad = ctx.createRadialGradient(0, 0, fogR * 0.1, 0, 0, fogR);
    fogGrad.addColorStop(0, grade.fogColor);
    fogGrad.addColorStop(0.6, grade.fogColor);
    fogGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fogGrad;
    ctx.beginPath();
    ctx.arc(0, 0, fogR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } finally {
    ctx.restore();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. CINEMA FRAMING GRAMMAR (SAFE-ZONE RESPECTING COMPOSITION OFFSETS)
// ─────────────────────────────────────────────────────────────────────────────

export interface FramingTransform {
  offsetX: number;
  offsetY: number;
  scaleMul: number;
  tiltRad: number;
  vignetteFrame: boolean;
}

export function computeFramingGrammarTransform(
  framing: CinemaFramingGrammarId | undefined,
  W: number,
  H: number,
  progress01: number,
): FramingTransform {
  const p = clamp01(progress01);
  const e = easeInOutCubic(p); // C2 quintic smootherstep (zero start/end velocity AND acceleration jerk)
  let raw: FramingTransform;
  switch (framing) {
    case "rule_of_thirds_left":
      raw = {
        offsetX: -W * 0.052 + e * 22,
        offsetY: -H * 0.01,
        scaleMul: 1.12,
        tiltRad: 0,
        vignetteFrame: false,
      };
      break;
    case "rule_of_thirds_right":
      raw = {
        offsetX: W * 0.048 - e * 20, // stays clear of TikTok right rail (x > 950)
        offsetY: -H * 0.01,
        scaleMul: 1.11,
        tiltRad: 0,
        vignetteFrame: false,
      };
      break;
    case "extreme_low_heroic":
      raw = {
        offsetX: 0,
        offsetY: -H * 0.042 + e * 24,
        scaleMul: 1.12,
        tiltRad: -0.008 * (1 - e),
        vignetteFrame: false,
      };
      break;
    case "high_angle_isolation":
      raw = {
        offsetX: (e - 0.5) * 22,
        offsetY: H * 0.032,
        scaleMul: 1.09,
        tiltRad: 0.007 * e,
        vignetteFrame: false,
      };
      break;
    case "over_shoulder_horizon":
      raw = {
        offsetX: -W * 0.038 + e * 28,
        offsetY: -H * 0.018,
        scaleMul: 1.10,
        tiltRad: 0,
        vignetteFrame: false,
      };
      break;
    case "macro_object_foreground":
      raw = {
        offsetX: 0,
        offsetY: H * 0.015,
        scaleMul: 1.14 + e * 0.04,
        tiltRad: 0,
        vignetteFrame: false,
      };
      break;
    case "architectural_frame_within_frame":
      raw = {
        offsetX: (e - 0.5) * 16,
        offsetY: 0,
        scaleMul: 1.06,
        tiltRad: 0,
        vignetteFrame: true,
      };
      break;
    case "split_diopter_contrast":
      raw = {
        offsetX: -W * 0.034 + e * 24,
        offsetY: 0,
        scaleMul: 1.09,
        tiltRad: 0.005 * smoothBell(e),
        vignetteFrame: false,
      };
      break;
    default:
      return { offsetX: 0, offsetY: 0, scaleMul: 1.0, tiltRad: 0, vignetteFrame: false };
  }

  // Exact overscan-safe scale floor so translated/tilted framing NEVER exposes black edge bars
  const absCos = Math.abs(Math.cos(raw.tiltRad));
  const absSin = Math.abs(Math.sin(raw.tiltRad));
  const reqHalfW = W * 0.5 * absCos + H * 0.5 * absSin + Math.abs(raw.offsetX) * absCos + Math.abs(raw.offsetY) * absSin;
  const reqHalfH = W * 0.5 * absSin + H * 0.5 * absCos + Math.abs(raw.offsetX) * absSin + Math.abs(raw.offsetY) * absCos;
  const minSafeScale = Math.max(reqHalfW / (W * 0.5), reqHalfH / (H * 0.5)) + 0.004;
  return {
    ...raw,
    scaleMul: Math.max(raw.scaleMul, minSafeScale),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. 35MM FOREGROUND DEPTH PARALLAX LAYERS (100% HALAL — ZERO ANIMALS/FACES)
// ─────────────────────────────────────────────────────────────────────────────

export function drawForegroundDepthLayer(
  ctx: any,
  W: number,
  H: number,
  layerId: ForegroundDepthLayerId | undefined,
  tSec: number,
  seed = 1,
  moodId?: LightingMoodId,
): void {
  if (!layerId || layerId === "none") return;
  const grade = moodId ? LIGHTING_MOOD_GRADES[moodId] : null;
  const accent = grade?.accentGlow || "#F3D179";
  const darkTint = grade?.shadowTint || "#0B0E16";

  ctx.save();
  try {
    if (layerId === "olive_branch_bokeh") {
      // Soft 35mm shallow-DOF swaying olive branch silhouette in upper-left corner (multi-pass bokeh halo + warm rim!)
      const sway = Math.sin(tSec * 1.15 + seed) * 10 + Math.sin(tSec * 2.3 + seed * 1.6) * 2.2;
      const drawBranch = (wScale: number, alpha: number, color: string, offY = 0) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 7 * wScale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-20, H * 0.22 + offY);
        ctx.quadraticCurveTo(110 + sway, H * 0.25 + offY, 225 + sway * 1.4, H * 0.30 + offY);
        ctx.stroke();

        for (let i = 0; i < 7; i++) {
          const frac = (i + 1) / 8;
          const lx = -10 + frac * (220 + sway * 1.3);
          const ly = H * 0.22 + offY + frac * H * 0.075 + Math.sin(i * 1.7) * 6;
          const ang = (i % 2 === 0 ? -0.55 : 0.65) + sway * 0.006 + Math.sin(tSec * 2.6 + i * 1.3) * 0.04;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(18, 0, 24 * wScale, 9.5 * wScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      };
      // Outer defocused bokeh penumbra -> mid-soft core -> subtle warm edge catchlight
      drawBranch(1.75, 0.10, darkTint);
      drawBranch(1.32, 0.18, darkTint);
      drawBranch(1.0, 0.30, darkTint);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBranch(0.95, 0.12, accent, -2.5);
      ctx.restore();
    } else if (layerId === "stone_arch_edge") {
      // Smooth 6-pass shallow-DOF foreground arch pillar framing left & top edges (zero hard vertical seam!)
      for (let pi = 0; pi < 6; pi++) {
        const f = pi / 5;
        const pad = (1 - f) * 52;
        ctx.globalAlpha = 0.045 + f * 0.065;
        ctx.fillStyle = darkTint;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H * 0.06 + pad);
        ctx.quadraticCurveTo(W * 0.5, H * 0.015 + pad, 42 + pad, H * 0.22);
        ctx.lineTo(28 + pad, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fill();
      }
    } else if (layerId === "rain_drops_glass") {
      // Soft translucent raindrops sliding slowly down foreground lens glass (overscan + smooth edge fade)
      const spanY = H + 100;
      for (let i = 0; i < 18; i++) {
        const rx = seeded01(seed, i * 3 + 1) * W;
        const speed = 28 + seeded01(seed, i * 3 + 2) * 55;
        const uy = (((seeded01(seed, i * 3 + 3) + (tSec * speed) / spanY) % 1) + 1) % 1;
        const ry = uy * spanY - 50;
        const edgeA = 0.34 * Math.sin(uy * Math.PI);
        if (edgeA < 0.005) continue;
        const rad = 5 + seeded01(seed, i * 5 + 7) * 9;
        const grad = ctx.createRadialGradient(rx - rad * 0.3, ry - rad * 0.3, 1, rx, ry, rad * 1.4);
        grad.addColorStop(0, "rgba(255,255,255,0.75)");
        grad.addColorStop(0.6, "rgba(180,210,240,0.22)");
        grad.addColorStop(1, "rgba(180,210,240,0)");
        ctx.globalAlpha = edgeA;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rad * 0.85, rad * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (layerId === "drifting_leaves_depth") {
      // Out-of-focus warm drifting botanical leaves crossing foreground parallax plane (overscan + smooth fade)
      const spanX = W + 240;
      for (let i = 0; i < 9; i++) {
        const speed = 75 + seeded01(seed, i * 4 + 1) * 90;
        const ux = (((seeded01(seed, i * 4 + 2) + (tSec * speed) / spanX) % 1) + 1) % 1;
        const x = ux * spanX - 120;
        const baseY = H * (0.15 + seeded01(seed, i * 4 + 3) * 0.72);
        const y = baseY + Math.sin(tSec * 1.7 + i * 2.1) * 34;
        const rot = tSec * 0.9 + i * 1.3 + Math.sin(tSec * 2.4 + i) * 0.25;
        const leafAlpha = (0.24 + seeded01(seed, i * 4 + 4) * 0.16) * Math.sin(ux * Math.PI);
        if (leafAlpha < 0.005) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = leafAlpha;
        ctx.fillStyle = i % 2 === 0 ? accent : darkTint;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (layerId === "sun_dust_bokeh") {
      // Soft 35mm golden bokeh orbs floating lazily in foreground (overscan > 2*maxR + sine fade = 0% edge pop!)
      ctx.globalCompositeOperation = "screen";
      const spanY = H + 160;
      for (let i = 0; i < 14; i++) {
        const bx = seeded01(seed, i * 7 + 1) * W + Math.sin(tSec * 0.5 + i) * 26;
        const uy =
          (((seeded01(seed, i * 7 + 2) - (tSec * (14 + (i % 4) * 7)) / spanY) % 1) + 1) % 1;
        const by = uy * spanY - 80;
        const r = 14 + seeded01(seed, i * 7 + 3) * 34;
        const bokehA = (0.22 + 0.12 * Math.sin(tSec * 1.4 + i * 1.9)) * Math.sin(uy * Math.PI);
        if (bokehA < 0.004) continue;
        const grad = ctx.createRadialGradient(bx, by, 1, bx, by, r);
        grad.addColorStop(0, accent);
        grad.addColorStop(0.55, "rgba(255, 232, 178, 0.18)");
        grad.addColorStop(1, "rgba(255, 232, 178, 0)");
        ctx.globalAlpha = bokehA;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (layerId === "cafe_cup_foreground") {
      // Warm blurred coffee cup & continuously rising C∞ faded steam wisps at bottom-left edge
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = "#2A1C15";
      ctx.beginPath();
      ctx.roundRect(-24, H * 0.78, 175, 210, 28);
      ctx.fill();
      ctx.lineCap = "round";
      for (let s = 0; s < 4; s++) {
        const su = (((tSec * 0.28 + s * 0.25 + seeded01(seed, s + 40)) % 1) + 1) % 1;
        const sEnv = Math.sin(su * Math.PI);
        const wispA = sEnv * sEnv * 0.28;
        if (wispA < 0.004) continue;
        const sx = 28 + (s % 3) * 36;
        const riseY = H * 0.77 - su * 230;
        const wave = Math.sin(tSec * 1.8 + s * 1.7 + su * 4.2) * (14 + su * 12);
        ctx.strokeStyle = `rgba(255, 245, 232, ${wispA.toFixed(3)})`;
        ctx.lineWidth = 7 + su * 9;
        ctx.beginPath();
        ctx.moveTo(sx, riseY + 65);
        ctx.quadraticCurveTo(sx + wave, riseY + 25, sx - wave * 0.55, riseY - 25);
        ctx.stroke();
      }
    } else if (layerId === "doorway_frame_edge") {
      // Soft 35mm shallow-DOF foreground doorway frame edge (zero harsh hard-edge vertical seam!)
      const leftGrad = ctx.createLinearGradient(0, 0, 108, 0);
      leftGrad.addColorStop(0, darkTint);
      leftGrad.addColorStop(0.32, darkTint);
      leftGrad.addColorStop(0.7, "rgba(6, 10, 18, 0.14)");
      leftGrad.addColorStop(1, "rgba(6, 10, 18, 0)");
      ctx.globalAlpha = 0.48;
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, 108, H);

      const topGrad = ctx.createLinearGradient(0, 0, 0, 74);
      topGrad.addColorStop(0, darkTint);
      topGrad.addColorStop(0.42, "rgba(6, 10, 18, 0.18)");
      topGrad.addColorStop(1, "rgba(6, 10, 18, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, W, 74);
    } else if (layerId === "car_window_frame") {
      // Multi-pass defocused car A-pillar silhouette on left edge for roadtrip/commute shots
      for (const pass of [
        { pad: 22, a: 0.10 },
        { pad: 10, a: 0.18 },
        { pad: 0, a: 0.34 },
      ]) {
        ctx.globalAlpha = pass.a;
        ctx.fillStyle = "#121722";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(132 + pass.pad, 0);
        ctx.lineTo(52 + pass.pad, H * 0.62);
        ctx.lineTo(0, H * 0.62 + pass.pad * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    } else if (layerId === "mashrabiya_corner_shadow") {
      // Out-of-focus carved wooden mashrabiya geometric lattice corner vignette (2-pass DOF softness)
      const drift = Math.sin(tSec * 0.85 + seed) * 8;
      ctx.strokeStyle = darkTint;
      ctx.lineCap = "round";
      for (const pass of [
        { lw: 20, a: 0.14 },
        { lw: 10, a: 0.30 },
      ]) {
        ctx.globalAlpha = pass.a;
        ctx.lineWidth = pass.lw;
        for (let i = 0; i < 4; i++) {
          const span = 75 + i * 48 + drift;
          ctx.beginPath();
          ctx.moveTo(0, span);
          ctx.lineTo(span, 0);
          ctx.stroke();
        }
      }
    } else if (layerId === "hanging_lantern_chain_edge") {
      // Foreground wrought-iron lantern chain on true pendulum arc + soft warm rim bokeh (x < 95)
      const chainLen = H * 0.24;
      const theta = Math.sin(tSec * 1.3 + seed) * 0.024 + Math.sin(tSec * 2.6 + seed * 1.5) * 0.004;
      const tipX = 58 + Math.sin(theta) * chainLen;
      const tipY = Math.cos(theta) * chainLen;
      ctx.globalAlpha = 0.48;
      ctx.strokeStyle = darkTint;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(58, 0);
      ctx.quadraticCurveTo(58 + (tipX - 58) * 0.45, tipY * 0.52, tipX, tipY);
      ctx.stroke();

      const rimY = tipY + H * 0.02;
      const rimG = ctx.createRadialGradient(tipX, rimY, 4, tipX, rimY, 72);
      rimG.addColorStop(0, accent);
      rimG.addColorStop(1, "rgba(255, 224, 150, 0)");
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.32 + Math.sin(tSec * 2.9 + seed) * 0.03;
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.arc(tipX, rimY, 72, 0, Math.PI * 2);
      ctx.fill();
    } else if (layerId === "glass_reflection_shimmer") {
      // C∞ smoothBell diagonal glass reflection sheen gliding cleanly across full frame (0% pop!)
      const glideU = (((tSec * 0.085 + seeded01(seed, 91)) % 1) + 1) % 1;
      const glide = -140 + glideU * (W + 360);
      const shimmerAlpha = smoothBell(glideU) * 0.15;
      if (shimmerAlpha > 0.003) {
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = shimmerAlpha;
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.moveTo(glide, 0);
        ctx.lineTo(glide + 74, 0);
        ctx.lineTo(glide - 140, H * 0.68);
        ctx.lineTo(glide - 214, H * 0.68);
        ctx.closePath();
        ctx.fill();
      }
    } else if (layerId === "potted_foliage_edge") {
      // Soft 35mm out-of-focus indoor botanical leaf fronds swaying gently at bottom-left corner
      const sway = Math.sin(tSec * 1.4 + seed) * 12;
      for (const pass of [
        { s: 1.42, a: 0.12 },
        { s: 1.0, a: 0.28 },
      ]) {
        ctx.globalAlpha = pass.a;
        ctx.fillStyle = darkTint;
        for (let f = 0; f < 4; f++) {
          ctx.save();
          ctx.translate(-10 + f * 26, H * 0.88 + f * 18);
          ctx.rotate(-0.45 + f * 0.2 + sway * 0.008);
          ctx.beginPath();
          ctx.ellipse(58, 0, 74 * pass.s, 18 * pass.s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (layerId === "cedar_arch_silhouette_edge") {
      ctx.globalAlpha = 0.44;
      ctx.fillStyle = darkTint;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        if (side === -1) {
          ctx.moveTo(0, 0); ctx.lineTo(155, 0); ctx.quadraticCurveTo(52, 85, 34, 340); ctx.lineTo(0, 340);
        } else {
          ctx.moveTo(W, 0); ctx.lineTo(W - 155, 0); ctx.quadraticCurveTo(W - 52, 85, W - 34, 340); ctx.lineTo(W, 340);
        }
        ctx.closePath(); ctx.fill();
      }
    } else if (layerId === "warm_window_mullion_glow") {
      ctx.globalAlpha = 0.3 + 0.08 * Math.sin(tSec * 1.4 + seed);
      const leftGlow = ctx.createLinearGradient(0, 0, 95, 0);
      leftGlow.addColorStop(0, accent); leftGlow.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = leftGlow; ctx.fillRect(0, 0, 95, H);
    } else if (layerId === "cedar_bough_corner_sway") {
      const sway = Math.sin(tSec * 1.25 + seed) * 10;
      for (const pass of [
        { s: 1.38, a: 0.11 },
        { s: 1.0, a: 0.26 },
      ]) {
        ctx.globalAlpha = pass.a;
        ctx.fillStyle = darkTint;
        for (let n = 0; n < 5; n++) {
          ctx.save();
          ctx.translate(W + 14 - n * 34, H * 0.90 + n * 16);
          ctx.rotate(-2.55 + n * 0.16 + sway * 0.006);
          ctx.beginPath();
          ctx.ellipse(54, 0, 68 * pass.s, 15 * pass.s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (layerId === "arch_colonnade_shadow_frame") {
      ctx.globalAlpha = 0.46;
      ctx.fillStyle = darkTint;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, H * 0.05);
      ctx.quadraticCurveTo(W * 0.28, H * 0.05, 64, H * 0.19);
      ctx.lineTo(48, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
    }
  } finally {
    ctx.restore();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. SIGNATURE EXTENDED CINEMA TRANSITIONS
// ─────────────────────────────────────────────────────────────────────────────

export function isExtendedCinemaTransition(t: CinemaTransitionId | undefined): boolean {
  return (
    t === "match_cut_circle" ||
    t === "arch_door_wipe" ||
    t === "light_flare_bloom" ||
    t === "shadow_curtain_sweep" ||
    t === "whip_vertical_rise" ||
    t === "ink_paper_dissolve" ||
    t === "split_shutter_open" ||
    t === "diagonal_light_slice" ||
    t === "zoom_portal_dive" ||
    t === "vertical_blinds_reveal" ||
    t === "radial_clock_sweep" ||
    t === "checker_mosaic_fade" ||
    t === "curtain_drop_reveal" ||
    t === "horizon_split_lift" ||
    t === "diamond_iris_open" ||
    t === "wave_ripple_wipe" ||
    t === "octagonal_star_iris" ||
    t === "double_arch_portal_open" ||
    t === "diagonal_prism_shutter" ||
    t === "sand_wind_drift_wipe" ||
    t === "pointed_mihrab_arch_iris" ||
    t === "hexagonal_girih_lattice_wipe" ||
    t === "twin_curtain_pillar_parting" ||
    t === "radial_sunbeam_fan_wipe" ||
    t === "crescent_horizon_eclipse_wipe" ||
    t === "andalusian_horseshoe_portal" ||
    t === "stepped_muqarnas_cascade" ||
    t === "prism_spectrum_shutter" ||
    t === "timurid_turquoise_ribbed_dome_iris" ||
    t === "zellij_eight_fold_rosette_bloom" ||
    t === "aqueduct_arcade_colonnade_sweep" ||
    t === "silk_scroll_parchment_unroll" ||
    t === "cordoba_double_voussoir_arch_reveal" ||
    t === "mizan_equilibrium_horizon_split" ||
    t === "ablaq_striped_stone_shutter_wipe" ||
    t === "geode_crystalline_star_burst_iris" ||
    t === "muqarnas_honeycomb_cascade_wipe" ||
    t === "hourglass_sand_curtain_dissolve" ||
    t === "cypress_arched_colonnade_part" ||
    t === "khatam_sixteen_star_bloom_iris" ||
    t === "noria_waterwheel_radial_sweep" ||
    t === "zellij_eight_star_tessellation_reveal" ||
    t === "calligraphy_qalam_diagonal_ribbon_wipe" ||
    t === "arched_stone_bridge_keystone_open" ||
    t === "bukhara_brick_chevron_wipe" ||
    t === "mashrabiya_diamond_lattice_reveal" ||
    t === "aqueduct_triple_arch_curtain" ||
    t === "compass_rose_radial_sweep" ||
    t === "muqarnas_pointed_portal_iris" ||
    t === "mashrabiya_hex_lattice_dissolve" ||
    t === "silk_loom_horizontal_weave_wipe" ||
    t === "astrolabe_meridian_ring_sweep" ||
    t === "qamariya_stained_fanlight_iris" ||
    t === "keystone_arch_interlock_wipe" ||
    t === "woven_loom_shuttle_weave_wipe" ||
    t === "clepsydra_ripple_concentric_reveal" ||
    t === "crescent_arch_eclipse_wipe" ||
    t === "zellige_petal_bloom_iris" ||
    t === "vertical_scroll_parchment_unroll" ||
    t === "prism_light_curtain_part" ||
    t === "rosette_twelve_star_bloom" ||
    t === "crescent_horizon_rise" ||
    t === "twin_scroll_unroll_wipe" ||
    t === "olive_oil_gold_wash" ||
    t === "lantern_radial_iris_bloom" ||
    t === "mihrab_triple_veil_part" ||
    t === "andalusian_star_filigree_iris" ||
    t === "celestial_crescent_veil_sweep" ||
    t === "courtyard_arch_column_part" ||
    t === "qandil_lantern_bloom_iris" ||
    t === "muqarnas_vault_curtain_reveal" ||
    t === "calligraphy_gold_ribbon_wipe" ||
    t === "mashrabiya_lattice_shutter_part" ||
    t === "mihrab_golden_arch_bloom" ||
    t === "astrolabe_ring_celestial_sweep" ||
    t === "mashrabiya_lattice_bloom" ||
    t === "mihrab_golden_curtain_part" ||
    t === "crescent_meridian_arc_sweep" ||
    t === "zellige_mosaic_diamond_iris" ||
    t === "minaret_vertical_dawn_part" ||
    t === "crescent_astrolabe_meridian_wipe" ||
    t === "muqarnas_dome_petal_iris" ||
    t === "qibla_arch_golden_curtain" ||
    t === "crescent_star_veil_dissolve" ||
    t === "lantern_halo_bloom_wipe" ||
    t === "saff_colonnade_light_curtain" ||
    t === "astrolabe_celestial_ring_iris" ||
    t === "kufic_ribbon_diagonal_veil" ||
    t === "zellige_mosaic_bloom_wipe" ||
    t === "crescent_eclipse_veil_dissolve" ||
    t === "minaret_vertical_dawn_curtain" ||
    t === "arabesque_rosette_petal_bloom" ||
    t === "sanctuary_twin_arch_slide" ||
    t === "qalam_golden_diagonal_veil" ||
    t === "mihrab_brass_filigree_iris" ||
    t === "pool_ripple_concentric_dissolve" ||
    t === "compass_arc_geometric_wipe" ||
    t === "muqarnas_starburst_aperture" ||
    t === "shadirvan_ripple_curtain_dissolve" ||
    t === "cedar_lattice_shutter_reveal" ||
    t === "zamzam_ripple_caustic_iris" ||
    t === "minbar_geometric_lattice_curtain" ||
    t === "mihrab_crescent_sweep_veil" ||
    t === "muqarnas_honeycomb_golden_bloom" ||
    t === "clepsydra_water_ripple_iris" ||
    t === "archway_lantern_curtain_reveal" ||
    t === "mashrabiya_sunbeam_prism_wipe" ||
    t === "sabil_water_veil_ripple_iris" ||
    t === "kufic_scroll_gold_unfurl_curtain" ||
    t === "andalusian_courtyard_arch_bloom" ||
    t === "qibla_meridian_radial_sweep" ||
    t === "velvet_sanctuary_drape_part" ||
    t === "mihrab_muqarnas_prism_curtain" ||
    t === "crescent_astrolabe_horizon_iris" ||
    t === "sanctuary_qandil_gold_veil" ||
    t === "qandil_star_aperture_bloom" ||
    t === "ibrik_water_arc_curtain" ||
    t === "muqarnas_tiered_arch_part" ||
    t === "zellige_octagram_petal_iris" ||
    t === "zamzam_arch_cascade_curtain" ||
    t === "candelabra_tri_arch_reveal" ||
    t === "astrolabe_celestial_ring_aperture" ||
    t === "damascene_muqarnas_cascade_wipe" ||
    t === "crescent_minaret_dawn_curtain" ||
    t === "astrolabe_compass_aperture_bloom" ||
    t === "brazier_hearth_lantern_veil" ||
    t === "pomegranate_arch_petal_part" ||
    t === "rosette_octagram_aperture_bloom" ||
    t === "ceramic_qandil_cobalt_veil" ||
    t === "citrus_grove_arch_curtain" ||
    t === "chandelier_halo_petal_iris" ||
    t === "sadaqah_grain_veil_cascade" ||
    t === "muqarnas_plumb_arch_curtain" ||
    t === "qandil_filigree_halo_iris" ||
    t === "kufic_scroll_ribbon_unfurl" ||
    t === "sabil_arch_crystal_veil" ||
    t === "cypress_arch_emerald_veil" ||
    t === "dallah_crescent_steam_iris" ||
    t === "mizan_twin_beam_parting" ||
    t === "olive_canopy_emerald_part" ||
    t === "mabkhara_amber_mist_iris" ||
    t === "azimuth_compass_gold_sweep" ||
    t === "mother_of_pearl_star_iris" ||
    t === "orange_blossom_ripple_veil" ||
    t === "mizan_arch_balance_curtain" ||
    t === "fanous_starlight_lattice_iris" ||
    t === "waqf_parchment_emerald_unfurl" ||
    t === "myrtle_courtyard_dew_veil" ||
    t === "turquoise_mosaic_rosette_iris" ||
    t === "thuluth_gilded_folio_unfurl" ||
    t === "sundial_meridian_sweep_veil" ||
    t === "amber_qandil_halo_curtain" ||
    t === "qibla_meridian_gold_parting" ||
    t === "sahn_rain_ripple_iris" ||
    t === "damascus_fanous_lattice_iris" ||
    t === "sundial_meridian_gold_wipe" ||
    t === "scriptorium_gold_leaf_curtain" ||
    t === "kufic_gold_leaf_shimmer_veil" ||
    t === "oasis_well_starlight_iris" ||
    t === "brazier_ember_arch_parting" ||
    t === "emerald_qandil_prism_iris" ||
    t === "cedar_rosette_filigree_parting" ||
    t === "wudu_crystal_ripple_curtain" ||
    t === "clepsydra_golden_sand_iris" ||
    t === "turquoise_fanous_octagram_veil" ||
    t === "hibiscus_arch_crimson_curtain" ||
    t === "shamsa_octagram_gold_iris" ||
    t === "mishkat_amber_arch_unfurl" ||
    t === "astrolabe_zenith_arc_veil" ||
    t === "orrery_celestial_meridian_iris" ||
    t === "sapphire_qandil_cobalt_veil" ||
    t === "mashrabiya_cedar_lattice_parting" ||
    t === "jade_mishkat_arch_iris" ||
    t === "amber_tasbih_meridian_veil" ||
    t === "lapis_muhaqqaq_folio_unfurl" ||
    t === "lapis_muqarnas_vault_iris" ||
    t === "samarkand_calligraphy_scroll_unfurl" ||
    t === "qayrawan_lantern_arch_curtain" ||
    t === "qibla_armillary_azimuth_iris" ||
    t === "emerald_fanous_sanctuary_veil" ||
    t === "iznik_octagram_tile_parting" ||
    t === "cordoba_sundial_gnomon_iris" ||
    t === "cedar_muqarnas_star_veil" ||
    t === "kufic_parchment_arch_unfurl" ||
    t === "bukhara_turquoise_dome_iris" ||
    t === "cordoba_amber_arch_curtain" ||
    t === "obsidian_kufic_brass_sweep" ||
    t === "cordoba_alabaster_arch_iris" ||
    t === "marquetry_cedar_star_veil" ||
    t === "saffron_quill_folio_sweep" ||
    t === "fez_zellige_octagram_iris" ||
    t === "qarawiyyin_arch_lattice_veil" ||
    t === "maghribi_gold_folio_unfurl" ||
    t === "alhambra_muqarnas_star_iris" ||
    t === "isfahan_turquoise_arch_veil" ||
    t === "andalusi_gold_folio_cascade" ||
    t === "fez_octagram_lattice_iris" ||
    t === "qayrawan_meridian_arc_veil" ||
    t === "maghribi_gilded_folio_sweep" ||
    t === "alhambra_cobalt_star_iris" ||
    t === "granada_cobalt_arch_veil" ||
    t === "andalusi_gilded_folio_unfurl" ||
    t === "samarkand_turquoise_sextant_iris" ||
    t === "cairo_mamluk_amber_arch_veil" ||
    t === "bukhara_gilded_shamsa_unfurl" ||
    t === "damascus_emerald_sundial_iris" ||
    t === "cordoba_voussoir_arch_veil" ||
    t === "umayyad_gilded_mosaic_unfurl" ||
    t === "maragheh_quadrant_azimuth_iris" ||
    t === "alquds_golden_arch_lantern_veil" ||
    t === "mosul_inlaid_octagram_unfurl" ||
    t === "toledo_astrolabe_rete_iris" ||
    t === "tlemcen_horseshoe_arch_veil" ||
    t === "shiraz_rose_gold_folio_unfurl" ||
    t === "palermo_astrolabe_celestial_iris" ||
    t === "sanaa_qamariya_stained_arch_veil" ||
    t === "timbuktu_sankore_parchment_unfurl" ||
    t === "fustat_astrolabe_azimuth_iris" ||
    t === "tlemcen_horseshoe_lantern_veil" ||
    t === "kashan_lusterware_star_unfurl" ||
    t === "merv_observatory_armillary_iris" ||
    t === "marrakech_koutoubia_zellij_veil" ||
    t === "sarajevo_sebilj_copper_unfurl" ||
    t === "merv_armillary_celestial_iris" ||
    t === "tabriz_cobalt_muqarnas_arch_veil" ||
    t === "aleppo_citadel_star_lattice_unfurl" ||
    t === "merv_wisdom_balance_zenith_iris" ||
    t === "yazd_badgir_turquoise_arch_veil" ||
    t === "chinguetti_sahara_folio_unfurl" ||
    t === "mardin_artuqid_clock_gear_iris" ||
    t === "multan_kashigari_cobalt_arch_veil" ||
    t === "khiva_itchan_kala_majolica_unfurl" ||
    t === "khiva_majolica_octagram_iris" ||
    t === "seville_horseshoe_arch_amber_veil" ||
    t === "tarim_hadrami_folio_unfurl" ||
    t === "rayy_sextant_meridian_iris" ||
    t === "zanzibar_coral_arch_emerald_veil" ||
    t === "sivas_gok_medrese_star_unfurl" ||
    t === "sivas_seljuk_sundial_star_iris" ||
    t === "lamu_coral_arch_qandil_veil" ||
    t === "kashgar_jade_lattice_unfurl" ||
    t === "samarra_malwiya_spiral_iris" ||
    t === "kilwa_coral_dome_emerald_veil" ||
    t === "balkh_lapis_octagon_unfurl" ||
    t === "qazvin_celestial_meridian_iris" ||
    t === "tunis_zaytuna_arch_amber_veil" ||
    t === "ghadames_oasis_lattice_unfurl" ||
    t === "balkh_lapis_astrolabe_iris" ||
    t === "meknes_zellij_arch_veil" ||
    t === "amasya_timber_lattice_unfurl" ||
    t === "divrigi_sandstone_portal_iris" ||
    t === "nablus_olive_arch_veil" ||
    t === "djerba_turquoise_lattice_unfurl" ||
    t === "ghazni_marble_octagram_iris" ||
    t === "tetouan_zellij_horseshoe_veil" ||
    t === "diriyah_najdi_crenellation_unfurl" ||
    t === "erzurum_basalt_octagram_iris" ||
    t === "sfax_limestone_arch_veil" ||
    t === "kerman_turquoise_qanat_unfurl" ||
    t === "bidar_silver_octagram_iris" ||
    t === "sheki_shebeke_prism_veil" ||
    t === "srinagar_walnut_khatamband_unfurl" ||
    t === "diyarbakir_ablaq_octagram_iris" ||
    t === "thatta_kashi_cobalt_veil" ||
    t === "agadez_sahel_lattice_unfurl" ||
    t === "kayseri_seljuk_octagram_iris" ||
    t === "bijapur_basalt_dome_veil" ||
    t === "sousse_ribat_limestone_unfurl" ||
    t === "turkistan_timurid_octagram_iris" ||
    t === "golconda_deccan_emerald_veil" ||
    t === "djenne_toron_terracotta_unfurl" ||
    t === "baku_shirvanshah_octagram_iris" ||
    t === "mombasa_swahili_coral_veil" ||
    t === "tashkent_hazrati_majolica_unfurl" ||
    t === "nakhchivan_kufic_octagram_iris" ||
    t === "taza_bronze_qandil_veil" ||
    t === "monastir_ribat_limestone_unfurl" ||
    t === "shakhrisabz_majolica_octagram_iris" ||
    t === "essaouira_atlantic_sapphire_veil" ||
    t === "jeddah_roshan_teak_lattice_unfurl" ||
    t === "plovdiv_dzhumaya_solar_iris" ||
    t === "malacca_teak_jade_veil" ||
    t === "lucknow_imambara_marble_unfurl" ||
    t === "ardabil_cobalt_octagram_iris" ||
    t === "ahmadabad_jali_qandil_veil" ||
    t === "bejaia_cedar_ribat_unfurl" ||
    t === "alula_sandstone_octagram_iris" ||
    t === "turpan_emin_ochre_veil" ||
    t === "zanjan_soltaniyeh_lattice_unfurl" ||
    t === "razgrad_ibrahim_solar_iris" ||
    t === "aceh_camphor_emerald_veil" ||
    t === "ahmedabad_jaali_sandstone_unfurl" ||
    t === "ganja_turquoise_octagram_iris" ||
    t === "kutahya_cobalt_qandil_veil" ||
    t === "brunei_merbau_sanctuary_unfurl" ||
    t === "nain_stucco_octagram_iris" ||
    t === "jaunpur_atala_sandstone_veil" ||
    t === "kastamonu_walnut_lattice_unfurl" ||
    t === "shumen_tombul_solar_iris" ||
    t === "tripoli_mansouri_emerald_veil" ||
    t === "hamadan_alaviyan_stucco_unfurl" ||
    t === "hama_ablaq_octagram_iris" ||
    t === "xian_celadon_qandil_veil" ||
    t === "tripoli_mansouri_arch_unfurl" ||
    t === "silistra_danube_solar_iris" ||
    t === "mahdia_sapphire_qandil_veil" ||
    t === "tokat_gok_turquoise_unfurl" ||
    t === "zavareh_stucco_octagram_iris" ||
    t === "mandu_sandstone_arch_veil" ||
    t === "tokat_turquoise_lattice_unfurl" ||
    t === "ruse_danube_solar_iris" ||
    t === "taroudant_ochre_qandil_veil" ||
    t === "sinop_alaeddin_turquoise_unfurl" ||
    t === "bulgar_limestone_octagram_iris" ||
    t === "gulbarga_dome_arcade_veil" ||
    t === "bakhchisarai_marble_lattice_unfurl" ||
    t === "kyustendil_fatih_solar_iris" ||
    t === "tozeur_ochre_brick_veil" ||
    t === "urfa_limestone_turquoise_unfurl" ||
    t === "constantine_limestone_octagram_iris" ||
    t === "hebron_cobalt_dome_veil" ||
    t === "tozeur_ochre_lattice_unfurl" ||
    t === "zaragoza_alabaster_octagram_iris" ||
    t === "alanya_terracotta_arch_veil" ||
    t === "kokand_turquoise_lattice_unfurl" ||
    t === "basra_limestone_octagram_iris" ||
    t === "hyderabad_charminar_dome_veil" ||
    t === "taiz_ashrafiya_lattice_unfurl" ||
    t === "malaga_alcazaba_octagram_iris" ||
    t === "elbasan_walnut_arch_veil" ||
    t === "manisa_muradiye_lattice_unfurl" ||
    t === "qayrawan_teak_rosette_iris" ||
    t === "samarkand_meridian_arc_veil" ||
    t === "bukhara_lapis_gilded_cascade" ||
    t === "qayrawan_octagram_brass_iris" ||
    t === "bukhara_turquoise_vault_veil" ||
    t === "samarkand_lapis_folio_unfurl" ||
    t === "konya_turquoise_star_iris" ||
    t === "baghdad_armillary_meridian_veil" ||
    t === "iznik_cobalt_floral_cascade" ||
    t === "cordoba_ivory_octagram_iris" ||
    t === "nishapur_turquoise_torquetum_veil" ||
    t === "herat_lapis_shamsa_cascade"
  );
}

/**
 * Composites an extended cinema transition between `prevCanvas` (or direct draw callback)
 * and `nextCanvas` at normalized progress `u` in [0, 1].
 */
export function compositeExtendedCinemaTransition(params: {
  ctx: any;
  W: number;
  H: number;
  transition: CinemaTransitionId;
  u: number;
  drawPrev: () => void;
  nextCanvas?: any;
  drawNextDirect: () => void;
  accentColor?: string;
}): void {
  const { ctx, W, H, transition, u, drawPrev, nextCanvas, drawNextDirect } = params;
  const accent = params.accentColor || "#F3D179";
  const t = clamp01(u);

  const drawNext = () => {
    if (nextCanvas) {
      ctx.drawImage(nextCanvas, 0, 0);
    } else {
      drawNextDirect();
    }
  };

  // Shared 3-pass screen-blended optical cinema gold halo rim (resolution-proportional, ZERO harsh flat stroke!)
  const strokeOpticalGoldRim = (tracePath: () => void, rimAlpha: number, widthScale = 1) => {
    if (rimAlpha <= 0.008) return;
    const sc = Math.max(0.2, W / 1080) * widthScale;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const pass of [
      { lw: 38 * sc, a: 0.16, col: accent },
      { lw: 16 * sc, a: 0.34, col: accent },
      { lw: 4.8 * sc, a: 0.78, col: "#FFFBEB" },
    ]) {
      ctx.globalAlpha = rimAlpha * pass.a;
      ctx.strokeStyle = pass.col;
      ctx.lineWidth = Math.max(1, pass.lw);
      tracePath();
      ctx.stroke();
    }
    ctx.restore();
  };

  if (transition === "qamariya_stained_fanlight_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const baseY = H;
    const maxR = Math.hypot(W * 0.62, H * 1.08);
    const r = e * maxR;

    if (r > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, baseY, r, Math.PI, 0);
      ctx.lineTo(cx + r, H + 4);
      ctx.lineTo(cx - r, H + 4);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    // Luminous feathered stained-glass qamariya fanlight glow rim + delicate tapered radial tracery
    const rimAlpha = smoothBell(t);
    const sc = Math.max(0.2, W / 1080);
    if (rimAlpha > 0.01 && r > 4 * sc) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft multi-pass golden optical aura hugging the advancing arch curve (resolution-proportional!)
      for (const pass of [
        { lw: 36 * sc, a: 0.15, col: accent },
        { lw: 16 * sc, a: 0.32, col: accent },
        { lw: 5.5 * sc, a: 0.70, col: "#FFFBEB" },
      ]) {
        ctx.globalAlpha = rimAlpha * pass.a;
        ctx.strokeStyle = pass.col;
        ctx.lineWidth = Math.max(1, pass.lw);
        ctx.beginPath();
        ctx.arc(cx, baseY, r, Math.PI, 0);
        ctx.stroke();
      }
      // Subtle inner concentric decorative ring & feathered radial fanlight spokes (C2 smooth fade-in, 0% pop!)
      const innerFade = easeInOutCubic((r - 24 * sc) / Math.max(1, 64 * sc));
      if (innerFade > 0.01) {
        ctx.globalAlpha = rimAlpha * innerFade * 0.30;
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1, 2.4 * sc);
        ctx.beginPath();
        ctx.arc(cx, baseY, r * 0.86, Math.PI, 0);
        ctx.stroke();
        for (let i = 1; i < 8; i++) {
          const a = Math.PI + (i * Math.PI) / 8;
          const x0 = cx + Math.cos(a) * r * 0.76;
          const y0 = baseY + Math.sin(a) * r * 0.76;
          const x1 = cx + Math.cos(a) * r;
          const y1 = baseY + Math.sin(a) * r;
          const sg = ctx.createLinearGradient(x0, y0, x1, y1);
          sg.addColorStop(0, "rgba(0,0,0,0)");
          sg.addColorStop(0.55, accent);
          sg.addColorStop(1, "#FFFBEB");
          ctx.globalAlpha = rimAlpha * innerFade * 0.40;
          ctx.strokeStyle = sg;
          ctx.lineWidth = Math.max(1, 2.4 * sc);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "keystone_arch_interlock_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const halfSpan = e * (W * 0.54);

    if (halfSpan > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, halfSpan, H);
      ctx.rect(W - halfSpan, 0, halfSpan, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const lockAlpha = smoothBell(t);
    const sc = Math.max(0.2, W / 1080);
    if (lockAlpha > 0.01) {
      // Feathered luminous golden light-leak curtains hugging both converging vertical shutter seams
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const veilW = 78 * sc;
      for (const seamX of [halfSpan, W - halfSpan]) {
        const sg = ctx.createLinearGradient(seamX - veilW, 0, seamX + veilW, 0);
        sg.addColorStop(0, "rgba(0,0,0,0)");
        sg.addColorStop(0.38, "rgba(243, 209, 121, 0.22)");
        sg.addColorStop(0.5, "rgba(255, 251, 235, 0.62)");
        sg.addColorStop(0.62, "rgba(243, 209, 121, 0.22)");
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = lockAlpha;
        ctx.fillStyle = sg;
        ctx.fillRect(seamX - veilW, 0, veilW * 2, H);
      }

      // Soft descending golden keystone optical star bloom locking the converging seam
      const keyY = H * (0.16 + e * 0.36);
      const glowR = 130 * sc;
      const kg = ctx.createRadialGradient(cx, keyY, 4 * sc, cx, keyY, glowR);
      kg.addColorStop(0, `rgba(255, 252, 232, ${(0.88 * lockAlpha).toFixed(3)})`);
      kg.addColorStop(0.35, `rgba(243, 209, 121, ${(0.42 * lockAlpha).toFixed(3)})`);
      kg.addColorStop(1, "rgba(243, 209, 121, 0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(cx, keyY, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Delicate translucent gold architectural keystone diamond outline
      const kw = 38 * sc;
      const kh = 54 * sc;
      ctx.globalAlpha = lockAlpha * 0.78;
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = Math.max(1, 3.2 * sc);
      ctx.beginPath();
      ctx.moveTo(cx, keyY - kh);
      ctx.lineTo(cx + kw, keyY);
      ctx.lineTo(cx, keyY + kh);
      ctx.lineTo(cx - kw, keyY);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "woven_loom_shuttle_weave_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const strips = 10;
    const stripH = H / strips;

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < strips; i++) {
      const y = i * stripH;
      const w = e * (W + 40);
      if (i % 2 === 0) {
        ctx.rect(0, y, w, stripH + 1);
      } else {
        ctx.rect(W - w, y, w, stripH + 1);
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();

    const threadAlpha = smoothBell(t) * 0.82;
    if (threadAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = threadAlpha;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      for (let i = 1; i < strips; i++) {
        const y = i * stripH;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "clepsydra_ripple_concentric_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.65, H * 0.65);
    const r = Math.max(1, e * maxR);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    drawNext();
    ctx.restore();

    const ripAlpha = smoothBell(t) * 0.84;
    if (ripAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = ripAlpha;
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      if (r > 70) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 48, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_arch_eclipse_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W, H) * 1.15;
    const cx = -W * 0.25 + e * W * 0.75;
    const cy = H * 0.48;
    const r = 40 + e * maxR;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    drawNext();
    ctx.restore();
    const rimAlpha = smoothBell(t) * 0.75;
    if (rimAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "zellige_petal_bloom_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.3;
    const baseR = e * maxR;
    const rot = (1 - e) * 0.42;
    const buildRosette = () => {
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const ang = rot + (i / 72) * Math.PI * 2;
        const rr = baseR * (0.84 + 0.16 * Math.cos(ang * 12));
        const px = W * 0.5 + Math.cos(ang) * rr;
        const py = H * 0.48 + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (baseR > 0.5) {
      ctx.save();
      buildRosette();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimAlpha = smoothBell(t) * 0.72;
    if (rimAlpha > 0.02 && baseR > 2) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 7;
      buildRosette();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "vertical_scroll_parchment_unroll") {
    const e = easeInOutQuart(t);
    drawPrev();
    const halfSpan = e * (H * 0.54);
    const midY = H * 0.48;
    const yTop = Math.max(0, midY - halfSpan);
    const yBot = Math.min(H, midY + halfSpan);
    if (yBot - yTop > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, yTop, W, yBot - yTop);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rodAlpha = smoothBell(t) * 0.82;
    if (rodAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = rodAlpha;
      ctx.fillStyle = accent;
      if (yTop > 4) ctx.fillRect(0, yTop - 6, W, 12);
      if (yBot < H - 4) ctx.fillRect(0, yBot - 6, W, 12);
      ctx.restore();
    }
    return;
  }

  if (transition === "prism_light_curtain_part") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 8;
    const colW = W / cols;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < cols; i++) {
      const distFromCenter = Math.abs(i + 0.5 - cols * 0.5) / (cols * 0.5);
      const delay = distFromCenter * 0.34;
      const localE = clamp01((e - delay) / (1 - delay));
      const wOpen = colW * localE;
      if (wOpen > 0.5) {
        const cx = (i + 0.5) * colW;
        ctx.rect(cx - wOpen * 0.5 - 1, 0, wOpen + 2, H);
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "rosette_twelve_star_bloom") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.32;
    const outerR = e * maxR;
    const innerR = outerR * 0.68;
    const rot = (1 - e) * 0.42;
    const buildRosettePath = () => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const ang = rot + (i * Math.PI) / 12;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = W * 0.5 + Math.cos(ang) * r;
        const py = H * 0.48 + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (outerR > 0.5) {
      ctx.save();
      buildRosettePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimAlpha = smoothBell(t) * 0.76;
    if (rimAlpha > 0.02 && outerR > 2) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 8;
      buildRosettePath();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_horizon_rise") {
    const e = easeInOutCubic(t);
    drawPrev();
    const archSag = H * 0.11;
    const riseY = H + archSag - e * (H + archSag * 2.25);
    if (riseY - archSag < H) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, riseY + archSag);
      ctx.quadraticCurveTo(W * 0.5, riseY - archSag * 1.15, W, riseY + archSag);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const arcAlpha = smoothBell(t) * 0.72;
    if (arcAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = arcAlpha;
      ctx.lineWidth = Math.max(3, W * 0.0092);
      ctx.beginPath();
      ctx.moveTo(0, riseY + archSag);
      ctx.quadraticCurveTo(W * 0.5, riseY - archSag * 1.15, W, riseY + archSag);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "twin_scroll_unroll_wipe") {
    const e = easeInOutQuart(t);
    drawPrev();
    const halfSpan = e * W * 0.54;
    if (halfSpan > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfSpan, 0, halfSpan * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rodAlpha = smoothBell(t) * 0.85;
    if (rodAlpha > 0.02 && halfSpan < W * 0.51) {
      ctx.save();
      ctx.globalAlpha = rodAlpha;
      for (const side of [-1, 1]) {
        const rx = W * 0.5 + side * halfSpan;
        const rodG = ctx.createLinearGradient(rx - 14, 0, rx + 14, 0);
        rodG.addColorStop(0, "#7A5428");
        rodG.addColorStop(0.5, accent);
        rodG.addColorStop(1, "#5C3D1A");
        ctx.fillStyle = rodG;
        ctx.fillRect(rx - 12, 0, 24, H);
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_pointed_portal_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const hw = e * W * 1.18;
    const hh = e * H * 1.12;

    const tracePortal = () => {
      const topY = cy - hh * 0.65;
      const botY = cy + hh * 0.65;
      const shY = topY + hh * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx - hw, botY);
      ctx.lineTo(cx - hw, shY);
      ctx.quadraticCurveTo(cx - hw * 0.88, topY + hh * 0.08, cx, topY);
      ctx.quadraticCurveTo(cx + hw * 0.88, topY + hh * 0.08, cx + hw, shY);
      ctx.lineTo(cx + hw, botY);
      ctx.closePath();
    };

    if (hw > 0.5 && hh > 0.5) {
      ctx.save();
      tracePortal();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.02 && hw > 2) {
      ctx.save();
      ctx.globalAlpha = rimA;
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 12;
      tracePortal();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "mashrabiya_hex_lattice_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 5;
    const rows = 8;
    const cellW = W / cols;
    const cellH = H / rows;

    ctx.save();
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const delay = ((r + c) / (rows + cols)) * 0.45;
        const localE = clamp01((e - delay) / 0.55);
        if (localE <= 0.01) continue;
        const cx = (c + 0.5) * cellW;
        const cy = (r + 0.5) * cellH;
        const rad = Math.max(cellW, cellH) * 0.78 * localE;
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + Math.PI / 6;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "silk_loom_horizontal_weave_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bands = 10;
    const bandH = H / bands;

    ctx.save();
    ctx.beginPath();
    for (let b = 0; b < bands; b++) {
      const wSpan = e * (W + 40);
      const y0 = b * bandH;
      if (b % 2 === 0) {
        ctx.rect(0, y0, wSpan, bandH + 1);
      } else {
        ctx.rect(W - wSpan, y0, wSpan, bandH + 1);
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();

    const seamA = smoothBell(t) * 0.72;
    if (seamA > 0.02) {
      ctx.save();
      ctx.globalAlpha = seamA;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      for (let b = 1; b < bands; b++) {
        ctx.beginPath();
        ctx.moveTo(0, b * bandH);
        ctx.lineTo(W, b * bandH);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "astrolabe_meridian_ring_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(W, H) * 0.65;
    const r = e * maxR * 1.15;

    if (r > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const ringA = smoothBell(t) * 0.88;
    if (ringA > 0.02 && r > 2) {
      ctx.save();
      ctx.globalAlpha = ringA;
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      const rot = e * Math.PI * 1.5;
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rot) * r, cy + Math.sin(rot) * r);
      ctx.lineTo(cx - Math.cos(rot) * r, cy - Math.sin(rot) * r);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "bukhara_brick_chevron_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bands = 6;
    const bandH = H / bands;
    const chevronTip = 78;
    const stagger = 85;
    // Start fully off-screen left (lead + chevronTip <= 0 at e=0) and sweep fully past W at e=1
    const sweepX = -chevronTip - 2 + e * (W + chevronTip + stagger + 12);

    ctx.save();
    ctx.beginPath();
    let hasVisibleBand = false;
    for (let b = 0; b < bands; b++) {
      const y0 = b * bandH;
      const yMid = y0 + bandH * 0.5;
      const y1 = y0 + bandH + 1;
      const lead = sweepX - (b % 2) * stagger;
      if (lead + chevronTip <= 0) continue;
      hasVisibleBand = true;
      ctx.moveTo(0, y0);
      ctx.lineTo(Math.max(0, lead), y0);
      ctx.lineTo(lead + chevronTip, yMid);
      ctx.lineTo(Math.max(0, lead), y1);
      ctx.lineTo(0, y1);
      ctx.closePath();
    }
    if (hasVisibleBand) {
      ctx.clip();
      drawNext();
    }
    ctx.restore();

    const edgeAlpha = smoothBell(t) * 0.84;
    if (edgeAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = edgeAlpha;
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 8;
      for (let b = 0; b < bands; b++) {
        const y0 = b * bandH;
        const yMid = y0 + bandH * 0.5;
        const y1 = y0 + bandH;
        const lead = sweepX - (b % 2) * stagger;
        if (lead + chevronTip <= -10 || lead >= W + 10) continue;
        ctx.beginPath();
        ctx.moveTo(lead, y0);
        ctx.lineTo(lead + chevronTip, yMid);
        ctx.lineTo(lead, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "mashrabiya_diamond_lattice_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 4;
    const rows = 7;
    const cellW = W / cols;
    const cellH = H / rows;
    // Scale to 2.02 (> 1 / 0.52 = 1.923) so all rectangular cell corners are 100% covered at e=1 (zero u=1 pop!)
    const scale = e * 2.02;

    if (scale > 0.005) {
      ctx.save();
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = (c + 0.5) * cellW;
          const cy = (r + 0.5) * cellH;
          const hw = cellW * 0.52 * scale;
          const hh = cellH * 0.52 * scale;
          ctx.moveTo(cx, cy - hh);
          ctx.lineTo(cx + hw, cy);
          ctx.lineTo(cx, cy + hh);
          ctx.lineTo(cx - hw, cy);
          ctx.closePath();
        }
      }
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.72;
    if (rimAlpha > 0.02 && scale > 0.01) {
      ctx.save();
      ctx.globalAlpha = rimAlpha;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4.5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = (c + 0.5) * cellW;
          const cy = (r + 0.5) * cellH;
          const hw = cellW * 0.52 * scale;
          const hh = cellH * 0.52 * scale;
          ctx.beginPath();
          ctx.moveTo(cx, cy - hh);
          ctx.lineTo(cx + hw, cy);
          ctx.lineTo(cx, cy + hh);
          ctx.lineTo(cx - hw, cy);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "aqueduct_triple_arch_curtain") {
    const e = easeInOutCubic(t);
    drawPrev();
    const archW = W / 3;
    const archLift = H * 0.065;
    const archPeak = H * 0.05;
    const stagger = H * 0.05;
    const riseY = H + archPeak - e * (H + archPeak + archLift + stagger + 16);

    ctx.save();
    ctx.beginPath();
    let hasVisibleArch = false;
    for (let i = 0; i < 3; i++) {
      const x0 = i * archW;
      const cx = x0 + archW * 0.5;
      const topY = riseY + Math.abs(i - 1) * stagger;
      if (topY - archPeak >= H) continue;
      hasVisibleArch = true;
      ctx.moveTo(x0, H);
      ctx.lineTo(x0, topY + archLift);
      ctx.quadraticCurveTo(cx, topY - archPeak, x0 + archW + 1, topY + archLift);
      ctx.lineTo(x0 + archW + 1, H);
      ctx.closePath();
    }
    if (hasVisibleArch) {
      ctx.clip();
      drawNext();
    }
    ctx.restore();

    const trimAlpha = smoothBell(t) * 0.84;
    if (trimAlpha > 0.02 && hasVisibleArch) {
      ctx.save();
      ctx.globalAlpha = trimAlpha;
      ctx.strokeStyle = "#E5D3B3";
      ctx.lineWidth = Math.max(3, W * 0.0085);
      for (let i = 0; i < 3; i++) {
        const x0 = i * archW;
        const cx = x0 + archW * 0.5;
        const topY = riseY + Math.abs(i - 1) * stagger;
        if (topY - archPeak >= H + 10 || topY + archLift <= -10) continue;
        ctx.beginPath();
        ctx.moveTo(x0, topY + archLift);
        ctx.quadraticCurveTo(cx, topY - archPeak, x0 + archW, topY + archLift);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "compass_rose_radial_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const radius = Math.hypot(W, H) * 0.72;
    const startAng = -Math.PI * 0.5;
    const endAng = startAng + e * Math.PI * 2;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAng, endAng);
    ctx.closePath();
    ctx.clip();
    drawNext();
    ctx.restore();

    const needleAlpha = smoothBell(t) * 0.88;
    if (needleAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = needleAlpha;
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(endAng) * radius, cy + Math.sin(endAng) * radius);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (transition === "noria_waterwheel_radial_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W, H) * 0.72;
    const startAng = -Math.PI * 0.5;
    const endAng = startAng + e * Math.PI * 2;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, startAng, endAng);
    ctx.closePath();
    ctx.clip();
    drawNext();
    ctx.restore();

    const spokeAlpha = smoothBell(t) * 0.85;
    if (spokeAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = spokeAlpha;
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(endAng) * maxR, cy + Math.sin(endAng) * maxR);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "zellij_eight_star_tessellation_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(W, H) * 0.68;
    const outerR = e * maxR * 1.32;
    const innerR = outerR * 0.64;

    const traceEightStar = () => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8 + (1 - e) * 0.36;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    if (outerR > 0.5) {
      ctx.save();
      traceEightStar();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.86;
    if (rimAlpha > 0.02 && outerR > 2) {
      ctx.save();
      ctx.globalAlpha = rimAlpha;
      ctx.strokeStyle = "#14B8A6";
      ctx.lineWidth = 14;
      traceEightStar();
      ctx.stroke();
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 5;
      traceEightStar();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "calligraphy_qalam_diagonal_ribbon_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const sweepX = -W * 0.35 + e * (W * 1.75);
    const slant = W * 0.36;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sweepX + slant, 0);
    ctx.lineTo(sweepX, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.clip();
    drawNext();
    ctx.restore();

    const edgeAlpha = smoothBell(t) * 0.88;
    if (edgeAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = edgeAlpha;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(sweepX + slant, 0);
      ctx.lineTo(sweepX, H);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "arched_stone_bridge_keystone_open") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const archW = e * W * 1.12;
    const archH = e * H * 1.32;

    const tracePointedBridge = () => {
      const topY = H - archH;
      const shoulderY = topY + archH * 0.38;
      ctx.beginPath();
      ctx.moveTo(cx - archW, H);
      ctx.lineTo(cx - archW, shoulderY);
      ctx.quadraticCurveTo(cx - archW * 0.85, topY + archH * 0.1, cx, topY);
      ctx.quadraticCurveTo(cx + archW * 0.85, topY + archH * 0.1, cx + archW, shoulderY);
      ctx.lineTo(cx + archW, H);
      ctx.closePath();
    };

    if (archW > 0.5 && archH > 0.5) {
      ctx.save();
      tracePointedBridge();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const archAlpha = smoothBell(t) * 0.84;
    if (archAlpha > 0.02 && archW > 2) {
      ctx.save();
      ctx.globalAlpha = archAlpha;
      ctx.strokeStyle = "#F3C969";
      ctx.lineWidth = 10;
      tracePointedBridge();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_honeycomb_cascade_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 6;
    const colW = W / cols;
    const archDrop = H * 0.032;
    const colStagger = H * 0.052;
    const waveY = -archDrop - 2 + e * (H + archDrop + colStagger * 2.8 + 16);

    ctx.save();
    ctx.beginPath();
    let hasVisibleCol = false;
    for (let c = 0; c < cols; c++) {
      const distFromCenter = Math.abs(c - (cols - 1) * 0.5);
      const cellBottom = waveY - distFromCenter * colStagger;
      if (cellBottom + archDrop <= 0) continue;
      hasVisibleCol = true;
      const x0 = c * colW;
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + colW + 1, 0);
      ctx.lineTo(x0 + colW + 1, Math.max(0, cellBottom));
      ctx.quadraticCurveTo(x0 + colW * 0.5, cellBottom + archDrop, x0, Math.max(0, cellBottom));
      ctx.closePath();
    }
    if (hasVisibleCol) {
      ctx.clip();
      drawNext();
    }
    ctx.restore();

    const edgeAlpha = smoothBell(t) * 0.82;
    if (edgeAlpha > 0.02 && hasVisibleCol) {
      ctx.save();
      ctx.globalAlpha = edgeAlpha;
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = Math.max(2.5, W * 0.0065);
      for (let c = 0; c < cols; c++) {
        const distFromCenter = Math.abs(c - (cols - 1) * 0.5);
        const cellBottom = waveY - distFromCenter * colStagger;
        if (cellBottom + archDrop <= -10 || cellBottom >= H + 10) continue;
        const x0 = c * colW;
        ctx.beginPath();
        ctx.moveTo(x0, cellBottom);
        ctx.quadraticCurveTo(x0 + colW * 0.5, cellBottom + archDrop, x0 + colW, cellBottom);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "hourglass_sand_curtain_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const spreadX = e * (W * 0.72);
    const spreadY = e * (H * 0.62);

    if (spreadX > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - spreadX, 0);
      ctx.lineTo(cx + spreadX, 0);
      ctx.lineTo(cx + spreadX * 0.25 + e * W * 0.45, cy);
      ctx.lineTo(cx + spreadX, H);
      ctx.lineTo(cx - spreadX, H);
      ctx.lineTo(cx - spreadX * 0.25 - e * W * 0.45, cy);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const sandAlpha = smoothBell(t) * 0.84;
    if (sandAlpha > 0.02 && spreadX > 2) {
      ctx.save();
      ctx.globalAlpha = sandAlpha;
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx - spreadX, 0);
      ctx.lineTo(cx - spreadX * 0.25 - e * W * 0.45, cy);
      ctx.lineTo(cx - spreadX, H);
      ctx.moveTo(cx + spreadX, 0);
      ctx.lineTo(cx + spreadX * 0.25 + e * W * 0.45, cy);
      ctx.lineTo(cx + spreadX, H);
      ctx.stroke();
      if (spreadY > 10) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(cx, cy, 18 * smoothBell(t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "cypress_arched_colonnade_part") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfOpen = e * (W * 0.56);

    if (halfOpen > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfOpen, 0, halfOpen * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const trimAlpha = smoothBell(t) * 0.82;
    if (trimAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = trimAlpha;
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(W * 0.5 - halfOpen - 16, 0, 16, H);
      ctx.fillRect(W * 0.5 + halfOpen, 0, 16, H);
      ctx.fillStyle = "#F3C969";
      ctx.fillRect(W * 0.5 - halfOpen - 4, 0, 5, H);
      ctx.fillRect(W * 0.5 + halfOpen - 1, 0, 5, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "khatam_sixteen_star_bloom_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(W, H) * 0.66;
    const outerR = e * maxR * 1.22;
    const innerR = outerR * 0.82;
    const points = 16;

    const traceKhatam = () => {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const ang = (i * Math.PI) / points + (1 - e) * 0.28;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    if (outerR > 0.5) {
      ctx.save();
      traceKhatam();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.84;
    if (rimAlpha > 0.02 && outerR > 2) {
      ctx.save();
      ctx.globalAlpha = rimAlpha;
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 8;
      traceKhatam();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "cordoba_double_voussoir_arch_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const archCy = H * 0.44;
    const r = e * W * 1.18;
    const bottomY = archCy + e * H * 0.92;

    const traceHorseshoe = () => {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.82, bottomY);
      ctx.lineTo(cx - r * 0.82, archCy + r * 0.34);
      ctx.arc(cx, archCy, r, Math.PI - 0.35, 0.35, false);
      ctx.lineTo(cx + r * 0.82, bottomY);
      ctx.closePath();
    };

    if (r > 0.5) {
      ctx.save();
      traceHorseshoe();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.85;
    if (rimAlpha > 0.02 && r > 2) {
      ctx.save();
      ctx.globalAlpha = rimAlpha;
      const segs = 11;
      for (let s = 0; s < segs; s++) {
        const a0 = Math.PI - 0.35 + (s / segs) * (Math.PI + 0.7);
        const a1 = Math.PI - 0.35 + ((s + 1) / segs) * (Math.PI + 0.7);
        ctx.strokeStyle = s % 2 === 0 ? "#B93829" : "#F5E6CC";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(cx, archCy, r, a0, a1);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "mizan_equilibrium_horizon_split") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cy = H * 0.5;
    const halfH = e * (H * 0.54);

    if (halfH > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, cy - halfH, W, halfH * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const beamAlpha = smoothBell(t) * 0.84;
    if (beamAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = beamAlpha;
      ctx.fillStyle = accent;
      ctx.fillRect(0, cy - halfH - 5, W, 10);
      ctx.fillRect(0, cy + halfH - 5, W, 10);
      ctx.beginPath();
      ctx.arc(W * 0.5, cy - halfH, 14, 0, Math.PI * 2);
      ctx.arc(W * 0.5, cy + halfH, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (transition === "ablaq_striped_stone_shutter_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bands = 10;
    const bandH = H / bands;

    ctx.save();
    ctx.beginPath();
    for (let b = 0; b < bands; b++) {
      const y0 = b * bandH;
      const w = e * (W + 120);
      if (b % 2 === 0) {
        ctx.rect(0, y0, Math.min(W, w), bandH + 1);
      } else {
        const xStart = Math.max(0, W - w);
        ctx.rect(xStart, y0, W - xStart, bandH + 1);
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();

    const edgeAlpha = smoothBell(t) * 0.72;
    if (edgeAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = edgeAlpha;
      for (let b = 0; b < bands; b++) {
        const y0 = b * bandH;
        const w = e * (W + 120);
        const edgeX = b % 2 === 0 ? Math.min(W, w) : Math.max(0, W - w);
        ctx.fillStyle = b % 2 === 0 ? "#EAE0CE" : "#D4AF63";
        ctx.fillRect(edgeX - 5, y0, 10, bandH);
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "geode_crystalline_star_burst_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(W, H) * 0.68;
    const outerR = e * maxR * 1.18;
    const innerR = outerR * 0.76;
    const points = 12;

    const buildCrystalStar = () => {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const ang = (i * Math.PI) / points + (1 - e) * 0.32;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    if (outerR > 0.5) {
      ctx.save();
      buildCrystalStar();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const facetAlpha = smoothBell(t) * 0.8;
    if (facetAlpha > 0.02 && outerR > 2) {
      ctx.save();
      ctx.globalAlpha = facetAlpha;
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 8;
      buildCrystalStar();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "timurid_turquoise_ribbed_dome_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.54;
    const halfW = e * W * 1.28;
    const domeTopY = cy - e * H * 0.98;
    const baseBottomY = cy + e * H * 0.92;

    const buildDomePath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - halfW * 0.88, baseBottomY);
      ctx.lineTo(cx - halfW * 0.88, cy + halfW * 0.12);
      ctx.bezierCurveTo(
        cx - halfW * 1.18,
        cy - halfW * 0.42,
        cx - halfW * 0.45,
        domeTopY + halfW * 0.18,
        cx,
        domeTopY,
      );
      ctx.bezierCurveTo(
        cx + halfW * 0.45,
        domeTopY + halfW * 0.18,
        cx + halfW * 1.18,
        cy - halfW * 0.42,
        cx + halfW * 0.88,
        cy + halfW * 0.12,
      );
      ctx.lineTo(cx + halfW * 0.88, baseBottomY);
      ctx.closePath();
    };

    if (halfW > 0.5) {
      ctx.save();
      buildDomePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.78;
    if (rimAlpha > 0.02 && halfW > 2) {
      ctx.save();
      ctx.strokeStyle = "#2DD4BF";
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 9;
      buildDomePath();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "zellij_eight_fold_rosette_bloom") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.5;
    const outerR = e * Math.hypot(W, H) * 0.92;
    const innerR = outerR * 0.62;
    const rot = (1 - e) * 0.36;

    const buildRosette = () => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = rot + (i * Math.PI) / 8;
        const r = i % 2 === 0 ? outerR : innerR;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    if (outerR > 0.5) {
      ctx.save();
      buildRosette();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.74;
    if (rimAlpha > 0.02 && outerR > 2) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 8;
      buildRosette();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "aqueduct_arcade_colonnade_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bays = 4;
    const bayW = W / bays;

    ctx.save();
    ctx.beginPath();
    for (let b = 0; b < bays; b++) {
      const delay = (b / bays) * 0.24;
      const localE = clamp01((e - delay) / (1 - 0.24));
      if (localE <= 0.005) continue;
      const cx = (b + 0.5) * bayW;
      const halfW = (bayW * 0.54 + 4) * Math.min(1, localE * 1.18);
      const riseH = localE * (H + 160);
      const topY = H - riseH;
      ctx.moveTo(cx - halfW, H + 4);
      ctx.lineTo(cx - halfW, topY + 65);
      ctx.quadraticCurveTo(cx, topY - 40, cx + halfW, topY + 65);
      ctx.lineTo(cx + halfW, H + 4);
      ctx.closePath();
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "silk_scroll_parchment_unroll") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cy = H * 0.5;
    const halfSpan = e * (H * 0.54);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, cy - halfSpan, W, halfSpan * 2);
    ctx.clip();
    drawNext();
    ctx.restore();

    const rollerAlpha = smoothBell(t) * 0.82;
    if (rollerAlpha > 0.02) {
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = rollerAlpha;
      ctx.fillRect(0, cy - halfSpan - 6, W, 12);
      ctx.fillRect(0, cy + halfSpan - 6, W, 12);
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_horizon_eclipse_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const baseR = W * 0.68;
    const rad = baseR + e * H * 0.56;
    // At e=0: cy - rad = H + 4 (0% pop); at e=0.5: crest glides smoothly across mid-screen; at e=1: rad > corner dist (100% covered)
    const cy = H + baseR + 4 - e * (H * 0.46 + baseR * 0.85);

    if (cy - rad < H) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    strokeOpticalGoldRim(() => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, Math.PI * 1.05, Math.PI * 1.95);
    }, smoothBell(t) * 0.92, 1.15);
    return;
  }

  if (transition === "andalusian_horseshoe_portal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const archR = e * W * 1.32;
    const doorHalfW = archR * 0.82;
    const doorBottomY = cy + e * H * 0.96;
    const pinchY = cy + archR * 0.46;

    const buildHorseshoePath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - doorHalfW, doorBottomY);
      ctx.lineTo(cx - doorHalfW, pinchY);
      ctx.arc(cx, cy, archR, Math.PI * 0.84, Math.PI * 0.16, false);
      ctx.lineTo(cx + doorHalfW, doorBottomY);
      ctx.closePath();
    };

    if (archR > 0.5) {
      ctx.save();
      buildHorseshoePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    if (archR > 2) {
      strokeOpticalGoldRim(buildHorseshoePath, smoothBell(t) * 0.90);
    }
    return;
  }

  if (transition === "stepped_muqarnas_cascade") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 7;
    const colW = W / cols;
    const centerCol = (cols - 1) / 2;

    ctx.save();
    ctx.beginPath();
    for (let c = 0; c < cols; c++) {
      const distFromCenter = Math.abs(c - centerCol) / centerCol;
      const delay = distFromCenter * 0.28;
      const localE = clamp01((e - delay) / (1 - 0.28));
      if (localE <= 0.005) continue;
      const x = c * colW;
      const dropH = localE * (H + 90);
      ctx.moveTo(x - 1, 0);
      ctx.lineTo(x + colW + 1, 0);
      ctx.lineTo(x + colW + 1, dropH - 36);
      ctx.lineTo(x + colW * 0.5, dropH);
      ctx.lineTo(x - 1, dropH - 36);
      ctx.closePath();
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "prism_spectrum_shutter") {
    const e = easeInOutCubic(t);
    drawPrev();
    const panes = 6;
    const span = (W + H * 0.35) / panes;

    ctx.save();
    ctx.beginPath();
    for (let p = 0; p <= panes; p++) {
      const delay = (p / panes) * 0.22;
      const localE = clamp01((e - delay) / (1 - 0.22));
      if (localE <= 0.005) continue;
      const baseX = p * span - H * 0.18;
      const wPane = localE * (span + 6);
      ctx.moveTo(baseX, 0);
      ctx.lineTo(baseX + wPane, 0);
      ctx.lineTo(baseX + wPane + H * 0.22, H);
      ctx.lineTo(baseX + H * 0.22, H);
      ctx.closePath();
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "pointed_mihrab_arch_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const archHalfW = e * W * 1.22;
    const archTopY = cy - e * H * 0.92;
    const archBottomY = cy + e * H * 0.88;
    const shoulderY = archTopY + (archBottomY - archTopY) * 0.36;

    const buildMihrabPath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - archHalfW, archBottomY);
      ctx.lineTo(cx - archHalfW, shoulderY);
      ctx.quadraticCurveTo(cx - archHalfW * 0.92, archTopY + (shoulderY - archTopY) * 0.25, cx, archTopY);
      ctx.quadraticCurveTo(cx + archHalfW * 0.92, archTopY + (shoulderY - archTopY) * 0.25, cx + archHalfW, shoulderY);
      ctx.lineTo(cx + archHalfW, archBottomY);
      ctx.closePath();
    };

    if (archHalfW > 0.5) {
      ctx.save();
      buildMihrabPath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    if (archHalfW > 2) {
      strokeOpticalGoldRim(buildMihrabPath, smoothBell(t) * 0.90);
    }
    return;
  }

  if (transition === "hexagonal_girih_lattice_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 6;
    const rows = 10;
    const cellW = W / cols;
    const cellH = H / rows;
    const maxR = Math.hypot(cellW, cellH) * 0.76;

    ctx.save();
    ctx.beginPath();
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const cx = c * cellW + (r % 2 === 1 ? cellW * 0.5 : 0);
        const cy = r * cellH;
        const waveDelay = (c / cols) * 0.24 + (r / rows) * 0.22;
        const localE = clamp01((e - waveDelay) / (1 - 0.46));
        if (localE <= 0.01) continue;
        const rad = localE * maxR;
        for (let k = 0; k < 6; k++) {
          const ang = -Math.PI / 2 + (k * Math.PI) / 3;
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "twin_curtain_pillar_parting") {
    const e = easeInOutQuart(t);
    drawNext();
    const split = e * W * 0.56;
    if (split < W * 0.52) {
      const leftW = Math.max(0, W * 0.5 - split);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, leftW, H);
      ctx.clip();
      ctx.translate(-split * 0.65, 0);
      drawPrev();
      ctx.restore();

      const rightX = Math.min(W, W * 0.5 + split);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rightX, 0, Math.max(0, W - rightX), H);
      ctx.clip();
      ctx.translate(split * 0.65, 0);
      drawPrev();
      ctx.restore();

      const trimAlpha = smoothBell(t) * 0.88;
      if (trimAlpha > 0.01) {
        const sc = Math.max(0.2, W / 1080);
        ctx.save();
        ctx.fillStyle = `rgba(10, 14, 24, ${(trimAlpha * 0.55).toFixed(3)})`;
        ctx.fillRect(leftW - 14 * sc, 0, 14 * sc, H);
        ctx.fillRect(rightX, 0, 14 * sc, H);
        ctx.restore();
        strokeOpticalGoldRim(() => {
          ctx.beginPath();
          ctx.moveTo(leftW, 0);
          ctx.lineTo(leftW, H);
          ctx.moveTo(rightX, 0);
          ctx.lineTo(rightX, H);
        }, trimAlpha, 0.9);
      }
    }
    return;
  }

  if (transition === "radial_sunbeam_fan_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const blades = 8;
    const stepAng = (Math.PI * 2) / blades;
    const maxR = Math.hypot(W, H) * 1.15;
    const cx = W * 0.5;
    const cy = H * 0.62;

    if (e > 0.002) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < blades; i++) {
        const a0 = i * stepAng - Math.PI * 0.5;
        const sweep = stepAng * e * 1.04;
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, a0, a0 + sweep);
        ctx.closePath();
      }
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const flareAlpha = smoothBell(t) * 0.52;
    if (flareAlpha > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, W * 0.65);
      g.addColorStop(0, `rgba(255, 242, 198, ${flareAlpha.toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 242, 198, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "match_cut_circle") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.06;
    const r = e * maxR;
    if (r > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.46, r, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    if (r > 2) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.46, r, 0, Math.PI * 2);
      }, smoothBell(t) * 0.88);
    }
    return;
  }

  if (transition === "arch_door_wipe") {
    const e = easeInOutQuart(t);
    drawPrev();
    const archW = W * (e * 1.38);
    const archH = H * (e * 1.42);
    const cx = W * 0.5;
    const baseY = H;
    const topY = baseY - archH;

    const traceArchDoor = () => {
      ctx.beginPath();
      ctx.moveTo(cx - archW * 0.5, baseY + 4);
      ctx.lineTo(cx - archW * 0.5, topY + archW * 0.42);
      ctx.quadraticCurveTo(cx - archW * 0.48, topY + archW * 0.1, cx, topY);
      ctx.quadraticCurveTo(cx + archW * 0.48, topY + archW * 0.1, cx + archW * 0.5, topY + archW * 0.42);
      ctx.lineTo(cx + archW * 0.5, baseY + 4);
    };

    if (archW > 0.5 && archH > 0.5) {
      ctx.save();
      traceArchDoor();
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    if (archW > 2) {
      strokeOpticalGoldRim(traceArchDoor, smoothBell(t) * 0.90);
    }
    return;
  }

  if (transition === "light_flare_bloom") {
    const swell = smoothBell(t);
    const mixU = easeInOutCubic(clamp01((t - 0.16) / 0.68));
    drawPrev();
    if (mixU > 0.005) {
      ctx.save();
      ctx.globalAlpha = mixU;
      drawNext();
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const flare = ctx.createRadialGradient(
      W * (0.25 + t * 0.5),
      H * 0.42,
      20,
      W * 0.5,
      H * 0.46,
      H * 0.78,
    );
    flare.addColorStop(0, `rgba(255, 246, 214, ${Math.min(0.95, swell * 0.94).toFixed(3)})`);
    flare.addColorStop(0.45, `rgba(243, 209, 121, ${(swell * 0.54).toFixed(3)})`);
    flare.addColorStop(1, "rgba(243, 209, 121, 0)");
    ctx.fillStyle = flare;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return;
  }

  if (transition === "shadow_curtain_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const sweepX = -W * 0.35 + e * (W * 1.75);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sweepX, 0);
    ctx.lineTo(sweepX - W * 0.28, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.clip();
    drawNext();
    ctx.restore();

    // Soft dark shadow band traveling along the diagonal cut
    const bandAlpha = smoothBell(t) * 0.62;
    if (bandAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(6, 9, 16, ${bandAlpha.toFixed(3)})`;
      ctx.lineWidth = 96;
      ctx.beginPath();
      ctx.moveTo(sweepX, -40);
      ctx.lineTo(sweepX - W * 0.28, H + 40);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "whip_vertical_rise") {
    const e = easeInOutQuart(t);
    const speedPeak = smoothBell(t);
    ctx.save();
    ctx.translate(0, -e * H);
    drawPrev();
    ctx.restore();

    ctx.save();
    ctx.translate(0, (1 - e) * H);
    drawNext();
    ctx.restore();

    if (speedPeak > 0.05) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 240, 205, ${(speedPeak * 0.22).toFixed(3)})`;
      ctx.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        const sx = (i + 0.5) * (W / 12);
        const sy = (i * 173) % H;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 180 * speedPeak);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  if (transition === "ink_paper_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bands = 12;
    const bandH = H / bands;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < bands; i++) {
      const stagger = (i % 3) * 0.09 + Math.floor(i / 3) * 0.04;
      const localE = clamp01((e - stagger * 0.45) / (1 - stagger * 0.45));
      const bw = W * localE;
      const bx = i % 2 === 0 ? 0 : W - bw;
      ctx.rect(bx, i * bandH - 1, bw, bandH + 2);
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "split_shutter_open") {
    const e = easeInOutQuart(t);
    drawNext();
    const halfW = (W * 0.5) * (1 - e);
    if (halfW > 1) {
      // Left curtain sliding left
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, halfW, H);
      ctx.clip();
      ctx.translate(-e * W * 0.5, 0);
      drawPrev();
      ctx.restore();

      // Right curtain sliding right
      ctx.save();
      ctx.beginPath();
      ctx.rect(W - halfW, 0, halfW, H);
      ctx.clip();
      ctx.translate(e * W * 0.5, 0);
      drawPrev();
      ctx.restore();
    }
    const seamAlpha = smoothBell(t) * 0.65;
    if (seamAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = seamAlpha;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(halfW, 0);
      ctx.lineTo(halfW, H);
      ctx.moveTo(W - halfW, 0);
      ctx.lineTo(W - halfW, H);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "diagonal_light_slice") {
    const e = easeInOutCubic(t);
    drawPrev();
    const slant = H * 0.55;
    const margin = Math.max(2, W * 0.02);
    const diagSpan = W + slant + margin * 2;
    const cutX = -slant - margin + e * diagSpan;
    if (cutX + slant > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.max(0, cutX + slant), 0);
      ctx.lineTo(cutX, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const beamAlpha = smoothBell(t) * 0.85;
    if (beamAlpha > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = accent;
      ctx.globalAlpha = beamAlpha;
      ctx.lineWidth = Math.max(4, W * 0.022);
      ctx.beginPath();
      ctx.moveTo(cutX + slant, -20);
      ctx.lineTo(cutX, H + 20);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "zoom_portal_dive") {
    const e = easeInOutQuart(t);
    // Outgoing scene zooms forward and fades, incoming scene emerges cleanly from focal center
    const prevScale = 1 + e * 0.42;
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(prevScale, prevScale);
    ctx.translate(-W * 0.5, -H * 0.5);
    drawPrev();
    ctx.restore();

    const nextScale = 0.86 + e * 0.14;
    ctx.save();
    ctx.globalAlpha = easeInOutCubic(t);
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(nextScale, nextScale);
    ctx.translate(-W * 0.5, -H * 0.5);
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "vertical_blinds_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const slats = 8;
    const slatW = W / slats;
    ctx.save();
    ctx.beginPath();
    let hasVisibleSlat = false;
    for (let i = 0; i < slats; i++) {
      const delay = (i / slats) * 0.34;
      const localE = clamp01((e - delay) / (1 - delay));
      const w = slatW * localE;
      if (w > 0.5) {
        hasVisibleSlat = true;
        ctx.rect(i * slatW, 0, w + 1, H);
      }
    }
    if (hasVisibleSlat) {
      ctx.clip();
      drawNext();
    }
    ctx.restore();
    return;
  }

  if (transition === "radial_clock_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W, H);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.5);
    ctx.arc(W * 0.5, H * 0.5, maxR, -Math.PI / 2, -Math.PI / 2 + e * Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawNext();
    ctx.restore();

    const edgeAlpha = smoothBell(t) * 0.65;
    if (edgeAlpha > 0.02) {
      const ang = -Math.PI / 2 + e * Math.PI * 2;
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = edgeAlpha;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, H * 0.5);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * maxR, H * 0.5 + Math.sin(ang) * maxR);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "checker_mosaic_fade") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 6;
    const rows = 10;
    const cw = W / cols;
    const ch = H / rows;
    ctx.save();
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const order = ((r + c) / (rows + cols - 2)) * 0.55;
        const localE = clamp01((e - order) / (1 - order));
        if (localE > 0.01) {
          const w = cw * localE;
          const h = ch * localE;
          ctx.rect(c * cw + (cw - w) * 0.5, r * ch + (ch - h) * 0.5, w + 1, h + 1);
        }
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "curtain_drop_reveal") {
    const e = easeInOutQuart(t);
    drawPrev();
    const dropH = e * H;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, dropH);
    ctx.clip();
    drawNext();
    ctx.restore();

    const rimAlpha = smoothBell(t) * 0.72;
    if (rimAlpha > 0.02) {
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.fillRect(0, dropH - 6, W, 12);
      ctx.restore();
    }
    return;
  }

  if (transition === "horizon_split_lift") {
    const e = easeInOutQuart(t);
    drawNext();
    const halfH = (H * 0.5) * (1 - e);
    if (halfH > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, halfH);
      ctx.clip();
      ctx.translate(0, -e * H * 0.5);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, H - halfH, W, halfH);
      ctx.clip();
      ctx.translate(0, e * H * 0.5);
      drawPrev();
      ctx.restore();
    }
    return;
  }

  if (transition === "diamond_iris_open") {
    const e = easeInOutCubic(t);
    drawPrev();
    const rx = e * W * 1.15;
    const ry = e * H * 1.15;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.5 - ry);
    ctx.lineTo(W * 0.5 + rx, H * 0.5);
    ctx.lineTo(W * 0.5, H * 0.5 + ry);
    ctx.lineTo(W * 0.5 - rx, H * 0.5);
    ctx.closePath();
    ctx.clip();
    drawNext();
    ctx.restore();

    const rimAlpha = smoothBell(t) * 0.7;
    if (rimAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, H * 0.5 - ry);
      ctx.lineTo(W * 0.5 + rx, H * 0.5);
      ctx.lineTo(W * 0.5, H * 0.5 + ry);
      ctx.lineTo(W * 0.5 - rx, H * 0.5);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "wave_ripple_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const waveAmp = W * 0.08;
    const frontX = -waveAmp - 2 + e * (W + waveAmp * 2 + 4);
    if (frontX + waveAmp > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const stepY = Math.max(8, H / 30);
      for (let y = 0; y <= H + stepY; y += stepY) {
        const cy = Math.min(H, y);
        const wave = Math.sin((cy / Math.max(1, H)) * Math.PI * 5 + t * Math.PI * 3) * waveAmp;
        ctx.lineTo(Math.max(0, frontX + wave), cy);
      }
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "octagonal_star_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.28;
    const outerR = e * maxR;
    const innerR = outerR * 0.74;
    const rot = (1 - e) * 0.35;

    const buildStarPath = () => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = rot + (i * Math.PI) / 8;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = W * 0.5 + Math.cos(ang) * r;
        const py = H * 0.48 + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (outerR > 0.5) {
      ctx.save();
      buildStarPath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const rimAlpha = smoothBell(t) * 0.74;
    if (rimAlpha > 0.02 && outerR > 2) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = rimAlpha;
      ctx.lineWidth = 8;
      buildStarPath();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "double_arch_portal_open") {
    const e = easeInOutQuart(t);
    drawNext();
    const doorOffset = e * W * 0.54;
    if (doorOffset < W * 0.52) {
      // Left sculpted sanctuary door panel swinging open
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - doorOffset), H);
      ctx.clip();
      ctx.translate(-doorOffset, 0);
      drawPrev();
      ctx.restore();

      // Right sculpted sanctuary door panel swinging open
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + doorOffset), 0, Math.max(0, W * 0.5 - doorOffset), H);
      ctx.clip();
      ctx.translate(doorOffset, 0);
      drawPrev();
      ctx.restore();
    }

    // Volumetric center light bloom pouring between the parting portal doors
    const bloomAlpha = smoothBell(t) * 0.68;
    if (bloomAlpha > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const portalGlow = ctx.createRadialGradient(W * 0.5, H * 0.48, 16, W * 0.5, H * 0.48, W * 0.68);
      portalGlow.addColorStop(0, `rgba(255, 245, 204, ${bloomAlpha.toFixed(3)})`);
      portalGlow.addColorStop(1, "rgba(255, 245, 204, 0)");
      ctx.fillStyle = portalGlow;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "diagonal_prism_shutter") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bands = 7;
    const stepX = (W + H * 0.4) / bands;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < bands; i++) {
      const delay = (i / bands) * 0.36;
      const localE = clamp01((e - delay) / (1 - delay));
      const wBand = stepX * localE;
      if (wBand > 1) {
        const x0 = i * stepX - H * 0.2;
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + wBand + 2, 0);
        ctx.lineTo(x0 + wBand + H * 0.2 + 2, H);
        ctx.lineTo(x0 + H * 0.2, H);
        ctx.closePath();
      }
    }
    ctx.clip();
    drawNext();
    ctx.restore();
    return;
  }

  if (transition === "sand_wind_drift_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const duneAmp = H * 0.04;
    const frontY = H + duneAmp + 2 - e * (H + duneAmp * 2 + 4);
    if (frontY - duneAmp < H) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, H);
      const stepX = Math.max(8, W / 20);
      for (let x = 0; x <= W + stepX; x += stepX) {
        const cx = Math.min(W, x);
        const duneWave = Math.sin((cx / Math.max(1, W)) * Math.PI * 3.2 + t * Math.PI * 2.5) * duneAmp;
        ctx.lineTo(cx, Math.min(H, frontY + duneWave));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const dustAlpha = smoothBell(t) * 0.48;
    if (dustAlpha > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const dustBand = H * 0.05;
      const dustG = ctx.createLinearGradient(0, frontY - dustBand, 0, frontY + dustBand);
      dustG.addColorStop(0, "rgba(243, 209, 121, 0)");
      dustG.addColorStop(0.5, `rgba(243, 209, 121, ${dustAlpha.toFixed(3)})`);
      dustG.addColorStop(1, "rgba(243, 209, 121, 0)");
      ctx.fillStyle = dustG;
      ctx.fillRect(0, frontY - dustBand, W, dustBand * 2);
      ctx.restore();
    }
    return;
  }

  if (transition === "olive_oil_gold_wash") {
    const e = easeInOutCubic(t);
    drawPrev();
    const waveAmp = H * 0.032;
    const frontY = -waveAmp - 2 + e * (H + waveAmp * 2 + 4);
    if (frontY + waveAmp > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      const stepX = Math.max(10, W / 24);
      for (let x = W; x >= -stepX; x -= stepX) {
        const cx = Math.max(0, x);
        const ripple = Math.sin((cx / Math.max(1, W)) * Math.PI * 3.0 + t * Math.PI * 2.0) * waveAmp * smoothBell(t);
        ctx.lineTo(cx, Math.max(0, Math.min(H, frontY + ripple)));
      }
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }

    const oilGlow = smoothBell(t) * 0.56;
    if (oilGlow > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandH = H * 0.075;
      const g = ctx.createLinearGradient(0, frontY - bandH, 0, frontY + bandH);
      g.addColorStop(0, "rgba(255, 224, 130, 0)");
      g.addColorStop(0.45, `rgba(255, 236, 174, ${(oilGlow * 0.85).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 184, 65, ${oilGlow.toFixed(3)})`);
      g.addColorStop(1, "rgba(245, 184, 65, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, frontY - bandH, W, bandH * 2);
      ctx.restore();
    }
    return;
  }

  if (transition === "lantern_radial_iris_bloom") {
    const e = easeInOutQuart(t);
    drawPrev();
    const maxR = Math.hypot(W * 0.5, H * 0.5) * 1.12;
    const rad = e * maxR;
    const cx = W * 0.5;
    const cy = H * 0.48;
    const buildLanternPath = (radius: number) => {
      ctx.beginPath();
      const pts = 16;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5;
        const lobe = i % 2 === 0 ? 1.0 : 0.84;
        const r = radius * lobe;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      buildLanternPath(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.65;
    if (rimA > 0.01 && rad > 4 && rad < maxR * 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 232, 156, ${rimA.toFixed(3)})`;
      ctx.lineWidth = 10;
      buildLanternPath(rad);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "mihrab_triple_veil_part") {
    const e = easeInOutQuart(t);
    drawNext();
    const shift = e * (W * 0.56);
    if (shift < W * 0.54) {
      // Left & right arched sanctuary curtains parting cleanly from center
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(-shift * 0.55, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + shift), 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(shift * 0.55, 0);
      drawPrev();
      ctx.restore();
    }
    const veilGlow = smoothBell(t) * 0.58;
    if (veilGlow > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const mg = ctx.createRadialGradient(W * 0.5, H * 0.44, 18, W * 0.5, H * 0.44, W * 0.62);
      mg.addColorStop(0, `rgba(255, 248, 214, ${veilGlow.toFixed(3)})`);
      mg.addColorStop(0.55, `rgba(243, 209, 121, ${(veilGlow * 0.42).toFixed(3)})`);
      mg.addColorStop(1, "rgba(243, 209, 121, 0)");
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "andalusian_star_filigree_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.18;
    const rad = e * maxR;
    const traceStar = (radius: number) => {
      ctx.beginPath();
      const pts = 24;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + (1 - e) * 0.28;
        const lobe = i % 2 === 0 ? 1.0 : 0.80;
        const r = radius * lobe;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.68;
    if (rimA > 0.01 && rad > 4 && rad < maxR * 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 236, 168, ${rimA.toFixed(3)})`;
      ctx.lineWidth = 12;
      traceStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 252, 230, ${(rimA * 0.85).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      traceStar(rad);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "celestial_crescent_veil_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const arcBow = W * 0.14;
    const frontX = -arcBow - 4 + e * (W + arcBow * 2 + 8);
    if (frontX + arcBow > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(frontX, 0);
      ctx.quadraticCurveTo(frontX + arcBow * smoothBell(t), H * 0.5, frontX, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const veilA = smoothBell(t) * 0.56;
    if (veilA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandW = W * 0.12;
      const g = ctx.createLinearGradient(frontX - bandW, 0, frontX + bandW, 0);
      g.addColorStop(0, "rgba(255, 234, 162, 0)");
      g.addColorStop(0.5, `rgba(255, 246, 206, ${veilA.toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 234, 162, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(frontX - bandW, 0, bandW * 2, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "courtyard_arch_column_part") {
    const e = easeInOutQuart(t);
    drawNext();
    const shift = e * (W * 0.54);
    if (shift < W * 0.52) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(-shift * 0.45, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + shift), 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(shift * 0.45, 0);
      drawPrev();
      ctx.restore();
    }
    const spillA = smoothBell(t) * 0.54;
    if (spillA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const colG = ctx.createLinearGradient(W * 0.5 - 120, 0, W * 0.5 + 120, 0);
      colG.addColorStop(0, "rgba(255, 240, 186, 0)");
      colG.addColorStop(0.5, `rgba(255, 248, 214, ${spillA.toFixed(3)})`);
      colG.addColorStop(1, "rgba(255, 240, 186, 0)");
      ctx.fillStyle = colG;
      ctx.fillRect(W * 0.5 - 120, 0, 240, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "qandil_lantern_bloom_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.5, H * 0.54) * 1.2;
    const rad = e * maxR;
    const traceQandil = (radius: number) => {
      ctx.beginPath();
      const sides = 8;
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2 - Math.PI * 0.5;
        const px = cx + Math.cos(a) * radius * 0.94;
        const py = cy + Math.sin(a) * radius * 1.06;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceQandil(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && rad > 4 && rad < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceQandil(rad), rimA, 1.05);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_vault_curtain_reveal") {
    const e = easeInOutQuart(t);
    drawNext();
    const gap = e * (W * 0.54);
    if (gap < W * 0.52) {
      // Left scalloped muqarnas vault curtain gliding smoothly left
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.max(0, W * 0.5 - gap), 0);
      for (let s = 1; s <= 4; s++) {
        const yMid = ((s - 0.5) / 4) * H;
        const yEnd = (s / 4) * H;
        const archOut = Math.sin(e * Math.PI) * 34;
        ctx.quadraticCurveTo(Math.max(0, W * 0.5 - gap - archOut), yMid, Math.max(0, W * 0.5 - gap), yEnd);
      }
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.translate(-gap * 0.38, 0);
      drawPrev();
      ctx.restore();

      // Right scalloped muqarnas vault curtain gliding smoothly right
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W, 0);
      ctx.lineTo(Math.min(W, W * 0.5 + gap), 0);
      for (let s = 1; s <= 4; s++) {
        const yMid = ((s - 0.5) / 4) * H;
        const yEnd = (s / 4) * H;
        const archOut = Math.sin(e * Math.PI) * 34;
        ctx.quadraticCurveTo(Math.min(W, W * 0.5 + gap + archOut), yMid, Math.min(W, W * 0.5 + gap), yEnd);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.clip();
      ctx.translate(gap * 0.38, 0);
      drawPrev();
      ctx.restore();
    }
    const spillA = smoothBell(t) * 0.56;
    if (spillA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const vg = ctx.createLinearGradient(W * 0.5 - 140, 0, W * 0.5 + 140, 0);
      vg.addColorStop(0, "rgba(255, 238, 178, 0)");
      vg.addColorStop(0.5, `rgba(255, 248, 214, ${spillA.toFixed(3)})`);
      vg.addColorStop(1, "rgba(255, 238, 178, 0)");
      ctx.fillStyle = vg;
      ctx.fillRect(W * 0.5 - 140, 0, 280, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "calligraphy_gold_ribbon_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const slant = W * 0.20;
    const sweepX = -slant - 8 + e * (W + slant * 2 + 16);
    if (sweepX + slant > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sweepX + slant * 0.5, 0);
      ctx.bezierCurveTo(
        sweepX + slant * 0.9,
        H * 0.33,
        sweepX - slant * 0.4,
        H * 0.67,
        sweepX - slant * 0.5,
        H,
      );
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const ribbonA = smoothBell(t) * 0.62;
    if (ribbonA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 234, 152, ${(ribbonA * 0.72).toFixed(3)})`;
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(sweepX + slant * 0.5, 0);
      ctx.bezierCurveTo(
        sweepX + slant * 0.9,
        H * 0.33,
        sweepX - slant * 0.4,
        H * 0.67,
        sweepX - slant * 0.5,
        H,
      );
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 250, 224, ${ribbonA.toFixed(3)})`;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mashrabiya_lattice_shutter_part") {
    const e = easeInOutQuart(t);
    drawNext();
    const gap = e * (W * 0.54);
    if (gap < W * 0.52) {
      // Left geometric carved mashrabiya shutter parting smoothly left
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - gap), H);
      ctx.clip();
      ctx.translate(-gap * 0.34, 0);
      drawPrev();
      ctx.restore();

      // Right geometric carved mashrabiya shutter parting smoothly right
      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + gap), 0, Math.max(0, W * 0.5 - gap), H);
      ctx.clip();
      ctx.translate(gap * 0.34, 0);
      drawPrev();
      ctx.restore();
    }
    const spillA = smoothBell(t) * 0.58;
    if (spillA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createLinearGradient(W * 0.5 - 150, 0, W * 0.5 + 150, 0);
      sg.addColorStop(0, "rgba(255, 236, 172, 0)");
      sg.addColorStop(0.5, `rgba(255, 248, 218, ${spillA.toFixed(3)})`);
      sg.addColorStop(1, "rgba(255, 236, 172, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(W * 0.5 - 150, 0, 300, H);
      // Subtle warm golden geometric seam accent along the parting edges
      ctx.strokeStyle = `rgba(255, 234, 152, ${(spillA * 0.85).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(Math.max(0, W * 0.5 - gap), 0);
      ctx.lineTo(Math.max(0, W * 0.5 - gap), H);
      ctx.moveTo(Math.min(W, W * 0.5 + gap), 0);
      ctx.lineTo(Math.min(W, W * 0.5 + gap), H);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "mihrab_golden_arch_bloom") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.54, H * 0.56) * 1.24;
    const r = e * maxR;
    const traceMihrab = (rad: number) => {
      const halfW = rad * 0.88;
      const topY = cy - rad * 1.15;
      const springY = cy - rad * 0.25;
      const botY = cy + rad * 1.05;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, botY);
      ctx.lineTo(cx - halfW, springY);
      ctx.quadraticCurveTo(cx - halfW, topY + rad * 0.25, cx, topY);
      ctx.quadraticCurveTo(cx + halfW, topY + rad * 0.25, cx + halfW, springY);
      ctx.lineTo(cx + halfW, botY);
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceMihrab(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && r > 4 && r < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceMihrab(r), rimA, 1.08);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "astrolabe_ring_celestial_sweep") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.55, H * 0.58) * 1.22;
    const rad = e * maxR;
    const traceRing = (radius: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceRing(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && rad > 6 && rad < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceRing(rad), rimA, 1.04);
      // Secondary concentric brass astrolabe meridian arc
      strokeOpticalGoldRim(() => traceRing(rad * 0.86), rimA * 0.42, 0.7);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mashrabiya_lattice_bloom") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.72;
    const r = e * maxR;
    if (r > 1) {
      ctx.save();
      ctx.beginPath();
      const pts = 16;
      for (let i = 0; i <= pts; i++) {
        const ang = (i / pts) * Math.PI * 2 - Math.PI * 0.5;
        const rad = i % 2 === 0 ? r : r * (0.80 + 0.20 * e);
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.58;
    if (rimA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 232, 148, ${rimA.toFixed(3)})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      const pts = 16;
      for (let i = 0; i <= pts; i++) {
        const ang = (i / pts) * Math.PI * 2 - Math.PI * 0.5;
        const rad = i % 2 === 0 ? r : r * (0.80 + 0.20 * e);
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mihrab_golden_curtain_part") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfOpen = e * (W * 0.54);
    if (halfOpen > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfOpen, 0, halfOpen * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const veilA = smoothBell(t) * 0.56;
    if (veilA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const side of [-1, 1]) {
        const edgeX = W * 0.5 + side * halfOpen;
        const lg = ctx.createLinearGradient(edgeX - 68, 0, edgeX + 68, 0);
        lg.addColorStop(0, "rgba(255, 224, 134, 0)");
        lg.addColorStop(0.5, `rgba(255, 244, 198, ${veilA.toFixed(3)})`);
        lg.addColorStop(1, "rgba(255, 224, 134, 0)");
        ctx.fillStyle = lg;
        ctx.fillRect(edgeX - 68, 0, 136, H);
      }
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_meridian_arc_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const arcX = -W * 0.24 + e * (W * 1.48);
    if (arcX + W * 0.22 > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(arcX, 0);
      ctx.quadraticCurveTo(arcX + W * 0.22, H * 0.5, arcX, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const arcA = smoothBell(t) * 0.60;
    if (arcA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 232, 146, ${(arcA * 0.72).toFixed(3)})`;
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(arcX, 0);
      ctx.quadraticCurveTo(arcX + W * 0.22, H * 0.5, arcX, H);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 250, 224, ${arcA.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_dome_petal_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.5, H * 0.55) * 1.18;
    const rad = e * maxR;
    const traceDome = (radius: number) => {
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2 - Math.PI * 0.5 + (1 - e) * 0.24;
        const r = radius * (1 + 0.06 * Math.cos(a * 16));
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceDome(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.64;
    if (rimA > 0.01 && rad > 4 && rad < maxR * 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 234, 158, ${rimA.toFixed(3)})`;
      ctx.lineWidth = 11;
      traceDome(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 252, 232, ${(rimA * 0.85).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      traceDome(rad);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "qibla_arch_golden_curtain") {
    const e = easeInOutQuart(t);
    drawNext();
    const shift = e * (W * 0.54);
    if (shift < W * 0.52) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(-shift * 0.42, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + shift), 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(shift * 0.42, 0);
      drawPrev();
      ctx.restore();
    }
    const spillA = smoothBell(t) * 0.58;
    if (spillA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const qg = ctx.createRadialGradient(W * 0.5, H * 0.42, 16, W * 0.5, H * 0.42, W * 0.58);
      qg.addColorStop(0, `rgba(255, 250, 218, ${spillA.toFixed(3)})`);
      qg.addColorStop(0.5, `rgba(245, 199, 107, ${(spillA * 0.40).toFixed(3)})`);
      qg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = qg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_star_veil_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const bow = W * 0.16;
    const frontX = -bow - 4 + e * (W + bow * 2 + 8);
    if (frontX + bow > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(frontX, 0);
      ctx.quadraticCurveTo(frontX + bow * smoothBell(t), H * 0.5, frontX, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const flareA = smoothBell(t) * 0.56;
    if (flareA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const fg = ctx.createRadialGradient(frontX, H * 0.48, 8, frontX, H * 0.48, W * 0.28);
      fg.addColorStop(0, `rgba(255, 250, 224, ${flareA.toFixed(3)})`);
      fg.addColorStop(0.5, `rgba(245, 199, 107, ${(flareA * 0.36).toFixed(3)})`);
      fg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "lantern_halo_bloom_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.45;
    const maxR = Math.hypot(W * 0.5, H * 0.58) * 1.15;
    const rad = e * maxR;
    if (rad > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const bloomA = smoothBell(t) * 0.58;
    if (bloomA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bg = ctx.createRadialGradient(cx, cy, Math.max(8, rad * 0.5), cx, cy, Math.max(64, rad * 1.18));
      bg.addColorStop(0, `rgba(255, 252, 224, ${(bloomA * 0.52).toFixed(3)})`);
      bg.addColorStop(0.65, `rgba(245, 199, 107, ${(bloomA * 0.38).toFixed(3)})`);
      bg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "zellige_mosaic_diamond_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.58) * 1.46;
    const rad = e * maxR;
    const traceZellige = (r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.18;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceZellige(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && rad > 6 && rad < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceZellige(rad), rimA, 1.06);
      strokeOpticalGoldRim(() => traceZellige(rad * 0.88), rimA * 0.40, 0.72);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "minaret_vertical_dawn_part") {
    const e = easeInOutQuart(t);
    drawNext();
    const gap = e * (W * 0.56);
    if (gap < W * 0.54) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - gap), H);
      ctx.clip();
      ctx.translate(-gap * 0.30, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + gap), 0, Math.max(0, W * 0.5 - gap), H);
      ctx.clip();
      ctx.translate(gap * 0.30, 0);
      drawPrev();
      ctx.restore();
    }
    const glowA = smoothBell(t) * 0.60;
    if (glowA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const dg = ctx.createLinearGradient(W * 0.5 - 165, 0, W * 0.5 + 165, 0);
      dg.addColorStop(0, "rgba(255, 224, 178, 0)");
      dg.addColorStop(0.5, `rgba(255, 248, 226, ${glowA.toFixed(3)})`);
      dg.addColorStop(1, "rgba(255, 224, 178, 0)");
      ctx.fillStyle = dg;
      ctx.fillRect(W * 0.5 - 165, 0, 330, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_astrolabe_meridian_wipe") {
    const e = easeInOutQuart(t);
    drawPrev();
    const sweepX = -W * 0.25 + e * (W * 1.55);
    const bulge = W * 0.24;
    const traceArc = (xPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(xPos, 0);
      ctx.quadraticCurveTo(xPos + bulge, H * 0.5, xPos, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceArc(sweepX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && e > 0.01 && e < 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 244, 198, ${rimA.toFixed(3)})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sweepX, 0);
      ctx.quadraticCurveTo(sweepX + bulge, H * 0.5, sweepX, H);
      ctx.stroke();

      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.55).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sweepX - 24, 0);
      ctx.quadraticCurveTo(sweepX + bulge - 24, H * 0.5, sweepX - 24, H);
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "saff_colonnade_light_curtain") {
    const e = easeInOutQuart(t);
    drawNext();
    const shift = e * (W * 0.56);
    if (shift < W * 0.52) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(-shift * 0.36, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(W, W * 0.5 + shift), 0, Math.max(0, W * 0.5 - shift), H);
      ctx.clip();
      ctx.translate(shift * 0.36, 0);
      drawPrev();
      ctx.restore();
    }
    const bellA = smoothBell(t);
    if (bellA > 0.008) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft twin colonnade golden rim pillars flanking the parting light seam
      const leftEdge = Math.max(0, W * 0.5 - shift);
      const rightEdge = Math.min(W, W * 0.5 + shift);
      const colGrad = ctx.createRadialGradient(W * 0.5, H * 0.44, 18, W * 0.5, H * 0.44, W * 0.54);
      colGrad.addColorStop(0, `rgba(255, 250, 220, ${(bellA * 0.44).toFixed(3)})`);
      colGrad.addColorStop(0.55, `rgba(245, 199, 107, ${(bellA * 0.24).toFixed(3)})`);
      colGrad.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = colGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = `rgba(255, 240, 185, ${(bellA * 0.52).toFixed(3)})`;
      ctx.fillRect(leftEdge - 6, 0, 10, H);
      ctx.fillRect(rightEdge - 4, 0, 10, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "astrolabe_celestial_ring_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.47;
    const maxR = Math.hypot(W * 0.5, H * 0.56) * 1.16;
    const rad = e * maxR;
    const traceAstrolabe = (radius: number) => {
      ctx.beginPath();
      const steps = 72;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2 - Math.PI * 0.5 + (1 - e) * 0.34;
        const r = radius * (1 + 0.042 * Math.cos(a * 12));
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceAstrolabe(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const ringA = smoothBell(t) * 0.62;
    if (ringA > 0.008 && rad > 4 && rad < maxR * 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(248, 214, 128, ${ringA.toFixed(3)})`;
      ctx.lineWidth = 9;
      traceAstrolabe(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 250, 232, ${(ringA * 0.72).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (transition === "kufic_ribbon_diagonal_veil") {
    const e = easeInOutCubic(t);
    drawPrev();
    const slant = W * 0.24;
    const frontX = -slant - 4 + e * (W + slant * 2 + 8);
    if (frontX + slant > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(frontX + slant * 0.5, 0);
      ctx.lineTo(frontX - slant * 0.5, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const ribbonA = smoothBell(t) * 0.58;
    if (ribbonA > 0.008) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandW = 110;
      const rg = ctx.createLinearGradient(frontX - bandW, 0, frontX + bandW, 0);
      rg.addColorStop(0, "rgba(245, 199, 107, 0)");
      rg.addColorStop(0.5, `rgba(255, 248, 216, ${ribbonA.toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(frontX + slant * 0.5 - bandW, 0);
      ctx.lineTo(frontX + slant * 0.5 + bandW, 0);
      ctx.lineTo(frontX - slant * 0.5 + bandW, H);
      ctx.lineTo(frontX - slant * 0.5 - bandW, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (transition === "zellige_mosaic_bloom_wipe") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.56, H * 0.60) * 1.24;
    const outerR = e * maxR;
    const innerR = outerR * 0.78;
    const rot = (1 - e) * 0.22;
    const traceZellige = (rOut: number, rIn: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = rot + (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? rOut : rIn;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (outerR > 1) {
      ctx.save();
      traceZellige(outerR, innerR);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.68;
    if (rimA > 0.01 && outerR > 6 && outerR < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceZellige(outerR, innerR), rimA, 1.04);
      strokeOpticalGoldRim(() => traceZellige(outerR * 0.88, innerR * 0.88), rimA * 0.40, 0.72);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_eclipse_veil_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const arcX = W * (-0.28 + e * 1.56);
    const traceCrescentClip = (xPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(xPos, 0);
      ctx.quadraticCurveTo(xPos + 210, H * 0.5, xPos, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.001) {
      ctx.save();
      traceCrescentClip(arcX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(arcX, 0);
        ctx.quadraticCurveTo(arcX + 210, H * 0.5, arcX, H);
      }, rimA, 1.06);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "minaret_vertical_dawn_curtain") {
    const e = easeInOutCubic(t);
    drawPrev();
    const revealY = H * (1.06 - e * 1.12);
    const traceMinaretCurtain = (yPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, yPos + 54);
      ctx.quadraticCurveTo(W * 0.25, yPos + 14, W * 0.5, yPos - 68);
      ctx.quadraticCurveTo(W * 0.75, yPos + 14, W, yPos + 54);
      ctx.lineTo(W, H);
      ctx.closePath();
    };
    if (e > 0.001) {
      ctx.save();
      traceMinaretCurtain(revealY);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(0, revealY + 54);
        ctx.quadraticCurveTo(W * 0.25, revealY + 14, W * 0.5, revealY - 68);
        ctx.quadraticCurveTo(W * 0.75, revealY + 14, W, revealY + 54);
      }, rimA, 1.02);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "arabesque_rosette_petal_bloom") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.47;
    const maxR = Math.hypot(W * 0.58, H * 0.60) * 1.44;
    const rad = e * maxR;
    const traceRosette = (r: number) => {
      ctx.beginPath();
      const petals = 12;
      const steps = petals * 4;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
        const lobe = 0.86 + 0.14 * Math.cos(a * petals);
        const rr = r * lobe;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceRosette(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01 && rad > 8 && rad < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceRosette(rad), rimA, 1.08);
      strokeOpticalGoldRim(() => traceRosette(rad * 0.87), rimA * 0.44, 0.74);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sanctuary_twin_arch_slide") {
    const e = easeInOutQuart(t);
    drawNext();
    const open = e * (W * 0.56);
    if (open < W * 0.54) {
      const archLift = H * 0.12 * smoothBell(t);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.max(0, W * 0.5 - open), 0);
      ctx.quadraticCurveTo(Math.max(0, W * 0.5 - open - archLift * 0.45), H * 0.42, Math.max(0, W * 0.5 - open), H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.translate(-open * 0.34, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W, 0);
      ctx.lineTo(Math.min(W, W * 0.5 + open), 0);
      ctx.quadraticCurveTo(Math.min(W, W * 0.5 + open + archLift * 0.45), H * 0.42, Math.min(W, W * 0.5 + open), H);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.clip();
      ctx.translate(open * 0.34, 0);
      drawPrev();
      ctx.restore();
    }
    const seamA = smoothBell(t) * 0.64;
    if (seamA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(W * 0.5, H * 0.46, 12, W * 0.5, H * 0.46, W * 0.52);
      sg.addColorStop(0, `rgba(255, 250, 224, ${seamA.toFixed(3)})`);
      sg.addColorStop(0.55, `rgba(245, 199, 107, ${(seamA * 0.38).toFixed(3)})`);
      sg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "qalam_golden_diagonal_veil") {
    const e = easeInOutQuart(t);
    drawPrev();
    const slant = W * 0.42;
    const leadX = -slant - 12 + e * (W + slant * 2 + 24);
    const traceNib = (xPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(xPos + slant * 0.5, 0);
      ctx.lineTo(xPos - slant * 0.5, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceNib(leadX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const inkA = smoothBell(t) * 0.72;
    if (inkA > 0.01 && e > 0.01 && e < 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 246, 204, ${inkA.toFixed(3)})`;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(leadX + slant * 0.5, 0);
      ctx.lineTo(leadX - slant * 0.5, H);
      ctx.stroke();

      ctx.strokeStyle = `rgba(245, 199, 107, ${(inkA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(leadX + slant * 0.5 - 26, 0);
      ctx.lineTo(leadX - slant * 0.5 - 26, H);
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mihrab_brass_filigree_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.62, H * 0.62) * 1.18;
    const r = e * maxR;
    const traceMihrabArch = (rad: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.72, cy + rad * 0.95);
      ctx.lineTo(cx - rad * 0.72, cy - rad * 0.12);
      ctx.quadraticCurveTo(cx - rad * 0.70, cy - rad * 0.84, cx, cy - rad * 1.08);
      ctx.quadraticCurveTo(cx + rad * 0.70, cy - rad * 0.84, cx + rad * 0.72, cy - rad * 0.12);
      ctx.lineTo(cx + rad * 0.72, cy + rad * 0.95);
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceMihrabArch(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && r > 6 && r < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceMihrabArch(r), rimA, 1.08);
      strokeOpticalGoldRim(() => traceMihrabArch(r * 0.90), rimA * 0.42, 0.72);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "pool_ripple_concentric_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.56, H * 0.58) * 1.20;
    const mainR = e * maxR;
    if (mainR > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, mainR, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && mainR > 8 && mainR < maxR * 0.99) {
      for (let k = 0; k < 3; k++) {
        const ringR = mainR * (1 - k * 0.11);
        if (ringR > 4) {
          strokeOpticalGoldRim(() => {
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          }, rimA * (1 - k * 0.28), 1.02 - k * 0.20);
        }
      }
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "compass_arc_geometric_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const sweepX = W * (-0.22 + e * 1.44);
    const traceArcWipe = (xPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(xPos + 90, 0);
      ctx.quadraticCurveTo(xPos - 140, H * 0.5, xPos + 90, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.001) {
      ctx.save();
      traceArcWipe(sweepX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(sweepX + 90, 0);
        ctx.quadraticCurveTo(sweepX - 140, H * 0.5, sweepX + 90, H);
      }, rimA, 1.06);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(sweepX + 54, 0);
        ctx.quadraticCurveTo(sweepX - 176, H * 0.5, sweepX + 54, H);
      }, rimA * 0.42, 0.74);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_starburst_aperture") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.45;
    const maxR = Math.hypot(W * 0.58, H * 0.62) * 1.24;
    const outerR = e * maxR;
    const innerR = outerR * 0.79;
    const rot = (1 - e) * 0.26;
    const traceMuqarnas = (rOut: number, rIn: number) => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const ang = rot + (i * Math.PI) / 12;
        const rad = i % 2 === 0 ? rOut : rIn;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (outerR > 1) {
      ctx.save();
      traceMuqarnas(outerR, innerR);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && outerR > 6 && outerR < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceMuqarnas(outerR, innerR), rimA, 1.05);
      strokeOpticalGoldRim(() => traceMuqarnas(outerR * 0.87, innerR * 0.87), rimA * 0.42, 0.70);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "shadirvan_ripple_curtain_dissolve") {
    const e = easeInOutCubic(t);
    drawPrev();
    const waveY = H * (1.06 - e * 1.14);
    const amp = 44 * smoothBell(t);
    const traceRippleClip = (yPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const nx = x / W;
        const wy = yPos + Math.sin(nx * Math.PI * 3.0 + e * 3.2) * amp + Math.cos(nx * Math.PI * 2.0 - e * 1.9) * (amp * 0.45);
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
    };
    if (e > 0.001) {
      ctx.save();
      traceRippleClip(waveY);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 36) {
          const nx = x / W;
          const wy = waveY + Math.sin(nx * Math.PI * 3.0 + e * 3.2) * amp + Math.cos(nx * Math.PI * 2.0 - e * 1.9) * (amp * 0.45);
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
      }, rimA, 1.04);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cedar_lattice_shutter_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfGap = e * (W * 0.56);
    const leftEdge = W * 0.5 - halfGap;
    const rightEdge = W * 0.5 + halfGap;
    const archCurve = 68 * smoothBell(t);
    const tracePortal = () => {
      ctx.beginPath();
      ctx.moveTo(leftEdge, 0);
      ctx.lineTo(rightEdge, 0);
      ctx.quadraticCurveTo(rightEdge + archCurve, H * 0.5, rightEdge, H);
      ctx.lineTo(leftEdge, H);
      ctx.quadraticCurveTo(leftEdge - archCurve, H * 0.5, leftEdge, 0);
      ctx.closePath();
    };
    if (halfGap > 1) {
      ctx.save();
      tracePortal();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && halfGap > 4) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(leftEdge, 0);
        ctx.quadraticCurveTo(leftEdge - archCurve, H * 0.5, leftEdge, H);
        ctx.moveTo(rightEdge, 0);
        ctx.quadraticCurveTo(rightEdge + archCurve, H * 0.5, rightEdge, H);
      }, rimA, 1.0);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zamzam_ripple_caustic_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.56, H * 0.58) * 1.38;
    const rad = e * maxR;
    const traceRipple = (r: number, phaseOffset = 0) => {
      ctx.beginPath();
      const segs = 64;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wave = 1 + 0.032 * Math.sin(a * 8 + phaseOffset + t * Math.PI * 2);
        const rr = r * wave;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.12;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceRipple(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && rad > 8 && rad < maxR * 0.99) {
      strokeOpticalGoldRim(() => traceRipple(rad), rimA, 1.06);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(176, 242, 255, ${(rimA * 0.62).toFixed(3)})`;
      ctx.lineWidth = 6.5;
      traceRipple(rad * 0.89, 0.75);
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "minbar_geometric_lattice_curtain") {
    const e = easeInOutQuart(t);
    drawNext();
    const open = e * (W * 0.56);
    if (open < W * 0.54) {
      const notch = 34 * smoothBell(t);
      const traceHalf = (side: -1 | 1) => {
        const edgeX = side === -1 ? Math.max(0, W * 0.5 - open) : Math.min(W, W * 0.5 + open);
        const outerX = side === -1 ? 0 : W;
        ctx.beginPath();
        ctx.moveTo(outerX, 0);
        ctx.lineTo(edgeX, 0);
        const steps = 6;
        for (let k = 1; k <= steps; k++) {
          const yMid = ((k - 0.5) / steps) * H;
          const yEnd = (k / steps) * H;
          ctx.lineTo(edgeX - side * notch, yMid);
          ctx.lineTo(edgeX, yEnd);
        }
        ctx.lineTo(outerX, H);
        ctx.closePath();
      };
      ctx.save();
      traceHalf(-1);
      ctx.clip();
      ctx.translate(-open * 0.30, 0);
      drawPrev();
      ctx.restore();

      ctx.save();
      traceHalf(1);
      ctx.clip();
      ctx.translate(open * 0.30, 0);
      drawPrev();
      ctx.restore();
    }
    const seamA = smoothBell(t) * 0.66;
    if (seamA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createLinearGradient(W * 0.5 - 140, 0, W * 0.5 + 140, 0);
      sg.addColorStop(0, "rgba(245, 199, 107, 0)");
      sg.addColorStop(0.5, `rgba(255, 246, 214, ${seamA.toFixed(3)})`);
      sg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(W * 0.5 - 140, 0, 280, H);
      ctx.restore();
    }
    return;
  }

  if (transition === "mihrab_crescent_sweep_veil") {
    const e = easeInOutQuart(t);
    drawPrev();
    const arcBow = W * 0.24 * smoothBell(t);
    const frontX = -arcBow - 12 + e * (W + arcBow * 2 + 24);
    const traceCrescentEdge = (xPos: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(xPos, 0);
      ctx.quadraticCurveTo(xPos + arcBow, H * 0.48, xPos, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceCrescentEdge(frontX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && e > 0.01 && e < 0.99) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(frontX, 0);
        ctx.quadraticCurveTo(frontX + arcBow, H * 0.48, frontX, H);
      }, rimA, 1.04);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_honeycomb_golden_bloom") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxW = W * 1.15;
    const maxH = H * 1.24;
    const halfW = e * maxW * 0.72;
    const halfH = e * maxH * 0.68;
    const traceMuqarnas = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.quadraticCurveTo(cx + hw * 0.72, cy - hh * 0.62, cx + hw, cy + hh * 0.12);
      ctx.lineTo(cx + hw * 0.84, cy + hh);
      ctx.lineTo(cx - hw * 0.84, cy + hh);
      ctx.lineTo(cx - hw, cy + hh * 0.12);
      ctx.quadraticCurveTo(cx - hw * 0.72, cy - hh * 0.62, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceMuqarnas(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && halfW > 8 && halfW < maxW * 0.71) {
      strokeOpticalGoldRim(() => traceMuqarnas(halfW, halfH), rimA, 1.05);
      strokeOpticalGoldRim(() => traceMuqarnas(halfW * 0.86, halfH * 0.86), rimA * 0.42, 0.72);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "clepsydra_water_ripple_iris") {
    const e = easeInOutQuart(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.58) * 1.18;
    const r = e * maxR;
    if (r > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && r > 6 && r < maxR * 0.99) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }, rimA, 1.04);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, r * 0.84), 0, Math.PI * 2);
      }, rimA * 0.46, 0.72);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "archway_lantern_curtain_reveal") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfOpen = e * (W * 0.56);
    const cx = W * 0.5;
    const traceCurtainOpening = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      ctx.quadraticCurveTo(cx + hw + 44 * smoothBell(t), H * 0.5, cx + hw, H);
      ctx.lineTo(cx - hw, H);
      ctx.quadraticCurveTo(cx - hw - 44 * smoothBell(t), H * 0.5, cx - hw, 0);
      ctx.closePath();
    };
    if (halfOpen > 1) {
      ctx.save();
      traceCurtainOpening(halfOpen);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && halfOpen > 4) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfOpen, 0);
        ctx.quadraticCurveTo(cx - halfOpen - 44 * smoothBell(t), H * 0.5, cx - halfOpen, H);
        ctx.moveTo(cx + halfOpen, 0);
        ctx.quadraticCurveTo(cx + halfOpen + 44 * smoothBell(t), H * 0.5, cx + halfOpen, H);
      }, rimA, 1.02);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mashrabiya_sunbeam_prism_wipe") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cols = 4;
    const colW = W / cols;
    if (e > 0.002) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const localU = clamp01((e * 1.24 - i * 0.08) / 0.92);
        const hReveal = H * easeInOutCubic(localU);
        if (hReveal > 0.5) {
          ctx.rect(i * colW - 1, H * 0.5 - hReveal * 0.5, colW + 2, hReveal);
        }
      }
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.68;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let i = 1; i < cols; i++) {
          const x = i * colW;
          ctx.moveTo(x, H * 0.14);
          ctx.lineTo(x, H * 0.86);
        }
      }, rimA, 0.92);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sabil_water_veil_ripple_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(W * 0.55, H * 0.55);
    const r = e * maxR;
    if (r > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(8, r), 0, Math.PI * 2);
      }, rimA, 1.04);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, r * 0.86), 0, Math.PI * 2);
      }, rimA * 0.44, 0.72);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kufic_scroll_gold_unfurl_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const halfW = W * 0.52 * e;
    const cx = W * 0.5;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - halfW, 0, halfW * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.lineTo(cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.lineTo(cx + halfW, H);
      }, rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "andalusian_courtyard_arch_bloom") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const baseY = H * 0.72;
    const halfW = e * W * 0.78;
    const archH = e * H * 0.88;
    const traceAndalusianArch = (hw: number, ah: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, H + 40);
      ctx.lineTo(cx - hw, baseY - ah * 0.42);
      ctx.bezierCurveTo(
        cx - hw * 1.16,
        baseY - ah * 0.88,
        cx - hw * 0.34,
        baseY - ah * 1.08,
        cx,
        baseY - ah * 1.18,
      );
      ctx.bezierCurveTo(
        cx + hw * 0.34,
        baseY - ah * 1.08,
        cx + hw * 1.16,
        baseY - ah * 0.88,
        cx + hw,
        baseY - ah * 0.42,
      );
      ctx.lineTo(cx + hw, H + 40);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAndalusianArch(halfW, archH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && halfW > 6 && e < 0.98) {
      strokeOpticalGoldRim(() => traceAndalusianArch(halfW, archH), rimA, 1.06);
      strokeOpticalGoldRim(() => traceAndalusianArch(halfW * 0.88, archH * 0.92), rimA * 0.40, 0.68);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qibla_meridian_radial_sweep") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.92;
    const halfSpan = e * Math.PI;
    const startAng = -Math.PI * 0.5 - halfSpan;
    const endAng = -Math.PI * 0.5 + halfSpan;
    if (halfSpan > 0.004) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, startAng, endAng);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && halfSpan > 0.02 && halfSpan < Math.PI - 0.02) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(startAng) * maxR, cy + Math.sin(startAng) * maxR);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(endAng) * maxR, cy + Math.sin(endAng) * maxR);
      }, rimA, 1.04);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "velvet_sanctuary_drape_part") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfGap = e * (W * 0.58);
    const leftX = W * 0.5 - halfGap;
    const rightX = W * 0.5 + halfGap;
    const waveAmp = 34 * smoothBell(t);
    const traceDrapeOpening = () => {
      ctx.beginPath();
      ctx.moveTo(leftX, 0);
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        ctx.lineTo(rightX + Math.sin(ny * Math.PI * 2.0) * waveAmp, y);
      }
      for (let y = H; y >= 0; y -= 64) {
        const ny = y / H;
        ctx.lineTo(leftX - Math.sin(ny * Math.PI * 2.0) * waveAmp, y);
      }
      ctx.closePath();
    };
    if (halfGap > 1) {
      ctx.save();
      traceDrapeOpening();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.70;
    if (rimA > 0.01 && halfGap > 4) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let y = 0; y <= H; y += 64) {
          const ny = y / H;
          const lx = leftX - Math.sin(ny * Math.PI * 2.0) * waveAmp;
          if (y === 0) ctx.moveTo(lx, y);
          else ctx.lineTo(lx, y);
        }
        for (let y = 0; y <= H; y += 64) {
          const ny = y / H;
          const rx = rightX + Math.sin(ny * Math.PI * 2.0) * waveAmp;
          if (y === 0) ctx.moveTo(rx, y);
          else ctx.lineTo(rx, y);
        }
      }, rimA, 1.0);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mihrab_muqarnas_prism_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cols = 5;
    const colW = W / cols;
    if (e > 0.002) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const distFromCenter = Math.abs(i - 2) / 2;
        const localU = clamp01((e * 1.26 - distFromCenter * 0.22) / 0.90);
        const hReveal = H * easeInOutCubic(localU);
        if (hReveal > 0.5) {
          ctx.rect(i * colW - 1, H * 0.5 - hReveal * 0.5, colW + 2, hReveal);
        }
      }
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let i = 1; i < cols; i++) {
          const x = i * colW;
          ctx.moveTo(x, H * 0.12);
          ctx.lineTo(x, H * 0.88);
        }
      }, rimA, 0.95);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_astrolabe_horizon_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.56);
    const r = e * maxR;
    if (r > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(8, r), 0, Math.PI * 2);
      }, rimA, 1.06);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, r * 0.82), -Math.PI * 0.75, Math.PI * 0.45);
      }, rimA * 0.52, 0.80);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sanctuary_qandil_gold_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const halfH = H * 0.54 * e;
    const cy = H * 0.5;
    if (halfH > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, cy - halfH, W, halfH * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(0, cy - halfH);
        ctx.lineTo(W, cy - halfH);
        ctx.moveTo(0, cy + halfH);
        ctx.lineTo(W, cy + halfH);
      }, rimA, 1.0);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qandil_star_aperture_bloom") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.58, H * 0.58);
    const r = e * maxR;
    const rot = e * Math.PI * 0.25;
    const traceStar = (rad: number, angleOffset: number) => {
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + angleOffset;
        const rr = i % 2 === 0 ? rad : rad * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceStar(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceStar(Math.max(8, r), rot), rimA, 1.04);
      strokeOpticalGoldRim(() => traceStar(Math.max(6, r * 0.84), -rot * 0.8), rimA * 0.52, 0.78);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ibrik_water_arc_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const sweepY = e * (H * 1.12);
    const bow = Math.sin(e * Math.PI) * W * 0.14;
    if (sweepY > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, sweepY - bow);
      ctx.quadraticCurveTo(W * 0.5, sweepY + bow, 0, sweepY - bow);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(0, sweepY - bow);
        ctx.quadraticCurveTo(W * 0.5, sweepY + bow, W, sweepY - bow);
      }, rimA, 1.02);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_tiered_arch_part") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const tiers = 4;
    const tierH = H / tiers;
    const tierWidths: number[] = [];
    for (let i = 0; i < tiers; i++) {
      const tierLag = Math.abs(i - 1.5) * 0.14;
      const localE = easeInOutCubic(clamp01((e * 1.24 - tierLag) / 0.92));
      tierWidths.push(W * 0.54 * localE);
    }
    if (tierWidths.some((w) => w > 1)) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < tiers; i++) {
        const w = tierWidths[i];
        if (w > 0.5) {
          ctx.rect(cx - w, i * tierH - 1, w * 2, tierH + 2);
        }
      }
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (const side of [-1, 1]) {
          for (let i = 0; i < tiers; i++) {
            const x = cx + side * tierWidths[i];
            const y0 = i * tierH;
            const y1 = (i + 1) * tierH;
            if (i === 0) ctx.moveTo(x, y0);
            else ctx.lineTo(x, y0);
            ctx.lineTo(x, y1);
          }
        }
      }, rimA, 0.98);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zellige_octagram_petal_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = e * maxR;
    const rot = e * Math.PI * 0.25;
    const traceOctagram = (rad: number, angOff: number) => {
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + angOff;
        const rr = i % 2 === 0 ? rad : rad * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1.5) {
      ctx.save();
      traceOctagram(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01 && r > 4) {
      strokeOpticalGoldRim(() => {
        traceOctagram(r, rot);
      }, rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zamzam_arch_cascade_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const sweepY = e * (H + 220) - 80;
    const bow = Math.sin(t * Math.PI) * 104;
    if (sweepY > -60) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, sweepY - bow * 0.65);
      ctx.quadraticCurveTo(W * 0.75, sweepY + bow, W * 0.5, sweepY - bow * 0.25);
      ctx.quadraticCurveTo(W * 0.25, sweepY + bow, 0, sweepY - bow * 0.65);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(0, sweepY - bow * 0.65);
        ctx.quadraticCurveTo(W * 0.25, sweepY + bow, W * 0.5, sweepY - bow * 0.25);
        ctx.quadraticCurveTo(W * 0.75, sweepY + bow, W, sweepY - bow * 0.65);
      }, rimA, 1.0);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "candelabra_tri_arch_reveal") {
    drawPrev();
    const e = easeInOutCubic(t);
    const centers = [W * 0.18, W * 0.5, W * 0.82];
    const halfWs = centers.map((_, i) => {
      const lag = i === 1 ? 0 : 0.12;
      const localE = easeInOutCubic(clamp01((e * 1.18 - lag) / 0.92));
      return W * 0.24 * localE;
    });
    if (halfWs.some((hw) => hw > 1)) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < centers.length; i++) {
        const hw = halfWs[i];
        if (hw > 0.5) {
          ctx.rect(centers[i] - hw, 0, hw * 2, H);
        }
      }
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let i = 0; i < centers.length; i++) {
          const hw = halfWs[i];
          if (hw > 1) {
            ctx.moveTo(centers[i] - hw, 0);
            ctx.lineTo(centers[i] - hw, H);
            ctx.moveTo(centers[i] + hw, 0);
            ctx.lineTo(centers[i] + hw, H);
          }
        }
      }, rimA, 0.96);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "astrolabe_celestial_ring_aperture") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.58, H * 0.62) * 1.18;
    const curR = e * maxR;
    const rot = e * Math.PI * 0.42;
    const traceAstrolabe = (rad: number, angleOffset: number) => {
      ctx.beginPath();
      const pts = 16;
      for (let i = 0; i < pts; i++) {
        const a = angleOffset + (i * Math.PI * 2) / pts;
        const r = i % 2 === 0 ? rad : rad * 0.88;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (curR > 1) {
      ctx.save();
      traceAstrolabe(curR, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01 && curR > 6 && e < 0.98) {
      strokeOpticalGoldRim(() => traceAstrolabe(curR, rot), rimA, 1.05);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, curR * 0.84, 0, Math.PI * 2);
      }, rimA * 0.44, 0.72);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "damascene_muqarnas_cascade_wipe") {
    const e = easeInOutCubic(t);
    drawPrev();
    const cols = 6;
    const colW = W / cols;
    const crestY = -120 + e * (H + 260);
    const traceMuqarnasEdge = (yShift: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      for (let c = cols; c >= 0; c--) {
        const x = c * colW;
        const archDip = Math.abs(c - cols * 0.5) * 28 * smoothBell(t);
        const y = crestY - archDip + yShift;
        if (c === cols) {
          ctx.lineTo(x, y);
        } else {
          const midX = x + colW * 0.5;
          ctx.quadraticCurveTo(midX, y + 54 * smoothBell(t), x, y);
        }
      }
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceMuqarnasEdge(0);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && e > 0.01 && e < 0.98) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const x = c * colW;
          const archDip = Math.abs(c - cols * 0.5) * 28 * smoothBell(t);
          const y = crestY - archDip;
          if (c === 0) ctx.moveTo(x, y);
          else {
            const prevX = (c - 1) * colW;
            ctx.quadraticCurveTo((prevX + x) * 0.5, y + 54 * smoothBell(t), x, y);
          }
        }
      }, rimA, 1.04);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "crescent_minaret_dawn_curtain") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfGap = e * (W * 0.62);
    const cx = W * 0.5;
    const bow = 42 * smoothBell(t);
    const traceCurtain = () => {
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.lineTo(cx + halfGap, 0);
      ctx.quadraticCurveTo(cx + halfGap + bow, H * 0.48, cx + halfGap, H);
      ctx.lineTo(cx - halfGap, H);
      ctx.quadraticCurveTo(cx - halfGap - bow, H * 0.48, cx - halfGap, 0);
      ctx.closePath();
    };
    if (halfGap > 1) {
      ctx.save();
      traceCurtain();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.72;
    if (rimA > 0.01 && halfGap > 5 && e < 0.98) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfGap, 0);
        ctx.quadraticCurveTo(cx - halfGap - bow, H * 0.48, cx - halfGap, H);
        ctx.moveTo(cx + halfGap, 0);
        ctx.quadraticCurveTo(cx + halfGap + bow, H * 0.48, cx + halfGap, H);
      }, rimA, 1.02);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "astrolabe_compass_aperture_bloom") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.60, H * 0.60);
    const r = e * maxR;
    const rot = e * Math.PI * 0.33;
    const traceCompass = (rad: number, angleOffset: number) => {
      ctx.beginPath();
      const pts = 12;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2 + angleOffset;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceCompass(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceCompass(Math.max(8, r), rot), rimA, 1.04);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, r * 0.86), 0, Math.PI * 2);
      }, rimA * 0.58, 0.82);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "brazier_hearth_lantern_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = Math.sin(e * Math.PI) * W * 0.07;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx + halfW, 0);
      ctx.quadraticCurveTo(cx + halfW + archDip, H * 0.5, cx + halfW, H);
      ctx.lineTo(cx - halfW, H);
      ctx.quadraticCurveTo(cx - halfW - archDip, H * 0.5, cx - halfW, 0);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.quadraticCurveTo(cx - halfW - archDip, H * 0.5, cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.quadraticCurveTo(cx + halfW + archDip, H * 0.5, cx + halfW, H);
      }, rimA, 1.02);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "pomegranate_arch_petal_part") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const hw = W * 0.64 * e;
    const hh = H * 0.64 * e;
    const tracePetalArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.bezierCurveTo(cx + rw * 0.96, cy - rh * 0.52, cx + rw * 1.06, cy + rh * 0.32, cx, cy + rh);
      ctx.bezierCurveTo(cx - rw * 1.06, cy + rh * 0.32, cx - rw * 0.96, cy - rh * 0.52, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      tracePetalArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => tracePetalArch(Math.max(6, hw), Math.max(6, hh)), rimA, 1.04);
      strokeOpticalGoldRim(() => tracePetalArch(Math.max(4, hw * 0.88), Math.max(4, hh * 0.88)), rimA * 0.48, 0.76);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "chandelier_halo_petal_iris") {
    const e = easeInOutCubic(t);
    drawPrev();
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.14;
    const rad = e * maxR;
    const cx = W * 0.5;
    const cy = H * 0.46;
    const tracePetalHalo = (r: number) => {
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const lobe = 1 + 0.08 * Math.cos(ang * 8 + e * 0.7) * smoothBell(t);
        const px = cx + Math.cos(ang) * r * lobe;
        const py = cy + Math.sin(ang) * r * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      tracePetalHalo(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01 && rad > 6 && e < 0.98) {
      strokeOpticalGoldRim(() => tracePetalHalo(rad), rimA, 1.08);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sadaqah_grain_veil_cascade") {
    const e = easeInOutCubic(t);
    drawPrev();
    const frontY = e * (H + 140) - 70;
    const amp = 34 * smoothBell(t);
    const traceCascade = () => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      for (let x = W; x >= 0; x -= 48) {
        const nx = x / W;
        const wy = frontY + Math.sin(nx * Math.PI * 4 + e * 3.0) * amp;
        ctx.lineTo(x, wy);
      }
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceCascade();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01 && e > 0.02 && e < 0.98) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 48) {
          const nx = x / W;
          const wy = frontY + Math.sin(nx * Math.PI * 4 + e * 3.0) * amp;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
      }, rimA, 1.04);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "muqarnas_plumb_arch_curtain") {
    const e = easeInOutCubic(t);
    drawPrev();
    const halfGap = e * (W * 0.62);
    const cx = W * 0.5;
    const notch = 36 * smoothBell(t);
    const tracePlumbCurtain = () => {
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.lineTo(cx + halfGap, 0);
      ctx.lineTo(cx + halfGap + notch, H * 0.34);
      ctx.lineTo(cx + halfGap, H * 0.66);
      ctx.lineTo(cx + halfGap + notch * 0.5, H);
      ctx.lineTo(cx - halfGap - notch * 0.5, H);
      ctx.lineTo(cx - halfGap, H * 0.66);
      ctx.lineTo(cx - halfGap - notch, H * 0.34);
      ctx.closePath();
    };
    if (halfGap > 1) {
      ctx.save();
      tracePlumbCurtain();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.74;
    if (rimA > 0.01 && halfGap > 5 && e < 0.98) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfGap, 0);
        ctx.lineTo(cx - halfGap - notch, H * 0.34);
        ctx.lineTo(cx - halfGap, H * 0.66);
        ctx.lineTo(cx - halfGap - notch * 0.5, H);
        ctx.moveTo(cx + halfGap, 0);
        ctx.lineTo(cx + halfGap + notch, H * 0.34);
        ctx.lineTo(cx + halfGap, H * 0.66);
        ctx.lineTo(cx + halfGap + notch * 0.5, H);
      }, rimA, 1.04);
    }
    if (t > 0.97) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.97) / 0.03);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qandil_filigree_halo_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = e * maxR;
    const rot = e * Math.PI * 0.25;
    const traceFiligree = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const petals = 16;
      for (let i = 0; i < petals * 2; i++) {
        const a = (i / (petals * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.84;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceFiligree(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceFiligree(r, rot), rimA, 1.04);
      strokeOpticalGoldRim(() => traceFiligree(r * 0.90, -rot * 0.5), rimA * 0.46, 0.74);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kufic_scroll_ribbon_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.52 * e;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - halfW, 0, halfW * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.08,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sabil_arch_crystal_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const hw = W * 0.65 * e;
    const hh = H * 0.65 * e;
    const traceSabilArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.bezierCurveTo(cx + rw * 0.92, cy - rh * 0.56, cx + rw * 1.04, cy + rh * 0.28, cx + rw * 0.86, cy + rh);
      ctx.lineTo(cx - rw * 0.86, cy + rh);
      ctx.bezierCurveTo(cx - rw * 1.04, cy + rh * 0.28, cx - rw * 0.92, cy - rh * 0.56, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceSabilArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01 && hw > 6) {
      strokeOpticalGoldRim(() => traceSabilArch(hw, hh), rimA, 1.04);
      strokeOpticalGoldRim(() => traceSabilArch(hw * 0.89, hh * 0.89), rimA * 0.46, 0.76);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "rosette_octagram_aperture_bloom") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = e * maxR;
    const rot = e * Math.PI * 0.28;
    const traceRosette = (rad: number, angleOffset: number) => {
      ctx.beginPath();
      const pts = 16;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2 + angleOffset;
        const rr = i % 2 === 0 ? rad : rad * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceRosette(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceRosette(Math.max(8, r), rot), rimA, 1.06);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, r * 0.84), 0, Math.PI * 2);
      }, rimA * 0.56, 0.80);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ceramic_qandil_cobalt_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const archCurve = Math.sin(e * Math.PI) * W * 0.08;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx + halfW, 0);
      ctx.bezierCurveTo(cx + halfW + archCurve, H * 0.34, cx + halfW + archCurve, H * 0.66, cx + halfW, H);
      ctx.lineTo(cx - halfW, H);
      ctx.bezierCurveTo(cx - halfW - archCurve, H * 0.66, cx - halfW - archCurve, H * 0.34, cx - halfW, 0);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.bezierCurveTo(cx - halfW - archCurve, H * 0.34, cx - halfW - archCurve, H * 0.66, cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.bezierCurveTo(cx + halfW + archCurve, H * 0.34, cx + halfW + archCurve, H * 0.66, cx + halfW, H);
      }, rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "citrus_grove_arch_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceGroveArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.bezierCurveTo(cx + rw * 0.94, cy - rh * 0.58, cx + rw * 1.08, cy + rh * 0.28, cx, cy + rh);
      ctx.bezierCurveTo(cx - rw * 1.08, cy + rh * 0.28, cx - rw * 0.94, cy - rh * 0.58, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceGroveArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceGroveArch(Math.max(6, hw), Math.max(6, hh)), rimA, 1.05);
      strokeOpticalGoldRim(() => traceGroveArch(Math.max(4, hw * 0.89), Math.max(4, hh * 0.89)), rimA * 0.50, 0.78);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cypress_arch_emerald_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.5;
    const hw = W * 0.68 * e;
    const hh = H * 0.68 * e;
    const traceCypressArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.bezierCurveTo(cx + rw * 0.62, cy - rh * 0.58, cx + rw * 0.98, cy + rh * 0.16, cx + rw * 0.74, cy + rh);
      ctx.lineTo(cx - rw * 0.74, cy + rh);
      ctx.bezierCurveTo(cx - rw * 0.98, cy + rh * 0.16, cx - rw * 0.62, cy - rh * 0.58, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceCypressArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && hw > 6) {
      strokeOpticalGoldRim(() => traceCypressArch(hw, hh), rimA, 1.06);
      strokeOpticalGoldRim(() => traceCypressArch(hw * 0.88, hh * 0.88), rimA * 0.48, 0.76);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "dallah_crescent_steam_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.64, H * 0.64);
    const r = e * maxR;
    const rot = e * Math.PI * 0.24;
    const traceDallahRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const lobes = 14;
      for (let i = 0; i < lobes * 2; i++) {
        const a = (i / (lobes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceDallahRosette(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceDallahRosette(r, rot), rimA, 1.05);
      strokeOpticalGoldRim(() => traceDallahRosette(r * 0.88, -rot * 0.45), rimA * 0.46, 0.75);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mizan_twin_beam_parting") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.52 * e;
    const skew = H * 0.06 * Math.sin(t * Math.PI);
    const traceTwinPart = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw + skew * 0.4, 0);
      ctx.lineTo(cx + hw - skew * 0.4, 0);
      ctx.lineTo(cx + hw + skew * 0.4, H);
      ctx.lineTo(cx - hw - skew * 0.4, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTwinPart(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW + skew * 0.4, 0);
          ctx.lineTo(cx - halfW - skew * 0.4, H);
          ctx.moveTo(cx + halfW - skew * 0.4, 0);
          ctx.lineTo(cx + halfW + skew * 0.4, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mother_of_pearl_star_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const r = maxR * e;
    const rot = e * 0.34;
    const tracePearlStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      tracePearlStar(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => tracePearlStar(Math.max(6, r), rot), rimA, 1.06);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, r * 0.85), 0, Math.PI * 2);
      }, rimA * 0.56, 0.80);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "orange_blossom_ripple_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const waveAmp = Math.sin(e * Math.PI) * W * 0.07;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx + halfW, 0);
      ctx.bezierCurveTo(cx + halfW + waveAmp, H * 0.32, cx + halfW - waveAmp * 0.4, H * 0.68, cx + halfW, H);
      ctx.lineTo(cx - halfW, H);
      ctx.bezierCurveTo(cx - halfW + waveAmp * 0.4, H * 0.68, cx - halfW - waveAmp, H * 0.32, cx - halfW, 0);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.bezierCurveTo(cx - halfW - waveAmp, H * 0.32, cx - halfW + waveAmp * 0.4, H * 0.68, cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.bezierCurveTo(cx + halfW + waveAmp, H * 0.32, cx + halfW - waveAmp * 0.4, H * 0.68, cx + halfW, H);
      }, rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mizan_arch_balance_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceMizanArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.bezierCurveTo(cx + rw * 0.95, cy - rh * 0.56, cx + rw * 1.06, cy + rh * 0.30, cx, cy + rh);
      ctx.bezierCurveTo(cx - rw * 1.06, cy + rh * 0.30, cx - rw * 0.95, cy - rh * 0.56, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceMizanArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceMizanArch(Math.max(6, hw), Math.max(6, hh)), rimA, 1.06);
      strokeOpticalGoldRim(() => traceMizanArch(Math.max(4, hw * 0.88), Math.max(4, hh * 0.88)), rimA * 0.52, 0.78);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "amber_qandil_halo_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.44;
    const maxR = Math.hypot(W * 0.56, H * 0.62);
    const r = maxR * e;
    const traceQandilArch = (rad: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad * 1.15);
      ctx.bezierCurveTo(cx + rad * 0.92, cy - rad * 0.55, cx + rad * 0.98, cy + rad * 0.55, cx, cy + rad * 1.05);
      ctx.bezierCurveTo(cx - rad * 0.98, cy + rad * 0.55, cx - rad * 0.92, cy - rad * 0.55, cx, cy - rad * 1.15);
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceQandilArch(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceQandilArch(r), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qibla_meridian_gold_parting") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.54 * e;
    const archDip = H * 0.08 * Math.sin(t * Math.PI);
    const traceMeridian = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceMeridian(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sahn_rain_ripple_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = maxR * e;
    const traceRipple = (rad: number) => {
      ctx.beginPath();
      const segs = 32;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wave = 1 + 0.055 * Math.sin(a * 8 + t * Math.PI * 2) * smoothBell(t);
        const px = cx + Math.cos(a) * rad * wave;
        const py = cy + Math.sin(a) * rad * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceRipple(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceRipple(r), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "olive_canopy_emerald_part") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archBow = W * 0.14 * Math.sin(t * Math.PI);
    const traceOliveArch = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      ctx.quadraticCurveTo(cx + hw + archBow, H * 0.5, cx + hw, H);
      ctx.lineTo(cx - hw, H);
      ctx.quadraticCurveTo(cx - hw - archBow, H * 0.5, cx - hw, 0);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceOliveArch(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(() => traceOliveArch(halfW), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mabkhara_amber_mist_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = maxR * e;
    const rot = e * Math.PI * 0.24;
    const traceMabkhara = (rad: number) => {
      ctx.beginPath();
      const petals = 12;
      for (let i = 0; i <= petals * 2; i++) {
        const a = (i / (petals * 2)) * Math.PI * 2 + rot;
        const rr = i % 2 === 0 ? rad : rad * 0.86;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.06;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1.5) {
      ctx.save();
      traceMabkhara(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.76;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceMabkhara(r), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "azimuth_compass_gold_sweep") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(W, H) * 0.64;
    const r = maxR * e;
    const traceCompass = (rad: number) => {
      ctx.beginPath();
      const pts = 16;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI / 2 + e * 0.45;
        const rr = i % 2 === 0 ? rad * 1.08 : rad * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1.5) {
      ctx.save();
      traceCompass(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceCompass(r), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "damascus_fanous_lattice_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const r = maxR * e;
    const traceFanous = (rad: number) => {
      ctx.beginPath();
      const pts = 24;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI / 2 + e * 0.36;
        const rr = i % 2 === 0 ? rad * 1.07 : rad * 0.84;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1.5) {
      ctx.save();
      traceFanous(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceFanous(r), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sundial_meridian_gold_wipe") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W, H) * 0.68;
    const r = maxR * e;
    const traceMeridian = (rad: number) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 0.86, rad * 1.12, -0.22 * (1 - e), 0, Math.PI * 2);
      ctx.closePath();
    };
    if (r > 1.5) {
      ctx.save();
      traceMeridian(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceMeridian(r), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "scriptorium_gold_leaf_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const halfW = W * 0.56 * e;
    const traceFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - hw, 0);
      ctx.quadraticCurveTo(W * 0.5 - hw * 1.12, H * 0.5, W * 0.5 - hw, H);
      ctx.lineTo(W * 0.5 + hw, H);
      ctx.quadraticCurveTo(W * 0.5 + hw * 1.12, H * 0.5, W * 0.5 + hw, 0);
      ctx.closePath();
    };
    if (halfW > 1.5) {
      ctx.save();
      traceFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && halfW > 5) {
      strokeOpticalGoldRim(() => traceFolio(halfW), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "fanous_starlight_lattice_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.67;
    const r = maxR * e;
    const rot = e * 0.42;
    const traceFanousStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.68;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceFanousStar(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceFanousStar(Math.max(6, r), rot), rimA, 1.08);
      strokeOpticalGoldRim(() => traceFanousStar(Math.max(4, r * 0.82), -rot * 0.6), rimA * 0.52, 0.78);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "waqf_parchment_emerald_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cy = H * 0.5;
    const halfH = H * 0.56 * e;
    const scrollCurve = Math.sin(e * Math.PI) * 44;
    if (halfH > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, cy - halfH);
      ctx.quadraticCurveTo(W * 0.5, cy - halfH - scrollCurve, W, cy - halfH);
      ctx.lineTo(W, cy + halfH);
      ctx.quadraticCurveTo(W * 0.5, cy + halfH + scrollCurve, 0, cy + halfH);
      ctx.closePath();
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(0, cy - halfH);
        ctx.quadraticCurveTo(W * 0.5, cy - halfH - scrollCurve, W, cy - halfH);
        ctx.moveTo(0, cy + halfH);
        ctx.quadraticCurveTo(W * 0.5, cy + halfH + scrollCurve, W, cy + halfH);
      }, rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "myrtle_courtyard_dew_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.51;
    const hw = W * 0.67 * e;
    const hh = H * 0.67 * e;
    const traceMyrtleArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.bezierCurveTo(cx + rw * 0.92, cy - rh * 0.60, cx + rw * 1.08, cy + rh * 0.28, cx, cy + rh);
      ctx.bezierCurveTo(cx - rw * 1.08, cy + rh * 0.28, cx - rw * 0.92, cy - rh * 0.60, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceMyrtleArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceMyrtleArch(Math.max(6, hw), Math.max(6, hh)), rimA, 1.06);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, Math.min(hw, hh) * 0.76), 0, Math.PI * 2);
      }, rimA * 0.48, 0.76);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kufic_gold_leaf_shimmer_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.56, H * 0.62);
    const r = maxR * e;
    const traceFolioVeil = (rad: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad * 1.14);
      ctx.bezierCurveTo(cx + rad * 0.94, cy - rad * 0.54, cx + rad * 0.96, cy + rad * 0.54, cx, cy + rad * 1.06);
      ctx.bezierCurveTo(cx - rad * 0.96, cy + rad * 0.54, cx - rad * 0.94, cy - rad * 0.54, cx, cy - rad * 1.14);
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceFolioVeil(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceFolioVeil(r), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "oasis_well_starlight_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = maxR * e;
    const traceStarRipple = (rad: number) => {
      ctx.beginPath();
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wave = 1 + 0.050 * Math.sin(a * 10 + t * Math.PI * 2) * smoothBell(t);
        const px = cx + Math.cos(a) * rad * wave;
        const py = cy + Math.sin(a) * rad * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceStarRipple(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceStarRipple(r), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "brazier_ember_arch_parting") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.54 * e;
    const archDip = H * 0.09 * Math.sin(t * Math.PI);
    const traceHearthPart = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceHearthPart(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "turquoise_mosaic_rosette_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * e;
    const rot = e * 0.36;
    const traceRosette = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceRosette(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceRosette(Math.max(6, rad), rot), rimA, 1.08);
      strokeOpticalGoldRim(() => traceRosette(Math.max(6, rad * 0.84), -rot * 0.5), rimA * 0.52, 0.76);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "thuluth_gilded_folio_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.52 * e;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - halfW, 0, halfW * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && halfW > 2) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.lineTo(cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.lineTo(cx + halfW, H);
      }, rimA, 1.12);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sundial_meridian_sweep_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * e;
    const traceSundialArch = (r: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 1.05);
      ctx.bezierCurveTo(cx + r * 0.88, cy - r * 0.55, cx + r * 0.98, cy + r * 0.42, cx, cy + r * 1.02);
      ctx.bezierCurveTo(cx - r * 0.98, cy + r * 0.42, cx - r * 0.88, cy - r * 0.55, cx, cy - r * 1.05);
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceSundialArch(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceSundialArch(Math.max(6, rad)), rimA, 1.06);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - Math.max(6, rad * 0.92));
        ctx.lineTo(cx, cy + Math.max(6, rad * 0.92));
      }, rimA * 0.46, 0.74);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "emerald_qandil_prism_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const r = maxR * e;
    const rot = e * 0.36;
    const tracePrism = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const facets = 12;
      for (let i = 0; i < facets * 2; i++) {
        const a = (i / (facets * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      tracePrism(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => tracePrism(r, rot), rimA, 1.08);
      strokeOpticalGoldRim(() => tracePrism(Math.max(4, r * 0.84), -rot * 0.5), rimA * 0.52, 0.78);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cedar_rosette_filigree_parting") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.54 * e;
    const bow = W * 0.065 * Math.sin(t * Math.PI);
    const traceParting = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx - hw - bow, H * 0.5, cx - hw, H);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx + hw + bow, H * 0.5, cx + hw, 0);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceParting(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.quadraticCurveTo(cx - halfW - bow, H * 0.5, cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.quadraticCurveTo(cx + halfW + bow, H * 0.5, cx + halfW, H);
      }, rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "wudu_crystal_ripple_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.58, H * 0.60);
    const r = maxR * e;
    const traceCrystalRipple = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ripple = 1 + 0.045 * Math.sin(a * 12 - t * Math.PI * 2) * smoothBell(t);
        const px = cx + Math.cos(a) * rad * ripple;
        const py = cy + Math.sin(a) * rad * ripple;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceCrystalRipple(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.78;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceCrystalRipple(r), rimA, 1.04);
      strokeOpticalGoldRim(() => traceCrystalRipple(Math.max(4, r * 0.86)), rimA * 0.48, 0.74);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "clepsydra_golden_sand_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W * 0.58, H * 0.60);
    const r = maxR * e;
    const traceClepsydra = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const waist = 1 - 0.14 * Math.cos(a * 2) * smoothBell(t);
        const px = cx + Math.cos(a) * rad * waist;
        const py = cy + Math.sin(a) * rad * (1 + 0.08 * smoothBell(t));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceClepsydra(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && r > 6) {
      strokeOpticalGoldRim(() => traceClepsydra(r), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "turquoise_fanous_octagram_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.60, H * 0.62);
    const r = maxR * e;
    const rot = e * Math.PI * 0.25;
    const traceOctagram = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const pts = 8;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * (0.78 + 0.14 * e);
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceOctagram(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceOctagram(r, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceOctagram(r * 0.94, rot), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "hibiscus_arch_crimson_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.55 * e;
    const crownDrop = H * 0.10 * smoothBell(t);
    const tracePointedCurtain = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, crownDrop, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - crownDrop, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      tracePointedCurtain(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(244, 63, 94, ${(rimA * 0.34).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "shamsa_octagram_gold_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * e;
    const rot = e * 0.42;
    const traceShamsa = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.68;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceShamsa(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => traceShamsa(Math.max(6, rad), rot), rimA, 1.10);
      strokeOpticalGoldRim(() => traceShamsa(Math.max(6, rad * 0.82), -rot * 0.5), rimA * 0.54, 0.78);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mishkat_amber_arch_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.56 * e;
    const halfH = H * 0.58 * e;
    const traceMishkatArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.15);
      ctx.bezierCurveTo(cx + hw * 0.92, cy - hh * 0.62, cx + hw * 1.05, cy + hh * 0.34, cx + hw * 0.86, cy + hh * 1.08);
      ctx.lineTo(cx - hw * 0.86, cy + hh * 1.08);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.92, cy - hh * 0.62, cx, cy - hh * 1.15);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceMishkatArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && halfW > 2) {
      strokeOpticalGoldRim(() => traceMishkatArch(Math.max(6, halfW), Math.max(6, halfH)), rimA, 1.12);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "astrolabe_zenith_arc_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * e;
    if (rad > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.80;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, rad), 0, Math.PI * 2);
      }, rimA, 1.08);
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(6, rad * 0.78), 0, Math.PI * 2);
      }, rimA * 0.48, 0.72);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "orrery_celestial_meridian_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W * 0.58, H * 0.58);
    const r = e * maxR;
    const rot = e * Math.PI * 0.42;
    const traceOrreryAperture = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2 + rot;
        const lobe = 1 + 0.06 * Math.cos(a * 4) * smoothBell(t);
        const px = cx + Math.cos(a) * rad * lobe;
        const py = cy + Math.sin(a) * rad * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceOrreryAperture(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01 && r > 4) {
      strokeOpticalGoldRim(() => traceOrreryAperture(r), rimA, 1.06);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(147, 197, 253, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.86, r * 0.36, rot, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sapphire_qandil_cobalt_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.58, H * 0.58);
    const r = e * maxR;
    const rot = e * Math.PI * 0.25;
    const traceOctagram = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const pts = 8;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceOctagram(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01 && r > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(96, 165, 250, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceOctagram(r, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceOctagram(r * 0.92, rot), rimA, 1.02);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mashrabiya_cedar_lattice_parting") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const crownDrop = H * 0.09 * smoothBell(t);
    const traceLatticePart = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, crownDrop, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - crownDrop, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceLatticePart(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.36).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "jade_mishkat_arch_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxW = W * 0.66;
    const maxH = H * 0.66;
    const hw = maxW * e;
    const hh = maxH * e;
    const tracePointedArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh * 1.08);
      ctx.quadraticCurveTo(cx + rw * 0.92, cy - rh * 0.52, cx + rw, cy + rh * 0.24);
      ctx.lineTo(cx + rw, cy + rh * 1.08);
      ctx.lineTo(cx - rw, cy + rh * 1.08);
      ctx.lineTo(cx - rw, cy + rh * 0.24);
      ctx.quadraticCurveTo(cx - rw * 0.92, cy - rh * 0.52, cx, cy - rh * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      tracePointedArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 15;
      tracePointedArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => tracePointedArch(hw * 0.94, hh * 0.94), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "amber_tasbih_meridian_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const sweepX = -W * 0.14 + e * W * 1.28;
    const bow = W * 0.14 * smoothBell(t);
    const traceMeridianVeil = (sx: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, 0);
      ctx.quadraticCurveTo(sx + bow, H * 0.5, sx, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceMeridianVeil(sweepX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(sweepX, 0);
          ctx.quadraticCurveTo(sweepX + bow, H * 0.5, sweepX, H);
        },
        rimA,
        1.06,
      );
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let bi = 0; bi < 7; bi++) {
        const bu = (bi + 0.5) / 7;
        const inv = 1 - bu;
        const bx = inv * inv * sweepX + 2 * inv * bu * (sweepX + bow) + bu * bu * sweepX;
        const by = bu * H;
        ctx.fillStyle = `rgba(253, 224, 71, ${(rimA * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 5.5 + (bi % 2) * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "lapis_muhaqqaq_folio_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const notch = H * 0.065 * smoothBell(t);
    const traceFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx, notch);
      ctx.lineTo(cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.lineTo(cx, H - notch);
      ctx.lineTo(cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "lapis_muqarnas_vault_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * e;
    const rot = e * 0.38;
    const traceMuqarnasStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMuqarnasStar(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && rad > 4) {
      strokeOpticalGoldRim(() => {
        traceMuqarnasStar(rad, rot);
      }, rimA, 1.06);
      strokeOpticalGoldRim(() => {
        traceMuqarnasStar(rad * 0.82, -rot * 0.5);
      }, rimA * 0.52, 0.72);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "samarkand_calligraphy_scroll_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.54 * e;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - halfW, 0, halfW * 2, H);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && halfW > 4) {
      strokeOpticalGoldRim(() => {
        ctx.beginPath();
        ctx.moveTo(cx - halfW, 0);
        ctx.lineTo(cx - halfW, H);
        ctx.moveTo(cx + halfW, 0);
        ctx.lineTo(cx + halfW, H);
      }, rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qayrawan_lantern_arch_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.68 * e;
    const hh = H * 0.68 * e;
    const traceHorseshoeArch = (rx: number, ry: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry * 1.04);
      ctx.bezierCurveTo(cx + rx * 0.95, cy - ry * 0.54, cx + rx * 1.04, cy + ry * 0.36, cx, cy + ry);
      ctx.bezierCurveTo(cx - rx * 1.04, cy + ry * 0.36, cx - rx * 0.95, cy - ry * 0.54, cx, cy - ry * 1.04);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceHorseshoeArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.82;
    if (rimA > 0.01 && hw > 4) {
      strokeOpticalGoldRim(() => {
        traceHorseshoeArch(hw, hh);
      }, rimA, 1.08);
      strokeOpticalGoldRim(() => {
        traceHorseshoeArch(hw * 0.86, hh * 0.86);
      }, rimA * 0.48, 0.70);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bukhara_turquoise_dome_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxW = W * 0.68;
    const maxH = H * 0.68;
    const hw = maxW * e;
    const hh = maxH * e;
    const traceBukharaDome = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh * 1.10);
      ctx.bezierCurveTo(cx + rw * 0.88, cy - rh * 0.72, cx + rw * 1.06, cy - rh * 0.08, cx + rw * 0.92, cy + rh * 0.42);
      ctx.lineTo(cx + rw, cy + rh * 1.06);
      ctx.lineTo(cx - rw, cy + rh * 1.06);
      ctx.lineTo(cx - rw * 0.92, cy + rh * 0.42);
      ctx.bezierCurveTo(cx - rw * 1.06, cy - rh * 0.08, cx - rw * 0.88, cy - rh * 0.72, cx, cy - rh * 1.10);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceBukharaDome(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceBukharaDome(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBukharaDome(hw * 0.94, hh * 0.94), rimA, 1.08);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const apexY = cy - hh * 1.04;
      for (let ri = 0; ri < 8; ri++) {
        const ang = (ri / 8) * Math.PI * 2 + e * 0.5;
        const rLen = 14 + 10 * rimA;
        ctx.strokeStyle = `rgba(253, 230, 138, ${(rimA * 0.58).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 4, apexY + Math.sin(ang) * 4);
        ctx.lineTo(cx + Math.cos(ang) * rLen, apexY + Math.sin(ang) * rLen);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cordoba_amber_arch_curtain") {
    drawPrev();
    const e = easeInOutCubic(t);
    const halfGap = W * 0.58 * e;
    const cx = W * 0.5;
    const archBow = W * 0.10 * smoothBell(t);
    const traceCurtainAperture = (g: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - g, 0);
      ctx.lineTo(cx + g, 0);
      ctx.quadraticCurveTo(cx + g + archBow, H * 0.48, cx + g, H);
      ctx.lineTo(cx - g, H);
      ctx.quadraticCurveTo(cx - g - archBow, H * 0.48, cx - g, 0);
      ctx.closePath();
    };
    if (halfGap > 1) {
      ctx.save();
      traceCurtainAperture(halfGap);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.85;
    if (rimA > 0.01 && halfGap > 2) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.quadraticCurveTo(cx - halfGap - archBow, H * 0.48, cx - halfGap, H);
      ctx.moveTo(cx + halfGap, 0);
      ctx.quadraticCurveTo(cx + halfGap + archBow, H * 0.48, cx + halfGap, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfGap, 0);
          ctx.quadraticCurveTo(cx - halfGap - archBow, H * 0.48, cx - halfGap, H);
          ctx.moveTo(cx + halfGap, 0);
          ctx.quadraticCurveTo(cx + halfGap + archBow, H * 0.48, cx + halfGap, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "obsidian_kufic_brass_sweep") {
    drawPrev();
    const e = easeInOutCubic(t);
    const diagSpan = W + H * 0.42;
    const sweepPos = -H * 0.24 + e * (diagSpan + H * 0.48);
    const curveBow = W * 0.12 * smoothBell(t);
    const traceKuficSweep = (s: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(s, 0);
      ctx.quadraticCurveTo(s - H * 0.16 + curveBow, H * 0.5, s - H * 0.34, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceKuficSweep(sweepPos);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 164, 65, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(sweepPos, 0);
      ctx.quadraticCurveTo(sweepPos - H * 0.16 + curveBow, H * 0.5, sweepPos - H * 0.34, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(sweepPos, 0);
          ctx.quadraticCurveTo(sweepPos - H * 0.16 + curveBow, H * 0.5, sweepPos - H * 0.34, H);
        },
        rimA,
        1.10,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qibla_armillary_azimuth_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = e * maxR;
    const rot = e * Math.PI * 0.42;
    const bell = smoothBell(t);
    const traceArmillary = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2 + rot;
        const lobe = 1 + 0.07 * Math.cos(a * 4) * bell;
        const px = cx + Math.cos(a) * rad * lobe;
        const py = cy + Math.sin(a) * rad * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceArmillary(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = bell * 0.84;
    if (rimA > 0.01 && r > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.88, r * 0.38, rot, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceArmillary(r), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "emerald_fanous_sanctuary_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const bell = smoothBell(t);
    const sweepY = H * (1 - e);
    const archCurve = H * 0.085 * bell;
    const traceFanousVeil = (yEdge: number) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, yEdge);
      ctx.quadraticCurveTo(W * 0.5, yEdge - archCurve, W, yEdge);
      ctx.lineTo(W, H);
      ctx.closePath();
    };
    if (e > 0.005) {
      ctx.save();
      traceFanousVeil(sweepY);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = bell * 0.84;
    if (rimA > 0.01 && e > 0.01 && e < 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(110, 231, 183, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(0, sweepY);
      ctx.quadraticCurveTo(W * 0.5, sweepY - archCurve, W, sweepY);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(0, sweepY);
          ctx.quadraticCurveTo(W * 0.5, sweepY - archCurve, W, sweepY);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "iznik_octagram_tile_parting") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const crownDrop = H * 0.10 * smoothBell(t);
    const traceIznikPart = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, crownDrop, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - crownDrop, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceIznikPart(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(94, 234, 212, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cordoba_sundial_gnomon_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.64;
    const r = maxR * e;
    const rot = e * 0.52;
    const traceSundialIris = (rad: number, ang: number) => {
      ctx.beginPath();
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2 + ang;
        const lobe = 1 + 0.055 * Math.cos(a * 8) * smoothBell(t);
        const px = cx + Math.cos(a) * rad * lobe;
        const py = cy + Math.sin(a) * rad * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceSundialIris(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && r > 4) {
      strokeOpticalGoldRim(() => traceSundialIris(r, rot), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cedar_muqarnas_star_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.68;
    const r = maxR * e;
    const rot = e * 0.36;
    const traceMuqarnasStar = (rad: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? rad : rad * 0.76;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceMuqarnasStar(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && r > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMuqarnasStar(r, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMuqarnasStar(r * 0.90, -rot * 0.4), rimA, 1.02);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kufic_parchment_arch_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.09 * smoothBell(t);
    const traceKuficUnfurl = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKuficUnfurl(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.84;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(253, 224, 132, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 44 (60f @ 60fps): Cordoba Alabaster Arch Iris — double horseshoe voussoir arch aperture with warm alabaster-gold rim
  if (transition === "cordoba_alabaster_arch_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const hw = W * 0.70 * e;
    const hh = H * 0.70 * e;
    const traceCordobaHorseshoe = (rx: number, ry: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry * 1.06);
      ctx.bezierCurveTo(cx + rx * 1.04, cy - ry * 0.62, cx + rx * 1.12, cy + ry * 0.28, cx + rx * 0.62, cy + ry * 0.72);
      ctx.lineTo(cx + rx * 0.62, cy + ry * 1.06);
      ctx.lineTo(cx - rx * 0.62, cy + ry * 1.06);
      ctx.lineTo(cx - rx * 0.62, cy + ry * 0.72);
      ctx.bezierCurveTo(cx - rx * 1.12, cy + ry * 0.28, cx - rx * 1.04, cy - ry * 0.62, cx, cy - ry * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceCordobaHorseshoe(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(254, 243, 199, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceCordobaHorseshoe(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceCordobaHorseshoe(hw * 0.93, hh * 0.93), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 44 (60f @ 60fps): Marquetry Cedar Star Veil — rotating 8-fold Andalusian khatam star aperture with warm amber filigree
  if (transition === "marquetry_cedar_star_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * e;
    const rot = e * 0.44;
    const traceMarquetryStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.66;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMarquetryStar(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.85;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceMarquetryStar(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMarquetryStar(rad * 0.90, -rot * 0.45), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 44 (60f @ 60fps): Saffron Quill Folio Sweep — curved calligraphic parchment sweep with luminous saffron sparks
  if (transition === "saffron_quill_folio_sweep") {
    drawPrev();
    const e = easeInOutCubic(t);
    const sweepX = -W * 0.16 + e * W * 1.32;
    const bow = W * 0.16 * smoothBell(t);
    const traceQuillSweep = (sx: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, 0);
      ctx.bezierCurveTo(sx + bow * 1.2, H * 0.34, sx - bow * 0.45, H * 0.66, sx, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceQuillSweep(sweepX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(sweepX, 0);
          ctx.bezierCurveTo(sweepX + bow * 1.2, H * 0.34, sweepX - bow * 0.45, H * 0.66, sweepX, H);
        },
        rimA,
        1.08,
      );
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let si = 0; si < 6; si++) {
        const su = (si + 0.5) / 6;
        const inv = 1 - su;
        const sx =
          inv * inv * inv * sweepX +
          3 * inv * inv * su * (sweepX + bow * 1.2) +
          3 * inv * su * su * (sweepX - bow * 0.45) +
          su * su * su * sweepX;
        const sy = su * H;
        ctx.fillStyle = `rgba(253, 224, 132, ${(rimA * 0.74).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.8 + (si % 2) * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "fez_zellige_octagram_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const r = maxR * e;
    const rot = e * 0.48;
    const traceZelligeOctagram = (rad: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? rad : rad * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceZelligeOctagram(r, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && r > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceZelligeOctagram(r, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceZelligeOctagram(r * 0.91, -rot * 0.35), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qarawiyyin_arch_lattice_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * e;
    const halfH = H * 0.66 * e;
    const traceQarawiyyinArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.04, cy + hh * 0.38, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.38, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceQarawiyyinArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceQarawiyyinArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceQarawiyyinArch(halfW * 0.89, halfH * 0.89), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "maghribi_gold_folio_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceMaghribiFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceMaghribiFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(251, 191, 36, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "alhambra_muqarnas_star_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const rot = e * 0.52;
    const traceMuqarnasStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceMuqarnasStar(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMuqarnasStar(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMuqarnasStar(rad * 0.88, -rot * 0.4), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "isfahan_turquoise_arch_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceIsfahanArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.05);
      ctx.bezierCurveTo(cx + hw * 0.92, cy - hh * 0.62, cx + hw * 1.06, cy + hh * 0.32, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.32, cx - hw * 0.92, cy - hh * 0.62, cx, cy - hh * 1.05);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceIsfahanArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceIsfahanArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceIsfahanArch(halfW * 0.89, halfH * 0.89), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "andalusi_gold_folio_cascade") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const archCrest = H * 0.09 * smoothBell(t);
    const traceAndalusiFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archCrest, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archCrest, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAndalusiFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(251, 191, 36, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 49 (66f @ 60fps): Fez Octagram Lattice Iris — 8-fold emerald-gold carved cedar lattice portal expanding cleanly from center
  if (transition === "fez_octagram_lattice_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.70;
    const rad = maxR * e;
    const rot = e * 0.38;
    const traceFezOctagram = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.69;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceFezOctagram(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceFezOctagram(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceFezOctagram(rad * 0.91, -rot * 0.42), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 49 (66f @ 60fps): Qayrawan Meridian Arc Veil — sweeping Maghribi pointed arch meridian aperture with brass-teal rim
  if (transition === "qayrawan_meridian_arc_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const hw = W * 0.72 * e;
    const hh = H * 0.72 * e;
    const traceQayrawanArch = (rx: number, ry: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry * 1.05);
      ctx.bezierCurveTo(cx + rx * 0.96, cy - ry * 0.60, cx + rx * 1.08, cy + ry * 0.24, cx + rx * 0.66, cy + ry * 0.72);
      ctx.lineTo(cx + rx * 0.66, cy + ry * 1.06);
      ctx.lineTo(cx - rx * 0.66, cy + ry * 1.06);
      ctx.lineTo(cx - rx * 0.66, cy + ry * 0.72);
      ctx.bezierCurveTo(cx - rx * 1.08, cy + ry * 0.24, cx - rx * 0.96, cy - ry * 0.60, cx, cy - ry * 1.05);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceQayrawanArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(94, 234, 212, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceQayrawanArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceQayrawanArch(hw * 0.92, hh * 0.92), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 49 (66f @ 60fps): Maghribi Gilded Folio Sweep — curved calligraphic Maghribi parchment sweep with emerald-gold bokeh crest
  if (transition === "maghribi_gilded_folio_sweep") {
    drawPrev();
    const e = easeInOutCubic(t);
    const sweepX = -W * 0.16 + e * W * 1.32;
    const bow = W * 0.17 * smoothBell(t);
    const traceMaghribiSweep = (sx: number) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, 0);
      ctx.bezierCurveTo(sx - bow * 0.45, H * 0.34, sx + bow * 1.22, H * 0.66, sx, H);
      ctx.lineTo(0, H);
      ctx.closePath();
    };
    if (e > 0.002) {
      ctx.save();
      traceMaghribiSweep(sweepX);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01) {
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(sweepX, 0);
          ctx.bezierCurveTo(sweepX - bow * 0.45, H * 0.34, sweepX + bow * 1.22, H * 0.66, sweepX, H);
        },
        rimA,
        1.10,
      );
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let si = 0; si < 6; si++) {
        const su = (si + 0.5) / 6;
        const inv = 1 - su;
        const sx =
          inv * inv * inv * sweepX +
          3 * inv * inv * su * (sweepX - bow * 0.45) +
          3 * inv * su * su * (sweepX + bow * 1.22) +
          su * su * su * sweepX;
        const sy = su * H;
        ctx.fillStyle =
          si % 2 === 0
            ? `rgba(110, 231, 183, ${(rimA * 0.72).toFixed(3)})`
            : `rgba(253, 224, 132, ${(rimA * 0.76).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.6 + (si % 2) * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "alhambra_cobalt_star_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const rot = e * 0.42;
    const traceMuqarnasStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMuqarnasStar(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(96, 165, 250, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMuqarnasStar(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMuqarnasStar(rad, rot), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "granada_cobalt_arch_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const hw = W * 0.68 * e;
    const hh = H * 0.68 * e;
    const traceAlhambraArch = (wHalf: number, hHalf: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - wHalf, cy + hHalf);
      ctx.lineTo(cx - wHalf, cy - hHalf * 0.16);
      ctx.bezierCurveTo(cx - wHalf * 0.92, cy - hHalf * 0.96, cx - wHalf * 0.20, cy - hHalf * 1.12, cx, cy - hHalf * 1.16);
      ctx.bezierCurveTo(cx + wHalf * 0.20, cy - hHalf * 1.12, cx + wHalf * 0.92, cy - hHalf * 0.96, cx + wHalf, cy - hHalf * 0.16);
      ctx.lineTo(cx + wHalf, cy + hHalf);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceAlhambraArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAlhambraArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAlhambraArch(hw, hh), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "andalusi_gilded_folio_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceAndalusiFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAndalusiFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(96, 165, 250, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "samarkand_turquoise_sextant_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceSextantOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const ang = (i / pts) * Math.PI * 2 - Math.PI / 2 + e * 0.35;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceSextantOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceSextantOctagram(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSextantOctagram(rad), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cairo_mamluk_amber_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.72 * e;
    const hh = H * 0.72 * e;
    const traceMamlukArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.54, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.95, cy - h * 0.54, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceMamlukArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(251, 191, 36, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceMamlukArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMamlukArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bukhara_gilded_shamsa_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceShamsaFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceShamsaFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qayrawan_teak_rosette_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const rot = e * 0.56;
    const traceTeakRosette = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceTeakRosette(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 155, 43, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTeakRosette(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTeakRosette(rad * 0.87, -rot * 0.42), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "samarkand_meridian_arc_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceMeridianArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.60, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.60, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceMeridianArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMeridianArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMeridianArch(halfW * 0.89, halfH * 0.89), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bukhara_lapis_gilded_cascade") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const archCrest = H * 0.09 * smoothBell(t);
    const traceLapisFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archCrest, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archCrest, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceLapisFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(96, 165, 250, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }


  // Pass 53 (72f @ 60fps): Qayrawan Octagram Brass Iris — 16-vertex rotating brass-amber star aperture with turquoise-gold rim
  if (transition === "qayrawan_octagram_brass_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.44;
    const traceQayrawanOctagram = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceQayrawanOctagram(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceQayrawanOctagram(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceQayrawanOctagram(rad * 0.92, -rot * 0.38), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 53 (72f @ 60fps): Bukhara Turquoise Vault Veil — pointed turquoise-gold sanctuary arch expanding cleanly
  if (transition === "bukhara_turquoise_vault_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.51;
    const hw = W * 0.70 * e;
    const hh = H * 0.70 * e;
    const traceBukharaArch = (wHalf: number, hHalf: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - wHalf, cy + hHalf);
      ctx.lineTo(cx - wHalf, cy - hHalf * 0.14);
      ctx.bezierCurveTo(cx - wHalf * 0.94, cy - hHalf * 0.94, cx - wHalf * 0.22, cy - hHalf * 1.12, cx, cy - hHalf * 1.16);
      ctx.bezierCurveTo(cx + wHalf * 0.22, cy - hHalf * 1.12, cx + wHalf * 0.94, cy - hHalf * 0.94, cx + wHalf, cy - hHalf * 0.14);
      ctx.lineTo(cx + wHalf, cy + hHalf);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceBukharaArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceBukharaArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBukharaArch(hw * 0.92, hh * 0.92), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  // Pass 53 (72f @ 60fps): Samarkand Lapis Folio Unfurl — symmetrical gilded lapis manuscript veil opening from center
  if (transition === "samarkand_lapis_folio_unfurl") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceSamarkandFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceSamarkandFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "konya_turquoise_star_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.62;
    const rad = maxR * e;
    const rot = (1 - e) * Math.PI * 0.36;
    const traceKonyaStar = (r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = rot + (i * Math.PI) / 8;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceKonyaStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKonyaStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKonyaStar(rad * 0.94), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "baghdad_armillary_meridian_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const rx = W * 0.72 * e;
    const ry = H * 0.68 * e;
    if (rx > 1 && ry > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && rx > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(94, 234, 212, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.88, ry * 0.88, 0.25 * (1 - e), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2);
        },
        rimA,
        1.04,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "iznik_cobalt_floral_cascade") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const archCrest = H * 0.095 * smoothBell(t);
    const traceIznikArch = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archCrest, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archCrest, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceIznikArch(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cordoba_ivory_octagram_iris") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.48;
    const traceIvoryOctagram = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.73;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceIvoryOctagram(rad, rot);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(254, 243, 199, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceIvoryOctagram(rad, rot);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceIvoryOctagram(rad * 0.88, -rot * 0.45), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "nishapur_turquoise_torquetum_veil") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceTorquetumArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.95, cy - hh * 0.58, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.95, cy - hh * 0.58, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceTorquetumArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTorquetumArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTorquetumArch(halfW * 0.89, halfH * 0.89), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "herat_lapis_shamsa_cascade") {
    drawPrev();
    const e = easeInOutCubic(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const archCrest = H * 0.09 * smoothBell(t);
    const traceHeratFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archCrest, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archCrest, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceHeratFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "damascus_emerald_sundial_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceSundialStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.20;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceSundialStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceSundialStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSundialStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "cordoba_voussoir_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceCordobaArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.96, cy - h * 0.52, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.96, cy - h * 0.52, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceCordobaArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(220, 38, 38, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceCordobaArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceCordobaArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "umayyad_gilded_mosaic_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceMosaicFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceMosaicFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "maragheh_quadrant_azimuth_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceQuadrantRose = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.22;
        const rr = i % 2 === 0 ? r : r * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceQuadrantRose(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(129, 140, 248, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceQuadrantRose(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceQuadrantRose(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "alquds_golden_arch_lantern_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceAlqudsArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.96, cy - h * 0.52, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.96, cy - h * 0.52, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceAlqudsArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(132, 204, 22, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceAlqudsArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAlqudsArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mosul_inlaid_octagram_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceMosulFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceMosulFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(226, 232, 240, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "toledo_astrolabe_rete_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceAstrolabeRete = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceAstrolabeRete(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceAstrolabeRete(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAstrolabeRete(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tlemcen_horseshoe_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceTlemcenArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.98, cy - h * 0.54, cx + w * 1.02, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.02, cy + h * 0.36, cx - w * 0.98, cy - h * 0.54, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceTlemcenArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceTlemcenArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTlemcenArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "shiraz_rose_gold_folio_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.08 * smoothBell(t);
    const traceShirazFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceShirazFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(244, 63, 94, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }
  if (transition === "palermo_astrolabe_celestial_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const tracePalermoStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      tracePalermoStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 5) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      tracePalermoStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => tracePalermoStar(rad * 0.92), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sanaa_qamariya_stained_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.64 * e;
    const halfH = H * 0.64 * e;
    const traceQamariyaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.44, cx + hw * 1.02, cy + hh * 0.42, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.02, cy + hh * 0.42, cx - hw * 0.98, cy - hh * 0.44, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceQamariyaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 5) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceQamariyaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.36).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceQamariyaArch(halfW * 0.92, halfH * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceQamariyaArch(halfW * 0.86, halfH * 0.86), rimA, 1.0);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "timbuktu_sankore_parchment_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.075 * smoothBell(t);
    const traceSankoreFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceSankoreFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(253, 224, 132, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.05,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }


  if (transition === "fustat_astrolabe_azimuth_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceFustatRete = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.84;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceFustatRete(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceFustatRete(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceFustatRete(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tlemcen_horseshoe_lantern_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceTlemcenHorseshoe = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 1.08, cy - h * 0.56, cx + w * 0.86, cy + h * 0.34, cx + w * 0.54, cy + h);
      ctx.lineTo(cx - w * 0.54, cy + h);
      ctx.bezierCurveTo(cx - w * 0.86, cy + h * 0.34, cx - w * 1.08, cy - h * 0.56, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceTlemcenHorseshoe(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(251, 191, 36, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceTlemcenHorseshoe(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTlemcenHorseshoe(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kashan_lusterware_star_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.085 * smoothBell(t);
    const traceKashanFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKashanFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(96, 165, 250, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "merv_observatory_armillary_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceMervArmillary = (r: number) => {
      const pts = 20;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMervArmillary(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceMervArmillary(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMervArmillary(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "marrakech_koutoubia_zellij_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceKoutoubiaOgee = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.92, cy - h * 0.58, cx + w * 1.08, cy + h * 0.24, cx + w * 0.50, cy + h);
      ctx.lineTo(cx - w * 0.50, cy + h);
      ctx.bezierCurveTo(cx - w * 1.08, cy + h * 0.24, cx - w * 0.92, cy - h * 0.58, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceKoutoubiaOgee(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(234, 88, 12, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceKoutoubiaOgee(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.36).toFixed(3)})`;
      ctx.lineWidth = 6.5;
      traceKoutoubiaOgee(hw * 0.90, hh * 0.90);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKoutoubiaOgee(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sarajevo_sebilj_copper_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.088 * smoothBell(t);
    const traceSebiljCurtain = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceSebiljCurtain(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "merv_armillary_celestial_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceMervArmillary = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.84;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMervArmillary(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceMervArmillary(rad);
      ctx.stroke();
      // Subtle counter-rotating inner armillary meridian ring
      ctx.strokeStyle = `rgba(253, 224, 132, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(2, rad * 0.86), Math.max(2, rad * 0.54), e * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMervArmillary(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tabriz_cobalt_muqarnas_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.67 * e;
    const traceTabrizArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.09);
      ctx.bezierCurveTo(cx + w * 0.88, cy - h * 0.62, cx + w * 1.06, cy + h * 0.28, cx + w * 0.64, cy + h);
      ctx.lineTo(cx - w * 0.64, cy + h);
      ctx.bezierCurveTo(cx - w * 1.06, cy + h * 0.28, cx - w * 0.88, cy - h * 0.62, cx, cy - h * 1.09);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceTabrizArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(29, 78, 216, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceTabrizArch(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceTabrizArch(hw * 0.93, hh * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTabrizArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "aleppo_citadel_star_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.042 * smoothBell(t);
    const traceAleppoLattice = (hw: number) => {
      const segs = 8;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAleppoLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 155, 43, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAleppoLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAleppoLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "merv_wisdom_balance_zenith_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.62;
    const rad = maxR * e;
    const traceMervRosette = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.84;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceMervRosette(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMervRosette(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMervRosette(rad * 0.92), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "yazd_badgir_turquoise_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const archTop = H * (1.05 - 1.18 * e);
    const halfW = W * (0.28 + 0.50 * e);
    const traceYazdArch = (topY: number, hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, H + 4);
      ctx.lineTo(cx - hw, topY + hw * 0.58);
      ctx.quadraticCurveTo(cx - hw * 0.82, topY + hw * 0.08, cx, topY);
      ctx.quadraticCurveTo(cx + hw * 0.82, topY + hw * 0.08, cx + hw, topY + hw * 0.58);
      ctx.lineTo(cx + hw, H + 4);
      ctx.closePath();
    };
    if (e > 0.01) {
      ctx.save();
      traceYazdArch(archTop, halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && e > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceYazdArch(archTop, halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceYazdArch(archTop + 6, halfW * 0.94), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "chinguetti_sahara_folio_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.085 * smoothBell(t);
    const traceChinguettiFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceChinguettiFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mardin_artuqid_clock_gear_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceMardinGear = (r: number) => {
      const pts = 28;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.85;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMardinGear(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceMardinGear(rad);
      ctx.stroke();
      // Counter-rotating inner Artuqid water-clock meridian ellipse
      ctx.strokeStyle = `rgba(247, 206, 104, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(2, rad * 0.84), Math.max(2, rad * 0.54), -e * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMardinGear(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "multan_kashigari_cobalt_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.67 * e;
    const traceMultanArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.10);
      ctx.bezierCurveTo(cx + w * 0.86, cy - h * 0.60, cx + w * 1.06, cy + h * 0.28, cx + w * 0.64, cy + h);
      ctx.lineTo(cx - w * 0.64, cy + h);
      ctx.bezierCurveTo(cx - w * 1.06, cy + h * 0.28, cx - w * 0.86, cy - h * 0.60, cx, cy - h * 1.10);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceMultanArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceMultanArch(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = `rgba(226, 232, 240, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 6.5;
      traceMultanArch(hw * 0.92, hh * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMultanArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "khiva_itchan_kala_majolica_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.040 * smoothBell(t);
    const traceKhivaMajolica = (hw: number) => {
      const segs = 10;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKhivaMajolica(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKhivaMajolica(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKhivaMajolica(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "khiva_majolica_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.62;
    const rad = maxR * e;
    const traceKhivaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceKhivaStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKhivaStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKhivaStar(rad * 0.92), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "seville_horseshoe_arch_amber_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const archTop = H * (1.05 - 1.18 * e);
    const halfW = W * (0.28 + 0.50 * e);
    const traceSevilleArch = (topY: number, hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, H + 4);
      ctx.lineTo(cx - hw, topY + hw * 0.62);
      ctx.quadraticCurveTo(cx - hw * 0.92, topY + hw * 0.06, cx, topY);
      ctx.quadraticCurveTo(cx + hw * 0.92, topY + hw * 0.06, cx + hw, topY + hw * 0.62);
      ctx.lineTo(cx + hw, H + 4);
      ctx.closePath();
    };
    if (e > 0.01) {
      ctx.save();
      traceSevilleArch(archTop, halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && e > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceSevilleArch(archTop, halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSevilleArch(archTop + 6, halfW * 0.94), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tarim_hadrami_folio_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.082 * smoothBell(t);
    const traceTarimFolio = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTarimFolio(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(251, 191, 36, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "rayy_sextant_meridian_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceRayyMeridian = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.84;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceRayyMeridian(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceRayyMeridian(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(247, 206, 104, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, rad * 0.84), -Math.PI * 0.85 + e * 0.4, -Math.PI * 0.15 + e * 0.4);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceRayyMeridian(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zanzibar_coral_arch_emerald_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.67 * e;
    const traceZanzibarArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.88, cy - h * 0.58, cx + w * 1.06, cy + h * 0.28, cx + w * 0.64, cy + h);
      ctx.lineTo(cx - w * 0.64, cy + h);
      ctx.bezierCurveTo(cx - w * 1.06, cy + h * 0.28, cx - w * 0.88, cy - h * 0.58, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceZanzibarArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceZanzibarArch(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = `rgba(214, 211, 209, ${(rimA * 0.40).toFixed(3)})`;
      ctx.lineWidth = 6.2;
      traceZanzibarArch(hw * 0.92, hh * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceZanzibarArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sivas_gok_medrese_star_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.084 * smoothBell(t);
    const traceSivasUnfurl = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceSivasUnfurl(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(14, 165, 233, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sivas_seljuk_sundial_star_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceSivasStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceSivasStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceSivasStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSivasStar(rad * 0.92), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "lamu_coral_arch_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceLamuArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.48, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.48, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceLamuArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceLamuArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceLamuArch(halfW * 0.90, halfH * 0.90), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kashgar_jade_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.042 * smoothBell(t);
    const traceKashgarLattice = (hw: number) => {
      const segs = 12;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKashgarLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKashgarLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKashgarLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "samarra_malwiya_spiral_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceSamarraSpiral = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.36;
        const rr = i % 2 === 0 ? r : r * 0.85;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceSamarraSpiral(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceSamarraSpiral(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(247, 206, 104, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, rad * 0.86), -Math.PI * 0.90 + e * 0.45, -Math.PI * 0.10 + e * 0.45);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSamarraSpiral(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kilwa_coral_dome_emerald_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.67 * e;
    const traceKilwaDome = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.90, cy - h * 0.56, cx + w * 1.06, cy + h * 0.28, cx + w * 0.64, cy + h);
      ctx.lineTo(cx - w * 0.64, cy + h);
      ctx.bezierCurveTo(cx - w * 1.06, cy + h * 0.28, cx - w * 0.90, cy - h * 0.56, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceKilwaDome(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceKilwaDome(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = `rgba(231, 229, 228, ${(rimA * 0.40).toFixed(3)})`;
      ctx.lineWidth = 6.2;
      traceKilwaDome(hw * 0.92, hh * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKilwaDome(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "balkh_lapis_octagon_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.084 * smoothBell(t);
    const traceBalkhUnfurl = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceBalkhUnfurl(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "qazvin_celestial_meridian_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const r = maxR * e;
    const traceQazvinMeridian = (rad: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? rad : rad * 0.85;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceQazvinMeridian(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && r > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceQazvinMeridian(r);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceQazvinMeridian(r * 0.94), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tunis_zaytuna_arch_amber_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.66 * e;
    const hh = H * 0.66 * e;
    const traceZaytunaArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.98, cy - h * 0.48, cx + w * 1.02, cy + h * 0.44, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.02, cy + h * 0.44, cx - w * 0.98, cy - h * 0.48, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceZaytunaArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceZaytunaArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceZaytunaArch(hw * 0.94, hh * 0.94), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ghadames_oasis_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.56 * e;
    const archDip = H * 0.086 * smoothBell(t);
    const traceGhadamesUnfurl = (hw: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.quadraticCurveTo(cx, archDip, cx + hw, 0);
      ctx.lineTo(cx + hw, H);
      ctx.quadraticCurveTo(cx, H - archDip, cx - hw, H);
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceGhadamesUnfurl(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(
        () => {
          ctx.beginPath();
          ctx.moveTo(cx - halfW, 0);
          ctx.lineTo(cx - halfW, H);
          ctx.moveTo(cx + halfW, 0);
          ctx.lineTo(cx + halfW, H);
        },
        rimA,
        1.06,
      );
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "balkh_lapis_astrolabe_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceBalkhAstrolabe = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceBalkhAstrolabe(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceBalkhAstrolabe(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(96, 165, 250, ${(rimA * 0.36).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBalkhAstrolabe(rad * 0.92), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "meknes_zellij_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceMeknesArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.52, cx + hw * 1.08, cy + hh * 0.32, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.08, cy + hh * 0.32, cx - hw * 0.98, cy - hh * 0.52, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceMeknesArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMeknesArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMeknesArch(halfW * 0.90, halfH * 0.90), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "amasya_timber_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.044 * smoothBell(t);
    const traceAmasyaLattice = (hw: number) => {
      const segs = 14;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAmasyaLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAmasyaLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAmasyaLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "divrigi_sandstone_portal_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceDivrigiSunStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceDivrigiSunStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceDivrigiSunStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceDivrigiSunStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "nablus_olive_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.68 * e;
    const hh = H * 0.68 * e;
    const traceNablusArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.98, cy - h * 0.46, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.98, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceNablusArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(132, 204, 22, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceNablusArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceNablusArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "djerba_turquoise_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.044 * smoothBell(t);
    const traceDjerbaLattice = (hw: number) => {
      const segs = 14;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceDjerbaLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceDjerbaLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceDjerbaLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ghazni_marble_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceGhazniOctagram = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceGhazniOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceGhazniOctagram(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceGhazniOctagram(rad * 0.90), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tetouan_zellij_horseshoe_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceTetouanArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.48, cx + hw * 1.06, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.48, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceTetouanArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTetouanArch(halfW, halfH);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTetouanArch(halfW * 0.90, halfH * 0.90), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "diriyah_najdi_crenellation_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.044 * smoothBell(t);
    const traceDiriyahCrenellation = (hw: number) => {
      const segs = 14;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceDiriyahCrenellation(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.50).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceDiriyahCrenellation(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceDiriyahCrenellation(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "erzurum_basalt_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceErzurumStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.32;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceErzurumStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceErzurumStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceErzurumStar(rad * 0.90), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sfax_limestone_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.68 * e;
    const hh = H * 0.68 * e;
    const traceSfaxArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.98, cy - h * 0.48, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.98, cy - h * 0.48, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceSfaxArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 155, 43, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceSfaxArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSfaxArch(hw * 0.91, hh * 0.91), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kerman_turquoise_qanat_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const jag = W * 0.044 * smoothBell(t);
    const traceKermanQanat = (hw: number) => {
      const segs = 14;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? jag : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKermanQanat(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(14, 165, 233, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKermanQanat(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKermanQanat(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bidar_silver_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.34;
    const traceBidarOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceBidarOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(226, 232, 240, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBidarOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 6;
      traceBidarOctagram(rad * 0.90);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBidarOctagram(rad * 0.96), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sheki_shebeke_prism_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceShekiArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.48, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.48, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceShekiArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceShekiArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.40).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceShekiArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceShekiArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "srinagar_walnut_khatamband_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.046 * smoothBell(t);
    const traceKhatamband = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKhatamband(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKhatamband(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKhatamband(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "diyarbakir_ablaq_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.34;
    const traceDiyarbakirOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceDiyarbakirOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(226, 232, 240, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceDiyarbakirOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 6;
      traceDiyarbakirOctagram(rad * 0.90);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceDiyarbakirOctagram(rad * 0.96), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "thatta_kashi_cobalt_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceThattaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.48, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.48, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceThattaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(6, 182, 212, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceThattaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceThattaArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceThattaArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "agadez_sahel_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.046 * smoothBell(t);
    const traceAgadezLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAgadezLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAgadezLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAgadezLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kayseri_seljuk_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.34;
    const traceKayseriOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceKayseriOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKayseriOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.48).toFixed(3)})`;
      ctx.lineWidth = 6;
      traceKayseriOctagram(rad * 0.90);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKayseriOctagram(rad * 0.96), rimA, 1.04);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bijapur_basalt_dome_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceBijapurDome = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.48, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.48, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceBijapurDome(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBijapurDome(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceBijapurDome(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBijapurDome(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sousse_ribat_limestone_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.046 * smoothBell(t);
    const traceSousseRibat = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceSousseRibat(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(218, 186, 134, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceSousseRibat(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSousseRibat(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "turkistan_timurid_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.36;
    const traceTurkistanOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.73;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceTurkistanOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTurkistanOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceTurkistanOctagram(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTurkistanOctagram(rad * 0.96), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "golconda_deccan_emerald_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceGolcondaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.09);
      ctx.bezierCurveTo(cx + hw * 0.97, cy - hh * 0.47, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.97, cy - hh * 0.47, cx, cy - hh * 1.09);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceGolcondaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceGolcondaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceGolcondaArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceGolcondaArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "djenne_toron_terracotta_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceDjenneLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceDjenneLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceDjenneLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceDjenneLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "baku_shirvanshah_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.36;
    const traceBakuOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.73;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceBakuOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBakuOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceBakuOctagram(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBakuOctagram(rad * 0.96), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mombasa_swahili_coral_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceMombasaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.09);
      ctx.bezierCurveTo(cx + hw * 0.97, cy - hh * 0.47, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.97, cy - hh * 0.47, cx, cy - hh * 1.09);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceMombasaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(13, 148, 136, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMombasaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceMombasaArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMombasaArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tashkent_hazrati_majolica_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceTashkentLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTashkentLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTashkentLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTashkentLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "nakhchivan_kufic_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.36;
    const traceNakhchivanOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.73;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceNakhchivanOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceNakhchivanOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(154, 78, 42, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceNakhchivanOctagram(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceNakhchivanOctagram(rad * 0.96), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "taza_bronze_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceTazaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.09);
      ctx.bezierCurveTo(cx + hw * 0.97, cy - hh * 0.47, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.97, cy - hh * 0.47, cx, cy - hh * 1.09);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceTazaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTazaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceTazaArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTazaArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "monastir_ribat_limestone_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceMonastirLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceMonastirLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(214, 188, 140, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMonastirLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMonastirLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "shakhrisabz_majolica_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceShakhrisabzOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceShakhrisabzOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(6, 182, 212, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceShakhrisabzOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(29, 78, 216, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceShakhrisabzOctagram(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceShakhrisabzOctagram(rad * 0.96), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "essaouira_atlantic_sapphire_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceEssaouiraArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.09);
      ctx.bezierCurveTo(cx + hw * 0.97, cy - hh * 0.47, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.97, cy - hh * 0.47, cx, cy - hh * 1.09);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceEssaouiraArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(2, 132, 199, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceEssaouiraArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceEssaouiraArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceEssaouiraArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "jeddah_roshan_teak_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceJeddahRoshan = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceJeddahRoshan(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(13, 148, 136, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceJeddahRoshan(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceJeddahRoshan(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "plovdiv_dzhumaya_solar_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.34;
    const tracePlovdivSolarStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.76;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      tracePlovdivSolarStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      tracePlovdivSolarStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 7;
      tracePlovdivSolarStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => tracePlovdivSolarStar(rad * 0.96), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "malacca_teak_jade_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceMalaccaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.09);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.48, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.96, cy - hh * 0.48, cx, cy - hh * 1.09);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceMalaccaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMalaccaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceMalaccaArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMalaccaArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "lucknow_imambara_marble_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceLucknowLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceLucknowLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(251, 191, 36, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceLucknowLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceLucknowLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }
  if (transition === "ardabil_cobalt_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const rot = e * 0.36;
    const traceArdabilOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + rot;
        const rr = i % 2 === 0 ? r : r * 0.73;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceArdabilOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(59, 130, 246, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceArdabilOctagram(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.46).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceArdabilOctagram(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceArdabilOctagram(rad * 0.96), rimA, 1.05);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ahmadabad_jali_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.68 * e;
    const halfH = H * 0.68 * e;
    const traceAhmadabadArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.09);
      ctx.bezierCurveTo(cx + hw * 0.97, cy - hh * 0.47, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.97, cy - hh * 0.47, cx, cy - hh * 1.09);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceAhmadabadArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAhmadabadArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceAhmadabadArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAhmadabadArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bejaia_cedar_ribat_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceBejaiaLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceBejaiaLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBejaiaLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBejaiaLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }


  if (transition === "alula_sandstone_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceAlulaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceAlulaStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 158, 11, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAlulaStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAlulaStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "turpan_emin_ochre_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceTurpanArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.94, cy - h * 0.48, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.94, cy - h * 0.48, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceTurpanArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(13, 148, 136, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTurpanArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTurpanArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zanjan_soltaniyeh_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceZanjanLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceZanjanLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(8, 145, 178, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceZanjanLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceZanjanLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "razgrad_ibrahim_solar_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceRazgradStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceRazgradStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceRazgradStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceRazgradStar(rad * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceRazgradStar(rad * 0.87), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "aceh_camphor_emerald_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * e;
    const halfH = H * 0.66 * e;
    const traceAcehArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceAcehArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAcehArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceAcehArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAcehArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ahmedabad_jaali_sandstone_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceAhmedabadLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceAhmedabadLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 155, 78, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAhmedabadLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAhmedabadLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ganja_turquoise_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceGanjaOctagram = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceGanjaOctagram(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.56).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceGanjaOctagram(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceGanjaOctagram(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kutahya_cobalt_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * e;
    const halfH = H * 0.65 * e;
    const traceKutahyaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceKutahyaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.56).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceKutahyaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(244, 63, 94, ${(rimA * 0.40).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceKutahyaArch(halfW * 0.93, halfH * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKutahyaArch(halfW, halfH), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "brunei_merbau_sanctuary_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceBruneiLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceBruneiLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBruneiLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBruneiLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }


  if (transition === "nain_stucco_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceNainStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceNainStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceNainStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceNainStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "jaunpur_atala_sandstone_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceJaunpurArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.94, cy - h * 0.48, cx + w * 1.04, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.36, cx - w * 0.94, cy - h * 0.48, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceJaunpurArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(15, 118, 110, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceJaunpurArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceJaunpurArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kastamonu_walnut_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceKastamonuLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKastamonuLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(180, 83, 9, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKastamonuLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKastamonuLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "shumen_tombul_solar_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * e;
    const traceShumenStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceShumenStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceShumenStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceShumenStar(rad * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceShumenStar(rad * 0.87), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tripoli_mansouri_emerald_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * e;
    const halfH = H * 0.66 * e;
    const traceTripoliArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.08);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.08);
      ctx.closePath();
    };
    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceTripoliArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTripoliArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceTripoliArch(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTripoliArch(halfW * 0.88, halfH * 0.88), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "hamadan_alaviyan_stucco_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceHamadanStucco = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceHamadanStucco(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 155, 78, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceHamadanStucco(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceHamadanStucco(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "hama_ablaq_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const r = maxR * e;
    const traceHamaOctagram = (rad: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.28;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 1) {
      ctx.save();
      traceHamaOctagram(r);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && r > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.56).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceHamaOctagram(r);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceHamaOctagram(r), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "xian_celadon_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.49;
    const hw = W * 0.65 * e;
    const hh = H * 0.65 * e;
    const traceXianArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.08);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.52, cx + w * 1.04, cy + h * 0.34, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.04, cy + h * 0.34, cx - w * 0.95, cy - h * 0.52, cx, cy - h * 1.08);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceXianArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rimA * 0.58).toFixed(3)})`;
      ctx.lineWidth = 15;
      traceXianArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceXianArch(hw, hh), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tripoli_mansouri_arch_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceTripoliLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTripoliLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTripoliLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTripoliLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zavareh_stucco_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceZavarehStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.70;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceZavarehStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 152, 54, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceZavarehStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.40).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceZavarehStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceZavarehStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mandu_sandstone_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceManduArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.46, cx + w * 1.05, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.05, cy + h * 0.36, cx - w * 0.95, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceManduArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(185, 28, 28, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceManduArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceManduArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tokat_turquoise_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceTokatLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTokatLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(13, 148, 136, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTokatLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTokatLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bulgar_limestone_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceBulgarStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.32;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceBulgarStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBulgarStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.40).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceBulgarStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBulgarStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "gulbarga_dome_arcade_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceGulbargaArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.46, cx + w * 1.05, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.05, cy + h * 0.36, cx - w * 0.95, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceGulbargaArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(15, 118, 110, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceGulbargaArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceGulbargaArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "bakhchisarai_marble_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceBakhchisaraiLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceBakhchisaraiLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(5, 150, 105, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBakhchisaraiLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBakhchisaraiLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "constantine_limestone_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceConstantineStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceConstantineStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceConstantineStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceConstantineStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceConstantineStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "hebron_cobalt_dome_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceHebronArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.46, cx + w * 1.05, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.05, cy + h * 0.36, cx - w * 0.95, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceHebronArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(29, 78, 216, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceHebronArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceHebronArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tozeur_ochre_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceTozeurLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTozeurLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTozeurLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTozeurLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "zaragoza_alabaster_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceZaragozaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceZaragozaStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceZaragozaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceZaragozaStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceZaragozaStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "alanya_terracotta_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceAlanyaArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.46, cx + w * 1.05, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.05, cy + h * 0.36, cx - w * 0.95, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceAlanyaArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(194, 65, 12, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceAlanyaArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceAlanyaArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kokand_turquoise_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceKokandLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceKokandLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(13, 148, 136, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceKokandLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceKokandLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "basra_limestone_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceBasraStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.35;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceBasraStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceBasraStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceBasraStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceBasraStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "hyderabad_charminar_dome_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceCharminarArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.46, cx + w * 1.05, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.05, cy + h * 0.36, cx - w * 0.95, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceCharminarArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(15, 118, 110, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceCharminarArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceCharminarArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "taiz_ashrafiya_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceTaizLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTaizLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTaizLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTaizLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }


  if (transition === "malaga_alcazaba_octagram_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * e;
    const traceMalagaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.35;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1) {
      ctx.save();
      traceMalagaStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(245, 199, 107, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceMalagaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 7;
      traceMalagaStar(rad * 0.92);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMalagaStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "elbasan_walnut_arch_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.65 * e;
    const hh = H * 0.66 * e;
    const traceElbasanArch = (w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 1.06);
      ctx.bezierCurveTo(cx + w * 0.95, cy - h * 0.46, cx + w * 1.05, cy + h * 0.36, cx, cy + h);
      ctx.bezierCurveTo(cx - w * 1.05, cy + h * 0.36, cx - w * 0.95, cy - h * 0.46, cx, cy - h * 1.06);
      ctx.closePath();
    };
    if (hw > 1 && hh > 1) {
      ctx.save();
      traceElbasanArch(hw, hh);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && hw > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceElbasanArch(hw, hh);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceElbasanArch(hw, hh), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "manisa_muradiye_lattice_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceManisaLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceManisaLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(185, 28, 28, ${(rimA * 0.52).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceManisaLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceManisaLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "silistra_danube_solar_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceSilistraStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceSilistraStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.56).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceSilistraStar(rad);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSilistraStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "mahdia_sapphire_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * e;
    const halfH = H * 0.65 * e;
    const traceMahdiaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceMahdiaArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(37, 99, 235, ${(rimA * 0.56).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceMahdiaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(rimA * 0.42).toFixed(3)})`;
      ctx.lineWidth = 8;
      traceMahdiaArch(halfW * 0.93, halfH * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceMahdiaArch(halfW, halfH), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "tokat_gok_turquoise_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.048 * smoothBell(t);
    const traceTokatLattice = (hw: number) => {
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceTokatLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceTokatLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTokatLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "ruse_danube_solar_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * e;
    const traceRuseStar = (r: number) => {
      const pts = 20;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.36;
        const rr = i % 2 === 0 ? r : r * 0.77;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) {
      ctx.save();
      traceRuseStar(rad);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.56).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceRuseStar(rad);
      ctx.stroke();
      ctx.strokeStyle = `rgba(45, 212, 191, ${(rimA * 0.38).toFixed(3)})`;
      ctx.lineWidth = 7.5;
      traceRuseStar(rad * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceRuseStar(rad), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "taroudant_ochre_qandil_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * e;
    const halfH = H * 0.65 * e;
    const traceTaroudantArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.52, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) {
      ctx.save();
      traceTaroudantArch(halfW, halfH);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(180, 83, 9, ${(rimA * 0.58).toFixed(3)})`;
      ctx.lineWidth = 16;
      traceTaroudantArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.44).toFixed(3)})`;
      ctx.lineWidth = 8.5;
      traceTaroudantArch(halfW * 0.93, halfH * 0.93);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceTaroudantArch(halfW, halfH), rimA, 1.08);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "sinop_alaeddin_turquoise_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5;
    const halfW = W * 0.58 * e;
    const facet = W * 0.050 * smoothBell(t);
    const traceSinopLattice = (hw: number) => {
      const segs = 18;
      ctx.beginPath();
      ctx.moveTo(cx - hw, 0);
      ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx + hw + dx, y);
      }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) {
        const y = (i / segs) * H;
        const dx = i % 2 === 1 ? facet : 0;
        ctx.lineTo(cx - hw - dx, y);
      }
      ctx.closePath();
    };
    if (halfW > 1) {
      ctx.save();
      traceSinopLattice(halfW);
      ctx.clip();
      drawNext();
      ctx.restore();
    }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(6, 182, 212, ${(rimA * 0.54).toFixed(3)})`;
      ctx.lineWidth = 14;
      traceSinopLattice(halfW);
      ctx.stroke();
      ctx.restore();
      strokeOpticalGoldRim(() => traceSinopLattice(halfW), rimA, 1.06);
    }
    if (t > 0.96) {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04);
      drawNext();
      ctx.restore();
    }
    return;
  }

  if (transition === "kyustendil_fatih_solar_iris") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5; const cy = H * 0.48; const maxR = Math.hypot(W, H) * 0.66; const rad = maxR * e;
    const traceStar = (r: number) => {
      const pts = 24; ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + e * 0.34;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr; const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 1.5) { ctx.save(); traceStar(rad); ctx.clip(); drawNext(); ctx.restore(); }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && rad > 4) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(217, 119, 6, ${(rimA * 0.56).toFixed(3)})`; ctx.lineWidth = 16; traceStar(rad); ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.40).toFixed(3)})`; ctx.lineWidth = 7.5; traceStar(rad * 0.93); ctx.stroke();
      ctx.restore(); strokeOpticalGoldRim(() => traceStar(rad), rimA, 1.08);
    }
    if (t > 0.96) { ctx.save(); ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04); drawNext(); ctx.restore(); }
    return;
  }

  if (transition === "tozeur_ochre_brick_veil") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5; const cy = H * 0.50; const halfW = W * 0.65 * e; const halfH = H * 0.65 * e;
    const traceArch = (hw: number, hh: number) => {
      ctx.beginPath(); ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.98, cy - hh * 0.52, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 1.5 && halfH > 1.5) { ctx.save(); traceArch(halfW, halfH); ctx.clip(); drawNext(); ctx.restore(); }
    const rimA = smoothBell(t) * 0.88;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(202, 138, 74, ${(rimA * 0.58).toFixed(3)})`; ctx.lineWidth = 16; traceArch(halfW, halfH); ctx.stroke();
      ctx.strokeStyle = `rgba(16, 185, 129, ${(rimA * 0.44).toFixed(3)})`; ctx.lineWidth = 8.5; traceArch(halfW * 0.93, halfH * 0.93); ctx.stroke();
      ctx.restore(); strokeOpticalGoldRim(() => traceArch(halfW, halfH), rimA, 1.08);
    }
    if (t > 0.96) { ctx.save(); ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04); drawNext(); ctx.restore(); }
    return;
  }

  if (transition === "urfa_limestone_turquoise_unfurl") {
    drawPrev();
    const e = easeInOutQuart(t);
    const cx = W * 0.5; const halfW = W * 0.58 * e; const facet = W * 0.050 * smoothBell(t);
    const traceLat = (hw: number) => {
      const segs = 18; ctx.beginPath(); ctx.moveTo(cx - hw, 0); ctx.lineTo(cx + hw, 0);
      for (let i = 1; i <= segs; i++) { const y = (i / segs) * H; ctx.lineTo(cx + hw + (i % 2 === 1 ? facet : 0), y); }
      ctx.lineTo(cx - hw, H);
      for (let i = segs - 1; i >= 0; i--) { const y = (i / segs) * H; ctx.lineTo(cx - hw - (i % 2 === 1 ? facet : 0), y); }
      ctx.closePath();
    };
    if (halfW > 1) { ctx.save(); traceLat(halfW); ctx.clip(); drawNext(); ctx.restore(); }
    const rimA = smoothBell(t) * 0.86;
    if (rimA > 0.01 && halfW > 4) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(20, 184, 166, ${(rimA * 0.54).toFixed(3)})`; ctx.lineWidth = 14; traceLat(halfW); ctx.stroke();
      ctx.restore(); strokeOpticalGoldRim(() => traceLat(halfW), rimA, 1.06);
    }
    if (t > 0.96) { ctx.save(); ctx.globalAlpha = easeInOutCubic((t - 0.96) / 0.04); drawNext(); ctx.restore(); }
    return;
  }

  // Fallback dissolve
  drawPrev();
  ctx.save();
  ctx.globalAlpha = easeInOutCubic(t);
  drawNext();
  ctx.restore();
}
