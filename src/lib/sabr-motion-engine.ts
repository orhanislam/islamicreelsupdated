import {
  buildWalkPoseRig,
  blendPoseRig,
  computeSkeleton,
  POSE_STAND_IDLE,
  type PoseRig,
} from "./real-action-animator";

export interface PoseKey {
  /** Normalized progress along shot [0..1] */
  p: number;
  pose: PoseRig;
  /** When true, holds flat derivative through this keyframe to avoid spline ringing */
  hold?: boolean;
}

export interface XKey {
  /** Normalized progress along shot [0..1] */
  p: number;
  /** World horizontal coordinate in px */
  x: number;
}

export interface LocomotionSample {
  x: number;
  vx: number;
  /** World horizontal distance traveled from initial keyframe (px) */
  distance: number;
  /** Normalized horizontal speed [0..1] for stride amplitude & walk/stand blend */
  speed01: number;
  /** Monotonically integrated stride phase (radians) calibrated to strideHalfPx */
  walkPhase: number;
  /** Instantaneous facing direction (+1 right, -1 left) */
  facing: 1 | -1;
}

export const GAIT_STRIDE_LOCAL = 89;
export const GAIT_STANCE_FRAC = 0.55;
export const GAIT_START_OFFSET = 0.525;

const POSE_KEYS: (keyof PoseRig)[] = [
  "pelvisDrop",
  "pelvisShiftX",
  "torsoLean",
  "headTilt",
  "lHip",
  "lKnee",
  "rHip",
  "rKnee",
  "lShoulder",
  "lElbow",
  "rShoulder",
  "rElbow",
  "robeTrail",
  "robeFlare",
  "breath",
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Computes C1 monotone-guarded cubic Hermite slope at index `i` for one scalar track.
 * Endpoint tangents are strictly 0 so every action eases out of stillness and settles softly.
 */
function hermiteTangent(
  pArr: number[],
  yArr: number[],
  holds: boolean[],
  i: number,
): number {
  const n = pArr.length;
  if (i <= 0 || i >= n - 1 || holds[i]) return 0;

  const dtL = Math.max(1e-5, pArr[i] - pArr[i - 1]);
  const dtR = Math.max(1e-5, pArr[i + 1] - pArr[i]);
  const dL = (yArr[i] - yArr[i - 1]) / dtL;
  const dR = (yArr[i + 1] - yArr[i]) / dtR;

  // Sign reversal or flat leg => smooth local extremum (zero tangent -> C1 smooth peak/trough, no ringing)
  if (dL * dR <= 0) return 0;

  // Weighted harmonic mean (Fritsch-Carlson / Brodlie C1 monotone spline)
  const w1 = 2 * dtR + dtL;
  const w2 = dtR + 2 * dtL;
  return (w1 + w2) / (w1 / dL + w2 / dR);
}

/**
 * Samples a PoseRig keyframe sequence with C1 cubic Hermite interpolation,
 * zero endpoint tangents, and non-negative anatomical knee/elbow clamping.
 */
export function samplePoseKeys(keys: PoseKey[], pRaw: number): PoseRig {
  if (!keys || keys.length === 0) return { ...POSE_STAND_IDLE };
  if (keys.length === 1) return { ...keys[0].pose };

  const p = clamp01(pRaw);
  const sorted =
    keys.every((k, idx) => idx === 0 || k.p >= keys[idx - 1].p)
      ? keys
      : [...keys].sort((a, b) => a.p - b.p);

  if (p <= sorted[0].p) return { ...sorted[0].pose };
  const lastIdx = sorted.length - 1;
  if (p >= sorted[lastIdx].p) return { ...sorted[lastIdx].pose };

  let seg = 0;
  for (let i = 0; i < lastIdx; i++) {
    if (p >= sorted[i].p && p <= sorted[i + 1].p) {
      seg = i;
      break;
    }
  }

  const p0 = sorted[seg].p;
  const p1 = sorted[seg + 1].p;
  const dt = Math.max(1e-5, p1 - p0);
  const t = clamp01((p - p0) / dt);
  const t2 = t * t;
  const t3 = t2 * t;

  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  const pArr = sorted.map((k) => k.p);
  const holds = sorted.map((k) => Boolean(k.hold));
  const out = {} as PoseRig;

  for (const field of POSE_KEYS) {
    const yArr = sorted.map((k) => k.pose[field]);
    const y0 = yArr[seg];
    const y1 = yArr[seg + 1];
    const m0 = hermiteTangent(pArr, yArr, holds, seg);
    const m1 = hermiteTangent(pArr, yArr, holds, seg + 1);
    out[field] = h00 * y0 + h10 * dt * m0 + h01 * y1 + h11 * dt * m1;
  }

  // Anatomical hinge guards: human knees & elbows shouldn't hyper-invert unintentionally
  out.lKnee = Math.max(0, out.lKnee);
  out.rKnee = Math.max(0, out.rKnee);
  // Allow slight hyper-extension only if caller explicitly authored negative elbow in both keys (e.g. open dua)
  const minAuthorElbow = Math.min(
    sorted[seg].pose.lElbow,
    sorted[seg + 1].pose.lElbow,
    sorted[seg].pose.rElbow,
    sorted[seg + 1].pose.rElbow,
  );
  if (minAuthorElbow >= 0) {
    out.lElbow = Math.max(0, out.lElbow);
    out.rElbow = Math.max(0, out.rElbow);
  }

  return out;
}

/**
 * Overlapping action / follow-through sampler:
 * core torso + hips move on time `p`, arms trail by `armLag`, head by `headLag`, and robe hem by `robeLag`.
 */
export function sampleOverlapPose(
  keys: PoseKey[],
  p: number,
  opts?: { armLag?: number; headLag?: number; robeLag?: number },
): PoseRig {
  const pc = clamp01(p);
  // Flat-plateau taper (1.0 across active middle [0.08..0.90], smoothstep to 0 at boundaries)
  // preserves natural overlap without amplifying mid-action angular acceleration while guaranteeing
  // exact arrival on authored start (p=0) and end (p=1) poses.
  const smooth01 = (x: number) => {
    const c = clamp01(x);
    return c * c * c * (c * (c * 6 - 15) + 10);
  };
  const endTaper = smooth01(pc / 0.08) * (1 - smooth01((pc - 0.9) / 0.1));
  const armLag = (opts?.armLag ?? 0.022) * endTaper;
  const headLag = (opts?.headLag ?? 0.03) * endTaper;
  const robeLag = (opts?.robeLag ?? 0.042) * endTaper;

  const core = samplePoseKeys(keys, pc);
  const arms = armLag > 1e-4 ? samplePoseKeys(keys, pc - armLag) : core;
  const head = headLag > 1e-4 ? samplePoseKeys(keys, pc - headLag) : core;
  const robe = robeLag > 1e-4 ? samplePoseKeys(keys, pc - robeLag) : core;

  return {
    ...core,
    headTilt: head.headTilt,
    lShoulder: arms.lShoulder,
    lElbow: arms.lElbow,
    rShoulder: arms.rShoulder,
    rElbow: arms.rElbow,
    robeTrail: robe.robeTrail,
    robeFlare: robe.robeFlare,
  };
}

/**
 * Adds continuous global-time breathing, weight shift, and secondary fabric life keyed to `tSec`
 * (continuous across shot & beat splits, never snapping on beat transitions).
 * Pass `amplitude = 0.35` for kneeling / seated / sujood postures.
 */
export function addIdleLife(pose: PoseRig, tSec: number, amplitude = 1.0): PoseRig {
  const amp = clamp(amplitude, 0, 2);
  if (amp <= 0.001) return pose;

  const breathSin = Math.sin(tSec * 2.15);
  const swaySin = Math.sin(tSec * 1.18 + 0.6);
  const leanSin = Math.sin(tSec * 0.95 + 0.2);
  const headSin = Math.sin(tSec * 1.42 + 1.3);
  const shoulderSin = Math.sin(tSec * 2.15 - 0.35);
  const robeSin = Math.sin(tSec * 2.65 + 0.4);

  return {
    ...pose,
    pelvisShiftX: pose.pelvisShiftX + swaySin * 1.15 * amp,
    torsoLean: pose.torsoLean + leanSin * 0.015 * amp,
    headTilt: pose.headTilt + headSin * 0.022 * amp,
    lShoulder: pose.lShoulder + shoulderSin * 0.016 * amp,
    rShoulder: pose.rShoulder + shoulderSin * 0.016 * amp,
    robeTrail: pose.robeTrail + robeSin * 0.045 * amp,
    breath: pose.breath + (breathSin * 1.15 + 0.45) * amp,
  };
}

const strideHalfCache = new Map<number, number>();

/**
 * Measures the true horizontal stride half-amplitude (in px) of `buildWalkPoseRig` + `computeSkeleton`
 * at a given character scale, memoized across 64 phases so walk speed matches foot travel accurately.
 */
export function calibrateStrideHalfPx(scale: number): number {
  const key = Math.round(Math.max(0.25, scale) * 1000);
  const cached = strideHalfCache.get(key);
  if (cached !== undefined) return cached;

  let minX = Infinity;
  let maxX = -Infinity;
  const N = 64;
  for (let i = 0; i < N; i++) {
    const phase = (i / N) * Math.PI * 2;
    const rig = buildWalkPoseRig(phase, { speed: 1 });
    const sk = computeSkeleton(0, 0, scale, 1, rig);
    minX = Math.min(minX, sk.lFoot.x, sk.rFoot.x);
    maxX = Math.max(maxX, sk.lFoot.x, sk.rFoot.x);
  }
  const halfPx = Math.max(8, (maxX - minX) * 0.5);
  strideHalfCache.set(key, halfPx);
  return halfPx;
}

function sampleScalarHermite(
  pArr: number[],
  xArr: number[],
  pRaw: number,
): { x: number; dxdp: number } {
  const p = clamp01(pRaw);
  const n = pArr.length;
  if (n === 0) return { x: 0, dxdp: 0 };
  if (n === 1) return { x: xArr[0], dxdp: 0 };
  if (p <= pArr[0]) return { x: xArr[0], dxdp: 0 };
  if (p >= pArr[n - 1]) return { x: xArr[n - 1], dxdp: 0 };

  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (p >= pArr[i] && p <= pArr[i + 1]) {
      seg = i;
      break;
    }
  }

  const holds = pArr.map(() => false);
  const m0 = hermiteTangent(pArr, xArr, holds, seg);
  const m1 = hermiteTangent(pArr, xArr, holds, seg + 1);
  const dt = Math.max(1e-5, pArr[seg + 1] - pArr[seg]);
  const t = clamp01((p - pArr[seg]) / dt);
  const t2 = t * t;
  const t3 = t2 * t;

  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  const dh00 = 6 * t2 - 6 * t;
  const dh10 = 3 * t2 - 4 * t + 1;
  const dh01 = -6 * t2 + 6 * t;
  const dh11 = 3 * t2 - 2 * t;

  const x = h00 * xArr[seg] + h10 * dt * m0 + h01 * xArr[seg + 1] + h11 * dt * m1;
  const dxdt = dh00 * xArr[seg] + dh10 * dt * m0 + dh01 * xArr[seg + 1] + dh11 * dt * m1;
  return { x, dxdp: dxdt / dt };
}

