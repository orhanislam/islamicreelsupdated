/**
 * SABR 2D EXTENDED LIVING WORLDS (+8 Signature 60fps Salafi Halal Worlds)
 *
 * 100% deterministic (zero Math.random()), 100% inanimate sacred-safe worlds
 * (zero faces, zero animals/birds/insects, dark top safe-zone band y=0..460 for crisp captions).
 */

const W = 1080;
const H = 1920;

export type Sabr2DExtendedWorldId =
  | "sabr_rain_window_contemplation"
  | "sabr_oasis_reflection_mirror"
  | "sabr_ancient_library_scrolls"
  | "sabr_bridge_over_mist_valley"
  | "sabr_lighthouse_dark_sea"
  | "sabr_cedar_roots_storm"
  | "sabr_starry_compass_dunes"
  | "sabr_candle_to_dawn_arch";

export const EXTENDED_SABR_2D_WORLDS: readonly Sabr2DExtendedWorldId[] = [
  "sabr_rain_window_contemplation",
  "sabr_oasis_reflection_mirror",
  "sabr_ancient_library_scrolls",
  "sabr_bridge_over_mist_valley",
  "sabr_lighthouse_dark_sea",
  "sabr_cedar_roots_storm",
  "sabr_starry_compass_dunes",
  "sabr_candle_to_dawn_arch",
] as const;

