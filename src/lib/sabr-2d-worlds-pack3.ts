/**
 * SABR 2D LIVING WORLDS — PACK 3 (+24 Signature 60fps Salafi Halal Worlds -> 88 Total)
 *
 * Handcrafted 1080×1920 @ 60fps procedural living worlds with rich 2.5D architectural
 * & natural storytelling metaphors:
 *   - 100% deterministic (zero Math.random(), flicker-free 60fps)
 *   - 100% inanimate sacred-safe Salafi Halal (zero faces, zero animals/birds/insects,
 *     zero tasbih beads, zero Aladdin oil lamps, zero musical instruments)
 *   - Dark top safe-zone band (y = 0..460) for crystal-clear Bulgarian/Arabic captions
 */

const W = 1080;
const H = 1920;

export type Sabr2DPack3WorldId =
  | "sabr_andalusian_courtyard_fountain"
  | "sabr_kufic_calligraphy_monolith_dawn"
  | "sabr_zamzam_wellhead_sanctuary"
  | "sabr_pomegranate_orchard_sunbeams"
  | "sabr_brass_compass_qibla_map"
  | "sabr_desert_flash_rain_bloom"
  | "sabr_islamic_observatory_armillary"
  | "sabr_waterfall_stone_arch_bridge"
  | "sabr_courtyard_sundial_mosaic_noon"
  | "sabr_lantern_alley_old_medina_rain"
  | "sabr_coastal_lighthouse_beam_fog"
  | "sabr_mountain_pass_dawn_caravan_trail"
  | "sabr_muqarnas_honeycomb_vault_light"
  | "sabr_wooden_waterwheel_noria_river"
  | "sabr_autumn_cypress_reflection_pool"
  | "sabr_crystal_cave_emerald_pool"
  | "sabr_scroll_chest_candlelight_study"
  | "sabr_tidal_sandbar_moonrise_horizon"
  | "sabr_cedar_ridge_snowfall_lantern"
  | "sabr_terracotta_rooftops_fajr_horizon"
  | "sabr_shattering_dark_monolith_light"
  | "sabr_woven_sadu_tent_desert_stars"
  | "sabr_stepping_stones_zenith_stream"
  | "sabr_mashrabiya_lattice_shadow_play";

export const SABR_2D_PACK3_WORLDS: readonly Sabr2DPack3WorldId[] = [
  "sabr_andalusian_courtyard_fountain",
  "sabr_kufic_calligraphy_monolith_dawn",
  "sabr_zamzam_wellhead_sanctuary",
  "sabr_pomegranate_orchard_sunbeams",
  "sabr_brass_compass_qibla_map",
  "sabr_desert_flash_rain_bloom",
  "sabr_islamic_observatory_armillary",
  "sabr_waterfall_stone_arch_bridge",
  "sabr_courtyard_sundial_mosaic_noon",
  "sabr_lantern_alley_old_medina_rain",
  "sabr_coastal_lighthouse_beam_fog",
  "sabr_mountain_pass_dawn_caravan_trail",
  "sabr_muqarnas_honeycomb_vault_light",
  "sabr_wooden_waterwheel_noria_river",
  "sabr_autumn_cypress_reflection_pool",
  "sabr_crystal_cave_emerald_pool",
  "sabr_scroll_chest_candlelight_study",
  "sabr_tidal_sandbar_moonrise_horizon",
  "sabr_cedar_ridge_snowfall_lantern",
  "sabr_terracotta_rooftops_fajr_horizon",
  "sabr_shattering_dark_monolith_light",
  "sabr_woven_sadu_tent_desert_stars",
  "sabr_stepping_stones_zenith_stream",
  "sabr_mashrabiya_lattice_shadow_play",
] as const;

