/**
 * НУР ПАЗАР (nurpazar.com) — FILM-GRADE 2D CARTOON WALK RIG, 10 EVERYDAY WORLDS, MULTI-CAMERA FRAMING & 18 ACTIONS
 *
 * Engineered specifically for 1080×1920 @ 60fps commercial story ads:
 *   1. 100% ZERO-SLIP ANIMATED-FILM WALK CYCLE ACROSS ALL SCENES (Richard Williams' Contact → Down → Passing → Up):
 *      - Analytical 2-bone Inverse Kinematics stance locking with 2-segment metatarsal-hinged footwear:
 *        during push-off (`u = 0.64..1.00`), the front toe-box stays flat on the floor while the heel
 *        peels smoothly upward around the ball of the foot!
 *      - Strict scene camera physics:
 *        * Stationary-camera indoor/patio rooms (`cameraWorldX = 0`) move the walking character across
 *          the room at exact 1:1 `worldWalkPx` stride (0.00 px moonwalking on parquet/tile planks!).
 *        * Outdoor/corridor tracking scenes scroll foreground pavement tiles & curbs at exact 1:1
 *          `cameraWorldX` (0.00 px foot slip on sidewalks!).
 *      - Zero hard mid-shot walk-to-stand teleports and zero slow-motion `progress01`-scaled cadence:
 *        every walk runs at crisp real-time film cadence (`1.84–2.04 steps/sec`) with 2.5D chest counter-twist.
 *   2. 10 VIBRANT CEL-SHADED EVERYDAY ENVIRONMENTS + 4 CINEMA CAMERA FRAMINGS + 18 DISTINCT ACTIONS:
 *      - Wide establishing, medium knee-up, close-up wrist/prop, and dynamic tracking camera angles.
 *      - Rich everyday activities: café espresso sipping, laptop office desk work, car key-fob unlock,
 *        rainy umbrella stroll, wristwatch rush check, unrolling velvet rug, carrying boutique bag,
 *        close-up 6ml roll-on wrist glide, and 2-character friend/colleague interactions!
 *   3. 100% SALAFI HALAL GUARDRAILS:
 *      - Faceless minimalist male characters ONLY (0 eyes, 0 eyebrows, 0 nose, 0 mouth, 0 ears,
 *        0 separated fingers, 0 women).
 *      - Zero sacred symbols/mosques/calligraphy mixed into commercial advertising.
 */

export type NurCinemaSceneId =
  | "hallway_mirror_morning"
  | "sunny_boulevard_walk"
  | "cozy_parquet_living_room"
  | "elevator_office_lobby"
  | "park_avenue_breeze"
  | "boutique_gift_lounge"
  | "modern_cafe_terrace"
  | "home_office_desk"
  | "parked_car_street"
  | "rainy_city_umbrella";

export type NurCinemaActionId =
  | "film_walk_brisk"
  | "film_walk_carrying_bag"
  | "check_watch_late_walk"
  | "rain_umbrella_stroll"
  | "spray_puff_cough"
  | "walk_sniff_wrist_question"
  | "sniff_wrist_vanished_closeup"
  | "rug_slip_whoa"
  | "unroll_velvet_rug_smooth"
  | "rug_solid_step_check"
  | "gift_bubbles_eureka"
  | "heavy_pocket_brick_vs_mini"
  | "apply_rollon_wrist_closeup"
  | "apply_rollon_golden_aura"
  | "sip_coffee_cafe_table"
  | "type_laptop_desk_refresh"
  | "car_unlock_pocket_rollon"
  | "colleague_greet_compliment"
  | "hand_over_gift_box_friend";

export type NurCameraFramingId =
  | "wide_establishing"
  | "medium_knee_up"
  | "closeup_wrist_prop"
  | "dynamic_tracking";

export type NurOutfitPaletteId =
  | "espresso_gold"
  | "navy_sand"
  | "olive_cream"
  | "charcoal_amber"
  | "terracotta_slate";

export interface NurCinemaShotPlan {
  shotIndex: number;
  startSec: number;
  endSec: number;
  sceneId: NurCinemaSceneId;
  actionId: NurCinemaActionId;
  framing?: NurCameraFramingId;
  outfitId: NurOutfitPaletteId;
  friendOutfitId?: NurOutfitPaletteId;
  hasKufi: boolean;
  cameraZoomStart: number;
  cameraZoomEnd: number;
  gagBadgeBg?: string;
}

interface Vec2 {
  x: number;
  y: number;
}

const W = 1080;
const H = 1920;
const INK = "#12151C";

// Anatomical proportions (in unscaled character units; scale=1.28 -> ~460px tall hero)
const HEAD_RX = 23.5;
const HEAD_RY = 25.5;
const NECK_LEN = 29.0;
const LOWER_SPINE = 50.0;
const UPPER_SPINE = 54.0;
const THIGH_LEN = 86.0;
const SHIN_LEN = 84.0; // Total leg = 170px
// Arm roots sit INSIDE the jacket (well below the neck line) so sleeves never sprout from the chin/neck.
const SHOULDER_DROP = 20.0;
const UPPER_ARM_LEN = 62.0;
const FOREARM_LEN = 58.0;
const SHOE_HEEL_BACK = 11.0;
const SHOE_BALL_FWD = 22.0;
const SHOE_TOE_TIP = 33.0;
const SHOE_SOLE_H = 11.0;

// Exact single-step ground stride in unscaled local coordinates (never exceeds natural leg reach!)
export const STEP_STRIDE_LOCAL = 104.0;
export const DEFAULT_STEP_HZ = 1.86; // ~112 BPM crisp animated-film walking cadence

const STATIONARY_ROOM_SCENES: ReadonlySet<NurCinemaSceneId> = new Set<NurCinemaSceneId>([
  "hallway_mirror_morning",
  "cozy_parquet_living_room",
  "boutique_gift_lounge",
  "modern_cafe_terrace",
  "home_office_desk",
]);

export function isNurStationaryRoomScene(sceneId: NurCinemaSceneId): boolean {
  return STATIONARY_ROOM_SCENES.has(sceneId);
}

interface OutfitColors {
  jacketMain: string;
  jacketShadow: string;
  jacketLapel: string;
  shirtInner: string;
  trouserFront: string;
  trouserFrontShadow: string;
  trouserBack: string;
  shoeMain: string;
  shoeBack: string;
  shoeSole: string;
  headFill: string;
  headShadow: string;
  kufiMain: string;
  kufiBand: string;
}

const OUTFIT_PALETTES: Record<NurOutfitPaletteId, OutfitColors> = {
  espresso_gold: {
    jacketMain: "#3D2B1F",
    jacketShadow: "#281B13",
    jacketLapel: "#C89D5C",
    shirtInner: "#F5EFE6",
    trouserFront: "#D8CCB8",
    trouserFrontShadow: "#BDAE96",
    trouserBack: "#A3937B",
    shoeMain: "#2B211A",
    shoeBack: "#1D1611",
    shoeSole: "#F2EAE0",
    headFill: "#F2ECE4",
    headShadow: "#D5C9BA",
    kufiMain: "#C59B5F",
    kufiBand: "#8E6B38",
  },
  navy_sand: {
    jacketMain: "#243754",
    jacketShadow: "#172438",
    jacketLapel: "#365078",
    shirtInner: "#F7F4EE",
    trouserFront: "#DFD3BE",
    trouserFrontShadow: "#C5B69C",
    trouserBack: "#AA9B81",
    shoeMain: "#2C3545",
    shoeBack: "#1E2430",
    shoeSole: "#F5F2EC",
    headFill: "#F2EFE9",
    headShadow: "#D4CEC3",
    kufiMain: "#2E476B",
    kufiBand: "#D4A762",
  },
  olive_cream: {
    jacketMain: "#3A4F41",
    jacketShadow: "#26362B",
    jacketLapel: "#506B59",
    shirtInner: "#FAF6EE",
    trouserFront: "#343B46",
    trouserFrontShadow: "#252B34",
    trouserBack: "#1E232B",
    shoeMain: "#8C623E",
    shoeBack: "#6B492D",
    shoeSole: "#F4EFE6",
    headFill: "#F3EFE8",
    headShadow: "#D6CFC3",
    kufiMain: "#466150",
    kufiBand: "#CFA35F",
  },
  charcoal_amber: {
    jacketMain: "#2F343D",
    jacketShadow: "#1F232A",
    jacketLapel: "#D49B4B",
    shirtInner: "#F6F1E7",
    trouserFront: "#C7CED8",
    trouserFrontShadow: "#AAB3C0",
    trouserBack: "#8E98A7",
    shoeMain: "#23272E",
    shoeBack: "#181B20",
    shoeSole: "#F5F3EE",
    headFill: "#F3F1ED",
    headShadow: "#D3D0C8",
    kufiMain: "#D19B4C",
    kufiBand: "#966B2B",
  },
  terracotta_slate: {
    jacketMain: "#8F4A32",
    jacketShadow: "#693421",
    jacketLapel: "#B06145",
    shirtInner: "#FAF4EC",
    trouserFront: "#35404F",
    trouserFrontShadow: "#262E3A",
    trouserBack: "#1D242E",
    shoeMain: "#382921",
    shoeBack: "#261B16",
    shoeSole: "#F3ECE2",
    headFill: "#F4EFE8",
    headShadow: "#D6CCC0",
    kufiMain: "#A3583D",
    kufiBand: "#DFB36C",
  },
};

const OUTFIT_IDS: readonly NurOutfitPaletteId[] = [
  "espresso_gold",
  "navy_sand",
  "olive_cream",
  "charcoal_amber",
  "terracotta_slate",
];

function pickContrastOutfit(primary: NurOutfitPaletteId): NurOutfitPaletteId {
  const idx = OUTFIT_IDS.indexOf(primary);
  return OUTFIT_IDS[(Math.max(0, idx) + 2) % OUTFIT_IDS.length];
}

// ============================================================================
// MATH & GEOMETRY UTILITIES
// ============================================================================

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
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

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function roundedRectPath(ctx: any, x: number, y: number, w: number, h: number, r: number): void {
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

function appendTaperedCapsule(ctx: any, a: Vec2, ra: number, b: Vec2, rb: number): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.5 || dist <= Math.abs(ra - rb) + 0.05) {
    const r = Math.max(ra, rb);
    ctx.moveTo(a.x + r, a.y);
    ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }
  const base = Math.atan2(dy, dx);
  const phi = Math.acos(clamp((ra - rb) / dist, -0.999, 0.999));
  const a1 = base + phi;
  const a2 = base - phi;
  ctx.moveTo(a.x + Math.cos(a1) * ra, a.y + Math.sin(a1) * ra);
  ctx.arc(a.x, a.y, ra, a1, a2, false);
  ctx.lineTo(b.x + Math.cos(a2) * rb, b.y + Math.sin(a2) * rb);
  ctx.arc(b.x, b.y, rb, a2, a1, false);
  ctx.closePath();
}

/**
 * Analytical 2-bone Inverse Kinematics solver in 2D (+x forward, +y down).
 * `bendDir = +1` bends knee forward (+x); `bendDir = -1` bends elbow backward (-x).
 */
export function solveCinemaTwoBoneIK(
  root: Vec2,
  target: Vec2,
  len1: number,
  len2: number,
  bendDir: 1 | -1,
): { mid: Vec2; end: Vec2 } {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const maxReach = (len1 + len2) * 0.994;
  const minReach = Math.abs(len1 - len2) + 1.0;
  const dist = clamp(rawDist, minReach, maxReach);

  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
  const angleA = Math.acos(cosA);
  let jointAngle = baseAngle - bendDir * angleA;

  let mid: Vec2 = {
    x: root.x + Math.cos(jointAngle) * len1,
    y: root.y + Math.sin(jointAngle) * len1,
  };

  // ANATOMICAL ARM GUARD (arms use bendDir = -1; legs use +1 and are untouched):
  // Guarantees zero inverted forward-sticking elbows (`u × f <= 0` always — NEVER Solution B `baseAngle - angleA`),
  // zero horizontal behind-the-back chicken-wings, exact hand lock for forward targets, and C1-smooth 2.5D
  // Z-foreshortening when a hand rests close to the chest/heart/belly/waist/hip.
  if (bendDir === -1) {
    const MIN_UPPER_ANGLE = -1.15; // -66° (raised high forward-up)
    const MAX_UPPER_ANGLE = 1.80;  // +103° (hanging down to 13° slightly behind vertical)
    const MAX_BACK_SWING = Math.PI * 0.5 + 0.52; // +120° max natural walking back-swing
    const restTarget: Vec2 = { x: root.x + 3.5, y: root.y + (len1 + len2) * 0.985 };

    const behindX = smoothstep(-dx / 18);
    const upperY = 1 - smoothstep((dy - 44) / 28);
    const restBlend = behindX * upperY;
    const arcFwd = Math.sin(restBlend * Math.PI) * 36;
    const tx = lerp(target.x, restTarget.x, restBlend) + arcFwd;
    const ty = lerp(target.y, restTarget.y, restBlend);

    const tdx = tx - root.x;
    const tdy = ty - root.y;
    const tRawDist = Math.hypot(tdx, tdy);

    if (tRawDist < 1e-4) {
      return {
        mid: {
          x: root.x + Math.cos(MAX_UPPER_ANGLE) * (len1 * 0.84),
          y: root.y + Math.sin(MAX_UPPER_ANGLE) * (len1 * 0.84),
        },
        end: { x: root.x, y: root.y },
      };
    }

    const tDist = clamp(tRawDist, minReach, maxReach);
    const clampedEnd: Vec2 =
      tRawDist > maxReach
        ? { x: root.x + (tdx / tRawDist) * maxReach, y: root.y + (tdy / tRawDist) * maxReach }
        : { x: tx, y: ty };

    const tBaseAngle = Math.atan2(tdy, tdx);
    const tCosA = clamp((len1 * len1 + tDist * tDist - len2 * len2) / (2 * len1 * tDist), -1, 1);
    const tAngleA = Math.acos(tCosA);
    const unwrappedA = tBaseAngle + tAngleA; // ONLY Solution A (strictly forward-flexing elbow)

    if (unwrappedA >= MIN_UPPER_ANGLE && unwrappedA <= MAX_UPPER_ANGLE) {
      const closeFaceTuck =
        smoothstep((len1 * 0.82 - tDist) / (len1 * 0.42)) *
        smoothstep((0.75 - unwrappedA) / 0.75) *
        smoothstep((tRawDist - minReach) / 10);
      if (closeFaceTuck > 1e-4) {
        const L1Min = Math.max(len1 * 0.74, len2 - tDist + 1.0);
        const L1Eff = lerp(len1, Math.min(len1, L1Min), closeFaceTuck);
        const cosAEff = clamp((L1Eff * L1Eff + tDist * tDist - len2 * len2) / (2 * L1Eff * tDist), -1, 1);
        const aEff = Math.min(MAX_UPPER_ANGLE, tBaseAngle + Math.acos(cosAEff));
        return {
          mid: {
            x: root.x + Math.cos(aEff) * L1Eff,
            y: root.y + Math.sin(aEff) * L1Eff,
          },
          end: clampedEnd,
        };
      }
      const nearScale = tRawDist < minReach ? lerp(0.84, 1.0, tRawDist / minReach) : 1.0;
      const L1 = len1 * nearScale;
      return {
        mid: {
          x: root.x + Math.cos(unwrappedA) * L1,
          y: root.y + Math.sin(unwrappedA) * L1,
        },
        end: clampedEnd,
      };
    }

    if (unwrappedA > MAX_UPPER_ANGLE) {
      const excess = unwrappedA - MAX_UPPER_ANGLE;
      const tFore = smoothstep(excess / 0.55);
      const targetScale = clamp(0.80 + (tDist / maxReach) * 0.20, 0.80, 1.0);
      const L1Boundary = len1 * lerp(1.0, targetScale, tFore);

      if (tBaseAngle <= MAX_UPPER_ANGLE) {
        return {
          mid: {
            x: root.x + Math.cos(MAX_UPPER_ANGLE) * L1Boundary,
            y: root.y + Math.sin(MAX_UPPER_ANGLE) * L1Boundary,
          },
          end: clampedEnd,
        };
      }

      const backExcess = tBaseAngle - MAX_UPPER_ANGLE;
      const w = smoothstep(backExcess / 0.22);
      const backSwingA = clamp(tBaseAngle, MAX_UPPER_ANGLE, MAX_BACK_SWING);
      const flex = 0.14 * w;
      const upperA = Math.min(backSwingA + flex * 0.55, MAX_BACK_SWING + 0.06);
      const foreA = upperA - flex;
      const safeL1Start = Math.min(L1Boundary, Math.max(len1 * 0.78, tDist * 0.65));
      const L1 = lerp(safeL1Start, len1, w);
      const L2 = lerp(clamp(tDist - safeL1Start, len2 * 0.35, len2), len2, w);
      const bMid: Vec2 = {
        x: root.x + Math.cos(upperA) * L1,
        y: root.y + Math.sin(upperA) * L1,
      };
      const bEnd: Vec2 = {
        x: bMid.x + Math.cos(foreA) * L2,
        y: bMid.y + Math.sin(foreA) * L2,
      };
      return { mid: bMid, end: bEnd };
    }

    const highMid: Vec2 = {
      x: root.x + Math.cos(MIN_UPPER_ANGLE) * len1,
      y: root.y + Math.sin(MIN_UPPER_ANGLE) * len1,
    };
    const fx = clampedEnd.x - highMid.x;
    const fy = clampedEnd.y - highMid.y;
    const fDist = Math.hypot(fx, fy);
    let highEnd = clampedEnd;
    if (fDist > len2 && fDist > 1e-4) {
      const fAng = Math.atan2(fy, fx);
      highEnd = { x: highMid.x + Math.cos(fAng) * len2, y: highMid.y + Math.sin(fAng) * len2 };
    }
    const ux = highMid.x - root.x;
    const uy = highMid.y - root.y;
    if (ux * (highEnd.y - highMid.y) - uy * (highEnd.x - highMid.x) > 0) {
      const foreA = MIN_UPPER_ANGLE - 0.12;
      const fLen = Math.min(len2, Math.max(fDist, len2 * 0.7));
      highEnd = { x: highMid.x + Math.cos(foreA) * fLen, y: highMid.y + Math.sin(foreA) * fLen };
    }
    return { mid: highMid, end: highEnd };
  }
  const end: Vec2 =
    rawDist > maxReach && rawDist > 1e-4
      ? { x: root.x + (dx / rawDist) * maxReach, y: root.y + (dy / rawDist) * maxReach }
      : { x: target.x, y: target.y };

  return { mid, end };
}

