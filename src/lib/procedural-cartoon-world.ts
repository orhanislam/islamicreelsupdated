/**
 * PROCEDURAL CARTOON WORLD — paints a unique kids-animated-film / Sabr 3D diorama /
 * SafiDeen velvet-gold background plate (1188x2112, 10% overscan) AND 4 true transparent
 * 2.5D parallax depth planes (`depth = 0.0, 0.30, 0.62, 0.95`) from a `KidsCinemaShotSpec` + seed.
 *
 * Covers ALL 44 `KidsCinemaEnvironment`s, ALL 6 `KidsCinemaStyleMode`s, ALL 9 lighting recipes,
 * and ALL 12 `KidsCinemaForegroundKind`s.
 * STRICT HALAL: 100% people-free, face-free, animal-free, bird-free, instrument-free, text-free.
 */
import type { Canvas, SKRSContext2D } from "@napi-rs/canvas";
import { createNoise2D } from "simplex-noise";
import { mulberry32 } from "./noor-atmosphere-engine";
import { hexToRgba, mixHex } from "./kids-cinema-style-bible";
import {
  KIDS_PLATE_H,
  KIDS_PLATE_W,
  type KidsCinemaForegroundKind,
  type KidsCinemaLightPoint,
  type KidsCinemaPalette,
  type KidsCinemaPlateLayout,
  type KidsCinemaShotSpec,
  type KidsCinemaStyleMode,
} from "./kids-cinema-types";

const PW = KIDS_PLATE_W;
const PH = KIDS_PLATE_H;

export const PROCEDURAL_LAYER_DEPTHS = [0.0, 0.3, 0.62, 0.95] as const;

type Ctx = SKRSContext2D;
type Rand = () => number;
type PlaneIndex = 0 | 1 | 2 | 3;

interface PaintState {
  ctx: Ctx;
  planes: [Ctx, Ctx, Ctx, Ctx];
  /** Offscreen canvas factory (for cheap low-res soft layers). */
  mk: (w: number, h: number) => Canvas;
  rand: Rand;
  noise: (x: number, y: number) => number;
  pal: KidsCinemaPalette;
  spec: KidsCinemaShotSpec;
  style: KidsCinemaStyleMode;
  styleId: string;
  envId: string;
  lightingId: string;
  horizonY: number;
  lights: KidsCinemaLightPoint[];
  moon?: { x: number; y: number; r: number };
  isNight: boolean;
  isInterior: boolean;
  isSabr: boolean;
  isSafiGold: boolean;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function onPlane(st: PaintState, idx: PlaneIndex, fn: () => void) {
  const prev = st.ctx;
  st.ctx = st.planes[idx];
  try {
    fn();
  } finally {
    st.ctx = prev;
  }
}

/**
 * Paints `draw` at reduced resolution and upscales it onto the active `st.ctx`:
 * soft depth-of-field blur at a tiny fraction of `ctx.filter = blur()`.
 */
function withSoftLayer(
  st: PaintState,
  scale: number,
  draw: (ctx: Ctx) => void,
  composite: GlobalCompositeOperation = "source-over",
) {
  const w = Math.max(8, Math.round(PW * scale));
  const h = Math.max(8, Math.round(PH * scale));
  const off = st.mk(w, h);
  const octx = off.getContext("2d");
  octx.scale(scale, scale);
  const main = st.ctx;
  st.ctx = octx;
  try {
    draw(octx);
  } finally {
    st.ctx = main;
  }
  main.save();
  main.globalCompositeOperation = composite;
  main.imageSmoothingEnabled = true;
  main.drawImage(off, 0, 0, PW, PH);
  main.restore();
}

function addLight(st: PaintState, x: number, y: number, r: number, warm = true) {
  st.lights.push({
    x01: Math.max(0, Math.min(1, x / PW)),
    y01: Math.max(0, Math.min(1, y / PH)),
    r01: Math.max(0.01, Math.min(0.35, r / PW)),
    warm,
  });
}

function adaptPaletteForStyle(
  pal: KidsCinemaPalette,
  styleId: string,
  envId: string,
): KidsCinemaPalette {
  if (styleId === "safideen_velvet_gold" || envId.startsWith("safideen_")) {
    return {
      skyTop: mixHex(pal.skyTop, "#050914", 0.72),
      skyMid: mixHex(pal.skyMid, "#0C162C", 0.68),
      horizon: mixHex(pal.horizon, "#1D2F52", 0.52),
      far: mixHex(pal.far, "#13203B", 0.62),
      mid: mixHex(pal.mid, "#0B1326", 0.66),
      near: mixHex(pal.near, "#050811", 0.75),
      light: mixHex(pal.light, "#F6DF9E", 0.65),
      accent: mixHex(pal.accent, "#E5B95C", 0.72),
    };
  }
  if (styleId === "sabr_3d_diorama" || envId.startsWith("sabr_")) {
    return {
      skyTop: mixHex(pal.skyTop, "#141D32", 0.28),
      skyMid: mixHex(pal.skyMid, "#283858", 0.22),
      horizon: mixHex(pal.horizon, "#E8A962", 0.25),
      far: mixHex(pal.far, "#3D4B68", 0.2),
      mid: mixHex(pal.mid, "#2E2630", 0.18),
      near: mixHex(pal.near, "#17121A", 0.28),
      light: mixHex(pal.light, "#FFD484", 0.48),
      accent: mixHex(pal.accent, "#F3B659", 0.45),
    };
  }
  return pal;
}

const INTERIOR_ENVS = new Set<string>([
  "masjid_interior",
  "home_interior",
  "library_study",
  "scroll_and_ink_desk",
  "sabr_moonlit_prayer_room",
  "sabr_mushaf_lectern_noor",
  "safideen_champagne_spotlight_arch",
  "observatory_dome_stars",
]);

// ---------------------------------------------------------------------------
// Plane 0: Sky, interior backdrop, celestial, clouds
// ---------------------------------------------------------------------------
function paintSkyBackdrop(st: PaintState) {
  const { ctx, pal, horizonY, isSafiGold } = st;
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  const h01 = Math.max(0.25, Math.min(0.85, horizonY / PH));
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(h01 * 0.58, pal.skyMid);
  g.addColorStop(h01, pal.horizon);
  g.addColorStop(Math.min(0.99, h01 + 0.14), mixHex(pal.far, pal.mid, 0.5));
  g.addColorStop(1, pal.near);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);

  if (isSafiGold) {
    // Soft radial champagne horizon glow behind velvet layers
    const rg = ctx.createRadialGradient(PW * 0.5, horizonY, 20, PW * 0.5, horizonY, PW * 0.72);
    rg.addColorStop(0, hexToRgba(pal.light, 0.22));
    rg.addColorStop(0.5, hexToRgba(pal.accent, 0.08));
    rg.addColorStop(1, hexToRgba(pal.light, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, PW, PH);
  }
}

function paintInteriorBackdrop(st: PaintState) {
  const { ctx, pal, horizonY } = st;
  const wg = ctx.createLinearGradient(0, 0, 0, PH);
  const f01 = Math.max(0.35, Math.min(0.85, horizonY / PH));
  wg.addColorStop(0, mixHex(pal.skyTop, pal.near, 0.35));
  wg.addColorStop(f01 * 0.7, mixHex(pal.skyMid, pal.mid, 0.35));
  wg.addColorStop(f01, mixHex(pal.horizon, pal.mid, 0.45));
  wg.addColorStop(1, mixHex(pal.near, "#050508", 0.4));
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, PW, PH);
}

function paintStars(st: PaintState) {
  const { ctx, rand, horizonY, isSafiGold, pal } = st;
  const n = isSafiGold ? 190 + Math.floor(rand() * 110) : 140 + Math.floor(rand() * 120);
  for (let i = 0; i < n; i++) {
    const x = rand() * PW;
    const y = Math.pow(rand(), 1.4) * horizonY * 0.88;
    const r = rand() < 0.09 ? 2.1 + rand() * 1.6 : 0.7 + rand() * 1.2;
    const col = isSafiGold ? mixHex(pal.light, "#FFF8E4", 0.5) : "#FFF8E6";
    ctx.fillStyle = hexToRgba(col, 0.35 + rand() * 0.62);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (isSafiGold && rand() < 0.05) {
      // Crisp 4-point star sparkle
      ctx.strokeStyle = hexToRgba(pal.light, 0.65);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - r * 3.4, y);
      ctx.lineTo(x + r * 3.4, y);
      ctx.moveTo(x, y - r * 3.4);
      ctx.lineTo(x, y + r * 3.4);
      ctx.stroke();
    }
  }
  if (
    st.envId === "night_sky_open" ||
    st.envId === "starlit_caravan_trail" ||
    st.envId === "observatory_dome_stars" ||
    rand() < 0.35
  ) {
    ctx.save();
    ctx.translate(PW * (0.3 + rand() * 0.4), horizonY * 0.35);
    ctx.rotate(-0.5 + rand() * 1.0);
    const g = ctx.createLinearGradient(0, -110, 0, 110);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, isSafiGold ? hexToRgba(pal.light, 0.14) : "rgba(220,210,255,0.13)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-PW, -110, PW * 2, 220);
    ctx.restore();
  }
}

function paintMoon(st: PaintState, customPos?: { x: number; y: number; r: number }) {
  const { ctx, rand, pal, horizonY } = st;
  const left = rand() < 0.5;
  const r = customPos?.r ?? (st.isSafiGold ? 78 + rand() * 48 : 62 + rand() * 46);
  const x = customPos?.x ?? (left ? PW * (0.18 + rand() * 0.14) : PW * (0.68 + rand() * 0.14));
  const y = customPos?.y ?? horizonY * (0.13 + rand() * 0.16);
  const moonCol = st.isSafiGold ? mixHex(pal.light, "#FFE9A8", 0.55) : mixHex(pal.light, "#FFF6DA", 0.6);
  for (const [rr, a] of [
    [r * 3.8, st.isSafiGold ? 0.16 : 0.1],
    [r * 2.1, st.isSafiGold ? 0.26 : 0.18],
  ] as const) {
    const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, rr);
    g.addColorStop(0, hexToRgba(moonCol, a));
    g.addColorStop(1, hexToRgba(moonCol, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  const size = Math.ceil(r * 2 + 12);
  const moonLayer = st.mk(size, size);
  const mctx = moonLayer.getContext("2d");
  const c = size / 2;
  mctx.fillStyle = moonCol;
  mctx.beginPath();
  mctx.arc(c, c, r, 0, Math.PI * 2);
  mctx.fill();
  mctx.globalCompositeOperation = "destination-out";
  mctx.beginPath();
  mctx.arc(c + (left ? r * 0.42 : -r * 0.42), c - r * 0.18, r * 0.9, 0, Math.PI * 2);
  mctx.fill();
  ctx.drawImage(moonLayer, x - c, y - c);
  st.moon = { x, y, r };
}

function paintSun(st: PaintState) {
  const { ctx, rand, pal, horizonY, spec } = st;
  const low =
    spec.timeOfDay === "golden_hour" || spec.timeOfDay === "maghrib" || spec.timeOfDay === "fajr";
  const x = PW * (0.25 + rand() * 0.5);
  const y = low ? horizonY - 40 - rand() * 120 : horizonY * (0.18 + rand() * 0.12);
  const r = low ? 90 + rand() * 50 : 55 + rand() * 25;
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 5);
  g.addColorStop(0, hexToRgba(pal.light, 0.85));
  g.addColorStop(0.25, hexToRgba(pal.light, 0.3));
  g.addColorStop(1, hexToRgba(pal.light, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, horizonY + 200);
  ctx.fillStyle = mixHex(pal.light, "#FFFFFF", 0.5);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  addLight(st, x, y, r * 2.2, true);
}

function paintCloudCluster(st: PaintState, cx: number, cy: number, w: number, alpha: number) {
  const { ctx, rand, pal, isNight } = st;
  const lit = isNight ? mixHex(pal.skyMid, pal.light, 0.22) : mixHex(pal.light, "#FFFFFF", 0.35);
  const shade = mixHex(pal.skyMid, pal.far, 0.3);
  const puffs = 6 + Math.floor(rand() * 6);
  const baseY = cy + w * 0.06;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - w, cy - w, w * 2, baseY - (cy - w));
  ctx.clip();
  ctx.beginPath();
  for (let i = 0; i < puffs; i++) {
    const t = i / (puffs - 1);
    const px = cx + (t - 0.5) * w * 0.95 + (rand() - 0.5) * w * 0.08;
    const hump = Math.sin(t * Math.PI);
    const pr = w * (0.09 + hump * 0.11 + rand() * 0.05);
    const py = baseY - pr * (0.55 + hump * 0.5);
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  const g = ctx.createLinearGradient(0, cy - w * 0.3, 0, baseY);
  g.addColorStop(0, hexToRgba(lit, alpha));
  g.addColorStop(1, hexToRgba(shade, alpha * 0.9));
  ctx.fillStyle = g;
  ctx.fill("nonzero");
  ctx.restore();
}

function paintClouds(st: PaintState) {
  const { rand, spec, horizonY, styleId } = st;
  if (styleId === "safideen_velvet_gold") return;
  const heavy =
    spec.weather === "storm" ||
    spec.weather === "light_rain" ||
    spec.weather === "drizzle_mist" ||
    st.envId === "akhirah_plain";
  const count =
    styleId === "flat_vector_safideen"
      ? 2 + Math.floor(rand() * 2)
      : heavy
        ? 6 + Math.floor(rand() * 3)
        : 2 + Math.floor(rand() * 3);
  for (let i = 0; i < count; i++) {
    const cy = horizonY * (heavy ? 0.12 + rand() * 0.6 : 0.35 + rand() * 0.45);
    paintCloudCluster(
      st,
      rand() * PW,
      cy,
      300 + rand() * 360,
      (heavy ? 0.8 : 0.5 + rand() * 0.3) * (st.isNight ? 0.75 : 1),
    );
  }
}

// ---------------------------------------------------------------------------
// Terrain & architectural primitives
// ---------------------------------------------------------------------------
function paintRidge(
  st: PaintState,
  baseY: number,
  amp: number,
  freq: number,
  color: string,
  seedOff: number,
  sharp = false,
  rimColor?: string,
) {
  const { ctx, noise } = st;
  const pts: Array<[number, number]> = [];
  for (let x = 0; x <= PW; x += 12) {
    let n = noise(x * freq, seedOff) * 0.65 + noise(x * freq * 2.3, seedOff + 7) * 0.35;
    if (sharp) {
      n =
        1 -
        Math.abs(noise(x * freq * 0.6, seedOff)) * 1.6 +
        noise(x * freq * 3, seedOff + 3) * 0.12;
    }
    pts.push([x, baseY - (n * 0.5 + 0.5) * amp]);
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, PH);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(PW, PH);
  ctx.closePath();
  ctx.fill();

  if (rimColor || st.isSafiGold || st.isSabr) {
    const strokeCol =
      rimColor ||
      (st.isSafiGold ? hexToRgba(st.pal.accent, 0.72) : hexToRgba(st.pal.light, 0.28));
    ctx.save();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = st.isSafiGold ? 2.4 : 3.2;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();
  }
}

function paintHaze(st: PaintState, y: number, h: number, alpha: number) {
  const { ctx, pal } = st;
  const g = ctx.createLinearGradient(0, y - h, 0, y + h);
  g.addColorStop(0, hexToRgba(pal.horizon, 0));
  g.addColorStop(0.5, hexToRgba(pal.horizon, alpha));
  g.addColorStop(1, hexToRgba(pal.horizon, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, y - h, PW, h * 2);
}

function paintGround(st: PaintState, color: string, toColor: string, startY?: number) {
  const { ctx, horizonY } = st;
  const y0 = startY ?? horizonY;
  const g = ctx.createLinearGradient(0, y0, 0, PH);
  g.addColorStop(0, color);
  g.addColorStop(1, toColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, PW, PH - y0);
}

function domePath(ctx: Ctx, cx: number, baseY: number, w: number, h: number, onion: number) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.bezierCurveTo(
    cx - w / 2 - w * onion * 0.25,
    baseY - h * 0.55,
    cx - w * 0.12,
    baseY - h * 0.9,
    cx,
    baseY - h,
  );
  ctx.bezierCurveTo(
    cx + w * 0.12,
    baseY - h * 0.9,
    cx + w / 2 + w * onion * 0.25,
    baseY - h * 0.55,
    cx + w / 2,
    baseY,
  );
  ctx.closePath();
}

function pointedArchPath(ctx: Ctx, x: number, y: number, w: number, h: number, append = false) {
  const spring = y + h * 0.42;
  if (!append) ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, spring);
  ctx.quadraticCurveTo(x, y + h * 0.08, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y + h * 0.08, x + w, spring);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function paintFinial(ctx: Ctx, x: number, topY: number, color: string, size: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.18);
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(x, topY - size * 1.4);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, topY - size * 1.9, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function paintMinaret(
  st: PaintState,
  x: number,
  baseY: number,
  h: number,
  w: number,
  color: string,
  lit: string,
) {
  const { ctx, rand } = st;
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, baseY - h, w, h);
  if (st.isSafiGold || st.isSabr) {
    ctx.strokeStyle = hexToRgba(lit, st.isSafiGold ? 0.78 : 0.36);
    ctx.lineWidth = st.isSafiGold ? 2.2 : 2;
    ctx.strokeRect(x - w / 2, baseY - h, w, h);
  }
  const balconies = 1 + Math.floor(rand() * 2);
  for (let b = 0; b < balconies; b++) {
    const by = baseY - h * (0.55 + b * 0.22);
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.85, by, w * 1.7, Math.max(6, w * 0.22));
    if (st.isSafiGold) {
      ctx.fillStyle = hexToRgba(lit, 0.7);
      ctx.fillRect(x - w * 0.85, by, w * 1.7, 2.5);
    }
  }
  ctx.fillStyle = color;
  const cone = rand() < 0.5;
  if (cone) {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.6, baseY - h);
    ctx.lineTo(x, baseY - h - w * 2.6);
    ctx.lineTo(x + w * 0.6, baseY - h);
    ctx.closePath();
  } else {
    domePath(ctx, x, baseY - h, w * 1.2, w * 1.4, 0.6);
  }
  ctx.fill();
  if (st.isSafiGold) {
    ctx.strokeStyle = hexToRgba(lit, 0.8);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  paintFinial(ctx, x, baseY - h - w * (cone ? 2.6 : 1.4), lit, w * 0.35);
}

