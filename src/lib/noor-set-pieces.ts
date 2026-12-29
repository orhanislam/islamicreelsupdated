import * as culori from "culori";
import { cueEnvelope } from "./noor-cue-engine";
import { getCachedSkyBackdrop } from "./noor-atmosphere-engine";
import type { TikTokCinemaBeat, TikTokCinemaSceneId } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 9.0 — 10 BESPOKE ARCHITECTURAL & ENVIRONMENTAL SET PIECES
 *
 * Replaces all 10 previously "generic" worlds so 42/42 worlds in `ALL_TIKTOK_CINEMA_SCENE_IDS`
 * have unmistakable, topic-accurate 2.5D staging and dressed foreground floors.
 *
 * Strict invariants:
 *   - $0.00 cost, 100% deterministic (zero Math.random).
 *   - Salafi Halal: 0 faces, 0 women, 0 animals/birds/camels, 0 text on in-world signposts.
 *   - Skia CPU performance: all radial gradients use clamped `fillRect(cx - r, cy - r, r*2, r*2)`.
 */

const W = 1080;
const H = 1920;

export const NOOR_90_SET_PIECE_IDS: readonly TikTokCinemaSceneId[] = [
  "scene_lantern_dark_corridor",
  "scene_compass_crossroads_path",
  "scene_fortress_shield_citadel",
  "scene_celestial_cosmos_ayat",
  "scene_warm_home_hearth_mercy",
  "scene_night_masjid_tahajjud",
  "scene_starry_courtyard_dua",
  "scene_serene_lake_reflection",
  "scene_mountain_fajr_sunrise",
  "scene_desert_dunes_footsteps",
];

const NOOR_90_SET_PIECE_SET = new Set<TikTokCinemaSceneId>(NOOR_90_SET_PIECE_IDS);

export function isNoor90SetPiece(sceneId: TikTokCinemaSceneId): boolean {
  return NOOR_90_SET_PIECE_SET.has(sceneId);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

const setPieceHexMemo = new Map<string, string>();

function hexAlpha(hex: string, alpha: number): string {
  const a = clamp01(alpha);
  const key = `${hex}|${a.toFixed(3)}`;
  const cached = setPieceHexMemo.get(key);
  if (cached) return cached;
  let out = `rgba(245, 199, 107, ${a.toFixed(3)})`;
  try {
    const c = culori.rgb(hex);
    if (c) {
      const r = Math.round(clamp01(c.r) * 255);
      const g = Math.round(clamp01(c.g) * 255);
      const b = Math.round(clamp01(c.b) * 255);
      out = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    }
  } catch {
    // fallback
  }
  if (setPieceHexMemo.size >= 512) setPieceHexMemo.clear();
  setPieceHexMemo.set(key, out);
  return out;
}

const setPieceOklchMemo = new Map<string, string>();

function oklchMix(hexA: string, hexB: string, t: number): string {
  const tc = clamp01(t);
  const key = `${hexA}|${hexB}|${tc.toFixed(3)}`;
  const cached = setPieceOklchMemo.get(key);
  if (cached) return cached;
  let out = hexA;
  try {
    const fn = culori.interpolate([hexA, hexB], "oklch");
    out = culori.formatHex(fn(tc)) || hexA;
  } catch {
    // fallback
  }
  if (setPieceOklchMemo.size >= 512) setPieceOklchMemo.clear();
  setPieceOklchMemo.set(key, out);
  return out;
}

function drawBoundedGlow(
  ctx: any,
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  coreColor: string,
  midColor?: string,
) {
  const g = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  g.addColorStop(0, coreColor);
  if (midColor) g.addColorStop(0.45, midColor);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - outerR, cy - outerR, outerR * 2, outerR * 2);
}

/**
 * Draws a true vector crescent moon from two intersecting circular arcs.
 * Never stamps an opaque sky-colored disk over the moon's own glow halo!
 */