export function isExtendedSabr2DWorld(id: string): id is Sabr2DExtendedWorldId {
  return (EXTENDED_SABR_2D_WORLDS as readonly string[]).includes(id);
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

export function renderExtendedSabr2DWorld(
  ctx: any,
  worldId: Sabr2DExtendedWorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 17,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  if (worldId === "sabr_rain_window_contemplation") {
    // Deep stormy cobalt exterior seen through a warm candlelit pointed stained-arch window
    fillSky(ctx, [
      [0, "#08101E"],
      [0.45, "#152842"],
      [0.75, "#23405E"],
      [1, "#0B121D"],
    ]);

    // Distant blue rain streaks outside window
    ctx.save();
    ctx.strokeStyle = "rgba(170, 210, 245, 0.28)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 42; i++) {
      const rx = seeded01(seed, i * 3 + 1) * W;
      const ry = ((seeded01(seed, i * 3 + 2) * H + tSec * (540 + (i % 5) * 90)) % (H + 180)) - 90;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 58);
      ctx.stroke();
    }
    ctx.restore();

    // Warm interior stone wall framing the glowing pointed arch window (counter-clockwise cutout)
    ctx.save();
    ctx.fillStyle = "#141118";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    // Inner pointed arch subpath (reversing direction guarantees hole in nonzero AND evenodd!)
    const cx = W * 0.5;
    const baseY = 1440;
    const halfW = 340;
    const archH = 860;
    const topY = baseY - archH;
    const shoulderY = topY + archH * 0.36;
    ctx.moveTo(cx + halfW, baseY);
    ctx.lineTo(cx + halfW, shoulderY);
    ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx, topY);
    ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx - halfW, shoulderY);
    ctx.lineTo(cx - halfW, baseY);
    ctx.closePath();
    ctx.fill("evenodd");

    // Warm amber interior windowsill glow
    const sillGlow = ctx.createRadialGradient(W * 0.5, 1430, 30, W * 0.5, 1430, 420 * pulse);
    sillGlow.addColorStop(0, "rgba(255, 198, 108, 0.48)");
    sillGlow.addColorStop(0.55, "rgba(218, 134, 58, 0.14)");
    sillGlow.addColorStop(1, "rgba(218, 134, 58, 0)");
    ctx.fillStyle = sillGlow;
    ctx.fillRect(0, 1000, W, 860);

    // Lattice mullions inside arch
    ctx.strokeStyle = "rgba(28, 22, 32, 0.85)";
    ctx.lineWidth = 10;
    drawPointedArchPath(ctx, W * 0.5, 1440, 340, 860);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 580);
    ctx.lineTo(W * 0.5, 1440);
    ctx.moveTo(W * 0.5 - 340, 1020);
    ctx.lineTo(W * 0.5 + 340, 1020);
    ctx.moveTo(W * 0.5 - 340, 1230);
    ctx.lineTo(W * 0.5 + 340, 1230);
    ctx.stroke();

    // Slow glass droplets sliding down the panes
    for (let i = 0; i < 20; i++) {
      const dx = W * 0.5 + (seeded01(seed + 4, i * 2) - 0.5) * 600;
      const dy = 660 + ((seeded01(seed + 4, i * 2 + 1) * 760 + tSec * (24 + (i % 4) * 10)) % 760);
      ctx.fillStyle = "rgba(220, 238, 255, 0.45)";
      ctx.beginPath();
      ctx.ellipse(dx, dy, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Simple pillar candle on stone sill
    ctx.fillStyle = "#2A2029";
    ctx.fillRect(140, 1435, 800, 48);
    ctx.fillStyle = "#EBD9B7";
    ctx.fillRect(W * 0.5 - 24, 1345, 48, 92);
    const flicker = Math.sin(tSec * 9.5) * 3;
    ctx.fillStyle = "#FFD978";
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + flicker * 0.4, 1326, 11, 22 + flicker * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_oasis_reflection_mirror") {
    // Serene nocturnal desert oasis with starry sky mirrored across rippling water
    fillSky(ctx, [
      [0, "#050B1A"],
      [0.36, "#0F2442"],
      [0.58, "#1F445C"],
      [0.62, "#132B3D"],
      [1, "#06101B"],
    ]);

    // Stars in upper sky & mirrored softly in lower water
    for (let i = 0; i < 55; i++) {
      const sx = seeded01(seed + 1, i * 3) * W;
      const sy = 60 + seeded01(seed + 1, i * 3 + 1) * 900;
      const tw = 0.45 + 0.55 * Math.sin(tSec * 2.2 + i * 1.7);
      const r = 1.4 + seeded01(seed + 1, i * 3 + 2) * 2.4;
      ctx.fillStyle = `rgba(255, 244, 214, ${(tw * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      // Mirror reflection below horizon (y=1140)
      const my = 1140 + (1140 - sy) * 0.68;
      if (my < H - 40) {
        const waveX = Math.sin(tSec * 2.1 + my * 0.04) * 8;
        ctx.fillStyle = `rgba(248, 226, 174, ${(tw * 0.28).toFixed(3)})`;
        ctx.fillRect(sx + waveX - r * 2, my, r * 4, 2);
      }
    }

    // Horizon dunes silhouette
    ctx.fillStyle = "#0A1726";
    ctx.beginPath();
    ctx.moveTo(0, 1140);
    ctx.quadraticCurveTo(260, 1045, 520, 1110);
    ctx.quadraticCurveTo(820, 1020, W, 1125);
    ctx.lineTo(W, 1160);
    ctx.lineTo(0, 1160);
    ctx.closePath();
    ctx.fill();

    // Animated moonlit water shimmer bands & drifting turquoise aurora glow across the oasis
    const moonX = W * 0.5 + Math.sin(tSec * 0.55) * 95;
    const moonGlow = ctx.createRadialGradient(moonX, 820, 18, moonX, 820, 340 * pulse);
    moonGlow.addColorStop(0, "rgba(255, 240, 188, 0.72)");
    moonGlow.addColorStop(0.45, "rgba(110, 210, 200, 0.24)");
    moonGlow.addColorStop(1, "rgba(110, 210, 200, 0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 480, W, 680);

    for (let row = 0; row < 16; row++) {
      const wy = 1175 + row * 44;
      const shift = Math.sin(tSec * (2.2 + row * 0.14) + row * 1.1) * (85 + row * 12);
      const bandW = 240 + (row % 4) * 95;
      ctx.fillStyle = row % 2 === 0 ? "rgba(248, 224, 152, 0.22)" : "rgba(112, 206, 220, 0.18)";
      ctx.beginPath();
      ctx.roundRect(W * 0.5 + shift - bandW * 0.5, wy, bandW, 14, 7);
      ctx.fill();
    }

    // Expanding concentric golden-silver water ripples in center of oasis
    ctx.save();
    for (let k = 0; k < 6; k++) {
      const phase = (tSec * 0.45 + k / 6) % 1;
      const rx = 50 + phase * 480;
      const ry = 18 + phase * 145;
      ctx.strokeStyle = `rgba(243, 213, 134, ${((1 - phase) * 0.58).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1420, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ancient_library_scrolls") {
    // Tall classical Islamic library hall with wooden shelving, glowing scroll, and diagonal sunbeam
    fillSky(ctx, [
      [0, "#100B09"],
      [0.45, "#231712"],
      [0.85, "#332219"],
      [1, "#120B08"],
    ]);

    // Wooden shelves on left and right
    ctx.fillStyle = "#1B110D";
    ctx.fillRect(0, 360, 210, 1360);
    ctx.fillRect(W - 210, 360, 210, 1360);
    ctx.fillStyle = "#3E291D";
    for (let y = 440; y < 1660; y += 135) {
      ctx.fillRect(0, y, 210, 14);
      ctx.fillRect(W - 210, y, 210, 14);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = b % 2 === 0 ? "#5C3D28" : "#2D423A";
        ctx.fillRect(22 + b * 34, y - 82, 24, 82);
        ctx.fillRect(W - 190 + b * 34, y - 78, 24, 78);
      }
      ctx.fillStyle = "#3E291D";
    }

    // Warm diagonal sunlight shaft descending onto carved reading desk
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const beam = ctx.createLinearGradient(160, 420, 740, 1480);
    beam.addColorStop(0, "rgba(255, 226, 152, 0.28)");
    beam.addColorStop(0.65, "rgba(243, 198, 108, 0.14)");
    beam.addColorStop(1, "rgba(243, 198, 108, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(210, 420);
    ctx.lineTo(520, 420);
    ctx.lineTo(900, 1520);
    ctx.lineTo(360, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Carved reading desk + illuminated unfurling parchment scroll
    ctx.fillStyle = "#2E1C13";
    ctx.fillRect(230, 1350, 620, 280);
    ctx.fillStyle = "#462C1E";
    ctx.fillRect(210, 1335, 660, 28);

    const unfurl = 160 + Math.sin(progress01 * Math.PI * 0.5) * 190;
    ctx.fillStyle = "#F3E3C2";
    ctx.beginPath();
    ctx.roundRect(W * 0.5 - unfurl, 1275, unfurl * 2, 72, 10);
    ctx.fill();
    ctx.fillStyle = "#C99A49";
    ctx.fillRect(W * 0.5 - unfurl - 14, 1265, 18, 92);
    ctx.fillRect(W * 0.5 + unfurl - 4, 1265, 18, 92);

    // Floating dust motes in sunbeam
    for (let i = 0; i < 24; i++) {
      const mx = 260 + seeded01(seed + 7, i * 2) * 560 + Math.sin(tSec + i) * 18;
      const my = 540 + ((seeded01(seed + 7, i * 2 + 1) * 900 - tSec * 22) % 900 + 900) % 900;
      ctx.fillStyle = "rgba(255, 232, 168, 0.55)";
      ctx.beginPath();
      ctx.arc(mx, my, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (worldId === "sabr_bridge_over_mist_valley") {
    // Narrow monumental stone bridge crossing a deep misty canyon toward a glowing sunrise
    fillSky(ctx, [
      [0, "#0E1629"],
      [0.42, "#283D5B"],
      [0.64, "#D79252"],
      [0.72, "#F6C87A"],
      [1, "#121D2D"],
    ]);

    // Rising sun orb at horizon
    const sunY = 1090 - progress01 * 55;
    const sunGrad = ctx.createRadialGradient(W * 0.5, sunY, 15, W * 0.5, sunY, 320 * pulse);
    sunGrad.addColorStop(0, "rgba(255, 246, 206, 0.92)");
    sunGrad.addColorStop(0.4, "rgba(246, 194, 102, 0.42)");
    sunGrad.addColorStop(1, "rgba(246, 194, 102, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 680, W, 760);

    // Canyon cliffs left & right
    ctx.fillStyle = "#162133";
    ctx.beginPath();
    ctx.moveTo(0, 980);
    ctx.lineTo(310, 1140);
    ctx.lineTo(240, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 960);
    ctx.lineTo(W - 310, 1140);
    ctx.lineTo(W - 240, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Rolling valley mist layers
    for (let m = 0; m < 4; m++) {
      const drift = Math.sin(tSec * (0.4 + m * 0.15) + m * 2) * 90;
      const my = 1240 + m * 120;
      const mg = ctx.createLinearGradient(0, my - 60, 0, my + 90);
      mg.addColorStop(0, "rgba(218, 228, 242, 0)");
      mg.addColorStop(0.5, `rgba(218, 228, 242, ${(0.18 - m * 0.03).toFixed(3)})`);
      mg.addColorStop(1, "rgba(218, 228, 242, 0)");
      ctx.fillStyle = mg;
      ctx.fillRect(-100 + drift, my - 60, W + 200, 150);
    }

    // Perspective stone bridge deck leading straight to golden horizon
    ctx.fillStyle = "#2A3447";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 42, 1125);
    ctx.lineTo(W * 0.5 + 42, 1125);
    ctx.lineTo(W * 0.5 + 290, H);
    ctx.lineTo(W * 0.5 - 290, H);
    ctx.closePath();
    ctx.fill();

    // Warm rim highlight along bridge parapets
    ctx.strokeStyle = "rgba(250, 212, 128, 0.55)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 42, 1125);
    ctx.lineTo(W * 0.5 - 290, H);
    ctx.moveTo(W * 0.5 + 42, 1125);
    ctx.lineTo(W * 0.5 + 290, H);
    ctx.stroke();
    return;
  }

  if (worldId === "sabr_lighthouse_dark_sea") {
    // Tall stone lighthouse sweeping a golden guidance beam across dark rhythmic ocean waves
    fillSky(ctx, [
      [0, "#050B16"],
      [0.45, "#0E2038"],
      [0.72, "#173352"],
      [1, "#071221"],
    ]);

    // Sweeping lighthouse guidance light cone
    const sweep = Math.sin(tSec * 0.85) * 0.28;
    const lx = W * 0.5;
    const ly = 875;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.translate(lx, ly);
    ctx.rotate(sweep);
    const beamL = ctx.createLinearGradient(0, 0, -680, -90);
    beamL.addColorStop(0, "rgba(255, 232, 154, 0.62)");
    beamL.addColorStop(1, "rgba(255, 232, 154, 0)");
    ctx.fillStyle = beamL;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-680, -210);
    ctx.lineTo(-680, 120);
    ctx.closePath();
    ctx.fill();

    const beamR = ctx.createLinearGradient(0, 0, 680, -90);
    beamR.addColorStop(0, "rgba(255, 232, 154, 0.62)");
    beamR.addColorStop(1, "rgba(255, 232, 154, 0)");
    ctx.fillStyle = beamR;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(680, -210);
    ctx.lineTo(680, 120);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Stone tower & rocky cliff
    ctx.fillStyle = "#192638";
    ctx.beginPath();
    ctx.moveTo(lx - 48, 880);
    ctx.lineTo(lx + 48, 880);
    ctx.lineTo(lx + 86, 1340);
    ctx.lineTo(lx - 86, 1340);
    ctx.closePath();
    ctx.fill();

    // Lantern room glow
    ctx.fillStyle = "#FFF0B8";
    ctx.beginPath();
    ctx.arc(lx, ly, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Layered dark ocean waves below
    for (let w = 0; w < 5; w++) {
      const baseY = 1340 + w * 115;
      ctx.fillStyle = w % 2 === 0 ? "#0B1E33" : "#071525";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 60) {
        const y = baseY + Math.sin(x * 0.01 + tSec * (1.5 + w * 0.35) + w * 1.6) * (18 + w * 4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (worldId === "sabr_cedar_roots_storm") {
    // Cross-section metaphor: ancient cedar standing upright in gale anchored by deep golden roots
    fillSky(ctx, [
      [0, "#0A1220"],
      [0.52, "#1D314A"],
      [0.64, "#2B4055"],
      [0.65, "#1E1612"],
      [1, "#0B0807"],
    ]);

    const groundY = 1235;
    const windSway = Math.sin(tSec * 2.6) * 16;

    // Ground horizon line
    ctx.fillStyle = "#2A1F18";
    ctx.fillRect(0, groundY, W, H - groundY);

    // Deep illuminated golden root network underground (stability of Tawheed!)
    ctx.save();
    ctx.strokeStyle = "#E7B95D";
    ctx.lineCap = "round";
    for (let r = -3; r <= 3; r++) {
      ctx.lineWidth = Math.max(4, 14 - Math.abs(r) * 2.5);
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(tSec * 1.4 + r);
      ctx.beginPath();
      ctx.moveTo(W * 0.5, groundY);
      ctx.bezierCurveTo(
        W * 0.5 + r * 45,
        groundY + 120,
        W * 0.5 + r * 95,
        groundY + 260,
        W * 0.5 + r * 125,
        groundY + 420 + (3 - Math.abs(r)) * 40,
      );
      ctx.stroke();
    }
    ctx.restore();

    // Solid upright trunk & wind-bent cedar canopy above
    ctx.fillStyle = "#161B24";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 32, groundY + 6);
    ctx.lineTo(W * 0.5 - 18 + windSway * 0.25, 860);
    ctx.lineTo(W * 0.5 + 18 + windSway * 0.25, 860);
    ctx.lineTo(W * 0.5 + 32, groundY + 6);
    ctx.closePath();
    ctx.fill();

    for (let tier = 0; tier < 4; tier++) {
      const ty = 740 + tier * 95;
      const tw = 140 + tier * 68;
      ctx.fillStyle = tier % 2 === 0 ? "#12242E" : "#18313D";
      ctx.beginPath();
      ctx.ellipse(W * 0.5 + windSway * (1 - tier * 0.18), ty, tw, 46, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind streaks crossing upper sky
    ctx.strokeStyle = "rgba(210, 228, 248, 0.26)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const wx = ((seeded01(seed + 11, i * 2) * (W + 300) + tSec * 380) % (W + 300)) - 150;
      const wy = 480 + seeded01(seed + 11, i * 2 + 1) * 680;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 120, wy - 14);
      ctx.stroke();
    }
    return;
  }

  if (worldId === "sabr_starry_compass_dunes") {
    // Starry dunes with a large gleaming brass astrolabe/compass locking onto true north
    fillSky(ctx, [
      [0, "#060917"],
      [0.48, "#151E3D"],
      [0.72, "#2B365C"],
      [1, "#12101B"],
    ]);

    // Star field
    for (let i = 0; i < 45; i++) {
      const sx = seeded01(seed + 13, i * 2) * W;
      const sy = 80 + seeded01(seed + 13, i * 2 + 1) * 980;
      ctx.fillStyle = `rgba(255, 240, 200, ${(0.35 + 0.55 * Math.sin(tSec * 2 + i)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Guiding polar star beam
    const starGlow = ctx.createRadialGradient(W * 0.5, 580, 6, W * 0.5, 580, 240 * pulse);
    starGlow.addColorStop(0, "rgba(255, 246, 210, 0.95)");
    starGlow.addColorStop(0.4, "rgba(243, 209, 121, 0.32)");
    starGlow.addColorStop(1, "rgba(243, 209, 121, 0)");
    ctx.fillStyle = starGlow;
    ctx.fillRect(240, 340, 600, 480);

    // Dunes
    ctx.fillStyle = "#1B1929";
    ctx.beginPath();
    ctx.moveTo(0, 1260);
    ctx.quadraticCurveTo(320, 1140, 640, 1230);
    ctx.quadraticCurveTo(880, 1180, W, 1250);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Brass compass / astrolabe dial in center stage
    const cx = W * 0.5;
    const cy = 1120;
    const rad = 210;
    ctx.save();
    ctx.strokeStyle = "#E8C36E";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(232, 195, 110, 0.45)";
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    // Animated needle settling smoothly to true north (0 rad)
    const settleAngle = Math.sin(tSec * 2.5) * (1 - progress01) * 0.85;
    ctx.translate(cx, cy);
    ctx.rotate(settleAngle);
    ctx.fillStyle = "#F7D983";
    ctx.beginPath();
    ctx.moveTo(0, -rad * 0.72);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // Default: sabr_candle_to_dawn_arch — trembling candle giving way to golden Fajr sunrise through arch
  const dawnMix = Math.min(1, progress01 * 0.85 + 0.15);
  fillSky(ctx, [
    [0, "#0A0E1E"],
    [0.45, dawnMix > 0.5 ? "#352C4D" : "#181B33"],
    [0.75, dawnMix > 0.5 ? "#DF944E" : "#6E4A39"],
    [1, "#161114"],
  ]);

  // Dawn glow surging through central arch
  const dawnGlow = ctx.createRadialGradient(
    W * 0.5,
    1180,
    40,
    W * 0.5,
    1180,
    440 + dawnMix * 280,
  );
  dawnGlow.addColorStop(0, `rgba(255, 232, 168, ${(0.35 + dawnMix * 0.5).toFixed(3)})`);
  dawnGlow.addColorStop(0.55, `rgba(236, 154, 78, ${(0.18 + dawnMix * 0.25).toFixed(3)})`);
  dawnGlow.addColorStop(1, "rgba(236, 154, 78, 0)");
  ctx.fillStyle = dawnGlow;
  ctx.fillRect(0, 560, W, 1180);

  // Stone sanctuary arch framing the radiant Fajr sunrise opening
  ctx.save();
  ctx.fillStyle = "#110E14";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  {
    const cx = W * 0.5;
    const baseY = 1480;
    const halfW = 310;
    const archH = 820;
    const topY = baseY - archH;
    const shoulderY = topY + archH * 0.36;
    ctx.moveTo(cx + halfW, baseY);
    ctx.lineTo(cx + halfW, shoulderY);
    ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx, topY);
    ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx - halfW, shoulderY);
    ctx.lineTo(cx - halfW, baseY);
    ctx.closePath();
  }
  ctx.fill("evenodd");

  // Warm stone floor reflection
  ctx.fillStyle = "#1D161A";
  ctx.fillRect(0, 1475, W, H - 1475);
  ctx.fillStyle = `rgba(255, 214, 134, ${(0.14 + dawnMix * 0.18).toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 260, 1475);
  ctx.lineTo(W * 0.5 + 260, 1475);
  ctx.lineTo(W * 0.5 + 420, H);
  ctx.lineTo(W * 0.5 - 420, H);
  ctx.closePath();
  ctx.fill();

  // Small pillar candle in foreground niche
  ctx.fillStyle = "#F0DEC0";
  ctx.fillRect(W * 0.5 - 18, 1390, 36, 86);
  const f = Math.sin(tSec * 10.2) * 2.8;
  ctx.fillStyle = "#FFE28A";
  ctx.beginPath();
  ctx.ellipse(W * 0.5 + f * 0.3, 1372, 9, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
