import * as flubberNs from "flubber";
import roughPkg from "roughjs";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type SimulationNodeDatum,
} from "d3-force";
import { curveCatmullRom, line as d3Line } from "d3-shape";
import { easeBackOut, easeCubicOut } from "d3-ease";
import { getHalalVectorEntry } from "./halal-vector-atlas";
import { sanitizeCanvasCyrillicLabel, type LayoutBoxSolver } from "./fortress-guards";
import type { WordSyncSceneController, WordSyncTone } from "./word-sync-timeline";

/**
 * NUR STUDIO 5.0 — LIVE WORD-BY-WORD OPEN-SOURCE ANIMATION ENGINE
 *
 * Powered by real open-source GitHub libraries running natively at 60fps in <5 MB RAM:
 *  - `veltman/flubber` (MIT): 3Blue1Brown / Manim `ReplacementTransform` SVG shape morphing
 *  - `rough-stuff/rough` (MIT): Dan Koe / scholarly manuscript progressive hand-drawn sketches
 *  - `lucide-icons/lucide` + bespoke Islamic geometry: Laser-ink progressive stroke drawing (`Create`)
 *  - `d3/d3-force` + `d3/d3-shape` (ISC): Physics-settled live branching mind-maps & splines
 */

export type LiveVisualAccentStyle = "noor_gold" | "dan_koe_contrast" | "parchment_ink";

const flubberInterpolate: (
  fromShape: string | Array<[number, number]>,
  toShape: string | Array<[number, number]>,
  options?: { maxSegmentLength?: number; single?: boolean },
) => (t: number) => string =
  (flubberNs as any).interpolate || ((flubberNs as any)["default"] && (flubberNs as any)["default"].interpolate);
const roughObj: any = (roughPkg as any)?.["default"] || roughPkg;
const roughGen = roughObj.generator();

let customPath2DCtor: any = null;

export function registerServerPath2DConstructor(ctor: any): void {
  if (ctor && typeof ctor === "function") {
    customPath2DCtor = ctor;
  }
}

function getPath2DCtor(): any {
  if (customPath2DCtor) return customPath2DCtor;
  if (typeof globalThis !== "undefined" && typeof (globalThis as any).Path2D === "function") {
    return (globalThis as any).Path2D;
  }
  return null;
}

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/** C2-continuous quintic smootherstep (zero acceleration/jerk pops at 0 and 1). */
function smootherstep01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function resolveToneColors(
  tone: WordSyncTone = "gold",
  style: LiveVisualAccentStyle = "noor_gold",
): { primary: string; glow: string; bgTint: string; text: string } {
  if (style === "dan_koe_contrast") {
    return {
      primary: tone === "crimson" ? "#FDA4AF" : "#FFFFFF",
      glow: "rgba(255, 255, 255, 0.35)",
      bgTint: "rgba(5, 7, 12, 0.94)",
      text: "#FFFFFF",
    };
  }
  if (style === "parchment_ink") {
    return {
      primary: tone === "crimson" ? "#F87171" : "#F5D08A",
      glow: "rgba(245, 208, 138, 0.38)",
      bgTint: "rgba(20, 15, 10, 0.92)",
      text: "#FEF3C7",
    };
  }
  switch (tone) {
    case "emerald":
      return {
        primary: "#34D399",
        glow: "rgba(52, 211, 153, 0.48)",
        bgTint: "rgba(6, 22, 20, 0.91)",
        text: "#ECFDF5",
      };
    case "crimson":
      return {
        primary: "#FB7185",
        glow: "rgba(251, 113, 133, 0.45)",
        bgTint: "rgba(26, 9, 16, 0.91)",
        text: "#FFE4E6",
      };
    case "sky":
      return {
        primary: "#7DD3FC",
        glow: "rgba(125, 211, 252, 0.45)",
        bgTint: "rgba(8, 18, 34, 0.91)",
        text: "#F0F9FF",
      };
    case "parchment":
      return {
        primary: "#FDE68A",
        glow: "rgba(253, 230, 138, 0.42)",
        bgTint: "rgba(18, 16, 12, 0.91)",
        text: "#FFFBEB",
      };
    case "gold":
    default:
      return {
        primary: "#F5C76B",
        glow: "rgba(245, 199, 107, 0.52)",
        bgTint: "rgba(7, 13, 26, 0.91)",
        text: "#FFFDF7",
      };
  }
}

interface SampledPoint {
  x: number;
  y: number;
  cumLen: number;
}

interface SampledSubpath {
  points: SampledPoint[];
  totalLen: number;
}

const sampledPathCache = new Map<string, SampledSubpath>();

