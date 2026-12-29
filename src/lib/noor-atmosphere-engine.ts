import * as culori from "culori";
import { createNoise2D } from "simplex-noise";
import type { TikTokCinemaBeat, TikTokCinemaSceneId } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 8.2 — SHARED ATMOSPHERE & SKY BACKDROP CACHE ENGINE
 *
 * Self-contained procedural depth, atmospheric haze, dust motes, low ground fog,
 * light breathing, foreground bokeh framing, and LRU offscreen sky backdrop cache.
 * Zero paid assets, zero faces/women/animals, 100% deterministic from `tSec`.
 */

const W = 1080;
const H = 1920;

export type OffscreenCanvasFactory = (w: number, h: number) => any;
export type AtmosphereStyle = "interior_warm" | "safi_gold" | "sabr_dark" | "nature";

let activeCanvasFactory: OffscreenCanvasFactory | undefined;

export function setAtmosphereCanvasFactory(fn: OffscreenCanvasFactory | undefined): void {
  activeCanvasFactory = fn;
}

export function getAtmosphereCanvasFactory(): OffscreenCanvasFactory | undefined {
  return activeCanvasFactory;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const hexAlphaMemo = new Map<string, string>();

export function hexAlpha(hex: string, alpha: number): string {
  const a = clamp01(alpha);
  const key = `${hex}|${a.toFixed(3)}`;
  const cached = hexAlphaMemo.get(key);
  if (cached) return cached;
  let out = `rgba(245, 199, 107, ${a.toFixed(3)})`;
  try {
    const c = culori.rgb(hex);
    if (c) {
      const r = Math.round(clamp01(c.r) * 255);
      const g = Math.round(clamp01(c.g) * 255);
      const b = Math.round(clamp01(c.b) * 255);
      out = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    }
  } catch {
    // fallback preserved
  }
  if (hexAlphaMemo.size >= 512) hexAlphaMemo.clear();
  hexAlphaMemo.set(key, out);
  return out;
}

const oklchMixMemo = new Map<string, string>();

function oklchMixLocal(hexA: string, hexB: string, t: number): string {
  const tc = clamp01(t);
  const key = `${hexA}|${hexB}|${tc.toFixed(3)}`;
  const cached = oklchMixMemo.get(key);
  if (cached) return cached;
  let out = hexA;
  try {
    const fn = culori.interpolate([hexA, hexB], "oklch");
    out = culori.formatHex(fn(tc)) || hexA;
  } catch {
    // fallback preserved
  }
  if (oklchMixMemo.size >= 512) oklchMixMemo.clear();
  oklchMixMemo.set(key, out);
  return out;
}

export const ATMO_NOISE_2D = createNoise2D(mulberry32(0x82a7411e));

interface SkyBackdropEntry {
  canvas: any;
  width: number;
  height: number;
}

const skyBackdropLru = new Map<string, SkyBackdropEntry>();
const SKY_PAD_X = 96;

/**
 * Returns a cached sky backdrop canvas (LRU size <= 3, recycling evicted canvases when dimensions match).
 * Keyed solely on static visual sky attributes (never shotIndex so multiple plans reuse cache safely).
 */
export function getCachedSkyBackdrop(
  beat: TikTokCinemaBeat,
  paintStatic: (offCtx: any, padX: number) => void,
): any | null {
  const factory = activeCanvasFactory;
  if (!factory) return null;

  const w = W + SKY_PAD_X * 2;
  const h = Math.max(400, Math.round(beat.horizonY + 80));
  const pal = beat.palette;
  const key = `${beat.sceneId}|${pal.skyZenith}|${pal.skyMid}|${pal.skyHorizon}|${pal.farHorizon}|${beat.horizonY}|${beat.lightSource.x01}|${beat.lightSource.y01}|${beat.weather}`;

  const existing = skyBackdropLru.get(key);
  if (existing && existing.width === w && existing.height === h) {
    skyBackdropLru.delete(key);
    skyBackdropLru.set(key, existing);
    return existing.canvas;
  }

  let canvas: any = null;
  if (skyBackdropLru.size >= 3) {
    const oldestKey = skyBackdropLru.keys().next().value;
    if (oldestKey !== undefined) {
      const evicted = skyBackdropLru.get(oldestKey);
      skyBackdropLru.delete(oldestKey);
      if (evicted && evicted.width === w && evicted.height === h) {
        canvas = evicted.canvas;
      }
    }
  }

  if (!canvas) {
    canvas = factory(w, h);
  }
  const offCtx = canvas.getContext("2d");
  offCtx.clearRect(0, 0, w, h);
  offCtx.save();
  paintStatic(offCtx, SKY_PAD_X);
  offCtx.restore();

  skyBackdropLru.set(key, { canvas, width: w, height: h });
  return canvas;
}

function classifyAtmosphereStyle(sceneId: TikTokCinemaSceneId): AtmosphereStyle {
  if (
    sceneId === "sabr_masjid_brothers_salam" ||
    sceneId === "sabr_warm_room_nasiha" ||
    sceneId === "scene_reading_book_sanctuary" ||
    sceneId === "scene_lantern_dark_corridor" ||
    sceneId === "scene_warm_home_hearth_mercy"
  ) {
    return "interior_warm";
  }
  if (sceneId.startsWith("safi_")) return "safi_gold";
  if (sceneId.startsWith("sabr_")) return "sabr_dark";
  return "nature";
}

function getCornerShapeKind(sceneId: TikTokCinemaSceneId): "dune_grass" | "angular_rock" | "leaf_blob" {
  if (
    sceneId === "scene_desert_dunes_footsteps" ||
    sceneId === "scene_hourglass_passing_time"
  ) {
    return "dune_grass";
  }
  if (
    sceneId === "scene_epic_halal_battle" ||
    sceneId === "scene_raging_fire_warning" ||
    sceneId === "scene_cave_boulder_relief" ||
    sceneId === "scene_shattering_iron_chains" ||
    sceneId === "scene_fortress_shield_citadel"
  ) {
    return "angular_rock";
  }
  return "leaf_blob";
}

/**
 * Draws living atmospheric layers shared across ALL worlds:
 *   - Drifting light-shaft dust motes
 *   - Low drifting ground fog bands
 *   - Bounded subtle light-source breathing glow
 *   - Out-of-focus foreground depth foliage/rocks in bottom corners ONLY (`nature` scenes)
 */
export function drawAmbientAtmosphere(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  camPanX: number,
  voiceEnergy: number,
): void {
  const style = classifyAtmosphereStyle(beat.sceneId);
  const pal = beat.palette;
  const seedBase = hashString(beat.sceneId);

  const lx = beat.lightSource.x01 * W - camPanX * 0.1;
  const ly = beat.lightSource.y01 * H;
  const hy = beat.horizonY;

  ctx.save();

  // a) Light-shaft dust motes
  const moteCount = style === "interior_warm" ? 18 : 22;
  const moteCol = style === "nature" ? pal.celestialCore : "#FFF3C8";
  const bandTop = Math.min(hy - 180, ly + 40);
  const bandSpan = Math.max(180, hy - bandTop);

  for (let i = 0; i < moteCount; i++) {
    const spread = 35 + ((i * 89 + (seedBase % 97)) % 225);
    const dir = i % 2 === 0 ? 1 : -1;
    const speedY = 6 + ((i * 7 + (seedBase % 11)) % 9); // 6..14 px/s
    const phaseX = i * 2.3 + (seedBase % 19) * 0.37;
    const mx = lx + Math.sin(tSec * 0.35 + phaseX) * spread;
    const rawY = ((i * 71 + (seedBase % 53)) % bandSpan) + tSec * speedY * dir;
    const wrappedY = ((rawY % bandSpan) + bandSpan) % bandSpan;
    const my = bandTop + wrappedY;
    const mr = 1.2 + (i % 5) * 0.3; // 1.2..2.4 px
    // C∞ sin² boundary fade ensures dust motes never pop or kink when wrapping across bandTop/bandBottom
    const edgeSin = Math.sin((wrappedY / bandSpan) * Math.PI);
    const edgeFade = edgeSin * edgeSin;
    const ma = (0.15 + 0.4 * (0.5 + 0.5 * Math.sin(tSec * (1.2 + (i % 4) * 0.35) + i * 1.9))) * edgeFade;
    if (ma < 0.004) continue;

    if (mr >= 1.8) {
      // Near-field 35mm optical soft bokeh halo around larger light-shaft dust motes
      const haloR = mr * 3.1;
      const mg = ctx.createRadialGradient(mx, my, mr * 0.25, mx, my, haloR);
      mg.addColorStop(0, hexAlpha(moteCol, ma));
      mg.addColorStop(0.42, hexAlpha(moteCol, ma * 0.36));
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, haloR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = hexAlpha(moteCol, ma);
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // b) Low drifting ground fog (wrapSpan exceeds 2 * 480px horizontal radius + sine envelope = 0% wrap pop!)
  const fogAlpha =
    style === "nature"
      ? 0.1
      : style === "sabr_dark"
        ? 0.08
        : style === "safi_gold"
          ? 0.06
          : 0.04;
  const fogCol =
    style === "nature"
      ? pal.skyHorizon
      : style === "interior_warm"
        ? "#E8C9A0"
        : "#9AA6BC";
  const wrapSpan = W + 1080;

  for (let f = 0; f < 5; f++) {
    const fSpd = 8 + ((f * 3 + (seedBase % 5)) % 9); // 8..16 px/s
    const rawX = f * 432 + 280 + tSec * fSpd - camPanX * 0.7;
    const wrappedX = ((rawX % wrapSpan) + wrapSpan) % wrapSpan;
    const fu = wrappedX / wrapSpan;
    const fx = wrappedX - 540;
    const fy = hy + 14 + (f % 2) * 44 + Math.sin(tSec * 0.45 + f * 1.4) * 8;
    const fRad = 165 + (f % 2) * 35;
    const fSin = Math.sin(fu * Math.PI);
    const fEnv = fSin * fSin;
    const effFogA = fogAlpha * fEnv;
    if (effFogA < 0.003) continue;

    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(2.4, 0.35);
    const fg = ctx.createRadialGradient(0, 0, 8, 0, 0, fRad);
    fg.addColorStop(0, hexAlpha(fogCol, effFogA));
    fg.addColorStop(0.55, hexAlpha(fogCol, effFogA * 0.45));
    fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 0, fRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // c) Light breathing halo (strictly bounded fillRect!)
  const brR = 260;
  const brAlpha = clamp01(0.05 + 0.03 * Math.sin(tSec * 0.6) + 0.04 * clamp01(voiceEnergy));
  const brCol = style === "nature" ? pal.celestialGlow : "#F6D27A";
  const rx0 = Math.max(0, Math.floor(lx - brR));
  const ry0 = Math.max(0, Math.floor(ly - brR));
  const rx1 = Math.min(W, Math.ceil(lx + brR));
  const ry1 = Math.min(H, Math.ceil(ly + brR));
  if (rx1 > rx0 && ry1 > ry0) {
    const lg = ctx.createRadialGradient(lx, ly, 10, lx, ly, brR);
    lg.addColorStop(0, hexAlpha(brCol, brAlpha));
    lg.addColorStop(0.5, hexAlpha(brCol, brAlpha * 0.4));
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
  }

  // c2) Subtle C∞ 5-band Gaussian-feathered volumetric atmospheric light shafts tied to beat.lightSource & voiceEnergy
  const shaftIntensity =
    (style === "interior_warm" ? 0.044 : style === "safi_gold" ? 0.050 : 0.038) *
    (0.84 + 0.16 * Math.sin(tSec * 0.72 + (seedBase % 17)) + 0.22 * clamp01(voiceEnergy));
  if (shaftIntensity > 0.005) {
    const shaftCol = style === "nature" ? pal.celestialCore : "#FFE8B0";
    const tiltDir = lx < W * 0.5 ? 1 : -1;
    const featherBands = 5;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const spreadX = (sIdx - 1) * 105;
      const sx0 = lx + spreadX * 0.35;
      const sy0 = Math.max(-40, ly - 20);
      const sx1 = sx0 + tiltDir * (145 + sIdx * 36) + spreadX;
      const sy1 = Math.min(H - 120, hy + 260);
      const baseHalfTop = 28 + sIdx * 10;
      const baseHalfBot = 95 + sIdx * 24;
      const sway = Math.sin(tSec * 0.55 + sIdx * 1.65) * 14;
      const baseAlpha = shaftIntensity * (1 - sIdx * 0.16);
      for (let bi = 0; bi < featherBands; bi++) {
        const frac = bi / (featherBands - 1);
        const wScale = 1.55 - frac * 1.12;
        const halfTop = baseHalfTop * wScale;
        const halfBot = baseHalfBot * wScale;
        const gauss = Math.exp(-Math.pow((1 - frac) * 1.65, 2));
        const bandA = (baseAlpha / 2.65) * (0.28 + 0.85 * gauss);
        const sg = ctx.createLinearGradient(sx0, sy0, sx1 + sway, sy1);
        sg.addColorStop(0, "rgba(0,0,0,0)");
        sg.addColorStop(0.18, hexAlpha(shaftCol, bandA));
        sg.addColorStop(0.62, hexAlpha(shaftCol, bandA * 0.45));
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx0 - halfTop, sy0);
        ctx.lineTo(sx0 + halfTop, sy0);
        ctx.lineTo(sx1 + sway + halfBot, sy1);
        ctx.lineTo(sx1 + sway - halfBot, sy1);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // c3) Subtle C∞ horizon warm ground-bounce atmospheric lift (harmonizes actor grounding with sky light)
  const bounceAlpha =
    (style === "interior_warm" ? 0.046 : style === "safi_gold" ? 0.052 : style === "nature" ? 0.040 : 0.032) *
    (0.86 + 0.14 * Math.sin(tSec * 0.64 + (seedBase % 13)) + 0.20 * clamp01(voiceEnergy));
  if (bounceAlpha > 0.004) {
    const bounceCol = style === "nature" ? pal.accentWarm || pal.skyHorizon : "#F8DF9C";
    const by0 = Math.max(0, Math.floor(hy - 90));
    const by1 = Math.min(H, Math.ceil(hy + 150));
    if (by1 > by0) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bg = ctx.createLinearGradient(0, by0, 0, by1);
      bg.addColorStop(0, "rgba(0,0,0,0)");
      bg.addColorStop(0.42, hexAlpha(bounceCol, bounceAlpha));
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, by0, W, by1 - by0);
      ctx.restore();
    }
  }

  // c4) Pass 9: Dual-depth C∞ parallax micro-sparkle bokeh layer synced to voiceEnergy (0 wrap pop!)
  const sparkleGain = 0.24 + 0.34 * clamp01(voiceEnergy);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let sp = 0; sp < 10; sp++) {
    const depth = sp % 2 === 0 ? 1.0 : 0.45; // near warm bokeh vs far cool shimmer
    const spanY = Math.max(260, hy - 140);
    const speed = (10 + (sp % 4) * 4) * depth;
    const rawU = ((((sp * 0.137 + (seedBase % 31) * 0.019) + (tSec * speed) / spanY) % 1) + 1) % 1;
    const edgeS = Math.sin(rawU * Math.PI);
    const edgeEnv = edgeS * edgeS;
    const twinkle = 0.55 + 0.45 * Math.sin(tSec * (1.8 + (sp % 3) * 0.5) + sp * 2.1);
    const alphaSp = sparkleGain * edgeEnv * twinkle * (depth > 0.7 ? 0.30 : 0.20);
    if (alphaSp < 0.005) continue;
    const sx = 120 + ((sp * 197 + (seedBase % 89) * 11) % 840) + Math.sin(tSec * 0.48 + sp * 1.4) * (24 * depth) - camPanX * (0.28 * depth);
    const sy = hy - 20 - rawU * spanY;
    const sr = depth > 0.7 ? 4.4 : 2.1;
    const colSp = depth > 0.7 ? "#FFF4D2" : pal.celestialCore || "#E2F1FF";
    const sg = ctx.createRadialGradient(sx, sy, 0.4, sx, sy, sr * 2.4);
    sg.addColorStop(0, hexAlpha(colSp, alphaSp));
    sg.addColorStop(0.5, hexAlpha(colSp, alphaSp * 0.35));
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // d) Foreground depth plane (`nature` only, bottom outer corners strictly outside center band [170..910])
  if (style === "nature") {
    const cornerShape = getCornerShapeKind(beat.sceneId);
    const coreColor = oklchMixLocal(pal.vignetteDark, pal.nearArchitecture, 0.3);

    const drawCornerClump = (cxPos: number, cyPos: number, size: number, side: -1 | 1, idx: number) => {
      const sway =
        Math.sin(tSec * 0.9 + idx * 1.3 + side) * 3.5 +
        Math.sin(tSec * 2.15 + idx * 2.0) * 1.1;
      const drawAtX = cxPos + sway;
      const haloR = size * 1.25;

      // Soft defocused outer halo first (clamped bounding quad for Skia speed)
      const hGrad = ctx.createRadialGradient(drawAtX, cyPos, size * 0.18, drawAtX, cyPos, haloR);
      hGrad.addColorStop(0, hexAlpha(coreColor, 0.32));
      hGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hGrad;
      ctx.fillRect(drawAtX - haloR, cyPos - haloR, haloR * 2, haloR * 2);

      // Solid silhouette core
      ctx.fillStyle = hexAlpha(coreColor, 0.86);
      ctx.strokeStyle = hexAlpha(coreColor, 0.86);

      if (cornerShape === "dune_grass") {
        ctx.lineCap = "round";
        for (let b = 0; b < 5; b++) {
          const bx = drawAtX + (b - 2) * (size * 0.14);
          const bladeFlutter = Math.sin(tSec * 2.5 + idx * 1.1 + b * 0.85) * 2.4;
          const tipX = bx - side * (size * 0.18) + sway * 1.1 + bladeFlutter;
          const tipY = cyPos - size * (0.88 + (b % 3) * 0.20);
          ctx.lineWidth = 4.6 + (b % 2) * 2.2;
          ctx.beginPath();
          ctx.moveTo(bx, cyPos + size * 0.45);
          ctx.quadraticCurveTo(bx - side * 5 + bladeFlutter * 0.35, cyPos - size * 0.38, tipX, tipY);
          ctx.stroke();
        }
      } else if (cornerShape === "angular_rock") {
        ctx.beginPath();
        ctx.moveTo(drawAtX - size * 0.65, cyPos + size * 0.55);
        ctx.lineTo(drawAtX - size * 0.48, cyPos - size * 0.38);
        ctx.lineTo(drawAtX - size * 0.08, cyPos - size * 0.72);
        ctx.lineTo(drawAtX + size * 0.42, cyPos - size * 0.32);
        ctx.lineTo(drawAtX + size * 0.60, cyPos + size * 0.55);
        ctx.closePath();
        ctx.fill();
      } else {
        // Organic tapered botanical olive/cypress leaf sprays arching gently inward (replaces 3 flat circles!)
        const inward = -side; // +1 for left corner arching right, -1 for right corner arching left
        for (let l = 0; l < 5; l++) {
          const frac = l / 4;
          const ang = -Math.PI * 0.5 + inward * (0.18 + frac * 0.68) + Math.sin(tSec * 1.7 + idx + l * 0.9) * 0.035;
          const len = size * (0.85 + (l % 2) * 0.22);
          const ox = drawAtX;
          const oy = cyPos + size * 0.34;
          const ex = ox + Math.cos(ang) * len;
          const ey = oy + Math.sin(ang) * len;
          const mx = (ox + ex) * 0.5;
          const my = (oy + ey) * 0.5;
          const nx = -(ey - oy) * 0.22;
          const ny = (ex - ox) * 0.22;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.quadraticCurveTo(mx + nx, my + ny, ex, ey);
          ctx.quadraticCurveTo(mx - nx, my - ny, ox, oy);
          ctx.closePath();
          ctx.fill();
        }
      }
    };

    // Positioned cleanly inside bottom outer corners (`x < 170` or `x > 910`, `y in 1520..1920`) without harsh clip slicing!
    const cornerSpecs = [
      { bx: 30, by: 1645, size: 62 },
      { bx: 64, by: 1765, size: 58 },
      { bx: 36, by: 1870, size: 68 },
    ];
    const parShift = Math.max(-18, Math.min(18, -camPanX * 0.95));

    ctx.save();
    for (let i = 0; i < cornerSpecs.length; i++) {
      const sp = cornerSpecs[i];
      drawCornerClump(sp.bx + parShift, sp.by, sp.size, -1, i);
      drawCornerClump(W - sp.bx + parShift, sp.by + 12, sp.size, 1, i + 3);
    }
    ctx.restore();
  }

  ctx.restore();
}
