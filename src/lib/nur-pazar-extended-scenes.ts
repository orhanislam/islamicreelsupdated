/**
 * NUR PAZAR EXTENDED EVERYDAY SCENES (+8 Secular Lifestyle Locations)
 * & 8 SCENT-WORLD 2.5D MACRO BACKDROPS (for Al-Rehab 6ml & Velvet Rug)
 *
 * Strictly 0% religious imagery/text/mosques. 100% deterministic 60fps cel-shaded Canvas 2D.
 */

const W = 1080;
const H = 1920;

export type NurCinemaExtendedSceneId =
  | "gym_locker_refresh"
  | "airport_travel_bag"
  | "evening_dinner_terrace"
  | "metro_morning_rush"
  | "barbershop_fresh_cut"
  | "cozy_winter_coat_pocket"
  | "unboxing_courier_doorstep"
  | "weekend_roadtrip_highway";

export const EXTENDED_NUR_CINEMA_SCENES: readonly NurCinemaExtendedSceneId[] = [
  "gym_locker_refresh",
  "airport_travel_bag",
  "evening_dinner_terrace",
  "metro_morning_rush",
  "barbershop_fresh_cut",
  "cozy_winter_coat_pocket",
  "unboxing_courier_doorstep",
  "weekend_roadtrip_highway",
] as const;

export type NurCinemaExtendedActionId =
  | "zip_backpack_drop_6ml"
  | "open_parcel_smile_nod"
  | "pour_rain_coat_shake"
  | "desk_stretch_midday_boost"
  | "car_mirror_glance_confident"
  | "rug_corner_silicone_zoom_flip"
  | "cart_tap_minus2_drop"
  | "compare_two_bottles_scale";

export const EXTENDED_NUR_CINEMA_ACTIONS: readonly NurCinemaExtendedActionId[] = [
  "zip_backpack_drop_6ml",
  "open_parcel_smile_nod",
  "pour_rain_coat_shake",
  "desk_stretch_midday_boost",
  "car_mirror_glance_confident",
  "rug_corner_silicone_zoom_flip",
  "cart_tap_minus2_drop",
  "compare_two_bottles_scale",
] as const;

export function isExtendedNurScene(id: string): id is NurCinemaExtendedSceneId {
  return (EXTENDED_NUR_CINEMA_SCENES as readonly string[]).includes(id);
}

