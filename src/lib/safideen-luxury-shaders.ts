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

  // 3. Soft feathered anamorphic light crown & tapered rays at top of spotlight cone (zero harsh stick lines!)
  if (opts.showBulbStarburst) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const isCrimsonBulb = mode === "warning_crimson";
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 168 * pulse);
    if (isCrimsonBulb) {
      glow.addColorStop(0, "rgba(255, 224, 210, 0.88)");
      glow.addColorStop(0.24, "rgba(239, 68, 68, 0.44)");
      glow.addColorStop(0.62, "rgba(217, 119, 6, 0.12)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      glow.addColorStop(0, "rgba(255, 252, 232, 0.90)");
      glow.addColorStop(0.24, "rgba(247, 215, 130, 0.42)");
      glow.addColorStop(0.62, "rgba(232, 186, 82, 0.11)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 168 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Soft horizontal anamorphic lens flare whisper (cinema optical character without cutting through badges)
    const flareW = 240 * pulse;
    const flareH = 14 * pulse;
    const fg = ctx.createLinearGradient(lx - flareW, ly, lx + flareW, ly);
    fg.addColorStop(0, "rgba(0,0,0,0)");
    fg.addColorStop(0.32, isCrimsonBulb ? "rgba(254, 180, 160, 0.12)" : "rgba(255, 238, 185, 0.14)");
    fg.addColorStop(0.5, isCrimsonBulb ? "rgba(255, 236, 226, 0.34)" : "rgba(255, 252, 232, 0.36)");
    fg.addColorStop(0.68, isCrimsonBulb ? "rgba(254, 180, 160, 0.12)" : "rgba(255, 238, 185, 0.14)");
    fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(lx, ly, flareW, flareH, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft feathered tapered radial light wedges (zero hard 2px geometric stick strokes!)
    for (let r = 0; r < 8; r++) {
      const a = (r / 8) * Math.PI * 2 + opts.tSec * 0.06;
      const len = (r % 2 === 0 ? 96 : 64) * pulse;
      const endX = lx + Math.cos(a) * len;
      const endY = ly + Math.sin(a) * len;
      const nx = -Math.sin(a) * (r % 2 === 0 ? 7.5 : 5.0);
      const ny = Math.cos(a) * (r % 2 === 0 ? 7.5 : 5.0);
      const wg = ctx.createLinearGradient(lx, ly, endX, endY);
      wg.addColorStop(0, isCrimsonBulb ? "rgba(255, 224, 210, 0.24)" : "rgba(255, 250, 224, 0.26)");
      wg.addColorStop(0.55, isCrimsonBulb ? "rgba(254, 175, 150, 0.08)" : "rgba(247, 215, 130, 0.08)");
      wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(lx - nx * 0.4, ly - ny * 0.4);
      ctx.lineTo(lx + nx * 0.4, ly + ny * 0.4);
      ctx.lineTo(endX + nx, endY + ny);
      ctx.lineTo(endX - nx, endY - ny);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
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
  // Dark mirror base beneath mist
  const baseGrad = ctx.createLinearGradient(0, groundY - 20, 0, H);
  baseGrad.addColorStop(0, "#121622");
  baseGrad.addColorStop(0.45, "#080B12");
  baseGrad.addColorStop(1, "#040509");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, groundY - 10, W, H - groundY + 10);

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

    // Crisp glowing fracture edge highlight
    if (crackP > 0.05) {
      ctx.strokeStyle = "#FFFDF2";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(14, -125);
      ctx.lineTo(-14, -95);
      ctx.lineTo(16, -22);
      ctx.lineTo(-18, 52);
      ctx.lineTo(12, 132);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Bright crack flash glow
  if (crackP > 0.08) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const flash = ctx.createRadialGradient(cx, cy, 8, cx, cy, 175 * crackP);
    flash.addColorStop(0, "rgba(255, 248, 210, 0.72)");
    flash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(cx, cy, 175 * crackP, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHalf(-1);
  drawHalf(1);

  // Flying golden fracture shards
  if (crackP > 0.1) {
    ctx.save();
    for (let s = 0; s < 10; s++) {
      const ang = (s % 2 === 0 ? -1 : 1) * (0.35 + (s % 4) * 0.28);
      const dist = crackP * (55 + (s % 3) * 48);
      const sx = cx + Math.sin(ang) * dist;
      const sy = cy - 90 + (s * 26) + crackP * crackP * 95;
      ctx.fillStyle = "#FDE68A";
      ctx.globalAlpha = clamp01(1 - crackP * 0.55);
      ctx.translate(sx, sy);
      ctx.rotate(tSec * 3 + s);
      ctx.fillRect(-5, -3, 10, 6);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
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
      cachedGoldCircleChain.push({
        snappedLinks: topLinks.map((b) => ({
          x: b.position.x,
          y: b.position.y,
          angle: b.angle,
          alpha: f < snapF ? 1 : clamp01(1 - (f - snapF) / 72),
        })),
        burst: f < snapF ? 0.15 : clamp01(1 - (f - snapF) / 55),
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
  // Deep indigo interior + corner/seam ambient occlusion
  const wall = ctx.createLinearGradient(0, 0, 0, groundY);
  wall.addColorStop(0, "#050914");
  wall.addColorStop(0.75, "#0B1426");
  wall.addColorStop(1, "#060B16");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, groundY);

  const cornerAo = ctx.createRadialGradient(540, groundY * 0.58, 180, 540, groundY * 0.58, 920);
  cornerAo.addColorStop(0, "rgba(0,0,0,0)");
  cornerAo.addColorStop(1, "rgba(2,4,10,0.52)");
  ctx.fillStyle = cornerAo;
  ctx.fillRect(0, 0, W, groundY);

  const floor = ctx.createLinearGradient(0, groundY, 0, H);
  floor.addColorStop(0, "#0D1528");
  floor.addColorStop(1, "#05070E");
  ctx.fillStyle = floor;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Wall-floor AO seam
  const seamAo = ctx.createLinearGradient(0, groundY - 40, 0, groundY + 18);
  seamAo.addColorStop(0, "rgba(0,0,0,0)");
  seamAo.addColorStop(0.7, "rgba(2,4,10,0.48)");
  seamAo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = seamAo;
  ctx.fillRect(0, groundY - 40, W, 58);

  // Tall right window frame with Islamic pointed-arch top & mullions (`x = 765..1055`)
  const winX = 765;
  const winY = 415;
  const winW = 290;
  const winH = 420;
  const archSpringY = winY + 110;
  const sky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  sky.addColorStop(0, "#0A1B45");
  sky.addColorStop(1, "#1C3B7A");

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

  // Stars & glowing full moon inside night window
  ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
  for (let s = 0; s < 14; s++) {
    const sx = winX + 24 + ((s * 67) % (winW - 48));
    const sy = winY + 24 + ((s * 53) % (winH - 120));
    ctx.beginPath();
    ctx.arc(sx, sy, s % 4 === 0 ? 2.1 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const mx = winX + 165;
  const my = winY + 125;
  const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 110);
  mg.addColorStop(0, "rgba(241, 245, 249, 0.95)");
  mg.addColorStop(0.35, "rgba(186, 230, 253, 0.35)");
  mg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F8FAFC";
  ctx.beginPath();
  ctx.arc(mx, my, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Outer arch casing + window mullions + moonlight sill highlight
  ctx.save();
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX, archSpringY);
  ctx.quadraticCurveTo(winX, winY + 24, winX + winW * 0.5, winY);
  ctx.quadraticCurveTo(winX + winW, winY + 24, winX + winW, archSpringY);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.5, winY + 6);
  ctx.lineTo(winX + winW * 0.5, winY + winH);
  ctx.moveTo(winX, winY + winH * 0.55);
  ctx.lineTo(winX + winW, winY + winH * 0.55);
  ctx.stroke();

  ctx.fillStyle = "rgba(191, 219, 254, 0.38)";
  ctx.fillRect(winX - 8, winY + winH - 2, winW + 16, 6);
  ctx.restore();

  // Soft diagonal moonlight beam entering cleanly onto the believer
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const beam = ctx.createLinearGradient(winX + 20, winY + 80, 420, groundY + 45);
  beam.addColorStop(0, "rgba(191, 219, 254, 0.24)");
  beam.addColorStop(0.55, "rgba(148, 197, 255, 0.11)");
  beam.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(winX, winY + 60);
  ctx.lineTo(winX, winY + winH);
  ctx.lineTo(695, groundY + 35);
  ctx.lineTo(295, groundY + 35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Elliptical moonlight pool on floor beneath beam
  ctx.save();
  ctx.translate(520, groundY + 18);
  ctx.scale(1, 0.26);
  const mPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 260);
  mPool.addColorStop(0, "rgba(186, 230, 253, 0.20)");
  mPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mPool;
  ctx.beginPath();
  ctx.arc(0, 0, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft shadow under fringed prayer rug + crimson-gold седжаде resting flat on floor
  ctx.save();
  const rugSh = ctx.createRadialGradient(542, groundY + 12, 18, 542, groundY + 12, 165);
  rugSh.addColorStop(0, "rgba(2,4,10,0.62)");
  rugSh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rugSh;
  ctx.beginPath();
  ctx.ellipse(542, groundY + 12, 158, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4C1519";
  ctx.strokeStyle = "#B48332";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(410, groundY + 16);
  ctx.lineTo(675, groundY + 16);
  ctx.lineTo(650, groundY - 4);
  ctx.lineTo(435, groundY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny luminous pearl particle rising softly from prayer rug
  const pY = groundY - 22 - Math.sin(tSec * 2.1) * 8;
  const pGlow = ctx.createRadialGradient(600, pY, 1, 600, pY, 24);
  pGlow.addColorStop(0, "rgba(255, 251, 235, 0.95)");
  pGlow.addColorStop(0.5, "rgba(186, 230, 253, 0.45)");
  pGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pGlow;
  ctx.beginPath();
  ctx.arc(600, pY, 24, 0, Math.PI * 2);
  ctx.fill();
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
  hall.addColorStop(0, "#100B0B");
  hall.addColorStop(0.55, "#261A17");
  hall.addColorStop(1, "#1A1210");
  ctx.fillStyle = hall;
  ctx.fillRect(0, 0, W, H);

  // Side recessed arches
  for (const sx of [165, W - 165]) {
    ctx.fillStyle = "#191211";
    ctx.strokeStyle = "rgba(245, 199, 107, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 120, groundY);
    ctx.lineTo(sx - 120, groundY - 260);
    ctx.quadraticCurveTo(sx - 120, groundY - 400, sx, groundY - 445);
    ctx.quadraticCurveTo(sx + 120, groundY - 400, sx + 120, groundY - 260);
    ctx.lineTo(sx + 120, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Grand radiant central archway (`w=430, h=555`) + 28 glowing border bulbs via `svg-path-properties`
  const aw = 430;
  const ah = 555;
  const archTop = groundY - ah;
  const archD = `M ${cx - aw / 2} ${groundY} L ${cx - aw / 2} ${groundY - ah * 0.54} Q ${cx - aw / 2} ${archTop + 50} ${cx} ${archTop} Q ${cx + aw / 2} ${archTop + 50} ${cx + aw / 2} ${groundY - ah * 0.54} L ${cx + aw / 2} ${groundY}`;

  const archGlow = ctx.createRadialGradient(cx, groundY - ah * 0.42, 20, cx, groundY - ah * 0.42, 340);
  archGlow.addColorStop(0, "#FFF9E6");
  archGlow.addColorStop(0.45, "#E2C992");
  archGlow.addColorStop(1, "#6E5535");
  ctx.fillStyle = archGlow;
  ctx.beginPath();
  ctx.moveTo(cx - aw / 2, groundY);
  ctx.lineTo(cx - aw / 2, groundY - ah * 0.54);
  ctx.quadraticCurveTo(cx - aw / 2, archTop + 50, cx, archTop);
  ctx.quadraticCurveTo(cx + aw / 2, archTop + 50, cx + aw / 2, groundY - ah * 0.54);
  ctx.lineTo(cx + aw / 2, groundY);
  ctx.closePath();
  ctx.fill();

  const props = new svgPathProperties(archD);
  const len = props.getTotalLength();
  ctx.save();
  ctx.fillStyle = "#FFF8DB";
  ctx.shadowColor = "#FBBF24";
  ctx.shadowBlur = 10;
  for (let b = 0; b <= 26; b++) {
    const pt = props.getPointAtLength((b / 26) * len);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Floor reflection of glowing doorway
  const floorGlow = ctx.createRadialGradient(cx, groundY + 45, 20, cx, groundY + 90, 380);
  floorGlow.addColorStop(0, "rgba(252, 232, 178, 0.34)");
  floorGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, groundY, W, 380);

  // Hanging chandeliers overhead
  const chands = [
    [165, 420],
    [355, 380],
    [725, 380],
    [915, 420],
  ];
  for (const [chX, chY] of chands) {
    const sw = Math.sin(tSec * 1.4 + chX) * 4;
    ctx.strokeStyle = "#8C6932";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(chX, 240);
    ctx.lineTo(chX + sw, chY);
    ctx.stroke();

    const cg = ctx.createRadialGradient(chX + sw, chY, 4, chX + sw, chY, 85);
    cg.addColorStop(0, "rgba(255, 248, 220, 0.92)");
    cg.addColorStop(0.4, "rgba(245, 199, 107, 0.35)");
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(chX + sw, chY, 85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flanking congregation silhouettes on far left & right (`0` faces)
  ctx.fillStyle = "#0B090A";
  for (let i = 0; i < 4; i++) {
    for (const dir of [-1, 1]) {
      const fx = dir === -1 ? 90 + i * 52 : W - 90 - i * 52;
      const fy = groundY + 25;
      ctx.beginPath();
      ctx.ellipse(fx, fy - 42, 16, 48, 0, 0, Math.PI * 2);
      ctx.arc(fx, fy - 102, 13, 0, Math.PI * 2);
      ctx.fill();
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
  const flicker = LUX_NOISE_2D(tSec * 4.5, 1.3) * 4;

  // Warm ambient halo from candle flame
  const halo = ctx.createRadialGradient(candleX, topY - 22, 10, candleX, topY - 20, 420);
  halo.addColorStop(0, "rgba(255, 248, 214, 0.85)");
  halo.addColorStop(0.25, "rgba(245, 158, 11, 0.32)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 320, W, 1020);

  // Melting wax body
  const cGrad = ctx.createLinearGradient(candleX - 24, topY, candleX + 24, groundY);
  cGrad.addColorStop(0, "#FFF9EC");
  cGrad.addColorStop(0.5, "#F3DFC1");
  cGrad.addColorStop(1, "#8A6B4A");
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.roundRect(candleX - 24, topY, 48, candleH, [8, 8, 2, 2]);
  ctx.fill();

  // Soft wax drip trails
  ctx.fillStyle = "#FFF8E7";
  ctx.beginPath();
  ctx.roundRect(candleX - 18, topY + 4, 8, 28 + melt * 22, 4);
  ctx.roundRect(candleX + 6, topY + 6, 7, 18 + melt * 16, 4);
  ctx.fill();

  // Animated tear-drop candle flame
  ctx.fillStyle = "#FFFBEB";
  ctx.shadowColor = "#F59E0B";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.moveTo(candleX, topY - 6);
  ctx.quadraticCurveTo(candleX - 14, topY - 24, candleX + flicker, topY - 48);
  ctx.quadraticCurveTo(candleX + 14, topY - 24, candleX, topY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Growing illuminated golden sapling standing beside candle on the right
  const spX = cx + 105;
  const spH = lerp(85, 148, easeOutCubic(p));
  ctx.strokeStyle = "#A7F3D0";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(spX, groundY);
  ctx.quadraticCurveTo(spX - 8, groundY - spH * 0.5, spX + 4, groundY - spH);
  ctx.stroke();
  for (const [lx, ly, rot] of [
    [spX - 22, groundY - spH * 0.72, -0.55],
    [spX + 24, groundY - spH * 0.85, 0.55],
    [spX + 4, groundY - spH - 12, 0.1],
  ]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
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

  // Asphalt highway band with wet gradient + dashed markings
  const road = ctx.createLinearGradient(0, groundY - 12, 0, groundY + 190);
  road.addColorStop(0, "#141A24");
  road.addColorStop(0.5, "#1E2533");
  road.addColorStop(1, "#0B0F17");
  ctx.fillStyle = road;
  ctx.fillRect(0, groundY - 8, W, H - groundY + 8);

  ctx.fillStyle = "rgba(226, 232, 240, 0.34)";
  for (let d = 0; d < 7; d++) {
    ctx.fillRect(d * 175 + 28, groundY + 26, 92, 6);
  }

  // 3 Highway street lamps with amber glow + vertical wet-asphalt reflection streaks
  const lampXs = [155, 505, 895];
  for (const lx of lampXs) {
    const topY = groundY - 265;
    ctx.save();
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lx, groundY - 8);
    ctx.lineTo(lx, topY);
    ctx.lineTo(lx + 34, topY + 8);
    ctx.stroke();

    const lampHeadX = lx + 34;
    const lampHeadY = topY + 10;
    const lg = ctx.createRadialGradient(lampHeadX, lampHeadY, 3, lampHeadX, lampHeadY, 72);
    lg.addColorStop(0, "rgba(254, 240, 138, 0.85)");
    lg.addColorStop(0.35, "rgba(251, 191, 36, 0.24)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lampHeadX, lampHeadY, 72, 0, Math.PI * 2);
    ctx.fill();

    // Vertical shimmer reflection streak on wet road directly under lamp
    const rStreak = ctx.createLinearGradient(lampHeadX, groundY, lampHeadX, groundY + 110);
    rStreak.addColorStop(0, "rgba(253, 224, 71, 0.24)");
    rStreak.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = rStreak;
    ctx.fillRect(lampHeadX - 10, groundY, 20, 110);
    ctx.restore();
  }

  // Expanding wet-road puddle ripples (smooth sine ignition + decay = 0% phase=0 pop!)
  ctx.save();
  for (let rp = 0; rp < 5; rp++) {
    const phase = (((tSec * 1.1 + rp * 0.21) % 1) + 1) % 1;
    const rpx = 140 + ((rp * 217) % 780);
    const rpy = groundY + 16 + ((rp * 39) % 130);
    const rr = 6 + phase * 32;
    const env = Math.sin(phase * Math.PI) * (1 - phase * 0.35);
    ctx.strokeStyle = `rgba(186, 230, 253, ${(env * 0.42).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(rpx, rpy, rr, rr * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Headlight beams turning on smoothly when traveler finishes du'a (smooth continuous bloom from 0)
  const beamAmp = clamp01(headlightsOn01);
  if (beamAmp > 0.004) {
    const smoothBeam = beamAmp * beamAmp * beamAmp * (beamAmp * (beamAmp * 6 - 15) + 10);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const hb = ctx.createLinearGradient(carX + 150, groundY - 58, carX + 490, groundY - 12);
    hb.addColorStop(0, `rgba(254, 240, 138, ${(0.58 * smoothBeam).toFixed(3)})`);
    hb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hb;
    ctx.beginPath();
    ctx.moveTo(carX + 154, groundY - 62);
    ctx.lineTo(carX + 510, groundY - 115);
    ctx.lineTo(carX + 510, groundY + 22);
    ctx.lineTo(carX + 154, groundY - 40);
    ctx.closePath();
    ctx.fill();

    // Subtle protective golden du'a arch around traveler & car
    ctx.strokeStyle = `rgba(250, 214, 120, ${(0.34 * smoothBeam).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(carX - 35, groundY, 295, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Soft wet-asphalt reflection streak directly underneath the car
  const carRef = ctx.createLinearGradient(carX, groundY, carX, groundY + 75);
  carRef.addColorStop(0, "rgba(226, 232, 240, 0.22)");
  carRef.addColorStop(1, "rgba(226, 232, 240, 0)");
  ctx.fillStyle = carRef;
  ctx.fillRect(carX - 145, groundY, 290, 75);

  // Crisp realistic-proportioned minimalist 2D white sedan (`scale = 1.24x`) resting on `groundY`
  ctx.save();
  ctx.translate(carX, groundY);
  ctx.scale(1.24, 1.24);
  const carGrad = ctx.createLinearGradient(0, -108, 0, -18);
  carGrad.addColorStop(0, "#E2E8F0");
  carGrad.addColorStop(1, "#94A3B8");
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

  // Dark side windows
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.moveTo(-58, -68);
  ctx.lineTo(-30, -98);
  ctx.lineTo(38, -98);
  ctx.lineTo(72, -68);
  ctx.closePath();
  ctx.fill();

  // Dark wheel-arch cutouts + tires resting cleanly at y = -18
  for (const wx of [-78, 76]) {
    ctx.fillStyle = "#090D16";
    ctx.beginPath();
    ctx.arc(wx, -18, 28, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(wx, -18, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(wx, -18, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Two rain depth planes (distant fine streaks + foreground brighter streaks)
  const rainRng = mulberry32(0x9a8b7c6d);
  ctx.save();
  ctx.strokeStyle = "rgba(148, 197, 255, 0.16)";
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  for (let i = 0; i < 65; i++) {
    const baseRx = rainRng() * 1240;
    const baseRy = rainRng() * 2080;
    const spd = 920 + (i % 3) * 180;
    const len = 24 + (i % 3) * 10;
    const ry = (((baseRy + tSec * spd) % 2080) + 2080) % 2080 - 80;
    const rx = ((baseRx - ry * 0.2) % 1180 + 1180) % 1180 - 50;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.2, ry + len);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(186, 230, 253, 0.34)";
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const baseRx = rainRng() * 1240;
    const baseRy = rainRng() * 2080;
    const spd = 1380 + (i % 4) * 260;
    const len = 38 + (i % 3) * 16;
    const ry = (((baseRy + tSec * spd) % 2080) + 2080) % 2080 - 80;
    const rx = ((baseRx - ry * 0.22) % 1180 + 1180) % 1180 - 50;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.22, ry + len);
  }
  ctx.stroke();
  ctx.restore();
}
