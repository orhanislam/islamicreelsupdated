/**
 * SABR STORIES (@sabr.stories4) 2D ARTICULATED FACELESS STICKMAN RIG & CEL-SHADED PROPS
 *
 * Authentic 2D vector character rig matching the two signature visual styles of @sabr.stories4:
 *   1. `"void_glow"`    — Obsidian dark-stage luminous glowing white tapered silhouette with
 *                         After-Effects-style soft bloom and vertical glossy floor reflection.
 *   2. `"cel_outlined"` — Crisp `#0B0E14` two-pass inked cel-shaded character with subtle
 *                         directional highlight/shadow, rounded footwear caps, fitted dome
 *                         Kufi caps, and hand-crafted cel-shaded props.
 *
 * STRICT SALAFI HALAL COMPLIANCE:
 *   - 100% faceless smooth round/oval blank head: ZERO eyes, ZERO eyebrows, ZERO nose,
 *     ZERO mouth, ZERO ears, ZERO facial marks, ZERO separated fingers.
 *   - Male minimalist stylized stick figure only.
 *   - Deterministic 60fps procedural animation (no Math.random()) with exact ground-locking
 *     to `floorY` so characters never float.
 */

export type Sabr2DRenderStyle = "void_glow" | "cel_outlined";
export type Sabr2DKufiColor = "gold" | "terracotta" | "teal" | "emerald" | "none";
export type Sabr2DActionId =
  | "walk_storm"
  | "shield_wind"
  | "walk_suitcase"
  | "sit_bench_wait"
  | "cradle_light"
  | "stand_humble"
  | "salah_ruku_sujood"
  | "dua_raised"
  | "climb_burden"
  | "lantern_walk"
  | "read_mushaf"
  | "turn_from_phone";
export type Sabr2DPropId =
  | "none"
  | "umbrella_briefcase"
  | "umbrella_only"
  | "briefcase"
  | "suitcase"
  | "glowing_light"
  | "lantern"
  | "mushaf"
  | "prayer_mat"
  | "burden_stone"
  | "phone_distraction";

export interface Sabr2DActorDrawOptions {
  x: number;
  floorY: number;
  scale: number; // 1.0 ~= ~340px tall on 1080x1920 stage
  facing: 1 | -1;
  tSec: number;
  beatProgress01: number;
  style: Sabr2DRenderStyle;
  action: Sabr2DActionId;
  prop?: Sabr2DPropId;
  kufiColor?: Sabr2DKufiColor;
  voiceEnergy?: number;
  walkCycle?: number;
  leanOverride?: number;
  drawReflection?: boolean;
}

// ============================================================================
// INTERNAL MATH & GEOMETRY TYPES
// ============================================================================

interface Vec2 {
  x: number;
  y: number;
}

interface LocalPose {
  // Pelvis anchor (local coords: +x forward, +y down, ground at y = 0 before ground-lock)
  pelvis: Vec2;
  // Spine angles (clockwise from straight UP (0, -1): +lean = forward, -lean = backward)
  lowerSpineAngle: number;
  upperSpineAngle: number;
  // Head pitch (clockwise from upright: + = looking down, - = looking up)
  headAngle: number;
  // Optional neck offset multiplier for deep bow/sujood/cradle
  headForwardBias?: number;
  // Legs: either angles (counter-clockwise from straight DOWN (0, +1): + = forward) or direct IK targets
  backThighAngle: number;
  backShinAngle: number;
  frontThighAngle: number;
  frontShinAngle: number;
  // Foot pitch relative to horizontal (+ = toe down, - = toe up)
  backFootPitch: number;
  frontFootPitch: number;
  // Arms: angles (counter-clockwise from straight DOWN: + = forward, PI = up)
  backUpperArmAngle: number;
  backForearmAngle: number;
  frontUpperArmAngle: number;
  frontForearmAngle: number;
  // Optional exact 2-bone IK hand targets (in local coords relative to pelvis before ground-lock)
  backHandTarget?: Vec2;
  frontHandTarget?: Vec2;
  backElbowBend?: 1 | -1;
  frontElbowBend?: 1 | -1;
  // Optional 2D side-profile foreshortening scale for limbs folded inward/outward in depth
  backUpperArmScale?: number;
  frontUpperArmScale?: number;
  backForearmScale?: number;
  frontForearmScale?: number;
  // Optional exact 2-bone IK ankle targets (for kneeling/sujood/sit)
  backAnkleTarget?: Vec2;
  frontAnkleTarget?: Vec2;
  // Extra grounding points (e.g. knees & forehead during sujood)
  groundIncludeKnees?: boolean;
  groundIncludeHands?: boolean;
  groundIncludeHead?: boolean;
  // Hip depth separation (subtle 2.5D shoulder/hip stagger)
  hipStaggerX?: number;
  shoulderStaggerX?: number;
  // Subtle prop dynamic states
  windGust?: number;
  stridePhase?: number;
  phoneDim01?: number;
  mushafTurn01?: number;
  sujoodBlend?: number;
  rukuBlend?: number;
}

interface WorldSkeleton {
  pelvis: Vec2;
  chest: Vec2;
  shoulder: Vec2;
  neckBase: Vec2;
  headCenter: Vec2;
  headAngleWorld: number; // rotation of head in canvas radians (considering facing)
  backHip: Vec2;
  backKnee: Vec2;
  backAnkle: Vec2;
  backHeel: Vec2;
  backToe: Vec2;
  frontHip: Vec2;
  frontKnee: Vec2;
  frontAnkle: Vec2;
  frontHeel: Vec2;
  frontToe: Vec2;
  backShoulder: Vec2;
  backElbow: Vec2;
  backHand: Vec2;
  frontShoulder: Vec2;
  frontElbow: Vec2;
  frontHand: Vec2;
  // Style-calibrated anatomical radii (in world pixels)
  headRx: number;
  headRy: number;
  torsoPelvisR: number;
  torsoChestR: number;
  torsoShoulderR: number;
  legHipR: number;
  legKneeR: number;
  legAnkleR: number;
  armShoulderR: number;
  armElbowR: number;
  armHandR: number;
  footRadius: number;
  outlineW: number;
  // Ground reference
  floorY: number;
  scale: number;
  facing: 1 | -1;
  // Prop metadata carried from pose
  windGust: number;
  stridePhase: number;
  phoneDim01: number;
  mushafTurn01: number;
  sujoodBlend: number;
  rukuBlend: number;
}

// ============================================================================
// ANATOMICAL CONSTANTS (6.8 heads tall -> ~340px at scale = 1.0)
// ============================================================================

const HEAD_RX = 23.5;
const HEAD_RY = 25.0; // Diameter = 50px -> 340 / 50 = 6.8 heads tall
const NECK_LEN = 34.0; // Shoulder pivot to head center
const LOWER_SPINE_LEN = 52.0;
const UPPER_SPINE_LEN = 56.0; // Total torso = 108px
const THIGH_LEN = 85.0;
const SHIN_LEN = 81.0; // Total leg = 166px
const FOOT_SOLE = 8.5;
const FOOT_HEEL_BACK = 5.0;
const FOOT_TOE_FWD = 23.0;
const UPPER_ARM_LEN = 63.0;
const FOREARM_LEN = 59.0;

// ============================================================================
// COLOR PALETTES (Matched directly to @sabr.stories4 screenshots)
// ============================================================================

const INK_COLOR = "#0B0E14";

const CEL_PALETTE = {
  frontFill: "#EFF2F7",
  frontShadow: "#D1DAE6",
  frontHighlight: "#FFFFFF",
  backFill: "#CFD6E0",
  backShadow: "#B4BFCE",
  backHighlight: "#E4EAF2",
  shoeUpper: "#C9A798",
  shoeSole: "#4A3529",
  shoeBackUpper: "#AE8F82",
  shoeBackSole: "#3A2920",
};

const VOID_PALETTE = {
  frontFill: "#FAFCFF",
  backFill: "#EEF3FC",
  coreFill: "#FFFFFF",
  bloomColor: "rgba(255, 255, 255, 0.62)",
};

const KUFI_COLORS: Record<
  Exclude<Sabr2DKufiColor, "none">,
  { base: string; shade: string; band: string; highlight: string; glow: string }
> = {
  gold: {
    base: "#C98E2B",
    shade: "#9B6A1A",
    band: "#AD761F",
    highlight: "#ECC26A",
    glow: "rgba(236, 194, 106, 0.52)",
  },
  terracotta: {
    base: "#C95B2B",
    shade: "#993F19",
    band: "#AE491F",
    highlight: "#E88B5E",
    glow: "rgba(232, 139, 94, 0.50)",
  },
  teal: {
    base: "#2D6C70",
    shade: "#1E4D50",
    band: "#245A5E",
    highlight: "#5FA3A7",
    glow: "rgba(95, 163, 167, 0.50)",
  },
  emerald: {
    base: "#1E6B47",
    shade: "#134B31",
    band: "#18593A",
    highlight: "#4DA87A",
    glow: "rgba(77, 168, 122, 0.50)",
  },
};

// ============================================================================
// PURE MATH HELPERS
// ============================================================================

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function rangeT(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return smootherstep((p - start) / (end - start));
}

