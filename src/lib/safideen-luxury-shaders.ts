import * as culori from "culori";
import Matter from "matter-js";
import { createNoise2D } from "simplex-noise";
import { svgPathProperties } from "svg-path-properties";

/**
 * SAFIDEEN (@safideenn) 2.5D BRUSHED-GOLD SHADERS & SABR STORIES (@sabr.stories4) ARCHITECTURAL STAGES
 *
 * All visuals rendered 100% deterministically at 60fps in native 1080x1920 Full HD ($0.00 cost):
 *   - Obsidian-to-champagne volumetric atmospheres & feathered overhead spotlight cones
 *   - Simplex-noise soft misty clouds along the floor
 *   - Brushed metallic 2.5D gold shaders for fracturing speech bubbles, breaking chain rings,
 *     7 glowing numbered orbs streaming dotted gold particles onto grave / Mushaf, crimson warning beams
 *   - Detailed Sabr Stories stages: moonlit prayer room (107.9K), grand lit arch + chandeliers (14K),
 *     warm emerald-doorway mosque interior, wet safar car night road, melting candle & sapling (0 women!),
 *     estrangement chasm cliffs, sleeping bed room & distraction phone vs open Mushaf.
 */

const W = 1080;
const H = 1920;

export type HeroPropId =
  | "none"
  | "cracking_gold_speech_bubble"
  | "breaking_gold_chain_ring"
  | "numbered_orbs_grave_light"
  | "numbered_orbs_mushaf_light"
  | "warning_steps_crimson_beam"
  | "spiral_sin_to_gold_ribbon"
  | "grand_arch_chandeliers"
  | "warm_masjid_interior"
  | "moonlit_prayer_room"
  | "melting_candle_sapling"
  | "safar_white_car_rain"
  | "chasm_cliffs"
  | "bedroom_to_rug"
  | "phone_to_quran";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LUX_NOISE_2D = createNoise2D(mulberry32(0xa49c210e));

function oklchMixHex(hexA: string, hexB: string, t: number): string {
  try {
    const fn = culori.interpolate([hexA, hexB], "oklch");
    return culori.formatHex(fn(clamp01(t))) || hexA;
  } catch {
    return hexA;
  }
}

export function createBrushedGoldGradient(
  ctx: any,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0.0, "#FFF7D2");
  g.addColorStop(0.22, "#F5CB63");
  g.addColorStop(0.52, "#B88224");
  g.addColorStop(0.76, "#FCE49B");
  g.addColorStop(1.0, "#7E5312");
  return g;
}

/**
 * Draws the signature `@safideenn` deep navy-velvet + champagne-gold atmospheric backdrop,
 * radial center aura, twinkling micro-stars, top starburst light source, and feathered volumetric cone!
 */
