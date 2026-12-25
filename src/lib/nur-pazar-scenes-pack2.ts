/**
 * NUR PAZAR EVERYDAY SCENES — PACK 2 (+18 Secular Commercial Lifestyle Locations -> 48 Total)
 *
 * Strictly 0% religious imagery/text/mosques, 0% musical instruments.
 * 100% deterministic 60fps cel-shaded Canvas 2D.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack2SceneId =
  | "bakery_croissant_morning"
  | "university_campus_quad"
  | "train_platform_express"
  | "luxury_spa_marble_lounge"
  | "botanical_glasshouse_cafe"
  | "architect_design_loft"
  | "evening_bistro_patio"
  | "ski_resort_terrace_sun"
  | "luxury_watch_boutique"
  | "sunday_boulevard_market"
  | "modern_penthouse_balcony"
  | "midcentury_walnut_lounge"
  | "art_gallery_white_cube"
  | "harbor_marina_wooden_dock"
  | "rainy_bus_shelter_night"
  | "sunlit_kitchen_marble_island"
  | "tailor_bespoke_studio"
  | "airport_business_lounge";

export const NUR_CINEMA_PACK2_SCENES: readonly NurCinemaPack2SceneId[] = [
  "bakery_croissant_morning",
  "university_campus_quad",
  "train_platform_express",
  "luxury_spa_marble_lounge",
  "botanical_glasshouse_cafe",
  "architect_design_loft",
  "evening_bistro_patio",
  "ski_resort_terrace_sun",
  "luxury_watch_boutique",
  "sunday_boulevard_market",
  "modern_penthouse_balcony",
  "midcentury_walnut_lounge",
  "art_gallery_white_cube",
  "harbor_marina_wooden_dock",
  "rainy_bus_shelter_night",
  "sunlit_kitchen_marble_island",
  "tailor_bespoke_studio",
  "airport_business_lounge",
] as const;

export function isNurCinemaPack2Scene(id: string): id is NurCinemaPack2SceneId {
  return (NUR_CINEMA_PACK2_SCENES as readonly string[]).includes(id);
}

export function isNurPack2StationaryScene(id: string): boolean {
  return (
    id === "bakery_croissant_morning" ||
    id === "luxury_spa_marble_lounge" ||
    id === "botanical_glasshouse_cafe" ||
    id === "architect_design_loft" ||
    id === "luxury_watch_boutique" ||
    id === "modern_penthouse_balcony" ||
    id === "midcentury_walnut_lounge" ||
    id === "art_gallery_white_cube" ||
    id === "sunlit_kitchen_marble_island" ||
    id === "tailor_bespoke_studio" ||
    id === "airport_business_lounge"
  );
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function drawNurCinemaPack2Scene(
  ctx: any,
  sceneId: NurCinemaPack2SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "bakery_croissant_morning") {
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#FFF6E9");
    wall.addColorStop(1, "#F0D5B6");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Warm brass pendant lamps over bakery counter
    for (const lx of [260, 540, 820]) {
      ctx.strokeStyle = "#5C3D28";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, 560);
      ctx.stroke();
      const lg = ctx.createRadialGradient(lx, 600, 12, lx, 600, 165);
      lg.addColorStop(0, "rgba(255, 224, 152, 0.72)");
      lg.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, 600, 165, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#C97D45";
      ctx.beginPath();
      ctx.arc(lx, 580, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Striped Parisian awning framing the pastry showcase
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B85D3B" : "#FAF3EA";
      ctx.fillRect(i * 120, 460, 120, 82);
    }
    // Oak counter + illuminated glass pastry display with golden croissants
    ctx.fillStyle = "#A46B43";
    ctx.fillRect(70, floorY - 340, W - 140, 340);
    ctx.fillStyle = "rgba(255, 250, 240, 0.78)";
    ctx.fillRect(110, floorY - 305, W - 220, 175);
    ctx.fillStyle = "#D98A3C";
    for (let c = 0; c < 6; c++) {
      ctx.beginPath();
      ctx.ellipse(190 + c * 138, floorY - 175, 42, 20, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#8B5E3C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "university_campus_quad") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2C5E8A");
    sky.addColorStop(0.65, "#8EC0E4");
    sky.addColorStop(1, "#E8F4FA");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Classic limestone faculty facade
    ctx.fillStyle = "#DDD0BE";
    ctx.fillRect(60, 560, W - 120, floorY - 560);
    ctx.fillStyle = "#3E5469";
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(125 + i * 185, 650, 96, 190);
      ctx.fillRect(125 + i * 185, 900, 96, 190);
    }
    // Green lawn border & stone campus walkway
    ctx.fillStyle = "#4A7C59";
    ctx.fillRect(0, floorY - 75, W, 75);
    ctx.fillStyle = "#A39B8B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "train_platform_express") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E2D42");
    sky.addColorStop(0.6, "#5C7D99");
    sky.addColorStop(1, "#D6E2EB");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Steel canopy roof ribs
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 14;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 216, 360);
      ctx.lineTo(i * 216, floorY);
      ctx.stroke();
    }
    // Sleek silver-red high-speed express train gliding across background (620px body wrapped strictly off-screen: -700..W+740, 0% nose pop!)
    const trainSpan = W + 1440;
    const trainX = ((((tSec * 420) % trainSpan) + trainSpan) % trainSpan) - 700;
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.roundRect(trainX, floorY - 320, 620, 240, 32);
    ctx.fill();
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(trainX, floorY - 165, 620, 24);
    ctx.fillStyle = "#1E293B";
    for (let w = 0; w < 5; w++) ctx.fillRect(trainX + 42 + w * 112, floorY - 275, 86, 86);

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(0, floorY + 28, W, 16);
    return;
  }

  if (sceneId === "luxury_spa_marble_lounge") {
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#D8CFC4");
    wall.addColorStop(1, "#EFEAE3");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Sculptural arched travertine cove framing warm walnut acoustic slats
    ctx.save();
    ctx.beginPath();
    ctx.arc(W * 0.5, 760, 340, Math.PI, 0);
    ctx.lineTo(W * 0.5 + 340, floorY);
    ctx.lineTo(W * 0.5 - 340, floorY);
    ctx.closePath();
    ctx.fillStyle = "#7D5E45";
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#967458" : "#6E513A";
      ctx.fillRect(W * 0.5 - 340 + i * 52, 420, 28, floorY - 420);
    }
    ctx.restore();

    // Soft ambient warm arch rim glow & cream marble lounge bench
    const glow = ctx.createRadialGradient(W * 0.5, 860, 40, W * 0.5, 860, 420);
    glow.addColorStop(0, "rgba(255, 232, 178, 0.44)");
    glow.addColorStop(1, "rgba(255, 232, 178, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 440, W, 860);

    ctx.fillStyle = "#E5DED5";
    ctx.fillRect(210, floorY - 120, W - 420, 42);
    ctx.fillStyle = "#C2B8AC";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "botanical_glasshouse_cafe") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#85C7E0");
    sky.addColorStop(1, "#E8F6EE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // White conservatory ironwork arches
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = 14;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(180 + i * 360, 740, 180, Math.PI, 0);
      ctx.stroke();
      ctx.strokeRect(i * 360, 740, 360, floorY - 740);
    }
    // Varied terracotta planters with layered swaying botanical fronds
    const pots = [
      { x: 140, h: 210 },
      { x: 460, h: 155 },
      { x: 860, h: 240 },
    ];
    for (let p = 0; p < pots.length; p++) {
      const pot = pots[p];
      const sway = Math.sin(tSec * 1.4 + p) * 14;
      for (let f = -2; f <= 2; f++) {
        ctx.fillStyle = f % 2 === 0 ? "#2E6F52" : "#3E8E68";
        ctx.beginPath();
        ctx.ellipse(
          pot.x + f * 36 + sway,
          floorY - 130 - pot.h * 0.55 - Math.abs(f) * 10,
          36,
          96,
          f * 0.34,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      // Terracotta pot
      ctx.fillStyle = "#C46B48";
      ctx.beginPath();
      ctx.moveTo(pot.x - 62, floorY - 135);
      ctx.lineTo(pot.x + 62, floorY - 135);
      ctx.lineTo(pot.x + 48, floorY);
      ctx.lineTo(pot.x - 48, floorY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#BFA98E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "architect_design_loft") {
    ctx.fillStyle = "#B86B4B";
    ctx.fillRect(0, 0, W, floorY);
    // Brick texture stripes
    ctx.fillStyle = "rgba(74, 34, 22, 0.25)";
    for (let y = 360; y < floorY; y += 54) {
      ctx.fillRect(0, y, W, 8);
    }
    // Tall black industrial arched window
    ctx.fillStyle = "#DCE9F2";
    ctx.beginPath();
    ctx.arc(W * 0.5, 680, 260, Math.PI, 0);
    ctx.lineTo(W * 0.5 + 260, floorY - 160);
    ctx.lineTo(W * 0.5 - 260, floorY - 160);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.fillStyle = "#5C4030";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "evening_bistro_patio") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#121830");
    sky.addColorStop(0.65, "#2C3554");
    sky.addColorStop(1, "#5A4448");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm European bistro storefront windows
    for (let i = 0; i < 3; i++) {
      const wx = 70 + i * 330;
      ctx.fillStyle = "#F5C470";
      ctx.beginPath();
      ctx.roundRect(wx, 680, 280, 480, 18);
      ctx.fill();
      ctx.fillStyle = "#7C2D2B";
      ctx.fillRect(wx - 15, 630, 310, 68);
    }
    ctx.fillStyle = "#333844";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "ski_resort_terrace_sun") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#16579C");
    sky.addColorStop(0.55, "#6AB5E8");
    sky.addColorStop(1, "#EBF7FF");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Bright sunlit alpine snowy peaks
    ctx.fillStyle = "#F1F5F9";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(240, 690);
    ctx.lineTo(520, 960);
    ctx.lineTo(800, 640);
    ctx.lineTo(W, 980);
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Warm cedar alpine deck
    ctx.fillStyle = "#9C6644";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "luxury_watch_boutique") {
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#0E131D");
    wall.addColorStop(1, "#1D283A");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // 3 illuminated champagne-gold glass display vitrines
    for (let i = 0; i < 3; i++) {
      const vx = 85 + i * 315;
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 8;
      ctx.strokeRect(vx, 560, 270, 560);
      const vg = ctx.createRadialGradient(vx + 135, 760, 12, vx + 135, 760, 180);
      vg.addColorStop(0, "rgba(255, 236, 176, 0.52)");
      vg.addColorStop(1, "rgba(255, 236, 176, 0)");
      ctx.fillStyle = vg;
      ctx.fillRect(vx, 560, 270, 560);
    }
    ctx.fillStyle = "#18202C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunday_boulevard_market") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#4682B4");
    sky.addColorStop(0.65, "#A8D5E8");
    sky.addColorStop(1, "#FFF1D6");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Colorful open-air boulevard market stalls (seamless 4-stall period = 1060px)
    const stallCols = ["#2A9D8F", "#E9C46A", "#E76F51", "#457B9D"];
    const stallScroll = (((cameraWorldX * 0.25) % 1060) + 1060) % 1060;
    for (let i = -1; i < 9; i++) {
      const sx = 30 + i * 265 - stallScroll;
      if (sx > W + 40 || sx < -280) continue;
      ctx.fillStyle = stallCols[((i % 4) + 4) % 4];
      ctx.fillRect(sx, 720, 235, 95);
      ctx.fillStyle = "#FAF3E8";
      ctx.fillRect(sx + 18, 815, 199, floorY - 815);
    }
    ctx.fillStyle = "#8C8278";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_penthouse_balcony") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0C152A");
    sky.addColorStop(0.55, "#243B64");
    sky.addColorStop(1, "#5C6F94");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Sparkling city horizon lights below glass balcony
    for (let i = 0; i < 42; i++) {
      const lx = seeded01(73, i * 2 + 1) * W;
      const ly = floorY - 340 + seeded01(73, i * 2 + 2) * 300;
      const a = 0.45 + 0.45 * Math.sin(tSec * 2.5 + i);
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 220, 138, ${a.toFixed(3)})` : `rgba(180, 224, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 5 + (i % 3) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(210, 232, 248, 0.22)";
    ctx.fillRect(0, floorY - 220, W, 220);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "midcentury_walnut_lounge") {
    ctx.fillStyle = "#263830";
    ctx.fillRect(0, 0, W, floorY);
    // Mid-century fluted walnut credenza with tapered legs, brass pulls & warm ceramic vases
    ctx.fillStyle = "#7D4E31";
    ctx.beginPath();
    ctx.roundRect(90, floorY - 320, W - 180, 260, 14);
    ctx.fill();
    ctx.fillStyle = "#5A351E";
    for (let d = 0; d < 4; d++) {
      const dx = 114 + d * 214;
      ctx.fillRect(dx, floorY - 296, 194, 212);
      ctx.fillStyle = "#E6B85C";
      ctx.fillRect(dx + 160, floorY - 210, 10, 44);
      ctx.fillStyle = "#5A351E";
    }
    // Tapered legs
    ctx.fillStyle = "#462816";
    ctx.fillRect(150, floorY - 60, 22, 60);
    ctx.fillRect(W - 172, floorY - 60, 22, 60);
    // Warm ceramic vessel & amber frosted globe sconces
    ctx.fillStyle = "#E8D5B8";
    ctx.beginPath();
    ctx.ellipse(240, floorY - 365, 36, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const gx of [240, 840]) {
      const g = ctx.createRadialGradient(gx, 660, 18, gx, 660, 220);
      g.addColorStop(0, "rgba(255, 232, 168, 0.85)");
      g.addColorStop(1, "rgba(255, 232, 168, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, 660, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF2CE";
      ctx.beginPath();
      ctx.arc(gx, 660, 48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#B08968";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "art_gallery_white_cube") {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, W, floorY);
    // Minimalist framed geometric abstract artworks (100% Halal abstract color fields)
    const frames = [
      { x: 110, w: 250, col: "#264653" },
      { x: 415, w: 250, col: "#E9C46A" },
      { x: 720, w: 250, col: "#2A9D8F" },
    ];
    for (const f of frames) {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(f.x - 10, 560, f.w + 20, 360);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(f.x, 570, f.w, 340);
      ctx.fillStyle = f.col;
      ctx.fillRect(f.x + 34, 615, f.w - 68, 250);
    }
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "harbor_marina_wooden_dock") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1D6FA5");
    sky.addColorStop(0.58, "#7CC6E8");
    sky.addColorStop(1, "#F4F9FC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Marina water & moored sailboats with sleek navy hulls, vertical masts & crisp white sails
    ctx.fillStyle = "#1B5E8A";
    ctx.fillRect(0, floorY - 380, W, 380);
    for (let s = 0; s < 4; s++) {
      const sx = 140 + s * 240 + Math.sin(tSec * 1.4 + s) * 14;
      const bob = Math.sin(tSec * 2.0 + s * 1.3) * 5;
      const hullY = floorY - 210 + bob;
      // Vertical mast
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx + 58, hullY);
      ctx.lineTo(sx + 58, hullY - 215);
      ctx.stroke();
      // Main sail + jib
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(sx + 4, hullY - 12);
      ctx.lineTo(sx + 56, hullY - 210);
      ctx.lineTo(sx + 56, hullY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#E6F2FA";
      ctx.beginPath();
      ctx.moveTo(sx + 62, hullY - 12);
      ctx.lineTo(sx + 62, hullY - 185);
      ctx.lineTo(sx + 102, hullY - 12);
      ctx.closePath();
      ctx.fill();
      // Sleek boat hull sitting cleanly on water
      ctx.fillStyle = s % 2 === 0 ? "#0F2942" : "#7C3F28";
      ctx.beginPath();
      ctx.moveTo(sx - 10, hullY);
      ctx.lineTo(sx + 118, hullY);
      ctx.lineTo(sx + 98, hullY + 28);
      ctx.lineTo(sx + 10, hullY + 28);
      ctx.closePath();
      ctx.fill();
      // Water ripple below hull
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx - 6, hullY + 34);
      ctx.lineTo(sx + 112, hullY + 34);
      ctx.stroke();
    }
    ctx.fillStyle = "#A47551";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rainy_bus_shelter_night") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#0A101E");
    sky.addColorStop(0.6, "#1B2840");
    sky.addColorStop(1, "#2A364F");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Blurred street bokeh lights behind shelter glass
    const bokehCols = ["rgba(255,196,98,0.45)", "rgba(96,184,255,0.40)", "rgba(255,134,116,0.38)"];
    for (let b = 0; b < 16; b++) {
      const bx = seeded01(89, b * 2 + 1) * W;
      const by = 520 + seeded01(89, b * 2 + 2) * 620;
      ctx.fillStyle = bokehCols[b % bokehCols.length];
      ctx.beginPath();
      ctx.arc(bx, by, 34 + (b % 3) * 18, 0, Math.PI * 2);
      ctx.fill();
    }
    // Falling rain streaks (smooth vertical sine fade = 0% floor/top pop at 60fps)
    ctx.lineWidth = 3;
    for (let r = 0; r < 45; r++) {
      const rx = seeded01(89, r * 3 + 1) * W;
      const yPhase = ((seeded01(89, r * 3 + 2) + (tSec * 720) / (floorY + 90)) % 1 + 1) % 1;
      const ry = yPhase * (floorY + 90) - 70;
      const fade = Math.sin(yPhase * Math.PI);
      ctx.strokeStyle = `rgba(186, 224, 255, ${(0.44 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 18, ry + 70);
      ctx.stroke();
    }
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_kitchen_marble_island") {
    ctx.fillStyle = "#F4EFE6";
    ctx.fillRect(0, 0, W, floorY);
    // Framed sunlit kitchen window with crisp mullions & soft sky view
    const wSky = ctx.createLinearGradient(240, 400, 240, 820);
    wSky.addColorStop(0, "#8BC6E6");
    wSky.addColorStop(1, "#EBF7FD");
    ctx.fillStyle = wSky;
    ctx.fillRect(240, 400, 600, 420);
    ctx.strokeStyle = "#8C7A68";
    ctx.lineWidth = 14;
    ctx.strokeRect(240, 400, 600, 420);
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(540, 400);
    ctx.lineTo(540, 820);
    ctx.moveTo(240, 610);
    ctx.lineTo(840, 610);
    ctx.stroke();

    // Cream cabinetry with shaker door panels & brass pulls + Carrara marble island
    ctx.fillStyle = "#E6DCCB";
    ctx.fillRect(0, floorY - 380, W, 380);
    ctx.strokeStyle = "#C9BBA6";
    ctx.lineWidth = 6;
    for (let c = 0; c < 4; c++) {
      const cx = 36 + c * 260;
      ctx.strokeRect(cx, floorY - 332, 228, 300);
      ctx.fillStyle = "#C99A49";
      ctx.fillRect(cx + 102, floorY - 306, 26, 10);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, floorY - 398, W, 32);
    ctx.fillStyle = "#C4A784";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "tailor_bespoke_studio") {
    ctx.fillStyle = "#1E2B3A";
    ctx.fillRect(0, 0, W, floorY);
    // Classic walnut wall paneling & brass mirror arch
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(60, 460, W - 120, floorY - 460);
    ctx.fillStyle = "#8DA4B8";
    ctx.beginPath();
    ctx.arc(W * 0.5, 680, 175, Math.PI, 0);
    ctx.lineTo(W * 0.5 + 175, floorY - 120);
    ctx.lineTo(W * 0.5 - 175, floorY - 120);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.fillStyle = "#4A3122";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // Default: airport_business_lounge — executive panoramic sunset runway glass lounge
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#1D2842");
  sky.addColorStop(0.55, "#824D5C");
  sky.addColorStop(1, "#F2B679");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Panoramic lounge mullion beams
  ctx.fillStyle = "#1E2430";
  for (let m = 0; m < 4; m++) {
    ctx.fillRect(140 + m * 265, 320, 22, floorY - 320);
  }
  ctx.fillStyle = "#3E342D";
  ctx.fillRect(0, floorY, W, H - floorY);
}
