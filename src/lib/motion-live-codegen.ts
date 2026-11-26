import type { MotionPaletteSpec, MotionScenePlan } from "./motion-graphics-director";
import {
  ALL_REAL_ACTIONS,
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
  type PoseRig,
  type RealActionId,
} from "./real-action-animator";

/**
 * 100% On-The-Spot AI Code-to-Animation Engine (3D Volumetric World + 2D Faceless Person).
 *
 * - Environment, architecture, lighting, particles, and objects use real 3D perspective
 *   projection, 3D extruded geometry (front/top/side faces), cylindrical shading,
 *   volumetric god-rays, and reflective 3D floors.
 * - The human storyteller (`api.drawPerson`) stays STRICTLY 2D flat faceless silhouette
 *   (0 eyes, 0 nose, 0 mouth, 0 3D anatomy) casting a 3D perspective shadow on the 3D floor.
 * - Compiled & executed inside Node's isolated `vm` sandbox with a 45ms per-frame timeout
 *   and pre-render self-test verification.
 */

export type LivePersonPose =
  | "walk"
  | "idle"
  | "talk"
  | "dua"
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
  | "turn_away";

export interface LivePersonOpts {
  facing?: 1 | -1;
  phase?: number;
  lean?: number;
  armLeftAngle?: number;
  armRightAngle?: number;
  fill?: string;
  rim?: string;
  alpha?: number;
}

export interface Live2DCanvasApi {
  W: number;
  H: number;
  CX: number;
  CY: number;
  GROUND_Y: number;
  lerp: (a: number, b: number, t: number) => number;
  clamp01: (x: number) => number;
  easeOut: (t: number) => number;
  easeInOut: (t: number) => number;
  easeOutBack: (t: number) => number;
  sin: (x: number) => number;
  cos: (x: number) => number;
  /** Projects a 3D world point (x, y, z>0) into 2D screen space { sx, sy, scale } */
  project3D: (x: number, y: number, z: number) => { sx: number; sy: number; scale: number };
  /** Draws a 100% Salafi Halal FLAT 2D faceless silhouette (0 facial features) with 3D cast ground shadow */
  drawPerson: (
    x: number,
    y: number,
    scale: number,
    pose: LivePersonPose,
    opts?: LivePersonOpts,
  ) => void;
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
  /** Draws a 3D perspective receding stone/marble floor with vanishing-point tiles & horizon glow */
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
  /** Draws twinkling night stars with subtle depth halo */
  drawStars: (t: number, count?: number) => void;
  /** Draws a 3D volumetric shaded cloud (sunlit top rim + soft shadowed underside, zero wedge bugs) */
  drawCloud: (x: number, y: number, scale?: number, alpha?: number) => void;
  /** Draws a 3D faceted mountain peak with sunlit ridge face, deep shadow face & atmospheric mist */
  drawMountain: (cx: number, baseY: number, width: number, height: number, color?: string) => void;
  /** Draws 3D extruded ascending stone steps (lit top face, midtone front face, shaded side face) */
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
  /** Runs one of the 30 full multi-stage kinematic real-action choreographies directly from p=0..1 */
  playRealAction: (actionId: RealActionId, p: number, t: number, voice?: number) => void;
}

