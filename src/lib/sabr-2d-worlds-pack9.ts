/**
 * SABR 2D LIVING WORLDS — PACK 9 (+24 Signature 60fps Salafi Halal Worlds -> 232 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 9 actions: carve_wooden_rahle, offer_warm_bread_basket,
 *        mend_stone_courtyard_wall, hoist_well_water_bucket, plus all prior actions) when
 *        `beat.action !== "symbolic_only"`, and automatically clearing to 0 human figures when
 *        `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Calligraphy Qalam Tracing Noor Arc, Locked Brass Padlock
 *        Unlatching to Fajr Rays, Single Seed Sprouting Through Dark Basalt, Stormy Waves Calming
 *        into Mirror Horizon, Autumn Leaves Drifting Around Evergreen Cedar, Ancient Noria
 *        Waterwheel Filling Golden Channels, Dark Cloud Veil Parting Over Full Moon, Stone
 *        Labyrinth Illuminating Straight Path, Forged Steel Quenched in Cool Basin, Twin Well
 *        Pulleys Lifting Pure Water, Broken Terracotta Shards Forming Mosaic Star, Coastal
 *        Stone Lighthouse Fresnel Beam Sweeping Night Sea).
 *
 * Strict Salafi Halal & Safe-Zone invariants:
 *   - 100% deterministic (0 Math.random(), flicker-free 60fps, 0 modulo jumps)
 *   - 0 facial features, 0 women, 0 animals/birds/fish/insects, 0 tasbih beads,
 *     0 Aladdin oil lamps/amulets, 0 musical instruments, 0 crosses/tombs,
 *     0 floating unanchored lanterns, 0 face-overlapping wisps
 *   - Dark top caption safe-zone band (y = 0..460) for crisp Bulgarian/Arabic typography
 */

import {
  computeSabrZeroSlipWalkPlacement,
  drawSabr2DStickman,
  isSabrWalkingAction,
  type Sabr2DActionId,
  type Sabr2DGarmentColor,
  type Sabr2DGarmentMode,
  type Sabr2DKufiColor,
  type Sabr2DPropId,
  type Sabr2DRenderStyle,
} from "./sabr-2d-stickman-rig";

const W = 1080;
const H = 1920;

export type Sabr2DPack9CharacterWorldId =
  | "sabr_bukhara_kalyan_brick_arcade_twilight"
  | "sabr_edirne_selimiye_marble_courtyard_rain"
  | "sabr_mostar_stone_arch_river_mist_dawn"
  | "sabr_tombouctou_sankore_earth_library_court"
  | "sabr_qatar_fanar_spiral_minaret_seafront"
  | "sabr_rhodope_trigrad_gorge_stone_bridge_fog"
  | "sabr_jerusalem_al_aqsa_olive_terrace_sunrise"
  | "sabr_aleppo_citadel_limestone_ramp_dusk"
  | "sabr_khiva_ichan_qala_turquoise_tower_lane"
  | "sabr_sarajevo_bascarsija_sebilj_lantern_evening"
  | "sabr_wadi_rum_red_sandstone_canyon_camp"
  | "sabr_malacca_straits_wooden_veranda_monsoon";

export type Sabr2DPack9SymbolicWorldId =
  | "sabr_calligraphy_reed_pen_tracing_noor_arc"
  | "sabr_locked_brass_padlock_opening_golden_rays"
  | "sabr_single_seed_sprouting_through_dark_rock"
  | "sabr_stormy_waves_calming_into_mirror_horizon"
  | "sabr_falling_autumn_leaves_revealing_evergreen_pine"
  | "sabr_ancient_waterwheel_turning_golden_channels"
  | "sabr_dark_cloud_veil_dissolving_over_full_moon"
  | "sabr_stone_labyrinth_illuminating_straight_path"
  | "sabr_forged_steel_quenched_rising_steam_glow"
  | "sabr_twin_buckets_well_rope_lifting_pure_water"
  | "sabr_broken_pottery_shards_forming_mosaic_star"
  | "sabr_lighthouse_fresnel_beam_sweeping_night_sea";

export type Sabr2DPack9WorldId =
  | Sabr2DPack9CharacterWorldId
  | Sabr2DPack9SymbolicWorldId;

export const SABR_2D_PACK9_CHARACTER_WORLDS: readonly Sabr2DPack9CharacterWorldId[] = [
  "sabr_bukhara_kalyan_brick_arcade_twilight",
  "sabr_edirne_selimiye_marble_courtyard_rain",
  "sabr_mostar_stone_arch_river_mist_dawn",
  "sabr_tombouctou_sankore_earth_library_court",
  "sabr_qatar_fanar_spiral_minaret_seafront",
  "sabr_rhodope_trigrad_gorge_stone_bridge_fog",
  "sabr_jerusalem_al_aqsa_olive_terrace_sunrise",
  "sabr_aleppo_citadel_limestone_ramp_dusk",
  "sabr_khiva_ichan_qala_turquoise_tower_lane",
  "sabr_sarajevo_bascarsija_sebilj_lantern_evening",
  "sabr_wadi_rum_red_sandstone_canyon_camp",
  "sabr_malacca_straits_wooden_veranda_monsoon",
] as const;

export const SABR_2D_PACK9_SYMBOLIC_WORLDS: readonly Sabr2DPack9SymbolicWorldId[] = [
  "sabr_calligraphy_reed_pen_tracing_noor_arc",
  "sabr_locked_brass_padlock_opening_golden_rays",
  "sabr_single_seed_sprouting_through_dark_rock",
  "sabr_stormy_waves_calming_into_mirror_horizon",
  "sabr_falling_autumn_leaves_revealing_evergreen_pine",
  "sabr_ancient_waterwheel_turning_golden_channels",
  "sabr_dark_cloud_veil_dissolving_over_full_moon",
  "sabr_stone_labyrinth_illuminating_straight_path",
  "sabr_forged_steel_quenched_rising_steam_glow",
  "sabr_twin_buckets_well_rope_lifting_pure_water",
  "sabr_broken_pottery_shards_forming_mosaic_star",
  "sabr_lighthouse_fresnel_beam_sweeping_night_sea",
] as const;

