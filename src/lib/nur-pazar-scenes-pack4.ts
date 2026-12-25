/**
 * NUR PAZAR EVERYDAY SCENES — PACK 4 (+16 Secular Commercial Lifestyle Locations -> 80 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women. 100% deterministic 60fps cel-shaded Canvas 2D with
 * grounded furniture/architecture and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack4SceneId =
  | "artisan_watchmaker_workbench"
  | "botanical_orangery_cafe"
  | "modern_highspeed_train_aisle"
  | "architect_drafting_loft"
  | "wooden_boardwalk_pine_dunes"
  | "luxury_menswear_tailor_atelier"
  | "covered_glass_arcade_promenade"
  | "minimalist_home_entry_console"
  | "mountain_cable_car_panorama"
  | "rooftop_padel_sunset_terrace"
  | "urban_canal_stone_embankment"
  | "specialty_tea_ceramics_bar"
  | "sunlit_conservatory_reading_nook"
  | "business_airport_lounge_pod"
  | "cobblestone_bookshop_lane"
  | "walnut_dressing_island_wardrobe";

export const NUR_CINEMA_PACK4_SCENES: readonly NurCinemaPack4SceneId[] = [
  "artisan_watchmaker_workbench",
  "botanical_orangery_cafe",
  "modern_highspeed_train_aisle",
  "architect_drafting_loft",
  "wooden_boardwalk_pine_dunes",
  "luxury_menswear_tailor_atelier",
  "covered_glass_arcade_promenade",
  "minimalist_home_entry_console",
  "mountain_cable_car_panorama",
  "rooftop_padel_sunset_terrace",
  "urban_canal_stone_embankment",
  "specialty_tea_ceramics_bar",
  "sunlit_conservatory_reading_nook",
  "business_airport_lounge_pod",
  "cobblestone_bookshop_lane",
  "walnut_dressing_island_wardrobe",
] as const;

export function isNurCinemaPack4Scene(id: string): id is NurCinemaPack4SceneId {
  return (NUR_CINEMA_PACK4_SCENES as readonly string[]).includes(id);
}

export function isNurPack4StationaryScene(id: string): boolean {
  return (
    id === "artisan_watchmaker_workbench" ||
    id === "botanical_orangery_cafe" ||
    id === "modern_highspeed_train_aisle" ||
    id === "architect_drafting_loft" ||
    id === "luxury_menswear_tailor_atelier" ||
    id === "minimalist_home_entry_console" ||
    id === "mountain_cable_car_panorama" ||
    id === "rooftop_padel_sunset_terrace" ||
    id === "specialty_tea_ceramics_bar" ||
    id === "sunlit_conservatory_reading_nook" ||
    id === "business_airport_lounge_pod" ||
    id === "walnut_dressing_island_wardrobe"
  );
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function drawNurCinemaPack4Scene(
  ctx: any,
  sceneId: NurCinemaPack4SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "artisan_watchmaker_workbench") {
    // Warm walnut horology / precision craftsman studio with articulated brass desk lamp & wall dials
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#241B15");
    wall.addColorStop(1, "#3E2D21");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Three minimalist wall chronometer dials (pure secular geometric ticks)
    for (let i = 0; i < 3; i++) {
      const cx = 240 + i * 300;
      const cy = 620;
      ctx.fillStyle = "#F5EFE6";
      ctx.strokeStyle = "#B88B4A";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const secAng = -Math.PI / 2 + tSec * (0.9 + i * 0.25);
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(secAng) * 62, cy + Math.sin(secAng) * 62);
      ctx.stroke();
    }

    // Grounded solid walnut workbench & warm brass task lamp cone
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(110, floorY - 260, 860, 38);
    ctx.fillRect(150, floorY - 222, 34, 222);
    ctx.fillRect(896, floorY - 222, 34, 222);

    const lampGlow = ctx.createRadialGradient(760, floorY - 370, 12, 760, floorY - 260, 260);
    lampGlow.addColorStop(0, "rgba(255, 232, 166, 0.72)");
    lampGlow.addColorStop(1, "rgba(255, 232, 166, 0)");
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.moveTo(760, floorY - 390);
    ctx.lineTo(590, floorY - 260);
    ctx.lineTo(930, floorY - 260);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#C89D52";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(860, floorY - 260);
    ctx.lineTo(830, floorY - 410);
    ctx.lineTo(760, floorY - 395);
    ctx.stroke();
    // Grounded brass lamp base & conical lamp shade
    ctx.fillStyle = "#A87C38";
    ctx.fillRect(830, floorY - 274, 62, 14);
    ctx.fillStyle = "#D4A857";
    ctx.beginPath();
    ctx.moveTo(760, floorY - 404);
    ctx.lineTo(796, floorY - 376);
    ctx.lineTo(724, floorY - 376);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#2C1E14";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "botanical_orangery_cafe") {
    // Sunlit Victorian iron-and-glass orangery café with terracotta citrus trees & bistro table
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#B8DCDA");
    sky.addColorStop(0.55, "#E9F5EE");
    sky.addColorStop(1, "#FAF6EC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Arched dark-green wrought-iron glasshouse ribs
    ctx.strokeStyle = "#2D4A3E";
    ctx.lineWidth = 10;
    for (const ax of [220, 540, 860]) {
      ctx.beginPath();
      ctx.moveTo(ax - 150, floorY);
      ctx.lineTo(ax - 150, 640);
      ctx.arc(ax, 640, 150, Math.PI, 0, false);
      ctx.lineTo(ax + 150, floorY);
      ctx.stroke();
    }

    // Grounded terracotta planters with swaying citrus foliage & bright oranges
    const sway = Math.sin(tSec * 1.4) * 8;
    for (const px of [185, 895]) {
      ctx.fillStyle = "#B85D3B";
      ctx.beginPath();
      ctx.moveTo(px - 74, floorY - 170);
      ctx.lineTo(px + 74, floorY - 170);
      ctx.lineTo(px + 56, floorY);
      ctx.lineTo(px - 56, floorY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#5C3A24";
      ctx.fillRect(px - 14, floorY - 340, 28, 175);

      ctx.fillStyle = "#2F6B48";
      ctx.beginPath();
      ctx.arc(px + sway, floorY - 410, 128, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F59E0B";
      for (const [ox, oy] of [
        [-48, -430],
        [36, -455],
        [18, -370],
        [-30, -355],
      ]) {
        ctx.beginPath();
        ctx.arc(px + sway + ox, floorY + oy, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#D4C4AE";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_highspeed_train_aisle") {
    // Sleek European daylight high-speed express cabin with fast-moving green hills outside panoramic window
    const cabin = ctx.createLinearGradient(0, 0, 0, floorY);
    cabin.addColorStop(0, "#E2E8F0");
    cabin.addColorStop(1, "#CBD5E1");
    ctx.fillStyle = cabin;
    ctx.fillRect(0, 0, W, floorY);

    // Panoramic express window with scrolling countryside meadows
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(90, 560, W - 180, 470, 36);
    ctx.clip();

    const outSky = ctx.createLinearGradient(0, 560, 0, 1030);
    outSky.addColorStop(0, "#38BDF8");
    outSky.addColorStop(0.7, "#BAE6FD");
    outSky.addColorStop(1, "#86EFAC");
    ctx.fillStyle = outSky;
    ctx.fillRect(90, 560, W - 180, 470);

    const hillShift = tSec * 280;
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.moveTo(90, 1030);
    for (let x = 50; x <= W + 120; x += 48) {
      const y = 890 + Math.sin((x + hillShift) * 0.014) * 42;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, 1030);
    ctx.closePath();
    ctx.fill();

    // Fast motion catenary poles passing window (padded cleanly past left/right clip edges = 0% snap)
    for (let p = 0; p < 3; p++) {
      const px = 60 + (((p * 370 - tSec * 640) % 1110 + 1110) % 1110);
      ctx.fillStyle = "rgba(51, 65, 85, 0.55)";
      ctx.fillRect(px, 600, 12, 430);
    }
    ctx.restore();

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(90, 560, W - 180, 470, 36);
    ctx.stroke();

    // Grounded ergonomic navy passenger seats & clean aisle carpet
    for (const sx of [130, 690]) {
      ctx.fillStyle = "#1E3A5F";
      ctx.beginPath();
      ctx.roundRect(sx, floorY - 260, 250, 210, 24);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.fillRect(sx + 40, floorY - 50, 24, 50);
      ctx.fillRect(sx + 186, floorY - 50, 24, 50);
    }

    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "architect_drafting_loft") {
    // Warm sunlit brick architect studio loft with industrial grid window, blueprints & drafting table
    const brick = ctx.createLinearGradient(0, 0, 0, floorY);
    brick.addColorStop(0, "#A95C42");
    brick.addColorStop(1, "#7F412C");
    ctx.fillStyle = brick;
    ctx.fillRect(0, 0, W, floorY);

    // Tall steel-grid factory window on left pouring diagonal sunbeam
    ctx.fillStyle = "#E0F2FE";
    ctx.fillRect(85, 490, 360, 620);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 12;
    ctx.strokeRect(85, 490, 360, 620);
    for (let g = 1; g < 3; g++) {
      ctx.beginPath();
      ctx.moveTo(85 + g * 120, 490);
      ctx.lineTo(85 + g * 120, 1110);
      ctx.moveTo(85, 490 + g * 206);
      ctx.lineTo(445, 490 + g * 206);
      ctx.stroke();
    }

    const beamShift = Math.sin(tSec * 0.9) * 28;
    const beam = ctx.createLinearGradient(160, 520, 760 + beamShift, floorY);
    beam.addColorStop(0, "rgba(255, 248, 214, 0.36)");
    beam.addColorStop(1, "rgba(255, 248, 214, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(85, 490);
    ctx.lineTo(445, 490);
    ctx.lineTo(880 + beamShift, floorY);
    ctx.lineTo(410 + beamShift, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded tilted birch drafting table & blueprint roll stand on right
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(590, floorY - 250, 18, 250);
    ctx.fillRect(880, floorY - 250, 18, 250);
    ctx.save();
    ctx.translate(745, floorY - 265);
    ctx.rotate(-0.14);
    ctx.fillStyle = "#E7C89E";
    ctx.fillRect(-195, -18, 390, 28);
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(-160, -24, 310, 8);
    ctx.restore();

    ctx.fillStyle = "#6E4A30";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "wooden_boardwalk_pine_dunes") {
    // Crisp coastal pine dunes & scrolling timber plank boardwalk under fresh ocean breeze
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2B74B8");
    sky.addColorStop(0.62, "#87C5EC");
    sky.addColorStop(1, "#F4EAD5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Turquoise ocean horizon band
    ctx.fillStyle = "#188FA7";
    ctx.fillRect(0, floorY - 310, W, 95);

    // Rolling sand dunes & swaying coastal sea-grass tufts
    ctx.fillStyle = "#E8D3A9";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    for (let x = 0; x <= W; x += 45) {
      const y = floorY - 225 + Math.sin((x + cameraWorldX * 0.35) * 0.008) * 44;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#5B8258";
    ctx.lineWidth = 6;
    for (let x = -scroll; x < W + 360; x += 180) {
      const bend = Math.sin(tSec * 2.4 + (x + cameraWorldX) * 0.02) * 16;
      for (let blade = -2; blade <= 2; blade++) {
        ctx.beginPath();
        ctx.moveTo(x + blade * 8, floorY - 90);
        ctx.quadraticCurveTo(x + blade * 12 + bend, floorY - 155, x + blade * 18 + bend * 1.4, floorY - 195);
        ctx.stroke();
      }
    }

    // Scrolling weathered cedar boardwalk posts, rope rail & timber planks
    ctx.fillStyle = "#A67C52";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "#6E4F32";
    ctx.lineWidth = 5;
    for (let x = -scroll; x < W + 360; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x - 36, H);
      ctx.stroke();
    }
    for (let x = -scroll + 40; x < W + 360; x += 360) {
      ctx.fillStyle = "#7D5A38";
      ctx.fillRect(x, floorY - 165, 24, 165);
    }
    return;
  }

  if (sceneId === "luxury_menswear_tailor_atelier") {
    // Bespoke menswear tailor studio with folded wool bolts, wooden suit hangers & brass mirror
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E2633");
    wall.addColorStop(1, "#2D384A");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Grounded oak shelving unit on left holding neatly folded wool & cashmere fabric bolts
    ctx.fillStyle = "#7C5333";
    ctx.fillRect(75, 560, 380, floorY - 560);
    const fabricColors = ["#334155", "#9A6B4C", "#475569", "#CBD5E1", "#1E3A5F", "#78350F"];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = 710 + shelf * 175;
      ctx.fillStyle = "#161E29";
      ctx.fillRect(95, sy - 135, 340, 125);
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = fabricColors[(shelf + b) % fabricColors.length];
        ctx.beginPath();
        ctx.roundRect(110 + b * 108, sy - 92, 96, 38, 10);
        ctx.fill();
        ctx.fillStyle = fabricColors[(shelf + b + 2) % fabricColors.length];
        ctx.beginPath();
        ctx.roundRect(110 + b * 108, sy - 50, 96, 38, 10);
        ctx.fill();
      }
    }

    // Tall brass-framed standing tailor mirror on right with soft moving light reflection
    ctx.fillStyle = "#D5E4F0";
    ctx.strokeStyle = "#C9A054";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(620, 540, 330, floorY - 540, [28, 28, 0, 0]);
    ctx.fill();
    ctx.stroke();

    const sheen = Math.sin(tSec * 1.1) * 32;
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.beginPath();
    ctx.moveTo(680 + sheen, 555);
    ctx.lineTo(750 + sheen, 555);
    ctx.lineTo(665 + sheen, floorY - 12);
    ctx.lineTo(635 + sheen, floorY - 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4A3321";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "covered_glass_arcade_promenade") {
    // Classic European vaulted glass-and-iron shopping gallery with scrolling shopfronts & marble floor
    const vault = ctx.createLinearGradient(0, 0, 0, floorY);
    vault.addColorStop(0, "#D9ECF7");
    vault.addColorStop(0.38, "#F8F4EC");
    vault.addColorStop(1, "#E7DDD0");
    ctx.fillStyle = vault;
    ctx.fillRect(0, 0, W, floorY);

    // Overhead glazed iron vault ribs
    ctx.strokeStyle = "#2C353F";
    ctx.lineWidth = 9;
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.beginPath();
      ctx.arc(x + 180, 520, 180, Math.PI, 0, false);
      ctx.stroke();
    }

    // Scrolling dark-wood boutique vitrines with warm golden display spotlights
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#263238";
      ctx.fillRect(x + 24, 650, 312, floorY - 650);
      ctx.fillStyle = "#FFF5E1";
      ctx.fillRect(x + 48, 720, 264, floorY - 820);

      const spot = ctx.createRadialGradient(x + 180, 760, 10, x + 180, 960, 220);
      spot.addColorStop(0, "rgba(255, 214, 130, 0.55)");
      spot.addColorStop(1, "rgba(255, 214, 130, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(x + 48, 720, 264, floorY - 820);
    }

    // Polished cream & slate gallery floor
    ctx.fillStyle = "#CFC5B6";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_home_entry_console") {
    // Contemporary travertine apartment entryway with abstract geometric wall art, key tray & velvet rug space
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F5EFE6");
    wall.addColorStop(1, "#E4D8C8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Framed minimalist geometric Bauhaus/Scandinavian abstract canvas on wall
    ctx.fillStyle = "#FAF7F2";
    ctx.strokeStyle = "#5C432D";
    ctx.lineWidth = 12;
    ctx.fillRect(320, 520, 440, 420);
    ctx.strokeRect(320, 520, 440, 420);
    ctx.fillStyle = "#C87D55";
    ctx.beginPath();
    ctx.arc(490, 740, 110, Math.PI, 0, false);
    ctx.fill();
    ctx.fillStyle = "#2C4A52";
    ctx.fillRect(540, 650, 130, 190);

    // Grounded fluted travertine entryway console table & ceramic vase with dried reed stems
    ctx.fillStyle = "#D6C7B2";
    ctx.beginPath();
    ctx.roundRect(240, floorY - 255, 600, 40, 16);
    ctx.fill();
    ctx.fillRect(310, floorY - 215, 76, 215);
    ctx.fillRect(694, floorY - 215, 76, 215);

    ctx.fillStyle = "#8C5E3C";
    ctx.beginPath();
    ctx.roundRect(680, floorY - 355, 68, 100, 26);
    ctx.fill();

    // Warm herringbone oak floor
    ctx.fillStyle = "#9A6F48";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "mountain_cable_car_panorama") {
    // Modern alpine glass gondola cabin gliding smoothly past snow-dusted peaks & pine ridges
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4E89");
    sky.addColorStop(0.58, "#7CC6FE");
    sky.addColorStop(1, "#EEF8FF");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Slowly gliding alpine snow peaks in background (720px = exact 2-peak period for seamless wrap!)
    const drift = (tSec * 42) % 720;
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(-360, floorY);
    for (let i = -1; i < 6; i++) {
      const px = i * 360 - drift;
      const parity = Math.abs(i) % 2;
      ctx.lineTo(px + 180, 720 + parity * 80);
      ctx.lineTo(px + 360, 1080);
    }
    ctx.lineTo(W + 360, floorY);
    ctx.closePath();
    ctx.fill();

    // Crisp white snowcaps
    ctx.fillStyle = "#F8FAFC";
    for (let i = -1; i < 6; i++) {
      const px = i * 360 - drift;
      const parity = Math.abs(i) % 2;
      const topY = 720 + parity * 80;
      ctx.beginPath();
      ctx.moveTo(px + 180, topY);
      ctx.lineTo(px + 255, topY + 150);
      ctx.lineTo(px + 105, topY + 150);
      ctx.closePath();
      ctx.fill();
    }

    // Gondola cabin aluminum pillars, bench & non-slip rubber floor
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 420, W, 54);
    ctx.fillRect(54, 474, 34, floorY - 474);
    ctx.fillRect(W - 88, 474, 34, floorY - 474);

    ctx.fillStyle = "#334155";
    ctx.fillRect(90, floorY - 140, 320, 34);
    ctx.fillRect(130, floorY - 106, 26, 106);
    ctx.fillRect(350, floorY - 106, 26, 106);

    ctx.fillStyle = "#27303F";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rooftop_padel_sunset_terrace") {
    // Post-match wooden sports club sunset lounge deck with glass railing & warm golden city horizon
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#243B6B");
    sky.addColorStop(0.55, "#C86D51");
    sky.addColorStop(1, "#F6BD60");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant modern city skyline silhouette
    ctx.fillStyle = "#2B2D42";
    const towers: Array<[number, number, number]> = [
      [60, 140, 260],
      [220, 110, 340],
      [360, 160, 220],
      [560, 130, 390],
      [720, 150, 290],
      [890, 140, 320],
    ];
    for (const [tx, tw, th] of towers) {
      ctx.fillRect(tx, floorY - 190 - th, tw, th);
    }

    // Tempered glass terrace balustrade & grounded teak lounge bench
    ctx.fillStyle = "rgba(255, 244, 214, 0.24)";
    ctx.fillRect(0, floorY - 230, W, 230);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY - 238, W, 14);
    for (const postX of [120, 540, 960]) {
      ctx.fillRect(postX - 8, floorY - 238, 16, 238);
    }

    ctx.fillStyle = "#9C6644";
    ctx.fillRect(620, floorY - 135, 340, 30);
    ctx.fillRect(650, floorY - 105, 24, 105);
    ctx.fillRect(910, floorY - 105, 24, 105);

    ctx.fillStyle = "#7F5539";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "urban_canal_stone_embankment") {
    // European tree-lined canal stone promenade with wrought-iron railings & shimmering water
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3A6EA5");
    sky.addColorStop(0.68, "#9CC5E9");
    sky.addColorStop(1, "#F2F6FA");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm brick townhouses across the canal (seamless 4-house period = 1080px)
    const houseCols = ["#C97A57", "#E2B47E", "#A85743", "#D8C3A5"];
    const houseScroll = (((cameraWorldX * 0.35) % 1080) + 1080) % 1080;
    for (let i = -1; i < 9; i++) {
      const hx = i * 270 - houseScroll;
      if (hx > W + 40 || hx < -300) continue;
      ctx.fillStyle = houseCols[((i % 4) + 4) % 4];
      ctx.fillRect(hx, 670 + (Math.abs(i) % 2) * 45, 262, 370);
    }

    // Shimmering canal water strip (padded span > 95px line length + sine fade = 0% edge pop!)
    ctx.fillStyle = "#1E6F8C";
    ctx.fillRect(0, 1030, W, floorY - 1030);
    const shimmerSpan = W + 240;
    for (let r = 0; r < 8; r++) {
      const ry = 1065 + r * 36;
      const u = ((((r * 170 + tSec * 85) % shimmerSpan) + shimmerSpan) % shimmerSpan) / shimmerSpan;
      const rx = u * shimmerSpan - 120;
      const shimmerAlpha = Math.sin(u * Math.PI) * 0.56;
      ctx.strokeStyle = `rgba(230, 248, 255, ${shimmerAlpha.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 95, ry);
      ctx.stroke();
    }

    // Scrolling wrought-iron canal railing grounded onto stone quay
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY - 165, W, 12);
    for (let x = -scroll; x < W + 360; x += 60) {
      ctx.fillRect(x, floorY - 165, 8, 165);
    }

    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "specialty_tea_ceramics_bar") {
    // Minimalist cedar & slate artisanal tea bar with steaming ceramic kettle & display shelves
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#EAE4DC");
    wall.addColorStop(1, "#D5CBBF");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floating cedar shelves with matte ceramic vessels
    for (let s = 0; s < 2; s++) {
      const sy = 640 + s * 190;
      ctx.fillStyle = "#8C6239";
      ctx.fillRect(150, sy, 780, 20);
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = c % 2 === 0 ? "#334155" : "#A3B18A";
        ctx.beginPath();
        ctx.roundRect(210 + c * 150, sy - 74, 58, 74, [18, 18, 6, 6]);
        ctx.fill();
      }
    }

    // Grounded slatted cedar counter & steaming stoneware kettle
    ctx.fillStyle = "#6E4A2C";
    ctx.fillRect(120, floorY - 310, 840, 310);
    ctx.fillStyle = "#C9A67E";
    for (let k = 0; k < 14; k++) {
      ctx.fillRect(152 + k * 58, floorY - 280, 26, 280);
    }

    ctx.fillStyle = "#283618";
    ctx.beginPath();
    ctx.arc(730, floorY - 350, 48, 0, Math.PI * 2);
    ctx.fill();
    for (let w = 0; w < 4; w++) {
      const u = ((tSec * 0.65 + w * 0.25) % 1 + 1) % 1;
      const attack = Math.sin(Math.min(1, u / 0.16) * Math.PI * 0.5);
      ctx.fillStyle = `rgba(255, 255, 255, ${(attack * (1 - u) * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(730 + Math.sin(tSec * 3 + w) * 14, floorY - 410 - u * 110, 14 + u * 20, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#524942";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_conservatory_reading_nook") {
    // Tall mullioned garden windows, warm oak armchair & spacious parquet floor ideal for velvet rug showcase
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F8F4EC");
    wall.addColorStop(1, "#E5DAC9");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall sunny garden window panels with gentle swaying greenery strictly clipped inside each window pane
    for (const wx of [110, 570]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, 500, 390, 660);
      ctx.clip();

      ctx.fillStyle = "#D8F3DC";
      ctx.fillRect(wx, 500, 390, 660);

      const sway = Math.sin(tSec * 1.3 + wx) * 12;
      ctx.fillStyle = "#40916C";
      ctx.fillRect(wx + 132 + sway * 0.2, 990, 20, 170);
      ctx.fillRect(wx + 268 + sway * 0.2, 960, 20, 200);
      ctx.fillStyle = "#52B788";
      ctx.beginPath();
      ctx.arc(wx + 140 + sway, 960, 118, 0, Math.PI * 2);
      ctx.arc(wx + 275 + sway, 920, 128, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "#FAF8F5";
      ctx.lineWidth = 16;
      ctx.strokeRect(wx, 500, 390, 660);
      ctx.beginPath();
      ctx.moveTo(wx + 195, 500);
      ctx.lineTo(wx + 195, 1160);
      ctx.moveTo(wx, 830);
      ctx.lineTo(wx + 390, 830);
      ctx.stroke();
    }

    // Grounded mid-century oak side table on right
    ctx.fillStyle = "#8C5E37";
    ctx.fillRect(730, floorY - 190, 220, 24);
    ctx.fillRect(760, floorY - 166, 20, 166);
    ctx.fillRect(905, floorY - 166, 20, 166);

    ctx.fillStyle = "#A4754B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "business_airport_lounge_pod") {
    // Quiet acoustic-oak executive departure lounge with twilight runway lights outside glass wall
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#101B33");
    sky.addColorStop(0.65, "#26416E");
    sky.addColorStop(1, "#E09F5A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Blinking blue/amber runway edge lights outside glass curtain wall
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY - 220, W, 220);
    const blink = 0.45 + 0.55 * Math.sin(tSec * 3.4);
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? `rgba(56, 189, 248, ${blink.toFixed(3)})` : "#FBBF24";
      ctx.beginPath();
      ctx.arc(60 + i * 106, floorY - 160, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Acoustic walnut privacy pod frame & grounded leather lounge armchair on left
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(0, 430, 160, floorY - 430);
    ctx.fillRect(0, 430, W, 56);

    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(140, floorY - 240, 270, 190, 28);
    ctx.fill();
    ctx.fillRect(180, floorY - 50, 22, 50);
    ctx.fillRect(350, floorY - 50, 22, 50);

    ctx.fillStyle = "#1F2937";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "cobblestone_bookshop_lane") {
    // Charming European pedestrian bookshop lane with timber storefronts & scrolling cobblestones
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E9DFD1");
    wall.addColorStop(1, "#D6C6B2");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Scrolling forest-green & burgundy timber bookshop facades with stacked books in windows
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#1E3F32";
      ctx.fillRect(x + 18, 590, 324, floorY - 590);
      ctx.fillStyle = "#FEF3C7";
      ctx.fillRect(x + 48, 700, 264, 420);

      for (let b = 0; b < 6; b++) {
        ctx.fillStyle = b % 2 === 0 ? "#991B1B" : "#1D4ED8";
        ctx.fillRect(x + 68 + b * 38, 995, 30, 125);
      }
    }

    ctx.fillStyle = "#78716C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // 16) walnut_dressing_island_wardrobe — Walk-in wardrobe with warm LED shelves & glass-top accessory island
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#1E1611");
  wall.addColorStop(1, "#2E2119");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, floorY);

  // Backlit walnut wardrobe bays with warm golden LED strip glow
  const ledPulse = 0.78 + 0.16 * Math.sin(tSec * 2.0);
  for (let bay = 0; bay < 3; bay++) {
    const bx = 80 + bay * 315;
    ctx.fillStyle = "#3D2B1F";
    ctx.fillRect(bx, 500, 290, floorY - 500);
    ctx.strokeStyle = `rgba(255, 220, 152, ${ledPulse.toFixed(3)})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(bx + 12, 516, 266, floorY - 530);

    // Neatly hung tailored jackets (pure geometric silhouettes)
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = j === 0 ? "#334155" : j === 1 ? "#64748B" : "#78350F";
      ctx.beginPath();
      ctx.roundRect(bx + 36 + j * 76, 650, 62, 230, 12);
      ctx.fill();
    }
  }

  // Grounded center walnut & glass accessory island
  ctx.fillStyle = "#5C3D28";
  ctx.fillRect(260, floorY - 250, 560, 250);
  ctx.fillStyle = "rgba(224, 242, 254, 0.45)";
  ctx.fillRect(260, floorY - 275, 560, 28);

  ctx.fillStyle = "#3B281B";
  ctx.fillRect(0, floorY, W, H - floorY);
}
