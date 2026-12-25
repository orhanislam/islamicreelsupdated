/**
 * NUR PAZAR EVERYDAY SCENES — PACK 12 (+16 Secular Commercial Lifestyle Locations -> 208 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women, 0% crosses/bells. 100% deterministic 60fps cel-shaded
 * Canvas 2D with grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack12SceneId =
  | "milan_espresso_terrazzo_corner_bar"
  | "zurich_horology_steel_glass_atelier"
  | "nordic_birch_wardrobe_valet_dressing_room"
  | "coastal_limestone_villa_shaded_pergola"
  | "modern_oak_acoustic_podcast_desk_studio"
  | "botanical_apothecary_amber_glass_shelves"
  | "luxury_train_walnut_compartment_window"
  | "minimalist_travertine_hallway_console_mirror"
  | "artisan_ceramics_stoneware_display_gallery"
  | "alpine_glass_cable_car_panorama_station"
  | "modern_tailor_linen_steamer_fitting_bay"
  | "sunlit_loft_oak_bookshelf_reading_corner"
  | "prague_cobblestone_stone_arch_promenade_walk"
  | "amalfi_lemon_terrace_white_wall_lane_walk"
  | "geneva_lakefront_plane_tree_promenade_walk"
  | "stockholm_waterfront_granite_quay_morning_walk";

export const NUR_CINEMA_PACK12_SCENES: readonly NurCinemaPack12SceneId[] = [
  "milan_espresso_terrazzo_corner_bar",
  "zurich_horology_steel_glass_atelier",
  "nordic_birch_wardrobe_valet_dressing_room",
  "coastal_limestone_villa_shaded_pergola",
  "modern_oak_acoustic_podcast_desk_studio",
  "botanical_apothecary_amber_glass_shelves",
  "luxury_train_walnut_compartment_window",
  "minimalist_travertine_hallway_console_mirror",
  "artisan_ceramics_stoneware_display_gallery",
  "alpine_glass_cable_car_panorama_station",
  "modern_tailor_linen_steamer_fitting_bay",
  "sunlit_loft_oak_bookshelf_reading_corner",
  "prague_cobblestone_stone_arch_promenade_walk",
  "amalfi_lemon_terrace_white_wall_lane_walk",
  "geneva_lakefront_plane_tree_promenade_walk",
  "stockholm_waterfront_granite_quay_morning_walk",
] as const;

export function isNurCinemaPack12Scene(id: string): id is NurCinemaPack12SceneId {
  return (NUR_CINEMA_PACK12_SCENES as readonly string[]).includes(id);
}

export function isNurPack12StationaryScene(id: string): boolean {
  return (
    id === "milan_espresso_terrazzo_corner_bar" ||
    id === "zurich_horology_steel_glass_atelier" ||
    id === "nordic_birch_wardrobe_valet_dressing_room" ||
    id === "coastal_limestone_villa_shaded_pergola" ||
    id === "modern_oak_acoustic_podcast_desk_studio" ||
    id === "botanical_apothecary_amber_glass_shelves" ||
    id === "luxury_train_walnut_compartment_window" ||
    id === "minimalist_travertine_hallway_console_mirror" ||
    id === "artisan_ceramics_stoneware_display_gallery" ||
    id === "alpine_glass_cable_car_panorama_station" ||
    id === "modern_tailor_linen_steamer_fitting_bay" ||
    id === "sunlit_loft_oak_bookshelf_reading_corner"
  );
}

export function drawNurCinemaPack12Scene(
  ctx: any,
  sceneId: NurCinemaPack12SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "milan_espresso_terrazzo_corner_bar") {
    // Sunlit Milanese terrazzo-and-brass morning espresso bar with chrome lever machine & fluted oak counter
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1C242B");
    wall.addColorStop(0.45, "#32444A");
    wall.addColorStop(1, "#DDD2C0");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall Milanese cream plaster back wall with brass floating shelves
    ctx.fillStyle = "#E6DCCB";
    ctx.fillRect(0, 520, W, floorY - 520);
    ctx.fillStyle = "#B88A44";
    ctx.fillRect(110, 680, 460, 14);
    ctx.fillRect(110, 845, 460, 14);

    // Porcelain espresso cups & tin canisters neatly lined on upper shelves
    for (let i = 0; i < 6; i++) {
      const cx = 150 + i * 70;
      ctx.fillStyle = i % 2 === 0 ? "#F8FAFC" : "#0F766E";
      ctx.fillRect(cx, 646, 36, 34);
      ctx.fillStyle = "#78350F";
      ctx.fillRect(cx + 4, 800, 32, 45);
    }

    // Grounded fluted walnut & cream terrazzo coffee bar counter flush on floorY
    ctx.fillStyle = "#6B4423";
    ctx.fillRect(540, floorY - 240, 480, 240);
    ctx.fillStyle = "#8C5A32";
    for (let x = 560; x < 1000; x += 28) {
      ctx.fillRect(x, floorY - 228, 12, 228);
    }
    ctx.fillStyle = "#F5EFE6";
    ctx.fillRect(520, floorY - 270, 520, 34);

    // Polished chrome Italian espresso machine resting on counter
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(720, floorY - 395, 220, 125);
    ctx.fillStyle = "#475569";
    ctx.fillRect(740, floorY - 372, 180, 32);
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(760, floorY - 412, 140, 18);

    // Speckled Venetian terrazzo floor
    ctx.fillStyle = "#C6B8A3";
    ctx.fillRect(0, floorY, W, H - floorY);
    for (let k = 0; k < 28; k++) {
      const fx = ((k * 173 + 47) % (W - 40)) + 20;
      const fy = floorY + 25 + ((k * 89) % (H - floorY - 50));
      ctx.fillStyle = k % 3 === 0 ? "#57534E" : k % 3 === 1 ? "#9A5B36" : "#F8FAFC";
      ctx.fillRect(fx, fy, 14, 10);
    }
    return;
  }

  if (sceneId === "zurich_horology_steel_glass_atelier") {
    // Precision Swiss horology studio with brushed steel cabinetry, daylight clerestory & walnut watch desk
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#0F172A");
    bg.addColorStop(0.5, "#1E293B");
    bg.addColorStop(1, "#CBD5E1");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, floorY);

    // Tall brushed-aluminum acoustic wall panels & recessed daylight glass bay
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(85, 500, 490, 480);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 10;
    ctx.strokeRect(85, 500, 490, 480);
    ctx.beginPath();
    ctx.moveTo(330, 500);
    ctx.lineTo(330, 980);
    ctx.moveTo(85, 740);
    ctx.lineTo(575, 740);
    ctx.stroke();

    // Precision wall chronometer dial (minimalist indices, moving smooth seconds hand)
    const cx = 815;
    const cy = 720;
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = 4;
    for (let h = 0; h < 12; h++) {
      const a = (h * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 78, cy + Math.sin(a) * 78);
      ctx.lineTo(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94);
      ctx.stroke();
    }
    const secA = -Math.PI * 0.5 + tSec * 0.65;
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(secA) * 76, cy + Math.sin(secA) * 76);
    ctx.stroke();

    // Grounded precision horology desk flush on floorY
    ctx.fillStyle = "#334155";
    ctx.fillRect(580, floorY - 230, 28, 230);
    ctx.fillRect(975, floorY - 230, 28, 230);
    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(555, floorY - 258, 470, 32);
    // Green leather watchmaker mat & brass magnifying loupe stand
    ctx.fillStyle = "#065F46";
    ctx.fillRect(620, floorY - 268, 240, 12);

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "nordic_birch_wardrobe_valet_dressing_room") {
    // Crisp Scandinavian pale-birch dressing alcove with brass coat rail & grounded oak valet bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E293B");
    wall.addColorStop(0.42, "#475569");
    wall.addColorStop(1, "#F1EBE1");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    ctx.fillStyle = "#EFEAE0";
    ctx.fillRect(0, 490, W, floorY - 490);

    // Tall pale-birch built-in wardrobe bay with brushed brass hanging rod
    ctx.fillStyle = "#D6BC96";
    ctx.fillRect(95, 540, 440, floorY - 540);
    ctx.fillStyle = "#C3A379";
    ctx.fillRect(125, 580, 380, floorY - 620);
    ctx.fillStyle = "#CA8A04";
    ctx.fillRect(130, 680, 370, 10);

    // Neatly hung tailored men's coats & knitwear silhouettes on wooden hangers
    const coatColors = ["#1E293B", "#334155", "#6B4423", "#0F766E"];
    for (let i = 0; i < 4; i++) {
      const gx = 165 + i * 82;
      ctx.fillStyle = coatColors[i];
      ctx.beginPath();
      ctx.roundRect(gx, 705, 62, 315, 14);
      ctx.fill();
    }

    // Grounded Scandinavian oak dressing bench & grooming tray flush on floorY
    ctx.fillStyle = "#8B5E3C";
    ctx.fillRect(605, floorY - 175, 28, 175);
    ctx.fillRect(945, floorY - 175, 28, 175);
    ctx.fillStyle = "#C19A6B";
    ctx.fillRect(580, floorY - 205, 420, 32);
    // Folded charcoal wool sweater resting on bench
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(760, floorY - 255, 155, 50, 12);
    ctx.fill();

    ctx.fillStyle = "#A47B53";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "coastal_limestone_villa_shaded_pergola") {
    // Sun-washed Mediterranean white-limestone pergola terrace overlooking deep azure sea
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0369A1");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Shimmering Mediterranean sea horizon below terrace parapet
    ctx.fillStyle = "#0284C7";
    ctx.fillRect(0, floorY - 360, W, 180);
    ctx.fillStyle = "rgba(224, 242, 254, 0.45)";
    for (let r = 0; r < 6; r++) {
      const rx = 120 + r * 165 + Math.sin(tSec * 1.4 + r) * 18;
      ctx.fillRect(rx, floorY - 310 + (r % 2) * 35, 90, 5);
    }

    // Whitewashed limestone villa columns & slatted cedar pergola beams
    ctx.fillStyle = "#F5F2EB";
    ctx.fillRect(55, 450, 92, floorY - 450);
    ctx.fillRect(W - 147, 450, 92, floorY - 450);
    ctx.fillRect(0, floorY - 210, W, 210);
    ctx.fillStyle = "#D6CEBF";
    ctx.fillRect(0, floorY - 226, W, 22);

    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(0, 440, W, 32);
    for (let x = 140; x < W - 120; x += 95) {
      ctx.fillRect(x, 420, 26, 56);
    }

    // Grounded terracotta planter with clipped rosemary shrub flush on floorY
    ctx.fillStyle = "#B45309";
    ctx.fillRect(715, floorY - 145, 130, 145);
    ctx.fillStyle = "#15803D";
    ctx.beginPath();
    ctx.arc(780, floorY - 195 + Math.sin(tSec * 1.6) * 3, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#D8CEBE";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_oak_acoustic_podcast_desk_studio") {
    // Sleek walnut-slat acoustic studio with broadcast boom arm, warm LED strip & grounded desk
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#0B111C");
    wall.addColorStop(0.55, "#172030");
    wall.addColorStop(1, "#263142");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Vertical oak acoustic wood slats across background wall
    for (let x = 60; x < W - 40; x += 48) {
      ctx.fillStyle = "#6F4E37";
      ctx.fillRect(x, 490, 24, floorY - 490);
    }
    // Warm amber indirect cove lighting strip
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(60, 490, W - 120, 8);
    const glow = ctx.createLinearGradient(0, 498, 0, 740);
    glow.addColorStop(0, "rgba(245, 158, 11, 0.25)");
    glow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(60, 498, W - 120, 242);

    // Grounded matte-black & solid-walnut desk flush on floorY
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(580, floorY - 225, 30, 225);
    ctx.fillRect(970, floorY - 225, 30, 225);
    ctx.fillStyle = "#8B5E3C";
    ctx.fillRect(550, floorY - 256, 475, 32);

    // Matte broadcast microphone on articulated boom arm & studio display
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(920, floorY - 256);
    ctx.lineTo(885, floorY - 390);
    ctx.lineTo(755, floorY - 355);
    ctx.stroke();
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.roundRect(710, floorY - 375, 58, 28, 12);
    ctx.fill();

    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "botanical_apothecary_amber_glass_shelves") {
    // High-craft dark-oak botanical apothecary with backlit amber glass oil vials & marble counter
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#14100C");
    wall.addColorStop(0.55, "#2B2017");
    wall.addColorStop(1, "#3E2D20");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Three backlit dark-walnut apothecary display shelves lined with amber glass bottles
    for (let row = 0; row < 3; row++) {
      const sy = 640 + row * 185;
      const shelfGlow = ctx.createLinearGradient(0, sy - 110, 0, sy);
      shelfGlow.addColorStop(0, "rgba(251, 191, 36, 0.04)");
      shelfGlow.addColorStop(1, "rgba(251, 191, 36, 0.24)");
      ctx.fillStyle = shelfGlow;
      ctx.fillRect(105, sy - 110, 870, 110);

      for (let i = 0; i < 8; i++) {
        const bx = 145 + i * 102;
        const bh = 62 + ((i + row) % 3) * 14;
        ctx.fillStyle = i % 2 === 0 ? "#B45309" : "#92400E";
        ctx.beginPath();
        ctx.roundRect(bx, sy - bh, 38, bh, 6);
        ctx.fill();
        ctx.fillStyle = "#FACC15";
        ctx.fillRect(bx + 10, sy - bh - 12, 18, 12);
        ctx.fillStyle = "#FEF3C7";
        ctx.fillRect(bx + 6, sy - bh * 0.62, 26, 20);
      }

      ctx.fillStyle = "#4A311F";
      ctx.fillRect(95, sy, 890, 22);
    }

    // Grounded honed dark-emerald marble apothecary counter flush on floorY
    ctx.fillStyle = "#064E3B";
    ctx.fillRect(545, floorY - 235, 485, 235);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(525, floorY - 262, 520, 28);

    ctx.fillStyle = "#1E1610";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "luxury_train_walnut_compartment_window") {
    // Classic European walnut-paneled luxury train compartment with sliding alpine horizon outside
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1A120C");
    wall.addColorStop(1, "#4A2E1B");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Wide brass-framed panoramic train window showing gentle passing daylight hills
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(95, 535, W - 190, 485, 22);
    ctx.clip();
    const wSky = ctx.createLinearGradient(0, 535, 0, 1020);
    wSky.addColorStop(0, "#0284C7");
    wSky.addColorStop(0.6, "#BAE6FD");
    wSky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = wSky;
    ctx.fillRect(95, 535, W - 190, 485);

    const drift = Math.sin(tSec * 0.6) * 45;
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(60, 1020);
    ctx.lineTo(280 + drift, 760);
    ctx.lineTo(560 + drift, 865);
    ctx.lineTo(840 + drift, 735);
    ctx.lineTo(1040, 1020);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#15803D";
    ctx.fillRect(95, 920, W - 190, 100);
    ctx.restore();

    ctx.strokeStyle = "#CA8A04";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(95, 535, W - 190, 485, 22);
    ctx.stroke();

    // Grounded emerald-velvet train banquette & folding brass side table flush on floorY
    ctx.fillStyle = "#065F46";
    ctx.beginPath();
    ctx.roundRect(625, floorY - 265, 365, 265, 18);
    ctx.fill();
    ctx.fillStyle = "#047857";
    ctx.fillRect(615, floorY - 135, 385, 135);
    ctx.fillStyle = "#D4AF37";
    ctx.fillRect(625, floorY - 295, 155, 24);

    ctx.fillStyle = "#2E1E14";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_travertine_hallway_console_mirror") {
    // Warm architectural travertine stone entryway with tall arched brass mirror & floating console
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#24201B");
    wall.addColorStop(0.42, "#574D43");
    wall.addColorStop(1, "#E5DCD0");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    ctx.fillStyle = "#E7DFD3";
    ctx.fillRect(0, 485, W, floorY - 485);

    // Tall minimalist brass-rimmed arched entryway mirror on left
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.moveTo(155, 1070);
    ctx.lineTo(155, 705);
    ctx.arc(315, 705, 160, Math.PI, 0);
    ctx.lineTo(475, 1070);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#B88A44";
    ctx.lineWidth = 14;
    ctx.stroke();

    // Soft architectural glass reflection streaks inside mirror
    ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(215, 980);
    ctx.lineTo(395, 650);
    ctx.stroke();

    // Grounded fluted travertine plinth console table on right flush on floorY
    ctx.fillStyle = "#C9BEA9";
    ctx.fillRect(625, floorY - 235, 72, 235);
    ctx.fillRect(885, floorY - 235, 72, 235);
    ctx.fillStyle = "#DDD3C2";
    ctx.fillRect(585, floorY - 270, 415, 38);
    // Minimalist ceramic catchall tray & brass key dish on console
    ctx.fillStyle = "#44403C";
    ctx.fillRect(665, floorY - 284, 155, 14);

    ctx.fillStyle = "#B8AC99";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "artisan_ceramics_stoneware_display_gallery") {
    // Calm plaster-and-limestone modern ceramics gallery displaying handmade stoneware vessels
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1C1917");
    wall.addColorStop(0.45, "#44403C");
    wall.addColorStop(1, "#EFE8DC");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    ctx.fillStyle = "#F0E9DD";
    ctx.fillRect(0, 495, W, floorY - 495);

    // Recessed arched plaster gallery alcoves with stoneware vases
    for (let i = 0; i < 3; i++) {
      const ax = 205 + i * 335;
      ctx.fillStyle = "#DDD2C0";
      ctx.beginPath();
      ctx.moveTo(ax - 110, 1030);
      ctx.lineTo(ax - 110, 690);
      ctx.arc(ax, 690, 110, Math.PI, 0);
      ctx.lineTo(ax + 110, 1030);
      ctx.closePath();
      ctx.fill();

      // Handmade matte ceramic amphora / bowl resting on alcove ledge
      ctx.fillStyle = i === 1 ? "#0F766E" : i === 0 ? "#9A5B36" : "#44403C";
      ctx.beginPath();
      ctx.ellipse(ax, 955, 48, 72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(ax - 22, 855, 44, 34);
    }

    // Grounded monolithic limestone display plinth flush on floorY
    ctx.fillStyle = "#D6CBB8";
    ctx.fillRect(660, floorY - 255, 290, 255);
    ctx.fillStyle = "#B8AA95";
    ctx.fillRect(645, floorY - 275, 320, 22);

    ctx.fillStyle = "#A89F91";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "alpine_glass_cable_car_panorama_station") {
    // High-altitude modern steel-and-glass alpine terrace looking out over snowy glacier peaks
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0C4A6E");
    sky.addColorStop(0.55, "#38BDF8");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Dramatic snow-blanketed alpine mountain range
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(0, floorY - 190);
    ctx.lineTo(195, floorY - 540);
    ctx.lineTo(420, floorY - 280);
    ctx.lineTo(680, floorY - 620);
    ctx.lineTo(940, floorY - 360);
    ctx.lineTo(W, floorY - 460);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(680, floorY - 620);
    ctx.lineTo(785, floorY - 460);
    ctx.lineTo(590, floorY - 475);
    ctx.closePath();
    ctx.fill();

    // Diagonal overhead steel cable & gently swaying panoramic gondola cabin in distance
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(W, 740);
    ctx.stroke();
    const gx = 760 + Math.sin(tSec * 0.45) * 45;
    const gy = 685 + Math.sin(tSec * 0.45) * 8;
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(gx - 3, gy, 6, 42);
    ctx.fillStyle = "#B91C1C";
    ctx.beginPath();
    ctx.roundRect(gx - 42, gy + 42, 84, 58, 12);
    ctx.fill();
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(gx - 30, gy + 52, 60, 26);

    // Grounded brushed-steel glass safety balustrade flush on floorY
    ctx.fillStyle = "rgba(224, 242, 254, 0.28)";
    ctx.fillRect(0, floorY - 210, W, 210);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY - 220, W, 16);
    for (let x = 90; x < W; x += 220) {
      ctx.fillRect(x, floorY - 210, 20, 210);
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_tailor_linen_steamer_fitting_bay") {
    // Savile-inspired modern menswear fitting bay with oak paneling, brass mirror & linen tailoring rack
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#111827");
    wall.addColorStop(0.5, "#1F2937");
    wall.addColorStop(1, "#374151");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Deep navy-slate wainscoting wall panels with brass trim
    ctx.strokeStyle = "#B88A44";
    ctx.lineWidth = 6;
    ctx.strokeRect(85, 540, 390, 560);
    ctx.strokeRect(545, 540, 450, 560);

    // Grounded brushed-brass garment rack with crisp linen & wool jackets flush on floorY
    ctx.fillStyle = "#CA8A04";
    ctx.fillRect(615, floorY - 410, 16, 410);
    ctx.fillRect(975, floorY - 410, 16, 410);
    ctx.fillRect(615, floorY - 410, 376, 14);
    const jacketCols = ["#E5D9C5", "#334155", "#0F766E", "#78350F"];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = jacketCols[i];
      ctx.beginPath();
      ctx.roundRect(655 + i * 76, floorY - 385, 56, 250, 10);
      ctx.fill();
    }

    // Grounded herringbone oak fitting floor
    ctx.fillStyle = "#6B4423";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_loft_oak_bookshelf_reading_corner") {
    // Warm modern industrial loft with floor-to-ceiling oak bookshelves, tall steel window & plush rug floor
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E222B");
    wall.addColorStop(0.45, "#363D4D");
    wall.addColorStop(1, "#E5DED2");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall loft factory-grid steel daylight window on left
    ctx.fillStyle = "#DBEAFE";
    ctx.fillRect(75, 490, 390, 740);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 10;
    ctx.strokeRect(75, 490, 390, 740);
    for (let y = 675; y < 1200; y += 185) {
      ctx.beginPath();
      ctx.moveTo(75, y);
      ctx.lineTo(465, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(270, 490);
    ctx.lineTo(270, 1230);
    ctx.stroke();

    // Grounded solid-oak floor-to-ceiling bookcase on right flush on floorY
    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(545, 515, 470, floorY - 515);
    const bookCols = ["#0F766E", "#92400E", "#334155", "#B45309", "#1E3A8A", "#44403C"];
    for (let row = 0; row < 4; row++) {
      const sy = 675 + row * 185;
      ctx.fillStyle = "#5C3A21";
      ctx.fillRect(565, sy, 430, 18);
      for (let b = 0; b < 9; b++) {
        const bh = 85 + ((b * 17 + row * 11) % 45);
        ctx.fillStyle = bookCols[(b + row) % bookCols.length];
        ctx.fillRect(580 + b * 45, sy - bh, 34, bh);
      }
    }

    ctx.fillStyle = "#8C6444";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "prague_cobblestone_stone_arch_promenade_walk") {
    // Historic Central European arched stone arcade & warm terracotta gable promenade scrolling smoothly
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E3A8A");
    sky.addColorStop(0.55, "#93C5FD");
    sky.addColorStop(1, "#FDE68A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Repeating ochre & cream townhouses scrolling at 0.5x parallax (2-house period = 720px)
    const farScroll = (((cameraWorldX * 0.5) % 720) + 720) % 720;
    for (let i = -1; i <= 5; i++) {
      const hx = i * 360 - farScroll;
      if (hx > W + 40 || hx < -380) continue;
      ctx.fillStyle = Math.abs(i) % 2 === 0 ? "#E6C79C" : "#D9A97E";
      ctx.fillRect(hx, 635, 348, floorY - 635);
      // Terracotta pitched roofline
      ctx.fillStyle = "#9A3412";
      ctx.beginPath();
      ctx.moveTo(hx - 10, 635);
      ctx.lineTo(hx + 174, 520);
      ctx.lineTo(hx + 358, 635);
      ctx.closePath();
      ctx.fill();
      // Ground-floor stone archway cutout
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(hx + 95, floorY);
      ctx.lineTo(hx + 95, floorY - 210);
      ctx.arc(hx + 174, floorY - 210, 79, Math.PI, 0);
      ctx.lineTo(hx + 253, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Foreground cast-iron lantern bollards grounded on floorY
    for (let i = -1; i <= 4; i++) {
      const lx = i * 360 - scroll + 20;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(lx, floorY - 270, 20, 270);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(lx - 10, floorY - 320, 40, 52);
    }

    // Cobblestone promenade floor
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "amalfi_lemon_terrace_white_wall_lane_walk") {
    // Sunlit Mediterranean coastal lemon-pergola path with crisp whitewashed stone garden wall
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#FEF9C3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Coastal sea horizon behind whitewashed terrace parapet
    ctx.fillStyle = "#0369A1";
    ctx.fillRect(0, floorY - 380, W, 160);

    // Continuous whitewashed Mediterranean garden wall scrolling smoothly
    ctx.fillStyle = "#F8F5EE";
    ctx.fillRect(0, floorY - 230, W, 230);
    ctx.fillStyle = "#E2D9C8";
    ctx.fillRect(0, floorY - 245, W, 20);

    // Parallax leafy lemon trees with glowing golden lemons rising above garden wall (world-locked sway!)
    const baseLemonIdx = Math.floor(cameraWorldX / 360);
    for (let i = -1; i <= 4; i++) {
      const tx = i * 360 - scroll + 165;
      const sway = Math.sin(tSec * 1.5 + (i + baseLemonIdx) * 1.35) * 5;
      ctx.fillStyle = "#6B4423";
      ctx.fillRect(tx - 14, floorY - 365, 28, 135);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(tx + sway, floorY - 405, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FACC15";
      for (const [dx, dy] of [
        [-42, -415],
        [24, -440],
        [44, -378],
        [-14, -365],
      ]) {
        ctx.beginPath();
        ctx.ellipse(tx + dx + sway, floorY + dy, 13, 10, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#C7B8A1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "geneva_lakefront_plane_tree_promenade_walk") {
    // Crisp Swiss lakefront promenade lined with sculpted plane trees & blue lake vista
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4ED8");
    sky.addColorStop(0.55, "#93C5FD");
    sky.addColorStop(1, "#F0F9FF");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant blue alpine ridge across Lake Geneva scrolling at 0.3x parallax (clean left anchor!)
    const rScroll = ((cameraWorldX * 0.3) % 540 + 540) % 540;
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(-540 - rScroll, floorY - 250);
    ctx.lineTo(-540 - rScroll, floorY - 270);
    for (let x = -540; x <= W + 540; x += 270) {
      const rx = x - rScroll;
      ctx.lineTo(rx + 135, floorY - 465);
      ctx.lineTo(rx + 270, floorY - 270);
    }
    ctx.lineTo(W + 540, floorY - 250);
    ctx.closePath();
    ctx.fill();

    // Sparkling cobalt lake band with subtle shimmer & stone quay railing
    ctx.fillStyle = "#0284C7";
    ctx.fillRect(0, floorY - 265, W, 145);
    ctx.fillStyle = "rgba(240, 249, 255, 0.25)";
    for (let r = 0; r < 8; r++) {
      const rx = 40 + r * 130 + Math.sin(tSec * 1.4 + r * 1.2) * 16;
      ctx.fillRect(rx, floorY - 235 + (r % 3) * 28, 60, 3.5);
    }
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY - 140, W, 140);

    // Parallax sculpted lakeside plane trees grounded on floorY (world-locked sway = 0% wrap snap!)
    const basePlaneIdx = Math.floor(cameraWorldX / 360);
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll + 145;
      const sway = Math.sin(tSec * 1.4 + (i + basePlaneIdx) * 1.25) * 5;
      ctx.fillStyle = "#78716C";
      ctx.fillRect(px - 15, floorY - 365, 30, 365);
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.ellipse(px + sway, floorY - 405, 118, 86, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // 16th scene: stockholm_waterfront_granite_quay_morning_walk
  {
    // Crisp Nordic granite waterfront promenade with ochre-and-brick harbor townhouses across calm water
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0F4C81");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant Nordic saffron, terracotta & sage waterfront buildings across harbor at 0.4x parallax (exact 3-cluster period = 1350px)
    const cityScroll = (((cameraWorldX * 0.4) % 1350) + 1350) % 1350;
    const facadeCols = ["#D97706", "#B45309", "#0F766E", "#C2410C", "#E2E8F0", "#9A3412", "#1E4E5F", "#CA8A04", "#CBD5E1"];
    const roofCols = ["#334155", "#475569", "#1E293B"];
    for (let i = -1; i <= 6; i++) {
      const bx = i * 450 - cityScroll;
      if (bx > W + 40 || bx < -470) continue;
      const cluster = ((i % 3) + 3) % 3;
      for (let b = 0; b < 3; b++) {
        const idx = cluster * 3 + b;
        const bh = 210 + ((idx * 2 + 1) % 3) * 55;
        const tx = bx + b * 148;
        ctx.fillStyle = facadeCols[idx % facadeCols.length];
        ctx.fillRect(tx, floorY - 245 - bh, 142, bh);
        // Steep Nordic gabled roofline
        ctx.fillStyle = roofCols[idx % roofCols.length];
        ctx.beginPath();
        ctx.moveTo(tx - 4, floorY - 245 - bh);
        ctx.lineTo(tx + 71, floorY - 292 - bh);
        ctx.lineTo(tx + 146, floorY - 245 - bh);
        ctx.closePath();
        ctx.fill();
        // Warm illuminated windows
        ctx.fillStyle = "#FEF3C7";
        ctx.fillRect(tx + 26, floorY - 210 - bh * 0.7, 28, 42);
        ctx.fillRect(tx + 84, floorY - 210 - bh * 0.7, 28, 42);
        ctx.fillRect(tx + 26, floorY - 145 - bh * 0.35, 28, 42);
        ctx.fillRect(tx + 84, floorY - 145 - bh * 0.35, 28, 42);
      }
    }

    // Calm shimmering Nordic harbor water band with smooth bounded golden reflections (0% wrap pop!)
    const waterGrad = ctx.createLinearGradient(0, floorY - 255, 0, floorY - 105);
    waterGrad.addColorStop(0, "#075985");
    waterGrad.addColorStop(0.55, "#0369A1");
    waterGrad.addColorStop(1, "#0C4A6E");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, floorY - 255, W, 150);
    for (let r = 0; r < 14; r++) {
      const rx = 20 + r * 76 + Math.sin(tSec * 1.4 + r * 1.1) * 18;
      const ry = floorY - 235 + (r % 5) * 24;
      const ra = 0.16 + 0.10 * (0.5 + 0.5 * Math.sin(tSec * 2.1 + r * 1.3));
      ctx.fillStyle = `rgba(254, 243, 199, ${ra.toFixed(3)})`;
      ctx.fillRect(rx, ry, 54 + (r % 3) * 22, 3.5);
    }

    // Grounded dark-granite quay bollards & chain railing scrolling at 1.0x
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY - 110, W, 110);
    for (let i = -1; i <= 4; i++) {
      const qx = i * 360 - scroll + 95;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(qx - 18, floorY - 195, 36, 195);
      ctx.fillStyle = "#CA8A04";
      ctx.beginPath();
      ctx.arc(qx, floorY - 195, 18, Math.PI, 0);
      ctx.fill();
    }

    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
  }
}
