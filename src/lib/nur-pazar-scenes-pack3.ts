/**
 * NUR PAZAR EVERYDAY SCENES — PACK 3 (+16 Secular Commercial Lifestyle Locations -> 64 Total)
 *
 * Strictly 0% religious imagery/text/mosques, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women. 100% deterministic 60fps cel-shaded Canvas 2D.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack3SceneId =
  | "padel_court_glass_club"
  | "scandinavian_birch_hallway"
  | "electric_ev_charging_plaza"
  | "rooftop_greenhouse_lounge"
  | "vintage_espresso_tram_interior"
  | "minimalist_ceramic_studio"
  | "alpine_wooden_deck_view"
  | "city_riverfront_stone_quay"
  | "modern_optician_eyewear_shop"
  | "sunlit_laundry_linen_room"
  | "tech_conference_badge_foyer"
  | "autumn_brick_campus_arcade"
  | "boutique_hotel_elevator_mirror"
  | "mediterranean_limestone_patio"
  | "evening_city_overpass_lights"
  | "cozy_fireplace_oak_library";

export const NUR_CINEMA_PACK3_SCENES: readonly NurCinemaPack3SceneId[] = [
  "padel_court_glass_club",
  "scandinavian_birch_hallway",
  "electric_ev_charging_plaza",
  "rooftop_greenhouse_lounge",
  "vintage_espresso_tram_interior",
  "minimalist_ceramic_studio",
  "alpine_wooden_deck_view",
  "city_riverfront_stone_quay",
  "modern_optician_eyewear_shop",
  "sunlit_laundry_linen_room",
  "tech_conference_badge_foyer",
  "autumn_brick_campus_arcade",
  "boutique_hotel_elevator_mirror",
  "mediterranean_limestone_patio",
  "evening_city_overpass_lights",
  "cozy_fireplace_oak_library",
] as const;

export function isNurCinemaPack3Scene(id: string): id is NurCinemaPack3SceneId {
  return (NUR_CINEMA_PACK3_SCENES as readonly string[]).includes(id);
}

export function isNurPack3StationaryScene(id: string): boolean {
  return (
    id === "scandinavian_birch_hallway" ||
    id === "rooftop_greenhouse_lounge" ||
    id === "minimalist_ceramic_studio" ||
    id === "alpine_wooden_deck_view" ||
    id === "modern_optician_eyewear_shop" ||
    id === "sunlit_laundry_linen_room" ||
    id === "tech_conference_badge_foyer" ||
    id === "boutique_hotel_elevator_mirror" ||
    id === "mediterranean_limestone_patio" ||
    id === "cozy_fireplace_oak_library"
  );
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function drawNurCinemaPack3Scene(
  ctx: any,
  sceneId: NurCinemaPack3SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "padel_court_glass_club") {
    // Crisp sunny sky over outdoor blue-turf padel/tennis club promenade
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E5688");
    sky.addColorStop(0.65, "#6BB2E2");
    sky.addColorStop(1, "#DDF2FD");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Tempered glass court panels & dark steel posts scrolling with camera
    ctx.fillStyle = "rgba(210, 238, 255, 0.28)";
    ctx.fillRect(0, 520, W, floorY - 520);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 14;
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.beginPath();
      ctx.moveTo(x, 490);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }

    // Blue sport turf strip behind glass + clean club walkway
    ctx.fillStyle = "#1D70B8";
    ctx.fillRect(0, floorY - 190, W, 190);
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 95);
    ctx.lineTo(W, floorY - 95);
    ctx.stroke();

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "scandinavian_birch_hallway") {
    // Warm Nordic birch wood-slat entryway with minimalist coat bench & mirror panel
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F7F2EA");
    wall.addColorStop(1, "#E5D8C5");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Vertical birch acoustic wood slats on left side
    for (let i = 0; i < 11; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#C99E6E" : "#B08252";
      ctx.fillRect(70 + i * 34, 340, 22, floorY - 340);
    }

    // Tall pill-shaped hallway mirror on right reflecting soft daylight sheen
    const sheenShift = Math.sin(tSec * 1.1) * 24;
    ctx.fillStyle = "#D4E5F2";
    ctx.strokeStyle = "#8C633E";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(610, 460, 290, 680, 145);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.beginPath();
    ctx.moveTo(660 + sheenShift, 490);
    ctx.lineTo(730 + sheenShift, 490);
    ctx.lineTo(650 + sheenShift, 1100);
    ctx.lineTo(620 + sheenShift, 1100);
    ctx.closePath();
    ctx.fill();

    // Birch shoe bench & warm oak flooring
    ctx.fillStyle = "#B88958";
    ctx.fillRect(110, floorY - 140, 420, 32);
    ctx.fillRect(140, floorY - 108, 24, 108);
    ctx.fillRect(480, floorY - 108, 24, 108);

    ctx.fillStyle = "#9C734B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "electric_ev_charging_plaza") {
    // Sleek architectural EV fast-charging hub at golden twilight
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#142038");
    sky.addColorStop(0.62, "#385678");
    sky.addColorStop(1, "#ECA86B");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Solar canopy roof & scrolling EV charger totems with animated emerald LED charge ring
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 430, W, 56);

    const chargePct = 0.45 + 0.5 * (0.5 + 0.5 * Math.sin(tSec * 1.8));
    for (let x = -scroll + 90; x < W + 360; x += 360) {
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(x, 760, 148, floorY - 760, [22, 22, 0, 0]);
      ctx.fill();

      ctx.strokeStyle = "#10B981";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(x + 74, 910, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chargePct);
      ctx.stroke();
    }

    ctx.fillStyle = "#3F4A59";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rooftop_greenhouse_lounge") {
    // Airy glass conservatory lounge with teak rafters & swaying Mediterranean planters
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#85B8D9");
    sky.addColorStop(1, "#F4F9FC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Glasshouse steel rafters
    ctx.strokeStyle = "#2C3E4C";
    ctx.lineWidth = 10;
    for (let i = 0; i <= 4; i++) {
      const gx = i * 270;
      ctx.beginPath();
      ctx.moveTo(gx, 360);
      ctx.lineTo(gx, floorY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(W, 340);
    ctx.stroke();

    // Terracotta planters with gently swaying emerald ficus foliage
    for (const px of [180, 880]) {
      const sway = Math.sin(tSec * 1.5 + px) * 14;
      ctx.fillStyle = "#B85D3B";
      ctx.beginPath();
      ctx.moveTo(px - 68, floorY - 170);
      ctx.lineTo(px + 68, floorY - 170);
      ctx.lineTo(px + 52, floorY);
      ctx.lineTo(px - 52, floorY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#2E6F4E";
      for (let l = 0; l < 5; l++) {
        ctx.beginPath();
        ctx.ellipse(
          px + (l - 2) * 32 + sway,
          floorY - 245 - (l % 2) * 55,
          44,
          78,
          (l - 2) * 0.22,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }

    ctx.fillStyle = "#C2A88B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "vintage_espresso_tram_interior") {
    // Warm mahogany & brass European tram cabin with scrolling city boulevard outside windows
    ctx.fillStyle = "#4A2E1D";
    ctx.fillRect(0, 0, W, floorY);

    // Panoramic tram windows revealing scrolling pastel city facades
    for (let w = 0; w < 3; w++) {
      const wx = 75 + w * 325;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(wx, 510, 280, 510, 24);
      ctx.clip();

      ctx.fillStyle = "#A9D2EB";
      ctx.fillRect(wx, 510, 280, 510);
      const facadeScroll = ((cameraWorldX % 280) + 280) % 280;
      for (let b = -1; b < 6; b++) {
        const bx = wx + b * 140 - facadeScroll;
        ctx.fillStyle = Math.abs(b) % 2 === 0 ? "#E6CCB2" : "#D4A373";
        ctx.fillRect(bx, 660, 126, 360);
      }
      ctx.restore();

      ctx.strokeStyle = "#C89B54";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(wx, 510, 280, 510, 24);
      ctx.stroke();
    }

    // Overhead brass handrail bar & swaying leather grab-straps + mahogany bench back
    ctx.fillStyle = "#C89B54";
    ctx.fillRect(40, 382, W - 80, 14);
    for (let s = 0; s < 4; s++) {
      const sx = 175 + s * 240;
      const swing = Math.sin(tSec * 2.4 + s * 0.8) * 16;
      ctx.strokeStyle = "#D4A857";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx, 396);
      ctx.lineTo(sx + swing, 468);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx + swing, 488, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#6E4427";
    ctx.fillRect(55, 1050, W - 110, 110);

    ctx.fillStyle = "#3B261A";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_ceramic_studio") {
    // Artisan design atelier with limewash walls, warm spotlights & matte ceramic vessels
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#EDE4D8");
    wall.addColorStop(1, "#D8C8B4");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floating oak display shelves with geometric ceramic vases (pure abstract vessels)
    for (let row = 0; row < 2; row++) {
      const sy = 670 + row * 280;
      ctx.fillStyle = "#8C6239";
      ctx.fillRect(140, sy, W - 280, 22);

      const colors = ["#C86D51", "#3D5A6C", "#E2B46D", "#6B7F6E"];
      for (let v = 0; v < 4; v++) {
        const vx = 235 + v * 200;
        ctx.fillStyle = colors[(v + row) % colors.length];
        ctx.beginPath();
        ctx.roundRect(vx - 36, sy - 115 - (v % 2) * 28, 72, 115 + (v % 2) * 28, [34, 34, 10, 10]);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#B5A492";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "alpine_wooden_deck_view") {
    // Panoramic mountain chalet sundeck overlooking layered blue-green ridges & drifting clouds
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2B5876");
    sky.addColorStop(0.65, "#7AA8C7");
    sky.addColorStop(1, "#E4EFF5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Drifting valley cloud bands (cleanly offscreen wrap span > W + 2*240px radius)
    const cloudSpan = W + 560;
    for (let c = 0; c < 3; c++) {
      const cx = ((((tSec * (36 + c * 15) + c * 380) % cloudSpan) + cloudSpan) % cloudSpan) - 280;
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx, 780 + c * 85, 240, 44, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered pine mountain ridges
    ctx.fillStyle = "#3A5A6B";
    ctx.beginPath();
    ctx.moveTo(0, 1120);
    ctx.lineTo(310, 880);
    ctx.lineTo(660, 1060);
    ctx.lineTo(920, 840);
    ctx.lineTo(W, 980);
    ctx.lineTo(W, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.fill();

    // Glass & cedar deck railing + warm larch deck planks
    ctx.strokeStyle = "#5C3D24";
    ctx.lineWidth = 14;
    ctx.strokeRect(40, floorY - 260, W - 80, 260);
    ctx.fillStyle = "#9C693E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "city_riverfront_stone_quay") {
    // Stylish European riverfront promenade with scrolling stone balustrade & shimmering water
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D3557");
    sky.addColorStop(0.58, "#457B9D");
    sky.addColorStop(1, "#F4C08E");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 980);

    // Shimmering golden-blue river band (offscreen padded wrap + sine edge fade)
    ctx.fillStyle = "#26547C";
    ctx.fillRect(0, 980, W, floorY - 980);
    const riverSpan = W + 240;
    for (let r = 0; r < 10; r++) {
      const u = ((((r * 130 - cameraWorldX * 0.6 + tSec * 70) % riverSpan) + riverSpan) % riverSpan) / riverSpan;
      const rx = u * riverSpan - 120;
      const ry = 1020 + (r % 5) * 52;
      ctx.fillStyle = `rgba(255, 224, 158, ${(0.52 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.fillRect(rx, ry, 84, 8);
    }

    // Scrolling limestone quay balustrade & vintage boulevard lamp posts
    ctx.fillStyle = "#DED4C6";
    ctx.fillRect(0, floorY - 175, W, 32);
    ctx.fillRect(0, floorY - 40, W, 40);
    for (let x = -scroll; x < W + 360; x += 90) {
      ctx.fillRect(x, floorY - 143, 28, 103);
    }

    ctx.fillStyle = "#948D82";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_optician_eyewear_shop") {
    // Crisp architectural accessories & eyewear boutique with backlit alcoves
    ctx.fillStyle = "#F4EFEA";
    ctx.fillRect(0, 0, W, floorY);

    for (let col = 0; col < 2; col++) {
      const ax = 130 + col * 470;
      const glow = ctx.createLinearGradient(ax, 500, ax, 1180);
      glow.addColorStop(0, "#FFF9EE");
      glow.addColorStop(1, "#FCE8C8");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.roundRect(ax, 500, 350, 680, [175, 175, 14, 14]);
      ctx.fill();
      ctx.strokeStyle = "#C99E5A";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Minimalist floating display ledges
      ctx.fillStyle = "#5C4738";
      for (let s = 0; s < 3; s++) {
        ctx.fillRect(ax + 45, 720 + s * 145, 260, 12);
      }
    }

    ctx.fillStyle = "#D8CEC0";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_laundry_linen_room") {
    // Fresh airy home linen & wardrobe room with folded white/sage towels & sunlit breeze
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#EEF5F0");
    wall.addColorStop(1, "#D5E4DA");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Open linen shelves with crisp folded cotton stacks
    ctx.fillStyle = "#9C734B";
    ctx.fillRect(110, 560, 480, 640);
    ctx.fillStyle = "#F8FAF9";
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(140, 595 + r * 200, 420, 165);
      // Folded pastel towel stacks
      ctx.fillStyle = r % 2 === 0 ? "#84A98C" : "#E6DEC8";
      ctx.beginPath();
      ctx.roundRect(175, 655 + r * 200, 155, 86, 16);
      ctx.roundRect(365, 655 + r * 200, 155, 86, 16);
      ctx.fill();
      ctx.fillStyle = "#F8FAF9";
    }

    // Gently billowing sheer white linen curtain on right window
    const breeze = Math.sin(tSec * 1.7) * 28;
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.beginPath();
    ctx.moveTo(680, 460);
    ctx.lineTo(960, 460);
    ctx.quadraticCurveTo(960 + breeze, 840, 930 + breeze * 1.2, 1200);
    ctx.lineTo(680, 1200);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#C5B49E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "tech_conference_badge_foyer") {
    // Modern glass convention atrium with animated abstract equalizer/light bars (no text)
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#0F172A");
    wall.addColorStop(1, "#1E293B");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Sleek LED architectural light-rib wall pulsing smoothly
    for (let i = 0; i < 12; i++) {
      const lx = 110 + i * 78;
      const hBar = 320 + Math.sin(tSec * 2.0 + i * 0.55) * 120;
      const g = ctx.createLinearGradient(lx, 560, lx, 560 + hBar);
      g.addColorStop(0, "#38BDF8");
      g.addColorStop(1, "#6366F1");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(lx, 560, 26, hBar, 13);
      ctx.fill();
    }

    // Brushed-aluminum reception desk
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.roundRect(190, floorY - 250, W - 380, 250, [24, 24, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "autumn_brick_campus_arcade") {
    // Warm red-brick covered colonnade walkway with scrolling arches & drifting golden leaves
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#355070");
    sky.addColorStop(0.65, "#E56B6F");
    sky.addColorStop(1, "#EAAC8B");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Scrolling red-brick arches
    ctx.fillStyle = "#7F392D";
    ctx.fillRect(0, 420, W, 190);
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillRect(x, 610, 88, floorY - 610);
      ctx.beginPath();
      ctx.arc(x + 224, 650, 136, Math.PI, 0);
      ctx.lineTo(x + 360, 610);
      ctx.lineTo(x + 88, 610);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting golden autumn leaves (padded X wrap + smooth vertical sine fade + organic flutter)
    ctx.save();
    for (let l = 0; l < 12; l++) {
      const lx =
        (((seeded01(43, l * 2) * (W + 80) + tSec * 85 + Math.sin(tSec * 1.9 + l) * 18) % (W + 80)) + (W + 80)) %
          (W + 80) -
        40;
      const yPhase = ((seeded01(43, l * 2 + 1) + (tSec * 65) / (floorY - 520)) % 1 + 1) % 1;
      const ly = 560 + yPhase * (floorY - 520);
      ctx.globalAlpha = Math.sin(yPhase * Math.PI);
      ctx.fillStyle = l % 2 === 0 ? "#F4A261" : "#E9C46A";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 16, 8, tSec * 1.15 + l + Math.sin(tSec * 2.4 + l) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "#6C635B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "boutique_hotel_elevator_mirror") {
    // Luxury brushed-brass & smoked-bronze hotel elevator cabin with rising LED floor indicator
    const wall = ctx.createLinearGradient(0, 0, W, floorY);
    wall.addColorStop(0, "#1C1917");
    wall.addColorStop(0.5, "#292524");
    wall.addColorStop(1, "#1C1917");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Smoked mirror center panel with warm vertical brass LED strips
    ctx.fillStyle = "#33302E";
    ctx.fillRect(190, 480, W - 380, floorY - 520);
    ctx.fillStyle = "#FBBF24";
    ctx.fillRect(172, 480, 12, floorY - 520);
    ctx.fillRect(W - 184, 480, 12, floorY - 520);

    // Smooth 60fps cyclic horizontal elevator progress light dots above mirror
    const dotPhase = ((tSec * 2.2) % 6 + 6) % 6;
    for (let d = 0; d < 6; d++) {
      const rawDist = Math.abs(dotPhase - d);
      const cycDist = Math.min(rawDist, 6 - rawDist);
      const lit = Math.max(0, 1 - cycDist);
      const rDot = 9 + lit * 5;
      const cxDot = 365 + d * 70;
      if (lit > 0.05) {
        const dg = ctx.createRadialGradient(cxDot, 420, 2, cxDot, 420, rDot * 2.4);
        dg.addColorStop(0, `rgba(253, 230, 138, ${(lit * 0.55).toFixed(3)})`);
        dg.addColorStop(1, "rgba(253, 230, 138, 0)");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(cxDot, 420, rDot * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lit > 0.35 ? "#FDE68A" : "#57534E";
      ctx.beginPath();
      ctx.arc(cxDot, 420, rDot, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#44403C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "mediterranean_limestone_patio") {
    // Sun-drenched travertine stone courtyard with full cedar pergola structure, vines & terracotta pots
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D6FA5");
    sky.addColorStop(1, "#B8E2F8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm limestone garden wall with recessed secular Mediterranean shutters
    ctx.fillStyle = "#EFE3D0";
    ctx.fillRect(0, 680, W, floorY - 680);
    ctx.fillStyle = "#4E7A6B";
    ctx.beginPath();
    ctx.roundRect(170, 790, 210, 320, [105, 105, 8, 8]);
    ctx.roundRect(700, 790, 210, 320, [105, 105, 8, 8]);
    ctx.fill();

    // Connected cedar pergola crossbeam, vertical timber posts & swaying foliage clusters
    const sunShift = Math.sin(tSec * 0.9) * 18;
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(0, 470, W, 38);
    ctx.fillRect(72, 470, 36, floorY - 470);
    ctx.fillRect(W - 108, 470, 36, floorY - 470);

    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = "#6E472B";
      ctx.fillRect(60 + r * 180, 434, 56, 42);
      ctx.fillStyle = "rgba(110, 71, 43, 0.13)";
      ctx.fillRect(55 + r * 180 + sunShift, 680, 68, floorY - 680);
    }

    // Swaying green pergola vine leaves along the beam
    ctx.fillStyle = "#3A7D54";
    for (let v = 0; v < 9; v++) {
      const vx = 110 + v * 108 + sunShift * 0.4;
      ctx.beginPath();
      ctx.ellipse(vx, 520 + (v % 2) * 18, 46, 22, (v % 2 === 0 ? 0.2 : -0.2), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#D6C3A8";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "evening_city_overpass_lights") {
    // Cinematic twilight pedestrian bridge overlooking moving golden/ruby traffic bokeh trails
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0B132B");
    sky.addColorStop(0.6, "#1C2541");
    sky.addColorStop(1, "#3A506B");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // City skyline silhouettes (seamless 3-tower period = 495px)
    const skyScroll = (((cameraWorldX * 0.25) % 495) + 495) % 495;
    for (let b = -1; b < 11; b++) {
      const bx = b * 165 - skyScroll;
      if (bx > W + 40 || bx < -180) continue;
      const bh = 340 + (((b % 3) + 3) % 3) * 140;
      ctx.fillStyle = "#11192E";
      ctx.fillRect(bx, floorY - 260 - bh, 145, bh);
    }

    // Moving blurred golden & ruby boulevard light streaks below the overpass
    for (let l = 0; l < 14; l++) {
      const dir = l % 2 === 0 ? 1 : -1;
      const lx = (((l * 110 + dir * tSec * 190) % (W + 200)) + (W + 200)) % (W + 200) - 100;
      const ly = floorY - 210 + (l % 3) * 32;
      ctx.fillStyle = dir > 0 ? "rgba(255, 214, 122, 0.75)" : "rgba(244, 92, 92, 0.68)";
      ctx.beginPath();
      ctx.roundRect(lx, ly, 86, 18, 9);
      ctx.fill();
    }

    // Overpass glass parapet & walkway (exact 240px seamless period)
    const parapetScroll = ((cameraWorldX % 240) + 240) % 240;
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 8;
    for (let x = -parapetScroll; x < W + 240; x += 240) {
      ctx.strokeRect(x, floorY - 230, 240, 230);
    }
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // Default / 16th scene: cozy_fireplace_oak_library
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#2B1E17");
  wall.addColorStop(1, "#463125");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, floorY);

  // Built-in oak bookshelves flanking central modern fireplace
  for (const bx of [70, 720]) {
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(bx, 480, 290, floorY - 480);
    for (let sh = 0; sh < 4; sh++) {
      const sy = 560 + sh * 185;
      ctx.fillStyle = "#3A2416";
      ctx.fillRect(bx + 20, sy, 250, 145);
      // Colorful abstract book spines
      const spineCols = ["#C86D51", "#D4A359", "#4F6D7A", "#7A8B68", "#E2D4BA"];
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = spineCols[(k + sh) % spineCols.length];
        ctx.fillRect(bx + 32 + k * 32, sy + 28, 24, 117);
      }
    }
  }

  // Modern architectural fireplace hearth with 60fps dancing warm flames
  ctx.fillStyle = "#1E1916";
  ctx.beginPath();
  ctx.roundRect(390, floorY - 360, 300, 360, [24, 24, 0, 0]);
  ctx.fill();

  const hearthGlow = ctx.createRadialGradient(540, floorY - 120, 16, 540, floorY - 120, 260);
  hearthGlow.addColorStop(0, "rgba(255, 186, 82, 0.72)");
  hearthGlow.addColorStop(1, "rgba(255, 120, 40, 0)");
  ctx.fillStyle = hearthGlow;
  ctx.beginPath();
  ctx.arc(540, floorY - 120, 260, 0, Math.PI * 2);
  ctx.fill();

  for (let f = 0; f < 5; f++) {
    const fx = 455 + f * 42;
    const fh = 75 + Math.sin(tSec * 6.5 + f * 1.4) * 28;
    ctx.fillStyle = f % 2 === 0 ? "#FFB74D" : "#FF7043";
    ctx.beginPath();
    ctx.moveTo(fx - 22, floorY - 55);
    ctx.quadraticCurveTo(fx, floorY - 55 - fh, fx + 22, floorY - 55);
    ctx.closePath();
    ctx.fill();
  }

  // Warm herringbone oak parquet floor (perfect showcase stage for the Velvet Rug!)
  ctx.fillStyle = "#7D5333";
  ctx.fillRect(0, floorY, W, H - floorY);
}