// ============================================================================
// BIOMECHANICAL ZERO-SLIP FILM WALK CYCLE SOLVER
// ============================================================================

export interface SolvedFootState {
  ankle: Vec2;
  heel: Vec2;
  ball: Vec2;
  toe: Vec2;
  pitchRad: number; // - = heel strike (toes up), 0 = flat plant, + = heel lift (push-off on ball)
  isPlanted: boolean;
  groundPinX: number; // Exact local walk-space ground contact X
}

export interface SolvedCinemaRig {
  pelvis: Vec2;
  chest: Vec2;
  shoulder: Vec2;
  neck: Vec2;
  head: Vec2;
  headPitch: number;
  backHip: Vec2;
  backKnee: Vec2;
  backFoot: SolvedFootState;
  frontHip: Vec2;
  frontKnee: Vec2;
  frontFoot: SolvedFootState;
  backShoulder: Vec2;
  backElbow: Vec2;
  backHand: Vec2;
  frontShoulder: Vec2;
  frontElbow: Vec2;
  frontHand: Vec2;
  coatTailSwing: number;
  chestTwist: number;
  facing: 1 | -1;
  walkDistanceWorldPx: number;
}

/**
 * Given a foot's ground reference point `groundBallX` (where flat ball rests on y=0) and `liftY` (>=0 up),
 * computes exact ankle, heel, ball, and toe positions respecting rolling heel-strike & ball push-off pivots!
 */
function buildRollingFootFromGroundContact(
  groundBallX: number,
  liftY: number,
  pitchRad: number,
): SolvedFootState {
  const heelDistFromBall = SHOE_BALL_FWD + SHOE_HEEL_BACK; // 33px behind ball
  const toeDistFromBall = SHOE_TOE_TIP - SHOE_BALL_FWD; // 11px ahead of ball

  let ball: Vec2;
  let heel: Vec2;
  let toe: Vec2;

  if (pitchRad < -0.001) {
    // HEEL-STRIKE PIVOT: Heel is the lowest/pivot contact at (groundBallX - heelDistFromBall, -liftY),
    // sole rotates UP counter-clockwise around the heel!
    const a = pitchRad; // negative -> lifts ball & toe UP (-y)
    const pivotHeel: Vec2 = { x: groundBallX - heelDistFromBall, y: -liftY };
    heel = pivotHeel;
    ball = {
      x: pivotHeel.x + Math.cos(a) * heelDistFromBall,
      y: pivotHeel.y + Math.sin(a) * heelDistFromBall,
    };
    toe = {
      x: pivotHeel.x + Math.cos(a) * (heelDistFromBall + toeDistFromBall),
      y: pivotHeel.y + Math.sin(a) * (heelDistFromBall + toeDistFromBall),
    };
  } else if (pitchRad > 0.001) {
    // PUSH-OFF BALL PIVOT: Ball stays 100% pinned at (groundBallX, -liftY),
    // heel peels upward around the ball while toes stay FLAT on the floor when liftY == 0!
    const a = pitchRad; // positive -> heel lifts UP (-y)!
    ball = { x: groundBallX, y: -liftY };
    heel = {
      x: ball.x - Math.cos(a) * heelDistFromBall,
      y: ball.y - Math.sin(a) * heelDistFromBall,
    };
    const toeDrop = liftY > 2 ? Math.sin(a * 0.48) * toeDistFromBall : 0;
    toe = {
      x: ball.x + Math.cos(liftY > 2 ? a * 0.48 : 0) * toeDistFromBall,
      y: Math.min(0, ball.y + toeDrop),
    };
  } else {
    // FLAT PLANTED STANCE: 100% flush with y = -liftY
    ball = { x: groundBallX, y: -liftY };
    heel = { x: groundBallX - heelDistFromBall, y: -liftY };
    toe = { x: groundBallX + toeDistFromBall, y: -liftY };
  }

  const segLen = Math.max(1e-4, Math.hypot(ball.x - heel.x, ball.y - heel.y));
  const ux = (ball.x - heel.x) / segLen;
  const uy = (ball.y - heel.y) / segLen;
  const ankleAlong = SHOE_HEEL_BACK;
  const ankle: Vec2 = {
    x: heel.x + ux * ankleAlong + uy * SHOE_SOLE_H,
    y: heel.y + uy * ankleAlong - ux * SHOE_SOLE_H,
  };

  return {
    ankle,
    heel,
    ball,
    toe,
    pitchRad,
    isPlanted: liftY < 0.5,
    groundPinX: groundBallX,
  };
}

export type WalkCarryMode =
  | "none"
  | "rollon_glow"
  | "shopping_bag"
  | "check_watch"
  | "umbrella";

/**
 * Solves a 100% zero-slip Richard Williams 4-pose animated film walk cycle at continuous step time `tau`
 * (`tau = tSec * stepHz`, so each integer increment `k -> k+1` is one exact planted step of `STEP_STRIDE_LOCAL`).
 */
export function solveZeroSlipFilmWalkLocal(params: {
  tau: number;
  voiceEnergy?: number;
  carryMode?: WalkCarryMode;
}): {
  pelvisLocalX: number;
  rigLocal: Omit<SolvedCinemaRig, "walkDistanceWorldPx" | "facing">;
} {
  const tau = Math.max(0, params.tau);
  const k = Math.floor(tau);
  const u = tau - k; // [0..1) progress within current single step
  const frontIsStance = k % 2 === 0;

  // 1. Stance foot is LOCKED to fixed walk-space coordinate `k * S` (0.000px slip!)
  const stanceBallX = k * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  let stancePitch = 0;
  if (u < 0.16) {
    // Contact heel-strike (-0.34 rad) slapping smoothly flat by u=0.16 (Down)
    stancePitch = lerp(-0.34, 0, smoothstep(u / 0.16));
  } else if (u < 0.64) {
    // Rock-solid flat plant through Down & Passing
    stancePitch = 0;
  } else {
    // Smooth metatarsal heel peel onto ball of foot for Up push-off (+0.52 rad at u=1.0)
    stancePitch = lerp(0, 0.52, smoothstep((u - 0.64) / 0.36));
  }
  const stanceFoot = buildRollingFootFromGroundContact(stanceBallX, 0, stancePitch);

  // 2. Swing foot travels through air from previous step `(k-1)*S` to next step `(k+1)*S`
  const prevBallX = (k - 1) * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  const nextBallX = (k + 1) * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  const swingAdvance = smootherstep(u);
  const swingBallX = lerp(prevBallX, nextBallX, swingAdvance);

  // Asymmetric animated-film swing clearance curve: crisp knee lift peaking at u=0.45 (32px clearance)
  // (peak shifted later: u^1.25 keeps the trailing leg long during toe-off instead of a deep hamstring-curl knee)
  const liftBell = Math.sin(Math.pow(clamp01(u), 1.25) * Math.PI);
  const swingLiftY = Math.pow(Math.max(0, liftBell), 1.15) * 32.0;

  let swingPitch = 0;
  if (u < 0.42) {
    // Trailing toe overlap after push-off (+0.52 -> +0.24 rad)
    swingPitch = lerp(0.52, 0.24, smoothstep(u / 0.42));
  } else {
    // Foot swings forward & flexes toes UP into crisp heel-strike (-0.34 rad at u=1.0)
    swingPitch = lerp(0.24, -0.34, smoothstep((u - 0.42) / 0.58));
  }
  const swingFoot = buildRollingFootFromGroundContact(swingBallX, swingLiftY, swingPitch);

  // 3. Pelvis trajectory: smooth horizontal advance + Richard Williams Contact -> Down -> Passing -> Up vertical bounce!
  const pelvisWalkX = (k - 0.46 + u + 0.022 * Math.sin(u * Math.PI * 2)) * STEP_STRIDE_LOCAL;

  // Highest point is at PASSING (u≈0.5, stance leg nearly straight under the hip) — like a real walker —
  // so the stance knee is not stuck in a permanent deep bend (that looked like a crouched, stiff walk).
  let pelvisY = -170.5;
  if (u < 0.22) {
    pelvisY = lerp(-170.5, -161.5, Math.sin((u / 0.22) * (Math.PI * 0.5)));
  } else if (u < 0.52) {
    pelvisY = lerp(-161.5, -177.5, smoothstep((u - 0.22) / 0.30));
  } else if (u < 0.62) {
    pelvisY = -177.5;
  } else {
    pelvisY = lerp(-177.5, -170.5, smoothstep((u - 0.62) / 0.38));
  }

  const frontFootRaw = frontIsStance ? stanceFoot : swingFoot;
  const backFootRaw = frontIsStance ? swingFoot : stanceFoot;

  const shiftFoot = (f: SolvedFootState): SolvedFootState => ({
    ...f,
    ankle: { x: f.ankle.x - pelvisWalkX, y: f.ankle.y },
    heel: { x: f.heel.x - pelvisWalkX, y: f.heel.y },
    ball: { x: f.ball.x - pelvisWalkX, y: f.ball.y },
    toe: { x: f.toe.x - pelvisWalkX, y: f.toe.y },
    groundPinX: f.groundPinX,
  });

  const frontFoot = shiftFoot(frontFootRaw);
  const backFoot = shiftFoot(backFootRaw);
  const pelvis: Vec2 = { x: 0, y: pelvisY };

  // 4. Exact 2-bone IK knees (always bending naturally forward: bendDir = +1)
  const backHip: Vec2 = { x: pelvis.x - 3.8, y: pelvis.y };
  const frontHip: Vec2 = { x: pelvis.x + 3.8, y: pelvis.y };
  const backLegIK = solveCinemaTwoBoneIK(backHip, backFoot.ankle, THIGH_LEN, SHIN_LEN, 1);
  const frontLegIK = solveCinemaTwoBoneIK(frontHip, frontFoot.ankle, THIGH_LEN, SHIN_LEN, 1);

  // 5. Spine, 2.5D Chest Counter-Twist & Head Overlap
  const carry = params.carryMode || "none";
  const hurryBoost = carry === "check_watch" ? 0.035 : 0;
  const stepWave2 = Math.sin((u - 0.18) * Math.PI * 2);
  const lowerSpineAngle = 0.05 + hurryBoost + stepWave2 * 0.020;
  const upperSpineAngle = 0.075 + hurryBoost + stepWave2 * 0.028;
  const chest: Vec2 = {
    x: pelvis.x + Math.sin(lowerSpineAngle) * LOWER_SPINE,
    y: pelvis.y - Math.cos(lowerSpineAngle) * LOWER_SPINE,
  };
  const shoulder: Vec2 = {
    x: chest.x + Math.sin(upperSpineAngle) * UPPER_SPINE,
    y: chest.y - Math.cos(upperSpineAngle) * UPPER_SPINE,
  };
  const watchHeadNod = carry === "check_watch" ? 0.24 : 0.02;
  const headPitch =
    watchHeadNod -
    Math.sin((u - 0.32) * Math.PI * 2) * 0.035 +
    (params.voiceEnergy || 0) * 0.025;
  const neckAngle = lerp(upperSpineAngle, headPitch, 0.5);
  const neck: Vec2 = {
    x: shoulder.x + Math.sin(neckAngle) * 11,
    y: shoulder.y - Math.cos(neckAngle) * 11,
  };
  const head: Vec2 = {
    x: shoulder.x + Math.sin(neckAngle) * NECK_LEN,
    y: shoulder.y - Math.cos(neckAngle) * NECK_LEN,
  };

  // 6. Opposite-phase Pendulum Arms with Forearm Follow-Through Lag & 2.5D Shoulder Stagger!
  const fullCyclePhase = ((k % 2) + u) * Math.PI;
  const armWave = -Math.cos(fullCyclePhase - 0.14);
  const forearmLagWave = -Math.cos(fullCyclePhase - 0.46);
  const chestTwist = armWave; // [-1..1] drives 2.5D lapel & shoulder counter-rotation!

  const shoulderSpread = 4.5 + armWave * 3.2;
  const backShoulder: Vec2 = { x: shoulder.x - shoulderSpread, y: shoulder.y + SHOULDER_DROP };
  const frontShoulder: Vec2 = { x: shoulder.x + shoulderSpread, y: shoulder.y + SHOULDER_DROP };

  // Natural arm swing: shoulder swing ±~25° and ONLY a gentle elbow flex (max ~35° forward) —
  // never a rigid 90° forearm sticking straight out while walking.
  // Elbow flexion grows when the arm swings FORWARD (like a real walker) and relaxes (~9°) when it swings back.
  const backUpperA = -armWave * 0.48 + 0.05;
  const backForeA = backUpperA + 0.16 + Math.max(0, -armWave) * 0.30 + Math.max(0, -forearmLagWave) * 0.12;

  let frontUpperA = armWave * 0.48 + 0.05;
  let frontForeA = frontUpperA + 0.16 + Math.max(0, armWave) * 0.30 + Math.max(0, forearmLagWave) * 0.12;

  const fkLimb = (orig: Vec2, a1: number, l1: number, a2: number, l2: number) => {
    const mid = { x: orig.x + Math.sin(a1) * l1, y: orig.y + Math.cos(a1) * l1 };
    const end = { x: mid.x + Math.sin(a2) * l2, y: mid.y + Math.cos(a2) * l2 };
    return { mid, end };
  };

  const backArm = fkLimb(backShoulder, backUpperA, UPPER_ARM_LEN, backForeA, FOREARM_LEN);
  let frontArm: { mid: Vec2; end: Vec2 };

  if (carry === "shopping_bag") {
    frontUpperA = 0.12 + armWave * 0.11;
    frontForeA = 0.28 + forearmLagWave * 0.09;
    frontArm = fkLimb(frontShoulder, frontUpperA, UPPER_ARM_LEN, frontForeA, FOREARM_LEN);
  } else if (carry === "rollon_glow") {
    frontUpperA = 0.26 + armWave * 0.08;
    frontForeA = 0.80 + forearmLagWave * 0.08;
    frontArm = fkLimb(frontShoulder, frontUpperA, UPPER_ARM_LEN, frontForeA, FOREARM_LEN);
  } else if (carry === "check_watch") {
    frontArm = solveCinemaTwoBoneIK(
      frontShoulder,
      // Relaxed ~100° elbow, forearm raised forward so the wristwatch is readable (not a crushed, folded arm)
      { x: frontShoulder.x + 52, y: frontShoulder.y + 34 + Math.sin(u * Math.PI * 2) * 2.5 },
      UPPER_ARM_LEN,
      FOREARM_LEN,
      -1,
    );
  } else if (carry === "umbrella") {
    frontArm = solveCinemaTwoBoneIK(
      frontShoulder,
      // Umbrella handle gripped at belly height with a comfortable ~110° elbow
      { x: frontShoulder.x + 50, y: frontShoulder.y + 38 + Math.sin(u * Math.PI * 2) * 2.0 },
      UPPER_ARM_LEN,
      FOREARM_LEN,
      -1,
    );
  } else {
    frontArm = fkLimb(frontShoulder, frontUpperA, UPPER_ARM_LEN, frontForeA, FOREARM_LEN);
  }

  const coatTailSwing = 0.14 + Math.sin((u - 0.28) * Math.PI * 2) * 0.11;

  return {
    pelvisLocalX: pelvisWalkX,
    rigLocal: {
      pelvis,
      chest,
      shoulder,
      neck,
      head,
      headPitch,
      backHip,
      backKnee: backLegIK.mid,
      backFoot: { ...backFoot, ankle: backLegIK.end },
      frontHip,
      frontKnee: frontLegIK.mid,
      frontFoot: { ...frontFoot, ankle: frontLegIK.end },
      backShoulder,
      backElbow: backArm.mid,
      backHand: backArm.end,
      frontShoulder,
      frontElbow: frontArm.mid,
      frontHand: frontArm.end,
      coatTailSwing,
      chestTwist,
    },
  };
}

/**
 * Solves stationary, seated, prop-interaction & physical-comedy acting poses
 * with C1-continuous motion and ZERO mid-shot coordinate jumps!
 */
