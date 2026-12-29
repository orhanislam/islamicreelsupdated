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

    // Soft wide radial atmospheric scatter halo at apex so 12 volumetric cone layers fuse with ZERO diagonal step bands!
    const apexGlow = ctx.createRadialGradient(lx, ly + 120, 12, lx, ly + 220, spreadBot * 1.15);
    apexGlow.addColorStop(
      0,
      isCrimson ? "rgba(254, 180, 155, 0.14)" : "rgba(255, 248, 218, 0.14)",
    );
    apexGlow.addColorStop(
      0.48,
      isCrimson ? "rgba(217, 119, 6, 0.05)" : "rgba(232, 186, 82, 0.055)",
    );
    apexGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = apexGlow;
    ctx.beginPath();
    ctx.arc(lx, ly + 220, spreadBot * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 12-layer continuous Gaussian-weighted volumetric cone (eliminates ALL stepped polygon bands!)
    const coneSteps = 12;
    for (let li = 0; li < coneSteps; li++) {
      const f = li / (coneSteps - 1); // 0 = widest outer scatter, 1 = tight bright core
      const spreadMul = 1.48 - Math.pow(f, 0.88) * 1.12; // smooth non-linear falloff 1.48 -> 0.36
      const topHalfW = 28 - f * 23; // 28 -> 5
      const botY = coneBotY + (1 - f) * 34 - f * 18;
      const halfBot = spreadBot * spreadMul;
      const gauss = Math.exp(-Math.pow((1 - f) * 1.65, 2));
      const peakAlpha = 0.014 + gauss * 0.032;
      const midAlpha = 0.007 + gauss * 0.015;

      const g = ctx.createLinearGradient(lx, ly, lx, botY);
      if (isCrimson) {
        const hi = f > 0.6 ? "254, 175, 150" : "220, 68, 56";
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.16, `rgba(${hi}, ${(peakAlpha * 0.68).toFixed(4)})`);
        g.addColorStop(0.32, `rgba(${hi}, ${peakAlpha.toFixed(4)})`);
        g.addColorStop(0.64, `rgba(217, 119, 6, ${midAlpha.toFixed(4)})`);
        g.addColorStop(0.88, `rgba(217, 119, 6, ${(midAlpha * 0.25).toFixed(4)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        const hi = f > 0.6 ? "255, 251, 228" : "255, 241, 194";
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.16, `rgba(${hi}, ${(peakAlpha * 0.70).toFixed(4)})`);
        g.addColorStop(0.32, `rgba(${hi}, ${peakAlpha.toFixed(4)})`);
        g.addColorStop(0.64, `rgba(232, 186, 82, ${midAlpha.toFixed(4)})`);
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

    // Subtle organic breathing god-ray shimmer streaks inside the cone (4-layer Gaussian lateral feathering -> ZERO crisp triangle seams!)
    for (let r = 0; r < 3; r++) {
      const rayOffset = (r - 1) * 0.24 + Math.sin(opts.tSec * (0.42 + r * 0.11) + r * 2.1) * 0.05;
      const rayHalfBot = spreadBot * 0.18;
      const rayCenterBot = lx + spreadBot * rayOffset;
      const baseRayAlpha = 0.036 + 0.014 * (0.5 + 0.5 * Math.sin(opts.tSec * 0.85 + r * 1.9));
      for (let rb = 0; rb < 4; rb++) {
        const u = rb / 3;
        const wMul = 1.45 - u * 0.95;
        const ra = baseRayAlpha * (0.18 + 0.26 * u);
        const rg = ctx.createLinearGradient(lx, ly, rayCenterBot, gy + 85);
        rg.addColorStop(0, "rgba(0,0,0,0)");
        rg.addColorStop(0.24, isCrimson ? `rgba(254, 190, 165, ${ra.toFixed(4)})` : `rgba(255, 250, 224, ${ra.toFixed(4)})`);
        rg.addColorStop(0.72, isCrimson ? `rgba(239, 110, 82, ${(ra * 0.35).toFixed(4)})` : `rgba(244, 206, 118, ${(ra * 0.35).toFixed(4)})`);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(lx - 4 * wMul, ly);
        ctx.lineTo(lx + 4 * wMul, ly);
        ctx.lineTo(rayCenterBot + rayHalfBot * wMul, gy + 85);
        ctx.lineTo(rayCenterBot - rayHalfBot * wMul, gy + 85);
        ctx.closePath();
        ctx.fill();
      }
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
  // Softly feathered dark mirror floor beneath mist (transparent top feather eliminates the hard horizontal floor stripe!)
  const featherTop = groundY - 42;
  const baseGrad = ctx.createLinearGradient(0, featherTop, 0, H);
  baseGrad.addColorStop(0, "rgba(18, 22, 34, 0)");
  baseGrad.addColorStop(0.05, "rgba(18, 22, 34, 0.42)");
  baseGrad.addColorStop(0.11, "rgba(15, 19, 30, 0.88)");
  baseGrad.addColorStop(0.20, "#0C101A");
  baseGrad.addColorStop(0.55, "#070A10");
  baseGrad.addColorStop(1, "#040509");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, featherTop, W, H - featherTop);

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

    // Crisp glowing fracture edge highlight clipped strictly INSIDE the rounded speech bubble (0% protruding lines, C2 onset!)
    const seamRaw = clamp01((crackP - 0.02) / 0.12);
    const seamGlowAlpha = seamRaw * seamRaw * seamRaw * (seamRaw * (seamRaw * 6 - 15) + 10);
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

  // Bright crack flash glow with smooth C2 onset envelope (0% pop at crackP=0.08)
  const flashEnv = clamp01((crackP - 0.04) / 0.16);
  const flashSmooth = flashEnv * flashEnv * flashEnv * (flashEnv * (flashEnv * 6 - 15) + 10);
  if (flashSmooth > 0.005) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const flashR = 24 + 168 * crackP;
    const flash = ctx.createRadialGradient(cx, cy, 6, cx, cy, flashR);
    flash.addColorStop(0, `rgba(255, 250, 224, ${(0.76 * flashSmooth).toFixed(3)})`);
    flash.addColorStop(0.42, `rgba(247, 210, 118, ${(0.34 * flashSmooth).toFixed(3)})`);
    flash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(cx, cy, flashR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHalf(-1);
  drawHalf(1);

  // Flying faceted brushed-gold fracture shards (preserves active camera transform via save/restore!)
  const shardIn = clamp01((crackP - 0.08) / 0.14);
  const shardEnv = shardIn * shardIn * shardIn * (shardIn * (shardIn * 6 - 15) + 10);
  if (shardEnv > 0.005) {
    for (let s = 0; s < 12; s++) {
      const side = s % 2 === 0 ? -1 : 1;
      const ang = side * (0.28 + (s % 4) * 0.26);
      const dist = crackP * (48 + (s % 3) * 46);
      const sx = cx + Math.sin(ang) * dist;
      const sy = cy - 92 + s * 20 + crackP * crackP * 92;
      const shardA = shardEnv * clamp01(1 - crackP * 0.52);
      const sw = 7 + (s % 3) * 3.2;
      const sh = 4.5 + (s % 2) * 2.5;
      ctx.save();
      ctx.globalAlpha *= shardA;
      ctx.translate(sx, sy);
      ctx.rotate(tSec * (2.2 + (s % 3) * 0.5) * side + s * 1.1);
      ctx.fillStyle = s % 3 === 0 ? "#FFF7CC" : "#F5CA5C";
      ctx.beginPath();
      ctx.moveTo(-sw, 0);
      ctx.lineTo(-sw * 0.15, -sh);
      ctx.lineTo(sw, -sh * 0.2);
      ctx.lineTo(sw * 0.25, sh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 253, 240, 0.72)";
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();
    }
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
        angle: a + Math.PI / 2,
        frictionAir: 0.015,
      });
    });
    Matter.Composite.add(engine.world, topLinks);

    cachedGoldCircleChain = [];
    const totalF = 300;
    const snapF = 44;
    const rng = mulberry32(0x71cc44);
    const initLinks = topLinks.map((b) => ({ x: b.position.x, y: b.position.y, angle: b.angle }));
    for (let f = 0; f < totalF; f++) {
      if (f === snapF) {
        topLinks.forEach((b, i) => {
          Matter.Body.setVelocity(b, {
            x: (i === 1 ? 6.5 : i === 2 ? -6.5 : (rng() - 0.5) * 4),
            y: -6.5 - rng() * 4.5,
          });
          Matter.Body.setAngularVelocity(b, (i % 2 === 0 ? 1 : -1) * 0.28);
        });
      }
      if (f >= snapF) {
        Matter.Engine.update(engine, 1000 / 60);
      }
      // C2 smooth burst ignition over 6 frames at snapF -> zero 1-frame flash spike!
      const uAtk = f < snapF ? 0 : clamp01((f - snapF) / 6);
      const smoothAtk = uAtk * uAtk * uAtk * (uAtk * (uAtk * 6 - 15) + 10);
      const burstVal =
        f < snapF
          ? 0.15
          : f < snapF + 6
            ? lerp(0.15, 1.0, smoothAtk)
            : clamp01(1 - (f - (snapF + 6)) / 52);
      cachedGoldCircleChain.push({
        snappedLinks: topLinks.map((b, i) => ({
          x: f < snapF ? initLinks[i].x : b.position.x,
          y: f < snapF ? initLinks[i].y : b.position.y,
          angle: f < snapF ? initLinks[i].angle : b.angle,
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

  // Starburst blaze at break point (top crown) with tapered optical lens-flare spikes
  const bx = cx;
  const by = cy - ringR - 12;
  const burstScale = 0.65 + sample.burst * 0.95 + Math.sin(tSec * 3.1) * 0.08;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const bGlow = ctx.createRadialGradient(bx, by, 4, bx, by, 215 * burstScale);
  bGlow.addColorStop(0, "rgba(255, 254, 240, 0.98)");
  bGlow.addColorStop(0.25, "rgba(250, 214, 120, 0.56)");
  bGlow.addColorStop(0.62, "rgba(232, 174, 62, 0.16)");
  bGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bGlow;
  ctx.beginPath();
  ctx.arc(bx, by, 215 * burstScale, 0, Math.PI * 2);
  ctx.fill();

  for (let r = 0; r < 18; r++) {
    const a = (r / 18) * Math.PI * 2 + tSec * 0.12;
    const isMajor = r % 2 === 0;
    const len = (isMajor ? 124 : 72) * burstScale;
    const halfBaseW = (isMajor ? 3.4 : 1.9) * burstScale;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const nx = -sinA;
    const ny = cosA;
    const ex = bx + cosA * len;
    const ey = by + sinA * len;
    const fg = ctx.createLinearGradient(bx, by, ex, ey);
    fg.addColorStop(0, "rgba(255, 254, 240, 0.86)");
    fg.addColorStop(0.38, "rgba(250, 222, 146, 0.34)");
    fg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(bx + nx * halfBaseW, by + ny * halfBaseW);
    ctx.lineTo(ex, ey);
    ctx.lineTo(bx - nx * halfBaseW, by - ny * halfBaseW);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const drawGoldLink = (lx: number, ly: number, ang: number, alpha = 1, depthShade = 1) => {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(lx, ly);
    ctx.rotate(ang);

    // 1. Deep bronze underside shadow bevel for genuine 3D metallic thickness
    ctx.strokeStyle = depthShade > 0.5 ? "#5A380E" : "#3E2608";
    ctx.lineWidth = 14.5;
    ctx.beginPath();
    ctx.roundRect(-27, -9.5, 54, 22, 11);
    ctx.stroke();

    // 2. Sculpted brushed-gold metallic link body
    ctx.strokeStyle = createBrushedGoldGradient(ctx, -30, -14, 30, 14);
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.roundRect(-27, -11, 54, 22, 11);
    ctx.stroke();

    // 3. Inner recessed dark groove for tubular torus illusion
    ctx.strokeStyle = "rgba(88, 52, 12, 0.55)";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-24.5, -8.5, 49, 17, 8.5);
    ctx.stroke();

    // 4. Crisp top-lit champagne specular highlight rim
    ctx.strokeStyle = depthShade > 0.5 ? "rgba(255, 253, 232, 0.92)" : "rgba(255, 244, 198, 0.62)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-27, -12, 54, 21, 10.5);
    ctx.stroke();
    ctx.restore();
  };

  // Stationary unbroken bottom/side links (indices 2..14) with alternating interlocking depth shading
  for (let i = 2; i <= 14; i++) {
    const a = -Math.PI / 2 + (i / total) * Math.PI * 2;
    drawGoldLink(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, a + Math.PI / 2, 1, i % 2);
  }

  // `matter-js` snapping crown links (0, 1, 15) offset relative to `(cx, cy)`
  for (let idx = 0; idx < sample.snappedLinks.length; idx++) {
    const sl = sample.snappedLinks[idx];
    drawGoldLink(cx + (sl.x - 540), cy + (sl.y - 860), sl.angle, sl.alpha, idx % 2);
  }

  // Radiating micro-sparkle golden fracture embers bursting from the breaking crown
  if (sample.burst > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let sp = 0; sp < 14; sp++) {
      const spU = (((tSec * 0.85 + sp * 0.13) % 1) + 1) % 1;
      const spAng = -Math.PI * 0.92 + (sp / 13) * Math.PI * 0.84 + Math.sin(sp * 3.1) * 0.16;
      const spDist = 26 + spU * (115 + (sp % 3) * 38) * (0.7 + sample.burst * 0.6);
      const sx = bx + Math.cos(spAng) * spDist;
      const sy = by + Math.sin(spAng) * spDist + spU * spU * 42;
      const env = Math.sin(spU * Math.PI);
      const sa = env * env * Math.min(1, sample.burst * 1.15) * 0.88;
      if (sa <= 0.02) continue;
      const sr = (1.6 + (sp % 3) * 0.9) * env;
      ctx.fillStyle = `rgba(255, 248, 206, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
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
    // Soft grounded shadow & golden blessing halo
    const gSh = ctx.createRadialGradient(cx + 8, targetY + 8, 12, cx + 8, targetY + 8, 175);
    gSh.addColorStop(0, "rgba(0, 0, 0, 0.62)");
    gSh.addColorStop(0.65, "rgba(0, 0, 0, 0.22)");
    gSh.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gSh;
    ctx.beginPath();
    ctx.ellipse(cx + 8, targetY + 8, 170, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted arched limestone-gold headstone stele with recessed inner arch panel
    const steleG = ctx.createLinearGradient(cx - 118, targetY - 84, cx - 78, targetY + 12);
    steleG.addColorStop(0, "#FCE29E");
    steleG.addColorStop(0.45, "#C9963B");
    steleG.addColorStop(1, "#6C4A19");
    ctx.fillStyle = steleG;
    ctx.beginPath();
    ctx.roundRect(cx - 116, targetY - 82, 36, 94, [18, 18, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 249, 224, 0.72)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = "rgba(74, 46, 14, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cx - 110, targetY - 74, 24, 72, [12, 12, 3, 3]);
    ctx.stroke();

    // Sculpted layered grave mound catching soft spotlight from above
    const moundG = ctx.createRadialGradient(cx + 15, targetY - 22, 10, cx + 15, targetY + 10, 142);
    moundG.addColorStop(0, "#FCE5A6");
    moundG.addColorStop(0.5, "#BA8834");
    moundG.addColorStop(1, "#5C3D14");
    ctx.fillStyle = moundG;
    ctx.beginPath();
    ctx.ellipse(cx + 15, targetY + 4, 130, 35, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 246, 206, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx + 15, targetY + 4, 130, 35, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
  } else if (targetMode === "mushaf") {
    ctx.save();
    ctx.translate(cx, targetY - 12);

    // Upward soft golden blessing glow radiating from the open pages
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const mBreath = 0.85 + 0.15 * Math.sin(tSec * 2.1);
    const mGlow = ctx.createRadialGradient(0, -34, 12, 0, -48, 215);
    mGlow.addColorStop(0, `rgba(255, 248, 214, ${(0.42 * mBreath).toFixed(3)})`);
    mGlow.addColorStop(0.45, `rgba(245, 199, 107, ${(0.18 * mBreath).toFixed(3)})`);
    mGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mGlow;
    ctx.fillRect(-215, -260, 430, 340);
    ctx.restore();

    // Grounded contact shadow on mist floor
    const mSh = ctx.createRadialGradient(0, 16, 12, 0, 16, 165);
    mSh.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    mSh.addColorStop(0.65, "rgba(0, 0, 0, 0.25)");
    mSh.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = mSh;
    ctx.beginPath();
    ctx.ellipse(0, 16, 160, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich embossed leather & brushed-gold outer book cover
    ctx.fillStyle = "#3E2212";
    ctx.strokeStyle = "#E5B454";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(-72, -12, -148, -6);
    ctx.lineTo(-128, -72);
    ctx.quadraticCurveTo(-62, -76, 0, -44);
    ctx.quadraticCurveTo(62, -76, 128, -72);
    ctx.lineTo(148, -6);
    ctx.quadraticCurveTo(72, -12, 0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Layered fanned parchment page stack thickness beneath top pages
    ctx.fillStyle = "#D4BC88";
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.quadraticCurveTo(-68, -16, -140, -10);
    ctx.lineTo(-136, -16);
    ctx.quadraticCurveTo(-68, -22, 0, 4);
    ctx.quadraticCurveTo(68, -22, 136, -16);
    ctx.lineTo(140, -10);
    ctx.quadraticCurveTo(68, -16, 0, 9);
    ctx.closePath();
    ctx.fill();

    // Left & right illuminated ivory-gold open pages with spine valley crease shading
    for (const dir of [-1, 1] as const) {
      const pageG = ctx.createLinearGradient(0, -40, dir * 136, -40);
      pageG.addColorStop(0, "#B89352");
      pageG.addColorStop(0.14, "#F5E4B8");
      pageG.addColorStop(0.55, "#FFF9E6");
      pageG.addColorStop(1, "#E8CE90");
      ctx.fillStyle = pageG;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(dir * 66, -24, dir * 136, -16);
      ctx.lineTo(dir * 120, -76);
      ctx.quadraticCurveTo(dir * 58, -80, 0, -48);
      ctx.closePath();
      ctx.fill();

      // Delicate golden illuminated frame border & abstract calligraphic lines
      ctx.strokeStyle = "rgba(184, 134, 42, 0.52)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dir * 14, -8);
      ctx.quadraticCurveTo(dir * 66, -26, dir * 122, -21);
      ctx.lineTo(dir * 109, -68);
      ctx.quadraticCurveTo(dir * 58, -71, dir * 14, -46);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = "rgba(122, 82, 26, 0.34)";
      ctx.lineWidth = 1.5;
      for (let ln = 0; ln < 4; ln++) {
        const ly = -56 + ln * 10;
        const inset = ln * 2.5;
        ctx.beginPath();
        ctx.moveTo(dir * (24 + inset), ly + 8);
        ctx.quadraticCurveTo(dir * 66, ly - 5, dir * (104 - inset), ly + 4);
        ctx.stroke();
      }
    }

    // Center spine shadow valley
    const spineG = ctx.createLinearGradient(-12, -30, 12, -30);
    spineG.addColorStop(0, "rgba(0,0,0,0)");
    spineG.addColorStop(0.5, "rgba(62, 34, 18, 0.42)");
    spineG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spineG;
    ctx.fillRect(-12, -52, 24, 58);

    // Subtle bookmark silk ribbon draping over bottom spine
    ctx.strokeStyle = "#D49B38";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(8, 16, 16, 22);
    ctx.stroke();
    ctx.restore();
  }

  // Soft curved golden constellation arc delicately connecting the numbered orbs
  ctx.save();
  ctx.strokeStyle = `rgba(245, 199, 107, ${(0.22 * clamp01(p * 1.4)).toFixed(3)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let s = 0; s <= 24; s++) {
    const af = (s / 24 - 0.5) * 2;
    const ax = cx + af * arcRadiusX;
    const ay = arcBaseY + Math.pow(af, 2) * arcArchLift;
    if (s === 0) ctx.moveTo(ax, ay);
    else ctx.lineTo(ax, ay);
  }
  ctx.stroke();
  ctx.restore();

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

    // Outer orb bloom + sculpted jewelled gold bezel with glossy inner depth
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const og = ctx.createRadialGradient(ox, oy, 8, ox, oy, 50 * appear);
    og.addColorStop(0, "rgba(255, 248, 208, 0.85)");
    og.addColorStop(0.42, "rgba(245, 199, 107, 0.42)");
    og.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(ox, oy, 50 * appear, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const rOrb = 24 * appear;
    const orbCoreG = ctx.createRadialGradient(ox - rOrb * 0.28, oy - rOrb * 0.32, 2, ox, oy, rOrb);
    orbCoreG.addColorStop(0, "#2B344D");
    orbCoreG.addColorStop(0.6, "#141928");
    orbCoreG.addColorStop(1, "#090C14");
    ctx.fillStyle = orbCoreG;
    ctx.strokeStyle = createBrushedGoldGradient(ctx, ox - rOrb, oy - rOrb, ox + rOrb, oy + rOrb);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ox, oy, rOrb, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner recessed gold ring + glass specular crescent highlight
    ctx.strokeStyle = "rgba(255, 244, 196, 0.36)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(ox, oy, rOrb * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 254, 242, 0.42)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ox, oy, rOrb * 0.68, -Math.PI * 0.82, -Math.PI * 0.22);
    ctx.stroke();

    ctx.fillStyle = "#FFF9DE";
    ctx.font = `900 ${Math.round(21 * appear)}px "SalafiDisplay", "DejaVu Sans", sans-serif`;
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

  // Warm charcoal -> molten bronze/amber -> sunlit gold ramp (ZERO muddy teal/cyan OKLCH shortest-arc shift!)
  const samplePurificationHex = (k: number): string => {
    const ck = clamp01(k);
    return ck < 0.45
      ? oklchMixHex("#221918", "#9A5B1F", ck / 0.45)
      : oklchMixHex("#9A5B1F", "#FCE28E", (ck - 0.45) / 0.55);
  };

  // Draw swirling ribbon + soft golden screen aura + dark-to-gold particles with continuous 3D depth shading
  ctx.save();
  ctx.lineCap = "round";
  const segCount = fullSteps + (fracTip > 0.01 && fullSteps < steps ? 1 : 0);
  for (let i = 0; i < segCount; i++) {
    const isTip = i === fullSteps;
    const u = i / steps; // 0 (bottom dark charcoal smoke) -> 1 (top pure luminous gold)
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
    const goldProgress = clamp01((midU - 0.16) / 0.64);
    const col = samplePurificationHex(goldProgress);
    const tipFade = isTip ? fracTip : 1;
    const ribEnv = 0.35 + 0.65 * Math.sin(midU * Math.PI);

    // 1. Soft screen-blended golden outer aura blooming on the upper purified half
    if (goldProgress > 0.12) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = col;
      ctx.globalAlpha = goldProgress * (0.14 + 0.24 * depth01) * ribEnv * tipFade;
      ctx.lineWidth = 14 + depth01 * 12;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Sculpted core ribbon stroke
    ctx.strokeStyle = col;
    ctx.globalAlpha = (0.34 + 0.58 * depth01) * ribEnv * tipFade;
    ctx.lineWidth = 5.0 + depth01 * (3.8 + (1 - midU) * 6.8);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // 3. Hot ivory highlight filament running down the front-facing golden turns
    if (goldProgress > 0.35 && depth01 > 0.45) {
      ctx.strokeStyle = "#FFFBE6";
      ctx.globalAlpha = (goldProgress - 0.35) * (depth01 - 0.45) * 1.45 * ribEnv * tipFade;
      ctx.lineWidth = 1.6 + depth01 * 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Floating warm charcoal smoke dots below transitioning smoothly to sparkling 4-point gold stars above!
    if (i % 4 === 0 && !isTip) {
      const goldMix = clamp01((u - 0.24) / 0.32);
      const px = x1 + Math.sin(tSec * 2.5 + i) * 11;
      const py = y1 - 8;
      ctx.fillStyle = samplePurificationHex(goldMix);
      ctx.globalAlpha = (0.62 + 0.26 * goldMix) * (0.55 + 0.45 * depth01);
      const pr = 5.4 - 2.4 * goldMix;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      if (goldMix > 0.55 && i % 8 === 0) {
        const tw = 0.55 + 0.45 * Math.sin(tSec * 4.2 + i * 1.3);
        const slen = (5.5 + (i % 3) * 2.2) * goldMix * tw;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.strokeStyle = "#FFFDF2";
        ctx.globalAlpha = 0.72 * goldMix * tw * (0.5 + 0.5 * depth01);
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(px - slen, py);
        ctx.lineTo(px + slen, py);
        ctx.moveTo(px, py - slen);
        ctx.lineTo(px, py + slen);
        ctx.stroke();
        ctx.restore();
      }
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
    const rawLit = clamp01((p - i * 0.14) / 0.24);
    // C2 quintic smootherstep glow & alpha (eliminates binary lit > 0.5 shadow pop!)
    const lit = rawLit * rawLit * rawLit * (rawLit * (rawLit * 6 - 15) + 10);
    const h = 88 + (i % 2) * 28;

    ctx.save();
    ctx.globalAlpha = 0.28 + 0.72 * lit;

    // Soft screen aura blooming smoothly around activated pillar
    if (lit > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const auraR = 52 + h * 0.42;
      const aura = ctx.createRadialGradient(px, py, 8, px, py, auraR);
      aura.addColorStop(0, `rgba(255, 236, 168, ${(0.34 * lit).toFixed(3)})`);
      aura.addColorStop(0.55, `rgba(245, 178, 52, ${(0.12 * lit).toFixed(3)})`);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.shadowColor = `rgba(251, 191, 36, ${(0.52 * lit).toFixed(3)})`;
    ctx.shadowBlur = 6 + 14 * lit;
    ctx.fillStyle = createBrushedGoldGradient(ctx, px - 22, py - h / 2, px + 22, py + h / 2);
    ctx.beginPath();
    ctx.roundRect(px - 22, py - h / 2, 44, h, 20);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Crisp specular edge bevel & vertical brushed-metal highlight streak
    ctx.strokeStyle = `rgba(255, 250, 224, ${(0.35 + 0.48 * lit).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const specG = ctx.createLinearGradient(px - 10, py - h / 2 + 10, px - 10, py + h / 2 - 10);
    specG.addColorStop(0, "rgba(255, 254, 240, 0.48)");
    specG.addColorStop(0.45, "rgba(255, 250, 220, 0.14)");
    specG.addColorStop(1, "rgba(255, 250, 220, 0)");
    ctx.fillStyle = specG;
    ctx.beginPath();
    ctx.roundRect(px - 14, py - h / 2 + 8, 9, h - 18, 4.5);
    ctx.fill();

    // Number circle badge with subtle inner metallic ring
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
 * 10-layer Gaussian-feathered diagonal moonlight shaft onto fringed crimson prayer rug, and gentle rising glowing particle!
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

  // Tall right window frame with Islamic pointed-arch top & mullions (`x = 710..995` stays visible even under camera zoom!)
  const winX = 710;
  const winY = 415;
  const winW = 285;
  const winH = 420;
  const archSpringY = winY + 110;
  const sky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  sky.addColorStop(0, "#071436");
  sky.addColorStop(0.55, "#11285B");
  sky.addColorStop(1, "#1D3F82");

  // Outer stone recess shadow framing the arched window
  ctx.save();
  ctx.fillStyle = "rgba(3, 6, 14, 0.56)";
  ctx.beginPath();
  ctx.moveTo(winX - 16, winY + winH + 8);
  ctx.lineTo(winX - 16, archSpringY);
  ctx.quadraticCurveTo(winX - 16, winY + 14, winX + winW * 0.5, winY - 12);
  ctx.quadraticCurveTo(winX + winW + 16, winY + 14, winX + winW + 16, archSpringY);
  ctx.lineTo(winX + winW + 16, winY + winH + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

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

  // Gently twinkling stars inside night window
  for (let s = 0; s < 16; s++) {
    const sx = winX + 22 + ((s * 67) % (winW - 44));
    const sy = winY + 26 + ((s * 53) % (winH - 110));
    const tw = 0.42 + 0.48 * (0.5 + 0.5 * Math.sin(tSec * (1.3 + (s % 4) * 0.45) + s * 1.9));
    ctx.fillStyle = `rgba(248, 250, 252, ${tw.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s % 4 === 0 ? 2.1 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous breathing full moon safely framed inside left-center of window
  const moonBreath = 1 + 0.04 * Math.sin(tSec * 0.9);
  const mx = winX + 124;
  const my = winY + 132;
  const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 128 * moonBreath);
  mg.addColorStop(0, "rgba(248, 252, 255, 0.96)");
  mg.addColorStop(0.28, "rgba(186, 230, 253, 0.42)");
  mg.addColorStop(0.62, "rgba(147, 197, 253, 0.14)");
  mg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 128 * moonBreath, 0, Math.PI * 2);
  ctx.fill();

  const moonBody = ctx.createRadialGradient(mx - 8, my - 8, 3, mx, my, 33);
  moonBody.addColorStop(0, "#FFFFFF");
  moonBody.addColorStop(0.7, "#F1F5F9");
  moonBody.addColorStop(1, "#CBD5E1");
  ctx.fillStyle = moonBody;
  ctx.beginPath();
  ctx.arc(mx, my, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Outer arch casing + window mullions + luminous moonlit sill highlight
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

  ctx.fillStyle = "rgba(191, 219, 254, 0.44)";
  ctx.fillRect(winX - 8, winY + winH - 2, winW + 16, 6);
  ctx.restore();

  // 18-layer Gaussian-feathered volumetric diagonal moonlight shaft anchored strictly to the window opening
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const moonShaftSteps = 18;
  const shaftBreath = 0.94 + 0.06 * Math.sin(tSec * 0.85);
  for (let si = 0; si < moonShaftSteps; si++) {
    const f = si / (moonShaftSteps - 1); // 0 = widest soft outer scatter, 1 = tight silver core
    const padTop = (1 - f) * 44;
    const padBot = (1 - f) * 155;
    const topY0 = winY + 72 - padTop * 0.45;
    const topY1 = winY + winH - (1 - f) * 6;
    const botX0 = 255 - padBot;
    const botX1 = 685 + padBot;
    const botY = groundY + 46 + (1 - f) * 24;
    const peakA = (0.0085 + f * 0.0135) * shaftBreath;
    const midA = (0.0045 + f * 0.0068) * shaftBreath;

    const beam = ctx.createLinearGradient(winX + 12, winY + 130, 465, botY);
    beam.addColorStop(0, "rgba(191, 219, 254, 0)");
    beam.addColorStop(0.14, `rgba(219, 234, 254, ${(peakA * 0.85).toFixed(4)})`);
    beam.addColorStop(0.32, `rgba(191, 219, 254, ${peakA.toFixed(4)})`);
    beam.addColorStop(0.68, `rgba(148, 197, 255, ${midA.toFixed(4)})`);
    beam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(winX + 8, topY0);
    ctx.lineTo(winX + 8, topY1);
    ctx.lineTo(botX1, botY);
    ctx.lineTo(botX0, botY);
    ctx.closePath();
    ctx.fill();
  }

  // 14 gently drifting silver moon-dust motes suspended inside the diagonal moonlight shaft
  for (let dm = 0; dm < 14; dm++) {
    const u = (dm + 0.5) / 14;
    const along = (((u + tSec * (0.025 + (dm % 3) * 0.008)) % 1) + 1) % 1;
    const cross = Math.sin(tSec * (0.55 + (dm % 4) * 0.14) + dm * 2.1) * 0.42;
    const sx0 = winX - 10;
    const sy0 = winY + 115 + (0.5 + cross) * (winH - 130);
    const ex = 485 + cross * 260;
    const ey = groundY + 6;
    const dx = sx0 + (ex - sx0) * along;
    const dy = sy0 + (ey - sy0) * along;
    const edgeSin = Math.sin(along * Math.PI);
    const ma = 0.48 * edgeSin * edgeSin * (0.65 + 0.35 * Math.sin(tSec * 1.9 + dm * 1.5));
    if (ma < 0.01) continue;
    const mr = dm % 3 === 0 ? 2.1 : 1.3;
    ctx.fillStyle = `rgba(224, 242, 254, ${ma.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Elliptical moonlight pool on floor beneath beam
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(520, groundY + 18);
  ctx.scale(1, 0.26);
  const mPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 290);
  mPool.addColorStop(0, "rgba(219, 234, 254, 0.26)");
  mPool.addColorStop(0.45, "rgba(186, 230, 253, 0.12)");
  mPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mPool;
  ctx.beginPath();
  ctx.arc(0, 0, 290, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft shadow under fringed prayer rug + crimson-gold седжаде with woven mihrab border & golden fringe tassels
  ctx.save();
  const rugSh = ctx.createRadialGradient(542, groundY + 14, 18, 542, groundY + 14, 180);
  rugSh.addColorStop(0, "rgba(2,4,10,0.68)");
  rugSh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rugSh;
  ctx.beginPath();
  ctx.ellipse(542, groundY + 14, 172, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  const rugGrad = ctx.createLinearGradient(408, groundY - 4, 678, groundY + 18);
  rugGrad.addColorStop(0, "#3D1014");
  rugGrad.addColorStop(0.55, "#601B20");
  rugGrad.addColorStop(1, "#481418");
  ctx.fillStyle = rugGrad;
  ctx.strokeStyle = "#C9963D";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(408, groundY + 17);
  ctx.lineTo(678, groundY + 17);
  ctx.lineTo(652, groundY - 5);
  ctx.lineTo(434, groundY - 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner woven gold mihrab frame trim inside prayer rug
  ctx.strokeStyle = "rgba(245, 206, 118, 0.45)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(426, groundY + 12);
  ctx.lineTo(660, groundY + 12);
  ctx.lineTo(640, groundY - 1);
  ctx.lineTo(446, groundY - 1);
  ctx.closePath();
  ctx.stroke();

  // Delicate golden fringe tassels along left & right edges of prayer rug
  ctx.strokeStyle = "rgba(232, 194, 114, 0.62)";
  ctx.lineWidth = 1.2;
  for (let tf = 0; tf < 6; tf++) {
    const f = tf / 5;
    const ly = lerp(groundY - 3, groundY + 15, f);
    const lx = lerp(434, 408, f);
    const rx = lerp(652, 678, f);
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx - 9, ly + 1);
    ctx.moveTo(rx, ly);
    ctx.lineTo(rx + 9, ly + 1);
    ctx.stroke();
  }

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

  // Carved recessed emerald door panels, subtle 8-point brass rosettes & center seam inside doorway
  for (const side of [-1, 1]) {
    const px = side === -1 ? cx - doorW * 0.41 : cx + doorW * 0.06;
    const pw = doorW * 0.35;
    for (const [py, ph] of [
      [archTopY + 148, doorH * 0.34],
      [archTopY + 148 + doorH * 0.38, doorH * 0.28],
    ]) {
      ctx.fillStyle = "rgba(7, 24, 17, 0.22)";
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = "rgba(250, 214, 118, 0.24)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(px, py, pw, ph);
    }
    const rCx = px + pw * 0.5;
    const rCy = archTopY + 148 + doorH * 0.17;
    ctx.save();
    ctx.translate(rCx, rCy);
    ctx.strokeStyle = "rgba(250, 214, 118, 0.26)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-14, -14, 28, 28);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-14, -14, 28, 28);
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(250, 214, 118, 0.22)";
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
 * sculpted swinging brass chandeliers framing the title cleanly, 8-layer feathered doorway floor spill,
 * and backlit cloaked congregation silhouettes framing the far left & right.
 */
export function drawSabrGrandIlluminatedArchway(
  ctx: any,
  cx: number,
  groundY: number,
  tSec: number,
): void {
  const hall = ctx.createLinearGradient(0, 0, 0, groundY);
  hall.addColorStop(0, "#0D090A");
  hall.addColorStop(0.5, "#241815");
  hall.addColorStop(1, "#18100E");
  ctx.fillStyle = hall;
  ctx.fillRect(0, 0, W, H);

  // Warm ambient hall light bounce radiating from central archway onto dark walls
  const hallGlow = ctx.createRadialGradient(cx, groundY - 260, 40, cx, groundY - 260, 640);
  hallGlow.addColorStop(0, "rgba(255, 226, 152, 0.24)");
  hallGlow.addColorStop(0.45, "rgba(218, 162, 74, 0.08)");
  hallGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hallGlow;
  ctx.fillRect(0, 0, W, groundY + 12);

  // Polished dark marble floor with warm central reflection gradient
  const floorG = ctx.createLinearGradient(0, groundY, 0, H);
  floorG.addColorStop(0, "#1C1412");
  floorG.addColorStop(0.45, "#110C0B");
  floorG.addColorStop(1, "#070506");
  ctx.fillStyle = floorG;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Side recessed arches with double step moldings
  for (const sx of [165, W - 165]) {
    const nicheG = ctx.createLinearGradient(sx, groundY - 445, sx, groundY);
    nicheG.addColorStop(0, "#140E0D");
    nicheG.addColorStop(0.65, "#1D1513");
    nicheG.addColorStop(1, "#120D0C");
    ctx.fillStyle = nicheG;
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

    ctx.strokeStyle = "rgba(255, 224, 152, 0.10)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 104, groundY);
    ctx.lineTo(sx - 104, groundY - 254);
    ctx.quadraticCurveTo(sx - 104, groundY - 384, sx, groundY - 425);
    ctx.quadraticCurveTo(sx + 104, groundY - 384, sx + 104, groundY - 254);
    ctx.lineTo(sx + 104, groundY);
    ctx.stroke();
  }

  // Grand radiant central archway (`w=430, h=555`) + 28 gently breathing border bulbs via `svg-path-properties`
  const aw = 430;
  const ah = 555;
  const archTop = groundY - ah;
  const archD = `M ${cx - aw / 2} ${groundY} L ${cx - aw / 2} ${groundY - ah * 0.54} Q ${cx - aw / 2} ${archTop + 50} ${cx} ${archTop} Q ${cx + aw / 2} ${archTop + 50} ${cx + aw / 2} ${groundY - ah * 0.54} L ${cx + aw / 2} ${groundY}`;

  // Recessed stone arch frame surround
  ctx.fillStyle = "rgba(42, 29, 20, 0.82)";
  ctx.beginPath();
  ctx.moveTo(cx - aw / 2 - 18, groundY);
  ctx.lineTo(cx - aw / 2 - 18, groundY - ah * 0.54);
  ctx.quadraticCurveTo(cx - aw / 2 - 18, archTop + 40, cx, archTop - 16);
  ctx.quadraticCurveTo(cx + aw / 2 + 18, archTop + 40, cx + aw / 2 + 18, groundY - ah * 0.54);
  ctx.lineTo(cx + aw / 2 + 18, groundY);
  ctx.closePath();
  ctx.fill();

  const archPulse = 0.96 + 0.04 * Math.sin(tSec * 1.6);
  const archGlow = ctx.createRadialGradient(cx, groundY - ah * 0.42, 18, cx, groundY - ah * 0.42, 355 * archPulse);
  archGlow.addColorStop(0, "#FFFDF2");
  archGlow.addColorStop(0.32, "#F9E7B6");
  archGlow.addColorStop(0.68, "#C9A15E");
  archGlow.addColorStop(1, "#5C4327");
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
  ctx.globalCompositeOperation = "screen";
  for (let b = 0; b <= 26; b++) {
    const pt = props.getPointAtLength((b / 26) * len);
    const bulbBreath = 0.84 + 0.16 * Math.sin(tSec * 2.4 + b * 0.55);
    const bg = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 15 * bulbBreath);
    bg.addColorStop(0, `rgba(255, 252, 232, ${(0.92 * bulbBreath).toFixed(3)})`);
    bg.addColorStop(0.45, `rgba(251, 191, 36, ${(0.34 * bulbBreath).toFixed(3)})`);
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 15 * bulbBreath, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#FFFCEF";
  for (let b = 0; b <= 26; b++) {
    const pt = props.getPointAtLength((b / 26) * len);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 18-layer Gaussian-feathered doorway floor spill onto dark marble (eliminates hard horizontal & fan edges!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const archSpillSteps = 18;
  for (let si = 0; si < archSpillSteps; si++) {
    const f = si / (archSpillSteps - 1); // 0 = broad soft ambient spill, 1 = focused warm core
    const topHalfW = aw * (0.58 - f * 0.14);
    const botHalfW = aw * (1.32 - f * 0.56);
    const spillH = 390 - f * 130;
    const peakA = (0.011 + f * 0.015) * archPulse;
    const sg = ctx.createLinearGradient(cx, groundY - 6, cx, groundY + spillH);
    sg.addColorStop(0, `rgba(255, 244, 206, ${peakA.toFixed(4)})`);
    sg.addColorStop(0.42, `rgba(244, 202, 114, ${(peakA * 0.50).toFixed(4)})`);
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW, groundY - 4);
    ctx.lineTo(cx + topHalfW, groundY - 4);
    ctx.lineTo(cx + botHalfW, groundY + spillH);
    ctx.lineTo(cx - botHalfW, groundY + spillH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate swinging brass ring chandeliers positioned cleanly to frame top title (0% title collision!)
  const chands: Array<[number, number, number]> = [
    [122, 435, 1.0],
    [252, 515, 0.78],
    [828, 515, 0.78],
    [958, 435, 1.0],
  ];
  for (let ci = 0; ci < chands.length; ci++) {
    const [chX, chY, chScale] = chands[ci];
    const chainLen = chY - 180;
    const swayAng = Math.sin(tSec * 1.15 + ci * 1.45) * 0.017;
    const tipX = chX + Math.sin(swayAng) * chainLen;
    const tipY = 180 + Math.cos(swayAng) * chainLen;
    const flicker = 0.94 + 0.06 * Math.sin(tSec * 4.1 + ci * 1.8) + 0.025 * Math.sin(tSec * 6.9 + ci);

    ctx.save();
    // Braided hanging brass rod
    ctx.strokeStyle = "#7C5C2B";
    ctx.lineWidth = 2.4 * chScale;
    ctx.beginPath();
    ctx.moveTo(chX, 175);
    ctx.lineTo(tipX, tipY - 26 * chScale);
    ctx.stroke();

    // Warm screen halo
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const cg = ctx.createRadialGradient(tipX, tipY + 6 * chScale, 6, tipX, tipY + 6 * chScale, 118 * chScale * flicker);
    cg.addColorStop(0, `rgba(255, 248, 214, ${(0.56 * flicker).toFixed(3)})`);
    cg.addColorStop(0.35, `rgba(245, 194, 96, ${(0.24 * flicker).toFixed(3)})`);
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(tipX, tipY + 6 * chScale, 118 * chScale * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sculpted circular brass chandelier crown & 3 glowing amber glass candle cups
    ctx.translate(tipX, tipY - 26 * chScale);
    ctx.rotate(-swayAng * 1.3);
    ctx.scale(chScale, chScale);

    // Three suspension struts from apex ring to brass hoop
    ctx.strokeStyle = "#B8893D";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-28, 26);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 28);
    ctx.moveTo(0, 0);
    ctx.lineTo(28, 26);
    ctx.stroke();

    // Brass chandelier hoop rim
    const hoopG = ctx.createLinearGradient(-34, 24, 34, 24);
    hoopG.addColorStop(0, "#5C3D19");
    hoopG.addColorStop(0.5, "#F2C96B");
    hoopG.addColorStop(1, "#4E3214");
    ctx.fillStyle = hoopG;
    ctx.beginPath();
    ctx.roundRect(-34, 24, 68, 7, 3.5);
    ctx.fill();

    // Bottom tapered brass finial
    ctx.beginPath();
    ctx.moveTo(-10, 31);
    ctx.quadraticCurveTo(0, 46, 0, 46);
    ctx.quadraticCurveTo(0, 46, 10, 31);
    ctx.closePath();
    ctx.fill();

    // 3 glowing glass candle cups resting along the hoop
    for (const cupX of [-24, 0, 24]) {
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.roundRect(cupX - 5, 11, 10, 13, [4, 4, 2, 2]);
      ctx.fill();
      ctx.fillStyle = "#FFFDF2";
      ctx.beginPath();
      ctx.arc(cupX, 14, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Flanking cloaked congregation silhouettes on far left & right (0 faces, natural rounded shoulders + golden backlit archway rim!)
  for (let i = 0; i < 4; i++) {
    for (const dir of [-1, 1]) {
      const fx = dir === -1 ? 82 + i * 54 : W - 82 - i * 54;
      const fy = groundY + 26;
      const depthScale = 0.88 + i * 0.04;
      const innerDir = -dir; // faces toward central radiant archway

      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(depthScale, depthScale);

      // Soft ground contact shadow
      const fAo = ctx.createRadialGradient(0, 2, 3, 0, 2, 26);
      fAo.addColorStop(0, "rgba(0,0,0,0.55)");
      fAo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fAo;
      ctx.beginPath();
      ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draped modest thobe torso & sloped shoulders silhouette
      ctx.fillStyle = "#090708";
      ctx.beginPath();
      ctx.moveTo(-19, 0);
      ctx.quadraticCurveTo(-18, -56, -15, -78);
      ctx.quadraticCurveTo(-12, -92, 0, -93);
      ctx.quadraticCurveTo(12, -92, 15, -78);
      ctx.quadraticCurveTo(18, -56, 19, 0);
      ctx.closePath();
      ctx.fill();

      // Head + modest kufi silhouette
      ctx.beginPath();
      ctx.arc(0, -108, 12.5, 0, Math.PI * 2);
      ctx.fill();

      // Warm golden backlit rim edge along the archway-facing shoulder & crown
      const rimAlpha = 0.14 + i * 0.075;
      ctx.strokeStyle = `rgba(252, 224, 152, ${rimAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(innerDir * 14, -77);
      ctx.quadraticCurveTo(innerDir * 18, -48, innerDir * 19, -4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(
        0,
        -108,
        12.5,
        innerDir > 0 ? -Math.PI * 0.42 : Math.PI * 0.58,
        innerDir > 0 ? Math.PI * 0.42 : Math.PI * 1.42,
      );
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * `@sabr.stories4` Thumbnail 6 (100% Salafi Halal — 0 women):
 * Tall melting ivory candle in an antique brass saucer casting warm glow onto a growing sculpted golden-emerald sapling!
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
  const flamePulse = 0.94 + 0.06 * Math.sin(tSec * 5.2) + 0.03 * Math.cos(tSec * 8.7);

  // Soft obsidian horizon table surface beneath candle & sapling
  const surfaceG = ctx.createLinearGradient(0, groundY - 12, 0, H);
  surfaceG.addColorStop(0, "rgba(14, 16, 24, 0)");
  surfaceG.addColorStop(0.05, "rgba(16, 18, 28, 0.85)");
  surfaceG.addColorStop(0.35, "#0B0D14");
  surfaceG.addColorStop(1, "#040509");
  ctx.fillStyle = surfaceG;
  ctx.fillRect(0, groundY - 12, W, H - groundY + 12);

  // Warm ambient halo from candle flame + elliptical golden floor bounce pool
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const halo = ctx.createRadialGradient(candleX, topY - 22, 10, candleX, topY - 20, 440 * flamePulse);
  halo.addColorStop(0, `rgba(255, 250, 220, ${(0.78 * flamePulse).toFixed(3)})`);
  halo.addColorStop(0.24, `rgba(245, 178, 56, ${(0.32 * flamePulse).toFixed(3)})`);
  halo.addColorStop(0.62, `rgba(217, 119, 6, ${(0.09 * flamePulse).toFixed(3)})`);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 320, W, 1020);

  ctx.save();
  ctx.translate(cx + 12, groundY + 8);
  ctx.scale(1, 0.22);
  const floorBounce = ctx.createRadialGradient(0, 0, 14, 0, 0, 290 * flamePulse);
  floorBounce.addColorStop(0, `rgba(255, 226, 152, ${(0.34 * flamePulse).toFixed(3)})`);
  floorBounce.addColorStop(0.55, `rgba(232, 164, 58, ${(0.12 * flamePulse).toFixed(3)})`);
  floorBounce.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = floorBounce;
  ctx.beginPath();
  ctx.arc(0, 0, 290 * flamePulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Contact shadow & antique brushed-brass saucer holder grounding the candle
  const holderAo = ctx.createRadialGradient(candleX, groundY + 8, 8, candleX, groundY + 8, 68);
  holderAo.addColorStop(0, "rgba(0,0,0,0.65)");
  holderAo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = holderAo;
  ctx.beginPath();
  ctx.ellipse(candleX, groundY + 8, 68, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  const saucerG = ctx.createLinearGradient(candleX - 54, groundY, candleX + 54, groundY);
  saucerG.addColorStop(0, "#4F3416");
  saucerG.addColorStop(0.32, "#CFA046");
  saucerG.addColorStop(0.58, "#FCE5A2");
  saucerG.addColorStop(0.84, "#94651F");
  saucerG.addColorStop(1, "#3E2810");
  ctx.fillStyle = saucerG;
  ctx.beginPath();
  ctx.ellipse(candleX, groundY + 3, 52, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 246, 210, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Melting cylindrical wax body with warm subsurface translucent top glow
  const cGrad = ctx.createLinearGradient(candleX - 24, topY, candleX + 24, groundY);
  cGrad.addColorStop(0, "#FFFDF4");
  cGrad.addColorStop(0.24, "#FDECC8");
  cGrad.addColorStop(0.62, "#DFC49C");
  cGrad.addColorStop(1, "#7F6142");
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.roundRect(candleX - 24, topY, 48, candleH, [10, 10, 4, 4]);
  ctx.fill();

  // Warm cylindrical side shading & recessed molten wax rim
  const waxSide = ctx.createLinearGradient(candleX - 24, 0, candleX + 24, 0);
  waxSide.addColorStop(0, "rgba(74, 48, 26, 0.34)");
  waxSide.addColorStop(0.32, "rgba(255, 250, 234, 0.14)");
  waxSide.addColorStop(0.75, "rgba(255, 242, 204, 0.08)");
  waxSide.addColorStop(1, "rgba(56, 36, 18, 0.42)");
  ctx.fillStyle = waxSide;
  ctx.beginPath();
  ctx.roundRect(candleX - 24, topY, 48, candleH, [10, 10, 4, 4]);
  ctx.fill();

  ctx.fillStyle = "#FFF7DF";
  ctx.beginPath();
  ctx.ellipse(candleX, topY + 2, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft sculpted wax drip trails
  ctx.fillStyle = "#FFF8E7";
  ctx.beginPath();
  ctx.roundRect(candleX - 18, topY + 4, 8, 28 + melt * 22, 4);
  ctx.roundRect(candleX + 6, topY + 6, 7, 18 + melt * 16, 4);
  ctx.fill();

  // Wick
  ctx.strokeStyle = "#2A1F18";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(candleX, topY + 2);
  ctx.lineTo(candleX + flicker * 0.12, topY - 8);
  ctx.stroke();

  // Multi-layered tear-drop candle flame (warm outer amber tongue + electric ivory core + subtle blue wick base)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const outerF = ctx.createRadialGradient(candleX + flicker * 0.3, topY - 22, 2, candleX + flicker * 0.3, topY - 24, 34);
  outerF.addColorStop(0, "rgba(255, 252, 228, 0.96)");
  outerF.addColorStop(0.45, "rgba(251, 176, 45, 0.72)");
  outerF.addColorStop(1, "rgba(234, 88, 12, 0)");
  ctx.fillStyle = outerF;
  ctx.beginPath();
  ctx.moveTo(candleX, topY - 5);
  ctx.quadraticCurveTo(candleX - 17, topY - 24, candleX + flicker, topY - 54 * flamePulse);
  ctx.quadraticCurveTo(candleX + 17, topY - 24, candleX, topY - 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#FFFDF5";
  ctx.beginPath();
  ctx.moveTo(candleX, topY - 8);
  ctx.quadraticCurveTo(candleX - 8.5, topY - 21, candleX + flicker * 0.55, topY - 37 * flamePulse);
  ctx.quadraticCurveTo(candleX + 8.5, topY - 21, candleX, topY - 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(125, 211, 252, 0.42)";
  ctx.beginPath();
  ctx.ellipse(candleX, topY - 11, 4.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // 8 gently rising warm golden spark motes drifting upward from flame (C∞ sin² fade)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let em = 0; em < 8; em++) {
    const u = (((em / 8 + tSec * (0.22 + (em % 3) * 0.05)) % 1) + 1) % 1;
    const ex = candleX + Math.sin(tSec * 2.1 + em * 1.7) * (12 + u * 26);
    const ey = topY - 46 - u * 165;
    const env = Math.sin(u * Math.PI);
    const ea = 0.65 * env * env;
    if (ea < 0.01) continue;
    ctx.fillStyle = `rgba(255, 238, 174, ${ea.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, 1.4 + (1 - u) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Grounded fertile earth mound beneath the growing golden-emerald sapling
  const spX = cx + 108;
  const spGrow = easeOutCubic(p);
  const spH = lerp(88, 156, spGrow);
  const sway = Math.sin(tSec * 1.45) * 4.5 + Math.sin(tSec * 2.9 + 0.7) * 1.2;

  const moundG = ctx.createRadialGradient(spX - 10, groundY - 2, 4, spX, groundY + 4, 48);
  moundG.addColorStop(0, "#4B3A26");
  moundG.addColorStop(0.65, "#231B14");
  moundG.addColorStop(1, "rgba(12, 10, 10, 0)");
  ctx.fillStyle = moundG;
  ctx.beginPath();
  ctx.ellipse(spX, groundY + 2, 46, 13, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Graceful tapered curved botanical stem lit warm-gold on candle-facing left edge
  const tipX = spX + 4 + sway;
  const tipY = groundY - spH;
  const ctrlX = spX - 10 + sway * 0.4;
  const ctrlY = groundY - spH * 0.52;
  const stemG = ctx.createLinearGradient(spX, groundY, tipX, tipY);
  stemG.addColorStop(0, "#2F6F54");
  stemG.addColorStop(0.55, "#4E9F76");
  stemG.addColorStop(1, "#A7E6B6");
  ctx.strokeStyle = stemG;
  ctx.lineWidth = 5.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(spX, groundY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();

  // Sculpted pointed botanical leaves with central leaf veins & warm candlelight rim
  const drawBotanicalLeaf = (
    ox: number,
    oy: number,
    rot: number,
    len: number,
    wid: number,
    goldLit: number,
  ) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rot);
    const lg = ctx.createLinearGradient(0, -wid, len, wid);
    lg.addColorStop(0, goldLit > 0.5 ? "#FFF3B0" : "#86EFAC");
    lg.addColorStop(0.45, goldLit > 0.5 ? "#F6C85F" : "#34D399");
    lg.addColorStop(1, "#1F6F50");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.42, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.42, wid, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Warm candlelight highlight rim along upper leaf edge
    ctx.strokeStyle = `rgba(255, 248, 206, ${(0.35 + goldLit * 0.45).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(len * 0.42, -wid * 0.94, len * 0.94, 0);
    ctx.stroke();

    // Delicate central midrib vein
    ctx.strokeStyle = "rgba(255, 251, 224, 0.42)";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(len * 0.48, -wid * 0.08, len * 0.86, 0);
    ctx.stroke();
    ctx.restore();
  };

  const leafScale = 0.72 + 0.28 * spGrow;
  drawBotanicalLeaf(
    lerp(spX, tipX, 0.52),
    groundY - spH * 0.52,
    -2.55 + sway * 0.02,
    38 * leafScale,
    14 * leafScale,
    1.0,
  );
  drawBotanicalLeaf(
    lerp(spX, tipX, 0.68),
    groundY - spH * 0.68,
    -0.52 + sway * 0.02,
    36 * leafScale,
    13 * leafScale,
    0.55,
  );
  drawBotanicalLeaf(
    lerp(spX, tipX, 0.84),
    groundY - spH * 0.84,
    -2.35 + sway * 0.025,
    32 * leafScale,
    12 * leafScale,
    0.95,
  );
  drawBotanicalLeaf(
    tipX,
    tipY,
    -1.42 + sway * 0.03,
    30 * leafScale,
    11 * leafScale,
    0.88,
  );
}

/**
 * `@sabr.stories4` Thumbnail 7: Minimalist wet night asphalt highway + 2D side-profile white car +
 * 8-layer volumetric headlights + rippled wet reflections + diagonal tapered rain + luminous du'a dome!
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

  // Asphalt highway band with wet gradient + perspective sheen + dashed markings
  const road = ctx.createLinearGradient(0, groundY - 12, 0, groundY + 210);
  road.addColorStop(0, "#121822");
  road.addColorStop(0.45, "#1E2635");
  road.addColorStop(1, "#0A0E16");
  ctx.fillStyle = road;
  ctx.fillRect(0, groundY - 8, W, H - groundY + 8);

  ctx.fillStyle = "rgba(226, 232, 240, 0.30)";
  for (let d = 0; d < 7; d++) {
    ctx.fillRect(d * 175 + 28, groundY + 26, 92, 5.5);
  }

  // 3 Highway street lamps with amber glow + organic rippled wet-asphalt reflection bands (0% rectangular bars!)
  const lampXs = [155, 505, 895];
  for (let li = 0; li < lampXs.length; li++) {
    const lx = lampXs[li];
    const topY = groundY - 265;
    const lampBreath = 0.94 + 0.06 * Math.sin(tSec * 2.1 + li * 1.9);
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
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lg = ctx.createRadialGradient(lampHeadX, lampHeadY, 3, lampHeadX, lampHeadY, 86 * lampBreath);
    lg.addColorStop(0, `rgba(255, 248, 200, ${(0.88 * lampBreath).toFixed(3)})`);
    lg.addColorStop(0.32, `rgba(251, 191, 36, ${(0.28 * lampBreath).toFixed(3)})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lampHeadX, lampHeadY, 86 * lampBreath, 0, Math.PI * 2);
    ctx.fill();

    // Organic broken horizontal shimmer reflection bands on wet asphalt directly under each lamp
    for (let rb = 0; rb < 9; rb++) {
      const f = rb / 8;
      const ry = groundY + 6 + f * 112;
      const bandHalfW = 7 + f * 19 + Math.sin(tSec * 3.1 + rb * 1.7 + li) * 3.2;
      const shiftX = Math.sin(tSec * 2.2 + rb * 2.1 + li) * 3.0;
      const bandA = (1 - f) * (1 - f) * 0.28 * lampBreath;
      if (bandA < 0.008) continue;
      const bg = ctx.createLinearGradient(lampHeadX + shiftX - bandHalfW, ry, lampHeadX + shiftX + bandHalfW, ry);
      bg.addColorStop(0, "rgba(253, 224, 71, 0)");
      bg.addColorStop(0.5, `rgba(254, 236, 138, ${bandA.toFixed(3)})`);
      bg.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(lampHeadX + shiftX, ry, bandHalfW, 3.2 + f * 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  // Expanding wet-road puddle ripples (smooth sine ignition + decay = 0% phase=0 pop!)
  ctx.save();
  for (let rp = 0; rp < 6; rp++) {
    const phase = (((tSec * 1.1 + rp * 0.17) % 1) + 1) % 1;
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

  // 8-layer Gaussian-feathered volumetric headlight cone + wet-asphalt reflection + luminous multi-layer du'a dome
  const beamAmp = clamp01(headlightsOn01);
  if (beamAmp > 0.004) {
    const smoothBeam = beamAmp * beamAmp * beamAmp * (beamAmp * (beamAmp * 6 - 15) + 10);
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const hlX = carX + 158;
    const hlY = groundY - 52;
    const headSteps = 8;
    for (let hi = 0; hi < headSteps; hi++) {
      const f = hi / (headSteps - 1);
      const topSpread = 82 - f * 48;
      const botSpread = 68 - f * 32;
      const reach = 385 - f * 65;
      const peakA = (0.032 + f * 0.056) * smoothBeam;
      const hb = ctx.createLinearGradient(hlX, hlY, hlX + reach, hlY + 12);
      hb.addColorStop(0, `rgba(255, 251, 218, ${peakA.toFixed(4)})`);
      hb.addColorStop(0.42, `rgba(253, 224, 118, ${(peakA * 0.48).toFixed(4)})`);
      hb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hb;
      ctx.beginPath();
      ctx.moveTo(hlX, hlY - 9 + f * 4);
      ctx.lineTo(hlX + reach, hlY - topSpread);
      ctx.lineTo(hlX + reach, hlY + botSpread);
      ctx.lineTo(hlX, hlY + 9 - f * 4);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp headlight lens bloom
    const lensG = ctx.createRadialGradient(hlX + 2, hlY, 2, hlX + 2, hlY, 42);
    lensG.addColorStop(0, `rgba(255, 254, 240, ${(0.92 * smoothBeam).toFixed(3)})`);
    lensG.addColorStop(0.4, `rgba(254, 232, 138, ${(0.38 * smoothBeam).toFixed(3)})`);
    lensG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lensG;
    ctx.beginPath();
    ctx.arc(hlX + 2, hlY, 42, 0, Math.PI * 2);
    ctx.fill();

    // Wet-road golden shimmer cast ahead of headlights
    ctx.save();
    ctx.translate(hlX + 165, groundY + 26);
    ctx.scale(1, 0.22);
    const roadLit = ctx.createRadialGradient(0, 0, 12, 0, 0, 215);
    roadLit.addColorStop(0, `rgba(254, 236, 152, ${(0.28 * smoothBeam).toFixed(3)})`);
    roadLit.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = roadLit;
    ctx.beginPath();
    ctx.arc(0, 0, 215, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Luminous multi-layer protective golden du'a dome aura around traveler & car (replaces thin 3px wire!)
    const domeCx = carX - 35;
    const domeR = 295;
    const domeBreath = 0.92 + 0.08 * Math.sin(tSec * 2.2);
    const domeGrad = ctx.createRadialGradient(domeCx, groundY, domeR - 36, domeCx, groundY, domeR + 28);
    domeGrad.addColorStop(0, "rgba(250, 214, 120, 0)");
    domeGrad.addColorStop(0.46, `rgba(250, 214, 120, ${(0.14 * smoothBeam * domeBreath).toFixed(3)})`);
    domeGrad.addColorStop(0.56, `rgba(255, 244, 198, ${(0.34 * smoothBeam * domeBreath).toFixed(3)})`);
    domeGrad.addColorStop(0.68, `rgba(250, 214, 120, ${(0.11 * smoothBeam * domeBreath).toFixed(3)})`);
    domeGrad.addColorStop(1, "rgba(250, 214, 120, 0)");
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(domeCx, groundY, domeR + 28, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Softly fading inner golden shimmer arc
    const arcStrokeG = ctx.createLinearGradient(domeCx, groundY - domeR, domeCx, groundY);
    arcStrokeG.addColorStop(0, `rgba(255, 246, 206, ${(0.48 * smoothBeam * domeBreath).toFixed(3)})`);
    arcStrokeG.addColorStop(0.75, `rgba(250, 214, 120, ${(0.24 * smoothBeam * domeBreath).toFixed(3)})`);
    arcStrokeG.addColorStop(1, "rgba(250, 214, 120, 0)");
    ctx.strokeStyle = arcStrokeG;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(domeCx, groundY, domeR, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Soft feathered elliptical wet-asphalt reflection & grounded undercarriage shadow under the car (ZERO hard rectangle!)
  ctx.save();
  ctx.translate(carX, groundY + 26);
  ctx.scale(1, 0.28);
  const carRef = ctx.createRadialGradient(0, -18, 22, 0, 0, 178);
  carRef.addColorStop(0, "rgba(186, 204, 228, 0.18)");
  carRef.addColorStop(0.55, "rgba(148, 172, 204, 0.08)");
  carRef.addColorStop(1, "rgba(148, 172, 204, 0)");
  ctx.fillStyle = carRef;
  ctx.beginPath();
  ctx.arc(0, 0, 178, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Grounded dark undercarriage contact AO shadow beneath sedan chassis & tires
  const carAo = ctx.createRadialGradient(carX, groundY + 2, 18, carX, groundY + 2, 168);
  carAo.addColorStop(0, "rgba(2, 5, 12, 0.72)");
  carAo.addColorStop(0.68, "rgba(2, 5, 12, 0.34)");
  carAo.addColorStop(1, "rgba(2, 5, 12, 0)");
  ctx.fillStyle = carAo;
  ctx.beginPath();
  ctx.ellipse(carX, groundY + 2, 168, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const tailX = carX - 158;
  const tailY = groundY - 56;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const tailG = ctx.createRadialGradient(tailX, tailY, 2, tailX, tailY, 44);
  tailG.addColorStop(0, "rgba(248, 113, 113, 0.72)");
  tailG.addColorStop(0.45, "rgba(220, 38, 38, 0.22)");
  tailG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = tailG;
  ctx.beginPath();
  ctx.arc(tailX, tailY, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(tailX - 6, groundY + 24);
  ctx.scale(1, 1.35);
  const tailRef = ctx.createRadialGradient(0, -4, 2, 0, 0, 28);
  tailRef.addColorStop(0, "rgba(248, 113, 113, 0.28)");
  tailRef.addColorStop(0.55, "rgba(220, 38, 38, 0.11)");
  tailRef.addColorStop(1, "rgba(220, 38, 38, 0)");
  ctx.fillStyle = tailRef;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Realistic nocturnal rain-slicked silver-pearl sedan (`scale = 1.24x`) resting on `groundY`
  ctx.save();
  ctx.translate(carX, groundY);
  ctx.scale(1.24, 1.24);
  const carGrad = ctx.createLinearGradient(0, -108, 0, -18);
  carGrad.addColorStop(0, "#BCC8D8");
  carGrad.addColorStop(0.24, "#8E9FB5");
  carGrad.addColorStop(0.56, "#4A596E");
  carGrad.addColorStop(0.84, "#243042");
  carGrad.addColorStop(1, "#141C29");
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

  // Subtle warm amber streetlamp top-shoulder catchlight across wet hood & roof
  const shoulderG = ctx.createLinearGradient(-90, -106, 128, -50);
  shoulderG.addColorStop(0, "rgba(254, 232, 165, 0.08)");
  shoulderG.addColorStop(0.45, "rgba(254, 236, 178, 0.24)");
  shoulderG.addColorStop(1, "rgba(254, 232, 165, 0.06)");
  ctx.strokeStyle = shoulderG;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-34, -105);
  ctx.lineTo(42, -105);
  ctx.moveTo(84, -67);
  ctx.quadraticCurveTo(116, -63, 128, -48);
  ctx.stroke();

  // Subtle automotive body beltline & door panel seam
  ctx.strokeStyle = "rgba(15, 23, 42, 0.42)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-118, -52);
  ctx.lineTo(120, -48);
  ctx.moveTo(-4, -68);
  ctx.lineTo(-6, -24);
  ctx.moveTo(56, -68);
  ctx.lineTo(54, -24);
  ctx.stroke();

  // Crisp glowing ruby tail-light bar + warm front headlight lens housing
  ctx.fillStyle = "#F87171";
  ctx.fillRect(-130, -54, 9, 8);
  ctx.fillStyle = "#FEF3C7";
  ctx.fillRect(121, -49, 10, 7);

  // Dark tinted side windows with subtle glass sheen & B-pillar
  const winG = ctx.createLinearGradient(-40, -98, 50, -68);
  winG.addColorStop(0, "#172030");
  winG.addColorStop(0.5, "#2A384D");
  winG.addColorStop(1, "#0B111E");
  ctx.fillStyle = winG;
  ctx.beginPath();
  ctx.moveTo(-58, -68);
  ctx.lineTo(-30, -98);
  ctx.lineTo(38, -98);
  ctx.lineTo(72, -68);
  ctx.closePath();
  ctx.fill();

  // Ruby tail-light lens & warm headlight housing
  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.roundRect(-130, -56, 9, 10, 3);
  ctx.fill();
  ctx.fillStyle = beamAmp > 0.05 ? "#FEF9C3" : "#CBD5E1";
  ctx.beginPath();
  ctx.roundRect(122, -48, 10, 10, 3);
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

  // Two rain depth planes with tapered optical rain streaks + tiny car-roof rain splashes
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

  // Foreground tapered rain drops (brighter leading droplet tip, fading translucent tail)
  for (let i = 0; i < 95; i++) {
    const baseRx = rainRng() * 1240;
    const baseRy = rainRng() * 2080;
    const spd = 1380 + (i % 4) * 260;
    const len = 38 + (i % 3) * 16;
    const ry = (((baseRy + tSec * spd) % 2080) + 2080) % 2080 - 80;
    const rx = ((baseRx - ry * 0.22) % 1180 + 1180) % 1180 - 50;
    const ex = rx - len * 0.22;
    const ey = ry + len;
    const rg = ctx.createLinearGradient(rx, ry, ex, ey);
    rg.addColorStop(0, "rgba(186, 230, 253, 0)");
    rg.addColorStop(0.65, "rgba(186, 230, 253, 0.24)");
    rg.addColorStop(1, "rgba(224, 242, 254, 0.48)");
    ctx.strokeStyle = rg;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }

  // Delicate rain splash crowns bouncing off the car roof & hood
  for (let sp = 0; sp < 4; sp++) {
    const spPhase = (((tSec * 2.4 + sp * 0.27) % 1) + 1) % 1;
    const spEnv = Math.sin(spPhase * Math.PI);
    if (spEnv < 0.05) continue;
    const sx = carX + (sp < 2 ? -35 + sp * 65 : 108 + (sp - 2) * 32);
    const sy = groundY - (sp < 2 ? 131 : 82);
    const r = 3 + spPhase * 8;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.38 * spEnv).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
}
