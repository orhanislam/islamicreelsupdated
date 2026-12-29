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
 * Draws a true analytical crescent moon using two intersecting circular arcs.
 * Unlike painting a sky-colored cutout circle on top, this never punches a dark sticker
 * patch out of the moon's radial glow or sky gradient!
 */
function drawTrueCrescentMoon(
  ctx: any,
  cx: number,
  cy: number,
  outerR: number,
  tiltRad: number,
  fillStyle: string,
) {
  const d = outerR * 0.44;
  const innerR = outerR * 0.86;
  // Circle intersection along local +X axis: x = (R^2 - r^2 + d^2) / (2d)
  const ix = (outerR * outerR - innerR * innerR + d * d) / (2 * d);
  const iy = Math.sqrt(Math.max(1e-4, outerR * outerR - ix * ix));
  const outerStart = Math.atan2(iy, ix);
  const outerEnd = -outerStart;
  const innerStart = Math.atan2(-iy, ix - d);
  const innerEnd = Math.atan2(iy, ix - d);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, outerStart, outerEnd, false);
  ctx.arc(d, 0, innerR, innerStart, innerEnd, true);
  ctx.closePath();
  ctx.fill();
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
  drawActor: (overrideX?: number, overrideY?: number, scaleMul?: number, cuePulse?: number) => void;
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
      bg.addColorStop(0.55, "#111622");
      bg.addColorStop(1, "#07080C");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Receding perspective corridor ribs & pointed Islamic arches
      const archCount = 5;
      for (let a = archCount; a >= 0; a--) {
        const depth = a / archCount; // 0 = nearest (largest), 1 = deepest
        const archW = 1120 - depth * 780;
        const archH = 1160 - depth * 720;
        const archBotY = hy + 28 - depth * 120;
        const x0 = vpX - archW * 0.5;
        const x1 = vpX + archW * 0.5;
        const topY = archBotY - archH;

        ctx.save();
        ctx.fillStyle = oklchMix("#171411", "#07090F", 0.25 + depth * 0.68);
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.42 - depth * 0.26);
        ctx.lineWidth = Math.max(1.5, 4 - depth * 2);

        // Outer wall frame cut by pointed arch opening
        ctx.beginPath();
        ctx.rect(0, 0, W, archBotY);
        ctx.moveTo(x0, archBotY);
        ctx.lineTo(x0, topY + archH * 0.42);
        ctx.quadraticCurveTo(x0, topY + archH * 0.1, vpX, topY);
        ctx.quadraticCurveTo(x1, topY + archH * 0.1, x1, topY + archH * 0.42);
        ctx.lineTo(x1, archBotY);
        ctx.closePath();
        ctx.fill("evenodd");

        // Arch rib highlight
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
          for (const sx of [x0 + 26, x1 - 26]) {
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

      // Far end warm sanctuary doorway glow
      drawBoundedGlow(
        ctx,
        vpX,
        vpY + 45,
        10,
        210 + lantCue * 65,
        hexAlpha(pal.accentWarm, 0.48 + lantCue * 0.28),
        hexAlpha(pal.accentPrimary, 0.18),
      );

      // Perspective tiled stone corridor floor down to H
      const flGrad = ctx.createLinearGradient(0, hy - 8, 0, H);
      flGrad.addColorStop(0, "#191715");
      flGrad.addColorStop(0.28, "#161412");
      flGrad.addColorStop(0.62, "#0D0C0B");
      flGrad.addColorStop(1, "#050608");
      ctx.fillStyle = flGrad;
      ctx.fillRect(0, hy - 8, W, H - hy + 8);

      // Soft horizon corridor mist blending far archway into stone floor (eliminates harsh horizontal seam!)
      const seamMist = ctx.createLinearGradient(0, hy - 54, 0, hy + 72);
      seamMist.addColorStop(0, "rgba(0,0,0,0)");
      seamMist.addColorStop(0.45, hexAlpha(pal.accentWarm, 0.10 + lantCue * 0.06));
      seamMist.addColorStop(0.65, "rgba(18, 22, 34, 0.22)");
      seamMist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = seamMist;
      ctx.fillRect(0, hy - 54, W, 126);

      // Distance-faded perspective floor lines (richer near center, vanishing smoothly into darkness)
      ctx.save();
      const lineFade = ctx.createLinearGradient(0, hy - 8, 0, H);
      lineFade.addColorStop(0, hexAlpha(pal.accentPrimary, 0.06));
      lineFade.addColorStop(0.24, hexAlpha(pal.accentPrimary, 0.22));
      lineFade.addColorStop(0.68, hexAlpha(pal.accentPrimary, 0.12));
      lineFade.addColorStop(1, hexAlpha(pal.accentPrimary, 0.03));
      ctx.strokeStyle = lineFade;
      ctx.lineWidth = 1.5;
      for (let g = -4; g <= 4; g++) {
        ctx.beginPath();
        ctx.moveTo(vpX + g * 45, hy - 8);
        ctx.lineTo(vpX + g * 240, H);
        ctx.stroke();
      }
      for (let r = 0; r < 8; r++) {
        const u = Math.pow(r / 7, 1.75);
        const ry = hy - 4 + u * (H - hy + 20);
        const rowAlpha = 0.05 + 0.17 * Math.sin(clamp01(u) * Math.PI);
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, rowAlpha);
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(W, ry);
        ctx.stroke();
      }
      ctx.restore();

      // Actor walking with glowing handheld fanous lantern
      drawActor(cx, hy + 78, 1.08, lantCue);
      return true;
    }

    // =========================================================================
    // 2. COMPASS CROSSROADS PATH — Forking Road, Zero-Text Arrows & Brass Compass
    // =========================================================================
    case "scene_compass_crossroads_path": {
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      const windCue = cueEnvelope(beat.cues, "wind_gust", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Distant dusk hills
      ctx.fillStyle = pal.farHorizon;
      ctx.beginPath();
      ctx.moveTo(0, hy + 10);
      for (let x = 0; x <= W; x += 24) {
        ctx.lineTo(x, hy - 95 - Math.sin(x * 0.006 + 1.1) * 42);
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

      // Forking perspective roads: left dim slate branch, right radiant golden Sirat branch (strictly non-intersecting!)
      const forkX = cx;
      const forkY = hy + 96;
      // Main approaching road from bottom with soft atmospheric fade
      const mainRoadG = ctx.createLinearGradient(0, forkY, 0, H);
      mainRoadG.addColorStop(0, "#2C2620");
      mainRoadG.addColorStop(0.55, "#1E1915");
      mainRoadG.addColorStop(1, "#0D0B09");
      ctx.fillStyle = mainRoadG;
      ctx.beginPath();
      ctx.moveTo(forkX - 185, H);
      ctx.quadraticCurveTo(forkX - 74, forkY + 185, forkX - 42, forkY);
      ctx.lineTo(forkX + 42, forkY);
      ctx.quadraticCurveTo(forkX + 74, forkY + 185, forkX + 185, H);
      ctx.closePath();
      ctx.fill();

      // Left dim slate path (monotonically tapering toward left horizon, zero self-intersection)
      const leftRoadG = ctx.createLinearGradient(forkX, forkY, 75, hy);
      leftRoadG.addColorStop(0, "#212835");
      leftRoadG.addColorStop(1, "#121824");
      ctx.fillStyle = leftRoadG;
      ctx.beginPath();
      ctx.moveTo(forkX - 42, forkY);
      ctx.quadraticCurveTo(forkX - 180, hy + 46, 56, hy);
      ctx.lineTo(106, hy);
      ctx.quadraticCurveTo(forkX - 135, hy + 26, forkX - 6, forkY - 6);
      ctx.closePath();
      ctx.fill();

      // Right illuminated Sirat/Right Path (monotonically tapering toward bright right horizon, ZERO bowtie twist!)
      const rightRoadG = ctx.createLinearGradient(forkX, forkY, W - 75, hy);
      rightRoadG.addColorStop(0, hexAlpha(pal.accentPrimary, 0.72));
      rightRoadG.addColorStop(0.52, hexAlpha(pal.accentWarm, 0.84));
      rightRoadG.addColorStop(1, hexAlpha(pal.celestialCore, 0.96));
      ctx.save();
      ctx.globalAlpha = 0.78 + lightCue * 0.22;
      ctx.fillStyle = rightRoadG;
      ctx.beginPath();
      ctx.moveTo(forkX + 6, forkY - 6);
      ctx.quadraticCurveTo(forkX + 145, hy + 24, W - 110, hy);
      ctx.lineTo(W - 52, hy);
      ctx.quadraticCurveTo(forkX + 195, hy + 48, forkX + 42, forkY);
      ctx.closePath();
      ctx.fill();

      // Warm golden light bloom radiating from the right horizon destination
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(
        ctx,
        W - 95,
        hy - 12,
        12,
        240 + lightCue * 75,
        hexAlpha("#FFF3C4", 0.44 + lightCue * 0.22),
        hexAlpha(pal.accentPrimary, 0.16),
      );
      ctx.restore();

      // Wooden Crossroads Post with 2 directional ARROWS ONLY (STRICTLY ZERO TEXT!)
      const postX = cx + 198;
      const postY = hy + 24;
      ctx.save();
      // Ground shadow beneath signpost
      ctx.fillStyle = "rgba(4, 6, 12, 0.52)";
      ctx.beginPath();
      ctx.ellipse(postX - 12, postY + 6, 36, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      const postG = ctx.createLinearGradient(postX - 9, 0, postX + 9, 0);
      postG.addColorStop(0, "#1E120B");
      postG.addColorStop(0.65, "#382214");
      postG.addColorStop(1, "#5A3820");
      ctx.fillStyle = postG;
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.55);
      ctx.lineWidth = 1.8;
      ctx.fillRect(postX - 9, postY - 220, 18, 224);
      ctx.strokeRect(postX - 9, postY - 220, 18, 224);

      // Arrow board pointing right (warm golden lit edge toward illuminated Sirat path)
      const rightBoardG = ctx.createLinearGradient(postX - 24, 0, postX + 114, 0);
      rightBoardG.addColorStop(0, "#382214");
      rightBoardG.addColorStop(0.7, "#59381E");
      rightBoardG.addColorStop(1, "#7A5028");
      ctx.fillStyle = rightBoardG;
      ctx.strokeStyle = hexAlpha("#FDE68A", 0.72);
      ctx.beginPath();
      ctx.moveTo(postX - 24, postY - 196);
      ctx.lineTo(postX + 86, postY - 196);
      ctx.lineTo(postX + 114, postY - 178);
      ctx.lineTo(postX + 86, postY - 160);
      ctx.lineTo(postX - 24, postY - 160);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Arrow board pointing left (cooler dim slate edge)
      ctx.fillStyle = "#221916";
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

      // Actor standing/turning at crossroads fork
      drawActor(cx - 48, hy + 68, 1.02, lightCue + windCue * 0.4);

      // Ornate Spinning Brushed-Gold Brass Compass Rose positioned cleanly in midground right-of-fork (strictly clear of y=1340..1520 subtitles even at 1.44x zoom!)
      const compX = cx + 168;
      const compY = hy + 108;
      const compR = 54;
      drawBoundedGlow(ctx, compX, compY, 8, compR * 1.75, hexAlpha(pal.accentPrimary, 0.30 + lightCue * 0.25));
      ctx.save();
      ctx.translate(compX, compY);
      ctx.scale(1, 0.68); // refined 2.5D perspective tilt

      // Soft contact shadow under compass
      ctx.fillStyle = "rgba(3, 5, 10, 0.56)";
      ctx.beginPath();
      ctx.arc(0, 12, compR + 8, 0, Math.PI * 2);
      ctx.fill();

      // Brushed-gold outer metallic housing bezel
      const bezelG = ctx.createLinearGradient(-compR, -compR, compR, compR);
      bezelG.addColorStop(0, "#FFF3C4");
      bezelG.addColorStop(0.32, "#E5B454");
      bezelG.addColorStop(0.68, "#8A5D18");
      bezelG.addColorStop(1, "#F5D27B");
      ctx.fillStyle = "#111622";
      ctx.strokeStyle = bezelG;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.arc(0, 0, compR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle engraved 8-point geometric compass rose inlay
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.34);
      ctx.lineWidth = 1.5;
      for (let sp = 0; sp < 8; sp++) {
        const ang = (sp / 8) * Math.PI * 2;
        const innerL = sp % 2 === 0 ? compR * 0.68 : compR * 0.48;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * innerL, Math.sin(ang) * innerL);
        ctx.stroke();
      }

      // Compass inner bezel ticks
      ctx.strokeStyle = hexAlpha(pal.celestialCore, 0.62);
      ctx.lineWidth = 2;
      for (let t = 0; t < 16; t++) {
        const ang = (t / 16) * Math.PI * 2;
        const innerR = t % 4 === 0 ? compR - 15 : compR - 10;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * innerR, Math.sin(ang) * innerR);
        ctx.lineTo(Math.cos(ang) * (compR - 4), Math.sin(ang) * (compR - 4));
        ctx.stroke();
      }

      // Spinning metallic needle damping cleanly toward the radiant right Sirat path (+0.85 rad NE-East)
      const spinAngle = 0.78 + Math.sin((1 - p) * Math.PI * 3.5) * Math.exp(-p * 3.2) * 2.2;
      ctx.rotate(spinAngle);
      const northG = ctx.createLinearGradient(0, -compR + 14, 0, 0);
      northG.addColorStop(0, "#FFFBEB");
      northG.addColorStop(0.55, "#FDE68A");
      northG.addColorStop(1, "#D97706");
      ctx.fillStyle = northG;
      ctx.beginPath();
      ctx.moveTo(0, -compR + 14);
      ctx.lineTo(11, 0);
      ctx.lineTo(-11, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(0, compR - 14);
      ctx.lineTo(9.5, 0);
      ctx.lineTo(-9.5, 0);
      ctx.closePath();
      ctx.fill();

      // Center brass pivot jewel + glass specular arc
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(-spinAngle);
      const glassG = ctx.createLinearGradient(-compR * 0.6, -compR * 0.7, compR * 0.3, compR * 0.2);
      glassG.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      glassG.addColorStop(0.55, "rgba(255, 255, 255, 0.04)");
      glassG.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glassG;
      ctx.beginPath();
      ctx.arc(0, 0, compR - 4, 0, Math.PI * 2);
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
      wallGrad.addColorStop(0, oklchMix(pal.midPlane, "#0B1220", 0.62));
      wallGrad.addColorStop(1, "#060911");
      ctx.fillStyle = wallGrad;
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.36);
      ctx.lineWidth = 2.5;

      // Main curtain wall + crenelations + dressed-stone ashlar courses
      ctx.fillRect(fortLeft + towerW * 0.7, wallTopY, fortW - towerW * 1.4, fortBaseY - wallTopY);
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.16);
      ctx.lineWidth = 2;
      for (let ry = wallTopY + 34; ry < fortBaseY - 12; ry += 38) {
        ctx.beginPath();
        ctx.moveTo(fortLeft + towerW * 0.72, ry);
        ctx.lineTo(fortLeft + fortW - towerW * 0.72, ry);
        ctx.stroke();
      }
      ctx.fillStyle = wallGrad;
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.36);
      ctx.lineWidth = 2.5;
      for (let b = 0; b < 9; b++) {
        ctx.fillRect(fortLeft + towerW * 0.8 + b * 62, wallTopY - 26, 36, 28);
      }

      // Twin watchtowers with glowing torch slits & amber battlements
      for (const tx of [fortLeft, fortLeft + fortW - towerW]) {
        ctx.fillStyle = wallGrad;
        ctx.fillRect(tx, towerTopY, towerW, fortBaseY - towerTopY);
        ctx.strokeRect(tx, towerTopY, towerW, fortBaseY - towerTopY);
        for (let m = 0; m < 3; m++) {
          ctx.fillRect(tx + 8 + m * 52, towerTopY - 28, 32, 30);
        }
        // Glowing embrasure slits with warm flickering watchtower torchlight
        const slitX = tx + towerW * 0.5;
        const torchFlicker = 0.88 + 0.12 * Math.sin(tSec * 6.4 + tx * 0.03);
        drawBoundedGlow(
          ctx,
          slitX,
          towerTopY + 98,
          6,
          82 * torchFlicker,
          hexAlpha("#FDE68A", 0.58 * torchFlicker),
          hexAlpha("#F59E0B", 0.24 * torchFlicker),
        );
        ctx.fillStyle = hexAlpha(pal.accentWarm, 0.9);
        ctx.fillRect(slitX - 4, towerTopY + 75, 8, 44);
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

      // Grand Heavy Arched Citadel Gate at Center
      const gateW = 196;
      const gateH = 215;
      ctx.fillStyle = "#18100C";
      ctx.strokeStyle = pal.accentPrimary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - gateW * 0.5, fortBaseY);
      ctx.lineTo(cx - gateW * 0.5, fortBaseY - gateH * 0.65);
      ctx.quadraticCurveTo(cx - gateW * 0.5, fortBaseY - gateH, cx, fortBaseY - gateH);
      ctx.quadraticCurveTo(cx + gateW * 0.5, fortBaseY - gateH, cx + gateW * 0.5, fortBaseY - gateH * 0.65);
      ctx.lineTo(cx + gateW * 0.5, fortBaseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iron gate studs & vertical portcullis ribs
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.35);
      ctx.lineWidth = 2;
      for (let gx = -3; gx <= 3; gx++) {
        ctx.beginPath();
        ctx.moveTo(cx + gx * 24, fortBaseY - gateH + Math.abs(gx) * 12);
        ctx.lineTo(cx + gx * 24, fortBaseY);
        ctx.stroke();
      }

      // Luminous Rub-el-Hizb Shield Emblem mounted above the gate!
      const embY = fortBaseY - gateH - 58;
      const embGlowR = 88 + (shieldCue + lightCue) * 55;
      drawBoundedGlow(ctx, cx, embY, 8, embGlowR, hexAlpha(pal.celestialCore, 0.6 + shieldCue * 0.35), hexAlpha(pal.accentPrimary, 0.25));
      ctx.save();
      ctx.translate(cx, embY);
      ctx.strokeStyle = pal.celestialCore;
      ctx.fillStyle = "#1E293B";
      ctx.lineWidth = 3.5;
      ctx.fillRect(-26, -26, 52, 52);
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-26, -26, 52, 52);
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.restore();
      ctx.restore();

      // Cobbled Forecourt Plaza down to bottom of frame
      const court = ctx.createLinearGradient(0, hy, 0, H);
      court.addColorStop(0, pal.groundTop);
      court.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = court;
      ctx.fillRect(0, hy, W, H - hy);

      // Perspective paving seams & twin gate torchlight reflections
      ctx.save();
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.16);
      ctx.lineWidth = 1.6;
      for (let k = -5; k <= 5; k++) {
        ctx.beginPath();
        ctx.moveTo(cx + k * 75, hy);
        ctx.lineTo(cx + k * 210, H);
        ctx.stroke();
      }
      for (const tx of [cx - 135, cx + 135]) {
        drawBoundedGlow(ctx, tx, hy + 80, 8, 120, hexAlpha(pal.accentWarm, 0.28 + lightCue * 0.2));
      }
      ctx.restore();

      // Guardian actor standing steadfast before the gate
      drawActor(cx - 125, hy + 78, 1.05, shieldCue);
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
        drawBoundedGlow(ctx, nb.x, nb.y, 18, nb.r, hexAlpha(nb.col, 0.26 + starCue * 0.14));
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

      // 3 Tilted Golden Geometric Orbital Rings + Revolving Celestial Spheres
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
        ctx.strokeStyle = hexAlpha(rg.rCol, 0.42 + starCue * 0.25);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        const ang = tSec * rg.spd + r * 2.1;
        const px = Math.cos(ang) * rg.rx;
        const py = Math.sin(ang) * rg.ry;
        drawBoundedGlow(ctx, px, py, 2, 26, hexAlpha(rg.rCol, 0.72));
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Radiant Central Cosmic Core
      drawBoundedGlow(ctx, orbCx, orbCy, 8, 92 + lightCue * 45, hexAlpha("#FFFBEB", 0.9), hexAlpha(pal.accentPrimary, 0.42));
      ctx.restore();

      // Reflective Obsidian Observatory Plinth spanning lower frame
      const plinth = ctx.createLinearGradient(0, hy, 0, H);
      plinth.addColorStop(0, "#0E172A");
      plinth.addColorStop(0.5, "#060B18");
      plinth.addColorStop(1, "#02040A");
      ctx.fillStyle = plinth;
      ctx.fillRect(0, hy, W, H - hy);

      // Subtle concentric marble observatory inlays on lower deck
      ctx.save();
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.32);
      ctx.lineWidth = 2;
      for (const rr of [140, 250, 380]) {
        ctx.beginPath();
        ctx.ellipse(cx, hy + 135, rr * 1.35, rr * 0.28, 0, 0, Math.PI * 2);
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

      // Wood dado paneling along bottom of wall
      ctx.fillStyle = "#180F0A";
      ctx.fillRect(0, hy - 140, W, 150);
      ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.22);
      ctx.fillRect(0, hy - 142, W, 4);

      // Left Arched Night Window revealing tranquil Moon & Stars
      const wx = 225 - rig.camPanX * 0.25;
      const wyBot = hy - 165;
      const ww = 195;
      const wh = 310;
      ctx.save();
      ctx.fillStyle = "#0B1633";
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
      ctx.stroke();

      // Window twinkling stars, true analytical crescent moon (ZERO dark cutout circle!), & wooden mullions
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wx - ww * 0.5 + 4, wyBot - 4);
      ctx.lineTo(wx - ww * 0.5 + 4, wyBot - wh * 0.6);
      ctx.quadraticCurveTo(wx - ww * 0.5 + 4, wyBot - wh + 4, wx, wyBot - wh + 4);
      ctx.quadraticCurveTo(wx + ww * 0.5 - 4, wyBot - wh + 4, wx + ww * 0.5 - 4, wyBot - wh * 0.6);
      ctx.lineTo(wx + ww * 0.5 - 4, wyBot - 4);
      ctx.closePath();
      ctx.clip();
      for (let ws = 0; ws < 10; ws++) {
        const stx = wx - ww * 0.36 + ((ws * 43) % Math.round(ww * 0.72));
        const sty = wyBot - wh + 42 + ((ws * 51) % Math.round(wh * 0.62));
        const sa = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(tSec * (1.4 + (ws % 3) * 0.4) + ws));
        ctx.fillStyle = `rgba(248, 250, 252, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(stx, sty, ws % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      drawBoundedGlow(ctx, wx + 22, wyBot - wh + 86, 4, 58, hexAlpha("#FEF9C3", 0.34), hexAlpha("#93C5FD", 0.12));
      drawTrueCrescentMoon(ctx, wx + 22, wyBot - wh + 86, 22, -0.45, "#FEF9C3");
      ctx.restore();

      ctx.strokeStyle = "#3E2616";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wx, wyBot - wh + 14);
      ctx.lineTo(wx, wyBot);
      ctx.moveTo(wx - ww * 0.5, wyBot - 150);
      ctx.lineTo(wx + ww * 0.5, wyBot - 150);
      ctx.stroke();
      // Subtle moonlit sill catchlight
      ctx.fillStyle = "rgba(186, 230, 253, 0.28)";
      ctx.fillRect(wx - ww * 0.5 - 6, wyBot + 1, ww + 12, 4);
      ctx.restore();

      // Right Stone Arched Hearth Fireplace + Charred Logs, Glowing Embers & Organic Layered Flames!
      const hx = 770 - rig.camPanX * 0.45;
      const hBot = hy + 18;
      ctx.save();
      // Stone chimney breast with warm firelight vertical gradient
      const chimG = ctx.createLinearGradient(hx, hBot - 680, hx, hBot);
      chimG.addColorStop(0, "#1E1614");
      chimG.addColorStop(0.65, "#2F221C");
      chimG.addColorStop(1, "#3B281E");
      ctx.fillStyle = chimG;
      ctx.strokeStyle = "#4E3A30";
      ctx.lineWidth = 3;
      ctx.fillRect(hx - 145, hBot - 680, 290, 680);
      ctx.strokeRect(hx - 145, hBot - 680, 290, 680);
      // Wooden mantelpiece with subtle underside firelight lip
      ctx.fillStyle = "#4A2B18";
      ctx.fillRect(hx - 165, hBot - 245, 330, 24);
      ctx.fillStyle = "rgba(253, 186, 116, 0.25)";
      ctx.fillRect(hx - 162, hBot - 223, 324, 3);
      // Firebox recess
      ctx.fillStyle = "#0D0604";
      ctx.beginPath();
      ctx.moveTo(hx - 92, hBot);
      ctx.lineTo(hx - 92, hBot - 140);
      ctx.quadraticCurveTo(hx, hBot - 215, hx + 92, hBot - 140);
      ctx.lineTo(hx + 92, hBot);
      ctx.closePath();
      ctx.fill();

      // Firelight warm hearth aura spilling across room
      const fPulse = 0.88 + 0.12 * Math.sin(tSec * 6.2) + 0.04 * Math.cos(tSec * 10.4) + flameCue * 0.30 + lightCue * 0.14;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(
        ctx,
        hx,
        hBot - 68,
        12,
        310 * fPulse,
        hexAlpha("#FDBA74", 0.56 * fPulse),
        hexAlpha("#EA580C", 0.26 * fPulse),
      );
      ctx.restore();

      // Glowing ember bed + crossed charred hearth logs
      const embG = ctx.createRadialGradient(hx, hBot - 10, 6, hx, hBot - 10, 74);
      embG.addColorStop(0, "rgba(255, 210, 120, 0.92)");
      embG.addColorStop(0.5, "rgba(234, 88, 12, 0.65)");
      embG.addColorStop(1, "rgba(124, 45, 18, 0)");
      ctx.fillStyle = embG;
      ctx.beginPath();
      ctx.ellipse(hx, hBot - 9, 72, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const log of [
        { x0: hx - 58, y0: hBot - 8, x1: hx + 46, y1: hBot - 26, w: 13 },
        { x0: hx - 44, y0: hBot - 24, x1: hx + 58, y1: hBot - 7, w: 12 },
      ]) {
        ctx.strokeStyle = "#26140C";
        ctx.lineCap = "round";
        ctx.lineWidth = log.w;
        ctx.beginPath();
        ctx.moveTo(log.x0, log.y0);
        ctx.lineTo(log.x1, log.y1);
        ctx.stroke();
        ctx.strokeStyle = "rgba(251, 146, 60, 0.52)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(log.x0 + 6, log.y0 - 3);
        ctx.lineTo(log.x1 - 6, log.y1 - 3);
        ctx.stroke();
      }

      // Organic multi-tongue S-curved glowing hearth flames (`screen` blended, zero clip-art triangles!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const tongues = [
        { ox: -22, w: 28, h: 98 + flameCue * 22, phase: 0.4, c0: "rgba(254, 215, 170, 0.72)", c1: "rgba(234, 88, 12, 0.65)", c2: "rgba(185, 28, 28, 0)" },
        { ox: 22, w: 26, h: 92 + flameCue * 20, phase: 2.1, c0: "rgba(254, 215, 170, 0.70)", c1: "rgba(249, 115, 22, 0.62)", c2: "rgba(185, 28, 28, 0)" },
        { ox: 0, w: 42, h: 128 + flameCue * 28, phase: 1.1, c0: "rgba(255, 251, 220, 0.92)", c1: "rgba(251, 146, 60, 0.78)", c2: "rgba(220, 38, 38, 0)" },
        { ox: 0, w: 22, h: 74 + flameCue * 18, phase: 3.3, c0: "rgba(255, 254, 240, 0.98)", c1: "rgba(254, 240, 138, 0.76)", c2: "rgba(251, 191, 36, 0)" },
      ];
      for (let ti = 0; ti < tongues.length; ti++) {
        const tg = tongues[ti];
        const fx = hx + tg.ox;
        const sway1 = Math.sin(tSec * (4.6 + ti * 1.1) + tg.phase) * 9;
        const sway2 = Math.cos(tSec * (6.3 + ti * 0.9) + tg.phase) * 6;
        const tipY = hBot - 14 - tg.h * (0.94 + 0.06 * Math.sin(tSec * 7.2 + tg.phase));
        const fg = ctx.createRadialGradient(fx, hBot - 24, 4, fx + sway1 * 0.3, hBot - tg.h * 0.5, tg.h * 0.9);
        fg.addColorStop(0, tg.c0);
        fg.addColorStop(0.55, tg.c1);
        fg.addColorStop(1, tg.c2);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(fx, hBot - 10);
        ctx.bezierCurveTo(fx - tg.w, hBot - tg.h * 0.32, fx - tg.w * 0.52 + sway2, hBot - tg.h * 0.72, fx + sway1, tipY);
        ctx.bezierCurveTo(fx + tg.w * 0.52 + sway2, hBot - tg.h * 0.72, fx + tg.w, hBot - tg.h * 0.32, fx, hBot - 10);
        ctx.closePath();
        ctx.fill();
      }
      // Gently rising hearth embers inside firebox (C∞ sin² fade)
      for (let sp = 0; sp < 7; sp++) {
        const su = (((sp / 7 + tSec * (0.34 + (sp % 3) * 0.08)) % 1) + 1) % 1;
        const sEnv = Math.sin(su * Math.PI);
        const sa = sEnv * sEnv * 0.85;
        if (sa < 0.01) continue;
        const spx = hx + Math.sin(tSec * 2.8 + sp * 1.9) * (24 + su * 22);
        const spy = hBot - 26 - su * 145;
        ctx.fillStyle = `rgba(255, 237, 175, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(spx, spy, 1.4 + (1 - su) * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // Hardwood Home Floor + Rich Woven Carpet across Lower Third
      const floor = ctx.createLinearGradient(0, hy, 0, H);
      floor.addColorStop(0, "#24160E");
      floor.addColorStop(1, "#0C0705");
      ctx.fillStyle = floor;
      ctx.fillRect(0, hy, W, H - hy);

      ctx.save();
      const rugG = ctx.createLinearGradient(0, hy + 24, 0, hy + 340);
      rugG.addColorStop(0, "#7C2D12");
      rugG.addColorStop(1, "#451A03");
      ctx.fillStyle = rugG;
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(155, hy + 26);
      ctx.lineTo(W - 155, hy + 26);
      ctx.lineTo(W - 40, hy + 335);
      ctx.lineTo(40, hy + 335);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner geometric carpet border lines
      ctx.strokeStyle = hexAlpha("#FDE68A", 0.45);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(185, hy + 46);
      ctx.lineTo(W - 185, hy + 46);
      ctx.lineTo(W - 85, hy + 312);
      ctx.lineTo(85, hy + 312);
      ctx.closePath();
      ctx.stroke();

      // Warm flickering firelight bounce pool cast onto woven carpet in front of the hearth
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.translate(hx - 45, hy + 95);
      ctx.scale(1.45, 0.38);
      const rugPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 225 * fPulse);
      rugPool.addColorStop(0, hexAlpha("#FDBA74", 0.34 * fPulse));
      rugPool.addColorStop(0.5, hexAlpha("#EA580C", 0.14 * fPulse));
      rugPool.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rugPool;
      ctx.beginPath();
      ctx.arc(0, 0, 225 * fPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      // Actor calmly seated on rug facing hearth
      drawActor(cx - 25, hy + 110, 1.08, flameCue);
      return true;
    }

    // =========================================================================
    // 6. NIGHT MASJID TAHAJJUD — Multi-Dome Facade, Finials & Feathered Spill
    // =========================================================================
    case "scene_night_masjid_tahajjud": {
      const sujoodCue = cueEnvelope(beat.cues, "sujood", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Luminous true analytical crescent moon upper-right (ZERO dark cutout sticker!)
      const mx = cx + 240;
      const my = 460;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(ctx, mx, my, 8, 118, hexAlpha("#FEF9C3", 0.40), hexAlpha(pal.accentPrimary, 0.14));
      ctx.restore();
      drawTrueCrescentMoon(ctx, mx, my, 30, -0.52, "#FEF9C3");

      // Grand Masjid Silhouette with Shaded Central Dome, Finial Spires & Twin Minarets
      const mY = hy + 6;
      ctx.save();
      const domeG = ctx.createLinearGradient(cx - 140, mY - 340, cx + 140, mY - 180);
      domeG.addColorStop(0, oklchMix(pal.nearArchitecture, "#020617", 0.35));
      domeG.addColorStop(0.55, pal.nearArchitecture);
      domeG.addColorStop(1, oklchMix(pal.nearArchitecture, "#334155", 0.32));
      ctx.fillStyle = domeG;
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.44);
      ctx.lineWidth = 2.2;

      // Central sanctuary block + flanking wings
      ctx.fillRect(cx - 330, mY - 195, 660, 200);
      // Central Dome + golden finial hilal spire
      ctx.beginPath();
      ctx.arc(cx, mY - 195, 138, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden finial mast & crescent atop main dome
      ctx.strokeStyle = hexAlpha("#FDE68A", 0.85);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, mY - 333);
      ctx.lineTo(cx, mY - 376);
      ctx.stroke();
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.arc(cx, mY - 352, 5.5, 0, Math.PI * 2);
      ctx.fill();
      drawTrueCrescentMoon(ctx, cx, mY - 384, 11, -Math.PI * 0.5, "#FEF08A");

      for (const dx of [cx - 220, cx + 220]) {
        ctx.fillStyle = domeG;
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.36);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dx, mY - 180, 74, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = hexAlpha("#FDE68A", 0.72);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx, mY - 254);
        ctx.lineTo(dx, mY - 278);
        ctx.stroke();
      }
      // Slender twin minarets with golden balconies & lantern spires
      for (const mnx of [cx - 348, cx + 320]) {
        ctx.fillStyle = pal.nearArchitecture;
        ctx.fillRect(mnx, mY - 435, 28, 435);
        ctx.fillStyle = pal.accentPrimary;
        ctx.fillRect(mnx - 5, mY - 345, 38, 8);
        ctx.fillRect(mnx - 4, mY - 245, 36, 5);
        ctx.beginPath();
        ctx.moveTo(mnx - 2, mY - 435);
        ctx.lineTo(mnx + 14, mY - 486);
        ctx.lineTo(mnx + 30, mY - 435);
        ctx.closePath();
        ctx.fill();
        drawBoundedGlow(ctx, mnx + 14, mY - 354, 2, 34, hexAlpha("#FEF08A", 0.38));
      }

      // Glowing golden arched Masjid windows with soft radial halos & delicate mullions
      for (let w = -2; w <= 2; w++) {
        if (w === 0) continue;
        const winX = cx + w * 110;
        const winY = mY - 75;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        drawBoundedGlow(ctx, winX, winY, 4, 58, hexAlpha("#FDE68A", 0.34 + lightCue * 0.16), hexAlpha(pal.accentPrimary, 0.12));
        ctx.restore();
        const winG = ctx.createLinearGradient(winX, winY - 40, winX, winY + 25);
        winG.addColorStop(0, hexAlpha("#FFFBEB", 0.88 + lightCue * 0.12));
        winG.addColorStop(0.55, hexAlpha("#FDE68A", 0.76 + lightCue * 0.2));
        winG.addColorStop(1, hexAlpha("#D97706", 0.62));
        ctx.fillStyle = winG;
        ctx.beginPath();
        ctx.arc(winX, winY - 25, 16, Math.PI, 0);
        ctx.lineTo(winX + 16, winY + 25);
        ctx.lineTo(winX - 16, winY + 25);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(30, 20, 12, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(winX, winY - 41);
        ctx.lineTo(winX, winY + 25);
        ctx.moveTo(winX - 16, winY - 6);
        ctx.lineTo(winX + 16, winY - 6);
        ctx.stroke();
      }

      // Open Illuminated Central Portal pouring warm light across courtyard
      const openGlow = 0.78 + lightCue * 0.22 + sujoodCue * 0.14;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(ctx, cx, mY - 68, 12, 185, hexAlpha("#FFFBEB", 0.78 * openGlow), hexAlpha(pal.accentPrimary, 0.36 * openGlow));
      ctx.restore();
      const doorG = ctx.createLinearGradient(cx, mY - 145, cx, mY);
      doorG.addColorStop(0, "#FFFDF2");
      doorG.addColorStop(0.65, "#FEF3C7");
      doorG.addColorStop(1, "#FDE68A");
      ctx.fillStyle = doorG;
      ctx.beginPath();
      ctx.arc(cx, mY - 95, 48, Math.PI, 0);
      ctx.lineTo(cx + 48, mY);
      ctx.lineTo(cx - 48, mY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Geometric Checkered Marble Courtyard Flagstones filling lower frame
      const court = ctx.createLinearGradient(0, hy, 0, H);
      court.addColorStop(0, pal.groundTop);
      court.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = court;
      ctx.fillRect(0, hy, W, H - hy);

      ctx.save();
      const gridFade = ctx.createLinearGradient(0, hy, 0, H);
      gridFade.addColorStop(0, hexAlpha(pal.specularHighlight, 0.24));
      gridFade.addColorStop(0.5, hexAlpha(pal.specularHighlight, 0.12));
      gridFade.addColorStop(1, hexAlpha(pal.specularHighlight, 0.02));
      ctx.strokeStyle = gridFade;
      ctx.lineWidth = 1.5;
      for (let g = -6; g <= 6; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * 52, hy);
        ctx.lineTo(cx + g * 195, H);
        ctx.stroke();
      }
      for (let r = 1; r <= 7; r++) {
        const u = Math.pow(r / 7, 1.55);
        const ry = hy + u * (H - hy);
        ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.18 * (1 - u * 0.7));
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(W, ry);
        ctx.stroke();
      }

      // 8-layer Gaussian-feathered `screen` doorway light spill onto marble courtyard (ZERO razor-sharp trapezoid!)
      ctx.globalCompositeOperation = "screen";
      const spillSteps = 8;
      for (let si = 0; si < spillSteps; si++) {
        const f = si / (spillSteps - 1); // 0 = widest outer haze -> 1 = bright doorway core
        const topHalf = 48 + (1 - f) * 26;
        const botHalf = 280 - f * 150;
        const spillLen = 450 - f * 55;
        const layerA = (0.042 + f * 0.056) * openGlow;
        const spill = ctx.createLinearGradient(0, mY, 0, mY + spillLen);
        spill.addColorStop(0, hexAlpha("#FFF7D6", layerA));
        spill.addColorStop(0.45, hexAlpha("#FDE68A", layerA * 0.55));
        spill.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spill;
        ctx.beginPath();
        ctx.moveTo(cx - topHalf, mY);
        ctx.lineTo(cx + topHalf, mY);
        ctx.lineTo(cx + botHalf, mY + spillLen);
        ctx.lineTo(cx - botHalf, mY + spillLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawActor(cx - 35, hy + 82, 1.04, sujoodCue + lightCue);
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

      // Diagonal Milky Way Star Band sweeping across night sky
      ctx.save();
      for (let m = 0; m < 58; m++) {
        const u = m / 57;
        const bx = 90 + u * 900 + Math.sin(m * 2.7) * 55;
        const by = 430 + u * 310 + Math.cos(m * 3.1) * 48;
        const a = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 2 + m));
        ctx.fillStyle = hexAlpha(m % 3 === 0 ? "#BAE6FD" : "#FEF9C3", clamp01(a + starCue * 0.25));
        ctx.beginPath();
        ctx.arc(bx, by, m % 5 === 0 ? 2.4 : 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant Moonlit Andalusian Courtyard Arcade spanning background horizon (keeps composition rich even at 1.44x detail zoom!)
      ctx.save();
      const arcadeTopY = hy - 220;
      const arcadeG = ctx.createLinearGradient(0, arcadeTopY, 0, hy + 6);
      arcadeG.addColorStop(0, oklchMix(pal.midPlane, "#1E293B", 0.55));
      arcadeG.addColorStop(1, oklchMix(pal.nearArchitecture, "#0B1324", 0.52));
      ctx.fillStyle = arcadeG;
      ctx.fillRect(0, arcadeTopY, W, 226);

      // Five symmetrical pointed Andalusian arches across the courtyard wall with warm recessed glow & hanging micro-lanterns
      const archSpan = 164;
      for (let i = -2; i <= 2; i++) {
        const ax = cx + i * archSpan;
        const aHalfW = 54;
        const aTopY = hy - 178;
        const aSpringY = hy - 122;
        const alcoveG = ctx.createLinearGradient(ax, aTopY, ax, hy);
        alcoveG.addColorStop(0, oklchMix(pal.skyHorizon, "#0F172A", 0.65));
        alcoveG.addColorStop(1, "#081226");
        ctx.fillStyle = alcoveG;
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.44);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax - aHalfW, hy);
        ctx.lineTo(ax - aHalfW, aSpringY);
        ctx.quadraticCurveTo(ax - aHalfW, aTopY + 12, ax, aTopY);
        ctx.quadraticCurveTo(ax + aHalfW, aTopY + 12, ax + aHalfW, aSpringY);
        ctx.lineTo(ax + aHalfW, hy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm hanging courtyard micro-lantern inside each arch
        const lSway = Math.sin(tSec * 1.4 + i * 1.3) * 2.5;
        const lx = ax + lSway;
        const ly = aTopY + 42;
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.5);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ax, aTopY + 3);
        ctx.lineTo(lx, ly - 7);
        ctx.stroke();
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        drawBoundedGlow(ctx, lx, ly, 2, 48, hexAlpha("#FEF3C7", 0.46 + starCue * 0.16), hexAlpha(pal.accentPrimary, 0.14));
        ctx.restore();
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.ellipse(lx, ly, 4.2, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle cornice trim along arcade roof
      ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.34);
      ctx.fillRect(0, arcadeTopY, W, 3.5);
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

      drawActor(cx - 105, hy + 88, 1.04, sujoodCue);
      return true;
    }

    // =========================================================================
    // 8. SERENE LAKE REFLECTION — Reed Banks, Mirror Column, Floating Lanterns
    // =========================================================================
    case "scene_serene_lake_reflection": {
      const waterCue = cueEnvelope(beat.cues, "water_ripple", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Luminous silver moon centered over water horizon
      const lx = beat.lightSource.x01 * W - rig.camPanX * 0.14;
      const ly = hy - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(ctx, lx, ly, 12, 185 + lightCue * 55, hexAlpha("#E0F2FE", 0.72), hexAlpha(pal.celestialGlow, 0.26));
      ctx.restore();
      const moonBody = ctx.createRadialGradient(lx - 10, ly - 10, 4, lx, ly, 44);
      moonBody.addColorStop(0, "#FFFFFF");
      moonBody.addColorStop(0.75, "#F1F5F9");
      moonBody.addColorStop(1, "#CBD5E1");
      ctx.fillStyle = moonBody;
      ctx.beginPath();
      ctx.arc(lx, ly, 42, 0, Math.PI * 2);
      ctx.fill();

      // Misty soft far shoreline hills + horizon water mist
      ctx.fillStyle = pal.farHorizon;
      ctx.beginPath();
      ctx.moveTo(0, hy);
      for (let x = 0; x <= W; x += 28) {
        ctx.lineTo(x, hy - 55 - Math.sin(x * 0.005 + 0.6) * 28);
      }
      ctx.lineTo(W, hy);
      ctx.closePath();
      ctx.fill();

      // Calm Lake Surface spanning hy .. H
      const lake = ctx.createLinearGradient(0, hy, 0, H);
      lake.addColorStop(0, oklchMix(pal.groundTop, "#0C4A6E", 0.38));
      lake.addColorStop(0.48, pal.groundTop);
      lake.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = lake;
      ctx.fillRect(0, hy, W, H - hy);

      // Soft lunar horizon mist uniting sky & water seamlessly
      const lakeMist = ctx.createLinearGradient(0, hy - 40, 0, hy + 52);
      lakeMist.addColorStop(0, "rgba(0,0,0,0)");
      lakeMist.addColorStop(0.5, hexAlpha("#BAE6FD", 0.18 + lightCue * 0.08));
      lakeMist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lakeMist;
      ctx.fillRect(0, hy - 40, W, 92);

      // Soft `screen`-blended lunar reflection column + 22 organically feathered sinusoidal water shimmer ribbons (ZERO rigid zebra bars!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const colHaze = ctx.createRadialGradient(lx, hy + 165, 14, lx, hy + 215, 220);
      colHaze.addColorStop(0, hexAlpha("#BAE6FD", 0.24 + lightCue * 0.10));
      colHaze.addColorStop(0.55, hexAlpha("#38BDF8", 0.09));
      colHaze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = colHaze;
      ctx.fillRect(lx - 220, hy, 440, 440);

      for (let s = 0; s < 22; s++) {
        const f = s / 21;
        const sy = hy + 14 + Math.pow(f, 1.38) * 510;
        const halfW = 18 + f * 78 + Math.sin(tSec * 2.3 + s * 1.4) * (7 + f * 12);
        const sx = lx + Math.sin(tSec * 1.55 + s * 0.9) * (6 + f * 14);
        const thickness = 1.6 + f * 2.8;
        const shimmerA = Math.max(0.03, (0.44 - f * 0.36) * (0.78 + 0.22 * Math.sin(tSec * 3.1 + s * 1.9)));
        const sg = ctx.createLinearGradient(sx - halfW, sy, sx + halfW, sy);
        sg.addColorStop(0, "rgba(224, 242, 254, 0)");
        sg.addColorStop(0.28, hexAlpha("#BAE6FD", shimmerA * 0.55));
        sg.addColorStop(0.5, hexAlpha("#F0F9FF", shimmerA));
        sg.addColorStop(0.72, hexAlpha("#BAE6FD", shimmerA * 0.55));
        sg.addColorStop(1, "rgba(224, 242, 254, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(sx, sy, halfW, thickness, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      // Expanding concentric ripples (constant phase rate + smooth sine onset/decay prevents cue rewind jitter)
      for (let r = 0; r < 5; r++) {
        const cyc = (((tSec * 0.48 + r * 0.2) % 1) + 1) % 1;
        const rx = cx + 90 + (r - 2) * 78;
        const ry = hy + 115 + (r % 3) * 48;
        const rad = 22 + cyc * (75 + waterCue * 30);
        const ripSin = Math.sin(cyc * Math.PI);
        const ripFade = ripSin * ripSin * (1 - cyc * 0.35);
        ctx.strokeStyle = hexAlpha(pal.specularHighlight, ripFade * (0.34 + waterCue * 0.32));
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rad, rad * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3 Sculpted Floating Warm Brass Lotus Lanterns with shimmering golden water reflections (cleanly framed in mid-lake above subtitles!)
      for (const fl of [
        { x: cx + 195, y: hy + 96, s: 0.92 },
        { x: cx + 92, y: hy + 158, s: 1.05 },
        { x: cx + 255, y: hy + 185, s: 0.84 },
      ]) {
        const bob = Math.sin(tSec * 2.1 + fl.x * 0.02) * 3.5;
        const lyPos = fl.y + bob;
        const sc = fl.s;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        drawBoundedGlow(ctx, fl.x, lyPos - 4, 2, 68 * sc, hexAlpha("#FEF08A", 0.58), hexAlpha("#F59E0B", 0.22));
        // Soft vertical golden water reflection ribbons directly below each floating lantern
        for (let lr = 0; lr < 5; lr++) {
          const rY = lyPos + 12 + lr * 7 * sc;
          const rHalfW = (13 - lr * 1.4) * sc + Math.sin(tSec * 3.4 + lr + fl.x) * 2.2;
          const rA = (0.36 - lr * 0.065);
          const lg = ctx.createLinearGradient(fl.x - rHalfW, rY, fl.x + rHalfW, rY);
          lg.addColorStop(0, "rgba(253, 224, 71, 0)");
          lg.addColorStop(0.5, `rgba(254, 240, 138, ${rA.toFixed(3)})`);
          lg.addColorStop(1, "rgba(253, 224, 71, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.ellipse(fl.x, rY, Math.max(4, rHalfW), 2.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Carved bronze lotus base + glowing glass lantern canopy
        ctx.fillStyle = "#451A03";
        ctx.strokeStyle = hexAlpha("#F59E0B", 0.65);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(fl.x, lyPos + 5 * sc, 17 * sc, 5.5 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FDE68A";
        ctx.beginPath();
        ctx.moveTo(fl.x - 9 * sc, lyPos + 4 * sc);
        ctx.quadraticCurveTo(fl.x - 11 * sc, lyPos - 9 * sc, fl.x, lyPos - 14 * sc);
        ctx.quadraticCurveTo(fl.x + 11 * sc, lyPos - 9 * sc, fl.x + 9 * sc, lyPos + 4 * sc);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#FFFDF5";
        ctx.beginPath();
        ctx.ellipse(fl.x, lyPos - 3 * sc, 3.6 * sc, 6.2 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shoreline Cattail Reed Clusters framing left & right banks
      ctx.fillStyle = "#040812";
      ctx.strokeStyle = "#040812";
      ctx.lineWidth = 4;
      for (let i = 0; i < 14; i++) {
        const isLeft = i < 7;
        const idx = i % 7;
        const rx = isLeft ? 28 + idx * 32 : W - 28 - idx * 32;
        const sway = Math.sin(tSec * 1.9 + i) * 9;
        const topY = hy + 185 - (idx % 3) * 65;
        ctx.beginPath();
        ctx.moveTo(rx, H - 150);
        ctx.quadraticCurveTo(rx + sway * 0.4, (topY + H - 150) * 0.5, rx + sway, topY);
        ctx.stroke();
        if (idx % 2 === 0) {
          ctx.beginPath();
          ctx.ellipse(rx + sway, topY + 24, 6.5, 22, sway * 0.015, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sculpted Organic Rocky Shoreline Promontory with moonlit rim & lapping water contact ripples (ZERO floating trapezoid!)
      const rockBankG = ctx.createLinearGradient(0, hy + 58, 0, hy + 190);
      rockBankG.addColorStop(0, "#1C293D");
      rockBankG.addColorStop(0.32, "#0E1624");
      rockBankG.addColorStop(1, "#050911");
      ctx.fillStyle = rockBankG;
      ctx.beginPath();
      ctx.moveTo(-20, hy + 88);
      ctx.quadraticCurveTo(cx - 260, hy + 68, cx - 155, hy + 72);
      ctx.quadraticCurveTo(cx - 58, hy + 68, cx - 22, hy + 88);
      ctx.quadraticCurveTo(cx + 8, hy + 112, cx - 32, hy + 138);
      ctx.quadraticCurveTo(cx - 140, hy + 168, -20, hy + 178);
      ctx.closePath();
      ctx.fill();

      // Moonlit highlight rim along top crest of stone promontory
      ctx.strokeStyle = hexAlpha("#BAE6FD", 0.34);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, hy + 88);
      ctx.quadraticCurveTo(cx - 260, hy + 68, cx - 155, hy + 72);
      ctx.quadraticCurveTo(cx - 58, hy + 68, cx - 22, hy + 88);
      ctx.stroke();

      // Gentle silver shoreline water-lap shimmer hugging the rock base
      const lapPulse = 0.22 + 0.14 * Math.sin(tSec * 1.8);
      ctx.strokeStyle = hexAlpha("#E0F2FE", lapPulse);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 265, hy + 162);
      ctx.quadraticCurveTo(cx - 110, hy + 160, cx - 22, hy + 136);
      ctx.stroke();
      ctx.restore();

      drawActor(cx - 115, hy + 82, 1.04, waterCue);
      return true;
    }

    // =========================================================================
    // 9. MOUNTAIN FAJR SUNRISE — Layered Alpine Ridges, Feathered Sunbeams & Dawn
    // =========================================================================
    case "scene_mountain_fajr_sunrise": {
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Rising Golden Fajr Sun ascending smoothly from saddle crest with shot progress `p`
      const sunX = W * 0.5 - rig.camPanX * 0.16;
      const sunY = hy - 95 - p * 125 - lightCue * 40;
      const sunR = 62 + lightCue * 18;

      // Warm golden-amber Fajr dawn horizon bloom bathing the sky behind the peaks
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const dawnWash = ctx.createRadialGradient(sunX, sunY + 35, 24, sunX, sunY + 35, 580 + lightCue * 90);
      dawnWash.addColorStop(0, hexAlpha("#FFF7D6", 0.62 + lightCue * 0.18));
      dawnWash.addColorStop(0.28, hexAlpha("#F59E0B", 0.30 + lightCue * 0.12));
      dawnWash.addColorStop(0.62, hexAlpha(pal.accentPrimary, 0.11));
      dawnWash.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = dawnWash;
      ctx.fillRect(0, Math.max(0, sunY - 520), W, Math.min(H, hy + 120));

      // 6-layer Gaussian-feathered volumetric Fajr sunbeams fanning across the mountain saddle (ZERO hard trapezoid edges!)
      const beamAlpha = 0.14 + p * 0.10 + lightCue * 0.16;
      for (let b = -3; b <= 3; b++) {
        const rayAngle = -Math.PI * 0.5 + b * 0.24 + Math.sin(tSec * 0.45 + b * 1.3) * 0.02;
        const rayLen = 620 + (b === 0 ? 120 : 0);
        const endX = sunX + Math.cos(rayAngle) * rayLen;
        const endY = sunY + Math.sin(rayAngle) * rayLen * 0.55 + 160;
        const weight = 1 - Math.abs(b) * 0.16;
        const rg = ctx.createLinearGradient(sunX, sunY, endX, endY);
        rg.addColorStop(0, hexAlpha("#FFFBEB", beamAlpha * weight));
        rg.addColorStop(0.45, hexAlpha(pal.accentWarm, beamAlpha * weight * 0.45));
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        for (let fl = 0; fl < 4; fl++) {
          const f = fl / 3;
          const halfTip = (115 - f * 72);
          const nx = -Math.sin(rayAngle) * halfTip;
          const ny = Math.cos(rayAngle) * halfTip;
          ctx.globalAlpha = 0.24 + f * 0.22;
          ctx.beginPath();
          ctx.moveTo(sunX - nx * 0.08, sunY - ny * 0.08);
          ctx.lineTo(sunX + nx * 0.08, sunY + ny * 0.08);
          ctx.lineTo(endX + nx, endY + ny);
          ctx.lineTo(endX - nx, endY - ny);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      // Sun disc with warm corona halo
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      drawBoundedGlow(ctx, sunX, sunY, 18, 225 + lightCue * 65, hexAlpha("#FFFBEB", 0.88), hexAlpha("#F59E0B", 0.34));
      ctx.restore();
      const sunDiscG = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, sunR);
      sunDiscG.addColorStop(0, "#FFFFFF");
      sunDiscG.addColorStop(0.7, "#FFFBEB");
      sunDiscG.addColorStop(1, "#FDE68A");
      ctx.fillStyle = sunDiscG;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // 3 Continuous Overlapping Layered Alpine Mountain Ranges (ZERO 40px vertical slit gap!)
      // Layer 1: Distant misty alpine horizon silhouette spanning 0..W seamlessly
      const farMtnG = ctx.createLinearGradient(0, hy - 290, 0, hy + 15);
      farMtnG.addColorStop(0, oklchMix(pal.farHorizon, "#312E81", 0.30));
      farMtnG.addColorStop(0.75, oklchMix(pal.farHorizon, pal.accentWarm, 0.24));
      farMtnG.addColorStop(1, oklchMix(pal.nearArchitecture, pal.accentWarm, 0.16));
      ctx.fillStyle = farMtnG;
      ctx.beginPath();
      ctx.moveTo(0, hy + 15);
      ctx.lineTo(0, hy - 210);
      ctx.lineTo(145, hy - 275);
      ctx.lineTo(310, hy - 185);
      ctx.lineTo(445, hy - 142);
      ctx.lineTo(540, hy - 118);
      ctx.lineTo(655, hy - 150);
      ctx.lineTo(805, hy - 265);
      ctx.lineTo(960, hy - 225);
      ctx.lineTo(W, hy - 195);
      ctx.lineTo(W, hy + 15);
      ctx.closePath();
      ctx.fill();

      // Layer 2: Dramatic overlapping left & right twin alpine peaks framing the golden saddle
      const drawLayeredPeak = (
        pts: number[][],
        topCol: string,
        botCol: string,
        rimCol: string,
        rimCount: number,
      ) => {
        const g = ctx.createLinearGradient(0, hy - 410, 0, hy + 15);
        g.addColorStop(0, topCol);
        g.addColorStop(1, botCol);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.closePath();
        ctx.fill();

        // Warm dawn sunlight rim strictly along the upper crest (not bottom horizon seam)
        ctx.strokeStyle = rimCol;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pts[1][0], pts[1][1]);
        for (let k = 2; k <= rimCount; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.stroke();
      };

      // Left Alpine Massif extending continuously past center saddle (x = 680)
      drawLayeredPeak(
        [
          [0, hy + 18],
          [0, hy - 310],
          [118, hy - 348],
          [242, hy - 405],
          [358, hy - 270],
          [468, hy - 152],
          [575, hy - 64],
          [685, hy + 18],
        ],
        oklchMix(pal.midPlane, "#1E293B", 0.38),
        oklchMix(pal.nearArchitecture, "#0B1220", 0.5),
        hexAlpha("#FDE68A", 0.52 + lightCue * 0.2),
        5,
      );

      // Right Alpine Massif overlapping cleanly across the saddle down to x = 405
      drawLayeredPeak(
        [
          [405, hy + 18],
          [518, hy - 66],
          [645, hy - 172],
          [762, hy - 312],
          [855, hy - 392],
          [978, hy - 325],
          [W, hy - 280],
          [W, hy + 18],
        ],
        oklchMix(pal.midPlane, "#172033", 0.35),
        oklchMix(pal.nearArchitecture, "#090F1C", 0.55),
        hexAlpha("#FEF3C7", 0.58 + lightCue * 0.2),
        6,
      );

      // Soft warm golden valley mist pooling in the central alpine saddle
      const saddleMist = ctx.createRadialGradient(sunX, hy - 16, 12, sunX, hy - 16, 260);
      saddleMist.addColorStop(0, hexAlpha("#FEF3C7", 0.28 + lightCue * 0.14));
      saddleMist.addColorStop(0.55, hexAlpha(pal.accentWarm, 0.11));
      saddleMist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = saddleMist;
      ctx.fillRect(sunX - 260, hy - 160, 520, 220);

      // Sculpted Rocky Dark Basalt Foreground Summit Plateau filling lower third
      const rock = ctx.createLinearGradient(0, hy - 10, 0, H);
      rock.addColorStop(0, pal.nearArchitecture);
      rock.addColorStop(0.45, pal.groundTop);
      rock.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = rock;
      ctx.beginPath();
      ctx.moveTo(0, hy - 16);
      ctx.quadraticCurveTo(180, hy + 12, 335, hy + 24);
      ctx.quadraticCurveTo(540, hy + 32, 745, hy + 18);
      ctx.quadraticCurveTo(920, hy + 4, W, hy - 22);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Dawn rim glow line along rocky summit edge
      ctx.strokeStyle = hexAlpha("#FDE68A", 0.55 + lightCue * 0.25);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, hy - 16);
      ctx.quadraticCurveTo(180, hy + 12, 335, hy + 24);
      ctx.quadraticCurveTo(540, hy + 32, 745, hy + 18);
      ctx.quadraticCurveTo(920, hy + 4, W, hy - 22);
      ctx.stroke();

      drawActor(cx - 25, hy + 72, 1.05, lightCue);
      return true;
    }

    // =========================================================================
    // 10. DESERT DUNES FOOTSTEPS — Sculpted Dunes, Palms, Trail & Sand Wind
    // =========================================================================
    case "scene_desert_dunes_footsteps": {
      const windCue = cueEnvelope(beat.cues, "wind_gust", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Low warm amber desert sun
      const sx = cx + 220;
      const sy = hy - 125;
      drawBoundedGlow(ctx, sx, sy, 12, 195, hexAlpha("#FEF3C7", 0.72), hexAlpha("#F59E0B", 0.3));
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(sx, sy, 48, 0, Math.PI * 2);
      ctx.fill();

      // Far ridge + Silhouette Oasis Date Palms (strictly ZERO camels/animals!)
      ctx.fillStyle = oklchMix(pal.farHorizon, "#78350F", 0.45);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.quadraticCurveTo(W * 0.35, hy - 95, W * 0.65, hy - 38);
      ctx.quadraticCurveTo(W * 0.85, hy - 78, W, hy - 24);
      ctx.lineTo(W, hy);
      ctx.closePath();
      ctx.fill();

      // Oasis Date Palm silhouettes on far right ridge
      for (const px of [845, 895]) {
        const py = hy - 48;
        ctx.strokeStyle = "#291408";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + 8, py - 58, px + 14, py - 108);
        ctx.stroke();
        ctx.fillStyle = "#291408";
        for (let f = -2; f <= 2; f++) {
          ctx.beginPath();
          ctx.ellipse(px + 14 + f * 18, py - 108 + Math.abs(f) * 5, 22, 4.5, f * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sweeping Sculpted Fore/Mid Dunes with distinct Light vs Shadow slip-faces
      const d1 = ctx.createLinearGradient(0, hy - 40, 0, hy + 260);
      d1.addColorStop(0, "#D97706");
      d1.addColorStop(1, "#78350F");
      ctx.fillStyle = d1;
      ctx.beginPath();
      ctx.moveTo(0, hy + 22);
      ctx.quadraticCurveTo(340, hy - 70, 680, hy + 18);
      ctx.quadraticCurveTo(890, hy + 68, W, hy - 12);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Foreground shaded dune slope filling lower frame cleanly
      const d2 = ctx.createLinearGradient(0, hy + 90, 0, H);
      d2.addColorStop(0, "#92400E");
      d2.addColorStop(0.55, "#451A03");
      d2.addColorStop(1, "#1C0A02");
      ctx.fillStyle = d2;
      ctx.beginPath();
      ctx.moveTo(0, hy + 125);
      ctx.quadraticCurveTo(420, hy + 38, W, hy + 165);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Warm sunlit ridge crest highlight
      ctx.strokeStyle = hexAlpha("#FDE68A", 0.55);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, hy + 125);
      ctx.quadraticCurveTo(420, hy + 38, W, hy + 165);
      ctx.stroke();

      // Trailing Imprinted Footsteps along Foreground Dune Crest behind Actor (smooth fractional emergence, 0 pop)
      const actorX = cx - 25 + p * 120;
      const stepsFloat = 4 + p * 8;
      const maxSteps = Math.ceil(stepsFloat);
      ctx.save();
      for (let st = 0; st < maxSteps; st++) {
        const fx = actorX - 38 - st * 38;
        if (fx < 65) break;
        const fy = hy + 96 + Math.sin(fx * 0.005) * 18 + (st % 2 === 0 ? -8 : 10);
        const edgeFade = clamp01((fx - 65) / 40);
        const emerge = clamp01(stepsFloat - st);
        const smoothEmerge = smoothstep(emerge);
        const fade = clamp01(1 - st / 11) * smoothEmerge * edgeFade;
        ctx.fillStyle = hexAlpha("#290F03", 0.55 * fade);
        ctx.beginPath();
        ctx.ellipse(fx, fy, 12 * (0.75 + 0.25 * smoothEmerge), 5.5, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wind-blown golden sand-drift ribbons skimming dune crests (constant phase velocity + smooth edge fade)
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
          (0.22 + windCue * 0.35) * (0.6 + (w % 3) * 0.2) * edgeAlpha,
        );
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + ribbonLen * 0.5, wy - 9, wx + ribbonLen, wy + 2);
        ctx.stroke();
      }
      ctx.restore();

      drawActor(cx + 25, hy + 86, 1.04, windCue + lightCue);
      return true;
    }

    default:
      return false;
  }
}