function solveActingPoseLocal(params: {
  actionId: Exclude<
    NurCinemaActionId,
    | "film_walk_brisk"
    | "film_walk_carrying_bag"
    | "check_watch_late_walk"
    | "rain_umbrella_stroll"
  >;
  localSec: number;
  progress01: number;
  voiceEnergy: number;
}): {
  offsetX: number;
  rigLocal: Omit<SolvedCinemaRig, "walkDistanceWorldPx" | "facing">;
} {
  const { actionId, localSec: t, progress01: p, voiceEnergy } = params;
  const breath = Math.sin(t * 2.4);

  const buildFromTargets = (cfg: {
    offsetX?: number;
    pelvisY?: number;
    lowerSpine?: number;
    upperSpine?: number;
    headPitch?: number;
    backFootX: number;
    backLiftY?: number;
    backPitch?: number;
    frontFootX: number;
    frontLiftY?: number;
    frontPitch?: number;
    backArmAngles?: [number, number];
    frontArmAngles?: [number, number];
    backHandIK?: Vec2;
    frontHandIK?: Vec2;
    coatSwing?: number;
    chestTwist?: number;
  }) => {
    const rawPelvisY = (cfg.pelvisY ?? -175) + breath * 1.1;
    const backFoot = buildRollingFootFromGroundContact(
      cfg.backFootX,
      cfg.backLiftY ?? 0,
      cfg.backPitch ?? 0,
    );
    const frontFoot = buildRollingFootFromGroundContact(
      cfg.frontFootX,
      cfg.frontLiftY ?? 0,
      cfg.frontPitch ?? 0,
    );
    // Keep planted standing pelvis strictly within anatomical 2-bone leg reach so ankles never detach from shoes
    const maxSafeLegReach = (THIGH_LEN + SHIN_LEN) * 0.990; // 168.3 < 168.98 IK clamp
    let safePelvisY = rawPelvisY;
    if ((cfg.backLiftY ?? 0) < 0.5 && (cfg.frontLiftY ?? 0) < 0.5) {
      const bDx = Math.abs(backFoot.ankle.x - -4);
      const fDx = Math.abs(frontFoot.ankle.x - 4);
      const maxMinY = Math.max(
        backFoot.ankle.y - Math.sqrt(Math.max(100 * 100, maxSafeLegReach * maxSafeLegReach - bDx * bDx)),
        frontFoot.ankle.y - Math.sqrt(Math.max(100 * 100, maxSafeLegReach * maxSafeLegReach - fDx * fDx)),
      );
      if (safePelvisY < maxMinY) safePelvisY = maxMinY;
    }
    const pelvis: Vec2 = { x: 0, y: safePelvisY };
    const backHip: Vec2 = { x: -4, y: pelvis.y };
    const frontHip: Vec2 = { x: 4, y: pelvis.y };
    const bLeg = solveCinemaTwoBoneIK(backHip, backFoot.ankle, THIGH_LEN, SHIN_LEN, 1);
    const fLeg = solveCinemaTwoBoneIK(frontHip, frontFoot.ankle, THIGH_LEN, SHIN_LEN, 1);

    const ls = (cfg.lowerSpine ?? 0.03) + breath * 0.012;
    const us = (cfg.upperSpine ?? 0.05) + breath * 0.016;
    const chest: Vec2 = {
      x: pelvis.x + Math.sin(ls) * LOWER_SPINE,
      y: pelvis.y - Math.cos(ls) * LOWER_SPINE,
    };
    const shoulder: Vec2 = {
      x: chest.x + Math.sin(us) * UPPER_SPINE,
      y: chest.y - Math.cos(us) * UPPER_SPINE,
    };
    const hp = (cfg.headPitch ?? 0.04) + voiceEnergy * 0.03;
    const na = lerp(us, hp, 0.5);
    const neck: Vec2 = { x: shoulder.x + Math.sin(na) * 11, y: shoulder.y - Math.cos(na) * 11 };
    const head: Vec2 = {
      x: shoulder.x + Math.sin(na) * NECK_LEN,
      y: shoulder.y - Math.cos(na) * NECK_LEN,
    };

    const twist = cfg.chestTwist ?? 0.15;
    const backShoulder: Vec2 = { x: shoulder.x - 4 - twist * 2, y: shoulder.y + SHOULDER_DROP };
    const frontShoulder: Vec2 = { x: shoulder.x + 4 + twist * 2, y: shoulder.y + SHOULDER_DROP };

    let backElbow: Vec2;
    let backHand: Vec2;
    if (cfg.backHandIK) {
      const ik = solveCinemaTwoBoneIK(backShoulder, cfg.backHandIK, UPPER_ARM_LEN, FOREARM_LEN, -1);
      backElbow = ik.mid;
      backHand = ik.end;
    } else {
      const [a1, a2] = cfg.backArmAngles ?? [-0.12, 0.14];
      backElbow = {
        x: backShoulder.x + Math.sin(a1) * UPPER_ARM_LEN,
        y: backShoulder.y + Math.cos(a1) * UPPER_ARM_LEN,
      };
      backHand = {
        x: backElbow.x + Math.sin(a2) * FOREARM_LEN,
        y: backElbow.y + Math.cos(a2) * FOREARM_LEN,
      };
    }

    let frontElbow: Vec2;
    let frontHand: Vec2;
    if (cfg.frontHandIK) {
      const ik = solveCinemaTwoBoneIK(
        frontShoulder,
        cfg.frontHandIK,
        UPPER_ARM_LEN,
        FOREARM_LEN,
        -1,
      );
      frontElbow = ik.mid;
      frontHand = ik.end;
    } else {
      const [a1, a2] = cfg.frontArmAngles ?? [0.14, 0.36];
      frontElbow = {
        x: frontShoulder.x + Math.sin(a1) * UPPER_ARM_LEN,
        y: frontShoulder.y + Math.cos(a1) * UPPER_ARM_LEN,
      };
      frontHand = {
        x: frontElbow.x + Math.sin(a2) * FOREARM_LEN,
        y: frontElbow.y + Math.cos(a2) * FOREARM_LEN,
      };
    }

    return {
      offsetX: cfg.offsetX ?? 0,
      rigLocal: {
        pelvis,
        chest,
        shoulder,
        neck,
        head,
        headPitch: hp,
        backHip,
        backKnee: bLeg.mid,
        backFoot: { ...backFoot, ankle: bLeg.end },
        frontHip,
        frontKnee: fLeg.mid,
        frontFoot: { ...frontFoot, ankle: fLeg.end },
        backShoulder,
        backElbow,
        backHand,
        frontShoulder,
        frontElbow,
        frontHand,
        coatTailSwing: cfg.coatSwing ?? 0.08,
        chestTwist: twist,
      },
    };
  };

  switch (actionId) {
    case "spray_puff_cough": {
      const coughPhase = smoothstep((p - 0.24) / 0.22);
      const wave = Math.sin(t * 14.5) * coughPhase;
      return buildFromTargets({
        offsetX: -coughPhase * 16,
        pelvisY: -173 + coughPhase * 6,
        lowerSpine: lerp(0.05, -0.16, coughPhase),
        upperSpine: lerp(0.08, -0.26, coughPhase),
        headPitch: lerp(0.02, -0.15, coughPhase) + wave * 0.06,
        backFootX: -12,
        frontFootX: 34,
        frontPitch: -coughPhase * 0.14,
        frontHandIK: {
          x: lerp(56, 44, coughPhase),
          y: lerp(-246, -224, coughPhase),
        },
        backHandIK: {
          x: lerp(-12, 26 + wave * 22, coughPhase),
          y: lerp(-168, -274 + Math.abs(wave) * 10, coughPhase),
        },
        coatSwing: 0.14 + coughPhase * 0.18,
      });
    }

    case "walk_sniff_wrist_question":
    case "sniff_wrist_vanished_closeup": {
      // Pure smooth grounded acting (zero mid-shot teleport!): raise wrist -> double sniff -> puzzled shrug!
      const raise = smoothstep(p / 0.26);
      const shrug = smoothstep((p - 0.62) / 0.24);
      const sniffBob = Math.sin(t * 7.2) * 4.2 * raise * (1 - shrug);
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -174 - shrug * 2,
        lowerSpine: lerp(0.04, 0.10, raise) - shrug * 0.08,
        upperSpine: lerp(0.07, 0.22, raise) - shrug * 0.12,
        headPitch: lerp(0.04, 0.34, raise) - shrug * 0.28 + Math.sin(t * 4.5) * 0.04,
        backFootX: -14,
        frontFootX: 28,
        backHandIK: {
          x: lerp(2, 26, shrug),
          y: lerp(-148, -216, shrug),
        },
        frontHandIK: {
          x: lerp(28, 56, shrug),
          y: lerp(lerp(-182, -272 + sniffBob, raise), -242, shrug),
        },
        chestTwist: 0.25 - shrug * 0.4,
      });
    }

    case "rug_slip_whoa": {
      const slip = smoothstep((p - 0.16) / 0.26);
      const recover = smoothstep((p - 0.68) / 0.24);
      const wobble = Math.sin(t * 13.0) * slip * (1 - recover * 0.7);
      const slideX = slip * 68 - recover * 14;
      const backUpperA = clamp(-1.02 - wobble * 0.35, -1.35, -0.45);
      const frontUpperA = clamp(1.12 + wobble * 0.35, 0.55, 1.55);
      return buildFromTargets({
        offsetX: slideX * 0.45,
        pelvisY: -172 + slip * 18 - recover * 10,
        lowerSpine: -slip * 0.34 + recover * 0.24 + wobble * 0.06,
        upperSpine: -slip * 0.46 + recover * 0.32 + wobble * 0.09,
        headPitch: -slip * 0.22 + recover * 0.2,
        backFootX: -24 - slip * 18,
        backLiftY: slip * (1 - recover) * 18,
        backPitch: 0.25 * slip,
        frontFootX: 28 + slip * 48 - recover * 16,
        frontPitch: -0.36 * slip * (1 - recover * 0.6),
        // Both elbows flex strictly forward (a2 > a1) even during comedic slip flail
        backArmAngles: [backUpperA, backUpperA + 0.64 + Math.abs(wobble) * 0.22],
        frontArmAngles: [frontUpperA, frontUpperA + 0.58 + Math.abs(wobble) * 0.20],
        coatSwing: 0.36 * slip,
      });
    }

    case "unroll_velvet_rug_smooth": {
      // Crouch smoothly at p=0..0.35, sweep arms forward unrolling the velvet rug p=0.25..0.72, rise proudly p=0.65..1.0!
      const crouch = smoothstep(p / 0.28) * (1 - smoothstep((p - 0.62) / 0.30));
      const sweep = smoothstep((p - 0.18) / 0.50);
      return buildFromTargets({
        offsetX: lerp(-24, -6, sweep),
        pelvisY: -174 + crouch * 48,
        lowerSpine: 0.05 + crouch * 0.44,
        upperSpine: 0.08 + crouch * 0.58,
        headPitch: 0.10 + crouch * 0.32,
        backFootX: -22,
        frontFootX: 28,
        backHandIK: {
          x: lerp(24, 78, sweep) * (0.4 + 0.6 * crouch) + (1 - crouch) * 18,
          y: lerp(-215, -88, crouch),
        },
        frontHandIK: {
          x: lerp(34, 96, sweep) * (0.4 + 0.6 * crouch) + (1 - crouch) * 32,
          y: lerp(-222, -82, crouch),
        },
        coatSwing: 0.16 + crouch * 0.18,
      });
    }

    case "rug_solid_step_check": {
      const stepOn = smoothstep(p / 0.30);
      const testBounce = Math.sin(clamp01((p - 0.30) / 0.55) * Math.PI * 2) * 6.5 * stepOn;
      return buildFromTargets({
        offsetX: lerp(-28, 12, stepOn),
        pelvisY: -174 + Math.max(0, testBounce),
        lowerSpine: 0.04,
        upperSpine: 0.08,
        headPitch: lerp(0.05, 0.20, stepOn),
        backFootX: -18,
        frontFootX: lerp(10, 34, stepOn),
        backArmAngles: [-0.12, 0.22],
        frontHandIK: { x: 42, y: -236 - testBounce * 0.4 },
      });
    }

    case "gift_bubbles_eureka": {
      const eureka = smoothstep((p - 0.46) / 0.18);
      const scratch = Math.sin(t * 7.5) * (1 - eureka);
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -175 - eureka * 3,
        lowerSpine: lerp(0.02, -0.02, eureka),
        upperSpine: lerp(0.05, -0.04, eureka),
        headPitch: lerp(0.14 + scratch * 0.04, -0.08, eureka),
        backFootX: -10,
        frontFootX: 26,
        backHandIK: {
          x: lerp(4, 42, eureka),
          y: lerp(-158, -230, eureka),
        },
        frontHandIK: {
          x: lerp(18, 48, eureka),
          y: lerp(-286 + scratch * 4, -228, eureka),
        },
      });
    }

    case "heavy_pocket_brick_vs_mini": {
      const swap = smoothstep((p - 0.46) / 0.20);
      const strain = (1 - swap) * (1 + 0.12 * Math.sin(t * 6));
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -174 + strain * 11,
        lowerSpine: lerp(0.24, 0.04, swap),
        upperSpine: lerp(0.36, 0.06, swap),
        headPitch: lerp(0.26, -0.04, swap),
        backFootX: -16,
        frontFootX: 28,
        backArmAngles: [-0.22, 0.12],
        frontHandIK: {
          x: lerp(36, 50, swap),
          y: lerp(-164, -248, swap),
        },
      });
    }

    case "sip_coffee_cafe_table": {
      // Seated comfortably at bistro café chair lifting espresso cup to sip & savoring warm aroma!
      const liftCup = Math.sin(clamp01((p - 0.08) / 0.72) * Math.PI);
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -116, // Seated cleanly on café chair!
        lowerSpine: 0.05 - liftCup * 0.03,
        upperSpine: 0.09 - liftCup * 0.04,
        headPitch: lerp(0.10, -0.06, liftCup),
        // Ball X accounts for SHOE_BALL_FWD (+22px) so seated shins drop cleanly vertical to the floor
        backFootX: 84,
        frontFootX: 100,
        backHandIK: { x: 44, y: -154 }, // Resting on café tabletop
        frontHandIK: {
          x: lerp(54, 34, liftCup),
          y: lerp(-158, -214, liftCup),
        },
        coatSwing: 0.04,
      });
    }

    case "type_laptop_desk_refresh": {
      // Seated at home/office desk: typing rapidly p=0..0.46 -> gliding 6ml roll-on on wrist p=0.46..1.0!
      const refresh = smoothstep((p - 0.46) / 0.18);
      const typeBob1 = Math.sin(t * 18) * 5 * (1 - refresh);
      const typeBob2 = Math.cos(t * 19) * 5 * (1 - refresh);
      const glide = Math.sin(t * 7.5) * 8 * refresh;
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -118,
        lowerSpine: lerp(0.10, 0.03, refresh),
        upperSpine: lerp(0.16, 0.07, refresh),
        headPitch: lerp(0.22, 0.14, refresh),
        // Ball X accounts for SHOE_BALL_FWD (+22px) so seated shins drop cleanly vertical under desk
        backFootX: 82,
        frontFootX: 98,
        backHandIK: {
          x: lerp(48, 36, refresh),
          y: lerp(-156 + typeBob1, -184, refresh),
        },
        frontHandIK: {
          x: lerp(58, 38 + glide, refresh),
          y: lerp(-154 + typeBob2, -192, refresh),
        },
        coatSwing: 0.04,
      });
    }

    case "car_unlock_pocket_rollon": {
      // 0..0.45: Pointing car key-fob forward (*BEEP-BEEP*) -> 0.45..1.0: pulling sleek 6ml roll-on from pocket!
      const pocketReveal = smoothstep((p - 0.44) / 0.20);
      const clickBounce = Math.sin(clamp01(p / 0.35) * Math.PI * 2) * 4 * (1 - pocketReveal);
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -175,
        lowerSpine: 0.04,
        upperSpine: 0.07,
        headPitch: lerp(0.02, 0.12, pocketReveal),
        backFootX: -14,
        frontFootX: 28,
        backHandIK: {
          x: lerp(56, 36, pocketReveal),
          y: lerp(-232 + clickBounce, -230, pocketReveal),
        },
        frontHandIK: {
          x: lerp(14, 46 + Math.sin(t * 6) * 5 * pocketReveal, pocketReveal),
          y: lerp(-168, -238, pocketReveal),
        },
      });
    }

    case "colleague_greet_compliment": {
      // Hero greets colleague confidently with warm wave while golden aroma motes drift across to colleague!
      const wave = Math.sin(t * 6.5) * 9;
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -175,
        lowerSpine: 0.03,
        upperSpine: 0.06,
        headPitch: 0.03,
        backFootX: -14,
        frontFootX: 26,
        backArmAngles: [-0.14, 0.18],
        frontHandIK: { x: 46 + wave * 0.5, y: -264 + Math.abs(wave) * 0.4 },
        chestTwist: 0.24,
      });
    }

    case "hand_over_gift_box_friend": {
      // Hero extends the black-and-gold ribboned Nur Pazar gift box smoothly forward into friend's hands!
      const reach = smoothstep(p / 0.45);
      return buildFromTargets({
        offsetX: lerp(-14, 6, reach),
        pelvisY: -175,
        lowerSpine: lerp(0.03, 0.08, reach),
        upperSpine: lerp(0.06, 0.13, reach),
        headPitch: 0.06,
        backFootX: -14,
        frontFootX: 30,
        backHandIK: { x: lerp(30, 58, reach), y: -222 },
        frontHandIK: { x: lerp(34, 64, reach), y: -220 },
        chestTwist: 0.22,
      });
    }

    case "apply_rollon_wrist_closeup":
    case "apply_rollon_golden_aura":
    default: {
      // Pure smooth 60fps roll-on wrist glide & rising golden aroma (ZERO mid-shot jump!)
      const glide = Math.sin(t * 5.6) * 9;
      const proudLift = smoothstep((p - 0.58) / 0.28);
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -175 - proudLift * 2,
        lowerSpine: lerp(0.05, 0.02, proudLift),
        upperSpine: lerp(0.11, 0.05, proudLift),
        headPitch: lerp(0.20, -0.02, proudLift),
        backFootX: -12,
        frontFootX: 26,
        backHandIK: { x: 36, y: lerp(-234, -226, proudLift) },
        frontHandIK: {
          x: lerp(38 + glide, 52, proudLift),
          y: lerp(-242, -252, proudLift),
        },
        chestTwist: 0.22,
      });
    }
  }
}

/**
 * Secondary character solver for 2-character scenes (`colleague_greet_compliment` & `hand_over_gift_box_friend`).
 */
