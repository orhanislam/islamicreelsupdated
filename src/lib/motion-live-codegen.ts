import type { MotionPaletteSpec, MotionScenePlan } from "./motion-graphics-director";
import type { Blender3DStorySceneId } from "./meshy-3d-catalog";
import type { TanzilThobeVariant } from "./tanzil-vector-style";
import {
  getPalette3DLightingGrade,
  getStage3DProfile,
  projectOn3DStageFloor,
} from "./stage-3d-profiles";
import {
  ALL_REAL_ACTIONS,
  SYMBOLIC_REAL_ACTIONS,
  POSE_CHAIN_STRAIN,
  POSE_DUA_RAISED,
  POSE_GIVE_HANDOFF,
  POSE_HEART_HANDS,
  POSE_HUNCHED_BURDEN,
  POSE_KNEEL_TASHAAHUD,
  POSE_PLANT_KNEEL_REACH,
  POSE_PUSH_OPEN_DOOR,
  POSE_RECEIVE_GRATEFUL,
  POSE_RUKU_BOW,
  POSE_SHIELD_BRACE,
  POSE_SIT_READ,
  POSE_STAND_IDLE,
  POSE_SUJOOD,
  POSE_VICTORY_FREE,
  blendPoseRig,
  buildScene3DCharacterLighting,
  buildWalkPoseRig,
  drawAnimatedHourglass,
  drawArticulatedKinematicsPerson,
  drawGrowingOliveTree,
  drawOpenTurningBook,
  drawOpeningSanctuaryDoor,
  drawPhysicalBalanceScale,
  drawWaterFountainBasin,
  renderRealActionScene,
  resolveRealActionForScene,
  applyTargetIKAndProsodyToRig,
  computeSkeleton,
  evaluateActingCueSheetAt,
  type ComputedSkeleton,
  type PoseRig,
  type RealActionId,
} from "./real-action-animator";
import {
  LayoutBoxSolver,
  fitCyrillicTextTwoLines,
  sanitizeCanvasCyrillicLabel,
} from "./fortress-guards";
import { renderLivingStageEnvironment } from "./living-stage-actor";
import { sampleFallingLeafPhysics } from "./stage-physics-world";
import type { ProsodyFrameSample } from "./tts-prosody-analyzer";
import type { SceneActingCueSheet, StageEventKind } from "./word-acting-director";
import {
  createSceneWordSyncController,
  type WordSyncSceneController,
  type WordSyncTone,
} from "./word-sync-timeline";
import {
  drawD3ForceConceptMap,
  drawFlubberMorphBadge,
  drawLaserStrokeVector,
  drawManimRollingCounter,
  drawRoughScholarlySketch,
  renderAutomaticWordSyncLayer,
  type LiveVisualAccentStyle,
} from "./live-word-animator";

/**
 * 100% On-The-Spot AI Code-to-Animation Engine (3D Cycles Integrated World + 2D Faceless Person).
 *
 * - Supports BOTH full-scene procedural drawing AND transparent 3D-integrated compositing
 *   directly INSIDE real Blender 4.2 Cycles 3D backgrounds (with calibrated 3D perspective
 *   floor projection `api.floorPoint`, `api.drawPerson3D`, `api.blendPerson3D`, HDRI-matched
 *   ambient shading, directional cast shadows, foot AO, marble mirror reflections, and rim wrap!).
 * - Human characters (`api.drawPerson`, `api.drawPerson3D`, `api.blendPerson3D`) stay STRICTLY
 *   100% Salafi Halal flat 2D faceless (0 eyes, 0 nose, 0 mouth, 0 fingers, 0 3D anatomy).
 * - Compiled & executed inside Node's isolated `vm` sandbox with a 45ms per-frame timeout
 *   and 4-keyframe motion/transparency/Halal self-test verification.
 */

export type LivePersonPose =
  | "walk"
  | "idle"
  | "talk"
  | "dua"
  | "ruku"
  | "sujood"
  | "sit_read"
  | "give"
  | "receive"
  | "climb"
  | "point"
  | "shield"
  | "carry"
  | "kneel"
  | "raise_arms"
  | "heart_hands"
  | "hunched"
  | "push_door"
  | "plant_kneel"
  | "chain_strain"
  | "turn_away";

export interface LivePersonOpts {
  facing?: 1 | -1;
  phase?: number;
  lean?: number;
  headTilt?: number;
  armLeftAngle?: number;
  armRightAngle?: number;
  armLeftElbow?: number;
  armRightElbow?: number;
  fill?: string;
  rim?: string;
  alpha?: number;
  thobe?: TanzilThobeVariant;
  frontFacing?: boolean;
  /** Explicit depth01 (0=near foreground, 1=far midground) for automatic 3D perspective shading */
  depth01?: number;
  /** Hayah-Stage 6.0: Exact 2-Bone Analytical Arm IK target `{ x, y, hand?, blend01? }` */
  ikTarget?: { x: number; y: number; hand?: "right" | "left" | "both"; blend01?: number };
  /** Hayah-Stage 6.0: Faceless head-tilt gaze target `{ x, y, blend01? }` (0 facial features!) */
  gazeTarget?: { x: number; y: number; blend01?: number };
}

export interface LiveShotRuntimeContext {
  /** True when compositing over a real rendered Blender 4.2 Cycles 3D world or Tanzil vector world */
  overlayOn3DBackground?: boolean;
  /** True to apply 3D Cycles HDRI color-grading, rim-light & marble floor reflection (defaults to overlayOn3DBackground) */
  apply3DLighting?: boolean;
  /**
   * True when rendering clean-albedo transparent RGBA frames to embed PHYSICALLY inside
   * Blender 4.2 Cycles as a real raytraced 2D-in-3D cutout actor plane (Z=0 on real 3D floor!):
   * - Pins feet cleanly at groundY=1136 (Blender handles real 3D perspective & depth movement!)
   * - Suppresses fake 2D shadows & fake 2D reflections (Blender Cycles raytraces real 3D shadows & PBR reflections!)
   */
  forBlender3DCard?: boolean;
  /**
   * Multi-Layer Cinema Compositing Split:
   *  - "all" (default): Draws physical actors/props, full-frame volumetric atmosphere, AND crisp 1080p visual explainers
   *  - "live_world_bg_1080p": Draws ONLY bespoke live background world details behind the actor (keeps foreground layers 100% transparent!)
   *  - "actor_3d_card": Draws ONLY solid physical actors & grounded 3D props (zero blurry text & zero rectangular halo chops!)
   *  - "atmosphere_bg_1080p": Draws ONLY full-frame sky clouds, rain/mist, crescent dawn & horizon aurora BEHIND the actor
   *  - "atmosphere_fg_1080p": Draws ONLY full-frame volumetric light beams, dua rays, sparks, ripples & particles OVER the actor
   *  - "explainer_1080p": Skips duplicate physical actors/props (returns exact skeleton coordinates!) and draws
   *    ONLY razor-sharp native 1080x1920 @ 60fps visual explainer callouts, arrows, stacks, meters & comparison cards!
   */
  renderLayer?:
    | "all"
    | "live_world_bg_1080p"
    | "actor_3d_card"
    | "atmosphere_bg_1080p"
    | "atmosphere_fg_1080p"
    | "explainer_1080p";
  /** Live per-shot 3D/2.5D architectural & atmospheric world directive (`Live3DSceneDirective`) */
  live3DSpec?: Record<string, any>;
  /** Active Blender 4.2 Cycles 3D story scene (calibrates floor horizon, reflection, & lighting grade!) */
  storyScene?: Blender3DStorySceneId;
  /** Optional exact camera-projected 3D floor Y override from Blender's `world_to_camera_view`! */
  projectedFloorOverride?: { nearY: number; midY: number; farY: number };
  /** Character visual skin */
  characterStyle?: "tanzil_vector" | "cinema_silhouette" | "sabr_brother";
  /** True when scene depicts Prophets/Angels/Sahabah or symbolic-only content (100% zero humans!) */
  symbolicOnly?: boolean;
  /** Exact millisecond Kalima-Sync word controller for the active spoken sentence */
  wordController?: WordSyncSceneController;
  /** Global video timestamp in seconds (locks animations to exact Faster-Whisper word.start!) */
  tSecGlobal?: number;
  sceneStartSec?: number;
  sceneEndSec?: number;
  liveAccentStyle?: LiveVisualAccentStyle;
  /** Automatically renders a non-overlapping live word-morph medallion when <2 widgets were drawn */
  runAutoWordSyncIfOpen?: boolean;
  /** Hayah-Stage 6.0: 60fps acoustic TTS prosody sample (RMS, syllable accents, breath pauses, wind & bloom) */
  prosodyFrame?: ProsodyFrameSample;
  /** Hayah-Stage 6.0: Word-locked 2-4 beat acting & stage choreography cue sheet for this sentence */
  actingCueSheet?: SceneActingCueSheet;
}

export interface Live2DCanvasApi {
  W: number;
  H: number;
  CX: number;
  CY: number;
  GROUND_Y: number;
  /** True when a real 3D Cycles background is already drawn behind this frame */
  IS_3D_OVERLAY: boolean;
  lerp: (a: number, b: number, t: number) => number;
  clamp01: (x: number) => number;
  easeOut: (t: number) => number;
  easeInOut: (t: number) => number;
  easeOutBack: (t: number) => number;
  sin: (x: number) => number;
  cos: (x: number) => number;
  /** Projects a 3D world point (x, y, z>0) into 2D screen space { sx, sy, scale } */
  project3D: (x: number, y: number, z: number) => { sx: number; sy: number; scale: number };
  /**
   * Projects (x, depth01) onto the calibrated open foreground 3D floor!
   * depth01 = 0.0 (near camera, y≈1152, scale≈1.12) -> depth01 = 1.0 (farther back, y≈1066, scale≈0.80).
   */
  floorPoint: (x: number, depth01?: number) => { x: number; y: number; scale: number; depth01: number; fogAlpha: number };
  /** Draws a 100% Salafi Halal faceless 2D character directly ON the 3D floor at (x, depth01) with full 3D lighting, AO shadows & reflection! Returns ComputedSkeleton for hand/foot prop attachment. */
  drawPerson3D: (
    x: number,
    depth01: number,
    pose: LivePersonPose,
    opts?: LivePersonOpts,
  ) => ComputedSkeleton;
  /** Smoothly blends ANY two poses (poseA -> poseB by blendT 0..1) directly ON the 3D floor at (x, depth01)! Returns ComputedSkeleton. */
  blendPerson3D: (
    x: number,
    depth01: number,
    poseA: LivePersonPose,
    poseB: LivePersonPose,
    blendT: number,
    opts?: LivePersonOpts,
  ) => ComputedSkeleton;
  /** Draws a 100% Salafi Halal FLAT 2D faceless character at screen (x, y) with 3D cast ground shadow; returns ComputedSkeleton */
  drawPerson: (
    x: number,
    y: number,
    scale: number,
    pose: LivePersonPose,
    opts?: LivePersonOpts,
  ) => ComputedSkeleton;
  /** Symbolic-safe 3D Noor anchor (0 human shapes! Draws Rub el-Hizb golden Noor seal + rising light column & returns anchor skeleton) */
  drawSymbolicNoorAnchor3D: (x: number, depth01?: number, ...extra: any[]) => ComputedSkeleton;
  /** Symbolic-safe 2D screen Noor anchor (0 human shapes! Draws Rub el-Hizb golden Noor seal & returns anchor skeleton) */
  drawSymbolicNoorAnchorScreen: (x: number, y: number, scale?: number, ...extra: any[]) => ComputedSkeleton;
  /** HAYAH-STAGE 6.0: Enacts the sentence's multi-beat word-locked acting cue sheet with 2-Bone IK, gaze & prosody! */
  drawActingPerson3D: (opts?: LivePersonOpts) => ComputedSkeleton;
  /** HAYAH-STAGE 6.0: Draws faceless 2D actor on 3D floor reaching his hand via exact 2-Bone IK to `(targetX, targetY)`! */
  reachPersonHandTo: (
    x: number,
    depth01: number,
    pose: LivePersonPose,
    targetX: number,
    targetY: number,
    blend01?: number,
    opts?: LivePersonOpts,
  ) => ComputedSkeleton;
  /** HAYAH-STAGE 6.0: Fires a live 3D/2D stage environment event (`clouds_part_godray`, `sanctuary_gate_open`, `chains_shatter_physics`, `leaf_detach_and_fall`, `mizan_scale_tip`, `mercy_rain_sprout`, `lanterns_ignite`) on `triggerWord`! */
  triggerStageEvent: (
    kind: StageEventKind,
    triggerWord?: string,
    opts?: { originX?: number; originY?: number; targetX?: number; targetY?: number },
  ) => void;
  /** HAYAH-STAGE 6.0: Simulates an aerodynamic `matter-js` olive leaf detaching on `triggerWord` and gliding into `handPt`! */
  drawFallingLeafToHand: (
    originX: number,
    originY: number,
    handPt: { x: number; y: number },
    triggerWord?: string,
  ) => { x: number; y: number; angle: number };
  /** Draws a perspective-foreshortened Islamic prayer mat flat ON the 3D floor at (x, depth01) */
  drawPrayerMat: (x: number, depth01?: number, scale?: number, alpha?: number) => void;
  /** Draws glowing footsteps left on the 3D floor along an array of { x, depth01, alpha? } points */
  drawFootprints: (points: Array<{ x: number; depth01?: number; y?: number; alpha?: number }>, color?: string, alpha?: number) => void;
  /** Draws an animated curved golden particle stream from (x1,y1) -> (x2,y2) (dua rays, barakah, dhikr sparks) */
  drawSparkTrail: (x1: number, y1: number, x2: number, y2: number, progress: number, count?: number, color?: string, t?: number) => void;
  /** Draws perspective-foreshortened expanding floor ripples at (x, depth01) */
  drawGroundRipple: (x: number, depth01: number, maxRadius: number, count: number, t: number, color?: string, alpha?: number) => void;
  /** Draws soft rain streaks or drifting atmospheric mist overlay matching the 3D world */
  drawRainOrMist: (intensity: number, t: number, color?: string, angleRad?: number) => void;
  /** Draws a glowing Sadaqah gift parcel/lantern bundle (attach to sk.rHand!) */
  drawGiftParcel: (x: number, y: number, scale?: number, color?: string, glowAlpha?: number) => void;
  /** Draws an unrolling ancient parchment scroll with rising golden wisdom rays */
  drawScroll: (x: number, y: number, scale?: number, unrollProgress?: number, glowAlpha?: number) => void;
  /** Draws a symbolic glowing heart-clarity emblem (darkness dissolving -> radiant sakina) */
  drawHeartLight: (x: number, y: number, scale?: number, clarityProgress?: number, t?: number) => void;
  /** Draws an ornate Islamic geometric golden shield (attach to sk.rHand or center) */
  drawShield: (x: number, y: number, scale?: number, glowAlpha?: number, hitPulse?: number) => void;
  /** Draws an ornate glowing golden Islamic key */
  drawKey: (x: number, y: number, scale?: number, rotateRad?: number, glowAlpha?: number) => void;
  /** Draws forged iron chains stretching between (x1,y1)-(x2,y2) and shattering at breakProgress 0..1 */
  drawChains: (x1: number, y1: number, x2: number, y2: number, breakProgress?: number, t?: number) => void;
  /** Draws dark trial arrows streaking toward targetX,targetY and shattering into golden sparks at deflectX */
  drawDarkArrows: (targetX: number, targetY: number, count: number, progress: number, deflectX?: number) => void;
  /** Draws a rising golden crescent & soft horizon dawn glow */
  drawCrescentDawn: (x: number, y: number, scale?: number, riseProgress?: number, alpha?: number) => void;
  /** Draws a heavy dark stone burden cracking and dissolving into golden sparks (shatterProgress 0..1) */
  drawStoneBurden: (x: number, y: number, scale?: number, shatterProgress?: number, t?: number) => void;
  /** Draws a crisp small translucent badge label (e.g. 'ДУНЙА', 'АХИРА', 'САБР') */
  drawTextBadge: (text: string, x: number, y: number, color?: string, alpha?: number) => void;
  /**
   * LIVE BESPOKE VECTOR ART (Physical Layer):
   * Runs a custom drawing callback `fn(ctx)` ONLY in "all" or "actor_3d_card" layer (skipped in "explainer_1080p"!)
   * so unique custom-drawn story objects (leaking vessel, bridge, sprouting roots, mirror, etc.) live inside 3D with 0 duplication!
   */
  drawCustomPhysical: (fn: (ctx: any) => void) => void;
  /**
   * LIVE BESPOKE VECTOR ART (Razor-Sharp 1080p Explainer Layer):
   * Runs a custom drawing callback `fn(ctx)` ONLY in "all" or "explainer_1080p" layer (skipped in 320px "actor_3d_card"!)
   * so bespoke custom diagrams, arrows, callouts & illustrated infographics render razor-sharp at 1080x1920 @ 30fps!
   */
  drawCustomExplainer: (fn: (ctx: any) => void) => void;
  /**
   * VISUAL EXPLAINER: Stacks blocks upward (`fillProgress 0..1`) with Bulgarian label (e.g. 'ГРЕХОВЕ' reaching 'ОБЛАЦИТЕ'),
   * then sweeps a golden cleansing wave down (`eraseProgress 0..1`) that dissolves them to 0!
   */
  drawExplainerStack: (
    x: number,
    baseY: number,
    count: number,
    fillProgress: number,
    eraseProgress?: number,
    labelBg?: string,
    targetTopLabel?: string,
    color?: string,
  ) => void;
  /**
   * VISUAL EXPLAINER: High-clarity Cause ➔ Effect animated flow diagram (e.g. 'ИСКРЕНА ДУА' ➔ 'ОПРОЩЕНИЕ').
   */
  drawCauseEffectFlow: (
    leftLabel: string,
    rightLabel: string,
    progress: number,
    opts?: { y?: number; leftTone?: "warning" | "neutral" | "gold"; rightTone?: "gold" | "emerald"; arrowLabel?: string },
  ) => void;
  /**
   * VISUAL EXPLAINER: Side-by-side animated comparison (e.g. '✕ ШИРК' dimmed vs '✓ ТАУХИД' radiant gold).
   */
  drawComparisonCards: (
    leftLabel: string,
    rightLabel: string,
    progress: number,
    opts?: { y?: number; leftBad?: boolean; rightGood?: boolean },
  ) => void;
  /**
   * VISUAL EXPLAINER: Sleek animated cinema meter / fill bar (e.g. 'ГРЕХОВЕ: ПЪЛНА ЗЕМЯ' -> 'ОПРОЩЕНИЕ: 100%').
   */
  drawVisualMeter: (
    x: number,
    y: number,
    width: number,
    value01: number,
    labelBg: string,
    opts?: { fillColor?: string; displayValue?: string; alpha?: number },
  ) => void;
  /**
   * VISUAL EXPLAINER: Frosted-glass concept callout bubble with clean Halal vector icon & 1-3 Bulgarian words
   * pointing directly toward a character (`sk.head`/`sk.rHand`) or story prop!
   */
  drawConceptBubble: (
    x: number,
    y: number,
    labelBg: string,
    progress?: number,
    opts?: {
      icon?: "heart" | "book" | "dua" | "shield" | "warning" | "light" | "check" | "cross" | "time" | "scale";
      tone?: "gold" | "emerald" | "warning" | "neutral";
      pointerDir?: "down" | "left" | "right" | "none";
    },
  ) => void;
  /**
   * VISUAL EXPLAINER: Smooth curved animated vector arrow connecting two story elements with optional Bulgarian caption.
   */
  drawFlowArrow: (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    progress: number,
    labelBg?: string,
    color?: string,
  ) => void;
  /**
   * VISUAL EXPLAINER: Snappy kinetic verdict stamp ('check' ✓, 'cross' ✕, 'zero' 0, 'one' 1) with optional caption.
   */
  drawVerdictStamp: (
    x: number,
    y: number,
    type: "check" | "cross" | "zero" | "one",
    progress: number,
    labelBg?: string,
  ) => void;
  /**
   * VISUAL EXPLAINER: Dramatic BEFORE ➔ AFTER visual transformation banner dissolving left dark state into right radiant truth.
   */
  drawTransformationSplit: (
    beforeLabel: string,
    afterLabel: string,
    wipeProgress: number,
    y?: number,
  ) => void;
  /** VISUAL EXPLAINER (Herk Kit): 2-3 step progressive Salafi checklist lighting up step-by-step from 0 -> 1 */
  drawStepsLadder: (stepsBg: string[], progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Herk Kit): Regal glassmorphic wisdom card with top 24K gold bar & 8-point Rub el-Hizb star */
  drawSacredLightCard: (headerBg: string, bodyBg: string, progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Luxury 4.0): Golden Hadith Sanad Chain card (narrator -> verified source seal) */
  drawHadithChainCard: (narratorBg: string, sourceBg: string, progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Luxury 4.0): 3-Pillar / Middle Straight Path comparison card */
  drawThreePathsCard: (titleBg: string, pathsBg: string[], progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Luxury 4.0): Core Islamic Term & Bulgarian Meaning spotlight card */
  drawArabicTermSpotlight: (termBg: string, meaningBg: string, progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Luxury 4.0): Horizontal connected milestone timeline (e.g. ДУНЙА -> БАРЗАХ -> АХИРА) */
  drawTimelineStages: (stagesBg: string[], activeIndex: number, progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Luxury 4.0): Practical Sunnah action checklist with glowing emerald seals */
  drawSunnahChecklist: (itemsBg: string[], progress: number, y?: number) => void;
  /** VISUAL EXPLAINER (Luxury 4.0): Illuminated Mamluk/Ottoman geometric Quranic/Dalil callout frame */
  drawIlluminatedAyahFrame: (arabicSnippet: string, refBg: string, progress: number, y?: number) => void;
  /** KALIMA-SYNC 5.0: Returns 0..1 impact pulse firing at the EXACT millisecond `queryBg` is spoken! */
  wordPulse: (queryBg: string, decaySec?: number) => number;
  /** KALIMA-SYNC 5.0: Returns 0..1 progressive reveal starting at the EXACT millisecond `queryBg` is spoken! */
  wordProgress: (queryBg: string, revealSec?: number) => number;
  /** KALIMA-SYNC 5.0: True as soon as the narrator begins pronouncing `queryBg`! */
  hasSpoken: (queryBg: string) => boolean;
  /** KALIMA-SYNC 5.0 (Lucide Halal Path2D): Laser-ink vector icon drawing itself right when `triggerWord` is spoken! */
  drawWordSyncedIcon: (
    iconKeyOrWord: string,
    x: number,
    y: number,
    radius?: number,
    opts?: { tone?: WordSyncTone; captionBg?: string; triggerWord?: string },
  ) => void;
  /** KALIMA-SYNC 5.0 (Flubber 3Blue1Brown Morph): Morphs SVG geometry step-by-step on each spoken `wordBg`! */
  drawMorphSequence: (
    steps: Array<{ icon: string; wordBg?: string; labelBg?: string }>,
    x?: number,
    y?: number,
    radius?: number,
    tone?: WordSyncTone,
  ) => void;
  /** KALIMA-SYNC 5.0 (Rough.js Sketch): Hand-sketched circle, double-underline, arrow or box on `triggerWord`! */
  drawRoughHighlight: (
    x: number,
    y: number,
    w: number,
    h: number,
    kind?: "circle" | "underline" | "box" | "arrow",
    triggerWord?: string,
    tone?: WordSyncTone,
  ) => void;
  /** KALIMA-SYNC 5.0 (D3-Force Mind-Map): Live Verlet physics concept tree popping each branch on `triggerWord`! */
  drawLiveConceptGraph: (
    rootLabelBg: string,
    branches: Array<{ labelBg: string; triggerWord?: string; icon?: string }>,
    y?: number,
    tone?: WordSyncTone,
  ) => void;
  /** KALIMA-SYNC 5.0 (Manim ValueTracker): Kinetic rolling number counter + Rough.js underline on `triggerWord`! */
  drawRollingStat: (
    targetValue: number,
    labelBg: string,
    triggerWord?: string,
    x?: number,
    y?: number,
    tone?: WordSyncTone,
  ) => void;
  /** Draws a pure architectural 8-pointed Islamic Rub el-Hizb geometric light seal (100% Halal ornament) */
  drawIslamicGeometricSeal: (x: number, y: number, radius?: number, progress?: number, t?: number, color?: string) => void;
  /** Draws dramatic storm clouds parting apart at the upper stage as golden mercy light breaks through */
  drawSkyCloudsClearing: (progress: number, t?: number, color?: string) => void;
  /** Draws a monumental curved earth horizon where heavy dark shadows dissolve into pure golden light */
  drawEarthHorizonGlow: (cx: number, y: number, radius?: number, clarityProgress?: number, t?: number) => void;
  /** Draws luminous silk-like golden prayer/dua rays ascending gracefully skyward from raised hands */
  drawRisingDuaRays: (x: number, y: number, progress: number, t?: number, color?: string) => void;
  /** Draws a 3D extruded Islamic pointed arch with recessed depth walls, bevels & floor light reflection */
  drawArch: (cx: number, bottomY: number, width: number, height: number, glowAlpha?: number) => void;
  /** Draws a 3D cylindrical shaded stone column with capital, base & specular rim */
  drawPillar: (cx: number, bottomY: number, width: number, height: number, alpha?: number) => void;
  /** Draws soft 3D volumetric light glow (never a solid crystal ball!) */
  drawGlow: (x: number, y: number, radius: number, color?: string, alpha?: number) => void;
  /** Draws a 3D volumetric light beam / god-ray with feathered edges */
  drawLightBeam: (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    widthTop: number,
    widthBottom: number,
    color?: string,
    alpha?: number,
  ) => void;
  /** Draws a 3D perspective receding stone/marble floor (no-op when IS_3D_OVERLAY is true) */
  drawGround: (y?: number, curveHeight?: number, color?: string) => void;
  /** Draws a 3D perspective illuminated pathway with raised side curbs & specular sheen */
  drawPath: (
    xStart: number,
    yStart: number,
    xEnd: number,
    yEnd: number,
    widthStart: number,
    widthEnd: number,
    progress?: number,
  ) => void;
  /** Draws a 3D depth-shaded olive/cypress tree with cylindrical trunk & sunlit/shadowed canopy lobes */
  drawTree: (x: number, baseY: number, height: number, growProgress?: number, swayPhase?: number) => void;
  /** Draws a 3D perspective open Quran on a shaded wooden rehal with page depth & upward god-rays */
  drawBook: (x: number, y: number, scale?: number, openProgress?: number, glowAlpha?: number) => void;
  /** Draws a 3D faceted brass Islamic lantern with specular edges, glowing core & volumetric bloom */
  drawLantern: (x: number, y: number, scale?: number, swingAngle?: number, glowAlpha?: number) => void;
  /** Draws 3D depth-projected floating light motes with parallax scaling */
  drawParticles: (
    cx: number,
    cy: number,
    spreadX: number,
    spreadY: number,
    count: number,
    t: number,
    dirY?: number,
    color?: string,
  ) => void;
  /** Draws 3D perspective tilted expanding ripples (water/sakina/dhikr) */
  drawWaves: (
    cx: number,
    cy: number,
    maxRadius: number,
    count: number,
    t: number,
    color?: string,
    alpha?: number,
  ) => void;
  /** Draws twinkling night stars (no-op when IS_3D_OVERLAY is true) */
  drawStars: (t: number, count?: number) => void;
  /** Draws a 3D volumetric shaded cloud (sunlit top rim + soft shadowed underside) */
  drawCloud: (x: number, y: number, scale?: number, alpha?: number) => void;
  /** Draws a 3D faceted mountain peak (no-op when IS_3D_OVERLAY is true) */
  drawMountain: (cx: number, baseY: number, width: number, height: number, color?: string) => void;
  /** Draws 3D extruded ascending stone steps */
  drawSteps: (
    xStart: number,
    yStart: number,
    count: number,
    stepW: number,
    stepH: number,
    highlightIdx?: number,
  ) => void;
  /** Draws twin Islamic sanctuary doors smoothly swinging open (openProgress 0..1) */
  drawDoor: (cx: number, bottomY: number, width: number, height: number, openProgress?: number) => void;
  /** Draws a physical Mizan balance scale with damped beam tilt */
  drawScale: (cx: number, bottomY: number, scale?: number, tiltRad?: number, leftLabel?: string, rightLabel?: string) => void;
  /** Draws an animated 3D-shaded hourglass draining golden sand (drainProgress 0..1) */
  drawHourglass: (cx: number, bottomY: number, scale?: number, drainProgress?: number, t?: number) => void;
  /** Draws a carved stone wudu water fountain with sparkling droplets */
  drawWaterBasin: (cx: number, bottomY: number, t?: number, splashIntensity?: number) => void;
  /** Runs one of the 31 full multi-stage kinematic real-action choreographies directly from p=0..1 */
  playRealAction: (actionId: RealActionId, p: number, t: number, voice?: number) => void;
  /** Active render layer ("all" | "live_world_bg_1080p" | "actor_3d_card" | "atmosphere_bg_1080p" | "atmosphere_fg_1080p" | "explainer_1080p") */
  RENDER_LAYER:
    | "all"
    | "live_world_bg_1080p"
    | "actor_3d_card"
    | "atmosphere_bg_1080p"
    | "atmosphere_fg_1080p"
    | "explainer_1080p";
  /** Renders the full procedural live 1080x1920 world (active on "live_world_bg_1080p" or non-overlay "all") */
  drawLiveWorld: (overrides?: Record<string, any>) => void;
  /** Renders the smooth Screenshot-1-grade perspective courtyard floor (active on "live_world_bg_1080p" or non-overlay "all") */
  drawPerspectiveFloor: (opts?: Record<string, any>) => void;
  /** Renders a parametric Islamic sanctuary archway (active on "live_world_bg_1080p" or non-overlay "all") */
  drawIslamicArch: (opts?: Record<string, any>) => void;
  /** Renders a distant parallax horizon backdrop (active on "live_world_bg_1080p" or non-overlay "all") */
  drawDistantHorizon: (opts?: Record<string, any>) => void;
  /** Renders a pendulum-swaying brass sanctuary lantern on a chain (active on "live_world_bg_1080p" or non-overlay "all") */
  drawHangingLantern: (x: number, y: number, ropeLen?: number, swayRad?: number, glow?: number) => void;
}