export function isExtendedNurStationaryScene(id: string): boolean {
  return (
    id === "gym_locker_refresh" ||
    id === "barbershop_fresh_cut" ||
    id === "unboxing_courier_doorstep" ||
    id === "evening_dinner_terrace"
  );
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function drawExtendedNurCinemaScene(
  ctx: any,
  sceneId: NurCinemaExtendedSceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "gym_locker_refresh") {
    // Clean modern fitness locker room with slate steel lockers & warm oak bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E293B");
    wall.addColorStop(1, "#334155");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Steel locker doors
    for (let i = 0; i < 5; i++) {
      const lx = 60 + i * 195;
      ctx.fillStyle = i % 2 === 0 ? "#475569" : "#3E4C5E";
      ctx.fillRect(lx, 360, 178, 920);
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 6;
      ctx.strokeRect(lx, 360, 178, 920);
      // Vent slats
      ctx.fillStyle = "#1E293B";
      for (let v = 0; v < 4; v++) ctx.fillRect(lx + 34, 420 + v * 20, 110, 8);
    }

    // Wooden bench & tiled floor
    ctx.fillStyle = "#B47B48";
    ctx.fillRect(90, floorY - 125, W - 180, 34);
    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "airport_travel_bag") {
    // Bright glass airport terminal overlooking runway twilight (6ml passes cabin bag check!)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1C2E4A");
    sky.addColorStop(0.55, "#4E79A7");
    sky.addColorStop(1, "#F3C68F");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Terminal glass mullions scrolling with camera
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 14;
    for (let x = -scroll; x < W + 360; x += 270) {
      ctx.beginPath();
      ctx.moveTo(x, 220);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    // Floor reflection strips
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let x = -scroll; x < W + 360; x += 270) {
      ctx.fillRect(x + 20, floorY + 24, 120, 16);
    }
    return;
  }

  if (sceneId === "evening_dinner_terrace") {
    // Warm modern rooftop terrace with string amber bulbs (0% alcohol bottles, clean cafe vibes)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#161B33");
    sky.addColorStop(0.65, "#3B2D4A");
    sky.addColorStop(1, "#8A564C");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm terrace string lights
    ctx.strokeStyle = "#1F1A24";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 460);
    ctx.quadraticCurveTo(W * 0.5, 590, W, 450);
    ctx.stroke();

    for (let i = 1; i <= 7; i++) {
      const u = i / 8;
      const bx = u * W;
      const by = 458 + Math.sin(u * Math.PI) * 118;
      const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 54);
      glow.addColorStop(0, "rgba(255, 226, 146, 0.95)");
      glow.addColorStop(1, "rgba(255, 198, 96, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, 54, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden terrace railing & deck
    ctx.fillStyle = "#422E26";
    ctx.fillRect(0, floorY - 210, W, 22);
    ctx.fillStyle = "#5B3E31";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "metro_morning_rush") {
    // Crisp modern metro station platform with geometric ceramic tiles & moving train blur
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = "#1E3A5F";
    ctx.fillRect(0, 440, W, 86);

    // Subway tiled pillars scrolling cleanly
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(x + 40, 260, 88, floorY - 260);
    }

    // Yellow safety line on platform floor
    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(0, floorY + 26, W, 22);
    return;
  }

  if (sceneId === "barbershop_fresh_cut") {
    // Warm modern men's barbershop studio with large lit mirror & walnut counter
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#241D1B");
    bg.addColorStop(1, "#40312B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, floorY);

    // Tall backlit mirror frame
    ctx.fillStyle = "#F5E8D0";
    ctx.beginPath();
    ctx.roundRect(210, 420, 660, 720, 26);
    ctx.fill();
    ctx.fillStyle = "#C7D7E2";
    ctx.beginPath();
    ctx.roundRect(232, 442, 616, 676, 18);
    ctx.fill();

    // Walnut shelf & warm herringbone floor
    ctx.fillStyle = "#5A3B28";
    ctx.fillRect(140, 1175, 800, 42);
    ctx.fillStyle = "#7D563B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "cozy_winter_coat_pocket") {
    // Crisp winter European avenue with softly falling snow & warm shopfront glow
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#24344D");
    sky.addColorStop(0.65, "#6985A3");
    sky.addColorStop(1, "#D8E4EE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm amber boutique windows in background
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#3E4C5E";
      ctx.fillRect(x, 620, 320, floorY - 620);
      ctx.fillStyle = "#F7CB7C";
      ctx.fillRect(x + 42, 740, 236, 460);
    }

    // Soft snow flakes
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    for (let i = 0; i < 36; i++) {
      const sx = ((seeded01(19, i * 2) * W - tSec * 30) % W + W) % W;
      const sy = ((seeded01(19, i * 2 + 1) * floorY + tSec * (55 + (i % 4) * 18)) % floorY);
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "unboxing_courier_doorstep") {
    // Bright sunlit apartment entrance & warm wooden door — courier parcel with Preview option!
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#EFE5D8");
    bg.addColorStop(1, "#D7C4AE");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, floorY);

    // Solid oak entry door
    ctx.fillStyle = "#6F4A31";
    ctx.fillRect(280, 440, 520, floorY - 440);
    ctx.strokeStyle = "#4B301E";
    ctx.lineWidth = 10;
    ctx.strokeRect(320, 500, 440, 420);
    ctx.strokeRect(320, 960, 440, 440);

    // Brass handle & welcome mat
    ctx.fillStyle = "#E5B95C";
    ctx.beginPath();
    ctx.arc(740, 1020, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9A846F";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#5B4636";
    ctx.fillRect(300, floorY + 24, 480, 96);
    return;
  }

  // weekend_roadtrip_highway — sunlit scenic highway vista with passing mountain silhouettes
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#1E4470");
  sky.addColorStop(0.55, "#6CA6CD");
  sky.addColorStop(1, "#FCE1B4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Rolling hills
  ctx.fillStyle = "#3E6B5C";
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  for (let x = 0; x <= W; x += 120) {
    ctx.lineTo(x, floorY - 190 - Math.sin((x + cameraWorldX * 0.25) * 0.005) * 90);
  }
  ctx.lineTo(W, floorY);
  ctx.closePath();
  ctx.fill();

  // Clean asphalt road & scrolling dashed road stripe
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.fillStyle = "#F8FAFC";
  for (let x = -scroll; x < W + 360; x += 180) {
    ctx.fillRect(x, floorY + 90, 90, 14);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 8 SCENT-WORLD 2.5D MACRO BACKDROPS FOR PRODUCT REVEAL (ACT 2)
// ─────────────────────────────────────────────────────────────────────────────

export interface NurScentWorldProfile {
  slug: string;
  labelBg: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  particleColor: string;
  glowColor: string;
  vibe: "chocolate_vanilla" | "pure_silk" | "cotton_cloud" | "tropical_splash" | "ocean_ice" | "golden_amber" | "velvet_plush";
}

export const NUR_SCENT_WORLD_PROFILES: Record<string, NurScentWorldProfile> = {
  choco_musk: {
    slug: "choco_musk",
    labelBg: "Топъл Млечен Шоколад & Ванилия",
    bgTop: "#1F110B",
    bgMid: "#4C2819",
    bgBottom: "#24130D",
    particleColor: "#F6D08A",
    glowColor: "rgba(246, 189, 102, 0.42)",
    vibe: "chocolate_vanilla",
  },
  musk_al_madinah: {
    slug: "musk_al_madinah",
    labelBg: "Чиста Коприна & Утринна Светлина",
    bgTop: "#1B222C",
    bgMid: "#3E4A59",
    bgBottom: "#1E2530",
    particleColor: "#FFF5DF",
    glowColor: "rgba(255, 240, 206, 0.38)",
    vibe: "pure_silk",
  },
  white_musk: {
    slug: "white_musk",
    labelBg: "Бели Памучни Облаци & Сребърен Блясък",
    bgTop: "#1D2B3A",
    bgMid: "#47627A",
    bgBottom: "#223344",
    particleColor: "#FFFFFF",
    glowColor: "rgba(226, 242, 255, 0.44)",
    vibe: "cotton_cloud",
  },
  zahrat_hawaii: {
    slug: "zahrat_hawaii",
    labelBg: "Тропически Бриз & Слънчеви Капки",
    bgTop: "#143038",
    bgMid: "#2A7278",
    bgBottom: "#193A42",
    particleColor: "#FFE27A",
    glowColor: "rgba(255, 210, 102, 0.42)",
    vibe: "tropical_splash",
  },
  blue: {
    slug: "blue",
    labelBg: "Кристални Сини Вълни",
    bgTop: "#091A30",
    bgMid: "#194C7D",
    bgBottom: "#0B203A",
    particleColor: "#9EE7FF",
    glowColor: "rgba(120, 215, 255, 0.42)",
    vibe: "ocean_ice",
  },
  strovolos: {
    slug: "strovolos",
    labelBg: "Ледена Свежест & Цитрус",
    bgTop: "#0B2133",
    bgMid: "#1E5C75",
    bgBottom: "#0D2436",
    particleColor: "#B7F4FF",
    glowColor: "rgba(148, 236, 255, 0.42)",
    vibe: "ocean_ice",
  },
  diwan: {
    slug: "diwan",
    labelBg: "Топъл Течен Кехлибар & Златен Прах",
    bgTop: "#24130B",
    bgMid: "#6B3818",
    bgBottom: "#28140A",
    particleColor: "#FFD479",
    glowColor: "rgba(255, 194, 88, 0.45)",
    vibe: "golden_amber",
  },
  diala: {
    slug: "diala",
    labelBg: "Ориенталски Кехлибар & Меден Блясък",
    bgTop: "#281518",
    bgMid: "#70363C",
    bgBottom: "#281317",
    particleColor: "#FFCE91",
    glowColor: "rgba(255, 198, 130, 0.44)",
    vibe: "golden_amber",
  },
  velvet_rug: {
    slug: "velvet_rug",
    labelBg: "Макро Кремаво Кадифе & Златисти Ресни",
    bgTop: "#241D18",
    bgMid: "#57463A",
    bgBottom: "#261E19",
    particleColor: "#F5DEB3",
    glowColor: "rgba(245, 220, 174, 0.42)",
    vibe: "velvet_plush",
  },
};

export function resolveNurScentWorldSlug(productIdOrName: string): string {
  const s = String(productIdOrName || "").toLowerCase();
  if (/choco|шоколад/.test(s)) return "choco_musk";
  if (/madinah|медина/.test(s)) return "musk_al_madinah";
  if (/white|бял/.test(s)) return "white_musk";
  if (/hawaii|zahrat|хаваи/.test(s)) return "zahrat_hawaii";
  if (/strovolos|строволос/.test(s)) return "strovolos";
  if (/blue|син/.test(s)) return "blue";
  if (/diwan|диван/.test(s)) return "diwan";
  if (/diala|диала/.test(s)) return "diala";
  if (/rug|килим|кадиф/.test(s)) return "velvet_rug";
  return "choco_musk";
}

export function drawNurScentWorldBackdrop(
  ctx: any,
  slug: string,
  tSec: number,
  seed = 7,
): void {
  const prof = NUR_SCENT_WORLD_PROFILES[slug] || NUR_SCENT_WORLD_PROFILES.choco_musk;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, prof.bgTop);
  g.addColorStop(0.5, prof.bgMid);
  g.addColorStop(1, prof.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Center radial product stage glow
  const rg = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.48, 560);
  rg.addColorStop(0, prof.glowColor);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // Flowing scent ribbons
  ctx.save();
  ctx.strokeStyle = prof.particleColor;
  for (let r = 0; r < 4; r++) {
    ctx.globalAlpha = 0.14 + r * 0.04;
    ctx.lineWidth = 10 - r * 1.5;
    ctx.beginPath();
    const baseY = 580 + r * 220;
    for (let x = 0; x <= W; x += 60) {
      const y = baseY + Math.sin(x * 0.008 + tSec * (1.2 + r * 0.3) + r * 1.8) * 48;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Rising thematic aroma particles
  for (let i = 0; i < 26; i++) {
    const px = seeded01(seed, i * 3 + 1) * W + Math.sin(tSec * 1.2 + i) * 22;
    const py = ((seeded01(seed, i * 3 + 2) * H - tSec * (32 + (i % 5) * 14)) % H + H) % H;
    const rad = 4 + seeded01(seed, i * 3 + 3) * 12;
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(tSec * 2 + i);
    ctx.fillStyle = prof.particleColor;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
