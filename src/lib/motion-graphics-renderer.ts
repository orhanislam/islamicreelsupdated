import type {
  Custom25DSceneBlueprint,
  Motion2DArtStyleId,
  MotionAtmosphereId,
  MotionCameraProfileId,
  MotionPaletteSpec,
  MotionScenePlan,
  MotionStoryboardPlan,
} from "./motion-graphics-director";
import {
  compileLiveShotCode,
  drawEmergencyProcedural2DShot,
  renderProceduralLiveWorldFromDirective,
  verifyCompiledLiveShot,
  type CompiledLiveShotFn,
  type LiveShotRuntimeContext,
} from "./motion-live-codegen";
import {
  synthesizeUniqueLive3DSpecForSentence,
  type Live3DSceneDirective,
} from "./live-animation-agents";
import type { Blender3DStorySceneId } from "./meshy-3d-catalog";
import type { Structured3DTextTrack, Subtitle3DCue } from "./remotion-edl-director";
import {
  mapSceneWorldToBlenderWorldId,
  type Blender3DAssetBundle,
  type BlenderActorScreenRectSync,
  type BlenderCropRect,
  type BlenderProjectedFloorSync,
} from "./blender-3d-bridge";
import {
  renderRealActionScene,
  requiresSymbolicOnlyAction,
  resolveRealActionForScene,
} from "./real-action-animator";
import {
  drawTanzilBold2ColorHeadline,
  pickTanzilWorldForScene,
  type TanzilWorldId,
} from "./tanzil-vector-style";
import { applyCinemaFilmFinish } from "./cinema-film-finish";
import { buildSeriesBadgeForTitle } from "./viral-strategy";
import { ensureOpenSourceHalalAtlasLoaded } from "./halal-vector-atlas";
import {
  buildEnrichedWordSyncTimeline,
  createSceneWordSyncController,
  type WordSyncSceneController,
} from "./word-sync-timeline";
import {
  registerServerPath2DConstructor,
  renderAutomaticWordSyncLayer,
  type LiveVisualAccentStyle,
} from "./live-word-animator";
import { LayoutBoxSolver, sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import { renderLivingStageEnvironment } from "./living-stage-actor";
import {
  buildSyntheticProsodyTimelineFromWords,
  extractTtsProsodyFromAudioFile,
  sampleProsodyAt,
  type TtsProsodyTimeline,
} from "./tts-prosody-analyzer";
import {
  buildVideoActingCueSheets,
  type SceneActingCueSheet,
} from "./word-acting-director";
import { evaluateActingCueSheetAt } from "./real-action-animator";
import {
  buildTikTokCinemaPlanDeterministic,
  type TikTokCinemaPlan,
} from "./tiktok-islamic-cinema-director";
import { renderTikTok25DCinemaFrame } from "./tiktok-25d-parallax-renderer";
import {
  decodeKidsCinemaAssets,
  renderKidsCinemaFrame,
  type DecodedKidsCinemaAssets,
} from "./kids-cinema-renderer";
import type { KidsCinemaRenderAssets } from "./kids-cinema-types";
import { renderShaykh3DStoryLayer } from "./shaykh-3d-rig";
import {
  renderSabr2DWorldFrame,
  type Sabr2DBeatPlan,
  type Sabr2DStoryPlan,
} from "./sabr-2d-worlds";
import {
  compileSabrLiveCode,
  doesSabrBeatRequireSymbolicOnly,
  type CompiledSabrLiveBeatFn,
} from "./sabr-2d-live-codegen";
import { buildSabr2DStoryPlan } from "./sabr-2d-director";

const W = 1080;
const H = 1920;
const FPS = Math.max(
  30,
  Math.min(60, Number((typeof process !== "undefined" && process.env?.MOTION_RENDER_FPS) || 60)),
);
// Optical visual center shifted slightly left (520 vs 540) to stay balanced inside TikTok's right-rail safe corridor
// Vertical center shifted slightly lower (865) to give clean breathing space below the raised top title and above y=1420 subtitles
const STAGE_CX = 520;
const STAGE_CY = 865;

let fontsRegistered = false;
let displayFont = '"SalafiDisplay", "DejaVu Sans", sans-serif';
let bodyFont = '"SalafiBody", "DejaVu Sans", sans-serif';
let sabrCondensedFont = '"SabrCondensed", "SalafiDisplay", "DejaVu Sans", sans-serif';
let sabrSerifItalicFont = '"SabrSerifItalic", "DejaVu Serif", serif';
let sabrDisplayItalicFont = '"SabrDisplayItalic", "DejaVu Serif", serif';
let cachedCreateCanvas: ((w: number, h: number) => any) | null = null;
let sharedStageFeatherCanvas: any = null;
let sharedActorFallbackCanvas: any = null;
let sharedLiveWorldXfadeCanvas: any = null;

function getSharedLiveWorldXfadeCanvas(factory?: (w: number, h: number) => any): any | null {
  if (sharedLiveWorldXfadeCanvas) return sharedLiveWorldXfadeCanvas;
  const fn = factory || cachedCreateCanvas;
  if (!fn) return null;
  try {
    sharedLiveWorldXfadeCanvas = fn(W, H);
    return sharedLiveWorldXfadeCanvas;
  } catch {
    return null;
  }
}

function getSharedStageFeatherCanvas(factory?: (w: number, h: number) => any): any | null {
  if (sharedStageFeatherCanvas) return sharedStageFeatherCanvas;
  const fn = factory || cachedCreateCanvas;
  if (!fn) return null;
  try {
    sharedStageFeatherCanvas = fn(W, H);
    return sharedStageFeatherCanvas;
  } catch {
    return null;
  }
}

function getSharedActorFallbackCanvas(factory?: (w: number, h: number) => any): any | null {
  if (sharedActorFallbackCanvas) return sharedActorFallbackCanvas;
  const fn = factory || cachedCreateCanvas;
  if (!fn) return null;
  try {
    sharedActorFallbackCanvas = fn(W, H);
    return sharedActorFallbackCanvas;
  } catch {
    return null;
  }
}

async function loadCanvasModule() {
  const mod = await import("@napi-rs/canvas");
  cachedCreateCanvas = (w: number, h: number) => mod.createCanvas(w, h);
  if ((mod as any).Path2D) {
    registerServerPath2DConstructor((mod as any).Path2D);
  }
  await ensureOpenSourceHalalAtlasLoaded().catch(() => {});
  if (!fontsRegistered) {
    fontsRegistered = true;
    try {
      const path = await import("path");
      const fs = await import("fs");
      const candidates = [
        path.join(process.cwd(), "public", "fonts"),
        path.join(process.cwd(), ".output", "public", "fonts"),
      ];
      for (const dir of candidates) {
        const boldPath = path.join(dir, "Montserrat-ExtraBold.ttf");
        const semiPath = path.join(dir, "Montserrat-SemiBold.ttf");
        const oswaldPath = path.join(dir, "Oswald-Bold.ttf");
        const loraItalicPath = path.join(dir, "Lora-SemiBoldItalic.ttf");
        const playfairItalicPath = path.join(dir, "PlayfairDisplay-SemiBoldItalic.ttf");
        if (fs.existsSync(boldPath)) {
          mod.GlobalFonts.registerFromPath(boldPath, "SalafiDisplay");
        }
        if (fs.existsSync(semiPath)) {
          mod.GlobalFonts.registerFromPath(semiPath, "SalafiBody");
        }
        if (fs.existsSync(oswaldPath)) {
          mod.GlobalFonts.registerFromPath(oswaldPath, "SabrCondensed");
          mod.GlobalFonts.registerFromPath(oswaldPath, "Oswald");
        }
        if (fs.existsSync(loraItalicPath)) {
          mod.GlobalFonts.registerFromPath(loraItalicPath, "SabrSerifItalic");
        }
        if (fs.existsSync(playfairItalicPath)) {
          mod.GlobalFonts.registerFromPath(playfairItalicPath, "SabrDisplayItalic");
        }
      }
    } catch (err) {
      console.warn("[motion-renderer] Custom font registration warning:", err);
      displayFont = '"DejaVu Sans", sans-serif';
      bodyFont = '"DejaVu Sans", sans-serif';
      sabrCondensedFont = '"DejaVu Sans", sans-serif';
      sabrSerifItalicFont = '"DejaVu Serif", serif';
      sabrDisplayItalicFont = '"DejaVu Serif", serif';
    }
  }
  return mod;
}

// --- Easing Utilities ---
function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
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
/** C2-continuous quintic ease-in-out (zero acceleration discontinuity at x=0, 0.5, 1). */
function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function smooth01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
/** C∞ smooth positive half-wave [0..1] replacing C0-kinked Math.max(0, cos(phase)) in gait swing. */
function smoothHalfWave(cosVal: number): number {
  const raw = 0.5 * (cosVal + Math.hypot(cosVal, 0.24)) - 0.12;
  return clamp01(raw / 0.894);
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Deterministic particle seeds (40 lively depth-layered light motes)
const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  baseX: ((i * 197 + 73) % 980) + 50,
  baseY: ((i * 311 + 127) % 1720) + 100,
  radius: 1.6 + (i % 5) * 1.15,
  speedY: 32 + (i % 6) * 18,
  swayAmp: 16 + (i % 4) * 11,
  swayFreq: 0.75 + (i % 5) * 0.28,
  phase: i * 1.13,
}));

function drawRoundedRectPath(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawIslamicArchPath(ctx: any, cx: number, bottomY: number, width: number, height: number) {
  const halfW = width / 2;
  const springY = bottomY - height * 0.58;
  const topY = bottomY - height;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, bottomY);
  ctx.lineTo(cx - halfW, springY);
  ctx.quadraticCurveTo(cx - halfW, topY + height * 0.14, cx, topY);
  ctx.quadraticCurveTo(cx + halfW, topY + height * 0.14, cx + halfW, springY);
  ctx.lineTo(cx + halfW, bottomY);
}

function drawTrackedText(
  ctx: any,
  text: string,
  cx: number,
  y: number,
  trackingPx: number,
  maxWidth?: number,
) {
  const safeText = sanitizeCanvasCyrillicLabel(text);
  const chars = Array.from(safeText);
  if (chars.length === 0) return;
  let track = trackingPx;
  let widths = chars.map((c) => ctx.measureText(c).width);
  let totalW = widths.reduce((a, b) => a + b, 0) + track * Math.max(0, chars.length - 1);
  let scaleX = 1;
  if (maxWidth && totalW > maxWidth) {
    // First reduce tracking gently; if still wider than maxWidth, shrink cleanly so it NEVER clips edges!
    const rawGlyphW = widths.reduce((a, b) => a + b, 0);
    const availForTrack = Math.max(0, maxWidth - rawGlyphW);
    track = chars.length > 1 ? Math.min(track, availForTrack / (chars.length - 1)) : 0;
    totalW = rawGlyphW + track * Math.max(0, chars.length - 1);
    if (totalW > maxWidth) {
      scaleX = maxWidth / totalW;
    }
  }
  ctx.save();
  ctx.translate(cx, y);
  if (scaleX < 1) {
    ctx.scale(scaleX, scaleX);
  }
  let x = -totalW / 2;
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, 0);
    x += widths[i] + track;
  }
  ctx.restore();
}

function drawFittedHeadline(
  ctx: any,
  text: string,
  cx: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  minSize = 20,
) {
  const safeText = sanitizeCanvasCyrillicLabel(text);
  if (!safeText) return;
  let size = baseSize;
  ctx.font = `800 ${size}px ${displayFont}`;
  while (size > minSize && ctx.measureText(safeText).width > maxWidth) {
    size -= 2;
    ctx.font = `800 ${size}px ${displayFont}`;
  }
  ctx.fillText(safeText, cx, y);
}

/**
 * Computes C2-continuous 0..1 voice energy from word timings so the central spotlight,
 * orbital ring, and ambient halo breathe silkily with zero 1-frame step jumps at word boundaries.
 */
function computeVoiceEnergy(
  tSec: number,
  wordTimings?: Array<{ start: number; end: number }>,
): number {
  if (!wordTimings || wordTimings.length === 0) {
    return 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(tSec * 3.4));
  }
  const ATTACK = 0.08;
  const RELEASE = 0.12;
  let complement = 1;
  for (let i = 0; i < wordTimings.length; i++) {
    const w = wordTimings[i];
    if (tSec < w.start - ATTACK || tSec > w.end + RELEASE) continue;
    let env: number;
    if (tSec < w.start) {
      // Smooth C2 ramp from 0 -> 0.42 leading into word onset
      env = 0.42 * smooth01((tSec - (w.start - ATTACK)) / ATTACK);
    } else if (tSec <= w.end) {
      const dur = Math.max(0.08, w.end - w.start);
      const local = clamp01((tSec - w.start) / dur);
      const arch = Math.sin(local * Math.PI);
      env = 0.42 + 0.58 * arch * arch;
    } else {
      // Smooth C2 decay from 0.42 -> 0 after word end
      env = 0.42 * (1 - smooth01((tSec - w.end) / RELEASE));
    }
    complement *= 1 - clamp01(env);
  }
  return 0.15 + 0.85 * (1 - complement);
}

/**
 * Kalima-Sync 60fps C2-continuous word-onset attack-decay pulse (0..1).
 * Peaks smoothly ~55ms into each spoken word and decays smoothly to exact 0 at tail end
 * with zero slope kinks or abrupt 0.55s cutoff pops.
 */
function computeKalimaWordPulse01(
  tSec: number,
  wordTimings?: Array<{ word?: string; start: number; end: number }>,
): number {
  if (!wordTimings || wordTimings.length === 0) {
    return 0.25 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(tSec * 4.2), 2);
  }
  const PRE_ROLL = 0.04;
  const ATTACK = 0.055;
  const TAIL_END = 0.56;
  let complement = 1;
  for (let i = 0; i < wordTimings.length; i++) {
    const w = wordTimings[i];
    const dt = tSec - w.start;
    if (dt <= -PRE_ROLL || dt >= TAIL_END) continue;
    let env = 0;
    if (dt <= ATTACK) {
      env = smooth01((dt + PRE_ROLL) / (PRE_ROLL + ATTACK));
    } else {
      const decayU = clamp01((dt - ATTACK) / (TAIL_END - ATTACK));
      // Exponential envelope multiplied by C2 fade-to-zero window so tail hits exact 0 smoothly
      const expTerm = Math.exp(-(dt - ATTACK) * 5.6);
      const windowTerm = 1 - smooth01(clamp01((decayU - 0.65) / 0.35));
      env = expTerm * windowTerm;
    }
    const wordLen = typeof w.word === "string" ? w.word.trim().length : 4;
    const weight = wordLen >= 6 ? 1.0 : wordLen >= 4 ? 0.88 : 0.74;
    complement *= 1 - clamp01(env * weight);
  }
  return clamp01(1 - complement);
}

/**
 * Continuous living background (moves smoothly across the entire video with zero abrupt cuts).
 */
function drawLivingBackground(
  ctx: any,
  t: number,
  palette: MotionPaletteSpec,
  voiceEnergy = 0.5,
) {
  // 1. Breathing radial background gradient
  const breathe = 1 + 0.04 * Math.sin(t * 0.7);
  const bgGrad = ctx.createRadialGradient(
    STAGE_CX,
    STAGE_CY - 40,
    60,
    STAGE_CX,
    STAGE_CY,
    1180 * breathe,
  );
  bgGrad.addColorStop(0, palette.bgInner);
  bgGrad.addColorStop(1, palette.bgOuter);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle drifting architectural dot grid (inspired by @outthink.rich, tailored to palette)
  const spacing = 44;
  const driftY = (((t * 8) % spacing) + spacing) % spacing;
  const driftX = (((t * 3) % spacing) + spacing) % spacing;
  ctx.fillStyle = palette.dotGridRgba;
  for (let gx = -spacing; gx < W + spacing; gx += spacing) {
    for (let gy = 260; gy < 1560; gy += spacing) {
      const px = gx + driftX;
      const py = gy + driftY;
      const dx = (px - STAGE_CX) / 480;
      const dy = (py - STAGE_CY) / 560;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1.35) {
        const alphaScale = Math.max(0, 1 - distSq / 1.35);
        ctx.globalAlpha = 0.85 * alphaScale;
        ctx.beginPath();
        ctx.arc(px, py, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;

  // 3. Dynamic minimalist architectural light rings + glowing orbital comet (continuous high-retention + voice-reactive motion)
  ctx.save();
  ctx.strokeStyle = palette.mandalaRgba;
  ctx.lineWidth = 1.8 + voiceEnergy * 0.9;
  const ringScale = 1 + 0.032 * Math.sin(t * 1.4) + voiceEnergy * 0.028;
  ctx.beginPath();
  ctx.arc(STAGE_CX, STAGE_CY, 285 * ringScale, 0, Math.PI * 2);
  ctx.stroke();

  // Animated sweeping volumetric light beam behind stage
  const beamAngle = -0.55 + 0.45 * Math.sin(t * 0.65);
  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);
  ctx.rotate(beamAngle);
  const beamGrad = ctx.createLinearGradient(0, -480, 0, 480);
  beamGrad.addColorStop(0, "rgba(255,255,255,0)");
  beamGrad.addColorStop(0.5, palette.spotlightRgba);
  beamGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.globalAlpha = palette.isLight ? 0.28 : 0.42;
  ctx.fillStyle = beamGrad;
  ctx.fillRect(-95, -480, 190, 960);
  ctx.restore();

  // Outer dashed kinetic ring rotating continuously
  ctx.lineWidth = 1.6;
  ctx.setLineDash([10, 14]);
  ctx.lineDashOffset = -t * 36;
  ctx.beginPath();
  ctx.arc(STAGE_CX, STAGE_CY, 360, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Orbiting golden energy arc + glowing comet head on the inner ring
  const cometAngle = t * 1.25;
  const cometR = 285 * ringScale;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.65;
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(STAGE_CX, STAGE_CY, cometR, cometAngle - 0.55, cometAngle);
  ctx.stroke();

  const cometX = STAGE_CX + Math.cos(cometAngle) * cometR;
  const cometY = STAGE_CY + Math.sin(cometAngle) * cometR;
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.arc(cometX, cometY, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Second counter-orbiting subtle secondary spark on outer ring
  const comet2Angle = -t * 0.8 + Math.PI;
  const c2x = STAGE_CX + Math.cos(comet2Angle) * 360;
  const c2y = STAGE_CY + Math.sin(comet2Angle) * 360;
  ctx.fillStyle = palette.accentSecondary;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(c2x, c2y, 4.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Breathing + voice-reactive radial spotlight behind the active diagram (color-matched fade, zero grey ring)
  const spotGrad = ctx.createRadialGradient(
    STAGE_CX,
    STAGE_CY,
    20,
    STAGE_CX,
    STAGE_CY,
    (430 + voiceEnergy * 55) * (1 + 0.06 * Math.sin(t * 1.1)),
  );
  spotGrad.addColorStop(0, palette.spotlightRgba);
  spotGrad.addColorStop(1, palette.isLight ? "rgba(255,248,230,0)" : "rgba(18,32,48,0)");
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 320, W, 1100);

  // 5. Drifting golden light particles (sine-enveloped vertical bounds = 0% wrap pop)
  ctx.save();
  ctx.fillStyle = palette.particleRgba;
  for (const pt of PARTICLES) {
    const pyOffset = ((pt.baseY - t * pt.speedY) % 1500 + 1500) % 1500;
    const py = pyOffset + 210;
    const edgeFade = Math.sin((pyOffset / 1500) * Math.PI);
    const px = pt.baseX + Math.sin(t * pt.swayFreq + pt.phase) * pt.swayAmp;
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.1 + pt.phase));
    ctx.globalAlpha = twinkle * edgeFade * 0.72;
    ctx.beginPath();
    ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws the kinetic 2-color headline above the stage + subtle tracked sub-label below.
 */
function drawSceneTypography(
  ctx: any,
  scene: MotionScenePlan,
  localT: number,
  palette: MotionPaletteSpec,
  sceneAlpha: number,
  tSec = 99,
) {
  // Strictly mutually exclusive with 0.0s..2.75s Opening Series Badge so they NEVER overlap!
  const badgeClearAlpha = clamp01((tSec - 2.82) / 0.30);
  if (badgeClearAlpha <= 0.01) return;

  const topProg = easeOutCubic(localT / 0.45);
  const accProg = easeOutBack((localT - 0.12) / 0.5);
  const subProg = easeOutCubic((localT - 0.28) / 0.45);
  const effAlpha = sceneAlpha * badgeClearAlpha;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Top line (Cleanly below Top Title y=292..440 and strictly inside x=160..880 safe corridor!)
  ctx.globalAlpha = effAlpha * topProg;
  ctx.fillStyle = palette.textPrimary;
  const topY = 474 + (1 - topProg) * 16;
  drawFittedHeadline(ctx, scene.headlineTop, STAGE_CX, topY, 720, 38);

  // Accent line (Glowing gold / emerald)
  ctx.globalAlpha = effAlpha * clamp01(accProg);
  ctx.save();
  ctx.translate(STAGE_CX, 522 + (1 - clamp01(accProg)) * 14);
  const scale = 0.86 + 0.14 * accProg;
  ctx.scale(scale, scale);
  ctx.fillStyle = palette.accent;
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = palette.isLight ? 8 : 22;
  drawFittedHeadline(ctx, scene.headlineAccent, 0, 0, 720, 44);
  ctx.restore();

  // Animated accent divider line expanding from center (cleanly ends at y=556, >=49px above explainer graphics at y>=605!)
  const barW = 140 * easeOutCubic((localT - 0.2) / 0.5);
  ctx.globalAlpha = effAlpha * 0.8;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(STAGE_CX - barW / 2, 556);
  ctx.lineTo(STAGE_CX + barW / 2, 556);
  ctx.stroke();

  // Bottom tracked sub-label (cleanly BELOW GROUND_Y=1140 horizon & feet, ABOVE progress bar at y=1238)
  if (scene.subLabel) {
    const subAlpha = sceneAlpha * subProg * 0.94;
    ctx.font = `700 22px ${bodyFont}`;
    const subY = 1188 + (1 - subProg) * 12;
    const textW = ctx.measureText(scene.subLabel).width + scene.subLabel.length * 6.5;

    // Subtle crisp dark/light glass pill behind sub-label so it NEVER collides with horizon or floor tiles
    const pillW = Math.min(600, textW + 52);
    const pillH = 34;
    ctx.globalAlpha = subAlpha * (palette.isLight ? 0.72 : 0.78);
    ctx.fillStyle = palette.cardBg;
    drawRoundedRectPath(ctx, STAGE_CX - pillW / 2, subY - pillH / 2, pillW, pillH, 17);
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = subAlpha * 0.65;
    ctx.stroke();

    ctx.globalAlpha = subAlpha;
    ctx.fillStyle = palette.textPrimary;
    drawTrackedText(ctx, scene.subLabel, STAGE_CX, subY + 1, 6.5, pillW - 32);
  }

  ctx.restore();
}

// ============================================================================
// 10 LIVE-MOVING SALAFI VECTOR ANIMATION TEMPLATES
// ============================================================================

/** 1. Balance Scale (Мизан) — real damped harmonic beam tilt + swinging pans */
function drawBalanceScale(ctx: any, scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.65);
  const dir = scene.heavierSide === "left" ? -1 : 1;
  // Physics: exact zero-velocity underdamped harmonic spring settling onto the heavier side + gentle living sway
  const targetAngle = dir * 0.24;
  const springT = Math.max(0, t - 0.35);
  const spring =
    springT > 0
      ? 1 - Math.exp(-3.4 * springT) * (Math.cos(6.4 * springT) + (3.4 / 6.4) * Math.sin(6.4 * springT))
      : 0;
  const angle = targetAngle * spring + 0.025 * Math.sin(t * 2.1);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY + 10);
  ctx.scale(enter, enter);

  // Glowing ground ring
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 26;
  ctx.beginPath();
  ctx.ellipse(0, 170, 210, 28, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Central pillar + base
  ctx.strokeStyle = p.accent;
  ctx.fillStyle = p.cardBg;
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, -90, 145, 180, 24, 12);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 145);
  ctx.lineTo(0, -135);
  ctx.stroke();

  // Ornate diamond finial at top
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(0, -170);
  ctx.lineTo(18, -145);
  ctx.lineTo(0, -120);
  ctx.lineTo(-18, -145);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Pivoting crossbar beam
  const beamHalf = 215;
  const lx = -Math.cos(angle) * beamHalf;
  const ly = -125 - Math.sin(angle) * beamHalf;
  const rx = Math.cos(angle) * beamHalf;
  const ry = -125 + Math.sin(angle) * beamHalf;

  ctx.strokeStyle = p.strokeMain;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  // Draw Left & Right Pans
  const drawPan = (ax: number, ay: number, label: string, isHeavy: boolean) => {
    const chainLen = 148;
    const panY = ay + chainLen;
    ctx.strokeStyle = isHeavy ? p.accent : p.strokeDim;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 70, panY);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 70, panY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pan bowl arc
    ctx.strokeStyle = isHeavy ? p.accent : p.strokeMain;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ax, panY - 12, 74, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Glowing weight orb / pill label inside pan
    ctx.save();
    if (isHeavy) {
      ctx.shadowColor = p.accentGlow;
      ctx.shadowBlur = 24;
    }
    ctx.fillStyle = isHeavy ? p.accent : p.cardBg;
    ctx.strokeStyle = isHeavy ? p.accent : p.strokeDim;
    ctx.lineWidth = 2.5;
    drawRoundedRectPath(ctx, ax - 84, panY - 46, 168, 46, 23);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = isHeavy ? (p.isLight ? "#FFFFFF" : "#07110E") : p.textPrimary;
    ctx.font = `800 22px ${displayFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, ax, panY - 23);
    ctx.restore();
  };

  drawPan(lx, ly, scene.leftLabel || "ВРЕМЕННО", dir === -1);
  drawPan(rx, ry, scene.rightLabel || "ВЕЧНО", dir === 1);

  ctx.restore();
}

/** 2. Path Journey (Ас-Сират) — dashed curved path drawing forward + traveling orb + 3 milestones */
function drawPathJourney(ctx: any, scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const drawProg = easeInOutCubic(t / 1.4);
  const steps = scene.steps || ["ОСЪЗНАВАНЕ", "ДЕЙСТВИЕ", "ПОСТОЯНСТВО"];

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);

  // Radiant destination Islamic arch at top
  const archGlow = 0.65 + 0.35 * Math.sin(t * 2.4);
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 28 * archGlow;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4.5;
  drawIslamicArchPath(ctx, 130, -85, 130, 145);
  ctx.stroke();
  // Inner glow rays in arch
  const archGrad = ctx.createRadialGradient(130, -145, 6, 130, -145, 75);
  archGrad.addColorStop(0, p.accentGlow);
  archGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = archGrad;
  ctx.fillRect(50, -235, 160, 160);
  ctx.restore();

  // S-curve path coordinates
  const pts = [
    { x: -180, y: 185 },
    { x: -120, y: 80 },
    { x: 10, y: 5 },
    { x: 130, y: -85 },
  ];

  // Background guide track
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 12]);
  ctx.lineDashOffset = -t * 36;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  ctx.bezierCurveTo(-180, 70, 140, 60, pts[3].x, pts[3].y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated bright path samples up to drawProg
  const sampleBezier = (u: number) => {
    const inv = 1 - u;
    const x =
      inv * inv * inv * pts[0].x +
      3 * inv * inv * u * -180 +
      3 * inv * u * u * 140 +
      u * u * u * pts[3].x;
    const y =
      inv * inv * inv * pts[0].y +
      3 * inv * inv * u * 70 +
      3 * inv * u * u * 60 +
      u * u * u * pts[3].y;
    return { x, y };
  };

  ctx.save();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 5;
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  const segments = 48;
  const maxStep = Math.max(1, Math.floor(segments * drawProg));
  for (let i = 0; i <= maxStep; i++) {
    const pt = sampleBezier(i / segments);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();

  // Traveling glowing light orb along the path (sine-enveloped = 0% wrap teleport pop)
  const orbU = ((t * 0.24) % 1 + 1) % 1;
  const orbEnv = Math.sin(orbU * Math.PI);
  const orb = sampleBezier(Math.min(drawProg, orbU));
  ctx.fillStyle = p.strokeMain;
  ctx.shadowColor = p.accent;
  ctx.shadowBlur = 24;
  ctx.globalAlpha = orbEnv * smooth01(drawProg / 0.15);
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, 4 + 6 * orbEnv, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3 Milestone nodes lighting up along the curve
  const nodeUs = [0.12, 0.48, 0.82];
  nodeUs.forEach((u, idx) => {
    const nodePos = sampleBezier(u);
    const nodeEnter = easeOutBack((t - (0.3 + idx * 0.4)) / 0.5);
    if (nodeEnter <= 0.01) return;
    const pulse = 1 + 0.14 * Math.sin(t * 3 + idx * 1.4);

    ctx.save();
    ctx.translate(nodePos.x, nodePos.y);
    ctx.scale(nodeEnter, nodeEnter);

    // Outer pulsing ring
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Core dot
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    // Label pill positioned cleanly inside TikTok's horizontal safe corridor
    const labelOffsetX = idx >= 1 ? -152 : 142;
    ctx.fillStyle = p.cardBg;
    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, labelOffsetX - 105, -22, 210, 44, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 20px ${bodyFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${idx + 1}. ${steps[idx]}`, labelOffsetX, 0);
    ctx.restore();
  });

  ctx.restore();
}

/** 3. Shield Protection (Щит на защитата) — pulsing octagonal shield deflecting dashed threats */
function drawShieldProtection(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.65);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);
  ctx.scale(enter, enter);

  // Expanding energy barrier rings (smooth fade-in at cycle=0, fade-out at cycle=1)
  for (let i = 0; i < 3; i++) {
    const cycle = ((t * 0.55 + i / 3) % 1 + 1) % 1;
    const r = 130 + cycle * 155;
    ctx.strokeStyle = p.accentSecondary;
    ctx.globalAlpha = smooth01(cycle / 0.14) * (1 - cycle) * 0.55;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Incoming warning arrows bouncing off the outer defense barrier (only diagonals + horizontals so top/bottom labels stay spotless)
  const angles = [-2.55, -0.58, 0.52, 2.58, 0, Math.PI];
  angles.forEach((ang, idx) => {
    const cycle = ((t * 0.72 + idx * 0.21) % 1 + 1) % 1;
    const hitPoint = 0.62;
    if (cycle < hitPoint) {
      const u = cycle / hitPoint;
      const dist = 310 - u * 145;
      const sx = Math.cos(ang) * dist;
      const sy = Math.sin(ang) * dist;
      const ex = Math.cos(ang) * (dist + 52);
      const ey = Math.sin(ang) * (dist + 52);
      const arrowFade = smooth01(u / 0.16) * (1 - smooth01((u - 0.88) / 0.12));
      ctx.strokeStyle = p.warningColor;
      ctx.globalAlpha = 0.85 * arrowFade;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Impact deflection spark ring on shield perimeter (smooth ramp-in & decay)
      const sparkP = (cycle - hitPoint) / (1 - hitPoint);
      const ix = Math.cos(ang) * 162;
      const iy = Math.sin(ang) * 162;
      ctx.strokeStyle = p.accent;
      ctx.globalAlpha = smooth01(sparkP / 0.14) * (1 - sparkP) * 0.95;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ix, iy, 8 + sparkP * 28, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  ctx.globalAlpha = 1;

  // Glowing geometric Islamic shield silhouette
  const shieldPulse = 1 + 0.03 * Math.sin(t * 3.1);
  ctx.save();
  ctx.scale(shieldPulse, shieldPulse);
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 30;
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(0, -142);
  ctx.lineTo(118, -96);
  ctx.lineTo(108, 36);
  ctx.quadraticCurveTo(96, 118, 0, 158);
  ctx.quadraticCurveTo(-96, 118, -108, 36);
  ctx.lineTo(-118, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clean inner shield border + crisp glowing checkmark (100% modern, zero esoteric/mandala shapes)
  ctx.shadowBlur = 0;
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -112);
  ctx.lineTo(90, -75);
  ctx.lineTo(82, 28);
  ctx.quadraticCurveTo(72, 92, 0, 124);
  ctx.quadraticCurveTo(-72, 92, -82, 28);
  ctx.lineTo(-90, -75);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 8.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.lineTo(-8, 30);
  ctx.lineTo(40, -24);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/** 4. Light from Darkness (Светлина през ислямска арка) — fanning volumetric light rays pushing back dark storm lines */
function drawLightFromDarkness(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const reveal = easeOutCubic(t / 1.1);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY + 20);

  // Outer drifting dark storm lines receding outward as light grows
  ctx.save();
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = Math.max(0.12, 0.55 - reveal * 0.35);
  for (let i = 0; i < 8; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const shift = reveal * 70 + Math.sin(t * 1.8 + i) * 14;
    const x = side * (190 + (i % 4) * 32 + shift);
    const y = -160 + i * 44;
    ctx.beginPath();
    ctx.moveTo(x - 35, y - 16);
    ctx.lineTo(x + 35, y + 16);
    ctx.stroke();
  }
  ctx.restore();

  // Volumetric golden light rays fanning outward from the arch
  ctx.save();
  for (let i = -3; i <= 3; i++) {
    const spread = i * 0.22 * reveal + 0.03 * Math.sin(t * 1.4 + i);
    const rayLen = (270 + (3 - Math.abs(i)) * 45) * reveal;
    const rayGrad = ctx.createLinearGradient(0, -40, Math.sin(spread) * rayLen, -40 - Math.cos(spread) * rayLen);
    rayGrad.addColorStop(0, p.accentGlow);
    rayGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rayGrad;
    ctx.globalAlpha = 0.38 + 0.14 * Math.sin(t * 2 + i);
    ctx.beginPath();
    ctx.moveTo(-16, -20);
    ctx.lineTo(Math.sin(spread - 0.07) * rayLen, -40 - Math.cos(spread - 0.07) * rayLen);
    ctx.lineTo(Math.sin(spread + 0.07) * rayLen, -40 - Math.cos(spread + 0.07) * rayLen);
    ctx.lineTo(16, -20);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate glowing pointed Islamic arch frame
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 26;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 5.5;
  drawIslamicArchPath(ctx, 0, 155, 250, 320);
  ctx.stroke();

  // Inner concentric arch line
  ctx.shadowBlur = 0;
  ctx.strokeStyle = p.strokeMain;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 22;
  drawIslamicArchPath(ctx, 0, 155, 212, 284);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ground reflection horizon
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-195, 155);
  ctx.lineTo(195, 155);
  ctx.stroke();

  // Hanging glowing Islamic geometric lantern inside the arch (swaying gently)
  const sway = 0.06 * Math.sin(t * 1.8);
  ctx.translate(0, -155);
  ctx.rotate(sway);
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 82);
  ctx.stroke();

  ctx.shadowColor = p.accent;
  ctx.shadowBlur = 28;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(24, 102);
  ctx.lineTo(16, 146);
  ctx.lineTo(0, 162);
  ctx.lineTo(-16, 146);
  ctx.lineTo(-24, 102);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** 5. Comparison Split (Сравнение 2 колони) — dimmed left card vs radiant elevated right card */
function drawComparisonSplit(ctx: any, scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const leftEnter = easeOutBack((t - 0.1) / 0.55);
  const rightEnter = easeOutBack((t - 0.45) / 0.6);
  const floatR = Math.sin(t * 2.2) * 6;

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);

  // Animated vertical dashed divider
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 10]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.moveTo(0, -165);
  ctx.lineTo(0, 165);
  ctx.stroke();
  ctx.setLineDash([]);

  // Left card (Dimmed contrast / ✕)
  ctx.save();
  ctx.translate(-172, 16);
  ctx.scale(leftEnter, leftEnter);
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.warningColor;
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, -135, -135, 270, 270, 26);
  ctx.fill();
  ctx.stroke();

  // Animated X icon
  ctx.strokeStyle = p.warningColor;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-28, -58);
  ctx.lineTo(28, -2);
  ctx.moveTo(28, -58);
  ctx.lineTo(-28, -2);
  ctx.stroke();

  ctx.fillStyle = p.textMuted;
  ctx.font = `800 26px ${displayFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(scene.leftLabel || "СУЕТА", 0, 68);
  ctx.restore();

  // Right card (Radiant glowing truth / ✓)
  ctx.save();
  ctx.translate(172, -12 + floatR);
  ctx.scale(rightEnter, rightEnter);
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 32;
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4.5;
  drawRoundedRectPath(ctx, -142, -145, 284, 290, 28);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Glowing circle + checkmark
  ctx.strokeStyle = p.accentSecondary;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -32, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 7.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-22, -32);
  ctx.lineTo(-5, -14);
  ctx.lineTo(26, -50);
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `800 28px ${displayFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(scene.rightLabel || "ИСТИНА", 0, 74);
  ctx.restore();

  ctx.restore();
}

