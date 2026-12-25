/**
 * NUR PAZAR EVERYDAY SCENES — PACK 7 (+16 Secular Commercial Lifestyle Locations -> 128 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women, 0% crosses/bells. 100% deterministic 60fps cel-shaded
 * Canvas 2D with grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack7SceneId =
  | "artisan_tea_infusion_glass_bar"
  | "bespoke_leather_briefcase_workbench"
  | "sunlit_atrium_spiral_oak_staircase"
  | "modern_architecture_scale_model_table"
  | "botanical_fern_terrarium_living_room"
  | "classic_barber_steamed_cedar_cabinet"
  | "alpine_panoramic_train_observation_dome"
  | "minimalist_limestone_foyer_umbrella_stand"
  | "specialty_olive_oil_tasting_boutique"
  | "rooftop_pergola_chess_lounge_dusk"
  | "nordic_birch_study_ergonomic_desk"
  | "luxury_car_showroom_turntable_plaza"
  | "cypress_stone_villa_promenade_walk"
  | "modern_university_glass_skybridge_walk"
  | "historic_clocktower_cobblestone_plaza"
  | "lakeside_cedar_esplanade_mountain_view";

export const NUR_CINEMA_PACK7_SCENES: readonly NurCinemaPack7SceneId[] = [
  "artisan_tea_infusion_glass_bar",
  "bespoke_leather_briefcase_workbench",
  "sunlit_atrium_spiral_oak_staircase",
  "modern_architecture_scale_model_table",
  "botanical_fern_terrarium_living_room",
  "classic_barber_steamed_cedar_cabinet",
  "alpine_panoramic_train_observation_dome",
  "minimalist_limestone_foyer_umbrella_stand",
  "specialty_olive_oil_tasting_boutique",
  "rooftop_pergola_chess_lounge_dusk",
  "nordic_birch_study_ergonomic_desk",
  "luxury_car_showroom_turntable_plaza",
  "cypress_stone_villa_promenade_walk",
  "modern_university_glass_skybridge_walk",
  "historic_clocktower_cobblestone_plaza",
  "lakeside_cedar_esplanade_mountain_view",
] as const;

export function isNurCinemaPack7Scene(id: string): id is NurCinemaPack7SceneId {
  return (NUR_CINEMA_PACK7_SCENES as readonly string[]).includes(id);
}

export function isNurPack7StationaryScene(id: string): boolean {
  return (
    id === "artisan_tea_infusion_glass_bar" ||
    id === "bespoke_leather_briefcase_workbench" ||
    id === "sunlit_atrium_spiral_oak_staircase" ||
    id === "modern_architecture_scale_model_table" ||
    id === "botanical_fern_terrarium_living_room" ||
    id === "classic_barber_steamed_cedar_cabinet" ||
    id === "alpine_panoramic_train_observation_dome" ||
    id === "minimalist_limestone_foyer_umbrella_stand" ||
    id === "specialty_olive_oil_tasting_boutique" ||
    id === "rooftop_pergola_chess_lounge_dusk" ||
    id === "nordic_birch_study_ergonomic_desk" ||
    id === "luxury_car_showroom_turntable_plaza"
  );
}

export function drawNurCinemaPack7Scene(
  ctx: any,
  sceneId: NurCinemaPack7SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "artisan_tea_infusion_glass_bar") {
    // Warm Hinoki-wood & charcoal-slate botanical tea infusion bar
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1C241E");
    wall.addColorStop(1, "#324034");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Slatted Hinoki wood back feature panel & botanical herb canisters
    for (let s = 0; s < 16; s++) {
      ctx.fillStyle = s % 2 === 0 ? "#8B6B4A" : "#705336";
      ctx.fillRect(72 + s * 28, 560, 18, floorY - 560);
    }
    for (let row = 0; row < 2; row++) {
      const sy = 770 + row * 195;
      ctx.fillStyle = "#3E2C1D";
      ctx.fillRect(590, sy, 410, 16);
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = j % 2 === 0 ? "#14532D" : "#D97706";
        ctx.beginPath();
        ctx.roundRect(615 + j * 94, sy - 76, 58, 76, 10);
        ctx.fill();
        ctx.fillStyle = "#E2E8F0";
        ctx.fillRect(622 + j * 94, sy - 50, 44, 20);
      }
    }

    // Anchored matte-brass cone pendants hanging from ceiling soffit
    for (let i = 0; i < 3; i++) {
      const px = 210 + i * 330;
      ctx.strokeStyle = "#C8A253";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 470);
      ctx.stroke();
      ctx.fillStyle = "#D4AF63";
      ctx.beginPath();
      ctx.moveTo(px - 44, 510);
      ctx.lineTo(px, 462);
      ctx.lineTo(px + 44, 510);
      ctx.closePath();
      ctx.fill();
    }

    // Grounded Hinoki timber & slate infusion counter on right flush on floorY (with glass steeper carafes)
    ctx.fillStyle = "#A47E56";
    ctx.fillRect(555, floorY - 235, 455, 235);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(545, floorY - 253, 475, 20);
    for (let c = 0; c < 3; c++) {
      const cx = 635 + c * 130;
      ctx.fillStyle = "rgba(253, 230, 138, 0.55)";
      ctx.beginPath();
      ctx.roundRect(cx - 24, floorY - 325, 48, 72, 14);
      ctx.fill();
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.fillStyle = "#202722";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "bespoke_leather_briefcase_workbench") {
    // Heritage cognac-leather saddlery & briefcase craft studio
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#241914");
    wall.addColorStop(1, "#3F2B20");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Oak storage cubbies on left holding rolled cognac & espresso leather hides
    ctx.fillStyle = "#543826";
    ctx.fillRect(68, 610, 340, floorY - 610);
    const hideCols = ["#9A4E24", "#7C3A1D", "#B46535", "#5C2B16"];
    for (let r = 0; r < 3; r++) {
      const ry = 760 + r * 205;
      ctx.fillStyle = "#332015";
      ctx.fillRect(88, ry - 95, 300, 95);
      for (let h = 0; h < 4; h++) {
        ctx.fillStyle = hideCols[(r + h) % hideCols.length];
        ctx.beginPath();
        ctx.arc(132 + h * 70, ry - 44, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Grounded heavy walnut craft workbench on right resting flush on floorY with structured leather satchel
    ctx.fillStyle = "#4A2E1E";
    ctx.fillRect(580, floorY - 220, 32, 220);
    ctx.fillRect(948, floorY - 220, 32, 220);
    ctx.fillStyle = "#7C5236";
    ctx.fillRect(555, floorY - 246, 445, 30);
    // Structured cognac leather briefcase resting atop bench
    ctx.fillStyle = "#9A4A22";
    ctx.beginPath();
    ctx.roundRect(695, floorY - 356, 170, 110, 14);
    ctx.fill();
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(735, floorY - 305, 16, 22);
    ctx.fillRect(809, floorY - 305, 16, 22);

    ctx.fillStyle = "#291B14";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_atrium_spiral_oak_staircase") {
    // Double-height sunlit architectural atrium with sweeping curved oak staircase & travertine planter
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E2E8F0");
    wall.addColorStop(1, "#F8FAFC");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall vertical mullioned daylight glass bay on left
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(70, 480, 330, floorY - 560);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 8;
    ctx.strokeRect(70, 480, 330, floorY - 560);
    ctx.beginPath();
    ctx.moveTo(235, 480);
    ctx.lineTo(235, floorY - 80);
    ctx.moveTo(70, 860);
    ctx.lineTo(400, 860);
    ctx.stroke();

    // Sweeping curved solid-oak spiral staircase ribbon ascending on right (grounded flush on floorY!)
    ctx.strokeStyle = "#B47B48";
    ctx.lineWidth = 54;
    ctx.beginPath();
    ctx.moveTo(615, floorY);
    ctx.bezierCurveTo(645, floorY - 260, 960, floorY - 460, 920, 560);
    ctx.stroke();
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(615, floorY - 135);
    ctx.bezierCurveTo(645, floorY - 395, 960, floorY - 595, 920, 425);
    ctx.stroke();

    // Grounded travertine cube planter with indoor ficus tree on left-foreground flush on floorY
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(110, floorY - 135, 130, 135);
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(168, floorY - 275, 14, 140);
    ctx.fillStyle = "#15803D";
    ctx.beginPath();
    ctx.arc(175 + Math.sin(tSec * 1.4) * 3, floorY - 315, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#C8A987";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_architecture_scale_model_table") {
    // Daylight architectural studio with white scale-model island table & material swatch board
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#CBD5E1");
    wall.addColorStop(1, "#E2E8F0");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Pinboard with architectural elevation blueprints & stone/wood swatches
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(85, 580, 410, 340);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(115, 615, 175, 250);
    ctx.strokeStyle = "#2563EB";
    ctx.lineWidth = 3;
    ctx.strokeRect(135, 650, 135, 170);
    const swatches = ["#8B5E34", "#475569", "#D6C3A5", "#0F766E"];
    for (let s = 0; s < 4; s++) {
      ctx.fillStyle = swatches[s];
      ctx.fillRect(325, 615 + s * 66, 135, 50);
    }

    // Ceiling track rail anchored by vertical suspension rods from y = 0 + 3 matte-black studio spotlights
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(210, 0, 8, 445);
    ctx.fillRect(W - 218, 0, 8, 445);
    ctx.fillRect(120, 445, W - 240, 14);
    for (let l = 0; l < 3; l++) {
      const lx = 240 + l * 300;
      ctx.fillRect(lx - 18, 459, 36, 44);
    }

    // Grounded oak-legged island table on right flush on floorY holding crisp white architectural massing blocks
    ctx.fillStyle = "#9A6B42";
    ctx.fillRect(585, floorY - 210, 26, 210);
    ctx.fillRect(955, floorY - 210, 26, 210);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(555, floorY - 232, 450, 24);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(625, floorY - 315, 95, 83);
    ctx.fillRect(735, floorY - 375, 82, 143);
    ctx.fillRect(832, floorY - 295, 110, 63);

    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "botanical_fern_terrarium_living_room") {
    // Calm sage-green & walnut living room with faceted glass botanical terrariums & grounded oak credenza
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#293830");
    wall.addColorStop(1, "#3F5448");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Framed botanical leaf relief art on upper wall
    for (let f = 0; f < 2; f++) {
      const fx = 130 + f * 240;
      ctx.fillStyle = "#F1F5F9";
      ctx.strokeStyle = "#8C6239";
      ctx.lineWidth = 8;
      ctx.fillRect(fx, 600, 185, 250);
      ctx.strokeRect(fx, 600, 185, 250);
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.ellipse(fx + 92, 725, 36, 74, f === 0 ? -0.2 : 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded mid-century walnut credenza on right flush on floorY with glowing glass plant terrariums
    ctx.fillStyle = "#5C3A24";
    ctx.fillRect(585, floorY - 62, 18, 62);
    ctx.fillRect(965, floorY - 62, 18, 62);
    ctx.fillStyle = "#784C2E";
    ctx.beginPath();
    ctx.roundRect(560, floorY - 220, 445, 160, 12);
    ctx.fill();

    for (let t = 0; t < 2; t++) {
      const tx = 685 + t * 185;
      ctx.fillStyle = "rgba(209, 250, 229, 0.25)";
      ctx.strokeStyle = "#D4AF63";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(tx, floorY - 295, 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(tx, floorY - 275, 42, Math.PI, 0);
      ctx.fill();
    }

    ctx.fillStyle = "#4A3525";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "classic_barber_steamed_cedar_cabinet") {
    // Classic gentleman's cedar grooming room with warm towel cabinet, geometric mirror & tonic bottles
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#17202A");
    wall.addColorStop(1, "#273746");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Emerald subway-tile wainscot along lower wall
    ctx.fillStyle = "#0F5132";
    ctx.fillRect(0, floorY - 360, W, 360);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(0, floorY - 368, W, 10);

    // Beveled octagonal geometric wall mirror (pure diagonal sheen, 0 face reflections!)
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#C89D52";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(120, 560, 320, 440, 40);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(165, 920);
    ctx.lineTo(385, 620);
    ctx.stroke();

    // Grounded dark-cedar steamed-towel & grooming cabinet on right flush on floorY
    ctx.fillStyle = "#4A2C1B";
    ctx.fillRect(610, floorY - 340, 385, 340);
    ctx.fillStyle = "rgba(254, 243, 199, 0.35)";
    ctx.fillRect(645, floorY - 305, 315, 135);
    // Rolled white cotton towels inside glass warmer shelf
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.arc(695 + r * 72, floorY - 215, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#1E242B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "alpine_panoramic_train_observation_dome") {
    // Curved glass alpine panoramic express observation car with gliding snowy peaks clipped inside window
    const cabin = ctx.createLinearGradient(0, 0, 0, floorY);
    cabin.addColorStop(0, "#1E293B");
    cabin.addColorStop(1, "#334155");
    ctx.fillStyle = cabin;
    ctx.fillRect(0, 0, W, floorY);

    // Wide panoramic observation window clipped cleanly so gliding mountains never jump!
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(70, 520, W - 140, 520, 36);
    ctx.clip();

    const sky = ctx.createLinearGradient(0, 520, 0, 1040);
    sky.addColorStop(0, "#38BDF8");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(70, 520, W - 140, 520);

    const cloudScroll = (((tSec * 22) % 520) + 520) % 520;
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    for (let c = -1; c <= 3; c++) {
      const cx = c * 520 - cloudScroll + 120;
      ctx.beginPath();
      ctx.ellipse(cx, 615, 92, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 58, 608, 64, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const mtnScroll = (((tSec * 55) % 480) + 480) % 480;
    ctx.fillStyle = "#475569";
    for (let m = -1; m <= 3; m++) {
      const mx = m * 480 - mtnScroll;
      ctx.beginPath();
      ctx.moveTo(mx, 1040);
      ctx.lineTo(mx + 240, 690);
      ctx.lineTo(mx + 480, 1040);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.moveTo(mx + 240, 690);
      ctx.lineTo(mx + 175, 785);
      ctx.lineTo(mx + 305, 785);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#475569";
    }
    ctx.restore();

    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(70, 520, W - 140, 520, 36);
    ctx.stroke();

    // Grounded brushed-steel pedestal & camel-leather first-class lounge chair on right flush on floorY
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(780, floorY - 105, 34, 105);
    ctx.beginPath();
    ctx.roundRect(705, floorY - 18, 184, 18, [8, 8, 0, 0]);
    ctx.fill();
    ctx.fillStyle = "#92400E";
    ctx.beginPath();
    ctx.roundRect(875, floorY - 325, 72, 225, 22);
    ctx.fill();
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.roundRect(655, floorY - 185, 285, 88, 22);
    ctx.fill();

    ctx.fillStyle = "#1E2430";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_limestone_foyer_umbrella_stand") {
    // Architectural apartment entryway with fluted cream limestone wall, oak console & ceramic stand
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E7E0D3");
    wall.addColorStop(1, "#D6CBB8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Fluted vertical architectural limestone grooves
    ctx.strokeStyle = "rgba(120, 104, 84, 0.22)";
    ctx.lineWidth = 4;
    for (let x = 48; x < W; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 480);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }

    // Grounded solid-oak console table on right flush on floorY with brass key valet tray
    ctx.fillStyle = "#8C5E37";
    ctx.fillRect(585, floorY - 250, 28, 250);
    ctx.fillRect(935, floorY - 250, 28, 250);
    ctx.fillRect(555, floorY - 274, 435, 28);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(675, floorY - 288, 120, 14);

    // Grounded cylindrical matte-ivory ceramic umbrella stand beside console flush on floorY
    ctx.fillStyle = "#F8FAFC";
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(120, floorY - 195, 96, 195, [14, 14, 0, 0]);
    ctx.fill();
    ctx.stroke();
    // Curved walnut umbrella handle peeking from stand
    ctx.strokeStyle = "#4A2C18";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(168, floorY - 195);
    ctx.lineTo(168, floorY - 245);
    ctx.arc(186, floorY - 245, 18, Math.PI, 0);
    ctx.stroke();

    ctx.fillStyle = "#8B6F52";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "specialty_olive_oil_tasting_boutique") {
    // Mediterranean gourmet olive-oil & culinary boutique with terracotta arch shelves & dark-emerald bottles
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#3D2B1F");
    wall.addColorStop(1, "#5C4230");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Recessed warm cream arch alcove shelves holding dark-green & amber olive oil harvest bottles (0% wine/alcohol!)
    for (let a = 0; a < 2; a++) {
      const ax = 240 + a * 600;
      ctx.fillStyle = "#F3E8D2";
      ctx.beginPath();
      ctx.arc(ax, 760, 155, Math.PI, 0);
      ctx.lineTo(ax + 155, floorY - 60);
      ctx.lineTo(ax - 155, floorY - 60);
      ctx.closePath();
      ctx.fill();

      for (let s = 0; s < 3; s++) {
        const sy = 830 + s * 175;
        ctx.fillStyle = "#8C5E37";
        ctx.fillRect(ax - 140, sy, 280, 14);
        for (let b = 0; b < 4; b++) {
          const bx = ax - 115 + b * 66;
          ctx.fillStyle = b % 2 === 0 ? "#14532D" : "#B45309";
          ctx.beginPath();
          ctx.roundRect(bx, sy - 74, 34, 74, 8);
          ctx.fill();
          ctx.fillStyle = "#FEF3C7";
          ctx.fillRect(bx + 5, sy - 48, 24, 22);
        }
      }
    }

    // Grounded travertine stone tasting plinth in right-foreground flush on floorY
    ctx.fillStyle = "#D6C7B2";
    ctx.fillRect(665, floorY - 230, 260, 230);
    ctx.fillStyle = "#B8A58E";
    ctx.fillRect(650, floorY - 248, 290, 22);

    ctx.fillStyle = "#2E2018";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rooftop_pergola_chess_lounge_dusk") {
    // Open-air penthouse terrace at golden-amber dusk under grounded dark-steel pergola with warm globe bulbs
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E1B4B");
    sky.addColorStop(0.55, "#6D28D9");
    sky.addColorStop(1, "#F59E0B");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant illuminated city skyline towers
    const towers = [80, 230, 410, 620, 810, 940];
    for (let i = 0; i < towers.length; i++) {
      const th = 220 + (i % 3) * 95;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(towers[i], floorY - 140 - th, 110, th);
    }

    // Glass & steel terrace safety parapet + grounded dark-steel pergola frame flush on floorY
    ctx.fillStyle = "rgba(186, 230, 253, 0.22)";
    ctx.fillRect(0, floorY - 150, W, 150);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(58, 520, 28, floorY - 520);
    ctx.fillRect(W - 86, 520, 28, floorY - 520);
    ctx.fillRect(36, 500, W - 72, 26);

    // Warm string-globe bulbs anchored directly under pergola beam
    for (let b = 0; b < 6; b++) {
      const bx = 165 + b * 150;
      const by = 548 + Math.sin(tSec * 1.6 + b) * 3;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, 526);
      ctx.lineTo(bx, by - 14);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(bx, by, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded walnut chess side-table on right flush on floorY
    ctx.fillStyle = "#451A03";
    ctx.fillRect(775, floorY - 195, 24, 195);
    ctx.fillRect(715, floorY - 18, 144, 18);
    ctx.fillStyle = "#92400E";
    ctx.fillRect(685, floorY - 215, 204, 22);

    ctx.fillStyle = "#27272A";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "nordic_birch_study_ergonomic_desk") {
    // Bright Nordic home study with birch acoustic slats & solid-ash desk flush on floorY
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F1F5F9");
    wall.addColorStop(1, "#E2E8F0");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Warm pale-birch vertical acoustic slat feature zone on left
    for (let s = 0; s < 14; s++) {
      ctx.fillStyle = s % 2 === 0 ? "#DFC39D" : "#C7A67B";
      ctx.fillRect(60 + s * 28, 520, 18, floorY - 520);
    }

    // Grounded matte-white steel & solid-ash ergonomic desk on right flush on floorY
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(605, floorY - 225, 24, 225);
    ctx.fillRect(945, floorY - 225, 24, 225);
    ctx.fillStyle = "#D4A373";
    ctx.fillRect(565, floorY - 248, 440, 24);
    // Sleek ultrawide monitor & ceramic mug on desk
    ctx.fillStyle = "#334155";
    ctx.fillRect(765, floorY - 288, 22, 40);
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.roundRect(655, floorY - 405, 245, 120, 12);
    ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(667, floorY - 393, 221, 96);

    ctx.fillStyle = "#B89B78";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "luxury_car_showroom_turntable_plaza") {
    // Sleek graphite automotive gallery with anchored LED light frames & silver fastback sedan flush on floorY
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#0F172A");
    wall.addColorStop(1, "#1E293B");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Anchored overhead rectangular LED studio light frames
    for (let i = 0; i < 2; i++) {
      const lx = 290 + i * 500;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(lx - 90, 0);
      ctx.lineTo(lx - 90, 485);
      ctx.moveTo(lx + 90, 0);
      ctx.lineTo(lx + 90, 485);
      ctx.stroke();
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 10;
      ctx.strokeRect(lx - 150, 485, 300, 95);
    }

    // Polished charcoal showroom floor & flush turntable ring drawn before grounded car!
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(725, floorY + 18, 330, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(3, 7, 18, 0.65)";
    ctx.beginPath();
    ctx.ellipse(725, floorY + 4, 295, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Parked metallic-silver fastback sedan with tires seated strictly flush on floorY (center = floorY - 62, r = 62)
    ctx.fillStyle = "#94A3B8";
    ctx.beginPath();
    ctx.moveTo(445, floorY - 70);
    ctx.lineTo(462, floorY - 172);
    ctx.lineTo(585, floorY - 196);
    ctx.quadraticCurveTo(705, floorY - 292, 850, floorY - 282);
    ctx.lineTo(965, floorY - 196);
    ctx.lineTo(1002, floorY - 165);
    ctx.lineTo(1002, floorY - 70);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(605, floorY - 192);
    ctx.quadraticCurveTo(710, floorY - 268, 838, floorY - 262);
    ctx.lineTo(932, floorY - 192);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(565, floorY - 62, 62, 0, Math.PI * 2);
    ctx.arc(885, floorY - 62, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.arc(565, floorY - 62, 34, 0, Math.PI * 2);
    ctx.arc(885, floorY - 62, 34, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4 SCROLLING OUTDOOR TRACKING SCENES (1:1 zero-slip pavement scroll)
  // ═══════════════════════════════════════════════════════════════════════════

  if (sceneId === "cypress_stone_villa_promenade_walk") {
    // Sun-warmed Mediterranean limestone garden avenue with scrolling columnar cypresses & terracotta urns
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3B82F6");
    sky.addColorStop(0.65, "#93C5FD");
    sky.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm ochre garden balustrade wall
    ctx.fillStyle = "#E6D3B3";
    ctx.fillRect(0, floorY - 210, W, 210);
    ctx.fillStyle = "#CBB28B";
    ctx.fillRect(0, floorY - 226, W, 20);

    const treeScrollRaw = cameraWorldX * 0.55;
    const baseTreeIdx = Math.floor(treeScrollRaw / 360);
    const treeScroll = treeScrollRaw - baseTreeIdx * 360;
    for (let i = -1; i <= 4; i++) {
      const tx = i * 360 - treeScroll + 160;
      const sway = Math.sin(tSec * 1.45 + (i + baseTreeIdx) * 1.35) * 5;
      ctx.fillStyle = "#14532D";
      ctx.beginPath();
      ctx.moveTo(tx - 46, floorY - 226);
      ctx.quadraticCurveTo(tx - 52 + sway * 0.5, 760, tx + sway, 540);
      ctx.quadraticCurveTo(tx + 52 + sway * 0.5, 760, tx + 46, floorY - 226);
      ctx.closePath();
      ctx.fill();

      // Grounded stone plinth & terracotta garden urn seated flush on balustrade coping
      const ux = tx + 180;
      ctx.fillStyle = "#B89E78";
      ctx.fillRect(ux - 24, floorY - 236, 48, 12);
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.arc(ux, floorY - 264, 30, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(ux - 34, floorY - 268, 68, 7);
    }

    // 1:1 scrolling travertine pavement flagstones
    ctx.fillStyle = "#D6C5AC";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "#A89478";
    ctx.lineWidth = 4;
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x - 60, H);
      ctx.stroke();
    }
    return;
  }

  if (sceneId === "modern_university_glass_skybridge_walk") {
    // Sleek campus courtyard promenade beneath an architectural steel-and-glass skybridge
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0284C7");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Overhead glazed architectural skybridge spanning across upper midground
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 560, W, 36);
    ctx.fillRect(0, 775, W, 42);
    ctx.fillStyle = "rgba(186, 230, 253, 0.52)";
    ctx.fillRect(0, 596, W, 179);

    const colScroll = ((cameraWorldX * 0.6) % 420 + 420) % 420;
    for (let i = -1; i <= 3; i++) {
      const cx = i * 420 - colScroll + 140;
      ctx.fillStyle = "#475569";
      ctx.fillRect(cx - 28, 817, 56, floorY - 817);
      // Manicured boxwood hedge planter between columns
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.roundRect(cx + 75, floorY - 115, 250, 75, 20);
      ctx.fill();
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(cx + 68, floorY - 45, 264, 45);
    }

    // 1:1 scrolling cool granite campus pavers
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#64748B";
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.fillRect(x, floorY + 12, 8, H - floorY);
    }
    return;
  }

  if (sceneId === "historic_clocktower_cobblestone_plaza") {
    // Crisp golden-hour European civic plaza with geometric stone clocktower (0 crosses/bells) & scrolling cobblestones
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4ED8");
    sky.addColorStop(0.65, "#93C5FD");
    sky.addColorStop(1, "#FDE68A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant warm sandstone civic facades & geometric clocktower
    ctx.fillStyle = "#D6B892";
    ctx.fillRect(0, 880, W, floorY - 880);
    ctx.fillStyle = "#B8976E";
    ctx.fillRect(460, 560, 160, floorY - 560);
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(445, 560);
    ctx.lineTo(540, 470);
    ctx.lineTo(635, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.arc(540, 650, 44, 0, Math.PI * 2);
    ctx.fill();

    // Parallax wrought-iron streetlamps grounded flush on floorY
    const lampScroll = ((cameraWorldX * 0.75) % 440 + 440) % 440;
    for (let i = -1; i <= 3; i++) {
      const lx = i * 440 - lampScroll + 120;
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(lx - 8, 760, 16, floorY - 760);
      ctx.fillRect(lx - 22, floorY - 26, 44, 26);
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(lx, 742, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1:1 scrolling porphyry cobblestone plaza
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#64748B";
    for (let x = -scroll; x < W + 360; x += 120) {
      ctx.beginPath();
      ctx.roundRect(x, floorY + 22, 84, 34, 10);
      ctx.roundRect(x + 56, floorY + 78, 84, 34, 10);
      ctx.fill();
    }
    return;
  }

  // lakeside_cedar_esplanade_mountain_view
  // Scenic alpine lakefront cedar boardwalk with shimmering turquoise lake & distant granite peaks
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#0369A1");
  sky.addColorStop(0.6, "#7DD3FC");
  sky.addColorStop(1, "#E0F2FE");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Distant alpine granite peaks across the lake
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.moveTo(0, 1060);
  ctx.lineTo(230, 790);
  ctx.lineTo(490, 995);
  ctx.lineTo(790, 755);
  ctx.lineTo(W, 960);
  ctx.lineTo(W, 1060);
  ctx.closePath();
  ctx.fill();

  // Turquoise mountain lake water with gentle animated sunlight shimmer
  const lake = ctx.createLinearGradient(0, 1040, 0, floorY);
  lake.addColorStop(0, "#0284C7");
  lake.addColorStop(1, "#0D9488");
  ctx.fillStyle = lake;
  ctx.fillRect(0, 1040, W, floorY - 1040);
  ctx.fillStyle = "rgba(224, 242, 254, 0.28)";
  for (let r = 0; r < 9; r++) {
    const rx = 45 + r * 116 + Math.sin(tSec * 1.45 + r * 1.25) * 16;
    ctx.fillRect(rx, 1068 + (r % 3) * 44, 58, 4);
  }

  // Scrolling brushed-steel esplanade railing posts grounded flush on floorY
  ctx.fillStyle = "#E2E8F0";
  ctx.fillRect(0, floorY - 155, W, 14);
  for (let x = -scroll; x < W + 360; x += 180) {
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(x, floorY - 141, 14, 141);
  }

  // 1:1 scrolling warm cedar boardwalk planks
  ctx.fillStyle = "#8C5A36";
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.fillStyle = "#6B4226";
  for (let x = -scroll; x < W + 360; x += 90) {
    ctx.fillRect(x, floorY, 6, H - floorY);
  }
}
