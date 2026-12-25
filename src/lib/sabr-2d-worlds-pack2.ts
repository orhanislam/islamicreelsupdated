/**
 * SABR 2D LIVING WORLDS — PACK 2 (+24 Signature 60fps Salafi Halal Worlds -> 64 Total)
 *
 * 100% deterministic (zero Math.random()), 100% inanimate sacred-safe worlds
 * (zero faces, zero animals/birds/insects, dark top safe-zone band y=0..460 for crisp captions).
 */

const W = 1080;
const H = 1920;

export type Sabr2DPack2WorldId =
  | "sabr_aurora_mountain_sky"
  | "sabr_mosque_courtyard_rain_puddles"
  | "sabr_canyon_sunbeam_shaft"
  | "sabr_brass_astrolabe_stars"
  | "sabr_date_palm_oasis_breeze"
  | "sabr_snowy_minaret_quiet"
  | "sabr_golden_wheat_wind"
  | "sabr_river_valley_sunrise"
  | "sabr_stone_arch_sea_cliffs"
  | "sabr_celestial_eclipse_halo"
  | "sabr_autumn_sanctuary_path"
  | "sabr_underground_spring_cavern"
  | "sabr_desert_meteor_night"
  | "sabr_wooden_pier_calm_lake"
  | "sabr_courtyard_trellis_shadows"
  | "sabr_misty_cliff_waterfall_twin"
  | "sabr_sandstone_pillars_dusk"
  | "sabr_night_lantern_courtyard_arch"
  | "sabr_bamboo_grove_wind_light"
  | "sabr_crystal_glacier_dawn"
  | "sabr_olive_grove_hillside"
  | "sabr_ancient_sundial_sand"
  | "sabr_marble_colonnade_reflection"
  | "sabr_twilight_ridge_beacons";

export const SABR_2D_PACK2_WORLDS: readonly Sabr2DPack2WorldId[] = [
  "sabr_aurora_mountain_sky",
  "sabr_mosque_courtyard_rain_puddles",
  "sabr_canyon_sunbeam_shaft",
  "sabr_brass_astrolabe_stars",
  "sabr_date_palm_oasis_breeze",
  "sabr_snowy_minaret_quiet",
  "sabr_golden_wheat_wind",
  "sabr_river_valley_sunrise",
  "sabr_stone_arch_sea_cliffs",
  "sabr_celestial_eclipse_halo",
  "sabr_autumn_sanctuary_path",
  "sabr_underground_spring_cavern",
  "sabr_desert_meteor_night",
  "sabr_wooden_pier_calm_lake",
  "sabr_courtyard_trellis_shadows",
  "sabr_misty_cliff_waterfall_twin",
  "sabr_sandstone_pillars_dusk",
  "sabr_night_lantern_courtyard_arch",
  "sabr_bamboo_grove_wind_light",
  "sabr_crystal_glacier_dawn",
  "sabr_olive_grove_hillside",
  "sabr_ancient_sundial_sand",
  "sabr_marble_colonnade_reflection",
  "sabr_twilight_ridge_beacons",
] as const;

