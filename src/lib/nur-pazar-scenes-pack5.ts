/**
 * NUR PAZAR EVERYDAY SCENES — PACK 5 (+16 Secular Commercial Lifestyle Locations -> 96 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women. 100% deterministic 60fps cel-shaded Canvas 2D with
 * grounded furniture/architecture and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack5SceneId =
  | "leather_luggage_craft_studio"
  | "glass_elevator_skyline_ascent"
  | "nordic_sauna_cedar_relax_lounge"
  | "espresso_roaster_copper_hopper"
  | "riverside_willow_stone_promenade"
  | "modern_travertine_vanity_suite"
  | "classic_train_dining_car_table"
  | "covered_botanical_courtyard_atrium"
  | "autumn_olive_terrace_overlook"
  | "minimalist_shoe_bench_oak_foyer"
  | "city_ferry_open_upper_deck"
  | "bespoke_stationery_fountain_pen_shop"
  | "sunlit_loft_staircase_gallery"
  | "evening_park_lantern_pergola_walk"
  | "modern_car_detailing_glass_bay"
  | "alpine_lake_wooden_boathouse_deck";

export const NUR_CINEMA_PACK5_SCENES: readonly NurCinemaPack5SceneId[] = [
  "leather_luggage_craft_studio",
  "glass_elevator_skyline_ascent",
  "nordic_sauna_cedar_relax_lounge",
  "espresso_roaster_copper_hopper",
  "riverside_willow_stone_promenade",
  "modern_travertine_vanity_suite",
  "classic_train_dining_car_table",
  "covered_botanical_courtyard_atrium",
  "autumn_olive_terrace_overlook",
  "minimalist_shoe_bench_oak_foyer",
  "city_ferry_open_upper_deck",
  "bespoke_stationery_fountain_pen_shop",
  "sunlit_loft_staircase_gallery",
  "evening_park_lantern_pergola_walk",
  "modern_car_detailing_glass_bay",
  "alpine_lake_wooden_boathouse_deck",
] as const;

export function isNurCinemaPack5Scene(id: string): id is NurCinemaPack5SceneId {
  return (NUR_CINEMA_PACK5_SCENES as readonly string[]).includes(id);
}

export function isNurPack5StationaryScene(id: string): boolean {
  return (
    id === "leather_luggage_craft_studio" ||
    id === "glass_elevator_skyline_ascent" ||
    id === "nordic_sauna_cedar_relax_lounge" ||
    id === "espresso_roaster_copper_hopper" ||
    id === "modern_travertine_vanity_suite" ||
    id === "classic_train_dining_car_table" ||
    id === "covered_botanical_courtyard_atrium" ||
    id === "minimalist_shoe_bench_oak_foyer" ||
    id === "bespoke_stationery_fountain_pen_shop" ||
    id === "sunlit_loft_staircase_gallery" ||
    id === "modern_car_detailing_glass_bay" ||
    id === "alpine_lake_wooden_boathouse_deck"
  );
}

export function drawNurCinemaPack5Scene(
  ctx: any,
  sceneId: NurCinemaPack5SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "leather_luggage_craft_studio") {
    // Warm saddle-leather travel goods atelier with stitched weekender bags on grounded oak shelving
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2C1E16");
    wall.addColorStop(1, "#4A3326");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall industrial sunlit loft window on left
    ctx.fillStyle = "#DCEBFA";
    ctx.fillRect(85, 450, 270, 560);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 10;
    ctx.strokeRect(85, 450, 270, 560);
    ctx.beginPath();
    ctx.moveTo(220, 450);
    ctx.lineTo(220, 1010);
    ctx.moveTo(85, 730);
    ctx.lineTo(355, 730);
    ctx.stroke();

    // Grounded oak display shelving unit on right with handcrafted leather travel duffels
    ctx.fillStyle = "#6B442A";
    ctx.fillRect(450, 480, 18, floorY - 480);
    ctx.fillRect(960, 480, 18, floorY - 480);
    const bagCols = ["#8C4A27", "#5C331E", "#B46A3C"];
    for (let s = 0; s < 3; s++) {
      const sy = 670 + s * 240;
      ctx.fillStyle = "#7D5233";
      ctx.fillRect(450, sy, 528, 20);
      for (let b = 0; b < 2; b++) {
        const bx = 505 + b * 235;
        ctx.fillStyle = bagCols[(s + b) % bagCols.length];
        ctx.beginPath();
        ctx.roundRect(bx, sy - 110, 180, 110, 24);
        ctx.fill();
        ctx.strokeStyle = "#EAB308";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(bx + 90, sy - 110, 34, Math.PI, 0);
        ctx.stroke();
      }
    }

    // Soft diagonal sunbeam & dark walnut workshop floor
    ctx.fillStyle = "rgba(255, 238, 188, 0.22)";
    ctx.beginPath();
    ctx.moveTo(85, 450);
    ctx.lineTo(355, 450);
    ctx.lineTo(680, floorY);
    ctx.lineTo(240, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#362318";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "glass_elevator_skyline_ascent") {
    // Panoramic exterior glass elevator gliding smoothly upward past sunlit modern cityscape
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E4E79");
    sky.addColorStop(0.58, "#7CC2E8");
    sky.addColorStop(1, "#FDE6B8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Smooth continuous vertical ascent (asymptotic glide with zero velocity kink; window rows loop seamlessly every 64px)
    const safeT = Math.max(0, tSec);
    const towerRise = 240 * (1 - Math.exp(-safeT * 0.14));
    const winScroll = ((safeT * 72) % 64 + 64) % 64;
    const towers = [
      { x: 90, w: 185, top: 520, col: "#47698A" },
      { x: 310, w: 220, top: 440, col: "#355370" },
      { x: 565, w: 195, top: 560, col: "#527696" },
      { x: 790, w: 210, top: 480, col: "#3C5C7A" },
    ];
    for (const tw of towers) {
      const yTop = tw.top + towerRise;
      ctx.save();
      ctx.beginPath();
      ctx.rect(tw.x, yTop, tw.w, floorY - yTop);
      ctx.clip();
      ctx.fillStyle = tw.col;
      ctx.fillRect(tw.x, yTop, tw.w, floorY - yTop);
      ctx.fillStyle = "rgba(255, 246, 218, 0.38)";
      for (let wy = yTop - 64 + winScroll; wy < floorY - 24; wy += 64) {
        ctx.fillRect(tw.x + 24, wy, tw.w - 48, 22);
      }
      ctx.restore();
    }

    // Brushed steel panoramic elevator cabin mullions & safety handrail
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, 68, floorY);
    ctx.fillRect(W - 68, 0, 68, floorY);
    ctx.fillRect(0, 340, W, 34);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(68, floorY - 290, W - 136, 22);

    // Digital floor indicator pill on right frame (smooth 60fps cyclic ascending LED bars, 0% step snap!)
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.roundRect(W - 60, 520, 52, 86, 10);
    ctx.fill();
    const ledPhase = ((safeT * 2.1) % 3 + 3) % 3;
    for (let b = 0; b < 3; b++) {
      const rawDist = Math.abs(ledPhase - b);
      const cycDist = Math.min(rawDist, 3 - rawDist);
      const lit = Math.pow(Math.max(0, 1 - cycDist), 1.5);
      const by = 576 - b * 16;
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.22 + lit * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(W - 46, by, 24, 9, 4);
      ctx.fill();
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "nordic_sauna_cedar_relax_lounge") {
    // Calm post-training Nordic spa cedar relaxation lounge with warm slatted wood & recessed cove glow
    ctx.fillStyle = "#8C5835";
    ctx.fillRect(0, 0, W, floorY);

    // Vertical hemlock wood slats
    ctx.fillStyle = "#704326";
    for (let x = 0; x < W; x += 48) {
      ctx.fillRect(x, 340, 10, floorY - 340);
    }

    // Warm recessed amber LED cove light strip across upper wall
    const cove = ctx.createLinearGradient(0, 510, 0, 760);
    cove.addColorStop(0, "rgba(255, 224, 148, 0.78)");
    cove.addColorStop(1, "rgba(255, 224, 148, 0)");
    ctx.fillStyle = cove;
    ctx.fillRect(80, 510, W - 160, 250);
    ctx.fillStyle = "#5A341C";
    ctx.fillRect(60, 485, W - 120, 32);

    // Frosted botanical daylight glass window on left
    ctx.fillStyle = "#CFE5E2";
    ctx.beginPath();
    ctx.roundRect(105, 620, 290, 580, 20);
    ctx.fill();

    // Grounded cedar spa bench on right with neatly rolled white cotton towels
    ctx.fillStyle = "#A97148";
    ctx.fillRect(490, floorY - 175, 480, 32);
    ctx.fillRect(525, floorY - 143, 30, 143);
    ctx.fillRect(905, floorY - 143, 30, 143);
    ctx.fillStyle = "#F8FAFC";
    for (let t = 0; t < 3; t++) {
      ctx.beginPath();
      ctx.roundRect(560 + t * 115, floorY - 228, 96, 52, 24);
      ctx.fill();
    }

    ctx.fillStyle = "#473B33";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "espresso_roaster_copper_hopper") {
    // Specialty coffee roastery tasting room with grounded copper roaster drum, rotating paddle & rising steam
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#231915");
    bg.addColorStop(1, "#3D2B22");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, floorY);

    // Grounded cast-iron & hammered copper coffee roaster machine on right-center
    const rx = 710;
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(rx - 185, floorY - 230, 370, 230);
    ctx.fillStyle = "#C8753D";
    ctx.beginPath();
    ctx.roundRect(rx - 140, floorY - 520, 280, 295, 28);
    ctx.fill();
    // Conical top bean hopper
    ctx.fillStyle = "#E09153";
    ctx.beginPath();
    ctx.moveTo(rx - 130, floorY - 700);
    ctx.lineTo(rx + 130, floorY - 700);
    ctx.lineTo(rx + 56, floorY - 520);
    ctx.lineTo(rx - 56, floorY - 520);
    ctx.closePath();
    ctx.fill();

    // Rotating brass cooling-tray stirrer bar & warm aroma steam
    const paddleShift = Math.sin(tSec * 2.6) * 125;
    ctx.fillStyle = "#F3C969";
    ctx.fillRect(rx + paddleShift - 18, floorY - 260, 36, 32);

    ctx.strokeStyle = "rgba(255, 244, 226, 0.42)";
    ctx.lineWidth = 7;
    for (let s = -1; s <= 1; s++) {
      const sx = rx + s * 64;
      const w = Math.sin(tSec * 2.3 + s) * 20;
      ctx.beginPath();
      ctx.moveTo(sx, floorY - 715);
      ctx.quadraticCurveTo(sx + w, floorY - 815, sx - w, floorY - 920);
      ctx.stroke();
    }

    // Grounded burlap coffee bean sacks on left
    ctx.fillStyle = "#B8976C";
    ctx.beginPath();
    ctx.roundRect(110, floorY - 210, 210, 210, 38);
    ctx.fill();

    ctx.fillStyle = "#523A2B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "riverside_willow_stone_promenade") {
    // Breezy city riverwalk with grounded willow trees, swaying green fronds, iron railing & rippling river
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3A7CA5");
    sky.addColorStop(0.62, "#A8DADC");
    sky.addColorStop(1, "#F1FAEE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Emerald-blue city river channel
    ctx.fillStyle = "#2A6F8E";
    ctx.fillRect(0, floorY - 330, W, 330);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
    ctx.lineWidth = 5;
    for (let r = 0; r < 4; r++) {
      const ry = floorY - 275 + r * 64;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 60) {
        const y = ry + Math.sin((x + cameraWorldX * 0.4) * 0.015 + tSec * 2.2 + r) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Grounded willow tree trunks, lush leafy crowns & cascading wind-swayed fronds (seamless 380px spacing)
    const sway = Math.sin(tSec * 1.9) * 22;
    const willowScroll = (((cameraWorldX * 0.35) % 380) + 380) % 380;
    for (let i = -1; i < 5; i++) {
      const tx = 180 + i * 380 - willowScroll;
      ctx.fillStyle = "#4A3525";
      ctx.fillRect(tx - 18, 760, 36, floorY - 760);

      ctx.fillStyle = "#3D7A47";
      ctx.beginPath();
      ctx.arc(tx + sway * 0.25, 700, 118, 0, Math.PI * 2);
      ctx.arc(tx - 65 + sway * 0.25, 730, 84, 0, Math.PI * 2);
      ctx.arc(tx + 65 + sway * 0.25, 730, 84, 0, Math.PI * 2);
      ctx.fill();

      // Graceful curved cascading weeping-willow vine tendrils
      for (let f = -4; f <= 4; f++) {
        ctx.strokeStyle = f % 2 === 0 ? "#4D8B55" : "#62A368";
        ctx.lineWidth = f % 2 === 0 ? 7 : 5;
        const len = 340 + (Math.abs(f) % 3) * 52;
        const bend = f * 18 + sway * (1.1 + (Math.abs(f) % 2) * 0.35);
        ctx.beginPath();
        ctx.moveTo(tx + f * 24, 735);
        ctx.bezierCurveTo(
          tx + f * 30 + bend * 0.45,
          735 + len * 0.38,
          tx + f * 22 + bend * 0.9,
          735 + len * 0.72,
          tx + f * 26 + bend * 1.15,
          735 + len,
        );
        ctx.stroke();
      }
    }

    // Wrought-iron riverside balustrade & cobblestone promenade floor
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY - 145, W, 16);
    for (let p = -scroll; p < W + 120; p += 120) {
      ctx.fillRect(p, floorY - 145, 10, 145);
    }
    ctx.fillStyle = "#78716C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_travertine_vanity_suite") {
    // Crisp architectural travertine morning grooming suite with grounded walnut vanity & glowing round mirror
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E7DFD3");
    wall.addColorStop(1, "#CFC3B2");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Backlit circular architectural mirror halo
    const mx = W * 0.54;
    const my = 760;
    const halo = ctx.createRadialGradient(mx, my, 175, mx, my, 275);
    halo.addColorStop(0, "rgba(255, 238, 186, 0.92)");
    halo.addColorStop(1, "rgba(255, 238, 186, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 275, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#D4E4ED";
    ctx.beginPath();
    ctx.arc(mx, my, 188, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#B8924E";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Grounded slatted walnut vanity cabinet & white ceramic vessel basin
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(220, floorY - 310, 680, 310);
    ctx.fillStyle = "#F5F2EB";
    ctx.fillRect(205, floorY - 332, 710, 26);
    ctx.beginPath();
    ctx.roundRect(mx - 105, floorY - 395, 210, 65, [12, 12, 34, 34]);
    ctx.fill();

    ctx.fillStyle = "#B8AC9B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "classic_train_dining_car_table") {
    // Elegant wood-paneled scenic railcar booth with brass table lamp & scrolling alpine lake panorama
    ctx.fillStyle = "#4A2F20";
    ctx.fillRect(0, 0, W, floorY);

    // Wide brass-trimmed observation window with scrolling mountain lake scenery
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(95, 510, W - 190, 520, 28);
    ctx.clip();

    const outSky = ctx.createLinearGradient(0, 510, 0, 1030);
    outSky.addColorStop(0, "#2B6CB0");
    outSky.addColorStop(0.65, "#90CDF4");
    outSky.addColorStop(1, "#319795");
    ctx.fillStyle = outSky;
    ctx.fillRect(95, 510, W - 190, 520);

    const shift = (((tSec * 190) % 480) + 480) % 480;
    ctx.fillStyle = "#2C5282";
    ctx.beginPath();
    ctx.moveTo(-480, 910);
    for (let i = -2; i <= 14; i++) {
      const px = i * 120 - shift;
      const parity = ((i % 2) + 2) % 2;
      ctx.lineTo(px, 740 + parity * 110);
    }
    ctx.lineTo(W + 480, 910);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#285E61";
    ctx.fillRect(95, 900, W - 190, 130);
    ctx.restore();

    ctx.strokeStyle = "#C89D52";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(95, 510, W - 190, 520, 28);
    ctx.stroke();

    // Grounded crisp white-linen side table with high-contrast mahogany & brass pedestal base + warm lamp glow
    const lampGlow = ctx.createRadialGradient(757, floorY - 390, 10, 757, floorY - 360, 210);
    lampGlow.addColorStop(0, "rgba(255, 232, 160, 0.52)");
    lampGlow.addColorStop(1, "rgba(255, 232, 160, 0)");
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(757, floorY - 360, 210, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7D4F32";
    ctx.fillRect(740, floorY - 260, 34, 260);
    ctx.fillStyle = "#C89D52";
    ctx.fillRect(746, floorY - 260, 8, 240);
    ctx.beginPath();
    ctx.roundRect(675, floorY - 22, 164, 22, [10, 10, 0, 0]);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(610, floorY - 285, 310, 44);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(610, floorY - 245, 310, 12);
    ctx.fillStyle = "#D4AF63";
    ctx.fillRect(750, floorY - 380, 14, 95);
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(710, floorY - 375);
    ctx.lineTo(804, floorY - 375);
    ctx.lineTo(784, floorY - 440);
    ctx.lineTo(730, floorY - 440);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#2D1E17";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "covered_botanical_courtyard_atrium") {
    // Bright glass-roofed contemporary atrium with steel skylight grid, grounded planters & stone bench
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#D2E7EC");
    sky.addColorStop(1, "#F4F8F6");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Architectural steel skylight grid
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 8;
    for (let x = 135; x < W; x += 270) {
      ctx.beginPath();
      ctx.moveTo(x, 340);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    for (let y = 460; y < floorY; y += 260) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Grounded concrete planters with lush swaying indoor ficus foliage
    const sway = Math.sin(tSec * 1.5) * 10;
    for (const px of [170, 910]) {
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(px - 80, floorY - 190, 160, 190);
      ctx.fillStyle = "#5C3D28";
      ctx.fillRect(px - 12, floorY - 410, 24, 225);
      ctx.fillStyle = "#2F6F4E";
      ctx.beginPath();
      ctx.arc(px + sway, floorY - 470, 130, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "autumn_olive_terrace_overlook") {
    // Golden-hour Mediterranean hillside stone belvedere with grounded olive trees & rolling hills (0% alcohol)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3D5A80");
    sky.addColorStop(0.55, "#E09F5A");
    sky.addColorStop(1, "#F9DC9C");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Rolling warm hillside terraces
    ctx.fillStyle = "#6B7F59";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    for (let x = 0; x <= W; x += 90) {
      ctx.lineTo(x, floorY - 310 + Math.sin((x + cameraWorldX * 0.25) * 0.008) * 58);
    }
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Grounded olive trees scrolling gently behind dry-stone parapet (seamless 290px spacing)
    const sway = Math.sin(tSec * 1.7) * 14;
    const oliveScroll = (((cameraWorldX * 0.3) % 290) + 290) % 290;
    for (let i = -1; i < 6; i++) {
      const tx = 140 + i * 290 - oliveScroll;
      ctx.fillStyle = "#4A3526";
      ctx.fillRect(tx - 16, 880, 32, floorY - 880);
      ctx.fillStyle = "#5F7A61";
      ctx.beginPath();
      ctx.ellipse(tx + sway, 845, 135, 95, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Low limestone terrace wall & warm terracotta paving
    ctx.fillStyle = "#A89B8C";
    ctx.fillRect(0, floorY - 135, W, 135);
    ctx.fillStyle = "#8C5E45";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_shoe_bench_oak_foyer") {
    // Warm Japandi apartment entryway with grounded slatted oak bench, coat rack & round hallway mirror
    ctx.fillStyle = "#F3ECE1";
    ctx.fillRect(0, 0, W, floorY);

    // Oak wall coat rail on left with hanging beige trench coat
    ctx.fillStyle = "#8C6239";
    ctx.fillRect(110, 620, 280, 22);
    ctx.fillStyle = "#C8B294";
    ctx.beginPath();
    ctx.moveTo(195, 642);
    ctx.lineTo(295, 642);
    ctx.lineTo(325, 1120);
    ctx.lineTo(165, 1120);
    ctx.closePath();
    ctx.fill();

    // Round brass-framed foyer mirror on right
    ctx.fillStyle = "#DCE8F0";
    ctx.beginPath();
    ctx.arc(725, 760, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#A47843";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Grounded slatted oak shoe bench below mirror
    ctx.fillStyle = "#9C6B40";
    ctx.fillRect(490, floorY - 160, 460, 28);
    ctx.fillRect(520, floorY - 132, 26, 132);
    ctx.fillRect(896, floorY - 132, 26, 132);

    ctx.fillStyle = "#B89068";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "city_ferry_open_upper_deck") {
    // Sunlit harbor commuter ferry open upper deck with white marine railing & foaming turquoise wake
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D6FA3");
    sky.addColorStop(0.6, "#88D4EE");
    sky.addColorStop(1, "#E8F8FC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant harbor headland
    ctx.fillStyle = "#486D84";
    ctx.beginPath();
    ctx.moveTo(0, floorY - 380);
    ctx.quadraticCurveTo(380, floorY - 490, 760, floorY - 395);
    ctx.lineTo(W, floorY - 420);
    ctx.lineTo(W, floorY - 350);
    ctx.lineTo(0, floorY - 350);
    ctx.closePath();
    ctx.fill();

    // Turquoise harbor water & animated white ferry wake streaks (cleanly offscreen wrap span + sine edge fade)
    ctx.fillStyle = "#0E7C96";
    ctx.fillRect(0, floorY - 360, W, 360);
    const wakeSpan = W + 300;
    for (let w = 0; w < 8; w++) {
      const u = ((((w * 180 - tSec * 260) % wakeSpan) + wakeSpan) % wakeSpan) / wakeSpan;
      const wx = u * wakeSpan - 150;
      const wy = floorY - 310 + (w % 4) * 58;
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.68 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(wx, wy, 130, 12, 6);
      ctx.fill();
    }

    // Crisp white marine steel deck railing & teak ferry deck
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, floorY - 190, W, 18);
    ctx.fillRect(0, floorY - 105, W, 12);
    for (let p = 60; p < W; p += 180) {
      ctx.fillRect(p, floorY - 190, 14, 190);
    }
    ctx.fillStyle = "#8E633E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "bespoke_stationery_fountain_pen_shop") {
    // Refined European stationery & paper atelier with grounded walnut flat-files & warm pendant glow
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#242F2B");
    wall.addColorStop(1, "#374741");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Cream notebook display shelves on upper wall
    const coverCols = ["#E5D8C5", "#C97D55", "#3B5978", "#D9A441"];
    for (let r = 0; r < 2; r++) {
      const sy = 640 + r * 220;
      ctx.fillStyle = "#8C5E3C";
      ctx.fillRect(110, sy, W - 220, 20);
      for (let n = 0; n < 5; n++) {
        ctx.fillStyle = coverCols[(r + n) % coverCols.length];
        ctx.fillRect(160 + n * 155, sy - 125, 96, 125);
      }
    }

    // Grounded walnut apothecary/paper drawer counter
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(100, floorY - 320, W - 200, 320);
    ctx.strokeStyle = "#3B2416";
    ctx.lineWidth = 5;
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 3; row++) {
        const dx = 135 + col * 270;
        const dy = floorY - 290 + row * 92;
        ctx.strokeRect(dx, dy, 240, 76);
        ctx.fillStyle = "#E5B95C";
        ctx.fillRect(dx + 102, dy + 32, 36, 10);
      }
    }

    ctx.fillStyle = "#7A5438";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_loft_staircase_gallery") {
    // Double-height bright architectural loft with grounded oak-and-steel staircase & diagonal sun stripes
    ctx.fillStyle = "#F6F3EC";
    ctx.fillRect(0, 0, W, floorY);

    // Minimalist abstract geometric framed canvases on gallery wall
    for (let c = 0; c < 2; c++) {
      const cx = 135 + c * 280;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(cx, 580, 210, 280);
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 8;
      ctx.strokeRect(cx, 580, 210, 280);
      ctx.fillStyle = c === 0 ? "#D97742" : "#2B5B6C";
      ctx.beginPath();
      ctx.arc(cx + 105, 720, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grounded black-steel stringer, handrail, balusters & solid oak staircase treads ascending on right
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(460, floorY);
    ctx.lineTo(W, 680);
    ctx.stroke();

    // Matte-black steel top handrail + vertical balusters anchored to stair treads
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(460, floorY - 190);
    ctx.lineTo(W, 490);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let s = 0; s < 9; s++) {
      const sx = 470 + s * 66;
      const sy = floorY - 36 - s * 82;
      ctx.beginPath();
      ctx.moveTo(sx + 20, sy);
      ctx.lineTo(sx + 20, sy - 165);
      ctx.stroke();
    }

    for (let s = 0; s < 9; s++) {
      const sx = 470 + s * 66;
      const sy = floorY - 36 - s * 82;
      ctx.fillStyle = "#A9784E";
      ctx.fillRect(sx, sy, 98, 22);
    }

    // Animated sunlit window shadow bands shifting gently across wall
    const shift = Math.sin(tSec * 0.85) * 32;
    ctx.fillStyle = "rgba(255, 226, 152, 0.24)";
    ctx.beginPath();
    ctx.moveTo(160 + shift, 420);
    ctx.lineTo(440 + shift, 420);
    ctx.lineTo(740 + shift, floorY);
    ctx.lineTo(420 + shift, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#C9AF8E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "evening_park_lantern_pergola_walk") {
    // Twilight urban park timber pergola walkway with grounded posts & warm glowing post lanterns
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#141E36");
    sky.addColorStop(0.6, "#2E4668");
    sky.addColorStop(1, "#7E6472");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Park hedge & cypress silhouettes
    ctx.fillStyle = "#1A332A";
    ctx.fillRect(0, floorY - 240, W, 240);

    // Scrolling grounded timber pergola posts & overhead rafters + warm glowing bulbs
    ctx.fillStyle = "#4A2E1F";
    ctx.fillRect(0, 480, W, 34);
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#4A2E1F";
      ctx.fillRect(x + 60, 514, 34, floorY - 514);

      const lx = x + 230;
      const glow = ctx.createRadialGradient(lx, 560, 6, lx, 560, 120);
      glow.addColorStop(0, "rgba(255, 232, 152, 0.92)");
      glow.addColorStop(1, "rgba(255, 232, 152, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, 560, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_car_detailing_glass_bay") {
    // Contemporary clean car studio with hexagonal overhead LED grid & glossy dark epoxy floor
    ctx.fillStyle = "#161B24";
    ctx.fillRect(0, 0, W, floorY);

    // Bright hexagonal-style geometric LED ceiling light bars
    ctx.strokeStyle = "#E2F2FF";
    ctx.lineWidth = 14;
    for (let i = 0; i < 3; i++) {
      const cx = 230 + i * 310;
      ctx.strokeRect(cx - 105, 470, 210, 120);
    }

    // Glossy epoxy studio floor with crisp white LED reflection strips (drawn before grounded car shadow!)
    ctx.fillStyle = "#1F2733";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(226, 242, 255, 0.22)";
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(150 + i * 310, floorY + 42, 160, 20);
    }
    // Grounded under-car contact shadow directly on epoxy floor
    ctx.fillStyle = "rgba(4, 7, 12, 0.65)";
    ctx.beginPath();
    ctx.ellipse(715, floorY + 4, 305, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sleek parked dark grand-tourer coupe silhouette with glass cabin & LED taillight bar
    ctx.fillStyle = "#283548";
    ctx.beginPath();
    ctx.moveTo(430, floorY - 74);
    ctx.lineTo(445, floorY - 182);
    ctx.lineTo(565, floorY - 202);
    ctx.quadraticCurveTo(685, floorY - 307, 835, floorY - 297);
    ctx.lineTo(955, floorY - 207);
    ctx.lineTo(995, floorY - 177);
    ctx.lineTo(995, floorY - 74);
    ctx.closePath();
    ctx.fill();

    // Tinted coupe side glass window + crisp specular roof highlight
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(588, floorY - 198);
    ctx.quadraticCurveTo(690, floorY - 280, 822, floorY - 274);
    ctx.lineTo(918, floorY - 198);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#EF4444";
    ctx.fillRect(972, floorY - 170, 23, 18);

    // Tires seated flush on floorY (center = floorY - 64, radius = 64 -> bottom exactly at floorY)
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(555, floorY - 64, 64, 0, Math.PI * 2);
    ctx.arc(875, floorY - 64, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(555, floorY - 64, 35, 0, Math.PI * 2);
    ctx.arc(875, floorY - 64, 35, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // alpine_lake_wooden_boathouse_deck
  // Turquoise alpine lake timber deck with snow-dusted peaks, gabled boathouse eaves & bobbing wooden skiff
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#245582");
  sky.addColorStop(0.58, "#8CCAE6");
  sky.addColorStop(1, "#E6F6FA");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Alpine peaks across lake + crisp white snow caps
  ctx.fillStyle = "#3E5C76";
  ctx.beginPath();
  ctx.moveTo(0, floorY - 360);
  ctx.lineTo(280, 680);
  ctx.lineTo(540, 910);
  ctx.lineTo(820, 640);
  ctx.lineTo(W, 870);
  ctx.lineTo(W, floorY - 340);
  ctx.lineTo(0, floorY - 340);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#F1F5F9";
  ctx.beginPath();
  ctx.moveTo(280, 680);
  ctx.lineTo(356, 748);
  ctx.lineTo(212, 748);
  ctx.closePath();
  ctx.moveTo(820, 640);
  ctx.lineTo(908, 720);
  ctx.lineTo(742, 720);
  ctx.closePath();
  ctx.fill();

  // Turquoise mountain lake water + shimmering ripples + gently bobbing moored wooden skiff
  ctx.fillStyle = "#17899E";
  ctx.fillRect(0, floorY - 350, W, 350);

  const bob = Math.sin(tSec * 2.1) * 12;
  ctx.strokeStyle = "rgba(224, 247, 250, 0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(835, floorY - 82 + bob * 0.4, 165, 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#7C4A27";
  ctx.beginPath();
  ctx.moveTo(670, floorY - 132 + bob);
  ctx.lineTo(995, floorY - 195 + bob);
  ctx.lineTo(955, floorY - 92 + bob);
  ctx.lineTo(705, floorY - 92 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#D9A464";
  ctx.fillRect(715, floorY - 138 + bob, 190, 12);

  // Grounded timber boathouse column, pitched roof eave & warm dock lantern on left
  ctx.fillStyle = "#5A3821";
  ctx.fillRect(76, 510, 52, floorY - 510);
  ctx.beginPath();
  ctx.moveTo(0, 410);
  ctx.lineTo(410, 530);
  ctx.lineTo(392, 572);
  ctx.lineTo(0, 462);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#FFE08A";
  ctx.beginPath();
  ctx.arc(285, 575, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#9C6F47";
  ctx.fillRect(0, floorY, W, H - floorY);
}