function vecAdd(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

function vecLerp(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/**
 * Analytical 2-bone Inverse Kinematics solver in 2D.
 * `bendDir`: +1 bends the mid-joint to the right of the root->target ray (knees forward in +x),
 *            -1 bends to the left (elbows back/down in +x).
 */
function solveTwoBoneIK(
  root: Vec2,
  target: Vec2,
  len1: number,
  len2: number,
  bendDir: 1 | -1,
): { mid: Vec2; end: Vec2 } {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const maxReach = Math.max(1e-3, (len1 + len2) * 0.996);
  const minReach = Math.abs(len1 - len2) + 0.5;
  const dist = clamp(rawDist, minReach, maxReach);

  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp(
    (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist),
    -1,
    1,
  );
  const angleA = Math.acos(cosA);
  // In screen space (+x right, +y down), subtracting angleA rotates counter-clockwise
  // For a limb pointing down (+y, baseAngle = +PI/2), baseAngle - angleA points toward +x (forward)
  const jointAngle = baseAngle - bendDir * angleA;

  const mid: Vec2 = {
    x: root.x + Math.cos(jointAngle) * len1,
    y: root.y + Math.sin(jointAngle) * len1,
  };

  // Recompute actual clamped end
  const end: Vec2 =
    rawDist > maxReach && rawDist > 1e-4
      ? {
          x: root.x + (dx / rawDist) * maxReach,
          y: root.y + (dy / rawDist) * maxReach,
        }
      : { x: target.x, y: target.y };

  return { mid, end };
}

/**
 * Compute forward-kinematics segment pointing DOWN at angle 0, rotating FORWARD (+x) for positive angles.
 */
function limbOffsetDown(angle: number, len: number): Vec2 {
  return {
    x: Math.sin(angle) * len,
    y: Math.cos(angle) * len,
  };
}

/**
 * Compute spine segment pointing UP at angle 0, leaning FORWARD (+x) for positive angles.
 */
function spineOffsetUp(angle: number, len: number): Vec2 {
  return {
    x: Math.sin(angle) * len,
    y: -Math.cos(angle) * len,
  };
}

// ============================================================================
// DEFAULT PROPS PER ACTION
// ============================================================================

function resolveProp(action: Sabr2DActionId, prop?: Sabr2DPropId): Sabr2DPropId {
  if (prop !== undefined) return prop;
  switch (action) {
    case "walk_storm":
      return "umbrella_briefcase";
    case "walk_suitcase":
      return "suitcase";
    case "cradle_light":
      return "glowing_light";
    case "salah_ruku_sujood":
      return "prayer_mat";
    case "climb_burden":
      return "burden_stone";
    case "lantern_walk":
      return "lantern";
    case "read_mushaf":
      return "mushaf";
    case "turn_from_phone":
      return "phone_distraction";
    case "shield_wind":
    case "sit_bench_wait":
    case "stand_humble":
    case "dua_raised":
    default:
      return "none";
  }
}

// ============================================================================
// PROCEDURAL 60FPS POSE SOLVERS FOR ALL 12 ACTIONS
// ============================================================================

function buildActionPose(
  action: Sabr2DActionId,
  tSec: number,
  beatProgress01: number,
  voiceEnergy: number,
  walkCycle: number | undefined,
  leanOverride: number | undefined,
  prop: Sabr2DPropId,
): LocalPose {
  const t = Number.isFinite(tSec) ? tSec : 0;
  const beat = clamp01(Number.isFinite(beatProgress01) ? beatProgress01 : 0);
  const voice = clamp01(Number.isFinite(voiceEnergy) ? voiceEnergy : 0);

  // Subtle continuous physiological breathing (alive at 60fps)
  const breath = Math.sin(t * 1.85);
  const microBreath = Math.sin(t * 3.7) * 0.25;
  const voicePulse = voice * (0.65 + 0.35 * Math.sin(t * 9.5));

  let pose: LocalPose;

  switch (action) {
    // ------------------------------------------------------------------------
    // 1. WALK_STORM: Walking into heavy rain/wind with umbrella & briefcase
    // ------------------------------------------------------------------------
    case "walk_storm": {
      const cycle = walkCycle !== undefined ? walkCycle : t * 1.28;
      const phase = cycle * Math.PI * 2;
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const gust = Math.sin(t * 2.8) * 0.6 + Math.sin(t * 6.3 + 0.7) * 0.4;

      // Grounded heavy stride against wind
      const frontLift = Math.max(0, c);
      const backLift = Math.max(0, -c);

      const frontThigh = s * 0.46 + 0.14;
      const frontShin = frontThigh - 0.16 - frontLift * 0.56;
      const backThigh = -s * 0.46 + 0.14;
      const backShin = backThigh - 0.16 - backLift * 0.56;

      // Natural heel-strike / toe push-off foot pitches
      const frontFootPitch = s > 0 ? -0.18 * s : 0.24 * Math.abs(s) * backLift;
      const backFootPitch = -s > 0 ? -0.18 * -s : 0.24 * Math.abs(s) * frontLift;

      // Double-frequency hip dip
      const hipDip = Math.abs(s) * 9.5;
      const hasUmbrella =
        prop === "umbrella_briefcase" || prop === "umbrella_only";
      const hasBriefcase =
        prop === "umbrella_briefcase" || prop === "briefcase";

      const pelvisY = -(THIGH_LEN + SHIN_LEN - hipDip);
      pose = {
        pelvis: { x: 0, y: pelvisY },
        lowerSpineAngle: 0.18 + gust * 0.03 + breath * 0.015,
        upperSpineAngle: 0.28 + gust * 0.05 + breath * 0.02 + voicePulse * 0.02,
        headAngle: 0.18 + gust * 0.035 + Math.sin(phase * 2) * 0.02,
        backThighAngle: backThigh,
        backShinAngle: backShin,
        frontThighAngle: frontThigh,
        frontShinAngle: frontShin,
        backFootPitch,
        frontFootPitch,
        // Back arm trails clearly behind rear leg carrying leather briefcase
        backUpperArmAngle: hasBriefcase ? -0.44 + s * 0.14 : -0.18 + s * 0.36,
        backForearmAngle: hasBriefcase ? -0.32 + s * 0.1 : 0.12 + s * 0.42,
        // Front arm holds umbrella shaft close/high in front so canopy shields head & torso
        frontUpperArmAngle: hasUmbrella
          ? 0.26 + gust * 0.04 - s * 0.04
          : 0.16 - s * 0.36,
        frontForearmAngle: hasUmbrella
          ? 1.92 + gust * 0.06 - s * 0.04
          : 0.44 - s * 0.3,
        frontHandTarget: hasUmbrella
          ? {
              x: 42 + gust * 3.5 - s * 2,
              y: pelvisY - 94 + gust * 2.5,
            }
          : undefined,
        frontElbowBend: -1,
        hipStaggerX: 4,
        shoulderStaggerX: 6,
        windGust: gust,
        stridePhase: phase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 2. SHIELD_WIND: Leaning back bracing against fierce rain/storm (step_60)
    // ------------------------------------------------------------------------
    case "shield_wind": {
      const gust = Math.sin(t * 3.4) * 0.55 + Math.sin(t * 7.9 + 1.1) * 0.45;
      const bracePulse = Math.sin(t * 1.9) * 0.04;
      const microTremor = Math.sin(t * 14.0) * 0.014;

      // Exact braced leaning-back silhouette of step_60_shot_1.png!
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 28);
      pose = {
        pelvis: { x: -6, y: pelvisY },
        lowerSpineAngle: -0.22 - gust * 0.045 - bracePulse,
        upperSpineAngle: -0.34 - gust * 0.06 - bracePulse - microTremor,
        headAngle: 0.18 + gust * 0.04 + microTremor,
        // Firmly planted wide braced knees pointing forward
        backThighAngle: 0.46 + gust * 0.02,
        backShinAngle: -0.52 - gust * 0.02,
        frontThighAngle: 0.66 + gust * 0.02,
        frontShinAngle: -0.34 - gust * 0.015,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        // Back arm bent tightly behind shoulder for balance (just like step_60_shot_1!)
        backUpperArmAngle: -0.96 - gust * 0.06,
        backForearmAngle: 0.25 - gust * 0.04,
        // Front arm bent forward-out shielding face & brow cleanly from driving rain
        frontUpperArmAngle: 1.08 + gust * 0.06,
        frontForearmAngle: 2.74 + gust * 0.05,
        frontHandTarget: {
          x: 6 + gust * 3.5,
          y: pelvisY - 128 + gust * 2.5,
        },
        frontElbowBend: -1, // Elbow curves forward-out in front of chest, forearm shields face!
        hipStaggerX: 10,
        shoulderStaggerX: 6,
        windGust: gust,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 3. WALK_SUITCASE: Upright traveler walking through terminal (step_36)
    // ------------------------------------------------------------------------
    case "walk_suitcase": {
      const cycle = walkCycle !== undefined ? walkCycle : t * 1.42;
      const phase = cycle * Math.PI * 2;
      const s = Math.sin(phase);
      const c = Math.cos(phase);

      const frontLift = Math.max(0, c);
      const backLift = Math.max(0, -c);

      const frontThigh = s * 0.38 + 0.04;
      const frontShin = frontThigh - 0.08 - frontLift * 0.45;
      const backThigh = -s * 0.38 + 0.04;
      const backShin = backThigh - 0.08 - backLift * 0.45;

      const frontFootPitch = s > 0 ? -0.14 * s : 0.18 * Math.abs(s) * backLift;
      const backFootPitch = -s > 0 ? -0.14 * -s : 0.18 * Math.abs(s) * frontLift;
      const hipDip = Math.abs(s) * 7.5;

      pose = {
        pelvis: { x: 0, y: -(THIGH_LEN + SHIN_LEN - hipDip) },
        lowerSpineAngle: 0.05 + breath * 0.012,
        upperSpineAngle: 0.09 + breath * 0.016 + Math.sin(phase * 2) * 0.012,
        headAngle: 0.04 + Math.sin(t * 0.9) * 0.03 + voicePulse * 0.02,
        backThighAngle: backThigh,
        backShinAngle: backShin,
        frontThighAngle: frontThigh,
        frontShinAngle: frontShin,
        backFootPitch,
        frontFootPitch,
        // Free back arm swings easily in counter-phase
        backUpperArmAngle: s * 0.34,
        backForearmAngle: s * 0.34 + 0.22,
        // Front arm carries suitcase with steady weighted slight swing
        frontUpperArmAngle: -0.06 - s * 0.12,
        frontForearmAngle: 0.06 - s * 0.08,
        hipStaggerX: 4,
        shoulderStaggerX: 5,
        stridePhase: phase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 4. SIT_BENCH_WAIT: Patiently waiting on wooden departure bench (step_36)
    // ------------------------------------------------------------------------
    case "sit_bench_wait": {
      const lookUp = smoothstep(0.5 + 0.5 * Math.sin(t * 0.65 - 0.6));
      const shoulderSettle = Math.sin(t * 1.35) * 0.025;
      const subtleTap = Math.max(0, Math.sin(t * 2.2)) * 0.07;

      // Seat height matches shin length so feet rest calmly on floorY
      pose = {
        pelvis: { x: -18, y: -(SHIN_LEN + FOOT_SOLE) },
        lowerSpineAngle: 0.05 + shoulderSettle * 0.5,
        upperSpineAngle: 0.15 + shoulderSettle + breath * 0.018,
        headAngle: lerp(0.18, -0.14, lookUp) + voicePulse * 0.02,
        // Thighs horizontal on bench seat, shins vertical to floor
        backThighAngle: 1.48,
        backShinAngle: -0.04,
        frontThighAngle: 1.44,
        frontShinAngle: 0.06,
        backFootPitch: 0.0,
        frontFootPitch: -subtleTap,
        // Relaxed arms resting forearms/hands gently on knees/lap
        backUpperArmAngle: 0.24 + shoulderSettle,
        backForearmAngle: 1.06 + breath * 0.015,
        frontUpperArmAngle: 0.34 + shoulderSettle,
        frontForearmAngle: 1.16 + breath * 0.02,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 5. CRADLE_LIGHT: Tenderly cradling a radiant golden sphere of Noor light
    // ------------------------------------------------------------------------
    case "cradle_light": {
      const rock = Math.sin(t * 1.65);
      const rockSlow = Math.sin(t * 0.82);

      const pelvisY = -(THIGH_LEN + SHIN_LEN - 10);
      pose = {
        pelvis: { x: -6, y: pelvisY },
        lowerSpineAngle: 0.04 + rockSlow * 0.02,
        upperSpineAngle: 0.31 + rock * 0.03 + breath * 0.015,
        headAngle: 0.38 + rock * 0.035 + voicePulse * 0.025,
        // Graceful subtly flexed legs separated cleanly at the floor
        backThighAngle: 0.28 + rockSlow * 0.015,
        backShinAngle: -0.34,
        frontThighAngle: 0.14 + rockSlow * 0.01,
        frontShinAngle: -0.12,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        // Both arms curving softly downward then cupping gently around the radiant golden Noor orb
        backUpperArmAngle: -0.16 + rock * 0.035,
        backForearmAngle: 1.46 + rock * 0.055 + voicePulse * 0.03,
        frontUpperArmAngle: -0.24 + rock * 0.03,
        frontForearmAngle: 1.42 + rock * 0.05 + voicePulse * 0.03,
        hipStaggerX: 6,
        shoulderStaggerX: 4,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 6. STAND_HUMBLE: Reverent Qiyam stance with folded chest hands & smooth breath sway
    // ------------------------------------------------------------------------
    case "stand_humble": {
      const arrive = rangeT(beat, 0.0, 0.26);
      const sway = Math.sin(t * 1.15) * 0.022;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 2 - Math.sin(t * 1.85) * 1.4);
      pose = {
        pelvis: { x: Math.sin(t * 0.85) * 3.0, y: pelvisY },
        lowerSpineAngle: 0.015 + sway * 0.55,
        upperSpineAngle: lerp(0.01, 0.06, arrive) + breath * 0.02 + sway,
        headAngle: lerp(0.06, 0.21, arrive) + breath * 0.022 + voicePulse * 0.036,
        // Dignified straight stance with soft organic knee ease
        backThighAngle: 0.055 + sway * 0.4,
        backShinAngle: -0.055 - sway * 0.4,
        frontThighAngle: 0.02 + sway * 0.3,
        frontShinAngle: -0.02 - sway * 0.3,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        // Upper arms hang naturally along torso sides; foreshortened forearms fold neatly over chest/navel
        backUpperArmAngle: lerp(-0.08, -0.02, arrive) + breath * 0.016,
        backForearmAngle: lerp(1.18, 1.62, arrive) + breath * 0.026,
        frontUpperArmAngle: lerp(-0.12, -0.06, arrive) + breath * 0.016,
        frontForearmAngle: lerp(1.12, 1.56, arrive) + breath * 0.026 + voicePulse * 0.028,
        backForearmScale: lerp(0.62, 0.42, arrive),
        frontForearmScale: lerp(0.6, 0.4, arrive),
        hipStaggerX: 5,
        shoulderStaggerX: 4,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 7. SALAH_RUKU_SUJOOD: Reverent Qiyam -> Ruku -> Sujood -> Jalsa cycle
    // ------------------------------------------------------------------------
    case "salah_ruku_sujood": {
      // Smooth 4-stage Salah timeline across beatProgress01 in [0..1]
      // 0.00-0.14: Qiyam | 0.14-0.28: -> Ruku | 0.28-0.44: Hold Ruku
      // 0.44-0.58: -> Sujood | 0.58-0.84: Hold Sujood | 0.84-1.00: -> Jalsa (kneeling sit)
      const toRuku = rangeT(beat, 0.14, 0.28);
      const fromRukuToSujood = rangeT(beat, 0.44, 0.58);
      const toJalsa = rangeT(beat, 0.84, 0.98);

      const qiyamW = 1 - toRuku;
      const rukuW = toRuku * (1 - fromRukuToSujood);
      const sujoodW = fromRukuToSujood * (1 - toJalsa);
      const jalsaW = toJalsa;

      const calmBreath = breath * 0.014;

      // Keyframe Pelvis Positions (ground is y = 0)
      const qPelvis: Vec2 = { x: 0, y: -(THIGH_LEN + SHIN_LEN - 2) };
      const rPelvis: Vec2 = { x: -16, y: -(THIGH_LEN + SHIN_LEN - 10) };
      // Sujood: elevated hips above mat-flush knees & tucked shins
      const sPelvis: Vec2 = { x: -42, y: -82 };
      // Jalsa: sitting humbly upright on tucked heels
      const jPelvis: Vec2 = { x: -24, y: -56 };

      const pelvis: Vec2 = {
        x: qiyamW * qPelvis.x + rukuW * rPelvis.x + sujoodW * sPelvis.x + jalsaW * jPelvis.x,
        y: qiyamW * qPelvis.y + rukuW * rPelvis.y + sujoodW * sPelvis.y + jalsaW * jPelvis.y,
      };

      const lowerSpine =
        qiyamW * 0.02 +
        rukuW * 1.48 +
        sujoodW * 1.98 +
        jalsaW * 0.06 +
        calmBreath * 0.5;
      const upperSpine =
        qiyamW * 0.06 +
        rukuW * 1.56 +
        sujoodW * 2.1 +
        jalsaW * 0.12 +
        calmBreath;
      const headAng =
        qiyamW * 0.2 +
        rukuW * 1.54 +
        sujoodW * 2.26 +
        jalsaW * 0.24 +
        calmBreath * 0.6;

      // Legs: Qiyam straight | Ruku braced slightly | Sujood knees & shins flush ON mat | Jalsa kneeling
      const backThigh =
        qiyamW * 0.05 + rukuW * 0.11 + sujoodW * 0.24 + jalsaW * 1.12;
      const backShin =
        qiyamW * -0.05 + rukuW * -0.1 + sujoodW * -1.57 + jalsaW * -1.52;
      const frontThigh =
        qiyamW * 0.02 + rukuW * 0.07 + sujoodW * 0.18 + jalsaW * 1.06;
      const frontShin =
        qiyamW * -0.02 + rukuW * -0.06 + sujoodW * -1.56 + jalsaW * -1.5;

      // Compute exact IK hand targets for ALL 4 pillars so hands NEVER float or dangle awkwardly!
      // 1. Qiyam target: folded respectfully close against lower chest/navel
      const qHand: Vec2 = { x: qPelvis.x + 22, y: qPelvis.y - 44 - breath * 1.5 };
      // 2. Ruku target: gripping firmly right onto the knees!
      const rKnee: Vec2 = vecAdd(rPelvis, limbOffsetDown(0.08, THIGH_LEN));
      const rHand: Vec2 = { x: rKnee.x + 4, y: rKnee.y - 4 };
      // 3. Sujood target: palms resting flat on the prayer mat beside forehead, elbows tucked gently beside ribs
      const sKnee: Vec2 = vecAdd(sPelvis, limbOffsetDown(0.21, THIGH_LEN));
      const sMatY = sKnee.y; // Flush with knee floor plane
      const sChest: Vec2 = vecAdd(sPelvis, spineOffsetUp(1.98, LOWER_SPINE_LEN));
      const sShoulder: Vec2 = vecAdd(sChest, spineOffsetUp(2.1, UPPER_SPINE_LEN));
      const sHand: Vec2 = { x: sShoulder.x + 22, y: sMatY };
      // 4. Jalsa target: hands resting humbly atop thighs/knees
      const jKnee: Vec2 = vecAdd(jPelvis, limbOffsetDown(1.08, THIGH_LEN));
      const jHand: Vec2 = { x: lerp(jPelvis.x, jKnee.x, 0.72), y: lerp(jPelvis.y, jKnee.y, 0.72) - 8 };

      const frontHandTarget: Vec2 = {
        x: qiyamW * qHand.x + rukuW * rHand.x + sujoodW * sHand.x + jalsaW * jHand.x,
        y: qiyamW * qHand.y + rukuW * rHand.y + sujoodW * sHand.y + jalsaW * jHand.y,
      };
      const backHandTarget: Vec2 = {
        x: frontHandTarget.x + (sujoodW > 0.3 ? 5 : 3),
        y: frontHandTarget.y - (rukuW > 0.3 ? 1 : 2),
      };

      const upperArmScale = lerp(1.0, 0.5, sujoodW);
      const forearmScale = lerp(1.0, 0.46, clamp01(qiyamW + sujoodW));

      pose = {
        pelvis,
        lowerSpineAngle: lowerSpine,
        upperSpineAngle: upperSpine,
        headAngle: headAng,
        backThighAngle: backThigh,
        backShinAngle: backShin,
        frontThighAngle: frontThigh,
        frontShinAngle: frontShin,
        backFootPitch: (sujoodW + jalsaW) * 1.15,
        frontFootPitch: (sujoodW + jalsaW) * 1.15,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget,
        frontHandTarget,
        backElbowBend: -1,
        frontElbowBend: -1,
        backUpperArmScale: upperArmScale,
        frontUpperArmScale: upperArmScale,
        backForearmScale: forearmScale,
        frontForearmScale: forearmScale,
        groundIncludeKnees: sujoodW + jalsaW > 0.18,
        groundIncludeHead: sujoodW > 0.45,
        groundIncludeHands: sujoodW > 0.45,
        hipStaggerX: 4,
        shoulderStaggerX: 4,
        sujoodBlend: sujoodW,
        rukuBlend: rukuW,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 8. DUA_RAISED: Smooth 60fps raising of palms into open supplication & lifted gaze
    // ------------------------------------------------------------------------
    case "dua_raised": {
      const raiseU = rangeT(beat, 0.0, 0.3);
      const lift = Math.sin(t * 1.55) * 0.065 + voicePulse * 0.095;
      const sway = Math.sin(t * 0.92) * 0.024;

      pose = {
        pelvis: { x: Math.sin(t * 0.8) * 2.5, y: -(THIGH_LEN + SHIN_LEN - 4 - raiseU * 2.5) },
        lowerSpineAngle: lerp(0.04, -0.025, raiseU) + sway * 0.5,
        upperSpineAngle: lerp(0.06, -0.06, raiseU) - breath * 0.02 + sway,
        headAngle: lerp(0.14, -0.26, raiseU) - lift * 0.48 + microBreath * 0.024,
        backThighAngle: 0.08,
        backShinAngle: -0.08,
        frontThighAngle: 0.03,
        frontShinAngle: -0.03,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        // Arms smoothly rise from humble resting stance into open raised Dua palms at 60fps
        backUpperArmAngle: lerp(0.06, 0.44, raiseU) + lift * 0.55,
        backForearmAngle: lerp(1.18, 2.02, raiseU) + lift,
        frontUpperArmAngle: lerp(0.02, 0.36, raiseU) + lift * 0.55,
        frontForearmAngle: lerp(1.12, 1.92, raiseU) + lift,
        hipStaggerX: 5,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 9. CLIMB_BURDEN: Steady uphill climb bearing a heavy boulder on back
    // ------------------------------------------------------------------------
    case "climb_burden": {
      const cycle = walkCycle !== undefined ? walkCycle : t * 0.96;
      const phase = cycle * Math.PI * 2;
      const s = Math.sin(phase);
      const c = Math.cos(phase);

      const frontLift = Math.max(0, c);
      const backLift = Math.max(0, -c);

      // Heavy, bent-knee uphill stride with distinct effort dip
      const frontThigh = s * 0.44 + 0.34;
      const frontShin = frontThigh - 0.36 - frontLift * 0.48;
      const backThigh = -s * 0.44 + 0.34;
      const backShin = backThigh - 0.36 - backLift * 0.48;
      const strainDip = 18 + Math.abs(s) * 11;
      const strainPulse = Math.sin(phase * 2) * 0.045;

      const pelvis: Vec2 = { x: 0, y: -(THIGH_LEN + SHIN_LEN - strainDip) };
      const lowerSpine = 0.46 + strainPulse;
      const upperSpine = 0.64 + strainPulse * 1.2 + breath * 0.02;
      const chest = vecAdd(pelvis, spineOffsetUp(lowerSpine, LOWER_SPINE_LEN));
      const shoulder = vecAdd(chest, spineOffsetUp(upperSpine, UPPER_SPINE_LEN));

      // Lock BOTH hands via 2-bone IK directly onto the sides/top rim of the boulder behind shoulders!
      const stoneCenter: Vec2 = { x: shoulder.x - 24, y: shoulder.y - 36 };
      pose = {
        pelvis,
        lowerSpineAngle: lowerSpine,
        upperSpineAngle: upperSpine,
        headAngle: 0.38 + strainPulse * 0.7 - voicePulse * 0.04,
        backThighAngle: backThigh,
        backShinAngle: backShin,
        frontThighAngle: frontThigh,
        frontShinAngle: frontShin,
        backFootPitch: -0.1 * backLift,
        frontFootPitch: -0.1 * frontLift,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: stoneCenter.x + 12, y: stoneCenter.y - 26 },
        frontHandTarget: { x: stoneCenter.x + 2, y: stoneCenter.y - 18 },
        backElbowBend: 1,
        frontElbowBend: 1,
        hipStaggerX: 6,
        shoulderStaggerX: 6,
        stridePhase: phase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 10. LANTERN_WALK: Contemplative night walk holding glowing brass lantern
    // ------------------------------------------------------------------------
    case "lantern_walk": {
      const cycle = walkCycle !== undefined ? walkCycle : t * 1.18;
      const phase = cycle * Math.PI * 2;
      const s = Math.sin(phase);
      const c = Math.cos(phase);

      const frontLift = Math.max(0, c);
      const backLift = Math.max(0, -c);

      const frontThigh = s * 0.34 + 0.05;
      const frontShin = frontThigh - 0.08 - frontLift * 0.4;
      const backThigh = -s * 0.34 + 0.05;
      const backShin = backThigh - 0.08 - backLift * 0.4;
      const hipDip = Math.abs(s) * 6.5;

      pose = {
        pelvis: { x: 0, y: -(THIGH_LEN + SHIN_LEN - hipDip) },
        lowerSpineAngle: 0.06 + breath * 0.012,
        upperSpineAngle: 0.11 + breath * 0.015,
        headAngle: 0.06 + Math.sin(t * 0.85) * 0.03 + voicePulse * 0.02,
        backThighAngle: backThigh,
        backShinAngle: backShin,
        frontThighAngle: frontThigh,
        frontShinAngle: frontShin,
        backFootPitch: -s > 0 ? -0.12 * -s : 0.14 * frontLift,
        frontFootPitch: s > 0 ? -0.12 * s : 0.14 * backLift,
        // Back arm swings gently
        backUpperArmAngle: s * 0.28,
        backForearmAngle: s * 0.28 + 0.2,
        // Front arm held steadily forward-up carrying lantern to illuminate path
        frontUpperArmAngle: 0.68 - s * 0.05 + breath * 0.018,
        frontForearmAngle: 1.72 - s * 0.04 + breath * 0.02,
        hipStaggerX: 4,
        shoulderStaggerX: 5,
        stridePhase: phase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 11. READ_MUSHAF: Seated humbly reading glowing open Qur'an on wooden rehal
    // ------------------------------------------------------------------------
    case "read_mushaf": {
      // Subtle authentic recitation sway
      const reciteSway = Math.sin(t * 1.85) * 0.04 + voicePulse * 0.03;
      // Periodic gentle page-turn gesture every ~4.5 seconds
      const turnCycle = (t % 4.5) / 4.5;
      const turnPulse =
        turnCycle > 0.72 && turnCycle < 0.94
          ? Math.sin(((turnCycle - 0.72) / 0.22) * Math.PI)
          : 0;

      const pelvis: Vec2 = { x: -24, y: -32 };
      // Grounded tucked kneeling/seated posture: knees low & flat, shins tucked neatly behind
      pose = {
        pelvis,
        lowerSpineAngle: 0.12 + reciteSway * 0.45,
        upperSpineAngle: 0.28 + reciteSway + breath * 0.015,
        headAngle: 0.46 + reciteSway * 0.85 + voicePulse * 0.025,
        backThighAngle: 1.38,
        backShinAngle: -1.48,
        frontThighAngle: 1.32,
        frontShinAngle: -1.42,
        backFootPitch: 0.9,
        frontFootPitch: 0.85,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        // Hands resting gently right by the open Mushaf pages on the wooden rehal
        backHandTarget: { x: pelvis.x + 62, y: pelvis.y - 16 },
        frontHandTarget: {
          x: pelvis.x + 66 + turnPulse * 14,
          y: pelvis.y - 14 - turnPulse * 24,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        groundIncludeKnees: true,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: turnPulse,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 12. TURN_FROM_PHONE: Awakening from phone distraction toward inner peace
    // ------------------------------------------------------------------------
    case "turn_from_phone": {
      // 0.00-0.32: Slouched gazing down at glowing phone
      // 0.32-0.72: Straightening spine, lowering & dimming phone, lifting head
      // 0.62-0.92: Standing tall & peaceful, front hand resting gently over heart/chest
      const resolve = rangeT(beat, 0.32, 0.72);
      const heartHand = rangeT(beat, 0.6, 0.92);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - lerp(6, 2, resolve));

      pose = {
        pelvis: { x: 0, y: pelvisY },
        lowerSpineAngle: lerp(0.14, 0.01, resolve) + breath * 0.012,
        upperSpineAngle: lerp(0.28, 0.03, resolve) + breath * 0.016,
        headAngle: lerp(0.46, -0.08, resolve) + voicePulse * 0.025,
        backThighAngle: lerp(0.12, 0.05, resolve),
        backShinAngle: lerp(-0.12, -0.05, resolve),
        frontThighAngle: lerp(0.06, 0.02, resolve),
        frontShinAngle: lerp(-0.06, -0.02, resolve),
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        // Back hand holds phone: raised in front while scrolling, drops low behind side when resolved
        backUpperArmAngle: lerp(0.42, -0.22, resolve),
        backForearmAngle: lerp(1.58, -0.06, resolve),
        // Front hand transitions from hovering near screen -> resting calmly on heart/chest
        frontUpperArmAngle: lerp(0.28, -0.04, heartHand),
        frontForearmAngle: lerp(1.38, 2.25, heartHand) + breath * 0.02,
        frontForearmScale: lerp(1.0, 0.48, heartHand),
        hipStaggerX: 5,
        shoulderStaggerX: 5,
        phoneDim01: resolve,
      };
      break;
    }
  }

  // Apply explicit leanOverride if supplied by caller
  if (leanOverride !== undefined && Number.isFinite(leanOverride)) {
    const clampedLean = clamp(leanOverride, -1.1, 1.45);
    const curveDelta = (pose.upperSpineAngle - pose.lowerSpineAngle) * 0.45;
    pose.lowerSpineAngle = clampedLean - curveDelta * 0.5;
    pose.upperSpineAngle = clampedLean + curveDelta;
  }

  return pose;
}

// ============================================================================
// SKELETON KINEMATICS & EXACT GROUND-LOCK SOLVER
// ============================================================================

function computeWorldSkeleton(
  pose: LocalPose,
  opts: Sabr2DActorDrawOptions,
): WorldSkeleton {
  const s = Math.max(0.05, Number.isFinite(opts.scale) ? opts.scale : 1);
  const facing: 1 | -1 = opts.facing === -1 ? -1 : 1;
  const isVoid = opts.style === "void_glow";

  // Local joints (facing right, +y down)
  const pelvis = { x: pose.pelvis.x, y: pose.pelvis.y };
  const chest = vecAdd(
    pelvis,
    spineOffsetUp(pose.lowerSpineAngle, LOWER_SPINE_LEN),
  );
  const shoulder = vecAdd(
    chest,
    spineOffsetUp(pose.upperSpineAngle, UPPER_SPINE_LEN),
  );

  // Subtle neck & head placement aligned smoothly with upper spine & head pitch
  const neckAngle = lerp(pose.upperSpineAngle, pose.headAngle, 0.55);
  const neckBase = vecAdd(shoulder, spineOffsetUp(neckAngle, 10));
  const headCenter = vecAdd(
    shoulder,
    spineOffsetUp(neckAngle, NECK_LEN + (isVoid ? 2.5 : 0)),
  );
  if (pose.headForwardBias) {
    headCenter.x += pose.headForwardBias;
  }

  const hipStagger = pose.hipStaggerX ?? 4;
  const shoulderStagger = pose.shoulderStaggerX ?? 4;

  // Back & front hip pivots (tiny horizontal stagger for 2.5D readability)
  const backHip: Vec2 = { x: pelvis.x - hipStagger * 0.5, y: pelvis.y };
  const frontHip: Vec2 = { x: pelvis.x + hipStagger * 0.5, y: pelvis.y };

  // Legs (FK or IK)
  let backKnee: Vec2;
  let backAnkle: Vec2;
  if (pose.backAnkleTarget) {
    const ik = solveTwoBoneIK(backHip, pose.backAnkleTarget, THIGH_LEN, SHIN_LEN, 1);
    backKnee = ik.mid;
    backAnkle = ik.end;
  } else {
    backKnee = vecAdd(backHip, limbOffsetDown(pose.backThighAngle, THIGH_LEN));
    backAnkle = vecAdd(backKnee, limbOffsetDown(pose.backShinAngle, SHIN_LEN));
  }

  let frontKnee: Vec2;
  let frontAnkle: Vec2;
  if (pose.frontAnkleTarget) {
    const ik = solveTwoBoneIK(
      frontHip,
      pose.frontAnkleTarget,
      THIGH_LEN,
      SHIN_LEN,
      1,
    );
    frontKnee = ik.mid;
    frontAnkle = ik.end;
  } else {
    frontKnee = vecAdd(frontHip, limbOffsetDown(pose.frontThighAngle, THIGH_LEN));
    frontAnkle = vecAdd(frontKnee, limbOffsetDown(pose.frontShinAngle, SHIN_LEN));
  }

  // Feet: sleek tapered rounded tips in void_glow (step_47), rounded footwear caps in cel_outlined
  const heelBack = isVoid ? 1.5 : FOOT_HEEL_BACK;
  const toeFwd = isVoid ? 4.5 : FOOT_TOE_FWD;
  const footDrop = isVoid ? 1.0 : 2.5;
  const computeFoot = (ankle: Vec2, pitch: number): { heel: Vec2; toe: Vec2 } => {
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    return {
      heel: {
        x: ankle.x - cosP * heelBack,
        y: ankle.y - sinP * heelBack + footDrop,
      },
      toe: {
        x: ankle.x + cosP * toeFwd,
        y: ankle.y + sinP * toeFwd + footDrop,
      },
    };
  };
  const backFoot = computeFoot(backAnkle, pose.backFootPitch);
  const frontFoot = computeFoot(frontAnkle, pose.frontFootPitch);

  // Arms (FK or IK)
  const backShoulder: Vec2 = {
    x: shoulder.x - shoulderStagger * 0.45,
    y: shoulder.y + 3,
  };
  const frontShoulder: Vec2 = {
    x: shoulder.x + shoulderStagger * 0.45,
    y: shoulder.y + 3,
  };

  const backUpperArmLen = UPPER_ARM_LEN * (pose.backUpperArmScale ?? 1);
  const frontUpperArmLen = UPPER_ARM_LEN * (pose.frontUpperArmScale ?? 1);
  const backForearmLen = FOREARM_LEN * (pose.backForearmScale ?? 1);
  const frontForearmLen = FOREARM_LEN * (pose.frontForearmScale ?? 1);

  let backElbow: Vec2;
  let backHand: Vec2;
  if (pose.backHandTarget) {
    const ik = solveTwoBoneIK(
      backShoulder,
      pose.backHandTarget,
      backUpperArmLen,
      backForearmLen,
      pose.backElbowBend ?? -1,
    );
    backElbow = ik.mid;
    backHand = ik.end;
  } else {
    backElbow = vecAdd(
      backShoulder,
      limbOffsetDown(pose.backUpperArmAngle, backUpperArmLen),
    );
    backHand = vecAdd(
      backElbow,
      limbOffsetDown(pose.backForearmAngle, backForearmLen),
    );
  }

  let frontElbow: Vec2;
  let frontHand: Vec2;
  if (pose.frontHandTarget) {
    const ik = solveTwoBoneIK(
      frontShoulder,
      pose.frontHandTarget,
      frontUpperArmLen,
      frontForearmLen,
      pose.frontElbowBend ?? -1,
    );
    frontElbow = ik.mid;
    frontHand = ik.end;
  } else {
    frontElbow = vecAdd(
      frontShoulder,
      limbOffsetDown(pose.frontUpperArmAngle, frontUpperArmLen),
    );
    frontHand = vecAdd(
      frontElbow,
      limbOffsetDown(pose.frontForearmAngle, frontForearmLen),
    );
  }

  // Radii calibrated to style (in local unscaled pixels)
  const outlineLocal = isVoid ? 0 : 3.2;
  const footRadiusLocal = isVoid ? 5.2 : 6.5;
  const kneeRadiusLocal = isVoid ? 6.0 : 6.9;
  const handRadiusLocal = isVoid ? 4.2 : 5.4;

  // EXACT GROUND-LOCK: find the lowest anatomical contact Y in local space
  let lowestY = Math.max(
    backAnkle.y + FOOT_SOLE,
    frontAnkle.y + FOOT_SOLE,
    backFoot.heel.y + footRadiusLocal + outlineLocal * 0.5,
    backFoot.toe.y + footRadiusLocal + outlineLocal * 0.5,
    frontFoot.heel.y + footRadiusLocal + outlineLocal * 0.5,
    frontFoot.toe.y + footRadiusLocal + outlineLocal * 0.5,
  );
  if (pose.groundIncludeKnees) {
    lowestY = Math.max(
      lowestY,
      backKnee.y + kneeRadiusLocal + outlineLocal * 0.5,
      frontKnee.y + kneeRadiusLocal + outlineLocal * 0.5,
    );
  }
  if (pose.groundIncludeHands) {
    lowestY = Math.max(
      lowestY,
      backHand.y + handRadiusLocal + outlineLocal * 0.5,
      frontHand.y + handRadiusLocal + outlineLocal * 0.5,
    );
  }
  if (pose.groundIncludeHead) {
    lowestY = Math.max(
      lowestY,
      headCenter.y + HEAD_RY + outlineLocal * 0.5,
    );
  }

  // Transform helper from local grounded space -> world pixels
  const toWorld = (p: Vec2): Vec2 => ({
    x: opts.x + p.x * facing * s,
    y: opts.floorY + (p.y - lowestY) * s,
  });

  return {
    pelvis: toWorld(pelvis),
    chest: toWorld(chest),
    shoulder: toWorld(shoulder),
    neckBase: toWorld(neckBase),
    headCenter: toWorld(headCenter),
    headAngleWorld: pose.headAngle * facing,
    backHip: toWorld(backHip),
    backKnee: toWorld(backKnee),
    backAnkle: toWorld(backAnkle),
    backHeel: toWorld(backFoot.heel),
    backToe: toWorld(backFoot.toe),
    frontHip: toWorld(frontHip),
    frontKnee: toWorld(frontKnee),
    frontAnkle: toWorld(frontAnkle),
    frontHeel: toWorld(frontFoot.heel),
    frontToe: toWorld(frontFoot.toe),
    backShoulder: toWorld(backShoulder),
    backElbow: toWorld(backElbow),
    backHand: toWorld(backHand),
    frontShoulder: toWorld(frontShoulder),
    frontElbow: toWorld(frontElbow),
    frontHand: toWorld(frontHand),
    headRx: HEAD_RX * s,
    headRy: HEAD_RY * s,
    torsoPelvisR: (isVoid ? 7.3 : 8.2) * s,
    torsoChestR: (isVoid ? 7.8 : 8.5) * s,
    torsoShoulderR: (isVoid ? 8.3 : 8.9) * s,
    legHipR: (isVoid ? 7.2 : 7.6) * s,
    legKneeR: kneeRadiusLocal * s,
    legAnkleR: (isVoid ? 4.5 : 5.9) * s,
    armShoulderR: (isVoid ? 5.9 : 6.3) * s,
    armElbowR: (isVoid ? 4.9 : 5.6) * s,
    armHandR: handRadiusLocal * s,
    footRadius: footRadiusLocal * s,
    outlineW: outlineLocal * s,
    floorY: opts.floorY,
    scale: s,
    facing,
    windGust: pose.windGust ?? 0,
    stridePhase: pose.stridePhase ?? 0,
    phoneDim01: pose.phoneDim01 ?? 0,
    mushafTurn01: pose.mushafTurn01 ?? 0,
    sujoodBlend: pose.sujoodBlend ?? 0,
    rukuBlend: pose.rukuBlend ?? 0,
  };
}

// ============================================================================
// SEAMLESS VECTOR PRIMITIVES (EXACT ANALYTICAL TAPERED CAPSULES)
// ============================================================================

/**
 * Appends an exact clockwise tapered capsule connecting circle (a, ra) and circle (b, rb)
 * onto the current path. Always clockwise so unified fills have zero overlap artifacts.
 */
function appendTaperedCapsule(
  ctx: any,
  a: Vec2,
  ra: number,
  b: Vec2,
  rb: number,
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1e-3 || dist <= Math.abs(ra - rb) + 0.05) {
    const cx = ra >= rb ? a.x : b.x;
    const cy = ra >= rb ? a.y : b.y;
    const r = Math.max(ra, rb);
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, Math.PI * 2, false);
    ctx.closePath();
    return;
  }

  const baseAngle = Math.atan2(dy, dx);
  const cosPhi = clamp((ra - rb) / dist, -0.9999, 0.9999);
  const phi = Math.acos(cosPhi);
  const a1 = baseAngle + phi;
  const a2 = baseAngle - phi;

  ctx.moveTo(a.x + Math.cos(a1) * ra, a.y + Math.sin(a1) * ra);
  ctx.arc(a.x, a.y, ra, a1, a2, false);
  ctx.lineTo(b.x + Math.cos(a2) * rb, b.y + Math.sin(a2) * rb);
  ctx.arc(b.x, b.y, rb, a2, a1, false);
  ctx.closePath();
}

/**
 * Portable rounded rectangle helper (does not depend on ctx.roundRect).
 */
function traceRoundedRect(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = clamp(r, 0, Math.min(Math.abs(w), Math.abs(h)) * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

/**
 * Draws a 2-segment cel-shaded limb (e.g. thigh->shin or upperArm->forearm or lowerSpine->upperSpine)
 * in crisp two-pass silhouette-first ink + directional cel shading so joints merge seamlessly.
 */
function drawCelTwoBoneLimb(
  ctx: any,
  p0: Vec2,
  p1: Vec2,
  p2: Vec2,
  r0: number,
  r1: number,
  r2: number,
  outlineW: number,
  fillColor: string,
  shadowColor: string,
  highlightColor: string,
  facing: 1 | -1,
): void {
  // Pass 1: Unified dark ink silhouette (zero internal joint lines!)
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0 + outlineW, p1, r1 + outlineW);
  appendTaperedCapsule(ctx, p1, r1 + outlineW, p2, r2 + outlineW);
  ctx.fillStyle = INK_COLOR;
  ctx.fill();

  // Pass 2: Seamless base cel fill
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillColor;
  ctx.fill();

  // Pass 3: Subtle directional cel shading clipped cleanly inside the limb silhouette
  ctx.save();
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.clip();

  // Rear-edge cel shadow strip
  const shOffX = -facing * r1 * 0.42;
  const shOffY = r1 * 0.24;
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    { x: p0.x + shOffX, y: p0.y + shOffY },
    r0 * 0.82,
    { x: p1.x + shOffX, y: p1.y + shOffY },
    r1 * 0.82,
  );
  appendTaperedCapsule(
    ctx,
    { x: p1.x + shOffX, y: p1.y + shOffY },
    r1 * 0.82,
    { x: p2.x + shOffX, y: p2.y + shOffY },
    r2 * 0.82,
  );
  ctx.fillStyle = shadowColor;
  ctx.globalAlpha = 0.52;
  ctx.fill();

  // Re-punch lit interior offset slightly toward key light (upper-front)
  const litOffX = facing * r1 * 0.22;
  const litOffY = -r1 * 0.14;
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    { x: p0.x + litOffX, y: p0.y + litOffY },
    r0 * 0.78,
    { x: p1.x + litOffX, y: p1.y + litOffY },
    r1 * 0.78,
  );
  appendTaperedCapsule(
    ctx,
    { x: p1.x + litOffX, y: p1.y + litOffY },
    r1 * 0.78,
    { x: p2.x + litOffX, y: p2.y + litOffY },
    r2 * 0.78,
  );
  ctx.fillStyle = fillColor;
  ctx.globalAlpha = 0.92;
  ctx.fill();

  // Crisp subtle key-light rim stroke along front edge
  ctx.beginPath();
  ctx.moveTo(p0.x + facing * r0 * 0.46, p0.y - r0 * 0.18);
  ctx.lineTo(p1.x + facing * r1 * 0.46, p1.y - r1 * 0.18);
  ctx.lineTo(p2.x + facing * r2 * 0.44, p2.y - r2 * 0.16);
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = Math.max(1.1, r1 * 0.28);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 0.48;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a cel-shaded rounded footwear cap at ankle->heel->toe.
 */
function drawCelFootwear(
  ctx: any,
  ankle: Vec2,
  heel: Vec2,
  toe: Vec2,
  r: number,
  outlineW: number,
  isBack: boolean,
): void {
  const upperColor = isBack ? CEL_PALETTE.shoeBackUpper : CEL_PALETTE.shoeUpper;
  const soleColor = isBack ? CEL_PALETTE.shoeBackSole : CEL_PALETTE.shoeSole;

  // Ink silhouette
  ctx.beginPath();
  appendTaperedCapsule(ctx, heel, r * 0.86 + outlineW, toe, r * 0.8 + outlineW);
  ctx.fillStyle = INK_COLOR;
  ctx.fill();

  // Base shoe upper fill
  ctx.beginPath();
  appendTaperedCapsule(ctx, heel, r * 0.86, toe, r * 0.8);
  ctx.fillStyle = upperColor;
  ctx.fill();

  // Subtle dark sole band clipped to bottom of footwear cap
  ctx.save();
  ctx.beginPath();
  appendTaperedCapsule(ctx, heel, r * 0.86, toe, r * 0.8);
  ctx.clip();

  const soleY = Math.max(heel.y, toe.y) + r * 0.28;
  ctx.fillStyle = soleColor;
  ctx.fillRect(
    Math.min(heel.x, toe.x) - r * 1.4,
    soleY,
    Math.abs(toe.x - heel.x) + r * 2.8,
    r * 1.4,
  );

  // Subtle top highlight glint on toe box
  ctx.beginPath();
  ctx.moveTo(ankle.x, heel.y - r * 0.35);
  ctx.lineTo(toe.x, toe.y - r * 0.32);
  ctx.strokeStyle = "rgba(255, 250, 244, 0.38)";
  ctx.lineWidth = Math.max(1, r * 0.24);
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the iconic fitted dome/band Kufi cap snugly atop the head.
 * Respects headAngleWorld & facing.
 */
function drawKufiCap(
  ctx: any,
  sk: WorldSkeleton,
  kufiColor: Sabr2DKufiColor,
  style: Sabr2DRenderStyle,
): void {
  if (kufiColor === "none") return;
  const palette = KUFI_COLORS[kufiColor];
  const rx = sk.headRx;
  const ry = sk.headRy;
  const ow = sk.outlineW;

  ctx.save();
  ctx.translate(sk.headCenter.x, sk.headCenter.y);
  ctx.rotate(sk.headAngleWorld);

  // Fitted cylindrical/domed kufi sitting over top ~38% of skull
  const capW = rx * 0.98;
  const brimY = -ry * 0.34;
  const crownY = -ry * 1.14;
  const brimSag = ry * 0.14;

  const traceKufiPath = () => {
    ctx.beginPath();
    // Start at left brim edge
    ctx.moveTo(-capW, brimY);
    // Curved lower brim hugging the forehead contour
    ctx.quadraticCurveTo(0, brimY + brimSag, capW, brimY);
    // Right side curving up to rounded pillbox crown corner
    ctx.bezierCurveTo(
      capW * 1.03,
      brimY - ry * 0.38,
      capW * 0.9,
      crownY + ry * 0.08,
      capW * 0.62,
      crownY,
    );
    // Gently domed flat-ish crown top (iconic Sabr Stories silhouette)
    ctx.quadraticCurveTo(0, crownY - ry * 0.12, -capW * 0.62, crownY);
    // Left side curving down to left brim edge
    ctx.bezierCurveTo(
      -capW * 0.9,
      crownY + ry * 0.08,
      -capW * 1.03,
      brimY - ry * 0.38,
      -capW,
      brimY,
    );
    ctx.closePath();
  };

  if (style === "void_glow") {
    // Luminous translucent accent kufi for dark void stage
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 14 * sk.scale;
    traceKufiPath();
    ctx.fillStyle = palette.base;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.strokeStyle = palette.highlight;
    ctx.lineWidth = Math.max(1.2, 1.8 * sk.scale);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Cel-outlined kufi
  traceKufiPath();
  ctx.fillStyle = palette.base;
  ctx.fill();

  // Clip interior cel details
  ctx.save();
  traceKufiPath();
  ctx.clip();

  // Back-side directional cel shade
  const shadeSide = -sk.facing;
  ctx.fillStyle = palette.shade;
  ctx.beginPath();
  ctx.rect(
    shadeSide > 0 ? capW * 0.12 : -capW * 1.15,
    crownY - ry * 0.25,
    capW * 1.05,
    ry * 1.2,
  );
  ctx.fill();

  // Lower kufi stitched band strip
  ctx.beginPath();
  ctx.moveTo(-capW * 1.05, brimY - ry * 0.12);
  ctx.quadraticCurveTo(0, brimY + brimSag - ry * 0.12, capW * 1.05, brimY - ry * 0.12);
  ctx.lineTo(capW * 1.05, brimY + ry * 0.25);
  ctx.lineTo(-capW * 1.05, brimY + ry * 0.25);
  ctx.closePath();
  ctx.fillStyle = palette.band;
  ctx.globalAlpha = 0.72;
  ctx.fill();

  // Subtle woven rim stitch line
  ctx.beginPath();
  ctx.moveTo(-capW * 0.92, brimY - ry * 0.08);
  ctx.quadraticCurveTo(0, brimY + brimSag - ry * 0.08, capW * 0.92, brimY - ry * 0.08);
  ctx.strokeStyle = "rgba(11, 14, 20, 0.26)";
  ctx.lineWidth = Math.max(1, 1.3 * sk.scale);
  ctx.stroke();

  // Crisp top specular rim highlight on the lit side
  ctx.globalAlpha = 0.62;
  ctx.beginPath();
  ctx.moveTo(sk.facing * capW * 0.05, crownY + ry * 0.06);
  ctx.quadraticCurveTo(
    sk.facing * capW * 0.48,
    crownY + ry * 0.02,
    sk.facing * capW * 0.76,
    crownY + ry * 0.22,
  );
  ctx.strokeStyle = palette.highlight;
  ctx.lineWidth = Math.max(1.5, 2.8 * sk.scale);
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.restore();

  // Crisp outer ink outline
  traceKufiPath();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// STAGING & HAND-CRAFTED CEL-SHADED PROPS
// ============================================================================

/**
 * Soft elliptical ambient contact shadow on floorY (used in cel_outlined mode).
 */
function drawGroundShadow(
  ctx: any,
  sk: WorldSkeleton,
  action: Sabr2DActionId,
): void {
  const minX = Math.min(sk.backHeel.x, sk.backToe.x, sk.frontHeel.x, sk.frontToe.x);
  const maxX = Math.max(sk.backHeel.x, sk.backToe.x, sk.frontHeel.x, sk.frontToe.x);
  const cx = (minX + maxX) * 0.5;
  const baseHalfW = Math.max(36 * sk.scale, (maxX - minX) * 0.62 + 20 * sk.scale);
  const rx =
    action === "sit_bench_wait"
      ? baseHalfW * 1.35
      : action === "salah_ruku_sujood"
        ? baseHalfW * (1.1 + sk.sujoodBlend * 0.45)
        : baseHalfW;
  const ry = 9.5 * sk.scale;

  ctx.save();
  const grad = ctx.createRadialGradient(cx, sk.floorY, rx * 0.1, cx, sk.floorY, rx);
  grad.addColorStop(0, "rgba(8, 12, 20, 0.34)");
  grad.addColorStop(0.65, "rgba(8, 12, 20, 0.16)");
  grad.addColorStop(1, "rgba(8, 12, 20, 0.0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, sk.floorY + 1.5 * sk.scale, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Emerald & Gold Islamic Prayer Mat with geometric mihrab arch border along floorY.
 */
function drawPrayerMat(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const spanMinX = Math.min(
    sk.backHeel.x,
    sk.backToe.x,
    sk.frontHeel.x,
    sk.frontToe.x,
    sk.backKnee.x,
    sk.frontKnee.x,
    sk.headCenter.x - sk.headRx,
  );
  const spanMaxX = Math.max(
    sk.backHeel.x,
    sk.backToe.x,
    sk.frontHeel.x,
    sk.frontToe.x,
    sk.backKnee.x,
    sk.frontKnee.x,
    sk.headCenter.x + sk.headRx,
  );
  const matLen = Math.max(210 * s, spanMaxX - spanMinX + 54 * s);
  const matH = 18 * s;
  const cx =
    sk.sujoodBlend > 0.2
      ? (spanMinX + spanMaxX) * 0.5
      : sk.pelvis.x + f * 34 * s;
  const y = sk.floorY;

  ctx.save();
  // Perspective trapezoid representing mat lying flat on floorY
  const topW = matLen * 0.88;
  const botW = matLen;
  const topY = y - matH * 0.55;
  const botY = y + matH * 0.45;

  const traceMat = () => {
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, topY);
    ctx.lineTo(cx + topW * 0.5, topY);
    ctx.lineTo(cx + botW * 0.5, botY);
    ctx.lineTo(cx - botW * 0.5, botY);
    ctx.closePath();
  };

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(77, 168, 122, 0.45)";
    ctx.shadowBlur = 14 * s;
    traceMat();
    const grad = ctx.createLinearGradient(cx - matLen * 0.5, y, cx + matLen * 0.5, y);
    grad.addColorStop(0, "rgba(22, 94, 64, 0.48)");
    grad.addColorStop(0.5, "rgba(32, 124, 84, 0.64)");
    grad.addColorStop(1, "rgba(22, 94, 64, 0.48)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 192, 102, 0.72)";
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Soft floor contact under mat
  ctx.fillStyle = "rgba(8, 12, 20, 0.25)";
  ctx.beginPath();
  ctx.ellipse(cx, botY + 1.5 * s, botW * 0.52, 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden fringe tassels on both short ends
  ctx.strokeStyle = "#D9A944";
  ctx.lineWidth = Math.max(1.1, 1.6 * s);
  for (let i = 0; i < 4; i++) {
    const frac = (i + 0.5) / 4;
    const fy = lerp(topY + 2 * s, botY - 2 * s, frac);
    const lx = lerp(cx - topW * 0.5, cx - botW * 0.5, frac);
    const rx = lerp(cx + topW * 0.5, cx + botW * 0.5, frac);
    ctx.beginPath();
    ctx.moveTo(lx, fy);
    ctx.lineTo(lx - 8 * s, fy);
    ctx.moveTo(rx, fy);
    ctx.lineTo(rx + 8 * s, fy);
    ctx.stroke();
  }

  // Velvet emerald fill
  traceMat();
  const matGrad = ctx.createLinearGradient(cx, topY, cx, botY);
  matGrad.addColorStop(0, "#1D734F");
  matGrad.addColorStop(1, "#114A32");
  ctx.fillStyle = matGrad;
  ctx.fill();

  // Crisp ink outline
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = Math.max(1.8, 2.4 * s);
  ctx.lineJoin = "round";
  ctx.stroke();

  // Inner golden geometric border & pointed mihrab arch oriented toward facing
  const inPadX = 12 * s;
  const inTopY = topY + 3.2 * s;
  const inBotY = botY - 3.2 * s;
  ctx.strokeStyle = "#E0B44E";
  ctx.lineWidth = Math.max(1.2, 1.7 * s);
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5 + inPadX, inTopY);
  ctx.lineTo(cx + topW * 0.5 - inPadX, inTopY);
  ctx.lineTo(cx + botW * 0.5 - inPadX, inBotY);
  ctx.lineTo(cx - botW * 0.5 + inPadX, inBotY);
  ctx.closePath();
  ctx.stroke();

  // Pointed mihrab chevron at the Qibla (facing) end
  const archBaseX = cx + f * (topW * 0.24);
  const archTipX = cx + f * (topW * 0.39);
  ctx.beginPath();
  ctx.moveTo(archBaseX, inTopY + 1.5 * s);
  ctx.lineTo(archTipX, (inTopY + inBotY) * 0.5);
  ctx.lineTo(archBaseX, inBotY - 1.5 * s);
  ctx.strokeStyle = "#F0CA6E";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Wooden departure bench for `sit_bench_wait` (matches step_36_shot_1.png aesthetic).
 * Drawn in two layers: `back` (backrest & rear posts) before actor, `seat` under thighs.
 */
function drawDepartureBench(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
  part: "back" | "seat",
): void {
  const s = sk.scale;
  const f = sk.facing;
  const seatY = sk.pelvis.y + sk.legHipR * 0.72;
  const floorY = sk.floorY;
  const seatBackX = sk.pelvis.x - f * 22 * s;
  const seatFrontX = sk.pelvis.x + f * 66 * s;
  const minX = Math.min(seatBackX, seatFrontX);
  const benchW = Math.abs(seatFrontX - seatBackX);
  const ow = Math.max(1.8, 2.6 * s);

  ctx.save();

  if (style === "void_glow") {
    ctx.strokeStyle = "rgba(215, 226, 244, 0.42)";
    ctx.fillStyle = "rgba(38, 45, 58, 0.55)";
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.shadowColor = "rgba(220, 232, 255, 0.26)";
    ctx.shadowBlur = 10 * s;

    if (part === "back") {
      // Slanted backrest strut + two clean slats
      const topBackX = seatBackX - f * 12 * s;
      const topBackY = seatY - 76 * s;
      ctx.beginPath();
      ctx.moveTo(seatBackX, seatY);
      ctx.lineTo(topBackX, topBackY);
      ctx.stroke();
      traceRoundedRect(
        ctx,
        topBackX - 5 * s,
        topBackY + 4 * s,
        10 * s,
        42 * s,
        3 * s,
      );
      ctx.fill();
      ctx.stroke();
    } else {
      // Bench seat slab & legs
      traceRoundedRect(ctx, minX, seatY, benchW, 12 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      // Legs grounded cleanly at floorY
      const legW = 8 * s;
      const legH = Math.max(10 * s, floorY - (seatY + 12 * s));
      ctx.fillRect(minX + 8 * s, seatY + 12 * s, legW, legH);
      ctx.strokeRect(minX + 8 * s, seatY + 12 * s, legW, legH);
      ctx.fillRect(minX + benchW - 16 * s, seatY + 12 * s, legW, legH);
      ctx.strokeRect(minX + benchW - 16 * s, seatY + 12 * s, legW, legH);
    }
    ctx.restore();
    return;
  }

  // Cel-shaded rich walnut departure hall bench
  if (part === "back") {
    const topBackX = seatBackX - f * 14 * s;
    const topBackY = seatY - 74 * s;

    // Iron backrest support arm
    ctx.beginPath();
    ctx.moveTo(seatBackX + f * 3 * s, seatY + 4 * s);
    ctx.lineTo(topBackX, topBackY);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 9 * s;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = "#2E2520";
    ctx.lineWidth = 4.6 * s;
    ctx.stroke();

    // Two warm wood backrest planks
    for (const frac of [0.18, 0.56]) {
      const px = lerp(topBackX, seatBackX, frac);
      const py = lerp(topBackY, seatY, frac);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-f * 0.16);
      traceRoundedRect(ctx, -6 * s, -11 * s, 12 * s, 22 * s, 3 * s);
      ctx.fillStyle = "#6F4423";
      ctx.fill();
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = ow;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    const legW = 10 * s;
    const legTopY = seatY + 10 * s;
    const legH = Math.max(10 * s, floorY - legTopY);

    // Rear and front dark legs planted squarely on floorY
    for (const lx of [minX + 7 * s, minX + benchW - 17 * s]) {
      traceRoundedRect(ctx, lx, legTopY, legW, legH, 2.5 * s);
      ctx.fillStyle = "#29201B";
      ctx.fill();
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = ow;
      ctx.stroke();
    }

    // Cross stretcher bar
    const crossY = legTopY + legH * 0.58;
    ctx.fillStyle = "#3E291A";
    ctx.fillRect(minX + 16 * s, crossY, benchW - 32 * s, 6.5 * s);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.5, ow * 0.8);
    ctx.strokeRect(minX + 16 * s, crossY, benchW - 32 * s, 6.5 * s);

    // Warm wood seat plank with top highlight bevel
    traceRoundedRect(ctx, minX - 4 * s, seatY - 1 * s, benchW + 8 * s, 14 * s, 4 * s);
    const seatGrad = ctx.createLinearGradient(minX, seatY, minX, seatY + 13 * s);
    seatGrad.addColorStop(0, "#8B572E");
    seatGrad.addColorStop(0.55, "#693E1E");
    seatGrad.addColorStop(1, "#4C2B13");
    ctx.fillStyle = seatGrad;
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Hand-crafted cel-shaded leather briefcase (`#5E381E` + brass latches).
 */
function drawBriefcase(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const swing = -Math.sin(sk.stridePhase) * 0.16 + sk.windGust * 0.05;
  const w = 58 * s;
  const h = 42 * s;
  const ow = Math.max(1.8, 2.7 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y + 3 * s);
  ctx.rotate(swing * f);

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(255, 255, 255, 0.35)";
    ctx.shadowBlur = 12 * s;
    ctx.strokeStyle = "rgba(235, 240, 250, 0.86)";
    ctx.fillStyle = "rgba(215, 224, 240, 0.24)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    // Handle
    ctx.beginPath();
    ctx.arc(0, 4 * s, 9 * s, Math.PI, 0, false);
    ctx.stroke();
    // Body
    traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 5 * s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Leather carry handle gripped cleanly at hand
  ctx.beginPath();
  ctx.arc(0, 6 * s, 9.5 * s, Math.PI, 0, false);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 6.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = "#4A2A15";
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Briefcase 3D side gusset (depth face)
  const depthX = -f * 7 * s;
  traceRoundedRect(ctx, -w * 0.5 + depthX, 6 * s, w, h, 5 * s);
  ctx.fillStyle = "#3E2311";
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Main warm leather front face
  traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 5 * s);
  const bodyGrad = ctx.createLinearGradient(0, 6 * s, 0, 6 * s + h);
  bodyGrad.addColorStop(0, "#754726");
  bodyGrad.addColorStop(0.45, "#5E381E");
  bodyGrad.addColorStop(1, "#442613");
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Top leather flap contour
  ctx.beginPath();
  ctx.moveTo(-w * 0.48, 20 * s);
  ctx.quadraticCurveTo(0, 24 * s, w * 0.48, 20 * s);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  ctx.stroke();

  // Top bevel rim highlight
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, 9 * s);
  ctx.lineTo(w * 0.42, 9 * s);
  ctx.strokeStyle = "rgba(255, 226, 188, 0.32)";
  ctx.lineWidth = Math.max(1.2, 2.0 * s);
  ctx.lineCap = "round";
  ctx.stroke();

  // Two brass clasps/latches
  for (const bx of [-w * 0.24, w * 0.24]) {
    traceRoundedRect(ctx, bx - 4.2 * s, 17 * s, 8.4 * s, 8.8 * s, 1.8 * s);
    ctx.fillStyle = "#D9A441";
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.1, 1.5 * s);
    ctx.stroke();
    // Specular brass glint
    ctx.fillStyle = "#F7DF9C";
    ctx.fillRect(bx - 2.2 * s, 18.5 * s, 4.4 * s, 2.2 * s);
  }

  ctx.restore();
}

/**
 * Hand-crafted cel-shaded travel blue suitcase (matches step_36_shot_1.png!).
 */
function drawSuitcase(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const swing = Math.sin(sk.stridePhase) * 0.11;
  const w = 62 * s;
  const h = 48 * s;
  const ow = Math.max(1.8, 2.7 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y + 2 * s);
  ctx.rotate(swing * f);

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(180, 215, 255, 0.42)";
    ctx.shadowBlur = 12 * s;
    ctx.strokeStyle = "rgba(220, 235, 255, 0.85)";
    ctx.fillStyle = "rgba(130, 175, 225, 0.24)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.beginPath();
    ctx.arc(0, 4 * s, 9.5 * s, Math.PI, 0, false);
    ctx.stroke();
    traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 6 * s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Carry handle
  ctx.beginPath();
  ctx.arc(0, 6 * s, 10 * s, Math.PI, 0, false);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 6.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = "#162A40";
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Side depth panel
  const depthX = -f * 8 * s;
  traceRoundedRect(ctx, -w * 0.5 + depthX, 6 * s, w, h, 6 * s);
  ctx.fillStyle = "#13263B";
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Main slate-navy suitcase body
  traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 6 * s);
  const bodyGrad = ctx.createLinearGradient(-w * 0.5, 6 * s, w * 0.5, 6 * s + h);
  bodyGrad.addColorStop(0, "#2F5880");
  bodyGrad.addColorStop(0.55, "#1F3E5E");
  bodyGrad.addColorStop(1, "#162C44");
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Subtle horizontal ribbed travel grooves
  ctx.strokeStyle = "rgba(11, 14, 20, 0.24)";
  ctx.lineWidth = Math.max(1.1, 1.5 * s);
  for (const ry of [19 * s, 30 * s, 41 * s]) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, ry);
    ctx.lineTo(w * 0.42, ry);
    ctx.stroke();
  }

  // Twin vertical luggage straps
  ctx.fillStyle = "#3A2C23";
  for (const sx of [-w * 0.28, w * 0.22]) {
    ctx.fillRect(sx, 7 * s, 5.5 * s, h - 2 * s);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.strokeRect(sx, 7 * s, 5.5 * s, h - 2 * s);
  }

  // Outer ink outline
  traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 6 * s);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Corner bumper protectors & brass tag
  ctx.fillStyle = "#D4A346";
  ctx.fillRect(-4 * s, 10 * s, 8 * s, 4.5 * s);

  ctx.restore();
}

/**
 * 6-Panel Domed Burnt-Orange Storm Umbrella (exact match to step_34_shot_1.png!).
 * `part === "shaft"` draws handle & shaft behind front hand; `part === "canopy"` draws dome over top.
 */
function drawUmbrella(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
  part: "shaft" | "canopy",
): void {
  const s = sk.scale;
  const f = sk.facing;
  // Tilted forward into the storm with responsive wind buffeting
  const tilt = f * (0.42 + sk.windGust * 0.075);
  const shaftLen = 104 * s;
  const canopyR = 88 * s;
  const canopyH = 54 * s;
  const ow = Math.max(1.8, 2.8 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(tilt);

  if (part === "shaft") {
    // Classic J-hooked handle below hand
    ctx.beginPath();
    ctx.moveTo(0, 12 * s);
    ctx.lineTo(0, 24 * s);
    ctx.arc(-f * 8 * s, 24 * s, 8 * s, f > 0 ? 0 : Math.PI, f > 0 ? Math.PI : 0, f < 0);
    ctx.strokeStyle = style === "void_glow" ? "rgba(235, 242, 255, 0.85)" : INK_COLOR;
    ctx.lineWidth = 6.2 * s;
    ctx.lineCap = "round";
    ctx.stroke();
    if (style === "cel_outlined") {
      ctx.strokeStyle = "#4A2E1B";
      ctx.lineWidth = 2.6 * s;
      ctx.stroke();
    }

    // Slender metallic shaft extending upward into canopy
    ctx.beginPath();
    ctx.moveTo(0, 14 * s);
    ctx.lineTo(0, -shaftLen);
    ctx.strokeStyle = style === "void_glow" ? "rgba(240, 245, 255, 0.9)" : INK_COLOR;
    ctx.lineWidth = 5.4 * s;
    ctx.lineCap = "round";
    ctx.stroke();
    if (style === "cel_outlined") {
      ctx.strokeStyle = "#5B6472";
      ctx.lineWidth = 2.0 * s;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Canopy centered at shaft top
  const apexY = -shaftLen - canopyH * 0.34;
  const rimY = -shaftLen + canopyH * 0.66;

  // 6 scalloped rib tip X positions across the dome
  const ribFracs = [-1.0, -0.64, -0.22, 0.22, 0.64, 1.0];
  const tipX = ribFracs.map((fr) => fr * canopyR);
  const tipY = ribFracs.map((fr) => rimY - (1 - fr * fr) * 7 * s);

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(255, 255, 255, 0.45)";
    ctx.shadowBlur = 16 * s;
    ctx.beginPath();
    ctx.moveTo(tipX[0], tipY[0]);
    ctx.bezierCurveTo(
      -canopyR * 0.92,
      apexY + canopyH * 0.14,
      -canopyR * 0.42,
      apexY,
      0,
      apexY,
    );
    ctx.bezierCurveTo(
      canopyR * 0.42,
      apexY,
      canopyR * 0.92,
      apexY + canopyH * 0.14,
      tipX[5],
      tipY[5],
    );
    for (let i = 5; i > 0; i--) {
      const mx = (tipX[i] + tipX[i - 1]) * 0.5;
      const my = (tipY[i] + tipY[i - 1]) * 0.5 - 7 * s;
      ctx.quadraticCurveTo(mx, my, tipX[i - 1], tipY[i - 1]);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(235, 240, 252, 0.26)";
    ctx.fill();
    ctx.strokeStyle = "rgba(248, 250, 255, 0.9)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Subtle dark shadowed inner canopy underside visible along lower curve
  ctx.beginPath();
  ctx.ellipse(0, rimY - 2 * s, canopyR * 0.96, 13 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#5A1809";
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.stroke();

  // Metal ferrule tip at apex
  ctx.beginPath();
  ctx.moveTo(0, apexY + 2 * s);
  ctx.lineTo(0, apexY - 12 * s);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = "#9BA3B0";
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  // 5 visible front dome panels (representing the 6-panel domed umbrella!)
  // Alternating burnt-orange cel shading across curvature (lit front -> deep back)
  const panelColors =
    f > 0
      ? ["#8F260E", "#A93114", "#C23E1B", "#D44B22", "#B83818"]
      : ["#B83818", "#D44B22", "#C23E1B", "#A93114", "#8F260E"];

  // Helper to evaluate curved dome rib control point
  const ribCtrl = (idx: number): Vec2 => {
    const fr = ribFracs[idx];
    return {
      x: fr * canopyR * 0.72,
      y: apexY + canopyH * (0.14 + Math.abs(fr) * 0.2),
    };
  };

  for (let i = 0; i < 5; i++) {
    const cL = ribCtrl(i);
    const cR = ribCtrl(i + 1);
    const mx = (tipX[i] + tipX[i + 1]) * 0.5;
    const my = (tipY[i] + tipY[i + 1]) * 0.5 - 7.5 * s;

    ctx.beginPath();
    ctx.moveTo(0, apexY);
    ctx.quadraticCurveTo(cL.x, cL.y, tipX[i], tipY[i]);
    ctx.quadraticCurveTo(mx, my, tipX[i + 1], tipY[i + 1]);
    ctx.quadraticCurveTo(cR.x, cR.y, 0, apexY);
    ctx.closePath();

    ctx.fillStyle = panelColors[i];
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.5, ow * 0.85);
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Subtle warm wet-rain sheen highlight on front-upper dome panel
  ctx.beginPath();
  ctx.moveTo(f * canopyR * 0.12, apexY + 8 * s);
  ctx.quadraticCurveTo(
    f * canopyR * 0.44,
    apexY + canopyH * 0.25,
    f * canopyR * 0.56,
    apexY + canopyH * 0.55,
  );
  ctx.strokeStyle = "rgba(255, 198, 148, 0.34)";
  ctx.lineWidth = 4.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();

  // Crisp outer umbrella contour reinforce
  ctx.beginPath();
  ctx.moveTo(tipX[0], tipY[0]);
  ctx.quadraticCurveTo(ribCtrl(0).x, ribCtrl(0).y, 0, apexY);
  ctx.quadraticCurveTo(ribCtrl(5).x, ribCtrl(5).y, tipX[5], tipY[5]);
  for (let i = 5; i > 0; i--) {
    const mx = (tipX[i] + tipX[i - 1]) * 0.5;
    const my = (tipY[i] + tipY[i - 1]) * 0.5 - 7.5 * s;
    ctx.quadraticCurveTo(mx, my, tipX[i - 1], tipY[i - 1]);
  }
  ctx.closePath();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Small metal cap button at apex
  ctx.beginPath();
  ctx.arc(0, apexY, 3.6 * s, 0, Math.PI * 2);
  ctx.fillStyle = INK_COLOR;
  ctx.fill();

  ctx.restore();
}

/**
 * Radiant golden sphere of Noor (light) cradled gently in both hands.
 * Universally Halal pure luminous orb with soft golden-amber bloom aura,
 * subtle rotating light rays, and orbiting dust motes (fitting for faith, heart light,
 * Quran light, mercy, and guidance).
 */
function drawGlowingLight(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  voiceEnergy: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const pulse = 1 + Math.sin(tSec * 2.4) * 0.06 + voiceEnergy * 0.14;

  // Cradled gently right above the cupped forearms/hands
  const cx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const cy = (sk.frontHand.y + sk.backHand.y) * 0.5 - 12 * s;

  ctx.save();
  ctx.translate(cx, cy);

  // 1. Multi-layered soft radiant golden Noor bloom aura
  const haloR = 96 * s * pulse;
  const haloGrad = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, haloR);
  haloGrad.addColorStop(0, "rgba(255, 250, 224, 0.84)");
  haloGrad.addColorStop(0.28, "rgba(255, 226, 146, 0.44)");
  haloGrad.addColorStop(0.62, "rgba(242, 184, 75, 0.15)");
  haloGrad.addColorStop(1, "rgba(242, 184, 75, 0.0)");
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Subtle rotating 8-ray ethereal golden light shimmer
  ctx.save();
  ctx.rotate(tSec * 0.32);
  const rayLen = 48 * s * pulse;
  const rayGrad = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, rayLen);
  rayGrad.addColorStop(0, "rgba(255, 244, 202, 0.48)");
  rayGrad.addColorStop(0.55, "rgba(246, 202, 108, 0.18)");
  rayGrad.addColorStop(1, "rgba(246, 202, 108, 0.0)");
  ctx.strokeStyle = rayGrad;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? rayLen : rayLen * 0.72;
    ctx.lineWidth = (i % 2 === 0 ? 3.2 : 2.1) * s;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 14 * s, Math.sin(ang) * 14 * s);
    ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Clean radiant golden-cream Noor sphere (universally Halal luminous orb)
  const orbR = 23 * s * (0.98 + Math.sin(tSec * 2.4) * 0.025 + voiceEnergy * 0.05);
  ctx.save();
  ctx.shadowColor = "rgba(255, 232, 162, 0.92)";
  ctx.shadowBlur = 28 * s * pulse;

  const orbGrad = ctx.createRadialGradient(
    -f * 5 * s,
    -6 * s,
    2 * s,
    0,
    0,
    orbR,
  );
  orbGrad.addColorStop(0, "#FFFFFF");
  orbGrad.addColorStop(0.36, "#FFF4CC");
  orbGrad.addColorStop(0.74, "#F4C25B");
  orbGrad.addColorStop(1, "#D89328");

  ctx.beginPath();
  ctx.arc(0, 0, orbR, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();

  if (style === "cel_outlined") {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.6, 2.2 * s);
    ctx.stroke();
  } else {
    // Crisp luminous inner halo ring on dark void stage
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 252, 236, 0.78)";
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Soft incandescent core highlight inside the Noor sphere
  ctx.beginPath();
  ctx.ellipse(
    -f * 5.5 * s,
    -6.5 * s,
    orbR * 0.34,
    orbR * 0.24,
    -0.45 * f,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fill();

  // 5. Four subtle deterministic orbiting golden Noor light motes
  for (let m = 0; m < 4; m++) {
    const orbitAng = tSec * (0.85 + m * 0.22) + m * 1.57;
    const orbitR = (31 + (m % 2) * 9) * s;
    const mx = Math.cos(orbitAng) * orbitR;
    const my = Math.sin(orbitAng) * orbitR * 0.78 - 3 * s;
    const mr = (2.1 + (m % 2) * 0.7) * s;
    ctx.fillStyle = "rgba(255, 244, 198, 0.78)";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Hand-crafted glowing brass Islamic fanoos lantern with radial amber glow pool & pendulum sway.
 */
function drawLantern(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  tSec: number,
  voiceEnergy: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const sway =
    (-Math.cos(sk.stridePhase) * 0.14 + Math.sin(tSec * 2.2) * 0.05) * f;
  const flicker =
    1 + Math.sin(tSec * 7.3) * 0.045 + Math.sin(tSec * 13.1) * 0.025 + voiceEnergy * 0.12;
  const ow = Math.max(1.6, 2.4 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(sway);

  const glassCenterY = 34 * s;

  // Warm radial amber glow pool illuminating darkness & character
  const poolR = 115 * s * flicker;
  const glowGrad = ctx.createRadialGradient(0, glassCenterY, 4 * s, 0, glassCenterY, poolR);
  glowGrad.addColorStop(0, "rgba(255, 242, 185, 0.65)");
  glowGrad.addColorStop(0.28, "rgba(246, 174, 52, 0.30)");
  glowGrad.addColorStop(0.62, "rgba(218, 122, 24, 0.10)");
  glowGrad.addColorStop(1, "rgba(218, 122, 24, 0.0)");
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(0, glassCenterY, poolR, 0, Math.PI * 2);
  ctx.fill();

  // Carrying ring / bail
  ctx.beginPath();
  ctx.arc(0, 6 * s, 6.5 * s, 0, Math.PI * 2);
  ctx.strokeStyle = style === "void_glow" ? "#F0CA6E" : INK_COLOR;
  ctx.lineWidth = 4.4 * s;
  ctx.stroke();
  ctx.strokeStyle = "#C99636";
  ctx.lineWidth = 1.9 * s;
  ctx.stroke();

  // Pointed Islamic dome roof of lantern
  ctx.beginPath();
  ctx.moveTo(-13 * s, 21 * s);
  ctx.quadraticCurveTo(-11 * s, 12 * s, 0, 10 * s);
  ctx.quadraticCurveTo(11 * s, 12 * s, 13 * s, 21 * s);
  ctx.closePath();
  ctx.fillStyle = "#9C6E22";
  ctx.fill();
  if (style === "cel_outlined") {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Tapered glowing glass chamber
  ctx.beginPath();
  ctx.moveTo(-11.5 * s, 21 * s);
  ctx.lineTo(11.5 * s, 21 * s);
  ctx.lineTo(9 * s, 46 * s);
  ctx.lineTo(-9 * s, 46 * s);
  ctx.closePath();
  const glassGrad = ctx.createRadialGradient(0, glassCenterY, 2 * s, 0, glassCenterY, 18 * s);
  glassGrad.addColorStop(0, "#FFFFFF");
  glassGrad.addColorStop(0.45, "#FFE894");
  glassGrad.addColorStop(1, "#E89624");
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.strokeStyle = style === "void_glow" ? "#E2B14A" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Vertical brass muntin bars across glass
  ctx.strokeStyle = style === "void_glow" ? "#8E631B" : "#4A310B";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  for (const bx of [-4.2 * s, 4.2 * s]) {
    ctx.beginPath();
    ctx.moveTo(bx * 1.1, 21.5 * s);
    ctx.lineTo(bx * 0.9, 45.5 * s);
    ctx.stroke();
  }

  // Inner warm candle flame teardrop
  ctx.beginPath();
  ctx.moveTo(0, 29 * s);
  ctx.quadraticCurveTo(4 * s, 35 * s, 0, 41 * s);
  ctx.quadraticCurveTo(-4 * s, 35 * s, 0, 29 * s);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  // Flared brass lantern base
  traceRoundedRect(ctx, -12.5 * s, 45.5 * s, 25 * s, 6.5 * s, 2.5 * s);
  ctx.fillStyle = "#8C611D";
  ctx.fill();
  if (style === "cel_outlined") {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Open wooden rehal (book stand) + glowing ivory Mushaf pages.
 */
function drawMushafAndRehal(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  voiceEnergy: number,
  style: Sabr2DRenderStyle,
  isSeated: boolean,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.6, 2.4 * s);
  const glowPulse = 1 + Math.sin(tSec * 2.1) * 0.06 + voiceEnergy * 0.14;

  // Position either on a wooden rehal resting on floorY in front of seated reader, OR cradled in hands
  const bookX = isSeated ? sk.pelvis.x + f * 78 * s : sk.frontHand.x + f * 6 * s;
  const bookY = isSeated ? sk.floorY - 44 * s : sk.frontHand.y - 6 * s;

  ctx.save();

  // Upward golden-ivory spiritual radiance cast from the open Mushaf pages
  const glowR = 88 * s * glowPulse;
  const glowGrad = ctx.createRadialGradient(
    bookX,
    bookY - 8 * s,
    4 * s,
    bookX - f * 12 * s,
    bookY - 24 * s,
    glowR,
  );
  glowGrad.addColorStop(0, "rgba(255, 246, 212, 0.52)");
  glowGrad.addColorStop(0.45, "rgba(244, 206, 118, 0.18)");
  glowGrad.addColorStop(1, "rgba(244, 206, 118, 0.0)");
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(bookX - f * 8 * s, bookY - 18 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Crossed wooden rehal stand grounded squarely on floorY (when seated)
  if (isSeated) {
    const legSpread = 28 * s;
    const crossY = sk.floorY - 22 * s;
    const drawRehalStrut = (ax: number, ay: number, bx: number, by: number) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = style === "void_glow" ? "rgba(225, 205, 165, 0.72)" : INK_COLOR;
      ctx.lineWidth = 9.5 * s;
      ctx.lineCap = "round";
      ctx.stroke();
      if (style === "cel_outlined") {
        ctx.strokeStyle = "#6E4323";
        ctx.lineWidth = 4.8 * s;
        ctx.stroke();
      }
    };
    drawRehalStrut(
      bookX - legSpread * 0.85,
      sk.floorY - 4 * s,
      bookX + legSpread * 0.95,
      bookY - 2 * s,
    );
    drawRehalStrut(
      bookX + legSpread * 0.85,
      sk.floorY - 4 * s,
      bookX - legSpread * 0.95,
      bookY - 2 * s,
    );
    // Brass hinge pin at center X
    ctx.beginPath();
    ctx.arc(bookX, crossY, 3.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#D9A441";
    ctx.fill();
  }

  // Open Mushaf covers (deep emerald leather with gold trim)
  ctx.translate(bookX, bookY);
  const spread = 32 * s;
  const coverTilt = 14 * s;

  ctx.beginPath();
  ctx.moveTo(-spread, -coverTilt);
  ctx.lineTo(0, 6 * s);
  ctx.lineTo(spread, -coverTilt);
  ctx.strokeStyle = style === "void_glow" ? "#E8C66D" : INK_COLOR;
  ctx.lineWidth = 10 * s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.strokeStyle = "#17543B";
  ctx.lineWidth = 5.4 * s;
  ctx.stroke();

  // Curved open cream-ivory Mushaf pages
  ctx.beginPath();
  ctx.moveTo(-spread * 0.92, -coverTilt - 4 * s);
  ctx.quadraticCurveTo(-spread * 0.44, -coverTilt - 10 * s, 0, 1 * s);
  ctx.quadraticCurveTo(spread * 0.44, -coverTilt - 10 * s, spread * 0.92, -coverTilt - 4 * s);
  ctx.lineTo(spread * 0.88, -coverTilt + 2 * s);
  ctx.lineTo(0, 5 * s);
  ctx.lineTo(-spread * 0.88, -coverTilt + 2 * s);
  ctx.closePath();
  ctx.fillStyle = "#FCF5E3";
  ctx.fill();
  if (style === "cel_outlined") {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.4, ow * 0.78);
    ctx.stroke();
  }

  // Subtle animated turning page arc when mushafTurn01 > 0.02
  if (sk.mushafTurn01 > 0.02) {
    const turnAngle = lerp(-0.85, 0.85, sk.mushafTurn01) * f;
    ctx.beginPath();
    ctx.moveTo(0, 1 * s);
    ctx.quadraticCurveTo(
      Math.sin(turnAngle) * 18 * s,
      -26 * s,
      Math.sin(turnAngle) * 28 * s,
      -16 * s,
    );
    ctx.strokeStyle = "#FFFBF0";
    ctx.lineWidth = Math.max(2, 3.2 * s);
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Heavy faceted dark burden stone carried high across hunched shoulders (`climb_burden`).
 */
function drawBurdenStone(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.8, 2.8 * s);
  // Rests directly atop the hunched upper back & braced by raised IK hands
  const cx = sk.shoulder.x - f * 24 * s;
  const cy = sk.shoulder.y - 36 * s;
  const r = 45 * s;

  ctx.save();
  ctx.translate(cx, cy);

  const pts: Vec2[] = [
    { x: -r * 0.95, y: r * 0.12 },
    { x: -r * 0.78, y: -r * 0.68 },
    { x: -r * 0.12, y: -r * 0.96 },
    { x: r * 0.68, y: -r * 0.74 },
    { x: r * 0.96, y: -r * 0.04 },
    { x: r * 0.64, y: r * 0.72 },
    { x: -r * 0.14, y: r * 0.88 },
    { x: -r * 0.78, y: r * 0.62 },
  ];

  const traceRock = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
  };

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(180, 195, 220, 0.35)";
    ctx.shadowBlur = 16 * s;
    traceRock();
    ctx.fillStyle = "rgba(74, 84, 102, 0.62)";
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 228, 245, 0.72)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Base slate rock fill
  traceRock();
  ctx.fillStyle = "#3B424D";
  ctx.fill();

  // Faceted cel lighting clipped inside rock
  ctx.save();
  traceRock();
  ctx.clip();

  // Lit upper facet
  ctx.beginPath();
  ctx.moveTo(-r, -r);
  ctx.lineTo(r, -r);
  ctx.lineTo(r * 0.45, -r * 0.05);
  ctx.lineTo(-r * 0.28, -r * 0.18);
  ctx.closePath();
  ctx.fillStyle = "#545E6E";
  ctx.fill();

  // Deep lower-back shadow facet
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.15);
  ctx.lineTo(r * 0.1, r * 0.25);
  ctx.lineTo(r, r);
  ctx.lineTo(-r, r);
  ctx.closePath();
  ctx.fillStyle = "#252A33";
  ctx.fill();

  // Subtle rock fissure line
  ctx.beginPath();
  ctx.moveTo(-r * 0.15, -r * 0.55);
  ctx.lineTo(r * 0.12, -r * 0.15);
  ctx.lineTo(-r * 0.04, r * 0.28);
  ctx.strokeStyle = "rgba(11, 14, 20, 0.42)";
  ctx.lineWidth = Math.max(1.3, 1.8 * s);
  ctx.stroke();
  ctx.restore();

  // Bold ink outline
  traceRock();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.restore();
}

/**
 * Cold blue glowing smartphone distraction (`turn_from_phone`), dimming as character turns away.
 */
function drawPhoneDistraction(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const brightness = 1 - sk.phoneDim01 * 0.85;
  const flicker = 0.9 + Math.sin(tSec * 6.5) * 0.1;
  const ow = Math.max(1.5, 2.2 * s);

  ctx.save();
  ctx.translate(hand.x + f * 5 * s, hand.y - 4 * s);
  ctx.rotate(f * lerp(-0.55, 0.25, sk.phoneDim01));

  // Harsh cool cyan-blue screen glow cone (fades out cleanly as character resolves!)
  if (brightness > 0.08) {
    const coneR = 68 * s * brightness;
    const glowGrad = ctx.createRadialGradient(-f * 6 * s, -4 * s, 2 * s, -f * 16 * s, -16 * s, coneR);
    glowGrad.addColorStop(0, `rgba(118, 198, 255, ${(0.52 * brightness * flicker).toFixed(3)})`);
    glowGrad.addColorStop(0.5, `rgba(64, 142, 245, ${(0.18 * brightness * flicker).toFixed(3)})`);
    glowGrad.addColorStop(1, "rgba(64, 142, 245, 0.0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(-f * 10 * s, -10 * s, coneR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Phone chassis
  const pw = 10 * s;
  const ph = 24 * s;
  traceRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 2.5 * s);
  ctx.fillStyle = "#171C26";
  ctx.fill();
  ctx.strokeStyle = style === "void_glow" ? "rgba(180, 210, 245, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Glowing blue screen strip on inner face
  const screenX = f > 0 ? -pw * 0.42 : pw * 0.08;
  ctx.fillStyle =
    brightness > 0.25
      ? `rgba(130, 206, 255, ${clamp01(brightness).toFixed(3)})`
      : "#2B3445";
  ctx.fillRect(screenX, -ph * 0.38, pw * 0.34, ph * 0.76);

  ctx.restore();
}

// ============================================================================
// VOID_GLOW UNIFIED SILHOUETTE & GLOSSY FLOOR REFLECTION
// ============================================================================

/**
 * Appends the entire character's tapered capsule silhouette (clockwise!) into a single path.
 * Used for both crisp zero-seam reflections and unified bloom passes.
 */
function appendFullSilhouettePath(ctx: any, sk: WorldSkeleton): void {
  // Back arm
  appendTaperedCapsule(ctx, sk.backShoulder, sk.armShoulderR, sk.backElbow, sk.armElbowR);
  appendTaperedCapsule(ctx, sk.backElbow, sk.armElbowR, sk.backHand, sk.armHandR);
  // Back leg & subtle tapered foot
  appendTaperedCapsule(ctx, sk.backHip, sk.legHipR, sk.backKnee, sk.legKneeR);
  appendTaperedCapsule(ctx, sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR);
  appendTaperedCapsule(ctx, sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65);
  // 2-segment curved torso
  appendTaperedCapsule(ctx, sk.pelvis, sk.torsoPelvisR, sk.chest, sk.torsoChestR);
  appendTaperedCapsule(ctx, sk.chest, sk.torsoChestR, sk.shoulder, sk.torsoShoulderR);
  // Front leg & subtle tapered foot
  appendTaperedCapsule(ctx, sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR);
  appendTaperedCapsule(ctx, sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR);
  appendTaperedCapsule(ctx, sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65);
  // Front arm
  appendTaperedCapsule(ctx, sk.frontShoulder, sk.armShoulderR, sk.frontElbow, sk.armElbowR);
  appendTaperedCapsule(ctx, sk.frontElbow, sk.armElbowR, sk.frontHand, sk.armHandR);
  // Perfectly round/oval blank head (faceless!)
  ctx.moveTo(sk.headCenter.x + sk.headRx, sk.headCenter.y);
  ctx.ellipse(
    sk.headCenter.x,
    sk.headCenter.y,
    sk.headRx,
    sk.headRy,
    sk.headAngleWorld,
    0,
    Math.PI * 2,
    false,
  );
}

/**
 * Glossy obsidian floor mirror reflection directly beneath `floorY` (clipped to y >= floorY).
 * Uses a single unified non-zero winding fill with a vertical linear gradient (`0.22 -> 0.0`)
 * so there are ZERO joint double-alpha hotspots and ZERO offscreen allocations.
 */
function drawFloorReflection(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const reflH = 195 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Clip strictly below floorY
  ctx.beginPath();
  ctx.rect(sk.pelvis.x - 320 * s, floorY, 640 * s, reflH + 40 * s);
  ctx.clip();

  // Mirror vertically across floorY with slight glossy compression (0.88x)
  ctx.translate(0, floorY);
  ctx.scale(1, -0.88);
  ctx.translate(0, -floorY);

  // Compute gradient in the mirrored coordinate system: y = floorY maps to 0, y = floorY - reflH/0.88 maps to 1
  const grad = ctx.createLinearGradient(0, floorY, 0, floorY - reflH / 0.88);
  if (style === "void_glow") {
    grad.addColorStop(0.0, "rgba(255, 255, 255, 0.23)");
    grad.addColorStop(0.28, "rgba(236, 244, 255, 0.13)");
    grad.addColorStop(0.62, "rgba(220, 232, 250, 0.04)");
    grad.addColorStop(1.0, "rgba(220, 232, 250, 0.0)");
  } else {
    grad.addColorStop(0.0, "rgba(180, 195, 215, 0.18)");
    grad.addColorStop(0.45, "rgba(160, 175, 198, 0.07)");
    grad.addColorStop(1.0, "rgba(160, 175, 198, 0.0)");
  }

  ctx.beginPath();
  appendFullSilhouettePath(ctx, sk);
  ctx.fillStyle = grad;
  if (style === "void_glow") {
    ctx.shadowColor = "rgba(255, 255, 255, 0.18)";
    ctx.shadowBlur = 10 * s;
  }
  ctx.fill();
  ctx.restore();

  // Ultra-subtle glossy floor specular pool directly beneath the feet in void_glow
  if (style === "void_glow") {
    const cx = (sk.backAnkle.x + sk.frontAnkle.x) * 0.5;
    const poolRx = 68 * s;
    const poolRy = 7 * s;
    ctx.save();
    const specGrad = ctx.createRadialGradient(cx, floorY + 2 * s, 2 * s, cx, floorY + 2 * s, poolRx);
    specGrad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    specGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.05)");
    specGrad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(cx, floorY + 2 * s, poolRx, poolRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// CORE CHARACTER RENDERERS (`void_glow` & `cel_outlined`)
// ============================================================================

function drawVoidGlowActor(
  ctx: any,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
  prop: Sabr2DPropId,
  kufiColor: Sabr2DKufiColor,
): void {
  const s = sk.scale;
  const voice = clamp01(opts.voiceEnergy ?? 0);
  const bloomBlur = (24 + voice * 6) * s;

  // 1. Optional glossy floor mirror reflection (default true in void_glow)
  if (opts.drawReflection !== false) {
    drawFloorReflection(ctx, sk, "void_glow");
  }

  // 2. Floor-grounded staging props behind character
  if (prop === "prayer_mat") {
    drawPrayerMat(ctx, sk, "void_glow");
  }
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "void_glow", "back");
  }

  // 3. Soft white outer bloom pass (After-Effects luminous glow)
  ctx.save();
  ctx.shadowColor = VOID_PALETTE.bloomColor;
  ctx.shadowBlur = bloomBlur;
  ctx.fillStyle = VOID_PALETTE.frontFill;
  ctx.beginPath();
  appendFullSilhouettePath(ctx, sk);
  ctx.fill();
  ctx.restore();

  // 4. Layered clean silhouette passes for crisp limb depth readability
  ctx.save();
  // Back arm & back leg slightly cooler luminous ivory
  ctx.fillStyle = VOID_PALETTE.backFill;
  ctx.beginPath();
  appendTaperedCapsule(ctx, sk.backShoulder, sk.armShoulderR, sk.backElbow, sk.armElbowR);
  appendTaperedCapsule(ctx, sk.backElbow, sk.armElbowR, sk.backHand, sk.armHandR);
  appendTaperedCapsule(ctx, sk.backHip, sk.legHipR, sk.backKnee, sk.legKneeR);
  appendTaperedCapsule(ctx, sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR);
  appendTaperedCapsule(ctx, sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65);
  ctx.fill();

  // Back-hand prop
  if (prop === "briefcase" || prop === "umbrella_briefcase") {
    drawBriefcase(ctx, sk.backHand, sk, "void_glow");
  }
  if (prop === "phone_distraction") {
    drawPhoneDistraction(ctx, sk.backHand, sk, opts.tSec, "void_glow");
  }
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "void_glow", "seat");
  }

  // Burden stone behind upper shoulders
  if (prop === "burden_stone") {
    drawBurdenStone(ctx, sk, "void_glow");
  }

  // Pure luminous white torso, front leg, head
  ctx.fillStyle = VOID_PALETTE.coreFill;
  ctx.beginPath();
  appendTaperedCapsule(ctx, sk.pelvis, sk.torsoPelvisR, sk.chest, sk.torsoChestR);
  appendTaperedCapsule(ctx, sk.chest, sk.torsoChestR, sk.shoulder, sk.torsoShoulderR);
  appendTaperedCapsule(ctx, sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR);
  appendTaperedCapsule(ctx, sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR);
  appendTaperedCapsule(ctx, sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65);
  ctx.fill();

  // Head (pure glowing white blank circle/oval — zero facial features!)
  ctx.shadowColor = "rgba(255, 255, 255, 0.72)";
  ctx.shadowBlur = 18 * s;
  ctx.beginPath();
  ctx.ellipse(
    sk.headCenter.x,
    sk.headCenter.y,
    sk.headRx,
    sk.headRy,
    sk.headAngleWorld,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = VOID_PALETTE.coreFill;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Optional Kufi cap if explicitly passed
  if (kufiColor !== "none") {
    drawKufiCap(ctx, sk, kufiColor, "void_glow");
  }

  // Mid-layer props (cradled light, suitcase, mushaf, umbrella shaft)
  if (prop === "glowing_light") {
    drawGlowingLight(ctx, sk, opts.tSec, voice, "void_glow");
  }
  if (prop === "suitcase") {
    drawSuitcase(ctx, sk.frontHand, sk, "void_glow");
  }
  if (prop === "mushaf") {
    drawMushafAndRehal(
      ctx,
      sk,
      opts.tSec,
      voice,
      "void_glow",
      opts.action === "read_mushaf",
    );
  }
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "void_glow", "shaft");
  }

  // Front arm cleanly over cradled prop / handle
  ctx.fillStyle = VOID_PALETTE.coreFill;
  ctx.beginPath();
  appendTaperedCapsule(ctx, sk.frontShoulder, sk.armShoulderR, sk.frontElbow, sk.armElbowR);
  appendTaperedCapsule(ctx, sk.frontElbow, sk.armElbowR, sk.frontHand, sk.armHandR);
  ctx.fill();

  // Foreground props (umbrella dome, glowing lantern)
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "void_glow", "canopy");
  }
  if (prop === "lantern") {
    drawLantern(ctx, sk.frontHand, sk, opts.tSec, voice, "void_glow");
  }

  // Soft spiritual sheen above cupped hands during dua_raised
  if (opts.action === "dua_raised") {
    const hx = (sk.frontHand.x + sk.backHand.x) * 0.5 + sk.facing * 4 * s;
    const hy = (sk.frontHand.y + sk.backHand.y) * 0.5 - 16 * s;
    const r = (36 + voice * 12) * s;
    const duaGrad = ctx.createRadialGradient(hx, hy, 2 * s, hx, hy, r);
    duaGrad.addColorStop(0, "rgba(255, 246, 214, 0.36)");
    duaGrad.addColorStop(0.55, "rgba(245, 212, 134, 0.12)");
    duaGrad.addColorStop(1, "rgba(245, 212, 134, 0.0)");
    ctx.fillStyle = duaGrad;
    ctx.beginPath();
    ctx.arc(hx, hy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCelOutlinedActor(
  ctx: any,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
  prop: Sabr2DPropId,
  kufiColor: Sabr2DKufiColor,
): void {
  const s = sk.scale;
  const ow = sk.outlineW;
  const voice = clamp01(opts.voiceEnergy ?? 0);

  // 1. Optional reflection (only if explicitly requested in cel_outlined mode)
  if (opts.drawReflection === true) {
    drawFloorReflection(ctx, sk, "cel_outlined");
  }

  // 2. Grounded contact shadow & floor staging props
  drawGroundShadow(ctx, sk, opts.action);
  if (prop === "prayer_mat") {
    drawPrayerMat(ctx, sk, "cel_outlined");
  }
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "cel_outlined", "back");
  }

  // 3. Back arm (cooler cel tone `#CFD6E0`)
  drawCelTwoBoneLimb(
    ctx,
    sk.backShoulder,
    sk.backElbow,
    sk.backHand,
    sk.armShoulderR,
    sk.armElbowR,
    sk.armHandR,
    ow,
    CEL_PALETTE.backFill,
    CEL_PALETTE.backShadow,
    CEL_PALETTE.backHighlight,
    sk.facing,
  );

  // 4. Back-hand props (briefcase / phone)
  if (prop === "briefcase" || prop === "umbrella_briefcase") {
    drawBriefcase(ctx, sk.backHand, sk, "cel_outlined");
  }
  if (prop === "phone_distraction") {
    drawPhoneDistraction(ctx, sk.backHand, sk, opts.tSec, "cel_outlined");
  }

  // 5. Back leg & footwear cap
  drawCelFootwear(ctx, sk.backAnkle, sk.backHeel, sk.backToe, sk.footRadius, ow, true);
  drawCelTwoBoneLimb(
    ctx,
    sk.backHip,
    sk.backKnee,
    sk.backAnkle,
    sk.legHipR,
    sk.legKneeR,
    sk.legAnkleR,
    ow,
    CEL_PALETTE.backFill,
    CEL_PALETTE.backShadow,
    CEL_PALETTE.backHighlight,
    sk.facing,
  );

  // Bench seat plank behind front thigh & torso when sitting
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "cel_outlined", "seat");
  }

  // Heavy burden stone resting atop hunched back (behind front arm)
  if (prop === "burden_stone") {
    drawBurdenStone(ctx, sk, "cel_outlined");
  }

  // 6. Torso (2-segment seamless curved spine + short neck stub)
  drawCelTwoBoneLimb(
    ctx,
    sk.pelvis,
    sk.chest,
    sk.shoulder,
    sk.torsoPelvisR,
    sk.torsoChestR,
    sk.torsoShoulderR,
    ow,
    CEL_PALETTE.frontFill,
    CEL_PALETTE.frontShadow,
    CEL_PALETTE.frontHighlight,
    sk.facing,
  );

  // Subtle neck collar connector (keeps head gracefully seated on torso)
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    sk.shoulder,
    sk.torsoShoulderR * 0.56 + ow,
    sk.neckBase,
    sk.torsoShoulderR * 0.48 + ow,
  );
  ctx.fillStyle = INK_COLOR;
  ctx.fill();
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    sk.shoulder,
    sk.torsoShoulderR * 0.56,
    sk.neckBase,
    sk.torsoShoulderR * 0.48,
  );
  ctx.fillStyle = CEL_PALETTE.frontShadow;
  ctx.fill();

  // 7. Faceless Cel-Shaded Head (100% blank smooth oval — ZERO eyes/nose/mouth!)
  ctx.save();
  ctx.translate(sk.headCenter.x, sk.headCenter.y);
  ctx.rotate(sk.headAngleWorld);

  // Base fill
  ctx.beginPath();
  ctx.ellipse(0, 0, sk.headRx, sk.headRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = CEL_PALETTE.frontFill;
  ctx.fill();

  // Directional cel shading clipped cleanly inside head ellipse
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, sk.headRx, sk.headRy, 0, 0, Math.PI * 2);
  ctx.clip();

  // Cool crescent shadow on rear/lower side
  ctx.fillStyle = CEL_PALETTE.frontShadow;
  ctx.beginPath();
  ctx.ellipse(0, 0, sk.headRx * 1.05, sk.headRy * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lit primary dome shifted toward key light (front-upper)
  ctx.fillStyle = CEL_PALETTE.frontFill;
  ctx.beginPath();
  ctx.ellipse(
    sk.facing * sk.headRx * 0.24,
    -sk.headRy * 0.16,
    sk.headRx * 0.96,
    sk.headRy * 0.94,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Subtle specular rim highlight arc on front-upper temple
  ctx.beginPath();
  ctx.ellipse(
    sk.facing * sk.headRx * 0.46,
    -sk.headRy * 0.28,
    sk.headRx * 0.24,
    sk.headRy * 0.34,
    sk.facing * -0.25,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
  ctx.fill();
  ctx.restore();

  // Crisp outer ink outline around head
  ctx.beginPath();
  ctx.ellipse(0, 0, sk.headRx, sk.headRy, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();
  ctx.restore();

  // 8. Fitted Dome Kufi Cap
  drawKufiCap(ctx, sk, kufiColor, "cel_outlined");

  // 9. Front leg & footwear cap
  drawCelFootwear(ctx, sk.frontAnkle, sk.frontHeel, sk.frontToe, sk.footRadius, ow, false);
  drawCelTwoBoneLimb(
    ctx,
    sk.frontHip,
    sk.frontKnee,
    sk.frontAnkle,
    sk.legHipR,
    sk.legKneeR,
    sk.legAnkleR,
    ow,
    CEL_PALETTE.frontFill,
    CEL_PALETTE.frontShadow,
    CEL_PALETTE.frontHighlight,
    sk.facing,
  );

  // 10. Mid-layer held props (behind front hand grip)
  if (prop === "glowing_light") {
    drawGlowingLight(ctx, sk, opts.tSec, voice, "cel_outlined");
  }
  if (prop === "suitcase") {
    drawSuitcase(ctx, sk.frontHand, sk, "cel_outlined");
  }
  if (prop === "mushaf") {
    drawMushafAndRehal(
      ctx,
      sk,
      opts.tSec,
      voice,
      "cel_outlined",
      opts.action === "read_mushaf",
    );
  }
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "cel_outlined", "shaft");
  }

  // 11. Front arm & smooth rounded mitten hand
  drawCelTwoBoneLimb(
    ctx,
    sk.frontShoulder,
    sk.frontElbow,
    sk.frontHand,
    sk.armShoulderR,
    sk.armElbowR,
    sk.armHandR,
    ow,
    CEL_PALETTE.frontFill,
    CEL_PALETTE.frontShadow,
    CEL_PALETTE.frontHighlight,
    sk.facing,
  );

  // 12. Foreground props (domed burnt-orange umbrella canopy & glowing brass lantern)
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "cel_outlined", "canopy");
  }
  if (prop === "lantern") {
    drawLantern(ctx, sk.frontHand, sk, opts.tSec, voice, "cel_outlined");
  }
}

// ============================================================================
// PUBLIC EXPORTED API
// ============================================================================

/**
 * Draws a single 2D articulated faceless Sabr Stories stickman actor with exact ground-locking
 * to `opts.floorY`, procedural 60fps animation, Kufi cap, and cel-shaded props.
 */
export function drawSabr2DStickman(ctx: any, opts: Sabr2DActorDrawOptions): void {
  if (!ctx || !opts) return;
  const safeScale = Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  const safeOpts: Sabr2DActorDrawOptions = {
    ...opts,
    scale: safeScale,
    facing: opts.facing === -1 ? -1 : 1,
    tSec: Number.isFinite(opts.tSec) ? opts.tSec : 0,
    beatProgress01: clamp01(Number.isFinite(opts.beatProgress01) ? opts.beatProgress01 : 0),
    voiceEnergy: clamp01(Number.isFinite(opts.voiceEnergy ?? 0) ? (opts.voiceEnergy ?? 0) : 0),
  };

  const prop = resolveProp(safeOpts.action, safeOpts.prop);
  const kufiColor: Sabr2DKufiColor =
    safeOpts.kufiColor ?? (safeOpts.style === "cel_outlined" ? "gold" : "none");

  const pose = buildActionPose(
    safeOpts.action,
    safeOpts.tSec,
    safeOpts.beatProgress01,
    safeOpts.voiceEnergy ?? 0,
    safeOpts.walkCycle,
    safeOpts.leanOverride,
    prop,
  );
  const sk = computeWorldSkeleton(pose, safeOpts);

  ctx.save();
  try {
    if (safeOpts.style === "void_glow") {
      drawVoidGlowActor(ctx, sk, safeOpts, prop, kufiColor);
    } else {
      drawCelOutlinedActor(ctx, sk, safeOpts, prop, kufiColor);
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Draws a synchronized congregational Islamic prayer row (saff) of faceless Sabr Stories
 * stickmen standing in humble Qiyam or moving harmoniously through Salah (Ruku / Sujood).
 */
export function drawSabr2DPrayerRow(
  ctx: any,
  opts: {
    centerX: number;
    floorY: number;
    scale: number;
    tSec: number;
    style: Sabr2DRenderStyle;
    count?: number;
    action?: "stand_humble" | "salah_ruku_sujood";
    kufiColors?: Sabr2DKufiColor[];
  },
): void {
  if (!ctx || !opts) return;

  const count = clamp(Math.round(opts.count ?? 5), 1, 15);
  const scale = Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  const tSec = Number.isFinite(opts.tSec) ? opts.tSec : 0;
  const action = opts.action ?? "stand_humble";
  const defaultKufis: Sabr2DKufiColor[] =
    opts.style === "cel_outlined"
      ? ["gold", "teal", "emerald", "terracotta", "gold"]
      : ["none"];
  const kufiPalette =
    opts.kufiColors && opts.kufiColors.length > 0 ? opts.kufiColors : defaultKufis;

  // Shoulder-to-shoulder authentic saff spacing (generously spaced during ruku/sujood so heads never overlap)
  const spacing = (action === "salah_ruku_sujood" ? 192 : 104) * scale;
  const totalWidth = (count - 1) * spacing;
  const startX = opts.centerX - totalWidth * 0.5;

  // Continuous congregational mosque saff carpet strip along floorY
  ctx.save();
  const carpetHalfW = totalWidth * 0.5 + 110 * scale;
  const carpetH = 16 * scale;
  const topY = opts.floorY - carpetH * 0.55;
  const botY = opts.floorY + carpetH * 0.45;

  if (opts.style === "cel_outlined") {
    ctx.beginPath();
    ctx.moveTo(opts.centerX - carpetHalfW * 0.94, topY);
    ctx.lineTo(opts.centerX + carpetHalfW * 0.94, topY);
    ctx.lineTo(opts.centerX + carpetHalfW, botY);
    ctx.lineTo(opts.centerX - carpetHalfW, botY);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, topY, 0, botY);
    grad.addColorStop(0, "#1A6B49");
    grad.addColorStop(1, "#10452E");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.8, 2.4 * scale);
    ctx.stroke();

    // Golden saff alignment line running across the carpet
    ctx.beginPath();
    ctx.moveTo(opts.centerX - carpetHalfW * 0.91, topY + 4 * scale);
    ctx.lineTo(opts.centerX + carpetHalfW * 0.91, topY + 4 * scale);
    ctx.strokeStyle = "#E0B44E";
    ctx.lineWidth = Math.max(1.2, 2.0 * scale);
    ctx.stroke();
  } else {
    // Subtle luminous floor horizon line for void_glow congregation
    const lineGrad = ctx.createLinearGradient(
      opts.centerX - carpetHalfW,
      opts.floorY,
      opts.centerX + carpetHalfW,
      opts.floorY,
    );
    lineGrad.addColorStop(0, "rgba(255, 255, 255, 0.0)");
    lineGrad.addColorStop(0.2, "rgba(255, 255, 255, 0.22)");
    lineGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.34)");
    lineGrad.addColorStop(0.8, "rgba(255, 255, 255, 0.22)");
    lineGrad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = Math.max(1.0, 1.6 * scale);
    ctx.beginPath();
    ctx.moveTo(opts.centerX - carpetHalfW, opts.floorY);
    ctx.lineTo(opts.centerX + carpetHalfW, opts.floorY);
    ctx.stroke();
  }
  ctx.restore();

  // Shared slow prayer cycle (10s cycle) with subtle 0.04s organic congregational wave
  const baseBeat = (tSec % 10.0) / 10.0;
  // Deterministic subtle height variations per worshipper (zero randomness)
  const heightFactors = [0.96, 1.02, 1.0, 0.98, 1.03, 0.97, 1.01];

  // Draw from back-to-front (right-to-left or left-to-right; facing right so left overlaps nicely behind right)
  for (let i = 0; i < count; i++) {
    const x = startX + i * spacing;
    const hFactor = heightFactors[i % heightFactors.length];
    const phaseLag = i * 0.015;
    const localBeat = ((baseBeat - phaseLag) % 1 + 1) % 1;
    const kufiColor = kufiPalette[i % kufiPalette.length];

    drawSabr2DStickman(ctx, {
      x,
      floorY: opts.floorY,
      scale: scale * hFactor,
      facing: 1,
      tSec: tSec + i * 0.27,
      beatProgress01: localBeat,
      style: opts.style,
      action,
      prop: "none", // Shared congregation carpet already drawn underneath
      kufiColor,
      drawReflection: opts.style === "void_glow",
    });
  }
}
