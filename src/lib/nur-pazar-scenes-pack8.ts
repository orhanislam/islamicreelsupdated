/**
 * NUR PAZAR EVERYDAY SCENES — PACK 8 (+16 Secular Commercial Lifestyle Locations -> 144 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women, 0% crosses/bells. 100% deterministic 60fps cel-shaded
 * Canvas 2D with grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack8SceneId =
  | "nordic_sauna_cedar_lounge_towels"
  | "italian_espresso_roastery_copper_bar"
  | "glass_greenhouse_citrus_orangerie"
  | "minimalist_concrete_loft_velvet_rug"
  | "vintage_watchmaker_brass_bench"
  | "boutique_menswear_linen_showroom"
  | "japanese_tatami_garden_veranda"
  | "airport_business_lounge_tarmac_view"
  | "coastal_limestone_terrace_pergola"
  | "craft_paper_stationery_atelier"
  | "modern_penthouse_fireplace_hearth"
  | "sunlit_ceramic_pottery_gallery"
  | "autumn_maple_boulevard_stone_walk"
  | "harbor_boardwalk_wooden_lighthouse_walk"
  | "european_arcade_glass_galleria_walk"
  | "mountain_pine_footbridge_stream_walk";

export const NUR_CINEMA_PACK8_SCENES: readonly NurCinemaPack8SceneId[] = [
  "nordic_sauna_cedar_lounge_towels",
  "italian_espresso_roastery_copper_bar",
  "glass_greenhouse_citrus_orangerie",
  "minimalist_concrete_loft_velvet_rug",
  "vintage_watchmaker_brass_bench",
  "boutique_menswear_linen_showroom",
  "japanese_tatami_garden_veranda",
  "airport_business_lounge_tarmac_view",
  "coastal_limestone_terrace_pergola",
  "craft_paper_stationery_atelier",
  "modern_penthouse_fireplace_hearth",
  "sunlit_ceramic_pottery_gallery",
  "autumn_maple_boulevard_stone_walk",
  "harbor_boardwalk_wooden_lighthouse_walk",
  "european_arcade_glass_galleria_walk",
  "mountain_pine_footbridge_stream_walk",
] as const;

export function isNurCinemaPack8Scene(id: string): id is NurCinemaPack8SceneId {
  return (NUR_CINEMA_PACK8_SCENES as readonly string[]).includes(id);
}

export function isNurPack8StationaryScene(id: string): boolean {
  return (
    id === "nordic_sauna_cedar_lounge_towels" ||
    id === "italian_espresso_roastery_copper_bar" ||
    id === "glass_greenhouse_citrus_orangerie" ||
    id === "minimalist_concrete_loft_velvet_rug" ||
    id === "vintage_watchmaker_brass_bench" ||
    id === "boutique_menswear_linen_showroom" ||
    id === "japanese_tatami_garden_veranda" ||
    id === "airport_business_lounge_tarmac_view" ||
    id === "coastal_limestone_terrace_pergola" ||
    id === "craft_paper_stationery_atelier" ||
    id === "modern_penthouse_fireplace_hearth" ||
    id === "sunlit_ceramic_pottery_gallery"
  );
}

export function drawNurCinemaPack8Scene(
  ctx: any,
  sceneId: NurCinemaPack8SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "nordic_sauna_cedar_lounge_towels") {
    // Warm Scandinavian horizontal-plank cedar relaxation lounge with folded cotton towels & frosted skylight
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#4B2E1E");
    wall.addColorStop(1, "#7B4F33");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Horizontal cedar wood planking seams
    ctx.strokeStyle = "rgba(42, 23, 13, 0.42)";
    ctx.lineWidth = 4;
    for (let y = 460; y < floorY; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Tall frosted Nordic pine window on left with soft pale-blue daylight
    ctx.fillStyle = "#E0F2FE";
    ctx.fillRect(80, 540, 290, 540);
    ctx.strokeStyle = "#3E2618";
    ctx.lineWidth = 14;
    ctx.strokeRect(80, 540, 290, 540);

    // Grounded cedar slat lounge bench on right flush on floorY with stacked rolled cotton towels
    ctx.fillStyle = "#5C3A24";
    ctx.fillRect(580, floorY - 190, 28, 190);
    ctx.fillRect(942, floorY - 190, 28, 190);
    ctx.fillStyle = "#A47148";
    ctx.fillRect(555, floorY - 216, 440, 32);

    // Neatly stacked crisp white spa towels & wooden bucket on bench
    for (let t = 0; t < 3; t++) {
      ctx.fillStyle = t % 2 === 0 ? "#F8FAFC" : "#E2E8F0";
      ctx.beginPath();
      ctx.roundRect(625, floorY - 252 - t * 32, 160, 28, 12);
      ctx.fill();
    }
    ctx.fillStyle = "#8B5E3C";
    ctx.fillRect(835, floorY - 296, 86, 80);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(835, floorY - 275, 86, 7);
    ctx.fillRect(835, floorY - 242, 86, 7);

    // Warm dark-slate spa floor tiles
    ctx.fillStyle = "#262220";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "italian_espresso_roastery_copper_bar") {
    // Artisan Milanese copper-and-walnut espresso roastery bar with hanging globe lights & coffee sacks
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1D1410");
    wall.addColorStop(1, "#3A271E");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Subtle herringbone warm brick accent panel behind espresso shelves
    ctx.fillStyle = "#4D3226";
    ctx.fillRect(80, 540, W - 160, 520);
    for (let row = 0; row < 2; row++) {
      const sy = 710 + row * 180;
      ctx.fillStyle = "#2B1B13";
      ctx.fillRect(110, sy, 420, 18);
      for (let jar = 0; jar < 4; jar++) {
        ctx.fillStyle = jar % 2 === 0 ? "#C26D3D" : "#78350F";
        ctx.beginPath();
        ctx.roundRect(138 + jar * 96, sy - 74, 62, 74, 10);
        ctx.fill();
      }
    }

    // Anchored brushed-copper ceiling pendant globes
    for (const px of [260, 540, 820]) {
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 470);
      ctx.stroke();
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.arc(px, 498, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded walnut & polished-copper espresso counter on right flush on floorY
    ctx.fillStyle = "#5A3825";
    ctx.fillRect(545, floorY - 245, 475, 245);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(535, floorY - 265, 495, 22);
    // Gleaming copper espresso machine silhouette on countertop
    ctx.fillStyle = "#B4532A";
    ctx.beginPath();
    ctx.roundRect(655, floorY - 405, 250, 140, 14);
    ctx.fill();
    ctx.fillStyle = "#D97706";
    ctx.fillRect(675, floorY - 380, 210, 42);
    // Gentle coffee steam wisps rising strictly above espresso machine on right (far from hero!)
    ctx.strokeStyle = "rgba(255, 247, 237, 0.42)";
    ctx.lineWidth = 4;
    for (let s = 0; s < 2; s++) {
      const sx = 740 + s * 75;
      const sway = Math.sin(tSec * 2.2 + s) * 10;
      ctx.beginPath();
      ctx.moveTo(sx, floorY - 412);
      ctx.quadraticCurveTo(sx + sway, floorY - 455, sx - sway * 0.6, floorY - 495);
      ctx.stroke();
    }

    ctx.fillStyle = "#221814";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "glass_greenhouse_citrus_orangerie") {
    // Sunlit wrought-iron & glass botanical orangerie with potted lemon trees & terracotta floor
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#38BDF8");
    sky.addColorStop(0.55, "#BAE6FD");
    sky.addColorStop(1, "#FEF9C3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Arched sage-green iron conservatory ribs framing the glass panes
    ctx.strokeStyle = "#335C4E";
    ctx.lineWidth = 10;
    for (let x = 90; x <= W - 90; x += 225) {
      ctx.beginPath();
      ctx.moveTo(x, 420);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.lineTo(W, 620);
    ctx.moveTo(0, 960);
    ctx.lineTo(W, 960);
    ctx.stroke();

    // Two grounded terracotta planters with lush lemon trees flush on floorY
    for (const tx of [185, 890]) {
      const sway = Math.sin(tSec * 1.4 + tx * 0.01) * 4;
      ctx.fillStyle = "#C25E36";
      ctx.beginPath();
      ctx.moveTo(tx - 58, floorY);
      ctx.lineTo(tx - 74, floorY - 135);
      ctx.lineTo(tx + 74, floorY - 135);
      ctx.lineTo(tx + 58, floorY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5C3D28";
      ctx.fillRect(tx - 12, floorY - 305, 24, 170);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(tx + sway, floorY - 345, 92, 0, Math.PI * 2);
      ctx.fill();
      // Bright sunlit yellow lemons nested inside canopy
      ctx.fillStyle = "#FACC15";
      for (const [lx, ly] of [
        [-34, -355],
        [32, -372],
        [6, -315],
      ]) {
        ctx.beginPath();
        ctx.ellipse(tx + lx + sway, floorY + ly, 12, 9, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Warm sun-baked terracotta flagstone conservatory floor
    ctx.fillStyle = "#A45D41";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_concrete_loft_velvet_rug") {
    // Architectural raw-concrete loft apartment with large industrial steel window & plush velvet rug showcase
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#475569");
    wall.addColorStop(1, "#64748B");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall industrial black-steel grid window on left with bright soft-overcast daylight
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(75, 490, 390, 620);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 10;
    ctx.strokeRect(75, 490, 390, 620);
    for (let x = 205; x < 465; x += 130) {
      ctx.beginPath();
      ctx.moveTo(x, 490);
      ctx.lineTo(x, 1110);
      ctx.stroke();
    }
    for (let y = 695; y < 1110; y += 205) {
      ctx.beginPath();
      ctx.moveTo(75, y);
      ctx.lineTo(465, y);
      ctx.stroke();
    }

    // Grounded low charcoal-linen minimalist sofa & oak side table on right flush on floorY
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.roundRect(570, floorY - 225, 430, 195, 16);
    ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(595, floorY - 155, 380, 95, 12);
    ctx.fill();
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(595, floorY - 30, 18, 30);
    ctx.fillRect(955, floorY - 30, 18, 30);

    // Warm oak herringbone parquet floor with centered plush emerald velvet rug
    ctx.fillStyle = "#B68C5F";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#065F46";
    ctx.beginPath();
    ctx.roundRect(140, floorY + 34, 800, 165, 14);
    ctx.fill();
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 5;
    ctx.strokeRect(164, floorY + 52, 752, 129);
    return;
  }

  if (sceneId === "vintage_watchmaker_brass_bench") {
    // Swiss heritage horology workshop with walnut cabinet drawers, brass wall regulator & magnifying bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1A2226");
    wall.addColorStop(1, "#2F3E46");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall walnut horology cabinet on left with neat brass-handled micro-drawers
    ctx.fillStyle = "#4A2F1E";
    ctx.fillRect(72, 580, 310, floorY - 580);
    for (let r = 0; r < 6; r++) {
      const ry = 620 + r * 118;
      ctx.fillStyle = "#6B442A";
      ctx.fillRect(94, ry, 266, 94);
      ctx.fillStyle = "#D4AF63";
      ctx.beginPath();
      ctx.arc(227, ry + 47, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Classic circular brass wall regulator clock on right wall (purely geometric hands ticking smoothly)
    const clockX = 770;
    const clockY = 740;
    ctx.fillStyle = "#D4AF63";
    ctx.beginPath();
    ctx.arc(clockX, clockY, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.arc(clockX, clockY, 98, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX + Math.cos(tSec * 0.15 - 1.2) * 56, clockY + Math.sin(tSec * 0.15 - 1.2) * 56);
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX + Math.cos(tSec * 1.1) * 78, clockY + Math.sin(tSec * 1.1) * 78);
    ctx.stroke();

    // Grounded oak watchmaker workbench on right flush on floorY with articulated brass task lamp
    ctx.fillStyle = "#5C3A22";
    ctx.fillRect(585, floorY - 235, 28, 235);
    ctx.fillRect(948, floorY - 235, 28, 235);
    ctx.fillStyle = "#8C5D3B";
    ctx.fillRect(560, floorY - 262, 445, 32);
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(910, floorY - 262);
    ctx.lineTo(935, floorY - 395);
    ctx.lineTo(845, floorY - 435);
    ctx.stroke();

    ctx.fillStyle = "#261E19";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "boutique_menswear_linen_showroom") {
    // Crisp tailoring showroom with brushed-brass garment rack, folded linen shirts & oak pedestal display
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E7E2D8");
    wall.addColorStop(1, "#F5F2EB");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Recessed warm-walnut tailoring wardrobe niche on left
    ctx.fillStyle = "#5C402C";
    ctx.fillRect(72, 540, 380, floorY - 540);
    ctx.strokeStyle = "#D4AF63";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(98, 760);
    ctx.lineTo(426, 760);
    ctx.stroke();
    // Hanging tailored linen jackets on brass rail (clean minimal garments, 0 faces!)
    const jacketCols = ["#1E293B", "#334155", "#78716C", "#0F4C5C", "#475569"];
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = jacketCols[j];
      ctx.beginPath();
      ctx.roundRect(114 + j * 62, 780, 48, 280, 8);
      ctx.fill();
    }

    // Grounded white-oak fragrance & accessory display pedestal on right flush on floorY
    ctx.fillStyle = "#C8A985";
    ctx.fillRect(675, floorY - 245, 250, 245);
    ctx.fillStyle = "#E2D2BC";
    ctx.fillRect(660, floorY - 265, 280, 22);
    // Sleek folded pocket-square box & brass display tray on pedestal
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(730, floorY - 315, 140, 50);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(785, floorY - 315, 30, 50);

    // Warm travertine showroom floor
    ctx.fillStyle = "#C2B5A3";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "japanese_tatami_garden_veranda") {
    // Serene Kyoto timber engawa veranda with shoji sliding screens opening to a raked gravel & bamboo garden
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1C312B");
    sky.addColorStop(0.52, "#385E50");
    sky.addColorStop(1, "#A7C4B5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Softly swaying vertical bamboo culms in the garden beyond the veranda
    for (let b = 0; b < 7; b++) {
      const bx = 260 + b * 105;
      const sway = Math.sin(tSec * 1.4 + b) * 6;
      ctx.strokeStyle = b % 2 === 0 ? "#2D6A4F" : "#40916C";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(bx, floorY - 120);
      ctx.quadraticCurveTo(bx + sway * 0.5, 860, bx + sway, 460);
      ctx.stroke();
    }

    // Raked pale-grey zen gravel garden bed outside veranda edge
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY - 135, W, 135);
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 4;
    for (let r = 0; r < 4; r++) {
      const ry = floorY - 110 + r * 28;
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(W, ry);
      ctx.stroke();
    }

    // Left sliding translucent shoji paper lattice panel & grounded cedar engawa post flush on floorY
    ctx.fillStyle = "#F8F5EE";
    ctx.fillRect(0, 480, 235, floorY - 480);
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 6;
    for (let x = 0; x <= 235; x += 78) {
      ctx.beginPath();
      ctx.moveTo(x, 480);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    for (let y = 520; y < floorY; y += 110) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(235, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#4A2F1D";
    ctx.fillRect(W - 92, 460, 42, floorY - 460);
    ctx.fillRect(0, 460, W, 38);

    // Warm woven tatami & polished hinoki engawa floor
    ctx.fillStyle = "#B8A575";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "airport_business_lounge_tarmac_view") {
    // Sleek modern airport executive lounge with panoramic angled runway window & cognac leather armchairs
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E3A5F");
    sky.addColorStop(0.55, "#60A5FA");
    sky.addColorStop(1, "#FDE68A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant tarmac apron & sleek parked white airliner tail fin outside panoramic glass
    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, 1140, W, floorY - 1140);
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(640, 1140);
    ctx.lineTo(790, 1140);
    ctx.lineTo(870, 995);
    ctx.lineTo(805, 995);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0EA5E9";
    ctx.fillRect(620, 1110, 220, 32);

    // Angled dark-aluminum panoramic lounge window mullions grounded on floorY
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 14;
    for (const x of [160, 540, 920]) {
      ctx.beginPath();
      ctx.moveTo(x, 450);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 440, W, 36);

    // Grounded walnut side console & cognac lounge armchair on right flush on floorY
    ctx.fillStyle = "#9A4E24";
    ctx.beginPath();
    ctx.roundRect(655, floorY - 235, 290, 200, 20);
    ctx.fill();
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(695, floorY - 35, 18, 35);
    ctx.fillRect(885, floorY - 35, 18, 35);

    // Matte-charcoal lounge carpet floor
    ctx.fillStyle = "#27303F";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "coastal_limestone_terrace_pergola") {
    // Sunlit Aegean/Mediterranean limestone terrace with whitewashed timber pergola & turquoise bay horizon
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Sparkling turquoise sea horizon & gentle animated shimmer bands
    ctx.fillStyle = "#0369A1";
    ctx.fillRect(0, 1080, W, floorY - 1080);
    ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
    ctx.lineWidth = 4;
    for (let w = 0; w < 4; w++) {
      const wy = 1135 + w * 48;
      ctx.beginPath();
      ctx.moveTo(90 + Math.sin(tSec * 1.5 + w) * 28, wy);
      ctx.lineTo(980 + Math.cos(tSec * 1.3 + w) * 28, wy);
      ctx.stroke();
    }

    // Whitewashed limestone terrace balustrade & timber pergola columns grounded flush on floorY
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(0, floorY - 125, W, 125);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(68, 520, 48, floorY - 520);
    ctx.fillRect(W - 116, 520, 48, floorY - 520);
    // Warm cedar overhead pergola rafters casting crisp coastal shade
    ctx.fillStyle = "#8C5E3C";
    ctx.fillRect(42, 498, W - 84, 34);
    for (let r = 0; r < 6; r++) {
      ctx.fillRect(145 + r * 150, 478, 22, 46);
    }

    // Sun-warmed travertine limestone terrace tiles
    ctx.fillStyle = "#D6CFC2";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "craft_paper_stationery_atelier") {
    // Tactile Japanese/European stationery & fountain-pen atelier with vertical paper-roll rack & oak desk
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#DED6C8");
    wall.addColorStop(1, "#EFEAE0");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall vertical birch dowel rack displaying colorful fine cotton paper rolls on left
    ctx.fillStyle = "#B68E63";
    ctx.fillRect(78, 560, 355, floorY - 560);
    const paperCols = ["#1E3A5F", "#065F46", "#9A3412", "#D97706", "#334155", "#7C2D12"];
    for (let p = 0; p < 6; p++) {
      ctx.fillStyle = paperCols[p];
      ctx.beginPath();
      ctx.roundRect(104 + p * 52, 620, 38, floorY - 650, 12);
      ctx.fill();
    }

    // Grounded drafting table on right flush on floorY with open cream sketchbook & brass inkwell
    ctx.fillStyle = "#7C5638";
    ctx.fillRect(585, floorY - 225, 28, 225);
    ctx.fillRect(948, floorY - 225, 28, 225);
    ctx.fillStyle = "#C69F73";
    ctx.fillRect(555, floorY - 252, 450, 32);
    ctx.fillStyle = "#FFFBEB";
    ctx.fillRect(665, floorY - 270, 185, 18);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(885, floorY - 294, 34, 42);

    ctx.fillStyle = "#9C7B5A";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_penthouse_fireplace_hearth") {
    // Evening luxury penthouse living room with monolithic travertine hearth, warm amber fireglow & city skyline
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#111622");
    wall.addColorStop(1, "#232B3A");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Evening panoramic window on left showing warm twinkling distant skyline lights
    ctx.fillStyle = "#0B1324";
    ctx.fillRect(72, 500, 350, 660);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 8;
    ctx.strokeRect(72, 500, 350, 660);
    for (let b = 0; b < 5; b++) {
      const bx = 92 + b * 64;
      const bh = 180 + (b % 3) * 85;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(bx, 1160 - bh, 50, bh);
      ctx.fillStyle = "#FDE68A";
      ctx.fillRect(bx + 12, 1160 - bh + 24, 10, 14);
      ctx.fillRect(bx + 28, 1160 - bh + 52, 10, 14);
    }

    // Grounded monolithic travertine fireplace chimney & linear amber hearth flush on floorY (right side)
    ctx.fillStyle = "#C7BEB1";
    ctx.fillRect(560, 460, 445, floorY - 460);
    ctx.fillStyle = "#141414";
    ctx.fillRect(615, floorY - 235, 335, 105);
    const flicker = 1 + Math.sin(tSec * 5.2) * 0.08;
    const fg = ctx.createRadialGradient(782, floorY - 178, 12, 782, floorY - 178, 165 * flicker);
    fg.addColorStop(0, "rgba(255, 224, 130, 0.92)");
    fg.addColorStop(0.5, "rgba(234, 88, 12, 0.44)");
    fg.addColorStop(1, "rgba(234, 88, 12, 0)");
    ctx.fillStyle = fg;
    ctx.fillRect(580, floorY - 295, 405, 220);
    ctx.fillStyle = "#FB923C";
    ctx.fillRect(645, floorY - 158, 275, 24);

    // Smoked walnut wide-plank penthouse floor
    ctx.fillStyle = "#2A1F1A";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_ceramic_pottery_gallery") {
    // Minimalist sculptural gallery with recessed arched plaster alcoves showcasing matte stoneware vessels
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E5DED3");
    wall.addColorStop(1, "#F3EFE8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Three recessed curved plaster gallery niches with minimalist stoneware amphorae
    const niches = [210, 540, 870];
    const vaseCols = ["#57534E", "#B4532A", "#1E3A5F"];
    for (let i = 0; i < niches.length; i++) {
      const nx = niches[i];
      ctx.fillStyle = "#D6CEC2";
      ctx.beginPath();
      ctx.arc(nx, 760, 112, Math.PI, 0);
      ctx.lineTo(nx + 112, 1120);
      ctx.lineTo(nx - 112, 1120);
      ctx.closePath();
      ctx.fill();

      // Matte sculptural stoneware vessel resting cleanly on niche sill
      ctx.fillStyle = vaseCols[i];
      ctx.beginPath();
      ctx.ellipse(nx, 1042, 48, 72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(nx - 18, 945, 36, 36);
    }

    // Grounded travertine plinth on right foreground flush on floorY
    ctx.fillStyle = "#D4C9B8";
    ctx.fillRect(725, floorY - 195, 220, 195);
    ctx.fillStyle = "#78716C";
    ctx.beginPath();
    ctx.ellipse(835, floorY - 245, 44, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smooth micro-cement warm gallery floor
    ctx.fillStyle = "#C2B9AC";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4 WALKING / PROMENADE PARALLAX SCENES (SCROLLING SMOOTHLY WITH cameraWorldX)
  // ═══════════════════════════════════════════════════════════════════════════

  if (sceneId === "autumn_maple_boulevard_stone_walk") {
    // Crisp golden-amber autumn maple boulevard with wrought-iron streetlamps & stone promenade
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E3A5F");
    sky.addColorStop(0.55, "#60A5FA");
    sky.addColorStop(1, "#FED7AA");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Repeating parallax autumn maple trees & iron heritage lamps along boulevard (2-tree period = 720px)
    const mapleScroll = ((cameraWorldX % 720) + 720) % 720;
    for (let i = -1; i <= 5; i++) {
      const tx = i * 360 - mapleScroll;
      if (tx > W + 220 || tx < -380) continue;
      const parity = Math.abs(i) % 2;
      const sway = Math.sin(tSec * 1.5 + parity * Math.PI) * 5;
      ctx.fillStyle = "#4A2E1B";
      ctx.fillRect(tx + 95, floorY - 410, 28, 410);
      ctx.fillStyle = parity === 0 ? "#D97706" : "#C2410C";
      ctx.beginPath();
      ctx.arc(tx + 109 + sway, floorY - 460, 128, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.arc(tx + 160 + sway, floorY - 415, 78, 0, Math.PI * 2);
      ctx.fill();

      // Grounded iron streetlamp flush on floorY
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(tx + 280, floorY - 445, 14, 445);
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(tx + 287, floorY - 455, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#57534E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "harbor_boardwalk_wooden_lighthouse_walk") {
    // Sunny coastal timber boardwalk with classic red-and-white striped lighthouse & calm marina masts
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0369A1");
    sky.addColorStop(0.6, "#7DD3FC");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Calm azure harbor bay with gentle shimmering sunlight bands
    ctx.fillStyle = "#0284C7";
    ctx.fillRect(0, 1110, W, floorY - 1110);
    ctx.fillStyle = "rgba(224, 242, 254, 0.25)";
    for (let r = 0; r < 8; r++) {
      const rx = 50 + r * 130 + Math.sin(tSec * 1.4 + r * 1.2) * 16;
      ctx.fillRect(rx, 1138 + (r % 3) * 32, 62, 4);
    }

    // Distant striped coastal lighthouse gliding smoothly across distant horizon (C-infinity tanh settle!)
    const lhX = 780 - 260 * Math.tanh(Math.max(0, cameraWorldX * 0.08) / 260);
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(lhX - 88, 1138);
    ctx.lineTo(lhX - 42, 1106);
    ctx.lineTo(lhX + 116, 1106);
    ctx.lineTo(lhX + 162, 1138);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(lhX, 760, 74, 348);
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(lhX, 825, 74, 58);
    ctx.fillRect(lhX, 950, 74, 58);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(lhX - 8, 738, 90, 24);
    const beaconPulse = 0.28 + 0.16 * (0.5 + 0.5 * Math.sin(tSec * 2.2));
    ctx.fillStyle = `rgba(254, 240, 138, ${beaconPulse.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lhX + 37, 732, 28 + beaconPulse * 14, 0, Math.PI * 2);
    ctx.fill();

    // Repeating boardwalk timber posts & rope railing flush on floorY
    ctx.fillStyle = "#785233";
    ctx.fillRect(0, floorY - 115, W, 16);
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll;
      ctx.fillStyle = "#5C3D24";
      ctx.fillRect(px + 60, floorY - 135, 24, 135);
      ctx.fillRect(px + 240, floorY - 135, 24, 135);
    }

    // Warm sun-bleached cedar boardwalk planks
    ctx.fillStyle = "#9C7552";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "european_arcade_glass_galleria_walk") {
    // Classic Milan/Paris sunlit vaulted glass-and-iron shopping galleria with sandstone shopfront arches
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#7DD3FC");
    sky.addColorStop(0.45, "#E0F2FE");
    sky.addColorStop(1, "#F5EFE6");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Vaulted iron-and-glass overhead skylight ribs
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 8;
    for (let i = -1; i <= 4; i++) {
      const gx = i * 360 - scroll;
      ctx.beginPath();
      ctx.arc(gx + 180, 740, 190, Math.PI, 0);
      ctx.stroke();
    }

    // Repeating limestone boutique colonnade bays grounded flush on floorY
    for (let i = -1; i <= 4; i++) {
      const bx = i * 360 - scroll;
      ctx.fillStyle = "#E5DCCB";
      ctx.fillRect(bx, 760, 360, floorY - 760);
      // Warm glazed boutique display arch
      ctx.fillStyle = "#1E293B";
      ctx.beginPath();
      ctx.arc(bx + 180, 960, 118, Math.PI, 0);
      ctx.lineTo(bx + 298, floorY);
      ctx.lineTo(bx + 62, floorY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(254, 240, 138, 0.32)";
      ctx.fillRect(bx + 84, 980, 192, floorY - 1020);
    }

    // Geometric marble terrazzo galleria floor
    ctx.fillStyle = "#B8ADA0";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // Default Pack 8 walking fallback: mountain_pine_footbridge_stream_walk
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#0F4C81");
  sky.addColorStop(0.55, "#7DD3FC");
  sky.addColorStop(1, "#DCFCE7");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Distant crisp alpine mountain peaks & pine treeline
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.moveTo(0, 1140);
  ctx.lineTo(260, 820);
  ctx.lineTo(540, 1040);
  ctx.lineTo(840, 790);
  ctx.lineTo(W, 1020);
  ctx.lineTo(W, floorY);
  ctx.lineTo(0, floorY);
  ctx.closePath();
  ctx.fill();

  // Parallax emerald spruce pines (world-locked breeze sway) & timber bridge railing posts flush on floorY
  const basePineIdx = Math.floor(cameraWorldX / 360);
  for (let i = -1; i <= 4; i++) {
    const px = i * 360 - scroll;
    const pineSway = Math.sin(tSec * 1.45 + (i + basePineIdx) * 1.4) * 5;
    ctx.fillStyle = "#14532D";
    ctx.beginPath();
    ctx.moveTo(px + 140 + pineSway, 770);
    ctx.lineTo(px + 55, 1160);
    ctx.lineTo(px + 225, 1160);
    ctx.closePath();
    ctx.fill();

    // Timber footbridge railing posts grounded on floorY
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(px + 30, floorY - 145, 22, 145);
    ctx.fillRect(px + 210, floorY - 145, 22, 145);
  }
  ctx.fillStyle = "#7C5234";
  ctx.fillRect(0, floorY - 135, W, 18);

  // Solid cedar timber footbridge planks
  ctx.fillStyle = "#6B4426";
  ctx.fillRect(0, floorY, W, H - floorY);
}
