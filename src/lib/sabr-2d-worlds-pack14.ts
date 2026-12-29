/**
 * SABR 2D LIVING WORLDS — PACK 5 (+24 Signature 60fps Salafi Halal Worlds -> 136 Total)
 *
 * Handcrafted 1080×1920 @ 60fps procedural living worlds with rich 2.5D architectural
 * & natural storytelling metaphors:
 *   - 100% deterministic (zero Math.random(), flicker-free 60fps)
 *   - 100% inanimate sacred-safe Salafi Halal (zero faces, zero animals/birds/insects,
 *     zero tasbih beads, zero Aladdin oil lamps, zero musical instruments, zero shirk symbols)
 *   - Dark top safe-zone band (y = 0..460) for crystal-clear Bulgarian/Arabic captions
 *   - Feathered radial clouds/mist (scaled full-circle arcs = zero clipped oval edges)
 */

const W = 1080;
const H = 1920;

export type Sabr2DPack14WorldId =
  | "sabr_samarkand_turquoise_ribbed_dome_vault"
  | "sabr_wadi_sandstone_slot_cascade"
  | "sabr_alhambra_reflection_myrtle_court"
  | "sabr_brass_hourglass_constellation_vault"
  | "sabr_ottoman_tulip_iznik_alcove"
  | "sabr_cedar_bridge_cloud_sea_summit"
  | "sabr_desert_well_bucket_rope_oasis"
  | "sabr_kufic_scroll_unrolling_light"
  | "sabr_basalt_sea_stack_moonbeam"
  | "sabr_terraced_olive_stone_lanterns"
  | "sabr_stained_glass_qamar_rosette"
  | "sabr_snow_melt_crocus_brook_spring"
  | "sabr_caravanserai_courtyard_hearth"
  | "sabr_sunken_garden_stepwell_arches_moon"
  | "sabr_windswept_dune_ridge_sunrise_ray"
  | "sabr_library_astrolabe_celestial_globe"
  | "sabr_rain_courtyard_copper_spout_chain"
  | "sabr_limestone_grotto_skylight_beam"
  | "sabr_fig_tree_stone_wall_asr_breeze"
  | "sabr_minaret_balcony_horizon_clouds"
  | "sabr_split_boulder_emerald_sapling"
  | "sabr_mosaic_fountain_eight_rivers"
  | "sabr_midnight_fjord_starlight_mirror"
  | "sabr_golden_portal_stairway_mist";

export const SABR_2D_PACK14_WORLDS: readonly Sabr2DPack14WorldId[] = [
  "sabr_samarkand_turquoise_ribbed_dome_vault",
  "sabr_wadi_sandstone_slot_cascade",
  "sabr_alhambra_reflection_myrtle_court",
  "sabr_brass_hourglass_constellation_vault",
  "sabr_ottoman_tulip_iznik_alcove",
  "sabr_cedar_bridge_cloud_sea_summit",
  "sabr_desert_well_bucket_rope_oasis",
  "sabr_kufic_scroll_unrolling_light",
  "sabr_basalt_sea_stack_moonbeam",
  "sabr_terraced_olive_stone_lanterns",
  "sabr_stained_glass_qamar_rosette",
  "sabr_snow_melt_crocus_brook_spring",
  "sabr_caravanserai_courtyard_hearth",
  "sabr_sunken_garden_stepwell_arches_moon",
  "sabr_windswept_dune_ridge_sunrise_ray",
  "sabr_library_astrolabe_celestial_globe",
  "sabr_rain_courtyard_copper_spout_chain",
  "sabr_limestone_grotto_skylight_beam",
  "sabr_fig_tree_stone_wall_asr_breeze",
  "sabr_minaret_balcony_horizon_clouds",
  "sabr_split_boulder_emerald_sapling",
  "sabr_mosaic_fountain_eight_rivers",
  "sabr_midnight_fjord_starlight_mirror",
  "sabr_golden_portal_stairway_mist",
] as const;

export function isSabr2DPack14World(id: string): id is Sabr2DPack14WorldId {
  return (SABR_2D_PACK14_WORLDS as readonly string[]).includes(id);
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

function drawPointedArchPath(ctx: any, cx: number, baseY: number, halfW: number, archH: number): void {
  const topY = baseY - archH;
  const shoulderY = topY + archH * 0.36;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx - halfW, shoulderY);
  ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx, topY);
  ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx + halfW, shoulderY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
}