/**
 * Samples horizontal locomotion along `XKey[]` with C1 Hermite position, velocity `vx` (px/sec),
 * normalized speed `speed01`, and calibrated cumulative `walkPhase` so feet don't skate.
 */
export function sampleLocomotion(
  xKeys: XKey[],
  pRaw: number,
  shotDurSec: number,
  scale: number,
  defaultFacing: 1 | -1 = 1,
): LocomotionSample {
  if (!xKeys || xKeys.length === 0) {
    return { x: 0, vx: 0, distance: 0, speed01: 0, walkPhase: 0, facing: defaultFacing };
  }
  const sorted =
    xKeys.every((k, idx) => idx === 0 || k.p >= xKeys[idx - 1].p)
      ? xKeys
      : [...xKeys].sort((a, b) => a.p - b.p);

  const pArr = sorted.map((k) => k.p);
  const xArr = sorted.map((k) => k.x);
  const p = clamp01(pRaw);
  const dur = Math.max(0.4, shotDurSec);

  const cur = sampleScalarHermite(pArr, xArr, p);
  const vx = cur.dxdp / dur;

  // Fixed-grid cumulative arc-length integration + exact partial final chord -> C1 continuous (0 grid-shift jitter)
  let distance = 0;
  if (p > 0) {
    const fixedStep = 1 / 64;
    const fullSteps = Math.floor(p / fixedStep);
    let prevX = sampleScalarHermite(pArr, xArr, 0).x;
    for (let i = 1; i <= fullSteps; i++) {
      const sampleX = sampleScalarHermite(pArr, xArr, i * fixedStep).x;
      distance += Math.abs(sampleX - prevX);
      prevX = sampleX;
    }
    if (p > fullSteps * fixedStep + 1e-7) {
      distance += Math.abs(cur.x - prevX);
    }
  }

  const dLocal = distance / Math.max(0.25, scale);
  const walkPhase =
    2 * Math.PI * (dLocal / GAIT_STRIDE_LOCAL + GAIT_START_OFFSET + 0.5) + Math.PI / 2;

  const absV = Math.abs(vx);
  // Full walk cycle reached around 116 px/s, smoothly blended down to 0 below 6 px/s
  const speed01 = clamp01((absV - 6) / 110);

  let facing: 1 | -1 = defaultFacing;
  if (Math.abs(cur.dxdp) > 4) {
    facing = cur.dxdp >= 0 ? 1 : -1;
  } else {
    const netDelta = xArr[xArr.length - 1] - xArr[0];
    if (Math.abs(netDelta) > 4) facing = netDelta >= 0 ? 1 : -1;
  }

  return { x: cur.x, vx, distance, speed01, walkPhase, facing };
}