function paintHouse(
  st: PaintState,
  x: number,
  baseY: number,
  w: number,
  h: number,
  color: string,
  windowCol: string,
  litProb: number,
) {
  const { ctx, rand } = st;
  const r = Math.min(14, w * 0.08);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - h + r);
  ctx.quadraticCurveTo(x, baseY - h, x + r, baseY - h);
  ctx.lineTo(x + w - r, baseY - h);
  ctx.quadraticCurveTo(x + w, baseY - h, x + w, baseY - h + r);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();
  if (st.isSabr || st.isSafiGold) {
    ctx.strokeStyle = hexToRgba(st.pal.light, st.isSafiGold ? 0.55 : 0.25);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (rand() < 0.4) {
    ctx.fillStyle = color;
    for (let px = x + 6; px < x + w - 10; px += 18) ctx.fillRect(px, baseY - h - 8, 9, 8);
  }
  const cols = Math.max(1, Math.floor(w / 46));
  const rows = Math.max(1, Math.floor(h / 70));
  for (let cx = 0; cx < cols; cx++) {
    for (let ry = 0; ry < rows; ry++) {
      if (rand() > 0.58) continue;
      const wx = x + (cx + 0.5) * (w / cols) - 8;
      const wy = baseY - h + 26 + ry * 64;
      if (wy > baseY - 30) continue;
      const lit = rand() < litProb;
      ctx.fillStyle = lit ? windowCol : mixHex(color, "#000000", 0.25);
      pointedArchPath(ctx, wx, wy, 16, 26);
      ctx.fill();
      if (lit) addLight(st, wx + 8, wy + 14, 26, true);
    }
  }
}

