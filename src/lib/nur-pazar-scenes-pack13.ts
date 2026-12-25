/**
 * NUR PAZAR EVERYDAY SCENES — PACK 5 (+16 Secular Commercial Lifestyle Locations -> 96 Total)
 *
 * Strictly 0% religious imagery/text/mosques, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women. 100% deterministic 60fps cel-shaded Canvas 2D.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack13SceneId =
  | "mountain_cable_car_gondola"
  | "modern_barista_pour_over_bar"
  | "botanical_park_pergola_walk"
  | "travertine_foyer_entry_console"
  | "intercity_highspeed_train_window"
  | "architectural_concrete_courtyard"
  | "cozy_attic_skylight_study"
  | "urban_bicycle_lane_boulevard"
  | "luxury_car_interior_dashboard"
  | "weekend_farmers_flower_stall"
  | "modern_fitness_pilates_studio"
  | "sunset_marina_lighthouse_pier"
  | "boutique_leather_craft_workshop"
  | "glass_atrium_escalator_mall"
  | "rainy_evening_taxi_pickup_curb"
  | "sunlit_balcony_herb_planters";

export const NUR_CINEMA_PACK13_SCENES: readonly NurCinemaPack13SceneId[] = [
  "mountain_cable_car_gondola",
  "modern_barista_pour_over_bar",
  "botanical_park_pergola_walk",
  "travertine_foyer_entry_console",
  "intercity_highspeed_train_window",
  "architectural_concrete_courtyard",
  "cozy_attic_skylight_study",
  "urban_bicycle_lane_boulevard",
  "luxury_car_interior_dashboard",
  "weekend_farmers_flower_stall",
  "modern_fitness_pilates_studio",
  "sunset_marina_lighthouse_pier",
  "boutique_leather_craft_workshop",
  "glass_atrium_escalator_mall",
  "rainy_evening_taxi_pickup_curb",
  "sunlit_balcony_herb_planters",
] as const;

export function isNurCinemaPack13Scene(id: string): id is NurCinemaPack13SceneId {
  return (NUR_CINEMA_PACK13_SCENES as readonly string[]).includes(id);
}

export function isNurPack13StationaryScene(id: string): boolean {
  return (
    id === "mountain_cable_car_gondola" ||
    id === "modern_barista_pour_over_bar" ||
    id === "travertine_foyer_entry_console" ||
    id === "intercity_highspeed_train_window" ||
    id === "cozy_attic_skylight_study" ||
    id === "luxury_car_interior_dashboard" ||
    id === "modern_fitness_pilates_studio" ||
    id === "boutique_leather_craft_workshop" ||
    id === "rainy_evening_taxi_pickup_curb" ||
    id === "sunlit_balcony_herb_planters"
  );
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function drawNurCinemaPack13Scene(
  ctx: any,
  sceneId: NurCinemaPack13SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "mountain_cable_car_gondola") {
    // Panoramic alpine cable-car gondola interior gliding smoothly past snow-dusted pine peaks
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D4E7A");
    sky.addColorStop(0.58, "#7CC0E8");
    sky.addColorStop(1, "#EEF8FF");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Slowly gliding distant alpine mountain ridges outside panoramic glass (seamless period-440 wrap)
    const drift = (((tSec * 42) % 440) + 440) % 440;
    ctx.fillStyle = "#5B84A8";
    ctx.beginPath();
    ctx.moveTo(-440 - drift, floorY);
    for (let x = -440; x <= W + 660; x += 220) {
      const px = x - drift;
      ctx.lineTo(px, 880);
      ctx.lineTo(px + 110, 720);
    }
    ctx.lineTo(W + 660, floorY);
    ctx.closePath();
    ctx.fill();

    // Gondola dark anodized aluminum window mullions, angled roof frame & bench rail
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, W, 380);
    ctx.fillRect(0, 380, 68, floorY - 380);
    ctx.fillRect(W - 68, 380, 68, floorY - 380);
    ctx.fillRect(522, 380, 36, floorY - 380);

    // Cabin bench & ribbed rubber anti-slip floor
    ctx.fillStyle = "#334155";
    ctx.fillRect(68, floorY - 190, W - 136, 190);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(92, floorY - 195, 380, 26);
    ctx.fillRect(W - 472, floorY - 195, 380, 26);
    ctx.fillStyle = "#242F3D";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_barista_pour_over_bar") {
    // Specialty pour-over coffee bar with walnut counter, copper gooseneck kettles & rising steam
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#231B17");
    wall.addColorStop(1, "#3A2C24");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Warm amber pendant lamps
    for (const lx of [240, 540, 840]) {
      ctx.strokeStyle = "#8C6239";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, 540);
      ctx.stroke();

      const glow = ctx.createRadialGradient(lx, 585, 10, lx, 585, 170);
      glow.addColorStop(0, "rgba(255, 214, 134, 0.75)");
      glow.addColorStop(1, "rgba(255, 214, 134, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, 585, 170, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#C87D3E";
      ctx.beginPath();
      ctx.arc(lx, 565, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Floating oak shelf with minimalist coffee canisters
    ctx.fillStyle = "#7C5234";
    ctx.fillRect(140, 740, W - 280, 24);
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = c % 2 === 0 ? "#E8DFD1" : "#262322";
      ctx.beginPath();
      ctx.roundRect(185 + c * 124, 652, 64, 88, 10);
      ctx.fill();
    }

    // Walnut barista counter & glass pour-over carafes with gently rising steam wisps
    ctx.fillStyle = "#5C3A24";
    ctx.fillRect(80, floorY - 310, W - 160, 310);
    ctx.fillStyle = "#D8C3A5";
    ctx.fillRect(70, floorY - 328, W - 140, 24);

    for (const cx of [250, 810]) {
      ctx.fillStyle = "rgba(220, 242, 255, 0.55)";
      ctx.beginPath();
      ctx.moveTo(cx - 24, floorY - 328);
      ctx.lineTo(cx - 14, floorY - 395);
      ctx.lineTo(cx + 14, floorY - 395);
      ctx.lineTo(cx + 24, floorY - 328);
      ctx.closePath();
      ctx.fill();

      // Rising animated steam ribbon
      const sw = Math.sin(tSec * 2.4 + cx) * 14;
      ctx.strokeStyle = "rgba(255, 248, 238, 0.42)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, floorY - 405);
      ctx.quadraticCurveTo(cx + sw, floorY - 455, cx - sw * 0.6, floorY - 505);
      ctx.stroke();
    }

    ctx.fillStyle = "#2E2520";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "botanical_park_pergola_walk") {
    // Sunlit wooden park pergola draped in swaying lavender/wisteria clusters & dappled walkway shadows
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#4B86B4");
    sky.addColorStop(0.65, "#A7D3EB");
    sky.addColorStop(1, "#EEF7E8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Park greenery hedge band behind pergola
    ctx.fillStyle = "#4C7C59";
    ctx.fillRect(0, floorY - 210, W, 210);

    // Overhead cedar pergola beam & scrolling grounded timber posts
    ctx.fillStyle = "#7C4D2F";
    ctx.fillRect(0, 440, W, 44);
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#693F25";
      ctx.fillRect(x + 40, 484, 34, floorY - 484);

      // Hanging blossom clusters swaying gently from pergola rafters
      for (let b = 0; b < 4; b++) {
        const bx = x + 65 + b * 78;
        const sway = Math.sin(tSec * 1.6 + b + (x + cameraWorldX) * 0.01) * 12;
        ctx.fillStyle = b % 2 === 0 ? "#9B86BD" : "#B8A6D9";
        ctx.beginPath();
        ctx.ellipse(bx + sway, 535, 24, 58 + (b % 2) * 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Warm limestone garden walkway with scrolling pergola shadow bars
    ctx.fillStyle = "#D6CEC2";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(54, 68, 58, 0.16)";
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x + 76, floorY);
      ctx.lineTo(x + 140, H);
      ctx.lineTo(x + 64, H);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (sceneId === "travertine_foyer_entry_console") {
    // Sleek contemporary apartment foyer with travertine console, framed geometric art & oak parquet
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F5EFE6");
    wall.addColorStop(1, "#E3D7C6");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Warm indirect LED cove wash along ceiling edge
    const led = ctx.createLinearGradient(0, 340, 0, 520);
    led.addColorStop(0, "rgba(255, 214, 145, 0.55)");
    led.addColorStop(1, "rgba(255, 214, 145, 0)");
    ctx.fillStyle = led;
    ctx.fillRect(0, 340, W, 180);

    // Framed minimalist geometric artwork on right-center wall
    ctx.fillStyle = "#FAF6F0";
    ctx.strokeStyle = "#5C4738";
    ctx.lineWidth = 10;
    ctx.fillRect(580, 520, 300, 380);
    ctx.strokeRect(580, 520, 300, 380);
    ctx.fillStyle = "#C97D55";
    ctx.beginPath();
    ctx.arc(730, 690, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2E4052";
    ctx.fillRect(665, 730, 130, 95);

    // Travertine marble console table grounded on floorY
    ctx.fillStyle = "#D4C5B1";
    ctx.fillRect(540, floorY - 290, 380, 36);
    ctx.fillRect(580, floorY - 254, 46, 254);
    ctx.fillRect(834, floorY - 254, 46, 254);

    // Warm honey-oak herringbone parquet floor (ideal showcase for non-slip velvet rug!)
    ctx.fillStyle = "#A9784D";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(92, 58, 32, 0.25)";
    ctx.lineWidth = 4;
    for (let y = floorY + 38; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    return;
  }

  if (sceneId === "intercity_highspeed_train_window") {
    // Modern intercity express train cabin with wide panoramic window & scrolling countryside outside
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(0, 0, W, floorY);

    // Panoramic rounded carriage window (x=110..970, y=470..1060)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(110, 470, 860, 590, 44);
    ctx.clip();

    const outSky = ctx.createLinearGradient(0, 470, 0, 1060);
    outSky.addColorStop(0, "#4F8FC9");
    outSky.addColorStop(0.68, "#B4DCF5");
    outSky.addColorStop(1, "#74A868");
    ctx.fillStyle = outSky;
    ctx.fillRect(110, 470, 860, 590);

    // Fast-scrolling green hills & catenary poles outside window (seamless periodic tiling, 0% left-edge fold)
    const fast = (((tSec * 290) % 430) + 430) % 430;
    ctx.fillStyle = "#5B8E55";
    ctx.beginPath();
    ctx.moveTo(-430 - fast, 1060);
    ctx.lineTo(-430 - fast, 945);
    for (let x = -430; x <= 1505; x += 215) {
      ctx.quadraticCurveTo(x - fast + 107.5, 850, x - fast + 215, 945);
    }
    ctx.lineTo(1720 - fast, 1060);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#475569";
    for (let p = -430; p <= 1720; p += 430) {
      ctx.fillRect(p - fast, 540, 14, 520);
    }
    ctx.restore();

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(110, 470, 860, 590, 44);
    ctx.stroke();

    // Train cabin side table & deep navy ergonomic seat backs grounded to carriage carpet
    ctx.fillStyle = "#1E3A5F";
    ctx.beginPath();
    ctx.roundRect(95, floorY - 340, 195, 340, [28, 28, 0, 0]);
    ctx.roundRect(W - 290, floorY - 340, 195, 340, [28, 28, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "architectural_concrete_courtyard") {
    // Contemporary business/museum plaza with board-formed concrete colonnade & reflecting water strip
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2B5876");
    sky.addColorStop(1, "#D8E7F0");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Architectural concrete lintel & scrolling rectangular pillars
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, 460, W, 88);
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#7D8B9E";
      ctx.fillRect(x + 40, 548, 86, floorY - 628);
      // Crisp diagonal sunlight cast on plaza wall
      ctx.fillStyle = "rgba(255, 248, 230, 0.25)";
      ctx.beginPath();
      ctx.moveTo(x + 126, 548);
      ctx.lineTo(x + 290, 548);
      ctx.lineTo(x + 360, floorY - 80);
      ctx.lineTo(x + 126, floorY - 80);
      ctx.closePath();
      ctx.fill();
    }

    // Shallow turquoise architectural water channel behind walkway (85px shimmer streaks padded off-screen + C∞ sin^2 fade)
    ctx.fillStyle = "#2E8B9E";
    ctx.fillRect(0, floorY - 80, W, 80);
    ctx.lineWidth = 3;
    const rippleSpan = W + 220;
    for (let r = 0; r < 5; r++) {
      const u = ((((r * 260 + tSec * 55) % rippleSpan) + rippleSpan) % rippleSpan) / rippleSpan;
      const rx = u * rippleSpan - 110;
      const sFade = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(225, 250, 255, ${(0.55 * sFade * sFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, floorY - 40);
      ctx.lineTo(rx + 85, floorY - 40);
      ctx.stroke();
    }

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "cozy_attic_skylight_study") {
    // Warm mansard home room with angled roof skylight pouring daylight onto oak flooring
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#E8DCCB");
    wall.addColorStop(1, "#D2C0A8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Angled pine roof rafters & glowing blue-sky skylight pane on upper slope
    ctx.fillStyle = "#8C5D3B";
    ctx.beginPath();
    ctx.moveTo(0, 760);
    ctx.lineTo(W, 380);
    ctx.lineTo(W, 430);
    ctx.lineTo(0, 810);
    ctx.closePath();
    ctx.fill();

    // Skylight window frame & sunlit beam hitting the floor
    ctx.fillStyle = "#89C4E8";
    ctx.beginPath();
    ctx.moveTo(310, 650);
    ctx.lineTo(740, 495);
    ctx.lineTo(740, 680);
    ctx.lineTo(310, 825);
    ctx.closePath();
    ctx.fill();

    const sunBeam = ctx.createLinearGradient(520, 620, 620, floorY + 180);
    sunBeam.addColorStop(0, "rgba(255, 240, 186, 0.45)");
    sunBeam.addColorStop(1, "rgba(255, 240, 186, 0)");
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(310, 825);
    ctx.lineTo(740, 680);
    ctx.lineTo(940, floorY + 160);
    ctx.lineTo(220, floorY + 160);
    ctx.closePath();
    ctx.fill();

    // Low wooden bookshelf grounded on left
    ctx.fillStyle = "#7A4E2F";
    ctx.fillRect(85, floorY - 270, 290, 270);
    const bookCols = ["#2B5B84", "#C86D51", "#4A7C59", "#D4A359"];
    for (let b = 0; b < 8; b++) {
      ctx.fillStyle = bookCols[b % 4];
      ctx.fillRect(112 + b * 29, floorY - 235, 22, 92);
    }

    ctx.fillStyle = "#9A6B45";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "urban_bicycle_lane_boulevard") {
    // Clean European tree-lined boulevard promenade with grounded linden trees & sleek bike racks
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3A7CA5");
    sky.addColorStop(1, "#D9EEF7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Light cream European apartment facades in background
    ctx.fillStyle = "#EFE7DA";
    ctx.fillRect(0, 560, W, floorY - 560);

    // Scrolling grounded linden trees + brushed-steel loop bike racks
    for (let x = -scroll; x < W + 360; x += 360) {
      const tx = x + 130;
      const sway = Math.sin(tSec * 1.4 + (x + cameraWorldX) * 0.01) * 10;
      ctx.fillStyle = "#4A3525";
      ctx.fillRect(tx - 18, 820, 36, floorY - 820);
      ctx.fillStyle = "#3E845B";
      ctx.beginPath();
      ctx.arc(tx + sway, 760, 138, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#56A373";
      ctx.beginPath();
      ctx.arc(tx + 45 + sway, 795, 98, 0, Math.PI * 2);
      ctx.fill();

      // Brushed steel U-arch bike stand grounded on curb
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(x + 285, floorY - 75, 42, Math.PI, 0);
      ctx.lineTo(x + 327, floorY);
      ctx.moveTo(x + 243, floorY - 75);
      ctx.lineTo(x + 243, floorY);
      ctx.stroke();
    }

    // Terracotta-green cycle strip & clean stone pedestrian pavement
    ctx.fillStyle = "#2F7D63";
    ctx.fillRect(0, floorY - 46, W, 46);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "luxury_car_interior_dashboard") {
    // Sleek modern car cabin windshield, steering wheel & console view overlooking a sunny coastal highway
    const sky = ctx.createLinearGradient(0, 0, 0, 980);
    sky.addColorStop(0, "#246494");
    sky.addColorStop(0.68, "#88C9EB");
    sky.addColorStop(1, "#F5D29D");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 980);

    // Coastal sea horizon, distant headland & road lane markings seen through windshield
    ctx.fillStyle = "#1D7896";
    ctx.fillRect(0, 820, W, 110);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 910, W, 95);
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = 6;
    const dashShift = (((tSec * 220) % 140) + 140) % 140;
    for (let x = -140; x < W + 140; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x - dashShift, 955);
      ctx.lineTo(x - dashShift + 74, 955);
      ctx.stroke();
    }

    // Car A-pillars, rearview mirror & roofline
    ctx.fillStyle = "#18202C";
    ctx.fillRect(0, 0, W, 380);
    ctx.beginPath();
    ctx.roundRect(450, 405, 180, 48, 16);
    ctx.fill();
    ctx.fillRect(532, 380, 16, 30);

    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(95, 380);
    ctx.lineTo(40, 1020);
    ctx.lineTo(0, 1020);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 380);
    ctx.lineTo(W - 95, 380);
    ctx.lineTo(W - 40, 1020);
    ctx.lineTo(W, 1020);
    ctx.closePath();
    ctx.fill();

    // Sculpted charcoal dashboard, walnut trim, steering wheel arc on left & digital navigation screen
    ctx.fillStyle = "#242E3D";
    ctx.fillRect(0, 985, W, floorY - 985);
    ctx.fillStyle = "#8C5835";
    ctx.fillRect(60, 1045, W - 120, 22);

    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(250, 1035, 130, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.roundRect(455, 925, 270, 130, 18);
    ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.roundRect(470, 940, 240, 100, 12);
    ctx.fill();

    ctx.fillStyle = "#151B24";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "weekend_farmers_flower_stall") {
    // Open-air weekend botanical market promenade with grounded timber stall posts, awning & wicker crates
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#437FA8");
    sky.addColorStop(1, "#F4F8EC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Timber stall support posts connecting striped awning down to counter
    ctx.fillStyle = "#6E472B";
    for (let x = -scroll + 30; x < W + 360; x += 360) {
      ctx.fillRect(x, 565, 26, floorY - 825);
    }

    // Scrolling striped sage-and-cream linen market awning with scalloped valance (2-stripe period = 240px)
    const awningScroll = ((cameraWorldX % 240) + 240) % 240;
    for (let idx = 0, x = -awningScroll; x < W + 240; idx++, x += 120) {
      ctx.fillStyle = idx % 2 === 0 ? "#4D7C68" : "#FAF5EA";
      ctx.fillRect(x, 470, 120, 105);
      ctx.beginPath();
      ctx.arc(x + 60, 575, 60, 0, Math.PI);
      ctx.fill();
    }

    // Wooden market stall tables with woven wicker crates & fresh eucalyptus/citrus botanical bundles
    ctx.fillStyle = "#A47249";
    ctx.fillRect(0, floorY - 260, W, 260);
    ctx.fillStyle = "#7C5232";
    ctx.fillRect(0, floorY - 268, W, 18);

    for (let x = -scroll + 45; x < W + 360; x += 180) {
      const sway = Math.sin(tSec * 1.8 + (x + cameraWorldX) * 0.012) * 6;
      ctx.fillStyle = "#5B8E6D";
      ctx.beginPath();
      ctx.arc(x + 65 + sway, floorY - 325, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E8A838";
      ctx.beginPath();
      ctx.arc(x + 46 + sway, floorY - 322, 14, 0, Math.PI * 2);
      ctx.arc(x + 84 + sway, floorY - 336, 13, 0, Math.PI * 2);
      ctx.fill();
      // Woven basket box resting on wooden counter
      ctx.fillStyle = "#C6935B";
      ctx.fillRect(x + 18, floorY - 302, 94, 42);
    }

    ctx.fillStyle = "#D4CFC7";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_fitness_pilates_studio") {
    // Bright oak-and-mirror wellness studio with sunlit clerestory windows & stacked exercise mats
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#FAF6F0");
    wall.addColorStop(1, "#EAE0D2");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Wide studio mirror wall with subtle animated daylight sheen
    const sheen = Math.sin(tSec * 0.9) * 35;
    ctx.fillStyle = "#DCEAF4";
    ctx.strokeStyle = "#B89068";
    ctx.lineWidth = 10;
    ctx.fillRect(110, 520, 620, 580);
    ctx.strokeRect(110, 520, 620, 580);

    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    ctx.beginPath();
    ctx.moveTo(220 + sheen, 520);
    ctx.lineTo(310 + sheen, 520);
    ctx.lineTo(190 + sheen, 1100);
    ctx.lineTo(120 + sheen, 1100);
    ctx.closePath();
    ctx.fill();

    // Birch cubby shelf on right holding neatly rolled sage & slate mats
    ctx.fillStyle = "#B88C62";
    ctx.fillRect(780, 680, 210, floorY - 680);
    const matCols = ["#528473", "#475569", "#D49B6A", "#528473"];
    for (let m = 0; m < 4; m++) {
      ctx.fillStyle = matCols[m];
      ctx.beginPath();
      ctx.arc(845 + (m % 2) * 80, 770 + Math.floor(m / 2) * 120, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#C49A70";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunset_marina_lighthouse_pier") {
    // Breezy golden-hour stone coastal pier with rippling sunset sea & minimalist white harbour beacon
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1F3B5C");
    sky.addColorStop(0.54, "#8E5E73");
    sky.addColorStop(0.84, "#F2A862");
    sky.addColorStop(1, "#FCE0A2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Calm sunset sea band & shimmering golden water reflections
    const seaY = 980;
    ctx.fillStyle = "#1E4B6E";
    ctx.fillRect(0, seaY, W, floorY - seaY);
    for (let r = 0; r < 10; r++) {
      const ry = seaY + 25 + r * 36;
      const rx = W * 0.65 + Math.sin(tSec * 2 + r) * 24;
      ctx.strokeStyle = "rgba(255, 222, 146, 0.55)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(rx - 90, ry);
      ctx.lineTo(rx + 90, ry);
      ctx.stroke();
    }

    // Distant clean white harbour beacon on horizon breakwater
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(780, seaY - 150, 36, 150);
    ctx.fillStyle = "#E06D53";
    ctx.fillRect(780, seaY - 105, 36, 36);
    const beaconGlow = ctx.createRadialGradient(798, seaY - 160, 4, 798, seaY - 160, 85);
    beaconGlow.addColorStop(0, "rgba(255, 240, 168, 0.9)");
    beaconGlow.addColorStop(1, "rgba(255, 240, 168, 0)");
    ctx.fillStyle = beaconGlow;
    ctx.beginPath();
    ctx.arc(798, seaY - 160, 85, 0, Math.PI * 2);
    ctx.fill();

    // Stone pier parapet & scrolling cast-iron mooring bollards
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY - 95, W, 95);
    for (let x = -scroll + 80; x < W + 360; x += 360) {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(x, floorY - 145, 48, 50);
      ctx.fillRect(x - 10, floorY - 155, 68, 16);
    }

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "boutique_leather_craft_workshop") {
    // Artisan accessories & gift atelier with walnut workbench, rolled leather & warm brass task lamp
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#26201D");
    wall.addColorStop(1, "#3D322B");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Wall rack holding colorful rolled leather/fabric cylinders
    ctx.fillStyle = "#5C402C";
    ctx.fillRect(140, 560, W - 280, 230);
    const hideCols = ["#8C4A2F", "#C48A52", "#2C3E4C", "#6E3B2B", "#B87344"];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = hideCols[i];
      ctx.beginPath();
      ctx.roundRect(180 + i * 145, 595, 115, 42, 21);
      ctx.roundRect(180 + i * 145, 685, 115, 42, 21);
      ctx.fill();
    }

    // Articulated brass studio lamp casting warm cone onto walnut workbench
    const cone = ctx.createLinearGradient(540, 840, 540, floorY - 260);
    cone.addColorStop(0, "rgba(255, 224, 146, 0.58)");
    cone.addColorStop(1, "rgba(255, 224, 146, 0.05)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(510, 840);
    ctx.lineTo(570, 840);
    ctx.lineTo(790, floorY - 270);
    ctx.lineTo(290, floorY - 270);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#D4A24E";
    ctx.beginPath();
    ctx.arc(540, 840, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Heavy walnut workbench grounded to floorY
    ctx.fillStyle = "#6E472D";
    ctx.fillRect(90, floorY - 270, W - 180, 44);
    ctx.fillRect(130, floorY - 226, 42, 226);
    ctx.fillRect(W - 172, floorY - 226, 42, 226);

    ctx.fillStyle = "#2E2622";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "glass_atrium_escalator_mall") {
    // Airy modern glass-roof shopping/business center atrium with indoor ficus planters
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#6BA8D1");
    sky.addColorStop(0.55, "#EAF4FA");
    sky.addColorStop(1, "#F8FAFC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Diagonal steel skylight grid trusses scrolling gently
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 8;
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, 340);
      ctx.lineTo(x + 180, 620);
      ctx.moveTo(x + 180, 340);
      ctx.lineTo(x, 620);
      ctx.stroke();
    }

    // Second-level glass mezzanine balcony & scrolling indoor planters grounded to floorY
    ctx.fillStyle = "rgba(148, 197, 232, 0.34)";
    ctx.fillRect(0, 880, W, 110);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, 990, W, 34);

    for (let x = -scroll + 110; x < W + 360; x += 360) {
      ctx.fillStyle = "#475569";
      ctx.fillRect(x, floorY - 130, 120, 130);
      ctx.fillStyle = "#3E8E63";
      ctx.beginPath();
      ctx.arc(x + 60, floorY - 175, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rainy_evening_taxi_pickup_curb") {
    // Cozy illuminated hotel/office entrance canopy on a rainy city evening with golden wet asphalt reflections
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(0.65, "#1E293B");
    sky.addColorStop(1, "#334155");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Falling evening raindrops outside canopy (smooth vertical sine fade = 0% top/floor pop)
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 34; i++) {
      const rx = seeded01(71, i * 2) * W;
      const yPhase = ((seeded01(71, i * 2 + 1) + (tSec * 560) / (floorY + 60)) % 1 + 1) % 1;
      const ry = yPhase * (floorY + 60) - 46;
      const fade = Math.sin(yPhase * Math.PI);
      ctx.strokeStyle = `rgba(186, 220, 250, ${(0.36 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 46);
      ctx.stroke();
    }

    // Architectural brass-trimmed entrance canopy with glowing warm recessed bulbs
    ctx.fillStyle = "#1E2430";
    ctx.fillRect(80, 520, W - 160, 86);
    ctx.fillStyle = "#D4A359";
    ctx.fillRect(80, 594, W - 160, 14);
    for (let b = 0; b < 5; b++) {
      const bx = 180 + b * 180;
      const bg = ctx.createRadialGradient(bx, 615, 6, bx, 615, 165);
      bg.addColorStop(0, "rgba(255, 220, 140, 0.78)");
      bg.addColorStop(1, "rgba(255, 220, 140, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, 615, 165, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brass canopy support pillars grounded to sidewalk
    ctx.fillStyle = "#8C6938";
    ctx.fillRect(125, 608, 28, floorY - 608);
    ctx.fillRect(W - 153, 608, 28, floorY - 608);

    // Wet dark slate sidewalk reflecting shimmering amber canopy lights
    ctx.fillStyle = "#17202E";
    ctx.fillRect(0, floorY, W, H - floorY);
    for (let b = 0; b < 5; b++) {
      const bx = 180 + b * 180 + Math.sin(tSec * 2 + b) * 10;
      const rg = ctx.createRadialGradient(bx, floorY + 110, 10, bx, floorY + 110, 140);
      rg.addColorStop(0, "rgba(255, 206, 118, 0.36)");
      rg.addColorStop(1, "rgba(255, 206, 118, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(bx - 140, floorY, 280, 260);
    }
    return;
  }

  // 16. sunlit_balcony_herb_planters — Airy morning apartment balcony with glass balustrade & swaying herbs
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#3882B8");
  sky.addColorStop(0.62, "#9CD2F0");
  sky.addColorStop(1, "#FBF3E4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Soft sunlit European terracotta rooftops along distant city skyline
  ctx.fillStyle = "#C98B6B";
  for (let i = 0; i < 6; i++) {
    const rx = i * 190 - 20;
    const rh = 130 + (i % 3) * 45;
    ctx.fillRect(rx, floorY - 260 - rh, 175, rh + 260);
  }

  // Tempered glass balcony balustrade & dark steel top handrail
  ctx.fillStyle = "rgba(215, 240, 255, 0.36)";
  ctx.fillRect(0, floorY - 380, W, 380);
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, floorY - 392, W, 18);

  // Terracotta planters on left and right filled with swaying fresh rosemary & mint sprigs
  for (const px of [150, 810]) {
    const sway = Math.sin(tSec * 1.9 + px) * 10;
    for (let s = -2; s <= 2; s++) {
      ctx.strokeStyle = s % 2 === 0 ? "#2D7A53" : "#48A372";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px + 60 + s * 18, floorY - 160);
      ctx.quadraticCurveTo(
        px + 60 + s * 26 + sway,
        floorY - 245,
        px + 60 + s * 32 + sway * 1.4,
        floorY - 315,
      );
      ctx.stroke();
    }
    ctx.fillStyle = "#B85D3B";
    ctx.beginPath();
    ctx.moveTo(px, floorY - 175);
    ctx.lineTo(px + 120, floorY - 175);
    ctx.lineTo(px + 102, floorY);
    ctx.lineTo(px + 18, floorY);
    ctx.closePath();
    ctx.fill();
  }

  // Teakwood balcony deck flooring
  ctx.fillStyle = "#A47148";
  ctx.fillRect(0, floorY, W, H - floorY);
}