export function drawSafiVelvetAtmosphereAndSpotlight(
  ctx: any,
  opts: {
    tSec: number;
    voiceEnergy: number;
    mode?: "champagne_gold" | "warning_crimson" | "obsidian_sabr";
    lightX?: number;
    lightY?: number;
    groundY?: number;
    showSpotlightCone?: boolean;
    spotlightOpacity?: number;
    showBulbStarburst?: boolean;
  },
): void {
  const mode = opts.mode || "champagne_gold";
  const lx = opts.lightX ?? W * 0.5;
  const ly = opts.lightY ?? 455;
  const gy = opts.groundY ?? 1165;
  const pulse = 1 + opts.voiceEnergy * 0.06 + Math.sin(opts.tSec * 1.8) * 0.025;

  // 1. Deep velvet gradient corners -> warm golden-slate center
  const bg = ctx.createRadialGradient(lx, 860, 40, lx, 860, 1080);
  if (mode === "warning_crimson") {
    bg.addColorStop(0, "#3A151B");
    bg.addColorStop(0.45, "#190C14");
    bg.addColorStop(1, "#06060B");
  } else if (mode === "obsidian_sabr") {
    bg.addColorStop(0, "#1E212B");
    bg.addColorStop(0.5, "#0E1118");
    bg.addColorStop(1, "#05060A");
  } else {
    bg.addColorStop(0, oklchMixHex("#4B402D", "#695638", 0.45));
    bg.addColorStop(0.42, "#191E2B");
    bg.addColorStop(1, "#070A13");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle twinkling dust / celestial motes
  ctx.save();
  for (let i = 0; i < 48; i++) {
    const mx = ((i * 197 + 43) % 1020) + 30;
    const my = ((i * 139 + 67) % 1280) + 180;
    const tw = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(opts.tSec * (1.4 + (i % 4) * 0.4) + i));
    ctx.fillStyle = mode === "warning_crimson" ? `rgba(253, 186, 116, ${tw.toFixed(3)})` : `rgba(255, 245, 206, ${tw.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, i % 7 === 0 ? 2.2 : 1.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Feathered overhead volumetric spotlight cone (5-layer Gaussian feathering -> ZERO hard triangle borders!)
  const spotAlpha = opts.showSpotlightCone === false ? 0 : clamp01(opts.spotlightOpacity ?? 1);
  if (spotAlpha > 0.004) {
    ctx.save();
    ctx.globalAlpha *= spotAlpha;
    ctx.globalCompositeOperation = "screen";
    const spreadBot = (mode === "warning_crimson" ? 310 : 395) * (0.985 + 0.015 * pulse);
    const coneBotY = gy + 145;
    const isCrimson = mode === "warning_crimson";

    // 12-layer continuous Gaussian-weighted volumetric cone (eliminates ALL stepped polygon bands!)
    const coneSteps = 12;
    for (let li = 0; li < coneSteps; li++) {
      const f = li / (coneSteps - 1); // 0 = widest outer scatter, 1 = tight bright core
      const spreadMul = 1.44 - f * 1.06; // 1.44 -> 0.38
      const topHalfW = 24 - f * 20.5; // 24 -> 3.5
      const botY = coneBotY + (1 - f) * 34 - f * 18;
      const halfBot = spreadBot * spreadMul;
      const peakAlpha = 0.022 + f * 0.036;
      const midAlpha = 0.011 + f * 0.015;

      const g = ctx.createLinearGradient(lx, ly, lx, botY);
      if (isCrimson) {
        const hi = f > 0.6 ? "254, 175, 150" : "220, 68, 56";
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.14, `rgba(${hi}, ${(peakAlpha * 0.72).toFixed(4)})`);
        g.addColorStop(0.28, `rgba(${hi}, ${peakAlpha.toFixed(4)})`);
        g.addColorStop(0.62, `rgba(217, 119, 6, ${midAlpha.toFixed(4)})`);
        g.addColorStop(0.88, `rgba(217, 119, 6, ${(midAlpha * 0.25).toFixed(4)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        const hi = f > 0.6 ? "255, 251, 228" : "255, 241, 194";
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.14, `rgba(${hi}, ${(peakAlpha * 0.74).toFixed(4)})`);
        g.addColorStop(0.28, `rgba(${hi}, ${peakAlpha.toFixed(4)})`);
        g.addColorStop(0.62, `rgba(232, 186, 82, ${midAlpha.toFixed(4)})`);
        g.addColorStop(0.88, `rgba(232, 186, 82, ${(midAlpha * 0.22).toFixed(4)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(lx - topHalfW, ly);
      ctx.lineTo(lx + topHalfW, ly);
      ctx.lineTo(lx + halfBot, botY);
      ctx.lineTo(lx - halfBot, botY);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle organic breathing god-ray shimmer streaks inside the cone (C∞ smooth sine oscillation)
    for (let r = 0; r < 3; r++) {
      const rayOffset = (r - 1) * 0.24 + Math.sin(opts.tSec * (0.42 + r * 0.11) + r * 2.1) * 0.05;
      const rayHalfBot = spreadBot * 0.16;
      const rayCenterBot = lx + spreadBot * rayOffset;
      const rayAlpha = 0.042 + 0.018 * (0.5 + 0.5 * Math.sin(opts.tSec * 0.85 + r * 1.9));
      const rg = ctx.createLinearGradient(lx, ly, rayCenterBot, gy + 85);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.22, isCrimson ? `rgba(254, 190, 165, ${rayAlpha.toFixed(4)})` : `rgba(255, 250, 224, ${rayAlpha.toFixed(4)})`);
      rg.addColorStop(0.72, isCrimson ? `rgba(239, 110, 82, ${(rayAlpha * 0.35).toFixed(4)})` : `rgba(244, 206, 118, ${(rayAlpha * 0.35).toFixed(4)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(lx - 2, ly);
      ctx.lineTo(lx + 2, ly);
      ctx.lineTo(rayCenterBot + rayHalfBot, gy + 85);
      ctx.lineTo(rayCenterBot - rayHalfBot, gy + 85);
      ctx.closePath();
      ctx.fill();
    }

    // Multi-stop elliptical light pool cast onto floor at `gy`
    ctx.save();
    ctx.translate(lx, gy + 14);
    ctx.scale(1, 0.24);
    const poolR = spreadBot * 0.82;
    const pool = ctx.createRadialGradient(0, 0, 6, 0, 0, poolR);
    pool.addColorStop(
      0,
      isCrimson ? "rgba(254, 165, 145, 0.32)" : "rgba(255, 246, 206, 0.30)",
    );
    pool.addColorStop(
      0.42,
      isCrimson ? "rgba(239, 98, 88, 0.14)" : "rgba(245, 208, 116, 0.14)",
    );
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(0, 0, poolR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 18 softly haloed dust motes floating inside spotlight beam
    for (let dm = 0; dm < 18; dm++) {
      const f = (dm + 0.5) / 18;
      const my = ly + 52 + f * (gy - ly - 32);
      const halfSpan = 14 + f * (spreadBot * 0.68);
      const drift = Math.sin(opts.tSec * (0.85 + (dm % 3) * 0.32) + dm * 2.1);
      const mx = lx + drift * halfSpan * 0.75;
      const ma = 0.18 + 0.44 * (0.5 + 0.5 * Math.sin(opts.tSec * 1.9 + dm * 1.3));
      const mr = dm % 3 === 0 ? 2.2 : 1.35;
      if (dm % 3 === 0) {
        const mg = ctx.createRadialGradient(mx, my, 0.5, mx, my, mr * 3.4);
        mg.addColorStop(0, isCrimson ? `rgba(254, 215, 170, ${(ma * 0.45).toFixed(3)})` : `rgba(255, 248, 220, ${(ma * 0.45).toFixed(3)})`);
        mg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isCrimson
        ? `rgba(254, 215, 170, ${ma.toFixed(3)})`
        : `rgba(255, 248, 220, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Soft radiating starburst light bulb at top of spotlight cone
  if (opts.showBulbStarburst) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 165 * pulse);
    if (mode === "warning_crimson") {
      glow.addColorStop(0, "rgba(255, 224, 210, 0.95)");
      glow.addColorStop(0.24, "rgba(239, 68, 68, 0.55)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      glow.addColorStop(0, "rgba(255, 252, 232, 0.98)");
      glow.addColorStop(0.24, "rgba(247, 215, 130, 0.52)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 165 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Tapered optical diffraction spikes (zero blunt stick ends!)
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2 + opts.tSec * 0.08;
      const isMajor = r % 2 === 0;
      const len = (isMajor ? 92 : 52) * pulse;
      const halfBase = isMajor ? 2.6 : 1.5;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const nx = -dy;
      const ny = dx;
      const sg = ctx.createLinearGradient(lx, ly, lx + dx * len, ly + dy * len);
      sg.addColorStop(
        0,
        mode === "warning_crimson" ? "rgba(255, 232, 220, 0.72)" : "rgba(255, 253, 236, 0.78)",
      );
      sg.addColorStop(
        0.42,
        mode === "warning_crimson" ? "rgba(254, 180, 165, 0.24)" : "rgba(255, 236, 178, 0.28)",
      );
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(lx - nx * halfBase, ly - ny * halfBase);
      ctx.lineTo(lx + dx * len, ly + dy * len);
      ctx.lineTo(lx + nx * halfBase, ly + ny * halfBase);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function smootherstepLux(v: number): number {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Draws the signature `@safideenn` soft billowing silver-white clouds of mist at the base of the scene.
 */
export function drawSafiPainterlyMistFloor(
  ctx: any,
  groundY: number,
  tSec: number,
  tint: "silver_mist" | "warm_gold_mist" = "silver_mist",
): void {
  ctx.save();
  // Feathered dark mirror base beneath mist (smooth alpha onset across groundY-56..groundY+14 -> ZERO hard horizon stripe!)
  const baseGrad = ctx.createLinearGradient(0, groundY - 56, 0, H);
  baseGrad.addColorStop(0, "rgba(18, 22, 34, 0)");
  baseGrad.addColorStop(0.08, "rgba(16, 20, 32, 0.72)");
  baseGrad.addColorStop(0.16, "#101420");
  baseGrad.addColorStop(0.52, "#080B12");
  baseGrad.addColorStop(1, "#040509");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, groundY - 56, W, H - groundY + 56);

  // Overlapping feathered radial cloud puffs along the horizon (padded off-screen drift + C∞ sin² edge fade = 0% wrap teleport!)
  const mistSpan = W + 760;
  for (let i = 0; i < 16; i++) {
    const rawU = (((i / 16 + tSec * (0.011 + (i % 3) * 0.0025)) % 1) + 1) % 1;
    const px = rawU * mistSpan - 380 + Math.sin(tSec * 0.32 + i * 1.37) * 24;
    const py = groundY - 4 + LUX_NOISE_2D(i * 0.8, tSec * 0.08) * 32;
    const rad = 165 + (i % 4) * 45;
    const edgeSin = Math.sin(rawU * Math.PI);
    const edgeFade = edgeSin * edgeSin;
    if (edgeFade < 0.005) continue;
    ctx.save();
    ctx.globalAlpha = edgeFade;
    ctx.translate(px, py);
    ctx.scale(1.65, 0.44);
    const cg = ctx.createRadialGradient(0, -10, 8, 0, 0, rad);
    if (tint === "warm_gold_mist") {
      cg.addColorStop(0, "rgba(242, 224, 184, 0.19)");
      cg.addColorStop(0.55, "rgba(180, 165, 145, 0.09)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      cg.addColorStop(0, "rgba(218, 226, 240, 0.19)");
      cg.addColorStop(0.55, "rgba(148, 163, 184, 0.08)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
    }
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * `@safideenn` Thumbnail 4: Massive 2.5D brushed-gold speech bubble that cracks down the middle!
 */
export function drawCrackingGoldSpeechBubble(
  ctx: any,
  cx: number,
  cy: number,
  p: number,
  tSec: number,
): void {
  const crackP = clamp01((p - 0.18) / 0.55);
  const splitGap = easeOutBack(crackP) * 16;
  const tiltRad = easeOutCubic(crackP) * 0.045;
  const breathScale = 1 + Math.sin(tSec * 2.2) * 0.012;
  const seamGlowAlpha = smootherstepLux((crackP - 0.02) / 0.12);
  const flashAlpha = smootherstepLux((crackP - 0.03) / 0.14);
  const shardAlphaEnv = smootherstepLux((crackP - 0.05) / 0.14);

  const drawHalf = (side: -1 | 1) => {
    ctx.save();
    ctx.translate(cx + side * splitGap, cy + side * 4 * crackP);
    ctx.rotate(side * tiltRad);
    ctx.scale(breathScale, breathScale);

    // Clip cleanly along a jagged fracture line down the middle
    ctx.beginPath();
    if (side === -1) {
      ctx.moveTo(-290, -220);
      ctx.lineTo(14, -220);
    } else {
      ctx.moveTo(290, -220);
      ctx.lineTo(14, -220);
    }
    // Jagged fracture contour
    ctx.lineTo(-14, -95);
    ctx.lineTo(16, -22);
    ctx.lineTo(-18, 52);
    ctx.lineTo(12, 132);
    ctx.lineTo(-10, 240);
    if (side === -1) {
      ctx.lineTo(-290, 240);
    } else {
      ctx.lineTo(290, 240);
    }
    ctx.closePath();
    ctx.clip();

    // Brushed gold speech bubble geometry
    const bw = 420;
    const bh = 235;
    ctx.shadowColor = "rgba(247, 215, 130, 0.45)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = createBrushedGoldGradient(ctx, -bw / 2, -bh / 2, bw / 2, bh / 2);
    ctx.strokeStyle = "#FFF9DC";
    ctx.lineWidth = 3.5;

    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 56);
    ctx.fill();
    ctx.stroke();

    // Classic bottom-left speech tail
    ctx.beginPath();
    ctx.moveTo(-98, bh / 2 - 4);
    ctx.quadraticCurveTo(-112, bh / 2 + 54, -148, bh / 2 + 74);
    ctx.quadraticCurveTo(-82, bh / 2 + 48, -42, bh / 2 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Embossed quotation marks inside bubble
    ctx.fillStyle = "#8B5E16";
    for (const qx of [-92, -48, 38, 82]) {
      ctx.beginPath();
      ctx.roundRect(qx, -42, 22, 68, 6);
      ctx.fill();
    }

    // Crisp glowing fracture edge highlight clipped strictly INSIDE the rounded speech bubble (0% protruding lines!)
    if (seamGlowAlpha > 0.004) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 56);
      ctx.clip();
      ctx.globalAlpha *= seamGlowAlpha;
      ctx.strokeStyle = "#FFFDF2";
      ctx.lineWidth = 3.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(14, -125);
      ctx.lineTo(-14, -95);
      ctx.lineTo(16, -22);
      ctx.lineTo(-18, 52);
      ctx.lineTo(12, 132);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  // Bright crack flash glow (C2 smooth onset)
  if (flashAlpha > 0.004) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const flashR = Math.max(12, 180 * crackP);
    const flash = ctx.createRadialGradient(cx, cy, 8, cx, cy, flashR);
    flash.addColorStop(0, `rgba(255, 250, 220, ${(0.76 * flashAlpha).toFixed(3)})`);
    flash.addColorStop(0.45, `rgba(248, 210, 118, ${(0.32 * flashAlpha).toFixed(3)})`);
    flash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(cx, cy, flashR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHalf(-1);
  drawHalf(1);

  // Flying faceted metallic gold fracture shards (preserves active camera transform via save/restore!)
  if (shardAlphaEnv > 0.004) {
    ctx.save();
    for (let s = 0; s < 12; s++) {
      const ang = (s % 2 === 0 ? -1 : 1) * (0.28 + (s % 4) * 0.26);
      const dist = crackP * (46 + (s % 3) * 44);
      const sx = cx + Math.sin(ang) * dist;
      const sy = cy - 92 + s * 18 + crackP * crackP * 88;
      const sz = 4.2 + (s % 3) * 2.1;
      const sAlpha = clamp01(1 - crackP * 0.52) * shardAlphaEnv;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(tSec * (2.6 + (s % 3) * 0.55) + s * 1.1);
      ctx.globalAlpha *= sAlpha;
      ctx.fillStyle = s % 2 === 0 ? "#FFF4C2" : "#F5C76B";
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.lineTo(sz * 0.85, 0);
      ctx.lineTo(0, sz * 0.72);
      ctx.lineTo(-sz * 0.72, 0.15 * sz);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

interface GoldChainCircleFrame {
  snappedLinks: Array<{ x: number; y: number; angle: number; alpha: number }>;
  burst: number;
}
let cachedGoldCircleChain: GoldChainCircleFrame[] | null = null;

function sampleGoldCircleChainBreak(progress01: number): GoldChainCircleFrame {
  if (!cachedGoldCircleChain) {
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 0.45 } });
    const topLinks = [0, 1, 15].map((idx) => {
      const a = -Math.PI / 2 + (idx / 16) * Math.PI * 2;
      return Matter.Bodies.rectangle(540 + Math.cos(a) * 165, 860 + Math.sin(a) * 165, 52, 24, {
        isStatic: true,
        angle: a + Math.PI / 2,
      });
    });
    Matter.Composite.add(engine.world, topLinks);

    cachedGoldCircleChain = [];
    const totalF = 300;
    const snapF = 44;
    const rng = mulberry32(0x71cc44);
    for (let f = 0; f < totalF; f++) {
      if (f === snapF) {
        topLinks.forEach((b, i) => {
          Matter.Body.setStatic(b, false);
          Matter.Body.setVelocity(b, {
            x: (i === 1 ? 6.5 : i === 2 ? -6.5 : (rng() - 0.5) * 4),
            y: -6.5 - rng() * 4.5,
          });
          Matter.Body.setAngularVelocity(b, (i % 2 === 0 ? 1 : -1) * 0.28);
        });
      }
      Matter.Engine.update(engine, 1000 / 60);
      // C2 smooth burst ignition over 6 frames at snapF -> zero 1-frame flash spike!
      const burstVal =
        f < snapF
          ? 0.15
          : f < snapF + 6
            ? lerp(0.15, 1.0, smootherstepLux((f - snapF) / 6))
            : clamp01(1 - (f - (snapF + 6)) / 52);
      cachedGoldCircleChain.push({
        snappedLinks: topLinks.map((b) => ({
          x: b.position.x,
          y: b.position.y,
          angle: b.angle,
          alpha: f < snapF ? 1 : clamp01(1 - (f - snapF) / 72),
        })),
        burst: burstVal,
      });
    }
  }
  const f = clamp01(progress01) * (cachedGoldCircleChain.length - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(cachedGoldCircleChain.length - 1, i0 + 1);
  const a = f - i0;
  if (a <= 1e-4 || i0 === i1) return cachedGoldCircleChain[i0];
  const f0 = cachedGoldCircleChain[i0];
  const f1 = cachedGoldCircleChain[i1];
  return {
    snappedLinks: f0.snappedLinks.map((lk, k) => {
      const n = f1.snappedLinks[k];
      return {
        x: lk.x + (n.x - lk.x) * a,
        y: lk.y + (n.y - lk.y) * a,
        angle: lk.angle + (n.angle - lk.angle) * a,
        alpha: lk.alpha + (n.alpha - lk.alpha) * a,
      };
    }),
    burst: f0.burst + (f1.burst - f0.burst) * a,
  };
}

/**
 * `@safideenn` Thumbnail 6: Circular ring of 2.5D brushed-gold chain links breaking open at the crown with starburst!
 */
export function drawBreakingGoldChainRing(
  ctx: any,
  cx: number,
  cy: number,
  p: number,
  tSec: number,
): void {
  const sample = sampleGoldCircleChainBreak(p);
  const ringR = 165;
  const total = 16;

  // Starburst blaze at break point (top crown)
  const bx = cx;
  const by = cy - ringR - 12;
  const burstScale = 0.65 + sample.burst * 0.95 + Math.sin(tSec * 3.1) * 0.08;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const bGlow = ctx.createRadialGradient(bx, by, 4, bx, by, 210 * burstScale);
  bGlow.addColorStop(0, "rgba(255, 254, 240, 0.98)");
  bGlow.addColorStop(0.25, "rgba(250, 214, 120, 0.56)");
  bGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bGlow;
  ctx.beginPath();
  ctx.arc(bx, by, 210 * burstScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 250, 224, 0.62)";
  ctx.lineWidth = 2.2;
  for (let r = 0; r < 18; r++) {
    const a = (r / 18) * Math.PI * 2 + tSec * 0.12;
    const len = (r % 2 === 0 ? 115 : 68) * burstScale;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();

  const drawGoldLink = (lx: number, ly: number, ang: number, alpha = 1) => {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.shadowColor = "rgba(245, 199, 107, 0.35)";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = createBrushedGoldGradient(ctx, -30, -14, 30, 14);
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.roundRect(-27, -11, 54, 22, 11);
    ctx.stroke();
    ctx.strokeStyle = "#FFFBE6";
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.restore();
  };

  // Stationary unbroken bottom/side links (indices 2..14)
  for (let i = 2; i <= 14; i++) {
    const a = -Math.PI / 2 + (i / total) * Math.PI * 2;
    drawGoldLink(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, a + Math.PI / 2, 1);
  }

  // `matter-js` snapping crown links (0, 1, 15) offset relative to `(cx, cy)`
  for (const sl of sample.snappedLinks) {
    drawGoldLink(cx + (sl.x - 540), cy + (sl.y - 860), sl.angle, sl.alpha);
  }
}

/**
 * `@safideenn` Thumbnails 2 & 5: Arc of 3..7 glowing numbered golden star-orbs streaming dotted rays downward
 * onto a brushed-gold grave mound (`grave`) or illuminated Mushaf (`mushaf`) or believer (`believer`)!
 */
export function drawNumberedOrbsArc(
  ctx: any,
  cx: number,
  centerY: number,
  orbCount: number,
  p: number,
  tSec: number,
  targetMode: "grave" | "mushaf" | "believer",
): void {
  const count = Math.max(3, Math.min(7, orbCount));
  const targetY = targetMode === "believer" ? centerY - 125 : centerY + 45;
  const arcRadiusX = count >= 6 ? 315 : count >= 5 ? 275 : 225;
  const arcBaseY = centerY - 275;
  const arcArchLift = 115;

  // Draw optional golden target object on mist floor (`grave` mound & headstone OR open illuminated Mushaf)
  if (targetMode === "grave") {
    ctx.save();
    ctx.shadowColor = "rgba(247, 215, 130, 0.45)";
    ctx.shadowBlur = 22;
    ctx.fillStyle = createBrushedGoldGradient(ctx, cx - 120, targetY - 60, cx + 120, targetY + 20);
    // Headstone stele
    ctx.beginPath();
    ctx.roundRect(cx - 115, targetY - 78, 34, 90, [16, 16, 4, 4]);
    ctx.fill();
    // Rounded grave mound
    ctx.beginPath();
    ctx.ellipse(cx + 15, targetY + 4, 128, 34, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (targetMode === "mushaf") {
    ctx.save();
    ctx.translate(cx, targetY - 12);
    ctx.shadowColor = "rgba(255, 240, 185, 0.6)";
    ctx.shadowBlur = 26;
    ctx.fillStyle = createBrushedGoldGradient(ctx, -125, -45, 125, 25);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-65, -20, -135, -14);
    ctx.lineTo(-118, -74);
    ctx.quadraticCurveTo(-58, -78, 0, -48);
    ctx.quadraticCurveTo(58, -78, 118, -74);
    ctx.lineTo(135, -14);
    ctx.quadraticCurveTo(65, -20, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Symmetrical arc of N numbered golden orbs + animated dotted stream beams!
  for (let i = 0; i < count; i++) {
    const frac = count === 1 ? 0.5 : i / (count - 1);
    const angleFrac = (frac - 0.5) * 2; // -1 .. +1
    const ox = cx + angleFrac * arcRadiusX;
    const oy = arcBaseY + Math.pow(angleFrac, 2) * arcArchLift + Math.sin(tSec * 1.75 + i * 0.95) * 4.2;
    const appear = easeOutBack(clamp01((p - i * 0.06) / 0.28));
    if (appear <= 0.04) continue;

    // Animated flowing dotted particle stream connecting orb -> target (C∞ sine envelope = 0% endpoint pop!)
    ctx.save();
    for (let d = 0; d < 10; d++) {
      const flow = (((d / 10) + tSec * 0.45) % 1 + 1) % 1;
      const sx = ox + (cx - ox) * flow;
      const sy = oy + (targetY - 12 - oy) * flow;
      const da = Math.sin(flow * Math.PI) * 0.78 * appear;
      if (da <= 0.01) continue;
      ctx.fillStyle = `rgba(255, 243, 196, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0 + Math.sin(flow * Math.PI) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer orb bloom + dark center badge with bright gold number
    const og = ctx.createRadialGradient(ox, oy, 10, ox, oy, 46 * appear);
    og.addColorStop(0, "rgba(255, 245, 200, 0.92)");
    og.addColorStop(0.45, "rgba(245, 199, 107, 0.45)");
    og.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(ox, oy, 46 * appear, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#161B2A";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(ox, oy, 22 * appear, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFF7D6";
    ctx.font = `900 ${Math.round(20 * appear)}px "SalafiDisplay", "DejaVu Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1), ox, oy + 1);
    ctx.restore();
  }
}

/**
 * `@safideenn` Thumbnail 2 (`42.6K` hit): Living helical ribbon wrapping around the believer,
 * starting as dark charcoal smoke wisps near ground and turning into sparkling golden dust motes upward!
 */
export function drawSpiralSinToGoldRibbon(
  ctx: any,
  cx: number,
  bottomY: number,
  topY: number,
  p: number,
  tSec: number,
): void {
  const height = Math.max(120, bottomY - topY);
  const loops = 3.2;
  const steps = 110;
  const exactMax = steps * easeOutCubic(Math.min(1, p * 1.25));
  const fullSteps = Math.floor(exactMax);
  const fracTip = exactMax - fullSteps;

  // Draw swirling ribbon + dark-to-gold particles with continuous 3D depth shading and fractional tip interpolation
  ctx.save();
  ctx.lineCap = "round";
  const segCount = fullSteps + (fracTip > 0.01 && fullSteps < steps ? 1 : 0);
  for (let i = 0; i < segCount; i++) {
    const isTip = i === fullSteps;
    const u = i / steps; // 0 (bottom dark) -> 1 (top pure gold)
    const nextU = (i + (isTip ? fracTip : 1)) / steps;
    const midU = (u + nextU) * 0.5;
    const ang = u * Math.PI * 2 * loops - tSec * 1.6;
    const nextAng = nextU * Math.PI * 2 * loops - tSec * 1.6;
    const midAng = (ang + nextAng) * 0.5;
    const rad = 118 - u * 48;
    const x1 = cx + Math.cos(ang) * rad;
    const y1 = bottomY - u * height;
    const x2 = cx + Math.cos(nextAng) * (118 - nextU * 48);
    const y2 = bottomY - nextU * height;

    // Smooth C∞ volumetric depth factor (0 = back of helix, 1 = front) -> 0% abrupt front/back seam!
    const depth01 = 0.5 + 0.5 * Math.sin(midAng);
    const col = oklchMixHex("#1B1F2A", "#FCE08B", clamp01((midU - 0.18) / 0.62));
    const tipFade = isTip ? fracTip : 1;
    ctx.strokeStyle = col;
    ctx.globalAlpha = (0.32 + 0.56 * depth01) * (0.35 + 0.65 * Math.sin(midU * Math.PI)) * tipFade;
    ctx.lineWidth = 4.8 + depth01 * (3.6 + (1 - midU) * 6.8);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Floating smoke dots below transitioning smoothly to sparkling gold dust above!
    if (i % 4 === 0 && !isTip) {
      const goldMix = clamp01((u - 0.28) / 0.28);
      ctx.fillStyle = oklchMixHex("#141824", "#FEF08A", goldMix);
      ctx.globalAlpha = (0.62 + 0.24 * goldMix) * (0.55 + 0.45 * depth01);
      const pr = 5.4 - 2.5 * goldMix;
      ctx.beginPath();
      ctx.arc(x1 + Math.sin(tSec * 2.5 + i) * 10, y1 - 8, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * `@safideenn` Thumbnail 3: Numbered golden vertical step pillars inside a crimson warning spotlight beam!
 */
export function drawWarningStepsInBeam(
  ctx: any,
  cx: number,
  cy: number,
  stepCount: number,
  p: number,
  tSec: number,
): void {
  const n = Math.max(3, Math.min(5, stepCount));
  const offsets = [
    [-75, -150],
    [85, -90],
    [-25, 25],
    [-125, 85],
    [95, 95],
  ];
  for (let i = 0; i < n; i++) {
    const [dx, dy] = offsets[i];
    const px = cx + dx;
    const py = cy + dy + Math.sin(tSec * 2 + i) * 5;
    const lit = clamp01((p - i * 0.14) / 0.24);
    const h = 88 + (i % 2) * 28;

    ctx.save();
    ctx.globalAlpha = 0.28 + 0.72 * lit;
    ctx.shadowColor = lit > 0.5 ? "rgba(251, 191, 36, 0.55)" : "rgba(0,0,0,0)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = createBrushedGoldGradient(ctx, px - 22, py - h / 2, px + 22, py + h / 2);
    ctx.beginPath();
    ctx.roundRect(px - 22, py - h / 2, 44, h, 20);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Number circle badge
    ctx.fillStyle = "#11131B";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px - 26, py - h / 2 + 12, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFF7D6";
    ctx.font = '900 16px "SalafiDisplay", "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1), px - 26, py - h / 2 + 13);
    ctx.restore();
  }
}

/**
 * `@sabr.stories4` Thumbnail 3 (`107.9K`): Dark midnight room, raised right night window with white moon,
 * diagonal moonlight beam onto fringed crimson prayer rug, and gentle rising glowing particle!
 */
export function drawSabrMoonlitPrayerRoom(
  ctx: any,
  groundY: number,
  tSec: number,
): void {
  const moonBreath = 1 + Math.sin(tSec * 0.9) * 0.035;

  // Deep midnight indigo interior + corner ambient occlusion
  const wall = ctx.createLinearGradient(0, 0, 0, groundY);
  wall.addColorStop(0, "#050914");
  wall.addColorStop(0.65, "#0B1528");
  wall.addColorStop(1, "#070D1B");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, groundY);

  // Subtle recessed architectural plaster wall panels & baseboard trim (adds lived-in interior depth)
  ctx.save();
  ctx.strokeStyle = "rgba(148, 179, 224, 0.065)";
  ctx.lineWidth = 2;
  ctx.strokeRect(74, 430, 290, groundY - 505);
  ctx.strokeRect(410, 430, 290, groundY - 505);
  // Subtle dado rail & baseboard molding
  ctx.fillStyle = "rgba(22, 34, 58, 0.42)";
  ctx.fillRect(0, groundY - 48, W, 48);
  ctx.fillStyle = "rgba(148, 184, 232, 0.10)";
  ctx.fillRect(0, groundY - 48, W, 2);
  ctx.restore();

  const cornerAo = ctx.createRadialGradient(540, groundY * 0.58, 180, 540, groundY * 0.58, 920);
  cornerAo.addColorStop(0, "rgba(0,0,0,0)");
  cornerAo.addColorStop(1, "rgba(2,4,10,0.52)");
  ctx.fillStyle = cornerAo;
  ctx.fillRect(0, 0, W, groundY);

  // Floor with subtle perspective timber/stone sheen
  const floor = ctx.createLinearGradient(0, groundY, 0, H);
  floor.addColorStop(0, "#0F182D");
  floor.addColorStop(0.45, "#090F1E");
  floor.addColorStop(1, "#04060D");
  ctx.fillStyle = floor;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Wall-floor AO seam
  const seamAo = ctx.createLinearGradient(0, groundY - 36, 0, groundY + 16);
  seamAo.addColorStop(0, "rgba(0,0,0,0)");
  seamAo.addColorStop(0.68, "rgba(2,4,10,0.52)");
  seamAo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = seamAo;
  ctx.fillRect(0, groundY - 36, W, 52);

  // Tall right window frame with Islamic pointed-arch top & mullions (`x = 765..1055`)
  const winX = 765;
  const winY = 415;
  const winW = 290;
  const winH = 420;
  const archSpringY = winY + 110;

  // Soft moonlight atmospheric wall spill halo around the window arch
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const winBounce = ctx.createRadialGradient(
    winX + winW * 0.48,
    winY + winH * 0.42,
    40,
    winX + winW * 0.48,
    winY + winH * 0.42,
    370 * moonBreath,
  );
  winBounce.addColorStop(0, "rgba(186, 224, 255, 0.16)");
  winBounce.addColorStop(0.48, "rgba(120, 172, 238, 0.07)");
  winBounce.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = winBounce;
  ctx.fillRect(winX - 240, winY - 220, winW + 420, winH + 460);
  ctx.restore();

  const sky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  sky.addColorStop(0, "#071538");
  sky.addColorStop(0.55, "#11295E");
  sky.addColorStop(1, "#204388");

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX, archSpringY);
  ctx.quadraticCurveTo(winX, winY + 24, winX + winW * 0.5, winY);
  ctx.quadraticCurveTo(winX + winW, winY + 24, winX + winW, archSpringY);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();

  // Softly twinkling stars inside night window
  for (let s = 0; s < 18; s++) {
    const sx = winX + 20 + ((s * 67 + 13) % (winW - 40));
    const sy = winY + 22 + ((s * 53 + 11) % (winH - 95));
    const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * (1.6 + (s % 4) * 0.45) + s * 2.1));
    ctx.fillStyle = `rgba(241, 248, 255, ${tw.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s % 5 === 0 ? 2.1 : 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous full moon with multi-stop corona & subtle lunar maria shading
  const mx = winX + 165;
  const my = winY + 125;
  const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 138 * moonBreath);
  mg.addColorStop(0, "rgba(248, 252, 255, 0.96)");
  mg.addColorStop(0.28, "rgba(196, 232, 255, 0.42)");
  mg.addColorStop(0.62, "rgba(147, 197, 253, 0.14)");
  mg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 138 * moonBreath, 0, Math.PI * 2);
  ctx.fill();

  const moonDisc = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 33);
  moonDisc.addColorStop(0, "#FFFFFF");
  moonDisc.addColorStop(0.76, "#EEF6FF");
  moonDisc.addColorStop(1, "#D4E6FA");
  ctx.fillStyle = moonDisc;
  ctx.beginPath();
  ctx.arc(mx, my, 32, 0, Math.PI * 2);
  ctx.fill();
  // Delicate subtle lunar maria craters
  ctx.fillStyle = "rgba(148, 175, 210, 0.16)";
  ctx.beginPath();
  ctx.arc(mx - 9, my - 5, 8.5, 0, Math.PI * 2);
  ctx.arc(mx + 8, my + 7, 10.5, 0, Math.PI * 2);
  ctx.arc(mx + 6, my - 11, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Recessed outer arch casing + Islamic window mullions + moonlit sill highlight
  ctx.save();
  ctx.strokeStyle = "#162033";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX, archSpringY);
  ctx.quadraticCurveTo(winX, winY + 24, winX + winW * 0.5, winY);
  ctx.quadraticCurveTo(winX + winW, winY + 24, winX + winW, archSpringY);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.stroke();

  // Subtle moonlight catchlight along inner left reveal edge
  ctx.strokeStyle = "rgba(191, 219, 254, 0.34)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(winX + 5, winY + winH - 2);
  ctx.lineTo(winX + 5, archSpringY);
  ctx.quadraticCurveTo(winX + 5, winY + 28, winX + winW * 0.5, winY + 4);
  ctx.stroke();

  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.5, winY + 6);
  ctx.lineTo(winX + winW * 0.5, winY + winH);
  ctx.moveTo(winX, winY + winH * 0.55);
  ctx.lineTo(winX + winW, winY + winH * 0.55);
  ctx.stroke();

  // Beveled moonlit sill
  const sillG = ctx.createLinearGradient(winX - 12, winY + winH - 4, winX - 12, winY + winH + 10);
  sillG.addColorStop(0, "rgba(219, 234, 254, 0.52)");
  sillG.addColorStop(0.45, "#26354E");
  sillG.addColorStop(1, "#0D1526");
  ctx.fillStyle = sillG;
  ctx.beginPath();
  ctx.roundRect(winX - 12, winY + winH - 3, winW + 24, 12, 3);
  ctx.fill();
  ctx.restore();

  // 9-layer Gaussian-feathered volumetric diagonal moonlight beam (ZERO hard polygon borders!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const moonBeamSteps = 9;
  for (let li = 0; li < moonBeamSteps; li++) {
    const f = li / (moonBeamSteps - 1); // 0 = widest faint scatter, 1 = focused bright core
    const padTop = (1 - f) * 52;
    const padBot = (1 - f) * 145;
    const peakA = (0.016 + f * 0.032) * moonBreath;
    const midA = (0.008 + f * 0.016) * moonBreath;

    const beam = ctx.createLinearGradient(winX + 20, winY + 75, 455, groundY + 45);
    beam.addColorStop(0, `rgba(214, 235, 255, ${(peakA * 0.85).toFixed(4)})`);
    beam.addColorStop(0.24, `rgba(191, 222, 255, ${peakA.toFixed(4)})`);
    beam.addColorStop(0.66, `rgba(147, 197, 253, ${midA.toFixed(4)})`);
    beam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(winX + 4, winY + 52 - padTop * 0.55);
    ctx.lineTo(winX + 4, winY + winH + padTop * 0.35);
    ctx.lineTo(685 + padBot * 0.72, groundY + 42 + (1 - f) * 28);
    ctx.lineTo(315 - padBot, groundY + 42 + (1 - f) * 28);
    ctx.closePath();
    ctx.fill();
  }

  // Soft drifting silver moon-dust motes illuminated inside the diagonal shaft
  for (let dm = 0; dm < 16; dm++) {
    const u = ((((dm / 16) + tSec * (0.032 + (dm % 3) * 0.009)) % 1) + 1) % 1;
    const edge = Math.sin(u * Math.PI);
    const env = edge * edge;
    if (env < 0.01) continue;
    const beamCx = lerp(winX - 24, 515, u);
    const beamCy = lerp(winY + 175, groundY - 8, u);
    const halfSpread = lerp(55, 160, u);
    const sway = Math.sin(tSec * (0.85 + (dm % 4) * 0.25) + dm * 1.9);
    const dx = beamCx + sway * halfSpread * 0.65;
    const dy = beamCy + Math.cos(tSec * 0.65 + dm * 2.3) * 16;
    const ma = (0.18 + 0.42 * (0.5 + 0.5 * Math.sin(tSec * 2.1 + dm))) * env;
    const mr = dm % 4 === 0 ? 2.1 : 1.3;
    ctx.fillStyle = `rgba(224, 242, 254, ${ma.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Elliptical moonlight pool on floor beneath beam (multi-stop soft falloff)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(525, groundY + 18);
  ctx.scale(1, 0.24);
  const mPool = ctx.createRadialGradient(0, 0, 14, 0, 0, 295 * moonBreath);
  mPool.addColorStop(0, "rgba(214, 236, 255, 0.28)");
  mPool.addColorStop(0.45, "rgba(147, 197, 253, 0.12)");
  mPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mPool;
  ctx.beginPath();
  ctx.arc(0, 0, 295 * moonBreath, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Grounded contact shadow + artisanal crimson-gold prayer rug (sejjadah) with inner mihrab & fringe tassels
  ctx.save();
  const rugSh = ctx.createRadialGradient(542, groundY + 14, 18, 542, groundY + 14, 182);
  rugSh.addColorStop(0, "rgba(2,4,10,0.70)");
  rugSh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rugSh;
  ctx.beginPath();
  ctx.ellipse(542, groundY + 14, 174, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Perspective fringe tassels along left & right edges of rug
  ctx.strokeStyle = "rgba(232, 206, 152, 0.62)";
  ctx.lineWidth = 1.4;
  for (let fr = 0; fr < 7; fr++) {
    const fu = fr / 6;
    const ly = lerp(groundY - 5, groundY + 19, fu);
    const lx0 = lerp(424, 396, fu);
    const rx0 = lerp(660, 688, fu);
    ctx.beginPath();
    ctx.moveTo(lx0, ly);
    ctx.lineTo(lx0 - 9, ly);
    ctx.moveTo(rx0, ly);
    ctx.lineTo(rx0 + 9, ly);
    ctx.stroke();
  }

  // Velvet crimson rug fill with directional moonlight sheen
  const rugFill = ctx.createLinearGradient(400, groundY - 6, 685, groundY + 20);
  rugFill.addColorStop(0, "#3D1016");
  rugFill.addColorStop(0.52, "#651A22");
  rugFill.addColorStop(0.82, "#7C242C");
  rugFill.addColorStop(1, "#4E141B");
  ctx.fillStyle = rugFill;
  ctx.strokeStyle = "#C9963B";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(398, groundY + 20);
  ctx.lineTo(686, groundY + 20);
  ctx.lineTo(658, groundY - 6);
  ctx.lineTo(426, groundY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner golden geometric border + woven perspective mihrab arch motif
  ctx.strokeStyle = "rgba(245, 208, 126, 0.68)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(414, groundY + 15);
  ctx.lineTo(670, groundY + 15);
  ctx.lineTo(648, groundY - 1);
  ctx.lineTo(436, groundY - 1);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 212, 138, 0.45)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(458, groundY + 12);
  ctx.lineTo(626, groundY + 12);
  ctx.lineTo(604, groundY + 2);
  ctx.lineTo(542, groundY + 0.5);
  ctx.lineTo(480, groundY + 2);
  ctx.closePath();
  ctx.stroke();

  // 5 C∞ sin²-faded luminous barakah motes rising gently from the prayer rug into the moonlight
  ctx.globalCompositeOperation = "screen";
  for (let bp = 0; bp < 5; bp++) {
    const phase = ((((bp / 5) + tSec * (0.14 + (bp % 2) * 0.04)) % 1) + 1) % 1;
    const sEnv = Math.sin(phase * Math.PI);
    const bAlpha = sEnv * sEnv;
    if (bAlpha < 0.01) continue;
    const bx = 495 + bp * 26 + Math.sin(tSec * 1.4 + bp * 2.1) * 14;
    const by = groundY - 10 - phase * 118;
    const bRad = bp === 2 ? 22 : 14;
    const pGlow = ctx.createRadialGradient(bx, by, 1, bx, by, bRad);
    pGlow.addColorStop(0, `rgba(255, 253, 240, ${(0.92 * bAlpha).toFixed(3)})`);
    pGlow.addColorStop(0.45, `rgba(186, 230, 253, ${(0.42 * bAlpha).toFixed(3)})`);
    pGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(bx, by, bRad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * `@sabr.stories4` Thumbnail 4: Warm sandstone mosque wall + tall emerald arched doorway + red striped saf carpet!
 */
export function drawSabrWarmMasjidInterior(ctx: any, cx: number, groundY: number, tSec = 0): void {
  // Sandstone walls with warm overhead candlelit radial falloff & soft plaster depth
  const wall = ctx.createLinearGradient(0, 0, 0, groundY);
  wall.addColorStop(0, "#5E4C3A");
  wall.addColorStop(0.38, "#947D61");
  wall.addColorStop(0.78, "#9E8668");
  wall.addColorStop(1, "#786249");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, groundY + 6);

  // Soft warm ambient dome-light wash behind central archway
  const wallWash = ctx.createRadialGradient(cx, groundY - 340, 40, cx, groundY - 340, 560);
  wallWash.addColorStop(0, "rgba(255, 228, 168, 0.22)");
  wallWash.addColorStop(0.55, "rgba(232, 188, 112, 0.08)");
  wallWash.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = wallWash;
  ctx.fillRect(0, 0, W, groundY + 6);

  // Receding flanking mosque niches with recessed architectural bevel & subtle inner depth
  for (const dir of [-1, 1]) {
    const sx = cx + dir * 355;
    ctx.save();
    const nicheG = ctx.createLinearGradient(sx, groundY - 450, sx, groundY);
    nicheG.addColorStop(0, "rgba(54, 41, 29, 0.50)");
    nicheG.addColorStop(0.55, "rgba(74, 57, 41, 0.32)");
    nicheG.addColorStop(1, "rgba(60, 46, 33, 0.42)");
    ctx.fillStyle = nicheG;
    ctx.strokeStyle = "rgba(234, 179, 8, 0.24)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx - 92, groundY);
    ctx.lineTo(sx - 92, groundY - 290);
    ctx.quadraticCurveTo(sx - 92, groundY - 415, sx, groundY - 450);
    ctx.quadraticCurveTo(sx + 92, groundY - 415, sx + 92, groundY - 290);
    ctx.lineTo(sx + 92, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed step molding
    ctx.strokeStyle = "rgba(255, 232, 174, 0.12)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 80, groundY);
    ctx.lineTo(sx - 80, groundY - 284);
    ctx.quadraticCurveTo(sx - 80, groundY - 398, sx, groundY - 432);
    ctx.quadraticCurveTo(sx + 80, groundY - 398, sx + 80, groundY - 284);
    ctx.lineTo(sx + 80, groundY);
    ctx.stroke();
    ctx.restore();
  }

  // Lower Dado Wainscot band with carved trim & repeating geometric 8-point stars (10 stars across hall)
  const dadoTop = groundY - 118;
  const dadoG = ctx.createLinearGradient(0, dadoTop, 0, groundY);
  dadoG.addColorStop(0, "#755E45");
  dadoG.addColorStop(0.2, "#69533C");
  dadoG.addColorStop(1, "#55422E");
  ctx.fillStyle = dadoG;
  ctx.fillRect(0, dadoTop, W, 118);

  // Carved double cornice trim along dado top
  ctx.fillStyle = "rgba(255, 228, 165, 0.16)";
  ctx.fillRect(0, dadoTop, W, 4);
  ctx.strokeStyle = "rgba(234, 179, 8, 0.34)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dadoTop);
  ctx.lineTo(W, dadoTop);
  ctx.stroke();
  ctx.strokeStyle = "rgba(42, 30, 18, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dadoTop + 9);
  ctx.lineTo(W, dadoTop + 9);
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 199, 107, 0.28)";
  ctx.lineWidth = 1.6;
  for (let s = 0; s < 10; s++) {
    const stX = 56 + s * 106;
    if (Math.abs(stX - cx) < 215) continue; // Keep clear behind arched doorway
    const stY = dadoTop + 60;
    ctx.strokeRect(stX - 18, stY - 18, 36, 36);
    ctx.save();
    ctx.translate(stX, stY);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.restore();
    ctx.fillStyle = "rgba(245, 199, 107, 0.22)";
    ctx.beginPath();
    ctx.arc(stX, stY, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tall emerald-green double-arched mosque doorway centered behind the brothers
  const doorW = 410;
  const doorH = 620;
  const archTopY = groundY - doorH;
  ctx.save();
  // Soft drop shadow cast by carved stone archway surround
  ctx.fillStyle = "rgba(28, 20, 12, 0.36)";
  ctx.beginPath();
  ctx.roundRect(cx - doorW / 2 - 28, archTopY - 24, doorW + 56, doorH + 30, [(doorW + 56) / 2, (doorW + 56) / 2, 0, 0]);
  ctx.fill();

  const frameG = ctx.createLinearGradient(cx - doorW / 2 - 22, archTopY, cx + doorW / 2 + 22, groundY);
  frameG.addColorStop(0, "#6E553D");
  frameG.addColorStop(0.5, "#5A4430");
  frameG.addColorStop(1, "#463424");
  ctx.fillStyle = frameG;
  ctx.beginPath();
  ctx.roundRect(cx - doorW / 2 - 22, archTopY - 20, doorW + 44, doorH + 26, [(doorW + 44) / 2, (doorW + 44) / 2, 0, 0]);
  ctx.fill();

  const dGrad = ctx.createRadialGradient(cx, archTopY + doorH * 0.44, 30, cx, archTopY + doorH * 0.44, doorH * 0.68);
  dGrad.addColorStop(0, "#398862");
  dGrad.addColorStop(0.55, "#276447");
  dGrad.addColorStop(1, "#163B2A");
  ctx.fillStyle = dGrad;
  ctx.beginPath();
  ctx.moveTo(cx - doorW / 2, groundY);
  ctx.lineTo(cx - doorW / 2, groundY - doorH * 0.56);
  ctx.quadraticCurveTo(cx - doorW / 2, archTopY + 35, cx, archTopY);
  ctx.quadraticCurveTo(cx + doorW / 2, archTopY + 35, cx + doorW / 2, groundY - doorH * 0.56);
  ctx.lineTo(cx + doorW / 2, groundY);
  ctx.closePath();
  ctx.fill();

  // Subtle inner masonry shadow around recessed arch rim for 3D depth
  ctx.save();
  ctx.clip();
  const rimShadow = ctx.createRadialGradient(cx, groundY - doorH * 0.42, doorW * 0.34, cx, groundY - doorH * 0.42, doorW * 0.64);
  rimShadow.addColorStop(0, "rgba(0,0,0,0)");
  rimShadow.addColorStop(1, "rgba(8, 22, 16, 0.48)");
  ctx.fillStyle = rimShadow;
  ctx.fillRect(cx - doorW / 2 - 4, archTopY - 4, doorW + 8, doorH + 8);

  // Subtle carved wooden/brass door center seam & faint arched filigree inside doorway
  ctx.strokeStyle = "rgba(250, 214, 118, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, archTopY + 32);
  ctx.lineTo(cx, groundY);
  ctx.stroke();
  ctx.restore();

  // Inner double arch trim line
  ctx.strokeStyle = "rgba(250, 204, 21, 0.58)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - doorW / 2 + 16, groundY);
  ctx.lineTo(cx - doorW / 2 + 16, groundY - doorH * 0.55);
  ctx.quadraticCurveTo(cx - doorW / 2 + 16, archTopY + 52, cx, archTopY + 20);
  ctx.quadraticCurveTo(cx + doorW / 2 - 16, archTopY + 52, cx + doorW / 2 - 16, groundY - doorH * 0.55);
  ctx.lineTo(cx + doorW / 2 - 16, groundY);
  ctx.stroke();

  // 13 Golden studs spaced equidistantly along the pointed arch curve via `svg-path-properties`
  const studPath = `M ${cx - doorW / 2} ${groundY - doorH * 0.56} Q ${cx - doorW / 2} ${archTopY + 35} ${cx} ${archTopY} Q ${cx + doorW / 2} ${archTopY + 35} ${cx + doorW / 2} ${groundY - doorH * 0.56}`;
  const studProps = new svgPathProperties(studPath);
  const studLen = studProps.getTotalLength();
  for (let i = 0; i < 13; i++) {
    const pt = studProps.getPointAtLength((i / 12) * studLen);
    const sr = i === 6 ? 7.5 : 5.2;
    const sg = ctx.createRadialGradient(pt.x - sr * 0.25, pt.y - sr * 0.25, 0.5, pt.x, pt.y, sr);
    sg.addColorStop(0, "#FFF7CC");
    sg.addColorStop(0.55, "#FACC15");
    sg.addColorStop(1, "#9A6708");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2 Ornate Hanging Brass & Glowing Amber-Glass Mosque Fanous Lanterns flanking doorway
  for (const dir of [-1, 1]) {
    const anchorX = cx + dir * 280;
    const chainLen = archTopY + 62;
    const swayAngle = Math.sin(tSec * 1.15 + (dir > 0 ? 1.4 : 0)) * 0.018;
    const lx = anchorX + Math.sin(swayAngle) * chainLen;
    const ly = Math.cos(swayAngle) * chainLen + 36;
    const flicker = 0.94 + 0.06 * Math.sin(tSec * 4.2 + dir * 1.7) + 0.03 * Math.sin(tSec * 7.1 + dir);

    ctx.save();
    // Braided hanging brass chain
    ctx.strokeStyle = "#4A3620";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(anchorX, 0);
    ctx.quadraticCurveTo(anchorX + (lx - anchorX) * 0.45, (ly - 34) * 0.5, lx, ly - 34);
    ctx.stroke();

    // Multi-layered warm volumetric lantern halo on the sandstone wall
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const outerHalo = ctx.createRadialGradient(lx, ly + 4, 8, lx, ly + 4, 155 * flicker);
    outerHalo.addColorStop(0, `rgba(255, 240, 185, ${(0.52 * flicker).toFixed(3)})`);
    outerHalo.addColorStop(0.32, `rgba(246, 190, 74, ${(0.24 * flicker).toFixed(3)})`);
    outerHalo.addColorStop(0.7, `rgba(218, 138, 34, ${(0.07 * flicker).toFixed(3)})`);
    outerHalo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = outerHalo;
    ctx.beginPath();
    ctx.arc(lx, ly + 4, 155 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sculpted Fanous Lantern body (rotated slightly with pendulum sway)
    ctx.translate(lx, ly - 34);
    ctx.rotate(-swayAngle * 1.35);

    const brassG = ctx.createLinearGradient(-22, 0, 22, 0);
    brassG.addColorStop(0, "#4E3417");
    brassG.addColorStop(0.35, "#D9A441");
    brassG.addColorStop(0.55, "#FDE69E");
    brassG.addColorStop(0.8, "#9E6E22");
    brassG.addColorStop(1, "#3A2510");

    // Top suspension ring & pierced dome cupola
    ctx.strokeStyle = "#E5B952";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = brassG;
    ctx.beginPath();
    ctx.moveTo(-16, 18);
    ctx.quadraticCurveTo(-13, 6, 0, 3);
    ctx.quadraticCurveTo(13, 6, 16, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2E1E0F";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Upper cornice rim
    ctx.fillStyle = brassG;
    ctx.fillRect(-19, 17, 38, 5);

    // Faceted glowing amber glass chamber (tapered hexagonal lantern core)
    const glassG = ctx.createRadialGradient(0, 38, 2, 0, 38, 26);
    glassG.addColorStop(0, "#FFFDF0");
    glassG.addColorStop(0.38, "#FDE078");
    glassG.addColorStop(0.78, "#E39724");
    glassG.addColorStop(1, "#9A5410");
    ctx.fillStyle = glassG;
    ctx.beginPath();
    ctx.moveTo(-17, 22);
    ctx.lineTo(17, 22);
    ctx.lineTo(13, 55);
    ctx.lineTo(-13, 55);
    ctx.closePath();
    ctx.fill();

    // Delicate inner flame teardrop silhouette
    ctx.fillStyle = "rgba(255, 255, 245, 0.92)";
    ctx.beginPath();
    ctx.moveTo(0, 29);
    ctx.quadraticCurveTo(5.5, 38, 0, 46);
    ctx.quadraticCurveTo(-5.5, 38, 0, 29);
    ctx.closePath();
    ctx.fill();

    // Brass corner mullions & filigree arch ribs over glass
    ctx.strokeStyle = "#422B13";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-17, 22);
    ctx.lineTo(-13, 55);
    ctx.moveTo(17, 22);
    ctx.lineTo(13, 55);
    ctx.moveTo(-6, 22);
    ctx.lineTo(-4.5, 55);
    ctx.moveTo(6, 22);
    ctx.lineTo(4.5, 55);
    ctx.stroke();

    // Lower brass collar & tapered finial drop
    ctx.fillStyle = brassG;
    ctx.fillRect(-15, 54, 30, 5);
    ctx.beginPath();
    ctx.moveTo(-12, 59);
    ctx.quadraticCurveTo(-7, 68, 0, 75);
    ctx.quadraticCurveTo(7, 68, 12, 59);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2E1E0F";
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.restore();
  }

  // Rich crimson mosque carpet with perspective golden `саф` lines!
  const rug = ctx.createLinearGradient(0, groundY, 0, H);
  rug.addColorStop(0, "#9E2B22");
  rug.addColorStop(0.5, "#7F1F18");
  rug.addColorStop(1, "#3A0D0A");
  ctx.fillStyle = rug;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Wall-to-carpet Ambient Occlusion seam + doorway carpet light pool
  const wallAo = ctx.createLinearGradient(0, groundY - 22, 0, groundY + 18);
  wallAo.addColorStop(0, "rgba(0,0,0,0)");
  wallAo.addColorStop(0.55, "rgba(20, 10, 6, 0.42)");
  wallAo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wallAo;
  ctx.fillRect(0, groundY - 22, W, 40);

  ctx.save();
  ctx.translate(cx, groundY + 52);
  ctx.scale(1, 0.34);
  const doorPool = ctx.createRadialGradient(0, 0, 14, 0, 0, 240);
  doorPool.addColorStop(0, "rgba(255, 224, 150, 0.24)");
  doorPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = doorPool;
  ctx.beginPath();
  ctx.arc(0, 0, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(234, 179, 8, 0.72)";
  ctx.lineWidth = 5;
  for (let row = 0; row < 4; row++) {
    const sy = groundY + 18 + Math.pow(row / 3.4, 1.55) * 390;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(W, sy);
    ctx.stroke();
  }
}

/**
 * `@sabr.stories4` Thumbnail 2 (`14K`): Grand dark interior with luminous golden central archway (`28` bulbs),
 * hanging glowing chandeliers, and quiet congregation silhouettes framing the far left & right.
 */
export function drawSabrGrandIlluminatedArchway(
  ctx: any,
  cx: number,
  groundY: number,
  tSec: number,
): void {
  const hall = ctx.createLinearGradient(0, 0, 0, groundY);
  hall.addColorStop(0, "#0D090A");
  hall.addColorStop(0.5, "#231714");
  hall.addColorStop(1, "#18100E");
  ctx.fillStyle = hall;
  ctx.fillRect(0, 0, W, groundY);

  // Polished dark marble hall floor below groundY
  const hallFloor = ctx.createLinearGradient(0, groundY, 0, H);
  hallFloor.addColorStop(0, "#1C1412");
  hallFloor.addColorStop(0.45, "#110C0B");
  hallFloor.addColorStop(1, "#070505");
  ctx.fillStyle = hallFloor;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Subtle architectural stone wainscoting & wall-floor AO
  ctx.fillStyle = "rgba(10, 6, 5, 0.55)";
  ctx.fillRect(0, groundY - 20, W, 24);

  // Side recessed Islamic arches with depth gradients & carved inner spandrel molding
  for (const sx of [165, W - 165]) {
    const recG = ctx.createLinearGradient(sx, groundY - 445, sx, groundY);
    recG.addColorStop(0, "#0E0909");
    recG.addColorStop(0.7, "#191110");
    recG.addColorStop(1, "#120C0B");
    ctx.fillStyle = recG;
    ctx.strokeStyle = "rgba(245, 199, 107, 0.28)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx - 120, groundY);
    ctx.lineTo(sx - 120, groundY - 260);
    ctx.quadraticCurveTo(sx - 120, groundY - 400, sx, groundY - 445);
    ctx.quadraticCurveTo(sx + 120, groundY - 400, sx + 120, groundY - 260);
    ctx.lineTo(sx + 120, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed arch trim line
    ctx.strokeStyle = "rgba(245, 199, 107, 0.12)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 102, groundY);
    ctx.lineTo(sx - 102, groundY - 252);
    ctx.quadraticCurveTo(sx - 102, groundY - 380, sx, groundY - 422);
    ctx.quadraticCurveTo(sx + 102, groundY - 380, sx + 102, groundY - 252);
    ctx.lineTo(sx + 102, groundY);
    ctx.stroke();
  }

  // Grand radiant central archway (`w=430, h=555`) with recessed inner sanctuary depth
  const aw = 430;
  const ah = 555;
  const archTop = groundY - ah;
  const archD = `M ${cx - aw / 2} ${groundY} L ${cx - aw / 2} ${groundY - ah * 0.54} Q ${cx - aw / 2} ${archTop + 50} ${cx} ${archTop} Q ${cx + aw / 2} ${archTop + 50} ${cx + aw / 2} ${groundY - ah * 0.54} L ${cx + aw / 2} ${groundY}`;
  const archBreath = 1 + Math.sin(tSec * 1.15) * 0.03;

  // Outer stone surround frame around grand archway
  ctx.save();
  ctx.strokeStyle = "#46311F";
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(cx - aw / 2 - 6, groundY);
  ctx.lineTo(cx - aw / 2 - 6, groundY - ah * 0.54);
  ctx.quadraticCurveTo(cx - aw / 2 - 6, archTop + 46, cx, archTop - 6);
  ctx.quadraticCurveTo(cx + aw / 2 + 6, archTop + 46, cx + aw / 2 + 6, groundY - ah * 0.54);
  ctx.lineTo(cx + aw / 2 + 6, groundY);
  ctx.stroke();

  // Clip interior of grand archway for luminous gradient + receding sanctuary vault ribs
  ctx.beginPath();
  ctx.moveTo(cx - aw / 2, groundY);
  ctx.lineTo(cx - aw / 2, groundY - ah * 0.54);
  ctx.quadraticCurveTo(cx - aw / 2, archTop + 50, cx, archTop);
  ctx.quadraticCurveTo(cx + aw / 2, archTop + 50, cx + aw / 2, groundY - ah * 0.54);
  ctx.lineTo(cx + aw / 2, groundY);
  ctx.closePath();
  const archGlow = ctx.createRadialGradient(
    cx,
    groundY - ah * 0.42,
    18,
    cx,
    groundY - ah * 0.42,
    355 * archBreath,
  );
  archGlow.addColorStop(0, "#FFFDF2");
  archGlow.addColorStop(0.38, "#F5DFAA");
  archGlow.addColorStop(0.76, "#B99150");
  archGlow.addColorStop(1, "#5C4124");
  ctx.fillStyle = archGlow;
  ctx.fill();
  ctx.clip();

  // Subtle receding sanctuary depth arches inside the bright portal
  for (let d = 1; d <= 3; d++) {
    const sc = 1 - d * 0.16;
    const rw = aw * sc;
    const rh = ah * sc;
    const rTop = groundY - rh;
    ctx.strokeStyle = `rgba(110, 74, 30, ${(0.22 - d * 0.05).toFixed(3)})`;
    ctx.lineWidth = 5 - d;
    ctx.beginPath();
    ctx.moveTo(cx - rw / 2, groundY);
    ctx.lineTo(cx - rw / 2, groundY - rh * 0.54);
    ctx.quadraticCurveTo(cx - rw / 2, rTop + 44 * sc, cx, rTop);
    ctx.quadraticCurveTo(cx + rw / 2, rTop + 44 * sc, cx + rw / 2, groundY - rh * 0.54);
    ctx.lineTo(cx + rw / 2, groundY);
    ctx.stroke();
  }
  ctx.restore();

  // 8-layer feathered volumetric golden light spill radiating outward from the grand archway
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const archSpillSteps = 8;
  for (let si = 0; si < archSpillSteps; si++) {
    const f = si / (archSpillSteps - 1);
    const padX = (1 - f) * 185;
    const spillBot = groundY + 340 - f * 120;
    const topA = (0.018 + f * 0.026) * archBreath;
    const sg = ctx.createLinearGradient(cx, groundY - 40, cx, spillBot);
    sg.addColorStop(0, `rgba(255, 244, 206, ${topA.toFixed(4)})`);
    sg.addColorStop(0.55, `rgba(242, 198, 108, ${(topA * 0.42).toFixed(4)})`);
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(cx - aw * 0.48 - padX * 0.25, groundY);
    ctx.lineTo(cx + aw * 0.48 + padX * 0.25, groundY);
    ctx.lineTo(cx + aw * 0.62 + padX, spillBot);
    ctx.lineTo(cx - aw * 0.62 - padX, spillBot);
    ctx.closePath();
    ctx.fill();
  }
  // Soft atmospheric halo blooming out over upper hall wall around arch crown (full radial bounds -> 0% clip line!)
  const crownCy = groundY - ah * 0.45;
  const crownR = 470 * archBreath;
  const crownHalo = ctx.createRadialGradient(cx, crownCy, 110, cx, crownCy, crownR);
  crownHalo.addColorStop(0, "rgba(255, 236, 178, 0.20)");
  crownHalo.addColorStop(0.55, "rgba(224, 170, 74, 0.08)");
  crownHalo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = crownHalo;
  ctx.beginPath();
  ctx.arc(cx, crownCy, crownR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 27 staggered breathing golden border bulbs via `svg-path-properties`
  const props = new svgPathProperties(archD);
  const len = props.getTotalLength();
  ctx.save();
  for (let b = 0; b <= 26; b++) {
    const pt = props.getPointAtLength((b / 26) * len);
    const pulse = 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(tSec * 2.2 + b * 0.45));
    const bHalo = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 18 * pulse);
    bHalo.addColorStop(0, `rgba(255, 250, 224, ${(0.88 * pulse).toFixed(3)})`);
    bHalo.addColorStop(0.45, `rgba(251, 191, 36, ${(0.32 * pulse).toFixed(3)})`);
    bHalo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bHalo;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 18 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFDF2";
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4 Ornate multi-tiered brass mosque chandeliers with smooth dual-harmonic pendulum sway
  const chands = [
    { x: 165, y: 425, sc: 0.88, phase: 0.2 },
    { x: 355, y: 382, sc: 1.0, phase: 1.4 },
    { x: 725, y: 382, sc: 1.0, phase: 2.7 },
    { x: 915, y: 425, sc: 0.88, phase: 3.9 },
  ];
  for (const ch of chands) {
    const swayAngle =
      Math.sin(tSec * 1.15 + ch.phase) * 0.022 + Math.sin(tSec * 2.3 + ch.phase * 1.4) * 0.004;
    const dropLen = ch.y - 210;
    const flick = 0.90 + 0.10 * Math.sin(tSec * 3.8 + ch.phase * 2.1);

    ctx.save();
    ctx.translate(ch.x, 210);
    ctx.rotate(swayAngle);

    // Braided brass suspension chain
    ctx.strokeStyle = "#8C6932";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, dropLen - 26 * ch.sc);
    ctx.stroke();

    ctx.translate(0, dropLen);
    ctx.scale(ch.sc, ch.sc);

    // Warm outer screen bloom behind chandelier
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const cg = ctx.createRadialGradient(0, 4, 6, 0, 4, 118 * flick);
    cg.addColorStop(0, `rgba(255, 250, 224, ${(0.82 * flick).toFixed(3)})`);
    cg.addColorStop(0.32, `rgba(245, 199, 107, ${(0.34 * flick).toFixed(3)})`);
    cg.addColorStop(0.68, `rgba(217, 150, 46, ${(0.10 * flick).toFixed(3)})`);
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 4, 118 * flick, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ornate crown finial + suspension struts to brass ring
    ctx.strokeStyle = "#B88838";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(-34, 4);
    ctx.moveTo(0, -26);
    ctx.lineTo(34, 4);
    ctx.moveTo(0, -26);
    ctx.lineTo(0, 22);
    ctx.stroke();

    // Sculpted brass finial orb & lower tassel drop
    ctx.fillStyle = "#D4A34A";
    ctx.beginPath();
    ctx.arc(0, -26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.quadraticCurveTo(0, 30, 6, 16);
    ctx.closePath();
    ctx.fill();

    // Concentric brass chandelier ring tier
    ctx.strokeStyle = "#C9963B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 9, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 5 luminous glass candle cups seated along brass ring
    for (const cupX of [-30, -15, 0, 15, 30]) {
      const cupY = cupX === 0 ? 11 : Math.abs(cupX) === 15 ? 9 : 4;
      ctx.fillStyle = "#FFF8DB";
      ctx.beginPath();
      ctx.roundRect(cupX - 3.2, cupY - 12, 6.4, 11, 2.5);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cupX, cupY - 14, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Flanking graceful draped-shoulder faceless congregation silhouettes (0 faces, 100% Salafi Halal)
  // with subtle warm golden rim highlights facing the luminous central archway!
  for (let i = 0; i < 4; i++) {
    for (const dir of [-1, 1]) {
      const fx = dir === -1 ? 82 + i * 54 : W - 82 - i * 54;
      const fy = groundY + 26;
      const hScale = 0.94 + (i % 2) * 0.08;
      const towardCenter = dir === -1 ? 1 : -1;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(hScale, hScale);

      // Ground contact shadow
      ctx.fillStyle = "rgba(4, 3, 4, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle warm golden rim edge on the arch-facing side
      ctx.fillStyle = "rgba(248, 212, 128, 0.34)";
      ctx.beginPath();
      ctx.moveTo(towardCenter * 2 - 19, 0);
      ctx.quadraticCurveTo(towardCenter * 2 - 18, -58, towardCenter * 2 - 14, -84);
      ctx.quadraticCurveTo(towardCenter * 2, -94, towardCenter * 2 + 14, -84);
      ctx.quadraticCurveTo(towardCenter * 2 + 18, -58, towardCenter * 2 + 19, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(towardCenter * 1.8, -104, 12.2, 0, Math.PI * 2);
      ctx.fill();

      // Solid faceless thobe/robe body + head
      ctx.fillStyle = "#0D090B";
      ctx.beginPath();
      ctx.moveTo(-19, 0);
      ctx.quadraticCurveTo(-18, -58, -14, -84);
      ctx.quadraticCurveTo(0, -94, 14, -84);
      ctx.quadraticCurveTo(18, -58, 19, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -104, 12.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * `@sabr.stories4` Thumbnail 6 (100% Salafi Halal — 0 women):
 * Tall melting ivory candle casting warm glow onto a growing golden-emerald sapling!
 */
export function drawSabrMeltingCandleAndSapling(
  ctx: any,
  cx: number,
  groundY: number,
  p: number,
  tSec: number,
): void {
  const melt = clamp01(p);
  const candleH = lerp(265, 220, melt);
  const candleX = cx - 75;
  const topY = groundY - candleH;
  const flicker = LUX_NOISE_2D(tSec * 4.5, 1.3) * 3.8;
  const flamePulse = 1 + LUX_NOISE_2D(tSec * 3.2, 7.1) * 0.045;

  // Grounded dark stone/timber surface below groundY so candle & sapling rest in a real world (ZERO void float!)
  ctx.save();
  const tableG = ctx.createLinearGradient(0, groundY - 8, 0, H);
  tableG.addColorStop(0, "#1A171C");
  tableG.addColorStop(0.18, "#100E14");
  tableG.addColorStop(1, "#05060A");
  ctx.fillStyle = tableG;
  ctx.fillRect(0, groundY - 2, W, H - groundY + 2);

  // Subtle horizon table edge highlight illuminated by the candle
  const edgeG = ctx.createLinearGradient(candleX - 360, groundY, candleX + 420, groundY);
  edgeG.addColorStop(0, "rgba(0,0,0,0)");
  edgeG.addColorStop(0.45, "rgba(251, 191, 36, 0.28)");
  edgeG.addColorStop(0.75, "rgba(245, 158, 11, 0.14)");
  edgeG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = edgeG;
  ctx.fillRect(0, groundY - 2, W, 3);

  // Warm ambient bounce light pool cast onto the table surface
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(cx - 10, groundY + 22);
  ctx.scale(1, 0.24);
  const tablePool = ctx.createRadialGradient(0, 0, 12, 0, 0, 340 * flamePulse);
  tablePool.addColorStop(0, "rgba(253, 224, 138, 0.34)");
  tablePool.addColorStop(0.45, "rgba(245, 158, 11, 0.14)");
  tablePool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = tablePool;
  ctx.beginPath();
  ctx.arc(0, 0, 340 * flamePulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Warm multi-stop ambient halo around candle flame
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const halo = ctx.createRadialGradient(
    candleX + flicker * 0.4,
    topY - 24,
    8,
    candleX,
    topY - 20,
    430 * flamePulse,
  );
  halo.addColorStop(0, "rgba(255, 250, 222, 0.88)");
  halo.addColorStop(0.20, "rgba(251, 191, 36, 0.36)");
  halo.addColorStop(0.52, "rgba(217, 119, 6, 0.11)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 300, W, 1080);
  ctx.restore();

  // Ground contact shadow + hammered brass candle saucer holder
  const holderSh = ctx.createRadialGradient(candleX, groundY + 8, 10, candleX, groundY + 8, 76);
  holderSh.addColorStop(0, "rgba(2, 2, 5, 0.78)");
  holderSh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = holderSh;
  ctx.beginPath();
  ctx.ellipse(candleX, groundY + 8, 74, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  const brassG = ctx.createLinearGradient(candleX - 54, groundY - 6, candleX + 54, groundY + 8);
  brassG.addColorStop(0, "#4B3314");
  brassG.addColorStop(0.32, "#D4A34A");
  brassG.addColorStop(0.55, "#FFF0B8");
  brassG.addColorStop(0.78, "#9C6E24");
  brassG.addColorStop(1, "#3A250E");
  ctx.fillStyle = brassG;
  ctx.beginPath();
  ctx.ellipse(candleX, groundY + 2, 54, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 245, 200, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(candleX, groundY - 1, 50, 7.5, 0, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();

  // Cylindrical melting wax body with subsurface-scattering warm amber top translucency
  const cGrad = ctx.createLinearGradient(candleX - 25, topY, candleX + 25, topY);
  cGrad.addColorStop(0, "#C7AE8D");
  cGrad.addColorStop(0.28, "#FFF8E7");
  cGrad.addColorStop(0.65, "#F5E2C4");
  cGrad.addColorStop(1, "#8C6F51");
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.roundRect(candleX - 24, topY, 48, candleH, [8, 8, 3, 3]);
  ctx.fill();

  // Warm subsurface scattering amber glow inside top 68px of wax
  const sssG = ctx.createLinearGradient(candleX, topY, candleX, topY + 78);
  sssG.addColorStop(0, "rgba(255, 196, 76, 0.62)");
  sssG.addColorStop(0.45, "rgba(245, 158, 11, 0.24)");
  sssG.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctx.fillStyle = sssG;
  ctx.beginPath();
  ctx.roundRect(candleX - 24, topY, 48, 78, [8, 8, 0, 0]);
  ctx.fill();

  // Cupped molten top wax pool rim
  ctx.fillStyle = "#FDE68A";
  ctx.beginPath();
  ctx.ellipse(candleX, topY + 3, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 252, 236, 0.92)";
  ctx.beginPath();
  ctx.ellipse(candleX, topY + 3.5, 15, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted organic wax drip trails with teardrop bulbs
  ctx.fillStyle = "#FFF7E2";
  for (const [dx, dw, dh] of [
    [-16, 7.5, 30 + melt * 24],
    [7, 6.5, 20 + melt * 18],
    [-4, 5.0, 14 + melt * 14],
  ]) {
    ctx.beginPath();
    ctx.roundRect(candleX + dx, topY + 4, dw, dh, dw * 0.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(candleX + dx + dw * 0.5, topY + 4 + dh, dw * 0.58, 0, Math.PI * 2);
    ctx.fill();
  }

  // Curved dark wick with glowing ember tip
  ctx.strokeStyle = "#2A1B12";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(candleX, topY + 2);
  ctx.quadraticCurveTo(candleX + 2, topY - 6, candleX + flicker * 0.25, topY - 11);
  ctx.stroke();

  // 3-layer realistic candle flame (outer warm amber -> incandescent ivory core -> sapphire inner base)
  ctx.save();
  ctx.shadowColor = "#F59E0B";
  ctx.shadowBlur = 24;
  const fOuter = ctx.createLinearGradient(candleX, topY - 54 * flamePulse, candleX, topY - 6);
  fOuter.addColorStop(0, "rgba(251, 146, 60, 0.95)");
  fOuter.addColorStop(0.55, "#FDE68A");
  fOuter.addColorStop(1, "#F59E0B");
  ctx.fillStyle = fOuter;
  ctx.beginPath();
  ctx.moveTo(candleX, topY - 6);
  ctx.quadraticCurveTo(candleX - 15, topY - 24, candleX + flicker, topY - 52 * flamePulse);
  ctx.quadraticCurveTo(candleX + 15, topY - 24, candleX, topY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Inner bright ivory flame core
  ctx.fillStyle = "#FFFDF5";
  ctx.beginPath();
  ctx.moveTo(candleX, topY - 10);
  ctx.quadraticCurveTo(candleX - 7.5, topY - 22, candleX + flicker * 0.65, topY - 38 * flamePulse);
  ctx.quadraticCurveTo(candleX + 7.5, topY - 22, candleX, topY - 10);
  ctx.closePath();
  ctx.fill();

  // Translucent sapphire-blue combustion base around wick
  ctx.fillStyle = "rgba(96, 165, 250, 0.55)";
  ctx.beginPath();
  ctx.ellipse(candleX, topY - 10, 4.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6 C∞ sin²-faded warm ember motes rising softly above candle flame
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let em = 0; em < 6; em++) {
    const phase = ((((em / 6) + tSec * (0.24 + (em % 3) * 0.05)) % 1) + 1) % 1;
    const s = Math.sin(phase * Math.PI);
    const a = s * s * 0.72;
    if (a < 0.01) continue;
    const ex = candleX + Math.sin(tSec * 1.9 + em * 2.1) * (10 + phase * 22);
    const ey = topY - 54 - phase * 115;
    ctx.fillStyle = `rgba(254, 215, 138, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, 1.4 + (1 - phase) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Grounded organic mound + living illuminated botanical sapling beside the candle
  const spX = cx + 105;
  const spH = lerp(88, 154, easeOutCubic(p));
  const sway = Math.sin(tSec * 1.55) * 4.5;

  // Small dark soil/moss mound grounding the sapling cleanly on the surface
  const soilG = ctx.createRadialGradient(spX - 10, groundY - 4, 4, spX, groundY + 4, 46);
  soilG.addColorStop(0, "#2D2A24");
  soilG.addColorStop(0.65, "#1A1714");
  soilG.addColorStop(1, "rgba(10, 9, 12, 0)");
  ctx.fillStyle = soilG;
  ctx.beginPath();
  ctx.ellipse(spX, groundY + 3, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered graceful curved stem with warm candle-facing highlight
  const stemG = ctx.createLinearGradient(spX - 12, groundY - spH, spX + 12, groundY);
  stemG.addColorStop(0, "#A7F3D0");
  stemG.addColorStop(0.55, "#34D399");
  stemG.addColorStop(1, "#065F46");
  ctx.strokeStyle = stemG;
  ctx.lineWidth = 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(spX, groundY + 1);
  ctx.quadraticCurveTo(spX - 9 + sway * 0.4, groundY - spH * 0.5, spX + 5 + sway, groundY - spH);
  ctx.stroke();

  // Sculpted teardrop veined botanical leaves (emerald-to-warm-gold lit by the candle!)
  const drawBotanicalLeaf = (
    lx: number,
    ly: number,
    rot: number,
    len: number,
    wid: number,
  ) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    const lg = ctx.createLinearGradient(-len * 0.2, 0, len, 0);
    lg.addColorStop(0, "#34D399");
    lg.addColorStop(0.45, "#A7F3D0");
    lg.addColorStop(1, "#FDE68A");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.42, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.42, wid, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Delicate center midrib vein
    ctx.strokeStyle = "rgba(255, 251, 224, 0.58)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(len * 0.84, 0);
    ctx.stroke();
    ctx.restore();
  };

  const leafFlutter = Math.sin(tSec * 2.2) * 0.06;
  drawBotanicalLeaf(spX - 2 + sway * 0.45, groundY - spH * 0.48, -2.55 + leafFlutter, 44, 15);
  drawBotanicalLeaf(spX + 2 + sway * 0.65, groundY - spH * 0.68, -0.45 - leafFlutter, 48, 16);
  drawBotanicalLeaf(spX + 2 + sway * 0.82, groundY - spH * 0.84, -2.28 + leafFlutter, 40, 14);
  drawBotanicalLeaf(spX + 5 + sway, groundY - spH, -1.32 - leafFlutter * 0.7, 46, 15);
  ctx.restore();
}

/**
 * `@sabr.stories4` Thumbnail 7: Minimalist wet night asphalt highway + 2D side-profile white car + diagonal rain + du'a dome!
 */
export function drawSabrSafarCarAndWetRoad(
  ctx: any,
  carX: number,
  groundY: number,
  tSec: number,
  headlightsOn01: number,
): void {
  // 3 atmospheric perspective mountain haze ridge layers along wet highway
  const ridgeLayers = [
    { amp: 148, base: 72, freq: 0.0034, seed: 5.1, col: "#172236" },
    { amp: 112, base: 44, freq: 0.0046, seed: 2.3, col: "#111827" },
    { amp: 74, base: 18, freq: 0.0062, seed: 8.7, col: "#0B101A" },
  ];
  for (const rl of ridgeLayers) {
    ctx.fillStyle = rl.col;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= W; x += 28) {
      const s = Math.sin(x * rl.freq + rl.seed);
      const mh = rl.base + Math.sqrt(s * s + 0.04) * rl.amp + LUX_NOISE_2D(x * 0.006, rl.seed) * 36;
      ctx.lineTo(x, groundY - mh);
    }
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Asphalt highway band with wet specular horizon gradient + dashed markings
  const road = ctx.createLinearGradient(0, groundY - 12, 0, groundY + 210);
  road.addColorStop(0, "#121822");
  road.addColorStop(0.35, "#1E2738");
  road.addColorStop(0.75, "#121722");
  road.addColorStop(1, "#080B12");
  ctx.fillStyle = road;
  ctx.fillRect(0, groundY - 8, W, H - groundY + 8);

  // Wet horizon specular line
  ctx.fillStyle = "rgba(186, 210, 240, 0.14)";
  ctx.fillRect(0, groundY - 7, W, 2);

  ctx.fillStyle = "rgba(226, 232, 240, 0.34)";
  for (let d = 0; d < 7; d++) {
    ctx.fillRect(d * 175 + 28, groundY + 26, 92, 6);
  }

  // 3 Highway street lamps with amber glow + feathered rippled wet-asphalt reflection streaks
  const lampXs = [155, 505, 895];
  for (const lx of lampXs) {
    const topY = groundY - 265;
    ctx.save();
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, groundY - 8);
    ctx.lineTo(lx, topY);
    ctx.lineTo(lx + 34, topY + 8);
    ctx.stroke();

    const lampHeadX = lx + 34;
    const lampHeadY = topY + 10;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lg = ctx.createRadialGradient(lampHeadX, lampHeadY, 3, lampHeadX, lampHeadY, 86);
    lg.addColorStop(0, "rgba(255, 248, 210, 0.92)");
    lg.addColorStop(0.30, "rgba(251, 191, 36, 0.30)");
    lg.addColorStop(0.68, "rgba(217, 119, 6, 0.08)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lampHeadX, lampHeadY, 86, 0, Math.PI * 2);
    ctx.fill();

    // Feathered elliptical wet-asphalt reflection + rippled shimmer slices (ZERO hard vertical rectangle edges!)
    ctx.save();
    ctx.translate(lampHeadX, groundY + 58);
    ctx.scale(0.28, 1.0);
    const rCol = ctx.createRadialGradient(0, -14, 4, 0, 0, 82);
    rCol.addColorStop(0, "rgba(254, 232, 136, 0.30)");
    rCol.addColorStop(0.5, "rgba(251, 191, 36, 0.12)");
    rCol.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rCol;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (let sl = 0; sl < 6; sl++) {
      const sy = groundY + 10 + sl * 17;
      const sway = Math.sin(tSec * 2.4 + lx * 0.05 + sl * 1.3) * 4;
      const halfW = 14 - sl * 1.4;
      const a = (0.24 - sl * 0.032);
      const sg = ctx.createLinearGradient(lampHeadX + sway - halfW, sy, lampHeadX + sway + halfW, sy);
      sg.addColorStop(0, "rgba(0,0,0,0)");
      sg.addColorStop(0.5, `rgba(254, 232, 136, ${a.toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(lampHeadX + sway - halfW, sy, halfW * 2, 3.2);
    }
    ctx.restore();
    ctx.restore();
  }

  // Expanding wet-road puddle ripples (smooth sine ignition + decay = 0% phase=0 pop!)
  ctx.save();
  for (let rp = 0; rp < 6; rp++) {
    const phase = (((tSec * 1.1 + rp * 0.17) % 1) + 1) % 1;
    const rpx = 135 + ((rp * 187) % 790);
    const rpy = groundY + 16 + ((rp * 37) % 130);
    const rr = 6 + phase * 32;
    const env = Math.sin(phase * Math.PI) * (1 - phase * 0.35);
    ctx.strokeStyle = `rgba(186, 230, 253, ${(env * 0.42).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(rpx, rpy, rr, rr * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 7-layer Gaussian-feathered volumetric headlight beam + feathered luminous du'a dome (0% hard polygons!)
  const beamAmp = clamp01(headlightsOn01);
  if (beamAmp > 0.004) {
    const smoothBeam = beamAmp * beamAmp * beamAmp * (beamAmp * (beamAmp * 6 - 15) + 10);
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const headX = carX + 158;
    const headY = groundY - 50;
    const beamLayers = 7;
    for (let bi = 0; bi < beamLayers; bi++) {
      const f = bi / (beamLayers - 1); // 0 = widest outer scatter, 1 = tight bright core
      const spreadY = lerp(108, 28, f);
      const reach = lerp(420, 310, f);
      const peakA = (0.045 + f * 0.082) * smoothBeam;
      const hb = ctx.createLinearGradient(headX, headY, headX + reach, headY + 16);
      hb.addColorStop(0, `rgba(255, 250, 214, ${(peakA * 1.15).toFixed(4)})`);
      hb.addColorStop(0.32, `rgba(254, 232, 138, ${(peakA * 0.72).toFixed(4)})`);
      hb.addColorStop(0.74, `rgba(245, 199, 107, ${(peakA * 0.22).toFixed(4)})`);
      hb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hb;
      ctx.beginPath();
      ctx.moveTo(headX, headY - lerp(14, 4, f));
      ctx.lineTo(headX + reach, headY - spreadY * 0.72);
      ctx.lineTo(headX + reach, headY + spreadY * 0.85);
      ctx.lineTo(headX, headY + lerp(14, 4, f));
      ctx.closePath();
      ctx.fill();
    }

    // Warm headlight glare reflected onto wet asphalt ahead of the car
    ctx.save();
    ctx.translate(headX + 150, groundY + 18);
    ctx.scale(1, 0.22);
    const roadBeamPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 210);
    roadBeamPool.addColorStop(0, `rgba(254, 240, 165, ${(0.28 * smoothBeam).toFixed(3)})`);
    roadBeamPool.addColorStop(0.55, `rgba(245, 199, 107, ${(0.10 * smoothBeam).toFixed(3)})`);
    roadBeamPool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = roadBeamPool;
    ctx.beginPath();
    ctx.arc(0, 0, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Softly feathered luminous protective golden du'a dome (replaces thin CAD wireframe!)
    const domeCx = carX - 35;
    const domeR = 296;
    const domeBreath = 1 + Math.sin(tSec * 1.4) * 0.015;
    const dGrad = ctx.createRadialGradient(
      domeCx,
      groundY,
      domeR * 0.66,
      domeCx,
      groundY,
      domeR * 1.08 * domeBreath,
    );
    dGrad.addColorStop(0, "rgba(0,0,0,0)");
    dGrad.addColorStop(0.72, `rgba(250, 214, 120, ${(0.075 * smoothBeam).toFixed(3)})`);
    dGrad.addColorStop(0.88, `rgba(255, 242, 190, ${(0.18 * smoothBeam).toFixed(3)})`);
    dGrad.addColorStop(0.95, `rgba(250, 214, 120, ${(0.06 * smoothBeam).toFixed(3)})`);
    dGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dGrad;
    ctx.beginPath();
    ctx.arc(domeCx, groundY, domeR * 1.08 * domeBreath, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 244, 198, ${(0.26 * smoothBeam).toFixed(3)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(domeCx, groundY, domeR * 0.96 * domeBreath, Math.PI + 0.05, -0.05);
    ctx.stroke();
    ctx.restore();
  }

  // Soft wet-asphalt reflection + chassis contact shadow beneath the car
  ctx.save();
  const carRef = ctx.createLinearGradient(carX, groundY, carX, groundY + 86);
  carRef.addColorStop(0, "rgba(214, 226, 242, 0.24)");
  carRef.addColorStop(0.55, "rgba(148, 175, 210, 0.08)");
  carRef.addColorStop(1, "rgba(226, 232, 240, 0)");
  ctx.fillStyle = carRef;
  ctx.beginPath();
  ctx.ellipse(carX, groundY + 34, 165, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crimson wet-road tail-light reflection beneath rear bumper
  const tailRef = ctx.createRadialGradient(carX - 156, groundY + 14, 4, carX - 156, groundY + 18, 68);
  tailRef.addColorStop(0, "rgba(239, 68, 68, 0.34)");
  tailRef.addColorStop(0.5, "rgba(220, 38, 38, 0.12)");
  tailRef.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = tailRef;
  ctx.beginPath();
  ctx.ellipse(carX - 156, groundY + 16, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark contact shadow right under tires & chassis
  ctx.fillStyle = "rgba(3, 5, 10, 0.78)";
  ctx.beginPath();
  ctx.ellipse(carX, groundY + 2, 162, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp sculpted minimalist 2D white sedan (`scale = 1.24x`) resting cleanly on `groundY`
  ctx.save();
  ctx.translate(carX, groundY);
  ctx.scale(1.24, 1.24);
  const carGrad = ctx.createLinearGradient(0, -108, 0, -18);
  carGrad.addColorStop(0, "#F8FAFC");
  carGrad.addColorStop(0.42, "#DCE4EE");
  carGrad.addColorStop(0.78, "#94A3B8");
  carGrad.addColorStop(1, "#64748B");
  ctx.fillStyle = carGrad;
  ctx.beginPath();
  ctx.moveTo(-132, -22);
  ctx.lineTo(-128, -58);
  ctx.quadraticCurveTo(-110, -68, -72, -68);
  ctx.lineTo(-36, -106);
  ctx.lineTo(44, -106);
  ctx.lineTo(84, -68);
  ctx.quadraticCurveTo(124, -64, 132, -46);
  ctx.lineTo(132, -22);
  ctx.closePath();
  ctx.fill();

  // Subtle moonlight roof & shoulder specular catchlight
  ctx.strokeStyle = "rgba(255, 255, 255, 0.68)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-66, -68);
  ctx.lineTo(-35, -104);
  ctx.lineTo(43, -104);
  ctx.lineTo(82, -68);
  ctx.stroke();

  // Dark tinted cabin glass with subtle moonlight diagonal reflection + B-pillar
  const winG = ctx.createLinearGradient(-58, -98, 72, -68);
  winG.addColorStop(0, "#1E293B");
  winG.addColorStop(0.45, "#334155");
  winG.addColorStop(0.55, "#0F172A");
  winG.addColorStop(1, "#1E293B");
  ctx.fillStyle = winG;
  ctx.beginPath();
  ctx.moveTo(-58, -68);
  ctx.lineTo(-30, -98);
  ctx.lineTo(38, -98);
  ctx.lineTo(72, -68);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(4, -99);
  ctx.lineTo(8, -67);
  ctx.stroke();

  // Subtle side character crease line
  ctx.strokeStyle = "rgba(71, 85, 105, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-116, -46);
  ctx.lineTo(112, -45);
  ctx.stroke();

  // Glowing warm headlight & crimson taillight lenses
  ctx.fillStyle = beamAmp > 0.05 ? "#FFFBEB" : "#E2E8F0";
  ctx.beginPath();
  ctx.ellipse(127, -44, 6, 4.5, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.roundRect(-131, -55, 8, 11, 2.5);
  ctx.fill();

  // Dark wheel-arch cutouts + detailed tires & alloy rims resting cleanly at y = -18
  for (const wx of [-78, 76]) {
    ctx.fillStyle = "#060910";
    ctx.beginPath();
    ctx.arc(wx, -18, 28, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(wx, -18, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wx, -18, 13, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.arc(wx, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Two tapered rain depth planes with C∞ vertical edge fade (zero harsh clipped sticks!)
  const rainRng = mulberry32(0x9a8b7c6d);
  ctx.save();
  ctx.lineCap = "round";
  // Plane 1: Distant fine rain veil
  for (let i = 0; i < 65; i++) {
    const baseRx = rainRng() * 1240;
    const baseRy = rainRng() * 2080;
    const spd = 920 + (i % 3) * 180;
    const len = 26 + (i % 3) * 10;
    const uY = (((baseRy + tSec * spd) % 2080) + 2080) % 2080 / 2080;
    const ry = uY * 2080 - 80;
    const rx = ((baseRx - ry * 0.2) % 1180 + 1180) % 1180 - 50;
    const env = Math.sin(uY * Math.PI);
    const a = 0.16 * env;
    if (a < 0.01) continue;
    ctx.strokeStyle = `rgba(148, 197, 255, ${a.toFixed(3)})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.2, ry + len);
    ctx.stroke();
  }

  // Plane 2: Foreground tapered streaks (faint tail -> brighter leading raindrop head)
  for (let i = 0; i < 95; i++) {
    const baseRx = rainRng() * 1240;
    const baseRy = rainRng() * 2080;
    const spd = 1380 + (i % 4) * 260;
    const len = 40 + (i % 3) * 16;
    const uY = (((baseRy + tSec * spd) % 2080) + 2080) % 2080 / 2080;
    const ry = uY * 2080 - 80;
    const rx = ((baseRx - ry * 0.22) % 1180 + 1180) % 1180 - 50;
    const env = Math.sin(uY * Math.PI);
    const a = 0.34 * env;
    if (a < 0.015) continue;
    const x2 = rx - len * 0.22;
    const y2 = ry + len;
    const rg = ctx.createLinearGradient(rx, ry, x2, y2);
    rg.addColorStop(0, "rgba(186, 230, 253, 0)");
    rg.addColorStop(0.65, `rgba(186, 230, 253, ${(a * 0.65).toFixed(3)})`);
    rg.addColorStop(1, `rgba(224, 242, 254, ${a.toFixed(3)})`);
    ctx.strokeStyle = rg;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}