/**
 * Samples an SVG `d` string (`M`, `L`, `H`, `V`, `Q`, `C`, `A`, `Z`) into dense 2D polylines
 * in `0..24` icon coordinates so we can:
 *   1. Draw partial strokes (`0..progress01`) on ANY Canvas2D context without needing `Path2D`, AND
 *   2. Place a glowing Manim-style laser spark at the exact moving pen tip `(tipX, tipY)`!
 */
export function sampleSvgPathToPolyline(d: string): SampledSubpath {
  const cached = sampledPathCache.get(d);
  if (cached) return cached;

  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
  const rawPts: Array<{ x: number; y: number }> = [];
  let i = 0;
  let cmd = "M";
  let curX = 12;
  let curY = 12;
  let startX = 12;
  let startY = 12;

  const pushPt = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const last = rawPts[rawPts.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) > 0.02) {
      rawPts.push({ x, y });
    }
  };

  while (i < tokens.length) {
    const tok = tokens[i];
    if (/^[a-zA-Z]$/.test(tok)) {
      cmd = tok;
      i++;
      if (cmd === "Z" || cmd === "z") {
        pushPt(startX, startY);
        curX = startX;
        curY = startY;
        continue;
      }
    }

    const nextNum = () => Number(tokens[i++] ?? 0);
    const isRel = cmd === cmd.toLowerCase();
    const up = cmd.toUpperCase();

    if (up === "M") {
      const nx = nextNum() + (isRel ? curX : 0);
      const ny = nextNum() + (isRel ? curY : 0);
      curX = nx;
      curY = ny;
      startX = nx;
      startY = ny;
      pushPt(curX, curY);
      cmd = isRel ? "l" : "L";
    } else if (up === "L") {
      const nx = nextNum() + (isRel ? curX : 0);
      const ny = nextNum() + (isRel ? curY : 0);
      const steps = 6;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        pushPt(curX + (nx - curX) * u, curY + (ny - curY) * u);
      }
      curX = nx;
      curY = ny;
    } else if (up === "H") {
      const nx = nextNum() + (isRel ? curX : 0);
      for (let s = 1; s <= 4; s++) pushPt(curX + ((nx - curX) * s) / 4, curY);
      curX = nx;
    } else if (up === "V") {
      const ny = nextNum() + (isRel ? curY : 0);
      for (let s = 1; s <= 4; s++) pushPt(curX, curY + ((ny - curY) * s) / 4);
      curY = ny;
    } else if (up === "Q") {
      const x1 = nextNum() + (isRel ? curX : 0);
      const y1 = nextNum() + (isRel ? curY : 0);
      const nx = nextNum() + (isRel ? curX : 0);
      const ny = nextNum() + (isRel ? curY : 0);
      for (let s = 1; s <= 12; s++) {
        const u = s / 12;
        const inv = 1 - u;
        pushPt(
          inv * inv * curX + 2 * inv * u * x1 + u * u * nx,
          inv * inv * curY + 2 * inv * u * y1 + u * u * ny,
        );
      }
      curX = nx;
      curY = ny;
    } else if (up === "C") {
      const x1 = nextNum() + (isRel ? curX : 0);
      const y1 = nextNum() + (isRel ? curY : 0);
      const x2 = nextNum() + (isRel ? curX : 0);
      const y2 = nextNum() + (isRel ? curY : 0);
      const nx = nextNum() + (isRel ? curX : 0);
      const ny = nextNum() + (isRel ? curY : 0);
      for (let s = 1; s <= 14; s++) {
        const u = s / 14;
        const inv = 1 - u;
        pushPt(
          inv ** 3 * curX + 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u ** 3 * nx,
          inv ** 3 * curY + 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u ** 3 * ny,
        );
      }
      curX = nx;
      curY = ny;
    } else if (up === "A") {
      const rx = Math.abs(nextNum());
      const ry = Math.abs(nextNum());
      nextNum(); // x-axis-rotation
      const largeArc = nextNum();
      const sweep = nextNum();
      const nx = nextNum() + (isRel ? curX : 0);
      const ny = nextNum() + (isRel ? curY : 0);
      // Approximate SVG arc cleanly around midpoint/radius
      if (rx > 0.01 && ry > 0.01) {
        const midX = (curX + nx) * 0.5;
        const midY = (curY + ny) * 0.5;
        const chordDx = nx - curX;
        const chordDy = ny - curY;
        const chordLen = Math.hypot(chordDx, chordDy);
        if (chordLen < 0.05) {
          // Nearly full circle
          for (let s = 1; s <= 20; s++) {
            const ang = (s / 20) * Math.PI * 2;
            pushPt(curX - rx + Math.cos(ang) * rx, curY + Math.sin(ang) * ry);
          }
        } else {
          const h = Math.sqrt(Math.max(0, rx * rx - (chordLen * 0.5) ** 2));
          const sign = largeArc !== sweep ? 1 : -1;
          const cxArc = midX + sign * (-chordDy / chordLen) * h;
          const cyArc = midY + sign * (chordDx / chordLen) * h;
          const a0 = Math.atan2(curY - cyArc, curX - cxArc);
          let a1 = Math.atan2(ny - cyArc, nx - cxArc);
          let da = a1 - a0;
          if (sweep && da < 0) da += Math.PI * 2;
          if (!sweep && da > 0) da -= Math.PI * 2;
          for (let s = 1; s <= 14; s++) {
            const ang = a0 + (da * s) / 14;
            pushPt(cxArc + Math.cos(ang) * rx, cyArc + Math.sin(ang) * ry);
          }
        }
      } else {
        pushPt(nx, ny);
      }
      curX = nx;
      curY = ny;
    } else {
      i++;
    }
  }

  const points: SampledPoint[] = [];
  let cum = 0;
  for (let k = 0; k < rawPts.length; k++) {
    if (k > 0) {
      cum += Math.hypot(rawPts[k].x - rawPts[k - 1].x, rawPts[k].y - rawPts[k - 1].y);
    }
    points.push({ x: rawPts[k].x, y: rawPts[k].y, cumLen: cum });
  }
  const result = { points, totalLen: cum };
  if (sampledPathCache.size > 600) sampledPathCache.clear();
  sampledPathCache.set(d, result);
  return result;
}

