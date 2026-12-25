/**
 * NUR PAZAR EVERYDAY SCENES — PACK 10 (+16 Secular Commercial Lifestyle Locations -> 176 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women, 0% crosses/bells. 100% deterministic 60fps cel-shaded
 * Canvas 2D with grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack10SceneId =
  | "swiss_alpine_chalet_timber_balcony"
  | "artisan_leather_belt_stitching_studio"
  | "modern_rooftop_greenhouse_herb_terrace"
  | "minimalist_marble_bathroom_grooming_niche"
  | "historic_stone_bookshop_oak_ladder"
  | "scandinavian_fjord_cabin_panoramic_window"
  | "boutique_tailor_wool_fabric_bolts_room"
  | "modern_tech_minimalist_desk_monitor_setup"
  | "mediterranean_stone_courtyard_fig_tree"
  | "luxury_hotel_lobby_travertine_lounge"
  | "japanese_cedar_tea_counter_stone_basin"
  | "vintage_barbershop_herringbone_mirror_bay"
  | "baltic_pine_dune_wooden_boardwalk_walk"
  | "vienna_stone_boulevard_linden_trees_walk"
  | "kyoto_stone_flagstone_bamboo_path_walk"
  | "alpine_meadow_stone_trail_peaks_walk";

export const NUR_CINEMA_PACK10_SCENES: readonly NurCinemaPack10SceneId[] = [
  "swiss_alpine_chalet_timber_balcony",
  "artisan_leather_belt_stitching_studio",
  "modern_rooftop_greenhouse_herb_terrace",
  "minimalist_marble_bathroom_grooming_niche",
  "historic_stone_bookshop_oak_ladder",
  "scandinavian_fjord_cabin_panoramic_window",
  "boutique_tailor_wool_fabric_bolts_room",
  "modern_tech_minimalist_desk_monitor_setup",
  "mediterranean_stone_courtyard_fig_tree",
  "luxury_hotel_lobby_travertine_lounge",
  "japanese_cedar_tea_counter_stone_basin",
  "vintage_barbershop_herringbone_mirror_bay",
  "baltic_pine_dune_wooden_boardwalk_walk",
  "vienna_stone_boulevard_linden_trees_walk",
  "kyoto_stone_flagstone_bamboo_path_walk",
  "alpine_meadow_stone_trail_peaks_walk",
] as const;

export function isNurCinemaPack10Scene(id: string): id is NurCinemaPack10SceneId {
  return (NUR_CINEMA_PACK10_SCENES as readonly string[]).includes(id);
}

export function isNurPack10StationaryScene(id: string): boolean {
  return (
    id === "swiss_alpine_chalet_timber_balcony" ||
    id === "artisan_leather_belt_stitching_studio" ||
    id === "modern_rooftop_greenhouse_herb_terrace" ||
    id === "minimalist_marble_bathroom_grooming_niche" ||
    id === "historic_stone_bookshop_oak_ladder" ||
    id === "scandinavian_fjord_cabin_panoramic_window" ||
    id === "boutique_tailor_wool_fabric_bolts_room" ||
    id === "modern_tech_minimalist_desk_monitor_setup" ||
    id === "mediterranean_stone_courtyard_fig_tree" ||
    id === "luxury_hotel_lobby_travertine_lounge" ||
    id === "japanese_cedar_tea_counter_stone_basin" ||
    id === "vintage_barbershop_herringbone_mirror_bay"
  );
}

export function drawNurCinemaPack10Scene(
  ctx: any,
  sceneId: NurCinemaPack10SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "swiss_alpine_chalet_timber_balcony") {
    // Crisp sunlit Swiss timber chalet balcony overlooking snow-dusted alpine peaks
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4ED8");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant snow-capped alpine peaks
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(0, floorY - 220);
    ctx.lineTo(240, floorY - 560);
    ctx.lineTo(480, floorY - 310);
    ctx.lineTo(760, floorY - 620);
    ctx.lineTo(W, floorY - 340);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();
    // Crisp snow caps on peaks
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(240, floorY - 560);
    ctx.lineTo(310, floorY - 460);
    ctx.lineTo(175, floorY - 465);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(760, floorY - 620);
    ctx.lineTo(845, floorY - 505);
    ctx.lineTo(680, floorY - 510);
    ctx.closePath();
    ctx.fill();

    // Grounded carved pine chalet balustrade flush on floorY
    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(0, floorY - 220, W, 24);
    for (let x = 35; x < W; x += 68) {
      ctx.fillRect(x, floorY - 196, 26, 196);
    }
    // Side pine roof overhang post & top chalet eave beam on right
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(W - 110, 420, 62, floorY - 420);
    ctx.fillStyle = "#4A2E19";
    ctx.fillRect(W - 360, 392, 360, 38);
    ctx.fillStyle = "#925E36";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "artisan_leather_belt_stitching_studio") {
    // Warm cognac-and-walnut leathercraft workshop with brass buckles & grounded oak workbench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#241914");
    wall.addColorStop(1, "#493125");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Mounted leather-tool pegboard frame on back wall
    ctx.fillStyle = "#6F4E37";
    ctx.fillRect(110, 560, 460, 340);
    ctx.strokeStyle = "#2E1C13";
    ctx.lineWidth = 12;
    ctx.strokeRect(110, 560, 460, 340);
    // Hanging brass belt buckles & rolled cognac leather straps on pegboard
    for (let i = 0; i < 4; i++) {
      const bx = 175 + i * 105;
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 7;
      ctx.strokeRect(bx - 18, 635, 36, 28);
      ctx.fillStyle = i % 2 === 0 ? "#9A4E28" : "#5C2E14";
      ctx.fillRect(bx - 12, 665, 24, 180);
    }

    // Grounded solid-oak leathercraft workbench on right flush on floorY
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(585, floorY - 235, 32, 235);
    ctx.fillRect(965, floorY - 235, 32, 235);
    ctx.fillStyle = "#A47148";
    ctx.fillRect(560, floorY - 262, 465, 32);
    // Brass desk lamp & neatly rolled leather hide resting on workbench
    ctx.fillStyle = "#78350F";
    ctx.beginPath();
    ctx.roundRect(625, floorY - 318, 175, 56, 22);
    ctx.fill();
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(890, floorY - 365, 14, 103);
    ctx.beginPath();
    ctx.arc(885, floorY - 375, 34, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#261B15";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_rooftop_greenhouse_herb_terrace") {
    // Sleek matte-black steel urban rooftop glasshouse with terracotta rosemary planters & slate deck
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(0.55, "#BAE6FD");
    sky.addColorStop(1, "#FEF9C3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant modern city roofline silhouettes below glass horizon
    ctx.fillStyle = "#64748B";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(i * 195, floorY - 240 - (i % 3) * 65, 165, 240 + (i % 3) * 65);
    }

    // Matte-charcoal steel rooftop conservatory mullions
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 10;
    for (let x = 110; x < W; x += 215) {
      ctx.beginPath();
      ctx.moveTo(x, 420);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 650);
    ctx.lineTo(W, 650);
    ctx.stroke();

    // Grounded cedar raised herb trough on right flush on floorY
    ctx.fillStyle = "#8B5E3C";
    ctx.fillRect(600, floorY - 190, 420, 190);
    ctx.fillStyle = "#15803D";
    for (let p = 0; p < 5; p++) {
      const sway = Math.sin(tSec * 1.6 + p) * 4;
      ctx.beginPath();
      ctx.arc(655 + p * 78 + sway, floorY - 215, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_marble_bathroom_grooming_niche") {
    // Clean Carrara marble vanity counter with frameless backlit mirror, brass faucet & waffle towels
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E2E8F0");
    wall.addColorStop(1, "#CBD5E1");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Subtle diagonal marble veining across back wall
    ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
    ctx.lineWidth = 4;
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      ctx.moveTo(0, 520 + v * 170);
      ctx.quadraticCurveTo(W * 0.5, 460 + v * 160, W, 610 + v * 150);
      ctx.stroke();
    }

    // Warm backlit rounded-rectangle mirror on right wall
    ctx.fillStyle = "rgba(254, 240, 138, 0.48)";
    ctx.beginPath();
    ctx.roundRect(560, 545, 410, 470, 32);
    ctx.fill();
    ctx.fillStyle = "#F1F5F9";
    ctx.beginPath();
    ctx.roundRect(580, 565, 370, 430, 24);
    ctx.fill();
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Grounded floating-style oak & Carrara marble vanity console on right flush on floorY
    ctx.fillStyle = "#6B4E37";
    ctx.fillRect(555, floorY - 255, 460, 255);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(540, floorY - 280, 490, 28);
    // Brushed-brass faucet neck & folded forest-green waffle towel on counter
    ctx.strokeStyle = "#CA8A04";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(775, floorY - 280);
    ctx.lineTo(775, floorY - 355);
    ctx.quadraticCurveTo(775, floorY - 385, 745, floorY - 365);
    ctx.stroke();
    ctx.fillStyle = "#065F46";
    ctx.beginPath();
    ctx.roundRect(845, floorY - 318, 130, 38, 10);
    ctx.fill();

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "historic_stone_bookshop_oak_ladder") {
    // Warm timber-and-stone independent bookshop with tall oak shelves & rolling brass rail ladder
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E1510");
    wall.addColorStop(1, "#3B281E");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall oak bookcase bays filled with warm cloth-bound books
    const bookColors = ["#9A3412", "#1E3A5F", "#065F46", "#B45309", "#475569"];
    for (let row = 0; row < 4; row++) {
      const sy = 640 + row * 185;
      ctx.fillStyle = "#5C3A21";
      ctx.fillRect(75, sy, W - 150, 20);
      for (let b = 0; b < 14; b++) {
        const bx = 95 + b * 64;
        const bh = 105 + ((b * 17 + row * 23) % 45);
        ctx.fillStyle = bookColors[(b + row) % bookColors.length];
        ctx.fillRect(bx, sy - bh, 50, bh);
      }
    }

    // Brass rolling rail & leaning solid-oak library ladder grounded flush on floorY on right
    ctx.fillStyle = "#D97706";
    ctx.fillRect(75, 575, W - 150, 10);
    ctx.strokeStyle = "#A47148";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(785, 580);
    ctx.lineTo(725, floorY);
    ctx.moveTo(885, 580);
    ctx.lineTo(825, floorY);
    ctx.stroke();
    ctx.lineWidth = 8;
    for (let r = 0; r < 6; r++) {
      const frac = 0.14 + r * 0.14;
      const ly = 580 + (floorY - 580) * frac;
      const lx = 785 - 60 * frac;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 100, ly);
      ctx.stroke();
    }

    ctx.fillStyle = "#2A1B12";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "scandinavian_fjord_cabin_panoramic_window") {
    // Pale Nordic birch cabin interior with panoramic glass window overlooking serene blue fjord waters
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#D6C5B0");
    wall.addColorStop(1, "#B8A084");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Wide panoramic cabin picture window framing crisp blue Nordic fjord & forested headlands
    ctx.save();
    ctx.beginPath();
    ctx.rect(85, 520, W - 170, 620);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 520, 0, 1140);
    sky.addColorStop(0, "#38BDF8");
    sky.addColorStop(0.58, "#E0F2FE");
    sky.addColorStop(0.59, "#0369A1");
    sky.addColorStop(1, "#0C4A6E");
    ctx.fillStyle = sky;
    ctx.fillRect(85, 520, W - 170, 620);
    // Pine headlands across the fjord
    ctx.fillStyle = "#1E3A3A";
    ctx.beginPath();
    ctx.moveTo(85, 890);
    ctx.quadraticCurveTo(320, 770, 540, 860);
    ctx.quadraticCurveTo(790, 760, W - 85, 845);
    ctx.lineTo(W - 85, 920);
    ctx.lineTo(85, 920);
    ctx.closePath();
    ctx.fill();
    // Soft glistening fjord ripples
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let r = 0; r < 4; r++) {
      const rx = 200 + r * 185 + Math.sin(tSec * 1.6 + r) * 14;
      ctx.fillRect(rx, 975 + r * 34, 110, 6);
    }
    ctx.restore();
    ctx.strokeStyle = "#3E2A1C";
    ctx.lineWidth = 14;
    ctx.strokeRect(85, 520, W - 170, 620);

    // Grounded pale-birch reading bench with folded charcoal wool throw on right flush on floorY
    ctx.fillStyle = "#8C6D4F";
    ctx.fillRect(615, floorY - 175, 24, 175);
    ctx.fillRect(940, floorY - 175, 24, 175);
    ctx.fillStyle = "#E5D3BC";
    ctx.fillRect(590, floorY - 200, 395, 28);
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(755, floorY - 236, 155, 38, 10);
    ctx.fill();

    ctx.fillStyle = "#5C4735";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "boutique_tailor_wool_fabric_bolts_room") {
    // Refined bespoke menswear salon with neatly stacked wool fabric bolts on grounded walnut shelving
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1C2430");
    wall.addColorStop(1, "#334155");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Recessed walnut fabric showcase cabinet on right flush on floorY
    ctx.fillStyle = "#4A2F1D";
    ctx.fillRect(575, 560, 425, floorY - 560);
    const boltColors = ["#1E293B", "#475569", "#78350F", "#065F46", "#3730A3", "#9A6B38"];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 760 + shelf * 205;
      ctx.fillStyle = "#7C4D2B";
      ctx.fillRect(595, sy, 385, 18);
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = boltColors[(shelf * 4 + b) % boltColors.length];
        ctx.beginPath();
        ctx.roundRect(615 + b * 88, sy - 125, 68, 125, 12);
        ctx.fill();
      }
    }

    // Grounded polished walnut cutting table & brass tailor shears silhouette on left
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(80, floorY - 210, 310, 210);
    ctx.fillStyle = "#D6B78D";
    ctx.fillRect(65, floorY - 234, 340, 26);

    ctx.fillStyle = "#2A1F18";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_tech_minimalist_desk_monitor_setup") {
    // Sleek matte-oak minimalist study with ultrawide monitor silhouette & warm architectural desk lamp
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E293B");
    wall.addColorStop(1, "#334155");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Acoustic vertical oak slat accent wall panel behind desk
    for (let x = 560; x < 1010; x += 28) {
      ctx.fillStyle = "#8C5E3C";
      ctx.fillRect(x, 540, 16, 620);
    }

    // Grounded matte-black steel & oak standing desk on right flush on floorY
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(600, floorY - 245, 24, 245);
    ctx.fillRect(965, floorY - 245, 24, 245);
    ctx.fillStyle = "#C69C6D";
    ctx.fillRect(565, floorY - 270, 455, 28);

    // Sleek curved ultrawide monitor silhouette with subtle calm cyan glow
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(778, floorY - 340, 26, 70);
    ctx.beginPath();
    ctx.roundRect(635, floorY - 495, 315, 165, 14);
    ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.globalAlpha = 0.28 + Math.sin(tSec * 1.4) * 0.04;
    ctx.fillRect(652, floorY - 478, 281, 131);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#1E2228";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "mediterranean_stone_courtyard_fig_tree") {
    // Sunlit pale-limestone Mediterranean courtyard with grounded terracotta amphora & dappled fig pergola
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm cream-limestone Mediterranean courtyard garden wall
    ctx.fillStyle = "#E8DEC9";
    ctx.fillRect(0, 860, W, floorY - 860);
    ctx.fillStyle = "#C25E36";
    ctx.fillRect(0, 845, W, 24);

    // Overhead cedar beam pergola casting crisp sunlit rhythm
    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(0, 520, W, 34);
    for (let x = 90; x < W; x += 180) {
      ctx.fillRect(x, 554, 26, 306);
    }

    // Grounded fig tree in large terracotta planter on right flush on floorY
    const sway = Math.sin(tSec * 1.3) * 5;
    ctx.fillStyle = "#C25E36";
    ctx.beginPath();
    ctx.moveTo(775, floorY);
    ctx.lineTo(750, floorY - 145);
    ctx.lineTo(930, floorY - 145);
    ctx.lineTo(905, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(828, floorY - 315, 24, 170);
    ctx.fillStyle = "#166534";
    ctx.beginPath();
    ctx.arc(840 + sway, floorY - 360, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#A89B87";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "luxury_hotel_lobby_travertine_lounge") {
    // Warm travertine stone columns, sculptural floor uplights & tailored charcoal lounge sofa
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#3D352E");
    wall.addColorStop(1, "#786C5F");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Fluted pale-travertine lobby columns grounded flush on floorY
    for (const cx of [145, 935]) {
      ctx.fillStyle = "#D6C9B8";
      ctx.fillRect(cx - 58, 440, 116, floorY - 440);
      ctx.fillStyle = "#B8A895";
      ctx.fillRect(cx - 18, 440, 12, floorY - 440);
      ctx.fillRect(cx + 12, 440, 12, floorY - 440);
    }

    // Warm recessed golden cove light strip behind center travertine wall
    const cove = ctx.createLinearGradient(0, 520, 0, 880);
    cove.addColorStop(0, "rgba(254, 226, 150, 0.55)");
    cove.addColorStop(1, "rgba(254, 226, 150, 0)");
    ctx.fillStyle = cove;
    ctx.fillRect(210, 520, W - 420, 360);

    // Grounded tailored charcoal lounge sofa & brass side table on right flush on floorY
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.roundRect(585, floorY - 210, 310, 190, 18);
    ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(605, floorY - 120, 270, 75, 14);
    ctx.fill();
    ctx.fillStyle = "#CA8A04";
    ctx.fillRect(605, floorY - 22, 16, 22);
    ctx.fillRect(855, floorY - 22, 16, 22);

    ctx.fillStyle = "#2E2925";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "japanese_cedar_tea_counter_stone_basin") {
    // Calm hinoki cedar minimalist counter with matte-black ceramic teapot & slatted wood shoji screen
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E5DAC9");
    wall.addColorStop(1, "#C9B99F");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Vertical slatted cedar architectural screen on left wall
    for (let x = 90; x < 480; x += 32) {
      ctx.fillStyle = "#7C5332";
      ctx.fillRect(x, 520, 14, floorY - 520);
    }

    // Grounded pale-hinoki cedar minimalist counter on right flush on floorY
    ctx.fillStyle = "#A47B52";
    ctx.fillRect(565, floorY - 235, 455, 235);
    ctx.fillStyle = "#DFC3A0";
    ctx.fillRect(545, floorY - 262, 490, 30);

    // Matte-black cast-iron teapot & two ceramic tea cups resting cleanly on counter
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(735, floorY - 294, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(735, floorY - 314, 24, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(825, floorY - 292, 34, 30);
    ctx.fillRect(880, floorY - 292, 34, 30);

    ctx.fillStyle = "#33312E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "vintage_barbershop_herringbone_mirror_bay") {
    // Classic warm-oak herringbone grooming bay with brass-trimmed oval mirror & leather styling chair
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2B1E17");
    wall.addColorStop(1, "#4E3629");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Crisp brass-framed oval barber mirror on right wall
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.ellipse(785, 800, 138, 195, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 12;
    ctx.stroke();

    // Grounded walnut grooming console flush on floorY with amber glass grooming bottles
    ctx.fillStyle = "#3E2618";
    ctx.fillRect(585, floorY - 235, 415, 235);
    ctx.fillStyle = "#D6C5B0";
    ctx.fillRect(570, floorY - 258, 445, 26);
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = b % 2 === 0 ? "#B45309" : "#0F766E";
      ctx.beginPath();
      ctx.roundRect(625 + b * 76, floorY - 322, 34, 64, 8);
      ctx.fill();
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(634 + b * 76, floorY - 334, 16, 12);
    }

    // Classic black-and-white checkered grooming floor tiles
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(241, 245, 249, 0.14)";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(i * 180, floorY, 90, 120);
      ctx.fillRect(i * 180 + 90, floorY + 120, 90, 120);
    }
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4 MULTI-PLANE PARALLAX WALKING SCENES
  // ═══════════════════════════════════════════════════════════════════════════

  if (sceneId === "baltic_pine_dune_wooden_boardwalk_walk") {
    // Weathered-timber coastal boardwalk winding past golden sea-grass dunes & crisp blue sea
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(0.58, "#BAE6FD");
    sky.addColorStop(1, "#FEF9C3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Calm Baltic sea horizon band
    ctx.fillStyle = "#0369A1";
    ctx.fillRect(0, floorY - 290, W, 140);

    // Rolling parallax golden sand dunes (clean offscreen left anchor so curve never slashes!)
    const duneScroll = ((cameraWorldX * 0.45) % 480 + 480) % 480;
    ctx.fillStyle = "#D6B78D";
    ctx.beginPath();
    ctx.moveTo(-480 - duneScroll, floorY);
    ctx.lineTo(-480 - duneScroll, floorY - 125);
    for (let x = -480; x <= W + 480; x += 240) {
      const dx = x - duneScroll;
      ctx.quadraticCurveTo(dx + 120, floorY - 235, dx + 240, floorY - 125);
    }
    ctx.lineTo(W + 480, floorY);
    ctx.closePath();
    ctx.fill();

    // Parallax coastal timber posts & rope railing along boardwalk edge
    ctx.fillStyle = "#7C5332";
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll;
      ctx.fillRect(px, floorY - 175, 24, 175);
    }
    ctx.strokeStyle = "#C69C6D";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 135);
    ctx.lineTo(W, floorY - 135);
    ctx.stroke();

    // Weathered wooden plank boardwalk floor
    ctx.fillStyle = "#8C6444";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "#5C3D24";
    ctx.lineWidth = 4;
    for (let i = -1; i <= 8; i++) {
      const lx = i * 180 - (scroll % 180);
      ctx.beginPath();
      ctx.moveTo(lx, floorY);
      ctx.lineTo(lx - 45, H);
      ctx.stroke();
    }
    return;
  }

  if (sceneId === "vienna_stone_boulevard_linden_trees_walk") {
    // Broad European limestone promenade lined with neoclassical facade pilasters & summer linden trees
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4ED8");
    sky.addColorStop(0.55, "#93C5FD");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Repeating neoclassical cream-sandstone boulevard facade scrolling gently in mid-plane
    const bldScroll = ((cameraWorldX * 0.55) % 360 + 360) % 360;
    ctx.fillStyle = "#E5D8C5";
    ctx.fillRect(0, 620, W, floorY - 620);
    for (let i = -1; i <= 4; i++) {
      const bx = i * 360 - bldScroll;
      ctx.fillStyle = "#C8B8A2";
      ctx.fillRect(bx + 18, 620, 38, floorY - 620);
      ctx.fillStyle = "#334155";
      ctx.fillRect(bx + 105, 750, 95, 190);
      ctx.fillRect(bx + 230, 750, 95, 190);
    }

    // Parallax leafy green linden trees grounded on floorY (world-locked sway = 0% scroll-wrap snap!)
    const baseTreeIdx = Math.floor(cameraWorldX / 360);
    for (let i = -1; i <= 4; i++) {
      const tx = i * 360 - scroll + 160;
      const sway = Math.sin(tSec * 1.5 + (i + baseTreeIdx) * 1.3) * 6;
      ctx.fillStyle = "#5C3D28";
      ctx.fillRect(tx - 16, floorY - 350, 32, 350);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(tx + sway, floorY - 415, 118, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "kyoto_stone_flagstone_bamboo_path_walk") {
    // Serene stone flagstone lane framed by tall emerald bamboo stalks & low cedar fences
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0F2F28");
    sky.addColorStop(0.55, "#1D5242");
    sky.addColorStop(1, "#3B7A5E");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Multi-layered emerald bamboo stalks scrolling cleanly across background (2-stalk period = 360px)
    const farScroll = (((cameraWorldX * 0.45) % 360) + 360) % 360;
    for (let i = -1; i <= 9; i++) {
      const bx = i * 180 - farScroll;
      ctx.fillStyle = Math.abs(i) % 2 === 0 ? "#166534" : "#15803D";
      ctx.fillRect(bx, 420, 26, floorY - 420);
      ctx.fillStyle = "#4ADE80";
      for (let ny = 520; ny < floorY; ny += 120) {
        ctx.fillRect(bx - 2, ny, 30, 6);
      }
    }

    // Grounded low woven-bamboo garden fence & warm wooden post lanterns along lane
    ctx.fillStyle = "#7C5332";
    ctx.fillRect(0, floorY - 175, W, 175);
    for (let i = -1; i <= 4; i++) {
      const lx = i * 360 - scroll + 120;
      ctx.fillStyle = "#442B1B";
      ctx.fillRect(lx - 14, floorY - 260, 28, 260);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(lx - 22, floorY - 315, 44, 58);
    }

    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // 16th scene: alpine_meadow_stone_trail_peaks_walk
  {
    // Crisp alpine mountain footpath winding past emerald spruce pines & sunlit granite ridges
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant granite mountain ridge scrolling smoothly at 0.35x parallax (clean left anchor!)
    const mScroll = ((cameraWorldX * 0.35) % 540 + 540) % 540;
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(-540 - mScroll, floorY);
    ctx.lineTo(-540 - mScroll, floorY - 250);
    for (let x = -540; x <= W + 540; x += 270) {
      const mx = x - mScroll;
      ctx.lineTo(mx + 135, floorY - 520);
      ctx.lineTo(mx + 270, floorY - 250);
    }
    ctx.lineTo(W + 540, floorY);
    ctx.closePath();
    ctx.fill();

    // Rolling emerald alpine meadow hills & parallax spruce pines (world-locked breeze sway)
    ctx.fillStyle = "#166534";
    ctx.fillRect(0, floorY - 150, W, 150);
    const basePineIdx = Math.floor(cameraWorldX / 360);
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll + 110;
      const pineSway = Math.sin(tSec * 1.4 + (i + basePineIdx) * 1.35) * 5;
      ctx.fillStyle = "#14532D";
      ctx.beginPath();
      ctx.moveTo(px + pineSway, floorY - 390);
      ctx.lineTo(px + 92, floorY - 55);
      ctx.lineTo(px - 92, floorY - 55);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5C3D28";
      ctx.fillRect(px - 14, floorY - 55, 28, 55);
    }

    // Dressed stone alpine trail floor
    ctx.fillStyle = "#57534E";
    ctx.fillRect(0, floorY, W, H - floorY);
  }
}