export type CompiledLiveShotFn = (
  ctx: any,
  p: number,
  t: number,
  voice: number,
  pal: MotionPaletteSpec,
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
function easeInOut(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/**
 * Builds the 3D-Environment + 2D-Person Helper API bound to the active canvas & palette.
 */
export function createLive2DCanvasApi(ctx: any, pal: MotionPaletteSpec): Live2DCanvasApi {
  const W = 1080;
  const H = 1920;
  const CX = 520;
  const CY = 865;
  const GROUND_Y = 1140;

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

  const clearGlowStop = pal.isLight ? "rgba(255,244,210,0)" : "rgba(245,199,107,0)";

  const drawGlow = (x: number, y: number, radius: number, color?: string, alpha = 0.45) => {
    const r = Math.max(4, radius);
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color || pal.accent);
    g.addColorStop(0.35, pal.accentGlow);
    g.addColorStop(1, clearGlowStop);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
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

  /**
   * 100% FLAT 2D FACELESS SILHOUETTE PERSON with REAL 2-BONE ARTICULATED KINEMATICS
   * (hip -> knee -> foot, shoulder -> elbow -> hand, flowing thobe physics, 0 facial features),
   * grounded in the 3D world with a dynamic 3D perspective cast floor shadow.
   */
  const drawPerson = (
    x: number,
    y: number,
    scale: number,
    pose: LivePersonPose,
    opts?: LivePersonOpts,
  ) => {
    const facing: 1 | -1 = opts?.facing === -1 ? -1 : 1;
    const phase = opts?.phase ?? 0;
    const sc = Math.max(0.25, Math.min(2.4, scale || 1));

    let rig: PoseRig;
    switch (pose) {
      case "walk":
        rig = buildWalkPoseRig(phase, { speed: 1.0 });
        break;
      case "carry":
        rig = buildWalkPoseRig(phase, { speed: 0.95, carryRightArm: true });
        break;
      case "climb":
        rig = buildWalkPoseRig(phase, { speed: 1.0, climbSlope: 1 });
        break;
      case "sujood":
        rig = POSE_SUJOOD;
        break;
      case "sit_read":
        rig = {
          ...POSE_SIT_READ,
          torsoLean: POSE_SIT_READ.torsoLean + Math.sin(phase * 1.4) * 0.05,
        };
        break;
      case "kneel":
        rig = POSE_KNEEL_TASHAAHUD;
        break;
      case "dua":
        rig = {
          ...POSE_DUA_RAISED,
          lShoulder: POSE_DUA_RAISED.lShoulder + Math.sin(phase) * 0.05,
          rShoulder: POSE_DUA_RAISED.rShoulder + Math.sin(phase) * 0.05,
        };
        break;
      case "raise_arms":
        rig = POSE_VICTORY_FREE;
        break;
      case "give":
      case "point":
        rig = {
          ...POSE_GIVE_HANDOFF,
          rShoulder: pose === "point" ? 1.52 : POSE_GIVE_HANDOFF.rShoulder,
          rElbow: pose === "point" ? 0.14 : POSE_GIVE_HANDOFF.rElbow,
        };
        break;
      case "receive":
        rig = POSE_RECEIVE_GRATEFUL;
        break;
      case "shield":
        rig = POSE_SHIELD_BRACE;
        break;
      case "talk": {
        const g = Math.sin(phase * 2.2) * 0.35;
        rig = {
          ...POSE_STAND_IDLE,
          torsoLean: 0.08,
          headTilt: Math.sin(phase * 1.5) * 0.08,
          rShoulder: 0.78 + g,
          rElbow: 0.85 - g * 0.35,
          lShoulder: 0.15,
          lElbow: 0.45,
        };
        break;
      }
      case "turn_away":
        rig = { ...POSE_STAND_IDLE, headTilt: 0.12 };
        break;
      case "idle":
      default:
        rig = {
          ...POSE_STAND_IDLE,
          breath: Math.sin(phase * 1.2) * 2.0,
        };
        break;
    }

    if (typeof opts?.lean === "number") {
      rig = { ...rig, torsoLean: opts.lean };
    }
    if (typeof opts?.armLeftAngle === "number") {
      rig = { ...rig, lShoulder: opts.armLeftAngle };
    }
    if (typeof opts?.armRightAngle === "number") {
      rig = { ...rig, rShoulder: opts.armRightAngle };
    }

    drawArticulatedKinematicsPerson(ctx, {
      x,
      groundY: y,
      scale: sc,
      facing,
      rig,
      palette: pal,
      fillOverride: opts?.fill,
      rimOverride: opts?.rim,
      alpha: opts?.alpha ?? 1,
      floorReflection: false,
      backlightAura: true,
    });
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
      ctx.globalAlpha = (1 - f) * clamp01(alpha);
      ctx.lineWidth = 3.4 * (1 - f * 0.55);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawStars = (t: number, count = 24) => {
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
  const playRealAction = (actionId: RealActionId, p: number, t: number, voice = 0.5) => {
    const safeAction: RealActionId = (ALL_REAL_ACTIONS as string[]).includes(actionId)
      ? actionId
      : "walk_to_light";
    renderRealActionScene(ctx, {
      action: safeAction,
      p,
      localT: t,
      voiceEnergy: voice,
      palette: pal,
      sceneAlpha: 1,
      groundY: GROUND_Y,
      stageCx: CX,
      overlayMode: "canvas_25d",
    });
  };

  return {
    W,
    H,
    CX,
    CY,
    GROUND_Y,
    lerp,
    clamp01,
    easeOut,
    easeInOut,
    easeOutBack,
    sin: Math.sin,
    cos: Math.cos,
    project3D,
    drawPerson,
    drawArch,
    drawPillar,
    drawGlow,
    drawLightBeam,
    drawGround,
    drawPath,
    drawTree,
    drawBook,
    drawLantern,
    drawParticles,
    drawWaves,
    drawStars,
    drawCloud,
    drawMountain,
    drawSteps,
    drawDoor,
    drawScale,
    drawHourglass,
    drawWaterBasin,
    playRealAction,
  };
}

/**
 * Strips markdown fences and validates that AI-generated JS code contains zero forbidden tokens.
 */
export function sanitizeLiveShotCode(rawCode: string): string | null {
  if (!rawCode || typeof rawCode !== "string") return null;
  const cleaned = rawCode
    .replace(/```(?:js|javascript|ts)?/gi, "")
    .replace(/```/g, "")
    .trim();
  if (cleaned.length < 25 || cleaned.length > 4500) return null;
  for (const pat of FORBIDDEN_CODE_PATTERNS) {
    if (pat.test(cleaned)) {
      console.warn(`[live-codegen] Rejected code matching forbidden pattern: ${pat}`);
      return null;
    }
  }
  return cleaned;
}

/**
 * Compiles AI-written live animation code inside a Node `vm` sandbox with a 45ms per-frame timeout.
 */
export async function compileLiveShotCode(rawCode: string): Promise<CompiledLiveShotFn | null> {
  const safeCode = sanitizeLiveShotCode(rawCode);
  if (!safeCode) return null;

  try {
    const vm = await import("vm");
    const wrapped = `(function(ctx, p, t, voice, pal, api) {\n"use strict";\n${safeCode}\n})`;
    const script = new vm.Script(wrapped, { filename: "ai_live_shot.js" });
    const sandbox = vm.createContext({ Math });
    const rawFn = script.runInContext(sandbox, { timeout: 60 });
    if (typeof rawFn !== "function") return null;

    const invokeScript = new vm.Script("__fn(__ctx, __p, __t, __voice, __pal, __api);");
    sandbox.__fn = rawFn;

    return (ctx: any, p: number, t: number, voice: number, pal: MotionPaletteSpec) => {
      const api = createLive2DCanvasApi(ctx, pal);
      ctx.save();
      try {
        sandbox.__ctx = ctx;
        sandbox.__p = clamp01(p);
        sandbox.__t = t;
        sandbox.__voice = voice;
        sandbox.__pal = pal;
        sandbox.__api = api;
        invokeScript.runInContext(sandbox, { timeout: 45 });
      } finally {
        ctx.restore();
      }
    };
  } catch (err) {
    console.warn("[live-codegen] Compile failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

/**
 * Pre-render self-test: runs the compiled live shot at p=0.0, 0.5, 1.0 on a real canvas
 * and verifies 0 runtime errors and actual visible pixels drawn.
 */
export async function verifyCompiledLiveShot(
  fn: CompiledLiveShotFn,
  palette: MotionPaletteSpec,
): Promise<boolean> {
  try {
    const { createCanvas } = await import("@napi-rs/canvas");
    const testCanvas = createCanvas(1080, 1920);
    const testCtx = testCanvas.getContext("2d");

    for (const p of [0.0, 0.5, 1.0]) {
      testCtx.clearRect(0, 0, 1080, 1920);
      fn(testCtx, p, p * 4.5, 0.6, palette);
    }

    const data = testCanvas.data();
    let nonZeroAlpha = 0;
    for (let y = 420; y < 1300; y += 20) {
      for (let x = 80; x < 1000; x += 20) {
        const idx = (y * 1080 + x) * 4 + 3;
        if (data[idx] > 15) nonZeroAlpha++;
      }
    }
    if (nonZeroAlpha < 12) {
      console.warn(`[live-codegen] Self-test failed: frame too empty (${nonZeroAlpha} lit samples)`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[live-codegen] Self-test runtime error:", err instanceof Error ? err.message : err);
    return false;
  }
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
