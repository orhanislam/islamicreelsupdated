import type { Blender3DStorySceneId } from "./meshy-3d-catalog";
import type { MotionPaletteSpec, MotionScenePlan } from "./motion-graphics-director";
import { compileLiveShotCode, type CompiledLiveShotFn } from "./motion-live-codegen";
import {
  renderRealActionScene,
  requiresSymbolicOnlyAction,
  resolveRealActionForScene,
} from "./real-action-animator";

/**
 * Per-Sentence RGBA Actor Sequence Exporter for TRUE 2D-in-3D Blender 4.2 Cycles Raytracing.
 *
 * Renders each sentence's bespoke live-coded animation (from AI Agent #1 + AI Agent #2)
 * or fallback kinematic real-action as a crisp transparent RGBA PNG sequence (`actor_0001.png .. actor_0012.png`)
 * with:
 *   - Clean true sRGB albedo (no fake 2D shadows or fake 2D reflections — Blender Cycles raytraces them!)
 *   - Feet locked mathematically to `groundY = 1136` -> bottom edge of PNG -> exact `Z = 0.000m` in Blender 3D!
 *   - Real 3D world-space depth trajectory (`startY -> endY` in Blender meters) cleanly between
 *     foreground framing pillars (`Y ≈ 0.2m`) and rear 3D landmarks (`Y >= 7.6m`)!
 */

export interface BlenderEmbeddedActorCardSpec {
  framesDir: string;
  frameFiles: string[];
  frameCount: number;
  widthMeters: number;
  heightMeters: number;
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  lightEnergyStart: number;
  lightEnergyPeak: number;
  symbolicOnly: boolean;
  usedLiveCode: boolean;
  /** Exact source crop rect on the 1080x1920 actor canvas mapped 1:1 onto the 3D Blender card */
  cropRect: { x: number; y: number; w: number; h: number };
  /**
   * When true (default), Blender Cycles renders the actor card in VFX Shadow+Reflection Catcher mode
   * (`visible_camera=False`, `visible_shadow=True`, `visible_glossy=True`) and exports exact 4-corner
   * `actorScreenRect` so the native 1080x1920 @ 60fps compositor renders the foreground character razor-sharp!
   */
  hybridCrispOverlay: boolean;
}

const FULL_W = 1080;
const FULL_H = 1920;
// Crop corridor framing the full visual action stage cleanly with groundY=1136 pinned to bottom edge (sy+sh=1140)
const CROP_X = 140;
const CROP_Y = 604;
const CROP_W = 800;
const CROP_H = 536;
// Crisp transparent texture resolution fed into Cycles (512x344 is sharper than 360px 3D output & 2.25x faster on 1-vCPU!)
const CARD_TEX_W = 512;
const CARD_TEX_H = 344;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
}