function drawVectorCrescent(
  ctx: any,
  cx: number,
  cy: number,
  radius: number,
  fillStyle: string,
  cutDxRatio = 0.42,
  cutDyRatio = -0.22,
  cutRadiusRatio = 0.88,
): void {
  const dx = radius * cutDxRatio;
  const dy = radius * cutDyRatio;
  const r2 = radius * cutRadiusRatio;
  const d = Math.hypot(dx, dy);
  if (d <= 0.001 || d >= radius + r2 || d <= Math.abs(radius - r2)) return;

  const baseA = Math.atan2(dy, dx);
  const cosAlpha = Math.max(-1, Math.min(1, (radius * radius + d * d - r2 * r2) / (2 * radius * d)));
  const alpha = Math.acos(cosAlpha);
  const cosBeta = Math.max(-1, Math.min(1, (r2 * r2 + d * d - radius * radius) / (2 * r2 * d)));
  const beta = Math.acos(cosBeta);

  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, baseA + alpha, baseA - alpha + Math.PI * 2, false);
  ctx.arc(cx + dx, cy + dy, r2, baseA + Math.PI + beta, baseA + Math.PI - beta, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a multi-layer C2 Gaussian-feathered volumetric light shaft or floor spill in `screen` blend.
 * Eliminates hard geometric trapezoid / triangle borders while remaining Skia-fast.
 */
function drawFeatheredLightShaft(
  ctx: any,
  opts: {
    topX: number;
    topY: number;
    topHalfW: number;
    botX: number;
    botY: number;
    botHalfW: number;
    coreHex: string;
    midHex: string;
    intensity: number;
    layers?: number;
  },
): void {
  const layers = opts.layers ?? 12;
  const alphaScale = clamp01(opts.intensity);
  if (alphaScale < 0.004) return;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < layers; i++) {
    const f = i / Math.max(1, layers - 1); // 0 = wide outer feather, 1 = bright tight core
    const spreadMul = 1.48 - f * 1.04;
    const tw = Math.max(1.5, opts.topHalfW * (1.24 - f * 0.8));
    const bw = Math.max(4, opts.botHalfW * spreadMul);
    const topA = (0.014 + f * 0.028) * alphaScale;
    const midA = (0.009 + f * 0.015) * alphaScale;

    const grad = ctx.createLinearGradient(opts.topX, opts.topY, opts.botX, opts.botY);
    grad.addColorStop(0, hexAlpha(opts.coreHex, topA));
    grad.addColorStop(0.28, hexAlpha(opts.coreHex, topA * 0.85));
    grad.addColorStop(0.68, hexAlpha(opts.midHex, midA));
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(opts.topX - tw, opts.topY);
    ctx.lineTo(opts.topX + tw, opts.topY);
    ctx.lineTo(opts.botX + bw, opts.botY);
    ctx.lineTo(opts.botX - bw, opts.botY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws an authentic 8-pointed golden Rub-el-Hizb emblem (interlocked octagram star, zero square overwrite).
 */
function drawOrnateRubElHizb(
  ctx: any,
  cx: number,
  cy: number,
  outerR: number,
  goldHex: string,
  coreHex: string,
): void {
  const innerR = outerR * 0.72;
  ctx.save();
  ctx.translate(cx, cy);

  // Outer 8-pointed star contour (clean octagram perimeter)
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const bodyG = ctx.createRadialGradient(0, -outerR * 0.2, 2, 0, 0, outerR);
  bodyG.addColorStop(0, "#1E293B");
  bodyG.addColorStop(0.7, "#0F172A");
  bodyG.addColorStop(1, "#070B14");
  ctx.fillStyle = bodyG;
  ctx.fill();
  ctx.strokeStyle = goldHex;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Inner interlocked squares stroked purely in gold (never filled over each other)
  const sq = outerR * 0.56;
  ctx.strokeStyle = hexAlpha(coreHex, 0.72);
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-sq, -sq, sq * 2, sq * 2);
  ctx.restore();

  // Central illuminated brass jewel medallion
  ctx.fillStyle = hexAlpha(coreHex, 0.88);
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = goldHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a graceful wind-swaying silhouette oasis date palm (curved tapered trunk + arching feathery fronds).
 */
function drawCurvedDatePalm(
  ctx: any,
  baseX: number,
  baseY: number,
  height: number,
  leanX: number,
  tSec: number,
  windCue: number,
  seed: number,
): void {
  const sway = Math.sin(tSec * 1.45 + seed) * (3.5 + windCue * 7.5);
  const topX = baseX + leanX + sway;
  const topY = baseY - height;
  const midX = baseX + leanX * 0.55 + sway * 0.45;
  const midY = baseY - height * 0.52;

  ctx.save();
  // Tapered organic curved palm trunk
  ctx.fillStyle = "#221006";
  ctx.beginPath();
  ctx.moveTo(baseX - 6.5, baseY);
  ctx.quadraticCurveTo(midX - 4.2, midY, topX - 2.4, topY);
  ctx.lineTo(topX + 2.4, topY);
  ctx.quadraticCurveTo(midX + 4.2, midY, baseX + 6.5, baseY);
  ctx.closePath();
  ctx.fill();

  // 9 arching feathery curved palm fronds radiating organically from crown
  const frondAngles = [-2.55, -2.18, -1.78, -1.35, -0.92, -0.45, -0.08, 0.28, -2.88];
  const frondLens = [48, 56, 52, 46, 50, 56, 48, 42, 40];
  ctx.strokeStyle = "#1D0D05";
  ctx.fillStyle = "#231006";
  ctx.lineCap = "round";
  for (let i = 0; i < frondAngles.length; i++) {
    const fSway = Math.sin(tSec * (1.85 + (i % 3) * 0.25) + seed + i * 0.8) * (0.04 + windCue * 0.08);
    const a = frondAngles[i] + fSway;
    const len = frondLens[i] * (height / 128);
    const ctrlX = topX + Math.cos(a) * len * 0.58;
    const ctrlY = topY + Math.sin(a) * len * 0.58 - len * 0.14;
    const tipX = topX + Math.cos(a) * len;
    const tipY = topY + Math.sin(a) * len + len * 0.24;

    // Tapered arching leaf blade (graceful curved crescent plume)
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(ctrlX, ctrlY - 5.2, tipX, tipY);
    ctx.quadraticCurveTo(ctrlX, ctrlY + 3.6, topX, topY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPerspectiveSkyCore(ctx: any, beat: TikTokCinemaBeat, tSec: number, panX: number) {
  const pal = beat.palette;
  const hy = beat.horizonY;
  const cached = getCachedSkyBackdrop(beat, (offCtx, padX) => {
    const w = W + padX * 2;
    const h = Math.round(hy + 80);
    const sky = offCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, pal.skyZenith);
    sky.addColorStop(0.55, pal.skyMid);
    sky.addColorStop(1, pal.skyHorizon);
    offCtx.fillStyle = sky;
    offCtx.fillRect(0, 0, w, h);
  });
  if (cached) {
    ctx.drawImage(cached, 96 + panX * 0.12, 0, W, Math.round(hy + 80), 0, 0, W, Math.round(hy + 80));
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, hy + 40);
    sky.addColorStop(0, pal.skyZenith);
    sky.addColorStop(0.55, pal.skyMid);
    sky.addColorStop(1, pal.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, hy + 40);
  }
  // Subtle twinkling night stars in upper sky
  ctx.save();
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 197 + 41) % (W - 60)) + 30 - panX * 0.08;
    const sy = ((i * 131 + 29) % Math.max(220, hy - 340)) + 50;
    const a = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * (1.4 + (i % 4) * 0.4) + i));
    ctx.fillStyle = hexAlpha(pal.celestialCore, a);
    ctx.beginPath();
    ctx.arc(sx, sy, i % 5 === 0 ? 2.1 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export interface SetPieceRenderParams {
  ctx: any;
  beat: TikTokCinemaBeat;
  tSec: number;
  p: number;
  shotDur: number;
  rig: {
    camZoom: number;
    camPanX: number;
    camPanY: number;
    reveal01: number;
    pageTurn01: number;
    rayStrength: number;
  };
  voiceEnergy: number;
  drawActor: (
    overrideX?: number,
    overrideY?: number,
    scaleMul?: number,
    cuePulse?: number,
    lightDirOverride?: 1 | -1,
  ) => void;
}

/**
 * Renders one of the 10 dedicated Noor 9.0 architectural/environmental set pieces.
 * Returns `true` if handled, `false` otherwise.
 */
export function renderNoorSetPiece(params: SetPieceRenderParams): boolean {
  const { ctx, beat, tSec, p, rig, drawActor } = params;
  const sid = beat.sceneId;
  if (!NOOR_90_SET_PIECE_SET.has(sid)) return false;

  const pal = beat.palette;
  const hy = beat.horizonY;
  const cx = W * 0.5 - rig.camPanX * 0.55;

  switch (sid) {
    // =========================================================================
    // 1. LANTERN DARK CORRIDOR — Receding Vaulted Stone Arches & Floor Pool
    // =========================================================================
    case "scene_lantern_dark_corridor": {
      const lantCue = cueEnvelope(beat.cues, "lantern_raise", tSec);
      const vpX = W * 0.5 - rig.camPanX * 0.25;
      const vpY = hy - 140;

      // Deep interior stone walls (ZERO outdoor mountains!)
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#05070E");
      bg.addColorStop(0.52, "#0E1320");
      bg.addColorStop(1, "#06070B");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Far end warm sanctuary doorway glow behind deepest arch
      drawBoundedGlow(
        ctx,
        vpX,
        hy - 85,
        12,
        255 + lantCue * 75,
        hexAlpha("#FFF3C4", 0.54 + lantCue * 0.26),
        hexAlpha(pal.accentPrimary, 0.22),
      );

      // Perspective tiled stone corridor floor drawn BEFORE receding arch piers so walls anchor seamlessly down onto the floor (ZERO staircase gap!)
      const flGrad = ctx.createLinearGradient(0, hy - 12, 0, H);
      flGrad.addColorStop(0, "#191512");
      flGrad.addColorStop(0.32, "#12100E");
      flGrad.addColorStop(0.7, "#09090C");
      flGrad.addColorStop(1, "#040508");
      ctx.fillStyle = flGrad;
      ctx.fillRect(0, hy - 12, W, H - hy + 12);

      // Soft feathered sanctuary doorway light spill down the corridor centerline
      drawFeatheredLightShaft(ctx, {
        topX: vpX,
        topY: hy - 14,
        topHalfW: 115,
        botX: vpX,
        botY: hy + 460,
        botHalfW: 310,
        coreHex: "#FDE8B0",
        midHex: pal.accentPrimary,
        intensity: 0.48 + lantCue * 0.25,
        layers: 10,
      });

      // Perspective floor tile seams with subtle distance alpha fade
      ctx.save();
      ctx.lineWidth = 1.5;
      for (let g = -4; g <= 4; g++) {
        const tg = ctx.createLinearGradient(vpX + g * 45, hy - 10, vpX + g * 240, H);
        tg.addColorStop(0, hexAlpha(pal.accentPrimary, 0.08));
        tg.addColorStop(0.45, hexAlpha(pal.accentPrimary, 0.22));
        tg.addColorStop(1, hexAlpha(pal.accentPrimary, 0.06));
        ctx.strokeStyle = tg;
        ctx.beginPath();
        ctx.moveTo(vpX + g * 45, hy - 10);
        ctx.lineTo(vpX + g * 240, H);
        ctx.stroke();
      }
      for (let r = 1; r < 8; r++) {
        const u = Math.pow(r / 7, 1.72);
        const ry = hy - 8 + u * (H - hy + 16);
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.08 + 0.14 * Math.sin(u * Math.PI));
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(W, ry);
        ctx.stroke();
      }
      ctx.restore();

      // Receding perspective corridor ribs & pointed Islamic arches grounded cleanly to the perspective floor line
      const archCount = 5;
      for (let a = archCount; a >= 0; a--) {
        const depth = a / archCount; // 0 = nearest (largest), 1 = deepest
        const archW = 1120 - depth * 780;
        const archH = 1140 - depth * 700;
        // Nearer piers descend slightly below hy along perspective floor; deepest arch meets horizon hy
        const archBotY = hy + (1 - depth) * 68;
        const x0 = vpX - archW * 0.5;
        const x1 = vpX + archW * 0.5;
        const topY = archBotY - archH;

        ctx.save();
        ctx.fillStyle = oklchMix("#171310", "#07090F", 0.22 + depth * 0.68);
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.44 - depth * 0.24);
        ctx.lineWidth = Math.max(1.5, 4 - depth * 2);

        // Outer wall frame cut cleanly by pointed Islamic arch down to perspective floor line
        ctx.beginPath();
        ctx.rect(0, 0, W, archBotY);
        ctx.moveTo(x0, archBotY);
        ctx.lineTo(x0, topY + archH * 0.42);
        ctx.quadraticCurveTo(x0, topY + archH * 0.1, vpX, topY);
        ctx.quadraticCurveTo(x1, topY + archH * 0.1, x1, topY + archH * 0.42);
        ctx.lineTo(x1, archBotY);
        ctx.closePath();
        ctx.fill("evenodd");

        // Arch rib highlight + subtle stone plinth footing
        ctx.beginPath();
        ctx.moveTo(x0, archBotY);
        ctx.lineTo(x0, topY + archH * 0.42);
        ctx.quadraticCurveTo(x0, topY + archH * 0.1, vpX, topY);
        ctx.quadraticCurveTo(x1, topY + archH * 0.1, x1, topY + archH * 0.42);
        ctx.lineTo(x1, archBotY);
        ctx.stroke();

        // Warm flickering wall-mounted Islamic brass sconces on arches 1..3
        if (a >= 1 && a <= 3) {
          const flk =
            0.78 +
            0.16 * Math.sin(tSec * 5.2 + a * 1.7) +
            0.06 * Math.sin(tSec * 9.4 + a * 2.9) +
            lantCue * 0.22;
          const scY = archBotY - archH * 0.36;
          const scScale = 1 - depth * 0.36;
          for (const side of [-1, 1]) {
            const sx = side === -1 ? x0 - 18 * scScale : x1 + 18 * scScale;
            drawBoundedGlow(
              ctx,
              sx,
              scY,
              4,
              (102 - depth * 36) * (1 + lantCue * 0.2),
              hexAlpha("#FFF7D6", 0.56 * flk),
              hexAlpha(pal.accentPrimary, 0.24 * flk),
            );
            // Ornate arched brass sconce hood + warm glowing lantern body
            ctx.fillStyle = "#4A2E10";
            ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.72);
            ctx.lineWidth = Math.max(1, 1.4 * scScale);
            ctx.beginPath();
            ctx.moveTo(sx, scY - 15 * scScale);
            ctx.quadraticCurveTo(sx + 8 * scScale, scY - 11 * scScale, sx + 9 * scScale, scY - 6 * scScale);
            ctx.lineTo(sx - 9 * scScale, scY - 6 * scScale);
            ctx.quadraticCurveTo(sx - 8 * scScale, scY - 11 * scScale, sx, scY - 15 * scScale);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#FDE68A";
            ctx.beginPath();
            ctx.moveTo(sx - 7 * scScale, scY - 6 * scScale);
            ctx.lineTo(sx + 7 * scScale, scY - 6 * scScale);
            ctx.lineTo(sx + 5 * scScale, scY + 10 * scScale);
            ctx.lineTo(sx - 5 * scScale, scY + 10 * scScale);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#FFFDF5";
            ctx.beginPath();
            ctx.ellipse(sx, scY + 1 * scScale, 2.8 * scScale, 5.2 * scScale, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Soft horizon corridor mist blending far archway into stone floor (eliminates harsh horizontal seam!)
      const seamMist = ctx.createLinearGradient(0, hy - 54, 0, hy + 72);
      seamMist.addColorStop(0, "rgba(0,0,0,0)");
      seamMist.addColorStop(0.45, hexAlpha(pal.accentWarm, 0.10 + lantCue * 0.06));
      seamMist.addColorStop(0.65, "rgba(18, 22, 34, 0.22)");
      seamMist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = seamMist;
      ctx.fillRect(0, hy - 54, W, 126);

      // Actor walking with glowing handheld fanous lantern (rim-lit from handheld lantern in front)
      drawActor(cx, hy + 78, 1.08, lantCue, 1);
      return true;
    }

    // =========================================================================
    // 2. COMPASS CROSSROADS PATH — Forking Road, Zero-Text Arrows & Brass Compass
    // =========================================================================
    case "scene_compass_crossroads_path": {
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      const windCue = cueEnvelope(beat.cues, "wind_gust", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Soft golden horizon dawn/guidance glow on the right (Sirat) side
      drawBoundedGlow(
        ctx,
        W - 115,
        hy - 18,
        16,
        340 + lightCue * 75,
        hexAlpha("#FEF3C7", 0.34 + lightCue * 0.2),
        hexAlpha(pal.accentPrimary, 0.16 + lightCue * 0.1),
      );

      // Layered distant dusk hills (two atmospheric depth planes)
      ctx.fillStyle = oklchMix(pal.farHorizon, "#0E172A", 0.32);
      ctx.beginPath();
      ctx.moveTo(0, hy + 10);
      for (let x = 0; x <= W; x += 24) {
        ctx.lineTo(x, hy - 110 - Math.sin(x * 0.0055 + 0.4) * 44 - Math.cos(x * 0.013) * 14);
      }
      ctx.lineTo(W, hy + 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.farHorizon;
      ctx.beginPath();
      ctx.moveTo(0, hy + 10);
      for (let x = 0; x <= W; x += 24) {
        ctx.lineTo(x, hy - 68 - Math.sin(x * 0.007 + 1.5) * 32);
      }
      ctx.lineTo(W, hy + 10);
      ctx.closePath();
      ctx.fill();

      // Twilight earth/desert basin floor
      const ground = ctx.createLinearGradient(0, hy, 0, H);
      ground.addColorStop(0, pal.groundTop);
      ground.addColorStop(0.55, oklchMix(pal.groundTop, pal.groundBottom, 0.55));
      ground.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = ground;
      ctx.fillRect(0, hy, W, H - hy);

      // Forking perspective roads: smooth unified Y-junction into left dim slate branch & right radiant golden Sirat!
      const forkX = cx;
      const forkY = hy + 96;
      // Main approaching road from bottom, gently flaring into the Y-junction apron
      const mainRoadG = ctx.createLinearGradient(0, forkY - 12, 0, H);
      mainRoadG.addColorStop(0, "#352A1E");
      mainRoadG.addColorStop(0.28, "#26201A");
      mainRoadG.addColorStop(0.65, "#1A1613");
      mainRoadG.addColorStop(1, "#0D0B0A");
      ctx.fillStyle = mainRoadG;
      ctx.beginPath();
      ctx.moveTo(forkX - 190, H);
      ctx.quadraticCurveTo(forkX - 72, forkY + 175, forkX - 42, forkY + 6);
      ctx.quadraticCurveTo(forkX, forkY - 14, forkX + 42, forkY + 6);
      ctx.quadraticCurveTo(forkX + 72, forkY + 175, forkX + 190, H);
      ctx.closePath();
      ctx.fill();

      // Left dim slate path curving seamlessly out of the Y-junction
      const leftRoadG = ctx.createLinearGradient(forkX, forkY, 70, hy);
      leftRoadG.addColorStop(0, "#232936");
      leftRoadG.addColorStop(1, "#101724");
      ctx.fillStyle = leftRoadG;
      ctx.beginPath();
      ctx.moveTo(forkX - 42, forkY + 8);
      ctx.quadraticCurveTo(forkX - 185, hy + 46, 52, hy);
      ctx.lineTo(122, hy);
      ctx.quadraticCurveTo(forkX - 130, hy + 26, forkX + 4, forkY - 10);
      ctx.quadraticCurveTo(forkX - 14, forkY + 6, forkX - 42, forkY + 8);
      ctx.closePath();
      ctx.fill();

      // Right illuminated Sirat/Right Path fading seamlessly out of the approaching junction (ZERO flat diagonal cutoff!)
      const rightRoad = ctx.createLinearGradient(forkX - 24, forkY + 42, W - 65, hy);
      rightRoad.addColorStop(0, hexAlpha(pal.accentPrimary, 0.0));
      rightRoad.addColorStop(0.16, hexAlpha(pal.accentPrimary, 0.72));
      rightRoad.addColorStop(0.58, "#F5D076");
      rightRoad.addColorStop(1, "#FFFBEB");
      ctx.save();
      ctx.globalAlpha = 0.82 + lightCue * 0.16;
      ctx.fillStyle = rightRoad;
      ctx.beginPath();
      ctx.moveTo(forkX - 18, forkY + 28);
      ctx.quadraticCurveTo(forkX - 4, forkY - 8, forkX + 16, forkY - 10);
      ctx.quadraticCurveTo(forkX + 158, hy + 28, W - 122, hy);
      ctx.lineTo(W - 42, hy);
      ctx.quadraticCurveTo(forkX + 205, hy + 52, forkX + 44, forkY + 14);
      ctx.quadraticCurveTo(forkX + 12, forkY + 46, forkX - 18, forkY + 28);
      ctx.closePath();
      ctx.fill();

      // Soft warm optical bloom skimming along the guided right path & spilling gently onto the Y-junction stones
      ctx.globalCompositeOperation = "screen";
      const juncGlow = ctx.createRadialGradient(forkX + 16, forkY + 10, 6, forkX + 16, forkY + 10, 120);
      juncGlow.addColorStop(0, hexAlpha("#FEF3C7", 0.28 + lightCue * 0.16));
      juncGlow.addColorStop(0.55, hexAlpha(pal.accentPrimary, 0.12 + lightCue * 0.08));
      juncGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = juncGlow;
      ctx.beginPath();
      ctx.ellipse(forkX + 16, forkY + 10, 120, 44, 0, 0, Math.PI * 2);
      ctx.fill();

      const beamPathG = ctx.createLinearGradient(forkX, forkY + 12, W - 70, hy);
      beamPathG.addColorStop(0, "rgba(255,244,194,0)");
      beamPathG.addColorStop(0.24, hexAlpha("#FFF4C2", 0.34 + lightCue * 0.22));
      beamPathG.addColorStop(1, hexAlpha("#FFFBEB", 0.45 + lightCue * 0.22));
      ctx.strokeStyle = beamPathG;
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(forkX + 4, forkY + 10);
      ctx.quadraticCurveTo(forkX + 178, hy + 40, W - 82, hy);
      ctx.stroke();
      ctx.restore();

      // Wooden Crossroads Post with 2 directional ARROWS ONLY (STRICTLY ZERO TEXT!) + warm brass guide lantern on right arm
      const postX = cx + 195;
      const postY = hy + 24;
      ctx.save();
      const woodG = ctx.createLinearGradient(postX - 10, 0, postX + 10, 0);
      woodG.addColorStop(0, "#1E120B");
      woodG.addColorStop(0.55, "#3E2616");
      woodG.addColorStop(1, "#2A180D");
      ctx.fillStyle = woodG;
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.55);
      ctx.lineWidth = 2;
      ctx.fillRect(postX - 9, postY - 224, 18, 228);
      ctx.strokeRect(postX - 9, postY - 224, 18, 228);

      // Arrow board pointing right (warm sunlit bevel toward guided path)
      const arrowRG = ctx.createLinearGradient(postX - 24, postY - 196, postX + 114, postY - 160);
      arrowRG.addColorStop(0, "#382214");
      arrowRG.addColorStop(0.7, "#52321C");
      arrowRG.addColorStop(1, "#704624");
      ctx.fillStyle = arrowRG;
      ctx.beginPath();
      ctx.moveTo(postX - 24, postY - 196);
      ctx.lineTo(postX + 86, postY - 196);
      ctx.lineTo(postX + 114, postY - 178);
      ctx.lineTo(postX + 86, postY - 160);
      ctx.lineTo(postX - 24, postY - 160);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hanging miniature brass guide lantern suspended under the right arrow arm
      const lanSwing = Math.sin(tSec * 2.1 + 0.4) * (0.09 + windCue * 0.08);
      const lanHookX = postX + 68;
      const lanHookY = postY - 160;
      const lanFlk = 0.88 + 0.12 * Math.sin(tSec * 5.2);
      drawBoundedGlow(
        ctx,
        lanHookX,
        lanHookY + 26,
        3,
        68 + lightCue * 28,
        hexAlpha("#FFF4C2", 0.54 * lanFlk),
        hexAlpha(pal.accentPrimary, 0.22 * lanFlk),
      );
      ctx.save();
      ctx.translate(lanHookX, lanHookY);
      ctx.rotate(lanSwing);
      ctx.strokeStyle = "#C99A3E";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 12);
      ctx.stroke();
      ctx.fillStyle = "#5C3D19";
      ctx.beginPath();
      ctx.moveTo(-8, 17);
      ctx.quadraticCurveTo(0, 10, 8, 17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FDE68A";
      ctx.fillRect(-6, 17, 12, 16);
      ctx.strokeStyle = "#4A2E12";
      ctx.lineWidth = 1.3;
      ctx.strokeRect(-6, 17, 12, 16);
      ctx.restore();

      // Arrow board pointing left (dimmer slate edge)
      ctx.fillStyle = "#241710";
      ctx.strokeStyle = hexAlpha("#94A3B8", 0.36);
      ctx.beginPath();
      ctx.moveTo(postX + 20, postY - 148);
      ctx.lineTo(postX - 88, postY - 148);
      ctx.lineTo(postX - 114, postY - 130);
      ctx.lineTo(postX - 88, postY - 112);
      ctx.lineTo(postX + 20, postY - 112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Actor standing/turning at crossroads fork (rim-lit from golden right path)
      drawActor(cx - 48, hy + 68, 1.02, lightCue + windCue * 0.4, 1);

      // Ornate Brushed-Brass Compass Rose anchored in lower midground!
      const compX = cx + 6;
      const compY = hy + 305;
      const compR = 98;
      drawBoundedGlow(ctx, compX, compY, 8, compR * 1.9, hexAlpha(pal.accentPrimary, 0.38 + lightCue * 0.24));
      ctx.save();
      ctx.translate(compX, compY);
      ctx.scale(1, 0.72); // subtle 2.5D tabletop tilt

      // Grounded contact shadow beneath the brass compass casing
      const compAo = ctx.createRadialGradient(0, 12, compR * 0.5, 0, 12, compR * 1.28);
      compAo.addColorStop(0, "rgba(0,0,0,0.58)");
      compAo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = compAo;
      ctx.beginPath();
      ctx.arc(0, 12, compR * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Metallic brushed-brass outer bezel ring
      const bezelG = ctx.createLinearGradient(-compR, -compR, compR, compR);
      bezelG.addColorStop(0, "#FFF4C2");
      bezelG.addColorStop(0.28, "#E2B354");
      bezelG.addColorStop(0.55, "#8A5E1B");
      bezelG.addColorStop(0.82, "#F6D37B");
      bezelG.addColorStop(1, "#5C3A0E");
      ctx.fillStyle = "#121722";
      ctx.strokeStyle = bezelG;
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.arc(0, 0, compR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner metallic ring & luminous lapis-midnight dial face
      const dialG = ctx.createRadialGradient(-20, -24, 6, 0, 0, compR - 8);
      dialG.addColorStop(0, "#29354E");
      dialG.addColorStop(0.65, "#141A29");
      dialG.addColorStop(1, "#090D16");
      ctx.fillStyle = dialG;
      ctx.beginPath();
      ctx.arc(0, 0, compR - 8, 0, Math.PI * 2);
      ctx.fill();

      // 8-point geometric compass rose inlay with subtle golden sheen
      ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.14);
      ctx.strokeStyle = hexAlpha("#F6D37B", 0.56);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        const rr = i % 2 === 0 ? compR - 24 : compR * 0.24;
        const rx = Math.cos(ang) * rr;
        const ry = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Compass inner bezel degree ticks (24 divisions)
      for (let t = 0; t < 24; t++) {
        const ang = (t / 24) * Math.PI * 2;
        const isMajor = t % 6 === 0;
        ctx.strokeStyle = hexAlpha(pal.celestialCore, isMajor ? 0.88 : 0.42);
        ctx.lineWidth = isMajor ? 2.8 : 1.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (compR - (isMajor ? 20 : 14)), Math.sin(ang) * (compR - (isMajor ? 20 : 14)));
        ctx.lineTo(Math.cos(ang) * (compR - 7), Math.sin(ang) * (compR - 7));
        ctx.stroke();
      }

      // Spinning brass needle that damps smoothly clockwise (+0.62 rad = NE toward the golden right Sirat path!)
      const spinAngle = 0.62 + Math.sin((1 - p) * Math.PI * 3.5) * Math.exp(-p * 3.2) * 2.4;
      ctx.save();
      ctx.rotate(spinAngle);
      // Illuminated golden north/guidance pointer
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.moveTo(0, -compR + 16);
      ctx.lineTo(13, 0);
      ctx.lineTo(0, -4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#E5B44A";
      ctx.beginPath();
      ctx.moveTo(0, -compR + 16);
      ctx.lineTo(-13, 0);
      ctx.lineTo(0, -4);
      ctx.closePath();
      ctx.fill();
      // Slate-iron south counterbalance pointer
      ctx.fillStyle = "#52637A";
      ctx.beginPath();
      ctx.moveTo(0, compR - 18);
      ctx.lineTo(10, 0);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      // Brass center jewel cap
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle domed glass specular glint across upper-left dial
      const glassG = ctx.createLinearGradient(-compR * 0.7, -compR * 0.7, compR * 0.3, compR * 0.3);
      glassG.addColorStop(0, "rgba(255, 255, 255, 0.14)");
      glassG.addColorStop(0.45, "rgba(255, 255, 255, 0.02)");
      glassG.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glassG;
      ctx.beginPath();
      ctx.arc(0, 0, compR - 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 3. FORTRESS SHIELD CITADEL — Crenelated Walls, Towers, Banners & Emblem
    // =========================================================================
    case "scene_fortress_shield_citadel": {
      const shieldCue = cueEnvelope(beat.cues, "shield_impact", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Massive Stone Citadel Curtain Wall & Twin Flanking Watchtowers
      const fortBaseY = hy + 10;
      const fortW = 780;
      const fortLeft = cx - fortW * 0.5;
      const wallTopY = fortBaseY - 265;
      const towerW = 152;
      const towerTopY = fortBaseY - 415;

      ctx.save();
      const wallGrad = ctx.createLinearGradient(0, towerTopY, 0, fortBaseY);
      wallGrad.addColorStop(0, oklchMix(pal.midPlane, "#0B1220", 0.6));
      wallGrad.addColorStop(1, "#060911");
      ctx.fillStyle = wallGrad;
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.34);
      ctx.lineWidth = 2.5;

      // Main curtain wall + crenelations + dressed-stone ashlar courses
      ctx.fillRect(fortLeft + towerW * 0.7, wallTopY, fortW - towerW * 1.4, fortBaseY - wallTopY);
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.14);
      ctx.lineWidth = 1.8;
      for (let ry = wallTopY + 34; ry < fortBaseY - 12; ry += 38) {
        ctx.beginPath();
        ctx.moveTo(fortLeft + towerW * 0.72, ry);
        ctx.lineTo(fortLeft + fortW - towerW * 0.72, ry);
        ctx.stroke();
      }
      ctx.fillStyle = wallGrad;
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.34);
      ctx.lineWidth = 2.5;
      for (let b = 0; b < 9; b++) {
        ctx.fillRect(fortLeft + towerW * 0.8 + b * 62, wallTopY - 26, 36, 28);
      }

      // Twin watchtowers with color-matched warm amber torch slits & waving banners
      for (const tx of [fortLeft, fortLeft + fortW - towerW]) {
        ctx.fillStyle = wallGrad;
        ctx.fillRect(tx, towerTopY, towerW, fortBaseY - towerTopY);
        ctx.strokeRect(tx, towerTopY, towerW, fortBaseY - towerTopY);
        for (let m = 0; m < 3; m++) {
          ctx.fillRect(tx + 8 + m * 52, towerTopY - 28, 32, 30);
        }
        // Glowing embrasure slits with warm amber torchlight (fixes cold blue slit / warm orange halo clash!)
        const slitX = tx + towerW * 0.5;
        const torchFlicker = 0.86 + 0.14 * Math.sin(tSec * 5.8 + tx * 0.03);
        drawBoundedGlow(
          ctx,
          slitX,
          towerTopY + 98,
          6,
          86 * torchFlicker,
          hexAlpha("#FEF08A", 0.62 * torchFlicker),
          hexAlpha("#F59E0B", 0.24 * torchFlicker),
        );
        drawBoundedGlow(
          ctx,
          slitX,
          towerTopY + 186,
          4,
          62 * torchFlicker,
          hexAlpha("#FDE68A", 0.44 * torchFlicker),
          hexAlpha("#D97706", 0.18 * torchFlicker),
        );
        ctx.fillStyle = hexAlpha("#FFF4C2", 0.92 * torchFlicker);
        ctx.fillRect(slitX - 4, towerTopY + 75, 8, 44);
        ctx.fillStyle = hexAlpha("#FDE68A", 0.82 * torchFlicker);
        ctx.fillRect(slitX - 4, towerTopY + 165, 8, 44);

        // Waving emerald-gold fortress banner atop each tower
        ctx.strokeStyle = pal.specularHighlight;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(slitX, towerTopY - 28);
        ctx.lineTo(slitX, towerTopY - 125);
        ctx.stroke();

        ctx.fillStyle = "#115E59";
        ctx.strokeStyle = hexAlpha("#FDE68A", 0.72);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(slitX, towerTopY - 120);
        const wave = Math.sin(tSec * 4.4 + tx) * 10;
        ctx.quadraticCurveTo(slitX + 48, towerTopY - 112 + wave, slitX + 92, towerTopY - 102 - wave * 0.6);
        ctx.lineTo(slitX + 86, towerTopY - 68 - wave * 0.5);
        ctx.quadraticCurveTo(slitX + 44, towerTopY - 78 + wave, slitX, towerTopY - 82);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Grand Heavy Arched Citadel Gate at Center with carved stone voussoir rim
      const gateW = 196;
      const gateH = 215;
      const gateGrad = ctx.createLinearGradient(cx, fortBaseY - gateH, cx, fortBaseY);
      gateGrad.addColorStop(0, "#241710");
      gateGrad.addColorStop(0.6, "#180F0A");
      gateGrad.addColorStop(1, "#0D0805");
      ctx.fillStyle = gateGrad;
      ctx.strokeStyle = "#E5B454";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx - gateW * 0.5, fortBaseY);
      ctx.lineTo(cx - gateW * 0.5, fortBaseY - gateH * 0.65);
      ctx.quadraticCurveTo(cx - gateW * 0.5, fortBaseY - gateH, cx, fortBaseY - gateH);
      ctx.quadraticCurveTo(cx + gateW * 0.5, fortBaseY - gateH, cx + gateW * 0.5, fortBaseY - gateH * 0.65);
      ctx.lineTo(cx + gateW * 0.5, fortBaseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iron gate vertical portcullis ribs, horizontal iron cross-straps & twin brass gate knockers
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.3);
      ctx.lineWidth = 2;
      for (let gx = -3; gx <= 3; gx++) {
        ctx.beginPath();
        ctx.moveTo(cx + gx * 24, fortBaseY - gateH + Math.abs(gx) * 14);
        ctx.lineTo(cx + gx * 24, fortBaseY);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(180, 140, 72, 0.36)";
      ctx.lineWidth = 3;
      for (const barY of [fortBaseY - 122, fortBaseY - 56]) {
        ctx.beginPath();
        ctx.moveTo(cx - gateW * 0.47, barY);
        ctx.lineTo(cx + gateW * 0.47, barY);
        ctx.stroke();
      }
      ctx.strokeStyle = "#E5B454";
      ctx.lineWidth = 2.6;
      for (const ringX of [cx - 26, cx + 26]) {
        ctx.beginPath();
        ctx.arc(ringX, fortBaseY - 88, 10, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Authentic Interlocked 8-Point Golden Rub-el-Hizb Shield Emblem above the gate!
      const embY = fortBaseY - gateH - 60;
      const embGlowR = 96 + (shieldCue + lightCue) * 58;
      drawBoundedGlow(
        ctx,
        cx,
        embY,
        8,
        embGlowR,
        hexAlpha("#FFF3C4", 0.65 + shieldCue * 0.32),
        hexAlpha("#E5B454", 0.28),
      );
      drawOrnateRubElHizb(ctx, cx, embY, 36, "#F5CB63", "#FFF8D6");

      // Twin Forged-Iron Gate Braziers flanking the archway with flickering firelight
      for (const bx of [cx - 134, cx + 134]) {
        const bFlk = 0.84 + 0.16 * Math.sin(tSec * 6.2 + bx * 0.05);
        const by = fortBaseY - 78;
        drawBoundedGlow(
          ctx,
          bx,
          by - 14,
          6,
          115 * bFlk,
          hexAlpha("#FEF08A", 0.52 * bFlk),
          hexAlpha("#EA580C", 0.22 * bFlk),
        );
        // Iron pedestal & bowl
        ctx.fillStyle = "#181E2C";
        ctx.fillRect(bx - 5, by, 10, 78);
        ctx.beginPath();
        ctx.moveTo(bx - 20, by - 4);
        ctx.lineTo(bx + 20, by - 4);
        ctx.lineTo(bx + 12, by + 10);
        ctx.lineTo(bx - 12, by + 10);
        ctx.closePath();
        ctx.fill();
        // Flickering brazier flame
        const fh = 24 * bFlk;
        ctx.fillStyle = "#F97316";
        ctx.beginPath();
        ctx.moveTo(bx - 12, by - 4);
        ctx.quadraticCurveTo(bx - 5, by - fh, bx + Math.sin(tSec * 7.5 + bx) * 3, by - fh * 1.18);
        ctx.quadraticCurveTo(bx + 5, by - fh, bx + 12, by - 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#FEF9C3";
        ctx.beginPath();
        ctx.ellipse(bx, by - 9, 5, 9 * bFlk, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Cobbled Forecourt Plaza down to bottom of frame
      const court = ctx.createLinearGradient(0, hy, 0, H);
      court.addColorStop(0, pal.groundTop);
      court.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = court;
      ctx.fillRect(0, hy, W, H - hy);

      // Perspective paving seams & twin warm brazier light reflections on cobblestones
      ctx.save();
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.16);
      ctx.lineWidth = 1.6;
      for (let k = -5; k <= 5; k++) {
        ctx.beginPath();
        ctx.moveTo(cx + k * 75, hy);
        ctx.lineTo(cx + k * 210, H);
        ctx.stroke();
      }
      for (const tx of [cx - 134, cx + 134]) {
        const bFlk = 0.84 + 0.16 * Math.sin(tSec * 6.2 + tx * 0.05);
        drawBoundedGlow(
          ctx,
          tx,
          hy + 78,
          8,
          135,
          hexAlpha("#FDBA74", (0.28 + lightCue * 0.18) * bFlk),
          hexAlpha("#EA580C", 0.11 * bFlk),
        );
      }
      ctx.restore();

      // Guardian actor standing steadfast before the gate (rim-lit from gate braziers & emblem on right)
      drawActor(cx - 125, hy + 78, 1.05, shieldCue, 1);
      return true;
    }

    // =========================================================================
    // 4. CELESTIAL COSMOS AYAT — Multi-Hue Nebulae, Orbital Rings & Observatory
    // =========================================================================
    case "scene_celestial_cosmos_ayat": {
      const starCue = cueEnvelope(beat.cues, "star_twinkle", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#02030A");
      bg.addColorStop(0.5, oklchMix(pal.skyMid, "#1A103D", 0.55));
      bg.addColorStop(1, "#030612");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Bounded Nebula Blooms (strictly clamped rectangles)
      const nebulae = [
        { x: cx - 180, y: 540, r: 320, col: "#4C1D95" },
        { x: cx + 210, y: 690, r: 280, col: "#0F766E" },
        { x: cx, y: 780, r: 340, col: pal.celestialGlow },
      ];
      for (const nb of nebulae) {
        drawBoundedGlow(ctx, nb.x, nb.y, 18, nb.r, hexAlpha(nb.col, 0.28 + starCue * 0.14));
      }

      // Rich starfield + 3 deterministic shooting stars
      ctx.save();
      for (let s = 0; s < 64; s++) {
        const sx = ((s * 173 + 57) % (W - 40)) + 20;
        const sy = ((s * 139 + 43) % (hy - 120)) + 40;
        const tw = 0.28 + 0.68 * (0.5 + 0.5 * Math.sin(tSec * (1.8 + (s % 5) * 0.45) + s));
        ctx.fillStyle = hexAlpha(s % 4 === 0 ? "#FDE68A" : "#E0F2FE", clamp01(tw + starCue * 0.25));
        ctx.beginPath();
        ctx.arc(sx, sy, s % 6 === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let st = 0; st < 3; st++) {
        const cyc = (((tSec * (0.42 + st * 0.13) + st * 0.33) % 1) + 1) % 1;
        if (cyc < 0.45) {
          const prog = cyc / 0.45;
          const sx = 180 + st * 260 + prog * 340;
          const sy = 360 + st * 110 + prog * 155;
          const starSin = Math.sin(prog * Math.PI);
          const starEnv = starSin * starSin * (1 - prog * 0.35);
          const grad = ctx.createLinearGradient(sx - 95, sy - 44, sx, sy);
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(1, hexAlpha("#FEF9C3", starEnv * (0.75 + starCue * 0.25)));
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx - 95, sy - 44);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
      }

      // 3 Tilted Golden Geometric Orbital Rings + Revolving Celestial Spheres + Luminous Arcing Comet Wakes
      const orbCx = cx;
      const orbCy = hy - 290;
      const rings = [
        { rx: 320, ry: 95, tilt: -0.28, spd: 0.55, rCol: "#FDE68A" },
        { rx: 245, ry: 74, tilt: 0.34, spd: -0.78, rCol: "#67E8F9" },
        { rx: 168, ry: 52, tilt: 0.08, spd: 1.05, rCol: "#FDBA74" },
      ];
      for (let r = 0; r < rings.length; r++) {
        const rg = rings[r];
        ctx.save();
        ctx.translate(orbCx, orbCy);
        ctx.rotate(rg.tilt);
        // Subtle outer soft halo ring + crisp inner astrolabe ring
        ctx.strokeStyle = hexAlpha(rg.rCol, 0.16 + starCue * 0.12);
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = hexAlpha(rg.rCol, 0.52 + starCue * 0.24);
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        const ang = tSec * rg.spd + r * 2.1;
        const dirSign = rg.spd >= 0 ? 1 : -1;
        // Trailing luminous orbital comet wake behind each revolving sphere
        const trailSegs = 8;
        for (let ts = 0; ts < trailSegs; ts++) {
          const f0 = ts / trailSegs;
          const f1 = (ts + 1) / trailSegs;
          const a0 = ang - dirSign * f0 * 0.72;
          const a1 = ang - dirSign * f1 * 0.72;
          const trailA = (1 - f0) * (1 - f0) * (0.65 + starCue * 0.25);
          ctx.strokeStyle = hexAlpha(rg.rCol, trailA);
          ctx.lineWidth = Math.max(1.2, (1 - f0) * 5.2);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(Math.cos(a0) * rg.rx, Math.sin(a0) * rg.ry);
          ctx.lineTo(Math.cos(a1) * rg.rx, Math.sin(a1) * rg.ry);
          ctx.stroke();
        }

        const px = Math.cos(ang) * rg.rx;
        const py = Math.sin(ang) * rg.ry;
        drawBoundedGlow(ctx, px, py, 2, 34, hexAlpha(rg.rCol, 0.78), hexAlpha(rg.rCol, 0.25));
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Radiant Central Cosmic Core with tapered optical corona rays
      const corePulse = 1 + 0.06 * Math.sin(tSec * 2.4) + lightCue * 0.2;
      drawBoundedGlow(
        ctx,
        orbCx,
        orbCy,
        8,
        125 * corePulse,
        hexAlpha("#FFFBEB", 0.94),
        hexAlpha(pal.accentPrimary, 0.42),
      );
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let cr = 0; cr < 8; cr++) {
        const a = (cr / 8) * Math.PI * 2 + tSec * 0.06;
        const isMaj = cr % 2 === 0;
        const len = (isMaj ? 105 : 64) * corePulse;
        const hw = isMaj ? 3.2 : 2.0;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        const ex = orbCx + cosA * len;
        const ey = orbCy + sinA * len;
        const rayG = ctx.createLinearGradient(orbCx, orbCy, ex, ey);
        rayG.addColorStop(0, "rgba(255, 253, 232, 0.72)");
        rayG.addColorStop(0.45, hexAlpha(pal.accentPrimary, 0.24));
        rayG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rayG;
        ctx.beginPath();
        ctx.moveTo(orbCx - sinA * hw, orbCy + cosA * hw);
        ctx.lineTo(ex, ey);
        ctx.lineTo(orbCx + sinA * hw, orbCy - cosA * hw);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // Reflective Obsidian Observatory Plinth spanning lower frame
      const plinth = ctx.createLinearGradient(0, hy, 0, H);
      plinth.addColorStop(0, "#0E172A");
      plinth.addColorStop(0.5, "#060B18");
      plinth.addColorStop(1, "#02040A");
      ctx.fillStyle = plinth;
      ctx.fillRect(0, hy, W, H - hy);

      // Soft zenith cosmic core reflection cast onto obsidian observatory deck
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(
        ctx,
        cx,
        hy + 125,
        12,
        245,
        hexAlpha("#FDE68A", 0.16 + lightCue * 0.12),
        hexAlpha("#67E8F9", 0.08),
      );
      ctx.restore();

      // Concentric golden marble observatory astrolabe inlays + degree ticks on lower deck
      ctx.save();
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.36);
      ctx.lineWidth = 2;
      for (const rr of [140, 250, 380]) {
        ctx.beginPath();
        ctx.ellipse(cx, hy + 135, rr * 1.35, rr * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.28);
      ctx.lineWidth = 1.5;
      for (let dt = 0; dt < 16; dt++) {
        const a = (dt / 16) * Math.PI * 2 + tSec * 0.05;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 250 * 1.35, hy + 135 + Math.sin(a) * 250 * 0.28);
        ctx.lineTo(cx + Math.cos(a) * 282 * 1.35, hy + 135 + Math.sin(a) * 282 * 0.28);
        ctx.stroke();
      }
      ctx.restore();

      drawActor(cx, hy + 78, 1.04, starCue);
      return true;
    }

    // =========================================================================
    // 5. WARM HOME HEARTH MERCY — Cozy Interior Fireplace, Rug, Window & Fire
    // =========================================================================
    case "scene_warm_home_hearth_mercy": {
      const flameCue = cueEnvelope(beat.cues, "flame_flare", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);

      // Warm plastered home interior walls (ZERO outdoor mountain silhouettes!)
      const wall = ctx.createLinearGradient(0, 0, 0, hy + 20);
      wall.addColorStop(0, "#1A120E");
      wall.addColorStop(0.65, "#332219");
      wall.addColorStop(1, "#221610");
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, W, hy + 20);

      // Wood dado paneling along bottom of wall with subtle vertical panels
      ctx.fillStyle = "#180F0A";
      ctx.fillRect(0, hy - 140, W, 150);
      ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.24);
      ctx.fillRect(0, hy - 142, W, 4);
      ctx.strokeStyle = "rgba(92, 58, 34, 0.28)";
      ctx.lineWidth = 2;
      for (let px = 48; px < W; px += 96) {
        ctx.beginPath();
        ctx.moveTo(px, hy - 134);
        ctx.lineTo(px, hy);
        ctx.stroke();
      }

      // Left Arched Night Window revealing tranquil Vector Crescent Moon & Stars
      const wx = 225 - rig.camPanX * 0.25;
      const wyBot = hy - 165;
      const ww = 195;
      const wh = 310;
      ctx.save();
      const winSky = ctx.createLinearGradient(wx, wyBot - wh, wx, wyBot);
      winSky.addColorStop(0, "#060D24");
      winSky.addColorStop(0.6, "#0C1A3D");
      winSky.addColorStop(1, "#132952");
      ctx.fillStyle = winSky;
      ctx.strokeStyle = "#4A2E1A";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(wx - ww * 0.5, wyBot);
      ctx.lineTo(wx - ww * 0.5, wyBot - wh * 0.6);
      ctx.quadraticCurveTo(wx - ww * 0.5, wyBot - wh, wx, wyBot - wh);
      ctx.quadraticCurveTo(wx + ww * 0.5, wyBot - wh, wx + ww * 0.5, wyBot - wh * 0.6);
      ctx.lineTo(wx + ww * 0.5, wyBot);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Subtle twinkling stars inside window pane
      for (let ws = 0; ws < 8; ws++) {
        const sx = wx - 68 + ((ws * 43) % 136);
        const sy = wyBot - wh + 46 + ((ws * 31) % 180);
        const tw = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(tSec * 2.1 + ws));
        ctx.fillStyle = hexAlpha("#E0F2FE", tw);
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // True vector crescent moon with soft halo (ZERO dark cutout disk!)
      drawBoundedGlow(ctx, wx + 22, wyBot - wh + 86, 4, 52, hexAlpha("#FEF9C3", 0.34), hexAlpha("#93C5FD", 0.14));
      drawVectorCrescent(ctx, wx + 22, wyBot - wh + 86, 22, "#FEF9C3");
      ctx.restore();
      // Wooden window mullions & sill ledge
      ctx.strokeStyle = "#3E2616";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wx, wyBot - wh + 14);
      ctx.lineTo(wx, wyBot);
      ctx.moveTo(wx - ww * 0.5, wyBot - 150);
      ctx.lineTo(wx + ww * 0.5, wyBot - 150);
      ctx.stroke();
      ctx.strokeStyle = "#54341E";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(wx - ww * 0.5, wyBot);
      ctx.lineTo(wx - ww * 0.5, wyBot - wh * 0.6);
      ctx.quadraticCurveTo(wx - ww * 0.5, wyBot - wh, wx, wyBot - wh);
      ctx.quadraticCurveTo(wx + ww * 0.5, wyBot - wh, wx + ww * 0.5, wyBot - wh * 0.6);
      ctx.lineTo(wx + ww * 0.5, wyBot);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "#54341E";
      ctx.fillRect(wx - ww * 0.5 - 12, wyBot - 4, ww + 24, 14);
      ctx.restore();

      // Soft feathered cool moonbeam slanting gently from arched window across the cozy room
      drawFeatheredLightShaft(ctx, {
        topX: wx + 18,
        topY: wyBot - 220,
        topHalfW: 54,
        botX: wx + 145,
        botY: hy + 165,
        botHalfW: 115,
        coreHex: "#CFE2FF",
        midHex: "#7DA7E8",
        intensity: 0.24,
        layers: 10,
      });

      // Right Stone Arched Hearth Fireplace + Layered Organic Flames, Charred Logs & Rising Embers!
      const hx = 770 - rig.camPanX * 0.45;
      const hBot = hy + 18;
      ctx.save();
      // Stone chimney breast with subtle dressed-stone masonry courses
      const chimG = ctx.createLinearGradient(hx - 145, hBot - 680, hx + 145, hBot);
      chimG.addColorStop(0, "#241915");
      chimG.addColorStop(0.65, "#31231D");
      chimG.addColorStop(1, "#221814");
      ctx.fillStyle = chimG;
      ctx.strokeStyle = "#4E3A30";
      ctx.lineWidth = 3;
      ctx.fillRect(hx - 145, hBot - 680, 290, 680);
      ctx.strokeRect(hx - 145, hBot - 680, 290, 680);
      ctx.strokeStyle = "rgba(92, 68, 54, 0.28)";
      ctx.lineWidth = 1.6;
      for (let cy = hBot - 620; cy < hBot - 260; cy += 48) {
        ctx.beginPath();
        ctx.moveTo(hx - 142, cy);
        ctx.lineTo(hx + 142, cy);
        ctx.stroke();
      }

      // Carved wooden mantelpiece with bevel + miniature brass hearth oil lamp
      const mantelG = ctx.createLinearGradient(0, hBot - 248, 0, hBot - 220);
      mantelG.addColorStop(0, "#6E4326");
      mantelG.addColorStop(0.5, "#4E2E1A");
      mantelG.addColorStop(1, "#2D190D");
      ctx.fillStyle = mantelG;
      ctx.fillRect(hx - 168, hBot - 248, 336, 26);

      // Decorative brass lamp resting on left side of mantelpiece
      const lampX = hx - 96;
      const lampY = hBot - 248;
      drawBoundedGlow(ctx, lampX, lampY - 26, 2, 46, hexAlpha("#FEF08A", 0.34), hexAlpha("#F59E0B", 0.14));
      ctx.fillStyle = "#C9963B";
      ctx.beginPath();
      ctx.moveTo(lampX - 14, lampY);
      ctx.lineTo(lampX + 14, lampY);
      ctx.lineTo(lampX + 8, lampY - 12);
      ctx.lineTo(lampX - 8, lampY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFF3C4";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY - 22, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Recessed arched brick firebox
      ctx.fillStyle = "#0B0504";
      ctx.beginPath();
      ctx.moveTo(hx - 94, hBot);
      ctx.lineTo(hx - 94, hBot - 142);
      ctx.quadraticCurveTo(hx, hBot - 218, hx + 94, hBot - 142);
      ctx.lineTo(hx + 94, hBot);
      ctx.closePath();
      ctx.fill();

      // Warm firelight hearth aura spilling across room
      const fPulse = 0.86 + 0.14 * Math.sin(tSec * 5.6) + 0.05 * Math.sin(tSec * 9.3 + 0.7) + flameCue * 0.32 + lightCue * 0.14;
      drawBoundedGlow(
        ctx,
        hx,
        hBot - 68,
        12,
        320 * fPulse,
        hexAlpha("#FDBA74", 0.56 * fPulse),
        hexAlpha("#EA580C", 0.24 * fPulse),
      );

      // Glowing ember bed & crossed charred hearth logs
      drawBoundedGlow(ctx, hx, hBot - 14, 8, 86, hexAlpha("#F97316", 0.72 * fPulse), hexAlpha("#991B1B", 0.35));
      ctx.strokeStyle = "#2A150B";
      ctx.lineCap = "round";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(hx - 56, hBot - 12);
      ctx.lineTo(hx + 48, hBot - 26);
      ctx.moveTo(hx - 48, hBot - 28);
      ctx.lineTo(hx + 56, hBot - 10);
      ctx.stroke();

      // Multi-tongue organic billowing hearth flames (5 overlapping flickering flame tongues — ZERO stiff flat triangle!)
      const flameSpecs = [
        { ox: -28, w: 28, h: 78 + flameCue * 22, col: "#DC2626", spd: 4.8, ph: 0.4 },
        { ox: 26, w: 26, h: 74 + flameCue * 20, col: "#DC2626", spd: 5.3, ph: 2.1 },
        { ox: 0, w: 46, h: 118 + flameCue * 30, col: "#EA580C", spd: 5.6, ph: 1.0 },
        { ox: -10, w: 30, h: 86 + flameCue * 24, col: "#F97316", spd: 6.4, ph: 3.1 },
        { ox: 4, w: 20, h: 58 + flameCue * 16, col: "#FEF08A", spd: 7.2, ph: 0.8 },
      ];
      for (const fl of flameSpecs) {
        const sway1 = Math.sin(tSec * fl.spd + fl.ph) * 9;
        const sway2 = Math.cos(tSec * (fl.spd * 1.35) + fl.ph) * 5;
        const fx = hx + fl.ox;
        const fg = ctx.createLinearGradient(fx, hBot - 16, fx + sway1, hBot - 16 - fl.h);
        fg.addColorStop(0, hexAlpha(fl.col, 0.94));
        fg.addColorStop(0.65, hexAlpha(fl.col, 0.78));
        fg.addColorStop(1, hexAlpha("#FEF08A", 0.08));
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(fx - fl.w, hBot - 14);
        ctx.bezierCurveTo(
          fx - fl.w * 0.95,
          hBot - 14 - fl.h * 0.42,
          fx - fl.w * 0.25 + sway2,
          hBot - 14 - fl.h * 0.78,
          fx + sway1,
          hBot - 14 - fl.h,
        );
        ctx.bezierCurveTo(
          fx + fl.w * 0.25 + sway2,
          hBot - 14 - fl.h * 0.78,
          fx + fl.w * 0.95,
          hBot - 14 - fl.h * 0.42,
          fx + fl.w,
          hBot - 14,
        );
        ctx.closePath();
        ctx.fill();
      }

      // Deterministic rising glowing fireplace embers (C∞ sin² fade -> 0% wrap pop!)
      for (let em = 0; em < 10; em++) {
        const eu = (((tSec * (0.48 + (em % 4) * 0.11) + em * 0.19) % 1) + 1) % 1;
        const ex = hx + Math.sin(eu * 5.2 + em * 1.7) * 38 + (em % 3 - 1) * 16;
        const ey = hBot - 22 - eu * 158;
        const es = Math.sin(eu * Math.PI);
        const eAlpha = es * es * 0.85;
        if (eAlpha > 0.02) {
          ctx.fillStyle = hexAlpha(em % 2 === 0 ? "#FEF08A" : "#FB923C", eAlpha);
          ctx.beginPath();
          ctx.arc(ex, ey, 1.8 + (em % 2) * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Hardwood Home Floor + Rich Woven Persian Carpet across Lower Third
      const floor = ctx.createLinearGradient(0, hy, 0, H);
      floor.addColorStop(0, "#24160E");
      floor.addColorStop(1, "#0C0705");
      ctx.fillStyle = floor;
      ctx.fillRect(0, hy, W, H - hy);

      ctx.save();
      const rugG = ctx.createLinearGradient(0, hy + 24, 0, hy + 340);
      rugG.addColorStop(0, "#7C2D12");
      rugG.addColorStop(0.55, "#5A1F0A");
      rugG.addColorStop(1, "#381204");
      ctx.fillStyle = rugG;
      ctx.strokeStyle = "#C9963B";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(155, hy + 26);
      ctx.lineTo(W - 155, hy + 26);
      ctx.lineTo(W - 40, hy + 335);
      ctx.lineTo(40, hy + 335);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner geometric carpet medallion border lines
      ctx.strokeStyle = hexAlpha("#E8C476", 0.42);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(185, hy + 46);
      ctx.lineTo(W - 185, hy + 46);
      ctx.lineTo(W - 85, hy + 312);
      ctx.lineTo(85, hy + 312);
      ctx.closePath();
      ctx.stroke();

      // Subtle diamond center weave motif on rug
      ctx.strokeStyle = hexAlpha("#D99B3E", 0.24);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, hy + 96);
      ctx.lineTo(cx + 150, hy + 178);
      ctx.lineTo(cx, hy + 262);
      ctx.lineTo(cx - 150, hy + 178);
      ctx.closePath();
      ctx.stroke();

      // Warm firelight floor spill bathing the right side of the woven rug
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(
        ctx,
        hx - 40,
        hy + 95,
        14,
        330,
        hexAlpha("#FDBA74", 0.26 * fPulse),
        hexAlpha("#EA580C", 0.1 * fPulse),
      );
      ctx.restore();
      ctx.restore();

      // Actor calmly seated on rug facing hearth (rim-lit from warm fireplace on right!)
      drawActor(cx - 25, hy + 110, 1.08, flameCue, 1);
      return true;
    }

    // =========================================================================
    // 6. NIGHT MASJID TAHAJJUD — Multi-Dome Facade, Minarets & Flagstones
    // =========================================================================
    case "scene_night_masjid_tahajjud": {
      const sujoodCue = cueEnvelope(beat.cues, "sujood", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // True Vector Luminous Crescent Moon upper-right (ZERO dark cutout disk over glow halo!)
      const mx = cx + 240;
      const my = 460;
      drawBoundedGlow(
        ctx,
        mx - 6,
        my + 2,
        6,
        125,
        hexAlpha("#FEF9C3", 0.42),
        hexAlpha(pal.accentPrimary, 0.16),
      );
      drawVectorCrescent(ctx, mx, my, 30, "#FEF9C3", 0.4, -0.22, 0.87);

      // Grand Masjid Silhouette with Ribbed Central Dome, Golden Alem Finials, Flanking Domes & Twin Minarets
      const mY = hy + 6;
      ctx.save();
      const masjidGrad = ctx.createLinearGradient(0, mY - 340, 0, mY);
      masjidGrad.addColorStop(0, oklchMix(pal.nearArchitecture, "#1A2540", 0.28));
      masjidGrad.addColorStop(1, pal.nearArchitecture);
      ctx.fillStyle = masjidGrad;
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.42);
      ctx.lineWidth = 2.4;

      // Central sanctuary block + flanking wings
      ctx.fillRect(cx - 330, mY - 195, 660, 200);
      // Central Dome + subtle architectural dome ribs & golden crescent finial (alem)
      ctx.beginPath();
      ctx.arc(cx, mY - 195, 138, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.16);
      ctx.lineWidth = 1.6;
      for (const ribRx of [44, 92]) {
        ctx.beginPath();
        ctx.ellipse(cx, mY - 195, ribRx, 138, 0, Math.PI, 0);
        ctx.stroke();
      }
      // Golden alem spire atop central dome
      ctx.strokeStyle = "#F5CB63";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, mY - 333);
      ctx.lineTo(cx, mY - 368);
      ctx.stroke();
      drawVectorCrescent(ctx, cx, mY - 376, 9, "#F5CB63", 0.36, -0.2, 0.82);

      // Flanking domes with miniature golden finials
      ctx.fillStyle = masjidGrad;
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.34);
      ctx.lineWidth = 2;
      for (const dx of [cx - 220, cx + 220]) {
        ctx.beginPath();
        ctx.arc(dx, mY - 180, 74, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#E5B454";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(dx, mY - 254);
        ctx.lineTo(dx, mY - 275);
        ctx.stroke();
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.34);
        ctx.lineWidth = 2;
      }

      // Slender twin minarets with illuminated golden sherefe balconies
      for (const mnx of [cx - 348, cx + 320]) {
        ctx.fillStyle = pal.nearArchitecture;
        ctx.fillRect(mnx, mY - 435, 28, 435);
        // Warm illuminated balcony gallery glow
        drawBoundedGlow(ctx, mnx + 14, mY - 345, 3, 44, hexAlpha("#FEF08A", 0.42), hexAlpha("#F59E0B", 0.16));
        ctx.fillStyle = pal.accentPrimary;
        ctx.fillRect(mnx - 6, mY - 347, 40, 9);
        ctx.fillRect(mnx - 4, mY - 245, 36, 6);
        ctx.beginPath();
        ctx.moveTo(mnx - 2, mY - 435);
        ctx.lineTo(mnx + 14, mY - 488);
        ctx.lineTo(mnx + 30, mY - 435);
        ctx.closePath();
        ctx.fill();
      }

      // Glowing golden arched Masjid windows with warm atmospheric sill halos & mullions
      const openGlow = 0.78 + lightCue * 0.24 + sujoodCue * 0.14;
      for (let w = -2; w <= 2; w++) {
        if (w === 0) continue;
        const winX = cx + w * 110;
        const winY = mY - 75;
        drawBoundedGlow(
          ctx,
          winX,
          winY,
          4,
          62,
          hexAlpha("#FDE68A", 0.36 * openGlow),
          hexAlpha(pal.accentPrimary, 0.14 * openGlow),
        );
        const winG = ctx.createLinearGradient(winX, winY - 42, winX, winY + 25);
        winG.addColorStop(0, "#FFFBEB");
        winG.addColorStop(0.55, "#FDE68A");
        winG.addColorStop(1, "#D97706");
        ctx.fillStyle = winG;
        ctx.beginPath();
        ctx.arc(winX, winY - 25, 16, Math.PI, 0);
        ctx.lineTo(winX + 16, winY + 25);
        ctx.lineTo(winX - 16, winY + 25);
        ctx.closePath();
        ctx.fill();
        // Delicate Islamic arched lattice mullion
        ctx.strokeStyle = "rgba(30, 20, 10, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(winX, winY - 41);
        ctx.lineTo(winX, winY + 25);
        ctx.moveTo(winX - 15, winY - 10);
        ctx.lineTo(winX + 15, winY - 10);
        ctx.stroke();
      }

      // Open Illuminated Central Mihrab Portal pouring warm light across courtyard
      drawBoundedGlow(
        ctx,
        cx,
        mY - 68,
        12,
        195,
        hexAlpha("#FFFBEB", 0.78 * openGlow),
        hexAlpha(pal.accentPrimary, 0.36 * openGlow),
      );
      const doorG = ctx.createLinearGradient(cx, mY - 148, cx, mY);
      doorG.addColorStop(0, "#FFFDF2");
      doorG.addColorStop(0.55, "#FEF0B8");
      doorG.addColorStop(1, "#F5CB63");
      ctx.fillStyle = doorG;
      ctx.strokeStyle = "#F5CB63";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 50, mY);
      ctx.lineTo(cx - 50, mY - 92);
      ctx.quadraticCurveTo(cx - 50, mY - 148, cx, mY - 156);
      ctx.quadraticCurveTo(cx + 50, mY - 148, cx + 50, mY - 92);
      ctx.lineTo(cx + 50, mY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Geometric Checkered Marble Courtyard Flagstones filling lower frame
      const court = ctx.createLinearGradient(0, hy, 0, H);
      court.addColorStop(0, pal.groundTop);
      court.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = court;
      ctx.fillRect(0, hy, W, H - hy);

      ctx.save();
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.16);
      ctx.lineWidth = 1.5;
      for (let g = -6; g <= 6; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * 52, hy);
        ctx.lineTo(cx + g * 195, H);
        ctx.stroke();
      }
      for (let r = 1; r <= 7; r++) {
        const ry = hy + Math.pow(r / 7, 1.55) * (H - hy);
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(W, ry);
        ctx.stroke();
      }

      // Soft 5-layer feathered reflections of the 4 glowing mosque windows shimmering on polished courtyard marble
      for (let w = -2; w <= 2; w++) {
        if (w === 0) continue;
        const winX = cx + w * 110;
        drawFeatheredLightShaft(ctx, {
          topX: winX,
          topY: mY,
          topHalfW: 16,
          botX: winX + w * 42,
          botY: mY + 235,
          botHalfW: 42,
          coreHex: "#FDE68A",
          midHex: pal.accentPrimary,
          intensity: 0.42 * openGlow,
          layers: 5,
        });
      }

      // 14-layer C2 Gaussian-feathered volumetric doorway light spill across marble floor (ZERO hard trapezoid edge!)
      drawFeatheredLightShaft(ctx, {
        topX: cx,
        topY: mY,
        topHalfW: 52,
        botX: cx,
        botY: mY + 460,
        botHalfW: 245,
        coreHex: "#FFF4C4",
        midHex: pal.accentPrimary,
        intensity: 0.92 * openGlow,
        layers: 14,
      });
      ctx.restore();

      // Actor approaching open illuminated masjid doorway (rim-lit from portal on right)
      drawActor(cx - 35, hy + 82, 1.04, sujoodCue + lightCue, 1);
      return true;
    }

    // =========================================================================
    // 7. STARRY COURTYARD DUA — Colonnade Arches, Milky Way & Octagonal Fountain
    // =========================================================================
    case "scene_starry_courtyard_dua": {
      const starCue = cueEnvelope(beat.cues, "star_twinkle", tSec);
      const waterCue = cueEnvelope(beat.cues, "water_ripple", tSec);
      const sujoodCue = cueEnvelope(beat.cues, "sujood", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Soft Luminous Diagonal Milky Way Nebula Dust Band sweeping across night sky
      ctx.save();
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let mb = 0; mb < 5; mb++) {
        const u = mb / 4;
        const bx = 135 + u * 810;
        const by = 450 + u * 270;
        drawBoundedGlow(
          ctx,
          bx,
          by,
          18,
          215,
          hexAlpha(mb % 2 === 0 ? "#93C5FD" : "#DDD6FE", 0.14 + starCue * 0.08),
          hexAlpha("#1E3A8A", 0.06),
        );
      }
      ctx.restore();

      for (let m = 0; m < 64; m++) {
        const u = m / 63;
        const bx = 90 + u * 900 + Math.sin(m * 2.7) * 55;
        const by = 430 + u * 310 + Math.cos(m * 3.1) * 48;
        const a = 0.24 + 0.58 * (0.5 + 0.5 * Math.sin(tSec * 2 + m));
        ctx.fillStyle = hexAlpha(m % 3 === 0 ? "#BAE6FD" : "#FEF9C3", clamp01(a + starCue * 0.25));
        ctx.beginPath();
        ctx.arc(bx, by, m % 5 === 0 ? 2.5 : 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flanking Andalusian Arched Colonnades on Left and Right sides with recessed pointed arches & hanging brass lanterns
      for (const side of [-1, 1]) {
        const baseX = side === -1 ? 0 : W - 220;
        const colG = ctx.createLinearGradient(baseX, hy - 360, baseX + 220, hy);
        colG.addColorStop(0, oklchMix(pal.midPlane, "#1E293B", 0.42));
        colG.addColorStop(1, "#0B1325");
        ctx.fillStyle = colG;
        ctx.fillRect(baseX, hy - 360, 220, 375);
        // Upper stone cornice trim
        ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.35);
        ctx.fillRect(baseX, hy - 360, 220, 5);

        for (let a = 0; a < 2; a++) {
          const ax = baseX + 54 + a * 102;
          const archBot = hy - 14;
          const archTop = hy - 262;
          // Recessed pointed horseshoe archway
          const recessG = ctx.createLinearGradient(ax, archTop, ax, archBot);
          recessG.addColorStop(0, "#0A1838");
          recessG.addColorStop(1, "#162E5C");
          ctx.fillStyle = recessG;
          ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.58);
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(ax - 35, archBot);
          ctx.lineTo(ax - 35, hy - 208);
          ctx.quadraticCurveTo(ax - 35, archTop + 8, ax, archTop);
          ctx.quadraticCurveTo(ax + 35, archTop + 8, ax + 35, hy - 208);
          ctx.lineTo(ax + 35, archBot);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Gently swaying warm courtyard brass lantern inside each arch
          const lanSw = Math.sin(tSec * 1.4 + a * 1.8 + side) * 0.08;
          const lanFlk = 0.88 + 0.12 * Math.sin(tSec * 4.2 + a);
          drawBoundedGlow(ctx, ax, hy - 196, 3, 56, hexAlpha("#FEF3C7", 0.52 * lanFlk), hexAlpha("#F59E0B", 0.18 * lanFlk));
          ctx.save();
          ctx.translate(ax, archTop + 6);
          ctx.rotate(lanSw);
          ctx.strokeStyle = "#C9963B";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, 44);
          ctx.stroke();
          ctx.fillStyle = "#FDE68A";
          ctx.fillRect(-5, 44, 10, 14);
          ctx.strokeStyle = "#5C3D19";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-5, 44, 10, 14);
          ctx.restore();
        }
      }
      ctx.restore();

      // Reflective Silver-Cyan Moonlit Courtyard Floor
      const floor = ctx.createLinearGradient(0, hy, 0, H);
      floor.addColorStop(0, oklchMix(pal.groundTop, "#1E3A5F", 0.48));
      floor.addColorStop(0.55, "#0B1B36");
      floor.addColorStop(1, "#040A18");
      ctx.fillStyle = floor;
      ctx.fillRect(0, hy, W, H - hy);

      // Soft moonlit horizon mist separating colonnades from courtyard floor
      const courtMist = ctx.createLinearGradient(0, hy - 65, 0, hy + 55);
      courtMist.addColorStop(0, "rgba(0,0,0,0)");
      courtMist.addColorStop(0.5, hexAlpha("#93C5FD", 0.14 + starCue * 0.08));
      courtMist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = courtMist;
      ctx.fillRect(0, hy - 65, W, 120);

      // Distance-faded moonlit courtyard marble tiles
      ctx.save();
      const tileFade = ctx.createLinearGradient(0, hy, 0, H);
      tileFade.addColorStop(0, hexAlpha("#BAE6FD", 0.24));
      tileFade.addColorStop(0.45, hexAlpha("#BAE6FD", 0.12));
      tileFade.addColorStop(1, hexAlpha("#BAE6FD", 0.02));
      ctx.strokeStyle = tileFade;
      ctx.lineWidth = 1.5;
      for (let g = -5; g <= 5; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * 65, hy);
        ctx.lineTo(cx + g * 200, H);
        ctx.stroke();
      }
      for (let r = 1; r <= 6; r++) {
        const u = Math.pow(r / 6, 1.65);
        const ry = hy + u * (H - hy);
        ctx.strokeStyle = hexAlpha("#BAE6FD", 0.15 * (1 - u * 0.72));
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(W, ry);
        ctx.stroke();
      }
      ctx.restore();

      // Tiered Carved Marble Octagonal Courtyard Fountain cleanly positioned in midground (fy = hy + 78, strictly clear of y=1350+ subtitles even at 1.44x detail zoom!)
      const fx = cx + 152;
      const fy = hy + 78;
      ctx.save();
      drawBoundedGlow(ctx, fx, fy - 42, 16, 225, hexAlpha("#7DD3FC", 0.40 + waterCue * 0.24), hexAlpha("#38BDF8", 0.14));

      // Grounded marble fountain shadow ellipse
      ctx.fillStyle = "rgba(2, 6, 16, 0.52)";
      ctx.beginPath();
      ctx.ellipse(fx, fy + 16, 134, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carved stone outer rim wall (3D thickness bevel)
      const wallGrad = ctx.createLinearGradient(fx - 126, fy, fx + 126, fy);
      wallGrad.addColorStop(0, "#1E293B");
      wallGrad.addColorStop(0.45, "#334155");
      wallGrad.addColorStop(1, "#0F172A");
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.ellipse(fx, fy + 9, 126, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer marble coping top
      ctx.fillStyle = "#26354C";
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.85);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 126, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Luminous moonlit basin water gradient
      const waterGrad = ctx.createRadialGradient(fx, fy - 6, 8, fx, fy - 4, 112);
      waterGrad.addColorStop(0, "#38BDF8");
      waterGrad.addColorStop(0.48, "#0284C7");
      waterGrad.addColorStop(1, "#0C2D4D");
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(fx, fy - 3, 108, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Smooth C∞ expanding concentric ripples inside basin
      for (let rp = 0; rp < 3; rp++) {
        const ru = (((tSec * 0.58 + rp / 3) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        const rAlpha = rSin * rSin * (0.48 + waterCue * 0.25);
        ctx.strokeStyle = hexAlpha("#E0F2FE", rAlpha);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(fx, fy - 3, 24 + ru * 76, 7 + ru * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sculpted tiered marble pedestal & upper bowl
      const pedGrad = ctx.createLinearGradient(fx - 18, fy - 76, fx + 18, fy - 76);
      pedGrad.addColorStop(0, "#1E293B");
      pedGrad.addColorStop(0.45, "#475569");
      pedGrad.addColorStop(1, "#0F172A");
      ctx.fillStyle = pedGrad;
      ctx.beginPath();
      ctx.moveTo(fx - 18, fy - 6);
      ctx.lineTo(fx - 11, fy - 74);
      ctx.lineTo(fx + 11, fy - 74);
      ctx.lineTo(fx + 18, fy - 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.72);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(fx, fy - 74, 44, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Graceful multi-strand parabolic water arcs + cascading shimmer droplets
      for (const strand of [
        { dir: -1, span: 54, peak: 42, w: 2.3, a: 0.78 },
        { dir: 1, span: 54, peak: 42, w: 2.3, a: 0.78 },
        { dir: -1, span: 34, peak: 28, w: 1.6, a: 0.56 },
        { dir: 1, span: 34, peak: 28, w: 1.6, a: 0.56 },
      ]) {
        const arcW = (strand.span + Math.sin(tSec * 4.2 + strand.dir) * 4) * (1 + waterCue * 0.22);
        const peakY = fy - 80 - strand.peak - waterCue * 14;
        ctx.strokeStyle = hexAlpha("#E0F2FE", clamp01(strand.a + waterCue * 0.2));
        ctx.lineWidth = strand.w;
        ctx.beginPath();
        ctx.moveTo(fx, fy - 80);
        ctx.quadraticCurveTo(fx + strand.dir * arcW * 0.58, peakY, fx + strand.dir * arcW, fy - 4);
        ctx.stroke();

        // Continuous animated water droplets gliding along the parabola (C∞ edge fade)
        for (let dp = 0; dp < 2; dp++) {
          const du = (((tSec * 1.15 + dp * 0.5 + (strand.dir > 0 ? 0.25 : 0)) % 1) + 1) % 1;
          const inv = 1 - du;
          const p1x = fx + strand.dir * arcW * 0.58;
          const p2x = fx + strand.dir * arcW;
          const dxPos = inv * inv * fx + 2 * inv * du * p1x + du * du * p2x;
          const dyPos = inv * inv * (fy - 80) + 2 * inv * du * peakY + du * du * (fy - 4);
          const dSin = Math.sin(du * Math.PI);
          ctx.fillStyle = hexAlpha("#F0F9FF", dSin * dSin * 0.85);
          ctx.beginPath();
          ctx.arc(dxPos, dyPos, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      drawActor(cx - 105, hy + 88, 1.04, sujoodCue, 1);
      return true;
    }

    // =========================================================================
    // 8. SERENE LAKE REFLECTION — Reed Banks, Mirror Column, Floating Lanterns
    // =========================================================================
    case "scene_serene_lake_reflection": {
      const waterCue = cueEnvelope(beat.cues, "water_ripple", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Luminous silver-ivory full moon with subtle lunar mare shading over water horizon
      const lx = beat.lightSource.x01 * W - rig.camPanX * 0.14;
      const ly = hy - 255;
      drawBoundedGlow(
        ctx,
        lx,
        ly,
        12,
        195 + lightCue * 60,
        hexAlpha("#E0F2FE", 0.72),
        hexAlpha(pal.celestialGlow, 0.24),
      );
      ctx.save();
      const moonG = ctx.createRadialGradient(lx - 10, ly - 10, 4, lx, ly, 42);
      moonG.addColorStop(0, "#FFFFFF");
      moonG.addColorStop(0.72, "#EBF5FF");
      moonG.addColorStop(1, "#CBD5E1");
      ctx.fillStyle = moonG;
      ctx.beginPath();
      ctx.arc(lx, ly, 42, 0, Math.PI * 2);
      ctx.fill();
      // Subtle lunar mare craters clipped cleanly inside the moon disk
      ctx.clip();
      ctx.fillStyle = "rgba(148, 163, 184, 0.18)";
      ctx.beginPath();
      ctx.ellipse(lx - 12, ly - 6, 13, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx + 11, ly + 10, 11, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx + 4, ly - 15, 8, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layered misty far shoreline hills (2 depth ranges)
      ctx.fillStyle = oklchMix(pal.farHorizon, "#0B192C", 0.35);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      for (let x = 0; x <= W; x += 28) {
        ctx.lineTo(x, hy - 84 - Math.sin(x * 0.0045 + 1.4) * 34 - Math.cos(x * 0.011) * 12);
      }
      ctx.lineTo(W, hy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.farHorizon;
      ctx.beginPath();
      ctx.moveTo(0, hy);
      for (let x = 0; x <= W; x += 28) {
        ctx.lineTo(x, hy - 48 - Math.sin(x * 0.0055 + 0.6) * 24);
      }
      ctx.lineTo(W, hy);
      ctx.closePath();
      ctx.fill();

      // Calm Lake Surface spanning hy .. H
      const lake = ctx.createLinearGradient(0, hy, 0, H);
      lake.addColorStop(0, oklchMix(pal.groundTop, "#0C4A6E", 0.42));
      lake.addColorStop(0.5, pal.groundTop);
      lake.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = lake;
      ctx.fillRect(0, hy, W, H - hy);

      // Soft feathered liquid-light vertical moon reflection shimmer column (replaces rigid grey bars!)
      drawFeatheredLightShaft(ctx, {
        topX: lx,
        topY: hy,
        topHalfW: 36,
        botX: lx,
        botY: hy + 680,
        botHalfW: 118,
        coreHex: "#E0F2FE",
        midHex: "#7DD3FC",
        intensity: 0.42 + lightCue * 0.2,
        layers: 8,
      });

      // Organic tapered elliptical moon-ripple specular highlights across water surface
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let s = 0; s < 18; s++) {
        const f = s / 17;
        const sy = hy + 18 + Math.pow(f, 1.32) * 560;
        const sw = (24 + f * 96) * (0.78 + 0.22 * Math.sin(tSec * (2.1 + (s % 4) * 0.35) + s * 1.3));
        const sh = 1.6 + f * 2.8;
        const sx = lx + Math.sin(tSec * 1.5 + s * 0.85) * (8 + f * 12);
        const alpha = (0.36 - f * 0.26) * (0.78 + 0.22 * Math.sin(tSec * 2.7 + s * 2.1));
        const rg = ctx.createLinearGradient(sx - sw, sy, sx + sw, sy);
        rg.addColorStop(0, "rgba(0,0,0,0)");
        rg.addColorStop(0.5, hexAlpha("#F0F9FF", Math.max(0.03, alpha)));
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sw, sh, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Expanding concentric ripples (constant phase rate + smooth sine onset/decay prevents cue rewind jitter)
      ctx.save();
      for (let r = 0; r < 5; r++) {
        const cyc = (((tSec * 0.48 + r * 0.2) % 1) + 1) % 1;
        const rx = cx + 80 + (r - 2) * 85;
        const ry = hy + 210 + (r % 3) * 65;
        const rad = 25 + cyc * (85 + waterCue * 35);
        const ripSin = Math.sin(cyc * Math.PI);
        const ripFade = ripSin * ripSin * (1 - cyc * 0.35);
        ctx.strokeStyle = hexAlpha(pal.specularHighlight, ripFade * (0.38 + waterCue * 0.35));
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rad, rad * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3 Floating Warm Bowl-Lanterns gently bobbing on foreground water + warm water reflections
      for (const fl of [
        { x: cx + 190, y: hy + 270 },
        { x: cx + 65, y: hy + 345 },
        { x: cx - 220, y: hy + 310 },
      ]) {
        const bob = Math.sin(tSec * 2.1 + fl.x * 0.02) * 4;
        const flk = 0.88 + 0.12 * Math.sin(tSec * 5.1 + fl.x);
        // Warm shimmering lantern reflection pool below bowl
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.translate(fl.x, fl.y + bob + 20);
        ctx.scale(1.6, 0.32);
        drawBoundedGlow(ctx, 0, 0, 2, 34, hexAlpha("#FDE68A", 0.36 * flk), hexAlpha("#F59E0B", 0.14 * flk));
        ctx.restore();
        drawBoundedGlow(ctx, fl.x, fl.y + bob, 2, 62 * flk, hexAlpha("#FDE68A", 0.56 * flk), hexAlpha("#F59E0B", 0.22 * flk));
        ctx.fillStyle = "#451A03";
        ctx.beginPath();
        ctx.ellipse(fl.x, fl.y + bob + 4, 17, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFBEB";
        ctx.beginPath();
        ctx.ellipse(fl.x, fl.y + bob - 4, 5, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Grounded natural lakeside rocky headland extending organically from left bank (ZERO floating trapezoid!)
      const shoreG = ctx.createLinearGradient(0, hy + 66, cx + 15, hy + 195);
      shoreG.addColorStop(0, "#142033");
      shoreG.addColorStop(0.5, "#0B1220");
      shoreG.addColorStop(1, "#050912");
      ctx.fillStyle = shoreG;
      ctx.beginPath();
      ctx.moveTo(0, hy + 68);
      ctx.quadraticCurveTo(cx - 290, hy + 56, cx - 175, hy + 74);
      ctx.quadraticCurveTo(cx - 75, hy + 68, cx - 10, hy + 86);
      ctx.quadraticCurveTo(cx + 22, hy + 106, cx + 2, hy + 136);
      ctx.quadraticCurveTo(cx - 110, hy + 168, cx - 255, hy + 178);
      ctx.quadraticCurveTo(cx - 390, hy + 196, 0, hy + 215);
      ctx.closePath();
      ctx.fill();
      // Soft moonlight wet-rock rim along lakeside edge
      ctx.strokeStyle = hexAlpha("#BAE6FD", 0.34 + lightCue * 0.2);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, hy + 68);
      ctx.quadraticCurveTo(cx - 290, hy + 56, cx - 175, hy + 74);
      ctx.quadraticCurveTo(cx - 75, hy + 68, cx - 10, hy + 86);
      ctx.stroke();

      // Organic swaying shoreline cattail reed clusters & curved grass blades framing left & right banks
      ctx.fillStyle = "#040812";
      ctx.strokeStyle = "#040812";
      ctx.lineCap = "round";
      for (let i = 0; i < 16; i++) {
        const isLeft = i < 8;
        const idx = i % 8;
        const rx = isLeft ? 18 + idx * 28 : W - 18 - idx * 28;
        const sway = Math.sin(tSec * 1.85 + i * 0.9) * 10 + Math.sin(tSec * 3.1 + i) * 2.5;
        const topY = hy + 190 - (idx % 3) * 68 - (idx % 2) * 18;
        ctx.lineWidth = idx % 2 === 0 ? 4.2 : 2.8;
        ctx.beginPath();
        ctx.moveTo(rx, H - 120);
        ctx.quadraticCurveTo(rx + sway * 0.45 + (isLeft ? 12 : -12), (topY + H - 120) * 0.52, rx + sway, topY);
        ctx.stroke();
        if (idx % 2 === 0) {
          ctx.beginPath();
          ctx.ellipse(rx + sway, topY + 24, 6.2, 22, sway * 0.015, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Actor standing on lakeside headland gazing toward moon on right (rim-lit from right!)
      drawActor(cx - 115, hy + 82, 1.04, waterCue, 1);
      return true;
    }

    // =========================================================================
    // 9. MOUNTAIN FAJR SUNRISE — Layered Alpine Ranges, Feathered God-Rays & Summit
    // =========================================================================
    case "scene_mountain_fajr_sunrise": {
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Rising Golden Fajr Sun ascending smoothly from alpine saddle crest with shot progress `p`
      const sunX = W * 0.5 - rig.camPanX * 0.16;
      const sunY = hy - 72 - p * 125 - lightCue * 42;
      const sunR = 58 + lightCue * 16;

      // Broad warm Fajr dawn atmospheric horizon halo behind the mountain range
      drawBoundedGlow(
        ctx,
        sunX,
        sunY,
        16,
        380 + lightCue * 85,
        hexAlpha("#FEF3C7", 0.78),
        hexAlpha(pal.accentPrimary, 0.34),
      );

      // 7 Feathered volumetric Fajr sunbeams fanning across the sky in `screen` blend (ZERO hard triangle edges!)
      const beamStrength = 0.52 + p * 0.24 + lightCue * 0.28;
      for (let b = -3; b <= 3; b++) {
        const fanAngle = b * 0.28 + Math.sin(tSec * 0.45 + b) * 0.025;
        const rayLen = 640 + (3 - Math.abs(b)) * 75;
        const bx = sunX + Math.sin(fanAngle) * rayLen;
        const by = sunY - Math.cos(fanAngle) * rayLen * 0.72;
        drawFeatheredLightShaft(ctx, {
          topX: sunX,
          topY: sunY,
          topHalfW: 16,
          botX: bx,
          botY: by,
          botHalfW: 85 + Math.abs(b) * 14,
          coreHex: "#FFF5CC",
          midHex: pal.accentWarm,
          intensity: beamStrength * (1 - Math.abs(b) * 0.15),
          layers: 5,
        });
      }

      // Glowing solar disk
      ctx.save();
      const sunDiskG = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR);
      sunDiskG.addColorStop(0, "#FFFFFF");
      sunDiskG.addColorStop(0.65, "#FEF9C3");
      sunDiskG.addColorStop(1, "#FDE68A");
      ctx.fillStyle = sunDiskG;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer A: Distant misty indigo-amber alpine saddle range (bridges the valley seamlessly -> ZERO rectangular gap!)
      ctx.save();
      const farRangeG = ctx.createLinearGradient(0, hy - 250, 0, hy + 20);
      farRangeG.addColorStop(0, oklchMix(pal.farHorizon, "#58355E", 0.35));
      farRangeG.addColorStop(0.65, oklchMix(pal.farHorizon, "#261B38", 0.55));
      farRangeG.addColorStop(1, "#141024");
      ctx.fillStyle = farRangeG;
      ctx.beginPath();
      ctx.moveTo(0, hy + 20);
      ctx.lineTo(0, hy - 185);
      ctx.lineTo(145, hy - 230);
      ctx.lineTo(295, hy - 155);
      ctx.lineTo(435, hy - 115);
      ctx.lineTo(540, hy - 86);
      ctx.lineTo(655, hy - 122);
      ctx.lineTo(790, hy - 188);
      ctx.lineTo(940, hy - 245);
      ctx.lineTo(W, hy - 175);
      ctx.lineTo(W, hy + 20);
      ctx.closePath();
      ctx.fill();

      // Layer B: Overlapping Left & Right Sculpted Alpine Massifs with sunlit golden ridges vs deep shadow facets!
      const drawSculptedMountain = (
        outerPts: number[][],
        sunFacetPts: number[][],
        darkCol: string,
        midCol: string,
        rimPts: number[][],
      ) => {
        const mg = ctx.createLinearGradient(0, hy - 410, 0, hy + 24);
        mg.addColorStop(0, midCol);
        mg.addColorStop(0.55, darkCol);
        mg.addColorStop(1, "#0B0D18");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.moveTo(outerPts[0][0], outerPts[0][1]);
        for (let k = 1; k < outerPts.length; k++) ctx.lineTo(outerPts[k][0], outerPts[k][1]);
        ctx.closePath();
        ctx.fill();

        // Sun-facing golden-lit alpine slope facet catching the Fajr sunrise
        const fg = ctx.createLinearGradient(sunX, sunY, sunFacetPts[0][0], hy + 10);
        fg.addColorStop(0, hexAlpha("#FDE68A", 0.34 + lightCue * 0.16));
        fg.addColorStop(0.55, hexAlpha(pal.accentWarm, 0.14 + lightCue * 0.08));
        fg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(sunFacetPts[0][0], sunFacetPts[0][1]);
        for (let k = 1; k < sunFacetPts.length; k++) ctx.lineTo(sunFacetPts[k][0], sunFacetPts[k][1]);
        ctx.closePath();
        ctx.fill();

        // Crisp glowing dawn ridge rim highlight
        ctx.strokeStyle = hexAlpha("#FEF3C7", 0.56 + lightCue * 0.25);
        ctx.lineWidth = 2.6;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(rimPts[0][0], rimPts[0][1]);
        for (let k = 1; k < rimPts.length; k++) ctx.lineTo(rimPts[k][0], rimPts[k][1]);
        ctx.stroke();
      };

      // Left Alpine Massif (extends cleanly past center-left to overlap with right massif smoothly)
      drawSculptedMountain(
        [[0, hy + 24], [0, hy - 320], [115, hy - 352], [235, hy - 418], [348, hy - 268], [452, hy - 148], [620, hy + 24]],
        [
          [235, hy - 418],
          [348, hy - 268],
          [452, hy - 148],
          [620, hy + 24],
          [425, hy + 24],
          [392, hy - 78],
          [332, hy - 146],
          [314, hy - 228],
          [268, hy - 318],
        ],
        oklchMix(pal.midPlane, "#17142B", 0.55),
        oklchMix(pal.farHorizon, "#3B2852", 0.45),
        [[235, hy - 418], [348, hy - 268], [452, hy - 148], [585, hy - 10]],
      );

      // Right Alpine Massif (overlaps left massif cleanly -> organic V-valley saddle!)
      drawSculptedMountain(
        [[465, hy + 24], [618, hy - 138], [735, hy - 262], [855, hy - 396], [975, hy - 332], [W, hy - 295], [W, hy + 24]],
        [
          [855, hy - 396],
          [735, hy - 262],
          [618, hy - 138],
          [465, hy + 24],
          [650, hy + 24],
          [688, hy - 84],
          [748, hy - 152],
          [768, hy - 234],
          [818, hy - 312],
        ],
        oklchMix(pal.midPlane, "#121326", 0.62),
        oklchMix(pal.midPlane, "#32244A", 0.42),
        [[855, hy - 396], [735, hy - 262], [618, hy - 138], [495, hy - 8]],
      );

      // Soft golden valley mist nestling at the base of the alpine saddle
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(
        ctx,
        sunX,
        hy - 10,
        24,
        265,
        hexAlpha("#FDE68A", 0.24 + lightCue * 0.14),
        hexAlpha(pal.accentPrimary, 0.1),
      );
      ctx.restore();

      // Sculpted Craggy Basalt Foreground Summit Plateau filling lower third
      const rock = ctx.createLinearGradient(0, hy - 24, 0, H);
      rock.addColorStop(0, oklchMix(pal.nearArchitecture, "#1B1E30", 0.35));
      rock.addColorStop(0.28, pal.groundTop);
      rock.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = rock;
      ctx.beginPath();
      ctx.moveTo(0, hy - 16);
      ctx.lineTo(145, hy + 4);
      ctx.lineTo(295, hy + 24);
      ctx.lineTo(440, hy + 16);
      ctx.lineTo(595, hy + 26);
      ctx.lineTo(765, hy + 12);
      ctx.lineTo(920, hy - 6);
      ctx.lineTo(W, hy - 22);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Subtle sunlit dawn rim-glow skimming the summit crag silhouette
      const rimGrad = ctx.createLinearGradient(0, hy, W, hy);
      rimGrad.addColorStop(0, hexAlpha(pal.accentWarm, 0.22));
      rimGrad.addColorStop(0.5, hexAlpha("#FEF3C7", 0.72 + lightCue * 0.22));
      rimGrad.addColorStop(1, hexAlpha(pal.accentWarm, 0.22));
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(0, hy - 16);
      ctx.lineTo(145, hy + 4);
      ctx.lineTo(295, hy + 24);
      ctx.lineTo(440, hy + 16);
      ctx.lineTo(595, hy + 26);
      ctx.lineTo(765, hy + 12);
      ctx.lineTo(920, hy - 6);
      ctx.lineTo(W, hy - 22);
      ctx.stroke();
      ctx.restore();

      // Actor standing on rocky summit facing rising Fajr sun
      drawActor(cx - 25, hy + 72, 1.05, lightCue, 1);
      return true;
    }

    // =========================================================================
    // 10. DESERT DUNES FOOTSTEPS — Sculpted Dunes, Swaying Palms, Trail & Sand Wind
    // =========================================================================
    case "scene_desert_dunes_footsteps": {
      const windCue = cueEnvelope(beat.cues, "wind_gust", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Low warm amber desert sun with atmospheric horizon scatter
      const sx = cx + 220;
      const sy = hy - 125;
      drawBoundedGlow(
        ctx,
        sx,
        sy,
        14,
        240 + lightCue * 55,
        hexAlpha("#FEF3C7", 0.76),
        hexAlpha("#F59E0B", 0.3),
      );
      ctx.save();
      const sunG = ctx.createRadialGradient(sx, sy, 4, sx, sy, 48);
      sunG.addColorStop(0, "#FFFDF2");
      sunG.addColorStop(0.7, "#FEF3C7");
      sunG.addColorStop(1, "#FCD34D");
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(sx, sy, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Far ridge + Graceful Wind-Swaying Silhouette Oasis Date Palms (strictly ZERO camels/animals!)
      // Extend ridge polygon cleanly down to `hy + 120` behind sculpted mid-dune so no horizontal bottom seam ever peeks through!
      ctx.fillStyle = oklchMix(pal.farHorizon, "#78350F", 0.45);
      ctx.beginPath();
      ctx.moveTo(0, hy + 120);
      ctx.lineTo(0, hy);
      ctx.quadraticCurveTo(W * 0.35, hy - 95, W * 0.65, hy - 38);
      ctx.quadraticCurveTo(W * 0.85, hy - 78, W, hy - 24);
      ctx.lineTo(W, hy + 120);
      ctx.closePath();
      ctx.fill();

      // Soft warm sunlit desert horizon mist separating far oasis ridge from sculpted mid-dune
      const desertHaze = ctx.createLinearGradient(0, hy - 75, 0, hy + 55);
      desertHaze.addColorStop(0, "rgba(254, 215, 138, 0)");
      desertHaze.addColorStop(0.52, "rgba(251, 191, 96, 0.16)");
      desertHaze.addColorStop(1, "rgba(217, 119, 36, 0)");
      ctx.fillStyle = desertHaze;
      ctx.fillRect(0, hy - 75, W, 130);

      // Graceful curved swaying date palms on far right oasis ridge (replaces stiff umbrella T-posts!)
      drawCurvedDatePalm(ctx, 838 - rig.camPanX * 0.25, hy - 44, 128, -14, tSec, windCue, 1.1);
      drawCurvedDatePalm(ctx, 902 - rig.camPanX * 0.25, hy - 38, 108, 18, tSec, windCue, 2.7);
      drawCurvedDatePalm(ctx, 962 - rig.camPanX * 0.25, hy - 30, 86, 12, tSec, windCue, 4.3);

      // Sweeping Sculpted Mid Dune with soft golden sunlit crest gradient
      const d1 = ctx.createLinearGradient(0, hy - 55, 0, hy + 240);
      d1.addColorStop(0, "#E0891E");
      d1.addColorStop(0.45, "#B45309");
      d1.addColorStop(1, "#5C2608");
      ctx.fillStyle = d1;
      ctx.beginPath();
      ctx.moveTo(0, hy + 22);
      ctx.quadraticCurveTo(340, hy - 72, 680, hy + 18);
      ctx.quadraticCurveTo(890, hy + 68, W, hy - 12);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Foreground shaded dune slope filling lower frame cleanly
      const d2 = ctx.createLinearGradient(0, hy + 62, 0, H);
      d2.addColorStop(0, "#B45309");
      d2.addColorStop(0.24, "#7C320A");
      d2.addColorStop(0.58, "#3B1503");
      d2.addColorStop(1, "#160701");
      ctx.fillStyle = d2;
      ctx.beginPath();
      ctx.moveTo(0, hy + 125);
      ctx.quadraticCurveTo(420, hy + 38, W, hy + 165);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Soft warm sunlit sand-crest sheen (replaces harsh razor yellow stroke!)
      ctx.save();
      const crestG = ctx.createLinearGradient(0, hy + 80, W, hy + 140);
      crestG.addColorStop(0, "rgba(253, 230, 138, 0.14)");
      crestG.addColorStop(0.55, "rgba(253, 230, 138, 0.44)");
      crestG.addColorStop(1, "rgba(253, 230, 138, 0.18)");
      ctx.strokeStyle = crestG;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, hy + 125);
      ctx.quadraticCurveTo(420, hy + 38, W, hy + 165);
      ctx.stroke();

      // Subtle wind-sculpted desert sand ripple contours across foreground dune slope
      ctx.strokeStyle = "rgba(251, 191, 36, 0.11)";
      ctx.lineWidth = 1.6;
      for (let sr = 0; sr < 5; sr++) {
        const yOff = hy + 180 + sr * 56;
        ctx.beginPath();
        ctx.moveTo(40 + sr * 35, yOff);
        ctx.quadraticCurveTo(W * 0.48, yOff - 26 + sr * 4, W - 40, yOff + 18);
        ctx.stroke();
      }

      // Trailing Imprinted Footsteps aligned cleanly behind walking traveler along Foreground Dune Crest!
      const actorWorldX = cx + 25;
      const stepsFloat = 4 + p * 7;
      const maxSteps = Math.ceil(stepsFloat);
      for (let st = 0; st < maxSteps; st++) {
        const fx = actorWorldX - 42 - st * 42;
        if (fx < 55) break;
        // Exact quadratic curve Y matching the foreground dune crest
        const uCrest = clamp01(fx / W);
        const invC = 1 - uCrest;
        const crestY = invC * invC * (hy + 125) + 2 * invC * uCrest * (hy + 38) + uCrest * uCrest * (hy + 165);
        const fy = crestY + 14 + (st % 2 === 0 ? -5 : 7);
        const edgeFade = clamp01((fx - 55) / 40);
        const emerge = clamp01(stepsFloat - st);
        const smoothEmerge = smoothstep(emerge);
        const fade = clamp01(1 - st / 11) * smoothEmerge * edgeFade;
        ctx.fillStyle = hexAlpha("#290F03", 0.56 * fade);
        ctx.beginPath();
        ctx.ellipse(fx, fy, 13 * (0.75 + 0.25 * smoothEmerge), 5.2, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wind-blown golden sand-drift ribbons skimming dune crests (constant phase velocity + C∞ sin² edge fade)
      const ribbonSpan = W + 240;
      for (let w = 0; w < 14; w++) {
        const u = (((w * 193 + tSec * 155) % ribbonSpan) + ribbonSpan) % ribbonSpan / ribbonSpan;
        const wx = u * ribbonSpan - 120;
        const wy = hy + 45 + (w % 5) * 78 + Math.sin(tSec * 2.5 + w) * 12;
        const edgeSin = Math.sin(u * Math.PI);
        const edgeAlpha = edgeSin * edgeSin;
        const ribbonLen = 96 + windCue * 38;
        ctx.strokeStyle = hexAlpha(
          "#FEF3C7",
          (0.24 + windCue * 0.34) * (0.6 + (w % 3) * 0.2) * edgeAlpha,
        );
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + ribbonLen * 0.5, wy - 9, wx + ribbonLen, wy + 2);
        ctx.stroke();
      }
      ctx.restore();

      // Actor walking across desert crest toward warm desert sun on right (rim-lit from right, zero mirror reflection on sand!)
      drawActor(actorWorldX, hy + 86, 1.04, windCue + lightCue, 1);
      return true;
    }

    default:
      return false;
  }
}
