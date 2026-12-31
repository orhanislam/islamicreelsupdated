import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import type { Flat2DPersonPose, RemotionPalette } from "../types";

interface Flat2DSilhouettePersonProps {
  startPose: Flat2DPersonPose;
  endPose: Flat2DPersonPose;
  startX: number;
  endX: number;
  facing: 1 | -1;
  hasSecondPerson?: boolean;
  secondPersonPose?: Flat2DPersonPose;
  secondPersonX?: number;
  hasLantern?: boolean;
  hasBook?: boolean;
  realAction?: string;
  leftLabel?: string;
  rightLabel?: string;
  palette: RemotionPalette;
  localFrame: number;
  durationInFrames: number;
}

interface SvgPoseRig {
  pelvisDrop: number;
  pelvisShiftX: number;
  torsoLean: number;
  headTilt: number;
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  robeFlare: number;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// C2 quintic smootherstep (zero velocity & zero acceleration jerk at transition boundaries)
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
/** C2 quintic ease-out deceleration (zero velocity & acceleration at settle). */
const easeOut = (t: number) => {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv * inv * inv;
};
// C∞ smooth positive rectifier (eliminates Math.max(0, x) and Math.abs(x) V-cusp kinks!)
const softPos = (v: number, eps = 0.14) => 0.5 * (v + Math.hypot(v, eps) - eps);
const smoothPos = softPos;
// C∞ smooth floor cushion (eliminates abrupt Math.min ground contact velocity kink!)
const softMin = (a: number, b: number, k = 3.5) =>
  0.5 * (a + b - Math.hypot(a - b, k));

const RIG_IDLE: SvgPoseRig = {
  pelvisDrop: 0,
  pelvisShiftX: 0,
  torsoLean: 0.03,
  headTilt: 0,
  lHip: -0.07,
  lKnee: 0.06,
  rHip: 0.08,
  rKnee: 0.05,
  lShoulder: -0.14,
  lElbow: 0.25,
  rShoulder: 0.14,
  rElbow: 0.28,
  robeFlare: 0.1,
};

const RIG_RUKU: SvgPoseRig = {
  pelvisDrop: 8,
  pelvisShiftX: -14,
  torsoLean: 1.45,
  headTilt: -0.18,
  lHip: -0.06,
  lKnee: 0.08,
  rHip: 0.08,
  rKnee: 0.08,
  lShoulder: -0.44,
  lElbow: 0.08,
  rShoulder: -0.36,
  rElbow: 0.08,
  robeFlare: 0.14,
};

const RIG_KNEEL: SvgPoseRig = {
  pelvisDrop: 66,
  pelvisShiftX: -8,
  torsoLean: 0.06,
  headTilt: 0.14,
  lHip: 1.12,
  lKnee: 2.62,
  rHip: 1.22,
  rKnee: 2.68,
  lShoulder: 0.24,
  lElbow: 0.65,
  rShoulder: 0.34,
  rElbow: 0.68,
  robeFlare: 0.26,
};

const RIG_SUJOOD: SvgPoseRig = {
  pelvisDrop: 44,
  pelvisShiftX: -24,
  torsoLean: 1.92,
  headTilt: 0.1,
  lHip: 0.56,
  lKnee: 2.15,
  rHip: 0.64,
  rKnee: 2.22,
  lShoulder: 0.28,
  lElbow: 0.52,
  rShoulder: 0.36,
  rElbow: 0.58,
  robeFlare: 0.3,
};

const RIG_DUA: SvgPoseRig = {
  pelvisDrop: 2,
  pelvisShiftX: 0,
  torsoLean: -0.06,
  headTilt: -0.26,
  lHip: -0.08,
  lKnee: 0.08,
  rHip: 0.1,
  rKnee: 0.08,
  lShoulder: 0.72,
  lElbow: 1.05,
  rShoulder: 0.92,
  rElbow: 1.08,
  robeFlare: 0.12,
};

const RIG_VICTORY: SvgPoseRig = {
  pelvisDrop: -2,
  pelvisShiftX: 4,
  torsoLean: -0.08,
  headTilt: -0.22,
  lHip: -0.18,
  lKnee: 0.08,
  rHip: 0.22,
  rKnee: 0.08,
  lShoulder: -2.42,
  lElbow: -0.26,
  rShoulder: 2.42,
  rElbow: 0.26,
  robeFlare: 0.28,
};

const RIG_GIVE: SvgPoseRig = {
  pelvisDrop: 4,
  pelvisShiftX: 6,
  torsoLean: 0.14,
  headTilt: 0.06,
  lHip: -0.14,
  lKnee: 0.1,
  rHip: 0.2,
  rKnee: 0.1,
  lShoulder: 0.45,
  lElbow: 0.62,
  rShoulder: 1.18,
  rElbow: 0.36,
  robeFlare: 0.2,
};

const RIG_RECEIVE: SvgPoseRig = {
  pelvisDrop: 4,
  pelvisShiftX: 2,
  torsoLean: 0.16,
  headTilt: 0.18,
  lHip: -0.1,
  lKnee: 0.08,
  rHip: 0.16,
  rKnee: 0.1,
  lShoulder: 0.62,
  lElbow: 0.72,
  rShoulder: 0.96,
  rElbow: 0.58,
  robeFlare: 0.16,
};

const RIG_SHIELD: SvgPoseRig = {
  pelvisDrop: 9,
  pelvisShiftX: -4,
  torsoLean: 0.12,
  headTilt: -0.04,
  lHip: -0.34,
  lKnee: 0.26,
  rHip: 0.36,
  rKnee: 0.22,
  lShoulder: -0.38,
  lElbow: 0.75,
  rShoulder: 1.18,
  rElbow: 0.96,
  robeFlare: 0.35,
};

const RIG_SIT_READ: SvgPoseRig = {
  pelvisDrop: 68,
  pelvisShiftX: -6,
  torsoLean: 0.18,
  headTilt: 0.3,
  lHip: 1.15,
  lKnee: 2.6,
  rHip: 1.26,
  rKnee: 2.65,
  lShoulder: 0.44,
  lElbow: 0.92,
  rShoulder: 0.68,
  rElbow: 0.88,
  robeFlare: 0.32,
};

const RIG_CHAIN_STRAIN: SvgPoseRig = {
  pelvisDrop: 12,
  pelvisShiftX: -2,
  torsoLean: 0.28,
  headTilt: 0.28,
  lHip: -0.28,
  lKnee: 0.28,
  rHip: 0.28,
  rKnee: 0.24,
  lShoulder: -0.45,
  lElbow: 0.18,
  rShoulder: 0.55,
  rElbow: 0.18,
  robeFlare: 0.25,
};

const RIG_HUNCHED: SvgPoseRig = {
  pelvisDrop: 14,
  pelvisShiftX: 4,
  torsoLean: 0.48,
  headTilt: 0.36,
  lHip: -0.22,
  lKnee: 0.38,
  rHip: 0.32,
  rKnee: 0.32,
  lShoulder: 0.55,
  lElbow: 1.35,
  rShoulder: 0.78,
  rElbow: 1.4,
  robeFlare: 0.2,
};

function makeWalkRig(phase: number, opts?: { carry?: boolean; climb?: boolean; hunched?: boolean }): SvgPoseRig {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const sArmLag = Math.sin(phase - 0.32);
  // C∞ double-frequency stride bounce (eliminates Math.abs(Math.cos) V-cusp velocity bounce!)
  const strideBounce = 0.5 * (1 - Math.cos(2 * phase));
  const leanRhythm = Math.sin(2 * phase - 0.35) * 0.024;
  const baseLean = (opts?.hunched ? 0.46 : 0.09) + (opts?.climb ? 0.14 : 0);
  const baseHead = opts?.hunched ? 0.32 : -0.03;
  return {
    pelvisDrop: strideBounce * 7.5 + (opts?.hunched ? 14 : 0),
    pelvisShiftX: s * 3.0,
    torsoLean: baseLean + leanRhythm,
    headTilt: baseHead - leanRhythm * 0.7,
    lHip: -s * 0.44 + (opts?.climb ? 0.22 : 0.04),
    // C∞ asymmetric swing-vs-stance knee flexion (eliminates ternary slope kink at c = 0!)
    lKnee: 0.06 + smoothPos(-c, 0.16) * 0.72 + smoothPos(c, 0.16) * 0.18 + (opts?.climb ? 0.32 : 0),
    rHip: s * 0.44 + (opts?.climb ? 0.22 : 0.04),
    rKnee: 0.06 + smoothPos(c, 0.16) * 0.72 + smoothPos(-c, 0.16) * 0.18 + (opts?.climb ? 0.32 : 0),
    lShoulder: opts?.hunched ? 0.55 : s * 0.42,
    // Phase-lagged C∞ forearm whip (eliminates Math.max(0, s) velocity kink!)
    lElbow: opts?.hunched ? 1.32 : 0.32 + softPos(sArmLag, 0.16) * 0.34,
    rShoulder: opts?.carry ? 1.18 + strideBounce * 0.035 : opts?.hunched ? 0.76 : -s * 0.42,
    rElbow: opts?.carry ? 0.42 - strideBounce * 0.025 : opts?.hunched ? 1.38 : 0.34 + softPos(-sArmLag, 0.16) * 0.34,
    // C∞ double-frequency cloth hem billow (eliminates Math.abs(Math.sin) V-cusp jerk!)
    robeFlare: 0.16 + strideBounce * 0.32,
  };
}

function blendRig(a: SvgPoseRig, b: SvgPoseRig, t: number): SvgPoseRig {
  const u = clamp01(t);
  return {
    pelvisDrop: lerp(a.pelvisDrop, b.pelvisDrop, u),
    pelvisShiftX: lerp(a.pelvisShiftX, b.pelvisShiftX, u),
    torsoLean: lerp(a.torsoLean, b.torsoLean, u),
    headTilt: lerp(a.headTilt, b.headTilt, u),
    lHip: lerp(a.lHip, b.lHip, u),
    lKnee: lerp(a.lKnee, b.lKnee, u),
    rHip: lerp(a.rHip, b.rHip, u),
    rKnee: lerp(a.rKnee, b.rKnee, u),
    lShoulder: lerp(a.lShoulder, b.lShoulder, u),
    lElbow: lerp(a.lElbow, b.lElbow, u),
    rShoulder: lerp(a.rShoulder, b.rShoulder, u),
    rElbow: lerp(a.rElbow, b.rElbow, u),
    robeFlare: lerp(a.robeFlare, b.robeFlare, u),
  };
}

function poseNameToRig(pose: Flat2DPersonPose, phase: number): SvgPoseRig {
  switch (pose) {
    case "walk":
      return makeWalkRig(phase);
    case "carry":
      return makeWalkRig(phase, { carry: true });
    case "climb":
      return makeWalkRig(phase, { climb: true });
    case "sujood":
      return RIG_SUJOOD;
    case "sit_read":
      return {
        ...RIG_SIT_READ,
        torsoLean: RIG_SIT_READ.torsoLean + Math.sin(phase * 1.4) * 0.05,
        headTilt: RIG_SIT_READ.headTilt + Math.sin(phase * 1.4 - 0.35) * 0.032,
      };
    case "dua": {
      const sway = Math.sin(phase) * 0.055;
      const swayLag = Math.sin(phase - 0.35) * 0.04;
      return {
        ...RIG_DUA,
        lShoulder: RIG_DUA.lShoulder + sway * 0.85,
        rShoulder: RIG_DUA.rShoulder + sway,
        lElbow: RIG_DUA.lElbow + swayLag,
        rElbow: RIG_DUA.rElbow + swayLag,
      };
    }
    case "raise_arms":
      return RIG_VICTORY;
    case "give":
      return RIG_GIVE;
    case "receive":
      return RIG_RECEIVE;
    case "shield":
      return RIG_SHIELD;
    case "talk": {
      const g = Math.sin(phase * 2.2) * 0.32;
      const gLag = Math.sin(phase * 2.2 - 0.36) * 0.24;
      return {
        ...RIG_IDLE,
        torsoLean: 0.08 + g * 0.08,
        headTilt: -g * 0.09,
        rShoulder: 0.78 + g,
        rElbow: 0.85 - gLag * 0.45,
        lShoulder: -0.14 - g * 0.18,
      };
    }
    case "idle":
    default:
      return RIG_IDLE;
  }
}

function computeSvgSkeleton(x: number, groundY: number, scale: number, facing: 1 | -1, rig: SvgPoseRig) {
  const toW = (lx: number, ly: number) => ({ x: x + lx * facing * scale, y: groundY + ly * scale });
  const px = rig.pelvisShiftX;
  const py = -92 + rig.pelvisDrop;
  const sinT = Math.sin(rig.torsoLean);
  const cosT = Math.cos(rig.torsoLean);
  const chestX = px + sinT * 48;
  const chestY = py - cosT * 48;
  const neckX = px + sinT * 78;
  const neckY = py - cosT * 78;
  const headAng = rig.torsoLean * 0.65 + rig.headTilt;
  const headX = neckX + Math.sin(headAng) * 26;
  const headY = softMin(-21, neckY - Math.cos(headAng) * 26, 4.0);

  const shBaseX = px + sinT * 68;
  const shBaseY = py - cosT * 68;
  const shLX = shBaseX - cosT * 8;
  const shLY = shBaseY - sinT * 4;
  const shRX = shBaseX + cosT * 8;
  const shRY = shBaseY + sinT * 4;

  const leg = (ox: number, hip: number, knee: number) => {
    const hx = px + ox;
    const hy = py + 4;
    const kx = hx + Math.sin(hip) * 46;
    const ky = softMin(-4, hy + Math.cos(hip) * 46, 3.0);
    const shinA = hip - knee;
    const fx = kx + Math.sin(shinA) * 46;
    const fy = softMin(0, ky + Math.cos(shinA) * 46, 2.5);
    return { knee: toW(kx, ky), foot: toW(fx, fy) };
  };
  const arm = (sx: number, sy: number, sh: number, el: number) => {
    const ex = sx + Math.sin(sh) * 36;
    const ey = sy + Math.cos(sh) * 36;
    const foreA = sh + el;
    const hx = ex + Math.sin(foreA) * 34;
    const hy = softMin(-2, ey + Math.cos(foreA) * 34, 2.5);
    return { elbow: toW(ex, ey), hand: toW(hx, hy) };
  };

  const lLeg = leg(-6, rig.lHip, rig.lKnee);
  const rLeg = leg(6, rig.rHip, rig.rKnee);
  const lArm = arm(shLX, shLY, rig.lShoulder, rig.lElbow);
  const rArm = arm(shRX, shRY, rig.rShoulder, rig.rElbow);

  return {
    pelvis: toW(px, py),
    chest: toW(chestX, chestY),
    neck: toW(neckX, neckY),
    head: toW(headX, headY),
    shoulderL: toW(shLX, shLY),
    shoulderR: toW(shRX, shRY),
    lKnee: lLeg.knee,
    lFoot: lLeg.foot,
    rKnee: rLeg.knee,
    rFoot: rLeg.foot,
    lElbow: lArm.elbow,
    lHand: lArm.hand,
    rElbow: rArm.elbow,
    rHand: rArm.hand,
  };
}

/**
 * 100% FLAT 2D FACELESS ARTICULATED SILHOUETTE (0 eyes, 0 nose, 0 mouth, 0 fingers, 0 3D anatomy)
 * with genuine 2-bone elbow/knee kinematics and smooth pose-to-pose interpolation.
 */
const Articulated2DSvgPerson: React.FC<{
  x: number;
  groundY: number;
  scale: number;
  facing: 1 | -1;
  rig: SvgPoseRig;
  fill: string;
  backFill: string;
  rim: string;
}> = ({ x, groundY, scale, facing, rig, fill, backFill, rim }) => {
  const sk = computeSvgSkeleton(x, groundY, scale, facing, rig);
  const spineDX = sk.neck.x - sk.pelvis.x;
  const spineDY = sk.neck.y - sk.pelvis.y;
  const spineLen = Math.hypot(spineDX, spineDY) || 1;
  // Continuous C1 blend between upright flowing thobe (0) and bowed ruku/sujood profile (1) — ZERO 1-frame torso pop!
  const bowBlend = easeInOut(clamp01((rig.torsoLean - 0.55) / 0.65));

  // Spine-perpendicular unit vector pointing toward the upper/back side when bowed, and right when upright
  let nx = -spineDY / spineLen;
  let ny = spineDX / spineLen;
  if (nx * facing < 0) {
    nx = -nx;
    ny = -ny;
  }
  const shW = lerp(19, 17, bowBlend) * scale;
  const hipW = lerp(24 + rig.robeFlare * 14, 24, bowBlend) * scale;

  // Upright hem smoothly tucks upward into the pelvis base as bowBlend -> 1
  const uprightHemY = Math.min(groundY - 12 * scale, sk.pelvis.y + 44 * scale);
  const uprightHemBack = Math.min(sk.lKnee.x, sk.rKnee.x, sk.pelvis.x) - (10 + rig.robeFlare * 12) * scale;
  const uprightHemFront = Math.max(sk.lKnee.x, sk.rKnee.x, sk.pelvis.x) + (10 + rig.robeFlare * 12) * scale;
  const hemL = facing === 1 ? uprightHemBack : uprightHemFront;
  const hemR = facing === 1 ? uprightHemFront : uprightHemBack;

  const pBackX = lerp(hemL, sk.pelvis.x - nx * hipW, bowBlend);
  const pBackY = Math.min(groundY - 4 * scale, lerp(uprightHemY, sk.pelvis.y - ny * hipW, bowBlend));
  const pFrontX = lerp(hemR, sk.pelvis.x + nx * (hipW * 0.92), bowBlend);
  const pFrontY = Math.min(groundY - 4 * scale, lerp(uprightHemY, sk.pelvis.y + ny * (hipW * 0.92), bowBlend));

  const nBackX = sk.neck.x - nx * shW;
  const nBackY = sk.neck.y - ny * shW;
  const nFrontX = sk.neck.x + nx * shW;
  const nFrontY = sk.neck.y + ny * shW;
  const cBackX = sk.chest.x - nx * hipW * lerp(0.85, 0.96, bowBlend);
  const cBackY = sk.chest.y - ny * hipW * lerp(0.85, 0.96, bowBlend);
  const cFrontX = sk.chest.x + nx * lerp(hipW * 0.85, shW * 1.05, bowBlend);
  const cFrontY = sk.chest.y + ny * lerp(hipW * 0.85, shW * 1.05, bowBlend);
  const hemMidY = lerp(uprightHemY + 8 * scale, (pBackY + pFrontY) * 0.5, bowBlend);

  const torsoD = `M ${nBackX} ${nBackY} Q ${sk.neck.x} ${sk.neck.y - 6 * scale * (1 - bowBlend * 0.5)} ${nFrontX} ${nFrontY} Q ${cFrontX} ${cFrontY} ${pFrontX} ${pFrontY} Q ${(pBackX + pFrontX) * 0.5} ${hemMidY} ${pBackX} ${pBackY} Q ${cBackX} ${cBackY} ${nBackX} ${nBackY} Z`;

  const minX = Math.min(sk.lFoot.x, sk.rFoot.x, sk.head.x);
  const maxX = Math.max(sk.lFoot.x, sk.rFoot.x, sk.head.x);
  const shCx = (minX + maxX) * 0.5;
  const shRx = Math.max(48 * scale, (maxX - minX) * 0.65 + 26 * scale);

  return (
    <g>
      <ellipse cx={shCx} cy={groundY + 7} rx={shRx} ry={13 * scale} fill="rgba(0,0,0,0.52)" />
      {/* Back Arm */}
      <polyline
        points={`${sk.shoulderL.x},${sk.shoulderL.y} ${sk.lElbow.x},${sk.lElbow.y} ${sk.lHand.x},${sk.lHand.y}`}
        fill="none"
        stroke={backFill}
        strokeWidth={11 * scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Back Leg */}
      <polyline
        points={`${sk.pelvis.x},${sk.pelvis.y} ${sk.lKnee.x},${sk.lKnee.y} ${sk.lFoot.x},${sk.lFoot.y}`}
        fill="none"
        stroke={backFill}
        strokeWidth={13.5 * scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Front Leg */}
      <polyline
        points={`${sk.pelvis.x},${sk.pelvis.y} ${sk.rKnee.x},${sk.rKnee.y} ${sk.rFoot.x},${sk.rFoot.y}`}
        fill="none"
        stroke={fill}
        strokeWidth={13.5 * scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Modest 2D Thobe */}
      <path d={torsoD} fill={fill} stroke={rim} strokeWidth={2.3 * scale} strokeLinejoin="round" />
      {/* Flat 2D Faceless Head */}
      <circle cx={sk.head.x} cy={sk.head.y} r={20.5 * scale} fill={fill} stroke={rim} strokeWidth={2.4 * scale} />
      {/* Front Arm */}
      <polyline
        points={`${sk.shoulderR.x},${sk.shoulderR.y} ${sk.rElbow.x},${sk.rElbow.y} ${sk.rHand.x},${sk.rHand.y}`}
        fill="none"
        stroke={fill}
        strokeWidth={11.6 * scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={`${sk.shoulderR.x},${sk.shoulderR.y} ${sk.rElbow.x},${sk.rElbow.y} ${sk.rHand.x},${sk.rHand.y}`}
        fill="none"
        stroke={rim}
        strokeWidth={2 * scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

export const Flat2DSilhouettePerson: React.FC<Flat2DSilhouettePersonProps> = ({
  startPose,
  endPose,
  startX,
  endX,
  facing,
  hasSecondPerson,
  secondPersonPose,
  secondPersonX,
  hasLantern,
  hasBook,
  realAction,
  palette,
  localFrame,
  durationInFrames,
}) => {
  const { fps } = useVideoConfig();
  const p = clamp01(localFrame / Math.max(1, durationInFrames));
  const tSec = localFrame / fps;
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 110, mass: 0.9 },
  });

  const fill = palette.isLight ? "#102822" : "#070E16";
  const backFill = palette.isLight ? "#1B3B33" : "#0D1724";
  const secondFill = palette.isLight ? "#1F4F42" : "#1B2E42";
  const rim = palette.accent;
  const groundY = 1140;
  const cx = 520;
  const phase = tSec * 5.8;

  // Prophet/Angel-safe symbolic actions (0 human silhouettes!)
  if (realAction && realAction.startsWith("symbolic_")) {
    const openP = easeInOut(clamp01(p / 0.55));
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ opacity: enterSpring }}>
          {realAction === "symbolic_open_book_revelation" && (
            <g transform={`translate(${cx}, ${groundY - 12}) scale(1.45)`}>
              <ellipse cx={0} cy={-55} rx={120 * openP} ry={75 * openP} fill={rim} opacity={0.22 * openP} />
              <line x1={-42} y1={0} x2={36} y2={-54} stroke={rim} strokeWidth={7} strokeLinecap="round" />
              <line x1={42} y1={0} x2={-36} y2={-54} stroke={rim} strokeWidth={7} strokeLinecap="round" />
              <path
                d={`M 0 -34 Q ${-35 * openP} ${-34 - 28 * openP} ${-12 - 64 * openP} -44 L ${-6 - 64 * openP} -24 Q ${-35 * openP} -30 0 -18 Q ${35 * openP} -30 ${6 + 64 * openP} -24 L ${12 + 64 * openP} -44 Q ${35 * openP} ${-34 - 28 * openP} 0 -34 Z`}
                fill="#FFFDF4"
                stroke={rim}
                strokeWidth={2.5}
              />
            </g>
          )}
          {realAction === "symbolic_chains_shatter" && (
            <g transform={`translate(${cx}, ${groundY - 180})`}>
              {(() => {
                const bp = easeOut(clamp01((p - 0.35) / 0.45));
                const preShakeEnv = easeInOut(clamp01((p - 0.12) / 0.18)) * (1 - easeInOut(clamp01((p - 0.32) / 0.10)));
                const tremor = Math.sin(tSec * 28) * 3.5 * preShakeEnv;
                const sep = bp * 180;
                const baseOp = 1 - bp * 0.45;
                const rimBlend = easeInOut(clamp01(bp / 0.24));
                const burstOp = easeInOut(clamp01(bp / 0.14)) * (1 - bp) * 0.62;
                return (
                  <>
                    <rect x={-125 - sep + tremor} y={-28} width={120} height={56} rx={28} fill="none" stroke="#64748B" strokeWidth={10} opacity={baseOp * (1 - rimBlend)} />
                    <rect x={-125 - sep + tremor} y={-28} width={120} height={56} rx={28} fill="none" stroke={rim} strokeWidth={10} opacity={baseOp * rimBlend} />
                    <rect x={5 + sep - tremor} y={-28} width={120} height={56} rx={28} fill="none" stroke="#64748B" strokeWidth={10} opacity={baseOp * (1 - rimBlend)} />
                    <rect x={5 + sep - tremor} y={-28} width={120} height={56} rx={28} fill="none" stroke={rim} strokeWidth={10} opacity={baseOp * rimBlend} />
                    {burstOp > 0.005 && <circle cx={0} cy={0} r={24 + bp * 95} fill={rim} opacity={burstOp} />}
                  </>
                );
              })()}
            </g>
          )}
          {realAction === "symbolic_zellige_star_bloom" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.72));
            const rotDeg = tSec * 12;
            return (
              <g transform={`translate(${cx}, ${groundY - 190})`}>
                <circle cx={0} cy={0} r={96 + bloomP * 74} fill={rim} opacity={0.14 + bloomP * 0.16} />
                <g transform={`rotate(${rotDeg.toFixed(2)}) scale(${(0.45 + 0.65 * bloomP).toFixed(3)})`}>
                  <rect x={-56} y={-56} width={112} height={112} rx={10} fill="rgba(16, 86, 98, 0.78)" stroke={rim} strokeWidth={4} />
                  <rect x={-56} y={-56} width={112} height={112} rx={10} transform="rotate(45)" fill="rgba(22, 62, 118, 0.78)" stroke="#FFF5D4" strokeWidth={3.5} />
                  <circle cx={0} cy={0} r={24} fill="#FFF7D6" opacity={0.82} />
                </g>
              </g>
            );
          })()}
          {realAction === "symbolic_silver_ewer_purification" && (() => {
            const pourP = easeInOut(clamp01(p / 0.68));
            const tiltDeg = 12 + pourP * 28;
            return (
              <g transform={`translate(${cx}, ${groundY - 18})`}>
                <ellipse cx={0} cy={-26} rx={118 * (0.4 + 0.6 * pourP)} ry={24} fill="none" stroke="#BAE6FD" strokeWidth={3.5} opacity={0.72} />
                <ellipse cx={0} cy={-26} rx={86} ry={16} fill="rgba(14, 165, 233, 0.42)" stroke={rim} strokeWidth={3} />
                <g transform={`translate(-66, -152) rotate(${tiltDeg.toFixed(2)})`}>
                  <ellipse cx={0} cy={14} rx={24} ry={34} fill="#E2E8F0" stroke={rim} strokeWidth={3} />
                  <rect x={-8} y={-34} width={16} height={24} rx={5} fill="#F8FAFC" stroke={rim} strokeWidth={2.5} />
                  <path d="M 14 -16 Q 48 -38 56 -12" fill="none" stroke="#F8FAFC" strokeWidth={6} strokeLinecap="round" />
                </g>
                {pourP > 0.08 && (
                  <path
                    d={`M -16 -156 Q 10 -106 4 -26`}
                    fill="none"
                    stroke="#E0F2FE"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    opacity={pourP * 0.88}
                  />
                )}
              </g>
            );
          })()}

          {/* Pass 26: Three-tier brass sanctuary chandelier constellation descending with warm oil-lamp breath */}
          {realAction === "symbolic_brass_chandelier_constellation" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.72));
            const sway = Math.sin(tSec * 1.15) * 7;
            const cy = groundY - 310 + bloomP * 54;
            return (
              <g>
                <line x1={cx} y1={groundY - 520} x2={cx + sway} y2={cy - 40} stroke={rim} strokeWidth={4} />
                <circle cx={cx + sway} cy={cy + 8} r={78 + bloomP * 68} fill={rim} opacity={0.14 + bloomP * 0.16} />
                {[
                  { yOff: -28, rx: 36, ry: 9 },
                  { yOff: 4, rx: 68, ry: 15 },
                  { yOff: 38, rx: 98, ry: 20 },
                ].map((tier, ti) => (
                  <ellipse
                    key={`chand-tier-${ti}`}
                    cx={cx + sway}
                    cy={cy + tier.yOff}
                    rx={tier.rx}
                    ry={tier.ry}
                    fill="none"
                    stroke={rim}
                    strokeWidth={3.6}
                    opacity={0.75 + bloomP * 0.25}
                  />
                ))}
                {[-2, -1, 0, 1, 2].map((li) => (
                  <ellipse
                    key={`chand-flame-${li}`}
                    cx={cx + sway + li * 34}
                    cy={cy + 30}
                    rx={4.5}
                    ry={8.5}
                    fill="#FFFBEB"
                    opacity={(0.76 + 0.20 * Math.sin(tSec * 3.8 + li)) * bloomP}
                  />
                ))}
              </g>
            );
          })()}
          {/* Pass 26: Brass sa' grain measure blooming into seven golden stalks of sadaqah abundance */}
          {realAction === "symbolic_sadaqah_grain_abundance" && (() => {
            const growP = easeInOut(clamp01(p / 0.74));
            return (
              <g transform={`translate(${cx}, ${groundY - 26})`}>
                <circle cx={0} cy={-110} r={72 + growP * 76} fill={rim} opacity={0.14 + growP * 0.16} />
                <rect x={-38} y={-44} width={76} height={46} rx={7} fill="#D99B2E" stroke="#FFF4CC" strokeWidth={2.8} />
                {[-3, -2, -1, 0, 1, 2, 3].map((si) => {
                  const tipX = si * 34 * growP + Math.sin(tSec * 1.4 + si * 0.7) * 5 * growP;
                  const tipY = -52 - (156 - Math.abs(si) * 16) * growP;
                  return (
                    <g key={`grain-stalk-${si}`}>
                      <path
                        d={`M ${si * 5} -42 Q ${si * 14 * growP} ${(tipY - 42) * 0.5} ${tipX} ${tipY}`}
                        fill="none"
                        stroke={rim}
                        strokeWidth={3.2}
                        strokeLinecap="round"
                      />
                      {growP > 0.15 && (
                        <ellipse cx={tipX} cy={tipY - 4} rx={5.5} ry={11} fill="#FFF4C2" opacity={0.85 * growP} />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })()}
          {realAction === "symbolic_astrolabe_meridian_rose" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.72));
            const rotDeg = (tSec * 14) % 360;
            return (
              <g transform={`translate(${cx}, ${groundY - 210})`}>
                <circle cx={0} cy={0} r={118 * (0.52 + 0.48 * bloomP)} fill="none" stroke={rim} strokeWidth={4} opacity={0.86} />
                <circle cx={0} cy={0} r={82 * (0.52 + 0.48 * bloomP)} fill="none" stroke="#FFF7D6" strokeWidth={2.4} opacity={0.76} />
                <g transform={`rotate(${rotDeg.toFixed(2)})`}>
                  {Array.from({ length: 12 }, (_, idx) => {
                    const ang = (idx / 12) * Math.PI * 2;
                    const r1 = 30 * (0.52 + 0.48 * bloomP);
                    const r2 = 114 * (0.52 + 0.48 * bloomP);
                    return (
                      <line
                        key={`astro-spoke-${idx}`}
                        x1={Math.cos(ang) * r1}
                        y1={Math.sin(ang) * r1}
                        x2={Math.cos(ang) * r2}
                        y2={Math.sin(ang) * r2}
                        stroke={idx % 2 === 0 ? "#FEF3C7" : rim}
                        strokeWidth={idx % 2 === 0 ? 3.2 : 2.0}
                      />
                    );
                  })}
                </g>
              </g>
            );
          })()}
          {realAction === "symbolic_pomegranate_courtyard_bloom" && (() => {
            const growP = easeInOut(clamp01(p / 0.74));
            return (
              <g transform={`translate(${cx}, ${groundY - 24})`}>
                <rect x={-114} y={-24} width={228} height={44} rx={10} fill="#475569" stroke={rim} strokeWidth={3} />
                <ellipse cx={0} cy={-24} rx={98} ry={13} fill="#38BDF8" opacity={0.75} />
                <path
                  d={`M -56 -24 Q -12 ${(-90 * (0.4 + 0.6 * growP)).toFixed(1)} 48 ${(-142 * (0.4 + 0.6 * growP)).toFixed(1)}`}
                  fill="none"
                  stroke="#78350F"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                {[0, 1, 2].map((bi) => (
                  <circle
                    key={`pom-bloom-${bi}`}
                    cx={-22 + bi * 34}
                    cy={-68 - bi * 32 * (0.4 + 0.6 * growP)}
                    r={6 + 6 * growP}
                    fill="#EF4444"
                    stroke="#FEF3C7"
                    strokeWidth={1.8}
                  />
                ))}
              </g>
            );
          })()}
          {realAction === "symbolic_kufic_vellum_scroll" && (() => {
            const unfurlP = easeInOut(clamp01(p / 0.72));
            const halfW = lerp(34, 146, unfurlP);
            return (
              <g transform={`translate(${cx}, ${groundY - 196})`}>
                <rect x={-halfW} y={-78} width={halfW * 2} height={156} rx={10} fill="#FEF3C7" stroke={rim} strokeWidth={3.2} />
                <rect x={-halfW - 10} y={-92} width={20} height={184} rx={8} fill="#78350F" stroke={rim} strokeWidth={2.5} />
                <rect x={halfW - 10} y={-92} width={20} height={184} rx={8} fill="#78350F" stroke={rim} strokeWidth={2.5} />
                {unfurlP > 0.14 && [-32, 0, 32].map((ry) => (
                  <line
                    key={`kufic-row-${ry}`}
                    x1={-(halfW - 26) * unfurlP}
                    y1={ry}
                    x2={(halfW - 26) * unfurlP}
                    y2={ry}
                    stroke="#B45309"
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            );
          })()}
          {realAction === "symbolic_sabil_marble_arch_spring" && (() => {
            const flowP = easeInOut(clamp01(p / 0.72));
            return (
              <g transform={`translate(${cx}, ${groundY - 24})`}>
                <path d="M -112 -18 L -112 -164 Q 0 -256 112 -164 L 112 -18 Z" fill="#334155" stroke={rim} strokeWidth={3.2} />
                <path d="M -72 -22 L -72 -148 Q 0 -216 72 -148 L 72 -22 Z" fill="#0F172A" stroke={rim} strokeWidth={2.4} />
                <rect x={-122} y={-24} width={244} height={44} rx={10} fill="#475569" stroke={rim} strokeWidth={3} />
                <ellipse cx={0} cy={-24} rx={104} ry={14} fill="#14B8A6" opacity={0.82} />
                <circle cx={0} cy={-130} r={11} fill={rim} />
                {flowP > 0.05 && (
                  <line
                    x1={0}
                    y1={-124}
                    x2={Math.sin(tSec * 4.5) * 2.5}
                    y2={-124 + flowP * 100}
                    stroke="#CCFBF1"
                    strokeWidth={6 + 3 * flowP}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })()}
          {realAction === "symbolic_cypress_courtyard_dawn" && (() => {
            const dawnP = easeInOut(clamp01(p / 0.76));
            const sway = Math.sin(tSec * 1.7) * 7;
            const h = 158 + dawnP * 86;
            return (
              <g transform={`translate(${cx}, ${groundY - 22})`}>
                <ellipse cx={0} cy={-160} rx={115 + dawnP * 68} ry={115 + dawnP * 68} fill={rim} opacity={0.16 + dawnP * 0.22} />
                <path d="M -54 -56 L 54 -56 L 40 16 L -40 16 Z" fill="#D4BC96" stroke={rim} strokeWidth={3} />
                <path
                  d={`M ${sway} ${-56 - h} C ${46 + sway * 0.5} ${-56 - h * 0.62}, 42 -80, 0 -56 C -42 -80, ${-46 + sway * 0.5} ${-56 - h * 0.62}, ${sway} ${-56 - h} Z`}
                  fill="#065F46"
                  stroke={rim}
                  strokeWidth={2.8}
                />
              </g>
            );
          })()}
          {realAction === "symbolic_brass_dallah_barakah_hearth" && (() => {
            const warmP = easeInOut(clamp01(p / 0.74));
            return (
              <g transform={`translate(${cx}, ${groundY - 32})`}>
                <ellipse cx={0} cy={-96} rx={108 + warmP * 72} ry={108 + warmP * 72} fill={rim} opacity={0.16 + warmP * 0.22} />
                <ellipse cx={0} cy={0} rx={102} ry={20} fill="#92400E" stroke={rim} strokeWidth={3} />
                <path d="M -26 -8 C -44 -62, -20 -114, -12 -140 L 12 -140 C 20 -114, 44 -62, 26 -8 Z" fill="#D97706" stroke={rim} strokeWidth={2.8} />
                <path d="M 22 -80 Q 72 -122 84 -148" fill="none" stroke={rim} strokeWidth={3.2} strokeLinecap="round" />
                <path d="M -14 -140 Q 0 -180 14 -140 Z" fill="#F59E0B" stroke={rim} strokeWidth={2.4} />
              </g>
            );
          })()}
          {/* Pass 30: Symbolic Mizan Balance Sanctuary — golden horseshoe arch & balanced scales settling to luminous equilibrium */}
          {realAction === "symbolic_mizan_balance_sanctuary" && (() => {
            const equilP = easeInOut(clamp01((p - 0.10) / 0.76));
            const tilt = (1 - equilP) * 0.24 * Math.cos(tSec * 2.1);
            const px = cx;
            const py = groundY - 210;
            const lx = px - Math.cos(tilt) * 76;
            const ly = py - Math.sin(tilt) * 76;
            const rx = px + Math.cos(tilt) * 76;
            const ry = py + Math.sin(tilt) * 76;
            return (
              <g>
                <circle cx={px} cy={py} r={68 + equilP * 54} fill={rim} opacity={0.14 + equilP * 0.22} />
                <path
                  d={`M ${px - 110} ${groundY} L ${px - 110} ${py + 16} Q ${px - 110} ${py - 102} ${px} ${py - 114} Q ${px + 110} ${py - 102} ${px + 110} ${py + 16} L ${px + 110} ${groundY}`}
                  fill="none"
                  stroke={rim}
                  strokeWidth={3.6}
                  opacity={0.48 + 0.44 * equilP}
                />
                <line x1={px} y1={groundY} x2={px} y2={py - 14} stroke={rim} strokeWidth={4} />
                <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#FEF08A" strokeWidth={4.2} />
                {[[lx, ly], [rx, ry]].map(([bx, by], bi) => (
                  <g key={`mizan-pan-${bi}`}>
                    <line x1={bx} y1={by} x2={bx - 16} y2={by + 52} stroke={rim} strokeWidth={1.8} />
                    <line x1={bx} y1={by} x2={bx + 16} y2={by + 52} stroke={rim} strokeWidth={1.8} />
                    <path d={`M ${bx - 20} ${by + 52} Q ${bx} ${by + 74} ${bx + 20} ${by + 52} Z`} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                  </g>
                ))}
              </g>
            );
          })()}
          {/* Pass 30: Symbolic Orange Blossom Fountain — scalloped marble courtyard basin with silver arcs & drifting blossoms */}
          {realAction === "symbolic_orange_blossom_fountain" && (() => {
            const flowP = easeInOut(clamp01((p - 0.10) / 0.76));
            const by = groundY - 26;
            return (
              <g>
                <ellipse cx={cx} cy={by - 12} rx={104} ry={16} fill="#7DD3FC" stroke={rim} strokeWidth={2.6} opacity={0.86} />
                {[-1, 1].map((dir, di) => (
                  <path
                    key={`blossom-arc-${di}`}
                    d={`M ${cx} ${by - 16} Q ${cx + dir * 42} ${by - 122 * (0.4 + 0.6 * flowP)} ${cx + dir * 82} ${by - 12}`}
                    fill="none"
                    stroke="#E0F2FE"
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    opacity={0.45 + 0.50 * flowP}
                  />
                ))}
                {[0, 1, 2].map((ri) => {
                  const ru = (((tSec * 0.8 + ri * 0.333) % 1) + 1) % 1;
                  const rSin = Math.sin(ru * Math.PI);
                  return (
                    <ellipse
                      key={`blossom-rip-${ri}`}
                      cx={cx}
                      cy={by - 12}
                      rx={18 + ru * 76}
                      ry={4 + ru * 9}
                      fill="none"
                      stroke="#F0FDFA"
                      strokeWidth={2.2}
                      opacity={rSin * rSin * (0.4 + 0.5 * flowP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {realAction === "symbolic_amber_mihrab_qandil_bloom" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const sway = Math.sin(tSec * 1.9) * 7;
            return (
              <g transform={`translate(${cx}, ${groundY - 22})`}>
                <path d="M -112 22 L -112 -220 Q -106 -340 0 -376 Q 106 -340 112 -220 L 112 22" fill="none" stroke={rim} strokeWidth={3.4} />
                <line x1={0} y1={-370} x2={sway} y2={-224} stroke="#F59E0B" strokeWidth={2.8} />
                <circle cx={sway} cy={-196} r={54 + bloomP * 76} fill={rim} opacity={0.18 + bloomP * 0.24} />
                <ellipse cx={sway} cy={-196} rx={22} ry={30} fill="#F59E0B" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={sway} cy={-200} rx={8 + bloomP * 3} ry={14 + bloomP * 6} fill="#FFFCE8" />
              </g>
            );
          })()}
          {realAction === "symbolic_marble_sahn_rain_ripples" && (() => {
            const calmP = easeInOut(clamp01(p / 0.78));
            return (
              <g transform={`translate(${cx}, ${groundY - 12})`}>
                {[-1, 0, 1].map((ai) => (
                  <path
                    key={`sahn-arch-${ai}`}
                    d={`M ${ai * 112 - 42} -14 L ${ai * 112 - 42} -132 Q ${ai * 112} -186 ${ai * 112 + 42} -132 L ${ai * 112 + 42} -14`}
                    fill="none"
                    stroke={rim}
                    strokeWidth={2.8}
                    opacity={0.78}
                  />
                ))}
                {[0, 1, 2, 3].map((ri) => {
                  const ru = (((tSec * 0.46 + ri * 0.25) % 1) + 1) % 1;
                  const rEnv = Math.sin(ru * Math.PI);
                  return (
                    <ellipse
                      key={`sahn-ripple-${ri}`}
                      cx={(ri - 1.5) * 68}
                      cy={6}
                      rx={20 + ru * 102}
                      ry={4 + ru * 16}
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth={2.6}
                      opacity={rEnv * rEnv * (0.36 + 0.46 * calmP)}

                    />
                  );
                })}
              </g>
            );
          })()}
          {realAction === "symbolic_olive_bough_sunrise_canopy" && (() => {
            const dawnP = easeInOut(clamp01(p / 0.76));
            const sway = Math.sin(tSec * 1.65) * 7;
            const h = 152 + dawnP * 72;
            return (
              <g transform={`translate(${cx}, ${groundY - 22})`}>
                <ellipse cx={0} cy={-168} rx={120 + dawnP * 70} ry={120 + dawnP * 70} fill={rim} opacity={0.16 + dawnP * 0.22} />
                <path d="M -56 -54 L 56 -54 L 42 14 L -42 14 Z" fill="#C9B08A" stroke={rim} strokeWidth={3} />
                <path d={`M 0 -54 Q -8 ${(-54 - h * 0.5).toFixed(1)} ${sway.toFixed(1)} ${(-54 - h).toFixed(1)}`} fill="none" stroke="#78350F" strokeWidth={8} strokeLinecap="round" />
                <circle cx={-44 + sway} cy={-54 - h * 0.78} r={30 + dawnP * 12} fill="#15803D" stroke={rim} strokeWidth={2.4} />
                <circle cx={44 + sway} cy={-54 - h * 0.82} r={32 + dawnP * 12} fill="#15803D" stroke={rim} strokeWidth={2.4} />
                <circle cx={sway} cy={-54 - h * 1.02} r={38 + dawnP * 14} fill="#166534" stroke={rim} strokeWidth={2.6} />
              </g>
            );
          })()}
          {realAction === "symbolic_brass_mabkhara_fragrant_mist" && (() => {
            const mistP = easeInOut(clamp01(p / 0.74));
            return (
              <g transform={`translate(${cx}, ${groundY - 26})`}>
                <ellipse cx={0} cy={-144} rx={114 + mistP * 72} ry={114 + mistP * 72} fill={rim} opacity={0.16 + mistP * 0.22} />
                <rect x={-36} y={-90} width={72} height={102} rx={6} fill="#6B3A1E" stroke={rim} strokeWidth={2.8} />
                <path d="M -28 -90 L -44 -146 L 44 -146 L 28 -90 Z" fill="#D97706" stroke={rim} strokeWidth={2.8} />
                <circle cx={0} cy={-172} r={52 + mistP * 32} fill="none" stroke={rim} strokeWidth={2.4} opacity={0.42 + mistP * 0.34} />
              </g>
            );
          })()}
          {realAction === "symbolic_damascus_fanous_archway" && (() => {
            const glowP = easeInOut(clamp01(p / 0.74));
            const sway = Math.sin(tSec * 1.9) * 8;
            return (
              <g transform={`translate(${cx}, ${groundY - 18})`}>
                <ellipse cx={sway} cy={-216} rx={124 + glowP * 76} ry={124 + glowP * 76} fill={rim} opacity={0.18 + glowP * 0.24} />
                <path d="M -112 0 L -112 -220 Q -112 -328 0 -362 Q 112 -328 112 -220 L 112 0" fill="none" stroke={rim} strokeWidth={4} />
                <line x1={0} y1={-360} x2={sway} y2={-248} stroke={rim} strokeWidth={2.8} />
                <path d={`M ${sway - 26} -224 Q ${sway} -256 ${sway + 26} -224 Z`} fill="#D97706" stroke={rim} strokeWidth={2.4} />
                <polygon points={`${sway - 22},-224 ${sway + 22},-224 ${sway + 15},-176 ${sway - 15},-176`} fill="#FEF08A" stroke={rim} strokeWidth={2.4} />
                <ellipse cx={sway} cy={-202} rx={8 + 2 * glowP} ry={16 + 7 * glowP} fill="#FFFBEB" />
              </g>
            );
          })()}
          {realAction === "symbolic_travertine_sundial_meridian" && (() => {
            const sunP = easeInOut(clamp01(p / 0.74));
            const ang = lerp(-2.35, -0.78, sunP);
            return (
              <g transform={`translate(${cx}, ${groundY - 16})`}>
                <ellipse cx={0} cy={-144} rx={118 + sunP * 70} ry={118 + sunP * 70} fill={rim} opacity={0.16 + sunP * 0.22} />
                <rect x={-26} y={-112} width={52} height={112} fill="#D6C7AE" stroke={rim} strokeWidth={2.6} />
                <rect x={-44} y={-126} width={88} height={16} fill="#D6C7AE" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-126} rx={42} ry={12} fill="#D97706" stroke={rim} strokeWidth={2.4} />
                <polygon points="-14,-126 22,-126 18,-168" fill="#D97706" stroke={rim} strokeWidth={2.4} />
                <line
                  x1={18}
                  y1={-168}
                  x2={18 + Math.cos(ang) * 148}
                  y2={-168 + Math.sin(ang) * 148}
                  stroke="#FEF08A"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  opacity={0.48 + sunP * 0.46}
                />
              </g>
            );
          })()}
          {/* Pass 34: Symbolic Waqf Illuminated Lectern — carved cedar lectern with unrolling emerald-and-gold parchment scroll */}
          {realAction === "symbolic_waqf_illuminated_lectern" && (() => {
            const unfurlP = easeInOut(clamp01((p - 0.10) / 0.76));
            const deskY = groundY - 146;
            const halfSpan = 34 + 92 * unfurlP;
            return (
              <g>
                <circle cx={cx} cy={deskY - 16} r={68 + unfurlP * 58} fill={rim} opacity={0.14 + unfurlP * 0.22} />
                <rect x={cx - 20} y={deskY + 12} width={40} height={groundY - (deskY + 12)} fill="#5A3820" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - 52} y={groundY - 16} width={104} height={16} fill="#5A3820" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - halfSpan} y={deskY - 26} width={halfSpan * 2} height={44} rx={6} fill="#FDF6E3" stroke={rim} strokeWidth={2.4} />
                {[0, 1, 2].map((ri) => (
                  <line
                    key={`waqf-line-${ri}`}
                    x1={cx - halfSpan + 16}
                    y1={deskY - 14 + ri * 11}
                    x2={cx + halfSpan - 16}
                    y2={deskY - 14 + ri * 11}
                    stroke="#059669"
                    strokeWidth={3}
                  />
                ))}
                <rect x={cx - halfSpan - 8} y={deskY - 32} width={10} height={56} fill="#D4A039" />
                <rect x={cx + halfSpan - 2} y={deskY - 32} width={10} height={56} fill="#D4A039" />
              </g>
            );
          })()}
          {/* Pass 34: Symbolic Andalus Myrtle Fountain — marble courtyard basin flanked by lush myrtle planters & twin water arcs */}
          {realAction === "symbolic_andalus_myrtle_fountain" && (() => {
            const flowP = easeInOut(clamp01((p - 0.10) / 0.76));
            const by = groundY - 26;
            const sway = Math.sin(tSec * 1.8) * 4;
            return (
              <g>
                {[-1, 1].map((dir, di) => (
                  <g key={`myrtle-pot-${di}`}>
                    <polygon
                      points={`${cx + dir * 162 - 26},${groundY - 60} ${cx + dir * 162 + 26},${groundY - 60} ${cx + dir * 162 + 18},${groundY} ${cx + dir * 162 - 18},${groundY}`}
                      fill="#B55D3C"
                      stroke={rim}
                      strokeWidth={2.2}
                    />
                    <circle cx={cx + dir * 162 + sway * 0.4} cy={groundY - 88} r={32 * (0.90 + 0.12 * flowP)} fill="#059669" stroke={rim} strokeWidth={2.2} />
                  </g>
                ))}
                <ellipse cx={cx} cy={by - 12} rx={98} ry={15} fill="#6EE7B7" stroke={rim} strokeWidth={2.6} opacity={0.86} />
                {[-1, 1].map((dir, di) => (
                  <path
                    key={`myrtle-arc-${di}`}
                    d={`M ${cx} ${by - 16} Q ${cx + dir * 40} ${by - 124 * (0.4 + 0.6 * flowP)} ${cx + dir * 76} ${by - 12}`}
                    fill="none"
                    stroke="#ECFDF5"
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    opacity={0.45 + 0.50 * flowP}
                  />
                ))}
              </g>
            );
          })()}
          {/* Pass 33: Symbolic Oasis Well Starlight — limestone oasis wellhead, cedar pulley & starlight water ripples */}
          {realAction === "symbolic_oasis_well_starlight" && (() => {
            const calmP = easeInOut(clamp01(p / 0.78));
            const bucketY = -124 - Math.sin(tSec * 1.2) * 12 - calmP * 20;
            return (
              <g transform={`translate(${cx}, ${groundY - 10})`}>
                <rect x={-68} y={-82} width={136} height={82} rx={7} fill="#D6CFC0" stroke={rim} strokeWidth={2.6} />
                <path d="M -56 -82 L -56 -228 L 56 -228 L 56 -82" fill="none" stroke="#92400E" strokeWidth={5.5} />
                <line x1={0} y1={-228} x2={0} y2={bucketY - 12} stroke={rim} strokeWidth={2.4} />
                <rect x={-16} y={bucketY - 12} width={32} height={26} rx={4} fill="#78350F" stroke={rim} strokeWidth={2.2} />
                {[0, 1, 2].map((ri) => {
                  const ru = (((tSec * 0.50 + ri * 0.333) % 1) + 1) % 1;
                  const rEnv = Math.sin(ru * Math.PI);
                  return (
                    <ellipse
                      key={`oasis-rip-${ri}`}
                      cx={0}
                      cy={-82}
                      rx={22 + ru * 72}
                      ry={5 + ru * 12}
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth={2.4}
                      opacity={rEnv * rEnv * (0.38 + 0.46 * calmP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 33: Symbolic Saffron Brazier Embers — carved sandstone pedestal, glowing brass ember bowl & C∞ rising golden sparks */}
          {realAction === "symbolic_saffron_brazier_embers" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.80 + 0.20 * Math.sin(tSec * 3.1);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-124} r={56 + bloomP * 76} fill={rim} opacity={(0.18 + bloomP * 0.24) * pulse} />
                <polygon points="-44,0 -26,-98 26,-98 44,0" fill="#C8B89A" stroke={rim} strokeWidth={2.6} />
                <path d="M -52 -114 A 52 52 0 0 0 52 -114 Z" fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-114} rx={42} ry={11} fill="#FEF08A" />
                {[0, 1, 2, 3, 4].map((ei) => {
                  const eu = (((tSec * 0.56 + ei * 0.2) % 1) + 1) % 1;
                  const eEnv = Math.sin(eu * Math.PI);
                  return (
                    <circle
                      key={`brazier-ember-${ei}`}
                      cx={Math.sin(tSec * 2.2 + ei * 1.4) * (20 + eu * 30)}
                      cy={-124 - eu * 168}
                      r={2.4 + (ei % 2) * 1.2}
                      fill="#FEF08A"
                      opacity={eEnv * eEnv * (0.44 + 0.48 * bloomP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 35: Symbolic Thuluth Easel Sanctuary — carved walnut easel with illuminated emerald-gold geometric levha */}
          {realAction === "symbolic_thuluth_easel_sanctuary" && (() => {
            const inkP = easeInOut(clamp01((p - 0.10) / 0.76));
            return (
              <g>
                <circle cx={cx} cy={groundY - 196} r={74 + inkP * 58} fill={rim} opacity={0.14 + inkP * 0.22} />
                <line x1={cx - 30} y1={groundY - 260} x2={cx - 56} y2={groundY} stroke="#5D3A1F" strokeWidth={8} />
                <line x1={cx + 30} y1={groundY - 260} x2={cx + 56} y2={groundY} stroke="#5D3A1F" strokeWidth={8} />
                <rect x={cx - 88} y={groundY - 294} width={176} height={148} rx={10} fill="#4A2C16" stroke={rim} strokeWidth={2.6} />
                <rect x={cx - 72} y={groundY - 278} width={144} height={116} fill="#FAF3DF" stroke="#B47B1B" strokeWidth={2.2} />
                {[0, 1, 2].map((ri) => (
                  <line
                    key={`thuluth-line-${ri}`}
                    x1={cx - 52}
                    y1={groundY - 244 + ri * 30}
                    x2={cx - 52 + 104 * (0.25 + 0.75 * inkP)}
                    y2={groundY - 244 + ri * 30}
                    stroke="#047857"
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            );
          })()}
          {/* Pass 35: Symbolic Silver Sundial Meridian — octagonal marble pedestal with silver sundial & ascending meridian beam */}
          {realAction === "symbolic_silver_sundial_meridian" && (() => {
            const alignP = easeInOut(clamp01((p - 0.10) / 0.76));
            const topY = groundY - 150;
            const ang = lerp(-0.7, 0, alignP);
            return (
              <g>
                <circle cx={cx} cy={topY - 22} r={70 + alignP * 56} fill={rim} opacity={0.14 + alignP * 0.22} />
                <rect x={cx - 34} y={topY + 14} width={68} height={groundY - (topY + 14)} fill="#E7E2D8" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - 56} y={groundY - 20} width={112} height={20} fill="#E7E2D8" stroke={rim} strokeWidth={2.4} />
                <ellipse cx={cx} cy={topY + 10} rx={78} ry={22} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <polygon points={`${cx - 18},${topY + 8} ${cx + 18},${topY + 8} ${cx + Math.sin(ang) * 24},${topY - 48}`} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <line
                  x1={cx}
                  y1={topY - 46}
                  x2={cx + Math.sin(ang) * 58}
                  y2={topY - 168 * (0.35 + 0.65 * alignP)}
                  stroke="#FFF2B8"
                  strokeWidth={3.8}
                  opacity={0.45 + 0.50 * alignP}
                />
              </g>
            );
          })()}
          {/* Pass 38: Symbolic Shamsa Lectern Illumination — inlaid cedar lectern & golden 16-point Andalusian Shamsa medallion */}
          {realAction === "symbolic_shamsa_lectern_illumination" && (() => {
            const gildP = easeInOut(clamp01((p - 0.10) / 0.76));
            const deskY = groundY - 186;
            const pts = Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2 + tSec * 0.25;
              const rr = (i % 2 === 0 ? 44 : 25) * (0.5 + 0.5 * gildP);
              return `${(cx + Math.cos(a) * rr).toFixed(1)},${(deskY - 36 + Math.sin(a) * rr).toFixed(1)}`;
            }).join(" ");
            return (
              <g>
                <circle cx={cx} cy={deskY - 36} r={72 + gildP * 58} fill={rim} opacity={0.14 + gildP * 0.22} />
                <rect x={cx - 24} y={deskY + 24} width={48} height={groundY - (deskY + 24)} fill="#5E371E" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - 58} y={groundY - 22} width={116} height={22} fill="#5E371E" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - 80} y={deskY - 102} width={160} height={128} rx={10} fill="#FAF3DF" stroke={rim} strokeWidth={2.4} />
                <polygon points={pts} fill="#D9A441" stroke="#1E3A8A" strokeWidth={2.2} />
              </g>
            );
          })()}
          {/* Pass 38: Symbolic Brass Astrolabe Zenith — carved walnut plinth with rotating brass celestial astrolabe & zenith ray */}
          {realAction === "symbolic_brass_astrolabe_zenith" && (() => {
            const alignP = easeInOut(clamp01((p - 0.10) / 0.76));
            const topY = groundY - 172;
            const cy = topY - 26;
            const rot = tSec * 0.55 + alignP * 1.1;
            return (
              <g>
                <circle cx={cx} cy={cy} r={72 + alignP * 56} fill={rim} opacity={0.14 + alignP * 0.22} />
                <rect x={cx - 28} y={topY + 22} width={56} height={groundY - (topY + 22)} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - 56} y={groundY - 22} width={112} height={22} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <circle cx={cx} cy={cy} r={52} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <circle cx={cx} cy={cy} r={32} fill="none" stroke="#F5C76B" strokeWidth={2.4} />
                <line
                  x1={cx - Math.cos(rot) * 50}
                  y1={cy - Math.sin(rot) * 50}
                  x2={cx + Math.cos(rot) * 50}
                  y2={cy + Math.sin(rot) * 50}
                  stroke="#FEF08A"
                  strokeWidth={2.8}
                />
                <line
                  x1={cx}
                  y1={cy - 52}
                  x2={cx}
                  y2={cy - 178 * (0.35 + 0.65 * alignP)}
                  stroke="#FFF6C6"
                  strokeWidth={3.8}
                  opacity={0.45 + 0.50 * alignP}
                />
              </g>
            );
          })()}
          {/* Pass 41: Symbolic Samarkand Lapis Star Gilding — carved cedar easel & luminous 12-point lapis-gold geometric star */}
          {realAction === "symbolic_samarkand_lapis_star_gilding" && (() => {
            const gildP = easeInOut(clamp01((p - 0.10) / 0.76));
            const tileY = groundY - 216;
            const octPts = Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
              return `${(cx + Math.cos(a) * 66).toFixed(1)},${(tileY + Math.sin(a) * 66).toFixed(1)}`;
            }).join(" ");
            const starPts = Array.from({ length: 24 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2 + tSec * 0.22;
              const rr = (i % 2 === 0 ? 48 : 24) * (0.48 + 0.52 * gildP);
              return `${(cx + Math.cos(a) * rr).toFixed(1)},${(tileY + Math.sin(a) * rr).toFixed(1)}`;
            }).join(" ");
            return (
              <g>
                <circle cx={cx} cy={tileY} r={78 + gildP * 58} fill="#3B82F6" opacity={0.14 + gildP * 0.20} />
                <line x1={cx - 54} y1={groundY} x2={cx - 10} y2={tileY - 68} stroke="#5C3A21" strokeWidth={8} />
                <line x1={cx + 54} y1={groundY} x2={cx + 10} y2={tileY - 68} stroke="#5C3A21" strokeWidth={8} />
                <polygon points={octPts} fill="#1D4ED8" stroke={rim} strokeWidth={2.8} />
                <polygon points={starPts} fill="#F5C76B" stroke="#FEF08A" strokeWidth={2.0} opacity={0.55 + 0.45 * gildP} />
              </g>
            );
          })()}
          {/* Pass 41: Symbolic Walnut Armillary Meridian — turned walnut pedestal & nested rotating brass celestial rings */}
          {realAction === "symbolic_walnut_armillary_meridian" && (() => {
            const alignP = easeInOut(clamp01((p - 0.10) / 0.76));
            const topY = groundY - 172;
            const cy = topY - 30;
            const spin = tSec * 0.52 + alignP * 1.1;
            return (
              <g>
                <circle cx={cx} cy={cy} r={74 + alignP * 56} fill={rim} opacity={0.14 + alignP * 0.22} />
                <rect x={cx - 26} y={topY + 22} width={52} height={groundY - (topY + 22)} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <rect x={cx - 54} y={groundY - 22} width={108} height={22} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <circle cx={cx} cy={cy} r={54} fill="none" stroke="#F5C76B" strokeWidth={4.0} />
                <ellipse cx={cx} cy={cy} rx={54} ry={Math.max(8, Math.abs(Math.cos(spin)) * 46)} fill="none" stroke="#FDE68A" strokeWidth={2.8} />
                <ellipse cx={cx} cy={cy} rx={Math.max(8, Math.abs(Math.sin(spin)) * 46)} ry={54} fill="none" stroke="#D9A441" strokeWidth={2.6} />
                <line
                  x1={cx}
                  y1={cy - 54}
                  x2={cx}
                  y2={cy - 182 * (0.35 + 0.65 * alignP)}
                  stroke="#FFF6C6"
                  strokeWidth={3.8}
                  opacity={0.45 + 0.50 * alignP}
                />
              </g>
            );
          })()}
          {/* Pass 37: Symbolic Emerald Qandil Sanctuary — pointed Islamic arch, suspended emerald glass qandil & C∞ rising light motes */}
          {realAction === "symbolic_emerald_qandil_sanctuary" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.9);
            const sway = Math.sin(tSec * 1.35) * 9;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={sway} cy={-188} r={58 + bloomP * 76} fill="#34D399" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <path
                  d="M -112 0 L -112 -204 Q -104 -300 0 -324 Q 104 -300 112 -204 L 112 0"
                  fill="none"
                  stroke={rim}
                  strokeWidth={3.2}
                />
                <line x1={0} y1={-322} x2={sway} y2={-224} stroke="#F59E0B" strokeWidth={2.6} />
                <polygon points={`${sway - 22},-204 ${sway},-226 ${sway + 22},-204`} fill="#D97706" stroke={rim} strokeWidth={2} />
                <path
                  d={`M ${sway - 20} -204 Q ${sway - 30} -170 ${sway} -144 Q ${sway + 30} -170 ${sway + 20} -204 Z`}
                  fill="#10B981"
                  stroke={rim}
                  strokeWidth={2.4}
                />
                <ellipse cx={sway} cy={-182} rx={8 + bloomP * 3} ry={13 + bloomP * 4} fill="#FEF9C3" />
              </g>
            );
          })()}
          {/* Pass 37: Symbolic Wudu Fountain Stream — carved limestone wudu fountain, arched crystal stream & concentric basin ripples */}
          {realAction === "symbolic_wudu_fountain_stream" && (() => {
            const calmP = easeInOut(clamp01(p / 0.78));
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-114} r={54 + calmP * 68} fill="#67E8F9" opacity={0.14 + calmP * 0.18} />
                <rect x={-84} y={-46} width={168} height={46} rx={10} fill="#D6CFC2" stroke={rim} strokeWidth={2.4} />
                <rect x={-32} y={-172} width={64} height={130} rx={8} fill="#C2B9A7" stroke={rim} strokeWidth={2.4} />
                <rect x={-6} y={-140} width={28} height={10} rx={4} fill="#D97706" />
                <path d="M 22 -135 Q 52 -116 46 -44" fill="none" stroke="#67E8F9" strokeWidth={4.2} strokeLinecap="round" />
                {[0, 1, 2].map((ri) => {
                  const ru = (((tSec * 0.56 + ri * 0.333) % 1) + 1) % 1;
                  const rEnv = Math.sin(ru * Math.PI);
                  return (
                    <ellipse
                      key={`wudu-ripple-${ri}`}
                      cx={44}
                      cy={-44}
                      rx={10 + ru * 32}
                      ry={3 + ru * 6.5}
                      fill="none"
                      stroke="#A5F3FC"
                      strokeWidth={2.0}
                      opacity={rEnv * rEnv * (0.44 + 0.46 * calmP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 36: Symbolic Cedar Sand Clepsydra — carved cedar pedestal, gilded hourglass chambers & falling sand grains */}
          {realAction === "symbolic_cedar_sand_clepsydra" && (() => {
            const flowP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.80 + 0.20 * Math.sin(tSec * 2.8);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-144} r={54 + flowP * 72} fill={rim} opacity={(0.18 + flowP * 0.22) * pulse} />
                <polygon points="-44,0 -26,-78 26,-78 44,0" fill="#6B3A1E" stroke={rim} strokeWidth={2.6} />
                <rect x={-52} y={-236} width={104} height={15} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.4} />
                <rect x={-52} y={-94} width={104} height={15} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.4} />
                <line x1={-40} y1={-221} x2={-40} y2={-94} stroke="#92400E" strokeWidth={5.5} />
                <line x1={40} y1={-221} x2={40} y2={-94} stroke="#92400E" strokeWidth={5.5} />
                <polygon points="-30,-220 30,-220 5,-158 30,-96 -30,-96 -5,-158" fill="#FEF08A" opacity={0.86} stroke={rim} strokeWidth={2.2} />
                {[0, 1, 2, 3].map((gi) => {
                  const gu = (((tSec * 0.86 + gi * 0.25) % 1) + 1) % 1;
                  const gEnv = Math.sin(gu * Math.PI);
                  return (
                    <circle
                      key={`clep-sand-${gi}`}
                      cx={Math.sin(tSec * 3.0 + gi) * 2.5}
                      cy={-158 + gu * 52}
                      r={2.4}
                      fill="#FFFBEB"
                      opacity={gEnv * (0.48 + 0.46 * flowP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 36: Symbolic Turquoise Mosaic Fanous — limestone plinth, octagonal turquoise lantern & radial starlight motes */}
          {realAction === "symbolic_turquoise_mosaic_fanous" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-162} r={58 + bloomP * 76} fill="#5EEAD4" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-102} width={84} height={102} rx={6} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <polygon points="-32,-102 -42,-208 42,-208 32,-102" fill="#0F766E" stroke={rim} strokeWidth={2.6} />
                <rect x={-20} y={-194} width={40} height={68} rx={5} fill="#5EEAD4" opacity={(0.36 + 0.62 * bloomP) * pulse} />
                <path d="M -44 -208 Q 0 -262 44 -208 Z" fill="#D97706" stroke={rim} strokeWidth={2.6} />
                {[0, 1, 2, 3, 4, 5].map((mi) => {
                  const mu = (((tSec * 0.54 + mi * 0.167) % 1) + 1) % 1;
                  const mEnv = Math.sin(mu * Math.PI);
                  const ang = (mi / 6) * Math.PI * 2 + tSec * 0.34;
                  const rad = 52 + mu * 114;
                  return (
                    <circle
                      key={`turq-mote-${mi}`}
                      cx={Math.cos(ang) * rad}
                      cy={-162 + Math.sin(ang) * rad * 0.72}
                      r={2.5 + (mi % 2) * 1.1}
                      fill={mi % 2 === 0 ? "#5EEAD4" : "#FEF08A"}
                      opacity={mEnv * mEnv * (0.42 + 0.50 * bloomP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 40: Symbolic Brass Meridian Orrery — fluted marble plinth & rotating brass celestial armillary rings */}
          {realAction === "symbolic_brass_meridian_orrery" && (() => {
            const orbitP = easeInOut(clamp01(p / 0.84));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.6);
            const rotDeg = (Math.sin(tSec * 1.4) * 26 + orbitP * 62).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + orbitP * 70} fill="#FDE68A" opacity={(0.14 + orbitP * 0.22) * pulse} />
                <rect x={-40} y={-98} width={80} height={98} rx={6} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <line x1={0} y1={-98} x2={0} y2={-122} stroke="#F59E0B" strokeWidth={5} />
                <circle cx={0} cy={-174} r={52} fill="none" stroke="#F59E0B" strokeWidth={4.2} />
                <g transform={`translate(0, -174) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={48} ry={20} fill="none" stroke="#FEF08A" strokeWidth={3} transform="rotate(24)" />
                  <ellipse cx={0} cy={0} rx={20} ry={48} fill="none" stroke="#93C5FD" strokeWidth={2.6} transform="rotate(-20)" />
                  <circle cx={0} cy={0} r={9} fill="#FEF08A" />
                </g>
              </g>
            );
          })()}
          {/* Pass 40: Symbolic Sapphire Mihrab Qandil — limestone plinth, octagonal sapphire lantern & cobalt-gold starlight motes */}
          {realAction === "symbolic_sapphire_mihrab_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.1);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-162} r={58 + bloomP * 76} fill="#60A5FA" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-102} width={84} height={102} rx={6} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <polygon points="-32,-102 -42,-208 42,-208 32,-102" fill="#1D4ED8" stroke={rim} strokeWidth={2.6} />
                <rect x={-20} y={-194} width={40} height={68} rx={5} fill="#93C5FD" opacity={(0.36 + 0.62 * bloomP) * pulse} />
                <path d="M -44 -208 Q 0 -262 44 -208 Z" fill="#D97706" stroke={rim} strokeWidth={2.6} />
                {[0, 1, 2, 3, 4, 5].map((mi) => {
                  const mu = (((tSec * 0.54 + mi * 0.167) % 1) + 1) % 1;
                  const mEnv = Math.sin(mu * Math.PI);
                  const ang = (mi / 6) * Math.PI * 2 + tSec * 0.34;
                  const rad = 52 + mu * 114;
                  return (
                    <circle
                      key={`sapph-mote-${mi}`}
                      cx={Math.cos(ang) * rad}
                      cy={-162 + Math.sin(ang) * rad * 0.72}
                      r={2.5 + (mi % 2) * 1.1}
                      fill={mi % 2 === 0 ? "#93C5FD" : "#FEF08A"}
                      opacity={mEnv * mEnv * (0.42 + 0.50 * bloomP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 42: Symbolic Emerald Armillary Zenith — marble observatory plinth & rotating emerald-brass celestial rings */}
          {realAction === "symbolic_emerald_armillary_zenith" && (() => {
            const orbitP = easeInOut(clamp01(p / 0.84));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.6);
            const rotDeg = (Math.sin(tSec * 1.4) * 26 + orbitP * 62).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + orbitP * 72} fill="#6EE7B7" opacity={(0.14 + orbitP * 0.22) * pulse} />
                <rect x={-40} y={-98} width={80} height={98} rx={6} fill="#E2E8F0" stroke={rim} strokeWidth={2.6} />
                <line x1={0} y1={-98} x2={0} y2={-124} stroke="#EAB308" strokeWidth={5} />
                <circle cx={0} cy={-176} r={52} fill="none" stroke="#EAB308" strokeWidth={4.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={48} ry={20} fill="none" stroke="#34D399" strokeWidth={3.2} transform="rotate(22)" />
                  <ellipse cx={0} cy={0} rx={20} ry={48} fill="none" stroke="#FEF08A" strokeWidth={2.6} transform="rotate(-20)" />
                  <circle cx={0} cy={0} r={9.5} fill="#10B981" />
                </g>
              </g>
            );
          })()}
          {/* Pass 42: Symbolic Jade Mishkat Courtyard Glow — limestone pointed arch & jade-glass mishkat lantern */}
          {realAction === "symbolic_jade_mishkat_courtyard_glow" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.1);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-166} r={60 + bloomP * 78} fill="#34D399" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <path d="M -94 0 L -94 -198 Q -94 -280 0 -308 Q 94 -280 94 -198 L 94 0" fill="none" stroke="#CBD5E1" strokeWidth={8} />
                <line x1={0} y1={-304} x2={0} y2={-204} stroke={rim} strokeWidth={2.8} />
                <polygon points="-24,-204 24,-204 32,-158 0,-134 -32,-158" fill="#10B981" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-172} r={13} fill="#FEF9C3" opacity={(0.38 + 0.60 * bloomP) * pulse} />
                {[0, 1, 2, 3, 4, 5].map((mi) => {
                  const mu = (((tSec * 0.54 + mi * 0.167) % 1) + 1) % 1;
                  const mEnv = Math.sin(mu * Math.PI);
                  const ang = (mi / 6) * Math.PI * 2 + tSec * 0.32;
                  const rad = 52 + mu * 116;
                  return (
                    <circle
                      key={`jade-mote-${mi}`}
                      cx={Math.cos(ang) * rad}
                      cy={-166 + Math.sin(ang) * rad * 0.72}
                      r={2.5 + (mi % 2) * 1.1}
                      fill={mi % 2 === 0 ? "#6EE7B7" : "#FEF08A"}
                      opacity={mEnv * mEnv * (0.44 + 0.50 * bloomP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 44: Symbolic Bukhara Turquoise Dome Glow — fluted sandstone pedestal, turquoise dome orb & rotating 8-point golden star */}
          {realAction === "symbolic_bukhara_turquoise_dome_glow" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const rotDeg = (Math.sin(tSec * 1.2) * 18 + bloomP * 48).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-184} r={62 + bloomP * 76} fill="#2DD4BF" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-36} y={-106} width={72} height={106} rx={5} fill="#C9B79C" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-160} r={46} fill="#0D9488" stroke="#5EEAD4" strokeWidth={3.0} />
                <g transform={`translate(0, -160) rotate(${rotDeg})`}>
                  <polygon
                    points="0,-36 9,-11 36,0 9,11 0,36 -9,11 -36,0 -9,-11"
                    fill="#FDE68A"
                    opacity={(0.46 + 0.50 * bloomP) * pulse}
                  />
                </g>
                <path d="M -18 -226 A 20 20 0 1 1 18 -226 A 14 14 0 1 0 -18 -226 Z" fill="#F5C76B" />
              </g>
            );
          })()}
          {/* Pass 44: Symbolic Cordoba Amber Arch Radiance — twin sandstone horseshoe archway & glowing suspended Damascus qandil */}
          {realAction === "symbolic_cordoba_amber_arch_radiance" && (() => {
            const glowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.0);
            const sway = Math.sin(tSec * 1.9) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={sway} cy={-172} r={64 + glowP * 78} fill="#F59E0B" opacity={(0.16 + glowP * 0.24) * pulse} />
                <path d="M -98 0 L -98 -196 A 98 98 0 0 1 98 -196 L 98 0" fill="none" stroke="#D97706" strokeWidth={10} />
                <path d="M -86 0 L -86 -196 A 86 86 0 0 1 86 -196 L 86 0" fill="none" stroke="#FDE68A" strokeWidth={2.6} />
                <line x1={0} y1={-292} x2={sway} y2={-204} stroke={rim} strokeWidth={2.6} />
                <ellipse cx={sway} cy={-172} rx={22} ry={30} fill="#F59E0B" stroke="#FFFBEB" strokeWidth={2.6} />
                <circle cx={sway} cy={-172} r={11} fill="#FEF9C3" opacity={(0.42 + 0.56 * glowP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 44: Symbolic Brass Qibla Armillary — fluted marble pedestal, twin graduated brass azimuth rings & emerald Qibla pointer */}
          {realAction === "symbolic_brass_qibla_armillary" && (() => {
            const orbitP = easeInOut(clamp01(p / 0.84));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.6);
            const rotDeg = (Math.sin(tSec * 1.35) * 24 + orbitP * 60).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + orbitP * 72} fill="#FDE68A" opacity={(0.14 + orbitP * 0.22) * pulse} />
                <rect x={-42} y={-20} width={84} height={20} rx={5} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <rect x={-22} y={-114} width={44} height={94} rx={5} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-176} r={54} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={50} ry={20} fill="none" stroke="#D97706" strokeWidth={3} transform="rotate(24)" />
                  <ellipse cx={0} cy={0} rx={20} ry={50} fill="none" stroke="#34D399" strokeWidth={2.8} transform="rotate(-22)" />
                  <line x1={-36} y1={16} x2={36} y2={-16} stroke="#34D399" strokeWidth={3} />
                  <circle cx={0} cy={0} r={9} fill="#FEF08A" />
                </g>
              </g>
            );
          })()}
          {/* Pass 44: Symbolic Emerald Courtyard Fanous — stone pedestal, faceted emerald lantern & emerald-gold starlight motes */}
          {realAction === "symbolic_emerald_courtyard_fanous" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.1);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-166} r={58 + bloomP * 76} fill="#34D399" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-96} width={84} height={96} rx={6} fill="#94A3B8" stroke={rim} strokeWidth={2.6} />
                <polygon points="-32,-96 -42,-206 42,-206 32,-96" fill="#047857" stroke={rim} strokeWidth={2.6} />
                <rect x={-20} y={-192} width={40} height={68} rx={5} fill="#6EE7B7" opacity={(0.38 + 0.60 * bloomP) * pulse} />
                <path d="M -44 -206 Q 0 -260 44 -206 Z" fill="#D97706" stroke={rim} strokeWidth={2.6} />
                {[0, 1, 2, 3, 4, 5].map((mi) => {
                  const mu = (((tSec * 0.54 + mi * 0.167) % 1) + 1) % 1;
                  const mEnv = Math.sin(mu * Math.PI);
                  const ang = (mi / 6) * Math.PI * 2 + tSec * 0.34;
                  const rad = 52 + mu * 114;
                  return (
                    <circle
                      key={`em-fanous-mote-${mi}`}
                      cx={Math.cos(ang) * rad}
                      cy={-166 + Math.sin(ang) * rad * 0.72}
                      r={2.5 + (mi % 2) * 1.1}
                      fill={mi % 2 === 0 ? "#6EE7B7" : "#FEF08A"}
                      opacity={mEnv * mEnv * (0.42 + 0.50 * bloomP)}
                    />
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 45: Symbolic Cordoba Brass Sundial — carved limestone plinth, brass dial & golden gnomon solar rays */}
          {realAction === "symbolic_cordoba_brass_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const gX = Math.sin(tSec * 1.1 + bloomP * 1.5) * 16;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-152} r={54 + bloomP * 72} fill="#FDE68A" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#D6C7B2" stroke={rim} strokeWidth={2.4} />
                <rect x={-24} y={-136} width={48} height={114} rx={4} fill="#D6C7B2" stroke={rim} strokeWidth={2.4} />
                <rect x={-48} y={-152} width={96} height={16} rx={4} fill="#D6C7B2" stroke={rim} strokeWidth={2.4} />
                <ellipse cx={0} cy={-156} rx={40} ry={12} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <polygon points={`-16,-156 ${gX.toFixed(1)},-208 16,-156`} fill="#FDE68A" stroke={rim} strokeWidth={2.2} />
              </g>
            );
          })()}
          {/* Pass 45: Symbolic Cordoba Crescent Qandil — marble plinth, pierced-brass amber globe & golden starlight motes */}
          {realAction === "symbolic_cordoba_crescent_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-170} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-92} width={84} height={92} rx={6} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <rect x={-11} y={-136} width={22} height={46} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <circle cx={0} cy={-170} r={36} fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-170} r={20} fill="#FDE68A" opacity={(0.40 + 0.58 * bloomP) * pulse} />
                <path d="M -38 -198 Q 0 -244 38 -198 Z" fill="#D97706" stroke={rim} strokeWidth={2.6} />
              </g>
            );
          })()}
          {/* Pass 47: Symbolic Fez Water Astrolabe — carved cedar plinth, turquoise water basin & rotating brass alidade */}
          {realAction === "symbolic_fez_water_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = -0.6 + bloomP * 1.15 + Math.sin(tSec * 1.2) * 0.10;
            const ax = Math.cos(ang) * 34;
            const ay = Math.sin(ang) * 34;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-186} r={54 + bloomP * 72} fill="#2DD4BF" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-136} width={44} height={114} rx={4} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <rect x={-48} y={-152} width={96} height={16} rx={4} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <ellipse cx={0} cy={-154} rx={40} ry={11} fill="#0F766E" stroke={rim} strokeWidth={2.2} />
                <circle cx={0} cy={-204} r={32} fill="none" stroke="#F5C76B" strokeWidth={4.5} />
                <line x1={-ax} y1={-204 - ay} x2={ax} y2={-204 + ay} stroke="#FEF08A" strokeWidth={3} />
                <circle cx={0} cy={-204} r={6} fill="#2DD4BF" />
              </g>
            );
          })()}
          {/* Pass 47: Symbolic Qarawiyyin Bronze Fanous — limestone plinth, bronze stem & pierced octagonal turquoise-amber fanous */}
          {realAction === "symbolic_qarawiyyin_bronze_fanous" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6C7B2" stroke={rim} strokeWidth={2.6} />
                <rect x={-11} y={-136} width={22} height={48} rx={4} fill="#B45309" stroke={rim} strokeWidth={2.2} />
                <polygon points="0,-216 32,-190 32,-154 0,-134 -32,-154 -32,-190" fill="#92400E" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-174} r={18} fill="#2DD4BF" opacity={(0.42 + 0.56 * bloomP) * pulse} />
                <circle cx={0} cy={-174} r={9} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 49: Symbolic Alhambra Muqarnas Arch — carved cedar muqarnas arch panel & mother-of-pearl star glow */}
          {realAction === "symbolic_alhambra_muqarnas_arch" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.7);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-46} y={-230} width={92} height={230} rx={8} fill="#7C4A24" stroke={rim} strokeWidth={2.6} />
                <path d="M -32 -120 A 32 32 0 1 1 32 -120 L 32 0 L -32 0 Z" fill="#1E140E" stroke="#FDE68A" strokeWidth={3.2} />
                <polygon points="0,-198 16,-184 26,-166 16,-148 0,-134 -16,-148 -26,-166 -16,-184" fill="none" stroke="#FEF9C3" strokeWidth={2.6} opacity={0.56 + 0.44 * bloomP} />
              </g>
            );
          })()}
          {/* Pass 49: Symbolic Granada Brass Quadrant — stepped marble plinth, rotating brass Qibla quadrant & golden meridian arc */}
          {realAction === "symbolic_granada_brass_quadrant" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.9);
            const angDeg = -10 + bloomP * 20;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + bloomP * 74} fill="#FDE68A" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#E7E2D8" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-148} width={44} height={126} rx={4} fill="#E7E2D8" stroke={rim} strokeWidth={2.4} />
                <g transform={`translate(0, -172) rotate(${angDeg.toFixed(2)})`}>
                  <path d="M 0 -22 L 42 -22 A 42 42 0 0 1 0 20 Z" fill="#D99B2B" stroke="#FEF3C7" strokeWidth={2.6} />
                </g>
                <line x1={0} y1={-194} x2={0} y2={-144} stroke="#FEF9C3" strokeWidth={2.2} />
                <circle cx={0} cy={-142} r={5} fill="#F59E0B" />
              </g>
            );
          })()}
          {/* Pass 50: Symbolic Granada Celestial Globe — carved walnut pedestal, cobalt sphere & rotating brass meridian ring */}
          {realAction === "symbolic_granada_celestial_globe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = -0.5 + bloomP * 1.15 + Math.sin(tSec * 1.2) * 0.10;
            const ax = Math.cos(ang) * 34;
            const ay = Math.sin(ang) * 34;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-198} r={54 + bloomP * 72} fill="#60A5FA" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-136} width={44} height={114} rx={4} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <rect x={-48} y={-152} width={96} height={16} rx={4} fill="#5C3A21" stroke={rim} strokeWidth={2.4} />
                <circle cx={0} cy={-198} r={34} fill="none" stroke="#F5C76B" strokeWidth={4.5} />
                <circle cx={0} cy={-198} r={22} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
                <line x1={-ax} y1={-198 - ay} x2={ax} y2={-198 + ay} stroke="#FEF08A" strokeWidth={3} />
              </g>
            );
          })()}
          {/* Pass 50: Symbolic Alhambra Cobalt Qandil — marble plinth, brass stem & pierced hexagonal cobalt-amber qandil */}
          {realAction === "symbolic_alhambra_cobalt_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#60A5FA" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#E2E8F0" stroke={rim} strokeWidth={2.6} />
                <rect x={-11} y={-136} width={22} height={48} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <polygon points="0,-216 32,-188 28,-154 0,-134 -28,-154 -32,-188" fill="#1D4ED8" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-174} r={18} fill="#93C5FD" opacity={(0.42 + 0.56 * bloomP) * pulse} />
                <circle cx={0} cy={-174} r={9} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 52: Symbolic Samarkand Meridian Sextant — lapis-marble plinth, graduated brass arc & rotating alidade */}
          {realAction === "symbolic_samarkand_meridian_sextant" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = Math.PI * (0.68 + bloomP * 0.64);
            const ax = Math.cos(ang) * 44;
            const ay = Math.sin(ang) * 44;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-196} r={54 + bloomP * 72} fill="#60A5FA" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-138} width={44} height={116} rx={4} fill="#1E3A8A" stroke={rim} strokeWidth={2.4} />
                <rect x={-44} y={-152} width={88} height={14} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <path d="M -32 -162 A 44 44 0 0 1 -32 -230" fill="none" stroke="#F5C76B" strokeWidth={5.5} />
                <line x1={0} y1={-196} x2={ax} y2={-196 + ay} stroke="#FEF08A" strokeWidth={3} />
                <circle cx={ax} cy={-196 + ay} r={5} fill="#FEF9C3" />
              </g>
            );
          })()}
          {/* Pass 52: Symbolic Sultan Hassan Amber Qandil — ablaq limestone plinth, brass stem & enamelled Mamluk glass qandil */}
          {realAction === "symbolic_sultan_hassan_amber_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6C5A5" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={15} fill="#9A6B3F" />
                <rect x={-11} y={-136} width={22} height={48} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <path d="M -22 -214 L 22 -214 Q 32 -174 18 -138 L -18 -138 Q -32 -174 -22 -214 Z" fill="#F59E0B" stroke={rim} strokeWidth={2.6} />
                <rect x={-23} y={-178} width={46} height={9} fill="#0284C7" />
                <circle cx={0} cy={-174} r={11} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 50: Symbolic Qayrawan Teak Minbar Arch — carved teak archway with rotating pierced octagram rosette */}
          {realAction === "symbolic_qayrawan_teak_minbar_arch" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.85 + 0.15 * Math.sin(tSec * 2.7);
            const rotDeg = (bloomP * 24 + Math.sin(tSec * 1.1) * 4).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#D99B2B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-48} y={-232} width={96} height={232} rx={8} fill="#5C371E" stroke={rim} strokeWidth={2.6} />
                <path d="M -32 -122 A 32 32 0 1 1 32 -122 L 32 0 L -32 0 Z" fill="#1A110A" stroke="#F5C76B" strokeWidth={3.0} />
                <g transform={`translate(0, -166) rotate(${rotDeg})`}>
                  <rect x={-18} y={-18} width={36} height={36} fill="none" stroke="#FEF08A" strokeWidth={2.6} opacity={0.58 + 0.42 * bloomP} />
                  <rect x={-18} y={-18} width={36} height={36} fill="none" stroke="#FEF08A" strokeWidth={2.6} transform="rotate(45)" opacity={0.58 + 0.42 * bloomP} />
                </g>
              </g>
            );
          })()}
          {/* Pass 50: Symbolic Samarkand Brass Sextant — carved marble plinth with turquoise inlay & sweeping brass meridian alidade */}
          {realAction === "symbolic_samarkand_brass_sextant" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.9);
            const angDeg = -28 + bloomP * 56;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + bloomP * 74} fill="#60A5FA" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#D8CFC2" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-148} width={44} height={126} rx={4} fill="#D8CFC2" stroke={rim} strokeWidth={2.4} />
                <rect x={-18} y={-126} width={36} height={12} rx={2} fill="#0F766E" />
                <path d="M -46 -156 A 48 48 0 0 1 46 -156" fill="none" stroke="#D9A441" strokeWidth={4.2} />
                <g transform={`translate(0, -156) rotate(${angDeg.toFixed(2)})`}>
                  <line x1={0} y1={0} x2={0} y2={-54} stroke="#FEF9C3" strokeWidth={2.6} />
                  <circle cx={0} cy={-54} r={5} fill="#2DD4BF" />
                </g>
              </g>
            );
          })()}
          {/* Pass 54: Symbolic Konya Seljuk Turquoise Star Arch — glazed turquoise archway with rotating 8-point Seljuk star rosette */}
          {realAction === "symbolic_konya_turquoise_star_arch" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.85 + 0.15 * Math.sin(tSec * 2.6);
            const rotDeg = (bloomP * 26 + Math.sin(tSec * 1.05) * 4).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-48} y={-232} width={96} height={232} rx={8} fill="#0F766E" stroke={rim} strokeWidth={2.6} />
                <path d="M -32 -122 A 32 32 0 1 1 32 -122 L 32 0 L -32 0 Z" fill="#0B1E24" stroke="#5EEAD4" strokeWidth={3.0} />
                <g transform={`translate(0, -166) rotate(${rotDeg})`}>
                  <rect x={-19} y={-19} width={38} height={38} fill="none" stroke="#99F6E4" strokeWidth={2.6} opacity={0.58 + 0.42 * bloomP} />
                  <rect x={-19} y={-19} width={38} height={38} fill="none" stroke="#FEF08A" strokeWidth={2.6} transform="rotate(45)" opacity={0.58 + 0.42 * bloomP} />
                </g>
              </g>
            );
          })()}
          {/* Pass 54: Symbolic Baghdad Brass Armillary — House of Wisdom fluted marble plinth & rotating brass meridian rings */}
          {realAction === "symbolic_baghdad_brass_armillary" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const rotDeg = (-22 + bloomP * 48).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + bloomP * 74} fill="#F5C76B" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#D8CFC2" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-138} width={44} height={116} rx={4} fill="#D8CFC2" stroke={rim} strokeWidth={2.4} />
                <circle cx={0} cy={-186} r={44} fill="none" stroke="#D9A441" strokeWidth={4.2} />
                <g transform={`translate(0, -186) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={42} ry={16} fill="none" stroke="#5EEAD4" strokeWidth={2.8} />
                  <ellipse cx={0} cy={0} rx={16} ry={42} fill="none" stroke="#FEF08A" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={6} fill="#FEF9C3" />
                </g>
              </g>
            );
          })()}
          {/* Pass 53: Symbolic Qayrawan Equatorial Ring — limestone plinth, graduated brass equatorial ring & sighting vane */}
          {realAction === "symbolic_qayrawan_equatorial_ring" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.7);
            const ang = Math.PI * (0.65 + bloomP * 0.68);
            const ax = Math.cos(ang) * 42;
            const ay = Math.sin(ang) * 42;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-194} r={54 + bloomP * 72} fill="#14B8A6" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#D6C5A5" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-136} width={44} height={114} rx={4} fill="#B59F7E" stroke={rim} strokeWidth={2.4} />
                <rect x={-44} y={-150} width={88} height={14} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <circle cx={0} cy={-194} r={42} fill="none" stroke="#F5C76B" strokeWidth={5.2} />
                <line x1={-ax} y1={-194 - ay} x2={ax} y2={-194 + ay} stroke="#FEF08A" strokeWidth={2.8} />
                <circle cx={ax} cy={-194 + ay} r={4.8} fill="#FEF9C3" />
              </g>
            );
          })()}
          {/* Pass 53: Symbolic Qayrawan Amber Qandil — carved limestone plinth, brass stem & amber-jade sanctuary qandil */}
          {realAction === "symbolic_qayrawan_amber_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.9);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6C5A5" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={15} fill="#0F766E" />
                <rect x={-11} y={-136} width={22} height={48} rx={4} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                <path d="M -22 -214 L 22 -214 Q 32 -174 18 -138 L -18 -138 Q -32 -174 -22 -214 Z" fill="#F59E0B" stroke={rim} strokeWidth={2.6} />
                <rect x={-23} y={-178} width={46} height={9} fill="#14B8A6" />
                <circle cx={0} cy={-174} r={11} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 54: Symbolic Nishapur Brass Torquetum — turquoise-inlaid marble plinth & rotating inclined equatorial brass rings */}
          {realAction === "symbolic_nishapur_brass_torquetum" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const tiltDeg = -20 + bloomP * 32;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + bloomP * 74} fill="#2DD4BF" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#D9D2C5" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-146} width={44} height={124} rx={4} fill="#D9D2C5" stroke={rim} strokeWidth={2.4} />
                <rect x={-18} y={-124} width={36} height={14} rx={2} fill="#0D9488" />
                <g transform={`translate(0, -172) rotate(${tiltDeg.toFixed(2)})`}>
                  <ellipse cx={0} cy={0} rx={46} ry={21} fill="none" stroke="#D9A441" strokeWidth={3.6} />
                  <ellipse cx={0} cy={0} rx={21} ry={46} fill="none" stroke="#D9A441" strokeWidth={3.2} transform="rotate(16)" />
                  <line x1={-48} y1={0} x2={48} y2={0} stroke="#FEF9C3" strokeWidth={2.4} />
                  <circle cx={0} cy={0} r={5.5} fill="#2DD4BF" />
                </g>
              </g>
            );
          })()}
          {/* Pass 54: Symbolic Iznik Enamelled Qandil — carved marble arch & radiant cobalt-turquoise glass sanctuary qandil */}
          {realAction === "symbolic_iznik_enamelled_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.85 + 0.15 * Math.sin(tSec * 2.9);
            const qY = -168 - bloomP * 24;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={qY} r={58 + bloomP * 76} fill="#2DD4BF" opacity={(0.16 + bloomP * 0.24) * pulse} />
                <path d="M -86 0 L -86 -188 Q 0 -262 86 -188 L 86 0" fill="none" stroke="#E2DDD2" strokeWidth={8} />
                <line x1={0} y1={-224} x2={0} y2={qY - 26} stroke="#F5C76B" strokeWidth={2.8} />
                <ellipse cx={0} cy={qY} rx={22} ry={28} fill="#1D4ED8" stroke={rim} strokeWidth={2.4} />
                <rect x={-18} y={qY - 5} width={36} height={10} rx={2} fill="#2DD4BF" />
                <circle cx={0} cy={qY + 3} r={9} fill="#FEF9C3" opacity={(0.48 + 0.50 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 53: Symbolic Damascus Equatorial Sundial — limestone & emerald mosaic plinth with golden equatorial ring & gnomon */}
          {realAction === "symbolic_damascus_equatorial_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = lerp(-0.55, 0.55, bloomP);
            const dx = Math.cos(ang) * 44;
            const dy = Math.sin(ang) * 44;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-196} r={54 + bloomP * 72} fill="#10B981" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#E7E2D2" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-138} width={44} height={116} rx={4} fill="#E7E2D2" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-104} width={44} height={22} fill="#047857" />
                <rect x={-10} y={-154} width={20} height={18} rx={3} fill="#D97706" stroke={rim} strokeWidth={2.0} />
                <circle cx={0} cy={-196} r={44} fill="none" stroke="#F5C76B" strokeWidth={5.5} />
                <line x1={-dx} y1={-196 - dy} x2={dx} y2={-196 + dy} stroke="#FEF08A" strokeWidth={3.2} />
                <circle cx={0} cy={-196} r={7} fill="#10B981" stroke="#FEF9C3" strokeWidth={2} />
              </g>
            );
          })()}
          {/* Pass 53: Symbolic Cordoba Mezquita Chandelier — striped crimson-cream voussoir plinth & tiered pierced bronze star chandelier */}
          {realAction === "symbolic_cordoba_mezquita_chandelier" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#E7DCC6" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#991B1B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#B45309" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-160} rx={46} ry={12} fill="#D97706" stroke={rim} strokeWidth={2.6} />
                <circle cx={-28} cy={-172} r={9} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
                <circle cx={0} cy={-176} r={11} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
                <circle cx={28} cy={-172} r={9} fill="#FEF9C3" opacity={(0.50 + 0.48 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 58: Symbolic Maragheh Mural Quadrant — basalt plinth, brass quadrant arc & rotating celestial vernier */}
          {realAction === "symbolic_maragheh_mural_quadrant" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = lerp(-Math.PI * 0.45, -0.06, bloomP);
            const vx = -14 + Math.cos(ang) * 68;
            const vy = -152 + Math.sin(ang) * 68;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-178} r={54 + bloomP * 72} fill="#818CF8" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#283244" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-136} width={44} height={114} rx={4} fill="#283244" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-102} width={44} height={22} fill="#312E81" />
                <rect x={-10} y={-152} width={20} height={18} rx={3} fill="#C9963B" stroke={rim} strokeWidth={2.0} />
                <path d="M -14 -152 L -14 -216 A 64 64 0 0 1 50 -152 Z" fill="rgba(217,155,43,0.28)" stroke="#F5C76B" strokeWidth={4.5} />
                <line x1={-14} y1={-152} x2={vx} y2={vy} stroke="#FEF08A" strokeWidth={3.4} />
                <circle cx={-14} cy={-152} r={7} fill="#818CF8" stroke="#FEF9C3" strokeWidth={2} />
              </g>
            );
          })()}
          {/* Pass 58: Symbolic Al-Quds Olive Qandil — honey-limestone plinth, brass stem & glowing olive-glass qandil */}
          {realAction === "symbolic_alquds_olive_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#84CC16" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#C7A670" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#4D7C0F" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#65A30D" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 59: Symbolic Toledo Brass Astrolabe — ivory-marble & sapphire plinth, rotating brass rete & alidade */}
          {realAction === "symbolic_toledo_brass_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const ang = lerp(-0.68, 0.72, bloomP);
            const vx = Math.cos(ang) * 44;
            const vy = -182 + Math.sin(ang) * 44;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-182} r={56 + bloomP * 74} fill="#38BDF8" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-130} width={44} height={108} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-96} width={44} height={20} fill="#1D4ED8" />
                <rect x={-10} y={-146} width={20} height={18} rx={3} fill="#C9963B" stroke={rim} strokeWidth={2.0} />
                <circle cx={0} cy={-182} r={46} fill="#C9963B" stroke={rim} strokeWidth={2.8} />
                <circle cx={0} cy={-182} r={35} fill="#1E3A5F" />
                <line x1={-vx} y1={-364 - vy} x2={vx} y2={vy} stroke="#FEF08A" strokeWidth={3.4} />
                <circle cx={0} cy={-182} r={7} fill="#38BDF8" stroke="#FEF9C3" strokeWidth={2} />
              </g>
            );
          })()}
          {/* Pass 59: Symbolic Tlemcen Bronze Qandil — sandstone-turquoise plinth, brass stem & glowing turquoise-glass qandil */}
          {realAction === "symbolic_tlemcen_bronze_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6BC92" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#0D9488" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0D9488" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 60: Symbolic Palermo Brass Astrolabe — cobalt-marble plinth, brass mater disc & rotating alidade */}
          {realAction === "symbolic_palermo_brass_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = lerp(-Math.PI * 0.42, Math.PI * 0.18, bloomP);
            const dx = Math.cos(ang) * 48;
            const dy = Math.sin(ang) * 48;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-178} r={54 + bloomP * 72} fill="#38BDF8" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#1E3A8A" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-136} width={44} height={114} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-102} width={44} height={18} fill="#38BDF8" />
                <rect x={-10} y={-152} width={20} height={18} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.0} />
                <circle cx={0} cy={-178} r={46} fill="#D9A441" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-178} r={34} fill="#0F2248" />
                <circle cx={Math.cos(ang) * 5} cy={-178 + Math.sin(ang) * 5} r={19} fill="none" stroke="#38BDF8" strokeWidth={2.6} />
                <line x1={-dx} y1={-178 - dy} x2={dx} y2={-178 + dy} stroke="#FEF08A" strokeWidth={3.6} />
                <circle cx={0} cy={-178} r={6} fill="#FEF9C3" />
              </g>
            );
          })()}
          {/* Pass 60: Symbolic Edirne Tulip Qandil — Selimiye marble plinth, brass stem & glowing turquoise tulip-glass qandil */}
          {realAction === "symbolic_edirne_tulip_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#E2E8F0" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#14B8A6" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0D9488" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 61: Symbolic Fustat Brass Astrolabe — carved limestone plinth, gilded brass mater & rotating rete alidade */}
          {realAction === "symbolic_fustat_brass_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const ang = bloomP * 1.2 + Math.sin(tSec * 1.4) * 0.08;
            const ax1 = Math.cos(ang) * 34;
            const ay1 = Math.sin(ang) * 34;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={56 + bloomP * 74} fill="#38BDF8" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#C2AB84" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-124} width={44} height={102} rx={4} fill="#C2AB84" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-92} width={44} height={20} fill="#1D4E89" />
                <rect x={-10} y={-144} width={20} height={22} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.0} />
                <circle cx={0} cy={-178} r={38} fill="#15325B" stroke="#F7CE68" strokeWidth={4.2} />
                <circle cx={0} cy={-184} r={22} fill="none" stroke="#F7CE68" strokeWidth={2.2} />
                <line x1={-ax1} y1={-178 - ay1} x2={ax1} y2={-178 + ay1} stroke="#FEF3C7" strokeWidth={3.2} />
                <circle cx={0} cy={-178} r={5.5} fill="#FDE68A" />
              </g>
            );
          })()}
          {/* Pass 61: Symbolic Tlemcen Amber Qandil — cedar-plaster plinth, brass stem & glowing honey-amber qandil */}
          {realAction === "symbolic_tlemcen_amber_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#FBBF24" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#B98B56" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#7C4D25" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#D97706" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 62: Symbolic Merv Brass Armillary — Seljuk turquoise-brick plinth & nested rotating brass meridian/ecliptic rings */}
          {realAction === "symbolic_merv_brass_armillary" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const rotDeg = ((bloomP * 72 + Math.sin(tSec * 1.4) * 6)).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={56 + bloomP * 74} fill="#14B8A6" opacity={(0.14 + bloomP * 0.20) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#C6A477" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-124} width={44} height={102} rx={4} fill="#0F766E" stroke={rim} strokeWidth={2.4} />
                <rect x={-10} y={-144} width={20} height={22} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.0} />
                <circle cx={0} cy={-178} r={38} fill="#062A36" stroke="#F5C76B" strokeWidth={4.2} />
                <g transform={`translate(0, -178) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={34} ry={14} fill="none" stroke="#2DD4BF" strokeWidth={2.6} />
                  <ellipse cx={0} cy={0} rx={14} ry={34} fill="none" stroke="#FDE68A" strokeWidth={2.2} />
                  <line x1={-34} y1={-8} x2={34} y2={8} stroke="#FEF3C7" strokeWidth={2.8} />
                  <circle cx={0} cy={0} r={5.5} fill="#F5C76B" />
                </g>
              </g>
            );
          })()}
          {/* Pass 62: Symbolic Marrakech Koutoubia Qandil — terracotta sandstone plinth, brass stem & glowing saffron-amber qandil */}
          {realAction === "symbolic_marrakech_koutoubia_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#EA580C" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#C26D3D" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#9A4E27" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#EA580C" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 60: Symbolic Merv Brass Armillary — lapis-marble plinth, brass stem & rotating multi-ring armillary sphere */}
          {realAction === "symbolic_merv_sanjar_armillary" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const rotDeg = lerp(-24, 34, bloomP);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-184} r={58 + bloomP * 76} fill="#2563EB" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={4} fill="#D8CFC0" stroke={rim} strokeWidth={2.4} />
                <rect x={-24} y={-128} width={48} height={106} rx={4} fill="#1E3A8A" stroke={rim} strokeWidth={2.4} />
                <rect x={-24} y={-90} width={48} height={18} fill="#2DD4BF" />
                <rect x={-10} y={-146} width={20} height={20} rx={3} fill="#C9963B" stroke={rim} strokeWidth={2.0} />
                <circle cx={0} cy={-184} r={44} fill="none" stroke="#F5C76B" strokeWidth={3.4} />
                <ellipse cx={0} cy={-184} rx={42} ry={18} fill="none" stroke="#F5C76B" strokeWidth={3.0} transform={`rotate(${rotDeg}, 0, -184)`} />
                <ellipse cx={0} cy={-184} rx={42} ry={16} fill="none" stroke="#38BDF8" strokeWidth={2.4} transform={`rotate(${-rotDeg * 0.85}, 0, -184)`} />
                <circle cx={0} cy={-184} r={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 60: Symbolic Tabriz Cobalt Qandil — cobalt-turquoise tiled plinth, brass stem & glowing sapphire-cobalt qandil */}
          {realAction === "symbolic_tabriz_cobalt_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 78} fill="#1D4ED8" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D2C3A6" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-58} width={84} height={22} fill="#1D4ED8" />
                <rect x={-42} y={-50} width={84} height={7} fill="#2DD4BF" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#1D4ED8" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 64: Symbolic Merv Hydrostatic Wisdom Balance — Seljuk alabaster-lapis plinth & gilded tilting beam */}
          {realAction === "symbolic_merv_wisdom_balance" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const tiltDeg = (1 - bloomP) * 11 + Math.sin(tSec * 1.9) * 1.6;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-184} r={58 + bloomP * 76} fill="#3B82F6" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#E2E8F0" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#1D4ED8" />
                <rect x={-9} y={-186} width={18} height={98} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -184) rotate(${tiltDeg.toFixed(2)})`}>
                  <line x1={-56} y1={0} x2={56} y2={0} stroke="#F7CE68" strokeWidth={4.2} />
                  <line x1={-56} y1={0} x2={-66} y2={30} stroke="#F59E0B" strokeWidth={2} />
                  <line x1={-56} y1={0} x2={-46} y2={30} stroke="#F59E0B" strokeWidth={2} />
                  <ellipse cx={-56} cy={32} rx={18} ry={6} fill="#D9A441" stroke={rim} strokeWidth={2} />
                  <line x1={56} y1={0} x2={46} y2={30} stroke="#F59E0B" strokeWidth={2} />
                  <line x1={56} y1={0} x2={66} y2={30} stroke="#F59E0B" strokeWidth={2} />
                  <ellipse cx={56} cy={32} rx={18} ry={6} fill="#D9A441" stroke={rim} strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 64: Symbolic Yazd Turquoise Qandil — desert mudbrick-turquoise plinth, brass stem & glowing turquoise qandil */}
          {realAction === "symbolic_yazd_turquoise_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#C48A56" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#0D9488" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0D9488" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 65: Symbolic Mardin Artuqid Water Clock — honey-limestone plinth & rotating brass meridian gear */}
          {realAction === "symbolic_mardin_water_clock" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const rotDeg = bloomP * 84 + Math.sin(tSec * 1.6) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 76} fill="#38BDF8" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#D6AE7B" stroke={rim} strokeWidth={2.6} />
                <rect x={-30} y={-62} width={60} height={18} fill="#1D4ED8" />
                <rect x={-9} y={-176} width={18} height={86} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F7CE68" strokeWidth={4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#F7CE68" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#F7CE68" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#FEF3C7" stroke={rim} strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 65: Symbolic Multan Cobalt Qandil — Kashigari cobalt-white plinth, brass stem & glowing cobalt qandil */}
          {realAction === "symbolic_multan_cobalt_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#3B82F6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#1E40AF" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#E2E8F0" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#1D4ED8" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 66: Symbolic Khiva Majolica Sundial — glazed turquoise-cobalt Itchan Kala pillar & gilded brass gnomon */}
          {realAction === "symbolic_khiva_majolica_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const angDeg = (-28 + bloomP * 26).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-182} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={5} fill="#0F766E" stroke={rim} strokeWidth={2.6} />
                <rect x={-22} y={-166} width={44} height={146} rx={4} fill="#14B8A6" stroke={rim} strokeWidth={2.4} />
                <rect x={-22} y={-112} width={44} height={24} fill="#1D4ED8" />
                <ellipse cx={0} cy={-168} rx={42} ry={13} fill="#D9A441" stroke={rim} strokeWidth={2.4} />
                <g transform={`translate(0, -170) rotate(${angDeg})`}>
                  <line x1={0} y1={0} x2={0} y2={-42} stroke="#FEF08A" strokeWidth={3.8} strokeLinecap="round" />
                </g>
              </g>
            );
          })()}
          {/* Pass 66: Symbolic Seville Bronze Qandil — alternating voussoir Andalusi pier, brass stem & glowing amber qandil */}
          {realAction === "symbolic_seville_bronze_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#FEF3C7" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#D97706" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 67: Symbolic Rayy Mural Sextant — white marble plinth & Al-Khujandi 60-degree gilded brass arc */}
          {realAction === "symbolic_rayy_mural_sextant" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const angDeg = (-28 + bloomP * 32).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-182} r={58 + bloomP * 76} fill="#38BDF8" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={5} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <rect x={-22} y={-166} width={44} height={146} rx={4} fill="#94A3B8" stroke={rim} strokeWidth={2.4} />
                <polygon points="0,-132 14,-108 0,-84 -14,-108" fill="#1D4ED8" stroke={rim} strokeWidth={2} />
                <rect x={-36} y={-176} width={72} height={12} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <path d="M -38 -198 A 42 42 0 0 0 38 -198" fill="none" stroke="#F7CE68" strokeWidth={4.2} />
                <g transform={`translate(0, -198) rotate(${angDeg})`}>
                  <line x1={0} y1={0} x2={0} y2={-40} stroke="#FEF08A" strokeWidth={3.6} strokeLinecap="round" />
                </g>
              </g>
            );
          })()}
          {/* Pass 67: Symbolic Zanzibar Coral Qandil — coral-stone plinth, turquoise inlay, brass stem & emerald-amber qandil */}
          {realAction === "symbolic_zanzibar_coral_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6D3D1" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#0F766E" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0D9488" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 68: Symbolic Sivas Seljuk Meridian Sundial — honey-limestone & turquoise tile plinth with rotating brass dial */}
          {realAction === "symbolic_sivas_seljuk_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const rotDeg = bloomP * 84 + Math.sin(tSec * 1.6) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#D6AE7B" stroke={rim} strokeWidth={2.6} />
                <rect x={-30} y={-62} width={60} height={18} fill="#0D9488" />
                <rect x={-9} y={-176} width={18} height={86} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F7CE68" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#14B8A6" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#F7CE68" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#F7CE68" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#FEF3C7" stroke={rim} strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 68: Symbolic Sivas Turquoise Qandil — Gök Medrese limestone-turquoise plinth, brass stem & glowing turquoise qandil */}
          {realAction === "symbolic_sivas_turquoise_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6AE7B" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#0D9488" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0F766E" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 69: Symbolic Samarra Malwiya Azimuth Dial — spiral-fluted alabaster plinth & gilded brass meridian ring */}
          {realAction === "symbolic_samarra_malwiya_dial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const angDeg = (-32 + bloomP * 38).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-182} r={58 + bloomP * 76} fill="#38BDF8" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={5} fill="#E2E8F0" stroke={rim} strokeWidth={2.6} />
                <rect x={-22} y={-166} width={44} height={146} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <circle cx={0} cy={-108} r={13} fill="#1D4ED8" stroke={rim} strokeWidth={2} />
                <rect x={-36} y={-176} width={72} height={12} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <circle cx={0} cy={-204} r={34} fill="none" stroke="#F7CE68" strokeWidth={4.2} />
                <g transform={`translate(0, -204) rotate(${angDeg})`}>
                  <line x1={-32} y1={0} x2={32} y2={0} stroke="#FEF08A" strokeWidth={3.6} strokeLinecap="round" />
                </g>
              </g>
            );
          })()}
          {/* Pass 69: Symbolic Kilwa Coral Qandil — coral-stone plinth, sea-emerald inlay, brass stem & glowing coral-dome qandil */}
          {realAction === "symbolic_kilwa_coral_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#E7E5E4" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#047857" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#059669" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 70: Symbolic Qazvin Celestial Meridian Ring — lapis-marble plinth & gilded brass meridian ring */}
          {realAction === "symbolic_qazvin_meridian_ring" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const angDeg = (-34 + bloomP * 40).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-182} r={58 + bloomP * 76} fill="#38BDF8" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-22} width={88} height={22} rx={5} fill="#E2E8F0" stroke={rim} strokeWidth={2.6} />
                <rect x={-22} y={-166} width={44} height={146} rx={4} fill="#1E3A8A" stroke={rim} strokeWidth={2.4} />
                <polygon points="0,-136 13,-104 0,-72 -13,-104" fill="#14B8A6" stroke={rim} strokeWidth={2} />
                <rect x={-36} y={-176} width={72} height={12} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <circle cx={0} cy={-204} r={34} fill="none" stroke="#F7CE68" strokeWidth={4.2} />
                <g transform={`translate(0, -204) rotate(${angDeg})`}>
                  <line x1={-32} y1={0} x2={32} y2={0} stroke="#FEF08A" strokeWidth={3.6} strokeLinecap="round" />
                </g>
              </g>
            );
          })()}
          {/* Pass 70: Symbolic Tunis Zaytuna Qandil — honey-limestone plinth, turquoise ceramic frieze, brass stem & amber qandil */}
          {realAction === "symbolic_tunis_zaytuna_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#F5E8C7" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#0D9488" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#D97706" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 69: Symbolic Balkh Lapis Astrolabe — Timurid limestone & lapis-inlaid plinth with rotating gilded brass astrolabe */}
          {realAction === "symbolic_balkh_lapis_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.6) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 76} fill="#3B82F6" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#E2D2B2" stroke={rim} strokeWidth={2.6} />
                <rect x={-30} y={-62} width={60} height={18} fill="#1D4ED8" />
                <rect x={-9} y={-176} width={18} height={86} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F7CE68" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#3B82F6" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#F7CE68" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#F7CE68" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#FEF3C7" stroke={rim} strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 69: Symbolic Meknes Emerald Qandil — Bab Mansour zellij-inlaid plinth, brass stem & glowing emerald qandil */}
          {realAction === "symbolic_meknes_emerald_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D0AE7E" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#059669" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#047857" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 72: Symbolic Divriği Sandstone Sundial — carved Seljuk sandstone plinth, turquoise frieze & rotating brass solar arc */}
          {realAction === "symbolic_divrigi_sandstone_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.5);
            const rotDeg = bloomP * 58 + Math.sin(tSec * 1.55) * 6;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-172} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-94} width={88} height={94} rx={6} fill="#D6AE7B" stroke={rim} strokeWidth={2.6} />
                <rect x={-32} y={-62} width={64} height={18} rx={3} fill="#0F766E" />
                <rect x={-8} y={-168} width={16} height={74} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -172) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={44} fill="none" stroke="#F7CE68" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#14B8A6" strokeWidth={2.6} />
                  <line x1={-40} y1={0} x2={40} y2={0} stroke="#FEF08A" strokeWidth={3} />
                  <circle cx={0} cy={0} r={8} fill="#FEF3C7" />
                </g>
              </g>
            );
          })()}
          {/* Pass 72: Symbolic Nablus Olive Qandil — pale limestone plinth, olive frieze & glowing olive-emerald glass qandil */}
          {realAction === "symbolic_nablus_olive_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.9);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#84CC16" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#DDD0B8" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#4D7C0F" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#3F6212" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 73: Symbolic Ghazni Marble Astrolabe — carved marble & cobalt-inlaid plinth with rotating gilded brass astrolabe */}
          {realAction === "symbolic_ghazni_marble_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.8);
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.6) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 76} fill="#38BDF8" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#F1F5F9" stroke={rim} strokeWidth={2.6} />
                <rect x={-30} y={-62} width={60} height={18} fill="#1E40AF" />
                <rect x={-9} y={-176} width={18} height={86} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F7CE68" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#F7CE68" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#F7CE68" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#FEF3C7" stroke={rim} strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 73: Symbolic Tetouan Turquoise Qandil — Andalusian zellij-inlaid plinth, brass stem & glowing turquoise qandil */}
          {realAction === "symbolic_tetouan_turquoise_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#E2D6C0" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#0D9488" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0F766E" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 74: Symbolic Erzurum Basalt Quadrant — Seljuk dark basalt plinth, turquoise frieze & rotating brass solar quadrant */}
          {realAction === "symbolic_erzurum_basalt_quadrant" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.6);
            const rotDeg = bloomP * 68 + Math.sin(tSec * 1.55) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.15 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#334155" stroke={rim} strokeWidth={2.6} />
                <rect x={-32} y={-62} width={64} height={18} fill="#0D9488" />
                <rect x={-9} y={-176} width={18} height={86} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F7CE68" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#5EEAD4" strokeWidth={2.4} />
                  <line x1={-40} y1={0} x2={40} y2={0} stroke="#FEF08A" strokeWidth={2.8} />
                  <circle cx={0} cy={0} r={9} fill="#FEF3C7" stroke={rim} strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 74: Symbolic Sfax Aghlabid Qandil — pale limestone plinth, amber frieze, brass stem & glowing Aghlabid qandil */}
          {realAction === "symbolic_sfax_aghlabid_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F59E0B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6C3A0" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#B45309" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF9C3" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 75: Symbolic Bidar Bidriware Astrolabe — blackened-zinc & silver-inlaid plinth with rotating meridian ring */}
          {realAction === "symbolic_bidar_bidri_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 84 + Math.sin(tSec * 1.6) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.6);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#38BDF8" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#1E293B" stroke="#E2E8F0" strokeWidth={2.6} />
                <rect x={-44} y={-54} width={88} height={16} fill="#0F172A" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#E2E8F0" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#F8FAFC" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#F8FAFC" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F5C76B" stroke="#E2E8F0" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 75: Symbolic Sheki Shebeke Qandil — carved walnut & jewel-glass plinth, brass stem & glowing stained-glass qandil */}
          {realAction === "symbolic_sheki_shebeke_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#14B8A6" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#5C361E" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#14B8A6" />
                <rect x={0} y={-54} width={42} height={16} fill="#2563EB" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#14B8A6" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 76: Symbolic Diyarbakir Basalt Ablaq Sundial — alternating basalt & ivory limestone plinth with rotating gilded brass dial */}
          {realAction === "symbolic_diyarbakir_basalt_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 84 + Math.sin(tSec * 1.6) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.6);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#F5C76B" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#1E293B" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={15} fill="#E2E8F0" />
                <rect x={-44} y={-34} width={88} height={15} fill="#E2E8F0" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#D97706" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 76: Symbolic Thatta Kashi Qandil — carved sandstone & cobalt-turquoise kashi plinth, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_thatta_kashi_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#06B6D4" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#B48656" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#1D4ED8" />
                <rect x={0} y={-54} width={42} height={16} fill="#06B6D4" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#06B6D4" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 77: Symbolic Kayseri Tufa Astrolabe — carved Seljuk ochre tufa & turquoise frieze plinth with rotating gilded brass astrolabe */}
          {realAction === "symbolic_kayseri_tufa_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 84 + Math.sin(tSec * 1.6) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.6);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#2DD4BF" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#B48656" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={15} fill="#14B8A6" />
                <rect x={-44} y={-34} width={88} height={14} fill="#F5C76B" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#2DD4BF" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 77: Symbolic Bijapur Dome Qandil — carved Deccan basalt plinth, emerald-gold frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_bijapur_dome_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#1E293B" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#10B981" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#10B981" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 78: Symbolic Turkistan Timurid Astrolabe — glazed turquoise-cobalt brick plinth & rotating gilded bronze celestial rings */}
          {realAction === "symbolic_turkistan_timurid_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.6) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.6);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#2DD4BF" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#0F4C5C" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#2DD4BF" />
                <rect x={-44} y={-34} width={88} height={14} fill="#1D4ED8" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#2DD4BF" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#2DD4BF" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 78: Symbolic Golconda Deccan Qandil — carved granite plinth with emerald-gold frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_golconda_deccan_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.0);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#475569" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#10B981" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#10B981" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 79: Symbolic Baku Shirvanshah Astrolabe — carved sandstone & Caspian-sapphire plinth with rotating gilded bronze celestial rings */}
          {realAction === "symbolic_baku_shirvanshah_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.62) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.65);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#38BDF8" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#B89364" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#0284C7" />
                <rect x={-44} y={-34} width={88} height={14} fill="#F5C76B" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#38BDF8" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 79: Symbolic Mombasa Coral Qandil — carved Swahili coral-stone plinth with turquoise-gold frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_mombasa_coral_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.05);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#0D9488" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6C5A9" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#0D9488" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0D9488" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 80: Symbolic Nakhchivan Turquoise Astrolabe — baked terracotta & turquoise Kufic brick plinth with rotating gilded bronze rings */}
          {realAction === "symbolic_nakhchivan_turquoise_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 88 + Math.sin(tSec * 1.62) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.64);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#14B8A6" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#9A4E2A" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#14B8A6" />
                <rect x={-44} y={-34} width={88} height={14} fill="#0EA5E9" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#14B8A6" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#14B8A6" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 80: Symbolic Taza Bronze Qandil — carved Moroccan cedar plinth with bronze-turquoise frieze & monumental tiered bronze chandelier */}
          {realAction === "symbolic_taza_bronze_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.04);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F5C76B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#6B3E26" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#D9A441" />
                <rect x={0} y={-54} width={42} height={16} fill="#14B8A6" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <polygon points="0,-206 32,-152 -32,-152" fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-174} rx={11} ry={14} fill="#FEF08A" opacity={(0.54 + 0.44 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 81: Symbolic Shakhrisabz Majolica Astrolabe — Timurid lapis-turquoise Ak-Saray plinth with rotating gilded bronze celestial rings */}
          {realAction === "symbolic_shakhrisabz_majolica_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 88 + Math.sin(tSec * 1.64) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.68);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#06B6D4" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#C28E5C" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#1D4ED8" />
                <rect x={-44} y={-34} width={88} height={14} fill="#06B6D4" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#06B6D4" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#FDE047" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 81: Symbolic Essaouira Atlantic Qandil — carved coastal sandstone plinth with Atlantic-sapphire frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_essaouira_atlantic_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.08);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#0284C7" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D4A373" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#0284C7" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0284C7" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 82: Symbolic Plovdiv Dzhumaya Sundial — carved Balkan limestone & gilded bronze solar dial plinth with rotating emerald-gold rings */}
          {realAction === "symbolic_plovdiv_dzhumaya_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.62) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.65);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#F5C76B" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#D6C5A9" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#B45309" />
                <rect x={-44} y={-34} width={88} height={14} fill="#047857" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#10B981" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F5C76B" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 82: Symbolic Malacca Teak Qandil — carved Malacca teak plinth with sea-jade frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_malacca_teak_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.05);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#724626" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#10B981" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#10B981" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 83: Symbolic Ardabil Cobalt Astrolabe — Safavid cobalt-turquoise glazed plinth with rotating gilded bronze rings */}
          {realAction === "symbolic_ardabil_cobalt_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 88 + Math.sin(tSec * 1.62) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.64);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#38BDF8" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#1E3A8A" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#14B8A6" />
                <rect x={-44} y={-34} width={88} height={14} fill="#38BDF8" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#38BDF8" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 84: Symbolic Al-Ula Sandstone Astrolabe — carved Hejazi oasis plinth with rotating gilded brass meridian rings */}
          {realAction === "symbolic_alula_sandstone_astrolabe" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.65);
            const rotDeg = (Math.sin(tSec * 1.4) * 20 + alignP * 68).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + alignP * 76} fill="#F59E0B" opacity={(0.16 + alignP * 0.22) * pulse} />
                <rect x={-42} y={-94} width={84} height={94} rx={6} fill="#C2723E" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-68} width={84} height={14} fill="#F59E0B" />
                <rect x={-42} y={-36} width={84} height={14} fill="#0D9488" />
                <circle cx={0} cy={-176} r={50} fill="none" stroke="#F5C76B" strokeWidth={4.0} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <circle cx={0} cy={0} r={34} fill="none" stroke="#F59E0B" strokeWidth={2.8} />
                  <line x1={-46} y1={0} x2={46} y2={0} stroke="#FEF08A" strokeWidth={2.4} />
                  <circle cx={0} cy={0} r={8} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 84: Symbolic Turpan Emin Qandil — baked-ochre brick Silk Road plinth with turquoise-amber glowing qandil */}
          {realAction === "symbolic_turpan_emin_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.08);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#0D9488" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#CA8A4A" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#0D9488" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#0D9488" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 84 Legacy Upgrade: Symbolic Scale Mizan — animated golden balance beam settling into justice equilibrium */}
          {realAction === "symbolic_scale_mizan" && (() => {
            const settleP = easeInOut(clamp01(p / 0.82));
            const tiltDeg = (Math.sin(tSec * 2.2) * (14 * (1 - settleP) + 2.2)).toFixed(2);
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.6);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-168} r={62 + settleP * 72} fill="#F5C76B" opacity={(0.15 + settleP * 0.22) * pulse} />
                <rect x={-36} y={-18} width={72} height={18} rx={5} fill="#B45309" stroke={rim} strokeWidth={2.4} />
                <rect x={-7} y={-204} width={14} height={188} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <g transform={`translate(0, -196) rotate(${tiltDeg})`}>
                  <line x1={-76} y1={0} x2={76} y2={0} stroke="#FEF08A" strokeWidth={5} strokeLinecap="round" />
                  <line x1={-68} y1={2} x2={-82} y2={58} stroke="#F5C76B" strokeWidth={2.2} />
                  <line x1={-68} y1={2} x2={-54} y2={58} stroke="#F5C76B" strokeWidth={2.2} />
                  <path d="M -90 58 Q -68 78 -46 58 Z" fill="#EAB308" stroke={rim} strokeWidth={2.2} />
                  <line x1={68} y1={2} x2={54} y2={58} stroke="#F5C76B" strokeWidth={2.2} />
                  <line x1={68} y1={2} x2={82} y2={58} stroke="#F5C76B" strokeWidth={2.2} />
                  <path d="M 46 58 Q 68 78 90 58 Z" fill="#EAB308" stroke={rim} strokeWidth={2.2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 84 Legacy Upgrade: Symbolic Seed to Olive Tree — growing blessed olive sapling into radiant canopy */}
          {realAction === "symbolic_seed_to_olive_tree" && (() => {
            const growP = easeInOut(clamp01(p / 0.84));
            const trunkH = 44 + growP * 124;
            const canopyR = 16 + growP * 54;
            const sway = Math.sin(tSec * 1.9) * 3.2 * growP;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-trunkH - 18} r={46 + growP * 82} fill="#10B981" opacity={0.14 + growP * 0.22} />
                <ellipse cx={0} cy={-4} rx={52} ry={12} fill="#78350F" stroke={rim} strokeWidth={2} />
                <path d={`M -9 -6 Q ${sway * 0.4} ${-trunkH * 0.55} ${sway} ${-trunkH}`} fill="none" stroke="#92400E" strokeWidth={12} strokeLinecap="round" />
                <circle cx={sway} cy={-trunkH - 16} r={canopyR} fill="#065F46" stroke="#34D399" strokeWidth={2.6} />
                <circle cx={sway - canopyR * 0.52} cy={-trunkH - 2} r={canopyR * 0.68} fill="#047857" stroke={rim} strokeWidth={2} />
                <circle cx={sway + canopyR * 0.52} cy={-trunkH - 2} r={canopyR * 0.68} fill="#059669" stroke={rim} strokeWidth={2} />
                <circle cx={sway} cy={-trunkH - 22} r={canopyR * 0.36} fill="#FEF08A" opacity={0.28 + growP * 0.34} />
              </g>
            );
          })()}
          {/* Pass 84 Legacy Upgrade: Symbolic Hourglass & Dawn — gilded sandglass with flowing stream & rising dawn radiance */}
          {realAction === "symbolic_hourglass_and_dawn" && (() => {
            const flowP = easeInOut(clamp01(p / 0.88));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-166} r={54 + flowP * 78} fill="#F59E0B" opacity={(0.15 + flowP * 0.24) * pulse} />
                <rect x={-48} y={-14} width={96} height={14} rx={4} fill="#B45309" stroke={rim} strokeWidth={2.4} />
                <rect x={-48} y={-236} width={96} height={14} rx={4} fill="#B45309" stroke={rim} strokeWidth={2.4} />
                <path d="M -38 -222 L 38 -222 L 6 -124 L 38 -14 L -38 -14 L -6 -124 Z" fill="rgba(15,23,42,0.72)" stroke="#F5C76B" strokeWidth={3} />
                <polygon points={`${-28 * (1 - flowP * 0.7)},${-214 + flowP * 68} ${28 * (1 - flowP * 0.7)},${-214 + flowP * 68} 0,-128`} fill="#FDE047" opacity={0.85} />
                <line x1={0} y1={-124} x2={0} y2={-22} stroke="#FEF08A" strokeWidth={2.6} opacity={0.78} />
                <polygon points={`${-30 * (0.2 + flowP * 0.8)},-18 ${30 * (0.2 + flowP * 0.8)},-18 0,${-24 - flowP * 56}`} fill="#F59E0B" opacity={0.9} />
              </g>
            );
          })()}
          {/* Pass 84 Legacy Upgrade: Symbolic Fountain of Mercy — octagonal marble basin with animated twin water arcs */}
          {realAction === "symbolic_fountain_mercy" && (() => {
            const flowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.9);
            const arcLift = 44 + flowP * 48 + Math.sin(tSec * 3.4) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-144} r={56 + flowP * 76} fill="#38BDF8" opacity={(0.15 + flowP * 0.22) * pulse} />
                <rect x={-72} y={-52} width={144} height={52} rx={10} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-52} rx={68} ry={12} fill="#0284C7" stroke="#7DD3FC" strokeWidth={2} />
                <rect x={-14} y={-142} width={28} height={92} rx={6} fill="#E2E8F0" stroke={rim} strokeWidth={2.2} />
                <path d={`M 0 -142 Q -38 ${-142 - arcLift} -52 -54`} fill="none" stroke="#7DD3FC" strokeWidth={4.2} strokeLinecap="round" opacity={0.82} />
                <path d={`M 0 -142 Q 38 ${-142 - arcLift} 52 -54`} fill="none" stroke="#7DD3FC" strokeWidth={4.2} strokeLinecap="round" opacity={0.82} />
                <circle cx={0} cy={-148} r={10 + flowP * 6} fill="#E0F2FE" opacity={0.74 * pulse} />
              </g>
            );
          })()}
          {/* Pass 83: Symbolic Ahmadabad Brass Qandil — carved Gujarat sandstone jali plinth with brass-teal frieze & tiered chandelier */}
          {realAction === "symbolic_ahmadabad_brass_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.04);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#F5C76B" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#B47D4C" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#D9A441" />
                <rect x={0} y={-54} width={42} height={16} fill="#0F766E" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <polygon points="0,-206 32,-152 -32,-152" fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-174} rx={11} ry={14} fill="#FEF08A" opacity={(0.54 + 0.44 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 85: Symbolic Razgrad Ibrahim Sundial — carved Balkan travertine & gilded bronze solar dial plinth with rotating indigo-gold rings */}
          {realAction === "symbolic_razgrad_ibrahim_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.62) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.65);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#F5C76B" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#D4C0A1" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#B45309" />
                <rect x={-44} y={-34} width={88} height={14} fill="#1D4ED8" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F5C76B" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 85: Symbolic Aceh Camphor Qandil — carved Sumatran camphor-wood plinth with emerald frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_aceh_camphor_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.05);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#60381E" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#10B981" />
                <rect x={0} y={-54} width={42} height={16} fill="#F5C76B" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#10B981" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 86: Symbolic Ganja Turquoise Astrolabe — Seljuk brick & turquoise glazed plinth with rotating gilded bronze rings */}
          {realAction === "symbolic_ganja_turquoise_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 88 + Math.sin(tSec * 1.64) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.66);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#14B8A6" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#9A3412" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#14B8A6" />
                <rect x={-44} y={-34} width={88} height={14} fill="#38BDF8" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#2DD4BF" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#14B8A6" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 86: Symbolic Kutahya Ceramic Qandil — cobalt-coral Kutahya glazed plinth with tiered ceramic-brass chandelier */}
          {realAction === "symbolic_kutahya_ceramic_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.06);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#38BDF8" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#1E3A8A" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#2DD4BF" />
                <rect x={0} y={-54} width={42} height={16} fill="#E11D48" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <polygon points="0,-206 32,-152 -32,-152" fill="#1D4ED8" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-174} rx={11} ry={14} fill="#FEF08A" opacity={(0.54 + 0.44 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 88: Symbolic Shumen Tombul Sundial — dressed Bulgarian limestone & Iznik-cobalt solar dial plinth with rotating emerald-gold rings */}
          {realAction === "symbolic_shumen_tombul_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 88 + Math.sin(tSec * 1.64) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.66);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#F5C76B" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#E5D3B3" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={14} fill="#1D4ED8" />
                <rect x={-44} y={-34} width={88} height={14} fill="#10B981" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#10B981" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F5C76B" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 88: Symbolic Tripoli Al-Mansouri Qandil — Mamluk limestone plinth with bronze & emerald frieze, brass stem & glowing sanctuary qandil */}
          {realAction === "symbolic_tripoli_mansouri_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 3.08);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#10B981" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#D6C6AC" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={42} height={16} fill="#8C6239" />
                <rect x={0} y={-54} width={42} height={16} fill="#10B981" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-172} rx={24} ry={30} fill="#10B981" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-172} rx={10} ry={14} fill="#FEF08A" opacity={(0.52 + 0.46 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 89: Symbolic Hama Ablaq Astrolabe — striped limestone-basalt ablaq plinth with rotating gilded brass meridian rings */}
          {realAction === "symbolic_hama_ablaq_astrolabe" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const rotDeg = bloomP * 88 + Math.sin(tSec * 1.66) * 5;
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.62);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + bloomP * 74} fill="#F59E0B" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <rect x={-44} y={-92} width={88} height={92} rx={6} fill="#D6C5A9" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-44} y={-68} width={88} height={15} fill="#1E293B" />
                <rect x={-44} y={-34} width={88} height={15} fill="#1E293B" />
                <g transform={`translate(0, -176) rotate(${rotDeg.toFixed(2)})`}>
                  <circle cx={0} cy={0} r={42} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-42} y1={0} x2={42} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-42} x2={0} y2={42} stroke="#FEF3C7" strokeWidth={2.6} />
                  <circle cx={0} cy={0} r={9} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 89: Symbolic Xi'an Celadon Qandil — carved cedar plinth with celadon-jade frieze & octagonal sanctuary lantern */}
          {realAction === "symbolic_xian_celadon_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.82 + 0.18 * Math.sin(tSec * 2.98);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 76} fill="#34D399" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <rect x={-42} y={-90} width={84} height={90} rx={6} fill="#7C2D12" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-54} width={84} height={16} fill="#10B981" />
                <rect x={-11} y={-148} width={22} height={60} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <polygon points="0,-206 32,-152 -32,-152" fill="#34D399" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-174} rx={11} ry={14} fill="#FEF08A" opacity={(0.54 + 0.44 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 89 Core Symbolic Upgrade 1: Symbolic Amanah Cedar Chest — brass-bound cedar trust chest with golden seal luminescence */}
          {realAction === "symbolic_amanah_cedar_chest" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.52);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-118} r={62 + bloomP * 74} fill="#F5C76B" opacity={(0.15 + bloomP * 0.24) * pulse} />
                <rect x={-64} y={-106} width={128} height={94} rx={8} fill="#5C341A" stroke="#F5C76B" strokeWidth={3} />
                <path d="M -64 -106 Q 0 -144 64 -106 Z" fill="#78350F" stroke="#F5C76B" strokeWidth={2.8} />
                <rect x={-40} y={-116} width={12} height={104} fill="#D97706" stroke="#FEF08A" strokeWidth={1.6} />
                <rect x={28} y={-116} width={12} height={104} fill="#D97706" stroke="#FEF08A" strokeWidth={1.6} />
                <circle cx={0} cy={-78} r={14} fill="#FDE047" stroke="#FEF9C3" strokeWidth={2.4} opacity={(0.64 + 0.34 * bloomP) * pulse} />
                <rect x={-4} y={-82} width={8} height={12} rx={2} fill="#78350F" />
              </g>
            );
          })()}
          {/* Pass 89 Core Symbolic Upgrade 2: Symbolic Stone Trough Spring — carved courtyard sabil basin overflowing with crystal mercy water */}
          {realAction === "symbolic_stone_trough_spring" && (() => {
            const flowP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.64);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-8} rx={78 + flowP * 32} ry={14} fill="#38BDF8" opacity={(0.18 + flowP * 0.22) * pulse} />
                <rect x={-58} y={-76} width={116} height={68} rx={10} fill="#94A3B8" stroke={rim} strokeWidth={2.8} />
                <ellipse cx={0} cy={-76} rx={54} ry={12} fill="#0EA5E9" stroke="#BAE6FD" strokeWidth={2.2} />
                <rect x={-14} y={-158} width={28} height={82} rx={5} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <path d={`M 0 -132 Q 16 -124 14 -76`} fill="none" stroke="#7DD3FC" strokeWidth={5.5} strokeLinecap="round" opacity={0.62 + 0.36 * flowP} />
                <path d={`M 0 -132 Q -16 -124 -14 -76`} fill="none" stroke="#BAE6FD" strokeWidth={5.5} strokeLinecap="round" opacity={0.62 + 0.36 * flowP} />
              </g>
            );
          })()}
          {/* Pass 89 Core Symbolic Upgrade 3: Symbolic Mihrab Lantern Ascend — pointed arched mihrab niche with ascending golden qandil */}
          {realAction === "symbolic_mihrab_lantern_ascend" && (() => {
            const riseP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.74);
            const ly = lerp(-112, -184, riseP);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <path d="M -64 0 L -64 -156 Q -64 -226 0 -252 Q 64 -226 64 -156 L 64 0 Z" fill="#0F172A" stroke="#F5C76B" strokeWidth={3} />
                <path d="M -46 0 L -46 -146 Q -46 -202 0 -224 Q 46 -202 46 -146 L 46 0 Z" fill="#1E3A8A" opacity={0.62} stroke="#38BDF8" strokeWidth={2} />
                <line x1={0} y1={-224} x2={0} y2={ly - 18} stroke="#F5C76B" strokeWidth={2.6} />
                <circle cx={0} cy={ly} r={44 + riseP * 48} fill="#FDE047" opacity={(0.18 + riseP * 0.24) * pulse} />
                <polygon points={`0,${ly - 20} 20,${ly + 10} -20,${ly + 10}`} fill="#D97706" stroke="#FEF08A" strokeWidth={2.4} />
                <ellipse cx={0} cy={ly - 2} rx={8} ry={11} fill="#FEF9C3" opacity={(0.60 + 0.38 * riseP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 89 Core Symbolic Upgrade 4: Symbolic Crescent Minaret Rise — slender stone minaret tower crowned with golden crescent finial */}
          {realAction === "symbolic_crescent_minaret_rise" && (() => {
            const riseP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.58);
            const tipY = lerp(-216, -252, riseP);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={tipY - 12} r={46 + riseP * 56} fill="#F5C76B" opacity={(0.14 + riseP * 0.24) * pulse} />
                <rect x={-34} y={-68} width={68} height={68} rx={4} fill="#334155" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-20} y={tipY + 46} width={40} height={Math.max(40, -68 - (tipY + 46))} fill="#475569" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-28} y={tipY + 62} width={56} height={14} rx={3} fill="#D97706" stroke="#FEF08A" strokeWidth={2} />
                <polygon points={`0,${tipY} 22,${tipY + 48} -22,${tipY + 48}`} fill="#0F766E" stroke="#F5C76B" strokeWidth={2.4} />
                <path d={`M -8 ${tipY - 22} A 13 13 0 1 0 10 ${tipY - 8} A 10 10 0 1 1 -8 ${tipY - 22} Z`} fill="#FDE047" />
              </g>
            );
          })()}
          {/* Pass 88 Core Symbolic Upgrade 1: Symbolic Lantern Constellation — 5 suspended brass & amber mosque qandils forming an ascending crescent arc */}
          {realAction === "symbolic_lantern_constellation" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            return (
              <g transform={`translate(${cx}, ${groundY - 12})`}>
                {[-92, -46, 0, 46, 92].map((dx, i) => {
                  const dy = -172 - (2 - Math.abs(i - 2)) * 26 - bloomP * 18;
                  return (
                    <g key={i}>
                      <line x1={dx} y1={-310} x2={dx} y2={dy - 14} stroke={rim} strokeWidth={2.2} opacity={0.75} />
                      <circle cx={dx} cy={dy} r={22 + bloomP * 14} fill="#F5C76B" opacity={(0.14 + bloomP * 0.18) * pulse} />
                      <ellipse cx={dx} cy={dy} rx={11} ry={15} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                      <ellipse cx={dx} cy={dy} rx={4.5} ry={7} fill="#FEF08A" opacity={(0.55 + 0.42 * bloomP) * pulse} />
                    </g>
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 88 Core Symbolic Upgrade 2: Symbolic Well of Living Water — carved limestone well parapet with rising radiant spring ripples */}
          {realAction === "symbolic_well_living_water" && (() => {
            const flowP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.4);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-112} rx={64 + flowP * 48} ry={22 + flowP * 12} fill="#38BDF8" opacity={(0.14 + flowP * 0.24) * pulse} />
                <rect x={-56} y={-96} width={112} height={96} rx={8} fill="#CBD5E1" stroke={rim} strokeWidth={2.8} />
                <ellipse cx={0} cy={-96} rx={56} ry={14} fill="#0EA5E9" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-96} rx={36 * (0.4 + 0.6 * flowP)} ry={8 * (0.4 + 0.6 * flowP)} fill="none" stroke="#E0F2FE" strokeWidth={2.4} opacity={0.85} />
                <path d={`M 0 -98 Q ${-14} ${-144 - flowP * 32} 0 ${-164 - flowP * 36} Q ${14} ${-144 - flowP * 32} 0 -98 Z`} fill="#BAE6FD" opacity={(0.48 + 0.40 * flowP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 88 Core Symbolic Upgrade 3: Symbolic Mihrab Dawn Bloom — scalloped carved stone mihrab niche radiating warm golden Fajr dawn arcs */}
          {realAction === "symbolic_mihrab_dawn_bloom" && (() => {
            const dawnP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.45);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-148} r={54 + dawnP * 84} fill="#F5C76B" opacity={(0.14 + dawnP * 0.26) * pulse} />
                <path d="M -56 0 L -56 -156 Q 0 -244 56 -156 L 56 0 Z" fill="#1E293B" stroke={rim} strokeWidth={3.2} />
                <path d="M -38 0 L -38 -144 Q 0 -212 38 -144 L 38 0 Z" fill="#334155" stroke="#FEF08A" strokeWidth={2.4} opacity={0.75} />
                <circle cx={0} cy={-136} r={22 + dawnP * 18} fill="#FEF08A" opacity={(0.36 + 0.50 * dawnP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 88 Core Symbolic Upgrade 4: Symbolic Olive Oil Lamp Ignite — glass mishkat oil lamp on brass tripod with igniting pure flame */}
          {realAction === "symbolic_olive_oil_lamp_ignite" && (() => {
            const ignP = easeInOut(clamp01(p / 0.76));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.1);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-158} r={46 + ignP * 86} fill="#F5C76B" opacity={(0.14 + ignP * 0.28) * pulse} />
                <rect x={-36} y={-14} width={72} height={14} rx={4} fill="#92400E" stroke={rim} strokeWidth={2.2} />
                <rect x={-9} y={-114} width={18} height={100} rx={3} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-132} rx={30} ry={22} fill="rgba(254, 243, 199, 0.26)" stroke={rim} strokeWidth={2.8} />
                <path d={`M 0 -132 Q -10 ${-158 - ignP * 14} 0 ${-174 - ignP * 18} Q 10 ${-158 - ignP * 14} 0 -132 Z`} fill="#FEF08A" opacity={(0.52 + 0.46 * ignP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 90: Symbolic Silistra Danube Solar Sundial — floor-grounded Danube dressed-limestone & engraved brass sundial plinth */}
          {realAction === "symbolic_silistra_danube_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.74);
            const rotDeg = bloomP * 86 + Math.sin(tSec * 1.56) * 4.5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + bloomP * 80} fill="#F5C76B" opacity={(0.14 + bloomP * 0.24) * pulse} />
                <rect x={-46} y={-104} width={92} height={104} rx={4} fill="#E8D9BD" stroke={rim} strokeWidth={2.4} />
                <rect x={-46} y={-68} width={92} height={16} fill="#0F766E" />
                <rect x={-12} y={-140} width={24} height={36} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <g transform={`translate(0, -182) rotate(${rotDeg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={44} fill="none" stroke="#F5C76B" strokeWidth={4} />
                  <ellipse cx={0} cy={0} rx={42} ry={17} fill="none" stroke="#14B8A6" strokeWidth={2.6} />
                  <line x1={-34} y1={13} x2={36} y2={-15} stroke="#FEF08A" strokeWidth={3.2} strokeLinecap="round" />
                  <circle cx={0} cy={0} r={6.5} fill="#FEF08A" />
                </g>
              </g>
            );
          })()}
          {/* Pass 90: Symbolic Mahdia Sanctuary Qandil — golden-sandstone pier & pierced-bronze Mediterranean-sapphire qandil */}
          {realAction === "symbolic_mahdia_sanctuary_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.94);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-184} r={58 + bloomP * 82} fill="#38BDF8" opacity={(0.14 + bloomP * 0.26) * pulse} />
                <rect x={-42} y={-102} width={84} height={102} rx={4} fill="#DABD8A" stroke={rim} strokeWidth={2.4} />
                <rect x={-42} y={-64} width={42} height={15} fill="#8C6239" />
                <rect x={0} y={-64} width={42} height={15} fill="#2563EB" />
                <rect x={-9} y={-146} width={18} height={44} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <ellipse cx={0} cy={-180} rx={28} ry={34} fill="#2563EB" stroke={rim} strokeWidth={2.8} />
                <ellipse cx={0} cy={-180} rx={12} ry={16} fill="#FEF08A" opacity={(0.54 + 0.44 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 90 Core Symbolic Upgrade 1: Symbolic Qandil Dome Light — ribbed sanctuary dome crown with descending volumetric golden beams */}
          {realAction === "symbolic_qandil_dome_light" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.85);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <polygon points={`-18,-196 18,-196 ${56 + bloomP * 44},0 ${-56 - bloomP * 44},0`} fill="#FEF08A" opacity={(0.12 + bloomP * 0.24) * pulse} />
                <path d="M -68 -182 Q -62 -246 0 -258 Q 62 -246 68 -182 Z" fill="#0F766E" stroke={rim} strokeWidth={2.8} />
                <line x1={0} y1={-182} x2={0} y2={-136} stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={0} cy={-122} rx={18} ry={22} fill="#F59E0B" stroke={rim} strokeWidth={2.4} />
                <circle cx={0} cy={-122} r={8} fill="#FEF08A" opacity={(0.62 + 0.36 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 90 Core Symbolic Upgrade 2: Symbolic Zamzam Well Overflow — octagonal marble Zamzam well curb with radiant overflowing water arcs */}
          {realAction === "symbolic_zamzam_well_overflow" && (() => {
            const flowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.95);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-96} rx={58 + flowP * 78} ry={40 + flowP * 32} fill="#38BDF8" opacity={(0.16 + flowP * 0.26) * pulse} />
                <polygon points="-56,0 -64,-74 64,-74 56,0" fill="#E2E8F0" stroke={rim} strokeWidth={2.8} />
                <ellipse cx={0} cy={-74} rx={60} ry={14} fill="#0EA5E9" stroke="#E0F2FE" strokeWidth={2.4} />
                {[-36, 0, 36].map((dx, ri) => (
                  <path key={ri} d={`M ${dx * 0.4} -74 Q ${dx * 1.4} ${-134 - flowP * 26} ${dx * 2.1} -8`} fill="none" stroke="#BAE6FD" strokeWidth={3.2} strokeLinecap="round" opacity={(0.46 + 0.48 * flowP) * pulse} />
                ))}
              </g>
            );
          })()}
          {/* Pass 90 Core Symbolic Upgrade 3: Symbolic Mabkhara Oud Plume — pierced brass incense burner with rising fragrant golden wisps */}
          {realAction === "symbolic_mabkhara_oud_plume" && (() => {
            const plumeP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.65);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-152} rx={48 + plumeP * 58} ry={66 + plumeP * 42} fill="#F5C76B" opacity={(0.14 + plumeP * 0.22) * pulse} />
                <polygon points="-32,0 -20,-42 20,-42 32,0" fill="#92400E" stroke={rim} strokeWidth={2.4} />
                <polygon points="-24,-42 -36,-92 36,-92 24,-42" fill="#D9A441" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-92} rx={30} ry={9} fill="#F59E0B" stroke="#FEF08A" strokeWidth={2} />
                {[-12, 0, 12].map((dx, ri) => (
                  <path key={ri} d={`M ${dx} -96 Q ${dx + Math.sin(tSec * 2.2 + ri) * 14} ${-152 - plumeP * 24} ${dx * 1.4} ${-206 - plumeP * 26}`} fill="none" stroke="#FEF3C7" strokeWidth={3} strokeLinecap="round" opacity={(0.44 + 0.46 * plumeP) * pulse} />
                ))}
              </g>
            );
          })()}
          {/* Pass 90 Core Symbolic Upgrade 4: Symbolic Octagonal Fountain Bloom — Andalusian octagonal marble shadirvan fountain with blooming mercy arcs */}
          {realAction === "symbolic_octagonal_fountain_bloom" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.78);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-106} rx={68 + bloomP * 76} ry={40 + bloomP * 30} fill="#2DD4BF" opacity={(0.14 + bloomP * 0.24) * pulse} />
                <polygon points="-64,0 -74,-52 74,-52 64,0" fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-52} rx={70} ry={15} fill="#0D9488" stroke="#99F6E4" strokeWidth={2.2} />
                <rect x={-10} y={-114} width={20} height={62} rx={4} fill="#E2E8F0" stroke={rim} strokeWidth={2.2} />
                <ellipse cx={0} cy={-114} rx={26} ry={8} fill="#F5C76B" stroke={rim} strokeWidth={2} />
                {[-1, 1].map((sgn, ri) => (
                  <path key={ri} d={`M 0 -118 Q ${sgn * 34} ${-164 - bloomP * 22} ${sgn * 54} -54`} fill="none" stroke="#CCFBF1" strokeWidth={3.2} strokeLinecap="round" opacity={(0.52 + 0.42 * bloomP) * pulse} />
                ))}
              </g>
            );
          })()}
          {/* Pass 90 Core Symbolic Upgrade 5: Symbolic Honey Healing Stream — earthen honeycomb amphora pouring golden healing nectar into brass bowl */}
          {realAction === "symbolic_honey_healing_stream" && (() => {
            const pourP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.72);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-124} r={54 + pourP * 74} fill="#F59E0B" opacity={(0.14 + pourP * 0.26) * pulse} />
                <ellipse cx={0} cy={-26} rx={52} ry={18} fill="#B45309" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-30} rx={44} ry={10} fill="#FBBF24" />
                <g transform="translate(-38, -162) rotate(32)">
                  <ellipse cx={0} cy={0} rx={22} ry={30} fill="#92400E" stroke={rim} strokeWidth={2.6} />
                  <rect x={-10} y={-40} width={20} height={14} rx={3} fill="#D97706" stroke={rim} strokeWidth={2} />
                </g>
                <path d={`M -10 -144 Q 6 ${-88 + pourP * 8} 0 -30`} fill="none" stroke="#FDE047" strokeWidth={5.5} strokeLinecap="round" opacity={(0.62 + 0.36 * pourP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 90 Core Symbolic Upgrade 6: Symbolic Qibla Sundial Alignment — carved marble Qibla dial with rotating brass meridian pointer */}
          {realAction === "symbolic_qibla_sundial_alignment" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.68);
            const deg = lerp(-42, 0, alignP) + Math.sin(tSec * 1.4) * 3;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-166} r={56 + alignP * 76} fill="#F5C76B" opacity={(0.14 + alignP * 0.24) * pulse} />
                <rect x={-38} y={-96} width={76} height={96} rx={4} fill="#E2E8F0" stroke={rim} strokeWidth={2.4} />
                <g transform={`translate(0, -166) rotate(${deg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={50} fill="#0F172A" stroke="#F5C76B" strokeWidth={3.6} />
                  <circle cx={0} cy={0} r={34} fill="none" stroke="#38BDF8" strokeWidth={2} />
                  <polygon points="0,-46 9,-8 0,24 -9,-8" fill="#FEF08A" />
                </g>
              </g>
            );
          })()}
          {/* Pass 92: Symbolic Ruse Danube Solar Sundial — floor-grounded Danube dressed-sandstone & engraved brass sundial plinth */}
          {realAction === "symbolic_ruse_danube_sundial" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.66);
            const rotDeg = alignP * 86 + Math.sin(tSec * 1.44) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-166} r={58 + alignP * 78} fill="#F59E0B" opacity={(0.14 + alignP * 0.24) * pulse} />
                <rect x={-42} y={-96} width={84} height={96} rx={4} fill="#D9BA8A" stroke={rim} strokeWidth={2.4} />
                <rect x={-42} y={-62} width={84} height={16} fill="#0F766E" />
                <g transform={`translate(0, -166) rotate(${rotDeg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={46} fill="#0F2937" stroke="#F59E0B" strokeWidth={3.6} />
                  <circle cx={0} cy={0} r={30} fill="none" stroke="#2DD4BF" strokeWidth={2.2} />
                  <line x1={-40} y1={0} x2={40} y2={0} stroke="#FEF08A" strokeWidth={2.8} />
                  <line x1={0} y1={-38} x2={0} y2={38} stroke="#FEF08A" strokeWidth={2.4} />
                </g>
              </g>
            );
          })()}
          {/* Pass 92: Symbolic Taroudant Sanctuary Qandil — ochre-sandstone pier & pierced-brass emerald-amber qandil */}
          {realAction === "symbolic_taroudant_sanctuary_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.94);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + bloomP * 80} fill="#34D399" opacity={(0.14 + bloomP * 0.26) * pulse} />
                <rect x={-40} y={-94} width={80} height={94} rx={4} fill="#C27844" stroke={rim} strokeWidth={2.4} />
                <rect x={-40} y={-62} width={40} height={14} fill="#78350F" />
                <rect x={0} y={-62} width={40} height={14} fill="#059669" />
                <rect x={-10} y={-144} width={20} height={50} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <ellipse cx={0} cy={-174} rx={24} ry={30} fill="#059669" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-174} rx={10} ry={14} fill="#FEF08A" opacity={(0.58 + 0.40 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 92 Core Symbolic Upgrade 1: Symbolic Astrolabe Celestial Align — rotating gilded brass meridian alidade aligning with celestial zenith */}
          {realAction === "symbolic_astrolabe_celestial_align" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.64);
            const deg = lerp(-48, 0, alignP) + Math.sin(tSec * 1.45) * 4;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-170} r={56 + alignP * 78} fill="#F5C76B" opacity={(0.14 + alignP * 0.26) * pulse} />
                <rect x={-28} y={-96} width={56} height={96} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <g transform={`translate(0, -170) rotate(${deg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={50} fill="#0F172A" stroke="#F5C76B" strokeWidth={3.8} />
                  <circle cx={0} cy={0} r={32} fill="none" stroke="#38BDF8" strokeWidth={2.2} />
                  <line x1={-46} y1={0} x2={46} y2={0} stroke="#FEF08A" strokeWidth={3.2} />
                  <circle cx={0} cy={0} r={7} fill="#34D399" />
                </g>
              </g>
            );
          })()}
          {/* Pass 92 Core Symbolic Upgrade 2: Symbolic Olive Sapling Barakah — terraced stone planter with flourishing blessed olive sapling & golden dew */}
          {realAction === "symbolic_olive_sapling_barakah" && (() => {
            const growP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.52);
            const h = lerp(74, 152, growP);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-136} r={54 + growP * 78} fill="#34D399" opacity={(0.14 + growP * 0.26) * pulse} />
                <polygon points="-58,0 -66,-54 66,-54 58,0" fill="#B8946B" stroke={rim} strokeWidth={2.6} />
                <line x1={0} y1={-54} x2={0} y2={-54 - h} stroke="#78350F" strokeWidth={8} strokeLinecap="round" />
                {[-34, 34].map((dx, bi) => (
                  <g key={bi}>
                    <path d={`M 0 ${-92 - growP * 38} Q ${dx} ${-116 - growP * 42} ${dx * 1.35} ${-134 - growP * 44}`} fill="none" stroke="#78350F" strokeWidth={4.5} strokeLinecap="round" />
                    <ellipse cx={dx * 1.35} cy={-138 - growP * 44} rx={24 + growP * 10} ry={14 + growP * 6} fill="#10B981" stroke="#FEF08A" strokeWidth={1.8} opacity={0.78 + 0.20 * pulse} />
                  </g>
                ))}
                <ellipse cx={0} cy={-64 - h} rx={28 + growP * 12} ry={18 + growP * 8} fill="#059669" stroke="#FEF08A" strokeWidth={2} />
              </g>
            );
          })()}
          {/* Pass 92 Core Symbolic Upgrade 3: Symbolic Arch Saff Lantern Row — harmonious sanctuary row of five arched bays lit by golden lanterns */}
          {realAction === "symbolic_arch_saff_lantern_row" && (() => {
            const glowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.86);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-146} rx={114 + glowP * 62} ry={46 + glowP * 28} fill="#F5C76B" opacity={(0.14 + glowP * 0.24) * pulse} />
                {[-96, -48, 0, 48, 96].map((ax, ai) => (
                  <g key={ai} transform={`translate(${ax}, 0)`}>
                    <path d="M -21 0 L -21 -128 Q -21 -162 0 -174 Q 21 -162 21 -128 L 21 0 Z" fill="#0F172A" stroke={rim} strokeWidth={2} />
                    <line x1={0} y1={-170} x2={0} y2={-134} stroke="#F5C76B" strokeWidth={1.8} />
                    <ellipse cx={0} cy={-122} rx={8} ry={11} fill="#D97706" stroke={rim} strokeWidth={1.6} />
                    <circle cx={0} cy={-122} r={3.6} fill="#FEF08A" opacity={(0.56 + 0.42 * glowP) * pulse} />
                  </g>
                ))}
              </g>
            );
          })()}
          {/* Pass 92 Core Symbolic Upgrade 4: Symbolic Copper Ibrik Mercy Stream — tilted hammered copper ibrik pouring crystal mercy water into carved basin */}
          {realAction === "symbolic_copper_ibrik_mercy_stream" && (() => {
            const pourP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.74);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-114} r={54 + pourP * 76} fill="#38BDF8" opacity={(0.14 + pourP * 0.26) * pulse} />
                <polygon points="-58,0 -66,-44 66,-44 58,0" fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-44} rx={60} ry={12} fill="#0284C7" stroke="#BAE6FD" strokeWidth={2.2} />
                <g transform="translate(-44, -172) rotate(36)">
                  <ellipse cx={0} cy={0} rx={22} ry={30} fill="#EA580C" stroke="#F5C76B" strokeWidth={2.6} />
                  <path d="M 18 -8 Q 42 -20 50 -2" fill="none" stroke="#F5C76B" strokeWidth={4} strokeLinecap="round" />
                </g>
                <path d={`M 2 -148 Q 16 ${-96 + pourP * 8} 4 -44`} fill="none" stroke="#BAE6FD" strokeWidth={5} strokeLinecap="round" opacity={(0.60 + 0.38 * pourP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 92 Core Symbolic Upgrade 5: Symbolic Arch Dividers Blueprint — sacred architectural parchment scroll with golden compass dividers */}
          {realAction === "symbolic_arch_dividers_blueprint" && (() => {
            const drawP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.60);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-152} r={58 + drawP * 76} fill="#38BDF8" opacity={(0.14 + drawP * 0.24) * pulse} />
                <rect x={-64} y={-216} width={128} height={154} rx={6} fill="#1E3A5F" stroke="#F5C76B" strokeWidth={3} />
                <path d="M -42 -78 L -42 -152 Q -42 -192 0 -202 Q 42 -192 42 -152 L 42 -78" fill="none" stroke="#FEF08A" strokeWidth={3.2} opacity={0.48 + 0.50 * drawP} />
                <circle cx={0} cy={-146} r={24} fill="none" stroke="#38BDF8" strokeWidth={2.2} strokeDasharray="5 4" />
                <line x1={0} y1={-196} x2={-24 * (0.5 + 0.5 * drawP)} y2={-114} stroke="#F5C76B" strokeWidth={4} strokeLinecap="round" />
                <line x1={0} y1={-196} x2={24 * (0.5 + 0.5 * drawP)} y2={-114} stroke="#F5C76B" strokeWidth={4} strokeLinecap="round" />
                <circle cx={0} cy={-196} r={7} fill="#FEF08A" />
              </g>
            );
          })()}
          {/* Pass 92 Core Symbolic Upgrade 6: Symbolic Qibla Compass Meridian — engraved brass Qibla rose with glowing emerald-gold meridian pointer */}
          {realAction === "symbolic_qibla_compass_meridian" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.72);
            const deg = lerp(-54, 0, alignP) + Math.sin(tSec * 1.35) * 3;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-158} r={58 + alignP * 80} fill="#10B981" opacity={(0.14 + alignP * 0.26) * pulse} />
                <rect x={-36} y={-88} width={72} height={88} rx={4} fill="#D6C6AC" stroke={rim} strokeWidth={2.4} />
                <g transform={`translate(0, -158) rotate(${deg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={52} fill="#064E3B" stroke="#F5C76B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={36} fill="none" stroke="#34D399" strokeWidth={2} />
                  <polygon points="0,-48 10,-6 0,28 -10,-6" fill="#FEF08A" />
                  <circle cx={0} cy={0} r={6} fill="#F59E0B" />
                </g>
              </g>
            );
          })()}
          {/* Pass 94: Symbolic Kyustendil Fatih Solar Sundial — floor-grounded sandstone & gilded brass sundial plinth */}
          {realAction === "symbolic_kyustendil_fatih_sundial" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.74);
            const deg = bloomP * 92 + Math.sin(tSec * 1.60) * 5;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-172} r={58 + bloomP * 82} fill="#F59E0B" opacity={(0.14 + bloomP * 0.24) * pulse} />
                <rect x={-42} y={-96} width={84} height={96} rx={4} fill="#DEC296" stroke={rim} strokeWidth={2.4} />
                <rect x={-42} y={-64} width={84} height={14} fill="#047857" />
                <rect x={-11} y={-136} width={22} height={40} fill="#F59E0B" stroke={rim} strokeWidth={2} />
                <g transform={`translate(0, -172) rotate(${deg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={44} fill="none" stroke="#F59E0B" strokeWidth={4} />
                  <circle cx={0} cy={0} r={28} fill="none" stroke="#34D399" strokeWidth={2.6} />
                  <line x1={-40} y1={0} x2={40} y2={0} stroke="#FEF08A" strokeWidth={2.6} />
                  <line x1={0} y1={-40} x2={0} y2={40} stroke="#FEF08A" strokeWidth={2.2} />
                </g>
              </g>
            );
          })()}
          {/* Pass 94: Symbolic Tozeur Oasis Qandil — geometric ochre-brick pier & pierced-brass emerald-amber qandil */}
          {realAction === "symbolic_tozeur_oasis_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.96);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={56 + bloomP * 80} fill="#34D399" opacity={(0.14 + bloomP * 0.26) * pulse} />
                <rect x={-40} y={-94} width={80} height={94} rx={4} fill="#CA8A4A" stroke={rim} strokeWidth={2.4} />
                <rect x={-40} y={-62} width={40} height={14} fill="#92400E" />
                <rect x={0} y={-62} width={40} height={14} fill="#059669" />
                <rect x={-10} y={-144} width={20} height={50} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <ellipse cx={0} cy={-174} rx={24} ry={30} fill="#059669" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-174} rx={10} ry={14} fill="#FEF08A" opacity={(0.58 + 0.40 * bloomP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 1/12: Symbolic Mashrabiya Sunbeam Lattice */}
          {realAction === "symbolic_mashrabiya_sunbeam_lattice" && (() => {
            const beamP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.60);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <polygon points="-54,-196 54,-196 108,0 -108,0" fill="#FEF08A" opacity={(0.10 + beamP * 0.18) * pulse} />
                <rect x={-64} y={-220} width={128} height={152} rx={8} fill="#5C3419" stroke="#F5C76B" strokeWidth={3} />
                {[-32, 0, 32].map((lx, i) => (
                  <g key={i}>
                    <line x1={lx} y1={-216} x2={lx} y2={-72} stroke="#F5C76B" strokeWidth={2.2} />
                    <polygon points={`${lx},-170 ${lx + 14},-146 ${lx},-122 ${lx - 14},-146`} fill="#FEF08A" opacity={(0.36 + 0.34 * beamP) * pulse} />
                  </g>
                ))}
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 2/12: Symbolic Kufic Scroll Illumination */}
          {realAction === "symbolic_kufic_scroll_illumination" && (() => {
            const unfurlP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.76);
            const h = lerp(56, 152, unfurlP);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-124} r={54 + unfurlP * 76} fill="#F5C76B" opacity={(0.14 + unfurlP * 0.24) * pulse} />
                <rect x={-52} y={-36 - h} width={104} height={h} rx={4} fill="#FFFBEB" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-64} y={-44 - h} width={128} height={14} rx={7} fill="#92400E" stroke="#F5C76B" strokeWidth={2.2} />
                <rect x={-64} y={-42} width={128} height={14} rx={7} fill="#92400E" stroke="#F5C76B" strokeWidth={2.2} />
                <line x1={-34} y1={-16 - h * 0.65} x2={34} y2={-16 - h * 0.65} stroke="#0F766E" strokeWidth={3.2} />
                <line x1={-28} y1={-16 - h * 0.42} x2={28} y2={-16 - h * 0.42} stroke="#D97706" strokeWidth={3.0} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 3/12: Symbolic Qibla Sundial Meridian */}
          {realAction === "symbolic_qibla_sundial_meridian" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.64);
            const deg = lerp(-42, 12, alignP);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-164} r={56 + alignP * 78} fill="#F5C76B" opacity={(0.14 + alignP * 0.24) * pulse} />
                <rect x={-36} y={-106} width={72} height={106} rx={4} fill="#E2D5BE" stroke={rim} strokeWidth={2.4} />
                <g transform={`translate(0, -164) rotate(${deg.toFixed(1)})`}>
                  <circle cx={0} cy={0} r={46} fill="#0F2937" stroke="#F5C76B" strokeWidth={4} />
                  <polygon points="0,-42 12,8 0,0 -12,8" fill="#FEF08A" />
                  <circle cx={0} cy={0} r={6} fill="#10B981" />
                </g>
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 4/12: Symbolic Garden Water Aqueduct */}
          {realAction === "symbolic_garden_water_aqueduct" && (() => {
            const flowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.62);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-112} rx={84 + flowP * 54} ry={44} fill="#38BDF8" opacity={(0.12 + flowP * 0.22) * pulse} />
                <rect x={-96} y={-124} width={192} height={24} rx={4} fill="#D6C6AC" stroke={rim} strokeWidth={2.4} />
                {[-64, 0, 64].map((ax, i) => (
                  <rect key={i} x={ax - 14} y={-100} width={28} height={100} rx={3} fill="#C2B298" stroke={rim} strokeWidth={2.2} />
                ))}
                <rect x={-92} y={-120} width={184 * (0.25 + 0.75 * flowP)} height={10} rx={4} fill="#38BDF8" opacity={0.82 * pulse} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 5/12: Symbolic Oasis Aqueduct Bloom */}
          {realAction === "symbolic_oasis_aqueduct_bloom" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.70);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-126} r={54 + bloomP * 76} fill="#34D399" opacity={(0.14 + bloomP * 0.24) * pulse} />
                <rect x={-82} y={-52} width={164} height={52} rx={6} fill="#CBD5E1" stroke={rim} strokeWidth={2.4} />
                <rect x={-72} y={-44} width={144} height={14} rx={5} fill="#0EA5E9" opacity={0.78} />
                <path d={`M 0 -52 L 0 ${-118 - bloomP * 54}`} stroke="#059669" strokeWidth={5} />
                <ellipse cx={-26} cy={-126 - bloomP * 32} rx={24} ry={10} fill="#10B981" stroke="#F5C76B" strokeWidth={1.8} />
                <ellipse cx={26} cy={-126 - bloomP * 32} rx={24} ry={10} fill="#10B981" stroke="#F5C76B" strokeWidth={1.8} />
                <circle cx={0} cy={-136 - bloomP * 44} r={14} fill="#34D399" opacity={0.85 * pulse} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 6/12: Symbolic Muqarnas Starlight Vault */}
          {realAction === "symbolic_muqarnas_starlight_vault" && (() => {
            const glowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.84);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-174} r={58 + glowP * 82} fill="#38BDF8" opacity={(0.14 + glowP * 0.26) * pulse} />
                <path d="M -84 0 L -84 -146 Q -84 -226 0 -254 Q 84 -226 84 -146 L 84 0 Z" fill="#0F172A" stroke="#F5C76B" strokeWidth={3} />
                {[-38, 0, 38].map((mx, i) => (
                  <polygon key={i} points={`${mx},-208 ${mx + 16},-176 ${mx},-144 ${mx - 16},-176`} fill="#1E3A8A" stroke="#F5C76B" strokeWidth={2} />
                ))}
                <circle cx={0} cy={-176} r={10} fill="#FEF08A" opacity={(0.58 + 0.40 * glowP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 7/12: Symbolic Muqarnas Gold Dome */}
          {realAction === "symbolic_muqarnas_gold_dome" && (() => {
            const glowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.88);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-172} r={58 + glowP * 84} fill="#F5C76B" opacity={(0.16 + glowP * 0.28) * pulse} />
                <rect x={-76} y={-92} width={152} height={92} rx={4} fill="#1E293B" stroke="#F5C76B" strokeWidth={2.6} />
                <path d="M -76 -92 Q -76 -214 0 -240 Q 76 -214 76 -92 Z" fill="#D97706" stroke="#FEF08A" strokeWidth={3} />
                <circle cx={0} cy={-250} r={8} fill="#FEF08A" opacity={(0.62 + 0.36 * glowP) * pulse} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 8/12: Symbolic Ibrik Spring Basin */}
          {realAction === "symbolic_ibrik_spring_basin" && (() => {
            const pourP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.74);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-124} r={54 + pourP * 74} fill="#38BDF8" opacity={(0.14 + pourP * 0.24) * pulse} />
                <polygon points="-58,0 -48,-62 48,-62 58,0" fill="#E2E8F0" stroke={rim} strokeWidth={2.4} />
                <ellipse cx={0} cy={-62} rx={44} ry={8} fill="#0EA5E9" opacity={0.78 * pulse} />
                <g transform={`translate(-34, -158) rotate(${(18 + pourP * 28).toFixed(1)})`}>
                  <ellipse cx={0} cy={0} rx={20} ry={28} fill="#D97706" stroke="#F5C76B" strokeWidth={2.4} />
                  <path d="M 16 -6 Q 36 -14 42 4" fill="none" stroke="#F5C76B" strokeWidth={3.2} />
                </g>
                <path d="M 4 -144 Q 18 -106 8 -64" fill="none" stroke="#BAE6FD" strokeWidth={4} opacity={0.56 + 0.42 * pourP} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 9/12: Symbolic Zellige Star Vault */}
          {realAction === "symbolic_zellige_star_vault" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.78);
            const deg = bloomP * 45;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-158} r={58 + bloomP * 80} fill="#14B8A6" opacity={(0.14 + bloomP * 0.26) * pulse} />
                <rect x={-72} y={-224} width={144} height={224} rx={8} fill="#0F172A" stroke="#F5C76B" strokeWidth={2.8} />
                <g transform={`translate(0, -148) rotate(${deg.toFixed(1)})`}>
                  <rect x={-36} y={-36} width={72} height={72} fill="#0F766E" stroke="#F5C76B" strokeWidth={2.6} />
                  <rect x={-36} y={-36} width={72} height={72} transform="rotate(45)" fill="#0284C7" stroke="#FEF08A" strokeWidth={2.4} opacity={0.86} />
                  <circle cx={0} cy={0} r={14} fill="#FEF08A" opacity={(0.58 + 0.40 * bloomP) * pulse} />
                </g>
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 10/12: Symbolic Zamzam Marble Fountain */}
          {realAction === "symbolic_zamzam_marble_fountain" && (() => {
            const flowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.86);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-118} rx={72 + flowP * 60} ry={46} fill="#38BDF8" opacity={(0.16 + flowP * 0.24) * pulse} />
                <rect x={-64} y={-68} width={128} height={68} rx={6} fill="#F1F5F9" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-16} y={-144} width={32} height={76} rx={4} fill="#E2E8F0" stroke="#F5C76B" strokeWidth={2.2} />
                <path d={`M -8 -144 Q -42 ${-184 - flowP * 18} -44 -68`} fill="none" stroke="#BAE6FD" strokeWidth={3.8} opacity={0.62 + 0.36 * flowP} />
                <path d={`M 8 -144 Q 42 ${-184 - flowP * 18} 44 -68`} fill="none" stroke="#BAE6FD" strokeWidth={3.8} opacity={0.62 + 0.36 * flowP} />
                <ellipse cx={0} cy={-68} rx={54} ry={9} fill="#0EA5E9" opacity={0.80 * pulse} />
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 11/12: Symbolic Ceramic Qandil Constellation */}
          {realAction === "symbolic_ceramic_qandil_constellation" && (() => {
            const glowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.94);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-164} r={62 + glowP * 80} fill="#38BDF8" opacity={(0.14 + glowP * 0.26) * pulse} />
                {[-48, 0, 48].map((qx, idx) => {
                  const qy = idx === 1 ? -174 : -144;
                  return (
                    <g key={idx}>
                      <line x1={qx} y1={-246} x2={qx} y2={qy - 18} stroke="#F5C76B" strokeWidth={2.2} />
                      <ellipse cx={qx} cy={qy} rx={16} ry={22} fill="#0284C7" stroke="#F5C76B" strokeWidth={2.4} />
                      <ellipse cx={qx} cy={qy} rx={6.5} ry={9} fill="#FEF08A" opacity={(0.58 + 0.40 * glowP) * pulse} />
                    </g>
                  );
                })}
              </g>
            );
          })()}
          {/* Pass 94 Legacy Completion 12/12: Symbolic Citrus Courtyard Fountain */}
          {realAction === "symbolic_citrus_courtyard_fountain" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.68);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-114} rx={76 + bloomP * 58} ry={48} fill="#F59E0B" opacity={(0.14 + bloomP * 0.22) * pulse} />
                <polygon points="-60,0 -48,-60 48,-60 60,0" fill="#E7DFC8" stroke={rim} strokeWidth={2.4} />
                <ellipse cx={0} cy={-60} rx={44} ry={8} fill="#0EA5E9" opacity={0.78} />
                <circle cx={-56} cy={-136} r={26} fill="#059669" stroke="#F5C76B" strokeWidth={2} />
                <circle cx={56} cy={-136} r={26} fill="#059669" stroke="#F5C76B" strokeWidth={2} />
                <circle cx={-50} cy={-132} r={6} fill="#F59E0B" />
                <circle cx={50} cy={-132} r={6} fill="#F59E0B" />
                <path d={`M 0 -60 Q 0 ${-122 - bloomP * 24} 0 -138`} stroke="#BAE6FD" strokeWidth={4} opacity={0.78 * pulse} />
              </g>
            );
          })()}
          {/* Pass 44: Symbolic Cordoba Alabaster Archway — floor-grounded cedar easel & glowing horseshoe arch relief */}
          {realAction === "symbolic_cordoba_alabaster_archway" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-172} r={58 + bloomP * 76} fill="#FEF3C7" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <line x1={-48} y1={0} x2={-10} y2={-236} stroke="#6B4226" strokeWidth={7} />
                <line x1={48} y1={0} x2={10} y2={-236} stroke="#6B4226" strokeWidth={7} />
                <rect x={-48} y={-228} width={96} height={116} rx={6} fill="#EFE5D1" stroke={rim} strokeWidth={2.8} />
                <path d="M -28 -144 A 30 30 0 1 1 28 -144" fill="none" stroke="#B45309" strokeWidth={5} />
                <path d="M -19 -148 A 20 20 0 1 1 19 -148" fill="none" stroke="#F5C76B" strokeWidth={3} opacity={0.55 + 0.45 * bloomP} />
              </g>
            );
          })()}
          {/* Pass 44: Symbolic Baghdad Astrolabe Meridian — stepped limestone plinth, lapis water mirror & rotating brass meridian */}
          {realAction === "symbolic_baghdad_astrolabe_meridian" && (() => {
            const alignP = easeInOut(clamp01(p / 0.84));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            const rotDeg = (Math.sin(tSec * 1.35) * 24 + alignP * 64).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={60 + alignP * 76} fill="#93C5FD" opacity={(0.15 + alignP * 0.22) * pulse} />
                <rect x={-40} y={-98} width={80} height={98} rx={6} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                <ellipse cx={0} cy={-98} rx={32} ry={6.5} fill="#0284C7" />
                <circle cx={0} cy={-176} r={52} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={48} ry={18} fill="none" stroke="#93C5FD" strokeWidth={3.0} transform="rotate(20)" />
                  <line x1={-48} y1={0} x2={48} y2={0} stroke="#FEF08A" strokeWidth={2.4} />
                </g>
              </g>
            );
          })()}
          {/* Pass 48: Symbolic Fez Cedar Octagram Arch — floor-grounded Atlas cedar easel & glowing 8-fold octagram relief */}
          {realAction === "symbolic_fez_cedar_octagram_arch" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const rOuter = 26 + 14 * bloomP;
            const pts = Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2 + tSec * 0.12;
              const rr = i % 2 === 0 ? rOuter : rOuter * 0.56;
              return `${(Math.cos(a) * rr).toFixed(1)},${(-172 + Math.sin(a) * rr).toFixed(1)}`;
            }).join(" ");
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-172} r={58 + bloomP * 76} fill="#6EE7B7" opacity={(0.16 + bloomP * 0.22) * pulse} />
                <line x1={-48} y1={0} x2={-10} y2={-236} stroke="#633D22" strokeWidth={7} />
                <line x1={48} y1={0} x2={10} y2={-236} stroke="#633D22" strokeWidth={7} />
                <rect x={-48} y={-228} width={96} height={116} rx={6} fill="#134E4A" stroke={rim} strokeWidth={2.8} />
                <polygon points={pts} fill="none" stroke="#FEF08A" strokeWidth={3.6} opacity={0.62 + 0.36 * bloomP} />
              </g>
            );
          })()}
          {/* Pass 48: Symbolic Qayrawan Meridian Sphere — fluted limestone plinth & rotating brass-teal meridian rings */}
          {realAction === "symbolic_qayrawan_meridian_sphere" && (() => {
            const alignP = easeInOut(clamp01(p / 0.84));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            const rotDeg = (Math.sin(tSec * 1.35) * 24 + alignP * 64).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={60 + alignP * 76} fill="#5EEAD4" opacity={(0.15 + alignP * 0.22) * pulse} />
                <rect x={-40} y={-98} width={80} height={98} rx={6} fill="#D6C7B2" stroke={rim} strokeWidth={2.6} />
                <circle cx={0} cy={-176} r={52} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <ellipse cx={0} cy={0} rx={48} ry={18} fill="none" stroke="#5EEAD4" strokeWidth={3.0} transform="rotate(20)" />
                  <line x1={-48} y1={0} x2={48} y2={0} stroke="#FEF08A" strokeWidth={2.4} />
                </g>
              </g>
            );
          })()}
          {/* Pass 87: Symbolic Nain Stucco Astrolabe — carved ivory gypsum plinth with seljuk frieze & rotating gilded meridian rings */}
          {realAction === "symbolic_nain_stucco_astrolabe" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.67);
            const rotDeg = (Math.sin(tSec * 1.48) * 20 + alignP * 72).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + alignP * 76} fill="#F59E0B" opacity={(0.15 + alignP * 0.23) * pulse} />
                <rect x={-42} y={-98} width={84} height={98} rx={6} fill="#D6C4A5" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-76} width={84} height={14} fill="#B45309" />
                <rect x={-42} y={-40} width={84} height={14} fill="#0F766E" />
                <circle cx={0} cy={-176} r={52} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <circle cx={0} cy={-176} r={34} fill="none" stroke="#0D9488" strokeWidth={2.8} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <line x1={-48} y1={0} x2={48} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-48} x2={0} y2={48} stroke="#F59E0B" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8.5} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 87: Symbolic Jaunpur Atala Qandil — carved sandstone pylon plinth with emerald-gold frieze & radiant sanctuary lantern */}
          {realAction === "symbolic_jaunpur_atala_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.10);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-186} r={56 + bloomP * 82} fill="#F59E0B" opacity={(0.15 + bloomP * 0.25) * pulse} />
                <rect x={-42} y={-96} width={84} height={96} rx={6} fill="#B47E52" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-62} width={42} height={14} fill="#0F766E" />
                <rect x={0} y={-62} width={42} height={14} fill="#F5C76B" />
                <rect x={-10} y={-154} width={20} height={58} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <ellipse cx={0} cy={-186} rx={26} ry={34} fill="#D97706" stroke="#F5C76B" strokeWidth={3} />
                <ellipse cx={0} cy={-186} rx={11} ry={16} fill="#FEF08A" opacity={(0.55 + bloomP * 0.43) * pulse} />
              </g>
            );
          })()}
          {/* Pass 87 Legacy Upgrade 1: Symbolic Storm to Sunlight — parting indigo clouds revealing radiant golden dawn */}
          {realAction === "symbolic_storm_to_sunlight" && (() => {
            const clearP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.6);
            const splitX = clearP * 64;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-196} r={42 + clearP * 86} fill="#FDE047" opacity={(0.18 + clearP * 0.34) * pulse} />
                <circle cx={0} cy={-196} r={24 + clearP * 18} fill="#FEF08A" opacity={0.45 + clearP * 0.52} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const a = (i / 8) * Math.PI * 2 + tSec * 0.18;
                  const len = 40 + clearP * 54;
                  return (
                    <line
                      key={i}
                      x1={Math.cos(a) * 28}
                      y1={-196 + Math.sin(a) * 28}
                      x2={Math.cos(a) * len}
                      y2={-196 + Math.sin(a) * len}
                      stroke="#FDE047"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      opacity={clearP * 0.82}
                    />
                  );
                })}
                <ellipse cx={-38 - splitX} cy={-188} rx={54} ry={24} fill="#334155" stroke={rim} strokeWidth={2} opacity={0.92 - clearP * 0.45} />
                <ellipse cx={38 + splitX} cy={-184} rx={54} ry={24} fill="#1E293B" stroke={rim} strokeWidth={2} opacity={0.92 - clearP * 0.45} />
              </g>
            );
          })()}
          {/* Pass 87 Legacy Upgrade 2: Symbolic Unlock Sanctuary Gate — pointed Islamic twin doors parting into radiant light */}
          {realAction === "symbolic_unlock_sanctuary_gate" && (() => {
            const openP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            const leafW = Math.max(10, 52 * (1 - openP * 0.72));
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <path d="M -64 0 L -64 -168 Q -64 -236 0 -264 Q 64 -236 64 -168 L 64 0 Z" fill="#FDE047" opacity={(0.14 + openP * 0.46) * pulse} />
                <path d="M -64 0 L -64 -168 Q -64 -236 0 -264 Q 64 -236 64 -168 L 64 0 Z" fill="none" stroke="#F5C76B" strokeWidth={5} />
                <rect x={-58} y={-172} width={leafW} height={172} rx={3} fill="#78350F" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={58 - leafW} y={-172} width={leafW} height={172} rx={3} fill="#78350F" stroke="#F5C76B" strokeWidth={2.4} />
                <circle cx={0} cy={-136} r={14 + openP * 42} fill="#FEF08A" opacity={openP * 0.52 * pulse} />
              </g>
            );
          })()}
          {/* Pass 87 Legacy Upgrade 3: Symbolic Shield and Dhikr — geometric octagonal dhikr shield with radiant orbital beads */}
          {realAction === "symbolic_shield_and_dhikr" && (() => {
            const glowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-158} r={62 + glowP * 76} fill="#10B981" opacity={(0.14 + glowP * 0.24) * pulse} />
                <path d="M 0 -238 L 62 -204 L 54 -116 Q 36 -74 0 -54 Q -36 -74 -54 -116 L -62 -204 Z" fill="#065F46" stroke="#F5C76B" strokeWidth={4} />
                <circle cx={0} cy={-152} r={28} fill="none" stroke="#FDE047" strokeWidth={2.8} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const a = (i / 8) * Math.PI * 2 + tSec * 0.9;
                  return <circle key={i} cx={Math.cos(a) * 44} cy={-152 + Math.sin(a) * 44} r={4.5} fill="#FEF08A" opacity={0.86} />;
                })}
              </g>
            );
          })()}
          {/* Pass 87 Legacy Upgrade 4: Symbolic Mushaf Light — carved wooden rahle lectern with radiant ascending Quranic light beams */}
          {realAction === "symbolic_mushaf_light" && (() => {
            const beamP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.7);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <polygon points={`-44,-118 44,-118 ${88 + beamP * 40},-296 ${-88 - beamP * 40},-296`} fill="#FDE047" opacity={(0.14 + beamP * 0.24) * pulse} />
                <path d="M -52 0 L 18 -106 L 34 -96 L -34 0 Z" fill="#78350F" stroke={rim} strokeWidth={2.4} />
                <path d="M 52 0 L -18 -106 L -34 -96 L 34 0 Z" fill="#92400E" stroke={rim} strokeWidth={2.4} />
                <path d="M -66 -126 Q -32 -140 0 -116 Q 32 -140 66 -126 L 56 -96 Q 28 -110 0 -92 Q -28 -110 -56 -96 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth={2.8} />
                <circle cx={0} cy={-148} r={22 + beamP * 28} fill="#FEF08A" opacity={(0.26 + beamP * 0.34) * pulse} />
              </g>
            );
          })()}
          {/* Pass 87 Legacy Upgrade 5: Symbolic Rain Revival — mercy rain droplets reviving emerald shoots on arid earth */}
          {realAction === "symbolic_rain_revival" && (() => {
            const growP = easeInOut(clamp01(p / 0.84));
            const pulse = 0.86 + 0.14 * Math.sin(tSec * 2.6);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <ellipse cx={0} cy={-4} rx={84} ry={16} fill="#065F46" opacity={0.35 + growP * 0.55} />
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const u = (((tSec * 0.9 + i * 0.17) % 1) + 1) % 1;
                  const rx = (i - 2.5) * 28;
                  const ry = -270 + u * 230;
                  return <line key={i} x1={rx} y1={ry} x2={rx - 4} y2={ry + 18} stroke="#7DD3FC" strokeWidth={3} strokeLinecap="round" opacity={0.82} />;
                })}
                {[-36, 0, 36].map((sx, idx) => {
                  const h = 24 + growP * (idx === 1 ? 82 : 62);
                  return (
                    <g key={idx}>
                      <line x1={sx} y1={-8} x2={sx} y2={-8 - h} stroke="#10B981" strokeWidth={4.5} strokeLinecap="round" />
                      <ellipse cx={sx - 12} cy={-8 - h * 0.65} rx={12} ry={5.5} transform={`rotate(-28 ${sx - 12} ${-8 - h * 0.65})`} fill="#34D399" opacity={0.35 + growP * 0.65} />
                      <ellipse cx={sx + 12} cy={-8 - h * 0.78} rx={12} ry={5.5} transform={`rotate(28 ${sx + 12} ${-8 - h * 0.78})`} fill="#34D399" opacity={0.35 + growP * 0.65} />
                    </g>
                  );
                })}
                <circle cx={0} cy={-94} r={34 + growP * 44} fill="#34D399" opacity={0.14 * growP * pulse} />
              </g>
            );
          })()}
          {/* Pass 87 Legacy Upgrade 6: Symbolic Fortress Shield — crenellated sanctuary bastion framed by golden protective aura */}
          {realAction === "symbolic_fortress_shield" && (() => {
            const shieldP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-136} r={74 + shieldP * 70} fill="#F59E0B" opacity={(0.14 + shieldP * 0.22) * pulse} />
                <rect x={-64} y={-158} width={128} height={158} rx={6} fill="#334155" stroke="#F5C76B" strokeWidth={3.2} />
                {[-56, -24, 8, 40].map((bx, i) => (
                  <rect key={i} x={bx} y={-182} width={18} height={24} rx={2} fill="#475569" stroke="#F5C76B" strokeWidth={2.2} />
                ))}
                <path d="M -24 0 L -24 -64 Q -24 -94 0 -106 Q 24 -94 24 -64 L 24 0 Z" fill="#FDE047" opacity={0.34 + shieldP * 0.42} stroke="#F5C76B" strokeWidth={2.6} />
                <circle cx={0} cy={-134} r={96} fill="none" stroke="#FDE047" strokeWidth={2.6} strokeDasharray="10 8" opacity={0.45 + shieldP * 0.42} />
              </g>
            );
          })()}
          {/* Pass 88: Symbolic Zavareh Stucco Astrolabe — Seljuk brick-stucco plinth with turquoise-amber frieze & rotating meridian rings */}
          {realAction === "symbolic_zavareh_stucco_astrolabe" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.69);
            const rotDeg = (Math.sin(tSec * 1.50) * 20 + alignP * 74).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + alignP * 76} fill="#D99836" opacity={(0.15 + alignP * 0.23) * pulse} />
                <rect x={-42} y={-98} width={84} height={98} rx={6} fill="#CAA67A" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-76} width={84} height={14} fill="#0D9488" />
                <rect x={-42} y={-40} width={84} height={14} fill="#B45309" />
                <circle cx={0} cy={-176} r={52} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <circle cx={0} cy={-176} r={34} fill="none" stroke="#14B8A6" strokeWidth={2.8} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <line x1={-48} y1={0} x2={48} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-48} x2={0} y2={48} stroke="#F59E0B" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8.5} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 88: Symbolic Mandu Sandstone Qandil — Malwa red-sandstone plinth with ivory-gold frieze & crimson-gold sanctuary lantern */}
          {realAction === "symbolic_mandu_sandstone_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.12);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-186} r={56 + bloomP * 82} fill="#B91C1C" opacity={(0.15 + bloomP * 0.25) * pulse} />
                <rect x={-42} y={-96} width={84} height={96} rx={6} fill="#99382E" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-62} width={42} height={14} fill="#E2D2B2" />
                <rect x={0} y={-62} width={42} height={14} fill="#F5C76B" />
                <rect x={-10} y={-154} width={20} height={58} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <ellipse cx={0} cy={-186} rx={26} ry={34} fill="#B91C1C" stroke="#F5C76B" strokeWidth={3} />
                <ellipse cx={0} cy={-186} rx={11} ry={16} fill="#FEF08A" opacity={(0.55 + bloomP * 0.43) * pulse} />
              </g>
            );
          })()}
          {/* Pass 91 Legacy Upgrade 1: Symbolic Rahle Mushaf Bloom — carved walnut rahle cradle opening illuminated Mushaf pages in golden nur */}
          {realAction === "symbolic_rahle_mushaf_bloom" && (() => {
            const openP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.7);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-156} r={58 + openP * 82} fill="#F5C76B" opacity={(0.14 + openP * 0.26) * pulse} />
                <path d="M -64 0 L 42 -118 M 64 0 L -42 -118" stroke="#78350F" strokeWidth={12} strokeLinecap="round" />
                <path d="M -64 0 L 42 -118 M 64 0 L -42 -118" stroke="#F5C76B" strokeWidth={2.4} strokeLinecap="round" />
                <path d={`M 0 -92 Q ${-42 - openP * 18} ${-132 - openP * 14} ${-86 - openP * 10} -118 L -6 -76 Z`} fill="#FEF3C7" stroke="#D97706" strokeWidth={2.6} />
                <path d={`M 0 -92 Q ${42 + openP * 18} ${-132 - openP * 14} ${86 + openP * 10} -118 L 6 -76 Z`} fill="#FEF9C3" stroke="#D97706" strokeWidth={2.6} />
                <path d={`M 0 -106 L 0 ${-188 - openP * 38}`} stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" opacity={(0.45 + openP * 0.45) * pulse} />
              </g>
            );
          })()}
          {/* Pass 91 Legacy Upgrade 2: Symbolic Well Bucket Rising — stone sanctuary wellhead hoisting overflowing cedar water bucket */}
          {realAction === "symbolic_well_bucket_rising" && (() => {
            const hoistP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.6);
            const by = -98 - hoistP * 78;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={by} r={54 + hoistP * 74} fill="#38BDF8" opacity={(0.14 + hoistP * 0.24) * pulse} />
                <rect x={-72} y={-88} width={144} height={88} rx={8} fill="#94A3B8" stroke="#F5C76B" strokeWidth={2.8} />
                <line x1={-66} y1={-88} x2={-66} y2={-246} stroke="#78350F" strokeWidth={9} />
                <line x1={66} y1={-88} x2={66} y2={-246} stroke="#78350F" strokeWidth={9} />
                <line x1={-76} y1={-242} x2={76} y2={-242} stroke="#B45309" strokeWidth={10} strokeLinecap="round" />
                <line x1={0} y1={-240} x2={0} y2={by - 18} stroke="#F5C76B" strokeWidth={3} />
                <path d={`M -26 ${by - 16} L -20 ${by + 20} L 20 ${by + 20} L 26 ${by - 16} Z`} fill="#92400E" stroke="#F5C76B" strokeWidth={2.4} />
                <ellipse cx={0} cy={by - 16} rx={24} ry={6} fill="#38BDF8" stroke="#E0F2FE" strokeWidth={2} />
              </g>
            );
          })()}
          {/* Pass 91 Legacy Upgrade 3: Symbolic Astrolabe Celestial Rings — concentric gilded brass meridian rings orbiting over stone plinth */}
          {realAction === "symbolic_astrolabe_celestial_rings" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.8);
            const spin = alignP * 54 + Math.sin(tSec * 1.4) * 8;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-168} r={62 + alignP * 78} fill="#14B8A6" opacity={(0.14 + alignP * 0.24) * pulse} />
                <rect x={-38} y={-88} width={76} height={88} rx={6} fill="#334155" stroke="#F5C76B" strokeWidth={2.8} />
                <g transform={`translate(0, -168) rotate(${spin})`}>
                  <circle cx={0} cy={0} r={68} fill="none" stroke="#F5C76B" strokeWidth={4.5} />
                  <ellipse cx={0} cy={0} rx={66} ry={26} fill="none" stroke="#14B8A6" strokeWidth={3} />
                  <ellipse cx={0} cy={0} rx={26} ry={66} fill="none" stroke="#FEF08A" strokeWidth={2.6} />
                  <line x1={-76} y1={0} x2={76} y2={0} stroke="#FDE047" strokeWidth={2.4} />
                </g>
                <circle cx={0} cy={-168} r={10} fill="#FEF9C3" opacity={0.85 * pulse} />
              </g>
            );
          })()}
          {/* Pass 91 Legacy Upgrade 4: Symbolic Mihrab Niche Qandil — scalloped turquoise sanctuary mihrab cradling a radiant brass qandil */}
          {realAction === "symbolic_mihrab_niche_qandil" && (() => {
            const glowP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.7);
            const sway = Math.sin(tSec * 1.8) * 6;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={sway} cy={-154} r={58 + glowP * 80} fill="#F59E0B" opacity={(0.15 + glowP * 0.26) * pulse} />
                <path d="M -76 0 L -76 -166 Q -76 -246 0 -278 Q 76 -246 76 -166 L 76 0 Z" fill="#0F2E3D" stroke="#F5C76B" strokeWidth={4} />
                <path d="M -54 0 L -54 -154 Q -54 -216 0 -244 Q 54 -216 54 -154 L 54 0 Z" fill="#134E4A" stroke="#14B8A6" strokeWidth={2.2} />
                <line x1={0} y1={-274} x2={sway} y2={-180} stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={sway} cy={-152} rx={22} ry={30} fill="#D97706" stroke="#FEF08A" strokeWidth={2.5} />
                <ellipse cx={sway} cy={-152} rx={9} ry={13} fill="#FEF9C3" opacity={(0.55 + glowP * 0.43) * pulse} />
              </g>
            );
          })()}
          {/* Pass 91 Legacy Upgrade 5: Symbolic Mihrab Celestial Astrolabe — pointed sanctuary arch framing a suspended golden brass astrolabe */}
          {realAction === "symbolic_mihrab_celestial_astrolabe" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.5);
            const rot = -28 + alignP * 56;
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-154} r={60 + alignP * 80} fill="#F5C76B" opacity={(0.14 + alignP * 0.25) * pulse} />
                <path d="M -82 0 L -82 -162 Q -82 -242 0 -276 Q 82 -242 82 -162 L 82 0 Z" fill="#1E293B" stroke="#F5C76B" strokeWidth={3.6} />
                <g transform={`translate(0, -148) rotate(${rot})`}>
                  <circle cx={0} cy={0} r={48} fill="none" stroke="#FDE047" strokeWidth={3.8} />
                  <circle cx={0} cy={0} r={30} fill="none" stroke="#38BDF8" strokeWidth={2.2} strokeDasharray="5 5" />
                  <line x1={-54} y1={0} x2={54} y2={0} stroke="#FEF08A" strokeWidth={3} />
                </g>
                <circle cx={0} cy={-148} r={8} fill="#FEF9C3" opacity={0.9 * pulse} />
              </g>
            );
          })()}
          {/* Pass 91 Legacy Upgrade 6: Symbolic Saff Lantern Arcade — symmetrical triple-arch masjid arcade with three synchronized brass lanterns */}
          {realAction === "symbolic_saff_lantern_arcade" && (() => {
            const glowP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.9);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-150} r={64 + glowP * 84} fill="#F5C76B" opacity={(0.14 + glowP * 0.24) * pulse} />
                {[-76, 0, 76].map((ax, idx) => (
                  <g key={idx} transform={`translate(${ax}, 0)`}>
                    <path d="M -34 0 L -34 -128 Q -34 -176 0 -196 Q 34 -176 34 -128 L 34 0 Z" fill="#1E293B" stroke="#F5C76B" strokeWidth={2.8} />
                    <line x1={0} y1={-194} x2={0} y2={-146} stroke="#F5C76B" strokeWidth={2} />
                    <ellipse cx={0} cy={-130} rx={11} ry={16} fill="#D97706" stroke="#FEF08A" strokeWidth={2} />
                    <ellipse cx={0} cy={-130} rx={5} ry={7} fill="#FEF9C3" opacity={(0.55 + glowP * 0.42) * pulse} />
                  </g>
                ))}
              </g>
            );
          })()}
          {/* Pass 92: Symbolic Bulgar Limestone Astrolabe — Volga white-limestone plinth with emerald-amber frieze & rotating meridian rings */}
          {realAction === "symbolic_bulgar_limestone_astrolabe" && (() => {
            const alignP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.71);
            const rotDeg = (Math.sin(tSec * 1.54) * 20 + alignP * 76).toFixed(2);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-176} r={58 + alignP * 76} fill="#10B981" opacity={(0.15 + alignP * 0.23) * pulse} />
                <rect x={-42} y={-98} width={84} height={98} rx={6} fill="#EBE5D8" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-76} width={84} height={14} fill="#0F766E" />
                <rect x={-42} y={-40} width={84} height={14} fill="#D97706" />
                <circle cx={0} cy={-176} r={52} fill="none" stroke="#F5C76B" strokeWidth={4.2} />
                <circle cx={0} cy={-176} r={34} fill="none" stroke="#10B981" strokeWidth={2.8} />
                <g transform={`translate(0, -176) rotate(${rotDeg})`}>
                  <line x1={-48} y1={0} x2={48} y2={0} stroke="#FEF3C7" strokeWidth={2.6} />
                  <line x1={0} y1={-48} x2={0} y2={48} stroke="#10B981" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8.5} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 92: Symbolic Gulbarga Vault Qandil — Deccan basalt plinth with amber-emerald frieze & glowing emerald-gold lantern */}
          {realAction === "symbolic_gulbarga_vault_qandil" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.78));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.16);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-186} r={56 + bloomP * 82} fill="#0F766E" opacity={(0.15 + bloomP * 0.25) * pulse} />
                <rect x={-42} y={-96} width={84} height={96} rx={6} fill="#605448" stroke={rim} strokeWidth={2.6} />
                <rect x={-42} y={-62} width={42} height={14} fill="#D97706" />
                <rect x={0} y={-62} width={42} height={14} fill="#0F766E" />
                <rect x={-10} y={-154} width={20} height={58} rx={4} fill="#D9A441" stroke={rim} strokeWidth={2} />
                <ellipse cx={0} cy={-186} rx={26} ry={34} fill="#0F766E" stroke="#F5C76B" strokeWidth={3} />
                <ellipse cx={0} cy={-186} rx={11} ry={16} fill="#FEF08A" opacity={(0.55 + bloomP * 0.43) * pulse} />
              </g>
            );
          })()}
          {/* Pass 93 Legacy Upgrade 1: Symbolic Zamzam Copper Fountain Stream — arched hammered-copper sanctuary spigot pouring blessed crystal arcs into marble basin */}
          {realAction === "symbolic_zamzam_copper_fountain_stream" && (() => {
            const flowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.94);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-132} r={58 + flowP * 78} fill="#38BDF8" opacity={(0.14 + flowP * 0.23) * pulse} />
                <ellipse cx={0} cy={-24} rx={68} ry={18} fill="#E2E8F0" stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={0} cy={-24} rx={52} ry={11} fill="#0EA5E9" opacity={0.45 + flowP * 0.45} />
                <rect x={-14} y={-154} width={28} height={122} rx={4} fill="#B45309" stroke="#FDE68A" strokeWidth={2.4} />
                {[-1, 1].map((sgn, idx) => (
                  <path
                    key={idx}
                    d={`M ${sgn * 14} -136 Q ${sgn * (42 + flowP * 10)} -112 ${sgn * 44} -28`}
                    fill="none"
                    stroke="#7DD3FC"
                    strokeWidth={4.2}
                    strokeLinecap="round"
                    opacity={0.44 + flowP * 0.52}
                  />
                ))}
              </g>
            );
          })()}
          {/* Pass 93 Legacy Upgrade 2: Symbolic Mihrab Crescent Qandil Constellation — pointed mihrab niche crowned by glowing suspended qandils and crescent beacon */}
          {realAction === "symbolic_mihrab_crescent_qandil_constellation" && (() => {
            const glowP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.86);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-166} r={62 + glowP * 84} fill="#F5C76B" opacity={(0.14 + glowP * 0.24) * pulse} />
                <path d="M -68 0 L -68 -134 Q -68 -196 0 -224 Q 68 -196 68 -134 L 68 0 Z" fill="#0F172A" stroke="#F5C76B" strokeWidth={3.2} />
                {[-34, 0, 34].map((qx, idx) => (
                  <g key={idx}>
                    <line x1={qx} y1={idx === 1 ? -218 : -184} x2={qx} y2={idx === 1 ? -148 : -128} stroke="#F5C76B" strokeWidth={2} />
                    <ellipse cx={qx} cy={idx === 1 ? -132 : -114} rx={10} ry={15} fill="#0F766E" stroke="#FDE68A" strokeWidth={2} />
                    <ellipse cx={qx} cy={idx === 1 ? -132 : -114} rx={4.5} ry={6.5} fill="#FEF9C3" opacity={(0.55 + glowP * 0.42) * pulse} />
                  </g>
                ))}
              </g>
            );
          })()}
          {/* Pass 93 Legacy Upgrade 3: Symbolic Clepsydra Golden Drops — classical Islamic brass water-clock measuring serene golden drops into emerald reservoir */}
          {realAction === "symbolic_clepsydra_golden_drops" && (() => {
            const flowP = easeInOut(clamp01(p / 0.84));
            const dropY = -124 + (((tSec * 0.9) % 1) * 78);
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.72);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-136} r={54 + flowP * 78} fill="#F5C76B" opacity={(0.14 + flowP * 0.22) * pulse} />
                <rect x={-48} y={-44} width={96} height={44} rx={6} fill="#0F766E" stroke="#F5C76B" strokeWidth={2.6} />
                <path d="M -38 -196 L 38 -196 L 22 -128 L -22 -128 Z" fill="#B45309" stroke="#FDE68A" strokeWidth={2.6} />
                <line x1={-46} y1={-44} x2={-46} y2={-196} stroke="#F5C76B" strokeWidth={3.5} />
                <line x1={46} y1={-44} x2={46} y2={-196} stroke="#F5C76B" strokeWidth={3.5} />
                <ellipse cx={0} cy={dropY} rx={5.5} ry={8.5} fill="#FDE047" opacity={0.88 * pulse} />
              </g>
            );
          })()}
          {/* Pass 93 Legacy Upgrade 4: Symbolic Iftar Crescent Lantern — warm brass Ramadan fanous lantern crowned with luminous golden crescent on marble plinth */}
          {realAction === "symbolic_iftar_crescent_lantern" && (() => {
            const bloomP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.04);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-158} r={58 + bloomP * 84} fill="#F59E0B" opacity={(0.15 + bloomP * 0.25) * pulse} />
                <rect x={-46} y={-56} width={92} height={56} rx={6} fill="#1E293B" stroke="#F5C76B" strokeWidth={2.6} />
                <polygon points="0,-228 28,-178 22,-78 -22,-78 -28,-178" fill="#B45309" stroke="#FDE68A" strokeWidth={2.8} />
                <ellipse cx={0} cy={-136} rx={14} ry={28} fill="#FEF08A" opacity={(0.55 + bloomP * 0.42) * pulse} />
                <circle cx={0} cy={-240} r={10} fill="#FDE047" />
              </g>
            );
          })()}
          {/* Pass 93 Legacy Upgrade 5: Symbolic Shadirvan Water Barakah — octagonal marble courtyard fountain with twin sparkling water arcs */}
          {realAction === "symbolic_shadirvan_water_barakah" && (() => {
            const flowP = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.92);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-122} r={58 + flowP * 78} fill="#38BDF8" opacity={(0.14 + flowP * 0.23) * pulse} />
                <polygon points="-76,-12 -52,-54 52,-54 76,-12 52,0 -52,0" fill="#E2E8F0" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-16} y={-142} width={32} height={88} rx={4} fill="#CBD5E1" stroke="#F5C76B" strokeWidth={2.2} />
                <ellipse cx={0} cy={-146} rx={36} ry={10} fill="#F5C76B" stroke="#FEF9C3" strokeWidth={2} />
                {[-1, 1].map((sgn, idx) => (
                  <path
                    key={idx}
                    d={`M ${sgn * 14} -144 Q ${sgn * (44 + flowP * 10)} -122 ${sgn * 48} -46`}
                    fill="none"
                    stroke="#7DD3FC"
                    strokeWidth={4}
                    strokeLinecap="round"
                    opacity={0.45 + flowP * 0.50}
                  />
                ))}
              </g>
            );
          })()}
          {/* Pass 92 Legacy Upgrade 8: Symbolic Minaret Fajr Beacon — slender limestone sanctuary minaret radiating concentric golden dawn rings */}
          {realAction === "symbolic_minaret_fajr_beacon" && (() => {
            const dawnP = easeInOut(clamp01(p / 0.82));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.88);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-204} r={52 + dawnP * 86} fill="#F5C76B" opacity={(0.16 + dawnP * 0.26) * pulse} />
                <circle cx={0} cy={-204} r={34 + dawnP * 52} fill="none" stroke="#FEF08A" strokeWidth={2.2} opacity={(0.36 + dawnP * 0.34) * pulse} />
                <rect x={-22} y={-168} width={44} height={168} rx={4} fill="#E2E8F0" stroke="#F5C76B" strokeWidth={2.6} />
                <rect x={-30} y={-174} width={60} height={12} rx={3} fill="#D97706" stroke="#FEF08A" strokeWidth={1.8} />
                <polygon points="0,-234 20,-174 -20,-174" fill="#0F766E" stroke="#F5C76B" strokeWidth={2.4} />
                <circle cx={0} cy={-240} r={6} fill="#FDE047" />
              </g>
            );
          })()}
          {/* Pass 95 Symbolic 1: Constantine Cirta Honey-Limestone & Gilded Bronze Astrolabe */}
          {realAction === "symbolic_constantine_limestone_astrolabe" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const rotDeg = (bloom * 92 + Math.sin(tSec * 1.74) * 4.5).toFixed(1);
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.74);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-186} r={54 + bloom * 78} fill="#38BDF8" opacity={(0.14 + bloom * 0.24) * pulse} />
                <rect x={-38} y={-96} width={76} height={96} rx={4} fill="#E8D6B8" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-38} y={-72} width={76} height={14} fill="#1D4ED8" />
                <rect x={-38} y={-40} width={76} height={12} fill="#0F766E" />
                <g transform={`translate(0, -172) rotate(${rotDeg})`}>
                  <circle cx={0} cy={0} r={48} fill="none" stroke="#F5C76B" strokeWidth={3.6} />
                  <circle cx={0} cy={0} r={32} fill="none" stroke="#38BDF8" strokeWidth={2.4} />
                  <line x1={-44} y1={0} x2={44} y2={0} stroke="#FEF3C7" strokeWidth={2.2} />
                  <line x1={0} y1={-44} x2={0} y2={44} stroke="#FEF3C7" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 95 Symbolic 2: Hebron Al-Khalil Hand-Blown Cobalt Glass Sanctuary Qandil */}
          {realAction === "symbolic_hebron_cobalt_qandil" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.18);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-188} r={56 + bloom * 80} fill="#1D4ED8" opacity={(0.16 + bloom * 0.26) * pulse} />
                <rect x={-36} y={-94} width={72} height={94} rx={4} fill="#E2D8C6" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-36} y={-62} width={36} height={14} fill="#1D4ED8" />
                <rect x={0} y={-62} width={36} height={14} fill="#F59E0B" />
                <rect x={-8} y={-158} width={16} height={64} fill="#D9A441" stroke="#FEF08A" strokeWidth={1.8} />
                <ellipse cx={0} cy={-188} rx={24} ry={30} fill="#1D4ED8" stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={0} cy={-188} rx={10} ry={14} fill="#FEF08A" opacity={(0.54 + bloom * 0.44) * pulse} />
              </g>
            );
          })()}
          {/* Pass 96 Symbolic 1: Zaragoza Aljafería Carved Alabaster Plinth & Gilded Brass Astrolabe */}
          {realAction === "symbolic_zaragoza_alabaster_astrolabe" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const rot = (bloom * 94 + Math.sin(tSec * 1.76) * 5).toFixed(1);
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.76);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-194} r={58 + bloom * 82} fill="#14B8A6" opacity={(0.14 + bloom * 0.24) * pulse} />
                <rect x={-38} y={-96} width={76} height={96} rx={4} fill="#F6EEE0" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-38} y={-72} width={76} height={14} fill="#B45309" />
                <rect x={-38} y={-38} width={76} height={14} fill="#0F766E" />
                <g transform={`translate(0, -194) rotate(${rot})`}>
                  <circle cx={0} cy={0} r={46} fill="none" stroke="#F5C76B" strokeWidth={3.6} />
                  <circle cx={0} cy={0} r={32} fill="none" stroke="#14B8A6" strokeWidth={2.4} />
                  <line x1={-44} y1={0} x2={44} y2={0} stroke="#FEF3C7" strokeWidth={2.2} />
                  <line x1={0} y1={-44} x2={0} y2={44} stroke="#FEF3C7" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 96 Symbolic 2: Alanya Kızıl Kule Seljuk Terracotta Brick & Pierced Brass Sanctuary Qandil */}
          {realAction === "symbolic_alanya_terracotta_qandil" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.20);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-188} r={56 + bloom * 80} fill="#C2410C" opacity={(0.16 + bloom * 0.26) * pulse} />
                <rect x={-36} y={-94} width={72} height={94} rx={4} fill="#B4532A" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-36} y={-62} width={36} height={14} fill="#E8D6B8" />
                <rect x={0} y={-62} width={36} height={14} fill="#F59E0B" />
                <rect x={-8} y={-158} width={16} height={64} fill="#D9A441" stroke="#FEF08A" strokeWidth={1.8} />
                <ellipse cx={0} cy={-188} rx={24} ry={30} fill="#C2410C" stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={0} cy={-188} rx={10} ry={14} fill="#FEF08A" opacity={(0.54 + bloom * 0.44) * pulse} />
              </g>
            );
          })()}
          {/* Pass 97 Symbolic 1: Basra Shatt al-Arab Palm-Limestone & Gilded Bronze Astrolabe */}
          {realAction === "symbolic_basra_limestone_astrolabe" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const rotDeg = (bloom * 94 + Math.sin(tSec * 1.76) * 4.5).toFixed(1);
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.76);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-186} r={54 + bloom * 78} fill="#10B981" opacity={(0.14 + bloom * 0.24) * pulse} />
                <rect x={-38} y={-96} width={76} height={96} rx={4} fill="#ECDCBC" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-38} y={-72} width={76} height={14} fill="#047857" />
                <rect x={-38} y={-40} width={76} height={12} fill="#D97706" />
                <g transform={`translate(0, -172) rotate(${rotDeg})`}>
                  <circle cx={0} cy={0} r={48} fill="none" stroke="#F5C76B" strokeWidth={3.6} />
                  <circle cx={0} cy={0} r={32} fill="none" stroke="#10B981" strokeWidth={2.4} />
                  <line x1={-44} y1={0} x2={44} y2={0} stroke="#FEF3C7" strokeWidth={2.2} />
                  <line x1={0} y1={-44} x2={0} y2={44} stroke="#FEF3C7" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 97 Symbolic 2: Hyderabad Charminar Jade-Enamel & Brass Sanctuary Qandil */}
          {realAction === "symbolic_hyderabad_charminar_qandil" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.20);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-188} r={56 + bloom * 80} fill="#0F766E" opacity={(0.16 + bloom * 0.26) * pulse} />
                <rect x={-36} y={-94} width={72} height={94} rx={4} fill="#E8DECC" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-36} y={-62} width={36} height={14} fill="#0F766E" />
                <rect x={0} y={-62} width={36} height={14} fill="#F59E0B" />
                <rect x={-8} y={-158} width={16} height={64} fill="#D9A441" stroke="#FEF08A" strokeWidth={1.8} />
                <ellipse cx={0} cy={-188} rx={24} ry={30} fill="#0F766E" stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={0} cy={-188} rx={10} ry={14} fill="#FEF08A" opacity={(0.54 + bloom * 0.44) * pulse} />
              </g>
            );
          })()}
          {/* Pass 98 Symbolic 1: Málaga Alcazaba Carved Ivory-Stucco Plinth & Gilded Nasrid Brass Astrolabe */}
          {realAction === "symbolic_malaga_alcazaba_astrolabe" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const rot = (bloom * 96 + Math.sin(tSec * 1.78) * 5).toFixed(1);
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.78);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-194} r={58 + bloom * 82} fill="#10B981" opacity={(0.14 + bloom * 0.24) * pulse} />
                <rect x={-38} y={-96} width={76} height={96} rx={4} fill="#F8F2E6" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-38} y={-72} width={76} height={14} fill="#0F766E" />
                <rect x={-38} y={-38} width={76} height={14} fill="#B45309" />
                <g transform={`translate(0, -194) rotate(${rot})`}>
                  <circle cx={0} cy={0} r={46} fill="none" stroke="#F5C76B" strokeWidth={3.6} />
                  <circle cx={0} cy={0} r={32} fill="none" stroke="#10B981" strokeWidth={2.4} />
                  <line x1={-44} y1={0} x2={44} y2={0} stroke="#FEF3C7" strokeWidth={2.2} />
                  <line x1={0} y1={-44} x2={0} y2={44} stroke="#FEF3C7" strokeWidth={2.2} />
                  <circle cx={0} cy={0} r={8} fill="#FDE047" />
                </g>
              </g>
            );
          })()}
          {/* Pass 98 Symbolic 2: Elbasan Xhamia Mbret Carved Walnut-Limestone Pedestal & Pierced Brass Emerald Qandil */}
          {realAction === "symbolic_elbasan_walnut_qandil" && (() => {
            const bloom = easeInOut(clamp01(p / 0.80));
            const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.22);
            return (
              <g transform={`translate(${cx}, ${groundY - 8})`}>
                <circle cx={0} cy={-188} r={56 + bloom * 80} fill="#047857" opacity={(0.16 + bloom * 0.26) * pulse} />
                <rect x={-36} y={-94} width={72} height={94} rx={4} fill="#683A1C" stroke="#F5C76B" strokeWidth={2.4} />
                <rect x={-36} y={-62} width={36} height={14} fill="#F5EFE6" />
                <rect x={0} y={-62} width={36} height={14} fill="#10B981" />
                <rect x={-8} y={-158} width={16} height={64} fill="#D9A441" stroke="#FEF08A" strokeWidth={1.8} />
                <ellipse cx={0} cy={-188} rx={24} ry={30} fill="#047857" stroke="#F5C76B" strokeWidth={2.6} />
                <ellipse cx={0} cy={-188} rx={10} ry={14} fill="#FEF08A" opacity={(0.54 + bloom * 0.44) * pulse} />
              </g>
            );
          })()}
          {realAction !== "symbolic_open_book_revelation" &&
            realAction !== "symbolic_cordoba_alabaster_archway" &&
            realAction !== "symbolic_baghdad_astrolabe_meridian" &&
            realAction !== "symbolic_fez_cedar_octagram_arch" &&
            realAction !== "symbolic_qayrawan_meridian_sphere" &&
            realAction !== "symbolic_thuluth_easel_sanctuary" &&
            realAction !== "symbolic_silver_sundial_meridian" &&
            realAction !== "symbolic_shamsa_lectern_illumination" &&
            realAction !== "symbolic_brass_astrolabe_zenith" &&
            realAction !== "symbolic_samarkand_lapis_star_gilding" &&
            realAction !== "symbolic_walnut_armillary_meridian" &&
            realAction !== "symbolic_chains_shatter" &&
            realAction !== "symbolic_zellige_star_bloom" &&
            realAction !== "symbolic_silver_ewer_purification" &&
            realAction !== "symbolic_brass_chandelier_constellation" &&
            realAction !== "symbolic_sadaqah_grain_abundance" &&
            realAction !== "symbolic_astrolabe_meridian_rose" &&
            realAction !== "symbolic_pomegranate_courtyard_bloom" &&
            realAction !== "symbolic_kufic_vellum_scroll" &&
            realAction !== "symbolic_sabil_marble_arch_spring" &&
            realAction !== "symbolic_cypress_courtyard_dawn" &&
            realAction !== "symbolic_brass_dallah_barakah_hearth" &&
            realAction !== "symbolic_olive_bough_sunrise_canopy" &&
            realAction !== "symbolic_brass_mabkhara_fragrant_mist" &&
            realAction !== "symbolic_mizan_balance_sanctuary" &&
            realAction !== "symbolic_orange_blossom_fountain" &&
            realAction !== "symbolic_waqf_illuminated_lectern" &&
            realAction !== "symbolic_andalus_myrtle_fountain" &&
            realAction !== "symbolic_amber_mihrab_qandil_bloom" &&
            realAction !== "symbolic_marble_sahn_rain_ripples" &&
            realAction !== "symbolic_damascus_fanous_archway" &&
            realAction !== "symbolic_travertine_sundial_meridian" &&
            realAction !== "symbolic_oasis_well_starlight" &&
            realAction !== "symbolic_saffron_brazier_embers" &&
            realAction !== "symbolic_cedar_sand_clepsydra" &&
            realAction !== "symbolic_turquoise_mosaic_fanous" &&
            realAction !== "symbolic_emerald_qandil_sanctuary" &&
            realAction !== "symbolic_wudu_fountain_stream" &&
            realAction !== "symbolic_brass_meridian_orrery" &&
            realAction !== "symbolic_sapphire_mihrab_qandil" &&
            realAction !== "symbolic_emerald_armillary_zenith" &&
            realAction !== "symbolic_jade_mishkat_courtyard_glow" &&
            realAction !== "symbolic_brass_qibla_armillary" &&
            realAction !== "symbolic_emerald_courtyard_fanous" &&
            realAction !== "symbolic_cordoba_brass_sundial" &&
            realAction !== "symbolic_cordoba_crescent_qandil" &&
            realAction !== "symbolic_bukhara_turquoise_dome_glow" &&
            realAction !== "symbolic_cordoba_amber_arch_radiance" &&
            realAction !== "symbolic_fez_water_astrolabe" &&
            realAction !== "symbolic_qarawiyyin_bronze_fanous" &&
            realAction !== "symbolic_alhambra_muqarnas_arch" &&
            realAction !== "symbolic_granada_brass_quadrant" &&
            realAction !== "symbolic_granada_celestial_globe" &&
            realAction !== "symbolic_alhambra_cobalt_qandil" &&
            realAction !== "symbolic_samarkand_meridian_sextant" &&
            realAction !== "symbolic_qayrawan_equatorial_ring" &&
            realAction !== "symbolic_qayrawan_amber_qandil" &&
            realAction !== "symbolic_sultan_hassan_amber_qandil" &&
            realAction !== "symbolic_damascus_equatorial_sundial" &&
            realAction !== "symbolic_cordoba_mezquita_chandelier" &&
            realAction !== "symbolic_maragheh_mural_quadrant" &&
            realAction !== "symbolic_alquds_olive_qandil" &&
            realAction !== "symbolic_toledo_brass_astrolabe" &&
            realAction !== "symbolic_tlemcen_bronze_qandil" &&
            realAction !== "symbolic_palermo_brass_astrolabe" &&
            realAction !== "symbolic_edirne_tulip_qandil" &&
            realAction !== "symbolic_fustat_brass_astrolabe" &&
            realAction !== "symbolic_tlemcen_amber_qandil" &&
            realAction !== "symbolic_merv_brass_armillary" &&
            realAction !== "symbolic_marrakech_koutoubia_qandil" &&
            realAction !== "symbolic_merv_sanjar_armillary" &&
            realAction !== "symbolic_tabriz_cobalt_qandil" &&
            realAction !== "symbolic_merv_wisdom_balance" &&
            realAction !== "symbolic_yazd_turquoise_qandil" &&
            realAction !== "symbolic_mardin_water_clock" &&
            realAction !== "symbolic_multan_cobalt_qandil" &&
            realAction !== "symbolic_khiva_majolica_sundial" &&
            realAction !== "symbolic_seville_bronze_qandil" &&
            realAction !== "symbolic_rayy_mural_sextant" &&
            realAction !== "symbolic_zanzibar_coral_qandil" &&
            realAction !== "symbolic_sivas_seljuk_sundial" &&
            realAction !== "symbolic_sivas_turquoise_qandil" &&
            realAction !== "symbolic_samarra_malwiya_dial" &&
            realAction !== "symbolic_kilwa_coral_qandil" &&
            realAction !== "symbolic_qazvin_meridian_ring" &&
            realAction !== "symbolic_tunis_zaytuna_qandil" &&
            realAction !== "symbolic_balkh_lapis_astrolabe" &&
            realAction !== "symbolic_meknes_emerald_qandil" &&
            realAction !== "symbolic_divrigi_sandstone_sundial" &&
            realAction !== "symbolic_nablus_olive_qandil" &&
            realAction !== "symbolic_ghazni_marble_astrolabe" &&
            realAction !== "symbolic_tetouan_turquoise_qandil" &&
            realAction !== "symbolic_erzurum_basalt_quadrant" &&
            realAction !== "symbolic_sfax_aghlabid_qandil" &&
            realAction !== "symbolic_bidar_bidri_astrolabe" &&
            realAction !== "symbolic_sheki_shebeke_qandil" &&
            realAction !== "symbolic_diyarbakir_basalt_sundial" &&
            realAction !== "symbolic_thatta_kashi_qandil" &&
            realAction !== "symbolic_kayseri_tufa_astrolabe" &&
            realAction !== "symbolic_bijapur_dome_qandil" &&
            realAction !== "symbolic_turkistan_timurid_astrolabe" &&
            realAction !== "symbolic_golconda_deccan_qandil" &&
            realAction !== "symbolic_baku_shirvanshah_astrolabe" &&
            realAction !== "symbolic_mombasa_coral_qandil" &&
            realAction !== "symbolic_nakhchivan_turquoise_astrolabe" &&
            realAction !== "symbolic_taza_bronze_qandil" &&
            realAction !== "symbolic_qayrawan_teak_minbar_arch" &&
            realAction !== "symbolic_samarkand_brass_sextant" &&
            realAction !== "symbolic_konya_turquoise_star_arch" &&
            realAction !== "symbolic_baghdad_brass_armillary" &&
            realAction !== "symbolic_nishapur_brass_torquetum" &&
            realAction !== "symbolic_iznik_enamelled_qandil" &&
            realAction !== "symbolic_shakhrisabz_majolica_astrolabe" &&
            realAction !== "symbolic_essaouira_atlantic_qandil" &&
            realAction !== "symbolic_plovdiv_dzhumaya_sundial" &&
            realAction !== "symbolic_malacca_teak_qandil" &&
            realAction !== "symbolic_ardabil_cobalt_astrolabe" &&
            realAction !== "symbolic_ahmadabad_brass_qandil" &&
            realAction !== "symbolic_alula_sandstone_astrolabe" &&
            realAction !== "symbolic_turpan_emin_qandil" &&
            realAction !== "symbolic_scale_mizan" &&
            realAction !== "symbolic_seed_to_olive_tree" &&
            realAction !== "symbolic_hourglass_and_dawn" &&
            realAction !== "symbolic_fountain_mercy" &&
            realAction !== "symbolic_razgrad_ibrahim_sundial" &&
            realAction !== "symbolic_aceh_camphor_qandil" &&
            realAction !== "symbolic_ganja_turquoise_astrolabe" &&
            realAction !== "symbolic_kutahya_ceramic_qandil" &&
            realAction !== "symbolic_nain_stucco_astrolabe" &&
            realAction !== "symbolic_jaunpur_atala_qandil" &&
            realAction !== "symbolic_storm_to_sunlight" &&
            realAction !== "symbolic_unlock_sanctuary_gate" &&
            realAction !== "symbolic_shield_and_dhikr" &&
            realAction !== "symbolic_mushaf_light" &&
            realAction !== "symbolic_rain_revival" &&
            realAction !== "symbolic_fortress_shield" &&
            realAction !== "symbolic_shumen_tombul_sundial" &&
            realAction !== "symbolic_tripoli_mansouri_qandil" &&
            realAction !== "symbolic_lantern_constellation" &&
            realAction !== "symbolic_well_living_water" &&
            realAction !== "symbolic_mihrab_dawn_bloom" &&
            realAction !== "symbolic_olive_oil_lamp_ignite" &&
            realAction !== "symbolic_hama_ablaq_astrolabe" &&
            realAction !== "symbolic_xian_celadon_qandil" &&
            realAction !== "symbolic_amanah_cedar_chest" &&
            realAction !== "symbolic_stone_trough_spring" &&
            realAction !== "symbolic_mihrab_lantern_ascend" &&
            realAction !== "symbolic_crescent_minaret_rise" &&
            realAction !== "symbolic_silistra_danube_sundial" &&
            realAction !== "symbolic_mahdia_sanctuary_qandil" &&
            realAction !== "symbolic_qandil_dome_light" &&
            realAction !== "symbolic_zamzam_well_overflow" &&
            realAction !== "symbolic_mabkhara_oud_plume" &&
            realAction !== "symbolic_octagonal_fountain_bloom" &&
            realAction !== "symbolic_honey_healing_stream" &&
            realAction !== "symbolic_qibla_sundial_alignment" &&
            realAction !== "symbolic_zavareh_stucco_astrolabe" &&
            realAction !== "symbolic_mandu_sandstone_qandil" &&
            realAction !== "symbolic_ruse_danube_sundial" &&
            realAction !== "symbolic_taroudant_sanctuary_qandil" &&
            realAction !== "symbolic_rahle_mushaf_bloom" &&
            realAction !== "symbolic_well_bucket_rising" &&
            realAction !== "symbolic_astrolabe_celestial_rings" &&
            realAction !== "symbolic_mihrab_niche_qandil" &&
            realAction !== "symbolic_mihrab_celestial_astrolabe" &&
            realAction !== "symbolic_saff_lantern_arcade" &&
            realAction !== "symbolic_bulgar_limestone_astrolabe" &&
            realAction !== "symbolic_gulbarga_vault_qandil" &&
            realAction !== "symbolic_astrolabe_celestial_align" &&
            realAction !== "symbolic_olive_sapling_barakah" &&
            realAction !== "symbolic_arch_saff_lantern_row" &&
            realAction !== "symbolic_copper_ibrik_mercy_stream" &&
            realAction !== "symbolic_arch_dividers_blueprint" &&
            realAction !== "symbolic_qibla_compass_meridian" &&
            realAction !== "symbolic_shadirvan_water_barakah" &&
            realAction !== "symbolic_minaret_fajr_beacon" &&
            realAction !== "symbolic_zamzam_copper_fountain_stream" &&
            realAction !== "symbolic_mihrab_crescent_qandil_constellation" &&
            realAction !== "symbolic_clepsydra_golden_drops" &&
            realAction !== "symbolic_iftar_crescent_lantern" &&
            realAction !== "symbolic_kyustendil_fatih_sundial" &&
            realAction !== "symbolic_tozeur_oasis_qandil" &&
            realAction !== "symbolic_constantine_limestone_astrolabe" &&
            realAction !== "symbolic_hebron_cobalt_qandil" &&
            realAction !== "symbolic_zaragoza_alabaster_astrolabe" &&
            realAction !== "symbolic_alanya_terracotta_qandil" &&
            realAction !== "symbolic_basra_limestone_astrolabe" &&
            realAction !== "symbolic_hyderabad_charminar_qandil" &&
            realAction !== "symbolic_malaga_alcazaba_astrolabe" &&
            realAction !== "symbolic_elbasan_walnut_qandil" &&
            realAction !== "symbolic_mashrabiya_sunbeam_lattice" &&
            realAction !== "symbolic_kufic_scroll_illumination" &&
            realAction !== "symbolic_qibla_sundial_meridian" &&
            realAction !== "symbolic_garden_water_aqueduct" &&
            realAction !== "symbolic_oasis_aqueduct_bloom" &&
            realAction !== "symbolic_muqarnas_starlight_vault" &&
            realAction !== "symbolic_muqarnas_gold_dome" &&
            realAction !== "symbolic_ibrik_spring_basin" &&
            realAction !== "symbolic_zellige_star_vault" &&
            realAction !== "symbolic_zamzam_marble_fountain" &&
            realAction !== "symbolic_ceramic_qandil_constellation" &&
            realAction !== "symbolic_citrus_courtyard_fountain" && (

            <g>
              {[0, 1, 2, 3].map((i) => {
                const f = ((tSec * 0.55 + i / 4) % 1 + 1) % 1;
                const env = Math.sin(f * Math.PI);
                return (
                  <ellipse
                    key={i}
                    cx={cx}
                    cy={groundY}
                    rx={24 + f * 260}
                    ry={(24 + f * 260) * 0.25}
                    fill="none"
                    stroke={rim}
                    strokeWidth={3.2 * (1 - f * 0.5)}
                    opacity={env * 0.72}
                  />
                );
              })}
              <ellipse cx={cx} cy={groundY - 170} rx={120 + p * 80} ry={120 + p * 80} fill={rim} opacity={0.18 + p * 0.18} />
            </g>
          )}
        </svg>
      </AbsoluteFill>
    );
  }

  // Smooth multi-stage real-action choreographies for 2D articulated believer!
  let curX = interpolate(easeInOut(p), [0, 1], [startX, endX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let curY = groundY;
  let curFacing: 1 | -1 = facing;
  let rig: SvgPoseRig;
  let showSecond = Boolean(hasSecondPerson);
  let secondX = secondPersonX ?? 680;
  let secondRig: SvgPoseRig = poseNameToRig(secondPersonPose || "receive", phase + 1.4);
  let secondFacing: 1 | -1 = facing === 1 ? -1 : 1;

  const breathWave = Math.sin(tSec * 2.4);
  const withBreath = (base: SvgPoseRig): SvgPoseRig => ({
    ...base,
    pelvisDrop: base.pelvisDrop + breathWave * 1.1,
    torsoLean: base.torsoLean + breathWave * 0.014,
    headTilt: base.headTilt - breathWave * 0.012,
  });

  if (realAction === "pray_salah_sujood") {
    curX = cx - 15;
    curFacing = 1;
    if (p < 0.35) rig = blendRig(RIG_IDLE, RIG_RUKU, easeInOut(p / 0.35));
    else if (p < 0.62) rig = blendRig(RIG_RUKU, RIG_KNEEL, easeInOut((p - 0.35) / 0.27));
    else rig = blendRig(RIG_KNEEL, RIG_SUJOOD, easeInOut((p - 0.62) / 0.28));
  } else if (realAction === "raise_hands_dua" || realAction === "wake_fajr_dawn") {
    curX = cx;
    const raiseU = easeInOut(clamp01(p / 0.52));
    const duaSway = Math.sin(tSec * 1.85) * 0.065 * raiseU;
    const baseDua: SvgPoseRig = {
      ...RIG_DUA,
      torsoLean: RIG_DUA.torsoLean + duaSway * 0.45,
      headTilt: RIG_DUA.headTilt - duaSway * 0.75,
      lShoulder: RIG_DUA.lShoulder + duaSway * 1.2,
      rShoulder: RIG_DUA.rShoulder + duaSway * 1.35,
      lElbow: RIG_DUA.lElbow + duaSway * 0.6,
      rElbow: RIG_DUA.rElbow + duaSway * 0.6,
    };
    rig = blendRig(realAction === "wake_fajr_dawn" ? RIG_KNEEL : RIG_IDLE, baseDua, raiseU);
  } else if (
    realAction === "give_sadaqah" ||
    realAction === "offer_iftar_dates_brother" ||
    realAction === "share_charity_bowl_brother" ||
    realAction === "share_hospitality_lentil_brother" ||
    realAction === "share_dates_milk_brother" ||
    realAction === "share_hospitality_honey_milk_brother" ||
    realAction === "share_honey_milk_goblet_brother" ||
    realAction === "share_hospitality_tea_brother" ||
    realAction === "share_hospitality_fig_platter_brother" ||
    realAction === "share_cardamom_qahwa_brother" ||
    realAction === "share_mint_tea_brother" ||
    realAction === "share_pomegranate_goblet_brother" ||
    realAction === "share_barley_broth_brother" ||
    realAction === "share_chamomile_tea_brother" ||
    realAction === "share_mint_tea_pistachio_brother" ||
    realAction === "share_warm_kaak_samovar_brother" ||
    realAction === "share_spearmint_tea_brother" ||
    realAction === "share_hibiscus_carafe_brother" ||
    realAction === "share_cardamom_elixir_brother" ||
    realAction === "share_pistachio_qatayef_brother" ||
    realAction === "share_almond_sharbat_dates_brother" ||
    realAction === "share_saffron_honey_figs_brother" ||
    realAction === "share_fig_maamoul_brother" ||
    realAction === "share_cordoba_halwa_brother" ||
    realAction === "share_fez_sfouf_brother" ||
    realAction === "share_saffron_dates_brother" ||
    realAction === "share_pistachio_halwa_brother" ||
    realAction === "share_honey_halwa_brother" ||
    realAction === "share_almond_briouat_brother" ||
    realAction === "share_maqrud_sofra_brother" ||
    realAction === "share_maqrud_pastry_brother" ||
    realAction === "share_samarkand_apricot_brother" ||
    realAction === "share_damascus_pistachio_brother" ||
    realAction === "share_alquds_kaak_brother" ||
    realAction === "share_sanaa_sidr_sofra_brother" ||
          realAction === "share_edirne_halva_brother" ||
          realAction === "share_tlemcen_almond_brother" ||
          realAction === "share_nizwa_halwa_brother" ||
            realAction === "share_muscat_kahwa_sofra_brother" ||
          realAction === "share_chinguetti_tea_brother" ||
          realAction === "share_harar_qishr_brother" ||
          realAction === "share_tarim_sidr_brother" ||
          realAction === "share_zabid_qahwa_brother" ||
          realAction === "share_lamu_kahawa_brother" ||
          realAction === "share_kilwa_qahwa_brother" ||
          realAction === "share_mostar_sofra_brother" ||
          realAction === "share_kano_ginger_brother" ||
          realAction === "share_shibam_qishr_brother" ||
          realAction === "share_sohar_halwa_brother" ||
          realAction === "share_prizren_halva_brother" ||
          realAction === "share_srinagar_kahwa_brother" ||
          realAction === "share_berat_kahwa_brother" ||
          realAction === "share_travnik_kahwa_brother" ||
          realAction === "share_kazan_tea_brother" ||
          realAction === "share_baku_tea_brother" ||
          realAction === "share_gaziantep_kahwa_brother" ||
          realAction === "share_safranbolu_kahwa_brother" ||
          realAction === "share_plovdiv_baklava_brother" ||
          realAction === "share_ohrid_kahwa_brother" ||
          realAction === "share_skopje_kahwa_brother" ||
          realAction === "share_razgrad_halva_brother" ||
          realAction === "share_shkodra_kahwa_brother" ||
          realAction === "share_bitola_kahwa_brother" ||
          realAction === "share_shumen_baklava_brother" ||
          realAction === "share_vidin_kahwa_brother" ||
          realAction === "share_silistra_halva_brother" ||
          realAction === "share_tetovo_kahwa_brother" ||
          realAction === "share_ruse_baklava_brother" ||
          realAction === "share_kyustendil_baklava_brother" ||
          realAction === "share_samokov_kahwa_brother" ||
          realAction === "share_kardzhali_kahwa_brother" ||
          realAction === "share_haskovo_kahwa_brother" ||
          realAction === "share_sliven_kahwa_brother" ||
          realAction === "share_stara_zagora_kahwa_brother" ||
    realAction === "share_baklava_sofra_brother" ||
    realAction === "share_damascus_maamoul_brother" ||
            realAction === "share_damascus_fig_maamoul_brother" ||
    realAction === "share_medina_ajwa_sofra_brother"
  ) {
    showSecond = true;
    const approach = clamp01(p / 0.45);
    const settleBlend = easeInOut(clamp01((p - 0.36) / 0.14));
    const handoff = easeOut(clamp01((p - 0.44) / 0.36));
    curX = lerp(255, 425, easeInOut(approach));
    secondX = 630;
    const giveRig = blendRig(RIG_IDLE, RIG_GIVE, handoff);
    rig = blendRig(makeWalkRig(phase, { carry: true }), giveRig, settleBlend);
    secondRig = blendRig(RIG_IDLE, RIG_RECEIVE, handoff);
  } else if (realAction === "kindle_sanctuary_beacon_torch") {
    curX = cx - 42;
    curFacing = 1;
    const igniteU = easeInOut(clamp01((p - 0.12) / 0.48));
    const flameHold = Math.sin(tSec * 2.6) * 0.045 * igniteU;
    const kindleRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.12 - igniteU * 0.04,
      headTilt: -0.22 * igniteU,
      lShoulder: -0.22,
      lElbow: 0.48,
      rShoulder: 1.92 + flameHold,
      rElbow: 0.34 - flameHold * 0.6,
      robeFlare: 0.18 + igniteU * 0.06,
    };
    rig = blendRig(RIG_IDLE, kindleRig, igniteU);
  } else if (realAction === "hang_sanctuary_star_qandil") {
    curX = cx - 46;
    curFacing = 1;
    const liftU = easeInOut(clamp01((p - 0.10) / 0.50));
    const gentleHold = Math.sin(tSec * 2.3) * 0.04 * liftU;
    const qandilRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: -2,
      torsoLean: -0.07 * liftU,
      headTilt: -0.24 * liftU,
      lShoulder: 0.52 * liftU,
      lElbow: 0.50,
      rShoulder: 2.02 + gentleHold,
      rElbow: 0.28 - gentleHold * 0.5,
      robeFlare: 0.16 + liftU * 0.06,
    };
    rig = blendRig(RIG_IDLE, qandilRig, liftU);
  } else if (realAction === "kindle_mihrab_three_lamp") {
    curX = cx - 48;
    curFacing = 1;
    const reachU = easeInOut(clamp01((p - 0.10) / 0.46));
    const flameSway = Math.sin(tSec * 2.5) * 0.045 * reachU;
    const candRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 1,
      torsoLean: -0.05 * reachU,
      headTilt: -0.22 * reachU,
      lShoulder: 0.36 * reachU,
      lElbow: 0.52,
      rShoulder: 1.94 + flameSway,
      rElbow: 0.30 - flameSway * 0.5,
      robeFlare: 0.16 + reachU * 0.06,
    };
    rig = blendRig(RIG_IDLE, candRig, reachU);
  } else if (realAction === "kindle_courtyard_olive_brazier") {
    curX = cx - 50;
    curFacing = 1;
    const stoopU = easeInOut(clamp01((p - 0.12) / 0.44));
    const riseU = easeInOut(clamp01((p - 0.66) / 0.26));
    const low = stoopU * (1 - riseU * 0.62);
    const brazierRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 14 * low,
      torsoLean: 0.26 * low,
      headTilt: 0.22 * low - 0.12 * riseU,
      lShoulder: 0.38 * stoopU,
      lElbow: 0.56,
      rShoulder: 1.04 * stoopU - 0.28 * riseU,
      rElbow: 0.40,
      robeFlare: 0.18 + low * 0.08,
    };
    rig = blendRig(RIG_IDLE, brazierRig, stoopU);
  } else if (realAction === "tend_courtyard_olive_qandil") {
    curX = cx - 54;
    curFacing = 1;
    const reachU = easeInOut(clamp01((p - 0.10) / 0.46));
    const sway = Math.sin(tSec * 2.4) * 0.045 * reachU;
    const qandilRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 1,
      torsoLean: -0.06 * reachU,
      headTilt: -0.24 * reachU,
      lShoulder: 0.42 * reachU,
      lElbow: 0.58,
      rShoulder: 1.88 + sway,
      rElbow: 0.28 - sway * 0.4,
      robeFlare: 0.16 + reachU * 0.06,
    };
    rig = blendRig(RIG_IDLE, qandilRig, reachU);
  } else if (realAction?.startsWith("hoist_")) {
    curX = cx - 56;
    curFacing = 1;
    const hoistU = easeInOut(clamp01((p - 0.10) / 0.52));
    const pull = Math.sin(hoistU * Math.PI * 2) * 0.12;
    const winchRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 4 * Math.sin(hoistU * Math.PI),
      torsoLean: -0.08 * hoistU,
      headTilt: -0.22 * hoistU,
      lShoulder: 0.92 * hoistU - pull,
      lElbow: 0.44,
      rShoulder: 1.24 * hoistU + pull,
      rElbow: 0.34,
      robeFlare: 0.16 + hoistU * 0.06,
    };
    rig = blendRig(RIG_IDLE, winchRig, hoistU);
  } else if (realAction === "kindle_sanctuary_mabkhara_brazier") {
    curX = cx - 54;
    curFacing = 1;
    const stoopU = easeInOut(clamp01((p - 0.12) / 0.44));
    const riseU = easeInOut(clamp01((p - 0.66) / 0.26));
    const low = stoopU * (1 - riseU * 0.58);
    const mabkharaRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 12 * low,
      torsoLean: 0.24 * low,
      headTilt: 0.20 * low - 0.10 * riseU,
      lShoulder: 0.40 * stoopU,
      lElbow: 0.54,
      rShoulder: 1.06 * stoopU - 0.24 * riseU,
      rElbow: 0.38,
      robeFlare: 0.18 + low * 0.07,
    };
    rig = blendRig(RIG_IDLE, mabkharaRig, stoopU);
  } else if (realAction === "gild_mushaf_scriptorium_desk") {
    curX = cx - 54;
    curFacing = 1;
    const gildU = easeInOut(clamp01((p - 0.12) / 0.48));
    const penSweep = Math.sin(tSec * 3.0) * 0.05 * gildU;
    const scriptoriumRig: SvgPoseRig = {
      ...RIG_IDLE,
      pelvisDrop: 12 * gildU,
      torsoLean: 0.24 * gildU,
      headTilt: 0.22 * gildU,
      lShoulder: 0.44 * gildU,
      lElbow: 0.56,
      rShoulder: 1.04 * gildU + penSweep,
      rElbow: 0.38,
      robeFlare: 0.18 + gildU * 0.07,
    };
    rig = blendRig(RIG_IDLE, scriptoriumRig, gildU);
  } else if (realAction === "reconcile_two_brothers") {
    showSecond = true;
    // Start facing each other from distance (avoid abrupt 1-frame 180° flip!) -> hesitant pause -> warm walk together -> embrace/handshake!
    curFacing = 1;
    secondFacing = -1;
    const hesitate = 1 - easeInOut(clamp01(p / 0.18));
    const meetP = easeInOut(clamp01((p - 0.16) / 0.56));
    curX = lerp(245, cx - 78, meetP);
    secondX = lerp(795, cx + 78, meetP);
    const walkInBlend = easeInOut(clamp01((p - 0.14) / 0.10)) * (1 - easeInOut(clamp01((p - 0.66) / 0.12)));
    const reach = easeInOut(clamp01((p - 0.70) / 0.24));
    const hesitantIdle: SvgPoseRig = { ...RIG_IDLE, headTilt: 0.20 * hesitate, torsoLean: -0.05 * hesitate };
    const endRig = blendRig(hesitantIdle, RIG_GIVE, reach);
    rig = blendRig(endRig, makeWalkRig(phase), walkInBlend);
    secondRig = blendRig(endRig, makeWalkRig(phase + 1.2), walkInBlend);
  } else if (realAction === "break_sin_chains") {
    curX = cx;
    const strainOsc = Math.sin(tSec * 9.5) * 0.035 * (1 - easeInOut(clamp01((p - 0.38) / 0.12)));
    const strainRig: SvgPoseRig = {
      ...RIG_CHAIN_STRAIN,
      torsoLean: RIG_CHAIN_STRAIN.torsoLean + strainOsc,
      rShoulder: RIG_CHAIN_STRAIN.rShoulder + strainOsc * 1.4,
      lShoulder: RIG_CHAIN_STRAIN.lShoulder - strainOsc * 1.4,
    };
    rig = blendRig(strainRig, RIG_VICTORY, easeInOut(clamp01((p - 0.42) / 0.32)));
  } else if (realAction === "carry_burden_to_relief") {
    const walkU = clamp01(p / 0.48);
    curX = lerp(285, cx, easeInOut(walkU));
    const releaseBlend = easeInOut(clamp01((p - 0.42) / 0.46));
    const walkWeight = 1 - easeInOut(clamp01((p - 0.40) / 0.14));
    const reliefRig = blendRig(RIG_HUNCHED, RIG_VICTORY, releaseBlend);
    rig = blendRig(reliefRig, makeWalkRig(phase * 0.75, { hunched: true }), walkWeight);
  } else if (realAction === "shield_deflect_trials") {
    curX = cx - 95;
    const braceU = easeOut(clamp01(p / 0.28));
    const r1 = Math.sin(clamp01((p - 0.32) / 0.18) * Math.PI);
    const r2 = Math.sin(clamp01((p - 0.64) / 0.18) * Math.PI);
    const recoil = r1 * r1 * 0.11 + r2 * r2 * 0.09;
    const activeShield: SvgPoseRig = {
      ...RIG_SHIELD,
      pelvisShiftX: RIG_SHIELD.pelvisShiftX - recoil * 28,
      torsoLean: RIG_SHIELD.torsoLean - recoil * 0.7,
      rShoulder: RIG_SHIELD.rShoulder + recoil * 0.45,
    };
    rig = blendRig(RIG_IDLE, activeShield, braceU);
  } else if (realAction === "climb_ascending_steps") {
    const climbP = easeInOut(clamp01(p / 0.82));
    curX = lerp(260, 760, climbP);
    curY = lerp(groundY, groundY - 165, climbP);
    const summitBlend = easeInOut(clamp01((p - 0.76) / 0.22));
    rig = blendRig(makeWalkRig(phase * 1.15, { climb: true }), RIG_VICTORY, summitBlend);
  } else if (realAction === "calibrate_brass_astrolabe_sky") {
    curX = cx - 28;
    const raiseU = easeInOut(clamp01(p / 0.56));
    const sweep = Math.sin(tSec * 1.9) * 0.06 * raiseU;
    const astroRig: SvgPoseRig = {
      ...RIG_IDLE,
      torsoLean: -0.08 * raiseU,
      headTilt: -0.30 * raiseU + sweep * 0.4,
      lShoulder: lerp(0.18, 0.88, raiseU) + sweep * 0.5,
      lElbow: lerp(0.35, 0.78, raiseU),
      rShoulder: lerp(0.24, 1.38, raiseU) + sweep,
      rElbow: lerp(0.35, 0.42, raiseU),
      robeFlare: 0.14 + raiseU * 0.08,
    };
    rig = blendRig(RIG_IDLE, astroRig, raiseU);
  } else if (realAction === "share_charity_bread_brother") {
    showSecond = true;
    const approach = clamp01(p / 0.44);
    const settleBlend = easeInOut(clamp01((p - 0.35) / 0.14));
    const handoff = easeOut(clamp01((p - 0.42) / 0.38));
    curX = lerp(260, 428, easeInOut(approach));
    secondX = 632;
    const giveRig = blendRig(RIG_IDLE, RIG_GIVE, handoff);
    rig = blendRig(makeWalkRig(phase, { carry: true }), giveRig, settleBlend);
    secondRig = blendRig(RIG_IDLE, RIG_RECEIVE, handoff);
  } else if (realAction === "read_open_quran") {
    curX = cx - 55;
    const pageTurnRaw = Math.sin(clamp01((p - 0.50) / 0.34) * Math.PI);
    const pageTurn = pageTurnRaw * pageTurnRaw;
    rig = {
      ...RIG_SIT_READ,
      torsoLean: RIG_SIT_READ.torsoLean + Math.sin(tSec * 2.1) * 0.055,
      headTilt: RIG_SIT_READ.headTilt + Math.sin(tSec * 2.1 - 0.4) * 0.04,
      rShoulder: RIG_SIT_READ.rShoulder + pageTurn * 0.16,
      rElbow: RIG_SIT_READ.rElbow - pageTurn * 0.22,
    };
  } else {
    // Smooth pose-to-pose morph between startPose & endPose (NEVER abrupt teleport!)
    const blendT = easeInOut(clamp01((p - 0.28) / 0.36));
    rig = blendRig(poseNameToRig(startPose, phase), poseNameToRig(endPose, phase), blendT);
  }
  rig = withBreath(rig);
  secondRig = withBreath(secondRig);

  const skMain = computeSvgSkeleton(curX, curY, 1.16, curFacing, rig);
  const skSecond = showSecond ? computeSvgSkeleton(secondX, groundY, 1.13, secondFacing, secondRig) : null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ opacity: enterSpring }}>
        {/* Action-Matched Interactive Props & Stage Geometry */}
        {realAction === "pray_salah_sujood" && p > 0.6 && (() => {
          const sujU = clamp01((p - 0.6) / 0.36);
          const rippleAlpha = easeOut(clamp01((p - 0.6) / 0.10)) * (1 - sujU * 0.35) * 0.68;
          return (
            <ellipse
              cx={cx + 20}
              cy={groundY}
              rx={50 + sujU * 360}
              ry={14 + sujU * 78}
              fill="none"
              stroke={rim}
              strokeWidth={3}
              opacity={rippleAlpha}
            />
          );
        })()}

        {realAction === "climb_ascending_steps" && (
          <g>
            {[0, 1, 2, 3, 4].map((idx) => {
              const sx = 240 + idx * 112;
              const sy = groundY - idx * 38;
              const lit = easeOut(clamp01((p - idx * 0.15) / 0.18));
              return (
                <g key={idx}>
                  <rect
                    x={sx}
                    y={sy}
                    width={126}
                    height={groundY - sy + 24}
                    rx={6}
                    fill={palette.cardBg}
                    stroke={rim}
                    strokeWidth={2.2}
                    opacity={0.55 + lit * 0.35}
                  />
                  <line
                    x1={sx + 4}
                    y1={sy + 2}
                    x2={sx + 122}
                    y2={sy + 2}
                    stroke={rim}
                    strokeWidth={4}
                    opacity={0.35 + lit * 0.6}
                  />
                </g>
              );
            })}
          </g>
        )}

        {(hasBook || realAction === "read_open_quran") && (
          <g transform={`translate(${curX + curFacing * 160}, ${groundY}) scale(1.1)`}>
            <ellipse cx={0} cy={-50} rx={78} ry={52} fill={rim} opacity={0.22 + 0.08 * Math.sin(tSec * 2.2)} />
            <line x1={-36} y1={0} x2={32} y2={-48} stroke={rim} strokeWidth={6} strokeLinecap="round" />
            <line x1={36} y1={0} x2={-32} y2={-48} stroke={rim} strokeWidth={6} strokeLinecap="round" />
            <path d="M 0 -32 Q -32 -54 -64 -40 L -56 -22 Q -30 -34 0 -18 Q 30 -34 56 -22 L 64 -40 Q 32 -54 0 -32 Z" fill="#FAF5E6" stroke={rim} strokeWidth={2.4} />
            {/* Pass 16: C∞ ascending golden noor motes rising serenely from open Mushaf */}
            {[0, 1, 2].map((mi) => {
              const mp = (((tSec * 0.62 + mi * 0.333) % 1) + 1) % 1;
              const mSin = Math.sin(mp * Math.PI);
              return (
                <circle
                  key={`mushaf-mote-${mi}`}
                  cx={(mi - 1) * 24 + Math.sin(tSec * 1.8 + mi * 1.4) * 8}
                  cy={-44 - mp * 82}
                  r={3.2 * mSin + 0.8}
                  fill="#FFF7D4"
                  opacity={mSin * mSin * 0.72}
                />
              );
            })}
          </g>
        )}

        {realAction === "shield_deflect_trials" && (
          <g>
            <path
              d={`M ${skMain.rHand.x + curFacing * 18} ${skMain.rHand.y - 78} Q ${skMain.rHand.x + curFacing * 62} ${skMain.rHand.y - 45} ${skMain.rHand.x + curFacing * 58} ${skMain.rHand.y + 15} Q ${skMain.rHand.x + curFacing * 48} ${skMain.rHand.y + 70} ${skMain.rHand.x + curFacing * 18} ${skMain.rHand.y + 88} Q ${skMain.rHand.x - curFacing * 10} ${skMain.rHand.y + 66} ${skMain.rHand.x - curFacing * 8} ${skMain.rHand.y + 15} Q ${skMain.rHand.x - curFacing * 8} ${skMain.rHand.y - 45} ${skMain.rHand.x + curFacing * 18} ${skMain.rHand.y - 78} Z`}
              fill={palette.cardBg}
              stroke={rim}
              strokeWidth={5.5}
            />
            {[0, 1].map((w) => {
              const startP = w === 0 ? 0.22 : 0.54;
              const u = clamp01((p - startP) / 0.26);
              if (u <= 0.002 || u >= 0.998) return null;
              const hitX = skMain.rHand.x + curFacing * 56;
              const hitY = skMain.rHand.y - 18 + w * 28;
              const inU = clamp01(u / 0.48);
              const flightU = inU * (0.45 + 0.55 * inU);
              const boltOp = easeInOut(clamp01(u / 0.10)) * (1 - easeInOut(clamp01((u - 0.40) / 0.12))) * 0.88;
              const outU = clamp01((u - 0.46) / 0.54);
              const outEase = easeOut(outU);
              const burstOp = easeInOut(clamp01((u - 0.44) / 0.09)) * (1 - easeInOut(clamp01((u - 0.56) / 0.44))) * 0.92;
              const sx = lerp(hitX + curFacing * 360, hitX, flightU);
              const sy = lerp(hitY - 90, hitY, flightU);
              return (
                <g key={w}>
                  {boltOp > 0.005 && (
                    <line
                      x1={sx + curFacing * 55}
                      y1={sy - 14}
                      x2={sx}
                      y2={sy}
                      stroke="#94A3B8"
                      strokeWidth={5}
                      strokeLinecap="round"
                      opacity={boltOp}
                    />
                  )}
                  {burstOp > 0.005 && (
                    <g opacity={burstOp}>
                      <circle cx={hitX} cy={hitY} r={14 + outEase * 58} fill="none" stroke={rim} strokeWidth={3.5} />
                      <line x1={hitX} y1={hitY} x2={hitX + curFacing * (40 + outEase * 140)} y2={hitY - (30 + outEase * 110)} stroke={rim} strokeWidth={4} strokeLinecap="round" />
                      <line x1={hitX} y1={hitY} x2={hitX + curFacing * (30 + outEase * 120)} y2={hitY + (35 + outEase * 95)} stroke={rim} strokeWidth={3.5} strokeLinecap="round" />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* Pass 10: Pelvis-coupled floor ambient occlusion shadow & warm rim bounce pool beneath 2D silhouette */}
        {(() => {
          const dropNorm = clamp01(rig.pelvisDrop / 68);
          const shadowRx = 72 + dropNorm * 24;
          const shadowRy = 14 + dropNorm * 6;
          return (
            <g>
              {/* Pass 13: Soft chest-coupled backlight atmospheric rim halo for crisp 2D-in-3D figure-ground separation */}
              <ellipse
                cx={skMain.chest.x}
                cy={skMain.chest.y - 12}
                rx={98}
                ry={136}
                fill={rim}
                opacity={0.075 + 0.025 * Math.sin(tSec * 2.1)}
              />
              <ellipse cx={curX} cy={curY + 4} rx={shadowRx * 1.38} ry={shadowRy * 1.55} fill={rim} opacity={0.10 + dropNorm * 0.06} />
              <ellipse cx={curX} cy={curY + 3} rx={shadowRx} ry={shadowRy} fill="rgba(4, 7, 14, 0.44)" />
              {/* Pass 15: Tight inner contact-shadow umbra anchoring 2D silhouette cleanly onto 3D marble floor */}
              <ellipse cx={curX} cy={curY + 2} rx={shadowRx * 0.56} ry={shadowRy * 0.54} fill="rgba(2, 4, 10, 0.58)" />
            </g>
          );
        })()}

        <Articulated2DSvgPerson
          x={curX}
          groundY={curY}
          scale={1.16}
          facing={curFacing}
          rig={rig}
          fill={fill}
          backFill={backFill}
          rim={rim}
        />

        {/* Breaking Sin Chains: iron links snapping into golden burst (smooth crossfade & shockwave ramp) */}
        {realAction === "break_sin_chains" && (() => {
          const snapU = easeOut(clamp01((p - 0.40) / 0.34));
          const preShakeEnv = easeInOut(clamp01((p - 0.16) / 0.18)) * (1 - easeInOut(clamp01((p - 0.36) / 0.10)));
          const tremor = Math.sin(tSec * 28) * 2.8 * preShakeEnv;
          const midX = (skMain.lHand.x + skMain.rHand.x) * 0.5;
          const midY = (skMain.lHand.y + skMain.rHand.y) * 0.5;
          const sep = snapU * 135;
          const linkOp = 1 - snapU * 0.85;
          const rimBlend = easeInOut(clamp01(snapU / 0.22));
          const ringOp = easeInOut(clamp01(snapU / 0.14)) * (1 - snapU) * 0.86;
          return (
            <g>
              <rect
                x={midX - 58 - sep + tremor}
                y={midY - 14}
                width={52}
                height={28}
                rx={14}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={7}
                opacity={linkOp * (1 - rimBlend)}
              />
              <rect
                x={midX - 58 - sep + tremor}
                y={midY - 14}
                width={52}
                height={28}
                rx={14}
                fill="none"
                stroke={rim}
                strokeWidth={7}
                opacity={linkOp * rimBlend}
              />
              <rect
                x={midX + 6 + sep - tremor}
                y={midY - 14}
                width={52}
                height={28}
                rx={14}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={7}
                opacity={linkOp * (1 - rimBlend)}
              />
              <rect
                x={midX + 6 + sep - tremor}
                y={midY - 14}
                width={52}
                height={28}
                rx={14}
                fill="none"
                stroke={rim}
                strokeWidth={7}
                opacity={linkOp * rimBlend}
              />
              {ringOp > 0.005 && (
                <circle cx={midX} cy={midY} r={18 + snapU * 115} fill="none" stroke={rim} strokeWidth={4.5} opacity={ringOp} />
              )}
            </g>
          );
        })()}

        {/* Carry Burden to Relief: heavy shadow boulder dissolving into golden light as believer rises */}
        {realAction === "carry_burden_to_relief" && (() => {
          const dissolveU = easeInOut(clamp01((p - 0.42) / 0.36));
          const bx = skMain.chest.x - curFacing * 34;
          const by = skMain.chest.y - 36 - dissolveU * 85;
          return (
            <g>
              <ellipse
                cx={bx}
                cy={by}
                rx={44 * (1 - dissolveU * 0.6)}
                ry={34 * (1 - dissolveU * 0.6)}
                fill="#1E293B"
                stroke={rim}
                strokeWidth={2.5}
                opacity={(1 - dissolveU) * 0.92}
              />
              {dissolveU > 0.02 && (
                <circle cx={bx} cy={by} r={22 + dissolveU * 76} fill={rim} opacity={Math.sin(dissolveU * Math.PI) * 0.34} />
              )}
            </g>
          );
        })()}

        {/* Pass 13: Subtle C∞ ascending golden dua light-veil rays on raise_hands_dua & wake_fajr_dawn */}
        {(realAction === "raise_hands_dua" || realAction === "wake_fajr_dawn") && (() => {
          const duaRise = easeInOut(clamp01((p - 0.16) / 0.42));
          const midHandX = (skMain.lHand.x + skMain.rHand.x) * 0.5;
          const midHandY = (skMain.lHand.y + skMain.rHand.y) * 0.5;
          const shimmer = 0.72 + 0.28 * Math.sin(tSec * 2.4);
          return duaRise > 0.01 ? (
            <g opacity={duaRise * shimmer * 0.48}>
              <ellipse cx={midHandX} cy={midHandY - 22} rx={68 + duaRise * 42} ry={34 + duaRise * 22} fill={rim} opacity={0.28} />
              {[-24, 0, 24].map((dx, ri) => (
                <line
                  key={`dua-ray-${ri}`}
                  x1={midHandX + dx * 0.6}
                  y1={midHandY - 12}
                  x2={midHandX + dx * 2.2}
                  y2={midHandY - 145 - duaRise * 85}
                  stroke={rim}
                  strokeWidth={ri === 1 ? 4.2 : 2.6}
                  strokeLinecap="round"
                  opacity={0.42}
                />
              ))}
            </g>
          ) : null;
        })()}

        {(hasLantern || realAction === "carry_lantern_darkness") && (() => {
          const swingDeg = Math.sin(phase - 0.55) * 10.0 + Math.sin(tSec * 2.15 + 0.8) * 2.8;
          const flameBreath = 0.26 + 0.08 * Math.sin(tSec * 4.8) + 0.03 * Math.sin(tSec * 8.3);
          return (
            <g>
              {/* Pass 13: Warm lantern bounce pool projected onto stone floor directly below hand */}
              <ellipse cx={skMain.rHand.x} cy={curY + 2} rx={88 + flameBreath * 40} ry={16 + flameBreath * 10} fill={rim} opacity={flameBreath * 0.55} />
              <g transform={`translate(${skMain.rHand.x}, ${skMain.rHand.y}) rotate(${swingDeg})`}>
                <circle cx={0} cy={36} r={70 + flameBreath * 18} fill={rim} opacity={flameBreath} />
                <line x1={0} y1={0} x2={0} y2={16} stroke={rim} strokeWidth={2.6} />
                <polygon points="-13,18 13,18 16,44 0,58 -16,44" fill={rim} stroke="#FFF9E6" strokeWidth={2} />
              </g>
            </g>
          );
        })()}

        {/* Pass 11: Pelvis-coupled floor ambient occlusion shadow & warm rim bounce pool beneath secondary 2D silhouette */}
        {showSecond && (() => {
          const dropNorm2 = clamp01(secondRig.pelvisDrop / 68);
          const shadowRx2 = 68 + dropNorm2 * 22;
          const shadowRy2 = 13 + dropNorm2 * 6;
          return (
            <g>
              {/* Pass 15: Chest-coupled backlight atmospheric rim halo for crisp secondary 2D-in-3D separation | Pass 15: Balanced chest-coupled backlight atmospheric rim halo for secondary 2D silhouette */}
              {skSecond && (
                <ellipse
                  cx={skSecond.chest.x}
                  cy={skSecond.chest.y - 10}
                  rx={92}
                  ry={128}
                  fill={rim}
                  opacity={0.07 + 0.022 * Math.sin(tSec * 2.1 + 0.8)}
                />
              )}
              <ellipse cx={secondX} cy={groundY + 4} rx={shadowRx2 * 1.36} ry={shadowRy2 * 1.5} fill={rim} opacity={0.10 + dropNorm2 * 0.06} />
              <ellipse cx={secondX} cy={groundY + 3} rx={shadowRx2} ry={shadowRy2} fill="rgba(4, 7, 14, 0.42)" />
            </g>
          );
        })()}

        {showSecond && (
          <Articulated2DSvgPerson
            x={secondX}
            groundY={groundY}
            scale={1.13}
            facing={secondFacing}
            rig={secondRig}
            fill={secondFill}
            backFill={backFill}
            rim={rim}
          />
        )}

        {/* Pass 22: Engraved brass mariner astrolabe with golden celestial sighting arcs */}
        {realAction === "calibrate_brass_astrolabe_sky" && (() => {
          const sightU = easeInOut(clamp01((p - 0.14) / 0.52));
          const ax = skMain.rHand.x + curFacing * 18;
          const ay = skMain.rHand.y - 6;
          return (
            <g>
              <circle cx={ax} cy={ay} r={32 + sightU * 26} fill={rim} opacity={0.18 + sightU * 0.18} />
              <circle cx={ax} cy={ay} r={20} fill="none" stroke={rim} strokeWidth={3.5} />
              <circle cx={ax} cy={ay} r={11} fill="none" stroke="#FFF8D6" strokeWidth={2} />
              <line x1={ax - 16} y1={ay + 10} x2={ax + 16} y2={ay - 10} stroke="#FFF8D6" strokeWidth={2.4} strokeLinecap="round" />
              {sightU > 0.05 && (
                <line
                  x1={ax}
                  y1={ay}
                  x2={ax + curFacing * (120 + sightU * 95)}
                  y2={ay - (140 + sightU * 110)}
                  stroke={rim}
                  strokeWidth={3.2}
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                  opacity={sightU * 0.72}
                />
              )}
            </g>
          );
        })()}



        {/* Pass 26: Lower brass sanctuary chandelier on braided pulley chain */}
        {realAction === "lower_sanctuary_chandelier_chain" && (() => {
          const lowerU = easeInOut(clamp01((p - 0.12) / 0.56));
          const chX = skMain.rHand.x + curFacing * 36 + Math.sin(tSec * 1.55) * 6;
          const chY = groundY - 310 + lowerU * 74;
          return (
            <g>
              <line x1={skMain.rHand.x} y1={groundY - 460} x2={skMain.rHand.x} y2={skMain.rHand.y} stroke={rim} strokeWidth={2.6} />
              <line x1={chX} y1={groundY - 460} x2={chX} y2={chY - 18} stroke={rim} strokeWidth={2.8} />
              <circle cx={chX} cy={chY + 6} r={54 + lowerU * 38} fill={rim} opacity={0.16 + lowerU * 0.16} />
              <ellipse cx={chX} cy={chY - 10} rx={22} ry={5.5} fill="#D49B35" stroke="#FFF4CC" strokeWidth={2} />
              <ellipse cx={chX} cy={chY + 6} rx={36} ry={8.5} fill="#D49B35" stroke="#FFF4CC" strokeWidth={2} />
              {[-2, -1, 0, 1, 2].map((ci) => (
                <ellipse
                  key={`human-chand-${ci}`}
                  cx={chX + ci * 14}
                  cy={chY}
                  rx={3.4}
                  ry={6.5}
                  fill="#FFFBEB"
                  opacity={0.78 + 0.2 * Math.sin(tSec * 4.2 + ci)}
                />
              ))}
            </g>
          );
        })()}
        {/* Give Sadaqah / Pass 18 Offer Iftar Dates / Pass 22 Share Charity Bowl / Pass 23 Share Hospitality Lentil Bowl / Pass 24 Share Dates & Milk / Honey Milk Chalice */}
        {(realAction === "give_sadaqah" ||
          realAction === "offer_iftar_dates_brother" ||
          realAction === "share_charity_bowl_brother" ||
          realAction === "share_hospitality_lentil_brother" ||
          realAction === "share_dates_milk_brother" ||
          realAction === "share_charity_bread_brother" ||
          realAction === "share_hospitality_honey_milk_brother" ||
          realAction === "share_honey_milk_goblet_brother" ||
          realAction === "share_hospitality_tea_brother" ||
          realAction === "share_hospitality_fig_platter_brother" ||
          realAction === "share_cardamom_qahwa_brother" ||
          realAction === "share_mint_tea_brother" ||
          realAction === "share_pomegranate_goblet_brother" ||
          realAction === "share_barley_broth_brother" ||
          realAction === "share_chamomile_tea_brother" ||
          realAction === "share_mint_tea_pistachio_brother" ||
          realAction === "share_warm_kaak_samovar_brother" ||
          realAction === "share_spearmint_tea_brother" ||
          realAction === "share_hibiscus_carafe_brother" ||
          realAction === "share_cardamom_elixir_brother" ||
          realAction === "share_pistachio_qatayef_brother" ||
          realAction === "share_almond_sharbat_dates_brother" ||
          realAction === "share_saffron_honey_figs_brother" ||
          realAction === "share_fig_maamoul_brother" ||
          realAction === "share_cordoba_halwa_brother" ||
          realAction === "share_fez_sfouf_brother" ||
          realAction === "share_saffron_dates_brother" ||
          realAction === "share_pistachio_halwa_brother" ||
          realAction === "share_honey_halwa_brother" ||
          realAction === "share_almond_briouat_brother" ||
          realAction === "share_maqrud_sofra_brother" ||
          realAction === "share_maqrud_pastry_brother" ||
          realAction === "share_samarkand_apricot_brother" ||
          realAction === "share_damascus_pistachio_brother" ||
          realAction === "share_alquds_kaak_brother" ||
          realAction === "share_sanaa_sidr_sofra_brother" ||
          realAction === "share_edirne_halva_brother" ||
          realAction === "share_tlemcen_almond_brother" ||
          realAction === "share_nizwa_halwa_brother" ||
            realAction === "share_muscat_kahwa_sofra_brother" ||
          realAction === "share_chinguetti_tea_brother" ||
          realAction === "share_harar_qishr_brother" ||
          realAction === "share_tarim_sidr_brother" ||
          realAction === "share_zabid_qahwa_brother" ||
          realAction === "share_lamu_kahawa_brother" ||
          realAction === "share_kilwa_qahwa_brother" ||
          realAction === "share_mostar_sofra_brother" ||
          realAction === "share_kano_ginger_brother" ||
          realAction === "share_shibam_qishr_brother" ||
          realAction === "share_sohar_halwa_brother" ||
          realAction === "share_prizren_halva_brother" ||
          realAction === "share_srinagar_kahwa_brother" ||
          realAction === "share_berat_kahwa_brother" ||
          realAction === "share_travnik_kahwa_brother" ||
          realAction === "share_kazan_tea_brother" ||
          realAction === "share_baku_tea_brother" ||
          realAction === "share_gaziantep_kahwa_brother" ||
          realAction === "share_safranbolu_kahwa_brother" ||
          realAction === "share_plovdiv_baklava_brother" ||
          realAction === "share_ohrid_kahwa_brother" ||
          realAction === "share_skopje_kahwa_brother" ||
          realAction === "share_razgrad_halva_brother" ||
          realAction === "share_shkodra_kahwa_brother" ||
          realAction === "share_bitola_kahwa_brother" ||
          realAction === "share_shumen_baklava_brother" ||
          realAction === "share_vidin_kahwa_brother" ||
          realAction === "share_silistra_halva_brother" ||
          realAction === "share_tetovo_kahwa_brother" ||
          realAction === "share_ruse_baklava_brother" ||
          realAction === "share_kyustendil_baklava_brother" ||
          realAction === "share_samokov_kahwa_brother" ||
          realAction === "share_kardzhali_kahwa_brother" ||
          realAction === "share_haskovo_kahwa_brother" ||
          realAction === "share_sliven_kahwa_brother" ||
          realAction === "share_stara_zagora_kahwa_brother" ||
          realAction === "share_baklava_sofra_brother" ||
          realAction === "share_damascus_maamoul_brother" ||
            realAction === "share_damascus_fig_maamoul_brother" ||
          realAction === "share_medina_ajwa_sofra_brother") && skSecond && (() => {
          const transferU = easeInOut(clamp01((p - 0.46) / 0.36));
          const arcBell = Math.sin(transferU * Math.PI);
          const arcLift = arcBell * arcBell;
          const gx = lerp(skMain.rHand.x, skSecond.rHand.x, transferU);
          const gy = lerp(skMain.rHand.y, skSecond.rHand.y, transferU) - arcLift * 28;
          const bridgeX = (curX + secondX) * 0.5;
          const isBowl =
            realAction === "share_charity_bowl_brother" ||
            realAction === "share_hospitality_lentil_brother" ||
            realAction === "share_hospitality_honey_milk_brother" ||
            realAction === "share_hospitality_tea_brother" ||
            realAction === "share_hospitality_fig_platter_brother" ||
            realAction === "share_cardamom_qahwa_brother" ||
            realAction === "share_mint_tea_brother" ||
            realAction === "share_mint_tea_pistachio_brother" ||
            realAction === "share_warm_kaak_samovar_brother" ||
            realAction === "share_barley_broth_brother" ||
            realAction === "share_chamomile_tea_brother" ||
            realAction === "share_spearmint_tea_brother" ||
            realAction === "share_hibiscus_carafe_brother" ||
            realAction === "share_cardamom_elixir_brother" ||
            realAction === "share_pistachio_qatayef_brother" ||
            realAction === "share_almond_sharbat_dates_brother" ||
            realAction === "share_saffron_honey_figs_brother" ||
            realAction === "share_fig_maamoul_brother" ||
            realAction === "share_cordoba_halwa_brother" ||
            realAction === "share_fez_sfouf_brother" ||
            realAction === "share_saffron_dates_brother" ||
            realAction === "share_pistachio_halwa_brother" ||
            realAction === "share_honey_halwa_brother" ||
            realAction === "share_almond_briouat_brother" ||
            realAction === "share_maqrud_sofra_brother" ||
            realAction === "share_maqrud_pastry_brother" ||
            realAction === "share_samarkand_apricot_brother" ||
          realAction === "share_damascus_pistachio_brother" ||
            realAction === "share_alquds_kaak_brother" ||
            realAction === "share_sanaa_sidr_sofra_brother" ||
          realAction === "share_edirne_halva_brother" ||
          realAction === "share_tlemcen_almond_brother" ||
          realAction === "share_nizwa_halwa_brother" ||
            realAction === "share_muscat_kahwa_sofra_brother" ||
          realAction === "share_chinguetti_tea_brother" ||
          realAction === "share_harar_qishr_brother" ||
          realAction === "share_tarim_sidr_brother" ||
          realAction === "share_zabid_qahwa_brother" ||
          realAction === "share_lamu_kahawa_brother" ||
          realAction === "share_kilwa_qahwa_brother" ||
          realAction === "share_mostar_sofra_brother" ||
          realAction === "share_kano_ginger_brother" ||
          realAction === "share_shibam_qishr_brother" ||
          realAction === "share_sohar_halwa_brother" ||
          realAction === "share_prizren_halva_brother" ||
          realAction === "share_srinagar_kahwa_brother" ||
          realAction === "share_berat_kahwa_brother" ||
          realAction === "share_travnik_kahwa_brother" ||
          realAction === "share_kazan_tea_brother" ||
          realAction === "share_baku_tea_brother" ||
          realAction === "share_gaziantep_kahwa_brother" ||
          realAction === "share_safranbolu_kahwa_brother" ||
          realAction === "share_plovdiv_baklava_brother" ||
          realAction === "share_ohrid_kahwa_brother" ||
          realAction === "share_skopje_kahwa_brother" ||
          realAction === "share_razgrad_halva_brother" ||
          realAction === "share_shkodra_kahwa_brother" ||
          realAction === "share_bitola_kahwa_brother" ||
          realAction === "share_shumen_baklava_brother" ||
          realAction === "share_vidin_kahwa_brother" ||
          realAction === "share_silistra_halva_brother" ||
          realAction === "share_tetovo_kahwa_brother" ||
          realAction === "share_ruse_baklava_brother" ||
          realAction === "share_kyustendil_baklava_brother" ||
          realAction === "share_samokov_kahwa_brother" ||
          realAction === "share_kardzhali_kahwa_brother" ||
          realAction === "share_haskovo_kahwa_brother" ||
          realAction === "share_sliven_kahwa_brother" ||
          realAction === "share_stara_zagora_kahwa_brother" ||
            realAction === "share_baklava_sofra_brother" ||
            realAction === "share_damascus_maamoul_brother" ||
            realAction === "share_damascus_fig_maamoul_brother" ||
            realAction === "share_medina_ajwa_sofra_brother";


          const isCopperLentil =
            realAction === "share_hospitality_lentil_brother" ||
            realAction === "share_barley_broth_brother";
          const isDatesMilk = realAction === "share_dates_milk_brother";
          const isBreadLoaf = realAction === "share_charity_bread_brother";
          const isHoneyMilk =
            realAction === "share_hospitality_honey_milk_brother" ||
            realAction === "share_hospitality_tea_brother" ||
            realAction === "share_cardamom_qahwa_brother" ||
            realAction === "share_mint_tea_brother" ||
            realAction === "share_chamomile_tea_brother" ||
            realAction === "share_mint_tea_pistachio_brother" ||
            realAction === "share_spearmint_tea_brother" ||
            realAction === "share_hibiscus_carafe_brother" ||
            realAction === "share_cardamom_elixir_brother" ||
            realAction === "share_pistachio_qatayef_brother" ||
            realAction === "share_almond_sharbat_dates_brother" ||
            realAction === "share_saffron_honey_figs_brother" ||
            realAction === "share_fig_maamoul_brother" ||
            realAction === "share_cordoba_halwa_brother" ||
            realAction === "share_fez_sfouf_brother" ||
            realAction === "share_saffron_dates_brother" ||
            realAction === "share_pistachio_halwa_brother" ||
            realAction === "share_honey_halwa_brother" ||
            realAction === "share_almond_briouat_brother" ||
            realAction === "share_maqrud_sofra_brother" ||
            realAction === "share_maqrud_pastry_brother" ||
            realAction === "share_samarkand_apricot_brother" ||
          realAction === "share_damascus_pistachio_brother" ||
            realAction === "share_alquds_kaak_brother" ||
            realAction === "share_sanaa_sidr_sofra_brother" ||
          realAction === "share_edirne_halva_brother" ||
          realAction === "share_tlemcen_almond_brother" ||
          realAction === "share_nizwa_halwa_brother" ||
            realAction === "share_muscat_kahwa_sofra_brother" ||
          realAction === "share_chinguetti_tea_brother" ||
          realAction === "share_harar_qishr_brother" ||
          realAction === "share_tarim_sidr_brother" ||
          realAction === "share_zabid_qahwa_brother" ||
          realAction === "share_lamu_kahawa_brother" ||
          realAction === "share_kilwa_qahwa_brother" ||
          realAction === "share_mostar_sofra_brother" ||
          realAction === "share_kano_ginger_brother" ||
          realAction === "share_shibam_qishr_brother" ||
          realAction === "share_sohar_halwa_brother" ||
          realAction === "share_prizren_halva_brother" ||
          realAction === "share_srinagar_kahwa_brother" ||
          realAction === "share_berat_kahwa_brother" ||
          realAction === "share_travnik_kahwa_brother" ||
          realAction === "share_kazan_tea_brother" ||
          realAction === "share_baku_tea_brother" ||
          realAction === "share_gaziantep_kahwa_brother" ||
          realAction === "share_safranbolu_kahwa_brother" ||
          realAction === "share_plovdiv_baklava_brother" ||
          realAction === "share_ohrid_kahwa_brother" ||
          realAction === "share_skopje_kahwa_brother" ||
          realAction === "share_razgrad_halva_brother" ||
          realAction === "share_shkodra_kahwa_brother" ||
          realAction === "share_bitola_kahwa_brother" ||
          realAction === "share_shumen_baklava_brother" ||
          realAction === "share_vidin_kahwa_brother" ||
          realAction === "share_silistra_halva_brother" ||
          realAction === "share_tetovo_kahwa_brother" ||
          realAction === "share_ruse_baklava_brother" ||
          realAction === "share_kyustendil_baklava_brother" ||
          realAction === "share_samokov_kahwa_brother" ||
          realAction === "share_kardzhali_kahwa_brother" ||
          realAction === "share_haskovo_kahwa_brother" ||
          realAction === "share_sliven_kahwa_brother" ||
          realAction === "share_stara_zagora_kahwa_brother" ||
            realAction === "share_baklava_sofra_brother" ||
            realAction === "share_damascus_maamoul_brother" ||
            realAction === "share_damascus_fig_maamoul_brother" ||
            realAction === "share_medina_ajwa_sofra_brother";


          const isPomegranateGoblet = realAction === "share_pomegranate_goblet_brother";
          const isHoneyGoblet =
            realAction === "share_honey_milk_goblet_brother" ||
            isPomegranateGoblet;
          return (
            <g>
              {/* Pass 18: Warm floor hospitality light bridge unifying both silhouettes (Pass 22/23/24 extended) */}
              <ellipse cx={bridgeX} cy={groundY + 3} rx={124 + arcLift * 36} ry={18} fill={rim} opacity={0.14 + transferU * 0.10} />
              <circle cx={gx} cy={gy} r={34 + arcLift * 20} fill={isPomegranateGoblet ? "#FB7185" : rim} opacity={0.28 + transferU * 0.16} />
              {isHoneyGoblet ? (
                <g transform={`translate(${gx}, ${gy})`}>
                  <path d="M -13 -14 Q -11 5 0 7 Q 11 5 13 -14 Z" fill={isPomegranateGoblet ? "#FDE68A" : "#E2E8F0"} stroke={rim} strokeWidth={2.4} />
                  <rect x={-2.5} y={7} width={5} height={11} rx={1} fill={isPomegranateGoblet ? "#D97706" : "#CBD5E1"} />
                  <ellipse cx={0} cy={19} rx={9.5} ry={3} fill={isPomegranateGoblet ? "#F5C76B" : "#E2E8F0"} stroke={rim} strokeWidth={1.8} />
                  <ellipse cx={0} cy={-14} rx={12} ry={3.4} fill={isPomegranateGoblet ? "#BE123C" : "#FEF3C7"} />
                  {isPomegranateGoblet && (
                    <ellipse cx={-3} cy={-14.4} rx={4.2} ry={1.1} fill="#FB7185" opacity={0.85} />
                  )}
                  {[0, 1, 2].map((si) => {
                    const sp = (((tSec * 0.72 + si * 0.333) % 1) + 1) % 1;
                    const sSin = Math.sin(sp * Math.PI);
                    return (
                      <circle
                        key={`goblet-steam-${si}`}
                        cx={(si - 1) * 6 + Math.sin(tSec * 2.4 + si) * 3.5}
                        cy={-18 - sp * 38}
                        r={2.5 + sSin * 3.2}
                        fill={isPomegranateGoblet ? "#FFE4E6" : "#FFFDF2"}
                        opacity={sSin * sSin * 0.56}
                      />
                    );
                  })}
                </g>
              ) : isBreadLoaf ? (
                <g transform={`translate(${gx}, ${gy})`}>
                  {/* Pass 82 visual fix: Authentic warm golden khubz flatbread loaf wrapped in clean linen cloth with C∞ steam motes */}
                  <ellipse cx={0} cy={9} rx={27} ry={6.5} fill="#FEF3C7" stroke={rim} strokeWidth={2.2} />
                  <path d="M -22 6 Q -20 -11 0 -12 Q 20 -11 22 6 Z" fill="#D97706" stroke={rim} strokeWidth={2.4} />
                  <path d="M -11 -4 Q 0 -7 11 -4" fill="none" stroke="#FEF08A" strokeWidth={2} strokeLinecap="round" />
                  {[0, 1, 2].map((si) => {
                    const sp = (((tSec * 0.72 + si * 0.333) % 1) + 1) % 1;
                    const sSin = Math.sin(sp * Math.PI);
                    return (
                      <circle
                        key={`bread-steam-${si}`}
                        cx={(si - 1) * 8 + Math.sin(tSec * 2.3 + si) * 3.5}
                        cy={-14 - sp * 38}
                        r={2.6 + sSin * 3.2}
                        fill="#FFFDF2"
                        opacity={sSin * sSin * 0.58}
                      />
                    );
                  })}
                </g>
              ) : isDatesMilk ? (
                <g transform={`translate(${gx}, ${gy})`}>
                  <ellipse cx={0} cy={6} rx={28} ry={7} fill="#CBD5E1" stroke={rim} strokeWidth={2.6} />
                  <rect x={-16} y={-11} width={12} height={16} rx={3} fill="#FFFDF4" stroke={rim} strokeWidth={2} />
                  <ellipse cx={6} cy={0} rx={5} ry={3.2} fill="#78350F" />
                  <ellipse cx={14} cy={-2} rx={5} ry={3.2} fill="#78350F" />
                  {[0, 1, 2].map((si) => {
                    const sp = (((tSec * 0.72 + si * 0.333) % 1) + 1) % 1;
                    const sSin = Math.sin(sp * Math.PI);
                    return (
                      <circle
                        key={`milk-steam-${si}`}
                        cx={-10 + (si - 1) * 5 + Math.sin(tSec * 2.4 + si) * 3.5}
                        cy={-16 - sp * 42}
                        r={2.8 + sSin * 3.5}
                        fill="#FFFDF2"
                        opacity={sSin * sSin * 0.56}
                      />
                    );
                  })}
                </g>
              ) : isBowl ? (
                <g transform={`translate(${gx}, ${gy})`}>
                  {isHoneyMilk && (
                    <ellipse cx={0} cy={14} rx={24} ry={5} fill="#D97706" stroke={rim} strokeWidth={2.2} />
                  )}
                  <path
                    d={isHoneyMilk ? "M -15 -8 L 15 -8 Q 11 12 0 12 Q -11 12 -15 -8 Z" : "M -22 -4 Q -18 16 0 16 Q 18 16 22 -4 Z"}
                    fill={isHoneyMilk ? "#FFFBEB" : isCopperLentil ? "#B45309" : "#FFF7DF"}
                    stroke={rim}
                    strokeWidth={3}
                  />
                  <ellipse
                    cx={0}
                    cy={isHoneyMilk ? -8 : -4}
                    rx={isHoneyMilk ? 14 : 22}
                    ry={isHoneyMilk ? 4.2 : 6}
                    fill={isHoneyMilk ? "#FCD34D" : isCopperLentil ? "#F59E0B" : rim}
                    opacity={0.92}
                  />
                  {[0, 1, 2].map((si) => {
                    const sp = (((tSec * 0.72 + si * 0.333) % 1) + 1) % 1;
                    const sSin = Math.sin(sp * Math.PI);
                    return (
                      <circle
                        key={`bowl-steam-${si}`}
                        cx={(si - 1) * 10 + Math.sin(tSec * 2.4 + si) * 4}
                        cy={-12 - sp * 46}
                        r={3 + sSin * 4}
                        fill="#FFFDF2"
                        opacity={sSin * sSin * 0.55}
                      />
                    );
                  })}
                </g>
              ) : (
                <circle cx={gx} cy={gy} r={12} fill="#FFFBEB" stroke={rim} strokeWidth={3} />
              )}
            </g>
          );
        })()}

        {/* Pass 22: Kindle Sanctuary Beacon Torch — carved brass courtyard torch with C∞ flame ignition & rising ember motes */}
        {realAction === "kindle_sanctuary_beacon_torch" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.24) / 0.44));
          const tx = curX + curFacing * 124;
          const flameBreath = 0.85 + 0.15 * Math.sin(tSec * 4.4);
          return (
            <g>
              <ellipse cx={tx} cy={groundY + 3} rx={76 + igniteU * 58} ry={15 + igniteU * 9} fill={rim} opacity={0.12 + igniteU * 0.18 * flameBreath} />
              <line x1={tx} y1={groundY} x2={tx} y2={groundY - 210} stroke={rim} strokeWidth={9} strokeLinecap="round" />
              <polygon points={`${tx - 24},${groundY - 214} ${tx + 24},${groundY - 214} ${tx + 14},${groundY - 190} ${tx - 14},${groundY - 190}`} fill={palette.cardBg} stroke={rim} strokeWidth={3} />
              {igniteU > 0.01 && (
                <g opacity={igniteU}>
                  <circle cx={tx} cy={groundY - 234} r={54 * igniteU * flameBreath} fill={rim} opacity={0.28} />
                  <path
                    d={`M ${tx} ${groundY - 216 - 46 * igniteU * flameBreath} Q ${tx + 16} ${groundY - 230} ${tx} ${groundY - 214} Q ${tx - 16} ${groundY - 230} ${tx} ${groundY - 216 - 46 * igniteU * flameBreath} Z`}
                    fill="#FFF7D4"
                    stroke={rim}
                    strokeWidth={2.4}
                  />
                  {[0, 1, 2].map((ei) => {
                    const ep = (((tSec * 0.68 + ei * 0.333) % 1) + 1) % 1;
                    const eSin = Math.sin(ep * Math.PI);
                    return (
                      <circle
                        key={`beacon-ember-${ei}`}
                        cx={tx + Math.sin(tSec * 2.2 + ei * 1.9) * 18}
                        cy={groundY - 242 - ep * 96}
                        r={2.8 * eSin + 0.8}
                        fill="#FFF8D6"
                        opacity={eSin * eSin * 0.78 * igniteU}
                      />
                    );
                  })}
                </g>
              )}
            </g>
          );
        })()}

        {/* Pass 23: Hang Sanctuary Star Qandil — wrought-iron archway bracket & pierced 6-sided brass qandil with C∞ pendulum sway */}
        {realAction === "hang_sanctuary_star_qandil" && (() => {
          const hangU = easeInOut(clamp01((p - 0.18) / 0.46));
          const qx = curX + curFacing * 116;
          const hookY = groundY - 294;
          const qy = lerp(groundY - 196, hookY + 34, hangU);
          const swingDeg = Math.sin(tSec * 2.5) * 6.5 * (0.35 + 0.65 * hangU);
          const glowBreath = 0.86 + 0.14 * Math.sin(tSec * 4.6);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hangU * 62} ry={14 + hangU * 9} fill={rim} opacity={0.12 + hangU * 0.18 * glowBreath} />
              <path
                d={`M ${qx + curFacing * 72} ${hookY - 26} Q ${qx + curFacing * 26} ${hookY - 28} ${qx} ${hookY}`}
                fill="none"
                stroke={rim}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <g transform={`translate(${qx}, ${qy}) rotate(${swingDeg})`}>
                <circle cx={0} cy={26} r={(46 + hangU * 38) * glowBreath} fill={rim} opacity={0.22 + hangU * 0.14} />
                <line x1={0} y1={-24} x2={0} y2={6} stroke={rim} strokeWidth={3} />
                <polygon points="-16,14 16,14 11,44 0,58 -11,44" fill="#FFF5D4" stroke={rim} strokeWidth={2.6} />
                <line x1={-10} y1={28} x2={10} y2={28} stroke={rim} strokeWidth={2} />
                <line x1={0} y1={16} x2={0} y2={42} stroke={rim} strokeWidth={2} />
              </g>
            </g>
          );
        })()}

        {/* Pass 24: Kindle Mihrab Three-Lamp Candelabra — sculpted 3-branch brass mihrab candelabra with progressive C∞ flames */}
        {realAction === "kindle_mihrab_three_lamp" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.24) / 0.44));
          const lx = curX + curFacing * 120;
          const topY = groundY - 208;
          const glowBreath = 0.86 + 0.14 * Math.sin(tSec * 4.5);
          const branches: Array<[number, number, number]> = [
            [lx - 34, topY + 12, 0.28],
            [lx, topY - 2, 0.42],
            [lx + 34, topY + 12, 0.56],
          ];
          return (
            <g>
              <ellipse cx={lx} cy={groundY + 3} rx={78 + igniteU * 60} ry={14 + igniteU * 9} fill={rim} opacity={0.12 + igniteU * 0.18 * glowBreath} />
              <line x1={lx} y1={groundY} x2={lx} y2={topY} stroke={rim} strokeWidth={7.5} strokeLinecap="round" />
              <path
                d={`M ${lx - 34} ${topY + 12} Q ${lx - 18} ${topY + 34} ${lx} ${topY + 26} Q ${lx + 18} ${topY + 34} ${lx + 34} ${topY + 12}`}
                fill="none"
                stroke={rim}
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              {branches.map(([bx, by, th], bi) => {
                const lit = easeInOut(clamp01((p - th) / 0.16));
                const fh = (24 + 5 * Math.sin(tSec * 5.0 + bi * 1.4)) * lit;
                return (
                  <g key={`candelabra-flame-${bi}`}>
                    <ellipse cx={bx} cy={by} rx={9} ry={4.5} fill={rim} />
                    {lit > 0.02 && (
                      <>
                        <circle cx={bx} cy={by - 14} r={28 * lit * glowBreath} fill={rim} opacity={0.22 * lit} />
                        <path
                          d={`M ${bx} ${by - fh - 3} Q ${bx + 8 * lit} ${by - fh * 0.4} ${bx} ${by - 2} Q ${bx - 8 * lit} ${by - fh * 0.4} ${bx} ${by - fh - 3} Z`}
                          fill="#FFF7D4"
                          stroke={rim}
                          strokeWidth={2}
                        />
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* Pass 24: Kindle Courtyard Olive Brazier — pierced brass tripod olive-wood hearth with C∞ flame & rising amber embers */}
        {realAction === "kindle_courtyard_olive_brazier" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.24) / 0.44));
          const bx = curX + curFacing * 124;
          const flameBreath = 0.85 + 0.15 * Math.sin(tSec * 4.6);
          return (
            <g>
              <ellipse cx={bx} cy={groundY + 3} rx={78 + igniteU * 62} ry={15 + igniteU * 9} fill={rim} opacity={0.12 + igniteU * 0.20 * flameBreath} />
              <line x1={bx - 20} y1={groundY - 24} x2={bx - 28} y2={groundY} stroke={rim} strokeWidth={5} strokeLinecap="round" />
              <line x1={bx + 20} y1={groundY - 24} x2={bx + 28} y2={groundY} stroke={rim} strokeWidth={5} strokeLinecap="round" />
              <polygon
                points={`${bx - 36},${groundY - 68} ${bx + 36},${groundY - 68} ${bx + 24},${groundY - 24} ${bx - 24},${groundY - 24}`}
                fill="#92400E"
                stroke={rim}
                strokeWidth={3}
              />
              {igniteU > 0.01 && (
                <g opacity={igniteU}>
                  <circle cx={bx} cy={groundY - 88} r={54 * igniteU * flameBreath} fill={rim} opacity={0.28} />
                  <path
                    d={`M ${bx} ${groundY - 68 - 52 * igniteU * flameBreath} Q ${bx + 18} ${groundY - 88} ${bx} ${groundY - 68} Q ${bx - 18} ${groundY - 88} ${bx} ${groundY - 68 - 52 * igniteU * flameBreath} Z`}
                    fill="#FFF7D4"
                    stroke={rim}
                    strokeWidth={2.4}
                  />
                  {[0, 1, 2, 3].map((ei) => {
                    const ep = (((tSec * 0.70 + ei * 0.25) % 1) + 1) % 1;
                    const eSin = Math.sin(ep * Math.PI);
                    return (
                      <circle
                        key={`olive-brazier-ember-${ei}`}
                        cx={bx + Math.sin(tSec * 2.3 + ei * 1.8) * 20}
                        cy={groundY - 100 - ep * 96}
                        r={2.6 * eSin + 0.8}
                        fill="#FFF8D6"
                        opacity={eSin * eSin * 0.82 * igniteU}
                      />
                    );
                  })}
                </g>
              )}
            </g>
          );
        })()}

        {/* Pass 27: Tend Courtyard Olive Qandil — hanging brass chain & glowing olive-oil sanctuary lamp */}
        {realAction === "tend_courtyard_olive_qandil" && (() => {
          const glowU = easeInOut(clamp01((p - 0.24) / 0.44));
          const sway = Math.sin(tSec * 2.0) * 6;
          const qx = curX + curFacing * 114 + sway;
          const qy = groundY - 256;
          const flameBreath = 0.88 + 0.12 * Math.sin(tSec * 4.2);
          return (
            <g>
              <line x1={curX + curFacing * 114} y1={qy - 150} x2={qx} y2={qy - 24} stroke={rim} strokeWidth={2.8} />
              <circle cx={qx} cy={qy} r={48 + glowU * 42} fill={rim} opacity={0.18 + glowU * 0.22 * flameBreath} />
              <path d={`M ${qx - 22} ${qy - 8} Q ${qx} ${qy - 32} ${qx + 22} ${qy - 8} Z`} fill="#D97706" stroke={rim} strokeWidth={2.4} />
              <path d={`M ${qx - 16} ${qy - 8} L ${qx + 16} ${qy - 8} Q ${qx + 10} ${qy + 22} ${qx} ${qy + 28} Q ${qx - 10} ${qy + 22} ${qx - 16} ${qy - 8} Z`} fill="#FEF08A" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy + 4} rx={5 + 2 * glowU} ry={(10 + 7 * glowU) * flameBreath} fill="#FFFBEB" />
            </g>
          );
        })()}

        {/* Pass 27: Carve Sandstone Rosette Niche — sandstone sanctuary slab with illuminating 8-point rosette & limestone motes */}
        {realAction === "carve_sandstone_rosette_niche" && (() => {
          const carveU = easeInOut(clamp01((p - 0.22) / 0.56));
          const sx = curX + curFacing * 126;
          const sy = groundY - 122;
          const gleam = 0.80 + 0.20 * Math.sin(tSec * 3.8);
          return (
            <g>
              <ellipse cx={sx} cy={groundY + 3} rx={72 + carveU * 48} ry={14 + carveU * 7} fill={rim} opacity={0.12 + carveU * 0.16 * gleam} />
              <rect x={sx - 18} y={sy + 44} width={36} height={groundY - (sy + 44)} fill="#7D623F" stroke={rim} strokeWidth={2.4} />
              <rect x={sx - 40} y={sy - 48} width={80} height={92} rx={8} fill="#B08E5F" stroke={rim} strokeWidth={2.8} />
              <circle cx={sx} cy={sy} r={24} fill="none" stroke="#FFF7D4" strokeWidth={2.4} opacity={0.38 + 0.56 * carveU} />
              <polygon
                points={`${sx},${sy - 22} ${sx + 9},${sy - 9} ${sx + 22},${sy} ${sx + 9},${sy + 9} ${sx},${sy + 22} ${sx - 9},${sy + 9} ${sx - 22},${sy} ${sx - 9},${sy - 9}`}
                fill="none"
                stroke="#FFF7D4"
                strokeWidth={2.4}
                opacity={0.40 + 0.58 * carveU}
              />
              {carveU > 0.02 && [0, 1, 2, 3].map((mi) => {
                const mp = (((tSec * 0.78 + mi * 0.25) % 1) + 1) % 1;
                const mSin = Math.sin(mp * Math.PI);
                return (
                  <circle
                    key={`sandstone-rosette-mote-${mi}`}
                    cx={sx - curFacing * 14 + Math.sin(tSec * 2.1 + mi * 1.7) * 18}
                    cy={sy + mp * 78}
                    r={2.2 * mSin + 0.8}
                    fill="#FFF6CE"
                    opacity={mSin * mSin * 0.78 * carveU}
                  />
                );
              })}
            </g>
          );
        })()}

        {/* Pass 29: Hoist Sanctuary Lantern Winch — carved limestone winch pillar & ascending brass minaret lantern */}
        {realAction === "hoist_sanctuary_lantern_winch" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.22) / 0.56));
          const sway = Math.sin(tSec * 1.9) * 5;
          const postX = curX + curFacing * 112;
          const lanX = postX + curFacing * 34 + sway;
          const lanY = lerp(groundY - 196, groundY - 288, hoistU);
          const flameBreath = 0.88 + 0.12 * Math.sin(tSec * 4.0);
          return (
            <g>
              <rect x={postX - 11} y={groundY - 324} width={22} height={324} fill="#D6CFC0" stroke={rim} strokeWidth={2.2} />
              <line x1={postX} y1={groundY - 318} x2={postX + curFacing * 40} y2={groundY - 318} stroke={rim} strokeWidth={3.0} />
              <line x1={skMain.rHand.x} y1={skMain.rHand.y} x2={postX} y2={groundY - 166} stroke={rim} strokeWidth={2.4} />
              <line x1={postX + curFacing * 34} y1={groundY - 318} x2={lanX} y2={lanY - 18} stroke={rim} strokeWidth={2.4} />
              <circle cx={lanX} cy={lanY} r={46 + hoistU * 44} fill={rim} opacity={0.18 + hoistU * 0.22 * flameBreath} />
              <rect x={lanX - 15} y={lanY - 14} width={30} height={32} rx={5} fill="#FEF08A" stroke={rim} strokeWidth={2.2} />
              <path d={`M ${lanX - 18} ${lanY - 14} Q ${lanX} ${lanY - 34} ${lanX + 18} ${lanY - 14} Z`} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={lanX} cy={lanY + 2} rx={5 + 2 * hoistU} ry={(9 + 6 * hoistU) * flameBreath} fill="#FFFBEB" />
            </g>
          );
        })()}

        {/* Pass 30: Inlay Mother-of-Pearl Rahle Craft — walnut Quran rahle stand with luminous mother-of-pearl star inlays */}
        {realAction === "inlay_mother_of_pearl_rahle_craft" && (() => {
          const inlayU = easeInOut(clamp01((p - 0.22) / 0.56));
          const rx = curX + curFacing * 122;
          const ry = groundY;
          const shimmer = 0.76 + 0.24 * Math.sin(tSec * 3.4);
          return (
            <g>
              <ellipse cx={rx} cy={ry + 3} rx={70 + inlayU * 44} ry={14 + inlayU * 6} fill={rim} opacity={0.12 + inlayU * 0.16 * shimmer} />
              <rect x={rx - 32} y={ry - 14} width={64} height={14} fill="#5C3A21" stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${rx - 24},${ry - 14} ${rx + 30},${ry - 104} ${rx + 20},${ry - 110} ${rx - 32},${ry - 14}`}
                fill="#5C3A21"
                stroke={rim}
                strokeWidth={2.4}
              />
              <polygon
                points={`${rx + 24},${ry - 14} ${rx - 30},${ry - 104} ${rx - 20},${ry - 110} ${rx + 32},${ry - 14}`}
                fill="#5C3A21"
                stroke={rim}
                strokeWidth={2.4}
              />
              {[[0, -64, 8], [-14, -84, 6], [14, -84, 6]].map(([dx, dy, rad], si) => (
                <polygon
                  key={`pearl-rahle-star-${si}`}
                  points={`${rx + dx},${ry + dy - rad} ${rx + dx + rad},${ry + dy} ${rx + dx},${ry + dy + rad} ${rx + dx - rad},${ry + dy}`}
                  fill="#F0FDFA"
                  opacity={(0.34 + 0.62 * inlayU) * shimmer}
                />
              ))}
            </g>
          );
        })()}
        {/* Pass 31: Open Inlaid Qibla Compass Pedestal — mother-of-pearl walnut pedestal, opening brass lid & golden Qibla meridian ray */}
        {realAction === "open_inlaid_qibla_compass_pedestal" && (() => {
          const openU = easeInOut(clamp01((p - 0.24) / 0.54));
          const pedX = curX + curFacing * 108;
          const topY = groundY - 118;
          return (
            <g>
              <rect x={pedX - 18} y={groundY - 106} width={36} height={106} fill="#5C3A21" stroke={rim} strokeWidth={2.2} />
              <rect x={pedX - 28} y={groundY - 114} width={56} height={10} fill="#78350F" stroke={rim} strokeWidth={2.0} />
              <rect x={pedX - 20} y={topY - 8} width={40} height={12} fill="#D97706" stroke={rim} strokeWidth={2.0} />
              <line
                x1={pedX + curFacing * 18}
                y1={topY - 8}
                x2={pedX + curFacing * (18 - 38 * Math.cos(openU * 1.15))}
                y2={topY - 8 - 38 * Math.sin(openU * 1.15)}
                stroke="#F59E0B"
                strokeWidth={4.0}
                strokeLinecap="round"
              />
              {openU > 0.04 && (
                <>
                  <circle cx={pedX} cy={topY - 14} r={42 + openU * 48} fill={rim} opacity={0.18 + openU * 0.24} />
                  <line
                    x1={pedX}
                    y1={topY - 12}
                    x2={pedX + curFacing * 86 * openU}
                    y2={topY - 12 - 96 * openU}
                    stroke="#FEF08A"
                    strokeWidth={3.0}
                    strokeLinecap="round"
                    opacity={0.78 * openU}
                  />
                </>
              )}

            </g>
          );
        })()}

        {/* Pass 31: Kindle Sanctuary Mabkhara Brazier — carved cedar pedestal, brass chalice & C∞ fragrant mist wisps */}
        {realAction === "kindle_sanctuary_mabkhara_brazier" && (() => {
          const kindleU = easeInOut(clamp01((p - 0.24) / 0.52));
          const px = curX + curFacing * 114;
          return (
            <g>
              <rect x={px - 18} y={groundY - 94} width={36} height={94} rx={4} fill="#6B3A1E" stroke={rim} strokeWidth={2.2} />
              <path d={`M ${px - 15} ${groundY - 94} L ${px - 22} ${groundY - 124} L ${px + 22} ${groundY - 124} L ${px + 15} ${groundY - 94} Z`} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <circle cx={px} cy={groundY - 134} r={34 + kindleU * 38} fill={rim} opacity={0.16 + kindleU * 0.22} />
              {[0, 1, 2].map((mi) => {
                const mu = (((tSec * 0.55 + mi * 0.333) % 1) + 1) % 1;
                const mSin = Math.sin(mu * Math.PI);
                const mx = px + Math.sin(tSec * 2.0 + mi * 1.7) * 12;
                const my = groundY - 130 - mu * (72 + kindleU * 52);
                return (
                  <path
                    key={`mab-wisp-${mi}`}
                    d={`M ${mx - 4} ${my + 10} Q ${mx + 6} ${my} ${mx - 2} ${my - 10}`}
                    fill="none"
                    stroke="#FFFBEB"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    opacity={mSin * mSin * (0.35 + kindleU * 0.45)}
                  />
                );
              })}
            </g>
          );
        })()}

        {/* Pass 34: Gild Mushaf Scriptorium Desk — carved walnut scriptorium desk, illuminated folio & C∞ rising gold-leaf motes */}
        {realAction === "gild_mushaf_scriptorium_desk" && (() => {
          const gildU = easeInOut(clamp01((p - 0.22) / 0.54));
          const dx = curX + curFacing * 116;
          return (
            <g>
              <rect x={dx - 24} y={groundY - 88} width={8} height={88} fill="#5C3A21" stroke={rim} strokeWidth={2.0} />
              <rect x={dx + 16} y={groundY - 88} width={8} height={88} fill="#5C3A21" stroke={rim} strokeWidth={2.0} />
              <polygon
                points={`${dx - 34},${groundY - 84} ${dx + 34},${groundY - 100} ${dx + 34},${groundY - 90} ${dx - 34},${groundY - 74}`}
                fill="#5C3A21"
                stroke={rim}
                strokeWidth={2.2}
              />
              <polygon
                points={`${dx - 24},${groundY - 86} ${dx + 24},${groundY - 98} ${dx + 18},${groundY - 108} ${dx - 26},${groundY - 96}`}
                fill="#FEF9E7"
                stroke={rim}
                strokeWidth={2.0}
              />
              <circle cx={dx} cy={groundY - 104} r={34 + gildU * 38} fill={rim} opacity={0.16 + gildU * 0.22} />
              {[0, 1, 2].map((mi) => {
                const mu = (((tSec * 0.52 + mi * 0.333) % 1) + 1) % 1;
                const mSin = Math.sin(mu * Math.PI);
                const mx = dx + (mi - 1) * 14 + Math.sin(tSec * 2.1 + mi * 1.6) * 8;
                const my = groundY - 108 - mu * (66 + gildU * 48);
                return (
                  <circle
                    key={`gild-mote-${mi}`}
                    cx={mx}
                    cy={my}
                    r={2.2 + mSin * 2.4}
                    fill="#FFF7CC"
                    opacity={mSin * mSin * (0.38 + gildU * 0.48)}
                  />
                );
              })}
            </g>
          );
        })()}

        {/* Pass 34: Kindle Andalus Bronze Fanous Night — tall pierced bronze lantern on carved stone plinth with starlight rays */}
        {realAction === "kindle_andalus_bronze_fanous_night" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.22) / 0.56));
          const fx = curX + curFacing * 124;
          const fy = groundY;
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.1);
          return (
            <g>
              <ellipse cx={fx} cy={fy + 3} rx={72 + igniteU * 52} ry={15 + igniteU * 7} fill={rim} opacity={0.14 + igniteU * 0.18 * glowBreath} />
              <rect x={fx - 26} y={fy - 74} width={52} height={74} fill="#78716C" stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${fx - 18},${fy - 74} ${fx - 23},${fy - 148} ${fx + 23},${fy - 148} ${fx + 18},${fy - 74}`}
                fill="#92400E"
                stroke={rim}
                strokeWidth={2.4}
              />
              <rect
                x={fx - 11}
                y={fy - 136}
                width={22}
                height={46}
                rx={4}
                fill="#FFF8DC"
                opacity={(0.32 + 0.66 * igniteU) * glowBreath}
              />
              <path
                d={`M ${fx - 24} ${fy - 148} Q ${fx} ${fy - 182} ${fx + 24} ${fy - 148} Z`}
                fill="#B45309"
                stroke={rim}
                strokeWidth={2.2}
              />
            </g>
          );
        })()}

        {/* Pass 33: Gild Kufic Folio Desk — walnut scriptorium desk, illuminated parchment & shimmering gold leaf motes */}
        {realAction === "gild_kufic_folio_desk" && (() => {
          const gildU = easeInOut(clamp01((p - 0.24) / 0.54));
          const deskX = curX + curFacing * 112;
          const topY = groundY - 118;
          const shimmer = 0.76 + 0.24 * Math.sin(tSec * 3.4);
          return (
            <g>
              <polygon
                points={`${deskX - 24},${groundY} ${deskX - 22},${topY + 6} ${deskX + 26},${topY - 8} ${deskX + 26},${groundY}`}
                fill="#5C3A21"
                stroke={rim}
                strokeWidth={2.2}
              />
              <polygon
                points={`${deskX - 18},${topY + 2} ${deskX + 20},${topY - 8} ${deskX + 22},${topY - 1} ${deskX - 16},${topY + 9}`}
                fill="#FEF3C7"
                stroke={rim}
                strokeWidth={1.8}
              />
              <circle cx={deskX} cy={topY - 6} r={36 + gildU * 44} fill={rim} opacity={(0.16 + gildU * 0.22) * shimmer} />
              {[0, 1, 2, 3].map((mi) => {
                const mu = (((tSec * 0.55 + mi * 0.25) % 1) + 1) % 1;
                const mEnv = Math.sin(mu * Math.PI);
                return (
                  <circle
                    key={`kufic-leaf-mote-${mi}`}
                    cx={deskX + Math.sin(tSec * 2.0 + mi * 1.4) * 28}
                    cy={topY - 10 - mu * 84}
                    r={2.2 + (mi % 2) * 1.2}
                    fill="#FEF08A"
                    opacity={mEnv * mEnv * (0.38 + 0.54 * gildU)}
                  />
                );
              })}
            </g>
          );
        })()}

        {/* Pass 35: Hang Turquoise Mosaic Qandil Dusk — wrought-iron arch hook & swinging turquoise-gold mosaic lantern */}
        {realAction === "hang_turquoise_mosaic_qandil_dusk" && (() => {
          const glowU = easeInOut(clamp01((p - 0.24) / 0.56));
          const hx = curX + curFacing * 124;
          const fy = groundY;
          const sway = Math.sin(tSec * 2.2) * 5 * (0.3 + 0.7 * glowU);
          const lx = hx - curFacing * 20 + sway;
          const ly = fy - 224;
          const glowBreath = 0.86 + 0.14 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={lx} cy={fy + 3} rx={68 + glowU * 48} ry={14 + glowU * 7} fill="#5EEAD4" opacity={0.14 + glowU * 0.18 * glowBreath} />
              <rect x={hx - 20} y={fy - 18} width={40} height={18} fill="#6B7280" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${hx + curFacing * 6} ${fy - 18} L ${hx + curFacing * 6} ${fy - 278} Q ${hx + curFacing * 6} ${fy - 296} ${hx - curFacing * 20} ${fy - 282}`}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth={4.2}
              />
              <line x1={hx - curFacing * 20} y1={fy - 282} x2={lx} y2={ly - 20} stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${lx - 15},${ly - 18} ${lx + 15},${ly - 18} ${lx + 18},${ly + 10} ${lx},${ly + 26} ${lx - 18},${ly + 10}`}
                fill="#0D9488"
                stroke={rim}
                strokeWidth={2.2}
              />
              <circle cx={lx} cy={ly - 2} r={8.5} fill="#FFF9D6" opacity={(0.36 + 0.62 * glowU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 38: Suspend Amber Mishkat Courtyard — arched brass colonnade crane & glowing blown-glass amber mosque globe */}
        {realAction === "suspend_amber_mishkat_courtyard" && (() => {
          const glowU = easeInOut(clamp01((p - 0.24) / 0.56));
          const hx = curX + curFacing * 124;
          const fy = groundY;
          const sway = Math.sin(tSec * 2.1) * 5 * (0.3 + 0.7 * glowU);
          const gx = hx - curFacing * 20 + sway;
          const gy = fy - 224;
          const glowBreath = 0.86 + 0.14 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={gx} cy={fy + 3} rx={70 + glowU * 48} ry={14 + glowU * 7} fill="#F59E0B" opacity={0.14 + glowU * 0.18 * glowBreath} />
              <rect x={hx - 20} y={fy - 18} width={40} height={18} fill="#9C8F7A" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${hx + curFacing * 6} ${fy - 18} L ${hx + curFacing * 6} ${fy - 278} Q ${hx + curFacing * 6} ${fy - 296} ${hx - curFacing * 20} ${fy - 282}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={4.2}
              />
              <line x1={hx - curFacing * 20} y1={fy - 282} x2={gx} y2={gy - 18} stroke={rim} strokeWidth={2.2} />
              <circle cx={gx} cy={gy} r={18} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <circle cx={gx} cy={gy - 1} r={9.5} fill="#FFFAD6" opacity={(0.40 + 0.58 * glowU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 37: Carve Cedar Mihrab Easel — floor-grounded olivewood easel, illuminated 8-point rosette & drifting golden wood shavings */}
        {realAction === "carve_cedar_mihrab_easel" && (() => {
          const carveU = easeInOut(clamp01((p - 0.24) / 0.54));
          const easelX = curX + curFacing * 112;
          const panelCy = groundY - 120;
          const shimmer = 0.76 + 0.24 * Math.sin(tSec * 3.1);
          return (
            <g>
              <line x1={easelX - 28} y1={groundY} x2={easelX - 6} y2={groundY - 172} stroke="#92400E" strokeWidth={5} />
              <line x1={easelX + 28} y1={groundY} x2={easelX + 6} y2={groundY - 172} stroke="#92400E" strokeWidth={5} />
              <rect x={easelX - 36} y={panelCy - 44} width={72} height={88} rx={7} fill="#78350F" stroke={rim} strokeWidth={2.2} />
              <circle cx={easelX} cy={panelCy} r={34 + carveU * 38} fill={rim} opacity={(0.14 + carveU * 0.22) * shimmer} />
              <circle cx={easelX} cy={panelCy} r={20} fill="none" stroke="#FEF08A" strokeWidth={2} opacity={0.44 + carveU * 0.50} />
              {[0, 1, 2, 3].map((si) => {
                const su = (((tSec * 0.58 + si * 0.25) % 1) + 1) % 1;
                const sEnv = Math.sin(su * Math.PI);
                return (
                  <circle
                    key={`cedar-shaving-${si}`}
                    cx={easelX + Math.sin(tSec * 2.1 + si * 1.4) * 26}
                    cy={panelCy - 8 + su * 54}
                    r={2.2 + (si % 2) * 1.0}
                    fill="#FBBF24"
                    opacity={sEnv * sEnv * (0.40 + 0.50 * carveU)}
                  />
                );
              })}
            </g>
          );
        })()}

        {/* Pass 36: Kindle Turquoise Fanous Pedestal — limestone plinth, octagonal turquoise-gold mosaic fanous & starlight glow */}
        {realAction === "kindle_turquoise_fanous_pedestal" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.24) / 0.54));
          const fx = curX + curFacing * 116;
          const lampY = groundY - 148;
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.1);
          return (
            <g>
              <ellipse cx={fx} cy={groundY + 3} rx={72 + igniteU * 52} ry={15 + igniteU * 7} fill="#5EEAD4" opacity={0.14 + igniteU * 0.18 * glowBreath} />
              <rect x={fx - 22} y={groundY - 110} width={44} height={110} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${fx - 16},${groundY - 110} ${fx - 22},${lampY - 24} ${fx + 22},${lampY - 24} ${fx + 16},${groundY - 110}`}
                fill="#0F766E"
                stroke={rim}
                strokeWidth={2.4}
              />
              <rect
                x={fx - 11}
                y={lampY - 14}
                width={22}
                height={32}
                rx={4}
                fill="#5EEAD4"
                opacity={(0.34 + 0.64 * igniteU) * glowBreath}
              />
              <path
                d={`M ${fx - 24} ${lampY - 24} Q ${fx} ${lampY - 56} ${fx + 24} ${lampY - 24} Z`}
                fill="#D97706"
                stroke={rim}
                strokeWidth={2.2}
              />
            </g>
          );
        })()}

        {/* Pass 40: Kindle Sapphire Qandil Pedestal — limestone plinth, octagonal sapphire-glass mihrab qandil & cobalt-gold bloom */}
        {realAction === "kindle_sapphire_qandil_pedestal" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.24) / 0.54));
          const fx = curX + curFacing * 116;
          const lampY = groundY - 148;
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.1);
          return (
            <g>
              <ellipse cx={fx} cy={groundY + 3} rx={72 + igniteU * 52} ry={15 + igniteU * 7} fill="#60A5FA" opacity={0.14 + igniteU * 0.18 * glowBreath} />
              <rect x={fx - 22} y={groundY - 110} width={44} height={110} rx={4} fill="#CBD5E1" stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${fx - 16},${groundY - 110} ${fx - 22},${lampY - 24} ${fx + 22},${lampY - 24} ${fx + 16},${groundY - 110}`}
                fill="#1D4ED8"
                stroke={rim}
                strokeWidth={2.4}
              />
              <rect
                x={fx - 11}
                y={lampY - 14}
                width={22}
                height={32}
                rx={4}
                fill="#93C5FD"
                opacity={(0.34 + 0.64 * igniteU) * glowBreath}
              />
              <path
                d={`M ${fx - 24} ${lampY - 24} Q ${fx} ${lampY - 56} ${fx + 24} ${lampY - 24} Z`}
                fill="#D97706"
                stroke={rim}
                strokeWidth={2.2}
              />
            </g>
          );
        })()}

        {/* Pass 42: Kindle Jade Mishkat Arch — limestone arch crane, octagonal jade-glass mishkat lantern & emerald-gold bloom */}
        {realAction === "kindle_jade_mishkat_arch" && (() => {
          const igniteU = easeInOut(clamp01((p - 0.24) / 0.54));
          const fx = curX + curFacing * 118;
          const sway = Math.sin(tSec * 2.0) * 5 * (0.3 + 0.7 * igniteU);
          const lx = fx - curFacing * 18 + sway;
          const lampY = groundY - 196;
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.1);
          return (
            <g>
              <ellipse cx={lx} cy={groundY + 3} rx={72 + igniteU * 52} ry={15 + igniteU * 7} fill="#34D399" opacity={0.14 + igniteU * 0.18 * glowBreath} />
              <rect x={fx - 20} y={groundY - 20} width={40} height={20} fill="#CBD5E1" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${fx + curFacing * 10} ${groundY - 20} L ${fx + curFacing * 10} ${groundY - 268} Q ${fx + curFacing * 10} ${groundY - 294} ${fx - curFacing * 18} ${groundY - 274}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={4.4}
              />
              <line x1={fx - curFacing * 18} y1={groundY - 274} x2={lx} y2={lampY - 18} stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${lx - 15},${lampY - 18} ${lx + 15},${lampY - 18} ${lx + 19},${lampY + 10} ${lx},${lampY + 26} ${lx - 19},${lampY + 10}`}
                fill="#10B981"
                stroke={rim}
                strokeWidth={2.2}
              />
              <circle cx={lx} cy={lampY - 2} r={9.5} fill="#FEF9C3" opacity={(0.36 + 0.62 * igniteU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 44: Raise Alabaster Mihrab Lantern — curved brass hoist stand, braided cord & ascending carved alabaster lamp */}
        {realAction === "raise_alabaster_mihrab_lantern_act" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const sx = curX + curFacing * 116;
          const lx = sx - curFacing * 20;
          const ly = lerp(groundY - 144, groundY - 224, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={lx} cy={groundY + 3} rx={72 + hoistU * 54} ry={14 + hoistU * 8} fill="#FEF3C7" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={sx - 20} y={groundY - 18} width={40} height={18} fill="#94A3B8" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${sx} ${groundY - 18} L ${sx} ${groundY - 278} Q ${sx} ${groundY - 296} ${lx} ${groundY - 286}`}
                fill="none"
                stroke="#B45309"
                strokeWidth={4.8}
              />
              <line x1={lx} y1={groundY - 286} x2={lx} y2={ly - 18} stroke={rim} strokeWidth={2.2} />
              <ellipse cx={lx} cy={ly} rx={16} ry={21} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={2.4} />
              <circle cx={lx} cy={ly} r={28 + hoistU * 24} fill="#F5C76B" opacity={(0.18 + 0.24 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 48: Hoist Fez Emerald Qandil — curved brass crane, braided cord & ascending octagonal emerald-gold qandil */}
        {realAction === "hoist_fez_emerald_qandil_act" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const sx = curX + curFacing * 116;
          const lx = sx - curFacing * 20;
          const ly = lerp(groundY - 144, groundY - 226, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={lx} cy={groundY + 3} rx={72 + hoistU * 54} ry={14 + hoistU * 8} fill="#6EE7B7" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={sx - 20} y={groundY - 18} width={40} height={18} fill="#94A3B8" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${sx} ${groundY - 18} L ${sx} ${groundY - 278} Q ${sx} ${groundY - 296} ${lx} ${groundY - 286}`}
                fill="none"
                stroke="#B45309"
                strokeWidth={4.8}
              />
              <line x1={lx} y1={groundY - 286} x2={lx} y2={ly - 20} stroke={rim} strokeWidth={2.2} />
              <polygon
                points={`${lx},${ly - 22} ${lx + 16},${ly - 5} ${lx + 12},${ly + 18} ${lx - 12},${ly + 18} ${lx - 16},${ly - 5}`}
                fill="#34D399"
                stroke="#FDE68A"
                strokeWidth={2.4}
              />
              <circle cx={lx} cy={ly} r={28 + hoistU * 24} fill="#6EE7B7" opacity={(0.18 + 0.24 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 41: Hoist Qayrawan Lantern Courtyard — cedar winch stand, braided cord & ascending multi-tier brass chandelier */}
        {realAction === "hoist_qayrawan_lantern_courtyard" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const wx = curX + curFacing * 114;
          const lx = wx + curFacing * 24;
          const ly = lerp(groundY - 146, groundY - 236, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={lx} cy={groundY + 3} rx={72 + hoistU * 52} ry={14 + hoistU * 8} fill="#F59E0B" opacity={0.14 + hoistU * 0.18 * glowBreath} />
              <rect x={wx - 20} y={groundY - 18} width={40} height={18} fill="#9C8F7A" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${wx} ${groundY - 18} L ${wx} ${groundY - 284} Q ${wx} ${groundY - 302} ${lx} ${groundY - 294}`}
                fill="none"
                stroke="#6B4226"
                strokeWidth={5.2}
              />
              <line x1={lx} y1={groundY - 294} x2={lx} y2={ly - 16} stroke={rim} strokeWidth={2.2} />
              <ellipse cx={lx} cy={ly - 4} rx={20} ry={6} fill="#D9A441" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={lx} cy={ly + 9} rx={13} ry={4.5} fill="#D9A441" stroke={rim} strokeWidth={2.0} />
              <circle cx={lx} cy={ly - 10} r={5.5 + hoistU * 3.5} fill="#FFFAD6" opacity={(0.42 + 0.56 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 44: Hoist Damascus Amber Qandil Scene — arched walnut hoist post, brass chain & ascending amber Damascus qandil */}
        {realAction === "hoist_damascus_amber_qandil_scene" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const wx = curX + curFacing * 114;
          const lx = wx + curFacing * 24;
          const ly = lerp(groundY - 144, groundY - 240, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={lx} cy={groundY + 3} rx={74 + hoistU * 52} ry={14 + hoistU * 8} fill="#F59E0B" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={wx - 20} y={groundY - 18} width={40} height={18} fill="#5C3A21" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${wx} ${groundY - 18} L ${wx} ${groundY - 288} Q ${wx} ${groundY - 306} ${lx} ${groundY - 298}`}
                fill="none"
                stroke="#6B4226"
                strokeWidth={5.2}
              />
              <line x1={lx} y1={groundY - 298} x2={lx} y2={ly - 18} stroke="#FDE68A" strokeWidth={2.2} />
              <ellipse cx={lx} cy={ly} rx={15} ry={21} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2.2} />
              <polygon points={`${lx - 13},${ly - 16} ${lx},${ly - 30} ${lx + 13},${ly - 16}`} fill="#B45309" stroke={rim} strokeWidth={2.0} />
              <circle cx={lx} cy={ly} r={8.5} fill="#FFFAD6" opacity={(0.44 + 0.54 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 44: Raise Emerald Fanous Post — arched limestone pillar, brass bracket, faceted emerald lantern & emerald-gold bloom */}
        {realAction === "raise_emerald_fanous_post" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = curX + curFacing * 124;
          const hookY = groundY - 216;
          const fanousX = postX - curFacing * 24;
          const fanousY = lerp(groundY - 138, hookY + 30, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.1);
          return (
            <g>
              <ellipse cx={fanousX} cy={groundY + 3} rx={72 + hoistU * 54} ry={15 + hoistU * 7} fill="#34D399" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#94A3B8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#94A3B8" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${fanousX} ${hookY + 4}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <polygon
                points={`${fanousX - 14},${fanousY - 16} ${fanousX + 14},${fanousY - 16} ${fanousX + 18},${fanousY + 4} ${fanousX + 10},${fanousY + 20} ${fanousX - 10},${fanousY + 20} ${fanousX - 18},${fanousY + 4}`}
                fill="#047857"
                stroke={rim}
                strokeWidth={2.2}
              />
              <circle cx={fanousX} cy={fanousY + 2} r={7.5} fill="#FEF08A" opacity={(0.40 + 0.58 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 45: Hoist Cordoba Qandil Crane — arched marble pillar, curved brass crane, pierced-brass amber qandil & golden bloom */}
        {realAction === "hoist_cordoba_qandil_crane" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = curX + curFacing * 124;
          const hookY = groundY - 216;
          const qx = postX - curFacing * 24;
          const qy = lerp(groundY - 138, hookY + 30, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 54} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#CBD5E1" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#CBD5E1" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <circle cx={qx} cy={qy} r={16} fill="#F59E0B" stroke={rim} strokeWidth={2.2} />
              <circle cx={qx} cy={qy} r={7.5} fill="#FEF9C3" opacity={(0.42 + 0.56 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 47: Hoist Qarawiyyin Bronze Fanous — floor-grounded limestone hoist pillar, brass arm & pierced octagonal turquoise-amber fanous */}
        {realAction === "hoist_qarawiyyin_fanous_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 54} ry={15 + hoistU * 7} fill="#2DD4BF" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6C7B2" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6C7B2" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <polygon
                points={`${qx},${qy - 17} ${qx + 13},${qy - 6} ${qx + 13},${qy + 8} ${qx},${qy + 17} ${qx - 13},${qy + 8} ${qx - 13},${qy - 6}`}
                fill="#B45309"
                stroke={rim}
                strokeWidth={2.2}
              />
              <circle cx={qx} cy={qy} r={6.5} fill="#2DD4BF" opacity={(0.46 + 0.52 * hoistU) * glowBreath} />
              <circle cx={qx} cy={qy} r={3.2} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 49: Hoist Alhambra Pierced Amber Qandil — floor-grounded Granada marble hoist pillar, bronze crane & star-pierced amber qandil */}
        {realAction === "hoist_alhambra_qandil_act" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 54} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6C7B2" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6C7B2" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <polygon
                points={`${qx},${qy - 17} ${qx + 13},${qy - 6} ${qx + 11},${qy + 9} ${qx},${qy + 17} ${qx - 11},${qy + 9} ${qx - 13},${qy - 6}`}
                fill="#F59E0B"
                stroke={rim}
                strokeWidth={2.2}
              />
              <circle cx={qx} cy={qy} r={5.5} fill="#FEF9C3" opacity={(0.48 + 0.50 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 50: Hoist Alhambra Cobalt Qandil — floor-grounded marble hoist pillar, brass crane arm & pierced hexagonal cobalt-amber qandil */}
        {realAction === "hoist_alhambra_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 54} ry={15 + hoistU * 7} fill="#60A5FA" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#E2E8F0" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#E2E8F0" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <polygon
                points={`${qx},${qy - 17} ${qx + 13},${qy - 5} ${qx + 11},${qy + 10} ${qx},${qy + 17} ${qx - 11},${qy + 10} ${qx - 13},${qy - 5}`}
                fill="#1D4ED8"
                stroke={rim}
                strokeWidth={2.2}
              />
              <circle cx={qx} cy={qy} r={6.5} fill="#93C5FD" opacity={(0.46 + 0.52 * hoistU) * glowBreath} />
              <circle cx={qx} cy={qy} r={3.2} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 52: Hoist Sultan Hassan Amber Qandil — ablaq limestone hoist pillar, brass crane arm & enamelled Mamluk glass qandil */}
        {realAction === "hoist_sultan_hassan_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6C5A5" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6C5A5" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <path
                d={`M ${qx - 11} ${qy - 16} L ${qx + 11} ${qy - 16} Q ${qx + 16} ${qy + 2} ${qx + 9} ${qy + 16} L ${qx - 9} ${qy + 16} Q ${qx - 16} ${qy + 2} ${qx - 11} ${qy - 16} Z`}
                fill="#F59E0B"
                stroke={rim}
                strokeWidth={2.2}
              />
              <rect x={qx - 12} y={qy - 3} width={24} height={5} fill="#0284C7" />
              <circle cx={qx} cy={qy} r={4.2} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 50: Hoist Qayrawan Pierced-Bronze Chandelier — floor-grounded sandstone stanchion, jib arm & two-tier mosque chandelier */}
        {realAction === "hoist_qayrawan_chandelier_act" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 108;
          const hookY = groundY - 224;
          const qx = postX - curFacing * 28;
          const qy = lerp(groundY - 138, hookY + 34, hoistU);
          const glowBreath = 0.85 + 0.15 * Math.sin(tSec * 2.8);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={76 + hoistU * 56} ry={15 + hoistU * 7} fill="#D99B2B" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#B99972" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B99972" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 15} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 12}`}
                fill="none"
                stroke="#FDE68A"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy - 2} rx={16} ry={5} fill="#B47B22" stroke={rim} strokeWidth={2.0} />
              <ellipse cx={qx} cy={qy + 10} rx={24} ry={6.5} fill="#B47B22" stroke={rim} strokeWidth={2.2} />
              <circle cx={qx} cy={qy + 4} r={5.5} fill="#FEF9C3" opacity={(0.50 + 0.48 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 54: Hoist Medina Brass Crescent Qandil — floor-grounded sandstone stanchion, pulley arc & glowing turquoise-amber crescent qandil */}
        {realAction === "hoist_medina_qandil_winch_act" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 108;
          const hookY = groundY - 226;
          const qx = postX - curFacing * 28;
          const qy = lerp(groundY - 138, hookY + 34, hoistU);
          const glowBreath = 0.85 + 0.15 * Math.sin(tSec * 2.7);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={76 + hoistU * 58} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C2A37A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C2A37A" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 16} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#FDE68A"
                strokeWidth={3}
              />
              <polygon points={`${qx - 14},${qy - 6} ${qx},${qy - 18} ${qx + 14},${qy - 6}`} fill="#B45309" stroke={rim} strokeWidth={2.0} />
              <polygon points={`${qx - 11},${qy - 6} ${qx + 11},${qy - 6} ${qx + 7},${qy + 14} ${qx - 7},${qy + 14}`} fill="#F59E0B" stroke={rim} strokeWidth={2.2} />
              <circle cx={qx} cy={qy + 3} r={5.5} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 53: Hoist Qayrawan Amber Qandil Pulley — carved limestone hoist arch, brass crane arm & amber-jade sanctuary qandil */}
        {realAction === "hoist_qayrawan_qandil_pulley" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 220;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 58} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6C5A5" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6C5A5" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <path
                d={`M ${qx - 11} ${qy - 16} L ${qx + 11} ${qy - 16} Q ${qx + 16} ${qy + 2} ${qx + 9} ${qy + 16} L ${qx - 9} ${qy + 16} Q ${qx - 16} ${qy + 2} ${qx - 11} ${qy - 16} Z`}
                fill="#F59E0B"
                stroke={rim}
                strokeWidth={2.2}
              />
              <rect x={qx - 12} y={qy - 3} width={24} height={5} fill="#14B8A6" />
              <circle cx={qx} cy={qy} r={4.2} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 54: Hoist Iznik Enamelled Glass Qandil — floor-grounded marble winch column, brass arm & cobalt-turquoise sanctuary qandil */}
        {realAction === "hoist_iznik_qandil_sanctuary_act" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 108;
          const hookY = groundY - 224;
          const qx = postX - curFacing * 28;
          const qy = lerp(groundY - 138, hookY + 36, hoistU);
          const glowBreath = 0.85 + 0.15 * Math.sin(tSec * 2.8);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={76 + hoistU * 56} ry={15 + hoistU * 7} fill="#2DD4BF" opacity={0.14 + hoistU * 0.20 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#E2DDD2" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#E2DDD2" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 15} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#FDE68A"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={15} ry={19} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <rect x={qx - 12} y={qy - 3} width={24} height={6} rx={2} fill="#2DD4BF" />
              <circle cx={qx} cy={qy + 3} r={5.5} fill="#FEF9C3" opacity={(0.50 + 0.48 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 53: Hoist Cordoba Mezquita Bronze Chandelier — striped crimson-cream voussoir pillar, bronze arm & glowing multi-cup chandelier */}
        {realAction === "hoist_cordoba_mezquita_chandelier_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#E7DCC6" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#E7DCC6" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={groundY - 96} width={18} height={16} fill="#991B1B" />
              <rect x={postX - 9} y={groundY - 156} width={18} height={16} fill="#991B1B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 12}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy + 3} rx={18} ry={5.5} fill="#B45309" stroke={rim} strokeWidth={2.2} />
              <circle cx={qx - 11} cy={qy - 3} r={3.6} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
              <circle cx={qx} cy={qy - 4} r={4.2} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
              <circle cx={qx + 11} cy={qy - 3} r={3.6} fill="#FEF9C3" opacity={(0.52 + 0.46 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 58: Hoist Al-Quds Olive Oil Qandil — honey-limestone sanctuary pillar, brass arm & glowing olive-glass qandil */}
        {realAction === "hoist_alquds_olive_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#84CC16" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C7A670" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C7A670" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#65A30D" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 59: Hoist Tlemcen Pierced-Bronze Qandil — sandstone-turquoise sanctuary pillar, brass arm & glowing turquoise-glass qandil */}
        {realAction === "hoist_tlemcen_bronze_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6BC92" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6BC92" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY + 46} width={18} height={14} fill="#0D9488" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#C9963B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0D9488" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 60: Hoist Edirne Selimiye Tulip Qandil — marble sanctuary pillar, brass arm & glowing turquoise tulip qandil */}
        {realAction === "hoist_edirne_tulip_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#E2E8F0" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#E2E8F0" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY + 26} width={18} height={10} fill="#14B8A6" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0D9488" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}


        {/* Pass 61: Hoist Tlemcen Cedar Arch Qandil — cedar-plaster sanctuary pillar, horseshoe brass arm & glowing amber qandil */}
        {realAction === "hoist_tlemcen_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#FBBF24" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#B98B56" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#7C4D25" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 62: Hoist Marrakech Koutoubia Pierced Qandil — terracotta sandstone sanctuary pillar, brass horseshoe arm & glowing saffron qandil */}
        {realAction === "hoist_marrakech_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#EA580C" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C26D3D" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#9A4E27" stroke={rim} strokeWidth={2.2} />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#EA580C" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 60: Hoist Tabriz Cobalt-Bronze Qandil — cobalt-turquoise sanctuary pillar, brass arm & glowing sapphire-cobalt qandil */}
        {realAction === "hoist_tabriz_cobalt_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#1D4ED8" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D2C3A6" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D2C3A6" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY + 44} width={18} height={20} fill="#1D4ED8" />
              <rect x={postX - 9} y={hookY + 51} width={18} height={6} fill="#2DD4BF" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#C9963B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 64: Hoist Yazd Badgir Turquoise Qandil — mudbrick-turquoise sanctuary pillar, brass arm & glowing turquoise qandil */}
        {realAction === "hoist_yazd_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C48A56" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B07648" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0D9488" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0D9488" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 65: Hoist Multan Kashigari Cobalt Qandil — cobalt-white tiled sanctuary pillar, brass arm & glowing cobalt qandil */}
        {realAction === "hoist_multan_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#3B82F6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#1E40AF" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#E2E8F0" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 66: Hoist Seville Giralda Bronze Qandil — alternating voussoir Andalusi pier, brass arm & glowing amber qandil */}
        {realAction === "hoist_seville_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 220;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#B45309" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#92400E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 28} width={20} height={10} fill="#FEF3C7" />
              <rect x={postX - 10} y={hookY + 76} width={20} height={10} fill="#FEF3C7" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 67: Hoist Zanzibar Coral Arch Qandil — coastal coral-stone pier with turquoise inlays, braided rope & glowing emerald-amber qandil */}
        {realAction === "hoist_zanzibar_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 220;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6D3D1" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#A8A29E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 28} width={20} height={10} fill="#0F766E" />
              <rect x={postX - 10} y={hookY + 76} width={20} height={10} fill="#0F766E" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0D9488" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 68: Hoist Sivas Gok Medrese Turquoise Qandil — limestone & turquoise tiled sanctuary pillar, brass arm & glowing qandil */}
        {realAction === "hoist_sivas_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6AE7B" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C69862" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0D9488" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0F766E" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 69: Hoist Kilwa Coral Dome Qandil — Swahili coral-stone pier with sea-emerald inlays, braided rope & glowing emerald-gold qandil */}
        {realAction === "hoist_kilwa_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 220;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#E7E5E4" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B4AEA8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 28} width={20} height={10} fill="#047857" />
              <rect x={postX - 10} y={hookY + 76} width={20} height={10} fill="#047857" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#059669" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 70: Hoist Tunis Zaytuna Courtyard Qandil — honey-limestone pier with turquoise ceramic bands, braided rope & glowing amber-emerald qandil */}
        {realAction === "hoist_tunis_zaytuna_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 220;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.95);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#F5E8C7" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6AE7B" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 28} width={20} height={10} fill="#0D9488" />
              <rect x={postX - 10} y={hookY + 76} width={20} height={10} fill="#0D9488" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F5C76B"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 69: Hoist Meknes Bab Mansour Emerald Qandil — limestone & emerald zellij pier, brass arm & glowing qandil */}
        {realAction === "hoist_meknes_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D0AE7E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B89462" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#059669" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#047857" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 72: Hoist Nablus Olive-Emerald Qandil — pale limestone pier, olive frieze, braided golden pulley rope & glowing qandil */}
        {realAction === "hoist_nablus_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.9);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#84CC16" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#DDD0B8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C6B598" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#4D7C0F" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#3F6212" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 73: Hoist Tetouan Andalusian Turquoise Qandil — limestone & turquoise zellij pier, brass arm, braided pulley rope & glowing qandil */}
        {realAction === "hoist_tetouan_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#E2D6C0" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C8B99E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0D9488" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0F766E" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 74: Hoist Sfax Aghlabid Courtyard Qandil — pale limestone pier, amber frieze, braided golden pulley rope & glowing qandil */}
        {realAction === "hoist_sfax_qandil_hoist" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F59E0B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6C3A0" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C2AE88" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#B45309" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#B45309" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF9C3" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 75: Hoist Sheki Shebeke Stained-Glass Qandil — carved walnut pier, jewel-glass frieze, brass arm, braided pulley rope & glowing qandil */}
        {realAction === "hoist_sheki_shebeke_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#14B8A6" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#7C4A2A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#5C361E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#14B8A6" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#2563EB" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#14B8A6" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 76: Hoist Thatta Kashi Cobalt-Turquoise Qandil — carved sandstone pier, glazed kashi frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_thatta_kashi_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#06B6D4" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D2A672" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B48656" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#1D4ED8" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#06B6D4" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#06B6D4" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 77: Hoist Bijapur Basalt Dome Qandil — carved Deccan basalt pier, emerald-gold frieze, braided pulley rope & glowing emerald-amber qandil */}
        {realAction === "hoist_bijapur_dome_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#334155" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#1E293B" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#10B981" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#10B981" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 77 Parity Fix: Hoist Crescent Beacon Staff — brass crescent beacon raised smoothly from courtyard plinth */}
        {realAction === "hoist_crescent_beacon_staff" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.22) / 0.56));
          const staffX = cx + curFacing * 96;
          const topY = lerp(groundY - 168, groundY - 238, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.8);
          return (
            <g>
              <ellipse cx={staffX} cy={groundY + 3} rx={64 + hoistU * 48} ry={14 + hoistU * 6} fill="#F5C76B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={staffX - 16} y={groundY - 16} width={32} height={16} rx={3} fill="#475569" stroke={rim} strokeWidth={2.2} />
              <line x1={staffX} y1={groundY - 16} x2={staffX} y2={topY + 14} stroke="#D9A441" strokeWidth={5} strokeLinecap="round" />
              <circle cx={staffX} cy={topY} r={16} fill="#F5C76B" stroke={rim} strokeWidth={2.2} />
              <circle cx={staffX + curFacing * 5} cy={topY - 2} r={11} fill="#0F172A" />
              <circle cx={staffX - curFacing * 3} cy={topY} r={22 + hoistU * 14} fill="#FEF08A" opacity={(0.20 + 0.22 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 77 Parity Fix: Hoist Courtyard Cistern Bucket — carved stone cistern wellhead, pulley arch & copper water bucket */}
        {realAction === "hoist_courtyard_cistern_bucket" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const wellX = cx + curFacing * 102;
          const hookY = groundY - 210;
          const by = lerp(groundY - 76, groundY - 146, hoistU);
          return (
            <g>
              <rect x={wellX - 30} y={groundY - 52} width={60} height={52} rx={4} fill="#64748B" stroke={rim} strokeWidth={2.2} />
              <rect x={wellX - 34} y={groundY - 58} width={68} height={10} rx={3} fill="#94A3B8" stroke={rim} strokeWidth={2.0} />
              <path
                d={`M ${wellX - 24} ${groundY - 58} L ${wellX - 24} ${hookY + 14} Q ${wellX} ${hookY - 14} ${wellX + 24} ${hookY + 14} L ${wellX + 24} ${groundY - 58}`}
                fill="none"
                stroke="#D9A441"
                strokeWidth={4}
              />
              <line x1={wellX} y1={hookY + 4} x2={wellX} y2={by - 10} stroke="#F7CE68" strokeWidth={2.8} />
              <path
                d={`M ${wellX - 13} ${by - 10} L ${wellX + 13} ${by - 10} L ${wellX + 10} ${by + 12} L ${wellX - 10} ${by + 12} Z`}
                fill="#B45309"
                stroke={rim}
                strokeWidth={2.2}
              />
              <ellipse cx={wellX} cy={by - 9} rx={11} ry={3.2} fill="#38BDF8" opacity={0.78} />
            </g>
          );
        })()}

        {/* Pass 78: Hoist Golconda Deccan Emerald-Gold Qandil — carved granite pier, emerald-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_golconda_deccan_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.0);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#64748B" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#475569" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#10B981" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#10B981" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 79: Hoist Mombasa Coral-Stone Turquoise-Gold Qandil — Swahili coral pier, turquoise-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_mombasa_coral_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.05);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#0D9488" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C4B59A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6C5A9" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0D9488" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0D9488" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 80: Hoist Taza Monumental Pierced-Bronze Qandil — carved Moroccan cedar pier, bronze-turquoise frieze, braided pulley rope & tiered chandelier */}
        {realAction === "hoist_taza_bronze_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.04);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F5C76B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#78350F" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#6B3E26" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#D9A441" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#14B8A6" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <polygon points={`${qx},${qy - 18} ${qx + 18},${qy + 8} ${qx - 18},${qy + 8}`} fill="#B45309" stroke={rim} strokeWidth={2.2} />
              <rect x={qx - 20} y={qy + 6} width={40} height={4.5} rx={1.5} fill="#F5C76B" stroke={rim} strokeWidth={1.6} />
              <ellipse cx={qx} cy={qy - 2} rx={6} ry={8} fill="#FEF08A" opacity={(0.56 + 0.42 * hoistU) * glowBreath} />
            </g>
          );
        })()}


        {/* Pass 81: Hoist Essaouira Atlantic-Sapphire Qandil — carved sandstone pier, sapphire-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_essaouira_atlantic_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.08);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#0284C7" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C28E5C" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D4A373" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0284C7" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0284C7" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 82: Hoist Malacca Carved-Teak Sea-Jade Qandil — Malacca teak pier, jade-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_malacca_teak_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.05);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#5C361B" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#724626" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#10B981" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#10B981" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 84: Hoist Turpan Emin Sanctuary Qandil — baked-ochre brick pier, turquoise-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_turpan_emin_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.08);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#0D9488" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#B45309" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#CA8A4A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0D9488" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0D9488" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 83: Hoist Ahmadabad Pierced-Brass Qandil — carved sandstone jali pier, brass-teal frieze, braided pulley rope & tiered chandelier */}
        {realAction === "hoist_ahmadabad_brass_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.04);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#F5C76B" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#92400E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B47D4C" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#D9A441" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#0F766E" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <polygon points={`${qx},${qy - 18} ${qx + 18},${qy + 8} ${qx - 18},${qy + 8}`} fill="#B45309" stroke={rim} strokeWidth={2.2} />
              <rect x={qx - 20} y={qy + 6} width={40} height={4.5} rx={1.5} fill="#F5C76B" stroke={rim} strokeWidth={1.6} />
              <ellipse cx={qx} cy={qy - 2} rx={6} ry={8} fill="#FEF08A" opacity={(0.56 + 0.42 * hoistU) * glowBreath} />
            </g>
          );
        })()}


        {/* Pass 85: Hoist Aceh Carved-Camphor Emerald Qandil — Aceh camphor pier, emerald-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_aceh_camphor_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.05);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#4D2C16" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#60381E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#10B981" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#10B981" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 86: Hoist Kutahya Glazed Ceramic Qandil — cobalt-coral glazed tile pier, braided pulley rope & ceramic-brass chandelier */}
        {/* Pass 87: Hoist Jaunpur Atala Sanctuary Qandil — carved sandstone pier, emerald-gold frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_jaunpur_atala_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.10);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#D97706" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#92400E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B47E52" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0F766E" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#D97706" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 88: Hoist Mandu Sandstone Sanctuary Qandil — red Malwa sandstone pier, ivory-gold frieze, hand-anchored braided pulley rope & crimson-gold qandil */}
        {realAction === "hoist_mandu_sandstone_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.12);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#B91C1C" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#7F1D1D" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#99382E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#E2D2B2" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F5C76B" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#B91C1C" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 92: Hoist Gulbarga Vault Sanctuary Qandil — Deccan basalt pier, ochre-emerald frieze, hand-anchored braided pulley rope & emerald-gold qandil */}
        {realAction === "hoist_gulbarga_vault_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.16);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#0F766E" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#44403C" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#605448" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#D97706" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#0F766E" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0F766E" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 95: Hoist Hebron Cobalt Sanctuary Qandil — Al-Khalil limestone pier, cobalt-amber frieze, hand-anchored braided pulley rope & cobalt-glass qandil */}
        {realAction === "hoist_hebron_cobalt_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.18);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#1D4ED8" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#C8BCA8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#E2D8C6" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#1D4ED8" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F59E0B" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 96: Hoist Alanya Terracotta Sanctuary Qandil — Kızıl Kule red-terracotta pier, alabaster-amber frieze, hand-anchored braided pulley rope & Seljuk qandil */}
        {realAction === "hoist_alanya_terracotta_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.20);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#C2410C" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#9A3412" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#B4532A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#E8D6B8" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F59E0B" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#C2410C" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 97: Hoist Hyderabad Charminar Qandil — Deccan lime-stucco pier, jade-amber frieze, hand-anchored braided pulley rope & jade-enamel qandil */}
        {realAction === "hoist_hyderabad_charminar_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.20);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#0F766E" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#D6CCB8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#E8DECC" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#0F766E" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#F59E0B" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#0F766E" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {/* Pass 98: Hoist Elbasan Walnut Sanctuary Qandil — Xhamia Mbret walnut pier, limestone-emerald frieze, hand-anchored braided pulley rope & pierced brass qandil */}
        {realAction === "hoist_elbasan_walnut_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.22);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#047857" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#4A2712" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#683A1C" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#F5EFE6" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#10B981" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#047857" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}
        {realAction === "hoist_kutahya_ceramic_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.06);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#38BDF8" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#1E3A8A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#2DD4BF" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#E11D48" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <polygon points={`${qx},${qy - 18} ${qx + 18},${qy + 8} ${qx - 18},${qy + 8}`} fill="#1D4ED8" stroke={rim} strokeWidth={2.2} />
              <rect x={qx - 20} y={qy + 6} width={40} height={4.5} rx={1.5} fill="#F5C76B" stroke={rim} strokeWidth={1.6} />
              <ellipse cx={qx} cy={qy - 2} rx={6} ry={8} fill="#FEF08A" opacity={(0.56 + 0.42 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 88: Hoist Tripoli Al-Mansouri Mamluk Emerald Qandil — limestone pier, bronze-emerald frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_tripoli_mansouri_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.08);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#10B981" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#A68A5E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#D6C6AC" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#8C6239" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#10B981" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#10B981" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 89: Hoist Xi'an Celadon Qandil — carved cedar pier with celadon bands, braided pulley rope & octagonal celadon-jade chandelier */}
        {realAction === "hoist_xian_celadon_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 2.98);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#34D399" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#7C2D12" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#7C2D12" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#10B981" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#34D399" />
              <path
                d={`M ${skMain.rHand.x} ${skMain.rHand.y} L ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 16}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <polygon points={`${qx},${qy - 18} ${qx + 18},${qy + 8} ${qx - 18},${qy + 8}`} fill="#34D399" stroke={rim} strokeWidth={2.2} />
              <rect x={qx - 20} y={qy + 6} width={40} height={4.5} rx={1.5} fill="#F5C76B" stroke={rim} strokeWidth={1.6} />
              <ellipse cx={qx} cy={qy - 2} rx={6} ry={8} fill="#FEF08A" opacity={(0.56 + 0.42 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 90: Hoist Mahdia Great Mosque Sapphire Qandil — golden-sandstone pier, bronze-sapphire frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_mahdia_sanctuary_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.10);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#38BDF8" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#A68A5E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#DABD8A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#8C6239" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#2563EB" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#2563EB" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 91: Hoist Taroudant Great Mosque Emerald-Amber Qandil — ochre-sandstone pier, brass-emerald frieze, braided pulley rope & glowing qandil */}
        {realAction === "hoist_taroudant_sanctuary_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.12);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#34D399" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#9A5B32" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#C27844" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#78350F" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#059669" />
              <path
                d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`}
                fill="none"
                stroke="#F7CE68"
                strokeWidth={3}
              />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#059669" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 94: Hoist Tozeur Oasis Geometric Ochre-Brick Emerald-Amber Qandil — ochre-brick pier, palm-beam bracket, braided pulley rope & glowing qandil */}
        {realAction === "hoist_tozeur_oasis_qandil" && (() => {
          const hoistU = easeInOut(clamp01((p - 0.24) / 0.54));
          const postX = cx + curFacing * 106;
          const hookY = groundY - 218;
          const qx = postX - curFacing * 26;
          const qy = lerp(groundY - 138, hookY + 32, hoistU);
          const glowBreath = 0.84 + 0.16 * Math.sin(tSec * 3.14);
          return (
            <g>
              <ellipse cx={qx} cy={groundY + 3} rx={72 + hoistU * 56} ry={15 + hoistU * 7} fill="#34D399" opacity={0.14 + hoistU * 0.22 * glowBreath} />
              <rect x={postX - 18} y={groundY - 16} width={36} height={16} rx={3} fill="#92400E" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 9} y={hookY} width={18} height={groundY - 16 - hookY} rx={3} fill="#CA8A4A" stroke={rim} strokeWidth={2.2} />
              <rect x={postX - 10} y={hookY + 26} width={20} height={10} fill="#92400E" />
              <rect x={postX - 10} y={hookY + 42} width={20} height={10} fill="#059669" />
              <path d={`M ${postX} ${hookY + 6} Q ${postX - curFacing * 14} ${hookY - 12} ${qx} ${hookY + 4} L ${qx} ${qy - 14}`} fill="none" stroke="#F7CE68" strokeWidth={3} />
              <ellipse cx={qx} cy={qy} rx={14} ry={18} fill="#059669" stroke={rim} strokeWidth={2.2} />
              <ellipse cx={qx} cy={qy} rx={5.5} ry={8} fill="#FEF08A" opacity={(0.54 + 0.44 * hoistU) * glowBreath} />
            </g>
          );
        })()}

        {/* Pass 17: C∞ warm brotherhood floor-bounce halo during reconcile_two_brothers & read_open_quran */}
        {(realAction === "reconcile_two_brothers" || realAction === "read_open_quran") && (() => {
          const haloU = easeInOut(clamp01((p - 0.28) / 0.46));
          const breathGlow = 0.78 + 0.22 * Math.sin(tSec * 2.2);
          const hx = realAction === "reconcile_two_brothers" ? cx : curX + curFacing * 150;
          return haloU > 0.01 ? (
            <ellipse
              cx={hx}
              cy={groundY + 2}
              rx={95 + haloU * 75}
              ry={16 + haloU * 14}
              fill={rim}
              opacity={haloU * breathGlow * 0.22}
            />
          ) : null;
        })()}
      </svg>
    </AbsoluteFill>
  );
};
