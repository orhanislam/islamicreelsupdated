import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Crosshair,
  Film,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Subtitles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeZoneOverlayGuide } from "@/components/SafeZoneOverlayGuide";
import {
  clampShotControls,
  type KidsCinemaAtmosphereKind,
  type KidsCinemaCameraMove,
  type KidsCinemaCharacterMode,
  type KidsCinemaForegroundKind,
  type KidsCinemaPalette,
  type KidsCinemaPlateLayout,
  type KidsCinemaShotControls,
  type KidsCinemaShotSpec,
  type KidsCinemaStyleMode,
  type KidsCinemaTransition,
} from "@/lib/kids-cinema-types";
import {
  deriveDefaultAtmosphere,
  deriveDefaultForeground,
  KIDS_CAMERA_LABELS_BG,
  KIDS_ENV_LABELS_BG,
  KIDS_TRANSITION_LABELS_BG,
} from "@/lib/kids-cinema-presets";
import { renderShaykh3DStoryLayer } from "@/lib/shaykh-3d-rig";

const CW = 360;
const CH = 640;
const TRANSITION_SEC = 0.72;
const LAYER_DEPTHS = [0.0, 0.3, 0.62, 0.95] as const;

export interface KidsCinemaPreviewPlate {
  shotIndex: number;
  running?: boolean;
  cacheKey?: string | null;
  source?: string | null;
  previewUrl: string | null;
  layerPreviewUrls?: string[];
  layout?: KidsCinemaPlateLayout | null;
}

export interface KidsCinemaLivePreviewCanvasProps {
  shots: KidsCinemaShotSpec[];
  plates: KidsCinemaPreviewPlate[];
  selectedShotIndex: number;
  onSelectShot?: (shotIndex: number) => void;
  styleMode: KidsCinemaStyleMode;
  characterMode: KidsCinemaCharacterMode;
  durationSec?: number;
  seed?: number;
  /** Optional map of shot indices whose foreground was interactively overridden after plate paint. */
  overriddenForegroundShots?: ReadonlySet<number>;
  onFocusChange?: (shotIndex: number, focusX01: number, focusY01: number) => void;
}

interface TimedPreviewShot {
  spec: KidsCinemaShotSpec;
  startSec: number;
  endSec: number;
  durationSec: number;
}

interface SeededParticle {
  x01: number;
  y01: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  phase: number;
  rot: number;
}

interface ShotParticleBank {
  stars: SeededParticle[];
  particles: SeededParticle[];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** C2-continuous quintic smootherstep (zero acceleration/jerk pops at t=0, 0.5, 1). */
function smootherstep(t: number): number {
  const x = clamp01(Number.isFinite(t) ? t : 0);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** C2-continuous edge-margin fade (zero wrap-pop and zero Math.min kink across [0, 1]). */
function edgeFade01(u01: number, margin = 0.12): number {
  const u = clamp01(u01);
  return smootherstep(u / margin) * smootherstep((1 - u) / margin);
}

/** C∞ smooth bell curve (zero value and zero derivative at both 0 and 1). */
function sinBell2(u: number): number {
  const s = Math.sin(clamp01(u) * Math.PI);
  return s * s;
}

/** Exact C-infinity cover overscan for a rotated CWxCH canvas (eliminates 6% rollRad zoom snap at 0). */
function computeRollCoverMargin(rollRad: number): number {
  const s = Math.sin(rollRad);
  return Math.cos(rollRad) + (CH / CW) * Math.sqrt(s * s + 1e-6);
}

function mulberry32Local(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = String(hex || "").trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  } else if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) return [r, g, b];
  }
  return [244, 198, 108];
}

function hexRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHexRgb(hex);
  return `rgba(${r},${g},${b},${clamp01(alpha).toFixed(3)})`;
}