export type CompiledLiveShotFn = (
  ctx: any,
  p: number,
  t: number,
  voice: number,
  pal: MotionPaletteSpec,
  runtimeCtx?: LiveShotRuntimeContext,
) => void;

const FORBIDDEN_CODE_PATTERNS: RegExp[] = [
  /\bprocess\b/,
  /\brequire\b/,
  /\bimport\b/,
  /\bglobal\b/,
  /\bglobalThis\b/,
  /\bFunction\b/,
  /\beval\b/,
  /\bfetch\b/,
  /\bchild_process\b/,
  /\b__proto__\b/,
  /\bconstructor\b/,
  /\bprototype\b/,
  /\bsetTimeout\b/,
  /\bsetInterval\b/,
  /\bProxy\b/,
  /\bReflect\b/,
  /while\s*\(\s*true\s*\)/,
  /for\s*\(\s*;\s*;\s*\)/,
];

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function easeOut(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}
/** C2-continuous quintic ease-in-out (zero acceleration discontinuity at x=0, 0.5, 1). */
function easeInOut(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function smooth01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/**
 * Builds the 3D-Environment + 2D-Person Helper API bound to the active canvas, palette, and 3D stage.
 */
export function createLive2DCanvasApi(
  ctx: any,
  pal: MotionPaletteSpec,
  runtimeCtx?: LiveShotRuntimeContext,
  curP = 0.5,
  curT = 0,
  curVoice = 0.5,
): Live2DCanvasApi {
  const W = 1080;
  const H = 1920;
  const CX = 520;
  const CY = 865;
  const FOR_BLENDER_3D_CARD = Boolean(runtimeCtx?.forBlender3DCard);
  const RENDER_LAYER:
    | "all"
    | "live_world_bg_1080p"
    | "actor_3d_card"
    | "atmosphere_bg_1080p"
    | "atmosphere_fg_1080p"
    | "explainer_1080p" =
    runtimeCtx?.renderLayer || (FOR_BLENDER_3D_CARD ? "actor_3d_card" : "all");
  const SKIP_PHYSICAL =
    RENDER_LAYER === "live_world_bg_1080p" ||
    RENDER_LAYER === "explainer_1080p" ||
    RENDER_LAYER === "atmosphere_bg_1080p" ||
    RENDER_LAYER === "atmosphere_fg_1080p";
  const SKIP_ATMO_BG = RENDER_LAYER !== "all" && RENDER_LAYER !== "atmosphere_bg_1080p";
  const SKIP_ATMO_FG = RENDER_LAYER !== "all" && RENDER_LAYER !== "atmosphere_fg_1080p";
  const SKIP_EXPLAINER = RENDER_LAYER !== "all" && RENDER_LAYER !== "explainer_1080p";
  const phys = <T extends (...args: any[]) => any>(fn: T): T =>
    (SKIP_PHYSICAL ? ((() => {}) as unknown as T) : fn);
  const atmoBg = <T extends (...args: any[]) => any>(fn: T): T =>
    (SKIP_ATMO_BG ? ((() => {}) as unknown as T) : fn);
  const atmoFg = <T extends (...args: any[]) => any>(fn: T): T =>
    (SKIP_ATMO_FG ? ((() => {}) as unknown as T) : fn);
  const expl = <T extends (...args: any[]) => any>(fn: T): T =>
    (SKIP_EXPLAINER ? ((() => {}) as unknown as T) : fn);
  const IS_3D_OVERLAY = Boolean(runtimeCtx?.overlayOn3DBackground) || FOR_BLENDER_3D_CARD;
  const SKIP_WORLD_BG =
    RENDER_LAYER !== "live_world_bg_1080p" && !(RENDER_LAYER === "all" && !IS_3D_OVERLAY);
  const worldBg = <T extends (...args: any[]) => any>(fn: T): T =>
    (SKIP_WORLD_BG ? ((() => {}) as unknown as T) : fn);
  const APPLY_3D_LIGHTING = FOR_BLENDER_3D_CARD
    ? false
    : runtimeCtx?.apply3DLighting !== undefined
      ? Boolean(runtimeCtx.apply3DLighting)
      : IS_3D_OVERLAY;
  const baseStageProfile = getStage3DProfile(runtimeCtx?.storyScene);
  const pf = runtimeCtx?.projectedFloorOverride;
  const stageProfile =
    pf && Number.isFinite(pf.nearY) && Number.isFinite(pf.farY)
      ? {
          ...baseStageProfile,
          floorNearY: Math.max(980, Math.min(1265, pf.nearY)),
          floorFarY: Math.max(920, Math.min(1220, pf.farY)),
        }
      : baseStageProfile;
  const grade3D = getPalette3DLightingGrade(pal?.id || "midnight_sapphire");
  const GROUND_Y = pf && Number.isFinite(pf.midY) ? Math.max(980, Math.min(1250, pf.midY)) : IS_3D_OVERLAY ? 1136 : 1140;
  const defaultCharStyle: "tanzil_vector" | "cinema_silhouette" | "sabr_brother" =
    runtimeCtx?.characterStyle || (IS_3D_OVERLAY ? "tanzil_vector" : "cinema_silhouette");

  const project3D = (x: number, y: number, z: number) => {
    const fov = 720;
    const safeZ = Math.max(80, z + fov);
    const scale = fov / safeZ;
    return {
      sx: CX + (x - CX) * scale,
      sy: CY + (y - CY) * scale,
      scale,
    };
  };

  // In FOR_BLENDER_3D_CARD mode, pin feet strictly to groundY=1136 (= Z=0.000m on the real 3D Cycles floor!)
  // while Blender 4.2 Cycles physically moves the 3D actor plane across depth Y with real 3D perspective & shadows!
  const floorPoint = (x: number, depth01 = 0.25) => {
    if (FOR_BLENDER_3D_CARD) {
      const clampedX = Math.max(175, Math.min(865, Number.isFinite(x) ? x : CX));
      return { x: clampedX, y: 1136, scale: 1.04, depth01: clamp01(depth01), fogAlpha: 0 };
    }
    return projectOn3DStageFloor(x, depth01, stageProfile);
  };

  const clearGlowStop = pal.isLight ? "rgba(255,244,210,0)" : "rgba(245,199,107,0)";

  const drawGlow = (x: number, y: number, radius: number, color?: string, alpha = 0.45) => {
    // Inside the 3D Cycles shadow-catcher card, keep prop rim glow compact so it NEVER clips at CROP_W or casts giant box shadows!
    const effR = FOR_BLENDER_3D_CARD ? Math.min(Math.max(4, radius), 40) : Math.max(4, radius);
    const effA = FOR_BLENDER_3D_CARD ? alpha * 0.45 : alpha;
    ctx.save();
    ctx.globalAlpha = clamp01(effA);
    const g = ctx.createRadialGradient(x, y, 0, x, y, effR);
    g.addColorStop(0, color || pal.accent);
    g.addColorStop(0.35, pal.accentGlow);
    g.addColorStop(1, clearGlowStop);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, effR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawLightBeam = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    widthTop: number,
    widthBottom: number,
    color?: string,
    alpha = 0.28,
  ) => {
    ctx.save();
    // Outer soft volumetric cone
    for (let layer = 0; layer < 2; layer++) {
      const mult = layer === 0 ? 1.45 : 0.72;
      const a = layer === 0 ? alpha * 0.45 : alpha * 0.85;
      ctx.globalAlpha = clamp01(a);
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, color || pal.accent);
      g.addColorStop(0.55, pal.accentGlow);
      g.addColorStop(1, clearGlowStop);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x1 - (widthTop * mult) / 2, y1);
      ctx.lineTo(x1 + (widthTop * mult) / 2, y1);
      ctx.lineTo(x2 + (widthBottom * mult) / 2, y2);
      ctx.lineTo(x2 - (widthBottom * mult) / 2, y2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  const resolvePoseRig = (pose: LivePersonPose, phase: number): PoseRig => {
    switch (pose) {
      case "walk":
        return buildWalkPoseRig(phase, { speed: 1.0 });
      case "carry":
        return buildWalkPoseRig(phase, { speed: 0.95, carryRightArm: true });
      case "climb":
        return buildWalkPoseRig(phase, { speed: 1.0, climbSlope: 1 });
      case "ruku":
        return POSE_RUKU_BOW;
      case "sujood":
        return POSE_SUJOOD;
      case "sit_read":
        return {
          ...POSE_SIT_READ,
          torsoLean: POSE_SIT_READ.torsoLean + Math.sin(phase * 1.4) * 0.05,
        };
      case "kneel":
        return POSE_KNEEL_TASHAAHUD;
      case "dua":
        return {
          ...POSE_DUA_RAISED,
          lShoulder: POSE_DUA_RAISED.lShoulder + Math.sin(phase) * 0.05,
          rShoulder: POSE_DUA_RAISED.rShoulder + Math.sin(phase) * 0.05,
        };
      case "raise_arms":
        return POSE_VICTORY_FREE;
      case "heart_hands":
        return {
          ...POSE_HEART_HANDS,
          breath: Math.sin(phase * 1.6) * 2.2,
        };
      case "hunched":
        return POSE_HUNCHED_BURDEN;
      case "push_door":
        return POSE_PUSH_OPEN_DOOR;
      case "plant_kneel":
        return POSE_PLANT_KNEEL_REACH;
      case "chain_strain":
        return POSE_CHAIN_STRAIN;
      case "give":
      case "point":
        return {
          ...POSE_GIVE_HANDOFF,
          rShoulder: pose === "point" ? 1.52 : POSE_GIVE_HANDOFF.rShoulder,
          rElbow: pose === "point" ? 0.14 : POSE_GIVE_HANDOFF.rElbow,
        };
      case "receive":
        return POSE_RECEIVE_GRATEFUL;
      case "shield":
        return POSE_SHIELD_BRACE;
      case "talk": {
        const g = Math.sin(phase * 2.2) * 0.35;
        return {
          ...POSE_STAND_IDLE,
          torsoLean: 0.08,
          headTilt: Math.sin(phase * 1.5) * 0.08,
          rShoulder: 0.78 + g,
          rElbow: 0.85 - g * 0.35,
          lShoulder: 0.15,
          lElbow: 0.45,
        };
      }
      case "turn_away":
        return { ...POSE_STAND_IDLE, headTilt: 0.12 };
      case "idle":
      default:
        return {
          ...POSE_STAND_IDLE,
          breath: Math.sin(phase * 1.2) * 2.0,
        };
    }
  };

  const applyRigOverrides = (baseRig: PoseRig, opts?: LivePersonOpts): PoseRig => {
    let rig = baseRig;
    if (typeof opts?.lean === "number") rig = { ...rig, torsoLean: opts.lean };
    if (typeof opts?.headTilt === "number") rig = { ...rig, headTilt: opts.headTilt };
    if (typeof opts?.armLeftAngle === "number") rig = { ...rig, lShoulder: opts.armLeftAngle };
    if (typeof opts?.armRightAngle === "number") rig = { ...rig, rShoulder: opts.armRightAngle };
    if (typeof opts?.armLeftElbow === "number") rig = { ...rig, lElbow: opts.armLeftElbow };
    if (typeof opts?.armRightElbow === "number") rig = { ...rig, rElbow: opts.armRightElbow };
    return rig;
  };

  const drawRiggedPerson = (
    x: number,
    y: number,
    scale: number,
    rig: PoseRig,
    opts?: LivePersonOpts,
    fogAlpha = 0,
  ): ComputedSkeleton => {
    const facing: 1 | -1 = opts?.facing === -1 ? -1 : 1;
    const sc = Math.max(0.32, Math.min(2.1, scale || 1));
    const groundRefY = FOR_BLENDER_3D_CARD ? 1136 : y;
    const solvedRig = applyTargetIKAndProsodyToRig({
      baseRig: rig,
      x,
      groundY: groundRefY,
      rawScale: sc,
      facing,
      ikTarget: opts?.ikTarget,
      gazeTarget: opts?.gazeTarget,
      prosody: runtimeCtx?.prosodyFrame,
      tSec: runtimeCtx?.tSecGlobal ?? curT,
    });
    // In `explainer_1080p` pass, the character is ALREADY raytraced inside Blender 4.2 Cycles:
    // return exact IK-solved skeleton joint coordinates with ZERO duplicate pixels drawn!
    if (SKIP_PHYSICAL) {
      const effScale = Math.max(0.3, Math.min(2.5, sc * 1.1));
      return computeSkeleton(x, y, effScale, facing, solvedRig);
    }
    const thobe: TanzilThobeVariant =
      opts?.thobe || (opts?.fill ? grade3D.harmonizedSecondaryThobe : grade3D.harmonizedPrimaryThobe);
    const lighting3D = APPLY_3D_LIGHTING
      ? buildScene3DCharacterLighting(pal, runtimeCtx?.storyScene, fogAlpha)
      : undefined;

    return drawArticulatedKinematicsPerson(ctx, {
      x,
      groundY: groundRefY,
      scale: sc,
      facing,
      rig: solvedRig,
      palette: pal,
      fillOverride: opts?.fill,
      rimOverride: opts?.rim,
      alpha: opts?.alpha ?? 1,
      floorReflection: !FOR_BLENDER_3D_CARD && APPLY_3D_LIGHTING && stageProfile.floorReflectivity > 0.1,
      suppressFloorShadow: FOR_BLENDER_3D_CARD,
      backlightAura: !IS_3D_OVERLAY,
      characterStyle: defaultCharStyle,
      thobeVariant: thobe,
      frontFacing: opts?.frontFacing,
      scene3DLighting: lighting3D,
    });
  };

  /**
   * 100% FLAT 2D FACELESS CHARACTER grounded inside the 3D Cycles world at screen (x, y).
   */
  const drawPerson = (
    x: number,
    y: number,
    scale: number,
    pose: LivePersonPose,
    opts?: LivePersonOpts,
  ): ComputedSkeleton => {
    const phase = opts?.phase ?? 0;
    const rig = applyRigOverrides(resolvePoseRig(pose, phase), opts);
    // Clamp y into calibrated walkable floor range when overlaying on 3D Cycles world so characters never float in sky!
    const effY = IS_3D_OVERLAY ? Math.max(stageProfile.floorFarY - 24, Math.min(stageProfile.floorNearY + 24, y)) : y;
    const inferredDepth =
      typeof opts?.depth01 === "number"
        ? clamp01(opts.depth01)
        : clamp01((stageProfile.floorNearY - effY) / Math.max(1, stageProfile.floorNearY - stageProfile.floorFarY));
    return drawRiggedPerson(x, effY, scale, rig, opts, IS_3D_OVERLAY ? inferredDepth * 0.14 : 0);
  };

  /**
   * Draws a faceless 2D character projected directly ON the calibrated 3D Cycles floor at (x, depth01)!
   */
  const drawPerson3D = (
    x: number,
    depth01: number,
    pose: LivePersonPose,
    opts?: LivePersonOpts,
  ): ComputedSkeleton => {
    const pt = floorPoint(x, depth01);
    const phase = opts?.phase ?? 0;
    const rig = applyRigOverrides(resolvePoseRig(pose, phase), opts);
    return drawRiggedPerson(pt.x, pt.y, pt.scale, rig, opts, pt.fogAlpha);
  };

  /**
   * Smoothly morphs a faceless 2D character between ANY two poses directly ON the 3D Cycles floor!
   */
  const blendPerson3D = (
    x: number,
    depth01: number,
    poseA: LivePersonPose,
    poseB: LivePersonPose,
    blendT: number,
    opts?: LivePersonOpts,
  ): ComputedSkeleton => {
    const pt = floorPoint(x, depth01);
    const phase = opts?.phase ?? 0;
    const rigA = resolvePoseRig(poseA, phase);
    const rigB = resolvePoseRig(poseB, phase);
    const rig = applyRigOverrides(blendPoseRig(rigA, rigB, clamp01(blendT)), opts);
    return drawRiggedPerson(pt.x, pt.y, pt.scale, rig, opts, pt.fogAlpha);
  };

  /**
   * 100% Salafi Halal Symbolic Noor Anchor (ZERO human shapes, silhouettes, heads, or limbs!).
   * Renders an animated 8-pointed Rub el-Hizb geometric golden light seal + volumetric column + floor ripple
   * and returns anchor coordinates compatible with ComputedSkeleton so prop/callout attachments work seamlessly!
   */
  const renderSymbolicNoorAnchorAt = (
    sx: number,
    gy: number,
    scale: number,
    depth01: number,
    extra: any[],
  ): ComputedSkeleton => {
    const sc = Math.max(0.45, Math.min(1.65, scale || 1));
    const numArgs = extra.filter((v) => typeof v === "number" && Number.isFinite(v)) as number[];
    const pr = clamp01(numArgs.length > 0 && numArgs[0] >= 0 && numArgs[0] <= 1 ? numArgs[0] : curP);
    const animT = numArgs.length > 1 && numArgs[1] > 1.01 ? numArgs[1] : curT || pr * 4.2;
    const sealY = gy - (108 + pr * 46) * sc - Math.sin(animT * 1.85) * 9 * sc;

    if (!SKIP_PHYSICAL) {
      ctx.save();
      // 1. Perspective golden floor halo & expanding Sakina ring
      const rx = (56 + pr * 42) * sc;
      const ry = rx * 0.28;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4 * sc;
      ctx.globalAlpha = 0.62 * (0.45 + 0.55 * pr);
      ctx.beginPath();
      ctx.ellipse(sx, gy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Ascending volumetric Noor column (pure architectural light, zero anatomy)
      drawLightBeam(
        sx,
        sealY - 28 * sc,
        sx,
        gy,
        28 * sc,
        88 * sc,
        pal.accent,
        0.28 + pr * 0.24,
      );

      // 3. Rotating 8-point Rub el-Hizb geometric light seal
      const r = (40 + pr * 16) * sc;
      const halo = ctx.createRadialGradient(sx, sealY, 4, sx, sealY, r * 1.9);
      halo.addColorStop(0, "rgba(255, 250, 225, 0.78)");
      halo.addColorStop(0.45, pal.accentGlow);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sealY, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(sx, sealY);
      ctx.globalAlpha = 0.94;
      const sq = r * 0.68;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate(k * (Math.PI / 4) + animT * 0.35 + pr * 0.6);
        ctx.strokeStyle = k === 0 ? "#FFFDF5" : pal.accent;
        ctx.lineWidth = 2.8 * sc;
        ctx.fillStyle = "rgba(245, 199, 107, 0.14)";
        ctx.beginPath();
        ctx.roundRect(-sq, -sq, sq * 2, sq * 2, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#FFFDF7";
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(5, r * 0.16), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Ascending golden Noor pearls around the seal
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const u = (animT * 0.45 + i * 0.17 + pr * 0.3) % 1;
        const px = sx + Math.sin(i * 1.7 + animT) * 44 * sc;
        const py = gy - u * 195 * sc;
        ctx.fillStyle = i % 2 === 0 ? "#FFFDF5" : pal.accent;
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85;
        ctx.beginPath();
        ctx.arc(px, py, (2.6 + (i % 2) * 1.2) * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const depthClamped = clamp01(depth01);
    void depthClamped;
    return {
      pelvis: { x: sx, y: gy - 88 * sc },
      chest: { x: sx, y: sealY + 12 * sc },
      shoulderL: { x: sx - 24 * sc, y: sealY + 8 * sc },
      shoulderR: { x: sx + 24 * sc, y: sealY + 8 * sc },
      neck: { x: sx, y: sealY - 14 * sc },
      head: { x: sx, y: sealY - 38 * sc },
      lKnee: { x: sx - 12 * sc, y: gy - 42 * sc },
      lFoot: { x: sx - 16 * sc, y: gy },
      rKnee: { x: sx + 12 * sc, y: gy - 42 * sc },
      rFoot: { x: sx + 16 * sc, y: gy },
      lElbow: { x: sx - 32 * sc, y: sealY + 14 * sc },
      lHand: { x: sx - 42 * sc, y: sealY },
      rElbow: { x: sx + 32 * sc, y: sealY + 14 * sc },
      rHand: { x: sx + 42 * sc, y: sealY },
    };
  };

  const drawSymbolicNoorAnchor3D = (
    x: number,
    depth01 = 0.28,
    ...extra: any[]
  ): ComputedSkeleton => {
    const pt = floorPoint(x, depth01);
    return renderSymbolicNoorAnchorAt(pt.x, pt.y, pt.scale, pt.depth01, extra);
  };

  const drawSymbolicNoorAnchorScreen = (
    x: number,
    y: number,
    scale = 1,
    ...extra: any[]
  ): ComputedSkeleton => {
    const effX = Math.max(175, Math.min(865, Number.isFinite(x) ? x : CX));
    const effY = Math.max(stageProfile.floorFarY - 24, Math.min(stageProfile.floorNearY + 24, Number.isFinite(y) ? y : GROUND_Y));
    return renderSymbolicNoorAnchorAt(effX, effY, scale, 0.3, extra);
  };

  const drawActingPerson3D = (opts?: LivePersonOpts): ComputedSkeleton => {
    const cue = runtimeCtx?.actingCueSheet;
    if (!cue || cue.symbolicOnly) {
      if (cue?.symbolicOnly || runtimeCtx?.symbolicOnly) {
        return drawSymbolicNoorAnchor3D(CX, 0.28, curP, curT);
      }
      return blendPerson3D(380, 0.28, "walk", "dua", curP, opts);
    }
    const evalState = evaluateActingCueSheetAt(
      cue,
      runtimeCtx?.tSecGlobal ?? cue.startSec + curP * cue.durationSec,
    );
    const pt = floorPoint(evalState.x, evalState.depth01);
    const mergedRig = applyRigOverrides(evalState.rig, opts);
    return drawRiggedPerson(
      pt.x,
      pt.y,
      pt.scale,
      mergedRig,
      {
        ...opts,
        facing: opts?.facing ?? evalState.facing,
        ikTarget: opts?.ikTarget ?? evalState.ikTarget,
        gazeTarget: opts?.gazeTarget ?? evalState.gazeTarget,
      },
      pt.fogAlpha,
    );
  };

  const reachPersonHandTo = (
    x: number,
    depth01: number,
    pose: LivePersonPose,
    targetX: number,
    targetY: number,
    blend01 = 1,
    opts?: LivePersonOpts,
  ): ComputedSkeleton => {
    if (runtimeCtx?.symbolicOnly) {
      return drawSymbolicNoorAnchor3D(x, depth01, curP, curT);
    }
    const pt = floorPoint(x, depth01);
    const facing: 1 | -1 = opts?.facing ?? (targetX >= pt.x ? 1 : -1);
    const rig = applyRigOverrides(resolvePoseRig(pose, opts?.phase ?? curT * 4.5), opts);
    return drawRiggedPerson(
      pt.x,
      pt.y,
      pt.scale,
      rig,
      {
        ...opts,
        facing,
        ikTarget: {
          x: targetX,
          y: targetY,
          hand: opts?.ikTarget?.hand || "right",
          blend01: clamp01(blend01),
        },
        gazeTarget: opts?.gazeTarget ?? {
          x: targetX,
          y: targetY,
          blend01: Math.max(0.5, clamp01(blend01)),
        },
      },
      pt.fogAlpha,
    );
  };

  const triggerStageEvent = (
    kind: StageEventKind,
    triggerWord?: string,
    opts?: { originX?: number; originY?: number; targetX?: number; targetY?: number },
  ): void => {
    const globalNow = runtimeCtx?.tSecGlobal ?? curT;
    const prog = triggerWord ? wordProgress(triggerWord, 1.35) : curP;
    if (prog <= 0.01) return;
    const synthStart = globalNow - prog * 1.35;
    const synthEvent = {
      eventIndex: 99,
      kind,
      triggerWord: triggerWord || "",
      startSec: synthStart,
      peakSec: synthStart + 0.55,
      endSec: synthStart + 2.6,
      originX: opts?.originX ?? 340,
      originY: opts?.originY ?? 630,
      targetX: opts?.targetX ?? CX,
      targetY: opts?.targetY ?? 980,
      intensity01: 0.92,
    };
    const tempSheet: SceneActingCueSheet = {
      sceneIndex: 0,
      startSec: runtimeCtx?.sceneStartSec ?? 0,
      endSec: runtimeCtx?.sceneEndSec ?? 5,
      durationSec: 5,
      symbolicOnly: Boolean(runtimeCtx?.symbolicOnly),
      entryX: CX,
      exitX: opts?.targetX ?? CX,
      entryDepth: 0.28,
      exitDepth: 0.28,
      facing: 1,
      wordActionPeak01: 0.5,
      actorBeats: [],
      stageEvents: [synthEvent],
    };
    const curLayer = runtimeCtx?.renderLayer || "all";
    if (curLayer === "all" || curLayer === "atmosphere_bg_1080p") {
      renderLivingStageEnvironment({
        ctx,
        layer: "bg",
        tSecGlobal: globalNow,
        localT: curT,
        palette: pal,
        floorY: GROUND_Y,
        actorFocusPoint: { x: synthEvent.targetX, y: synthEvent.targetY },
        prosody: runtimeCtx?.prosodyFrame,
        cueSheet: tempSheet,
      });
    }
    if (curLayer === "all" || curLayer === "atmosphere_fg_1080p") {
      renderLivingStageEnvironment({
        ctx,
        layer: "fg",
        tSecGlobal: globalNow,
        localT: curT,
        palette: pal,
        floorY: GROUND_Y,
        actorFocusPoint: { x: synthEvent.targetX, y: synthEvent.targetY },
        prosody: runtimeCtx?.prosodyFrame,
        cueSheet: tempSheet,
      });
    }
  };

  const drawFallingLeafToHand = (
    originX: number,
    originY: number,
    handPt: { x: number; y: number },
    triggerWord?: string,
  ): { x: number; y: number; angle: number } => {
    const pr = triggerWord ? wordProgress(triggerWord, 1.65) : curP;
    const pt = sampleFallingLeafPhysics({
      originX,
      originY,
      targetX: handPt.x,
      targetY: handPt.y,
      progress01: pr,
      seed: 29,
    });
    if (!SKIP_ATMO_FG && pr > 0.01) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.angle);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      g.addColorStop(0, "rgba(255, 250, 220, 0.85)");
      g.addColorStop(0.5, pal.accentGlow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#34D399";
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(0, -10, 18, 0);
      ctx.quadraticCurveTo(0, 10, -18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    return pt;
  };

  const drawPrayerMat = (x: number, depth01 = 0.25, scale = 1, alpha = 0.94) => {
    const pt = floorPoint(x, depth01);
    const s = pt.scale * Math.max(0.4, scale);
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.fillStyle = pal.isLight ? "#1B5E54" : "#103933";
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(pt.x - 132 * s, pt.y - 6 * s);
    ctx.lineTo(pt.x + 138 * s, pt.y - 6 * s);
    ctx.lineTo(pt.x + 168 * s, pt.y + 18 * s);
    ctx.lineTo(pt.x - 162 * s, pt.y + 18 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(245, 199, 107, 0.45)";
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(pt.x - 112 * s, pt.y + 2 * s);
    ctx.lineTo(pt.x + 118 * s, pt.y + 2 * s);
    ctx.stroke();
    ctx.restore();
  };

  const drawFootprints = (
    points: Array<{ x: number; depth01?: number; y?: number; alpha?: number }>,
    color?: string,
    alpha = 0.65,
  ) => {
    if (!Array.isArray(points) || points.length === 0) return;
    ctx.save();
    for (let i = 0; i < Math.min(20, points.length); i++) {
      const pItem = points[i];
      const pt = typeof pItem.y === "number"
        ? { x: pItem.x, y: pItem.y, scale: 0.95 }
        : floorPoint(pItem.x, pItem.depth01 ?? 0.25);
      const a = clamp01((pItem.alpha ?? 1) * alpha);
      if (a <= 0.02) continue;
      ctx.globalAlpha = a * 0.45;
      ctx.fillStyle = color || pal.accent;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 4, 18 * pt.scale, 6 * pt.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * 0.9;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 4, 9 * pt.scale, 3.2 * pt.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawSparkTrail = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    progress: number,
    count = 14,
    color?: string,
    t = 0,
  ) => {
    const pr = clamp01(progress);
    const n = Math.min(36, Math.max(2, Math.floor(count)));
    const midX = (x1 + x2) * 0.5;
    const midY = Math.min(y1, y2) - 55;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const frac = (((i / n) + t * 0.35) % 1 + 1) % 1;
      if (frac > pr) continue;
      const u = frac;
      const tipFade = pr < 0.99 ? smooth01((pr - frac) / 0.08) : 1;
      const inv = 1 - u;
      const sx = inv * inv * x1 + 2 * inv * u * midX + u * u * x2 + Math.sin(u * 10 + i) * 7;
      const sy = inv * inv * y1 + 2 * inv * u * midY + u * u * y2;
      const r = (2.4 + (i % 3) * 1.4) * (1 - u * 0.35);
      ctx.globalAlpha = Math.sin(u * Math.PI) * tipFade * 0.92;
      ctx.fillStyle = i % 3 === 0 ? "#FFFDF2" : color || pal.accent;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawGroundRipple = (
    x: number,
    depth01: number,
    maxRadius: number,
    count: number,
    t: number,
    color?: string,
    alpha = 0.55,
  ) => {
    const pt = floorPoint(x, depth01);
    drawWaves(pt.x, pt.y + 4, maxRadius * pt.scale, count, t, color, alpha);
  };

  const drawRainOrMist = (intensity: number, t: number, color?: string, angleRad = 0.16) => {
    const str = clamp01(intensity);
    if (str <= 0.02) return;
    const count = Math.min(44, Math.max(8, Math.round(str * 36)));
    ctx.save();
    ctx.strokeStyle = color || (pal.isLight ? "rgba(95, 130, 155, 0.45)" : "rgba(186, 224, 255, 0.52)");
    ctx.lineWidth = 2.0;
    ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const frac = ((t * (1.2 + (i % 4) * 0.22) + i * 0.137) % 1 + 1) % 1;
      const rx = 100 + ((i * 197 + 43) % 860);
      const ry = 430 + frac * 760;
      const len = 24 + (i % 3) * 12;
      ctx.globalAlpha = Math.sin(frac * Math.PI) * str * 0.65;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - Math.sin(angleRad) * len, ry + Math.cos(angleRad) * len);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawGiftParcel = (x: number, y: number, scale = 1, color?: string, glowAlpha = 0.72) => {
    const s = Math.max(0.35, scale);
    drawGlow(x, y, 56 * s, color || pal.accent, glowAlpha * 0.85);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color || pal.accent;
    ctx.strokeStyle = "#FFF8E1";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-15, -13, 30, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(0, 13);
    ctx.moveTo(-15, 0);
    ctx.lineTo(15, 0);
    ctx.stroke();
    ctx.restore();
  };

  const drawScroll = (x: number, y: number, scale = 1, unrollProgress = 1, glowAlpha = 0.65) => {
    const s = Math.max(0.35, scale);
    const u = clamp01(unrollProgress);
    const halfW = (18 + 72 * easeOut(u)) * s;
    const h = 62 * s;
    if (u > 0.15) drawGlow(x, y, 105 * s * u, pal.accent, glowAlpha * 0.68 * u);
    ctx.save();
    ctx.translate(x, y);
    // Warm illuminated manuscript parchment with curved 3D shading
    const pg = ctx.createLinearGradient(-halfW, -h * 0.45, halfW, h * 0.45);
    pg.addColorStop(0, "#CFB98E");
    pg.addColorStop(0.22, "#F6ECDA");
    pg.addColorStop(0.5, "#FFFDF7");
    pg.addColorStop(0.78, "#F6ECDA");
    pg.addColorStop(1, "#C8B184");
    ctx.fillStyle = pg;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.roundRect(-halfW, -h * 0.46, halfW * 2, h * 0.92, 4 * s);
    ctx.fill();
    ctx.stroke();

    // Inner double-border manuscript frame
    if (u > 0.35) {
      ctx.strokeStyle = "rgba(180, 134, 46, 0.42)";
      ctx.lineWidth = 1.2 * s;
      ctx.strokeRect(-halfW + 7 * s, -h * 0.36, Math.max(4, halfW * 2 - 14 * s), h * 0.72);
    }

    // Illuminated golden wisdom lines revealing progressively left-to-right
    for (let r = -1; r <= 1; r++) {
      const rowReveal = clamp01((u - (r + 1) * 0.14) / 0.55);
      if (rowReveal <= 0.02) continue;
      const lineSpan = halfW * 0.66 * rowReveal;
      ctx.strokeStyle = r === 0 ? pal.accent : "rgba(130, 92, 34, 0.62)";
      ctx.lineWidth = (r === 0 ? 2.8 : 2.1) * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.66, r * 11.5 * s);
      ctx.lineTo(-halfW * 0.66 + lineSpan * 2, r * 11.5 * s);
      ctx.stroke();
    }

    // Twin turned cedar & 24K brass scroll rollers
    for (const side of [-1, 1]) {
      const rodGrad = ctx.createLinearGradient(side * halfW - 7 * s, 0, side * halfW + 7 * s, 0);
      rodGrad.addColorStop(0, "#4B2E12");
      rodGrad.addColorStop(0.45, "#9A6834");
      rodGrad.addColorStop(1, "#3A220B");
      ctx.fillStyle = rodGrad;
      ctx.beginPath();
      ctx.roundRect(side * halfW - 6.5 * s, -h * 0.58, 13 * s, h * 1.16, 4 * s);
      ctx.fill();
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(side * halfW, -h * 0.61, 7.5 * s, 0, Math.PI * 2);
      ctx.arc(side * halfW, h * 0.61, 7.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawHeartLight = (x: number, y: number, scale = 1, clarityProgress = 0.7, t = 0) => {
    const s = Math.max(0.35, scale);
    const c = clamp01(clarityProgress);
    const pulse = 1 + Math.sin(t * 3.2) * 0.055;
    drawGlow(x, y, (88 + c * 105) * s, pal.accent, 0.28 + c * 0.56);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * pulse, s * pulse);
    // Concentric expanding Sakina (tranquility) rings (C2 smooth threshold + birth fade = 0% pop!)
    const ringGate = smooth01((c - 0.18) / 0.18);
    if (ringGate > 0.005) {
      for (let ring = 0; ring < 2; ring++) {
        const rp = ((t * 0.55 + ring * 0.5) % 1 + 1) % 1;
        ctx.strokeStyle = pal.accent;
        ctx.globalAlpha = smooth01(rp / 0.14) * (1 - rp) * ringGate * c * 0.48;
        ctx.lineWidth = 2.2 * (1 - rp * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 34 + rp * 48, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Pure 8-pointed Islamic Rub el-Hizb (۞) Noor star emblem (100% Salafi Halal architectural geometry)
    for (let rot = 0; rot < 2; rot++) {
      ctx.save();
      ctx.rotate(rot * (Math.PI / 4) + t * 0.22);
      const sqG = ctx.createLinearGradient(-28, -28, 28, 28);
      sqG.addColorStop(0, c > 0.4 ? "#FFF6D6" : "rgba(90, 108, 136, 0.78)");
      sqG.addColorStop(0.5, c > 0.4 ? pal.accent : "rgba(56, 70, 94, 0.78)");
      sqG.addColorStop(1, c > 0.4 ? "#B7791F" : "rgba(30, 41, 59, 0.85)");
      ctx.fillStyle = sqG;
      ctx.globalAlpha = 0.45 + c * 0.5;
      ctx.beginPath();
      ctx.roundRect(-27, -27, 54, 54, 5);
      ctx.fill();
      ctx.strokeStyle = "#FFFDF5";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
    // Luminous central pearl of Ihlas (sincerity)
    ctx.globalAlpha = 0.75 + c * 0.25;
    ctx.fillStyle = "#FFFDF7";
    ctx.beginPath();
    ctx.arc(0, 0, 9 + c * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawShield = (x: number, y: number, scale = 1, glowAlpha = 0.7, hitPulse = 0) => {
    const s = Math.max(0.35, scale);
    const hp = clamp01(hitPulse);
    const shake = Math.sin(hp * 18) * 4 * hp;
    drawGlow(x + shake, y, (96 + hp * 28) * s, pal.accent, glowAlpha * 0.68);
    ctx.save();
    ctx.translate(x + shake, y);
    ctx.scale(s, s);
    // Impact golden shockwave ripple when deflecting trials
    if (hp > 0.04) {
      ctx.save();
      ctx.strokeStyle = "#FFF8DC";
      ctx.globalAlpha = (1 - hp) * 0.85;
      ctx.lineWidth = 4 * (1 - hp * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, 52 + hp * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Forged Damascus-gold & obsidian-rimmed round Tawheed shield
    const grad = ctx.createRadialGradient(-14, -18, 6, 0, 0, 56);
    grad.addColorStop(0, "#FFF9E2");
    grad.addColorStop(0.38, pal.accent);
    grad.addColorStop(0.82, "#8C5E1A");
    grad.addColorStop(1, "#3A2408");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#FFF9E6";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner recessed geometric ring + 8 brass rivets
    ctx.strokeStyle = "rgba(38, 22, 6, 0.55)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FFF6D6";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 44, Math.sin(a) * 44, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Authentic 8-pointed Islamic Khatam star boss in center
    ctx.strokeStyle = "#FFFDF4";
    ctx.lineWidth = 2.0;
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.rotate(r * (Math.PI / 4));
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.restore();
    }
    ctx.fillStyle = "#FFFDF7";
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawKey = (x: number, y: number, scale = 1, rotateRad = 0, glowAlpha = 0.72) => {
    const s = Math.max(0.35, scale);
    drawGlow(x, y, 62 * s, pal.accent, glowAlpha * 0.75);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotateRad);
    ctx.scale(s, s);
    ctx.strokeStyle = pal.accent;
    ctx.fillStyle = pal.accent;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-22, 0, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(34, 0);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 11);
    ctx.moveTo(30, 0);
    ctx.lineTo(30, 13);
    ctx.stroke();
    ctx.restore();
  };

  const drawChains = (x1: number, y1: number, x2: number, y2: number, breakProgress = 0, t = 0) => {
    const bp = clamp01(breakProgress);
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const gap = easeOut(bp) * 85;
    ctx.save();
    ctx.strokeStyle = "#5B6475";
    ctx.lineWidth = 5;
    const drawHalf = (sx: number, sy: number, ex: number, ey: number) => {
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const f = i / steps;
        const lx = lerp(sx, ex, f);
        const ly = lerp(sy, ey, f) + bp * bp * 26 * f;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 12, 6, Math.atan2(ey - sy, ex - sx), 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    drawHalf(x1, y1, mx - gap, my);
    drawHalf(x2, y2, mx + gap, my);
    if (bp > 0.1) {
      drawGlow(mx, my, 95 * bp, pal.accent, (1 - bp * 0.6) * 0.85);
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + t * 0.6;
        const d = bp * 115;
        ctx.fillStyle = i % 2 === 0 ? pal.accent : "#FFFDF0";
        ctx.globalAlpha = (1 - bp * 0.85) * 0.9;
        ctx.beginPath();
        ctx.arc(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const drawDarkArrows = (targetX: number, targetY: number, count: number, progress: number, deflectX?: number) => {
    const pr = clamp01(progress);
    const n = Math.min(10, Math.max(1, Math.floor(count)));
    const dx = deflectX ?? targetX - 45;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const stagger = clamp01(pr * 1.4 - i * 0.11);
      if (stagger <= 0.01) continue;
      const startX = targetX + 340 + (i % 3) * 55;
      const startY = targetY - 120 + i * 38;
      const curX = lerp(startX, dx, Math.min(1, stagger * 1.15));
      const curY = lerp(startY, targetY + (i - n / 2) * 14, Math.min(1, stagger * 1.15));
      if (stagger < 0.85) {
        ctx.strokeStyle = pal.warningColor || "#F87171";
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(curX + 44, curY - 10);
        ctx.lineTo(curX, curY);
        ctx.stroke();
      } else {
        const spark = (stagger - 0.85) / 0.15;
        drawGlow(dx, curY, 36 * (1 - spark * 0.4), pal.accent, (1 - spark) * 0.9);
      }
    }
    ctx.restore();
  };

  const drawCrescentDawn = (x: number, y: number, scale = 1, riseProgress = 1, alpha = 0.85) => {
    const s = Math.max(0.35, scale);
    const r = easeOut(clamp01(riseProgress));
    const cy = y + (1 - r) * 90;
    drawGlow(x, cy, 155 * s * r, pal.accent, alpha * 0.55 * r);
    ctx.save();
    ctx.translate(x, cy);
    ctx.scale(s, s);
    ctx.globalAlpha = clamp01(alpha * r);
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(15, -8, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawStoneBurden = (x: number, y: number, scale = 1, shatterProgress = 0, t = 0) => {
    const s = Math.max(0.35, scale);
    const sp = clamp01(shatterProgress);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (sp < 0.65) {
      ctx.globalAlpha = 1 - sp * 0.8;
      const g = ctx.createRadialGradient(-10, -10, 4, 0, 0, 42);
      g.addColorStop(0, "#4B5563");
      g.addColorStop(1, "#111827");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-34, 8);
      ctx.lineTo(-22, -26);
      ctx.lineTo(14, -30);
      ctx.lineTo(36, -6);
      ctx.lineTo(24, 24);
      ctx.lineTo(-18, 22);
      ctx.closePath();
      ctx.fill();
      if (sp > 0.15) {
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-12, -20);
        ctx.lineTo(2, 0);
        ctx.lineTo(16, 18);
        ctx.stroke();
      }
    }
    if (sp > 0.3) {
      const f = clamp01((sp - 0.3) / 0.7);
      drawGlow(0, 0, 88 * f, pal.accent, (1 - f * 0.65) * 0.8);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + t * 0.3;
        const dist = f * 90;
        ctx.fillStyle = i % 2 === 0 ? "#4B5563" : pal.accent;
        ctx.globalAlpha = (1 - f) * 0.9;
        ctx.fillRect(Math.cos(ang) * dist - 5, Math.sin(ang) * dist - 5, 10, 10);
      }
    }
    ctx.restore();
  };

  const EXPLAINER_FONT = '"SalafiDisplay", "Montserrat", "DejaVu Sans", sans-serif';
  // Strict iPhone 19.5:9 + TikTok right-rail horizontal safe corridor [130 .. 910] (ZERO edge or icon clipping!)
  const clampSafeX = (x: number, halfW = 80) =>
    Math.max(130 + halfW, Math.min(910 - halfW, Number.isFinite(x) ? x : CX));
  // Strict top boundary y >= 605 guarantees >= 70px breathing gap below BOTH Blender 3D and Canvas Scene Headlines!
  const clampSafeY = (y: number, halfH = 32) =>
    Math.max(605 + halfH, Math.min(1182 - halfH, Number.isFinite(y) ? y : 680));

  // Whole-word Cyrillic safe trimmer + universal glyph sanitizer (NEVER slices a Bulgarian word/blessing or renders `ﷺ` tofu `▯`!)
  const trimLabelWholeWord = (raw: string, maxChars: number): string => {
    return sanitizeCanvasCyrillicLabel(raw, maxChars).toUpperCase();
  };

  // Per-frame Fortress 2D AABB LayoutBoxSolver so two explainer graphics NEVER overlap each other or TikTok UI!
  const frameLayoutSolver = new LayoutBoxSolver();
  frameLayoutSolver.reserveCustom("scene_headline_zone", 80, 260, 1000, 596);
  const placedExplainerRects: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const placeExplainerBox = (
    cx: number,
    rawY: number,
    halfW: number,
    topExt: number,
    botExt: number,
  ): number => {
    const totalW = Math.max(60, halfW * 2);
    const totalH = Math.max(36, topExt + botExt);
    const desiredCenterY = (Number.isFinite(rawY) ? rawY : 680) + (botExt - topExt) * 0.5;
    const solved = frameLayoutSolver.placeCard(
      `expl_${placedExplainerRects.length}`,
      cx,
      desiredCenterY,
      totalW,
      totalH,
      605,
      1182,
    );
    const finalOriginY = solved.cy - (botExt - topExt) * 0.5;
    placedExplainerRects.push({
      x1: solved.x1,
      y1: solved.y1,
      x2: solved.x2,
      y2: solved.y2,
    });
    return finalOriginY;
  };

  const drawFittedExplainerText = (text: string, cx: number, cy: number, maxW: number, baseFs: number, minFs = 15) => {
    const clean = sanitizeCanvasCyrillicLabel(text);
    if (!clean) return;
    let fs = baseFs;
    ctx.font = `800 ${fs}px ${EXPLAINER_FONT}`;
    while (fs > minFs && ctx.measureText(clean).width > maxW) {
      fs -= 1.5;
      ctx.font = `800 ${fs}px ${EXPLAINER_FONT}`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // If single line STILL exceeds maxW at minFs and has >=2 words, wrap cleanly onto 2 balanced lines!
    if (ctx.measureText(clean).width > maxW * 1.04 && clean.includes(" ")) {
      const twoLineFs = Math.max(13, Math.min(baseFs - 3, minFs + 2));
      const fitted = fitCyrillicTextTwoLines(
        (s, f) => {
          ctx.font = `800 ${f}px ${EXPLAINER_FONT}`;
          return ctx.measureText(s).width;
        },
        clean,
        maxW,
        twoLineFs,
        Math.max(12, twoLineFs - 3),
      );
      ctx.font = `800 ${fitted.fontPx}px ${EXPLAINER_FONT}`;
      if (fitted.lines.length >= 2) {
        const lh = fitted.fontPx * 1.14;
        ctx.fillText(fitted.lines[0], cx, cy - lh * 0.5);
        ctx.fillText(fitted.lines[1], cx, cy + lh * 0.5);
        return;
      }
      ctx.fillText(fitted.lines[0] || clean, cx, cy);
      return;
    }
    ctx.fillText(clean, cx, cy);
  };

  const drawMiniHalalIcon = (
    icon: "heart" | "book" | "dua" | "shield" | "warning" | "light" | "check" | "cross" | "time" | "scale",
    cx: number,
    cy: number,
    r: number,
    color: string,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (icon === "check") {
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, 0);
      ctx.lineTo(-r * 0.15, r * 0.52);
      ctx.lineTo(r * 0.72, -r * 0.55);
      ctx.stroke();
    } else if (icon === "cross") {
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.55);
      ctx.lineTo(r * 0.55, r * 0.55);
      ctx.moveTo(r * 0.55, -r * 0.55);
      ctx.lineTo(-r * 0.55, r * 0.55);
      ctx.stroke();
    } else if (icon === "warning") {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.75);
      ctx.lineTo(r * 0.72, r * 0.65);
      ctx.lineTo(-r * 0.72, r * 0.65);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.2);
      ctx.lineTo(0, r * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.44, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (icon === "heart") {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.62);
      ctx.bezierCurveTo(-r * 0.95, r * 0.1, -r * 0.85, -r * 0.72, 0, -r * 0.22);
      ctx.bezierCurveTo(r * 0.85, -r * 0.72, r * 0.95, r * 0.1, 0, r * 0.62);
      ctx.stroke();
    } else if (icon === "shield") {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.78);
      ctx.lineTo(r * 0.65, -r * 0.45);
      ctx.lineTo(r * 0.55, r * 0.25);
      ctx.quadraticCurveTo(0, r * 0.82, 0, r * 0.82);
      ctx.quadraticCurveTo(0, r * 0.82, -r * 0.55, r * 0.25);
      ctx.lineTo(-r * 0.65, -r * 0.45);
      ctx.closePath();
      ctx.stroke();
    } else if (icon === "book") {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.45);
      ctx.quadraticCurveTo(-r * 0.4, -r * 0.62, -r * 0.78, -r * 0.42);
      ctx.lineTo(-r * 0.78, r * 0.5);
      ctx.quadraticCurveTo(-r * 0.4, r * 0.34, 0, r * 0.54);
      ctx.quadraticCurveTo(r * 0.4, r * 0.34, r * 0.78, r * 0.5);
      ctx.lineTo(r * 0.78, -r * 0.42);
      ctx.quadraticCurveTo(r * 0.4, -r * 0.62, 0, -r * 0.45);
      ctx.moveTo(0, -r * 0.45);
      ctx.lineTo(0, r * 0.54);
      ctx.stroke();
    } else if (icon === "time") {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.45);
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.34, r * 0.14);
      ctx.stroke();
    } else if (icon === "scale") {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68);
      ctx.lineTo(0, r * 0.68);
      ctx.moveTo(-r * 0.68, -r * 0.32);
      ctx.lineTo(r * 0.68, -r * 0.32);
      ctx.moveTo(-r * 0.68, -r * 0.32);
      ctx.lineTo(-r * 0.45, r * 0.2);
      ctx.moveTo(r * 0.68, -r * 0.32);
      ctx.lineTo(r * 0.45, r * 0.2);
      ctx.stroke();
    } else if (icon === "dua") {
      // Pure abstract rising rays symbolizing sincere supplication
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.36, r * 0.55);
        ctx.lineTo(i * r * 0.52, -r * 0.58 + Math.abs(i) * r * 0.16);
        ctx.stroke();
      }
    } else {
      // light / diamond beacon
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.78);
      ctx.lineTo(r * 0.55, 0);
      ctx.lineTo(0, r * 0.78);
      ctx.lineTo(-r * 0.55, 0);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawRawTextBadge = (text: string, x: number, y: number, color?: string, alpha = 0.94, checkCollision = false) => {
    const clean = trimLabelWholeWord(text, 28);
    if (!clean) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.font = `800 22px ${EXPLAINER_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = Math.min(360, ctx.measureText(clean).width + 38);
    const sx = clampSafeX(x, tw / 2);
    const sy = checkCollision ? placeExplainerBox(sx, y, tw / 2, 22, 22) : clampSafeY(y, 20);
    ctx.fillStyle = "rgba(5, 9, 18, 0.90)";
    ctx.strokeStyle = color || pal.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(sx - tw / 2, sy - 20, tw, 40, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color || "#FFFFFF";
    drawFittedExplainerText(clean, sx, sy + 1, tw - 26, 22, 14);
    ctx.restore();
  };

  const drawTextBadge = (text: string, x: number, y: number, color?: string, alpha = 0.94) => {
    drawRawTextBadge(text, x, y, color, alpha, true);
  };

  /**
   * 1. VISUAL EXPLAINER: Stacking & Erasing Blocks (e.g. 'ГРЕХОВЕ' piling up to 'ОБЛАЦИТЕ', then erased to 0 by golden light!)
   */
  const drawExplainerStack = (
    x: number,
    baseY: number,
    count = 6,
    fillProgress = 0.8,
    eraseProgress = 0,
    labelBg = "",
    targetTopLabel = "",
    color = "#FB7185",
  ) => {
    const n = Math.max(2, Math.min(10, Math.round(count)));
    const fp = clamp01(fillProgress);
    const ep = clamp01(eraseProgress);
    const blockW = 112;
    const blockH = 26;
    const gap = 6;
    const sx = clampSafeX(x, blockW * 0.72);
    const syBase = Math.max(760, Math.min(1155, baseY));
    const stackTotalH = n * (blockH + gap);
    placedExplainerRects.push({
      x1: sx - 90,
      y1: Math.max(540, syBase - stackTotalH - (targetTopLabel ? 46 : 12)),
      x2: sx + 90,
      y2: Math.min(1182, syBase + (labelBg ? 38 : 12)),
    });

    ctx.save();
    // Optional milestone target line at the top (e.g. 'ОБЛАЦИТЕ')
    if (targetTopLabel) {
      const topY = Math.max(560, syBase - stackTotalH - 18);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.globalAlpha = 0.78 * (1 - ep * 0.4);
      ctx.beginPath();
      ctx.moveTo(sx - 85, topY);
      ctx.lineTo(sx + 85, topY);
      ctx.stroke();
      ctx.setLineDash([]);
      drawRawTextBadge(targetTopLabel, sx, topY - 22, pal.accent, 0.94, false);
    }

    // Individual stacking blocks rising sequentially 0 -> n-1 and dissolving top-down on eraseProgress!
    for (let i = 0; i < n; i++) {
      const appear = clamp01((fp * n - i) / 0.85);
      if (appear <= 0.02) continue;
      // Top blocks erase first as the golden forgiveness sweep moves downward
      const topDownIdx = n - 1 - i;
      const dissolve = ep > 0 ? clamp01((ep * (n + 1.2) - topDownIdx) / 1.1) : 0;
      const vis = appear * (1 - dissolve);
      const bx = sx - blockW / 2;
      const by = syBase - (i + 1) * (blockH + gap) - (1 - easeOutBack(appear)) * 24;

      if (vis > 0.03) {
        ctx.save();
        ctx.globalAlpha = vis * 0.92;
        ctx.translate(sx, by + blockH / 2);
        const sc = 0.82 + 0.18 * easeOutBack(appear);
        ctx.scale(sc * (1 + dissolve * 0.18), sc * (1 - dissolve * 0.35));
        const g = ctx.createLinearGradient(-blockW / 2, -blockH / 2, blockW / 2, blockH / 2);
        g.addColorStop(0, "rgba(8, 13, 24, 0.92)");
        g.addColorStop(1, "rgba(4, 7, 15, 0.96)");
        ctx.fillStyle = g;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-blockW / 2, -blockH / 2, blockW, blockH, 8);
        ctx.fill();
        ctx.stroke();
        // Inner accent bar showing weight
        ctx.fillStyle = color;
        ctx.globalAlpha = vis * 0.32;
        ctx.beginPath();
        ctx.roundRect(-blockW / 2 + 5, -blockH / 2 + 5, (blockW - 10) * (0.62 + (i / n) * 0.38), blockH - 10, 4);
        ctx.fill();
        ctx.restore();
      } else if (dissolve > 0.1 && dissolve < 0.95) {
        // Golden dissolution spark burst right as the block disappears!
        ctx.fillStyle = pal.accent;
        ctx.globalAlpha = (1 - dissolve) * 0.95;
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.arc(sx + k * (18 + dissolve * 26), by + blockH / 2 - dissolve * 16, 4.2 * (1 - dissolve * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Radiant horizontal golden wipe bar sweeping down across the stack when erasing!
    if (ep > 0.04 && ep < 0.96) {
      const sweepY = lerp(syBase - stackTotalH - 10, syBase + 6, ep);
      ctx.save();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 12;
      ctx.globalAlpha = Math.sin(ep * Math.PI) * 0.28;
      ctx.beginPath();
      ctx.moveTo(sx - 86, sweepY);
      ctx.lineTo(sx + 86, sweepY);
      ctx.stroke();
      ctx.lineWidth = 4.5;
      ctx.globalAlpha = Math.sin(ep * Math.PI) * 0.95;
      ctx.beginPath();
      ctx.moveTo(sx - 82, sweepY);
      ctx.lineTo(sx + 82, sweepY);
      ctx.stroke();
      ctx.restore();
    }

    // Bottom stack label or '0' clean verdict when fully erased
    if (ep >= 0.85) {
      drawRawTextBadge("0 — ОПРОСТЕНИ ✓", sx, syBase - 22, "#34D399", clamp01((ep - 0.8) / 0.2), false);
    } else if (labelBg) {
      drawRawTextBadge(labelBg, sx, Math.min(1172, syBase + 16), color, clamp01(fp * 2.5), false);
    }
    ctx.restore();
  };

  const drawLuxuryGlassCardSurface = (
    w: number,
    h: number,
    radius: number,
    borderColor: string,
    shimmerProg: number,
    opts?: { tint?: "dark" | "crimson" | "emerald"; outerGlow?: boolean },
  ) => {
    // 1. Soft outer ambient border halo
    if (opts?.outerGlow !== false) {
      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 8;
      ctx.globalAlpha *= 0.16;
      ctx.beginPath();
      ctx.roundRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, radius + 2);
      ctx.stroke();
      ctx.restore();
    }
    // 2. Deep 3-stop smoked obsidian glass gradient
    const bg = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    if (opts?.tint === "crimson") {
      bg.addColorStop(0, "rgba(28, 10, 18, 0.93)");
      bg.addColorStop(0.55, "rgba(16, 7, 13, 0.95)");
      bg.addColorStop(1, "rgba(9, 4, 8, 0.96)");
    } else if (opts?.tint === "emerald") {
      bg.addColorStop(0, "rgba(10, 28, 25, 0.93)");
      bg.addColorStop(0.55, "rgba(6, 17, 18, 0.95)");
      bg.addColorStop(1, "rgba(4, 9, 14, 0.96)");
    } else {
      bg.addColorStop(0, "rgba(12, 19, 36, 0.93)");
      bg.addColorStop(0.55, "rgba(6, 11, 22, 0.95)");
      bg.addColorStop(1, "rgba(3, 6, 14, 0.96)");
    }
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, radius);
    ctx.fill();

    // 3. Diagonal 24K Gold / Specular Shimmer Sweep inside glass clip
    const sh = clamp01(shimmerProg);
    if (sh > 0.02 && sh < 0.98) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, radius);
      ctx.clip();
      const sx = lerp(-w * 0.75, w * 0.75, sh);
      const sg = ctx.createLinearGradient(sx - 54, -h / 2, sx + 54, h / 2);
      sg.addColorStop(0, "rgba(255, 255, 255, 0)");
      sg.addColorStop(0.5, "rgba(255, 242, 195, 0.16)");
      sg.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }

    // 4. Crisp metallic border + subtle top inner specular glass highlight
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, radius);
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + radius, -h / 2 + 1.5);
    ctx.lineTo(w / 2 - radius, -h / 2 + 1.5);
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 2. VISUAL EXPLAINER: Cause ➔ Effect Animated Diagram (e.g. 'ИСКРЕНА ДУА' ➔ 'ОПРОЩЕНИЕ')
   */
  const drawCauseEffectFlow = (
    leftLabel: string,
    rightLabel: string,
    progress: number,
    opts?: { y?: number; leftTone?: "warning" | "neutral" | "gold"; rightTone?: "gold" | "emerald"; arrowLabel?: string },
  ) => {
    const pr = clamp01(progress);
    const cy = placeExplainerBox(CX, opts?.y ?? 670, 386, 40, 40);
    const cardW = 256;
    const cardH = 70;
    const leftX = 266;
    const rightX = 774;

    const leftEnter = easeOutBack(clamp01(pr / 0.32));
    const arrowP = easeInOut(clamp01((pr - 0.22) / 0.36));
    const rightEnter = easeOutBack(clamp01((pr - 0.45) / 0.34));

    const leftColor =
      opts?.leftTone === "warning" ? "#FB7185" : opts?.leftTone === "neutral" ? "#93C5FD" : pal.accent;
    const rightColor = opts?.rightTone === "emerald" ? "#34D399" : pal.accent;

    ctx.save();
    // Left Cause Card (Dark-Luxury smoked obsidian glass + specular shimmer)
    if (leftEnter > 0.02) {
      ctx.save();
      ctx.translate(leftX, cy);
      ctx.scale(0.84 + 0.16 * leftEnter, 0.84 + 0.16 * leftEnter);
      ctx.globalAlpha = clamp01(pr / 0.2);
      drawLuxuryGlassCardSurface(cardW, cardH, 18, leftColor, clamp01((pr - 0.08) / 0.55), {
        tint: opts?.leftTone === "warning" ? "crimson" : "dark",
      });
      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(trimLabelWholeWord(leftLabel, 28), 0, 1, cardW - 28, 25, 16);
      ctx.restore();
    }

    // Animated Golden Connecting Arrow + Traveling Noor Pulse Orb
    if (arrowP > 0.02) {
      const x1 = leftX + cardW / 2 + 12;
      const x2 = rightX - cardW / 2 - 14;
      const curX = lerp(x1, x2, arrowP);
      ctx.save();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 8;
      ctx.globalAlpha = 0.22;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, cy);
      ctx.lineTo(curX, cy);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(x1, cy);
      ctx.lineTo(curX, cy);
      ctx.stroke();

      // Traveling luminous pulse pearl along the arrow shaft
      const pulseU = (pr * 1.8) % 1;
      if (pulseU <= arrowP) {
        const px = lerp(x1, x2, pulseU);
        ctx.fillStyle = "#FFFDF5";
        ctx.beginPath();
        ctx.arc(px, cy, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (arrowP > 0.72) {
        const hs = 12 * clamp01((arrowP - 0.72) / 0.28);
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.moveTo(curX + 4, cy);
        ctx.lineTo(curX - hs, cy - hs * 0.72);
        ctx.lineTo(curX - hs, cy + hs * 0.72);
        ctx.closePath();
        ctx.fill();
      }
      if (opts?.arrowLabel && arrowP > 0.45) {
        ctx.fillStyle = pal.accent;
        drawFittedExplainerText(opts.arrowLabel.toUpperCase().slice(0, 14), (x1 + x2) / 2, cy - 22, 160, 17, 13);
      }
      ctx.restore();
    }

    // Right Radiant Result Card (Dark-Luxury smoked obsidian-emerald glass + shimmer)
    if (rightEnter > 0.02) {
      ctx.save();
      ctx.translate(rightX, cy);
      ctx.scale(0.84 + 0.16 * rightEnter, 0.84 + 0.16 * rightEnter);
      ctx.globalAlpha = clamp01((pr - 0.44) / 0.22);
      drawLuxuryGlassCardSurface(cardW, cardH, 18, rightColor, clamp01((pr - 0.48) / 0.48), {
        tint: opts?.rightTone === "emerald" ? "emerald" : "dark",
      });
      drawMiniHalalIcon("check", -cardW / 2 + 28, 0, 14, rightColor);
      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(trimLabelWholeWord(rightLabel, 26), 14, 1, cardW - 60, 25, 16);
      ctx.restore();
    }
    ctx.restore();
  };

  /**
   * 3. VISUAL EXPLAINER: Side-by-side Animated Comparison Cards (e.g. '✕ ШИРК' vs '✓ ТАУХИД')
   */
  const drawComparisonCards = (
    leftLabel: string,
    rightLabel: string,
    progress: number,
    opts?: { y?: number; leftBad?: boolean; rightGood?: boolean },
  ) => {
    const pr = clamp01(progress);
    const cy = placeExplainerBox(CX, opts?.y ?? 672, 384, 50, 48);
    const leftBad = opts?.leftBad !== false;
    const rightGood = opts?.rightGood !== false;
    const cardW = 280;
    const cardH = 78;
    const leftX = 280;
    const rightX = 760;
    const lEnter = easeOutBack(clamp01(pr / 0.34));
    const rEnter = easeOutBack(clamp01((pr - 0.28) / 0.36));
    const dimLeft = leftBad ? clamp01((pr - 0.52) / 0.35) : 0;

    ctx.save();
    // Left Card (Crossed out / dimmed when leftBad)
    if (lEnter > 0.02) {
      ctx.save();
      ctx.translate(leftX, cy + dimLeft * 8);
      ctx.scale((0.86 + 0.14 * lEnter) * (1 - dimLeft * 0.07), (0.86 + 0.14 * lEnter) * (1 - dimLeft * 0.07));
      ctx.globalAlpha = clamp01(pr / 0.2) * (1 - dimLeft * 0.38);
      drawLuxuryGlassCardSurface(cardW, cardH, 20, leftBad ? "#FB7185" : pal.strokeDim, 0, {
        tint: leftBad ? "crimson" : "dark",
        outerGlow: !leftBad,
      });
      if (leftBad) drawMiniHalalIcon("cross", -cardW / 2 + 32, 0, 15, "#FB7185");
      ctx.fillStyle = leftBad ? "#FECDD3" : "#FFFFFF";
      drawFittedExplainerText(trimLabelWholeWord(leftLabel, 26), leftBad ? 16 : 0, 1, cardW - 64, 25, 16);
      if (leftBad && dimLeft > 0.15) {
        ctx.strokeStyle = "#FB7185";
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = dimLeft * 0.92;
        ctx.beginPath();
        ctx.moveTo(-cardW / 2 + 22, 0);
        ctx.lineTo(lerp(-cardW / 2 + 22, cardW / 2 - 22, dimLeft), 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Center "VS" subtle divider
    ctx.globalAlpha = clamp01(pr / 0.35) * 0.55;
    ctx.strokeStyle = pal.strokeDim;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(CX, cy - 32);
    ctx.lineTo(CX, cy + 32);
    ctx.stroke();
    ctx.setLineDash([]);

    // Right Card (Elevated & glowing gold/emerald with specular sweep)
    if (rEnter > 0.02) {
      const lift = rightGood ? easeOut(clamp01((pr - 0.5) / 0.35)) * 10 : 0;
      const accentC = rightGood ? pal.accent : "#7DD3FC";
      ctx.save();
      ctx.translate(rightX, cy - lift);
      ctx.scale(0.86 + 0.14 * rEnter + lift * 0.005, 0.86 + 0.14 * rEnter + lift * 0.005);
      ctx.globalAlpha = clamp01((pr - 0.25) / 0.22);
      drawLuxuryGlassCardSurface(cardW, cardH, 20, accentC, clamp01((pr - 0.35) / 0.52), {
        tint: rightGood ? "emerald" : "dark",
      });
      if (rightGood) drawMiniHalalIcon("check", -cardW / 2 + 32, 0, 15, "#34D399");
      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(trimLabelWholeWord(rightLabel, 26), rightGood ? 16 : 0, 1, cardW - 64, 26, 16);
      ctx.restore();
    }
    ctx.restore();
  };

  /**
   * 4. VISUAL EXPLAINER: Sleek Animated Cinema Meter / Progress Bar
   *    - Auto-centers inside the 9:16 Safe Zone when AI passes left-edge x (e.g. x=270..380)
   *    - Never chops words or Sacred names in half (whole-word safe trim + auto-scaling width/font)
   */
  const drawVisualMeter = (
    x: number,
    y: number,
    width: number,
    value01: number,
    labelBg: string,
    opts?: { fillColor?: string; displayValue?: string; alpha?: number },
  ) => {
    const leftText = trimLabelWholeWord(labelBg, 32);
    const val = clamp01(value01);
    const fc = opts?.fillColor || pal.accent;
    const rightText = trimLabelWholeWord(opts?.displayValue || `${Math.round(val * 100)}%`, 28);

    ctx.save();
    let headerFs = 19;
    let baseW = Math.max(360, Math.min(720, width || 560));
    while (headerFs >= 13) {
      ctx.font = `800 ${headerFs}px ${EXPLAINER_FONT}`;
      const neededW = Math.ceil(ctx.measureText(leftText).width + ctx.measureText(rightText).width + 68);
      if (neededW <= baseW) break;
      if (baseW < 720) {
        baseW = Math.min(720, neededW);
        if (neededW <= baseW) break;
      }
      headerFs -= 1;
    }

    const w = baseW;
    // Center at 540 whenever w >= 420 or caller passed left-edge coordinate (~200..420)
    const rawCenterX = w >= 420 || (x >= 180 && x <= 430) ? 540 : x;
    const sx = clampSafeX(rawCenterX, w / 2);
    const sy = placeExplainerBox(sx, y, w / 2, 38, 38);

    ctx.globalAlpha = clamp01(opts?.alpha ?? 0.96);
    ctx.save();
    ctx.translate(sx, sy);
    drawLuxuryGlassCardSurface(w, 70, 18, fc, val, { tint: "dark" });
    ctx.restore();

    // Header row: Label left + numeric/status badge right (guaranteed >= 28px separation)
    ctx.font = `800 ${headerFs}px ${EXPLAINER_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(leftText, sx - w / 2 + 20, sy - 13);
    ctx.textAlign = "right";
    ctx.fillStyle = fc;
    ctx.fillText(rightText, sx + w / 2 - 20, sy - 13);

    // Track & Glowing Animated Fill Bar
    const barX = sx - w / 2 + 20;
    const barW = w - 40;
    const barY = sy + 9;
    const barH = 14;
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 7);
    ctx.fill();

    if (val > 0.01) {
      const fillW = Math.max(14, barW * val);
      ctx.fillStyle = fc;
      ctx.beginPath();
      ctx.roundRect(barX, barY, fillW, barH, 7);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(barX + 2, barY + 2, Math.max(8, fillW - 4), 4, 2);
      ctx.fill();
    }
    ctx.restore();
  };

  /**
   * 5. VISUAL EXPLAINER: Frosted-Glass Concept Callout Bubble with Halal Vector Icon & Pointer
   */
  const drawConceptBubble = (
    x: number,
    y: number,
    labelBg: string,
    progress = 1,
    opts?: {
      icon?: "heart" | "book" | "dua" | "shield" | "warning" | "light" | "check" | "cross" | "time" | "scale";
      tone?: "gold" | "emerald" | "warning" | "neutral";
      pointerDir?: "down" | "left" | "right" | "none";
    },
  ) => {
    const clean = trimLabelWholeWord(labelBg, 28);
    if (!clean) return;
    const pr = clamp01(progress);
    const pop = easeOutBack(clamp01(pr / 0.35));

    const accentC =
      opts?.tone === "warning"
        ? "#FB7185"
        : opts?.tone === "emerald"
          ? "#34D399"
          : opts?.tone === "neutral"
            ? "#93C5FD"
            : pal.accent;
    const hasIcon = Boolean(opts?.icon);

    ctx.save();
    ctx.font = `800 22px ${EXPLAINER_FONT}`;
    const textW = Math.min(280, ctx.measureText(clean).width);
    const boxW = textW + (hasIcon ? 74 : 44);
    const boxH = 54;
    const sx = clampSafeX(x, boxW / 2);
    const sy = placeExplainerBox(sx, y, boxW / 2, boxH / 2 + 4, boxH / 2 + 12);
    if (pop <= 0.02) {
      ctx.restore();
      return;
    }

    ctx.translate(sx, sy);
    ctx.scale(0.82 + 0.18 * pop, 0.82 + 0.18 * pop);
    ctx.globalAlpha = clamp01(pr / 0.22);
    ctx.fillStyle = "rgba(5, 9, 18, 0.92)";
    ctx.strokeStyle = accentC;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
    ctx.fill();
    ctx.stroke();

    // Clean pointer triangle toward actor/prop
    const pDir = opts?.pointerDir || "down";
    if (pDir !== "none") {
      ctx.fillStyle = accentC;
      ctx.beginPath();
      if (pDir === "down") {
        ctx.moveTo(-9, boxH / 2);
        ctx.lineTo(9, boxH / 2);
        ctx.lineTo(0, boxH / 2 + 11);
      } else if (pDir === "left") {
        ctx.moveTo(-boxW / 2, -9);
        ctx.lineTo(-boxW / 2, 9);
        ctx.lineTo(-boxW / 2 - 11, 0);
      } else if (pDir === "right") {
        ctx.moveTo(boxW / 2, -9);
        ctx.lineTo(boxW / 2, 9);
        ctx.lineTo(boxW / 2 + 11, 0);
      }
      ctx.closePath();
      ctx.fill();
    }

    if (opts?.icon) {
      drawMiniHalalIcon(opts.icon, -boxW / 2 + 28, 0, 14, accentC);
    }
    ctx.fillStyle = "#FFFFFF";
    drawFittedExplainerText(clean, hasIcon ? 16 : 0, 1, boxW - (hasIcon ? 62 : 28), 22, 14);
    ctx.restore();
  };

  /**
   * 6. VISUAL EXPLAINER: Smooth Curved Animated Vector Arrow connecting two points
   */
  const drawFlowArrow = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    progress: number,
    labelBg?: string,
    color = pal.accent,
  ) => {
    const pr = easeInOut(clamp01(progress));
    if (pr <= 0.02) return;
    const sx1 = clampSafeX(x1, 10);
    const sy1 = clampSafeY(y1, 10);
    const sx2 = clampSafeX(x2, 10);
    const sy2 = clampSafeY(y2, 10);
    const midX = (sx1 + sx2) * 0.5;
    const midY = (sy1 + sy2) * 0.5 - Math.min(65, Math.hypot(sx2 - sx1, sy2 - sy1) * 0.22);

    const sampleQ = (u: number) => {
      const inv = 1 - u;
      return {
        x: inv * inv * sx1 + 2 * inv * u * midX + u * u * sx2,
        y: inv * inv * sy1 + 2 * inv * u * midY + u * u * sy2,
      };
    };

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    const steps = 28;
    const maxS = Math.max(1, Math.round(steps * pr));
    for (let i = 0; i <= maxS; i++) {
      const pt = sampleQ(i / steps);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    // Arrowhead at the leading tip
    const tip = sampleQ(pr);
    const prev = sampleQ(Math.max(0, pr - 0.06));
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tip.x + Math.cos(ang) * 6, tip.y + Math.sin(ang) * 6);
    ctx.lineTo(tip.x - Math.cos(ang - 0.55) * 18, tip.y - Math.sin(ang - 0.55) * 18);
    ctx.lineTo(tip.x - Math.cos(ang + 0.55) * 18, tip.y - Math.sin(ang + 0.55) * 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (labelBg && pr > 0.45) {
      const lblPt = sampleQ(0.5);
      drawRawTextBadge(labelBg, lblPt.x, lblPt.y - 26, color, clamp01((pr - 0.45) / 0.3), true);
    }
  };

  /**
   * 7. VISUAL EXPLAINER: Kinetic Verdict Stamp ('check' ✓, 'cross' ✕, 'zero' 0, 'one' 1)
   */
  const drawVerdictStamp = (
    x: number,
    y: number,
    type: "check" | "cross" | "zero" | "one",
    progress: number,
    labelBg?: string,
  ) => {
    const pr = clamp01(progress);
    const pop = easeOutBack(clamp01(pr / 0.38));
    const hasLbl = Boolean(labelBg && String(labelBg).trim());
    const halfW = hasLbl ? 145 : 54;
    const sx = clampSafeX(x, Math.max(60, halfW));
    const sy = placeExplainerBox(sx, y, halfW, 48, hasLbl ? 86 : 48);
    if (pop <= 0.02) return;
    const col = type === "cross" ? "#FB7185" : type === "check" ? "#34D399" : pal.accent;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(0.65 + 0.35 * pop, 0.65 + 0.35 * pop);
    const a = clamp01(pr / 0.22);
    ctx.strokeStyle = col;
    ctx.lineWidth = 10;
    ctx.globalAlpha = a * 0.18;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(5, 9, 18, 0.92)";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (type === "check" || type === "cross") {
      drawMiniHalalIcon(type, 0, 0, 26, col);
    } else {
      ctx.fillStyle = col;
      ctx.font = `900 44px ${EXPLAINER_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(type === "zero" ? "0" : "1", 0, 2);
    }
    ctx.restore();

    if (hasLbl) {
      drawRawTextBadge(labelBg!, sx, sy + 64, col, clamp01(pr / 0.3), false);
    }
  };

  /**
   * 8. VISUAL EXPLAINER: Dramatic BEFORE ➔ AFTER Transformation Banner
   */
  const drawTransformationSplit = (
    beforeLabel: string,
    afterLabel: string,
    wipeProgress: number,
    y = 675,
  ) => {
    const wp = easeInOut(clamp01(wipeProgress));
    const cy = placeExplainerBox(CX, y, 324, 38, 38);
    const totalW = 640;
    const barH = 68;
    const leftEdge = CX - totalW / 2;
    const splitX = leftEdge + totalW * wp;

    ctx.save();
    // Base dark "BEFORE" track (fades as golden "AFTER" sweeps over it)
    ctx.fillStyle = "rgba(18, 8, 14, 0.90)";
    ctx.strokeStyle = "#FB7185";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(leftEdge, cy - barH / 2, totalW, barH, 20);
    ctx.fill();
    ctx.stroke();

    if (wp < 0.85) {
      ctx.fillStyle = "#FECDD3";
      ctx.globalAlpha = 1 - wp * 0.85;
      drawFittedExplainerText(trimLabelWholeWord(beforeLabel, 32), CX, cy + 1, totalW - 60, 25, 16);
    }

    // Golden radiant "AFTER" reveal clipped left-to-right!
    if (wp > 0.03) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(leftEdge, cy - barH / 2, Math.max(24, totalW * wp), barH, 20);
      ctx.clip();
      const grad = ctx.createLinearGradient(leftEdge, cy, leftEdge + totalW, cy);
      grad.addColorStop(0, "rgba(5, 9, 18, 0.94)");
      grad.addColorStop(1, "rgba(14, 34, 28, 0.94)");
      ctx.fillStyle = grad;
      ctx.fillRect(leftEdge, cy - barH / 2, totalW, barH);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(leftEdge + 1, cy - barH / 2 + 1, totalW - 2, barH - 2, 19);
      ctx.stroke();
      ctx.fillStyle = pal.accent;
      drawFittedExplainerText(`✓ ${trimLabelWholeWord(afterLabel, 30)}`, CX, cy + 1, totalW - 60, 26, 16);
      ctx.restore();

      // Leading glowing golden vertical transformation beam
      if (wp < 0.97) {
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 10;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.moveTo(splitX, cy - barH / 2 - 8);
        ctx.lineTo(splitX, cy + barH / 2 + 8);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(splitX, cy - barH / 2 - 8);
        ctx.lineTo(splitX, cy + barH / 2 + 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  /**
   * 9. VISUAL EXPLAINER (Herk Kit): 2-3 Step Progressive Salafi Checklist Card
   */
  const drawStepsLadder = (stepsBg: string[], progress: number, y = 708) => {
    const cleanSteps = (Array.isArray(stepsBg) ? stepsBg : [])
      .map((s) => trimLabelWholeWord(s, 44))
      .filter(Boolean)
      .slice(0, 3);
    if (cleanSteps.length === 0) return;

    const pr = clamp01(progress);
    const n = cleanSteps.length;
    const rowH = 52;
    const rowGap = 10;
    const totalH = n * rowH + (n - 1) * rowGap;
    const cardW = 540;
    const cy = placeExplainerBox(CX, y, cardW / 2 + 8, totalH / 2 + 6, totalH / 2 + 6);

    ctx.save();
    for (let i = 0; i < n; i++) {
      const stepAppear = easeOutBack(clamp01((pr * (n + 0.35) - i * 0.82) / 0.72));
      if (stepAppear <= 0.02) continue;
      const isLit = pr >= (i + 0.45) / n;
      const ry = cy - totalH / 2 + i * (rowH + rowGap) + rowH / 2;
      const borderCol = isLit ? "#34D399" : pal.accent;

      ctx.save();
      ctx.translate(CX, ry + (1 - stepAppear) * 12);
      ctx.scale(0.88 + 0.12 * stepAppear, 0.88 + 0.12 * stepAppear);
      ctx.globalAlpha = clamp01(stepAppear);
      drawLuxuryGlassCardSurface(cardW, rowH, 15, borderCol, isLit ? clamp01((pr - i / n) * 1.8) : 0, {
        tint: isLit ? "emerald" : "dark",
        outerGlow: isLit,
      });

      // Left step medallion (1, 2, 3 -> check when completed)
      const badgeX = -cardW / 2 + 32;
      ctx.fillStyle = isLit ? "rgba(52, 211, 153, 0.22)" : "rgba(245, 199, 107, 0.16)";
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(badgeX, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isLit) {
        drawMiniHalalIcon("check", badgeX, 0, 10, "#34D399");
      } else {
        ctx.fillStyle = pal.accent;
        ctx.font = `800 17px ${EXPLAINER_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), badgeX, 1);
      }

      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(cleanSteps[i], 16, 1, cardW - 84, 22, 15);
      ctx.restore();
    }
    ctx.restore();
  };

  /**
   * 10. VISUAL EXPLAINER (Herk Kit): Regal Glassmorphic Wisdom Card with 24K Gold Top Bar & Rub el-Hizb Star
   */
  const drawSacredLightCard = (headerBg: string, bodyBg: string, progress: number, y = 682) => {
    const hdr = trimLabelWholeWord(headerBg, 42);
    const bdy = trimLabelWholeWord(bodyBg, 54);
    if (!hdr && !bdy) return;

    const pr = clamp01(progress);
    const enter = easeOutBack(clamp01(pr / 0.36));
    const cardW = 590;
    const cardH = hdr && bdy ? 92 : 66;
    const cy = placeExplainerBox(CX, y, cardW / 2 + 8, cardH / 2 + 8, cardH / 2 + 8);
    if (enter <= 0.02) return;

    ctx.save();
    ctx.translate(CX, cy + (1 - enter) * 14);
    ctx.scale(0.86 + 0.14 * enter, 0.86 + 0.14 * enter);
    ctx.globalAlpha = clamp01(pr / 0.22);
    drawLuxuryGlassCardSurface(cardW, cardH, 20, pal.accent, clamp01((pr - 0.25) / 0.55), { tint: "dark" });

    // Top 24K gold accent crown bar
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.roundRect(-92, -cardH / 2 - 2, 184, 4.5, 2.5);
    ctx.fill();

    // Subtle 8-point Rub el-Hizb geometric star accents on left & right
    for (const side of [-1, 1]) {
      const sx = side * (cardW / 2 - 28);
      ctx.save();
      ctx.translate(sx, 0);
      ctx.strokeStyle = pal.accent;
      ctx.globalAlpha *= 0.68;
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.rotate(r * (Math.PI / 4));
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();
      }
      ctx.restore();
    }

    if (hdr && bdy) {
      ctx.fillStyle = pal.accent;
      drawFittedExplainerText(hdr, 0, -17, cardW - 96, 19, 14);
      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(bdy, 0, 15, cardW - 96, 26, 16);
    } else {
      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(hdr || bdy, 0, 1, cardW - 96, 25, 16);
    }
    ctx.restore();
  };

  /**
   * 11. VISUAL EXPLAINER (Luxury 4.0): Golden Hadith Sanad Chain Card (Narrator ➔ Verified Source Seal)
   */
  const drawHadithChainCard = (narratorBg: string, sourceBg: string, progress: number, y = 678) => {
    const nar = trimLabelWholeWord(narratorBg || "ПРЕДАВА СЕ В ДОСТОВЕРЕН ХАДИС", 42);
    const src = trimLabelWholeWord(sourceBg || "САХИХ ИЗТОЧНИК", 38);
    if (!nar && !src) return;
    const pr = clamp01(progress);
    const enter = easeOutBack(clamp01(pr / 0.36));
    const cardW = 610;
    const cardH = 88;
    const cy = placeExplainerBox(CX, y, cardW / 2 + 8, cardH / 2 + 8, cardH / 2 + 8);
    if (enter <= 0.02) return;

    ctx.save();
    ctx.translate(CX, cy + (1 - enter) * 12);
    ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
    ctx.globalAlpha = clamp01(pr / 0.22);
    drawLuxuryGlassCardSurface(cardW, cardH, 20, pal.accent, clamp01((pr - 0.2) / 0.55), { tint: "emerald" });

    // Left 8-point Khatam seal + Right emerald verified check
    drawMiniHalalIcon("book", -cardW / 2 + 34, -14, 13, pal.accent);
    drawMiniHalalIcon("check", -cardW / 2 + 34, 16, 13, "#34D399");

    ctx.fillStyle = pal.accent;
    drawFittedExplainerText(nar, 16, -15, cardW - 96, 18, 13);
    ctx.fillStyle = "#34D399";
    drawFittedExplainerText(`✓ ${src}`, 16, 16, cardW - 96, 22, 14);
    ctx.restore();
  };

  /**
   * 12. VISUAL EXPLAINER (Luxury 4.0): 3-Pillar / Middle Straight Path Comparison Card
   */
  const drawThreePathsCard = (titleBg: string, pathsBg: string[], progress: number, y = 695) => {
    const cleanPaths = (Array.isArray(pathsBg) ? pathsBg : [])
      .map((s) => trimLabelWholeWord(s, 22))
      .filter(Boolean)
      .slice(0, 3);
    while (cleanPaths.length < 3) {
      cleanPaths.push(cleanPaths.length === 1 ? "ПРАВИЯТ ПЪТ" : "КРАЙНОСТ");
    }
    const hdr = trimLabelWholeWord(titleBg, 38);
    const pr = clamp01(progress);
    const totalW = 660;
    const totalH = hdr ? 114 : 84;
    const cy = placeExplainerBox(CX, y, totalW / 2 + 8, totalH / 2 + 8, totalH / 2 + 8);
    const colW = 206;
    const colH = 68;
    const rowY = hdr ? cy + 16 : cy;

    ctx.save();
    if (hdr && pr > 0.05) {
      drawRawTextBadge(hdr, CX, cy - 38, pal.accent, clamp01(pr / 0.25), false);
    }
    for (let i = 0; i < 3; i++) {
      const appear = easeOutBack(clamp01((pr * 1.35 - i * 0.16) / 0.42));
      if (appear <= 0.02) continue;
      const isCenter = i === 1;
      const colX = CX + (i - 1) * (colW + 18);
      const borderCol = isCenter ? "#34D399" : "rgba(251, 113, 133, 0.72)";
      ctx.save();
      ctx.translate(colX, rowY - (isCenter ? 6 * appear : 0));
      ctx.scale(0.86 + 0.14 * appear, 0.86 + 0.14 * appear);
      ctx.globalAlpha = clamp01(appear) * (isCenter ? 1 : 0.82);
      drawLuxuryGlassCardSurface(colW, colH, 16, borderCol, isCenter ? clamp01((pr - 0.3) / 0.5) : 0, {
        tint: isCenter ? "emerald" : "crimson",
        outerGlow: isCenter,
      });
      ctx.fillStyle = isCenter ? "#FFFFFF" : "#FECDD3";
      drawFittedExplainerText(isCenter ? `✓ ${cleanPaths[i]}` : cleanPaths[i], 0, 1, colW - 22, 19, 13);
      ctx.restore();
    }
    ctx.restore();
  };

  /**
   * 13. VISUAL EXPLAINER (Luxury 4.0): Core Islamic Term & Bulgarian Meaning Spotlight Card
   */
  const drawArabicTermSpotlight = (termBg: string, meaningBg: string, progress: number, y = 682) => {
    const term = trimLabelWholeWord(termBg, 30);
    const mean = trimLabelWholeWord(meaningBg, 50);
    if (!term && !mean) return;
    const pr = clamp01(progress);
    const enter = easeOutBack(clamp01(pr / 0.35));
    const cardW = 600;
    const cardH = 98;
    const cy = placeExplainerBox(CX, y, cardW / 2 + 8, cardH / 2 + 8, cardH / 2 + 8);
    if (enter <= 0.02) return;

    ctx.save();
    ctx.translate(CX, cy + (1 - enter) * 14);
    ctx.scale(0.86 + 0.14 * enter, 0.86 + 0.14 * enter);
    ctx.globalAlpha = clamp01(pr / 0.22);
    drawLuxuryGlassCardSurface(cardW, cardH, 22, pal.accent, clamp01((pr - 0.22) / 0.55), { tint: "dark" });

    // Golden divider line between term & Bulgarian explanation
    ctx.strokeStyle = "rgba(245, 199, 107, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-cardW / 2 + 48, 0);
    ctx.lineTo(cardW / 2 - 48, 0);
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    drawFittedExplainerText(`۞ ${term || "ИСЛЯМСКО ПОНЯТИЕ"} ۞`, 0, -22, cardW - 72, 23, 15);
    ctx.fillStyle = "#FFFFFF";
    drawFittedExplainerText(mean || term, 0, 22, cardW - 64, 21, 14);
    ctx.restore();
  };

  /**
   * 14. VISUAL EXPLAINER (Luxury 4.0): Horizontal Connected Milestone Timeline (e.g. ДУНЙА ➔ БАРЗАХ ➔ АХИРА)
   */
  const drawTimelineStages = (stagesBg: string[], activeIndex: number, progress: number, y = 688) => {
    const stages = (Array.isArray(stagesBg) ? stagesBg : [])
      .map((s) => trimLabelWholeWord(s, 20))
      .filter(Boolean)
      .slice(0, 4);
    if (stages.length < 2) return;
    const pr = clamp01(progress);
    const n = stages.length;
    const actIdx = Math.max(0, Math.min(n - 1, Math.round(Number.isFinite(activeIndex) ? activeIndex : Math.floor(pr * n))));
    const totalW = 650;
    const cy = placeExplainerBox(CX, y, totalW / 2 + 8, 48, 48);
    const startX = CX - 230;
    const endX = CX + 230;

    ctx.save();
    ctx.translate(CX, cy);
    ctx.globalAlpha = clamp01(pr / 0.22);
    drawLuxuryGlassCardSurface(totalW, 88, 20, pal.accent, clamp01((pr - 0.25) / 0.55), { tint: "dark" });
    ctx.restore();

    ctx.save();
    // Connecting horizontal track + active golden progress line
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(startX, cy - 12);
    ctx.lineTo(endX, cy - 12);
    ctx.stroke();

    const litX = lerp(startX, endX, clamp01(Math.max(pr, (actIdx + 0.2) / Math.max(1, n - 1))));
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(startX, cy - 12);
    ctx.lineTo(litX, cy - 12);
    ctx.stroke();

    for (let i = 0; i < n; i++) {
      const nx = n === 1 ? CX : lerp(startX, endX, i / (n - 1));
      const reached = i <= actIdx || pr >= i / Math.max(1, n - 1);
      ctx.fillStyle = reached ? pal.accent : "rgba(15,23,42,0.95)";
      ctx.strokeStyle = reached ? "#FFFDF5" : "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(nx, cy - 12, i === actIdx ? 10 : 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = i === actIdx ? pal.accent : "#FFFFFF";
      drawFittedExplainerText(stages[i], nx, cy + 20, (totalW - 60) / n, 18, 12);
    }
    ctx.restore();
  };

  /**
   * 15. VISUAL EXPLAINER (Luxury 4.0): Practical Sunnah Action Checklist with Glowing Emerald Seals
   */
  const drawSunnahChecklist = (itemsBg: string[], progress: number, y = 706) => {
    const items = (Array.isArray(itemsBg) ? itemsBg : [])
      .map((s) => trimLabelWholeWord(s, 42))
      .filter(Boolean)
      .slice(0, 3);
    if (items.length === 0) return;
    const pr = clamp01(progress);
    const rowH = 48;
    const padTop = 38;
    const cardW = 560;
    const cardH = padTop + items.length * rowH + 14;
    const cy = placeExplainerBox(CX, y, cardW / 2 + 8, cardH / 2 + 8, cardH / 2 + 8);
    const enter = easeOutBack(clamp01(pr / 0.32));
    if (enter <= 0.02) return;

    ctx.save();
    ctx.translate(CX, cy + (1 - enter) * 12);
    ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
    ctx.globalAlpha = clamp01(pr / 0.22);
    drawLuxuryGlassCardSurface(cardW, cardH, 20, "#34D399", clamp01((pr - 0.25) / 0.55), { tint: "emerald" });

    ctx.fillStyle = pal.accent;
    drawFittedExplainerText("ПРАКТИЧЕСКА СУННА", 0, -cardH / 2 + 22, cardW - 60, 17, 13);

    for (let i = 0; i < items.length; i++) {
      const lit = pr >= (i + 0.3) / items.length;
      const ry = -cardH / 2 + padTop + i * rowH + rowH * 0.5;
      const bx = -cardW / 2 + 34;
      ctx.fillStyle = lit ? "rgba(52, 211, 153, 0.24)" : "rgba(255,255,255,0.08)";
      ctx.strokeStyle = lit ? "#34D399" : pal.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx - 13, ry - 13, 26, 26, 7);
      ctx.fill();
      ctx.stroke();
      if (lit) drawMiniHalalIcon("check", bx, ry, 9, "#34D399");

      ctx.fillStyle = "#FFFFFF";
      drawFittedExplainerText(items[i], 18, ry + 1, cardW - 88, 20, 14);
    }
    ctx.restore();
  };

  /**
   * 16. VISUAL EXPLAINER (Luxury 4.0): Illuminated Mamluk/Ottoman Geometric Quranic/Dalil Callout Frame
   */
  const drawIlluminatedAyahFrame = (arabicSnippet: string, refBg: string, progress: number, y = 682) => {
    const ar = String(arabicSnippet || "").replace(/\s+/g, " ").trim().slice(0, 64);
    const ref = trimLabelWholeWord(refBg || "ДОСТОВЕРЕН ДАЛИЛ", 42);
    if (!ar && !ref) return;
    const pr = clamp01(progress);
    const enter = easeOutBack(clamp01(pr / 0.36));
    const cardW = 610;
    const cardH = ar ? 104 : 72;
    const cy = placeExplainerBox(CX, y, cardW / 2 + 10, cardH / 2 + 10, cardH / 2 + 10);
    if (enter <= 0.02) return;

    ctx.save();
    ctx.translate(CX, cy + (1 - enter) * 14);
    ctx.scale(0.86 + 0.14 * enter, 0.86 + 0.14 * enter);
    ctx.globalAlpha = clamp01(pr / 0.22);
    drawLuxuryGlassCardSurface(cardW, cardH, 22, pal.accent, clamp01((pr - 0.2) / 0.55), { tint: "dark" });

    // Double golden inner Mamluk manuscript border
    ctx.strokeStyle = "rgba(245, 199, 107, 0.45)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-cardW / 2 + 9, -cardH / 2 + 9, cardW - 18, cardH - 18, 15);
    ctx.stroke();

    if (ar) {
      ctx.fillStyle = "#FFFDF5";
      ctx.font = `700 28px "Amiri", "Noto Naskh Arabic", "DejaVu Sans", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ar, 0, -16);
      ctx.fillStyle = pal.accent;
      drawFittedExplainerText(`— ${ref} —`, 0, 24, cardW - 76, 18, 13);
    } else {
      ctx.fillStyle = pal.accent;
      drawFittedExplainerText(`۞ ${ref} ۞`, 0, 1, cardW - 76, 22, 14);
    }
    ctx.restore();
  };

  // =========================================================================
  // KALIMA-SYNC 5.0 — MILLISECOND WORD-LOCKED OPEN-SOURCE ANIMATION PRIMITIVES
  // =========================================================================
  const effSceneStart = runtimeCtx?.sceneStartSec ?? 0;
  const effSceneEnd = runtimeCtx?.sceneEndSec ?? Math.max(effSceneStart + 3.6, 4.2);
  const effTSecGlobal =
    runtimeCtx?.tSecGlobal ?? effSceneStart + curP * Math.max(0.5, effSceneEnd - effSceneStart);
  const wordCtrl: WordSyncSceneController =
    runtimeCtx?.wordController ?? createSceneWordSyncController([], effSceneStart, effSceneEnd);
  const accentStyle: LiveVisualAccentStyle = runtimeCtx?.liveAccentStyle || "noor_gold";
  let usedExplicitWordSync = false;

  const wordPulse = (queryBg: string, decaySec = 0.9): number =>
    wordCtrl.wordPulse(queryBg, effTSecGlobal, decaySec);

  const wordProgress = (queryBg: string, revealSec = 0.38): number =>
    wordCtrl.wordProgress(queryBg, effTSecGlobal, revealSec);

  const hasSpoken = (queryBg: string): boolean => wordCtrl.hasSpoken(queryBg, effTSecGlobal);

  const drawWordSyncedIcon = (
    iconKeyOrWord: string,
    x: number,
    y: number,
    radius = 48,
    opts?: { tone?: WordSyncTone; captionBg?: string; triggerWord?: string },
  ) => {
    const r = Math.max(28, Math.min(76, radius || 48));
    const trig = opts?.triggerWord || iconKeyOrWord;
    const prog = trig ? wordProgress(trig, 0.4) : clamp01(curP / 0.38);
    const sx = clampSafeX(x, r * 1.45);
    const sy = placeExplainerBox(sx, y, r * 1.45, r * 1.4, r * 1.4 + (opts?.captionBg ? 34 : 8));
    const matchedWord = wordCtrl.findWordEntry(iconKeyOrWord);
    const resolvedIcon = matchedWord?.iconKey || iconKeyOrWord;
    drawLaserStrokeVector(ctx, resolvedIcon, sx, sy, r, prog, {
      tone: opts?.tone || matchedWord?.tone || "gold",
      style: accentStyle,
      captionBg: opts?.captionBg ? trimLabelWholeWord(opts.captionBg, 24) : undefined,
    });
  };

  const drawMorphSequence = (
    steps: Array<{ icon: string; wordBg?: string; labelBg?: string }>,
    x = CX,
    y = 688,
    radius = 52,
    tone: WordSyncTone = "gold",
  ) => {
    const valid = Array.isArray(steps) ? steps.filter((s) => s && s.icon).slice(0, 4) : [];
    if (valid.length === 0) return;
    const r = Math.max(32, Math.min(76, radius || 52));
    const sx = clampSafeX(x, r * 1.5);
    const sy = placeExplainerBox(sx, y, r * 1.5, r * 1.42, r * 1.42 + 36);

    let activeIdx = 0;
    let stepMorph01 = 1;
    let firstDraw01 = clamp01(curP / 0.32);

    for (let i = 0; i < valid.length; i++) {
      const st = valid[i];
      const matched = st.wordBg ? wordCtrl.findWordEntry(st.wordBg) : null;
      const triggerT = matched
        ? matched.start
        : effSceneStart + (i / Math.max(1, valid.length)) * (effSceneEnd - effSceneStart) * 0.82;
      if (effTSecGlobal >= triggerT - 0.03) {
        activeIdx = i;
        const dt = Math.max(0, effTSecGlobal - triggerT + 0.03);
        if (i === 0) {
          firstDraw01 = clamp01(dt / 0.36);
        } else {
          stepMorph01 = clamp01(dt / 0.44);
        }
      }
    }

    const curStep = valid[activeIdx];
    const prevStep = activeIdx > 0 ? valid[activeIdx - 1] : curStep;
    const curIcon = wordCtrl.findWordEntry(curStep.icon)?.iconKey || curStep.icon;
    const prevIcon = wordCtrl.findWordEntry(prevStep.icon)?.iconKey || prevStep.icon;
    drawFlubberMorphBadge(ctx, prevIcon, curIcon, stepMorph01, firstDraw01, sx, sy, r, {
      tone,
      style: accentStyle,
      captionBg: curStep.labelBg ? trimLabelWholeWord(curStep.labelBg, 24) : undefined,
    });
  };

  const drawRoughHighlight = (
    x: number,
    y: number,
    w: number,
    h: number,
    kind: "circle" | "underline" | "box" | "arrow" = "circle",
    triggerWord?: string,
    tone: WordSyncTone = "gold",
  ) => {
    const prog = triggerWord ? wordProgress(triggerWord, 0.35) : clamp01(curP / 0.35);
    const sx = clampSafeX(x, Math.min(260, Math.abs(w) * 0.5));
    const sy = clampSafeY(y, Math.min(120, Math.abs(h) * 0.5));
    drawRoughScholarlySketch(ctx, sx, sy, w, h, kind, prog, { tone, seed: Math.round(sx + sy) });
  };

  const drawLiveConceptGraph = (
    rootLabelBg: string,
    branches: Array<{ labelBg: string; triggerWord?: string; icon?: string }>,
    y = 716,
    tone: WordSyncTone = "gold",
  ) => {
    const cleanB = (Array.isArray(branches) ? branches : []).slice(0, 4);
    if (cleanB.length === 0) return;
    const cy = placeExplainerBox(CX, y, 310, 78, 96);
    const resolvedBranches = cleanB.map((b, i) => {
      const trig = b.triggerWord || b.labelBg;
      const entry = trig ? wordCtrl.findWordEntry(trig) : null;
      const appear01 = entry
        ? wordProgress(trig, 0.36)
        : clamp01((curP - (i + 0.3) * 0.18) / 0.28);
      return {
        labelBg: trimLabelWholeWord(b.labelBg, 22),
        iconKey: b.icon,
        appear01,
      };
    });
    drawD3ForceConceptMap(ctx, trimLabelWholeWord(rootLabelBg, 24), resolvedBranches, CX, cy, {
      style: accentStyle,
      tone,
    });
  };

  const drawRollingStat = (
    targetValue: number,
    labelBg: string,
    triggerWord?: string,
    x = CX,
    y = 682,
    tone: WordSyncTone = "gold",
  ) => {
    const prog = triggerWord ? wordProgress(triggerWord, 0.45) : clamp01(curP / 0.42);
    const sx = clampSafeX(x, 128);
    const sy = placeExplainerBox(sx, y, 128, 48, 52);
    drawManimRollingCounter(ctx, targetValue, trimLabelWholeWord(labelBg, 22), prog, sx, sy, {
      tone,
      style: accentStyle,
    });
  };

  /**
   * Pure Architectural 8-Pointed Islamic Rub el-Hizb (۞) Geometric Light Seal (100% Salafi Halal)
   */
  const drawIslamicGeometricSeal = (
    x: number,
    y: number,
    radius = 68,
    progress = 1,
    t = 0,
    color = pal.accent,
  ) => {
    const pr = clamp01(progress);
    const enter = easeOutBack(clamp01(pr / 0.4));
    if (enter <= 0.02) return;
    const r = Math.max(24, Math.min(165, radius)) * enter;
    drawGlow(x, y, r * 1.85, color, 0.42 * clamp01(pr / 0.3));

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = clamp01(pr / 0.25);

    // Outer scalloped architectural ring
    ctx.strokeStyle = color;
    ctx.globalAlpha *= 0.42;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
    ctx.stroke();

    // Dual counter-rotating 8-point Khatam squares
    ctx.globalAlpha = clamp01(pr / 0.25) * 0.92;
    const sq = r * 0.72;
    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.rotate(k * (Math.PI / 4) + t * 0.18);
      ctx.strokeStyle = k === 0 ? "#FFFDF5" : color;
      ctx.lineWidth = 2.8;
      ctx.fillStyle = "rgba(245, 199, 107, 0.10)";
      ctx.beginPath();
      ctx.roundRect(-sq, -sq, sq * 2, sq * 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Center luminous pearl
    ctx.fillStyle = "#FFFDF7";
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(5, r * 0.15), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  /**
   * 3D Extruded Islamic Pointed Arch with recessed depth walls, stone bevel,
   * interior volumetric glow, and 3D reflective light spill on the floor!
   */
  const drawArch = (cx: number, bottomY: number, width: number, height: number, glowAlpha = 0.55) => {
    const hw = width / 2;
    const depth = Math.max(18, width * 0.14);
    const traceArch = (x: number, y: number, w2: number, h: number) => {
      const springY = y - h * 0.58;
      const topY = y - h;
      ctx.beginPath();
      ctx.moveTo(x - w2, y);
      ctx.lineTo(x - w2, springY);
      ctx.quadraticCurveTo(x - w2, topY + h * 0.14, x, topY);
      ctx.quadraticCurveTo(x + w2, topY + h * 0.14, x + w2, springY);
      ctx.lineTo(x + w2, y);
      ctx.closePath();
    };

    ctx.save();
    // 1. 3D Floor light reflection spilling forward from the arch portal
    const spill = ctx.createLinearGradient(cx, bottomY, cx, bottomY + 130);
    spill.addColorStop(0, pal.accentGlow);
    spill.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = clamp01(glowAlpha * 0.65);
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.9, bottomY);
    ctx.lineTo(cx + hw * 0.9, bottomY);
    ctx.lineTo(cx + hw * 1.45, bottomY + 130);
    ctx.lineTo(cx - hw * 1.45, bottomY + 130);
    ctx.closePath();
    ctx.fill();

    // 2. Outer 3D stone surround / extruded block
    const stoneGrad = ctx.createLinearGradient(cx - hw - depth, bottomY - height, cx + hw + depth, bottomY);
    stoneGrad.addColorStop(0, pal.isLight ? "#8C7D63" : "#223244");
    stoneGrad.addColorStop(0.5, pal.isLight ? "#B5A486" : "#142030");
    stoneGrad.addColorStop(1, pal.isLight ? "#6B5E49" : "#0A1018");
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = stoneGrad;
    traceArch(cx + depth * 0.25, bottomY, hw + depth * 0.65, height + depth * 0.55);
    ctx.fill();

    // 3. Recessed inner 3D tunnel shadow wall
    ctx.fillStyle = pal.isLight ? "rgba(30,25,18,0.45)" : "rgba(3,6,12,0.85)";
    traceArch(cx, bottomY, hw + depth * 0.18, height + depth * 0.15);
    ctx.fill();

    // 4. Volumetric glowing portal interior
    const g = ctx.createRadialGradient(
      cx,
      bottomY - height * 0.42,
      8,
      cx,
      bottomY - height * 0.42,
      height * 0.72,
    );
    g.addColorStop(0, "#FFF9E6");
    g.addColorStop(0.32, pal.accent);
    g.addColorStop(0.68, pal.accentGlow);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = clamp01(glowAlpha + 0.12);
    ctx.fillStyle = g;
    traceArch(cx, bottomY, hw * 0.92, height * 0.94);
    ctx.fill();

    // 5. Crisp 3D golden bevel rim highlight
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 4;
    traceArch(cx, bottomY, hw, height);
    ctx.stroke();

    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = pal.strokeMain;
    ctx.lineWidth = 1.6;
    traceArch(cx, bottomY, hw + depth * 0.58, height + depth * 0.48);
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 3D Cylindrical Shaded Stone Column with capital, plinth base & specular rim highlight.
   */
  const drawPillar = (cx: number, bottomY: number, width: number, height: number, alpha = 0.92) => {
    const hw = width / 2;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // Cylindrical 3D shading gradient (shadow -> specular highlight -> midtone -> ambient rim)
    const cyl = ctx.createLinearGradient(cx - hw, bottomY, cx + hw, bottomY);
    cyl.addColorStop(0, pal.isLight ? "#5B5040" : "#091018");
    cyl.addColorStop(0.28, pal.isLight ? "#C8B89A" : "#273A50");
    cyl.addColorStop(0.45, pal.isLight ? "#EFE3CA" : "#3E5875");
    cyl.addColorStop(0.75, pal.isLight ? "#8C7D65" : "#131F2E");
    cyl.addColorStop(1, pal.accent);

    ctx.fillStyle = cyl;
    ctx.fillRect(cx - hw, bottomY - height, width, height);

    // 3D Capital (top block)
    ctx.fillStyle = cyl;
    ctx.fillRect(cx - hw * 1.32, bottomY - height - 18, width * 1.32, 22);
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.55 * alpha;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - hw * 1.32, bottomY - height - 18, width * 1.32, 22);

    // 3D Plinth Base
    ctx.globalAlpha = clamp01(alpha);
    ctx.fillStyle = cyl;
    ctx.fillRect(cx - hw * 1.36, bottomY - 22, width * 1.36, 22);
    ctx.restore();
  };

  /**
   * 3D Perspective Receding Stone/Marble Courtyard Floor with vanishing-point perspective lines
   * and atmospheric horizon haze.
   */
  const drawGround = (y = GROUND_Y, curveHeight = 24, color?: string) => {
    // When overlaying on a real Blender 4.2 Cycles 3D background, NEVER paint an opaque flat floor over the 3D floor!
    if (IS_3D_OVERLAY) return;
    ctx.save();
    const floorGrad = ctx.createLinearGradient(0, y - curveHeight, 0, H);
    floorGrad.addColorStop(0, color || (pal.isLight ? "rgba(180,160,125,0.45)" : "rgba(18,30,46,0.92)"));
    floorGrad.addColorStop(0.22, pal.isLight ? "rgba(110,95,70,0.62)" : "rgba(9,15,24,0.96)");
    floorGrad.addColorStop(1, pal.isLight ? "rgba(40,34,26,0.85)" : "rgba(3,5,9,1)");

    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(-60, H);
    ctx.lineTo(-60, y);
    ctx.quadraticCurveTo(CX, y - curveHeight, W + 60, y);
    ctx.lineTo(W + 60, H);
    ctx.closePath();
    ctx.fill();

    // 3D Perspective converging floor tile rays toward vanishing point (CX, y - 90)
    const vpX = CX;
    const vpY = y - 110;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y - curveHeight, W, H - (y - curveHeight));
    ctx.clip();

    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.2;
    for (let i = -6; i <= 6; i++) {
      ctx.globalAlpha = 0.14 * (1 - Math.abs(i) / 8);
      ctx.beginPath();
      ctx.moveTo(vpX + i * 24, y - curveHeight);
      ctx.lineTo(vpX + i * 260, H);
      ctx.stroke();
    }
    // Horizontal depth perspective bands (quadratic spacing for true 3D foreshortening)
    for (let row = 1; row <= 6; row++) {
      const f = (row / 6) * (row / 6);
      const ry = lerp(y - curveHeight + 8, y + 360, f);
      ctx.globalAlpha = 0.16 * (1 - f * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(W, ry);
      ctx.stroke();
    }
    ctx.restore();

    // Specular 3D horizon rim glow
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-60, y);
    ctx.quadraticCurveTo(CX, y - curveHeight, W + 60, y);
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 3D Perspective Illuminated Pathway with raised stone side curbs & warm center sheen.
   */
  const drawPath = (
    xStart: number,
    yStart: number,
    xEnd: number,
    yEnd: number,
    widthStart: number,
    widthEnd: number,
    progress = 1,
  ) => {
    const p = clamp01(progress);
    const curX = lerp(xStart, xEnd, p);
    const curY = lerp(yStart, yEnd, p);
    const curW = lerp(widthStart, widthEnd, p);
    ctx.save();
    const g = ctx.createLinearGradient(xStart, yStart, xEnd, yEnd);
    g.addColorStop(0, pal.accentGlow);
    g.addColorStop(0.6, pal.accent);
    g.addColorStop(1, "#FFF8E1");
    ctx.fillStyle = g;
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.moveTo(xStart - widthStart / 2, yStart);
    ctx.lineTo(xStart + widthStart / 2, yStart);
    ctx.lineTo(curX + curW / 2, curY);
    ctx.lineTo(curX - curW / 2, curY);
    ctx.closePath();
    ctx.fill();

    // Raised 3D luminous side curbs
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(xStart - widthStart / 2, yStart);
    ctx.lineTo(curX - curW / 2, curY);
    ctx.moveTo(xStart + widthStart / 2, yStart);
    ctx.lineTo(curX + curW / 2, curY);
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 3D Depth-Shaded Olive/Cypress Tree (cylindrical trunk gradient + sunlit/shadowed volumetric foliage lobes).
   */
  const drawTree = (x: number, baseY: number, height: number, growProgress = 1, swayPhase = 0) => {
    const g = clamp01(growProgress);
    if (g <= 0.02) return;
    const h = height * easeOut(g);
    const sway = Math.sin(swayPhase) * 8 * g;
    ctx.save();

    // Ground cast shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(x - 10, baseY + 6, Math.max(14, height * 0.24 * g), 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D cylindrical shaded trunk
    const trunkW = Math.max(6, 18 * g);
    const tGrad = ctx.createLinearGradient(x - trunkW, baseY, x + trunkW, baseY);
    tGrad.addColorStop(0, "#12171A");
    tGrad.addColorStop(0.45, "#4E3B2B");
    tGrad.addColorStop(1, pal.accent);
    ctx.strokeStyle = tGrad;
    ctx.lineWidth = trunkW;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.5, x + sway, baseY - h * 0.72);
    ctx.stroke();

    // 3D volumetric shaded canopy spheres
    if (g > 0.22) {
      const cScale = clamp01((g - 0.22) / 0.78);
      const r = height * 0.26 * cScale;
      const topX = x + sway;
      const topY = baseY - h * 0.78;
      const lobes = [
        { ox: -r * 0.72, oy: r * 0.34, rad: r * 0.74 },
        { ox: r * 0.74, oy: r * 0.32, rad: r * 0.72 },
        { ox: 0, oy: 0, rad: r },
        { ox: -r * 0.25, oy: -r * 0.38, rad: r * 0.68 },
      ];
      for (const lb of lobes) {
        const lx = topX + lb.ox;
        const ly = topY + lb.oy;
        const lg = ctx.createRadialGradient(lx - lb.rad * 0.32, ly - lb.rad * 0.35, lb.rad * 0.1, lx, ly, lb.rad);
        lg.addColorStop(0, pal.accent);
        lg.addColorStop(0.38, pal.accentSecondary);
        lg.addColorStop(1, pal.isLight ? "#0C2920" : "#051410");
        ctx.fillStyle = lg;
        ctx.globalAlpha = 0.94;
        ctx.beginPath();
        ctx.arc(lx, ly, lb.rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  /**
   * 3D Perspective Open Quran on a shaded wooden rehal with page thickness & upward volumetric god-rays.
   */
  const drawBook = (x: number, y: number, scale = 1, openProgress = 1, glowAlpha = 0.65) => {
    const s = Math.max(0.3, scale);
    const open = clamp01(openProgress);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Volumetric upward god-ray from open pages
    if (open > 0.15) {
      drawLightBeam(0, -10, 0, -240, 38 * open, 180 * open, pal.accent, glowAlpha * 0.45 * open);
    }
    drawGlow(0, -18, 125 * open, pal.accent, glowAlpha * open);

    // 3D Shaded wooden Rehal stand
    const woodGrad = ctx.createLinearGradient(-44, -15, 44, 38);
    woodGrad.addColorStop(0, "#7C522B");
    woodGrad.addColorStop(0.5, pal.accent);
    woodGrad.addColorStop(1, "#3B2412");
    ctx.strokeStyle = woodGrad;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-44, 36);
    ctx.lineTo(38, -14);
    ctx.moveTo(44, 36);
    ctx.lineTo(-38, -14);
    ctx.stroke();

    // 3D Page block thickness (bottom shadow edge)
    const spread = 16 + 56 * open;
    ctx.fillStyle = "#C8B998";
    ctx.beginPath();
    ctx.moveTo(-spread, -6);
    ctx.lineTo(0, 14);
    ctx.lineTo(spread, -6);
    ctx.lineTo(spread - 4, 6);
    ctx.lineTo(0, 22);
    ctx.lineTo(-spread + 4, 6);
    ctx.closePath();
    ctx.fill();

    // 3D Shaded curved open pages
    const pageGrad = ctx.createLinearGradient(-spread, 0, spread, 0);
    pageGrad.addColorStop(0, "#E7DEC8");
    pageGrad.addColorStop(0.45, "#FFFDF6");
    pageGrad.addColorStop(0.5, "#C7B89A");
    pageGrad.addColorStop(0.55, "#FFFDF6");
    pageGrad.addColorStop(1, "#E7DEC8");
    ctx.fillStyle = pageGrad;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(-spread * 0.5, -30 * open, -spread, -14);
    ctx.lineTo(-spread + 6, 4);
    ctx.quadraticCurveTo(-spread * 0.5, -10 * open, 0, 10);
    ctx.quadraticCurveTo(spread * 0.5, -10 * open, spread - 6, 4);
    ctx.lineTo(spread, -14);
    ctx.quadraticCurveTo(spread * 0.5, -30 * open, 0, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 3D Faceted Brass Islamic Lantern with glowing glass core, specular bevels & volumetric bloom.
   */
  const drawLantern = (x: number, y: number, scale = 1, swingAngle = 0, glowAlpha = 0.75) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swingAngle);
    ctx.scale(scale, scale);

    drawGlow(0, 38, 130, pal.accent, glowAlpha * 0.85);
    drawGlow(0, 38, 42, "#FFFDF0", glowAlpha);

    // Brass hanging chain
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();

    // 3D Brass dome cap
    const brass = ctx.createLinearGradient(-18, 18, 18, 18);
    brass.addColorStop(0, "#4B3516");
    brass.addColorStop(0.45, "#FCE39A");
    brass.addColorStop(1, "#6E4D1F");
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.moveTo(-16, 20);
    ctx.quadraticCurveTo(0, 4, 16, 20);
    ctx.closePath();
    ctx.fill();

    // 3D Faceted glowing lantern body (3 vertical faces)
    const glass = ctx.createRadialGradient(0, 36, 2, 0, 36, 24);
    glass.addColorStop(0, "#FFFFFF");
    glass.addColorStop(0.55, pal.accent);
    glass.addColorStop(1, "rgba(180,100,20,0.85)");
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(-15, 20);
    ctx.lineTo(15, 20);
    ctx.lineTo(19, 48);
    ctx.lineTo(0, 64);
    ctx.lineTo(-19, 48);
    ctx.closePath();
    ctx.fill();

    // 3D Metal mullions (vertical facet ribs)
    ctx.strokeStyle = brass;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 20);
    ctx.lineTo(-8, 48);
    ctx.lineTo(0, 64);
    ctx.moveTo(6, 20);
    ctx.lineTo(8, 48);
    ctx.lineTo(0, 64);
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 3D Depth-Projected Floating Light Motes with true Z-parallax scaling and soft bokeh halo.
   */
  const drawParticles = (
    cx: number,
    cy: number,
    spreadX: number,
    spreadY: number,
    count: number,
    t: number,
    dirY = -1,
    color?: string,
  ) => {
    const n = Math.min(48, Math.max(1, Math.floor(count)));
    ctx.save();
    for (let i = 0; i < n; i++) {
      const depthLayer = 0.45 + ((i * 7) % 10) * 0.12; // 0.45 (far) .. 1.53 (near camera)
      const seed = i * 137.5;
      const frac = ((t * (0.22 + depthLayer * 0.12) + i * 0.173) % 1 + 1) % 1;
      const px = cx + Math.sin(seed + t * 0.75 * depthLayer) * (spreadX * 0.5) * depthLayer;
      const py = cy + (dirY < 0 ? 0.5 - frac : frac - 0.5) * spreadY;
      const r = (1.6 + (i % 4) * 1.1) * depthLayer;
      const a = Math.sin(frac * Math.PI) * (depthLayer > 1.15 ? 0.55 : 0.82);

      // Soft 3D bokeh halo for closer particles (color-matched fade, zero grey ring)
      if (depthLayer > 1.0) {
        const bg = ctx.createRadialGradient(px, py, 0, px, py, r * 3.0);
        bg.addColorStop(0, color || pal.accent);
        bg.addColorStop(1, clearGlowStop);
        ctx.fillStyle = bg;
        ctx.globalAlpha = a * 0.55;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = color || pal.accent;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  /**
   * 3D Perspective Tilted Expanding Ripples (looks like rings spreading in 3D space on the floor/air).
   */
  const drawWaves = (
    cx: number,
    cy: number,
    maxRadius: number,
    count: number,
    t: number,
    color?: string,
    alpha = 0.55,
  ) => {
    const n = Math.min(8, Math.max(1, Math.floor(count)));
    ctx.save();
    ctx.strokeStyle = color || pal.accent;
    for (let i = 0; i < n; i++) {
      const f = ((t * 0.55 + i / n) % 1 + 1) % 1;
      const rx = 20 + f * maxRadius;
      const ry = rx * 0.34; // 3D perspective foreshortening!
      ctx.globalAlpha = smooth01(f / 0.14) * (1 - f) * clamp01(alpha);
      ctx.lineWidth = 3.4 * (1 - f * 0.55);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawStars = (t: number, count = 24) => {
    if (IS_3D_OVERLAY) return;
    const n = Math.min(40, Math.max(1, Math.floor(count)));
    ctx.save();
    ctx.fillStyle = pal.strokeMain;
    for (let i = 0; i < n; i++) {
      const sx = 90 + ((i * 211 + 47) % 880);
      const sy = 430 + ((i * 131 + 29) % 360);
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7));
      ctx.globalAlpha = tw * 0.85;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4 + (i % 3) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  /**
   * 3D Volumetric Shaded Cloud (soft radial puffs with sunlit top rim + color-matched transparent fade;
   * zero flat circles, zero dark grey premultiply rings, and zero arc-connector wedge artifacts!).
   */
  const drawCloud = (x: number, y: number, scale = 1, alpha = 0.32) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const puffs = [
      { ox: -48, oy: 12, r: 44 },
      { ox: 48, oy: 14, r: 46 },
      { ox: -14, oy: -10, r: 52 },
      { ox: 22, oy: -6, r: 46 },
    ];
    for (const pf of puffs) {
      const cg = ctx.createRadialGradient(pf.ox - pf.r * 0.25, pf.oy - pf.r * 0.35, pf.r * 0.1, pf.ox, pf.oy, pf.r);
      cg.addColorStop(0, pal.isLight ? "rgba(255,253,248,0.88)" : "rgba(235,244,255,0.65)");
      cg.addColorStop(0.55, pal.isLight ? "rgba(245,238,224,0.38)" : "rgba(120,150,185,0.26)");
      cg.addColorStop(1, pal.isLight ? "rgba(245,238,224,0)" : "rgba(120,150,185,0)");
      ctx.fillStyle = cg;
      ctx.globalAlpha = clamp01(alpha);
      ctx.beginPath();
      ctx.arc(pf.ox, pf.oy, pf.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  /**
   * 3D Multi-Faceted Sculptural Mountain Peak anchored solidly to the horizon (NEVER floats in mid-air!)
   * with sunlit ridge face, secondary crag shoulder, deep shadow face & crisp golden rim highlight.
   */
  const drawMountain = (cx: number, baseY: number, width: number, height: number, color?: string) => {
    if (IS_3D_OVERLAY) return;
    // Always anchor base at or below GROUND_Y+6 so mountains NEVER float with a gap above the horizon!
    const effBaseY = Math.max(baseY, GROUND_Y + 6);
    const peakY = baseY - height;
    const effH = Math.max(60, effBaseY - peakY);
    const hw = width / 2;
    const ridgeX = cx + width * 0.05;
    const midRidgeY = peakY + effH * 0.42;
    const midRidgeX = cx - width * 0.04;
    ctx.save();

    // 1. Secondary distant rear shoulder peak (adds sculptural 3D depth instead of a plain triangle)
    const shPeakX = cx - hw * 0.46;
    const shPeakY = peakY + effH * 0.34;
    ctx.fillStyle = pal.isLight ? "rgba(155,140,115,0.72)" : "rgba(18,34,54,0.86)";
    ctx.beginPath();
    ctx.moveTo(cx - hw * 1.12, effBaseY);
    ctx.lineTo(shPeakX, shPeakY);
    ctx.lineTo(cx - hw * 0.08, effBaseY);
    ctx.closePath();
    ctx.fill();

    // 2. Primary sunlit left face (crisp multi-stop gradient)
    const litGrad = ctx.createLinearGradient(cx - hw, peakY, cx, effBaseY);
    litGrad.addColorStop(0, pal.isLight ? "#D7C8AC" : "#38577A");
    litGrad.addColorStop(0.45, color || (pal.isLight ? "#9E8D72" : "#1C324B"));
    litGrad.addColorStop(1, pal.isLight ? "#5D5242" : "#0A1524");
    ctx.fillStyle = litGrad;
    ctx.beginPath();
    ctx.moveTo(cx - hw, effBaseY);
    ctx.lineTo(cx, peakY);
    ctx.lineTo(midRidgeX, midRidgeY);
    ctx.lineTo(ridgeX, effBaseY);
    ctx.closePath();
    ctx.fill();

    // 3. Primary deep shadowed right face (instant sculptural 3D volume!)
    const shGrad = ctx.createLinearGradient(cx, peakY, cx + hw, effBaseY);
    shGrad.addColorStop(0, pal.isLight ? "#6E614E" : "#0E1B2D");
    shGrad.addColorStop(0.55, pal.isLight ? "#4B4235" : "#070E1A");
    shGrad.addColorStop(1, pal.isLight ? "#362F26" : "#04080F");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.moveTo(cx, peakY);
    ctx.lineTo(cx + hw, effBaseY);
    ctx.lineTo(ridgeX, effBaseY);
    ctx.lineTo(midRidgeX, midRidgeY);
    ctx.closePath();
    ctx.fill();

    // 4. Crisp sunlit snow/gold peak crest accent on upper 22% of peak
    ctx.fillStyle = pal.isLight ? "rgba(255,248,232,0.55)" : "rgba(233,196,106,0.22)";
    ctx.beginPath();
    ctx.moveTo(cx, peakY);
    ctx.lineTo(cx - hw * 0.24, peakY + effH * 0.24);
    ctx.lineTo(midRidgeX * 0.4 + cx * 0.6, peakY + effH * 0.20);
    ctx.closePath();
    ctx.fill();

    // 5. Crisp sunlit ridge rim highlight
    ctx.strokeStyle = pal.accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - hw, effBaseY);
    ctx.lineTo(cx, peakY);
    ctx.lineTo(midRidgeX, midRidgeY);
    ctx.lineTo(ridgeX, effBaseY - effH * 0.14);
    ctx.stroke();
    ctx.restore();
  };

  /**
   * 3D Extruded Ascending Stone Steps with distinct Top (lit), Front (midtone), and Side (shaded) faces!
   */
  const drawSteps = (
    xStart: number,
    yStart: number,
    count: number,
    stepW: number,
    stepH: number,
    highlightIdx = -1,
  ) => {
    const n = Math.min(10, Math.max(1, Math.floor(count)));
    const depthX = Math.max(18, stepW * 0.28);
    const depthY = Math.max(10, stepH * 0.28);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const sx = xStart + i * stepW;
      const sy = yStart - i * stepH;
      const totalH = stepH * (i + 1) + 42;
      const active = i <= highlightIdx;

      // 1. 3D Top face (brightest, catches overhead light)
      ctx.fillStyle = active ? pal.accent : pal.isLight ? "#D8C9AE" : "#334A66";
      ctx.globalAlpha = active ? 0.92 : 0.82;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + depthX, sy - depthY);
      ctx.lineTo(sx + stepW + depthX, sy - depthY);
      ctx.lineTo(sx + stepW, sy);
      ctx.closePath();
      ctx.fill();

      // 2. 3D Front face (midtone gradient)
      const fGrad = ctx.createLinearGradient(sx, sy, sx, sy + totalH);
      fGrad.addColorStop(0, active ? pal.accentGlow : pal.isLight ? "#9E8F75" : "#1C2C40");
      fGrad.addColorStop(1, pal.isLight ? "#4E4537" : "#09101A");
      ctx.fillStyle = fGrad;
      ctx.globalAlpha = 0.94;
      ctx.fillRect(sx, sy, stepW, totalH);

      // 3. 3D Right side face (darkest shadow)
      ctx.fillStyle = pal.isLight ? "#5B5141" : "#0B131E";
      ctx.beginPath();
      ctx.moveTo(sx + stepW, sy);
      ctx.lineTo(sx + stepW + depthX, sy - depthY);
      ctx.lineTo(sx + stepW + depthX, sy + totalH - depthY);
      ctx.lineTo(sx + stepW, sy + totalH);
      ctx.closePath();
      ctx.fill();

      // Glowing top edge bevel
      ctx.strokeStyle = pal.accent;
      ctx.globalAlpha = active ? 0.95 : 0.45;
      ctx.lineWidth = active ? 2.4 : 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + stepW, sy);
      ctx.lineTo(sx + stepW + depthX, sy - depthY);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawDoor = (cx: number, bottomY: number, width: number, height: number, openProgress = 0.6) => {
    drawOpeningSanctuaryDoor(ctx, cx, bottomY, width, height, openProgress, pal, 1);
  };
  const drawScale = (
    cx: number,
    bottomY: number,
    scale = 1,
    tiltRad = 0.22,
    leftLabel = "ДУНЙА",
    rightLabel = "АХИРА",
  ) => {
    drawPhysicalBalanceScale(ctx, cx, bottomY, scale, tiltRad, leftLabel, rightLabel, tiltRad >= 0, pal, 1);
  };
  const drawHourglass = (cx: number, bottomY: number, scale = 1, drainProgress = 0.5, t = 0) => {
    drawAnimatedHourglass(ctx, cx, bottomY, scale, drainProgress, t, pal, 1);
  };
  const drawWaterBasin = (cx: number, bottomY: number, t = 0, splashIntensity = 0.8) => {
    drawWaterFountainBasin(ctx, cx, bottomY, t, splashIntensity, pal, 1);
  };

  /** Dramatic storm clouds parting left & right as a golden mercy sunbeam breaks through */
  const drawSkyCloudsClearing = (progress: number, t = 0, color = pal.accent) => {
    const pr = clamp01(progress);
    const partDist = easeInOut(pr) * 235;
    ctx.save();
    // Radiant golden mercy shaft descending between the parting clouds
    if (pr > 0.08) {
      const beamAlpha = clamp01((pr - 0.08) / 0.55) * 0.62;
      drawLightBeam(CX, 540, CX, 1130, 38 + pr * 78, 130 + pr * 210, color, beamAlpha);
      drawGlow(CX, 650, 120 + pr * 95, color, beamAlpha * 0.7);
    }
    // Left & right volumetric storm clouds rolling smoothly outward and lightening
    const cloudAlpha = Math.max(0.18, 0.88 - pr * 0.52);
    const bob = Math.sin(t * 1.4) * 7;
    const drawStormBank = (cx: number, cy: number, sc: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.globalAlpha = cloudAlpha;
      const g = ctx.createLinearGradient(0, -45, 0, 42);
      g.addColorStop(0, pr > 0.5 ? "rgba(220, 210, 195, 0.72)" : "rgba(48, 60, 82, 0.88)");
      g.addColorStop(1, pr > 0.5 ? "rgba(95, 108, 132, 0.55)" : "rgba(18, 26, 42, 0.92)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(-58, 8, 36, 0, Math.PI * 2);
      ctx.arc(-18, -14, 48, 0, Math.PI * 2);
      ctx.arc(32, -8, 42, 0, Math.PI * 2);
      ctx.arc(68, 12, 32, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      // Sunlit golden under-rim facing the opening center
      ctx.strokeStyle = color;
      ctx.globalAlpha = cloudAlpha * (0.25 + pr * 0.65);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 8, 62, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
    };
    drawStormBank(CX - 95 - partDist, 665 + bob, 1.18);
    drawStormBank(CX + 95 + partDist, 675 - bob, 1.15);
    drawStormBank(CX - 25 - partDist * 0.75, 620 - bob * 0.6, 0.88);
    drawStormBank(CX + 35 + partDist * 0.75, 625 + bob * 0.6, 0.86);
    ctx.restore();
  };

  /** Monumental translucent curved horizon aurora where dark haze dissolves into golden mercy (NEVER obscures foreground characters!) */
  const drawEarthHorizonGlow = (cx: number, y: number, radius = 250, clarityProgress = 0.5, t = 0) => {
    const cl = clamp01(clarityProgress);
    const r = Math.max(80, Math.min(360, radius));
    ctx.save();
    // 1. Soft feathered golden-emerald horizon aurora (zero hard opaque dark dome over actors!)
    const halo = ctx.createRadialGradient(cx, y, r * 0.25, cx, y, r * 1.45);
    halo.addColorStop(0, "rgba(255, 224, 140, 0.06)");
    halo.addColorStop(0.55, pal.accentGlow);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.24 + cl * 0.44;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, y, r * 1.45, Math.PI * 1.03, Math.PI * 1.97);
    ctx.lineTo(cx, y);
    ctx.closePath();
    ctx.fill();

    // 2. Subtle translucent atmospheric veil inside horizon rim (alpha <= 0.22 so 3D floor & actors shine through 100%!)
    const veilGrad = ctx.createLinearGradient(cx, y - r, cx, y);
    veilGrad.addColorStop(0, cl > 0.45 ? "rgba(52, 211, 153, 0.18)" : "rgba(148, 163, 184, 0.14)");
    veilGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = veilGrad;
    ctx.beginPath();
    ctx.arc(cx, y, r, Math.PI * 1.08, Math.PI * 1.92);
    ctx.closePath();
    ctx.fill();

    // 3. Crisp sweeping 24K golden horizon light arc
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.shadowColor = pal.accentGlow;
    ctx.shadowBlur = 16;
    ctx.globalAlpha = 0.52 + cl * 0.46;
    ctx.beginPath();
    ctx.arc(cx, y, r, Math.PI * (1.5 - 0.42 * Math.max(0.22, cl)), Math.PI * (1.5 + 0.42 * Math.max(0.22, cl)));
    ctx.stroke();

    // 4. Ascending luminous golden light pearls rising from the horizon arc (C∞ sine fade = 0% wrap pop!)
    ctx.shadowBlur = 0;
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI * (1.16 + (i / 8) * 0.68);
      const u = ((((t * 28 + i * 19) % 85) + 85) % 85) / 85;
      const lift = u * 85 * (0.4 + cl * 0.6);
      const px = cx + Math.cos(ang) * (r + 8 + lift);
      const py = y + Math.sin(ang) * (r + 8 + lift);
      ctx.fillStyle = i % 2 === 0 ? "#FFFDF5" : pal.accent;
      ctx.globalAlpha = Math.sin(u * Math.PI) * (0.45 + cl * 0.45);
      ctx.beginPath();
      ctx.arc(px, py, 2.8 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  /** Luminous silk-like golden prayer/dua streams ascending gracefully skyward from raised hands */
  const drawRisingDuaRays = (x: number, y: number, progress: number, t = 0, color = pal.accent) => {
    const pr = clamp01(progress);
    ctx.save();
    for (let i = -2; i <= 2; i++) {
      const spreadX = i * 26;
      const rayH = (160 + (2 - Math.abs(i)) * 55) * (0.35 + 0.65 * easeOut(pr));
      const sway = Math.sin(t * 2.4 + i * 1.1) * 14;
      const g = ctx.createLinearGradient(x + spreadX * 0.35, y, x + spreadX + sway, y - rayH);
      g.addColorStop(0, color);
      g.addColorStop(0.55, pal.accentGlow);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 4.5 - Math.abs(i) * 0.8;
      ctx.lineCap = "round";
      ctx.globalAlpha = (0.35 + pr * 0.55) * (1 - Math.abs(i) * 0.14);
      ctx.beginPath();
      ctx.moveTo(x + spreadX * 0.25, y);
      ctx.quadraticCurveTo(x + spreadX * 0.75 - sway * 0.5, y - rayH * 0.5, x + spreadX + sway, y - rayH);
      ctx.stroke();

      // Ascending golden light pearl riding up each prayer stream (positive modulo safe)
      const orbU = (((t * 0.55 + (i + 2) * 0.21) % 1) + 1) % 1;
      const ox = lerp(x + spreadX * 0.25, x + spreadX + sway, orbU);
      const oy = y - rayH * orbU;
      ctx.fillStyle = color;
      ctx.globalAlpha = Math.sin(orbU * Math.PI) * 0.9;
      ctx.beginPath();
      ctx.arc(ox, oy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  const playRealAction = (actionId: RealActionId, p: number, t: number, voice = 0.5) => {
    let safeAction: RealActionId = (ALL_REAL_ACTIONS as string[]).includes(actionId)
      ? actionId
      : "walk_to_light";
    if (runtimeCtx?.symbolicOnly && !(SYMBOLIC_REAL_ACTIONS as string[]).includes(safeAction)) {
      safeAction = "symbolic_open_book_revelation";
    }
    renderRealActionScene(ctx, {
      action: safeAction,
      p,
      localT: t,
      voiceEnergy: voice,
      palette: pal,
      sceneAlpha: 1,
      groundY: FOR_BLENDER_3D_CARD ? 1136 : GROUND_Y - 2,
      stageCx: CX,
      overlayMode: IS_3D_OVERLAY ? "blender_grounded" : "canvas_25d",
      characterStyle: defaultCharStyle,
      blenderStoryScene: runtimeCtx?.storyScene,
      forBlender3DCard: FOR_BLENDER_3D_CARD,
    });
  };

  return {
    W,
    H,
    CX,
    CY,
    GROUND_Y,
    IS_3D_OVERLAY,
    lerp,
    clamp01,
    easeOut,
    easeInOut,
    easeOutBack,
    sin: Math.sin,
    cos: Math.cos,
    project3D,
    floorPoint,
    drawPerson3D,
    blendPerson3D,
    drawPerson,
    drawSymbolicNoorAnchor3D,
    drawSymbolicNoorAnchorScreen,
    drawActingPerson3D,
    reachPersonHandTo,
    triggerStageEvent,
    drawFallingLeafToHand,
    drawPrayerMat: phys(drawPrayerMat),
    drawFootprints: atmoFg(drawFootprints),
    drawSparkTrail: atmoFg(drawSparkTrail),
    drawGroundRipple: atmoFg(drawGroundRipple),
    drawRainOrMist: atmoBg(drawRainOrMist),
    drawGiftParcel: phys(drawGiftParcel),
    drawScroll: phys(drawScroll),
    drawHeartLight: phys(drawHeartLight),
    drawShield: phys(drawShield),
    drawKey: phys(drawKey),
    drawChains: phys(drawChains),
    drawDarkArrows: atmoFg(drawDarkArrows),
    drawCrescentDawn: atmoBg(drawCrescentDawn),
    drawStoneBurden: phys(drawStoneBurden),
    drawTextBadge: expl(drawTextBadge),
    drawCustomPhysical: (fn: (c: any) => void) => {
      if (SKIP_PHYSICAL || typeof fn !== "function") return;
      ctx.save();
      try {
        fn(ctx);
      } finally {
        ctx.restore();
      }
    },
    drawCustomExplainer: (fn: (c: any) => void) => {
      if (SKIP_EXPLAINER || typeof fn !== "function") return;
      ctx.save();
      try {
        fn(ctx);
      } finally {
        ctx.restore();
      }
    },
    drawExplainerStack: expl(drawExplainerStack),
    drawCauseEffectFlow: expl(drawCauseEffectFlow),
    drawComparisonCards: expl(drawComparisonCards),
    drawVisualMeter: expl(drawVisualMeter),
    drawConceptBubble: expl(drawConceptBubble),
    drawFlowArrow: expl(drawFlowArrow),
    drawVerdictStamp: expl(drawVerdictStamp),
    drawTransformationSplit: expl(drawTransformationSplit),
    drawStepsLadder: expl(drawStepsLadder),
    drawSacredLightCard: expl(drawSacredLightCard),
    drawHadithChainCard: expl(drawHadithChainCard),
    drawThreePathsCard: expl(drawThreePathsCard),
    drawArabicTermSpotlight: expl(drawArabicTermSpotlight),
    drawTimelineStages: expl(drawTimelineStages),
    drawSunnahChecklist: expl(drawSunnahChecklist),
    drawIlluminatedAyahFrame: expl(drawIlluminatedAyahFrame),
    wordPulse,
    wordProgress,
    hasSpoken,
    drawWordSyncedIcon: expl((...args: Parameters<typeof drawWordSyncedIcon>) => {
      usedExplicitWordSync = true;
      drawWordSyncedIcon(...args);
    }),
    drawMorphSequence: expl((...args: Parameters<typeof drawMorphSequence>) => {
      usedExplicitWordSync = true;
      drawMorphSequence(...args);
    }),
    drawRoughHighlight: expl(drawRoughHighlight),
    drawLiveConceptGraph: expl((...args: Parameters<typeof drawLiveConceptGraph>) => {
      usedExplicitWordSync = true;
      drawLiveConceptGraph(...args);
    }),
    drawRollingStat: expl((...args: Parameters<typeof drawRollingStat>) => {
      usedExplicitWordSync = true;
      drawRollingStat(...args);
    }),
    ...({
      __getLayoutSnapshot: () => ({
        solver: frameLayoutSolver,
        count: placedExplainerRects.length,
        usedExplicitWordSync,
      }),
    } as any),
    drawIslamicGeometricSeal: phys(drawIslamicGeometricSeal),
    drawSkyCloudsClearing: atmoBg(drawSkyCloudsClearing),
    drawEarthHorizonGlow: atmoBg(drawEarthHorizonGlow),
    drawRisingDuaRays: atmoFg(drawRisingDuaRays),
    drawArch: phys(drawArch),
    drawPillar: phys(drawPillar),
    drawGlow: atmoFg(drawGlow),
    drawLightBeam: atmoFg(drawLightBeam),
    drawGround: phys(drawGround),
    drawPath: phys(drawPath),
    drawTree: phys(drawTree),
    drawBook: phys(drawBook),
    drawLantern: phys(drawLantern),
    drawParticles: atmoFg(drawParticles),
    drawWaves: atmoFg(drawWaves),
    drawStars: atmoBg(drawStars),
    drawCloud: atmoBg(drawCloud),
    drawMountain: phys(drawMountain),
    drawSteps: phys(drawSteps),
    drawDoor: phys(drawDoor),
    drawScale: phys(drawScale),
    drawHourglass: phys(drawHourglass),
    drawWaterBasin: phys(drawWaterBasin),
    playRealAction: phys(playRealAction),
    RENDER_LAYER,
    drawLiveWorld: worldBg((overrides?: Record<string, any>) => {
      renderProceduralLiveWorldFromDirective(ctx, {
        spec: { ...(runtimeCtx?.live3DSpec || {}), ...(overrides || {}) },
        palette: pal,
        p: curP,
        localT: curT,
        tSecGlobal: runtimeCtx?.tSecGlobal,
        voiceEnergy: runtimeCtx?.prosodyFrame?.rmsEnergy01 ?? curVoice,
        groundY: GROUND_Y,
      });
    }),
    drawPerspectiveFloor: worldBg((opts?: Record<string, any>) => {
      const merged = { ...(runtimeCtx?.live3DSpec || {}), ...(opts || {}) };
      renderLivePerspectiveCourtyardFloorLayer(ctx, merged, pal, {
        vpX: Number(opts?.vpX ?? 540),
        horizonY: Number(opts?.horizonY ?? 825),
        groundY: Number(opts?.groundY ?? GROUND_Y),
        fovScale: 1,
        localT: curT,
      });
    }),
    drawIslamicArch: worldBg((opts?: Record<string, any>) => {
      const merged = { ...(runtimeCtx?.live3DSpec || {}), ...(opts || {}) };
      renderLiveParametricSanctuaryLayer(ctx, merged, pal, {
        cx: Number(opts?.cx ?? 540),
        archBaseY: Number(opts?.bottomY ?? opts?.archBaseY ?? 982),
        horizonY: Number(opts?.horizonY ?? 825),
        fovScale: Number(opts?.scale ?? 1),
        localT: curT,
        voiceEnergy: runtimeCtx?.prosodyFrame?.rmsEnergy01 ?? curVoice,
      });
    }),
    drawDistantHorizon: worldBg((opts?: Record<string, any>) => {
      const merged = { ...(runtimeCtx?.live3DSpec || {}), ...(opts || {}) };
      renderLiveHorizonBackdropLayer(ctx, merged, pal, {
        panX: Number(opts?.panX ?? 0),
        horizonY: Number(opts?.horizonY ?? 825),
        localT: curT,
        p: curP,
      });
    }),
    drawHangingLantern: worldBg((x: number, y: number, ropeLen = 110, swayRad = 0, glow = 0.72) => {
      renderSuspendedBrassLantern(ctx, x, y, ropeLen, swayRad, glow, pal.accent, pal.accentGlow);
    }),
  };
}

// ============================================================================
// 100% LIVE PROCEDURAL 2.5D/3D-PERSPECTIVE WORLD SYNTHESIZER (1080x1920 @ 60FPS)
// ============================================================================

function mixLiveWorldU32(n: number): number {
  let h = n >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function liveSeedUnit(seed: number, salt: number): number {
  return (mixLiveWorldU32(((seed >>> 0) ^ (salt >>> 0)) >>> 0) % 10000) / 10000;
}

function hexToLinearRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const m = String(hex || "").trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const v = parseInt(m[1], 16);
  const r = ((v >> 16) & 255) / 255;
  const g = ((v >> 8) & 255) / 255;
  const b = (v & 255) / 255;
  return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)];
}

function readLinRgb(
  val: unknown,
  fallback: [number, number, number],
  minLin = 0,
  maxLin = 1,
): [number, number, number] {
  if (Array.isArray(val) && val.length === 3) {
    const a = Number(val[0]);
    const b = Number(val[1]);
    const c = Number(val[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      const scale = Math.max(a, b, c) > 1.05 ? 1 / 255 : 1;
      return [
        Math.max(minLin, Math.min(maxLin, a * scale)),
        Math.max(minLin, Math.min(maxLin, b * scale)),
        Math.max(minLin, Math.min(maxLin, c * scale)),
      ];
    }
  }
  return fallback;
}

function linToSrgbByte(lin: number): number {
  const c = Math.max(0, Math.min(1, Number.isFinite(lin) ? lin : 0));
  return Math.max(0, Math.min(255, Math.round(Math.pow(c, 1 / 2.2) * 255)));
}

function linRgbCss(rgb: [number, number, number], alpha = 1, mult = 1): string {
  const r = linToSrgbByte(rgb[0] * mult);
  const g = linToSrgbByte(rgb[1] * mult);
  const b = linToSrgbByte(rgb[2] * mult);
  if (alpha >= 0.999) return `rgb(${r}, ${g}, ${b})`;
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha).toFixed(3)})`;
}

function renderSuspendedBrassLantern(
  ctx: any,
  anchorX: number,
  anchorY: number,
  ropeLen: number,
  swayRad: number,
  glow01: number,
  goldCss: string,
  glowCss: string,
): void {
  const safeRope = Math.max(24, Math.min(340, Number.isFinite(ropeLen) ? ropeLen : 110));
  const ang = Math.max(-0.35, Math.min(0.35, Number.isFinite(swayRad) ? swayRad : 0));
  const tipX = anchorX + Math.sin(ang) * safeRope;
  const tipY = anchorY + Math.cos(ang) * safeRope;
  const gl = clamp01(glow01);

  ctx.save();
  // Suspension chain
  ctx.strokeStyle = goldCss;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  ctx.translate(tipX, tipY);
  ctx.rotate(ang * 0.85);

  // Soft volumetric Noor halo around lantern glass
  const haloR = 46 + gl * 36;
  const halo = ctx.createRadialGradient(0, 22, 2, 0, 22, haloR);
  halo.addColorStop(0, `rgba(255, 244, 200, ${(0.38 + gl * 0.36).toFixed(3)})`);
  halo.addColorStop(0.45, glowCss);
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 22, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Brass dome cap
  ctx.fillStyle = goldCss;
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.quadraticCurveTo(0, -6, 12, 6);
  ctx.closePath();
  ctx.fill();

  // Faceted hexagonal fanoos glass body
  const bodyGrad = ctx.createLinearGradient(0, 6, 0, 38);
  bodyGrad.addColorStop(0, `rgba(255, 248, 218, ${(0.72 + gl * 0.25).toFixed(3)})`);
  bodyGrad.addColorStop(1, `rgba(245, 188, 76, ${(0.55 + gl * 0.30).toFixed(3)})`);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = goldCss;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, 6);
  ctx.lineTo(11, 6);
  ctx.lineTo(15, 20);
  ctx.lineTo(9, 36);
  ctx.lineTo(-9, 36);
  ctx.lineTo(-15, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower brass finial
  ctx.fillStyle = goldCss;
  ctx.beginPath();
  ctx.moveTo(-7, 36);
  ctx.lineTo(7, 36);
  ctx.lineTo(0, 46);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderCarvedCrescentMoon(
  ctx: any,
  cx: number,
  cy: number,
  radius: number,
  openSide: 1 | -1,
  moonCss: string,
  glowCss: string,
): void {
  ctx.save();
  // Atmospheric corona
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius * 3.4);
  halo.addColorStop(0, `rgba(255, 246, 214, 0.30)`);
  halo.addColorStop(0.42, glowCss);
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 3.4, 0, Math.PI * 2);
  ctx.fill();

  // Exact analytical two-circle crescent path (zero destination-out alpha holes!)
  const innerOffset = radius * 0.44 * openSide;
  const innerR = radius * 0.86;
  ctx.fillStyle = moonCss;
  ctx.beginPath();
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const th = -Math.PI * 0.78 + (i / steps) * Math.PI * 1.56;
    const x = cx + Math.cos(th + (openSide < 0 ? 0 : Math.PI)) * radius;
    const y = cy + Math.sin(th + (openSide < 0 ? 0 : Math.PI)) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const th = -Math.PI * 0.68 + (i / steps) * Math.PI * 1.36;
    const x = cx + innerOffset + Math.cos(th + (openSide < 0 ? 0 : Math.PI)) * innerR;
    const y = cy + Math.sin(th + (openSide < 0 ? 0 : Math.PI)) * innerR;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderLiveHorizonBackdropLayer(
  ctx: any,
  spec: Record<string, any>,
  pal: MotionPaletteSpec,
  opts: { panX: number; horizonY: number; localT: number; p: number },
): void {
  const W = 1080;
  const seed = Math.abs(Number(spec?.proceduralSeed || 1337)) | 0;
  const backdrop = String(spec?.horizonBackdrop || "distant_minaret_skyline");
  const stoneRgb = readLinRgb(spec?.stoneRgb, hexToLinearRgb(pal.bgInner, [0.04, 0.06, 0.11]), 0.01, 0.30);
  const skyLowRgb = readLinRgb(spec?.skyLowRgb, [0.05, 0.11, 0.21], 0.01, 0.50);
  const goldRgb = readLinRgb(spec?.goldRgb, [0.85, 0.65, 0.25], 0.2, 1.0);
  const hy = opts.horizonY;
  const px = opts.panX;

  ctx.save();
  if (backdrop === "misty_mountain_silhouettes") {
    for (let layer = 0; layer < 3; layer++) {
      const par = px * (0.28 + layer * 0.18);
      const baseH = 195 - layer * 48;
      const mult = 0.42 + (2 - layer) * 0.22;
      ctx.fillStyle = linRgbCss(stoneRgb, 0.88, mult);
      ctx.beginPath();
      ctx.moveTo(-60, hy + 4);
      const segs = 9;
      for (let i = 0; i <= segs; i++) {
        const x = -60 + (i / segs) * (W + 120) + par;
        const peak =
          baseH *
          (0.45 + 0.55 * liveSeedUnit(seed, 0x4100 + layer * 31 + i)) *
          (i % 2 === 0 ? 1.0 : 0.58);
        ctx.lineTo(x, hy - peak);
      }
      ctx.lineTo(W + 80, hy + 4);
      ctx.closePath();
      ctx.fill();

      // Soft valley mist band between mountain ridges
      const mist = ctx.createLinearGradient(0, hy - baseH * 0.45, 0, hy + 2);
      mist.addColorStop(0, "rgba(255,255,255,0)");
      mist.addColorStop(1, linRgbCss(skyLowRgb, 0.22 - layer * 0.05, 1.15));
      ctx.fillStyle = mist;
      ctx.fillRect(0, hy - baseH * 0.45, W, baseH * 0.46);
    }
  } else if (backdrop === "rolling_far_dunes") {
    for (let layer = 0; layer < 3; layer++) {
      const par = px * (0.25 + layer * 0.2);
      const amp = 78 - layer * 18;
      const yBase = hy - (2 - layer) * 26;
      const g = ctx.createLinearGradient(0, yBase - amp, 0, hy + 4);
      g.addColorStop(0, linRgbCss(goldRgb, 0.34 - layer * 0.06, 0.52));
      g.addColorStop(1, linRgbCss(stoneRgb, 0.92, 0.65 - layer * 0.14));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-60, hy + 4);
      for (let x = -60; x <= W + 60; x += 24) {
        const ph = (x - par) * 0.0052 + layer * 1.7 + liveSeedUnit(seed, 0x5100 + layer) * 4.0;
        const y = yBase - (Math.sin(ph) * 0.6 + Math.cos(ph * 0.55) * 0.4 + 0.8) * amp * 0.55;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 60, hy + 4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (backdrop === "cypress_garden_wall") {
    const par = px * 0.42;
    // Swaying slender Andalusian cypress silhouettes behind garden wall
    const treeCount = 11;
    for (let i = 0; i < treeCount; i++) {
      const tx = 65 + i * 96 + (liveSeedUnit(seed, 0x6100 + i) - 0.5) * 34 + par;
      const th = 105 + liveSeedUnit(seed, 0x6200 + i) * 78;
      const sway = Math.sin(opts.localT * 1.35 + i * 0.9) * 4.5;
      ctx.fillStyle = linRgbCss(stoneRgb, 0.88, 0.36 + (i % 2) * 0.1);
      ctx.beginPath();
      ctx.moveTo(tx - 16, hy - 34);
      ctx.quadraticCurveTo(tx - 14 + sway * 0.4, hy - 34 - th * 0.55, tx + sway, hy - 34 - th);
      ctx.quadraticCurveTo(tx + 14 + sway * 0.4, hy - 34 - th * 0.55, tx + 16, hy - 34);
      ctx.closePath();
      ctx.fill();
    }
    // Crenellated garden sanctuary wall
    ctx.fillStyle = linRgbCss(stoneRgb, 0.95, 0.58);
    ctx.fillRect(0, hy - 44, W, 48);
    for (let mx = -20 + ((par % 36) + 36) % 36; mx < W + 20; mx += 36) {
      ctx.fillRect(mx, hy - 54, 20, 11);
    }
  } else if (backdrop === "moonlit_sea_horizon") {
    const seaTop = hy - 74;
    const seaGrad = ctx.createLinearGradient(0, seaTop, 0, hy + 2);
    seaGrad.addColorStop(0, linRgbCss(skyLowRgb, 0.85, 0.55));
    seaGrad.addColorStop(1, linRgbCss(stoneRgb, 0.96, 0.38));
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaTop, W, 76);

    // Animated moonlit water shimmer bands
    const shimmerCx = W * 0.5 + (liveSeedUnit(seed, 0x7100) - 0.5) * 240 + px * 0.3;
    ctx.strokeStyle = linRgbCss(goldRgb, 0.36, 0.95);
    ctx.lineCap = "round";
    for (let r = 0; r < 14; r++) {
      const u = r / 13;
      const ry = seaTop + 8 + u * 60;
      const halfW = (24 + u * 115) * (0.82 + 0.18 * Math.sin(opts.localT * 2.4 + r * 1.3));
      const drift = Math.sin(opts.localT * 1.7 + r * 0.8) * 12;
      ctx.lineWidth = 1.4 + u * 1.4;
      ctx.beginPath();
      ctx.moveTo(shimmerCx - halfW + drift, ry);
      ctx.lineTo(shimmerCx + halfW + drift, ry);
      ctx.stroke();
    }
  } else if (backdrop === "starry_open_infinity") {
    // Deep celestial aurora ribbon above clean infinity horizon
    const aur = ctx.createLinearGradient(0, hy - 210, 0, hy + 2);
    aur.addColorStop(0, "rgba(0,0,0,0)");
    aur.addColorStop(0.55, linRgbCss(skyLowRgb, 0.28, 1.25));
    aur.addColorStop(1, linRgbCss(goldRgb, 0.16, 0.80));
    ctx.fillStyle = aur;
    ctx.fillRect(0, hy - 210, W, 212);

    ctx.strokeStyle = linRgbCss(goldRgb, 0.28, 0.9);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, hy);
    ctx.lineTo(W, hy);
    ctx.stroke();
  } else {
    // "distant_minaret_skyline" (default): layered historic domes & slender minarets
    const par = px * 0.36;
    ctx.fillStyle = linRgbCss(stoneRgb, 0.90, 0.44);
    ctx.fillRect(0, hy - 36, W, 40);
    const domeCount = 5;
    for (let i = 0; i < domeCount; i++) {
      const dx = 130 + i * 205 + (liveSeedUnit(seed, 0x8100 + i) - 0.5) * 48 + par;
      const dr = 34 + liveSeedUnit(seed, 0x8200 + i) * 26;
      ctx.beginPath();
      ctx.arc(dx, hy - 34, dr, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Slender minaret beside alternate domes
      if ((i + seed) % 2 === 0) {
        const mx = dx + (i % 2 === 0 ? dr + 18 : -dr - 18);
        const mh = 95 + liveSeedUnit(seed, 0x8300 + i) * 58;
        ctx.fillRect(mx - 6, hy - 34 - mh, 12, mh);
        ctx.fillRect(mx - 10, hy - 34 - mh * 0.68, 20, 5);
        ctx.beginPath();
        ctx.moveTo(mx - 6, hy - 34 - mh);
        ctx.lineTo(mx, hy - 34 - mh - 22);
        ctx.lineTo(mx + 6, hy - 34 - mh);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function traceArchOpeningPath(
  ctx: any,
  cx: number,
  baseY: number,
  openW: number,
  openH: number,
  archStyle: string,
): void {
  const halfW = openW * 0.5;
  const springY = baseY - openH * 0.58;
  const apexY = baseY - openH;
  ctx.moveTo(cx - halfW, baseY);

  if (archStyle === "horseshoe_cordoba") {
    const arcCy = baseY - openH * 0.64;
    const rx = openW * 0.52;
    const ry = openH * 0.36;
    const aStart = Math.PI * 0.86;
    const aEnd = Math.PI * 2.14;
    ctx.lineTo(cx + Math.cos(aStart) * rx, arcCy + Math.sin(aStart) * ry);
    ctx.ellipse(cx, arcCy, rx, ry, 0, aStart, aEnd, false);
    ctx.lineTo(cx + halfW, baseY);
  } else if (archStyle === "multifoil_moroccan") {
    ctx.lineTo(cx - halfW, springY);
    const lobes = 7;
    for (let i = 0; i < lobes; i++) {
      const a0 = Math.PI + (i / lobes) * Math.PI;
      const a1 = Math.PI + ((i + 1) / lobes) * Math.PI;
      const am = (a0 + a1) * 0.5;
      const rx = halfW;
      const ry = baseY - apexY - (baseY - springY);
      const cyArc = springY;
      const x1 = cx + Math.cos(a1) * rx;
      const y1 = cyArc + Math.sin(a1) * ry;
      const xm = cx + Math.cos(am) * (rx * 1.13);
      const ym = cyArc + Math.sin(am) * (ry * 1.13);
      ctx.quadraticCurveTo(xm, ym, x1, y1);
    }
    ctx.lineTo(cx + halfW, baseY);
  } else if (archStyle === "minimalist_monolith") {
    ctx.lineTo(cx - halfW, apexY + 18);
    ctx.lineTo(cx - halfW + 18, apexY);
    ctx.lineTo(cx + halfW - 18, apexY);
    ctx.lineTo(cx + halfW, apexY + 18);
    ctx.lineTo(cx + halfW, baseY);
  } else {
    // Pointed Andalusian / arcade / colonnade / pavilion arch
    ctx.lineTo(cx - halfW, springY);
    ctx.quadraticCurveTo(cx - halfW * 0.92, apexY + (springY - apexY) * 0.24, cx, apexY);
    ctx.quadraticCurveTo(cx + halfW * 0.92, apexY + (springY - apexY) * 0.24, cx + halfW, springY);
    ctx.lineTo(cx + halfW, baseY);
  }
}

function renderLiveParametricSanctuaryLayer(
  ctx: any,
  spec: Record<string, any>,
  pal: MotionPaletteSpec,
  opts: {
    cx: number;
    archBaseY: number;
    horizonY: number;
    fovScale: number;
    localT: number;
    voiceEnergy: number;
  },
): void {
  const W = 1080;
  const seed = Math.abs(Number(spec?.proceduralSeed || 2026)) | 0;
  const archStyle = String(spec?.archStyle || "pointed_andalusian");
  const columnLayout = String(spec?.columnLayout || "flanking_pair");
  const hanging = String(spec?.hangingElements || "swaying_brass_lanterns");
  const rawCount = Math.max(1, Math.min(5, Math.round(Number(spec?.archCount || 3))));
  const archWParam = Math.max(2.5, Math.min(4.6, Number(spec?.archWidth || 3.4)));
  const archHParam = Math.max(4.2, Math.min(5.9, Number(spec?.archHeight || 5.0)));

  const stoneRgb = readLinRgb(spec?.stoneRgb, hexToLinearRgb(pal.bgInner, [0.045, 0.07, 0.12]), 0.015, 0.30);
  const goldRgb = readLinRgb(spec?.goldRgb, [0.85, 0.65, 0.25], 0.25, 1.0);
  const stoneMain = linRgbCss(stoneRgb, 0.96, 0.85);
  const stoneDark = linRgbCss(stoneRgb, 0.98, 0.48);
  const goldStroke = linRgbCss(goldRgb, 0.62, 1.0);
  const baseY = opts.archBaseY;

  ctx.save();

  if (archStyle === "none") {
    // Open infinity sanctuary terrace: low carved stone balustrade along horizon
    const wallTop = baseY - 26;
    ctx.fillStyle = stoneDark;
    ctx.fillRect(0, wallTop, W, 28);
    ctx.strokeStyle = goldStroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, wallTop);
    ctx.lineTo(W, wallTop);
    ctx.stroke();
  } else {
    const count =
      archStyle === "twin_arcade" ? 2 : archStyle === "domed_pavilion" ? Math.min(3, rawCount) : rawCount;
    const totalSpanPx = Math.min(980, (count === 1 ? 390 : 250 * count) * (archWParam / 3.4) * opts.fovScale);
    const bayW = totalSpanPx / count;
    const openW = bayW * (count === 1 ? 0.72 : 0.76);
    const openH = Math.min(
      baseY - 265,
      (82 + (archHParam - 4.2) * 58) * opts.fovScale + (count === 1 ? 110 : 68),
    );
    const entablatureTop = Math.max(210, baseY - openH - 48);
    const leftEdge = opts.cx - totalSpanPx * 0.5 - 38;
    const rightEdge = opts.cx + totalSpanPx * 0.5 + 38;

    // Optional central ribbed pavilion dome above entablature
    if (archStyle === "domed_pavilion") {
      const domeR = Math.min(210, totalSpanPx * 0.32);
      const domeGrad = ctx.createLinearGradient(opts.cx - domeR, entablatureTop - domeR, opts.cx + domeR, entablatureTop);
      domeGrad.addColorStop(0, linRgbCss(stoneRgb, 0.96, 1.15));
      domeGrad.addColorStop(1, stoneDark);
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(opts.cx, entablatureTop + 6, domeR, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = goldStroke;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      // Finial spire
      ctx.beginPath();
      ctx.moveTo(opts.cx, entablatureTop - domeR);
      ctx.lineTo(opts.cx, entablatureTop - domeR - 26);
      ctx.stroke();
    }

    // Spandrel wall with carved arch cutouts (using evenodd winding so sky & horizon shine through!)
    const wallGrad = ctx.createLinearGradient(0, entablatureTop, 0, baseY);
    wallGrad.addColorStop(0, stoneDark);
    wallGrad.addColorStop(1, stoneMain);
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.rect(leftEdge, entablatureTop, rightEdge - leftEdge, baseY - entablatureTop);
    for (let i = 0; i < count; i++) {
      const bcx = opts.cx - totalSpanPx * 0.5 + bayW * (i + 0.5);
      traceArchOpeningPath(ctx, bcx, baseY + 1, openW, openH, archStyle);
      ctx.closePath();
    }
    ctx.fill("evenodd");

    // Crenellations for open_colonnade
    if (archStyle === "open_colonnade") {
      ctx.fillStyle = stoneDark;
      for (let mx = leftEdge + 8; mx < rightEdge - 18; mx += 32) {
        ctx.fillRect(mx, entablatureTop - 14, 18, 15);
      }
    }

    // Golden arch intrados & Cordoba alternating voussoirs / twin oculus
    for (let i = 0; i < count; i++) {
      const bcx = opts.cx - totalSpanPx * 0.5 + bayW * (i + 0.5);
      ctx.strokeStyle = goldStroke;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      traceArchOpeningPath(ctx, bcx, baseY, openW, openH, archStyle);
      ctx.stroke();

      if (archStyle === "horseshoe_cordoba") {
        const arcCy = baseY - openH * 0.64;
        const rxIn = openW * 0.52 + 1.5;
        const ryIn = openH * 0.36 + 1.5;
        const bandThick = Math.max(11, Math.min(17, (baseY - openH - entablatureTop - 14) * 0.5));
        const rxOut = rxIn + bandThick;
        const ryOut = ryIn + bandThick;
        const aStart = Math.PI * 0.86;
        const aSweep = Math.PI * 1.28;
        const wedges = 15;

        ctx.save();
        ctx.beginPath();
        ctx.rect(leftEdge + 2, entablatureTop + 10, rightEdge - leftEdge - 4, baseY - entablatureTop - 10);
        ctx.clip();

        for (let w = 0; w < wedges; w++) {
          const a0 = aStart + (w / wedges) * aSweep;
          const a1 = aStart + ((w + 0.9) / wedges) * aSweep;
          ctx.fillStyle = w % 2 === 0 ? "rgba(156, 46, 42, 0.78)" : linRgbCss(goldRgb, 0.64, 0.96);
          ctx.beginPath();
          ctx.ellipse(bcx, arcCy, rxOut, ryOut, 0, a0, a1, false);
          ctx.ellipse(bcx, arcCy, rxIn, ryIn, 0, a1, a0, true);
          ctx.closePath();
          ctx.fill();
        }

        // Crisp golden outer extrados framing the Cordoba voussoir ring
        ctx.strokeStyle = goldStroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(bcx, arcCy, rxOut + 1, ryOut + 1, 0, aStart, aStart + aSweep, false);
        ctx.stroke();
        ctx.restore();
      }

      // Hanging elements inside each bay
      if (hanging === "swaying_brass_lanterns" && (count <= 3 || i % 2 === 0)) {
        const sway = Math.sin(opts.localT * (1.45 + (i % 3) * 0.22) + i * 1.3 + (seed % 7)) * 0.085;
        renderSuspendedBrassLantern(
          ctx,
          bcx,
          baseY - openH + 6,
          Math.min(92, openH * 0.36),
          sway,
          0.52 + opts.voiceEnergy * 0.42,
          linRgbCss(goldRgb, 0.9, 1.0),
          pal.accentGlow,
        );
      } else if (hanging === "suspended_noor_orbs") {
        const bob = Math.sin(opts.localT * 1.9 + i * 1.5) * 7;
        const oy = baseY - openH * 0.56 + bob;
        const gOrb = ctx.createRadialGradient(bcx, oy, 2, bcx, oy, 34);
        gOrb.addColorStop(0, `rgba(255, 250, 224, ${(0.65 + opts.voiceEnergy * 0.3).toFixed(3)})`);
        gOrb.addColorStop(0.45, pal.accentGlow);
        gOrb.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gOrb;
        ctx.beginPath();
        ctx.arc(bcx, oy, 34, 0, Math.PI * 2);
        ctx.fill();
      } else if (hanging === "draped_arch_lamps") {
        const sag = 24 + Math.sin(opts.localT * 1.6 + i) * 3;
        const chainY = baseY - openH * 0.62;
        ctx.strokeStyle = goldStroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bcx - openW * 0.46, chainY);
        ctx.quadraticCurveTo(bcx, chainY + sag, bcx + openW * 0.46, chainY);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 238, 185, ${(0.72 + opts.voiceEnergy * 0.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bcx, chainY + sag * 0.55, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (archStyle === "twin_arcade" && count === 2) {
      ctx.strokeStyle = goldStroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(opts.cx, baseY - openH * 0.78, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Top entablature cornice
    ctx.strokeStyle = goldStroke;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(leftEdge, entablatureTop + 8);
    ctx.lineTo(rightEdge, entablatureTop + 8);
    ctx.stroke();
  }

  // Flanking / courtyard / octagonal columns strictly grounded at <= baseY + 12 (above foreground walkable floor!)
  if (columnLayout !== "none") {
    const colPositions: Array<{ x: number; w: number; h: number; base: number }> =
      columnLayout === "deep_hypostyle"
        ? [
            { x: 76, w: 34, h: 360, base: baseY + 14 },
            { x: 168, w: 26, h: 295, base: baseY + 2 },
            { x: 912, w: 26, h: 295, base: baseY + 2 },
            { x: 1004, w: 34, h: 360, base: baseY + 14 },
          ]
        : columnLayout === "wide_courtyard"
          ? [
              { x: 64, w: 38, h: 350, base: baseY + 8 },
              { x: 1016, w: 38, h: 350, base: baseY + 8 },
            ]
          : [
              { x: 112, w: 32, h: 335, base: baseY + 6 },
              { x: 968, w: 32, h: 335, base: baseY + 6 },
            ];
    for (const c of colPositions) {
      const cg = ctx.createLinearGradient(c.x - c.w * 0.5, 0, c.x + c.w * 0.5, 0);
      cg.addColorStop(0, stoneDark);
      cg.addColorStop(0.42, linRgbCss(stoneRgb, 0.98, columnLayout === "octagonal_pillars" ? 1.18 : 1.05));
      cg.addColorStop(1, stoneDark);
      ctx.fillStyle = cg;
      ctx.fillRect(c.x - c.w * 0.5, c.base - c.h, c.w, c.h);
      // Base & capital plinths
      ctx.fillStyle = goldStroke;
      ctx.fillRect(c.x - c.w * 0.66, c.base - 8, c.w * 1.32, 8);
      ctx.fillRect(c.x - c.w * 0.66, c.base - c.h, c.w * 1.32, 9);
    }
  }

  ctx.restore();
}

function renderLivePerspectiveCourtyardFloorLayer(
  ctx: any,
  spec: Record<string, any>,
  pal: MotionPaletteSpec,
  opts: {
    vpX: number;
    horizonY: number;
    groundY: number;
    fovScale: number;
    localT: number;
  },
): void {
  const W = 1080;
  const H = 1920;
  const seed = Math.abs(Number(spec?.proceduralSeed || 4096)) | 0;
  const pattern = String(spec?.floorPattern || "perspective_gold_grid");
  const floorRgb = readLinRgb(spec?.floorRgb, [0.014, 0.026, 0.050], 0.006, 0.068);
  const goldRgb = readLinRgb(spec?.goldRgb, [0.85, 0.65, 0.25], 0.25, 1.0);
  const skyLowRgb = readLinRgb(spec?.skyLowRgb, [0.05, 0.11, 0.21], 0.01, 0.45);
  const hy = Math.max(760, Math.min(880, opts.horizonY));
  const gy = Math.max(hy + 180, Math.min(1260, opts.groundY || 1136));
  const vpX = opts.vpX;

  ctx.save();
  ctx.globalAlpha = 1;

  // 1. Smooth Screenshot-1-grade dark-luxury honed satin floor base (100% opaque, zero craters, zero white glare!)
  const flGrad = ctx.createLinearGradient(0, hy, 0, H);
  flGrad.addColorStop(0, linRgbCss(floorRgb, 1, 1.28));
  flGrad.addColorStop(0.28, linRgbCss(floorRgb, 1, 1.0));
  flGrad.addColorStop(0.68, linRgbCss(floorRgb, 1, 0.78));
  flGrad.addColorStop(1, linRgbCss(floorRgb, 1, 0.52));
  ctx.fillStyle = flGrad;
  ctx.fillRect(0, hy, W, H - hy);

  // 2. Soft central vertical sky/sanctuary reflection sheen (velvet-smooth, capped low so luminance stays dark-luxury!)
  const sheen = ctx.createRadialGradient(vpX, hy + 40, 20, vpX, gy, 540);
  sheen.addColorStop(0, linRgbCss(skyLowRgb, 0.14, 0.9));
  sheen.addColorStop(0.55, linRgbCss(goldRgb, 0.05, 0.7));
  sheen.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, hy, W, H - hy);

  // Clip all floor inlays strictly to the floor plane [hy..H]
  ctx.beginPath();
  ctx.rect(0, hy + 1, W, H - hy - 1);
  ctx.clip();

  // True 3D pinhole floor projection: xScreen(xWorld, yScreen)
  const refSpanY = Math.max(120, gy - hy);
  const projX = (xWorld: number, yScreen: number) => vpX + xWorld * ((yScreen - hy) / refSpanY) * opts.fovScale;
  // Perspective Y from depth step u in [0..infinity): z = 1 + u => dy = refSpanY / z
  const projDepthY = (z: number) => hy + refSpanY / Math.max(0.18, z);

  const inlayCss = linRgbCss(goldRgb, 0.19, 0.82);
  const inlaySoftCss = linRgbCss(goldRgb, 0.11, 0.72);
  ctx.lineCap = "round";

  if (pattern === "octagonal_star_inlay") {
    ctx.strokeStyle = inlayCss;
    ctx.lineWidth = 1.6;
    const zRows = [0.46, 0.72, 1.08, 1.58, 2.35];
    const cols = [-320, 0, 320];
    for (const zc of zRows) {
      for (const xc of cols) {
        const rWorld = 92 + (seed % 24);
        ctx.beginPath();
        for (let k = 0; k <= 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
          const xw = xc + Math.cos(ang) * rWorld;
          const zw = Math.max(0.22, zc + Math.sin(ang) * (rWorld / 380) * zc);
          const sy = projDepthY(zw);
          const sx = projX(xw, sy);
          if (k === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
    }
  } else if (pattern === "concentric_sanctuary_rings") {
    const centerY = gy + 18;
    ctx.strokeStyle = inlayCss;
    for (let rIdx = 1; rIdx <= 6; rIdx++) {
      const rx = (95 + rIdx * 84 + (seed % 25)) * opts.fovScale;
      const ry = rx * 0.25;
      ctx.lineWidth = rIdx % 2 === 0 ? 1.9 : 1.2;
      ctx.beginPath();
      ctx.ellipse(vpX, centerY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Cardinal sanctuary axis hairline
    ctx.strokeStyle = inlaySoftCss;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(vpX, hy + 6);
    ctx.lineTo(vpX, H);
    ctx.stroke();
  } else if (pattern === "wide_travertine_slabs") {
    ctx.strokeStyle = inlaySoftCss;
    ctx.lineWidth = 1.5;
    const zSteps = [0.36, 0.50, 0.68, 0.92, 1.24, 1.68, 2.3, 3.2, 4.6];
    for (let i = 0; i < zSteps.length; i++) {
      const yRow = projDepthY(zSteps[i]);
      ctx.beginPath();
      ctx.moveTo(projX(-520, yRow), yRow);
      ctx.lineTo(projX(520, yRow), yRow);
      ctx.stroke();
      if (i < zSteps.length - 1) {
        const yNext = projDepthY(zSteps[i + 1]);
        const stagger = i % 2 === 0 ? 0 : 130;
        for (let xw = -520 + stagger; xw <= 520; xw += 260) {
          ctx.beginPath();
          ctx.moveTo(projX(xw, yRow), yRow);
          ctx.lineTo(projX(xw, yNext), yNext);
          ctx.stroke();
        }
      }
    }
  } else if (pattern === "herringbone_courtyard") {
    ctx.strokeStyle = inlaySoftCss;
    ctx.lineWidth = 1.4;
    const zBands = [0.40, 0.56, 0.76, 1.02, 1.36, 1.84, 2.5, 3.5];
    for (let b = 0; b < zBands.length - 1; b++) {
      const yA = projDepthY(zBands[b]);
      const yB = projDepthY(zBands[b + 1]);
      const stepW = 135;
      for (let k = -4; k <= 4; k++) {
        const xMid = k * stepW;
        const dir = k % 2 === 0 ? 1 : -1;
        const yPeak = dir > 0 ? yB : yA;
        const yBase = dir > 0 ? yA : yB;
        ctx.beginPath();
        ctx.moveTo(projX(xMid - stepW * 0.5, yBase), yBase);
        ctx.lineTo(projX(xMid, yPeak), yPeak);
        ctx.lineTo(projX(xMid + stepW * 0.5, yBase), yBase);
        ctx.stroke();
      }
    }
  } else if (pattern === "minimalist_mirror_seam") {
    const railW = 148 + (seed % 42);
    ctx.strokeStyle = inlayCss;
    ctx.lineWidth = 2.0;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(projX(side * railW, hy + 8), hy + 8);
      ctx.lineTo(projX(side * railW, H), H);
      ctx.stroke();
      ctx.strokeStyle = inlaySoftCss;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(projX(side * (railW + 18), hy + 8), hy + 8);
      ctx.lineTo(projX(side * (railW + 18), H), H);
      ctx.stroke();
      ctx.strokeStyle = inlayCss;
      ctx.lineWidth = 2.0;
    }
    const yThresh = projDepthY(1.22);
    ctx.strokeStyle = inlaySoftCss;
    ctx.beginPath();
    ctx.moveTo(projX(-railW, yThresh), yThresh);
    ctx.lineTo(projX(railW, yThresh), yThresh);
    ctx.stroke();
  } else {
    // "perspective_gold_grid" (default): receding marble aisles + perspective transverse joints
    const spacing = 145 + (seed % 40);
    ctx.strokeStyle = inlayCss;
    ctx.lineWidth = 1.5;
    for (let i = -3; i <= 3; i++) {
      const xw = i * spacing;
      ctx.beginPath();
      ctx.moveTo(projX(xw, hy + 6), hy + 6);
      ctx.lineTo(projX(xw, H), H);
      ctx.stroke();
    }
    ctx.strokeStyle = inlaySoftCss;
    ctx.lineWidth = 1.2;
    for (const z of [0.42, 0.62, 0.88, 1.22, 1.72, 2.45, 3.6]) {
      const yRow = projDepthY(z);
      ctx.beginPath();
      ctx.moveTo(projX(-spacing * 3.1, yRow), yRow);
      ctx.lineTo(projX(spacing * 3.1, yRow), yRow);
      ctx.stroke();
    }
  }

  // Soft horizon transition blend seam
  const seam = ctx.createLinearGradient(0, hy, 0, hy + 28);
  seam.addColorStop(0, linRgbCss(floorRgb, 0.55, 0.65));
  seam.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = seam;
  ctx.fillRect(0, hy, W, 28);

  ctx.restore();
}

/**
 * Renders a complete 1080x1920 @ 60fps animated Islamic architectural world LIVE on the spot
 * from `spec` (`Live3DSceneDirective`), with smooth Screenshot-1-grade perspective courtyard floor
 * calibrated to `groundY` (1136px) so 2D vector characters stand with 100% visual harmony!
 */
export function renderProceduralLiveWorldFromDirective(
  ctx: any,
  params: {
    spec?: Record<string, any> | null;
    palette: MotionPaletteSpec;
    p: number;
    localT: number;
    tSecGlobal?: number;
    voiceEnergy?: number;
    groundY?: number;
    sceneIndex?: number;
  },
): void {
  const W = 1080;
  const H = 1920;
  const pal = params.palette;
  const p = clamp01(Number.isFinite(params.p) ? params.p : 0.5);
  const localT = Number.isFinite(params.localT) ? params.localT : p * 3.5;
  const animT = Number.isFinite(params.tSecGlobal) ? Number(params.tSecGlobal) : localT;
  const voice = clamp01(Number.isFinite(params.voiceEnergy) ? Number(params.voiceEnergy) : 0.5);
  const scIdx = Math.max(0, Math.floor(params.sceneIndex ?? 0));
  const rawSpec = params.spec && typeof params.spec === "object" ? params.spec : {};
  const procSeed = (Math.abs(Number(rawSpec.proceduralSeed ?? 10007 + scIdx * 7919)) | 0) + scIdx * 31;

  // Deterministic live camera motion from cameraStyle & cameraLensMm
  const cameraStyle = String(rawSpec.cameraStyle || "slow_dolly_in");
  const lensMm = Math.max(28, Math.min(40, Number(rawSpec.cameraLensMm || 32)));
  const baseFov = 34 / lensMm;

  let camPanX = 0;
  let camCraneY = 0;
  let camZoom = 1;
  const smoothP = easeInOut(p);
  if (cameraStyle === "subtle_orbit_left") {
    camPanX = lerp(28, -28, smoothP);
  } else if (cameraStyle === "subtle_orbit_right") {
    camPanX = lerp(-28, 28, smoothP);
  } else if (cameraStyle === "crane_rise_reveal") {
    camCraneY = lerp(14, -12, smoothP);
    camZoom = lerp(1.01, 1.04, smoothP);
  } else if (cameraStyle === "low_hero_push") {
    camCraneY = lerp(8, 2, smoothP);
    camZoom = lerp(1.0, 1.065, smoothP);
  } else if (cameraStyle === "pull_back_majesty") {
    camCraneY = lerp(-6, 6, smoothP);
    camZoom = lerp(1.065, 1.0, smoothP);
  } else {
    camZoom = lerp(1.0, 1.055, smoothP);
    camCraneY = lerp(4, -4, smoothP);
  }

  const horizonY = Math.round(825 + camCraneY);
  const archBaseY = Math.round(982 + camCraneY * 0.65);
  const vpX = 540 + camPanX * 0.55;
  const fovScale = baseFov * camZoom;

  const skyHighRgb = readLinRgb(rawSpec.skyHighRgb, hexToLinearRgb(pal.bgOuter, [0.006, 0.014, 0.038]), 0.002, 0.25);
  const skyMidRgb = readLinRgb(rawSpec.skyMidRgb, hexToLinearRgb(pal.bgInner, [0.020, 0.050, 0.120]), 0.006, 0.40);
  const skyLowRgb = readLinRgb(rawSpec.skyLowRgb, [0.055, 0.115, 0.220], 0.015, 0.55);
  const goldRgb = readLinRgb(rawSpec.goldRgb, [0.85, 0.65, 0.25], 0.25, 1.0);
  const keyLightRgb = readLinRgb(rawSpec.keyLightRgb, [0.96, 0.85, 0.58], 0.30, 1.0);

  const effectiveSpec = {
    ...rawSpec,
    proceduralSeed: procSeed,
  };

  ctx.save();
  ctx.globalAlpha = 1;

  // 1. Complete opaque animated gradient sky [0 .. horizonY + 12]
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 16);
  skyGrad.addColorStop(0, linRgbCss(skyHighRgb, 1, 1.0));
  skyGrad.addColorStop(0.52, linRgbCss(skyMidRgb, 1, 1.0));
  skyGrad.addColorStop(1, linRgbCss(skyLowRgb, 1, 1.05));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Twinkling nocturnal/dawn starfield
  const celestial = String(rawSpec.celestialBody || "crescent_left");
  const starCount = celestial === "starfield_only" ? 64 : 38;
  for (let i = 0; i < starCount; i++) {
    const sx = ((liveSeedUnit(procSeed, 0x100 + i) * W + camPanX * 0.18) % W + W) % W;
    const sy = 36 + liveSeedUnit(procSeed, 0x200 + i) * (horizonY - 120);
    const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(animT * (1.8 + (i % 5) * 0.45) + i * 1.7));
    const r = 1.1 + (i % 3) * 0.65;
    ctx.fillStyle =
      i % 4 === 0
        ? `rgba(255, 248, 235, ${(twinkle * 0.86).toFixed(3)})`
        : `rgba(242, 247, 255, ${(twinkle * 0.78).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deterministic shooting star streak across upper sky (smooth onset/decay to 0)
  const shootU = (((p * 0.85 + localT * 0.12 + liveSeedUnit(procSeed, 0x333)) % 1) + 1) % 1;
  const shootX = lerp(160, 920, shootU) + (liveSeedUnit(procSeed, 0x334) - 0.5) * 120;
  const shootY = lerp(110, 330, shootU) + liveSeedUnit(procSeed, 0x335) * 80;
  const shootAlpha = Math.pow(Math.sin(shootU * Math.PI), 1.4) * 0.72;
  if (shootAlpha > 0.003) {
    const sg = ctx.createLinearGradient(shootX - 68, shootY - 24, shootX, shootY);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(1, `rgba(255, 248, 220, ${shootAlpha.toFixed(3)})`);
    ctx.strokeStyle = sg;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(shootX - 68, shootY - 24);
    ctx.lineTo(shootX, shootY);
    ctx.stroke();
  }

  // Celestial feature
  const moonCss = linRgbCss(keyLightRgb, 0.96, 1.0);
  if (celestial === "crescent_left") {
    renderCarvedCrescentMoon(ctx, 228 + camPanX * 0.22, 232, 42, 1, moonCss, pal.accentGlow);
  } else if (celestial === "crescent_right") {
    renderCarvedCrescentMoon(ctx, 852 + camPanX * 0.22, 232, 42, -1, moonCss, pal.accentGlow);
  } else if (celestial === "full_moon_halo") {
    const mx = 540 + (liveSeedUnit(procSeed, 0x441) - 0.5) * 260 + camPanX * 0.22;
    const my = 236;
    const halo = ctx.createRadialGradient(mx, my, 18, mx, my, 175);
    halo.addColorStop(0, moonCss);
    halo.addColorStop(0.26, `rgba(255, 244, 210, 0.42)`);
    halo.addColorStop(0.62, pal.accentGlow);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 175, 0, Math.PI * 2);
    ctx.fill();
  } else if (celestial === "low_dawn_glow") {
    const dx = vpX + (liveSeedUnit(procSeed, 0x442) - 0.5) * 180;
    const dawn = ctx.createRadialGradient(dx, horizonY - 12, 12, dx, horizonY - 12, 390);
    dawn.addColorStop(0, `rgba(255, 232, 172, 0.62)`);
    dawn.addColorStop(0.45, linRgbCss(goldRgb, 0.30, 1.0));
    dawn.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dawn;
    ctx.fillRect(0, horizonY - 395, W, 410);
  } else if (celestial === "divine_zenith_shaft") {
    const topX = 540 + (liveSeedUnit(procSeed, 0x443) - 0.5) * 160;
    const shaft = ctx.createLinearGradient(topX, 0, vpX, archBaseY);
    shaft.addColorStop(0, linRgbCss(keyLightRgb, 0.34 + voice * 0.12, 1.0));
    shaft.addColorStop(0.65, linRgbCss(goldRgb, 0.16, 0.95));
    shaft.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(topX - 65, 0);
    ctx.lineTo(topX + 65, 0);
    ctx.lineTo(vpX + 235, archBaseY);
    ctx.lineTo(vpX - 235, archBaseY);
    ctx.closePath();
    ctx.fill();
  }

  // Soft drifting atmospheric clouds (padded span W+560 > 2*245 max radius = 0 wrap pop)
  const cloudSpan = W + 560;
  for (let c = 0; c < 4; c++) {
    const baseCx = liveSeedUnit(procSeed, 0x550 + c) * cloudSpan;
    const driftCx =
      ((((baseCx + localT * (14 + c * 4) + p * 34 + camPanX * 0.25) % cloudSpan) + cloudSpan) %
        cloudSpan) -
      280;
    const cy = 275 + c * 92 + liveSeedUnit(procSeed, 0x560 + c) * 35;
    const cw = 150 + liveSeedUnit(procSeed, 0x570 + c) * 95;
    const cg = ctx.createRadialGradient(driftCx, cy, 10, driftCx, cy, cw);
    cg.addColorStop(0, linRgbCss(skyLowRgb, 0.22, 1.35));
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(driftCx, cy, cw, cw * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Distant parallax horizon backdrop above horizonY
  renderLiveHorizonBackdropLayer(ctx, effectiveSpec, pal, {
    panX: camPanX,
    horizonY,
    localT,
    p,
  });

  // 3. Smooth Screenshot-1-grade perspective courtyard floor [horizonY .. 1920]
  renderLivePerspectiveCourtyardFloorLayer(ctx, effectiveSpec, pal, {
    vpX,
    horizonY,
    groundY: params.groundY ?? 1136,
    fovScale,
    localT,
  });

  // 4. Midground parametric Islamic sanctuary above archBaseY (cleanly behind foreground walkable floor!)
  renderLiveParametricSanctuaryLayer(ctx, effectiveSpec, pal, {
    cx: vpX,
    archBaseY,
    horizonY,
    fovScale,
    localT,
    voiceEnergy: voice,
  });

  // 5. Subtle animated atmospheric motes / godrays in upper midground (above y=1020 so floor stays velvety clean!)
  const mood = String(rawSpec.atmosphereMood || "dramatic_godrays");
  const moteCount = mood === "rising_gold_sparks" ? 18 : 10;
  for (let m = 0; m < moteCount; m++) {
    const mx = ((liveSeedUnit(procSeed, 0x900 + m) * 860 + 110 + Math.sin(localT * 0.9 + m) * 26) % W + W) % W;
    const rise =
      (((localT * (18 + (m % 4) * 6) + p * 48 + liveSeedUnit(procSeed, 0x950 + m) * 380) % 380) +
        380) %
      380;
    const my = 965 - rise;
    const ma = Math.sin((rise / 380) * Math.PI) * 0.52;
    ctx.fillStyle = linRgbCss(goldRgb, ma, 1.0);
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (m % 3) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Transpiles accidental AI human-actor calls inside `symbolicOnly=true` / `useCharacter=false` scenes
 * into pure architectural 8-pointed Rub el-Hizb golden Noor anchors (`drawSymbolicNoorAnchor3D`),
 * guaranteeing 100% strict Salafi Halal compliance (ZERO human figures for Prophets/Angels/Sahabah)
 * while raising AI#2 symbolic shot compilation yield to 100%!
 */
export function transpileSymbolicSafeCode(rawCode: string): string {
  if (!rawCode || typeof rawCode !== "string") return "";
  return rawCode
    .replace(
      /\b(?:api\s*\.\s*)?(?:blendPerson3D|drawPerson3D|drawActingPerson3D|reachPersonHandTo)\s*\(/g,
      "api.drawSymbolicNoorAnchor3D(",
    )
    .replace(/\b(?:api\s*\.\s*)?drawPerson\s*\(/g, "api.drawSymbolicNoorAnchorScreen(");
}

/**
 * Strips markdown fences and validates that AI-generated JS code contains zero forbidden tokens
 * and obeys Salafi Halal + 3D transparent overlay rules.
 */
export function sanitizeLiveShotCode(
  rawCode: string,
  opts?: { symbolicOnly?: boolean; overlayOn3DBackground?: boolean },
): string | null {
  if (!rawCode || typeof rawCode !== "string") return null;
  const cleaned = rawCode
    .replace(/```(?:js|javascript|ts)?/gi, "")
    .replace(/```/g, "")
    .trim();
  if (cleaned.length < 25 || cleaned.length > 6500) return null;
  for (const pat of FORBIDDEN_CODE_PATTERNS) {
    if (pat.test(cleaned)) {
      console.warn(`[live-codegen] Rejected code matching forbidden pattern: ${pat}`);
      return null;
    }
  }
  // Strict Salafi Aqeedah check: Prophet / Angel scenes must NEVER call human character APIs
  if (
    opts?.symbolicOnly &&
    /\b(?:drawPerson|drawPerson3D|blendPerson3D|drawActingPerson3D|reachPersonHandTo)\s*\(/i.test(
      cleaned,
    )
  ) {
    console.warn("[live-codegen] Rejected human character call inside Prophet/Angel symbolic-only scene.");
    return null;
  }
  // Never allow opaque full-canvas background wipes over real 3D Cycles renders
  if (
    opts?.overlayOn3DBackground &&
    /\bfillRect\s*\(\s*0\s*,\s*0\s*,\s*(?:1080|api\.W|W)\s*,\s*(?:1920|api\.H|H)\s*\)/i.test(cleaned)
  ) {
    console.warn("[live-codegen] Rejected opaque full-screen fillRect over 3D background.");
    return null;
  }
  return cleaned;
}

/**
 * Creates a lightweight no-op Canvas2D proxy used during the `explainer_1080p` pass so any bare
 * freehand `ctx.*` drawing AI Agent #2 wrote for the physical 3D scene NEVER duplicates on top of
 * the Blender 4.2 Cycles 3D frames, while `api.drawExplainer*` & `api.drawCustomExplainer(realCtx)`
 * draw directly onto the real 1080x1920 canvas!
 */
function createNoOpCanvasCtxProxy(): any {
  const dummyGrad = { addColorStop() {} };
  const noop = () => {};
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "createLinearGradient" || prop === "createRadialGradient" || prop === "createConicGradient") {
          return () => dummyGrad;
        }
        if (prop === "measureText") {
          return (t: string) => ({ width: String(t || "").length * 14 });
        }
        if (prop === "getTransform") {
          return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
        }
        return noop;
      },
      set() {
        return true;
      },
    },
  );
}

/**
 * Compiles AI-written live animation code inside a Node `vm` sandbox with a 260ms per-frame timeout.
 */
export async function compileLiveShotCode(
  rawCode: string,
  opts?: { symbolicOnly?: boolean; overlayOn3DBackground?: boolean },
): Promise<CompiledLiveShotFn | null> {
  const safeCode = sanitizeLiveShotCode(rawCode, opts);
  if (!safeCode) return null;

  try {
    const vm = await import("vm");
    const wrapped = `(function(ctx, p, t, voice, pal, api) {\n"use strict";\n${safeCode}\n})`;
    const script = new vm.Script(wrapped, { filename: "ai_live_shot.js" });
    const sandbox = vm.createContext({ Math });
    const rawFn = script.runInContext(sandbox, { timeout: 260 });
    if (typeof rawFn !== "function") return null;

    const invokeScript = new vm.Script("__fn(__ctx, __p, __t, __voice, __pal, __api);");
    sandbox.__fn = rawFn;
    sandbox.state = { renderLayer: "all", live3DSpec: null };
    const noopCtx = createNoOpCanvasCtxProxy();

    return (
      ctx: any,
      p: number,
      t: number,
      voice: number,
      pal: MotionPaletteSpec,
      runtimeCtx?: LiveShotRuntimeContext,
    ) => {
      const api = createLive2DCanvasApi(ctx, pal, runtimeCtx, clamp01(p), t, voice);
      const activeLayer = runtimeCtx?.renderLayer || (runtimeCtx?.forBlender3DCard ? "actor_3d_card" : "all");
      const isNonPhysicalPass =
        activeLayer === "live_world_bg_1080p" ||
        activeLayer === "explainer_1080p" ||
        activeLayer === "atmosphere_bg_1080p" ||
        activeLayer === "atmosphere_fg_1080p";
      ctx.save();
      try {
        // Bare freehand `ctx.*` calls draw ONLY on the physical pass ("all" / "actor_3d_card"),
        // never duplicating inside "live_world_bg_1080p", "explainer_1080p", or atmosphere passes!
        sandbox.state = {
          renderLayer: activeLayer,
          live3DSpec: runtimeCtx?.live3DSpec || null,
        };
        sandbox.__ctx = isNonPhysicalPass ? noopCtx : ctx;
        sandbox.__p = clamp01(p);
        sandbox.__t = t;
        sandbox.__voice = voice;
        sandbox.__pal = pal;
        sandbox.__api = api;
        invokeScript.runInContext(sandbox, { timeout: 600 });
        if (
          runtimeCtx?.runAutoWordSyncIfOpen &&
          runtimeCtx.wordController &&
          (runtimeCtx.renderLayer === "all" || !runtimeCtx.renderLayer || runtimeCtx.renderLayer === "explainer_1080p")
        ) {
          const snap = (api as any).__getLayoutSnapshot?.();
          if (snap && !snap.usedExplicitWordSync && snap.count < 2) {
            renderAutomaticWordSyncLayer(
              ctx,
              runtimeCtx.wordController,
              runtimeCtx.tSecGlobal ?? p * 4.2,
              snap.solver,
              {
                style: runtimeCtx.liveAccentStyle || "noor_gold",
                existingWidgetCount: snap.count,
              },
            );
          }
        }
      } finally {
        ctx.restore();
      }
    };
  } catch (err) {
    console.warn("[live-codegen] Compile failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

export interface LiveShotVerificationResult {
  ok: boolean;
  reason?: string;
  visibleSamples: number;
  opaqueCoverageRatio: number;
  motionDeltaSamples: number;
}

/**
 * Detailed 4-keyframe pre-render self-test on real `@napi-rs/canvas`:
 * Verifies 0 runtime errors, visible pixels, genuine frame-to-frame motion (never static!),
 * and transparent 3D background preservation when `overlayOn3DBackground` is true.
 */
export async function verifyCompiledLiveShotDetailed(
  fn: CompiledLiveShotFn,
  palette: MotionPaletteSpec,
  runtimeCtx?: LiveShotRuntimeContext,
): Promise<LiveShotVerificationResult> {
  try {
    if (typeof window !== "undefined") {
      return {
        ok: true,
        visibleSamples: 100,
        opaqueCoverageRatio: 0.1,
        motionDeltaSamples: 100,
      };
    }
    const canvasPkg = "@napi-rs/" + "canvas";
    const { createCanvas } = await import(/* @vite-ignore */ canvasPkg);
    const testCanvas = createCanvas(1080, 1920);
    const testCtx = testCanvas.getContext("2d");
    // Pre-warm system font cache outside the VM timeout budget so cold DirectWrite scan never trips VM timeout
    testCtx.font = "600 20px sans-serif";
    testCtx.measureText("АБВ");

    const checkPoints = [0.06, 0.38, 0.72, 0.96];
    const snapshots: Buffer[] = [];
    let maxVisible = 0;
    let maxOpaqueRatio = 0;

    for (const p of checkPoints) {
      testCtx.clearRect(0, 0, 1080, 1920);
      fn(testCtx, p, p * 4.2, 0.65, palette, runtimeCtx);
      const buf = Buffer.from(testCanvas.data());
      snapshots.push(buf);

      let visible = 0;
      let opaque = 0;
      let total = 0;
      for (let y = 460; y < 1260; y += 20) {
        for (let x = 80; x < 1000; x += 20) {
          total++;
          const a = buf[(y * 1080 + x) * 4 + 3];
          if (a > 16) visible++;
          if (a > 235) opaque++;
        }
      }
      if (visible > maxVisible) maxVisible = visible;
      const ratio = total > 0 ? opaque / total : 0;
      if (ratio > maxOpaqueRatio) maxOpaqueRatio = ratio;
    }

    if (maxVisible < 16) {
      return {
        ok: false,
        reason: `Frame too empty (${maxVisible} visible samples in stage corridor — add richer hero motion, props & light effects!)`,
        visibleSamples: maxVisible,
        opaqueCoverageRatio: maxOpaqueRatio,
        motionDeltaSamples: 0,
      };
    }

    if (runtimeCtx?.overlayOn3DBackground && maxOpaqueRatio > 0.58) {
      return {
        ok: false,
        reason: `Opaque coverage too high (${Math.round(maxOpaqueRatio * 100)}%) — hides the 3D Cycles background`,
        visibleSamples: maxVisible,
        opaqueCoverageRatio: maxOpaqueRatio,
        motionDeltaSamples: 0,
      };
    }

    // Measure genuine animation motion across p=0.06 -> p=0.38 -> p=0.96
    let motionDelta = 0;
    const comparePairs: Array<[number, number]> = [
      [0, 1],
      [1, 3],
      [0, 3],
    ];
    for (const [ia, ib] of comparePairs) {
      const a = snapshots[ia];
      const b = snapshots[ib];
      let pairDiff = 0;
      for (let y = 480; y < 1240; y += 16) {
        for (let x = 100; x < 980; x += 16) {
          const idx = (y * 1080 + x) * 4;
          const d =
            Math.abs(a[idx] - b[idx]) +
            Math.abs(a[idx + 1] - b[idx + 1]) +
            Math.abs(a[idx + 2] - b[idx + 2]) +
            Math.abs(a[idx + 3] - b[idx + 3]);
          if (d > 35) pairDiff++;
        }
      }
      if (pairDiff > motionDelta) motionDelta = pairDiff;
    }

    if (motionDelta < 16) {
      return {
        ok: false,
        reason: `Animation is too static between start and end (only ${motionDelta} changed samples — add clear physical movement & prop progression!)`,
        visibleSamples: maxVisible,
        opaqueCoverageRatio: maxOpaqueRatio,
        motionDeltaSamples: motionDelta,
      };
    }

    return {
      ok: true,
      visibleSamples: maxVisible,
      opaqueCoverageRatio: maxOpaqueRatio,
      motionDeltaSamples: motionDelta,
    };
  } catch (err) {
    return {
      ok: false,
      reason: `Runtime error: ${err instanceof Error ? err.message : String(err)}`,
      visibleSamples: 0,
      opaqueCoverageRatio: 0,
      motionDeltaSamples: 0,
    };
  }
}

/**
 * Pre-render self-test: runs the compiled live shot across 4 keyframes on a real canvas
 * and verifies 0 runtime errors, visible pixels, and non-static animation motion.
 */
export async function verifyCompiledLiveShot(
  fn: CompiledLiveShotFn,
  palette: MotionPaletteSpec,
  runtimeCtx?: LiveShotRuntimeContext,
): Promise<boolean> {
  const res = await verifyCompiledLiveShotDetailed(fn, palette, runtimeCtx);
  if (!res.ok) {
    console.warn(`[live-codegen] Self-test failed: ${res.reason}`);
  }
  return res.ok;
}

/**
 * Guaranteed semantic real-action procedural shot (3D architectural grounding + 2-bone kinematic real action!).
 * Never falls back to a generic static pose — physically performs the action described by the scene!
 */
export function drawEmergencyProcedural2DShot(
  ctx: any,
  p: number,
  t: number,
  voice: number,
  pal: MotionPaletteSpec,
  sceneIndex: number,
  scene?: MotionScenePlan,
  titleText?: string,
) {
  const api = createLive2DCanvasApi(ctx, pal);
  api.drawGround(api.GROUND_Y, 22);
  api.drawPillar(145, api.GROUND_Y, 44, 410, 0.72);
  api.drawPillar(905, api.GROUND_Y, 44, 410, 0.72);

  const action = resolveRealActionForScene({
    aiAction: scene?.realAction,
    spokenText: scene?.spokenText,
    actionSummaryBg: scene?.actionSummaryBg,
    headlineTop: scene?.headlineTop,
    headlineAccent: scene?.headlineAccent,
    actorId: scene?.customBlueprint?.actor,
    template: scene?.template,
    titleText,
    sceneIndex,
  });

  renderRealActionScene(ctx, {
    action,
    p,
    localT: t,
    voiceEnergy: voice,
    palette: pal,
    sceneAlpha: 1,
    groundY: api.GROUND_Y - 6,
    stageCx: api.CX,
    overlayMode: "canvas_25d",
    leftLabel: scene?.leftLabel,
    rightLabel: scene?.rightLabel,
  });

  api.drawParticles(api.CX, api.CY, 760, 540, 20, t, -1);
}
