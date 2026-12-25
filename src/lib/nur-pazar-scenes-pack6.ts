/**
 * NUR PAZAR EVERYDAY SCENES — PACK 6 (+16 Secular Commercial Lifestyle Locations -> 112 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women. 100% deterministic 60fps cel-shaded Canvas 2D with
 * grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack6SceneId =
  | "artisan_chocolate_patisserie_display"
  | "botanical_citrus_pergola_courtyard"
  | "modern_barber_hot_towel_station"
  | "panoramic_rooftop_telescope_deck"
  | "bespoke_shoe_shine_leather_lounge"
  | "scandinavian_linen_bedroom_morning"
  | "glass_conservatory_chess_table"
  | "mountain_chalet_stone_hearth_lounge"
  | "city_bicycle_avenue_plane_trees"
  | "coastal_cliff_stone_belvedere_walk"
  | "modern_co_living_oak_kitchenette"
  | "airport_boarding_gate_glass_bridge"
  | "minimalist_concrete_courtyard_bamboo"
  | "classic_wooden_sailboat_marina_quay"
  | "sunlit_ceramic_pottery_wheel_atelier"
  | "autumn_botanical_park_iron_footbridge";

export const NUR_CINEMA_PACK6_SCENES: readonly NurCinemaPack6SceneId[] = [
  "artisan_chocolate_patisserie_display",
  "botanical_citrus_pergola_courtyard",
  "modern_barber_hot_towel_station",
  "panoramic_rooftop_telescope_deck",
  "bespoke_shoe_shine_leather_lounge",
  "scandinavian_linen_bedroom_morning",
  "glass_conservatory_chess_table",
  "mountain_chalet_stone_hearth_lounge",
  "city_bicycle_avenue_plane_trees",
  "coastal_cliff_stone_belvedere_walk",
  "modern_co_living_oak_kitchenette",
  "airport_boarding_gate_glass_bridge",
  "minimalist_concrete_courtyard_bamboo",
  "classic_wooden_sailboat_marina_quay",
  "sunlit_ceramic_pottery_wheel_atelier",
  "autumn_botanical_park_iron_footbridge",
] as const;

export function isNurCinemaPack6Scene(id: string): id is NurCinemaPack6SceneId {
  return (NUR_CINEMA_PACK6_SCENES as readonly string[]).includes(id);
}

export function isNurPack6StationaryScene(id: string): boolean {
  return (
    id === "artisan_chocolate_patisserie_display" ||
    id === "botanical_citrus_pergola_courtyard" ||
    id === "modern_barber_hot_towel_station" ||
    id === "panoramic_rooftop_telescope_deck" ||
    id === "bespoke_shoe_shine_leather_lounge" ||
    id === "scandinavian_linen_bedroom_morning" ||
    id === "glass_conservatory_chess_table" ||
    id === "mountain_chalet_stone_hearth_lounge" ||
    id === "modern_co_living_oak_kitchenette" ||
    id === "airport_boarding_gate_glass_bridge" ||
    id === "minimalist_concrete_courtyard_bamboo" ||
    id === "sunlit_ceramic_pottery_wheel_atelier"
  );
}

export function drawNurCinemaPack6Scene(
  ctx: any,
  sceneId: NurCinemaPack6SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "artisan_chocolate_patisserie_display") {
    // Warm walnut-and-brass artisan chocolate & vanilla patisserie boutique
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2A1811");
    wall.addColorStop(1, "#4A2E20");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Anchored brass ceiling rods & warm frosted globe pendants
    for (let i = 0; i < 3; i++) {
      const px = 220 + i * 320;
      ctx.strokeStyle = "#D4AF63";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 465);
      ctx.stroke();
      const glow = ctx.createRadialGradient(px, 495, 8, px, 495, 165);
      glow.addColorStop(0, "rgba(255, 232, 174, 0.65)");
      glow.addColorStop(1, "rgba(255, 232, 174, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, 495, 165, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF7DF";
      ctx.beginPath();
      ctx.arc(px, 495, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Backlit oak shelving with cacao canisters & vanilla bean jars on left
    ctx.fillStyle = "#5C3A28";
    ctx.fillRect(75, 590, 360, floorY - 590);
    for (let s = 0; s < 3; s++) {
      const sy = 760 + s * 210;
      ctx.fillStyle = "#8C5B3E";
      ctx.fillRect(88, sy, 334, 18);
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = j % 2 === 0 ? "#D97706" : "#78350F";
        ctx.beginPath();
        ctx.roundRect(110 + j * 78, sy - 86, 54, 86, 12);
        ctx.fill();
        ctx.fillStyle = "#FDE68A";
        ctx.fillRect(116 + j * 78, sy - 58, 42, 22);
      }
    }

    // Grounded marble-and-brass glass truffle showcase counter on right flush on floorY
    ctx.fillStyle = "#3B2217";
    ctx.fillRect(545, floorY - 220, 465, 220);
    ctx.fillStyle = "rgba(224, 242, 254, 0.32)";
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 6;
    ctx.fillRect(555, floorY - 375, 445, 155);
    ctx.strokeRect(555, floorY - 375, 445, 155);
    for (let t = 0; t < 6; t++) {
      ctx.fillStyle = t % 2 === 0 ? "#5B2A14" : "#92400E";
      ctx.beginPath();
      ctx.arc(605 + t * 68, floorY - 255, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#2E1C14";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "botanical_citrus_pergola_courtyard") {
    // Sunlit Mediterranean courtyard under grounded timber pergola with fruiting lemon/orange planters
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#4A90D9");
    sky.addColorStop(0.65, "#A7D8F5");
    sky.addColorStop(1, "#F7EBC8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm cream stucco garden wall
    ctx.fillStyle = "#EFE4CE";
    ctx.fillRect(0, 810, W, floorY - 810);
    ctx.fillStyle = "#D6C3A5";
    ctx.fillRect(0, 794, W, 22);

    // Grounded cedar pergola posts & sunlit overhead rafters
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(68, 470, 34, floorY - 470);
    ctx.fillRect(W - 102, 470, 34, floorY - 470);
    ctx.fillRect(0, 470, W, 32);
    for (let r = 0; r < 8; r++) {
      ctx.fillRect(45 + r * 135, 442, 26, 44);
    }

    // Two grounded terracotta citrus planters with swaying green foliage & bright lemons/oranges
    for (const [tx, fruitCol] of [[210, "#FACC15"], [850, "#FB923C"]] as const) {
      const sway = Math.sin(tSec * 1.9 + tx) * 8;
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(tx - 68, floorY - 150);
      ctx.lineTo(tx + 68, floorY - 150);
      ctx.lineTo(tx + 52, floorY);
      ctx.lineTo(tx - 52, floorY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#4A3222";
      ctx.fillRect(tx - 11, floorY - 275, 22, 130);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(tx - 38 + sway, floorY - 305, 68, 0, Math.PI * 2);
      ctx.moveTo(tx + 38 + sway + 68, floorY - 305);
      ctx.arc(tx + 38 + sway, floorY - 305, 68, 0, Math.PI * 2);
      ctx.moveTo(tx + sway * 1.1 + 76, floorY - 365);
      ctx.arc(tx + sway * 1.1, floorY - 365, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fruitCol;
      for (const [dx, dy] of [[-42, -300], [18, -355], [46, -295], [-10, -285]] as const) {
        ctx.beginPath();
        ctx.arc(tx + dx + sway, floorY + dy, 13, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Travertine patio stone tiles
    ctx.fillStyle = "#D8C7AE";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_barber_hot_towel_station") {
    // Sleek gentleman's grooming & hot-towel refresh counter with backlit circular mirror & oak cabinetry
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#18202C");
    wall.addColorStop(1, "#263244");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Vertical fluted oak accent slat wall on left
    for (let s = 0; s < 10; s++) {
      ctx.fillStyle = s % 2 === 0 ? "#7C5333" : "#5A3B23";
      ctx.fillRect(48 + s * 32, 460, 22, floorY - 460);
    }

    // Warm LED halo & large circular vanity mirror on right
    const mx = 735;
    const my = 760;
    const halo = ctx.createRadialGradient(mx, my, 150, mx, my, 245);
    halo.addColorStop(0, "rgba(255, 228, 156, 0.72)");
    halo.addColorStop(1, "rgba(255, 228, 156, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 245, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(mx, my, 175, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Grounded matte-slate & walnut grooming vanity cabinet flush on floorY with rolled white cotton towels
    ctx.fillStyle = "#334155";
    ctx.fillRect(475, floorY - 285, 520, 285);
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(465, floorY - 305, 540, 24);
    for (let t = 0; t < 3; t++) {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(845 + t * 42, floorY - 325, 19, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#1E2530";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "panoramic_rooftop_telescope_deck") {
    // Clean twilight urban observation terrace with glass balustrade, brass telescope & illuminated skyline
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(0.55, "#1E3A8A");
    sky.addColorStop(1, "#F59E0B");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Illuminated modern skyline towers across twilight horizon
    const towers = [
      { x: 55, w: 145, h: 460 },
      { x: 225, w: 170, h: 590 },
      { x: 430, w: 150, h: 510 },
      { x: 620, w: 185, h: 640 },
      { x: 840, w: 175, h: 540 },
    ];
    for (const tw of towers) {
      ctx.fillStyle = "#172554";
      ctx.fillRect(tw.x, floorY - tw.h, tw.w, tw.h);
      ctx.fillStyle = "rgba(254, 240, 138, 0.55)";
      for (let wy = floorY - tw.h + 36; wy < floorY - 190; wy += 52) {
        ctx.fillRect(tw.x + 24, wy, tw.w - 48, 16);
      }
    }

    // Tempered glass rooftop safety balustrade with brushed steel posts
    ctx.fillStyle = "rgba(186, 230, 253, 0.22)";
    ctx.fillRect(0, floorY - 210, W, 210);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY - 220, W, 14);
    for (let p = 0; p <= 4; p++) {
      ctx.fillRect(30 + p * 250, floorY - 220, 14, 220);
    }

    // Grounded tripod & sleek brass observation telescope on right
    const tx = 815;
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(tx, floorY - 235);
    ctx.lineTo(tx - 78, floorY);
    ctx.moveTo(tx, floorY - 235);
    ctx.lineTo(tx + 78, floorY);
    ctx.moveTo(tx, floorY - 235);
    ctx.lineTo(tx, floorY);
    ctx.stroke();

    ctx.save();
    ctx.translate(tx, floorY - 245);
    ctx.rotate(-0.34);
    ctx.fillStyle = "#D4AF63";
    ctx.beginPath();
    ctx.roundRect(-95, -20, 190, 40, 12);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "bespoke_shoe_shine_leather_lounge") {
    // Classic gentleman's cognac-leather & mahogany footwear and travel-accessories care atelier
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E2923");
    wall.addColorStop(1, "#2D3F35");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Wainscoting oak trim
    ctx.fillStyle = "#4A2E1B";
    ctx.fillRect(0, floorY - 310, W, 310);
    ctx.fillStyle = "#B48446";
    ctx.fillRect(0, floorY - 320, W, 12);

    // Framed botanical & architectural line-art prints (0 faces!)
    for (let f = 0; f < 2; f++) {
      const fx = 120 + f * 310;
      ctx.fillStyle = "#F8FAFC";
      ctx.strokeStyle = "#B48446";
      ctx.lineWidth = 10;
      ctx.fillRect(fx, 560, 210, 270);
      ctx.strokeRect(fx, 560, 210, 270);
      ctx.strokeStyle = "#2D3F35";
      ctx.lineWidth = 4;
      ctx.strokeRect(fx + 42, 610, 126, 170);
    }

    // Grounded tufted cognac-leather armchair on right with solid oak legs flush on floorY
    const cx = 775;
    ctx.fillStyle = "#3B2214";
    ctx.fillRect(cx - 135, floorY - 46, 22, 46);
    ctx.fillRect(cx + 113, floorY - 46, 22, 46);
    ctx.fillStyle = "#9A4E24";
    ctx.beginPath();
    ctx.roundRect(cx - 145, floorY - 320, 290, 210, 36);
    ctx.roundRect(cx - 165, floorY - 175, 330, 132, 28);
    ctx.fill();

    ctx.fillStyle = "#362216";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "scandinavian_linen_bedroom_morning") {
    // Airy Japandi-Scandinavian sunlit oak bedroom corner with billowing sheer curtains & oak bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#EAE3D7");
    wall.addColorStop(1, "#D8CEBE");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall sunlit morning window on left with gentle billowing linen curtain
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(85, 450, 340, 680);
    ctx.strokeStyle = "#C5A882";
    ctx.lineWidth = 10;
    ctx.strokeRect(85, 450, 340, 680);
    const sway = Math.sin(tSec * 1.6) * 14;
    ctx.fillStyle = "rgba(255, 250, 240, 0.86)";
    ctx.beginPath();
    ctx.moveTo(375, 440);
    ctx.quadraticCurveTo(445 + sway, 820, 420 + sway * 1.2, floorY);
    ctx.lineTo(350, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded natural oak slatted bench on right with folded cream throw
    ctx.fillStyle = "#B88E5E";
    ctx.fillRect(555, floorY - 155, 445, 26);
    ctx.fillRect(585, floorY - 129, 26, 129);
    ctx.fillRect(945, floorY - 129, 26, 129);
    ctx.fillStyle = "#F8F4EC";
    ctx.beginPath();
    ctx.roundRect(685, floorY - 210, 210, 58, 16);
    ctx.fill();

    // Warm bleached-oak parquet floor
    ctx.fillStyle = "#C9A87C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "glass_conservatory_chess_table") {
    // Sunlit iron-and-glass garden conservatory with inlaid wooden chess side-table & lush ferns
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#8EC5E8");
    sky.addColorStop(1, "#DFF2E6");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Conservatory arched iron glazing mullions
    ctx.strokeStyle = "#2C3E35";
    ctx.lineWidth = 10;
    for (let x = 90; x < W; x += 225) {
      ctx.beginPath();
      ctx.moveTo(x, 380);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 680);
    ctx.lineTo(W, 680);
    ctx.moveTo(0, 1020);
    ctx.lineTo(W, 1020);
    ctx.stroke();

    // Grounded walnut pedestal table on right with inlaid checkerboard top
    const tx = 770;
    ctx.fillStyle = "#4A2E1B";
    ctx.fillRect(tx - 18, floorY - 245, 36, 225);
    ctx.beginPath();
    ctx.roundRect(tx - 95, floorY - 22, 190, 22, [10, 10, 0, 0]);
    ctx.fill();
    ctx.fillRect(tx - 145, floorY - 270, 290, 28);
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = c % 2 === 0 ? "#FDE68A" : "#78350F";
      ctx.fillRect(tx - 108 + c * 36, floorY - 276, 36, 8);
    }

    // Terracotta conservatory tile floor
    ctx.fillStyle = "#8D5B3E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "mountain_chalet_stone_hearth_lounge") {
    // Cozy alpine timber chalet lounge with grounded river-stone hearth & panoramic snowy pine window
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#382417");
    wall.addColorStop(1, "#543724");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Panoramic window on left showing crisp blue sky & snow-dusted alpine peaks
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(75, 510, 390, 490);
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(75, 1000);
    ctx.lineTo(210, 745);
    ctx.lineTo(340, 885);
    ctx.lineTo(420, 780);
    ctx.lineTo(465, 1000);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#291A10";
    ctx.lineWidth = 14;
    ctx.strokeRect(75, 510, 390, 490);

    // Grounded river-stone fireplace chimney breast on right with warm flickering hearth glow
    const hx = 790;
    ctx.fillStyle = "#57534E";
    ctx.fillRect(hx - 185, 420, 370, floorY - 420);
    ctx.fillStyle = "#3B2314";
    ctx.fillRect(hx - 210, floorY - 340, 420, 34);
    ctx.fillStyle = "#1C1917";
    ctx.beginPath();
    ctx.roundRect(hx - 115, floorY - 245, 230, 245, [95, 95, 0, 0]);
    ctx.fill();

    const fg = ctx.createRadialGradient(hx, floorY - 85, 10, hx, floorY - 85, 220);
    fg.addColorStop(0, "rgba(255, 188, 86, 0.72)");
    fg.addColorStop(1, "rgba(255, 188, 86, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(hx, floorY - 85, 220, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(hx - 48, floorY - 16);
    ctx.quadraticCurveTo(hx - 12, floorY - 135 - Math.sin(tSec * 7) * 14, hx, floorY - 145);
    ctx.quadraticCurveTo(hx + 18, floorY - 125 + Math.cos(tSec * 6) * 12, hx + 48, floorY - 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#2E1C11";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "city_bicycle_avenue_plane_trees") {
    // Scrolling sunlit European boulevard promenade lined with dappled plane trees & wrought-iron lamps
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#5B9BD5");
    sky.addColorStop(1, "#E2F1F8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Background classic cream limestone apartment facades scrolling gently in parallax (2-building period = 840px)
    const bgScroll = (((cameraWorldX * 0.35) % 840) + 840) % 840;
    for (let b = -1; b <= 5; b++) {
      const bx = b * 420 - bgScroll;
      if (bx > W + 40 || bx < -440) continue;
      ctx.fillStyle = Math.abs(b) % 2 === 0 ? "#EFE6D5" : "#E2D5BE";
      ctx.fillRect(bx, 520, 405, floorY - 520);
      ctx.fillStyle = "#64748B";
      for (let wy = 620; wy < floorY - 220; wy += 190) {
        ctx.fillRect(bx + 55, wy, 95, 130);
        ctx.fillRect(bx + 235, wy, 95, 130);
      }
    }

    // Midground leafy plane trees scrolling at 1:1 with pavement (seamless 540px wrap)
    const treeScroll = ((cameraWorldX % 540) + 540) % 540;
    const sway = Math.sin(tSec * 1.8) * 9;
    for (let t = -1; t <= 3; t++) {
      const tx = t * 540 - treeScroll + 160;
      ctx.fillStyle = "#6B5B4B";
      ctx.fillRect(tx - 18, floorY - 380, 36, 380);
      ctx.fillStyle = "#2E7D47";
      ctx.beginPath();
      ctx.arc(tx - 65 + sway, floorY - 430, 125, 0, Math.PI * 2);
      ctx.moveTo(tx + 65 + sway + 125, floorY - 430);
      ctx.arc(tx + 65 + sway, floorY - 430, 125, 0, Math.PI * 2);
      ctx.moveTo(tx + sway + 140, floorY - 520);
      ctx.arc(tx + sway, floorY - 520, 140, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boulevard stone sidewalk with exact 1:1 locked floor seams (0.00px foot slip!)
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, 18);
    ctx.strokeStyle = "rgba(30, 41, 59, 0.28)";
    ctx.lineWidth = 4;
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x - 95, H);
      ctx.stroke();
    }
    return;
  }

  if (sceneId === "coastal_cliff_stone_belvedere_walk") {
    // Scrolling Mediterranean coastal limestone belvedere promenade above shimmering azure sea
    const sky = ctx.createLinearGradient(0, 0, 0, 1020);
    sky.addColorStop(0, "#2563EB");
    sky.addColorStop(1, "#BAE6FD");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 1020);

    // Deep azure Mediterranean sea horizon
    const sea = ctx.createLinearGradient(0, 1020, 0, floorY);
    sea.addColorStop(0, "#0284C7");
    sea.addColorStop(1, "#0D9488");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 1020, W, floorY - 1020);

    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    for (let s = 0; s < 8; s++) {
      const sx = 90 + s * 130 + Math.sin(tSec * 2.1 + s) * 18;
      ctx.fillRect(sx, 1065 + (s % 3) * 58, 68, 5);
    }

    // Scrolling classical carved limestone belvedere balustrade grounded on floorY
    ctx.fillStyle = "#F1E9DA";
    ctx.fillRect(0, floorY - 175, W, 24);
    ctx.fillRect(0, floorY - 36, W, 36);
    for (let x = -scroll; x < W + 360; x += 90) {
      ctx.fillStyle = "#E5D9C3";
      ctx.beginPath();
      ctx.roundRect(x, floorY - 151, 28, 115, 10);
      ctx.fill();
    }

    // Sunlit limestone promenade deck with 1:1 locked floor seams
    ctx.fillStyle = "#D6C7B2";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(100, 82, 62, 0.28)";
    ctx.lineWidth = 4;
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x - 85, H);
      ctx.stroke();
    }
    return;
  }

  if (sceneId === "modern_co_living_oak_kitchenette") {
    // Sunlit contemporary oak-and-terrazzo apartment kitchen island with copper pour-over kettle
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F5F2EB");
    wall.addColorStop(1, "#E5DEC9");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Upper oak floating shelf with ceramic mugs on back wall
    ctx.fillStyle = "#A47548";
    ctx.fillRect(110, 680, 440, 22);
    for (let m = 0; m < 4; m++) {
      ctx.fillStyle = m % 2 === 0 ? "#0F766E" : "#F8FAFC";
      ctx.beginPath();
      ctx.roundRect(150 + m * 95, 622, 46, 58, 8);
      ctx.fill();
    }

    // Grounded oak-slat & white-terrazzo kitchen counter on right flush on floorY + copper kettle
    ctx.fillStyle = "#9C6B3F";
    ctx.fillRect(520, floorY - 295, 490, 295);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(505, floorY - 320, 520, 28);

    // Gleaming copper gooseneck coffee kettle on counter
    ctx.fillStyle = "#C26D3B";
    ctx.beginPath();
    ctx.moveTo(735, floorY - 320);
    ctx.lineTo(750, floorY - 395);
    ctx.lineTo(805, floorY - 395);
    ctx.lineTo(820, floorY - 320);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#C9B393";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "airport_boarding_gate_glass_bridge") {
    // Sleek panoramic airport departure lounge overlooking sunlit tarmac & sleek airliner tail fin
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#38BDF8");
    sky.addColorStop(0.65, "#E0F2FE");
    sky.addColorStop(1, "#FDE68A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Tarmac horizon & sleek parked commercial airliner tail silhouette outside glass
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, 1140, W, floorY - 1140);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(460, 1025, 480, 96);
    ctx.fillStyle = "#0284C7";
    ctx.beginPath();
    ctx.moveTo(820, 1025);
    ctx.lineTo(940, 815);
    ctx.lineTo(995, 815);
    ctx.lineTo(940, 1025);
    ctx.closePath();
    ctx.fill();

    // Terminal floor-to-ceiling aluminum glass mullions & grounded leather gate seating on right
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 14;
    for (let x = 120; x < W; x += 280) {
      ctx.beginPath();
      ctx.moveTo(x, 360);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(645, floorY - 82, 32, 82);
    ctx.fillRect(915, floorY - 82, 32, 82);
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.roundRect(615, floorY - 145, 360, 66, 16);
    ctx.roundRect(630, floorY - 255, 155, 110, 18);
    ctx.roundRect(805, floorY - 255, 155, 110, 18);
    ctx.fill();

    // Polished terrazzo terminal floor
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_concrete_courtyard_bamboo") {
    // Architectural board-formed concrete & warm cedar courtyard with grounded bamboo planter
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#94A3B8");
    wall.addColorStop(1, "#CBD5E1");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Architectural concrete panel grid & warm cedar accent wall on left
    ctx.fillStyle = "#8C5A36";
    ctx.fillRect(0, 480, 340, floorY - 480);
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 3;
    for (let y = 560; y < floorY; y += 220) {
      ctx.strokeRect(340, y, W - 340, 220);
    }

    // Grounded charcoal planter box on right with swaying emerald bamboo stalks
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(670, floorY - 145, 330, 145);
    for (let b = 0; b < 5; b++) {
      const bx = 715 + b * 58;
      const sway = Math.sin(tSec * 1.8 + b) * 10;
      ctx.strokeStyle = "#15803D";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(bx, floorY - 145);
      ctx.quadraticCurveTo(bx + sway * 0.5, 860, bx + sway, 510);
      ctx.stroke();
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "classic_wooden_sailboat_marina_quay") {
    // Scrolling sunny harbor marina stone quay alongside moored varnished-mahogany wooden sailboats
    const sky = ctx.createLinearGradient(0, 0, 0, 1020);
    sky.addColorStop(0, "#3B82F6");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 1020);

    const water = ctx.createLinearGradient(0, 1020, 0, floorY);
    water.addColorStop(0, "#0369A1");
    water.addColorStop(1, "#0EA5E9");
    ctx.fillStyle = water;
    ctx.fillRect(0, 1020, W, floorY - 1020);

    // Subtle sunlit harbor water shimmer lines
    ctx.fillStyle = "rgba(224, 242, 254, 0.24)";
    for (let w = 0; w < 9; w++) {
      const wx = 40 + w * 118 + Math.sin(tSec * 1.45 + w * 1.3) * 16;
      const wy = 1048 + (w % 3) * 44;
      ctx.fillRect(wx, wy, 58 + (w % 2) * 24, 4);
    }

    // Moored classic wooden sailboats bobbing gently in parallax (world-locked phase = 0% wrap snap!)
    const boatScrollRaw = cameraWorldX * 0.45;
    const baseBoatIdx = Math.floor(boatScrollRaw / 620);
    const boatScroll = boatScrollRaw - baseBoatIdx * 620;
    for (let b = -1; b <= 2; b++) {
      const boatIdx = b + baseBoatIdx;
      const bx = b * 620 - boatScroll + 260;
      const bob = Math.sin(tSec * 2.0 + boatIdx * 1.7) * 8;
      const mastSway = Math.sin(tSec * 1.55 + boatIdx * 1.7 + 0.5) * 6;
      // Tall spruce mast & furled cream sail boom
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(bx, 1180 + bob);
      ctx.lineTo(bx + mastSway, 540 + bob);
      ctx.stroke();
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(bx + mastSway * 0.3, 980 + bob);
      ctx.lineTo(bx + 185 + mastSway * 0.3, 975 + bob + mastSway * 0.35);
      ctx.stroke();
      // Varnished mahogany hull
      ctx.fillStyle = "#7C2D12";
      ctx.beginPath();
      ctx.moveTo(bx - 165, 1175 + bob);
      ctx.lineTo(bx + 195, 1175 + bob);
      ctx.lineTo(bx + 150, 1245 + bob);
      ctx.lineTo(bx - 130, 1245 + bob);
      ctx.closePath();
      ctx.fill();
    }

    // Dressed-granite marina quay edge & bollards scrolling 1:1 with floorY
    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY - 32, W, 32);
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(x + 40, floorY - 82, 42, 50);
      ctx.fillRect(x + 30, floorY - 94, 62, 16);
    }

    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(30, 41, 59, 0.26)";
    ctx.lineWidth = 4;
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x - 90, H);
      ctx.stroke();
    }
    return;
  }

  if (sceneId === "sunlit_ceramic_pottery_wheel_atelier") {
    // Warm artisan stoneware pottery studio with grounded oak display racks of handmade vases
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#EDE0D0");
    wall.addColorStop(1, "#D5C1A9");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Arched studio daylight window on left
    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.roundRect(85, 490, 290, 560, [145, 145, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = "#8C6239";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Grounded solid timber shelving unit on right displaying matte terracotta & celadon vases
    ctx.fillStyle = "#7C5230";
    ctx.fillRect(495, 520, 22, floorY - 520);
    ctx.fillRect(965, 520, 22, floorY - 520);
    const vaseCols = ["#C26D4A", "#5F8D7E", "#D9A066", "#E2E8F0"];
    for (let s = 0; s < 3; s++) {
      const sy = 720 + s * 235;
      ctx.fillStyle = "#8C5E38";
      ctx.fillRect(495, sy, 492, 20);
      for (let v = 0; v < 4; v++) {
        const vx = 555 + v * 112;
        ctx.fillStyle = vaseCols[(s + v) % vaseCols.length];
        ctx.beginPath();
        ctx.ellipse(vx, sy - 58, 34, 58, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#A88B6E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // autumn_botanical_park_iron_footbridge
  // Scrolling wrought-iron & oak park footbridge amidst golden-amber autumn trees
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#7DD3FC");
  sky.addColorStop(0.6, "#FEF3C7");
  sky.addColorStop(1, "#F59E0B");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Golden-amber & russet autumn park tree canopies scrolling gently (2-tree period = 960px)
  const treeScroll = (((cameraWorldX * 0.4) % 960) + 960) % 960;
  for (let t = -1; t <= 4; t++) {
    const tx = t * 480 - treeScroll + 120;
    if (tx > W + 240 || tx < -260) continue;
    const parity = Math.abs(t) % 2;
    const sway = Math.sin(tSec * 1.6 + parity * Math.PI) * 10;
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(tx - 18, 920, 36, floorY - 920);
    ctx.fillStyle = parity === 0 ? "#D97706" : "#B45309";
    ctx.beginPath();
    ctx.arc(tx - 60 + sway, 850, 130, 0, Math.PI * 2);
    ctx.moveTo(tx + 60 + sway + 130, 850);
    ctx.arc(tx + 60 + sway, 850, 130, 0, Math.PI * 2);
    ctx.moveTo(tx + sway + 145, 750);
    ctx.arc(tx + sway, 750, 145, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scrolling wrought-iron ornamental park bridge railing grounded on floorY
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, floorY - 185);
  ctx.lineTo(W, floorY - 185);
  ctx.moveTo(0, floorY - 26);
  ctx.lineTo(W, floorY - 26);
  ctx.stroke();

  ctx.lineWidth = 6;
  for (let x = -scroll; x < W + 360; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, floorY - 185);
    ctx.lineTo(x, floorY);
    ctx.moveTo(x + 45 + 32, floorY - 105);
    ctx.arc(x + 45, floorY - 105, 32, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Oak bridge plank deck with 1:1 locked floor seams
  ctx.fillStyle = "#6B442A";
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.strokeStyle = "rgba(28, 17, 10, 0.36)";
  ctx.lineWidth = 4;
  for (let x = -scroll; x < W + 360; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, floorY);
    ctx.lineTo(x - 65, H);
    ctx.stroke();
  }
}