function smoothMax(a: number, b: number, k = 1.6): number {
  const diff = a - b;
  const h = Math.max(k - Math.abs(diff), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
}

function softCeiling(val: number, maxVal: number, knee = 2.0): number {
  if (val <= maxVal - knee) return val;
  const excess = val - (maxVal - knee);
  return maxVal - knee + (knee * excess) / (knee + excess);
}

/**
 * Analytic 2-bone leg IK foot-planting solver synchronized to `loco.distance`.
 * Pins the stance foot horizontally across the entire ground contact phase (zero skating)
 * and lifts the swinging foot smoothly above `groundY`.
 */
export function plantWalkFeet(rig: PoseRig, loco: LocomotionSample, scale: number): PoseRig {
  const w0 = clamp01(loco.speed01 / 0.35);
  const w = w0 * w0 * w0 * (w0 * (w0 * 6 - 15) + 10);
  if (w <= 0.001) return rig;

  const S = GAIT_STRIDE_LOCAL;
  const beta = GAIT_STANCE_FRAC;
  const lift = 11;
  const L = 46;
  const dL = loco.distance / Math.max(0.25, scale);
  const uL = dL / S + GAIT_START_OFFSET;
  const dropWalk = 5.5 + 2.0 * (0.5 - 0.5 * Math.cos(4 * Math.PI * uL));
  // Smooth maximum prevents C1 velocity kink when pelvisDrop crosses dropWalk during walk-to-action blends
  const targetDrop = smoothMax(rig.pelvisDrop, dropWalk, 1.4);
  const pelvisDrop = rig.pelvisDrop + (targetDrop - rig.pelvisDrop) * w;
  const hipY = -92 + pelvisDrop + 4;

  const gaitFoot = (u: number) => {
    const frac = u - Math.floor(u);
    if (frac < beta) {
      const t = frac / beta;
      return { x: (beta * S) / 2 - t * beta * S, y: 0 };
    }
    const t = (frac - beta) / (1 - beta);
    const t2 = t * t;
    const t3 = t2 * t;
    const x0 = -(beta * S) / 2;
    const x1 = (beta * S) / 2;
    const m = -S * (1 - beta);
    const x =
      (2 * t3 - 3 * t2 + 1) * x0 +
      (t3 - 2 * t2 + t) * m +
      (-2 * t3 + 3 * t2) * x1 +
      (t3 - t2) * m;
    // C2 symmetric quintic bell 64*t^3*(1-t)^3: y=y'=y''=0 at toe-off & heel-strike with minimal apex curvature!
    const b = t * (1 - t);
    return { x, y: -lift * 64 * b * b * b };
  };

  const solve = (hipOffX: number, gait: { x: number; y: number }, hip0: number, knee0: number) => {
    const hx = rig.pelvisShiftX + hipOffX;
    // Target foot position in the shifted pelvis coordinate frame, solved with exact 2-bone IK and blended once by w
    const tx = rig.pelvisShiftX + hipOffX + gait.x;
    const ty = gait.y;
    const dx = tx - hx;
    const dy = ty - hipY;
    // Soft hyperextension ceiling avoids infinite acos derivative spike at full straight-leg extension
    const rawD = Math.max(4, Math.hypot(dx, dy));
    const d = Math.min(2 * L - 0.5, softCeiling(rawD, 2 * L - 0.5, 1.8));
    const ray = Math.atan2(dx, dy);
    const a = Math.acos(d / (2 * L));
    return { hip: hip0 + (ray + a - hip0) * w, knee: knee0 + (2 * a - knee0) * w };
  };

  const l = solve(-6, gaitFoot(uL), rig.lHip, rig.lKnee);
  const r = solve(6, gaitFoot(uL + 0.5), rig.rHip, rig.rKnee);

  return {
    ...rig,
    pelvisDrop,
    lHip: l.hip,
    lKnee: l.knee,
    rHip: r.hip,
    rKnee: r.knee,
  };
}

/**
 * Blends an idle/action `basePose` with a calibrated walk cycle driven by `loco.speed01`,
 * preserving upper-body action when `carryRightArm` or `hunched` is requested.
 */
export function blendLocomotion(
  basePose: PoseRig,
  loco: LocomotionSample,
  opts?: { carryRightArm?: boolean; hunched?: boolean; blendArms?: boolean },
): PoseRig {
  if (loco.speed01 <= 0.005) return basePose;

  // Single C2 quintic smootherstep blend factor drives both stride amplitude & walk/stand mix (no double-quintic steepness!)
  const s0 = clamp01(loco.speed01);
  const u = s0 * s0 * s0 * (s0 * (s0 * 6 - 15) + 10);

  const walkRaw = buildWalkPoseRig(loco.walkPhase, {
    speed: clamp(0.45 + u * 0.55, 0.35, 1.0),
    carryRightArm: opts?.carryRightArm,
    hunched: opts?.hunched,
  });

  // Biomechanical swing-leg knee clearance: C2 quintic bell keeps swinging shin tucked clear
  // until just before heel strike (`cPhase -> 0`) with zero acceleration discontinuity.
  const cPhase = Math.cos(loco.walkPhase);
  const swingBell = (v: number) => (v <= 0 ? 0 : v * v * v * (v * (v * 6 - 15) + 10));
  const walk: PoseRig = opts?.hunched
    ? walkRaw
    : {
        ...walkRaw,
        pelvisDrop: walkRaw.pelvisDrop - 2.0,
        lKnee: walkRaw.lKnee + swingBell(-cPhase) * 0.92,
        rKnee: walkRaw.rKnee + swingBell(cPhase) * 0.92,
      };

  const blendedLegs = blendPoseRig(basePose, walk, u);

  if (opts?.blendArms === false) {
    return {
      ...blendedLegs,
      torsoLean: basePose.torsoLean + (walk.torsoLean - basePose.torsoLean) * (u * 0.45),
      headTilt: basePose.headTilt,
      lShoulder: basePose.lShoulder,
      lElbow: basePose.lElbow,
      rShoulder: basePose.rShoulder,
      rElbow: basePose.rElbow,
    };
  }
  return blendedLegs;
}

/**
 * Computes continuous turning foreshortening (`dir` flips smoothly through near-zero width
 * via C∞ smooth hyperbolic floor instead of kinked `Math.max(0.24, Math.abs(cosVal))`).
 */
export function sampleSmoothTurn(
  fromDir: 1 | -1,
  toDir: 1 | -1,
  p: number,
  turnStartP = 0.25,
  turnEndP = 0.55,
): { facing: 1 | -1; foreshortenX: number } {
  if (fromDir === toDir) return { facing: toDir, foreshortenX: 1 };
  const t = clamp01((p - turnStartP) / Math.max(1e-4, turnEndP - turnStartP));
  // Cosine eases gently from +fromDir through 0 to +toDir without linear kink
  const cosVal = fromDir * (1 - 2 * (0.5 - 0.5 * Math.cos(Math.PI * t)));
  const facing: 1 | -1 = cosVal >= 0 ? 1 : -1;
  // C∞ smooth raised-cosine curve: equals 1.0 at |cosVal|=1 and 0.24 at cosVal=0 with minimal turning acceleration!
  const minW = 0.24;
  const foreshortenX = minW + (1 - minW) * cosVal * cosVal;
  return { facing, foreshortenX };
}
