/**
 * SABR 2D LIVING WORLDS — PACK 5 (+24 Signature 60fps Salafi Halal Worlds -> 136 Total)
 *
 * Handcrafted 1080×1920 @ 60fps procedural living worlds with rich 2.5D architectural
 * & natural storytelling metaphors:
 *   - 100% deterministic (zero Math.random(), flicker-free 60fps)
 *   - 100% inanimate sacred-safe Salafi Halal (zero faces, zero animals/birds/insects,
 *     zero tasbih beads, zero Aladdin oil lamps, zero musical instruments, zero fake Arabic)
 *   - Dark top safe-zone band (y = 0..460) for crystal-clear Bulgarian/Arabic captions
 *   - Grounded architectural & natural bases (y = 1320..1920)
 */

const W = 1080;
const H = 1920;

export type Sabr2DPack13WorldId =
  | "sabr_alhambra_reflecting_myrtle_pool"
  | "sabr_desert_qanat_underground_aqueduct"
  | "sabr_damascus_jasmine_courtyard_fountain"
  | "sabr_brass_pendulum_time_sanctuary"
  | "sabr_samarkand_turquoise_ribbed_dome"
  | "sabr_olive_press_millstone_harvest"
  | "sabr_basalt_canyon_flash_waterfall"
  | "sabr_kufic_brass_lantern_octagon_glow"
  | "sabr_salt_flat_sky_mirror_horizon"
  | "sabr_cedar_bridge_autumn_gorge_mist"
  | "sabr_parchment_inkwell_reed_qalam_dawn"
  | "sabr_sunken_garden_stepwell_arches"
  | "sabr_storm_waves_breakwater_beacon"
  | "sabr_fig_tree_stone_wall_morning_dew"
  | "sabr_geometric_marble_mihrab_candle_niche"
  | "sabr_desert_star_trails_sand_arch"
  | "sabr_bamboo_water_spout_stone_basin"
  | "sabr_snowbound_stone_caravanserai_gate"
  | "sabr_sunlit_forest_canopy_cathedral"
  | "sabr_splitting_boulder_emerald_sprout"
  | "sabr_terracotta_windcatcher_badgir_dusk"
  | "sabr_misty_fjord_mirror_peaks_fajr"
  | "sabr_courtyard_rain_chain_copper_cups"
  | "sabr_eclipse_diamond_ring_horizon";

export const SABR_2D_PACK13_WORLDS: readonly Sabr2DPack13WorldId[] = [
  "sabr_alhambra_reflecting_myrtle_pool",
  "sabr_desert_qanat_underground_aqueduct",
  "sabr_damascus_jasmine_courtyard_fountain",
  "sabr_brass_pendulum_time_sanctuary",
  "sabr_samarkand_turquoise_ribbed_dome",
  "sabr_olive_press_millstone_harvest",
  "sabr_basalt_canyon_flash_waterfall",
  "sabr_kufic_brass_lantern_octagon_glow",
  "sabr_salt_flat_sky_mirror_horizon",
  "sabr_cedar_bridge_autumn_gorge_mist",
  "sabr_parchment_inkwell_reed_qalam_dawn",
  "sabr_sunken_garden_stepwell_arches",
  "sabr_storm_waves_breakwater_beacon",
  "sabr_fig_tree_stone_wall_morning_dew",
  "sabr_geometric_marble_mihrab_candle_niche",
  "sabr_desert_star_trails_sand_arch",
  "sabr_bamboo_water_spout_stone_basin",
  "sabr_snowbound_stone_caravanserai_gate",
  "sabr_sunlit_forest_canopy_cathedral",
  "sabr_splitting_boulder_emerald_sprout",
  "sabr_terracotta_windcatcher_badgir_dusk",
  "sabr_misty_fjord_mirror_peaks_fajr",
  "sabr_courtyard_rain_chain_copper_cups",
  "sabr_eclipse_diamond_ring_horizon",
] as const;

