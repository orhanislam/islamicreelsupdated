/**
 * SABR 2D LIVING WORLDS — PACK 12 (+24 Signature 60fps Salafi Halal Worlds -> 304 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 12 actions: water_olive_sapling, tie_travel_satchel,
 *        hold_lantern_high, fold_clean_garment, plus all prior actions) when
 *        `beat.action !== "symbolic_only"`, and automatically clearing to 0 human figures when
 *        `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Brass Clepsydra Water Clock Steady Drops,
 *        Cedar Roots Anchoring Granite Cliff, Artisan Loom Weaving Eight-Point Star,
 *        Golden Keystone Locking Monumental Stone Arch, Alabaster Qamariya Prism Sweep,
 *        Desert Well Bucket Rising With Sparkling Water, Raindrops Carving Concentric Basalt Ripples,
 *        Parchment Inkwell Blooming Geometric Gold, Snowmelt Brook Awakening Alpine Meadow,
 *        Concentric Brass Astrolabe Rings Aligning Under Crescent, Limestone Olive Press
 *        Streaming Pure Amber Oil, Morning Sun Piercing Storm Cloud Canyon).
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

export type Sabr2DPack12CharacterWorldId =
  | "sabr_granada_generalife_cypress_water_stairway"
  | "sabr_istanbul_suleymaniye_courtyard_rain_arches"
  | "sabr_marrakech_koutoubia_ochre_orange_grove_dusk"
  | "sabr_cairo_ibn_tulun_spiral_minaret_courtyard"
  | "sabr_djenne_earth_archway_palm_dawn"
  | "sabr_damascus_umayyad_gold_mosaic_arcade"
  | "sabr_shumen_tombul_blue_tile_courtyard_spring"
  | "sabr_qayrawan_aghlabid_stone_cistern_moonlight"
  | "sabr_sanaa_alabaster_qamariya_window_terrace"
  | "sabr_aleppo_stone_vaulted_khan_courtyard_lanterns"
  | "sabr_samarkand_shah_i_zinda_azure_stairway"
  | "sabr_pirin_pine_valley_timber_veranda_fajr";

export type Sabr2DPack12SymbolicWorldId =
  | "sabr_brass_water_clock_clepsydra_steady_drops"
  | "sabr_cedar_roots_anchoring_mountain_cliff"
  | "sabr_woven_loom_threads_forming_geometric_star"
  | "sabr_stone_keystone_locking_grand_arch"
  | "sabr_alabaster_qamariya_prism_sweeping_floor"
  | "sabr_desert_well_bucket_rising_sparkling_water"
  | "sabr_raindrops_carving_concentric_ripples_basalt"
  | "sabr_parchment_calligraphy_inkwell_blooming_gold"
  | "sabr_snowmelt_brook_awakening_alpine_meadow"
  | "sabr_brass_astrolabe_rings_aligning_crescent"
  | "sabr_olive_press_mill_streaming_amber_oil"
  | "sabr_morning_sun_piercing_storm_cloud_canyon";

export type Sabr2DPack12WorldId =
  | Sabr2DPack12CharacterWorldId
  | Sabr2DPack12SymbolicWorldId;

export const SABR_2D_PACK12_CHARACTER_WORLDS: readonly Sabr2DPack12CharacterWorldId[] = [
  "sabr_granada_generalife_cypress_water_stairway",
  "sabr_istanbul_suleymaniye_courtyard_rain_arches",
  "sabr_marrakech_koutoubia_ochre_orange_grove_dusk",
  "sabr_cairo_ibn_tulun_spiral_minaret_courtyard",
  "sabr_djenne_earth_archway_palm_dawn",
  "sabr_damascus_umayyad_gold_mosaic_arcade",
  "sabr_shumen_tombul_blue_tile_courtyard_spring",
  "sabr_qayrawan_aghlabid_stone_cistern_moonlight",
  "sabr_sanaa_alabaster_qamariya_window_terrace",
  "sabr_aleppo_stone_vaulted_khan_courtyard_lanterns",
  "sabr_samarkand_shah_i_zinda_azure_stairway",
  "sabr_pirin_pine_valley_timber_veranda_fajr",
] as const;

export const SABR_2D_PACK12_SYMBOLIC_WORLDS: readonly Sabr2DPack12SymbolicWorldId[] = [
  "sabr_brass_water_clock_clepsydra_steady_drops",
  "sabr_cedar_roots_anchoring_mountain_cliff",
  "sabr_woven_loom_threads_forming_geometric_star",
  "sabr_stone_keystone_locking_grand_arch",
  "sabr_alabaster_qamariya_prism_sweeping_floor",
  "sabr_desert_well_bucket_rising_sparkling_water",
  "sabr_raindrops_carving_concentric_ripples_basalt",
  "sabr_parchment_calligraphy_inkwell_blooming_gold",
  "sabr_snowmelt_brook_awakening_alpine_meadow",
  "sabr_brass_astrolabe_rings_aligning_crescent",
  "sabr_olive_press_mill_streaming_amber_oil",
  "sabr_morning_sun_piercing_storm_cloud_canyon",
] as const;

export const SABR_2D_PACK12_WORLDS: readonly Sabr2DPack12WorldId[] = [
  ...SABR_2D_PACK12_CHARACTER_WORLDS,
  ...SABR_2D_PACK12_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack12World(id: string): id is Sabr2DPack12WorldId {
  return (SABR_2D_PACK12_WORLDS as readonly string[]).includes(id);
}

export interface Pack12BeatActorContext {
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
  const sway = Math.sin(tSec * 1.45 + phase) * 6.5 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.4, 3.2 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 122 * scale * (1 + Math.sin(tSec * 2.2 + phase) * 0.07);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 5, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 236, 170, 0.85)");
  g.addColorStop(0.46, "rgba(245, 182, 78, 0.28)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Hexagonal architectural mosque brass lantern (0 Aladdin spout)
  ctx.fillStyle = "#261B12";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + 23 * scale, ly + 17 * scale);
  ctx.lineTo(lx + 19 * scale, ly + 60 * scale);
  ctx.lineTo(lx, ly + 76 * scale);
  ctx.lineTo(lx - 19 * scale, ly + 60 * scale);
  ctx.lineTo(lx - 23 * scale, ly + 17 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE8A2";
  ctx.fillRect(lx - 10 * scale, ly + 21 * scale, 20 * scale, 33 * scale);
  ctx.strokeStyle = "#D9B15F";
  ctx.lineWidth = 2.2 * scale;
  ctx.strokeRect(lx - 10 * scale, ly + 21 * scale, 20 * scale, 33 * scale);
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

function drawPack12Hero(
  ctx: any,
  beat: Pack12BeatActorContext | undefined,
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

export function renderSabr2DPack12World(
  ctx: any,
  worldId: Sabr2DPack12WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 281,
  beat?: Pack12BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_granada_generalife_cypress_water_stairway") {
    // Terraced Generalife cypress walkway with twin carved-stone water channels cascading in dusk light
    fillSky(ctx, [
      [0, "#091022"],
      [0.36, "#1E2B4F"],
      [0.68, "#7D483A"],
      [0.90, "#DDA365"],
      [1, "#181414"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Slender Andalusian cypress silhouettes framing the terraced garden
    for (const [cx, h, w] of [
      [120, 620, 48],
      [230, 520, 40],
      [855, 540, 42],
      [965, 650, 50],
    ]) {
      const sway = Math.sin(tSec * 1.1 + cx * 0.01) * 5;
      ctx.fillStyle = "#102820";
      ctx.beginPath();
      ctx.moveTo(cx + sway, floorY - h);
      ctx.quadraticCurveTo(cx + w, floorY - h * 0.42, cx + w * 0.55, floorY);
      ctx.lineTo(cx - w * 0.55, floorY);
      ctx.quadraticCurveTo(cx - w, floorY - h * 0.42, cx + sway, floorY - h);
      ctx.closePath();
      ctx.fill();
    }

    // Distant Generalife arched stucco pavilion atop the stairway
    ctx.fillStyle = "#D6C5B0";
    ctx.fillRect(320, 740, 440, 290);
    for (const ax of [410, 540, 670]) {
      ctx.fillStyle = "#261B16";
      drawPointedArchCutout(ctx, ax, 1020, 46, 195);
      ctx.fill();
    }
    ctx.fillStyle = "#8C3D26";
    ctx.beginPath();
    ctx.moveTo(295, 742);
    ctx.lineTo(540, 665);
    ctx.lineTo(785, 742);
    ctx.closePath();
    ctx.fill();

    // Terraced sandstone steps & twin animated water-channel balustrades descending to floorY
    ctx.fillStyle = "#B69C82";
    ctx.beginPath();
    ctx.moveTo(310, 1020);
    ctx.lineTo(770, 1020);
    ctx.lineTo(940, floorY);
    ctx.lineTo(140, floorY);
    ctx.closePath();
    ctx.fill();

    // Glowing turquoise water ribbons flowing down left & right stone handrail channels
    for (const side of [-1, 1]) {
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(540 + side * 225, 1025);
      ctx.lineTo(540 + side * 385, floorY);
      ctx.stroke();

      ctx.strokeStyle = "rgba(224, 242, 254, 0.8)";
      ctx.lineWidth = 4;
      for (let k = 0; k < 5; k++) {
        const phase = (Math.sin(tSec * 2.4 + k * 1.25) + 1) * 0.5;
        const tPos = (k + phase) / 5.5;
        const x1 = 540 + side * (225 + tPos * 150);
        const y1 = 1025 + tPos * (floorY - 1035);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + side * 12, y1 + 32);
        ctx.stroke();
      }
    }

    // Courtyard pebble-mosaic terrace floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#6E5A49");
    fg.addColorStop(1, "#1D1611");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#091022", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_istanbul_suleymaniye_courtyard_rain_arches") {
    // Monumental grey-granite & ivory Ottoman courtyard arcades with steady rain ripples & brass lanterns
    fillSky(ctx, [
      [0, "#0A101B"],
      [0.42, "#1E2B3E"],
      [0.78, "#3E5066"],
      [1, "#121822"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Cascading lead-grey Ottoman domes along rear roofline
    for (const [dx, dr] of [
      [215, 110],
      [540, 165],
      [865, 110],
    ]) {
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(dx, 825, dr, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Alternating dark-basalt and cream-limestone Ottoman ablaq arches grounded on floorY
    ctx.fillStyle = "#D6CFC4";
    ctx.fillRect(0, 820, W, floorY - 820);
    for (const ax of [190, 540, 890]) {
      ctx.fillStyle = "#182230";
      drawPointedArchCutout(ctx, ax, floorY, 128, 495);
      ctx.fill();
      ctx.strokeStyle = "#7F342C";
      ctx.lineWidth = 10;
      ctx.stroke();
      drawHangingBrassLantern(ctx, ax, 952, 92, 0.85, tSec, ax * 0.01);
    }

    // Wet reflective porphyry & marble courtyard floor with soft concentric rain ripples
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#334155");
    fg.addColorStop(1, "#0F172A");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    ctx.strokeStyle = "rgba(186, 230, 253, 0.34)";
    ctx.lineWidth = 2.4;
    for (let r = 0; r < 6; r++) {
      const rx = 140 + r * 165;
      const ry = floorY + 75 + (r % 3) * 95;
      const rad = 18 + (Math.sin(tSec * 2.8 + r * 1.4) + 1) * 26;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad, rad * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Diagonal gentle rain threads (strictly outside hero face zone)
    ctx.strokeStyle = "rgba(203, 213, 225, 0.22)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i++) {
      const sx = seeded01(seed, i) * W;
      const sy = 480 + seeded01(seed + 19, i) * 900;
      const drift = Math.sin(tSec * 3.1 + i) * 18;
      ctx.beginPath();
      ctx.moveTo(sx + drift, sy);
      ctx.lineTo(sx + drift - 14, sy + 52);
      ctx.stroke();
    }

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0A101B", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_marrakech_koutoubia_ochre_orange_grove_dusk") {
    // Terracotta sandstone Koutoubia minaret rising behind a fragrant orange-tree courtyard at saffron twilight
    fillSky(ctx, [
      [0, "#120C1F"],
      [0.36, "#3C1F3E"],
      [0.68, "#B4532E"],
      [0.90, "#F4B46A"],
      [1, "#2A1510"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Warm sunset halo behind Koutoubia square sandstone tower
    const glow = ctx.createRadialGradient(785, 865, 18, 785, 865, 340 * pulse);
    glow.addColorStop(0, "rgba(255, 228, 160, 0.74)");
    glow.addColorStop(0.5, "rgba(234, 130, 62, 0.25)");
    glow.addColorStop(1, "rgba(234, 130, 62, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(785, 865, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Square ochre Koutoubia minaret with twin arched windows & copper dome finial
    ctx.fillStyle = "#B85D3B";
    ctx.fillRect(710, 540, 150, floorY - 540);
    ctx.fillStyle = "#9A462B";
    ctx.fillRect(740, 470, 90, 72);
    ctx.fillStyle = "#EAB308";
    ctx.beginPath();
    ctx.arc(785, 456, 15, 0, Math.PI * 2);
    ctx.arc(785, 434, 10, 0, Math.PI * 2);
    ctx.fill();
    // Glazed turquoise ceramic band near minaret summit
    ctx.fillStyle = "#0D9488";
    ctx.fillRect(710, 588, 150, 26);

    // Walled red-ochre Marrakech garden with lush bitter-orange trees grounded on floorY
    ctx.fillStyle = "#8C3F28";
    ctx.fillRect(0, 1080, 710, floorY - 1080);
    for (const [tx, ty] of [
      [185, 1020],
      [495, 1045],
      [940, 1030],
    ]) {
      const sway = Math.sin(tSec * 1.4 + tx * 0.01) * 4;
      ctx.fillStyle = "#4A2C1A";
      ctx.fillRect(tx - 16, ty, 32, floorY - ty);
      ctx.fillStyle = "#14532D";
      ctx.beginPath();
      ctx.arc(tx + sway, ty - 28, 105, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F97316";
      for (const [ox, oy] of [
        [-42, -38],
        [24, -64],
        [46, -12],
        [-12, 16],
      ]) {
        ctx.beginPath();
        ctx.arc(tx + ox + sway, ty + oy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Terracotta zellij-bordered courtyard pavement
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#7C3E2A");
    fg.addColorStop(1, "#24110B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 370,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#120C1F", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cairo_ibn_tulun_spiral_minaret_courtyard") {
    // Sun-baked ochre brick crenellations & iconic spiral Malwiya-style external minaret staircase of Ibn Tulun
    fillSky(ctx, [
      [0, "#0D1529"],
      [0.36, "#28375E"],
      [0.68, "#C68642"],
      [0.90, "#FDE09E"],
      [1, "#2A1F14"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Iconic spiral external-staircase limestone minaret on right
    ctx.fillStyle = "#C9A26E";
    ctx.fillRect(720, 880, 175, floorY - 880);
    ctx.fillStyle = "#B88E5A";
    ctx.fillRect(745, 640, 125, 245);
    ctx.fillStyle = "#D4B180";
    ctx.beginPath();
    ctx.arc(807, 625, 48, Math.PI, 0);
    ctx.fill();
    // Descending spiral staircase bands wrapping the tower
    ctx.strokeStyle = "#6B4F30";
    ctx.lineWidth = 10;
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      ctx.moveTo(745, 675 + s * 58);
      ctx.lineTo(870, 708 + s * 58);
      ctx.stroke();
    }

    // Iconic scalloped brick parapet crenellations & pointed riwaq arches across courtyard
    ctx.fillStyle = "#B58958";
    ctx.fillRect(0, 920, 725, floorY - 920);
    for (let c = 0; c < 11; c++) {
      const cx = 32 + c * 66;
      ctx.beginPath();
      ctx.arc(cx, 916, 22, Math.PI, 0);
      ctx.fill();
    }
    for (const ax of [150, 380, 600]) {
      ctx.fillStyle = "#2E1F14";
      drawPointedArchCutout(ctx, ax, floorY, 82, 385);
      ctx.fill();
    }

    // Sun-warmed travertine sandstone floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#8F6A42");
    fg.addColorStop(1, "#261B10");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#0D1529", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_djenne_earth_archway_palm_dawn") {
    // Sculpted Sudano-Sahelian warm earthen sanctuary facade with projecting timber beams at rose-gold Fajr
    fillSky(ctx, [
      [0, "#120E24"],
      [0.36, "#4A2B4B"],
      [0.68, "#C96A52"],
      [0.90, "#F7C58E"],
      [1, "#2B1911"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Three tapered earthen towers with sculpted pinnacles & horizontal toron palm-wood beams
    ctx.fillStyle = "#B97D52";
    ctx.fillRect(110, 820, 860, floorY - 820);
    for (const [tx, tw, th] of [
      [215, 175, 290],
      [540, 210, 355],
      [865, 175, 290],
    ]) {
      ctx.fillStyle = "#C98C5E";
      ctx.beginPath();
      ctx.moveTo(tx - tw * 0.5, 840);
      ctx.lineTo(tx - tw * 0.34, 840 - th);
      ctx.lineTo(tx + tw * 0.34, 840 - th);
      ctx.lineTo(tx + tw * 0.5, 840);
      ctx.closePath();
      ctx.fill();
      // Rounded earthen dome finial
      ctx.fillStyle = "#E6B88A";
      ctx.beginPath();
      ctx.arc(tx, 840 - th, 22, 0, Math.PI * 2);
      ctx.fill();
      // Projecting horizontal toron timber rods
      ctx.fillStyle = "#4A2E1A";
      for (let r = 0; r < 5; r++) {
        const ry = 840 - th + 62 + r * 48;
        ctx.fillRect(tx - tw * 0.48, ry, tw * 0.96, 8);
      }
    }

    // Deep arched earthen sanctuary doorway flush on floorY
    ctx.fillStyle = "#2A1810";
    drawPointedArchCutout(ctx, 540, floorY, 108, 430);
    ctx.fill();

    // Warm compacted-earth courtyard floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#7C5134");
    fg.addColorStop(1, "#24150D");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#120E24", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_damascus_umayyad_gold_mosaic_arcade") {
    // Damascus Umayyad golden-emerald glass mosaic spandrels over striped ablaq limestone columns
    fillSky(ctx, [
      [0, "#08141E"],
      [0.40, "#123447"],
      [0.78, "#296973"],
      [1, "#0B191E"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Shimmering gold-and-emerald geometric Barada mosaic frieze band above courtyard arcade
    const mosaicG = ctx.createLinearGradient(0, 560, W, 860);
    mosaicG.addColorStop(0, "#B48628");
    mosaicG.addColorStop(0.5, "#FACC15");
    mosaicG.addColorStop(1, "#0F766E");
    ctx.fillStyle = mosaicG;
    ctx.fillRect(0, 560, W, 310);

    // Subtle geometric botanical mosaic tesserae medallions
    for (let i = 0; i < 4; i++) {
      const mx = 145 + i * 265;
      ctx.fillStyle = "rgba(6, 78, 59, 0.72)";
      drawNPointStarPath(ctx, mx, 715, 8, 72, 34, 0.2);
      ctx.fill();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Two-tiered Umayyad limestone arcade flush on floorY
    ctx.fillStyle = "#E6DEC8";
    ctx.fillRect(0, 870, W, floorY - 870);
    for (const ax of [190, 540, 890]) {
      ctx.fillStyle = "#18242C";
      drawPointedArchCutout(ctx, ax, floorY, 122, 470);
      ctx.fill();
      ctx.strokeStyle = "#C99A3B";
      ctx.lineWidth = 8;
      ctx.stroke();
      drawHangingBrassLantern(ctx, ax, 985, 86, 0.82, tSec, ax * 0.01);
    }

    // Polished Damascus marble courtyard flagstones
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#94A3B8");
    fg.addColorStop(1, "#1E293B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#08141E", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_shumen_tombul_blue_tile_courtyard_spring") {
    // Bulgarian heritage Shumen Tombul Mosque courtyard with cobalt Iznik tiles, octagonal shadirvan & almond blossoms
    fillSky(ctx, [
      [0, "#0A1730"],
      [0.38, "#1E4278"],
      [0.74, "#6CA6D9"],
      [0.92, "#F6E7D2"],
      [1, "#1B2638"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Cream dressed-limestone Tombul sanctuary facade with cobalt-and-turquoise ceramic tile bands
    ctx.fillStyle = "#EFE7DA";
    ctx.fillRect(110, 790, 860, floorY - 790);
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(110, 835, 860, 48);
    // Repeating white-and-cyan Iznik geometric tile rosettes
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = "#BAE6FD";
      drawNPointStarPath(ctx, 155 + i * 86, 859, 8, 16, 8);
      ctx.fill();
    }

    // Graceful Ottoman main dome & slender fluted Shumen minaret on right
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.arc(540, 795, 195, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#E7DEC8";
    ctx.fillRect(835, 515, 58, 305);
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(828, 515);
    ctx.lineTo(864, 445);
    ctx.lineTo(900, 515);
    ctx.closePath();
    ctx.fill();

    // Three arched sanctuary bays grounded on floorY
    for (const ax of [280, 540, 790]) {
      ctx.fillStyle = "#182840";
      drawPointedArchCutout(ctx, ax, floorY, 84, 385);
      ctx.fill();
      ctx.strokeStyle = "#2563EB";
      ctx.lineWidth = 7;
      ctx.stroke();
    }

    // Grounded white-marble octagonal courtyard shadirvan fountain on right foreground
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(725, floorY - 125, 220, 125);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(745, floorY - 135, 180, 16);
    // Gentle crystalline water jet rising from fountain center
    const jetH = 56 + Math.sin(tSec * 3.4) * 9;
    ctx.strokeStyle = "#BAE6FD";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(835, floorY - 135);
    ctx.lineTo(835, floorY - 135 - jetH);
    ctx.stroke();

    // Spring stone courtyard flagstones
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#7D8B99");
    fg.addColorStop(1, "#1E293B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 375,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0A1730", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_qayrawan_aghlabid_stone_cistern_moonlight") {
    // Historic polygonal Aghlabid stone water basin under silver crescent & serene midnight stars
    fillSky(ctx, [
      [0, "#050A18"],
      [0.44, "#0F2042"],
      [0.80, "#1D3B68"],
      [1, "#070D1C"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Star-dusted night vault & crisp silver crescent moon
    ctx.fillStyle = "#E2E8F0";
    for (let s = 0; s < 36; s++) {
      const sx = seeded01(seed + 7, s) * W;
      const sy = 465 + seeded01(seed + 29, s) * 420;
      const tw = 0.45 + 0.55 * Math.sin(tSec * 2.1 + s);
      ctx.globalAlpha = tw * 0.85;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Crescent moon in upper-right night sky (below safe-zone veil)
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.arc(825, 625, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#102143";
    ctx.beginPath();
    ctx.arc(845, 612, 42, 0, Math.PI * 2);
    ctx.fill();

    // Polygonal sandstone Aghlabid basin parapet & moonlit reflecting water pool
    ctx.fillStyle = "#C2A682";
    ctx.fillRect(0, 1075, W, floorY - 1075);
    ctx.fillStyle = "#102C52";
    ctx.beginPath();
    ctx.ellipse(540, 1215, 430, 118, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rippling silver moonlight shimmer across basin surface
    ctx.strokeStyle = "rgba(254, 249, 195, 0.55)";
    ctx.lineWidth = 4;
    for (let w = 0; w < 6; w++) {
      const wy = 1155 + w * 22;
      const ww = 125 - w * 14 + Math.sin(tSec * 2.3 + w) * 14;
      ctx.beginPath();
      ctx.moveTo(815 - ww, wy);
      ctx.lineTo(815 + ww, wy);
      ctx.stroke();
    }

    // Stone walkway ledge flush on floorY
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#6E5D4B");
    fg.addColorStop(1, "#181411");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 380,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#050A18", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sanaa_alabaster_qamariya_window_terrace") {
    // Iconic Yemeni burnt-brick facade with luminous stained-glass alabaster qamariya fanlights
    fillSky(ctx, [
      [0, "#100B16"],
      [0.42, "#2D1C2E"],
      [0.80, "#5C3536"],
      [1, "#160F12"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Warm burnt-brick Yemeni tower wall with crisp white gypsum geometric bands
    ctx.fillStyle = "#7C3B2B";
    ctx.fillRect(0, 520, W, floorY - 520);
    ctx.fillStyle = "#F5F0E6";
    ctx.fillRect(0, 565, W, 24);
    ctx.fillRect(0, 1005, W, 20);
    // White gypsum chevron frieze teeth
    for (let x = 20; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 565);
      ctx.lineTo(x + 32, 535);
      ctx.lineTo(x + 64, 565);
      ctx.closePath();
      ctx.fill();
    }

    // Three glowing semicircular Yemeni qamariya stained-glass fanlight windows
    const qColors = ["#F59E0B", "#10B981", "#38BDF8"];
    for (let i = 0; i < 3; i++) {
      const qx = 220 + i * 320;
      const qy = 955;
      ctx.fillStyle = "#F5F0E6";
      ctx.beginPath();
      ctx.arc(qx, qy, 118, Math.PI, 0);
      ctx.lineTo(qx + 118, qy + 18);
      ctx.lineTo(qx - 118, qy + 18);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = qColors[i];
      ctx.beginPath();
      ctx.arc(qx, qy, 96, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // Radiating gypsum tracery ribs & glowing inner amber rosette
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(qx, qy, 44 * pulse, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#F5F0E6";
      ctx.lineWidth = 6;
      for (let r = 1; r < 6; r++) {
        const a = Math.PI + (r * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(qx, qy);
        ctx.lineTo(qx + Math.cos(a) * 98, qy + Math.sin(a) * 98);
        ctx.stroke();
      }
    }

    // Carved basalt & stone terrace floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#4B3A35");
    fg.addColorStop(1, "#181210");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#100B16", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_aleppo_stone_vaulted_khan_courtyard_lanterns") {
    // Dressed honey-limestone vaulted Levantine caravanserai khan with warm lanterns & courtyard well
    fillSky(ctx, [
      [0, "#0A0E1B"],
      [0.42, "#1A233A"],
      [0.82, "#393026"],
      [1, "#120F0C"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Two-story honey-limestone caravanserai facade flush on floorY
    ctx.fillStyle = "#C6B090";
    ctx.fillRect(0, 620, W, floorY - 620);
    // Horizontal ashlar stone masonry joints
    ctx.strokeStyle = "rgba(75, 58, 40, 0.28)";
    ctx.lineWidth = 2;
    for (let y = 665; y < floorY; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Upper gallery lancet arches
    for (const ux of [185, 425, 665, 905]) {
      ctx.fillStyle = "#1E1A16";
      drawPointedArchCutout(ctx, ux, 910, 66, 215);
      ctx.fill();
    }

    // Lower grand vaulted stone bays with warm suspended brass lanterns
    for (const lx of [220, 540, 860]) {
      ctx.fillStyle = "#1C1612";
      drawPointedArchCutout(ctx, lx, floorY, 118, 435);
      ctx.fill();
      ctx.strokeStyle = "#E5D3B3";
      ctx.lineWidth = 8;
      ctx.stroke();
      drawHangingBrassLantern(ctx, lx, 1020, 82, 0.85, tSec, lx * 0.01);
    }

    // Flagstone khan courtyard floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#75634F");
    fg.addColorStop(1, "#1F1913");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0A0E1B", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_samarkand_shah_i_zinda_azure_stairway") {
    // Ascending turquoise, cobalt & lapis majolica tile portal framing stepped marble stairs at starlit dusk
    fillSky(ctx, [
      [0, "#060D21"],
      [0.42, "#0F2954"],
      [0.78, "#165C75"],
      [1, "#071422"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Towering Shah-i-Zinda cobalt-and-turquoise glazed pishtaq frame
    ctx.fillStyle = "#1E3A8A";
    ctx.fillRect(95, 535, 890, floorY - 535);
    ctx.strokeStyle = "#2DD4BF";
    ctx.lineWidth = 14;
    ctx.strokeRect(112, 552, 856, floorY - 552);

    // Repeating geometric turquoise & gold tile border medallions
    for (let i = 0; i < 6; i++) {
      const ty = 620 + i * 135;
      ctx.fillStyle = "#38BDF8";
      drawNPointStarPath(ctx, 165, ty, 8, 28, 13);
      ctx.fill();
      drawNPointStarPath(ctx, 915, ty, 8, 28, 13);
      ctx.fill();
    }

    // Grand recessed turquoise archway revealing ascending cream-marble steps
    ctx.fillStyle = "#0F172A";
    drawPointedArchCutout(ctx, 540, floorY, 275, 760);
    ctx.fill();
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 9;
    ctx.stroke();

    // Ascending marble stair risers glowing softly inside the portal
    for (let st = 0; st < 7; st++) {
      const sy = floorY - 38 - st * 46;
      const sw = 480 - st * 36;
      ctx.fillStyle = st % 2 === 0 ? "#CBD5E1" : "#94A3B8";
      ctx.fillRect(540 - sw * 0.5, sy, sw, 32);
    }

    // Polished slate-and-turquoise tiled terrace floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#1E4B68");
    fg.addColorStop(1, "#081420");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#060D21", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_pirin_pine_valley_timber_veranda_fajr") {
    // Bulgarian Pirin alpine pine ridges bathed in cool violet-peach Fajr from a carved-cedar veranda
    fillSky(ctx, [
      [0, "#0A0E24"],
      [0.36, "#2C2B54"],
      [0.68, "#9E5B6B"],
      [0.88, "#F8C392"],
      [1, "#181A24"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Layered Pirin marble alpine peaks glowing softly at dawn
    ctx.fillStyle = "#2E3A59";
    ctx.beginPath();
    ctx.moveTo(0, floorY - 220);
    ctx.lineTo(220, 820);
    ctx.lineTo(480, 990);
    ctx.lineTo(790, 740);
    ctx.lineTo(W, 950);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    // Tall dark Balkan Scots pine silhouettes along mid-valley
    for (const [px, ph] of [
      [120, 390],
      [255, 310],
      [815, 340],
      [960, 410],
    ]) {
      ctx.fillStyle = "#102822";
      ctx.beginPath();
      ctx.moveTo(px, floorY - ph);
      ctx.lineTo(px + 85, floorY - 70);
      ctx.lineTo(px - 85, floorY - 70);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded carved-cedar Bulgarian veranda railing & side timber posts flush on floorY
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(0, floorY - 205, W, 24);
    for (let x = 45; x < W; x += 72) {
      ctx.fillRect(x, floorY - 181, 22, 181);
    }
    ctx.fillRect(40, 480, 54, floorY - 480);
    ctx.fillRect(W - 94, 480, 54, floorY - 480);

    // Warm timber plank veranda floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#6E472B");
    fg.addColorStop(1, "#22140C");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack12Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#0A0E24", 0.78);
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_brass_water_clock_clepsydra_steady_drops") {
    // Classical Al-Jazari brass clepsydra water clock with rhythmic glowing droplets marking patient time
    fillSky(ctx, [
      [0, "#080D1B"],
      [0.45, "#152542"],
      [0.82, "#243754"],
      [1, "#080C15"],
    ]);
    ctx.save();
    const cx = W * 0.5;

    // Grounded carved stone pedestal & receiving bronze water bowl
    ctx.fillStyle = "#44403C";
    ctx.fillRect(cx - 190, 1480, 380, H - 1480);
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.arc(cx, 1380, 165, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Rising water glow inside receiving bowl
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.ellipse(cx, 1385, 145, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twin ornate brass pillars supporting the upper clepsydra reservoir
    ctx.fillStyle = "#CA8A04";
    ctx.fillRect(cx - 210, 740, 26, 740);
    ctx.fillRect(cx + 184, 740, 26, 740);
    // Upper engraved brass hourglass-cone water reservoir
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.moveTo(cx - 175, 740);
    ctx.lineTo(cx + 175, 740);
    ctx.lineTo(cx + 22, 1020);
    ctx.lineTo(cx - 22, 1020);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Smooth continuous falling golden-cyan water droplets (using continuous sine-free fract)
    for (let d = 0; d < 3; d++) {
      const cycle = (tSec * 0.85 + d / 3) - Math.floor(tSec * 0.85 + d / 3);
      const dy = 1035 + cycle * 340;
      const alpha = Math.sin(cycle * Math.PI);
      ctx.fillStyle = `rgba(125, 211, 252, ${(0.9 * alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, dy, 10, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric ripple ring in lower bowl synced to drops (C2 quintic onset & decay = 0% derivative pop)
    const rip = (tSec * 0.85) - Math.floor(tSec * 0.85);
    const ripIn = Math.max(0, Math.min(1, rip / 0.16));
    const ripOut = Math.max(0, Math.min(1, (rip - 0.16) / 0.84));
    const ripAlpha =
      ripIn * ripIn * ripIn * (ripIn * (ripIn * 6 - 15) + 10) *
      (1 - ripOut * ripOut * ripOut * (ripOut * (ripOut * 6 - 15) + 10));
    ctx.strokeStyle = `rgba(224, 242, 254, ${ripAlpha.toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, 1385, 22 + rip * 115, 6 + rip * 20, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#080D1B", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cedar_roots_anchoring_mountain_cliff") {
    // Steadfast sunlit cedar tree whose glowing golden roots weave deep into dark granite rock strata
    fillSky(ctx, [
      [0, "#08121E"],
      [0.38, "#1A3552"],
      [0.62, "#C48A5A"],
      [0.64, "#1E222B"],
      [1, "#0B0D12"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const groundY = 1140;

    // Cross-section layered granite mountain cliff below groundY
    ctx.fillStyle = "#292524";
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = "#3F3A36";
    ctx.fillRect(0, groundY + 135, W, 150);
    ctx.fillStyle = "#1C1917";
    ctx.fillRect(0, groundY + 410, W, H - (groundY + 410));

    // Glowing golden underground root network anchoring firmly through rock
    const rootGlow = 0.7 + Math.sin(tSec * 2.0) * 0.18;
    ctx.strokeStyle = `rgba(250, 204, 21, ${rootGlow.toFixed(3)})`;
    ctx.lineCap = "round";
    for (let r = -3; r <= 3; r++) {
      ctx.lineWidth = Math.max(4, 14 - Math.abs(r) * 2.2);
      ctx.beginPath();
      ctx.moveTo(cx, groundY + 8);
      ctx.quadraticCurveTo(cx + r * 58, groundY + 240, cx + r * 125, groundY + 520 - Math.abs(r) * 35);
      ctx.stroke();
    }

    // Majestic Lebanon cedar trunk & tiered emerald canopy swaying gently above ground
    const sway = Math.sin(tSec * 1.1) * 8;
    ctx.fillStyle = "#5C3A21";
    ctx.beginPath();
    ctx.moveTo(cx - 42, groundY + 14);
    ctx.lineTo(cx - 22, 760);
    ctx.lineTo(cx + 22, 760);
    ctx.lineTo(cx + 42, groundY + 14);
    ctx.closePath();
    ctx.fill();

    for (const [ty, rx, ry, col] of [
      [895, 290, 58, "#14532D"],
      [795, 235, 52, "#166534"],
      [705, 165, 44, "#15803D"],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx + sway, ty, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#08121E", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_woven_loom_threads_forming_geometric_star") {
    // Artisan cedar loom with taut emerald, ivory & gold warp threads weaving an 8-point star tapestry
    fillSky(ctx, [
      [0, "#120D0A"],
      [0.45, "#2B1E16"],
      [0.85, "#3E2B1E"],
      [1, "#140E0A"],
    ]);
    ctx.save();
    const cx = W * 0.5;

    // Grounded heavy cedar wooden loom frame
    ctx.fillStyle = "#6B4423";
    ctx.fillRect(120, 580, 44, H - 580);
    ctx.fillRect(W - 164, 580, 44, H - 580);
    ctx.fillRect(100, 580, W - 200, 46);
    ctx.fillRect(100, 1540, W - 200, 46);

    // Taut vertical ivory & gold warp threads spanning the loom
    for (let x = 200; x <= W - 200; x += 26) {
      ctx.strokeStyle = x % 52 === 0 ? "rgba(254, 240, 138, 0.42)" : "rgba(241, 245, 249, 0.25)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, 626);
      ctx.lineTo(x, 1540);
      ctx.stroke();
    }

    // Woven emerald tapestry rising smoothly with C2 quintic ease from bottom bar as shuttle passes back & forth
    const weaveU = Math.min(1, Math.max(0, progress01));
    const weaveEase = weaveU * weaveU * weaveU * (weaveU * (weaveU * 6 - 15) + 10);
    const weaveY = 1520 - (0.35 + weaveEase * 0.52) * 860;
    ctx.fillStyle = "#065F46";
    ctx.fillRect(190, weaveY, W - 380, 1540 - weaveY);
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 6;
    ctx.strokeRect(190, weaveY, W - 380, 1540 - weaveY);

    // Illuminated 8-point geometric star woven cleanly into the completed tapestry band
    ctx.save();
    ctx.beginPath();
    ctx.rect(190, weaveY, W - 380, 1540 - weaveY);
    ctx.clip();
    ctx.fillStyle = "#FACC15";
    drawNPointStarPath(ctx, cx, 1210, 8, 175, 76, 0);
    ctx.fill();
    ctx.fillStyle = "#FEF3C7";
    drawNPointStarPath(ctx, cx, 1210, 8, 92, 42, Math.PI / 8);
    ctx.fill();
    ctx.restore();

    // Gliding carved-walnut weaver's shuttle sweeping smoothly across the active weft line
    const shuttleX = cx + Math.sin(tSec * 2.6) * 285;
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(shuttleX, weaveY, 72, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(shuttleX - 24, weaveY - 6, 48, 12);

    drawTopCaptionProtectionVeil(ctx, "#120D0A", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_stone_keystone_locking_grand_arch") {
    // Two monumental dressed-limestone arch halves uniting as a glowing golden keystone locks smoothly in place
    fillSky(ctx, [
      [0, "#0A1020"],
      [0.44, "#1E2D4C"],
      [0.82, "#465874"],
      [1, "#121722"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const archY = 1220;
    const lockU = Math.min(1, Math.max(0, progress01 * 1.15));
    const lock01 = lockU * lockU * lockU * (lockU * (lockU * 6 - 15) + 10);

    // Radiant golden union halo behind arch crown
    const haloR = (160 + lock01 * 150) * pulse;
    const halo = ctx.createRadialGradient(cx, 785, 10, cx, 785, haloR);
    halo.addColorStop(0, `rgba(254, 240, 138, ${(0.3 + lock01 * 0.6).toFixed(3)})`);
    halo.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, 785, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Left & right dressed-limestone piers & voussoir arch blocks
    ctx.fillStyle = "#D6CEBF";
    ctx.fillRect(140, archY, 155, H - archY);
    ctx.fillRect(W - 295, archY, 155, H - archY);
    for (let i = 0; i < 6; i++) {
      const aL = Math.PI + (i / 6.8) * (Math.PI * 0.44);
      const aR = -((i / 6.8) * (Math.PI * 0.44));
      for (const ang of [aL, aR]) {
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * 320, archY + Math.sin(ang) * 380);
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.fillStyle = i % 2 === 0 ? "#E7DFD1" : "#B8AC96";
        ctx.fillRect(-46, -68, 92, 136);
        ctx.strokeStyle = "#44403C";
        ctx.lineWidth = 4;
        ctx.strokeRect(-46, -68, 92, 136);
        ctx.restore();
      }
    }

    // Descending golden trapezoidal keystone locking cleanly into the arch apex
    const keyY = 670 + lock01 * 168;
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(cx - 72, keyY - 72);
    ctx.lineTo(cx + 72, keyY - 72);
    ctx.lineTo(cx + 46, keyY + 78);
    ctx.lineTo(cx - 46, keyY + 78);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 7;
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#0A1020", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_alabaster_qamariya_prism_sweeping_floor") {
    // Semicircular alabaster stained-glass rosette projecting sweeping jewel light beams across dark travertine
    fillSky(ctx, [
      [0, "#090B16"],
      [0.45, "#191E33"],
      [0.85, "#262534"],
      [1, "#0B0C12"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const wy = 915;

    // Dark honed travertine stone floor
    ctx.fillStyle = "#1E222D";
    ctx.fillRect(0, 1460, W, H - 1460);

    // Sweeping jeweled light shafts descending from stained glass onto stone floor
    const sweepX = Math.sin(tSec * 0.75) * 145;
    const shaftCols = [
      ["rgba(56, 189, 248, 0.36)", "rgba(56, 189, 248, 0.02)", -140],
      ["rgba(250, 204, 21, 0.42)", "rgba(250, 204, 21, 0.03)", 0],
      ["rgba(16, 185, 129, 0.36)", "rgba(16, 185, 129, 0.02)", 140],
    ] as const;
    for (const [topCol, botCol, ox] of shaftCols) {
      const sg = ctx.createLinearGradient(cx + ox * 0.5, wy, cx + ox + sweepX, 1660);
      sg.addColorStop(0, topCol);
      sg.addColorStop(1, botCol);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(cx + ox * 0.5 - 42, wy);
      ctx.lineTo(cx + ox * 0.5 + 42, wy);
      ctx.lineTo(cx + ox + sweepX + 125, 1660);
      ctx.lineTo(cx + ox + sweepX - 125, 1660);
      ctx.closePath();
      ctx.fill();
    }

    // Ornate carved alabaster qamariya stained-glass arch window in upper center
    ctx.fillStyle = "#E7E2D5";
    ctx.beginPath();
    ctx.arc(cx, wy, 245, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    const wedges = ["#0284C7", "#F59E0B", "#10B981", "#EAB308", "#0EA5E9", "#059669"];
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i * Math.PI) / 6;
      const a1 = Math.PI + ((i + 1) * Math.PI) / 6;
      ctx.fillStyle = wedges[i];
      ctx.beginPath();
      ctx.moveTo(cx, wy);
      ctx.arc(cx, wy, 205, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(cx, wy, 78 * pulse, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Soft radial jewel prism reflection pool on dark travertine floor
    const poolGlow = ctx.createRadialGradient(cx + sweepX, 1625, 18, cx + sweepX, 1625, 285);
    poolGlow.addColorStop(0, "rgba(254, 240, 138, 0.52)");
    poolGlow.addColorStop(0.55, "rgba(56, 189, 248, 0.22)");
    poolGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = poolGlow;
    ctx.beginPath();
    ctx.ellipse(cx + sweepX, 1625, 290, 68, 0, 0, Math.PI * 2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#090B16", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_well_bucket_rising_sparkling_water") {
    // Dressed limestone desert well with timber pulley lifting a brimming cedar bucket cascading pure Fajr drops
    fillSky(ctx, [
      [0, "#0D1226"],
      [0.36, "#2D3358"],
      [0.68, "#C67B44"],
      [0.90, "#F8CB8B"],
      [1, "#2A1B12"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const wellTopY = 1355;

    // Grounded desert dunes & circular dressed-stone wellhead
    ctx.fillStyle = "#B68452";
    ctx.fillRect(0, 1490, W, H - 1490);
    ctx.fillStyle = "#A89F91";
    ctx.fillRect(cx - 255, wellTopY, 510, 245);
    ctx.fillStyle = "#D6CEBF";
    ctx.fillRect(cx - 280, wellTopY - 26, 560, 34);

    // Timber A-frame pulley crossbeam anchored firmly into well stonework
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(cx - 235, 760, 34, wellTopY - 760);
    ctx.fillRect(cx + 201, 760, 34, wellTopY - 760);
    ctx.fillRect(cx - 260, 745, 520, 38);

    // C2 quintic eased hoist for both pulley rotation & bucket ascent + subtle pendulum sway
    const hoistU = Math.min(1, Math.max(0, progress01));
    const hoistEase = hoistU * hoistU * hoistU * (hoistU * (hoistU * 6 - 15) + 10);
    const bucketSwayX = Math.sin(tSec * 2.0) * (7 + (1 - hoistEase) * 4);

    // Rotating wooden pulley wheel
    ctx.save();
    ctx.translate(cx, 815);
    ctx.rotate(hoistEase * Math.PI * 3);
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(46, 0);
    ctx.moveTo(0, -46);
    ctx.lineTo(0, 46);
    ctx.stroke();
    ctx.restore();

    // Taut braided hemp rope lifting brimming cedar bucket smoothly upward
    const bucketX = cx + bucketSwayX;
    const bucketY = 1280 - hoistEase * 270;
    ctx.strokeStyle = "#E6C79C";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, 862);
    ctx.lineTo(bucketX, bucketY - 40);
    ctx.stroke();

    // Cedar stave bucket with shimmering crystalline water brim & sparkling droplets
    ctx.fillStyle = "#7C4D2B";
    ctx.beginPath();
    ctx.moveTo(bucketX - 72, bucketY - 35);
    ctx.lineTo(bucketX + 72, bucketY - 35);
    ctx.lineTo(bucketX + 54, bucketY + 72);
    ctx.lineTo(bucketX - 54, bucketY + 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.ellipse(bucketX, bucketY - 35, 68, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling droplets falling gently back toward well mouth (C∞ sin^2 fade, 0 wrap pop)
    for (let k = 0; k < 5; k++) {
      const cyc = (tSec * 1.1 + k * 0.2) - Math.floor(tSec * 1.1 + k * 0.2);
      const dx = bucketX - 42 + k * 21;
      const dy = bucketY + 45 + cyc * (wellTopY - bucketY - 50);
      const ds = Math.sin(cyc * Math.PI);
      const dropAlpha = ds * ds;
      ctx.fillStyle = `rgba(186, 230, 253, ${dropAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#0D1226", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_raindrops_carving_concentric_ripples_basalt") {
    // Still midnight basalt mirror pool where steady rain expands luminous concentric golden-teal ripples
    fillSky(ctx, [
      [0, "#050A14"],
      [0.45, "#0B1B2E"],
      [0.85, "#112D44"],
      [1, "#050B12"],
    ]);
    ctx.save();

    // Calm dark basalt water mirror filling lower 70%
    const poolG = ctx.createRadialGradient(W * 0.5, 1180, 40, W * 0.5, 1180, 620);
    poolG.addColorStop(0, "#123C52");
    poolG.addColorStop(0.65, "#091B2C");
    poolG.addColorStop(1, "#040912");
    ctx.fillStyle = poolG;
    ctx.fillRect(0, 560, W, H - 560);

    // Three deterministic expanding concentric ripple fountains across the basalt surface (C2 quintic onset/decay = 0 pop)
    const centers: Array<[number, number, number, string]> = [
      [540, 1160, 0.0, "#5EEAD4"],
      [285, 1345, 0.33, "#FDE68A"],
      [795, 1020, 0.66, "#38BDF8"],
    ];
    for (const [rx, ry, offset, col] of centers) {
      for (let ring = 0; ring < 4; ring++) {
        const phase = (tSec * 0.55 + offset + ring * 0.25) - Math.floor(tSec * 0.55 + offset + ring * 0.25);
        const rad = 24 + phase * 270;
        const pIn = Math.max(0, Math.min(1, phase / 0.16));
        const pOut = Math.max(0, Math.min(1, (phase - 0.16) / 0.84));
        const onset = pIn * pIn * pIn * (pIn * (pIn * 6 - 15) + 10);
        const decay = 1 - pOut * pOut * pOut * (pOut * (pOut * 6 - 15) + 10);
        const alpha = onset * decay * 0.75;
        ctx.strokeStyle = col;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(1.8, (1 - phase) * 5.5);
        ctx.beginPath();
        ctx.ellipse(rx, ry, rad, rad * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    drawTopCaptionProtectionVeil(ctx, "#050A14", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_parchment_calligraphy_inkwell_blooming_gold") {
    // Polished walnut desk with brass inkwell & luminous golden geometric ribbon unfurling across cream parchment
    fillSky(ctx, [
      [0, "#120C08"],
      [0.45, "#2C1D13"],
      [0.85, "#422B1C"],
      [1, "#140D09"],
    ]);
    ctx.save();
    const cx = W * 0.5;

    // Angled cream parchment manuscript folio resting cleanly on dark walnut table
    ctx.fillStyle = "#F5ECD7";
    ctx.beginPath();
    ctx.roundRect(145, 760, W - 290, 820, 18);
    ctx.fill();
    ctx.strokeStyle = "#C99A3B";
    ctx.lineWidth = 10;
    ctx.strokeRect(182, 798, W - 364, 744);

    // Expanding golden geometric illumination medallion blooming smoothly from parchment center
    const bloomR = (80 + progress01 * 175) * pulse;
    const glow = ctx.createRadialGradient(cx, 1165, 10, cx, 1165, bloomR * 1.4);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.75)");
    glow.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, 1165, bloomR * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0F766E";
    drawNPointStarPath(ctx, cx, 1165, 12, bloomR, bloomR * 0.52, tSec * 0.12);
    ctx.fill();
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#FACC15";
    drawNPointStarPath(ctx, cx, 1165, 8, bloomR * 0.54, bloomR * 0.25, -tSec * 0.16);
    ctx.fill();

    // Grounded hexagonal brass inkwell & resting reed qalam at lower-right corner of parchment
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.roundRect(755, 1415, 110, 115, 16);
    ctx.fill();
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(810, 1430, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#CA8A04";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(680, 1520);
    ctx.lineTo(895, 1315);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#120C08", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_snowmelt_brook_awakening_alpine_meadow") {
    // Crystal alpine snowmelt stream winding down mossy boulders as spring meadow wildflowers open along banks
    fillSky(ctx, [
      [0, "#0A172B"],
      [0.38, "#1F4878"],
      [0.72, "#7DD3FC"],
      [0.90, "#FEF3C7"],
      [1, "#122B22"],
    ]);
    ctx.save();

    // Distant snow-capped peaks
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.lineTo(280, 740);
    ctx.lineTo(540, 920);
    ctx.lineTo(840, 710);
    ctx.lineTo(W, 960);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Lush alpine emerald meadow slopes
    ctx.fillStyle = "#14532D";
    ctx.fillRect(0, 1060, W, H - 1060);

    // Winding sparkling snowmelt brook curving from mountain base to foreground
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 128;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(540, 1065);
    ctx.bezierCurveTo(360, 1260, 760, 1480, 510, H + 40);
    ctx.stroke();
    ctx.strokeStyle = "rgba(224, 242, 254, 0.72)";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(540 + Math.sin(tSec * 2.2) * 8, 1065);
    ctx.bezierCurveTo(360 + Math.sin(tSec * 2.2) * 14, 1260, 760 - Math.sin(tSec * 2.2) * 14, 1480, 510, H + 40);
    ctx.stroke();

    // Golden spring alpine wildflowers opening progressively along both stream banks
    const bloom = 0.4 + progress01 * 0.6;
    const spots: Array<[number, number]> = [
      [195, 1290],
      [295, 1440],
      [810, 1285],
      [865, 1495],
      [225, 1620],
      [785, 1665],
    ];
    for (const [fx, fy] of spots) {
      ctx.fillStyle = "#FACC15";
      drawNPointStarPath(ctx, fx, fy, 6, 26 * bloom, 12 * bloom, tSec * 0.3);
      ctx.fill();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(fx, fy, 8 * bloom, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#0A172B", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_brass_astrolabe_rings_aligning_crescent") {
    // Monumental concentric brass astrolabe retes aligning smoothly under a tranquil crescent sky
    fillSky(ctx, [
      [0, "#050918"],
      [0.45, "#0E1D42"],
      [0.85, "#172E59"],
      [1, "#050914"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1150;

    // Luminous alignment glow at astrolabe center
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 380 * pulse);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.36)");
    glow.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 380 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Three counter-rotating engraved concentric brass rings
    const rings: Array<[number, number, number]> = [
      [330, 18, tSec * 0.22],
      [245, 14, -tSec * 0.34],
      [155, 11, tSec * 0.48],
    ];
    for (const [r, lw, rot] of rings) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = "#EAB308";
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3;
      for (let t = 0; t < 12; t++) {
        const a = (t * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 18), Math.sin(a) * (r - 18));
        ctx.lineTo(Math.cos(a) * (r + 14), Math.sin(a) * (r + 14));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Precision sighting alidade rule locking onto the cardinal star axis
    const ruleA = -Math.PI * 0.32 + progress01 * Math.PI * 0.32;
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(ruleA) * 350, cy - Math.sin(ruleA) * 350);
    ctx.lineTo(cx + Math.cos(ruleA) * 350, cy + Math.sin(ruleA) * 350);
    ctx.stroke();

    // Central brass pivot star
    ctx.fillStyle = "#FACC15";
    drawNPointStarPath(ctx, cx, cy, 8, 52, 22, 0);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#050918", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_olive_press_mill_streaming_amber_oil") {
    // Classical limestone olive press channeling a luminous ribbon of pure golden olive oil into a clay amphora
    fillSky(ctx, [
      [0, "#100E09"],
      [0.45, "#282214"],
      [0.85, "#42371E"],
      [1, "#141009"],
    ]);
    ctx.save();
    const cx = W * 0.5;

    // Grounded carved limestone press trough & pressing beam resting on stone mill floor
    ctx.fillStyle = "#3F3A36";
    ctx.fillRect(0, 1655, W, H - 1655);
    ctx.fillStyle = "#57534E";
    ctx.fillRect(140, 1620, 800, 38);
    ctx.fillStyle = "#A8A29E";
    ctx.fillRect(150, 960, 780, 150);
    ctx.fillStyle = "#78716C";
    ctx.fillRect(210, 1110, 120, 512);
    ctx.fillRect(750, 1110, 120, 512);
    // Carved stone spout at center of trough
    ctx.fillStyle = "#D6CEBF";
    ctx.fillRect(cx - 46, 1085, 92, 62);

    // Stacked woven olive-mash baskets compressing calmly beneath oak beam
    const pressOffset = Math.sin(tSec * 1.4) * 10;
    ctx.fillStyle = "#8B5E3C";
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      ctx.roundRect(cx - 195, 795 + b * 52 + pressOffset, 390, 46, 14);
      ctx.fill();
    }
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(130, 735 + pressOffset, W - 260, 56);

    // Luminous continuous golden-amber olive oil stream pouring into grounded terracotta amphora
    const oilW = 24 + Math.sin(tSec * 3.8) * 3;
    const oilG = ctx.createLinearGradient(cx, 1140, cx, 1460);
    oilG.addColorStop(0, "#FEF08A");
    oilG.addColorStop(0.5, "#EAB308");
    oilG.addColorStop(1, "#A16207");
    ctx.fillStyle = oilG;
    ctx.fillRect(cx - oilW * 0.5, 1142, oilW, 290);

    // Terracotta receiving vessel resting flush on limestone mill floor
    ctx.fillStyle = "#9A4E28";
    ctx.beginPath();
    ctx.ellipse(cx, 1545, 138, 112, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7C3B2B";
    ctx.fillRect(cx - 72, 1612, 144, 14);
    ctx.fillStyle = "#B45309";
    ctx.fillRect(cx - 64, 1412, 128, 44);
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(cx, 1422, 56, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#100E09", 0.78);
    ctx.restore();
    return;
  }

  // 24th world: sabr_morning_sun_piercing_storm_cloud_canyon
  {
    // Dramatic indigo storm clouds parting over layered red-sandstone canyon walls as golden dawn shafts break through
    fillSky(ctx, [
      [0, "#080D1C"],
      [0.36, "#1E2945"],
      [0.64, "#5E4B63"],
      [0.86, "#E7A76B"],
      [1, "#2A1812"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const partOffset = progress01 * 145;

    // Radiant golden dawn sunbeams bursting through parting clouds down to canyon floor
    for (let b = -2; b <= 2; b++) {
      const g = ctx.createLinearGradient(cx, 660, cx + b * 240, 1680);
      g.addColorStop(0, "rgba(255, 240, 180, 0.44)");
      g.addColorStop(1, "rgba(255, 220, 130, 0.02)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx + b * 45 - 35, 650);
      ctx.lineTo(cx + b * 45 + 35, 650);
      ctx.lineTo(cx + b * 260 + 135, 1740);
      ctx.lineTo(cx + b * 260 - 135, 1740);
      ctx.closePath();
      ctx.fill();
    }

    // Luminous sun disc emerging between parting dark storm banks
    const sunG = ctx.createRadialGradient(cx, 725, 18, cx, 725, 195 * pulse);
    sunG.addColorStop(0, "#FFFBEB");
    sunG.addColorStop(0.45, "rgba(253, 224, 71, 0.72)");
    sunG.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(cx, 725, 195 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Parting indigo storm cloud banks moving cleanly outward
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.ellipse(220 - partOffset, 680, 290, 95, 0, 0, Math.PI * 2);
    ctx.ellipse(860 + partOffset, 690, 290, 95, 0, 0, Math.PI * 2);
    ctx.fill();

    // Towering left & right red-sandstone canyon cliffs framing illuminated golden river floor
    ctx.fillStyle = "#7C3B2B";
    ctx.beginPath();
    ctx.moveTo(0, 930);
    ctx.lineTo(355, 1080);
    ctx.lineTo(275, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#924530";
    ctx.beginPath();
    ctx.moveTo(W, 910);
    ctx.lineTo(720, 1095);
    ctx.lineTo(805, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Sunlit golden canyon floor stream reflecting the dawn sky
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(475, 1260);
    ctx.lineTo(605, 1260);
    ctx.lineTo(760, H);
    ctx.lineTo(320, H);
    ctx.closePath();
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#080D1C", 0.78);
    ctx.restore();
  }
}