function mixHexRgb(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  const k = clamp01(t);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r},${g},${b})`;
}

function defaultLayoutForShot(spec: KidsCinemaShotSpec): KidsCinemaPlateLayout {
  const isNight =
    spec.timeOfDay === "night" || spec.timeOfDay === "tahajjud" || spec.timeOfDay === "fajr";
  const horizonY01 = 0.62;
  const skyBottom01 = 0.44;
  return {
    horizonY01,
    skyBottom01,
    hasMoon: isNight,
    moon: isNight ? { x01: 0.72, y01: 0.19, r01: 0.055 } : undefined,
    lights: [
      { x01: 0.5, y01: 0.54, r01: 0.07, warm: true },
      { x01: 0.28, y01: 0.61, r01: 0.045, warm: true },
      { x01: 0.74, y01: 0.6, r01: 0.045, warm: !isNight },
    ],
    depthBands: [
      { top01: 0, bottom01: skyBottom01, depth: 0.0 },
      { top01: skyBottom01, bottom01: horizonY01, depth: 0.3 },
      { top01: horizonY01, bottom01: 0.82, depth: 0.62 },
      { top01: 0.82, bottom01: 1.0, depth: 0.95 },
    ],
  };
}

function computeCameraState(
  move: KidsCinemaCameraMove,
  rawProgress01: number,
  tSec: number,
  controls: KidsCinemaShotControls,
) {
  const safeT = Number.isFinite(tSec) ? tSec : 0;
  const speed = controls.cameraSpeed;
  const intensity = controls.cameraIntensity;
  const prog = clamp01(rawProgress01 * (0.65 + 0.35 * speed));
  const e = smootherstep(prog);

  // Organic cinema-rig handheld breath so fast cameraSpeed shots stay alive at prog=1
  const breathAmp = Math.max(0.35, intensity);
  const breatheK = 0.0024 * breathAmp * Math.sin(safeT * 0.52);
  const breatheX = Math.sin(safeT * 0.41 + 0.5) * 1.1 * breathAmp;
  const breatheY = Math.cos(safeT * 0.35 + 0.2) * 0.9 * breathAmp;

  let zoom = 1.08;
  let dx = 0;
  let dy = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let rollRad = 0;
  let rackBlurPx = 0;

  const panSpanX = 24 * intensity;
  const panSpanY = 30 * intensity;

  switch (move) {
    case "push_in":
      zoom = 1.06 + 0.13 * intensity * e + breatheK;
      dx = breatheX;
      dy = breatheY;
      parallaxX = (0.5 - controls.focusX01) * 18 * e;
      parallaxY = (0.5 - controls.focusY01) * 18 * e;
      break;
    case "pull_out":
      zoom = 1.06 + 0.13 * intensity * (1 - e) + breatheK;
      dx = breatheX;
      dy = breatheY;
      parallaxX = (0.5 - controls.focusX01) * 18 * (1 - e);
      parallaxY = (0.5 - controls.focusY01) * 18 * (1 - e);
      break;
    case "pan_left":
      zoom = 1.12 + 0.03 * intensity + breatheK;
      dx = panSpanX * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = dx * 1.35;
      break;
    case "pan_right":
      zoom = 1.12 + 0.03 * intensity + breatheK;
      dx = -panSpanX * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = dx * 1.35;
      break;
    case "tilt_down_reveal":
      zoom = 1.12 + 0.03 * intensity + breatheK;
      dx = breatheX;
      dy = panSpanY * (1 - 2 * e) + breatheY * 0.5;
      parallaxY = dy * 1.25;
      break;
    case "tilt_up":
      zoom = 1.12 + 0.03 * intensity + breatheK;
      dx = breatheX;
      dy = -panSpanY * (1 - 2 * e) + breatheY * 0.5;
      parallaxY = dy * 1.25;
      break;
    case "dolly_parallax_left":
      zoom = 1.14 + 0.04 * intensity + breatheK;
      dx = panSpanX * 0.9 * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = panSpanX * 2.15 * (1 - 2 * e);
      break;
    case "dolly_parallax_right":
      zoom = 1.14 + 0.04 * intensity + breatheK;
      dx = -panSpanX * 0.9 * (1 - 2 * e) + breatheX * 0.5;
      dy = breatheY;
      parallaxX = -panSpanX * 2.15 * (1 - 2 * e);
      break;
    case "crane_up_reveal":
      zoom = 1.15 - 0.05 * intensity * e + breatheK;
      dx = breatheX * 0.6;
      dy = -panSpanY * 1.05 * (1 - 2 * e) + breatheY * 0.5;
      parallaxY = -panSpanY * 1.85 * (1 - 2 * e);
      break;
    case "crane_down_settle":
      zoom = 1.1 + 0.06 * intensity * e + breatheK;
      dx = breatheX * 0.6;
      dy = panSpanY * 1.05 * (1 - 2 * e) + breatheY * 0.5;
      parallaxY = panSpanY * 1.85 * (1 - 2 * e);
      break;
    case "orbit_drift": {
      const ang = (e - 0.5) * Math.PI * 0.75 * speed;
      zoom = 1.14 + 0.04 * intensity * Math.cos(ang) + breatheK;
      dx = Math.sin(ang) * panSpanX * 0.95 + breatheX * 0.4;
      dy = (1 - Math.cos(ang)) * 10 * intensity + breatheY * 0.4;
      parallaxX = Math.sin(ang) * panSpanX * 2.2;
      parallaxY = dy * 1.4;
      break;
    }
    case "rack_focus_pull": {
      zoom = 1.08 + 0.09 * intensity * e + breatheK;
      const bell = 1 - smootherstep(prog * 2.1);
      rackBlurPx = bell * 2.4 * Math.max(0.4, intensity);
      dx = breatheX * 0.5;
      dy = breatheY * 0.5;
      parallaxX = Math.sin(safeT * 0.6 * speed) * 8 * intensity;
      break;
    }
    case "dutch_drift_soft": {
      const wave = Math.sin((e - 0.5) * Math.PI * speed);
      rollRad = wave * 0.032 * intensity; // ~1.8 deg at intensity=1
      zoom = 1.15 + 0.06 * intensity * e + breatheK;
      dx = wave * 10 * intensity + breatheX * 0.4;
      dy = breatheY * 0.4;
      parallaxX = wave * 22 * intensity;
      break;
    }
    case "static_breathe":
    default: {
      const br = Math.sin(safeT * 0.85 * speed);
      zoom = 1.08 + 0.022 * intensity * (0.5 + 0.5 * br);
      dx = Math.sin(safeT * 0.45 * speed) * 5 * intensity;
      dy = Math.cos(safeT * 0.38 * speed) * 5 * intensity;
      parallaxX = dx * 2.1;
      parallaxY = dy * 1.7;
      break;
    }
  }

  // Bias push/pull anchor toward focus point
  const focusBiasX = (0.5 - controls.focusX01) * (zoom - 1) * CW * 0.85;
  const focusBiasY = (0.5 - controls.focusY01) * (zoom - 1) * CH * 0.85;

  return {
    zoom,
    dx: dx + focusBiasX,
    dy: dy + focusBiasY,
    parallaxX,
    parallaxY,
    rollRad,
    rackBlurPx,
  };
}

/** Draws an image at a specific depth plane with clamped cover overscan so black borders never show. */
function drawPlaneImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  depth: number,
  cam: ReturnType<typeof computeCameraState>,
  controls: KidsCinemaShotControls,
) {
  const relDepth = depth - 0.42;
  const pScale = controls.parallaxDepth;
  const shiftX =
    cam.dx +
    relDepth * cam.parallaxX * pScale +
    (0.5 - controls.focusX01) * relDepth * 34 * pScale;
  const shiftY =
    cam.dy +
    relDepth * cam.parallaxY * pScale +
    (0.5 - controls.focusY01) * relDepth * 24 * pScale;

  const rotMargin = computeRollCoverMargin(cam.rollRad);
  const rawScale = cam.zoom * (1 + relDepth * 0.055 * pScale) * rotMargin;
  const minScaleX = (CW + Math.abs(shiftX) * 2 + 6) / CW;
  const minScaleY = (CH + Math.abs(shiftY) * 2 + 6) / CH;
  const finalScale = Math.max(1.02, rawScale, minScaleX, minScaleY);

  const dw = CW * finalScale;
  const dh = CH * finalScale;
  const x = (CW - dw) / 2 + shiftX;
  const y = (CH - dh) / 2 + shiftY;

  ctx.drawImage(img, x, y, dw, dh);
}

/** Single-plate horizontal depth-band strip parallax so flat AI plates still respond richly to parallaxDepth! */
function drawSinglePlateStripParallax(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  layout: KidsCinemaPlateLayout,
  cam: ReturnType<typeof computeCameraState>,
  controls: KidsCinemaShotControls,
) {
  const strips = 14;
  const iw = img.naturalWidth || CW;
  const ih = img.naturalHeight || CH;
  const pScale = controls.parallaxDepth;
  const rotMargin = computeRollCoverMargin(cam.rollRad);

  const maxExtraShift =
    Math.abs(cam.parallaxX * 0.65 * pScale) + Math.abs(0.5 - controls.focusX01) * 22 * pScale;
  const baseScale = Math.max(
    1.04,
    cam.zoom * rotMargin,
    (CW + (Math.abs(cam.dx) + maxExtraShift) * 2 + 8) / CW,
    (CH + Math.abs(cam.dy) * 2 + 8) / CH,
  );

  const dw = CW * baseScale;
  const dh = CH * baseScale;
  const baseX = (CW - dw) / 2 + cam.dx;
  const baseY = (CH - dh) / 2 + cam.dy;

  for (let s = 0; s < strips; s++) {
    const t0 = s / strips;
    const t1 = (s + 1) / strips;
    const midY01 = (t0 + t1) * 0.5;

    let bandDepth = 0.5;
    if (layout.depthBands && layout.depthBands.length > 0) {
      const hit = layout.depthBands.find((b) => midY01 >= b.top01 && midY01 <= b.bottom01);
      if (hit) {
        bandDepth = hit.depth;
      } else {
        bandDepth = midY01 < layout.horizonY01 ? 0.15 : 0.45 + ((midY01 - layout.horizonY01) / (1 - layout.horizonY01 + 0.01)) * 0.5;
      }
    } else if (midY01 < layout.skyBottom01) {
      bandDepth = 0.05;
    } else if (midY01 < layout.horizonY01) {
      bandDepth = 0.3;
    } else {
      const gFrac = clamp01((midY01 - layout.horizonY01) / Math.max(0.15, 1 - layout.horizonY01));
      bandDepth = 0.42 + gFrac * 0.55;
    }

    const rel = bandDepth - 0.42;
    const stripShiftX =
      rel * cam.parallaxX * pScale + (0.5 - controls.focusX01) * rel * 32 * pScale;

    const sy = Math.floor(t0 * ih);
    const sh = Math.max(1, Math.ceil(t1 * ih) - sy);
    const dy = baseY + t0 * dh;
    const dStripH = (t1 - t0) * dh + 0.9; // +0.9px overlap prevents subpixel seam lines

    ctx.drawImage(img, 0, sy, iw, sh, baseX + stripShiftX, dy, dw, dStripH);
  }
}

function drawHorizonFogBand(
  ctx: CanvasRenderingContext2D,
  horizonY01: number,
  palette: KidsCinemaPalette,
  fogAmount: number,
  tSec: number,
  parallaxShiftX: number,
  bandIndex: number,
) {
  if (fogAmount <= 0.01) return;
  const hy = horizonY01 * CH + (bandIndex === 0 ? -10 : 38);
  const spreadH = bandIndex === 0 ? 78 : 96;
  const alpha = clamp01(fogAmount * (bandIndex === 0 ? 0.34 : 0.28));

  const g = ctx.createLinearGradient(0, hy - spreadH, 0, hy + spreadH);
  g.addColorStop(0, hexRgba(palette.horizon, 0));
  g.addColorStop(0.5, hexRgba(palette.horizon, alpha));
  g.addColorStop(1, hexRgba(palette.horizon, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-20, hy - spreadH, CW + 40, spreadH * 2);

  // Drifting elliptical mist puffs (scaled half-width 115*1.8=207px -> 230px offscreen margin + C∞ fade = 0 pop!)
  const span = CW + 460;
  for (let i = 0; i < 3; i++) {
    const rawX = i * 270 + tSec * (10 + i * 4 + bandIndex * 3) - parallaxShiftX * (0.4 + bandIndex * 0.3);
    const u = (((rawX % span) + span) % span) / span;
    const cx = u * span - 230;
    const cy = hy + Math.sin(tSec * 0.5 + i * 1.9 + bandIndex) * 8;
    const puffAlpha = alpha * sinBell2(u);
    if (puffAlpha <= 0.002) continue;
    const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 115);
    rg.addColorStop(0, hexRgba(palette.light, puffAlpha * 0.42));
    rg.addColorStop(0.6, hexRgba(palette.horizon, puffAlpha * 0.25));
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.8, 0.38);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, 115, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Procedural 100% Halal foreground silhouettes for all 12 KidsCinemaForegroundKind options! */
function drawProceduralForeground(
  ctx: CanvasRenderingContext2D,
  kind: KidsCinemaForegroundKind,
  palette: KidsCinemaPalette,
  cam: ReturnType<typeof computeCameraState>,
  controls: KidsCinemaShotControls,
  tSec: number,
) {
  if (!kind || kind === "none") return;
  const pScale = controls.parallaxDepth;
  const shiftX =
    (cam.parallaxX * 0.68 + (0.5 - controls.focusX01) * 26) * pScale + cam.dx * 0.25;
  const shiftY =
    (cam.parallaxY * 0.55 + (0.5 - controls.focusY01) * 16) * pScale + cam.dy * 0.2;

  const darkSil = mixHexRgb(palette.near, "#05070D", 0.58);
  const rimCol = hexRgba(palette.light, 0.32 * clamp01(controls.lightIntensity));
  const sway = Math.sin(tSec * 1.15) * 4.5;

  ctx.save();
  ctx.translate(shiftX * 0.55, shiftY * 0.45);
  ctx.fillStyle = darkSil;
  ctx.strokeStyle = darkSil;

  switch (kind) {
    case "arch_frame": {
      ctx.beginPath();
      ctx.rect(-50, -50, CW + 100, CH + 100);
      // Carve inner pointed Islamic horseshoe arch
      const padX = 22;
      const springY = CH * 0.26;
      const apexY = 22;
      ctx.moveTo(padX, CH + 50);
      ctx.lineTo(padX, springY);
      ctx.quadraticCurveTo(padX, apexY + 46, CW * 0.5, apexY);
      ctx.quadraticCurveTo(CW - padX, apexY + 46, CW - padX, springY);
      ctx.lineTo(CW - padX, CH + 50);
      ctx.closePath();
      ctx.fill("evenodd");

      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX + 1, CH);
      ctx.lineTo(padX + 1, springY);
      ctx.quadraticCurveTo(padX + 1, apexY + 46, CW * 0.5, apexY + 2);
      ctx.quadraticCurveTo(CW - padX - 1, apexY + 46, CW - padX - 1, springY);
      ctx.lineTo(CW - padX - 1, CH);
      ctx.stroke();
      break;
    }

    case "palm_fronds": {
      const drawFrondCluster = (ox: number, oy: number, dir: 1 | -1) => {
        for (let f = 0; f < 5; f++) {
          const len = 82 + f * 14;
          const ang = dir * (0.22 + f * 0.19) + sway * 0.012 * dir;
          const tx = ox + Math.cos(ang) * len * dir;
          const ty = oy + Math.sin(Math.abs(ang)) * len * 0.72 + f * 8;
          ctx.lineWidth = 3.2;
          ctx.strokeStyle = darkSil;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.quadraticCurveTo((ox + tx) * 0.5, oy - 12, tx, ty);
          ctx.stroke();
          for (let l = 1; l <= 6; l++) {
            const u = l / 7;
            const lx = ox + (tx - ox) * u;
            const ly = oy + (ty - oy) * u - Math.sin(u * Math.PI) * 6;
            ctx.beginPath();
            ctx.ellipse(lx, ly + 7, 2.3, 10, dir * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };
      drawFrondCluster(-10, 14, 1);
      drawFrondCluster(CW + 10, 18, -1);
      break;
    }

    case "lantern_string": {
      ctx.strokeStyle = darkSil;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-30, 18);
      ctx.quadraticCurveTo(CW * 0.5, 62, CW + 30, 20);
      ctx.stroke();

      const xs = [0.16, 0.38, 0.62, 0.84];
      xs.forEach((u, idx) => {
        const lx = u * CW + Math.sin(tSec * 1.3 + idx) * 2.5;
        const sag = 4 * u * (1 - u) * 44;
        const ly = 19 + sag;
        // Cord
        ctx.strokeStyle = darkSil;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly + 14);
        ctx.stroke();
        // Lantern body
        ctx.fillStyle = darkSil;
        ctx.beginPath();
        ctx.moveTo(lx - 8, ly + 18);
        ctx.lineTo(lx, ly + 12);
        ctx.lineTo(lx + 8, ly + 18);
        ctx.lineTo(lx + 6, ly + 34);
        ctx.lineTo(lx, ly + 39);
        ctx.lineTo(lx - 6, ly + 34);
        ctx.closePath();
        ctx.fill();
        // Warm inner lantern glow
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 3.1 + idx * 1.7);
        const lg = ctx.createRadialGradient(lx, ly + 26, 1, lx, ly + 26, 22);
        lg.addColorStop(0, hexRgba(palette.light, 0.78 * pulse * clamp01(controls.lightIntensity)));
        lg.addColorStop(0.45, hexRgba(palette.accent, 0.25 * pulse));
        lg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lg;
        ctx.fillRect(lx - 22, ly + 4, 44, 44);
      });
      break;
    }

    case "reeds": {
      const drawReedBank = (baseX: number, dir: 1 | -1) => {
        ctx.strokeStyle = darkSil;
        ctx.lineCap = "round";
        for (let i = 0; i < 7; i++) {
          const rx = baseX + dir * i * 10;
          const h = 76 + (i % 3) * 26;
          const bend = sway * (0.8 + i * 0.15) + dir * 10;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(rx, CH + 24);
          ctx.quadraticCurveTo(rx + bend * 0.4, CH - h * 0.5, rx + bend, CH - h);
          ctx.stroke();
          if (i % 2 === 0) {
            ctx.fillStyle = darkSil;
            ctx.beginPath();
            ctx.ellipse(rx + bend * 0.86, CH - h * 0.85, 3, 9, bend * 0.02, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };
      drawReedBank(6, 1);
      drawReedBank(CW - 6, -1);
      break;
    }

    case "rocks": {
      ctx.fillStyle = darkSil;
      ctx.beginPath();
      ctx.moveTo(-36, CH + 30);
      ctx.lineTo(-20, CH - 68);
      ctx.lineTo(28, CH - 52);
      ctx.lineTo(68, CH - 18);
      ctx.lineTo(92, CH + 30);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(CW + 36, CH + 30);
      ctx.lineTo(CW + 18, CH - 74);
      ctx.lineTo(CW - 32, CH - 54);
      ctx.lineTo(CW - 76, CH - 14);
      ctx.lineTo(CW - 96, CH + 30);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-20, CH - 68);
      ctx.lineTo(28, CH - 52);
      ctx.lineTo(68, CH - 18);
      ctx.moveTo(CW + 18, CH - 74);
      ctx.lineTo(CW - 32, CH - 54);
      ctx.lineTo(CW - 76, CH - 14);
      ctx.stroke();
      break;
    }

    case "window_frame": {
      ctx.fillStyle = darkSil;
      // Outer wooden frame bars
      ctx.fillRect(-30, -30, 48, CH + 60);
      ctx.fillRect(CW - 18, -30, 48, CH + 60);
      ctx.fillRect(-30, -30, CW + 60, 46);
      ctx.fillRect(-30, CH - 22, CW + 60, 52);
      // Subtle top mashrabiya corner brackets
      ctx.beginPath();
      ctx.moveTo(18, 16);
      ctx.lineTo(58, 16);
      ctx.quadraticCurveTo(26, 26, 18, 58);
      ctx.closePath();
      ctx.moveTo(CW - 18, 16);
      ctx.lineTo(CW - 58, 16);
      ctx.quadraticCurveTo(CW - 26, 26, CW - 18, 58);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "olive_branches": {
      const drawBranch = (ox: number, oy: number, dir: 1 | -1) => {
        ctx.strokeStyle = darkSil;
        ctx.lineWidth = 2.5;
        const endX = ox + dir * 92;
        const endY = oy + 46 + sway * 0.6;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.quadraticCurveTo(ox + dir * 45, oy + 12, endX, endY);
        ctx.stroke();
        ctx.fillStyle = darkSil;
        for (let i = 1; i <= 6; i++) {
          const u = i / 7;
          const bx = ox + (endX - ox) * u;
          const by = oy + (endY - oy) * u;
          ctx.beginPath();
          ctx.ellipse(bx, by - 7, 3.2, 8.5, dir * 0.6, 0, Math.PI * 2);
          ctx.ellipse(bx + dir * 4, by + 7, 3.2, 8.5, -dir * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawBranch(-12, 16, 1);
      drawBranch(CW + 12, 22, -1);
      break;
    }

    case "curtain_drape": {
      ctx.fillStyle = darkSil;
      // Left gathered drape
      ctx.beginPath();
      ctx.moveTo(-30, -20);
      ctx.lineTo(54, -20);
      ctx.quadraticCurveTo(34 + sway * 0.4, CH * 0.28, 18, CH * 0.52);
      ctx.quadraticCurveTo(32, CH * 0.78, 12, CH + 24);
      ctx.lineTo(-30, CH + 24);
      ctx.closePath();
      ctx.fill();
      // Right gathered drape
      ctx.beginPath();
      ctx.moveTo(CW + 30, -20);
      ctx.lineTo(CW - 54, -20);
      ctx.quadraticCurveTo(CW - 34 - sway * 0.4, CH * 0.28, CW - 18, CH * 0.52);
      ctx.quadraticCurveTo(CW - 32, CH * 0.78, CW - 12, CH + 24);
      ctx.lineTo(CW + 30, CH + 24);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "ship_rope": {
      ctx.strokeStyle = darkSil;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(22, -24);
      ctx.quadraticCurveTo(44 + sway * 0.5, CH * 0.42, -14, CH * 0.85);
      ctx.moveTo(CW - 18, -24);
      ctx.quadraticCurveTo(CW - 48 + sway * 0.4, CH * 0.36, CW + 16, CH * 0.76);
      ctx.stroke();
      // Wooden rail at very bottom
      ctx.fillStyle = darkSil;
      ctx.fillRect(-30, CH - 20, CW + 60, 44);
      break;
    }

    case "flower_bed": {
      const drawBlossoms = (startX: number, dir: 1 | -1) => {
        for (let i = 0; i < 5; i++) {
          const sx = startX + dir * i * 16;
          const h = 48 + (i % 3) * 18;
          const tx = sx + sway * 0.7;
          const ty = CH - h;
          ctx.strokeStyle = darkSil;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sx, CH + 20);
          ctx.quadraticCurveTo(sx + dir * 4, CH - h * 0.5, tx, ty);
          ctx.stroke();
          ctx.fillStyle = i % 2 === 0 ? mixHexRgb(palette.accent, darkSil, 0.45) : darkSil;
          ctx.beginPath();
          ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawBlossoms(12, 1);
      drawBlossoms(CW - 12, -1);
      break;
    }

    case "bookshelf_edge": {
      ctx.fillStyle = darkSil;
      ctx.fillRect(-30, -20, 44, CH + 40);
      ctx.fillRect(-20, CH - 26, CW + 40, 50);
      // Stacked closed leather volumes in bottom-left corner
      ctx.fillRect(14, CH - 64, 52, 12);
      ctx.fillRect(14, CH - 50, 58, 12);
      ctx.fillRect(14, CH - 37, 64, 12);
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(14, CH - 64, 52, 12);
      ctx.strokeRect(14, CH - 50, 58, 12);
      break;
    }
  }

  ctx.restore();
}

/** Multi-plane procedural placeholder painted live at 60fps while AI/server plate is generating! */
function drawProceduralPlaceholderWorld(
  ctx: CanvasRenderingContext2D,
  spec: KidsCinemaShotSpec,
  styleMode: KidsCinemaStyleMode,
  layout: KidsCinemaPlateLayout,
  cam: ReturnType<typeof computeCameraState>,
  controls: KidsCinemaShotControls,
  tSec: number,
) {
  const pal = spec.palette;
  const pScale = controls.parallaxDepth;
  const isVelvet =
    styleMode === "safideen_velvet_gold" || spec.environment.startsWith("safideen_");
  const isSabr = styleMode === "sabr_3d_diorama" || spec.environment.startsWith("sabr_");

  const shiftFor = (depth: number) => {
    const rel = depth - 0.42;
    return {
      x:
        cam.dx * 0.5 +
        rel * cam.parallaxX * pScale +
        (0.5 - controls.focusX01) * rel * 34 * pScale,
      y:
        cam.dy * 0.5 +
        rel * cam.parallaxY * pScale +
        (0.5 - controls.focusY01) * rel * 24 * pScale,
    };
  };

  // Plane 0 (depth 0.0): Sky backdrop + celestial disc
  const s0 = shiftFor(0.0);
  const skyGrad = ctx.createLinearGradient(0, 0, 0, CH * (layout.horizonY01 + 0.12));
  skyGrad.addColorStop(0, isVelvet ? mixHexRgb(pal.skyTop, "#060916", 0.55) : pal.skyTop);
  skyGrad.addColorStop(0.55, pal.skyMid);
  skyGrad.addColorStop(1, pal.horizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-30, -30, CW + 60, CH + 60);

  if (layout.moon) {
    const mx = layout.moon.x01 * CW + s0.x;
    const my = layout.moon.y01 * CH + s0.y;
    const mr = Math.max(14, layout.moon.r01 * CW);
    const halo = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 3.4);
    halo.addColorStop(0, hexRgba(pal.light, 0.45));
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(mx - mr * 3.5, my - mr * 3.5, mr * 7, mr * 7);

    // Crescent moon silhouette (people-free, crisp celestial anchor)
    ctx.save();
    ctx.fillStyle = mixHexRgb(pal.light, "#FFFFFF", 0.55);
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mixHexRgb(pal.skyTop, pal.skyMid, 0.35);
    ctx.beginPath();
    ctx.arc(mx + mr * 0.42, my - mr * 0.16, mr * 0.86, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    const sx = CW * 0.5 + s0.x;
    const sy = CH * (layout.horizonY01 - 0.1) + s0.y;
    const sunG = ctx.createRadialGradient(sx, sy, 6, sx, sy, 130);
    sunG.addColorStop(0, hexRgba(pal.light, 0.55));
    sunG.addColorStop(0.5, hexRgba(pal.horizon, 0.22));
    sunG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(sx - 135, sy - 135, 270, 270);
  }

  // Plane 1 (depth 0.30): Far horizon ridges / dunes
  const s1 = shiftFor(0.3);
  const hy = layout.horizonY01 * CH + s1.y;
  ctx.fillStyle = pal.far;
  ctx.beginPath();
  ctx.moveTo(-60, CH + 40);
  for (let x = -60; x <= CW + 60; x += 30) {
    const u = (x - s1.x) * 0.014 + spec.shotIndex * 1.7;
    const ridge = Math.sin(u) * 22 + Math.cos(u * 2.1) * 11;
    ctx.lineTo(x, hy - 22 + ridge);
  }
  ctx.lineTo(CW + 60, CH + 40);
  ctx.closePath();
  ctx.fill();

  drawHorizonFogBand(
    ctx,
    layout.horizonY01,
    pal,
    controls.fogAmount,
    tSec,
    cam.parallaxX * pScale,
    0,
  );

  // Plane 2 (depth 0.62): Midground hero architecture / sanctuary / path
  const s2 = shiftFor(0.62);
  const midY = layout.horizonY01 * CH + 26 + s2.y;
  const cx = CW * 0.5 + s2.x;
  const midFill = isVelvet ? mixHexRgb(pal.mid, "#0C1022", 0.5) : pal.mid;
  ctx.fillStyle = midFill;
  ctx.fillRect(-60, midY, CW + 120, CH - midY + 60);

  const env = spec.environment;
  const hasMasjidSilhouette =
    env.includes("masjid") ||
    env.includes("minaret") ||
    env.includes("safideen") ||
    env.includes("andalusian") ||
    env.includes("wudu") ||
    env === "old_town";

  if (hasMasjidSilhouette) {
    // Graceful dome + slender minaret + glowing arched portal
    ctx.fillStyle = mixHexRgb(midFill, "#05070E", 0.32);
    ctx.beginPath();
    ctx.arc(cx, midY - 8, 54, Math.PI, 0);
    ctx.rect(cx - 66, midY - 8, 132, 46);
    ctx.fill();

    // Minaret
    ctx.fillRect(cx + 76, midY - 96, 14, 128);
    ctx.beginPath();
    ctx.moveTo(cx + 74, midY - 96);
    ctx.lineTo(cx + 83, midY - 118);
    ctx.lineTo(cx + 92, midY - 96);
    ctx.closePath();
    ctx.fill();

    // Champagne gold / warm Sabr rim stroke
    ctx.strokeStyle = hexRgba(pal.light, isVelvet ? 0.65 : 0.35);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, midY - 8, 54, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    // Warm arched doorway light
    const doorG = ctx.createLinearGradient(cx, midY - 4, cx, midY + 34);
    doorG.addColorStop(0, hexRgba(pal.light, 0.85));
    doorG.addColorStop(1, hexRgba(pal.accent, 0.25));
    ctx.fillStyle = doorG;
    ctx.beginPath();
    ctx.moveTo(cx - 14, midY + 34);
    ctx.lineTo(cx - 14, midY + 8);
    ctx.quadraticCurveTo(cx, midY - 8, cx + 14, midY + 8);
    ctx.lineTo(cx + 14, midY + 34);
    ctx.closePath();
    ctx.fill();
  } else {
    // Luminous path / water reflection leading toward horizon
    const pathG = ctx.createLinearGradient(cx, midY, cx, CH);
    pathG.addColorStop(0, hexRgba(pal.light, isSabr ? 0.55 : 0.38));
    pathG.addColorStop(1, hexRgba(pal.accent, 0.05));
    ctx.fillStyle = pathG;
    ctx.beginPath();
    ctx.moveTo(cx - 14, midY);
    ctx.lineTo(cx + 14, midY);
    ctx.lineTo(cx + 92, CH + 20);
    ctx.lineTo(cx - 92, CH + 20);
    ctx.closePath();
    ctx.fill();
  }

  drawHorizonFogBand(
    ctx,
    layout.horizonY01,
    pal,
    controls.fogAmount,
    tSec,
    cam.parallaxX * pScale,
    1,
  );

  // Plane 3 (depth 0.95): Near ground terrace
  const s3 = shiftFor(0.95);
  ctx.fillStyle = pal.near;
  ctx.beginPath();
  ctx.moveTo(-60, CH + 40);
  ctx.lineTo(-60, CH * 0.84 + s3.y * 0.5);
  ctx.quadraticCurveTo(CW * 0.5 + s3.x * 0.5, CH * 0.8 + s3.y * 0.5, CW + 60, CH * 0.85 + s3.y * 0.5);
  ctx.lineTo(CW + 60, CH + 40);
  ctx.closePath();
  ctx.fill();
}

/** Renders Sabr, SafiDeen, and classic lighting recipes + plate layout lights! */
function drawLiveLightingRecipe(
  ctx: CanvasRenderingContext2D,
  spec: KidsCinemaShotSpec,
  layout: KidsCinemaPlateLayout,
  controls: KidsCinemaShotControls,
  tSec: number,
) {
  const li = controls.lightIntensity;
  if (li <= 0.02) return;
  const pal = spec.palette;
  const fx = controls.focusX01 * CW;
  const fy = controls.focusY01 * CH;

  ctx.save();
  ctx.globalCompositeOperation = "screen";

  // Plate layout warm/cool lamp glows
  layout.lights.forEach((pt, idx) => {
    const lx = pt.x01 * CW;
    const ly = pt.y01 * CH;
    const lr = Math.max(16, pt.r01 * CW * 1.7);
    const flk =
      0.74 + 0.26 * Math.sin(tSec * (3.8 + (idx % 3)) + idx * 1.9) * Math.cos(tSec * 1.7 + idx);
    const col = pt.warm ? pal.light : "#CFE2FF";
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr);
    g.addColorStop(0, hexRgba(col, 0.26 * flk * Math.min(1.6, li)));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
  });

  // Moon halo pulse
  if (layout.moon) {
    const mx = layout.moon.x01 * CW;
    const my = layout.moon.y01 * CH;
    const mr = Math.max(24, layout.moon.r01 * CW * (3.0 + 0.25 * Math.sin(tSec * 0.9)));
    const mg = ctx.createRadialGradient(mx, my, mr * 0.15, mx, my, mr);
    mg.addColorStop(0, hexRgba("#FFF5D8", 0.16 * Math.min(1.5, li)));
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  }

  // Lighting recipe volumetric cones & beams
  switch (spec.lighting) {
    case "safideen_champagne_cone": {
      const topX = fx;
      const coneBottom = Math.min(CH * 0.92, Math.max(CH * 0.62, fy + 160));
      const pulse = 0.82 + 0.18 * Math.sin(tSec * 1.3);
      const cg = ctx.createLinearGradient(topX, -10, topX, coneBottom);
      cg.addColorStop(0, hexRgba("#FFF2CE", 0.34 * pulse * Math.min(1.5, li)));
      cg.addColorStop(0.55, hexRgba("#E6C275", 0.16 * pulse * Math.min(1.5, li)));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(topX - 16, -12);
      ctx.lineTo(topX + 16, -12);
      ctx.lineTo(topX + 128, coneBottom);
      ctx.lineTo(topX - 128, coneBottom);
      ctx.closePath();
      ctx.fill();

      // Subtle starburst crown at cone source
      const sg = ctx.createRadialGradient(topX, 14, 1, topX, 14, 54);
      sg.addColorStop(0, hexRgba("#FFF9E6", 0.48 * pulse * Math.min(1.5, li)));
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(topX - 54, -40, 108, 108);
      break;
    }

    case "sabr_warm_window": {
      const pulse = 0.84 + 0.16 * Math.sin(tSec * 1.1);
      const wg = ctx.createLinearGradient(30, CH * 0.12, fx + 70, CH * 0.82);
      wg.addColorStop(0, hexRgba("#FFE2A8", 0.32 * pulse * Math.min(1.5, li)));
      wg.addColorStop(0.6, hexRgba("#F59E0B", 0.14 * pulse * Math.min(1.5, li)));
      wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(-10, CH * 0.08);
      ctx.lineTo(84, CH * 0.04);
      ctx.lineTo(fx + 125, CH * 0.86);
      ctx.lineTo(fx - 75, CH * 0.86);
      ctx.closePath();
      ctx.fill();

      // Cozy warm floor pool
      const fg = ctx.createRadialGradient(fx + 18, CH * 0.78, 6, fx + 18, CH * 0.78, 110);
      fg.addColorStop(0, hexRgba("#FBBF24", 0.22 * pulse * Math.min(1.5, li)));
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.translate(fx + 18, CH * 0.78);
      ctx.scale(1.5, 0.42);
      ctx.translate(-(fx + 18), -CH * 0.78);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx + 18, CH * 0.78, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "divine_beam": {
      const bottom = layout.horizonY01 * CH + 110;
      const br = 0.78 + 0.22 * Math.sin(tSec * 1.5);
      const dg = ctx.createLinearGradient(fx, 0, fx, bottom);
      dg.addColorStop(0, hexRgba("#FFF5D6", 0.28 * br * Math.min(1.5, li)));
      dg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(fx - 26, 0);
      ctx.lineTo(fx + 26, 0);
      ctx.lineTo(fx + 96, bottom);
      ctx.lineTo(fx - 96, bottom);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "god_rays_arches":
    case "golden_hour_sun": {
      for (let r = 0; r < 4; r++) {
        const rx = CW * (0.14 + r * 0.23) + Math.sin(tSec * 0.35 + r) * 14;
        ctx.save();
        ctx.translate(rx, -40);
        ctx.rotate(0.38);
        const rg = ctx.createLinearGradient(0, 0, 0, CH * 0.95);
        rg.addColorStop(0, hexRgba(pal.light, 0.13 * Math.min(1.5, li)));
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(-18, 0, 36 + r * 5, CH * 0.95);
        ctx.restore();
      }
      break;
    }

    case "noor_orb": {
      const pulse = 0.76 + 0.24 * Math.sin(tSec * 1.6);
      const rad = 86 + 10 * Math.sin(tSec * 1.2);
      const og = ctx.createRadialGradient(fx, fy, 4, fx, fy, rad);
      og.addColorStop(0, hexRgba("#FFF9E6", 0.42 * pulse * Math.min(1.5, li)));
      og.addColorStop(0.45, hexRgba(pal.light, 0.18 * pulse * Math.min(1.5, li)));
      og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og;
      ctx.fillRect(fx - rad, fy - rad, rad * 2, rad * 2);
      break;
    }

    case "lantern_glow": {
      const lg = ctx.createRadialGradient(fx, fy, 8, fx, fy, 130);
      lg.addColorStop(0, hexRgba("#FBBF24", 0.24 * Math.min(1.5, li)));
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(fx - 130, fy - 130, 260, 260);
      break;
    }

    case "moonlight_split": {
      const mg = ctx.createLinearGradient(0, 0, CW, CH * 0.7);
      mg.addColorStop(0, hexRgba("#BBD7FF", 0.16 * Math.min(1.5, li)));
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, CW, CH * 0.7);
      break;
    }

    case "overcast_soft": {
      const og = ctx.createLinearGradient(0, 0, 0, CH * 0.55);
      og.addColorStop(0, hexRgba("#E2E8F0", 0.12 * Math.min(1.5, li)));
      og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, CW, CH * 0.55);
      break;
    }
  }

  // Symbolic-only shots always get a gentle vertical Noor beam if not already beam-lit
  if (
    spec.symbolicOnly &&
    spec.lighting !== "divine_beam" &&
    spec.lighting !== "safideen_champagne_cone"
  ) {
    const dg = ctx.createLinearGradient(fx, 0, fx, CH * 0.72);
    dg.addColorStop(0, hexRgba("#FFF5D6", 0.2 * Math.min(1.5, li)));
    dg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dg;
    ctx.fillRect(fx - 45, 0, 90, CH * 0.72);
  }

  ctx.restore();
}

/** Renders all 16 live KidsCinemaAtmosphereKind effects cleanly at 60fps! */
function drawAllAtmosphereKinds(
  ctx: CanvasRenderingContext2D,
  kinds: readonly KidsCinemaAtmosphereKind[],
  bank: ShotParticleBank,
  spec: KidsCinemaShotSpec,
  layout: KidsCinemaPlateLayout,
  controls: KidsCinemaShotControls,
  tSec: number,
) {
  const density = controls.atmosphereDensity;
  if (density <= 0.02 || kinds.length === 0) return;

  const pal = spec.palette;
  const lightBoost = Math.max(0.35, Math.min(1.6, controls.lightIntensity));

  for (const kind of kinds) {
    ctx.save();
    switch (kind) {
      case "stars_twinkle": {
        const count = Math.min(bank.stars.length, Math.round(48 * density));
        const skyLimit = Math.max(0.18, layout.skyBottom01) * CH;
        for (let i = 0; i < count; i++) {
          const s = bank.stars[i];
          const sx = s.x01 * CW;
          const sy = s.y01 * skyLimit;
          const tw = 0.45 + 0.55 * Math.sin(tSec * (1.8 + (i % 4) * 0.5) + s.phase);
          ctx.fillStyle = `rgba(255,250,235,${clamp01(s.a * tw * lightBoost).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "shooting_star": {
        const cycle = (((tSec * 0.28 + spec.shotIndex * 0.37) % 1) + 1) % 1;
        if (cycle < 0.28) {
          const u = cycle / 0.28;
          const uEase = smootherstep(u);
          const fade = sinBell2(u);
          const sx = CW * (0.82 - uEase * 0.56);
          const sy = CH * (0.08 + uEase * 0.18);
          const tailScale = 0.35 + 0.65 * fade;
          const tailX = sx + 48 * tailScale;
          const tailY = sy - 19 * tailScale;
          const g = ctx.createLinearGradient(sx, sy, tailX, tailY);
          g.addColorStop(0, `rgba(255,252,235,${(0.9 * fade * lightBoost).toFixed(3)})`);
          g.addColorStop(1, "rgba(255,252,235,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
        break;
      }

      case "glow_motes": {
        ctx.globalCompositeOperation = "screen";
        const count = Math.min(bank.particles.length, Math.round(28 * density));
        for (let i = 0; i < count; i++) {
          const p = bank.particles[i];
          const xNorm = ((((p.x01 * CW + Math.sin(tSec * 0.7 + p.phase) * 16 + p.vx * tSec * 0.25) % CW) + CW) % CW) / CW;
          const yNorm = ((((p.y01 * CH - tSec * (8 + (i % 5) * 2.5)) % CH) + CH) % CH) / CH;
          const x = xNorm * CW;
          const y = yNorm * CH;
          const edgeFade = edgeFade01(xNorm, 0.12) * edgeFade01(yNorm, 0.12);
          const s01 = 0.5 + 0.5 * Math.sin(tSec * 1.9 + p.phase);
          const pulse = 0.35 + 0.65 * s01 * s01;
          const rad = (p.r + 1.4) * 3.4;
          const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
          g.addColorStop(0, hexRgba(pal.light, 0.58 * pulse * p.a * lightBoost * edgeFade));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        break;
      }

      case "dust_motes": {
        const count = Math.min(bank.particles.length, Math.round(34 * density));
        for (let i = 0; i < count; i++) {
          const p = bank.particles[i];
          const xNorm = ((((p.x01 * CW + Math.cos(tSec * 0.55 + p.phase) * 11) % CW) + CW) % CW) / CW;
          const yNorm = ((((p.y01 * CH - tSec * 5.5) % CH) + CH) % CH) / CH;
          const x = xNorm * CW;
          const y = yNorm * CH;
          const edgeFade = edgeFade01(yNorm, 0.10) * edgeFade01(xNorm, 0.10);
          const a = 0.22 * p.a * (0.5 + 0.5 * Math.sin(tSec * 1.5 + p.phase)) * lightBoost * edgeFade;
          ctx.fillStyle = hexRgba("#FFF4D8", a);
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.8, p.r * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "lantern_flicker": {
        ctx.globalCompositeOperation = "screen";
        const count = Math.max(2, Math.min(8, Math.round(4 * density)));
        for (let i = 0; i < count; i++) {
          const p = bank.particles[i];
          const x = (0.18 + (i / count) * 0.68) * CW + Math.sin(tSec * 0.8 + p.phase) * 6;
          const y = (0.36 + (i % 3) * 0.14) * CH + Math.cos(tSec * 0.9 + i) * 4;
          const flk =
            0.68 +
            0.22 * Math.sin(tSec * 3.8 + p.phase) +
            0.10 * Math.sin(tSec * 9.3 + p.phase * 1.7);
          const rad = (34 + (i % 2) * 14) * (0.94 + 0.08 * flk);
          const g = ctx.createRadialGradient(x, y, 1, x, y, rad);
          g.addColorStop(0, hexRgba("#FBBF24", 0.26 * flk * lightBoost));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        break;
      }

      case "water_shimmer": {
        ctx.globalCompositeOperation = "screen";
        const topY = Math.max(CH * 0.56, layout.horizonY01 * CH + 8);
        const lines = Math.min(26, Math.round(14 * density));
        for (let i = 0; i < lines; i++) {
          const frac = i / Math.max(1, lines - 1);
          const y = topY + frac * (CH - topY - 24);
          const w = 18 + frac * 42;
          // Bounded continuous horizontal shimmer (0 modulo teleport!)
          const baseX01 = 0.22 + 0.56 * (((i * 0.37) % 1 + 1) % 1);
          const x = CW * (baseX01 + Math.sin(tSec * 0.55 + i * 1.1) * 0.065);
          const s01 = 0.5 + 0.5 * Math.sin(tSec * 2.6 + i * 1.7);
          const tw = 0.3 + 0.7 * s01 * s01;
          ctx.fillStyle = hexRgba(pal.light, 0.22 * tw * lightBoost);
          ctx.fillRect(x - w * 0.5, y, w, 1.6);
        }
        break;
      }

      case "rain": {
        const count = Math.min(bank.particles.length, Math.round(68 * density));
        const spanY = CH + 40;
        const spanX = CW + 24;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < count; i++) {
          const p = bank.particles[i];
          const spdY = 440 + (i % 5) * 65;
          const spdX = -46;
          const yNorm = ((((p.y01 * spanY + spdY * tSec) % spanY) + spanY) % spanY) / spanY;
          const xNorm = ((((p.x01 * spanX + spdX * tSec) % spanX) + spanX) % spanX) / spanX;
          const y = yNorm * spanY - 20;
          const x = xNorm * spanX - 12;
          const edgeFade = edgeFade01(yNorm, 0.08) * edgeFade01(xNorm, 0.06);
          if (edgeFade <= 0.01) continue;
          ctx.strokeStyle = hexRgba("#DCE9F8", 0.34 * edgeFade);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 3.5, y + 14);
          ctx.stroke();
        }
        break;
      }

      case "snow": {
        const count = Math.min(bank.particles.length, Math.round(48 * density));
        for (let i = 0; i < count; i++) {
          const p = bank.particles[i];
          const yNorm = ((((p.y01 * CH + (24 + (i % 4) * 9) * tSec) % CH) + CH) % CH) / CH;
          const xNorm = ((((p.x01 * CW + Math.sin(tSec * 1.1 + p.phase) * 18) % CW) + CW) % CW) / CW;
          const y = yNorm * CH;
          const x = xNorm * CW;
          const edgeFade = edgeFade01(yNorm, 0.10) * edgeFade01(xNorm, 0.10);
          ctx.fillStyle = `rgba(245,250,255,${(0.58 * p.a * edgeFade).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.1 + (i % 3) * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "leaves":
      case "petals": {
        const isPetals = kind === "petals";
        const count = Math.min(bank.particles.length, Math.round(22 * density));
        const colA = isPetals ? "#FBCFE8" : "#F59E0B";
        const colB = isPetals ? "#FDE68A" : "#D97706";
        for (let i = 0; i < count; i++) {
          const p = bank.particles[i];
          const yNorm = ((((p.y01 * CH + (20 + (i % 4) * 7) * tSec) % CH) + CH) % CH) / CH;
          const xNorm =
            ((((p.x01 * CW + 14 * tSec + Math.sin(tSec * 1.3 + p.phase) * 20) % CW) + CW) % CW) / CW;
          const y = yNorm * CH;
          const x = xNorm * CW;
          const edgeFade = edgeFade01(yNorm, 0.10) * edgeFade01(xNorm, 0.10);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot + tSec * (1.2 + (i % 3) * 0.4));
          ctx.fillStyle = hexRgba(i % 2 === 0 ? colA : colB, 0.68 * p.a * edgeFade);
          ctx.beginPath();
          ctx.ellipse(0, 0, isPetals ? 3.6 : 4.8, isPetals ? 2.1 : 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case "god_rays": {
        ctx.globalCompositeOperation = "screen";
        const rays = Math.max(2, Math.min(5, Math.round(3 * density)));
        for (let i = 0; i < rays; i++) {
          const rx = CW * (0.2 + i * 0.22) + Math.sin(tSec * 0.4 + i * 1.4) * 16;
          const rayBreath = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(tSec * 0.95 + i * 1.7));
          ctx.save();
          ctx.translate(rx, -30);
          ctx.rotate(0.32 + Math.sin(tSec * 0.35 + i) * 0.025);
          const g = ctx.createLinearGradient(0, 0, 0, CH * 0.85);
          g.addColorStop(0, hexRgba(pal.light, 0.11 * rayBreath * lightBoost));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(-16, 0, 32, CH * 0.85);
          ctx.restore();
        }
        break;
      }

      case "heat_haze": {
        const hy = layout.horizonY01 * CH;
        for (let b = 0; b < 3; b++) {
          const y = hy - 14 + b * 14 + Math.sin(tSec * 2.8 + b) * 3;
          const g = ctx.createLinearGradient(0, y - 8, 0, y + 8);
          g.addColorStop(0, "rgba(0,0,0,0)");
          g.addColorStop(0.5, hexRgba(pal.light, 0.08 * density));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, y - 8, CW, 16);
        }
        break;
      }

      case "clouds_drift": {
        const skyH = Math.max(120, layout.skyBottom01 * CH);
        // Scaled cloud half-width 84*1.9=159.6px -> 180px offscreen margin + C∞ fade = 0 pop!
        const span = CW + 360;
        for (let c = 0; c < 3; c++) {
          const u = ((((c * 240 + tSec * (6 + c * 2.5)) % span) + span) % span) / span;
          const cx = u * span - 180;
          const cy = 42 + c * (skyH * 0.24) + Math.sin(tSec * 0.35 + c * 1.9) * 3;
          const cloudAlpha = 0.18 * Math.min(1.4, density) * sinBell2(u);
          if (cloudAlpha <= 0.002) continue;
          const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 84);
          g.addColorStop(0, hexRgba(pal.horizon, cloudAlpha));
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1.9, 0.36);
          ctx.translate(-cx, -cy);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, 84, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case "fog_roll": {
        drawHorizonFogBand(
          ctx,
          layout.horizonY01,
          pal,
          clamp01(0.32 * density),
          tSec * 1.35,
          0,
          1,
        );
        break;
      }

      case "candle_breath": {
        ctx.globalCompositeOperation = "screen";
        const cx = controls.focusX01 * CW;
        const cy = Math.max(CH * 0.52, controls.focusY01 * CH + 44);
        const br = 0.7 + 0.3 * Math.sin(tSec * 2.9) * Math.cos(tSec * 1.3);
        const rad = 95 + 14 * br;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        g.addColorStop(0, hexRgba("#FCD34D", 0.32 * br * lightBoost));
        g.addColorStop(0.5, hexRgba("#F59E0B", 0.12 * br * lightBoost));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
        break;
      }

      case "aurora_soft": {
        ctx.globalCompositeOperation = "screen";
        for (let b = 0; b < 2; b++) {
          const y0 = 36 + b * 42;
          const ag = ctx.createLinearGradient(0, y0, CW, y0 + 90);
          ag.addColorStop(0, "rgba(0,0,0,0)");
          ag.addColorStop(
            0.35,
            hexRgba(b === 0 ? "#34D399" : "#38BDF8", 0.14 * Math.min(1.4, density) * lightBoost),
          );
          ag.addColorStop(
            0.7,
            hexRgba(pal.light, 0.12 * Math.min(1.4, density) * lightBoost),
          );
          ag.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.moveTo(0, y0 + 26);
          for (let x = 0; x <= CW; x += 24) {
            const wy = y0 + Math.sin(x * 0.018 + tSec * 0.9 + b * 1.8) * 18;
            ctx.lineTo(x, wy);
          }
          ctx.lineTo(CW, y0 + 78);
          ctx.lineTo(0, y0 + 78);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
    }
    ctx.restore();
  }
}

/** 100% Salafi Halal faceless back-view silhouette (0 face features, never on symbolic shots). */
function drawFacelessBackSilhouette(
  ctx: CanvasRenderingContext2D,
  spec: KidsCinemaShotSpec,
  layout: KidsCinemaPlateLayout,
  localSec: number,
) {
  if (spec.symbolicOnly || spec.shotType === "detail") return;
  const hy = layout.horizonY01 * CH;
  const baseY = Math.min(CH - 148, hy + 74);
  // Subtle organic breathing, calm shoulder sway, and robe-hem breeze (100% flat faceless silhouette)
  const breath = Math.sin(localSec * 1.65) * 1.1;
  const sway = Math.sin(localSec * 0.55) * 2.2;
  const hemBreeze = Math.sin(localSec * 1.15 + 0.6) * 1.3;
  const headNod = Math.sin(localSec * 0.72 + 0.4) * 0.8;
  const x = CW * 0.5 + sway;
  const shoulderY = baseY - 60 - breath;
  const headY = baseY - 70 - breath + headNod;
  const bodyCol = mixHexRgb(spec.palette.near, "#000000", 0.5);

  ctx.save();
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.moveTo(x - 14 + hemBreeze, baseY);
  ctx.quadraticCurveTo(x - 16 - breath * 0.35, baseY - 42, x - 11, shoulderY);
  ctx.quadraticCurveTo(x, shoulderY - 6, x + 11, shoulderY);
  ctx.quadraticCurveTo(x + 16 + breath * 0.35, baseY - 42, x + 14 + hemBreeze, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x + sway * 0.18, headY, 7.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = mixHexRgb(spec.palette.light, "#FFFFFF", 0.35);
  ctx.beginPath();
  ctx.arc(x + sway * 0.18, headY - 3, 6.1, Math.PI, 0);
  ctx.fill();

  ctx.strokeStyle = hexRgba(spec.palette.light, 0.45);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 11, shoulderY);
  ctx.quadraticCurveTo(x + 16 + breath * 0.35, baseY - 42, x + 14 + hemBreeze, baseY);
  ctx.stroke();
  ctx.restore();
}

function applyShotGrading(
  ctx: CanvasRenderingContext2D,
  controls: KidsCinemaShotControls,
  palette: KidsCinemaPalette,
  grainCanvas: HTMLCanvasElement | null,
  frameCount: number,
) {
  // Warmth tint (-1 cool lunar .. +1 cozy Sabr amber)
  if (Math.abs(controls.warmth) > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    if (controls.warmth > 0) {
      ctx.fillStyle = `rgba(255, 178, 72, ${(controls.warmth * 0.28).toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(110, 172, 255, ${(-controls.warmth * 0.28).toFixed(3)})`;
    }
    ctx.fillRect(0, 0, CW, CH);
    ctx.restore();
  }

  // Fallback desaturation wash if saturation < 1 and browser ignores ctx.filter
  if (controls.saturation < 0.98) {
    const desat = clamp01((1 - controls.saturation) * 0.35);
    ctx.save();
    ctx.globalCompositeOperation = "color";
    ctx.fillStyle = `rgba(128,128,128,${desat.toFixed(3)})`;
    ctx.fillRect(0, 0, CW, CH);
    ctx.restore();
  }

  // Radial vignette
  if (controls.vignette > 0.01) {
    const vg = ctx.createRadialGradient(
      CW * 0.5,
      CH * 0.48,
      CH * 0.24,
      CW * 0.5,
      CH * 0.5,
      CH * 0.76,
    );
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(
      1,
      hexRgba(mixHexRgb(palette.near, "#000000", 0.72), clamp01(controls.vignette * 0.78)),
    );
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, CW, CH);
  }

  // Animated 35mm film grain from pre-baked tile
  if (controls.grain > 0.02 && grainCanvas) {
    ctx.save();
    ctx.globalAlpha = clamp01(controls.grain * 0.22);
    ctx.globalCompositeOperation = "overlay";
    const ox = -((frameCount * 37) % 64);
    const oy = -((frameCount * 53) % 64);
    for (let y = oy; y < CH; y += grainCanvas.height) {
      for (let x = ox; x < CW; x += grainCanvas.width) {
        ctx.drawImage(grainCanvas, x, y);
      }
    }
    ctx.restore();
  }
}

/** Composites all 9 transitions between prevBuffer and currBuffer onto mainCtx! */
function compositeTransition(
  mainCtx: CanvasRenderingContext2D,
  prevCanvas: HTMLCanvasElement,
  currCanvas: HTMLCanvasElement,
  kind: KidsCinemaTransition,
  rawP01: number,
  currSpec: KidsCinemaShotSpec,
  currControls: KidsCinemaShotControls,
) {
  const p = clamp01(rawP01);
  const e = smootherstep(p);

  switch (kind) {
    case "fade_black": {
      mainCtx.fillStyle = "#04050A";
      mainCtx.fillRect(0, 0, CW, CH);
      mainCtx.save();
      if (p < 0.5) {
        mainCtx.globalAlpha = 1 - smootherstep(p * 2);
        mainCtx.drawImage(prevCanvas, 0, 0);
      } else {
        mainCtx.globalAlpha = smootherstep((p - 0.5) * 2);
        mainCtx.drawImage(currCanvas, 0, 0);
      }
      mainCtx.restore();
      break;
    }

    case "light_flash": {
      mainCtx.drawImage(prevCanvas, 0, 0);
      mainCtx.save();
      mainCtx.globalAlpha = e;
      mainCtx.drawImage(currCanvas, 0, 0);
      mainCtx.fillStyle = hexRgba(currSpec.palette.light, 0.62 * sinBell2(p));
      mainCtx.fillRect(0, 0, CW, CH);
      mainCtx.restore();
      break;
    }

    case "match_moon": {
      mainCtx.drawImage(prevCanvas, 0, 0);
      mainCtx.save();
      mainCtx.globalAlpha = e;
      mainCtx.drawImage(currCanvas, 0, 0);
      const mx = CW * 0.7;
      const my = CH * 0.2;
      const mg = mainCtx.createRadialGradient(mx, my, 4, mx, my, 210);
      mg.addColorStop(0, `rgba(255,248,220,${(0.52 * sinBell2(p)).toFixed(3)})`);
      mg.addColorStop(1, "rgba(255,248,220,0)");
      mainCtx.fillStyle = mg;
      mainCtx.fillRect(0, 0, CW, CH);
      mainCtx.restore();
      break;
    }

    case "parallax_wipe": {
      const splitX = CW * (1 - e);
      // Overscan both plates by max slide amplitude so zero black edge gaps ever appear
      const overscanX = 48;
      const overscanScale = (CW + overscanX * 2) / CW;
      const ow = CW * overscanScale;
      const oh = CH * overscanScale;
      const ox = (CW - ow) * 0.5;
      const oy = (CH - oh) * 0.5;
      mainCtx.save();
      mainCtx.drawImage(prevCanvas, ox - e * overscanX, oy, ow, oh);
      if (e > 0.001) {
        mainCtx.beginPath();
        mainCtx.rect(splitX, 0, CW - splitX + 2, CH);
        mainCtx.clip();
        mainCtx.drawImage(currCanvas, ox + (1 - e) * overscanX * 0.85, oy, ow, oh);
      }
      mainCtx.restore();

      const seamAlpha = sinBell2(p);
      if (seamAlpha > 0.005) {
        const seam = mainCtx.createLinearGradient(splitX - 24, 0, splitX + 24, 0);
        seam.addColorStop(0, "rgba(0,0,0,0)");
        seam.addColorStop(0.5, hexRgba(currSpec.palette.light, 0.45 * seamAlpha));
        seam.addColorStop(1, "rgba(0,0,0,0)");
        mainCtx.fillStyle = seam;
        mainCtx.fillRect(splitX - 24, 0, 48, CH);
      }
      break;
    }

    case "lantern_iris": {
      mainCtx.drawImage(prevCanvas, 0, 0);
      if (e <= 0.002) break;
      const cx = currControls.focusX01 * CW;
      const cy = currControls.focusY01 * CH;
      const maxR = Math.hypot(CW, CH);
      const rad = e * maxR;
      mainCtx.save();
      mainCtx.beginPath();
      mainCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      mainCtx.clip();
      mainCtx.drawImage(currCanvas, 0, 0);
      mainCtx.restore();

      const ringAlpha = sinBell2(p);
      if (ringAlpha > 0.005) {
        mainCtx.save();
        mainCtx.strokeStyle = hexRgba("#FBBF24", 0.55 * ringAlpha);
        mainCtx.lineWidth = 6 * ringAlpha;
        mainCtx.beginPath();
        mainCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        mainCtx.stroke();
        mainCtx.restore();
      }
      break;
    }

    case "page_turn": {
      const curlX = CW * (1 - e);
      mainCtx.drawImage(currCanvas, 0, 0);
      if (curlX > 0.5) {
        mainCtx.save();
        mainCtx.beginPath();
        mainCtx.rect(0, 0, curlX, CH);
        mainCtx.clip();
        mainCtx.drawImage(prevCanvas, 0, 0);
        mainCtx.restore();
      }

      // Page curl highlight + drop shadow (C∞ smooth fade)
      const curlAlpha = sinBell2(p);
      if (curlAlpha > 0.005) {
        const curlG = mainCtx.createLinearGradient(curlX - 22, 0, curlX + 26, 0);
        curlG.addColorStop(0, "rgba(255,248,230,0)");
        curlG.addColorStop(0.45, `rgba(255,244,214,${(0.42 * curlAlpha).toFixed(3)})`);
        curlG.addColorStop(0.55, `rgba(0,0,0,${(0.48 * curlAlpha).toFixed(3)})`);
        curlG.addColorStop(1, "rgba(0,0,0,0)");
        mainCtx.fillStyle = curlG;
        mainCtx.fillRect(curlX - 22, 0, 48, CH);
      }
      break;
    }

    case "ink_bloom": {
      mainCtx.drawImage(prevCanvas, 0, 0);
      if (e <= 0.002) break;
      const maxR = Math.hypot(CW, CH) * 0.72;
      const rMain = e * maxR;
      mainCtx.save();
      mainCtx.beginPath();
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2 + 0.4;
        const bx = CW * 0.5 + Math.cos(ang) * rMain * 0.28;
        const by = CH * 0.5 + Math.sin(ang) * rMain * 0.28;
        mainCtx.moveTo(bx + rMain * 0.85, by);
        mainCtx.arc(bx, by, rMain * 0.85, 0, Math.PI * 2);
      }
      mainCtx.clip();
      mainCtx.drawImage(currCanvas, 0, 0);
      mainCtx.restore();
      break;
    }

    case "light_leak_sweep": {
      mainCtx.drawImage(prevCanvas, 0, 0);
      mainCtx.save();
      mainCtx.globalAlpha = e;
      mainCtx.drawImage(currCanvas, 0, 0);
      const sweepX = -140 + e * (CW + 280);
      mainCtx.globalCompositeOperation = "screen";
      const lg = mainCtx.createLinearGradient(sweepX - 110, 0, sweepX + 110, CH * 0.35);
      lg.addColorStop(0, "rgba(0,0,0,0)");
      lg.addColorStop(0.5, `rgba(255,196,92,${(0.68 * sinBell2(p)).toFixed(3)})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      mainCtx.fillStyle = lg;
      mainCtx.fillRect(0, 0, CW, CH);
      mainCtx.restore();
      break;
    }

    case "dissolve":
    default: {
      mainCtx.drawImage(prevCanvas, 0, 0);
      mainCtx.save();
      mainCtx.globalAlpha = e;
      mainCtx.drawImage(currCanvas, 0, 0);
      mainCtx.restore();
      break;
    }
  }
}

function drawSpokenSubtitlePreview(ctx: CanvasRenderingContext2D, text: string) {
  const clean = String(text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return;

  const words = clean.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (candidate.length > 26 && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= 2) break;
    } else {
      cur = candidate;
    }
  }
  if (lines.length < 2 && cur) lines.push(cur);
  if (words.join(" ").length > lines.join(" ").length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/[.,;!?…]+$/, "")}…`;
  }

  ctx.save();
  ctx.font = "800 13.5px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const baseY = CH * 0.73;

  // Subtle dark pill behind subtitle
  const boxH = lines.length * 19 + 12;
  ctx.fillStyle = "rgba(5, 8, 16, 0.56)";
  ctx.beginPath();
  ctx.roundRect(24, baseY - boxH * 0.5, CW - 48, boxH, 8);
  ctx.fill();

  lines.forEach((line, idx) => {
    const ly = baseY + (idx - (lines.length - 1) * 0.5) * 18;
    const upper = line.toUpperCase();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = "rgba(0,0,0,0.92)";
    ctx.strokeText(upper, CW * 0.5, ly, CW - 64);
    ctx.fillStyle = idx === 0 ? "#FDE68A" : "#FFFFFF";
    ctx.fillText(upper, CW * 0.5, ly, CW - 64);
  });
  ctx.restore();
}

function drawFocusReticle(
  ctx: CanvasRenderingContext2D,
  focusX01: number,
  focusY01: number,
  activeDrag: boolean,
  hovered: boolean,
  tSec: number,
) {
  const alpha = activeDrag ? 0.95 : hovered ? 0.68 : 0.32;
  const fx = focusX01 * CW;
  const fy = focusY01 * CH;
  const r = activeDrag ? 14 : 11 + Math.sin(tSec * 2.4) * 1.2;

  ctx.save();
  ctx.strokeStyle = `rgba(251, 191, 36, ${alpha.toFixed(3)})`;
  ctx.lineWidth = activeDrag ? 1.8 : 1.3;
  ctx.beginPath();
  ctx.arc(fx, fy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(fx - r - 5, fy);
  ctx.lineTo(fx - r + 3, fy);
  ctx.moveTo(fx + r - 3, fy);
  ctx.lineTo(fx + r + 5, fy);
  ctx.moveTo(fx, fy - r - 5);
  ctx.lineTo(fx, fy - r + 3);
  ctx.moveTo(fx, fy + r - 3);
  ctx.lineTo(fx, fy + r + 5);
  ctx.stroke();

  ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function KidsCinemaLivePreviewCanvas({
  shots,
  plates,
  selectedShotIndex,
  onSelectShot,
  styleMode,
  characterMode,
  durationSec,
  seed = 1,
  overriddenForegroundShots,
  onFocusChange,
}: KidsCinemaLivePreviewCanvasProps) {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"single" | "sequence">("single");
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [draggingFocus, setDraggingFocus] = useState(false);
  const [hovered, setHovered] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offPrevRef = useRef<HTMLCanvasElement | null>(null);
  const offCurrRef = useRef<HTMLCanvasElement | null>(null);
  const grainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const draggingRef = useRef(false);
  const hoveredRef = useRef(false);
  hoveredRef.current = hovered;

  // Build monotonic shot timing schedule
  const timedShots = useMemo<TimedPreviewShot[]>(() => {
    if (!shots.length) return [];
    const totalTarget =
      durationSec && Number.isFinite(durationSec) && durationSec > 2
        ? durationSec
        : Math.max(shots.length * 4.2, 6);
    const weights = shots.map((s) => Math.max(3, s.wordEnd - s.wordStart + 1));
    const weightSum = weights.reduce((a, b) => a + b, 0) || 1;

    let cursor = 0;
    return shots.map((spec, idx) => {
      const rawDur = (weights[idx] / weightSum) * totalTarget;
      const dur = Math.max(2.4, rawDur);
      const startSec = cursor;
      const endSec = cursor + dur;
      cursor = endSec;
      return { spec, startSec, endSec, durationSec: dur };
    });
  }, [shots, durationSec]);

  const totalSequenceSec =
    timedShots.length > 0 ? timedShots[timedShots.length - 1].endSec : 5;

  // Pre-seed deterministic particle banks per shot so sliders never cause particle jumps
  const particleBanks = useMemo(() => {
    const map = new Map<number, ShotParticleBank>();
    for (const s of shots) {
      const rand = mulberry32Local(((seed || 1) ^ Math.imul(s.shotIndex + 11, 0x9e3779b9)) >>> 0);
      const stars: SeededParticle[] = [];
      for (let i = 0; i < 95; i++) {
        stars.push({
          x01: rand(),
          y01: Math.pow(rand(), 1.25),
          vx: 0,
          vy: 0,
          r: 0.65 + rand() * 1.35,
          a: 0.4 + rand() * 0.6,
          phase: rand() * Math.PI * 2,
          rot: 0,
        });
      }
      const particles: SeededParticle[] = [];
      for (let i = 0; i < 110; i++) {
        particles.push({
          x01: rand(),
          y01: rand(),
          vx: (rand() - 0.5) * 18,
          vy: rand() * 20,
          r: 0.9 + rand() * 1.9,
          a: 0.35 + rand() * 0.65,
          phase: rand() * Math.PI * 2,
          rot: rand() * Math.PI * 2,
        });
      }
      map.set(s.shotIndex, { stars, particles });
    }
    return map;
  }, [shots, seed]);

  // Preload plate & depth-plane images into LRU cache
  useEffect(() => {
    if (typeof Image === "undefined") return;
    const cache = imgCacheRef.current;
    const enqueueUrl = (url: string | null | undefined) => {
      if (!url || cache.has(url)) return;
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      if (cache.size > 120) {
        const oldest = cache.keys().next().value;
        if (oldest) cache.delete(oldest);
      }
      cache.set(url, img);
    };
    for (const p of plates) {
      enqueueUrl(p.previewUrl);
      if (Array.isArray(p.layerPreviewUrls)) {
        for (const lUrl of p.layerPreviewUrls) enqueueUrl(lUrl);
      }
    }
  }, [plates]);

  // Pre-bake reusable offscreen composite buffers & 96x96 film grain tile once
  useEffect(() => {
    if (typeof document === "undefined") return;
    const mk = (w: number, h: number) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };
    offPrevRef.current = mk(CW, CH);
    offCurrRef.current = mk(CW, CH);

    const gCanvas = mk(96, 96);
    const gCtx = gCanvas.getContext("2d");
    if (gCtx) {
      const imgData = gCtx.createImageData(96, 96);
      const rand = mulberry32Local(0x517cc1b7);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const v = Math.floor(rand() * 255);
        imgData.data[i] = v;
        imgData.data[i + 1] = v;
        imgData.data[i + 2] = v;
        imgData.data[i + 3] = 255;
      }
      gCtx.putImageData(imgData, 0, 0);
    }
    grainCanvasRef.current = gCanvas;
  }, []);

  // Latest state refs read by the 60fps rAF loop without restarting rAF on slider tweaks!
  const latestRef = useRef({
    shots,
    plates,
    timedShots,
    totalSequenceSec,
    selectedShotIndex,
    styleMode,
    characterMode,
    seed,
    particleBanks,
    playing,
    mode,
    showSubtitles,
    overriddenForegroundShots,
    onSelectShot,
  });
  latestRef.current = {
    shots,
    plates,
    timedShots,
    totalSequenceSec,
    selectedShotIndex,
    styleMode,
    characterMode,
    seed,
    particleBanks,
    playing,
    mode,
    showSubtitles,
    overriddenForegroundShots,
    onSelectShot,
  };

  const clockSecRef = useRef(0);
  const lastUiSyncRef = useRef(0);
  const lastReportedSeqShotRef = useRef<number>(-1);

  // When switching to sequence mode or clicking a shot in single mode, align playhead cleanly
  useEffect(() => {
    if (mode === "single") {
      clockSecRef.current = 0;
      setPlayheadSec(0);
    } else {
      const hit = timedShots.find((t) => t.spec.shotIndex === selectedShotIndex);
      if (hit) {
        clockSecRef.current = hit.startSec;
        setPlayheadSec(hit.startSec);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // 60fps requestAnimationFrame loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let frameCounter = 0;

    const renderSingleShotToBuffer = (
      targetCtx: CanvasRenderingContext2D,
      timed: TimedPreviewShot,
      localSec: number,
      globalSec: number,
    ) => {
      const st = latestRef.current;
      const spec = timed.spec;
      const controls = clampShotControls(spec.controls);
      const plate = st.plates.find((p) => p.shotIndex === spec.shotIndex);
      const layout = plate?.layout ?? defaultLayoutForShot(spec);
      const progress01 = clamp01(localSec / Math.max(0.5, timed.durationSec));
      const cam = computeCameraState(spec.camera, progress01, globalSec, controls);

      const cache = imgCacheRef.current;
      const readyImg = (url: string | null | undefined): HTMLImageElement | null => {
        if (!url) return null;
        const im = cache.get(url);
        return im && im.complete && im.naturalWidth > 0 ? im : null;
      };

      const layerImgs = (plate?.layerPreviewUrls ?? [])
        .map((u) => readyImg(u))
        .filter((im): im is HTMLImageElement => Boolean(im));
      const mainImg = readyImg(plate?.previewUrl);

      targetCtx.save();
      targetCtx.clearRect(0, 0, CW, CH);
      targetCtx.fillStyle = "#060812";
      targetCtx.fillRect(0, 0, CW, CH);

      // Apply saturation + rack-focus blur via hardware-accelerated canvas filter when available
      const filterParts: string[] = [];
      if (Math.abs(controls.saturation - 1) > 0.02) {
        filterParts.push(`saturate(${Math.round(controls.saturation * 100)}%)`);
      }
      if (cam.rackBlurPx > 0.15) {
        filterParts.push(`blur(${cam.rackBlurPx.toFixed(2)}px)`);
      }
      if (filterParts.length > 0 && "filter" in targetCtx) {
        targetCtx.filter = filterParts.join(" ");
      }

      // Dutch drift roll around canvas center
      if (Math.abs(cam.rollRad) > 0.0005) {
        targetCtx.translate(CW * 0.5, CH * 0.5);
        targetCtx.rotate(cam.rollRad);
        targetCtx.translate(-CW * 0.5, -CH * 0.5);
      }

      const activeFg: KidsCinemaForegroundKind =
        spec.foreground ?? deriveDefaultForeground(spec, spec.shotIndex);

      if (layerImgs.length >= 2) {
        // TRUE MULTI-PLANE 2.5D PARALLAX (4 transparent depth planes)
        for (let li = 0; li < layerImgs.length; li++) {
          const depth = LAYER_DEPTHS[Math.min(li, LAYER_DEPTHS.length - 1)];
          drawPlaneImage(targetCtx, layerImgs[li], depth, cam, controls);
          if (li === 1) {
            drawHorizonFogBand(
              targetCtx,
              layout.horizonY01,
              spec.palette,
              controls.fogAmount,
              globalSec,
              cam.parallaxX * controls.parallaxDepth,
              0,
            );
          } else if (li === 2) {
            drawHorizonFogBand(
              targetCtx,
              layout.horizonY01,
              spec.palette,
              controls.fogAmount,
              globalSec,
              cam.parallaxX * controls.parallaxDepth,
              1,
            );
          }
        }
        // If user interactively changed foreground in UI without regenerating plate, preview it live!
        if (st.overriddenForegroundShots?.has(spec.shotIndex) && activeFg !== "none") {
          drawProceduralForeground(targetCtx, activeFg, spec.palette, cam, controls, globalSec);
        }
      } else if (mainImg) {
        // SINGLE PLATE + HORIZONTAL DEPTH-BAND STRIP PARALLAX + LIVE FOREGROUND SILHOUETTE
        drawSinglePlateStripParallax(targetCtx, mainImg, layout, cam, controls);
        drawHorizonFogBand(
          targetCtx,
          layout.horizonY01,
          spec.palette,
          controls.fogAmount,
          globalSec,
          cam.parallaxX * controls.parallaxDepth,
          0,
        );
        drawProceduralForeground(targetCtx, activeFg, spec.palette, cam, controls, globalSec);
      } else {
        // PROCEDURAL MULTI-PLANE PLACEHOLDER WORLD (while AI/server plate generates)
        drawProceduralPlaceholderWorld(
          targetCtx,
          spec,
          st.styleMode,
          layout,
          cam,
          controls,
          globalSec,
        );
        drawProceduralForeground(targetCtx, activeFg, spec.palette, cam, controls, globalSec);
      }

      if ("filter" in targetCtx) targetCtx.filter = "none";
      targetCtx.restore();

      // Faceless back-view character silhouette OR 3D Salafi Halal Shaykh & props (100% Halal)
      if (st.characterMode === "faceless_silhouettes") {
        drawFacelessBackSilhouette(targetCtx, spec, layout, localSec);
      } else if (st.characterMode === "shaykh_3d_halal") {
        renderShaykh3DStoryLayer({
          ctx: targetCtx,
          canvasW: CW,
          canvasH: CH,
          horizonY01: layout.horizonY01,
          spokenText: spec.text || spec.description || "",
          environmentHint: spec.environment,
          shotIndex: spec.shotIndex,
          videoSeed: st.seed ?? 7,
          symbolicOnly: spec.symbolicOnly,
          localSec,
          alpha: 1,
        });
      }

      // Live Sabr/SafiDeen lighting + all 16 atmosphere kinds
      drawLiveLightingRecipe(targetCtx, spec, layout, controls, globalSec);

      const atmoKinds =
        spec.atmosphere !== undefined
          ? spec.atmosphere
          : deriveDefaultAtmosphere(spec);
      const bank = st.particleBanks.get(spec.shotIndex) ?? { stars: [], particles: [] };
      drawAllAtmosphereKinds(targetCtx, atmoKinds, bank, spec, layout, controls, globalSec);

      // Per-shot color grading, vignette, and animated 35mm grain
      applyShotGrading(targetCtx, controls, spec.palette, grainCanvasRef.current, frameCounter);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      frameCounter++;

      const st = latestRef.current;
      const canvas = canvasRef.current;
      const offPrev = offPrevRef.current;
      const offCurr = offCurrRef.current;

      if (canvas && offPrev && offCurr && st.timedShots.length > 0) {
        const mainCtx = canvas.getContext("2d");
        const currCtx = offCurr.getContext("2d");
        const prevCtx = offPrev.getContext("2d");

        if (mainCtx && currCtx && prevCtx) {
          if (st.mode === "single") {
            const activeTimed =
              st.timedShots.find((t) => t.spec.shotIndex === st.selectedShotIndex) ??
              st.timedShots[0];
            const dur = Math.max(1.5, activeTimed.durationSec);
            if (st.playing) {
              clockSecRef.current = (clockSecRef.current + dt) % dur;
            }
            const localSec = clockSecRef.current % dur;
            renderSingleShotToBuffer(mainCtx, activeTimed, localSec, now / 1000);

            if (st.showSubtitles) {
              drawSpokenSubtitlePreview(mainCtx, activeTimed.spec.text);
            }
            const ctrl = clampShotControls(activeTimed.spec.controls);
            drawFocusReticle(
              mainCtx,
              ctrl.focusX01,
              ctrl.focusY01,
              draggingRef.current,
              hoveredRef.current,
              now / 1000,
            );

            if (now - lastUiSyncRef.current > 90) {
              lastUiSyncRef.current = now;
              setPlayheadSec(localSec);
            }
          } else {
            // FULL STORYBOARD SEQUENCE PLAYBACK WITH ALL 9 TRANSITIONS
            const total = Math.max(1.5, st.totalSequenceSec);
            if (st.playing) {
              clockSecRef.current = (clockSecRef.current + dt) % total;
            }
            const tSeq = Math.min(total - 0.001, Math.max(0, clockSecRef.current));
            let activeIdx = 0;
            for (let i = st.timedShots.length - 1; i >= 0; i--) {
              if (tSeq >= st.timedShots[i].startSec) {
                activeIdx = i;
                break;
              }
            }

            const currTimed = st.timedShots[activeIdx];
            const prevTimed = activeIdx > 0 ? st.timedShots[activeIdx - 1] : null;
            const sinceStart = tSeq - currTimed.startSec;
            const transDur =
              currTimed.spec.transitionIn === "fade_black"
                ? TRANSITION_SEC * 1.25
                : TRANSITION_SEC;

            if (prevTimed && sinceStart < transDur) {
              const prevLocal = Math.max(0, tSeq - prevTimed.startSec);
              renderSingleShotToBuffer(prevCtx, prevTimed, prevLocal, now / 1000);
              renderSingleShotToBuffer(currCtx, currTimed, sinceStart, now / 1000);
              const currCtrl = clampShotControls(currTimed.spec.controls);
              compositeTransition(
                mainCtx,
                offPrev,
                offCurr,
                currTimed.spec.transitionIn,
                sinceStart / transDur,
                currTimed.spec,
                currCtrl,
              );
            } else {
              renderSingleShotToBuffer(mainCtx, currTimed, sinceStart, now / 1000);
            }

            if (st.showSubtitles) {
              drawSpokenSubtitlePreview(mainCtx, currTimed.spec.text);
            }
            const ctrl = clampShotControls(currTimed.spec.controls);
            drawFocusReticle(
              mainCtx,
              ctrl.focusX01,
              ctrl.focusY01,
              draggingRef.current,
              hoveredRef.current,
              now / 1000,
            );

            if (lastReportedSeqShotRef.current !== currTimed.spec.shotIndex) {
              lastReportedSeqShotRef.current = currTimed.spec.shotIndex;
              st.onSelectShot?.(currTimed.spec.shotIndex);
            }

            if (now - lastUiSyncRef.current > 90) {
              lastUiSyncRef.current = now;
              setPlayheadSec(tSeq);
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Interactive click / drag focus point update
  const updateFocusFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      if (!onFocusChange || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x01 = clamp01((clientX - rect.left) / rect.width);
      const y01 = clamp01((clientY - rect.top) / rect.height);
      onFocusChange(selectedShotIndex, Number(x01.toFixed(3)), Number(y01.toFixed(3)));
    },
    [onFocusChange, selectedShotIndex],
  );

  const activeShot =
    shots.find((s) => s.shotIndex === selectedShotIndex) ?? shots[0] ?? null;
  const activePlate = plates.find((p) => p.shotIndex === activeShot?.shotIndex);
  const activeTimed =
    timedShots.find((t) => t.spec.shotIndex === activeShot?.shotIndex) ?? timedShots[0];
  const scrubMax =
    mode === "single" ? Math.max(1.5, activeTimed?.durationSec ?? 4.5) : totalSequenceSec;
  const hasMultiLayers = (activePlate?.layerPreviewUrls?.length ?? 0) >= 2;
  const activeControls = clampShotControls(activeShot?.controls);

  return (
    <div className="flex flex-col items-center space-y-2.5 w-full">
      {/* Mode Switcher: Single Shot vs Full Sequence */}
      <div className="w-full flex items-center justify-between gap-1.5 bg-background/60 border border-border/50 rounded-lg p-1">
        <button
          type="button"
          onClick={() => setMode("single")}
          className={`flex-1 font-ui text-[11px] font-medium py-1.5 px-2 rounded-md transition-colors cursor-pointer ${
            mode === "single"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Кадър #{(activeShot?.shotIndex ?? 0) + 1}
        </button>
        <button
          type="button"
          onClick={() => setMode("sequence")}
          className={`flex-1 font-ui text-[11px] font-medium py-1.5 px-2 rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer ${
            mode === "sequence"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Плавен преглед на цялото видео с всички преходи"
        >
          <Film className="size-3 shrink-0" />
          <span>Плавен преглед на цялото видео</span>
        </button>
      </div>

      {/* 9:16 60fps Live Canvas Frame */}
      <div
        className="relative w-full max-w-[330px] aspect-[9/16] rounded-xl overflow-hidden border border-amber-500/35 bg-black shadow-[0_8px_32px_rgba(0,0,0,0.55)] select-none"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          draggingRef.current = false;
          setDraggingFocus(false);
        }}
      >
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingRef.current = true;
            setDraggingFocus(true);
            updateFocusFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFocusFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            draggingRef.current = false;
            setDraggingFocus(false);
          }}
          className="size-full object-cover cursor-crosshair touch-none"
          aria-label="Жив 60fps кинематографичен преглед"
        />

        {/* Optional TikTok 9:16 Safe Zone Overlay */}
        <SafeZoneOverlayGuide
          profile="tiktok"
          visible={showSafeZone}
          showLabels={false}
          showPlatformUi={true}
        />

        {/* Top Status Pills inside Viewfinder */}
        <div className="absolute top-2 inset-x-2 z-20 flex items-center justify-between gap-1.5 pointer-events-none">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/70 text-amber-300 border border-amber-500/30 backdrop-blur-xs">
              60 FPS · 2.5D
            </span>
            {hasMultiLayers ? (
              <span className="font-ui text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/85 text-black flex items-center gap-0.5">
                <Layers className="size-2.5" /> 4 слоя
              </span>
            ) : activePlate?.previewUrl ? (
              <span className="font-ui text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/85 text-black">
                Ивичен 2.5D
              </span>
            ) : (
              <span className="font-ui text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/85 text-black">
                Жив макет
              </span>
            )}
          </div>
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/70 text-white/90 border border-white/15">
            Кадър {(activeShot?.shotIndex ?? 0) + 1}/{shots.length}
          </span>
        </div>

        {/* Bottom HUD Info Strip */}
        {activeShot && (
          <div className="absolute bottom-2 inset-x-2 z-20 flex items-center justify-between gap-1.5 pointer-events-none text-[10px] font-ui">
            <span className="truncate px-1.5 py-0.5 rounded bg-black/65 text-emerald-300 border border-white/10 max-w-[68%]">
              {KIDS_ENV_LABELS_BG[activeShot.environment] ?? activeShot.environment}
            </span>
            <span className="shrink-0 font-mono px-1.5 py-0.5 rounded bg-black/65 text-amber-200/90 border border-white/10">
              {draggingFocus
                ? `Фокус ${(activeControls.focusX01 * 100).toFixed(0)}×${(activeControls.focusY01 * 100).toFixed(0)}%`
                : `${playheadSec.toFixed(1)}s / ${scrubMax.toFixed(1)}s`}
            </span>
          </div>
        )}
      </div>

      {/* Transport & Scrub Controls */}
      <div className="w-full max-w-[330px] rounded-xl border border-border/50 bg-background/60 p-2.5 space-y-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setPlaying((p) => !p)}
            className="h-7 px-2.5 cursor-pointer"
            aria-label={playing ? "Пауза" : "Пусни прегледа"}
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              clockSecRef.current = 0;
              setPlayheadSec(0);
              setPlaying(true);
            }}
            className="h-7 px-2 cursor-pointer"
            title="Отначало"
            aria-label="Рестартирай прегледа"
          >
            <RotateCcw className="size-3.5" />
          </Button>

          <input
            type="range"
            min={0}
            max={Number(scrubMax.toFixed(2))}
            step={0.05}
            value={Math.min(scrubMax, playheadSec)}
            onChange={(e) => {
              const v = parseFloat(e.target.value) || 0;
              clockSecRef.current = v;
              setPlayheadSec(v);
            }}
            aria-label="Времева линия на прегледа"
            className="flex-1 accent-amber-400 h-1.5 cursor-pointer"
          />

          <Button
            type="button"
            size="sm"
            variant={showSubtitles ? "secondary" : "ghost"}
            onClick={() => setShowSubtitles((s) => !s)}
            className="h-7 px-2 cursor-pointer"
            title="Превключи субтитрите в прегледа"
            aria-label="Превключи субтитрите"
          >
            <Subtitles className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showSafeZone ? "default" : "ghost"}
            onClick={() => setShowSafeZone((s) => !s)}
            className={`h-7 px-2 cursor-pointer ${
              showSafeZone ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""
            }`}
            title="TikTok 9:16 Safe-Zone водач"
            aria-label="TikTok Safe-Zone водач"
          >
            <Shield className="size-3.5" />
          </Button>
        </div>

        {/* Shot Jump Pills */}
        {shots.length > 1 && (
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-ui text-[10px] text-muted-foreground mr-0.5">Скок:</span>
            {timedShots.map((t) => {
              const isSel = t.spec.shotIndex === selectedShotIndex;
              return (
                <button
                  key={t.spec.shotIndex}
                  type="button"
                  onClick={() => {
                    onSelectShot?.(t.spec.shotIndex);
                    if (mode === "sequence") {
                      clockSecRef.current = t.startSec;
                      setPlayheadSec(t.startSec);
                    } else {
                      clockSecRef.current = 0;
                      setPlayheadSec(0);
                    }
                  }}
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                    isSel
                      ? "border-amber-400 bg-amber-500/25 text-amber-200 font-bold"
                      : "border-border/50 bg-background/50 text-muted-foreground hover:text-foreground"
                  }`}
                  title={`Кадър ${t.spec.shotIndex + 1} · ${KIDS_CAMERA_LABELS_BG[t.spec.camera]} · ${KIDS_TRANSITION_LABELS_BG[t.spec.transitionIn]}`}
                >
                  #{t.spec.shotIndex + 1}
                </button>
              );
            })}
          </div>
        )}

        <p className="font-ui text-[10px] text-muted-foreground flex items-center gap-1 leading-tight">
          <Crosshair className="size-3 text-amber-400 shrink-0" />
          <span>
            Кликни или плъзни върху екрана за жив 3D фокус ({(activeControls.focusX01 * 100).toFixed(0)}%,{" "}
            {(activeControls.focusY01 * 100).toFixed(0)}%)
          </span>
        </p>
      </div>
    </div>
  );
}