export function isSabr2DPack2World(id: string): id is Sabr2DPack2WorldId {
  return (SABR_2D_PACK2_WORLDS as readonly string[]).includes(id);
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

export function renderSabr2DPack2World(
  ctx: any,
  worldId: Sabr2DPack2WorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 41,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  if (worldId === "sabr_aurora_mountain_sky") {
    fillSky(ctx, [
      [0, "#040814"],
      [0.42, "#081C2C"],
      [0.74, "#0E2E3B"],
      [1, "#060F18"],
    ]);
    ctx.save();
    // Undulating emerald & cyan aurora curtains
    for (let r = 0; r < 5; r++) {
      const yBase = 620 + r * 110;
      const g = ctx.createLinearGradient(0, yBase - 140, 0, yBase + 160);
      g.addColorStop(0, "rgba(40, 240, 180, 0)");
      g.addColorStop(0.5, r % 2 === 0 ? "rgba(56, 238, 178, 0.36)" : "rgba(86, 200, 245, 0.30)");
      g.addColorStop(1, "rgba(40, 240, 180, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, yBase + 160);
      for (let x = 0; x <= W; x += 36) {
        const y = yBase + Math.sin(x * 0.007 + tSec * (1.4 + r * 0.25) + r * 1.4) * 74;
        ctx.lineTo(x, y - 120);
      }
      ctx.lineTo(W, yBase + 160);
      ctx.closePath();
      ctx.fill();
    }
    // Snowy alpine peaks silhouette
    ctx.fillStyle = "#08131E";
    ctx.beginPath();
    ctx.moveTo(0, 1540);
    ctx.lineTo(240, 1180);
    ctx.lineTo(480, 1410);
    ctx.lineTo(740, 1100);
    ctx.lineTo(W, 1460);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mosque_courtyard_rain_puddles") {
    fillSky(ctx, [
      [0, "#080D1A"],
      [0.42, "#142038"],
      [0.72, "#243550"],
      [1, "#0B111E"],
    ]);
    ctx.save();
    // Lit arched arcade background
    for (let i = 0; i < 3; i++) {
      const cx = 180 + i * 360;
      const g = ctx.createRadialGradient(cx, 1020, 20, cx, 1020, 200 * pulse);
      g.addColorStop(0, "rgba(255, 218, 134, 0.78)");
      g.addColorStop(1, "rgba(255, 218, 134, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, 1020, 200 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    // Wet marble courtyard + expanding concentric rain puddle rings
    ctx.fillStyle = "#101A28";
    ctx.fillRect(0, 1260, W, H - 1260);
    for (let p = 0; p < 10; p++) {
      const prog = (((tSec * 0.8 + p * 0.19) % 1) + 1) % 1;
      const px = 120 + seeded01(seed, p * 3 + 1) * 840;
      const py = 1320 + seeded01(seed, p * 3 + 2) * 480;
      const pudEnv = Math.sin(Math.min(1, prog / 0.14) * Math.PI * 0.5) * (1 - prog);
      ctx.strokeStyle = `rgba(255, 224, 152, ${(pudEnv * 0.65).toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(px, py, 16 + prog * 130, 7 + prog * 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Rain streaks
    ctx.strokeStyle = "rgba(186, 218, 245, 0.36)";
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 60; r++) {
      const rx = seeded01(seed, r * 2 + 1) * W;
      const ry = ((seeded01(seed, r * 2 + 2) * H + tSec * (720 + (r % 4) * 110)) % (H + 180)) - 90;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 22, ry + 84);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_canyon_sunbeam_shaft") {
    fillSky(ctx, [
      [0, "#140A0B"],
      [0.36, "#4A1E16"],
      [0.68, "#9E4625"],
      [1, "#240E08"],
    ]);
    ctx.save();
    // Narrow curved sandstone slot canyon walls
    ctx.fillStyle = "#3A160E";
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.quadraticCurveTo(440, 920, 260, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#2E100A";
    ctx.beginPath();
    ctx.moveTo(W, 480);
    ctx.quadraticCurveTo(640, 980, 820, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Sweeping intense golden sunbeam fading softly from y=0 down canyon floor
    const shift = Math.sin(tSec * 0.95) * 150;
    const beam = ctx.createLinearGradient(W * 0.5, 0, W * 0.5 + shift, H);
    beam.addColorStop(0, "rgba(255, 242, 186, 0)");
    beam.addColorStop(0.28, "rgba(255, 242, 186, 0.72)");
    beam.addColorStop(0.7, "rgba(255, 198, 102, 0.34)");
    beam.addColorStop(1, "rgba(255, 198, 102, 0.05)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 80, 0);
    ctx.lineTo(W * 0.5 + 80, 0);
    ctx.lineTo(W * 0.5 + 320 + shift, H);
    ctx.lineTo(W * 0.5 - 240 + shift, H);
    ctx.closePath();
    ctx.fill();

    // Swirling sunlit desert dust clouds (smooth vertical edge fade eliminates 190px cloud wrap teleport)
    for (let d = 0; d < 12; d++) {
      const dx = W * 0.5 + shift * 0.5 + Math.sin(tSec * 1.4 + d * 1.1) * 180;
      const uY = ((((d * 130 + tSec * 110) % 1100) + 1100) % 1100) / 1100;
      const dy = 640 + uY * 1100;
      const cloudFade = Math.sin(uY * Math.PI);
      const dg = ctx.createRadialGradient(dx, dy, 8, dx, dy, 95);
      dg.addColorStop(0, `rgba(255, 232, 168, ${(0.36 * cloudFade).toFixed(3)})`);
      dg.addColorStop(1, "rgba(255, 232, 168, 0)");
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx, dy, 95, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_brass_astrolabe_stars") {
    fillSky(ctx, [
      [0, "#050712"],
      [0.45, "#0D1530"],
      [0.8, "#18244A"],
      [1, "#070B1A"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1120;
    // Cosmic starfield
    for (let s = 0; s < 48; s++) {
      const sx = seeded01(seed, s * 2 + 1) * W;
      const sy = 440 + seeded01(seed, s * 2 + 2) * 1360;
      const a = 0.3 + 0.6 * Math.sin(tSec * 3.1 + s);
      ctx.fillStyle = `rgba(255, 240, 200, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (s % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    // Rotating nested brass astrolabe rings
    const radii = [390, 310, 230, 145];
    for (let r = 0; r < radii.length; r++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tSec * (r % 2 === 0 ? 0.55 : -0.75) + r * 0.7);
      ctx.strokeStyle = r % 2 === 0 ? "#E6B85C" : "#C9933B";
      ctx.lineWidth = 10 - r * 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radii[r], 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (radii[r] - 24), Math.sin(a) * (radii[r] - 24));
        ctx.lineTo(Math.cos(a) * (radii[r] + 18), Math.sin(a) * (radii[r] + 18));
        ctx.stroke();
      }
      ctx.restore();
    }
    // Sweeping astrolabe alidade pointer
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tSec * 0.85);
    ctx.strokeStyle = "#FFF0B4";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-420, 0);
    ctx.lineTo(420, 0);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_date_palm_oasis_breeze") {
    fillSky(ctx, [
      [0, "#0A0E22"],
      [0.36, "#2C2446"],
      [0.64, "#BD6648"],
      [0.82, "#F5B864"],
      [1, "#0B242E"],
    ]);
    ctx.save();
    // Shimmering oasis lagoon
    ctx.fillStyle = "#103A4A";
    ctx.fillRect(0, 1280, W, H - 1280);
    for (let w = 0; w < 20; w++) {
      const span = W + 440;
      const u = ((((w * 120 + tSec * (120 + (w % 4) * 35)) % span) + span) % span) / span;
      const wx = u * span - 220;
      const wy = 1320 + (w % 6) * 95;
      ctx.fillStyle = `rgba(255, 206, 128, ${(0.36 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(wx, wy, 200, 12, 6);
      ctx.fill();
    }
    // Grounded sandy oasis shore banks on left & right framing the lagoon
    ctx.fillStyle = "#3E2C1E";
    ctx.beginPath();
    ctx.moveTo(0, 1345);
    ctx.quadraticCurveTo(210, 1340, 310, 1465);
    ctx.quadraticCurveTo(240, 1560, 0, 1595);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 1345);
    ctx.quadraticCurveTo(W - 210, 1340, W - 310, 1465);
    ctx.quadraticCurveTo(W - 240, 1560, W, 1595);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5C4029";
    ctx.beginPath();
    ctx.ellipse(145, 1455, 135, 32, 0.08, 0, Math.PI * 2);
    ctx.ellipse(W - 145, 1455, 135, 32, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Swaying date palm silhouettes grounded on left & right oasis banks
    for (const side of [-1, 1]) {
      const baseX = side === -1 ? 150 : W - 150;
      const sway = Math.sin(tSec * 2.0 + side) * 34;
      const topX = baseX - side * 110 + sway;
      const topY = 820;
      ctx.strokeStyle = "#141016";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(baseX, 1460);
      ctx.quadraticCurveTo(baseX - side * 30, 1120, topX, topY);
      ctx.stroke();
      // Fronds
      ctx.lineWidth = 12;
      for (let f = 0; f < 7; f++) {
        const ang = -Math.PI + (f / 6) * Math.PI * 1.4 + sway * 0.005;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(
          topX + Math.cos(ang) * 140,
          topY + Math.sin(ang) * 90 - 40,
          topX + Math.cos(ang) * 240,
          topY + Math.sin(ang) * 150 + 50,
        );
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_snowy_minaret_quiet") {
    fillSky(ctx, [
      [0, "#0A1224"],
      [0.42, "#1A2B48"],
      [0.75, "#365173"],
      [1, "#121E32"],
    ]);
    ctx.save();
    // Mosque dome & slender minaret with glowing amber arched windows
    ctx.fillStyle = "#18273E";
    ctx.beginPath();
    ctx.arc(380, 1440, 270, Math.PI, 0);
    ctx.lineTo(650, H);
    ctx.lineTo(110, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(720, 740, 110, 1180);
    ctx.beginPath();
    ctx.moveTo(720, 740);
    ctx.lineTo(775, 580);
    ctx.lineTo(830, 740);
    ctx.closePath();
    ctx.fill();

    // Warm sanctuary lantern light glowing from windows
    const winGlow = ctx.createRadialGradient(380, 1420, 18, 380, 1420, 260 * pulse);
    winGlow.addColorStop(0, "rgba(255, 224, 140, 0.72)");
    winGlow.addColorStop(1, "rgba(255, 224, 140, 0)");
    ctx.fillStyle = winGlow;
    ctx.beginPath();
    ctx.arc(380, 1420, 260 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Dense drifting winter snowfall (padded margins = zero screen-edge pop)
    ctx.fillStyle = "rgba(240, 248, 255, 0.85)";
    for (let i = 0; i < 75; i++) {
      const spanX = W + 40;
      const spanY = H + 40;
      const sx = ((((seeded01(seed, i * 3 + 1) * spanX + Math.sin(tSec * 1.4 + i) * 70 + tSec * 45) % spanX) + spanX) % spanX) - 20;
      const sy = ((((seeded01(seed, i * 3 + 2) * spanY + tSec * (170 + (i % 5) * 45)) % spanY) + spanY) % spanY) - 20;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + (i % 4) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_golden_wheat_wind") {
    fillSky(ctx, [
      [0, "#141022"],
      [0.36, "#4A2C34"],
      [0.64, "#D67B3E"],
      [0.84, "#FAD17A"],
      [1, "#4F3316"],
    ]);
    ctx.save();
    // Rolling golden wheat field ridges with animated bending stalks
    ctx.fillStyle = "#6B4518";
    ctx.fillRect(0, 1180, W, H - 1180);
    for (let row = 0; row < 5; row++) {
      const ry = 1220 + row * 145;
      const col = row % 2 === 0 ? "#E6AC42" : "#C98B2B";
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      for (let i = 0; i < 28; i++) {
        const bx = i * 42;
        const bend = Math.sin(tSec * 2.6 + i * 0.35 + row) * 46;
        ctx.beginPath();
        ctx.moveTo(bx, ry + 130);
        ctx.quadraticCurveTo(bx + bend * 0.5, ry + 45, bx + bend, ry - 40);
        ctx.stroke();
      }
    }
    // Sweeping sunlit wind ribbons across sky (span > W + 2*width = zero edge pop)
    for (let s = 0; s < 8; s++) {
      const span = W + 640;
      const sx = ((((s * 240 + tSec * 280) % span) + span) % span) - 320;
      const sy = 640 + s * 95;
      ctx.fillStyle = "rgba(255, 232, 162, 0.28)";
      ctx.beginPath();
      ctx.roundRect(sx, sy, 290, 14, 7);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_river_valley_sunrise") {
    fillSky(ctx, [
      [0, "#0A1024"],
      [0.34, "#24355B"],
      [0.62, "#C97552"],
      [0.82, "#FFE09A"],
      [1, "#12212E"],
    ]);
    ctx.save();
    // Mountain valley framing winding luminous golden river
    ctx.fillStyle = "#14202C";
    ctx.beginPath();
    ctx.moveTo(0, 820);
    ctx.lineTo(440, 1180);
    ctx.lineTo(0, 1680);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 800);
    ctx.lineTo(640, 1180);
    ctx.lineTo(W, 1680);
    ctx.closePath();
    ctx.fill();

    // Winding glowing sunrise river with moving current highlights
    const riverG = ctx.createLinearGradient(0, 1140, 0, H);
    riverG.addColorStop(0, "#FFE296");
    riverG.addColorStop(0.5, "#E08B52");
    riverG.addColorStop(1, "#204A68");
    ctx.fillStyle = riverG;
    ctx.beginPath();
    ctx.moveTo(470, 1140);
    ctx.bezierCurveTo(640, 1340, 260, 1580, 620, H);
    ctx.lineTo(360, H);
    ctx.bezierCurveTo(100, 1580, 500, 1340, 420, 1140);
    ctx.closePath();
    ctx.fill();

    // Flowing mist clouds sweeping valley (span > W + 2*rx = zero edge pop)
    for (let m = 0; m < 8; m++) {
      const span = W + 600;
      const mx = ((((m * 240 + tSec * (110 + (m % 3) * 35)) % span) + span) % span) - 300;
      const my = 960 + (m % 4) * 180;
      const mg = ctx.createRadialGradient(mx, my, 16, mx, my, 220);
      mg.addColorStop(0, "rgba(255, 236, 198, 0.44)");
      mg.addColorStop(1, "rgba(255, 236, 198, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, 260, 75, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_stone_arch_sea_cliffs") {
    fillSky(ctx, [
      [0, "#050B1C"],
      [0.38, "#10284A"],
      [0.64, "#2B5E8C"],
      [0.80, "#75A8CE"],
      [1, "#0A1E36"],
    ]);
    ctx.save();
    // Bright radiant moon shining cleanly through the coastal stone arch
    const moonG = ctx.createRadialGradient(W * 0.5, 1080, 22, W * 0.5, 1080, 310 * pulse);
    moonG.addColorStop(0, "rgba(255, 250, 224, 0.98)");
    moonG.addColorStop(0.32, "rgba(186, 228, 255, 0.52)");
    moonG.addColorStop(1, "rgba(186, 228, 255, 0)");
    ctx.fillStyle = moonG;
    ctx.beginPath();
    ctx.arc(W * 0.5, 1080, 310 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rolling turquoise-indigo waves with glistening white moonlit foam crests
    for (let w = 0; w < 5; w++) {
      const wy = 1230 + w * 135;
      ctx.fillStyle = w % 2 === 0 ? "#184E77" : "#103556";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const y = wy + Math.sin(x * 0.012 + tSec * (2.2 + w * 0.5) + w) * 28;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // White foam shimmer line along wave crest
      ctx.strokeStyle = "rgba(224, 246, 255, 0.45)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 220; x <= W - 220; x += 36) {
        const y = wy + Math.sin(x * 0.012 + tSec * (2.2 + w * 0.5) + w) * 28;
        if (x === 220) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Symmetrical natural coastal stone arch framing the moon & glowing sea
    ctx.fillStyle = "#08101A";
    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.quadraticCurveTo(W * 0.5, 620, W, 740);
    ctx.lineTo(W, H);
    ctx.lineTo(W - 190, H);
    ctx.lineTo(W - 210, 1280);
    ctx.arc(W * 0.5, 1280, 330, 0, Math.PI, true);
    ctx.lineTo(190, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_celestial_eclipse_halo") {
    fillSky(ctx, [
      [0, "#04050E"],
      [0.5, "#0B0E22"],
      [1, "#050610"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1040;
    // Rotating corona filaments
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tSec * 0.45);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const len = 320 + Math.sin(tSec * 3.2 + i * 1.4) * 110;
      const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
      g.addColorStop(0, "rgba(255, 224, 136, 0.72)");
      g.addColorStop(1, "rgba(255, 172, 72, 0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 170, Math.sin(a) * 170);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();

    // Glowing corona ring & obsidian eclipse disc
    const glow = ctx.createRadialGradient(cx, cy, 155, cx, cy, 340 * pulse);
    glow.addColorStop(0, "rgba(255, 246, 206, 0.96)");
    glow.addColorStop(0.3, "rgba(248, 178, 72, 0.48)");
    glow.addColorStop(1, "rgba(248, 178, 72, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 340 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#04050C";
    ctx.beginPath();
    ctx.arc(cx, cy, 172, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_autumn_sanctuary_path") {
    fillSky(ctx, [
      [0, "#120D14"],
      [0.36, "#3D2124"],
      [0.7, "#A4532D"],
      [1, "#2A1610"],
    ]);
    ctx.save();
    // Perspective warm stone sanctuary walkway
    ctx.fillStyle = "#4A2E20";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 100, 960);
    ctx.lineTo(W * 0.5 + 100, 960);
    ctx.lineTo(W * 0.5 + 480, H);
    ctx.lineTo(W * 0.5 - 480, H);
    ctx.closePath();
    ctx.fill();

    // Sweeping stream of golden & crimson autumn leaves across scene (padded margins = zero edge pop)
    for (let l = 0; l < 44; l++) {
      const spanX = W + 300;
      const spanY = H + 120;
      const lx = ((((seeded01(seed, l * 3 + 1) * spanX + tSec * (180 + (l % 5) * 45)) % spanX) + spanX) % spanX) - 150;
      const ly = ((((seeded01(seed, l * 3 + 2) * spanY + Math.sin(tSec * 2 + l) * 65 + tSec * 90) % spanY) + spanY) % spanY) - 60;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tSec * 2.2 + l);
      ctx.fillStyle = l % 3 === 0 ? "#F4B44C" : l % 3 === 1 ? "#D95D39" : "#E88B38";
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_underground_spring_cavern") {
    fillSky(ctx, [
      [0, "#050E12"],
      [0.4, "#0C252E"],
      [0.72, "#154D57"],
      [1, "#071E24"],
    ]);
    ctx.save();
    // Luminous turquoise subterranean cavern pool
    const pool = ctx.createRadialGradient(W * 0.5, 1460, 40, W * 0.5, 1460, 560 * pulse);
    pool.addColorStop(0, "rgba(130, 250, 238, 0.82)");
    pool.addColorStop(0.55, "rgba(32, 162, 174, 0.42)");
    pool.addColorStop(1, "rgba(10, 48, 56, 0)");
    ctx.fillStyle = pool;
    ctx.fillRect(0, 920, W, 1000);

    // Falling illuminated silver water curtain from cavern ceiling (smooth vertical edge fade)
    for (let i = 0; i < 18; i++) {
      const wx = 340 + i * 24;
      const uY = ((((tSec * (420 + (i % 4) * 80) + i * 80) % 900) + 900) % 900) / 900;
      const wy = 560 + uY * 900;
      const wfFade = Math.sin(uY * Math.PI);
      ctx.fillStyle = `rgba(210, 255, 252, ${(0.62 * wfFade).toFixed(3)})`;
      ctx.fillRect(wx, wy, 10, 95);
    }

    // Expanding ripples across cavern pool (smooth onset & decay)
    for (let r = 0; r < 6; r++) {
      const prog = (((tSec * 0.68 + r / 6) % 1) + 1) % 1;
      const ripEnv = Math.sin(Math.min(1, prog / 0.14) * Math.PI * 0.5) * (1 - prog);
      ctx.strokeStyle = `rgba(212, 255, 250, ${(ripEnv * 0.72).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1460, 50 + prog * 410, 24 + prog * 165, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_meteor_night") {
    fillSky(ctx, [
      [0, "#040714"],
      [0.45, "#0B1633"],
      [0.78, "#1A2C54"],
      [1, "#0B101E"],
    ]);
    ctx.save();
    // Gently breathing midnight celestial aurora/nebula band gliding above desert horizon
    for (let b = 0; b < 3; b++) {
      const bx = W * (0.28 + b * 0.24) + Math.sin(tSec * (0.55 + b * 0.14) + b * 1.9) * 140;
      const by = 680 + b * 165 + Math.cos(tSec * (0.48 + b * 0.12) + b) * 55;
      const br = 310 + b * 55;
      const neb = ctx.createRadialGradient(bx, by, 18, bx, by, br);
      neb.addColorStop(0, b === 1 ? "rgba(255, 224, 152, 0.16)" : "rgba(116, 178, 255, 0.18)");
      neb.addColorStop(0.55, "rgba(74, 128, 214, 0.08)");
      neb.addColorStop(1, "rgba(10, 20, 44, 0)");
      ctx.fillStyle = neb;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle twinkling desert starfield (C∞ sine twinkle)
    for (let st = 0; st < 28; st++) {
      const stx = ((st * 197 + 83) % (W - 80)) + 40;
      const sty = 440 + ((st * 149 + 61) % 780);
      const tw = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(tSec * (1.6 + (st % 5) * 0.45) + st * 1.7));
      ctx.fillStyle = `rgba(232, 244, 255, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(stx, sty, 1.6 + (st % 3) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    // Diagonal blazing shooting stars streaking across midnight desert sky (smooth entry/exit fade, 0 tail pop)
    ctx.lineCap = "round";
    for (let m = 0; m < 10; m++) {
      const cycle = (((tSec * (0.65 + (m % 3) * 0.22) + m * 0.37) % 1) + 1) % 1;
      const sx = W * 1.15 - cycle * (W * 1.5);
      const sy = 440 + (m % 5) * 140 + cycle * 440;
      const mFade = Math.sin(cycle * Math.PI);
      const outerGrad = ctx.createLinearGradient(sx, sy, sx + 260, sy - 112);
      outerGrad.addColorStop(0, `rgba(180, 222, 255, ${(0.34 * mFade).toFixed(3)})`);
      outerGrad.addColorStop(1, "rgba(130, 195, 255, 0)");
      ctx.strokeStyle = outerGrad;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 260, sy - 112);
      ctx.stroke();

      const grad = ctx.createLinearGradient(sx, sy, sx + 220, sy - 95);
      grad.addColorStop(0, `rgba(255, 248, 210, ${(0.95 * mFade).toFixed(3)})`);
      grad.addColorStop(1, "rgba(130, 195, 255, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 220, sy - 95);
      ctx.stroke();

      // Luminous meteor head bloom
      const headHalo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34);
      headHalo.addColorStop(0, `rgba(255, 252, 232, ${(0.88 * mFade).toFixed(3)})`);
      headHalo.addColorStop(0.45, `rgba(255, 218, 138, ${(0.34 * mFade).toFixed(3)})`);
      headHalo.addColorStop(1, "rgba(130, 195, 255, 0)");
      ctx.fillStyle = headHalo;
      ctx.beginPath();
      ctx.arc(sx, sy, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting cool silver-indigo canyon mist ribbon above mesa silhouettes (overscan + sine fade = 0% wrap pop)
    for (let f = 0; f < 5; f++) {
      const span = W + 760;
      const fu = (((f * 240 + tSec * (62 + (f % 3) * 22)) / span) % 1 + 1) % 1;
      const fx = fu * span - 380;
      const fy = 1280 + (f % 3) * 58 + Math.sin(tSec * 0.9 + f) * 16;
      const mistA = 0.24 * Math.sin(fu * Math.PI);
      if (mistA < 0.004) continue;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(2.5, 0.55);
      const mg = ctx.createRadialGradient(0, 0, 10, 0, 0, 145);
      mg.addColorStop(0, `rgba(148, 198, 246, ${mistA.toFixed(3)})`);
      mg.addColorStop(1, "rgba(148, 198, 246, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, 145, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Dark desert canyon mesas silhouette
    ctx.fillStyle = "#080B14";
    ctx.beginPath();
    ctx.moveTo(0, 1500);
    ctx.lineTo(180, 1340);
    ctx.lineTo(380, 1340);
    ctx.lineTo(440, 1490);
    ctx.lineTo(680, 1480);
    ctx.lineTo(740, 1290);
    ctx.lineTo(960, 1290);
    ctx.lineTo(W, 1480);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Soft silver-gold nocturnal canyon mist wisps drifting smoothly across foreground
    const wispSpan = W + 420;
    for (let w = 0; w < 5; w++) {
      const wrapped = (((w * 265 + tSec * (54 + (w % 3) * 18)) % wispSpan) + wispSpan) % wispSpan;
      const uW = wrapped / wispSpan;
      const wFade = Math.sin(uW * Math.PI);
      const wx = wrapped - 210;
      const wy = 1480 + (w % 3) * 115 + Math.sin(tSec * 1.4 + w * 1.7) * 18;
      const wg = ctx.createRadialGradient(wx, wy, 10, wx, wy, 190);
      wg.addColorStop(0, `rgba(176, 206, 248, ${(0.14 * wFade).toFixed(3)})`);
      wg.addColorStop(1, "rgba(176, 206, 248, 0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.ellipse(wx, wy, 190, 44, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_wooden_pier_calm_lake") {
    fillSky(ctx, [
      [0, "#0B1022"],
      [0.36, "#2C284B"],
      [0.58, "#D4845C"],
      [0.64, "#F8C97E"],
      [1, "#102034"],
    ]);
    ctx.save();
    // Shimmering twilight lake reflections
    ctx.fillStyle = "#162A42";
    ctx.fillRect(0, 1120, W, H - 1120);
    for (let b = 0; b < 22; b++) {
      const frac = b / 22;
      const by = 1135 + frac * 760;
      const bw = 200 + frac * 540 + Math.sin(tSec * 3.1 + b) * 70;
      ctx.fillStyle = `rgba(255, 212, 138, ${(0.36 - frac * 0.16).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(W * 0.5 - bw * 0.5 + Math.sin(tSec * 2 + b) * 35, by, bw, 12, 6);
      ctx.fill();
    }
    // Symmetrical cedar sanctuary pier receding toward horizon
    ctx.fillStyle = "#1C1412";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 45, 1140);
    ctx.lineTo(W * 0.5 + 45, 1140);
    ctx.lineTo(W * 0.5 + 310, H);
    ctx.lineTo(W * 0.5 - 310, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_courtyard_trellis_shadows") {
    fillSky(ctx, [
      [0, "#1C1410"],
      [0.45, "#4A3424"],
      [0.85, "#875F3C"],
      [1, "#2A1C14"],
    ]);
    ctx.save();
    // Sliding carved geometric mashrabiya sunlit diamond projections
    const shiftX = Math.sin(tSec * 0.95) * 140;
    const shiftY = Math.cos(tSec * 0.7) * 90;
    ctx.fillStyle = "rgba(255, 224, 146, 0.44)";
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        const cx = 110 + c * 220 + (r % 2) * 110 + shiftX;
        const cy = 540 + r * 185 + shiftY;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 68);
        ctx.lineTo(cx + 68, cy);
        ctx.lineTo(cx, cy + 68);
        ctx.lineTo(cx - 68, cy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_misty_cliff_waterfall_twin") {
    fillSky(ctx, [
      [0, "#0A0E1E"],
      [0.38, "#1E2642"],
      [0.72, "#464F72"],
      [1, "#121A2C"],
    ]);
    ctx.save();
    // Towering dark alpine cliff wall crowning & framing both waterfalls
    ctx.fillStyle = "#101628";
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.lineTo(180, 560);
    ctx.lineTo(540, 590);
    ctx.lineTo(880, 540);
    ctx.lineTo(W, 610);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Twin glowing silver waterfalls plunging down cliff face (sine fade = zero mid-cliff teleport)
    for (const wx of [250, 690]) {
      ctx.fillStyle = "#9CD9E8";
      ctx.beginPath();
      ctx.roundRect(wx, 585, 140, 960, 18);
      ctx.fill();
      for (let f = 0; f < 14; f++) {
        const u = ((((f * 75 + tSec * (410 + (f % 3) * 85)) % 920) + 920) % 920) / 920;
        const fy = 595 + u * 920;
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.72 * Math.sin(u * Math.PI)).toFixed(3)})`;
        ctx.fillRect(wx + 12 + (f % 4) * 30, fy, 16, Math.min(70, 1540 - fy));
      }
    }
    // Soft feathered lavender-silver mist clouds across gorge base (span > W + 2*286px = zero edge pop)
    for (let m = 0; m < 9; m++) {
      const span = W + 640;
      const mx = ((((m * 190 + tSec * (95 + (m % 3) * 35)) % span) + span) % span) - 320;
      const my = 1490 + (m % 3) * 90;
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(2.2, 0.75);
      const mg = ctx.createRadialGradient(0, 0, 14, 0, 0, 130);
      mg.addColorStop(0, "rgba(224, 236, 255, 0.56)");
      mg.addColorStop(1, "rgba(224, 236, 255, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sandstone_pillars_dusk") {
    fillSky(ctx, [
      [0, "#140E1A"],
      [0.36, "#4D2832"],
      [0.68, "#D47C4A"],
      [1, "#2A1814"],
    ]);
    ctx.save();
    // Upper carved sandstone colonnade lintel frieze + full-height fluted pillars
    ctx.fillStyle = "#241412";
    ctx.fillRect(0, 440, W, 62);
    ctx.fillStyle = "#E8A65C";
    ctx.fillRect(0, 496, W, 8);

    for (let i = 0; i < 4; i++) {
      const px = 70 + i * 280;
      ctx.fillStyle = i % 2 === 0 ? "#4D2E20" : "#3A2117";
      ctx.fillRect(px, 504, 118, 1080);
      // Carved capital & base plinth
      ctx.fillRect(px - 18, 504, 154, 34);
      ctx.fillRect(px - 22, 1540, 162, 46);
      // Warm sunset rim highlight
      ctx.fillStyle = "#F5BA68";
      ctx.fillRect(px + 106, 504, 12, 1080);
    }
    ctx.fillStyle = "#22130E";
    ctx.fillRect(0, 1580, W, H - 1580);

    // Seamless golden dusk mist ribbons (span > W + 2*325px scaled radius = zero edge pop)
    for (let m = 0; m < 8; m++) {
      const span = W + 720;
      const mx = ((((m * 240 + tSec * (135 + (m % 3) * 40)) % span) + span) % span) - 360;
      const my = 920 + (m % 4) * 190;
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(2.6, 0.65);
      const mg = ctx.createRadialGradient(0, 0, 12, 0, 0, 125);
      mg.addColorStop(0, "rgba(255, 204, 126, 0.36)");
      mg.addColorStop(1, "rgba(255, 204, 126, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, 125, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_night_lantern_courtyard_arch") {
    fillSky(ctx, [
      [0, "#070914"],
      [0.45, "#11172A"],
      [0.82, "#241E1C"],
      [1, "#0A090E"],
    ]);
    ctx.save();
    const sway = Math.sin(tSec * 1.9) * 58;
    const lx = W * 0.5 + sway;
    const ly = 1040;
    // Hanging chain & glowing pierced brass lantern
    ctx.strokeStyle = "#B8863B";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 420);
    ctx.lineTo(lx, ly - 120);
    ctx.stroke();

    const halo = ctx.createRadialGradient(lx, ly, 20, lx, ly, 460 * pulse);
    halo.addColorStop(0, "rgba(255, 232, 148, 0.85)");
    halo.addColorStop(0.45, "rgba(235, 156, 62, 0.34)");
    halo.addColorStop(1, "rgba(235, 156, 62, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, ly, 460 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Projected orbiting starlight dots cast by lantern perforations
    for (let d = 0; d < 28; d++) {
      const a = (d / 28) * Math.PI * 2 + tSec * 0.45;
      const dist = 240 + (d % 4) * 95;
      const dx = lx + Math.cos(a) * dist;
      const dy = ly + Math.sin(a) * dist * 1.15;
      ctx.fillStyle = "rgba(255, 236, 168, 0.65)";
      ctx.beginPath();
      ctx.arc(dx, dy, 6 + (d % 3) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#2A1B0E";
    ctx.beginPath();
    ctx.roundRect(lx - 58, ly - 110, 116, 210, 26);
    ctx.fill();
    ctx.fillStyle = "#FFE694";
    ctx.beginPath();
    ctx.roundRect(lx - 34, ly - 80, 68, 146, 14);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_bamboo_grove_wind_light") {
    fillSky(ctx, [
      [0, "#071412"],
      [0.42, "#123228"],
      [0.75, "#245C44"],
      [1, "#0B1F19"],
    ]);
    ctx.save();
    // Soft diagonal sunlit morning shafts fading smoothly from y=0
    for (let r = 0; r < 4; r++) {
      const shift = Math.sin(tSec * 0.9 + r) * 140;
      const rg = ctx.createLinearGradient(120 + r * 240 + shift, 0, 320 + r * 240 + shift, H);
      rg.addColorStop(0, "rgba(232, 255, 198, 0)");
      rg.addColorStop(0.32, "rgba(232, 255, 198, 0.30)");
      rg.addColorStop(1, "rgba(232, 255, 198, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(60 + r * 240 + shift, 0);
      ctx.lineTo(220 + r * 240 + shift, 0);
      ctx.lineTo(440 + r * 220 + shift, H);
      ctx.lineTo(180 + r * 220 + shift, H);
      ctx.closePath();
      ctx.fill();
    }
    // Full-height swaying emerald bamboo stalks extending cleanly past top edge + delicate leaf clusters
    for (let i = 0; i < 12; i++) {
      const bx = 45 + i * 94;
      const bend = Math.sin(tSec * 1.8 + i * 0.55) * 52;
      ctx.strokeStyle = i % 2 === 0 ? "#0B291E" : "#184A36";
      ctx.lineWidth = 22 + (i % 3) * 8;
      ctx.beginPath();
      ctx.moveTo(bx, H);
      ctx.quadraticCurveTo(bx + bend * 0.5, 980, bx + bend, -40);
      ctx.stroke();

      // Bamboo joint nodes & delicate leaf sprays
      ctx.fillStyle = "#2E6F52";
      for (let n = 0; n < 3; n++) {
        const ny = 680 + n * 340 + (i % 3) * 60;
        const nx = bx + bend * (1 - ny / H);
        ctx.beginPath();
        ctx.ellipse(nx + 28, ny, 34, 9, -0.35 + bend * 0.004, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(nx - 26, ny + 26, 30, 8, 0.4 + bend * 0.004, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Soft dark top safe-zone wash so captions pop cleanly over canopy
    const topWash = ctx.createLinearGradient(0, 0, 0, 520);
    topWash.addColorStop(0, "rgba(5, 14, 12, 0.92)");
    topWash.addColorStop(1, "rgba(5, 14, 12, 0)");
    ctx.fillStyle = topWash;
    ctx.fillRect(0, 0, W, 520);
    ctx.restore();
    return;
  }

  if (worldId === "sabr_crystal_glacier_dawn") {
    fillSky(ctx, [
      [0, "#0A1024"],
      [0.36, "#2C2E5A"],
      [0.64, "#A65A78"],
      [0.82, "#F6B884"],
      [1, "#122B42"],
    ]);
    ctx.save();
    // Faceted glowing turquoise glacier ridges
    const cols = ["#1B5A7A", "#2C82A6", "#103D58"];
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = cols[p];
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(210 + p * 80, 1080 + p * 120);
      ctx.lineTo(540, 1280 + p * 100);
      ctx.lineTo(840 - p * 60, 1020 + p * 140);
      ctx.lineTo(W, 1340 + p * 90);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    // Streaming spindrift snow plumes across glacial crests (span > W + 2*260 = zero edge pop)
    for (let s = 0; s < 16; s++) {
      const span = W + 600;
      const sx = ((((s * 165 + tSec * (320 + (s % 4) * 70)) % span) + span) % span) - 300;
      const sy = 940 + (s % 5) * 160;
      ctx.fillStyle = "rgba(235, 250, 255, 0.45)";
      ctx.beginPath();
      ctx.roundRect(sx, sy, 260, 16, 8);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_olive_grove_hillside") {
    fillSky(ctx, [
      [0, "#0E1622"],
      [0.38, "#293E4A"],
      [0.68, "#A88C5C"],
      [1, "#1E2B1E"],
    ]);
    ctx.save();
    // Terraced Mediterranean sunlit olive hills
    const hillCols = ["#3F5A3C", "#2D452D", "#1E3120"];
    for (let h = 0; h < 3; h++) {
      const by = 1140 + h * 210;
      ctx.fillStyle = hillCols[h];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const y = by + Math.sin(x * 0.0045 + h * 1.9 + tSec * 0.35) * 68;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    // Rolling golden sunlit cloud-gap bands sweeping across hillside (span > W + 2*310px = zero edge pop)
    for (let c = 0; c < 6; c++) {
      const span = W + 700;
      const cx = ((((c * 290 + tSec * (145 + (c % 3) * 35)) % span) + span) % span) - 350;
      const cy = 940 + c * 145;
      const cg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 260);
      cg.addColorStop(0, "rgba(255, 232, 162, 0.42)");
      cg.addColorStop(1, "rgba(255, 232, 162, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 310, 88, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ancient_sundial_sand") {
    fillSky(ctx, [
      [0, "#101220"],
      [0.36, "#3A2C34"],
      [0.68, "#CF8444"],
      [1, "#4A2A14"],
    ]);
    ctx.save();
    const cx = W * 0.5;
    const cy = 1320;
    // Carved stone sundial rim & dial face with engraved bronze hour ticks
    ctx.fillStyle = "#8C6338";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 404, 188, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E2C89C";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 386, 176, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8C6338";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 344, 152, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Engraved 12-hour radial dial ticks
    ctx.strokeStyle = "#6E4A24";
    ctx.lineWidth = 6;
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 280, cy + Math.sin(a) * 124);
      ctx.lineTo(cx + Math.cos(a) * 336, cy + Math.sin(a) * 148);
      ctx.stroke();
    }

    // Sweeping shadow cast by bronze gnomon fin
    const ang = -Math.PI * 0.8 + progress01 * Math.PI * 0.65 + Math.sin(tSec * 0.9) * 0.35;
    ctx.strokeStyle = "rgba(42, 24, 14, 0.72)";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 320, cy + Math.sin(ang) * 140);
    ctx.stroke();

    // Sculpted bronze triangular gnomon rising at center
    ctx.fillStyle = "#A46B2E";
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 10);
    ctx.lineTo(cx + 18, cy + 10);
    ctx.lineTo(cx, cy - 175);
    ctx.closePath();
    ctx.fill();

    // Streaming wind-blown golden sand veils (span > W + 2*290px = zero edge pop)
    for (let s = 0; s < 14; s++) {
      const span = W + 640;
      const sx = ((((s * 170 + tSec * 310) % span) + span) % span) - 320;
      const sy = 900 + (s % 5) * 190;
      ctx.fillStyle = "rgba(255, 224, 152, 0.42)";
      ctx.beginPath();
      ctx.roundRect(sx, sy, 290, 16, 8);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_marble_colonnade_reflection") {
    fillSky(ctx, [
      [0, "#0A101E"],
      [0.42, "#1A2B44"],
      [0.72, "#2D496A"],
      [1, "#0C1A2B"],
    ]);
    ctx.save();
    // Marble terrace ground flanking central reflecting pool
    ctx.fillStyle = "#18283B";
    ctx.fillRect(0, 1080, W, H - 1080);

    // Lit marble reflecting pool at center with symmetrical flowing shimmer
    ctx.fillStyle = "#163654";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 120, 1080);
    ctx.lineTo(W * 0.5 + 120, 1080);
    ctx.lineTo(W * 0.5 + 390, H);
    ctx.lineTo(W * 0.5 - 390, H);
    ctx.closePath();
    ctx.fill();

    for (let r = 0; r < 18; r++) {
      const frac = r / 18;
      const ry = 1100 + frac * 780;
      const rw = 140 + frac * 480 + Math.sin(tSec * 3.0 + r) * 55;
      ctx.fillStyle = r % 2 === 0 ? "rgba(255, 228, 156, 0.42)" : "rgba(162, 220, 250, 0.34)";
      ctx.beginPath();
      ctx.roundRect(W * 0.5 - rw * 0.5, ry, rw, 12 + frac * 10, 6);
      ctx.fill();
    }

    // Flanking white marble colonnade pillars crowned with connecting cornices & warm lantern sconces
    for (const side of [-1, 1]) {
      // Connecting arch cornice beam receding in perspective
      ctx.fillStyle = "#C6D3E0";
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + side * 145, 760);
      ctx.lineTo(W * 0.5 + side * 520, 560);
      ctx.lineTo(W * 0.5 + side * 520, 625);
      ctx.lineTo(W * 0.5 + side * 145, 800);
      ctx.closePath();
      ctx.fill();

      for (let c = 0; c < 4; c++) {
        const d = c / 3;
        const px = W * 0.5 + side * (165 + d * 320);
        const pw = 34 + d * 42;
        const topY = 785 - d * 175;
        const botY = 1120 + d * 680;
        ctx.fillStyle = "#DCE4EC";
        ctx.fillRect(px - pw * 0.5, topY, pw, botY - topY);
        ctx.fillStyle = "#B8C6D4";
        ctx.fillRect(px - pw * 0.7, topY, pw * 1.4, 22);
        // Warm brass lantern glow hanging inside each colonnade bay
        const lg = ctx.createRadialGradient(px, topY + 75, 4, px, topY + 75, 58 + d * 28);
        lg.addColorStop(0, "rgba(255, 232, 152, 0.85)");
        lg.addColorStop(1, "rgba(255, 232, 152, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(px, topY + 75, 58 + d * 28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // Default: sabr_twilight_ridge_beacons — high mountain ridge under sweeping twilight clouds with distant pulsing beacons
  fillSky(ctx, [
    [0, "#0A0918"],
    [0.36, "#2D1C42"],
    [0.64, "#9A4252"],
    [0.84, "#EA9B5C"],
    [1, "#14101C"],
  ]);
  ctx.save();
  for (let c = 0; c < 9; c++) {
    const span = W + 700;
    const cx = ((((c * 240 + tSec * (115 + (c % 3) * 35)) % span) + span) % span) - 350;
    const cy = 560 + (c % 4) * 165;
    const cg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 260);
    cg.addColorStop(0, "rgba(255, 198, 134, 0.42)");
    cg.addColorStop(1, "rgba(255, 198, 134, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 310, 76, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#100D18";
  ctx.beginPath();
  ctx.moveTo(0, 1420);
  ctx.lineTo(260, 1220);
  ctx.lineTo(540, 1350);
  ctx.lineTo(820, 1180);
  ctx.lineTo(W, 1380);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  for (const [bx, by] of [
    [260, 1210],
    [540, 1340],
    [820, 1170],
  ]) {
    const r = 64 + 28 * Math.sin(tSec * 3.8 + bx);
    const g = ctx.createRadialGradient(bx, by, 6, bx, by, r * pulse);
    g.addColorStop(0, "rgba(255, 242, 178, 0.96)");
    g.addColorStop(1, "rgba(255, 180, 78, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
