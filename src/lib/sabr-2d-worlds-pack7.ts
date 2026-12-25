/**
 * SABR 2D LIVING WORLDS — PACK 7 (+24 Signature 60fps Salafi Halal Worlds -> 184 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 7 actions: weigh_just_balance, light_courtyard_lantern,
 *        pour_clay_jug_water, bind_leather_manuscript, plus zero-slip IK walk, salah, wudu, sadaqah,
 *        qalam reflection, mushaf, hospitality, olive planting, dates iftar, astrolabe) when
 *        `beat.action !== "symbolic_only"`, and automatically clearing to 0 human figures when
 *        `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Forged Brass Mizan Scales Settling into Equilibrium,
 *        Liquid-Gold Geometric Kufic Ribbons Forming Sanctuary Arch, Eclipse Corona Revealing
 *        Diamond-Ring Halo, Dry Silver Olive Branch Budding Emerald Leaves, Frosted Obsidian Mirror
 *        Wiping Clear to Starry Minaret Reflection, Seven Concentric Horseshoe Arches Receding to
 *        Horizon Noor, Golden Raindrops Igniting Concentric Ripples on Dusk Pond, Heavy Iron Gate
 *        Unbolting to Sunlit Orchard Valley, Shifting Dune Sand vs Bedrock Granite Foundation Pillar,
 *        Woven Golden Threads Mending Indigo Cloth Seam, Steadfast Stone Turret Beacon Piercing Sea
 *        Fog, Dark Basalt Geode Splitting Open to Reveal Crystalline Inner Noor).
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

export type Sabr2DPack7CharacterWorldId =
  | "sabr_cordoba_red_white_double_arch_hall"
  | "sabr_balkan_stone_clocktower_fountain_square"
  | "sabr_alhambra_partal_portico_mirror_pool"
  | "sabr_silk_road_brick_caravanserai_iwans"
  | "sabr_bosporus_marble_quay_minaret_mist"
  | "sabr_atlas_cedar_snow_ridge_stone_shelter"
  | "sabr_granite_sea_lighthouse_causeway_dusk"
  | "sabr_damascus_courtyard_citron_fountain_tiles"
  | "sabr_wadi_sandstone_siq_lantern_passage"
  | "sabr_terraced_tea_hills_misty_wooden_pavilion"
  | "sabr_ancient_manuscript_bindery_arch_alcove"
  | "sabr_oasis_qanat_stone_channel_palm_grove";

export type Sabr2DPack7SymbolicWorldId =
  | "sabr_brass_mizan_scales_settling_equilibrium"
  | "sabr_kufic_bismillah_light_ribbons_arch"
  | "sabr_eclipse_corona_revealing_golden_ring"
  | "sabr_dry_olive_branch_budding_emerald_leaves"
  | "sabr_obsidian_mirror_wiping_clear_reflection"
  | "sabr_seven_concentric_courtyard_arches_infinity"
  | "sabr_raindrops_on_still_pond_golden_rings"
  | "sabr_heavy_iron_gate_unbolting_to_orchard_dawn"
  | "sabr_sinking_sand_vs_firm_bedrock_pillars"
  | "sabr_woven_golden_threads_mending_torn_cloth"
  | "sabr_lantern_beacon_piercing_dense_sea_fog"
  | "sabr_crystalline_geode_opening_inner_noor";

export type Sabr2DPack7WorldId =
  | Sabr2DPack7CharacterWorldId
  | Sabr2DPack7SymbolicWorldId;

export const SABR_2D_PACK7_CHARACTER_WORLDS: readonly Sabr2DPack7CharacterWorldId[] = [
  "sabr_cordoba_red_white_double_arch_hall",
  "sabr_balkan_stone_clocktower_fountain_square",
  "sabr_alhambra_partal_portico_mirror_pool",
  "sabr_silk_road_brick_caravanserai_iwans",
  "sabr_bosporus_marble_quay_minaret_mist",
  "sabr_atlas_cedar_snow_ridge_stone_shelter",
  "sabr_granite_sea_lighthouse_causeway_dusk",
  "sabr_damascus_courtyard_citron_fountain_tiles",
  "sabr_wadi_sandstone_siq_lantern_passage",
  "sabr_terraced_tea_hills_misty_wooden_pavilion",
  "sabr_ancient_manuscript_bindery_arch_alcove",
  "sabr_oasis_qanat_stone_channel_palm_grove",
] as const;

export const SABR_2D_PACK7_SYMBOLIC_WORLDS: readonly Sabr2DPack7SymbolicWorldId[] = [
  "sabr_brass_mizan_scales_settling_equilibrium",
  "sabr_kufic_bismillah_light_ribbons_arch",
  "sabr_eclipse_corona_revealing_golden_ring",
  "sabr_dry_olive_branch_budding_emerald_leaves",
  "sabr_obsidian_mirror_wiping_clear_reflection",
  "sabr_seven_concentric_courtyard_arches_infinity",
  "sabr_raindrops_on_still_pond_golden_rings",
  "sabr_heavy_iron_gate_unbolting_to_orchard_dawn",
  "sabr_sinking_sand_vs_firm_bedrock_pillars",
  "sabr_woven_golden_threads_mending_torn_cloth",
  "sabr_lantern_beacon_piercing_dense_sea_fog",
  "sabr_crystalline_geode_opening_inner_noor",
] as const;

export const SABR_2D_PACK7_WORLDS: readonly Sabr2DPack7WorldId[] = [
  ...SABR_2D_PACK7_CHARACTER_WORLDS,
  ...SABR_2D_PACK7_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack7World(id: string): id is Sabr2DPack7WorldId {
  return (SABR_2D_PACK7_WORLDS as readonly string[]).includes(id);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export interface Pack7BeatActorContext {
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

  const glowR = 136 * scale * (1 + Math.sin(tSec * 2.5 + phase) * 0.08);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 6, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 234, 166, 0.86)");
  g.addColorStop(0.46, "rgba(245, 182, 78, 0.32)");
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

function drawPack7Hero(
  ctx: any,
  beat: Pack7BeatActorContext | undefined,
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

export function renderSabr2DPack7World(
  ctx: any,
  worldId: Sabr2DPack7WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 173,
  beat?: Pack7BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_cordoba_red_white_double_arch_hall") {
    // Andalusian double-tiered crimson-brick & cream-limestone horseshoe arch hypostyle hall
    fillSky(ctx, [
      [0, "#140807"],
      [0.36, "#2D1410"],
      [0.72, "#4F2318"],
      [1, "#180C0A"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Slanting golden clerestory sunbeams sweeping across the hypostyle bays
    for (let b = 0; b < 3; b++) {
      const bx = 140 + b * 310 + Math.sin(tSec * 0.45 + b) * 14;
      const ray = ctx.createLinearGradient(bx, 470, bx + 220, floorY);
      ray.addColorStop(0, "rgba(255, 224, 150, 0.28)");
      ray.addColorStop(1, "rgba(255, 224, 150, 0.02)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(bx - 35, 470);
      ctx.lineTo(bx + 75, 470);
      ctx.lineTo(bx + 275, floorY);
      ctx.lineTo(bx + 85, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Back row of dimly lit distant columns for depth
    for (let c = 0; c < 5; c++) {
      const cx = 135 + c * 205;
      ctx.fillStyle = "#3A1C16";
      ctx.fillRect(cx - 14, 780, 28, floorY - 780);
    }

    // Foreground 4 marble columns & double-tiered red/ivory voussoir horseshoe arches grounded on floorY
    const cols = [90, 390, 690, 990];
    for (let i = 0; i < cols.length - 1; i++) {
      const archCx = (cols[i] + cols[i + 1]) * 0.5;
      const rOuter = 152;
      const rInner = 108;
      for (const tierY of [650, 880]) {
        const segs = 13;
        for (let s = 0; s < segs; s++) {
          const a0 = Math.PI + (s / segs) * Math.PI;
          const a1 = Math.PI + ((s + 1) / segs) * Math.PI;
          ctx.fillStyle = s % 2 === 0 ? "#B93829" : "#F5E6CC";
          ctx.beginPath();
          ctx.arc(archCx, tierY, rOuter, a0, a1);
          ctx.arc(archCx, tierY, rInner, a1, a0, true);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    for (const cx of cols) {
      // Upper pier, carved capital, marble shaft & stepped plinth flush on floorY
      ctx.fillStyle = "#6B3428";
      ctx.fillRect(cx - 28, 490, 56, 395);
      ctx.fillStyle = "#E8D5B5";
      ctx.fillRect(cx - 34, 885, 68, 26);
      ctx.fillStyle = "#C4AD8E";
      ctx.fillRect(cx - 22, 911, 44, floorY - 939);
      ctx.fillStyle = "#8C7358";
      ctx.fillRect(cx - 36, floorY - 28, 72, 28);
    }

    // Anchored brass sanctuary lantern hanging from central upper arch keystone
    drawHangingBrassLantern(ctx, 540, 538, 124, 0.92, tSec, 0.5);

    // Polished dark-amber marble floor with geometric tile grid
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#2B1510");
    fg.addColorStop(1, "#120806");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(245, 214, 158, 0.16)";
    ctx.lineWidth = 2;
    for (let k = -2; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 200, floorY);
      ctx.lineTo(W * 0.5 + (k * 200 - W * 0.5) * 1.65, H);
      ctx.stroke();
    }

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#120706", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_balkan_stone_clocktower_fountain_square") {
    // Traditional Balkan/Rhodopean dressed-stone town square at twilight with geometric clocktower & stone cheshma
    fillSky(ctx, [
      [0, "#070D1C"],
      [0.38, "#16294A"],
      [0.72, "#385B7D"],
      [0.88, "#D49B62"],
      [1, "#121824"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Early evening stars
    for (let i = 0; i < 24; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 440 + seeded01(seed, i * 2 + 1) * 320;
      const tw = 0.4 + 0.6 * Math.sin(tSec * 2.1 + i);
      ctx.fillStyle = `rgba(255, 248, 224, ${(tw * 0.75).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant forested Rhodope mountain ridge
    ctx.fillStyle = "#152336";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, 1030);
    ctx.quadraticCurveTo(280, 910, 560, 1015);
    ctx.quadraticCurveTo(840, 895, W, 990);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Tall Ottoman-Balkan dressed-stone clocktower on right (pure geometric dial, 0 bells/crosses)
    const tx = 835;
    ctx.fillStyle = "#3E4A5C";
    ctx.fillRect(tx - 82, 740, 164, floorY - 740);
    ctx.fillStyle = "#526075";
    ctx.fillRect(tx - 68, 560, 136, 180);
    // Conical dark-lead roof cap with simple brass finial rod
    ctx.fillStyle = "#222B38";
    ctx.beginPath();
    ctx.moveTo(tx - 78, 560);
    ctx.lineTo(tx, 468);
    ctx.lineTo(tx + 78, 560);
    ctx.closePath();
    ctx.fill();
    // Illuminated circular geometric clock dial
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.arc(tx, 648, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#92400E";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx, 648);
    ctx.lineTo(tx + Math.cos(tSec * 0.15 - 1.2) * 28, 648 + Math.sin(tSec * 0.15 - 1.2) * 28);
    ctx.moveTo(tx, 648);
    ctx.lineTo(tx + 18, 636);
    ctx.stroke();

    // Grounded carved-limestone Balkan cheshma fountain on left with flowing turquoise spout
    ctx.fillStyle = "#64748B";
    ctx.fillRect(105, floorY - 255, 190, 255);
    ctx.fillStyle = "#475569";
    drawPointedArchCutout(ctx, 200, floorY - 56, 62, 154);
    ctx.fill();
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(92, floorY - 58, 216, 58);
    // Shimmering water jet pouring from brass spout into stone trough
    ctx.strokeStyle = "#7DD3FC";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(200, floorY - 125);
    ctx.quadraticCurveTo(208 + Math.sin(tSec * 6) * 2, floorY - 88, 204, floorY - 56);
    ctx.stroke();

    // Cobblestone square floor
    ctx.fillStyle = "#18202C";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(253, 224, 142, 0.12)";
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        ctx.roundRect(30 + c * 134 + (r % 2) * 45, floorY + 26 + r * 72, 96, 36, 12);
        ctx.fill();
      }
    }

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 495,
      floorY,
      scale: 1.05,
      facing: -1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#060B18", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_alhambra_partal_portico_mirror_pool") {
    // Alhambra Partal five-arch wooden portico & emerald reflecting pool framed by dark cypress silhouettes
    fillSky(ctx, [
      [0, "#0E0B1D"],
      [0.36, "#2D1E3E"],
      [0.68, "#8F4B57"],
      [0.86, "#E7A977"],
      [1, "#0B1E1B"],
    ]);
    ctx.save();
    const floorY = 1438;
    const poolTopY = 1140;

    // Tall dark cypress silhouettes flanking the Granada garden
    for (const cx of [78, 172, 908, 1002]) {
      const sway = Math.sin(tSec * 1.1 + cx * 0.02) * 5;
      ctx.fillStyle = "#0F261F";
      ctx.beginPath();
      ctx.moveTo(cx - 36, poolTopY);
      ctx.quadraticCurveTo(cx - 42, 780, cx + sway, 560);
      ctx.quadraticCurveTo(cx + 42, 780, cx + 36, poolTopY);
      ctx.closePath();
      ctx.fill();
    }

    // Distant carved-stucco Partal pavilion with tiled hip roof & 5 slender arches above poolTopY
    ctx.fillStyle = "#C99E7A";
    ctx.fillRect(250, 745, 580, poolTopY - 745);
    ctx.fillStyle = "#6E3528";
    ctx.beginPath();
    ctx.moveTo(222, 745);
    ctx.lineTo(540, 650);
    ctx.lineTo(858, 745);
    ctx.closePath();
    ctx.fill();
    for (let a = 0; a < 5; a++) {
      const ax = 316 + a * 112;
      ctx.fillStyle = "#2A1829";
      drawPointedArchCutout(ctx, ax, poolTopY, 38, 250);
      ctx.fill();
      ctx.fillStyle = "#F5E6D3";
      ctx.fillRect(ax - 48, 895, 14, poolTopY - 895);
    }

    // Emerald mirror pool between pavilion & foreground stone quay
    const pg = ctx.createLinearGradient(0, poolTopY, 0, floorY);
    pg.addColorStop(0, "#144943");
    pg.addColorStop(0.5, "#1E665C");
    pg.addColorStop(1, "#0D322E");
    ctx.fillStyle = pg;
    ctx.fillRect(0, poolTopY, W, floorY - poolTopY);
    // Shimmering horizontal golden dusk ripples across pool
    for (let r = 0; r < 9; r++) {
      const ry = poolTopY + 28 + r * 30;
      const rw = 220 + Math.sin(tSec * 1.9 + r) * 48;
      ctx.fillStyle = "rgba(253, 212, 146, 0.24)";
      ctx.fillRect(540 - rw * 0.5, ry, rw, 4);
    }

    // Foreground cream limestone promenade border flush at floorY
    ctx.fillStyle = "#D8C3A5";
    ctx.fillRect(0, floorY - 22, W, 22);
    ctx.fillStyle = "#2A211B";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 420,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0B0817", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_silk_road_brick_caravanserai_iwans") {
    // Historic Silk Road baked-brick caravanserai courtyard under starry violet-indigo desert sky
    fillSky(ctx, [
      [0, "#050714"],
      [0.42, "#131938"],
      [0.78, "#2A2952"],
      [1, "#181210"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Crisp desert starfield
    for (let i = 0; i < 36; i++) {
      const sx = seeded01(seed, i * 3) * W;
      const sy = 430 + seeded01(seed, i * 3 + 1) * 380;
      const tw = 0.45 + 0.55 * Math.sin(tSec * 2.3 + i);
      ctx.fillStyle = `rgba(255, 246, 214, ${(tw * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Baked-brick caravanserai arcade wall with central grand iwan & flanking two-story recessed niches
    ctx.fillStyle = "#5C3D2E";
    ctx.fillRect(0, 820, W, floorY - 820);
    ctx.fillStyle = "#734D3A";
    ctx.fillRect(310, 690, 460, floorY - 690);
    // Turquoise glazed tile frieze along the top parapet
    ctx.fillStyle = "#14B8A6";
    ctx.fillRect(310, 706, 460, 18);

    // Central pointed iwan portal glowing softly with warm interior sanctuary light
    const ig = ctx.createLinearGradient(540, 810, 540, floorY);
    ig.addColorStop(0, "#3A2218");
    ig.addColorStop(1, "#9A5B25");
    ctx.fillStyle = ig;
    drawPointedArchCutout(ctx, 540, floorY, 155, 510);
    ctx.fill();

    // Flanking side pointed alcoves
    for (const sx of [155, 925]) {
      ctx.fillStyle = "#2E1C14";
      drawPointedArchCutout(ctx, sx, floorY, 85, 310);
      ctx.fill();
      drawPointedArchCutout(ctx, sx, 1060, 72, 180);
      ctx.fill();
    }

    // Anchored brass lantern hanging from central iwan keystone
    drawHangingBrassLantern(ctx, 540, 935, 105, 0.9, tSec, 0.4);

    // Grounded cedar travel chests on right flush on floorY
    ctx.fillStyle = "#4A2C18";
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 4;
    ctx.fillRect(760, floorY - 96, 156, 96);
    ctx.strokeRect(760, floorY - 96, 156, 96);
    ctx.fillRect(784, floorY - 164, 112, 68);
    ctx.strokeRect(784, floorY - 164, 112, 68);

    // Packed sandstone courtyard floor
    ctx.fillStyle = "#221712";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#050714", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_bosporus_marble_quay_minaret_mist") {
    // Misty turquoise-silver Bosporus dawn marble waterfront balustrade overlooking distant minaret skyline
    fillSky(ctx, [
      [0, "#091824"],
      [0.36, "#183B4E"],
      [0.64, "#4A8192"],
      [0.82, "#F2C68D"],
      [1, "#122630"],
    ]);
    ctx.save();
    const floorY = 1436;
    const seaTopY = 1040;

    // Soft dawn sun disc glowing through Bosporus morning haze
    const sg = ctx.createRadialGradient(730, 880, 14, 730, 880, 290 * pulse);
    sg.addColorStop(0, "rgba(255, 244, 202, 0.88)");
    sg.addColorStop(0.5, "rgba(246, 194, 128, 0.30)");
    sg.addColorStop(1, "rgba(246, 194, 128, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(730, 880, 290 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Distant hazy Ottoman dome & twin slender minarets across the strait
    ctx.fillStyle = "#26485A";
    ctx.beginPath();
    ctx.moveTo(0, seaTopY);
    ctx.lineTo(0, 965);
    ctx.quadraticCurveTo(220, 915, 480, 955);
    ctx.quadraticCurveTo(760, 910, W, 960);
    ctx.lineTo(W, seaTopY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(330, 945, 92, Math.PI, 0);
    ctx.fill();
    for (const mx of [210, 450]) {
      ctx.fillRect(mx - 8, 760, 16, 190);
      ctx.beginPath();
      ctx.moveTo(mx - 10, 760);
      ctx.lineTo(mx, 712);
      ctx.lineTo(mx + 10, 760);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting morning mist ribbon over water
    const mistShift = Math.sin(tSec * 0.6) * 35;
    const mg = ctx.createLinearGradient(0, 960, 0, 1080);
    mg.addColorStop(0, "rgba(232, 244, 248, 0)");
    mg.addColorStop(0.5, "rgba(232, 244, 248, 0.28)");
    mg.addColorStop(1, "rgba(232, 244, 248, 0)");
    ctx.fillStyle = mg;
    ctx.fillRect(-40 + mistShift, 960, W + 80, 120);

    // Turquoise strait water with gentle golden sun-path sparkles
    const wg = ctx.createLinearGradient(0, seaTopY, 0, floorY - 115);
    wg.addColorStop(0, "#1D5668");
    wg.addColorStop(1, "#103544");
    ctx.fillStyle = wg;
    ctx.fillRect(0, seaTopY, W, floorY - 115 - seaTopY);
    for (let w = 0; w < 12; w++) {
      const wy = seaTopY + 20 + w * 22;
      const wx = 700 + Math.sin(tSec * 2.2 + w) * 36;
      ctx.fillStyle = "rgba(255, 232, 174, 0.36)";
      ctx.fillRect(wx - 65 + w * 3, wy, 130 - w * 4, 4);
    }

    // Grounded carved-marble waterfront balustrade & stone bollards resting on floorY
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY - 124, W, 20);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY - 32, W, 32);
    for (let p = 0; p < 11; p++) {
      const px = 48 + p * 98;
      ctx.fillStyle = "#B6C4D4";
      ctx.fillRect(px - 10, floorY - 104, 20, 72);
    }

    ctx.fillStyle = "#1E2936";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#07131D", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_atlas_cedar_snow_ridge_stone_shelter") {
    // High Atlas snow-dusted cedar mountain ridge at golden sunrise with dry-stone wayfarer shelter
    fillSky(ctx, [
      [0, "#0A1326"],
      [0.36, "#1E3557"],
      [0.68, "#7D6A7D"],
      [0.86, "#F5B971"],
      [1, "#1D242B"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Snow-capped Atlas peaks in background with distinct shadow & sunlit facets
    ctx.fillStyle = "#17253B";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, 960);
    ctx.lineTo(310, 735);
    ctx.lineTo(545, 925);
    ctx.lineTo(820, 685);
    ctx.lineTo(W, 875);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Sunlit eastern slopes
    ctx.fillStyle = "#293F5E";
    ctx.beginPath();
    ctx.moveTo(310, 735);
    ctx.lineTo(545, 925);
    ctx.lineTo(310, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(820, 685);
    ctx.lineTo(W, 875);
    ctx.lineTo(820, floorY);
    ctx.closePath();
    ctx.fill();

    // Crisp sunlit snow caps on both Atlas peaks
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(310, 735);
    ctx.lineTo(232, 818);
    ctx.lineTo(314, 796);
    ctx.lineTo(395, 822);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(820, 685);
    ctx.lineTo(728, 788);
    ctx.lineTo(822, 760);
    ctx.lineTo(914, 796);
    ctx.closePath();
    ctx.fill();

    // Tall layered Atlas cedar trees on left with continuous trunk & overlapping bough tiers
    for (const tx of [125, 255]) {
      const sway = Math.sin(tSec * 1.2 + tx) * 4;
      ctx.fillStyle = "#3E2723";
      ctx.fillRect(tx - 14, 775, 28, floorY - 775);
      for (let tier = 0; tier < 4; tier++) {
        const ty = 790 + tier * 82;
        const hw = 76 + tier * 24;
        ctx.fillStyle = "#163A2E";
        ctx.beginPath();
        ctx.moveTo(tx + sway, ty - 76);
        ctx.lineTo(tx + hw + sway * 0.5, ty + 24);
        ctx.lineTo(tx - hw + sway * 0.5, ty + 24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#E2E8F0";
        ctx.fillRect(tx - hw * 0.68, ty + 14, hw * 1.36, 7);
      }
    }

    // Grounded dry-stone mountain wayfarer shelter on right with timber beam & anchored lantern
    ctx.fillStyle = "#4B5563";
    ctx.fillRect(720, floorY - 370, 290, 370);
    ctx.fillStyle = "#1F2937";
    drawPointedArchCutout(ctx, 865, floorY, 96, 265);
    ctx.fill();
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(695, floorY - 388, 338, 26);
    drawHangingBrassLantern(ctx, 865, floorY - 262, 62, 0.78, tSec, 1.1);

    // Snow-dusted slate ridge floor
    ctx.fillStyle = "#262F3D";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(241, 245, 249, 0.25)";
    ctx.fillRect(0, floorY, W, 14);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 465,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#081020", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_granite_sea_lighthouse_causeway_dusk") {
    // Dressed-granite ocean causeway leading toward a steadfast lighthouse sweeping a golden dusk beam
    fillSky(ctx, [
      [0, "#050B1A"],
      [0.38, "#102544"],
      [0.72, "#244D70"],
      [0.88, "#D98A4E"],
      [1, "#091526"],
    ]);
    ctx.save();
    const floorY = 1440;
    const seaY = 1090;

    // Distant stone lighthouse tower on rocky headland with rotating warm golden beam
    const lx = 830;
    const beamSweep = Math.sin(tSec * 0.9) * 0.16;
    ctx.save();
    ctx.translate(lx, 675);
    ctx.rotate(beamSweep);
    const bg = ctx.createLinearGradient(0, 0, -680, -140);
    bg.addColorStop(0, "rgba(255, 238, 170, 0.55)");
    bg.addColorStop(1, "rgba(255, 238, 170, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-720, -210);
    ctx.lineTo(-720, 95);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Headland rock & striped stone lighthouse tower
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(640, seaY);
    ctx.quadraticCurveTo(830, 995, W, 1045);
    ctx.lineTo(W, seaY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.moveTo(lx - 42, 1020);
    ctx.lineTo(lx - 26, 705);
    ctx.lineTo(lx + 26, 705);
    ctx.lineTo(lx + 42, 1020);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#B91C1C";
    ctx.fillRect(lx - 34, 810, 68, 56);
    ctx.fillRect(lx - 38, 925, 76, 56);
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(lx - 22, 660, 44, 45);
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(lx, 660, 26, Math.PI, 0);
    ctx.fill();

    // Rolling deep-indigo ocean swells between horizon & granite causeway wall
    ctx.fillStyle = "#0C2742";
    ctx.fillRect(0, seaY, W, floorY - 76 - seaY);
    for (let w = 0; w < 6; w++) {
      const wy = seaY + 34 + w * 44;
      const shift = Math.sin(tSec * 1.8 + w) * 26;
      ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, wy);
      ctx.quadraticCurveTo(270 + shift, wy - 12, 540, wy);
      ctx.quadraticCurveTo(810 - shift, wy + 12, W, wy);
      ctx.stroke();
    }

    // Grounded dressed-granite causeway parapet & stone blocks flush on floorY
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY - 82, W, 82);
    for (let b = 0; b < 9; b++) {
      ctx.fillStyle = "#64748B";
      ctx.fillRect(24 + b * 120, floorY - 108, 72, 26);
    }
    ctx.fillStyle = "#1E2631";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#040915", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_damascus_courtyard_citron_fountain_tiles") {
    // Historic Levantine black-basalt & cream-limestone ablaq courtyard with octagonal fountain & citron trees
    fillSky(ctx, [
      [0, "#0A1726"],
      [0.36, "#1E425E"],
      [0.75, "#5B8FA8"],
      [1, "#1D1B18"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Alternating Levantine ablaq basalt-and-limestone horizontal masonry courses
    for (let row = 0; row < 12; row++) {
      const ry = 760 + row * 57;
      ctx.fillStyle = row % 2 === 0 ? "#EAE0CE" : "#2D3138";
      ctx.fillRect(0, ry, W, 58);
    }

    // Central recessed pointed iwan arch framed in golden ochre stone
    ctx.fillStyle = "#C69C6D";
    drawPointedArchCutout(ctx, 540, floorY, 210, 560);
    ctx.fill();
    ctx.fillStyle = "#1E2229";
    drawPointedArchCutout(ctx, 540, floorY, 178, 520);
    ctx.fill();

    // Fruiting citron trees in grounded terracotta planters flanking the iwan
    for (const px of [145, 935]) {
      const sway = Math.sin(tSec * 1.4 + px) * 4;
      ctx.fillStyle = "#9A4A2A";
      ctx.beginPath();
      ctx.moveTo(px - 52, floorY - 110);
      ctx.lineTo(px + 52, floorY - 110);
      ctx.lineTo(px + 38, floorY);
      ctx.lineTo(px - 38, floorY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5C3A21";
      ctx.fillRect(px - 10, floorY - 260, 20, 150);
      ctx.fillStyle = "#1E5631";
      ctx.beginPath();
      ctx.arc(px + sway, floorY - 310, 88, 0, Math.PI * 2);
      ctx.fill();
      // Golden citrons nestled in foliage
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = "#FACC15";
        ctx.beginPath();
        ctx.arc(px - 42 + c * 21 + sway, floorY - 330 + (c % 2) * 38, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Grounded octagonal basalt-and-marble water basin on right-center flush on floorY
    const fx = 720;
    ctx.fillStyle = "#374151";
    ctx.fillRect(fx - 88, floorY - 64, 176, 64);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(fx - 74, floorY - 70, 148, 10);
    const jetH = 44 + Math.sin(tSec * 5.2) * 7;
    ctx.strokeStyle = "#BAE6FD";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(fx, floorY - 68);
    ctx.lineTo(fx, floorY - 68 - jetH);
    ctx.stroke();

    // Checkerboard limestone & basalt courtyard floor
    ctx.fillStyle = "#20232A";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 385,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#08121E", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_wadi_sandstone_siq_lantern_passage") {
    // Narrow rose-red sandstone canyon (siq) framing a ribbon of starry sapphire sky & carved wall lantern niches
    fillSky(ctx, [
      [0, "#05091A"],
      [0.45, "#0F2347"],
      [0.82, "#284B78"],
      [1, "#1C100D"],
    ]);
    ctx.save();
    const floorY = 1446;

    // Ribbon of stars visible through narrow canyon cleft
    for (let i = 0; i < 20; i++) {
      const sx = 360 + seeded01(seed, i * 2) * 360;
      const sy = 450 + seeded01(seed, i * 2 + 1) * 560;
      ctx.fillStyle = "rgba(255, 247, 214, 0.85)";
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Left & right towering striated rose-terracotta sandstone canyon walls flush on floorY
    ctx.fillStyle = "#5E251B";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(395, 0);
    ctx.quadraticCurveTo(315, 620, 355, 980);
    ctx.quadraticCurveTo(385, 1210, 295, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4A1C14";
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(695, 0);
    ctx.quadraticCurveTo(775, 640, 725, 1010);
    ctx.quadraticCurveTo(695, 1230, 785, floorY);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Carved sandstone wall niches with anchored brass lanterns on left & right walls
    for (const nx of [185, 895]) {
      ctx.fillStyle = "#2A0F0A";
      drawPointedArchCutout(ctx, nx, floorY - 210, 56, 175);
      ctx.fill();
      drawHangingBrassLantern(ctx, nx, floorY - 375, 48, 0.76, tSec, nx * 0.01);
    }

    // Warm compacted canyon sand floor illuminated by lantern pools
    const cg = ctx.createLinearGradient(0, floorY, 0, H);
    cg.addColorStop(0, "#3B1D15");
    cg.addColorStop(1, "#180B08");
    ctx.fillStyle = cg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#050816", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_terraced_tea_hills_misty_wooden_pavilion") {
    // Lush emerald stepped tea-hill terraces in silver mountain mist with grounded dark-teak wooden pavilion
    fillSky(ctx, [
      [0, "#081A17"],
      [0.36, "#143D36"],
      [0.68, "#3B7A6B"],
      [0.88, "#CFE7D9"],
      [1, "#122620"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Rolling emerald stepped tea terraces with soft drifting mist bands
    const terraceCols = ["#1B4D3E", "#22634F", "#2B7A61", "#184738"];
    for (let t = 0; t < 4; t++) {
      const baseT = 920 + t * 115;
      ctx.fillStyle = terraceCols[t];
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(0, baseT);
      ctx.quadraticCurveTo(320, baseT - 65, 640, baseT + 15);
      ctx.quadraticCurveTo(880, baseT + 55, W, baseT - 35);
      ctx.lineTo(W, floorY);
      ctx.closePath();
      ctx.fill();

      const mistX = Math.sin(tSec * 0.5 + t) * 40;
      ctx.fillStyle = "rgba(226, 245, 236, 0.16)";
      ctx.fillRect(-50 + mistX, baseT + 16, W + 100, 26);
    }

    // Grounded dark-teak open timber pavilion framing the terrace stage (posts resting flush on floorY!)
    ctx.fillStyle = "#3B261A";
    ctx.fillRect(88, 595, 34, floorY - 595);
    ctx.fillRect(W - 122, 595, 34, floorY - 595);
    ctx.fillRect(48, 568, W - 96, 36);
    // Low carved wooden veranda railing along back edge of terrace
    ctx.fillStyle = "#4E3323";
    ctx.fillRect(122, floorY - 128, W - 244, 16);
    for (let b = 0; b < 9; b++) {
      ctx.fillRect(160 + b * 94, floorY - 112, 12, 112);
    }

    drawHangingBrassLantern(ctx, 250, 604, 118, 0.88, tSec, 0.3);

    // Dressed stone & dark teak pavilion deck floor
    ctx.fillStyle = "#231914";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY,
      scale: 1.05,
      facing: -1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#061412", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ancient_manuscript_bindery_arch_alcove") {
    // Vaulted stone Islamic manuscript scriptorium & bindery hall with arched folio shelves & clerestory beam
    fillSky(ctx, [
      [0, "#120D0A"],
      [0.45, "#261B14"],
      [0.82, "#3A291E"],
      [1, "#17100C"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Vaulted limestone ribs & two arched walnut bookcases recessed into the back wall
    for (const bx of [265, 815]) {
      ctx.fillStyle = "#1E140E";
      drawPointedArchCutout(ctx, bx, floorY - 40, 175, 650);
      ctx.fill();
      ctx.strokeStyle = "#8C6849";
      ctx.lineWidth = 8;
      ctx.stroke();

      // Horizontal walnut shelves stacked with horizontal leather-bound Islamic folios
      const folioPalette = ["#7F1D1D", "#1E3A8A", "#065F46", "#92400E", "#581C87"];
      for (let s = 0; s < 4; s++) {
        const sy = 965 + s * 112;
        ctx.fillStyle = "#5C3D28";
        ctx.fillRect(bx - 155, sy, 310, 14);
        for (let f = 0; f < 4; f++) {
          const fx = bx - 140 + f * 72;
          ctx.fillStyle = folioPalette[(s + f) % folioPalette.length];
          ctx.fillRect(fx, sy - 24, 58, 22);
          ctx.fillStyle = "#FDE68A";
          ctx.fillRect(fx + 8, sy - 16, 42, 5);
        }
      }
    }

    // Warm golden clerestory light shaft illuminating center scholar floor
    const beam = ctx.createLinearGradient(540, 480, 540, floorY);
    beam.addColorStop(0, "rgba(255, 228, 158, 0.30)");
    beam.addColorStop(1, "rgba(255, 228, 158, 0.04)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(455, 480);
    ctx.lineTo(625, 480);
    ctx.lineTo(735, floorY);
    ctx.lineTo(345, floorY);
    ctx.closePath();
    ctx.fill();

    // Central stone ceiling arch keystone anchoring brass sanctuary lamp
    ctx.strokeStyle = "#6E523B";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(540, 920, 490, Math.PI, 0);
    ctx.stroke();
    drawHangingBrassLantern(ctx, 540, 442, 136, 0.9, tSec, 0.7);

    // Warm walnut parquet & stone border floor
    ctx.fillStyle = "#211610";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 470,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#100B08", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_oasis_qanat_stone_channel_palm_grove") {
    // Traditional stone-lined qanat water channel flowing through a date-palm orchard at amber-emerald dawn
    fillSky(ctx, [
      [0, "#071716"],
      [0.36, "#143D37"],
      [0.68, "#4B7F52"],
      [0.86, "#E6B566"],
      [1, "#1C1A14"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Low mud-brick orchard wall with decorative crenellations
    ctx.fillStyle = "#8C6D4F";
    ctx.fillRect(0, 1070, W, floorY - 1070);
    for (let c = 0; c < 14; c++) {
      ctx.fillRect(14 + c * 78, 1044, 46, 28);
    }

    // Tall date-palm trunks & gently swaying emerald fronds grounded behind orchard wall
    for (const px of [165, 515, 895]) {
      const sway = Math.sin(tSec * 1.3 + px * 0.01) * 8;
      ctx.strokeStyle = "#5C4028";
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(px, 1070);
      ctx.quadraticCurveTo(px + 22, 850, px + sway, 665);
      ctx.stroke();

      ctx.strokeStyle = "#1E6B43";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      for (let f = -3; f <= 3; f++) {
        if (f === 0) continue;
        ctx.beginPath();
        ctx.moveTo(px + sway, 668);
        ctx.quadraticCurveTo(
          px + sway + f * 48,
          610 + Math.abs(f) * 14,
          px + sway + f * 84,
          720 + Math.abs(f) * 24,
        );
        ctx.stroke();
      }
    }

    // Foreground dressed-stone qanat irrigation channel running horizontally just behind floorY
    ctx.fillStyle = "#57534E";
    ctx.fillRect(0, floorY - 84, W, 84);
    const qg = ctx.createLinearGradient(0, floorY - 64, 0, floorY - 18);
    qg.addColorStop(0, "#0D9488");
    qg.addColorStop(1, "#2DD4BF");
    ctx.fillStyle = qg;
    ctx.fillRect(0, floorY - 64, W, 46);
    // Smooth sine-wave water highlights flowing along the qanat channel (0 modulo jumps!)
    ctx.strokeStyle = "rgba(240, 253, 250, 0.45)";
    ctx.lineWidth = 4;
    for (let r = 0; r < 3; r++) {
      const ry = floorY - 52 + r * 13;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 36) {
        const y = ry + Math.sin(x * 0.025 - tSec * 3.4 + r) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Flagstone orchard path flush at floorY
    ctx.fillStyle = "#29231C";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack7Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.05,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#051211", 0.76);
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_brass_mizan_scales_settling_equilibrium") {
    // Monumental forged-brass Mizan balance scale damping smoothly from tilt into luminous equilibrium
    fillSky(ctx, [
      [0, "#040816"],
      [0.45, "#0D1B3E"],
      [0.82, "#1A3260"],
      [1, "#090F22"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const fulcrumY = 820;
    const baseY = 1520;
    const damp = Math.exp(-progress01 * 3.0) * Math.cos(progress01 * Math.PI * 2.5 + tSec * 0.65) * 0.22;

    // Smooth C∞ equilibrium halo blooming steadily as the scale settles toward zero tilt (0 V-bounce flashes!)
    const settleGlow = smoothstep(progress01 / 0.85) * Math.exp(-damp * damp * 18);
    const hg = ctx.createRadialGradient(cx, fulcrumY, 12, cx, fulcrumY, (240 + settleGlow * 140) * pulse);
    hg.addColorStop(0, `rgba(255, 238, 168, ${(0.42 + settleGlow * 0.46).toFixed(3)})`);
    hg.addColorStop(1, "rgba(255, 238, 168, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx, fulcrumY, (240 + settleGlow * 140) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Stepped stone pedestal & fluted brass central column
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, baseY, W, H - baseY);
    ctx.fillStyle = "#B4833E";
    ctx.fillRect(cx - 140, baseY - 46, 280, 46);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(cx - 24, fulcrumY, 48, baseY - 46 - fulcrumY);

    // Tilting forged-brass crossbar & twin suspended crescent-rimmed weighing pans with inertial lag
    const armLen = 330;
    const lx = cx - Math.cos(damp) * armLen;
    const ly = fulcrumY - Math.sin(damp) * armLen;
    const rx = cx + Math.cos(damp) * armLen;
    const ry = fulcrumY + Math.sin(damp) * armLen;
    const panLag = Math.exp(-progress01 * 2.6) * Math.sin(progress01 * Math.PI * 2.5 + tSec * 0.65 - 0.55) * 0.085;

    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.stroke();

    for (const [px, py] of [
      [lx, ly],
      [rx, ry],
    ]) {
      const chainLen = 240;
      const panCx = px + Math.sin(panLag) * chainLen;
      const panCy = py + Math.cos(panLag) * chainLen;
      ctx.strokeStyle = "#D4AF63";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(panCx - 86, panCy);
      ctx.moveTo(px, py);
      ctx.lineTo(panCx + 86, panCy);
      ctx.moveTo(px, py);
      ctx.lineTo(panCx, panCy + 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(panCx, panCy - 4);
      ctx.rotate(-panLag * 0.5);
      ctx.fillStyle = "#EAB308";
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 8-point golden star gleaming at central equilibrium fulcrum
    ctx.fillStyle = "#FFFBEB";
    drawNPointStarPath(ctx, cx, fulcrumY, 8, 48 * pulse, 20 * pulse, tSec * 0.25);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#040816", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_kufic_bismillah_light_ribbons_arch") {
    // Liquid-gold angular Kufic geometric light ribbons ascending through obsidian space to form a grand arch
    fillSky(ctx, [
      [0, "#050508"],
      [0.5, "#12101B"],
      [1, "#07060C"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const grow = Math.min(1, 0.25 + progress01 * 0.75);

    // Subtle square Kufic background grid
    ctx.strokeStyle = "rgba(212, 175, 99, 0.08)";
    ctx.lineWidth = 2;
    for (let x = 120; x <= 960; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 540);
      ctx.lineTo(x, 1620);
      ctx.stroke();
    }

    // Concentric angular Kufic stepped sanctuary arches illuminating upward
    for (let k = 0; k < 5; k++) {
      const inset = k * 54;
      const hw = 370 - inset;
      const topY = 640 + inset * 1.1;
      const botY = 1520;
      const alpha = (0.88 - k * 0.14) * grow;

      ctx.strokeStyle = k % 2 === 0
        ? `rgba(253, 224, 118, ${alpha.toFixed(3)})`
        : `rgba(52, 211, 153, ${(alpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 14 - k * 1.8;
      ctx.lineJoin = "miter";
      ctx.beginPath();
      ctx.moveTo(cx - hw, botY);
      ctx.lineTo(cx - hw, topY + 210);
      ctx.lineTo(cx - hw * 0.52, topY + 210);
      ctx.lineTo(cx - hw * 0.52, topY + 85);
      ctx.lineTo(cx, topY);
      ctx.lineTo(cx + hw * 0.52, topY + 85);
      ctx.lineTo(cx + hw * 0.52, topY + 210);
      ctx.lineTo(cx + hw, topY + 210);
      ctx.lineTo(cx + hw, botY);
      ctx.stroke();
    }

    // Central radiant 12-point khatam geometric medallion
    const cg = ctx.createRadialGradient(cx, 1140, 10, cx, 1140, 220 * pulse);
    cg.addColorStop(0, "rgba(255, 238, 168, 0.78)");
    cg.addColorStop(1, "rgba(255, 238, 168, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, 1140, 220 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FEF08A";
    drawNPointStarPath(ctx, cx, 1140, 12, 86 * pulse, 42 * pulse, tSec * 0.2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#050508", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_eclipse_corona_revealing_golden_ring") {
    // Deep midnight celestial eclipse gliding into alignment to ignite a blazing diamond-ring golden corona
    fillSky(ctx, [
      [0, "#02040D"],
      [0.5, "#081229"],
      [1, "#040814"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1040;
    const r = 215;

    // Background stars
    for (let i = 0; i < 42; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 450 + seeded01(seed, i * 2 + 1) * 1250;
      ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Blazing radial corona streamers around the eclipse rim
    const corona = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 2.35 * pulse);
    corona.addColorStop(0, "rgba(255, 250, 220, 0.96)");
    corona.addColorStop(0.22, "rgba(251, 191, 36, 0.62)");
    corona.addColorStop(0.55, "rgba(217, 119, 6, 0.18)");
    corona.addColorStop(1, "rgba(217, 119, 6, 0)");
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.35 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Crisp golden ring & sliding dark lunar disc (C2 quintic ease eliminates hard clamp velocity stop!)
    const eclipseU = Math.min(1, Math.max(0, progress01 * 1.15));
    const eclipseEase = eclipseU * eclipseU * eclipseU * (eclipseU * (eclipseU * 6 - 15) + 10);
    const offset = (1 - eclipseEase) * 42;
    ctx.strokeStyle = "#FFFBEB";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#040814";
    ctx.beginPath();
    ctx.arc(cx + offset, cy - offset * 0.35, r - 3, 0, Math.PI * 2);
    ctx.fill();

    // Diamond-ring burst flare on upper-left rim
    const fx = cx - r * 0.72;
    const fy = cy - r * 0.69;
    const dg = ctx.createRadialGradient(fx, fy, 4, fx, fy, 130 * pulse);
    dg.addColorStop(0, "rgba(255, 255, 255, 1)");
    dg.addColorStop(0.4, "rgba(254, 240, 138, 0.55)");
    dg.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(fx, fy, 130 * pulse, 0, Math.PI * 2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#02040D", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_dry_olive_branch_budding_emerald_leaves") {
    // Gnarled winter olive branch progressively sprouting luminous emerald leaves & golden dew-buds
    fillSky(ctx, [
      [0, "#071014"],
      [0.48, "#132A2E"],
      [0.82, "#244D46"],
      [1, "#0B1918"],
    ]);
    ctx.save();
    const sway = Math.sin(tSec * 1.5) * 10;
    const bloom = Math.min(1, 0.18 + progress01 * 0.85);

    // Warm golden renewal sunrise glow on right horizon
    const sg = ctx.createRadialGradient(860, 1080, 20, 860, 1080, 460 * pulse);
    sg.addColorStop(0, "rgba(253, 230, 138, 0.42)");
    sg.addColorStop(1, "rgba(253, 230, 138, 0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 520, W, 1100);

    // Main gnarled olive bough extending diagonally from left edge across stage
    ctx.strokeStyle = "#574C43";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-20, 1340);
    ctx.quadraticCurveTo(380, 1160 + sway * 0.5, 890, 960 + sway);
    ctx.stroke();

    // Progressive budding emerald olive leaves along the branch
    const nodes = [
      { x: 190, y: 1255, dir: -1 },
      { x: 305, y: 1205, dir: 1 },
      { x: 430, y: 1152, dir: -1 },
      { x: 545, y: 1104, dir: 1 },
      { x: 665, y: 1054, dir: -1 },
      { x: 780, y: 1005, dir: 1 },
      { x: 875, y: 965, dir: -0.6 },
    ];
    for (let i = 0; i < nodes.length; i++) {
      const localScale = Math.max(0, Math.min(1, (bloom * nodes.length - i * 0.75)));
      if (localScale <= 0.02) continue;
      const nd = nodes[i];
      const ny = nd.y + sway * (i / nodes.length);
      ctx.save();
      ctx.translate(nd.x, ny);
      ctx.rotate(nd.dir * 0.65 + Math.sin(tSec * 2 + i) * 0.06);
      ctx.scale(localScale, localScale);
      ctx.fillStyle = "#10B981";
      ctx.strokeStyle = "#A7F3D0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -54, 22, 56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawTopCaptionProtectionVeil(ctx, "#071014", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_obsidian_mirror_wiping_clear_reflection") {
    // Misted bronze-framed sanctuary mirror wiping crystal-clear to reveal a starry golden minaret arch
    fillSky(ctx, [
      [0, "#090B12"],
      [0.5, "#171C2B"],
      [1, "#0B0E17"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const baseY = 1480;

    // Outer octagonal carved-brass mirror frame
    ctx.fillStyle = "#B4833E";
    drawPointedArchCutout(ctx, cx, baseY, 330, 820);
    ctx.fill();

    // Inner clear obsidian reflection surface clipped to arch
    ctx.save();
    drawPointedArchCutout(ctx, cx, baseY - 26, 296, 768);
    ctx.clip();

    // Reflected starry night & golden sanctuary minaret inside mirror
    const rg = ctx.createLinearGradient(0, 680, 0, baseY);
    rg.addColorStop(0, "#081A38");
    rg.addColorStop(0.7, "#164E63");
    rg.addColorStop(1, "#D97706");
    ctx.fillStyle = rg;
    ctx.fillRect(cx - 310, 660, 620, 840);

    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.arc(cx, 1280, 130, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx + 150, 960, 26, 320);

    // Receding frosted mist veil wiping diagonally downward-right as progress01 advances
    const clearShift = Math.min(1, 0.15 + progress01 * 0.9) * 920;
    ctx.fillStyle = "rgba(148, 163, 184, 0.78)";
    ctx.beginPath();
    ctx.moveTo(cx - 340 + clearShift, 650);
    ctx.lineTo(cx + 420, 650);
    ctx.lineTo(cx + 420, baseY);
    ctx.lineTo(cx - 520 + clearShift, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawTopCaptionProtectionVeil(ctx, "#090B12", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_seven_concentric_courtyard_arches_infinity") {
    // Seven nested pointed limestone & emerald courtyard arches receding toward blazing white-gold horizon Noor
    fillSky(ctx, [
      [0, "#050A12"],
      [0.5, "#0D1E2B"],
      [1, "#071018"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const zoom = 1 + progress01 * 0.12;

    // Blazing horizon Noor core & perspective stone sanctuary floor
    const ng = ctx.createRadialGradient(cx, 1210, 16, cx, 1210, 420 * pulse);
    ng.addColorStop(0, "#FFFBEB");
    ng.addColorStop(0.45, "rgba(251, 191, 36, 0.72)");
    ng.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = ng;
    ctx.fillRect(0, 520, W, 1180);

    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 1380, W, H - 1380);
    ctx.strokeStyle = "rgba(253, 224, 138, 0.25)";
    ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + k * 42, 1380);
      ctx.lineTo(cx + k * 210, H);
      ctx.stroke();
    }

    const archPalette = [
      "#09131D",
      "#0F2030",
      "#162F45",
      "#1D405B",
      "#265373",
      "#326A8D",
      "#4384AA",
    ];
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const scale = (1 - i * 0.115) * zoom;
      const hw = 455 * scale;
      const ah = 950 * scale;
      const by = 1580 - i * 32;

      ctx.fillStyle = archPalette[i];
      ctx.beginPath();
      ctx.rect(0, 0, W, by);
      const topY = by - ah;
      const shY = topY + ah * 0.36;
      ctx.moveTo(cx - hw, by);
      ctx.lineTo(cx + hw, by);
      ctx.lineTo(cx + hw, shY);
      ctx.quadraticCurveTo(cx + hw * 0.9, topY + ah * 0.1, cx, topY);
      ctx.quadraticCurveTo(cx - hw * 0.9, topY + ah * 0.1, cx - hw, shY);
      ctx.closePath();
      ctx.fill("evenodd");

      ctx.strokeStyle = "rgba(253, 224, 138, 0.68)";
      ctx.lineWidth = 5 - i * 0.4;
      drawPointedArchCutout(ctx, cx, by, hw, ah);
      ctx.stroke();

      // Clip subsequent inner arches strictly inside the current arch opening!
      drawPointedArchCutout(ctx, cx, by, hw, ah);
      ctx.clip();
    }
    ctx.restore();

    drawTopCaptionProtectionVeil(ctx, "#050A12", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_raindrops_on_still_pond_golden_rings") {
    // Still emerald-indigo dusk pond where descending golden rain droplets ignite smoothly emerging concentric rings
    fillSky(ctx, [
      [0, "#040E14"],
      [0.45, "#0B2933"],
      [1, "#071C24"],
    ]);
    ctx.save();

    // Subtle breathing moonlight reflection sheen on pond water
    const sheenY = 1100 + Math.sin(tSec * 0.9) * 18;
    const sheen = ctx.createRadialGradient(540, sheenY, 30, 540, sheenY, 520);
    sheen.addColorStop(0, "rgba(186, 230, 253, 0.10)");
    sheen.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 560, W, 1120);

    const drops = [
      { x: 540, y: 1120, phase: 0.0 },
      { x: 290, y: 960, phase: 0.33 },
      { x: 790, y: 1260, phase: 0.66 },
      { x: 370, y: 1380, phase: 0.5 },
      { x: 720, y: 890, phase: 0.18 },
    ];

    for (const d of drops) {
      // Falling golden raindrop streak smoothly fading in before each impact cycle
      const fallCycle = ((tSec * 0.48 + d.phase) % 1 + 1) % 1;
      if (fallCycle > 0.72) {
        const fu = (fallCycle - 0.72) / 0.28;
        const dropAlpha = smoothstep(fu / 0.25) * (1 - smoothstep((fu - 0.85) / 0.15)) * 0.82;
        const dropY = d.y - (1 - fu * fu) * 290;
        ctx.strokeStyle = `rgba(254, 240, 168, ${dropAlpha.toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(d.x, dropY - 26);
        ctx.lineTo(d.x, dropY);
        ctx.stroke();
      }

      for (let r = 0; r < 3; r++) {
        const u = ((tSec * 0.48 + d.phase + r / 3) % 1 + 1) % 1;
        const rx = 14 + (1 - Math.pow(1 - u, 2.1)) * 290;
        const ry = rx * 0.42;
        // Smooth birth envelope eliminates instant u=0 ring pop!
        const birthEnv = smoothstep(u / 0.12);
        const alpha = birthEnv * Math.pow(1 - u, 1.35) * 0.78;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(253, 224, 138, ${alpha.toFixed(3)})`
          : `rgba(94, 234, 212, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = 4.8 * (1 - u * 0.62);
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    drawTopCaptionProtectionVeil(ctx, "#040E14", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_heavy_iron_gate_unbolting_to_orchard_dawn") {
    // Massive riveted dark-iron fortress doors sliding brass bolts & smoothly accelerating open into sunlit orchard dawn
    fillSky(ctx, [
      [0, "#0E221D"],
      [0.45, "#235C4B"],
      [0.78, "#F5C26B"],
      [1, "#1C3B2B"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    // Two-stage C1 smooth choreography: brass bolt retracts (0.0..0.22), then heavy gates ease smoothly apart (0.12..0.96)
    const unbolt01 = smoothstep(progress01 / 0.22);
    const open01 = smoothstep((progress01 - 0.12) / 0.84);
    const openPx = open01 * 385;

    // Sunlit emerald orchard hills revealed behind the parting iron gates
    const sunG = ctx.createRadialGradient(cx, 1020, 24, cx, 1020, (360 + open01 * 180) * pulse);
    sunG.addColorStop(0, "#FFFBEB");
    sunG.addColorStop(0.5, `rgba(253, 224, 118, ${(0.35 + open01 * 0.30).toFixed(3)})`);
    sunG.addColorStop(1, "rgba(253, 224, 118, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 520, W, 980);

    // Volumetric golden dawn rays pouring through the widening gate aperture
    if (open01 > 0.01) {
      for (let i = -2; i <= 2; i++) {
        const raySpread = i * (36 + open01 * 52) + Math.sin(tSec * 0.9 + i) * 14;
        const rayGrad = ctx.createLinearGradient(cx, 780, cx + raySpread, 1780);
        rayGrad.addColorStop(0, `rgba(255, 248, 210, ${(0.22 * open01).toFixed(3)})`);
        rayGrad.addColorStop(1, "rgba(255, 220, 128, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 18 - open01 * 24, 780);
        ctx.lineTo(cx + 18 + open01 * 24, 780);
        ctx.lineTo(cx + raySpread + 78, 1780);
        ctx.lineTo(cx + raySpread - 78, 1780);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = "#15803D";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 1240);
    ctx.quadraticCurveTo(320, 1130 + Math.sin(tSec * 0.7) * 6, 620, 1230);
    ctx.quadraticCurveTo(860, 1290 - Math.sin(tSec * 0.6) * 5, W, 1180);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Left & right massive riveted dark-iron gates sliding outward with quintic easing
    const leftEdge = cx - openPx;
    const rightEdge = cx + openPx;
    ctx.fillStyle = "#1E242B";
    ctx.fillRect(leftEdge - 560, 460, 560, H - 460);
    ctx.fillRect(rightEdge, 460, 560, H - 460);

    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 10;
    ctx.strokeRect(leftEdge - 530, 520, 515, H - 560);
    ctx.strokeRect(rightEdge + 15, 520, 515, H - 560);

    // Animated sliding brass lock bar retracting left before the gates part
    const boltShift = unbolt01 * 138;
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(leftEdge - 140 - boltShift, 986, 280 - unbolt01 * 88, 22);

    // Heavy brass ring knockers with subtle inertial swing as doors open
    const ringSway = Math.sin(open01 * Math.PI) * 9;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(leftEdge - 95 - ringSway, 1080, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEdge + 95 + ringSway, 1080, 42, 0, Math.PI * 2);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#090D12", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sinking_sand_vs_firm_bedrock_pillars") {
    // Visual parable of Yaqeen: wind-swept dunes & blowing sand ribbons below vs dressed-granite pillar anchored in glowing bedrock
    fillSky(ctx, [
      [0, "#070B18"],
      [0.45, "#192542"],
      [0.8, "#6E4D36"],
      [1, "#1C140E"],
    ]);
    ctx.save();
    const cx = W * 0.5;

    // Glowing golden-amber bedrock stratum at bottom
    ctx.fillStyle = "#2B1E17";
    ctx.fillRect(0, 1460, W, H - 1460);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 1464);
    ctx.lineTo(W, 1464);
    ctx.stroke();

    // Shifting dark sand waves drifting past on left & right
    for (let d = 0; d < 3; d++) {
      const shift = Math.sin(tSec * 1.9 + d * 1.4) * 58;
      ctx.fillStyle = d % 2 === 0 ? "#785233" : "#5C3D24";
      ctx.beginPath();
      ctx.moveTo(0, 1460);
      ctx.lineTo(0, 1210 + d * 55);
      ctx.quadraticCurveTo(270 + shift, 1140 + d * 55, 540, 1230 + d * 55);
      ctx.quadraticCurveTo(810 - shift, 1310 + d * 55, W, 1200 + d * 55);
      ctx.lineTo(W, 1460);
      ctx.closePath();
      ctx.fill();
    }

    // Wind-blown golden sand ribbons & dust motes sweeping smoothly across the shifting dunes (0 wrap pops)
    ctx.lineCap = "round";
    for (let s = 0; s < 14; s++) {
      const u = ((tSec * (0.28 + (s % 4) * 0.06) + s * 0.13) % 1 + 1) % 1;
      const sx = -120 + u * (W + 240);
      const sy = 1185 + (s % 5) * 52 + Math.sin(tSec * 2.2 + s * 1.3) * 14;
      const env = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(245, 198, 120, ${(0.34 * env).toFixed(3)})`;
      ctx.lineWidth = 2.6 + (s % 3) * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx - 55, sy + 6);
      ctx.quadraticCurveTo(sx, sy - 8, sx + 55, sy + 4);
      ctx.stroke();
    }

    // Steadfast dressed-granite foundation pillar anchored straight into bedrock & rising toward zenith light
    const bg = ctx.createRadialGradient(cx, 720, 16, cx, 720, 340 * pulse);
    bg.addColorStop(0, "rgba(255, 243, 196, 0.78)");
    bg.addColorStop(1, "rgba(255, 243, 196, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, 720, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(cx - 108, 690, 216, 860);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(cx, 690, 108, 860);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(cx - 134, 654, 268, 38);
    ctx.fillRect(cx - 146, 1515, 292, 52);

    // Rising golden Yaqeen light motes ascending steadily along the steadfast granite pillar
    for (let m = 0; m < 16; m++) {
      const u = ((tSec * 0.22 + m * 0.19) % 1 + 1) % 1;
      const mx = cx + Math.sin(tSec * 1.1 + m * 2.1) * 155;
      const my = 1460 - u * 820;
      const env = Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(254, 243, 199, ${(0.62 * env).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.8 + (m % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#070B18", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_woven_golden_threads_mending_torn_cloth") {
    // Deep indigo woven textile gap being drawn together & mended continuously by crisscrossing luminous gold threads
    fillSky(ctx, [
      [0, "#070C1F"],
      [0.5, "#111D42"],
      [1, "#080E24"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const mend = 0.15 + smoothstep(progress01) * 0.85;
    const gapHalf = (1 - mend) * 145 + 14;

    // Left & right rich indigo woven cloth panels drawing together
    ctx.fillStyle = "#1E3A8A";
    ctx.fillRect(0, 460, cx - gapHalf, H - 460);
    ctx.fillRect(cx + gapHalf, 460, W - (cx + gapHalf), H - 460);

    // Subtle horizontal weave lines on cloth panels
    ctx.strokeStyle = "rgba(147, 197, 253, 0.14)";
    ctx.lineWidth = 3;
    for (let y = 560; y < 1680; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cx - gapHalf, y);
      ctx.moveTo(cx + gapHalf, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Smoothly progressive golden stitches crisscrossing the seam (0 Math.ceil discrete pops!)
    const totalStitches = 14;
    const stitchProgress = mend * totalStitches;
    ctx.lineCap = "round";
    for (let s = 0; s < totalStitches; s++) {
      const localU = clamp01(stitchProgress - s);
      if (localU <= 0.001) continue;
      const sy = 640 + s * 68;
      const xL = cx - gapHalf - 46;
      const xR = cx + gapHalf + 46;
      const leg1 = smoothstep(localU / 0.55);
      const leg2 = smoothstep((localU - 0.42) / 0.58);
      const alpha = 0.35 + 0.65 * Math.min(1, localU * 1.8);

      ctx.strokeStyle = `rgba(253, 224, 71, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(xL, sy - 22);
      ctx.lineTo(xL + (xR - xL) * leg1, sy - 22 + 44 * leg1);
      if (leg2 > 0.001) {
        ctx.moveTo(xR, sy - 22);
        ctx.lineTo(xR + (xL - xR) * leg2, sy - 22 + 44 * leg2);
      }
      ctx.stroke();

      // Luminous golden needle glint traveling along the currently active stitch
      if (localU < 0.99) {
        const tipX = leg2 > 0.001 ? xR + (xL - xR) * leg2 : xL + (xR - xL) * leg1;
        const tipY = leg2 > 0.001 ? sy - 22 + 44 * leg2 : sy - 22 + 44 * leg1;
        const ng = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, 44);
        ng.addColorStop(0, "rgba(255, 253, 232, 0.92)");
        ng.addColorStop(0.5, "rgba(253, 224, 71, 0.38)");
        ng.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 44, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawTopCaptionProtectionVeil(ctx, "#060A1A", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_lantern_beacon_piercing_dense_sea_fog") {
    // Layered slate-blue rolling sea fog pierced cleanly by a warm golden stone-turret beacon cone
    fillSky(ctx, [
      [0, "#0A1017"],
      [0.5, "#1E2D3B"],
      [1, "#0E1720"],
    ]);
    ctx.save();
    const bx = 260;
    const by = 820;

    // Grounded stone beacon turret rising from lower rocky plinth
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(140, H);
    ctx.lineTo(195, by + 40);
    ctx.lineTo(325, by + 40);
    ctx.lineTo(380, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(bx - 36, by - 46, 72, 86);
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(bx - 52, by - 46);
    ctx.lineTo(bx, by - 106);
    ctx.lineTo(bx + 52, by - 46);
    ctx.closePath();
    ctx.fill();

    // Sweeping golden light cone cutting diagonally across dense fog
    const sweepY = Math.sin(tSec * 1.1) * 65;
    const lg = ctx.createLinearGradient(bx, by, W, by + 260 + sweepY);
    lg.addColorStop(0, "rgba(255, 243, 176, 0.92)");
    lg.addColorStop(0.55, "rgba(251, 191, 36, 0.42)");
    lg.addColorStop(1, "rgba(251, 191, 36, 0.05)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(bx + 36, by - 22);
    ctx.lineTo(W, by - 170 + sweepY);
    ctx.lineTo(W, by + 430 + sweepY);
    ctx.lineTo(bx + 36, by + 22);
    ctx.closePath();
    ctx.fill();

    // Layered rolling fog banks drifting smoothly below & above the light cone
    for (let f = 0; f < 4; f++) {
      const fy = 1160 + f * 145;
      const fx = Math.sin(tSec * 0.8 + f * 1.7) * 55;
      ctx.fillStyle = `rgba(148, 163, 184, ${(0.16 + f * 0.05).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(540 + fx, fy, 640, 86, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#090E14", 0.76);
    ctx.restore();
    return;
  }

  // sabr_crystalline_geode_opening_inner_noor
  // Rough dark basalt geode splitting open along its center seam to reveal luminous amethyst & gold crystals
  fillSky(ctx, [
    [0, "#080612"],
    [0.5, "#18122B"],
    [1, "#0B0816"],
  ]);
  ctx.save();
  const cx = W * 0.5;
  const cy = 1090;
  const split = Math.min(1, 0.2 + progress01 * 0.8) * 125;

  // Radiant golden-amethyst Noor bursting from between the two geode halves
  const ng = ctx.createRadialGradient(cx, cy, 18, cx, cy, 380 * pulse);
  ng.addColorStop(0, "#FFFBEB");
  ng.addColorStop(0.38, "rgba(250, 204, 21, 0.72)");
  ng.addColorStop(0.72, "rgba(168, 85, 247, 0.32)");
  ng.addColorStop(1, "rgba(168, 85, 247, 0)");
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.arc(cx, cy, 380 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Left & right dark basalt geode shell halves lined with faceted crystal prisms
  for (const dir of [-1, 1] as const) {
    const hx = cx + dir * split;
    ctx.save();
    ctx.fillStyle = "#1F2937";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(hx, cy, 275, dir === -1 ? Math.PI * 0.5 : -Math.PI * 0.5, dir === -1 ? Math.PI * 1.5 : Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner amethyst & golden quartz crystal teeth pointing inward
    ctx.fillStyle = "#7E22CE";
    ctx.beginPath();
    ctx.arc(hx, cy, 220, dir === -1 ? Math.PI * 0.5 : -Math.PI * 0.5, dir === -1 ? Math.PI * 1.5 : Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();

    for (let c = -4; c <= 4; c++) {
      const py = cy + c * 44;
      ctx.fillStyle = Math.abs(c) % 2 === 0 ? "#FDE047" : "#D8B4FE";
      ctx.beginPath();
      ctx.moveTo(hx, py - 18);
      ctx.lineTo(hx - dir * 56, py);
      ctx.lineTo(hx, py + 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawTopCaptionProtectionVeil(ctx, "#080612", 0.76);
  ctx.restore();
}
