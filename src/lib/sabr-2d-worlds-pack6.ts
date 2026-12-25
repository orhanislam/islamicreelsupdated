/**
 * SABR 2D LIVING WORLDS — PACK 6 (+24 Signature 60fps Salafi Halal Worlds -> 160 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 6 actions: share_dates_iftar, study_celestial_astrolabe,
 *        draw_well_water, sweep_sanctuary_courtyard, plus zero-slip IK walk, salah, wudu, sadaqah,
 *        qalam reflection, mushaf, hospitality, olive planting) when `beat.action !== "symbolic_only"`,
 *        and automatically clearing to 0 human figures when `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Deep-Sea Mineral Shell Forming Radiant Pearl, Cracked Cobalt
 *        Vessel Mended with Liquid Gold Seams, Forged Anchor Holding Fast in Tempest Swells, Surah An-Nur
 *        Crystal Star Glass Lamp in Stone Niche, Deep Roots Drinking Hidden Subterranean Aquifer, Storm
 *        Clouds Parting Over Mountain Citadel, Sandstorm Clearing Over Inscribed Waystone, Golden Rain
 *        Reviving Barren Stepped Terraces, Twin Stone Arch Halves Uniting Over Canyon Chasm, Concentric
 *        Meridian Sundial Rings Locking to Qibla Beam, Dark Thorn Brambles Parting for Sunlit Limestone
 *        Path, Morning Dewdrop on Emerald Leaf Refracting Dawn Arch).
 *
 * Strict Salafi Halal & Safe-Zone invariants:
 *   - 100% deterministic (0 Math.random(), flicker-free 60fps, 0 modulo jumps)
 *   - 0 facial features, 0 women, 0 animals/birds/fish/insects, 0 tasbih beads,
 *     0 Aladdin oil lamps/amulets, 0 musical instruments, 0 floating unanchored lanterns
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

export type Sabr2DPack6CharacterWorldId =
  | "sabr_samarkand_turquoise_registan_courtyard"
  | "sabr_rhodope_stone_fountain_pine_dawn"
  | "sabr_medina_palm_well_stone_enclosure"
  | "sabr_fez_zellij_courtyard_cedar_eaves"
  | "sabr_ottoman_library_domed_reading_hall"
  | "sabr_coastal_sea_wall_storm_breakwater"
  | "sabr_desert_wadi_acacia_starlight_camp"
  | "sabr_terraced_lavender_hillside_stone_path"
  | "sabr_limestone_aqueduct_olive_valley"
  | "sabr_covered_wooden_bridge_autumn_river"
  | "sabr_misty_bamboo_stone_lantern_walkway"
  | "sabr_high_altitude_observatory_stone_terrace";

export type Sabr2DPack6SymbolicWorldId =
  | "sabr_pearl_forming_inside_deep_shell"
  | "sabr_cracked_ceramic_mended_with_liquid_gold"
  | "sabr_anchor_holding_fast_in_tempest_waves"
  | "sabr_olive_oil_lamp_glass_niche_ayah_verse"
  | "sabr_roots_drinking_hidden_underground_aquifer"
  | "sabr_storm_lightning_revealing_mountain_citadel"
  | "sabr_sandstorm_clearing_over_inscribed_waystone"
  | "sabr_golden_rain_reviving_barren_terraces"
  | "sabr_twin_lantern_bridges_uniting_chasm"
  | "sabr_celestial_sundial_rings_locking_qibla"
  | "sabr_thorn_brambles_parting_for_illuminated_path"
  | "sabr_dew_drop_on_leaf_reflecting_dawn_arch";

export type Sabr2DPack6WorldId =
  | Sabr2DPack6CharacterWorldId
  | Sabr2DPack6SymbolicWorldId;

export const SABR_2D_PACK6_CHARACTER_WORLDS: readonly Sabr2DPack6CharacterWorldId[] = [
  "sabr_samarkand_turquoise_registan_courtyard",
  "sabr_rhodope_stone_fountain_pine_dawn",
  "sabr_medina_palm_well_stone_enclosure",
  "sabr_fez_zellij_courtyard_cedar_eaves",
  "sabr_ottoman_library_domed_reading_hall",
  "sabr_coastal_sea_wall_storm_breakwater",
  "sabr_desert_wadi_acacia_starlight_camp",
  "sabr_terraced_lavender_hillside_stone_path",
  "sabr_limestone_aqueduct_olive_valley",
  "sabr_covered_wooden_bridge_autumn_river",
  "sabr_misty_bamboo_stone_lantern_walkway",
  "sabr_high_altitude_observatory_stone_terrace",
] as const;

export const SABR_2D_PACK6_SYMBOLIC_WORLDS: readonly Sabr2DPack6SymbolicWorldId[] = [
  "sabr_pearl_forming_inside_deep_shell",
  "sabr_cracked_ceramic_mended_with_liquid_gold",
  "sabr_anchor_holding_fast_in_tempest_waves",
  "sabr_olive_oil_lamp_glass_niche_ayah_verse",
  "sabr_roots_drinking_hidden_underground_aquifer",
  "sabr_storm_lightning_revealing_mountain_citadel",
  "sabr_sandstorm_clearing_over_inscribed_waystone",
  "sabr_golden_rain_reviving_barren_terraces",
  "sabr_twin_lantern_bridges_uniting_chasm",
  "sabr_celestial_sundial_rings_locking_qibla",
  "sabr_thorn_brambles_parting_for_illuminated_path",
  "sabr_dew_drop_on_leaf_reflecting_dawn_arch",
] as const;

export const SABR_2D_PACK6_WORLDS: readonly Sabr2DPack6WorldId[] = [
  ...SABR_2D_PACK6_CHARACTER_WORLDS,
  ...SABR_2D_PACK6_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack6World(id: string): id is Sabr2DPack6WorldId {
  return (SABR_2D_PACK6_WORLDS as readonly string[]).includes(id);
}

export interface Pack6BeatActorContext {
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
  const sway = Math.sin(tSec * 1.55 + phase) * 9 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.4 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 138 * scale * (1 + Math.sin(tSec * 2.6 + phase) * 0.08);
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

function drawPack6Hero(
  ctx: any,
  beat: Pack6BeatActorContext | undefined,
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

export function renderSabr2DPack6World(
  ctx: any,
  worldId: Sabr2DPack6WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 157,
  beat?: Pack6BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_samarkand_turquoise_registan_courtyard") {
    // Timurid glazed turquoise ribbed dome & grand pishtaq portal at dusk with inlaid star mosaic courtyard
    fillSky(ctx, [
      [0, "#040A18"],
      [0.34, "#0E2242"],
      [0.62, "#19526B"],
      [0.82, "#D48C4E"],
      [1, "#0B1622"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Crisp twilight stars above Samarkand skyline
    for (let i = 0; i < 30; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 100 + seeded01(seed, i * 2 + 1) * 480;
      const tw = 0.35 + 0.65 * Math.sin(tSec * 2.0 + i * 1.3);
      ctx.fillStyle = `rgba(255, 244, 210, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant glazed turquoise ribbed onion dome on right
    const domeX = 815;
    const domeBaseY = 860;
    ctx.fillStyle = "#164E63";
    ctx.fillRect(domeX - 105, domeBaseY - 80, 210, 120);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(domeX - 108, domeBaseY - 86, 216, 14);
    const domeG = ctx.createLinearGradient(domeX - 130, domeBaseY - 290, domeX + 130, domeBaseY - 80);
    domeG.addColorStop(0, "#2DD4BF");
    domeG.addColorStop(0.55, "#0EA5E9");
    domeG.addColorStop(1, "#0369A1");
    ctx.fillStyle = domeG;
    ctx.beginPath();
    ctx.moveTo(domeX - 115, domeBaseY - 80);
    ctx.bezierCurveTo(domeX - 148, domeBaseY - 210, domeX - 55, domeBaseY - 285, domeX, domeBaseY - 320);
    ctx.bezierCurveTo(domeX + 55, domeBaseY - 285, domeX + 148, domeBaseY - 210, domeX + 115, domeBaseY - 80);
    ctx.closePath();
    ctx.fill();
    // Fluted ribs on Timurid dome + brass finial spire
    ctx.strokeStyle = "rgba(224, 242, 254, 0.35)";
    ctx.lineWidth = 3;
    for (let r = -3; r <= 3; r++) {
      ctx.beginPath();
      ctx.moveTo(domeX + r * 30, domeBaseY - 82);
      ctx.quadraticCurveTo(domeX + r * 36, domeBaseY - 195, domeX, domeBaseY - 315);
      ctx.stroke();
    }
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(domeX, domeBaseY - 320);
    ctx.lineTo(domeX, domeBaseY - 365);
    ctx.stroke();

    // Monumental lapis-and-gold Pishtaq iwan portal framing the courtyard
    ctx.fillStyle = "#122645";
    ctx.fillRect(55, 670, 560, floorY - 670);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 8;
    ctx.strokeRect(75, 690, 520, floorY - 690);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 4;
    ctx.strokeRect(92, 708, 486, floorY - 708);

    // Recessed glowing iwan arch + anchored hanging brass lantern from arch keystone
    ctx.fillStyle = "#081224";
    drawPointedArchCutout(ctx, 335, floorY, 175, 560);
    ctx.fill();
    const iwanGlow = ctx.createRadialGradient(335, 1140, 20, 335, 1140, 310 * pulse);
    iwanGlow.addColorStop(0, "rgba(253, 224, 138, 0.55)");
    iwanGlow.addColorStop(1, "rgba(253, 224, 138, 0)");
    ctx.fillStyle = iwanGlow;
    drawPointedArchCutout(ctx, 335, floorY, 168, 540);
    ctx.fill();
    drawHangingBrassLantern(ctx, 335, 882, 92, 0.86, tSec, 0.4);

    // Side arcade wall extending right to W
    ctx.fillStyle = "#172E4D";
    ctx.fillRect(615, 860, W - 615, floorY - 860);
    ctx.fillStyle = "#0A1528";
    drawPointedArchCutout(ctx, 760, floorY, 85, 380);
    ctx.fill();
    drawPointedArchCutout(ctx, 965, floorY, 85, 380);
    ctx.fill();

    // Glazed courtyard marble floor with geometric turquoise star band
    ctx.fillStyle = "#0D1B2E";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(45, 212, 191, 0.28)";
    ctx.lineWidth = 3;
    for (let k = 0; k < 6; k++) {
      drawNPointStarPath(ctx, 110 + k * 180, floorY + 135, 8, 46, 22, tSec * 0.08);
      ctx.stroke();
    }

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 540,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#040A18", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_rhodope_stone_fountain_pine_dawn") {
    // Traditional dressed-stone Rhodope mountain roadside cheshma with flowing spring spout & misty pine ridges
    fillSky(ctx, [
      [0, "#08121E"],
      [0.32, "#1C354A"],
      [0.58, "#4A7276"],
      [0.78, "#EAB676"],
      [1, "#18241E"],
    ]);
    ctx.save();
    const floorY = 1448;

    // Warm mountain sunrise glow behind distant Rhodope pine ridges
    const sunG = ctx.createRadialGradient(740, 880, 20, 740, 880, 440 * pulse);
    sunG.addColorStop(0, "rgba(255, 232, 168, 0.74)");
    sunG.addColorStop(0.5, "rgba(238, 172, 98, 0.28)");
    sunG.addColorStop(1, "rgba(238, 172, 98, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 450, W, 720);

    // Layered misty pine-clad mountain ridges
    const ridges = [
      { y: 960, col: "#233D47", amp: 95 },
      { y: 1120, col: "#193033", amp: 70 },
    ];
    for (let r = 0; r < ridges.length; r++) {
      const rg = ridges[r];
      ctx.fillStyle = rg.col;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      for (let x = 0; x <= W; x += 90) {
        const py = rg.y - Math.sin(x * 0.006 + r * 1.9) * rg.amp - (x % 180 === 0 ? 32 : 0);
        ctx.lineTo(x, py);
      }
      ctx.lineTo(W, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Tall evergreen Rhodope pine silhouettes grounded on left & right slopes
    for (const [px, sc] of [[115, 1.05], [235, 0.85], [955, 1.1]] as const) {
      const sway = Math.sin(tSec * 1.4 + px * 0.02) * 7;
      ctx.fillStyle = "#2A1D15";
      ctx.fillRect(px - 12 * sc, floorY - 140 * sc, 24 * sc, 140 * sc);
      ctx.fillStyle = "#102822";
      for (let tier = 0; tier < 4; tier++) {
        const ty = floorY - (110 + tier * 95) * sc;
        const hw = (115 - tier * 20) * sc;
        ctx.beginPath();
        ctx.moveTo(px + sway * (tier + 1) * 0.25, ty - 135 * sc);
        ctx.lineTo(px + hw + sway * 0.3, ty);
        ctx.lineTo(px - hw + sway * 0.3, ty);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Grounded dressed-stone mountain Cheshma (fountain) on right with pitched slate cap & trough
    const cx = 775;
    ctx.fillStyle = "#4A5562";
    ctx.fillRect(cx - 145, floorY - 380, 290, 380);
    ctx.strokeStyle = "#28313B";
    ctx.lineWidth = 4;
    for (let row = 0; row < 6; row++) {
      const ry = floorY - 370 + row * 60;
      ctx.strokeRect(cx - 140, ry, 140, 58);
      ctx.strokeRect(cx, ry, 140, 58);
    }
    // Pitched stone roof cornice
    ctx.fillStyle = "#333D48";
    ctx.beginPath();
    ctx.moveTo(cx - 170, floorY - 380);
    ctx.lineTo(cx, floorY - 448);
    ctx.lineTo(cx + 170, floorY - 380);
    ctx.closePath();
    ctx.fill();
    // Recessed pointed stone niche + brass water spout + stone basin trough flush on floorY
    ctx.fillStyle = "#2C3540";
    drawPointedArchCutout(ctx, cx, floorY - 110, 82, 215);
    ctx.fill();
    ctx.fillStyle = "#D4A34A";
    ctx.fillRect(cx - 18, floorY - 215, 36, 14);

    // Crystal mountain water stream pouring into brimming stone trough
    const streamW = 11 + Math.sin(tSec * 9) * 2;
    ctx.fillStyle = "rgba(186, 244, 255, 0.86)";
    ctx.fillRect(cx - streamW * 0.5, floorY - 203, streamW, 105);

    ctx.fillStyle = "#5B6775";
    ctx.fillRect(cx - 160, floorY - 110, 320, 110);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(cx - 144, floorY - 98, 288, 22);
    // Shimmering water ripples in stone trough
    ctx.strokeStyle = "rgba(224, 247, 255, 0.78)";
    ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      const u = (((tSec * 42 + k * 36) / 110) % 1 + 1) % 1;
      const rx = 24 + u * 110;
      const ra = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.65;
      if (ra < 0.005) continue;
      ctx.strokeStyle = `rgba(186, 238, 252, ${ra.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, floorY - 87, rx, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Cobblestone mountain trail floor
    ctx.fillStyle = "#1D2426";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 385,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
      minX: 180,
      maxX: 540,
    });

    drawTopCaptionProtectionVeil(ctx, "#08121E", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_medina_palm_well_stone_enclosure") {
    // Serene date-palm orchard & warm mudbrick/stone enclosure at golden sunset with glowing irrigation rill
    fillSky(ctx, [
      [0, "#0A0D1D"],
      [0.34, "#2B2244"],
      [0.62, "#9A523B"],
      [0.82, "#F2B35E"],
      [1, "#221813"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Grounded date palms rising behind warm limestone orchard wall
    for (const [px, hScale, dir] of [[190, 1.04, -1], [540, 0.92, 1], [880, 1.08, -1]] as const) {
      const sway = Math.sin(tSec * 1.6 + px * 0.01) * 14;
      const topX = px + dir * 24 + sway;
      const topY = floorY - 720 * hScale;
      ctx.strokeStyle = "#3B261A";
      ctx.lineWidth = 28 * hScale;
      ctx.beginPath();
      ctx.moveTo(px, floorY - 220);
      ctx.quadraticCurveTo(px + dir * 12, floorY - 470 * hScale, topX, topY);
      ctx.stroke();

      // Golden-amber date clusters hanging beneath palm crown
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.arc(topX - 18, topY + 28, 15, 0, Math.PI * 2);
      ctx.arc(topX + 18, topY + 28, 15, 0, Math.PI * 2);
      ctx.fill();

      // Arching palm fronds
      ctx.strokeStyle = "#1E4631";
      ctx.lineWidth = 11 * hScale;
      for (let f = -3; f <= 3; f++) {
        if (f === 0) continue;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(
          topX + f * 48,
          topY - 42 + Math.abs(f) * 8,
          topX + f * 82 + sway * 0.5,
          topY + 38 + Math.abs(f) * 18,
        );
        ctx.stroke();
      }
    }

    // Warm dressed-limestone orchard enclosure wall with crenellated coping
    ctx.fillStyle = "#4B3627";
    ctx.fillRect(0, floorY - 310, W, 310);
    ctx.fillStyle = "#634835";
    ctx.fillRect(0, floorY - 324, W, 18);

    // Grounded cedar pergola posts & beam anchoring warm lantern on left
    ctx.fillStyle = "#2E1D13";
    ctx.fillRect(58, 540, 30, floorY - 540);
    ctx.fillRect(0, 540, 320, 26);
    drawHangingBrassLantern(ctx, 225, 566, 118, 0.9, tSec, 0.9);

    // Earth & limestone courtyard floor with glowing turquoise stone irrigation channel
    ctx.fillStyle = "#261B14";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#524135";
    ctx.fillRect(0, floorY + 86, W, 56);
    const rillG = ctx.createLinearGradient(0, floorY + 96, W, floorY + 132);
    rillG.addColorStop(0, "#0D9488");
    rillG.addColorStop(0.5, "#2DD4BF");
    rillG.addColorStop(1, "#0D9488");
    ctx.fillStyle = rillG;
    ctx.fillRect(0, floorY + 96, W, 36);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 470,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#0A0D1D", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_fez_zellij_courtyard_cedar_eaves") {
    // Moroccan Fez courtyard with emerald-and-cream zellij geometric dado, carved dark-cedar eaves & marble fountain
    fillSky(ctx, [
      [0, "#051018"],
      [0.4, "#0F2F38"],
      [0.75, "#1E5B53"],
      [1, "#0D1A18"],
    ]);
    ctx.save();
    const floorY = 1436;

    // Carved dark-cedar overhanging courtyard eaves & corbel brackets grounded by twin cedar columns
    ctx.fillStyle = "#2A1A12";
    ctx.fillRect(0, 560, W, 76);
    ctx.fillStyle = "#3E271B";
    for (let b = 0; b < 9; b++) {
      ctx.fillRect(36 + b * 122, 636, 48, 34);
    }

    // Upper lime-plaster arcade wall & horseshoe arches
    ctx.fillStyle = "#D8CFC0";
    ctx.fillRect(0, 670, W, 430);
    for (let a = 0; a < 3; a++) {
      const ax = 180 + a * 360;
      ctx.fillStyle = "#122424";
      drawPointedArchCutout(ctx, ax, floorY, 118, 635);
      ctx.fill();
      const nicheG = ctx.createRadialGradient(ax, 1120, 12, ax, 1120, 220);
      nicheG.addColorStop(0, "rgba(255, 218, 136, 0.44)");
      nicheG.addColorStop(1, "rgba(255, 218, 136, 0)");
      ctx.fillStyle = nicheG;
      drawPointedArchCutout(ctx, ax, floorY, 112, 620);
      ctx.fill();
    }

    // Emerald, cobalt & gold Zellij geometric tile dado along lower wall piers
    for (const px of [0, 300, 660, 960]) {
      const pw = px === 0 || px === 960 ? 120 : 120;
      const startX = px === 300 ? 298 : px === 660 ? 658 : px;
      ctx.fillStyle = "#0F5247";
      ctx.fillRect(startX, 1100, pw, floorY - 1100);
      ctx.strokeStyle = "#F3C969";
      ctx.lineWidth = 2.6;
      for (let ty = 1155; ty < floorY - 30; ty += 92) {
        drawNPointStarPath(ctx, startX + pw * 0.5, ty, 8, 32, 15, 0);
        ctx.stroke();
      }
    }

    // Anchored brass lantern suspended from central arch soffit
    drawHangingBrassLantern(ctx, 540, 805, 95, 0.85, tSec, 1.2);

    // Polished zellij courtyard floor
    ctx.fillStyle = "#0B2220";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#051018", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ottoman_library_domed_reading_hall") {
    // Classical domed Ottoman manuscript library with clerestory sunbeams & grounded walnut bookcases
    fillSky(ctx, [
      [0, "#090B12"],
      [0.45, "#1E1916"],
      [1, "#14100E"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Arched stone dome pendentives & 3 glowing clerestory windows
    ctx.fillStyle = "#2A211B";
    ctx.fillRect(0, 520, W, floorY - 520);
    for (let w = 0; w < 3; w++) {
      const wx = 220 + w * 320;
      ctx.fillStyle = "#FCE7B2";
      drawPointedArchCutout(ctx, wx, 770, 62, 175);
      ctx.fill();

      // Diagonal volumetric dust-mote sunbeams descending from clerestory windows
      const beamG = ctx.createLinearGradient(wx, 700, wx + 130, floorY);
      beamG.addColorStop(0, "rgba(255, 232, 166, 0.30)");
      beamG.addColorStop(1, "rgba(255, 232, 166, 0)");
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(wx - 58, 770);
      ctx.lineTo(wx + 58, 770);
      ctx.lineTo(wx + 220, floorY);
      ctx.lineTo(wx + 35, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded carved walnut bookcases lined with leather-bound classical volumes
    const bookColors = ["#7C2D12", "#1E3A5F", "#14532D", "#78350F", "#4C1D95"];
    for (const bx of [70, 625]) {
      const bw = 385;
      ctx.fillStyle = "#3B2314";
      ctx.fillRect(bx, 845, bw, floorY - 845);
      ctx.strokeStyle = "#B48446";
      ctx.lineWidth = 5;
      ctx.strokeRect(bx, 845, bw, floorY - 845);
      for (let sh = 0; sh < 4; sh++) {
        const sy = 965 + sh * 118;
        ctx.fillStyle = "#52321D";
        ctx.fillRect(bx + 8, sy, bw - 16, 14);
        for (let bk = 0; bk < 11; bk++) {
          const kx = bx + 20 + bk * 31;
          const kh = 76 + ((bk + sh) % 3) * 10;
          ctx.fillStyle = bookColors[(bk + sh * 2) % bookColors.length];
          ctx.fillRect(kx, sy - kh, 25, kh);
          ctx.fillStyle = "#EAB308";
          ctx.fillRect(kx + 4, sy - kh + 14, 17, 4);
        }
      }
    }

    // Overhead timber tie-beam & anchored brass sanctuary lantern
    ctx.fillStyle = "#24150E";
    ctx.fillRect(0, 520, W, 30);
    drawHangingBrassLantern(ctx, 505, 550, 145, 0.92, tSec, 0.5);

    // Rich crimson-and-navy geometric woven library carpet floor
    ctx.fillStyle = "#231512";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#5B1E23";
    ctx.fillRect(80, floorY + 28, W - 160, 180);
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 4;
    ctx.strokeRect(96, floorY + 42, W - 192, 152);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 465,
      floorY,
      scale: 1.03,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#090B12", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_coastal_sea_wall_storm_breakwater") {
    // Grounded granite harbor breakwater parapet standing unshaken above rolling indigo sea swells & silver dawn break
    fillSky(ctx, [
      [0, "#050A14"],
      [0.36, "#16263B"],
      [0.62, "#35536E"],
      [0.76, "#E2C285"],
      [1, "#0B1928"],
    ]);
    ctx.save();
    const floorY = 1435;

    // Distant stone harbor beacon tower on rocky headland with sweeping golden beam
    const bx = 855;
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(680, 1080);
    ctx.quadraticCurveTo(840, 1015, W, 1065);
    ctx.lineTo(W, 1140);
    ctx.lineTo(680, 1140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(bx - 30, 1035);
    ctx.lineTo(bx - 20, 835);
    ctx.lineTo(bx + 20, 835);
    ctx.lineTo(bx + 30, 1035);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(bx, 825, 16 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const sweep = Math.sin(tSec * 1.1) * 0.16;
    ctx.save();
    ctx.translate(bx, 825);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(-520, 0, 0, 0);
    beam.addColorStop(0, "rgba(254, 240, 138, 0)");
    beam.addColorStop(1, "rgba(254, 240, 138, 0.36)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-540, -95);
    ctx.lineTo(-540, 85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rolling indigo-teal sea swells & sea-spray mist rising behind the stone seawall
    for (let w = 0; w < 3; w++) {
      const wy = 1090 + w * 68;
      ctx.fillStyle = w === 0 ? "#0F2942" : w === 1 ? "#153E5C" : "#1D5675";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 60) {
        const y = wy + Math.sin(x * 0.015 + tSec * (2.2 + w * 0.4) + w) * (18 + w * 6);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Heavy dressed-granite breakwater parapet wall & broad stone promenade deck
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY - 128, W, 128);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY - 142, W, 18);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 3;
    for (let x = 0; x < W; x += 84) {
      ctx.strokeRect(x, floorY - 124, 84, 62);
      ctx.strokeRect(x + 42, floorY - 62, 84, 62);
    }

    ctx.fillStyle = "#1E2633";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "travel_tunic",
    });

    drawTopCaptionProtectionVeil(ctx, "#050A14", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_wadi_acacia_starlight_camp") {
    // Quiet sandstone wadi canyon under crisp starlight with grounded acacia tree & warm stone hearth ring
    fillSky(ctx, [
      [0, "#030712"],
      [0.38, "#0F1B38"],
      [0.72, "#23294D"],
      [1, "#18131A"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Dense desert starfield & diagonal Milky Way glow band
    for (let i = 0; i < 48; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 90 + seeded01(seed, i * 2 + 1) * 760;
      const tw = 0.3 + 0.7 * Math.sin(tSec * 2.2 + i);
      ctx.fillStyle = `rgba(255, 248, 225, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered sandstone wadi canyon cliffs framing left & right
    ctx.fillStyle = "#2A1F2D";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, 790);
    ctx.lineTo(240, 860);
    ctx.lineTo(350, 1120);
    ctx.lineTo(480, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#231A26";
    ctx.beginPath();
    ctx.moveTo(W, floorY);
    ctx.lineTo(W, 830);
    ctx.lineTo(820, 920);
    ctx.lineTo(680, 1180);
    ctx.lineTo(560, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded flat-topped desert acacia silhouette on right bank
    const tx = 835;
    const sway = Math.sin(tSec * 1.3) * 8;
    ctx.strokeStyle = "#171118";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(tx, floorY);
    ctx.quadraticCurveTo(tx - 18, floorY - 160, tx - 35 + sway * 0.4, floorY - 310);
    ctx.moveTo(tx - 16, floorY - 175);
    ctx.lineTo(tx + 85 + sway * 0.5, floorY - 275);
    ctx.stroke();

    ctx.fillStyle = "#142628";
    ctx.beginPath();
    ctx.ellipse(tx - 45 + sway, floorY - 325, 145, 34, -0.05, 0, Math.PI * 2);
    ctx.ellipse(tx + 85 + sway, floorY - 285, 115, 28, 0.06, 0, Math.PI * 2);
    ctx.fill();

    // Sandy wadi floor
    ctx.fillStyle = "#1D161E";
    ctx.fillRect(0, floorY, W, H - floorY);

    // Grounded river-stone hearth ring with warm glowing embers on right-center (clear of hero!)
    const hx = 705;
    const hy = floorY + 18;
    const fireBreath = 0.92 + Math.sin(tSec * 4.2) * 0.14 + Math.cos(tSec * 6.7) * 0.06;
    const fireGlow = ctx.createRadialGradient(hx, hy - 22, 8, hx, hy - 22, 245 * pulse * fireBreath);
    fireGlow.addColorStop(0, `rgba(255, 194, 108, ${(0.62 * fireBreath).toFixed(3)})`);
    fireGlow.addColorStop(0.55, `rgba(234, 118, 42, ${(0.24 * fireBreath).toFixed(3)})`);
    fireGlow.addColorStop(1, "rgba(255, 184, 92, 0)");
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(hx, hy - 22, 245 * pulse * fireBreath, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(hx - 26, hy - 6);
    ctx.quadraticCurveTo(hx - 8, hy - 64 - Math.sin(tSec * 7) * 10, hx, hy - 74);
    ctx.quadraticCurveTo(hx + 12, hy - 58 + Math.cos(tSec * 6) * 8, hx + 26, hy - 6);
    ctx.closePath();
    ctx.fill();

    // Rising warm hearth embers with smooth sine-envelope fade (0% wrap snap!)
    for (let e = 0; e < 14; e++) {
      const eu = ((tSec * (0.34 + (e % 4) * 0.07) + e / 14) % 1 + 1) % 1;
      const ex = hx + Math.sin(tSec * 2.4 + e * 1.7) * (18 + eu * 42) + (e % 3 - 1) * 12;
      const ey = hy - 35 - eu * 320;
      const ea = Math.sin(eu * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(255, 220, 130, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2 + (1 - eu) * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#4B5563";
    for (let s = -3; s <= 3; s++) {
      ctx.beginPath();
      ctx.ellipse(hx + s * 16, hy, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY,
      scale: 1.03,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
      minX: 180,
      maxX: 540,
    });

    drawTopCaptionProtectionVeil(ctx, "#030712", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_terraced_lavender_hillside_stone_path") {
    // Dawn mountain terraces of swaying violet-indigo lavender rows & dry-stone retaining walls
    fillSky(ctx, [
      [0, "#090B1E"],
      [0.34, "#2A2450"],
      [0.64, "#8E5A7E"],
      [0.82, "#F6C28B"],
      [1, "#1D192B"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Morning sun halo cresting the distant lavender ridge
    const sunG = ctx.createRadialGradient(540, 880, 18, 540, 880, 420 * pulse);
    sunG.addColorStop(0, "rgba(255, 238, 184, 0.76)");
    sunG.addColorStop(0.55, "rgba(236, 166, 128, 0.28)");
    sunG.addColorStop(1, "rgba(236, 166, 128, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 460, W, 680);

    // Three stepped dry-stone hillside terraces with swaying fragrant lavender bushes
    for (let t = 0; t < 3; t++) {
      const ty = 1040 + t * 130;
      ctx.fillStyle = t === 0 ? "#31294A" : t === 1 ? "#27203D" : "#1E1830";
      ctx.fillRect(0, ty, W, 135);
      // Dry-stone retaining wall band
      ctx.fillStyle = "#575366";
      ctx.fillRect(0, ty + 84, W, 46);
      ctx.strokeStyle = "#2E2A3B";
      ctx.lineWidth = 3;
      for (let x = 0; x < W; x += 68) {
        ctx.strokeRect(x + (t % 2) * 24, ty + 86, 68, 42);
      }

      // Row of swaying violet lavender mounds planted along terrace top
      for (let b = 0; b < 9; b++) {
        const bx = 65 + b * 120 + (t % 2) * 35;
        const sway = Math.sin(tSec * 2.1 + b * 0.7 + t) * 7;
        ctx.fillStyle = "#2D4F3E";
        ctx.beginPath();
        ctx.arc(bx, ty + 84, 42, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = t === 0 ? "#9370DB" : "#7C5CE0";
        for (let sp = -3; sp <= 3; sp++) {
          ctx.beginPath();
          ctx.ellipse(bx + sp * 10 + sway, ty + 36 + Math.abs(sp) * 4, 5, 16, sway * 0.02, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Dressed-limestone garden walkway floor
    ctx.fillStyle = "#231E30";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 470,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#090B1E", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_limestone_aqueduct_olive_valley") {
    // Monumental two-tier dressed-limestone aqueduct arches spanning a sunlit olive valley
    fillSky(ctx, [
      [0, "#07101D"],
      [0.36, "#1E3A54"],
      [0.68, "#7D938A"],
      [0.85, "#F3C98B"],
      [1, "#1D241C"],
    ]);
    ctx.save();
    const floorY = 1444;

    // Soft golden valley mist & monumental 2-tier stone aqueduct spanning across mid-ground
    ctx.fillStyle = "#5B5349";
    ctx.fillRect(0, 720, W, 430);
    ctx.fillStyle = "#756A5D";
    ctx.fillRect(0, 712, W, 20);
    ctx.fillRect(0, 910, W, 18);

    // Upper tier smaller arches (6 bays)
    for (let u = 0; u < 6; u++) {
      const ux = 90 + u * 180;
      ctx.fillStyle = "#3E5869";
      drawPointedArchCutout(ctx, ux, 910, 52, 155);
      ctx.fill();
    }
    // Lower tier tall piers & open valley sky/hills seen through arches
    ctx.fillStyle = "#2A3A35";
    ctx.fillRect(0, 928, W, floorY - 928);
    ctx.fillStyle = "#63594E";
    for (let p = 0; p < 4; p++) {
      const px = p * 310;
      ctx.fillRect(px, 928, 96, floorY - 928);
    }
    for (let a = 0; a < 3; a++) {
      const ax = 203 + a * 310;
      ctx.fillStyle = "#8FA89B";
      ctx.beginPath();
      ctx.arc(ax, 1085, 107, Math.PI, 0);
      ctx.lineTo(ax + 107, floorY);
      ctx.lineTo(ax - 107, floorY);
      ctx.closePath();
      ctx.fill();
      // Rolling olive valley hill inside arch opening
      ctx.fillStyle = "#2E4739";
      ctx.beginPath();
      ctx.moveTo(ax - 108, floorY);
      ctx.quadraticCurveTo(ax, 1240, ax + 108, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded silver-green olive tree on right bank
    const ox = 885;
    const sway = Math.sin(tSec * 1.7) * 9;
    ctx.fillStyle = "#3B281B";
    ctx.fillRect(ox - 16, floorY - 190, 32, 190);
    ctx.fillStyle = "#3F6A4E";
    ctx.beginPath();
    ctx.arc(ox - 42 + sway, floorY - 225, 74, 0, Math.PI * 2);
    ctx.moveTo(ox + 38 + sway + 78, floorY - 235);
    ctx.arc(ox + 38 + sway, floorY - 235, 78, 0, Math.PI * 2);
    ctx.moveTo(ox + sway * 1.1 + 82, floorY - 285);
    ctx.arc(ox + sway * 1.1, floorY - 285, 82, 0, Math.PI * 2);
    ctx.fill();

    // Stone valley causeway floor
    ctx.fillStyle = "#21261F";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
    });

    drawTopCaptionProtectionVeil(ctx, "#07101D", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_covered_wooden_bridge_autumn_river") {
    // Traditional covered cedar-timber bridge gallery overlooking a calm amber autumn river
    fillSky(ctx, [
      [0, "#0A0C16"],
      [0.36, "#2B2129"],
      [0.68, "#A45A32"],
      [1, "#211510"],
    ]);
    ctx.save();
    const floorY = 1438;

    // Distant golden-amber autumn forest & shimmering river visible through bridge timber colonnade
    ctx.fillStyle = "#7C3F1D";
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.quadraticCurveTo(320, 960, 650, 1045);
    ctx.quadraticCurveTo(880, 985, W, 1055);
    ctx.lineTo(W, 1180);
    ctx.lineTo(0, 1180);
    ctx.closePath();
    ctx.fill();

    const riverG = ctx.createLinearGradient(0, 1140, 0, floorY);
    riverG.addColorStop(0, "#D97706");
    riverG.addColorStop(0.5, "#92400E");
    riverG.addColorStop(1, "#3B1D0F");
    ctx.fillStyle = riverG;
    ctx.fillRect(0, 1140, W, floorY - 1140);

    // Shimmering water highlights on river
    ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
    for (let r = 0; r < 7; r++) {
      const rx = 120 + r * 135 + Math.sin(tSec * 2.0 + r) * 18;
      ctx.fillRect(rx, 1185 + (r % 3) * 42, 74, 6);
    }

    // Covered cedar bridge heavy roof beam, diagonal knee braces, vertical posts & waist balustrade
    ctx.fillStyle = "#2A1810";
    ctx.fillRect(0, 530, W, 68);
    for (let p = 0; p < 4; p++) {
      const px = 70 + p * 310;
      ctx.fillStyle = "#3B2316";
      ctx.fillRect(px - 18, 598, 36, floorY - 598);
      ctx.strokeStyle = "#4E2F1E";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(px, 690);
      ctx.lineTo(px + 75, 598);
      ctx.moveTo(px, 690);
      ctx.lineTo(px - 75, 598);
      ctx.stroke();
    }

    // Timber handrail balustrade
    ctx.fillStyle = "#382115";
    ctx.fillRect(0, floorY - 165, W, 22);
    ctx.fillRect(0, floorY - 42, W, 42);
    for (let b = 0; b < 18; b++) {
      ctx.fillRect(24 + b * 60, floorY - 143, 14, 101);
    }

    // Anchored brass lantern hanging from central bridge crossbeam
    drawHangingBrassLantern(ctx, 535, 598, 112, 0.88, tSec, 0.3);

    // Wide oak plank bridge deck floor
    ctx.fillStyle = "#22140D";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 455,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#0A0C16", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_misty_bamboo_stone_lantern_walkway") {
    // Tranquil emerald bamboo stalks swaying in silver morning mist with grounded carved stone garden lantern
    fillSky(ctx, [
      [0, "#051212"],
      [0.38, "#113330"],
      [0.72, "#285E54"],
      [1, "#0B1D1A"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Soft drifting morning mist ribbons
    const mistX = W * 0.5 + Math.sin(tSec * 0.8) * 110;
    const mistG = ctx.createRadialGradient(mistX, 1060, 40, mistX, 1060, 520 * pulse);
    mistG.addColorStop(0, "rgba(209, 250, 229, 0.28)");
    mistG.addColorStop(1, "rgba(209, 250, 229, 0)");
    ctx.fillStyle = mistG;
    ctx.fillRect(0, 540, W, 860);

    // Grounded segmented emerald bamboo stalks on left & right margins leaving clean center stage
    const stalks = [65, 130, 205, 275, 805, 880, 950, 1015];
    for (let i = 0; i < stalks.length; i++) {
      const bx = stalks[i];
      const sway = Math.sin(tSec * 1.5 + i * 0.8) * 14;
      ctx.strokeStyle = i % 2 === 0 ? "#1D5B4C" : "#2A7B66";
      ctx.lineWidth = i % 2 === 0 ? 20 : 15;
      ctx.beginPath();
      ctx.moveTo(bx, floorY);
      ctx.quadraticCurveTo(bx + sway * 0.5, 980, bx + sway, 480);
      ctx.stroke();

      // Crisp bamboo node rings
      ctx.strokeStyle = "#A7F3D0";
      ctx.lineWidth = 3;
      for (let ny = floorY - 130; ny > 540; ny -= 145) {
        const u = (floorY - ny) / (floorY - 480);
        const nx = bx + sway * u * u;
        ctx.beginPath();
        ctx.moveTo(nx - 11, ny);
        ctx.lineTo(nx + 11, ny);
        ctx.stroke();
      }
    }

    // Grounded carved granite pedestal garden lantern on right
    const lx = 735;
    ctx.fillStyle = "#475569";
    ctx.fillRect(lx - 52, floorY - 32, 104, 32);
    ctx.fillRect(lx - 22, floorY - 185, 44, 153);
    ctx.fillRect(lx - 48, floorY - 205, 96, 22);
    ctx.fillStyle = "#334155";
    ctx.fillRect(lx - 38, floorY - 285, 76, 80);
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(lx - 22, floorY - 270, 44, 52);
    // Warm glow around pedestal lantern chamber
    const lg = ctx.createRadialGradient(lx, floorY - 244, 6, lx, floorY - 244, 155 * pulse);
    lg.addColorStop(0, "rgba(254, 240, 138, 0.58)");
    lg.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, floorY - 244, 155 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // Pitched granite lantern cap
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(lx - 62, floorY - 285);
    ctx.lineTo(lx, floorY - 335);
    ctx.lineTo(lx + 62, floorY - 285);
    ctx.closePath();
    ctx.fill();

    // Wet dark-slate walkway floor
    ctx.fillStyle = "#0B1917";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#051212", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_high_altitude_observatory_stone_terrace") {
    // High-altitude dressed-stone stargazing terrace above a moonlit cloud sea with meridian sighting arch
    fillSky(ctx, [
      [0, "#030613"],
      [0.36, "#0B1838"],
      [0.68, "#1E3363"],
      [1, "#0D1528"],
    ]);
    ctx.save();
    const floorY = 1438;

    // Brilliant high-altitude stars
    for (let i = 0; i < 46; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 80 + seeded01(seed, i * 2 + 1) * 780;
      const tw = 0.35 + 0.65 * Math.sin(tSec * 2.3 + i * 1.1);
      ctx.fillStyle = `rgba(240, 249, 255, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (i % 2) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moonlit sea of billowy clouds gliding smoothly below the mountain terrace parapet
    for (let c = 0; c < 6; c++) {
      const cx = 95 + c * 185 + Math.sin(tSec * 0.85 + c * 1.1) * 38;
      const cy = 1235 + (c % 2) * 30 + Math.cos(tSec * 0.6 + c) * 10;
      const ca = (c % 2 === 0 ? 0.30 : 0.24) + 0.06 * Math.sin(tSec * 1.4 + c);
      ctx.fillStyle = c % 2 === 0 ? `rgba(148, 163, 184, ${ca.toFixed(3)})` : `rgba(226, 232, 240, ${ca.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 142, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded carved limestone meridian sighting arch & graduated brass degree arc on right
    const ax = 770;
    const archGlow = ctx.createRadialGradient(ax, floorY - 170, 12, ax, floorY - 170, 210 * pulse);
    archGlow.addColorStop(0, `rgba(243, 201, 105, ${(0.22 + 0.1 * Math.sin(tSec * 2.0)).toFixed(3)})`);
    archGlow.addColorStop(1, "rgba(243, 201, 105, 0)");
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(ax, floorY - 170, 210 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.arc(ax, floorY - 120, 185, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#334155";
    ctx.fillRect(ax - 203, floorY - 125, 36, 125);
    ctx.fillRect(ax + 167, floorY - 125, 36, 125);
    ctx.strokeStyle = "#F3C969";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ax, floorY - 120, 156, Math.PI * 1.05, -Math.PI * 0.05);
    ctx.stroke();

    // Low stone terrace balustrade & paved limestone floor
    ctx.fillStyle = "#283548";
    ctx.fillRect(0, floorY - 76, W, 76);
    ctx.fillStyle = "#3B4C63";
    ctx.fillRect(0, floorY - 88, W, 14);
    ctx.fillStyle = "#131C2E";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack6Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 405,
      floorY,
      scale: 1.04,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#030613", 0.76);
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_pearl_forming_inside_deep_shell") {
    // Deep-sea mineral shell resting on sunlit ocean-floor sandbed opening slowly to reveal a luminous pearl of Sabr (0 fish!)
    fillSky(ctx, [
      [0, "#020A14"],
      [0.42, "#08293E"],
      [0.78, "#0F4C5C"],
      [1, "#162A32"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const baseY = 1385;
    const open01 = Math.min(1, 0.25 + progress01 * 0.75);

    // Filtered underwater golden-turquoise caustic shafts from surface
    for (let b = -2; b <= 2; b++) {
      const bx = cx + b * 175 + Math.sin(tSec * 1.1 + b) * 28;
      const g = ctx.createLinearGradient(bx, 420, bx, baseY);
      g.addColorStop(0, "rgba(153, 246, 228, 0.22)");
      g.addColorStop(1, "rgba(153, 246, 228, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx - 42, 420);
      ctx.lineTo(bx + 42, 420);
      ctx.lineTo(bx + 115, baseY);
      ctx.lineTo(bx - 115, baseY);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded ocean-floor sandbed
    ctx.fillStyle = "#1D353B";
    ctx.beginPath();
    ctx.moveTo(0, baseY - 25);
    ctx.quadraticCurveTo(cx, baseY - 75, W, baseY - 20);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Lower fluted mineral shell valve seated in sandbed
    ctx.fillStyle = "#334E58";
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12, 270, 74, 0, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Radiant golden-ivory pearl aura & sphere inside shell
    const pearlY = baseY - 68;
    const auraR = (140 + open01 * 150) * pulse;
    const pg = ctx.createRadialGradient(cx, pearlY, 10, cx, pearlY, auraR);
    pg.addColorStop(0, "rgba(255, 251, 235, 0.95)");
    pg.addColorStop(0.4, "rgba(253, 224, 138, 0.45)");
    pg.addColorStop(1, "rgba(253, 224, 138, 0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(cx, pearlY, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.arc(cx, pearlY, 64 * (0.85 + open01 * 0.15), 0, Math.PI * 2);
    ctx.fill();

    // Upper fluted mineral shell valve hinging open smoothly from left hinge
    ctx.save();
    ctx.translate(cx - 255, baseY - 18);
    ctx.rotate(-0.22 - open01 * 0.56);
    ctx.fillStyle = "#476873";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(260, -175, 515, -10);
    ctx.quadraticCurveTo(260, -34, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawTopCaptionProtectionVeil(ctx, "#020A14", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cracked_ceramic_mended_with_liquid_gold") {
    // Broken cobalt ceramic vessel pieces uniting smoothly with radiant liquid-gold seams (healing hearts!)
    fillSky(ctx, [
      [0, "#070914"],
      [0.5, "#151D38"],
      [1, "#0B0E1A"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1190;
    const mend = Math.min(1, 0.15 + progress01 * 0.85);
    const gap = (1 - mend) * 58;

    // Grounded carved walnut pedestal stand
    ctx.fillStyle = "#2E1C14";
    ctx.fillRect(cx - 170, cy + 165, 340, 38);
    ctx.fillRect(cx - 220, cy + 203, 440, H - (cy + 203));

    // Warm golden healing aura intensifying as vessel unites
    const hg = ctx.createRadialGradient(cx, cy, 18, cx, cy, (220 + mend * 180) * pulse);
    hg.addColorStop(0, `rgba(255, 224, 130, ${(0.28 + mend * 0.52).toFixed(3)})`);
    hg.addColorStop(1, "rgba(255, 224, 130, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx, cy, (220 + mend * 180) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Left & right cobalt ceramic vessel halves gliding together
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(side * gap, -gap * 0.25);
      ctx.fillStyle = "#1E3A8A";
      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (side === -1) {
        ctx.moveTo(cx - 275, cy - 110);
        ctx.lineTo(cx - 12, cy - 110);
        ctx.lineTo(cx - 34, cy - 22);
        ctx.lineTo(cx + 14, cy + 56);
        ctx.lineTo(cx - 8, cy + 165);
        ctx.quadraticCurveTo(cx - 245, cy + 155, cx - 275, cy - 110);
      } else {
        ctx.moveTo(cx + 275, cy - 110);
        ctx.lineTo(cx - 12, cy - 110);
        ctx.lineTo(cx - 34, cy - 22);
        ctx.lineTo(cx + 14, cy + 56);
        ctx.lineTo(cx - 8, cy + 165);
        ctx.quadraticCurveTo(cx + 245, cy + 155, cx + 275, cy - 110);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Luminous liquid-gold seam sealing the fracture line
    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = 6 + mend * 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 110);
    ctx.lineTo(cx - 34, cy - 22);
    ctx.lineTo(cx + 14, cy + 56);
    ctx.lineTo(cx - 8, cy + 165);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#070914", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_anchor_holding_fast_in_tempest_waves") {
    // Forged iron anchor & taut chain locked firmly into solid bedrock beneath tempest swells (steadfast Iman!)
    fillSky(ctx, [
      [0, "#040913"],
      [0.36, "#0E2439"],
      [0.72, "#133B54"],
      [1, "#1C252E"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const rockY = 1430;

    // Piercing golden beam of certainty from above water surface
    const beamG = ctx.createLinearGradient(cx, 440, cx, rockY);
    beamG.addColorStop(0, "rgba(254, 240, 138, 0.38)");
    beamG.addColorStop(1, "rgba(254, 240, 138, 0.05)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(cx - 90, 440);
    ctx.lineTo(cx + 90, 440);
    ctx.lineTo(cx + 260, rockY);
    ctx.lineTo(cx - 260, rockY);
    ctx.closePath();
    ctx.fill();

    // Churning underwater current ribbons sweeping past without budging the anchor
    for (let w = 0; w < 4; w++) {
      const wy = 780 + w * 145;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.24)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 50) {
        const y = wy + Math.sin(x * 0.014 + tSec * 3.2 + w) * 26;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Taut forged-brass chain links descending vertically to anchor ring
    for (let l = 0; l < 11; l++) {
      const ly = 560 + l * 46;
      ctx.strokeStyle = "#EAB308";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(cx, ly, l % 2 === 0 ? 18 : 9, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Solid granite seabed reef bedrock
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(0, rockY + 30);
    ctx.lineTo(280, rockY - 35);
    ctx.lineTo(cx, rockY - 12);
    ctx.lineTo(810, rockY - 48);
    ctx.lineTo(W, rockY + 25);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Heavy forged anchor locked steadfastly into bedrock
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, 1080);
    ctx.lineTo(cx, rockY - 10);
    ctx.moveTo(cx - 110, 1145);
    ctx.lineTo(cx + 110, 1145);
    ctx.moveTo(cx - 185, rockY - 95);
    ctx.quadraticCurveTo(cx, rockY + 38, cx + 185, rockY - 95);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#040913", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_olive_oil_lamp_glass_niche_ayah_verse") {
    // Surah An-Nur (24:35) Mishkat parable: arched stone niche housing a crystal star-like glass mosque lamp on brass chains (0 Aladdin spout!)
    fillSky(ctx, [
      [0, "#050710"],
      [0.5, "#15121E"],
      [1, "#0D0B12"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const baseY = 1520;

    // Monumental dressed-stone wall & recessed pointed Mishkat niche
    ctx.fillStyle = "#1E1B26";
    ctx.fillRect(0, 440, W, H - 440);
    ctx.fillStyle = "#0F0D15";
    drawPointedArchCutout(ctx, cx, baseY, 310, 920);
    ctx.fill();
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 8;
    drawPointedArchCutout(ctx, cx, baseY, 310, 920);
    ctx.stroke();

    // Layered Light-upon-Light golden concentric radiance inside the stone niche
    const lampY = 1045 + Math.sin(tSec * 1.6) * 6;
    for (let r = 3; r >= 1; r--) {
      const rad = r * 145 * pulse;
      const g = ctx.createRadialGradient(cx, lampY, 10, cx, lampY, rad);
      g.addColorStop(0, "rgba(255, 250, 220, 0.55)");
      g.addColorStop(1, "rgba(245, 184, 72, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, lampY, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Three brass suspension chains anchored to the niche keystone at (cx, 600)
    ctx.strokeStyle = "#E5C16E";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, 600);
    ctx.lineTo(cx - 76, lampY - 36);
    ctx.moveTo(cx, 600);
    ctx.lineTo(cx, lampY - 46);
    ctx.moveTo(cx, 600);
    ctx.lineTo(cx + 76, lampY - 36);
    ctx.stroke();

    // Crystal hemispherical/vase mosque glass vessel (`Zujajah`) + brilliant 12-point pearly star (`Kawkab Durriyy`)
    ctx.fillStyle = "rgba(224, 242, 254, 0.34)";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 82, lampY - 36);
    ctx.quadraticCurveTo(cx - 98, lampY + 78, cx, lampY + 98);
    ctx.quadraticCurveTo(cx + 98, lampY + 78, cx + 82, lampY - 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFBEB";
    drawNPointStarPath(ctx, cx, lampY + 18, 12, 58 * pulse, 24 * pulse, tSec * 0.3);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#050710", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_roots_drinking_hidden_underground_aquifer") {
    // Split-earth parable: dry windswept surface above while deep roots reach a glowing crystal subterranean aquifer
    fillSky(ctx, [
      [0, "#080D1A"],
      [0.36, "#2C3548"],
      [0.54, "#8C6D4F"],
      [1, "#120E0C"],
    ]);
    ctx.save();
    const groundY = 1045;
    const cx = W * 0.5;

    // Grounded olive tree trunk & lush emerald canopy thriving above dry surface
    const sway = Math.sin(tSec * 1.7) * 10;
    ctx.fillStyle = "#4A3222";
    ctx.fillRect(cx - 26, groundY - 220, 52, 224);
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.arc(cx - 75 + sway, groundY - 255, 92, 0, Math.PI * 2);
    ctx.moveTo(cx + 75 + sway + 92, groundY - 255);
    ctx.arc(cx + 75 + sway, groundY - 255, 92, 0, Math.PI * 2);
    ctx.moveTo(cx + sway * 1.1 + 108, groundY - 330);
    ctx.arc(cx + sway * 1.1, groundY - 330, 108, 0, Math.PI * 2);
    ctx.fill();

    // Earth cross-section strata & glowing subterranean turquoise water aquifer at y = 1470..1760
    ctx.fillStyle = "#3B281D";
    ctx.fillRect(0, groundY, W, 390);
    ctx.fillStyle = "#241812";
    ctx.fillRect(0, groundY + 390, W, H - (groundY + 390));

    const aqG = ctx.createLinearGradient(0, 1450, 0, 1740);
    aqG.addColorStop(0, "#2DD4BF");
    aqG.addColorStop(0.5, "#0EA5E9");
    aqG.addColorStop(1, "#0369A1");
    ctx.fillStyle = aqG;
    ctx.beginPath();
    ctx.moveTo(0, 1510);
    ctx.quadraticCurveTo(cx, 1435 + Math.sin(tSec * 2) * 14, W, 1510);
    ctx.lineTo(W, 1735);
    ctx.lineTo(0, 1735);
    ctx.closePath();
    ctx.fill();

    // Deep branching golden-lit roots reaching down from trunk into the hidden aquifer
    const rootSpread = [-220, -115, -30, 45, 130, 230];
    for (let r = 0; r < rootSpread.length; r++) {
      const endX = cx + rootSpread[r];
      ctx.strokeStyle = "#D4A359";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx + (r - 2.5) * 8, groundY + 6);
      ctx.bezierCurveTo(
        cx + rootSpread[r] * 0.4,
        groundY + 160,
        cx + rootSpread[r] * 0.85,
        groundY + 310,
        endX,
        1525,
      );
      ctx.stroke();

      // Rising nourishment pulse travelling up root (C∞ fade = 0% teleport pop)
      const u = 1 - (((tSec * 0.55 + r * 0.17) % 1 + 1) % 1);
      const px = cx + rootSpread[r] * u * 0.9;
      const py = groundY + u * 470;
      const pulseS = Math.sin(u * Math.PI);
      const pulseA = pulseS * pulseS;
      if (pulseA > 0.005) {
        ctx.fillStyle = `rgba(167, 243, 208, ${pulseA.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawTopCaptionProtectionVeil(ctx, "#080D1A", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_storm_lightning_revealing_mountain_citadel") {
    // Parting indigo storm clouds revealing an unshakeable dressed-stone mountain citadel bathed in golden dawn rays
    fillSky(ctx, [
      [0, "#050814"],
      [0.42, "#1A243B"],
      [0.72, "#D49B54"],
      [1, "#111622"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const part = Math.min(1, 0.2 + progress01 * 0.8) * 190;

    // Warm golden sanctuary glow behind mountain peak
    const glow = ctx.createRadialGradient(cx, 980, 24, cx, 980, 470 * pulse);
    glow.addColorStop(0, "rgba(255, 236, 170, 0.88)");
    glow.addColorStop(0.55, "rgba(245, 178, 86, 0.34)");
    glow.addColorStop(1, "rgba(245, 178, 86, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 460, W, 900);

    // Granite mountain peak & unshakeable dressed-stone citadel fortress
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(250, 1140);
    ctx.lineTo(cx, 1040);
    ctx.lineTo(830, 1140);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#475569";
    ctx.fillRect(cx - 170, 905, 340, 165);
    ctx.fillRect(cx - 210, 860, 76, 210);
    ctx.fillRect(cx + 134, 860, 76, 210);
    ctx.fillStyle = "#FEF08A";
    drawPointedArchCutout(ctx, cx, 1045, 42, 96);
    ctx.fill();

    // Parting heavy slate storm cloud banks gliding aside left & right (distinct subpaths -> zero chord artifact!)
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    for (const [cloudX, cloudY, cloudR] of [
      [210 - part, 840, 260],
      [355 - part, 920, 205],
      [W - 210 + part, 840, 260],
      [W - 355 + part, 920, 205],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cloudX, cloudY, cloudR, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#050814", 0.76);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sandstorm_clearing_over_inscribed_waystone") {
    // Swirling desert sand-haze settling to reveal an upright carved geometric milestone pointing toward sunlit road
    fillSky(ctx, [
      [0, "#0B0D18"],
      [0.38, "#3B2D38"],
      [0.72, "#C88A52"],
      [1, "#2A1D15"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const clear01 = Math.min(1, 0.2 + progress01 * 0.8);

    // Desert horizon & straight sunlit road leading to dawn
    ctx.fillStyle = "#4A3322";
    ctx.fillRect(0, 1180, W, H - 1180);
    ctx.fillStyle = "#D4A359";
    ctx.beginPath();
    ctx.moveTo(cx - 36, 1180);
    ctx.lineTo(cx + 36, 1180);
    ctx.lineTo(cx + 320, H);
    ctx.lineTo(cx - 320, H);
    ctx.closePath();
    ctx.fill();

    // Grounded carved sandstone milestone pillar with glowing 8-point compass star engraving
    const stoneX = 365;
    const stoneBaseY = 1450;
    ctx.fillStyle = "#786352";
    ctx.strokeStyle = "#E7CBA0";
    ctx.lineWidth = 4;
    drawPointedArchCutout(ctx, stoneX, stoneBaseY, 86, 420);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF08A";
    drawNPointStarPath(ctx, stoneX, stoneBaseY - 235, 8, 46 * pulse, 20 * pulse, 0);
    ctx.fill();

    // Settling translucent sand-haze ribbons fading smoothly as clarity arrives
    const hazeAlpha = (1 - clear01 * 0.78) * 0.62;
    for (let h = 0; h < 5; h++) {
      const hy = 780 + h * 155 + clear01 * 120;
      const hx = Math.sin(tSec * 2.2 + h) * 90;
      ctx.fillStyle = `rgba(214, 168, 114, ${hazeAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx + hx, hy, 560, 48, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#0B0D18", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_golden_rain_reviving_barren_terraces") {
    // Luminous mercy rain descending onto 4 stepped dry clay terraces, turning them progressively emerald green
    fillSky(ctx, [
      [0, "#060D18"],
      [0.42, "#1A3648"],
      [0.78, "#3B6E6C"],
      [1, "#122620"],
    ]);
    ctx.save();
    const revive = Math.min(1, 0.18 + progress01 * 0.82);

    // Gentle golden-silver rain streaks (smooth sine vertical fade = zero mid-screen pop)
    ctx.lineWidth = 3;
    for (let r = 0; r < 28; r++) {
      const rx = seeded01(seed, r * 3) * W;
      const uy = (((seeded01(seed, r * 3 + 1) * 980 + tSec * 420) / 980) % 1 + 1) % 1;
      const ry = 460 + uy * 980;
      const s = Math.sin(uy * Math.PI);
      const ra = 0.48 * s * s;
      if (ra < 0.005) continue;
      ctx.strokeStyle = `rgba(196, 232, 252, ${ra.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 12, ry + 42);
      ctx.stroke();
    }

    // Four stepped hillside terraces blooming from dry ochre clay into lush emerald grass & sprouts
    for (let t = 0; t < 4; t++) {
      const ty = 1040 + t * 175;
      const localBloom = Math.max(0, Math.min(1, (revive * 1.35) - t * 0.2));
      ctx.fillStyle = "#5C432D";
      ctx.fillRect(0, ty, W, 185);
      ctx.fillStyle = `rgba(22, 163, 74, ${localBloom.toFixed(3)})`;
      ctx.fillRect(0, ty, W, 76);

      // Stone retaining lip
      ctx.fillStyle = "#3E342E";
      ctx.fillRect(0, ty + 76, W, 24);

      if (localBloom > 0.15) {
        ctx.fillStyle = "#86EFAC";
        for (let s = 0; s < 10; s++) {
          const sx = 60 + s * 105 + (t % 2) * 32;
          const sh = 28 * localBloom;
          ctx.beginPath();
          ctx.ellipse(sx, ty - sh * 0.4, 8, sh, -0.2, 0, Math.PI * 2);
          ctx.ellipse(sx + 10, ty - sh * 0.4, 8, sh, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    drawTopCaptionProtectionVeil(ctx, "#060D18", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_twin_lantern_bridges_uniting_chasm") {
    // Two stone arch bridge spans extending across a misty canyon chasm until a golden keystone locks them as one
    fillSky(ctx, [
      [0, "#050916"],
      [0.45, "#1B2848"],
      [0.8, "#C27D48"],
      [1, "#0E1322"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const bridgeY = 1140;
    const unite = Math.min(1, 0.22 + progress01 * 0.78);
    const gap = (1 - unite) * 150;

    // Left & right canyon cliff abutments
    ctx.fillStyle = "#161E31";
    ctx.fillRect(0, bridgeY - 20, 210, H - bridgeY + 20);
    ctx.fillRect(W - 210, bridgeY - 20, 210, H - bridgeY + 20);

    // Two stone half-arches meeting smoothly at center keystone
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(190, bridgeY);
    ctx.lineTo(cx - gap, bridgeY);
    ctx.lineTo(cx - gap, bridgeY + 72);
    ctx.quadraticCurveTo(310, bridgeY + 95, 190, bridgeY + 230);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W - 190, bridgeY);
    ctx.lineTo(cx + gap, bridgeY);
    ctx.lineTo(cx + gap, bridgeY + 72);
    ctx.quadraticCurveTo(W - 310, bridgeY + 95, W - 190, bridgeY + 230);
    ctx.closePath();
    ctx.fill();

    // Glowing golden keystone descending and locking the arch together
    const keyY = bridgeY - (1 - unite) * 140;
    const kg = ctx.createRadialGradient(cx, keyY + 36, 8, cx, keyY + 36, 220 * pulse);
    kg.addColorStop(0, "rgba(254, 240, 138, 0.85)");
    kg.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = kg;
    ctx.beginPath();
    ctx.arc(cx, keyY + 36, 220 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.moveTo(cx - 34, keyY);
    ctx.lineTo(cx + 34, keyY);
    ctx.lineTo(cx + 22, keyY + 76);
    ctx.lineTo(cx - 22, keyY + 76);
    ctx.closePath();
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#050916", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_celestial_sundial_rings_locking_qibla") {
    // Armillary-style concentric brass meridian rings tilting smoothly into alignment around a central Qibla light core
    fillSky(ctx, [
      [0, "#040814"],
      [0.5, "#0F223D"],
      [1, "#071120"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1150;
    const lock = Math.min(1, 0.15 + progress01 * 0.85);

    // Grounded stone & brass cradle pedestal supporting the celestial rings seamlessly (0 gap!)
    ctx.fillStyle = "#334155";
    ctx.fillRect(cx - 56, cy + 285, 112, H - (cy + 285));
    ctx.fillStyle = "#B88B3B";
    ctx.fillRect(cx - 24, cy + 235, 48, 56);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(cx - 94, cy + 282, 188, 22);

    // Three tilted elliptical brass rings rotating smoothly (0 modulo jump!) into exact vertical Qibla alignment
    const rings = [310, 235, 160];
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      const ang = (1 - lock) * (0.85 - i * 0.55) + Math.sin(tSec * 1.2 + i) * 0.04;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.strokeStyle = i === 0 ? "#D4AF63" : i === 1 ? "#38BDF8" : "#FDE047";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * (0.48 + lock * 0.52), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Radiant central zenith star core
    const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 195 * pulse);
    cg.addColorStop(0, "rgba(255, 250, 210, 0.95)");
    cg.addColorStop(1, "rgba(255, 250, 210, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, 195 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFBEB";
    drawNPointStarPath(ctx, cx, cy, 8, 66 * pulse, 26 * pulse, tSec * 0.25);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#040814", 0.74);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_thorn_brambles_parting_for_illuminated_path") {
    // Dark tangled bramble thickets drawing aside left & right to open a clear golden limestone path toward dawn
    fillSky(ctx, [
      [0, "#070912"],
      [0.42, "#1F2438"],
      [0.76, "#EAB368"],
      [1, "#1C1917"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const openPx = Math.min(1, 0.2 + progress01 * 0.8) * 235;

    // Illuminated straight limestone walkway leading to warm golden horizon arch
    const sunG = ctx.createRadialGradient(cx, 980, 20, cx, 980, 420 * pulse);
    sunG.addColorStop(0, "rgba(255, 243, 190, 0.92)");
    sunG.addColorStop(1, "rgba(255, 243, 190, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 500, W, 760);

    ctx.fillStyle = "#1E1B18";
    ctx.fillRect(0, 1120, W, H - 1120);
    ctx.fillStyle = "#F3C978";
    ctx.beginPath();
    ctx.moveTo(cx - 55, 1120);
    ctx.lineTo(cx + 55, 1120);
    ctx.lineTo(cx + 340, H);
    ctx.lineTo(cx - 340, H);
    ctx.closePath();
    ctx.fill();

    // Dark tangled thorn brambles parting smoothly to left & right margins
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    for (let b = 0; b < 7; b++) {
      const by = 820 + b * 135;
      ctx.beginPath();
      ctx.moveTo(0, by + 35);
      ctx.quadraticCurveTo(220 - openPx * 0.5, by - 45, 470 - openPx, by + 15);
      ctx.moveTo(W, by + 35);
      ctx.quadraticCurveTo(W - 220 + openPx * 0.5, by - 45, W - 470 + openPx, by + 15);
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#070912", 0.74);
    ctx.restore();
    return;
  }

  // sabr_dew_drop_on_leaf_reflecting_dawn_arch
  // Macro emerald botanical leaf holding a crystal morning dewdrop refracting a glowing golden sanctuary arch
  fillSky(ctx, [
    [0, "#041210"],
    [0.45, "#0D3832"],
    [0.82, "#1F6E58"],
    [1, "#071F1A"],
  ]);
  ctx.save();
  const bend = Math.sin(tSec * 1.8) * 14;

  // Soft golden dawn bokeh circles in background
  for (let i = 0; i < 9; i++) {
    const bx = 120 + seeded01(seed, i * 2) * 840;
    const by = 560 + seeded01(seed, i * 2 + 1) * 920;
    ctx.fillStyle = "rgba(253, 230, 138, 0.14)";
    ctx.beginPath();
    ctx.arc(bx, by, 55 + (i % 3) * 32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Macro arching emerald leaf spanning from left stem across center stage
  ctx.fillStyle = "#15803D";
  ctx.strokeStyle = "#86EFAC";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 1340);
  ctx.quadraticCurveTo(460, 1080 + bend, 940, 1270 + bend * 1.3);
  ctx.quadraticCurveTo(480, 1450 + bend, 0, 1440);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crystal morning dewdrop resting atop the leaf with miniature golden pointed arch refracted inside
  const dx = 540;
  const dy = 1148 + bend;
  const dg = ctx.createRadialGradient(dx - 28, dy - 32, 10, dx, dy, 135 * pulse);
  dg.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  dg.addColorStop(0.45, "rgba(186, 230, 253, 0.72)");
  dg.addColorStop(1, "rgba(14, 165, 233, 0.25)");
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.arc(dx, dy, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#E0F2FE";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Refracted golden pointed sanctuary arch gleaming inside the crystal dewdrop
  ctx.fillStyle = "#FDE047";
  drawPointedArchCutout(ctx, dx, dy + 62, 46, 118);
  ctx.fill();

  drawTopCaptionProtectionVeil(ctx, "#041210", 0.74);
  ctx.restore();
}
