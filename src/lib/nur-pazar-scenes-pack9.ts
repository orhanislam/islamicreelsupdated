/**
 * NUR PAZAR EVERYDAY SCENES — PACK 9 (+16 Secular Commercial Lifestyle Locations -> 160 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women, 0% crosses/bells. 100% deterministic 60fps cel-shaded
 * Canvas 2D with grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack9SceneId =
  | "swiss_chalet_timber_balcony_peaks"
  | "modern_terrazzo_perfume_display_studio"
  | "scandinavian_oak_reading_alcove_rug"
  | "artisan_copper_kettle_tea_counter"
  | "midcentury_terracotta_courtyard_loggia"
  | "executive_mahogany_boardroom_skyline"
  | "boutique_luggage_packing_dressing_bench"
  | "glass_atrium_indoor_waterfall_lobby"
  | "nordic_concrete_courtyard_birch_patio"
  | "classic_tailor_wool_fabric_bolt_wall"
  | "sunlit_botanical_herbarium_glass_desk"
  | "modern_travertine_living_arch_hearth"
  | "mediterranean_cypress_hilltop_lane_walk"
  | "modern_glass_footbridge_river_dusk_walk"
  | "autumn_ginkgo_golden_avenue_walk"
  | "coastal_basalt_promenade_sunrise_walk";

export const NUR_CINEMA_PACK9_SCENES: readonly NurCinemaPack9SceneId[] = [
  "swiss_chalet_timber_balcony_peaks",
  "modern_terrazzo_perfume_display_studio",
  "scandinavian_oak_reading_alcove_rug",
  "artisan_copper_kettle_tea_counter",
  "midcentury_terracotta_courtyard_loggia",
  "executive_mahogany_boardroom_skyline",
  "boutique_luggage_packing_dressing_bench",
  "glass_atrium_indoor_waterfall_lobby",
  "nordic_concrete_courtyard_birch_patio",
  "classic_tailor_wool_fabric_bolt_wall",
  "sunlit_botanical_herbarium_glass_desk",
  "modern_travertine_living_arch_hearth",
  "mediterranean_cypress_hilltop_lane_walk",
  "modern_glass_footbridge_river_dusk_walk",
  "autumn_ginkgo_golden_avenue_walk",
  "coastal_basalt_promenade_sunrise_walk",
] as const;

export function isNurCinemaPack9Scene(id: string): id is NurCinemaPack9SceneId {
  return (NUR_CINEMA_PACK9_SCENES as readonly string[]).includes(id);
}

export function isNurPack9StationaryScene(id: string): boolean {
  return (
    id === "swiss_chalet_timber_balcony_peaks" ||
    id === "modern_terrazzo_perfume_display_studio" ||
    id === "scandinavian_oak_reading_alcove_rug" ||
    id === "artisan_copper_kettle_tea_counter" ||
    id === "midcentury_terracotta_courtyard_loggia" ||
    id === "executive_mahogany_boardroom_skyline" ||
    id === "boutique_luggage_packing_dressing_bench" ||
    id === "glass_atrium_indoor_waterfall_lobby" ||
    id === "nordic_concrete_courtyard_birch_patio" ||
    id === "classic_tailor_wool_fabric_bolt_wall" ||
    id === "sunlit_botanical_herbarium_glass_desk" ||
    id === "modern_travertine_living_arch_hearth"
  );
}

export function drawNurCinemaPack9Scene(
  ctx: any,
  sceneId: NurCinemaPack9SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "swiss_chalet_timber_balcony_peaks") {
    // Crisp Alpine larch-wood balcony overlooking sunlit snow-dusted limestone peaks
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4E89");
    sky.addColorStop(0.58, "#7CC6FE");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant snow-capped Alpine peaks
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(180, 690);
    ctx.lineTo(420, 960);
    ctx.lineTo(680, 620);
    ctx.lineTo(920, 880);
    ctx.lineTo(W, 740);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(180, 690);
    ctx.lineTo(245, 770);
    ctx.lineTo(130, 775);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(680, 620);
    ctx.lineTo(758, 725);
    ctx.lineTo(605, 718);
    ctx.closePath();
    ctx.fill();

    // Warm carved larch-wood chalet balcony railing flush on floorY
    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(0, floorY - 255, W, 28);
    for (let x = 40; x < W; x += 92) {
      ctx.fillStyle = "#633B1F";
      ctx.fillRect(x, floorY - 228, 30, 228);
    }

    // Grounded timber coffee side table on right with ceramic espresso mug
    ctx.fillStyle = "#54321B";
    ctx.fillRect(720, floorY - 190, 22, 190);
    ctx.fillRect(928, floorY - 190, 22, 190);
    ctx.fillStyle = "#9C6644";
    ctx.fillRect(695, floorY - 214, 280, 28);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(790, floorY - 256, 48, 42);

    ctx.fillStyle = "#4A2E1B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_terrazzo_perfume_display_studio") {
    // Minimalist Italian speckled terrazzo gallery wall with arched alcove & brushed brass plinths
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E7E0D6");
    wall.addColorStop(1, "#D4C8B8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Subtle terrazzo aggregate stone flecks across backdrop
    const fleckColors = ["#A89882", "#786B5D", "#F5F0E8", "#C48A5A"];
    for (let i = 0; i < 42; i++) {
      const fx = ((i * 197) % (W - 80)) + 40;
      const fy = 460 + ((i * 131) % (floorY - 500));
      ctx.fillStyle = fleckColors[i % fleckColors.length];
      ctx.beginPath();
      ctx.ellipse(fx, fy, 7 + (i % 5), 4 + (i % 3), i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm sunlit architectural plaster niche on right
    ctx.fillStyle = "#C3B49F";
    ctx.beginPath();
    ctx.arc(790, 720, 150, Math.PI, 0);
    ctx.lineTo(940, floorY - 240);
    ctx.lineTo(640, floorY - 240);
    ctx.closePath();
    ctx.fill();

    // Grounded terrazzo display counter flush on floorY with amber roll-on stand
    ctx.fillStyle = "#B8A994";
    ctx.fillRect(610, floorY - 245, 360, 245);
    ctx.fillStyle = "#D4AF37";
    ctx.fillRect(610, floorY - 245, 360, 10);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = "#B45309";
      ctx.fillRect(685 + k * 74, floorY - 305, 22, 60);
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(687 + k * 74, floorY - 318, 18, 14);
    }

    ctx.fillStyle = "#8C7D6B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "scandinavian_oak_reading_alcove_rug") {
    // Bright Nordic pale-oak built-in window bench with neat bookshelves & embossed carpet on floor
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F1ECE4");
    wall.addColorStop(1, "#DED5C7");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall pale-oak framed sunlit window
    ctx.fillStyle = "#CFE8F9";
    ctx.fillRect(110, 520, 380, 560);
    ctx.strokeStyle = "#A47E58";
    ctx.lineWidth = 18;
    ctx.strokeRect(110, 520, 380, 560);

    // Built-in pale-oak bookshelves on right flush to floorY
    ctx.fillStyle = "#C6A47E";
    ctx.fillRect(610, 540, 380, floorY - 540);
    for (let s = 0; s < 4; s++) {
      const sy = 670 + s * 165;
      ctx.fillStyle = "#8F6D48";
      ctx.fillRect(625, sy, 350, 18);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = ["#334155", "#64748B", "#0F766E", "#92400E", "#475569"][(s + b) % 5];
        ctx.fillRect(645 + b * 62, sy - 96, 44, 96);
      }
    }

    // Blonde oak plank flooring + grounded embossed emerald-cream carpet accent
    ctx.fillStyle = "#B8956E";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#145345";
    ctx.fillRect(160, floorY + 24, 760, 110);
    ctx.strokeStyle = "#E5C17A";
    ctx.lineWidth = 6;
    ctx.strokeRect(184, floorY + 40, 712, 78);
    return;
  }

  if (sceneId === "artisan_copper_kettle_tea_counter") {
    // Matte charcoal-slate & walnut tea tasting bar with gleaming copper kettle & ceramic jars
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1C2127");
    wall.addColorStop(1, "#333C46");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floating walnut display shelves with matte ceramic tea canisters
    for (let row = 0; row < 2; row++) {
      const sy = 710 + row * 185;
      ctx.fillStyle = "#5C3D28";
      ctx.fillRect(110, sy, 860, 22);
      for (let j = 0; j < 5; j++) {
        ctx.fillStyle = j % 2 === 0 ? "#E2E8F0" : "#B4693E";
        ctx.beginPath();
        ctx.roundRect(145 + j * 162, sy - 86, 78, 86, 12);
        ctx.fill();
      }
    }

    // Grounded walnut & slate tasting counter flush on floorY
    ctx.fillStyle = "#4A301F";
    ctx.fillRect(580, floorY - 265, 430, 265);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(565, floorY - 285, 460, 26);

    // Gleaming hammered copper gooseneck tea kettle on counter
    ctx.fillStyle = "#C86D3B";
    ctx.beginPath();
    ctx.roundRect(720, floorY - 372, 118, 88, 18);
    ctx.fill();
    ctx.strokeStyle = "#EA8A54";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(834, floorY - 310);
    ctx.quadraticCurveTo(885, floorY - 340, 895, floorY - 385);
    ctx.stroke();

    ctx.fillStyle = "#22272E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "midcentury_terracotta_courtyard_loggia") {
    // Sunlit Mediterranean terracotta patio loggia with whitewashed stucco columns & olive urns
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3898D4");
    sky.addColorStop(0.68, "#A5D8F3");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Whitewashed stucco loggia beam & grounded square columns
    ctx.fillStyle = "#F5EFE6";
    ctx.fillRect(0, 480, W, 62);
    for (const px of [120, 960]) {
      ctx.fillStyle = "#EAE1D4";
      ctx.fillRect(px - 38, 540, 76, floorY - 540);
    }

    // Grounded terracotta planter urn on right with sunlit olive foliage
    ctx.fillStyle = "#B85D3B";
    ctx.beginPath();
    ctx.moveTo(740, floorY);
    ctx.lineTo(718, floorY - 145);
    ctx.lineTo(862, floorY - 145);
    ctx.lineTo(840, floorY);
    ctx.closePath();
    ctx.fill();
    const sway = Math.sin(tSec * 1.4) * 5;
    ctx.fillStyle = "#4D7C4D";
    ctx.beginPath();
    ctx.arc(790 + sway, floorY - 210, 76, 0, Math.PI * 2);
    ctx.fill();

    // Warm terracotta tiled loggia floor
    ctx.fillStyle = "#A45334";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "executive_mahogany_boardroom_skyline") {
    // Refined dark-mahogany modern office boardroom with panoramic skyline glass
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(0.55, "#334155");
    sky.addColorStop(1, "#94A3B8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant crisp modern glass skyline silhouettes
    ctx.fillStyle = "#1E293B";
    for (const [bx, bw, bh] of [
      [80, 120, 480],
      [230, 145, 590],
      [420, 115, 420],
      [580, 160, 620],
      [790, 140, 510],
    ]) {
      ctx.fillRect(bx, floorY - bh, bw, bh);
    }

    // Sleek black aluminum window mullions
    ctx.fillStyle = "#0F172A";
    for (const mx of [270, 540, 810]) {
      ctx.fillRect(mx - 6, 460, 12, floorY - 460);
    }

    // Grounded polished mahogany executive credenza flush on floorY
    ctx.fillStyle = "#4A2518";
    ctx.fillRect(600, floorY - 235, 410, 235);
    ctx.fillStyle = "#6B3624";
    ctx.fillRect(585, floorY - 252, 440, 22);

    ctx.fillStyle = "#262322";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "boutique_luggage_packing_dressing_bench") {
    // Crisp dressing suite with grounded walnut luggage rack, hard-shell weekender & folded knits
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2B2826");
    wall.addColorStop(1, "#443F3B");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Recessed oak wardrobe bay on left with neat stacked sweaters
    ctx.fillStyle = "#6E5540";
    ctx.fillRect(80, 540, 340, floorY - 540);
    for (let s = 0; s < 3; s++) {
      const sy = 760 + s * 185;
      ctx.fillStyle = "#4B3828";
      ctx.fillRect(95, sy, 310, 18);
      ctx.fillStyle = ["#CBD5E1", "#94A3B8", "#D6C5B3"][s];
      ctx.beginPath();
      ctx.roundRect(135, sy - 58, 220, 52, 12);
      ctx.fill();
    }

    // Grounded leather-and-walnut packing bench on right with hard-shell cabin trolley
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(615, floorY - 175, 26, 175);
    ctx.fillRect(935, floorY - 175, 26, 175);
    ctx.fillStyle = "#8C6239";
    ctx.fillRect(590, floorY - 200, 395, 32);

    // Sleek ribbed dark-graphite carry-on suitcase resting cleanly on bench
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.roundRect(650, floorY - 332, 265, 132, 16);
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      ctx.moveTo(672, floorY - 306 + r * 26);
      ctx.lineTo(892, floorY - 306 + r * 26);
      ctx.stroke();
    }

    ctx.fillStyle = "#332E2A";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "glass_atrium_indoor_waterfall_lobby") {
    // Contemporary limestone hotel lobby with calm glass vertical water feature & stone bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E2A36");
    wall.addColorStop(1, "#3B4F63");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Calm vertical frosted-glass indoor water wall with smooth sinusoidal shimmer bands
    ctx.fillStyle = "#2A586E";
    ctx.fillRect(560, 480, 420, floorY - 480);
    const span = Math.max(120, floorY - 560);
    for (let w = 0; w < 8; w++) {
      const frac = ((((w / 8) + tSec * 0.14) % 1) + 1) % 1;
      const wy = 520 + frac * span;
      const alpha = Math.sin(frac * Math.PI) * 0.30;
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.fillRect(585, wy, 370, 14);
    }

    // Grounded travertine stone lobby bench flush on floorY
    ctx.fillStyle = "#C7BEB0";
    ctx.fillRect(610, floorY - 165, 340, 165);
    ctx.fillStyle = "#DFD8CC";
    ctx.fillRect(595, floorY - 185, 370, 26);

    ctx.fillStyle = "#46515C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "nordic_concrete_courtyard_birch_patio") {
    // Architectural smooth concrete courtyard framed by slender white-bark birch trunks
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#648CA8");
    sky.addColorStop(0.65, "#C9DFEE");
    sky.addColorStop(1, "#EEF5F9");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Smooth architectural board-formed concrete garden wall
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, 780, W, floorY - 780);
    ctx.strokeStyle = "rgba(51, 65, 85, 0.28)";
    ctx.lineWidth = 3;
    for (let x = 180; x < W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, 780);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }

    // Slender white-bark Nordic birch trunks grounded behind cedar bench
    for (const bx of [170, 810, 915]) {
      ctx.fillStyle = "#F1F5F9";
      ctx.fillRect(bx - 14, 480, 28, floorY - 480);
      ctx.fillStyle = "#334155";
      for (let m = 0; m < 6; m++) {
        ctx.fillRect(bx - 12, 560 + m * 125, 16, 6);
      }
    }

    // Grounded cedar slat patio bench flush on floorY
    ctx.fillStyle = "#6E4A2E";
    ctx.fillRect(610, floorY - 170, 26, 170);
    ctx.fillRect(925, floorY - 170, 26, 170);
    ctx.fillStyle = "#9C6B43";
    ctx.fillRect(590, floorY - 196, 385, 30);

    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "classic_tailor_wool_fabric_bolt_wall") {
    // Menswear fabric room with neatly stacked charcoal, navy & camel wool bolts on walnut shelves
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#231B16");
    wall.addColorStop(1, "#3F3026");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floor-to-ceiling walnut shelving stacked with fine suiting fabric bolts
    const boltColors = ["#1E293B", "#334155", "#78716C", "#926B46", "#0F2942"];
    for (let row = 0; row < 3; row++) {
      const sy = 690 + row * 210;
      ctx.fillStyle = "#5C3D28";
      ctx.fillRect(80, sy, W - 160, 20);
      for (let col = 0; col < 5; col++) {
        ctx.fillStyle = boltColors[(row * 2 + col) % boltColors.length];
        ctx.beginPath();
        ctx.roundRect(110 + col * 176, sy - 118, 136, 114, 14);
        ctx.fill();
      }
    }

    // Grounded oak cutting & presentation table flush on floorY
    ctx.fillStyle = "#543622";
    ctx.fillRect(610, floorY - 245, 380, 245);
    ctx.fillStyle = "#8C6140";
    ctx.fillRect(590, floorY - 265, 420, 26);

    ctx.fillStyle = "#2E231C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_botanical_herbarium_glass_desk") {
    // Airy sunlit botanical studio with pressed leaf frames, ash workbench & amber oil bottles
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#EBF2EC");
    wall.addColorStop(1, "#D6E3D8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Minimalist wooden framed botanical leaf prints mounted cleanly on wall
    for (let i = 0; i < 3; i++) {
      const fx = 120 + i * 290;
      ctx.fillStyle = "#FAF8F4";
      ctx.fillRect(fx, 560, 220, 280);
      ctx.strokeStyle = "#8C6B4A";
      ctx.lineWidth = 10;
      ctx.strokeRect(fx, 560, 220, 280);
      ctx.fillStyle = "#2F6B4F";
      ctx.beginPath();
      ctx.ellipse(fx + 110, 700, 34, 72, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded ash-wood botanical desk flush on floorY with amber apothecary vials
    ctx.fillStyle = "#A48460";
    ctx.fillRect(600, floorY - 230, 24, 230);
    ctx.fillRect(940, floorY - 230, 24, 230);
    ctx.fillStyle = "#C6A882";
    ctx.fillRect(575, floorY - 255, 415, 30);
    for (let v = 0; v < 4; v++) {
      ctx.fillStyle = "#B45309";
      ctx.fillRect(645 + v * 68, floorY - 315, 28, 60);
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(651 + v * 68, floorY - 328, 16, 14);
    }

    ctx.fillStyle = "#9BA89D";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_travertine_living_arch_hearth") {
    // Sculptural warm travertine limestone arched living wall with sleek hearth glow & ottoman
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#D6C8B6");
    wall.addColorStop(1, "#BAA892");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Sculptural recessed travertine chimney breast & warm linear ember strip
    ctx.fillStyle = "#C8B8A2";
    ctx.fillRect(580, 470, 410, floorY - 470);
    ctx.fillStyle = "#1E1B18";
    ctx.fillRect(635, floorY - 285, 300, 96);
    const emberG = ctx.createRadialGradient(785, floorY - 235, 10, 785, floorY - 235, 130);
    emberG.addColorStop(0, "rgba(251, 146, 60, 0.85)");
    emberG.addColorStop(1, "rgba(251, 146, 60, 0)");
    ctx.fillStyle = emberG;
    ctx.fillRect(635, floorY - 285, 300, 96);

    // Grounded plush ivory boucle ottoman flush on floorY + subtle velvet rug accent
    ctx.fillStyle = "#EAE2D6";
    ctx.beginPath();
    ctx.roundRect(620, floorY - 125, 310, 125, 24);
    ctx.fill();

    ctx.fillStyle = "#7D6E5D";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#5B342E";
    ctx.fillRect(140, floorY + 26, 780, 105);
    ctx.strokeStyle = "#E5C17A";
    ctx.lineWidth = 5;
    ctx.strokeRect(162, floorY + 42, 736, 73);
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4 SCROLLING WALKING SCENES (SMOOTH PARALLAX, ZERO MODULO JUMPS)
  // ═══════════════════════════════════════════════════════════════════════════

  if (sceneId === "mediterranean_cypress_hilltop_lane_walk") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E6091");
    sky.addColorStop(0.62, "#76B6DB");
    sky.addColorStop(1, "#FDECC8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant sunlit sea & rolling Tuscan-style hills
    ctx.fillStyle = "#52796F";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.quadraticCurveTo(360, 1020, 720, 1140);
    ctx.quadraticCurveTo(920, 1080, W, 1160);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Parallax scrolling low limestone garden wall & tall Mediterranean cypress trees (world-locked sway)
    ctx.fillStyle = "#D4C5AE";
    ctx.fillRect(0, floorY - 155, W, 155);
    const baseCypressIdx = Math.floor(cameraWorldX / 360);
    for (let i = -1; i <= 4; i++) {
      const cx = i * 360 - scroll + 180;
      const sway = Math.sin(tSec * 1.5 + (i + baseCypressIdx) * 1.35) * 6;
      ctx.fillStyle = "#264635";
      ctx.beginPath();
      ctx.ellipse(cx + sway, floorY - 360, 42, 235, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#8C7D68";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_glass_footbridge_river_dusk_walk") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(0.58, "#334155");
    sky.addColorStop(1, "#E29578");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant twilight river reflecting dusk horizon with soft animated ripples
    ctx.fillStyle = "#1E3A5F";
    ctx.fillRect(0, 1120, W, floorY - 1120);
    ctx.fillStyle = "rgba(226, 149, 120, 0.24)";
    for (let r = 0; r < 7; r++) {
      const rx = 60 + r * 148 + Math.sin(tSec * 1.35 + r * 1.1) * 14;
      ctx.fillRect(rx, 1142 + (r % 3) * 28, 70, 3.5);
    }

    // Scrolling sleek steel & tempered-glass pedestrian bridge railing with warm LED rail
    ctx.fillStyle = "rgba(226, 232, 240, 0.22)";
    ctx.fillRect(0, floorY - 245, W, 245);
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(0, floorY - 252, W, 10);
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll + 120;
      ctx.fillStyle = "#334155";
      ctx.fillRect(px, floorY - 255, 22, 255);
    }

    ctx.fillStyle = "#293545";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "autumn_ginkgo_golden_avenue_walk") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3A7CA5");
    sky.addColorStop(0.68, "#B8D8E8");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Scrolling golden-yellow autumn ginkgo boulevard trees with world-locked breeze sway
    const baseGinkgoIdx = Math.floor(cameraWorldX / 360);
    for (let i = -1; i <= 4; i++) {
      const tx = i * 360 - scroll + 160;
      const sway = Math.sin(tSec * 1.4 + (i + baseGinkgoIdx) * 1.25) * 6;
      ctx.fillStyle = "#5C4033";
      ctx.fillRect(tx - 18, floorY - 460, 36, 460);
      ctx.fillStyle = "#EAB308";
      ctx.beginPath();
      ctx.arc(tx + sway, floorY - 520, 145, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.arc(tx + 55 + sway * 1.15, floorY - 475, 95, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp patterned stone avenue pavement
    ctx.fillStyle = "#57534E";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#78716C";
    for (let i = -1; i <= 4; i++) {
      const sx = i * 360 - scroll;
      ctx.fillRect(sx + 20, floorY + 24, 310, 44);
    }
    return;
  }

  // Default Pack 9 fallback: coastal_basalt_promenade_sunrise_walk
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#1B3B6F");
  sky.addColorStop(0.62, "#5E8BB5");
  sky.addColorStop(1, "#FAD6A5");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Calm sunrise sea horizon with gently breathing sunlight reflection bands
  ctx.fillStyle = "#1D4E6E";
  ctx.fillRect(0, 1080, W, floorY - 1080);
  const sh1 = Math.sin(tSec * 1.5) * 16;
  const sh2 = Math.cos(tSec * 1.3 + 0.8) * 14;
  ctx.fillStyle = `rgba(254, 240, 178, ${(0.30 + 0.08 * Math.sin(tSec * 1.8)).toFixed(3)})`;
  ctx.fillRect(360 + sh1, 1110, 360, 10);
  ctx.fillRect(420 + sh2, 1150, 240, 8);
  ctx.fillRect(465 - sh1 * 0.6, 1188, 150, 6);

  // Scrolling minimalist basalt coastal bollards & stainless seafront cable rail
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, floorY - 165);
  ctx.lineTo(W, floorY - 165);
  ctx.moveTo(0, floorY - 110);
  ctx.lineTo(W, floorY - 110);
  ctx.stroke();

  for (let i = -1; i <= 4; i++) {
    const bx = i * 360 - scroll + 140;
    ctx.fillStyle = "#334155";
    ctx.fillRect(bx - 16, floorY - 190, 32, 190);
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(bx - 12, floorY - 178, 24, 8);
  }

  ctx.fillStyle = "#3B424C";
  ctx.fillRect(0, floorY, W, H - floorY);
}