function paintMasjid(
  st: PaintState,
  cx: number,
  baseY: number,
  scale: number,
  color: string,
  accent: string,
  litWindows: boolean,
) {
  const { ctx, rand, pal } = st;
  const bodyW = 300 * scale;
  const bodyH = 150 * scale;
  ctx.fillStyle = color;
  ctx.fillRect(cx - bodyW / 2, baseY - bodyH, bodyW, bodyH);
  if (st.isSafiGold || st.isSabr) {
    ctx.strokeStyle = hexToRgba(accent, st.isSafiGold ? 0.78 : 0.35);
    ctx.lineWidth = 2.4;
    ctx.strokeRect(cx - bodyW / 2, baseY - bodyH, bodyW, bodyH);
  }
  const drumW = bodyW * (0.42 + rand() * 0.12);
  const drumH = 34 * scale;
  ctx.fillRect(cx - drumW / 2, baseY - bodyH - drumH, drumW, drumH);
  const domeH = drumW * (0.75 + rand() * 0.35);
  domePath(ctx, cx, baseY - bodyH - drumH, drumW * 1.08, domeH, 0.3 + rand() * 0.6);
  const dg = ctx.createLinearGradient(cx - drumW / 2, 0, cx + drumW / 2, 0);
  dg.addColorStop(0, mixHex(color, pal.light, st.isSabr ? 0.38 : 0.25));
  dg.addColorStop(1, color);
  ctx.fillStyle = dg;
  ctx.fill();
  if (st.isSafiGold || st.isSabr) {
    ctx.strokeStyle = hexToRgba(accent, st.isSafiGold ? 0.88 : 0.42);
    ctx.lineWidth = st.isSafiGold ? 2.8 : 2.2;
    ctx.stroke();
  }
  paintFinial(ctx, cx, baseY - bodyH - drumH - domeH, accent, 9 * scale);
  if (rand() < 0.75) {
    for (const s of [-1, 1]) {
      const sx = cx + s * bodyW * 0.33;
      ctx.fillStyle = color;
      domePath(ctx, sx, baseY - bodyH, bodyW * 0.2, bodyW * 0.16, 0.3);
      ctx.fill();
      if (st.isSafiGold) {
        ctx.strokeStyle = hexToRgba(accent, 0.75);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  const minarets = rand() < 0.65 ? 2 : 1;
  const mh = (380 + rand() * 180) * scale;
  for (let m = 0; m < minarets; m++) {
    const side = minarets === 1 ? (rand() < 0.5 ? -1 : 1) : m === 0 ? -1 : 1;
    paintMinaret(st, cx + side * (bodyW / 2 + 26 * scale), baseY, mh, 26 * scale, color, accent);
  }
  const doorW = 54 * scale;
  ctx.fillStyle = litWindows ? pal.light : mixHex(color, "#000000", 0.35);
  pointedArchPath(ctx, cx - doorW / 2, baseY - 96 * scale, doorW, 96 * scale);
  ctx.fill();
  if (litWindows) addLight(st, cx, baseY - 50 * scale, 70 * scale, true);
  for (const s of [-1, 1]) {
    for (let k = 1; k <= 2; k++) {
      const wx = cx + s * (doorW / 2 + k * 40 * scale) - 11 * scale;
      ctx.fillStyle = litWindows && rand() < 0.8 ? pal.light : mixHex(color, "#000000", 0.3);
      pointedArchPath(ctx, wx, baseY - 110 * scale, 22 * scale, 46 * scale);
      ctx.fill();
    }
  }
}

function paintSkyline(
  st: PaintState,
  baseY: number,
  color: string,
  density: number,
  withMasjid: boolean,
  litProb: number,
) {
  const { rand, pal } = st;
  let x = -40;
  const masjidAt = withMasjid ? PW * (0.38 + rand() * 0.24) : -9999;
  let masjidDone = false;
  while (x < PW + 40) {
    if (!masjidDone && x > masjidAt - 220) {
      paintMasjid(st, masjidAt, baseY, 0.75 + rand() * 0.35, color, pal.accent, litProb > 0.2);
      masjidDone = true;
      x = masjidAt + 180;
      continue;
    }
    const w = 70 + rand() * 120;
    const h = (60 + rand() * 140) * density;
    paintHouse(st, x, baseY, w, h, color, pal.light, litProb);
    if (rand() < 0.18) {
      st.ctx.fillStyle = color;
      domePath(st.ctx, x + w / 2, baseY - h, w * 0.5, w * 0.4, 0.4);
      st.ctx.fill();
    }
    x += w + rand() * 10;
  }
}

// ---------------------------------------------------------------------------
// Nature & still-life props (100% Halal — plants, rocks, lamps, books, water)
// ---------------------------------------------------------------------------
function paintPalm(st: PaintState, x: number, baseY: number, h: number, color: string, withDates = false) {
  const { ctx, rand, pal } = st;
  const lean = (rand() - 0.5) * h * 0.35;
  const topX = x + lean;
  const topY = baseY - h;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(6, h * 0.045);
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.2, baseY - h * 0.5, topX, topY);
  ctx.stroke();
  if (withDates) {
    ctx.fillStyle = mixHex(pal.light, "#D88928", 0.55);
    for (const s of [-1, 1]) {
      for (let d = 0; d < 7; d++) {
        ctx.beginPath();
        ctx.arc(topX + s * (12 + d * 3), topY + 12 + d * 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.fillStyle = color;
  const fronds = 6 + Math.floor(rand() * 4);
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i / (fronds - 1) - 0.5) * Math.PI * 1.5 + (rand() - 0.5) * 0.2;
    const len = h * (0.32 + rand() * 0.14);
    const ex = topX + Math.cos(a) * len;
    const ey = topY + Math.sin(a) * len + len * 0.35;
    const mx = topX + Math.cos(a) * len * 0.5;
    const my = topY + Math.sin(a) * len * 0.5 - len * 0.12;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(mx - 10, my - 14, ex, ey);
    ctx.quadraticCurveTo(mx + 10, my + 14, topX, topY);
    ctx.fill();
  }
}

function paintRoundTree(
  st: PaintState,
  x: number,
  baseY: number,
  h: number,
  leaf: string,
  blossom?: string,
) {
  const { ctx, rand } = st;
  ctx.fillStyle = mixHex(leaf, "#2a1a10", 0.6);
  ctx.fillRect(x - h * 0.035, baseY - h * 0.45, h * 0.07, h * 0.45);
  for (let i = 0; i < 6; i++) {
    const px = x + (rand() - 0.5) * h * 0.5;
    const py = baseY - h * 0.55 - rand() * h * 0.35;
    const r = h * (0.16 + rand() * 0.1);
    const g = ctx.createRadialGradient(px - r * 0.3, py - r * 0.4, r * 0.1, px, py, r);
    g.addColorStop(0, mixHex(leaf, st.isSabr ? st.pal.light : "#FFFFFF", 0.25));
    g.addColorStop(1, leaf);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (blossom) {
    ctx.fillStyle = blossom;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.arc(
        x + (rand() - 0.5) * h * 0.7,
        baseY - h * 0.5 - rand() * h * 0.45,
        3 + rand() * 4,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
}

function paintPineTree(st: PaintState, x: number, baseY: number, h: number, color: string, snowCol?: string) {
  const { ctx } = st;
  ctx.fillStyle = mixHex(color, "#1c120c", 0.55);
  ctx.fillRect(x - h * 0.03, baseY - h * 0.22, h * 0.06, h * 0.22);
  for (let t = 0; t < 4; t++) {
    const ty = baseY - h * (0.18 + t * 0.2);
    const tw = h * (0.38 - t * 0.07);
    const th = h * 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, ty);
    ctx.lineTo(x, ty - th);
    ctx.lineTo(x + tw / 2, ty);
    ctx.closePath();
    ctx.fill();
    if (snowCol) {
      ctx.fillStyle = snowCol;
      ctx.beginPath();
      ctx.moveTo(x - tw * 0.3, ty - th * 0.42);
      ctx.lineTo(x, ty - th);
      ctx.lineTo(x + tw * 0.3, ty - th * 0.42);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function paintCypress(st: PaintState, x: number, baseY: number, h: number, color: string) {
  const { ctx } = st;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY - h);
  ctx.bezierCurveTo(x + h * 0.14, baseY - h * 0.55, x + h * 0.12, baseY - h * 0.15, x + h * 0.04, baseY);
  ctx.lineTo(x - h * 0.04, baseY);
  ctx.bezierCurveTo(x - h * 0.12, baseY - h * 0.15, x - h * 0.14, baseY - h * 0.55, x, baseY - h);
  ctx.closePath();
  ctx.fill();
}

function paintBareTree(st: PaintState, x: number, baseY: number, h: number, color: string) {
  const { ctx, rand } = st;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  const branch = (bx: number, by: number, len: number, ang: number, width: number, depth: number) => {
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (depth <= 0) return;
    const kids = 2 + (rand() < 0.3 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      branch(
        ex,
        ey,
        len * (0.6 + rand() * 0.15),
        ang + (rand() - 0.5) * 1.1,
        width * 0.62,
        depth - 1,
      );
    }
  };
  branch(x, baseY, h * 0.35, -Math.PI / 2 + (rand() - 0.5) * 0.2, Math.max(8, h * 0.05), 5);
}

function paintLantern(st: PaintState, x: number, y: number, size: number, color: string) {
  const { ctx, pal } = st;
  const brassDark = mixHex(color, "#3A240E", 0.55);
  const brassBright = mixHex(color, "#FDE69A", 0.45);
  const glassCore = mixHex(pal.light, "#FFFBE6", 0.55);

  ctx.save();
  // Suspension chain & top brass ring
  ctx.strokeStyle = brassDark;
  ctx.lineWidth = Math.max(2, size * 0.12);
  ctx.beginPath();
  ctx.moveTo(x, y - size * 2.1);
  ctx.lineTo(x, y - size * 1.15);
  ctx.stroke();
  ctx.strokeStyle = brassBright;
  ctx.lineWidth = Math.max(1.6, size * 0.09);
  ctx.beginPath();
  ctx.arc(x, y - size * 1.12, size * 0.18, 0, Math.PI * 2);
  ctx.stroke();

  // Multi-stop warm optical halo behind lantern
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const g = ctx.createRadialGradient(x, y, size * 0.15, x, y, size * 5.2);
  g.addColorStop(0, hexToRgba(glassCore, 0.72));
  g.addColorStop(0.28, hexToRgba(pal.light, 0.36));
  g.addColorStop(0.65, hexToRgba(pal.accent, 0.12));
  g.addColorStop(1, hexToRgba(pal.light, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, size * 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sculpted brass cupola dome
  const brassG = ctx.createLinearGradient(x - size * 0.75, y, x + size * 0.75, y);
  brassG.addColorStop(0, brassDark);
  brassG.addColorStop(0.42, brassBright);
  brassG.addColorStop(1, brassDark);
  ctx.fillStyle = brassG;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.62, y - size * 0.56);
  ctx.quadraticCurveTo(x - size * 0.48, y - size * 0.96, x, y - size * 1.05);
  ctx.quadraticCurveTo(x + size * 0.48, y - size * 0.96, x + size * 0.62, y - size * 0.56);
  ctx.closePath();
  ctx.fill();

  // Tapered amber-glass chamber with bright inner flame core
  const glassG = ctx.createRadialGradient(x, y + size * 0.05, size * 0.06, x, y + size * 0.05, size * 0.78);
  glassG.addColorStop(0, "#FFFFFF");
  glassG.addColorStop(0.38, glassCore);
  glassG.addColorStop(0.82, mixHex(pal.light, "#E69A28", 0.45));
  glassG.addColorStop(1, brassDark);
  ctx.fillStyle = glassG;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.58, y - size * 0.52);
  ctx.lineTo(x + size * 0.58, y - size * 0.52);
  ctx.lineTo(x + size * 0.44, y + size * 0.56);
  ctx.lineTo(x - size * 0.44, y + size * 0.56);
  ctx.closePath();
  ctx.fill();

  // Ornamental brass ribs & upper/lower collars + pointed finial drop
  ctx.strokeStyle = brassDark;
  ctx.lineWidth = Math.max(1.5, size * 0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - size * 0.2, y - size * 0.52);
  ctx.lineTo(x - size * 0.15, y + size * 0.56);
  ctx.moveTo(x + size * 0.2, y - size * 0.52);
  ctx.lineTo(x + size * 0.15, y + size * 0.56);
  ctx.stroke();

  ctx.fillStyle = brassG;
  ctx.fillRect(x - size * 0.68, y - size * 0.58, size * 1.36, size * 0.12);
  ctx.fillRect(x - size * 0.52, y + size * 0.54, size * 1.04, size * 0.12);
  ctx.beginPath();
  ctx.moveTo(x - size * 0.34, y + size * 0.66);
  ctx.lineTo(x, y + size * 1.06);
  ctx.lineTo(x + size * 0.34, y + size * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  addLight(st, x, y, size * 3.8, true);
}

function paintRahlWithClosedBook(
  st: PaintState,
  cx: number,
  baseY: number,
  scale: number,
  glowNoor = false,
) {
  const { ctx, pal } = st;
  const wood = mixHex(pal.near, "#5B3820", 0.55);
  const gold = mixHex(pal.accent, "#F4CF7B", 0.55);
  if (glowNoor) {
    const g = ctx.createRadialGradient(cx, baseY - 90 * scale, 8, cx, baseY - 90 * scale, 260 * scale);
    g.addColorStop(0, hexToRgba(pal.light, 0.78));
    g.addColorStop(0.4, hexToRgba(pal.accent, 0.25));
    g.addColorStop(1, hexToRgba(pal.light, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, baseY - 90 * scale, 260 * scale, 0, Math.PI * 2);
    ctx.fill();
    addLight(st, cx, baseY - 95 * scale, 140 * scale, true);
  }
  // X-shaped wooden rahl lectern
  ctx.strokeStyle = wood;
  ctx.lineWidth = 14 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 72 * scale, baseY);
  ctx.lineTo(cx + 62 * scale, baseY - 110 * scale);
  ctx.moveTo(cx + 72 * scale, baseY);
  ctx.lineTo(cx - 62 * scale, baseY - 110 * scale);
  ctx.stroke();
  // Closed ornate leather-and-gold volume resting on the cradle (zero text/letters)
  ctx.fillStyle = mixHex("#184A3A", pal.mid, 0.28);
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 72 * scale);
  ctx.lineTo(cx - 78 * scale, baseY - 118 * scale);
  ctx.lineTo(cx - 70 * scale, baseY - 134 * scale);
  ctx.lineTo(cx, baseY - 90 * scale);
  ctx.lineTo(cx + 70 * scale, baseY - 134 * scale);
  ctx.lineTo(cx + 78 * scale, baseY - 118 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3 * scale;
  ctx.stroke();
}

function paintGate(st: PaintState, cx: number, baseY: number, scale: number) {
  const { ctx, pal } = st;
  const w = 240 * scale;
  const h = 420 * scale;
  const glow = ctx.createRadialGradient(cx, baseY - h * 0.5, 10, cx, baseY - h * 0.5, h * 1.3);
  glow.addColorStop(0, hexToRgba(pal.light, 0.78));
  glow.addColorStop(1, hexToRgba(pal.light, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(cx - h * 1.3, baseY - h * 1.8, h * 2.6, h * 2.6);
  ctx.fillStyle = mixHex(pal.accent, pal.near, 0.28);
  pointedArchPath(
    ctx,
    cx - w / 2 - 22 * scale,
    baseY - h - 22 * scale,
    w + 44 * scale,
    h + 22 * scale,
  );
  ctx.fill();
  if (st.isSafiGold || st.isSabr) {
    ctx.strokeStyle = hexToRgba(pal.accent, 0.85);
    ctx.lineWidth = 3 * scale;
    ctx.stroke();
  }
  ctx.fillStyle = mixHex(pal.light, "#FFFFFF", 0.52);
  pointedArchPath(ctx, cx - w / 2, baseY - h, w, h);
  ctx.fill();
  addLight(st, cx, baseY - h * 0.5, w, true);
}

// ---------------------------------------------------------------------------
// Far-horizon helper on Plane 1
// ---------------------------------------------------------------------------
function paintOutdoorFarPlane(
  st: PaintState,
  opts: { mountains?: boolean; sharp?: boolean; snowCaps?: boolean } = {},
) {
  onPlane(st, 1, () => {
    const { pal, horizonY, rand, ctx } = st;
    if (opts.mountains !== false) {
      paintRidge(
        st,
        horizonY - 38,
        180 + rand() * 160,
        0.0024 + rand() * 0.001,
        mixHex(pal.far, pal.horizon, 0.45),
        rand() * 100,
        opts.sharp,
      );
      if (opts.snowCaps) {
        paintRidge(
          st,
          horizonY - 125,
          95 + rand() * 55,
          0.0026,
          mixHex("#EEF6FF", pal.light, 0.25),
          rand() * 50 + 12,
          true,
        );
      }
      paintHaze(st, horizonY - 56, 85, 0.32);
      paintRidge(
        st,
        horizonY + 12,
        118 + rand() * 96,
        0.0038,
        mixHex(pal.far, pal.mid, 0.32),
        rand() * 100,
        opts.sharp,
      );
    } else {
      // Subtle horizon ridge so Plane 1 always carries real parallax depth
      paintRidge(
        st,
        horizonY + 6,
        46 + rand() * 34,
        0.0022,
        mixHex(pal.far, pal.horizon, 0.48),
        rand() * 100,
      );
      ctx.fillStyle = hexToRgba(pal.horizon, 0.16);
      ctx.fillRect(0, horizonY - 30, PW, 70);
    }
  });
}

function paintInteriorFarArches(st: PaintState, opts?: { singleHeroWindow?: boolean }) {
  onPlane(st, 1, () => {
    const { ctx, pal, rand } = st;
    const floorY = st.horizonY;
    const bandY = floorY * (0.4 + rand() * 0.06);
    // Wall panel & geometric frieze
    ctx.fillStyle = hexToRgba(mixHex(pal.near, pal.mid, 0.4), 0.72);
    ctx.fillRect(0, bandY - 40, PW, floorY - bandY + 60);
    ctx.fillStyle = hexToRgba(pal.accent, 0.24);
    ctx.fillRect(0, bandY, PW, 26);
    for (let x = 0; x < PW; x += 52) {
      ctx.save();
      ctx.translate(x + 26, bandY + 13);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = hexToRgba(pal.accent, 0.42);
      ctx.lineWidth = 2;
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.restore();
    }
    const archCount = opts?.singleHeroWindow ? 1 : 3 + Math.floor(rand() * 2);
    const skyIn = st.isNight
      ? mixHex(pal.skyTop, "#182B4D", 0.48)
      : mixHex(pal.light, pal.skyMid, 0.42);
    for (let i = 0; i < archCount; i++) {
      const aw = opts?.singleHeroWindow ? PW * 0.42 : (PW / (archCount + 0.6)) * 0.76;
      const ax = opts?.singleHeroWindow
        ? (PW - aw) / 2
        : (PW / (archCount + 0.6)) * (0.3 + i + 0.12);
      const ay = opts?.singleHeroWindow ? floorY * 0.2 : bandY + 56;
      const ah = floorY - ay - 28;
      ctx.fillStyle = mixHex(pal.near, pal.mid, 0.25);
      pointedArchPath(ctx, ax - 12, ay - 12, aw + 24, ah + 12);
      ctx.fill();
      ctx.fillStyle = skyIn;
      pointedArchPath(ctx, ax, ay, aw, ah);
      ctx.fill();
      if (opts?.singleHeroWindow && st.isNight) {
        paintMoon(st, { x: ax + aw * 0.56, y: ay + ah * 0.28, r: 34 });
      }
      ctx.save();
      pointedArchPath(ctx, ax, ay, aw, ah);
      ctx.clip();
      ctx.strokeStyle = hexToRgba(pal.near, 0.52);
      ctx.lineWidth = 3;
      const step = opts?.singleHeroWindow ? 48 : 24 + rand() * 10;
      for (let d = -ah; d < aw + ah; d += step) {
        ctx.beginPath();
        ctx.moveTo(ax + d, ay);
        ctx.lineTo(ax + d - ah, ay + ah);
        ctx.moveTo(ax + d, ay);
        ctx.lineTo(ax + d + ah, ay + ah);
        ctx.stroke();
      }
      ctx.restore();
      addLight(st, ax + aw / 2, ay + ah * 0.42, aw * 0.48, !st.isNight);
    }
  });
}

// ---------------------------------------------------------------------------
// Dedicated painters for ALL 44 Environments (Planes 1 & 2)
// ---------------------------------------------------------------------------
function paintDesertScene(st: PaintState, opts?: { caravanTrail?: boolean; starburst?: boolean; well?: boolean }) {
  paintOutdoorFarPlane(st, { mountains: !opts?.starburst && st.rand() < 0.55 });
  if (opts?.starburst) {
    onPlane(st, 1, () => {
      const { ctx, pal, horizonY } = st;
      const cx = PW * 0.5;
      const cy = horizonY - 10;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 18; r++) {
        const ang = -Math.PI + (r / 17) * Math.PI;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang + Math.PI / 2);
        const g = ctx.createLinearGradient(0, 0, 0, -PW * 0.95);
        g.addColorStop(0, hexToRgba(pal.light, 0.34));
        g.addColorStop(1, hexToRgba(pal.light, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.lineTo(54, -PW * 0.95);
        ctx.lineTo(-54, -PW * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      addLight(st, cx, cy, 180, true);
    });
  }
  onPlane(st, 2, () => {
    const { ctx, pal, horizonY, rand, noise } = st;
    for (let l = 0; l < 3; l++) {
      const baseY = horizonY + 40 + l * 170;
      const lit = mixHex(pal.mid, pal.light, 0.34 - l * 0.08);
      const shade = mixHex(pal.mid, pal.near, 0.3 + l * 0.25);
      const g = ctx.createLinearGradient(0, baseY - 120, 0, baseY + 200);
      g.addColorStop(0, lit);
      g.addColorStop(1, shade);
      ctx.fillStyle = g;
      const off = rand() * 100;
      const pts: Array<[number, number]> = [];
      for (let x = 0; x <= PW; x += 10) {
        const y = baseY - Math.sin(x * 0.004 + off) * 70 - noise(x * 0.002, off) * 50;
        pts.push([x, y]);
      }
      ctx.beginPath();
      ctx.moveTo(0, PH);
      for (const [x, y] of pts) ctx.lineTo(x, y);
      ctx.lineTo(PW, PH);
      ctx.closePath();
      ctx.fill();
      if (opts?.starburst || st.isSafiGold) {
        ctx.strokeStyle = hexToRgba(pal.accent, 0.85 - l * 0.18);
        ctx.lineWidth = 3 - l * 0.5;
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();
      }
    }
    if (opts?.caravanTrail) {
      // S-curve lantern-marked empty desert trail (zero people/animals)
      for (let i = 1; i <= 6; i++) {
        const t = i / 7;
        const y = horizonY + 40 + Math.pow(t, 1.5) * (PH - horizonY - 180);
        const x = PW * (0.5 + Math.sin(t * 4.2) * 0.22);
        ctx.fillStyle = mixHex(pal.near, pal.mid, 0.35);
        ctx.fillRect(x - 3, y - 42 * t, 6, 42 * t);
        paintLantern(st, x, y - 44 * t, 7 + 11 * t, mixHex(pal.accent, pal.near, 0.3));
      }
    } else if (opts?.well) {
      const wx = PW * 0.48;
      const wy = horizonY + 280;
      // Stone desert well + wooden crossbeam + water trough + palms
      ctx.fillStyle = mixHex(pal.mid, "#8E7A66", 0.45);
      ctx.beginPath();
      ctx.ellipse(wx, wy, 120, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(wx - 120, wy - 76, 240, 76);
      ctx.fillStyle = mixHex(pal.horizon, "#3A7CA5", 0.55);
      ctx.beginPath();
      ctx.ellipse(wx, wy - 76, 102, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = mixHex(pal.near, "#4A2E1B", 0.5);
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(wx - 95, wy - 76);
      ctx.lineTo(wx - 95, wy - 220);
      ctx.moveTo(wx + 95, wy - 76);
      ctx.lineTo(wx + 95, wy - 220);
      ctx.moveTo(wx - 110, wy - 210);
      ctx.lineTo(wx + 110, wy - 210);
      ctx.stroke();
      paintLantern(st, wx + 55, wy - 180, 14, pal.accent);
      paintPalm(st, PW * 0.2, wy - 30, 380, mixHex(pal.near, pal.mid, 0.3));
      paintPalm(st, PW * 0.78, wy + 10, 340, mixHex(pal.near, pal.mid, 0.25));
    } else if (!opts?.starburst && (st.spec.keyElements.join(" ").includes("tent") || rand() < 0.55)) {
      const tx = PW * (0.28 + rand() * 0.44);
      const ty = horizonY + 135;
      ctx.fillStyle = mixHex(pal.near, pal.mid, 0.4);
      ctx.beginPath();
      ctx.moveTo(tx - 95, ty);
      ctx.lineTo(tx, ty - 92);
      ctx.lineTo(tx + 95, ty);
      ctx.closePath();
      ctx.fill();
      paintLantern(st, tx + 72, ty - 48, 11, pal.accent);
    }
  });
}

function paintTownOrMasjidScene(st: PaintState, mode: "town" | "masjid" | "rooftops" | "souq" | "lantern_alley") {
  paintOutdoorFarPlane(st, { mountains: true });
  onPlane(st, 1, () => {
    const litProb = st.isNight ? 0.5 : st.spec.timeOfDay === "maghrib" ? 0.3 : 0.08;
    paintSkyline(st, st.horizonY + 22, mixHex(st.pal.far, st.pal.mid, 0.55), 0.78, mode === "rooftops", litProb * 0.6);
  });
  onPlane(st, 2, () => {
    const { ctx, pal, horizonY, rand } = st;
    paintGround(st, mixHex(pal.mid, pal.horizon, 0.2), pal.near);
    const litProb = st.isNight || mode === "lantern_alley" ? 0.65 : 0.16;
    if (mode === "masjid") {
      paintMasjid(st, PW * 0.5, horizonY + 230, 1.42, mixHex(pal.mid, pal.near, 0.35), pal.accent, litProb > 0.2);
      for (const s of [-1, 1]) {
        paintPalm(st, PW * (0.5 + s * 0.34), horizonY + 250, 320 + rand() * 90, mixHex(pal.near, pal.mid, 0.22));
      }
    } else if (mode === "rooftops") {
      paintSkyline(st, horizonY + 190, mixHex(pal.mid, pal.near, 0.45), 1.35, true, litProb);
      paintMinaret(st, PW * 0.32, horizonY + 340, 640, 44, mixHex(pal.near, pal.mid, 0.25), pal.accent);
    } else if (mode === "lantern_alley") {
      // Perspective canyon of warm stone houses + crisscrossed Ramadan lantern garlands
      for (const side of [0, 1]) {
        const w = PW * 0.34;
        const x = side === 0 ? 0 : PW - w;
        paintHouse(st, x, PH - 180, w, PH * 0.68, mixHex(pal.mid, pal.near, 0.42), pal.light, 0.75);
      }
      ctx.fillStyle = mixHex(pal.mid, pal.light, 0.16);
      ctx.beginPath();
      ctx.moveTo(PW * 0.34, horizonY + 80);
      ctx.lineTo(PW * 0.66, horizonY + 80);
      ctx.lineTo(PW * 0.86, PH);
      ctx.lineTo(PW * 0.14, PH);
      ctx.closePath();
      ctx.fill();
      for (let row = 0; row < 4; row++) {
        const y = horizonY - 180 + row * 165;
        ctx.strokeStyle = hexToRgba(pal.near, 0.8);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(PW * 0.16, y);
        ctx.quadraticCurveTo(PW * 0.5, y + 65, PW * 0.84, y + 10);
        ctx.stroke();
        for (let k = 1; k <= 3; k++) {
          const t = k / 4;
          const lx = lerp(PW * 0.18, PW * 0.82, t);
          const ly = y + Math.sin(t * Math.PI) * 52 + 24;
          paintLantern(st, lx, ly, 15 + row * 2, pal.accent);
        }
      }
    } else {
      paintSkyline(st, horizonY + 205, mixHex(pal.mid, pal.near, 0.4), 1.38, rand() < 0.65, litProb);
      if (mode === "souq") {
        for (let i = 0; i < 4; i++) {
          const y = horizonY + 110 + i * 130;
          const col = mixHex(i % 2 === 0 ? pal.accent : pal.mid, pal.near, 0.22 + i * 0.1);
          ctx.fillStyle = col;
          const side = i % 2;
          const x0 = side ? PW * 0.52 : 0;
          const x1 = side ? PW : PW * 0.48;
          ctx.beginPath();
          ctx.moveTo(x0, y);
          ctx.lineTo(x1, y);
          for (let x = x1; x >= x0; x -= 40) ctx.quadraticCurveTo(x - 20, y + 44, x - 40, y + 26);
          ctx.closePath();
          ctx.fill();
          paintLantern(st, side ? x0 + 60 : x1 - 60, y + 76, 13, pal.accent);
        }
      }
    }
  });
}

function paintClassicInteriorScene(st: PaintState) {
  paintInteriorFarArches(st, { singleHeroWindow: st.envId === "scroll_and_ink_desk" });
  onPlane(st, 2, () => {
    const { ctx, pal, rand, horizonY: floorY } = st;
    const fg = ctx.createLinearGradient(0, floorY, 0, PH);
    fg.addColorStop(0, mixHex(pal.mid, pal.horizon, 0.18));
    fg.addColorStop(1, mixHex(pal.mid, "#000000", 0.48));
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY, PW, PH - floorY);

    if (st.envId === "masjid_interior") {
      ctx.strokeStyle = hexToRgba(pal.accent, 0.25);
      for (let r = 1; r < 9; r++) {
        const y = floorY + Math.pow(r / 9, 1.8) * (PH - floorY);
        ctx.lineWidth = 2 + r * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(PW, y);
        ctx.stroke();
      }
      ctx.fillStyle = hexToRgba(pal.light, 0.26);
      pointedArchPath(ctx, PW / 2 - 95, floorY - 340, 190, 340);
      ctx.fill();
      paintRahlWithClosedBook(st, PW * 0.5, floorY + 160, 0.85, false);
    } else if (st.envId === "library_study") {
      for (const side of [0, 1]) {
        const sx = side === 0 ? 0 : PW - 235;
        ctx.fillStyle = mixHex(pal.near, pal.mid, 0.22);
        ctx.fillRect(sx, floorY * 0.36, 235, floorY * 0.64);
        for (let shelf = 0; shelf < 6; shelf++) {
          const sy = floorY * 0.38 + shelf * 84;
          let bx = sx + 12;
          while (bx < sx + 220) {
            const bw = 12 + rand() * 14;
            const bh = 50 + rand() * 22;
            ctx.fillStyle = mixHex(rand() < 0.5 ? pal.accent : pal.mid, pal.near, 0.32 + rand() * 0.35);
            ctx.fillRect(bx, sy + 70 - bh, bw, bh);
            bx += bw + 2;
          }
          ctx.fillStyle = mixHex(pal.near, "#000000", 0.35);
          ctx.fillRect(sx, sy + 70, 235, 8);
        }
      }
      paintRahlWithClosedBook(st, PW * 0.5, floorY + 170, 1.0, false);
    } else if (st.envId === "scroll_and_ink_desk") {
      // Scholar wooden desk still-life: closed leather book, rolled scrolls, brass oil lamp, inkwell & reed pen
      const deskY = floorY + 40;
      ctx.fillStyle = mixHex(pal.near, "#4E2F1A", 0.55);
      ctx.fillRect(0, deskY, PW, PH - deskY);
      ctx.fillStyle = hexToRgba(pal.light, 0.16);
      ctx.fillRect(0, deskY, PW, 12);
      paintRahlWithClosedBook(st, PW * 0.46, deskY + 190, 1.32, true);
      // Rolled scrolls
      ctx.fillStyle = mixHex("#E8D3A8", pal.light, 0.3);
      ctx.fillRect(PW * 0.16, deskY + 130, 150, 34);
      ctx.fillRect(PW * 0.19, deskY + 168, 140, 30);
      // Inkwell + reed qalam
      ctx.fillStyle = mixHex(pal.accent, "#2A1F18", 0.45);
      ctx.fillRect(PW * 0.72, deskY + 135, 48, 56);
      ctx.strokeStyle = "#C89B54";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(PW * 0.74, deskY + 138);
      ctx.lineTo(PW * 0.83, deskY + 26);
      ctx.stroke();
    } else {
      ctx.fillStyle = mixHex(pal.accent, pal.mid, 0.5);
      for (let i = 0; i < 4; i++) {
        const cx = 110 + i * 270 + rand() * 30;
        ctx.beginPath();
        ctx.ellipse(cx, floorY + 125, 105, 36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      paintRahlWithClosedBook(st, PW * 0.5, floorY + 210, 0.9, false);
    }

    const lamps = 3;
    for (let i = 0; i < lamps; i++) {
      const lx = PW * ((i + 0.5) / lamps);
      const ly = floorY * 0.28 + (i % 2) * 55;
      paintLantern(st, lx, ly, 16, mixHex(pal.accent, pal.near, 0.35));
    }
  });
}

function paintCourtyardWaterScene(st: PaintState, mode: "rain_fountain" | "wudu_marble" | "andalusian_pool") {
  onPlane(st, 1, () => {
    const { ctx, pal, horizonY } = st;
    const wallTop = horizonY - 340;
    ctx.fillStyle = mixHex(pal.far, pal.mid, 0.45);
    ctx.fillRect(0, wallTop, PW, 360);
    const cols = mode === "andalusian_pool" ? 5 : 4;
    const step = PW / cols;
    for (let i = 0; i < cols; i++) {
      ctx.fillStyle = mixHex(pal.skyMid, pal.horizon, 0.45);
      pointedArchPath(ctx, i * step + 22, wallTop + 48, step - 44, 300);
      ctx.fill();
    }
    if (mode === "andalusian_pool") {
      paintMasjid(st, PW * 0.5, wallTop + 60, 0.72, mixHex(pal.mid, "#C89E72", 0.42), pal.accent, true);
      for (const s of [-1, 1]) {
        paintCypress(st, PW * (0.5 + s * 0.36), wallTop + 340, 290, mixHex("#1E4734", pal.mid, 0.35));
      }
    }
  });
  onPlane(st, 2, () => {
    const { ctx, pal, horizonY } = st;
    // Glossy marble / tile courtyard
    const fg = ctx.createLinearGradient(0, horizonY, 0, PH);
    fg.addColorStop(0, mixHex(pal.mid, pal.light, 0.22));
    fg.addColorStop(1, mixHex(pal.near, pal.mid, 0.35));
    ctx.fillStyle = fg;
    ctx.fillRect(0, horizonY, PW, PH - horizonY);

    if (mode === "andalusian_pool") {
      // Long reflective emerald-turquoise mirror pool + clipped myrtle hedges
      const pg = ctx.createLinearGradient(0, horizonY + 40, 0, PH - 140);
      pg.addColorStop(0, mixHex("#2B7A78", pal.horizon, 0.38));
      pg.addColorStop(1, mixHex("#143D42", pal.near, 0.45));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(PW * 0.34, horizonY + 30);
      ctx.lineTo(PW * 0.66, horizonY + 30);
      ctx.lineTo(PW * 0.82, PH - 120);
      ctx.lineTo(PW * 0.18, PH - 120);
      ctx.closePath();
      ctx.fill();
      // Hedge borders
      ctx.fillStyle = mixHex("#1E563B", pal.mid, 0.3);
      ctx.beginPath();
      ctx.moveTo(PW * 0.24, horizonY + 30);
      ctx.lineTo(PW * 0.33, horizonY + 30);
      ctx.lineTo(PW * 0.16, PH - 120);
      ctx.lineTo(PW * 0.05, PH - 120);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(PW * 0.67, horizonY + 30);
      ctx.lineTo(PW * 0.76, horizonY + 30);
      ctx.lineTo(PW * 0.95, PH - 120);
      ctx.lineTo(PW * 0.84, PH - 120);
      ctx.closePath();
      ctx.fill();
      addLight(st, PW * 0.5, horizonY + 180, 140, true);
    } else {
      // Octagonal marble fountain / wudu pavilion
      const cx = PW * 0.5;
      const cy = horizonY + 250;
      ctx.fillStyle = mixHex("#D9E4EC", pal.light, 0.35);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 250, 78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mixHex("#3A89A0", pal.skyMid, 0.4);
      ctx.beginPath();
      ctx.ellipse(cx, cy - 6, 215, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tiered fountain bowl + water arc
      ctx.fillStyle = mixHex("#E8DFD1", pal.accent, 0.3);
      ctx.fillRect(cx - 28, cy - 150, 56, 140);
      ctx.beginPath();
      ctx.ellipse(cx, cy - 150, 95, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      if (mode === "wudu_marble") {
        domePath(ctx, cx, cy - 230, 320, 140, 0.35);
        ctx.fillStyle = mixHex(pal.mid, "#DCE6EA", 0.5);
        ctx.fill();
        ctx.fillRect(cx - 145, cy - 230, 18, 220);
        ctx.fillRect(cx + 127, cy - 230, 18, 220);
      }
      // Concentric water ripples
      ctx.strokeStyle = hexToRgba(pal.light, 0.45);
      ctx.lineWidth = 2;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 70 * r, 20 * r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      addLight(st, cx, cy - 80, 130, false);
    }
  });
}

function paintGroveOrMeadowScene(
  st: PaintState,
  mode: "olive" | "palm_harvest" | "flower_meadow" | "autumn" | "bamboo_bridge",
) {
  paintOutdoorFarPlane(st, { mountains: true, sharp: mode === "bamboo_bridge" });
  onPlane(st, 2, () => {
    const { ctx, pal, horizonY, rand } = st;
    const groundTop =
      mode === "autumn"
        ? mixHex("#B86B2E", pal.mid, 0.4)
        : mode === "flower_meadow"
          ? mixHex("#4BA35B", pal.mid, 0.35)
          : mixHex(pal.mid, "#5C7348", 0.4);
    paintGround(st, groundTop, pal.near);

    if (mode === "bamboo_bridge") {
      // Stream + arched wooden footbridge + tall vertical bamboo culms
      ctx.fillStyle = hexToRgba(pal.light, 0.38);
      ctx.beginPath();
      ctx.moveTo(PW * 0.42, horizonY + 20);
      ctx.bezierCurveTo(PW * 0.25, horizonY + 280, PW * 0.75, PH - 360, PW * 0.38, PH);
      ctx.lineTo(PW * 0.66, PH);
      ctx.bezierCurveTo(PW * 0.9, PH - 360, PW * 0.42, horizonY + 280, PW * 0.54, horizonY + 20);
      ctx.closePath();
      ctx.fill();
      // Curved wooden bridge
      ctx.strokeStyle = mixHex("#6E4726", pal.near, 0.35);
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(PW * 0.22, horizonY + 310);
      ctx.quadraticCurveTo(PW * 0.5, horizonY + 205, PW * 0.78, horizonY + 310);
      ctx.stroke();
      // Bamboo stalks
      for (let i = 0; i < 14; i++) {
        const bx = i < 7 ? 35 + i * 48 + rand() * 16 : PW - 35 - (i - 7) * 48 - rand() * 16;
        const col = mixHex("#2E6A4F", pal.near, 0.25 + (i % 3) * 0.15);
        ctx.strokeStyle = col;
        ctx.lineWidth = 10 + (i % 3) * 3;
        ctx.beginPath();
        ctx.moveTo(bx, PH);
        ctx.lineTo(bx + (rand() - 0.5) * 30, horizonY - 420 - rand() * 240);
        ctx.stroke();
      }
      paintLantern(st, PW * 0.76, horizonY + 265, 13, pal.accent);
      return;
    }

    if (mode === "palm_harvest") {
      // Irrigation channel + date palms heavy with golden fruit
      ctx.fillStyle = hexToRgba(pal.skyMid, 0.55);
      ctx.beginPath();
      ctx.moveTo(PW * 0.46, horizonY + 10);
      ctx.lineTo(PW * 0.54, horizonY + 10);
      ctx.lineTo(PW * 0.68, PH);
      ctx.lineTo(PW * 0.32, PH);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 7; i++) {
        const px = PW * (0.12 + (i / 6) * 0.76);
        paintPalm(st, px, horizonY + 180 + (i % 3) * 90, 360 + rand() * 160, mixHex(pal.near, "#24472E", 0.4), true);
      }
      return;
    }

    // Olive / Autumn / Spring Flower Meadow trees
    const treeCount = 6;
    for (let i = 0; i < treeCount; i++) {
      const tx = PW * (0.1 + (i / (treeCount - 1)) * 0.8) + (rand() - 0.5) * 50;
      const ty = horizonY + 170 + (i % 3) * 110;
      const leafCol =
        mode === "olive"
          ? mixHex("#6F8A5E", pal.mid, 0.3)
          : mode === "autumn"
            ? mixHex(i % 2 === 0 ? "#D96B27" : "#E6A12E", pal.mid, 0.22)
            : mixHex("#459A5C", pal.mid, 0.25);
      const blossom =
        mode === "flower_meadow" ? mixHex("#FFD1DC", pal.light, 0.35) : mode === "autumn" ? "#F7C852" : undefined;
      paintRoundTree(st, tx, ty, 240 + rand() * 140, leafCol, blossom);
    }
    if (mode === "flower_meadow") {
      for (let f = 0; f < 90; f++) {
        const fx = rand() * PW;
        const fy = horizonY + 80 + rand() * (PH - horizonY - 120);
        ctx.fillStyle = f % 3 === 0 ? "#FFE066" : f % 3 === 1 ? "#FF9EBB" : "#FFFFFF";
        ctx.beginPath();
        ctx.arc(fx, fy, 3 + rand() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function paintSnowyOrTerracedMountainScene(st: PaintState, snowy: boolean) {
  paintOutdoorFarPlane(st, { mountains: true, sharp: true, snowCaps: snowy });
  onPlane(st, 2, () => {
    const { ctx, pal, horizonY, rand } = st;
    if (snowy) {
      paintGround(st, mixHex("#DCEAF7", pal.horizon, 0.35), mixHex("#8AA6C4", pal.near, 0.45));
      paintMasjid(st, PW * 0.5, horizonY + 210, 1.28, mixHex("#E8EEF5", pal.mid, 0.35), pal.accent, true);
      for (let i = 0; i < 6; i++) {
        const px = i < 3 ? 70 + i * 95 : PW - 70 - (i - 3) * 95;
        paintPineTree(st, px, horizonY + 260 + (i % 2) * 80, 260 + rand() * 90, "#1D3B34", "#F2F8FF");
      }
    } else {
      // Terraced mountain village at dusk with stacked glowing homes
      paintRidge(st, horizonY + 140, 260, 0.0028, mixHex(pal.mid, pal.near, 0.35), 21, false);
      for (let tier = 0; tier < 4; tier++) {
        const ty = horizonY + 60 + tier * 115;
        let x = PW * (0.12 + tier * 0.04);
        while (x < PW * (0.88 - tier * 0.04)) {
          const w = 68 + rand() * 75;
          const h = 58 + rand() * 52;
          paintHouse(st, x, ty, w, h, mixHex(pal.mid, pal.near, 0.25 + tier * 0.14), pal.light, 0.8);
          x += w + 8;
        }
      }
      paintMinaret(st, PW * 0.54, horizonY + 95, 290, 24, mixHex(pal.mid, pal.near, 0.3), pal.accent);
    }
  });
}

function paintWaterwheelOrRuinsOrCaveOrShipOrObservatory(st: PaintState) {
  const env = st.envId;
  if (env === "observatory_dome_stars") {
    onPlane(st, 1, () => {
      const { ctx, pal, horizonY } = st;
      // Giant domed ceiling with open observing slit revealing Plane 0 stars
      ctx.fillStyle = mixHex(pal.near, pal.mid, 0.35);
      ctx.beginPath();
      ctx.rect(0, 0, PW, horizonY + 40);
      pointedArchPath(ctx, PW * 0.24, 90, PW * 0.52, horizonY - 50, true);
      ctx.fill("evenodd");
      ctx.strokeStyle = hexToRgba(pal.accent, 0.65);
      ctx.lineWidth = 4;
      pointedArchPath(ctx, PW * 0.24, 90, PW * 0.52, horizonY - 50);
      ctx.stroke();
    });
    onPlane(st, 2, () => {
      const { ctx, pal, horizonY } = st;
      paintGround(st, mixHex(pal.mid, pal.near, 0.4), pal.near);
      const cx = PW * 0.5;
      const cy = horizonY - 30;
      // Brass armillary sphere on carved stone pedestal
      ctx.fillStyle = mixHex(pal.mid, "#5A6275", 0.4);
      ctx.fillRect(cx - 56, cy + 120, 112, 220);
      ctx.strokeStyle = mixHex(pal.accent, "#F2C96B", 0.6);
      ctx.lineWidth = 7;
      for (const [rx, ry, rot] of [
        [115, 115, 0],
        [105, 48, 0.45],
        [105, 48, -0.45],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
        ctx.stroke();
      }
      addLight(st, cx, cy, 130, true);
    });
    return;
  }

  if (env === "night_sea_ship_deck") {
    paintOutdoorFarPlane(st, { mountains: false });
    onPlane(st, 1, () => {
      const { ctx, pal, horizonY, rand } = st;
      const sg = ctx.createLinearGradient(0, horizonY, 0, PH);
      sg.addColorStop(0, mixHex(pal.horizon, "#122B4A", 0.55));
      sg.addColorStop(1, mixHex(pal.near, "#071326", 0.65));
      ctx.fillStyle = sg;
      ctx.fillRect(0, horizonY, PW, PH - horizonY);
      ctx.strokeStyle = hexToRgba(pal.light, 0.35);
      for (let i = 0; i < 40; i++) {
        const y = horizonY + Math.pow(rand(), 1.5) * 420;
        const x = rand() * PW;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 40 + rand() * 70, y);
        ctx.stroke();
      }
    });
    onPlane(st, 2, () => {
      const { ctx, pal, horizonY } = st;
      const wood = mixHex("#4A2E1B", pal.near, 0.42);
      // Wooden dhow prow & mast + lateen sail + swinging lantern
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.moveTo(PW * 0.5, horizonY + 130);
      ctx.lineTo(PW * 0.92, PH);
      ctx.lineTo(PW * 0.08, PH);
      ctx.closePath();
      ctx.fill();
      // Mast & billowing sail
      ctx.fillRect(PW * 0.48, horizonY - 520, 22, 740);
      ctx.fillStyle = mixHex("#F3E8D2", pal.light, 0.32);
      ctx.beginPath();
      ctx.moveTo(PW * 0.5, horizonY - 490);
      ctx.quadraticCurveTo(PW * 0.86, horizonY - 220, PW * 0.74, horizonY + 90);
      ctx.lineTo(PW * 0.5, horizonY + 40);
      ctx.closePath();
      ctx.fill();
      paintLantern(st, PW * 0.5, horizonY + 115, 16, pal.accent);
    });
    return;
  }

  if (env === "cave_mouth_mountain_night") {
    paintOutdoorFarPlane(st, { mountains: true, sharp: true });
    onPlane(st, 2, () => {
      const { ctx, pal, horizonY } = st;
      // Rocky cave threshold framing the vast starry peaks
      ctx.fillStyle = mixHex(pal.near, "#10131C", 0.55);
      ctx.beginPath();
      ctx.rect(0, 0, PW, PH);
      pointedArchPath(ctx, PW * 0.14, 150, PW * 0.72, horizonY + 260, true);
      ctx.fill("evenodd");
      paintLantern(st, PW * 0.32, horizonY + 240, 15, pal.accent);
    });
    return;
  }

  if (env === "river_valley_waterwheel") {
    paintOutdoorFarPlane(st, { mountains: true });
    onPlane(st, 2, () => {
      const { ctx, pal, horizonY } = st;
      paintGround(st, mixHex("#456E4A", pal.mid, 0.4), pal.near);
      // River
      ctx.fillStyle = mixHex("#3B849E", pal.horizon, 0.42);
      ctx.fillRect(0, horizonY + 180, PW, 220);
      // Arched stone aqueduct/bridge
      ctx.fillStyle = mixHex("#9C8B74", pal.mid, 0.4);
      ctx.fillRect(0, horizonY + 60, PW, 130);
      for (let a = 0; a < 4; a++) {
        ctx.fillStyle = mixHex(pal.skyMid, "#3B849E", 0.5);
        pointedArchPath(ctx, 50 + a * 280, horizonY + 95, 180, 95);
        ctx.fill();
      }
      // Giant wooden Noria waterwheel
      const wx = PW * 0.34;
      const wy = horizonY + 130;
      const wr = 185;
      ctx.strokeStyle = mixHex("#5A3921", pal.near, 0.35);
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 6;
      for (let s = 0; s < 12; s++) {
        const ang = (s / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + Math.cos(ang) * wr, wy + Math.sin(ang) * wr);
        ctx.stroke();
      }
    });
    return;
  }

  // ancient_ruins_lesson
  paintOutdoorFarPlane(st, { mountains: true });
  onPlane(st, 2, () => {
    const { ctx, pal, horizonY, rand } = st;
    paintGround(st, mixHex("#B89B72", pal.mid, 0.45), pal.near);
    const stone = mixHex("#CBB28C", pal.mid, 0.38);
    // Weathered stone columns + broken pointed arch + wildflowers
    const heights = [360, 440, 250, 390];
    heights.forEach((ch, idx) => {
      const cx = PW * (0.18 + idx * 0.21);
      const by = horizonY + 230;
      ctx.fillStyle = stone;
      ctx.fillRect(cx - 26, by - ch, 52, ch);
      ctx.fillRect(cx - 38, by - ch - 18, 76, 18);
      ctx.fillRect(cx - 38, by - 16, 76, 16);
    });
    for (let f = 0; f < 30; f++) {
      ctx.fillStyle = pal.light;
      ctx.beginPath();
      ctx.arc(rand() * PW, horizonY + 230 + rand() * 260, 3 + rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ---------------------------------------------------------------------------
// Sabr 3D Diorama & SafiDeen Velvet-Gold Signature Scenes (33..42)
// ---------------------------------------------------------------------------
function paintSabrOrSafiSignatureScene(st: PaintState) {
  const env = st.envId;
  const { pal, horizonY } = st;

  if (env === "sabr_moonlit_prayer_room") {
    paintInteriorFarArches(st, { singleHeroWindow: true });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintGround(st, mixHex(pal.mid, "#252038", 0.45), mixHex(pal.near, "#0D0B16", 0.5));
      // Angled moonlight patch + unfolded prayer rug + rahl + warm wall sconce
      ctx.fillStyle = hexToRgba("#CFE2FF", 0.2);
      ctx.beginPath();
      ctx.moveTo(PW * 0.32, horizonY);
      ctx.lineTo(PW * 0.68, horizonY);
      ctx.lineTo(PW * 0.84, PH - 180);
      ctx.lineTo(PW * 0.2, PH - 180);
      ctx.closePath();
      ctx.fill();
      // Prayer rug in perspective (qibla-facing)
      ctx.fillStyle = mixHex("#1F5C48", pal.accent, 0.22);
      ctx.beginPath();
      ctx.moveTo(PW * 0.39, horizonY + 110);
      ctx.lineTo(PW * 0.61, horizonY + 110);
      ctx.lineTo(PW * 0.7, horizonY + 420);
      ctx.lineTo(PW * 0.3, horizonY + 420);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexToRgba(pal.accent, 0.72);
      ctx.lineWidth = 4;
      ctx.stroke();
      paintRahlWithClosedBook(st, PW * 0.5, horizonY + 95, 0.78, false);
      paintLantern(st, PW * 0.18, horizonY - 210, 15, pal.accent);
    });
    return;
  }

  if (env === "sabr_emerald_masjid_door") {
    onPlane(st, 1, () => {
      const { ctx } = st;
      const wallG = ctx.createLinearGradient(0, 0, 0, horizonY + 120);
      wallG.addColorStop(0, mixHex("#8F7C63", pal.near, 0.32));
      wallG.addColorStop(0.55, mixHex("#C8B496", pal.mid, 0.38));
      wallG.addColorStop(1, mixHex("#9C886F", pal.mid, 0.42));
      ctx.fillStyle = wallG;
      ctx.fillRect(0, 0, PW, horizonY + 120);

      // Recessed outer masonry pointed arch & warm ambient dome wash
      const wallGlow = ctx.createRadialGradient(PW * 0.5, horizonY * 0.52, 40, PW * 0.5, horizonY * 0.52, PW * 0.58);
      wallGlow.addColorStop(0, hexToRgba(pal.light, 0.22));
      wallGlow.addColorStop(1, hexToRgba(pal.light, 0));
      ctx.fillStyle = wallGlow;
      ctx.fillRect(0, 0, PW, horizonY + 120);

      ctx.strokeStyle = hexToRgba(pal.accent, 0.42);
      ctx.lineWidth = 3.5;
      pointedArchPath(ctx, PW * 0.14, 150, PW * 0.72, horizonY - 30);
      ctx.stroke();
    });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintGround(st, mixHex("#7F6B56", pal.mid, 0.35), pal.near);
      const dw = PW * 0.54;
      const dh = horizonY - 220;
      const dx = (PW - dw) / 2;
      const dy = 220;

      // Carved stone archway surround casting subtle shadow onto sandstone wall
      ctx.save();
      ctx.fillStyle = hexToRgba(mixHex(pal.near, "#1E160D", 0.65), 0.52);
      pointedArchPath(ctx, dx - 22, dy - 20, dw + 44, dh + 20);
      ctx.fill();

      // Rich emerald carved double doors with radial depth shading
      const doorG = ctx.createRadialGradient(PW * 0.5, dy + dh * 0.46, 35, PW * 0.5, dy + dh * 0.46, dh * 0.68);
      doorG.addColorStop(0, mixHex("#2A7858", pal.mid, 0.22));
      doorG.addColorStop(0.55, mixHex("#18533E", pal.mid, 0.25));
      doorG.addColorStop(1, "#0B291F");
      ctx.fillStyle = doorG;
      pointedArchPath(ctx, dx, dy, dw, dh);
      ctx.fill();

      // Clip carved recessed panels & warm inner bevels strictly inside the pointed arch
      ctx.save();
      pointedArchPath(ctx, dx, dy, dw, dh);
      ctx.clip();
      for (const side of [-1, 1]) {
        const panelW = dw * 0.36;
        const px = side === -1 ? PW * 0.5 - panelW - 26 : PW * 0.5 + 26;
        // Upper and lower recessed timber-emerald relief panels
        for (const [py, ph] of [
          [dy + dh * 0.22, dh * 0.34],
          [dy + dh * 0.62, dh * 0.28],
        ]) {
          ctx.fillStyle = "rgba(6, 22, 16, 0.24)";
          ctx.fillRect(px, py, panelW, ph);
          ctx.strokeStyle = hexToRgba(mixHex(pal.accent, "#F2C66D", 0.65), 0.42);
          ctx.lineWidth = 2.4;
          ctx.strokeRect(px, py, panelW, ph);
        }
        // Brass door ring pull flanking the ajar seam
        const pullX = PW * 0.5 + side * 38;
        const pullY = dy + dh * 0.56;
        ctx.strokeStyle = mixHex(pal.accent, "#FDE68A", 0.5);
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(pullX, pullY, 13, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Softly feathered golden ajar seam glow (zero flat top cutoff or laser rectangle!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const seamTopY = dy + 56;
      const seamH = dh - 56;
      for (let si = 0; si < 6; si++) {
        const f = si / 5;
        const halfW = 64 - f * 52;
        const a = 0.075 + f * 0.125;
        const seamR = seamH * 0.62;
        ctx.save();
        ctx.translate(PW * 0.5, dy + dh * 0.62);
        ctx.scale(halfW / seamR, 1);
        const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, seamR);
        sg.addColorStop(0, hexToRgba("#FFF7DA", a));
        sg.addColorStop(0.6, hexToRgba("#FBE5A4", a * 0.55));
        sg.addColorStop(1, "rgba(255, 240, 195, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, seamR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Subtle tapered ajar light slit core (fades gracefully from 0 at upper arch peak)
      const slitG = ctx.createLinearGradient(0, seamTopY, 0, dy + dh);
      slitG.addColorStop(0, "rgba(255, 248, 224, 0)");
      slitG.addColorStop(0.22, "rgba(255, 248, 224, 0.78)");
      slitG.addColorStop(0.88, "rgba(255, 242, 196, 0.94)");
      slitG.addColorStop(1, "rgba(255, 248, 228, 1)");
      ctx.fillStyle = slitG;
      ctx.beginPath();
      ctx.moveTo(PW * 0.5 - 2.5, seamTopY);
      ctx.lineTo(PW * 0.5 + 2.5, seamTopY);
      ctx.lineTo(PW * 0.5 + 9.0, dy + dh);
      ctx.lineTo(PW * 0.5 - 9.0, dy + dh);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();

      // Golden ornamental arch border molding
      ctx.strokeStyle = mixHex(pal.accent, "#F2C66D", 0.62);
      ctx.lineWidth = 6;
      pointedArchPath(ctx, dx, dy, dw, dh);
      ctx.stroke();

      // 8-layer feathered volumetric golden floor spill fanning out from doorway threshold
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let li = 0; li < 8; li++) {
        const f = li / 7;
        const topHalf = 46 - f * 34;
        const botHalf = 380 - f * 250;
        const spillLen = 460 - f * 165;
        const la = 0.045 + f * 0.068;
        const fg = ctx.createLinearGradient(0, horizonY - 8, 0, horizonY + spillLen);
        fg.addColorStop(0, hexToRgba("#FFF6D2", la));
        fg.addColorStop(0.4, hexToRgba(pal.light, la * 0.55));
        fg.addColorStop(1, hexToRgba(pal.light, 0));
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(PW * 0.5 - topHalf, horizonY - 6);
        ctx.lineTo(PW * 0.5 + topHalf, horizonY - 6);
        ctx.lineTo(PW * 0.5 + botHalf, horizonY + spillLen);
        ctx.lineTo(PW * 0.5 - botHalf, horizonY + spillLen);
        ctx.closePath();
        ctx.fill();
      }
      // Soft elliptical threshold bloom melting doorway sill onto stone floor
      ctx.save();
      ctx.translate(PW * 0.5, horizonY + 8);
      ctx.scale(1, 0.28);
      const sillG = ctx.createRadialGradient(0, 0, 8, 0, 0, 260);
      sillG.addColorStop(0, hexToRgba("#FFFBE6", 0.58));
      sillG.addColorStop(0.48, hexToRgba(pal.light, 0.24));
      sillG.addColorStop(1, hexToRgba(pal.light, 0));
      ctx.fillStyle = sillG;
      ctx.beginPath();
      ctx.arc(0, 0, 260, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      ctx.restore();

      addLight(st, PW * 0.5, horizonY - 35, 175, true);
      // Wall-mounted forged brass sconce brackets holding flanking sculpted fanous lanterns
      for (const [lx, side] of [
        [dx - 54, -1],
        [dx + dw + 54, 1],
      ] as const) {
        const ly = dy + dh * 0.44;
        ctx.strokeStyle = mixHex(pal.accent, "#3A240E", 0.6);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lx - side * 26, ly - 32);
        ctx.quadraticCurveTo(lx - side * 6, ly - 44, lx, ly - 34);
        ctx.stroke();
        paintLantern(st, lx, ly, 22, pal.accent);
      }
    });
    return;
  }

  if (env === "sabr_rainy_highway_safar") {
    paintOutdoorFarPlane(st, { mountains: true });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintGround(st, mixHex("#182232", pal.mid, 0.4), "#090D14");
      // Wet safar road receding to horizon + warm amber streetlamps & glossy reflections
      ctx.fillStyle = "#121926";
      ctx.beginPath();
      ctx.moveTo(PW * 0.46, horizonY);
      ctx.lineTo(PW * 0.54, horizonY);
      ctx.lineTo(PW * 0.92, PH);
      ctx.lineTo(PW * 0.08, PH);
      ctx.closePath();
      ctx.fill();
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const y = horizonY + Math.pow(t, 1.6) * (PH - horizonY - 120);
        const half = lerp(38, PW * 0.38, Math.pow(t, 1.6));
        for (const s of [-1, 1]) {
          const lx = PW * 0.5 + s * half;
          const poleH = 90 + 210 * t;
          ctx.strokeStyle = "#2A3548";
          ctx.lineWidth = 4 + 4 * t;
          ctx.beginPath();
          ctx.moveTo(lx, y);
          ctx.lineTo(lx, y - poleH);
          ctx.lineTo(lx - s * 28 * t, y - poleH);
          ctx.stroke();
          paintLantern(st, lx - s * 28 * t, y - poleH + 14, 7 + 10 * t, pal.light);
          // Wet road vertical reflection streak
          const rg = ctx.createLinearGradient(0, y, 0, y + 140 * t);
          rg.addColorStop(0, hexToRgba(pal.light, 0.42));
          rg.addColorStop(1, hexToRgba(pal.light, 0));
          ctx.fillStyle = rg;
          ctx.fillRect(lx - s * 28 * t - 14 * t, y, 28 * t, 140 * t);
        }
      }
    });
    return;
  }

  if (env === "sabr_candle_sapling_hope") {
    paintOutdoorFarPlane(st, { mountains: true });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintGround(st, mixHex("#2B2320", pal.mid, 0.4), "#110D0C");
      const cx = PW * 0.5;
      const by = horizonY + 260;
      // Warm cozy amber pool on floor
      const pg = ctx.createRadialGradient(cx, by, 12, cx, by, 320);
      pg.addColorStop(0, hexToRgba(pal.light, 0.58));
      pg.addColorStop(1, hexToRgba(pal.light, 0));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(cx, by, 320, 95, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wax candle on left + tender emerald sapling on right
      const candleX = cx - 85;
      ctx.fillStyle = "#F5E9D0";
      ctx.fillRect(candleX - 20, by - 115, 40, 115);
      ctx.fillStyle = "#FFE89E";
      ctx.beginPath();
      ctx.ellipse(candleX, by - 134, 11, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      addLight(st, candleX, by - 134, 130, true);
      // Tender green sapling
      const sapX = cx + 65;
      ctx.strokeStyle = "#48B86A";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sapX, by);
      ctx.quadraticCurveTo(sapX - 10, by - 90, sapX + 6, by - 165);
      ctx.stroke();
      ctx.fillStyle = "#6BE088";
      ctx.beginPath();
      ctx.ellipse(sapX - 24, by - 135, 28, 13, -0.5, 0, Math.PI * 2);
      ctx.ellipse(sapX + 30, by - 155, 30, 14, 0.45, 0, Math.PI * 2);
      ctx.fill();
    });
    return;
  }

  if (env === "sabr_chasm_bridge_of_light") {
    paintOutdoorFarPlane(st, { mountains: true, sharp: true });
    onPlane(st, 2, () => {
      const { ctx } = st;
      // Left & right canyon cliffs + radiant golden bridge of light + sanctuary gate
      ctx.fillStyle = mixHex(pal.near, "#151929", 0.55);
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 80);
      ctx.lineTo(PW * 0.28, horizonY + 120);
      ctx.lineTo(PW * 0.22, PH);
      ctx.lineTo(0, PH);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(PW, horizonY + 60);
      ctx.lineTo(PW * 0.72, horizonY + 110);
      ctx.lineTo(PW * 0.78, PH);
      ctx.lineTo(PW, PH);
      ctx.closePath();
      ctx.fill();
      paintGate(st, PW * 0.5, horizonY + 45, 0.62);
      const bg = ctx.createLinearGradient(PW * 0.24, 0, PW * 0.76, 0);
      bg.addColorStop(0, hexToRgba(pal.light, 0.75));
      bg.addColorStop(0.5, "#FFF9E2");
      bg.addColorStop(1, hexToRgba(pal.light, 0.75));
      ctx.strokeStyle = bg;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(PW * 0.24, horizonY + 135);
      ctx.quadraticCurveTo(PW * 0.5, horizonY + 25, PW * 0.76, horizonY + 125);
      ctx.stroke();
      addLight(st, PW * 0.5, horizonY + 80, 190, true);
    });
    return;
  }

  if (env === "sabr_mushaf_lectern_noor") {
    paintInteriorFarArches(st);
    onPlane(st, 2, () => {
      paintGround(st, mixHex(pal.mid, "#241920", 0.45), "#0E090D");
      paintRahlWithClosedBook(st, PW * 0.5, horizonY + 230, 1.55, true);
    });
    return;
  }

  if (env === "safideen_velvet_minaret_skyline") {
    paintOutdoorFarPlane(st, { mountains: true });
    onPlane(st, 1, () => {
      paintSkyline(st, horizonY + 15, "#0B152B", 0.85, true, 0.55);
    });
    onPlane(st, 2, () => {
      paintGround(st, "#091124", "#040710");
      paintMasjid(st, PW * 0.5, horizonY + 225, 1.5, "#081020", "#F4D58D", true);
    });
    return;
  }

  if (env === "safideen_champagne_spotlight_arch") {
    paintInteriorFarArches(st, { singleHeroWindow: false });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintGround(st, "#0A1326", "#04070F");
      // Monumental velvet-gold pointed arch + champagne floor ellipse
      const cx = PW * 0.5;
      const by = horizonY + 220;
      const fg = ctx.createRadialGradient(cx, by, 10, cx, by, 300);
      fg.addColorStop(0, hexToRgba("#F8E3A8", 0.58));
      fg.addColorStop(1, hexToRgba("#F8E3A8", 0));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(cx, by, 300, 74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#F4D58D";
      ctx.lineWidth = 7;
      pointedArchPath(ctx, cx - 185, by - 560, 370, 560);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      pointedArchPath(ctx, cx - 165, by - 536, 330, 536);
      ctx.stroke();
      addLight(st, cx, by - 180, 180, true);
    });
    return;
  }

  // safideen_seven_orbs_sanctuary
  onPlane(st, 1, () => {
    const { ctx } = st;
    // Geometric 8-point celestial halo behind sanctuary
    const cx = PW * 0.5;
    const cy = horizonY - 220;
    ctx.strokeStyle = hexToRgba("#F4D58D", 0.25);
    ctx.lineWidth = 2;
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((r * Math.PI) / 4);
      ctx.strokeRect(-220, -220, 440, 440);
      ctx.restore();
    }
  });
  onPlane(st, 2, () => {
    const { ctx } = st;
    paintGround(st, "#0A1428", "#040812");
    // Reflective obsidian pool + 7 luminous champagne-gold orbs in ascending arc
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const ox = lerp(PW * 0.16, PW * 0.84, t);
      const oy = horizonY - 120 - Math.sin(t * Math.PI) * 260;
      const or = i === 3 ? 34 : 22;
      const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, or * 3.6);
      g.addColorStop(0, "#FFFBE8");
      g.addColorStop(0.28, hexToRgba("#F4D58D", 0.78));
      g.addColorStop(1, hexToRgba("#F4D58D", 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, or * 3.6, 0, Math.PI * 2);
      ctx.fill();
      addLight(st, ox, oy, or * 2.5, true);
      // Mirror reflection on obsidian sanctuary pool
      const ry = horizonY + 80 + Math.sin(t * Math.PI) * 120;
      const rg = ctx.createRadialGradient(ox, ry, 2, ox, ry, or * 2.4);
      rg.addColorStop(0, hexToRgba("#F4D58D", 0.35));
      rg.addColorStop(1, hexToRgba("#F4D58D", 0));
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(ox, ry, or * 1.8, or * 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function paintLegacyRemainingScene(st: PaintState) {
  const env = st.envId;
  const { pal, horizonY, rand } = st;
  if (env === "oasis") {
    paintDesertScene(st);
    onPlane(st, 2, () => {
      const { ctx } = st;
      const py = horizonY + 330;
      const g = ctx.createLinearGradient(0, py - 80, 0, py + 80);
      g.addColorStop(0, mixHex(pal.horizon, pal.skyMid, 0.3));
      g.addColorStop(1, mixHex(pal.skyMid, pal.near, 0.4));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(PW * 0.5, py, 390, 86, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        paintPalm(st, PW * (0.14 + i * 0.18), py - 24 + (i % 2) * 40, 320 + rand() * 160, mixHex(pal.near, pal.mid, 0.25));
      }
    });
    return;
  }
  if (env === "mountain_valley") {
    paintOutdoorFarPlane(st, { mountains: true, sharp: true });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintRidge(st, horizonY + 160, 260, 0.003, mixHex(pal.mid, pal.near, 0.3), rand() * 100, true);
      ctx.fillStyle = hexToRgba(pal.light, 0.38);
      const startX = PW * 0.48;
      ctx.beginPath();
      ctx.moveTo(startX - 220, PH);
      ctx.bezierCurveTo(startX - 80, PH - 300, startX + 160, horizonY + 380, startX + 20, horizonY + 170);
      ctx.lineTo(startX + 36, horizonY + 170);
      ctx.bezierCurveTo(startX + 190, horizonY + 380, startX + 60, PH - 300, startX + 220, PH);
      ctx.closePath();
      ctx.fill();
    });
    return;
  }
  if (env === "garden_paradise") {
    paintOutdoorFarPlane(st, { mountains: true });
    onPlane(st, 2, () => {
      const { ctx } = st;
      for (let l = 0; l < 3; l++) {
        paintRidge(st, horizonY + 80 + l * 150, 120, 0.003, mixHex(pal.mid, pal.near, l * 0.3), rand() * 100);
      }
      ctx.fillStyle = hexToRgba(pal.light, 0.42);
      ctx.beginPath();
      ctx.moveTo(PW * 0.48, horizonY + 60);
      ctx.bezierCurveTo(PW * 0.2, horizonY + 400, PW * 0.8, PH - 500, PW * 0.3, PH);
      ctx.lineTo(PW * 0.62, PH);
      ctx.bezierCurveTo(PW * 0.95, PH - 500, PW * 0.32, horizonY + 400, PW * 0.52, horizonY + 60);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        paintRoundTree(
          st,
          PW * (0.1 + i * 0.16),
          horizonY + 260 + (i % 3) * 120,
          230 + rand() * 150,
          mixHex(pal.mid, pal.far, rand() * 0.35),
          mixHex(pal.light, "#FFC8D8", 0.4),
        );
      }
      paintGate(st, PW * 0.5, horizonY + 70, 0.56);
    });
    return;
  }
  if (env === "akhirah_plain") {
    paintOutdoorFarPlane(st, { mountains: false });
    onPlane(st, 2, () => {
      const { ctx } = st;
      paintGround(st, mixHex(pal.mid, pal.horizon, 0.2), pal.near);
      ctx.strokeStyle = hexToRgba(pal.near, 0.6);
      ctx.lineWidth = 2;
      for (let i = 0; i < 36; i++) {
        const x = rand() * PW;
        const y = horizonY + 80 + rand() * (PH - horizonY - 80);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rand() - 0.5) * 120, y + (rand() - 0.5) * 30);
        ctx.stroke();
      }
      paintBareTree(st, PW * (rand() < 0.5 ? 0.32 : 0.68), horizonY + 260, 560 + rand() * 180, mixHex(pal.near, "#000000", 0.25));
    });
    return;
  }
  if (env === "sea_shore") {
    paintOutdoorFarPlane(st, { mountains: false });
    onPlane(st, 1, () => {
      const { ctx } = st;
      ctx.fillStyle = mixHex(pal.far, pal.near, 0.5);
      ctx.beginPath();
      ctx.moveTo(PW, horizonY - 260);
      ctx.quadraticCurveTo(PW - 260, horizonY - 190, PW - 340, horizonY + 20);
      ctx.lineTo(PW, horizonY + 20);
      ctx.closePath();
      ctx.fill();
    });
    onPlane(st, 2, () => {
      const { ctx } = st;
      const sg = ctx.createLinearGradient(0, horizonY, 0, horizonY + 520);
      sg.addColorStop(0, mixHex(pal.horizon, pal.skyMid, 0.5));
      sg.addColorStop(1, mixHex(pal.skyTop, pal.near, 0.5));
      ctx.fillStyle = sg;
      ctx.fillRect(0, horizonY, PW, 520);
      ctx.strokeStyle = hexToRgba(pal.light, 0.38);
      for (let i = 0; i < 42; i++) {
        const y = horizonY + Math.pow(rand(), 1.5) * 490;
        const x = rand() * PW;
        ctx.lineWidth = 1 + (y - horizonY) / 160;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 30 + rand() * 80, y);
        ctx.stroke();
      }
      const bg = ctx.createLinearGradient(0, horizonY + 480, 0, PH);
      bg.addColorStop(0, mixHex(pal.horizon, pal.mid, 0.5));
      bg.addColorStop(1, pal.near);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 550);
      for (let x = 0; x <= PW; x += 20) ctx.lineTo(x, horizonY + 520 + Math.sin(x * 0.01) * 28);
      ctx.lineTo(PW, PH);
      ctx.lineTo(0, PH);
      ctx.closePath();
      ctx.fill();
    });
    return;
  }
  if (env === "night_sky_open") {
    paintOutdoorFarPlane(st, { mountains: false });
    onPlane(st, 2, () => {
      const { ctx } = st;
      for (let i = 0; i < 16; i++) {
        const x = rand() * PW;
        ctx.fillStyle = hexToRgba(pal.light, 0.9);
        ctx.beginPath();
        ctx.arc(x, horizonY + 20 + rand() * 28, 2.4, 0, Math.PI * 2);
        ctx.fill();
        addLight(st, x, horizonY + 28, 14, true);
      }
      ctx.fillStyle = mixHex(pal.near, pal.mid, 0.3);
      ctx.beginPath();
      ctx.moveTo(0, PH);
      ctx.lineTo(0, horizonY + 350);
      ctx.quadraticCurveTo(PW * 0.45, horizonY + 180, PW, horizonY + 410);
      ctx.lineTo(PW, PH);
      ctx.closePath();
      ctx.fill();
      paintRoundTree(st, PW * 0.46, horizonY + 300, 330, mixHex(pal.near, pal.mid, 0.35));
    });
    return;
  }
  // path_to_gate (or fallback)
  paintOutdoorFarPlane(st, { mountains: true });
  onPlane(st, 2, () => {
    const { ctx } = st;
    paintGround(st, mixHex(pal.mid, pal.horizon, 0.25), pal.near);
    const gx = PW * 0.5;
    paintGate(st, gx, horizonY + 30, 0.68);
    ctx.fillStyle = hexToRgba(pal.light, 0.34);
    ctx.beginPath();
    ctx.moveTo(gx - 42, horizonY + 30);
    ctx.lineTo(gx + 42, horizonY + 30);
    ctx.lineTo(PW * 0.85, PH);
    ctx.lineTo(PW * 0.15, PH);
    ctx.closePath();
    ctx.fill();
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const y = horizonY + 30 + Math.pow(t, 1.6) * (PH - horizonY - 120);
      const half = lerp(42, PW * 0.35, Math.pow(t, 1.6));
      for (const s of [-1, 1]) {
        paintLantern(st, gx + s * (half + 28), y - 55 * t, 7 + 11 * t, mixHex(pal.near, pal.accent, 0.3));
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Plane 2: All 9 Lighting Recipes (incl. SafiDeen Champagne Cone & Sabr Warm Window)
// ---------------------------------------------------------------------------
function paintLightRecipe(st: PaintState) {
  onPlane(st, 2, () => {
    const { ctx, pal, spec, rand, horizonY, lightingId } = st;
    if (lightingId === "safideen_champagne_cone") {
      const cx = PW * 0.5;
      const bottom = Math.min(PH - 140, horizonY + 290);
      const coneCol = mixHex(pal.light, "#F8E3A8", 0.65);
      withSoftLayer(
        st,
        0.12,
        (lctx) => {
          const g = lctx.createLinearGradient(0, 0, 0, bottom);
          g.addColorStop(0, hexToRgba(coneCol, 0.42));
          g.addColorStop(0.65, hexToRgba(coneCol, 0.16));
          g.addColorStop(1, hexToRgba(coneCol, 0));
          lctx.fillStyle = g;
          lctx.beginPath();
          lctx.moveTo(cx - 52, 0);
          lctx.lineTo(cx + 52, 0);
          lctx.lineTo(cx + 310, bottom);
          lctx.lineTo(cx - 310, bottom);
          lctx.closePath();
          lctx.fill();
        },
        "screen",
      );
      addLight(st, cx, horizonY + 120, 170, true);
    } else if (lightingId === "sabr_warm_window") {
      // Soft off-top 7-band Gaussian-feathered warm sunbeams (zero floating mid-sky rectangular plank tops!)
      withSoftLayer(
        st,
        0.10,
        (lctx) => {
          const rayLen = PH + 520;
          for (let i = 0; i < 3; i++) {
            lctx.save();
            lctx.translate(PW * (0.34 + i * 0.22), -340);
            lctx.rotate(0.34);
            for (let b = 0; b < 7; b++) {
              const frac = b / 6;
              const wScale = 1.68 - frac * 1.40;
              const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
              const bandA = (0.18 / 3.3) * (0.28 + 0.88 * gauss);
              const topH = 44 * wScale;
              const botH = 108 * wScale;
              const g = lctx.createLinearGradient(0, 0, 0, rayLen);
              g.addColorStop(0, hexToRgba("#FFD588", 0));
              g.addColorStop(0.16, hexToRgba("#FFD588", bandA * 0.82));
              g.addColorStop(0.46, hexToRgba("#FFD588", bandA));
              g.addColorStop(0.84, hexToRgba("#FFD588", bandA * 0.24));
              g.addColorStop(1, hexToRgba("#FFD588", 0));
              lctx.fillStyle = g;
              lctx.beginPath();
              lctx.moveTo(-topH, 0);
              lctx.lineTo(topH, 0);
              lctx.lineTo(botH, rayLen);
              lctx.lineTo(-botH, rayLen);
              lctx.closePath();
              lctx.fill();
            }
            lctx.restore();
          }
        },
        "screen",
      );
    } else if (lightingId === "divine_beam" || spec.symbolicOnly) {
      const cx = PW * (0.42 + rand() * 0.16);
      const g = ctx.createLinearGradient(0, 0, 0, horizonY + 300);
      g.addColorStop(0, hexToRgba("#FFF3D0", 0.34));
      g.addColorStop(1, hexToRgba("#FFF3D0", 0));
      withSoftLayer(
        st,
        0.09,
        (lctx) => {
          lctx.fillStyle = g;
          lctx.beginPath();
          lctx.moveTo(cx - 70, 0);
          lctx.lineTo(cx + 70, 0);
          lctx.lineTo(cx + 260, horizonY + 300);
          lctx.lineTo(cx - 260, horizonY + 300);
          lctx.closePath();
          lctx.fill();
        },
        "screen",
      );
    } else if (lightingId === "noor_orb") {
      const x = PW * (0.42 + rand() * 0.16);
      const y = horizonY - 130 - rand() * 180;
      const g = ctx.createRadialGradient(x, y, 4, x, y, 210);
      g.addColorStop(0, "rgba(255,255,245,0.95)");
      g.addColorStop(0.18, hexToRgba(pal.light, 0.62));
      g.addColorStop(1, hexToRgba(pal.light, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 210, 0, Math.PI * 2);
      ctx.fill();
      addLight(st, x, y, 95, true);
    } else if (lightingId === "god_rays_arches" || lightingId === "golden_hour_sun") {
      const ang = (rand() < 0.5 ? -1 : 1) * (0.32 + rand() * 0.16);
      withSoftLayer(
        st,
        0.10,
        (lctx) => {
          const rayLen = PH + 560;
          for (let i = 0; i < 5; i++) {
            lctx.save();
            lctx.translate(PW * (0.18 + i * 0.18), -340);
            lctx.rotate(ang);
            for (let b = 0; b < 7; b++) {
              const frac = b / 6;
              const wScale = 1.68 - frac * 1.40;
              const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
              const bandA = (0.11 / 3.3) * (0.28 + 0.88 * gauss);
              const topH = 32 * wScale;
              const botH = 88 * wScale;
              const g = lctx.createLinearGradient(0, 0, 0, rayLen);
              g.addColorStop(0, hexToRgba(pal.light, 0));
              g.addColorStop(0.16, hexToRgba(pal.light, bandA * 0.85));
              g.addColorStop(0.5, hexToRgba(pal.light, bandA));
              g.addColorStop(1, hexToRgba(pal.light, 0));
              lctx.fillStyle = g;
              lctx.beginPath();
              lctx.moveTo(-topH, 0);
              lctx.lineTo(topH, 0);
              lctx.lineTo(botH, rayLen);
              lctx.lineTo(-botH, rayLen);
              lctx.closePath();
              lctx.fill();
            }
            lctx.restore();
          }
        },
        "screen",
      );
    } else if (lightingId === "moonlight_split") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createLinearGradient(0, 0, 0, horizonY);
      g.addColorStop(0, "rgba(180,210,255,0.14)");
      g.addColorStop(1, "rgba(180,210,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, PW, horizonY);
      ctx.restore();
    }
  });
}

// ---------------------------------------------------------------------------
// Plane 3: All 12 Foreground Framing Elements (`depth = 0.95`)
// ---------------------------------------------------------------------------
function resolveForegroundKind(st: PaintState): KidsCinemaForegroundKind {
  if (st.spec.foreground) return st.spec.foreground;
  if (st.envId === "night_sea_ship_deck") return "ship_rope";
  if (st.envId === "library_study" || st.envId === "scroll_and_ink_desk") return "bookshelf_edge";
  if (st.envId === "lantern_alley_ramadan") return "lantern_string";
  if (st.envId === "olive_grove_dawn") return "olive_branches";
  if (st.envId === "flower_meadow_spring") return "flower_bed";
  if (st.isInterior) return "arch_frame";
  return st.rand() < 0.5 ? "palm_fronds" : "rocks";
}

function paintForegroundPlane(st: PaintState) {
  onPlane(st, 3, () => {
    const kind = resolveForegroundKind(st);
    const { ctx, pal, rand } = st;
    const col = mixHex(pal.near, "#03050A", 0.52);

    // Subtle near-ground floor lip on every shot so Plane 3 always carries valid depth pixels
    const lipG = ctx.createLinearGradient(0, PH - 130, 0, PH);
    lipG.addColorStop(0, hexToRgba(col, 0));
    lipG.addColorStop(1, hexToRgba(col, 0.78));
    ctx.fillStyle = lipG;
    ctx.fillRect(0, PH - 130, PW, 130);

    if (kind === "none") return;

    withSoftLayer(st, 0.26, (fctx) => {
      fctx.fillStyle = col;
      fctx.strokeStyle = col;
      switch (kind) {
        case "arch_frame": {
          fctx.beginPath();
          fctx.rect(0, 0, PW, PH);
          pointedArchPath(fctx, 68, 96, PW - 136, PH + 220, true);
          fctx.fill("evenodd");
          if (st.isSafiGold || st.isSabr) {
            fctx.strokeStyle = hexToRgba(pal.accent, 0.5);
            fctx.lineWidth = 4;
            pointedArchPath(fctx, 68, 96, PW - 136, PH + 220);
            fctx.stroke();
          }
          break;
        }
        case "window_frame": {
          fctx.beginPath();
          fctx.rect(0, 0, PW, PH);
          fctx.rect(58, 80, PW - 116, PH - 180);
          fctx.fill("evenodd");
          break;
        }
        case "curtain_drape": {
          for (const s of [0, 1]) {
            const xEdge = s === 0 ? 0 : PW;
            const dir = s === 0 ? 1 : -1;
            fctx.beginPath();
            fctx.moveTo(xEdge, 0);
            fctx.lineTo(xEdge + dir * 210, 0);
            fctx.quadraticCurveTo(xEdge + dir * 95, PH * 0.45, xEdge + dir * 55, PH * 0.72);
            fctx.quadraticCurveTo(xEdge + dir * 130, PH * 0.88, xEdge + dir * 90, PH);
            fctx.lineTo(xEdge, PH);
            fctx.closePath();
            fctx.fill();
          }
          break;
        }
        case "lantern_string": {
          fctx.lineWidth = 5;
          fctx.beginPath();
          fctx.moveTo(-20, 90);
          fctx.quadraticCurveTo(PW * 0.5, 220, PW + 20, 95);
          fctx.stroke();
          for (const lx of [PW * 0.14, PW * 0.86]) {
            paintLantern(st, lx, 185, 22, mixHex(pal.accent, col, 0.35));
          }
          break;
        }
        case "palm_fronds": {
          paintPalm(st, -35, PH + 60, 1060, col);
          paintPalm(st, PW + 35, PH + 80, 1020, col);
          break;
        }
        case "olive_branches": {
          fctx.lineCap = "round";
          for (const s of [0, 1]) {
            const sx = s === 0 ? -16 : PW + 16;
            const dir = s === 0 ? 1 : -1;
            const p1x = sx + dir * 135;
            const p1y = 132;
            const p2x = sx + dir * 245;
            const p2y = 228;
            // Tapered graceful primary olive bough (drawn as 3 decreasing-width segments)
            for (let seg = 0; seg < 6; seg++) {
              const u0 = seg / 6;
              const u1 = (seg + 1) / 6;
              const pt = (u: number) => {
                const o = 1 - u;
                return {
                  x: o * o * sx + 2 * o * u * p1x + u * u * p2x,
                  y: o * o * 78 + 2 * o * u * p1y + u * u * p2y,
                };
              };
              const a = pt(u0);
              const b = pt(u1);
              fctx.lineWidth = 8.5 - u0 * 5.2;
              fctx.beginPath();
              fctx.moveTo(a.x, a.y);
              fctx.lineTo(b.x, b.y);
              fctx.stroke();
            }
            // Delicate upper secondary twig
            fctx.lineWidth = 4.2;
            fctx.beginPath();
            fctx.moveTo(sx + dir * 55, 102);
            fctx.quadraticCurveTo(sx + dir * 155, 92, sx + dir * 238, 128);
            fctx.stroke();

            // Natural alternating pointed almond leaves along the curved stem
            for (let k = 0; k < 10; k++) {
              const u = (k + 0.5) / 10.5;
              const o = 1 - u;
              const lx = o * o * sx + 2 * o * u * p1x + u * u * p2x;
              const ly = o * o * 78 + 2 * o * u * p1y + u * u * p2y;
              const side = k % 2 === 0 ? 1 : -1;
              const leafLen = 34 - u * 10;
              const leafWid = 9 - u * 2.2;
              const ang = dir * (0.55 + side * 0.58) + (s === 1 ? Math.PI : 0) * 0;
              fctx.save();
              fctx.translate(lx, ly);
              fctx.rotate(dir === 1 ? 0.52 + side * 0.55 : Math.PI - 0.52 - side * 0.55);
              fctx.beginPath();
              fctx.moveTo(0, 0);
              fctx.quadraticCurveTo(leafLen * 0.48, -leafWid, leafLen, 0);
              fctx.quadraticCurveTo(leafLen * 0.48, leafWid, 0, 0);
              fctx.closePath();
              fctx.fill();
              fctx.restore();
              void ang;
            }
          }
          break;
        }
        case "reeds": {
          fctx.lineCap = "round";
          for (const s of [0, 1]) {
            for (let k = 0; k < 14; k++) {
              const rx = s === 0 ? 15 + k * 18 : PW - 15 - k * 18;
              const rh = 220 + rand() * 260;
              fctx.lineWidth = 5;
              fctx.beginPath();
              fctx.moveTo(rx, PH + 10);
              fctx.quadraticCurveTo(rx + (s === 0 ? 28 : -28), PH - rh * 0.6, rx + (s === 0 ? 52 : -52), PH - rh);
              fctx.stroke();
            }
          }
          break;
        }
        case "ship_rope": {
          fctx.fillRect(0, PH - 95, PW, 105);
          fctx.lineWidth = 11;
          fctx.beginPath();
          fctx.moveTo(75, -20);
          fctx.quadraticCurveTo(130, PH * 0.5, 45, PH);
          fctx.moveTo(PW - 65, -20);
          fctx.quadraticCurveTo(PW - 140, PH * 0.45, PW - 40, PH);
          fctx.stroke();
          break;
        }
        case "flower_bed": {
          fctx.beginPath();
          fctx.moveTo(0, PH - 95);
          for (let x = 0; x <= PW; x += 40) {
            fctx.lineTo(x, PH - 115 - Math.sin(x * 0.02) * 28);
          }
          fctx.lineTo(PW, PH);
          fctx.lineTo(0, PH);
          fctx.closePath();
          fctx.fill();
          fctx.fillStyle = mixHex(pal.light, "#FFB6C9", 0.4);
          for (let i = 0; i < 22; i++) {
            fctx.beginPath();
            fctx.arc(30 + i * 52, PH - 115 - (i % 3) * 16, 9, 0, Math.PI * 2);
            fctx.fill();
          }
          break;
        }
        case "bookshelf_edge": {
          fctx.fillRect(0, 0, 74, PH);
          fctx.fillRect(PW - 74, 0, 74, PH);
          break;
        }
        case "rocks":
        default: {
          for (const s of [0, 1]) {
            const rx = s === 0 ? 90 : PW - 90;
            fctx.beginPath();
            fctx.moveTo(rx - 190, PH + 20);
            fctx.quadraticCurveTo(rx, PH - 240, rx + 190, PH + 20);
            fctx.closePath();
            fctx.fill();
          }
          break;
        }
      }
    });
  });
}

function paintCompositeTexture(st: PaintState) {
  if (st.styleId === "flat_vector_safideen" || st.styleId === "safideen_velvet_gold") return;
  const n = st.styleId === "storybook_cartoon_saloon" ? 85 : 46;
  const a = st.styleId === "storybook_cartoon_saloon" ? 0.068 : 0.04;
  withSoftLayer(
    st,
    0.0625,
    (lctx) => {
      for (let i = 0; i < n; i++) {
        const r = 60 + st.rand() * 160;
        lctx.fillStyle = st.rand() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
        lctx.beginPath();
        lctx.ellipse(
          st.rand() * PW,
          st.rand() * PH,
          r,
          r * (0.5 + st.rand() * 0.5),
          st.rand() * Math.PI,
          0,
          Math.PI * 2,
        );
        lctx.fill();
      }
    },
    "soft-light",
  );
}

// ---------------------------------------------------------------------------
// Environment router covering ALL 44 environments
// ---------------------------------------------------------------------------
function paintEnvironmentPlanes(st: PaintState) {
  switch (st.envId) {
    case "desert_dunes":
      paintDesertScene(st);
      break;
    case "starlit_caravan_trail":
      paintDesertScene(st, { caravanTrail: true });
      break;
    case "desert_well_oasis_night":
      paintDesertScene(st, { well: true });
      break;
    case "safideen_starburst_desert_horizon":
      paintDesertScene(st, { starburst: true });
      break;
    case "old_town":
      paintTownOrMasjidScene(st, "town");
      break;
    case "masjid_exterior":
      paintTownOrMasjidScene(st, "masjid");
      break;
    case "minaret_rooftops_fajr":
      paintTownOrMasjidScene(st, "rooftops");
      break;
    case "souq_market":
      paintTownOrMasjidScene(st, "souq");
      break;
    case "lantern_alley_ramadan":
      paintTownOrMasjidScene(st, "lantern_alley");
      break;
    case "masjid_interior":
    case "home_interior":
    case "library_study":
    case "scroll_and_ink_desk":
      paintClassicInteriorScene(st);
      break;
    case "rain_courtyard_fountain":
      paintCourtyardWaterScene(st, "rain_fountain");
      break;
    case "wudu_courtyard_marble":
      paintCourtyardWaterScene(st, "wudu_marble");
      break;
    case "andalusian_arch_garden_pool":
      paintCourtyardWaterScene(st, "andalusian_pool");
      break;
    case "olive_grove_dawn":
      paintGroveOrMeadowScene(st, "olive");
      break;
    case "palm_grove_harvest":
      paintGroveOrMeadowScene(st, "palm_harvest");
      break;
    case "flower_meadow_spring":
      paintGroveOrMeadowScene(st, "flower_meadow");
      break;
    case "autumn_orchard":
      paintGroveOrMeadowScene(st, "autumn");
      break;
    case "misty_bamboo_bridge_path":
      paintGroveOrMeadowScene(st, "bamboo_bridge");
      break;
    case "snowy_mountain_masjid":
      paintSnowyOrTerracedMountainScene(st, true);
      break;
    case "terraced_mountain_village_dusk":
      paintSnowyOrTerracedMountainScene(st, false);
      break;
    case "river_valley_waterwheel":
    case "night_sea_ship_deck":
    case "ancient_ruins_lesson":
    case "cave_mouth_mountain_night":
    case "observatory_dome_stars":
      paintWaterwheelOrRuinsOrCaveOrShipOrObservatory(st);
      break;
    case "sabr_moonlit_prayer_room":
    case "sabr_emerald_masjid_door":
    case "sabr_rainy_highway_safar":
    case "sabr_candle_sapling_hope":
    case "sabr_chasm_bridge_of_light":
    case "sabr_mushaf_lectern_noor":
    case "safideen_velvet_minaret_skyline":
    case "safideen_champagne_spotlight_arch":
    case "safideen_seven_orbs_sanctuary":
      paintSabrOrSafiSignatureScene(st);
      break;
    case "oasis":
    case "mountain_valley":
    case "garden_paradise":
    case "akhirah_plain":
    case "sea_shore":
    case "night_sky_open":
    case "path_to_gate":
    default:
      paintLegacyRemainingScene(st);
      break;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export async function paintProceduralCartoonPlate(params: {
  spec: KidsCinemaShotSpec;
  styleMode: KidsCinemaStyleMode;
  seed: number;
}): Promise<{
  png: Buffer;
  layout: KidsCinemaPlateLayout;
  layers: Array<{ depth: number; png: Buffer }>;
}> {
  const { createCanvas } = await import("@napi-rs/canvas");
  const canvas = createCanvas(PW, PH);
  const ctx = canvas.getContext("2d");
  const layerCanvases: [Canvas, Canvas, Canvas, Canvas] = [
    createCanvas(PW, PH),
    createCanvas(PW, PH),
    createCanvas(PW, PH),
    createCanvas(PW, PH),
  ];
  const planes: [Ctx, Ctx, Ctx, Ctx] = [
    layerCanvases[0].getContext("2d"),
    layerCanvases[1].getContext("2d"),
    layerCanvases[2].getContext("2d"),
    layerCanvases[3].getContext("2d"),
  ];

  const seed = (params.seed ^ Math.imul(params.spec.shotIndex + 1, 0x9e3779b1)) >>> 0;
  const rand = mulberry32(seed);
  const noise = createNoise2D(mulberry32(seed ^ 0x5bd1e995));
  const spec = params.spec;
  const envId = String(spec.environment);
  const styleId = String(params.styleMode);
  const lightingId = String(spec.lighting);
  const isInterior = INTERIOR_ENVS.has(envId);
  const isSabr = styleId === "sabr_3d_diorama" || envId.startsWith("sabr_");
  const isSafiGold = styleId === "safideen_velvet_gold" || envId.startsWith("safideen_");
  const isNight =
    spec.timeOfDay === "night" ||
    spec.timeOfDay === "tahajjud" ||
    envId.includes("night") ||
    envId === "starlit_caravan_trail" ||
    envId === "observatory_dome_stars" ||
    isSafiGold;

  const st: PaintState = {
    ctx,
    planes,
    mk: (w: number, h: number) => createCanvas(w, h),
    rand,
    noise,
    pal: adaptPaletteForStyle(spec.palette, styleId, envId),
    spec,
    style: params.styleMode,
    styleId,
    envId,
    lightingId,
    horizonY: PH * (isInterior ? 0.65 + rand() * 0.05 : 0.6 + rand() * 0.06),
    lights: [],
    isNight,
    isInterior,
    isSabr,
    isSafiGold,
  };

  // Plane 0: Sky / Interior backdrop + stars + moon/sun + clouds
  onPlane(st, 0, () => {
    if (!isInterior || envId === "observatory_dome_stars") {
      paintSkyBackdrop(st);
      if (isNight || spec.timeOfDay === "fajr") paintStars(st);
      if (
        isNight ||
        (spec.timeOfDay === "fajr" && rand() < 0.5) ||
        envId === "night_sky_open"
      ) {
        if (envId !== "safideen_starburst_desert_horizon") paintMoon(st);
      } else {
        paintSun(st);
      }
      paintClouds(st);
    } else {
      paintInteriorBackdrop(st);
    }
  });

  // Planes 1 & 2: Environment far & midground hero compositions
  paintEnvironmentPlanes(st);

  // Plane 2: Volumetric lighting recipe
  paintLightRecipe(st);

  // Plane 3: Foreground depth framing
  paintForegroundPlane(st);

  // Main composite plate (for single-plate callers, dHash, and thumbnails)
  ctx.drawImage(layerCanvases[0], 0, 0);
  ctx.drawImage(layerCanvases[1], 0, 0);
  if (!isInterior) {
    paintHaze(
      st,
      st.horizonY + 28,
      72,
      spec.weather === "mist" || spec.weather === "drizzle_mist" ? 0.42 : 0.16,
    );
  }
  ctx.drawImage(layerCanvases[2], 0, 0);
  ctx.drawImage(layerCanvases[3], 0, 0);
  paintCompositeTexture(st);

  const hy01 = Number((st.horizonY / PH).toFixed(4));
  const skyBottom01 = isInterior && envId !== "observatory_dome_stars"
    ? 0
    : Number(Math.max(0.2, (st.horizonY - 260) / PH).toFixed(4));

  const layout: KidsCinemaPlateLayout = {
    horizonY01: hy01,
    skyBottom01,
    lights: st.lights.slice(0, 24),
    hasMoon: Boolean(st.moon),
    ...(st.moon
      ? { moon: { x01: st.moon.x / PW, y01: st.moon.y / PH, r01: st.moon.r / PW } }
      : {}),
    depthBands: [
      { top01: 0, bottom01: Number(Math.max(0.18, hy01 - 0.12).toFixed(3)), depth: 0.0 },
      {
        top01: Number(Math.max(0.12, hy01 - 0.16).toFixed(3)),
        bottom01: Number(Math.min(0.86, hy01 + 0.06).toFixed(3)),
        depth: 0.3,
      },
      {
        top01: Number(Math.max(0.24, hy01 - 0.08).toFixed(3)),
        bottom01: Number(Math.min(0.96, hy01 + 0.26).toFixed(3)),
        depth: 0.62,
      },
      { top01: Number(Math.min(0.88, hy01 + 0.18).toFixed(3)), bottom01: 1, depth: 0.95 },
    ],
  };

  const png = canvas.toBuffer("image/png");
  const layers = PROCEDURAL_LAYER_DEPTHS.map((depth, idx) => ({
    depth,
    png: layerCanvases[idx].toBuffer("image/png"),
  }));

  return { png, layout, layers };
}