function solveFriendCharacterLocal(params: {
  actionId: "colleague_greet_compliment" | "hand_over_gift_box_friend";
  localSec: number;
  progress01: number;
  voiceEnergy: number;
}): Omit<SolvedCinemaRig, "walkDistanceWorldPx" | "facing"> {
  const { actionId, localSec: t, progress01: p, voiceEnergy } = params;
  if (actionId === "hand_over_gift_box_friend") {
    const receive = smoothstep((p - 0.24) / 0.42);
    const base = solveActingPoseLocal({
      actionId: "apply_rollon_golden_aura",
      localSec: t,
      progress01: 0.2,
      voiceEnergy,
    }).rigLocal;
    const fShoulder = base.frontShoulder;
    const bShoulder = base.backShoulder;
    const fArm = solveCinemaTwoBoneIK(
        fShoulder,
        { x: lerp(26, 56, receive), y: lerp(-196, -218, receive) },
        UPPER_ARM_LEN,
        FOREARM_LEN,
        -1,
      );
      const bArm = solveCinemaTwoBoneIK(
        bShoulder,
        { x: lerp(20, 50, receive), y: lerp(-194, -220, receive) },
        UPPER_ARM_LEN,
        FOREARM_LEN,
        -1,
      );
      return {
        ...base,
        headPitch: lerp(0.04, 0.14, receive),
        frontElbow: fArm.mid,
        frontHand: fArm.end,
        backElbow: bArm.mid,
        backHand: bArm.end,
      };
  }

  // colleague_greet_compliment: Friend turns happily, leans in slightly & gives an impressed gesture!
  const react = smoothstep((p - 0.18) / 0.34);
  const nod = Math.sin(t * 5.4) * 0.05 * react;
  const base = solveActingPoseLocal({
    actionId: "apply_rollon_golden_aura",
    localSec: t + 0.4,
    progress01: 0.2,
    voiceEnergy,
  }).rigLocal;
  const fArm = solveCinemaTwoBoneIK(
    base.frontShoulder,
    { x: lerp(24, 48, react), y: lerp(-185, -256 - Math.sin(t * 6) * 4 * react, react) },
    UPPER_ARM_LEN,
    FOREARM_LEN,
    -1,
  );
  const bArm = solveCinemaTwoBoneIK(
    base.backShoulder,
    { x: -14, y: -172 },
    UPPER_ARM_LEN,
    FOREARM_LEN,
    -1,
  );
  return {
    ...base,
    headPitch: -0.05 * react + nod,
    frontElbow: fArm.mid,
    frontHand: fArm.end,
    backElbow: bArm.mid,
    backHand: bArm.end,
  };
}

// ============================================================================
// CEL-SHADED CHARACTER RENDERER (JACKET + FULL TROUSERS + 2-PART METATARSAL SHOES)
// ============================================================================

function drawTwoSegmentTrouserOrSleeve(
  ctx: any,
  p0: Vec2,
  p1: Vec2,
  p2: Vec2,
  r0: number,
  r1: number,
  r2: number,
  outlineW: number,
  fillMain: string,
  fillShadow: string,
  facing: 1 | -1,
): void {
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0 + outlineW, p1, r1 + outlineW);
  appendTaperedCapsule(ctx, p1, r1 + outlineW, p2, r2 + outlineW);
  ctx.fillStyle = INK;
  ctx.fill();

  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillShadow;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.translate(3.2 * facing, -1.6);
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillMain;
  ctx.fill();
  ctx.restore();
}

/**
 * 2-Segment Metatarsal-Hinged Footwear:
 * When the character pushes off on the ball of the foot (`isPlanted && pitchRad > 0.03`),
 * the front toe-box stays 100% flat on the ground while the rear heel/vamp bends naturally at the ball!
 */
function drawArticulatedShoe(
  ctx: any,
  foot: SolvedFootState,
  scale: number,
  outlineW: number,
  upperColor: string,
  soleColor: string,
  facing: 1 | -1,
): void {
  const dxRear = foot.ball.x - foot.heel.x;
  const dyRear = foot.ball.y - foot.heel.y;
  const rearAngle = Math.atan2(dyRear, Math.abs(dxRear) < 1e-4 ? 1e-4 : dxRear * facing);
  const rearLen = Math.hypot(dxRear, dyRear);
  const toeLen = Math.max(10 * scale, Math.hypot(foot.toe.x - foot.ball.x, foot.toe.y - foot.ball.y));
  const h = 15.5 * scale;
  const soleH = 4.6 * scale;

  ctx.save();
  ctx.translate(foot.heel.x, foot.heel.y);
  ctx.scale(facing, 1);

  if (foot.isPlanted && foot.pitchRad > 0.04) {
    // 2-PIECE BENT PUSH-OFF SHOE: Rear heel segment rotated by `rearAngle`, front toe-box flat on floor!
    // 1. Rear heel -> ball segment
    ctx.save();
    ctx.rotate(rearAngle);
    roundedRectPath(
      ctx,
      -4 * scale - outlineW,
      -h - outlineW,
      rearLen + 8 * scale + outlineW * 2,
      h + outlineW * 2,
      7 * scale,
    );
    ctx.fillStyle = INK;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-3 * scale, -soleH);
    ctx.lineTo(-2 * scale, -h * 0.90);
    ctx.quadraticCurveTo(rearLen * 0.45, -h * 1.06, rearLen + 2 * scale, -h * 0.58);
    ctx.lineTo(rearLen + 3 * scale, -soleH);
    ctx.closePath();
    ctx.fillStyle = upperColor;
    ctx.fill();
    ctx.lineWidth = outlineW * 0.72;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundedRectPath(ctx, -3.5 * scale, -soleH, rearLen + 6 * scale, soleH, 2.2 * scale);
    ctx.fillStyle = soleColor;
    ctx.fill();
    ctx.restore();

    // 2. Front planted flat toe-box anchored at `(foot.ball - foot.heel)`!
    const bx = (foot.ball.x - foot.heel.x) * facing;
    const by = foot.ball.y - foot.heel.y;
    ctx.save();
    ctx.translate(bx, by);
    const th = h * 0.62;
    roundedRectPath(
      ctx,
      -3 * scale - outlineW,
      -th - outlineW,
      toeLen + 6 * scale + outlineW * 2,
      th + outlineW * 2,
      5.5 * scale,
    );
    ctx.fillStyle = INK;
    ctx.fill();

    roundedRectPath(ctx, -3 * scale, -th, toeLen + 5 * scale, th - soleH * 0.5, 5 * scale);
    ctx.fillStyle = upperColor;
    ctx.fill();

    roundedRectPath(ctx, -3.5 * scale, -soleH, toeLen + 5.5 * scale, soleH, 2.2 * scale);
    ctx.fillStyle = soleColor;
    ctx.fill();
    ctx.restore();
  } else {
    // Unified sculpted sneaker/loafer rotated cleanly along sole angle
    ctx.rotate(rearAngle);
    const w = Math.max(28 * scale, rearLen + toeLen + 4 * scale);

    roundedRectPath(
      ctx,
      -4 * scale - outlineW,
      -h - outlineW,
      w + outlineW * 2,
      h + outlineW * 2,
      7.5 * scale,
    );
    ctx.fillStyle = INK;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-3 * scale, -soleH);
    ctx.lineTo(-2 * scale, -h * 0.88);
    ctx.quadraticCurveTo(w * 0.34, -h * 1.06, w * 0.64, -h * 0.64);
    ctx.quadraticCurveTo(w * 0.97, -h * 0.52, w - 1.5 * scale, -soleH);
    ctx.closePath();
    ctx.fillStyle = upperColor;
    ctx.fill();
    ctx.lineWidth = outlineW * 0.75;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Subtle sneaker side accent stripe
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2.0 * scale;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, -h * 0.62);
    ctx.lineTo(w * 0.56, -soleH - 2 * scale);
    ctx.stroke();

    roundedRectPath(ctx, -3.5 * scale, -soleH, w + 1.5 * scale, soleH, 2.4 * scale);
    ctx.fillStyle = soleColor;
    ctx.fill();
  }

  ctx.restore();
}