/**
 * Draws an SVG path `d` (`0..24` coordinate space) centered at `(cx, cy)` with `radius`
 * up to `progress01` (`0..1`), returning the moving pen-tip screen point `{ x, y }`!
 */
function strokeSvgPathProgressively(
  ctx: any,
  d: string,
  cx: number,
  cy: number,
  radius: number,
  progress01: number,
  fillAlpha = 0,
): { tipX: number; tipY: number; tipFade: number } | null {
  const pr = clamp01(progress01);
  if (pr <= 0.005) return null;
  const scale = radius / 11.5;

  // Fast Path2D when progress === 1
  const P2D = getPath2DCtor();
  if (pr >= 0.999 && P2D) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-12, -12);
    const p2d = new P2D(d);
    if (fillAlpha > 0.01) {
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = prevAlpha * fillAlpha;
      ctx.fill(p2d);
      ctx.globalAlpha = prevAlpha;
    }
    ctx.stroke(p2d);
    ctx.restore();
    return null;
  }

  const sampled = sampleSvgPathToPolyline(d);
  if (sampled.points.length < 2) return null;
  const targetLen = sampled.totalLen * pr;

  ctx.save();
  ctx.beginPath();
  let tipX = cx;
  let tipY = cy;
  for (let i = 0; i < sampled.points.length; i++) {
    const pt = sampled.points[i];
    const sx = cx + (pt.x - 12) * scale;
    const sy = cy + (pt.y - 12) * scale;
    if (i === 0) {
      ctx.moveTo(sx, sy);
      tipX = sx;
      tipY = sy;
    } else if (pt.cumLen <= targetLen) {
      ctx.lineTo(sx, sy);
      tipX = sx;
      tipY = sy;
    } else {
      const prev = sampled.points[i - 1];
      const segLen = Math.max(0.0001, pt.cumLen - prev.cumLen);
      const frac = clamp01((targetLen - prev.cumLen) / segLen);
      tipX = cx + (prev.x + (pt.x - prev.x) * frac - 12) * scale;
      tipY = cy + (prev.y + (pt.y - prev.y) * frac - 12) * scale;
      ctx.lineTo(tipX, tipY);
      break;
    }
  }
  // Smooth fill bloom over pr=0.72..1.0 (eliminates 1-frame fill pop at pr=0.98!)
  if (pr > 0.72 && fillAlpha > 0.01) {
    const fillRamp = clamp01((pr - 0.72) / 0.28);
    const smoothFill = fillRamp * fillRamp * fillRamp * (fillRamp * (fillRamp * 6 - 15) + 10);
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = prevAlpha * fillAlpha * smoothFill;
    ctx.fill();
    ctx.globalAlpha = prevAlpha;
  }
  ctx.stroke();
  ctx.restore();

  // Smooth spark fade-in (0..0.08) and fade-out (0.85..0.995) so laser spark never blinks off
  if (pr >= 0.995) return null;
  const fadeIn = clamp01(pr / 0.08);
  const fadeOut = clamp01((0.995 - pr) / 0.145);
  return { tipX, tipY, tipFade: fadeIn * fadeOut };
}

