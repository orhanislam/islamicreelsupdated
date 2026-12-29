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

      // Forking perspective roads: left dim slate branch, right radiant golden branch
      const forkX = cx;
      const forkY = hy + 95;
      // Main approaching road from bottom
      ctx.fillStyle = "#2A241E";
      ctx.beginPath();
      ctx.moveTo(forkX - 180, H);
      ctx.quadraticCurveTo(forkX - 65, forkY + 180, forkX - 36, forkY);
      ctx.lineTo(forkX + 36, forkY);
      ctx.quadraticCurveTo(forkX + 65, forkY + 180, forkX + 180, H);
      ctx.closePath();
      ctx.fill();

      // Left dim path
      ctx.fillStyle = "#19202B";
      ctx.beginPath();
      ctx.moveTo(forkX - 36, forkY);
      ctx.quadraticCurveTo(forkX - 165, hy + 30, 80, hy);
      ctx.lineTo(135, hy);
      ctx.quadraticCurveTo(forkX - 110, forkY - 25, forkX, forkY);
      ctx.closePath();
      ctx.fill();

      // Right illuminated Sirat/Right Path
      const rightRoad = ctx.createLinearGradient(forkX, forkY, W - 110, hy);
      rightRoad.addColorStop(0, pal.accentPrimary);
      rightRoad.addColorStop(1, pal.celestialCore);
      ctx.save();
      ctx.globalAlpha = 0.65 + lightCue * 0.3;
      ctx.fillStyle = rightRoad;
      ctx.beginPath();
      ctx.moveTo(forkX, forkY);
      ctx.quadraticCurveTo(forkX + 125, forkY - 20, W - 95, hy);
      ctx.lineTo(W - 45, hy);
      ctx.quadraticCurveTo(forkX + 175, hy + 28, forkX + 38, forkY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Wooden Crossroads Post with 2 directional ARROWS ONLY (STRICTLY ZERO TEXT!)
      const postX = cx + 195;
      const postY = hy + 24;
      ctx.save();
      ctx.fillStyle = "#2E1C11";
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.55);
      ctx.lineWidth = 2;
      ctx.fillRect(postX - 9, postY - 220, 18, 224);
      ctx.strokeRect(postX - 9, postY - 220, 18, 224);

      // Arrow board pointing right (warm lit edge)
      ctx.fillStyle = "#3E2616";
      ctx.beginPath();
      ctx.moveTo(postX - 24, postY - 196);
      ctx.lineTo(postX + 86, postY - 196);
      ctx.lineTo(postX + 114, postY - 178);
      ctx.lineTo(postX + 86, postY - 160);
      ctx.lineTo(postX - 24, postY - 160);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Arrow board pointing left (dimmer slate edge)
      ctx.fillStyle = "#2A1B12";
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

      // Ornate Spinning Brass Compass Rose anchored in lower midground!
      const compX = cx + 6;
      const compY = hy + 305;
      const compR = 96;
      drawBoundedGlow(ctx, compX, compY, 8, compR * 1.65, hexAlpha(pal.accentPrimary, 0.28 + lightCue * 0.25));
      ctx.save();
      ctx.translate(compX, compY);
      ctx.scale(1, 0.72); // subtle 2.5D tabletop tilt
      ctx.fillStyle = "#18130E";
      ctx.strokeStyle = pal.accentPrimary;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, compR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Compass inner bezel ticks
      ctx.strokeStyle = hexAlpha(pal.celestialCore, 0.55);
      ctx.lineWidth = 2;
      for (let t = 0; t < 12; t++) {
        const ang = (t / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (compR - 14), Math.sin(ang) * (compR - 14));
        ctx.lineTo(Math.cos(ang) * (compR - 5), Math.sin(ang) * (compR - 5));
        ctx.stroke();
      }
      // Spinning brass needle that damps onto NE/right path (-0.52 rad)
      const spinAngle = -0.52 + Math.sin((1 - p) * Math.PI * 3.5) * Math.exp(-p * 3.2) * 2.4;
      ctx.rotate(spinAngle);
      ctx.fillStyle = pal.celestialCore;
      ctx.beginPath();
      ctx.moveTo(0, -compR + 18);
      ctx.lineTo(13, 0);
      ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(0, compR - 18);
      ctx.lineTo(11, 0);
      ctx.lineTo(-11, 0);
      ctx.closePath();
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

      // Window crescent moon & wooden mullions
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(wx + 24, wyBot - wh + 86, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0B1633";
      ctx.beginPath();
      ctx.arc(wx + 33, wyBot - wh + 80, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3E2616";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wx, wyBot - wh + 14);
      ctx.lineTo(wx, wyBot);
      ctx.moveTo(wx - ww * 0.5, wyBot - 150);
      ctx.lineTo(wx + ww * 0.5, wyBot - 150);
      ctx.stroke();
      ctx.restore();

      // Right Stone Arched Hearth Fireplace + Flickering Live Flames!
      const hx = 770 - rig.camPanX * 0.45;
      const hBot = hy + 18;
      ctx.save();
      // Stone chimney breast
      ctx.fillStyle = "#2A1F1B";
      ctx.strokeStyle = "#4E3A30";
      ctx.lineWidth = 3;
      ctx.fillRect(hx - 145, hBot - 680, 290, 680);
      ctx.strokeRect(hx - 145, hBot - 680, 290, 680);
      // Wooden mantelpiece
      ctx.fillStyle = "#4A2B18";
      ctx.fillRect(hx - 165, hBot - 245, 330, 24);
      // Firebox recess
      ctx.fillStyle = "#0D0705";
      ctx.beginPath();
      ctx.moveTo(hx - 92, hBot);
      ctx.lineTo(hx - 92, hBot - 140);
      ctx.quadraticCurveTo(hx, hBot - 215, hx + 92, hBot - 140);
      ctx.lineTo(hx + 92, hBot);
      ctx.closePath();
      ctx.fill();

      // Firelight warm hearth aura spilling across room
      const fPulse = 0.85 + 0.15 * Math.sin(tSec * 6.5) + flameCue * 0.35 + lightCue * 0.15;
      drawBoundedGlow(
        ctx,
        hx,
        hBot - 68,
        12,
        290 * fPulse,
        hexAlpha("#FDBA74", 0.52 * fPulse),
        hexAlpha("#EA580C", 0.24 * fPulse),
      );

      // 3-layer animated flames inside firebox
      const fLayers = [
        { col: "#DC2626", w: 58, h: 112 + flameCue * 28 },
        { col: "#F97316", w: 42, h: 86 + flameCue * 24 },
        { col: "#FEF08A", w: 22, h: 54 + flameCue * 18 },
      ];
      for (let fl = 0; fl < fLayers.length; fl++) {
        const L = fLayers[fl];
        const sway = Math.sin(tSec * (5.2 + fl * 1.4) + fl) * 9;
        ctx.fillStyle = hexAlpha(L.col, 0.92);
        ctx.beginPath();
        ctx.moveTo(hx - L.w, hBot - 8);
        ctx.quadraticCurveTo(hx - L.w * 0.55, hBot - L.h * 0.72, hx + sway, hBot - L.h);
        ctx.quadraticCurveTo(hx + L.w * 0.55, hBot - L.h * 0.72, hx + L.w, hBot - 8);
        ctx.closePath();
        ctx.fill();
      }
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
      ctx.restore();

      // Actor calmly seated on rug facing hearth
      drawActor(cx - 25, hy + 110, 1.08, flameCue);
      return true;
    }

    // =========================================================================
    // 6. NIGHT MASJID TAHAJJUD — Multi-Dome Facade, Minarets & Flagstones
    // =========================================================================
    case "scene_night_masjid_tahajjud": {
      const sujoodCue = cueEnvelope(beat.cues, "sujood", tSec);
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Luminous analytical crescent moon upper-right (zero sky-cutout patch artifacts!)
      const mx = cx + 240;
      const my = 460;
      drawBoundedGlow(ctx, mx, my, 8, 108, hexAlpha("#FEF9C3", 0.38), hexAlpha(pal.accentPrimary, 0.14));
      {
        const rOuter = 30;
        const rInner = 26;
        const ox = 12;
        const oy = -7;
        const d = Math.hypot(ox, oy);
        const baseA = Math.atan2(oy, ox);
        const alphaO = Math.acos(Math.max(-1, Math.min(1, (rOuter * rOuter + d * d - rInner * rInner) / (2 * rOuter * d))));
        const alphaI = Math.acos(Math.max(-1, Math.min(1, (rInner * rInner + d * d - rOuter * rOuter) / (2 * rInner * d))));
        ctx.save();
        ctx.fillStyle = "#FEF9C3";
        ctx.beginPath();
        ctx.arc(mx, my, rOuter, baseA + alphaO, baseA - alphaO + Math.PI * 2, false);
        ctx.arc(mx + ox, my + oy, rInner, baseA + Math.PI + alphaI, baseA + Math.PI - alphaI, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Grand Masjid Silhouette with Central Dome, Flanking Domes & Twin Minarets
      const mY = hy + 6;
      ctx.save();
      ctx.fillStyle = pal.nearArchitecture;
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.44);
      ctx.lineWidth = 2.4;

      // Central sanctuary block + flanking wings
      ctx.fillRect(cx - 330, mY - 195, 660, 200);
      // Central Dome + flanking domes with delicate moonlight-gold top rim
      ctx.beginPath();
      ctx.arc(cx, mY - 195, 138, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      for (const dx of [cx - 220, cx + 220]) {
        ctx.beginPath();
        ctx.arc(dx, mY - 180, 74, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.28);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      // Subtle golden crescent finial crowning the central dome
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.78);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, mY - 333);
      ctx.lineTo(cx, mY - 356);
      ctx.stroke();
      // Slender twin minarets with golden balconies & lantern tips
      for (const mnx of [cx - 348, cx + 320]) {
        ctx.fillStyle = pal.nearArchitecture;
        ctx.fillRect(mnx, mY - 435, 28, 435);
        ctx.fillStyle = pal.accentPrimary;
        ctx.fillRect(mnx - 5, mY - 345, 38, 8);
        drawBoundedGlow(ctx, mnx + 14, mY - 352, 2, 34, hexAlpha("#FDE68A", 0.32), hexAlpha(pal.accentPrimary, 0.08));
        ctx.fillStyle = pal.accentPrimary;
        ctx.beginPath();
        ctx.moveTo(mnx - 2, mY - 435);
        ctx.lineTo(mnx + 14, mY - 486);
        ctx.lineTo(mnx + 30, mY - 435);
        ctx.closePath();
        ctx.fill();
      }

      // Glowing golden arched Masjid windows with soft radial wall halos
      for (let w = -2; w <= 2; w++) {
        if (w === 0) continue;
        const winX = cx + w * 110;
        const winY = mY - 75;
        drawBoundedGlow(ctx, winX, winY, 4, 52, hexAlpha("#FDE68A", 0.28 + lightCue * 0.14), hexAlpha(pal.accentPrimary, 0.08));
        const wg = ctx.createLinearGradient(winX, winY - 42, winX, winY + 25);
        wg.addColorStop(0, hexAlpha("#FFFBEB", 0.88 + lightCue * 0.1));
        wg.addColorStop(1, hexAlpha("#F5B841", 0.72 + lightCue * 0.2));
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(winX, winY - 25, 16, Math.PI, 0);
        ctx.lineTo(winX + 16, winY + 25);
        ctx.lineTo(winX - 16, winY + 25);
        ctx.closePath();
        ctx.fill();
      }

      // Open Illuminated Central Portal pouring warm light across courtyard
      const openGlow = 0.75 + lightCue * 0.25 + sujoodCue * 0.15;
      drawBoundedGlow(ctx, cx, mY - 68, 12, 185, hexAlpha("#FFFBEB", 0.75 * openGlow), hexAlpha(pal.accentPrimary, 0.35 * openGlow));
      const portalG = ctx.createRadialGradient(cx, mY - 70, 8, cx, mY - 40, 115);
      portalG.addColorStop(0, "#FFFDF5");
      portalG.addColorStop(0.55, hexAlpha("#FDE68A", 0.94));
      portalG.addColorStop(1, hexAlpha("#E5A93B", 0.82));
      ctx.fillStyle = portalG;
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

      // Soft warm window reflection pools on polished courtyard marble
      ctx.globalCompositeOperation = "screen";
      for (let w = -2; w <= 2; w++) {
        if (w === 0) continue;
        const rx = cx + w * 116;
        const rGrad = ctx.createRadialGradient(rx, mY + 26, 4, rx, mY + 54, 72);
        rGrad.addColorStop(0, hexAlpha("#FDE68A", 0.16 * openGlow));
        rGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rGrad;
        ctx.fillRect(rx - 72, mY, 144, 130);
      }

      // 14-layer Gaussian-feathered doorway floor spill (ZERO sharp geometric trapezoid edges!)
      const masjidSpillSteps = 14;
      for (let s = 0; s < masjidSpillSteps; s++) {
        const u = s / (masjidSpillSteps - 1);
        const wMul = 1.65 - u * 1.15;
        const gaussW = Math.exp(-Math.pow((1 - u) * 1.85, 2));
        const aTop = (0.042 + 0.048 * gaussW) * openGlow;
        const aMid = aTop * 0.42;
        const spill = ctx.createLinearGradient(0, mY, 0, mY + 460);
        spill.addColorStop(0, hexAlpha("#FFF5D6", aTop));
        spill.addColorStop(0.45, hexAlpha("#F5C76B", aMid));
        spill.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spill;
        ctx.beginPath();
        ctx.moveTo(cx - 48 * wMul, mY);
        ctx.lineTo(cx + 48 * wMul, mY);
        ctx.lineTo(cx + 245 * wMul, mY + 460);
        ctx.lineTo(cx - 245 * wMul, mY + 460);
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

      // Flanking Andalusian Arched Colonnades on Left and Right sides (moonlit sandstone)
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.55);
      ctx.lineWidth = 2.6;
      for (const side of [-1, 1]) {
        const baseX = side === -1 ? 0 : W - 210;
        ctx.fillStyle = oklchMix(pal.midPlane, "#334155", 0.35);
        ctx.fillRect(baseX, hy - 340, 210, 355);
        for (let a = 0; a < 2; a++) {
          const ax = baseX + 52 + a * 96;
          ctx.fillStyle = oklchMix(pal.skyHorizon, "#1E3A8A", 0.45);
          ctx.beginPath();
          ctx.arc(ax, hy - 215, 34, Math.PI, 0);
          ctx.lineTo(ax + 34, hy - 15);
          ctx.lineTo(ax - 34, hy - 15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          drawBoundedGlow(ctx, ax, hy - 195, 2, 42, hexAlpha("#FEF3C7", 0.48));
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
      drawBoundedGlow(ctx, lx, ly, 12, 165 + lightCue * 55, hexAlpha("#E0F2FE", 0.72), hexAlpha(pal.celestialGlow, 0.26));
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.arc(lx, ly, 42, 0, Math.PI * 2);
      ctx.fill();

      // Misty soft far shoreline hills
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
      lake.addColorStop(0, oklchMix(pal.groundTop, "#0C4A6E", 0.35));
      lake.addColorStop(0.5, pal.groundTop);
      lake.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = lake;
      ctx.fillRect(0, hy, W, H - hy);

      // Soft vertical moon-reflection atmospheric shimmer column across lake (ZERO ladder-bar rectangles!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const lakeColG = ctx.createRadialGradient(lx, hy + 110, 12, lx, hy + 240, 290);
      lakeColG.addColorStop(0, hexAlpha("#E0F2FE", 0.34 + lightCue * 0.14));
      lakeColG.addColorStop(0.45, hexAlpha(pal.celestialGlow, 0.14));
      lakeColG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lakeColG;
      ctx.fillRect(lx - 290, hy, 580, Math.min(H - hy, 540));

      for (let s = 0; s < 22; s++) {
        const prog = s / 21;
        const sy = hy + 18 + Math.pow(prog, 1.38) * 520;
        const sw = (34 + prog * 175) * (0.72 + 0.28 * Math.sin(tSec * 2.1 + s * 1.45));
        const sx = lx + Math.sin(tSec * 1.35 + s * 0.85) * (8 + prog * 14);
        const shH = 1.6 + prog * 3.4;
        const aPeak = (0.42 - prog * 0.28) * (0.72 + 0.28 * Math.cos(tSec * 1.9 + s * 1.1));
        if (aPeak <= 0.02) continue;
        const rg = ctx.createLinearGradient(sx - sw * 0.5, sy, sx + sw * 0.5, sy);
        rg.addColorStop(0, "rgba(0,0,0,0)");
        rg.addColorStop(0.28, hexAlpha("#BAE6FD", aPeak * 0.55));
        rg.addColorStop(0.5, hexAlpha("#F0F9FF", aPeak));
        rg.addColorStop(0.72, hexAlpha("#BAE6FD", aPeak * 0.55));
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sw * 0.5, shH, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      // Expanding concentric ripples (constant phase rate + smooth sine onset/decay prevents cue rewind jitter)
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

      // 3 Floating Warm Bowl-Lanterns gently bobbing on foreground water
      for (const fl of [
        { x: cx + 190, y: hy + 270 },
        { x: cx + 65, y: hy + 345 },
        { x: cx - 220, y: hy + 310 },
      ]) {
        const bob = Math.sin(tSec * 2.1 + fl.x * 0.02) * 4;
        drawBoundedGlow(ctx, fl.x, fl.y + bob, 2, 54, hexAlpha("#FDE68A", 0.52), hexAlpha("#F59E0B", 0.2));
        ctx.fillStyle = "#451A03";
        ctx.beginPath();
        ctx.ellipse(fl.x, fl.y + bob + 4, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFBEB";
        ctx.beginPath();
        ctx.ellipse(fl.x, fl.y + bob - 4, 5, 7, 0, 0, Math.PI * 2);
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
      // Foreground moonlit stone ledge with subtle silver-blue rim & water contact shadow
      const ledgeSh = ctx.createRadialGradient(cx - 140, hy + 152, 18, cx - 140, hy + 152, 195);
      ledgeSh.addColorStop(0, "rgba(2, 6, 16, 0.72)");
      ledgeSh.addColorStop(1, "rgba(2, 6, 16, 0)");
      ctx.fillStyle = ledgeSh;
      ctx.fillRect(cx - 340, hy + 115, 390, 95);

      const ledgeG = ctx.createLinearGradient(cx - 260, hy + 72, cx - 80, hy + 165);
      ledgeG.addColorStop(0, "#1A2942");
      ledgeG.addColorStop(0.35, "#0E172A");
      ledgeG.addColorStop(1, "#050912");
      ctx.fillStyle = ledgeG;
      ctx.beginPath();
      ctx.moveTo(cx - 290, hy + 110);
      ctx.lineTo(cx - 20, hy + 72);
      ctx.lineTo(cx + 10, hy + 145);
      ctx.lineTo(cx - 310, hy + 165);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexAlpha("#BAE6FD", 0.34);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx - 286, hy + 110);
      ctx.lineTo(cx - 22, hy + 73);
      ctx.stroke();
      ctx.restore();

      drawActor(cx - 115, hy + 82, 1.04, waterCue);
      return true;
    }

    // =========================================================================
    // 9. MOUNTAIN FAJR SUNRISE — Steep Peaks, Ascending Sun & Dawn Summit Ledge
    // =========================================================================
    case "scene_mountain_fajr_sunrise": {
      const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
      drawPerspectiveSkyCore(ctx, beat, tSec, rig.camPanX);

      // Rising Golden Fajr Sun ascending smoothly from saddle crest with shot progress `p`
      const sunX = W * 0.5 - rig.camPanX * 0.16;
      const sunY = hy - 70 - p * 125 - lightCue * 45;
      const sunR = 62 + lightCue * 18;
      drawBoundedGlow(ctx, sunX, sunY, 16, 280 + lightCue * 75, hexAlpha("#FEF3C7", 0.85), hexAlpha(pal.accentPrimary, 0.36));

      // Diagonal Fajr sunbeams fanning across the alpine saddle
      ctx.save();
      const beamAlpha = 0.18 + p * 0.14 + lightCue * 0.22;
      for (let b = -3; b <= 3; b++) {
        ctx.fillStyle = hexAlpha(pal.accentWarm, beamAlpha * (1 - Math.abs(b) * 0.18));
        ctx.beginPath();
        ctx.moveTo(sunX - 18, sunY);
        ctx.lineTo(sunX + 18, sunY);
        ctx.lineTo(sunX + b * 170 + 75, hy + 30);
        ctx.lineTo(sunX + b * 170 - 75, hy + 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Steep Flanking Alpine Peaks framing central V-saddle
      const drawPeak = (pts: number[][], fillCol: string, rimCol: string) => {
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = rimCol;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      };
      drawPeak([[0, hy], [0, hy - 320], [265, hy - 390], [520, hy - 85], [520, hy]], pal.farHorizon, hexAlpha(pal.accentWarm, 0.35));
      drawPeak([[560, hy], [560, hy - 95], [840, hy - 375], [W, hy - 290], [W, hy]], pal.midPlane, hexAlpha(pal.accentWarm, 0.42));

      // Rocky Dark Basalt Foreground Summit Plateau filling lower third
      const rock = ctx.createLinearGradient(0, hy, 0, H);
      rock.addColorStop(0, pal.nearArchitecture);
      rock.addColorStop(0.5, pal.groundTop);
      rock.addColorStop(1, pal.groundBottom);
      ctx.fillStyle = rock;
      ctx.beginPath();
      ctx.moveTo(0, hy - 18);
      ctx.lineTo(310, hy + 26);
      ctx.lineTo(745, hy + 18);
      ctx.lineTo(W, hy - 22);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Dawn rim glow line along rocky summit edge
      ctx.strokeStyle = hexAlpha(pal.accentWarm, 0.55 + lightCue * 0.25);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, hy - 18);
      ctx.lineTo(310, hy + 26);
      ctx.lineTo(745, hy + 18);
      ctx.lineTo(W, hy - 22);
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

      // Graceful gently-swaying Oasis Date Palm silhouettes with arched tapered fronds
      ctx.save();
      for (let pIdx = 0; pIdx < 2; pIdx++) {
        const px = pIdx === 0 ? 842 : 898;
        const py = hy - 46;
        const palmH = pIdx === 0 ? 114 : 96;
        const sway = Math.sin(tSec * 1.45 + pIdx * 1.7) * (3.5 + windCue * 4.0);
        const topX = px + (pIdx === 0 ? 15 : 9) + sway;
        const topY = py - palmH;
        // Tapered curved trunk
        ctx.fillStyle = "#291408";
        ctx.beginPath();
        ctx.moveTo(px - 4.5, py);
        ctx.quadraticCurveTo(px + 4, py - palmH * 0.5, topX - 2.0, topY);
        ctx.lineTo(topX + 2.0, topY);
        ctx.quadraticCurveTo(px + 10, py - palmH * 0.5, px + 4.5, py);
        ctx.closePath();
        ctx.fill();

        // 7 naturally arching feathered palm fronds
        ctx.strokeStyle = "#291408";
        ctx.lineCap = "round";
        const frondAngles = [-2.55, -2.15, -1.75, -1.25, -0.78, -0.42, -0.08];
        for (let f = 0; f < frondAngles.length; f++) {
          const fa = frondAngles[f] + sway * 0.012;
          const flen = 34 + (f % 3) * 8;
          const midX = topX + Math.cos(fa) * flen * 0.55;
          const midY = topY + Math.sin(fa) * flen * 0.55 - 4;
          const tipX = topX + Math.cos(fa) * flen;
          const tipY = topY + Math.sin(fa) * flen + 11;
          ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.quadraticCurveTo(midX, midY, tipX, tipY);
          ctx.stroke();
        }
      }
      ctx.restore();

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

      // Soft multi-pass sunlit ridge crest glow (replaces harsh single wire line!)
      ctx.save();
      ctx.lineCap = "round";
      for (const pass of [
        { w: 12, a: 0.14 },
        { w: 5.5, a: 0.28 },
        { w: 2.0, a: 0.56 },
      ]) {
        ctx.strokeStyle = hexAlpha("#FDE68A", pass.a);
        ctx.lineWidth = pass.w;
        ctx.beginPath();
        ctx.moveTo(0, hy + 125);
        ctx.quadraticCurveTo(420, hy + 38, W, hy + 165);
        ctx.stroke();
      }
      ctx.restore();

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