function drawTailoredJacketTorso(
  ctx: any,
  pelvis: Vec2,
  shoulder: Vec2,
  coatTailSwing: number,
  chestTwist: number,
  scale: number,
  outlineW: number,
  palette: OutfitColors,
  facing: 1 | -1,
): void {
  const dx = (shoulder.x - pelvis.x) * facing;
  const dy = shoulder.y - pelvis.y;
  const spineAngle = Math.atan2(dx, -dy);
  const torsoLen = Math.hypot(dx, dy);

  ctx.save();
  ctx.translate(pelvis.x, pelvis.y);
  ctx.scale(facing, 1);
  ctx.rotate(spineAngle);

  const topY = -torsoLen - 4 * scale;
  const botY = 14 * scale;
  const twistExpand = Math.abs(chestTwist) * 2.2 * scale;
  const halfShoulder = 22 * scale + twistExpand;
  const halfHip = 19.5 * scale;
  const tailLag = coatTailSwing * 28 * scale;
  const shirtShiftX = chestTwist * 3.2 * scale;

  const traceJacket = (pad: number) => {
    ctx.beginPath();
    ctx.moveTo(-halfShoulder - pad, topY - pad);
    ctx.quadraticCurveTo(0, topY - 6 * scale - pad, halfShoulder + pad, topY - pad);
    ctx.lineTo(halfHip + 3 * scale + pad, botY + pad);
    ctx.quadraticCurveTo(
      0,
      botY + 5 * scale + pad,
      -halfHip - tailLag - pad,
      botY + 4 * scale + pad,
    );
    ctx.closePath();
  };

  traceJacket(outlineW);
  ctx.fillStyle = INK;
  ctx.fill();

  traceJacket(0);
  ctx.fillStyle = palette.jacketShadow;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = palette.jacketMain;
  ctx.fillRect(
    -halfShoulder + 5 * scale,
    topY - 10 * scale,
    halfShoulder * 2.1,
    torsoLen + 35 * scale,
  );

  // Inner crisp shirt V-panel shifting subtly with 2.5D chest counter-twist!
  ctx.beginPath();
  ctx.moveTo(2 * scale + shirtShiftX, topY - 2 * scale);
  ctx.lineTo(halfShoulder * 0.80 + shirtShiftX * 0.5, topY + 2 * scale);
  ctx.lineTo(halfHip * 0.58 + shirtShiftX * 0.4, botY + 4 * scale);
  ctx.lineTo(4 * scale + shirtShiftX, botY + 4 * scale);
  ctx.closePath();
  ctx.fillStyle = palette.shirtInner;
  ctx.fill();

  // Dynamic lapel accent stripe
  ctx.beginPath();
  ctx.moveTo(0.8 * scale + shirtShiftX, topY);
  ctx.lineTo(6.6 * scale + shirtShiftX, topY);
  ctx.lineTo(8.2 * scale + shirtShiftX * 0.6, botY + 4 * scale);
  ctx.lineTo(2.4 * scale + shirtShiftX * 0.6, botY + 4 * scale);
  ctx.closePath();
  ctx.fillStyle = palette.jacketLapel;
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawFacelessCinemaHead(
  ctx: any,
  neck: Vec2,
  head: Vec2,
  shoulder: Vec2,
  headPitch: number,
  scale: number,
  outlineW: number,
  hasKufi: boolean,
  palette: OutfitColors,
  facing: 1 | -1,
): void {
  ctx.beginPath();
  appendTaperedCapsule(ctx, shoulder, 7.5 * scale + outlineW, neck, 6.8 * scale + outlineW);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  appendTaperedCapsule(ctx, shoulder, 7.5 * scale, neck, 6.8 * scale);
  ctx.fillStyle = palette.headShadow;
  ctx.fill();

  // Smooth 100% faceless oval head (ZERO eyes, ZERO nose, ZERO mouth, ZERO ears)
  const rx = HEAD_RX * scale;
  const ry = HEAD_RY * scale;
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.scale(facing, 1);
  ctx.rotate(headPitch);

  ctx.beginPath();
  ctx.ellipse(0, 0, rx + outlineW, ry + outlineW, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.headShadow;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(rx * 0.22, -ry * 0.14, rx * 0.95, ry * 0.94, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.headFill;
  ctx.fill();
  ctx.restore();

  if (hasKufi) {
    ctx.beginPath();
    ctx.ellipse(0, -ry * 0.36, rx * 1.02, ry * 0.68, -0.05, Math.PI * 1.03, Math.PI * 1.97);
    ctx.closePath();
    ctx.fillStyle = palette.kufiMain;
    ctx.fill();
    ctx.lineWidth = outlineW * 0.9;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-rx * 0.98, -ry * 0.34);
    ctx.quadraticCurveTo(0, -ry * 0.24, rx * 0.98, -ry * 0.38);
    ctx.lineWidth = 4.5 * scale;
    ctx.strokeStyle = palette.kufiBand;
    ctx.stroke();
  }

  ctx.restore();
}

function drawRoundedMittenHand(
  ctx: any,
  hand: Vec2,
  scale: number,
  outlineW: number,
  fill: string,
): void {
  // Smooth fingerless capsule hand (100% Halal: zero separated fingers)
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 6.4 * scale + outlineW, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 6.4 * scale, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function toWorldRig(
  local: Omit<SolvedCinemaRig, "walkDistanceWorldPx" | "facing">,
  originX: number,
  floorY: number,
  scale: number,
  walkDistWorld: number,
  facing: 1 | -1 = 1,
): SolvedCinemaRig {
  const tr = (p: Vec2): Vec2 => ({
    x: originX + p.x * scale * facing,
    y: floorY + p.y * scale,
  });
  const trFoot = (f: SolvedFootState): SolvedFootState => ({
    ...f,
    ankle: tr(f.ankle),
    heel: tr(f.heel),
    ball: tr(f.ball),
    toe: tr(f.toe),
  });
  return {
    pelvis: tr(local.pelvis),
    chest: tr(local.chest),
    shoulder: tr(local.shoulder),
    neck: tr(local.neck),
    head: tr(local.head),
    headPitch: local.headPitch,
    backHip: tr(local.backHip),
    backKnee: tr(local.backKnee),
    backFoot: trFoot(local.backFoot),
    frontHip: tr(local.frontHip),
    frontKnee: tr(local.frontKnee),
    frontFoot: trFoot(local.frontFoot),
    backShoulder: tr(local.backShoulder),
    backElbow: tr(local.backElbow),
    backHand: tr(local.backHand),
    frontShoulder: tr(local.frontShoulder),
    frontElbow: tr(local.frontElbow),
    frontHand: tr(local.frontHand),
    coatTailSwing: local.coatTailSwing,
    chestTwist: local.chestTwist,
    facing,
    walkDistanceWorldPx: walkDistWorld,
  };
}

function drawCinemaHeroCharacter(
  ctx: any,
  rig: SolvedCinemaRig,
  scale: number,
  outfitId: NurOutfitPaletteId,
  hasKufi: boolean,
): void {
  const pal = OUTFIT_PALETTES[outfitId] || OUTFIT_PALETTES.espresso_gold;
  const ow = 3.2 * scale;
  const f = rig.facing;

  const shadowCx = (rig.backFoot.ball.x + rig.frontFoot.ball.x) * 0.5;
  const footSpan = Math.abs(rig.frontFoot.ball.x - rig.backFoot.ball.x);
  const shadowRx = clamp(46 * scale + footSpan * 0.34, 42 * scale, 96 * scale);
  const floorY = Math.max(
    rig.backFoot.ball.y,
    rig.frontFoot.ball.y,
    rig.backFoot.heel.y,
    rig.frontFoot.heel.y,
  );

  ctx.save();
  ctx.fillStyle = "rgba(18, 16, 14, 0.28)";
  ctx.beginPath();
  ctx.ellipse(shadowCx, floorY + 3 * scale, shadowRx, 10.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Back arm + hand
  drawTwoSegmentTrouserOrSleeve(
    ctx,
    rig.backShoulder,
    rig.backElbow,
    rig.backHand,
    8.2 * scale,
    7.0 * scale,
    5.8 * scale,
    ow,
    pal.jacketShadow,
    "#14171D",
    f,
  );
  drawRoundedMittenHand(ctx, rig.backHand, scale, ow, pal.headShadow);

  // 2. Back leg + shoe
  drawTwoSegmentTrouserOrSleeve(
    ctx,
    rig.backHip,
    rig.backKnee,
    rig.backFoot.ankle,
    11.4 * scale,
    9.4 * scale,
    7.0 * scale,
    ow,
    pal.trouserBack,
    pal.trouserBack,
    f,
  );
  drawArticulatedShoe(ctx, rig.backFoot, scale, ow, pal.shoeBack, pal.shoeSole, f);

  // 3. Front leg + shoe
  drawTwoSegmentTrouserOrSleeve(
    ctx,
    rig.frontHip,
    rig.frontKnee,
    rig.frontFoot.ankle,
    11.8 * scale,
    9.8 * scale,
    7.2 * scale,
    ow,
    pal.trouserFront,
    pal.trouserFrontShadow,
    f,
  );
  drawArticulatedShoe(ctx, rig.frontFoot, scale, ow, pal.shoeMain, pal.shoeSole, f);

  // 4. Tailored jacket torso with 2.5D chest twist & coat-tail bounce
  drawTailoredJacketTorso(
    ctx,
    rig.pelvis,
    rig.shoulder,
    rig.coatTailSwing,
    rig.chestTwist,
    scale,
    ow,
    pal,
    f,
  );

  // 5. Faceless head + optional neat kufi
  drawFacelessCinemaHead(
    ctx,
    rig.neck,
    rig.head,
    rig.shoulder,
    rig.headPitch,
    scale,
    ow,
    hasKufi,
    pal,
    f,
  );

  // 6. Front arm + hand
  drawTwoSegmentTrouserOrSleeve(
    ctx,
    rig.frontShoulder,
    rig.frontElbow,
    rig.frontHand,
    8.5 * scale,
    7.3 * scale,
    6.0 * scale,
    ow,
    pal.jacketMain,
    pal.jacketShadow,
    f,
  );
  drawRoundedMittenHand(ctx, rig.frontHand, scale, ow, pal.headFill);

  ctx.restore();
}

// ============================================================================
// COMEDIC PROPS, THOUGHT BUBBLES & EXPRESSIVE CARTOON FX
// ============================================================================

function drawComicPillBadge(
  ctx: any,
  cx: number,
  cy: number,
  text: string,
  bg: string,
  fg: string,
  borderColor: string,
  scalePop: number,
  displayFont: string,
): void {
  if (scalePop <= 0.02 || !text) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scalePop, scalePop);
  ctx.font = `800 22px ${displayFont}`;
  const tw = ctx.measureText(text).width;
  const pw = tw + 36;
  const ph = 48;
  roundedRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 24);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

function draw6mlRollOnBottle(ctx: any, hx: number, hy: number, scale = 1.0): void {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(scale, scale);
  roundedRectPath(ctx, -7, -20, 14, 32, 4);
  ctx.fillStyle = "#F5C97B";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "#DCE3EC";
  ctx.fillRect(-6, -34, 12, 14);
  ctx.strokeRect(-6, -34, 12, 14);
  ctx.restore();
}

function drawGoldenAromaMotes(
  ctx: any,
  originX: number,
  originY: number,
  localSec: number,
  dirX = -1,
  count = 7,
): void {
  for (let i = 0; i < count; i++) {
    const phase = localSec * 2.2 + i * 0.95;
    const ox = originX + dirX * (22 + ((phase * 36) % 145));
    const oy = originY - 12 + Math.sin(phase * 1.9 + i) * 28 - i * 8;
    const r = 4.5 + (i % 3) * 2.2;
    ctx.fillStyle = "rgba(242, 196, 108, 0.80)";
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawActionPropsAndGags(
  ctx: any,
  shot: NurCinemaShotPlan,
  rig: SolvedCinemaRig,
  friendRig: SolvedCinemaRig | null,
  localSec: number,
  progress01: number,
  scale: number,
  displayFont: string,
): void {
  const { actionId } = shot;
  ctx.save();

  if (actionId === "spray_puff_cough") {
    const h = rig.frontHand;
    roundedRectPath(ctx, h.x - 8, h.y - 38, 28, 52, 8);
    ctx.fillStyle = "#89B4D8";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = "#D8E6F3";
    ctx.fillRect(h.x + 1, h.y - 50, 10, 12);

    const puffAppear = smoothstep((progress01 - 0.10) / 0.16);
    const puffFade = 1 - smoothstep((progress01 - 0.62) / 0.34);
    const puffAlpha = puffAppear * Math.max(0.14, puffFade);
    if (puffAlpha > 0.02) {
      const cloudCx = h.x + 115 + progress01 * 55;
      const cloudCy = rig.head.y + 10 - progress01 * 45;
      const expand = 0.65 + progress01 * 0.85;
      ctx.globalAlpha = puffAlpha * 0.88;
      const puffs = [
        { dx: 0, dy: 0, r: 62 },
        { dx: -44, dy: 14, r: 44 },
        { dx: 46, dy: 10, r: 48 },
        { dx: -18, dy: -36, r: 42 },
        { dx: 28, dy: -32, r: 38 },
      ];
      ctx.fillStyle = "#96B7D1";
      for (const pf of puffs) {
        ctx.beginPath();
        ctx.arc(cloudCx + pf.dx * expand, cloudCy + pf.dy * expand, pf.r * expand + 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#EDF6FC";
      for (const pf of puffs) {
        ctx.beginPath();
        ctx.arc(cloudCx + pf.dx * expand, cloudCy + pf.dy * expand, pf.r * expand, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const badgePop = easeOutBack(clamp01((progress01 - 0.34) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 135, 240, 730),
      rig.head.y - 96,
      shot.gagBadgeBg || "💨 Спиртен облак: 3 сек и го няма!",
      "#FFF8EC",
      "#231A14",
      "#D96B43",
      badgePop,
      displayFont,
    );
  } else if (
    actionId === "walk_sniff_wrist_question" ||
    actionId === "sniff_wrist_vanished_closeup"
  ) {
    const pop = easeOutBack(clamp01((progress01 - 0.24) / 0.20));
    ctx.strokeStyle = "rgba(95, 110, 130, 0.75)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(rig.frontHand.x + i * 14, rig.frontHand.y - 14);
      ctx.quadraticCurveTo(
        rig.frontHand.x + i * 20 + Math.sin(localSec * 6 + i) * 6,
        rig.frontHand.y - 40,
        rig.frontHand.x + i * 15,
        rig.frontHand.y - 64,
      );
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const bx = clamp(rig.head.x + 112, 220, 780);
    const by = rig.head.y - 76;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pop, pop);
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFDF8";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.font = `900 44px ${displayFont}`;
    ctx.fillStyle = "#D95F3B";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 3);
    ctx.restore();

    if (shot.gagBadgeBg) {
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 30, 260, 710),
        rig.head.y - 142,
        shot.gagBadgeBg,
        "#1F1914",
        "#FFE0A3",
        "#C59B5F",
        pop,
        displayFont,
      );
    }
  } else if (actionId === "film_walk_carrying_bag") {
    // Sleek cream & gold Nur Pazar boutique shopping bag swinging gently from front hand!
    const h = rig.frontHand;
    const swing = Math.sin(localSec * 6.4) * 0.08;
    ctx.save();
    ctx.translate(h.x, h.y + 4);
    ctx.rotate(swing);
    ctx.strokeStyle = "#C59B5F";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 4, 14, Math.PI, 0);
    ctx.stroke();
    roundedRectPath(ctx, -32, 6, 64, 76, 8);
    ctx.fillStyle = "#231A14";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#E6BC73";
    ctx.stroke();
    ctx.fillStyle = "#E6BC73";
    ctx.fillRect(-18, 36, 36, 10);
    ctx.restore();

    drawGoldenAromaMotes(ctx, rig.shoulder.x, rig.shoulder.y, localSec, -1, 5);
    if (shot.gagBadgeBg) {
      const pop = easeOutBack(clamp01((progress01 - 0.14) / 0.20));
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 55, 260, 720),
        rig.head.y - 96,
        shot.gagBadgeBg,
        "rgba(28, 21, 16, 0.94)",
        "#FFE0A3",
        "#C59B5F",
        pop,
        displayFont,
      );
    }
  } else if (actionId === "check_watch_late_walk") {
    // Wristwatch band + little urgency tick lines above wrist!
    const h = rig.frontHand;
    ctx.save();
    ctx.translate(h.x - 4, h.y + 2);
    roundedRectPath(ctx, -9, -9, 18, 18, 5);
    ctx.fillStyle = "#E6BC73";
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    const pop = easeOutBack(clamp01((progress01 - 0.12) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 85, 260, 720),
      rig.head.y - 94,
      shot.gagBadgeBg || "⌚ 08:45 ч. — Бързаш през 5 задачи!",
      "#FFF8EC",
      "#231A14",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "rain_umbrella_stroll") {
    // Stylish domed umbrella held over head + warm golden tropical/musk aura!
    const h = rig.frontHand;
    ctx.save();
    ctx.translate(h.x + 6, h.y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -148 * scale);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -138 * scale, 118 * scale, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = "#2E476B";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.strokeStyle = "#E6BC73";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -138 * scale, 112 * scale, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.restore();

    drawGoldenAromaMotes(ctx, rig.shoulder.x, rig.shoulder.y, localSec, -1, 6);
    if (shot.gagBadgeBg) {
      const pop = easeOutBack(clamp01((progress01 - 0.14) / 0.20));
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 40, 260, 720),
        rig.head.y - 165,
        shot.gagBadgeBg,
        "rgba(28, 21, 16, 0.94)",
        "#FFE0A3",
        "#C59B5F",
        pop,
        displayFont,
      );
    }
  } else if (actionId === "sip_coffee_cafe_table") {
    // Porcelain espresso cup in front hand + warm vanilla/choco swirl motes!
    const h = rig.frontHand;
    ctx.save();
    ctx.translate(h.x + 6, h.y - 8);
    roundedRectPath(ctx, -14, -12, 28, 24, 6);
    ctx.fillStyle = "#FFFDF8";
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, 0, 7, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.restore();

    drawGoldenAromaMotes(ctx, h.x + 18, h.y - 24, localSec, 1, 6);
    const pop = easeOutBack(clamp01((progress01 - 0.16) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 95, 260, 720),
      rig.head.y - 92,
      shot.gagBadgeBg || "☕ Кафе + мек аромат без капка спирт!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "type_laptop_desk_refresh") {
    const refresh = smoothstep((progress01 - 0.46) / 0.18);
    if (refresh > 0.25) {
      draw6mlRollOnBottle(ctx, rig.frontHand.x + 4, rig.frontHand.y - 10, 1.05);
      drawGoldenAromaMotes(ctx, rig.frontHand.x, rig.frontHand.y - 20, localSec, -1, 5);
    }
    const pop = easeOutBack(clamp01((progress01 - 0.16) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 80, 260, 720),
      rig.head.y - 92,
      shot.gagBadgeBg || (refresh > 0.4 ? "✨ 2 сек свежест на бюрото!" : "💻 Дълъг работен ден в офиса..."),
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "car_unlock_pocket_rollon") {
    const pocketReveal = smoothstep((progress01 - 0.44) / 0.20);
    if (pocketReveal < 0.55) {
      // Sleek black car key-fob + golden radio unlock arcs!
      const bh = rig.backHand;
      roundedRectPath(ctx, bh.x - 6, bh.y - 10, 24, 16, 5);
      ctx.fillStyle = "#1E242E";
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.strokeStyle = "#F5B942";
      ctx.lineWidth = 3;
      for (let r = 1; r <= 2; r++) {
        ctx.beginPath();
        ctx.arc(bh.x + 24, bh.y - 2, 14 * r + ((localSec * 30) % 10), -0.6, 0.6);
        ctx.stroke();
      }
    } else {
      draw6mlRollOnBottle(ctx, rig.frontHand.x + 5, rig.frontHand.y - 14, 1.15);
      drawGoldenAromaMotes(ctx, rig.frontHand.x, rig.frontHand.y - 20, localSec, -1, 6);
    }

    const pop = easeOutBack(clamp01((progress01 - 0.16) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 85, 260, 720),
      rig.head.y - 96,
      shot.gagBadgeBg || "🚗 Винаги под ръка в малкия джоб!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "colleague_greet_compliment" && friendRig) {
    // Golden aroma motes drifting gracefully from hero toward impressed colleague!
    drawGoldenAromaMotes(ctx, rig.shoulder.x + 25, rig.shoulder.y - 15, localSec, 1, 6);
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(friendRig.head.x - 45, 280, 720),
      friendRig.head.y - 96,
      shot.gagBadgeBg || "✨ „Чакай... какъв е този аромат?!“",
      "#FFFDF8",
      "#1F1914",
      "#D49B4B",
      pop,
      displayFont,
    );
  } else if (actionId === "hand_over_gift_box_friend" && friendRig) {
    // Box rides exactly between both hands (synced with the friend's receive timing),
    // so both hands visibly grip the left/right edges instead of the box floating above them.
    const reach = smoothstep((progress01 - 0.24) / 0.42);
    const midX = (rig.frontHand.x + friendRig.frontHand.x) * 0.5;
    const midY = (rig.frontHand.y + friendRig.frontHand.y) * 0.5;
    const gx = lerp(rig.frontHand.x + 38, midX, reach);
    const gy = lerp(rig.frontHand.y, midY, reach);
    ctx.save();
    ctx.translate(gx, gy);
    roundedRectPath(ctx, -38, -34, 76, 68, 10);
    ctx.fillStyle = "#241B14";
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = "#E6BC73";
    ctx.stroke();
    ctx.fillStyle = "#E6BC73";
    ctx.fillRect(-7, -34, 14, 68);
    ctx.fillRect(-38, -6, 76, 12);
    ctx.restore();

    const pop = easeOutBack(clamp01((progress01 - 0.24) / 0.22));
    drawComicPillBadge(
      ctx,
      500,
      Math.min(rig.head.y, friendRig.head.y) - 96,
      shot.gagBadgeBg || "🎁 Подарък, който се помни всеки ден!",
      "#1F1914",
      "#FFE0A3",
      "#E6BC73",
      pop,
      displayFont,
    );
  } else if (actionId === "gift_bubbles_eureka") {
    const eureka = smoothstep((progress01 - 0.46) / 0.18);
    if (eureka < 0.85) {
      const bob1 = Math.sin(localSec * 3.8) * 6;
      const bob2 = Math.cos(localSec * 3.4) * 6;
      ctx.save();
      ctx.globalAlpha = 1 - eureka;
      drawComicPillBadge(
        ctx,
        275,
        rig.head.y - 78 + bob1,
        "❌ Пак чорапи?",
        "#FFF6F4",
        "#7A271A",
        "#D96B52",
        1,
        displayFont,
      );
      drawComicPillBadge(
        ctx,
        715,
        rig.head.y - 62 + bob2,
        "❌ Чаша №47?",
        "#FFF6F4",
        "#7A271A",
        "#D96B52",
        1,
        displayFont,
      );
      ctx.restore();
    }
    if (eureka > 0.15) {
      const gx = rig.frontHand.x + 18;
      const gy = rig.frontHand.y - 36;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(eureka, eureka);
      roundedRectPath(ctx, -44, -34, 88, 68, 10);
      ctx.fillStyle = "#241B14";
      ctx.fill();
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = "#E6BC73";
      ctx.stroke();
      ctx.fillStyle = "#E6BC73";
      ctx.fillRect(-7, -34, 14, 68);
      ctx.fillRect(-44, -6, 88, 12);
      ctx.restore();

      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 40, 260, 720),
        rig.head.y - 104,
        shot.gagBadgeBg || "💡 Истински практичен подарък!",
        "#1F1914",
        "#FFE0A3",
        "#E6BC73",
        eureka,
        displayFont,
      );
    }
  } else if (actionId === "heavy_pocket_brick_vs_mini") {
    const swap = smoothstep((progress01 - 0.46) / 0.20);
    if (swap < 0.6) {
      const hx = rig.frontHand.x;
      const hy = rig.frontHand.y;
      roundedRectPath(ctx, hx - 26, hy - 10, 56, 82, 10);
      ctx.fillStyle = "#6E8296";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 115, 250, 730),
        rig.head.y - 84,
        "🧱 Огромен флакон в джоба!",
        "#FFF5F0",
        "#6E2414",
        "#D46548",
        1 - swap,
        displayFont,
      );
    } else {
      draw6mlRollOnBottle(ctx, rig.frontHand.x + 6, rig.frontHand.y - 14, 1.15);
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 95, 250, 720),
        rig.head.y - 92,
        shot.gagBadgeBg || "✨ 6 ml Рол-он • Побира се навсякъде!",
        "#1F1914",
        "#FFE0A3",
        "#C59B5F",
        swap,
        displayFont,
      );
    }
  } else if (
    actionId === "apply_rollon_wrist_closeup" ||
    actionId === "apply_rollon_golden_aura" ||
    actionId === "film_walk_brisk"
  ) {
    if (actionId !== "film_walk_brisk") {
      draw6mlRollOnBottle(
        ctx,
        rig.frontHand.x + 4,
        rig.frontHand.y - 12,
        actionId === "apply_rollon_wrist_closeup" ? 1.25 : 1.05,
      );
    }
    drawGoldenAromaMotes(ctx, rig.shoulder.x, rig.shoulder.y, localSec, -1, 7);

    if (shot.gagBadgeBg) {
      const pop = easeOutBack(clamp01((progress01 - 0.14) / 0.22));
      const badgeY =
        actionId === "apply_rollon_wrist_closeup" ? rig.head.y - 88 : rig.head.y - 96;
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 42, 260, 720),
        badgeY,
        shot.gagBadgeBg,
        "rgba(28, 21, 16, 0.94)",
        "#FFE0A3",
        "#C59B5F",
        pop,
        displayFont,
      );
    }
  } else if (actionId === "rug_slip_whoa") {
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 40, 260, 720),
      rig.head.y - 98,
      shot.gagBadgeBg || "⛸️ Обикновено килимче върху ламинат!",
      "#FFF5F0",
      "#7A2414",
      "#D96040",
      pop,
      displayFont,
    );
  } else if (actionId === "unroll_velvet_rug_smooth" || actionId === "rug_solid_step_check") {
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 98,
      shot.gagBadgeBg || "✓ Силиконови точки • 0% Плъзгане!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  }

  ctx.restore();
}

// ============================================================================
// 10 BESPOKE CEL-SHADED EVERYDAY 2D ENVIRONMENTS (WITH 100% LOCKED FLOOR PHYSICS)
// ============================================================================

function drawLockedPerspectiveFloorSeams(
  ctx: any,
  floorY: number,
  cameraWorldX: number,
  tileW: number,
  strokeStyle: string,
  lineWidth = 2.8,
): void {
  const firstTileIdx = Math.floor((cameraWorldX - 320) / tileW);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  for (let ti = firstTileIdx; ti <= firstTileIdx + 15; ti++) {
    const seamTopX = ti * tileW - cameraWorldX;
    const seamBotX = seamTopX + (seamTopX - W * 0.5) * 0.28;
    ctx.beginPath();
    ctx.moveTo(seamTopX, floorY);
    ctx.lineTo(seamBotX, floorY + 240);
    ctx.stroke();
  }
}

function drawHallwayMirrorMorning(ctx: any, floorY: number): void {
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, "#F4E9D8");
  wallGrad.addColorStop(1, "#E5D3B8");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  ctx.fillStyle = "rgba(255, 248, 224, 0.38)";
  ctx.beginPath();
  ctx.moveTo(140, 0);
  ctx.lineTo(540, 0);
  ctx.lineTo(820, floorY);
  ctx.lineTo(390, floorY);
  ctx.closePath();
  ctx.fill();

  // Arched brass-framed hallway mirror (stationary room camera: 0.00px slip!)
  roundedRectPath(ctx, 210, 640, 230, 410, 115);
  ctx.fillStyle = "#C59B5F";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  roundedRectPath(ctx, 226, 656, 198, 378, 99);
  const mirGrad = ctx.createLinearGradient(226, 656, 424, 1034);
  mirGrad.addColorStop(0, "#D9EAF5");
  mirGrad.addColorStop(0.5, "#F2F8FC");
  mirGrad.addColorStop(1, "#BFD7E8");
  ctx.fillStyle = mirGrad;
  ctx.fill();

  roundedRectPath(ctx, 175, 1110, 300, 32, 8);
  ctx.fillStyle = "#8C5E3C";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = "#6B452A";
  ctx.fillRect(202, 1142, 18, floorY - 1142);
  ctx.fillRect(430, 1142, 18, floorY - 1142);

  roundedRectPath(ctx, 725, floorY - 130, 96, 130, 14);
  ctx.fillStyle = "#C67D53";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3E7A56";
  for (const [lx, ly, lr, ang] of [
    [740, -185, 58, -0.45],
    [777, -210, 66, 0.05],
    [810, -178, 54, 0.5],
  ]) {
    ctx.beginPath();
    ctx.ellipse(lx, floorY + ly, 26, lr, ang, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = "#C9B393";
  ctx.fillRect(-160, floorY - 22, W + 320, 22);
  ctx.fillStyle = "#D9C7AC";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  // Stationary room travertine tile seams so planted feet lock visibly to exact tiles!
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 136, "rgba(75, 58, 40, 0.24)", 2.5);
}