/** 6. Steps Ladder (3 стъпки нагоре) — 3 ascending pedestals rising sequentially with glowing connectors */
function drawStepsLadder(ctx: any, scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const steps = scene.steps || ["ИСКРЕНОСТ", "ТЪРПЕНИЕ", "ПОСТОЯНСТВО"];

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY + 20);

  const configs = [
    { x: -195, y: 110, h: 90, delay: 0.1 },
    { x: 0, y: 20, h: 180, delay: 0.55 },
    { x: 195, y: -75, h: 275, delay: 1.0 },
  ];

  // Animated dashed rising arrow arc behind steps
  const arrowProg = easeOutCubic((t - 0.3) / 1.4);
  ctx.save();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.2;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 36;
  ctx.beginPath();
  ctx.moveTo(-195, 60);
  ctx.lineTo(-195 + 390 * arrowProg, 60 - 185 * arrowProg);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  configs.forEach((cfg, idx) => {
    const enter = easeOutBack((t - cfg.delay) / 0.55);
    if (enter <= 0.01) return;
    const isTop = idx === 2;
    const bob = isTop ? Math.sin(t * 2.5) * 4 : 0;

    ctx.save();
    ctx.translate(cfg.x, cfg.y + bob + (1 - enter) * 55);
    ctx.globalAlpha = clamp01(enter);

    if (isTop) {
      ctx.shadowColor = p.accentGlow;
      ctx.shadowBlur = 28;
    }
    ctx.fillStyle = isTop ? p.accent : p.cardBg;
    ctx.strokeStyle = isTop ? p.accent : p.cardBorder;
    ctx.lineWidth = isTop ? 4 : 2.5;
    drawRoundedRectPath(ctx, -84, 0, 168, cfg.h, 20);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Step badge circle above bar
    ctx.fillStyle = isTop ? p.strokeMain : p.accent;
    ctx.beginPath();
    ctx.arc(0, -24, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.isLight ? "#FFFFFF" : "#07110E";
    ctx.font = `800 22px ${displayFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(idx + 1), 0, -24);

    // Step label inside pedestal
    ctx.fillStyle = isTop ? (p.isLight ? "#FFFFFF" : "#07110E") : p.textPrimary;
    ctx.font = `800 19px ${displayFont}`;
    ctx.fillText(steps[idx], 0, 42);
    ctx.restore();
  });

  ctx.restore();
}

/** 7. Dhikr Ripples (Вълни на Зикра) — expanding 8-point star waves radiating from luminous medallion */
function drawDhikrRipples(ctx: any, scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.65);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);
  ctx.scale(enter, enter);

  // 5 continuously radiating smooth circular light waves (calm natural ripples, zero star/mandala shapes)
  for (let i = 0; i < 5; i++) {
    const wave = ((t * 0.34 + i / 5) % 1 + 1) % 1;
    const rad = 115 + wave * 200;
    ctx.save();
    ctx.strokeStyle = i % 2 === 0 ? p.accent : p.accentSecondary;
    ctx.globalAlpha = smooth01(wave / 0.14) * (1 - wave) * 0.68;
    ctx.lineWidth = 3.2 * (1 - wave * 0.5);
    if (i % 2 === 1) {
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -t * 22;
    }
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Central breathing octagonal medallion
  const breathe = 1 + 0.045 * Math.sin(t * 2.2);
  ctx.save();
  ctx.scale(breathe, breathe);
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 36;
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, 126, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner fine dashed ring
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 8]);
  ctx.lineDashOffset = t * 18;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center phrase with generous circular inner padding
  ctx.fillStyle = p.textPrimary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  drawFittedHeadline(ctx, scene.centerPhrase || scene.headlineAccent, 0, 0, 174, 24, 16);
  ctx.restore();

  ctx.restore();
}

/** 8. Hourglass Time (Пясъчен часовник) — real falling golden sand particles + emptying/filling chambers */
function drawHourglassTime(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.65);
  const sandProg = clamp01(0.15 + (t / 9.0) * 0.72); // Smoothly drains across scene duration

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);
  ctx.scale(enter, enter);

  // Orbiting subtle time ring
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Top & Bottom ornate golden caps
  ctx.fillStyle = p.accent;
  drawRoundedRectPath(ctx, -118, -172, 236, 20, 10);
  ctx.fill();
  drawRoundedRectPath(ctx, -118, 152, 236, 20, 10);
  ctx.fill();

  // Glass outline
  ctx.save();
  ctx.strokeStyle = p.strokeMain;
  ctx.lineWidth = 4.5;
  ctx.fillStyle = p.cardBg;
  ctx.beginPath();
  ctx.moveTo(-98, -152);
  ctx.bezierCurveTo(-98, -55, -18, -22, -12, 0);
  ctx.bezierCurveTo(-18, 22, -98, 55, -98, 152);
  ctx.lineTo(98, 152);
  ctx.bezierCurveTo(98, 55, 18, 22, 12, 0);
  ctx.bezierCurveTo(18, -22, 98, -55, 98, -152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Upper draining sand triangle
  const topRemaining = 1 - sandProg;
  const topH = 115 * topRemaining;
  const topHalfW = 76 * topRemaining;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(-topHalfW, -10 - topH);
  ctx.lineTo(topHalfW, -10 - topH);
  ctx.closePath();
  ctx.fill();

  // Lower filling sand mound
  const botH = 115 * sandProg;
  const botHalfW = 86 * Math.min(1, 0.35 + sandProg * 0.7);
  ctx.beginPath();
  ctx.moveTo(-botHalfW, 148);
  ctx.quadraticCurveTo(0, 148 - botH * 1.45, botHalfW, 148);
  ctx.closePath();
  ctx.fill();

  // Falling golden sand stream & animated grains
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.2;
  ctx.setLineDash([4, 6]);
  ctx.lineDashOffset = -t * 140;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(0, 148 - botH * 0.65);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.restore();
}

/** 9. Open Book & Rays (Разтворена книга и знание) — gently breathing pages + rising golden light rays */
function drawOpenBookRays(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.65);
  const pageLift = Math.sin(t * 2.0) * 8;

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY + 30);
  ctx.scale(enter, enter);

  // Rising golden light rays from the center of the book
  ctx.save();
  for (let i = -2; i <= 2; i++) {
    const ang = i * 0.25 + 0.03 * Math.sin(t * 1.6 + i);
    const len = 220 + (2 - Math.abs(i)) * 38;
    const g = ctx.createLinearGradient(0, -10, Math.sin(ang) * len, -10 - Math.cos(ang) * len);
    g.addColorStop(0, p.accentGlow);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 2.4 + i);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(ang) * len, -10 - Math.cos(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  // Glowing geometric dome arc above the book
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([8, 10]);
  ctx.lineDashOffset = -t * 20;
  ctx.beginPath();
  ctx.arc(0, -40, 195, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.setLineDash([]);

  // Minimalist open book (clean double curved pages, zero distorted text)
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 22;
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4.5;

  // Left page
  ctx.beginPath();
  ctx.moveTo(0, 110);
  ctx.quadraticCurveTo(-90, 82 - pageLift * 0.4, -195, 102 - pageLift);
  ctx.lineTo(-195, -40 - pageLift);
  ctx.quadraticCurveTo(-90, -64 - pageLift * 0.4, 0, -25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right page
  ctx.beginPath();
  ctx.moveTo(0, 110);
  ctx.quadraticCurveTo(90, 82 - pageLift * 0.4, 195, 102 - pageLift);
  ctx.lineTo(195, -40 - pageLift);
  ctx.quadraticCurveTo(90, -64 - pageLift * 0.4, 0, -25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Subtle decorative abstract lines on both pages
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2.6;
  for (let row = 0; row < 4; row++) {
    const ry = -8 + row * 24;
    ctx.beginPath();
    ctx.moveTo(-162, ry - pageLift * 0.7);
    ctx.lineTo(-32, ry + 6);
    ctx.moveTo(32, ry + 6);
    ctx.lineTo(162, ry - pageLift * 0.7);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/** 10. Compass Qibla (Компас на правия път) — damped spring needle locking onto radiant North star */
function drawCompassQibla(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.65);
  // Real damped spring needle lock onto North (0 rad)
  const needleAngle =
    1.15 * Math.exp(-2.4 * t) * Math.cos(5.8 * t) + 0.03 * Math.sin(t * 2.2);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);
  ctx.scale(enter, enter);

  // Outer rotating degree ring
  ctx.save();
  ctx.rotate(t * 0.08);
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([4, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, 195, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Compass body ring
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, 162, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cardinal tick marks
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const inner = i % 2 === 0 ? 128 : 142;
    ctx.strokeStyle = i === 6 ? p.accent : p.strokeDim;
    ctx.lineWidth = i % 2 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
    ctx.lineTo(Math.cos(ang) * 156, Math.sin(ang) * 156);
    ctx.stroke();
  }

  // Clean glowing directional diamond beacon above compass (zero star/mandala)
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 20;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(0, -226);
  ctx.lineTo(14, -208);
  ctx.lineTo(0, -190);
  ctx.lineTo(-14, -208);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Swinging diamond needle
  ctx.save();
  ctx.rotate(needleAngle);
  // North half (Glowing gold)
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 20;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(0, -124);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();

  // South half (Muted crisp outline)
  ctx.shadowBlur = 0;
  ctx.fillStyle = p.strokeDim;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.lineTo(20, 0);
  ctx.lineTo(-20, 0);
  ctx.closePath();
  ctx.fill();

  // Center pivot cap
  ctx.fillStyle = p.strokeMain;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** 11. Seed to Tree (Дърво на добрите дела / Садака Джария) — golden seed sprouts into growing luminous branches & leaves */
function drawSeedToTree(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const trunkProg = easeOutCubic(t / 1.1);
  const branchProg = easeOutCubic((t - 0.55) / 0.9);
  const leafProg = easeOutBack((t - 1.0) / 0.7);
  const sway = Math.sin(t * 1.7) * 5;

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY + 145);

  // Ground horizon & glowing seed
  ctx.strokeStyle = p.strokeDim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-180, 0);
  ctx.lineTo(180, 0);
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.ellipse(0, 4, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Growing trunk
  const trunkH = 195 * trunkProg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.3, -trunkH * 0.5, sway * 0.5, -trunkH);
  ctx.stroke();

  // Symmetrical branches growing outward
  if (branchProg > 0.01) {
    const branches = [
      { sy: -105, ex: -115, ey: -190 },
      { sy: -105, ex: 115, ey: -190 },
      { sy: -155, ex: -85, ey: -255 },
      { sy: -155, ex: 85, ey: -255 },
      { sy: -190, ex: 0, ey: -295 },
    ];
    ctx.strokeStyle = p.strokeMain;
    ctx.lineWidth = 4;
    branches.forEach((b, idx) => {
      const bx = b.ex * branchProg + sway * 0.6;
      const by = b.sy + (b.ey - b.sy) * branchProg;
      ctx.beginPath();
      ctx.moveTo(sway * 0.4, b.sy);
      ctx.lineTo(bx, by);
      ctx.stroke();

      if (leafProg > 0.05) {
        const pulse = 1 + 0.08 * Math.sin(t * 2.4 + idx);
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(leafProg * pulse, leafProg * pulse);
        ctx.shadowColor = p.accentGlow;
        ctx.shadowBlur = 18;
        ctx.fillStyle = idx % 2 === 0 ? p.accent : p.accentSecondary;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
  }

  ctx.restore();
}

/** 12. Key & Door (Ключът към вратата на Дуата / Облекчението) — golden key glides & turns, opening radiant Islamic door */
function drawKeyDoor(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const keySlide = easeOutCubic(t / 0.85);
  const openProg = easeInOutCubic((t - 0.85) / 0.9);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY + 20);

  // Radiant inner light spilling through the opening arched door
  if (openProg > 0.02) {
    const rad = ctx.createRadialGradient(0, -10, 10, 0, -10, 230 * openProg);
    rad.addColorStop(0, p.accentGlow);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(-240, -240, 480, 420);
  }

  // Outer arched doorframe
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 5;
  drawIslamicArchPath(ctx, 0, 145, 220, 290);
  ctx.stroke();

  // Twin opening door panels (sliding smoothly apart)
  const gap = 82 * openProg;
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.strokeMain;
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, -102 - gap * 0.45, -75, Math.max(12, 98 - gap * 0.6), 218, 10);
  ctx.fill();
  ctx.stroke();
  drawRoundedRectPath(ctx, 4 + gap * 1.05, -75, Math.max(12, 98 - gap * 0.6), 218, 10);
  ctx.fill();
  ctx.stroke();

  // Minimalist golden key gliding in from bottom-left and rotating smoothly
  const kx = -170 + 170 * keySlide;
  const ky = 110 - 95 * keySlide;
  const keyAlpha = clamp01(1 - Math.max(0, openProg - 0.35) * 1.8);
  if (keyAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = keyAlpha;
    ctx.translate(kx, ky);
    ctx.rotate(-0.35 + 0.35 * keySlide + openProg * 0.8);
    ctx.shadowColor = p.accentGlow;
    ctx.shadowBlur = 22;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-44, 0, 24, 0, Math.PI * 2);
    ctx.moveTo(-20, 0);
    ctx.lineTo(54, 0);
    ctx.moveTo(28, 0);
    ctx.lineTo(28, 18);
    ctx.moveTo(46, 0);
    ctx.lineTo(46, 14);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** 13. Chain Break (Разкъсване на оковите / Покаяние) — two heavy chain links pull apart & break in a flash of light */
function drawChainBreak(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const breakP = easeOutCubic((t - 0.75) / 0.7);
  // Smooth C∞ pre-break strain vibration that builds and decays seamlessly through t=0.75 (0% snap)
  const tensionEnv = smooth01(t / 0.16) * (1 - smooth01((t - 0.68) / 0.12));
  const tension = Math.sin(t * 28) * 3.2 * tensionEnv;
  const sep = 62 * breakP;
  const colorMix = smooth01((breakP - 0.06) / 0.28);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);

  const drawLink = (tx: number, rot: number, rx0: number) => {
    ctx.save();
    ctx.translate(tx, 0);
    ctx.rotate(rot);
    ctx.lineWidth = 10;
    if (colorMix < 0.995) {
      ctx.globalAlpha = 1 - colorMix;
      ctx.strokeStyle = p.warningColor;
      drawRoundedRectPath(ctx, rx0, -36, 136, 72, 36);
      ctx.stroke();
    }
    if (colorMix > 0.005) {
      ctx.globalAlpha = colorMix;
      ctx.strokeStyle = p.strokeDim;
      drawRoundedRectPath(ctx, rx0, -36, 136, 72, 36);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Left & right chain links pulling apart with smooth color crossfade
  drawLink(-78 - sep + tension, -0.18 * breakP, -78);
  drawLink(78 + sep - tension, 0.18 * breakP, -58);

  // Radiant light burst emerging smoothly from 0 at the break point
  const burstIn = smooth01((breakP - 0.01) / 0.14);
  if (burstIn > 0.005) {
    const burst = Math.sin(clamp01(breakP) * Math.PI);
    ctx.save();
    ctx.shadowColor = p.accentGlow;
    ctx.shadowBlur = 28 * burstIn;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + 0.25;
      const r1 = 22 + breakP * 32;
      const r2 = 58 + breakP * 85;
      ctx.globalAlpha = burstIn * Math.max(0.25, 1 - breakP * 0.55);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.globalAlpha = burstIn * (0.85 * burst + 0.35);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(0, 0, (14 + 10 * Math.sin(t * 3)) * (0.55 + 0.45 * burstIn), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/** 14. Heart Clarity (Пречистване на сърцето / Ихляс) — dark spots dissolve into pure radiant emerald-gold glow */
function drawHeartClarity(ctx: any, _scene: MotionScenePlan, t: number, p: MotionPaletteSpec) {
  const enter = easeOutBack(t / 0.6);
  const clarity = easeInOutCubic((t - 0.35) / 1.8);
  const pulse = 1 + 0.04 * Math.sin(t * 2.5);

  ctx.save();
  ctx.translate(STAGE_CX, STAGE_CY);
  ctx.scale(enter * pulse, enter * pulse);

  // Outer purifying light aura expanding as clarity grows
  const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, 220);
  aura.addColorStop(0, p.accentGlow);
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.25 + 0.75 * clarity;
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Clean minimalist geometric vessel/medallion symbolizing the pure heart
  ctx.save();
  ctx.shadowColor = p.accentGlow;
  ctx.shadowBlur = 12 + 24 * clarity;
  ctx.fillStyle = p.cardBg;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 136, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Dark spots gradually dissolving away as clarity approaches 1
  const spots = [
    { x: -46, y: -32, r: 22 },
    { x: 42, y: -18, r: 18 },
    { x: -18, y: 44, r: 24 },
    { x: 34, y: 36, r: 16 },
  ];
  spots.forEach((sp, i) => {
    const fade = clamp01(1 - clarity * (1.1 + i * 0.12));
    if (fade > 0.02) {
      ctx.fillStyle = p.warningColor;
      ctx.globalAlpha = fade * 0.55;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * fade, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;

  // Pure luminous core emerging in the center
  ctx.save();
  ctx.shadowColor = p.accent;
  ctx.shadowBlur = 28 * clarity;
  ctx.fillStyle = p.accent;
  ctx.globalAlpha = 0.25 + 0.75 * clarity;
  ctx.beginPath();
  ctx.arc(0, 0, 28 + 26 * clarity, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

// =========================================================================
// TEMPLATE 15: BELIEVER WALKING PATH (2D Faceless Salafi Silhouette — Shaykh Ibn Uthaymeen fatwa)
// Zero facial features (no eyes/nose/mouth/fingers/3D realism) — pure flat 2D explainer motion!
// =========================================================================
function drawBelieverWalkingPath(ctx: any, _scene: MotionScenePlan, localT: number, palette: MotionPaletteSpec) {
  const appear = easeOutCubic(localT / 0.55);
  const cx = STAGE_CX;
  const baseY = STAGE_CY + 135;

  ctx.save();
  // Illuminated perspective path receding forward with moving golden stepping stones
  const pathGrad = ctx.createLinearGradient(cx, baseY - 220, cx, baseY + 20);
  pathGrad.addColorStop(0, palette.accentGlow);
  pathGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pathGrad;
  ctx.globalAlpha = 0.32 * appear;
  ctx.beginPath();
  ctx.moveTo(cx - 28, baseY - 210);
  ctx.lineTo(cx + 28, baseY - 210);
  ctx.lineTo(cx + 210, baseY + 25);
  ctx.lineTo(cx - 210, baseY + 25);
  ctx.closePath();
  ctx.fill();

  // Animated glowing path guide rails
  ctx.globalAlpha = 0.85 * appear;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 205);
  ctx.lineTo(cx - 195, baseY + 20);
  ctx.moveTo(cx + 26, baseY - 205);
  ctx.lineTo(cx + 195, baseY + 20);
  ctx.stroke();

  // Flowing stepping bars scrolling toward viewer for strong forward momentum
  for (let i = 0; i < 6; i++) {
    const flow = (((localT * 0.72 + i / 6) % 1) + 1) % 1;
    const y = baseY - 195 + flow * flow * 215;
    const halfW = 18 + flow * flow * 145;
    ctx.globalAlpha = Math.sin(flow * Math.PI) * 0.75 * appear;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.5 + flow * 3;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, y);
    ctx.lineTo(cx + halfW, y);
    ctx.stroke();
  }

  // Radiant horizon beacon ahead
  const horizonPulse = 1 + 0.14 * Math.sin(localT * 4.2);
  ctx.globalAlpha = 0.9 * appear;
  ctx.fillStyle = palette.accent;
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(cx, baseY - 210, 14 * horizonPulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Clean 2D faceless silhouette walking forward with smooth C∞ articulated stride (0% C0 bob or knee kink!)
  const walkPh = localT * 5.8;
  const stride = Math.sin(walkPh);
  const bob = -4.5 * (1 + Math.cos(walkPh * 2)); // C∞ smooth double-frequency gait bounce (zero V-cusp jerk)
  const shoulderRoll = Math.sin(walkPh - 0.35) * 3.2;
  const hemSway = Math.sin(walkPh - 0.85) * 5.5;
  const figX = cx + Math.sin(walkPh) * 2.2;
  const figY = baseY - 18 + bob;

  ctx.save();
  ctx.translate(figX, figY);
  ctx.globalAlpha = appear;

  // Soft ground shadow under feet (responsive squash/stretch with gait height)
  const shadowScale = 1 - (-bob / 9) * 0.14;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 18 - bob, 42 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const silColor = palette.isLight ? palette.strokeMain : "#FAF7F0";
  ctx.fillStyle = silColor;
  ctx.strokeStyle = silColor;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Articulated 2-segment legs with C∞ smooth knee flex & swing-phase heel lift (0% heel-strike/toe-off kink!)
  const leftSwing = smoothHalfWave(Math.cos(walkPh));
  const rightSwing = smoothHalfWave(-Math.cos(walkPh));
  const lKneeX = -10 + stride * 14;
  const lKneeY = -22 - leftSwing * 5;
  const lFootX = -10 + stride * 24;
  const lFootY = 6 - leftSwing * 8;
  const rKneeX = 10 - stride * 14;
  const rKneeY = -22 - rightSwing * 5;
  const rFootX = 10 - stride * 24;
  const rFootY = 6 - rightSwing * 8;

  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-10, -48);
  ctx.lineTo(lKneeX, lKneeY);
  ctx.lineTo(lFootX, lFootY);
  ctx.moveTo(10, -48);
  ctx.lineTo(rKneeX, rKneeY);
  ctx.lineTo(rFootX, rFootY);
  ctx.stroke();

  // Flowing modest thobe/cloak torso with delayed hem follow-through
  ctx.beginPath();
  ctx.moveTo(-22 + shoulderRoll * 0.4, -124);
  ctx.quadraticCurveTo(shoulderRoll * 0.3, -132, 22 + shoulderRoll * 0.4, -124);
  ctx.lineTo(30 + hemSway, -34);
  ctx.quadraticCurveTo(hemSway * 0.5, -26, -30 + hemSway, -34);
  ctx.closePath();
  ctx.fill();

  // Articulated 2-segment arms with phase-delayed forearm swing opposite to legs
  const armLag = Math.sin(walkPh - 0.55);
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-22 + shoulderRoll * 0.4, -114);
  ctx.lineTo(-30 - stride * 7, -90);
  ctx.lineTo(-35 - armLag * 14, -66);
  ctx.moveTo(22 + shoulderRoll * 0.4, -114);
  ctx.lineTo(30 + stride * 7, -90);
  ctx.lineTo(35 + armLag * 14, -66);
  ctx.stroke();

  // Completely featureless 2D head circle (0 eyes, 0 nose, 0 mouth) with subtle rim halo & gentle cadence nod
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(shoulderRoll * 0.45, -158 + Math.cos(walkPh * 2 - 0.4) * 1.4, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// =========================================================================
// TEMPLATE 16: BELIEVER DUA HANDS (2D Faceless Silhouette raising hands + ascending light)
// =========================================================================
function drawBelieverDuaHands(ctx: any, _scene: MotionScenePlan, localT: number, palette: MotionPaletteSpec) {
  const appear = easeOutCubic(localT / 0.55);
  const cx = STAGE_CX;
  const cy = STAGE_CY + 60;
  const breathe = Math.sin(localT * 2.4) * 6 + Math.sin(localT * 1.15 + 0.5) * 1.8;
  const chestLift = Math.sin(localT * 2.4 - 0.25) * 2.8;
  const headLift = Math.sin(localT * 2.4 - 0.48) * 3.4;
  const elbowSway = Math.sin(localT * 1.4) * 3.2;

  ctx.save();
  ctx.globalAlpha = appear;

  // Ascending golden light beams rising continuously from the raised hands
  for (let i = -2; i <= 2; i++) {
    const beamX = cx + i * 32;
    const wave = 0.5 + 0.5 * Math.sin(localT * 3.6 + i * 1.1);
    const beamGrad = ctx.createLinearGradient(beamX, cy - 30, beamX, cy - 270);
    beamGrad.addColorStop(0, palette.accent);
    beamGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 3 + wave * 3;
    ctx.globalAlpha = (0.28 + 0.42 * wave) * appear;
    ctx.beginPath();
    ctx.moveTo(beamX, cy - 35 + breathe);
    ctx.lineTo(beamX + i * 14, cy - 260);
    ctx.stroke();
  }

  // Rising glowing light orbs (prayers ascending)
  for (let i = 0; i < 9; i++) {
    const p = ((localT * 0.65 + i / 9) % 1 + 1) % 1;
    const ox = cx + Math.sin(p * 6 + i * 2) * (24 + p * 48);
    const oy = cy - 45 - p * 230;
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9 * appear;
    ctx.fillStyle = i % 2 === 0 ? palette.accent : palette.accentSecondary;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(ox, oy, 3.5 + (1 - p) * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Clean 2D faceless upper-body silhouette + two raised curved silhouette hands (0 fingers, 0 facial features)
  const silColor = palette.isLight ? palette.strokeMain : "#FAF7F0";
  ctx.globalAlpha = appear;
  ctx.fillStyle = silColor;
  ctx.strokeStyle = silColor;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Shoulders & torso with organic rib-cage breath expansion
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy + 95);
  ctx.quadraticCurveTo(cx - 53 - chestLift * 0.4, cy + 8 + chestLift * 0.5, cx, cy + 4 + chestLift * 0.8);
  ctx.quadraticCurveTo(cx + 53 + chestLift * 0.4, cy + 8 + chestLift * 0.5, cx + 56, cy + 95);
  ctx.closePath();
  ctx.fill();

  // Featureless 2D head circle (phase-delayed gentle upward supplication lift)
  ctx.beginPath();
  ctx.arc(cx, cy - 38 + headLift, 28, 0, Math.PI * 2);
  ctx.fill();

  // Two raised arms & cupped 2D silhouette palms (gentle synchronized breathing & elbow follow-through)
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(cx - 46, cy + 32 + chestLift * 0.4);
  ctx.quadraticCurveTo(cx - 86 - elbowSway, cy + 6 + breathe * 0.5, cx - 64, cy - 32 + breathe);
  ctx.moveTo(cx + 46, cy + 32 + chestLift * 0.4);
  ctx.quadraticCurveTo(cx + 86 + elbowSway, cy + 6 + breathe * 0.5, cx + 64, cy - 32 + breathe);
  ctx.stroke();

  // Cupped palm arcs glowing softly with golden rim
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 5;
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx - 56, cy - 42 + breathe, 18, 0.3, Math.PI * 0.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 56, cy - 42 + breathe, 18, Math.PI * 0.05, Math.PI - 0.3);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// TEMPLATE 17: BELIEVER SUJOOD PEACE (2D Faceless Silhouette in Sujood + Sakina Waves)
// =========================================================================
function drawBelieverSujoodPeace(ctx: any, _scene: MotionScenePlan, localT: number, palette: MotionPaletteSpec) {
  const appear = easeOutCubic(localT / 0.55);
  const cx = STAGE_CX;
  const floorY = STAGE_CY + 105;

  ctx.save();
  // Continuous expanding Sakina (tranquility) waves radiating from the Sujood point (smooth fade-in = 0% pop)
  for (let i = 0; i < 4; i++) {
    const waveP = ((localT * 0.55 + i / 4) % 1 + 1) % 1;
    const radius = 35 + waveP * 255;
    ctx.globalAlpha = smooth01(waveP / 0.14) * (1 - waveP) * 0.68 * appear;
    ctx.strokeStyle = i % 2 === 0 ? palette.accent : palette.accentSecondary;
    ctx.lineWidth = 3.5 * (1 - waveP * 0.6);
    ctx.beginPath();
    ctx.arc(cx + 45, floorY - 10, radius, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Soft feathered prayer-spot ground sheen (radial alpha falloff to 0 — no hard ruler line)
  ctx.save();
  ctx.translate(cx, floorY);
  ctx.scale(1, 14 / 215);
  const matGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 215);
  matGlow.addColorStop(0, palette.accent);
  matGlow.addColorStop(0.55, palette.accentGlow);
  matGlow.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.globalAlpha = 0.42 * appear;
  ctx.fillStyle = matGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 215, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Clean 2D faceless silhouette in peaceful Sujood (side profile, zero facial features, layered calm breath)
  const breathe = Math.sin(localT * 1.9) * 3.2;
  const shoulderBreath = Math.sin(localT * 1.9 - 0.35) * 2.1;
  const silColor = palette.isLight ? palette.strokeMain : "#FAF7F0";
  ctx.globalAlpha = appear;
  ctx.fillStyle = silColor;

  // Kneeling & bowed body silhouette with organic breathing spinal curve
  ctx.beginPath();
  ctx.moveTo(cx - 110, floorY - 2);
  ctx.quadraticCurveTo(cx - 105, floorY - 58 + breathe * 0.4, cx - 55, floorY - 74 + breathe);
  ctx.quadraticCurveTo(cx - 5, floorY - 90 + breathe, cx + 38, floorY - 40 + shoulderBreath);
  ctx.lineTo(cx + 48, floorY - 2);
  ctx.lineTo(cx - 18, floorY - 2);
  ctx.quadraticCurveTo(cx - 34, floorY - 34 + breathe * 0.3, cx - 64, floorY - 28);
  ctx.lineTo(cx - 72, floorY - 2);
  ctx.closePath();
  ctx.fill();

  // Featureless 2D head resting gently on the glowing prayer line
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx + 68, floorY - 20 + shoulderBreath * 0.25, 21, 0, Math.PI * 2);
  ctx.fill();

  // Subtle golden glow halo right beneath forehead (symbol of closeness to Allah in Sujood)
  const glowR = 26 + 8 * Math.sin(localT * 3.1);
  const g = ctx.createRadialGradient(cx + 68, floorY, 2, cx + 68, floorY, glowR * 2);
  g.addColorStop(0, palette.accentGlow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx + 68, floorY, glowR * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// TEMPLATE 18: BELIEVER CROSSROADS (2D Faceless Silhouette choosing the Illuminated Path)
// =========================================================================
function drawBelieverCrossroads(ctx: any, scene: MotionScenePlan, localT: number, palette: MotionPaletteSpec) {
  const appear = easeOutCubic(localT / 0.5);
  const cx = STAGE_CX;
  const baseY = STAGE_CY + 145;

  ctx.save();
  ctx.globalAlpha = appear;

  // Left dim/warning dead-end branch
  ctx.strokeStyle = palette.warningColor;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.45 * appear;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(cx - 16, baseY - 50);
  ctx.quadraticCurveTo(cx - 80, baseY - 140, cx - 195, baseY - 210);
  ctx.stroke();
  ctx.setLineDash([]);

  // Right bright golden illuminated Hidayah path
  ctx.globalAlpha = 0.95 * appear;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 6;
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.moveTo(cx + 16, baseY - 50);
  ctx.quadraticCurveTo(cx + 80, baseY - 140, cx + 195, baseY - 210);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Animated pulsing directional light chevrons flowing up the illuminated right path (positive modulo safe)
  for (let i = 0; i < 4; i++) {
    const flow = (((localT * 0.9 + i / 4) % 1) + 1) % 1;
    const px = cx + 22 + flow * 165;
    const py = baseY - 55 - flow * 150;
    ctx.globalAlpha = Math.sin(flow * Math.PI) * 0.95 * appear;
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Labels above left & right paths
  ctx.globalAlpha = 0.85 * appear;
  ctx.font = `800 22px ${displayFont}`;
  ctx.textAlign = "center";
  ctx.fillStyle = palette.warningColor;
  ctx.fillText((scene.leftLabel || "ЗАБЛУДА").slice(0, 14), cx - 165, baseY - 235);
  ctx.fillStyle = palette.accent;
  ctx.fillText((scene.rightLabel || "ИСТИНА").slice(0, 14), cx + 165, baseY - 235);

  // Clean 2D faceless silhouette standing at the crossroads: deliberate weight shift & expressive reach toward the illuminated path!
  const decideP = smooth01(localT / 1.35);
  const breath = Math.sin(localT * 2.1) * 2.2;
  const lean = lerp(-2, 11, decideP) + Math.sin(localT * 1.9) * 2.4;
  const reachAngle = lerp(0.28, 1.32, decideP) + Math.sin(localT * 2.3 - 0.4) * 0.08;
  const silColor = palette.isLight ? palette.strokeMain : "#FAF7F0";
  ctx.globalAlpha = appear;

  // Grounded contact shadow
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  ctx.beginPath();
  ctx.ellipse(cx + lean * 0.2, baseY + 8, 38, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = silColor;
  ctx.strokeStyle = silColor;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Standing legs with purposeful weight shift toward the right path
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 46);
  ctx.lineTo(cx - 18, baseY + 6);
  ctx.moveTo(cx + 12, baseY - 46);
  ctx.lineTo(cx + 22 + decideP * 5, baseY + 6);
  ctx.stroke();

  // Back stabilizing arm
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx - 20 + lean * 0.3, baseY - 114 - breath * 0.5);
  ctx.lineTo(cx - 32 + lean * 0.2, baseY - 86);
  ctx.lineTo(cx - 28 + lean * 0.25, baseY - 58);
  ctx.stroke();

  // Flowing torso
  ctx.beginPath();
  ctx.moveTo(cx - 22 + lean * 0.35, baseY - 120 - breath);
  ctx.quadraticCurveTo(cx + lean * 0.35, baseY - 127 - breath, cx + 22 + lean * 0.35, baseY - 120 - breath);
  ctx.lineTo(cx + 27, baseY - 40);
  ctx.lineTo(cx - 26, baseY - 40);
  ctx.closePath();
  ctx.fill();

  // Articulated 2-segment front arm gesturing decisively toward the illuminated Hidayah path
  const shX = cx + 20 + lean * 0.35;
  const shY = baseY - 114 - breath * 0.6;
  const elX = shX + Math.sin(reachAngle) * 28;
  const elY = shY + Math.cos(reachAngle) * 28;
  const handX = elX + Math.sin(reachAngle + 0.32) * 26;
  const handY = elY + Math.cos(reachAngle + 0.32) * 26;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(elX, elY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Featureless 2D head circle turning & lifting softly toward the light
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(cx + lean * 0.58, baseY - 150 - breath * 0.8, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTemplate(ctx: any, scene: MotionScenePlan, localT: number, palette: MotionPaletteSpec) {
  switch (scene.template) {
    case "balance_scale":
      drawBalanceScale(ctx, scene, localT, palette);
      break;
    case "path_journey":
      drawPathJourney(ctx, scene, localT, palette);
      break;
    case "shield_protection":
      drawShieldProtection(ctx, scene, localT, palette);
      break;
    case "light_from_darkness":
      drawLightFromDarkness(ctx, scene, localT, palette);
      break;
    case "comparison_split":
      drawComparisonSplit(ctx, scene, localT, palette);
      break;
    case "steps_ladder":
      drawStepsLadder(ctx, scene, localT, palette);
      break;
    case "dhikr_ripples":
      drawDhikrRipples(ctx, scene, localT, palette);
      break;
    case "hourglass_time":
      drawHourglassTime(ctx, scene, localT, palette);
      break;
    case "open_book_rays":
      drawOpenBookRays(ctx, scene, localT, palette);
      break;
    case "seed_to_tree":
      drawSeedToTree(ctx, scene, localT, palette);
      break;
    case "key_door":
      drawKeyDoor(ctx, scene, localT, palette);
      break;
    case "chain_break":
      drawChainBreak(ctx, scene, localT, palette);
      break;
    case "heart_clarity":
      drawHeartClarity(ctx, scene, localT, palette);
      break;
    case "believer_walking_path":
      drawBelieverWalkingPath(ctx, scene, localT, palette);
      break;
    case "believer_dua_hands":
      drawBelieverDuaHands(ctx, scene, localT, palette);
      break;
    case "believer_sujood_peace":
      drawBelieverSujoodPeace(ctx, scene, localT, palette);
      break;
    case "believer_crossroads":
      drawBelieverCrossroads(ctx, scene, localT, palette);
      break;
    case "compass_qibla":
    default:
      drawCompassQibla(ctx, scene, localT, palette);
      break;
  }
}

/**
 * Draws the subtle retention progress bar (0% -> 100%), discreet brand handle (@orhan.islam),
 * and optional compact source citation pill (e.g. "40 ХАДИСА #24") in 100% TikTok-safe zones.
 */
function drawRetentionChrome(
  ctx: any,
  tSec: number,
  totalDurationSec: number,
  palette: MotionPaletteSpec,
  options?: { brandHandle?: string; citationLabel?: string },
) {
  const progress = clamp01(tSec / Math.max(1, totalDurationSec));

  ctx.save();
  // 1. Compact Source Citation Pill at y=408 (safely below lowered 2-line 3D top title at y=274..376 and above scene heading y=516)
  const rawCite = (options?.citationLabel || "").trim();
  if (rawCite) {
    const cleanCite = rawCite.replace(/^\[|\]$/g, "").trim().toUpperCase().slice(0, 34);
    ctx.font = `700 20px ${bodyFont}`;
    const textW = ctx.measureText(cleanCite).width;
    const pillW = Math.min(540, textW + 44);
    const pillH = 36;
    const pillX = STAGE_CX - pillW / 2;
    const pillY = 408;

    ctx.fillStyle = palette.cardBg;
    ctx.globalAlpha = 0.82;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 18);
    ctx.fill();

    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.88;
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.globalAlpha = 0.96;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(cleanCite, STAGE_CX, pillY + pillH / 2 + 1);
  }

  // 2. Razor-thin 3px Golden Retention Progress Bar at y=1552 (cleanly BELOW subtitles, leaving 3D floor 100% open!)
  const barW = 280;
  const barH = 3;
  const barX = STAGE_CX - barW / 2;
  const barY = 1552;

  ctx.fillStyle = palette.strokeDim;
  ctx.globalAlpha = 0.28;
  drawRoundedRectPath(ctx, barX, barY, barW, barH, 2);
  ctx.fill();

  const fillW = Math.max(6, barW * progress);
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 0.90;
  ctx.shadowColor = palette.accentGlow;
  ctx.shadowBlur = 8;
  drawRoundedRectPath(ctx, barX, barY, fillW, barH, 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // 3. Discreet Minimalist Brand Signature (@orhan.islam) cleanly below progress bar at y=1578
  const handle = (options?.brandHandle || "@orhan.islam").trim();
  if (handle) {
    ctx.font = `600 16px ${bodyFont}`;
    ctx.fillStyle = palette.textMuted;
    ctx.globalAlpha = 0.34;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    drawTrackedText(ctx, handle.toUpperCase(), STAGE_CX, 1578, 3.0);
  }
  ctx.restore();
}

/**
 * Draws a single string as Blender-style 3D extruded metallic typography on Canvas:
 * - Volumetric 3D cast drop shadow
 * - 10-layer back-to-front 3D depth extrusion with darkened metallic bevel sides
 * - Sculpted brushed metallic front face gradient (24k Gold vs Pearl Silver)
 * - Crisp top rim bevel + animated diagonal Blender specular light sheen
 */
function drawBlender3DExtrudedText(
  ctx: any,
  text: string,
  cx: number,
  cy: number,
  fontSize: number,
  variant: "title" | "gold" | "sacred" | "white" | "arabic",
  tSec: number,
  options?: {
    depthLayers?: number;
    scale?: number;
    tiltSkewX?: number;
    alpha?: number;
    /** 0..1 smooth C2 active-gold overlay blend for seamless active->inactive release */
    goldBlend01?: number;
    emphasisGlow01?: number;
  },
) {
  if (!text) return;
  const isTitle = variant === "title";
  const depth = options?.depthLayers ?? (isTitle ? 6 : 6);
  const scale = options?.scale ?? 1;
  const skewX = options?.tiltSkewX ?? 0;
  const alpha = options?.alpha ?? 1;
  const goldBlend = clamp01(options?.goldBlend01 ?? (variant === "gold" || variant === "arabic" ? 1 : 0));
  const emphasisGlow = clamp01(options?.emphasisGlow01 ?? (variant === "gold" || variant === "arabic" ? 1 : goldBlend));

  const isGold = variant === "gold" || variant === "arabic";
  const isSacred = variant === "sacred";
  const fontName = variant === "arabic" ? `"DejaVu Sans", serif` : displayFont;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(cx, cy);
  if (skewX !== 0) {
    ctx.transform(1, 0, skewX, 1, 0, 0);
  }
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }
  ctx.font = `${variant === "arabic" ? 700 : 900} ${Math.round(fontSize)}px ${fontName}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const strokeColor = "#070A10";
  const outlineWidth = isTitle ? 7.5 : 9.0;

  // 0. Smooth C2 elliptical luminous aura behind active / releasing spoken word (zero abrupt glow snap!)
  if (!isTitle && emphasisGlow > 0.015) {
    const measuredW = Math.max(44, ctx.measureText(text).width);
    const auraRx = measuredW * 0.68;
    const auraRy = fontSize * 0.72;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.scale(1, auraRy / auraRx);
    const ag = ctx.createRadialGradient(0, 0, 4, 0, 0, auraRx);
    ag.addColorStop(
      0,
      isGold
        ? `rgba(255, 224, 110, ${(0.28 * emphasisGlow).toFixed(3)})`
        : `rgba(255, 244, 198, ${(0.18 * emphasisGlow).toFixed(3)})`,
    );
    ag.addColorStop(0.55, `rgba(245, 192, 66, ${(0.09 * emphasisGlow).toFixed(3)})`);
    ag.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, 0, auraRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 1. Clean tight 3D drop shadow (significantly lighter on Title per user preference!)
  ctx.save();
  ctx.shadowColor = isTitle ? "rgba(0, 0, 0, 0.34)" : "rgba(0, 0, 0, 0.52)";
  ctx.shadowBlur = isTitle ? 8 : 13;
  ctx.shadowOffsetX = isTitle ? 1.5 : 2;
  ctx.shadowOffsetY = isTitle ? 5 : 8;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = outlineWidth;
  ctx.strokeText(text, depth * 0.22, depth * 0.95);
  ctx.restore();

  // 2. Back-to-front crisp sculpted 3D extrusion bevel stack
  for (let d = depth; d >= 1; d--) {
    const frac = d / depth; // 1 = back, 0 = front
    const ox = d * 0.24;
    const oy = d * 0.96;
    let sideColor: string;
    if (isGold) {
      sideColor = frac > 0.6 ? "#2A1800" : frac > 0.3 ? "#5C3600" : "#8F5A00";
    } else if (isSacred) {
      sideColor = frac > 0.6 ? "#1E1608" : frac > 0.3 ? "#3E2E10" : "#664D1E";
    } else {
      sideColor = frac > 0.6 ? "#0B0F18" : frac > 0.3 ? "#1E2738" : "#3B4A62";
    }
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = d === depth ? outlineWidth : outlineWidth * 0.85;
    ctx.strokeText(text, ox, oy);
    ctx.fillStyle = sideColor;
    ctx.fillText(text, ox, oy);
  }

  // 3. Crisp black front-face outline for maximum contrast on both light & dark backgrounds
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = outlineWidth * 0.78;
  ctx.strokeText(text, 0, 0);

  // 4. Sculpted Bright Front Face Gradient (crisp vibrant yellow-gold vs pure bright white)
  const halfH = fontSize * 0.52;
  const grad = ctx.createLinearGradient(0, -halfH, 0, halfH);
  if (isGold) {
    grad.addColorStop(0, "#FFF6A3");
    grad.addColorStop(0.42, "#FFD926");
    grad.addColorStop(0.82, "#F5B800");
    grad.addColorStop(1, "#DFA000");
  } else if (isSacred) {
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.55, "#FFF2C2");
    grad.addColorStop(1, "#F5D26B");
  } else {
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.65, "#F7F9FC");
    grad.addColorStop(1, "#E2E8F2");
  }

  ctx.save();
  if (isGold && emphasisGlow > 0.01) {
    ctx.shadowColor = `rgba(255, 215, 0, ${(0.42 * emphasisGlow).toFixed(3)})`;
    ctx.shadowBlur = 6 + 10 * emphasisGlow;
  }
  ctx.fillStyle = grad;
  ctx.fillText(text, 0, 0);
  ctx.restore();

  // 4b. Smooth C2 active-gold face & glow crossfade during 0.14s word release tail (0% 1-frame color snap!)
  if (!isGold && !isTitle && goldBlend > 0.01) {
    const goldFace = ctx.createLinearGradient(0, -halfH, 0, halfH);
    goldFace.addColorStop(0, "#FFF6A3");
    goldFace.addColorStop(0.42, "#FFD926");
    goldFace.addColorStop(0.82, "#F5B800");
    goldFace.addColorStop(1, "#DFA000");
    ctx.save();
    ctx.globalAlpha = clamp01(alpha) * goldBlend;
    ctx.shadowColor = `rgba(255, 215, 0, ${(0.38 * goldBlend).toFixed(3)})`;
    ctx.shadowBlur = 14 * goldBlend;
    ctx.fillStyle = goldFace;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // 5. Subtle diagonal Blender specular sheen with C∞ sine wrap envelope (zero wrap-boundary flash!)
  const textW = Math.max(40, ctx.measureText(text).width);
  const sheenCycle = ((tSec * 0.38) % 2.2) - 0.5;
  if (sheenCycle >= -0.2 && sheenCycle <= 1.2) {
    const sheenNorm = clamp01((sheenCycle + 0.2) / 1.4);
    const sheenEnv = Math.sin(sheenNorm * Math.PI);
    const peakA = (isGold || goldBlend > 0.4 ? 0.44 : 0.30) * sheenEnv;
    if (peakA > 0.005) {
      const sx = (sheenCycle - 0.5) * (textW + 140);
      const sheenGrad = ctx.createLinearGradient(sx - 55, -halfH, sx + 55, halfH);
      sheenGrad.addColorStop(0, "rgba(255,255,255,0)");
      sheenGrad.addColorStop(
        0.5,
        isGold ? `rgba(255,255,240,${peakA.toFixed(3)})` : `rgba(255,255,255,${peakA.toFixed(3)})`,
      );
      sheenGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.save();
      ctx.fillStyle = sheenGrad;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Renders the Blender-grade 3D extruded Top Title (+ optional 3D Citation Pill)
 * and frame-accurate Word-Synced 3D Subtitles strictly inside TikTok 9:16 Safe Zones.
 */
/**
 * Gap-free subtitle cue lookup at frame timestamp `tSec`.
 * Uses exact half-open intervals [startSec, endSec) with a final-cue tail guard and
 * micro-seam fallback (<= 0.12s) so 30fps frames NEVER drop subtitles between cues!
 */
function findActiveSubtitleCue(cues: Subtitle3DCue[], tSec: number): Subtitle3DCue | null {
  if (!cues || cues.length === 0) return null;
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    const isLast = i === cues.length - 1;
    if (tSec >= c.startSec && (isLast ? tSec <= c.endSec + 0.08 : tSec < c.endSec)) {
      return c;
    }
  }
  // Micro-seam safety net: never drop a frame due to 1-3ms floating-point rounding between cues
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    if (tSec >= c.startSec - 0.06 && tSec <= c.endSec + 0.06) {
      return c;
    }
  }
  return null;
}

/**
 * Gap-free active word index lookup inside an active subtitle cue.
 * Keeps the spoken word crisply highlighted in 24K Gold right until the next word starts.
 */
function findActiveSubtitleWordIndex(words: Subtitle3DCue["words"], tSec: number): number {
  if (!words || words.length === 0) return -1;
  if (words.length === 1) return 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const isLast = i === words.length - 1;
    if (tSec >= w.startSec && (isLast ? tSec <= w.endSec + 0.08 : tSec < w.endSec)) {
      return i;
    }
  }
  // If tSec sits between two words in the cue, hold the most recently started word cleanly
  let best = 0;
  for (let i = 0; i < words.length; i++) {
    if (tSec >= words[i].startSec) best = i;
    else break;
  }
  return best;
}

/**
 * Renders two ultra-minimalist, Dark-Luxury retention overlays strictly inside TikTok iPhone 9:16 Safe Zones:
 *  1) 0.0s–2.75s Opening Series & Hook Strip at y=478 (cleanly BELOW y=292..440 Top Title; mutually exclusive
 *     with scene micro-headers which fade in at t>=2.82s -> MATHEMATICALLY ZERO text overlap!)
 *  2) Last 2.6s Follow Micro-Cue at y=1256 (cleanly above y=1408 subtitles & inside x=210..830).
 */
function drawViralSeriesAndFollowOverlays(
  ctx: any,
  titleText: string,
  tSec: number,
  totalDurationSec: number,
  palette: MotionPaletteSpec,
) {
  // 1. 0.0s–2.75s Instant Opening Series Badge (full visibility at Frame 0, cleanly fades BEFORE micro-header at 2.82s!)
  if (tSec <= 2.75) {
    const openAlpha = tSec <= 2.25 ? 1.0 : clamp01((2.75 - tSec) / 0.50);
    if (openAlpha > 0.02) {
      const badgeLabel = buildSeriesBadgeForTitle(titleText);
      ctx.save();
      ctx.globalAlpha = openAlpha;
      ctx.font = `800 20px ${bodyFont}`;
      const textW = ctx.measureText(badgeLabel).width;
      const pillW = Math.min(620, Math.max(240, textW + 64));
      const pillH = 38;
      const badgeCenterY = 478;
      const pillX = STAGE_CX - pillW / 2;
      const pillY = badgeCenterY - pillH / 2;

      ctx.fillStyle = "rgba(5, 9, 18, 0.86)";
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 19);
      ctx.fill();

      ctx.strokeStyle = "rgba(245, 197, 66, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 24K gold indicator dot
      ctx.fillStyle = palette.accent || "#F5C542";
      ctx.beginPath();
      ctx.arc(pillX + 22, badgeCenterY, 5.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFF7DB";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeLabel, STAGE_CX + 8, badgeCenterY + 1, pillW - 48);
      ctx.restore();
    }
  }

  // 2. Final 2.6s Follow Micro-Cue (cleanly parked in the quiet bottom rail y=1665 below subtitles, NEVER slicing across the 3D hero!)
  if (totalDurationSec >= 12 && tSec >= totalDurationSec - 2.6) {
    const closeAlpha = clamp01((tSec - (totalDurationSec - 2.6)) / 0.35);
    if (closeAlpha > 0.02) {
      const cueLabel = "+ ПОСЛЕДВАЙ ЗА СЛЕДВАЩАТА ЧАСТ";
      ctx.save();
      ctx.globalAlpha = closeAlpha * 0.94;
      ctx.font = `800 19px ${bodyFont}`;
      const textW = ctx.measureText(cueLabel).width;
      const pillW = Math.min(580, Math.max(300, textW + 48));
      const pillH = 38;
      const cueCenterY = 1665;
      const pillX = STAGE_CX - pillW / 2;
      const pillY = cueCenterY - pillH / 2;

      ctx.fillStyle = "rgba(5, 9, 18, 0.88)";
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 19);
      ctx.fill();

      ctx.strokeStyle = "rgba(245, 197, 66, 0.78)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = "#F7D060";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cueLabel, STAGE_CX, cueCenterY + 1, pillW - 36);
      ctx.restore();
    }
  }
}

/**
 * Continuous C2 attack + exact-anchor 0.14s release envelope for word-synced karaoke emphasis.
 * Eliminates 1-frame scale/lift/depth snaps at spoken word boundaries at 60fps.
 */
function computeWordEmphasis01(
  wMeta: { startSec: number; endSec: number } | undefined,
  isActive: boolean,
  tSec: number,
  fallbackSingleWord = false,
): number {
  const attackCurve = (dt: number) => {
    const u = clamp01(dt / 0.13);
    const s = smooth01(u);
    return s + 0.14 * Math.sin(u * Math.PI) * (1 - s);
  };
  if (isActive) {
    if (!wMeta) return fallbackSingleWord ? 1 : 0;
    return attackCurve(Math.max(0, tSec - wMeta.startSec));
  }
  if (wMeta && tSec >= wMeta.endSec && tSec < wMeta.endSec + 0.14) {
    const peakAtEnd = attackCurve(Math.max(0, wMeta.endSec - wMeta.startSec));
    const release = smooth01(1 - (tSec - wMeta.endSec) / 0.14);
    return peakAtEnd * release;
  }
  return 0;
}

function drawBlender3DTitleAndSubtitles(
  ctx: any,
  text3d: Structured3DTextTrack,
  tSec: number,
  palette: MotionPaletteSpec,
) {
  // 1. TOP ZONE: Clean 3D Extruded Title strictly BELOW TikTok Search bar (top >= 292px, x = 150..890!)
  const titleEnter = smooth01(clamp01(0.28 + tSec / 0.42));
  const titleFloatY = Math.sin(tSec * 1.2) * 2.0;
  const titleSkew = Math.sin(tSec * 0.75) * 0.016;

  if (text3d.titleLines && text3d.titleLines.length > 0) {
    const cleanTitleLines = text3d.titleLines
      .map((l) => sanitizeCanvasCyrillicLabel(l).toUpperCase())
      .filter(Boolean);
    const lineCount = cleanTitleLines.length;
    if (lineCount > 0) {
      const longestLen = Math.max(1, ...cleanTitleLines.map((l) => l.length));
      let titleFs =
        lineCount >= 3
          ? longestLen > 24
            ? 34
            : 38
          : longestLen > 28
            ? 36
            : longestLen > 24
              ? 40
              : longestLen > 19
                ? 44
                : longestLen > 14
                  ? 48
                  : 52;
      ctx.save();
      ctx.font = `900 ${titleFs}px ${displayFont}`;
      const maxMeasured = Math.max(...cleanTitleLines.map((l) => ctx.measureText(l).width));
      ctx.restore();
      if (maxMeasured > 740) {
        titleFs = Math.max(26, Math.floor(titleFs * (740 / maxMeasured)));
      }

      const lineSpacing = titleFs * (lineCount >= 3 ? 1.12 : 1.16);
      const startY = (lineCount >= 3 ? 306 : 320) + titleFloatY;

      cleanTitleLines.forEach((line, idx) => {
        drawBlender3DExtrudedText(
          ctx,
          line,
          STAGE_CX,
          startY + idx * lineSpacing,
          titleFs,
          "title",
          tSec + idx * 0.15,
          {
            depthLayers: 6,
            scale: 0.94 + 0.06 * titleEnter,
            tiltSkewX: titleSkew,
            alpha: 1.0,
          },
        );
      });
    }
  }

  // 2. BOTTOM SAFE ZONE: 3D Quran Intro Arabic OR 3D Word-Synced Bulgarian Subtitles (y ~ 1385)
  const qIntro = text3d.quranIntro;
  if (qIntro?.arabicText && tSec >= qIntro.startSec && tSec <= qIntro.endSec) {
    const localQ = Math.max(0, tSec - qIntro.startSec);
    const fadeQ = Math.min(smooth01(localQ / 0.24), smooth01((qIntro.endSec - tSec) / 0.24));
    drawBlender3DExtrudedText(ctx, qIntro.arabicText, STAGE_CX, 1385, 66, "arabic", tSec, {
      depthLayers: 6,
      scale: 0.94 + 0.06 * smooth01(localQ / 0.34),
      alpha: fadeQ,
    });
    return;
  }

  const cues = text3d.cues || [];
  const activeCue = findActiveSubtitleCue(cues, tSec);
  if (!activeCue) return;
  const activeWordIdx = findActiveSubtitleWordIndex(activeCue.words, tSec);

  const cueLocalT = Math.max(0, tSec - activeCue.startSec);
  const cueRemT = Math.max(0, activeCue.endSec - tSec);
  const cueEnter = smooth01(cueLocalT / 0.14);
  const cueExit = smooth01(cueRemT / 0.16);
  const cueAlpha = smooth01(cueLocalT / 0.10) * cueExit;
  if (cueAlpha <= 0.005) return;

  const subFs = activeCue.fontSize || 66;
  const lineSpacing = subFs * 1.24;
  const baseCenterY = 1385;
  const totalBlockH = (activeCue.lines.length - 1) * lineSpacing;
  const firstLineY = baseCenterY - totalBlockH / 2 + (1 - cueEnter) * 11 - (1 - cueExit) * 7;

  let wordCursor = 0;
  for (let lIdx = 0; lIdx < activeCue.lines.length; lIdx++) {
    const tokens = activeCue.lines[lIdx].split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;

    ctx.save();
    ctx.font = `900 ${Math.round(subFs)}px ${displayFont}`;
    const spaceW = Math.max(16, ctx.measureText(" ").width * 1.12);
    const tokenWidths = tokens.map((tok) => ctx.measureText(tok).width * 1.03);
    ctx.restore();

    const totalLineW =
      tokenWidths.reduce((sum, w) => sum + w, 0) + spaceW * Math.max(0, tokens.length - 1);
    const maxSafeW = 720;
    const lineFitScale = totalLineW > maxSafeW ? maxSafeW / totalLineW : 1;
    let curX = STAGE_CX - (totalLineW * lineFitScale) / 2;
    const lineY = firstLineY + lIdx * lineSpacing;

    for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
      const tok = tokens[tIdx];
      const curWordIdx = wordCursor;
      const wMeta = activeCue.words[curWordIdx];
      wordCursor++;

      const wHalf = (tokenWidths[tIdx] * lineFitScale) / 2;
      const wordCenterX = curX + wHalf;
      curX += tokenWidths[tIdx] * lineFitScale + spaceW * lineFitScale;

      const isActive =
        activeWordIdx >= 0 ? curWordIdx === activeWordIdx : activeCue.words.length <= 1;

      const wordEmphasis = computeWordEmphasis01(
        wMeta,
        isActive,
        tSec,
        activeCue.words.length <= 1,
      );
      const wordScalePop = 1 + 0.068 * wordEmphasis;
      const wordLiftY = -2.6 * wordEmphasis;

      const variant = wMeta?.isTitleWord
        ? "white"
        : isActive
          ? "gold"
          : wMeta?.isSacred
            ? "sacred"
            : "white";

      drawBlender3DExtrudedText(
        ctx,
        tok,
        wordCenterX,
        lineY + wordLiftY,
        subFs * lineFitScale,
        variant,
        tSec + tIdx * 0.12,
        {
          depthLayers: 6,
          scale: (0.95 + 0.05 * cueEnter) * wordScalePop,
          tiltSkewX: Math.sin(tSec * 0.9) * 0.014,
          alpha: cueAlpha,
          goldBlend01: wMeta?.isTitleWord ? 0 : wordEmphasis,
          emphasisGlow01: wordEmphasis,
        },
      );
    }
  }
}