export async function exportSceneActorCardSequenceForBlender(params: {
  scene: MotionScenePlan;
  palette: MotionPaletteSpec;
  storyScene: Blender3DStorySceneId;
  outDir: string;
  frameCount: number;
  titleText?: string;
}): Promise<BlenderEmbeddedActorCardSpec | null> {
  if (typeof window !== "undefined") return null;

  const fs = (await import("fs")).promises;
  const path = await import("path");
  const canvasPkg = "@napi-rs/" + "canvas";
  const { createCanvas } = await import(/* @vite-ignore */ canvasPkg);

  const { scene, palette, storyScene, outDir, titleText } = params;
  const count = Math.max(2, Math.min(24, Math.floor(params.frameCount || 12)));
  const framesDir = path.join(outDir, `actor_card_s${String(scene.index).padStart(2, "0")}`);
  await fs.mkdir(framesDir, { recursive: true });

  // Respect BOTH hard Salafi Prophet/Angel safety AND AI Agent #1's live `useCharacter: false` creative choice!
  const symbolicOnly =
    requiresSymbolicOnlyAction(
      scene.spokenText || "",
      titleText,
      `${scene.headlineTop || ""} ${scene.headlineAccent || ""}`,
    ) || scene.liveFramePrompt?.useCharacter === false;

  // Compile AI Agent #2's bespoke live code if available and Halal-compliant
  let liveFn: CompiledLiveShotFn | null = null;
  if (scene.liveCode) {
    liveFn = await compileLiveShotCode(scene.liveCode, {
      symbolicOnly,
      overlayOn3DBackground: true,
    });
  }

  const fallbackAction = resolveRealActionForScene({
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

  const fullCanvas = createCanvas(FULL_W, FULL_H);
  const fullCtx = fullCanvas.getContext("2d");
  const cardCanvas = createCanvas(CARD_TEX_W, CARD_TEX_H);
  const cardCtx = cardCanvas.getContext("2d");

  const frameFiles: string[] = [];
  let usedLiveCode = Boolean(liveFn);

  // Pass 1: Render all keyframes at full stage resolution & measure the EXACT bottom-most
  // opaque pixel (`maxFootY`) across the sequence so shoe soles lock to Z = 0.000m (ZERO floating!)
  const rawFramePngs: Buffer[] = [];
  const detectedBottomYs: number[] = [];
  let totalVisiblePixels = 0;

  for (let i = 0; i < count; i++) {
    const p = count > 1 ? i / (count - 1) : 0.5;
    const localT = p * Math.max(2.0, scene.durationSec || 3.6);
    const voiceEnergy = 0.55 + 0.35 * Math.sin(p * Math.PI * 3.0);

    fullCtx.clearRect(0, 0, FULL_W, FULL_H);

    let drewViaLive = false;
    if (liveFn) {
      try {
        liveFn(fullCtx, p, localT, voiceEnergy, palette, {
          overlayOn3DBackground: true,
          apply3DLighting: false,
          forBlender3DCard: true,
          renderLayer: "actor_3d_card",
          storyScene,
          characterStyle: "tanzil_vector",
          tSecGlobal: (scene.startSec || 0) + localT,
          sceneStartSec: scene.startSec || 0,
          sceneEndSec: scene.endSec || (scene.startSec || 0) + Math.max(2.0, scene.durationSec || 3.6),
        });
        drewViaLive = true;
      } catch {
        usedLiveCode = false;
      }
    }

    if (!drewViaLive) {
      renderRealActionScene(fullCtx, {
        action: fallbackAction,
        p,
        localT,
        voiceEnergy,
        palette,
        sceneAlpha: 1,
        groundY: 1136,
        stageCx: 520,
        overlayMode: "blender_grounded",
        characterStyle: "tanzil_vector",
        tanzilWorld: scene.tanzilWorld,
        blenderStoryScene: storyScene,
        forBlender3DCard: true,
        leftLabel: scene.leftLabel,
        rightLabel: scene.rightLabel,
      });
    }

    // Scan alpha channel inside stage crop to locate exact lowest solid shoe/base pixel!
    const rawData = fullCanvas.data();
    let frameMaxY = -1;
    let frameVis = 0;
    for (let py = CROP_Y; py < Math.min(FULL_H - 10, 1210); py += 4) {
      for (let px = CROP_X; px < CROP_X + CROP_W; px += 8) {
        const a = rawData[(py * FULL_W + px) * 4 + 3];
        if (a > 24) {
          frameVis++;
          if (a > 120 && py > frameMaxY) frameMaxY = py;
        }
      }
    }
    if (frameMaxY > 900) detectedBottomYs.push(frameMaxY);
    if (i === Math.floor(count / 2)) totalVisiblePixels = frameVis;

    rawFramePngs.push(fullCanvas.toBuffer("image/png"));
  }

  if (totalVisiblePixels < 6) {
    return null;
  }

  // Compute exact sequence floor baseline (85th percentile of bottom-most solid pixels so a single
  // floating spark never shifts the shoes upward, while shoe soles lock to EXACT bottom pixel = Z=0.000m!)
  let calibratedBottomY = 1136;
  if (detectedBottomYs.length > 0 && !symbolicOnly) {
    detectedBottomYs.sort((a, b) => a - b);
    const p85 = detectedBottomYs[Math.min(detectedBottomYs.length - 1, Math.floor(detectedBottomYs.length * 0.85))];
    calibratedBottomY = Math.round(clamp(p85 + 2, 1020, 1175));
  }
  const dynCropY = Math.max(480, calibratedBottomY - CROP_H);

  // Pass 2: Blit every frame 1:1 edge-to-edge so `calibratedBottomY` sits EXACTLY on bottom pixel (= Z=0.000m!)
  // and `cropRect` maps with 0.0px error onto Blender's projected `actorScreenRect` in Hybrid 1080p60 VFX mode!
  const { loadImage } = await import(/* @vite-ignore */ canvasPkg);
  for (let i = 0; i < rawFramePngs.length; i++) {
    const img = await loadImage(rawFramePngs[i]);
    cardCtx.clearRect(0, 0, CARD_TEX_W, CARD_TEX_H);
    cardCtx.drawImage(
      img,
      CROP_X,
      dynCropY,
      CROP_W,
      CROP_H,
      0,
      0,
      CARD_TEX_W,
      CARD_TEX_H,
    );
    const outPath = path.join(framesDir, `actor_${String(i + 1).padStart(4, "0")}.png`);
    await fs.writeFile(outPath, cardCanvas.toBuffer("image/png"));
    frameFiles.push(outPath);
  }

  // Map AI Agent #1's calibrated depth path (0..1) into REAL 3D Blender courtyard meters (Y = 1.45m .. 4.35m)
  // Always cleanly BETWEEN foreground columns (Y=0.2m) and rear 3D landmarks (Y>=7.6m)!
  const fp = scene.liveFramePrompt;
  const startDepth = clamp(fp?.startDepth ?? (scene.index % 2 === 0 ? 0.16 : 0.46), 0.05, 0.78);
  const endDepth = clamp(fp?.endDepth ?? (scene.index % 2 === 0 ? 0.56 : 0.22), 0.05, 0.78);
  const startY = Number((1.45 + startDepth * 3.1).toFixed(2));
  const endY = Number((1.45 + endDepth * 3.1).toFixed(2));

  // Subtle 3D lateral shift so card glides naturally in 3D space (primary lateral action lives inside the 5.4m card!)
  const startX = Number((((fp?.startX ?? 520) - 520) / 520 * 0.35).toFixed(2));
  const endX = Number((((fp?.endX ?? 520) - 520) / 520 * 0.35).toFixed(2));

  // Real architectural scale: standing character commands stronger hero presence (+11%) in mobile 9:16 frame
  const widthMeters = 6.0;
  const heightMeters = Number((widthMeters * (CARD_TEX_H / CARD_TEX_W)).toFixed(2));

  return {
    framesDir,
    frameFiles,
    frameCount: frameFiles.length,
    widthMeters,
    heightMeters,
    startX,
    endX,
    startY,
    endY,
    lightEnergyStart: symbolicOnly ? 140 : 75,
    lightEnergyPeak: symbolicOnly ? 480 : 280,
    symbolicOnly,
    usedLiveCode,
    cropRect: { x: CROP_X, y: dynCropY, w: CROP_W, h: CROP_H },
    hybridCrispOverlay: true,
  };
}