export function isSabr2DPack3World(id: string): id is Sabr2DPack3WorldId {
  return (SABR_2D_PACK3_WORLDS as readonly string[]).includes(id);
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

function drawEightPointStarPath(ctx: any, cx: number, cy: number, outerR: number, innerR: number, rot = 0): void {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = rot + (i * Math.PI) / 8;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function renderSabr2DPack3World(
  ctx: any,
  worldId: Sabr2DPack3WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 73,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  if (worldId === "sabr_andalusian_courtyard_fountain") {
    fillSky(ctx, [
      [0, "#07101E"],
      [0.34, "#11293E"],
      [0.64, "#1E5164"],
      [0.82, "#E3A857"],
      [1, "#0E1D28"],
    ]);
    ctx.save();

    // Cordoba horseshoe arcade with alternating terracotta & cream voussoirs
    for (let i = 0; i < 3; i++) {
      const cx = 180 + i * 360;
      const archR = 148;
      const springY = 830;
      const glow = ctx.createRadialGradient(cx, springY + 60, 20, cx, springY + 60, 240 * pulse);
      glow.addColorStop(0, "rgba(255, 220, 142, 0.72)");
      glow.addColorStop(1, "rgba(255, 220, 142, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, springY + 60, 240 * pulse, 0, Math.PI * 2);
      ctx.fill();

      for (let seg = 0; seg < 11; seg++) {
        const a0 = Math.PI * 0.85 + (seg / 11) * Math.PI * 1.3;
        const a1 = Math.PI * 0.85 + ((seg + 1) / 11) * Math.PI * 1.3;
        ctx.fillStyle = seg % 2 === 0 ? "#B84A39" : "#F3E3C8";
        ctx.beginPath();
        ctx.arc(cx, springY, archR + 36, a0, a1);
        ctx.arc(cx, springY, archR, a1, a0, true);
        ctx.closePath();
        ctx.fill();
      }
      // Marble columns
      ctx.fillStyle = "#D8C7AE";
      ctx.fillRect(cx - archR - 18, springY + 70, 34, 420);
      ctx.fillRect(cx + archR - 16, springY + 70, 34, 420);
    }

    // Zellige courtyard floor & octagonal turquoise star basin
    ctx.fillStyle = "#102430";
    ctx.fillRect(0, 1340, W, H - 1340);

    ctx.fillStyle = "#1D7888";
    drawEightPointStarPath(ctx, W * 0.5, 1520, 310, 235, tSec * 0.06);
    ctx.fill();
    ctx.strokeStyle = "#F0D59B";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Animated parabolic fountain water arcs & rising central plume
    const jetH = 260 + Math.sin(tSec * 4.2) * 34 * pulse;
    const plumeG = ctx.createLinearGradient(W * 0.5, 1480 - jetH, W * 0.5, 1520);
    plumeG.addColorStop(0, "rgba(232, 252, 255, 0.95)");
    plumeG.addColorStop(1, "rgba(116, 224, 240, 0.25)");
    ctx.strokeStyle = plumeG;
    ctx.lineCap = "round";
    for (let j = -3; j <= 3; j++) {
      ctx.lineWidth = j === 0 ? 18 : 9;
      const spread = j * 54;
      const localH = jetH * (1 - Math.abs(j) * 0.16);
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 1495);
      ctx.quadraticCurveTo(
        W * 0.5 + spread * 0.55,
        1495 - localH,
        W * 0.5 + spread * 1.35,
        1515,
      );
      ctx.stroke();
    }

    // Expanding turquoise surface ripples (smooth C1 attack+decay)
    for (let r = 0; r < 5; r++) {
      const rp = (((tSec * 0.75 + r * 0.2) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, rp / 0.14) * Math.PI * 0.5) * (1 - rp);
      ctx.strokeStyle = `rgba(220, 250, 255, ${(ripEnv * 0.65).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1515, 45 + rp * 210, 18 + rp * 74, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_kufic_calligraphy_monolith_dawn") {
    fillSky(ctx, [
      [0, "#080A16"],
      [0.36, "#1A1832"],
      [0.68, "#5A3346"],
      [0.86, "#E09A4E"],
      [1, "#120E18"],
    ]);
    ctx.save();

    // Sweeping dawn sunbeams behind the basalt gateway
    for (let b = 0; b < 6; b++) {
      const ang = -0.45 + b * 0.18 + Math.sin(tSec * 0.55 + b) * 0.05;
      const xTop = W * 0.5 + Math.sin(ang) * 520;
      const rayG = ctx.createLinearGradient(W * 0.5, 1340, xTop, 420);
      rayG.addColorStop(0, "rgba(255, 212, 122, 0.34)");
      rayG.addColorStop(1, "rgba(255, 212, 122, 0)");
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 50, 1360);
      ctx.lineTo(W * 0.5 + 50, 1360);
      ctx.lineTo(xTop + 130, 420);
      ctx.lineTo(xTop - 130, 420);
      ctx.closePath();
      ctx.fill();
    }

    // Monumental basalt stele monolith standing in desert mist
    const monoX = W * 0.5 - 175;
    const monoY = 670;
    const monoW = 350;
    const monoH = 820;
    ctx.fillStyle = "#141824";
    ctx.strokeStyle = "#F5C96B";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(monoX, monoY, monoW, monoH, [175, 175, 14, 14]);
    ctx.fill();
    ctx.stroke();

    // Animated luminous Square-Kufic geometric maze lines pulsing upward (wrap-free toroidal distance -> 0% snap!)
    const glowWave = ((tSec * 0.65) % 1 + 1) % 1;
    const kuficRows = 7;
    for (let r = 0; r < kuficRows; r++) {
      const ry = monoY + 185 + r * 82;
      const rawDist = Math.abs(r / kuficRows - (1 - glowWave));
      const dist = Math.min(rawDist, 1 - rawDist);
      const uWave = Math.max(0, Math.min(1, 1 - dist * 3.2));
      const smoothWave = uWave * uWave * uWave * (uWave * (uWave * 6 - 15) + 10);
      const alpha = 0.32 + smoothWave * 0.64;
      ctx.fillStyle = `rgba(255, 218, 126, ${alpha.toFixed(3)})`;
      const pattern = (r + (seed % 3)) % 3;
      if (pattern === 0) {
        ctx.fillRect(monoX + 58, ry, 234, 22);
        ctx.fillRect(monoX + 58, ry, 22, 56);
        ctx.fillRect(monoX + 270, ry - 34, 22, 56);
      } else if (pattern === 1) {
        ctx.fillRect(monoX + 58, ry, 96, 22);
        ctx.fillRect(monoX + 196, ry, 96, 22);
        ctx.fillRect(monoX + 164, ry - 32, 22, 68);
      } else {
        ctx.fillRect(monoX + 86, ry, 178, 22);
        ctx.fillRect(monoX + 58, ry - 28, 22, 50);
        ctx.fillRect(monoX + 270, ry, 22, 52);
      }
    }

    // Rising golden sand/light motes (smooth sine vertical fade = zero mid-screen teleport)
    for (let m = 0; m < 22; m++) {
      const mx = 110 + seeded01(seed, m * 3 + 1) * 860 + Math.sin(tSec * 1.3 + m) * 26;
      const u = (((seeded01(seed, m * 3 + 2) + (tSec * (58 + (m % 5) * 16)) / 880) % 1) + 1) % 1;
      const my = 1480 - u * 880;
      const mr = 4 + seeded01(seed, m * 3 + 3) * 7;
      ctx.fillStyle = `rgba(255, 228, 152, ${(0.78 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#0E0C16";
    ctx.beginPath();
    ctx.moveTo(0, 1470);
    ctx.quadraticCurveTo(W * 0.5, 1405, W, 1485);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_zamzam_wellhead_sanctuary") {
    fillSky(ctx, [
      [0, "#050A14"],
      [0.38, "#0C1D2E"],
      [0.72, "#14384A"],
      [1, "#07131C"],
    ]);
    ctx.save();

    // Sanctuary stone arcade silhouette framing the background horizon
    ctx.fillStyle = "#081420";
    ctx.fillRect(0, 820, W, 370);
    for (let i = 0; i < 3; i++) {
      const ax = 180 + i * 360;
      const ag = ctx.createRadialGradient(ax, 980, 14, ax, 980, 165);
      ag.addColorStop(0, "rgba(255, 220, 146, 0.55)");
      ag.addColorStop(1, "rgba(18, 52, 70, 0.15)");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.roundRect(ax - 118, 880, 236, 310, [118, 118, 0, 0]);
      ctx.fill();
    }

    // Cool marble sanctuary floor
    ctx.fillStyle = "#0D1F2B";
    ctx.fillRect(0, 1180, W, H - 1180);

    // Seamless volumetric radial + vertical turquoise-gold aura rising softly from the spring
    const beamSwell = 0.85 + Math.sin(tSec * 2.1) * 0.15;
    const springAura = ctx.createRadialGradient(W * 0.5, 1380, 30, W * 0.5, 1180, 620 * pulse);
    springAura.addColorStop(0, `rgba(214, 255, 250, ${(0.72 * beamSwell).toFixed(3)})`);
    springAura.addColorStop(0.42, `rgba(92, 228, 224, ${(0.28 * beamSwell).toFixed(3)})`);
    springAura.addColorStop(1, "rgba(92, 228, 224, 0)");
    ctx.fillStyle = springAura;
    ctx.beginPath();
    ctx.arc(W * 0.5, 1180, 620 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Carved circular white-marble wellhead parapet + crystalline bubbling water
    ctx.fillStyle = "#D8E4EC";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1430, 340, 128, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9FB4C4";
    ctx.fillRect(W * 0.5 - 340, 1430, 680, 150);
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1580, 340, 128, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crystal turquoise water surface inside the marble rim
    ctx.fillStyle = "#168396";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1425, 282, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let r = 0; r < 6; r++) {
      const p = (((tSec * 0.7 + r * 0.166) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, p / 0.14) * Math.PI * 0.5) * (1 - p);
      ctx.strokeStyle = `rgba(225, 255, 252, ${(ripEnv * 0.82).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1425, 26 + p * 245, 10 + p * 82, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_pomegranate_orchard_sunbeams") {
    fillSky(ctx, [
      [0, "#0A1412"],
      [0.34, "#173329"],
      [0.68, "#3B6E4C"],
      [0.88, "#D8A657"],
      [1, "#12241B"],
    ]);
    ctx.save();

    // Slanted warm golden orchard sunbeams
    for (let s = 0; s < 4; s++) {
      const drift = Math.sin(tSec * 0.8 + s * 1.3) * 55;
      const sx = 190 + s * 230 + drift;
      const g = ctx.createLinearGradient(sx, 360, sx + 160, H);
      g.addColorStop(0, "rgba(255, 228, 150, 0)");
      g.addColorStop(0.35, "rgba(255, 228, 150, 0.28)");
      g.addColorStop(1, "rgba(255, 196, 98, 0.04)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx - 55, 360);
      ctx.lineTo(sx + 55, 360);
      ctx.lineTo(sx + 250, H);
      ctx.lineTo(sx + 30, H);
      ctx.closePath();
      ctx.fill();
    }

    // Swaying pomegranate branches with ruby-crimson fruit & emerald leaves
    const branchSpecs = [
      { startX: -30, startY: 640, endX: 470, endY: 850, dir: 1 },
      { startX: W + 30, startY: 740, endX: 540, endY: 980, dir: -1 },
      { startX: -20, startY: 1060, endX: 450, endY: 1220, dir: 1 },
    ];
    for (let b = 0; b < branchSpecs.length; b++) {
      const br = branchSpecs[b];
      const sway = Math.sin(tSec * 1.45 + b * 1.7) * 26;
      ctx.strokeStyle = "#2A1D17";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(br.startX, br.startY);
      ctx.quadraticCurveTo(
        (br.startX + br.endX) * 0.5,
        br.startY + 65 + sway * 0.6,
        br.endX,
        br.endY + sway,
      );
      ctx.stroke();

      // Leaves along the bough
      for (let l = 0; l < 8; l++) {
        const u = (l + 1) / 9;
        const lx = br.startX + (br.endX - br.startX) * u;
        const ly = br.startY + (br.endY + sway - br.startY) * u + Math.sin(l * 2.2) * 22;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate((l % 2 === 0 ? 0.5 : -0.55) + sway * 0.008);
        ctx.fillStyle = l % 2 === 0 ? "#245C3E" : "#357A52";
        ctx.beginPath();
        ctx.ellipse(22 * br.dir, 0, 32, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Ruby pomegranates gently pendulating from stems
      for (let f = 0; f < 2; f++) {
        const u = 0.52 + f * 0.34;
        const fx = br.startX + (br.endX - br.startX) * u + Math.sin(tSec * 2.0 + b + f) * 14;
        const fy = br.startY + (br.endY + sway - br.startY) * u + 58;
        ctx.strokeStyle = "#3A261C";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(fx, fy - 52);
        ctx.lineTo(fx, fy);
        ctx.stroke();

        const pg = ctx.createRadialGradient(fx - 16, fy - 14, 6, fx, fy, 52);
        pg.addColorStop(0, "#FF7A70");
        pg.addColorStop(0.55, "#B82535");
        pg.addColorStop(1, "#5E0F1B");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(fx, fy, 48, 0, Math.PI * 2);
        ctx.fill();
        // Pomegranate crown calyx
        ctx.fillStyle = "#7D1624";
        ctx.fillRect(fx - 12, fy + 43, 24, 12);
      }
    }

    // Soft mossy orchard floor
    ctx.fillStyle = "#0F2118";
    ctx.beginPath();
    ctx.moveTo(0, 1540);
    ctx.quadraticCurveTo(W * 0.45, 1480, W, 1560);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_brass_compass_qibla_map") {
    fillSky(ctx, [
      [0, "#0A0D16"],
      [0.36, "#1C1A24"],
      [0.74, "#2F2620"],
      [1, "#141012"],
    ]);
    ctx.save();

    // Warm scholarly parchment scroll table below dark safe-zone vignette
    const mapG = ctx.createRadialGradient(W * 0.5, 1140, 60, W * 0.5, 1140, 640);
    mapG.addColorStop(0, "#E7D1A7");
    mapG.addColorStop(0.7, "#B49363");
    mapG.addColorStop(1, "#3A2B1C");
    ctx.fillStyle = mapG;
    ctx.beginPath();
    ctx.roundRect(74, 580, W - 148, 1120, 36);
    ctx.fill();

    // Geodesic map grid arcs
    ctx.strokeStyle = "rgba(72, 48, 24, 0.32)";
    ctx.lineWidth = 3;
    for (let g = 1; g <= 5; g++) {
      ctx.beginPath();
      ctx.arc(W * 0.5, 1140, g * 98, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 1140);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * 480, 1140 + Math.sin(ang) * 480);
      ctx.stroke();
    }

    // Heavy engraved brass Qibla compass housing
    const cx = W * 0.5;
    const cy = 1140;
    ctx.fillStyle = "#8C6229";
    ctx.beginPath();
    ctx.arc(cx, cy, 275, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F5CB78";
    ctx.beginPath();
    ctx.arc(cx, cy, 250, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#121C26";
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.fill();

    // Glowing emerald Qibla alignment sector at -38 deg
    const qiblaAng = -0.68;
    ctx.strokeStyle = "#36E0A4";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 198, qiblaAng - 0.14, qiblaAng + 0.14);
    ctx.stroke();

    // Damped oscillating compass needle locking smoothly onto Qibla
    const damp = Math.exp(-progress01 * 2.2);
    const needleAng = qiblaAng + Math.sin(tSec * 3.4) * 0.48 * damp + Math.sin(tSec * 1.3) * 0.06;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAng);
    // Emerald-gold Qibla pointer tip
    ctx.fillStyle = "#48F0B4";
    ctx.beginPath();
    ctx.moveTo(188, 0);
    ctx.lineTo(0, -24);
    ctx.lineTo(0, 24);
    ctx.closePath();
    ctx.fill();
    // Counterweight tail
    ctx.fillStyle = "#D4A359";
    ctx.beginPath();
    ctx.moveTo(-165, 0);
    ctx.lineTo(0, -20);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();
    // Brass pivot cap
    ctx.fillStyle = "#FFE39E";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_flash_rain_bloom") {
    fillSky(ctx, [
      [0, "#0A1220"],
      [0.38, "#1E354D"],
      [0.66, "#4D7B8A"],
      [0.82, "#E4B878"],
      [1, "#1C2E24"],
    ]);
    ctx.save();

    // Desert sandstone mesas on horizon
    ctx.fillStyle = "#4B3830";
    ctx.beginPath();
    ctx.moveTo(0, 1140);
    ctx.lineTo(150, 960);
    ctx.lineTo(390, 960);
    ctx.lineTo(480, 1120);
    ctx.lineTo(690, 1120);
    ctx.lineTo(790, 930);
    ctx.lineTo(980, 930);
    ctx.lineTo(W, 1100);
    ctx.lineTo(W, 1220);
    ctx.lineTo(0, 1220);
    ctx.closePath();
    ctx.fill();

    // Sandy valley floor reviving into lush emerald along a meandering rain wadi
    ctx.fillStyle = "#8C6D4E";
    ctx.fillRect(0, 1180, W, H - 1180);

    // Winding glistening turquoise stream flowing toward foreground
    ctx.fillStyle = "#3AA6B9";
    ctx.beginPath();
    ctx.moveTo(W * 0.48, 1180);
    ctx.bezierCurveTo(W * 0.22, 1340, W * 0.78, 1540, W * 0.25, H);
    ctx.lineTo(W * 0.72, H);
    ctx.bezierCurveTo(W * 0.96, 1540, W * 0.42, 1340, W * 0.56, 1180);
    ctx.closePath();
    ctx.fill();

    // Animated water shimmer bands sliding down the wadi (C∞ sine fade = 0% wrap pop or midpoint cusp!)
    for (let w = 0; w < 9; w++) {
      const u = (((tSec * 0.55 + w * 0.11) % 1) + 1) % 1;
      const wy = 1210 + u * 680;
      const wx = W * 0.5 + Math.sin(u * Math.PI * 2) * 140;
      const alpha = Math.sin(u * Math.PI) * 0.65;
      ctx.fillStyle = `rgba(224, 252, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(wx - 45 - u * 60, wy, 90 + u * 120, 8);
    }

    // Sprouting emerald botanical stems & golden desert blooms swaying in fresh breeze
    const bloomGrow = Math.min(1, 0.45 + progress01 * 0.55);
    for (let p = 0; p < 14; p++) {
      const side = p % 2 === 0 ? -1 : 1;
      const bx = W * 0.5 + side * (165 + seeded01(seed, p * 2) * 290);
      const by = 1260 + seeded01(seed, p * 2 + 1) * 560;
      const hStem = (55 + (p % 4) * 22) * bloomGrow;
      const sway = Math.sin(tSec * 2.2 + p) * 14;
      ctx.strokeStyle = "#2E8B57";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.5, by - hStem * 0.5, bx + sway, by - hStem);
      ctx.stroke();

      ctx.fillStyle = p % 3 === 0 ? "#FFD166" : "#F4EDE2";
      ctx.beginPath();
      ctx.arc(bx + sway, by - hStem, 14 * bloomGrow, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_islamic_observatory_armillary") {
    fillSky(ctx, [
      [0, "#040712"],
      [0.45, "#0B1633"],
      [0.80, "#172E54"],
      [1, "#090F1E"],
    ]);
    ctx.save();

    // Twinkling deep-sky stars (C-infinity smooth twinkle, zero abs-sin cusp)
    for (let s = 0; s < 36; s++) {
      const sx = seeded01(seed, s * 2) * W;
      const sy = 120 + seeded01(seed, s * 2 + 1) * 1080;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 3.6 + s * 1.3));
      ctx.fillStyle = `rgba(235, 245, 255, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (s % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Monumental Samarkand stone sextant terrace & brass armillary sphere
    const cx = W * 0.5;
    const cy = 1090;

    // Rotating concentric brass celestial rings (C-infinity smooth foreshortening, zero 38px clip kink)
    for (let r = 0; r < 4; r++) {
      const rad = 285 - r * 46;
      const tilt = tSec * (0.55 + r * 0.28) + r * 0.9;
      const cosT = Math.cos(tilt);
      const rx = 38 + (rad - 38) * (cosT * cosT);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(r * 0.42 + Math.sin(tSec * 0.4 + r) * 0.22);
      ctx.strokeStyle = r % 2 === 0 ? "#F2C76E" : "#C9933B";
      ctx.lineWidth = 13 - r * 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, rad, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Central glowing celestial core & polar axis rod
    ctx.strokeStyle = "#FFE5A3";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - 210, cy - 245);
    ctx.lineTo(cx + 210, cy + 245);
    ctx.stroke();

    const coreG = ctx.createRadialGradient(cx, cy, 6, cx, cy, 78 * pulse);
    coreG.addColorStop(0, "#FFF7D6");
    coreG.addColorStop(0.5, "#F2B84B");
    coreG.addColorStop(1, "rgba(242, 184, 75, 0)");
    ctx.fillStyle = coreG;
    ctx.beginPath();
    ctx.arc(cx, cy, 78 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Stone observatory pedestal & terrace parapet
    ctx.fillStyle = "#121C30";
    ctx.fillRect(cx - 110, cy + 280, 220, 170);
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(0, 1520, W, H - 1520);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_waterfall_stone_arch_bridge") {
    fillSky(ctx, [
      [0, "#081218"],
      [0.36, "#142E38"],
      [0.70, "#2C636E"],
      [1, "#0B1D22"],
    ]);
    ctx.save();

    // Jagged alpine mountain ridge crowning the waterfall crest (eliminates flat horizontal cut)
    ctx.fillStyle = "#10272E";
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.lineTo(220, 560);
    ctx.lineTo(340, 680);
    ctx.lineTo(W - 340, 680);
    ctx.lineTo(W - 210, 540);
    ctx.lineTo(W, 730);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Multi-ribbon white cascade plunging down the center gorge
    const wfG = ctx.createLinearGradient(W * 0.5, 650, W * 0.5, 1680);
    wfG.addColorStop(0, "rgba(232, 252, 255, 0.92)");
    wfG.addColorStop(0.6, "rgba(164, 232, 240, 0.74)");
    wfG.addColorStop(1, "rgba(120, 210, 224, 0.35)");
    ctx.fillStyle = wfG;
    ctx.fillRect(285, 665, W - 570, 980);

    // Foaming crest cloud along the top lip of the waterfall
    for (let c = 0; c < 5; c++) {
      ctx.fillStyle = "rgba(238, 254, 255, 0.72)";
      ctx.beginPath();
      ctx.arc(315 + c * 112, 668 + Math.sin(tSec * 3.0 + c) * 6, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dark emerald canyon walls framing left & right
    ctx.fillStyle = "#0B1B20";
    ctx.fillRect(0, 680, 285, H - 680);
    ctx.fillRect(W - 285, 680, 285, H - 680);

    // Animated falling water streaks (smooth sine vertical fade = zero mid-screen teleport)
    for (let s = 0; s < 18; s++) {
      const sx = 305 + (s * 27) % (W - 610);
      const u = ((((tSec * (340 + (s % 4) * 55) + s * 97) % 920) + 920) % 920) / 920;
      const sy = 675 + u * 920;
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.65 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.fillRect(sx, sy, 8, Math.min(110, 1595 - sy));
    }

    // Ancient single-span Ottoman/Balkan stone arch bridge spanning the gorge
    ctx.fillStyle = "#2A323B";
    ctx.beginPath();
    ctx.moveTo(0, 1220);
    ctx.quadraticCurveTo(W * 0.5, 1020, W, 1220);
    ctx.lineTo(W, 1520);
    ctx.lineTo(W - 210, 1520);
    ctx.arc(W * 0.5, 1500, 330, 0, Math.PI, true);
    ctx.lineTo(0, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8DA3AD";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Rising mist clouds at waterfall plunge pool
    for (let m = 0; m < 7; m++) {
      const mx = 220 + m * 105 + Math.sin(tSec * 1.4 + m) * 38;
      const my = 1620 + Math.cos(tSec * 1.1 + m * 1.7) * 26;
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 155);
      mg.addColorStop(0, "rgba(228, 250, 255, 0.52)");
      mg.addColorStop(1, "rgba(228, 250, 255, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 155, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_courtyard_sundial_mosaic_noon") {
    fillSky(ctx, [
      [0, "#0E1626"],
      [0.32, "#243856"],
      [0.62, "#C9965B"],
      [1, "#2A1F16"],
    ]);
    ctx.save();

    // Dark stone courtyard arcade silhouette along y=860 separating sky from sunlit plaza
    ctx.fillStyle = "#1C2434";
    ctx.fillRect(0, 680, W, 210);
    for (let a = 0; a < 4; a++) {
      const ax = 135 + a * 270;
      ctx.fillStyle = "#D8A464";
      ctx.beginPath();
      ctx.roundRect(ax - 88, 725, 176, 165, [88, 88, 0, 0]);
      ctx.fill();
    }

    // Warm sunlit limestone courtyard floor in tilted perspective
    const floorG = ctx.createLinearGradient(0, 880, 0, H);
    floorG.addColorStop(0, "#DEC298");
    floorG.addColorStop(1, "#7D5E3F");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, 880, W, H - 880);

    const cx = W * 0.5;
    const cy = 1320;

    // Carved circular marble dial base + 12-hour inlaid bronze & turquoise mosaic sundial ring
    ctx.fillStyle = "#EFE3CE";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 392, 218, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1E4D5C";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 380, 210, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let h = 0; h < 12; h++) {
      const ang = (h * Math.PI) / 6;
      ctx.fillStyle = h % 2 === 0 ? "#D49B38" : "#1F6E7A";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * 335, cy + Math.sin(ang) * 184, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweeping crisp dark gnomon shadow rotating smoothly across the marble dial (0 discontinuous jump)
    const shadowAng = -2.45 + progress01 * Math.PI * 0.92 + Math.sin(tSec * 0.45) * 0.03;
    ctx.fillStyle = "rgba(24, 18, 14, 0.68)";
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy);
    ctx.lineTo(cx + 24, cy);
    ctx.lineTo(cx + Math.cos(shadowAng) * 372, cy + Math.sin(shadowAng) * 204);
    ctx.closePath();
    ctx.fill();

    // Vertical bronze gnomon obelisk
    const gnomonG = ctx.createLinearGradient(cx - 24, 930, cx + 24, cy);
    gnomonG.addColorStop(0, "#FFE094");
    gnomonG.addColorStop(1, "#7A511D");
    ctx.fillStyle = gnomonG;
    ctx.beginPath();
    ctx.moveTo(cx, 910);
    ctx.lineTo(cx + 36, cy + 8);
    ctx.lineTo(cx - 36, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_lantern_alley_old_medina_rain") {
    fillSky(ctx, [
      [0, "#060913"],
      [0.42, "#121B30"],
      [0.78, "#1F2D46"],
      [1, "#0B101C"],
    ]);
    ctx.save();

    // Narrow framing stone medina walls converging toward center arch
    ctx.fillStyle = "#161E2E";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(310, 680);
    ctx.lineTo(310, 1460);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#121928";
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W - 310, 680);
    ctx.lineTo(W - 310, 1460);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Stone overhead alleyway buttress arch spanning between the two medina walls (anchors center lantern)
    ctx.fillStyle = "#1A2336";
    ctx.beginPath();
    ctx.moveTo(280, 790);
    ctx.lineTo(W - 280, 790);
    ctx.lineTo(W - 280, 915);
    ctx.quadraticCurveTo(W * 0.5, 830, 280, 915);
    ctx.closePath();
    ctx.fill();

    // Wet stepped cobblestone alley descending toward viewer
    for (let st = 0; st < 8; st++) {
      const sy = 1280 + st * 80;
      const spread = 230 + st * 42;
      ctx.fillStyle = st % 2 === 0 ? "#1D283B" : "#151E2E";
      ctx.fillRect(W * 0.5 - spread, sy, spread * 2, 76);
      // Amber lantern reflection shimmer on wet stone step
      const shW = (90 + st * 14) * (0.85 + Math.sin(tSec * 3.1 + st) * 0.15);
      ctx.fillStyle = "rgba(255, 198, 104, 0.34)";
      ctx.fillRect(W * 0.5 - shW * 0.5, sy + 12, shW, 14);
    }

    // Three swaying wrought-iron architectural hanging lanterns anchored to wall brackets & overhead arch
    const lanterns = [
      { x: 250, y: 760, s: 1.0, anchorX: 110, anchorY: 640 },
      { x: W - 250, y: 860, s: 0.92, anchorX: W - 110, anchorY: 745 },
      { x: W * 0.5, y: 980, s: 0.72, anchorX: W * 0.5, anchorY: 865 },
    ];
    for (let l = 0; l < lanterns.length; l++) {
      const lt = lanterns[l];
      const sway = Math.sin(tSec * 1.9 + l * 1.6) * 16 * lt.s;
      const lx = lt.x + sway;

      // Grounded wrought-iron wall bracket (for side lanterns)
      if (l < 2) {
        ctx.strokeStyle = "#485870";
        ctx.lineWidth = 9 * lt.s;
        ctx.beginPath();
        ctx.moveTo(lt.anchorX, lt.anchorY);
        ctx.lineTo(lt.x, lt.anchorY);
        ctx.moveTo(lt.anchorX, lt.anchorY + 54 * lt.s);
        ctx.lineTo(lt.x - (l === 0 ? 45 : -45) * lt.s, lt.anchorY);
        ctx.stroke();
      }

      // Visible forged brass hanging chain
      ctx.strokeStyle = "#B89452";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lt.x, lt.anchorY);
      ctx.lineTo(lx, lt.y);
      ctx.stroke();

      const lg = ctx.createRadialGradient(lx, lt.y + 32 * lt.s, 8, lx, lt.y + 32 * lt.s, 175 * lt.s * pulse);
      lg.addColorStop(0, "rgba(255, 224, 142, 0.92)");
      lg.addColorStop(0.45, "rgba(245, 168, 72, 0.36)");
      lg.addColorStop(1, "rgba(245, 168, 72, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, lt.y + 32 * lt.s, 175 * lt.s * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1E1612";
      ctx.fillRect(lx - 26 * lt.s, lt.y, 52 * lt.s, 68 * lt.s);
      ctx.fillStyle = "#FFE08C";
      ctx.fillRect(lx - 16 * lt.s, lt.y + 12 * lt.s, 32 * lt.s, 44 * lt.s);
    }

    // Diagonal evening rain streaks (padded margins = zero screen-edge pop)
    ctx.strokeStyle = "rgba(186, 218, 255, 0.36)";
    ctx.lineWidth = 3;
    for (let r = 0; r < 28; r++) {
      const spanX = W + 80;
      const spanY = H + 160;
      const rx = ((((seeded01(seed, r * 2) * spanX + tSec * 120) % spanX) + spanX) % spanX) - 20;
      const ry = ((((seeded01(seed, r * 2 + 1) * spanY + tSec * 780) % spanY) + spanY) % spanY) - 80;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 68);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_coastal_lighthouse_beam_fog") {
    fillSky(ctx, [
      [0, "#040A14"],
      [0.44, "#0E2238"],
      [0.74, "#1C425C"],
      [1, "#081726"],
    ]);
    ctx.save();

    // Stone lighthouse perched on right coastal headland
    const lx = 780;
    const ly = 790;

    // Sweeping 60fps volumetric lighthouse search beam projecting out across the misty open sea
    const aimY = ly + 90 + Math.sin(tSec * 1.35) * 240;
    const beamG = ctx.createLinearGradient(lx, ly, -80, aimY);
    beamG.addColorStop(0, "rgba(255, 248, 206, 0.92)");
    beamG.addColorStop(0.55, "rgba(255, 232, 156, 0.36)");
    beamG.addColorStop(1, "rgba(255, 232, 156, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 20);
    ctx.lineTo(-100, aimY - 240);
    ctx.lineTo(-100, aimY + 240);
    ctx.lineTo(lx, ly + 20);
    ctx.closePath();
    ctx.fill();

    // Iconic striped lighthouse tower, gallery balcony, lantern dome & basalt cliff
    ctx.fillStyle = "#E2EAF2";
    ctx.beginPath();
    ctx.moveTo(lx - 42, ly + 28);
    ctx.lineTo(lx + 42, ly + 28);
    ctx.lineTo(lx + 72, 1270);
    ctx.lineTo(lx - 72, 1270);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#B83B35";
    ctx.fillRect(lx - 54, ly + 150, 108, 78);
    ctx.fillRect(lx - 64, ly + 310, 128, 84);

    // Lantern room & conical cupola dome
    ctx.fillStyle = "#FFF4B8";
    ctx.fillRect(lx - 34, ly - 32, 68, 60);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(lx - 48, ly + 24, 96, 14);
    ctx.beginPath();
    ctx.moveTo(lx - 44, ly - 32);
    ctx.lineTo(lx, ly - 82);
    ctx.lineTo(lx + 44, ly - 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0B1622";
    ctx.beginPath();
    ctx.moveTo(520, 1460);
    ctx.quadraticCurveTo(720, 1210, W, 1250);
    ctx.lineTo(W, H);
    ctx.lineTo(520, H);
    ctx.closePath();
    ctx.fill();

    // Rolling dark-turquoise sea swells & drifting fog ribbons
    for (let w = 0; w < 4; w++) {
      const wy = 1360 + w * 130;
      ctx.fillStyle = w % 2 === 0 ? "#123852" : "#0C273B";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 40) {
        ctx.lineTo(x, wy + Math.sin(x * 0.011 + tSec * (1.8 + w * 0.4) + w) * 26);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mountain_pass_dawn_caravan_trail") {
    fillSky(ctx, [
      [0, "#080C1E"],
      [0.36, "#1E2548"],
      [0.66, "#87556F"],
      [0.82, "#F2AE66"],
      [1, "#181E2C"],
    ]);
    ctx.save();

    // Undulating sea of silver-gold clouds below the alpine pass
    for (let c = 0; c < 4; c++) {
      const cy = 1080 + c * 95;
      ctx.fillStyle = c % 2 === 0 ? "rgba(244, 214, 184, 0.34)" : "rgba(182, 194, 224, 0.28)";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 45) {
        ctx.lineTo(x, cy + Math.sin(x * 0.008 + tSec * (0.9 + c * 0.3) + c * 1.5) * 32);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Winding foreground alpine ridge & stone trail cairns lighting up toward the dawn pass
    ctx.fillStyle = "#121828";
    ctx.beginPath();
    ctx.moveTo(0, 1290);
    ctx.quadraticCurveTo(W * 0.42, 1180, W, 1380);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    const cairns = [
      { x: 210, y: 1710, s: 1.15 },
      { x: 430, y: 1540, s: 0.95 },
      { x: 610, y: 1395, s: 0.78 },
      { x: 745, y: 1285, s: 0.62 },
    ];
    const activeWave = (((tSec * 0.85) % cairns.length) + cairns.length) % cairns.length;
    for (let k = 0; k < cairns.length; k++) {
      const cr = cairns[k];
      const dist = Math.min(
        Math.abs(activeWave - k),
        cairns.length - Math.abs(activeWave - k),
      );
      const uGlow = Math.max(0, Math.min(1, 1 - dist));
      const smoothGlow = uGlow * uGlow * uGlow * (uGlow * (uGlow * 6 - 15) + 10);
      const glowStrength = 0.38 + smoothGlow * 0.62;
      const cg = ctx.createRadialGradient(cr.x, cr.y - 45 * cr.s, 6, cr.x, cr.y - 45 * cr.s, 125 * cr.s);
      cg.addColorStop(0, `rgba(255, 220, 132, ${glowStrength.toFixed(3)})`);
      cg.addColorStop(1, "rgba(255, 220, 132, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cr.x, cr.y - 45 * cr.s, 125 * cr.s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#2D3850";
      ctx.beginPath();
      ctx.roundRect(cr.x - 32 * cr.s, cr.y - 74 * cr.s, 64 * cr.s, 74 * cr.s, 16);
      ctx.fill();
      ctx.fillStyle = "#FFD884";
      ctx.beginPath();
      ctx.arc(cr.x, cr.y - 48 * cr.s, 14 * cr.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_muqarnas_honeycomb_vault_light") {
    fillSky(ctx, [
      [0, "#050914"],
      [0.45, "#0E1D3A"],
      [0.80, "#19365E"],
      [1, "#081122"],
    ]);
    ctx.save();

    const cx = W * 0.5;
    const cy = 1040;
    const rot = tSec * 0.16;

    // Concentric scalloped Islamic muqarnas honeycomb vault tiers
    for (let tier = 5; tier >= 1; tier--) {
      const rOuter = tier * 104;
      const rInner = rOuter * 0.78;
      const dir = tier % 2 === 0 ? 1 : -1;
      ctx.fillStyle = tier % 2 === 0 ? "#13294B" : "#1D3F6E";
      ctx.strokeStyle = "#E6BD6A";
      ctx.lineWidth = 5;
      drawEightPointStarPath(ctx, cx, cy, rOuter, rInner, rot * dir + tier * 0.2);
      ctx.fill();
      ctx.stroke();
    }

    // Oculus skylight radiating sweeping golden light rays across the vault
    const oculusG = ctx.createRadialGradient(cx, cy, 12, cx, cy, 380 * pulse);
    oculusG.addColorStop(0, "rgba(255, 248, 210, 0.96)");
    oculusG.addColorStop(0.35, "rgba(245, 200, 106, 0.42)");
    oculusG.addColorStop(1, "rgba(245, 200, 106, 0)");
    ctx.fillStyle = oculusG;
    ctx.beginPath();
    ctx.arc(cx, cy, 380 * pulse, 0, Math.PI * 2);
    ctx.fill();

    for (let k = 0; k < 8; k++) {
      const ang = rot * 1.4 + (k * Math.PI) / 4;
      ctx.strokeStyle = "rgba(255, 234, 168, 0.28)";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 680, cy + Math.sin(ang) * 680);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_wooden_waterwheel_noria_river") {
    fillSky(ctx, [
      [0, "#09101C"],
      [0.36, "#1C314A"],
      [0.68, "#5F7D8C"],
      [0.85, "#E2B274"],
      [1, "#122430"],
    ]);
    ctx.save();

    // Stone aqueduct arcade spanning across river background
    ctx.fillStyle = "#4A433B";
    ctx.fillRect(0, 960, W, 380);
    for (let a = 0; a < 4; a++) {
      ctx.fillStyle = "#2A4458";
      ctx.beginPath();
      ctx.arc(140 + a * 265, 1340, 92, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Giant rotating Hama wooden waterwheel (Noria)
    const wx = 390;
    const wy = 1120;
    const wr = 320;
    const wheelAng = tSec * 0.62;

    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(wheelAng);
    ctx.strokeStyle = "#6E4726";
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(0, 0, wr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, wr * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    for (let sp = 0; sp < 16; sp++) {
      const a = (sp * Math.PI) / 8;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * wr, Math.sin(a) * wr);
      ctx.stroke();
    }
    ctx.restore();

    // Sparkling silver water streams pouring from ascending paddles back into the river
    for (let p = 0; p < 8; p++) {
      const a = wheelAng + (p * Math.PI) / 4;
      const px = wx + Math.cos(a) * wr;
      const py = wy + Math.sin(a) * wr;
      if (Math.cos(a) > 0.15 && py < 1380) {
        const dropLen = 1390 - py;
        const dg = ctx.createLinearGradient(px, py, px, 1390);
        dg.addColorStop(0, "rgba(224, 250, 255, 0.85)");
        dg.addColorStop(1, "rgba(156, 224, 240, 0.20)");
        ctx.fillStyle = dg;
        ctx.fillRect(px - 7, py, 14, dropLen);
      }
    }

    // Flowing emerald-blue river foreground (span > W + 2*130 = zero edge pop)
    ctx.fillStyle = "#164A5E";
    ctx.fillRect(0, 1380, W, H - 1380);
    for (let r = 0; r < 8; r++) {
      const span = W + 320;
      const rx = ((((r * 170 + tSec * 145) % span) + span) % span) - 160;
      const ry = 1440 + (r % 4) * 95;
      ctx.fillStyle = "rgba(218, 248, 255, 0.38)";
      ctx.fillRect(rx, ry, 130, 8);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_autumn_cypress_reflection_pool") {
    fillSky(ctx, [
      [0, "#0C0E1A"],
      [0.36, "#28243C"],
      [0.68, "#8F5447"],
      [0.84, "#ECA85C"],
      [1, "#181520"],
    ]);
    ctx.save();

    // Tall dark cypress silhouettes & amber autumn foliage flanking stone pavilion
    for (let i = 0; i < 6; i++) {
      const tx = 110 + i * 172;
      const sway = Math.sin(tSec * 1.2 + i) * 10;
      ctx.fillStyle = i % 2 === 0 ? "#12241E" : "#B8642E";
      ctx.beginPath();
      ctx.moveTo(tx + sway, 690 + (i % 2) * 80);
      ctx.quadraticCurveTo(tx + 54, 980, tx + 38, 1260);
      ctx.lineTo(tx - 38, 1260);
      ctx.quadraticCurveTo(tx - 54, 980, tx + sway, 690 + (i % 2) * 80);
      ctx.closePath();
      ctx.fill();
    }

    // Long mirror reflection pool stretching toward viewer
    ctx.fillStyle = "#1E2638";
    ctx.fillRect(0, 1260, W, H - 1260);
    const poolG = ctx.createLinearGradient(0, 1280, 0, H);
    poolG.addColorStop(0, "#E09A54");
    poolG.addColorStop(0.5, "#5A3B4C");
    poolG.addColorStop(1, "#141A2C");
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.moveTo(300, 1280);
    ctx.lineTo(W - 300, 1280);
    ctx.lineTo(W - 110, H);
    ctx.lineTo(110, H);
    ctx.closePath();
    ctx.fill();

    // Drifting golden autumn leaves floating across air & rippling the pool (sine vertical fade = zero mid-screen pop)
    for (let l = 0; l < 16; l++) {
      const spanX = W + 160;
      const lx = ((((seeded01(seed, l * 3) * spanX + tSec * (68 + (l % 4) * 22)) % spanX) + spanX) % spanX) - 80;
      const uY = (((seeded01(seed, l * 3 + 1) + (tSec * 52) / 1050) % 1) + 1) % 1;
      const ly = 720 + uY * 1050;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tSec * 1.6 + l);
      ctx.globalAlpha = Math.sin(uY * Math.PI);
      ctx.fillStyle = l % 2 === 0 ? "#F4B04F" : "#D66832";
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_crystal_cave_emerald_pool") {
    fillSky(ctx, [
      [0, "#030A0E"],
      [0.42, "#081C22"],
      [0.76, "#0E363E"],
      [1, "#041216"],
    ]);
    ctx.save();

    // Subterranean skylight beam pouring from cavern oculus down to emerald pool
    const swayX = Math.sin(tSec * 0.7) * 85;
    const caveBeam = ctx.createLinearGradient(W * 0.5, 220, W * 0.5 + swayX, 1520);
    caveBeam.addColorStop(0, "rgba(182, 255, 238, 0)");
    caveBeam.addColorStop(0.28, "rgba(182, 255, 238, 0.56)");
    caveBeam.addColorStop(1, "rgba(56, 212, 184, 0.08)");
    ctx.fillStyle = caveBeam;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 125, 220);
    ctx.lineTo(W * 0.5 + 125, 220);
    ctx.lineTo(W * 0.5 + 370 + swayX, 1520);
    ctx.lineTo(W * 0.5 - 330 + swayX, 1520);
    ctx.closePath();
    ctx.fill();

    // Natural arched cavern rock ceiling & side walls with anchored stalactites (no floating triangles!)
    ctx.fillStyle = "#040E13";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 1390);
    ctx.lineTo(W - 140, 1390);
    ctx.lineTo(W - 175, 680);
    ctx.quadraticCurveTo(W * 0.5, 420, 175, 680);
    ctx.lineTo(140, 1390);
    ctx.lineTo(0, 1390);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 7; i++) {
      const sx = 90 + i * 150;
      const baseTop = 440 + Math.abs(i - 3) * 45;
      const sh = 170 + (i % 3) * 85;
      ctx.beginPath();
      ctx.moveTo(sx - 52, baseTop);
      ctx.lineTo(sx + 52, baseTop);
      ctx.lineTo(sx, baseTop + sh);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing emerald underground lake with dancing caustic wave rings
    const lakeG = ctx.createLinearGradient(0, 1380, 0, H);
    lakeG.addColorStop(0, "#198A7E");
    lakeG.addColorStop(1, "#062A28");
    ctx.fillStyle = lakeG;
    ctx.fillRect(0, 1380, W, H - 1380);

    for (let c = 0; c < 7; c++) {
      const u = (((tSec * 0.65 + c * 0.14) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * (1 - u);
      ctx.strokeStyle = `rgba(176, 255, 236, ${(ripEnv * 0.62).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5 + swayX * 0.4, 1540, 60 + u * 360, 22 + u * 115, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_scroll_chest_candlelight_study") {
    fillSky(ctx, [
      [0, "#08060C"],
      [0.42, "#1C1418"],
      [0.78, "#33221C"],
      [1, "#120C0A"],
    ]);
    ctx.save();

    // Scholarly oak study desk with rolled parchment scrolls & flickering wax pillar candle
    ctx.fillStyle = "#3E2618";
    ctx.fillRect(0, 1320, W, H - 1320);

    // Rolled parchment scrolls resting in carved wooden chest
    ctx.fillStyle = "#5C3A24";
    ctx.beginPath();
    ctx.roundRect(140, 1140, 440, 220, 22);
    ctx.fill();
    for (let sc = 0; sc < 4; sc++) {
      ctx.fillStyle = sc % 2 === 0 ? "#EAD4AA" : "#D6BA8A";
      ctx.beginPath();
      ctx.roundRect(180 + sc * 95, 1050 + (sc % 2) * 24, 72, 160, 28);
      ctx.fill();
    }

    // Tall beeswax pillar candle (100% Halal plain wax candle, zero genie/oil lamp)
    const cx = 780;
    const cy = 1040;
    const flicker = Math.sin(tSec * 7.5) * 6 + Math.cos(tSec * 4.3) * 4;

    const halo = ctx.createRadialGradient(cx + flicker * 0.4, cy - 35, 10, cx, cy - 20, 340 * pulse);
    halo.addColorStop(0, "rgba(255, 236, 168, 0.92)");
    halo.addColorStop(0.45, "rgba(242, 158, 62, 0.36)");
    halo.addColorStop(1, "rgba(242, 158, 62, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy - 20, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F0DFC2";
    ctx.beginPath();
    ctx.roundRect(cx - 46, cy + 16, 92, 290, 14);
    ctx.fill();

    // Teardrop candle flame dancing smoothly
    ctx.fillStyle = "#FFF5C0";
    ctx.beginPath();
    ctx.moveTo(cx + flicker, cy - 68);
    ctx.quadraticCurveTo(cx + 32, cy - 12, cx, cy + 14);
    ctx.quadraticCurveTo(cx - 32, cy - 12, cx + flicker, cy - 68);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_tidal_sandbar_moonrise_horizon") {
    fillSky(ctx, [
      [0, "#050918"],
      [0.42, "#122448"],
      [0.72, "#2D527C"],
      [1, "#0E1D36"],
    ]);
    ctx.save();

    // Giant rising silver-pearl full moon over glassy low-tide horizon
    const moonY = 980 - progress01 * 70;
    const moonHalo = ctx.createRadialGradient(W * 0.5, moonY, 40, W * 0.5, moonY, 370 * pulse);
    moonHalo.addColorStop(0, "rgba(255, 250, 228, 0.96)");
    moonHalo.addColorStop(0.35, "rgba(182, 218, 255, 0.42)");
    moonHalo.addColorStop(1, "rgba(182, 218, 255, 0)");
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(W * 0.5, moonY, 370 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFBE8";
    ctx.beginPath();
    ctx.arc(W * 0.5, moonY, 132, 0, Math.PI * 2);
    ctx.fill();

    // Mirror-flat wet tidal sandbar reflecting the moon & incoming foaming tide sheets
    const tideG = ctx.createLinearGradient(0, 1220, 0, H);
    tideG.addColorStop(0, "#1D3B63");
    tideG.addColorStop(1, "#0A172B");
    ctx.fillStyle = tideG;
    ctx.fillRect(0, 1220, W, H - 1220);

    for (let t = 0; t < 6; t++) {
      const u = (((tSec * 0.42 + t * 0.166) % 1) + 1) % 1;
      const ty = 1240 + u * 640;
      const fadeEnv = Math.sin(u * Math.PI) * (1 - u * 0.35);
      ctx.strokeStyle = `rgba(232, 246, 255, ${(fadeEnv * 0.72).toFixed(3)})`;
      ctx.lineWidth = 5 + u * 6;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const y = ty + Math.sin(x * 0.01 + tSec * 2 + t) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cedar_ridge_snowfall_lantern") {
    fillSky(ctx, [
      [0, "#060D1A"],
      [0.44, "#13263E"],
      [0.78, "#294866"],
      [1, "#0E1A2B"],
    ]);
    ctx.save();

    // Snow-laden evergreen cedar trees framing left & right slopes
    for (let i = 0; i < 5; i++) {
      const tx = i < 2 ? 120 + i * 170 : 620 + (i - 2) * 175;
      const ty = 820 + (i % 2) * 90;
      ctx.fillStyle = "#0F2430";
      for (let tier = 0; tier < 3; tier++) {
        ctx.beginPath();
        ctx.moveTo(tx, ty + tier * 130);
        ctx.lineTo(tx + 125 + tier * 24, ty + 210 + tier * 130);
        ctx.lineTo(tx - 125 - tier * 24, ty + 210 + tier * 130);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Timber sanctuary post & warm swaying bronze lantern in the snow clearing
    ctx.fillStyle = "#2E2018";
    ctx.fillRect(410, 920, 28, 580);
    ctx.fillRect(410, 920, 145, 24);

    const sway = Math.sin(tSec * 1.8) * 16;
    const lx = 540 + sway;
    const ly = 1020;
    const lg = ctx.createRadialGradient(lx, ly, 10, lx, ly, 240 * pulse);
    lg.addColorStop(0, "rgba(255, 222, 138, 0.94)");
    lg.addColorStop(0.5, "rgba(244, 166, 74, 0.34)");
    lg.addColorStop(1, "rgba(244, 166, 74, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 240 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFE69E";
    ctx.fillRect(lx - 22, ly - 26, 44, 58);

    // Snowdrifts & gently swirling 60fps snowflakes
    ctx.fillStyle = "#C9DCEB";
    ctx.beginPath();
    ctx.moveTo(0, 1470);
    ctx.quadraticCurveTo(W * 0.5, 1400, W, 1490);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    for (let f = 0; f < 34; f++) {
      const spanX = W + 40;
      const spanY = H + 40;
      const fx = ((((seeded01(seed, f * 2) * spanX + Math.sin(tSec * 1.3 + f) * 42) % spanX) + spanX) % spanX) - 20;
      const fy = ((((seeded01(seed, f * 2 + 1) * spanY + tSec * (95 + (f % 4) * 28)) % spanY) + spanY) % spanY) - 20;
      ctx.fillStyle = "rgba(245, 250, 255, 0.82)";
      ctx.beginPath();
      ctx.arc(fx, fy, 4 + (f % 3) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_terracotta_rooftops_fajr_horizon") {
    fillSky(ctx, [
      [0, "#080B1C"],
      [0.36, "#1E2146"],
      [0.64, "#7B4B6A"],
      [0.82, "#F0A35E"],
      [1, "#181420"],
    ]);
    ctx.save();

    // Rising Fajr horizon glow & drifting morning mist ribbons (span > W + 2*320px = zero edge pop)
    for (let m = 0; m < 3; m++) {
      const span = W + 700;
      const mx = ((((tSec * (48 + m * 18) + m * 320) % span) + span) % span) - 350;
      const my = 960 + m * 90;
      ctx.fillStyle = "rgba(255, 214, 158, 0.24)";
      ctx.beginPath();
      ctx.ellipse(mx, my, 320, 42, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered historic stone domes, wind-catchers (badgir), and terracotta rooftops waking at dawn
    ctx.fillStyle = "#1D192B";
    ctx.beginPath();
    ctx.arc(310, 1180, 145, Math.PI, 0);
    ctx.arc(730, 1220, 175, Math.PI, 0);
    ctx.fill();

    const buildings = [
      { x: 40, y: 1180, w: 260, h: 420 },
      { x: 280, y: 1240, w: 310, h: 400 },
      { x: 560, y: 1160, w: 280, h: 450 },
      { x: 810, y: 1260, w: 240, h: 380 },
    ];
    for (let b = 0; b < buildings.length; b++) {
      const bd = buildings[b];
      ctx.fillStyle = b % 2 === 0 ? "#241D2E" : "#181322";
      ctx.fillRect(bd.x, bd.y, bd.w, bd.h);
      // Warm early-Fajr arched windows softly illuminating sequentially
      for (let w = 0; w < 2; w++) {
        const glowOn = 0.45 + 0.55 * Math.sin(tSec * 1.3 + b * 1.4 + w);
        ctx.fillStyle = `rgba(255, 208, 120, ${glowOn.toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(bd.x + 54 + w * 105, bd.y + 74, 42, 68, [21, 21, 4, 4]);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#0F0C16";
    ctx.fillRect(0, 1560, W, H - 1560);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_shattering_dark_monolith_light") {
    fillSky(ctx, [
      [0, "#05070E"],
      [0.40, "#121A2E"],
      [0.72, "#2A445E"],
      [1, "#0B101C"],
    ]);
    ctx.save();

    // Intense golden-emerald liberation radiance bursting as heavy dark stone barrier parts!
    const partOpen = 36 + (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 1.5))) * 155;
    const burstG = ctx.createRadialGradient(W * 0.5, 1080, 24, W * 0.5, 1080, 520 * pulse);
    burstG.addColorStop(0, "rgba(255, 250, 214, 0.98)");
    burstG.addColorStop(0.4, "rgba(248, 200, 96, 0.52)");
    burstG.addColorStop(1, "rgba(248, 200, 96, 0)");
    ctx.fillStyle = burstG;
    ctx.beginPath();
    ctx.arc(W * 0.5, 1080, 520 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Left & right parting dark stone monolith halves with jagged golden edges
    ctx.fillStyle = "#0C101A";
    ctx.strokeStyle = "#FFE08A";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(W * 0.5 - partOpen - 260, 620);
    ctx.lineTo(W * 0.5 - partOpen, 620);
    ctx.lineTo(W * 0.5 - partOpen - 34, 880);
    ctx.lineTo(W * 0.5 - partOpen + 18, 1140);
    ctx.lineTo(W * 0.5 - partOpen - 24, 1520);
    ctx.lineTo(W * 0.5 - partOpen - 260, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(W * 0.5 + partOpen + 260, 620);
    ctx.lineTo(W * 0.5 + partOpen, 620);
    ctx.lineTo(W * 0.5 + partOpen - 34, 880);
    ctx.lineTo(W * 0.5 + partOpen + 18, 1140);
    ctx.lineTo(W * 0.5 + partOpen - 24, 1520);
    ctx.lineTo(W * 0.5 + partOpen + 260, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Drifting golden stone/light shards ascending in the beam (sine vertical fade = zero mid-beam teleport)
    for (let s = 0; s < 16; s++) {
      const sx = W * 0.5 + (seeded01(seed, s * 2) - 0.5) * (partOpen * 2.4);
      const u = (((seeded01(seed, s * 2 + 1) + (tSec * 120) / 860) % 1) + 1) % 1;
      const sy = 1500 - u * 860;
      ctx.fillStyle = `rgba(255, 230, 156, ${Math.sin(u * Math.PI).toFixed(3)})`;
      ctx.fillRect(sx, sy, 12, 12);
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_woven_sadu_tent_desert_stars") {
    fillSky(ctx, [
      [0, "#040610"],
      [0.44, "#0D1730"],
      [0.76, "#1E2D4F"],
      [1, "#141016"],
    ]);
    ctx.save();

    // Diagonal Milky Way star band & shimmering desert stars (C-infinity smooth twinkle)
    for (let s = 0; s < 42; s++) {
      const sx = seeded01(seed, s * 3) * W;
      const sy = 380 + seeded01(seed, s * 3 + 1) * 760;
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 4.2 + s));
      ctx.fillStyle = `rgba(255, 246, 224, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (s % 3) * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Traditional geometric woven tent awning framing upper-mid sides, swaying gently
    const canopySag = Math.sin(tSec * 1.4) * 18;
    ctx.fillStyle = "#2A1614";
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.quadraticCurveTo(W * 0.5, 620 + canopySag, W, 480);
    ctx.lineTo(W, 880);
    ctx.lineTo(W - 140, 720);
    ctx.quadraticCurveTo(W * 0.5, 650 + canopySag, 140, 720);
    ctx.lineTo(0, 880);
    ctx.closePath();
    ctx.fill();

    // Warm desert hearth ember glow & ascending golden sparks on foreground sand
    ctx.fillStyle = "#1A1214";
    ctx.fillRect(0, 1420, W, H - 1420);

    const fireG = ctx.createRadialGradient(W * 0.5, 1520, 14, W * 0.5, 1520, 290 * pulse);
    fireG.addColorStop(0, "rgba(255, 214, 118, 0.92)");
    fireG.addColorStop(0.5, "rgba(228, 112, 46, 0.36)");
    fireG.addColorStop(1, "rgba(228, 112, 46, 0)");
    ctx.fillStyle = fireG;
    ctx.beginPath();
    ctx.arc(W * 0.5, 1520, 290 * pulse, 0, Math.PI * 2);
    ctx.fill();

    for (let e = 0; e < 18; e++) {
      const u = (((tSec * 0.6 + e * 0.055) % 1) + 1) % 1;
      const ex = W * 0.5 + Math.sin(u * 6 + e) * (40 + u * 150);
      const ey = 1520 - u * 540;
      const emberEnv = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * (1 - u);
      ctx.fillStyle = `rgba(255, 206, 108, ${(emberEnv * 0.9).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 5 * (1 - u * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_stepping_stones_zenith_stream") {
    fillSky(ctx, [
      [0, "#071316"],
      [0.36, "#14343B"],
      [0.70, "#276C73"],
      [1, "#0B2428"],
    ]);
    ctx.save();

    // Sunlit stone sanctuary arch on the far bank
    const archGlow = ctx.createRadialGradient(W * 0.5, 920, 20, W * 0.5, 920, 250 * pulse);
    archGlow.addColorStop(0, "rgba(255, 240, 174, 0.88)");
    archGlow.addColorStop(1, "rgba(255, 240, 174, 0)");
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(W * 0.5, 920, 250 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rushing crystal turquoise mountain stream filling lower 2/3
    const streamG = ctx.createLinearGradient(0, 1040, 0, H);
    streamG.addColorStop(0, "#1F7A84");
    streamG.addColorStop(1, "#0E3C44");
    ctx.fillStyle = streamG;
    ctx.fillRect(0, 1040, W, H - 1040);

    // Animated white-water current ribbons rushing past stones (C∞ sine fade = 0% wrap pop or midpoint cusp!)
    for (let c = 0; c < 14; c++) {
      const u = (((tSec * 0.75 + c * 0.07) % 1) + 1) % 1;
      const cy = 1060 + u * 820;
      const cx = 180 + ((c * 137) % 720) + Math.sin(u * 5 + c) * 42;
      const ribbonAlpha = Math.sin(u * Math.PI) * 0.55;
      ctx.strokeStyle = `rgba(224, 252, 255, ${ribbonAlpha.toFixed(3)})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + (cx - W * 0.5) * 0.18, cy + 75);
      ctx.stroke();
    }

    // Smooth river stepping stones leading in perspective toward the sunlit arch
    const stones = [
      { x: 340, y: 1740, rx: 145, ry: 54 },
      { x: 670, y: 1555, rx: 122, ry: 46 },
      { x: 420, y: 1390, rx: 102, ry: 38 },
      { x: 590, y: 1255, rx: 84, ry: 31 },
      { x: 515, y: 1140, rx: 66, ry: 24 },
    ];
    for (const st of stones) {
      ctx.strokeStyle = "rgba(232, 255, 255, 0.58)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(st.x, st.y + 6, st.rx + 18, st.ry + 10, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#485862";
      ctx.beginPath();
      ctx.ellipse(st.x, st.y, st.rx, st.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7D919C";
      ctx.beginPath();
      ctx.ellipse(st.x - st.rx * 0.15, st.y - st.ry * 0.18, st.rx * 0.68, st.ry * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Default / 24th world: sabr_mashrabiya_lattice_shadow_play
  fillSky(ctx, [
    [0, "#0C0A12"],
    [0.38, "#221A1E"],
    [0.74, "#4A3426"],
    [1, "#18110E"],
  ]);
  ctx.save();

  // Carved wooden Mashrabiya geometric lattice window screen on upper-mid wall
  const winX = 150;
  const winY = 580;
  const winW = W - 300;
  const winH = 640;
  const shiftX = Math.sin(tSec * 0.9) * 95;

  // Clipped arched mashrabiya screen with diagonal + orthogonal carved lattice
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, [390, 390, 16, 16]);
  ctx.clip();

  const sunBack = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  sunBack.addColorStop(0, "#E09A48");
  sunBack.addColorStop(0.5, "#F7C873");
  sunBack.addColorStop(1, "#FFF0C2");
  ctx.fillStyle = sunBack;
  ctx.fillRect(winX, winY, winW, winH);

  ctx.strokeStyle = "#2A1810";
  ctx.lineWidth = 12;
  for (let gx = winX - 600; gx < winX + winW + 600; gx += 88) {
    ctx.beginPath();
    ctx.moveTo(gx, winY);
    ctx.lineTo(gx + winH, winY + winH);
    ctx.moveTo(gx + winH, winY);
    ctx.lineTo(gx, winY + winH);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = "#3B2316";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, [390, 390, 16, 16]);
  ctx.stroke();

  // Volumetric golden sun-shafts streaming from mashrabiya down onto the sandstone floor
  const shaftG = ctx.createLinearGradient(W * 0.5, winY + 200, W * 0.5 + shiftX, H);
  shaftG.addColorStop(0, "rgba(255, 226, 146, 0.28)");
  shaftG.addColorStop(1, "rgba(255, 226, 146, 0.04)");
  ctx.fillStyle = shaftG;
  ctx.beginPath();
  ctx.moveTo(winX + 30, winY + winH);
  ctx.lineTo(winX + winW - 30, winY + winH);
  ctx.lineTo(W + 60 + shiftX, H);
  ctx.lineTo(-60 + shiftX, H);
  ctx.closePath();
  ctx.fill();

  // Shifting golden geometric star light patches projected onto sandstone floor
  ctx.fillStyle = "#261912";
  ctx.fillRect(0, 1280, W, H - 1280);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const px = 175 + col * 180 + shiftX * (0.5 + row * 0.25);
      const py = 1380 + row * 150;
      ctx.fillStyle = "rgba(255, 220, 138, 0.48)";
      drawEightPointStarPath(ctx, px, py, 44 + row * 8, 22 + row * 4, tSec * 0.35);
      ctx.fill();
    }
  }

  // Floating sunlit dust motes drifting through the volumetric window beams (2D sine fade = zero mid-screen pop)
  for (let d = 0; d < 24; d++) {
    const uX = (((seeded01(seed, d * 2) + (shiftX + tSec * 32) / 720) % 1) + 1) % 1;
    const uY = (((seeded01(seed, d * 2 + 1) + (tSec * 44) / 960) % 1) + 1) % 1;
    const dx = 180 + uX * 720;
    const dy = 740 + uY * 960;
    const alpha = 0.78 * Math.sin(uX * Math.PI) * Math.sin(uY * Math.PI);
    ctx.fillStyle = `rgba(255, 240, 186, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 4 + (d % 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
