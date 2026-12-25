/**
 * SABR 2D LIVING WORLDS — PACK 10 (+24 Signature 60fps Salafi Halal Worlds -> 256 Total)
 *
 * Combines two rich cinema storytelling tiers at 1080×1920 @ 60fps:
 *   A) 12 Interactive Faceless-Storyteller Stage Worlds:
 *      - Grounded architectural & natural stages hosting the 100% faceless 2D @sabr.stories4
 *        stickman actor (including new Pack 10 actions: unseal_wisdom_scroll, check_brass_sundial,
 *        sharpen_reed_qalam, offer_warm_bread, plus all prior actions) when
 *        `beat.action !== "symbolic_only"`, and automatically clearing to 0 human figures when
 *        `beat.action === "symbolic_only"`.
 *   B) 12 Pure Symbolic Kinetic Metaphor & Sacred Architecture Worlds:
 *      - 100% inanimate visual parables (Engraved Brass Sundial Sweeping Prayer Arc,
 *        Stone Millstone Grinding Wheat to Golden Flour, Sealed Scroll Unfurling Emerald Noor,
 *        Patient River Carving Granite Canyon, Concentric Brass Compass Rose Locking Polar Stars,
 *        Desert Acacia Blossoming After Night Rain, Obsidian Anvil Forging Glowing Steel,
 *        Multi-Tiered Stone Aqueduct Carrying Pure Stream, Carved Mashrabiya Casting 12-Point Star,
 *        Mountain Spring Filling Stepped Stone Cistern, Master Mason Plumb-Bob Aligning Stone Arch,
 *        Dawn Mist Lifting From Mirror Fjord).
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

export type Sabr2DPack10CharacterWorldId =
  | "sabr_bukhara_kalyan_brick_minaret_dawn"
  | "sabr_edirne_selimiye_stained_glass_arcade"
  | "sabr_tarim_hadhramaut_whitewashed_lime_courtyard"
  | "sabr_sarajevo_bascarsija_copper_lane_dusk"
  | "sabr_nizwa_oman_fort_ochre_terrace_palm"
  | "sabr_cordoba_madinat_al_zahra_marble_colonnade"
  | "sabr_konya_karatay_turquoise_tile_portal"
  | "sabr_cappadocia_tuff_stone_arch_valley_fajr"
  | "sabr_algiers_casbah_white_stepped_archway"
  | "sabr_khiva_ichan_qala_carved_pillar_hall"
  | "sabr_levant_cedar_terrace_rain_portico"
  | "sabr_rhodope_wooden_mosque_snow_courtyard";

export type Sabr2DPack10SymbolicWorldId =
  | "sabr_brass_sundial_shadow_sweeping_prayer_arc"
  | "sabr_millstone_grinding_wheat_into_golden_flour"
  | "sabr_sealed_scroll_unfurling_emerald_noor"
  | "sabr_river_carving_canyon_through_granite"
  | "sabr_compass_rose_locking_true_north_stars"
  | "sabr_desert_acacia_blossoming_after_night_rain"
  | "sabr_obsidian_anvil_forging_glowing_steel"
  | "sabr_arched_aqueduct_carrying_pure_stream"
  | "sabr_lattice_mashrabiya_casting_star_mandala"
  | "sabr_mountain_spring_filling_stone_cistern"
  | "sabr_golden_plummet_line_aligning_stone_arch"
  | "sabr_dawn_mist_lifting_from_still_fjord";

export type Sabr2DPack10WorldId =
  | Sabr2DPack10CharacterWorldId
  | Sabr2DPack10SymbolicWorldId;

export const SABR_2D_PACK10_CHARACTER_WORLDS: readonly Sabr2DPack10CharacterWorldId[] = [
  "sabr_bukhara_kalyan_brick_minaret_dawn",
  "sabr_edirne_selimiye_stained_glass_arcade",
  "sabr_tarim_hadhramaut_whitewashed_lime_courtyard",
  "sabr_sarajevo_bascarsija_copper_lane_dusk",
  "sabr_nizwa_oman_fort_ochre_terrace_palm",
  "sabr_cordoba_madinat_al_zahra_marble_colonnade",
  "sabr_konya_karatay_turquoise_tile_portal",
  "sabr_cappadocia_tuff_stone_arch_valley_fajr",
  "sabr_algiers_casbah_white_stepped_archway",
  "sabr_khiva_ichan_qala_carved_pillar_hall",
  "sabr_levant_cedar_terrace_rain_portico",
  "sabr_rhodope_wooden_mosque_snow_courtyard",
] as const;

export const SABR_2D_PACK10_SYMBOLIC_WORLDS: readonly Sabr2DPack10SymbolicWorldId[] = [
  "sabr_brass_sundial_shadow_sweeping_prayer_arc",
  "sabr_millstone_grinding_wheat_into_golden_flour",
  "sabr_sealed_scroll_unfurling_emerald_noor",
  "sabr_river_carving_canyon_through_granite",
  "sabr_compass_rose_locking_true_north_stars",
  "sabr_desert_acacia_blossoming_after_night_rain",
  "sabr_obsidian_anvil_forging_glowing_steel",
  "sabr_arched_aqueduct_carrying_pure_stream",
  "sabr_lattice_mashrabiya_casting_star_mandala",
  "sabr_mountain_spring_filling_stone_cistern",
  "sabr_golden_plummet_line_aligning_stone_arch",
  "sabr_dawn_mist_lifting_from_still_fjord",
] as const;

export const SABR_2D_PACK10_WORLDS: readonly Sabr2DPack10WorldId[] = [
  ...SABR_2D_PACK10_CHARACTER_WORLDS,
  ...SABR_2D_PACK10_SYMBOLIC_WORLDS,
] as const;

export function isSabr2DPack10World(id: string): id is Sabr2DPack10WorldId {
  return (SABR_2D_PACK10_WORLDS as readonly string[]).includes(id);
}

export interface Pack10BeatActorContext {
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
  const sway = Math.sin(tSec * 1.5 + phase) * 7 * scale;
  const lx = x + sway;
  const ly = topY + cordLen;

  ctx.save();
  ctx.strokeStyle = "#D4AF63";
  ctx.lineWidth = Math.max(2.5, 3.4 * scale);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  const glowR = 128 * scale * (1 + Math.sin(tSec * 2.3 + phase) * 0.08);
  const g = ctx.createRadialGradient(lx, ly + 36 * scale, 6, lx, ly + 36 * scale, glowR);
  g.addColorStop(0, "rgba(255, 234, 166, 0.85)");
  g.addColorStop(0.46, "rgba(245, 182, 78, 0.30)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 36 * scale, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Hexagonal architectural mosque brass lantern (0 Aladdin spout)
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

function drawPack10Hero(
  ctx: any,
  beat: Pack10BeatActorContext | undefined,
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

export function renderSabr2DPack10World(
  ctx: any,
  worldId: Sabr2DPack10WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 233,
  beat?: Pack10BeatActorContext,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER A: 12 INTERACTIVE FACELESS-STORYTELLER STAGE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_bukhara_kalyan_brick_minaret_dawn") {
    // Bukhara baked-brick geometric Kalyan minaret bands & turquoise ribbed courtyard dome at crisp amber Fajr
    fillSky(ctx, [
      [0, "#0C1328"],
      [0.36, "#2A2B4C"],
      [0.68, "#C06C3F"],
      [0.88, "#F5BE7A"],
      [1, "#231710"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Warm Fajr halo behind the Kalyan brick minaret
    const halo = ctx.createRadialGradient(800, 880, 20, 800, 880, 360 * pulse);
    halo.addColorStop(0, "rgba(255, 234, 176, 0.72)");
    halo.addColorStop(0.5, "rgba(235, 146, 72, 0.28)");
    halo.addColorStop(1, "rgba(235, 146, 72, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(800, 880, 360 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Tall tapered Kalyan baked-brick minaret with turquoise band & 16-arch lantern rotunda
    ctx.fillStyle = "#B87A4B";
    ctx.beginPath();
    ctx.moveTo(725, floorY);
    ctx.lineTo(752, 540);
    ctx.lineTo(848, 540);
    ctx.lineTo(875, floorY);
    ctx.closePath();
    ctx.fill();

    // Alternating geometric brick bands + turquoise glazed collar
    for (let b = 0; b < 7; b++) {
      const by = 620 + b * 105;
      ctx.fillStyle = b === 0 ? "#0D9488" : b % 2 === 0 ? "#8F5632" : "#D39762";
      ctx.fillRect(748 - b * 3, by, 104 + b * 6, 28);
    }
    // Crowned rotunda arches atop minaret
    ctx.fillStyle = "#9C6138";
    ctx.fillRect(740, 480, 120, 62);
    ctx.fillStyle = "#2A180F";
    for (let w = 0; w < 4; w++) {
      drawPointedArchCutout(ctx, 756 + w * 29, 536, 9, 34);
      ctx.fill();
    }

    // Ribbed turquoise glazed sanctuary dome on left
    ctx.fillStyle = "#0F766E";
    ctx.beginPath();
    ctx.arc(255, 860, 150, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = "#5EEAD4";
    ctx.lineWidth = 3.5;
    for (let r = -3; r <= 3; r++) {
      ctx.beginPath();
      ctx.moveTo(255, 712);
      ctx.quadraticCurveTo(255 + r * 44, 790, 255 + r * 40, 860);
      ctx.stroke();
    }

    // Grounded Bukhara pishtaq & brick courtyard arcade flush on floorY
    ctx.fillStyle = "#9E643B";
    ctx.fillRect(0, 860, 690, floorY - 860);
    for (const bx of [130, 355, 575]) {
      ctx.fillStyle = "#24150D";
      drawPointedArchCutout(ctx, bx, floorY, 82, 430);
      ctx.fill();
      ctx.strokeStyle = "#E6B47E";
      ctx.lineWidth = 7;
      ctx.stroke();
    }

    // Warm brick-paved courtyard floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#6E4A30");
    fg.addColorStop(1, "#22150D");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(245, 198, 140, 0.22)";
    ctx.lineWidth = 2;
    for (let k = -2; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 195, floorY);
      ctx.lineTo(W * 0.5 + (k * 195 - W * 0.5) * 1.68, H);
      ctx.stroke();
    }

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0B1122", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_edirne_selimiye_stained_glass_arcade") {
    // Ottoman Edirne red-and-cream ablaq marble gallery with tall stained-glass lancets casting jewel prisms
    fillSky(ctx, [
      [0, "#080D1B"],
      [0.45, "#15213B"],
      [0.85, "#233554"],
      [1, "#090E19"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Cream & deep-crimson Ottoman ablaq gallery wall flush on floorY
    ctx.fillStyle = "#D8CBB8";
    ctx.fillRect(0, 480, W, floorY - 480);
    for (let row = 0; row < 8; row++) {
      if (row % 2 === 1) {
        ctx.fillStyle = "#7F2D2D";
        ctx.fillRect(0, 520 + row * 110, W, 42);
      }
    }

    // Three tall Ottoman stained-glass lancet windows glowing with ruby, sapphire & amber panes
    const glassColors = ["#38BDF8", "#F59E0B", "#10B981"];
    for (let i = 0; i < 3; i++) {
      const wx = 220 + i * 320;
      ctx.fillStyle = "#172033";
      drawPointedArchCutout(ctx, wx, 1140, 92, 470);
      ctx.fill();

      // Jewel-toned geometric stained-glass lattice inside lancet
      ctx.save();
      drawPointedArchCutout(ctx, wx, 1140, 82, 452);
      ctx.clip();
      const paneG = ctx.createLinearGradient(wx, 690, wx, 1140);
      paneG.addColorStop(0, glassColors[i]);
      paneG.addColorStop(0.55, "#FDE68A");
      paneG.addColorStop(1, glassColors[(i + 1) % 3]);
      ctx.fillStyle = paneG;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(wx - 84, 685, 168, 460);
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 4;
      for (let ly = 740; ly < 1140; ly += 64) {
        ctx.beginPath();
        ctx.moveTo(wx - 84, ly);
        ctx.lineTo(wx + 84, ly);
        ctx.stroke();
      }
      ctx.restore();

      // Soft slanted stained-glass light prism falling cleanly onto floor
      const beam = ctx.createLinearGradient(wx, 1080, wx + 120, floorY + 120);
      beam.addColorStop(0, "rgba(253, 224, 130, 0.22)");
      beam.addColorStop(1, "rgba(56, 189, 248, 0.02)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(wx - 62, 1120);
      ctx.lineTo(wx + 62, 1120);
      ctx.lineTo(wx + 195, floorY + 110);
      ctx.lineTo(wx + 15, floorY + 110);
      ctx.closePath();
      ctx.fill();
    }

    // Anchored brass chain chandelier lanterns between arches
    drawHangingBrassLantern(ctx, 380, 480, 290, 0.85, tSec, 0.4);
    drawHangingBrassLantern(ctx, 700, 480, 290, 0.85, tSec, 1.9);

    // Polished Ottoman cream marble gallery floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#3D3A3A");
    fg.addColorStop(1, "#14151B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#080D1B", 0.8);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_tarim_hadhramaut_whitewashed_lime_courtyard") {
    // Yemeni Tarim lime-plaster arched portico, carved cedar mashrabiya & deep starry Hadhramaut night
    fillSky(ctx, [
      [0, "#040818"],
      [0.42, "#0D1A3D"],
      [0.78, "#1A3263"],
      [1, "#0B1020"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Crisp desert stars in upper sky
    for (let s = 0; s < 42; s++) {
      const sx = seeded01(seed, s * 2) * W;
      const sy = 120 + seeded01(seed, s * 2 + 1) * 520;
      const tw = 0.45 + 0.55 * Math.sin(tSec * 2.1 + s * 1.3);
      ctx.fillStyle = `rgba(255, 246, 214, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4 + seeded01(seed, s + 99) * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright whitewashed Hadhrami lime-plaster upper facade with stepped merlons & carved cedar shutters
    ctx.fillStyle = "#EAE3D2";
    ctx.fillRect(0, 680, W, floorY - 680);
    // Stepped Yemeni crenellations along parapet roofline
    for (let m = 0; m < 12; m++) {
      ctx.fillStyle = "#F5EFE0";
      ctx.beginPath();
      ctx.moveTo(m * 92 + 12, 680);
      ctx.lineTo(m * 92 + 46, 636);
      ctx.lineTo(m * 92 + 80, 680);
      ctx.closePath();
      ctx.fill();
    }

    // Carved dark-cedar mashrabiya upper lattice windows glowing warmly
    for (const wx of [185, 540, 895]) {
      ctx.fillStyle = "#6B4226";
      ctx.fillRect(wx - 58, 745, 116, 130);
      ctx.fillStyle = "#FCD34D";
      ctx.fillRect(wx - 44, 760, 88, 100);
      ctx.strokeStyle = "#4A2C18";
      ctx.lineWidth = 4;
      for (let gx = -24; gx <= 24; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(wx + gx, 760);
        ctx.lineTo(wx + gx, 860);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(wx - 44, 810);
      ctx.lineTo(wx + 44, 810);
      ctx.stroke();
    }

    // Grounded pointed-arch courtyard arcade bays flush on floorY
    for (const ax of [185, 540, 895]) {
      ctx.fillStyle = "#1E263D";
      drawPointedArchCutout(ctx, ax, floorY, 112, 470);
      ctx.fill();
      ctx.strokeStyle = "#C9B99B";
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    // Terracotta-and-limestone courtyard floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#7C5642");
    fg.addColorStop(1, "#261812");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#040818", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sarajevo_bascarsija_copper_lane_dusk") {
    // Historic Balkan stone-paved Sarajevan artisan lane with wooden eaves, arched Sebilj pavilion & lanterns
    fillSky(ctx, [
      [0, "#0A1022"],
      [0.38, "#1F2E52"],
      [0.72, "#7C4D46"],
      [0.92, "#D48C5E"],
      [1, "#181414"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Distant twilight Balkan hills silhouette
    ctx.fillStyle = "#1D243B";
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.quadraticCurveTo(280, 910, 560, 1005);
    ctx.quadraticCurveTo(830, 890, W, 980);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    // Left & right traditional wooden-eave Balkan artisan shops framing the cobbled lane
    ctx.fillStyle = "#3E2C22";
    ctx.fillRect(0, 740, 260, floorY - 740);
    ctx.fillRect(W - 260, 720, 260, floorY - 720);
    // Projecting tiled roofs
    ctx.fillStyle = "#6B3326";
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.lineTo(315, 795);
    ctx.lineTo(0, 795);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 720);
    ctx.lineTo(W - 315, 780);
    ctx.lineTo(W, 780);
    ctx.closePath();
    ctx.fill();

    // Grounded octagonal wooden Sebilj fountain silhouette at center-right flush on floorY
    ctx.fillStyle = "#5B4333";
    ctx.fillRect(625, floorY - 220, 170, 220);
    ctx.fillStyle = "#2E2119";
    ctx.beginPath();
    ctx.moveTo(595, floorY - 220);
    ctx.lineTo(710, floorY - 330);
    ctx.lineTo(825, floorY - 220);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(660, floorY - 190, 100, 78);

    // Warm shopfront windows & copper trays
    ctx.fillStyle = "#FBBF24";
    ctx.fillRect(55, 1020, 130, 165);
    ctx.fillRect(W - 185, 1000, 130, 165);

    // Hanging brass street lanterns anchored from wooden eaves
    drawHangingBrassLantern(ctx, 275, 795, 130, 0.82, tSec, 0.3);
    drawHangingBrassLantern(ctx, W - 275, 780, 130, 0.82, tSec, 1.7);

    // Wet dusk basalt cobblestones reflecting lantern gold
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#3A3739");
    fg.addColorStop(1, "#161518");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = "rgba(255, 220, 150, 0.08)";
      ctx.fillRect(120 + (r % 2) * 45, floorY + 28 + r * 68, W - 240, 10);
    }

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 410,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "navy",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#0A1022", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_nizwa_oman_fort_ochre_terrace_palm") {
    // Omani Nizwa curved ochre fortress parapet overlooking date-palm oasis ridges & falaj water channel
    fillSky(ctx, [
      [0, "#120E1D"],
      [0.34, "#4C2938"],
      [0.64, "#B85D3B"],
      [0.86, "#F2B674"],
      [1, "#2A1B12"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Distant jagged Al-Hajar limestone mountains bathed in warm Maghrib glow
    ctx.fillStyle = "#5B3B39";
    ctx.beginPath();
    ctx.moveTo(0, 1090);
    ctx.lineTo(190, 920);
    ctx.lineTo(390, 1030);
    ctx.lineTo(640, 880);
    ctx.lineTo(890, 995);
    ctx.lineTo(W, 910);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    // Lush silhouette of oasis date-palm canopy rising gently behind the fortress parapet
    for (const px of [150, 310, 880, 995]) {
      const sway = Math.sin(tSec * 1.4 + px * 0.02) * 10;
      ctx.fillStyle = "#1E3A2F";
      ctx.fillRect(px - 10, 980, 20, 260);
      for (let f = -3; f <= 3; f++) {
        ctx.strokeStyle = "#264B3A";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(px, 985);
        ctx.quadraticCurveTo(px + f * 34 + sway, 935, px + f * 58 + sway * 1.4, 998 + Math.abs(f) * 8);
        ctx.stroke();
      }
    }

    // Iconic curved Nizwa mudbrick tower & crenellated terrace parapet wall
    ctx.fillStyle = "#C89561";
    ctx.fillRect(580, 740, 340, 440);
    ctx.fillStyle = "#B5814E";
    ctx.fillRect(0, 1120, W, floorY - 1120);
    // Triangular Omani parapet teeth along terrace wall
    for (let t = 0; t < 11; t++) {
      ctx.fillStyle = "#D9A773";
      ctx.beginPath();
      ctx.moveTo(t * 100 + 8, 1120);
      ctx.lineTo(t * 100 + 50, 1072);
      ctx.lineTo(t * 100 + 92, 1120);
      ctx.closePath();
      ctx.fill();
    }

    // Ochre sandstone fortress terrace floor with sparkling falaj stone water channel along front edge
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#8B603C");
    fg.addColorStop(1, "#322014");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#0F766E";
    ctx.fillRect(0, floorY + 135, W, 38);
    ctx.fillStyle = "rgba(255, 232, 170, 0.35)";
    for (let w = 0; w < 5; w++) {
      const rx = 80 + w * 210 + Math.sin(tSec * 2.2 + w) * 18;
      ctx.fillRect(rx, floorY + 148, 86, 6);
    }

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 410,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#120E1D", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cordoba_madinat_al_zahra_marble_colonnade") {
    // Andalusian carved limestone triple horseshoe colonnade with emerald reflecting pool at golden sunset
    fillSky(ctx, [
      [0, "#10142A"],
      [0.38, "#383254"],
      [0.72, "#C87D55"],
      [0.92, "#FAD7A0"],
      [1, "#1C1814"],
    ]);
    ctx.save();
    const floorY = 1442;

    // Warm sunset sun disc low behind center arch
    const sunG = ctx.createRadialGradient(W * 0.5, 1180, 16, W * 0.5, 1180, 320 * pulse);
    sunG.addColorStop(0, "rgba(255, 245, 210, 0.85)");
    sunG.addColorStop(0.5, "rgba(244, 164, 96, 0.30)");
    sunG.addColorStop(1, "rgba(244, 164, 96, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(W * 0.5, 1180, 320 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Carved cream-limestone Andalusian triple-arch hall facade
    ctx.fillStyle = "#DECDB4";
    ctx.fillRect(0, 620, W, 240);
    // Geometric carved stone alfiz molding frame
    ctx.strokeStyle = "#A38A68";
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 660, W - 96, 180);

    // Alternating stone-and-terracotta voussoir horseshoe arches & slender marble columns flush on floorY
    const piers = [90, 390, 690, 990];
    for (let i = 0; i < 3; i++) {
      const cx = (piers[i] + piers[i + 1]) * 0.5;
      ctx.strokeStyle = i === 1 ? "#B91C1C" : "#9A3412";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.arc(cx, 1020, 138, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = "#F5ECE0";
      ctx.lineWidth = 10;
      ctx.setLineDash([18, 18]);
      ctx.beginPath();
      ctx.arc(cx, 1020, 138, Math.PI, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const px of piers) {
      ctx.fillStyle = "#E8DEC9";
      ctx.fillRect(px - 20, 990, 40, floorY - 990);
      ctx.fillStyle = "#B8A07E";
      ctx.fillRect(px - 30, 972, 60, 24);
      ctx.fillRect(px - 28, floorY - 26, 56, 26);
    }

    // Limestone terrace floor & tranquil emerald garden reflecting basin on right
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#756857");
    fg.addColorStop(1, "#25201B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#115E59";
    ctx.fillRect(580, floorY + 55, 430, 110);
    ctx.strokeStyle = "#D6C5A9";
    ctx.lineWidth = 10;
    ctx.strokeRect(580, floorY + 55, 430, 110);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 380,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#10142A", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_konya_karatay_turquoise_tile_portal") {
    // Seljuk Anatolian carved marble portal inlaid with interlocking cobalt & turquoise stars
    fillSky(ctx, [
      [0, "#050B1C"],
      [0.45, "#0D2042"],
      [0.85, "#153A63"],
      [1, "#070E1D"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Monumental Seljuk pale-limestone portal facade flush on floorY
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(75, 520, W - 150, floorY - 520);
    // Deep cobalt & turquoise ceramic tile inlay border framing the portal
    ctx.strokeStyle = "#0284C7";
    ctx.lineWidth = 26;
    ctx.strokeRect(115, 560, W - 230, floorY - 570);
    ctx.strokeStyle = "#2DD4BF";
    ctx.lineWidth = 6;
    ctx.strokeRect(138, 582, W - 276, floorY - 592);

    // Central recessed Seljuk muqarnas portal arch with glowing turquoise ceramic star cupola
    ctx.fillStyle = "#0F1E3A";
    drawPointedArchCutout(ctx, W * 0.5, floorY, 275, 760);
    ctx.fill();

    // Glowing interlocking 12-point Karatay turquoise star medallion inside portal tympanum
    const starGlow = 0.78 + Math.sin(tSec * 2.0) * 0.14;
    ctx.save();
    ctx.globalAlpha = starGlow;
    ctx.fillStyle = "#2DD4BF";
    drawNPointStarPath(ctx, W * 0.5, 920, 12, 92, 54, tSec * 0.08);
    ctx.fill();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Anchored sanctuary lantern hanging inside portal arch
    drawHangingBrassLantern(ctx, W * 0.5, 685, 115, 0.85, tSec, 0.6);

    // Dark-slate Seljuk courtyard paving
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#334155");
    fg.addColorStop(1, "#0F172A");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#050B1C", 0.8);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cappadocia_tuff_stone_arch_valley_fajr") {
    // Sculpted pale sandstone valley arches overlooking rosy mist-filled Anatolian canyon ridges at Fajr
    fillSky(ctx, [
      [0, "#0F132A"],
      [0.35, "#3A315B"],
      [0.66, "#B96C7A"],
      [0.88, "#F8CCA2"],
      [1, "#2A1F1B"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Layered rose-sandstone valley ridges & carved tuff spires in distance
    ctx.fillStyle = "#8C5B5A";
    ctx.beginPath();
    ctx.moveTo(0, 1180);
    ctx.quadraticCurveTo(220, 990, 440, 1085);
    ctx.quadraticCurveTo(720, 945, W, 1060);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    // Soft glowing Fajr mist drifting gently along canyon floor
    const mistDrift = Math.sin(tSec * 0.9) * 28;
    const mistG = ctx.createLinearGradient(0, 1120, 0, 1340);
    mistG.addColorStop(0, "rgba(254, 226, 202, 0)");
    mistG.addColorStop(0.5, "rgba(254, 226, 202, 0.36)");
    mistG.addColorStop(1, "rgba(254, 226, 202, 0)");
    ctx.fillStyle = mistG;
    ctx.fillRect(mistDrift - 40, 1120, W + 80, 220);

    // Foreground carved tuff-stone sanctuary arch pillars framing left & right edges flush on floorY
    ctx.fillStyle = "#C7A689";
    ctx.fillRect(0, 620, 145, floorY - 620);
    ctx.fillRect(W - 145, 620, 145, floorY - 620);
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.lineTo(W, 620);
    ctx.lineTo(W, 745);
    ctx.quadraticCurveTo(W * 0.5, 575, 0, 745);
    ctx.closePath();
    ctx.fill();

    // Carved stone lookout terrace floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#7C6453");
    fg.addColorStop(1, "#2A201A");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "travel_tunic",
    });

    drawTopCaptionProtectionVeil(ctx, "#0F132A", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_algiers_casbah_white_stepped_archway") {
    // Mediterranean whitewashed stepped limestone alleyway with cedar lintels, cobalt wooden doors & dusk sea glow
    fillSky(ctx, [
      [0, "#071429"],
      [0.42, "#12345E"],
      [0.78, "#2B6CA3"],
      [1, "#0B1626"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Whitewashed Mediterranean Casbah walls on left & right with structural cedar cross-beams overhead
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(0, 560, 270, floorY - 560);
    ctx.fillRect(W - 270, 540, 270, floorY - 540);
    // Overhead whitewashed arched bridge spanning the quiet Casbah lane
    ctx.fillStyle = "#F1F5F9";
    ctx.beginPath();
    ctx.moveTo(250, 580);
    ctx.lineTo(W - 250, 580);
    ctx.lineTo(W - 250, 860);
    ctx.quadraticCurveTo(W * 0.5, 700, 250, 860);
    ctx.closePath();
    ctx.fill();

    // Iconic deep-cobalt arched wooden doors flush on left & right walls
    for (const dx of [135, W - 135]) {
      ctx.fillStyle = "#1D4ED8";
      drawPointedArchCutout(ctx, dx, floorY, 68, 320);
      ctx.fill();
      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    // Grounded terracotta planter with emerald olive foliage beside right doorway
    ctx.fillStyle = "#B45309";
    ctx.fillRect(W - 255, floorY - 96, 62, 96);
    ctx.fillStyle = "#15803D";
    ctx.beginPath();
    ctx.arc(W - 224, floorY - 126, 48, 0, Math.PI * 2);
    ctx.fill();

    // Hanging lantern anchored cleanly to center of Casbah arch bridge
    drawHangingBrassLantern(ctx, W * 0.5, 780, 110, 0.85, tSec, 1.1);

    // Smooth pale-limestone stepped alley floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#64748B");
    fg.addColorStop(1, "#1E293B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 455,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "ivory",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#071429", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_khiva_ichan_qala_carved_pillar_hall") {
    // Central Asian Khiva Juma-style hypostyle forest of carved walnut columns on stone plinths & skylight beams
    fillSky(ctx, [
      [0, "#100B08"],
      [0.45, "#261A12"],
      [0.85, "#3E2A1D"],
      [1, "#140D09"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Warm dark-timber ceiling with crisp sunlit rectangular skylight opening pouring golden shafts
    ctx.fillStyle = "#22160F";
    ctx.fillRect(0, 480, W, 140);
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(390, 560, 300, 36);

    const beam = ctx.createLinearGradient(540, 595, 540, floorY);
    beam.addColorStop(0, "rgba(255, 236, 175, 0.36)");
    beam.addColorStop(1, "rgba(255, 236, 175, 0.04)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(390, 596);
    ctx.lineTo(690, 596);
    ctx.lineTo(860, floorY);
    ctx.lineTo(220, floorY);
    ctx.closePath();
    ctx.fill();

    // Forest of carved dark-walnut Khiva wooden columns seated on carved limestone plinths flush on floorY
    const cols = [125, 315, 765, 955];
    for (let i = 0; i < cols.length; i++) {
      const cx = cols[i];
      // Carved stone base plinth
      ctx.fillStyle = "#A8A29E";
      ctx.fillRect(cx - 34, floorY - 58, 68, 58);
      // Tapered carved walnut pillar shaft
      ctx.fillStyle = i === 1 || i === 2 ? "#5C3A21" : "#442A17";
      ctx.fillRect(cx - 22, 600, 44, floorY - 658);
      // Carved floral capital flare at ceiling beam
      ctx.fillStyle = "#7C4D2B";
      ctx.beginPath();
      ctx.moveTo(cx - 42, 600);
      ctx.lineTo(cx + 42, 600);
      ctx.lineTo(cx + 24, 655);
      ctx.lineTo(cx - 24, 655);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle turquoise Khiva majolica frieze band along rear sanctuary wall
    ctx.fillStyle = "#0F766E";
    ctx.fillRect(0, 1140, W, 42);
    ctx.fillStyle = "#5EEAD4";
    ctx.fillRect(0, 1140, W, 6);
    ctx.fillRect(0, 1176, W, 6);

    // Smooth fired-clay Khiva hall floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#4B3525");
    fg.addColorStop(1, "#19100A");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 485,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "sand",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#100B08", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_levant_cedar_terrace_rain_portico") {
    // Stone-arched Levantine mountain terrace overlooking misty cedar slopes during gentle silver rain
    fillSky(ctx, [
      [0, "#09121E"],
      [0.42, "#1A2E42"],
      [0.78, "#334F63"],
      [1, "#111A22"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Misty green-slate mountain cedar slopes in background
    ctx.fillStyle = "#1E3A3A";
    ctx.beginPath();
    ctx.moveTo(0, 1160);
    ctx.quadraticCurveTo(320, 960, 620, 1080);
    ctx.quadraticCurveTo(860, 960, W, 1040);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    // Gentle silver rain streaks falling strictly outside the arched stone portico (smooth continuous phase)
    ctx.strokeStyle = "rgba(186, 230, 253, 0.34)";
    ctx.lineWidth = 2.2;
    for (let r = 0; r < 46; r++) {
      const rx = seeded01(seed, r * 3) * W;
      const speed = 380 + seeded01(seed, r * 3 + 1) * 180;
      const rawY = seeded01(seed, r * 3 + 2) * 900 + tSec * speed;
      const ry = 560 + (((rawY % 820) + 820) % 820);
      const fade = Math.sin(((ry - 560) / 820) * Math.PI);
      ctx.globalAlpha = 0.38 * Math.max(0, fade);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 34);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Grounded pale-limestone Levantine terrace balustrade & twin arched shelter piers flush on floorY
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, 1265, W, 36);
    for (let b = 60; b < W; b += 72) {
      ctx.fillRect(b, 1300, 26, floorY - 1300);
    }
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, 540, 130, floorY - 540);
    ctx.fillRect(W - 130, 540, 130, floorY - 540);
    ctx.beginPath();
    ctx.moveTo(0, 540);
    ctx.lineTo(W, 540);
    ctx.lineTo(W, 710);
    ctx.quadraticCurveTo(W * 0.5, 550, 0, 710);
    ctx.closePath();
    ctx.fill();

    // Warm sheltering brass lantern hanging under the stone portico arch
    drawHangingBrassLantern(ctx, 275, 650, 120, 0.85, tSec, 0.2);

    // Rain-kissed stone portico floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#334155");
    fg.addColorStop(1, "#0F172A");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "slate",
      garmentMode: "flowing_thobe",
      drawReflection: true,
    });

    drawTopCaptionProtectionVeil(ctx, "#09121E", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_rhodope_wooden_mosque_snow_courtyard") {
    // Quiet Bulgarian Rhodope stone-and-timber courtyard framed by snow-dusted spruce pines & amber windows
    fillSky(ctx, [
      [0, "#0A1324"],
      [0.38, "#1E3254"],
      [0.74, "#5A7396"],
      [0.92, "#DCE6F2"],
      [1, "#1C2430"],
    ]);
    ctx.save();
    const floorY = 1445;

    // Snow-dusted Rhodope spruce pine silhouettes along mountain horizon
    for (const [px, ph] of [
      [110, 320],
      [225, 260],
      [885, 290],
      [990, 340],
    ]) {
      ctx.fillStyle = "#172E2A";
      ctx.beginPath();
      ctx.moveTo(px, floorY - ph);
      ctx.lineTo(px + 82, floorY - 40);
      ctx.lineTo(px - 82, floorY - 40);
      ctx.closePath();
      ctx.fill();
      // Crisp white snow cap tiers on spruce boughs
      ctx.fillStyle = "#E2E8F0";
      ctx.beginPath();
      ctx.moveTo(px, floorY - ph);
      ctx.lineTo(px + 34, floorY - ph + 75);
      ctx.lineTo(px - 34, floorY - ph + 75);
      ctx.closePath();
      ctx.fill();
    }

    // Traditional Rhodope dressed-stone & dark-timber sanctuary hall with pitched slate roof & wooden minaret
    ctx.fillStyle = "#E7E5E4";
    ctx.fillRect(210, 880, 660, floorY - 880);
    // Dark-timber framing beams
    ctx.fillStyle = "#442B1B";
    ctx.fillRect(210, 880, 660, 26);
    ctx.fillRect(210, 1130, 660, 20);
    // Pitched snow-blanketed Rhodope roof
    ctx.fillStyle = "#F1F5F9";
    ctx.beginPath();
    ctx.moveTo(165, 885);
    ctx.lineTo(540, 720);
    ctx.lineTo(915, 885);
    ctx.closePath();
    ctx.fill();
    // Slender timber-clad minaret rising on right
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(760, 560, 56, 320);
    ctx.fillStyle = "#94A3B8";
    ctx.beginPath();
    ctx.moveTo(752, 560);
    ctx.lineTo(788, 490);
    ctx.lineTo(824, 560);
    ctx.closePath();
    ctx.fill();

    // Warm amber glowing arched windows welcoming the believer from winter chill
    for (const wx of [340, 540, 700]) {
      ctx.fillStyle = "#FBBF24";
      drawPointedArchCutout(ctx, wx, 1110, 44, 155);
      ctx.fill();
      ctx.strokeStyle = "#442B1B";
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    // Swept stone courtyard flagstones bordered by soft snow banks
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, "#64748B");
    fg.addColorStop(1, "#1E293B");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(241, 245, 249, 0.72)";
    ctx.fillRect(0, floorY, 175, 28);
    ctx.fillRect(W - 175, floorY, 175, 28);

    drawPack10Hero(ctx, beat, tSec, progress01, voiceEnergy, {
      baseX: 430,
      floorY,
      scale: 1.06,
      facing: 1,
      garmentColor: "emerald",
      garmentMode: "flowing_thobe",
    });

    drawTopCaptionProtectionVeil(ctx, "#0A1324", 0.78);
    ctx.restore();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER B: 12 PURE SYMBOLIC KINETIC METAPHOR & SACRED ARCHITECTURE WORLDS
  // ═══════════════════════════════════════════════════════════════════════════

  if (worldId === "sabr_brass_sundial_shadow_sweeping_prayer_arc") {
    // Monumental engraved brass garden sundial whose crisp shadow sweeps gracefully across prayer-time arcs
    fillSky(ctx, [
      [0, "#080D1C"],
      [0.44, "#1C294A"],
      [0.82, "#3E3224"],
      [1, "#0B0D14"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1135;

    // Grounded carved limestone pedestal holding the circular brass sundial plate
    ctx.fillStyle = "#78716C";
    ctx.fillRect(cx - 120, cy + 165, 240, H - (cy + 165));
    ctx.fillStyle = "#A8A29E";
    ctx.fillRect(cx - 165, cy + 145, 330, 32);

    // Circular engraved brass sundial plate with radiating prayer-hour lines
    const plateR = 290;
    const plateG = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, plateR);
    plateG.addColorStop(0, "#FDE68A");
    plateG.addColorStop(0.55, "#CA8A04");
    plateG.addColorStop(1, "#713F12");
    ctx.fillStyle = plateG;
    ctx.beginPath();
    ctx.arc(cx, cy, plateR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Inner engraved rings & 5 sacred time markers along upper arc
    ctx.strokeStyle = "rgba(42, 24, 8, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, plateR * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, plateR * 0.48, 0, Math.PI * 2);
    ctx.stroke();

    for (let h = 0; h < 12; h++) {
      const a = Math.PI + (h / 11) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * plateR * 0.48, cy + Math.sin(a) * plateR * 0.48);
      ctx.lineTo(cx + Math.cos(a) * plateR * 0.88, cy + Math.sin(a) * plateR * 0.88);
      ctx.stroke();
    }

    // Sweeping gnomon shadow across the dial face
    const shadowAngle = Math.PI + (0.14 + progress01 * 0.72) * Math.PI;
    ctx.fillStyle = "rgba(15, 23, 42, 0.56)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(shadowAngle - 0.08) * plateR * 0.86, cy + Math.sin(shadowAngle - 0.08) * plateR * 0.86);
    ctx.lineTo(cx + Math.cos(shadowAngle + 0.08) * plateR * 0.86, cy + Math.sin(shadowAngle + 0.08) * plateR * 0.86);
    ctx.closePath();
    ctx.fill();

    // Triangular raised brass gnomon blade at center
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 45);
    ctx.lineTo(cx + 12, cy + 45);
    ctx.lineTo(cx, cy - 155);
    ctx.closePath();
    ctx.fill();

    // Golden sunbeam glint highlighting the active hour notch
    const hx = cx + Math.cos(shadowAngle) * plateR * 0.78;
    const hy = cy + Math.sin(shadowAngle) * plateR * 0.78;
    const glint = ctx.createRadialGradient(hx, hy, 4, hx, hy, 64 * pulse);
    glint.addColorStop(0, "rgba(255, 250, 210, 0.92)");
    glint.addColorStop(1, "rgba(255, 250, 210, 0)");
    ctx.fillStyle = glint;
    ctx.beginPath();
    ctx.arc(hx, hy, 64 * pulse, 0, Math.PI * 2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#080D1C", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_millstone_grinding_wheat_into_golden_flour") {
    // Steadfast carved granite millstone rotating smoothly, turning raw grain into radiant golden flour cascades
    fillSky(ctx, [
      [0, "#120C08"],
      [0.46, "#2C1D13"],
      [0.84, "#4A311F"],
      [1, "#160F0A"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1140;

    // Warm sunbeam shaft descending across the rotating millstone
    const beam = ctx.createLinearGradient(240, 520, 760, 1540);
    beam.addColorStop(0, "rgba(254, 226, 150, 0.28)");
    beam.addColorStop(1, "rgba(254, 226, 150, 0.03)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(180, 520);
    ctx.lineTo(440, 520);
    ctx.lineTo(860, 1580);
    ctx.lineTo(420, 1580);
    ctx.closePath();
    ctx.fill();

    // Grounded stone basin & golden heaped flour mound beneath millstone
    ctx.fillStyle = "#57534E";
    ctx.fillRect(190, cy + 160, W - 380, H - (cy + 160));
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 168, 315, 76, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower stationary bedstone & upper rotating carved runner millstone
    ctx.fillStyle = "#78716C";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 70, 260, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#A8A29E";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 255, 92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rotating radial carved stone grooves
    ctx.strokeStyle = "#44403C";
    ctx.lineWidth = 4;
    for (let g = 0; g < 16; g++) {
      const a = tSec * 0.85 + (g * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 18);
      ctx.lineTo(cx + Math.cos(a) * 245, cy + Math.sin(a) * 86);
      ctx.stroke();
    }

    // Center grain hopper eye & vertical timber handle turning with the stone
    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 48, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    const hx = cx + Math.cos(tSec * 0.85) * 185;
    const hy = cy + Math.sin(tSec * 0.85) * 64;
    ctx.fillStyle = "#78350F";
    ctx.fillRect(hx - 14, hy - 145, 28, 145);

    // Rising & cascading luminous golden flour motes around millstone rim
    for (let m = 0; m < 36; m++) {
      const a = seeded01(seed, m * 3) * Math.PI * 2;
      const dist = 210 + seeded01(seed, m * 3 + 1) * 110;
      const floatY = Math.sin(tSec * 2.2 + m * 0.9) * 35;
      const mx = cx + Math.cos(a) * dist;
      const my = cy + 65 + Math.sin(a) * 58 + floatY;
      ctx.fillStyle = "rgba(254, 240, 165, 0.75)";
      ctx.beginPath();
      ctx.arc(mx, my, 3 + seeded01(seed, m + 77) * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#120C08", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sealed_scroll_unfurling_emerald_noor") {
    // Illuminated parchment scroll unrolling smoothly across dark velvet void, radiating emerald & gold geometry
    fillSky(ctx, [
      [0, "#040C0E"],
      [0.45, "#0B2428"],
      [0.82, "#133B3F"],
      [1, "#050E10"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1120;
    const openW = 140 + progress01 * 560;

    // Radiant emerald-and-gold illumination halo behind the unrolling manuscript
    const halo = ctx.createRadialGradient(cx, cy, 30, cx, cy, 430 * pulse);
    halo.addColorStop(0, "rgba(110, 231, 183, 0.52)");
    halo.addColorStop(0.5, "rgba(250, 204, 21, 0.18)");
    halo.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 430 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Unrolled ivory parchment leaf with golden double border & geometric linework (no Latin/random text)
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(cx - openW * 0.5, cy - 235, openW, 470);
    ctx.strokeStyle = "#CA8A04";
    ctx.lineWidth = 6;
    ctx.strokeRect(cx - openW * 0.5 + 18, cy - 215, Math.max(8, openW - 36), 430);

    // Glowing emerald & gold decorative geometric lines illuminating across the scroll
    const lineCount = 6;
    for (let i = 0; i < lineCount; i++) {
      const ly = cy - 145 + i * 58;
      const lw = Math.max(0, openW - 110) * (0.72 + 0.24 * Math.sin(i * 1.4));
      ctx.fillStyle = i % 2 === 0 ? "#047857" : "#B45309";
      ctx.fillRect(cx - lw * 0.5, ly, lw, 9);
    }

    // Left & right turned walnut wooden scroll rollers with brass finials
    for (const side of [-1, 1]) {
      const rx = cx + side * (openW * 0.5);
      ctx.fillStyle = "#5C3A21";
      ctx.beginPath();
      ctx.roundRect(rx - 26, cy - 260, 52, 520, 18);
      ctx.fill();
      ctx.fillStyle = "#EAB308";
      ctx.beginPath();
      ctx.arc(rx, cy - 274, 22, 0, Math.PI * 2);
      ctx.arc(rx, cy + 274, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#040C0E", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_river_carving_canyon_through_granite") {
    // Patient turquoise mountain river carving a deep canyon through towering granite walls over time
    fillSky(ctx, [
      [0, "#081220"],
      [0.36, "#1E3A5F"],
      [0.72, "#7C5248"],
      [1, "#101820"],
    ]);
    ctx.save();

    // Towering left & right sheer stepped granite canyon walls
    ctx.fillStyle = "#4B4449";
    ctx.beginPath();
    ctx.moveTo(0, 540);
    ctx.lineTo(385, 620);
    ctx.lineTo(445, 1100);
    ctx.lineTo(295, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#3E383D";
    ctx.beginPath();
    ctx.moveTo(W, 520);
    ctx.lineTo(W - 385, 610);
    ctx.lineTo(W - 445, 1100);
    ctx.lineTo(W - 295, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Stratified amber/slate geological stone bands on canyon cliff faces
    ctx.strokeStyle = "rgba(214, 179, 146, 0.25)";
    ctx.lineWidth = 6;
    for (let b = 0; b < 8; b++) {
      const by = 680 + b * 125;
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.lineTo(380, by + 22);
      ctx.moveTo(W, by - 12);
      ctx.lineTo(W - 380, by + 16);
      ctx.stroke();
    }

    // Winding luminous turquoise river carving through canyon floor toward foreground
    const riverG = ctx.createLinearGradient(0, 1080, 0, H);
    riverG.addColorStop(0, "#38BDF8");
    riverG.addColorStop(0.5, "#0D9488");
    riverG.addColorStop(1, "#064E3B");
    ctx.fillStyle = riverG;
    ctx.beginPath();
    ctx.moveTo(455, 1090);
    ctx.lineTo(625, 1090);
    ctx.quadraticCurveTo(735, 1420, 790, H);
    ctx.lineTo(290, H);
    ctx.quadraticCurveTo(355, 1420, 455, 1090);
    ctx.closePath();
    ctx.fill();

    // Smooth flowing white-gold water current shimmer ribbons
    for (let w = 0; w < 9; w++) {
      const wy = 1160 + w * 78;
      const spread = 68 + w * 22;
      const shift = Math.sin(tSec * 2.4 + w * 0.8) * 18;
      ctx.strokeStyle = "rgba(224, 242, 254, 0.55)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - spread + shift, wy);
      ctx.quadraticCurveTo(W * 0.5 + shift, wy - 12, W * 0.5 + spread + shift, wy);
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#081220", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_compass_rose_locking_true_north_stars") {
    // Giant concentric engraved brass compass rose locking into steady alignment beneath a starry polar dome
    fillSky(ctx, [
      [0, "#030714"],
      [0.48, "#0A193A"],
      [0.86, "#132B59"],
      [1, "#040917"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1130;

    // Rotating crisp polar star field
    for (let s = 0; s < 54; s++) {
      const a = seeded01(seed, s * 3) * Math.PI * 2 + tSec * 0.04;
      const r = 110 + seeded01(seed, s * 3 + 1) * 540;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r;
      if (sy < 440 || sy > H - 80) continue;
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.4 + 0.5 * Math.sin(tSec * 2 + s)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + seeded01(seed, s + 11) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric engraved brass degree rings
    for (const [r, lw, col] of [
      [345, 10, "#B45309"],
      [310, 4, "#FDE047"],
      [230, 6, "#D97706"],
    ] as Array<[number, number, string]>) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 8-point brass compass rose damping smoothly into locked true alignment
    const lockWobble = Math.exp(-progress01 * 3.8) * Math.sin(tSec * 5.2) * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lockWobble);
    ctx.fillStyle = "#D97706";
    drawNPointStarPath(ctx, 0, 0, 8, 295, 76, 0);
    ctx.fill();
    ctx.fillStyle = "#FEF08A";
    drawNPointStarPath(ctx, 0, 0, 4, 315, 62, -Math.PI / 2);
    ctx.fill();
    ctx.restore();

    // Central luminous sapphire & gold pivot jewel
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 95 * pulse);
    glow.addColorStop(0, "rgba(254, 249, 195, 0.95)");
    glow.addColorStop(0.5, "rgba(56, 189, 248, 0.4)");
    glow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 95 * pulse, 0, Math.PI * 2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#030714", 0.8);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_acacia_blossoming_after_night_rain") {
    // Deep-rooted desert acacia emerging from gentle rain into glowing golden-emerald blossoms
    fillSky(ctx, [
      [0, "#07101E"],
      [0.42, "#142942"],
      [0.74, "#254E5A"],
      [0.92, "#4B6F68"],
      [1, "#161B1A"],
    ]);
    ctx.save();
    const groundY = 1495;

    // Grounded desert earth dune ridge flush to bottom
    ctx.fillStyle = "#3D2B1F";
    ctx.beginPath();
    ctx.moveTo(0, groundY + 25);
    ctx.quadraticCurveTo(W * 0.5, groundY - 45, W, groundY + 20);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Deep-rooted sculpted desert acacia trunk & spreading umbrella branches
    ctx.strokeStyle = "#5C3D28";
    ctx.lineCap = "round";
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, groundY + 12);
    ctx.quadraticCurveTo(W * 0.5 - 24, 1280, W * 0.5 + 10, 1080);
    ctx.stroke();

    const branches: Array<[number, number, number]> = [
      [W * 0.5 + 10, 1080, 260],
      [W * 0.5 + 10, 1080, 820],
      [W * 0.5, 1150, 385],
      [W * 0.5, 1150, 710],
    ];
    ctx.lineWidth = 16;
    for (const [bx, by, tx] of branches) {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + tx) * 0.5, by - 70, tx, 955);
      ctx.stroke();
    }

    // Blooming emerald & golden canopy unfurling smoothly across progress01
    const bloom = 0.45 + 0.55 * progress01;
    const clusters: Array<[number, number, number]> = [
      [300, 945, 130],
      [460, 885, 155],
      [625, 895, 150],
      [785, 945, 125],
    ];
    for (const [kx, ky, kr] of clusters) {
      const sway = Math.sin(tSec * 1.4 + kx * 0.01) * 7;
      ctx.fillStyle = "#047857";
      ctx.beginPath();
      ctx.ellipse(kx + sway, ky, kr * bloom, kr * 0.52 * bloom, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(253, 224, 71, 0.82)";
      for (let f = 0; f < 5; f++) {
        const fx = kx + sway + (seeded01(seed, Math.round(kx) + f * 3) - 0.5) * kr * 1.3 * bloom;
        const fy = ky + (seeded01(seed, Math.round(kx) + f * 3 + 1) - 0.5) * kr * 0.6 * bloom;
        ctx.beginPath();
        ctx.arc(fx, fy, 6.5 * bloom, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft fading silver rain droplets nourishing the blossoms (smooth vertical sine fade = 0% wrap pop)
    ctx.lineWidth = 2;
    for (let r = 0; r < 30; r++) {
      const rx = 120 + seeded01(seed, r * 2) * (W - 240);
      const yPhase = ((seeded01(seed, r * 2 + 1) + (tSec * 360) / 850) % 1 + 1) % 1;
      const ry = 560 + yPhase * 850;
      const fade = Math.sin(yPhase * Math.PI);
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.34 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 26);
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#07101E", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_obsidian_anvil_forging_glowing_steel") {
    // Perseverance metaphor: glowing white-gold iron bar tempered atop a dark basalt anvil with rising sparks
    fillSky(ctx, [
      [0, "#0B0709"],
      [0.46, "#1E1014"],
      [0.82, "#3F1B12"],
      [1, "#0E0707"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const anvilY = 1360;

    // Warm forge radiance behind the anvil
    const glow = ctx.createRadialGradient(cx, anvilY - 90, 20, cx, anvilY - 90, 420 * pulse);
    glow.addColorStop(0, "rgba(254, 215, 102, 0.72)");
    glow.addColorStop(0.45, "rgba(234, 88, 12, 0.32)");
    glow.addColorStop(1, "rgba(234, 88, 12, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, anvilY - 90, 420 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Grounded heavy oak stump & monumental dark-obsidian blacksmith anvil
    ctx.fillStyle = "#2E1C14";
    ctx.fillRect(cx - 175, anvilY + 85, 350, H - (anvilY + 85));
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(cx - 265, anvilY - 45);
    ctx.lineTo(cx + 225, anvilY - 45);
    ctx.lineTo(cx + 315, anvilY - 8);
    ctx.lineTo(cx + 155, anvilY + 20);
    ctx.lineTo(cx + 195, anvilY + 90);
    ctx.lineTo(cx - 195, anvilY + 90);
    ctx.lineTo(cx - 145, anvilY + 20);
    ctx.closePath();
    ctx.fill();

    // Glowing white-gold tempered steel bar resting atop anvil face
    const barG = ctx.createLinearGradient(cx - 140, anvilY - 72, cx + 140, anvilY - 48);
    barG.addColorStop(0, "#EA580C");
    barG.addColorStop(0.5, "#FEF08A");
    barG.addColorStop(1, "#EA580C");
    ctx.fillStyle = barG;
    ctx.beginPath();
    ctx.roundRect(cx - 155, anvilY - 74, 310, 30, 8);
    ctx.fill();

    // Rising parabolic golden embers & forge sparks (smooth cyclic rise with sine fade)
    for (let s = 0; s < 44; s++) {
      const phase = (((tSec * 0.65 + seeded01(seed, s * 3)) % 1) + 1) % 1;
      const spreadX = (seeded01(seed, s * 3 + 1) - 0.5) * 620;
      const sx = cx + spreadX * phase;
      const sy = anvilY - 70 - phase * 620 + Math.sin(phase * Math.PI) * -80;
      const alpha = Math.sin(phase * Math.PI) * 0.92;
      ctx.fillStyle = `rgba(254, 240, 138, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + seeded01(seed, s + 44) * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#0B0709", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_arched_aqueduct_carrying_pure_stream") {
    // Multi-tiered limestone aqueduct arches carrying a luminous crystalline ribbon of water across a valley
    fillSky(ctx, [
      [0, "#0A1428"],
      [0.4, "#1E3A5F"],
      [0.74, "#6A8299"],
      [0.92, "#D6C5A9"],
      [1, "#182026"],
    ]);
    ctx.save();

    // Distant serene valley mountains
    ctx.fillStyle = "#293A4A";
    ctx.beginPath();
    ctx.moveTo(0, 1240);
    ctx.quadraticCurveTo(320, 1020, 620, 1140);
    ctx.quadraticCurveTo(860, 1030, W, 1120);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Glowing crystalline water ribbon flowing along top channel of the aqueduct
    const waterG = ctx.createLinearGradient(0, 825, W, 825);
    waterG.addColorStop(0, "#38BDF8");
    waterG.addColorStop(0.5, "#BAE6FD");
    waterG.addColorStop(1, "#0EA5E9");
    ctx.fillStyle = waterG;
    ctx.fillRect(0, 835, W, 38);
    // Shimmer ripples along the water channel (padded horizontal wrap + smooth edge fade)
    for (let r = 0; r < 6; r++) {
      const span = W + 200;
      const u = (((r * 210 + tSec * 90) % span) + span) % span / span;
      const rx = u * span - 100;
      const fade = Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.68 * fade).toFixed(3)})`;
      ctx.fillRect(rx, 847, 72, 6);
    }

    // Upper tier of carved limestone aqueduct arches
    ctx.fillStyle = "#C8B69B";
    ctx.fillRect(0, 872, W, 240);
    for (let i = 0; i < 6; i++) {
      const ax = 90 + i * 180;
      ctx.fillStyle = "#1E334D";
      drawPointedArchCutout(ctx, ax, 1112, 56, 175);
      ctx.fill();
    }

    // Lower monumental tier of limestone aqueduct arches grounded deep into the valley floor
    ctx.fillStyle = "#B3A084";
    ctx.fillRect(0, 1112, W, H - 1112);
    for (let i = 0; i < 3; i++) {
      const ax = 180 + i * 360;
      ctx.fillStyle = "#172536";
      drawPointedArchCutout(ctx, ax, H, 122, 640);
      ctx.fill();
    }

    drawTopCaptionProtectionVeil(ctx, "#0A1428", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_lattice_mashrabiya_casting_star_mandala") {
    // Intricate carved cedar mashrabiya screen projecting an unfolding 12-point golden star mandala onto stone
    fillSky(ctx, [
      [0, "#0A0908"],
      [0.45, "#1E1813"],
      [0.85, "#33281E"],
      [1, "#0C0A08"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1115;

    // Warm dawn light streaming through the carved geometric screen
    const glow = ctx.createRadialGradient(cx, cy, 24, cx, cy, 460 * pulse);
    glow.addColorStop(0, "rgba(254, 240, 165, 0.85)");
    glow.addColorStop(0.55, "rgba(217, 119, 6, 0.30)");
    glow.addColorStop(1, "rgba(217, 119, 6, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 460 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Unfolding concentric 12-point Islamic geometric star lattice rings
    const rot = tSec * 0.12;
    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = 5;
    drawNPointStarPath(ctx, cx, cy, 12, 340, 210, rot);
    ctx.stroke();
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 4;
    drawNPointStarPath(ctx, cx, cy, 12, 240, 145, -rot * 1.4);
    ctx.stroke();
    ctx.fillStyle = "rgba(254, 243, 199, 0.88)";
    drawNPointStarPath(ctx, cx, cy, 12, 115, 68, rot * 0.8);
    ctx.fill();

    // Foreground carved cedar mashrabiya border columns framing left & right edges
    ctx.fillStyle = "#3E2616";
    ctx.fillRect(0, 480, 96, H - 480);
    ctx.fillRect(W - 96, 480, 96, H - 480);
    ctx.strokeStyle = "#925D34";
    ctx.lineWidth = 6;
    ctx.strokeRect(96, 520, W - 192, H - 580);

    drawTopCaptionProtectionVeil(ctx, "#0A0908", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mountain_spring_filling_stone_cistern") {
    // Clear turquoise mountain spring pouring from carved rock spout into a stepped limestone cistern
    fillSky(ctx, [
      [0, "#07131D"],
      [0.44, "#132E42"],
      [0.82, "#244D5E"],
      [1, "#0A151D"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const basinY = 1365;

    // Carved mountainside stone backing wall
    ctx.fillStyle = "#57534E";
    ctx.fillRect(110, 560, W - 220, basinY - 560);
    ctx.strokeStyle = "#A8A29E";
    ctx.lineWidth = 10;
    drawPointedArchCutout(ctx, cx, basinY, 340, 680);
    ctx.stroke();

    // Carved brass water spout set in stone niche
    ctx.fillStyle = "#CA8A04";
    ctx.beginPath();
    ctx.roundRect(cx - 28, 920, 56, 36, 10);
    ctx.fill();

    // Flowing luminous turquoise parabolic water stream descending into cistern
    const streamW = 28 + Math.sin(tSec * 5.0) * 3;
    const streamG = ctx.createLinearGradient(cx, 950, cx, basinY);
    streamG.addColorStop(0, "#E0F2FE");
    streamG.addColorStop(0.5, "#38BDF8");
    streamG.addColorStop(1, "#2DD4BF");
    ctx.fillStyle = streamG;
    ctx.fillRect(cx - streamW * 0.5, 952, streamW, basinY - 952);

    // Stepped carved limestone cistern filled with shimmering turquoise spring water
    ctx.fillStyle = "#0F766E";
    ctx.beginPath();
    ctx.ellipse(cx, basinY + 12, 340, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#78716C";
    ctx.fillRect(cx - 360, basinY + 14, 720, 175);
    ctx.fillStyle = "#57534E";
    ctx.fillRect(cx - 420, basinY + 185, 840, H - (basinY + 185));

    // Expanding concentric calm water ripples radiating from stream impact point
    for (let r = 0; r < 4; r++) {
      const phase = (((tSec * 0.6 + r * 0.25) % 1) + 1) % 1;
      ctx.strokeStyle = `rgba(224, 242, 254, ${(Math.sin(phase * Math.PI) * 0.72).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, basinY + 12, 24 + phase * 290, 8 + phase * 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawTopCaptionProtectionVeil(ctx, "#07131D", 0.78);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_golden_plummet_line_aligning_stone_arch") {
    // Master mason's golden plumb-bob settling dead-vertical inside a newly built pointed stone arch (Istiqamah)
    fillSky(ctx, [
      [0, "#090E1A"],
      [0.44, "#17253D"],
      [0.82, "#2B3D54"],
      [1, "#0B101A"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const baseY = 1560;

    // Newly dressed cream-limestone pointed masonry arch standing firm on bedrock
    ctx.fillStyle = "#C7B8A1";
    ctx.fillRect(95, 580, W - 190, baseY - 580);
    ctx.fillStyle = "#0F1B2E";
    drawPointedArchCutout(ctx, cx, baseY, 285, 820);
    ctx.fill();
    ctx.strokeStyle = "#F5E6CC";
    ctx.lineWidth = 14;
    ctx.stroke();

    // Subtle vertical axis laser-gold guide beam showing true straight path
    ctx.strokeStyle = "rgba(254, 240, 138, 0.28)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(cx, 740);
    ctx.lineTo(cx, baseY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Brass plumb-line damping smoothly from gentle swing to dead-vertical alignment
    const swing = Math.exp(-progress01 * 3.4) * Math.sin(tSec * 3.6) * 0.22;
    const bobX = cx + Math.sin(swing) * 560;
    const bobY = 740 + Math.cos(swing) * 560;
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 740);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // Conical turned solid-brass plumb-bob gleaming with radial highlight
    const glow = ctx.createRadialGradient(bobX, bobY + 35, 6, bobX, bobY + 35, 115 * pulse);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.78)");
    glow.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bobX, bobY + 35, 115 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#EAB308";
    ctx.beginPath();
    ctx.moveTo(bobX - 28, bobY);
    ctx.lineTo(bobX + 28, bobY);
    ctx.lineTo(bobX, bobY + 95);
    ctx.closePath();
    ctx.fill();

    // Grounded stone threshold plinth beneath arch
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, baseY, W, H - baseY);

    drawTopCaptionProtectionVeil(ctx, "#090E1A", 0.78);
    ctx.restore();
    return;
  }

  // Default / 24th world: sabr_dawn_mist_lifting_from_still_fjord
  {
    // Layered silver fog curtains parting smoothly over a mirror-still alpine fjord as golden sunrise crests
    fillSky(ctx, [
      [0, "#081020"],
      [0.36, "#1E3354"],
      [0.68, "#C27D5E"],
      [0.88, "#FCE2B3"],
      [1, "#0B1622"],
    ]);
    ctx.save();
    const waterY = 1280;

    // Golden sunrise orb cresting behind twin steep fjord granite cliffs
    const sunY = 1240 - progress01 * 120;
    const sunG = ctx.createRadialGradient(W * 0.5, sunY, 18, W * 0.5, sunY, 340 * pulse);
    sunG.addColorStop(0, "rgba(255, 250, 224, 0.92)");
    sunG.addColorStop(0.45, "rgba(251, 191, 36, 0.36)");
    sunG.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(W * 0.5, sunY, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Left & right steep dark-granite alpine fjord peaks
    ctx.fillStyle = "#1B2838";
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.lineTo(390, 1020);
    ctx.lineTo(520, waterY);
    ctx.lineTo(0, waterY);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 710);
    ctx.lineTo(W - 390, 1005);
    ctx.lineTo(W - 520, waterY);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    // Mirror-still fjord water reflecting golden sunrise path
    const waterG = ctx.createLinearGradient(0, waterY, 0, H);
    waterG.addColorStop(0, "#1E3A5F");
    waterG.addColorStop(0.5, "#152B47");
    waterG.addColorStop(1, "#091322");
    ctx.fillStyle = waterG;
    ctx.fillRect(0, waterY, W, H - waterY);
    for (let r = 0; r < 10; r++) {
      const ry = waterY + 26 + r * 54;
      const rw = 160 + r * 26 + Math.sin(tSec * 2 + r) * 18;
      ctx.fillStyle = `rgba(254, 240, 175, ${(0.42 - r * 0.032).toFixed(3)})`;
      ctx.fillRect(W * 0.5 - rw * 0.5, ry, rw, 8);
    }

    // Silver dawn mist curtains parting smoothly left & right as progress01 advances
    const partOffset = progress01 * 420;
    const mistAlpha = Math.max(0.08, 0.58 * (1 - progress01 * 0.72));
    ctx.fillStyle = `rgba(226, 232, 240, ${mistAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(260 - partOffset, waterY - 25, 360, 88, 0, 0, Math.PI * 2);
    ctx.ellipse(W - 260 + partOffset, waterY - 15, 360, 88, 0, 0, Math.PI * 2);
    ctx.fill();

    drawTopCaptionProtectionVeil(ctx, "#081020", 0.78);
    ctx.restore();
  }
}