export const SABR_2D_PACK9_WORLDS: readonly Sabr2DPack9WorldId[] = [
  ...SABR_2D_PACK9_CHARACTER_WORLDS,
  ...SABR_2D_PACK9_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack9World(id: string): id is Sabr2DPack9WorldId {
  return (SABR_2D_PACK9_WORLDS as readonly string[]).includes(id);
}

export interface Pack9BeatActorContext {
  startSec: number;
  endSec: number;
  renderStyle: Sabr2DRenderStyle;
  action: Sabr2DActionId | "symbolic_only";
  prop: Sabr2DPropId;
  kufiColor: Sabr2DKufiColor;
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function fillSky(ctx: any, stops: Array<[number, string]>): void {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [pos, col] of stops) g.addColorStop(pos, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawNPointStarPath(
  ctx: any,
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  rot = 0,
): void {
  ctx.beginPath();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const ang = rot + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawPointedArchCutout(
  ctx: any,
  cx: number,
  baseY: number,
  halfW: number,
  archH: number,
): void {
  const topY = baseY - archH;
  const shoulderY = topY + archH * 0.36;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx - halfW, shoulderY);
  ctx.quadraticCurveTo(cx - halfW * 0.9, topY + archH * 0.1, cx, topY);
  ctx.quadraticCurveTo(cx + halfW * 0.9, topY + archH * 0.1, cx + halfW, shoulderY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
}

function drawHangingBrassLantern(
  ctx: any,
  x: number,
  topY: number,
  cordLen: number,
  scale: number,
  tSec: number,
  phase = 0,
): void {
  const sway = Math.sin(tSec * 1.45 + phase) * 7 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.2 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 128 * scale * (1 + Math.sin(tSec * 2.3 + phase) * 0.07);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 6, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 234, 166, 0.82)");
  g.addColorStop(0.48, "rgba(245, 182, 78, 0.28)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#261B12";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + 23 * scale, ly + 18 * scale);
  ctx.lineTo(lx + 19 * scale, ly + 60 * scale);
  ctx.lineTo(lx, ly + 76 * scale);
  ctx.lineTo(lx - 19 * scale, ly + 60 * scale);
  ctx.lineTo(lx - 23 * scale, ly + 18 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE79F";
  ctx.fillRect(lx - 10 * scale, ly + 22 * scale, 20 * scale, 32 * scale);
  ctx.strokeStyle = "#D9B15F";
  ctx.lineWidth = 2.2 * scale;
  ctx.strokeRect(lx - 10 * scale, ly + 22 * scale, 20 * scale, 32 * scale);
  ctx.restore();
}

function drawTopCaptionProtectionVeil(ctx: any, baseHex = "#060B16", maxAlpha = 0.8): void {
  const veil = ctx.createLinearGradient(0, 0, 0, 560);
  veil.addColorStop(0, baseHex);
  veil.addColorStop(0.42, baseHex);
  veil.addColorStop(0.74, `rgba(6, 11, 22, ${(maxAlpha * 0.56).toFixed(3)})`);
  veil.addColorStop(1, "rgba(6, 11, 22, 0)");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, 560);
}

function drawStarfield(
  ctx: any,
  seed: number,
  tSec: number,
  count: number,
  maxY: number,
  tint = "#FEF3C7",
): void {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = seeded01(seed, i * 3) * W;
    const sy = 50 + seeded01(seed, i * 3 + 1) * (maxY - 50);
    const r = 1.2 + seeded01(seed, i * 3 + 2) * 2.1;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * (1.4 + (i % 5) * 0.45) + i * 1.9));
    ctx.globalAlpha = tw * 0.82;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPack9Hero(
  ctx: any,
  beat: Pack9BeatActorContext | undefined,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  stage: {
    baseX: number;
    floorY: number;
    scale: number;
    facing: 1 | -1;
    garmentColor: Sabr2DGarmentColor;
    garmentMode: Sabr2DGarmentMode;
    drawReflection?: boolean;
    minX?: number;
    maxX?: number;
  },
): void {
  if (!beat || beat.action === "symbolic_only") return;

  let actorX = stage.baseX;
  let walkCycle: number | undefined;
  if (isSabrWalkingAction(beat.action)) {
    const dur = Math.max(1.6, beat.endSec - beat.startSec);
    const wp = computeSabrZeroSlipWalkPlacement({
      baseX: stage.baseX,
      progress01,
      beatDurationSec: dur,
      scale: stage.scale,
      facing: stage.facing,
      action: beat.action,
      minX: stage.minX ?? 210,
      maxX: stage.maxX ?? 820,
    });
    actorX = wp.x;
    walkCycle = wp.walkCycle;
  }

  ctx.save();
  ctx.fillStyle = "rgba(4, 8, 16, 0.44)";
  ctx.beginPath();
  ctx.ellipse(actorX, stage.floorY + 4, 72 * stage.scale, 15 * stage.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawSabr2DStickman(ctx, {
    x: actorX,
    floorY: stage.floorY,
    scale: stage.scale,
    facing: stage.facing,
    tSec,
    beatProgress01: progress01,
    style: beat.renderStyle,
    action: beat.action,
    prop: beat.prop,
    kufiColor: beat.kufiColor,
    garmentColor: stage.garmentColor,
    garmentMode: stage.garmentMode,
    voiceEnergy,
    walkCycle,
    drawReflection: stage.drawReflection ?? false,
  });
}

export function renderSabr2DPack9World(
  ctx: any,
  worldId: Sabr2DPack9WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 233,
  beat?: Pack9BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_bukhara_kalyan_brick_arcade_twilight") {
    // Bukhara Kalyan baked-terracotta brickwork courtyard arcade & stepped conical minaret under cobalt dusk
    fillSky(ctx, [
      [0, "#090F24"],
      [0.34, "#1C294E"],
      [0.64, "#7C4534"],
      [0.84, "#D68A4C"],
      [1, "#1D130E"],
    ]);
    drawStarfield(ctx, seed + 11, tSec, 36, 780, "#FDE68A");
    ctx.save();
    const floorY = 1444;

    // Monumental tapered Kalyan baked-brick minaret with turquoise band
    ctx.fillStyle = "#A96E47";
    ctx.beginPath();
    ctx.moveTo(748, 520);
    ctx.lineTo(836, 520);
    ctx.lineTo(874, 1140);
    ctx.lineTo(710, 1140);
    ctx.closePath();
    ctx.fill();

    // Decorative baked-brick geometric chevron bands & turquoise glazed collar
    ctx.fillStyle = "#16838A";
    ctx.fillRect(739, 578, 106, 28);
    ctx.fillStyle = "#7D482A";
    for (let b = 0; b < 6; b++) {
      const by = 640 + b * 74;
      ctx.fillRect(728 - b * 2, by, 128 + b * 4, 14);
    }
    // Lantern crown gallery on top of minaret
    ctx.fillStyle = "#C98B5E";
    ctx.fillRect(732, 480, 120, 44);
    ctx.fillStyle = "#FEF0B4";
    for (let k = 0; k < 4; k++) {
      ctx.fillRect(746 + k * 26, 492, 12, 24);
    }

    // Terracotta triple-iwan courtyard wall & deep shaded arches
    ctx.fillStyle = "#8C5434";
    ctx.fillRect(0, 820, W, floorY - 820);
    for (const ax of [190, 540, 890]) {
      ctx.fillStyle = "#1F1412";
      drawPointedArchCutout(ctx, ax, floorY, 132, 495);
      ctx.fill();
      ctx.strokeStyle = "#1E8E99";
      ctx.lineWidth = 8;
      drawPointedArchCutout(ctx, ax, floorY, 144, 512);
      ctx.stroke();
    }

    // Grounded hanging courtyard brass lanterns anchored to arches
    drawHangingBrassLantern(ctx, 190, 932, 82, 0.9, tSec, 0.3);
    drawHangingBrassLantern(ctx, 890, 932, 82, 0.9, tSec, 2.2);

    // Warm brick-paved courtyard floor with geometric perspective grid
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#6E4129");
    floorG.addColorStop(1, "#23140D");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(255, 224, 166, 0.16)";
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * 110, floorY);
      ctx.lineTo(W * 0.5 + i * 260, H);
      ctx.stroke();
    }
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#090F24", 0.8);
    return;
  }

  if (worldId === "sabr_edirne_selimiye_marble_courtyard_rain") {
    // Classical Ottoman marble colonnade with soft rain streaks & wet reflective flagstone shimmer
    fillSky(ctx, [
      [0, "#09111E"],
      [0.36, "#1E3048"],
      [0.68, "#4A6178"],
      [0.88, "#7B93A8"],
      [1, "#18212C"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant cascading lead-clad Ottoman domes & slender pencil minarets
    ctx.fillStyle = "#33475B";
    ctx.beginPath();
    ctx.arc(540, 880, 230, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#2A3B4C";
    ctx.beginPath();
    ctx.arc(280, 940, 120, Math.PI, 0);
    ctx.arc(800, 940, 120, Math.PI, 0);
    ctx.fill();
    for (const mx of [170, 910]) {
      ctx.fillStyle = "#485E74";
      ctx.fillRect(mx - 14, 520, 28, 430);
      ctx.beginPath();
      ctx.moveTo(mx - 16, 520);
      ctx.lineTo(mx, 448);
      ctx.lineTo(mx + 16, 520);
      ctx.closePath();
      ctx.fill();
    }

    // Pale-grey and cream alternating marble arcade pillars
    ctx.fillStyle = "#C7D2DC";
    ctx.fillRect(0, 915, W, 55);
    for (let i = 0; i < 4; i++) {
      const px = 110 + i * 286;
      ctx.fillStyle = "#D8E0E8";
      ctx.fillRect(px - 22, 965, 44, floorY - 965);
      ctx.fillStyle = "#9AAAB8";
      ctx.fillRect(px - 32, 955, 64, 24);
      ctx.fillRect(px - 32, floorY - 26, 64, 26);
    }

    // Warm anchored courtyard colonnade lanterns casting reflections onto wet marble
    drawHangingBrassLantern(ctx, 253, 965, 76, 0.88, tSec, 0.7);
    drawHangingBrassLantern(ctx, 826, 965, 76, 0.88, tSec, 2.5);

    // Wet polished marble courtyard with golden lantern shimmer reflections
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#394B5E");
    floorG.addColorStop(0.45, "#233241");
    floorG.addColorStop(1, "#121A24");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);

    for (const rx of [253, 826]) {
      const rg = ctx.createRadialGradient(rx, floorY + 95, 12, rx, floorY + 95, 130 * pulse);
      rg.addColorStop(0, "rgba(255, 224, 146, 0.34)");
      rg.addColorStop(1, "rgba(255, 224, 146, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(rx - 140, floorY, 280, 220);
    }

    // Smooth continuous diagonal raindrop streaks (periodic sinusoidal phase — 0 modulo jump!)
    ctx.strokeStyle = "rgba(219, 234, 254, 0.24)";
    ctx.lineWidth = 2;
    for (let r = 0; r < 42; r++) {
      const baseRx = seeded01(seed + 7, r * 2) * (W + 160) - 80;
      const speed = 420 + (r % 5) * 75;
      const yFrac = (((seeded01(seed + 7, r * 2 + 1) + tSec * (speed / 1200)) % 1) + 1) % 1;
      const ry = 480 + yFrac * (floorY - 460);
      const alpha = Math.sin(yFrac * Math.PI) * 0.35;
      ctx.strokeStyle = `rgba(219, 234, 254, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(baseRx, ry);
      ctx.lineTo(baseRx - 14, ry + 42);
      ctx.stroke();
    }
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 540,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });
    drawTopCaptionProtectionVeil(ctx, "#09111E", 0.8);
    return;
  }

  if (worldId === "sabr_mostar_stone_arch_river_mist_dawn") {
    // Iconic single-span Mostar limestone arch bridge over glowing emerald river mist at golden dawn
    fillSky(ctx, [
      [0, "#0B1628"],
      [0.36, "#1E3A5F"],
      [0.64, "#3B827C"],
      [0.84, "#F2C584"],
      [1, "#122B29"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant karst limestone hills framing emerald Neretva gorge
    ctx.fillStyle = "#1D3B46";
    ctx.beginPath();
    ctx.moveTo(0, 1140);
    ctx.quadraticCurveTo(220, 760, 440, 1020);
    ctx.lineTo(440, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 1120);
    ctx.quadraticCurveTo(840, 730, 620, 1010);
    ctx.lineTo(620, floorY);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Sunlit golden dawn mist rising cleanly through the arch center
    const mistG = ctx.createRadialGradient(540, 1060, 20, 540, 1060, 360 * pulse);
    mistG.addColorStop(0, "rgba(254, 240, 192, 0.72)");
    mistG.addColorStop(0.55, "rgba(94, 234, 212, 0.24)");
    mistG.addColorStop(1, "rgba(94, 234, 212, 0)");
    ctx.fillStyle = mistG;
    ctx.beginPath();
    ctx.arc(540, 1060, 360 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Emerald river below the high pointed arch bridge
    const riverG = ctx.createLinearGradient(0, 1160, 0, floorY);
    riverG.addColorStop(0, "#14746F");
    riverG.addColorStop(1, "#0B3B3B");
    ctx.fillStyle = riverG;
    ctx.fillRect(0, 1160, W, floorY - 1160);

    // Gentle shimmering river surface ripples
    ctx.strokeStyle = "rgba(254, 243, 199, 0.34)";
    ctx.lineWidth = 3;
    for (let w = 0; w < 9; w++) {
      const wy = 1190 + w * 26;
      const wx = 300 + Math.sin(tSec * 1.4 + w * 1.3) * 48;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 240 - w * 14, wy);
      ctx.stroke();
    }

    // Iconic high peaked Ottoman limestone bridge arch & twin flanking stone towers
    ctx.fillStyle = "#D6CEBE";
    ctx.beginPath();
    ctx.moveTo(120, 1190);
    ctx.lineTo(120, 975);
    ctx.lineTo(540, 845);
    ctx.lineTo(960, 975);
    ctx.lineTo(960, 1190);
    ctx.lineTo(800, 1190);
    ctx.quadraticCurveTo(790, 970, 540, 915);
    ctx.quadraticCurveTo(290, 970, 280, 1190);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#9E9584";
    ctx.fillRect(65, 860, 130, 340);
    ctx.fillRect(885, 860, 130, 340);

    // Foreground grounded riverside cobble terrace parapet
    ctx.fillStyle = "#48423B";
    ctx.fillRect(0, floorY - 76, W, 24);
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#635C52");
    floorG.addColorStop(1, "#25211D");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 380,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "travel_tunic",
    });
    drawTopCaptionProtectionVeil(ctx, "#0B1628", 0.8);
    return;
  }

  if (worldId === "sabr_tombouctou_sankore_earth_library_court") {
    // Timbuktu Sankore terracotta earthen scholar courtyard with projecting cedar toron beams
    fillSky(ctx, [
      [0, "#120D1E"],
      [0.35, "#3E263B"],
      [0.66, "#B9643B"],
      [0.86, "#F3B56E"],
      [1, "#2B180F"],
    ]);
    drawStarfield(ctx, seed + 23, tSec, 28, 720, "#FDE68A");
    ctx.save();
    const floorY = 1444;

    // Warm Saharan ochre pyramidal earthen sanctuary tower with projecting wooden toron beams
    ctx.fillStyle = "#A4653E";
    ctx.beginPath();
    ctx.moveTo(430, 565);
    ctx.lineTo(650, 565);
    ctx.lineTo(725, 1140);
    ctx.lineTo(355, 1140);
    ctx.closePath();
    ctx.fill();

    // Projecting dark cedar toron timber perches
    ctx.fillStyle = "#3E2415";
    for (let row = 0; row < 6; row++) {
      const ty = 635 + row * 72;
      for (let col = 0; col < 4; col++) {
        const tx = 415 - row * 7 + col * 68;
        ctx.fillRect(tx, ty, 38, 10);
      }
    }

    // Earthen buttressed library courtyard walls & deep cool manuscript niches
    ctx.fillStyle = "#8C5130";
    ctx.fillRect(0, 950, W, floorY - 950);
    for (const bx of [80, 260, 820, 1000]) {
      ctx.fillStyle = "#B67349";
      ctx.beginPath();
      ctx.moveTo(bx - 36, floorY);
      ctx.lineTo(bx - 24, 880);
      ctx.lineTo(bx, 835);
      ctx.lineTo(bx + 24, 880);
      ctx.lineTo(bx + 36, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Warm recessed arched manuscript doorway
    ctx.fillStyle = "#24140D";
    drawPointedArchCutout(ctx, 540, floorY, 130, 390);
    ctx.fill();
    // Warm candlelight spilling cleanly from open library study hall
    const studyGlow = ctx.createRadialGradient(540, floorY - 120, 16, 540, floorY - 120, 220 * pulse);
    studyGlow.addColorStop(0, "rgba(253, 224, 138, 0.45)");
    studyGlow.addColorStop(1, "rgba(253, 224, 138, 0)");
    ctx.fillStyle = studyGlow;
    ctx.fillRect(360, floorY - 360, 360, 360);

    // Packed-earth courtyard floor with woven reed mat edge
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#7C4B2C");
    floorG.addColorStop(1, "#2A170D");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#120D1E", 0.8);
    return;
  }

  if (worldId === "sabr_qatar_fanar_spiral_minaret_seafront") {
    // Limestone spiral minaret silhouette & calm turquoise gulf seafront promenade at twilight
    fillSky(ctx, [
      [0, "#05101F"],
      [0.36, "#0E2942"],
      [0.68, "#1E5F74"],
      [0.86, "#E3B87B"],
      [1, "#0B1A26"],
    ]);
    drawStarfield(ctx, seed + 37, tSec, 34, 760, "#E0F2FE");
    ctx.save();
    const floorY = 1446;

    // Sculpted spiral limestone minaret across calm bay water
    for (let tier = 0; tier < 6; tier++) {
      const tw = 190 - tier * 24;
      const th = 72;
      const ty = 1040 - tier * 68;
      ctx.fillStyle = tier % 2 === 0 ? "#E7D9C1" : "#D4C2A5";
      ctx.fillRect(740 - tw * 0.5, ty, tw, th);
      ctx.fillStyle = "#B8A17D";
      ctx.fillRect(740 - tw * 0.5, ty + th - 10, tw, 10);
    }
    // Delicate crescent finial crowning the spiral minaret
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(740, 632);
    ctx.lineTo(740, 588);
    ctx.stroke();

    // Calm turquoise Gulf sea reflecting golden sunset & tower shimmer
    const seaG = ctx.createLinearGradient(0, 1110, 0, floorY);
    seaG.addColorStop(0, "#165A6D");
    seaG.addColorStop(1, "#0A2A38");
    ctx.fillStyle = seaG;
    ctx.fillRect(0, 1110, W, floorY - 1110);

    ctx.fillStyle = "rgba(253, 230, 138, 0.25)";
    for (let s = 0; s < 10; s++) {
      const sy = 1130 + s * 28;
      const sw = 110 - s * 6 + Math.sin(tSec * 2 + s) * 18;
      ctx.fillRect(740 - sw * 0.5, sy, sw, 5);
    }

    // Limestone geometric mashrabiya promenade balustrade on foreground quay
    ctx.fillStyle = "#C9BEA9";
    ctx.fillRect(0, floorY - 110, W, 18);
    for (let p = 60; p < W; p += 120) {
      ctx.fillStyle = "#B6AA94";
      ctx.fillRect(p - 12, floorY - 94, 24, 94);
    }

    // Clean pale-travertine corniche promenade
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#A99F8C");
    floorG.addColorStop(1, "#3A362E");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#05101F", 0.8);
    return;
  }

  if (worldId === "sabr_rhodope_trigrad_gorge_stone_bridge_fog") {
    // Bulgarian Rhodope sheer limestone canyon walls, spruce pines & arched stone footbridge in morning fog
    fillSky(ctx, [
      [0, "#0A1419"],
      [0.36, "#1B333B"],
      [0.68, "#4D787D"],
      [0.88, "#D4E8DF"],
      [1, "#13211E"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Volumetric dawn sunshafts pouring down between sheer canyon cliffs
    const beamShift = Math.sin(tSec * 0.65) * 28;
    const beamG = ctx.createLinearGradient(460, 440, 560, floorY);
    beamG.addColorStop(0, "rgba(254, 249, 195, 0.34)");
    beamG.addColorStop(1, "rgba(254, 249, 195, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(410 + beamShift, 440);
    ctx.lineTo(660 + beamShift, 440);
    ctx.lineTo(820 + beamShift, floorY);
    ctx.lineTo(250 + beamShift, floorY);
    ctx.closePath();
    ctx.fill();

    // Towering sheer left & right limestone gorge walls
    ctx.fillStyle = "#24353A";
    ctx.beginPath();
    ctx.moveTo(0, 460);
    ctx.lineTo(310, 560);
    ctx.lineTo(250, 920);
    ctx.lineTo(355, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 460);
    ctx.lineTo(760, 580);
    ctx.lineTo(820, 910);
    ctx.lineTo(725, floorY);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Dark evergreen Rhodope spruce pine silhouettes perched on cliff ledges
    ctx.fillStyle = "#122620";
    for (const [px, py, ph] of [
      [140, 1180, 210],
      [250, 1240, 175],
      [830, 1230, 185],
      [940, 1160, 225],
    ]) {
      ctx.beginPath();
      ctx.moveTo(px, py - ph);
      ctx.lineTo(px + ph * 0.34, py);
      ctx.lineTo(px - ph * 0.34, py);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded arched Rhodope river-stone bridge deck & low dry-stone parapet
    ctx.fillStyle = "#556063";
    ctx.fillRect(0, floorY - 82, W, 82);
    ctx.fillStyle = "#3E484B";
    ctx.fillRect(0, floorY - 94, W, 18);

    // Mountain cobble bridge floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#4B5558");
    floorG.addColorStop(1, "#181E20");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "travel_tunic",
    });
    drawTopCaptionProtectionVeil(ctx, "#0A1419", 0.82);
    return;
  }

  if (worldId === "sabr_jerusalem_al_aqsa_olive_terrace_sunrise") {
    // Ancient gnarled olive trees, cypresses & sunlit pale limestone terrace steps at sunrise
    fillSky(ctx, [
      [0, "#10162B"],
      [0.34, "#354168"],
      [0.64, "#C57C47"],
      [0.86, "#FCE0A2"],
      [1, "#2A2419"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Radiant sunrise glow behind distant limestone sanctuary dome & arcade
    const sunG = ctx.createRadialGradient(690, 990, 22, 690, 990, 380 * pulse);
    sunG.addColorStop(0, "rgba(255, 246, 206, 0.85)");
    sunG.addColorStop(0.5, "rgba(245, 185, 86, 0.32)");
    sunG.addColorStop(1, "rgba(245, 185, 86, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(690, 990, 380 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Distant serene golden limestone dome & arched colonnade silhouette
    ctx.fillStyle = "#D4A446";
    ctx.beginPath();
    ctx.arc(690, 985, 118, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#C6B69C";
    ctx.fillRect(545, 985, 290, 175);

    // Classic Jerusalem pale-honey limestone terrace arcade (Qanatir)
    ctx.fillStyle = "#DFD1B8";
    ctx.fillRect(0, 1085, W, 38);
    for (const ax of [190, 410, 630, 850]) {
      ctx.fillStyle = "#C8B79A";
      ctx.fillRect(ax - 18, 1120, 36, floorY - 1120);
    }

    // Ancient gnarled olive tree silhouette on left framing the terrace
    ctx.fillStyle = "#3B2D20";
    ctx.beginPath();
    ctx.moveTo(85, floorY);
    ctx.quadraticCurveTo(105, 1220, 130, 1020);
    ctx.lineTo(175, 1020);
    ctx.quadraticCurveTo(155, 1220, 165, floorY);
    ctx.closePath();
    ctx.fill();
    const sway = Math.sin(tSec * 1.1) * 7;
    ctx.fillStyle = "#4A6142";
    ctx.beginPath();
    ctx.arc(145 + sway, 955, 125, 0, Math.PI * 2);
    ctx.arc(245 + sway * 0.7, 995, 92, 0, Math.PI * 2);
    ctx.fill();

    // Honey-limestone flagstone terrace floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#C4B193");
    floorG.addColorStop(1, "#41372A");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 460,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#10162B", 0.8);
    return;
  }

  if (worldId === "sabr_aleppo_citadel_limestone_ramp_dusk") {
    // Monumental stepped limestone citadel ramp & fortified arched gate under amber-violet dusk
    fillSky(ctx, [
      [0, "#100E24"],
      [0.36, "#32264A"],
      [0.66, "#9A5344"],
      [0.86, "#E39B62"],
      [1, "#221814"],
    ]);
    drawStarfield(ctx, seed + 53, tSec, 30, 740, "#FEF3C7");
    ctx.save();
    const floorY = 1446;

    // Towering golden-ochre citadel keep & crenellated limestone bastions
    ctx.fillStyle = "#A99373";
    ctx.fillRect(210, 680, 660, floorY - 680);
    // Battlement crenels along top parapet
    for (let cx = 210; cx <= 830; cx += 52) {
      ctx.fillRect(cx, 646, 30, 38);
    }

    // Monumental pointed fortified stone gatehouse arch
    ctx.fillStyle = "#2A1F1B";
    drawPointedArchCutout(ctx, 540, floorY, 155, 520);
    ctx.fill();
    ctx.strokeStyle = "#D4B88F";
    ctx.lineWidth = 12;
    drawPointedArchCutout(ctx, 540, floorY, 166, 536);
    ctx.stroke();

    // Warm torch/lantern sconces grounded on stone gate piers (no floating lamps!)
    for (const sx of [320, 760]) {
      ctx.fillStyle = "#3D2B1F";
      ctx.fillRect(sx - 10, 1140, 20, 62);
      const sg = ctx.createRadialGradient(sx, 1126, 6, sx, 1126, 110 * pulse);
      sg.addColorStop(0, "rgba(255, 224, 130, 0.85)");
      sg.addColorStop(1, "rgba(255, 224, 130, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, 1126, 110 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stepped limestone approach bridge floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#8B785E");
    floorG.addColorStop(1, "#2B2219");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#100E24", 0.8);
    return;
  }

  if (worldId === "sabr_khiva_ichan_qala_turquoise_tower_lane") {
    // Khiva Ichan Qala earthen lane crowned by the striped turquoise-glazed Kalta Minor tower
    fillSky(ctx, [
      [0, "#081422"],
      [0.36, "#15364E"],
      [0.68, "#387E8C"],
      [0.88, "#E8C391"],
      [1, "#241911"],
    ]);
    drawStarfield(ctx, seed + 61, tSec, 26, 720, "#E0F2FE");
    ctx.save();
    const floorY = 1444;

    // Iconic wide turquoise-striped Kalta Minor ceramic tower
    ctx.fillStyle = "#0F766E";
    ctx.beginPath();
    ctx.moveTo(640, 620);
    ctx.lineTo(860, 620);
    ctx.lineTo(895, 1180);
    ctx.lineTo(605, 1180);
    ctx.closePath();
    ctx.fill();
    // Alternating glazed teal, cobalt & cream ceramic rings
    const bandColors = ["#2DD4BF", "#1D4ED8", "#FDE68A", "#0D9488", "#38BDF8"];
    for (let b = 0; b < 9; b++) {
      ctx.fillStyle = bandColors[b % bandColors.length];
      ctx.fillRect(625 - b * 2, 650 + b * 54, 250 + b * 4, 20);
    }

    // Carved elm wooden colonnade veranda on left & mudbrick courtyard wall
    ctx.fillStyle = "#C29B6F";
    ctx.fillRect(0, 960, 560, floorY - 960);
    ctx.fillStyle = "#4A2E1B";
    ctx.fillRect(0, 945, 580, 26);
    for (const px of [120, 320, 520]) {
      ctx.fillStyle = "#5C3A21";
      ctx.fillRect(px - 16, 970, 32, floorY - 970);
      ctx.fillStyle = "#8C5E3C";
      ctx.fillRect(px - 26, floorY - 34, 52, 34);
    }

    // Sun-baked ochre brick courtyard lane
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#9E784F");
    floorG.addColorStop(1, "#2F2114");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 400,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#081422", 0.8);
    return;
  }

  if (worldId === "sabr_sarajevo_bascarsija_sebilj_lantern_evening") {
    // Balkan Ottoman octagonal carved-wood Sebilj fountain pavilion & stone cobble square at twilight
    fillSky(ctx, [
      [0, "#0A1021"],
      [0.36, "#1B2848"],
      [0.68, "#474A6E"],
      [0.88, "#C78D60"],
      [1, "#181519"],
    ]);
    drawStarfield(ctx, seed + 71, tSec, 32, 740, "#FEF3C7");
    ctx.save();
    const floorY = 1446;

    // Warm copper-and-slate rooftops of old Baščaršija bazaar along sides
    ctx.fillStyle = "#2E2930";
    ctx.fillRect(0, 980, 290, floorY - 980);
    ctx.fillRect(790, 980, 290, floorY - 980);
    ctx.fillStyle = "#5C3D2E";
    ctx.beginPath();
    ctx.moveTo(0, 980);
    ctx.lineTo(320, 980);
    ctx.lineTo(250, 880);
    ctx.lineTo(0, 880);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 980);
    ctx.lineTo(760, 980);
    ctx.lineTo(830, 880);
    ctx.lineTo(W, 880);
    ctx.closePath();
    ctx.fill();

    // Iconic octagonal carved-wood & lead-domed Sebilj drinking fountain in square center
    ctx.fillStyle = "#5B6470";
    ctx.beginPath();
    ctx.arc(650, 930, 125, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#7D5233";
    ctx.fillRect(510, 930, 280, 44);
    ctx.fillStyle = "#B8A992";
    ctx.fillRect(545, 974, 210, floorY - 974);
    ctx.fillStyle = "#3E2617";
    drawPointedArchCutout(ctx, 650, floorY - 120, 62, 220);
    ctx.fill();
    // Gentle clear water stream into stone basin
    ctx.fillStyle = "#93C5FD";
    ctx.fillRect(646, floorY - 165, 8, 95);
    ctx.fillStyle = "#8C7D68";
    ctx.fillRect(595, floorY - 78, 110, 78);

    // Warm anchored wrought-iron street lanterns flanking the square
    drawHangingBrassLantern(ctx, 220, 980, 68, 0.85, tSec, 0.4);
    drawHangingBrassLantern(ctx, 860, 980, 68, 0.85, tSec, 2.0);

    // Cobblestone evening square floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#4E4A4B");
    floorG.addColorStop(1, "#1C1A1E");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#0A1021", 0.8);
    return;
  }

  if (worldId === "sabr_wadi_rum_red_sandstone_canyon_camp") {
    // Towering crimson sandstone monoliths under deep starry night & warm camp ember glow
    fillSky(ctx, [
      [0, "#050714"],
      [0.36, "#141634"],
      [0.68, "#4A232B"],
      [0.88, "#8F3E31"],
      [1, "#1B0C0A"],
    ]);
    drawStarfield(ctx, seed + 83, tSec, 48, 860, "#FEF3C7");
    ctx.save();
    const floorY = 1448;

    // Towering red sandstone mesas framing dark night canyon sky
    ctx.fillStyle = "#6B2E26";
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(240, 680);
    ctx.lineTo(315, 1020);
    ctx.lineTo(390, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#5A2520";
    ctx.beginPath();
    ctx.moveTo(W, 590);
    ctx.lineTo(800, 650);
    ctx.lineTo(740, 1030);
    ctx.lineTo(670, floorY);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded low Bedouin copper ember brazier on right (strictly clear of hero)
    const fireBreath = 0.9 + Math.sin(tSec * 4.4) * 0.14 + Math.cos(tSec * 6.9) * 0.05;
    const fireGlow = ctx.createRadialGradient(780, floorY - 40, 10, 780, floorY - 40, 250 * pulse * fireBreath);
    fireGlow.addColorStop(0, `rgba(255, 204, 114, ${(0.78 * fireBreath).toFixed(3)})`);
    fireGlow.addColorStop(0.5, `rgba(234, 88, 12, ${(0.29 * fireBreath).toFixed(3)})`);
    fireGlow.addColorStop(1, "rgba(234, 88, 12, 0)");
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(780, floorY - 40, 250 * pulse * fireBreath, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2E1C17";
    ctx.fillRect(725, floorY - 48, 110, 48);
    ctx.fillStyle = "#FB923C";
    ctx.beginPath();
    ctx.ellipse(780, floorY - 50, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising copper brazier embers with smooth sine-envelope fade (0% wrap snap!)
    for (let e = 0; e < 14; e++) {
      const eu = ((tSec * (0.35 + (e % 4) * 0.07) + e / 14) % 1 + 1) % 1;
      const ex = 780 + Math.sin(tSec * 2.5 + e * 1.8) * (20 + eu * 40);
      const ey = floorY - 58 - eu * 310;
      const ea = Math.sin(eu * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(255, 214, 126, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.0 + (1 - eu) * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crimson desert sand floor & grounded woven burgundy wool carpet
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#7C3628");
    floorG.addColorStop(1, "#260F0B");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#5C1B24";
    ctx.fillRect(220, floorY + 8, 420, 42);
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(220, floorY + 14, 420, 5);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 420,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "travel_tunic",
    });
    drawTopCaptionProtectionVeil(ctx, "#050714", 0.82);
    return;
  }

  if (worldId === "sabr_malacca_straits_wooden_veranda_monsoon") {
    // Calm teakwood stilted coastal veranda overlooking turquoise strait & gentle monsoon horizon
    fillSky(ctx, [
      [0, "#07141C"],
      [0.36, "#133443"],
      [0.68, "#296A73"],
      [0.88, "#94D2C7"],
      [1, "#122426"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant calm tropical sea & soft monsoon horizon mist
    const seaG = ctx.createLinearGradient(0, 1080, 0, floorY);
    seaG.addColorStop(0, "#1A6B72");
    seaG.addColorStop(1, "#0B3238");
    ctx.fillStyle = seaG;
    ctx.fillRect(0, 1080, W, floorY - 1080);

    // Swaying coastal palm fronds framing the upper corners
    const palmSway = Math.sin(tSec * 1.35) * 14;
    ctx.strokeStyle = "#16382E";
    ctx.lineWidth = 14;
    for (let f = 0; f < 4; f++) {
      ctx.beginPath();
      ctx.moveTo(0, 660 + f * 35);
      ctx.quadraticCurveTo(180 + palmSway, 620 + f * 30, 310 + palmSway, 740 + f * 52);
      ctx.stroke();
    }

    // Carved teakwood veranda roof eaves, posts & balustrade
    ctx.fillStyle = "#3E2516";
    ctx.fillRect(0, 520, W, 44);
    ctx.fillRect(100, 560, 36, floorY - 560);
    ctx.fillRect(944, 560, 36, floorY - 560);
    ctx.fillStyle = "#593620";
    ctx.fillRect(100, floorY - 135, 880, 22);
    for (let b = 180; b <= 900; b += 80) {
      ctx.fillRect(b - 8, floorY - 114, 16, 114);
    }

    // Anchored warm teak-eave brass veranda lantern
    drawHangingBrassLantern(ctx, 820, 564, 96, 0.92, tSec, 1.1);

    // Warm oiled hardwood veranda deck planks
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#6E4326");
    floorG.addColorStop(1, "#24140B");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack9Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#07141C", 0.8);
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR WORLDS (0 HUMANS, 0 ANIMALS)
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_calligraphy_reed_pen_tracing_noor_arc") {
    // Sculpted bamboo qalam reed pen gliding smoothly along a luminous golden geometric arc over midnight stars
    fillSky(ctx, [
      [0, "#050814"],
      [0.45, "#0D1630"],
      [0.82, "#1C2748"],
      [1, "#070B16"],
    ]);
    drawStarfield(ctx, seed + 101, tSec, 44, 1520, "#FDE68A");
    ctx.save();
    const p = smoothstep01(progress01);

    // Subtle sacred parchment manuscript circle framing center stage
    const cx = W * 0.5;
    const cy = 1040;
    ctx.strokeStyle = "rgba(250, 204, 21, 0.22)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 340, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 290, 0, Math.PI * 2);
    ctx.stroke();

    // Progressive luminous calligraphic ribbon sweep from left to right (exact fractional tip = 0px quantized jump!)
    const steps = 64;
    const exactF = 0.12 + 0.88 * p;
    const drawSteps = Math.max(2, Math.floor(steps * exactF));
    const ribbonPt = (f: number) => ({
      x: 190 + f * 700,
      y: cy + Math.sin(f * Math.PI * 2.2) * 145 - Math.cos(f * Math.PI) * 55,
    });
    ctx.strokeStyle = "#FACC15";
    ctx.lineCap = "round";
    ctx.lineWidth = 18;
    ctx.beginPath();
    for (let i = 0; i <= drawSteps; i++) {
      const pt = ribbonPt(i / steps);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    const tip = ribbonPt(exactF);
    ctx.lineTo(tip.x, tip.y);
    const nibX = tip.x;
    const nibY = tip.y;
    ctx.stroke();

    // Soft golden noor halo radiating from active reed-pen nib
    const nibGlow = ctx.createRadialGradient(nibX, nibY, 8, nibX, nibY, 155 * pulse);
    nibGlow.addColorStop(0, "rgba(255, 248, 205, 0.92)");
    nibGlow.addColorStop(0.5, "rgba(250, 204, 21, 0.35)");
    nibGlow.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = nibGlow;
    ctx.beginPath();
    ctx.arc(nibX, nibY, 155 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted diagonal bamboo Qalam reed pen angled cleanly above the active ribbon point
    ctx.translate(nibX, nibY);
    ctx.rotate(-0.68 + Math.sin(tSec * 2.4) * 0.04);
    ctx.fillStyle = "#B47B3B";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(36, -54);
    ctx.lineTo(260, -290);
    ctx.lineTo(295, -258);
    ctx.lineTo(62, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(36, -54);
    ctx.lineTo(62, -26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#050814", 0.8);
    return;
  }

  if (worldId === "sabr_locked_brass_padlock_opening_golden_rays") {
    // Monumental iron-and-brass padlock smoothly unlatching as warm Fajr rays burst open behind it
    fillSky(ctx, [
      [0, "#080B14"],
      [0.4, "#1A1E2E"],
      [0.78, "#3B2F28"],
      [1, "#120E0B"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = W * 0.5;
    const cy = 1090;

    // Expanding golden Fajr burst behind the unlatching lock
    const burstR = (140 + p * 460) * pulse;
    const burst = ctx.createRadialGradient(cx, cy - 40, 12, cx, cy - 40, burstR);
    burst.addColorStop(0, `rgba(255, 245, 198, ${(0.28 + p * 0.65).toFixed(3)})`);
    burst.addColorStop(0.5, `rgba(245, 180, 66, ${(0.12 + p * 0.34).toFixed(3)})`);
    burst.addColorStop(1, "rgba(245, 180, 66, 0)");
    ctx.fillStyle = burst;
    ctx.beginPath();
    ctx.arc(cx, cy - 40, burstR, 0, Math.PI * 2);
    ctx.fill();

    // Radiating light beams emerging as shackle rises
    ctx.fillStyle = `rgba(254, 240, 166, ${(0.08 + p * 0.24).toFixed(3)})`;
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 + tSec * 0.14;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 40);
      ctx.lineTo(cx + Math.cos(ang - 0.08) * 680, cy - 40 + Math.sin(ang - 0.08) * 680);
      ctx.lineTo(cx + Math.cos(ang + 0.08) * 680, cy - 40 + Math.sin(ang + 0.08) * 680);
      ctx.closePath();
      ctx.fill();
    }

    // Heavy forged steel U-shackle lifting smoothly out of the right latch
    const liftY = p * 92;
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 108, cy - 110);
    ctx.lineTo(cx - 108, cy - 235 - liftY);
    ctx.arc(cx, cy - 235 - liftY, 108, Math.PI, 0);
    ctx.lineTo(cx + 108, cy - 110 - liftY);
    ctx.stroke();

    // Sculpted brass padlock body with geometric octagonal escutcheon & glowing keyhole
    const bodyG = ctx.createLinearGradient(cx - 170, cy - 120, cx + 170, cy + 175);
    bodyG.addColorStop(0, "#E5B95C");
    bodyG.addColorStop(0.55, "#B07B27");
    bodyG.addColorStop(1, "#6E4713");
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.roundRect(cx - 172, cy - 120, 344, 290, 36);
    ctx.fill();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Glowing keyhole core
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 20);
    ctx.lineTo(cx + 14, cy + 20);
    ctx.lineTo(cx + 24, cy + 98);
    ctx.lineTo(cx - 24, cy + 98);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#080B14", 0.8);
    return;
  }

  if (worldId === "sabr_single_seed_sprouting_through_dark_rock") {
    // Resilient emerald shoot breaking upward through dark split basalt rock toward golden dawn light
    fillSky(ctx, [
      [0, "#070C14"],
      [0.42, "#13232C"],
      [0.74, "#274E4A"],
      [0.92, "#92703A"],
      [1, "#161412"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const groundY = 1360;

    // Overhead golden sunlight beam nurturing the sprouting shoot
    const sunG = ctx.createRadialGradient(540, 740, 20, 540, 740, 360 * pulse);
    sunG.addColorStop(0, "rgba(254, 240, 178, 0.52)");
    sunG.addColorStop(1, "rgba(254, 240, 178, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(540, 740, 360 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Split dark basalt slabs parting slightly around the living sprout
    const split = 12 + p * 22;
    ctx.fillStyle = "#26292E";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, groundY - 90);
    ctx.lineTo(350, groundY - 125);
    ctx.lineTo(540 - split, groundY - 18);
    ctx.lineTo(540 - split * 0.5, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1E2126";
    ctx.beginPath();
    ctx.moveTo(W, H);
    ctx.lineTo(W, groundY - 80);
    ctx.lineTo(730, groundY - 135);
    ctx.lineTo(540 + split, groundY - 16);
    ctx.lineTo(540 + split * 0.5, H);
    ctx.closePath();
    ctx.fill();

    // Luminous emerald stem unfurling upward with gentle organic breeze sway
    const stemH = 140 + p * 410;
    const sway = Math.sin(tSec * 1.7) * 14 * p;
    const tipX = 540 + sway;
    const tipY = groundY - stemH;

    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(540, groundY + 40);
    ctx.quadraticCurveTo(540 + sway * 0.35, groundY - stemH * 0.5, tipX, tipY);
    ctx.stroke();

    // Twin unfolding luminous emerald-gold leaves
    const leafScale = 0.25 + 0.75 * p;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(tipX, tipY + 46);
      ctx.rotate(dir * (0.48 + (1 - p) * 0.4));
      ctx.fillStyle = dir < 0 ? "#10B981" : "#34D399";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(dir * 75 * leafScale, -70 * leafScale, dir * 135 * leafScale, -22 * leafScale);
      ctx.quadraticCurveTo(dir * 65 * leafScale, 36 * leafScale, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Golden dew halo around the crown bud
    const budG = ctx.createRadialGradient(tipX, tipY, 6, tipX, tipY, 90 * pulse);
    budG.addColorStop(0, "rgba(254, 249, 195, 0.85)");
    budG.addColorStop(1, "rgba(52, 211, 153, 0)");
    ctx.fillStyle = budG;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 90 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#070C14", 0.8);
    return;
  }

  if (worldId === "sabr_stormy_waves_calming_into_mirror_horizon") {
    // Tempestuous indigo waves progressively subsiding into a tranquil golden mirror horizon (Sakina)
    fillSky(ctx, [
      [0, "#050A18"],
      [0.38, "#102344"],
      [0.64, "#285075"],
      [0.78, "#EBB774"],
      [1, "#0B1B2E"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const horizonY = 1120;

    // Warm rising dawn horizon glow strengthening as sea calms
    const dawnG = ctx.createRadialGradient(540, horizonY, 20, 540, horizonY, (240 + p * 260) * pulse);
    dawnG.addColorStop(0, `rgba(255, 244, 198, ${(0.36 + p * 0.56).toFixed(3)})`);
    dawnG.addColorStop(0.55, `rgba(245, 178, 86, ${(0.16 + p * 0.28).toFixed(3)})`);
    dawnG.addColorStop(1, "rgba(245, 178, 86, 0)");
    ctx.fillStyle = dawnG;
    ctx.beginPath();
    ctx.arc(540, horizonY, (240 + p * 260) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Layered ocean bands whose wave amplitude smoothly decays from stormy to glass-still
    const ampFactor = 1 - p * 0.86;
    const waveColors = ["#153C5C", "#11304C", "#0D243C", "#08192C"];
    for (let layer = 0; layer < 4; layer++) {
      const baseY = horizonY + layer * 185;
      const amp = (42 + layer * 14) * ampFactor;
      ctx.fillStyle = waveColors[layer];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.009 + tSec * (2.2 - layer * 0.25) + layer * 1.4) * amp +
          Math.cos(x * 0.019 - tSec * 1.6) * (amp * 0.35);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Golden reflection path forming steadily down the calm center sea
    ctx.fillStyle = `rgba(254, 240, 178, ${(0.14 + p * 0.42).toFixed(3)})`;
    for (let r = 0; r < 14; r++) {
      const ry = horizonY + 28 + r * 48;
      const rw = (220 - r * 10) * (0.45 + p * 0.65);
      const shift = Math.sin(tSec * 1.8 + r) * (24 * ampFactor);
      ctx.fillRect(540 - rw * 0.5 + shift, ry, rw, 9);
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#050A18", 0.82);
    return;
  }

  if (worldId === "sabr_falling_autumn_leaves_revealing_evergreen_pine") {
    // Golden-russet leaves drifting away while a steadfast deep-emerald cedar endures beneath clear stars
    fillSky(ctx, [
      [0, "#08111D"],
      [0.42, "#192F45"],
      [0.74, "#3A545E"],
      [1, "#131C1A"],
    ]);
    drawStarfield(ctx, seed + 127, tSec, 38, 920, "#FEF3C7");
    ctx.save();
    const p = smoothstep01(progress01);

    // Subtle mountain ridge silhouette
    ctx.fillStyle = "#162426";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 1460);
    ctx.quadraticCurveTo(540, 1290, W, 1470);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Radiant moonlit halo behind the steadfast mountain evergreen cedar
    const halo = ctx.createRadialGradient(540, 990, 28, 540, 990, 340 * pulse);
    halo.addColorStop(0, "rgba(167, 243, 208, 0.38)");
    halo.addColorStop(1, "rgba(167, 243, 208, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(540, 990, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Steadfast tiered evergreen cedar tree in center stage
    ctx.fillStyle = "#3E2A1D";
    ctx.fillRect(518, 1220, 44, 210);
    const sway = Math.sin(tSec * 1.1) * 5;
    for (let tier = 0; tier < 5; tier++) {
      const ty = 640 + tier * 112;
      const halfW = 86 + tier * 48;
      ctx.fillStyle = tier % 2 === 0 ? "#0F4C3A" : "#14634C";
      ctx.beginPath();
      ctx.moveTo(540 + sway * (1 - tier * 0.14), ty);
      ctx.lineTo(540 + halfW, ty + 160);
      ctx.lineTo(540 - halfW, ty + 160);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting golden-amber autumn leaves passing smoothly from left to right (continuous sin fade)
    for (let i = 0; i < 22; i++) {
      const base = seeded01(seed + 19, i * 2);
      const frac = (((base + tSec * (0.09 + (i % 4) * 0.025)) % 1) + 1) % 1;
      const lx = -60 + frac * (W + 120);
      const ly = 560 + seeded01(seed + 19, i * 2 + 1) * 860 + Math.sin(tSec * 2 + i) * 32;
      const alpha = Math.sin(frac * Math.PI) * (0.9 - p * 0.35);
      if (alpha < 0.008) continue;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tSec * 1.4 + i);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = i % 2 === 0 ? "#F59E0B" : "#D97706";
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#08111D", 0.8);
    return;
  }

  if (worldId === "sabr_ancient_waterwheel_turning_golden_channels") {
    // Monumental Hama-style wooden noria waterwheel turning steadily to fill stone irrigation channels
    fillSky(ctx, [
      [0, "#0A1320"],
      [0.38, "#1E3548"],
      [0.7, "#6E654A"],
      [0.88, "#E3B878"],
      [1, "#182422"],
    ]);
    ctx.save();
    const cx = 520;
    const cy = 1090;
    const wheelR = 320;
    const rot = tSec * 0.55;

    // Distant stone aqueduct arches fed by the turning wheel
    ctx.fillStyle = "#8C7D65";
    ctx.fillRect(480, 748, W - 480, 44);
    for (const ax of [680, 920]) {
      ctx.fillStyle = "#756752";
      ctx.fillRect(ax - 28, 790, 56, 660);
    }

    // Luminous golden-teal water flowing continuously along the top aqueduct trough
    ctx.fillStyle = "#5EEAD4";
    ctx.fillRect(500, 738, W - 500, 14);

    // Turning monumental wooden noria wheel with spokes & perimeter water buckets
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 12; s++) {
      const ang = (s * Math.PI) / 6;
      ctx.strokeStyle = "#855231";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * wheelR, Math.sin(ang) * wheelR);
      ctx.stroke();

      // Perimeter water scoop boxes
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = "#4A2C18";
      ctx.fillRect(wheelR - 18, -14, 34, 28);
      ctx.restore();
    }
    ctx.fillStyle = "#D4AF63";
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Shimmering water cascade pouring from wheel crest into aqueduct channel
    const dropGlow = ctx.createRadialGradient(cx + 28, cy - wheelR + 18, 8, cx + 28, cy - wheelR + 18, 120 * pulse);
    dropGlow.addColorStop(0, "rgba(153, 246, 228, 0.78)");
    dropGlow.addColorStop(1, "rgba(153, 246, 228, 0)");
    ctx.fillStyle = dropGlow;
    ctx.beginPath();
    ctx.arc(cx + 28, cy - wheelR + 18, 120 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // River basin below the wheel
    const riverG = ctx.createLinearGradient(0, 1340, 0, H);
    riverG.addColorStop(0, "#155E63");
    riverG.addColorStop(1, "#09252B");
    ctx.fillStyle = riverG;
    ctx.fillRect(0, 1340, W, H - 1340);
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#0A1320", 0.8);
    return;
  }

  if (worldId === "sabr_dark_cloud_veil_dissolving_over_full_moon") {
    // Heavy storm cloud veil parting cleanly to reveal a luminous ivory full moon over still water
    fillSky(ctx, [
      [0, "#040814"],
      [0.42, "#0E1A36"],
      [0.74, "#1C3258"],
      [1, "#071020"],
    ]);
    drawStarfield(ctx, seed + 149, tSec, 44, 1180, "#E0F2FE");
    ctx.save();
    const p = smoothstep01(progress01);
    const moonX = W * 0.5;
    const moonY = 860;

    // Expanding moonbeam halo as clouds drift apart
    const mGlow = ctx.createRadialGradient(moonX, moonY, 40, moonX, moonY, (240 + p * 220) * pulse);
    mGlow.addColorStop(0, "rgba(255, 251, 235, 0.92)");
    mGlow.addColorStop(0.45, "rgba(186, 230, 253, 0.34)");
    mGlow.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, (240 + p * 220) * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 128, 0, Math.PI * 2);
    ctx.fill();

    // Two dark storm cloud banks parting cleanly left and right
    const partX = p * 390;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.beginPath();
    ctx.arc(360 - partX, 870, 165, 0, Math.PI * 2);
    ctx.arc(210 - partX, 905, 135, 0, Math.PI * 2);
    ctx.arc(460 - partX, 920, 115, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(720 + partX, 870, 165, 0, Math.PI * 2);
    ctx.arc(870 + partX, 905, 135, 0, Math.PI * 2);
    ctx.arc(620 + partX, 920, 115, 0, Math.PI * 2);
    ctx.fill();

    // Still reflective night lake below
    const lakeG = ctx.createLinearGradient(0, 1320, 0, H);
    lakeG.addColorStop(0, "#102542");
    lakeG.addColorStop(1, "#050B16");
    ctx.fillStyle = lakeG;
    ctx.fillRect(0, 1320, W, H - 1320);

    // Shimmering silver-gold moonlight column on water
    ctx.fillStyle = `rgba(254, 249, 195, ${(0.18 + p * 0.5).toFixed(3)})`;
    for (let r = 0; r < 12; r++) {
      const ry = 1350 + r * 42;
      const rw = 175 - r * 9 + Math.sin(tSec * 2 + r) * 14;
      ctx.fillRect(moonX - rw * 0.5, ry, rw, 8);
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#040814", 0.8);
    return;
  }

  if (worldId === "sabr_stone_labyrinth_illuminating_straight_path") {
    // Geometric stone labyrinth where a single unbroken golden beam illuminates the direct straight path
    fillSky(ctx, [
      [0, "#080B12"],
      [0.5, "#151C28"],
      [1, "#090D14"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);

    // Architectural concentric stone labyrinth walls flanking the center corridor
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 18;
    for (let ring = 0; ring < 5; ring++) {
      const inset = 95 + ring * 78;
      const topY = 580 + ring * 56;
      const boxH = 880 - ring * 112;
      // Left labyrinth half
      ctx.strokeRect(inset, topY, W * 0.5 - inset - 54, boxH);
      // Right labyrinth half
      ctx.strokeRect(W * 0.5 + 54, topY, W * 0.5 - inset - 54, boxH);
    }

    // Unbroken luminous straight golden corridor advancing from bottom to sunlit zenith arch
    const pathLen = 220 + p * 980;
    const beamG = ctx.createLinearGradient(0, 1560, 0, 1560 - pathLen);
    beamG.addColorStop(0, "rgba(250, 204, 21, 0.95)");
    beamG.addColorStop(0.7, "rgba(254, 240, 138, 0.88)");
    beamG.addColorStop(1, "rgba(255, 255, 255, 0.96)");
    ctx.fillStyle = beamG;
    ctx.fillRect(W * 0.5 - 32, 1560 - pathLen, 64, pathLen);

    // Radiant glowing horizon destination star at top of straight path
    const goalY = 580;
    const goalGlow = ctx.createRadialGradient(W * 0.5, goalY, 10, W * 0.5, goalY, (120 + p * 180) * pulse);
    goalGlow.addColorStop(0, "rgba(255, 250, 214, 0.95)");
    goalGlow.addColorStop(0.5, "rgba(250, 204, 21, 0.35)");
    goalGlow.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = goalGlow;
    ctx.beginPath();
    ctx.arc(W * 0.5, goalY, (120 + p * 180) * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FEF08A";
    drawNPointStarPath(ctx, W * 0.5, goalY, 8, 42 + p * 22, 18 + p * 8, tSec * 0.3);
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#080B12", 0.8);
    return;
  }

  if (worldId === "sabr_forged_steel_quenched_rising_steam_glow") {
    // Glowing amber forged ingot tempered in clear cool water basin into resilient mirror-bright steel
    fillSky(ctx, [
      [0, "#0A090E"],
      [0.42, "#221619"],
      [0.78, "#3B221D"],
      [1, "#0E141B"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = W * 0.5;
    const basinY = 1280;

    // Carved stone quenching basin filled with shimmering cool water
    ctx.fillStyle = "#334155";
    ctx.fillRect(190, basinY, 700, 240);
    ctx.fillStyle = "#0EA5E9";
    ctx.fillRect(225, basinY + 26, 630, 56);

    // Forged rectangular steel bar lowering gently from glowing amber into tempered silver sheen
    const barY = 740 + p * 490;
    const glowAlpha = Math.max(0.08, 1 - p * 0.82);
    const heatG = ctx.createRadialGradient(cx, barY + 90, 14, cx, barY + 90, 220 * pulse);
    heatG.addColorStop(0, `rgba(251, 146, 60, ${(glowAlpha * 0.85).toFixed(3)})`);
    heatG.addColorStop(1, "rgba(251, 146, 60, 0)");
    ctx.fillStyle = heatG;
    ctx.beginPath();
    ctx.arc(cx, barY + 90, 220 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Tongs holding steel ingot cleanly from top
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx - 28, 470);
    ctx.lineTo(cx - 22, barY + 12);
    ctx.moveTo(cx + 28, 470);
    ctx.lineTo(cx + 22, barY + 12);
    ctx.stroke();

    // Steel ingot transitioning smoothly from glowing amber to resilient bright silver (0% p=0.5 1-frame snap!)
    const coolBlend = smoothstep01((p - 0.32) / 0.38);
    const topR = Math.round(249 + (226 - 249) * coolBlend);
    const topG = Math.round(115 + (232 - 115) * coolBlend);
    const topB = Math.round(22 + (240 - 22) * coolBlend);
    const botR = Math.round(253 + (148 - 253) * coolBlend);
    const botG = Math.round(224 + (163 - 224) * coolBlend);
    const botB = Math.round(71 + (184 - 71) * coolBlend);
    const ingotG = ctx.createLinearGradient(cx - 42, barY, cx + 42, barY + 220);
    ingotG.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
    ingotG.addColorStop(1, `rgb(${botR}, ${botG}, ${botB})`);
    ctx.fillStyle = ingotG;
    ctx.beginPath();
    ctx.roundRect(cx - 42, barY, 84, 210, 10);
    ctx.fill();

    // Continuously rising luminous tempering steam rings with C∞ sin² spawn/dissipate envelope
    const steamDrive = smoothstep01((p - 0.14) / 0.42);
    if (steamDrive > 0.005) {
      for (let s = 0; s < 5; s++) {
        const scyc = (((tSec * 0.42 + s * 0.2) % 1) + 1) % 1;
        const sEnv = Math.sin(scyc * Math.PI);
        const sy = basinY - 12 - scyc * 380;
        const sr = 54 + scyc * 110;
        ctx.fillStyle = `rgba(226, 232, 240, ${(steamDrive * sEnv * sEnv * 0.26).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(cx + Math.sin(tSec * 1.6 + s * 1.4) * (20 + scyc * 28), sy, sr, sr * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#0A090E", 0.8);
    return;
  }

  if (worldId === "sabr_twin_buckets_well_rope_lifting_pure_water") {
    // Carved limestone sanctuary wellhead with turning wooden pulley lifting shimmering crystal water
    fillSky(ctx, [
      [0, "#0A1424"],
      [0.38, "#1E3A5F"],
      [0.72, "#7C6A50"],
      [0.9, "#E5C697"],
      [1, "#211A14"],
    ]);
    drawStarfield(ctx, seed + 173, tSec, 26, 720, "#FEF3C7");
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = W * 0.5;
    const wellTopY = 1230;

    // Grounded wooden A-frame pulley arch spanning the stone well
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(260, 740, 34, 520);
    ctx.fillRect(786, 740, 34, 520);
    ctx.fillRect(235, 725, 610, 38);

    // Turning wooden pulley wheel
    ctx.save();
    ctx.translate(cx, 810);
    ctx.rotate(-p * Math.PI * 3.5);
    ctx.strokeStyle = "#8C5830";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 50, Math.sin(a) * 50);
      ctx.stroke();
    }
    ctx.restore();

    // Rising hemp rope & brimming brass-banded oak bucket
    const bucketY = 1210 - p * 235;
    ctx.strokeStyle = "#D4B483";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, 810);
    ctx.lineTo(cx, bucketY);
    ctx.stroke();

    // Shimmering crystal water glow inside brimming bucket
    const waterGlow = ctx.createRadialGradient(cx, bucketY + 18, 8, cx, bucketY + 18, 128 * pulse);
    waterGlow.addColorStop(0, "rgba(186, 230, 253, 0.82)");
    waterGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = waterGlow;
    ctx.beginPath();
    ctx.arc(cx, bucketY + 18, 128 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#78492A";
    ctx.beginPath();
    ctx.moveTo(cx - 64, bucketY + 14);
    ctx.lineTo(cx + 64, bucketY + 14);
    ctx.lineTo(cx + 50, bucketY + 116);
    ctx.lineTo(cx - 50, bucketY + 116);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(cx - 60, bucketY + 34, 120, 9);
    ctx.fillRect(cx - 54, bucketY + 86, 108, 9);
    ctx.fillStyle = "#BAE6FD";
    ctx.beginPath();
    ctx.ellipse(cx, bucketY + 14, 58, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carved circular limestone well masonry wall grounded on courtyard stones
    ctx.fillStyle = "#B8A992";
    ctx.fillRect(240, wellTopY, 600, 290);
    ctx.fillStyle = "#D6C9B4";
    ctx.fillRect(220, wellTopY - 22, 640, 34);
    ctx.fillStyle = "#4A433B";
    ctx.fillRect(0, 1520, W, H - 1520);
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#0A1424", 0.8);
    return;
  }

  if (worldId === "sabr_broken_pottery_shards_forming_mosaic_star") {
    // Scattered dark terracotta fragments drawing smoothly together into an illuminated turquoise-and-gold zellij star
    fillSky(ctx, [
      [0, "#070E18"],
      [0.45, "#112436"],
      [0.82, "#193544"],
      [1, "#08121B"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = W * 0.5;
    const cy = 1060;

    // Inner golden healing glow intensifying as shards lock into star geometry
    const healGlow = ctx.createRadialGradient(cx, cy, 18, cx, cy, (140 + p * 260) * pulse);
    healGlow.addColorStop(0, `rgba(254, 240, 138, ${(0.22 + p * 0.72).toFixed(3)})`);
    healGlow.addColorStop(0.55, `rgba(45, 212, 191, ${(0.12 + p * 0.34).toFixed(3)})`);
    healGlow.addColorStop(1, "rgba(45, 212, 191, 0)");
    ctx.fillStyle = healGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, (140 + p * 260) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 8 diamond zellij petals assembling smoothly from scattered positions into a unified star
    const scatter = (1 - p) * 240;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + tSec * 0.08;
      const ox = Math.cos(ang) * scatter;
      const oy = Math.sin(ang) * scatter;
      ctx.save();
      ctx.translate(cx + ox, cy + oy);
      ctx.rotate(ang + (1 - p) * (i % 2 === 0 ? 0.55 : -0.55));
      ctx.fillStyle = i % 2 === 0 ? "#0D9488" : "#1E40AF";
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(118, -52);
      ctx.lineTo(245, 0);
      ctx.lineTo(118, 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Center golden eight-point rosette keystone locking into place
    ctx.fillStyle = "#FDE047";
    drawNPointStarPath(ctx, cx, cy, 8, 54 + p * 30, 24 + p * 12, -tSec * 0.2);
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#070E18", 0.8);
    return;
  }

  // Default Pack 9 fallback: sabr_lighthouse_fresnel_beam_sweeping_night_sea
  fillSky(ctx, [
    [0, "#040814"],
    [0.42, "#0B1B36"],
    [0.74, "#153659"],
    [1, "#050E1C"],
  ]);
  drawStarfield(ctx, seed + 199, tSec, 44, 1140, "#FEF3C7");
  ctx.save();
  const towerX = 330;
  const lanternY = 795;

  // Sweeping golden Fresnel lighthouse beam panning smoothly across the night sea
  const sweepAng = -0.18 + Math.sin(tSec * 0.95) * 0.24;
  ctx.save();
  ctx.translate(towerX, lanternY);
  ctx.rotate(sweepAng);
  const beamG = ctx.createLinearGradient(0, 0, 820, 0);
  beamG.addColorStop(0, "rgba(255, 248, 200, 0.86)");
  beamG.addColorStop(0.55, "rgba(250, 204, 21, 0.28)");
  beamG.addColorStop(1, "rgba(250, 204, 21, 0)");
  ctx.fillStyle = beamG;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(840, -165);
  ctx.lineTo(840, 165);
  ctx.lineTo(0, 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dark night sea with rolling waves & lighthouse beam reflection
  const seaG = ctx.createLinearGradient(0, 1280, 0, H);
  seaG.addColorStop(0, "#0F2947");
  seaG.addColorStop(1, "#040B16");
  ctx.fillStyle = seaG;
  ctx.fillRect(0, 1280, W, H - 1280);

  // Rocky coastal promontory & octagonal carved-stone lighthouse tower
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 1290);
  ctx.lineTo(445, 1345);
  ctx.lineTo(540, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.moveTo(towerX - 52, 835);
  ctx.lineTo(towerX + 52, 835);
  ctx.lineTo(towerX + 82, 1350);
  ctx.lineTo(towerX - 82, 1350);
  ctx.closePath();
  ctx.fill();

  // Dark sandstone bands & glowing lantern room
  ctx.fillStyle = "#475569";
  ctx.fillRect(towerX - 66, 975, 132, 48);
  ctx.fillRect(towerX - 74, 1140, 148, 48);
  ctx.fillStyle = "#FEF08A";
  ctx.fillRect(towerX - 42, lanternY - 32, 84, 68);
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.arc(towerX, lanternY - 32, 48, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  drawTopCaptionProtectionVeil(ctx, "#040814", 0.8);
}