// ============================================================================
// SABR 2D (@sabr.stories4) TWO-TONE CONDENSED & DARK-STAGE TYPOGRAPHY
// ============================================================================

const SABR_TEXT_CX = 490; // Balanced inside TikTok right-rail corridor (x = 140..840, strictly within 100..860)
const SABR_TEXT_MAX_W = 700;
const SABR_ARABIC_FONT = '"DejaVu Serif", "FreeSerif", "DejaVu Sans", serif';

interface SabrCaptionToken {
  text: string;
  wordIdx: number;
}

/**
 * Normalizes a cue's lines (or opening titleLines) into 1 or 2 visually balanced lines
 * while preserving exact 1:1 `wordIdx` mapping into `Subtitle3DCue.words`.
 */
export function normalizeSabrTwoLines(rawLines: string[], preferSingleLine: boolean): SabrCaptionToken[][] {
  const perLineTokens: SabrCaptionToken[][] = [];
  let cursor = 0;
  let lastNormWord = "";
  for (const raw of rawLines) {
    const clean = sanitizeCanvasCyrillicLabel(raw || "").toUpperCase();
    const toks = clean.split(/\s+/).filter(Boolean);
    if (toks.length === 0) continue;
    const row: SabrCaptionToken[] = [];
    for (const tok of toks) {
      const norm = tok.replace(/[.,!?;:„“"«»()—–-]+/g, "").trim();
      const idx = cursor++;
      if (norm.length >= 2 && norm === lastNormWord) {
        const prevRow = row.length > 0 ? row : perLineTokens[perLineTokens.length - 1];
        if (prevRow && prevRow.length > 0) {
          const prevTok = prevRow[prevRow.length - 1];
          prevTok.text = prevTok.text.replace(/[,;:]+$/u, "");
          const trailingPunct = tok.match(/[.!?]+$/u)?.[0];
          if (trailingPunct && !/[.!?]+$/u.test(prevTok.text)) {
            prevTok.text += trailingPunct;
          }
        }
        continue;
      }
      if (norm.length > 0) {
        lastNormWord = norm;
      }
      row.push({ text: tok, wordIdx: idx });
    }
    if (row.length > 0) {
      perLineTokens.push(row);
    }
  }
  const allTokens = perLineTokens.flat();
  if (allTokens.length === 0) return [];

  if (preferSingleLine && allTokens.length <= 3) {
    return [allTokens];
  }

  // If already 2 balanced lines, preserve natural cue line break
  if (perLineTokens.length === 2) {
    return perLineTokens;
  }

  // If 1 short line (<= 3 words or <= 17 chars), keep punchy single-line layout
  if (perLineTokens.length === 1) {
    const joinedLen = allTokens.map((t) => t.text).join(" ").length;
    if (allTokens.length <= 3 || joinedLen <= 17) {
      return [allTokens];
    }
  }

  // Rebalance 1 long line or 3+ lines into 2 crisp equal-weight lines (Line 1 white, Line 2 amber-gold)
  const totalChars = allTokens.reduce((sum, t) => sum + t.text.length + 1, 0);
  let bestSplit = Math.max(1, Math.floor(allTokens.length / 2));
  let bestDiff = Infinity;
  let running = 0;
  for (let i = 1; i < allTokens.length; i++) {
    running += allTokens[i - 1].text.length + 1;
    const diff = Math.abs(totalChars - running * 2);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }
  return [allTokens.slice(0, bestSplit), allTokens.slice(bestSplit)];
}

/**
 * Bulgarian weak stopwords (prepositions, conjunctions, particles, short pronouns/auxiliaries)
 * that must NEVER be selected as the warm amber-gold focal highlight word on 1-line Sabr captions.
 */
const BG_WEAK_STOPWORDS = new Set<string>([
  "в",
  "във",
  "на",
  "за",
  "от",
  "с",
  "със",
  "к",
  "към",
  "и",
  "а",
  "но",
  "или",
  "да",
  "се",
  "си",
  "е",
  "са",
  "бе",
  "по",
  "до",
  "през",
  "над",
  "под",
  "при",
  "че",
  "като",
  "който",
  "която",
  "което",
  "които",
  "тази",
  "този",
  "това",
  "тези",
  "ни",
  "ви",
  "му",
  "й",
  "им",
  "го",
  "ги",
  "ме",
  "те",
  "не",
  "ще",
  "би",
  "ли",
  "ми",
  "ти",
]);

function normalizeBgStopwordToken(raw: string): string {
  return String(raw || "")
    .toLowerCase()
    .replace(/ѝ/g, "й")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .trim();
}

/**
 * Picks the focal gold highlight token index for a 1-line Sabr caption:
 * - Last token in `row` whose normalized text is NOT in `BG_WEAK_STOPWORDS`
 * - Fallback to the longest token in `row` if all tokens are stopwords
 */
function findSabrSingleLineGoldTokenIndex(row: SabrCaptionToken[]): number {
  if (row.length <= 1) return 0;
  for (let i = row.length - 1; i >= 0; i--) {
    const norm = normalizeBgStopwordToken(row[i].text);
    if (norm.length > 0 && !BG_WEAK_STOPWORDS.has(norm)) {
      return i;
    }
  }
  let bestIdx = row.length - 1;
  let bestLen = -1;
  for (let i = 0; i < row.length; i++) {
    const len = normalizeBgStopwordToken(row[i].text).length || row[i].text.length;
    if (len >= bestLen) {
      bestLen = len;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Draws a wide-tracked uppercase word-by-word line for `@sabr.stories4` `void_glow` dark stage
 * (matches `step_47_shot_1.png` and `step_54_shot_2.png`).
 */
function drawSabrVoidTrackedLine(
  ctx: any,
  tokens: SabrCaptionToken[],
  y: number,
  fontSize: number,
  trackingPx: number,
  lineRole: "white" | "gold" | "split_last_gold",
  activeWordIdx: number,
  alpha: number,
  wordsMeta?: Subtitle3DCue["words"],
  tSec = 0,
  pulse = 0,
) {
  if (tokens.length === 0 || alpha <= 0.01) return;

  ctx.save();
  ctx.font = `600 ${Math.round(fontSize)}px ${bodyFont}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  const measureTrackedWord = (word: string, track: number): number => {
    const chars = Array.from(word);
    if (chars.length === 0) return 0;
    let w = 0;
    for (let i = 0; i < chars.length; i++) {
      w += ctx.measureText(chars[i]).width;
      if (i < chars.length - 1) w += track;
    }
    return w;
  };

  let track = trackingPx;
  let spaceW = Math.max(16, fontSize * 0.44) + track * 1.15;
  let wordWidths = tokens.map((t) => measureTrackedWord(t.text, track));
  let totalW = wordWidths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, tokens.length - 1);

  let scale = 1;
  if (totalW > SABR_TEXT_MAX_W) {
    track = Math.max(1.2, track * 0.55);
    // Keep inter-word spacing wide enough for peak active-word expansion (~5% scale) to never collide with neighbors
    spaceW = Math.max(15, fontSize * 0.42) + track * 1.1;
    wordWidths = tokens.map((t) => measureTrackedWord(t.text, track));
    totalW = wordWidths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, tokens.length - 1);
    if (totalW > SABR_TEXT_MAX_W) {
      scale = SABR_TEXT_MAX_W / totalW;
    }
  }

  ctx.translate(SABR_TEXT_CX, y);
  if (scale < 1) {
    ctx.scale(scale, scale);
  }
  ctx.globalAlpha = clamp01(alpha);

  const singleLineGoldIdx =
    lineRole === "split_last_gold" ? findSabrSingleLineGoldTokenIndex(tokens) : -1;

  let curX = -totalW / 2;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const isGoldSlot =
      lineRole === "gold" ||
      (lineRole === "split_last_gold" && (tokens.length === 1 || i === singleLineGoldIdx));
    const isActive = activeWordIdx >= 0 && tok.wordIdx === activeWordIdx;
    const wMeta = wordsMeta?.[tok.wordIdx];
    const wordEmphasis = wordsMeta
      ? computeWordEmphasis01(wMeta, isActive, tSec, wordsMeta.length <= 1)
      : isActive
        ? 1
        : 0;
    const em = clamp01(wordEmphasis);

    const fillColor = isGoldSlot
      ? `rgb(${Math.round(lerp(230, 255, em))}, ${Math.round(lerp(169, 218, em))}, ${Math.round(lerp(59, 114, em))})`
      : `rgb(255, ${Math.round(lerp(255, 250, em))}, ${Math.round(lerp(255, 228, em))})`;

    const wordCx = curX + wordWidths[i] * 0.5;
    // Collision-proof horizontal scale bound: prevents active wide Cyrillic words from crowding neighbors!
    const desiredBoost = 0.036 + pulse * 0.018;
    const safeBoostCap =
      tokens.length > 1
        ? Math.min(desiredBoost, (spaceW * 0.40) / Math.max(32, wordWidths[i] * 0.5))
        : desiredBoost;
    const wordScale = 1 + em * safeBoostCap;
    const wordLiftY = -em * (1.6 + pulse * 1.0);

    ctx.save();
    ctx.translate(wordCx, wordLiftY);
    if (Math.abs(wordScale - 1) > 0.001) {
      ctx.scale(wordScale, wordScale);
    }

    // Soft unclipped luminous elliptical bloom behind emphasized spoken word
    if (em > 0.015) {
      const haloRx = Math.max(36, wordWidths[i] * 0.64);
      const haloRy = Math.max(18, fontSize * 0.62);
      ctx.save();
      ctx.scale(1, haloRy / haloRx);
      const hg = ctx.createRadialGradient(0, 0, 3, 0, 0, haloRx);
      hg.addColorStop(
        0,
        isGoldSlot
          ? `rgba(255, 212, 106, ${((0.20 + pulse * 0.08) * em).toFixed(3)})`
          : `rgba(255, 246, 216, ${((0.14 + pulse * 0.06) * em).toFixed(3)})`,
      );
      hg.addColorStop(1, "rgba(255, 212, 106, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, 0, haloRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = fillColor;
    if (em > 0.02) {
      ctx.shadowColor = isGoldSlot
        ? `rgba(255, 210, 104, ${(0.28 + 0.50 * em).toFixed(3)})`
        : `rgba(255, 245, 210, ${(0.12 + 0.50 * em).toFixed(3)})`;
      ctx.shadowBlur = 7 + 7 * em;
    } else if (isGoldSlot) {
      ctx.shadowColor = "rgba(230, 169, 59, 0.28)";
      ctx.shadowBlur = 8;
    } else {
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 6;
    }

    let cxChar = -wordWidths[i] * 0.5;
    const chars = Array.from(tok.text);
    for (let c = 0; c < chars.length; c++) {
      ctx.fillText(chars[c], cxChar, 0);
      cxChar += ctx.measureText(chars[c]).width + track;
    }

    // Whisper-crisp C2-eased tapered golden sync underline beneath active Mode A void-glow spoken word
    if (em > 0.04) {
      const ulW = Math.max(20, wordWidths[i] * (0.44 + 0.44 * em));
      const ulY = fontSize * 0.56;
      ctx.save();
      ctx.shadowBlur = 0;
      const ulG = ctx.createLinearGradient(-ulW * 0.5, ulY, ulW * 0.5, ulY);
      ulG.addColorStop(0, "rgba(255, 220, 128, 0)");
      ulG.addColorStop(0.5, `rgba(255, 226, 140, ${(0.76 * em).toFixed(3)})`);
      ulG.addColorStop(1, "rgba(255, 220, 128, 0)");
      ctx.fillStyle = ulG;
      ctx.fillRect(-ulW * 0.5, ulY, ulW, 2.2);
      ctx.restore();
    }
    ctx.restore();

    curX += wordWidths[i] + spaceW;
  }

  ctx.restore();
}

/**
 * Draws glowing warm-gold Arabic calligraphy cleanly centered inside the TikTok top safe corridor.
 */
function drawSabrGlowingArabic(
  ctx: any,
  arabicText: string,
  y: number,
  fontSize: number,
  alpha: number,
  withThinOutline = false,
) {
  const clean = String(arabicText || "").trim();
  if (!clean || alpha <= 0.01) return;

  ctx.save();
  let fs = fontSize;
  ctx.font = `700 ${Math.round(fs)}px ${SABR_ARABIC_FONT}`;
  const measured = ctx.measureText(clean).width;
  if (measured > SABR_TEXT_MAX_W) {
    fs = Math.max(26, Math.floor(fs * (SABR_TEXT_MAX_W / measured)));
    ctx.font = `700 ${Math.round(fs)}px ${SABR_ARABIC_FONT}`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = clamp01(alpha);

  // Soft warm golden bloom pass
  ctx.save();
  ctx.shadowColor = "rgba(240, 192, 80, 0.82)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "rgba(240, 192, 80, 0.42)";
  ctx.fillText(clean, SABR_TEXT_CX, y, SABR_TEXT_MAX_W);
  ctx.restore();

  if (withThinOutline) {
    ctx.strokeStyle = "#090C12";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.strokeText(clean, SABR_TEXT_CX, y, SABR_TEXT_MAX_W);
  }

  ctx.shadowColor = "rgba(240, 192, 80, 0.65)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#F0C050";
  ctx.fillText(clean, SABR_TEXT_CX, y, SABR_TEXT_MAX_W);
  ctx.restore();
}

/**
 * Renders `@sabr.stories4` signature two-tone typography, glowing Arabic calligraphy,
 * kinetic emphasis tilt, and minimalist safe-zone chrome with ZERO 3D bevel extrusion,
 * ZERO heavy 9px black outlines, and ZERO neon follow pills.
 *
 * Strictly TikTok 9:16 Safe-Zone Compliant: x = 140..840 (within 100..860), y = 270..1510.
 */
export function drawSabr2DTitleAndCaptions(
  ctx: any,
  text3d: Structured3DTextTrack | undefined,
  tSec: number,
  activeBeat: Sabr2DBeatPlan,
  totalDurationSec: number,
  headerArabic?: string,
  brandHandle?: string,
  wordPulse01 = 0,
) {
  const safeT = Number.isFinite(tSec) ? Math.max(0, tSec) : 0;
  const safeTotal = Math.max(1, Number(totalDurationSec) || 30);
  const progress = clamp01(safeT / safeTotal);
  const pulse = Number.isFinite(wordPulse01) ? clamp01(wordPulse01) : 0;

  const qIntro = text3d?.quranIntro;
  const qIntroActive = Boolean(
    qIntro?.arabicText && safeT >= qIntro.startSec && safeT <= qIntro.endSec,
  );

  const cues = text3d?.cues || [];
  const activeCue = !qIntroActive ? findActiveSubtitleCue(cues, safeT) : null;
  const showOpeningTitle =
    !qIntroActive &&
    !activeCue &&
    Boolean(text3d?.titleLines && text3d.titleLines.length > 0) &&
    (safeT <= 2.6 || cues.length === 0);

  // =========================================================================
  // MODE A: DARK-STAGE VOID GLOW (matches step_47_shot_1.png & step_54_shot_2.png)
  // =========================================================================
  if (activeBeat.renderStyle === "void_glow") {
    if (qIntroActive && qIntro) {
      const localQ = Math.max(0, safeT - qIntro.startSec);
      const fadeQ = Math.min(clamp01(localQ / 0.22), clamp01((qIntro.endSec - safeT) / 0.22));
      drawSabrGlowingArabic(ctx, qIntro.arabicText, 330, 52, fadeQ, false);

      // Subtle Bulgarian meaning below in clean wide-tracked white
      const titleMeaningLines =
        text3d?.titleLines && text3d.titleLines.length > 0
          ? normalizeSabrTwoLines(text3d.titleLines, false)
          : [];
      if (titleMeaningLines.length > 0) {
        const riseY = (1 - easeOutCubic(clamp01(localQ / 0.22))) * 6;
        titleMeaningLines.forEach((lineTokens, idx) => {
          drawSabrVoidTrackedLine(
            ctx,
            lineTokens,
            408 + idx * 44 + riseY,
            32,
            2.8,
            idx === 0 ? "white" : "gold",
            -1,
            fadeQ * 0.90,
          );
        });
      }
    } else {
      const topArabic = (headerArabic || "").trim();
      if (topArabic) {
        const beatLocalT = Math.max(0, safeT - activeBeat.startSec);
        const headerAlpha = smooth01(beatLocalT / 0.24);
        drawSabrGlowingArabic(ctx, topArabic, 290, 42, headerAlpha * 0.96, false);
      }

      if (activeCue) {
        const cueLocalT = Math.max(0, safeT - activeCue.startSec);
        const cueRemT = Math.max(0, activeCue.endSec - safeT);
        const cueExit = smooth01(cueRemT / 0.10);
        const cueAlpha = smooth01(cueLocalT / 0.08) * cueExit;
        const riseY = (1 - smooth01(cueLocalT / 0.12)) * 5 - (1 - cueExit) * 4;
        const activeWordIdx = findActiveSubtitleWordIndex(activeCue.words, safeT);
        const lines = normalizeSabrTwoLines(activeCue.lines, false);
        const fontSize = lines.length >= 2 ? 38 : 42;
        const baseY = lines.length === 1 ? 404 : 384;
        const lineStep = 52;

        if (cueAlpha > 0.005) {
          lines.forEach((lineTokens, idx) => {
            const role: "white" | "gold" | "split_last_gold" =
              lines.length === 1 ? "split_last_gold" : idx === 0 ? "white" : "gold";
            drawSabrVoidTrackedLine(
              ctx,
              lineTokens,
              baseY + idx * lineStep + riseY,
              fontSize,
              3.2,
              role,
              activeWordIdx,
              cueAlpha,
              activeCue.words,
              safeT,
              pulse,
            );
          });
        }
      } else if (showOpeningTitle && text3d?.titleLines) {
        const titleAlpha = smooth01(safeT / 0.22);
        const riseY = (1 - smooth01(safeT / 0.24)) * 6;
        const lines = normalizeSabrTwoLines(text3d.titleLines, false);
        const baseY = lines.length === 1 ? 404 : 384;
        lines.forEach((lineTokens, idx) => {
          const role: "white" | "gold" | "split_last_gold" =
            lines.length === 1 ? "split_last_gold" : idx === 0 ? "white" : "gold";
          drawSabrVoidTrackedLine(
            ctx,
            lineTokens,
            baseY + idx * 52 + riseY,
            38,
            3.2,
            role,
            -1,
            titleAlpha,
          );
        });
      }
    }

    // Discreet wide-tracked brand signature & fine hairline progress rule cleanly below caption block (y=498)
    // Stays 100% inside TikTok safe zone, >400px above the glowing hero, and NEVER collides with the obsidian floor reflection!
    const watermarkLabel = (brandHandle?.trim() || "NUR ISLAM").toUpperCase();
    ctx.save();
    const ruleW = 148;
    const ruleY = 478;
    const progW = Math.max(4, ruleW * progress);
    ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
    ctx.fillRect(SABR_TEXT_CX - ruleW * 0.5, ruleY, ruleW, 1.5);
    ctx.fillStyle = "rgba(240, 192, 80, 0.68)";
    ctx.fillRect(SABR_TEXT_CX - ruleW * 0.5, ruleY, progW, 1.5);
    // Subtle luminous leading beacon dot on progress bar
    const tipX = SABR_TEXT_CX - ruleW * 0.5 + progW;
    const tipG = ctx.createRadialGradient(tipX, ruleY + 0.75, 0.5, tipX, ruleY + 0.75, 6.5);
    tipG.addColorStop(0, "rgba(255, 244, 196, 0.88)");
    tipG.addColorStop(1, "rgba(240, 192, 80, 0)");
    ctx.fillStyle = tipG;
    ctx.beginPath();
    ctx.arc(tipX, ruleY + 0.75, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `600 15px ${bodyFont}`;
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    drawTrackedText(ctx, watermarkLabel, SABR_TEXT_CX, 502, 5.2, 620);
    ctx.restore();
    return;
  }

  // =========================================================================
  // MODE B: CEL-OUTLINED CONDENSED TWO-TONE (step_34_shot_1, step_60_shot_1,
  //         step_34_shot_2, step_36_shot_2)
  // =========================================================================
  if (qIntroActive && qIntro) {
    const localQ = Math.max(0, safeT - qIntro.startSec);
    const fadeQ = Math.min(clamp01(localQ / 0.22), clamp01((qIntro.endSec - safeT) / 0.22));
    drawSabrGlowingArabic(ctx, qIntro.arabicText, 340, 52, fadeQ, true);
  } else if (activeCue || showOpeningTitle) {
    const rawLines = activeCue ? activeCue.lines : text3d!.titleLines;
    const totalWordCount = rawLines.join(" ").trim().split(/\s+/).filter(Boolean).length;
    const isPunchlineBeat = Boolean(activeBeat.kineticEmphasis) || totalWordCount <= 3;
    const lines = normalizeSabrTwoLines(rawLines, isPunchlineBeat);

    if (lines.length > 0) {
      const localT = activeCue ? Math.max(0, safeT - activeCue.startSec) : safeT;
      const remT = activeCue ? Math.max(0, activeCue.endSec - safeT) : 1;
      const cueExit = activeCue ? smooth01(remT / 0.10) : 1;
      const alpha = smooth01(localT / 0.08) * cueExit;
      if (alpha <= 0.005) {
        return;
      }
      // Subtle feathered optical readability veil behind Mode B captions so bright dawn/sunbeam skies never wash out white text
      ctx.save();
      const capScrim = ctx.createRadialGradient(SABR_TEXT_CX, 382, 40, SABR_TEXT_CX, 382, 420);
      capScrim.addColorStop(0, `rgba(6, 10, 18, ${(0.36 * alpha).toFixed(3)})`);
      capScrim.addColorStop(0.55, `rgba(6, 10, 18, ${(0.16 * alpha).toFixed(3)})`);
      capScrim.addColorStop(1, "rgba(6, 10, 18, 0)");
      ctx.fillStyle = capScrim;
      ctx.fillRect(SABR_TEXT_CX - 430, 190, 860, 380);
      ctx.restore();

      const isSingleLine = lines.length === 1;
      const useKineticTilt = isSingleLine && Boolean(activeBeat.kineticEmphasis);
      const activeWordIdx = activeCue ? findActiveSubtitleWordIndex(activeCue.words, safeT) : -1;

      // Tall bold condensed Oswald-Bold sizing (62–76px), auto-fitted strictly inside 700px safe width
      const longestChars = Math.max(
        1,
        ...lines.map((row) => row.map((t) => t.text).join(" ").length),
      );
      let fontSize = isSingleLine
        ? longestChars <= 12
          ? 76
          : longestChars <= 18
            ? 72
            : 66
        : longestChars <= 16
          ? 70
          : longestChars <= 22
            ? 66
            : 62;

      ctx.save();
      ctx.font = `700 ${fontSize}px ${sabrCondensedFont}`;
      // Generous inter-word clearance (0.36x + active-word pop headroom) so scaled active Cyrillic words NEVER collide!
      const spaceRatio = 0.36;
      const measureRowWidth = (row: SabrCaptionToken[], fs: number): number => {
        ctx.font = `700 ${Math.round(fs)}px ${sabrCondensedFont}`;
        const spW = Math.max(20, fs * spaceRatio);
        return (
          row.reduce((sum, tok) => sum + ctx.measureText(tok.text).width * 1.03, 0) +
          spW * Math.max(0, row.length - 1)
        );
      };
      const widestRow = Math.max(...lines.map((row) => measureRowWidth(row, fontSize)));
      if (widestRow > SABR_TEXT_MAX_W) {
        fontSize = Math.max(44, Math.floor(fontSize * (SABR_TEXT_MAX_W / widestRow)));
      }
      ctx.restore();

      const lineSpacing = fontSize * 1.12;
      const blockCenterY = isSingleLine ? 378 : 382;
      const firstLineY = blockCenterY - ((lines.length - 1) * lineSpacing) / 2;

      const entranceEase = smooth01(localT / (useKineticTilt ? 0.18 : 0.14));
      const entranceScale = useKineticTilt
        ? 0.88 + 0.12 * entranceEase
        : 0.96 + 0.04 * entranceEase;
      const settleOffsetY = (useKineticTilt ? 10 : 5) * (1 - entranceEase) - (1 - cueExit) * 6;
      const tiltRad = useKineticTilt
        ? (((activeBeat.emphasisTiltDeg ?? -2.2) * Math.PI) / 180)
        : 0;

      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      ctx.translate(SABR_TEXT_CX, blockCenterY + settleOffsetY);
      if (tiltRad !== 0) {
        ctx.rotate(tiltRad);
      }
      if (Math.abs(entranceScale - 1) > 0.001) {
        ctx.scale(entranceScale, entranceScale);
      }
      ctx.translate(-SABR_TEXT_CX, -blockCenterY);

      ctx.font = `700 ${Math.round(fontSize)}px ${sabrCondensedFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      const spaceW = Math.max(20, fontSize * spaceRatio);

      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        const row = lines[lIdx];
        const rawWidths = row.map((tok) => ctx.measureText(tok.text).width);
        // Reserve modest active-pop padding per token so wide active words stay cleanly separated from neighbors
        const wordWidths = rawWidths.map((w) => w * 1.03);
        const rowTotalW =
          wordWidths.reduce((sum, w) => sum + w, 0) + spaceW * Math.max(0, row.length - 1);
        const fitScale = rowTotalW > SABR_TEXT_MAX_W ? SABR_TEXT_MAX_W / rowTotalW : 1;
        const scaledSpaceW = spaceW * fitScale;
        let curX = SABR_TEXT_CX - (rowTotalW * fitScale) / 2;
        const lineY = firstLineY + lIdx * lineSpacing;
        const singleLineGoldIdx = isSingleLine ? findSabrSingleLineGoldTokenIndex(row) : -1;

        for (let tIdx = 0; tIdx < row.length; tIdx++) {
          const tok = row[tIdx];
          const wScaled = wordWidths[tIdx] * fitScale;
          const wordCx = curX + wScaled / 2;
          curX += wScaled + scaledSpaceW;

          const isGoldWord = isSingleLine
            ? row.length === 1 || tIdx === singleLineGoldIdx
            : lIdx >= 1;
          const isActive = activeWordIdx >= 0 && tok.wordIdx === activeWordIdx;
          const wMeta = activeCue?.words?.[tok.wordIdx];
          const wordEmphasis = activeCue
            ? computeWordEmphasis01(wMeta, isActive, safeT, activeCue.words.length <= 1)
            : 0;

          const em = clamp01(wordEmphasis);
          // Smooth C2 word-emphasis color interpolation (0% 1-frame color snap at word onset/release!)
          const fillColor = isGoldWord
            ? `rgb(${Math.round(lerp(242, 255, em))}, ${Math.round(lerp(184, 224, em))}, ${Math.round(lerp(75, 130, em))})`
            : `rgb(255, ${Math.round(lerp(255, 249, em))}, ${Math.round(lerp(255, 226, em))})`;

          // Collision-proof horizontal scale bound: guarantees active wide words NEVER touch neighboring words!
          const desiredBoost = 0.040 + pulse * 0.020;
          const safeBoostCap =
            row.length > 1
              ? Math.min(desiredBoost, (scaledSpaceW * 0.42) / Math.max(36, wScaled * 0.5))
              : desiredBoost;
          const wordScale = (1.0 + wordEmphasis * safeBoostCap) * fitScale;
          const wordLiftY = -wordEmphasis * (1.9 + pulse * 1.6);

          ctx.save();
          ctx.translate(wordCx, lineY + wordLiftY);
          if (Math.abs(wordScale - 1) > 0.001) {
            ctx.scale(wordScale, wordScale);
          }

          // Smooth C2 Kalima-Sync unclipped elliptical under-glow behind active & releasing spoken word
          if (wordEmphasis > 0.01) {
            const haloRx = Math.max(46, wordWidths[tIdx] * 0.68);
            const haloRy = Math.max(24, fontSize * 0.68);
            const haloBoost = clamp01(wordEmphasis);
            ctx.save();
            ctx.scale(1, haloRy / haloRx);
            const hg = ctx.createRadialGradient(0, 0, 4, 0, 0, haloRx);
            hg.addColorStop(
              0,
              isGoldWord
                ? `rgba(248, 200, 92, ${((0.22 + pulse * 0.12) * haloBoost).toFixed(3)})`
                : `rgba(255, 240, 196, ${((0.15 + pulse * 0.09) * haloBoost).toFixed(3)})`,
            );
            hg.addColorStop(1, "rgba(248, 200, 92, 0)");
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(0, 0, haloRx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Pass 1: Deep broadcast soft drop shadow + razor-crisp 3px #090C12 editorial stroke (ZERO 3D bevel extrusion!)
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.80)";
          ctx.shadowBlur = 17;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 5;
          ctx.strokeStyle = "#090C12";
          ctx.lineWidth = 3.0;
          ctx.strokeText(tok.text, 0, 0);
          ctx.restore();

          // Pass 2: Flat crisp two-tone editorial fill
          ctx.fillStyle = fillColor;
          ctx.fillText(tok.text, 0, 0);

          // Pass 3: Whisper-crisp C2-eased tapered golden sync underline + subtle sacred-word halo beneath active spoken word
          if (em > 0.02) {
            const barHalfW = Math.max(14, rawWidths[tIdx] * 0.44) * em;
            const barY = fontSize * 0.50;
            if (isGoldWord) {
              ctx.save();
              ctx.globalCompositeOperation = "screen";
              const haloR = Math.max(36, barHalfW * 1.15);
              ctx.scale(1.0, 0.36);
              const hg = ctx.createRadialGradient(0, 0, 4, 0, 0, haloR);
              hg.addColorStop(0, `rgba(255, 232, 152, ${(0.20 * em).toFixed(3)})`);
              hg.addColorStop(0.6, `rgba(245, 194, 78, ${(0.07 * em).toFixed(3)})`);
              hg.addColorStop(1, "rgba(0,0,0,0)");
              ctx.fillStyle = hg;
              ctx.beginPath();
              ctx.arc(0, 0, haloR, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            const ug = ctx.createLinearGradient(-barHalfW, barY, barHalfW, barY);
            ug.addColorStop(0, "rgba(255, 224, 132, 0)");
            ug.addColorStop(0.5, isGoldWord ? `rgba(255, 234, 162, ${(0.76 * em).toFixed(3)})` : `rgba(248, 206, 108, ${(0.64 * em).toFixed(3)})`);
            ug.addColorStop(1, "rgba(255, 224, 132, 0)");
            ctx.fillStyle = ug;
            ctx.fillRect(-barHalfW, barY, barHalfW * 2, 2.6);

            // Subtle C2-eased micro-diamond glint at center of active word underline
            if (em > 0.25) {
              const glintA = clamp01((em - 0.25) / 0.75);
              const d = 3.2 * glintA;
              ctx.fillStyle = isGoldWord
                ? `rgba(255, 250, 220, ${(0.88 * glintA).toFixed(3)})`
                : `rgba(255, 238, 178, ${(0.70 * glintA).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(0, barY + 1.3 - d);
              ctx.lineTo(d, barY + 1.3);
              ctx.lineTo(0, barY + 1.3 + d);
              ctx.lineTo(-d, barY + 1.3);
              ctx.closePath();
              ctx.fill();
            }
          }

          ctx.restore();
        }
      }

      ctx.restore();
    }
  }

  // Whisper-thin 2.5px gold progress line cleanly tucked along top safe-zone edge (y = 268) with glowing spark tip
  const barX = 180;
  const barW = 620;
  const barY = 268;
  const barH = 2.6;
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  drawRoundedRectPath(ctx, barX, barY, barW, barH, 1.3);
  ctx.fill();

  const fillW = Math.max(4, barW * progress);
  const barGrad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
  barGrad.addColorStop(0, "#C98D32");
  barGrad.addColorStop(1, "#FFE085");
  ctx.fillStyle = barGrad;
  ctx.globalAlpha = 0.88;
  drawRoundedRectPath(ctx, barX, barY, fillW, barH, 1.3);
  ctx.fill();

  // Subtle glowing golden spark tip at leading edge of progress line
  const tipX = barX + fillW;
  const tipY = barY + barH * 0.5;
  const tipGlow = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 13 + pulse * 4);
  tipGlow.addColorStop(0, "rgba(255, 250, 218, 0.94)");
  tipGlow.addColorStop(0.45, "rgba(245, 192, 84, 0.44)");
  tipGlow.addColorStop(1, "rgba(245, 192, 84, 0)");
  ctx.fillStyle = tipGlow;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 13 + pulse * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const ALL_LIVE_25D_WORLDS: Motion2DArtStyleId[] = [
  "desert_dunes_horizon",
  "mosque_courtyard_night",
  "mountain_river_valley",
  "olive_grove_breeze",
  "starlit_archway_journey",
];

/**
 * Draws 100% PURE PROCEDURAL 30fps 2.5D ANIMATED FILM BACKGROUNDS (ZERO static images, ZERO Gemini Flash photos!).
 * Every layer moves continuously at true multi-plane parallax speeds (far sky 0.25x -> distant peaks/domes 0.55x -> midground 1.0x -> foreground 1.5x).
 */
function drawLive25DAnimatedWorld(
  ctx: any,
  tSec: number,
  worldId: Motion2DArtStyleId,
  palette: MotionPaletteSpec,
  voiceEnergy: number,
) {
  ctx.save();
  const horizonY = 1290;

  // Helper to draw a seamless scrolling wave/dune/mountain silhouette layer
  const drawParallaxRidge = (
    baseY: number,
    amp1: number,
    amp2: number,
    freq1: number,
    freq2: number,
    speed: number,
    fillStyle: string,
    alpha: number,
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y =
        baseY +
        Math.sin(x * freq1 + tSec * speed) * amp1 +
        Math.cos(x * freq2 + tSec * speed * 0.65) * amp2;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  if (worldId === "desert_dunes_horizon") {
    // 1. Radiant rising sun/horizon glow gently pulsing with voice
    const sunY = 1040 - Math.sin(tSec * 0.22) * 35;
    const sunGrad = ctx.createRadialGradient(STAGE_CX, sunY, 15, STAGE_CX, sunY, 340 + voiceEnergy * 50);
    sunGrad.addColorStop(0, palette.accentGlow);
    sunGrad.addColorStop(0.45, palette.spotlightRgba);
    sunGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 500, W, 900);

    // 2. Three true 2.5D parallax desert dune planes gliding smoothly
    drawParallaxRidge(1180, 38, 18, 0.0045, 0.009, 0.22, palette.isLight ? "#C8B38A" : "#182A24", 0.55);
    drawParallaxRidge(1295, 48, 22, 0.0038, 0.0075, 0.48, palette.isLight ? "#B3996B" : "#0D1E1A", 0.78);
    drawParallaxRidge(1440, 55, 20, 0.0032, 0.006, 0.85, palette.bgOuter, 0.94);

    // 3. Gently swaying 2D foreground palm silhouettes at left/right edges (1.5x depth)
    const drawSwayingPalm = (baseX: number, dir: number) => {
      const sway = Math.sin(tSec * 1.6 + dir) * 14;
      ctx.save();
      ctx.strokeStyle = palette.isLight ? "rgba(16,42,36,0.32)" : "rgba(4,12,10,0.72)";
      ctx.lineCap = "round";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(baseX, 1650);
      ctx.quadraticCurveTo(baseX + dir * 40, 1440, baseX + dir * 95 + sway, 1280);
      ctx.stroke();
      const topX = baseX + dir * 95 + sway;
      const topY = 1280;
      ctx.lineWidth = 6;
      for (let f = -2; f <= 2; f++) {
        const ang = -Math.PI / 2 + f * 0.48 + Math.sin(tSec * 2.1 + f) * 0.08;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(
          topX + Math.cos(ang) * 55,
          topY + Math.sin(ang) * 55 - 15,
          topX + Math.cos(ang) * 105,
          topY + Math.sin(ang) * 95 + 22,
        );
        ctx.stroke();
      }
      ctx.restore();
    };
    drawSwayingPalm(20, 1);
    drawSwayingPalm(W - 20, -1);
  } else if (worldId === "mosque_courtyard_night") {
    // 1. Smoothly scrolling 2.5D distant Islamic domes & slender minarets skyline (0.4x speed)
    const scrollX = (tSec * 18) % 540;
    ctx.save();
    ctx.fillStyle = palette.isLight ? "rgba(16,42,36,0.16)" : "rgba(6,16,28,0.68)";
    for (let rep = -1; rep <= 4; rep++) {
      const ox = rep * 540 - scrollX;
      // Central dome
      ctx.beginPath();
      ctx.arc(ox + 270, 1270, 110, Math.PI, 0);
      ctx.lineTo(ox + 380, H);
      ctx.lineTo(ox + 160, H);
      ctx.closePath();
      ctx.fill();
      // Left & right minarets
      ctx.fillRect(ox + 95, 1080, 22, 500);
      ctx.beginPath();
      ctx.moveTo(ox + 95, 1080);
      ctx.lineTo(ox + 106, 1025);
      ctx.lineTo(ox + 117, 1080);
      ctx.fill();
      ctx.fillRect(ox + 425, 1110, 20, 470);
      ctx.beginPath();
      ctx.moveTo(ox + 425, 1110);
      ctx.lineTo(ox + 435, 1060);
      ctx.lineTo(ox + 445, 1110);
      ctx.fill();
    }
    ctx.restore();

    // 2. Two live swaying 2D brass courtyard lanterns on top-left & top-right arches casting pulsing golden glow!
    const drawSwayingLantern = (anchorX: number, ropeLen: number, phase: number) => {
      const swing = Math.sin(tSec * 1.45 + phase) * 0.14;
      ctx.save();
      ctx.translate(anchorX, 180);
      ctx.rotate(swing);
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, ropeLen);
      ctx.stroke();

      // Glowing lantern body
      const glowR = 68 + 14 * Math.sin(tSec * 3.1 + phase) + voiceEnergy * 18;
      const lg = ctx.createRadialGradient(0, ropeLen + 26, 4, 0, ropeLen + 26, glowR);
      lg.addColorStop(0, palette.accentGlow);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, ropeLen + 26, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.accent;
      ctx.globalAlpha = 0.9;
      drawRoundedRectPath(ctx, -14, ropeLen + 6, 28, 40, 10);
      ctx.fill();
      ctx.restore();
    };
    drawSwayingLantern(125, 155, 0);
    drawSwayingLantern(W - 125, 185, 2.1);

    drawParallaxRidge(1430, 24, 10, 0.004, 0.008, 0.45, palette.bgOuter, 0.92);
  } else if (worldId === "mountain_river_valley") {
    // 1. Soft atmospheric sky haze bands (color-matched transparent stops -> ZERO muddy grey premultiply rings!)
    for (let c = 0; c < 4; c++) {
      const cx = ((tSec * (22 + c * 9) + c * 310) % (W + 420)) - 210;
      const cy = 440 + c * 125;
      const cg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 200);
      cg.addColorStop(0, palette.isLight ? "rgba(255,252,245,0.38)" : "rgba(210,238,245,0.12)");
      cg.addColorStop(1, palette.isLight ? "rgba(255,252,245,0)" : "rgba(210,238,245,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, 200, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Two dramatic 2.5D mountain peak silhouettes moving at 0.3x & 0.65x speed
    drawParallaxRidge(1150, 82, 40, 0.0052, 0.011, 0.18, palette.isLight ? "#B5C4BC" : "#122938", 0.62);
    drawParallaxRidge(1270, 68, 32, 0.0044, 0.009, 0.44, palette.isLight ? "#8FA59A" : "#0A1B26", 0.85);

    // 3. Live shimmering flowing 2D river ripples scrolling continuously across lower valley
    ctx.save();
    ctx.strokeStyle = palette.accent;
    ctx.lineCap = "round";
    const riverSpan = W + 440;
    for (let r = 0; r < 9; r++) {
      const ry = 1350 + r * 36;
      const u = ((((tSec * (70 + r * 14) + r * 140) % riverSpan) + riverSpan) % riverSpan) / riverSpan;
      const flowX = u * riverSpan - 220;
      const edgeSin = Math.sin(u * Math.PI);
      const edgeFade = edgeSin * edgeSin;
      ctx.globalAlpha = (0.22 - r * 0.015) * edgeFade;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(flowX, ry);
      ctx.quadraticCurveTo(flowX + 90, ry - 8, flowX + 180, ry);
      ctx.stroke();
    }
    ctx.restore();
  } else if (worldId === "olive_grove_breeze") {
    // 1. Rolling sunlit hills gliding at 2.5D parallax
    drawParallaxRidge(1210, 44, 16, 0.004, 0.008, 0.25, palette.isLight ? "#B8C7AD" : "#103025", 0.6);
    drawParallaxRidge(1335, 36, 18, 0.005, 0.009, 0.55, palette.isLight ? "#8BA37F" : "#082018", 0.88);

    // 2. Swaying 2D cypress/olive tree silhouettes bending rhythmically in the wind
    for (let i = 0; i < 7; i++) {
      const tx = ((i * 185 - tSec * 28) % (W + 180) + (W + 180)) % (W + 180) - 90;
      const h = 150 + (i % 3) * 45;
      const sway = Math.sin(tSec * 2.0 + i * 1.1) * 14;
      const baseY = 1370 + (i % 2) * 35;
      ctx.save();
      ctx.fillStyle = palette.isLight ? "rgba(15,65,48,0.34)" : "rgba(5,18,14,0.82)";
      ctx.beginPath();
      ctx.moveTo(tx - 26, baseY);
      ctx.quadraticCurveTo(tx - 32 + sway * 0.4, baseY - h * 0.55, tx + sway, baseY - h);
      ctx.quadraticCurveTo(tx + 32 + sway * 0.4, baseY - h * 0.55, tx + 26, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    // starlit_archway_journey: Continuous 2.5D scrolling architectural arches rushing forward like a film camera glide!
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const depth = ((tSec * 0.36 + i / 5) % 1);
      const scale = 0.28 + depth * depth * 1.45;
      const archW = 680 * scale;
      const archH = 980 * scale;
      const bottomY = horizonY + depth * 280;
      ctx.strokeStyle = i % 2 === 0 ? palette.accent : palette.strokeDim;
      ctx.lineWidth = 1.5 + depth * 3.5;
      ctx.globalAlpha = Math.sin(depth * Math.PI) * 0.42;
      drawIslamicArchPath(ctx, STAGE_CX, bottomY, archW, archH);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Computes 2.5D camera offset & zoom for a given camera choreography profile
 * so every video moves differently (zoom push, horizontal sweeps, pull-back reveal, vertical rise).
 */
function compute25DCamera(
  sceneProg: number,
  sceneIndex: number,
  cameraProfile: MotionCameraProfileId = "zoom_push",
  pureCinematic = false,
): { zoom: number; panX: number; panY: number } {
  const e = smooth01(sceneProg);
  const amp = pureCinematic ? 1.25 : 1.0;
  const dir = sceneIndex % 2 === 0 ? 1 : -1;
  switch (cameraProfile) {
    case "pan_left_right":
      return {
        zoom: 1.09 + 0.04 * e,
        panX: (e - 0.5) * 76 * dir * amp,
        panY: Math.sin(e * Math.PI) * -14 * amp,
      };
    case "pan_right_left":
      return {
        zoom: 1.09 + 0.04 * e,
        panX: (0.5 - e) * 76 * dir * amp,
        panY: Math.sin(e * Math.PI) * 14 * amp,
      };
    case "pull_back_reveal":
      return {
        zoom: 1.16 - 0.11 * e,
        panX: dir * (e - 0.5) * 34 * amp,
        panY: (e - 0.5) * 24 * amp,
      };
    case "gentle_rise":
      return {
        zoom: 1.07 + 0.06 * e,
        panX: dir * Math.sin(e * Math.PI) * 24 * amp,
        panY: (0.5 - e) * 68 * amp,
      };
    case "zoom_push":
    default:
      return {
        zoom: (pureCinematic ? 1.04 : 1.03) + (pureCinematic ? 0.12 : 0.09) * e,
        panX: dir * (e - 0.5) * 48 * amp,
        panY: (0.5 - e) * 26 * amp,
      };
  }
}

/**
 * Draws Plane 1 (Far 2D Illustrated Background) with 2.5D camera choreography & readability scrim.
 */
function drawCinematicSceneBackdrop(
  ctx: any,
  img: any,
  sceneProg: number,
  sceneIndex: number,
  alpha: number,
  palette: MotionPaletteSpec,
  pureCinematic = false,
  cameraProfile: MotionCameraProfileId = "zoom_push",
) {
  if (!img || alpha <= 0.01) return;
  const iw = img.width || W;
  const ih = img.height || H;
  const baseScale = Math.max(W / iw, H / ih);
  const cam = compute25DCamera(sceneProg, sceneIndex, cameraProfile, pureCinematic);

  const drawW = iw * baseScale * cam.zoom;
  const drawH = ih * baseScale * cam.zoom;
  const dx = (W - drawW) / 2 + cam.panX;
  const dy = (H - drawH) / 2 + cam.panY;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Palette-matched cinematic readability scrim:
  // In pureCinematic mode, center stays bright & vivid (0.14) so the unique 2D artwork shines!
  const scrimGrad = ctx.createLinearGradient(0, 0, 0, H);
  if (palette.isLight) {
    scrimGrad.addColorStop(0, "rgba(245, 238, 224, 0.72)");
    scrimGrad.addColorStop(0.28, pureCinematic ? "rgba(245, 238, 224, 0.15)" : "rgba(245, 238, 224, 0.46)");
    scrimGrad.addColorStop(0.68, pureCinematic ? "rgba(245, 238, 224, 0.20)" : "rgba(245, 238, 224, 0.50)");
    scrimGrad.addColorStop(1, "rgba(235, 224, 200, 0.78)");
  } else {
    scrimGrad.addColorStop(0, "rgba(4, 10, 12, 0.76)");
    scrimGrad.addColorStop(0.26, pureCinematic ? "rgba(4, 14, 14, 0.13)" : "rgba(4, 14, 14, 0.42)");
    scrimGrad.addColorStop(0.66, pureCinematic ? "rgba(4, 14, 14, 0.19)" : "rgba(4, 14, 14, 0.48)");
    scrimGrad.addColorStop(1, "rgba(4, 8, 12, 0.84)");
  }
  ctx.fillStyle = scrimGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/**
 * Plane 2: Live 30fps 2D Atmospheric Animation Layer (5 distinct atmospheres rotated per video!).
 */
function draw25DAtmosphereLayer(
  ctx: any,
  tSec: number,
  atmosphereId: MotionAtmosphereId,
  palette: MotionPaletteSpec,
  voiceEnergy: number,
) {
  ctx.save();
  if (atmosphereId === "golden_sunbeams") {
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(tSec * (0.45 + i * 0.12) + i * 1.6) * 85;
      const bx = 220 + i * 210 + sway;
      ctx.save();
      ctx.translate(bx, -160);
      ctx.rotate(-0.24 + i * 0.05);
      const grad = ctx.createLinearGradient(0, 0, 0, 1550);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.22, palette.spotlightRgba);
      grad.addColorStop(0.55, palette.accentGlow);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = (palette.isLight ? 0.14 : 0.22) + voiceEnergy * 0.08;
      ctx.fillStyle = grad;
      ctx.fillRect(-65, 0, 130, 1550);
      ctx.restore();
    }
  } else if (atmosphereId === "drifting_mist") {
    const spanX = W + 960;
    for (let i = 0; i < 3; i++) {
      const speed = 26 + i * 16;
      const rawU = ((tSec * speed * (i % 2 === 0 ? 1 : -1)) % spanX + spanX) % spanX;
      const offsetX = rawU - 480;
      const edgeFade = Math.sin((rawU / spanX) * Math.PI);
      const my = 720 + i * 210 + Math.sin(tSec * 0.7 + i) * 28;
      const mistGrad = ctx.createRadialGradient(offsetX, my, 40, offsetX, my, 420);
      mistGrad.addColorStop(0, palette.isLight ? "rgba(255,252,245,0.32)" : "rgba(230,248,242,0.14)");
      mistGrad.addColorStop(1, palette.isLight ? "rgba(255,252,245,0)" : "rgba(230,248,242,0)");
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.75 * edgeFade;
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, my - 420, W, 840);
      ctx.restore();
    }
  } else if (atmosphereId === "mercy_rain") {
    ctx.strokeStyle = palette.isLight ? "rgba(15, 94, 77, 0.28)" : "rgba(210, 240, 255, 0.32)";
    ctx.lineCap = "round";
    for (let i = 0; i < 34; i++) {
      const rx = ((i * 173 + 91) % (W + 160)) - 80;
      const speed = 420 + (i % 5) * 110;
      const ry = ((tSec * speed + i * 197) % (H + 220)) - 110;
      const len = 36 + (i % 4) * 14;
      ctx.lineWidth = 1.2 + (i % 3) * 0.5;
      ctx.globalAlpha = 0.22 + (i % 4) * 0.08;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.22, ry + len);
      ctx.stroke();
    }
  } else if (atmosphereId === "starry_shimmer") {
    // Subtle shimmering upper aurora ribbon + twinkling 2D celestial sparks
    const aurY = 420 + Math.sin(tSec * 0.6) * 35;
    const aurGrad = ctx.createLinearGradient(0, aurY - 120, W, aurY + 120);
    aurGrad.addColorStop(0, "rgba(0,0,0,0)");
    aurGrad.addColorStop(0.5, palette.spotlightRgba);
    aurGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.35 + voiceEnergy * 0.14;
    ctx.fillStyle = aurGrad;
    ctx.fillRect(0, aurY - 120, W, 240);

    ctx.fillStyle = palette.accent;
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 239 + 67) % 980) + 50;
      const sy = ((i * 157 + 190) % 780) + 210;
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * (2.2 + (i % 4) * 0.7) + i));
      ctx.globalAlpha = tw * 0.75;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (atmosphereId === "desert_breeze") {
    // Flowing horizontal golden wind ribbons gliding gracefully across the scene
    ctx.strokeStyle = palette.accent;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const yBase = 520 + i * 155;
      const phase = tSec * (1.2 + i * 0.25) + i * 1.4;
      ctx.globalAlpha = 0.14 + 0.08 * Math.sin(phase);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 60) {
        const y = yBase + Math.sin(x * 0.008 - phase) * 26;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Plane 4: Foreground 2.5D Depth Parallax Bokeh (moves at 1.8x camera speed for genuine spatial depth!).
 */
function drawForeground25DParallax(
  ctx: any,
  tSec: number,
  camPanX: number,
  camPanY: number,
  palette: MotionPaletteSpec,
  voiceEnergy: number,
) {
  ctx.save();
  const clearStop = palette.isLight ? "rgba(255,244,210,0)" : "rgba(245,199,107,0)";
  for (let i = 0; i < 10; i++) {
    const baseX = i % 2 === 0 ? 55 + (i * 43) % 180 : W - 55 - (i * 47) % 180;
    const yPhase = ((((i * 271 + 180 - tSec * (46 + (i % 3) * 18)) % 1560) + 1560) % 1560) / 1560;
    const baseY = yPhase * 1560 + 180;
    // 1.8x foreground parallax displacement relative to background camera motion
    const fx = baseX + camPanX * 1.8 + Math.sin(tSec * 1.4 + i) * 16;
    const fy = baseY + camPanY * 1.8;
    const r = 5 + (i % 4) * 3.5;
    const grad = ctx.createRadialGradient(fx, fy, 0.8, fx, fy, r);
    grad.addColorStop(0, palette.particleRgba);
    grad.addColorStop(1, clearStop);
    ctx.globalAlpha = (0.36 + voiceEnergy * 0.18) * Math.sin(yPhase * Math.PI);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Shared articulated 2D faceless Salafi character (Shaykh Ibn Uthaymeen fatwa: 0 eyes, 0 nose, 0 mouth, 0 fingers, 0 3D).
 * Supports real walking stride with C∞ gait bounce, 2-segment knee/elbow kinematics, talking hand gestures,
 * reaching/giving, and skyward dua with zero start/stop pops!
 */
function drawArticulated2DCharacter(
  ctx: any,
  opts: {
    x: number;
    y: number; // feet ground Y
    facing: 1 | -1;
    walkPhase?: number;
    /** Smooth 0..1 locomotion intensity envelope so starting/stopping walk never teleports legs or pops bob */
    walkBlend?: number;
    armFrontAngle?: number; // radians relative to downward
    armBackAngle?: number;
    headNod?: number;
    scale?: number;
    color: string;
    accentGlow: string;
  },
) {
  const {
    x,
    y,
    facing,
    walkPhase = 0,
    walkBlend,
    armFrontAngle = 0.25,
    armBackAngle = -0.2,
    headNod = 0,
    scale = 1,
    color,
    accentGlow,
  } = opts;
  const blend = clamp01(walkBlend ?? Math.min(1, Math.abs(walkPhase) * 2.5));
  const stride = Math.sin(walkPhase) * blend;
  // C∞ smooth double-frequency gait bounce with smooth zero-walk ramp (zero V-cusp jerk or walkPhase=0 pop)
  const bob = -3.5 * (1 + Math.cos(walkPhase * 2)) * blend;
  const torsoLean = blend * 3.8 + Math.sin(walkPhase - 0.35) * 1.8 * blend;
  const hemTrail = -blend * 4.5 + Math.sin(walkPhase - 0.85) * 4.2 * blend;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing * scale, scale);

  // Soft ground shadow (responds organically to stride height)
  const shadowScale = 1 - (-bob / 7) * 0.12;
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.beginPath();
  ctx.ellipse(0, 4 - bob, 36 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Articulated 2-segment Back & Front Legs with C∞ smooth knee flex & swing heel lift (0% heel-strike/toe-off kink!)
  const backSwing = smoothHalfWave(-Math.cos(walkPhase)) * blend;
  const frontSwing = smoothHalfWave(Math.cos(walkPhase)) * blend;
  const backKneeX = -6 - stride * 11 + backSwing * 6;
  const backKneeY = -28 - backSwing * 5;
  const backFootX = -6 - stride * 24;
  const backFootY = -4 - backSwing * 9;

  const frontKneeX = 6 + stride * 11 + frontSwing * 6;
  const frontKneeY = -28 - frontSwing * 5;
  const frontFootX = 6 + stride * 24;
  const frontFootY = -4 - frontSwing * 9;

  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-6, -54);
  ctx.lineTo(backKneeX, backKneeY);
  ctx.lineTo(backFootX, backFootY);
  ctx.moveTo(6, -54);
  ctx.lineTo(frontKneeX, frontKneeY);
  ctx.lineTo(frontFootX, frontFootY);
  ctx.stroke();

  // Articulated 2-segment Back arm with natural forward elbow bend
  const bUpper = 27;
  const bFore = 26;
  const bElbowX = -8 + torsoLean * 0.4 + Math.sin(armBackAngle) * bUpper;
  const bElbowY = -124 + Math.cos(armBackAngle) * bUpper;
  const bForeAngle = armBackAngle + 0.24;
  const bHandX = bElbowX + Math.sin(bForeAngle) * bFore;
  const bHandY = bElbowY + Math.cos(bForeAngle) * bFore;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-8 + torsoLean * 0.4, -124);
  ctx.lineTo(bElbowX, bElbowY);
  ctx.lineTo(bHandX, bHandY);
  ctx.stroke();

  // Flowing modest 2D thobe silhouette with subtle forward walk lean & delayed hem sway
  ctx.beginPath();
  ctx.moveTo(-20 + torsoLean, -134);
  ctx.quadraticCurveTo(torsoLean, -142, 20 + torsoLean, -134);
  ctx.lineTo(28 + hemTrail, -38);
  ctx.quadraticCurveTo(hemTrail * 0.5, -30, -28 + hemTrail, -38);
  ctx.closePath();
  ctx.fill();

  // Articulated 2-segment Front expressive arm with C∞ elbow articulation
  const fUpper = 29;
  const fFore = 28;
  const fElbowX = 10 + torsoLean * 0.5 + Math.sin(armFrontAngle) * fUpper;
  const fElbowY = -124 + Math.cos(armFrontAngle) * fUpper;
  const smoothArmMag = Math.hypot(armFrontAngle, 0.08);
  const fForeAngle = armFrontAngle + 0.26 * Math.sin(clamp01(smoothArmMag / 1.4) * Math.PI * 0.5 + 0.35);
  const fHandX = fElbowX + Math.sin(fForeAngle) * fFore;
  const fHandY = fElbowY + Math.cos(fForeAngle) * fFore;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(10 + torsoLean * 0.5, -124);
  ctx.lineTo(fElbowX, fElbowY);
  ctx.lineTo(fHandX, fHandY);
  ctx.stroke();

  // Completely featureless 2D head circle (0 eyes, 0 nose, 0 mouth) — C∞ smooth headNod parabola
  ctx.shadowColor = accentGlow;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(torsoLean + headNod * 4, -166 + headNod * headNod * 2, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders full-screen 2D animated storytelling actions where characters actually walk from A -> B,
 * converse with each other, give charity, enter a mosque archway, read, make dua, or bow in sujood!
 */
function drawComposed25DBlueprint(
  ctx: any,
  scene: MotionScenePlan,
  bp: Custom25DSceneBlueprint,
  localT: number,
  palette: MotionPaletteSpec,
) {
  const sceneProg = clamp01(localT / Math.max(1.8, scene.durationSec));
  const appear = easeOutCubic(localT / 0.45);
  const groundY = STAGE_CY + 175;
  const silColor = palette.isLight ? palette.strokeMain : "#FAF7F0";

  // Soft feathered elliptical ground cushion under the 2D character stage (radial alpha falloff to 0 — zero harsh yellow ruler line)
  ctx.save();
  ctx.translate(STAGE_CX, groundY + 3);
  ctx.scale(1, 18 / 380);
  const stageFloorCushion = ctx.createRadialGradient(0, 0, 0, 0, 0, 380);
  stageFloorCushion.addColorStop(0, palette.accentGlow);
  stageFloorCushion.addColorStop(0.52, palette.isLight ? "rgba(180, 140, 60, 0.16)" : "rgba(245, 199, 107, 0.14)");
  stageFloorCushion.addColorStop(1, palette.isLight ? "rgba(180, 140, 60, 0)" : "rgba(245, 199, 107, 0)");
  ctx.globalAlpha = 0.55 * appear;
  ctx.fillStyle = stageFloorCushion;
  ctx.beginPath();
  ctx.arc(0, 0, 380, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const actor = bp.actor;

  // 1. WALK ACROSS SCENE: Character physically walks left -> right toward a glowing light doorway!
  if (actor === "walk_across_scene" || actor === "walking_forward") {
    const startX = 210;
    const endX = 760;
    const curX = startX + (endX - startX) * easeInOutCubic(sceneProg);
    const walkPhase = localT * 6.4;
    // Velocity-coupled walkBlend (smooth start/stop into the glowing doorway)
    const walkBlend = smooth01(sceneProg / 0.14) * (1 - smooth01((sceneProg - 0.84) / 0.16));

    // Glowing destination arch on the right
    ctx.save();
    ctx.globalAlpha = 0.85 * appear;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 18;
    drawIslamicArchPath(ctx, 835, groundY, 130, 235);
    ctx.stroke();
    const archGlow = ctx.createRadialGradient(835, groundY - 105, 10, 835, groundY - 105, 120);
    archGlow.addColorStop(0, palette.accentGlow);
    archGlow.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(835, groundY - 105, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Glowing footsteps fading in smoothly behind as character walks (0% pop)
    for (let f = 0; f < 5; f++) {
      const fx = startX + f * 105;
      const stepIn = smooth01((curX - (fx + 10)) / 42);
      if (stepIn > 0.005) {
        ctx.save();
        ctx.globalAlpha = 0.45 * appear * stepIn;
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.ellipse(fx, groundY + 4, 14 * (0.6 + 0.4 * stepIn), 3.5 * (0.6 + 0.4 * stepIn), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawArticulated2DCharacter(ctx, {
      x: curX,
      y: groundY,
      facing: 1,
      walkPhase,
      walkBlend,
      armFrontAngle: Math.sin(walkPhase) * 0.45 * walkBlend + 0.15,
      armBackAngle: -Math.sin(walkPhase) * 0.45 * walkBlend - 0.12 * (1 - walkBlend),
      scale: 1.05,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 2. TWO PEOPLE TALKING: Two 2D faceless characters converse with animated gestures & floating wisdom light!
  if (actor === "two_people_talking") {
    const speakerX = 355 + Math.sin(localT * 0.8) * 8;
    const listenerX = 685;
    const gesture = 0.75 + Math.sin(localT * 4.6) * 0.42;
    const nod = Math.sin(localT * 2.4) * 0.9;

    // Animated golden wisdom / speech waves flowing from Speaker -> Listener
    ctx.save();
    for (let w = 0; w < 4; w++) {
      const flow = ((localT * 0.75 + w / 4) % 1 + 1) % 1;
      const wx = speakerX + 75 + flow * (listenerX - speakerX - 150);
      const wy = groundY - 155 - Math.sin(flow * Math.PI) * 34;
      ctx.globalAlpha = Math.sin(flow * Math.PI) * 0.9 * appear;
      ctx.fillStyle = w % 2 === 0 ? palette.accent : palette.accentSecondary;
      ctx.shadowColor = palette.accentGlow;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(wx, wy, 5 + Math.sin(flow * Math.PI) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft glowing speech arc rings between them (smooth fade-in = 0% pop)
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.4;
    for (let a = 0; a < 2; a++) {
      const ap = ((localT * 1.1 + a * 0.5) % 1 + 1) % 1;
      ctx.globalAlpha = smooth01(ap / 0.16) * (1 - ap) * 0.58 * appear;
      ctx.beginPath();
      ctx.arc(speakerX + 40, groundY - 145, 28 + ap * 70, -0.55, 0.45);
      ctx.stroke();
    }
    ctx.restore();

    // Speaker (left, facing right, gesturing expressively)
    drawArticulated2DCharacter(ctx, {
      x: speakerX,
      y: groundY,
      facing: 1,
      armFrontAngle: gesture,
      armBackAngle: -0.18 + Math.sin(localT * 2.3) * 0.12,
      headNod: Math.sin(localT * 3.2) * 0.35,
      scale: 1.08,
      color: silColor,
      accentGlow: palette.accentGlow,
    });

    // Listener (right, facing left, gently nodding)
    drawArticulated2DCharacter(ctx, {
      x: listenerX,
      y: groundY,
      facing: -1,
      armFrontAngle: 0.25 + Math.sin(localT * 1.8) * 0.1,
      armBackAngle: -0.15,
      headNod: nod,
      scale: 1.05,
      color: palette.isLight ? palette.accentSecondary : "#D7E6E0",
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 3. HELPING / GIVING SADAQAH: Character A walks over to Character B and hands glowing barakah light!
  if (actor === "helping_giving_sadaqah") {
    const approach = clamp01(sceneProg / 0.45);
    const giverX = 240 + 215 * easeOutCubic(approach);
    const receiverX = 665;
    const walkBlend = 1 - smooth01((approach - 0.70) / 0.30);
    const giveProg = clamp01((sceneProg - 0.4) / 0.4);
    const giveEase = easeInOutCubic(giveProg);

    // Glowing golden Sadaqah light orb transferred hand-to-hand + rising barakah sparks (smooth fade-in)
    const orbIn = smooth01(giveProg / 0.16);
    if (orbIn > 0.005) {
      const orbX = giverX + 75 + giveEase * (receiverX - giverX - 145);
      const orbY = groundY - 118 - Math.sin(giveEase * Math.PI) * 26;
      ctx.save();
      ctx.globalAlpha = orbIn * appear;
      ctx.fillStyle = palette.accent;
      ctx.shadowColor = palette.accentGlow;
      ctx.shadowBlur = 24 * orbIn;
      ctx.beginPath();
      ctx.arc(orbX, orbY, (13 + Math.sin(localT * 5) * 2) * (0.45 + 0.55 * orbIn), 0, Math.PI * 2);
      ctx.fill();
      for (let s = 0; s < 6; s++) {
        const sp = ((localT * 0.9 + s / 6) % 1 + 1) % 1;
        ctx.globalAlpha = Math.sin(sp * Math.PI) * 0.85 * orbIn;
        ctx.beginPath();
        ctx.arc(orbX + Math.sin(sp * 5 + s) * 35, orbY - sp * 150, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const walkArm = Math.sin(localT * 6.2) * 0.4;
    const offerArm = 1.25 + Math.sin(localT * 2.4) * 0.06;
    drawArticulated2DCharacter(ctx, {
      x: giverX,
      y: groundY,
      facing: 1,
      walkPhase: localT * 6.2,
      walkBlend,
      armFrontAngle: lerp(walkArm, offerArm, smooth01((approach - 0.72) / 0.28)),
      armBackAngle: -0.2 - Math.sin(localT * 6.2) * 0.28 * walkBlend,
      headNod: giveEase * 0.28,
      scale: 1.06,
      color: silColor,
      accentGlow: palette.accentGlow,
    });

    drawArticulated2DCharacter(ctx, {
      x: receiverX,
      y: groundY,
      facing: -1,
      armFrontAngle: 0.45 + giveEase * 0.7,
      armBackAngle: -0.15,
      headNod: giveEase * 0.7,
      scale: 1.02,
      color: palette.isLight ? palette.accentSecondary : "#D7E6E0",
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 4. ENTERING MOSQUE ARCH: Character walks into a tall illuminated Islamic archway as golden light blooms!
  if (actor === "entering_mosque_arch") {
    const archX = 685;
    const walkX = 225 + 425 * easeInOutCubic(sceneProg);
    const walkPhase = localT * 6.0;
    const walkBlend = smooth01(sceneProg / 0.14) * (1 - smooth01((sceneProg - 0.85) / 0.15));

    ctx.save();
    const glowR = 135 + 110 * sceneProg;
    const ag = ctx.createRadialGradient(archX, groundY - 140, 15, archX, groundY - 140, glowR);
    ag.addColorStop(0, palette.accentGlow);
    ag.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(archX, groundY - 140, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 5;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 18;
    drawIslamicArchPath(ctx, archX, groundY, 210, 320);
    ctx.stroke();
    ctx.restore();

    drawArticulated2DCharacter(ctx, {
      x: walkX,
      y: groundY,
      facing: 1,
      walkPhase,
      walkBlend,
      armFrontAngle: Math.sin(walkPhase) * 0.4 * walkBlend + 0.12 * (1 - walkBlend),
      armBackAngle: -Math.sin(walkPhase) * 0.4 * walkBlend - 0.12 * (1 - walkBlend),
      scale: 1.06 - sceneProg * 0.14,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 5. READING QURAN SEATED: Character seated beside a glowing lantern with open book radiating light rays!
  if (actor === "reading_quran_seated") {
    const cx = STAGE_CX;
    const sway = Math.sin(localT * 1.9) * 4.2;
    const breath = Math.sin(localT * 2.2 - 0.3) * 2.4;
    const lanternBreath = 1 + 0.08 * Math.sin(localT * 4.4) + 0.04 * Math.sin(localT * 7.3 + 0.6);

    // Warm flickering lantern on left
    ctx.save();
    const lg = ctx.createRadialGradient(cx - 175, groundY - 60, 8, cx - 175, groundY - 60, 110 * lanternBreath);
    lg.addColorStop(0, palette.accentGlow);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(cx - 175, groundY - 60, 110 * lanternBreath, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.accent;
    drawRoundedRectPath(ctx, cx - 190, groundY - 76, 30, 54, 8);
    ctx.fill();

    // Open glowing book on right + rising golden rays of knowledge
    const pageLift = Math.sin(localT * 1.9 + 0.5) * 2.5;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(cx + 30, groundY - 22);
    ctx.quadraticCurveTo(cx + 75, groundY - 46 - pageLift, cx + 115, groundY - 22);
    ctx.quadraticCurveTo(cx + 155, groundY - 46 - pageLift, cx + 200, groundY - 22);
    ctx.stroke();
    for (let r = -2; r <= 2; r++) {
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(localT * 3 + r);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + 115 + r * 14, groundY - 40);
      ctx.lineTo(cx + 115 + r * 42, groundY - 260);
      ctx.stroke();
    }

    // Seated faceless 2D character gently swaying & gesturing softly toward the open Mushaf
    ctx.globalAlpha = appear;
    ctx.fillStyle = silColor;
    ctx.strokeStyle = silColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 105, groundY);
    ctx.quadraticCurveTo(cx - 105, groundY - 98 - breath * 0.6, cx - 45 + sway, groundY - 115 - breath);
    ctx.quadraticCurveTo(cx + 10 + sway, groundY - 95 - breath * 0.5, cx + 15, groundY);
    ctx.closePath();
    ctx.fill();
    // Expressive forearm resting gently toward the illuminated book
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx - 16 + sway * 0.7, groundY - 96 - breath * 0.5);
    ctx.lineTo(cx + 12 + sway * 0.5, groundY - 62);
    ctx.lineTo(cx + 38 + sway * 0.35, groundY - 38 - pageLift * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 32 + sway * 1.4, groundY - 146 - breath * 0.8 + Math.sin(localT * 1.9 - 0.4) * 2.2, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 6. MAKING DUA SKYWARD
  if (actor === "making_dua_skyward" || actor === "raising_hands_dua") {
    drawBelieverDuaHands(ctx, scene, localT, palette);
    return;
  }

  // 7. SUJOOD TRANQUILITY
  if (actor === "sujood_tranquility" || actor === "sujood_bowing") {
    drawBelieverSujoodPeace(ctx, scene, localT, palette);
    return;
  }

  // 8. CROSSROADS DECISION
  if (actor === "crossroads_decision" || actor === "standing_crossroads") {
    drawBelieverCrossroads(ctx, scene, localT, palette);
    return;
  }

  // 9. CLIMBING MOUNTAIN STEPS (Start: bottom-left -> End: reaches glowing golden summit!)
  if (actor === "climbing_mountain_steps") {
    const stepCoords = [
      { x: 260, y: groundY },
      { x: 430, y: groundY - 52 },
      { x: 600, y: groundY - 104 },
      { x: 760, y: groundY - 156 },
    ];
    // Draw 3 ascending illuminated steps (smooth progressive illumination crossfade = 0% step pop)
    for (let i = 1; i < stepCoords.length; i++) {
      const sc = stepCoords[i];
      const litAmt = smooth01((sceneProg - (i - 0.65) / 3) / 0.16);
      ctx.save();
      ctx.fillStyle = palette.cardBg;
      ctx.globalAlpha = 0.45 * appear * (1 - litAmt * 0.55);
      drawRoundedRectPath(ctx, sc.x - 68, sc.y, 136, groundY - sc.y + 4, 10);
      ctx.fill();
      if (litAmt > 0.005) {
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = 0.85 * appear * litAmt;
        ctx.shadowColor = palette.accentGlow;
        ctx.shadowBlur = 18 * litAmt;
        drawRoundedRectPath(ctx, sc.x - 68, sc.y, 136, groundY - sc.y + 4, 10);
        ctx.fill();
      }
      ctx.restore();
    }
    const segF = sceneProg * 3;
    const sIdx = Math.min(2, Math.floor(segF));
    const localF = easeInOutCubic(segF - sIdx);
    const stepClearanceArc = Math.sin(localF * Math.PI) * 14;
    const curX = stepCoords[sIdx].x + (stepCoords[sIdx + 1].x - stepCoords[sIdx].x) * localF;
    const curY =
      stepCoords[sIdx].y + (stepCoords[sIdx + 1].y - stepCoords[sIdx].y) * localF - stepClearanceArc;
    const climbBlend = 1 - smooth01((sceneProg - 0.90) / 0.10);

    drawArticulated2DCharacter(ctx, {
      x: curX,
      y: curY,
      facing: 1,
      walkPhase: localT * 6.8,
      walkBlend: climbBlend,
      armFrontAngle: Math.sin(localT * 6.8) * 0.45 * climbBlend + 0.2 + (1 - climbBlend) * 0.55,
      armBackAngle: -Math.sin(localT * 6.8) * 0.45 * climbBlend - 0.15 * (1 - climbBlend),
      scale: 0.96,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 10. PLANTING SEED -> TREE (Start: plants glowing seed -> End: radiant blessed tree blooms tall!)
  if (actor === "planting_seed_tree") {
    const growP = clamp01((sceneProg - 0.2) / 0.72);
    const treeX = 635;
    const breeze = Math.sin(localT * 1.9) * 8 * growP;
    // Glowing golden seed -> sprouting trunk -> branching glowing canopy with gentle wind sway
    ctx.save();
    ctx.fillStyle = palette.accent;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(treeX, groundY - 4, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (growP > 0) {
      const trunkH = 215 * easeOutCubic(growP);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(treeX, groundY - 4);
      ctx.quadraticCurveTo(treeX + breeze * 0.35, groundY - trunkH * 0.55, treeX + breeze * 0.65, groundY - trunkH);
      ctx.stroke();

      const branchP = clamp01((growP - 0.35) / 0.65);
      if (branchP > 0) {
        const bEase = easeOutBack(branchP);
        const branches = [
          { dx: -95, dy: -65, col: palette.accent },
          { dx: 95, dy: -65, col: palette.accentSecondary },
          { dx: -68, dy: -125, col: palette.accent },
          { dx: 68, dy: -125, col: palette.accentSecondary },
          { dx: 0, dy: -155, col: palette.accent },
        ];
        for (let bi = 0; bi < branches.length; bi++) {
          const b = branches[bi];
          const bSway = breeze + Math.sin(localT * 2.4 + bi * 1.1) * 3.5 * branchP;
          const ex = treeX + b.dx * bEase + bSway;
          const ey = groundY - trunkH * 0.55 + b.dy * bEase;
          ctx.strokeStyle = palette.strokeMain;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(treeX + breeze * 0.4, groundY - trunkH * 0.65);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.fillStyle = b.col;
          ctx.beginPath();
          ctx.arc(ex, ey, 16 * smooth01(branchP), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    const charX = 435 - 65 * easeOutCubic(growP);
    const stepBackBlend = smooth01(growP / 0.12) * (1 - smooth01((growP - 0.28) / 0.18));
    const liftBlend = smooth01((sceneProg - 0.20) / 0.18);
    drawArticulated2DCharacter(ctx, {
      x: charX,
      y: groundY,
      facing: 1,
      walkPhase: localT * 5.0,
      walkBlend: stepBackBlend,
      armFrontAngle: lerp(1.15, 0.45 + growP * 0.85, liftBlend),
      armBackAngle: -0.2 - Math.sin(localT * 5.0) * 0.22 * stepBackBlend,
      headNod: -growP * 0.4,
      scale: 1.02,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 11. BREAKING SIN CHAINS (Start: bound in dark chains -> End: snaps chains into golden sparks & steps free!)
  if (actor === "breaking_sin_chains") {
    const snapP = clamp01((sceneProg - 0.35) / 0.45);
    const snapEase = easeOutCubic(snapP);
    const charX = STAGE_CX + snapEase * 60;
    const preTremorEnv = smooth01((sceneProg - 0.10) / 0.16) * (1 - smooth01((sceneProg - 0.32) / 0.08));
    const tremor = Math.sin(localT * 28) * 3.0 * preTremorEnv;
    const linkColorMix = smooth01(snapP / 0.24);

    // Left & right chain links snapping outward with smooth iron->gold crossfade (0% color snap)
    ctx.save();
    ctx.lineWidth = 7;
    const sep = 28 + snapEase * 190;
    const baseAlpha = (1 - snapP * 0.55) * appear;
    const drawChainPair = (color: string, alpha: number) => {
      if (alpha <= 0.005) return;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      drawRoundedRectPath(ctx, STAGE_CX - sep - 76 + tremor, groundY - 125, 76, 34, 17);
      ctx.stroke();
      drawRoundedRectPath(ctx, STAGE_CX + sep - tremor, groundY - 125, 76, 34, 17);
      ctx.stroke();
    };
    drawChainPair("#7B8794", baseAlpha * (1 - linkColorMix));
    drawChainPair(palette.accent, baseAlpha * linkColorMix);

    const sparkIn = smooth01(snapP / 0.14);
    if (sparkIn > 0.005) {
      for (let s = 0; s < 10; s++) {
        const ang = (s / 10) * Math.PI * 2;
        const dist = 25 + snapEase * 185;
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = sparkIn * (1 - snapP) * 0.95;
        ctx.beginPath();
        ctx.arc(STAGE_CX + Math.cos(ang) * dist, groundY - 110 + Math.sin(ang) * dist, 5 * (0.4 + 0.6 * sparkIn), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    const armBurst = easeOutBack(clamp01(snapP / 0.30));
    const walkFreeBlend = smooth01((snapP - 0.24) / 0.24) * (1 - smooth01((sceneProg - 0.90) / 0.10));
    drawArticulated2DCharacter(ctx, {
      x: charX,
      y: groundY,
      facing: 1,
      walkPhase: localT * 5.8,
      walkBlend: walkFreeBlend,
      armFrontAngle: lerp(0.3, 2.25, armBurst),
      armBackAngle: lerp(-0.3, -2.25, armBurst),
      headNod: -0.25 * armBurst,
      scale: 1.06,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 12. SHIELD BLOCKING DARKNESS (Start: dark trials fly in -> End: glowing Sabr shield shatters them into gold!)
  if (actor === "shield_blocking_darkness") {
    const charX = 370;
    const shieldX = 485;
    // Aggregate subtle shield impact recoil whenever any dart hits p ≈ 0.82 (C∞ sin² pulse!)
    let impactPulse = 0;
    for (let i = 0; i < 4; i++) {
      const p = ((localT * 0.85 + i / 4) % 1 + 1) % 1;
      if (p >= 0.80) {
        const u = clamp01((p - 0.80) / 0.20);
        const s = Math.sin(u * Math.PI);
        impactPulse = Math.max(impactPulse, s * s);
      }
    }
    const recoilX = -impactPulse * 5.5;

    // Glowing golden shield arc with dynamic impact shimmer
    ctx.save();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 9 + impactPulse * 2.5;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 22 + impactPulse * 14;
    ctx.beginPath();
    ctx.arc(shieldX - 40 + recoilX, groundY - 110, 95, -0.75, 0.75);
    ctx.stroke();

    // Incoming dark red darts from right shattering into golden sparks at shieldX + 55 (0% pop)
    for (let i = 0; i < 4; i++) {
      const p = ((localT * 0.85 + i / 4) % 1 + 1) % 1;
      const sx = 920 - p * (920 - (shieldX + 55));
      const sy = groundY - 165 + i * 32;
      if (p < 0.82) {
        const u = p / 0.82;
        const dartFade = smooth01(u / 0.14) * (1 - smooth01((u - 0.90) / 0.10));
        ctx.strokeStyle = palette.warningColor;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.85 * dartFade;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 48, sy);
        ctx.stroke();
      } else {
        const bp = (p - 0.82) / 0.18;
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = smooth01(bp / 0.16) * (1 - bp);
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.arc(shieldX + 55 + bp * 40, sy + k * bp * 38, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    drawArticulated2DCharacter(ctx, {
      x: charX + recoilX * 0.45,
      y: groundY,
      facing: 1,
      armFrontAngle: 1.45 - impactPulse * 0.08 + Math.sin(localT * 2.0) * 0.03,
      armBackAngle: -0.25 - impactPulse * 0.06,
      headNod: -impactPulse * 0.12,
      scale: 1.06,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 13. CARRYING LANTERN NIGHT (Start: enters dark path -> End: swinging brass lantern lights the whole road!)
  if (actor === "carrying_lantern_night") {
    const curX = 220 + 560 * easeInOutCubic(sceneProg);
    const walkPhase = localT * 5.8;
    const walkBlend = smooth01(sceneProg / 0.14) * (1 - smooth01((sceneProg - 0.86) / 0.14));
    const lanSwing = Math.sin(walkPhase - 0.45) * 6 * walkBlend + Math.sin(localT * 1.9) * 2.2;
    const lanX = curX + 68 + Math.sin(walkPhase - 0.6) * 4 * walkBlend;
    const lanY = groundY - 102 + lanSwing;

    ctx.save();
    const cone = ctx.createRadialGradient(lanX, lanY, 8, lanX, lanY, 220);
    cone.addColorStop(0, palette.accentGlow);
    cone.addColorStop(0.5, palette.spotlightRgba);
    cone.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(lanX, lanY, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.accent;
    drawRoundedRectPath(ctx, lanX - 11, lanY - 14, 22, 30, 7);
    ctx.fill();
    ctx.restore();

    drawArticulated2DCharacter(ctx, {
      x: curX,
      y: groundY,
      facing: 1,
      walkPhase,
      walkBlend,
      armFrontAngle: 1.22 + Math.sin(walkPhase - 0.45) * 0.06 * walkBlend,
      armBackAngle: -Math.sin(walkPhase) * 0.4 * walkBlend - 0.15 * (1 - walkBlend),
      scale: 1.05,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 14. RECONCILING TWO BROTHERS (Start: far apart -> End: walk together & golden unity light rises between them!)
  if (actor === "reconciling_two_brothers") {
    const meetP = easeInOutCubic(clamp01(sceneProg / 0.72));
    const leftX = 215 + 225 * meetP;
    const rightX = 825 - 225 * meetP;
    const walkBlend = smooth01(sceneProg / 0.12) * (1 - smooth01((meetP - 0.74) / 0.26));
    const embraceBlend = smooth01((meetP - 0.70) / 0.30);

    if (meetP > 0.65) {
      const unityP = smooth01((meetP - 0.65) / 0.35);
      ctx.save();
      const ug = ctx.createRadialGradient(STAGE_CX, groundY - 130, 10, STAGE_CX, groundY - 130, Math.max(12, 150 * unityP));
      ug.addColorStop(0, palette.accentGlow);
      ug.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = unityP * appear;
      ctx.fillStyle = ug;
      ctx.beginPath();
      ctx.arc(STAGE_CX, groundY - 130, 150 * unityP, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const walkArm = Math.sin(localT * 6.0) * 0.4 * walkBlend;
    const greetArm = 1.15 + Math.sin(localT * 2.2) * 0.06;
    drawArticulated2DCharacter(ctx, {
      x: leftX,
      y: groundY,
      facing: 1,
      walkPhase: localT * 6.0,
      walkBlend,
      armFrontAngle: lerp(walkArm, greetArm, embraceBlend),
      armBackAngle: -0.2 - Math.sin(localT * 6.0) * 0.28 * walkBlend,
      headNod: embraceBlend * (0.28 + Math.sin(localT * 2.4) * 0.12),
      scale: 1.04,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    drawArticulated2DCharacter(ctx, {
      x: rightX,
      y: groundY,
      facing: -1,
      walkPhase: localT * 6.0,
      walkBlend,
      armFrontAngle: lerp(walkArm, greetArm, embraceBlend),
      armBackAngle: -0.2 - Math.sin(localT * 6.0) * 0.28 * walkBlend,
      headNod: embraceBlend * (0.28 + Math.sin(localT * 2.4 + 0.6) * 0.12),
      scale: 1.04,
      color: palette.isLight ? palette.accentSecondary : "#D7E6E0",
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 15. STANDING BEFORE SCALES (Start: balanced -> End: golden good deeds tip the scale decisively!)
  if (actor === "standing_before_scales") {
    ctx.save();
    ctx.translate(STAGE_CX + 75, STAGE_CY - 20);
    ctx.scale(0.84, 0.84);
    ctx.translate(-STAGE_CX, -STAGE_CY);
    drawBalanceScale(ctx, scene, localT, palette);
    ctx.restore();

    drawArticulated2DCharacter(ctx, {
      x: 255,
      y: groundY,
      facing: 1,
      armFrontAngle: 0.75 + Math.sin(localT * 2.2) * 0.15,
      armBackAngle: -0.15,
      headNod: -0.25,
      scale: 1.0,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // 16. WIPING DARKNESS TO LIGHT (Start: dark storm veil -> End: sweeping golden dawn clears the entire sky!)
  if (actor === "wiping_darkness_to_light") {
    const wipeX = -120 + (W + 320) * easeInOutCubic(sceneProg);
    ctx.save();
    // Remaining darkness on right side of wipe line
    if (wipeX < W) {
      ctx.fillStyle = "rgba(4, 8, 12, 0.52)";
      ctx.fillRect(Math.max(0, wipeX), 360, W - Math.max(0, wipeX), 840);
    }
    // Radiant golden dawn curtain edge sweeping left -> right
    const dawnGrad = ctx.createLinearGradient(wipeX - 180, 0, wipeX + 90, 0);
    dawnGrad.addColorStop(0, "rgba(0,0,0,0)");
    dawnGrad.addColorStop(0.65, palette.accentGlow);
    dawnGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dawnGrad;
    ctx.fillRect(wipeX - 180, 360, 270, 840);
    ctx.restore();

    const sweepEase = smooth01(sceneProg);
    drawArticulated2DCharacter(ctx, {
      x: STAGE_CX,
      y: groundY,
      facing: 1,
      armFrontAngle: 0.35 + sweepEase * 1.65 + Math.sin(localT * 2.2) * 0.04,
      armBackAngle: -0.25 - sweepEase * 1.4 - Math.sin(localT * 2.2) * 0.03,
      headNod: -sweepEase * 0.5,
      scale: 1.08,
      color: silColor,
      accentGlow: palette.accentGlow,
    });
    return;
  }

  // Fallback to animated prop / template
  drawTemplate(ctx, scene.template === "cinematic_ai_scene" ? { ...scene, template: "believer_walking_path" } : scene, localT, palette);
}

export interface LoadedBlender3DAssets {
  worlds: Map<string, any>;
  worldOrder: string[];
  /** Multi-frame animated Poly Haven / Meshy + Blender 4.2 Cycles 3D story frame paths (lazy zero-RAM decode!) */
  animatedStoryFramePaths: Map<number, string[]>;
  /** Exact Blender 4.2 Cycles 3D story scene ID per scene index (for exact lighting & floor integration!) */
  animatedStorySceneIds: Map<number, Blender3DStorySceneId>;
  /** Scene indices whose animated faceless 2D character/action is ALREADY raytraced INSIDE the Blender 4.2 Cycles 3D frames! */
  embedded3DActorScenes: Set<number>;
  /** Scene indices where Blender 4.2 rendered a native 3D Salafi Halal Shaykh (or pure world without 2D cards) */
  native3DCharacterScenes: Set<number>;
  /** Scene indices running in Hybrid VFX mode (Cycles rendered real shadows/reflections with visible_camera=False, Canvas composites crisp 1080p60 foreground!) */
  hybridCrispActorScenes: Set<number>;
  /** Scene indices rendered at native 1080x1920 Full HD (locked to exact 1:1 pixel blit with ZERO secondary Canvas scaling blur!) */
  native1080pScenes: Set<number>;
  /** Exact 4-corner camera-projected screen rects of `ActorCard_3D` per scene (from `world_to_camera_view`) */
  animatedStoryActorScreenRect: Map<number, BlenderActorScreenRectSync>;
  /** Exact source crop rect on 1080x1920 actor canvas mapped 1:1 to `actorScreenRect` */
  animatedStoryActorCropRect: Map<number, { x: number; y: number; w: number; h: number }>;
  /** Exact Blender camera-projected 3D floor Y coordinates per scene (from `world_to_camera_view`) */
  animatedStoryFloorSync: Map<number, BlenderProjectedFloorSync>;
  /** Tiny sliding LRU cache of recently decoded frame images (< 16 MB peak RAM even for 1000+ optical-flow frames!) */
  animatedFrameCache: Map<string, any>;
  titleImg: any | null;
  titleCrop: BlenderCropRect | null;
  headlinesImg: any | null;
  headlineCrops: Record<string, BlenderCropRect>;
  wordSprites: Map<string, { img: any; crop: BlenderCropRect; atlasPixelRatio: number }>;
}

const PROPHET_OR_ANGEL_MENTION_RE =
  /(пророк|пратеник|аюб|айюб|юсуф|муса|ибрахим|мухаммед|мухаммад|иса|нух|якуб|сулейман|дауд|юнус|адам|ангел|меляик|джибрил)/i;

async function decodeBlender3DAssets(
  bundle: Blender3DAssetBundle | undefined | null,
  loadImage: (input: any) => Promise<any>,
): Promise<LoadedBlender3DAssets | undefined> {
  if (!bundle) return undefined;
  const path = await import("path");
  const fs = (await import("fs")).promises;

  const worlds = new Map<string, any>();
  const worldOrder: string[] = [];
  for (const [wId, info] of Object.entries(bundle.manifest.worlds || {})) {
    try {
      const buf = await fs.readFile(path.join(bundle.outputDir, info.file));
      const img = await loadImage(buf);
      worlds.set(wId, img);
      worldOrder.push(wId);
    } catch {}
  }

  let titleImg: any = null;
  let titleCrop: BlenderCropRect | null = null;
  if (bundle.manifest.title?.file) {
    try {
      const buf = await fs.readFile(path.join(bundle.outputDir, bundle.manifest.title.file));
      titleImg = await loadImage(buf);
      titleCrop = bundle.manifest.title.crop || null;
    } catch {}
  }

  let headlinesImg: any = null;
  const headlineCrops: Record<string, BlenderCropRect> = bundle.manifest.headlinesAtlas?.crops || {};
  if (bundle.manifest.headlinesAtlas?.file) {
    try {
      const buf = await fs.readFile(path.join(bundle.outputDir, bundle.manifest.headlinesAtlas.file));
      headlinesImg = await loadImage(buf);
    } catch {}
  }

  const wordSprites = new Map<string, { img: any; crop: BlenderCropRect; atlasPixelRatio: number }>();
  for (const atlas of bundle.manifest.wordAtlases || []) {
    try {
      const buf = await fs.readFile(path.join(bundle.outputDir, atlas.file));
      const img = await loadImage(buf);
      const atlasPixelRatio =
        typeof atlas.atlasPixelRatio === "number" && atlas.atlasPixelRatio > 0.5 && atlas.atlasPixelRatio < 4.0
          ? atlas.atlasPixelRatio
          : 1.0;
      for (const [k, rect] of Object.entries(atlas.crops || {})) {
        if (!rect?.empty && rect.w > 2 && rect.h > 2) {
          wordSprites.set(k, { img, crop: rect, atlasPixelRatio });
        }
      }
    } catch {}
  }

  const animatedStoryFramePaths = new Map<number, string[]>();
  const animatedStorySceneIds = new Map<number, Blender3DStorySceneId>();
  const embedded3DActorScenes = new Set<number>();
  const native3DCharacterScenes = new Set<number>();
  const hybridCrispActorScenes = new Set<number>();
  const native1080pScenes = new Set<number>();
  const animatedStoryActorScreenRect = new Map<number, BlenderActorScreenRectSync>();
  const animatedStoryActorCropRect = new Map<number, { x: number; y: number; w: number; h: number }>();
  const animatedStoryFloorSync = new Map<number, BlenderProjectedFloorSync>();
  const animatedFrameCache = new Map<string, any>();
  if (bundle.animatedStoryScenes) {
    for (const [idxStr, info] of Object.entries(bundle.animatedStoryScenes)) {
      const files = (info.frameFiles || []).filter(Boolean);
      if (files.length > 0) {
        const idxNum = Number(idxStr);
        animatedStoryFramePaths.set(idxNum, files);
        if (info.storyScene) {
          animatedStorySceneIds.set(idxNum, info.storyScene);
        }
        if (info.embedded3DActor) {
          embedded3DActorScenes.add(idxNum);
        }
        if (info.native3DCharacter) {
          native3DCharacterScenes.add(idxNum);
        }
        if (info.hybridCrispOverlay && info.actorScreenRect) {
          hybridCrispActorScenes.add(idxNum);
        }
        if ((info.nativeWidth ?? 0) >= 1080 && (info.nativeHeight ?? 0) >= 1920) {
          native1080pScenes.add(idxNum);
        }
        if (info.actorScreenRect) {
          animatedStoryActorScreenRect.set(idxNum, info.actorScreenRect);
        }
        if (info.actorCropRect) {
          animatedStoryActorCropRect.set(idxNum, info.actorCropRect);
        }
        if (info.projectedFloor) {
          animatedStoryFloorSync.set(idxNum, info.projectedFloor);
        }
      }
    }
  }

  if (worlds.size === 0 && animatedStoryFramePaths.size === 0 && !titleImg && wordSprites.size === 0) {
    return undefined;
  }

  return {
    worlds,
    worldOrder,
    animatedStoryFramePaths,
    animatedStorySceneIds,
    embedded3DActorScenes,
    native3DCharacterScenes,
    hybridCrispActorScenes,
    native1080pScenes,
    animatedStoryActorScreenRect,
    animatedStoryActorCropRect,
    animatedStoryFloorSync,
    animatedFrameCache,
    titleImg,
    titleCrop,
    headlinesImg,
    headlineCrops,
    wordSprites,
  };
}

let cachedFsPromises: typeof import("fs").promises | null = null;
let cachedAnimatedFrameLruMax: number | null = null;
let cachedStaticScrimCanvas: any = null;

async function getAnimatedFrameLruMax(): Promise<number> {
  if (cachedAnimatedFrameLruMax !== null) return cachedAnimatedFrameLruMax;
  try {
    const osMod = await import("os");
    // 192 native 1080x1920 RGBA bitmaps ~= 1.6 GB -> cache ALL 192 PNGs on >=6 GB runners (16 GB GH Actions),
    // eliminating ~400 redundant full-HD PNG disk reads & libpng decodes per video!
    cachedAnimatedFrameLruMax = osMod.totalmem() >= 6 * 1024 * 1024 * 1024 ? 220 : 20;
  } catch {
    cachedAnimatedFrameLruMax = 20;
  }
  return cachedAnimatedFrameLruMax;
}

function getOrBuildStaticScrimCanvas(ctx: any): any | null {
  if (cachedStaticScrimCanvas) return cachedStaticScrimCanvas;
  try {
    const canvasCtor = ctx?.canvas?.constructor;
    if (typeof canvasCtor !== "function") return null;
    const sc = new canvasCtor(W, H);
    const sctx = sc.getContext("2d");
    if (!sctx) return null;

    const edgeVig = sctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.46, H * 0.62);
    edgeVig.addColorStop(0, "rgba(0, 0, 0, 0)");
    edgeVig.addColorStop(1, "rgba(2, 4, 10, 0.45)");
    sctx.fillStyle = edgeVig;
    sctx.fillRect(0, 0, W, H);

    const topScrim = sctx.createLinearGradient(0, 0, 0, 420);
    topScrim.addColorStop(0, "rgba(2, 4, 10, 0.68)");
    topScrim.addColorStop(0.62, "rgba(2, 4, 10, 0.28)");
    topScrim.addColorStop(1, "rgba(2, 4, 10, 0)");
    sctx.fillStyle = topScrim;
    sctx.fillRect(0, 0, W, 420);

    const botScrim = sctx.createLinearGradient(0, 1180, 0, H);
    botScrim.addColorStop(0, "rgba(2, 4, 10, 0)");
    botScrim.addColorStop(0.36, "rgba(2, 4, 10, 0.58)");
    botScrim.addColorStop(1, "rgba(1, 2, 6, 0.90)");
    sctx.fillStyle = botScrim;
    sctx.fillRect(0, 1180, W, H - 1180);

    cachedStaticScrimCanvas = sc;
    return sc;
  } catch {
    return null;
  }
}

async function preloadAnimatedStoryFramesForTimestamp(
  assets: LoadedBlender3DAssets | undefined,
  plan: MotionStoryboardPlan,
  tSec: number,
  loadImage: (input: any) => Promise<any>,
): Promise<void> {
  if (!assets || assets.animatedStoryFramePaths.size === 0) return;

  let activeIdx = 0;
  for (let i = 0; i < plan.scenes.length; i++) {
    if (tSec >= plan.scenes[i].startSec) activeIdx = i;
  }
  const active = plan.scenes[activeIdx] || plan.scenes[0];
  const prevScene = activeIdx > 0 ? plan.scenes[activeIdx - 1] : null;
  if (!active) return;

  const localT = Math.max(0, tSec - active.startSec);
  const sceneProg = clamp01(localT / Math.max(1.5, active.durationSec));
  const pathsToLoad: string[] = [];

  const collect = (seq: string[] | undefined, prog: number) => {
    if (!seq || seq.length === 0) return;
    const fPos = clamp01(prog) * Math.max(0, seq.length - 1);
    if (seq.length >= 24) {
      // Native >=24fps sequences snap to nearest single frame (zero alpha blend -> decode 1 PNG only)
      const nearest = Math.min(seq.length - 1, Math.max(0, Math.round(fPos)));
      pathsToLoad.push(seq[nearest]);
      return;
    }
    const i0 = Math.floor(fPos);
    const i1 = Math.min(seq.length - 1, i0 + 1);
    pathsToLoad.push(seq[i0]);
    if (i1 !== i0) pathsToLoad.push(seq[i1]);
  };

  const activeLocked =
    assets.hybridCrispActorScenes.has(active.index) || assets.native1080pScenes.has(active.index);
  collect(assets.animatedStoryFramePaths.get(active.index), sceneProg);
  // Native 1080p 3D shots use hard cuts (no dissolve), so skip preloading prevScene frames
  if (!activeLocked && prevScene && localT < 0.30) {
    collect(assets.animatedStoryFramePaths.get(prevScene.index), 1.0);
  }

  if (!cachedFsPromises) {
    cachedFsPromises = (await import("fs")).promises;
  }
  const maxCacheSize = await getAnimatedFrameLruMax();
  for (const fp of pathsToLoad) {
    if (assets.animatedFrameCache.has(fp)) {
      // Touch for LRU ordering
      const existing = assets.animatedFrameCache.get(fp);
      assets.animatedFrameCache.delete(fp);
      assets.animatedFrameCache.set(fp, existing);
      continue;
    }
    try {
      const buf = await cachedFsPromises.readFile(fp);
      const img = await loadImage(buf);
      assets.animatedFrameCache.set(fp, img);
      if (assets.animatedFrameCache.size > maxCacheSize) {
        const oldestKey = assets.animatedFrameCache.keys().next().value;
        if (oldestKey) assets.animatedFrameCache.delete(oldestKey);
      }
    } catch {}
  }
}

function drawAnimatedBlender3DStoryLayer(
  ctx: any,
  assets: LoadedBlender3DAssets,
  active: MotionScenePlan,
  prevScene: MotionScenePlan | null,
  localT: number,
  sceneProg: number,
  tSec: number,
  palette: MotionPaletteSpec,
  voiceEnergy: number,
): boolean {
  const framePaths = assets.animatedStoryFramePaths.get(active.index);
  if (!framePaths || framePaths.length === 0) return false;

  // Lock EXACT 1:1 pixel blit (zoom = 1.000) for all native 1080x1920 Cinema Ultra 3.0 & AI Cinema scenes
  // (and Hybrid VFX scenes): Blender/Veo already performs real 3D camera dolly -> ZERO secondary Canvas resampling blur!
  const lockExact1To1Projection =
    assets.hybridCrispActorScenes.has(active.index) || assets.native1080pScenes.has(active.index);

  const drawFrameWithCinemaMotion = (img: any, prog: number, alpha: number, lockZoom: boolean) => {
    if (!img) return;
    const isExactNative1080p = lockZoom && img.width === W && img.height === H;
    const zoom = lockZoom ? 1.0 : 1.0 + 0.025 * clamp01(prog);
    const dw = W * zoom;
    const dh = H * zoom;
    const dx = isExactNative1080p ? 0 : (W - dw) * 0.5;
    const dy = isExactNative1080p ? 0 : (H - dh) * 0.5;
    ctx.save();
    ctx.imageSmoothingEnabled = !isExactNative1080p;
    if (!isExactNative1080p) {
      ctx.imageSmoothingQuality = "high";
    }
    ctx.globalAlpha = clamp01(alpha);
    if (isExactNative1080p) {
      ctx.drawImage(img, 0, 0);
    } else {
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.restore();
  };

  const drawSeqAtProgress = (seq: string[], prog: number, alpha: number, lockZoom: boolean) => {
    const fPos = clamp01(prog) * Math.max(0, seq.length - 1);
    if (seq.length >= 24) {
      // Native 24fps / RIFE 48fps lossless 1080p PNG sequences: snap cleanly to nearest frame!
      // NEVER alpha-blend consecutive frames (eliminates 100% of double-exposure limb ghosting!).
      const nearest = Math.min(seq.length - 1, Math.max(0, Math.round(fPos)));
      const img =
        assets.animatedFrameCache.get(seq[nearest]) ||
        assets.animatedFrameCache.get(seq[Math.floor(fPos)]) ||
        assets.animatedFrameCache.get(seq[Math.min(seq.length - 1, Math.floor(fPos) + 1)]);
      drawFrameWithCinemaMotion(img, prog, alpha, lockZoom);
      return;
    }
    const i0 = Math.floor(fPos);
    const i1 = Math.min(seq.length - 1, i0 + 1);
    const frac = fPos - i0;
    const img0 = assets.animatedFrameCache.get(seq[i0]);
    const img1 = assets.animatedFrameCache.get(seq[i1]);
    drawFrameWithCinemaMotion(img0, prog, alpha, lockZoom);
    if (i1 !== i0 && frac > 0.02 && img1) {
      drawFrameWithCinemaMotion(img1, prog, alpha * frac, lockZoom);
    }
  };

  // Crisp cinema hard cut for native 1080p 3D shots (and identical sequences) so NO two 3D frames
  // ever alpha-blend into double-exposure ghosting; legacy 2D/upscaled worlds keep subtle 0.24s dissolve.
  const prevSeq = prevScene ? assets.animatedStoryFramePaths.get(prevScene.index) : undefined;
  const sameSequence =
    Boolean(prevSeq && prevSeq.length > 0 && prevSeq[0] === framePaths[0]);
  const allowCrossFade = !lockExact1To1Projection && !sameSequence;
  const crossFade = allowCrossFade && prevScene && localT < 0.24 ? easeInOutCubic(localT / 0.24) : 1;
  if (crossFade < 1 && prevSeq && prevSeq.length > 0) {
    const prevLocked =
      assets.hybridCrispActorScenes.has(prevScene!.index) || assets.native1080pScenes.has(prevScene!.index);
    drawSeqAtProgress(prevSeq, 1.0, 1.0, prevLocked);
    drawSeqAtProgress(framePaths, sceneProg, crossFade, lockExact1To1Projection);
  } else {
    drawSeqAtProgress(framePaths, sceneProg, 1.0, lockExact1To1Projection);
  }

  // Subtle 24K Gold Anamorphic Sanctuary Light-Sweep on scene cuts + 0.0s Opening Focal Bloom
  if (prevScene && localT < 0.34) {
    const trP = clamp01(localT / 0.34);
    const flareA = Math.sin(trP * Math.PI) * 0.20;
    const sweepX = STAGE_CX + (trP - 0.5) * 620;
    ctx.save();
    ctx.globalAlpha = flareA;
    const flareG = ctx.createRadialGradient(sweepX, STAGE_CY, 12, sweepX, STAGE_CY, 440);
    flareG.addColorStop(0, palette.accent);
    flareG.addColorStop(0.45, palette.accentGlow);
    flareG.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = flareG;
    ctx.beginPath();
    ctx.arc(sweepX, STAGE_CY, 440, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (tSec < 1.5) {
    const hookBloom = (1 - clamp01(tSec / 1.5)) * 0.18;
    ctx.save();
    ctx.globalAlpha = hookBloom;
    const hookG = ctx.createRadialGradient(STAGE_CX, STAGE_CY, 20, STAGE_CX, STAGE_CY, 480);
    hookG.addColorStop(0, palette.accent);
    hookG.addColorStop(0.5, palette.accentGlow);
    hookG.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = hookG;
    ctx.beginPath();
    ctx.arc(STAGE_CX, STAGE_CY, 480, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Dark-Luxury OLED cinema edge vignette + deep top/bottom readability scrims (pre-baked once onto offscreen canvas!)
  ctx.save();
  const staticScrim = getOrBuildStaticScrimCanvas(ctx);
  if (staticScrim) {
    ctx.drawImage(staticScrim, 0, 0);
  } else {
    const edgeVig = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.46, H * 0.62);
    edgeVig.addColorStop(0, "rgba(0, 0, 0, 0)");
    edgeVig.addColorStop(1, "rgba(2, 4, 10, 0.45)");
    ctx.fillStyle = edgeVig;
    ctx.fillRect(0, 0, W, H);

    const topScrim = ctx.createLinearGradient(0, 0, 0, 420);
    topScrim.addColorStop(0, "rgba(2, 4, 10, 0.68)");
    topScrim.addColorStop(0.62, "rgba(2, 4, 10, 0.28)");
    topScrim.addColorStop(1, "rgba(2, 4, 10, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, 420);

    const botScrim = ctx.createLinearGradient(0, 1180, 0, H);
    botScrim.addColorStop(0, "rgba(2, 4, 10, 0)");
    botScrim.addColorStop(0.36, "rgba(2, 4, 10, 0.58)");
    botScrim.addColorStop(1, "rgba(1, 2, 6, 0.90)");
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, 1180, W, H - 1180);
  }

  // Refined subtle foreground floating golden dust motes (10 calm motes, smooth vertical sine fade = 0% wrap pop!)
  ctx.fillStyle = palette.particleRgba;
  for (let i = 0; i < 10; i++) {
    const pt = PARTICLES[i];
    const yPhase = ((((pt.baseY - tSec * pt.speedY * 0.65) % 1360) + 1360) % 1360) / 1360;
    const py = yPhase * 1360 + 240;
    const px = pt.baseX + Math.sin(tSec * pt.swayFreq + pt.phase) * pt.swayAmp;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * 2.0 + pt.phase));
    ctx.globalAlpha = tw * (0.28 + voiceEnergy * 0.20) * Math.sin(yPhase * Math.PI);
    ctx.beginPath();
    ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return true;
}

function resolveBlenderWorldImage(assets: LoadedBlender3DAssets, scene: MotionScenePlan): any | null {
  const desired = mapSceneWorldToBlenderWorldId(scene.customBlueprint?.world, scene.index || 0);
  if (assets.worlds.has(desired)) return assets.worlds.get(desired);
  if (assets.worldOrder.length > 0) {
    const fallbackId = assets.worldOrder[(scene.index || 0) % assets.worldOrder.length];
    return assets.worlds.get(fallbackId) || null;
  }
  return null;
}

function drawBlender3DWorldLayer(
  ctx: any,
  assets: LoadedBlender3DAssets,
  active: MotionScenePlan,
  prevScene: MotionScenePlan | null,
  localT: number,
  sceneProg: number,
  tSec: number,
  palette: MotionPaletteSpec,
  voiceEnergy: number,
) {
  const curImg = resolveBlenderWorldImage(assets, active);
  if (!curImg) return false;

  const computeWorldCam = (scenePlan: MotionScenePlan, prog01: number) => {
    const style = scenePlan.customBlueprint?.motionStyle || "zoom_in_dramatic";
    const easedP = easeInOutCubic(prog01);
    const z =
      style === "zoom_in_dramatic"
        ? 1.06 + 0.08 * easedP
        : style === "pulse_reveal"
          ? 1.07 + 0.05 * Math.sin(prog01 * Math.PI)
          : 1.08 + 0.05 * easedP;
    const px =
      style === "pan_sweep_right"
        ? (easedP - 0.5) * 46
        : style === "pan_sweep_left"
          ? (0.5 - easedP) * 46
          : Math.sin(tSec * 0.45) * 14;
    const py =
      style === "rise_upward"
        ? (0.5 - easedP) * 38
        : Math.cos(tSec * 0.35) * 10;
    return { z, px, py };
  };

  // Smooth overscan camera choreography (zoom >= 1.06 so panning never exposes edges; C¹ eased start/stop)
  const { z: zoom, px: panX, py: panY } = computeWorldCam(active, sceneProg);

  const drawWorldImg = (img: any, z: number, px: number, py: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.translate(W / 2 + px, H / 2 + py);
    ctx.scale(z, z);
    ctx.drawImage(img, -W / 2, -H / 2, W, H);
    ctx.restore();
  };

  // Smooth 0.45s cinematic crossfade from previous 3D Blender world (preserves prev end camera transform = 0% snap!)
  const crossFade = prevScene && localT < 0.45 ? easeInOutCubic(localT / 0.45) : 1;
  if (crossFade < 1 && prevScene) {
    const prevImg = resolveBlenderWorldImage(assets, prevScene);
    if (prevImg && prevImg !== curImg) {
      const prevCam = computeWorldCam(prevScene, 1);
      drawWorldImg(prevImg, prevCam.z, prevCam.px, prevCam.py, 1);
      drawWorldImg(curImg, zoom, panX, panY, crossFade);
    } else {
      drawWorldImg(curImg, zoom, panX, panY, 1);
    }
  } else {
    drawWorldImg(curImg, zoom, panX, panY, 1);
  }

  // Living 60fps voice-reactive volumetric sanctuary glow + golden light dust motes
  ctx.save();
  const glowR = 340 + voiceEnergy * 75;
  const sg = ctx.createRadialGradient(STAGE_CX, STAGE_CY + 10, 20, STAGE_CX, STAGE_CY + 10, glowR);
  sg.addColorStop(0, palette.accentGlow);
  sg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.globalAlpha = palette.isLight ? 0.14 + voiceEnergy * 0.08 : 0.18 + voiceEnergy * 0.12;
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(STAGE_CX, STAGE_CY + 10, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Floating 3D-lit golden bokeh dust particles rising organically (smooth vertical sine fade = 0% wrap pop!)
  ctx.fillStyle = palette.particleRgba;
  for (let i = 0; i < 28; i++) {
    const pt = PARTICLES[i];
    const yPhase = ((((pt.baseY - tSec * pt.speedY * 0.85) % 1500) + 1500) % 1500) / 1500;
    const py = yPhase * 1500 + 180;
    const px = pt.baseX + Math.sin(tSec * pt.swayFreq + pt.phase) * pt.swayAmp;
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.2 + pt.phase));
    ctx.globalAlpha = twinkle * (palette.isLight ? 0.42 : 0.65) * Math.sin(yPhase * Math.PI);
    ctx.beginPath();
    ctx.arc(px, py, pt.radius * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle bottom vignette scrim so 3D subtitles always pop with ultra-clean contrast
  const botGrad = ctx.createLinearGradient(0, 1260, 0, H);
  botGrad.addColorStop(0, "rgba(0,0,0,0)");
  botGrad.addColorStop(0.55, palette.isLight ? "rgba(32, 24, 14, 0.24)" : "rgba(3, 6, 14, 0.42)");
  botGrad.addColorStop(1, palette.isLight ? "rgba(24, 18, 10, 0.45)" : "rgba(2, 4, 10, 0.68)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, 1260, W, H - 1260);
  ctx.restore();

  return true;
}

function drawBlenderGrounded2DSilhouette(
  ctx: any,
  scene: MotionScenePlan,
  sceneProg: number,
  localT: number,
  palette: MotionPaletteSpec,
  sceneAlpha: number,
  titleText?: string,
  voiceEnergy = 0.5,
  characterStyle: "tanzil_vector" | "cinema_silhouette" | "sabr_brother" = "tanzil_vector",
  blenderStoryScene?: Blender3DStorySceneId,
  groundYOverride?: number,
) {
  // Resolves the exact physical real-action choreography matching the spoken sentence!
  // Strict Salafi Aqeedah guardrail is built into resolveRealActionForScene:
  // whenever a scene depicts a Prophet or Angel, it automatically selects a 100% human-free
  // symbolic physical action (0 human silhouettes) so every beat still acts out its meaning!
  const action = resolveRealActionForScene({
    aiAction: scene.realAction,
    spokenText: scene.spokenText,
    actionSummaryBg: scene.actionSummaryBg,
    headlineTop: scene.headlineTop,
    headlineAccent: scene.headlineAccent,
    actorId: scene.customBlueprint?.actor,
    template: scene.template,
    titleText,
    sceneIndex: scene.index,
  });

  renderRealActionScene(ctx, {
    action,
    p: sceneProg,
    localT,
    voiceEnergy,
    palette,
    sceneAlpha,
    groundY: groundYOverride ?? 1136,
    stageCx: STAGE_CX,
    overlayMode: "blender_grounded",
    characterStyle,
    tanzilWorld: scene.tanzilWorld,
    blenderStoryScene: blenderStoryScene || scene.blenderStoryScene,
    leftLabel: scene.leftLabel,
    rightLabel: scene.rightLabel,
  });
}

/**
 * Executes AI Agent #2's bespoke live-coded 30fps animation directly INSIDE a 3D Cycles or Tanzil world
 * when compiled & Halal-verified, returning true if drawn, or false to fall back cleanly.
 */
function tryDrawLiveCoded3DOverlay(
  ctx: any,
  active: MotionScenePlan,
  sceneProg: number,
  localT: number,
  voiceEnergy: number,
  palette: MotionPaletteSpec,
  sceneAlpha: number,
  compiledLiveShots: Map<number, CompiledLiveShotFn> | undefined,
  effectiveTitle: string | undefined,
  runtimeCtx: LiveShotRuntimeContext,
): boolean {
  const liveShotFn = compiledLiveShots?.get(active.index);
  if (!liveShotFn) return false;
  const mustBeSymbolic =
    requiresSymbolicOnlyAction(
      active.spokenText || "",
      effectiveTitle,
      `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
    ) || active.liveFramePrompt?.useCharacter === false;
  const liveCodeDrawsPerson = Boolean(
    active.liveCode && /\b(?:drawPerson|drawPerson3D|blendPerson3D)\s*\(/i.test(active.liveCode),
  );
  if (mustBeSymbolic && liveCodeDrawsPerson) return false;

  ctx.save();
  ctx.globalAlpha = clamp01(sceneAlpha);
  try {
    liveShotFn(ctx, sceneProg, localT, voiceEnergy, palette, runtimeCtx);
    return true;
  } catch {
    return false;
  } finally {
    ctx.restore();
  }
}

function hasSignificantWordOverlap(headerText: string, subtitleText: string): boolean {
  const norm = (s: string) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]+/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3);
  const hWords = norm(headerText);
  if (hWords.length === 0) return false;
  const subWords = norm(subtitleText);
  if (subWords.length === 0) return false;
  let hits = 0;
  for (const hw of hWords) {
    if (subWords.some((sw) => sw === hw || (hw.length >= 5 && sw.startsWith(hw.slice(0, 5))) || (sw.length >= 5 && hw.startsWith(sw.slice(0, 5))))) {
      hits++;
    }
  }
  return hits / hWords.length >= 0.5;
}

function drawBlender3DHeadlineAndSubLabel(
  ctx: any,
  _assets: LoadedBlender3DAssets,
  scene: MotionScenePlan,
  localT: number,
  palette: MotionPaletteSpec,
  sceneAlpha: number,
  tSec = 99,
  totalDurationSec = 999,
  activeSubtitleText = "",
) {
  // Minimalist Dark-Luxury Editorial Micro-Header strictly BELOW the Top Title (y=474..512)
  // 1. Mutually exclusive with the 0.0s..2.75s Opening Series Badge (fades in cleanly at tSec>=2.82s!)
  // 2. Automatically fades out during the closing 3.2s so closing CTA/Follow never stacks duplicate text!
  // 3. Automatically suppressed when >=50% of its words duplicate the active spoken subtitle cue!
  const badgeClearAlpha = clamp01((tSec - 2.82) / 0.30);
  if (badgeClearAlpha <= 0.01) return;

  const closingFadeAlpha =
    totalDurationSec >= 10
      ? clamp01((totalDurationSec - 3.2 - tSec) / 0.35)
      : 1.0;
  if (closingFadeAlpha <= 0.01) return;

  const enter = easeOutCubic(clamp01(localT / 0.34));
  const topLine = String(scene.headlineTop || "").trim().toUpperCase();
  const accLine = String(scene.headlineAccent || "").trim().toUpperCase();
  if (!topLine && !accLine) return;

  if (activeSubtitleText && hasSignificantWordOverlap(`${topLine} ${accLine}`, activeSubtitleText)) {
    return;
  }

  ctx.save();
  ctx.globalAlpha = clamp01(sceneAlpha * enter * badgeClearAlpha * closingFadeAlpha);
  const yBase = 474 + (1 - enter) * 8;

  if (topLine) {
    ctx.font = `700 18px ${bodyFont}`;
    ctx.fillStyle = palette.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 8;
    drawTrackedText(ctx, topLine.slice(0, 32), STAGE_CX, yBase, 4.0, 700);
  }

  if (accLine) {
    ctx.font = `700 30px ${displayFont}`;
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 12;
    drawFittedHeadline(ctx, accLine.slice(0, 30), STAGE_CX, yBase + (topLine ? 32 : 8), 720, 30, 18);
  }
  ctx.restore();
}

function drawBlender3DTitleAndSubtitlesFromAssets(
  ctx: any,
  assets: LoadedBlender3DAssets,
  text3d: Structured3DTextTrack,
  tSec: number,
  palette: MotionPaletteSpec,
) {
  // 1. REAL BLENDER 4.2 CYCLES 3D TOP TITLE (top-anchored strictly at y>=292px BELOW TikTok Search bar,
  //    clamped to maxW=740 inside x=150..890 so it NEVER clips iPhone 19.5:9 left/right edges!)
  if (assets.titleImg) {
    const titleEnter = easeOutBack(clamp01(0.35 + tSec / 0.35));
    const titleAlpha = 1.0;
    const floatY = Math.sin(tSec * 1.15) * 2.0;
    const pop = 0.94 + 0.06 * titleEnter;
    const crop = assets.titleCrop && !assets.titleCrop.empty
      ? assets.titleCrop
      : { x: 0, y: 0, w: assets.titleImg.width, h: assets.titleImg.height };

    const maxW = 740;
    const maxH = 148;
    const fit = Math.min(1.0, maxW / Math.max(1, crop.w), maxH / Math.max(1, crop.h));
    const drawW = crop.w * fit;
    const drawH = crop.h * fit;
    // Top-anchored at y=292 (58px below iPhone "Find related content | Search" bar, bottom <= 440px -> clear of y=478 badge!)
    const titleTopSafeY = 292;
    const titleCenterY = titleTopSafeY + drawH / 2;

    ctx.save();
    ctx.globalAlpha = titleAlpha;
    ctx.translate(STAGE_CX, titleCenterY + floatY);
    ctx.scale(pop, pop);
    ctx.drawImage(assets.titleImg, crop.x, crop.y, crop.w, crop.h, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  } else if (text3d.titleLines?.length) {
    drawBlender3DTitleAndSubtitles(ctx, { ...text3d, cues: [], quranIntro: undefined }, tSec, palette);
  }

  // 2. OPTIONAL ARABIC QURAN INTRO
  const qIntro = text3d.quranIntro;
  if (qIntro?.arabicText && tSec >= qIntro.startSec && tSec <= qIntro.endSec) {
    const localQ = Math.max(0, tSec - qIntro.startSec);
    const fadeQ = Math.min(clamp01(localQ / 0.22), clamp01((qIntro.endSec - tSec) / 0.22));
    drawBlender3DExtrudedText(ctx, qIntro.arabicText, STAGE_CX, 1385, 62, "arabic", tSec, {
      depthLayers: 6,
      scale: 0.94 + 0.06 * easeOutBack(clamp01(localQ / 0.32)),
      alpha: fadeQ,
    });
    return;
  }

  // 3. REAL BLENDER 4.2 CYCLES 3D WORD-SYNCED SUBTITLES (y ~ 1408, strictly inside x=160..880 safe corridor!)
  const cues = text3d.cues || [];
  const activeCue = findActiveSubtitleCue(cues, tSec);
  if (!activeCue) return;
  const activeWordIdx = findActiveSubtitleWordIndex(activeCue.words, tSec);

  const cueLocalT = Math.max(0, tSec - activeCue.startSec);
  const cuePop = easeOutBack(clamp01(cueLocalT / 0.20));
  const cueAlpha = clamp01(cueLocalT / 0.08);

  // Bigger, ultra-crisp Dark-Luxury White & 24K Gold word-by-word subtitles (+19% scale, uniform baseline, strict safe width!)
  const baseWordSize = 1.18;
  const uniformAtlasScale = 1.48;
  const lineSpacing = 102;
  const wordGapPx = 22;
  const maxSafeW = 720;
  const baseCenterY = 1408;
  const totalBlockH = (activeCue.lines.length - 1) * lineSpacing;
  const firstLineY = baseCenterY - totalBlockH / 2 + (1 - cuePop) * 10;

  let wordCursor = 0;
  for (let lIdx = 0; lIdx < activeCue.lines.length; lIdx++) {
    const tokens = activeCue.lines[lIdx].split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;

    // Resolve each word's exact Blender 3D sprite (Gold when spoken, Sacred or White otherwise)
    const lineItems = tokens.map((tok) => {
      const curWordIdx = wordCursor;
      const wMeta = activeCue!.words[curWordIdx];
      wordCursor++;
      const isActive =
        activeWordIdx >= 0 ? curWordIdx === activeWordIdx : activeCue!.words.length <= 1;
      const variant = wMeta?.isTitleWord
        ? "white"
        : isActive
          ? "gold"
          : wMeta?.isSacred
            ? "sacred"
            : "white";
      const sprite =
        assets.wordSprites.get(`${tok}__${variant}`) ||
        assets.wordSprites.get(`${tok}__white`) ||
        null;

      // Uniform typographic scaling (preserves real uppercase vs lowercase height & locks every word to the exact baseline!
      // When Blender rendered the 1.48x native-density word atlas, `atlasPixelRatio` keeps 1:1 1080p pixel crispness!)
      let drawScale = uniformAtlasScale;
      if (sprite) {
        const densityDiv = sprite.atlasPixelRatio || 1.0;
        const renderedSize = sprite.crop.renderedSize;
        if (typeof renderedSize === "number" && renderedSize > 0.2) {
          drawScale = (uniformAtlasScale / densityDiv) * (baseWordSize / renderedSize);
        } else {
          drawScale = Math.min(1.08, 82 / Math.max(46, Math.min(92, sprite.crop.h / densityDiv)));
        }
      }
      const wPx = sprite ? sprite.crop.w * drawScale : Math.max(48, tok.length * 44);
      const hPx = sprite ? sprite.crop.h * drawScale : 68;
      const baselineRelPx =
        sprite && typeof sprite.crop.baselineRelY === "number"
          ? sprite.crop.baselineRelY * drawScale
          : null;
      return { tok, wMeta, isActive, variant, sprite, wPx, hPx, baselineRelPx };
    });

    const totalLineW =
      lineItems.reduce((s, it) => s + it.wPx, 0) + wordGapPx * Math.max(0, lineItems.length - 1);
    const fitScale = totalLineW > maxSafeW ? maxSafeW / totalLineW : 1;
    let curX = STAGE_CX - (totalLineW * fitScale) / 2;
    const lineY = firstLineY + lIdx * lineSpacing;
    // Mathematical typographic baseline sits ~24px below line center (matching 56px cap height)
    const baselineY = lineY + 24 * fitScale;

    for (let tIdx = 0; tIdx < lineItems.length; tIdx++) {
      const it = lineItems[tIdx];
      const dw = it.wPx * fitScale;
      const dh = it.hPx * fitScale;
      const cx = curX + dw / 2;
      curX += dw + wordGapPx * fitScale;

      const wordLocalT = it.isActive && it.wMeta ? Math.max(0, tSec - it.wMeta.startSec) : 0;
      const wordPop = it.isActive ? 1 + 0.105 * easeOutBack(clamp01(wordLocalT / 0.13)) : 1;
      const scale = (0.96 + 0.04 * cuePop) * wordPop;

      if (it.sprite) {
        const topY =
          it.baselineRelPx !== null
            ? baselineY - it.baselineRelPx * fitScale
            : lineY - dh / 2;
        const spriteCenterY = topY + dh / 2 - (it.isActive ? 4 : 0);
        ctx.save();
        ctx.globalAlpha = cueAlpha;
        ctx.translate(cx, spriteCenterY);
        ctx.scale(scale, scale);
        ctx.drawImage(
          it.sprite.img,
          it.sprite.crop.x,
          it.sprite.crop.y,
          it.sprite.crop.w,
          it.sprite.crop.h,
          -dw / 2,
          -dh / 2,
          dw,
          dh,
        );
        ctx.restore();
      } else {
        drawBlender3DExtrudedText(ctx, it.tok, cx, lineY, 64 * fitScale, it.variant as any, tSec, {
          depthLayers: it.isActive ? 7 : 6,
          scale,
          alpha: cueAlpha,
        });
      }
    }
  }
}

function interpolateActorScreenRect(
  sync: BlenderActorScreenRectSync,
  p: number,
): { left: number; top: number; right: number; bottom: number } {
  const t = clamp01(p);
  const s = sync.start;
  const m = sync.mid || {
    left: (sync.start.left + sync.end.left) * 0.5,
    top: (sync.start.top + sync.end.top) * 0.5,
    right: (sync.start.right + sync.end.right) * 0.5,
    bottom: (sync.start.bottom + sync.end.bottom) * 0.5,
  };
  const e = sync.end;
  // Exact quadratic Lagrange interpolation across start (0), mid (0.5), end (1.0) matches 3D perspective curve (<0.5px error!)
  const w0 = (1 - t) * (1 - 2 * t);
  const w1 = 4 * t * (1 - t);
  const w2 = t * (2 * t - 1);
  return {
    left: w0 * s.left + w1 * m.left + w2 * e.left,
    top: w0 * s.top + w1 * m.top + w2 * e.top,
    right: w0 * s.right + w1 * m.right + w2 * e.right,
    bottom: w0 * s.bottom + w1 * m.bottom + w2 * e.bottom,
  };
}

/**
 * Softly feathers the outer margins of the 1080x1920 offscreen actor stage to alpha=0
 * so glows, volumetric rays, floor ripples, or mist veils NEVER produce rectangular box edges
 * when composited onto a Blender 3D Cycles world, while keeping shoes at `groundBaselineY` 100% razor-sharp!
 */
function featherOffscreenActorStageEdges(offCtx: any, groundBaselineY = 1136): void {
  offCtx.save();
  offCtx.globalCompositeOperation = "destination-out";

  // Top margin fade (0..420 cleared, 420..555 smooth fade to untouched)
  offCtx.fillStyle = "rgba(0, 0, 0, 1)";
  offCtx.fillRect(0, 0, W, 420);
  const topFade = offCtx.createLinearGradient(0, 420, 0, 555);
  topFade.addColorStop(0, "rgba(0, 0, 0, 1)");
  topFade.addColorStop(1, "rgba(0, 0, 0, 0)");
  offCtx.fillStyle = topFade;
  offCtx.fillRect(0, 420, W, 135);

  // Bottom margin fade: shoes at <= groundBaselineY + 6 stay 100% sharp; below-shoe glows taper smoothly to 0
  const shoeSafeY = Math.min(H - 60, Math.max(980, Math.round(groundBaselineY + 6)));
  const fadeEndY = Math.min(H, shoeSafeY + 116);
  const botFade = offCtx.createLinearGradient(0, shoeSafeY, 0, fadeEndY);
  botFade.addColorStop(0, "rgba(0, 0, 0, 0)");
  botFade.addColorStop(0.55, "rgba(0, 0, 0, 0.65)");
  botFade.addColorStop(1, "rgba(0, 0, 0, 1)");
  offCtx.fillStyle = botFade;
  offCtx.fillRect(0, shoeSafeY, W, fadeEndY - shoeSafeY);
  if (fadeEndY < H) {
    offCtx.fillStyle = "rgba(0, 0, 0, 1)";
    offCtx.fillRect(0, fadeEndY, W, H - fadeEndY);
  }

  // Left margin fade (0..42 cleared, 42..166 smooth fade)
  offCtx.fillStyle = "rgba(0, 0, 0, 1)";
  offCtx.fillRect(0, 0, 42, H);
  const leftFade = offCtx.createLinearGradient(42, 0, 166, 0);
  leftFade.addColorStop(0, "rgba(0, 0, 0, 1)");
  leftFade.addColorStop(1, "rgba(0, 0, 0, 0)");
  offCtx.fillStyle = leftFade;
  offCtx.fillRect(42, 0, 124, H);

  // Right margin fade (914..1038 smooth fade, 1038..1080 cleared)
  const rightFade = offCtx.createLinearGradient(914, 0, 1038, 0);
  rightFade.addColorStop(0, "rgba(0, 0, 0, 0)");
  rightFade.addColorStop(1, "rgba(0, 0, 0, 1)");
  offCtx.fillStyle = rightFade;
  offCtx.fillRect(914, 0, 124, H);
  offCtx.fillStyle = "rgba(0, 0, 0, 1)";
  offCtx.fillRect(1038, 0, W - 1038, H);

  offCtx.restore();
}

/**
 * Draws a soft, elliptical, radially feathered shoe-to-floor grounding shadow & subtle warm bounce
 * (true 360-degree radial alpha falloff to 0 — ZERO harsh yellow horizontal ruler lines & ZERO rectangular edges!)
 * so 2D characters lock naturally onto smooth Blender 3D courtyard floors.
 */
function drawFeathered3DFootGrounding(
  ctx: any,
  opts: {
    cx: number;
    footY: number;
    spanHalfW?: number;
    palette: MotionPaletteSpec;
    alpha: number;
    /** True when Blender Cycles already rendered `ActorContactAO` & glossy reflections in the 3D frame */
    hasCyclesContactAO?: boolean;
  },
): void {
  const effAlpha = clamp01(opts.alpha);
  if (effAlpha <= 0.01) return;
  const rx = Math.max(58, opts.spanHalfW ?? (opts.hasCyclesContactAO ? 92 : 148));
  const ry = Math.max(8, Math.round(rx * 0.115));

  // 1. Soft dark-luxury ambient contact shadow right beneath the character's shoes (radial alpha -> 0)
  ctx.save();
  ctx.translate(opts.cx, opts.footY + 2);
  ctx.scale(1, ry / rx);
  const aoPeak = opts.hasCyclesContactAO ? 0.18 : 0.34;
  const aoGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  aoGrad.addColorStop(0, `rgba(2, 5, 12, ${(aoPeak * effAlpha).toFixed(3)})`);
  aoGrad.addColorStop(0.52, `rgba(2, 5, 12, ${(aoPeak * 0.42 * effAlpha).toFixed(3)})`);
  aoGrad.addColorStop(1, "rgba(2, 5, 12, 0)");
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Whisper-soft feathered floor bounce sheen when compositing over non-embedded 3D worlds
  if (!opts.hasCyclesContactAO) {
    const bounceRx = rx * 0.82;
    const bounceRy = Math.max(6, Math.round(bounceRx * 0.10));
    ctx.save();
    ctx.translate(opts.cx, opts.footY + 3);
    ctx.scale(1, bounceRy / bounceRx);
    const bounceGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, bounceRx);
    bounceGrad.addColorStop(0, opts.palette.accentGlow);
    bounceGrad.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.globalAlpha = 0.11 * effAlpha;
    ctx.fillStyle = bounceGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bounceRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Wraps `renderLivingStageEnvironment` so prosody sanctuary bloom and stage-event light pools
 * always feather smoothly to alpha=0 (eliminating the hard [128..912, 282..1192] rectangular spotlight box!).
 */
function renderFeatheredLivingStageLayer(
  params: Parameters<typeof renderLivingStageEnvironment>[0],
  createOffscreenCanvas?: (w: number, h: number) => any,
): void {
  const { ctx, layer, palette, floorY, prosody, cueSheet } = params;
  const alpha = clamp01(params.sceneAlpha ?? 1);
  if (alpha <= 0.01) return;

  const focus = params.actorFocusPoint || {
    x: cueSheet ? (cueSheet.symbolicOnly ? STAGE_CX : cueSheet.exitX) : STAGE_CX,
    y: floorY - 135,
  };

  // Replace the clipped r=420 rectangular box spotlight in `living-stage-actor.ts` with a 100% unclipped,
  // radially feathered sanctuary glow whose alpha reaches exact 0.0 at its perimeter!
  if (layer === "bg" && (prosody?.lightBloom01 ?? 0) > 0.45) {
    const bloomStrength = Math.min(0.14, ((prosody?.lightBloom01 ?? 0.45) - 0.45) * 0.26) * alpha;
    const glowR = 265;
    ctx.save();
    const g = ctx.createRadialGradient(focus.x, floorY - 145, 12, focus.x, floorY - 130, glowR);
    g.addColorStop(0, `rgba(255, 246, 214, ${bloomStrength.toFixed(3)})`);
    g.addColorStop(0.52, palette.accentGlow);
    g.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.globalAlpha = clamp01(bloomStrength * 3.2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(focus.x, floorY - 130, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const clampedProsody = prosody
    ? { ...prosody, lightBloom01: Math.min(0.42, prosody.lightBloom01) }
    : undefined;

  if (!cueSheet?.stageEvents || cueSheet.stageEvents.length === 0) {
    return;
  }

  const featherCanvas = getSharedStageFeatherCanvas(createOffscreenCanvas);
  if (!featherCanvas) {
    renderLivingStageEnvironment({ ...params, prosody: clampedProsody });
    return;
  }

  const fCtx = featherCanvas.getContext("2d");
  fCtx.clearRect(0, 0, W, H);
  renderLivingStageEnvironment({
    ...params,
    ctx: fCtx,
    prosody: clampedProsody,
  });

  // Feather the internal [128..912, 282..1192] safe-corridor clip edges so stage events never leave box seams
  fCtx.save();
  fCtx.globalCompositeOperation = "destination-out";

  const leftG = fCtx.createLinearGradient(126, 0, 212, 0);
  leftG.addColorStop(0, "rgba(0, 0, 0, 1)");
  leftG.addColorStop(1, "rgba(0, 0, 0, 0)");
  fCtx.fillStyle = leftG;
  fCtx.fillRect(124, 278, 88, 920);

  const rightG = fCtx.createLinearGradient(826, 0, 914, 0);
  rightG.addColorStop(0, "rgba(0, 0, 0, 0)");
  rightG.addColorStop(1, "rgba(0, 0, 0, 1)");
  fCtx.fillStyle = rightG;
  fCtx.fillRect(826, 278, 92, 920);

  const topG = fCtx.createLinearGradient(0, 280, 0, 368);
  topG.addColorStop(0, "rgba(0, 0, 0, 1)");
  topG.addColorStop(1, "rgba(0, 0, 0, 0)");
  fCtx.fillStyle = topG;
  fCtx.fillRect(124, 278, 794, 90);

  const botG = fCtx.createLinearGradient(0, 1094, 0, 1194);
  botG.addColorStop(0, "rgba(0, 0, 0, 0)");
  botG.addColorStop(1, "rgba(0, 0, 0, 1)");
  fCtx.fillStyle = botG;
  fCtx.fillRect(124, 1094, 794, 104);

  fCtx.restore();
  ctx.drawImage(featherCanvas, 0, 0);
}

const planLiveSpecCache = new WeakMap<
  MotionStoryboardPlan,
  Map<number, Map<number, Live3DSceneDirective>>
>();

function hashPlanDeterministicSeed(plan: MotionStoryboardPlan): number {
  const sig =
    `${plan.paletteId || "midnight_sapphire"}|${plan.totalDurationSec || 0}|` +
    plan.scenes
      .map(
        (s) =>
          `${s.index}:${s.spokenText || ""}:${s.headlineTop || ""}:${s.headlineAccent || ""}:${s.template || ""}`,
      )
      .join("|");
  let h = 0x811c9dc5;
  for (let i = 0; i < sig.length; i++) {
    h ^= sig.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const positive = (h >>> 0) & 0x7fffffff;
  return positive > 0 ? positive : 0x13579bdf;
}

function getOrResolvePlanLiveSpecs(
  plan: MotionStoryboardPlan,
  liveRenderSeed?: number,
): Map<number, Live3DSceneDirective> {
  const explicitSeed =
    typeof liveRenderSeed === "number" && Number.isFinite(liveRenderSeed) && liveRenderSeed > 0
      ? Math.floor(liveRenderSeed) & 0x7fffffff
      : undefined;
  const planEmbeddedSeed =
    typeof (plan as any).liveSeed === "number" &&
    Number.isFinite((plan as any).liveSeed) &&
    (plan as any).liveSeed > 0
      ? Math.floor((plan as any).liveSeed) & 0x7fffffff
      : undefined;
  const effectiveSeed = explicitSeed ?? planEmbeddedSeed ?? hashPlanDeterministicSeed(plan);

  let bySeed = planLiveSpecCache.get(plan);
  if (!bySeed) {
    bySeed = new Map();
    planLiveSpecCache.set(plan, bySeed);
  }
  const existing = bySeed.get(effectiveSeed);
  if (existing) return existing;

  const resolved = new Map<number, Live3DSceneDirective>();
  const usedSignatures = new Set<string>();
  const keepEmbeddedAiSpec = explicitSeed === undefined || explicitSeed === planEmbeddedSeed;

  for (const sc of plan.scenes) {
    const preSpec = sc.liveFramePrompt?.live3DSpec;
    const spec = synthesizeUniqueLive3DSpecForSentence({
      spokenText:
        sc.spokenText ||
        `${sc.headlineTop || ""} ${sc.headlineAccent || ""} ${sc.subLabel || ""}`.trim(),
      sceneIndex: sc.index,
      totalScenes: Math.max(1, plan.scenes.length),
      paletteId: plan.paletteId,
      videoLiveNonce: effectiveSeed,
      usedSignatures,
      aiOverrides: keepEmbeddedAiSpec ? preSpec : undefined,
      storyScene: sc.blenderStoryScene,
      useCharacter: sc.liveFramePrompt?.useCharacter,
    });
    resolved.set(sc.index, spec);
  }

  bySeed.set(effectiveSeed, resolved);
  return resolved;
}

const autoPlanStageCache = new WeakMap<
  MotionStoryboardPlan,
  {
    prosody: TtsProsodyTimeline;
    cueSheets: Map<number, SceneActingCueSheet>;
  }
>();

function getOrBuildAutoStageCache(
  plan: MotionStoryboardPlan,
  wordTimings?: Array<{ word?: string; start: number; end: number }>,
  titleText?: string,
) {
  let cached = autoPlanStageCache.get(plan);
  if (!cached) {
    const prosody = buildSyntheticProsodyTimelineFromWords(
      wordTimings,
      plan.totalDurationSec,
      FPS,
    );
    const cueSheets = buildVideoActingCueSheets({
      scenes: plan.scenes.map((sc) => ({
        index: sc.index,
        startSec: sc.startSec,
        endSec: sc.endSec,
        durationSec: sc.durationSec,
        spokenText: sc.spokenText,
        worldKey: sc.blenderStoryScene || sc.tanzilWorld || sc.customBlueprint?.world,
        symbolicOnly:
          requiresSymbolicOnlyAction(
            sc.spokenText || "",
            titleText,
            `${sc.headlineTop || ""} ${sc.headlineAccent || ""}`,
          ) || sc.liveFramePrompt?.useCharacter === false,
        preferredStartX: sc.liveFramePrompt?.startX,
        preferredEndX: sc.liveFramePrompt?.endX,
        preferredStartDepth: sc.liveFramePrompt?.startDepth,
        preferredEndDepth: sc.liveFramePrompt?.endDepth,
      })),
      wordTimings,
      totalDurationSec: plan.totalDurationSec,
    });
    cached = { prosody, cueSheets };
    autoPlanStageCache.set(plan, cached);
  }
  return cached;
}

const autoSabr2DPlanCache = new WeakMap<MotionStoryboardPlan, Sabr2DStoryPlan>();

function getOrBuildAutoSabr2DPlan(
  plan: MotionStoryboardPlan,
  options?: MotionRenderOptions,
): Sabr2DStoryPlan {
  const cached = autoSabr2DPlanCache.get(plan);
  if (cached) return cached;
  const effectiveTitle = options?.titleText || options?.text3d?.titleLines?.join(" ");
  const scriptText =
    plan.scenes
      .map((s) => s.spokenText)
      .filter(Boolean)
      .join(" ") ||
    options?.text3d?.cues
      ?.map((c) => c.lines.join(" "))
      .join(" ") ||
    effectiveTitle ||
    "Ислямско напомняне";
  const mappedTimings = options?.wordTimings
    ?.filter((w): w is { word: string; start: number; end: number } => typeof w?.word === "string" && w.word.trim().length > 0)
    .map((w) => ({
      word: w.word,
      startSec: w.start,
      endSec: w.end,
    }));
  const built = buildSabr2DStoryPlan({
    scriptText,
    totalDurationSec: plan.totalDurationSec,
    titleText: effectiveTitle,
    quranArabic: options?.text3d?.quranIntro?.arabicText,
    wordTimings: mappedTimings && mappedTimings.length >= 4 ? mappedTimings : undefined,
    characterMode: options?.characterMode,
    seedHint: `${effectiveTitle || ""}|${options?.liveRenderSeed ?? 0}`,
  });
  autoSabr2DPlanCache.set(plan, built);
  return built;
}

export interface MotionRenderOptions {
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  sceneWordControllers?: Map<number, WordSyncSceneController>;
  prosodyTimeline?: TtsProsodyTimeline;
  sceneActingCueSheets?: Map<number, SceneActingCueSheet>;
  liveAccentStyle?: LiveVisualAccentStyle;
  /** Cryptographic per-video live seed ensuring 100% unique worlds across videos & deterministic 60fps stability within a video */
  liveRenderSeed?: number;
  brandHandle?: string;
  citationLabel?: string;
  sceneImages?: Map<number, any>;
  /** Pre-built pure-2D @sabr.stories4 story plan override */
  sabr2DPlan?: Sabr2DStoryPlan;
  /** Optional per-beat Sabr 2D background plates (PNG/WebP Buffers keyed by beatIndex) */
  sabr2DPlates?: Map<number, Buffer>;
  /** Internal pre-decoded Skia Image plates keyed by beatIndex (decoded once before 60fps loop) */
  decodedSabr2DPlates?: Map<number, any>;
  /** Pre-compiled live speech-driven 60fps Canvas 2D functions keyed by beatIndex */
  sabr2DLiveScenes?: Map<number, CompiledSabrLiveBeatFn>;
  /** Decoded Kids-Cinema plates: when present, replaces the fixed 42-world parallax backgrounds. */
  kidsCinema?: DecodedKidsCinemaAssets | null;
  compiledLiveShots?: Map<number, CompiledLiveShotFn>;
  text3d?: Structured3DTextTrack;
  blenderAssets?: LoadedBlender3DAssets;
  characterMode?: "shaykh_3d_halal" | "faceless_silhouettes" | "none";
  titleText?: string;
  /** Reused 1080x1920 offscreen canvas for zero-allocation Hybrid Crisp 1080p60 VFX actor compositing */
  actorOffscreenCanvas?: any;
  /** Target main frame canvas for downscaled Cinema Film Finish bloom */
  frameCanvas?: any;
  createOffscreenCanvas?: (w: number, h: number) => any;
}

/**
 * Renders a single animation frame at timestamp `tSec` onto `ctx`.
 * Exported so unit tests and preview tools can also snapshot individual frames directly!
 */
export function renderMotionFrame(
  ctx: any,
  plan: MotionStoryboardPlan,
  tSec: number,
  options?: MotionRenderOptions,
) {
  // =========================================================================
  // SABR STORIES 2D (@sabr.stories4) — PURE 2D CEL-SHADED & DARK-STAGE ENGINE
  // Native 1080x1920 @ 60fps ($0 video cost), ZERO 3D/Blender chrome, ZERO neon pills!
  // =========================================================================
  if (plan.artEngine === "sabr_stories_2d") {
    const sabrProsody = options?.prosodyTimeline
      ? sampleProsodyAt(options.prosodyTimeline, tSec)
      : undefined;
    const sabrVoiceEnergy = sabrProsody
      ? Math.max(0.12, sabrProsody.rmsEnergy01)
      : computeVoiceEnergy(tSec, options?.wordTimings);
    const sabrWordPulse01 = computeKalimaWordPulse01(tSec, options?.wordTimings);
    const sabrPlan: Sabr2DStoryPlan =
      options?.sabr2DPlan || plan.sabr2DPlan || getOrBuildAutoSabr2DPlan(plan, options);
    const { beat: activeBeat } = renderSabr2DWorldFrame(
      ctx,
      sabrPlan,
      tSec,
      sabrVoiceEnergy,
      options?.createOffscreenCanvas,
      options?.decodedSabr2DPlates,
      options?.sabr2DLiveScenes,
      sabrWordPulse01,
    );
    drawSabr2DTitleAndCaptions(
      ctx,
      options?.text3d,
      tSec,
      activeBeat,
      plan.totalDurationSec,
      sabrPlan.headerArabic,
      options?.brandHandle,
      sabrWordPulse01,
    );
    return;
  }

  const palette = plan.palette;
  const hasSpokenWordTokens = Boolean(
    options?.wordTimings?.some((w) => typeof w?.word === "string" && w.word.length > 0),
  );
  const autoStage =
    hasSpokenWordTokens && (!options?.prosodyTimeline || !options?.sceneActingCueSheets)
      ? getOrBuildAutoStageCache(
          plan,
          options?.wordTimings,
          options?.titleText || options?.text3d?.titleLines?.join(" "),
        )
      : undefined;
  const effectiveProsodyTimeline = options?.prosodyTimeline || autoStage?.prosody;
  const prosodyFrame = effectiveProsodyTimeline
    ? sampleProsodyAt(effectiveProsodyTimeline, tSec)
    : undefined;
  const voiceEnergy = prosodyFrame
    ? Math.max(0.12, prosodyFrame.rmsEnergy01)
    : computeVoiceEnergy(tSec, options?.wordTimings);

  // Locate active scene (and previous scene for smooth 0.45s cinematic crossfade)
  let active = plan.scenes[plan.scenes.length - 1];
  let prevScene: MotionScenePlan | null = null;
  for (let i = 0; i < plan.scenes.length; i++) {
    const sc = plan.scenes[i];
    if (tSec >= sc.startSec && tSec < sc.endSec) {
      active = sc;
      prevScene = i > 0 ? plan.scenes[i - 1] : null;
      break;
    }
  }
  if (!active) return;

  const isNative3DScene = Boolean(options?.blenderAssets?.native3DCharacterScenes?.has(active.index));
  const useTrue3DCharacterMode =
    isNative3DScene ||
    options?.characterMode === "shaykh_3d_halal" ||
    options?.characterMode === "none";

  const localT = Math.max(0, tSec - active.startSec);
  const remainT = Math.max(0, active.endSec - tSec);
  const sceneProg = clamp01(localT / Math.max(1.5, active.durationSec));
  const fadeIn = clamp01(localT / 0.28);
  const fadeOut = active.index === plan.scenes.length - 1 ? 1 : clamp01(remainT / 0.26);
  const sceneAlpha = Math.min(fadeIn, fadeOut);
  const activeCueSheet: SceneActingCueSheet | undefined =
    options?.sceneActingCueSheets?.get(active.index) || autoStage?.cueSheets.get(active.index);
  const activeActorEval =
    activeCueSheet && !activeCueSheet.symbolicOnly
      ? evaluateActingCueSheetAt(activeCueSheet, tSec)
      : undefined;
  const activeActorFocus = activeActorEval
    ? { x: activeActorEval.x, y: 1136 - activeActorEval.depth01 * 78 - 135 }
    : undefined;
  const activeWordCtrl: WordSyncSceneController | undefined =
    options?.sceneWordControllers?.get(active.index) ||
    (hasSpokenWordTokens
      ? createSceneWordSyncController(
          buildEnrichedWordSyncTimeline(options?.wordTimings),
          active.startSec,
          active.endSec,
          active.spokenText,
        )
      : undefined);
  const activeAccentStyle: LiveVisualAccentStyle =
    options?.liveAccentStyle || (plan as any).liveAccentStyle || "noor_gold";
  const wordSyncRuntimeFields: Partial<LiveShotRuntimeContext> = activeWordCtrl
    ? {
        wordController: activeWordCtrl,
        tSecGlobal: tSec,
        sceneStartSec: active.startSec,
        sceneEndSec: active.endSec,
        liveAccentStyle: activeAccentStyle,
        runAutoWordSyncIfOpen: true,
        prosodyFrame,
        actingCueSheet: activeCueSheet,
      }
    : {
        tSecGlobal: tSec,
        sceneStartSec: active.startSec,
        sceneEndSec: active.endSec,
        prosodyFrame,
        actingCueSheet: activeCueSheet,
      };
  const drawFallbackWordSync = () => {
    if (!activeWordCtrl) return;
    const solver = new LayoutBoxSolver();
    solver.reserveCustom("scene_headline_zone", 80, 260, 1000, 596);
    ctx.save();
    ctx.globalAlpha = clamp01(sceneAlpha);
    renderAutomaticWordSyncLayer(ctx, activeWordCtrl, tSec, solver, {
      style: activeAccentStyle,
      existingWidgetCount: 0,
    });
    ctx.restore();
  };

  // =========================================================================
  // LIVE TIKTOK ISLAMIC ANIMATION 7.0 — COHESIVE 6-LAYER 2.5D PARALLAX ENGINE
  // Native 1080x1920 @ 60fps ($0 video cost), 1:1 matched to spoken words, ZERO UI box clutter!
  // =========================================================================
  if (plan.artEngine === "live_tiktok_cinema") {
    const effectiveTitle = options?.titleText || options?.text3d?.titleLines?.join(" ");

    // KIDS-CINEMA: unique per-video AI/procedural painted plates animated live with prosody voice reactivity.
    if (options?.kidsCinema && options.kidsCinema.shots.length > 0) {
      const kcVoiceEnergy = prosodyFrame
        ? clamp01(prosodyFrame.rmsEnergy01)
        : options?.wordTimings?.length
          ? clamp01(voiceEnergy)
          : 0;
      const kcFrameParams = {
        ctx,
        decoded: options.kidsCinema,
        tSec,
        voiceEnergy: kcVoiceEnergy,
      };
      const kc = renderKidsCinemaFrame(kcFrameParams);
      if (options?.frameCanvas && options?.createOffscreenCanvas) {
        applyCinemaFilmFinish(ctx, {
          frameCanvas: options.frameCanvas,
          tSec,
          shotKey: `kc_${kc.shotIndex}`,
          createOffscreenCanvas: options.createOffscreenCanvas,
          palette: kc.palette,
        });
      }
      drawRetentionChrome(ctx, tSec, plan.totalDurationSec, palette, {
        ...options,
        citationLabel: undefined,
      });
      drawViralSeriesAndFollowOverlays(
        ctx,
        [effectiveTitle, options?.text3d?.citationBadge, options?.text3d?.titleLines?.join(" ")].filter(Boolean).join(" • "),
        tSec,
        plan.totalDurationSec,
        palette,
      );
      if (options?.text3d) {
        drawBlender3DTitleAndSubtitles(ctx, options.text3d, tSec, palette);
      }
      return;
    }

    const cinemaPlan: TikTokCinemaPlan =
      plan.tiktokCinemaPlan ||
      buildTikTokCinemaPlanDeterministic({
        scenes: plan.scenes,
        totalDurationSec: plan.totalDurationSec,
        titleText: effectiveTitle,
        masterPaletteId: plan.paletteId,
        wordTimings: options?.wordTimings,
      });

    const activeBeat = renderTikTok25DCinemaFrame({
      ctx,
      cinemaPlan,
      tSec,
      voiceEnergy,
      createOffscreenCanvas: options?.createOffscreenCanvas,
    });

    if (options?.frameCanvas && options?.createOffscreenCanvas) {
      applyCinemaFilmFinish(ctx, {
        frameCanvas: options.frameCanvas,
        tSec,
        shotKey: activeBeat.shotIndex ?? activeBeat.beatIndex,
        createOffscreenCanvas: options.createOffscreenCanvas,
        palette: activeBeat.palette,
      });
    }

    drawRetentionChrome(ctx, tSec, plan.totalDurationSec, palette, {
      ...options,
      citationLabel: undefined,
    });
    drawViralSeriesAndFollowOverlays(
      ctx,
      [effectiveTitle, options?.text3d?.citationBadge, options?.text3d?.titleLines?.join(" ")].filter(Boolean).join(" • "),
      tSec,
      plan.totalDurationSec,
      palette,
    );
    if (options?.text3d) {
      drawBlender3DTitleAndSubtitles(ctx, options.text3d, tSec, palette);
    }
    return;
  }

  // =========================================================================
  // TRUE ANIMATED POLY HAVEN + BLENDER 4.2 CYCLES 3D STORY PATH (540x960 -> 1080p60!)
  // Hybrid VFX mode: Blender 4.2 Cycles renders the crisp 540x960 3D architecture + REAL raytraced
  // shadows/marble reflections (`visible_camera=False`), then native 1080x1920 @ 60fps Canvas composites
  // BOTH the razor-sharp pixel-locked foreground actor AND 1080p60 Visual Explainer callouts!
  // =========================================================================
  if (options?.blenderAssets && options.blenderAssets.animatedStoryFramePaths.size > 0) {
    const drewAnimated = drawAnimatedBlender3DStoryLayer(
      ctx,
      options.blenderAssets,
      active,
      prevScene,
      localT,
      sceneProg,
      tSec,
      palette,
      voiceEnergy,
    );
    if (drewAnimated) {
      const effectiveTitle = options.titleText || options.text3d?.titleLines?.join(" ");
      const activeStoryScene =
        options.blenderAssets.animatedStorySceneIds.get(active.index) || active.blenderStoryScene;
      const actorAlreadyInside3D = options.blenderAssets.embedded3DActorScenes.has(active.index);
      const isHybridCrispVfx = options.blenderAssets.hybridCrispActorScenes.has(active.index);
      const actorRectSync = options.blenderAssets.animatedStoryActorScreenRect.get(active.index);
      const actorCropRect = options.blenderAssets.animatedStoryActorCropRect.get(active.index) || {
        x: 140,
        y: 600,
        w: 800,
        h: 536,
      };

      // Dynamically synchronize exact 3D floor Y from Blender's `world_to_camera_view` telemetry!
      const floorSync = options.blenderAssets.animatedStoryFloorSync.get(active.index);
      const projectedFloorOverride = floorSync
        ? {
            nearY: floorSync.start.nearY + (floorSync.end.nearY - floorSync.start.nearY) * sceneProg,
            midY: floorSync.start.midY + (floorSync.end.midY - floorSync.start.midY) * sceneProg,
            farY: floorSync.start.farY + (floorSync.end.farY - floorSync.start.farY) * sceneProg,
          }
        : undefined;

      if (useTrue3DCharacterMode) {
        const sceneTextForShaykh = [
          active.spokenText,
          active.actionSummaryBg,
          active.headlineTop,
          active.headlineAccent,
        ]
          .filter(Boolean)
          .join(" ");
        const isSceneSymbolic =
          options?.characterMode === "none" ||
          Boolean(active.liveFramePrompt?.symbolicOnly) ||
          active.liveFramePrompt?.useCharacter === false ||
          requiresSymbolicOnlyAction(
            active.spokenText || "",
            effectiveTitle,
            `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
          );
        if (
          !isNative3DScene &&
          (options?.characterMode || "shaykh_3d_halal") === "shaykh_3d_halal" &&
          !isSceneSymbolic
        ) {
          renderShaykh3DStoryLayer({
            ctx,
            canvasW: W,
            canvasH: H,
            horizonY01: clamp01((projectedFloorOverride?.farY ?? 1020) / H),
            spokenText: sceneTextForShaykh,
            environmentHint: activeStoryScene,
            shotIndex: active.index,
            videoSeed: options?.liveRenderSeed ?? 7,
            symbolicOnly: false,
            localSec: localT,
            alpha: sceneAlpha,
          });
        }
      } else if (actorAlreadyInside3D) {
        const effFloorY = projectedFloorOverride?.midY ?? 1136;
        if (isHybridCrispVfx) {
          if (hasSpokenWordTokens) {
            renderFeatheredLivingStageLayer(
              {
                ctx,
                layer: "bg",
                tSecGlobal: tSec,
                localT,
                palette,
                floorY: effFloorY,
                actorFocusPoint: activeActorFocus,
                prosody: prosodyFrame,
                cueSheet: activeCueSheet,
                sceneAlpha,
              },
              options.createOffscreenCanvas,
            );
          }
          // PASS 1 (UNCLIPPED 1080p60 BACKGROUND ATMOSPHERE):
          // Render sky clouds, crescent dawn, rain/mist & translucent earth horizon aurora FULL-BLEED (1080x1920)
          // BEHIND the character so they NEVER get rectangularly chopped by actorCropRect and NEVER cover the actor!
          tryDrawLiveCoded3DOverlay(
            ctx,
            active,
            sceneProg,
            localT,
            voiceEnergy,
            palette,
            sceneAlpha,
            options.compiledLiveShots,
            effectiveTitle,
            {
              overlayOn3DBackground: true,
              renderLayer: "atmosphere_bg_1080p",
              storyScene: activeStoryScene,
              projectedFloorOverride,
              characterStyle: "sabr_brother",
              ...wordSyncRuntimeFields,
              runAutoWordSyncIfOpen: false,
            },
          );
        }

        // PASS 2 (HYBRID CRISP 1080p @ 60FPS FOREGROUND ACTOR & SOLID PROPS):
        // Blender Cycles ALREADY raytraced the real 3D shadow, glossy marble reflection, contact AO &
        // golden bounce light (`visible_camera=False`). Now blit the razor-sharp 1080p60 physical actor
        // via full-canvas feathered affine projection so shoe soles lock to Z=0.000m with ZERO rectangular glow crop!
        const offCanvas =
          options.actorOffscreenCanvas || getSharedActorFallbackCanvas(options.createOffscreenCanvas);
        if (isHybridCrispVfx && actorRectSync && offCanvas) {
          const offCtx = offCanvas.getContext("2d");
          offCtx.clearRect(0, 0, W, H);
          const drewActorLive = tryDrawLiveCoded3DOverlay(
            offCtx,
            active,
            sceneProg,
            localT,
            voiceEnergy,
            palette,
            1.0,
            options.compiledLiveShots,
            effectiveTitle,
            {
              overlayOn3DBackground: true,
              apply3DLighting: true,
              forBlender3DCard: true,
              renderLayer: "actor_3d_card",
              storyScene: activeStoryScene,
              characterStyle: "sabr_brother",
              ...wordSyncRuntimeFields,
              runAutoWordSyncIfOpen: false,
            },
          );
          if (!drewActorLive) {
            const fallbackAct = resolveRealActionForScene({
              aiAction: active.realAction,
              spokenText: active.spokenText,
              actionSummaryBg: active.actionSummaryBg,
              headlineTop: active.headlineTop,
              headlineAccent: active.headlineAccent,
              actorId: active.customBlueprint?.actor,
              template: active.template,
              titleText: effectiveTitle,
              sceneIndex: active.index,
            });
            // Pass `overlayMode: "tanzil_vector"` alongside `forBlender3DCard: true` so `renderRealActionScene`
            // keeps 3D-graded thobes (`isTanzil=false`) while suppressing the legacy 2.5D yellow horizontal floor ruler line!
            renderRealActionScene(offCtx, {
              action: fallbackAct,
              p: sceneProg,
              localT,
              voiceEnergy,
              palette,
              sceneAlpha: 1,
              groundY: 1136,
              stageCx: STAGE_CX,
              overlayMode: "tanzil_vector",
              characterStyle: "sabr_brother",
              tanzilWorld: active.tanzilWorld,
              blenderStoryScene: activeStoryScene,
              forBlender3DCard: true,
              leftLabel: active.leftLabel,
              rightLabel: active.rightLabel,
            });
          }

          const calibratedGroundY = actorCropRect.y + actorCropRect.h;
          featherOffscreenActorStageEdges(offCtx, calibratedGroundY);

          const projRect = interpolateActorScreenRect(actorRectSync, sceneProg);
          const destW = Math.max(20, projRect.right - projRect.left);
          const destH = Math.max(20, projRect.bottom - projRect.top);
          const scaleX = destW / Math.max(1, actorCropRect.w);
          const scaleY = destH / Math.max(1, actorCropRect.h);
          const fullDestLeft = projRect.left - actorCropRect.x * scaleX;
          const fullDestTop = projRect.top - actorCropRect.y * scaleY;

          const sceneUsesHumanActor =
            !requiresSymbolicOnlyAction(
              active.spokenText || "",
              effectiveTitle,
              `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
            ) && active.liveFramePrompt?.useCharacter !== false;
          if (sceneUsesHumanActor) {
            drawFeathered3DFootGrounding(ctx, {
              cx: activeActorFocus?.x ?? (projRect.left + projRect.right) * 0.5,
              footY: projRect.bottom,
              spanHalfW: Math.min(210, destW * 0.32),
              palette,
              alpha: sceneAlpha,
              hasCyclesContactAO: true,
            });
          }

          ctx.save();
          ctx.globalAlpha = clamp01(sceneAlpha);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(offCanvas, 0, 0, W, H, fullDestLeft, fullDestTop, W * scaleX, H * scaleY);
          ctx.restore();
        }

        if (isHybridCrispVfx) {
          if (hasSpokenWordTokens) {
            renderFeatheredLivingStageLayer(
              {
                ctx,
                layer: "fg",
                tSecGlobal: tSec,
                localT,
                palette,
                floorY: effFloorY,
                actorFocusPoint: activeActorFocus,
                prosody: prosodyFrame,
                cueSheet: activeCueSheet,
                sceneAlpha,
              },
              options.createOffscreenCanvas,
            );
          }
          // PASS 3 (UNCLIPPED 1080p60 FOREGROUND VOLUMETRIC LIGHT & PARTICLES):
          // Render dua rays, god-rays, spark trails, ground ripples & particles across the full 1080x1920 frame!
          tryDrawLiveCoded3DOverlay(
            ctx,
            active,
            sceneProg,
            localT,
            voiceEnergy,
            palette,
            sceneAlpha,
            options.compiledLiveShots,
            effectiveTitle,
            {
              overlayOn3DBackground: true,
              renderLayer: "atmosphere_fg_1080p",
              storyScene: activeStoryScene,
              projectedFloorOverride,
              characterStyle: "sabr_brother",
              ...wordSyncRuntimeFields,
              runAutoWordSyncIfOpen: false,
            },
          );
        }

        // PASS 4 (DUAL-LAYER 1080p @ 60FPS EXPLAINER CARDS):
        // Render ONLY the razor-sharp 1080x1920 @ 60fps visual explainer callouts, arrows,
        // stacking blocks, comparison cards & meters synced to the actor's coordinates (0 duplicate actors!)
        const drewExpl = tryDrawLiveCoded3DOverlay(
          ctx,
          active,
          sceneProg,
          localT,
          voiceEnergy,
          palette,
          sceneAlpha,
          options.compiledLiveShots,
          effectiveTitle,
          {
            overlayOn3DBackground: true,
            renderLayer: "explainer_1080p",
            storyScene: activeStoryScene,
            projectedFloorOverride,
            characterStyle: "sabr_brother",
            ...wordSyncRuntimeFields,
          },
        );
        if (!drewExpl) drawFallbackWordSync();
      } else {
        const effFloorY = projectedFloorOverride?.midY ?? 1136;
        if (hasSpokenWordTokens) {
          renderFeatheredLivingStageLayer(
            {
              ctx,
              layer: "bg",
              tSecGlobal: tSec,
              localT,
              palette,
              floorY: effFloorY,
              actorFocusPoint: activeActorFocus,
              prosody: prosodyFrame,
              cueSheet: activeCueSheet,
              sceneAlpha,
            },
            options.createOffscreenCanvas,
          );
        }
        const nonEmbeddedUsesHuman =
          !requiresSymbolicOnlyAction(
            active.spokenText || "",
            effectiveTitle,
            `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
          ) && active.liveFramePrompt?.useCharacter !== false;
        if (nonEmbeddedUsesHuman) {
          drawFeathered3DFootGrounding(ctx, {
            cx: activeActorFocus?.x ?? STAGE_CX,
            footY: effFloorY,
            palette,
            alpha: sceneAlpha,
            hasCyclesContactAO: false,
          });
        }
        const drewLive = tryDrawLiveCoded3DOverlay(
          ctx,
          active,
          sceneProg,
          localT,
          voiceEnergy,
          palette,
          sceneAlpha,
          options.compiledLiveShots,
          effectiveTitle,
          {
            overlayOn3DBackground: true,
            renderLayer: "all",
            storyScene: activeStoryScene,
            projectedFloorOverride,
            characterStyle: "sabr_brother",
            ...wordSyncRuntimeFields,
          },
        );
        if (!drewLive) {
          drawBlenderGrounded2DSilhouette(
            ctx,
            active,
            sceneProg,
            localT,
            palette,
            sceneAlpha,
            effectiveTitle,
            voiceEnergy,
            "sabr_brother",
            activeStoryScene,
            projectedFloorOverride ? Math.max(980, Math.min(1250, projectedFloorOverride.midY)) : undefined,
          );
          drawFallbackWordSync();
        }
        if (hasSpokenWordTokens) {
          renderFeatheredLivingStageLayer(
            {
              ctx,
              layer: "fg",
              tSecGlobal: tSec,
              localT,
              palette,
              floorY: effFloorY,
              actorFocusPoint: activeActorFocus,
              prosody: prosodyFrame,
              cueSheet: activeCueSheet,
              sceneAlpha,
            },
            options.createOffscreenCanvas,
          );
        }
      }
      const activeSubCueText =
        options.text3d?.cues
          ?.find((c) => tSec >= c.startSec && tSec <= c.endSec)
          ?.words?.map((w) => w.word)
          .join(" ") || "";
      drawBlender3DHeadlineAndSubLabel(
        ctx,
        options.blenderAssets,
        active,
        localT,
        palette,
        sceneAlpha,
        tSec,
        plan.totalDurationSec,
        activeSubCueText,
      );
      drawRetentionChrome(ctx, tSec, plan.totalDurationSec, palette, {
        ...options,
        citationLabel: undefined,
      });
      drawViralSeriesAndFollowOverlays(
        ctx,
        [effectiveTitle, options.text3d?.citationBadge, options.text3d?.titleLines?.join(" ")].filter(Boolean).join(" • "),
        tSec,
        plan.totalDurationSec,
        palette,
      );
      if (options.text3d) {
        drawBlender3DTitleAndSubtitlesFromAssets(ctx, options.blenderAssets, options.text3d, tSec, palette);
      }
      return;
    }
  }

  // =========================================================================
  // PREMIUM REAL BLENDER 4.2 CYCLES 3D COMPOSITING PATH
  // =========================================================================
  if (options?.blenderAssets && options.blenderAssets.worlds.size > 0) {
    drawBlender3DWorldLayer(
      ctx,
      options.blenderAssets,
      active,
      prevScene,
      localT,
      sceneProg,
      tSec,
      palette,
      voiceEnergy,
    );

    const effectiveTitle = options.titleText || options.text3d?.titleLines?.join(" ");
    const charStyle = plan.artEngine === "cinema_3d" ? "cinema_silhouette" : "tanzil_vector";
    const worldUsesHuman =
      !requiresSymbolicOnlyAction(
        active.spokenText || "",
        effectiveTitle,
        `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
      ) && active.liveFramePrompt?.useCharacter !== false;
    if (useTrue3DCharacterMode) {
      if (
        (options?.characterMode || "shaykh_3d_halal") === "shaykh_3d_halal" &&
        worldUsesHuman &&
        options?.characterMode !== "none"
      ) {
        renderShaykh3DStoryLayer({
          ctx,
          canvasW: W,
          canvasH: H,
          horizonY01: 0.56,
          spokenText: [
            active.spokenText,
            active.actionSummaryBg,
            active.headlineTop,
            active.headlineAccent,
          ]
            .filter(Boolean)
            .join(" "),
          environmentHint: active.blenderStoryScene,
          shotIndex: active.index,
          videoSeed: options?.liveRenderSeed ?? 7,
          symbolicOnly: false,
          localSec: localT,
          alpha: sceneAlpha,
        });
      }
    } else {
      if (worldUsesHuman) {
        drawFeathered3DFootGrounding(ctx, {
          cx: activeActorFocus?.x ?? STAGE_CX,
          footY: 1136,
          palette,
          alpha: sceneAlpha,
          hasCyclesContactAO: false,
        });
      }
      const drewLive = tryDrawLiveCoded3DOverlay(
        ctx,
        active,
        sceneProg,
        localT,
        voiceEnergy,
        palette,
        sceneAlpha,
        options.compiledLiveShots,
        effectiveTitle,
        {
          overlayOn3DBackground: true,
          storyScene: active.blenderStoryScene,
          characterStyle: charStyle,
          ...wordSyncRuntimeFields,
        },
      );
      if (!drewLive) {
        drawBlenderGrounded2DSilhouette(
          ctx,
          active,
          sceneProg,
          localT,
          palette,
          sceneAlpha,
          effectiveTitle,
          voiceEnergy,
          charStyle,
          active.blenderStoryScene,
        );
        drawFallbackWordSync();
      }
    }

    const activeSubCueTextWorld =
      options.text3d?.cues
        ?.find((c) => tSec >= c.startSec && tSec <= c.endSec)
        ?.words?.map((w) => w.word)
        .join(" ") || "";
    drawBlender3DHeadlineAndSubLabel(
      ctx,
      options.blenderAssets,
      active,
      localT,
      palette,
      sceneAlpha,
      tSec,
      plan.totalDurationSec,
      activeSubCueTextWorld,
    );

    drawRetentionChrome(ctx, tSec, plan.totalDurationSec, palette, {
      ...options,
      citationLabel: undefined, // Clean top title with zero pill clutter!
    });
    drawViralSeriesAndFollowOverlays(
      ctx,
      [effectiveTitle, options.text3d?.citationBadge, options.text3d?.titleLines?.join(" ")].filter(Boolean).join(" • "),
      tSec,
      plan.totalDurationSec,
      palette,
    );

    if (options.text3d) {
      drawBlender3DTitleAndSubtitlesFromAssets(ctx, options.blenderAssets, options.text3d, tSec, palette);
    }
    return;
  }

  // =========================================================================
  // PRIMARY LIVE PROCEDURAL 1080p60 ARCHITECTURAL WORLD + 2D CHARACTER ENGINE
  // Synthesizes 100% unique per-shot sky, horizon, archway, lanterns & smooth perspective floor LIVE!
  // =========================================================================
  if (plan.artEngine !== "cinema_3d") {
    const effectiveTitle = options?.titleText || options?.text3d?.titleLines?.join(" ");
    const resolvedAction = resolveRealActionForScene({
      aiAction: active.realAction,
      spokenText: active.spokenText,
      actionSummaryBg: active.actionSummaryBg,
      headlineTop: active.headlineTop,
      headlineAccent: active.headlineAccent,
      actorId: active.customBlueprint?.actor,
      template: active.template,
      titleText: effectiveTitle,
      sceneIndex: active.index,
    });
    const activeWorldId: TanzilWorldId =
      active.tanzilWorld ||
      pickTanzilWorldForScene({
        realAction: resolvedAction,
        spokenText: active.spokenText,
        headlineTop: active.headlineTop,
        headlineAccent: active.headlineAccent,
        sceneIndex: active.index,
      });

    const liveSpecsMap = getOrResolvePlanLiveSpecs(plan, options?.liveRenderSeed);
    const activeLiveSpec = liveSpecsMap.get(active.index);
    const prevLiveSpec = prevScene ? liveSpecsMap.get(prevScene.index) : undefined;

    const paintLiveWorldForScene = (
      targetCtx: any,
      targetScene: MotionScenePlan,
      targetSpec: Live3DSceneDirective | undefined,
      targetProg: number,
      targetLocalT: number,
    ) => {
      renderProceduralLiveWorldFromDirective(targetCtx, {
        spec: targetSpec,
        palette,
        p: targetProg,
        localT: targetLocalT,
        tSecGlobal: tSec,
        voiceEnergy,
        groundY: 1136,
        sceneIndex: targetScene.index,
      });
      tryDrawLiveCoded3DOverlay(
        targetCtx,
        targetScene,
        targetProg,
        targetLocalT,
        voiceEnergy,
        palette,
        1.0,
        options?.compiledLiveShots,
        effectiveTitle,
        {
          overlayOn3DBackground: true,
          apply3DLighting: true,
          renderLayer: "live_world_bg_1080p",
          live3DSpec: targetSpec as Record<string, any> | undefined,
          storyScene: targetScene.blenderStoryScene,
          characterStyle: "tanzil_vector",
          ...wordSyncRuntimeFields,
          sceneStartSec: targetScene.startSec,
          sceneEndSec: targetScene.endSec,
          runAutoWordSyncIfOpen: false,
        },
      );
    };

    // Silky-smooth 60fps cross-dissolve transition between consecutive live-synthesized worlds
    const transitionSec = 0.38;
    const crossFade =
      prevScene && localT < transitionSec ? easeInOutCubic(localT / transitionSec) : 1;
    if (crossFade < 1 && prevScene) {
      paintLiveWorldForScene(ctx, prevScene, prevLiveSpec, 1, prevScene.durationSec);
      const xfadeCanvas = getSharedLiveWorldXfadeCanvas(options?.createOffscreenCanvas);
      if (xfadeCanvas) {
        const xCtx = xfadeCanvas.getContext("2d");
        xCtx.clearRect(0, 0, W, H);
        paintLiveWorldForScene(xCtx, active, activeLiveSpec, sceneProg, localT);
        ctx.save();
        ctx.globalAlpha = clamp01(crossFade);
        ctx.drawImage(xfadeCanvas, 0, 0);
        ctx.restore();
      } else {
        paintLiveWorldForScene(ctx, active, activeLiveSpec, sceneProg, localT);
      }
    } else {
      paintLiveWorldForScene(ctx, active, activeLiveSpec, sceneProg, localT);
    }

    if (hasSpokenWordTokens) {
      renderFeatheredLivingStageLayer(
        {
          ctx,
          layer: "bg",
          tSecGlobal: tSec,
          localT,
          palette,
          floorY: 1136,
          actorFocusPoint: activeActorFocus,
          prosody: prosodyFrame,
          cueSheet: activeCueSheet,
          sceneAlpha,
        },
        options?.createOffscreenCanvas,
      );
    }

    const liveWorldUsesHuman =
      !requiresSymbolicOnlyAction(
        active.spokenText || "",
        effectiveTitle,
        `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
      ) && active.liveFramePrompt?.useCharacter !== false;
    if (liveWorldUsesHuman) {
      drawFeathered3DFootGrounding(ctx, {
        cx: activeActorFocus?.x ?? STAGE_CX,
        footY: 1136,
        palette,
        alpha: sceneAlpha,
        hasCyclesContactAO: false,
      });
    }

    // AI Agent #2 bespoke live-coded animation (primary!) or articulated 2-bone @tanzil_quran action fallback
    const drewLiveTanzil = tryDrawLiveCoded3DOverlay(
      ctx,
      active,
      sceneProg,
      localT,
      voiceEnergy,
      palette,
      sceneAlpha,
      options?.compiledLiveShots,
      effectiveTitle,
      {
        overlayOn3DBackground: true,
        apply3DLighting: true,
        renderLayer: "all",
        live3DSpec: activeLiveSpec as Record<string, any> | undefined,
        storyScene: active.blenderStoryScene,
        characterStyle: "tanzil_vector",
        ...wordSyncRuntimeFields,
      },
    );
    if (!drewLiveTanzil) {
      renderRealActionScene(ctx, {
        action: resolvedAction,
        p: sceneProg,
        localT,
        voiceEnergy,
        palette,
        sceneAlpha,
        groundY: 1136,
        stageCx: STAGE_CX,
        overlayMode: "tanzil_vector",
        characterStyle: "tanzil_vector",
        tanzilWorld: activeWorldId,
        forBlender3DCard: false,
        leftLabel: active.leftLabel,
        rightLabel: active.rightLabel,
      });
      drawFallbackWordSync();
    }
    if (hasSpokenWordTokens) {
      renderFeatheredLivingStageLayer(
        {
          ctx,
          layer: "fg",
          tSecGlobal: tSec,
          localT,
          palette,
          floorY: 1136,
          actorFocusPoint: activeActorFocus,
          prosody: prosodyFrame,
          cueSheet: activeCueSheet,
          sceneAlpha,
        },
        options?.createOffscreenCanvas,
      );
    }

    // Crisp 2-color @tanzil_quran bold uppercase headline inside TikTok 9:16 safe corridor
    // Mutually exclusive with 0..2.75s Opening Series Badge -> ZERO badge-over-text collision!
    const hasSeparateTopTitle = Boolean(options?.text3d?.titleLines?.length);
    const tanzilBadgeClear = clamp01((tSec - 2.82) / 0.30);
    if (tanzilBadgeClear > 0.01) {
      drawTanzilBold2ColorHeadline(ctx, {
        headlineTop: active.headlineTop,
        headlineAccent: active.headlineAccent,
        subLabel: active.subLabel,
        cx: STAGE_CX,
        topY: hasSeparateTopTitle ? 476 : 318,
        subY: 1190,
        worldId: activeWorldId,
        localT,
        sceneAlpha: sceneAlpha * tanzilBadgeClear,
        displayFont,
        bodyFont,
        preferSingleLine: !hasSeparateTopTitle,
      });
    }

    drawRetentionChrome(ctx, tSec, plan.totalDurationSec, palette, {
      ...options,
      citationLabel: options?.text3d?.citationBadge ? undefined : options?.citationLabel,
    });
    drawViralSeriesAndFollowOverlays(
      ctx,
      [effectiveTitle, options?.text3d?.citationBadge, options?.text3d?.titleLines?.join(" ")].filter(Boolean).join(" • "),
      tSec,
      plan.totalDurationSec,
      palette,
    );

    if (options?.text3d) {
      drawBlender3DTitleAndSubtitles(ctx, options.text3d, tSec, palette);
    }
    return;
  }

  // =========================================================================
  // PROCEDURAL 2.5D/3D CANVAS LIVE WORLD FALLBACK PATH (when Blender binary is unavailable)
  // =========================================================================
  const fallbackEffectiveTitle = options?.titleText || options?.text3d?.titleLines?.join(" ");
  const fallbackLiveSpecs = getOrResolvePlanLiveSpecs(plan, options?.liveRenderSeed);
  const activeFallbackLiveSpec = fallbackLiveSpecs.get(active.index);
  const prevFallbackLiveSpec = prevScene ? fallbackLiveSpecs.get(prevScene.index) : undefined;
  const bp = active.customBlueprint;
  const atmosphereId: MotionAtmosphereId = bp?.atmosphere || plan.atmosphereId || "golden_sunbeams";
  const moveStyle = bp?.motionStyle || "zoom_in_dramatic";
  const activeCam =
    moveStyle === "pan_sweep_right"
      ? { zoom: 1.04 + 0.04 * sceneProg, panX: (sceneProg - 0.5) * 64, panY: 0 }
      : moveStyle === "pan_sweep_left"
        ? { zoom: 1.04 + 0.04 * sceneProg, panX: (0.5 - sceneProg) * 64, panY: 0 }
        : moveStyle === "rise_upward"
          ? { zoom: 1.03 + 0.06 * sceneProg, panX: 0, panY: (0.5 - sceneProg) * 52 }
          : moveStyle === "pulse_reveal"
            ? { zoom: 1.02 + 0.05 * Math.sin(sceneProg * Math.PI), panX: 0, panY: 0 }
            : { zoom: 1.0 + 0.09 * sceneProg, panX: (active.index % 2 === 0 ? 1 : -1) * (sceneProg - 0.5) * 32, panY: (0.5 - sceneProg) * 20 };

  const fallbackTransitionSec = 0.38;
  const fallbackCrossFade =
    prevScene && localT < fallbackTransitionSec
      ? easeInOutCubic(localT / fallbackTransitionSec)
      : 1;
  if (fallbackCrossFade < 1 && prevScene) {
    renderProceduralLiveWorldFromDirective(ctx, {
      spec: prevFallbackLiveSpec,
      palette,
      p: 1,
      localT: prevScene.durationSec,
      tSecGlobal: tSec,
      voiceEnergy,
      groundY: 1136,
      sceneIndex: prevScene.index,
    });
    const xfadeCanvas = getSharedLiveWorldXfadeCanvas(options?.createOffscreenCanvas);
    if (xfadeCanvas) {
      const xCtx = xfadeCanvas.getContext("2d");
      xCtx.clearRect(0, 0, W, H);
      renderProceduralLiveWorldFromDirective(xCtx, {
        spec: activeFallbackLiveSpec,
        palette,
        p: sceneProg,
        localT,
        tSecGlobal: tSec,
        voiceEnergy,
        groundY: 1136,
        sceneIndex: active.index,
      });
      ctx.save();
      ctx.globalAlpha = clamp01(fallbackCrossFade);
      ctx.drawImage(xfadeCanvas, 0, 0);
      ctx.restore();
    } else {
      renderProceduralLiveWorldFromDirective(ctx, {
        spec: activeFallbackLiveSpec,
        palette,
        p: sceneProg,
        localT,
        tSecGlobal: tSec,
        voiceEnergy,
        groundY: 1136,
        sceneIndex: active.index,
      });
    }
  } else {
    renderProceduralLiveWorldFromDirective(ctx, {
      spec: activeFallbackLiveSpec,
      palette,
      p: sceneProg,
      localT,
      tSecGlobal: tSec,
      voiceEnergy,
      groundY: 1136,
      sceneIndex: active.index,
    });
  }
  if (options?.characterMode !== "shaykh_3d_halal" && options?.characterMode !== "none") {
    tryDrawLiveCoded3DOverlay(
      ctx,
      active,
      sceneProg,
      localT,
      voiceEnergy,
      palette,
      sceneAlpha,
      options?.compiledLiveShots,
      fallbackEffectiveTitle,
      {
        overlayOn3DBackground: true,
        apply3DLighting: true,
        renderLayer: "live_world_bg_1080p",
        live3DSpec: activeFallbackLiveSpec as Record<string, any> | undefined,
        storyScene: active.blenderStoryScene,
        characterStyle: "cinema_silhouette",
        ...wordSyncRuntimeFields,
        runAutoWordSyncIfOpen: false,
      },
    );
  }
  // Plane 2: Live 30fps 2D Atmospheric Animation Layer (sunbeams / drifting mist / mercy rain / starry shimmer / desert breeze)
  draw25DAtmosphereLayer(ctx, tSec, atmosphereId, palette, voiceEnergy);

  const entrancePop = 0.86 + 0.14 * easeOutBack(localT / 0.42);
  const floatY = Math.sin(tSec * 2.1) * 6;

  // Impact golden shockwave pulse ring on every scene transition (first 0.7s, smooth bloom attack)
  if (localT < 0.72) {
    const p = easeOutCubic(localT / 0.72);
    ctx.save();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4.5 * (1 - p);
    ctx.globalAlpha = smooth01(localT / 0.08) * (1 - p) * 0.72;
    ctx.shadowColor = palette.accentGlow;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(STAGE_CX, STAGE_CY, 55 + p * 340, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Plane 3: Hero Layer (Shaykh 3D rig when characterMode is shaykh_3d_halal, else Live 2D Canvas Code)
  const effectiveTitle = options?.titleText || options?.text3d?.titleLines?.join(" ");
  const mustBeSymbolic =
    requiresSymbolicOnlyAction(
      active.spokenText || "",
      effectiveTitle,
      `${active.headlineTop || ""} ${active.headlineAccent || ""}`,
    ) || active.liveFramePrompt?.useCharacter === false;
  if (options?.characterMode === "shaykh_3d_halal" || options?.characterMode === "none") {
    if (options.characterMode === "shaykh_3d_halal" && !mustBeSymbolic) {
      renderShaykh3DStoryLayer({
        ctx,
        canvasW: W,
        canvasH: H,
        horizonY01: 0.58,
        spokenText: [
          active.spokenText,
          active.actionSummaryBg,
          active.headlineTop,
          active.headlineAccent,
        ]
          .filter(Boolean)
          .join(" "),
        environmentHint: active.blenderStoryScene,
        shotIndex: active.index,
        videoSeed: options?.liveRenderSeed ?? 7,
        symbolicOnly: false,
        localSec: localT,
        alpha: sceneAlpha,
      });
    }
  } else {
    ctx.save();
    ctx.globalAlpha = sceneAlpha;
    ctx.translate(STAGE_CX + activeCam.panX * 0.45, STAGE_CY + floatY + activeCam.panY * 0.45);
    ctx.scale(entrancePop * activeCam.zoom, entrancePop * activeCam.zoom);
    ctx.translate(-STAGE_CX, -STAGE_CY);
    const liveCodeDrawsPerson = Boolean(active.liveCode && /drawPerson\s*\(/i.test(active.liveCode));
    const liveShotFn = mustBeSymbolic && liveCodeDrawsPerson ? undefined : options?.compiledLiveShots?.get(active.index);
    if (liveShotFn) {
      try {
        liveShotFn(ctx, sceneProg, localT, voiceEnergy, palette, {
          overlayOn3DBackground: true,
          apply3DLighting: true,
          renderLayer: "all",
          live3DSpec: activeFallbackLiveSpec as Record<string, any> | undefined,
          storyScene: active.blenderStoryScene,
          characterStyle: "cinema_silhouette",
          ...wordSyncRuntimeFields,
        });
      } catch {
        drawEmergencyProcedural2DShot(ctx, sceneProg, localT, voiceEnergy, palette, active.index, active, effectiveTitle);
      }
    } else {
      drawEmergencyProcedural2DShot(ctx, sceneProg, localT, voiceEnergy, palette, active.index, active, effectiveTitle);
    }
    ctx.restore();
  }

  // Plane 4: Foreground 2.5D Depth Parallax Bokeh (1.8x speed for genuine 2.5D depth)
  drawForeground25DParallax(ctx, tSec, activeCam.panX, activeCam.panY, palette, voiceEnergy);

  drawSceneTypography(ctx, active, localT, palette, sceneAlpha, tSec);
  drawRetentionChrome(ctx, tSec, plan.totalDurationSec, palette, {
    ...options,
    citationLabel: options?.text3d?.citationBadge ? undefined : options?.citationLabel,
  });
  drawViralSeriesAndFollowOverlays(
    ctx,
    [effectiveTitle, options?.text3d?.citationBadge, options?.text3d?.titleLines?.join(" ")].filter(Boolean).join(" • "),
    tSec,
    plan.totalDurationSec,
    palette,
  );
  if (options?.text3d) {
    drawBlender3DTitleAndSubtitles(ctx, options.text3d, tSec, palette);
  }
}

async function compileAllLiveShots(
  plan: MotionStoryboardPlan,
  opts?: {
    overlayOn3DBackground?: boolean;
    titleText?: string;
    animatedStorySceneIds?: Map<number, Blender3DStorySceneId>;
    skipSceneIndices?: Set<number>;
  },
): Promise<Map<number, CompiledLiveShotFn>> {
  const compiled = new Map<number, CompiledLiveShotFn>();
  let verifiedCount = 0;
  const overlayOn3DBackground = Boolean(opts?.overlayOn3DBackground);
  for (const sc of plan.scenes) {
    if (!sc.liveCode) continue;
    if (opts?.skipSceneIndices?.has(sc.index)) continue;
    const symbolicOnly = requiresSymbolicOnlyAction(
      sc.spokenText || "",
      opts?.titleText,
      `${sc.headlineTop || ""} ${sc.headlineAccent || ""}`,
    );
    const fn = await compileLiveShotCode(sc.liveCode, {
      symbolicOnly,
      overlayOn3DBackground,
    });
    if (!fn) continue;
    const runtimeCtx: LiveShotRuntimeContext = {
      overlayOn3DBackground,
      storyScene: opts?.animatedStorySceneIds?.get(sc.index) || sc.blenderStoryScene,
      characterStyle: "tanzil_vector",
    };
    const ok = await verifyCompiledLiveShot(fn, plan.palette, runtimeCtx);
    if (ok) {
      compiled.set(sc.index, fn);
      verifiedCount++;
    } else {
      console.warn(`[motion-renderer] Live AI code for scene #${sc.index + 1} failed self-test; using 3D-integrated fallback action.`);
    }
  }
  if (plan.scenes.some((s) => Boolean(s.liveCode))) {
    console.log(
      `[motion-renderer] Live AI Code-to-Animation (3dOverlay=${overlayOn3DBackground}): ${verifiedCount}/${plan.scenes.length} bespoke sentence shots compiled & verified on the spot.`,
    );
  }
  return compiled;
}

export const MOTION_RENDER_FPS = FPS;

/**
 * Decodes per-beat Sabr 2D background plate buffers ONCE into Skia Image objects before the 60fps loop.
 * Any unreadable/corrupt buffer is safely skipped so that beat falls back seamlessly to procedural 2D rendering.
 */
async function decodeSabr2DPlatesMap(
  sabr2DPlates: Map<number, Buffer> | undefined,
  loadImage: (input: any) => Promise<any>,
): Promise<Map<number, any> | undefined> {
  if (!sabr2DPlates || sabr2DPlates.size === 0) return undefined;
  const decoded = new Map<number, any>();
  for (const [beatIdx, buf] of sabr2DPlates.entries()) {
    if (!buf || buf.length === 0) continue;
    try {
      const img = await loadImage(buf);
      decoded.set(beatIdx, img);
    } catch {
      // Fallback smoothly to procedural 2D world rendering for this beat
    }
  }
  return decoded.size > 0 ? decoded : undefined;
}

/**
 * Streams 60fps 1080x1920 RGBA frames directly from a single reused Skia canvas into FFmpeg stdin.
 * Zero temp PNG files on disk and flat ~140MB peak RAM (ideal for 1 vCPU / 1.9 GB RAM VPS).
 */
export async function renderMotionGraphicsVideoToMp4(params: {
  plan: MotionStoryboardPlan;
  outputPath: string;
  ffmpegPath: string;
  /** Optional TTS audio file path for real 60fps acoustic PCM prosody extraction (<80ms) */
  audioPath?: string;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  liveAccentStyle?: LiveVisualAccentStyle;
  /** Cryptographic per-video live seed for 100% fresh per-shot live world synthesis */
  liveRenderSeed?: number;
  brandHandle?: string;
  citationLabel?: string;
  text3d?: Structured3DTextTrack;
  blenderBundle?: Blender3DAssetBundle | null;
  characterMode?: "shaykh_3d_halal" | "faceless_silhouettes" | "none";
  titleText?: string;
  sceneImageBuffers?: Map<number, Buffer>;
  /** Pre-built pure-2D @sabr.stories4 story plan override */
  sabr2DPlan?: Sabr2DStoryPlan;
  /** Optional per-beat Sabr 2D background plates (PNG/WebP Buffers keyed by beatIndex) */
  sabr2DPlates?: Map<number, Buffer>;
  /** Pre-compiled live speech-driven 60fps Canvas 2D functions keyed by beatIndex */
  sabr2DLiveScenes?: Map<number, CompiledSabrLiveBeatFn>;
  /** Kids-Cinema per-shot plates (AI-painted or procedural). Only used with artEngine live_tiktok_cinema. */
  kidsCinema?: KidsCinemaRenderAssets | null;
  /**
   * "master_final": Single-generation broadcast 1080p60 High@L4.2 BT.709 master (`preset medium`, CRF 14,
   * error-diffusion dithering, zero double-encode loss) ready for `-c:v copy` audio muxing!
   */
  encodeMode?: "master_final" | "intermediate";
  /** Exact target duration (typically probed audioDur) so single-pass video matches audio frame-accurately */
  exactDurationSec?: number;
  /** Peak VBV maxrate in kbps (dynamically capped for <=280MB iOS TikTok compliance) */
  maxrateKbps?: number;
  shouldAbort?: () => boolean;
  onSpawnProcess?: (proc: any) => void;
  onProgress?: (percent0to100: number) => void;
}): Promise<string> {
  const { createCanvas, loadImage } = await loadCanvasModule();
  const { spawn } = await import("child_process");

  const isSabr2D = params.plan.artEngine === "sabr_stories_2d";
  const skipLegacy3D = isSabr2D || params.plan.artEngine === "live_tiktok_cinema";
  const blenderAssets = skipLegacy3D
    ? undefined
    : await decodeBlender3DAssets(params.blenderBundle, loadImage);
  const usesTanzilEngine =
    !blenderAssets &&
    !skipLegacy3D &&
    params.plan.artEngine !== "cinema_3d";
  const compiledLiveShots = skipLegacy3D
    ? new Map<number, CompiledLiveShotFn>()
    : await compileAllLiveShots(params.plan, {
        overlayOn3DBackground: true,
        titleText: params.titleText || params.text3d?.titleLines?.join(" "),
        animatedStorySceneIds: blenderAssets?.animatedStorySceneIds,
      });

  const decodedSceneImages = new Map<number, any>();
  if (params.sceneImageBuffers && params.sceneImageBuffers.size > 0) {
    for (const [sceneIdx, buf] of params.sceneImageBuffers.entries()) {
      try {
        const img = await loadImage(buf);
        decodedSceneImages.set(sceneIdx, img);
      } catch {
        // Fallback smoothly to procedural living background for this scene
      }
    }
  }

  const decodedSabr2DPlates = await decodeSabr2DPlatesMap(params.sabr2DPlates, loadImage);

  // Merge pre-compiled Sabr 2D live scenes with any persisted beat.liveCode strings on the plan
  const compiledSabr2DLiveScenes = new Map<number, CompiledSabrLiveBeatFn>(
    params.sabr2DLiveScenes ? Array.from(params.sabr2DLiveScenes.entries()) : [],
  );
  const effectiveSabrPlan = params.sabr2DPlan || params.plan.sabr2DPlan;
  if (isSabr2D && effectiveSabrPlan?.beats?.length) {
    for (const beat of effectiveSabrPlan.beats) {
      if (compiledSabr2DLiveScenes.has(beat.beatIndex) || !beat.liveCode) continue;
      const lockedSymbolic = doesSabrBeatRequireSymbolicOnly({
        spokenText: beat.spokenText,
        characterMode: params.characterMode === "none" ? "none" : "faceless_silhouettes",
      });
      const compiled = await compileSabrLiveCode(beat.liveCode, {
        allowActor: !lockedSymbolic,
        beatSeed: (params.liveRenderSeed ?? 1) + beat.beatIndex * 997,
      });
      if (compiled.fn) {
        compiledSabr2DLiveScenes.set(beat.beatIndex, compiled.fn);
      }
    }
  }

  const targetDurSec = Math.max(1, params.exactDurationSec ?? params.plan.totalDurationSec);
  const decodedKidsCinema =
    params.kidsCinema && params.plan.artEngine === "live_tiktok_cinema"
      ? await decodeKidsCinemaAssets(params.kidsCinema, loadImage).catch((e) => {
          console.warn("[motion-renderer] Kids-Cinema decode failed, using legacy worlds:", e);
          return null;
        })
      : null;
  const totalFrames = Math.max(FPS, Math.ceil(targetDurSec * FPS));
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  const actorOffscreenCanvas =
    blenderAssets && blenderAssets.hybridCrispActorScenes.size > 0 ? createCanvas(W, H) : undefined;

  const isMasterFinal = params.encodeMode === "master_final";
  const peakMaxrateKbps = Math.max(4500, Math.min(16000, Math.round(params.maxrateKbps || 16000)));
  const peakBufsizeKbps = peakMaxrateKbps * 2;

  const startMs = Date.now();
  const engineLabel = isSabr2D
    ? "SABR_STORIES_2D"
    : blenderAssets
      ? "BLENDER_4_CYCLES_3D"
      : usesTanzilEngine
        ? "TANZIL_FLAT_VECTOR_2D"
        : "CANVAS_25D";
  console.log(
    `[motion-renderer] Streaming ${totalFrames} frames (${targetDurSec.toFixed(2)}s @ ${FPS}fps, mode=${isMasterFinal ? "SINGLE_PASS_MASTER_1080P60" : "INTERMEDIATE"}, engine=${engineLabel}, sabr2DLiveScenes=${compiledSabr2DLiveScenes.size}, sabr2DPlates=${decodedSabr2DPlates?.size || 0}, hybridCrispVfx=${blenderAssets?.hybridCrispActorScenes.size || 0}, palette=${params.plan.paletteId}, ${params.plan.scenes.length} scenes) -> FFmpeg...`,
  );

  const { getH264VideoEncoderArgs } = await import("./ffmpeg-bin");

  const ffArgs = isMasterFinal
    ? [
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgba",
        "-s",
        `${W}x${H}`,
        "-r",
        String(FPS),
        "-i",
        "pipe:0",
        // Single-generation uncompressed RGBA -> BT.709 TV-range YUV420p with broadcast-grade chroma interpolation & error-diffusion dithering (prevents gold typography chroma bleed and dark-sky banding)
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p",
        "-sws_dither",
        "ed",
        ...getH264VideoEncoderArgs({
          ffmpegBin: params.ffmpegPath,
          mode: "master",
          x264Preset: "veryfast",
          crf: 15,
          maxrateKbps: peakMaxrateKbps,
          bufsizeKbps: peakBufsizeKbps,
          refs: 2,
          bframes: 2,
          fps: FPS,
          gop: FPS * 2,
          includeMovflagsFaststart: true,
        }),
        "-an",
        params.outputPath,
      ]
    : [
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgba",
        "-s",
        `${W}x${H}`,
        "-r",
        String(FPS),
        "-i",
        "pipe:0",
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p",
        "-sws_dither",
        "ed",
        ...getH264VideoEncoderArgs({
          ffmpegBin: params.ffmpegPath,
          mode: "intermediate",
          x264Preset: "veryfast",
          crf: 10,
        }),
        "-an",
        params.outputPath,
      ];

  const ff = spawn(params.ffmpegPath, ffArgs, { stdio: ["pipe", "ignore", "pipe"] });

  params.onSpawnProcess?.(ff);

  let stderrTail = "";
  ff.stderr.on("data", (chunk: Buffer) => {
    stderrTail = (stderrTail + chunk.toString()).slice(-1500);
  });

  const ffClosed = new Promise<void>((resolve, reject) => {
    ff.on("error", reject);
    ff.on("close", (code: number | null) => {
      if (params.shouldAbort?.()) {
        reject(new Error("RENDER_ABORTED_BY_USER"));
      } else if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg motion stream exited with code ${code}: ${stderrTail}`));
      }
    });
  });

  let pipeBroken = false;
  ff.stdin.on("error", () => {
    pipeBroken = true;
  });

  const hasWordStrings = Boolean(params.wordTimings?.some((w) => typeof w?.word === "string" && w.word.length > 0));
  let sceneWordControllers: Map<number, WordSyncSceneController> | undefined;
  if (hasWordStrings && !isSabr2D) {
    const enrichedAll = buildEnrichedWordSyncTimeline(params.wordTimings, undefined, targetDurSec);
    sceneWordControllers = new Map();
    for (const sc of params.plan.scenes) {
      sceneWordControllers.set(
        sc.index,
        createSceneWordSyncController(enrichedAll, sc.startSec, sc.endSec, sc.spokenText),
      );
    }
  }

  const effectiveTitleForActing = params.titleText || params.text3d?.titleLines?.join(" ");
  const prosodyTimeline = params.audioPath
    ? await extractTtsProsodyFromAudioFile({
        audioPath: params.audioPath,
        wordTimings: params.wordTimings,
        totalDurationSec: targetDurSec,
        ffmpegPath: params.ffmpegPath,
        fps: FPS,
      })
    : buildSyntheticProsodyTimelineFromWords(params.wordTimings, targetDurSec, FPS);
  const sceneActingCueSheets = isSabr2D
    ? undefined
    : buildVideoActingCueSheets({
        scenes: params.plan.scenes.map((sc) => ({
          index: sc.index,
          startSec: sc.startSec,
          endSec: sc.endSec,
          durationSec: sc.durationSec,
          spokenText: sc.spokenText,
          worldKey: sc.blenderStoryScene || sc.tanzilWorld || sc.customBlueprint?.world,
          symbolicOnly:
            requiresSymbolicOnlyAction(
              sc.spokenText || "",
              effectiveTitleForActing,
              `${sc.headlineTop || ""} ${sc.headlineAccent || ""}`,
            ) || sc.liveFramePrompt?.useCharacter === false,
          preferredStartX: sc.liveFramePrompt?.startX,
          preferredEndX: sc.liveFramePrompt?.endX,
          preferredStartDepth: sc.liveFramePrompt?.startDepth,
          preferredEndDepth: sc.liveFramePrompt?.endDepth,
        })),
        wordTimings: params.wordTimings,
        totalDurationSec: targetDurSec,
      });

  const frameOpts: MotionRenderOptions = {
    wordTimings: params.wordTimings,
    sceneWordControllers,
    prosodyTimeline,
    sceneActingCueSheets,
    liveAccentStyle: params.liveAccentStyle,
    liveRenderSeed: params.liveRenderSeed,
    brandHandle: params.brandHandle,
    citationLabel: params.citationLabel,
    text3d: params.text3d,
    blenderAssets,
    characterMode: params.characterMode,
    titleText: params.titleText,
    sceneImages: decodedSceneImages.size > 0 ? decodedSceneImages : undefined,
    sabr2DPlan: params.sabr2DPlan,
    sabr2DPlates: params.sabr2DPlates,
    decodedSabr2DPlates,
    sabr2DLiveScenes: compiledSabr2DLiveScenes.size > 0 ? compiledSabr2DLiveScenes : undefined,
    kidsCinema: decodedKidsCinema,
    compiledLiveShots,
    actorOffscreenCanvas,
    frameCanvas: canvas,
    createOffscreenCanvas: (w: number, h: number) => createCanvas(w, h),
  };
  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
    if (params.shouldAbort?.()) {
      try {
        ff.stdin.destroy();
        ff.kill("SIGKILL");
      } catch {}
      throw new Error("RENDER_ABORTED_BY_USER");
    }
    if (pipeBroken) break;
    if (frameIdx % 90 === 0) {
      params.onProgress?.(Math.min(99, Math.round((frameIdx / totalFrames) * 100)));
    }
    const tSec = frameIdx / FPS;
    if (blenderAssets && blenderAssets.animatedStoryFramePaths.size > 0) {
      await preloadAnimatedStoryFramesForTimestamp(blenderAssets, params.plan, tSec, loadImage);
    }
    renderMotionFrame(ctx, params.plan, tSec, frameOpts);
    const raw = canvas.data();
    const rgbaBuf = Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength);
    if (!ff.stdin.write(rgbaBuf)) {
      await new Promise<void>((resolve) => ff.stdin.once("drain", resolve));
    }
  }
  params.onProgress?.(100);

  ff.stdin.end();
  await ffClosed;

  const elapsedSec = ((Date.now() - startMs) / 1000).toFixed(1);
  console.log(
    `[motion-renderer] Finished streaming ${totalFrames} frames in ${elapsedSec}s -> ${params.outputPath}`,
  );
  return params.outputPath;
}

/**
 * Helper for automated visual verification: renders a single PNG snapshot at timestamp `tSec`.
 */
export async function renderMotionFrameToPngBuffer(
  plan: MotionStoryboardPlan,
  tSec: number,
  options?: {
    text3d?: Structured3DTextTrack;
    brandHandle?: string;
    citationLabel?: string;
    blenderBundle?: Blender3DAssetBundle | null;
    characterMode?: "shaykh_3d_halal" | "faceless_silhouettes" | "none";
    titleText?: string;
    wordTimings?: Array<{ word?: string; start: number; end: number }>;
    liveAccentStyle?: LiveVisualAccentStyle;
    liveRenderSeed?: number;
    sabr2DPlan?: Sabr2DStoryPlan;
    sabr2DPlates?: Map<number, Buffer>;
    sabr2DLiveScenes?: Map<number, CompiledSabrLiveBeatFn>;
    kidsCinema?: KidsCinemaRenderAssets | null;
  },
): Promise<Buffer> {
  const { createCanvas, loadImage } = await loadCanvasModule();
  const skipLegacy3D = plan.artEngine === "sabr_stories_2d" || plan.artEngine === "live_tiktok_cinema";
  const decodedKidsCinema =
    options?.kidsCinema && plan.artEngine === "live_tiktok_cinema"
      ? await decodeKidsCinemaAssets(options.kidsCinema, loadImage)
      : null;
  const decodedSabr2DPlates = await decodeSabr2DPlatesMap(options?.sabr2DPlates, loadImage);
  const blenderAssets = skipLegacy3D
    ? undefined
    : await decodeBlender3DAssets(options?.blenderBundle, loadImage);
  const compiledLiveShots = skipLegacy3D
    ? new Map<number, CompiledLiveShotFn>()
    : await compileAllLiveShots(plan, {
        overlayOn3DBackground: true,
        titleText: options?.titleText || options?.text3d?.titleLines?.join(" "),
        animatedStorySceneIds: blenderAssets?.animatedStorySceneIds,
      });
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  const actorOffscreenCanvas =
    blenderAssets && blenderAssets.hybridCrispActorScenes.size > 0 ? createCanvas(W, H) : undefined;
  if (blenderAssets && blenderAssets.animatedStoryFramePaths.size > 0) {
    await preloadAnimatedStoryFramesForTimestamp(blenderAssets, plan, tSec, loadImage);
  }
  renderMotionFrame(ctx, plan, tSec, {
    compiledLiveShots,
    blenderAssets,
    characterMode: options?.characterMode,
    titleText: options?.titleText,
    text3d: options?.text3d,
    brandHandle: options?.brandHandle,
    citationLabel: options?.citationLabel,
    actorOffscreenCanvas,
    frameCanvas: canvas,
    createOffscreenCanvas: (w: number, h: number) => createCanvas(w, h),
    wordTimings: options?.wordTimings,
    liveAccentStyle: options?.liveAccentStyle,
    liveRenderSeed: options?.liveRenderSeed,
    sabr2DPlan: options?.sabr2DPlan,
    sabr2DPlates: options?.sabr2DPlates,
    decodedSabr2DPlates,
    sabr2DLiveScenes: options?.sabr2DLiveScenes,
    kidsCinema: decodedKidsCinema,
  });
  return canvas.toBuffer("image/png");
}

export { drawComposed25DBlueprint, drawTemplate, draw25DAtmosphereLayer };