function drawFeatheredCloud(
  ctx: any,
  cx: number,
  cy: number,
  radius: number,
  scaleX: number,
  scaleY: number,
  innerCol: string,
  outerCol = "rgba(0,0,0,0)",
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);
  const g = ctx.createRadialGradient(0, 0, radius * 0.08, 0, 0, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(1, outerCol);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawUprightCrescent(
  ctx: any,
  cx: number,
  cy: number,
  r: number,
  color: string,
  cutColor?: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-Math.PI * 0.22);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0.38, Math.PI * 1.62, false);
  ctx.quadraticCurveTo(-r * 0.38, 0, Math.cos(0.38) * r, Math.sin(0.38) * r);
  ctx.closePath();
  ctx.fill();
  if (cutColor) {
    ctx.strokeStyle = cutColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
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

export function renderSabr2DPack14World(
  ctx: any,
  worldId: Sabr2DPack14WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 109,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  if (worldId === "sabr_samarkand_turquoise_ribbed_dome_vault") {
    // Deep lapis-lazuli Fajr sky warming into golden saffron horizon behind a ribbed turquoise Samarkand dome
    fillSky(ctx, [
      [0, "#050B1C"],
      [0.32, "#0E2248"],
      [0.62, "#1E4B6E"],
      [0.82, "#E8A44E"],
      [1, "#181320"],
    ]);
    ctx.save();

    // Soft feathered dawn clouds drifting behind the dome (span > W + 2*325px = zero edge pop)
    for (let c = 0; c < 6; c++) {
      const span = W + 720;
      const cx = ((((c * 250 + tSec * (54 + (c % 3) * 22)) % span) + span) % span) - 360;
      const cy = 690 + (c % 3) * 150;
      drawFeatheredCloud(ctx, cx, cy, 130, 2.5, 0.62, "rgba(255, 214, 132, 0.34)");
    }

    // Radiant dawn aura behind main dome (right-weighted hero composition)
    const domeX = 610;
    const drumY = 1190;
    const aura = ctx.createRadialGradient(domeX, 980, 40, domeX, 980, 470 * pulse);
    aura.addColorStop(0, "rgba(255, 224, 138, 0.62)");
    aura.addColorStop(0.55, "rgba(42, 196, 206, 0.22)");
    aura.addColorStop(1, "rgba(42, 196, 206, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 480, W, 1100);

    // Flanking tiled minaret tower on left
    ctx.fillStyle = "#C9A06C";
    ctx.fillRect(150, 740, 116, 760);
    ctx.fillStyle = "#167E8E";
    for (let band = 0; band < 5; band++) {
      ctx.fillRect(150, 790 + band * 125, 116, 26);
    }
    ctx.fillStyle = "#E4BA78";
    ctx.fillRect(136, 712, 144, 32);
    ctx.fillStyle = "#1C9DB0";
    drawPointedArchPath(ctx, 208, 712, 48, 86);
    ctx.fill();

    // Cylindrical mosaic drum with golden geometric Kufic band
    ctx.fillStyle = "#D4AD76";
    ctx.fillRect(domeX - 235, drumY, 470, 250);
    ctx.fillStyle = "#11385C";
    ctx.fillRect(domeX - 235, drumY + 26, 470, 68);
    ctx.fillStyle = "#F5D07A";
    for (let k = 0; k < 11; k++) {
      const kx = domeX - 215 + k * 40;
      ctx.fillRect(kx, drumY + 40, 24, 10);
      ctx.fillRect(kx + (k % 2 === 0 ? 0 : 14), drumY + 50, 10, 30);
    }

    // Ribbed bulbous turquoise dome (11 sculpted flutes with gliding sun sheen)
    const sheenPhase = Math.sin(tSec * 1.35) * 3.2;
    const ribs = 11;
    for (let r = 0; r < ribs; r++) {
      const u0 = r / ribs - 0.5;
      const u1 = (r + 1) / ribs - 0.5;
      const mid = (u0 + u1) * 0.5;
      const distSheen = Math.abs(mid * 9 - sheenPhase);
      const highlight = Math.max(0, 1 - distSheen * 0.42);
      const g = Math.round(142 + highlight * 82);
      const b = Math.round(168 + highlight * 72);
      ctx.fillStyle = `rgb(${Math.round(18 + highlight * 95)}, ${g}, ${b})`;

      ctx.beginPath();
      ctx.moveTo(domeX + u0 * 470, drumY);
      ctx.bezierCurveTo(
        domeX + u0 * 570,
        drumY - 190,
        domeX + u0 * 260,
        drumY - 410,
        domeX,
        drumY - 470,
      );
      ctx.bezierCurveTo(
        domeX + u1 * 260,
        drumY - 410,
        domeX + u1 * 570,
        drumY - 190,
        domeX + u1 * 470,
        drumY,
      );
      ctx.closePath();
      ctx.fill();
    }

    // Golden spire finial & upright crescent
    ctx.strokeStyle = "#FBE094";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(domeX, drumY - 470);
    ctx.lineTo(domeX, drumY - 548);
    ctx.stroke();
    ctx.fillStyle = "#FBE094";
    ctx.beginPath();
    ctx.arc(domeX, drumY - 512, 13, 0, Math.PI * 2);
    ctx.fill();
    drawUprightCrescent(ctx, domeX, drumY - 568, 22, "#FFF0B8");

    // Lower madrasa parapet & rising golden dust motes
    ctx.fillStyle = "#161B2E";
    ctx.fillRect(0, 1440, W, H - 1440);
    for (let a = 0; a < 5; a++) {
      ctx.fillStyle = "#26334E";
      drawPointedArchPath(ctx, 110 + a * 215, 1780, 76, 250);
      ctx.fill();
    }

    for (let m = 0; m < 26; m++) {
      const mx = seeded01(seed, m * 3 + 1) * W + Math.sin(tSec * 1.4 + m) * 24;
      const u = (((seeded01(seed, m * 3 + 2) - (tSec * (36 + (m % 4) * 14)) / 1200) % 1) + 1) % 1;
      const my = 520 + u * 1200;
      const alpha = (0.3 + 0.45 * (0.5 + 0.5 * Math.sin(tSec * 2.6 + m))) * Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(255, 232, 162, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.5 + (m % 3) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_wadi_sandstone_slot_cascade") {
    // Deep desert rose-sandstone slot canyon with crystal cascade & diagonal zenith sunbeam
    fillSky(ctx, [
      [0, "#120914"],
      [0.3, "#361926"],
      [0.62, "#8C3F35"],
      [1, "#1C141E"],
    ]);
    ctx.save();

    // Diagonal zenith light beam pouring through the narrow slot gap (feathered at y=0)
    const beamSway = Math.sin(tSec * 0.9) * 38;
    const beamG = ctx.createLinearGradient(420, 0, 620 + beamSway, 1620);
    beamG.addColorStop(0, "rgba(255, 224, 150, 0)");
    beamG.addColorStop(0.26, "rgba(255, 220, 146, 0.42)");
    beamG.addColorStop(0.75, "rgba(255, 198, 122, 0.22)");
    beamG.addColorStop(1, "rgba(255, 198, 122, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(360, 0);
    ctx.lineTo(540, 0);
    ctx.lineTo(820 + beamSway, 1620);
    ctx.lineTo(390 + beamSway, 1620);
    ctx.closePath();
    ctx.fill();

    // Stepped waterfall cascade flowing down 3 canyon rock shelves
    const shelves = [
      { topY: 720, botY: 980, x: 465, w: 120 },
      { topY: 970, botY: 1250, x: 445, w: 165 },
      { topY: 1240, botY: 1540, x: 420, w: 225 },
    ];
    for (let s = 0; s < shelves.length; s++) {
      const sh = shelves[s];
      const wg = ctx.createLinearGradient(sh.x, sh.topY, sh.x, sh.botY);
      wg.addColorStop(0, "#5CD2DC");
      wg.addColorStop(0.6, "#9CF2F6");
      wg.addColorStop(1, "#E6FFFF");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(sh.x, sh.topY, sh.w, sh.botY - sh.topY + 16, 20);
      ctx.fill();

      // Smooth sine-enveloped falling white foam streaks (0% top/bottom snap!)
      ctx.lineWidth = 4;
      for (let f = 0; f < 7; f++) {
        const fx = sh.x + 16 + ((f * 31) % (sh.w - 32));
        const span = Math.max(40, sh.botY - sh.topY);
        const fu = (((tSec * (340 + f * 35) + f * 47 + s * 60) / span % 1) + 1) % 1;
        const fy = sh.topY + fu * (span - 24);
        const fa = Math.sin(fu * Math.PI) * 0.72;
        ctx.strokeStyle = `rgba(255, 255, 255, ${fa.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, Math.min(sh.botY, fy + 44));
        ctx.stroke();
      }
    }

    // Emerald-turquoise plunge pool at canyon floor (drawn behind side canyon walls so walls carve organic banks!)
    const poolG = ctx.createLinearGradient(0, 1500, 0, H);
    poolG.addColorStop(0, "#249CA8");
    poolG.addColorStop(0.45, "#136574");
    poolG.addColorStop(1, "#07222B");
    ctx.fillStyle = poolG;
    ctx.fillRect(0, 1505, W, H - 1505);

    for (let m = 0; m < 5; m++) {
      const mx = 415 + m * 62 + Math.sin(tSec * 1.8 + m) * 24;
      const my = 1508 + Math.cos(tSec * 2.1 + m) * 14;
      drawFeatheredCloud(ctx, mx, my, 98 * pulse, 1.55, 0.75, "rgba(232, 254, 255, 0.54)");
    }

    for (let r = 0; r < 5; r++) {
      const rp = (((tSec * 0.7 + r * 0.2) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(220, 252, 255, ${(ripEnv * 0.65).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(535, 1585 + rp * 165, 52 + rp * 175, 14 + rp * 42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Left and right striated sandstone canyon walls framing the slot cascade & plunge pool organically
    const drawCanyonWall = (isLeft: boolean) => {
      const g = ctx.createLinearGradient(0, 380, 0, H);
      g.addColorStop(0, "#1A0D16");
      g.addColorStop(0.45, isLeft ? "#6E2D2A" : "#562122");
      g.addColorStop(0.78, isLeft ? "#B4533C" : "#964030");
      g.addColorStop(1, "#180E14");
      ctx.fillStyle = g;
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(0, 0);
        ctx.lineTo(410, 0);
        ctx.quadraticCurveTo(330, 520, 445, 760);
        ctx.quadraticCurveTo(355, 1020, 425, 1260);
        ctx.quadraticCurveTo(280, 1520, 210, H);
        ctx.lineTo(0, H);
      } else {
        ctx.moveTo(W, 0);
        ctx.lineTo(610, 0);
        ctx.quadraticCurveTo(695, 540, 595, 810);
        ctx.quadraticCurveTo(720, 1050, 635, 1290);
        ctx.quadraticCurveTo(790, 1520, 870, H);
        ctx.lineTo(W, H);
      }
      ctx.closePath();
      ctx.fill();
    };
    drawCanyonWall(true);
    drawCanyonWall(false);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_alhambra_reflection_myrtle_court") {
    // Serene Alhambra Court of the Myrtles at amber-violet twilight with long emerald mirror pool
    fillSky(ctx, [
      [0, "#0A0E22"],
      [0.34, "#23264A"],
      [0.56, "#874F58"],
      [0.64, "#ECA663"],
      [1, "#082024"],
    ]);
    ctx.save();

    // Pavilion arcade background with twin slender marble columns & scalloped arch
    ctx.fillStyle = "#2A1F2D";
    ctx.fillRect(150, 650, 780, 530);

    for (let a = 0; a < 3; a++) {
      const ax = 290 + a * 250;
      const glow = ctx.createRadialGradient(ax, 960, 15, ax, 960, 185 * pulse);
      glow.addColorStop(0, "rgba(255, 206, 124, 0.74)");
      glow.addColorStop(1, "rgba(255, 172, 88, 0)");
      ctx.fillStyle = glow;
      drawPointedArchPath(ctx, ax, 1180, 96, 370);
      ctx.fill();

      ctx.strokeStyle = "#E8CE9D";
      ctx.lineWidth = 8;
      drawPointedArchPath(ctx, ax, 1180, 96, 370);
      ctx.stroke();

      // Slender marble columns
      ctx.fillStyle = "#F2E5CE";
      ctx.fillRect(ax - 108, 890, 22, 290);
      ctx.fillRect(ax + 86, 890, 22, 290);
    }

    // Perspective marble deck & emerald mirror reflection basin
    ctx.fillStyle = "#CFC2AE";
    ctx.fillRect(0, 1180, W, H - 1180);

    const waterG = ctx.createLinearGradient(0, 1200, 0, H);
    waterG.addColorStop(0, "#1C6E6A");
    waterG.addColorStop(0.45, "#134B4E");
    waterG.addColorStop(1, "#082328");
    ctx.fillStyle = waterG;
    ctx.beginPath();
    ctx.moveTo(295, 1200);
    ctx.lineTo(785, 1200);
    ctx.lineTo(955, H);
    ctx.lineTo(125, H);
    ctx.closePath();
    ctx.fill();

    // Sculpted dark emerald myrtle hedges flanking left & right edges of the basin
    const drawHedge = (isLeft: boolean) => {
      ctx.fillStyle = "#123D2E";
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(0, 1150);
        ctx.lineTo(275, 1150);
        ctx.lineTo(275, 1205);
        ctx.lineTo(95, H);
        ctx.lineTo(0, H);
      } else {
        ctx.moveTo(W, 1150);
        ctx.lineTo(805, 1150);
        ctx.lineTo(805, 1205);
        ctx.lineTo(985, H);
        ctx.lineTo(W, H);
      }
      ctx.closePath();
      ctx.fill();
    };
    drawHedge(true);
    drawHedge(false);

    // Shimmering horizontal golden arch reflections oscillating across the water mirror
    for (let y = 1230; y < 1880; y += 22) {
      const u = (y - 1230) / 650;
      const halfSpan = 230 + u * 165;
      const wave = Math.sin(tSec * 3.1 + y * 0.06) * (10 + u * 18);
      const alpha = (1 - u * 0.65) * 0.44;
      ctx.strokeStyle = `rgba(255, 214, 132, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - halfSpan * 0.68 + wave, y);
      ctx.lineTo(W * 0.5 + halfSpan * 0.68 + wave, y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_brass_hourglass_constellation_vault") {
    // Deep sapphire observatory vault housing a monumental brass sandglass & revolving celestial rings
    fillSky(ctx, [
      [0, "#040714"],
      [0.45, "#0D1A3A"],
      [0.8, "#182C52"],
      [1, "#070D1E"],
    ]);
    ctx.save();

    // Twinkling starfield inside vault
    for (let s = 0; s < 48; s++) {
      const sx = seeded01(seed + 3, s * 2) * W;
      const sy = 450 + seeded01(seed + 3, s * 2 + 1) * 1180;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.8 + s * 1.3));
      ctx.fillStyle = `rgba(255, 242, 204, ${(tw * 0.8).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (s % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    const cx = W * 0.5;
    const cy = 1090;

    // Counter-rotating engraved brass constellation rings behind hourglass
    for (let ring = 0; ring < 2; ring++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((ring === 0 ? 1 : -1) * tSec * (0.28 + ring * 0.14));
      ctx.strokeStyle = ring === 0 ? "rgba(242, 198, 109, 0.48)" : "rgba(130, 208, 238, 0.34)";
      ctx.lineWidth = ring === 0 ? 7 : 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 370 - ring * 54, 370 - ring * 54, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let tick = 0; tick < 24; tick++) {
        const a = (tick / 24) * Math.PI * 2;
        const r0 = 352 - ring * 54;
        const r1 = 370 - ring * 54;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Warm golden backlight behind glass bulbs
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 340 * pulse);
    glow.addColorStop(0, "rgba(255, 210, 114, 0.44)");
    glow.addColorStop(1, "rgba(255, 210, 114, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Upper & lower crystal hourglass bulbs with translucent glass depth gradient
    const glassFill = ctx.createLinearGradient(cx - 175, cy, cx + 175, cy);
    glassFill.addColorStop(0, "rgba(210, 238, 255, 0.24)");
    glassFill.addColorStop(0.28, "rgba(180, 218, 255, 0.08)");
    glassFill.addColorStop(0.74, "rgba(180, 218, 255, 0.10)");
    glassFill.addColorStop(1, "rgba(235, 248, 255, 0.26)");
    ctx.fillStyle = glassFill;
    ctx.strokeStyle = "#E8C06E";
    ctx.lineWidth = 7.5;
    // Upper bulb
    ctx.beginPath();
    ctx.moveTo(cx - 175, cy - 310);
    ctx.bezierCurveTo(cx - 175, cy - 110, cx - 20, cy - 42, cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.bezierCurveTo(cx + 20, cy - 42, cx + 175, cy - 110, cx + 175, cy - 310);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lower bulb
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.bezierCurveTo(cx - 20, cy + 42, cx - 175, cy + 110, cx - 175, cy + 310);
    ctx.lineTo(cx + 175, cy + 310);
    ctx.bezierCurveTo(cx + 175, cy + 110, cx + 20, cy + 42, cx + 10, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Smooth monotonic sand flow driven by progress01 (0% backward modulo snap!)
    const sandCycle = Math.max(0.05, Math.min(0.95, 0.14 + progress01 * 0.74));
    const upperH = 175 * (1 - sandCycle * 0.6);
    const lowerH = 70 + sandCycle * 150;

    // Upper shaded golden sand funnel
    const upperSandG = ctx.createLinearGradient(cx - 125, cy - upperH, cx + 125, cy);
    upperSandG.addColorStop(0, "#B87C26");
    upperSandG.addColorStop(0.45, "#F7CD74");
    upperSandG.addColorStop(0.72, "#FFF0BA");
    upperSandG.addColorStop(1, "#A86C1E");
    ctx.fillStyle = upperSandG;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 4);
    ctx.lineTo(cx - 135 * (upperH / 180), cy - upperH);
    ctx.quadraticCurveTo(cx, cy - upperH + 14, cx + 135 * (upperH / 180), cy - upperH);
    ctx.lineTo(cx + 8, cy - 4);
    ctx.closePath();
    ctx.fill();

    // Lower sunlit conical sand mound with subtle top highlight crest
    const lowerSandG = ctx.createRadialGradient(cx, cy + 306 - lowerH * 0.75, 10, cx, cy + 306, 210);
    lowerSandG.addColorStop(0, "#FFF2C2");
    lowerSandG.addColorStop(0.42, "#F4C266");
    lowerSandG.addColorStop(1, "#9E641C");
    ctx.fillStyle = lowerSandG;
    ctx.beginPath();
    ctx.moveTo(cx - 162, cy + 306);
    ctx.quadraticCurveTo(cx, cy + 306 - lowerH * 1.35, cx + 162, cy + 306);
    ctx.closePath();
    ctx.fill();

    // Falling golden sand grains stream with luminous impact shimmer
    const streamLen = Math.max(40, 304 - lowerH * 0.65);
    const streamG = ctx.createLinearGradient(cx, cy - 4, cx, cy + streamLen);
    streamG.addColorStop(0, "#FFF9DE");
    streamG.addColorStop(0.6, "#FFE39E");
    streamG.addColorStop(1, "#F4C266");
    ctx.strokeStyle = streamG;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 4);
    ctx.lineTo(cx, cy + streamLen);
    ctx.stroke();

    for (let g = 0; g < 14; g++) {
      const gu = (((tSec * 1.15 + g / 14) % 1) + 1) % 1;
      const gy = cy + gu * streamLen;
      const gx = cx + Math.sin(tSec * 9 + g * 2.1) * 6 * Math.sin(gu * Math.PI);
      const ga = Math.sin(gu * Math.PI) * 0.95;
      ctx.fillStyle = `rgba(255, 240, 194, ${ga.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft impact bloom where sand stream hits lower mound
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const impR = 32 + 6 * Math.sin(tSec * 4.5);
    const impG = ctx.createRadialGradient(cx, cy + streamLen, 2, cx, cy + streamLen, impR);
    impG.addColorStop(0, "rgba(255, 251, 224, 0.72)");
    impG.addColorStop(0.5, "rgba(248, 206, 114, 0.25)");
    impG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = impG;
    ctx.beginPath();
    ctx.arc(cx, cy + streamLen, impR, 0, Math.PI * 2);
    ctx.fill();

    // Glossy curved crystal specular reflections along left & right bulb contours
    ctx.strokeStyle = "rgba(255, 252, 242, 0.34)";
    ctx.lineCap = "round";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(cx - 146, cy - 275);
    ctx.bezierCurveTo(cx - 144, cy - 150, cx - 64, cy - 78, cx - 28, cy - 28);
    ctx.moveTo(cx - 28, cy + 28);
    ctx.bezierCurveTo(cx - 64, cy + 78, cx - 144, cy + 150, cx - 146, cy + 275);
    ctx.stroke();

    ctx.strokeStyle = "rgba(210, 238, 255, 0.18)";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(cx + 148, cy - 260);
    ctx.bezierCurveTo(cx + 144, cy - 155, cx + 68, cy - 82, cx + 32, cy - 32);
    ctx.stroke();
    ctx.restore();

    // Sculpted brushed-brass top & bottom endplates, moldings and turned vertical pillars
    const plateG = ctx.createLinearGradient(cx - 215, cy - 340, cx + 215, cy - 340);
    plateG.addColorStop(0, "#75511E");
    plateG.addColorStop(0.24, "#DFB25A");
    plateG.addColorStop(0.5, "#FFF0B8");
    plateG.addColorStop(0.76, "#C9943A");
    plateG.addColorStop(1, "#5E3F16");
    ctx.fillStyle = plateG;
    ctx.strokeStyle = "#4A3110";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cx - 214, cy - 340, 428, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(cx - 214, cy + 308, 428, 32, 8);
    ctx.fill();
    ctx.stroke();

    // Turned vertical brass pillars with collar rings
    for (const px of [cx - 196, cx + 180]) {
      const pilG = ctx.createLinearGradient(px, cy, px + 16, cy);
      pilG.addColorStop(0, "#6E4B1B");
      pilG.addColorStop(0.45, "#F9DE96");
      pilG.addColorStop(1, "#543812");
      ctx.fillStyle = pilG;
      ctx.fillRect(px, cy - 308, 16, 616);
      // Decorative center & end collar beads
      for (const cyRing of [cy - 292, cy, cy + 292]) {
        ctx.beginPath();
        ctx.roundRect(px - 4, cyRing - 6, 24, 12, 5);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ottoman_tulip_iznik_alcove") {
    // Deep cobalt & turquoise Iznik ceramic pointed alcove flanked by warm swaying candle sconces
    fillSky(ctx, [
      [0, "#060D1E"],
      [0.45, "#0E2244"],
      [1, "#09152B"],
    ]);
    ctx.save();

    // Outer cream limestone wall & recessed cobalt pointed arch niche
    ctx.fillStyle = "#17253C";
    ctx.fillRect(0, 480, W, 1080);

    ctx.fillStyle = "#0D3B6E";
    drawPointedArchPath(ctx, W * 0.5, 1520, 330, 880);
    ctx.fill();
    ctx.strokeStyle = "#E5C17B";
    ctx.lineWidth = 12;
    ctx.stroke();

    // Geometric turquoise & coral Iznik floral tulip/rosette grid inside niche
    for (let row = 0; row < 4; row++) {
      for (let col = -1; col <= 1; col++) {
        if (row === 0 && col !== 0) continue;
        const tx = W * 0.5 + col * 175;
        const ty = 830 + row * 165;
        // Turquoise geometric star medallion
        ctx.fillStyle = "#1FA2B0";
        drawNPointStarPath(ctx, tx, ty, 8, 52, 34, tSec * 0.12 + row * 0.3);
        ctx.fill();
        // Stylized coral Iznik tulip bud center
        ctx.fillStyle = "#E2634F";
        ctx.beginPath();
        ctx.ellipse(tx, ty, 16, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FBE3A4";
        ctx.beginPath();
        ctx.arc(tx, ty, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Two swaying brass wall candle sconces on left & right pillars
    for (const side of [-1, 1]) {
      const sx = W * 0.5 + side * 410;
      const sway = Math.sin(tSec * 1.6 + side) * 9;
      const ly = 1040;

      ctx.strokeStyle = "#C99A49";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(sx + side * 40, ly - 130);
      ctx.lineTo(sx, ly - 130);
      ctx.lineTo(sx + sway, ly);
      ctx.stroke();

      const halo = ctx.createRadialGradient(sx + sway, ly + 28, 8, sx + sway, ly + 28, 190 * pulse);
      halo.addColorStop(0, "rgba(255, 224, 138, 0.85)");
      halo.addColorStop(0.5, "rgba(245, 162, 66, 0.26)");
      halo.addColorStop(1, "rgba(245, 162, 66, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx + sway, ly + 28, 190 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Frosted amber glass tulip cup
      ctx.fillStyle = "#FFD77A";
      ctx.beginPath();
      ctx.roundRect(sx + sway - 24, ly, 48, 66, [8, 8, 22, 22]);
      ctx.fill();
    }

    // Polished dark slate & turquoise border floor
    ctx.fillStyle = "#0B1626";
    ctx.fillRect(0, 1520, W, H - 1520);
    ctx.fillStyle = "#1B7F8E";
    ctx.fillRect(0, 1520, W, 18);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cedar_bridge_cloud_sea_summit") {
    // High alpine timber footbridge spanning twin crags above a rolling sunlit sea of clouds
    fillSky(ctx, [
      [0, "#081226"],
      [0.35, "#1E3A5F"],
      [0.64, "#5A84A2"],
      [0.82, "#F2C47E"],
      [1, "#2A3648"],
    ]);
    ctx.save();

    // Distant alpine ridge silhouetted softly above the cloud sea
    ctx.fillStyle = "#294666";
    ctx.beginPath();
    ctx.moveTo(0, 1180);
    ctx.lineTo(290, 950);
    ctx.lineTo(510, 1110);
    ctx.lineTo(790, 900);
    ctx.lineTo(W, 1120);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Warm golden valley mist glow rising from beneath the cloud sea
    const mistBase = ctx.createLinearGradient(0, 1080, 0, H);
    mistBase.addColorStop(0, "rgba(248, 212, 148, 0.42)");
    mistBase.addColorStop(0.5, "rgba(186, 210, 232, 0.36)");
    mistBase.addColorStop(1, "#1C2838");
    ctx.fillStyle = mistBase;
    ctx.fillRect(0, 1080, W, H - 1080);

    // Churning sunlit sea of feathered silver-gold clouds filling the entire valley below the bridge (span > W + 2*442px = zero edge pop)
    for (let c = 0; c < 14; c++) {
      const span = W + 940;
      const cx = ((((c * 195 + tSec * (84 + (c % 4) * 26)) % span) + span) % span) - 470;
      const cy = 1130 + (c % 5) * 145 + Math.sin(tSec * 1.3 + c) * 18;
      const col = c % 2 === 0 ? "rgba(255, 244, 222, 0.68)" : "rgba(214, 230, 248, 0.58)";
      drawFeatheredCloud(ctx, cx, cy, 170, 2.6, 0.76, col);
    }

    // Left & right rocky alpine summit cliffs anchoring the suspension bridge
    ctx.fillStyle = "#141D2B";
    ctx.beginPath();
    ctx.moveTo(0, 870);
    ctx.lineTo(235, 975);
    ctx.quadraticCurveTo(260, 1340, 195, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 845);
    ctx.lineTo(845, 955);
    ctx.quadraticCurveTo(820, 1340, 890, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Gently swaying cedar & rope bridge spanning (220, 1000) -> (860, 980)
    const sag = 64 + Math.sin(tSec * 1.9) * 10;
    ctx.strokeStyle = "#5C3D24";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(215, 1005);
    ctx.quadraticCurveTo(W * 0.5, 1005 + sag, 865, 985);
    ctx.stroke();

    // Handrail ropes & vertical balusters
    ctx.strokeStyle = "#8C633E";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(215, 915);
    ctx.quadraticCurveTo(W * 0.5, 915 + sag * 0.85, 865, 895);
    ctx.stroke();

    for (let p = 1; p <= 11; p++) {
      const u = p / 12;
      const px = 215 + u * 650;
      const curve = 4 * u * (1 - u);
      const deckY = 1005 * (1 - u) + 985 * u + curve * sag * 0.5;
      const railY = 915 * (1 - u) + 895 * u + curve * sag * 0.42;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, railY);
      ctx.lineTo(px, deckY);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_well_bucket_rope_oasis") {
    // Warm golden desert dawn with stone wellhead, rotating winch drawing pure water & palm fronds
    fillSky(ctx, [
      [0, "#0E1326"],
      [0.36, "#2E3558"],
      [0.68, "#C97D55"],
      [0.85, "#F4C27A"],
      [1, "#3A261A"],
    ]);
    ctx.save();

    // Soft desert dunes on horizon
    ctx.fillStyle = "#8E5838";
    ctx.beginPath();
    ctx.moveTo(0, 1290);
    ctx.quadraticCurveTo(320, 1180, 680, 1270);
    ctx.quadraticCurveTo(900, 1320, W, 1230);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4A2E1E";
    ctx.fillRect(0, 1360, W, H - 1360);

    // Date palm silhouette swaying gently on far right (x = 900)
    const palmSway = Math.sin(tSec * 1.4) * 14;
    ctx.strokeStyle = "#291A14";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(915, 1380);
    ctx.quadraticCurveTo(890, 1040, 920 + palmSway, 740);
    ctx.stroke();

    ctx.fillStyle = "#1E3B2B";
    for (let f = 0; f < 7; f++) {
      const ang = -Math.PI * 0.9 + (f / 6) * Math.PI * 1.15;
      ctx.save();
      ctx.translate(920 + palmSway, 740);
      ctx.rotate(ang + palmSway * 0.008);
      ctx.beginPath();
      ctx.ellipse(95, 0, 105, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Circular masonry stone wellhead (x = 430) & timber winch crossbeam
    const wx = 430;
    const wy = 1360;
    ctx.fillStyle = "#6E523E";
    ctx.fillRect(wx - 175, wy - 150, 18, 220);
    ctx.fillRect(wx + 157, wy - 150, 18, 220);
    // Timber roof beam & winch axle
    ctx.fillStyle = "#4D3423";
    ctx.fillRect(wx - 210, wy - 440, 420, 28);
    ctx.fillRect(wx - 165, wy - 412, 22, 300);
    ctx.fillRect(wx + 143, wy - 412, 22, 300);
    ctx.strokeStyle = "#8B6242";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(wx - 150, wy - 330);
    ctx.lineTo(wx + 150, wy - 330);
    ctx.stroke();

    // Animated rope & rising/descending wooden bucket brimming with turquoise water
    const bucketLift = 0.5 + 0.5 * Math.sin(tSec * 1.35);
    const bucketY = wy - 110 - bucketLift * 145;
    ctx.strokeStyle = "#D8B37C";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx, wy - 330);
    ctx.lineTo(wx, bucketY);
    ctx.stroke();

    ctx.fillStyle = "#7D5233";
    ctx.beginPath();
    ctx.roundRect(wx - 38, bucketY, 76, 74, 8);
    ctx.fill();
    ctx.fillStyle = "#5CE0EA";
    ctx.fillRect(wx - 32, bucketY + 4, 64, 14);

    // Glistening water droplets falling from bucket into well with smooth rim fade
    const dropSpan = Math.max(30, wy - 70 - (bucketY + 76));
    for (let d = 0; d < 6; d++) {
      const du = (((tSec * 1.45 + d / 6) % 1) + 1) % 1;
      const dy = bucketY + 76 + du * dropSpan;
      const da = Math.sin(du * Math.PI) * 0.92;
      ctx.fillStyle = `rgba(168, 246, 252, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(wx - 15 + (d % 3) * 15, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stone well wall foreground cylinder
    ctx.fillStyle = "#A48B73";
    ctx.beginPath();
    ctx.roundRect(wx - 185, wy - 95, 370, 185, 16);
    ctx.fill();
    ctx.strokeStyle = "#5B483A";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx - 185, wy - 35);
    ctx.lineTo(wx + 185, wy - 35);
    ctx.moveTo(wx - 185, wy + 25);
    ctx.lineTo(wx + 185, wy + 25);
    ctx.stroke();

    // Overflowing carved stone water trough beside well (x = 740)
    ctx.fillStyle = "#8C7662";
    ctx.beginPath();
    ctx.roundRect(650, wy + 5, 270, 95, 14);
    ctx.fill();
    ctx.fillStyle = "#32B8C4";
    ctx.fillRect(666, wy + 18, 238, 34);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_kufic_scroll_unrolling_light") {
    // Warm candlelit walnut study lectern with unrolling illuminated parchment scroll & golden motes
    fillSky(ctx, [
      [0, "#09070D"],
      [0.45, "#1E1420"],
      [0.78, "#3B2428"],
      [1, "#120B10"],
    ]);
    ctx.save();

    // Warm sanctuary radial glow centered on the scroll
    const glow = ctx.createRadialGradient(W * 0.5, 1080, 30, W * 0.5, 1080, 520 * pulse);
    glow.addColorStop(0, "rgba(255, 214, 126, 0.52)");
    glow.addColorStop(0.6, "rgba(196, 122, 54, 0.16)");
    glow.addColorStop(1, "rgba(196, 122, 54, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 480, W, 1200);

    // Dark walnut angled lectern table
    ctx.fillStyle = "#281812";
    ctx.beginPath();
    ctx.moveTo(70, 1480);
    ctx.lineTo(W - 70, 1480);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Smoothly unrolling parchment scroll width (C2 quintic + gentle breath, sub-pixel float = 0% 1px stepping!)
    const uScroll = Math.max(0, Math.min(1, progress01));
    const smoothScroll = uScroll * uScroll * uScroll * (uScroll * (uScroll * 6 - 15) + 10);
    const unroll = 0.58 + 0.42 * (0.22 + smoothScroll * 0.70 + 0.08 * (0.5 + 0.5 * Math.sin(tSec * 1.2)));
    const halfSpan = 180 + unroll * 195;
    const topY = 820;
    const botY = 1360;

    // Cream parchment sheet
    const paperG = ctx.createLinearGradient(W * 0.5 - halfSpan, topY, W * 0.5 + halfSpan, botY);
    paperG.addColorStop(0, "#F6E7C8");
    paperG.addColorStop(0.5, "#FFF4DC");
    paperG.addColorStop(1, "#E5CFA3");
    ctx.fillStyle = paperG;
    ctx.fillRect(W * 0.5 - halfSpan, topY, halfSpan * 2, botY - topY);

    // Lapis & gold geometric illumination header bar + stylized Kufic geometric lines
    const innerW = Math.max(80, halfSpan * 2 - 90);
    ctx.fillStyle = "#163E6C";
    ctx.fillRect(W * 0.5 - innerW * 0.5, topY + 44, innerW, 64);
    ctx.strokeStyle = "#D8A23E";
    ctx.lineWidth = 5;
    ctx.strokeRect(W * 0.5 - innerW * 0.5, topY + 44, innerW, 64);

    // Animated golden calligraphic rhythm bars illuminating line-by-line
    for (let line = 0; line < 5; line++) {
      const ly = topY + 158 + line * 68;
      const shimmer = 0.65 + 0.35 * Math.sin(tSec * 2.4 - line * 0.7);
      ctx.fillStyle = `rgba(176, 116, 36, ${shimmer.toFixed(3)})`;
      const segs = 4;
      const segW = (innerW - 48) / segs;
      for (let s = 0; s < segs; s++) {
        const sx = W * 0.5 - innerW * 0.5 + 12 + s * (segW + 10);
        ctx.beginPath();
        ctx.roundRect(sx, ly, segW - (s % 2) * 14, 14, 6);
        ctx.fill();
      }
    }

    // Left & right cylindrical rolled parchment spindles with turned brass finials
    for (const side of [-1, 1]) {
      const rx = W * 0.5 + side * halfSpan;
      ctx.fillStyle = "#8C5828";
      ctx.fillRect(rx - 10, topY - 46, 20, botY - topY + 92);
      ctx.fillStyle = "#E2C391";
      ctx.beginPath();
      ctx.roundRect(rx - 26, topY - 14, 52, botY - topY + 28, 22);
      ctx.fill();
      ctx.fillStyle = "#EAB95C";
      ctx.beginPath();
      ctx.arc(rx, topY - 52, 16, 0, Math.PI * 2);
      ctx.arc(rx, botY + 52, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising luminous wisdom particles lifting off the open scroll (sine vertical fade = zero wrap pop)
    for (let p = 0; p < 24; p++) {
      const px = W * 0.5 + (seeded01(seed + 9, p * 2) - 0.5) * (halfSpan * 1.7) + Math.sin(tSec * 1.8 + p) * 16;
      const u = (((seeded01(seed + 9, p * 2 + 1) - (tSec * (52 + (p % 4) * 18)) / 840) % 1) + 1) % 1;
      const py = 500 + u * 840;
      const a = (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(tSec * 3 + p))) * Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(255, 228, 142, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 3 + (p % 3) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_basalt_sea_stack_moonbeam") {
    // Towering hexagonal basalt sea columns on left & shimmering silver moonbeam tide on right
    fillSky(ctx, [
      [0, "#040814"],
      [0.38, "#0B1B36"],
      [0.62, "#17375E"],
      [0.65, "#0D2440"],
      [1, "#040E1C"],
    ]);
    ctx.save();

    // Stars & glowing full silver-pearl moon on upper-right (y = 620, below top caption band)
    for (let i = 0; i < 40; i++) {
      const sx = seeded01(seed + 11, i * 2) * W;
      const sy = 440 + seeded01(seed + 11, i * 2 + 1) * 740;
      ctx.fillStyle = `rgba(232, 244, 255, ${(0.35 + 0.5 * Math.sin(tSec * 2 + i)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonX = 770;
    const moonY = 650;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 30, moonX, moonY, 270 * pulse);
    moonHalo.addColorStop(0, "rgba(235, 246, 255, 0.85)");
    moonHalo.addColorStop(0.4, "rgba(154, 206, 248, 0.25)");
    moonHalo.addColorStop(1, "rgba(154, 206, 248, 0)");
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 270 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F4FAFF";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 54, 0, Math.PI * 2);
    ctx.fill();

    // Ocean horizon at y = 1230 with shimmering silver moonpath bars on right
    const seaG = ctx.createLinearGradient(0, 1230, 0, H);
    seaG.addColorStop(0, "#123254");
    seaG.addColorStop(1, "#051020");
    ctx.fillStyle = seaG;
    ctx.fillRect(0, 1230, W, H - 1230);

    for (let w = 0; w < 22; w++) {
      const u = w / 22;
      const wy = 1245 + u * 640;
      const span = 55 + u * 210;
      const shift = Math.sin(tSec * 2.7 + w * 0.9) * (14 + u * 28);
      ctx.fillStyle = `rgba(226, 244, 255, ${(0.65 - u * 0.35).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(moonX - span * 0.5 + shift, wy, span, 6 + u * 6, 4);
      ctx.fill();
    }

    // Stepped cluster of hexagonal dark basalt sea columns on left (x = 40..470)
    const cols = [
      { x: 55, w: 68, top: 820, col: "#141E2E" },
      { x: 125, w: 76, top: 690, col: "#1D2B40" },
      { x: 203, w: 82, top: 590, col: "#152234" },
      { x: 287, w: 72, top: 760, col: "#22344D" },
      { x: 361, w: 64, top: 930, col: "#18263A" },
      { x: 427, w: 56, top: 1080, col: "#273B56" },
    ];
    for (const c of cols) {
      ctx.fillStyle = c.col;
      ctx.beginPath();
      ctx.moveTo(c.x, 1460);
      ctx.lineTo(c.x, c.top + 18);
      ctx.lineTo(c.x + c.w * 0.5, c.top);
      ctx.lineTo(c.x + c.w, c.top + 18);
      ctx.lineTo(c.x + c.w, 1460);
      ctx.closePath();
      ctx.fill();
      // Silver moonlit right-edge rim on each basalt column
      ctx.fillStyle = "rgba(195, 226, 255, 0.26)";
      ctx.fillRect(c.x + c.w - 8, c.top + 18, 8, 1442 - c.top);
    }

    // Gentle white surf foam surging at base of basalt stacks
    const surge = Math.sin(tSec * 2.1) * 18;
    drawFeatheredCloud(ctx, 260, 1455 + surge * 0.4, 150, 2.1, 0.35, "rgba(224, 246, 255, 0.55)");
    ctx.restore();
    return;
  }

  if (worldId === "sabr_terraced_olive_stone_lanterns") {
    // Stepped limestone mountain terraces climbing toward Fajr horizon with swaying olive trees & glowing path lanterns
    fillSky(ctx, [
      [0, "#090B1E"],
      [0.36, "#1F2248"],
      [0.68, "#6E4562"],
      [0.88, "#E59D64"],
      [1, "#181C26"],
    ]);
    ctx.save();

    // 5 diagonal dry-stone terraces climbing from bottom-left toward upper-right
    const terraces = [
      { yLeft: 1080, yRight: 960, wallCol: "#4A4E5E", soilCol: "#232E2A" },
      { yLeft: 1240, yRight: 1120, wallCol: "#5B5F70", soilCol: "#283630" },
      { yLeft: 1420, yRight: 1290, wallCol: "#6D7080", soilCol: "#2D3E36" },
      { yLeft: 1610, yRight: 1480, wallCol: "#7F8190", soilCol: "#1E2B26" },
      { yLeft: 1800, yRight: 1680, wallCol: "#565866", soilCol: "#151F1C" },
    ];

    for (let t = 0; t < terraces.length; t++) {
      const tr = terraces[t];
      ctx.fillStyle = tr.soilCol;
      ctx.beginPath();
      ctx.moveTo(0, tr.yLeft);
      ctx.lineTo(W, tr.yRight);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Dry-stone retaining wall band
      ctx.fillStyle = tr.wallCol;
      ctx.beginPath();
      ctx.moveTo(0, tr.yLeft);
      ctx.lineTo(W, tr.yRight);
      ctx.lineTo(W, tr.yRight + 38);
      ctx.lineTo(0, tr.yLeft + 38);
      ctx.closePath();
      ctx.fill();

      // Olive tree & warm stone lantern alternating across terraces
      const u = t % 2 === 0 ? 0.28 + t * 0.08 : 0.72 - t * 0.06;
      const ox = W * u;
      const oy = tr.yLeft * (1 - u) + tr.yRight * u;
      const sway = Math.sin(tSec * 1.5 + t * 1.4) * 12;

      // Gnarled olive trunk & silver-sage foliage canopy
      ctx.strokeStyle = "#36281F";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox - 12, oy - 70, ox + sway * 0.5, oy - 125);
      ctx.stroke();

      ctx.fillStyle = t % 2 === 0 ? "#3E5E4E" : "#4E725E";
      ctx.beginPath();
      ctx.ellipse(ox + sway, oy - 155, 86, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm stone pathway lantern pulsing gently beside terrace steps
      const lx = W * (1 - u * 0.75);
      const ly = tr.yLeft * (1 - lx / W) + tr.yRight * (lx / W);
      const lg = ctx.createRadialGradient(lx, ly - 38, 4, lx, ly - 38, 105 * pulse);
      lg.addColorStop(0, "rgba(255, 224, 136, 0.88)");
      lg.addColorStop(1, "rgba(255, 182, 82, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly - 38, 105 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#3D3B46";
      ctx.fillRect(lx - 14, ly - 58, 28, 58);
      ctx.fillStyle = "#FFE596";
      ctx.fillRect(lx - 8, ly - 48, 16, 20);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_stained_glass_qamar_rosette") {
    // Dark stone sanctuary chamber illuminated by a revolving 12-petal stained-glass geometric rosette
    fillSky(ctx, [
      [0, "#070810"],
      [0.5, "#121524"],
      [1, "#090B14"],
    ]);
    ctx.save();

    const cx = W * 0.5;
    const cy = 870;
    const rad = 265;

    // Colored stained-glass diagonal light shafts sweeping gently onto the dark stone floor
    const beamShift = Math.sin(tSec * 0.85) * 65;
    const beamColors = [
      "rgba(235, 84, 96, 0.24)",
      "rgba(246, 192, 88, 0.28)",
      "rgba(42, 196, 168, 0.25)",
      "rgba(88, 152, 245, 0.24)",
    ];
    for (let b = 0; b < 4; b++) {
      const bxTop = cx - 150 + b * 100;
      const bxBot = 160 + b * 235 + beamShift;
      const bg = ctx.createLinearGradient(bxTop, cy, bxBot, 1740);
      bg.addColorStop(0, beamColors[b]);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(bxTop - 42, cy + 40);
      ctx.lineTo(bxTop + 42, cy + 40);
      ctx.lineTo(bxBot + 125, 1760);
      ctx.lineTo(bxBot - 125, 1760);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing stained-glass rosette backdrop
    const backGlow = ctx.createRadialGradient(cx, cy, 30, cx, cy, (rad + 90) * pulse);
    backGlow.addColorStop(0, "rgba(255, 228, 158, 0.65)");
    backGlow.addColorStop(0.7, "rgba(74, 156, 210, 0.22)");
    backGlow.addColorStop(1, "rgba(74, 156, 210, 0)");
    ctx.fillStyle = backGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, (rad + 90) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 12 stained-glass geometric sectors (ruby, amber, emerald, sapphire)
    const palette = ["#D94854", "#F2B84B", "#1FA68E", "#3B7DD8"];
    const rot = tSec * 0.08;
    for (let i = 0; i < 12; i++) {
      const a0 = rot + (i / 12) * Math.PI * 2;
      const a1 = rot + ((i + 1) / 12) * Math.PI * 2;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rad, a0, a1);
      ctx.closePath();
      ctx.fill();
    }

    // Dark stone tracery star rings over stained glass
    ctx.strokeStyle = "#161926";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    drawNPointStarPath(ctx, cx, cy, 12, rad, rad * 0.44, rot);
    ctx.stroke();

    ctx.fillStyle = "#FFF0B8";
    drawNPointStarPath(ctx, cx, cy, 12, 64, 34, -rot * 1.5);
    ctx.fill();

    // Polished dark stone floor reflecting colored rosette pools
    ctx.fillStyle = "#0D101B";
    ctx.fillRect(0, 1520, W, H - 1520);
    for (let b = 0; b < 4; b++) {
      drawFeatheredCloud(ctx, 210 + b * 220 + beamShift, 1650, 110, 1.8, 0.42, beamColors[b]);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_snow_melt_crocus_brook_spring") {
    // Thawing alpine snowbanks feeding a sparkling pebble brook with blooming spring saffron & violet crocuses
    fillSky(ctx, [
      [0, "#0A1528"],
      [0.34, "#1E3F66"],
      [0.62, "#6FA8C9"],
      [0.78, "#FCE2A6"],
      [1, "#1D3830"],
    ]);
    ctx.save();

    // Distant snow-capped peaks warming in morning light
    ctx.fillStyle = "#3A5F82";
    ctx.beginPath();
    ctx.moveTo(0, 980);
    ctx.lineTo(290, 720);
    ctx.lineTo(560, 940);
    ctx.lineTo(840, 680);
    ctx.lineTo(W, 910);
    ctx.lineTo(W, 1080);
    ctx.lineTo(0, 1080);
    ctx.closePath();
    ctx.fill();

    // Emerald spring meadow & diagonal sparkling snow-melt brook
    ctx.fillStyle = "#224D3B";
    ctx.fillRect(0, 1040, W, H - 1040);

    const brookG = ctx.createLinearGradient(260, 1040, 720, H);
    brookG.addColorStop(0, "#7AE0EE");
    brookG.addColorStop(0.5, "#32A8C2");
    brookG.addColorStop(1, "#155D74");
    ctx.fillStyle = brookG;
    ctx.beginPath();
    ctx.moveTo(420, 1040);
    ctx.lineTo(560, 1040);
    ctx.bezierCurveTo(720, 1280, 340, 1540, 760, H);
    ctx.lineTo(340, H);
    ctx.bezierCurveTo(90, 1540, 490, 1280, 420, 1040);
    ctx.closePath();
    ctx.fill();

    // Animated sparkling water glints flowing downstream
    for (let g = 0; g < 18; g++) {
      const u = ((tSec * 0.28 + g / 18) % 1);
      const wy = 1060 + u * 830;
      const wx = 470 + Math.sin(u * Math.PI * 2) * 105 + ((g % 3) - 1) * 34;
      ctx.fillStyle = "rgba(235, 254, 255, 0.78)";
      ctx.beginPath();
      ctx.ellipse(wx, wy, 18 + u * 20, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Retreating soft white snow cushions on left & right banks
    ctx.fillStyle = "#E6F2FA";
    ctx.beginPath();
    ctx.moveTo(0, 1040);
    ctx.quadraticCurveTo(290, 1100, 210, 1340);
    ctx.quadraticCurveTo(130, 1560, 0, 1660);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 1040);
    ctx.quadraticCurveTo(760, 1140, 830, 1410);
    ctx.quadraticCurveTo(920, 1620, W, 1740);
    ctx.closePath();
    ctx.fill();

    // Swaying spring saffron-gold & amethyst crocus blossoms emerging through snow edge
    const blooms = [
      { x: 180, y: 1460, col: "#9B6BF2" },
      { x: 255, y: 1580, col: "#F6BE4F" },
      { x: 150, y: 1710, col: "#B184FA" },
      { x: 820, y: 1490, col: "#F6BE4F" },
      { x: 760, y: 1640, col: "#9B6BF2" },
      { x: 890, y: 1760, col: "#FFD166" },
    ];
    for (let b = 0; b < blooms.length; b++) {
      const bl = blooms[b];
      const sway = Math.sin(tSec * 2.1 + b * 1.3) * 8;
      ctx.strokeStyle = "#489B62";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y + 48);
      ctx.quadraticCurveTo(bl.x + sway * 0.5, bl.y + 20, bl.x + sway, bl.y);
      ctx.stroke();

      ctx.fillStyle = bl.col;
      for (let p = -1; p <= 1; p++) {
        ctx.beginPath();
        ctx.ellipse(bl.x + sway + p * 8, bl.y - 10, 9, 20, p * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_caravanserai_courtyard_hearth") {
    // Starry stone caravanserai courtyard arcade with glowing copper brazier & rising warm embers
    fillSky(ctx, [
      [0, "#050713"],
      [0.42, "#111A36"],
      [0.72, "#2B2640"],
      [1, "#120E16"],
    ]);
    ctx.save();

    // Crisp desert stars
    for (let s = 0; s < 42; s++) {
      const sx = seeded01(seed + 15, s * 2) * W;
      const sy = 440 + seeded01(seed + 15, s * 2 + 1) * 420;
      ctx.fillStyle = `rgba(255, 244, 214, ${(0.4 + 0.5 * Math.sin(tSec * 2.3 + s)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two-tier stone caravanserai courtyard facade
    ctx.fillStyle = "#221E2C";
    ctx.fillRect(0, 820, W, 560);
    ctx.fillStyle = "#2E283A";
    ctx.fillRect(0, 804, W, 24);
    ctx.fillRect(0, 1080, W, 18);

    for (let i = 0; i < 4; i++) {
      const ax = 135 + i * 270;
      // Upper gallery dark arches
      ctx.fillStyle = "#13111C";
      drawPointedArchPath(ctx, ax, 1080, 68, 190);
      ctx.fill();
      // Lower warm lantern-lit arches
      const roomG = ctx.createLinearGradient(ax, 1140, ax, 1380);
      roomG.addColorStop(0, "#6E3E26");
      roomG.addColorStop(1, "#ECA04C");
      ctx.fillStyle = roomG;
      drawPointedArchPath(ctx, ax, 1380, 78, 225);
      ctx.fill();
    }

    // Stone flagstone courtyard floor
    ctx.fillStyle = "#18141E";
    ctx.fillRect(0, 1380, W, H - 1380);

    // Hammered copper brazier on tripod legs at (540, 1560) with pulsing ember glow
    const bx = W * 0.5;
    const by = 1560;
    const hearthGlow = ctx.createRadialGradient(bx, by - 40, 18, bx, by - 40, 390 * pulse);
    hearthGlow.addColorStop(0, "rgba(255, 196, 96, 0.72)");
    hearthGlow.addColorStop(0.5, "rgba(224, 92, 42, 0.25)");
    hearthGlow.addColorStop(1, "rgba(224, 92, 42, 0)");
    ctx.fillStyle = hearthGlow;
    ctx.fillRect(0, 1100, W, 820);

    // Glowing coal mound
    ctx.fillStyle = "#FF8C3B";
    ctx.beginPath();
    ctx.ellipse(bx, by - 26, 135, 36, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFE082";
    ctx.beginPath();
    ctx.ellipse(bx, by - 22, 88, 20, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Copper bowl & legs
    ctx.fillStyle = "#8C4A2E";
    ctx.beginPath();
    ctx.moveTo(bx - 165, by - 24);
    ctx.quadraticCurveTo(bx, by + 95, bx + 165, by - 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2A1C1A";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(bx - 105, by + 35);
    ctx.lineTo(bx - 140, by + 135);
    ctx.moveTo(bx + 105, by + 35);
    ctx.lineTo(bx + 140, by + 135);
    ctx.stroke();

    // Rising golden ember sparks drifting gently upward & fading (smooth C1 attack+decay)
    for (let e = 0; e < 26; e++) {
      const life = (((tSec * (0.45 + (e % 4) * 0.12) + e / 26) % 1) + 1) % 1;
      const ex = bx + (seeded01(seed + 16, e) - 0.5) * 230 + Math.sin(tSec * 2.5 + e) * 32;
      const ey = by - 40 - life * 720;
      const sparkEnv = Math.sin(Math.min(1, life / 0.14) * Math.PI * 0.5) * (1 - life);
      const alpha = sparkEnv * 0.85;
      ctx.fillStyle = `rgba(255, ${Math.round(160 + (1 - life) * 80)}, 78, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2 + (1 - life) * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sunken_garden_stepwell_arches_moon") {
    // Symmetrical geometric sandstone stepwell descending toward a glowing emerald water mirror
    fillSky(ctx, [
      [0, "#09101C"],
      [0.35, "#1E2D44"],
      [0.65, "#4E3A2A"],
      [1, "#2A1D14"],
    ]);
    ctx.save();

    // Full-bleed sandstone masonry enclosure from y = 640..H so outer stepwell walls have zero dark gaps
    ctx.fillStyle = "#6E4F35";
    ctx.fillRect(0, 640, W, H - 640);

    // Tiered sandstone stepwell galleries with criss-crossing zig-zag flights of steps & moving sun shadow
    const sunShift = Math.sin(tSec * 0.8) * 36;
    for (let tier = 0; tier < 4; tier++) {
      const inset = tier * 64;
      const topY = 640 + tier * 205;
      const wTier = W - inset * 2;

      // Side terrace ledges flanking the recessed flight
      ctx.fillStyle = tier % 2 === 0 ? "#856142" : "#745236";
      ctx.fillRect(0, topY, W, 210);

      ctx.fillStyle = tier % 2 === 0 ? "#B88E63" : "#9A724B";
      ctx.fillRect(inset, topY, wTier, 210);

      // Symmetrical diagonal step triangles casting crisp geometric shadows
      const flights = 4;
      const fw = wTier / flights;
      for (let f = 0; f < flights; f++) {
        const fx = inset + f * fw;
        ctx.fillStyle = "#5B3E28";
        ctx.beginPath();
        ctx.moveTo(fx, topY + 24);
        ctx.lineTo(fx + fw * 0.5 + sunShift * 0.25, topY + 190);
        ctx.lineTo(fx, topY + 190);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#D8B286";
        ctx.beginPath();
        ctx.moveTo(fx + fw, topY + 24);
        ctx.lineTo(fx + fw * 0.5 + sunShift * 0.25, topY + 190);
        ctx.lineTo(fx + fw, topY + 190);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Sunken emerald sanctuary water basin at center-bottom
    const poolX = 192;
    const poolY = 1460;
    const poolW = W - 384;
    const poolH = 360;
    const pg = ctx.createLinearGradient(0, poolY, 0, poolY + poolH);
    pg.addColorStop(0, "#1FA89C");
    pg.addColorStop(1, "#093B3E");
    ctx.fillStyle = pg;
    ctx.fillRect(poolX, poolY, poolW, poolH);
    ctx.strokeStyle = "#E6C796";
    ctx.lineWidth = 10;
    ctx.strokeRect(poolX, poolY, poolW, poolH);

    // Expanding concentric turquoise light ripples inside the stepwell basin (smooth C1 attack+decay)
    for (let r = 0; r < 5; r++) {
      const rp = (((tSec * 0.55 + r * 0.2) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(212, 255, 246, ${(ripEnv * 0.62).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, poolY + poolH * 0.5, 42 + rp * 260, 20 + rp * 125, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_windswept_dune_ridge_sunrise_ray") {
    // Bold razor-sharp S-curve sand dune ridge dividing cool night shadow & golden sunrise with windblown sand
    fillSky(ctx, [
      [0, "#0A0C1E"],
      [0.34, "#2B1E3D"],
      [0.62, "#A84942"],
      [0.8, "#F8B85E"],
      [1, "#3A2018"],
    ]);
    ctx.save();

    // Rising golden sun halo peeking behind the upper-right dune crest
    const sunG = ctx.createRadialGradient(780, 880, 20, 780, 880, 420 * pulse);
    sunG.addColorStop(0, "rgba(255, 242, 178, 0.92)");
    sunG.addColorStop(0.45, "rgba(248, 162, 74, 0.36)");
    sunG.addColorStop(1, "rgba(248, 162, 74, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 460, W, 900);

    // Left shadowed slope of the monumental dune
    ctx.fillStyle = "#3E262A";
    ctx.beginPath();
    ctx.moveTo(0, 1220);
    ctx.quadraticCurveTo(420, 1080, 760, 870);
    ctx.bezierCurveTo(560, 1180, 660, 1520, 390, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Right sunlit golden slope of the monumental dune
    const litG = ctx.createLinearGradient(420, 870, W, H);
    litG.addColorStop(0, "#FFD47E");
    litG.addColorStop(0.55, "#E09248");
    litG.addColorStop(1, "#8E4B26");
    ctx.fillStyle = litG;
    ctx.beginPath();
    ctx.moveTo(760, 870);
    ctx.quadraticCurveTo(930, 940, W, 1030);
    ctx.lineTo(W, H);
    ctx.lineTo(390, H);
    ctx.bezierCurveTo(660, 1520, 560, 1180, 760, 870);
    ctx.closePath();
    ctx.fill();

    // Fine luminous windblown sand ribbons streaming off the S-ridge crest with smooth sine fade
    for (let w = 0; w < 14; w++) {
      const u = w / 14;
      const rx = 740 - u * 270;
      const ry = 890 + u * 860;
      const driftU = (((tSec * (0.62 + (w % 4) * 0.13) + w * 0.15) % 1) + 1) % 1;
      const drift = driftU * 260;
      const alpha = Math.sin(driftU * Math.PI) * 0.48;
      ctx.strokeStyle = `rgba(255, 232, 172, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + drift * 0.5, ry - 18, rx + drift, ry - 6);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_library_astrolabe_celestial_globe") {
    // Scholar's arched stone window casting dusty sunbeams onto a rotating brass celestial globe & manuscripts
    fillSky(ctx, [
      [0, "#0A0D16"],
      [0.5, "#171C2A"],
      [1, "#0E1018"],
    ]);
    ctx.save();

    // Left pointed arched stone window overlooking warm morning sky
    const winG = ctx.createLinearGradient(250, 560, 250, 1340);
    winG.addColorStop(0, "#24486E");
    winG.addColorStop(0.65, "#7CA8C4");
    winG.addColorStop(1, "#F6D092");
    ctx.fillStyle = winG;
    drawPointedArchPath(ctx, 270, 1340, 165, 720);
    ctx.fill();
    ctx.strokeStyle = "#343B4E";
    ctx.lineWidth = 16;
    ctx.stroke();

    // Diagonal volumetric sunbeam pouring from left window onto right oak desk
    const rayG = ctx.createLinearGradient(220, 740, 860, 1520);
    rayG.addColorStop(0, "rgba(255, 228, 158, 0.34)");
    rayG.addColorStop(1, "rgba(255, 228, 158, 0)");
    ctx.fillStyle = rayG;
    ctx.beginPath();
    ctx.moveTo(120, 720);
    ctx.lineTo(420, 680);
    ctx.lineTo(1020, 1520);
    ctx.lineTo(420, 1520);
    ctx.closePath();
    ctx.fill();

    // Carved oak scholar desk
    ctx.fillStyle = "#382318";
    ctx.fillRect(0, 1410, W, H - 1410);
    ctx.fillStyle = "#563726";
    ctx.fillRect(0, 1410, W, 24);

    // Stacked leather-bound Islamic manuscripts on left of desk
    const books = [
      { x: 130, y: 1358, w: 250, h: 52, col: "#5E2328" },
      { x: 150, y: 1310, w: 225, h: 48, col: "#1C463A" },
      { x: 165, y: 1266, w: 200, h: 44, col: "#24385B" },
    ];
    for (const bk of books) {
      ctx.fillStyle = bk.col;
      ctx.beginPath();
      ctx.roundRect(bk.x, bk.y, bk.w, bk.h, 8);
      ctx.fill();
      ctx.fillStyle = "#F3E4C6";
      ctx.fillRect(bk.x + bk.w - 18, bk.y + 7, 12, bk.h - 14);
      ctx.fillStyle = "#E6B85C";
      ctx.fillRect(bk.x + 24, bk.y + 10, 10, bk.h - 20);
    }

    // Rotating 3D-projected brass celestial armillary globe on stand (x = 700, y = 1150)
    const gx = 700;
    const gy = 1140;
    const gr = 175;
    ctx.fillStyle = "#B8883B";
    ctx.fillRect(gx - 12, gy + gr, 24, 96);
    ctx.beginPath();
    ctx.ellipse(gx, 1412, 110, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer meridian ring
    ctx.strokeStyle = "#F2CA78";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();

    // Revolving longitude ellipses (C-infinity smooth foreshortening, zero 8px clip kink)
    ctx.lineWidth = 5;
    for (let m = 0; m < 4; m++) {
      const phase = tSec * 0.85 + (m * Math.PI) / 4;
      const cosP = Math.cos(phase);
      const rx = 8 + (gr - 22) * (cosP * cosP);
      ctx.strokeStyle = "rgba(248, 212, 132, 0.78)";
      ctx.beginPath();
      ctx.ellipse(gx, gy, rx, gr - 14, 0.28, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Tilted ecliptic band
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(0.28);
    ctx.strokeStyle = "#FFE6A3";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, gr - 8, 44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_rain_courtyard_copper_spout_chain") {
    // Serene rain-washed courtyard eave with hammered copper rain-chain cups guiding water into a basalt basin
    fillSky(ctx, [
      [0, "#0A131E"],
      [0.45, "#1A2E42"],
      [0.8, "#29445A"],
      [1, "#111A24"],
    ]);
    ctx.save();

    // Background silver rain streaks (padded off-screen span + positive modulo = zero edge pop)
    ctx.strokeStyle = "rgba(186, 222, 248, 0.28)";
    ctx.lineWidth = 2.5;
    const rainSpan14 = H + 160;
    for (let r = 0; r < 40; r++) {
      const rx = seeded01(seed + 19, r * 2) * W;
      const ry = ((((seeded01(seed + 19, r * 2 + 1) * rainSpan14 + tSec * (580 + (r % 4) * 90)) % rainSpan14) + rainSpan14) % rainSpan14) - 80;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 56);
      ctx.stroke();
    }

    // Timber veranda roof eave near top (y = 510)
    ctx.fillStyle = "#2A1E1A";
    ctx.fillRect(0, 480, 740, 54);
    ctx.fillStyle = "#4A3328";
    ctx.fillRect(0, 534, 720, 18);

    // Vertical chain of 7 hammered copper cups swaying gently at x = 410
    const chainX = 410;
    for (let c = 0; c < 7; c++) {
      const sway = Math.sin(tSec * 1.7 + c * 0.45) * (6 + c * 1.4);
      const cy = 590 + c * 122;

      // Connecting silver water thread & brass link
      ctx.strokeStyle = "rgba(210, 244, 255, 0.78)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(chainX + sway * 0.7, cy - 58);
      ctx.lineTo(chainX + sway, cy + 64);
      ctx.stroke();

      // Hammered warm copper cup
      const cupG = ctx.createLinearGradient(chainX + sway - 36, cy, chainX + sway + 36, cy);
      cupG.addColorStop(0, "#7C3F26");
      cupG.addColorStop(0.45, "#E08A5A");
      cupG.addColorStop(1, "#66311C");
      ctx.fillStyle = cupG;
      ctx.beginPath();
      ctx.moveTo(chainX + sway - 38, cy);
      ctx.lineTo(chainX + sway + 38, cy);
      ctx.lineTo(chainX + sway + 20, cy + 56);
      ctx.lineTo(chainX + sway - 20, cy + 56);
      ctx.closePath();
      ctx.fill();

      // Glistening droplet falling beneath each cup (sine fade = zero teleport pop)
      const dropU = (((tSec * 2.4 + c * 0.31) % 1) + 1) % 1;
      ctx.fillStyle = `rgba(228, 250, 255, ${Math.sin(dropU * Math.PI).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(chainX + sway, cy + 58 + dropU * 58, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wet courtyard slate ground & brimming dark basalt water basin
    ctx.fillStyle = "#121C26";
    ctx.fillRect(0, 1490, W, H - 1490);

    ctx.fillStyle = "#25313E";
    ctx.beginPath();
    ctx.roundRect(chainX - 240, 1450, 480, 195, [28, 28, 70, 70]);
    ctx.fill();
    ctx.fillStyle = "#19526B";
    ctx.beginPath();
    ctx.ellipse(chainX, 1465, 215, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let rp = 0; rp < 4; rp++) {
      const u = (((tSec * 0.85 + rp * 0.25) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * (1 - u);
      ctx.strokeStyle = `rgba(218, 248, 255, ${(ripEnv * 0.72).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(chainX, 1465, 24 + u * 175, 6 + u * 32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_limestone_grotto_skylight_beam") {
    // Subterranean sculpted limestone cavern with circular ceiling oculus pouring a golden beam onto turquoise water
    fillSky(ctx, [
      [0, "#050A12"],
      [0.45, "#0E2232"],
      [0.75, "#154A58"],
      [1, "#061C24"],
    ]);
    ctx.save();

    const ox = 520;
    const oy = 590;

    // Subterranean glowing turquoise pool (y = 1410..1920) drawn behind foreground cave frame
    const poolG = ctx.createLinearGradient(0, 1410, 0, H);
    poolG.addColorStop(0, "#1DC2C8");
    poolG.addColorStop(0.5, "#0D6A78");
    poolG.addColorStop(1, "#05202A");
    ctx.fillStyle = poolG;
    ctx.fillRect(0, 1410, W, H - 1410);

    // Volumetric sunbeam cone pouring from ceiling oculus straight into the turquoise pool
    const sway = Math.sin(tSec * 0.75) * 38;
    const coneG = ctx.createLinearGradient(ox, oy - 60, ox + sway, 1620);
    coneG.addColorStop(0, "rgba(255, 246, 204, 0.74)");
    coneG.addColorStop(0.55, "rgba(116, 240, 232, 0.30)");
    coneG.addColorStop(1, "rgba(116, 240, 232, 0)");
    ctx.fillStyle = coneG;
    ctx.beginPath();
    ctx.moveTo(ox - 115, oy);
    ctx.lineTo(ox + 115, oy);
    ctx.lineTo(ox + 340 + sway, 1620);
    ctx.lineTo(ox - 340 + sway, 1620);
    ctx.closePath();
    ctx.fill();

    // Expanding caustic light rings where the sunbeam touches the water surface (smooth C1 attack+decay)
    for (let c = 0; c < 6; c++) {
      const rp = (((tSec * 0.52 + c / 6) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(216, 255, 252, ${(ripEnv * 0.64).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(ox + sway * 0.65, 1495 + rp * 135, 58 + rp * 235, 15 + rp * 50, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Smooth cathedral cavern arch + skylight oculus ring using evenodd cutout (zero shoulder notches!)
    ctx.fillStyle = "#080E16";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    // Inner smooth cavern vault opening
    ctx.moveTo(150, H);
    ctx.bezierCurveTo(130, 1120, 310, 520, ox, 520);
    ctx.bezierCurveTo(730, 520, 930, 1120, 910, H);
    ctx.closePath();
    ctx.fill("evenodd");

    // Glowing sky oculus disc at vault apex
    const skyGlow = ctx.createRadialGradient(ox, oy + 10, 16, ox, oy + 10, 130 * pulse);
    skyGlow.addColorStop(0, "rgba(255, 250, 224, 0.96)");
    skyGlow.addColorStop(0.6, "rgba(156, 240, 248, 0.45)");
    skyGlow.addColorStop(1, "rgba(156, 240, 248, 0)");
    ctx.fillStyle = skyGlow;
    ctx.beginPath();
    ctx.ellipse(ox, oy + 10, 125 * pulse, 68 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_fig_tree_stone_wall_asr_breeze") {
    // Golden Asr late-afternoon sun over a honey-limestone garden wall, arched wooden door & swaying fig boughs
    fillSky(ctx, [
      [0, "#0F1A30"],
      [0.36, "#2E5274"],
      [0.72, "#EBB86B"],
      [1, "#3A2C20"],
    ]);
    ctx.save();

    // Warm honey-limestone garden wall & recessed arched timber gate on right (x = 725)
    ctx.fillStyle = "#C9A679";
    ctx.fillRect(0, 960, W, 520);
    ctx.fillStyle = "#E4C59A";
    ctx.fillRect(0, 938, W, 26);

    // Subtle ashlar stone block joints
    ctx.strokeStyle = "rgba(110, 82, 52, 0.35)";
    ctx.lineWidth = 3;
    for (let y = 1040; y < 1480; y += 88) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Arched cedar garden door
    ctx.fillStyle = "#5C3A24";
    drawPointedArchPath(ctx, 725, 1480, 130, 390);
    ctx.fill();
    ctx.strokeStyle = "#8C6848";
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = "#F0C86E";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(685, 1290, 16, 0, Math.PI * 2);
    ctx.stroke();

    // Cobblestone garden lane & dappled swaying leaf shadows
    ctx.fillStyle = "#4A3B2E";
    ctx.fillRect(0, 1480, W, H - 1480);

    const sway = Math.sin(tSec * 1.65) * 20;
    for (let s = 0; s < 7; s++) {
      drawFeatheredCloud(
        ctx,
        145 + s * 96 + sway * 1.2,
        1560 + (s % 3) * 75,
        85,
        1.7,
        0.55,
        "rgba(24, 18, 14, 0.42)",
      );
    }

    // Lush swaying fig branches & multi-lobed botanical fig leaf clusters overhanging from upper-left
    ctx.strokeStyle = "#3E281B";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-20, 610);
    ctx.quadraticCurveTo(270, 650 + sway * 0.4, 575 + sway, 785 + sway * 0.55);
    ctx.stroke();

    const drawFigLeafCluster = (cx: number, cy: number, scale: number, rot: number, baseCol: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.fillStyle = baseCol;
      for (const ang of [-0.55, 0, 0.55]) {
        ctx.save();
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(38, 0, 48, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(236, 245, 190, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(64, 0);
      ctx.stroke();
      ctx.restore();
    };

    const clusters = [
      { x: 95, y: 650, s: 1.15, r: 0.35, col: "#1F5230" },
      { x: 220, y: 625, s: 1.2, r: 0.15, col: "#2D6E42" },
      { x: 345, y: 705, s: 1.1, r: 0.48, col: "#3B8650" },
      { x: 465, y: 695, s: 1.05, r: 0.22, col: "#266039" },
      { x: 560, y: 780, s: 0.98, r: 0.52, col: "#44965A" },
      { x: 185, y: 745, s: 1.08, r: 0.72, col: "#225834" },
    ];
    for (let l = 0; l < clusters.length; l++) {
      const cl = clusters[l];
      drawFigLeafCluster(
        cl.x + sway * (0.45 + l * 0.11),
        cl.y + Math.cos(tSec * 1.9 + l) * 9,
        cl.s,
        cl.r + sway * 0.004,
        cl.col,
      );
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_minaret_balcony_horizon_clouds") {
    // High carved sandstone minaret gallery foreground overlooking a vast glowing ocean of dawn clouds
    fillSky(ctx, [
      [0, "#070B1A"],
      [0.32, "#1A2548"],
      [0.58, "#7D485E"],
      [0.74, "#F5B161"],
      [1, "#2A2438"],
    ]);
    ctx.save();

    // Rising golden sun glow at horizon center-right (x = 700, y = 1140)
    const sun = ctx.createRadialGradient(700, 1140, 24, 700, 1140, 440 * pulse);
    sun.addColorStop(0, "rgba(255, 244, 184, 0.92)");
    sun.addColorStop(0.5, "rgba(246, 158, 78, 0.36)");
    sun.addColorStop(1, "rgba(246, 158, 78, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 520, W, 1100);

    // Rolling layered dawn cloud ocean below balcony level (span > W + 2*390px = zero edge pop)
    for (let c = 0; c < 12; c++) {
      const speed = 64 + (c % 4) * 24;
      const span = W + 840;
      const cx = ((((c * 220 + tSec * speed) % span) + span) % span) - 420;
      const cy = 1140 + (c % 4) * 155;
      const col = c % 2 === 0 ? "rgba(255, 224, 174, 0.56)" : "rgba(182, 148, 178, 0.46)";
      drawFeatheredCloud(ctx, cx, cy, 150, 2.6, 0.68, col);
    }

    // Left foreground carved minaret shaft & geometric stone balcony balustrade
    ctx.fillStyle = "#231D2B";
    ctx.fillRect(0, 480, 220, H - 480);
    // Stone balcony parapet extending to x = 470 at y = 1280
    ctx.fillStyle = "#352C3E";
    ctx.fillRect(0, 1280, 470, H - 1280);
    ctx.fillStyle = "#D4AF7A";
    ctx.fillRect(0, 1266, 486, 24);

    // Pierced geometric star lattice panels in balustrade
    for (let p = 0; p < 3; p++) {
      const px = 95 + p * 135;
      ctx.fillStyle = "#F6BA6F";
      drawNPointStarPath(ctx, px, 1390, 8, 42, 22, 0);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_split_boulder_emerald_sapling") {
    // Monumental dark granite boulder split down the center, with an emerald sapling & golden light emerging
    fillSky(ctx, [
      [0, "#070D18"],
      [0.42, "#15263B"],
      [0.76, "#2C4C5E"],
      [1, "#0D171E"],
    ]);
    ctx.save();

    const cx = W * 0.5;
    // Warm golden light shaft beaming up out of the rock cleft
    const cleftGlow = ctx.createRadialGradient(cx, 1260, 20, cx, 1180, 450 * pulse);
    cleftGlow.addColorStop(0, "rgba(255, 236, 154, 0.85)");
    cleftGlow.addColorStop(0.5, "rgba(92, 224, 158, 0.28)");
    cleftGlow.addColorStop(1, "rgba(92, 224, 158, 0)");
    ctx.fillStyle = cleftGlow;
    ctx.fillRect(0, 560, W, 1100);

    // Ground plateau
    ctx.fillStyle = "#101A22";
    ctx.fillRect(0, 1540, W, H - 1540);

    // Left fractured granite half-boulder
    ctx.fillStyle = "#1F2A36";
    ctx.beginPath();
    ctx.moveTo(95, 1550);
    ctx.lineTo(155, 1160);
    ctx.lineTo(355, 980);
    ctx.lineTo(485, 1030);
    ctx.lineTo(455, 1260);
    ctx.lineTo(492, 1550);
    ctx.closePath();
    ctx.fill();

    // Right fractured granite half-boulder
    ctx.fillStyle = "#283646";
    ctx.beginPath();
    ctx.moveTo(985, 1550);
    ctx.lineTo(920, 1140);
    ctx.lineTo(720, 965);
    ctx.lineTo(595, 1035);
    ctx.lineTo(625, 1270);
    ctx.lineTo(588, 1550);
    ctx.closePath();
    ctx.fill();

    // Golden rim illumination along the inner split faces
    ctx.strokeStyle = "#FFE08C";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(485, 1030);
    ctx.lineTo(455, 1260);
    ctx.lineTo(492, 1550);
    ctx.moveTo(595, 1035);
    ctx.lineTo(625, 1270);
    ctx.lineTo(588, 1550);
    ctx.stroke();

    // Vibrant swaying emerald sapling growing smoothly out of the cleft (C2 quintic = 0% flat-top kink!)
    const uGrow = Math.max(0, Math.min(1, progress01));
    const grow = 0.82 + 0.18 * (uGrow * uGrow * uGrow * (uGrow * (uGrow * 6 - 15) + 10));
    const sway = Math.sin(tSec * 2.0) * 14;
    const topY = 1520 - 590 * grow;

    ctx.strokeStyle = "#3E8E56";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, 1545);
    ctx.quadraticCurveTo(cx - 10, 1240, cx + sway, topY);
    ctx.stroke();

    const leafPairs = [0.25, 0.5, 0.75, 1.0];
    for (let i = 0; i < leafPairs.length; i++) {
      const u = leafPairs[i];
      const ly = 1400 - u * (1400 - topY);
      const lx = cx + sway * u;
      for (const side of [-1, 1]) {
        if (i === leafPairs.length - 1 && side === -1) continue;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(side * (0.62 + Math.sin(tSec * 2.4 + i) * 0.08));
        ctx.fillStyle = i % 2 === 0 ? "#4CE08A" : "#29B868";
        ctx.beginPath();
        ctx.ellipse(side * 34, 0, 38, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Rising emerald-gold life motes (sine vertical fade = zero wrap pop)
    for (let m = 0; m < 20; m++) {
      const mx = cx + (seeded01(seed + 23, m) - 0.5) * 280 + Math.sin(tSec * 1.9 + m) * 20;
      const u = (((seeded01(seed + 24, m) - (tSec * (48 + (m % 4) * 16)) / 900) % 1) + 1) % 1;
      const my = 600 + u * 900;
      ctx.fillStyle = `rgba(182, 255, 204, ${(0.68 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mosaic_fountain_eight_rivers") {
    // Elevated Chahar-Bagh marble courtyard with four orthogonal water channels & bubbling alabaster fountain
    fillSky(ctx, [
      [0, "#06111C"],
      [0.36, "#102E42"],
      [0.54, "#1E5868"],
      [0.56, "#E2C9A6"],
      [1, "#C4A882"],
    ]);
    ctx.save();

    // Background cypress silhouettes standing along upper garden wall (y = 580..1040)
    ctx.fillStyle = "#18332E";
    ctx.fillRect(0, 960, W, 85);
    for (let i = 0; i < 6; i++) {
      const tx = 100 + i * 176;
      const sway = Math.sin(tSec * 1.3 + i) * 7;
      ctx.fillStyle = i % 2 === 0 ? "#133B32" : "#1C4F42";
      ctx.beginPath();
      ctx.moveTo(tx - 38, 1020);
      ctx.quadraticCurveTo(tx - 30, 740, tx + sway, 600 + (i % 2) * 45);
      ctx.quadraticCurveTo(tx + 30, 740, tx + 38, 1020);
      ctx.closePath();
      ctx.fill();
    }

    // Cream travertine Chahar-Bagh courtyard floor (y = 1030..1920)
    const floorG = ctx.createLinearGradient(0, 1030, 0, H);
    floorG.addColorStop(0, "#DFC8A7");
    floorG.addColorStop(1, "#B89972");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, 1030, W, H - 1030);

    const cx = W * 0.5;
    const cy = 1430;

    // Four orthogonal turquoise water rills radiating N, S, E, W
    ctx.fillStyle = "#1D96A8";
    ctx.fillRect(cx - 46, 1030, 92, H - 1030);
    ctx.fillRect(0, cy - 42, W, 84);
    ctx.strokeStyle = "#8C6D46";
    ctx.lineWidth = 8;
    ctx.strokeRect(cx - 46, 1030, 92, H - 1030);
    ctx.strokeRect(0, cy - 42, W, 84);

    // Animated white water flow chevrons streaming outward smoothly along all 4 channels (0% pop!)
    ctx.lineWidth = 4;
    for (let k = 0; k < 6; k++) {
      const cu = (((tSec * 0.31 + k / 6) % 1) + 1) % 1;
      const dist = 140 + cu * 390;
      const ca = Math.sin(cu * Math.PI) * 0.72;
      ctx.strokeStyle = `rgba(226, 252, 255, ${ca.toFixed(3)})`;
      // East & West
      ctx.beginPath();
      ctx.moveTo(cx + dist, cy - 18);
      ctx.lineTo(cx + dist + 16, cy);
      ctx.lineTo(cx + dist, cy + 18);
      ctx.moveTo(cx - dist, cy - 18);
      ctx.lineTo(cx - dist - 16, cy);
      ctx.lineTo(cx - dist, cy + 18);
      ctx.stroke();
      // South
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + dist);
      ctx.lineTo(cx, cy + dist + 16);
      ctx.lineTo(cx + 18, cy + dist);
      ctx.stroke();
      // North (smoothly fades out as chevron approaches y=1040 wall!)
      const northFade = Math.max(0, Math.min(1, (cy - dist - 1040) / 55));
      if (northFade > 0.02) {
        ctx.strokeStyle = `rgba(226, 252, 255, ${(ca * northFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(cx - 18, cy - dist);
        ctx.lineTo(cx, cy - dist - 16);
        ctx.lineTo(cx + 18, cy - dist);
        ctx.stroke();
      }
    }

    // Central octagonal star basin & bubbling white alabaster fountain bowl
    ctx.fillStyle = "#14798A";
    drawNPointStarPath(ctx, cx, cy, 8, 175, 132, 0);
    ctx.fill();
    ctx.strokeStyle = "#E8C580";
    ctx.lineWidth = 10;
    ctx.stroke();

    const plumeR = (68 + Math.sin(tSec * 5.2) * 12) * pulse;
    ctx.fillStyle = "#F7F2E8";
    ctx.beginPath();
    ctx.arc(cx, cy, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#BDF8FF";
    ctx.beginPath();
    ctx.arc(cx, cy, plumeR * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_midnight_fjord_starlight_mirror") {
    // Glass-still indigo mountain fjord framed by sheer snow-dusted cliffs reflecting a diagonal starband
    fillSky(ctx, [
      [0, "#030611"],
      [0.36, "#0A1734"],
      [0.58, "#163058"],
      [0.62, "#0E2240"],
      [1, "#040A18"],
    ]);
    ctx.save();

    // Diagonal luminous celestial star-cloud ribbon gently drifting & breathing across upper sky
    for (let b = 0; b < 6; b++) {
      const driftX = Math.sin(tSec * 0.55 + b * 0.85) * 34;
      const driftY = Math.cos(tSec * 0.42 + b * 0.7) * 14;
      const alpha = 0.19 + 0.09 * Math.sin(tSec * 1.3 + b * 1.1);
      const bx = 260 + b * 115 + driftX;
      const by = 480 + b * 105 + driftY;
      drawFeatheredCloud(ctx, bx, by, 156, 1.85, 0.85, `rgba(130, 178, 255, ${alpha.toFixed(3)})`);
    }

    // Twinkling stars & their mirrored water reflections below horizonY = 1200
    const horizonY = 1200;
    for (let i = 0; i < 60; i++) {
      const sx = 180 + seeded01(seed + 29, i * 2) * 720;
      const sy = 440 + seeded01(seed + 29, i * 2 + 1) * 720;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.5 + i * 1.4));
      const rad = 1.4 + (i % 3) * 0.9;
      ctx.fillStyle = `rgba(240, 248, 255, ${(tw * 0.9).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();

      // Mirrored ripple-shifted reflection in fjord lake
      const ry = horizonY + (horizonY - sy) * 0.88;
      if (ry < H) {
        const wave = Math.sin(tSec * 2.8 + sy * 0.05) * 14;
        ctx.fillStyle = `rgba(190, 224, 255, ${(tw * 0.52).toFixed(3)})`;
        ctx.fillRect(sx + wave - rad * 2.2, ry, rad * 4.4, 3);
      }
    }

    // Sheer left & right fjord walls with silver snow ridges
    ctx.fillStyle = "#0B1324";
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(185, 680);
    ctx.lineTo(360, horizonY);
    ctx.lineTo(0, horizonY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 520);
    ctx.lineTo(885, 660);
    ctx.lineTo(720, horizonY);
    ctx.lineTo(W, horizonY);
    ctx.closePath();
    ctx.fill();

    // Subtle dark water reflection of fjord cliffs + gliding silver surface ripples
    ctx.fillStyle = "rgba(6, 12, 24, 0.72)";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(360, horizonY);
    ctx.lineTo(150, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, horizonY);
    ctx.lineTo(720, horizonY);
    ctx.lineTo(930, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // 24. sabr_golden_portal_stairway_mist
  fillSky(ctx, [
    [0, "#080D1C"],
    [0.36, "#1B2948"],
    [0.68, "#4A4362"],
    [1, "#181A28"],
  ]);
  ctx.save();

  const cx = W * 0.5;
  const portalBaseY = 1310;

  // Radiant golden sanctuary light pouring through the pointed portal arch
  const portalGlow = ctx.createRadialGradient(cx, 1020, 30, cx, 1020, 520 * pulse);
  portalGlow.addColorStop(0, "rgba(255, 244, 186, 0.96)");
  portalGlow.addColorStop(0.45, "rgba(246, 182, 86, 0.44)");
  portalGlow.addColorStop(1, "rgba(246, 182, 86, 0)");
  ctx.fillStyle = portalGlow;
  ctx.fillRect(0, 460, W, 1300);

  // Monumental sandstone gateway frame
  ctx.fillStyle = "#2A2638";
  ctx.fillRect(cx - 295, 590, 590, 720);
  ctx.fillStyle = "#D8B47C";
  ctx.fillRect(cx - 315, 570, 630, 28);

  // Glowing open pointed portal interior
  const innerG = ctx.createLinearGradient(cx, 660, cx, portalBaseY);
  innerG.addColorStop(0, "#FFE59E");
  innerG.addColorStop(1, "#FFF9DE");
  ctx.fillStyle = innerG;
  drawPointedArchPath(ctx, cx, portalBaseY, 195, 620);
  ctx.fill();

  // Perspective ascending stone staircase leading from bottom viewer into the golden portal
  const steps = 9;
  for (let s = 0; s < steps; s++) {
    const u0 = s / steps;
    const u1 = (s + 1) / steps;
    const y0 = portalBaseY + u0 * (H - portalBaseY);
    const y1 = portalBaseY + u1 * (H - portalBaseY);
    const w0 = 390 + u0 * 540;
    const w1 = 390 + u1 * 540;

    ctx.fillStyle = s % 2 === 0 ? "#9C8B7A" : "#7E6F62";
    ctx.beginPath();
    ctx.moveTo(cx - w0 * 0.5, y0);
    ctx.lineTo(cx + w0 * 0.5, y0);
    ctx.lineTo(cx + w1 * 0.5, y1);
    ctx.lineTo(cx - w1 * 0.5, y1);
    ctx.closePath();
    ctx.fill();

    // Warm golden light spill down center of steps
    ctx.fillStyle = `rgba(255, 228, 152, ${(0.42 * (1 - u0 * 0.7)).toFixed(3)})`;
    ctx.fillRect(cx - (170 + u0 * 180), y0, (170 + u0 * 180) * 2, 10);
  }

  // Parting feathered morning mist cushions drifting outward left & right
  const partDrift = 70 + progress01 * 110 + Math.sin(tSec * 0.9) * 28;
  for (let m = 0; m < 6; m++) {
    const side = m % 2 === 0 ? -1 : 1;
    const mx = cx + side * (210 + partDrift + (m % 3) * 65);
    const my = 1280 + Math.floor(m / 2) * 180;
    drawFeatheredCloud(ctx, mx, my, 155, 2.3, 0.68, "rgba(224, 232, 248, 0.48)");
  }
  ctx.restore();
}
