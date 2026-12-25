/**
 * SABR 2D LIVING WORLDS — PACK 4 (+24 Signature 60fps Salafi Halal Worlds -> 112 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (zero-slip IK walk, salah, wudu, sadaqah, qalam reflection, mushaf,
 *        hospitality, olive planting, horizon contemplation) when `beat.action !== "symbolic_only"`,
 *        and automatically clearing to 0 human figures when `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Two Seas Barzakh, Iznik Cobalt Bloom, Ikhlas Seed Mizan,
 *        Water Drop Carving Granite, Cooled Ember Sprouts, Lowering Labyrinth to Straight Path,
 *        16-Star Khatam Dome Oculus, Melting Clockwork Dunes, Abyssal Crystal Geode, Unfurling
 *        Kufic Scroll, Parting Storm Sea Corridor, Terraced Chahar-Bagh Cascades).
 *
 * Strict Salafi Halal & Safe-Zone invariants:
 *   - 100% deterministic (0 Math.random(), flicker-free 60fps)
 *   - 0 facial features, 0 women, 0 animals/birds/fish/insects, 0 tasbih beads,
 *     0 Aladdin oil lamps/amulets, 0 musical instruments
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

export type Sabr2DPack4CharacterWorldId =
  | "sabr_andalusian_scholar_study"
  | "sabr_shadirvan_wudu_pavilion"
  | "sabr_fajr_rooftop_minaret_skyline"
  | "sabr_olive_terrace_golden_valley"
  | "sabr_sadaqah_courtyard_alcove"
  | "sabr_seafront_stone_quay_dawn"
  | "sabr_cedar_hearth_tea_majlis"
  | "sabr_gorge_stone_bridge_crossing"
  | "sabr_night_train_window_reflection"
  | "sabr_desert_palm_oasis_camp"
  | "sabr_cloud_summit_stone_portal"
  | "sabr_old_medina_rain_archway";

export type Sabr2DPack4SymbolicWorldId =
  | "sabr_two_seas_barzakh_meeting"
  | "sabr_iznik_cobalt_arabesque_bloom"
  | "sabr_ikhlas_seed_outweighs_boulder"
  | "sabr_water_drop_carving_granite"
  | "sabr_ember_quenched_into_sprouts"
  | "sabr_labyrinth_lowering_straight_path"
  | "sabr_khatam_16star_dome_oculus"
  | "sabr_clockwork_melting_into_dunes"
  | "sabr_abyssal_crystal_geode_rays"
  | "sabr_unfurling_kufic_parchment_light"
  | "sabr_parting_storm_corridor_sea"
  | "sabr_terraced_water_cascades_garden";

export type Sabr2DPack4WorldId =
  | Sabr2DPack4CharacterWorldId
  | Sabr2DPack4SymbolicWorldId;

export const SABR_2D_PACK4_CHARACTER_WORLDS: readonly Sabr2DPack4CharacterWorldId[] = [
  "sabr_andalusian_scholar_study",
  "sabr_shadirvan_wudu_pavilion",
  "sabr_fajr_rooftop_minaret_skyline",
  "sabr_olive_terrace_golden_valley",
  "sabr_sadaqah_courtyard_alcove",
  "sabr_seafront_stone_quay_dawn",
  "sabr_cedar_hearth_tea_majlis",
  "sabr_gorge_stone_bridge_crossing",
  "sabr_night_train_window_reflection",
  "sabr_desert_palm_oasis_camp",
  "sabr_cloud_summit_stone_portal",
  "sabr_old_medina_rain_archway",
] as const;

export const SABR_2D_PACK4_SYMBOLIC_WORLDS: readonly Sabr2DPack4SymbolicWorldId[] = [
  "sabr_two_seas_barzakh_meeting",
  "sabr_iznik_cobalt_arabesque_bloom",
  "sabr_ikhlas_seed_outweighs_boulder",
  "sabr_water_drop_carving_granite",
  "sabr_ember_quenched_into_sprouts",
  "sabr_labyrinth_lowering_straight_path",
  "sabr_khatam_16star_dome_oculus",
  "sabr_clockwork_melting_into_dunes",
  "sabr_abyssal_crystal_geode_rays",
  "sabr_unfurling_kufic_parchment_light",
  "sabr_parting_storm_corridor_sea",
  "sabr_terraced_water_cascades_garden",
] as const;

export const SABR_2D_PACK4_WORLDS: readonly Sabr2DPack4WorldId[] = [
  ...SABR_2D_PACK4_CHARACTER_WORLDS,
  ...SABR_2D_PACK4_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack4World(id: string): id is Sabr2DPack4WorldId {
  return (SABR_2D_PACK4_WORLDS as readonly string[]).includes(id);
}

export interface Pack4BeatActorContext {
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

function drawHangingGeometricLantern(
  ctx: any,
  x: number,
  topY: number,
  cordLen: number,
  scale: number,
  tSec: number,
  phase = 0,
): void {
  const sway = Math.sin(tSec * 1.65 + phase) * 9 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.5 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 135 * scale * (1 + Math.sin(tSec * 3.1 + phase) * 0.06);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 6, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 232, 162, 0.85)");
  g.addColorStop(0.45, "rgba(245, 182, 78, 0.34)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Hexagonal brass lantern body (strictly architectural mosque lantern, zero Aladdin spout!)
  ctx.fillStyle = "#2A1F14";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + 24 * scale, ly + 18 * scale);
  ctx.lineTo(lx + 20 * scale, ly + 62 * scale);
  ctx.lineTo(lx, ly + 78 * scale);
  ctx.lineTo(lx - 20 * scale, ly + 62 * scale);
  ctx.lineTo(lx - 24 * scale, ly + 18 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE79E";
  ctx.fillRect(lx - 11 * scale, ly + 22 * scale, 22 * scale, 34 * scale);
  ctx.strokeStyle = "#D9B15F";
  ctx.lineWidth = 2.5 * scale;
  ctx.strokeRect(lx - 11 * scale, ly + 22 * scale, 22 * scale, 34 * scale);
  ctx.restore();
}

function drawPack4Hero(
  ctx: any,
  beat: Pack4BeatActorContext | undefined,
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

  // Ground contact shadow ellipse for crisp stage anchoring
  ctx.save();
  ctx.fillStyle = "rgba(4, 8, 16, 0.42)";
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

export function renderSabr2DPack4World(
  ctx: any,
  worldId: Sabr2DPack4WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 97,
  beat?: Pack4BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_andalusian_scholar_study") {
    fillSky(ctx, [
      [0, "#080A14"],
      [0.34, "#15192B"],
      [0.72, "#2B211B"],
      [1, "#140E0B"],
    ]);
    ctx.save();
    const floorY = 1430;

    // Cedar bookshelves on left & right wings with bound leather codices
    for (const sideX of [48, 772]) {
      ctx.fillStyle = "#241710";
      ctx.fillRect(sideX, 540, 260, floorY - 540);
      ctx.strokeStyle = "#5C3D26";
      ctx.lineWidth = 6;
      ctx.strokeRect(sideX, 540, 260, floorY - 540);
      const bookPalette = ["#7C2D12", "#1E3A5F", "#14532D", "#92400E", "#4C1D95"];
      for (let shelf = 0; shelf < 4; shelf++) {
        const sy = 690 + shelf * 175;
        ctx.fillStyle = "#4A2F1D";
        ctx.fillRect(sideX + 8, sy, 244, 14);
        for (let b = 0; b < 7; b++) {
          const bh = 88 + ((b * 19 + shelf * 13) % 44);
          ctx.fillStyle = bookPalette[(b + shelf) % bookPalette.length];
          ctx.fillRect(sideX + 18 + b * 32, sy - bh, 26, bh);
          ctx.fillStyle = "#EAB308";
          ctx.fillRect(sideX + 22 + b * 32, sy - bh + 18, 18, 5);
        }
      }
    }

    // Center horseshoe window overlooking starry indigo night & drifting golden motes
    ctx.fillStyle = "#0B1933";
    ctx.beginPath();
    ctx.arc(W * 0.5, 840, 175, Math.PI * 0.82, Math.PI * 0.18, false);
    ctx.lineTo(W * 0.5 + 150, 1210);
    ctx.lineTo(W * 0.5 - 150, 1210);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#D4A359";
    ctx.lineWidth = 10;
    ctx.stroke();

    for (let s = 0; s < 16; s++) {
      const sx = W * 0.5 - 125 + seeded01(seed, s * 2) * 250;
      const sy = 700 + seeded01(seed, s * 2 + 1) * 460;
      const tw = 0.4 + 0.6 * Math.sin(tSec * 2.4 + s);
      ctx.fillStyle = `rgba(255, 243, 196, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (s % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    drawHangingGeometricLantern(ctx, 215, 430, 155, 1.05, tSec, 0.4);
    drawHangingGeometricLantern(ctx, 865, 430, 155, 1.05, tSec, 1.9);

    // Warm oak plank floor & geometric crimson-gold carpet runner
    ctx.fillStyle = "#1E140E";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#6B1F24";
    ctx.fillRect(180, floorY + 28, W - 360, 120);
    ctx.strokeStyle = "#E5B962";
    ctx.lineWidth = 6;
    ctx.strokeRect(194, floorY + 40, W - 388, 96);

    // Floating dust motes dancing in warm lantern glow (smooth vertical edge fade, 0 wrap pop)
    for (let m = 0; m < 22; m++) {
      const mx = 140 + ((seeded01(seed, m * 3) * 800 + Math.sin(tSec * 0.8 + m) * 42) % 800);
      const uY = (((tSec * (26 + (m % 5) * 8) + seeded01(seed, m * 5) * 760) % 760) + 760) % 760 / 760;
      const my = 1380 - uY * 760;
      const edgeFade = Math.sin(uY * Math.PI);
      ctx.fillStyle = `rgba(255, 226, 150, ${(0.62 * edgeFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3 + (m % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 480,
      floorY: floorY + 44,
      scale: 1.08,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_shadirvan_wudu_pavilion") {
    fillSky(ctx, [
      [0, "#071320"],
      [0.36, "#13314A"],
      [0.68, "#29647C"],
      [0.86, "#E3B36B"],
      [1, "#0E202C"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Limestone courtyard floor with subtle grout grid
    ctx.fillStyle = "#192D3B";
    ctx.fillRect(0, floorY - 60, W, H - floorY + 60);
    ctx.strokeStyle = "rgba(182, 222, 238, 0.16)";
    ctx.lineWidth = 2;
    for (let y = floorY - 40; y < H; y += 68) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Octagonal Ottoman Shadirvan pavilion canopy & marble columns (centered-right)
    const px = 620;
    ctx.fillStyle = "#243E52";
    ctx.beginPath();
    ctx.arc(px, 790, 250, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(px - 4, 505, 8, 42);

    ctx.fillStyle = "#B84A39";
    ctx.beginPath();
    ctx.moveTo(px - 310, 810);
    ctx.lineTo(px + 310, 810);
    ctx.lineTo(px + 260, 760);
    ctx.lineTo(px - 260, 760);
    ctx.closePath();
    ctx.fill();

    for (const cx of [px - 235, px - 95, px + 95, px + 235]) {
      ctx.fillStyle = "#DFD5C5";
      ctx.fillRect(cx - 16, 810, 32, 470);
    }

    // Two-tier marble fountain basin with animated cascading water streams
    ctx.fillStyle = "#EAE2D3";
    ctx.beginPath();
    ctx.roundRect(px - 210, 1215, 420, 95, 22);
    ctx.fill();
    ctx.fillStyle = "#1D8FA3";
    ctx.fillRect(px - 190, 1228, 380, 36);

    for (let s = -3; s <= 3; s++) {
      const sx = px + s * 48;
      const dropU = ((((tSec * 140 + s * 19) % 36) + 36) % 36) / 36;
      const dropAlpha = Math.sin(dropU * Math.PI);
      ctx.strokeStyle = "rgba(196, 248, 255, 0.84)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx, 1085);
      ctx.quadraticCurveTo(sx + s * 6, 1155, sx + s * 10, 1236);
      ctx.stroke();

      ctx.fillStyle = `rgba(230, 252, 255, ${(0.9 * dropAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx + s * 8, 1110 + dropU * 108, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top chalice tier
    ctx.fillStyle = "#F4EDE0";
    ctx.fillRect(px - 22, 1085, 44, 135);
    ctx.beginPath();
    ctx.ellipse(px, 1082, 125, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expanding water ripples around fountain base (smooth onset & fade-out, 0 u=0 pop)
    for (let r = 0; r < 4; r++) {
      const u = (((tSec * 0.72 + r * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * (1 - u);
      ctx.strokeStyle = `rgba(205, 248, 255, ${(ripEnv * 0.65).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(px, 1246, 36 + u * 145, 9 + u * 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 340,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
      drawReflection: true,
      minX: 190,
      maxX: 760,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_fajr_rooftop_minaret_skyline") {
    fillSky(ctx, [
      [0, "#050918"],
      [0.34, "#121E42"],
      [0.62, "#3F3562"],
      [0.80, "#E49B54"],
      [1, "#121626"],
    ]);
    ctx.save();
    const floorY = 1435;

    // Sweeping Fajr horizon glow & drifting dawn cloud ribbons
    const dawnGlow = ctx.createRadialGradient(W * 0.52, 1180, 30, W * 0.52, 1180, 480 * pulse);
    dawnGlow.addColorStop(0, "rgba(255, 224, 146, 0.85)");
    dawnGlow.addColorStop(0.5, "rgba(232, 146, 84, 0.34)");
    dawnGlow.addColorStop(1, "rgba(232, 146, 84, 0)");
    ctx.fillStyle = dawnGlow;
    ctx.beginPath();
    ctx.arc(W * 0.52, 1180, 480 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const fajrCloudSpan = W + 640;
    for (let c = 0; c < 5; c++) {
      const cx = ((((c * 320 + tSec * (26 + c * 5)) % fajrCloudSpan) + fajrCloudSpan) % fajrCloudSpan) - 320;
      const cy = 780 + c * 74;
      ctx.fillStyle = "rgba(252, 204, 142, 0.22)";
      ctx.beginPath();
      ctx.roundRect(cx, cy, 270, 34, 17);
      ctx.fill();
    }

    // Distant silhouette skyline of domes & slender minarets at Fajr
    ctx.fillStyle = "#12182D";
    ctx.fillRect(0, 1135, W, 240);
    for (const [mx, mh] of [
      [170, 310],
      [785, 360],
      [930, 265],
    ]) {
      ctx.fillRect(mx - 18, 1135 - mh, 36, mh);
      ctx.beginPath();
      ctx.moveTo(mx - 24, 1135 - mh);
      ctx.lineTo(mx, 1135 - mh - 68);
      ctx.lineTo(mx + 24, 1135 - mh);
      ctx.closePath();
      ctx.fill();
    }
    for (const [dx, dr] of [
      [310, 105],
      [640, 138],
    ]) {
      ctx.beginPath();
      ctx.arc(dx, 1135, dr, Math.PI, 0, false);
      ctx.fill();
    }

    // Foreground terracotta-stone rooftop terrace & crenellated parapet wall
    ctx.fillStyle = "#1E2438";
    ctx.fillRect(0, 1255, W, 110);
    for (let m = 0; m < 9; m++) {
      ctx.fillRect(22 + m * 120, 1218, 76, 42);
    }
    ctx.fillStyle = "#171C2C";
    ctx.fillRect(0, floorY - 75, W, H - floorY + 75);

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 470,
      floorY,
      scale: 1.08,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_olive_terrace_golden_valley") {
    fillSky(ctx, [
      [0, "#0A141E"],
      [0.34, "#1E3A46"],
      [0.66, "#887A4E"],
      [0.84, "#F2C16B"],
      [1, "#1C2418"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Layered misty valley hills & drifting golden sunrays
    const hillColors = ["#3C4D3E", "#2B3A2E", "#1F2C21"];
    for (let h = 0; h < 3; h++) {
      const baseY = 1090 + h * 95;
      ctx.fillStyle = hillColors[h];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 48) {
        const y = baseY + Math.sin(x * 0.005 + h * 1.8) * 52;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Ancient gnarled olive tree anchored on right terrace with swaying silver-green canopy
    const sway = Math.sin(tSec * 1.5) * 14;
    ctx.fillStyle = "#3E2C1E";
    ctx.beginPath();
    ctx.moveTo(790, floorY);
    ctx.quadraticCurveTo(775, 1180, 815, 960);
    ctx.lineTo(875, 960);
    ctx.quadraticCurveTo(845, 1180, 880, floorY);
    ctx.closePath();
    ctx.fill();

    const canopyBlobs: Array<[number, number, number, string]> = [
      [760, 880, 145, "#4E6B48"],
      [885, 850, 155, "#5E7D54"],
      [820, 770, 140, "#759468"],
      [690, 930, 105, "#638259"],
    ];
    for (const [bx, by, br, col] of canopyBlobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx + sway, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting wind-borne olive leaves across valley
    for (let l = 0; l < 20; l++) {
      const lx = ((seeded01(seed, l * 2) * W - tSec * (72 + (l % 4) * 18)) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const ly = 720 + seeded01(seed, l * 2 + 1) * 620 + Math.sin(tSec * 2.4 + l) * 24;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tSec * 1.9 + l);
      ctx.fillStyle = l % 2 === 0 ? "#A7C496" : "#E9C77B";
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Dry-stone terrace wall & warm earth ground
    ctx.fillStyle = "#52483B";
    ctx.fillRect(0, floorY - 58, W, 58);
    ctx.strokeStyle = "#2E2820";
    ctx.lineWidth = 3;
    for (let sx = 0; sx < W; sx += 78) {
      ctx.strokeRect(sx, floorY - 56, 76, 28);
      ctx.strokeRect(sx - 34, floorY - 28, 76, 28);
    }
    ctx.fillStyle = "#262D1D";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 405,
      floorY: floorY + 18,
      scale: 1.07,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sadaqah_courtyard_alcove") {
    fillSky(ctx, [
      [0, "#0A0E1C"],
      [0.38, "#1C2742"],
      [0.75, "#5A4436"],
      [1, "#1D1612"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Warm sandstone courtyard wall with recessed pointed charity & hospitality alcove
    ctx.fillStyle = "#2E241E";
    ctx.fillRect(0, 520, W, floorY - 520);

    const cx = 610;
    ctx.fillStyle = "#191412";
    ctx.beginPath();
    ctx.moveTo(cx - 230, floorY);
    ctx.lineTo(cx - 230, 880);
    ctx.quadraticCurveTo(cx - 215, 650, cx, 595);
    ctx.quadraticCurveTo(cx + 215, 650, cx + 230, 880);
    ctx.lineTo(cx + 230, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#D6A85A";
    ctx.lineWidth = 10;
    ctx.stroke();

    drawHangingGeometricLantern(ctx, cx, 600, 145, 1.15, tSec, 0.7);

    // Ornamental geometric rosette medallion on left sandstone wall
    ctx.strokeStyle = "rgba(232, 189, 108, 0.45)";
    ctx.lineWidth = 5;
    drawNPointStarPath(ctx, 210, 880, 8, 92, 66, tSec * 0.12);
    ctx.stroke();

    // Warm travertine courtyard stones
    ctx.fillStyle = "#231B16";
    ctx.fillRect(0, floorY, W, H - floorY);
    for (let i = 0; i < 16; i++) {
      const uY = ((((tSec * (34 + (i % 4) * 9) + i * 48) % 620) + 620) % 620) / 620;
      const my = floorY - 40 - uY * 620;
      const mx = cx - 170 + seeded01(seed, i * 3) * 340;
      const edgeFade = Math.sin(uY * Math.PI);
      ctx.fillStyle = `rgba(255, 224, 148, ${(0.65 * edgeFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 420,
      floorY: floorY + 18,
      scale: 1.08,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      minX: 200,
      maxX: 780,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_seafront_stone_quay_dawn") {
    fillSky(ctx, [
      [0, "#050C1A"],
      [0.36, "#102848"],
      [0.64, "#2B5B7E"],
      [0.80, "#E5A963"],
      [1, "#0D1A28"],
    ]);
    ctx.save();
    const floorY = 1455;

    // Distant headland silhouette with sweeping golden harbor beacon
    ctx.fillStyle = "#0F1E32";
    ctx.beginPath();
    ctx.moveTo(580, 1080);
    ctx.quadraticCurveTo(790, 995, W, 1045);
    ctx.lineTo(W, 1110);
    ctx.lineTo(580, 1110);
    ctx.closePath();
    ctx.fill();

    const bx = 865;
    const by = 945;
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(bx - 12, by, 24, 72);
    const sweep = Math.sin(tSec * 1.1) * 240;
    const beam = ctx.createLinearGradient(bx, by + 8, bx - 480, by + 110 + sweep * 0.3);
    beam.addColorStop(0, "rgba(255, 238, 172, 0.82)");
    beam.addColorStop(1, "rgba(255, 238, 172, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bx, by + 8);
    ctx.lineTo(120, by - 60 + sweep * 0.35);
    ctx.lineTo(120, by + 145 + sweep * 0.35);
    ctx.closePath();
    ctx.fill();

    // Shimmering dawn sea waves between y=1090..1390
    ctx.fillStyle = "#123859";
    ctx.fillRect(0, 1090, W, 310);
    for (let w = 0; w < 7; w++) {
      const wy = 1120 + w * 38;
      ctx.strokeStyle = `rgba(255, 218, 148, ${(0.22 + w * 0.05).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const y = wy + Math.sin(x * 0.015 + tSec * (2.2 + w * 0.25) + w) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Foreground granite stone quay wall, iron bollards & paving blocks
    ctx.fillStyle = "#2A3647";
    ctx.fillRect(0, floorY - 70, W, H - floorY + 70);
    ctx.fillStyle = "#3E4C61";
    ctx.fillRect(0, floorY - 70, W, 18);
    for (const bolX of [180, 760]) {
      ctx.fillStyle = "#151C26";
      ctx.fillRect(bolX - 18, floorY - 112, 36, 44);
      ctx.beginPath();
      ctx.ellipse(bolX, floorY - 112, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY: floorY + 12,
      scale: 1.06,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "travel_tunic",
      minX: 220,
      maxX: 730,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cedar_hearth_tea_majlis") {
    fillSky(ctx, [
      [0, "#0C0908"],
      [0.42, "#211612"],
      [1, "#160E0B"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Warm cedar-paneled wall & snowy night window on left
    ctx.fillStyle = "#2B1B13";
    ctx.fillRect(0, 490, W, floorY - 490);
    for (let p = 0; p < 10; p++) {
      ctx.strokeStyle = "rgba(18, 10, 6, 0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p * 110, 490);
      ctx.lineTo(p * 110, floorY);
      ctx.stroke();
    }

    // Arched window showing gentle falling snow outside
    ctx.fillStyle = "#0D1D35";
    ctx.beginPath();
    ctx.roundRect(110, 650, 260, 430, [130, 130, 12, 12]);
    ctx.fill();
    ctx.strokeStyle = "#8C5D3C";
    ctx.lineWidth = 12;
    ctx.stroke();
    for (let f = 0; f < 18; f++) {
      const fx = 130 + seeded01(seed, f * 2) * 220 + Math.sin(tSec * 1.5 + f) * 10;
      const uY = ((((seeded01(seed, f * 2 + 1) * 390 + tSec * (44 + (f % 3) * 14)) % 390) + 390) % 390) / 390;
      const fy = 670 + uY * 390;
      const snowFade = Math.sin(uY * Math.PI);
      ctx.fillStyle = `rgba(235, 246, 255, ${(0.82 * snowFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stone hearth on right with flickering golden embers & rising warmth sparks
    const hx = 780;
    ctx.fillStyle = "#3D3530";
    ctx.beginPath();
    ctx.roundRect(hx - 155, 930, 310, floorY - 930, [24, 24, 0, 0]);
    ctx.fill();
    ctx.fillStyle = "#120B08";
    ctx.beginPath();
    ctx.roundRect(hx - 105, 1090, 210, floorY - 1090, [95, 95, 0, 0]);
    ctx.fill();

    const fireScale = 0.92 + 0.14 * Math.sin(tSec * 6.4) * pulse;
    const fireG = ctx.createRadialGradient(hx, floorY - 60, 12, hx, floorY - 90, 210 * fireScale);
    fireG.addColorStop(0, "rgba(255, 236, 156, 0.95)");
    fireG.addColorStop(0.45, "rgba(239, 122, 42, 0.52)");
    fireG.addColorStop(1, "rgba(239, 122, 42, 0)");
    ctx.fillStyle = fireG;
    ctx.beginPath();
    ctx.arc(hx, floorY - 70, 210 * fireScale, 0, Math.PI * 2);
    ctx.fill();

    for (let fl = -2; fl <= 2; fl++) {
      const fh = (85 - Math.abs(fl) * 16) * fireScale + Math.sin(tSec * 8 + fl * 2) * 12;
      ctx.fillStyle = fl % 2 === 0 ? "#F59E0B" : "#FDE047";
      ctx.beginPath();
      ctx.moveTo(hx + fl * 26 - 18, floorY - 12);
      ctx.quadraticCurveTo(hx + fl * 24, floorY - 12 - fh, hx + fl * 26 + 18, floorY - 12);
      ctx.closePath();
      ctx.fill();
    }

    // Woven Sadu majlis rug & dark cedar floor
    ctx.fillStyle = "#1B110C";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#7F231F";
    ctx.fillRect(90, floorY + 20, W - 180, 96);
    ctx.strokeStyle = "#E7B966";
    ctx.lineWidth = 5;
    ctx.strokeRect(105, floorY + 32, W - 210, 72);

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY: floorY + 34,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_gorge_stone_bridge_crossing") {
    fillSky(ctx, [
      [0, "#070E1A"],
      [0.36, "#162E48"],
      [0.70, "#3D6C7C"],
      [1, "#0B1D26"],
    ]);
    ctx.save();
    const bridgeY = 1365;

    // Towering canyon cliffs & drifting gorge mist bands
    ctx.fillStyle = "#0F1E2E";
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.lineTo(310, 980);
    ctx.lineTo(260, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 590);
    ctx.lineTo(760, 990);
    ctx.lineTo(820, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Rushing turquoise gorge river below the stone arch (smooth edge fade, 0 wrap pop)
    ctx.fillStyle = "#14748B";
    ctx.fillRect(240, 1520, 600, 400);
    for (let r = 0; r < 8; r++) {
      const ry = 1550 + r * 42;
      const uX = ((((tSec * (110 + r * 14) + r * 77) % 420) + 420) % 420) / 420;
      const rx = 280 + uX * 420;
      const edgeFade = Math.sin(uX * Math.PI);
      ctx.strokeStyle = `rgba(220, 252, 255, ${(0.58 * edgeFade).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 85, ry);
      ctx.stroke();
    }

    // Drifting silver canyon mist below bridge arch (wraps completely off-screen beyond 340px bar width)
    const mistSpan = W + 760;
    for (let m = 0; m < 4; m++) {
      const mx = ((((m * 460 + tSec * 38) % mistSpan) + mistSpan) % mistSpan) - 380;
      ctx.fillStyle = "rgba(214, 238, 248, 0.18)";
      ctx.beginPath();
      ctx.roundRect(mx, 1435 + m * 24, 340, 36, 18);
      ctx.fill();
    }

    // Monumental Ottoman/Balkan single-arch stone bridge spanning the frame
    ctx.fillStyle = "#2E3947";
    ctx.beginPath();
    ctx.moveTo(0, bridgeY);
    ctx.lineTo(W, bridgeY);
    ctx.lineTo(W, H);
    ctx.lineTo(850, H);
    ctx.arc(W * 0.5, 1650, 310, 0, Math.PI, true);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Rear waist-high stone bridge parapet wall with coping cap behind the walkway
    ctx.fillStyle = "#3E4C5E";
    ctx.fillRect(0, bridgeY - 104, W, 104);
    ctx.fillStyle = "#526377";
    ctx.fillRect(0, bridgeY - 116, W, 16);
    ctx.strokeStyle = "#1E2631";
    ctx.lineWidth = 3;
    for (let x = 0; x < W; x += 72) {
      ctx.strokeRect(x, bridgeY - 100, 72, 50);
      ctx.strokeRect(x + 36, bridgeY - 50, 72, 50);
    }
    // Paved bridge road deck band
    ctx.fillStyle = "#26303D";
    ctx.fillRect(0, bridgeY - 4, W, 38);
    ctx.fillStyle = "#5A6C82";
    ctx.fillRect(0, bridgeY + 32, W, 6);

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 460,
      floorY: bridgeY + 14,
      scale: 1.02,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "travel_tunic",
      minX: 210,
      maxX: 810,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_night_train_window_reflection") {
    fillSky(ctx, [
      [0, "#070910"],
      [0.45, "#111624"],
      [1, "#0B0E17"],
    ]);
    ctx.save();
    const floorY = 1450;

    // Cabin wall & large panoramic rounded train window showing passing starry landscape & distant lights
    ctx.fillStyle = "#182030";
    ctx.fillRect(0, 480, W, floorY - 480);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(95, 620, W - 190, 520, 38);
    ctx.clip();

    const nightSky = ctx.createLinearGradient(0, 620, 0, 1140);
    nightSky.addColorStop(0, "#050B1C");
    nightSky.addColorStop(0.72, "#13294B");
    nightSky.addColorStop(1, "#2A4563");
    ctx.fillStyle = nightSky;
    ctx.fillRect(95, 620, W - 190, 520);

    // Passing distant horizon lights & telegraph posts scrolling smoothly at 60fps (padded outside clip rect!)
    const lightSpan = 1000;
    for (let l = 0; l < 14; l++) {
      const lx =
        75 + ((((seeded01(seed, l) * lightSpan - tSec * (220 + (l % 3) * 55)) % lightSpan) + lightSpan) % lightSpan);
      const ly = 995 + (l % 3) * 24;
      ctx.fillStyle = l % 2 === 0 ? "#FDE08D" : "#7DD3FC";
      ctx.beginPath();
      ctx.arc(lx, ly, 5 + (l % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let p = 0; p < 4; p++) {
      const px = 95 + (((p * 310 - tSec * 460) % 1240 + 1240) % 1240) - 120;
      ctx.fillStyle = "rgba(8, 12, 22, 0.82)";
      ctx.fillRect(px, 760, 14, 380);
    }
    ctx.restore();

    ctx.strokeStyle = "#3B4963";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(95, 620, W - 190, 520, 38);
    ctx.stroke();

    // Warm cabin upholstered bench on right & cabin aisle floor
    ctx.fillStyle = "#2C384E";
    ctx.beginPath();
    ctx.roundRect(590, floorY - 190, 360, 190, [22, 22, 0, 0]);
    ctx.fill();
    ctx.fillStyle = "#121722";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY: floorY + 14,
      scale: 1.06,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "classic_minimal",
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_palm_oasis_camp") {
    fillSky(ctx, [
      [0, "#040816"],
      [0.36, "#0D1E3D"],
      [0.72, "#1A4358"],
      [1, "#0C1D24"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Twinkling desert starfield (strictly clear of top center caption corridor)
    for (let s = 0; s < 28; s++) {
      const sx = seeded01(seed, s * 2) * W;
      const sy = 470 + seeded01(seed, s * 2 + 1) * 480;
      const alpha = 0.35 + 0.6 * Math.sin(tSec * 2.1 + s);
      ctx.fillStyle = `rgba(255, 246, 210, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (s % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Rolling moonlit desert dunes & shimmering emerald oasis pool
    ctx.fillStyle = "#163042";
    ctx.beginPath();
    ctx.moveTo(0, 1180);
    ctx.quadraticCurveTo(340, 1085, 690, 1170);
    ctx.quadraticCurveTo(900, 1220, W, 1150);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0F222E";
    ctx.fillRect(0, floorY, W, H - floorY);

    // Shimmering oasis spring pool on right
    const poolG = ctx.createRadialGradient(740, floorY + 55, 20, 740, floorY + 55, 260);
    poolG.addColorStop(0, "#2596A8");
    poolG.addColorStop(1, "#0D3B4C");
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.ellipse(740, floorY + 55, 260, 68, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let r = 0; r < 4; r++) {
      const u = (((tSec * 0.55 + r * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * (1 - u);
      ctx.strokeStyle = `rgba(186, 246, 255, ${(ripEnv * 0.52).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(740, floorY + 55, 40 + u * 190, 10 + u * 44, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Swaying date palm silhouettes framing left & right
    for (const [px, topX, topY] of [
      [150, 210, 760],
      [910, 845, 790],
    ]) {
      const sway = Math.sin(tSec * 1.4 + px) * 14;
      ctx.strokeStyle = "#0A141E";
      ctx.lineWidth = 26;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, floorY + 10);
      ctx.quadraticCurveTo((px + topX) * 0.5, 1090, topX + sway, topY);
      ctx.stroke();

      for (let f = 0; f < 7; f++) {
        const ang = -Math.PI * 0.95 + (f / 6) * Math.PI * 0.95;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(topX + sway, topY);
        ctx.quadraticCurveTo(
          topX + sway + Math.cos(ang) * 95,
          topY + Math.sin(ang) * 55 - 24,
          topX + sway + Math.cos(ang) * 165,
          topY + Math.sin(ang) * 95 + 48,
        );
        ctx.stroke();
      }
    }

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY: floorY + 18,
      scale: 1.07,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      minX: 210,
      maxX: 680,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cloud_summit_stone_portal") {
    fillSky(ctx, [
      [0, "#070C1C"],
      [0.36, "#1A2C52"],
      [0.68, "#6E6582"],
      [0.84, "#F5C678"],
      [1, "#1C2030"],
    ]);
    ctx.save();
    const floorY = 1435;

    // Seamless unified bezier sea of golden-silver clouds drifting beneath the summit (C∞ soft-abs billows)
    const cloudPalettes = ["#F5D393", "#CBD5E8", "#7E8EB2"];
    for (let layer = 0; layer < 3; layer++) {
      const baseY = 1155 + layer * 68;
      const shift = tSec * (28 + layer * 14);
      ctx.fillStyle = cloudPalettes[layer];
      ctx.globalAlpha = layer === 0 ? 0.62 : layer === 1 ? 0.52 : 0.48;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = -80; x <= W + 80; x += 36) {
        const billow =
          Math.sin((x + shift) * 0.011 + layer * 1.7) * 34 +
          Math.cos((x + shift * 0.7) * 0.021 + layer) * 18;
        const softBillow = Math.sqrt(billow * billow + 64) - 8;
        ctx.lineTo(x, baseY - softBillow);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ancient stone threshold portal standing on high rocky summit plateau
    ctx.fillStyle = "#1E2436";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(140, floorY - 45);
    ctx.lineTo(940, floorY - 45);
    ctx.lineTo(W, floorY);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Twin carved stone portal pillars with radiant dawn glow between them
    const portalGlow = ctx.createRadialGradient(W * 0.56, 1060, 24, W * 0.56, 1060, 340 * pulse);
    portalGlow.addColorStop(0, "rgba(255, 238, 176, 0.85)");
    portalGlow.addColorStop(1, "rgba(255, 238, 176, 0)");
    ctx.fillStyle = portalGlow;
    ctx.beginPath();
    ctx.arc(W * 0.56, 1060, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2C344A";
    ctx.fillRect(390, 740, 64, floorY - 780);
    ctx.fillRect(760, 740, 64, floorY - 780);
    ctx.fillRect(365, 700, 484, 52);

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 540,
      floorY: floorY - 34,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "travel_tunic",
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_old_medina_rain_archway") {
    fillSky(ctx, [
      [0, "#060B14"],
      [0.42, "#132238"],
      [0.78, "#28415C"],
      [1, "#0C1522"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Distant old medina stone facades with warm golden window & lantern reflections
    ctx.fillStyle = "#18283D";
    ctx.fillRect(140, 560, 800, floorY - 560);
    for (const [wx, wy] of [
      [290, 790],
      [735, 820],
    ]) {
      ctx.fillStyle = "#F6C96B";
      ctx.beginPath();
      ctx.roundRect(wx, wy, 86, 136, [43, 43, 6, 6]);
      ctx.fill();
    }

    drawHangingGeometricLantern(ctx, 815, 520, 140, 1.0, tSec, 1.1);

    // Glistening wet cobblestone alley floor reflecting warm lantern pools
    ctx.fillStyle = "#0F1B2B";
    ctx.fillRect(0, floorY, W, H - floorY);
    const puddleG = ctx.createRadialGradient(690, floorY + 70, 10, 690, floorY + 70, 260);
    puddleG.addColorStop(0, "rgba(255, 214, 126, 0.45)");
    puddleG.addColorStop(1, "rgba(255, 214, 126, 0)");
    ctx.fillStyle = puddleG;
    ctx.fillRect(360, floorY, 560, 180);

    // Animated diagonal rain streaks (padded x wrap + smooth vertical sine edge fade = 0 pop)
    ctx.lineWidth = 2.5;
    const medinaRainSpanX = W + 80;
    for (let r = 0; r < 34; r++) {
      const rx =
        ((((seeded01(seed, r * 2) * medinaRainSpanX - tSec * 240) % medinaRainSpanX) + medinaRainSpanX) %
          medinaRainSpanX) -
        40;
      const uY = ((((seeded01(seed, r * 2 + 1) * 960 + tSec * 680) % 960) + 960) % 960) / 960;
      const ry = 500 + uY * 960;
      const rFade = Math.sin(uY * Math.PI);
      ctx.strokeStyle = `rgba(186, 224, 255, ${(0.45 * rFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 18, ry + 54);
      ctx.stroke();
    }

    // Foreground framing pointed stone archway silhouette
    ctx.fillStyle = "#09101B";
    ctx.beginPath();
    ctx.moveTo(0, 440);
    ctx.lineTo(W, 440);
    ctx.lineTo(W, H);
    ctx.lineTo(W - 115, H);
    ctx.lineTo(W - 115, 920);
    ctx.quadraticCurveTo(W - 115, 560, W * 0.5, 510);
    ctx.quadraticCurveTo(115, 560, 115, 920);
    ctx.lineTo(115, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    drawPack4Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 460,
      floorY: floorY + 14,
      scale: 1.05,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "travel_tunic",
      drawReflection: true,
      minX: 230,
      maxX: 760,
    });
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_two_seas_barzakh_meeting") {
    // Surah Ar-Rahman 55:19-20 — Two seas meeting with an uncrossed shimmering barrier (Barzakh)
    fillSky(ctx, [
      [0, "#030812"],
      [0.26, "#071528"],
      [1, "#07182B"],
    ]);
    ctx.save();

    // Aerial perspective: Left emerald-turquoise sweet water vs Right deep sapphire salt sea
    ctx.beginPath();
    ctx.moveTo(0, 320);
    for (let y = 320; y <= H; y += 32) {
      const bx = W * 0.5 + Math.sin(y * 0.0065 - tSec * 2.1) * 68 + Math.cos(y * 0.013 + tSec * 1.4) * 26;
      ctx.lineTo(bx, y);
    }
    ctx.lineTo(0, H);
    ctx.closePath();
    const leftSea = ctx.createLinearGradient(0, 320, W * 0.52, H);
    leftSea.addColorStop(0, "#061B26");
    leftSea.addColorStop(0.24, "#0E5A68");
    leftSea.addColorStop(0.62, "#19949E");
    leftSea.addColorStop(1, "#0F6C78");
    ctx.fillStyle = leftSea;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 320);
    for (let y = 320; y <= H; y += 32) {
      const bx = W * 0.5 + Math.sin(y * 0.0065 - tSec * 2.1) * 68 + Math.cos(y * 0.013 + tSec * 1.4) * 26;
      ctx.lineTo(bx, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    const rightSea = ctx.createLinearGradient(W * 0.48, 320, W, H);
    rightSea.addColorStop(0, "#051129");
    rightSea.addColorStop(0.24, "#091E46");
    rightSea.addColorStop(0.62, "#12387A");
    rightSea.addColorStop(1, "#0A2352");
    ctx.fillStyle = rightSea;
    ctx.fill();

    // Luminous pearlescent foam Barzakh line fading softly into the dark top horizon
    const barzakhG = ctx.createLinearGradient(0, 340, 0, H);
    barzakhG.addColorStop(0, "rgba(236, 252, 255, 0)");
    barzakhG.addColorStop(0.18, "rgba(236, 252, 255, 0.88)");
    barzakhG.addColorStop(1, "rgba(236, 252, 255, 0.96)");
    ctx.strokeStyle = barzakhG;
    ctx.lineWidth = 14 * pulse;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let y = 340; y <= H; y += 24) {
      const bx = W * 0.5 + Math.sin(y * 0.0065 - tSec * 2.1) * 68 + Math.cos(y * 0.013 + tSec * 1.4) * 26;
      if (y === 340) ctx.moveTo(bx, y);
      else ctx.lineTo(bx, y);
    }
    ctx.stroke();

    for (let c = 0; c < 18; c++) {
      const cy = 540 + c * 74;
      const bx = W * 0.5 + Math.sin(cy * 0.0065 - tSec * 2.1) * 68;
      const uDrift = ((((tSec * 70 + c * 35) % 160) + 160) % 160) / 160;
      const drift = uDrift * 160;
      const driftFade = Math.sin(uDrift * Math.PI);
      ctx.strokeStyle = `rgba(190, 250, 245, ${(0.38 * driftFade).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(bx - 40 - drift, cy);
      ctx.quadraticCurveTo(bx - 20 - drift * 0.5, cy - 14, bx - 16, cy);
      ctx.stroke();

      ctx.strokeStyle = `rgba(164, 206, 255, ${(0.38 * driftFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(bx + 40 + drift, cy + 18);
      ctx.quadraticCurveTo(bx + 20 + drift * 0.5, cy + 4, bx + 16, cy + 18);
      ctx.stroke();
    }

    // Smooth dark top atmospheric horizon veil protecting caption safe-zone y = 0..460
    const topVeil = ctx.createLinearGradient(0, 280, 0, 560);
    topVeil.addColorStop(0, "#040A16");
    topVeil.addColorStop(0.55, "rgba(4, 10, 22, 0.82)");
    topVeil.addColorStop(1, "rgba(4, 10, 22, 0)");
    ctx.fillStyle = topVeil;
    ctx.fillRect(0, 280, W, 280);

    ctx.restore();
    return;
  }

  if (worldId === "sabr_iznik_cobalt_arabesque_bloom") {
    fillSky(ctx, [
      [0, "#040D21"],
      [0.38, "#0A224E"],
      [0.76, "#0E396E"],
      [1, "#061633"],
    ]);
    ctx.save();

    // Tiled Iznik ceramic grid from y = 480..1860 with breathing golden & turquoise stars
    const cols = 3;
    const rows = 4;
    const startY = 520;
    const tileS = 310;
    const startX = (W - cols * tileS) * 0.5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = startX + c * tileS + tileS * 0.5;
        const cy = startY + r * tileS + tileS * 0.5;
        const wave = 0.5 + 0.5 * Math.sin(tSec * 2.2 - (r + c) * 0.75);

        ctx.strokeStyle = "rgba(122, 232, 224, 0.28)";
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - tileS * 0.46, cy - tileS * 0.46, tileS * 0.92, tileS * 0.92);

        ctx.fillStyle = `rgba(26, 158, 170, ${(0.32 + wave * 0.42).toFixed(3)})`;
        drawNPointStarPath(ctx, cx, cy, 8, 112 + wave * 12, 68, tSec * 0.22 + (r + c) * 0.2);
        ctx.fill();
        ctx.strokeStyle = "#F5CE74";
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // stylized coral-red & cream Iznik geometric petal accents
        ctx.fillStyle = "#D9534F";
        drawNPointStarPath(ctx, cx, cy, 4, 48 * pulse, 20, -tSec * 0.3);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ikhlas_seed_outweighs_boulder") {
    fillSky(ctx, [
      [0, "#060812"],
      [0.42, "#141A2E"],
      [0.80, "#2A2438"],
      [1, "#0D0F1A"],
    ]);
    ctx.save();

    const cx = W * 0.5;
    const fulcrumY = 820;
    // Left pan (glowing seed of Ikhlas) sinks heavier with blessing while right pan (dark boulder) rises!
    const tilt = 0.16 + Math.sin(tSec * 1.35) * 0.045 + progress01 * 0.08;

    // Monumental brass Mizan pillar & base
    ctx.fillStyle = "#C89D4C";
    ctx.fillRect(cx - 18, fulcrumY, 36, 760);
    ctx.beginPath();
    ctx.roundRect(cx - 190, 1560, 380, 54, 18);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, fulcrumY);
    ctx.rotate(-tilt); // counter-clockwise: left side goes DOWN (heavier!)
    ctx.fillStyle = "#E8C16D";
    ctx.fillRect(-350, -14, 700, 28);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const leftX = cx - Math.cos(tilt) * 320;
    const leftY = fulcrumY + Math.sin(tilt) * 320 + 280;
    const rightX = cx + Math.cos(tilt) * 320;
    const rightY = fulcrumY - Math.sin(tilt) * 320 + 280;

    // Huge jagged granite boulder resting inside right pan (drawn before front chains so chains never vanish!)
    const rockG = ctx.createLinearGradient(rightX - 90, rightY - 165, rightX + 90, rightY);
    rockG.addColorStop(0, "#64748B");
    rockG.addColorStop(0.55, "#475569");
    rockG.addColorStop(1, "#2D3748");
    ctx.fillStyle = rockG;
    ctx.beginPath();
    ctx.moveTo(rightX - 82, rightY);
    ctx.lineTo(rightX - 92, rightY - 105);
    ctx.lineTo(rightX - 30, rightY - 165);
    ctx.lineTo(rightX + 58, rightY - 145);
    ctx.lineTo(rightX + 88, rightY - 72);
    ctx.lineTo(rightX + 78, rightY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Chiseled shadow facet on right half of boulder
    ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
    ctx.beginPath();
    ctx.moveTo(rightX - 18, rightY - 155);
    ctx.lineTo(rightX + 58, rightY - 145);
    ctx.lineTo(rightX + 88, rightY - 72);
    ctx.lineTo(rightX + 78, rightY);
    ctx.lineTo(rightX + 8, rightY);
    ctx.closePath();
    ctx.fill();

    // Suspension chains & pans (drawn in front of boulder so both sides visibly hang from tilted brass beam)
    for (const [px, py, beamY] of [
      [leftX, leftY, fulcrumY + Math.sin(tilt) * 320],
      [rightX, rightY, fulcrumY - Math.sin(tilt) * 320],
    ]) {
      ctx.strokeStyle = "#E5C16E";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, beamY);
      ctx.lineTo(px - 102, py);
      ctx.moveTo(px, beamY);
      ctx.lineTo(px + 102, py);
      ctx.stroke();

      ctx.fillStyle = "#B88B3B";
      ctx.beginPath();
      ctx.arc(px, py, 110, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#E8C16D";
      ctx.fillRect(px - 110, py - 5, 220, 10);
    }

    // Tiny radiant golden seed of sincerity on left pan with massive warm aura
    const seedGlow = ctx.createRadialGradient(leftX, leftY - 22, 6, leftX, leftY - 22, 220 * pulse);
    seedGlow.addColorStop(0, "rgba(255, 248, 198, 0.98)");
    seedGlow.addColorStop(0.4, "rgba(246, 196, 82, 0.45)");
    seedGlow.addColorStop(1, "rgba(246, 196, 82, 0)");
    ctx.fillStyle = seedGlow;
    ctx.beginPath();
    ctx.arc(leftX, leftY - 22, 220 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF8D6";
    ctx.beginPath();
    ctx.ellipse(leftX, leftY - 18, 16, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (worldId === "sabr_water_drop_carving_granite") {
    fillSky(ctx, [
      [0, "#050D14"],
      [0.40, "#0E2634"],
      [0.78, "#1B4654"],
      [1, "#0B1920"],
    ]);
    ctx.save();

    // Overhanging upper cavern ledge (below top caption zone, around y=510)
    ctx.fillStyle = "#12212B";
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(W, 470);
    ctx.lineTo(W, 610);
    ctx.quadraticCurveTo(W * 0.65, 580, W * 0.5, 650);
    ctx.quadraticCurveTo(W * 0.35, 580, 0, 620);
    ctx.closePath();
    ctx.fill();

    // Periodic crystal droplet falling from (W/2, 650) into carved granite basin at y=1380
    const cycle = (((tSec * 0.95) % 1) + 1) % 1;
    const basinY = 1380;
    if (cycle < 0.62) {
      const u = cycle / 0.62;
      const dy = 655 + u * u * (basinY - 655);
      // Smooth droplet formation at ledge (u in 0..0.12) and plunge at impact (u in 0.92..1)
      const dropFade =
        Math.sin(Math.min(1, u / 0.12) * Math.PI * 0.5) *
        Math.sin(Math.min(1, (1 - u) / 0.08) * Math.PI * 0.5);
      const dropScale = 0.55 + 0.45 * Math.min(1, u / 0.15);
      const dropG = ctx.createRadialGradient(W * 0.5, dy, 3, W * 0.5, dy, 48 * dropScale);
      dropG.addColorStop(0, `rgba(224, 252, 255, ${(0.96 * dropFade).toFixed(3)})`);
      dropG.addColorStop(1, "rgba(120, 226, 245, 0)");
      ctx.fillStyle = dropG;
      ctx.beginPath();
      ctx.arc(W * 0.5, dy, 48 * dropScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(232, 252, 255, ${dropFade.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, dy - 26 * dropScale);
      ctx.quadraticCurveTo(W * 0.5 + 18 * dropScale, dy + 6 * dropScale, W * 0.5, dy + 20 * dropScale);
      ctx.quadraticCurveTo(W * 0.5 - 18 * dropScale, dy + 6 * dropScale, W * 0.5, dy - 26 * dropScale);
      ctx.fill();
    }

    // Solid dark granite monolith carved with a glowing turquoise water hollow
    ctx.fillStyle = "#1E2A33";
    ctx.beginPath();
    ctx.moveTo(0, 1340);
    ctx.lineTo(310, 1340);
    ctx.quadraticCurveTo(W * 0.5, 1525, 770, 1340);
    ctx.lineTo(W, 1340);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    const waterG = ctx.createRadialGradient(W * 0.5, 1405, 14, W * 0.5, 1405, 240 * pulse);
    waterG.addColorStop(0, "rgba(165, 248, 255, 0.92)");
    waterG.addColorStop(0.55, "rgba(26, 162, 188, 0.72)");
    waterG.addColorStop(1, "rgba(16, 94, 118, 0.15)");
    ctx.fillStyle = waterG;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1395, 235, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Continuous 1-cycle impact ripple starting smoothly at impact (cycle=0.62) with 0 jump at cycle=0!
    const rippleU = (cycle - 0.62 + 1) % 1;
    const rippleEnv = Math.sin(Math.min(1, rippleU / 0.08) * Math.PI * 0.5) * (1 - rippleU);
    ctx.strokeStyle = `rgba(232, 252, 255, ${(rippleEnv * 0.85).toFixed(3)})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1395, 28 + rippleU * 195, 8 + rippleU * 44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ember_quenched_into_sprouts") {
    fillSky(ctx, [
      [0, "#080C14"],
      [0.42, "#182430"],
      [0.78, "#263D38"],
      [1, "#101C18"],
    ]);
    ctx.save();
    const groundY = 1430;
    const cool01 = Math.min(1, Math.max(0, 0.25 + progress01 * 0.7));

    // Gentle silver rain falling across the scene with smooth vertical edge fade
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 30; r++) {
      const rx = seeded01(seed, r * 2) * W;
      const uY = ((((seeded01(seed, r * 2 + 1) * 950 + tSec * 520) % 950) + 950) % 950) / 950;
      const ry = 480 + uY * 950;
      const rFade = Math.sin(uY * Math.PI);
      ctx.strokeStyle = `rgba(196, 234, 252, ${(0.46 * rFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 42);
      ctx.stroke();
    }

    ctx.fillStyle = "#16211D";
    ctx.fillRect(0, groundY, W, H - groundY);

    // Central dark volcanic stone bed shifting from fierce orange ember glow to cool emerald serenity
    const emberAlpha = Math.max(0.12, (1 - cool01 * 0.72) * (0.85 + 0.15 * Math.sin(tSec * 5.2)));
    const emberG = ctx.createRadialGradient(W * 0.5, groundY - 20, 14, W * 0.5, groundY - 20, 290);
    emberG.addColorStop(0, `rgba(255, 132, 48, ${emberAlpha.toFixed(3)})`);
    emberG.addColorStop(1, "rgba(255, 82, 24, 0)");
    ctx.fillStyle = emberG;
    ctx.beginPath();
    ctx.arc(W * 0.5, groundY - 20, 290, 0, Math.PI * 2);
    ctx.fill();

    // Grounded bed of dark volcanic charcoal stones along groundY
    for (const [cx, cw, ch] of [
      [390, 88, 38],
      [475, 110, 48],
      [560, 116, 52],
      [645, 96, 42],
    ]) {
      ctx.fillStyle = "#1E2428";
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 4, cw * 0.5, ch * 0.5, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
    }

    // Soft radial steam wisps rising organically (smooth onset/decay, 0 u=0 pop)
    for (let s = 0; s < 8; s++) {
      const u = (((tSec * 0.38 + s * 0.125) % 1) + 1) % 1;
      const sx = W * 0.5 + (s - 3.5) * 42 + Math.sin(tSec * 1.8 + s) * 26;
      const sy = groundY - 35 - u * 430;
      const sr = 42 + u * 86;
      const steamEnv = Math.sin(Math.min(1, u / 0.16) * Math.PI * 0.5) * (1 - u);
      const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
      sg.addColorStop(0, `rgba(226, 242, 248, ${(steamEnv * 0.30).toFixed(3)})`);
      sg.addColorStop(1, "rgba(226, 242, 248, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fresh emerald shoots sprouting around the cooled stone bed
    const sproutGrowth = 0.45 + 0.55 * cool01;
    for (const [sx, hMax, lean] of [
      [350, 150, -18],
      [465, 195, -10],
      [540, 230, 6],
      [625, 185, 14],
      [730, 145, 20],
    ]) {
      const sh = hMax * sproutGrowth;
      const sway = Math.sin(tSec * 2.1 + sx) * 8;
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, groundY + 6);
      ctx.quadraticCurveTo(sx + lean * 0.5, groundY - sh * 0.5, sx + lean + sway, groundY - sh);
      ctx.stroke();

      ctx.fillStyle = "#6EE7B7";
      ctx.beginPath();
      ctx.ellipse(sx + lean + sway - 18, groundY - sh + 12, 22, 10, -0.45, 0, Math.PI * 2);
      ctx.ellipse(sx + lean + sway + 18, groundY - sh + 4, 22, 10, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_labyrinth_lowering_straight_path") {
    fillSky(ctx, [
      [0, "#060916"],
      [0.38, "#162447"],
      [0.72, "#9E6B43"],
      [0.84, "#FFD27D"],
      [1, "#141824"],
    ]);
    ctx.save();
    const horizonY = 1080;

    // Radiant golden horizon sun glow at vanishing point
    const sunG = ctx.createRadialGradient(W * 0.5, horizonY, 18, W * 0.5, horizonY, 380 * pulse);
    sunG.addColorStop(0, "rgba(255, 244, 192, 0.96)");
    sunG.addColorStop(0.45, "rgba(245, 184, 88, 0.42)");
    sunG.addColorStop(1, "rgba(245, 184, 88, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(W * 0.5, horizonY, 380 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#121726";
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Luminous straight golden path converging to horizon center (Sirat / clarity)
    const pathG = ctx.createLinearGradient(W * 0.5, horizonY, W * 0.5, H);
    pathG.addColorStop(0, "#FFF3B8");
    pathG.addColorStop(1, "#D99B38");
    ctx.fillStyle = pathG;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 26, horizonY);
    ctx.lineTo(W * 0.5 + 26, horizonY);
    ctx.lineTo(W * 0.5 + 280, H);
    ctx.lineTo(W * 0.5 - 280, H);
    ctx.closePath();
    ctx.fill();

    // Dark stone maze barriers smoothly sinking into the earth over time
    const sink = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 1.15 + progress01 * 2.2));
    for (let row = 0; row < 4; row++) {
      const ry = 1180 + row * 155;
      const wallH = Math.max(18, (210 - row * 18) * (1 - sink * 0.72));
      ctx.fillStyle = row % 2 === 0 ? "#232B3E" : "#1B2233";
      ctx.fillRect(40, ry - wallH, 320 - row * 24, wallH);
      ctx.fillRect(W - 360 + row * 24, ry - wallH, 320 - row * 24, wallH);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_khatam_16star_dome_oculus") {
    fillSky(ctx, [
      [0, "#040812"],
      [0.5, "#0B1B2E"],
      [1, "#07101C"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 920;

    // 8 rotating volumetric shafts of amber & emerald daylight pouring down from dome oculus
    for (let b = 0; b < 8; b++) {
      const ang = tSec * 0.18 + (b * Math.PI) / 4;
      const bx = cx + Math.cos(ang) * 440;
      const rayG = ctx.createLinearGradient(cx, cy, bx, H);
      rayG.addColorStop(0, b % 2 === 0 ? "rgba(255, 224, 142, 0.34)" : "rgba(110, 231, 183, 0.26)");
      rayG.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(cx - 45, cy);
      ctx.lineTo(cx + 45, cy);
      ctx.lineTo(bx + 150, H);
      ctx.lineTo(bx - 150, H);
      ctx.closePath();
      ctx.fill();
    }

    // Concentric 16-pointed Khatam geometric dome rings
    const rings: Array<[number, number, string]> = [
      [430, 345, "#133554"],
      [325, 255, "#1A566E"],
      [225, 172, "#248288"],
      [130, 95, "#F6D483"],
    ];
    for (let idx = 0; idx < rings.length; idx++) {
      const [ro, ri, col] = rings[idx];
      const dir = idx % 2 === 0 ? 1 : -1;
      ctx.fillStyle = col;
      drawNPointStarPath(ctx, cx, cy, 16, ro * pulse, ri, tSec * 0.14 * dir);
      ctx.fill();
      ctx.strokeStyle = "#F5C96B";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_clockwork_melting_into_dunes") {
    fillSky(ctx, [
      [0, "#080912"],
      [0.42, "#1E192A"],
      [0.76, "#7C4D32"],
      [1, "#2A1A10"],
    ]);
    ctx.save();

    // Rotating tarnished brass clockwork wheels in upper-middle sky
    const drawGear = (gx: number, gy: number, r: number, teeth: number, rot: number, col: string) => {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      drawNPointStarPath(ctx, 0, 0, teeth, r + 18, r - 6, 0);
      ctx.fill();
      ctx.fillStyle = "#181422";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawGear(360, 820, 145, 14, tSec * 0.55, "#9A723C");
    drawGear(655, 770, 180, 18, -tSec * 0.42, "#C2924C");
    drawGear(520, 1020, 125, 12, tSec * 0.72, "#DDA95E");

    // Falling golden sand streams dissolving off the lower gear rims into sweeping dunes (smooth edge fade)
    for (let s = 0; s < 36; s++) {
      const sx = 240 + seeded01(seed, s * 2) * 600;
      const uY = ((((seeded01(seed, s * 2 + 1) * 480 + tSec * (160 + (s % 5) * 28)) % 480) + 480) % 480) / 480;
      const sy = 960 + uY * 480;
      const sandFade = Math.sin(uY * Math.PI);
      ctx.fillStyle = `rgba(246, 204, 118, ${(0.78 * sandFade).toFixed(3)})`;
      ctx.fillRect(sx, sy, 4, 18);
    }

    // Wind-swept golden desert dunes below y=1320
    for (let d = 0; d < 3; d++) {
      const dy = 1340 + d * 135;
      ctx.fillStyle = d === 0 ? "#D49B4B" : d === 1 ? "#B07A34" : "#7C5222";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 40) {
        const y = dy + Math.sin(x * 0.007 + tSec * 0.9 + d * 2) * 44;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_abyssal_crystal_geode_rays") {
    // Hidden sincere good deed: radiant crystal geode core inside dark basalt rock on deep ocean floor
    fillSky(ctx, [
      [0, "#020A16"],
      [0.45, "#06223A"],
      [0.82, "#0A3A58"],
      [1, "#041524"],
    ]);
    ctx.save();

    // Piercing ocean surface sunbeams fading softly from y=140 down onto the hidden crystal geode
    for (let b = -2; b <= 2; b++) {
      const topX = W * 0.5 + b * 140;
      const sway = Math.sin(tSec * 0.8 + b) * 46;
      const rayG = ctx.createLinearGradient(topX, 140, W * 0.5 + sway, 1460);
      rayG.addColorStop(0, "rgba(156, 236, 255, 0)");
      rayG.addColorStop(0.32, "rgba(156, 236, 255, 0.22)");
      rayG.addColorStop(1, "rgba(156, 236, 255, 0)");
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(topX - 42, 140);
      ctx.lineTo(topX + 42, 140);
      ctx.lineTo(W * 0.5 + sway + 160, 1520);
      ctx.lineTo(W * 0.5 + sway - 160, 1520);
      ctx.closePath();
      ctx.fill();
    }

    // Seabed basalt ridge & split dark geode shell
    ctx.fillStyle = "#06121E";
    ctx.fillRect(0, 1430, W, H - 1430);

    const gx = W * 0.5;
    const gy = 1360;
    const coreGlow = ctx.createRadialGradient(gx, gy - 40, 16, gx, gy - 40, 310 * pulse);
    coreGlow.addColorStop(0, "rgba(255, 252, 224, 0.98)");
    coreGlow.addColorStop(0.42, "rgba(116, 240, 232, 0.52)");
    coreGlow.addColorStop(1, "rgba(116, 240, 232, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(gx, gy - 40, 310 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Outer split dark basalt halves
    ctx.fillStyle = "#162432";
    ctx.beginPath();
    ctx.arc(gx - 34, gy, 210, Math.PI * 0.55, Math.PI * 1.42, false);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + 34, gy, 210, -Math.PI * 0.42, Math.PI * 0.45, false);
    ctx.closePath();
    ctx.fill();

    // Faceted luminous quartz crystal spires inside geode
    const spires: Array<[number, number, number]> = [
      [-48, 130, -0.22],
      [-16, 175, -0.06],
      [18, 165, 0.08],
      [52, 122, 0.24],
    ];
    for (const [dx, sh, rot] of spires) {
      ctx.save();
      ctx.translate(gx + dx, gy + 30);
      ctx.rotate(rot);
      ctx.fillStyle = "#E6FFFA";
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-12, -sh);
      ctx.lineTo(0, -sh - 28);
      ctx.lineTo(12, -sh);
      ctx.lineTo(18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_unfurling_kufic_parchment_light") {
    fillSky(ctx, [
      [0, "#08070C"],
      [0.45, "#1E1620"],
      [1, "#120D14"],
    ]);
    ctx.save();

    const openSpan = 210 + 185 * (0.45 + 0.55 * Math.sin(tSec * 0.9 + progress01 * 1.4));
    const cy = 1080;

    // Warm golden aura behind unfurling scroll
    const aura = ctx.createRadialGradient(W * 0.5, cy, 30, W * 0.5, cy, 420 * pulse);
    aura.addColorStop(0, "rgba(255, 224, 146, 0.62)");
    aura.addColorStop(1, "rgba(255, 224, 146, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(W * 0.5, cy, 420 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Parchment sheet & twin turned wooden scroll rollers
    ctx.fillStyle = "#F4E4C4";
    ctx.fillRect(W * 0.5 - openSpan, cy - 230, openSpan * 2, 460);
    ctx.strokeStyle = "#C8963E";
    ctx.lineWidth = 8;
    ctx.strokeRect(W * 0.5 - openSpan + 22, cy - 206, openSpan * 2 - 44, 412);

    // Abstract geometric Kufic gold bars illuminating across the parchment
    ctx.fillStyle = "#8C5820";
    for (let row = 0; row < 5; row++) {
      const ry = cy - 145 + row * 68;
      const lineW = Math.max(40, openSpan * 1.55);
      ctx.fillRect(W * 0.5 - lineW * 0.5, ry, lineW * 0.58, 16);
      ctx.fillStyle = "#D49B38";
      ctx.fillRect(W * 0.5 + lineW * 0.14, ry, lineW * 0.34, 16);
      ctx.fillStyle = "#8C5820";
    }

    for (const rx of [W * 0.5 - openSpan, W * 0.5 + openSpan]) {
      ctx.fillStyle = "#5C381E";
      ctx.beginPath();
      ctx.roundRect(rx - 22, cy - 270, 44, 540, 18);
      ctx.fill();
      ctx.fillStyle = "#E2B45A";
      ctx.fillRect(rx - 14, cy - 295, 28, 28);
      ctx.fillRect(rx - 14, cy + 268, 28, 28);
    }

    // Rising golden sparks ascending from the illuminated record (smooth onset & decay)
    for (let m = 0; m < 22; m++) {
      const u = (((tSec * 0.5 + m * 0.09) % 1) + 1) % 1;
      const mx = W * 0.5 + (seeded01(seed, m) - 0.5) * openSpan * 1.7;
      const my = cy - 120 - u * 440;
      const sparkEnv = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * (1 - u);
      ctx.fillStyle = `rgba(255, 234, 164, ${(sparkEnv * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_parting_storm_corridor_sea") {
    fillSky(ctx, [
      [0, "#050912"],
      [0.36, "#16243B"],
      [0.64, "#F2C16D"],
      [0.80, "#1D496E"],
      [1, "#08182B"],
    ]);
    ctx.save();

    const gap = 150 + 110 * (0.5 + 0.5 * Math.sin(tSec * 0.95)) + progress01 * 70;

    // Brilliant cathedral shaft of golden light fading softly from y=220 down onto the sea
    const corridor = ctx.createLinearGradient(W * 0.5, 220, W * 0.5, 1540);
    corridor.addColorStop(0, "rgba(255, 242, 186, 0)");
    corridor.addColorStop(0.28, "rgba(255, 242, 186, 0.84)");
    corridor.addColorStop(0.72, "rgba(248, 194, 96, 0.44)");
    corridor.addColorStop(1, "rgba(248, 194, 96, 0.08)");
    ctx.fillStyle = corridor;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - gap * 0.55, 220);
    ctx.lineTo(W * 0.5 + gap * 0.55, 220);
    ctx.lineTo(W * 0.5 + gap * 1.65, 1620);
    ctx.lineTo(W * 0.5 - gap * 1.65, 1620);
    ctx.closePath();
    ctx.fill();

    // Parting dark cobalt storm cloud banks on left & right
    ctx.fillStyle = "#111B2E";
    for (let i = 0; i < 5; i++) {
      const r = 165 - i * 12;
      ctx.beginPath();
      ctx.arc(W * 0.5 - gap - i * 85, 620 + (i % 2) * 70, r, 0, Math.PI * 2);
      ctx.arc(W * 0.5 + gap + i * 85, 620 + ((i + 1) % 2) * 70, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rolling ocean swells with golden light path down the center
    for (let w = 0; w < 6; w++) {
      const wy = 1190 + w * 125;
      ctx.fillStyle = w % 2 === 0 ? "#103354" : "#0B243D";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const y = wy + Math.sin(x * 0.013 + tSec * (2.3 + w * 0.35) + w) * 26;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 232, 162, 0.72)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 120 - w * 26, wy + 8);
      ctx.lineTo(W * 0.5 + 120 + w * 26, wy + 8);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 24) sabr_terraced_water_cascades_garden — Symmetrical Islamic Chahar-Bagh stepped turquoise cascades
  fillSky(ctx, [
    [0, "#051018"],
    [0.36, "#0E2D3A"],
    [0.72, "#1C5A68"],
    [1, "#0B2228"],
  ]);
  ctx.save();

  // Flanking cypress silhouettes along formal garden terraces
  for (const side of [-1, 1]) {
    for (let t = 0; t < 4; t++) {
      const tx = W * 0.5 + side * (290 + t * 52);
      const ty = 780 + t * 195;
      const sway = Math.sin(tSec * 1.4 + t) * 6;
      ctx.fillStyle = t % 2 === 0 ? "#0D2B24" : "#133B31";
      ctx.beginPath();
      ctx.moveTo(tx - 44, ty + 230);
      ctx.quadraticCurveTo(tx - 32, ty + 40, tx + sway, ty - 95);
      ctx.quadraticCurveTo(tx + 32, ty + 40, tx + 44, ty + 230);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 4 stepped white-marble & turquoise-water cascade terraces descending in perspective
  for (let step = 0; step < 4; step++) {
    const topY = 820 + step * 245;
    const halfW = 145 + step * 68;
    ctx.fillStyle = "#E6DFD1";
    ctx.fillRect(W * 0.5 - halfW - 22, topY, (halfW + 22) * 2, 235);

    const poolG = ctx.createLinearGradient(0, topY, 0, topY + 235);
    poolG.addColorStop(0, "#38BDF8");
    poolG.addColorStop(0.5, "#1498A8");
    poolG.addColorStop(1, "#0E6B7C");
    ctx.fillStyle = poolG;
    ctx.fillRect(W * 0.5 - halfW, topY + 16, halfW * 2, 215);

    // Animated white-water waterfall curtain spilling smoothly over each marble lip (0 wrap pop)
    for (let s = -4; s <= 4; s++) {
      const sx = W * 0.5 + s * (halfW * 0.2);
      for (let phaseIdx = 0; phaseIdx < 2; phaseIdx++) {
        const uF = ((((tSec * 1.65 + s * 0.13 + step * 0.27 + phaseIdx * 0.5) % 1) + 1) % 1);
        const foamFade = Math.sin(uF * Math.PI);
        const fy = topY + 16 + uF * 118;
        ctx.strokeStyle = `rgba(232, 252, 255, ${(0.82 * foamFade).toFixed(3)})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(sx, fy);
        ctx.lineTo(sx, fy + 68);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