export function isSabr2DPack13World(id: string): id is Sabr2DPack13WorldId {
  return (SABR_2D_PACK13_WORLDS as readonly string[]).includes(id);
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

function drawPointedArch(ctx: any, cx: number, baseY: number, halfW: number, archH: number): void {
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

function drawStarPolygon(
  ctx: any,
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  rot = 0,
): void {
  const total = points * 2;
  ctx.beginPath();
  for (let i = 0; i < total; i++) {
    const ang = rot + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function renderSabr2DPack13World(
  ctx: any,
  worldId: Sabr2DPack13WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 109,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  if (worldId === "sabr_alhambra_reflecting_myrtle_pool") {
    // Alhambra Patio de los Arrayanes: deep sapphire-amber dusk, slender marble arcade & emerald reflecting pool
    fillSky(ctx, [
      [0, "#070D1D"],
      [0.32, "#132342"],
      [0.58, "#3B4A6B"],
      [0.72, "#E3A35D"],
      [1, "#0B1F22"],
    ]);
    ctx.save();

    // Back crenellated Nasrid palace pavilion & warm glowing arcade
    ctx.fillStyle = "#2A2129";
    ctx.fillRect(140, 650, 800, 610);
    // Warm amber portico glow behind slender marble columns
    const arcadeGlow = ctx.createRadialGradient(W * 0.5, 1020, 40, W * 0.5, 1020, 410 * pulse);
    arcadeGlow.addColorStop(0, "rgba(255, 214, 132, 0.85)");
    arcadeGlow.addColorStop(0.6, "rgba(222, 140, 68, 0.35)");
    arcadeGlow.addColorStop(1, "rgba(42, 33, 41, 0)");
    ctx.fillStyle = arcadeGlow;
    ctx.fillRect(170, 740, 740, 520);

    // Five Nasrid pointed arches & slender cream columns
    for (let i = 0; i < 5; i++) {
      const cx = 232 + i * 154;
      ctx.fillStyle = "#17131B";
      drawPointedArch(ctx, cx, 1260, 58, 340);
      ctx.fill();
      const innerG = ctx.createLinearGradient(cx, 930, cx, 1260);
      innerG.addColorStop(0, "#FFE29E");
      innerG.addColorStop(1, "#C97A3D");
      ctx.fillStyle = innerG;
      drawPointedArch(ctx, cx, 1260, 48, 320);
      ctx.fill();
      ctx.fillStyle = "#EADCC6";
      ctx.fillRect(cx - 66, 1030, 18, 230);
      ctx.fillRect(cx + 48, 1030, 18, 230);
    }

    // Perspective marble paving & trimmed deep-emerald myrtle hedges flanking central pool
    ctx.fillStyle = "#C9BBA6";
    ctx.fillRect(0, 1260, W, 660);

    // Perspective emerald water mirror pool
    const poolG = ctx.createLinearGradient(0, 1275, 0, H);
    poolG.addColorStop(0, "#175955");
    poolG.addColorStop(0.5, "#0E3F41");
    poolG.addColorStop(1, "#072227");
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.moveTo(275, 1275);
    ctx.lineTo(805, 1275);
    ctx.lineTo(950, H);
    ctx.lineTo(130, H);
    ctx.closePath();
    ctx.fill();

    // Trimmed lush myrtle hedges along left and right pool edges
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#163B2B";
      ctx.beginPath();
      if (side === -1) {
        ctx.moveTo(0, 1265);
        ctx.lineTo(245, 1265);
        ctx.lineTo(95, H);
        ctx.lineTo(0, H);
      } else {
        ctx.moveTo(835, 1265);
        ctx.lineTo(W, 1265);
        ctx.lineTo(W, H);
        ctx.lineTo(985, H);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Shimmering golden arch reflections rippling across the emerald pool
    for (let r = 0; r < 18; r++) {
      const py = 1300 + r * 33;
      const halfSpan = 245 + r * 7.5;
      const wave = Math.sin(tSec * 2.8 + r * 0.7) * 16;
      ctx.strokeStyle = `rgba(255, 222, 146, ${(0.44 - r * 0.018).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - halfSpan * 0.72 + wave, py);
      ctx.lineTo(W * 0.5 + halfSpan * 0.72 + wave, py);
      ctx.stroke();
    }

    // Gentle fountain basin ripple at pool head (smooth C1 attack+decay)
    for (let k = 0; k < 4; k++) {
      const rp = (((tSec * 0.65 + k * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(220, 252, 246, ${(ripEnv * 0.58).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1315, 28 + rp * 160, 10 + rp * 38, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_qanat_underground_aqueduct") {
    // Subterranean stone-arched qanat water gallery lit by an overhead desert light-well shaft
    fillSky(ctx, [
      [0, "#05080F"],
      [0.42, "#0E1A28"],
      [0.74, "#152B38"],
      [1, "#07141B"],
    ]);
    ctx.save();

    // Receding perspective underground stone arches
    for (let d = 0; d < 5; d++) {
      const scale = 1 - d * 0.14;
      const baseY = 1480 - d * 55;
      const shade = 26 - d * 3;
      ctx.strokeStyle = `rgb(${shade + 18}, ${shade + 26}, ${shade + 34})`;
      ctx.lineWidth = 34 * scale;
      drawPointedArch(ctx, W * 0.5, baseY, 430 * scale, 920 * scale);
      ctx.stroke();
    }

    // Flowing underground turquoise-emerald stream channel
    const streamG = ctx.createLinearGradient(0, 1320, 0, H);
    streamG.addColorStop(0, "#0D4D56");
    streamG.addColorStop(0.45, "#19858C");
    streamG.addColorStop(1, "#082930");
    ctx.fillStyle = streamG;
    ctx.beginPath();
    ctx.moveTo(350, 1300);
    ctx.lineTo(730, 1300);
    ctx.lineTo(960, H);
    ctx.lineTo(120, H);
    ctx.closePath();
    ctx.fill();

    // Stone walkway ledges along both channel banks
    ctx.fillStyle = "#1C252E";
    ctx.beginPath();
    ctx.moveTo(0, 1300);
    ctx.lineTo(350, 1300);
    ctx.lineTo(120, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(730, 1300);
    ctx.lineTo(W, 1300);
    ctx.lineTo(W, H);
    ctx.lineTo(960, H);
    ctx.closePath();
    ctx.fill();

    // Animated flowing turquoise water caustics advancing toward viewer (smooth sine fade = zero wrap pop)
    for (let i = 0; i < 22; i++) {
      const p = (((i / 22 + tSec * 0.16) % 1) + 1) % 1;
      const y = 1315 + p * p * 590;
      const span = 160 + p * 310;
      const xOff = Math.sin(p * 9 + tSec * 2.4 + i) * 35;
      const causticAlpha = Math.sin(p * Math.PI) * (0.32 + (1 - p) * 0.38);
      ctx.strokeStyle = `rgba(174, 250, 245, ${causticAlpha.toFixed(3)})`;
      ctx.lineWidth = 2 + p * 4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - span * 0.45 + xOff, y);
      ctx.quadraticCurveTo(W * 0.5 + xOff, y + 12, W * 0.5 + span * 0.45 + xOff, y);
      ctx.stroke();
    }

    // Overhead circular desert well-shaft oculus pouring volumetric golden-cyan beam
    const sway = Math.sin(tSec * 0.7) * 45;
    const shaftG = ctx.createLinearGradient(W * 0.5, 455, W * 0.5 + sway, 1620);
    shaftG.addColorStop(0, "rgba(255, 240, 188, 0.74)");
    shaftG.addColorStop(0.58, "rgba(122, 236, 230, 0.30)");
    shaftG.addColorStop(1, "rgba(122, 236, 230, 0)");
    ctx.fillStyle = shaftG;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 102, 468);
    ctx.lineTo(W * 0.5 + 102, 468);
    ctx.lineTo(W * 0.5 + 315 + sway, 1650);
    ctx.lineTo(W * 0.5 - 315 + sway, 1650);
    ctx.closePath();
    ctx.fill();

    // Carved stone ceiling oculus ring framing the desert sky aperture at y=468
    ctx.fillStyle = "#18232E";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 468, 134, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF2C6";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 468, 102, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shimmering water splash highlight where light beam kisses the underground stream
    const poolSpot = ctx.createRadialGradient(W * 0.5 + sway * 0.8, 1520, 14, W * 0.5 + sway * 0.8, 1520, 220 * pulse);
    poolSpot.addColorStop(0, "rgba(240, 255, 248, 0.72)");
    poolSpot.addColorStop(1, "rgba(120, 240, 232, 0)");
    ctx.fillStyle = poolSpot;
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + sway * 0.8, 1520, 230 * pulse, 72 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_damascus_jasmine_courtyard_fountain") {
    // Historic Damascene ablaq striped stone courtyard, octagonal fountain & drifting white jasmine blossoms
    fillSky(ctx, [
      [0, "#081120"],
      [0.36, "#172E4C"],
      [0.68, "#2F5878"],
      [1, "#182026"],
    ]);
    ctx.save();

    // Ablaq courtyard wall (alternating basalt grey-black and warm limestone courses) below y=620
    for (let row = 0; row < 14; row++) {
      const ry = 620 + row * 52;
      ctx.fillStyle = row % 2 === 0 ? "#242830" : "#DFD0B8";
      ctx.fillRect(40, ry, W - 80, 52);
    }

    // Recessed dark pointed liwan arch in center of ablaq wall with warm amber lantern glow
    ctx.fillStyle = "#12161E";
    drawPointedArch(ctx, W * 0.5, 1348, 250, 620);
    ctx.fill();
    const liwanGlow = ctx.createRadialGradient(W * 0.5, 1020, 24, W * 0.5, 1020, 320 * pulse);
    liwanGlow.addColorStop(0, "rgba(255, 206, 118, 0.76)");
    liwanGlow.addColorStop(1, "rgba(255, 206, 118, 0)");
    ctx.fillStyle = liwanGlow;
    drawPointedArch(ctx, W * 0.5, 1348, 238, 600);
    ctx.fill();

    // Courtyards basalt-and-cream checkerboard stone floor
    ctx.fillStyle = "#1A1E24";
    ctx.fillRect(0, 1348, W, H - 1348);

    // Climbing lush green jasmine vines cascading from left & right upper arch corners
    for (const side of [-1, 1]) {
      const anchorX = side === -1 ? 130 : W - 130;
      const sway = Math.sin(tSec * 1.4 + side) * 14;
      ctx.strokeStyle = "#24543B";
      ctx.lineWidth = 8;
      for (let b = 0; b < 4; b++) {
        ctx.beginPath();
        ctx.moveTo(anchorX + b * side * 28, 620);
        ctx.quadraticCurveTo(
          anchorX + sway + b * side * 36,
          830,
          anchorX + sway * 1.4 + b * side * 22,
          1040 - b * 45,
        );
        ctx.stroke();
      }
      // White 5-petal jasmine blossoms along vines
      for (let f = 0; f < 14; f++) {
        const fx = anchorX + side * (seeded01(seed, f * 3) * 170) + sway;
        const fy = 640 + seeded01(seed, f * 3 + 1) * 380;
        ctx.fillStyle = "#FFFDF7";
        ctx.beginPath();
        ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#F5D06B";
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Drifting white jasmine petals carried across courtyard breeze (sine vertical fade = zero wrap pop)
    for (let p = 0; p < 18; p++) {
      const spanX = W + 60;
      const px = ((((seeded01(seed + 5, p * 2) * spanX + tSec * (42 + (p % 4) * 14)) % spanX) + spanX) % spanX) - 30;
      const uY = (((seeded01(seed + 5, p * 2 + 1) + (tSec * (34 + (p % 3) * 11)) / 820) % 1) + 1) % 1;
      const py = 650 + uY * 820;
      const rot = tSec * 2 + p;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = `rgba(255, 252, 242, ${(0.85 * Math.sin(uY * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Octagonal ablaq marble fountain & sparkling central water jet
    ctx.fillStyle = "#DFD0B8";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1545, 290, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#176B78";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1540, 255, 80, 0, 0, Math.PI * 2);
    ctx.fill();

    const jetH = 195 + Math.sin(tSec * 5.1) * 24 * pulse;
    ctx.strokeStyle = "rgba(225, 252, 255, 0.92)";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 1535);
    ctx.lineTo(W * 0.5, 1535 - jetH);
    ctx.stroke();

    for (let r = 0; r < 4; r++) {
      const rp = (((tSec * 0.8 + r * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(224, 252, 255, ${(ripEnv * 0.65).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1540, 30 + rp * 195, 10 + rp * 58, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_brass_pendulum_time_sanctuary") {
    // Monumental brass sanctuary pendulum swinging across golden sunbeams (reflection on Al-'Asr / precious time)
    fillSky(ctx, [
      [0, "#060812"],
      [0.38, "#12182C"],
      [0.72, "#242A3E"],
      [1, "#0B0E18"],
    ]);
    ctx.save();

    // Tall recessed stone sanctuary arch
    ctx.strokeStyle = "#2E354B";
    ctx.lineWidth = 26;
    drawPointedArch(ctx, W * 0.5, 1560, 400, 1060);
    ctx.stroke();

    // Engraved 60-tick brass horizon dial arc inside sanctuary
    ctx.strokeStyle = "rgba(243, 209, 121, 0.34)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(W * 0.5, 390, 920, Math.PI * 0.37, Math.PI * 0.63);
    ctx.stroke();
    for (let k = -12; k <= 12; k++) {
      const a = Math.PI * 0.5 + k * 0.032;
      const r0 = 905;
      const r1 = k % 3 === 0 ? 940 : 924;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + Math.cos(a) * r0, 390 + Math.sin(a) * r0);
      ctx.lineTo(W * 0.5 + Math.cos(a) * r1, 390 + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Diagonal amber sunbeam slicing through the chamber
    const beamG = ctx.createLinearGradient(180, 460, 880, 1560);
    beamG.addColorStop(0, "rgba(255, 214, 128, 0)");
    beamG.addColorStop(0.35, "rgba(255, 214, 128, 0.24)");
    beamG.addColorStop(1, "rgba(255, 178, 86, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(140, 480);
    ctx.lineTo(360, 480);
    ctx.lineTo(960, 1560);
    ctx.lineTo(640, 1560);
    ctx.closePath();
    ctx.fill();

    // Smooth harmonic 60fps swinging pendulum with motion trail echoes
    const maxSwing = 0.29;
    const pivotX = W * 0.5;
    const pivotY = 390;
    const rodLen = 910;

    for (let ghost = 3; ghost >= 0; ghost--) {
      const gt = tSec - ghost * 0.045;
      const ang = Math.sin(gt * 1.65) * maxSwing;
      const bobX = pivotX + Math.sin(ang) * rodLen;
      const bobY = pivotY + Math.cos(ang) * rodLen;
      const alpha = ghost === 0 ? 1 : 0.16 / ghost;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#E5C170";
      ctx.lineWidth = ghost === 0 ? 9 : 5;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      if (ghost === 0) {
        const bobGlow = ctx.createRadialGradient(bobX, bobY, 12, bobX, bobY, 175 * pulse);
        bobGlow.addColorStop(0, "rgba(255, 224, 138, 0.72)");
        bobGlow.addColorStop(1, "rgba(255, 224, 138, 0)");
        ctx.fillStyle = bobGlow;
        ctx.beginPath();
        ctx.arc(bobX, bobY, 175 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      const discG = ctx.createRadialGradient(bobX - 18, bobY - 18, 8, bobX, bobY, 74);
      discG.addColorStop(0, "#FFF2C2");
      discG.addColorStop(0.55, "#D9A443");
      discG.addColorStop(1, "#7A5318");
      ctx.fillStyle = discG;
      ctx.beginPath();
      ctx.arc(bobX, bobY, 74, 0, Math.PI * 2);
      ctx.fill();

      // Engraved 8-point geometric star on pendulum bob
      ctx.strokeStyle = "#FFF4CE";
      ctx.lineWidth = 3.5;
      drawStarPolygon(ctx, bobX, bobY, 8, 44, 24, ang);
      ctx.stroke();
      ctx.restore();
    }

    // Polished dark basalt floor reflecting the swinging golden bob
    ctx.fillStyle = "#0E121E";
    ctx.fillRect(0, 1560, W, H - 1560);
    const curBobX = pivotX + Math.sin(Math.sin(tSec * 1.65) * maxSwing) * rodLen;
    const floorRef = ctx.createRadialGradient(curBobX, 1605, 10, curBobX, 1605, 210);
    floorRef.addColorStop(0, "rgba(255, 216, 126, 0.36)");
    floorRef.addColorStop(1, "rgba(255, 216, 126, 0)");
    ctx.fillStyle = floorRef;
    ctx.fillRect(0, 1560, W, 240);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_samarkand_turquoise_ribbed_dome") {
    // Registan-inspired fluted turquoise glazed dome & Kufic geometric drum at golden sunrise
    fillSky(ctx, [
      [0, "#070C1E"],
      [0.34, "#152852"],
      [0.64, "#68486C"],
      [0.84, "#F0A85A"],
      [1, "#181E2C"],
    ]);
    ctx.save();

    // Radiant sunrise aura behind the turquoise dome
    const sunY = 1090 - progress01 * 55;
    const sunG = ctx.createRadialGradient(W * 0.5, sunY, 30, W * 0.5, sunY, 470 * pulse);
    sunG.addColorStop(0, "rgba(255, 238, 178, 0.88)");
    sunG.addColorStop(0.45, "rgba(244, 166, 82, 0.36)");
    sunG.addColorStop(1, "rgba(244, 166, 82, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(W * 0.5, sunY, 470 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Tall cylindrical tilework drum & flanking portal pishtaq walls grounded to floor
    ctx.fillStyle = "#1F304A";
    ctx.fillRect(0, 1340, W, H - 1340);
    ctx.fillStyle = "#2A4464";
    ctx.fillRect(260, 1080, 560, 320);

    // Geometric golden lozenge tile frieze around drum
    for (let t = 0; t < 11; t++) {
      const tx = 285 + t * 51;
      ctx.fillStyle = t % 2 === 0 ? "#F2C66D" : "#1FB6C4";
      drawStarPolygon(ctx, tx, 1185, 4, 18, 9, Math.PI * 0.25);
      ctx.fill();
    }

    // Fluted bulbous turquoise dome (11 ribs with animated sweeping dawn specular sheen)
    const domeCx = W * 0.5;
    const domeBaseY = 1085;
    const sheenIdx = (Math.sin(tSec * 1.1) * 0.5 + 0.5) * 10;
    for (let rib = -5; rib <= 5; rib++) {
      const norm = rib / 5.5;
      const rx = domeCx + norm * 255;
      const ribW = 62 * (1 - Math.abs(norm) * 0.32);
      const ribH = 385 * Math.sqrt(Math.max(0.15, 1 - norm * norm * 0.82));
      const distSheen = Math.abs(rib + 5 - sheenIdx);
      const lit = Math.max(0, 1 - distSheen * 0.38);

      const rg = ctx.createLinearGradient(rx - ribW, domeBaseY - ribH, rx + ribW, domeBaseY);
      rg.addColorStop(0, lit > 0.45 ? "#9CF7FA" : "#26C6D4");
      rg.addColorStop(0.55, "#118A9E");
      rg.addColorStop(1, "#0B4F66");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(rx, domeBaseY - 40, ribW, ribH, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Golden finial spire & crescent atop dome
    ctx.strokeStyle = "#F7D57E";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(domeCx, 695);
    ctx.lineTo(domeCx, 595);
    ctx.stroke();
    ctx.fillStyle = "#F7D57E";
    ctx.beginPath();
    ctx.arc(domeCx, 650, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(domeCx, 578, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14254C";
    ctx.beginPath();
    ctx.arc(domeCx + 8, 572, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_olive_press_millstone_harvest") {
    // Blessed olive tree courtyard & slowly turning carved limestone olive-oil millstone (Nur 'ala Nur)
    fillSky(ctx, [
      [0, "#0A1219"],
      [0.36, "#1E3338"],
      [0.68, "#5D7356"],
      [0.86, "#E0B36A"],
      [1, "#2A241C"],
    ]);
    ctx.save();

    // Warm sunlit limestone courtyard ground
    const groundG = ctx.createLinearGradient(0, 1280, 0, H);
    groundG.addColorStop(0, "#594D3B");
    groundG.addColorStop(1, "#262018");
    ctx.fillStyle = groundG;
    ctx.fillRect(0, 1280, W, H - 1280);

    // Two grounded gnarled olive trees framing left & right edges
    for (const side of [-1, 1]) {
      const tx = side === -1 ? 135 : W - 135;
      const sway = Math.sin(tSec * 1.2 + side) * 12;
      ctx.fillStyle = "#3B2D20";
      ctx.beginPath();
      ctx.moveTo(tx - 38, 1340);
      ctx.quadraticCurveTo(tx - side * 20, 1080, tx + side * 45, 860);
      ctx.lineTo(tx + side * 80, 860);
      ctx.quadraticCurveTo(tx + 15, 1090, tx + 42, 1340);
      ctx.closePath();
      ctx.fill();

      const leafCols = ["#3D5A40", "#597A57", "#7D9B76"];
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = leafCols[c % 3];
        ctx.beginPath();
        ctx.arc(
          tx + side * (25 + c * 32) + sway,
          790 + (c % 2) * 55,
          95 - c * 8,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }

    // Rustic limestone courtyard arch silhouette in mid-ground framing the olive press
    ctx.strokeStyle = "rgba(182, 162, 132, 0.34)";
    ctx.lineWidth = 26;
    drawPointedArch(ctx, W * 0.5, 1305, 250, 520);
    ctx.stroke();

    // Circular carved stone mill basin in center
    ctx.fillStyle = "#8C7D68";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1490, 320, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#C7962B"; // shimmering golden olive oil pool inside rim!
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1482, 270, 84, 0, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting vertical limestone millstone wheel rolling smoothly at 60fps
    const orbitAng = tSec * 0.85;
    const wheelX = W * 0.5 + Math.cos(orbitAng) * 145;
    const wheelY = 1465 + Math.sin(orbitAng) * 34;

    // Central carved oak pivot post anchored in center of basin
    ctx.fillStyle = "#523620";
    ctx.fillRect(W * 0.5 - 22, 1275, 44, 210);
    ctx.fillStyle = "#C99A45";
    ctx.fillRect(W * 0.5 - 26, 1275, 52, 18);

    // Rolling carved limestone wheel with rotating radial spokes/grooves
    ctx.fillStyle = "#DFD1BC";
    ctx.strokeStyle = "#6E614F";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(wheelX, wheelY - 68, 72, 126, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let s = 0; s < 6; s++) {
      const sa = tSec * 2.4 + (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(wheelX, wheelY - 68);
      ctx.lineTo(wheelX + Math.cos(sa) * 58, wheelY - 68 + Math.sin(sa) * 108);
      ctx.stroke();
    }

    // Horizontal oak drive beam & brass hub cap connecting center post through the wheel axle
    ctx.strokeStyle = "#6B462B";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 1385);
    ctx.lineTo(wheelX + Math.cos(orbitAng) * 26, wheelY - 68);
    ctx.stroke();
    ctx.fillStyle = "#D4A44A";
    ctx.beginPath();
    ctx.arc(wheelX, wheelY - 68, 16, 0, Math.PI * 2);
    ctx.fill();

    // Golden oil sheen ripple
    const oilGlow = ctx.createRadialGradient(W * 0.5, 1480, 20, W * 0.5, 1480, 260 * pulse);
    oilGlow.addColorStop(0, "rgba(255, 232, 132, 0.45)");
    oilGlow.addColorStop(1, "rgba(255, 232, 132, 0)");
    ctx.fillStyle = oilGlow;
    ctx.fillRect(220, 1340, 640, 280);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_basalt_canyon_flash_waterfall") {
    // Hexagonal volcanic basalt column gorge with a silver-white waterfall & emerald plunge pool
    fillSky(ctx, [
      [0, "#060C16"],
      [0.35, "#112438"],
      [0.68, "#1E4258"],
      [1, "#091B24"],
    ]);
    ctx.save();

    // Left & right stepped hexagonal basalt columns grounded into plunge pool
    for (const side of [-1, 1]) {
      for (let col = 0; col < 6; col++) {
        const wCol = 64;
        const x = side === -1 ? col * 58 : W - (col + 1) * 58;
        const topY = 520 + col * 85 + (col % 2) * 35;
        const shade = 22 + col * 5;
        ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 16})`;
        ctx.fillRect(x, topY, wCol, 1520 - topY);
        ctx.strokeStyle = "#090F17";
        ctx.lineWidth = 4;
        ctx.strokeRect(x, topY, wCol, 1520 - topY);
        // Mossy emerald cap on basalt column step
        ctx.fillStyle = "#2E6F56";
        ctx.fillRect(x, topY, wCol, 14);
      }
    }

    // Plunging central waterfall ribbon with animated vertical foam streaks
    const fallG = ctx.createLinearGradient(W * 0.5, 620, W * 0.5, 1480);
    fallG.addColorStop(0, "#B8EEFA");
    fallG.addColorStop(0.5, "#E8FCFF");
    fallG.addColorStop(1, "#79D6E8");
    ctx.fillStyle = fallG;
    ctx.fillRect(W * 0.5 - 88, 630, 176, 850);

    ctx.lineWidth = 6;
    for (let s = 0; s < 16; s++) {
      const sx = W * 0.5 - 74 + (s % 8) * 21;
      const su = (((seeded01(seed, s) + tSec * (0.63 + (s % 3) * 0.11)) % 1) + 1) % 1;
      const sy = 630 + su * 780;
      const sa = Math.sin(su * Math.PI) * 0.75;
      ctx.strokeStyle = `rgba(255, 255, 255, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, Math.min(1480, sy + 75));
      ctx.stroke();
    }

    // Glowing turquoise plunge pool & rising mist cloud
    const poolG = ctx.createLinearGradient(0, 1460, 0, H);
    poolG.addColorStop(0, "#1C848E");
    poolG.addColorStop(1, "#072833");
    ctx.fillStyle = poolG;
    ctx.fillRect(0, 1460, W, H - 1460);

    for (let m = 0; m < 6; m++) {
      const mx = W * 0.5 + (m - 2.5) * 75 + Math.sin(tSec * 1.6 + m) * 22;
      const my = 1455 - (0.5 + 0.5 * Math.sin(tSec * 2.2 + m)) * 38;
      const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 125 * pulse);
      mg.addColorStop(0, "rgba(232, 252, 255, 0.56)");
      mg.addColorStop(1, "rgba(232, 252, 255, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 125 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_kufic_brass_lantern_octagon_glow") {
    // Pierced-brass octagonal mosque lantern swinging gently & projecting rotating star rays onto dark arches
    fillSky(ctx, [
      [0, "#05070E"],
      [0.45, "#111629"],
      [0.82, "#1D192B"],
      [1, "#090A12"],
    ]);
    ctx.save();

    const swing = Math.sin(tSec * 1.35) * 0.09;
    const lx = W * 0.5 + Math.sin(swing) * 560;
    const ly = 420 + Math.cos(swing) * 560;

    // Rotating projected pierced-metal star beams cast across the sanctuary walls
    for (let ray = 0; ray < 12; ray++) {
      const a = tSec * 0.22 + (ray * Math.PI) / 6;
      const rayG = ctx.createLinearGradient(
        lx,
        ly,
        lx + Math.cos(a) * 860,
        ly + Math.sin(a) * 860,
      );
      rayG.addColorStop(0, "rgba(255, 212, 118, 0.32)");
      rayG.addColorStop(1, "rgba(255, 212, 118, 0)");
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(a - 0.07) * 880, ly + Math.sin(a - 0.07) * 880);
      ctx.lineTo(lx + Math.cos(a + 0.07) * 880, ly + Math.sin(a + 0.07) * 880);
      ctx.closePath();
      ctx.fill();
    }

    // Background stone sanctuary arch & grounded marble floor
    ctx.strokeStyle = "rgba(74, 66, 88, 0.55)";
    ctx.lineWidth = 24;
    drawPointedArch(ctx, W * 0.5, 1540, 420, 980);
    ctx.stroke();
    ctx.fillStyle = "#0E101A";
    ctx.fillRect(0, 1540, W, H - 1540);

    // Iron suspension chain from ceiling
    ctx.strokeStyle = "#8E7343";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0);
    ctx.lineTo(lx, ly - 175);
    ctx.stroke();

    // Sculpted pierced-brass octagonal lantern body
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(swing);

    const coreGlow = ctx.createRadialGradient(0, 0, 14, 0, 0, 290 * pulse);
    coreGlow.addColorStop(0, "rgba(255, 240, 178, 0.95)");
    coreGlow.addColorStop(0.45, "rgba(245, 172, 68, 0.42)");
    coreGlow.addColorStop(1, "rgba(245, 172, 68, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 290 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Brass dome cap & finial base
    ctx.fillStyle = "#523B1B";
    ctx.beginPath();
    ctx.moveTo(-95, -95);
    ctx.quadraticCurveTo(0, -195, 95, -95);
    ctx.lineTo(115, 95);
    ctx.lineTo(65, 155);
    ctx.lineTo(-65, 155);
    ctx.lineTo(-115, 95);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#E8C067";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Glowing amber lattice window cutouts inside brass body
    ctx.fillStyle = "#FFE79E";
    drawStarPolygon(ctx, 0, 0, 8, 62, 34, tSec * 0.25);
    ctx.fill();
    for (const ox of [-68, 68]) {
      drawStarPolygon(ctx, ox, 0, 6, 24, 13, -tSec * 0.25);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_salt_flat_sky_mirror_horizon") {
    // Flooded desert salt flat (Sabkha) mirroring crescent moon, rose-indigo Fajr clouds & peaks 1:1
    const horizonY = 1240;
    fillSky(ctx, [
      [0, "#05091A"],
      [0.32, "#13224A"],
      [0.54, "#5E4368"],
      [0.64, "#E8A679"],
      [0.65, "#D99A72"],
      [0.82, "#3F3154"],
      [1, "#0B132C"],
    ]);
    ctx.save();

    // Stars in upper sky and mirrored in wet salt flat below
    for (let i = 0; i < 42; i++) {
      const sx = seeded01(seed, i * 2) * W;
      const sy = 90 + seeded01(seed, i * 2 + 1) * 760;
      const tw = 0.4 + 0.6 * Math.sin(tSec * 2.1 + i);
      ctx.fillStyle = `rgba(255, 246, 224, ${(tw * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      const my = horizonY + (horizonY - sy) * 0.72;
      if (my < H) {
        ctx.fillStyle = `rgba(255, 236, 214, ${(tw * 0.42).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, my, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crescent moon at y=740 + mirrored crescent at y=1600
    const drawCrescent = (cy: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FFF2C8";
      ctx.beginPath();
      ctx.arc(W * 0.5, cy, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      // Wait: destination-out would punch canvas! Use matching sky color cutout instead:
      ctx.restore();
    };
    void drawCrescent;

    // Clean crescent moon above horizon
    ctx.fillStyle = "#FFF2C8";
    ctx.beginPath();
    ctx.arc(W * 0.5, 760, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2A2B54";
    ctx.beginPath();
    ctx.arc(W * 0.5 + 22, 748, 50, 0, Math.PI * 2);
    ctx.fill();

    // Reflected crescent moon in mirror salt flat with gentle horizontal water shimmer
    const rippleShift = Math.sin(tSec * 2.5) * 8;
    ctx.fillStyle = "rgba(255, 242, 200, 0.58)";
    ctx.beginPath();
    ctx.arc(W * 0.5 + rippleShift, 1595, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2E2647";
    ctx.beginPath();
    ctx.arc(W * 0.5 + 22 + rippleShift, 1605, 48, 0, Math.PI * 2);
    ctx.fill();

    // Distant jagged mountain range + inverted reflection below horizonY
    const peaks = [0, 140, 290, 440, 610, 790, 940, W];
    const heights = [60, 145, 85, 170, 95, 155, 78, 55];
    ctx.fillStyle = "#17182E";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let i = 0; i < peaks.length; i++) ctx.lineTo(peaks[i], horizonY - heights[i]);
    ctx.lineTo(W, horizonY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(23, 24, 46, 0.58)";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let i = 0; i < peaks.length; i++) ctx.lineTo(peaks[i], horizonY + heights[i] * 0.82);
    ctx.lineTo(W, horizonY);
    ctx.closePath();
    ctx.fill();

    // Crystalline hexagonal salt-crust lines & gentle water ripple lines on lower mirror plane
    ctx.strokeStyle = "rgba(255, 232, 210, 0.24)";
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 12; r++) {
      const ry = horizonY + 24 + r * 54;
      const wOff = Math.sin(tSec * 1.8 + r) * 35;
      ctx.beginPath();
      ctx.moveTo(140 + wOff, ry);
      ctx.lineTo(W - 140 + wOff, ry);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cedar_bridge_autumn_gorge_mist") {
    // Timber & stone footbridge arching over a misty mountain gorge with grounded crimson-gold autumn trees
    fillSky(ctx, [
      [0, "#090F1A"],
      [0.34, "#1D2C3F"],
      [0.65, "#6E5248"],
      [0.86, "#D99455"],
      [1, "#1C1718"],
    ]);
    ctx.save();

    // Layered misty mountain walls & drifting valley fog ribbons
    ctx.fillStyle = "#233040";
    ctx.beginPath();
    ctx.moveTo(0, 880);
    ctx.lineTo(340, 1140);
    ctx.lineTo(740, 1110);
    ctx.lineTo(W, 840);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    for (let f = 0; f < 4; f++) {
      const fogX = Math.sin(tSec * 0.5 + f * 1.6) * 90;
      const fy = 1090 + f * 125;
      const fg = ctx.createLinearGradient(0, fy - 70, 0, fy + 80);
      fg.addColorStop(0, "rgba(235, 224, 210, 0)");
      fg.addColorStop(0.5, "rgba(235, 224, 210, 0.28)");
      fg.addColorStop(1, "rgba(235, 224, 210, 0)");
      ctx.fillStyle = fg;
      ctx.fillRect(-100 + fogX, fy - 70, W + 200, 150);
    }

    // Grounded autumn trees on rocky left and right cliff ledges
    for (const side of [-1, 1]) {
      const cliffX = side === -1 ? 0 : W - 240;
      ctx.fillStyle = "#181B22";
      ctx.fillRect(cliffX, 1280, 240, H - 1280);
      const trunkX = side === -1 ? 125 : W - 125;
      ctx.fillStyle = "#2E1E17";
      ctx.fillRect(trunkX - 20, 880, 40, 410);

      const cols = ["#C8522B", "#E38B35", "#9B3422"];
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = cols[c % 3];
        ctx.beginPath();
        ctx.arc(
          trunkX + side * (c * 24 - 15) + Math.sin(tSec * 1.3 + c) * 8,
          830 + (c % 2) * 55,
          105 - c * 10,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }

    // Arched cedar-and-stone bridge spanning the misty gorge at y=1260
    ctx.strokeStyle = "#5C3A24";
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(140, 1320);
    ctx.quadraticCurveTo(W * 0.5, 1175, W - 140, 1320);
    ctx.stroke();

    // Wooden handrail posts along the bridge arc
    ctx.strokeStyle = "#8C5A38";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(150, 1235);
    ctx.quadraticCurveTo(W * 0.5, 1095, W - 150, 1235);
    ctx.stroke();
    for (let p = 0; p <= 8; p++) {
      const u = p / 8;
      const bx = 150 + u * (W - 300);
      const archLift = 4 * u * (1 - u) * 72;
      const by = 1315 - archLift;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - 82);
      ctx.stroke();
    }

    // Drifting golden maple leaves floating across the gorge (sine vertical fade = zero mid-gorge pop)
    for (let l = 0; l < 22; l++) {
      const spanX = W + 80;
      const lx = ((((seeded01(seed + 2, l * 2) * spanX + tSec * (58 + (l % 4) * 18)) % spanX) + spanX) % spanX) - 40;
      const uY = (((seeded01(seed + 2, l * 2 + 1) + (tSec * (36 + (l % 3) * 14)) / 950) % 1) + 1) % 1;
      const ly = 680 + uY * 950;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tSec * 2.2 + l);
      ctx.globalAlpha = Math.sin(uY * Math.PI);
      ctx.fillStyle = l % 2 === 0 ? "#F2A23A" : "#D4572A";
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_parchment_inkwell_reed_qalam_dawn") {
    // Quiet walnut scholar desk before a Fajr arch window: brass inkwell, reed qalam & illuminated scroll
    fillSky(ctx, [
      [0, "#070B17"],
      [0.36, "#162444"],
      [0.64, "#3A4E74"],
      [0.78, "#E3A765"],
      [1, "#1C1310"],
    ]);
    ctx.save();

    // Stone interior frame around pointed Fajr window
    ctx.fillStyle = "#120F16";
    ctx.beginPath();
    ctx.rect(0, 0, W, 1340);
    const cx = W * 0.5;
    const baseY = 1340;
    const halfW = 310;
    const archH = 780;
    const topY = baseY - archH;
    const shY = topY + archH * 0.36;
    ctx.moveTo(cx + halfW, baseY);
    ctx.lineTo(cx + halfW, shY);
    ctx.quadraticCurveTo(cx + halfW * 0.9, topY + archH * 0.1, cx, topY);
    ctx.quadraticCurveTo(cx - halfW * 0.9, topY + archH * 0.1, cx - halfW, shY);
    ctx.lineTo(cx - halfW, baseY);
    ctx.closePath();
    ctx.fill("evenodd");

    // Dark walnut scholar desk filling foreground y=1340..1920
    const deskG = ctx.createLinearGradient(0, 1340, 0, H);
    deskG.addColorStop(0, "#4B2E1E");
    deskG.addColorStop(1, "#1E110B");
    ctx.fillStyle = deskG;
    ctx.fillRect(0, 1340, W, H - 1340);

    // Unrolled cream parchment scroll on desk with golden geometric border (0 fake Arabic letters!)
    const unroll = 260 + Math.sin(tSec * 0.9) * 14;
    ctx.fillStyle = "#F4E4C3";
    ctx.fillRect(W * 0.5 - unroll, 1430, unroll * 2, 230);
    ctx.strokeStyle = "#C9963B";
    ctx.lineWidth = 5;
    ctx.strokeRect(W * 0.5 - unroll + 18, 1448, unroll * 2 - 36, 194);
    drawStarPolygon(ctx, W * 0.5, 1545, 8, 52, 28, tSec * 0.2);
    ctx.stroke();

    // Rolled parchment cylinders on left and right ends
    for (const sx of [W * 0.5 - unroll, W * 0.5 + unroll - 26]) {
      ctx.fillStyle = "#DFC79C";
      ctx.fillRect(sx, 1418, 26, 254);
    }

    // Hammered brass inkwell & diagonal bamboo/reed qalam pen on right side of desk
    ctx.fillStyle = "#D4A246";
    ctx.beginPath();
    ctx.roundRect(745, 1370, 96, 86, 18);
    ctx.fill();
    ctx.fillStyle = "#1A1614";
    ctx.beginPath();
    ctx.ellipse(793, 1370, 32, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#8C5828";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(640, 1610);
    ctx.lineTo(875, 1295);
    ctx.stroke();

    // Smooth sine-enveloped rising golden dust motes dancing in morning window beam (0% top/bottom snap!)
    for (let m = 0; m < 24; m++) {
      const mx = 260 + seeded01(seed, m * 2) * 560 + Math.sin(tSec * 1.1 + m) * 18;
      const mu = (((seeded01(seed, m * 2 + 1) + tSec * 0.037) % 1) + 1) % 1;
      const my = 1420 - mu * 760;
      const ma = Math.sin(mu * Math.PI) * (0.45 + 0.30 * Math.sin(tSec * 2 + m));
      ctx.fillStyle = `rgba(255, 228, 154, ${Math.max(0, ma).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sunken_garden_stepwell_arches") {
    // Symmetrical sandstone stepwell descending in geometric zig-zag stairs to a glowing emerald basin
    fillSky(ctx, [
      [0, "#080D18"],
      [0.32, "#1C293D"],
      [0.62, "#876246"],
      [1, "#2A1F18"],
    ]);
    ctx.save();

    // Concentric receding sandstone terraces with rhythmic triangular step flights
    for (let tier = 0; tier < 5; tier++) {
      const inset = tier * 72;
      const ty = 640 + tier * 175;
      const th = H - ty;
      const shade = 196 - tier * 26;
      ctx.fillStyle = `rgb(${shade}, ${Math.round(shade * 0.78)}, ${Math.round(shade * 0.56)})`;
      ctx.fillRect(inset, ty, W - inset * 2, th);

      // Zig-zag geometric stair shadows along terrace wall
      ctx.fillStyle = `rgba(24, 16, 12, 0.36)`;
      const count = 6 - tier;
      const segW = (W - inset * 2) / Math.max(2, count);
      for (let k = 0; k < count; k++) {
        const sx = inset + k * segW;
        ctx.beginPath();
        ctx.moveTo(sx, ty + 140);
        ctx.lineTo(sx + segW * 0.5, ty + 28);
        ctx.lineTo(sx + segW, ty + 140);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Deep sunken emerald water sanctuary pool at the bottom center
    const poolX = 280;
    const poolY = 1430;
    const poolW = W - 560;
    const poolH = 340;
    const pg = ctx.createLinearGradient(0, poolY, 0, poolY + poolH);
    pg.addColorStop(0, "#198C7E");
    pg.addColorStop(1, "#093B3A");
    ctx.fillStyle = pg;
    ctx.fillRect(poolX, poolY, poolW, poolH);

    // Expanding concentric geometric water ripples inside the sunken square pool (smooth C1 attack+decay)
    for (let r = 0; r < 4; r++) {
      const rp = (((tSec * 0.55 + r * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(196, 255, 240, ${(ripEnv * 0.62).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      const rw = 40 + rp * (poolW - 60);
      const rh = 28 + rp * (poolH - 50);
      ctx.strokeRect(W * 0.5 - rw * 0.5, poolY + poolH * 0.5 - rh * 0.5, rw, rh);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_storm_waves_breakwater_beacon") {
    // Sturdy granite breakwater & amber beacon standing unshaken amidst crashing cobalt waves (Sabr)
    fillSky(ctx, [
      [0, "#050A14"],
      [0.42, "#102238"],
      [0.72, "#1E3D5C"],
      [1, "#091829"],
    ]);
    ctx.save();

    // Rolling storm ocean swells
    for (let w = 0; w < 5; w++) {
      const wy = 1190 + w * 140;
      ctx.fillStyle = w % 2 === 0 ? "#123859" : "#0B253E";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const y = wy + Math.sin(x * 0.014 + tSec * (2.8 + w * 0.4) + w) * 36;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Heavy dressed-granite breakwater jetty extending from right to center
    ctx.fillStyle = "#262F3B";
    ctx.beginPath();
    ctx.moveTo(W, 1270);
    ctx.lineTo(430, 1290);
    ctx.lineTo(390, 1460);
    ctx.lineTo(W, 1490);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#181E27";
    ctx.lineWidth = 4;
    for (let bx = 450; bx < W; bx += 95) {
      ctx.beginPath();
      ctx.moveTo(bx, 1285);
      ctx.lineTo(bx, 1478);
      ctx.stroke();
    }

    // Sweeping diagonal golden lighthouse beam cutting through the storm sky
    const beamSway = Math.sin(tSec * 0.9) * 55;
    const beamG = ctx.createLinearGradient(488, 825, 0, 560 + beamSway);
    beamG.addColorStop(0, "rgba(255, 236, 162, 0.54)");
    beamG.addColorStop(1, "rgba(255, 236, 162, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(465, 812);
    ctx.lineTo(0, 480 + beamSway);
    ctx.lineTo(0, 720 + beamSway);
    ctx.lineTo(465, 842);
    ctx.closePath();
    ctx.fill();

    // Stone harbour beacon tower firmly anchored at breakwater head (x=470)
    ctx.fillStyle = "#3A4656";
    ctx.beginPath();
    ctx.moveTo(425, 1300);
    ctx.lineTo(450, 860);
    ctx.lineTo(525, 860);
    ctx.lineTo(550, 1300);
    ctx.closePath();
    ctx.fill();

    // Warm steady amber lantern house & rotating fog-piercing halo
    const halo = ctx.createRadialGradient(488, 825, 14, 488, 825, 310 * pulse);
    halo.addColorStop(0, "rgba(255, 232, 148, 0.96)");
    halo.addColorStop(0.4, "rgba(245, 166, 66, 0.38)");
    halo.addColorStop(1, "rgba(245, 166, 66, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(488, 825, 310 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1E2530";
    ctx.fillRect(446, 790, 84, 72);
    ctx.fillStyle = "#FFF0B3";
    ctx.fillRect(460, 804, 56, 46);

    // Continuous staggered white wave spray droplets & foam crest crashing against breakwater tip (sine fade = zero pop)
    for (let s = 0; s < 26; s++) {
      const sp = (((tSec * (1.25 + (s % 4) * 0.18) + s * 0.11) % 1) + 1) % 1;
      const arcLift = Math.sin(sp * Math.PI);
      const ang = -Math.PI * (0.24 + seeded01(seed, s) * 0.56);
      const dist = 35 + seeded01(seed, s + 30) * 235 * sp;
      const sx = 408 + Math.cos(ang) * dist;
      const sy = 1335 + Math.sin(ang) * dist * 1.15 - arcLift * 65;
      ctx.fillStyle = `rgba(232, 248, 255, ${(arcLift * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + (s % 4) * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_fig_tree_stone_wall_morning_dew") {
    // Sunlit dry-stone orchard wall with grounded broad-leafed fig tree & falling morning dew drops (At-Tin)
    fillSky(ctx, [
      [0, "#09131C"],
      [0.35, "#1D3A46"],
      [0.68, "#5A856C"],
      [0.86, "#E6C27A"],
      [1, "#222E21"],
    ]);
    ctx.save();

    // Terraced orchard meadow & dry-stone limestone wall grounded across y=1260..1460
    ctx.fillStyle = "#263B29";
    ctx.fillRect(0, 1340, W, H - 1340);

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 10; col++) {
        const bx = col * 114 - (row % 2) * 45;
        const by = 1250 + row * 44;
        ctx.fillStyle = (row + col) % 2 === 0 ? "#9E927E" : "#857A67";
        ctx.beginPath();
        ctx.roundRect(bx, by, 108, 40, 12);
        ctx.fill();
      }
    }

    // Grounded sturdy silver-bark fig tree trunk rising on left-center behind wall
    const sway = Math.sin(tSec * 1.25) * 14;
    ctx.fillStyle = "#6B5E52";
    ctx.beginPath();
    ctx.moveTo(240, 1260);
    ctx.quadraticCurveTo(265, 1010, 360, 810);
    ctx.lineTo(425, 810);
    ctx.quadraticCurveTo(335, 1020, 330, 1260);
    ctx.closePath();
    ctx.fill();

    // Lush emerald fig canopy & deep-violet ripe figs
    const canopyCenters = [
      [250, 780, 135],
      [395, 735, 150],
      [540, 785, 130],
      [330, 855, 120],
    ];
    for (let i = 0; i < canopyCenters.length; i++) {
      const [cx, cy, cr] = canopyCenters[i];
      ctx.fillStyle = i % 2 === 0 ? "#2D6A4F" : "#40916C";
      ctx.beginPath();
      ctx.arc(cx + sway * 0.7, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let f = 0; f < 7; f++) {
      const fx = 220 + f * 58 + sway * 0.8;
      const fy = 850 + (f % 3) * 28;
      ctx.fillStyle = "#4A2545";
      ctx.beginPath();
      ctx.ellipse(fx, fy, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glistening pearl dew droplets detaching from leaves & falling through golden sunbeams (sine fade = zero pop)
    for (let d = 0; d < 12; d++) {
      const p = (((tSec * (0.38 + (d % 3) * 0.11) + d * 0.19) % 1) + 1) % 1;
      const dx = 210 + (d * 43) % 410 + sway * 0.5;
      const dy = 880 + p * p * 560;
      ctx.fillStyle = `rgba(235, 252, 255, ${(0.92 * Math.sin(p * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_geometric_marble_mihrab_candle_niche") {
    // Black-and-gold marble inlaid mihrab prayer niche with 12-point star marquetry & twin beeswax candles
    fillSky(ctx, [
      [0, "#05070D"],
      [0.45, "#0F1524"],
      [0.82, "#191E2F"],
      [1, "#080B12"],
    ]);
    ctx.save();

    // Outer carved cream-and-gold rectangular pishtaq frame around the mihrab
    ctx.strokeStyle = "#C9A255";
    ctx.lineWidth = 10;
    ctx.strokeRect(160, 560, 760, 920);

    // Recessed obsidian-emerald mihrab arch
    const nicheG = ctx.createLinearGradient(0, 630, 0, 1480);
    nicheG.addColorStop(0, "#0B2928");
    nicheG.addColorStop(1, "#061417");
    ctx.fillStyle = nicheG;
    drawPointedArch(ctx, W * 0.5, 1480, 290, 830);
    ctx.fill();
    ctx.strokeStyle = "#E8C374";
    ctx.lineWidth = 8;
    ctx.stroke();

    // Breathing golden 12-point geometric khatam rosette inlaid inside the mihrab hood
    ctx.strokeStyle = `rgba(247, 214, 134, ${(0.62 + 0.25 * Math.sin(tSec * 1.8)).toFixed(3)})`;
    ctx.lineWidth = 4;
    drawStarPolygon(ctx, W * 0.5, 920, 12, 135 * pulse, 78 * pulse, tSec * 0.08);
    ctx.stroke();
    drawStarPolygon(ctx, W * 0.5, 920, 6, 72, 38, -tSec * 0.08);
    ctx.stroke();

    // Polished dark marble sanctuary floor
    ctx.fillStyle = "#0B0E17";
    ctx.fillRect(0, 1480, W, H - 1480);

    // Twin tall brass candlesticks flanking the mihrab with warm flickering beeswax flames
    for (const cx of [215, W - 215]) {
      const flk = Math.sin(tSec * 8.5 + cx) * 4;
      const glow = ctx.createRadialGradient(cx, 1185, 10, cx, 1185, 220 * pulse);
      glow.addColorStop(0, "rgba(255, 216, 122, 0.78)");
      glow.addColorStop(1, "rgba(255, 216, 122, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, 1185, 220 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Brass stand
      ctx.fillStyle = "#C99A42";
      ctx.beginPath();
      ctx.moveTo(cx - 48, 1480);
      ctx.lineTo(cx - 14, 1340);
      ctx.lineTo(cx + 14, 1340);
      ctx.lineTo(cx + 48, 1480);
      ctx.closePath();
      ctx.fill();
      // Beeswax pillar candle
      ctx.fillStyle = "#F5E6C4";
      ctx.fillRect(cx - 16, 1210, 32, 130);
      // Teardrop flame
      ctx.fillStyle = "#FFE48A";
      ctx.beginPath();
      ctx.ellipse(cx + flk * 0.3, 1186, 11, 24 + flk * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_star_trails_sand_arch") {
    // Wind-sculpted red sandstone desert arch framing slow-rotating concentric celestial star trails
    fillSky(ctx, [
      [0, "#040817"],
      [0.42, "#0B1B3D"],
      [0.76, "#1E3158"],
      [1, "#180F12"],
    ]);
    ctx.save();

    // Concentric circumpolar star-trail arcs slowly revolving around celestial pole (x=540, y=980)
    const poleX = W * 0.5;
    const poleY = 980;
    ctx.fillStyle = "#FFF6D6";
    ctx.beginPath();
    ctx.arc(poleX, poleY, 5, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 36; i++) {
      const r = 45 + i * 16;
      const startA = seeded01(seed, i * 2) * Math.PI * 2 + tSec * (0.09 + (i % 3) * 0.02);
      const spanA = 0.32 + seeded01(seed, i * 2 + 1) * 0.65;
      ctx.strokeStyle =
        i % 4 === 0 ? "rgba(255, 224, 156, 0.62)" : "rgba(210, 232, 255, 0.48)";
      ctx.lineWidth = i % 5 === 0 ? 3.2 : 2;
      ctx.beginPath();
      ctx.arc(poleX, poleY, r, startA, startA + spanA);
      ctx.stroke();
    }

    // Sweeping red-ochre sandstone arch & desert floor framing the starry sky
    const rockG = ctx.createLinearGradient(0, 620, 0, H);
    rockG.addColorStop(0, "#4A221D");
    rockG.addColorStop(0.55, "#2D1514");
    rockG.addColorStop(1, "#140A0C");
    ctx.fillStyle = rockG;
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.quadraticCurveTo(W * 0.5, 560, W, 770);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    // Cut out natural desert window opening in counter-clockwise winding
    ctx.moveTo(860, 1420);
    ctx.quadraticCurveTo(870, 810, W * 0.5, 790);
    ctx.quadraticCurveTo(210, 810, 220, 1420);
    ctx.closePath();
    ctx.fill("evenodd");

    // Warm desert dune ridge across foreground base
    ctx.fillStyle = "#1D0E10";
    ctx.beginPath();
    ctx.moveTo(0, 1410);
    ctx.quadraticCurveTo(W * 0.5, 1365, W, 1430);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Gentle breathing starlight aura at celestial pole + warm drifting desert wind motes
    const poleGlow = ctx.createRadialGradient(poleX, poleY, 6, poleX, poleY, 210 * pulse);
    poleGlow.addColorStop(0, `rgba(255, 240, 185, ${(0.28 + 0.14 * Math.sin(tSec * 2.1)).toFixed(3)})`);
    poleGlow.addColorStop(1, "rgba(255, 240, 185, 0)");
    ctx.fillStyle = poleGlow;
    ctx.beginPath();
    ctx.arc(poleX, poleY, 210 * pulse, 0, Math.PI * 2);
    ctx.fill();

    for (let m = 0; m < 16; m++) {
      const mu = ((tSec * (0.18 + (m % 4) * 0.04) + m / 16) % 1 + 1) % 1;
      const mx = 230 + mu * 620;
      const my = 860 + (m % 5) * 105 + Math.sin(tSec * 1.9 + m) * 24;
      const ma = Math.sin(mu * Math.PI) * 0.65;
      ctx.fillStyle = `rgba(255, 224, 152, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.2 + (m % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_bamboo_water_spout_stone_basin") {
    // Clear mountain spring pouring from a split wooden spout into a mossy carved granite basin
    fillSky(ctx, [
      [0, "#071214"],
      [0.36, "#142E2E"],
      [0.72, "#244D44"],
      [1, "#0D1E1B"],
    ]);
    ctx.save();

    // Soft misty cedar/bamboo silhouettes in upper-mid background
    for (let i = 0; i < 9; i++) {
      const bx = 70 + i * 118;
      const sway = Math.sin(tSec * 1.1 + i) * 10;
      ctx.strokeStyle = "rgba(18, 44, 38, 0.72)";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(bx, 1420);
      ctx.quadraticCurveTo(bx + sway, 950, bx + sway * 1.5, 520);
      ctx.stroke();
    }

    // Grounded vertical bamboo support fork & mossy left spring boulder
    ctx.fillStyle = "#1E302C";
    ctx.beginPath();
    ctx.moveTo(0, 880);
    ctx.quadraticCurveTo(165, 920, 185, 1490);
    ctx.lineTo(0, 1490);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4F6B3A";
    ctx.fillRect(265, 1055, 28, 435);

    // Diagonal bamboo spring spout extending from left cliff face across the support post
    ctx.save();
    ctx.translate(-20, 982);
    ctx.rotate(0.24);
    ctx.fillStyle = "#6E8B52";
    ctx.fillRect(0, 0, 470, 38);
    ctx.fillStyle = "#536E3C";
    for (const jointX of [140, 295, 420]) {
      ctx.fillRect(jointX, -3, 10, 44);
    }
    ctx.restore();

    // Dark woven twine binding at support intersection
    ctx.fillStyle = "#2A1E17";
    ctx.beginPath();
    ctx.roundRect(256, 1044, 46, 36, 8);
    ctx.fill();

    // Crystal stream pouring smoothly from spout tip (x=432, y=1110) into stone basin (y=1435)
    const pourX = 434;
    const streamG = ctx.createLinearGradient(pourX, 1105, pourX, 1445);
    streamG.addColorStop(0, "rgba(220, 252, 255, 0.92)");
    streamG.addColorStop(1, "rgba(140, 238, 232, 0.65)");
    ctx.fillStyle = streamG;
    const streamW = 16 + Math.sin(tSec * 7) * 2.5;
    ctx.fillRect(pourX - streamW * 0.5, 1105, streamW, 338);

    // Mossy dark granite catch-basin grounded on stone garden terrace
    ctx.fillStyle = "#162421";
    ctx.fillRect(0, 1480, W, H - 1480);

    ctx.fillStyle = "#3E4A47";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1495, 310, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#145A58";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1450, 260, 86, 0, 0, Math.PI * 2);
    ctx.fill();

    // Concentric expanding ripples around water impact point (smooth C1 attack+decay)
    for (let r = 0; r < 5; r++) {
      const rp = (((tSec * 0.85 + r * 0.2) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(222, 255, 250, ${(ripEnv * 0.68).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(pourX + rp * 55, 1448, 18 + rp * 185, 7 + rp * 56, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_snowbound_stone_caravanserai_gate") {
    // Ancient stone caravanserai portal glowing with warm firelight sanctuary amidst falling winter snow
    fillSky(ctx, [
      [0, "#060B18"],
      [0.42, "#132440"],
      [0.76, "#274163"],
      [1, "#162336"],
    ]);
    ctx.save();

    // Massive dressed-stone caravanserai fortification wall & crenellations
    ctx.fillStyle = "#222B3A";
    ctx.fillRect(60, 700, W - 120, 680);
    for (let c = 0; c < 9; c++) {
      ctx.fillRect(72 + c * 110, 650, 68, 55);
    }
    // Snow caps resting atop battlements
    ctx.fillStyle = "#DCE9F7";
    for (let c = 0; c < 9; c++) {
      ctx.beginPath();
      ctx.roundRect(70 + c * 110, 642, 72, 16, 8);
      ctx.fill();
    }

    // Warm sanctuary firelight pouring out of the central arched portal onto the snowy path
    const warmPortal = ctx.createRadialGradient(W * 0.5, 1260, 24, W * 0.5, 1260, 380 * pulse);
    warmPortal.addColorStop(0, "#FFE59E");
    warmPortal.addColorStop(0.55, "#E08238");
    warmPortal.addColorStop(1, "rgba(224, 130, 56, 0)");
    ctx.fillStyle = warmPortal;
    drawPointedArch(ctx, W * 0.5, 1380, 210, 500);
    ctx.fill();

    // Snow-blanketed ground & golden path reflection leading out from the gate
    const snowG = ctx.createLinearGradient(0, 1375, 0, H);
    snowG.addColorStop(0, "#C7DAEE");
    snowG.addColorStop(1, "#7996B8");
    ctx.fillStyle = snowG;
    ctx.fillRect(0, 1375, W, H - 1375);

    const pathGlow = ctx.createLinearGradient(W * 0.5, 1375, W * 0.5, H);
    pathGlow.addColorStop(0, "rgba(255, 206, 116, 0.65)");
    pathGlow.addColorStop(1, "rgba(255, 206, 116, 0)");
    ctx.fillStyle = pathGlow;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 190, 1375);
    ctx.lineTo(W * 0.5 + 190, 1375);
    ctx.lineTo(W * 0.5 + 420, H);
    ctx.lineTo(W * 0.5 - 420, H);
    ctx.closePath();
    ctx.fill();

    // Gentle 60fps falling snowflakes (padded off-screen wrap + positive modulo)
    const snowSpanX = W + 40;
    const snowSpanY = H + 40;
    for (let s = 0; s < 48; s++) {
      const sx =
        ((((seeded01(seed, s * 2) * snowSpanX + Math.sin(tSec * 1.1 + s) * 28) % snowSpanX) + snowSpanX) % snowSpanX) -
        20;
      const sy =
        ((((seeded01(seed, s * 2 + 1) * snowSpanY + tSec * (68 + (s % 4) * 22)) % snowSpanY) + snowSpanY) % snowSpanY) -
        20;
      const r = 2.2 + (s % 4) * 1.3;
      ctx.fillStyle = "rgba(245, 250, 255, 0.82)";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sunlit_forest_canopy_cathedral") {
    // Towering grounded cedar trunks & sweeping golden cathedral crepuscular sunbeams
    fillSky(ctx, [
      [0, "#050E0D"],
      [0.38, "#0F2922"],
      [0.74, "#1C4636"],
      [1, "#0B1B14"],
    ]);
    ctx.save();

    // Volumetric golden sunbeams slanting from upper forest canopy gap down to mossy path
    for (let b = 0; b < 5; b++) {
      const sway = Math.sin(tSec * 0.65 + b) * 40;
      const xTop = 260 + b * 115;
      const xBot = 180 + b * 175 + sway;
      const bg = ctx.createLinearGradient(xTop, 380, xBot, 1680);
      bg.addColorStop(0, "rgba(255, 232, 152, 0)");
      bg.addColorStop(0.24, "rgba(255, 232, 152, 0.28)");
      bg.addColorStop(1, "rgba(186, 236, 156, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(xTop - 36, 380);
      ctx.lineTo(xTop + 36, 380);
      ctx.lineTo(xBot + 120, 1720);
      ctx.lineTo(xBot - 120, 1720);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded ancient cedar trunks creating deep parallax forest perspective
    const trunks = [
      [70, 92, "#091713"],
      [225, 64, "#10261F"],
      [835, 68, "#10261F"],
      [985, 96, "#091713"],
    ] as const;
    for (const [tx, tw, col] of trunks) {
      ctx.fillStyle = col;
      ctx.fillRect(tx - tw * 0.5, 0, tw, 1520);
    }

    // Mossy forest floor & illuminated winding path
    ctx.fillStyle = "#0E2419";
    ctx.fillRect(0, 1420, W, H - 1420);
    const pathG = ctx.createLinearGradient(0, 1420, 0, H);
    pathG.addColorStop(0, "#6E6547");
    pathG.addColorStop(1, "#3A3423");
    ctx.fillStyle = pathG;
    ctx.beginPath();
    ctx.moveTo(430, 1420);
    ctx.lineTo(650, 1420);
    ctx.lineTo(850, H);
    ctx.lineTo(230, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_splitting_boulder_emerald_sprout") {
    // Qur'anic parable of stones splitting with water & new life: cracked granite boulder & swaying emerald sprout
    fillSky(ctx, [
      [0, "#080E18"],
      [0.36, "#1A2D40"],
      [0.72, "#385766"],
      [1, "#141F21"],
    ]);
    ctx.save();

    // Soft golden zenith spotlight illuminating the split boulder
    const spot = ctx.createRadialGradient(W * 0.5, 1180, 30, W * 0.5, 1180, 480 * pulse);
    spot.addColorStop(0, "rgba(255, 238, 174, 0.52)");
    spot.addColorStop(1, "rgba(255, 238, 174, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 620, W, 1100);

    // Valley floor
    ctx.fillStyle = "#162224";
    ctx.fillRect(0, 1420, W, H - 1420);

    // Left and right halves of a massive dark granite boulder parted down a jagged cleft
    ctx.fillStyle = "#2C353D";
    ctx.beginPath();
    ctx.moveTo(130, 1450);
    ctx.lineTo(220, 995);
    ctx.lineTo(475, 920);
    ctx.lineTo(504, 1085);
    ctx.lineTo(486, 1235);
    ctx.lineTo(512, 1450);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#232B33";
    ctx.beginPath();
    ctx.moveTo(568, 1450);
    ctx.lineTo(596, 1245);
    ctx.lineTo(574, 1090);
    ctx.lineTo(605, 935);
    ctx.lineTo(860, 1015);
    ctx.lineTo(950, 1450);
    ctx.closePath();
    ctx.fill();

    // Glowing turquoise spring pool & organic tapering waterfall cascading out of the cleft
    const poolG = ctx.createRadialGradient(W * 0.5, 1525, 20, W * 0.5, 1525, 290);
    poolG.addColorStop(0, "#64E9EE");
    poolG.addColorStop(0.6, "#1E96A8");
    poolG.addColorStop(1, "#0E4A5A");
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1525, 285, 76, 0, 0, Math.PI * 2);
    ctx.fill();

    const fallG = ctx.createLinearGradient(W * 0.5, 1245, W * 0.5, 1525);
    fallG.addColorStop(0, "rgba(225, 253, 255, 0.92)");
    fallG.addColorStop(1, "rgba(100, 233, 238, 0.55)");
    ctx.fillStyle = fallG;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 10, 1255);
    ctx.lineTo(W * 0.5 + 10, 1255);
    ctx.quadraticCurveTo(W * 0.5 + 32, 1390, W * 0.5 + 46, 1518);
    ctx.lineTo(W * 0.5 - 46, 1518);
    ctx.quadraticCurveTo(W * 0.5 - 32, 1390, W * 0.5 - 10, 1255);
    ctx.closePath();
    ctx.fill();

    for (let r = 0; r < 4; r++) {
      const rp = (((tSec * 0.75 + r * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(230, 255, 252, ${(ripEnv * 0.66).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1522, 28 + rp * 215, 8 + rp * 54, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Vibrant emerald sapling rising cleanly out of the illuminated cleft & swaying gently
    const sway = Math.sin(tSec * 2.1) * 14;
    ctx.strokeStyle = "#52B788";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 1265);
    ctx.quadraticCurveTo(W * 0.5 + sway * 0.5, 1110, W * 0.5 + sway, 980);
    ctx.stroke();

    for (const [ly, side, scale] of [
      [1130, -1, 1],
      [1085, 1, 1],
      [1010, -1, 0.85],
      [985, 1, 0.85],
    ] as const) {
      ctx.save();
      ctx.translate(W * 0.5 + sway * ((1265 - ly) / 285), ly);
      ctx.rotate(side * 0.55 + sway * 0.008);
      ctx.fillStyle = "#74E39A";
      ctx.beginPath();
      ctx.ellipse(side * 34 * scale, 0, 38 * scale, 16 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_terracotta_windcatcher_badgir_dusk") {
    // Traditional desert mud-brick badgir windcatcher towers at Maghrib dusk with flowing silver breeze ribbons
    fillSky(ctx, [
      [0, "#0A0C1D"],
      [0.34, "#2B1E3D"],
      [0.64, "#8F3F45"],
      [0.85, "#EE9B54"],
      [1, "#2A1815"],
    ]);
    ctx.save();

    // Terracotta mud-brick rooftop skyline & three tall badgir windcatcher towers
    ctx.fillStyle = "#4A2A22";
    ctx.fillRect(0, 1340, W, H - 1340);

    const towers = [
      [170, 880, 190],
      [430, 740, 230],
      [740, 840, 185],
    ] as const;
    for (const [tx, ty, tw] of towers) {
      const tg = ctx.createLinearGradient(tx, ty, tx + tw, ty);
      tg.addColorStop(0, "#8E4E38");
      tg.addColorStop(1, "#522A1F");
      ctx.fillStyle = tg;
      ctx.fillRect(tx, ty, tw, 1360 - ty);
      // Coping cornice
      ctx.fillStyle = "#A96348";
      ctx.fillRect(tx - 12, ty - 18, tw + 24, 22);
      // Tall recessed vertical wind-vent louvers
      ctx.fillStyle = "#1E1012";
      for (let v = 0; v < 3; v++) {
        const vw = (tw - 56) / 3;
        ctx.fillRect(tx + 18 + v * (vw + 10), ty + 34, vw, 240);
      }
    }

    // Animated graceful golden-silver breeze streamlines sweeping across the dusk sky into the vents (zero edge pop)
    for (let w = 0; w < 7; w++) {
      const phase = (((tSec * 0.42 + w * 0.17) % 1) + 1) % 1;
      const startX = -160 + phase * (W + 480);
      const baseY = 680 + (w % 4) * 75;
      const alpha = 0.46 * Math.sin(phase * Math.PI);
      const wg = ctx.createLinearGradient(startX - 240, baseY, startX + 120, baseY);
      wg.addColorStop(0, "rgba(255, 224, 168, 0)");
      wg.addColorStop(0.6, `rgba(255, 224, 168, ${alpha.toFixed(3)})`);
      wg.addColorStop(1, "rgba(255, 224, 168, 0)");
      ctx.strokeStyle = wg;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(startX - 240, baseY);
      ctx.quadraticCurveTo(startX - 60, baseY - 34, startX + 120, baseY + 12);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_misty_fjord_mirror_peaks_fajr") {
    // Sheer dark slate fjord cliffs & still obsidian-teal water reflecting a golden Fajr horizon break
    fillSky(ctx, [
      [0, "#050A14"],
      [0.36, "#10243B"],
      [0.58, "#29546E"],
      [0.68, "#F2B86B"],
      [0.72, "#194054"],
      [1, "#061520"],
    ]);
    ctx.save();

    const waterY = 1310;

    // Towering interlocking fjord walls left & right leaving a central V-channel to the Fajr glow
    ctx.fillStyle = "#0E1C2B";
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(470, waterY);
    ctx.lineTo(0, waterY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0A1522";
    ctx.beginPath();
    ctx.moveTo(W, 520);
    ctx.lineTo(610, waterY);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    // Still fjord water mirror with golden sunrise column reflection
    const waterG = ctx.createLinearGradient(0, waterY, 0, H);
    waterG.addColorStop(0, "#1A475C");
    waterG.addColorStop(1, "#06141F");
    ctx.fillStyle = waterG;
    ctx.fillRect(0, waterY, W, H - waterY);

    for (let r = 0; r < 16; r++) {
      const ry = waterY + 18 + r * 36;
      const span = 75 + r * 14;
      const dx = Math.sin(tSec * 2.2 + r * 0.8) * 18;
      ctx.strokeStyle = `rgba(255, 214, 134, ${(0.58 - r * 0.028).toFixed(3)})`;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - span + dx, ry);
      ctx.lineTo(W * 0.5 + span + dx, ry);
      ctx.stroke();
    }

    // Floating silver mist ribbons drifting slowly across the cliff bases
    for (let m = 0; m < 3; m++) {
      const mx = Math.sin(tSec * 0.45 + m * 2) * 85;
      const my = 1140 + m * 75;
      const mg = ctx.createLinearGradient(0, my - 45, 0, my + 45);
      mg.addColorStop(0, "rgba(216, 236, 248, 0)");
      mg.addColorStop(0.5, "rgba(216, 236, 248, 0.25)");
      mg.addColorStop(1, "rgba(216, 236, 248, 0)");
      ctx.fillStyle = mg;
      ctx.fillRect(-90 + mx, my - 45, W + 180, 90);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_courtyard_rain_chain_copper_cups") {
    // Quiet cedar veranda during rain: hammered copper rain-chain cups cascading droplets into a pebble basin
    fillSky(ctx, [
      [0, "#070E18"],
      [0.42, "#16283B"],
      [0.78, "#243F54"],
      [1, "#0E1822"],
    ]);
    ctx.save();

    // Soft background rain streaks (padded off-screen span > H + 2*54px = zero top/bottom edge pop)
    ctx.strokeStyle = "rgba(182, 218, 245, 0.26)";
    ctx.lineWidth = 2.2;
    const rainSpan13 = H + 160;
    for (let i = 0; i < 40; i++) {
      const rx = seeded01(seed, i * 2) * W;
      const ry = ((((seeded01(seed, i * 2 + 1) * rainSpan13 + tSec * (560 + (i % 4) * 80)) % rainSpan13) + rainSpan13) % rainSpan13) - 80;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 54);
      ctx.stroke();
    }

    // Dark cedar eave beam across y=490 (keeping top safe-zone band dark)
    ctx.fillStyle = "#2A1B14";
    ctx.fillRect(0, 470, W, 54);

    // Vertical hammered-copper rain chain of 8 flared lotus/bell cups along x=540
    const cx = W * 0.5;
    for (let c = 0; c < 8; c++) {
      const cy = 555 + c * 112;
      // Connecting copper link
      ctx.strokeStyle = "#B86F43";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 35);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Hammered copper cup
      const cupG = ctx.createLinearGradient(cx - 42, cy, cx + 42, cy);
      cupG.addColorStop(0, "#7C4324");
      cupG.addColorStop(0.45, "#E39B68");
      cupG.addColorStop(1, "#69361B");
      ctx.fillStyle = cupG;
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy);
      ctx.lineTo(cx + 42, cy);
      ctx.lineTo(cx + 20, cy + 62);
      ctx.lineTo(cx - 20, cy + 62);
      ctx.closePath();
      ctx.fill();

      // Animated water droplet spilling from each cup lip to the next (sine fade = zero teleport pop)
      const dp = (((tSec * 2.4 + c * 0.28) % 1) + 1) % 1;
      const dy = cy + 62 + dp * 50;
      ctx.fillStyle = `rgba(218, 246, 255, ${(0.9 * Math.sin(dp * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx + (c % 2 === 0 ? -6 : 6), dy, 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded stone veranda terrace & pebble-rimmed ceramic rain basin at y=1510
    ctx.fillStyle = "#121C26";
    ctx.fillRect(0, 1460, W, H - 1460);
    ctx.fillStyle = "#3A4B59";
    ctx.beginPath();
    ctx.ellipse(cx, 1525, 250, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#164A5E";
    ctx.beginPath();
    ctx.ellipse(cx, 1518, 215, 64, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let r = 0; r < 4; r++) {
      const rp = (((tSec * 0.95 + r * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(214, 246, 255, ${(ripEnv * 0.65).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, 1518, 22 + rp * 175, 8 + rp * 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 24. sabr_eclipse_diamond_ring_horizon — Total solar eclipse with pearlescent corona & diamond-ring flare
  fillSky(ctx, [
    [0, "#030611"],
    [0.45, "#0B1630"],
    [0.78, "#293354"],
    [0.90, "#C9854B"],
    [1, "#0B0D16"],
  ]);
  ctx.save();

  // Twinkling twilight stars revealed during totality
  for (let i = 0; i < 45; i++) {
    const sx = seeded01(seed + 9, i * 2) * W;
    const sy = 80 + seeded01(seed + 9, i * 2 + 1) * 1150;
    const tw = 0.4 + 0.6 * Math.sin(tSec * 1.9 + i);
    ctx.fillStyle = `rgba(255, 248, 228, ${(tw * 0.72).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const ecx = W * 0.5;
  const ecy = 880;
  const moonR = 132;

  // Sweeping pearlescent solar corona streamers
  for (let s = 0; s < 10; s++) {
    const ang = (s * Math.PI) / 5 + Math.sin(tSec * 0.4 + s) * 0.04;
    const len = (240 + (s % 2) * 85) * pulse;
    const cg = ctx.createLinearGradient(
      ecx,
      ecy,
      ecx + Math.cos(ang) * len,
      ecy + Math.sin(ang) * len,
    );
    cg.addColorStop(0.35, "rgba(255, 242, 210, 0.42)");
    cg.addColorStop(1, "rgba(180, 216, 255, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(ecx + Math.cos(ang - 0.16) * moonR * 0.9, ecy + Math.sin(ang - 0.16) * moonR * 0.9);
    ctx.lineTo(ecx + Math.cos(ang) * len, ecy + Math.sin(ang) * len);
    ctx.lineTo(ecx + Math.cos(ang + 0.16) * moonR * 0.9, ecy + Math.sin(ang + 0.16) * moonR * 0.9);
    ctx.closePath();
    ctx.fill();
  }

  // Corona halo ring & obsidian lunar disc
  const corona = ctx.createRadialGradient(ecx, ecy, moonR * 0.96, ecx, ecy, moonR * 2.15 * pulse);
  corona.addColorStop(0, "rgba(255, 250, 232, 0.95)");
  corona.addColorStop(0.28, "rgba(245, 210, 142, 0.45)");
  corona.addColorStop(1, "rgba(180, 210, 255, 0)");
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(ecx, ecy, moonR * 2.15 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#05070F";
  ctx.beginPath();
  ctx.arc(ecx, ecy, moonR, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting radiant "diamond-ring" Baily's bead flare along lunar limb
  const flareAng = -0.65 + Math.sin(tSec * 0.7) * 0.24;
  const fx = ecx + Math.cos(flareAng) * moonR;
  const fy = ecy + Math.sin(flareAng) * moonR;
  const dGlow = ctx.createRadialGradient(fx, fy, 4, fx, fy, 145 * pulse);
  dGlow.addColorStop(0, "#FFFFFF");
  dGlow.addColorStop(0.25, "rgba(255, 234, 168, 0.85)");
  dGlow.addColorStop(1, "rgba(255, 234, 168, 0)");
  ctx.fillStyle = dGlow;
  ctx.beginPath();
  ctx.arc(fx, fy, 145 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Cross-star anamorphic glint on diamond-ring flare
  ctx.strokeStyle = "rgba(255, 252, 236, 0.85)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fx - 130, fy);
  ctx.lineTo(fx + 130, fy);
  ctx.moveTo(fx, fy - 95);
  ctx.lineTo(fx, fy + 95);
  ctx.stroke();

  // Layered desert mountain horizon grounded along bottom
  ctx.fillStyle = "#121626";
  ctx.beginPath();
  ctx.moveTo(0, 1460);
  ctx.lineTo(240, 1345);
  ctx.lineTo(510, 1420);
  ctx.lineTo(810, 1320);
  ctx.lineTo(W, 1410);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#080A12";
  ctx.beginPath();
  ctx.moveTo(0, 1540);
  ctx.quadraticCurveTo(W * 0.5, 1485, W, 1555);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