function drawSunnyBoulevardWalk(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY - 180);
  sky.addColorStop(0, "#7FB5D9");
  sky.addColorStop(0.58, "#C9DFEC");
  sky.addColorStop(1, "#F7E1BE");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  const cloudScroll = -((cameraWorldX * 0.12 + tSec * 12) % 900);
  ctx.fillStyle = "rgba(255, 252, 245, 0.84)";
  for (let c = -1; c <= 2; c++) {
    const cx = c * 450 + cloudScroll + 200;
    const cy = 530 + (c % 2) * 55;
    for (const [dx, dy, r] of [
      [0, 0, 46],
      [42, -12, 56],
      [90, 4, 42],
    ]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const bldgPeriod = 520;
  const bldgOffset = -(((cameraWorldX * 0.48) % bldgPeriod + bldgPeriod) % bldgPeriod);
  for (let i = -1; i <= 3; i++) {
    const bx = i * bldgPeriod + bldgOffset;
    const isAlt = Math.abs(i) % 2 === 1;
    ctx.fillStyle = isAlt ? "#E9D6BC" : "#DFC7A7";
    ctx.fillRect(bx + 12, 690, bldgPeriod - 24, floorY - 730);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 12, 690, bldgPeriod - 24, floorY - 730);

    roundedRectPath(ctx, bx + 165, 760, 150, 155, 75);
    ctx.fillStyle = "#D4E4EF";
    ctx.fill();
    ctx.stroke();

    roundedRectPath(ctx, bx + 58, 980, bldgPeriod - 140, 290, 14);
    ctx.fillStyle = "#FFF4DC";
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(197, 155, 95, 0.35)";
    ctx.fillRect(bx + 92, 1185, bldgPeriod - 208, 10);
    for (let b = 0; b < 3; b++) {
      roundedRectPath(ctx, bx + 128 + b * 76, 1132, 26, 52, 6);
      ctx.fillStyle = b === 1 ? "#C59B5F" : "#9A7B56";
      ctx.fill();
    }

    ctx.fillStyle = isAlt ? "#355245" : "#7C3F2C";
    ctx.beginPath();
    ctx.moveTo(bx + 44, 980);
    ctx.lineTo(bx + bldgPeriod - 110, 980);
    ctx.lineTo(bx + bldgPeriod - 92, 1034);
    ctx.lineTo(bx + 26, 1034);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const tx = bx + bldgPeriod - 48;
    ctx.fillStyle = INK;
    ctx.fillRect(tx - 13, floorY - 260, 26, 224);
    ctx.fillStyle = "#5C402B";
    ctx.fillRect(tx - 10, floorY - 260, 20, 220);

    const treePuffs: [number, number, number][] = [
      [tx, floorY - 296, 74],
      [tx - 40, floorY - 260, 54],
      [tx + 42, floorY - 260, 54],
    ];
    ctx.fillStyle = INK;
    for (const [px, py, pr] of treePuffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr + 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#48845A";
    for (const [px, py, pr] of treePuffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#5E9E70";
    ctx.beginPath();
    ctx.arc(tx - 12, floorY - 314, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#DED4C3";
  ctx.fillRect(-160, floorY - 40, W + 320, 40);
  ctx.fillStyle = "#CFC2AE";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 132, "rgba(42, 35, 28, 0.34)", 3);
}

function drawCozyParquetLivingRoom(
  ctx: any,
  floorY: number,
  shot: NurCinemaShotPlan,
  progress01: number,
): void {
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#EFE4D4");
  wall.addColorStop(1, "#DECBB2");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  roundedRectPath(ctx, 620, 620, 290, 420, 16);
  ctx.fillStyle = "#FFFDF6";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = "#CFE6F5";
  ctx.fillRect(638, 638, 120, 184);
  ctx.fillRect(772, 638, 120, 184);
  ctx.fillRect(638, 836, 120, 184);
  ctx.fillRect(772, 836, 120, 184);

  roundedRectPath(ctx, 70, floorY - 250, 390, 190, 28);
  ctx.fillStyle = "#C7B299";
  ctx.fill();
  ctx.stroke();
  roundedRectPath(ctx, 54, floorY - 155, 422, 115, 22);
  ctx.fillStyle = "#DFCCB4";
  ctx.fill();
  ctx.stroke();

  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#BA8856");
  floorGrad.addColorStop(1, "#8F6339");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  ctx.strokeStyle = "rgba(64, 38, 18, 0.28)";
  ctx.lineWidth = 2.2;
  for (let row = 1; row <= 4; row++) {
    const py = floorY + row * 56;
    ctx.beginPath();
    ctx.moveTo(-140, py);
    ctx.lineTo(W + 140, py);
    ctx.stroke();
  }
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 148, "rgba(64, 38, 18, 0.22)", 2.2);

  // Interactive Rug on the parquet floor!
  const isSlipGag = shot.actionId === "rug_slip_whoa";
  const isUnrolling = shot.actionId === "unroll_velvet_rug_smooth";
  const slipShift = isSlipGag ? smoothstep((progress01 - 0.16) / 0.26) * 105 : 0;
  const unrollFrac = isUnrolling ? clamp(0.18 + smoothstep((progress01 - 0.15) / 0.52) * 0.82, 0.18, 1) : 1;

  const rugX = 365 + slipShift;
  const rugY = floorY - 6;
  const rugW = 365 * unrollFrac;
  const rugH = 34;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(rugX + 20, rugY);
  ctx.lineTo(rugX + Math.max(30, rugW - 20), rugY);
  ctx.lineTo(rugX + rugW + 14, rugY + rugH);
  ctx.lineTo(rugX - 14, rugY + rugH);
  ctx.closePath();
  ctx.fillStyle = isSlipGag ? "#8C99A6" : "#EFE3CE";
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = isSlipGag ? INK : "#C59B5F";
  ctx.stroke();

  if (isUnrolling && unrollFrac < 0.98) {
    // Rolled plush cylinder at leading edge as rug unrolls!
    const rollR = 22 * (1.15 - unrollFrac * 0.65);
    ctx.beginPath();
    ctx.ellipse(rugX + rugW, rugY + rugH * 0.45, rollR * 0.75, rollR, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#DFC9A6";
    ctx.fill();
    ctx.strokeStyle = "#B87C44";
    ctx.stroke();
  } else if (!isSlipGag) {
    ctx.strokeStyle = "#B87C44";
    ctx.lineWidth = 3;
    ctx.strokeRect(rugX + 22, rugY + 8, Math.max(20, rugW - 44), rugH - 16);
  } else if (slipShift > 8) {
    ctx.strokeStyle = "#FFF8EB";
    ctx.lineWidth = 3.5;
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.moveTo(rugX - 28 - s * 18, rugY + 8 + s * 9);
      ctx.lineTo(rugX - 88 - s * 22, rugY + 8 + s * 9);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawElevatorOfficeLobby(ctx: any, floorY: number, cameraWorldX: number): void {
  const px = -(((cameraWorldX * 0.45) % 440 + 440) % 440);
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#DCE4EC");
  wall.addColorStop(1, "#C4D0DC");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  ctx.fillStyle = "#7D8B9B";
  ctx.fillRect(-160, floorY - 36, W + 320, 36);

  for (let e = -1; e <= 2; e++) {
    const ex = 190 + e * 440 + px;
    roundedRectPath(ctx, ex, 720, 270, floorY - 720, 8);
    ctx.fillStyle = "#9BA8B8";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = "#B5C2D1";
    ctx.fillRect(ex + 14, 736, 116, floorY - 738);
    ctx.fillRect(ex + 140, 736, 116, floorY - 738);

    roundedRectPath(ctx, ex + 85, 662, 100, 38, 10);
    ctx.fillStyle = "#18202B";
    ctx.fill();
    ctx.fillStyle = "#F5B95F";
    ctx.beginPath();
    ctx.arc(ex + 135, 681, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#E7E2D8";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 140, "rgba(40, 50, 65, 0.25)", 2.6);
}

function drawParkAvenueBreeze(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#8EC5C0");
  sky.addColorStop(0.55, "#DCEAD6");
  sky.addColorStop(1, "#F7E6C4");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  const hillShift = -((cameraWorldX * 0.25) % 700);
  ctx.fillStyle = "#8BB58A";
  ctx.beginPath();
  ctx.moveTo(-200, floorY);
  for (let hx = -200; hx <= W + 400; hx += 180) {
    ctx.quadraticCurveTo(hx + 90 + hillShift * 0.2, floorY - 260, hx + 180, floorY - 160);
  }
  ctx.lineTo(W + 400, floorY);
  ctx.closePath();
  ctx.fill();

  const period = 480;
  const midOff = -(((cameraWorldX * 0.55) % period + period) % period);
  for (let i = -1; i <= 3; i++) {
    const tx = i * period + midOff + 120;
    ctx.fillStyle = INK;
    ctx.fillRect(tx - 16, floorY - 330, 32, 330);
    ctx.fillStyle = "#5B402D";
    ctx.fillRect(tx - 13, floorY - 330, 26, 330);

    const parkPuffs: [number, number, number][] = [
      [tx, floorY - 370, 94],
      [tx - 54, floorY - 325, 66],
      [tx + 56, floorY - 325, 66],
    ];
    ctx.fillStyle = INK;
    for (const [px, py, pr] of parkPuffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr + 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#487F56";
    for (const [px, py, pr] of parkPuffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#5E9A6C";
    ctx.beginPath();
    ctx.arc(tx - 18, floorY - 392, 52, 0, Math.PI * 2);
    ctx.fill();

    const bx = tx + 190;
    ctx.fillStyle = "#8C5835";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundedRectPath(ctx, bx, floorY - 115, 165, 24, 6);
    ctx.fill();
    ctx.stroke();
    roundedRectPath(ctx, bx - 6, floorY - 76, 177, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2A3038";
    ctx.fillRect(bx + 16, floorY - 58, 10, 58);
    ctx.fillRect(bx + 138, floorY - 58, 10, 58);
  }

  ctx.fillStyle = "#7BA479";
  ctx.fillRect(-160, floorY - 22, W + 320, 22);
  ctx.fillStyle = "#D4C6B0";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 128, "rgba(55, 45, 34, 0.30)", 2.8);

  ctx.fillStyle = "#D99B4E";
  for (let l = 0; l < 5; l++) {
    const lx = (((l * 240 - tSec * 55) % (W + 120)) + (W + 120)) % (W + 120) - 60;
    const ly = 640 + l * 130 + Math.sin(tSec * 2.5 + l) * 28;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 11, 5.5, tSec * 1.8 + l, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBoutiqueGiftLounge(ctx: any, floorY: number, tSec: number): void {
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#2B221B");
  wall.addColorStop(1, "#453427");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  const glow = ctx.createRadialGradient(800, 960, 20, 800, 960, 440);
  glow.addColorStop(0, "rgba(255, 214, 138, 0.42)");
  glow.addColorStop(1, "rgba(255, 214, 138, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(280, 500, 780, 960);

  roundedRectPath(ctx, 135, 650, 260, 390, 18);
  ctx.fillStyle = "#1B2940";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#C59B5F";
  ctx.stroke();
  for (let b = 0; b < 6; b++) {
    ctx.fillStyle = `rgba(255, 216, 135, ${(0.35 + 0.15 * Math.sin(tSec * 2 + b)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(175 + (b % 3) * 82, 730 + Math.floor(b / 3) * 145, 14 + (b % 2) * 7, 0, Math.PI * 2);
    ctx.fill();
  }

  roundedRectPath(ctx, 735, 1120, 180, floorY - 1120, 10);
  ctx.fillStyle = "#69462C";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = "#F5D79C";
  ctx.beginPath();
  ctx.moveTo(785, 920);
  ctx.lineTo(855, 920);
  ctx.lineTo(880, 1005);
  ctx.lineTo(760, 1005);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#C59B5F";
  ctx.fillRect(814, 1005, 12, 115);

  ctx.fillStyle = "#593C27";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 140, "rgba(255, 218, 155, 0.14)", 2.4);
}

/**
 * NEW SCENE 7: `modern_cafe_terrace` — Sunlit Bulgarian café terrace with bistro umbrella, chair & table!
 */
function drawModernCafeTerrace(
  ctx: any,
  floorY: number,
  isSeatedAtTable: boolean,
  heroX: number,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#8FC1D8");
  sky.addColorStop(0.55, "#F3E4CE");
  sky.addColorStop(1, "#EAD1B0");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Café warm brick & glass bakery/coffee storefront backdrop
  ctx.fillStyle = "#F7EFE2";
  ctx.fillRect(60, 660, 960, floorY - 660);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(60, 660, 960, floorY - 660);

  roundedRectPath(ctx, 130, 770, 340, 340, 16);
  ctx.fillStyle = "#FFF5DC";
  ctx.fill();
  ctx.stroke();

  roundedRectPath(ctx, 560, 770, 360, 340, 16);
  ctx.fillStyle = "#FFF5DC";
  ctx.fill();
  ctx.stroke();

  // Striped café canopy awning
  for (let s = 0; s < 8; s++) {
    ctx.fillStyle = s % 2 === 0 ? "#7A3E26" : "#FFF8EC";
    ctx.beginPath();
    ctx.moveTo(50 + s * 122, 660);
    ctx.lineTo(172 + s * 122, 660);
    ctx.lineTo(160 + s * 122, 735);
    ctx.lineTo(38 + s * 122, 735);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Warm terracotta patio tiles (stationary camera)
  ctx.fillStyle = "#C8A482";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 136, "rgba(68, 44, 24, 0.25)", 2.6);

  if (isSeatedAtTable) {
    // Wrought-iron café chair behind seated hero
    const chairX = heroX - 18;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(chairX - 42, floorY);
    ctx.lineTo(chairX - 32, floorY - 140);
    ctx.lineTo(chairX - 42, floorY - 290);
    ctx.moveTo(chairX + 36, floorY);
    ctx.lineTo(chairX + 28, floorY - 140);
    ctx.moveTo(chairX - 40, floorY - 140);
    ctx.lineTo(chairX + 36, floorY - 140);
    ctx.stroke();
  }
}

function drawModernCafeForegroundTable(ctx: any, floorY: number, tableX: number): void {
  // Bistro round table drawn in foreground over seated knees!
  ctx.save();
  ctx.fillStyle = "#232830";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.fillRect(tableX - 8, floorY - 192, 16, 192);
  roundedRectPath(ctx, tableX - 58, floorY - 14, 116, 14, 6);
  ctx.fill();
  ctx.stroke();

  roundedRectPath(ctx, tableX - 125, floorY - 208, 250, 24, 12);
  ctx.fillStyle = "#F5EDE0";
  ctx.fill();
  ctx.stroke();

  // Small saucer & pastry plate on café table
  roundedRectPath(ctx, tableX + 18, floorY - 222, 68, 14, 6);
  ctx.fillStyle = "#E6BC73";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * NEW SCENE 8: `home_office_desk` — Clean modern sunlit study/office workspace!
 */
function drawHomeOfficeDeskBg(
  ctx: any,
  floorY: number,
  isSeated: boolean,
  heroX: number,
): void {
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#E4ECF2");
  wall.addColorStop(1, "#CFDCE6");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Floating oak bookshelves with books
  for (let sh = 0; sh < 2; sh++) {
    const sy = 690 + sh * 155;
    roundedRectPath(ctx, 130, sy, 320, 20, 6);
    ctx.fillStyle = "#8C5E3C";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    const bookColors = ["#2E476B", "#C59B5F", "#487F56", "#8F4A32"];
    for (let b = 0; b < 4; b++) {
      roundedRectPath(ctx, 155 + b * 34, sy - 68 + (b % 2) * 10, 26, 68 - (b % 2) * 10, 4);
      ctx.fillStyle = bookColors[(b + sh) % bookColors.length];
      ctx.fill();
      ctx.stroke();
    }
  }

  // Sunlit office window on right
  roundedRectPath(ctx, 630, 640, 280, 380, 14);
  ctx.fillStyle = "#F8FCFF";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#D4E9F7";
  ctx.fillRect(648, 658, 244, 344);

  // Warm oak floor
  ctx.fillStyle = "#C59B6D";
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 142, "rgba(60, 38, 18, 0.22)", 2.4);

  if (isSeated) {
    // Ergonomic office chair backrest behind hero
    const cx = heroX - 24;
    roundedRectPath(ctx, cx - 38, floorY - 310, 62, 165, 18);
    ctx.fillStyle = "#2E3642";
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1E232B";
    ctx.fillRect(cx - 10, floorY - 145, 16, 145);
  }
}

function drawHomeOfficeDeskForeground(ctx: any, floorY: number, deskX: number): void {
  ctx.save();
  // Sleek walnut desk + open silver laptop
  roundedRectPath(ctx, deskX - 130, floorY - 204, 310, 24, 8);
  ctx.fillStyle = "#7C5233";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = "#2B313B";
  ctx.fillRect(deskX - 105, floorY - 180, 18, 180);
  ctx.fillRect(deskX + 140, floorY - 180, 18, 180);

  // Laptop base + tilted screen facing hero (left)
  ctx.fillStyle = "#B8C4D0";
  roundedRectPath(ctx, deskX - 45, floorY - 216, 115, 12, 4);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(deskX + 52, floorY - 216);
  ctx.lineTo(deskX + 86, floorY - 318);
  ctx.lineTo(deskX + 98, floorY - 314);
  ctx.lineTo(deskX + 66, floorY - 216);
  ctx.closePath();
  ctx.fillStyle = "#8FA0B2";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * NEW SCENE 9: `parked_car_street` — Sleek modern cel-shaded sedan parked by boulevard curb!
 */
function drawParkedCarStreet(
  ctx: any,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
  isUnlockBlink: boolean,
  progress01: number,
): void {
  drawSunnyBoulevardWalk(ctx, floorY, cameraWorldX, tSec);

  // Sleek cel-shaded modern navy-slate coupe parked on right half of street
  const carX = 555 - cameraWorldX * 0.85;
  const carY = floorY - 12;
  ctx.save();
  ctx.translate(carX, carY);

  // Car ground shadow
  ctx.fillStyle = "rgba(15, 18, 24, 0.32)";
  ctx.beginPath();
  ctx.ellipse(210, 6, 235, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lower body + roofline
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(8, -112, 68, -122);
  ctx.lineTo(148, -205);
  ctx.lineTo(318, -205);
  ctx.lineTo(396, -122);
  ctx.quadraticCurveTo(432, -108, 436, -52);
  ctx.closePath();
  ctx.fillStyle = "#2A3E59";
  ctx.fill();
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Tinted side windows
  ctx.beginPath();
  ctx.moveTo(156, -190);
  ctx.lineTo(306, -190);
  ctx.lineTo(366, -125);
  ctx.lineTo(95, -125);
  ctx.closePath();
  ctx.fillStyle = "#BFD6E8";
  ctx.fill();
  ctx.stroke();

  // Headlight amber unlock blink!
  const blinkOn = isUnlockBlink && progress01 < 0.46 && Math.sin(tSec * 22) > -0.2;
  roundedRectPath(ctx, 4, -98, 26, 20, 6);
  ctx.fillStyle = blinkOn ? "#FFD15C" : "#F5E9CE";
  ctx.fill();
  ctx.stroke();
  if (blinkOn) {
    const hg = ctx.createRadialGradient(12, -88, 4, 12, -88, 95);
    hg.addColorStop(0, "rgba(255, 212, 92, 0.78)");
    hg.addColorStop(1, "rgba(255, 212, 92, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(12, -88, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wheels + alloy rims
  for (const wx of [92, 344]) {
    ctx.beginPath();
    ctx.arc(wx, -42, 44, 0, Math.PI * 2);
    ctx.fillStyle = "#1E2229";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx, -42, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#D4DCE6";
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * NEW SCENE 10: `rainy_city_umbrella` — Cozy rainy city avenue with warm glowing windows & reflections!
 */
function drawRainyCityUmbrella(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#3D5166");
  sky.addColorStop(0.58, "#62798F");
  sky.addColorStop(1, "#8BA0B2");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  const bldgPeriod = 500;
  const bldgOff = -(((cameraWorldX * 0.46) % bldgPeriod + bldgPeriod) % bldgPeriod);
  for (let i = -1; i <= 3; i++) {
    const bx = i * bldgPeriod + bldgOff;
    ctx.fillStyle = i % 2 === 0 ? "#526375" : "#465668";
    ctx.fillRect(bx + 14, 680, bldgPeriod - 28, floorY - 710);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 14, 680, bldgPeriod - 28, floorY - 710);

    // Warm golden lit café/shop windows contrasting cozily against the rain!
    roundedRectPath(ctx, bx + 64, 960, bldgPeriod - 148, 285, 14);
    ctx.fillStyle = "#FFE5A8";
    ctx.fill();
    ctx.stroke();
  }

  // Wet glossy slate pavement + warm window reflections + 1:1 locked tile seams!
  ctx.fillStyle = "#5B6B7C";
  ctx.fillRect(-160, floorY - 34, W + 320, 34);
  const wetGrad = ctx.createLinearGradient(0, floorY, 0, H);
  wetGrad.addColorStop(0, "#4B5A6B");
  wetGrad.addColorStop(1, "#323D4A");
  ctx.fillStyle = wetGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  ctx.fillStyle = "rgba(255, 224, 150, 0.16)";
  for (let i = -1; i <= 3; i++) {
    const bx = i * bldgPeriod + bldgOff;
    ctx.fillRect(bx + 80, floorY + 8, bldgPeriod - 180, 140);
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 132, "rgba(20, 26, 34, 0.36)", 3);

  // Diagonal animated rain streaks
  ctx.strokeStyle = "rgba(225, 238, 250, 0.46)";
  ctx.lineWidth = 2.2;
  for (let r = 0; r < 52; r++) {
    const rx = (((r * 97 - tSec * 320) % (W + 240)) + (W + 240)) % (W + 240) - 120;
    const ry = (((r * 173 + tSec * 1150) % (H + 200)) + (H + 200)) % (H + 200) - 100;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 18, ry + 58);
    ctx.stroke();
  }
}

// ============================================================================
// MAIN SHOT RENDERER (60FPS DETERMINISTIC MULTI-CAMERA COMPOSITOR)
// ============================================================================

function isPureWalkingAction(
  actionId: NurCinemaActionId,
): actionId is
  | "film_walk_brisk"
  | "film_walk_carrying_bag"
  | "check_watch_late_walk"
  | "rain_umbrella_stroll" {
  return (
    actionId === "film_walk_brisk" ||
    actionId === "film_walk_carrying_bag" ||
    actionId === "check_watch_late_walk" ||
    actionId === "rain_umbrella_stroll"
  );
}

function resolveCameraFramingTransform(
  shot: NurCinemaShotPlan,
  rig: SolvedCinemaRig,
  friendRig: SolvedCinemaRig | null,
  progress01: number,
): { zoom: number; focusX: number; focusY: number; screenX: number; screenY: number } {
  const framing: NurCameraFramingId =
    shot.framing ||
    (shot.actionId === "apply_rollon_wrist_closeup" ||
    shot.actionId === "sniff_wrist_vanished_closeup"
      ? "closeup_wrist_prop"
      : isPureWalkingAction(shot.actionId)
        ? "dynamic_tracking"
        : shot.shotIndex % 2 === 1
          ? "medium_knee_up"
          : "wide_establishing");

  const u = smoothstep(progress01);

  if (framing === "closeup_wrist_prop") {
    // True waist/chest-up close-up (2.12x-2.28x) on hero's wrist & 6ml roll-on bottle while keeping top captions clear!
    return {
      zoom: lerp(2.12, 2.28, u),
      focusX: clamp(rig.chest.x + 28, 300, 700),
      focusY: clamp(rig.chest.y + 10, 1020, 1240),
      screenX: 515,
      screenY: 1360,
    };
  }

  if (framing === "medium_knee_up") {
    const midX = friendRig ? (rig.pelvis.x + friendRig.pelvis.x) * 0.5 : rig.pelvis.x + 30;
    return {
      zoom: lerp(1.42, 1.52, u),
      focusX: clamp(midX, 320, 680),
      focusY: 1190,
      screenX: 515,
      screenY: 1435,
    };
  }

  if (framing === "dynamic_tracking") {
    return {
      zoom: lerp(shot.cameraZoomStart || 1.04, shot.cameraZoomEnd || 1.12, u),
      focusX: W * 0.5,
      focusY: 1165,
      screenX: W * 0.5,
      screenY: 1185,
    };
  }

  // wide_establishing
  return {
    zoom: lerp(shot.cameraZoomStart || 0.98, shot.cameraZoomEnd || 1.04, u),
    focusX: W * 0.5,
    focusY: 1160,
    screenX: W * 0.5,
    screenY: 1160,
  };
}

export function renderNurCinemaStoryFrame(params: {
  ctx: any;
  shots: NurCinemaShotPlan[];
  tSec: number;
  voiceEnergy: number;
  displayFont: string;
  hideHero?: boolean;
}): void {
  const { ctx, shots, tSec, voiceEnergy, displayFont, hideHero = false } = params;
  if (!shots.length) return;

  let active = shots[shots.length - 1];
  if (tSec < shots[0].startSec) {
    active = shots[0];
  } else {
    let matched = false;
    for (const s of shots) {
      if (tSec >= s.startSec && tSec < s.endSec) {
        active = s;
        matched = true;
        break;
      }
    }
    if (!matched) {
      for (let i = 0; i < shots.length - 1; i++) {
        if (tSec >= shots[i].endSec && tSec < shots[i + 1].startSec) {
          active = shots[i];
          break;
        }
      }
    }
  }

  const localSec = Math.max(0, tSec - active.startSec);
  const dur = Math.max(0.25, active.endSec - active.startSec);
  const progress01 = clamp01(localSec / dur);

  const floorY = 1495;
  const heroScale = 1.28;
  const stationaryRoom = isNurStationaryRoomScene(active.sceneId);

  let rig: SolvedCinemaRig;
  let friendRig: SolvedCinemaRig | null = null;
  let cameraWorldX = 0;
  let screenHeroX = 460;

  if (isPureWalkingAction(active.actionId)) {
    const stepHz = active.actionId === "check_watch_late_walk" ? 2.02 : DEFAULT_STEP_HZ;
    const carryMode: WalkCarryMode =
      active.actionId === "film_walk_carrying_bag"
        ? "shopping_bag"
        : active.actionId === "check_watch_late_walk"
          ? "check_watch"
          : active.actionId === "rain_umbrella_stroll"
            ? "umbrella"
            : active.shotIndex >= 3
              ? "rollon_glow"
              : "none";

    const rawTau = localSec * stepHz;
    const maxRoomTau = stationaryRoom
      ? Math.max(0.5, (W - 180 - 215) / (STEP_STRIDE_LOCAL * heroScale))
      : Infinity;
    const tau = Math.min(rawTau, maxRoomTau);
    const solved = solveZeroSlipFilmWalkLocal({
      tau,
      voiceEnergy,
      carryMode,
    });
    const worldWalkPx = solved.pelvisLocalX * heroScale;

    if (stationaryRoom) {
      // STATIONARY ROOM CAMERA: cameraWorldX = 0, hero crosses room at EXACT 100% 1:1 world stride (0.00px slip!) within [180, W-180]
      cameraWorldX = 0;
      screenHeroX = clamp(215 + worldWalkPx, 180, W - 180);
    } else {
      // OUTDOOR / CORRIDOR TRACKING CAMERA: floor tiles scroll at EXACT 100% 1:1 (worldWalkPx - deltaScreenX)!
      screenHeroX = 395 + Math.min(220, worldWalkPx * 0.16);
      cameraWorldX = worldWalkPx - (screenHeroX - 395);
    }
    rig = toWorldRig(solved.rigLocal, screenHeroX, floorY, heroScale, worldWalkPx, 1);
  } else {
    const solved = solveActingPoseLocal({
      actionId: active.actionId,
      localSec,
      progress01,
      voiceEnergy,
    });
    const worldOffsetPx = solved.offsetX * heroScale;
    const isTwoChar =
      active.actionId === "colleague_greet_compliment" ||
      active.actionId === "hand_over_gift_box_friend";
    const baseScreenX = isTwoChar
      ? 330
      : active.actionId === "car_unlock_pocket_rollon"
        ? 340
        : active.actionId === "sip_coffee_cafe_table" ||
            active.actionId === "type_laptop_desk_refresh"
          ? 380
          : active.actionId === "rug_slip_whoa" || active.actionId === "unroll_velvet_rug_smooth"
            ? 410
            : 455;

    screenHeroX = baseScreenX + worldOffsetPx;
    cameraWorldX = 0;
    rig = toWorldRig(solved.rigLocal, screenHeroX, floorY, heroScale, worldOffsetPx, 1);

    if (
      active.actionId === "colleague_greet_compliment" ||
      active.actionId === "hand_over_gift_box_friend"
    ) {
      const friendLocal = solveFriendCharacterLocal({
        actionId: active.actionId,
        localSec,
        progress01,
        voiceEnergy,
      });
      // Gift handover: friend stands close enough that BOTH hands meet the box edges (no floating gap)
      const friendX = active.actionId === "hand_over_gift_box_friend" ? 575 : 675;
      friendRig = toWorldRig(friendLocal, friendX, floorY, heroScale * 0.98, 0, -1);
    }
  }

  const cam = resolveCameraFramingTransform(active, rig, friendRig, progress01);

  ctx.save();
  ctx.translate(cam.screenX, cam.screenY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.focusX, -cam.focusY);

  const isSeatedCafe = active.actionId === "sip_coffee_cafe_table";
  const isSeatedDesk = active.actionId === "type_laptop_desk_refresh";

  switch (active.sceneId) {
    case "hallway_mirror_morning":
      drawHallwayMirrorMorning(ctx, floorY);
      break;
    case "sunny_boulevard_walk":
      drawSunnyBoulevardWalk(ctx, floorY, cameraWorldX, tSec);
      break;
    case "cozy_parquet_living_room":
      drawCozyParquetLivingRoom(ctx, floorY, active, progress01);
      break;
    case "elevator_office_lobby":
      drawElevatorOfficeLobby(ctx, floorY, cameraWorldX);
      break;
    case "park_avenue_breeze":
      drawParkAvenueBreeze(ctx, floorY, cameraWorldX, tSec);
      break;
    case "modern_cafe_terrace":
      drawModernCafeTerrace(ctx, floorY, isSeatedCafe, screenHeroX);
      break;
    case "home_office_desk":
      drawHomeOfficeDeskBg(ctx, floorY, isSeatedDesk, screenHeroX);
      break;
    case "parked_car_street":
      drawParkedCarStreet(
        ctx,
        floorY,
        cameraWorldX,
        tSec,
        active.actionId === "car_unlock_pocket_rollon",
        progress01,
      );
      break;
    case "rainy_city_umbrella":
      drawRainyCityUmbrella(ctx, floorY, cameraWorldX, tSec);
      break;
    case "boutique_gift_lounge":
    default:
      drawBoutiqueGiftLounge(ctx, floorY, tSec);
      break;
  }

  if (!hideHero) {
    drawCinemaHeroCharacter(ctx, rig, heroScale, active.outfitId, active.hasKufi);

    if (friendRig) {
      const friendOutfit = active.friendOutfitId || pickContrastOutfit(active.outfitId);
      drawCinemaHeroCharacter(
        ctx,
        friendRig,
        heroScale * 0.98,
        friendOutfit,
        !active.hasKufi,
      );
    }

    if (active.sceneId === "modern_cafe_terrace" && isSeatedCafe) {
      drawModernCafeForegroundTable(ctx, floorY, screenHeroX + 150);
    }
    if (active.sceneId === "home_office_desk" && isSeatedDesk) {
      drawHomeOfficeDeskForeground(ctx, floorY, screenHeroX + 145);
    }

    drawActionPropsAndGags(
      ctx,
      active,
      rig,
      friendRig,
      localSec,
      progress01,
      heroScale,
      displayFont,
    );
  }

  ctx.restore();

  if (active.shotIndex > 0 && localSec < 0.12) {
    const flash = (1 - localSec / 0.12) * 0.16;
    ctx.fillStyle = `rgba(255, 248, 236, ${flash.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ============================================================================
// 100% LIVE PARAMETRIC 2-BONE IK COMMERCIAL HERO & LIVE SET-PIECES
// (ZERO PRE-RECORDED ACTIONS!)
// ============================================================================

/**
 * Hands may never be raised more than ~45 local px above the shoulder line (no "hands up over the head"
 * glitches when handing over a gift box / holding props) — AI-written dy/worldY targets are clamped here.
 */
const MAX_HAND_RAISE_ABOVE_SHOULDER = -45;
function limitHandRaise(target: Vec2, shoulder: Vec2): Vec2 {
  return { x: target.x, y: Math.max(target.y, shoulder.y + MAX_HAND_RAISE_ABOVE_SHOULDER) };
}

export interface NurLiveHandTarget {
  dx?: number;
  dy?: number;
  worldX?: number;
  worldY?: number;
  elbowBend?: 1 | -1;
}

export interface NurLiveKinematicPose {
  locomotion?: "stand" | "walk" | "crouch" | "sit_chair";
  crouch?: number;
  strideSpread?: number;
  torsoLean?: number;
  headTilt?: number;
  chestTwist?: number;
  frontHand?: NurLiveHandTarget;
  backHand?: NurLiveHandTarget;
  walk?: {
    startX?: number;
    endX?: number;
    stepHz?: number;
    /** Optional simultaneous world backdrop scroll distance (px over beat p=0..1) so outdoor scrolling walks maintain 0.000px foot slip! */
    worldScrollPx?: number;
  };
}

export interface NurLiveHeroAnchors {
  x: number;
  floorY: number;
  scale: number;
  facing: 1 | -1;
  head: { x: number; y: number; r: number };
  shoulder: { x: number; y: number };
  chest: { x: number; y: number };
  pelvis: { x: number; y: number };
  frontHand: { x: number; y: number };
  backHand: { x: number; y: number };
  walkWorldPx: number;
}

export function drawNurLiveKinematicHero(
  ctx: any,
  opts: {
    x: number;
    floorY: number;
    scale?: number;
    facing?: 1 | -1;
    tSec: number;
    progress01: number;
    shotDurationSec?: number;
    voiceEnergy?: number;
    outfitId?: NurOutfitPaletteId;
    hasKufi?: boolean;
    pose: NurLiveKinematicPose;
  },
): NurLiveHeroAnchors {
  const scale = clamp(Number.isFinite(opts.scale) ? (opts.scale as number) : 1.28, 0.72, 2.25);
  const floorY = clamp(Number.isFinite(opts.floorY) ? opts.floorY : 1495, 950, 1820);
  const tSec = Number.isFinite(opts.tSec) ? opts.tSec : 0;
  const p = clamp01(Number.isFinite(opts.progress01) ? opts.progress01 : 0);
  const dur = Math.max(0.8, Number.isFinite(opts.shotDurationSec) ? (opts.shotDurationSec as number) : 2.8);
  const voice = clamp01(Number.isFinite(opts.voiceEnergy ?? 0) ? (opts.voiceEnergy ?? 0) : 0.35);
  const outfitId: NurOutfitPaletteId = opts.outfitId || "espresso_gold";
  const hasKufi = Boolean(opts.hasKufi);
  const live = opts.pose || {};
  const loco = live.locomotion || "stand";

  let facing: 1 | -1 = opts.facing === -1 ? -1 : 1;
  let originX = clamp(Number.isFinite(opts.x) ? opts.x : 460, 80, W - 80);
  let walkWorldPx = 0;

  let rigLocal: Omit<SolvedCinemaRig, "walkDistanceWorldPx" | "facing">;

  const lean = clamp(Number.isFinite(live.torsoLean) ? (live.torsoLean as number) : 0.05, -0.36, 0.86);
  const headTilt = clamp(
    Number.isFinite(live.headTilt) ? (live.headTilt as number) : lean * 0.55,
    -0.50,
    0.58,
  );
  const crouch01 = clamp01(
    Number.isFinite(live.crouch) ? (live.crouch as number) : loco === "crouch" ? 0.58 : 0,
  );
  const breath = Math.sin(tSec * 2.5);

  if (loco === "walk") {
    const stepWorld = STEP_STRIDE_LOCAL * scale;
    let tau: number;
    const scrollPx = Number.isFinite(live.walk?.worldScrollPx)
      ? Math.abs(live.walk?.worldScrollPx as number)
      : 0;
    const hasExplicitSpan =
      Boolean(live.walk) &&
      ((Number.isFinite(live.walk?.startX) &&
        Number.isFinite(live.walk?.endX) &&
        Math.abs((live.walk?.endX as number) - (live.walk?.startX as number)) + scrollPx > 10) ||
        scrollPx > 10);
    if (hasExplicitSpan) {
      const sx = Number.isFinite(live.walk?.startX) ? (live.walk?.startX as number) : originX;
      const ex = Number.isFinite(live.walk?.endX) ? (live.walk?.endX as number) : sx;
      if (Math.abs(ex - sx) > 1) {
        facing = ex >= sx ? 1 : -1;
      }
      const totalSteps = (Math.abs(ex - sx) + scrollPx) / Math.max(16, stepWorld);
      tau = p * totalSteps;
      const solvedWalk = solveZeroSlipFilmWalkLocal({ tau, voiceEnergy: voice, carryMode: "none" });
      walkWorldPx = solvedWalk.pelvisLocalX * scale;
      originX = sx + facing * (walkWorldPx - p * scrollPx);
      rigLocal = solvedWalk.rigLocal;
    } else {
      const stepHz = clamp(live.walk?.stepHz ?? DEFAULT_STEP_HZ, 1.0, 2.7);
      tau = p * dur * stepHz;
      const solvedWalk = solveZeroSlipFilmWalkLocal({ tau, voiceEnergy: voice, carryMode: "none" });
      walkWorldPx = solvedWalk.pelvisLocalX * scale;
      const totalSpan = dur * stepHz * stepWorld;
      const startX = clamp(originX - facing * totalSpan * 0.42, 140, W - 140);
      originX = clamp(startX + facing * walkWorldPx, 110, W - 110);
      rigLocal = solvedWalk.rigLocal;
    }

    // Apply live upper-body spine & head overrides cleanly onto zero-slip lower body
    if (Number.isFinite(live.torsoLean) || Number.isFinite(live.headTilt) || Number.isFinite(live.chestTwist)) {
      const lowerA = lean * 0.6;
      const upperA = lean;
      const chest: Vec2 = {
        x: rigLocal.pelvis.x + Math.sin(lowerA) * LOWER_SPINE,
        y: rigLocal.pelvis.y - Math.cos(lowerA) * LOWER_SPINE,
      };
      const shoulder: Vec2 = {
        x: chest.x + Math.sin(upperA) * UPPER_SPINE,
        y: chest.y - Math.cos(upperA) * UPPER_SPINE,
      };
      const neckA = lerp(upperA, headTilt, 0.5);
      const neck: Vec2 = {
        x: shoulder.x + Math.sin(neckA) * 11,
        y: shoulder.y - Math.cos(neckA) * 11,
      };
      const head: Vec2 = {
        x: shoulder.x + Math.sin(neckA) * NECK_LEN,
        y: shoulder.y - Math.cos(neckA) * NECK_LEN,
      };
      const twist = clamp(
        Number.isFinite(live.chestTwist) ? (live.chestTwist as number) : rigLocal.chestTwist,
        -1,
        1,
      );
      const spread = 4.5 + twist * 3.2;
      const newBackShoulder: Vec2 = { x: shoulder.x - spread, y: shoulder.y + SHOULDER_DROP };
      const newFrontShoulder: Vec2 = { x: shoulder.x + spread, y: shoulder.y + SHOULDER_DROP };
      const backShiftX = newBackShoulder.x - rigLocal.backShoulder.x;
      const backShiftY = newBackShoulder.y - rigLocal.backShoulder.y;
      const frontShiftX = newFrontShoulder.x - rigLocal.frontShoulder.x;
      const frontShiftY = newFrontShoulder.y - rigLocal.frontShoulder.y;
      rigLocal = {
        ...rigLocal,
        chest,
        shoulder,
        neck,
        head,
        headPitch: headTilt + voice * 0.025,
        chestTwist: twist,
        backShoulder: newBackShoulder,
        backElbow: { x: rigLocal.backElbow.x + backShiftX, y: rigLocal.backElbow.y + backShiftY },
        backHand: { x: rigLocal.backHand.x + backShiftX, y: rigLocal.backHand.y + backShiftY },
        frontShoulder: newFrontShoulder,
        frontElbow: { x: rigLocal.frontElbow.x + frontShiftX, y: rigLocal.frontElbow.y + frontShiftY },
        frontHand: { x: rigLocal.frontHand.x + frontShiftX, y: rigLocal.frontHand.y + frontShiftY },
      };
    }
  } else {
    const spread = clamp(Number.isFinite(live.strideSpread) ? (live.strideSpread as number) : 30, 10, 62);
    const isSeated = loco === "sit_chair";

    // buildRollingFootFromGroundContact takes groundBallX (which is SHOE_BALL_FWD=+22px ahead of ankle).
    // Compensate by +SHOE_BALL_FWD so standing ankles straddle the pelvis naturally and seated shins drop vertically!
    const backBallX = isSeated ? 72 : -spread * 0.45 + SHOE_BALL_FWD;
    const frontBallX = isSeated ? 88 : spread * 0.55 + SHOE_BALL_FWD;
    const backFoot = buildRollingFootFromGroundContact(backBallX, 0, 0);
    const frontFoot = buildRollingFootFromGroundContact(frontBallX, 0, 0);

    // Upright stand pelvis height sits cleanly just under full leg extension (~16° relaxed knee micro-bend)
    // and automatically adapts to wide strideSpread so neither leg ever exceeds 2-bone IK reach.
    const maxStandDx = Math.max(
      Math.abs(backFoot.ankle.x - -3.8),
      Math.abs(frontFoot.ankle.x - 3.8),
    );
    const targetStandReach = (THIGH_LEN + SHIN_LEN) * 0.986; // 167.62 < 168.98 maxReach
    const standPelvisY =
      -SHOE_SOLE_H - Math.sqrt(Math.max(130 * 130, targetStandReach * targetStandReach - maxStandDx * maxStandDx));
    const pelvis: Vec2 = isSeated
      ? { x: -16, y: -116 + breath * 0.8 }
      : { x: -crouch01 * 12, y: lerp(standPelvisY, -112, crouch01) + breath * 0.65 };

    const backHip: Vec2 = { x: pelvis.x - 3.8, y: pelvis.y };
    const frontHip: Vec2 = { x: pelvis.x + 3.8, y: pelvis.y };
    const backLeg = solveCinemaTwoBoneIK(backHip, backFoot.ankle, THIGH_LEN, SHIN_LEN, 1);
    const frontLeg = solveCinemaTwoBoneIK(frontHip, frontFoot.ankle, THIGH_LEN, SHIN_LEN, 1);

    const lowerA = lean * 0.58;
    const upperA = lean + breath * 0.015;
    const chest: Vec2 = {
      x: pelvis.x + Math.sin(lowerA) * LOWER_SPINE,
      y: pelvis.y - Math.cos(lowerA) * LOWER_SPINE,
    };
    const shoulder: Vec2 = {
      x: chest.x + Math.sin(upperA) * UPPER_SPINE,
      y: chest.y - Math.cos(upperA) * UPPER_SPINE,
    };
    const neckA = lerp(upperA, headTilt, 0.52);
    const neck: Vec2 = {
      x: shoulder.x + Math.sin(neckA) * 11,
      y: shoulder.y - Math.cos(neckA) * 11,
    };
    const head: Vec2 = {
      x: shoulder.x + Math.sin(neckA) * NECK_LEN,
      y: shoulder.y - Math.cos(neckA) * NECK_LEN,
    };
    const twist = clamp(Number.isFinite(live.chestTwist) ? (live.chestTwist as number) : 0.28, -1, 1);
    const shSpread = 4.6 + twist * 2.8;
    const backShoulder: Vec2 = { x: shoulder.x - shSpread, y: shoulder.y + SHOULDER_DROP };
    const frontShoulder: Vec2 = { x: shoulder.x + shSpread, y: shoulder.y + SHOULDER_DROP };

    const fkArm = (sh: Vec2, a1: number, a2: number): { mid: Vec2; end: Vec2 } => {
      const mid: Vec2 = { x: sh.x + Math.sin(a1) * UPPER_ARM_LEN, y: sh.y + Math.cos(a1) * UPPER_ARM_LEN };
      const end: Vec2 = { x: mid.x + Math.sin(a2) * FOREARM_LEN, y: mid.y + Math.cos(a2) * FOREARM_LEN };
      return { mid, end };
    };
    // Seated default arms rest comfortably forward on lap/thighs (never dangling down under the chair seat!)
    const backArm = isSeated
      ? fkArm(backShoulder, 0.12, 1.18)
      : fkArm(backShoulder, lerp(-0.06, clamp(lean * 0.45, -0.06, 0.28), crouch01), lerp(0.14, clamp(lean * 0.55 + 0.28, 0.18, 0.65), crouch01));
    const frontArm = isSeated
      ? fkArm(frontShoulder, 0.20, 1.22)
      : fkArm(frontShoulder, lerp(0.08, clamp(lean * 0.5 + 0.08, 0.08, 0.40), crouch01), lerp(0.28, clamp(lean * 0.6 + 0.36, 0.28, 0.80), crouch01));

    rigLocal = {
      pelvis,
      chest,
      shoulder,
      neck,
      head,
      headPitch: headTilt + voice * 0.025,
      backHip,
      backKnee: backLeg.mid,
      backFoot: { ...backFoot, ankle: backLeg.end },
      frontHip,
      frontKnee: frontLeg.mid,
      frontFoot: { ...frontFoot, ankle: frontLeg.end },
      backShoulder,
      backElbow: backArm.mid,
      backHand: backArm.end,
      frontShoulder,
      frontElbow: frontArm.mid,
      frontHand: frontArm.end,
      coatTailSwing: Math.sin(tSec * 2.1) * 0.04,
      chestTwist: twist,
    };
  }

  // Apply live 2-bone IK frontHand / backHand targets (either relative dx/dy or exact canvas worldX/worldY!)
  const worldToLocal = (wx: number, wy: number): Vec2 => ({
    x: (wx - originX) / (scale * facing),
    y: (wy - floorY) / scale,
  });

  if (live.frontHand) {
    const fh = live.frontHand;
    const targetLocal: Vec2 =
      Number.isFinite(fh.worldX) && Number.isFinite(fh.worldY)
        ? limitHandRaise(worldToLocal(fh.worldX as number, fh.worldY as number), rigLocal.frontShoulder)
        : {
            x: rigLocal.frontShoulder.x + clamp(fh.dx ?? 44, -115, 118),
            y: rigLocal.frontShoulder.y + clamp(fh.dy ?? -8, MAX_HAND_RAISE_ABOVE_SHOULDER, 118),
          };
    const solvedArm = solveCinemaTwoBoneIK(
      rigLocal.frontShoulder,
      targetLocal,
      UPPER_ARM_LEN,
      FOREARM_LEN,
      -1, // anatomical: elbow always hangs down (AI elbowBend flips caused broken arms)
    );
    rigLocal = {
      ...rigLocal,
      frontElbow: solvedArm.mid,
      frontHand: solvedArm.end,
    };
  }

  if (live.backHand) {
    const bh = live.backHand;
    const targetLocal: Vec2 =
      Number.isFinite(bh.worldX) && Number.isFinite(bh.worldY)
        ? limitHandRaise(worldToLocal(bh.worldX as number, bh.worldY as number), rigLocal.backShoulder)
        : {
            x: rigLocal.backShoulder.x + clamp(bh.dx ?? 4, -115, 118),
            y: rigLocal.backShoulder.y + clamp(bh.dy ?? 100, MAX_HAND_RAISE_ABOVE_SHOULDER, 118),
          };
    const solvedArm = solveCinemaTwoBoneIK(
      rigLocal.backShoulder,
      targetLocal,
      UPPER_ARM_LEN,
      FOREARM_LEN,
      -1, // anatomical: elbow always hangs down (AI elbowBend flips caused broken arms)
    );
    rigLocal = {
      ...rigLocal,
      backElbow: solvedArm.mid,
      backHand: solvedArm.end,
    };
  }

  const worldRig = toWorldRig(rigLocal, originX, floorY, scale, walkWorldPx, facing);
  if (ctx) {
    drawCinemaHeroCharacter(ctx, worldRig, scale, outfitId, hasKufi);
  }

  return {
    x: originX,
    floorY,
    scale,
    facing,
    head: { x: worldRig.head.x, y: worldRig.head.y, r: Math.max(HEAD_RX, HEAD_RY) * scale },
    shoulder: worldRig.shoulder,
    chest: worldRig.chest,
    pelvis: worldRig.pelvis,
    frontHand: worldRig.frontHand,
    backHand: worldRig.backHand,
    walkWorldPx,
  };
}

export function drawNurLiveBackdrop(
  ctx: any,
  sceneKind: NurCinemaSceneId,
  floorY: number,
  scrollWorldX: number,
  tSec: number,
  progress01: number,
): void {
  switch (sceneKind) {
    case "hallway_mirror_morning":
      drawHallwayMirrorMorning(ctx, floorY);
      break;
    case "sunny_boulevard_walk":
      drawSunnyBoulevardWalk(ctx, floorY, scrollWorldX, tSec);
      break;
    case "cozy_parquet_living_room":
      drawCozyParquetLivingRoom(
        ctx,
        floorY,
        {
          shotIndex: 0,
          startSec: 0,
          endSec: 3,
          sceneId: "cozy_parquet_living_room",
          actionId: "film_walk_brisk",
          outfitId: "espresso_gold",
          hasKufi: false,
          cameraZoomStart: 1,
          cameraZoomEnd: 1,
        },
        progress01,
      );
      break;
    case "elevator_office_lobby":
      drawElevatorOfficeLobby(ctx, floorY, scrollWorldX);
      break;
    case "modern_cafe_terrace":
      drawModernCafeTerrace(ctx, floorY, false, 450);
      break;
    case "park_avenue_breeze":
      drawParkAvenueBreeze(ctx, floorY, scrollWorldX, tSec);
      break;
    case "home_office_desk":
      drawHomeOfficeDeskBg(ctx, floorY, false, 450);
      break;
    case "parked_car_street":
      drawParkedCarStreet(ctx, floorY, scrollWorldX, tSec, false, progress01);
      break;
    case "rainy_city_umbrella":
      drawRainyCityUmbrella(ctx, floorY, scrollWorldX, tSec);
      break;
    case "boutique_gift_lounge":
    default:
      drawBoutiqueGiftLounge(ctx, floorY, tSec);
      break;
  }
}

export function drawNurRollOnBottleProp(
  ctx: any,
  x: number,
  y: number,
  scale = 1.15,
  tiltRad = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  if (Math.abs(tiltRad) > 1e-4) ctx.rotate(tiltRad);
  draw6mlRollOnBottle(ctx, 0, 0, scale);
  ctx.restore();
}

export function drawNurAromaMotesProp(
  ctx: any,
  originX: number,
  originY: number,
  tSec: number,
  dirX = 1,
  count = 6,
): void {
  drawGoldenAromaMotes(ctx, originX, originY, tSec, dirX, count);
}

export function drawNurComicPillBadgeProp(
  ctx: any,
  cx: number,
  cy: number,
  text: string,
  scalePop = 1,
  displayFont = '"NurAdDisplay", "DejaVu Sans", sans-serif',
  theme: "gold_dark" | "cream_warm" | "alert_coral" = "gold_dark",
): void {
  const clean = String(text || "").trim().slice(0, 46);
  if (!clean) return;
  const colors =
    theme === "alert_coral"
      ? { bg: "#FFF5F0", fg: "#7A2414", border: "#D96040" }
      : theme === "cream_warm"
        ? { bg: "#FFFDF8", fg: "#1F1914", border: "#D49B4B" }
        : { bg: "#1F1914", fg: "#FFE0A3", border: "#E6BC73" };
  drawComicPillBadge(ctx, cx, cy, clean, colors.bg, colors.fg, colors.border, scalePop, displayFont);
}

export function drawNurGiftBoxProp(
  ctx: any,
  cx: number,
  cy: number,
  scale = 1,
  lidLift01 = 0,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  roundedRectPath(ctx, -42, -26, 84, 58, 9);
  ctx.fillStyle = "#241B14";
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = "#E6BC73";
  ctx.stroke();
  ctx.fillStyle = "#E6BC73";
  ctx.fillRect(-6, -26, 12, 58);

  const liftY = -clamp01(lidLift01) * 26;
  ctx.save();
  ctx.translate(0, liftY);
  roundedRectPath(ctx, -46, -36, 92, 16, 6);
  ctx.fillStyle = "#2E2219";
  ctx.fill();
  ctx.strokeStyle = "#E6BC73";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

