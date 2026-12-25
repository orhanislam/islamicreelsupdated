/**
 * SABR 2D LIVING WORLDS — PACK 8 (+24 Signature 60fps Salafi Halal Worlds -> 208 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 8 actions: unroll_prayer_rug, tend_lantern_wick,
 *        inspect_compass_qibla, harvest_olive_basket, plus all prior actions) when
 *        `beat.action !== "symbolic_only"`, and automatically clearing to 0 human figures when
 *        `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Monumental Brass Hourglass Turning Sand to Starlight,
 *        Iron Chains Shattering into Gold Motes, Cracked Desert Clay Blooming Turquoise Spring,
 *        Brass Astrolabe Rings Aligning Around Central Noor, Storm Clouds Parting to Fajr Horizon,
 *        Ancient Stone Arch Bridge Spanning Misty Chasm, Steadfast Lantern Multiplying Flame,
 *        Three-Tiered Carved Marble Shadirvan Overflowing, Weathered Cedar Roots Anchoring Cliff,
 *        Ink Drop Blooming 16-Fold Geometric Rosette, Mountain Cavern Opening to Emerald Valley,
 *        Razor-Crisp Crescent Hilal Rising Over Calm Dunes).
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

export type Sabr2DPack8CharacterWorldId =
  | "sabr_kairouan_great_mosque_ribbed_courtyard"
  | "sabr_fez_al_qarawiyyin_emerald_tiled_court"
  | "sabr_isfahan_shah_mosaic_cobalt_iwan"
  | "sabr_plovdiv_old_town_cobble_baywindow_lane"
  | "sabr_yemen_shibam_mudbrick_tower_terrace"
  | "sabr_sinai_granite_summit_dawn_overlook"
  | "sabr_marrakech_koutoubia_orange_grove_walk"
  | "sabr_bosphorus_wooden_yali_pier_lantern_fog"
  | "sabr_granada_generalife_cypress_water_stair"
  | "sabr_pamir_stone_caravan_pass_starry_camp"
  | "sabr_mediterranean_olive_press_stone_vault"
  | "sabr_kashgar_brick_bazaar_arched_skylight";

export type Sabr2DPack8SymbolicWorldId =
  | "sabr_hourglass_amber_sand_turning_to_stars"
  | "sabr_iron_chains_shattering_into_gold_motes"
  | "sabr_cracked_desert_clay_blooming_spring"
  | "sabr_brass_astrolabe_rings_aligning_noor"
  | "sabr_storm_clouds_parting_to_fajr_horizon"
  | "sabr_ancient_stone_bridge_across_dark_chasm"
  | "sabr_twin_lantern_flame_multiplying_darkness"
  | "sabr_carved_marble_fountain_overflowing_tiers"
  | "sabr_weathered_cedar_roots_anchoring_cliff"
  | "sabr_ink_drop_blooming_geometric_rosette"
  | "sabr_mountain_tunnel_opening_to_emerald_valley"
  | "sabr_crescent_hilal_rising_over_calm_dunes";

export type Sabr2DPack8WorldId =
  | Sabr2DPack8CharacterWorldId
  | Sabr2DPack8SymbolicWorldId;

export const SABR_2D_PACK8_CHARACTER_WORLDS: readonly Sabr2DPack8CharacterWorldId[] = [
  "sabr_kairouan_great_mosque_ribbed_courtyard",
  "sabr_fez_al_qarawiyyin_emerald_tiled_court",
  "sabr_isfahan_shah_mosaic_cobalt_iwan",
  "sabr_plovdiv_old_town_cobble_baywindow_lane",
  "sabr_yemen_shibam_mudbrick_tower_terrace",
  "sabr_sinai_granite_summit_dawn_overlook",
  "sabr_marrakech_koutoubia_orange_grove_walk",
  "sabr_bosphorus_wooden_yali_pier_lantern_fog",
  "sabr_granada_generalife_cypress_water_stair",
  "sabr_pamir_stone_caravan_pass_starry_camp",
  "sabr_mediterranean_olive_press_stone_vault",
  "sabr_kashgar_brick_bazaar_arched_skylight",
] as const;

export const SABR_2D_PACK8_SYMBOLIC_WORLDS: readonly Sabr2DPack8SymbolicWorldId[] = [
  "sabr_hourglass_amber_sand_turning_to_stars",
  "sabr_iron_chains_shattering_into_gold_motes",
  "sabr_cracked_desert_clay_blooming_spring",
  "sabr_brass_astrolabe_rings_aligning_noor",
  "sabr_storm_clouds_parting_to_fajr_horizon",
  "sabr_ancient_stone_bridge_across_dark_chasm",
  "sabr_twin_lantern_flame_multiplying_darkness",
  "sabr_carved_marble_fountain_overflowing_tiers",
  "sabr_weathered_cedar_roots_anchoring_cliff",
  "sabr_ink_drop_blooming_geometric_rosette",
  "sabr_mountain_tunnel_opening_to_emerald_valley",
  "sabr_crescent_hilal_rising_over_calm_dunes",
] as const;

export const SABR_2D_PACK8_WORLDS: readonly Sabr2DPack8WorldId[] = [
  ...SABR_2D_PACK8_CHARACTER_WORLDS,
  ...SABR_2D_PACK8_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack8World(id: string): id is Sabr2DPack8WorldId {
  return (SABR_2D_PACK8_WORLDS as readonly string[]).includes(id);
}

export interface Pack8BeatActorContext {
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
  const sway = Math.sin(tSec * 1.55 + phase) * 8 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.4 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 132 * scale * (1 + Math.sin(tSec * 2.4 + phase) * 0.08);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 6, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 234, 166, 0.85)");
  g.addColorStop(0.46, "rgba(245, 182, 78, 0.30)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Hexagonal architectural mosque brass lantern (0 Aladdin spout!)
  ctx.fillStyle = "#281D13";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + 24 * scale, ly + 18 * scale);
  ctx.lineTo(lx + 20 * scale, ly + 62 * scale);
  ctx.lineTo(lx, ly + 78 * scale);
  ctx.lineTo(lx - 20 * scale, ly + 62 * scale);
  ctx.lineTo(lx - 24 * scale, ly + 18 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE8A2";
  ctx.fillRect(lx - 11 * scale, ly + 22 * scale, 22 * scale, 34 * scale);
  ctx.strokeStyle = "#D9B15F";
  ctx.lineWidth = 2.4 * scale;
  ctx.strokeRect(lx - 11 * scale, ly + 22 * scale, 22 * scale, 34 * scale);
  ctx.restore();
}

function drawTopCaptionProtectionVeil(ctx: any, baseHex = "#060B16", maxAlpha = 0.78): void {
  const veil = ctx.createLinearGradient(0, 0, 0, 560);
  veil.addColorStop(0, baseHex);
  veil.addColorStop(0.42, baseHex);
  veil.addColorStop(0.74, `rgba(6, 11, 22, ${(maxAlpha * 0.55).toFixed(3)})`);
  veil.addColorStop(1, "rgba(6, 11, 22, 0)");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, 560);
}

function drawPack8Hero(
  ctx: any,
  beat: Pack8BeatActorContext | undefined,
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

export function renderSabr2DPack8World(
  ctx: any,
  worldId: Sabr2DPack8WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 197,
  beat?: Pack8BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_kairouan_great_mosque_ribbed_courtyard") {
    // Historic Kairouan ochre-sandstone hypostyle arcade, stepped square minaret & ribbed dome at golden Fajr
    fillSky(ctx, [
      [0, "#0E1629"],
      [0.36, "#2D3856"],
      [0.68, "#C68449"],
      [0.88, "#F5CFA0"],
      [1, "#2A1F16"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Warm rising morning sun halo behind the stepped square minaret
    const sunG = ctx.createRadialGradient(780, 960, 18, 780, 960, 380 * pulse);
    sunG.addColorStop(0, "rgba(255, 240, 190, 0.72)");
    sunG.addColorStop(0.5, "rgba(245, 178, 86, 0.28)");
    sunG.addColorStop(1, "rgba(245, 178, 86, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(780, 960, 380 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Stepped 3-tier Kairouan square limestone minaret rising from back arcade
    ctx.fillStyle = "#C8A372";
    ctx.fillRect(670, 690, 220, 410);
    ctx.fillStyle = "#B38B59";
    ctx.fillRect(705, 575, 150, 120);
    ctx.fillStyle = "#DFBE8F";
    ctx.fillRect(738, 505, 84, 72);
    // Ribbed crowning dome atop minaret
    ctx.fillStyle = "#EAD1A8";
    ctx.beginPath();
    ctx.arc(780, 505, 42, Math.PI, 0);
    ctx.fill();
    // Minaret arched windows & crenellations
    ctx.fillStyle = "#3E2C1B";
    for (let w = 0; w < 3; w++) {
      drawPointedArchCutout(ctx, 730 + w * 50, 815, 14, 46);
      ctx.fill();
    }

    // Ribbed ochre dome on left sanctuary bay
    ctx.fillStyle = "#D4AE7B";
    ctx.beginPath();
    ctx.arc(280, 865, 138, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = "#9C7748";
    ctx.lineWidth = 4;
    for (let r = -3; r <= 3; r++) {
      ctx.beginPath();
      ctx.moveTo(280, 728);
      ctx.quadraticCurveTo(280 + r * 42, 795, 280 + r * 38, 865);
      ctx.stroke();
    }

    // Continuous ochre stone courtyard arcade with horseshoe arches grounded flush on floorY
    ctx.fillStyle = "#B99161";
    ctx.fillRect(0, 865, W, floorY - 865);
    const bays = [110, 325, 540, 755, 970];
    for (const bx of bays) {
      ctx.fillStyle = "#2E2015";
      drawPointedArchCutout(ctx, bx, floorY, 82, 430);
      ctx.fill();
      ctx.strokeStyle = "#E8CE9F";
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    // Grounded carved sandstone courtyard sundial plinth on far right flush on floorY
    ctx.fillStyle = "#D5B587";
    ctx.fillRect(855, floorY - 120, 96, 120);
    ctx.fillStyle = "#9C784A";
    ctx.fillRect(845, floorY - 134, 116, 16);

    // Sweeping white-marble & limestone flagstone courtyard floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#755E44");
    fg.addColorStop(1, "#2A1F15");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(255, 236, 200, 0.22)";
    ctx.lineWidth = 2;
    for (let k = -2; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 190, floorY);
      ctx.lineTo(W * 0.5 + (k * 190 - W * 0.5) * 1.7, H);
      ctx.stroke();
    }

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 420,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0B1222", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_fez_al_qarawiyyin_emerald_tiled_court") {
    // Fez scholarly courtyard with glazed emerald green eaves, carved white stucco arches & zellij pavilion
    fillSky(ctx, [
      [0, "#07181B"],
      [0.4, "#123C40"],
      [0.76, "#2E6F68"],
      [1, "#0C1E1E"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Back carved white stucco courtyard wall & glazed emerald pyramidal pavilion roofs
    ctx.fillStyle = "#E7E1D3";
    ctx.fillRect(0, 790, W, floorY - 790);

    // Glazed emerald green tiled roof eaves with scalloped ceramic ridges
    ctx.fillStyle = "#0F6B4B";
    ctx.beginPath();
    ctx.moveTo(0, 795);
    ctx.lineTo(240, 660);
    ctx.lineTo(840, 660);
    ctx.lineTo(W, 795);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 3;
    for (let t = 60; t < W; t += 48) {
      ctx.beginPath();
      ctx.moveTo(t, 795);
      ctx.lineTo(540 + (t - 540) * 0.62, 662);
      ctx.stroke();
    }

    // Central projecting Fez water-pavilion canopy on slim marble columns flush on floorY
    const cols = [150, 380, 700, 930];
    for (let i = 0; i < cols.length - 1; i++) {
      const cx = (cols[i] + cols[i + 1]) * 0.5;
      const hw = (cols[i + 1] - cols[i]) * 0.44;
      ctx.fillStyle = "#162A2C";
      drawPointedArchCutout(ctx, cx, floorY - 120, hw, 410);
      ctx.fill();
      ctx.strokeStyle = "#C9A55A";
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    // Lower geometric emerald-cobalt-ivory zellij dado band across back wall
    ctx.fillStyle = "#145349";
    ctx.fillRect(0, floorY - 165, W, 165);
    for (let x = 24; x < W; x += 64) {
      ctx.fillStyle = x % 128 === 24 ? "#F5E8C7" : "#1D4ED8";
      drawNPointStarPath(ctx, x, floorY - 82, 8, 22, 11, 0);
      ctx.fill();
    }

    // Slim alabaster columns grounded flush on floorY
    for (const cx of cols) {
      ctx.fillStyle = "#F1ECE1";
      ctx.fillRect(cx - 16, 860, 32, floorY - 882);
      ctx.fillStyle = "#C5A059";
      ctx.fillRect(cx - 26, floorY - 22, 52, 22);
    }

    // Anchored brass sanctuary lantern hanging from central stucco arch
    drawHangingBrassLantern(ctx, 540, 804, 128, 0.9, tSec, 1.1);

    // Subtle shimmering marble court floor with zellij border strip
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#1D3835");
    fg.addColorStop(1, "#0B1717");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#061417", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_isfahan_shah_mosaic_cobalt_iwan") {
    // Monumental cobalt-and-gold tiled pointed iwan vault with cascading muqarnas honeycomb facets & mirror pool
    fillSky(ctx, [
      [0, "#040A1C"],
      [0.42, "#0D2152"],
      [0.78, "#1E438B"],
      [1, "#081228"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Towering cobalt ceramic facade flanking the grand central iwan
    ctx.fillStyle = "#0F295C";
    ctx.fillRect(0, 500, W, floorY - 500);
    // Ornamental gold geometric tile frame border
    ctx.strokeStyle = "#E6BD63";
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 524, W - 96, floorY - 524);

    // Twin turquoise-tiled minarets flanking the high iwan parapet
    for (const mx of [125, W - 125]) {
      ctx.fillStyle = "#0E7490";
      ctx.fillRect(mx - 36, 460, 72, 340);
      ctx.fillStyle = "#F3C969";
      ctx.fillRect(mx - 44, 560, 88, 18);
      ctx.fillRect(mx - 44, 650, 88, 18);
    }

    // Deep grand pointed iwan portal recess
    ctx.fillStyle = "#081633";
    drawPointedArchCutout(ctx, W * 0.5, floorY, 360, 830);
    ctx.fill();
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Cascading geometric muqarnas honeycomb vault tiers inside upper iwan apex
    for (let row = 0; row < 5; row++) {
      const ry = 695 + row * 56;
      const count = 3 + row * 2;
      const span = 120 + row * 104;
      for (let c = 0; c < count; c++) {
        const cx = W * 0.5 - span * 0.5 + (c + 0.5) * (span / count);
        ctx.fillStyle = (row + c) % 2 === 0 ? "#1D4ED8" : "#0E7490";
        drawPointedArchCutout(ctx, cx, ry + 48, 28, 52);
        ctx.fill();
        ctx.strokeStyle = "rgba(253, 224, 118, 0.72)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Hanging central cobalt-and-gold sanctuary chandelier anchored cleanly from iwan apex
    drawHangingBrassLantern(ctx, W * 0.5, 616, 165, 0.94, tSec, 0.2);

    // Polished obsidian-turquoise reflecting courtyard floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#10284B");
    fg.addColorStop(0.55, "#0B1B36");
    fg.addColorStop(1, "#050B18");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    // Gentle luminous water-mirror shimmer bands on floor
    ctx.strokeStyle = "rgba(125, 211, 252, 0.24)";
    ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      const y = floorY + 55 + r * 72;
      ctx.beginPath();
      ctx.moveTo(190 + Math.sin(tSec * 1.4 + r) * 24, y);
      ctx.lineTo(890 + Math.cos(tSec * 1.2 + r) * 24, y);
      ctx.stroke();
    }

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#040A1C", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_plovdiv_old_town_cobble_baywindow_lane") {
    // Traditional Bulgarian Old Town stone-and-timber bay-window lane at twilight with warm courtyard gate
    fillSky(ctx, [
      [0, "#0A1021"],
      [0.42, "#1E2B4A"],
      [0.76, "#5C4552"],
      [0.92, "#B37A55"],
      [1, "#181519"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant twilight stars in upper sky
    for (let i = 0; i < 24; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 450 + seeded01(seed, i * 2 + 1) * 320;
      ctx.fillStyle = "rgba(254, 243, 199, 0.6)";
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Left traditional stone courtyard wall & cantilevered dark-timber bay window house
    ctx.fillStyle = "#5B534B";
    ctx.fillRect(0, 1020, 340, floorY - 1020);
    // Warm ochre upper story projecting outward on curved wooden corbels
    ctx.fillStyle = "#B88450";
    ctx.fillRect(0, 680, 390, 355);
    ctx.fillStyle = "#3E271A";
    ctx.fillRect(0, 665, 420, 26); // timber roof eaves
    // Diagonal wooden support braces under cantilevered bay
    ctx.strokeStyle = "#3E271A";
    ctx.lineWidth = 12;
    for (const bx of [210, 340]) {
      ctx.beginPath();
      ctx.moveTo(bx - 35, 1110);
      ctx.lineTo(bx + 18, 1035);
      ctx.stroke();
    }
    // Warm amber lit casement windows
    for (const wx of [68, 196, 305]) {
      ctx.fillStyle = "#FCD34D";
      ctx.fillRect(wx, 770, 56, 104);
      ctx.strokeStyle = "#3E271A";
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, 770, 56, 104);
    }

    // Right indigo-plaster heritage Revival house with timber trim & stone arch portal flush on floorY
    ctx.fillStyle = "#475569";
    ctx.fillRect(720, 1000, W - 720, floorY - 1000);
    ctx.fillStyle = "#2E435A";
    ctx.fillRect(685, 650, W - 685, 365);
    ctx.fillStyle = "#2C1D14";
    ctx.fillRect(650, 635, W - 650, 26);
    for (const wx of [745, 868]) {
      ctx.fillStyle = "#FDE68A";
      ctx.fillRect(wx, 745, 62, 112);
      ctx.strokeStyle = "#2C1D14";
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, 745, 62, 112);
    }
    // Arched oak garden gate on right wall flush on floorY
    ctx.fillStyle = "#3D2618";
    drawPointedArchCutout(ctx, 880, floorY, 76, 265);
    ctx.fill();

    // Wall-mounted iron bracket lantern extending cleanly from right timber facade
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(685, 920);
    ctx.lineTo(610, 920);
    ctx.stroke();
    drawHangingBrassLantern(ctx, 610, 920, 48, 0.78, tSec, 0.8);

    // Wet evening granite cobblestone street flush at floorY
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#35333A");
    fg.addColorStop(1, "#141318");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(255, 224, 150, 0.14)";
    ctx.lineWidth = 2;
    for (let row = 0; row < 6; row++) {
      const ry = floorY + 26 + row * 68;
      for (let col = 0; col < 9; col++) {
        ctx.strokeRect(col * 124 + (row % 2) * 58, ry, 110, 52);
      }
    }

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 460,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0A1021", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_yemen_shibam_mudbrick_tower_terrace") {
    // Iconic Hadramaut mudbrick tower silhouettes with whitewashed crowns under starry desert night
    fillSky(ctx, [
      [0, "#050712"],
      [0.44, "#131833"],
      [0.78, "#332944"],
      [1, "#141012"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Crisp desert starfield & subtle silver crescent moon
    for (let i = 0; i < 40; i++) {
      const sx = seeded01(seed + 9, i * 2) * W;
      const sy = 445 + seeded01(seed + 9, i * 2 + 1) * 440;
      ctx.fillStyle = "rgba(241, 245, 249, 0.72)";
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Tall stepped clay mudbrick towers rising behind the foreground terrace
    const towers = [
      { x: 55, w: 190, top: 690, col: "#7A553A" },
      { x: 268, w: 225, top: 580, col: "#8C6244" },
      { x: 525, w: 215, top: 640, col: "#745036" },
      { x: 770, w: 245, top: 545, col: "#8E6547" },
    ];
    for (const tw of towers) {
      ctx.fillStyle = tw.col;
      ctx.fillRect(tw.x, tw.top, tw.w, floorY - tw.top);
      // Iconic whitewashed gypsum crown band at top of each Shibam tower
      ctx.fillStyle = "#EAE2D3";
      ctx.fillRect(tw.x - 4, tw.top, tw.w + 8, 52);
      // Warm amber lattice windows in neat architectural tiers
      for (let r = 0; r < 4; r++) {
        const wy = tw.top + 88 + r * 110;
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#FCD34D" : "#3E2718";
          ctx.fillRect(tw.x + 26 + c * ((tw.w - 72) / 2), wy, 24, 38);
        }
      }
    }

    // Foreground rooftop whitewashed parapet wall & carved wooden corner pergola post flush on floorY
    ctx.fillStyle = "#5C402C";
    ctx.fillRect(0, floorY - 125, W, 125);
    ctx.fillStyle = "#DFD5C3";
    ctx.fillRect(0, floorY - 142, W, 22);
    // Corner cedar post & horizontal lintel beam anchoring a warm brass rooftop lantern
    ctx.fillStyle = "#3B2416";
    ctx.fillRect(W - 118, 620, 32, floorY - 620);
    ctx.fillRect(W - 320, 620, 234, 24);
    drawHangingBrassLantern(ctx, W - 260, 644, 130, 0.88, tSec, 1.4);

    // Compacted warm desert-terracotta roof terrace floor
    ctx.fillStyle = "#2E2017";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#050712", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sinai_granite_summit_dawn_overlook") {
    // Crimson-gold sunrise breaking over layered rose-granite desert mountains from a quiet stone ridge
    fillSky(ctx, [
      [0, "#120A1E"],
      [0.34, "#3A1E44"],
      [0.64, "#A6443F"],
      [0.82, "#F29D52"],
      [1, "#1D1315"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Radiant dawn sun cresting between distant rose-granite mountain peaks
    const sx = 640;
    const sy = 1045 - progress01 * 48;
    const sg = ctx.createRadialGradient(sx, sy, 20, sx, sy, 420 * pulse);
    sg.addColorStop(0, "rgba(255, 250, 214, 0.94)");
    sg.addColorStop(0.36, "rgba(251, 168, 76, 0.48)");
    sg.addColorStop(1, "rgba(251, 168, 76, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, 420 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Far jagged violet-rose mountain range
    ctx.fillStyle = "#4C2538";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, 1020);
    ctx.lineTo(185, 840);
    ctx.lineTo(390, 985);
    ctx.lineTo(540, 880);
    ctx.lineTo(760, 1020);
    ctx.lineTo(950, 820);
    ctx.lineTo(W, 910);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Mid-ground terracotta-granite jagged escarpment
    ctx.fillStyle = "#2E1A24";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, 1140);
    ctx.lineTo(260, 995);
    ctx.lineTo(485, 1170);
    ctx.lineTo(790, 1040);
    ctx.lineTo(W, 1125);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Low stacked dry-stone ridge marker & wind-sheltered granite terrace flush at floorY
    ctx.fillStyle = "#4A312D";
    ctx.fillRect(0, floorY - 38, W, 38);
    ctx.fillStyle = "#241718";
    ctx.fillRect(0, floorY, W, H - floorY);
    // Subtle golden rim-light along granite terrace edge
    ctx.fillStyle = "rgba(254, 215, 140, 0.55)";
    ctx.fillRect(0, floorY - 40, W, 5);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
    });

    drawTopCaptionProtectionVeil(ctx, "#10081B", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_marrakech_koutoubia_orange_grove_walk") {
    // Warm terracotta Marrakech orchard walls, fruiting bitter-orange trees & distant lantern-lit square tower
    fillSky(ctx, [
      [0, "#140D1B"],
      [0.4, "#3A223A"],
      [0.72, "#9B4B3E"],
      [0.9, "#E89B5B"],
      [1, "#1D1310"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant warm rose-sandstone Koutoubia-style square minaret with arched upper gallery
    ctx.fillStyle = "#A15644";
    ctx.fillRect(725, 580, 165, 540);
    ctx.fillStyle = "#C27256";
    ctx.fillRect(760, 500, 95, 84);
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(807, 488, 12, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta stepped crenellated orchard wall across mid-ground
    ctx.fillStyle = "#8C4838";
    ctx.fillRect(0, 1085, W, floorY - 1085);
    for (let c = 0; c < 15; c++) {
      ctx.fillRect(10 + c * 74, 1054, 44, 34);
    }

    // Three grounded bitter-orange trees in brick garden beds with swaying foliage & glowing orange fruit
    for (const tx of [185, 545, 920]) {
      const sway = Math.sin(tSec * 1.4 + tx * 0.01) * 5;
      ctx.fillStyle = "#5A3825";
      ctx.fillRect(tx - 15, floorY - 360, 30, 360);
      ctx.fillStyle = "#165B3D";
      ctx.beginPath();
      ctx.arc(tx + sway, floorY - 415, 112, 0, Math.PI * 2);
      ctx.arc(tx - 58 + sway * 0.8, floorY - 372, 74, 0, Math.PI * 2);
      ctx.arc(tx + 60 + sway * 0.8, floorY - 372, 74, 0, Math.PI * 2);
      ctx.fill();
      // Ripe glowing bitter-orange fruits nested in canopy
      ctx.fillStyle = "#F97316";
      for (const [ox, oy] of [
        [-45, -420],
        [36, -445],
        [-8, -370],
        [52, -375],
      ]) {
        ctx.beginPath();
        ctx.arc(tx + ox + sway * 0.9, floorY + oy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Red-terracotta flagstone garden promenade flush at floorY
    ctx.fillStyle = "#2E1A15";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 380,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#140D1B", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_bosphorus_wooden_yali_pier_lantern_fog") {
    // Classic carved cedar waterside pier with timber railing, moored wooden boat silhouette & silvery strait mist
    fillSky(ctx, [
      [0, "#081421"],
      [0.42, "#19354B"],
      [0.75, "#4E788E"],
      [0.92, "#9AB8C6"],
      [1, "#0B1620"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Distant hazy Ottoman hillside silhouette with slender mosque dome & twin minarets across the strait
    ctx.fillStyle = "rgba(21, 41, 61, 0.72)";
    ctx.beginPath();
    ctx.moveTo(0, 1120);
    ctx.quadraticCurveTo(320, 975, 640, 1060);
    ctx.quadraticCurveTo(890, 995, W, 1085);
    ctx.lineTo(W, 1190);
    ctx.lineTo(0, 1190);
    ctx.closePath();
    ctx.fill();
    // Distant dome & slender twin minarets in mist
    ctx.beginPath();
    ctx.arc(715, 1035, 68, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(622, 865, 11, 175);
    ctx.fillRect(796, 865, 11, 175);

    // Shimmering silvery-slate Bosphorus strait waters with gentle animated waves
    const wg = ctx.createLinearGradient(0, 1140, 0, floorY);
    wg.addColorStop(0, "#244960");
    wg.addColorStop(1, "#122638");
    ctx.fillStyle = wg;
    ctx.fillRect(0, 1140, W, floorY - 1140);
    ctx.strokeStyle = "rgba(224, 242, 254, 0.34)";
    ctx.lineWidth = 3;
    for (let w = 0; w < 5; w++) {
      const wy = 1185 + w * 46;
      ctx.beginPath();
      ctx.moveTo(80 + Math.sin(tSec * 1.6 + w) * 30, wy);
      ctx.lineTo(960 + Math.cos(tSec * 1.3 + w) * 30, wy);
      ctx.stroke();
    }

    // Gently bobbing moored wooden fishing rowboat silhouette (0 figures inside!)
    const bob = Math.sin(tSec * 2.1) * 6;
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(680, 1280 + bob);
    ctx.quadraticCurveTo(800, 1340 + bob, 920, 1278 + bob);
    ctx.lineTo(895, 1318 + bob);
    ctx.lineTo(705, 1318 + bob);
    ctx.closePath();
    ctx.fill();

    // Foreground carved cedar yali pier balustrade & tall wooden lantern post flush on floorY
    ctx.fillStyle = "#4A3122";
    ctx.fillRect(0, floorY - 122, W, 18);
    for (let p = 60; p < W; p += 110) {
      ctx.fillRect(p, floorY - 104, 16, 104);
    }
    ctx.fillStyle = "#3A2519";
    ctx.fillRect(880, 680, 26, floorY - 680);
    ctx.fillRect(790, 680, 116, 20);
    drawHangingBrassLantern(ctx, 810, 700, 86, 0.85, tSec, 0.5);

    // Timber pier decking planks flush at floorY
    ctx.fillStyle = "#2A1C15";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 400,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#081421", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_granada_generalife_cypress_water_stair") {
    // Stepped Granada Generalife cypress promenade with twin stone water-channel handrails at twilight
    fillSky(ctx, [
      [0, "#071411"],
      [0.42, "#13322A"],
      [0.76, "#2A5847"],
      [1, "#0B1915"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Tall tapered Mediterranean cypress silhouettes framing the misty ascending garden staircase
    for (const [cx, h] of [
      [130, 780],
      [285, 670],
      [795, 670],
      [950, 780],
    ]) {
      const sway = Math.sin(tSec * 1.2 + cx * 0.01) * 6;
      ctx.fillStyle = "#0F2F24";
      ctx.beginPath();
      ctx.moveTo(cx - 56, floorY);
      ctx.quadraticCurveTo(cx - 46, floorY - h * 0.55, cx + sway, floorY - h);
      ctx.quadraticCurveTo(cx + 46, floorY - h * 0.55, cx + 56, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Symmetrical ascending limestone garden staircase with turquoise water-channel stone banisters
    for (let step = 0; step < 8; step++) {
      const sy = floorY - 38 - step * 62;
      const hw = 250 - step * 18;
      ctx.fillStyle = step % 2 === 0 ? "#8E8475" : "#7B7265";
      ctx.fillRect(W * 0.5 - hw, sy, hw * 2, 54);
    }
    // Twin stone water-channel handrails flowing downhill
    ctx.strokeStyle = "#C9BFA9";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(275, floorY);
    ctx.lineTo(425, 920);
    ctx.moveTo(805, floorY);
    ctx.lineTo(655, 920);
    ctx.stroke();
    ctx.strokeStyle = "#2DD4BF";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(275, floorY);
    ctx.lineTo(425, 920);
    ctx.moveTo(805, floorY);
    ctx.lineTo(655, 920);
    ctx.stroke();

    // Warm stone lantern post at stair landing flush on floorY
    ctx.fillStyle = "#5B5347";
    ctx.fillRect(195, floorY - 220, 26, 220);
    ctx.fillStyle = "#FFE89C";
    ctx.fillRect(196, floorY - 270, 24, 42);
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 4;
    ctx.strokeRect(196, floorY - 270, 24, 42);

    // Dressed stone courtyard terrace flush at floorY
    ctx.fillStyle = "#1E2622";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY,
      scale: 1.05,
      facing: -1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#071411", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_pamir_stone_caravan_pass_starry_camp") {
    // High-altitude Pamir stone caravan shelter under sweeping Milky Way band & warm hearth embers
    fillSky(ctx, [
      [0, "#030612"],
      [0.45, "#0B1633"],
      [0.8, "#1A2C54"],
      [1, "#0B0F1A"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Soft diagonal silvery Milky Way starlight band gently breathing across the nocturnal mountain pass
    for (let gIdx = 0; gIdx < 5; gIdx++) {
      const gx = 160 + gIdx * 195 + Math.sin(tSec * 0.45 + gIdx) * 18;
      const gy = 540 + gIdx * 110 + Math.cos(tSec * 0.38 + gIdx) * 10;
      const mwPulse = 0.85 + 0.25 * Math.sin(tSec * 1.1 + gIdx * 1.2);
      const mw = ctx.createRadialGradient(gx, gy, 14, gx, gy, 245 * mwPulse);
      mw.addColorStop(0, `rgba(186, 230, 253, ${(0.24 * mwPulse).toFixed(3)})`);
      mw.addColorStop(0.55, `rgba(147, 197, 253, ${(0.09 * mwPulse).toFixed(3)})`);
      mw.addColorStop(1, "rgba(147, 197, 253, 0)");
      ctx.fillStyle = mw;
      ctx.beginPath();
      ctx.arc(gx, gy, 245 * mwPulse, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 48; i++) {
      const sx = seeded01(seed + 19, i * 2) * W;
      const sy = 450 + seeded01(seed + 19, i * 2 + 1) * 580;
      const tw = 0.34 + 0.62 * (0.5 + 0.5 * Math.sin(tSec * 2.4 + i * 1.3));
      ctx.fillStyle = `rgba(241, 245, 249, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4 + (i % 2) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snow-dusted jagged Pamir peaks silhouette
    ctx.fillStyle = "#162440";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, 1080);
    ctx.lineTo(240, 860);
    ctx.lineTo(470, 1050);
    ctx.lineTo(745, 815);
    ctx.lineTo(W, 995);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded dry-stone traveler windbreak arch on left flush on floorY
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 960, 290, floorY - 960);
    ctx.fillStyle = "#1E293B";
    drawPointedArchCutout(ctx, 145, floorY, 72, 260);
    ctx.fill();

    // Grounded ring of hearth stones on right with calm warm breathing ember glow flush on floorY
    const ex = 800;
    const ey = floorY - 18;
    const emberBreath = 0.9 + Math.sin(tSec * 4.5) * 0.14;
    const eg = ctx.createRadialGradient(ex, ey - 10, 8, ex, ey - 10, 200 * pulse * emberBreath);
    eg.addColorStop(0, `rgba(255, 224, 138, ${(0.88 * emberBreath).toFixed(3)})`);
    eg.addColorStop(0.45, `rgba(234, 88, 12, ${(0.38 * emberBreath).toFixed(3)})`);
    eg.addColorStop(1, "rgba(234, 88, 12, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey - 10, 200 * pulse * emberBreath, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#475569";
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.ellipse(ex + s * 28, floorY - 8, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#FB923C";
    ctx.beginPath();
    ctx.ellipse(ex, floorY - 16, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sine-enveloped rising golden hearth embers (0% wrap snap!)
    for (let sp = 0; sp < 14; sp++) {
      const su = ((tSec * (0.36 + (sp % 4) * 0.08) + sp / 14) % 1 + 1) % 1;
      const spx = ex + Math.sin(tSec * 2.6 + sp * 1.9) * (20 + su * 38);
      const spy = floorY - 28 - su * 310;
      const spa = Math.sin(su * Math.PI) * 0.88;
      ctx.fillStyle = `rgba(255, 214, 122, ${spa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(spx, spy, 2.0 + (1 - su) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compacted high-mountain slate floor
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 460,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "travel_tunic",
    });

    drawTopCaptionProtectionVeil(ctx, "#030612", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mediterranean_olive_press_stone_vault") {
    // Barrel-vaulted limestone heritage chamber with carved millstone olive press & slanting golden sunbeam
    fillSky(ctx, [
      [0, "#14110D"],
      [0.45, "#2C251C"],
      [0.82, "#463B2D"],
      [1, "#18140F"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Barrel-vaulted limestone ribs framing the calm artisan sanctuary
    ctx.strokeStyle = "#6E614E";
    ctx.lineWidth = 28;
    for (const r of [480, 390]) {
      ctx.beginPath();
      ctx.arc(W * 0.5, 930, r, Math.PI, 0);
      ctx.stroke();
    }

    // Arched high window on left casting a slanting golden afternoon sunbeam across the millstone
    ctx.fillStyle = "#FDE68A";
    drawPointedArchCutout(ctx, 185, 920, 66, 210);
    ctx.fill();
    const beam = ctx.createLinearGradient(185, 730, 680, floorY);
    beam.addColorStop(0, "rgba(255, 232, 162, 0.34)");
    beam.addColorStop(1, "rgba(255, 232, 162, 0.03)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(130, 740);
    ctx.lineTo(245, 740);
    ctx.lineTo(740, floorY);
    ctx.lineTo(430, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded carved limestone circular olive press basin & vertical granite millstone on right flush on floorY
    ctx.fillStyle = "#7D7466";
    ctx.fillRect(670, floorY - 135, 315, 135);
    ctx.fillStyle = "#9A907F";
    ctx.fillRect(655, floorY - 152, 345, 22);
    // Vertical carved granite millstone wheel & timber pivot beam
    ctx.fillStyle = "#635B4E";
    ctx.beginPath();
    ctx.arc(830, floorY - 235, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3E2A1C";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(830, floorY - 152);
    ctx.lineTo(830, floorY - 380);
    ctx.stroke();

    // Grounded terracotta olive-oil amphorae on left flush on floorY
    for (const ax of [125, 215]) {
      ctx.fillStyle = "#9A4E28";
      ctx.beginPath();
      ctx.ellipse(ax, floorY - 72, 34, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(ax - 14, floorY - 144, 28, 24);
    }

    // Dressed limestone flagstone floor
    ctx.fillStyle = "#262019";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "travel_tunic",
    });

    drawTopCaptionProtectionVeil(ctx, "#120F0B", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_kashgar_brick_bazaar_arched_skylight") {
    // Sun-striped Silk Road vaulted clay-brick passage with geometric oculus skylights pouring crisp light cones
    fillSky(ctx, [
      [0, "#140C08"],
      [0.45, "#2F1C13"],
      [0.8, "#523222"],
      [1, "#180F0B"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Receding vaulted clay-brick ribs forming a warm Silk Road arcade corridor
    const depths = [
      { y: 500, hw: 470, col: "#7A4830" },
      { y: 620, hw: 380, col: "#663B27" },
      { y: 740, hw: 295, col: "#522F1F" },
      { y: 860, hw: 215, col: "#3D2216" },
    ];
    for (const d of depths) {
      ctx.strokeStyle = d.col;
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(W * 0.5, d.y + 420, d.hw, Math.PI, 0);
      ctx.stroke();
      // Brick piers grounded on floorY
      ctx.fillStyle = d.col;
      ctx.fillRect(W * 0.5 - d.hw - 18, d.y + 420, 36, floorY - (d.y + 420));
      ctx.fillRect(W * 0.5 + d.hw - 18, d.y + 420, 36, floorY - (d.y + 420));
    }

    // Crisp sunlit oculus skylights pouring angled amber shafts into the passage
    for (let i = 0; i < 3; i++) {
      const ox = 310 + i * 230;
      const oy = 560 + i * 70;
      const shaft = ctx.createLinearGradient(ox, oy, ox + 90, floorY);
      shaft.addColorStop(0, "rgba(255, 234, 170, 0.34)");
      shaft.addColorStop(1, "rgba(255, 234, 170, 0.03)");
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(ox - 28, oy);
      ctx.lineTo(ox + 28, oy);
      ctx.lineTo(ox + 150, floorY);
      ctx.lineTo(ox - 20, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded brick wall niches with copper trays on sides
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.arc(135, 1180, 42, 0, Math.PI * 2);
    ctx.arc(W - 135, 1180, 42, 0, Math.PI * 2);
    ctx.fill();

    // Warm brick-paved corridor floor flush at floorY
    ctx.fillStyle = "#2A1810";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack8Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 460,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#140C08", 0.78);
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_hourglass_amber_sand_turning_to_stars") {
    // Monumental brass hourglass whose falling golden sand transforms into rising starlight motes
    fillSky(ctx, [
      [0, "#050714"],
      [0.48, "#101A3B"],
      [0.85, "#1E2F5C"],
      [1, "#070B18"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const midY = 1090;
    const topY = 665;
    const botY = 1515;
    const fillFrac = Math.min(0.92, Math.max(0.08, progress01));

    // Soft celestial aura behind hourglass waist
    const ag = ctx.createRadialGradient(cx, midY, 12, cx, midY, 340 * pulse);
    ag.addColorStop(0, "rgba(253, 224, 118, 0.42)");
    ag.addColorStop(1, "rgba(253, 224, 118, 0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(cx, midY, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Forged-brass outer architectural pillars & carved top/bottom caps
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(cx - 250, topY - 34, 500, 34);
    ctx.fillRect(cx - 250, botY, 500, 36);
    ctx.fillStyle = "#9C7838";
    ctx.fillRect(cx - 216, topY, 22, botY - topY);
    ctx.fillRect(cx + 194, topY, 22, botY - topY);

    // Upper & lower blown-glass bulbs
    ctx.strokeStyle = "rgba(226, 232, 240, 0.72)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 170, topY);
    ctx.quadraticCurveTo(cx - 165, midY - 40, cx - 12, midY);
    ctx.quadraticCurveTo(cx - 165, midY + 40, cx - 170, botY);
    ctx.lineTo(cx + 170, botY);
    ctx.quadraticCurveTo(cx + 165, midY + 40, cx + 12, midY);
    ctx.quadraticCurveTo(cx + 165, midY - 40, cx + 170, topY);
    ctx.closePath();
    ctx.fillStyle = "rgba(15, 23, 42, 0.48)";
    ctx.fill();
    ctx.stroke();

    // Upper draining amber sand cone
    const upperH = (1 - fillFrac) * 290;
    ctx.fillStyle = "#EAB308";
    ctx.beginPath();
    ctx.moveTo(cx, midY - 6);
    ctx.lineTo(cx - upperH * 0.52, midY - 6 - upperH);
    ctx.lineTo(cx + upperH * 0.52, midY - 6 - upperH);
    ctx.closePath();
    ctx.fill();

    // Falling golden sand stream & accumulating luminous mound
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, midY);
    ctx.lineTo(cx, botY - fillFrac * 240);
    ctx.stroke();

    const moundH = 60 + fillFrac * 210;
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(cx - 160, botY - 4);
    ctx.quadraticCurveTo(cx, botY - moundH, cx + 160, botY - 4);
    ctx.closePath();
    ctx.fill();

    // Rising golden 4-point starlight sparks fading smoothly in at bottom and out at top (0 wrap pop!)
    for (let s = 0; s < 14; s++) {
      const phase = ((progress01 * 0.85 + tSec * 0.14 + s / 14) % 1 + 1) % 1;
      const alpha = Math.sin(phase * Math.PI) * 0.88;
      if (alpha <= 0.02) continue;
      const ang = seeded01(seed, s * 3) * Math.PI * 2;
      const sx = cx + Math.cos(ang + tSec * 0.35) * (55 + seeded01(seed, s * 3 + 1) * 185);
      const sy = botY - 95 - phase * 540;
      ctx.fillStyle = `rgba(255, 250, 210, ${alpha.toFixed(3)})`;
      drawNPointStarPath(ctx, sx, sy, 4, 12, 4, tSec * 0.5 + s);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#050714", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_iron_chains_shattering_into_gold_motes") {
    // Heavy forged iron links cracking apart under radiant inner light and dissolving into ascending golden motes
    fillSky(ctx, [
      [0, "#090A10"],
      [0.48, "#1B1F2E"],
      [0.82, "#2E282A"],
      [1, "#0B0C12"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1090;
    const split = Math.min(1, Math.max(0, (progress01 - 0.12) / 0.72));

    // Central golden liberation burst between parting chain halves
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, (140 + split * 280) * pulse);
    bg.addColorStop(0, `rgba(255, 250, 218, ${(0.55 + split * 0.42).toFixed(3)})`);
    bg.addColorStop(0.42, "rgba(245, 182, 78, 0.36)");
    bg.addColorStop(1, "rgba(245, 182, 78, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, (140 + split * 280) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Left and right heavy iron chain links pulling apart smoothly (0 jumps!)
    const gap = 24 + split * 145;
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 24;
    for (let i = 0; i < 4; i++) {
      const lx = cx - gap - i * 112;
      const ly = cy + i * 26 * (1 - split * 0.3);
      ctx.beginPath();
      ctx.roundRect(lx - 64, ly - 32, 128, 64, 30);
      ctx.stroke();

      const rx = cx + gap + i * 112;
      const ry = cy - i * 26 * (1 - split * 0.3);
      ctx.beginPath();
      ctx.roundRect(rx - 64, ry - 32, 128, 64, 30);
      ctx.stroke();
    }

    // Golden liberation motes drifting outward and upward from the broken center link
    for (let m = 0; m < 22; m++) {
      const a = seeded01(seed + 4, m * 2) * Math.PI * 2;
      const dist = 45 + split * (110 + seeded01(seed + 4, m * 2 + 1) * 280);
      const mx = cx + Math.cos(a) * dist;
      const my = cy + Math.sin(a) * dist - split * 120;
      ctx.fillStyle = m % 2 === 0 ? "#FEF08A" : "#F59E0B";
      ctx.beginPath();
      ctx.arc(mx, my, 4 + (m % 3) * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#090A10", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cracked_desert_clay_blooming_spring") {
    // Parched cracked desert clay reviving as a clear turquoise spring wells up and emerald shoots unfurl
    fillSky(ctx, [
      [0, "#120D0A"],
      [0.42, "#3B281B"],
      [0.75, "#7C5638"],
      [1, "#2A1E15"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const poolY = 1230;
    const bloom = Math.min(1, 0.14 + progress01 * 0.86);

    // Cracked desert earth plane across lower stage
    ctx.fillStyle = "#5C402B";
    ctx.fillRect(0, 880, W, H - 880);
    ctx.strokeStyle = "#291A10";
    ctx.lineWidth = 4;
    for (let i = 0; i < 18; i++) {
      const x0 = seeded01(seed + 7, i * 3) * W;
      const y0 = 910 + seeded01(seed + 7, i * 3 + 1) * 760;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + (seeded01(seed + 7, i * 3 + 2) - 0.5) * 220, y0 + 85);
      ctx.lineTo(x0 + (seeded01(seed + 7, i * 3 + 3) - 0.5) * 260, y0 + 165);
      ctx.stroke();
    }

    // Expanding luminous turquoise revival spring pool
    const rx = 120 + bloom * 270;
    const ry = 48 + bloom * 92;
    const pg = ctx.createRadialGradient(cx, poolY, 16, cx, poolY, rx * 1.1);
    pg.addColorStop(0, "#A5F3FC");
    pg.addColorStop(0.55, "#14B8A6");
    pg.addColorStop(1, "#0F766E");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(cx, poolY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Concentric gentle water ripple rings expanding continuously
    ctx.strokeStyle = "rgba(240, 253, 250, 0.65)";
    ctx.lineWidth = 3;
    for (let r = 0; r < 3; r++) {
      const phase = ((tSec * 0.45 + r * 0.33) % 1 + 1) % 1;
      const alpha = Math.sin(phase * Math.PI) * (1 - phase * 0.35) * 0.74;
      if (alpha < 0.005) continue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(cx, poolY, rx * (0.25 + phase * 0.7), ry * (0.25 + phase * 0.7), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Seven emerald renewal botanical shoots unfurling around the spring rim
    for (let s = -3; s <= 3; s++) {
      const bx = cx + s * 105;
      const by = poolY - 22 - Math.abs(s) * 14;
      const stemH = (110 + (3 - Math.abs(s)) * 42) * bloom;
      const sway = Math.sin(tSec * 1.8 + s) * 8;
      ctx.strokeStyle = "#10B981";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.5, by - stemH * 0.5, bx + sway, by - stemH);
      ctx.stroke();

      ctx.fillStyle = "#34D399";
      ctx.beginPath();
      ctx.ellipse(bx + sway - 18, by - stemH * 0.72, 22 * bloom, 10 * bloom, -0.5, 0, Math.PI * 2);
      ctx.ellipse(bx + sway + 18, by - stemH * 0.85, 22 * bloom, 10 * bloom, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#120D0A", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_brass_astrolabe_rings_aligning_noor") {
    // Monumental engraved concentric brass astrolabe rings rotating smoothly into luminous alignment
    fillSky(ctx, [
      [0, "#040814"],
      [0.5, "#0C1C3A"],
      [1, "#050A16"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1090;
    const alignU = Math.min(1, Math.max(0, progress01 * 1.1));
    const align = alignU * alignU * alignU * (alignU * (alignU * 6 - 15) + 10);

    // Central celestial glow brightening as rings align
    const cg = ctx.createRadialGradient(cx, cy, 12, cx, cy, (220 + align * 180) * pulse);
    cg.addColorStop(0, `rgba(255, 248, 200, ${(0.55 + align * 0.4).toFixed(3)})`);
    cg.addColorStop(0.5, "rgba(217, 169, 76, 0.26)");
    cg.addColorStop(1, "rgba(217, 169, 76, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, (220 + align * 180) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Four nested engraved forged-brass astrolabe & armillary rings
    const radii = [380, 305, 230, 155];
    for (let i = 0; i < radii.length; i++) {
      const r = radii[i];
      const rot = (1 - align) * (i % 2 === 0 ? 1.2 : -1.2) + tSec * 0.15 * (i % 2 === 0 ? 1 : -1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = i % 2 === 0 ? "#E6BD63" : "#B6893D";
      ctx.lineWidth = 14 - i * 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Degree tick marks around each brass ring
      ctx.strokeStyle = "rgba(254, 243, 199, 0.72)";
      ctx.lineWidth = 3;
      const ticks = 24 - i * 4;
      for (let t = 0; t < ticks; t++) {
        const a = (t / ticks) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12));
        ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Central 8-point golden star compass core
    ctx.fillStyle = "#FFFBEB";
    drawNPointStarPath(ctx, cx, cy, 8, 88 * pulse, 36 * pulse, tSec * 0.2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#040814", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_storm_clouds_parting_to_fajr_horizon") {
    // Heavy dark storm clouds rolling smoothly apart to unveil a blazing golden-emerald Fajr dawn over calm water
    fillSky(ctx, [
      [0, "#060C1A"],
      [0.36, "#13294B"],
      [0.64, "#2A7B76"],
      [0.8, "#F5BE68"],
      [1, "#0B1826"],
    ]);
    ctx.save();
    const horizonY = 1280;
    const part = Math.min(1, 0.1 + progress01 * 0.9);

    // Radiant Fajr light rays fanning upward from the calm sea horizon
    const sunG = ctx.createRadialGradient(W * 0.5, horizonY, 20, W * 0.5, horizonY, 540 * pulse);
    sunG.addColorStop(0, "rgba(255, 250, 215, 0.95)");
    sunG.addColorStop(0.4, "rgba(251, 191, 36, 0.45)");
    sunG.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(W * 0.5, horizonY, 540 * pulse, Math.PI, 0);
    ctx.fill();

    // Parting indigo storm cloud banks gliding left and right smoothly
    const spread = 120 + part * 320;
    ctx.fillStyle = "#1E293B";
    for (const side of [-1, 1]) {
      const bx = W * 0.5 + side * spread;
      for (const [cxOff, cyOff, r] of [
        [0, 780, 195],
        [side * 140, 845, 165],
        [-side * 90, 875, 130],
      ]) {
        ctx.beginPath();
        ctx.arc(bx + cxOff, cyOff, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Calm dawn sea reflecting the golden sun path
    const sea = ctx.createLinearGradient(0, horizonY, 0, H);
    sea.addColorStop(0, "#1E4B63");
    sea.addColorStop(1, "#06111C");
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    ctx.fillStyle = "rgba(254, 240, 138, 0.42)";
    for (let r = 0; r < 8; r++) {
      const ry = horizonY + 24 + r * 52;
      const rw = 220 + r * 36 + Math.sin(tSec * 2 + r) * 24;
      ctx.fillRect(W * 0.5 - rw * 0.5, ry, rw, 10);
    }

    drawTopCaptionProtectionVeil(ctx, "#060C1A", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ancient_stone_bridge_across_dark_chasm") {
    // Illuminated sandstone arch bridge spanning a misty dark chasm toward a radiant sunlit gateway
    fillSky(ctx, [
      [0, "#050914"],
      [0.44, "#11223D"],
      [0.78, "#263B59"],
      [1, "#060A12"],
    ]);
    ctx.save();

    // Radiant golden arch sanctuary on the far cliff side
    const gx = 830;
    const gy = 980;
    const gg = ctx.createRadialGradient(gx, gy, 15, gx, gy, 290 * pulse);
    gg.addColorStop(0, "rgba(255, 243, 184, 0.92)");
    gg.addColorStop(0.5, "rgba(245, 182, 78, 0.32)");
    gg.addColorStop(1, "rgba(245, 182, 78, 0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(gx, gy, 290 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Left and right dark basalt cliff walls framing the chasm
    ctx.fillStyle = "#162033";
    ctx.beginPath();
    ctx.moveTo(0, 940);
    ctx.lineTo(295, 1085);
    ctx.lineTo(210, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 880);
    ctx.lineTo(745, 1040);
    ctx.lineTo(840, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Illuminated gateway arch on the far cliff
    ctx.fillStyle = "#FFFBEB";
    drawPointedArchCutout(ctx, gx, 1045, 68, 195);
    ctx.fill();

    // Sweeping dressed-sandstone bridge arch connecting both cliffs cleanly
    ctx.strokeStyle = "#C8A472";
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(190, 1110);
    ctx.quadraticCurveTo(520, 980, 810, 1050);
    ctx.stroke();

    // Glowing golden stepping-stone path illuminating along the bridge crest
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(190, 1094);
    ctx.quadraticCurveTo(520, 964, 810, 1034);
    ctx.stroke();

    // Drifting cool silver mist ribbons deep inside the chasm
    for (let m = 0; m < 4; m++) {
      const mx = Math.sin(tSec * 0.55 + m) * 55;
      ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
      ctx.fillRect(140 + mx, 1340 + m * 110, 800, 44);
    }

    drawTopCaptionProtectionVeil(ctx, "#050914", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_twin_lantern_flame_multiplying_darkness") {
    // Row of 5 architectural brass lanterns lighting one by one from left to right (metaphor of Sadaqah Jariyah)
    fillSky(ctx, [
      [0, "#070811"],
      [0.48, "#161426"],
      [0.85, "#261E2B"],
      [1, "#0A0912"],
    ]);
    ctx.save();
    const beamY = 640;

    // Continuous carved cedar ceiling lintel anchoring all 5 hexagonal brass lanterns
    ctx.fillStyle = "#3B2619";
    ctx.fillRect(0, beamY - 28, W, 32);

    const xs = [160, 350, 540, 730, 920];
    for (let i = 0; i < xs.length; i++) {
      const threshold = i * 0.18;
      const lit = Math.min(1, Math.max(0, (progress01 - threshold) / 0.22));
      const lx = xs[i];
      const cord = 240 + (i % 2) * 85;
      const ly = beamY + cord;

      // Chain cord from cedar lintel
      ctx.strokeStyle = "#D4AF63";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx, beamY);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      // Warm golden glow blooming smoothly as each lantern kindles
      if (lit > 0.02) {
        const glowR = (80 + lit * 145) * pulse;
        const g = ctx.createRadialGradient(lx, ly + 42, 6, lx, ly + 42, glowR);
        g.addColorStop(0, `rgba(255, 240, 175, ${(0.88 * lit).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(245, 182, 78, ${(0.34 * lit).toFixed(3)})`);
        g.addColorStop(1, "rgba(245, 182, 78, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly + 42, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hexagonal architectural lantern silhouette
      ctx.fillStyle = "#241A12";
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 30, ly + 22);
      ctx.lineTo(lx + 24, ly + 78);
      ctx.lineTo(lx, ly + 96);
      ctx.lineTo(lx - 24, ly + 78);
      ctx.lineTo(lx - 30, ly + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = lit > 0.1 ? `rgba(255, 236, 166, ${(0.25 + lit * 0.75).toFixed(3)})` : "#334155";
      ctx.fillRect(lx - 13, ly + 28, 26, 42);
    }

    // Subtle reflective marble floor below
    ctx.fillStyle = "#16131E";
    ctx.fillRect(0, 1460, W, H - 1460);

    drawTopCaptionProtectionVeil(ctx, "#070811", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_carved_marble_fountain_overflowing_tiers") {
    // Three-tiered carved white marble shadirvan overflowing in graceful turquoise arcs of continuous barakah
    fillSky(ctx, [
      [0, "#06161C"],
      [0.45, "#0E3440"],
      [0.82, "#1C5663"],
      [1, "#07171D"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const baseY = 1525;

    // Luminous mist aura around the fountain apex
    const ag = ctx.createRadialGradient(cx, 920, 16, cx, 920, 320 * pulse);
    ag.addColorStop(0, "rgba(165, 243, 252, 0.36)");
    ag.addColorStop(1, "rgba(165, 243, 252, 0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(cx, 920, 320 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Grounded octagonal marble pool base flush on floor
    ctx.fillStyle = "#0F2933";
    ctx.fillRect(0, baseY, W, H - baseY);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(cx - 330, baseY - 95, 660, 95);
    ctx.fillStyle = "#2DD4BF";
    ctx.fillRect(cx - 305, baseY - 106, 610, 16);

    // Central fluted marble pedestal & 3 graduated carved fountain bowls
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(cx - 36, 860, 72, baseY - 860);
    const tiers = [
      { y: 920, w: 150 },
      { y: 1110, w: 250 },
      { y: 1300, w: 360 },
    ];
    for (const tier of tiers) {
      ctx.fillStyle = "#F1F5F9";
      ctx.beginPath();
      ctx.moveTo(cx - tier.w, tier.y);
      ctx.lineTo(cx + tier.w, tier.y);
      ctx.quadraticCurveTo(cx + tier.w * 0.72, tier.y + 62, cx, tier.y + 68);
      ctx.quadraticCurveTo(cx - tier.w * 0.72, tier.y + 62, cx - tier.w, tier.y);
      ctx.closePath();
      ctx.fill();

      // Cascading turquoise-silver water arcs spilling smoothly over both sides of each tier
      ctx.strokeStyle = "rgba(165, 243, 252, 0.78)";
      ctx.lineWidth = 7;
      for (const side of [-1, 1]) {
        const edgeX = cx + side * (tier.w - 10);
        const shimmer = Math.sin(tSec * 5 + tier.y * 0.02) * 5;
        ctx.beginPath();
        ctx.moveTo(edgeX, tier.y + 4);
        ctx.quadraticCurveTo(
          edgeX + side * (46 + shimmer),
          tier.y + 92,
          edgeX + side * 68,
          tier.y + 185,
        );
        ctx.stroke();
      }
    }

    // Crown water plume rising gently from finial
    ctx.strokeStyle = "#E0F2FE";
    ctx.lineWidth = 8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, 860);
      ctx.quadraticCurveTo(cx + side * 48, 720 - Math.sin(tSec * 4) * 14, cx + side * 112, 920);
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#06161C", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_weathered_cedar_roots_anchoring_cliff") {
    // Ancient cedar tree with luminous golden-veined roots gripping granite bedrock against wind gusts
    fillSky(ctx, [
      [0, "#071019"],
      [0.44, "#162A3E"],
      [0.78, "#2D4C5E"],
      [1, "#0B1118"],
    ]);
    ctx.save();
    const cliffY = 1140;
    const wind = Math.sin(tSec * 2.2) * 18;

    // Cross-section granite bedrock strata on lower half
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, cliffY, W, H - cliffY);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, cliffY, W, 38);

    // Deep luminous golden-amber roots gripping deep into solid rock strata
    ctx.strokeStyle = "#D4AF63";
    ctx.lineCap = "round";
    for (let r = -3; r <= 3; r++) {
      ctx.lineWidth = 16 - Math.abs(r) * 2.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, cliffY + 8);
      ctx.quadraticCurveTo(
        W * 0.5 + r * 95,
        cliffY + 180,
        W * 0.5 + r * 145,
        cliffY + 340 + (3 - Math.abs(r)) * 35,
      );
      ctx.stroke();
    }

    // Solid ancient cedar trunk & layered swaying emerald canopy above cliff
    ctx.fillStyle = "#5C4028";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 46, cliffY + 14);
    ctx.quadraticCurveTo(W * 0.5 - 12, cliffY - 190, W * 0.5 + wind * 0.35 - 20, cliffY - 370);
    ctx.lineTo(W * 0.5 + wind * 0.35 + 22, cliffY - 370);
    ctx.quadraticCurveTo(W * 0.5 + 16, cliffY - 190, W * 0.5 + 46, cliffY + 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#156346";
    for (const [ox, oy, rx, ry] of [
      [0, -400, 235, 68],
      [-115, -315, 165, 52],
      [125, -325, 170, 52],
    ]) {
      ctx.beginPath();
      ctx.ellipse(W * 0.5 + ox + wind, cliffY + oy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smooth wind breeze streamlines passing over the steadfast canopy
    ctx.strokeStyle = "rgba(224, 242, 254, 0.24)";
    ctx.lineWidth = 4;
    for (let w = 0; w < 4; w++) {
      const wy = 660 + w * 95;
      ctx.beginPath();
      ctx.moveTo(80, wy);
      ctx.bezierCurveTo(360, wy - 26 + wind * 0.6, 720, wy + 26 + wind * 0.6, 990, wy - 12);
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#071019", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ink_drop_blooming_geometric_rosette") {
    // Luminous drop of emerald-and-gold ink expanding smoothly into a crisp 16-fold Islamic geometric rosette
    fillSky(ctx, [
      [0, "#0A0C12"],
      [0.48, "#161B26"],
      [1, "#090B10"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1100;
    const bloom = Math.min(1, 0.15 + progress01 * 0.85);

    // Warm golden glow beneath expanding geometric star rosette
    const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 380 * bloom * pulse);
    rg.addColorStop(0, "rgba(253, 224, 118, 0.52)");
    rg.addColorStop(0.5, "rgba(16, 185, 129, 0.24)");
    rg.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, 380 * bloom * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Nested counter-rotating 16-point and 8-point sacred geometric khatam layers
    const layers = [
      { pts: 16, rOut: 360 * bloom, rIn: 245 * bloom, col: "#0F766E", rot: tSec * 0.12 },
      { pts: 16, rOut: 290 * bloom, rIn: 175 * bloom, col: "#D4AF63", rot: -tSec * 0.16 },
      { pts: 8, rOut: 205 * bloom, rIn: 112 * bloom, col: "#10B981", rot: tSec * 0.2 },
      { pts: 8, rOut: 118 * bloom, rIn: 56 * bloom, col: "#FEF08A", rot: -tSec * 0.24 },
    ];
    for (const l of layers) {
      drawNPointStarPath(ctx, cx, cy, l.pts, l.rOut, l.rIn, l.rot);
      ctx.fillStyle = l.col;
      ctx.fill();
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#0A0C12", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mountain_tunnel_opening_to_emerald_valley") {
    // Dark carved mountain cavern arch opening onto an expanding radiant emerald-and-gold valley ("With hardship comes ease")
    fillSky(ctx, [
      [0, "#051916"],
      [0.42, "#145345"],
      [0.72, "#F2C36B"],
      [1, "#0B1D17"],
    ]);
    ctx.save();
    const horizonY = 1230;
    const expand = 1 + progress01 * 0.14;

    // Bright golden sun & rolling emerald hills seen through the stone tunnel mouth
    const sg = ctx.createRadialGradient(W * 0.5, horizonY - 40, 20, W * 0.5, horizonY - 40, 340 * pulse);
    sg.addColorStop(0, "rgba(255, 250, 215, 0.96)");
    sg.addColorStop(0.45, "rgba(250, 204, 21, 0.42)");
    sg.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(W * 0.5, horizonY - 40, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rolling sunlit emerald valley hills inside aperture
    ctx.fillStyle = "#166534";
    ctx.beginPath();
    ctx.moveTo(120, 1520);
    ctx.quadraticCurveTo(360, 1170, 580, 1280);
    ctx.quadraticCurveTo(790, 1190, 960, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#15803D";
    ctx.beginPath();
    ctx.moveTo(120, 1560);
    ctx.quadraticCurveTo(540, 1290, 960, 1560);
    ctx.closePath();
    ctx.fill();

    // Heavy dark mountain rock tunnel silhouette surrounding the luminous valley aperture
    ctx.fillStyle = "#0F131A";
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    const hw = 310 * expand;
    const archH = 740 * expand;
    const baseY = 1525;
    const topY = baseY - archH;
    ctx.moveTo(W * 0.5 - hw, baseY);
    ctx.lineTo(W * 0.5 - hw, topY + archH * 0.36);
    ctx.quadraticCurveTo(W * 0.5 - hw * 0.9, topY + archH * 0.1, W * 0.5, topY);
    ctx.quadraticCurveTo(W * 0.5 + hw * 0.9, topY + archH * 0.1, W * 0.5 + hw, topY + archH * 0.36);
    ctx.lineTo(W * 0.5 + hw, baseY);
    ctx.closePath();
    ctx.fill("evenodd");

    // Subtle carved stone rim framing the luminous tunnel mouth
    ctx.strokeStyle = "rgba(245, 214, 150, 0.35)";
    ctx.lineWidth = 8;
    drawPointedArchCutout(ctx, W * 0.5, baseY, hw, archH);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#0B0E14", 0.78);
    ctx.restore();
    return;
  }

  // Default Pack 8 fallback: sabr_crescent_hilal_rising_over_calm_dunes
  fillSky(ctx, [
    [0, "#030714"],
    [0.45, "#0B1B3B"],
    [0.78, "#1A3763"],
    [1, "#0B1222"],
  ]);
  ctx.save();
  const cx = W * 0.5;
  const moonY = 980 - progress01 * 90;

  // Starfield above dunes
  for (let i = 0; i < 44; i++) {
    const sx = seeded01(seed + 31, i * 2) * W;
    const sy = 445 + seeded01(seed + 31, i * 2 + 1) * 760;
    ctx.fillStyle = "rgba(241, 245, 249, 0.75)";
    ctx.beginPath();
    ctx.arc(sx, sy, 1.4 + (i % 2) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft silver-gold lunar halo
  const mg = ctx.createRadialGradient(cx - 24, moonY + 12, 16, cx - 24, moonY + 12, 310 * pulse);
  mg.addColorStop(0, "rgba(255, 247, 205, 0.58)");
  mg.addColorStop(0.5, "rgba(186, 230, 253, 0.20)");
  mg.addColorStop(1, "rgba(186, 230, 253, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(cx - 24, moonY + 12, 310 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Razor-crisp silver-gold Crescent Hilal (true crescent bezier silhouette — zero dark occluder circle!)
  ctx.save();
  ctx.translate(cx, moonY);
  ctx.rotate(-0.35);
  ctx.fillStyle = "#FEF3C7";
  ctx.beginPath();
  ctx.arc(0, 0, 132, Math.PI * 0.24, Math.PI * 1.76, false);
  ctx.bezierCurveTo(-56, -78, -56, 78, Math.cos(Math.PI * 0.24) * 132, Math.sin(Math.PI * 0.24) * 132);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Layered sculpted nocturnal desert dunes with luminous moonlight ridge lines
  const duneLayers = [
    { y: 1290, col: "#1B2E4E", peakX: 320, peakY: 1180 },
    { y: 1410, col: "#14233D", peakX: 760, peakY: 1290 },
    { y: 1550, col: "#0C1629", peakX: 460, peakY: 1430 },
  ];
  for (const d of duneLayers) {
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, d.y);
    ctx.quadraticCurveTo(d.peakX, d.peakY, W, d.y + 45);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(254, 243, 199, 0.34)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, d.y);
    ctx.quadraticCurveTo(d.peakX, d.peakY, W, d.y + 45);
    ctx.stroke();
  }

  drawTopCaptionProtectionVeil(ctx, "#030714", 0.76);
  ctx.restore();
}