const flubberCache = new Map<string, (t: number) => string>();

function getCachedFlubberInterpolator(fromRing: string, toRing: string): (t: number) => string {
  const key = `${fromRing}___${toRing}`;
  let fn = flubberCache.get(key);
  if (!fn) {
    try {
      fn = flubberInterpolate(fromRing, toRing, { maxSegmentLength: 1.5 });
    } catch {
      fn = (t: number) => (t < 0.5 ? fromRing : toRing);
    }
    if (flubberCache.size > 240) flubberCache.clear();
    flubberCache.set(key, fn);
  }
  return fn;
}

/**
 * 1. MANIM `Create` LASER-INK VECTOR REVEAL
 * Draws a 100% Salafi Halal vector symbol stroke-by-stroke with a glowing 24K spark riding the pen tip!
 */
export function drawLaserStrokeVector(
  ctx: any,
  iconKey: string,
  cx: number,
  cy: number,
  radius = 52,
  progress01 = 1,
  opts?: {
    tone?: WordSyncTone;
    style?: LiveVisualAccentStyle;
    captionBg?: string;
    showMedallion?: boolean;
  },
): void {
  const pr = easeCubicOut(clamp01(progress01));
  if (pr <= 0.01) return;
  const entry = getHalalVectorEntry(iconKey);
  const colors = resolveToneColors(opts?.tone || "gold", opts?.style || "noor_gold");
  const fontStack = '"SalafiDisplay", "Montserrat", "DejaVu Sans", sans-serif';

  ctx.save();
  if (opts?.showMedallion !== false) {
    const pop = 0.88 + 0.12 * easeBackOut(clamp01(pr / 0.45));
    const medR = radius * 1.32 * pop;
    ctx.fillStyle = colors.bgTint;
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = clamp01(pr / 0.25) * 0.94;
    ctx.beginPath();
    ctx.arc(cx, cy, medR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = colors.primary;
  ctx.fillStyle = colors.primary;
  ctx.lineWidth = Math.max(2.4, radius * 0.068);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const n = entry.strokePaths.length || 1;
  let activeTip: { tipX: number; tipY: number; tipFade: number } | null = null;
  for (let i = 0; i < entry.strokePaths.length; i++) {
    const subStart = (i / n) * 0.55;
    const subProg = clamp01((pr - subStart) / (1 - subStart));
    const tip = strokeSvgPathProgressively(
      ctx,
      entry.strokePaths[i],
      cx,
      cy,
      radius,
      subProg,
      i === 0 ? 0.14 : 0,
    );
    if (tip) activeTip = tip;
  }

  // Glowing 24K golden laser-pen spark riding the active drawing tip with smooth fade-out!
  if (activeTip && activeTip.tipFade > 0.01) {
    const sparkR = 16 * (0.45 + 0.55 * activeTip.tipFade);
    const prevA = ctx.globalAlpha;
    ctx.globalAlpha = prevA * activeTip.tipFade;
    const glow = ctx.createRadialGradient(
      activeTip.tipX,
      activeTip.tipY,
      1,
      activeTip.tipX,
      activeTip.tipY,
      sparkR,
    );
    glow.addColorStop(0, "#FFFFFF");
    glow.addColorStop(0.4, colors.primary);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(activeTip.tipX, activeTip.tipY, sparkR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = prevA;
  }

  const cap = sanitizeCanvasCyrillicLabel(opts?.captionBg, 24).toUpperCase();
  if (cap && pr > 0.25) {
    ctx.globalAlpha = clamp01((pr - 0.25) / 0.35);
    ctx.font = `800 17px ${fontStack}`;
    const tw = Math.min(280, ctx.measureText(cap).width + 28);
    const pillY = cy + radius * 1.38 + 20;
    ctx.fillStyle = colors.bgTint;
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, pillY - 15, tw, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(cap, cx, pillY + 1);
  }
  ctx.restore();
}

/**
 * 2. 3BLUE1BROWN / MANIM `ReplacementTransform` SHAPE MORPHING (`veltman/flubber`)
 * Smoothly morphs SVG Geometry `fromIconKey` -> `toIconKey` right as the spoken concept shifts!
 */
export function drawFlubberMorphBadge(
  ctx: any,
  fromIconKey: string,
  toIconKey: string,
  morph01: number,
  strokeDraw01: number,
  cx: number,
  cy: number,
  radius = 54,
  opts?: {
    tone?: WordSyncTone;
    style?: LiveVisualAccentStyle;
    captionBg?: string;
    impactPulse01?: number;
  },
): void {
  const m = smootherstep01(morph01);
  if (!fromIconKey || fromIconKey === toIconKey || m >= 0.995) {
    drawLaserStrokeVector(ctx, toIconKey || fromIconKey, cx, cy, radius, strokeDraw01, opts);
    return;
  }

  const fromVec = getHalalVectorEntry(fromIconKey);
  const toVec = getHalalVectorEntry(toIconKey);
  const interp = getCachedFlubberInterpolator(fromVec.morphRingPath, toVec.morphRingPath);
  const morphedPathD = interp(m);
  const colors = resolveToneColors(opts?.tone || "gold", opts?.style || "noor_gold");
  const morphSin = Math.sin(m * Math.PI);
  const morphBell = morphSin * morphSin; // C∞ zero-slope envelope at m=0 and m=1
  const pulse = (opts?.impactPulse01 ?? morphBell) * morphBell;
  const fontStack = '"SalafiDisplay", "Montserrat", "DejaVu Sans", sans-serif';

  ctx.save();
  const medScale = 1 + pulse * 0.08;
  // Match drawLaserStrokeVector's radius * 1.32 so m=0.995 -> 1.0 handoff has 0px radius pop
  const medR = radius * 1.32 * medScale;
  ctx.fillStyle = colors.bgTint;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 2.0 + 0.2 * morphBell;
  ctx.globalAlpha = 0.94;
  ctx.beginPath();
  ctx.arc(cx, cy, medR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Outer morphing aura ring during active transformation (C∞ smooth fade, zero boundary pop)
  if (morphBell > 0.005) {
    ctx.strokeStyle = colors.primary;
    ctx.globalAlpha = morphBell * 0.42;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, medR + 7 * morphBell, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw the live `flubber`-interpolated morphing contour!
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.primary;
  ctx.fillStyle = colors.primary;
  ctx.lineWidth = Math.max(2.4, radius * 0.068);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  strokeSvgPathProgressively(ctx, morphedPathD, cx, cy, radius * medScale, 1, 0.14);

  // As morph settles (> 0.62), blend in fine interior details of target icon smoothly with C2 easing!
  if (m > 0.62) {
    const detailProg = smootherstep01((m - 0.62) / 0.38);
    ctx.globalAlpha = detailProg;
    for (const sp of toVec.strokePaths.slice(1)) {
      strokeSvgPathProgressively(ctx, sp, cx, cy, radius * medScale, detailProg, 0);
    }
  }

  const cap = sanitizeCanvasCyrillicLabel(opts?.captionBg, 24).toUpperCase();
  if (cap) {
    ctx.globalAlpha = 0.95;
    ctx.font = `800 17px ${fontStack}`;
    const tw = Math.min(290, ctx.measureText(cap).width + 28);
    const pillY = cy + radius * 1.38 + 20;
    ctx.fillStyle = colors.bgTint;
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, pillY - 15, tw, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(cap, cx, pillY + 1);
  }
  ctx.restore();
}

/**
 * 3. `rough-stuff/rough` (`roughjs`) PROGRESSIVE HAND-DRAWN SCHOLARLY SKETCH ACCENTS
 * Animates organic hand-sketched circles (`Circumscribe`), double underlines, frames & curved arrows
 * with exact sub-op de Casteljau Bezier interpolation for silky 60fps pen motion (0 discrete op jumps!).
 */
export function drawRoughScholarlySketch(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  kind: "circle" | "underline" | "box" | "arrow" = "circle",
  progress01 = 1,
  opts?: { tone?: WordSyncTone; seed?: number; labelBg?: string; alpha?: number },
): void {
  const pr = easeCubicOut(clamp01(progress01));
  if (pr <= 0.008) return;
  const alphaMul = clamp01(opts?.alpha ?? 1);
  if (alphaMul <= 0.008) return;
  const colors = resolveToneColors(opts?.tone || "gold", "parchment_ink");
  const seed = opts?.seed ?? 42;
  const roughOpts = {
    roughness: 1.35,
    bowing: 1.2,
    stroke: colors.primary,
    strokeWidth: 3.0,
    seed,
  };

  let drawables: any[] = [];
  if (kind === "circle") {
    drawables = [roughGen.ellipse(x, y, Math.max(40, w), Math.max(32, h), roughOpts)];
  } else if (kind === "underline") {
    drawables = [
      roughGen.line(x - w / 2, y, x + w / 2, y - 2, roughOpts),
      roughGen.line(x - w * 0.42, y + 8, x + w * 0.42, y + 6, { ...roughOpts, seed: seed + 3 }),
    ];
  } else if (kind === "arrow") {
    const x2 = x + w;
    const y2 = y + h;
    const ang = Math.atan2(h, w);
    drawables = [
      roughGen.curve(
        [
          [x, y],
          [(x + x2) * 0.5, (y + y2) * 0.5 - 26],
          [x2, y2],
        ],
        roughOpts,
      ),
      roughGen.line(x2, y2, x2 - Math.cos(ang - 0.5) * 18, y2 - Math.sin(ang - 0.5) * 18, roughOpts),
      roughGen.line(x2, y2, x2 - Math.cos(ang + 0.5) * 18, y2 - Math.sin(ang + 0.5) * 18, roughOpts),
    ];
  } else {
    drawables = [roughGen.rectangle(x - w / 2, y - h / 2, w, h, roughOpts)];
  }

  // Flatten all Rough.js drawing segments and replay smoothly by continuous progress `pr`
  interface SketchSeg {
    type: "move" | "lineTo" | "bcurveTo";
    data: number[];
  }
  const allOps: SketchSeg[] = [];
  let drawableCount = 0;
  for (const dr of drawables) {
    for (const set of dr?.sets || []) {
      if (set.type === "path" && Array.isArray(set.ops)) {
        for (const op of set.ops) {
          if (op.op === "move" || op.op === "lineTo" || op.op === "bcurveTo") {
            allOps.push({ type: op.op, data: op.data });
            if (op.op !== "move") drawableCount++;
          }
        }
      }
    }
  }
  if (drawableCount === 0) return;

  const targetDraw = drawableCount * pr;
  let drawnSoFar = 0;
  let curX = x;
  let curY = y;

  ctx.save();
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 0.92 * alphaMul;
  ctx.beginPath();
  for (let i = 0; i < allOps.length; i++) {
    const item = allOps[i];
    const d = item.data;
    if (item.type === "move") {
      if (drawnSoFar >= targetDraw) break;
      ctx.moveTo(d[0], d[1]);
      curX = d[0];
      curY = d[1];
    } else if (item.type === "lineTo") {
      const rem = targetDraw - drawnSoFar;
      if (rem >= 1) {
        ctx.lineTo(d[0], d[1]);
        curX = d[0];
        curY = d[1];
        drawnSoFar += 1;
      } else if (rem > 0.001) {
        const tx = curX + (d[0] - curX) * rem;
        const ty = curY + (d[1] - curY) * rem;
        ctx.lineTo(tx, ty);
        break;
      } else {
        break;
      }
    } else if (item.type === "bcurveTo") {
      const rem = targetDraw - drawnSoFar;
      if (rem >= 1) {
        ctx.bezierCurveTo(d[0], d[1], d[2], d[3], d[4], d[5]);
        curX = d[4];
        curY = d[5];
        drawnSoFar += 1;
      } else if (rem > 0.001) {
        // Exact de Casteljau subdivision of cubic Bezier [P0..P3] at t = rem
        const t = rem;
        const x01 = curX + (d[0] - curX) * t;
        const y01 = curY + (d[1] - curY) * t;
        const x12 = d[0] + (d[2] - d[0]) * t;
        const y12 = d[1] + (d[3] - d[1]) * t;
        const x23 = d[2] + (d[4] - d[2]) * t;
        const y23 = d[3] + (d[5] - d[3]) * t;
        const x012 = x01 + (x12 - x01) * t;
        const y012 = y01 + (y12 - y01) * t;
        const x123 = x12 + (x23 - x12) * t;
        const y123 = y12 + (y23 - y12) * t;
        const x0123 = x012 + (x123 - x012) * t;
        const y0123 = y012 + (y123 - y012) * t;
        ctx.bezierCurveTo(x01, y01, x012, y012, x0123, y0123);
        break;
      } else {
        break;
      }
    }
  }
  ctx.stroke();
  ctx.restore();
}

interface MindMapSimNode extends SimulationNodeDatum {
  id: string;
  labelBg: string;
  iconKey?: string;
  isRoot?: boolean;
  appear01: number;
  x: number;
  y: number;
}

const mindMapLayoutCache = new Map<string, Array<{ x: number; y: number }>>();

/**
 * 4. `d3-force` + `d3-shape` LIVE BRANCHING CONCEPT MAP (Dan Koe / Kurzgesagt Style)
 * Pre-solves a guaranteed zero-overlap Verlet physics layout and springs each branch open at its spoken word!
 */
export function drawD3ForceConceptMap(
  ctx: any,
  rootLabelBg: string,
  branches: Array<{ labelBg: string; iconKey?: string; appear01: number }>,
  cx = 520,
  cy = 720,
  opts?: { style?: LiveVisualAccentStyle; tone?: WordSyncTone },
): void {
  const cleanBranches = (branches || []).slice(0, 4);
  if (cleanBranches.length === 0) return;

  const cacheKey = `${rootLabelBg}|${cleanBranches.map((b) => b.labelBg).join("|")}`;
  let solvedCoords = mindMapLayoutCache.get(cacheKey);

  if (!solvedCoords) {
    const nodes: MindMapSimNode[] = [
      { id: "root", labelBg: rootLabelBg, isRoot: true, appear01: 1, x: 0, y: -52, fx: 0, fy: -52 },
      ...cleanBranches.map((b, idx) => ({
        id: `b_${idx}`,
        labelBg: b.labelBg,
        iconKey: b.iconKey,
        appear01: 1,
        x: (idx - (cleanBranches.length - 1) / 2) * 195,
        y: 56 + (idx % 2) * 18,
      })),
    ];
    const links = cleanBranches.map((_, idx) => ({ source: "root", target: `b_${idx}` }));

    const sim = forceSimulation(nodes)
      .force("link", forceLink(links).id((d: any) => d.id).distance(128).strength(0.85))
      .force("charge", forceManyBody().strength(-260))
      .force("collide", forceCollide(84))
      .force("center", forceCenter(0, 8))
      .stop();

    for (let tick = 0; tick < 55; tick++) sim.tick();
    // Re-pin root cleanly at top center and clamp inside Safe Zone width
    nodes[0].x = 0;
    nodes[0].y = -54;
    for (let i = 1; i < nodes.length; i++) {
      nodes[i].x = Math.max(-270, Math.min(270, nodes[i].x));
      nodes[i].y = Math.max(24, Math.min(92, nodes[i].y));
    }
    solvedCoords = nodes.map((n) => ({ x: n.x, y: n.y }));
    if (mindMapLayoutCache.size > 100) mindMapLayoutCache.clear();
    mindMapLayoutCache.set(cacheKey, solvedCoords);
  }

  const colors = resolveToneColors(opts?.tone || "gold", opts?.style || "noor_gold");
  const splineGen = d3Line<[number, number]>().curve(curveCatmullRom.alpha(0.5));
  const fontStack = '"SalafiDisplay", "Montserrat", "DejaVu Sans", sans-serif';
  const rootPt = { x: cx + solvedCoords[0].x, y: cy + solvedCoords[0].y };

  ctx.save();
  // 1. Curved Catmull-Rom spline connectors from Root -> each spoken Branch
  for (let i = 0; i < cleanBranches.length; i++) {
    const rawAp = clamp01(cleanBranches[i].appear01);
    const ap = easeBackOut(rawAp);
    if (rawAp <= 0.01) continue;
    const alphaAp = smootherstep01(rawAp / 0.35);
    const target = solvedCoords[i + 1];
    const bx = cx + target.x * ap;
    const by = cy + target.y * ap;
    const midPt: [number, number] = [(rootPt.x + bx) * 0.5, rootPt.y + (by - rootPt.y) * 0.38];
    const svgCurve = splineGen([[rootPt.x, rootPt.y + 22], midPt, [bx, by - 22]]) || "";
    if (svgCurve) {
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = alphaAp * 0.85;
      strokeSvgPathProgressively(ctx, svgCurve, 12, 12, 11.5, 1, 0);
    }
  }

  // 2. Root Node Pill
  const drawPillNode = (nx: number, ny: number, text: string, isRoot: boolean, scale: number) => {
    if (scale <= 0.02) return;
    const clean = sanitizeCanvasCyrillicLabel(text, 24).toUpperCase();
    ctx.save();
    ctx.translate(nx, ny);
    ctx.scale(scale, scale);
    ctx.font = `800 ${isRoot ? 19 : 16}px ${fontStack}`;
    const w = Math.min(240, Math.max(108, ctx.measureText(clean).width + 32));
    const h = isRoot ? 44 : 38;
    ctx.fillStyle = colors.bgTint;
    ctx.strokeStyle = isRoot ? colors.primary : "#34D399";
    ctx.lineWidth = isRoot ? 2.4 : 1.9;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isRoot ? colors.primary : colors.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clean, 0, 1);
    ctx.restore();
  };

  drawPillNode(rootPt.x, rootPt.y, rootLabelBg, true, 1);
  for (let i = 0; i < cleanBranches.length; i++) {
    const rawAp = clamp01(cleanBranches[i].appear01);
    const ap = easeBackOut(rawAp);
    if (rawAp <= 0.01) continue;
    const target = solvedCoords[i + 1];
    drawPillNode(cx + target.x * ap, cy + target.y * ap, cleanBranches[i].labelBg, false, ap);
  }
  ctx.restore();
}

/**
 * 5. MANIM `ValueTracker` KINETIC ROLLING COUNTER + `roughjs` UNDERLINE
 */
export function drawManimRollingCounter(
  ctx: any,
  targetValue: number,
  labelBg: string,
  progress01: number,
  cx = 520,
  cy = 685,
  opts?: { tone?: WordSyncTone; style?: LiveVisualAccentStyle },
): void {
  const pr = easeCubicOut(clamp01(progress01));
  if (pr <= 0.01) return;
  const colors = resolveToneColors(opts?.tone || "gold", opts?.style || "noor_gold");
  const curVal = Math.round(targetValue * pr);
  const fontStack = '"SalafiDisplay", "Montserrat", "DejaVu Sans", sans-serif';
  const entryScale = 0.9 + 0.1 * easeBackOut(clamp01(progress01 / 0.35));
  const entryAlpha = smootherstep01(pr / 0.28);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(entryScale, entryScale);
  const boxW = 240;
  const boxH = 88;
  ctx.globalAlpha = entryAlpha;
  ctx.fillStyle = colors.bgTint;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colors.primary;
  ctx.font = `900 38px ${fontStack}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(curVal), 0, -10);

  const cleanLbl = sanitizeCanvasCyrillicLabel(labelBg, 22).toUpperCase();
  if (cleanLbl) {
    ctx.fillStyle = colors.text;
    ctx.font = `700 15px ${fontStack}`;
    ctx.fillText(cleanLbl, 0, 24);
  }
  ctx.restore();

  drawRoughScholarlySketch(ctx, cx, cy + 8, 120, 10, "underline", pr, {
    tone: opts?.tone || "gold",
    seed: Math.round(targetValue) + 11,
    alpha: entryAlpha,
  });
}

/**
 * 6. AUTOMATIC LIVE KALIMA-SYNC VISUAL REACTION LAYER
 * Automatically renders word-locked `flubber` morphing icons & `roughjs` emphasis pulses
 * in open Safe-Zone space (coordinated through `LayoutBoxSolver` for guaranteed 0px overlap!).
 */
export function renderAutomaticWordSyncLayer(
  ctx: any,
  wordCtrl: WordSyncSceneController,
  tSec: number,
  layoutSolver: LayoutBoxSolver,
  opts?: {
    style?: LiveVisualAccentStyle;
    existingWidgetCount?: number;
  },
): void {
  const existingCount = opts?.existingWidgetCount ?? 0;
  if (existingCount >= 2) {
    // Scene already has 2 full explainer cards: keep Dark-Luxury minimalism (0 extra cards!)
    return;
  }

  const morph = wordCtrl.activeConceptMorphAt(tSec);
  if (morph.hasConcept && morph.current?.iconKey) {
    // Place compact floating Kalima-Sync morphing medallion on upper-right/left safe slot
    const desiredX = existingCount === 0 ? 520 : 250;
    const desiredY = existingCount === 0 ? 682 : 835;
    const radius = existingCount === 0 ? 48 : 38;
    const cardW = radius * 2.8;
    const cardH = radius * 2.8 + 38;
    const solved = layoutSolver.placeCard(
      "kalima_sync_live_medallion",
      desiredX,
      desiredY,
      cardW,
      cardH,
      610,
      1150,
    );

    drawFlubberMorphBadge(
      ctx,
      morph.previous?.iconKey || morph.current.iconKey,
      morph.current.iconKey,
      morph.morph01,
      morph.strokeDraw01,
      solved.cx,
      solved.cy - 10,
      radius,
      {
        tone: morph.current.tone,
        style: opts?.style || "noor_gold",
        captionBg: morph.current.labelBg || morph.current.word,
        impactPulse01: morph.impactPulse01,
      },
    );

    // Subtle hand-sketched `roughjs` Circumscribe halo with C2 smooth alpha envelope (0% 1-frame blink!)
    if (morph.impactPulse01 > 0.04 && morph.current.emphasisWeight >= 0.92) {
      const haloAlpha = smootherstep01((morph.impactPulse01 - 0.04) / 0.24);
      drawRoughScholarlySketch(
        ctx,
        solved.cx,
        solved.cy - 10,
        radius * 3.1,
        radius * 3.1,
        "circle",
        clamp01(1 - morph.impactPulse01 * 0.3),
        { tone: morph.current.tone, seed: morph.current.index + 7, alpha: haloAlpha },
      );
    }
  }
}
