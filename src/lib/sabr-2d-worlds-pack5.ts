/**
 * SABR 2D LIVING WORLDS — PACK 5 (+24 Signature 60fps Salafi Halal Worlds -> 136 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (zero-slip IK walk, salah, wudu, sadaqah, qalam reflection, mushaf,
 *        hospitality, olive planting, horizon contemplation) when `beat.action !== "symbolic_only"`,
 *        and automatically clearing to 0 human figures when `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Stream Polishing Raw Gem, Anvil Sparks of Sabr,
 *        Crystal Prism Splitting Furqan Rays, Wax-Sealed Scroll Releasing Light, Parched Riverbed
 *        Revived with Emerald Sprouts, Restless Pendulum Stilling into Sakina, Rust Dissolving off
 *        Polished Girih Heart-Shield, Single Lantern Kindling a Hundred Lamps, Wind Winnowing Chaff
 *        from Golden Grain, Frost Wall Thawing into Sunlit Arch, Concentric Qibla Mosaic Aligning,
 *        Desert Mirage Fading Before True Stone Wellspring).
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

export type Sabr2DPack5CharacterWorldId =
  | "sabr_caravanserai_courtyard_arch_well"
  | "sabr_cedar_observatory_roof_terrace"
  | "sabr_granada_myrtle_reflecting_pool"
  | "sabr_bosporus_stone_pier_mist_lanterns"
  | "sabr_terraced_fig_orchard_stone_wall"
  | "sabr_covered_souq_sunbeam_vault"
  | "sabr_highland_meadow_wooden_footbridge"
  | "sabr_courtyard_olive_press_stone_hearth"
  | "sabr_sandstone_canyon_oasis_walkway"
  | "sabr_snowy_pine_sanctuary_steps"
  | "sabr_wooden_veranda_rain_garden"
  | "sabr_sunrise_causeway_sea_arch";

export type Sabr2DPack5SymbolicWorldId =
  | "sabr_raw_gem_polished_by_stream"
  | "sabr_iron_forged_sparks_anvil_dawn"
  | "sabr_prism_splitting_darkness_golden_rays"
  | "sabr_sealed_scroll_wax_breaking_light"
  | "sabr_dry_riverbed_flooding_emerald_life"
  | "sabr_pendulum_stilling_into_sakina"
  | "sabr_rust_peeling_off_polished_heart_shield"
  | "sabr_single_lantern_kindling_hundred_lamps"
  | "sabr_wind_winnowing_chaff_from_golden_grain"
  | "sabr_ice_wall_thawing_into_spring_arch"
  | "sabr_compass_rose_mosaic_aligning_zenith"
  | "sabr_mirage_fading_before_true_wellspring";

export type Sabr2DPack5WorldId =
  | Sabr2DPack5CharacterWorldId
  | Sabr2DPack5SymbolicWorldId;

export const SABR_2D_PACK5_CHARACTER_WORLDS: readonly Sabr2DPack5CharacterWorldId[] = [
  "sabr_caravanserai_courtyard_arch_well",
  "sabr_cedar_observatory_roof_terrace",
  "sabr_granada_myrtle_reflecting_pool",
  "sabr_bosporus_stone_pier_mist_lanterns",
  "sabr_terraced_fig_orchard_stone_wall",
  "sabr_covered_souq_sunbeam_vault",
  "sabr_highland_meadow_wooden_footbridge",
  "sabr_courtyard_olive_press_stone_hearth",
  "sabr_sandstone_canyon_oasis_walkway",
  "sabr_snowy_pine_sanctuary_steps",
  "sabr_wooden_veranda_rain_garden",
  "sabr_sunrise_causeway_sea_arch",
] as const;

export const SABR_2D_PACK5_SYMBOLIC_WORLDS: readonly Sabr2DPack5SymbolicWorldId[] = [
  "sabr_raw_gem_polished_by_stream",
  "sabr_iron_forged_sparks_anvil_dawn",
  "sabr_prism_splitting_darkness_golden_rays",
  "sabr_sealed_scroll_wax_breaking_light",
  "sabr_dry_riverbed_flooding_emerald_life",
  "sabr_pendulum_stilling_into_sakina",
  "sabr_rust_peeling_off_polished_heart_shield",
  "sabr_single_lantern_kindling_hundred_lamps",
  "sabr_wind_winnowing_chaff_from_golden_grain",
  "sabr_ice_wall_thawing_into_spring_arch",
  "sabr_compass_rose_mosaic_aligning_zenith",
  "sabr_mirage_fading_before_true_wellspring",
] as const;

export const SABR_2D_PACK5_WORLDS: readonly Sabr2DPack5WorldId[] = [
  ...SABR_2D_PACK5_CHARACTER_WORLDS,
  ...SABR_2D_PACK5_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack5World(id: string): id is Sabr2DPack5WorldId {
  return (SABR_2D_PACK5_WORLDS as readonly string[]).includes(id);
}

export interface Pack5BeatActorContext {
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

function wrap01(v: number): number {
  return ((v % 1) + 1) % 1;
}

function cycleBell(u01: number): number {
  const s = Math.sin(Math.max(0, Math.min(1, u01)) * Math.PI);
  return s * s;
}

function smootherstep01(v: number): number {
  const t = v < 0 ? 0 : v > 1 ? 1 : v;
  return t * t * t * (t * (t * 6 - 15) + 10);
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
  // True rigid-body pendulum arc + subtle harmonic breeze flutter
  const effLen = Math.max(40, cordLen);
  const maxTheta = Math.min(0.11, (11 * scale) / effLen);
  const theta =
    Math.sin(tSec * 1.55 + phase) * maxTheta +
    Math.sin(tSec * 3.1 + phase * 1.7) * maxTheta * 0.16;
  const lx = x + Math.sin(theta) * effLen;
  const ly = topY + Math.cos(theta) * effLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.4 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  ctx.translate(lx, ly);
  ctx.rotate(-theta * 0.72);

  const glowR = 140 * scale * (1 + Math.sin(tSec * 2.7 + phase) * 0.08);
  const g = ctx.createRadialGradient(0, 36 * scale, 6, 0, 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 234, 166, 0.88)");
  g.addColorStop(0.46, "rgba(245, 182, 78, 0.34)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Hexagonal mosque brass lantern (strictly architectural, 0 Aladdin spout!)
  ctx.fillStyle = "#281D13";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(24 * scale, 18 * scale);
  ctx.lineTo(20 * scale, 62 * scale);
  ctx.lineTo(0, 78 * scale);
  ctx.lineTo(-20 * scale, 62 * scale);
  ctx.lineTo(-24 * scale, 18 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE8A2";
  ctx.fillRect(-11 * scale, 22 * scale, 22 * scale, 34 * scale);
  ctx.strokeStyle = "#D9B15F";
  ctx.lineWidth = 2.4 * scale;
  ctx.strokeRect(-11 * scale, 22 * scale, 22 * scale, 34 * scale);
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

function drawPack5Hero(
  ctx: any,
  beat: Pack5BeatActorContext | undefined,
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

  // Feathered radial contact shadow that responds smoothly to stride lift (0% hard oval edge)
  const strideLift = walkCycle !== undefined ? 0.5 - 0.5 * Math.cos(walkCycle * 2) : 0;
  const shadowRx = 78 * stage.scale * (1 - strideLift * 0.08);
  const shadowRy = 16 * stage.scale * (1 - strideLift * 0.06);
  ctx.save();
  const shGrad = ctx.createRadialGradient(
    actorX,
    stage.floorY + 4,
    8 * stage.scale,
    actorX,
    stage.floorY + 4,
    shadowRx,
  );
  shGrad.addColorStop(0, `rgba(4, 8, 16, ${(0.48 - strideLift * 0.06).toFixed(3)})`);
  shGrad.addColorStop(0.65, "rgba(4, 8, 16, 0.22)");
  shGrad.addColorStop(1, "rgba(4, 8, 16, 0)");
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(actorX, stage.floorY + 4, shadowRx, shadowRy, 0, 0, Math.PI * 2);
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

export function renderSabr2DPack5World(
  ctx: any,
  worldId: Sabr2DPack5WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 131,
  beat?: Pack5BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_caravanserai_courtyard_arch_well") {
    // Historic Silk-Road stone caravanserai courtyard at twilight with 2-tier arcades & glowing well
    fillSky(ctx, [
      [0, "#050916"],
      [0.32, "#131F3D"],
      [0.58, "#3B3154"],
      [0.78, "#C77D48"],
      [1, "#16121A"],
    ]);
    ctx.save();
    const floorY = 1438;

    // Twinkling twilight stars & drifting golden desert haze ribbon
    for (let i = 0; i < 34; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 90 + seeded01(seed, i * 2 + 1) * 560;
      const tw = 0.35 + 0.65 * Math.sin(tSec * 2.1 + i * 1.4);
      ctx.fillStyle = `rgba(255, 240, 200, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    const hazeX = W * 0.5 + Math.sin(tSec * 0.95) * 140;
    const hazeG = ctx.createRadialGradient(hazeX, 820, 30, hazeX, 820, 460 * pulse);
    hazeG.addColorStop(0, "rgba(255, 206, 128, 0.46)");
    hazeG.addColorStop(1, "rgba(255, 206, 128, 0)");
    ctx.fillStyle = hazeG;
    ctx.fillRect(0, 440, W, 760);

    // Two-story sandstone caravanserai gallery wall
    ctx.fillStyle = "#2A2126";
    ctx.fillRect(0, 690, W, floorY - 690);
    ctx.fillStyle = "#3B2E31";
    ctx.fillRect(0, 680, W, 24);
    ctx.fillRect(0, 1030, W, 22);

    // Upper & lower pointed archways with warm amber niche glow
    for (let a = 0; a < 4; a++) {
      const cx = 135 + a * 270;
      // Upper gallery arch
      ctx.fillStyle = "#171219";
      drawPointedArchCutout(ctx, cx, 1030, 82, 245);
      ctx.fill();
      const upGlow = 0.42 + 0.25 * Math.sin(tSec * 1.9 + a);
      ctx.fillStyle = `rgba(248, 188, 96, ${upGlow.toFixed(3)})`;
      drawPointedArchCutout(ctx, cx, 1030, 52, 165);
      ctx.fill();

      // Lower arcade arch
      ctx.fillStyle = "#141016";
      drawPointedArchCutout(ctx, cx, floorY, 94, 325);
      ctx.fill();
      drawHangingBrassLantern(ctx, cx, 1125, 70, 0.72, tSec, a * 1.1);
    }

    // Courtyard flagstone floor
    ctx.fillStyle = "#1B161E";
    ctx.fillRect(0, floorY, W, H - floorY);

    // Stone octagonal wellhead on right side with shimmering water reflection & rising light motes
    const wx = 755;
    ctx.fillStyle = "#483A3B";
    ctx.fillRect(wx - 125, floorY - 110, 250, 116);
    ctx.fillStyle = "#63504F";
    ctx.fillRect(wx - 138, floorY - 126, 276, 24);
    // Wooden crossbeam frame
    ctx.fillStyle = "#2E2018";
    ctx.fillRect(wx - 108, floorY - 320, 18, 200);
    ctx.fillRect(wx + 90, floorY - 320, 18, 200);
    ctx.fillRect(wx - 122, floorY - 334, 244, 22);

    // Animated golden-turquoise light rising from the well water
    const wellBeam = ctx.createLinearGradient(wx, floorY - 126, wx, floorY - 460);
    wellBeam.addColorStop(0, "rgba(116, 232, 224, 0.52)");
    wellBeam.addColorStop(1, "rgba(116, 232, 224, 0)");
    ctx.fillStyle = wellBeam;
    ctx.beginPath();
    ctx.moveTo(wx - 92, floorY - 126);
    ctx.lineTo(wx + 92, floorY - 126);
    ctx.lineTo(wx + 150 + Math.sin(tSec * 1.6) * 24, floorY - 460);
    ctx.lineTo(wx - 150 + Math.sin(tSec * 1.6) * 24, floorY - 460);
    ctx.closePath();
    ctx.fill();

    for (let m = 0; m < 16; m++) {
      const u = wrap01(tSec * 0.48 + m / 16);
      const mx = wx + Math.sin(u * 7 + m) * 75;
      const my = floorY - 130 - u * 380;
      const alpha = 0.85 * Math.sin(u * Math.PI) * (1 - u * 0.35);
      if (alpha < 0.005) continue;
      ctx.fillStyle = `rgba(182, 248, 240, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 370,
      floorY: floorY + 18,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
      minX: 180,
      maxX: 560,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cedar_observatory_roof_terrace") {
    // Classical Islamic astronomer's roof terrace beneath rotating starry celestial arcs
    fillSky(ctx, [
      [0, "#040817"],
      [0.42, "#0B1B3D"],
      [0.76, "#183766"],
      [1, "#0C1324"],
    ]);
    ctx.save();
    const floorY = 1435;

    // Rotating concentric celestial star-trail arcs around celestial pole
    const poleX = 560;
    const poleY = 740;
    for (let r = 0; r < 7; r++) {
      const rad = 110 + r * 68;
      const startA = tSec * (0.38 - r * 0.03) + r * 0.9;
      ctx.strokeStyle =
        r % 2 === 0 ? "rgba(255, 226, 152, 0.42)" : "rgba(142, 214, 255, 0.34)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(poleX, poleY, rad, startA, startA + 1.55);
      ctx.stroke();

      const tipX = poleX + Math.cos(startA + 1.55) * rad;
      const tipY = poleY + Math.sin(startA + 1.55) * rad;
      ctx.fillStyle = "#FFF5CC";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweeping silver-blue high-altitude mist bands
    for (let c = 0; c < 3; c++) {
      const shift = Math.sin(tSec * (0.9 + c * 0.3) + c * 2) * 150;
      const cy = 980 + c * 110;
      const cg = ctx.createLinearGradient(0, cy - 40, 0, cy + 40);
      cg.addColorStop(0, "rgba(164, 206, 255, 0)");
      cg.addColorStop(0.5, "rgba(164, 206, 255, 0.18)");
      cg.addColorStop(1, "rgba(164, 206, 255, 0)");
      ctx.fillStyle = cg;
      ctx.fillRect(-120 + shift, cy - 40, W + 240, 80);
    }

    // Monumental brass mural quadrant instrument mounted on right stone pedestal
    const qx = 760;
    const qy = floorY - 120;
    ctx.fillStyle = "#26324A";
    ctx.fillRect(qx - 110, qy, 220, 120);
    ctx.strokeStyle = "#E5B95C";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(qx - 90, qy - 240, 240, 0, Math.PI * 0.5);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(qx - 90, qy - 240);
    ctx.lineTo(qx - 90, qy);
    ctx.lineTo(qx + 150, qy);
    ctx.stroke();

    // Animated sighting alidade arm locking onto star altitude
    const sightAng = 0.25 + (0.5 + 0.5 * Math.sin(tSec * 1.4)) * 0.92;
    ctx.strokeStyle = "#FFE596";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(qx - 90, qy - 240);
    ctx.lineTo(
      qx - 90 + Math.cos(sightAng) * 250,
      qy - 240 + Math.sin(sightAng) * 250,
    );
    ctx.stroke();

    // Carved stone roof parapet & cedar terrace deck
    ctx.fillStyle = "#182238";
    ctx.fillRect(0, floorY - 96, W, 20);
    for (let p = 40; p < W; p += 110) {
      ctx.fillRect(p, floorY - 96, 22, 96);
    }
    ctx.fillStyle = "#1D1614";
    ctx.fillRect(0, floorY, W, H - floorY);

    // Grounded cedar pergola post & overhanging timber beam anchoring the hanging brass lantern
    ctx.fillStyle = "#2E1F16";
    ctx.fillRect(46, 468, 34, floorY - 468);
    ctx.fillRect(0, 468, 250, 26);
    ctx.strokeStyle = "#4A3425";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(80, 560);
    ctx.lineTo(155, 494);
    ctx.stroke();

    drawHangingBrassLantern(ctx, 180, 494, 136, 0.95, tSec, 0.6);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 390,
      floorY: floorY + 14,
      scale: 1.06,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
      minX: 190,
      maxX: 590,
    });
    drawTopCaptionProtectionVeil(ctx, "#040817", 0.55);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_granada_myrtle_reflecting_pool") {
    // Alhambra Court of the Myrtles — long emerald mirror canal, clipped hedges & slender colonnade
    fillSky(ctx, [
      [0, "#07121E"],
      [0.34, "#15364D"],
      [0.62, "#E0A45E"],
      [0.74, "#F7D38B"],
      [1, "#0D2426"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Far Andalusian pavilion facade with slender marble columns & scalloped arches
    ctx.fillStyle = "#2E2420";
    ctx.fillRect(150, 620, 780, 430);
    ctx.fillStyle = "#B85D3B";
    ctx.beginPath();
    ctx.moveTo(120, 625);
    ctx.lineTo(W * 0.5, 535);
    ctx.lineTo(960, 625);
    ctx.closePath();
    ctx.fill();

    for (let c = 0; c < 5; c++) {
      const acx = 240 + c * 150;
      ctx.fillStyle = "#161B22";
      drawPointedArchCutout(ctx, acx, 1050, 56, 250);
      ctx.fill();
      ctx.fillStyle = "#EFE5D4";
      ctx.fillRect(acx - 66, 860, 16, 190);
      if (c === 4) ctx.fillRect(acx + 50, 860, 16, 190);
    }

    // Diagonal golden sunlight shafts crossing pavilion smoothly from y=0
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const rayShift = Math.sin(tSec * 1.15) * 85;
    const beam = ctx.createLinearGradient(120 + rayShift, 0, 760 + rayShift, 1440);
    beam.addColorStop(0, "rgba(255, 232, 160, 0)");
    beam.addColorStop(0.35, "rgba(255, 232, 160, 0.32)");
    beam.addColorStop(1, "rgba(255, 232, 160, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(80 + rayShift, 0);
    ctx.lineTo(400 + rayShift, 0);
    ctx.lineTo(860 + rayShift, 1440);
    ctx.lineTo(420 + rayShift, 1440);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Cream marble courtyard deck
    ctx.fillStyle = "#CFC3B0";
    ctx.fillRect(0, 1050, W, H - 1050);
    ctx.fillStyle = "#201D1A";
    ctx.fillRect(0, floorY, W, H - floorY);

    // Perspective emerald reflecting pool in center + clipped dark-green myrtle hedges flanking it
    ctx.fillStyle = "#145A52";
    ctx.beginPath();
    ctx.moveTo(350, 1055);
    ctx.lineTo(730, 1055);
    ctx.lineTo(860, floorY);
    ctx.lineTo(220, floorY);
    ctx.closePath();
    ctx.fill();

    // Animated golden arch reflections shimmering across the emerald canal
    for (let w = 0; w < 12; w++) {
      const u = w / 11;
      const wy = 1075 + u * 345;
      const halfSpan = 165 + u * 125;
      const wave = Math.sin(tSec * 2.5 + w * 0.9) * 32;
      ctx.fillStyle = w % 2 === 0 ? "rgba(250, 218, 138, 0.38)" : "rgba(116, 234, 212, 0.28)";
      ctx.beginPath();
      ctx.roundRect(W * 0.5 + wave - halfSpan * 0.55, wy, halfSpan * 1.1, 12, 6);
      ctx.fill();
    }

    // Clipped myrtle hedges left & right
    ctx.fillStyle = "#18422B";
    ctx.beginPath();
    ctx.moveTo(210, 1055);
    ctx.lineTo(335, 1055);
    ctx.lineTo(205, floorY);
    ctx.lineTo(45, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(745, 1055);
    ctx.lineTo(870, 1055);
    ctx.lineTo(W - 45, floorY);
    ctx.lineTo(875, floorY);
    ctx.closePath();
    ctx.fill();

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 540,
      floorY: floorY + 22,
      scale: 1.05,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });
    drawTopCaptionProtectionVeil(ctx, "#07121E", 0.62);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_bosporus_stone_pier_mist_lanterns") {
    // Misty dawn waterfront stone quay with rolling slate-teal waves, distant domed skyline & pier lanterns
    fillSky(ctx, [
      [0, "#060E1A"],
      [0.38, "#162E48"],
      [0.64, "#3F677D"],
      [0.76, "#D8A46F"],
      [1, "#0B1B28"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Distant silhouette of domes & hills across the strait
    ctx.fillStyle = "#182D40";
    ctx.beginPath();
    ctx.moveTo(0, 1020);
    ctx.quadraticCurveTo(220, 930, 480, 995);
    ctx.quadraticCurveTo(780, 910, W, 990);
    ctx.lineTo(W, 1060);
    ctx.lineTo(0, 1060);
    ctx.closePath();
    ctx.fill();

    // Distant mosque dome & twin minarets across water
    ctx.beginPath();
    ctx.arc(690, 965, 74, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(592, 830, 14, 145);
    ctx.fillRect(774, 840, 14, 135);

    // Animated drifting silver-gold morning fog banks gliding across strait (span > W + 2*440 = zero edge pop)
    for (let f = 0; f < 4; f++) {
      const span = W + 920;
      const fu = wrap01((f * 360 + tSec * (46 + f * 12)) / span);
      const fx = fu * span - 460;
      const fy = 910 + f * 48;
      const mistA = 0.34 * Math.sin(fu * Math.PI);
      if (mistA < 0.005) continue;
      const fg = ctx.createLinearGradient(fx, fy, fx + 440, fy);
      fg.addColorStop(0, "rgba(235, 224, 204, 0)");
      fg.addColorStop(0.5, `rgba(235, 224, 204, ${mistA.toFixed(3)})`);
      fg.addColorStop(1, "rgba(235, 224, 204, 0)");
      ctx.fillStyle = fg;
      ctx.fillRect(fx, fy, 440, 56);
    }

    // Layered rolling strait swells between y=1040..floorY
    for (let w = 0; w < 5; w++) {
      const wy = 1065 + w * 78;
      ctx.fillStyle = w % 2 === 0 ? "#12384F" : "#0D2B3E";
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      for (let x = 0; x <= W; x += 54) {
        const y = wy + Math.sin(x * 0.012 + tSec * (1.8 + w * 0.3) + w) * (14 + w * 3);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Solid granite quay pier & timber mooring bollards + wrought-iron post lanterns
    ctx.fillStyle = "#1B2430";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#2E3B4B";
    ctx.fillRect(0, floorY - 20, W, 24);

    for (const px of [175, 885]) {
      ctx.fillStyle = "#1E2530";
      ctx.fillRect(px - 10, floorY - 410, 20, 410);
      drawHangingBrassLantern(ctx, px + 34, floorY - 405, 58, 0.86, tSec, px * 0.01);
      ctx.fillStyle = "#3E2C20";
      ctx.fillRect(px + 65, floorY - 82, 42, 82);
    }

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 470,
      floorY: floorY + 18,
      scale: 1.06,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "travel_tunic",
      minX: 250,
      maxX: 770,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_terraced_fig_orchard_stone_wall") {
    // Sunlit dry-stone hillside fig orchard at golden Asr with swaying canopy & falling amber leaves
    fillSky(ctx, [
      [0, "#0E1626"],
      [0.36, "#2A3E58"],
      [0.65, "#D98E4E"],
      [0.82, "#F6CA7E"],
      [1, "#221D16"],
    ]);
    ctx.save();
    const floorY = 1435;

    // Warm golden valley mist rolling in distance
    for (let h = 0; h < 3; h++) {
      const hy = 1040 + h * 95;
      ctx.fillStyle = h === 0 ? "#4D5E52" : h === 1 ? "#394B3E" : "#28382C";
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      for (let x = 0; x <= W; x += 90) {
        ctx.lineTo(x, hy + Math.sin(x * 0.006 + h * 1.9) * 48);
      }
      ctx.lineTo(W, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Sweeping golden Asr god-rays feathered smoothly from y=0 (zero horizontal cut!)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let r = 0; r < 3; r++) {
      const swayX = Math.sin(tSec * 1.1 + r * 1.5) * 90;
      const g = ctx.createLinearGradient(120 + r * 260 + swayX, 0, 420 + r * 260 + swayX, floorY);
      g.addColorStop(0, "rgba(255, 224, 146, 0)");
      g.addColorStop(0.32, "rgba(255, 224, 146, 0.28)");
      g.addColorStop(1, "rgba(255, 224, 146, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(40 + r * 280 + swayX, 0);
      ctx.lineTo(220 + r * 280 + swayX, 0);
      ctx.lineTo(520 + r * 250 + swayX, floorY);
      ctx.lineTo(260 + r * 250 + swayX, floorY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Dry-stone terrace retaining wall & grounded gnarled fig tree on right
    ctx.fillStyle = "#5C5044";
    ctx.fillRect(0, floorY - 115, W, 118);
    ctx.strokeStyle = "#3A3129";
    ctx.lineWidth = 4;
    for (let row = 0; row < 3; row++) {
      const ry = floorY - 82 + row * 34;
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(W, ry);
      ctx.stroke();
    }

    const sway = Math.sin(tSec * 1.65) * 18;
    ctx.fillStyle = "#3E2A1E";
    ctx.beginPath();
    ctx.moveTo(780, floorY);
    ctx.quadraticCurveTo(775, 1120, 735 + sway * 0.3, 920);
    ctx.lineTo(790 + sway * 0.3, 920);
    ctx.quadraticCurveTo(825, 1120, 836, floorY);
    ctx.closePath();
    ctx.fill();

    for (const [ox, oy, rad, col] of [
      [-95, -540, 138, "#264E33"],
      [45, -575, 152, "#326440"],
      [115, -480, 118, "#1F422B"],
      [-15, -465, 124, "#3D754B"],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(765 + ox + sway, floorY + oy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting sunlit orchard leaves (padded X + sine vertical fade = zero mid-screen pop)
    for (let l = 0; l < 18; l++) {
      const spanX = W + 80;
      const ux = wrap01(seeded01(seed, l * 2) - (tSec * (78 + (l % 4) * 22)) / spanX);
      const uy = wrap01(seeded01(seed, l * 2 + 1) + (tSec * (64 + (l % 3) * 18)) / 860);
      const lx = ux * spanX - 40;
      const ly = 560 + uy * 860;
      const la = cycleBell(uy);
      if (la < 0.005) continue;
      ctx.fillStyle =
        l % 2 === 0
          ? `rgba(242, 184, 75, ${la.toFixed(3)})`
          : `rgba(78, 140, 87, ${la.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 13, 6, tSec * 1.4 + l, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Warm earth orchard terrace floor
    ctx.fillStyle = "#281F17";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 400,
      floorY: floorY + 16,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
      minX: 180,
      maxX: 640,
    });
    drawTopCaptionProtectionVeil(ctx, "#0E1626", 0.58);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_covered_souq_sunbeam_vault") {
    // Quiet historic brick-vaulted gallery with circular roof oculi pouring dramatic dust-lit sunbeams
    fillSky(ctx, [
      [0, "#0A080C"],
      [0.36, "#1C1514"],
      [0.78, "#2C201B"],
      [1, "#120D0B"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Perspective series of 3 nested pointed masonry vault arches
    const vaultSizes = [
      { halfW: 480, archH: 1020, col: "#181210" },
      { halfW: 365, archH: 880, col: "#251B17" },
      { halfW: 260, archH: 740, col: "#33251F" },
    ];
    for (const v of vaultSizes) {
      ctx.fillStyle = v.col;
      drawPointedArchCutout(ctx, W * 0.5, floorY, v.halfW, v.archH);
      ctx.fill();
      ctx.strokeStyle = "#4A362C";
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    // Closed cedar shutters along side walls (quiet early morning contemplation)
    for (const sx of [115, 845]) {
      ctx.fillStyle = "#3E281B";
      ctx.fillRect(sx, 930, 120, floorY - 930);
      ctx.strokeStyle = "#22150E";
      ctx.lineWidth = 6;
      ctx.strokeRect(sx, 930, 120, floorY - 930);
    }

    // Three roof oculi pouring sweeping golden light shafts onto stone pavers
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const angleShift = Math.sin(tSec * 1.25) * 110;
    for (let o = 0; o < 3; o++) {
      const ox = 310 + o * 230;
      const oy = 520 + o * 58;
      ctx.fillStyle = "#FFF4CE";
      ctx.beginPath();
      ctx.ellipse(ox, oy, 38, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createLinearGradient(ox, oy, ox + 120 + angleShift, floorY + 60);
      g.addColorStop(0, "rgba(255, 232, 164, 0.52)");
      g.addColorStop(0.65, "rgba(244, 192, 102, 0.22)");
      g.addColorStop(1, "rgba(244, 192, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ox - 34, oy);
      ctx.lineTo(ox + 34, oy);
      ctx.lineTo(ox + 195 + angleShift, floorY + 50);
      ctx.lineTo(ox + 15 + angleShift, floorY + 50);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Worn limestone paver floor with golden light pools
    ctx.fillStyle = "#191311";
    ctx.fillRect(0, floorY, W, H - floorY);
    for (let o = 0; o < 3; o++) {
      const px = 415 + o * 230 + Math.sin(tSec * 1.25) * 110;
      ctx.fillStyle = "rgba(255, 222, 142, 0.24)";
      ctx.beginPath();
      ctx.ellipse(px, floorY + 42, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Illuminated dust motes drifting inside beams (2D sine envelope = zero mid-beam pop)
    for (let m = 0; m < 28; m++) {
      const ux = wrap01(seeded01(seed, m * 2) + (tSec * 32) / 660);
      const uy = wrap01(seeded01(seed, m * 2 + 1) - (tSec * (28 + (m % 4) * 9)) / 860);
      const mx = 220 + ux * 660;
      const my = 560 + uy * 860;
      const ma = 0.65 * cycleBell(ux) * cycleBell(uy);
      if (ma < 0.005) continue;
      ctx.fillStyle = `rgba(255, 236, 178, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3 + (m % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 490,
      floorY: floorY + 18,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      minX: 240,
      maxX: 790,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_highland_meadow_wooden_footbridge") {
    // Emerald alpine valley stream crossed by a cedar footbridge beneath sweeping dawn cloud shafts
    fillSky(ctx, [
      [0, "#07131E"],
      [0.36, "#16384C"],
      [0.62, "#2E6D73"],
      [0.78, "#9AD6B8"],
      [1, "#0D241E"],
    ]);
    ctx.save();
    const floorY = 1430;

    // Towering alpine ridge silhouettes
    ctx.fillStyle = "#122B38";
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.lineTo(240, 720);
    ctx.lineTo(490, 960);
    ctx.lineTo(790, 660);
    ctx.lineTo(W, 940);
    ctx.lineTo(W, 1140);
    ctx.lineTo(0, 1140);
    ctx.closePath();
    ctx.fill();

    // Rolling emerald meadow banks left & right
    ctx.fillStyle = "#184638";
    ctx.fillRect(0, 1120, W, H - 1120);

    // Sparkling mountain stream curving from horizon down through center-foreground
    ctx.fillStyle = "#1D8FA3";
    ctx.beginPath();
    ctx.moveTo(470, 1120);
    ctx.lineTo(610, 1120);
    ctx.lineTo(820, H);
    ctx.lineTo(260, H);
    ctx.closePath();
    ctx.fill();

    // Fast animated white-water stream ribbons
    for (let s = 0; s < 14; s++) {
      const u = wrap01(tSec * 0.62 + s / 14);
      const sy = 1140 + u * (H - 1140);
      const spread = (s % 3 - 1) * (35 + u * 110);
      const sa = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.72;
      if (sa < 0.005) continue;
      ctx.strokeStyle = `rgba(220, 252, 255, ${sa.toFixed(3)})`;
      ctx.lineWidth = 5 + u * 6;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + spread, sy);
      ctx.lineTo(W * 0.5 + spread * 1.12, sy + 46);
      ctx.stroke();
    }

    // Rustic arched cedar timber footbridge spanning the stream at floorY
    ctx.fillStyle = "#4A2F1D";
    ctx.fillRect(80, floorY - 26, W - 160, 32);
    ctx.strokeStyle = "#6E472C";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(110, floorY - 125);
    ctx.quadraticCurveTo(W * 0.5, floorY - 165, W - 110, floorY - 125);
    ctx.stroke();
    for (let post = 140; post <= W - 140; post += 160) {
      ctx.fillStyle = "#3B2416";
      ctx.fillRect(post - 8, floorY - 138, 16, 120);
    }

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY: floorY - 18,
      scale: 1.04,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "travel_tunic",
      minX: 200,
      maxX: 830,
    });
    drawTopCaptionProtectionVeil(ctx, "#07131E", 0.6);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_courtyard_olive_press_stone_hearth") {
    // Traditional limestone village courtyard with circular millstone press & glowing amber hearth sparks
    fillSky(ctx, [
      [0, "#090B14"],
      [0.38, "#1A1D2E"],
      [0.74, "#362723"],
      [1, "#16100E"],
    ]);
    ctx.save();
    const floorY = 1440;

    // Warm rustic limestone courtyard wall
    ctx.fillStyle = "#2C2320";
    ctx.fillRect(0, 680, W, floorY - 680);

    // Arched stone hearth niche on right with warm dancing embers & rising golden sparks
    const hx = 770;
    const hearthGlow = ctx.createRadialGradient(hx, floorY - 140, 18, hx, floorY - 160, 340 * pulse);
    hearthGlow.addColorStop(0, "rgba(255, 196, 92, 0.85)");
    hearthGlow.addColorStop(0.48, "rgba(230, 110, 42, 0.32)");
    hearthGlow.addColorStop(1, "rgba(230, 110, 42, 0)");
    ctx.fillStyle = hearthGlow;
    ctx.fillRect(420, 880, 640, 640);

    ctx.fillStyle = "#140E0C";
    drawPointedArchCutout(ctx, hx, floorY, 125, 290);
    ctx.fill();
    ctx.strokeStyle = "#5C473C";
    ctx.lineWidth = 12;
    ctx.stroke();

    // Animated hearth flame tongues & ascending ember sparks
    for (let f = -2; f <= 2; f++) {
      const fh = 58 + Math.sin(tSec * 8.4 + f * 1.7) * 18;
      ctx.fillStyle = f % 2 === 0 ? "#FFB74D" : "#FF7043";
      ctx.beginPath();
      ctx.ellipse(hx + f * 26, floorY - 38, 18, fh, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let s = 0; s < 22; s++) {
      const u = wrap01(tSec * 0.55 + s / 22);
      const sx = hx + Math.sin(u * 6 + s * 1.9) * 84;
      const sy = floorY - 70 - u * 480;
      const sa = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.92;
      if (sa < 0.005) continue;
      ctx.fillStyle = `rgba(255, 220, 128, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5 + (s % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Carved circular limestone olive millstone basin on left-center
    const mx = 265;
    ctx.fillStyle = "#52463E";
    ctx.fillRect(mx - 150, floorY - 110, 300, 110);
    ctx.fillStyle = "#6E5F54";
    ctx.beginPath();
    ctx.arc(mx, floorY - 205, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3E2A1C";
    ctx.fillRect(mx - 12, floorY - 320, 24, 215);

    // Grounded dark-cedar courtyard pergola beam & side posts anchoring the hanging lantern
    ctx.fillStyle = "#2A1C15";
    ctx.fillRect(0, 508, W, 28);
    ctx.fillRect(36, 536, 32, floorY - 536);
    ctx.fillRect(W - 68, 536, 32, floorY - 536);

    drawHangingBrassLantern(ctx, 490, 536, 130, 0.95, tSec, 0.8);

    ctx.fillStyle = "#1C1513";
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 500,
      floorY: floorY + 18,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      minX: 330,
      maxX: 640,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sandstone_canyon_oasis_walkway") {
    // Towering rose-amber slot canyon framing a turquoise spring pool & dancing water caustics
    fillSky(ctx, [
      [0, "#0A0C18"],
      [0.34, "#2B1E28"],
      [0.64, "#A45338"],
      [0.82, "#E89F5B"],
      [1, "#162429"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Luminous top canyon sunbeam pouring smoothly from y=0 between slot walls
    const beamShift = Math.sin(tSec * 1.1) * 70;
    const g = ctx.createLinearGradient(W * 0.5 + beamShift, 0, W * 0.5, floorY);
    g.addColorStop(0, "rgba(255, 232, 168, 0)");
    g.addColorStop(0.32, "rgba(255, 232, 168, 0.48)");
    g.addColorStop(0.74, "rgba(240, 166, 92, 0.22)");
    g.addColorStop(1, "rgba(110, 224, 212, 0.12)");
    ctx.fillStyle = g;
    ctx.fillRect(220, 0, 640, floorY);

    // Sculpted slot-canyon sandstone walls left & right extending seamlessly from y=0
    ctx.fillStyle = "#4A241D";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(340, 0);
    ctx.quadraticCurveTo(210, 720, 285, 1060);
    ctx.quadraticCurveTo(190, 1280, 260, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#3D1D18";
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W - 330, 0);
    ctx.quadraticCurveTo(W - 195, 740, W - 275, 1080);
    ctx.quadraticCurveTo(W - 185, 1290, W - 250, floorY);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Turquoise canyon oasis spring behind sandstone walkway ledge
    ctx.fillStyle = "#137E8A";
    ctx.fillRect(210, 1240, W - 420, 210);
    for (let r = 0; r < 6; r++) {
      const u = wrap01(tSec * 0.58 + r / 6);
      const ra = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.65;
      if (ra < 0.005) continue;
      ctx.strokeStyle = `rgba(196, 252, 246, ${ra.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1335, 65 + u * 240, 14 + u * 42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Flat sandstone foreground ledge stage
    ctx.fillStyle = "#2E1A16";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#6E3B2B";
    ctx.fillRect(0, floorY - 16, W, 20);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY: floorY + 14,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "travel_tunic",
      minX: 250,
      maxX: 800,
    });
    drawTopCaptionProtectionVeil(ctx, "#0A0C18", 0.7);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_snowy_pine_sanctuary_steps") {
    // Serene snow-blanketed stone sanctuary steps flanked by snow-laden pines & warm glowing pillar lanterns
    fillSky(ctx, [
      [0, "#060D1A"],
      [0.42, "#132744"],
      [0.76, "#2A4B6E"],
      [1, "#121E2E"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Warm sanctuary portal glow at top of distant stone stairway
    const topGlow = ctx.createRadialGradient(W * 0.5, 960, 20, W * 0.5, 960, 360 * pulse);
    topGlow.addColorStop(0, "rgba(255, 224, 148, 0.82)");
    topGlow.addColorStop(0.55, "rgba(238, 168, 84, 0.28)");
    topGlow.addColorStop(1, "rgba(238, 168, 84, 0)");
    ctx.fillStyle = topGlow;
    ctx.fillRect(140, 580, 800, 760);

    // Snow-laden evergreen pine trees framing left & right
    for (const tx of [145, 935]) {
      ctx.fillStyle = "#261B16";
      ctx.fillRect(tx - 18, 1180, 36, floorY - 1180);
      for (let tier = 0; tier < 4; tier++) {
        const ty = 740 + tier * 125;
        const hw = 95 + tier * 42;
        ctx.fillStyle = "#122B33";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + hw, ty + 145);
        ctx.lineTo(tx - hw, ty + 145);
        ctx.closePath();
        ctx.fill();
        // Snow cap on boughs
        ctx.fillStyle = "#DCE9F5";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + hw * 0.68, ty + 68);
        ctx.lineTo(tx - hw * 0.68, ty + 68);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Perspective snow-dusted stone steps ascending toward glowing sanctuary arch
    for (let s = 0; s < 6; s++) {
      const sy = 1090 + s * 58;
      const halfW = 140 + s * 46;
      ctx.fillStyle = "#2A3A4E";
      ctx.fillRect(W * 0.5 - halfW, sy, halfW * 2, 54);
      ctx.fillStyle = "#E4EFFA";
      ctx.fillRect(W * 0.5 - halfW, sy, halfW * 2, 12);
    }

    // Twin stone lantern pillars at base of stairs
    for (const lx of [255, 825]) {
      ctx.fillStyle = "#334459";
      ctx.fillRect(lx - 26, floorY - 240, 52, 240);
      ctx.fillStyle = "#FFE396";
      ctx.fillRect(lx - 20, floorY - 295, 40, 52);
    }

    // Gentle diagonal 60fps snowfall across full frame
    for (let i = 0; i < 46; i++) {
      const spanX = W + 24;
      const ux = wrap01(seeded01(seed, i * 2) + (tSec * (45 + (i % 4) * 14)) / spanX);
      const uy = wrap01(seeded01(seed, i * 2 + 1) + (tSec * (110 + (i % 5) * 26)) / 1040);
      const sx = ux * spanX - 12;
      const sy = 440 + uy * 1040;
      const sa = 0.85 * cycleBell(uy);
      if (sa < 0.005) continue;
      ctx.fillStyle = `rgba(242, 248, 255, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2 + (i % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#192638";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#D6E5F4";
    ctx.fillRect(0, floorY, W, 16);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY: floorY + 18,
      scale: 1.05,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "travel_tunic",
      minX: 310,
      maxX: 740,
    });
    ctx.restore();
    return;
  }

  if (worldId === "sabr_wooden_veranda_rain_garden") {
    // Covered carved-cedar veranda overlooking a rain-washed emerald garden & expanding puddle rings
    fillSky(ctx, [
      [0, "#071018"],
      [0.36, "#132B3A"],
      [0.72, "#1E4854"],
      [1, "#0E171D"],
    ]);
    ctx.save();
    const floorY = 1435;

    // Lush wet courtyard greenery silhouettes in rain
    const sway = Math.sin(tSec * 1.8) * 14;
    for (let b = 0; b < 6; b++) {
      const bx = 120 + b * 170;
      ctx.fillStyle = b % 2 === 0 ? "#123834" : "#194C44";
      ctx.beginPath();
      ctx.arc(bx + sway, 1140 + (b % 2) * 45, 135, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glistening wet garden court outside veranda + concentric rain puddle rings
    ctx.fillStyle = "#0F2630";
    ctx.fillRect(0, 1210, W, floorY - 1210);
    for (let p = 0; p < 6; p++) {
      const u = wrap01(tSec * 0.85 + p / 6);
      const px = 200 + p * 135;
      const py = 1275 + (p % 2) * 68;
      const pa = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.68;
      if (pa < 0.005) continue;
      ctx.strokeStyle = `rgba(186, 238, 248, ${pa.toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(px, py, 16 + u * 86, 5 + u * 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Continuous silver rain streaks outside veranda eaves (C∞ cycleBell fade)
    ctx.lineWidth = 2.6;
    for (let r = 0; r < 42; r++) {
      const spanX = W + 40;
      const ux = wrap01(seeded01(seed, r * 2) - (tSec * 190) / spanX);
      const uy = wrap01(seeded01(seed, r * 2 + 1) + (tSec * 680) / 860);
      const rx = ux * spanX - 10;
      const ry = 520 + uy * 860;
      const ra = 0.46 * cycleBell(uy);
      if (ra < 0.005) continue;
      ctx.strokeStyle = `rgba(196, 232, 252, ${ra.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 16, ry + 56);
      ctx.stroke();
    }

    // Carved cedar veranda posts, eaves beam & warm dry timber deck in foreground
    ctx.fillStyle = "#261812";
    ctx.fillRect(0, 480, W, 64);
    ctx.fillRect(72, 540, 48, floorY - 540);
    ctx.fillRect(W - 120, 540, 48, floorY - 540);

    drawHangingBrassLantern(ctx, 250, 544, 110, 0.92, tSec, 0.5);

    ctx.fillStyle = "#2E1D15";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#4A3022";
    ctx.fillRect(0, floorY, W, 18);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 520,
      floorY: floorY + 20,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      minX: 210,
      maxX: 830,
    });
    drawTopCaptionProtectionVeil(ctx, "#071018", 0.72);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sunrise_causeway_sea_arch") {
    // Tidal stone causeway across mirror turquoise flats leading to a natural sea arch at saffron dawn
    fillSky(ctx, [
      [0, "#080D1F"],
      [0.36, "#242F59"],
      [0.62, "#D97F4B"],
      [0.76, "#FBD37E"],
      [1, "#112D38"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Rising golden sun framed directly inside the natural coastal limestone sea arch
    const sunY = 1045 - progress01 * 48;
    const sunG = ctx.createRadialGradient(W * 0.5, sunY, 18, W * 0.5, sunY, 390 * pulse);
    sunG.addColorStop(0, "rgba(255, 248, 206, 0.95)");
    sunG.addColorStop(0.45, "rgba(248, 178, 86, 0.42)");
    sunG.addColorStop(1, "rgba(248, 178, 86, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 580, W, 760);

    // Monumental coastal limestone sea-arch silhouette on horizon
    ctx.fillStyle = "#1E2438";
    ctx.beginPath();
    ctx.moveTo(190, 1140);
    ctx.lineTo(250, 770);
    ctx.quadraticCurveTo(W * 0.5, 690, 830, 770);
    ctx.lineTo(890, 1140);
    ctx.lineTo(700, 1140);
    ctx.lineTo(680, 930);
    ctx.quadraticCurveTo(W * 0.5, 830, 400, 930);
    ctx.lineTo(380, 1140);
    ctx.closePath();
    ctx.fill();

    // Shallow turquoise tidal flats with golden sunpath shimmer
    ctx.fillStyle = "#145369";
    ctx.fillRect(0, 1140, W, floorY - 1140);
    for (let s = 0; s < 10; s++) {
      const sy = 1160 + s * 28;
      const shift = Math.sin(tSec * 2.4 + s * 0.8) * (46 + s * 5);
      ctx.fillStyle = "rgba(255, 226, 146, 0.36)";
      ctx.beginPath();
      ctx.roundRect(W * 0.5 + shift - 110, sy, 220, 10, 5);
      ctx.fill();
    }

    // Foreground flat stone causeway stage
    ctx.fillStyle = "#262E3F";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY - 14, W, 18);

    drawPack5Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 480,
      floorY: floorY + 16,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
      drawReflection: true,
      minX: 200,
      maxX: 840,
    });
    drawTopCaptionProtectionVeil(ctx, "#080D1F", 0.55);
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_raw_gem_polished_by_stream") {
    // Visual parable of Sabr: rushing crystal water polishing a dark rough mineral into a radiant emerald-gold jewel
    fillSky(ctx, [
      [0, "#040B14"],
      [0.36, "#0B2233"],
      [0.72, "#134757"],
      [1, "#071821"],
    ]);
    ctx.save();

    const polish = Math.min(1, 0.25 + progress01 * 0.75);
    const cx = W * 0.5;
    const cy = 1130;

    // Rushing diagonal turquoise stream currents flowing around the central stone (overscan + sine fade)
    for (let i = 0; i < 18; i++) {
      const u = wrap01(tSec * 0.75 + i / 18);
      const y = 560 + i * 68;
      const waveX = u * (W + 440) - 220;
      const sa = (i % 2 === 0 ? 0.36 : 0.24) * Math.sin(u * Math.PI);
      if (sa < 0.005) continue;
      ctx.strokeStyle =
        i % 2 === 0
          ? `rgba(130, 240, 236, ${sa.toFixed(3)})`
          : `rgba(255, 234, 168, ${sa.toFixed(3)})`;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(waveX - 160, y + Math.sin(tSec * 2 + i) * 18);
      ctx.quadraticCurveTo(waveX, y - 24, waveX + 160, y + Math.cos(tSec * 2 + i) * 18);
      ctx.stroke();
    }

    // Expanding jewel radiance halo growing brighter with polish
    const haloR = (240 + polish * 210) * pulse;
    const halo = ctx.createRadialGradient(cx, cy, 24, cx, cy, haloR);
    halo.addColorStop(0, `rgba(146, 255, 220, ${(0.45 + polish * 0.45).toFixed(3)})`);
    halo.addColorStop(0.45, `rgba(248, 210, 114, ${(0.22 + polish * 0.25).toFixed(3)})`);
    halo.addColorStop(1, "rgba(146, 255, 220, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Octagonal faceted emerald-gold crystal core resting on dark river slate pedestal
    ctx.fillStyle = "#0F1E28";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 215, 280, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(tSec * 0.9) * 0.04);
    const gemGrad = ctx.createLinearGradient(-150, -190, 150, 190);
    gemGrad.addColorStop(0, "#A7F3D0");
    gemGrad.addColorStop(0.48, "#10B981");
    gemGrad.addColorStop(1, "#065F46");
    ctx.fillStyle = gemGrad;
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.lineTo(148, -95);
    ctx.lineTo(164, 85);
    ctx.lineTo(0, 195);
    ctx.lineTo(-164, 85);
    ctx.lineTo(-148, -95);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Internal geometric facet lines + sweeping specular glint
    ctx.strokeStyle = "rgba(255, 250, 220, 0.58)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.lineTo(0, 195);
    ctx.moveTo(-148, -95);
    ctx.lineTo(164, 85);
    ctx.moveTo(148, -95);
    ctx.lineTo(-164, 85);
    ctx.stroke();
    ctx.restore();

    // Dissolving outer rough stone husk plates peeling away with stream current
    const peel = polish * 135;
    ctx.fillStyle = `rgba(34, 48, 60, ${(1 - polish * 0.78).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(cx - 170 - peel, cy - 80);
    ctx.lineTo(cx - 60 - peel, cy - 190);
    ctx.lineTo(cx - 45 - peel, cy + 160);
    ctx.lineTo(cx - 175 - peel, cy + 95);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 170 + peel, cy - 80);
    ctx.lineTo(cx + 60 + peel, cy - 190);
    ctx.lineTo(cx + 45 + peel, cy + 160);
    ctx.lineTo(cx + 175 + peel, cy + 95);
    ctx.closePath();
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#040B14", 0.65);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_iron_forged_sparks_anvil_dawn") {
    // Visual parable of trials forging strength: glowing iron bar on blacksmith's anvil & rising golden sparks
    fillSky(ctx, [
      [0, "#070810"],
      [0.42, "#171422"],
      [0.75, "#36201B"],
      [1, "#100B0B"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const anvilY = 1320;

    // Pulsing forge amber radiance rising from the heated iron
    const heatPulse = 0.78 + 0.22 * Math.sin(tSec * 3.1);
    const glow = ctx.createRadialGradient(cx, anvilY - 90, 24, cx, anvilY - 120, 480 * pulse);
    glow.addColorStop(0, `rgba(255, 206, 102, ${(0.82 * heatPulse).toFixed(3)})`);
    glow.addColorStop(0.45, `rgba(234, 98, 36, ${(0.38 * heatPulse).toFixed(3)})`);
    glow.addColorStop(1, "rgba(234, 98, 36, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 560, W, 1020);

    // Rising fountain of 36 golden forge sparks curving upward into the cool night air (smooth C1 attack+decay)
    for (let s = 0; s < 36; s++) {
      const u = wrap01(tSec * (0.52 + (s % 5) * 0.09) + s / 36);
      const spread = (seeded01(seed, s * 3) - 0.5) * 560;
      const sx = cx + spread * u + Math.sin(u * 6 + s) * 28;
      const sy = anvilY - 105 - u * 720;
      const sa = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.94;
      if (sa < 0.005) continue;
      ctx.strokeStyle = `rgba(255, 224, 132, ${sa.toFixed(3)})`;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - spread * 0.04, sy + 22);
      ctx.stroke();
    }

    // Timber block & heavy dark forged-steel anvil silhouette
    ctx.fillStyle = "#221612";
    ctx.fillRect(cx - 190, anvilY + 110, 380, 290);
    ctx.fillStyle = "#1E2430";
    ctx.beginPath();
    ctx.moveTo(cx - 310, anvilY - 55);
    ctx.lineTo(cx + 260, anvilY - 55);
    ctx.lineTo(cx + 175, anvilY + 20);
    ctx.lineTo(cx + 210, anvilY + 110);
    ctx.lineTo(cx - 210, anvilY + 110);
    ctx.lineTo(cx - 165, anvilY + 20);
    ctx.closePath();
    ctx.fill();

    // Incandescent amber-gold iron bar resting atop anvil face
    const barG = ctx.createLinearGradient(cx - 180, 0, cx + 180, 0);
    barG.addColorStop(0, "#B45309");
    barG.addColorStop(0.5, "#FEF08A");
    barG.addColorStop(1, "#D97706");
    ctx.fillStyle = barG;
    ctx.beginPath();
    ctx.roundRect(cx - 175, anvilY - 84, 350, 28, 10);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#070810", 0.65);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_prism_splitting_darkness_golden_rays") {
    // Visual parable of Furqan (Criterion): pure beam entering a crystal prism & fanning into 7 luminous rays
    fillSky(ctx, [
      [0, "#040712"],
      [0.5, "#0A1126"],
      [1, "#050914"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1090;

    // Incoming pure white vertical-diagonal light beam from upper left
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const inG = ctx.createLinearGradient(80, 560, cx - 60, cy);
    inG.addColorStop(0, "rgba(255, 252, 236, 0.15)");
    inG.addColorStop(1, "rgba(255, 252, 236, 0.88)");
    ctx.strokeStyle = inG;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(40, 590);
    ctx.lineTo(cx - 65, cy - 10);
    ctx.stroke();

    // Outgoing 7 fanned halal spectrum bands (gold, amber, emerald, turquoise, cobalt — gently breathing)
    const rayColors = [
      "rgba(255, 236, 162, 0.62)",
      "rgba(246, 194, 98, 0.56)",
      "rgba(167, 243, 208, 0.52)",
      "rgba(52, 211, 153, 0.50)",
      "rgba(94, 234, 212, 0.52)",
      "rgba(96, 165, 250, 0.48)",
      "rgba(165, 180, 252, 0.44)",
    ];
    const sweep = Math.sin(tSec * 1.45) * 0.12;
    for (let r = 0; r < rayColors.length; r++) {
      const ang = -0.38 + r * 0.15 + sweep;
      const endX = cx + 70 + Math.cos(ang) * 760;
      const endY = cy - 10 + Math.sin(ang) * 760;
      ctx.strokeStyle = rayColors[r];
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.moveTo(cx + 62, cy - 10 + (r - 3) * 8);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
    ctx.restore();

    // Equilateral faceted glass prism at center stage
    const prismG = ctx.createLinearGradient(cx - 145, cy - 140, cx + 145, cy + 135);
    prismG.addColorStop(0, "rgba(224, 242, 254, 0.46)");
    prismG.addColorStop(0.5, "rgba(255, 255, 255, 0.18)");
    prismG.addColorStop(1, "rgba(186, 230, 253, 0.42)");
    ctx.fillStyle = prismG;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 165);
    ctx.lineTo(cx + 162, cy + 125);
    ctx.lineTo(cx - 162, cy + 125);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 7;
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#040712", 0.72);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sealed_scroll_wax_breaking_light") {
    // Visual parable of Qadar & answered prayer: sealed parchment parting to release a column of golden light
    fillSky(ctx, [
      [0, "#08070D"],
      [0.45, "#1E1620"],
      [0.82, "#2D1E18"],
      [1, "#110B0A"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1170;
    const openAmt = 0.2 + 0.8 * (smootherstep01(progress01) * 0.82 + 0.18 * (0.5 + 0.5 * Math.sin(tSec * 1.6)));

    // Rising vertical column of golden light fanning smoothly upward without any sharp top cut
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const colW = 140 + openAmt * 240;
    const beam = ctx.createLinearGradient(cx, cy, cx, 320);
    beam.addColorStop(0, "rgba(255, 228, 152, 0.78)");
    beam.addColorStop(0.55, "rgba(245, 184, 88, 0.30)");
    beam.addColorStop(1, "rgba(245, 184, 88, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx - colW * 0.45, cy);
    ctx.lineTo(cx + colW * 0.45, cy);
    ctx.lineTo(cx + colW * 0.68, 320);
    ctx.lineTo(cx - colW * 0.68, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (let m = 0; m < 26; m++) {
      const u = wrap01(tSec * 0.54 + m / 26);
      const mx = cx + Math.sin(u * 5 + m * 1.7) * (colW * 0.44);
      const my = cy - 40 - u * 640;
      const ma = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.9;
      if (ma < 0.005) continue;
      ctx.fillStyle = `rgba(255, 240, 184, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 4 + (m % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Unfurling warm parchment body & carved cedar rollers parting outward
    const span = 120 + openAmt * 210;
    ctx.fillStyle = "#F4E5C8";
    ctx.beginPath();
    ctx.roundRect(cx - span, cy - 110, span * 2, 220, 14);
    ctx.fill();

    // Subtle horizontal gold manuscript rule lines
    ctx.strokeStyle = "rgba(180, 130, 56, 0.55)";
    ctx.lineWidth = 5;
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.moveTo(cx - span + 42, cy + r * 32);
      ctx.lineTo(cx + span - 42, cy + r * 32);
      ctx.stroke();
    }

    // Left & right scroll rollers
    for (const dir of [-1, 1] as const) {
      ctx.fillStyle = "#5C3A21";
      ctx.beginPath();
      ctx.roundRect(cx + dir * span - 24, cy - 138, 48, 276, 18);
      ctx.fill();
      ctx.fillStyle = "#D4AF63";
      ctx.fillRect(cx + dir * span - 14, cy - 156, 28, 20);
      ctx.fillRect(cx + dir * span - 14, cy + 136, 28, 20);

      // Parted crimson-gold geometric seal halves
      ctx.fillStyle = "#991B1B";
      ctx.beginPath();
      ctx.arc(cx + dir * (34 + openAmt * 95), cy, 42, dir === -1 ? Math.PI * 0.5 : -Math.PI * 0.5, dir === -1 ? Math.PI * 1.5 : Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#08070D", 0.68);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_dry_riverbed_flooding_emerald_life") {
    // Visual parable of dead earth revived by Allah's mercy: turquoise stream flooding dry clay & sprouting green leaves
    fillSky(ctx, [
      [0, "#08121C"],
      [0.36, "#1E3A4C"],
      [0.58, "#D49B5E"],
      [1, "#2E2118"],
    ]);
    ctx.save();
    const horizonY = 980;

    // Warm dawn sun halo rising over distant mountain silhouettes at river source
    const dawnG = ctx.createRadialGradient(W * 0.5, horizonY - 20, 18, W * 0.5, horizonY - 20, 340 * pulse);
    dawnG.addColorStop(0, "rgba(255, 240, 182, 0.85)");
    dawnG.addColorStop(1, "rgba(255, 240, 182, 0)");
    ctx.fillStyle = dawnG;
    ctx.fillRect(160, 620, 760, 420);

    ctx.fillStyle = "#2C3545";
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 10);
    ctx.lineTo(210, 815);
    ctx.lineTo(430, 945);
    ctx.lineTo(665, 835);
    ctx.lineTo(890, 920);
    ctx.lineTo(W, 845);
    ctx.lineTo(W, horizonY + 20);
    ctx.closePath();
    ctx.fill();

    // Parched desert clay valley below mountains
    ctx.fillStyle = "#4A3425";
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Cracked dry clay lines on outer banks
    ctx.strokeStyle = "#2A1C13";
    ctx.lineWidth = 4;
    for (let c = 0; c < 14; c++) {
      const lx = c < 7 ? 45 + c * 42 : W - 45 - (c - 7) * 42;
      const ly = 1050 + (c % 5) * 145;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 38, ly + 52);
      ctx.lineTo(lx + 12, ly + 108);
      ctx.stroke();
    }

    // Surging sparkling turquoise river channel winding down center from horizon to bottom
    const surge = Math.min(1, 0.65 + progress01 * 0.35);
    const maxY = horizonY + surge * (H - horizonY);
    ctx.fillStyle = "#14929E";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 38, horizonY);
    ctx.lineTo(W * 0.5 + 38, horizonY);
    for (let y = horizonY; y <= maxY; y += 36) {
      const frac = (y - horizonY) / (H - horizonY);
      const halfW = 38 + frac * 280;
      const bend = Math.sin(frac * 4.5 - tSec * 1.4) * 58;
      ctx.lineTo(W * 0.5 + bend + halfW, y);
    }
    for (let y = maxY; y >= horizonY; y -= 36) {
      const frac = (y - horizonY) / (H - horizonY);
      const halfW = 38 + frac * 280;
      const bend = Math.sin(frac * 4.5 - tSec * 1.4) * 58;
      ctx.lineTo(W * 0.5 + bend - halfW, y);
    }
    ctx.closePath();
    ctx.fill();

    // Animated white foam crest & shimmering water highlights (sine-enveloped for 0% modulo snap!)
    for (let w = 0; w < 12; w++) {
      const rawU = (tSec * 0.65 + w / 12) % 1;
      const u = rawU * surge;
      const wy = horizonY + u * (H - horizonY);
      const bend = Math.sin(u * 4.5 - tSec * 1.4) * 58;
      const foamAlpha = Math.sin(rawU * Math.PI) * 0.68;
      ctx.fillStyle = `rgba(214, 255, 250, ${foamAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(W * 0.5 + bend, wy, 28 + u * 110, 8 + u * 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush emerald botanical shoots sprouting along both riverbanks
    for (let s = 0; s < 10; s++) {
      const frac = (s + 0.5) / 10;
      if (frac > surge) continue;
      const sy = horizonY + 55 + frac * (H - horizonY - 120);
      const halfW = 54 + frac * 285;
      const bend = Math.sin(frac * 4.5 - tSec * 1.4) * 58;
      const leafScale = (0.6 + frac * 0.7) * Math.min(1, (surge - frac) * 4 + 0.35);
      const sway = Math.sin(tSec * 2.3 + s) * 8;

      for (const side of [-1, 1] as const) {
        const bx = W * 0.5 + bend + side * halfW;
        ctx.fillStyle = "#22C55E";
        ctx.beginPath();
        ctx.ellipse(bx + sway, sy - 18 * leafScale, 26 * leafScale, 12 * leafScale, side * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#15803D";
        ctx.beginPath();
        ctx.ellipse(bx - side * 12 + sway, sy - 32 * leafScale, 20 * leafScale, 10 * leafScale, -side * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawTopCaptionProtectionVeil(ctx, "#08121C", 0.62);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_pendulum_stilling_into_sakina") {
    // Visual parable of Dhikr & Sakina: wide anxious pendulum swings settling into tranquil emerald-gold stillness
    fillSky(ctx, [
      [0, "#050A14"],
      [0.48, "#0D242C"],
      [1, "#061318"],
    ]);
    ctx.save();
    const pivotX = W * 0.5;
    const pivotY = 480;
    const armLen = 760;

    // Exponential viscous damping calming smoothly across the beat (weighted 3m sanctuary pendulum ω≈1.72 rad/s)
    const damp = 0.14 + 0.86 * Math.exp(-Math.max(0, progress01) * 2.15);
    const angle = Math.sin(tSec * 1.72) * 0.44 * damp;
    const bobX = pivotX + Math.sin(angle) * armLen;
    const bobY = pivotY + Math.cos(angle) * armLen;

    // Concentric emerald-gold Sakina peace ripples radiating around center equilibrium (smooth spawn/decay)
    for (let r = 0; r < 5; r++) {
      const u = wrap01(tSec * 0.48 + r / 5);
      const rad = 70 + u * 390;
      const ra = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.56;
      if (ra < 0.005) continue;
      ctx.strokeStyle = `rgba(110, 231, 183, ${ra.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY + armLen, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ghosted brass arc trail showing motion calming toward vertical centerline
    ctx.strokeStyle = "rgba(243, 209, 121, 0.24)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, armLen, Math.PI * 0.5 - 0.52, Math.PI * 0.5 + 0.52);
    ctx.stroke();

    // Vertical true-center guidance beam
    const axisG = ctx.createLinearGradient(pivotX, pivotY, pivotX, H);
    axisG.addColorStop(0, "rgba(253, 230, 138, 0.08)");
    axisG.addColorStop(0.65, "rgba(110, 231, 183, 0.34)");
    axisG.addColorStop(1, "rgba(110, 231, 183, 0)");
    ctx.fillStyle = axisG;
    ctx.fillRect(pivotX - 24, pivotY, 48, H - pivotY);

    // Brass pendulum rod & ornate 8-point star weight bob
    ctx.strokeStyle = "#E5B95C";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    const bobGlow = ctx.createRadialGradient(bobX, bobY, 12, bobX, bobY, 185 * pulse);
    bobGlow.addColorStop(0, "rgba(255, 240, 178, 0.9)");
    bobGlow.addColorStop(0.5, "rgba(52, 211, 153, 0.34)");
    bobGlow.addColorStop(1, "rgba(52, 211, 153, 0)");
    ctx.fillStyle = bobGlow;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 185 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F59E0B";
    drawNPointStarPath(ctx, bobX, bobY, 8, 86, 52, angle);
    ctx.fill();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 5;
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#050A14", 0.75);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_rust_peeling_off_polished_heart_shield") {
    // Hadith parable: "Hearts rust like iron, and their polish is Dhikr & Quran" — octagonal girih mirror clearing
    fillSky(ctx, [
      [0, "#070B16"],
      [0.45, "#132038"],
      [1, "#090F1C"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1120;
    const rad = 310;

    // Monotonic C2 beat-driven polishing from bottom to top + C∞ cycleBell golden sheen wave
    const polishP = 0.08 + 0.88 * smootherstep01(progress01);
    const polishLineY = cy + rad * 1.06 - polishP * (rad * 2.12);

    // Outer radiance behind shield (grows warmer as rust dissolves away)
    const bgGlow = ctx.createRadialGradient(cx, cy, 40, cx, cy, (410 + polishP * 75) * pulse);
    bgGlow.addColorStop(0, `rgba(255, 230, 156, ${(0.40 + polishP * 0.24).toFixed(3)})`);
    bgGlow.addColorStop(1, "rgba(255, 230, 156, 0)");
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, (410 + polishP * 75) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Base brilliant mirror-polished golden-silver octagonal girih shield
    ctx.save();
    drawNPointStarPath(ctx, cx, cy, 8, rad, rad * 0.82, Math.PI / 8);
    ctx.clip();

    const mirrorG = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
    mirrorG.addColorStop(0, "#FEF3C7");
    mirrorG.addColorStop(0.45, "#F59E0B");
    mirrorG.addColorStop(0.75, "#E0F2FE");
    mirrorG.addColorStop(1, "#D97706");
    ctx.fillStyle = mirrorG;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);

    // Intricate concentric 8-point girih star engraving
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 6;
    drawNPointStarPath(ctx, cx, cy, 8, rad * 0.68, rad * 0.36, tSec * 0.25);
    ctx.stroke();

    // Continuous sine-enveloped specular sheen gliding smoothly across polished surface
    const sheenPhase = ((tSec * 0.36) % 1 + 1) % 1;
    const sheenAlpha = Math.sin(sheenPhase * Math.PI) * 0.38;
    const sheenY = cy + rad - sheenPhase * rad * 2;
    if (sheenAlpha > 0.01) {
      const sheenG = ctx.createLinearGradient(0, sheenY - 52, 0, sheenY + 52);
      sheenG.addColorStop(0, "rgba(255, 255, 240, 0)");
      sheenG.addColorStop(0.5, `rgba(255, 255, 240, ${sheenAlpha.toFixed(3)})`);
      sheenG.addColorStop(1, "rgba(255, 255, 240, 0)");
      ctx.fillStyle = sheenG;
      ctx.fillRect(cx - rad, sheenY - 52, rad * 2, 104);
    }

    // Dark matte oxidized rust layer above polishLineY dissolving smoothly upward
    const rustHeight = Math.max(0, polishLineY - (cy - rad));
    if (rustHeight > 0.5) {
      ctx.fillStyle = "#3E2318";
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rustHeight);
    }

    // Bright incandescent golden polishing wavefront line (fades gently at top edge)
    const waveAlpha = Math.sin(Math.max(0, Math.min(1, (polishP - 0.04) / 0.94)) * Math.PI) * 0.96;
    if (waveAlpha > 0.02) {
      const waveG = ctx.createLinearGradient(0, polishLineY - 38, 0, polishLineY + 38);
      waveG.addColorStop(0, "rgba(255, 248, 210, 0)");
      waveG.addColorStop(0.5, `rgba(255, 248, 210, ${waveAlpha.toFixed(3)})`);
      waveG.addColorStop(1, "rgba(255, 248, 210, 0)");
      ctx.fillStyle = waveG;
      ctx.fillRect(cx - rad, polishLineY - 38, rad * 2, 76);
    }
    ctx.restore();

    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 9;
    drawNPointStarPath(ctx, cx, cy, 8, rad, rad * 0.82, Math.PI / 8);
    ctx.stroke();

    drawTopCaptionProtectionVeil(ctx, "#070B16", 0.68);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_single_lantern_kindling_hundred_lamps") {
    // Visual parable of Sadaqah Jariyah & Dawah: one bright central mosque lantern igniting rows of distant lamps
    fillSky(ctx, [
      [0, "#040610"],
      [0.45, "#0D132B"],
      [1, "#070A18"],
    ]);
    ctx.save();

    // Smooth sine-enveloped radiance wave (alpha=0 at cycle start/end -> 0% modulo snap!)
    const waveCycle = ((tSec * 0.28) % 1 + 1) % 1;
    const waveRadius = 140 + waveCycle * 680;
    const waveAlpha = Math.sin(waveCycle * Math.PI) * 0.22;
    const waveGlow = ctx.createRadialGradient(
      W * 0.5,
      1020,
      Math.max(10, waveRadius - 90),
      W * 0.5,
      1020,
      waveRadius + 60,
    );
    waveGlow.addColorStop(0, "rgba(255, 214, 120, 0)");
    waveGlow.addColorStop(0.5, `rgba(255, 214, 120, ${waveAlpha.toFixed(3)})`);
    waveGlow.addColorStop(1, "rgba(255, 214, 120, 0)");
    ctx.fillStyle = waveGlow;
    ctx.fillRect(0, 420, W, 1300);

    // Monotonic C2 quintic kindling radius expanding smoothly across the beat (lanterns ignite and stay warmly lit!)
    const kindleRadius = 150 + smootherstep01(progress01 / 0.78) * 760;

    // 28 background hanging sanctuary lamps arranged in perspective tiers
    for (let row = 0; row < 4; row++) {
      const count = 5 + row * 2;
      const baseY = 660 + row * 190;
      const scale = 0.42 + row * 0.12;
      for (let k = 0; k < count; k++) {
        const lx = 110 + (k / (count - 1)) * (W - 220);
        if (Math.abs(lx - W * 0.5) < 120 && row >= 1 && row <= 2) continue;
        const dist = Math.hypot(lx - W * 0.5, baseY - 1020);
        const litFade = smootherstep01((kindleRadius - dist + 85) / 140);
        if (litFade < 0.99) {
          ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lx, baseY - 90 * scale);
          ctx.lineTo(lx, baseY);
          ctx.stroke();
          ctx.fillStyle = "#1E293B";
          ctx.fillRect(lx - 10 * scale, baseY, 20 * scale, 32 * scale);
        }
        if (litFade > 0.02) {
          ctx.save();
          ctx.globalAlpha = litFade;
          drawHangingBrassLantern(ctx, lx, baseY - 90 * scale, 65 * scale, scale, tSec, row + k * 0.7);
          ctx.restore();
        }
      }
    }

    // Hero foreground architectural brass lantern in center stage
    drawHangingBrassLantern(ctx, W * 0.5, 420, 500, 1.85, tSec, 0);

    drawTopCaptionProtectionVeil(ctx, "#040610", 0.75);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_wind_winnowing_chaff_from_golden_grain") {
    // Visual parable of sincerity: heavy golden grain settling into carved stone vessel while light chaff blows away
    fillSky(ctx, [
      [0, "#0A0E1A"],
      [0.42, "#243048"],
      [0.74, "#8E643E"],
      [1, "#1C140E"],
    ]);
    ctx.save();
    const basinX = 430;
    const basinY = 1430;

    // Sweeping luminous wind ribbons carrying pale hollow chaff husks diagonally off right edge (overscan > 210px + sine fade)
    for (let w = 0; w < 5; w++) {
      const wy = 720 + w * 125;
      const span = W + 480;
      const wu = wrap01((tSec * 280 + w * 160) / span);
      const shift = wu * span - 240;
      const wa = 0.24 * Math.sin(wu * Math.PI);
      if (wa < 0.005) continue;
      ctx.strokeStyle = `rgba(226, 232, 240, ${wa.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(shift - 180, wy + 40);
      ctx.quadraticCurveTo(shift, wy - 25, shift + 210, wy - 55);
      ctx.stroke();
    }

    for (let c = 0; c < 28; c++) {
      const u = wrap01(tSec * 0.62 + c / 28);
      const cx = basinX + 40 + u * 640;
      const cy = 960 - u * 340 + Math.sin(u * 8 + c) * 48;
      const ca = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.72;
      if (ca < 0.005) continue;
      ctx.fillStyle = `rgba(216, 212, 198, ${ca.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 14, 4.5, -0.45 + u, 0, Math.PI * 2);
      ctx.fill();
    }

    // Heavy radiant golden grain kernels falling straight and true into the stone mortar basin (C∞ cycleBell = 0% pop)
    for (let g = 0; g < 26; g++) {
      const u = wrap01(tSec * 0.85 + g / 26);
      const gx = basinX + (seeded01(seed, g * 3) - 0.5) * 150;
      const gy = 680 + u * (basinY - 760);
      const ga = cycleBell(u);
      if (ga < 0.005) continue;
      ctx.fillStyle = `rgba(251, 191, 36, ${ga.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 6.5, 13, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    // Carved limestone basin brimming with glowing golden grain mound
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.arc(basinX, basinY - 70, 165, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#473B35";
    ctx.beginPath();
    ctx.moveTo(basinX - 220, basinY - 75);
    ctx.lineTo(basinX + 220, basinY - 75);
    ctx.lineTo(basinX + 150, basinY + 85);
    ctx.lineTo(basinX - 150, basinY + 85);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#18120E";
    ctx.fillRect(0, basinY + 85, W, H - basinY - 85);

    drawTopCaptionProtectionVeil(ctx, "#0A0E1A", 0.62);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ice_wall_thawing_into_spring_arch") {
    // Visual parable of hardened hearts softening through Quran & mercy: frost plates parting before sunlit spring arch
    fillSky(ctx, [
      [0, "#06111F"],
      [0.36, "#173F5C"],
      [0.68, "#56A3A6"],
      [1, "#183B32"],
    ]);
    ctx.save();
    const thaw = 0.25 + 0.75 * (smootherstep01(progress01) * 0.84 + 0.16 * (0.5 + 0.5 * Math.sin(tSec * 1.4)));

    // Warm sunlit emerald sanctuary courtyard revealed behind the thawing frost
    const sunG = ctx.createRadialGradient(W * 0.5, 1020, 20, W * 0.5, 1020, 440 * pulse);
    sunG.addColorStop(0, "rgba(255, 240, 176, 0.92)");
    sunG.addColorStop(0.55, "rgba(110, 231, 183, 0.36)");
    sunG.addColorStop(1, "rgba(110, 231, 183, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(100, 540, 880, 960);

    // Lush emerald garden floor & stone pointed archway in center
    ctx.fillStyle = "#14532D";
    ctx.fillRect(0, 1380, W, H - 1380);
    ctx.strokeStyle = "#E5C17B";
    ctx.lineWidth = 26;
    drawPointedArchCutout(ctx, W * 0.5, 1390, 260, 680);
    ctx.stroke();

    // Parting translucent blue-silver frost plates extending seamlessly from y=0 + falling melt droplets
    const gap = 90 + thaw * 310;
    const iceG = ctx.createLinearGradient(0, 0, 0, 1440);
    iceG.addColorStop(0, "rgba(186, 230, 253, 0.08)");
    iceG.addColorStop(0.38, "rgba(186, 230, 253, 0.62)");
    iceG.addColorStop(1, "rgba(186, 230, 253, 0.56)");
    ctx.fillStyle = iceG;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.5 - gap + 30, 0);
    ctx.lineTo(W * 0.5 - gap - 55, 960);
    ctx.lineTo(W * 0.5 - gap + 20, 1440);
    ctx.lineTo(0, 1440);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W * 0.5 + gap - 30, 0);
    ctx.lineTo(W * 0.5 + gap + 55, 960);
    ctx.lineTo(W * 0.5 + gap - 20, 1440);
    ctx.lineTo(W, 1440);
    ctx.closePath();
    ctx.fill();

    // Glistening meltwater droplets falling from frost edges (C∞ cycleBell = 0% wrap pop)
    for (let d = 0; d < 20; d++) {
      const side = d % 2 === 0 ? -1 : 1;
      const dx = W * 0.5 + side * (gap + (d % 3) * 18);
      const u = wrap01((tSec * (260 + (d % 4) * 55) + d * 97) / 820);
      const dy = 560 + u * 820;
      const da = 0.92 * cycleBell(u);
      if (da < 0.005) continue;
      ctx.fillStyle = `rgba(224, 242, 254, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#06111F", 0.66);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_compass_rose_mosaic_aligning_zenith") {
    // Visual parable of Istiqamah: concentric marble & brass geometric rings rotating into true alignment
    fillSky(ctx, [
      [0, "#050914"],
      [0.5, "#10213A"],
      [1, "#07101E"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1130;
    const lock = 0.1 + 0.9 * smootherstep01(progress01);

    // True zenith golden alignment beam illuminating vertically as rings lock
    const beamAlpha = 0.22 + lock * 0.52;
    const beamG = ctx.createLinearGradient(cx, 460, cx, H);
    beamG.addColorStop(0, "rgba(255, 232, 158, 0)");
    beamG.addColorStop(0.5, `rgba(255, 232, 158, ${beamAlpha.toFixed(3)})`);
    beamG.addColorStop(1, "rgba(255, 232, 158, 0)");
    ctx.fillStyle = beamG;
    ctx.fillRect(cx - 56, 460, 112, H - 460);

    // Four concentric carved rings rotating smoothly into phase alignment
    const radii = [360, 275, 195, 115];
    const ringColors = ["#1E3A5F", "#134E4A", "#3B2F4A", "#78350F"];
    for (let i = 0; i < radii.length; i++) {
      const r = radii[i];
      const residualRot = (1 - lock) * Math.sin(tSec * (1.5 + i * 0.35) + i * 1.8) * 1.2 + Math.sin(tSec * 1.1) * 0.08 * (i + 1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(residualRot);

      ctx.fillStyle = ringColors[i];
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#F3C969";
      ctx.lineWidth = 8;
      ctx.stroke();

      // 12 radial brass inlays & north pointer notch
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        ctx.strokeStyle = k === 9 ? "#FEF08A" : "rgba(243, 201, 105, 0.45)";
        ctx.lineWidth = k === 9 ? 10 : 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 58), Math.sin(a) * (r - 58));
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Center 12-point golden star core
    ctx.fillStyle = "#FDE68A";
    drawNPointStarPath(ctx, cx, cy, 12, 72 * pulse, 36 * pulse, tSec * 0.35);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#050914", 0.72);
    ctx.restore();
    return;
  }

  // sabr_mirage_fading_before_true_wellspring
  // Surah An-Nur 24:39 parable: false heat-haze mirage fading to reveal a solid stone oasis wellspring
  fillSky(ctx, [
    [0, "#090D1C"],
    [0.36, "#2C2847"],
    [0.62, "#C9854B"],
    [1, "#221A14"],
  ]);
  ctx.save();

  // Upper desert dunes with wavering false mirage band fading away
  ctx.fillStyle = "#5C3D26";
  ctx.beginPath();
  ctx.moveTo(0, 1020);
  ctx.quadraticCurveTo(310, 945, 620, 1005);
  ctx.quadraticCurveTo(860, 960, W, 1015);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  const mirageAlpha = Math.max(0.08, (1 - progress01 * 0.75) * (0.45 + 0.25 * Math.sin(tSec * 3.4)));
  for (let m = 0; m < 4; m++) {
    const mx = 140 + Math.sin(tSec * 2.8 + m) * 75;
    ctx.fillStyle = `rgba(255, 232, 186, ${mirageAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + (m - 1.5) * 90 + mx * 0.3, 985 + m * 12, 220, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Foreground carved limestone wellspring overflowing with real crystal-turquoise water ripples
  const wx = W * 0.5;
  const wy = 1365;
  ctx.fillStyle = "#3E3532";
  ctx.beginPath();
  ctx.ellipse(wx, wy + 24, 340, 118, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#786B65";
  ctx.beginPath();
  ctx.ellipse(wx, wy, 330, 104, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0D9488";
  ctx.beginPath();
  ctx.ellipse(wx, wy, 275, 78, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let r = 0; r < 5; r++) {
    const u = wrap01(tSec * 0.68 + r / 5);
    const ra = Math.sin(u * Math.PI) * (1 - u * 0.35) * 0.84;
    if (ra < 0.005) continue;
    ctx.strokeStyle = `rgba(204, 251, 241, ${ra.toFixed(3)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(wx, wy, 34 + u * 230, 10 + u * 64, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Luminous turquoise-gold spring plume rising softly from center of true wellspring
  const plumeH = 120 + Math.sin(tSec * 2.9) * 26;
  const plumeG = ctx.createRadialGradient(wx, wy - 40, 10, wx, wy - 40, 210 * pulse);
  plumeG.addColorStop(0, "rgba(186, 255, 244, 0.78)");
  plumeG.addColorStop(1, "rgba(186, 255, 244, 0)");
  ctx.fillStyle = plumeG;
  ctx.beginPath();
  ctx.arc(wx, wy - 40, 210 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#CCFBF1";
  ctx.beginPath();
  ctx.ellipse(wx, wy - plumeH * 0.45, 24, plumeH * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  drawTopCaptionProtectionVeil(ctx, "#090D1C", 0.62);
  ctx.restore();
}
