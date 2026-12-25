/**
 * SABR 2D LIVING WORLDS — PACK 11 (+24 Signature 60fps Salafi Halal Worlds -> 280 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 11 actions: water_courtyard_sapling,
 *        roll_calligraphy_scroll, hang_courtyard_lantern, weave_palm_prayer_mat, plus all prior
 *        actions) when `beat.action !== "symbolic_only"`, and automatically clearing to 0 human
 *        figures when `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Golden Key Unlocking Carved Cedar Gate, Deep Ocean
 *        Trench Rising Noor Column, Stone Arch Keystone Locking Into Place, Parched Salt Flat
 *        Blooming Emerald Oasis, Dark Eclipse Parting Into Radiant Dawn, Copper Sundial Gnomon
 *        Sweeping Prayer Arc, Woven Silk Loom Threads Forming Star Pattern, Heavy Storm Anvil
 *        Clouds Clearing to Golden Light Arch, Carved Marble Qanat Water Filling Dry Basins,
 *        Iron Scales Dust Blowing Away from Golden Leaf, Night Desert Dunes Compass Beam North,
 *        Shattered Obsidian Wall Revealing Emerald Garden).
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

export type Sabr2DPack11CharacterWorldId =
  | "sabr_tunis_zaytuna_limestone_colonnade_fajr"
  | "sabr_bursa_green_tiled_arcade_snow_dusk"
  | "sabr_nizwa_oman_fort_ochre_terrace_sunrise"
  | "sabr_granada_albaicin_whitewash_cistern_lane"
  | "sabr_lahore_badshahi_red_sandstone_courtyard_dawn"
  | "sabr_shumen_tombul_stone_courtyard_autumn"
  | "sabr_chefchaouen_indigo_stepped_archway_twilight"
  | "sabr_qom_brick_caravanserai_vaulted_gallery_night"
  | "sabr_zanzibar_coral_stone_veranda_ocean_dawn"
  | "sabr_cappadocia_tuff_stone_valley_terrace_stars"
  | "sabr_algiers_casbah_arched_gallery_sea_breeze"
  | "sabr_pirin_granite_alpine_spring_pine_dawn";

export type Sabr2DPack11SymbolicWorldId =
  | "sabr_golden_key_unlocking_carved_cedar_gate"
  | "sabr_deep_ocean_trench_rising_noor_column"
  | "sabr_stone_arch_keystone_locking_into_place"
  | "sabr_parched_salt_flat_blooming_emerald_oasis"
  | "sabr_dark_eclipse_parting_into_radiant_dawn"
  | "sabr_copper_sundial_gnomon_sweeping_prayer_arc"
  | "sabr_woven_silk_loom_threads_forming_star_pattern"
  | "sabr_heavy_storm_anvil_clouds_clearing_rainbow_arch"
  | "sabr_carved_marble_qanat_water_filling_dry_basins"
  | "sabr_iron_scales_dust_blowing_away_golden_leaf"
  | "sabr_night_desert_dunes_compass_beam_north"
  | "sabr_shattered_obsidian_wall_revealing_emerald_garden";

export type Sabr2DPack11WorldId =
  | Sabr2DPack11CharacterWorldId
  | Sabr2DPack11SymbolicWorldId;

export const SABR_2D_PACK11_CHARACTER_WORLDS: readonly Sabr2DPack11CharacterWorldId[] = [
  "sabr_tunis_zaytuna_limestone_colonnade_fajr",
  "sabr_bursa_green_tiled_arcade_snow_dusk",
  "sabr_nizwa_oman_fort_ochre_terrace_sunrise",
  "sabr_granada_albaicin_whitewash_cistern_lane",
  "sabr_lahore_badshahi_red_sandstone_courtyard_dawn",
  "sabr_shumen_tombul_stone_courtyard_autumn",
  "sabr_chefchaouen_indigo_stepped_archway_twilight",
  "sabr_qom_brick_caravanserai_vaulted_gallery_night",
  "sabr_zanzibar_coral_stone_veranda_ocean_dawn",
  "sabr_cappadocia_tuff_stone_valley_terrace_stars",
  "sabr_algiers_casbah_arched_gallery_sea_breeze",
  "sabr_pirin_granite_alpine_spring_pine_dawn",
] as const;

export const SABR_2D_PACK11_SYMBOLIC_WORLDS: readonly Sabr2DPack11SymbolicWorldId[] = [
  "sabr_golden_key_unlocking_carved_cedar_gate",
  "sabr_deep_ocean_trench_rising_noor_column",
  "sabr_stone_arch_keystone_locking_into_place",
  "sabr_parched_salt_flat_blooming_emerald_oasis",
  "sabr_dark_eclipse_parting_into_radiant_dawn",
  "sabr_copper_sundial_gnomon_sweeping_prayer_arc",
  "sabr_woven_silk_loom_threads_forming_star_pattern",
  "sabr_heavy_storm_anvil_clouds_clearing_rainbow_arch",
  "sabr_carved_marble_qanat_water_filling_dry_basins",
  "sabr_iron_scales_dust_blowing_away_golden_leaf",
  "sabr_night_desert_dunes_compass_beam_north",
  "sabr_shattered_obsidian_wall_revealing_emerald_garden",
] as const;

export const SABR_2D_PACK11_WORLDS: readonly Sabr2DPack11WorldId[] = [
  ...SABR_2D_PACK11_CHARACTER_WORLDS,
  ...SABR_2D_PACK11_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack11World(id: string): id is Sabr2DPack11WorldId {
  return (SABR_2D_PACK11_WORLDS as readonly string[]).includes(id);
}

export interface Pack11BeatActorContext {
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

function drawHorseshoeArchCutout(
  ctx: any,
  cx: number,
  baseY: number,
  halfW: number,
  archH: number,
): void {
  const r = halfW * 1.06;
  const centerY = baseY - archH + r;
  ctx.beginPath();
  ctx.moveTo(cx - halfW * 0.88, baseY);
  ctx.lineTo(cx - halfW * 0.88, centerY + r * 0.34);
  ctx.arc(cx, centerY, r, Math.PI * 0.88, Math.PI * 0.12, false);
  ctx.lineTo(cx + halfW * 0.88, baseY);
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
  const sway = Math.sin(tSec * 1.4 + phase) * 6.5 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.2 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 124 * scale * (1 + Math.sin(tSec * 2.2 + phase) * 0.06);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 6, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 236, 170, 0.84)");
  g.addColorStop(0.48, "rgba(245, 182, 78, 0.28)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#261B12";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + 22 * scale, ly + 18 * scale);
  ctx.lineTo(lx + 18 * scale, ly + 58 * scale);
  ctx.lineTo(lx, ly + 74 * scale);
  ctx.lineTo(lx - 18 * scale, ly + 58 * scale);
  ctx.lineTo(lx - 22 * scale, ly + 18 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE79F";
  ctx.fillRect(lx - 10 * scale, ly + 22 * scale, 20 * scale, 30 * scale);
  ctx.strokeStyle = "#D9B15F";
  ctx.lineWidth = 2.2 * scale;
  ctx.strokeRect(lx - 10 * scale, ly + 22 * scale, 20 * scale, 30 * scale);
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
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * (1.3 + (i % 5) * 0.4) + i * 1.7));
    ctx.globalAlpha = tw * 0.82;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPack11Hero(
  ctx: any,
  beat: Pack11BeatActorContext | undefined,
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

export function renderSabr2DPack11World(
  ctx: any,
  worldId: Sabr2DPack11WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 281,
  beat?: Pack11BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_tunis_zaytuna_limestone_colonnade_fajr") {
    // Historic Al-Zaytuna limestone colonnade with horseshoe arches & warm golden Fajr dawn
    fillSky(ctx, [
      [0, "#0A1124"],
      [0.36, "#1E3054"],
      [0.68, "#C68B59"],
      [0.88, "#F5D7A1"],
      [1, "#2A2117"],
    ]);
    drawStarfield(ctx, seed + 1, tSec, 28, 720, "#FEF3C7");
    ctx.save();
    const floorY = 1444;

    // Warm golden Fajr sun glow low behind colonnade
    const sunG = ctx.createRadialGradient(780, 1080, 12, 780, 1080, 340 * pulse);
    sunG.addColorStop(0, "rgba(255, 244, 198, 0.82)");
    sunG.addColorStop(0.5, "rgba(245, 195, 110, 0.28)");
    sunG.addColorStop(1, "rgba(245, 195, 110, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(780, 1080, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Ochre-limestone colonnade spandrel wall with 3 rhythmic Maghrebi horseshoe arches
    ctx.fillStyle = "#D4BA93";
    ctx.fillRect(0, 770, W, floorY - 770);
    // Decorative crenellated parapet coping
    ctx.fillStyle = "#B6976A";
    for (let x = 20; x < W; x += 72) {
      ctx.fillRect(x, 738, 44, 34);
    }

    for (const ax of [190, 540, 890]) {
      ctx.fillStyle = "#221A14";
      drawHorseshoeArchCutout(ctx, ax, floorY, 128, 520);
      ctx.fill();
      // Alternating cream-and-ochre ablaq arch voussoirs rim
      ctx.strokeStyle = "#8C6842";
      ctx.lineWidth = 10;
      drawHorseshoeArchCutout(ctx, ax, floorY, 138, 535);
      ctx.stroke();
    }

    // Carved marble columns separating arches
    for (const cx of [365, 715]) {
      ctx.fillStyle = "#E5D5BA";
      ctx.fillRect(cx - 22, 1020, 44, floorY - 1020);
      ctx.fillStyle = "#C1A376";
      ctx.fillRect(cx - 32, 994, 64, 30);
      ctx.fillRect(cx - 30, floorY - 24, 60, 24);
    }

    drawHangingBrassLantern(ctx, 190, 916, 76, 0.88, tSec, 0.4);
    drawHangingBrassLantern(ctx, 890, 916, 76, 0.88, tSec, 2.0);

    // Sun-warmed limestone courtyard flagstones
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#B89B72");
    floorG.addColorStop(1, "#3A2C1D");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(255, 242, 210, 0.2)";
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * 115, floorY);
      ctx.lineTo(W * 0.5 + i * 265, H);
      ctx.stroke();
    }
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#0A1124", 0.78);
    return;
  }

  if (worldId === "sabr_bursa_green_tiled_arcade_snow_dusk") {
    // Bursa turquoise-emerald tiled Ottoman arcade with quiet winter snowfall & lantern glow
    fillSky(ctx, [
      [0, "#07131E"],
      [0.36, "#142D42"],
      [0.7, "#24576B"],
      [0.9, "#5CA1A8"],
      [1, "#0E1D24"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant snow-dusted Uludag cypress ridge
    ctx.fillStyle = "#14303D";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(220, 1020);
    ctx.lineTo(540, 1110);
    ctx.lineTo(860, 990);
    ctx.lineTo(W, 1080);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Bursa emerald-turquoise glazed hexagonal dado arcade wall
    ctx.fillStyle = "#0F5B58";
    ctx.fillRect(0, 760, W, floorY - 760);
    // Subtle gold geometric tile frieze band
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(0, 818, W, 14);
    ctx.fillRect(0, 846, W, 6);

    for (const ax of [210, 540, 870]) {
      ctx.fillStyle = "#0A1C26";
      drawPointedArchCutout(ctx, ax, floorY, 134, 515);
      ctx.fill();
      ctx.strokeStyle = "#38B2AC";
      ctx.lineWidth = 8;
      drawPointedArchCutout(ctx, ax, floorY, 146, 530);
      ctx.stroke();
    }

    drawHangingBrassLantern(ctx, 210, 926, 78, 0.9, tSec, 0.9);
    drawHangingBrassLantern(ctx, 870, 926, 78, 0.9, tSec, 2.7);

    // Gentle snow-dusted marble courtyard floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#CBD5E1");
    floorG.addColorStop(0.35, "#64748B");
    floorG.addColorStop(1, "#18242F");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Deterministic softly drifting winter snowflakes (smooth sin drift, zero jumps)
    ctx.fillStyle = "rgba(241, 245, 249, 0.8)";
    for (let i = 0; i < 38; i++) {
      const baseX = seeded01(seed + 19, i * 2) * W;
      const baseY = 480 + seeded01(seed + 19, i * 2 + 1) * 980;
      const sx = baseX + Math.sin(tSec * (0.7 + (i % 4) * 0.2) + i) * 34;
      const sy = baseY + Math.sin(tSec * 0.45 + i * 1.1) * 24;
      const r = 2 + (i % 3) * 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 440,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#07131E", 0.8);
    return;
  }

  if (worldId === "sabr_nizwa_oman_fort_ochre_terrace_sunrise") {
    // Omani circular ochre-sandstone fort terrace overlooking sunrise date-palm valley
    fillSky(ctx, [
      [0, "#121024"],
      [0.34, "#3A274A"],
      [0.64, "#BA6242"],
      [0.86, "#F7C57C"],
      [1, "#2A1A10"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Warm desert sunrise halo behind jagged Hajar mountains
    const sunG = ctx.createRadialGradient(540, 1020, 18, 540, 1020, 360 * pulse);
    sunG.addColorStop(0, "rgba(255, 247, 210, 0.88)");
    sunG.addColorStop(0.5, "rgba(244, 162, 89, 0.34)");
    sunG.addColorStop(1, "rgba(244, 162, 89, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(540, 1020, 360 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Jagged Hajar mountain horizon
    ctx.fillStyle = "#5B3B31";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(160, 1040);
    ctx.lineTo(360, 1130);
    ctx.lineTo(620, 990);
    ctx.lineTo(860, 1090);
    ctx.lineTo(W, 1015);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Distant oasis date-palm silhouettes swaying gently below the fort wall
    const sway = Math.sin(tSec * 1.2) * 8;
    ctx.fillStyle = "#2A3B28";
    for (const px of [140, 320, 770, 940]) {
      ctx.fillRect(px - 6, 1170, 12, 160);
      for (let a = -2; a <= 2; a++) {
        ctx.beginPath();
        ctx.ellipse(px + a * 26 + sway * 0.5, 1168 + Math.abs(a) * 10, 32, 9, a * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Iconic Nizwa ochre-mudbrick crenellated fort parapet & round tower right
    ctx.fillStyle = "#B88454";
    ctx.fillRect(790, 680, 290, floorY - 680);
    ctx.fillStyle = "#9C6B3F";
    ctx.fillRect(0, floorY - 210, W, 210);
    // Stepped merlon battlements
    ctx.fillStyle = "#C69362";
    for (let x = 28; x < 760; x += 116) {
      ctx.fillRect(x, floorY - 252, 68, 44);
    }

    // Terraced ochre earth & flagstone parapet deck
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#9E6D43");
    floorG.addColorStop(1, "#2D1B0F");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 400,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#121024", 0.8);
    return;
  }

  if (worldId === "sabr_granada_albaicin_whitewash_cistern_lane") {
    // Whitewashed Andalusian Albaicín stepped stone lane with horseshoe arch & cistern fountain
    fillSky(ctx, [
      [0, "#0A1026"],
      [0.38, "#1F2E59"],
      [0.72, "#4B5D8C"],
      [0.92, "#D8A47F"],
      [1, "#1D1B22"],
    ]);
    drawStarfield(ctx, seed + 29, tSec, 32, 740, "#FEF3C7");
    ctx.save();
    const floorY = 1446;

    // Whitewashed lime-plaster flanking alley walls & warm terracotta roof eaves
    ctx.fillStyle = "#DDD6CA";
    ctx.fillRect(0, 640, 240, floorY - 640);
    ctx.fillRect(840, 640, 240, floorY - 640);
    ctx.fillStyle = "#A94F35";
    ctx.fillRect(0, 610, 265, 36);
    ctx.fillRect(815, 610, 265, 36);

    // Center vaulted stone bridge archway spanning the lane
    ctx.fillStyle = "#CFC5B4";
    ctx.fillRect(210, 740, 660, floorY - 740);
    ctx.fillStyle = "#19223B";
    drawHorseshoeArchCutout(ctx, 540, floorY, 215, 585);
    ctx.fill();
    ctx.strokeStyle = "#A94F35";
    ctx.lineWidth = 10;
    drawHorseshoeArchCutout(ctx, 540, floorY, 228, 600);
    ctx.stroke();

    // Grounded carved stone wall cistern basin on right with gentle water shimmer
    ctx.fillStyle = "#948A7C";
    ctx.fillRect(720, floorY - 120, 170, 120);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(738, floorY - 108, 134, 18);

    // Anchored wrought-iron lantern hanging under the central bridge arch
    drawHangingBrassLantern(ctx, 540, 858, 72, 0.92, tSec, 1.3);

    // Cobblestone lane pavement
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#756E65");
    floorG.addColorStop(1, "#211E1C");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#0A1026", 0.8);
    return;
  }

  if (worldId === "sabr_lahore_badshahi_red_sandstone_courtyard_dawn") {
    // Monumental Mughal red sandstone & white marble inlaid arches glowing in rose-gold Fajr dawn
    fillSky(ctx, [
      [0, "#120B1C"],
      [0.34, "#3B1D3B"],
      [0.64, "#A64B4B"],
      [0.86, "#F4B982"],
      [1, "#241112"],
    ]);
    drawStarfield(ctx, seed + 37, tSec, 24, 680, "#FDE68A");
    ctx.save();
    const floorY = 1446;

    // Triple white marble onion domes rising cleanly above the sandstone facade
    ctx.fillStyle = "#F3EDE2";
    for (const [dx, r] of [
      [280, 74],
      [540, 112],
      [800, 74],
    ] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.arc(dx, 760 - r * 0.45, r, Math.PI, 0);
      ctx.lineTo(dx + r, 780);
      ctx.lineTo(dx - r, 780);
      ctx.closePath();
      ctx.fill();
      // Gold finial spire
      ctx.fillStyle = "#EAB308";
      ctx.fillRect(dx - 3, 760 - r * 1.45 - 38, 6, 40);
      ctx.fillStyle = "#F3EDE2";
    }

    // Carved red sandstone grand pishtaq & flanking arches with crisp white marble inlay lines
    ctx.fillStyle = "#8C3328";
    ctx.fillRect(0, 765, W, floorY - 765);
    ctx.strokeStyle = "rgba(248, 243, 232, 0.65)";
    ctx.lineWidth = 4;
    ctx.strokeRect(320, 785, 440, floorY - 785);

    ctx.fillStyle = "#2A0F0E";
    drawPointedArchCutout(ctx, 540, floorY, 175, 565);
    ctx.fill();
    drawPointedArchCutout(ctx, 165, floorY, 108, 420);
    ctx.fill();
    drawPointedArchCutout(ctx, 915, floorY, 108, 420);
    ctx.fill();

    drawHangingBrassLantern(ctx, 165, 1028, 72, 0.85, tSec, 0.5);
    drawHangingBrassLantern(ctx, 915, 1028, 72, 0.85, tSec, 2.4);

    // Polished red sandstone courtyard floor with subtle morning dew sheen
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#7A2D24");
    floorG.addColorStop(1, "#210C0A");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });
    drawTopCaptionProtectionVeil(ctx, "#120B1C", 0.8);
    return;
  }

  if (worldId === "sabr_shumen_tombul_stone_courtyard_autumn") {
    // Bulgarian Shumen classical limestone mosque courtyard with vaulted arcade & golden autumn leaves
    fillSky(ctx, [
      [0, "#0D1524"],
      [0.38, "#253D5B"],
      [0.72, "#7C8EA3"],
      [0.92, "#E8C38E"],
      [1, "#261C12"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Classical lead-covered dome & slender stone minaret in background
    ctx.fillStyle = "#52606D";
    ctx.beginPath();
    ctx.arc(540, 770, 155, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#D6CBB8";
    ctx.fillRect(838, 520, 48, 620);
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(834, 520);
    ctx.lineTo(862, 462);
    ctx.lineTo(890, 520);
    ctx.closePath();
    ctx.fill();

    // Dressed cream-limestone Ottoman courtyard arcade
    ctx.fillStyle = "#D2C4AE";
    ctx.fillRect(0, 770, W, floorY - 770);
    for (const ax of [190, 540, 890]) {
      ctx.fillStyle = "#1E242D";
      drawPointedArchCutout(ctx, ax, floorY, 134, 510);
      ctx.fill();
      ctx.strokeStyle = "#A3937B";
      ctx.lineWidth = 8;
      drawPointedArchCutout(ctx, ax, floorY, 146, 525);
      ctx.stroke();
    }

    drawHangingBrassLantern(ctx, 540, 938, 76, 0.9, tSec, 1.1);

    // Flagstone courtyard dusted with warm amber autumn leaves
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#9E9281");
    floorG.addColorStop(1, "#2D2720");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);

    // Soft drifting autumn leaves across lower mid-stage (well clear of actor head)
    for (let i = 0; i < 16; i++) {
      const lx = seeded01(seed + 41, i * 2) * W + Math.sin(tSec * 1.1 + i) * 32;
      const ly = 1320 + seeded01(seed + 41, i * 2 + 1) * 360 + Math.cos(tSec * 0.9 + i) * 14;
      ctx.fillStyle = i % 2 === 0 ? "#D97706" : "#B45309";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 11, 5.5, Math.sin(tSec + i) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#0D1524", 0.8);
    return;
  }

  if (worldId === "sabr_chefchaouen_indigo_stepped_archway_twilight") {
    // Tranquil Chefchaouen indigo-and-cerulean medina archway with cedar door & warm lantern glow
    fillSky(ctx, [
      [0, "#050A1C"],
      [0.36, "#10214E"],
      [0.72, "#1D4E89"],
      [0.92, "#3878B8"],
      [1, "#0B1633"],
    ]);
    drawStarfield(ctx, seed + 47, tSec, 40, 740, "#E0F2FE");
    ctx.save();
    const floorY = 1448;

    // Deep cerulean & powder-blue limewashed medina walls
    ctx.fillStyle = "#2563A6";
    ctx.fillRect(0, 680, W, floorY - 680);
    ctx.fillStyle = "#3B82C4";
    ctx.fillRect(0, 1080, W, floorY - 1080);

    // Central horseshoe archway recess with carved warm cedar sanctuary door
    ctx.fillStyle = "#122B59";
    drawHorseshoeArchCutout(ctx, 540, floorY, 210, 600);
    ctx.fill();
    ctx.fillStyle = "#6B3E22";
    drawHorseshoeArchCutout(ctx, 540, floorY, 170, 540);
    ctx.fill();
    // Carved vertical cedar door stiles & brass ring knockers
    ctx.strokeStyle = "#472714";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(540, floorY - 520);
    ctx.lineTo(540, floorY);
    ctx.stroke();

    // Terracotta clay planters grounded flush on floorY flanking the arch
    for (const px of [210, 870]) {
      ctx.fillStyle = "#B45309";
      ctx.fillRect(px - 34, floorY - 74, 68, 74);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(px, floorY - 96, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    drawHangingBrassLantern(ctx, 540, 850, 74, 0.94, tSec, 0.8);

    // Powder-blue limewashed stone steps & courtyard floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#4B83BD");
    floorG.addColorStop(1, "#102347");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#050A1C", 0.82);
    return;
  }

  if (worldId === "sabr_qom_brick_caravanserai_vaulted_gallery_night") {
    // Vaulted Silk Road baked-brick caravanserai hall with starlight oculus & recessed niches
    fillSky(ctx, [
      [0, "#08070E"],
      [0.42, "#1C1414"],
      [0.8, "#3B241A"],
      [1, "#140B08"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Starlit ceiling oculus aperture casting a soft moonlight cone
    ctx.fillStyle = "#0B1633";
    ctx.beginPath();
    ctx.ellipse(540, 560, 170, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    const coneG = ctx.createLinearGradient(540, 560, 540, floorY);
    coneG.addColorStop(0, "rgba(224, 242, 254, 0.22)");
    coneG.addColorStop(1, "rgba(224, 242, 254, 0)");
    ctx.fillStyle = coneG;
    ctx.beginPath();
    ctx.moveTo(390, 570);
    ctx.lineTo(690, 570);
    ctx.lineTo(820, floorY);
    ctx.lineTo(260, floorY);
    ctx.closePath();
    ctx.fill();

    // Ribbed baked-brick pointed vault arches receding cleanly
    ctx.fillStyle = "#6E432C";
    ctx.fillRect(0, 740, W, floorY - 740);
    for (const ax of [185, 540, 895]) {
      ctx.fillStyle = "#24140E";
      drawPointedArchCutout(ctx, ax, floorY, 138, 525);
      ctx.fill();
      ctx.strokeStyle = "#A36B46";
      ctx.lineWidth = 10;
      drawPointedArchCutout(ctx, ax, floorY, 150, 540);
      ctx.stroke();
    }

    drawHangingBrassLantern(ctx, 185, 922, 84, 0.92, tSec, 0.2);
    drawHangingBrassLantern(ctx, 895, 922, 84, 0.92, tSec, 1.9);

    // Warm brick-herringbone gallery floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#5B3623");
    floorG.addColorStop(1, "#180E09");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#08070E", 0.82);
    return;
  }

  if (worldId === "sabr_zanzibar_coral_stone_veranda_ocean_dawn") {
    // Swahili coral-limestone veranda with carved wooden pillars & tranquil Indian Ocean dawn
    fillSky(ctx, [
      [0, "#081422"],
      [0.36, "#173D59"],
      [0.66, "#3C8DAD"],
      [0.86, "#F7C893"],
      [1, "#14262E"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Calm turquoise ocean band & golden dawn reflection ripples
    const seaG = ctx.createLinearGradient(0, 1020, 0, floorY);
    seaG.addColorStop(0, "#237C94");
    seaG.addColorStop(1, "#0E3F50");
    ctx.fillStyle = seaG;
    ctx.fillRect(0, 1020, W, floorY - 1020);

    for (let r = 0; r < 6; r++) {
      const rw = 240 - r * 26 + Math.sin(tSec * 1.8 + r) * 18;
      ctx.fillStyle = "rgba(255, 232, 168, 0.36)";
      ctx.fillRect(540 - rw * 0.5, 1052 + r * 32, rw, 7);
    }

    // Coral-stone veranda pillars & carved Zanzibar hardwood lintel beam
    ctx.fillStyle = "#54341E";
    ctx.fillRect(0, 560, W, 42);
    ctx.fillStyle = "#D4C9B8";
    ctx.fillRect(92, 602, 54, floorY - 602);
    ctx.fillRect(934, 602, 54, floorY - 602);
    ctx.fillStyle = "#BDB09C";
    ctx.fillRect(146, floorY - 150, 788, 28);

    drawHangingBrassLantern(ctx, 825, 602, 92, 0.9, tSec, 1.5);

    // Polished coral-stone veranda terrace floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#A99B88");
    floorG.addColorStop(1, "#2A241E");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 420,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#081422", 0.8);
    return;
  }

  if (worldId === "sabr_cappadocia_tuff_stone_valley_terrace_stars") {
    // Sculpted Cappadocia tuff-stone valley terrace & arched rock alcove under starry twilight
    fillSky(ctx, [
      [0, "#050716"],
      [0.38, "#161B3B"],
      [0.7, "#473759"],
      [0.88, "#C67B5C"],
      [1, "#1D1310"],
    ]);
    drawStarfield(ctx, seed + 59, tSec, 52, 860, "#FEF3C7");
    ctx.save();
    const floorY = 1448;

    // Distant sculpted conical volcanic tuff formations across valley horizon
    ctx.fillStyle = "#3E2D38";
    const cones: Array<[number, number, number]> = [
      [150, 990, 95],
      [340, 1050, 110],
      [620, 960, 105],
      [840, 1020, 120],
      [990, 980, 90],
    ];
    for (const [cx, topY, hw] of cones) {
      ctx.beginPath();
      ctx.moveTo(cx - hw, floorY);
      ctx.lineTo(cx - hw * 0.25, topY);
      ctx.lineTo(cx + hw * 0.25, topY);
      ctx.lineTo(cx + hw, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Carved honey-tuff arched stone terrace parapet & lantern post on right
    ctx.fillStyle = "#8C6550";
    ctx.fillRect(0, floorY - 148, W, 148);
    ctx.fillStyle = "#A87C64";
    ctx.fillRect(0, floorY - 166, W, 22);
    // Grounded carved stone lantern pillar on right with hanging bracket
    ctx.fillStyle = "#7D5844";
    ctx.fillRect(830, 820, 62, floorY - 820);
    ctx.fillRect(740, 820, 152, 22);
    drawHangingBrassLantern(ctx, 760, 842, 74, 0.9, tSec, 2.1);

    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#755240");
    floorG.addColorStop(1, "#1F1410");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 410,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#050716", 0.82);
    return;
  }

  if (worldId === "sabr_algiers_casbah_arched_gallery_sea_breeze") {
    // Whitewashed Algiers Casbah arcaded gallery with blue-tiled dado & sunlit Mediterranean sea
    fillSky(ctx, [
      [0, "#0A1A32"],
      [0.36, "#1E4B7A"],
      [0.72, "#6AAED6"],
      [0.92, "#D8EEF9"],
      [1, "#1B2A38"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Deep Mediterranean blue sea visible through gallery arches
    ctx.fillStyle = "#155E8A";
    ctx.fillRect(0, 1080, W, floorY - 1080);

    // Crisp whitewashed gallery wall with 3 pointed arches & cobalt ceramic tile dado
    ctx.fillStyle = "#EDEBE6";
    ctx.fillRect(0, 740, W, floorY - 740);
    ctx.fillStyle = "#1D5E96";
    ctx.fillRect(0, floorY - 190, W, 190);
    ctx.fillStyle = "#F5F3EE";
    for (let x = 0; x < W; x += 48) {
      ctx.fillRect(x + 12, floorY - 178, 24, 24);
      ctx.fillRect(x + 12, floorY - 118, 24, 24);
    }

    for (const ax of [200, 540, 880]) {
      ctx.fillStyle = "#165A85";
      drawPointedArchCutout(ctx, ax, floorY - 190, 130, 390);
      ctx.fill();
      ctx.strokeStyle = "#C8D6E5";
      ctx.lineWidth = 8;
      drawPointedArchCutout(ctx, ax, floorY - 190, 140, 405);
      ctx.stroke();
    }

    drawHangingBrassLantern(ctx, 200, 862, 74, 0.88, tSec, 0.6);
    drawHangingBrassLantern(ctx, 880, 862, 74, 0.88, tSec, 2.3);

    // Sunlit pale marble gallery floor
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#CBD5E1");
    floorG.addColorStop(1, "#334155");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });
    drawTopCaptionProtectionVeil(ctx, "#0A1A32", 0.78);
    return;
  }

  if (worldId === "sabr_pirin_granite_alpine_spring_pine_dawn") {
    // Bulgarian Pirin granite alpine stone spring fountain framed by tall dark pines & golden sunrise
    fillSky(ctx, [
      [0, "#08121E"],
      [0.36, "#1B3B54"],
      [0.68, "#5A8D9A"],
      [0.88, "#F5D29A"],
      [1, "#14201A"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Dramatic granite Pirin alpine peaks catching golden dawn glow
    ctx.fillStyle = "#3E5263";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(180, 860);
    ctx.lineTo(410, 1080);
    ctx.lineTo(660, 790);
    ctx.lineTo(920, 1030);
    ctx.lineTo(W, 910);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Golden dawn sun-lit granite peak facets
    ctx.fillStyle = "rgba(253, 224, 154, 0.34)";
    ctx.beginPath();
    ctx.moveTo(660, 790);
    ctx.lineTo(750, 960);
    ctx.lineTo(640, 980);
    ctx.closePath();
    ctx.fill();

    // Tall Balkan pine silhouettes framing left and right
    ctx.fillStyle = "#132A22";
    for (const [tx, h] of [
      [95, 560],
      [215, 450],
      [885, 480],
      [990, 580],
    ] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.moveTo(tx, floorY - h);
      ctx.lineTo(tx - 78, floorY);
      ctx.lineTo(tx + 78, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded Bulgarian carved granite mountain cheshma spring trough on right
    ctx.fillStyle = "#6B7280";
    ctx.fillRect(720, floorY - 230, 185, 230);
    ctx.fillStyle = "#4B5563";
    ctx.fillRect(670, floorY - 82, 240, 82);
    // Clear shimmering mountain water stream from brass spout
    ctx.fillStyle = "#7DD3FC";
    ctx.fillRect(712, floorY - 156, 12, 80);
    ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
    ctx.fillRect(684, floorY - 78, 120, 14);

    // Mossy granite alpine meadow terrace
    const floorG = ctx.createLinearGradient(0, floorY, 0, H);
    floorG.addColorStop(0, "#3A5443");
    floorG.addColorStop(1, "#121C16");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();

    drawPack11Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 410,
      floorY,
      scale: 1.0,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "travel_tunic",
    });
    drawTopCaptionProtectionVeil(ctx, "#08121E", 0.8);
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR WORLDS (0 HUMANS, 0 ANIMALS)
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_golden_key_unlocking_carved_cedar_gate") {
    // Ornate brass key turning as monumental carved cedar sanctuary double doors part to Fajr light
    fillSky(ctx, [
      [0, "#070914"],
      [0.45, "#191529"],
      [0.82, "#3B281B"],
      [1, "#120B08"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const openFrac = smoothstep01((p - 0.18) / 0.82);
    const floorY = 1480;

    // Radiant golden Fajr light streaming through the expanding central doorway gap
    const gapHalf = 18 + openFrac * 225;
    const beamG = ctx.createRadialGradient(540, 1080, 12, 540, 1080, 480 * pulse);
    beamG.addColorStop(0, "rgba(255, 250, 214, 0.96)");
    beamG.addColorStop(0.45, "rgba(250, 204, 21, 0.45)");
    beamG.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = beamG;
    ctx.fillRect(540 - gapHalf, 680, gapHalf * 2, floorY - 680);

    // Left and right carved cedar door leaves parting cleanly inside a stone arch frame
    const leafW = 240;
    ctx.fillStyle = "#5C351E";
    ctx.fillRect(540 - gapHalf - leafW, 690, leafW, floorY - 690);
    ctx.fillRect(540 + gapHalf, 690, leafW, floorY - 690);
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 6;
    ctx.strokeRect(540 - gapHalf - leafW + 24, 740, leafW - 48, floorY - 790);
    ctx.strokeRect(540 + gapHalf + 24, 740, leafW - 48, floorY - 790);

    // Ornate golden key turning smoothly in foreground center-bottom
    const keyRot = p * Math.PI * 0.5;
    ctx.save();
    ctx.translate(540, 1180);
    ctx.rotate(keyRot);
    ctx.strokeStyle = "#FACC15";
    ctx.fillStyle = "#F59E0B";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(-95, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(-53, -10, 175, 20);
    ctx.fillRect(72, 10, 18, 36);
    ctx.fillRect(102, 10, 18, 28);
    ctx.restore();

    ctx.fillStyle = "#1A120D";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#070914", 0.8);
    return;
  }

  if (worldId === "sabr_deep_ocean_trench_rising_noor_column") {
    // Abyssal midnight-blue ocean trench illuminated by an ascending vertical column of golden guidance
    fillSky(ctx, [
      [0, "#020612"],
      [0.45, "#051428"],
      [0.8, "#082542"],
      [1, "#020A16"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);

    // Steep jagged abyssal basalt trench walls left & right
    ctx.fillStyle = "#040B18";
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(310, 960);
    ctx.lineTo(240, 1460);
    ctx.lineTo(360, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 560);
    ctx.lineTo(770, 960);
    ctx.lineTo(840, 1460);
    ctx.lineTo(720, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Vertical luminous Noor guidance column rising from deep trench toward top water surface
    const colW = (110 + p * 120) * pulse;
    const colG = ctx.createLinearGradient(540 - colW, 0, 540 + colW, 0);
    colG.addColorStop(0, "rgba(250, 204, 21, 0)");
    colG.addColorStop(0.5, "rgba(255, 247, 198, 0.85)");
    colG.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = colG;
    const topY = 1580 - p * 1020;
    ctx.fillRect(540 - colW, topY, colW * 2, H - topY);

    // Smoothly rising golden motes along the central shaft (smooth edge fade, 0 wrap pop)
    for (let i = 0; i < 28; i++) {
      const mx = 540 + Math.sin(i * 1.9 + tSec * 0.9) * (32 + (i % 5) * 26);
      const uY = ((((i * 42 + p * 680) % 1080) + 1080) % 1080) / 1080;
      const my = 1650 - uY * 1080;
      const moteFade = Math.sin(uY * Math.PI);
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.78 * moteFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3 + (i % 3) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#020612", 0.82);
    return;
  }

  if (worldId === "sabr_stone_arch_keystone_locking_into_place") {
    // Dressed limestone arch voussoirs with the luminous golden keystone descending smoothly to lock the arch
    fillSky(ctx, [
      [0, "#080D1B"],
      [0.45, "#192642"],
      [0.82, "#3A4B6B"],
      [1, "#121724"],
    ]);
    drawStarfield(ctx, seed + 67, tSec, 34, 920, "#FDE68A");
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = 540;
    const cy = 1140;
    const archR = 320;

    // Grounded stone piers supporting the arch
    ctx.fillStyle = "#9C8F7C";
    ctx.fillRect(cx - archR - 75, cy, 120, H - cy);
    ctx.fillRect(cx + archR - 45, cy, 120, H - cy);

    // 8 dressed voussoir stones curving along the semicircle (4 left, 4 right)
    for (let k = 0; k < 4; k++) {
      const aL = Math.PI + k * 0.34;
      const aR = 0 - k * 0.34;
      for (const ang of [aL, aR]) {
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * archR, cy + Math.sin(ang) * archR);
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.fillStyle = k % 2 === 0 ? "#C7B8A1" : "#AA9981";
        ctx.fillRect(-44, -46, 88, 92);
        ctx.strokeStyle = "#4A4136";
        ctx.lineWidth = 4;
        ctx.strokeRect(-44, -46, 88, 92);
        ctx.restore();
      }
    }

    // Golden keystone smoothly descending into the apex & emitting a C2 lock-in aura
    const dropOffset = (1 - p) * 210;
    const ky = cy - archR - dropOffset;
    const lockAlpha = smoothstep01((p - 0.6) / 0.4);
    if (lockAlpha > 0.005) {
      const glow = ctx.createRadialGradient(cx, cy - archR, 12, cx, cy - archR, 260 * lockAlpha * pulse);
      glow.addColorStop(0, `rgba(255, 245, 190, ${(0.88 * lockAlpha).toFixed(3)})`);
      glow.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy - archR, 260 * lockAlpha * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(cx - 56, ky - 56);
    ctx.lineTo(cx + 56, ky - 56);
    ctx.lineTo(cx + 38, ky + 56);
    ctx.lineTo(cx - 38, ky + 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#080D1B", 0.8);
    return;
  }

  if (worldId === "sabr_parched_salt_flat_blooming_emerald_oasis") {
    // Cracked pale desert salt flat blooming progressively from center into a clear spring & emerald grove
    fillSky(ctx, [
      [0, "#0F172A"],
      [0.42, "#334155"],
      [0.72, "#C28B5B"],
      [0.92, "#F6D8A8"],
      [1, "#3A2C1E"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const floorY = 1140;

    // Parched cracked ochre earth plane
    ctx.fillStyle = "#B8956A";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "#6E5236";
    ctx.lineWidth = 4;
    for (let i = 0; i < 18; i++) {
      const cx = 60 + (i % 6) * 180;
      const cy = floorY + 80 + Math.floor(i / 6) * 210;
      ctx.beginPath();
      ctx.moveTo(cx - 50, cy - 30);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 60, cy + 25);
      ctx.stroke();
    }

    // Expanding emerald meadow & sparkling central spring pool
    const oasisR = 40 + p * 440;
    const turfG = ctx.createRadialGradient(540, 1440, 20, 540, 1440, oasisR);
    turfG.addColorStop(0, "#059669");
    turfG.addColorStop(0.68, "#10B981");
    turfG.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = turfG;
    ctx.beginPath();
    ctx.ellipse(540, 1440, oasisR, oasisR * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clear turquoise oasis spring in the heart
    const poolR = 24 + p * 180;
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.ellipse(540, 1440, poolR, poolR * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Growing emerald reeds & young palm fronds unfurling organically from 0 (0% growth=0.2 pop-in!)
    const growth = smoothstep01((p - 0.15) / 0.85);
    const frondGrowth = smoothstep01((growth - 0.18) / 0.82);
    ctx.fillStyle = "#065F46";
    for (let ti = 0; ti < 4; ti++) {
      const ox = [320, 410, 670, 760][ti];
      const sway = Math.sin(tSec * 1.6 + ti * 0.85) * 8;
      const h = 35 + growth * 220;
      ctx.fillRect(ox - 7, 1380 - h, 14, h);
      if (frondGrowth > 0.005) {
        for (let f = -2; f <= 2; f++) {
          ctx.beginPath();
          ctx.ellipse(
            ox + f * 24 * frondGrowth + sway * 0.4 * frondGrowth,
            1380 - h + Math.abs(f) * 8 * frondGrowth,
            34 * frondGrowth,
            10 * frondGrowth,
            f * (0.14 + 0.20 * frondGrowth) + sway * 0.008,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#0F172A", 0.78);
    return;
  }

  if (worldId === "sabr_dark_eclipse_parting_into_radiant_dawn") {
    // Deep eclipse disc gliding away from a radiant golden solar corona above calm mountain peaks
    fillSky(ctx, [
      [0, "#03050F"],
      [0.44, "#0C152E"],
      [0.78, "#2A2444"],
      [1, "#0A0C18"],
    ]);
    drawStarfield(ctx, seed + 73, tSec, 48, 1280, "#FEF3C7");
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = 540;
    const cy = 990;

    // Expanding golden solar corona radiance as the dark veil slides away
    const coronaR = (230 + p * 230) * pulse;
    const glow = ctx.createRadialGradient(cx, cy, 80, cx, cy, coronaR);
    glow.addColorStop(0, "rgba(255, 250, 212, 0.96)");
    glow.addColorStop(0.42, "rgba(250, 204, 21, 0.48)");
    glow.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
    ctx.fill();

    // Blazing golden sun disc
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(cx, cy, 138, 0, Math.PI * 2);
    ctx.fill();

    // Dark obsidian shadow disc gliding smoothly rightward to unveil full dawn
    const offset = p * 285;
    ctx.fillStyle = "#070B18";
    ctx.beginPath();
    ctx.arc(cx + offset, cy - offset * 0.14, 134, 0, Math.PI * 2);
    ctx.fill();

    // Serene dark mountain ridge silhouette grounding the bottom
    ctx.fillStyle = "#0B1120";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 1460);
    ctx.lineTo(290, 1320);
    ctx.lineTo(540, 1410);
    ctx.lineTo(820, 1290);
    ctx.lineTo(W, 1420);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#03050F", 0.82);
    return;
  }

  if (worldId === "sabr_copper_sundial_gnomon_sweeping_prayer_arc") {
    // Sculpted bronze courtyard sundial whose luminous shadow sweeps across inlaid marble time markers
    fillSky(ctx, [
      [0, "#090F1E"],
      [0.44, "#1D314F"],
      [0.78, "#4A667C"],
      [1, "#181C24"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = 540;
    const cy = 1140;

    // Grounded carved octagonal marble sundial plinth
    ctx.fillStyle = "#E5DDD0";
    ctx.beginPath();
    ctx.arc(cx, cy, 340, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#B4833E";
    ctx.lineWidth = 14;
    ctx.stroke();

    // Inner brass hour ring & 12 geometric golden markers
    ctx.strokeStyle = "#C69546";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 270, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 230, cy + Math.sin(a) * 230);
      ctx.lineTo(cx + Math.cos(a) * 295, cy + Math.sin(a) * 295);
      ctx.stroke();
    }

    // Sweeping luminous golden time sector & crisp gnomon shadow
    const startA = -Math.PI * 0.82;
    const sweepA = startA + p * Math.PI * 0.92;
    ctx.fillStyle = "rgba(245, 158, 11, 0.28)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 268, startA, sweepA);
    ctx.closePath();
    ctx.fill();

    // Central raised bronze triangular gnomon & sweeping ray
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepA) * 270, cy + Math.sin(sweepA) * 270);
    ctx.stroke();

    ctx.fillStyle = "#78491C";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 110);
    ctx.lineTo(cx + 28, cy + 16);
    ctx.lineTo(cx - 28, cy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#090F1E", 0.8);
    return;
  }

  if (worldId === "sabr_woven_silk_loom_threads_forming_star_pattern") {
    // Heritage wooden handloom warp & weft threads interlacing into a glowing 8-point geometric star
    fillSky(ctx, [
      [0, "#0A0C18"],
      [0.45, "#192038"],
      [0.82, "#2D211B"],
      [1, "#120D0B"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);

    // Timber loom frame pillars left/right & top/bottom beams
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(110, 580, 44, 1020);
    ctx.fillRect(926, 580, 44, 1020);
    ctx.fillRect(96, 580, 888, 38);
    ctx.fillRect(96, 1560, 888, 38);

    // Taut vertical cream-gold warp threads
    ctx.strokeStyle = "rgba(254, 243, 199, 0.28)";
    ctx.lineWidth = 3;
    for (let x = 185; x <= 895; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 618);
      ctx.lineTo(x, 1560);
      ctx.stroke();
    }

    // Woven emerald-and-gold tapestry rising smoothly from bottom beam
    const wovenH = 80 + p * 810;
    const topWeaveY = 1560 - wovenH;
    ctx.fillStyle = "#0F4C5C";
    ctx.fillRect(160, topWeaveY, 760, wovenH);

    // Illuminated 8-point geometric star revealed cleanly within the woven area
    ctx.save();
    ctx.beginPath();
    ctx.rect(160, topWeaveY, 760, wovenH);
    ctx.clip();
    ctx.fillStyle = "#F59E0B";
    drawNPointStarPath(ctx, 540, 1140, 8, 220, 130, tSec * 0.08);
    ctx.fill();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 6;
    drawNPointStarPath(ctx, 540, 1140, 8, 175, 102, tSec * 0.08);
    ctx.stroke();
    ctx.restore();

    // Gliding polished cedar shuttle along the active weaving seam
    const shuttleX = 220 + (0.5 + 0.5 * Math.sin(tSec * 2.8)) * 640;
    ctx.fillStyle = "#D4AF63";
    ctx.beginPath();
    ctx.ellipse(shuttleX, topWeaveY, 54, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#0A0C18", 0.8);
    return;
  }

  if (worldId === "sabr_heavy_storm_anvil_clouds_clearing_rainbow_arch") {
    // Dark brooding storm clouds parting smoothly to reveal a calm golden-emerald atmospheric arch over hills
    fillSky(ctx, [
      [0, "#09101C"],
      [0.42, "#1E3A5F"],
      [0.74, "#5D92B1"],
      [0.92, "#F6E2B3"],
      [1, "#1A2E25"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);

    // Subtle translucent golden-emerald atmospheric arch brightening as clouds clear
    if (p > 0.15) {
      const a = smoothstep01((p - 0.15) / 0.85);
      const bands: Array<[number, string]> = [
        [400, `rgba(250, 204, 21, ${(0.38 * a).toFixed(3)})`],
        [372, `rgba(52, 211, 153, ${(0.34 * a).toFixed(3)})`],
        [344, `rgba(56, 189, 248, ${(0.30 * a).toFixed(3)})`],
      ];
      for (const [r, col] of bands) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.arc(540, 1420, r, Math.PI, 0);
        ctx.stroke();
      }
    }

    // Dark storm cloud banks smoothly parting to the left and right edges
    const split = p * 380;
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(280 - split, 840, 230, 0, Math.PI * 2);
    ctx.arc(460 - split, 880, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(800 + split, 840, 230, 0, Math.PI * 2);
    ctx.arc(620 + split, 880, 190, 0, Math.PI * 2);
    ctx.fill();

    // Quiet emerald-green rolling hills along bottom
    ctx.fillStyle = "#1B4332";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 1410);
    ctx.quadraticCurveTo(320, 1290, 620, 1390);
    ctx.quadraticCurveTo(860, 1310, W, 1400);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#09101C", 0.8);
    return;
  }

  if (worldId === "sabr_carved_marble_qanat_water_filling_dry_basins") {
    // Tiered carved white marble courtyard channels filling sequentially from spout to lower octagonal pool
    fillSky(ctx, [
      [0, "#08121E"],
      [0.45, "#17324A"],
      [0.8, "#29586E"],
      [1, "#0D1A22"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);

    // Three stepped carved white marble tiers grounded vertically down the composition
    const tiers: Array<[number, number, number, number]> = [
      [790, 220, 82, smoothstep01(p / 0.35)],
      [1050, 320, 96, smoothstep01((p - 0.25) / 0.38)],
      [1350, 440, 130, smoothstep01((p - 0.52) / 0.45)],
    ];

    for (let i = 0; i < tiers.length; i++) {
      const [ty, halfW, h, fill01] = tiers[i];
      // Carved marble basin exterior
      ctx.fillStyle = "#E2DCD0";
      ctx.fillRect(540 - halfW, ty, halfW * 2, h);
      ctx.strokeStyle = "#A39B8B";
      ctx.lineWidth = 5;
      ctx.strokeRect(540 - halfW, ty, halfW * 2, h);

      // Shimmering aqua water filling each basin smoothly
      if (fill01 > 0.02) {
        const wh = (h - 24) * fill01;
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(540 - halfW + 16, ty + h - 12 - wh, (halfW - 16) * 2, wh);
        ctx.fillStyle = "rgba(224, 242, 254, 0.72)";
        ctx.fillRect(540 - halfW + 30, ty + h - 12 - wh, (halfW - 30) * 2, 6);
      }

      // Cascading water ribbons pouring into the next lower basin
      if (i < tiers.length - 1 && fill01 > 0.7) {
        const nextY = tiers[i + 1][0];
        ctx.fillStyle = "rgba(125, 211, 252, 0.85)";
        ctx.fillRect(540 - 24, ty + h, 48, nextY - (ty + h) + 12);
      }
    }

    // Brass lion-free geometric carved spout at top feeding the first tier
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(514, 650, 52, 64);
    ctx.fillStyle = "rgba(125, 211, 252, 0.9)";
    ctx.fillRect(528, 714, 24, 82);
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#08121E", 0.8);
    return;
  }

  if (worldId === "sabr_iron_scales_dust_blowing_away_golden_leaf") {
    // Balanced antique brass scales where dark dust blows away while a single golden leaf tips the beam
    fillSky(ctx, [
      [0, "#090B14"],
      [0.45, "#1B1E2E"],
      [0.82, "#352C28"],
      [1, "#120F0E"],
    ]);
    ctx.save();
    const p = smoothstep01(progress01);
    const cx = 540;
    const pivotY = 860;

    // Grounded central brass pillar & pedestal
    ctx.fillStyle = "#9A7434";
    ctx.fillRect(cx - 14, pivotY, 28, 610);
    ctx.fillRect(cx - 110, 1455, 220, 34);

    // Beam tilting smoothly downward on the right toward the luminous golden leaf
    const tilt = -0.18 + p * 0.42;
    const arm = 270;
    const lx = cx - Math.cos(tilt) * arm;
    const ly = pivotY - Math.sin(tilt) * arm;
    const rx = cx + Math.cos(tilt) * arm;
    const ry = pivotY + Math.sin(tilt) * arm;

    ctx.strokeStyle = "#EAB308";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.stroke();

    // Hanging chains & scale pans
    for (const [px, py, isRight] of [
      [lx, ly, false],
      [rx, ry, true],
    ] as Array<[number, number, boolean]>) {
      ctx.strokeStyle = "#D4AF63";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 68, py + 210);
      ctx.moveTo(px, py);
      ctx.lineTo(px + 68, py + 210);
      ctx.stroke();

      ctx.fillStyle = "#B88A3E";
      ctx.beginPath();
      ctx.arc(px, py + 210, 82, 0, Math.PI);
      ctx.closePath();
      ctx.fill();

      if (isRight) {
        // Luminous golden leaf resting on right pan
        const leafGlow = ctx.createRadialGradient(px, py + 195, 6, px, py + 195, 110 * pulse);
        leafGlow.addColorStop(0, "rgba(255, 245, 175, 0.85)");
        leafGlow.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = leafGlow;
        ctx.beginPath();
        ctx.arc(px, py + 195, 110 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FACC15";
        ctx.beginPath();
        ctx.ellipse(px, py + 196, 46, 18, -0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Ash & dark dust specks drifting away smoothly into the wind on left pan
        for (let d = 0; d < 12; d++) {
          const dx = px - 30 + (d % 5) * 14 - p * (90 + d * 18);
          const dy = py + 196 - (d % 3) * 8 - p * (35 + d * 9);
          ctx.fillStyle = `rgba(148, 163, 184, ${((1 - p) * 0.78).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 4 + (d % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#090B14", 0.82);
    return;
  }

  if (worldId === "sabr_night_desert_dunes_compass_beam_north") {
    // Moonlit desert dunes with a finely engraved brass compass locking onto a rising horizon beacon
    fillSky(ctx, [
      [0, "#040814"],
      [0.44, "#0E1D3B"],
      [0.78, "#263B5E"],
      [1, "#181410"],
    ]);
    drawStarfield(ctx, seed + 89, tSec, 46, 1020, "#FEF3C7");
    ctx.save();
    const p = smoothstep01(progress01);

    // Calm starlit desert dune silhouettes
    ctx.fillStyle = "#3A2C22";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 1220);
    ctx.quadraticCurveTo(280, 1110, 560, 1210);
    ctx.quadraticCurveTo(840, 1130, W, 1220);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Horizon beacon beam rising softly at center-north
    const beamG = ctx.createLinearGradient(540, 1180, 540, 520);
    beamG.addColorStop(0, `rgba(255, 245, 180, ${(0.25 + p * 0.55).toFixed(3)})`);
    beamG.addColorStop(1, "rgba(255, 245, 180, 0)");
    ctx.fillStyle = beamG;
    ctx.fillRect(512, 520, 56, 660);

    // Engraved foreground brass compass rose whose golden needle settles smoothly onto true north
    const cx = 540;
    const cy = 1430;
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(cx, cy, 195, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#EAB308";
    ctx.lineWidth = 14;
    ctx.stroke();

    // Rotating needle settling from initial offset smoothly to 0 rad (due north)
    const settleAngle = (1 - p) * 1.15 * Math.cos(p * Math.PI * 2.5);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(settleAngle);
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.moveTo(0, -152);
    ctx.lineTo(22, 0);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#94A3B8";
    ctx.beginPath();
    ctx.moveTo(0, 152);
    ctx.lineTo(22, 0);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
    drawTopCaptionProtectionVeil(ctx, "#040814", 0.82);
    return;
  }

  // Default Pack 11 fallback: sabr_shattered_obsidian_wall_revealing_emerald_garden
  fillSky(ctx, [
    [0, "#061210"],
    [0.42, "#10352B"],
    [0.78, "#28725A"],
    [1, "#0B1D16"],
  ]);
  ctx.save();
  const p = smoothstep01(progress01);

  // Radiant golden-emerald terraced sanctuary archway unveiled behind the parting obsidian barrier
  const gardenGlow = ctx.createRadialGradient(540, 1120, 20, 540, 1120, 420 * pulse);
  gardenGlow.addColorStop(0, "rgba(254, 249, 195, 0.92)");
  gardenGlow.addColorStop(0.45, "rgba(52, 211, 153, 0.42)");
  gardenGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = gardenGlow;
  ctx.beginPath();
  ctx.arc(540, 1120, 420 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 10;
  drawPointedArchCutout(ctx, 540, 1480, 220, 620);
  ctx.stroke();

  // Dark obsidian geometric shards separating cleanly outward to left and right
  const spread = p * 460;
  ctx.fillStyle = "#0F172A";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const sx = 540 + side * (85 + spread * (0.65 + (i % 3) * 0.2));
    const sy = 760 + row * 185;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(side * p * (0.28 + (i % 3) * 0.14));
    ctx.beginPath();
    ctx.moveTo(-88, -74);
    ctx.lineTo(84, -56);
    ctx.lineTo(68, 76);
    ctx.lineTo(-76, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  drawTopCaptionProtectionVeil(ctx, "#061210", 0.8);
}
