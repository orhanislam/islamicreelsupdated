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

import {
  drawExtendedNurCinemaScene,
  drawNurScentWorldBackdrop,
  EXTENDED_NUR_CINEMA_ACTIONS,
  EXTENDED_NUR_CINEMA_SCENES,
  isExtendedNurScene,
  isExtendedNurStationaryScene,
  type NurCinemaExtendedActionId,
  type NurCinemaExtendedSceneId,
} from "./nur-pazar-extended-scenes";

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
  | "rainy_city_umbrella"
  | NurCinemaExtendedSceneId;

export const ALL_NUR_CINEMA_SCENES: readonly NurCinemaSceneId[] = [
  "hallway_mirror_morning",
  "sunny_boulevard_walk",
  "cozy_parquet_living_room",
  "elevator_office_lobby",
  "park_avenue_breeze",
  "boutique_gift_lounge",
  "modern_cafe_terrace",
  "home_office_desk",
  "parked_car_street",
  "rainy_city_umbrella",
  ...EXTENDED_NUR_CINEMA_SCENES,
];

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
  | "hand_over_gift_box_friend"
  | NurCinemaExtendedActionId;

export { EXTENDED_NUR_CINEMA_ACTIONS, EXTENDED_NUR_CINEMA_SCENES, drawNurScentWorldBackdrop };

import {
  applyLightingMoodGrade,
  compositeExtendedCinemaTransition,
  computeFramingGrammarTransform,
  drawForegroundDepthLayer,
  isExtendedCinemaTransition,
} from "./cinema-atmosphere-fx";
import {
  LIGHTING_MOOD_GRADES,
  type CinemaFramingGrammarId,
  type CinemaTransitionId,
  type ForegroundDepthLayerId,
  type LightingMoodId,
} from "./creative-genome-ledger";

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
  /** 6-axis ShotVisualDNA fields for guaranteed cross-video uniqueness */
  lightingMood?: LightingMoodId;
  framingGrammar?: CinemaFramingGrammarId;
  foregroundLayer?: ForegroundDepthLayerId;
  transition?: CinemaTransitionId;
  architectureSeed?: number;
  scentWorldSlug?: string;
}

interface Vec2 {
  x: number;
  y: number;
}

const W = 1080;
const H = 1920;
const INK = "#181519";
const BG_INK = "rgba(48, 36, 26, 0.36)";
const BG_INK_STRONG = "rgba(32, 24, 18, 0.52)";
const WARM_RIM = "rgba(255, 244, 218, 0.34)";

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
  return STATIONARY_ROOM_SCENES.has(sceneId) || isExtendedNurStationaryScene(sceneId);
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
  return x * x * x * (x * (x * 6 - 15) + 10);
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
    stancePitch = lerp(-0.34, 0, smootherstep(u / 0.16));
  } else if (u < 0.64) {
    // Rock-solid flat plant through Down & Passing
    stancePitch = 0;
  } else {
    // Smooth metatarsal heel peel onto ball of foot for Up push-off (+0.52 rad at u=1.0)
    stancePitch = lerp(0, 0.52, smootherstep((u - 0.64) / 0.36));
  }
  const stanceFoot = buildRollingFootFromGroundContact(stanceBallX, 0, stancePitch);

  // 2. Swing foot travels through air from previous step `(k-1)*S` to next step `(k+1)*S`
  const prevBallX = (k - 1) * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  const nextBallX = (k + 1) * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  const swingAdvance = smootherstep(u);
  const swingBallX = lerp(prevBallX, nextBallX, swingAdvance);

  // Asymmetric C∞ swing clearance curve: crisp knee lift peaking ~u=0.54 (32px clearance) with finite jerk at toe-off/heel-strike
  const liftSin = Math.sin(clamp01(u) * Math.PI);
  const swingLiftY = liftSin * liftSin * (0.84 + 0.34 * clamp01(u)) * 32.0;

  let swingPitch = 0;
  if (u < 0.42) {
    // Trailing toe overlap after push-off (+0.52 -> +0.24 rad)
    swingPitch = lerp(0.52, 0.24, smootherstep(u / 0.42));
  } else {
    // Foot swings forward & flexes toes UP into crisp heel-strike (-0.34 rad at u=1.0)
    swingPitch = lerp(0.24, -0.34, smootherstep((u - 0.42) / 0.58));
  }
  const swingFoot = buildRollingFootFromGroundContact(swingBallX, swingLiftY, swingPitch);

  // 3. Pelvis trajectory: smooth horizontal advance + Richard Williams Contact -> Down -> Passing -> Up vertical bounce!
  const pelvisWalkX = (k - 0.46 + u + 0.022 * Math.sin(u * Math.PI * 2)) * STEP_STRIDE_LOCAL;

  // Highest point is at PASSING (u≈0.55, stance leg tall & graceful without hitting the straight-knee acos(1) pop!).
  // Pure C1-periodic Fourier Richard Williams curve guarantees zero velocity kink across u=1 -> u=0 step handover!
  const wPhase = u * Math.PI * 2;
  const pelvisY =
    -169.4 +
    6.4 * Math.sin(wPhase + 0.28) -
    1.1 * Math.cos(wPhase * 2 - 0.35);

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
    const basePelvisY = cfg.pelvisY ?? -175;
    const uprightLift = basePelvisY <= -165 ? -2.4 : 0;
    const rawPelvisY = basePelvisY + uprightLift + breath * 1.1;
    // Standing/crouching callers pass ankle-relative foot X; seated chair/desk callers already include +SHOE_BALL_FWD (backFootX >= 70).
    // Compensate standing/crouching ball X so ankles straddle the pelvis naturally in balanced studio-anime poise!
    const isSeatedChair = cfg.backFootX >= 70 && cfg.frontFootX >= 80;
    const ballOffsetX = isSeatedChair ? 0 : SHOE_BALL_FWD * 0.82;
    const backFoot = buildRollingFootFromGroundContact(
      cfg.backFootX + ballOffsetX,
      cfg.backLiftY ?? 0,
      cfg.backPitch ?? 0,
    );
    const frontFoot = buildRollingFootFromGroundContact(
      cfg.frontFootX + ballOffsetX,
      cfg.frontLiftY ?? 0,
      cfg.frontPitch ?? 0,
    );
    // Keep planted standing pelvis smoothly inside anatomical 2-bone leg reach via C1 soft-max clamp (0% knee pop!)
    const maxSafeLegReach = (THIGH_LEN + SHIN_LEN) * 0.986; // 167.6 < 168.98 IK clamp
    let safePelvisY = rawPelvisY;
    if ((cfg.backLiftY ?? 0) < 0.5 && (cfg.frontLiftY ?? 0) < 0.5) {
      const bDx = Math.abs(backFoot.ankle.x - -4);
      const fDx = Math.abs(frontFoot.ankle.x - 4);
      const maxMinY = Math.max(
        backFoot.ankle.y - Math.sqrt(Math.max(100 * 100, maxSafeLegReach * maxSafeLegReach - bDx * bDx)),
        frontFoot.ankle.y - Math.sqrt(Math.max(100 * 100, maxSafeLegReach * maxSafeLegReach - fDx * fDx)),
      );
      const softZone = 10.0;
      const softStart = maxMinY + softZone;
      if (rawPelvisY < softStart) {
        const excess = softStart - rawPelvisY;
        safePelvisY = softStart - softZone * (1 - Math.exp(-excess / softZone));
      }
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
      const coughPhase = smootherstep(clamp01((p - 0.20) / 0.28));
      const wave = Math.sin(t * 10.5) * coughPhase;
      return buildFromTargets({
        offsetX: -coughPhase * 16,
        pelvisY: -173 + coughPhase * 6,
        lowerSpine: lerp(0.05, -0.15, coughPhase),
        upperSpine: lerp(0.08, -0.24, coughPhase),
        headPitch: lerp(0.02, -0.15, coughPhase) + wave * 0.055,
        backFootX: -12,
        frontFootX: 34,
        frontPitch: -coughPhase * 0.14,
        frontHandIK: {
          x: lerp(56, 46, coughPhase),
          y: lerp(-244, -224, coughPhase),
        },
        // Keep back hand cleanly forward of shoulder so waving away mist never triggers behind-back IK guard snap
        backHandIK: {
          x: lerp(18, 34 + wave * 14, coughPhase),
          y: lerp(-196, -264 + wave * wave * 8, coughPhase),
        },
        coatSwing: 0.14 + coughPhase * 0.18,
      });
    }

    case "walk_sniff_wrist_question":
    case "sniff_wrist_vanished_closeup": {
      // Pure smooth grounded acting (zero IK elbow-cone snap!): raise wrist forward of chin -> double sniff -> puzzled shrug!
      const raise = smootherstep(clamp01(p / 0.36));
      const shrug = smootherstep(clamp01((p - 0.60) / 0.30));
      const sniffBob = Math.sin(t * 6.4) * 4.5 * raise * (1 - shrug);
      return buildFromTargets({
        offsetX: lerp(-4, 5, raise) - shrug * 7,
        pelvisY: -174 + raise * 3 - shrug * 5,
        lowerSpine: lerp(0.04, 0.10, raise) - shrug * 0.08,
        upperSpine: lerp(0.07, 0.18, raise) - shrug * 0.13,
        headPitch: lerp(0.04, 0.28, raise) - shrug * 0.24 + Math.sin(t * 4.2) * 0.04,
        backFootX: -14,
        frontFootX: 28,
        backHandIK: {
          x: lerp(22, 36, shrug),
          y: lerp(-184, -216, shrug),
        },
        frontHandIK: {
          x: lerp(44, 66, shrug) + Math.sin(raise * Math.PI) * 6,
          y: lerp(lerp(-204, -256 + sniffBob, raise), -238, shrug),
        },
        coatSwing: 0.10 + shrug * 0.14,
        chestTwist: 0.24 - shrug * 0.36,
      });
    }

    case "rug_slip_whoa": {
      const slip = smootherstep(clamp01((p - 0.14) / 0.30));
      const recover = smootherstep(clamp01((p - 0.66) / 0.28));
      const wobble = Math.sin(t * 10.2) * slip * (1 - recover * 0.72);
      const slideX = slip * 68 - recover * 14;
      const backUpperA = clamp(-1.00 - wobble * 0.32, -1.35, -0.45);
      const frontUpperA = clamp(1.10 + wobble * 0.32, 0.55, 1.55);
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
        // Both elbows flex strictly forward (a2 > a1) using smooth C∞ wobble^2 (zero V-corner jerk!)
        backArmAngles: [backUpperA, backUpperA + 0.64 + wobble * wobble * 0.24],
        frontArmAngles: [frontUpperA, frontUpperA + 0.58 + wobble * wobble * 0.22],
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
          x: lerp(28, 48, eureka),
          y: lerp(-268 + scratch * 4, -228, eureka),
        },
      });
    }

    case "heavy_pocket_brick_vs_mini": {
      const swap = smootherstep(clamp01((p - 0.42) / 0.28));
      const strain = (1 - swap) * (1 + 0.11 * Math.sin(t * 5.8));
      const liftArc = Math.sin(swap * Math.PI) * 12;
      return buildFromTargets({
        offsetX: lerp(-4, 6, swap),
        pelvisY: -174 + strain * 10 - swap * 3,
        lowerSpine: lerp(0.22, 0.03, swap),
        upperSpine: lerp(0.34, 0.05, swap),
        headPitch: lerp(0.24, -0.05, swap),
        backFootX: -16,
        frontFootX: 28,
        backArmAngles: [-0.20, 0.14],
        frontHandIK: {
          x: lerp(38, 56, swap) + liftArc,
          y: lerp(-184, -248, swap),
        },
        coatSwing: 0.12 + swap * 0.08,
      });
    }

    case "sip_coffee_cafe_table": {
      // Seated comfortably at bistro café chair reaching forward for espresso cup, sipping & leaning back savoring aroma!
      const reach01 = smootherstep(clamp01(p / 0.24));
      const liftCup = Math.sin(clamp01((p - 0.14) / 0.68) * Math.PI);
      const savor01 = smootherstep(clamp01((p - 0.72) / 0.26));
      return buildFromTargets({
        offsetX: lerp(-2, 5, reach01) - liftCup * 6 - savor01 * 3,
        pelvisY: -116 - liftCup * 2, // Seated cleanly on café chair!
        lowerSpine: 0.08 - liftCup * 0.10 - savor01 * 0.05,
        upperSpine: 0.14 - liftCup * 0.14 - savor01 * 0.07,
        headPitch: lerp(0.16, -0.09, liftCup) - savor01 * 0.06,
        // Ball X accounts for SHOE_BALL_FWD (+22px) so seated shins drop cleanly vertical to the floor
        backFootX: 84,
        frontFootX: 100,
        backHandIK: { x: 44 + reach01 * 8 - savor01 * 6, y: -154 - liftCup * 6 }, // Resting expressively on café tabletop
        frontHandIK: {
          x: lerp(58, 34, liftCup) - savor01 * 4,
          y: lerp(-158, -216, liftCup) - savor01 * 6,
        },
        coatSwing: 0.04 + liftCup * 0.06,
        chestTwist: 0.18 + liftCup * 0.10,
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
      // 0..0.45: Lean forward pointing car key-fob (*BEEP-BEEP*) -> 0.45..1.0: smooth weight shift drawing 6ml roll-on!
      const pocketReveal = smootherstep(clamp01((p - 0.42) / 0.26));
      const clickBounce = Math.sin(clamp01(p / 0.35) * Math.PI * 2) * 4.5 * (1 - pocketReveal);
      const clickLean = Math.sin(clamp01(p / 0.42) * Math.PI) * 0.07;
      return buildFromTargets({
        offsetX: lerp(-5, 7, pocketReveal) + clickLean * 42,
        pelvisY: -175 + clickLean * 38 - pocketReveal * 3,
        lowerSpine: 0.04 + clickLean - pocketReveal * 0.03,
        upperSpine: 0.07 + clickLean * 1.4 - pocketReveal * 0.04,
        headPitch: lerp(0.02, 0.14, pocketReveal) - clickLean * 0.5,
        backFootX: -14,
        frontFootX: 28,
        backHandIK: {
          x: lerp(56, 36, pocketReveal),
          y: lerp(-232 + clickBounce, -228, pocketReveal),
        },
        frontHandIK: {
          x: lerp(18, 52 + Math.sin(t * 5.2) * 5 * pocketReveal, pocketReveal),
          y: lerp(-172, -238, pocketReveal),
        },
        coatSwing: 0.10 + clickLean * 1.2 + pocketReveal * 0.08,
        chestTwist: 0.16 + pocketReveal * 0.14,
      });
    }

    case "colleague_greet_compliment": {
      // Hero steps gently into warm greeting, lifts wave confidently & nods as golden aroma drifts across!
      const greetIn = smootherstep(clamp01(p / 0.32));
      const wave = Math.sin(t * 5.8) * 10 * (0.4 + 0.6 * greetIn);
      const sway = Math.sin(t * 2.2) * 0.045;
      return buildFromTargets({
        offsetX: lerp(-8, 6, greetIn) + Math.sin(t * 2.2) * 4,
        pelvisY: -175 - greetIn * 3 + Math.sin(t * 4.4) * 2.0,
        lowerSpine: 0.03 + greetIn * 0.04 + sway * 0.6,
        upperSpine: 0.06 + greetIn * 0.06 + sway,
        headPitch: 0.03 + Math.sin(t * 3.1) * 0.06,
        backFootX: -14,
        frontFootX: 26,
        backArmAngles: [-0.14 - sway, 0.18 + sway],
        frontHandIK: { x: 48 + wave * 0.55, y: -258 + Math.abs(wave) * 0.45 },
        coatSwing: 0.12 + Math.abs(sway) * 1.8,
        chestTwist: 0.24 + greetIn * 0.08 + sway,
      });
    }

    case "hand_over_gift_box_friend": {
      // Hero gathers ribboned gift box warmly to chest, steps weight forward extending it smoothly with an assured nod!
      const gather01 = smootherstep(clamp01(p / 0.28));
      const reach = smootherstep(clamp01((p - 0.14) / 0.56));
      const nod = Math.sin(clamp01((p - 0.62) / 0.30) * Math.PI) * 0.10;
      const dip = Math.sin(reach * Math.PI) * 5.5;
      return buildFromTargets({
        offsetX: lerp(-15, 11, reach),
        pelvisY: -175 + dip - gather01 * 2,
        lowerSpine: lerp(0.02, 0.11, reach),
        upperSpine: lerp(0.05, 0.17, reach),
        headPitch: lerp(0.14, 0.05, reach) + nod,
        backFootX: -15,
        frontFootX: 30,
        backHandIK: {
          x: lerp(22, 62, reach),
          y: lerp(-204, -230, reach) - dip * 0.4,
        },
        frontHandIK: {
          x: lerp(28, 72, reach),
          y: lerp(-202, -228, reach) - dip * 0.4,
        },
        coatSwing: 0.10 + Math.sin(reach * Math.PI) * 0.14,
        chestTwist: lerp(0.16, 0.32, reach),
      });
    }

    case "zip_backpack_drop_6ml": {
      // Hero leans toward open backpack, arcs compact 6ml roll-on cleanly inside, zips wide shut & lifts tall ready to go!
      const drop = smootherstep(clamp01(p / 0.50));
      const zipSweep = smootherstep(clamp01((p - 0.46) / 0.34));
      const readyLift = smootherstep(clamp01((p - 0.74) / 0.24));
      return buildFromTargets({
        offsetX: lerp(-5, 6, drop) - readyLift * 3,
        pelvisY: -174 + Math.sin(drop * Math.PI) * 9 - readyLift * 4,
        lowerSpine: lerp(0.14, 0.04, zipSweep) - readyLift * 0.03,
        upperSpine: lerp(0.24, 0.08, zipSweep) - readyLift * 0.05,
        headPitch: lerp(0.32, 0.14, zipSweep) - readyLift * 0.12,
        backFootX: -18,
        frontFootX: 28,
        backHandIK: {
          x: lerp(38, 48, drop) - readyLift * 6,
          y: lerp(-214, -198, drop) - readyLift * 14,
        },
        frontHandIK: {
          x: lerp(64, 42, drop) + zipSweep * 34 - readyLift * 8,
          y: lerp(-262, -198, drop) - zipSweep * 10 - readyLift * 18,
        },
        coatSwing: 0.10 + Math.sin(zipSweep * Math.PI) * 0.14,
        chestTwist: 0.20 + zipSweep * 0.14,
      });
    }

    case "open_parcel_smile_nod": {
      // Hero leans over courier gift parcel, peels both flaps wide open & rises tall with a warm double nod!
      const openU = smootherstep(clamp01(p / 0.48));
      const riseU = smootherstep(clamp01((p - 0.46) / 0.36));
      const nod = Math.sin(t * 4.8) * 0.085 * riseU;
      return buildFromTargets({
        offsetX: lerp(-8, 7, openU) - riseU * 4,
        pelvisY: -174 + Math.sin(openU * Math.PI) * 7 - riseU * 4,
        lowerSpine: lerp(0.15, 0.01, riseU),
        upperSpine: lerp(0.25, 0.04, riseU),
        headPitch: lerp(0.32, 0.06, riseU) + nod,
        backFootX: -14,
        frontFootX: 26,
        backHandIK: {
          x: lerp(44, 18, openU) + riseU * 10,
          y: lerp(-204, -244, openU) - riseU * 8,
        },
        frontHandIK: {
          x: lerp(46, 78, openU) - riseU * 6,
          y: lerp(-204, -248, openU) - riseU * 10,
        },
        coatSwing: 0.09 + Math.sin(openU * Math.PI) * 0.12,
        chestTwist: lerp(0.16, 0.30, openU),
      });
    }

    case "pour_rain_coat_shake": {
      // Hero briskly shakes rain droplets off jacket collar & lapel (both hands forward of shoulder -> 0 IK snap!), then checks crisp musk scent on cuff
      const shakeEnv = Math.sin(clamp01(p / 0.56) * Math.PI);
      const shake = Math.sin(t * 7.8) * shakeEnv;
      const shakeSq = shake * shake;
      const checkU = smootherstep(clamp01((p - 0.50) / 0.36));
      return buildFromTargets({
        offsetX: shake * 4 + checkU * 5,
        pelvisY: -175 + shakeSq * 5 - checkU * 3,
        lowerSpine: 0.04 + shake * 0.04 - checkU * 0.02,
        upperSpine: 0.07 + shake * 0.06 + checkU * 0.04,
        headPitch: lerp(0.06, 0.19, checkU) + shake * 0.035,
        backFootX: -18,
        frontFootX: 24,
        backHandIK: { x: 14 + shake * 12 + checkU * 16, y: -198 + shake * 8 - checkU * 16 },
        frontHandIK: {
          x: lerp(44 + shake * 14, 52, checkU),
          y: lerp(-214 + shake * 9, -246, checkU),
        },
        coatSwing: 0.14 + shakeSq * 0.22,
        chestTwist: 0.26 + shake * 0.14,
      });
    }

    case "desk_stretch_midday_boost": {
      // Hero opens chest in a refreshing midday stretch (both arms cleanly forward of shoulder -> 0% IK wrap snap!), then refreshes wrist
      const stretchPeak = Math.sin(clamp01(p / 0.64) * Math.PI);
      const settle = smootherstep(clamp01((p - 0.62) / 0.32));
      return buildFromTargets({
        offsetX: lerp(0, 5, settle) - stretchPeak * 5,
        pelvisY: -176 - stretchPeak * 7,
        lowerSpine: lerp(-0.07 * stretchPeak, 0.04, settle),
        upperSpine: lerp(-0.11 * stretchPeak, 0.07, settle),
        headPitch: lerp(-0.16 * stretchPeak, 0.10, settle),
        backFootX: -16,
        frontFootX: 24,
        backHandIK: { x: lerp(24, 34, stretchPeak), y: lerp(-212, -280, stretchPeak) },
        frontHandIK: { x: lerp(46, 74, stretchPeak), y: lerp(-222, -284, stretchPeak) },
        coatSwing: 0.10 + stretchPeak * 0.16,
        chestTwist: 0.18 + stretchPeak * 0.14,
      });
    }

    case "car_mirror_glance_confident": {
      // Hero leans in inspecting mirror, straightens jacket lapel decisively, then rolls shoulders tall with crisp confident nod!
      const adjustEnv = Math.sin(clamp01(p / 0.66) * Math.PI);
      const adjust = Math.sin(t * 4.8) * 12 * adjustEnv;
      const tall01 = smootherstep(clamp01((p - 0.52) / 0.38));
      return buildFromTargets({
        offsetX: lerp(-7, 8, tall01) + adjustEnv * 3,
        pelvisY: -174 + adjustEnv * 4 - tall01 * 5,
        lowerSpine: lerp(0.11, -0.01, tall01) + adjustEnv * 0.03,
        upperSpine: lerp(0.18, 0.01, tall01) + adjustEnv * 0.04,
        headPitch: lerp(0.18, -0.08, tall01) + Math.sin(t * 3.4) * 0.055,
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(26, 14, tall01) + adjust * 0.48,
          y: lerp(-238, -202, tall01) + adjust * 0.55,
        },
        frontHandIK: {
          x: lerp(40, 64, tall01) + adjust * 0.58,
          y: lerp(-246, -222, tall01) - adjust * 0.55,
        },
        coatSwing: 0.09 + adjustEnv * 0.10 + tall01 * 0.10,
        chestTwist: lerp(0.20, 0.36, tall01),
      });
    }

    case "rug_corner_silicone_zoom_flip": {
      // Hero crouches smoothly to peel back a corner of the velvet prayer rug, revealing non-slip silicone grip dots (0% elbow stretch snap!)
      const kneel = smootherstep(clamp01(p / 0.40));
      const flip = Math.sin(clamp01((p - 0.32) / 0.58) * Math.PI);
      const pelY = lerp(-174, -108, kneel);
      return buildFromTargets({
        offsetX: kneel * 6,
        pelvisY: pelY,
        lowerSpine: lerp(0.08, 0.40, kneel),
        upperSpine: lerp(0.14, 0.50, kneel),
        headPitch: lerp(0.14, 0.38, kneel),
        backFootX: -26,
        frontFootX: 22,
        // Track hand height relative to pelvisY so elbows stay comfortably bent throughout crouch descent!
        backHandIK: { x: lerp(34, 48, kneel), y: pelY - lerp(32, -48, kneel) },
        frontHandIK: { x: lerp(48, 66, kneel) + flip * 14, y: pelY - lerp(30, -44, kneel) - flip * 30 },
        chestTwist: 0.18 + flip * 0.08,
      });
    }

    case "cart_tap_minus2_drop": {
      // Hero leans in raising phone, taps checkout twice decisively, then lifts tall as -2 EUR pops!
      const raise01 = smootherstep(clamp01(p / 0.28));
      const tapPulse = Math.sin(clamp01((p - 0.24) / 0.44) * Math.PI * 3);
      const tapEnv = Math.sin(clamp01((p - 0.24) / 0.44) * Math.PI);
      const pleased01 = smootherstep(clamp01((p - 0.66) / 0.28));
      return buildFromTargets({
        offsetX: lerp(-6, 7, pleased01) + tapEnv * 3,
        pelvisY: -174 + tapEnv * 4 - pleased01 * 5,
        lowerSpine: lerp(0.10, 0.01, pleased01) + tapEnv * 0.03,
        upperSpine: lerp(0.17, 0.03, pleased01) + tapEnv * 0.04,
        headPitch: lerp(0.26, 0.04, pleased01) - tapPulse * tapEnv * 0.04,
        backFootX: -14,
        frontFootX: 26,
        backHandIK: {
          x: lerp(34, 46, raise01),
          y: lerp(-204, -234, raise01) + pleased01 * 6,
        },
        frontHandIK: {
          x: lerp(62, 48, raise01) - tapPulse * tapEnv * 10 + pleased01 * 14,
          y: lerp(-206, -230, raise01) - tapPulse * tapEnv * 8 - pleased01 * 12,
        },
        coatSwing: 0.08 + pleased01 * 0.12,
        chestTwist: 0.22 + pleased01 * 0.10,
      });
    }

    case "compare_two_bottles_scale": {
      // Hero weighs bulky heavy spray low in back hand (forward of waist -> 0% behind-shoulder elbow whip!) vs featherlight 6ml roll-on lifted proudly in front hand!
      const sway = Math.sin(t * 3.1) * 12;
      const choose01 = smootherstep(clamp01((p - 0.54) / 0.36));
      return buildFromTargets({
        offsetX: sway * 0.28 + choose01 * 7,
        pelvisY: -174 + (1 - choose01) * 2 - choose01 * 4,
        lowerSpine: 0.04 + sway * 0.0025 - choose01 * 0.03,
        upperSpine: 0.07 + sway * 0.004 - choose01 * 0.05,
        headPitch: lerp(0.10, -0.04, choose01) + sway * 0.004,
        backFootX: -18,
        frontFootX: 28,
        // Keep back hand cleanly in front of back shoulder so heavy bottle stays clearly readable with zero IK guard snap
        backHandIK: {
          x: lerp(22, 26, choose01),
          y: lerp(-196 + sway * 0.85, -184, choose01),
        },
        frontHandIK: {
          x: lerp(56, 70, choose01),
          y: lerp(-240 - sway * 0.85, -258, choose01),
        },
        coatSwing: 0.10 + choose01 * 0.10,
        chestTwist: 0.28 + sway * 0.006 + choose01 * 0.08,
      });
    }

    case "cuff_adjust_golden_scent_check": {
      // Gentleman leans in adjusting sleeve cuff decisively, then straightens proudly lifting scent-trail wrist!
      const lift01 = smootherstep(clamp01(p / 0.36));
      const adjustEnv = Math.sin(clamp01((p - 0.26) / 0.44) * Math.PI);
      const adjust = Math.sin(t * 5.0) * 11 * adjustEnv;
      const proud01 = smootherstep(clamp01((p - 0.66) / 0.28));
      return buildFromTargets({
        offsetX: lerp(-6, 7, proud01) + adjustEnv * 3,
        pelvisY: -174 + adjustEnv * 4 - proud01 * 5,
        lowerSpine: lerp(0.10, 0.01, proud01) + adjustEnv * 0.03,
        upperSpine: lerp(0.17, 0.03, proud01) + adjustEnv * 0.04,
        headPitch: lerp(0.24, 0.02, proud01),
        backFootX: -15,
        frontFootX: 26,
        backHandIK: {
          x: lerp(30, 44, lift01),
          y: lerp(-200, -230, lift01),
        },
        frontHandIK: {
          x: lerp(38, 52, lift01) + adjust + proud01 * 12,
          y: lerp(-198, -228, lift01) - adjust * 0.6 - proud01 * 12,
        },
        coatSwing: 0.08 + proud01 * 0.12,
        chestTwist: 0.24 + proud01 * 0.10,
      });
    }

    case "pocket_pat_featherlight_smile": {
      // Hero shifts weight lightly patting flat front pocket (0% bulk & 0% behind-shoulder elbow snap!) while raising sleek 6ml roll-on proudly!
      const patEnv = Math.sin(clamp01(p / 0.62) * Math.PI);
      const pat = Math.sin(t * 5.8) * 7 * patEnv;
      const lift = smootherstep(clamp01((p - 0.10) / 0.48));
      return buildFromTargets({
        offsetX: lerp(-7, 8, lift) + pat * 0.28,
        pelvisY: -174 + patEnv * 4 - lift * 5,
        lowerSpine: lerp(0.09, 0.0, lift) + patEnv * 0.025,
        upperSpine: lerp(0.15, 0.02, lift) + patEnv * 0.035,
        headPitch: lerp(0.18, -0.04, lift),
        backFootX: -16,
        frontFootX: 26,
        backHandIK: { x: 18 + pat * 0.7, y: -182 + pat * pat * 0.08 },
        frontHandIK: { x: lerp(38, 66, lift), y: lerp(-208, -252, lift) },
        coatSwing: 0.10 + lift * 0.12,
        chestTwist: lerp(0.20, 0.36, lift),
      });
    }

    case "fold_velvet_rug_compact_bag": {
      // Hero sweeps wide folding plush embossed velvet rug crisp & compact, then hoists folded bundle proudly!
      const fold01 = smootherstep(clamp01((p - 0.04) / 0.52));
      const lift01 = smootherstep(clamp01((p - 0.54) / 0.36));
      const tuckEnv = Math.sin(fold01 * Math.PI);
      return buildFromTargets({
        offsetX: lerp(-7, 8, fold01) - lift01 * 3,
        pelvisY: -172 + tuckEnv * 10 - lift01 * 5,
        lowerSpine: lerp(0.18, 0.02, clamp01(fold01 * 0.5 + lift01 * 0.5)),
        upperSpine: lerp(0.28, 0.04, clamp01(fold01 * 0.5 + lift01 * 0.5)),
        headPitch: lerp(0.32, 0.06, lift01),
        backFootX: -18,
        frontFootX: 26,
        backHandIK: {
          x: lerp(14, 48, fold01) - lift01 * 6,
          y: lerp(-196, -220, fold01) - lift01 * 24,
        },
        frontHandIK: {
          x: lerp(86, 46, fold01) + lift01 * 20,
          y: lerp(-194, -222, fold01) - lift01 * 26,
        },
        coatSwing: 0.10 + tuckEnv * 0.14,
        chestTwist: 0.18 + lift01 * 0.14,
      });
    }

    case "trio_gift_tray_minus4_reveal": {
      // Hero scoops cedar trio gift tray from waist with anticipation dip, lifts to showcase height & nods proudly!
      const reveal01 = smootherstep(clamp01((p - 0.04) / 0.46));
      const scoopDip = Math.sin(reveal01 * Math.PI) * 5.5;
      const tiltWave = Math.sin(t * 2.8) * 7.5;
      const nod = Math.sin(clamp01((p - 0.52) / 0.36) * Math.PI) * 0.10;
      return buildFromTargets({
        offsetX: lerp(-8, 9, reveal01),
        pelvisY: -174 + scoopDip - reveal01 * 5,
        lowerSpine: lerp(0.12, 0.01, reveal01),
        upperSpine: lerp(0.20, 0.03, reveal01),
        headPitch: lerp(0.26, 0.04, reveal01) + nod,
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(28, 44, reveal01),
          y: lerp(-192, -230, reveal01) + tiltWave * 0.55,
        },
        frontHandIK: {
          x: lerp(46, 74, reveal01),
          y: lerp(-194, -234, reveal01) - tiltWave * 0.55,
        },
        coatSwing: 0.08 + reveal01 * 0.12,
        chestTwist: lerp(0.16, 0.32, reveal01),
      });
    }

    case "amber_drop_oil_viscosity_tilt": {
      // Hero lifts crystal 6ml perfume oil vial & rocks it cleanly side-to-side showing rich slow-moving amber oil!
      const lift01 = smootherstep(clamp01((p - 0.03) / 0.34));
      const tiltWave = Math.sin(t * 2.6) * 14;
      return buildFromTargets({
        offsetX: tiltWave * 0.25,
        pelvisY: -175 - lift01 * 2,
        lowerSpine: lerp(0.07, 0.03, lift01) + tiltWave * 0.002,
        upperSpine: lerp(0.12, 0.06, lift01) + tiltWave * 0.004,
        headPitch: lerp(0.22, 0.14, lift01) + tiltWave * 0.003,
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(32, 42, lift01) - tiltWave * 0.3,
          y: lerp(-204, -232, lift01) + tiltWave,
        },
        frontHandIK: {
          x: lerp(46, 68, lift01) + tiltWave * 0.3,
          y: lerp(-204, -234, lift01) - tiltWave,
        },
        chestTwist: 0.24 + tiltWave * 0.004,
      });
    }

    case "desk_organizer_6ml_stand_place": {
      // Hero brings 6ml bottle down cleanly into walnut desk valet tray, releases & admires the tidy setup
      const place01 = smootherstep(clamp01((p - 0.06) / 0.52));
      const admire01 = smootherstep(clamp01((p - 0.62) / 0.30));
      return buildFromTargets({
        offsetX: lerp(-4, 5, place01) - admire01 * 3,
        pelvisY: -174 + Math.sin(place01 * Math.PI) * 5,
        lowerSpine: lerp(0.06, 0.14, place01) - admire01 * 0.10,
        upperSpine: lerp(0.10, 0.22, place01) - admire01 * 0.14,
        headPitch: lerp(0.16, 0.26, place01) - admire01 * 0.14,
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(28, 40, place01),
          y: lerp(-200, -210, place01),
        },
        frontHandIK: {
          x: lerp(44, 68, place01) - admire01 * 16,
          y: lerp(-252, -206, place01) - admire01 * 24,
        },
        chestTwist: 0.22 + place01 * 0.06,
      });
    }

    case "velvet_rug_embossed_pile_touch": {
      // Hero leans forward, presses palm deeply across embossed velvet pile twice & lifts slightly in satisfaction
      const lean01 = smootherstep(clamp01((p - 0.04) / 0.32));
      const pressWave = Math.sin(t * 3.8) * 12;
      const sweepX = Math.cos(t * 2.2) * 10;
      return buildFromTargets({
        offsetX: lean01 * 6 + sweepX * 0.25,
        pelvisY: lerp(-174, -166, lean01) + pressWave * 0.25,
        lowerSpine: lerp(0.06, 0.16, lean01) + pressWave * 0.003,
        upperSpine: lerp(0.12, 0.26, lean01) + pressWave * 0.005,
        headPitch: lerp(0.18, 0.30, lean01),
        backFootX: -18,
        frontFootX: 28,
        backHandIK: { x: lerp(28, 38, lean01), y: lerp(-210, -200, lean01) },
        frontHandIK: {
          x: lerp(48, 66, lean01) + sweepX,
          y: lerp(-222, -196, lean01) + pressWave,
        },
        chestTwist: 0.20 + sweepX * 0.005,
      });
    }

    case "courier_preview_checkmark_nod": {
      // Hero leans over open courier inspection box, lifts it to inspect contents & rises with a decisive assured double nod!
      const inspect01 = smootherstep(clamp01((p - 0.03) / 0.42));
      const nodPhase = Math.sin(clamp01((p - 0.42) / 0.48) * Math.PI * 2);
      const nodEnv = Math.sin(clamp01((p - 0.42) / 0.48) * Math.PI);
      return buildFromTargets({
        offsetX: lerp(-9, 9, inspect01) + nodEnv * 4,
        pelvisY: -174 + Math.sin(inspect01 * Math.PI) * 7 - nodEnv * 5,
        lowerSpine: lerp(0.13, 0.01, inspect01),
        upperSpine: lerp(0.21, 0.03, inspect01) + nodPhase * nodEnv * 0.035,
        headPitch: lerp(0.28, 0.05, inspect01) + nodPhase * nodEnv * 0.14,
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(24, 46, inspect01),
          y: lerp(-192, -232, inspect01) - nodEnv * 6,
        },
        frontHandIK: {
          x: lerp(40, 74, inspect01),
          y: lerp(-192, -238, inspect01) - nodEnv * 12,
        },
        coatSwing: 0.09 + inspect01 * 0.12,
        chestTwist: lerp(0.16, 0.34, inspect01),
      });
    }

    case "pulse_point_neck_rollon_glide": {
      // Hero leans subtly raising 6ml roll-on cleanly to collar pulse-point level (clear of blank face!), glides & steps tall!
      const raise01 = smootherstep(clamp01(p / 0.34));
      const glideEnv = Math.sin(clamp01((p - 0.26) / 0.44) * Math.PI);
      const glide = Math.sin(t * 4.8) * 11 * glideEnv;
      const finish01 = smootherstep(clamp01((p - 0.66) / 0.30));
      return buildFromTargets({
        offsetX: lerp(-7, 8, finish01) + glideEnv * 3,
        pelvisY: -174 + glideEnv * 4 - finish01 * 5,
        lowerSpine: lerp(0.10, -0.01, finish01) + glideEnv * 0.03,
        upperSpine: lerp(0.17, 0.01, finish01) + glideEnv * 0.04,
        headPitch: lerp(0.14, -0.09, clamp01(raise01 * 0.45 + finish01 * 0.55)),
        backFootX: -15,
        frontFootX: 26,
        backHandIK: { x: lerp(22, 36, raise01), y: lerp(-196, -220, raise01) },
        frontHandIK: {
          x: lerp(42, 52, raise01) + glide * 0.65 + finish01 * 16,
          y: lerp(-206, -244, raise01) + glide * 0.5 - finish01 * 8,
        },
        coatSwing: 0.08 + glideEnv * 0.10 + finish01 * 0.10,
        chestTwist: lerp(0.18, 0.34, finish01),
      });
    }

    case "velvet_rug_corner_grip_test": {
      // Hero leans & peels embossed velvet rug corner upward decisively with a double tug to prove non-slip silicone grip!
      const lift = smootherstep(clamp01((p - 0.04) / 0.48));
      const tugEnv = Math.sin(clamp01((p - 0.46) / 0.44) * Math.PI);
      const tug = Math.sin(clamp01((p - 0.46) / 0.44) * Math.PI * 3) * 9 * tugEnv;
      return buildFromTargets({
        offsetX: lerp(-7, 9, lift) + tug * 0.25,
        pelvisY: lerp(-174, -165, lift) + tug * 0.2,
        lowerSpine: lerp(0.05, 0.19, lift),
        upperSpine: lerp(0.10, 0.28, lift),
        headPitch: lerp(0.16, 0.32, lift),
        backFootX: -18,
        frontFootX: 28,
        backHandIK: { x: lerp(24, 46, lift), y: lerp(-220, -196, lift) },
        frontHandIK: {
          x: lerp(38, 78, lift) + tug * 0.7,
          y: lerp(-180, -234, lift) - tug * 0.9,
        },
        coatSwing: 0.10 + lift * 0.14,
        chestTwist: lerp(0.16, 0.32, lift),
      });
    }

    case "coat_pocket_6ml_quick_draw": {
      // Hero dips slightly reaching into coat pocket, then rises smoothly presenting featherlight 6ml roll-on!
      const draw01 = smootherstep(clamp01((p - 0.06) / 0.54));
      const present01 = smootherstep(clamp01((p - 0.58) / 0.32));
      return buildFromTargets({
        offsetX: lerp(-7, 8, draw01) + present01 * 2,
        pelvisY: -174 + Math.sin(draw01 * Math.PI) * 5 - present01 * 4,
        lowerSpine: lerp(0.10, 0.01, draw01),
        upperSpine: lerp(0.18, 0.03, draw01),
        headPitch: lerp(0.24, 0.0, draw01),
        backFootX: -14,
        frontFootX: 26,
        backHandIK: { x: lerp(18, 30, draw01), y: lerp(-186, -206, draw01) },
        frontHandIK: {
          x: lerp(28, 66, draw01) + present01 * 6,
          y: lerp(-178, -244, draw01) - present01 * 6,
        },
        coatSwing: 0.10 + Math.sin(draw01 * Math.PI) * 0.14,
        chestTwist: lerp(0.16, 0.34, draw01),
      });
    }

    case "gift_ribbon_duo_box_tie": {
      // Hero leans in pulling crisp golden ribbon taut across twin gift boxes, then lifts duo proudly!
      const tie01 = smootherstep(clamp01((p - 0.04) / 0.50));
      const lift01 = smootherstep(clamp01((p - 0.52) / 0.36));
      const ribbonPull = Math.sin(tie01 * Math.PI);
      return buildFromTargets({
        offsetX: lerp(-6, 7, lift01) - ribbonPull * 3,
        pelvisY: -174 + ribbonPull * 5 - lift01 * 5,
        lowerSpine: lerp(0.11, 0.01, lift01) + ribbonPull * 0.03,
        upperSpine: lerp(0.19, 0.03, lift01) + ribbonPull * 0.04,
        headPitch: lerp(0.24, 0.04, lift01),
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(46, 30, tie01) + lift01 * 10,
          y: lerp(-210, -234, lift01) - ribbonPull * 10,
        },
        frontHandIK: {
          x: lerp(52, 74, tie01) - lift01 * 6,
          y: lerp(-210, -236, lift01) - ribbonPull * 12,
        },
        coatSwing: 0.08 + ribbonPull * 0.12 + lift01 * 0.08,
        chestTwist: lerp(0.18, 0.32, lift01),
      });
    }

    case "luggage_zip_6ml_travel_tuck": {
      // Hero leans in dropping 6ml roll-on cleanly into travel pouch, zips shut horizontally & rises tall ready to travel!
      const tuck01 = smootherstep(clamp01((p - 0.04) / 0.44));
      const zip01 = smootherstep(clamp01((p - 0.46) / 0.42));
      const tuckDip = Math.sin(tuck01 * Math.PI) * 5.5;
      return buildFromTargets({
        offsetX: lerp(-7, 8, zip01),
        pelvisY: -174 + tuckDip - zip01 * 5,
        lowerSpine: lerp(0.14, 0.01, zip01),
        upperSpine: lerp(0.22, 0.03, zip01),
        headPitch: lerp(0.28, 0.04, zip01),
        backFootX: -15,
        frontFootX: 26,
        backHandIK: {
          x: lerp(32, 44, tuck01),
          y: lerp(-202, -224, zip01),
        },
        frontHandIK: {
          x: lerp(68, 42, tuck01) + zip01 * 30,
          y: lerp(-246, -210, tuck01) - zip01 * 14,
        },
        coatSwing: 0.09 + tuckDip * 0.018 + zip01 * 0.10,
        chestTwist: lerp(0.18, 0.34, zip01),
      });
    }

    case "velvet_rug_fold_edge_showcase": {
      // Hero scoops folded thick velvet rug edge up to chest showcase, swaying smoothly to show plush thickness!
      const raise01 = smootherstep(clamp01((p - 0.04) / 0.44));
      const angleWave = Math.sin(t * 2.8) * 10;
      return buildFromTargets({
        offsetX: lerp(-7, 7, raise01) + angleWave * 0.25,
        pelvisY: -174 + Math.sin(raise01 * Math.PI) * 5 - raise01 * 4,
        lowerSpine: lerp(0.11, 0.01, raise01) + angleWave * 0.002,
        upperSpine: lerp(0.18, 0.03, raise01) + angleWave * 0.003,
        headPitch: lerp(0.24, 0.08, raise01),
        backFootX: -16,
        frontFootX: 28,
        backHandIK: {
          x: lerp(28, 38, raise01),
          y: lerp(-196, -226, raise01) + angleWave * 0.6,
        },
        frontHandIK: {
          x: lerp(52, 72, raise01),
          y: lerp(-196, -230, raise01) - angleWave * 0.6,
        },
        coatSwing: 0.09 + raise01 * 0.10,
        chestTwist: lerp(0.16, 0.32, raise01),
      });
    }

    case "wrist_pulse_tap_scent_bloom": {
      // Hero leans slightly raising inner wrist, taps pulse point rhythmically forward of torso (0 face overlap!), then lifts tall
      const raise01 = smootherstep(clamp01(p / 0.30));
      const tapEnv = Math.sin(clamp01((p - 0.24) / 0.44) * Math.PI);
      const pulseTap = Math.sin(t * 5.2) * 11 * tapEnv;
      const bloom01 = smootherstep(clamp01((p - 0.64) / 0.30));
      return buildFromTargets({
        offsetX: lerp(-6, 8, bloom01) + tapEnv * 3,
        pelvisY: -174 + tapEnv * 5 - bloom01 * 4,
        lowerSpine: lerp(0.10, -0.01, bloom01) + tapEnv * 0.03,
        upperSpine: lerp(0.17, 0.01, bloom01) + tapEnv * 0.04,
        headPitch: lerp(0.20, -0.05, bloom01),
        backFootX: -14,
        frontFootX: 26,
        backHandIK: {
          x: lerp(28, 44, raise01),
          y: lerp(-198, -230, raise01) - bloom01 * 6,
        },
        frontHandIK: {
          x: lerp(42, 58, raise01) + pulseTap * 0.7 + bloom01 * 14,
          y: lerp(-202, -234, raise01) + pulseTap * 0.6 - bloom01 * 14,
        },
        coatSwing: 0.10 + bloom01 * 0.10,
        chestTwist: lerp(0.18, 0.34, bloom01),
      });
    }

    case "duo_gift_bag_premium_handover": {
      // Hero gathers obsidian & gold-foil gift bag warmly, steps weight forward extending it with welcoming nod!
      const gather01 = smootherstep(clamp01(p / 0.28));
      const offer01 = smootherstep(clamp01((p - 0.10) / 0.56));
      const nod = Math.sin(clamp01((p - 0.54) / 0.36) * Math.PI) * 0.11;
      const dip = Math.sin(offer01 * Math.PI) * 6;
      return buildFromTargets({
        offsetX: lerp(-9, 12, offer01) - gather01 * 2,
        pelvisY: -175 + dip - offer01 * 3,
        lowerSpine: lerp(0.01, 0.12, offer01),
        upperSpine: lerp(0.04, 0.18, offer01),
        headPitch: lerp(0.10, 0.14, offer01) + nod,
        backFootX: -16,
        frontFootX: 28,
        backHandIK: {
          x: lerp(14, 38, offer01),
          y: lerp(-188, -220, offer01),
        },
        frontHandIK: {
          x: lerp(30, 82, offer01),
          y: lerp(-194, -238, offer01) - dip * 0.4,
        },
        coatSwing: 0.10 + Math.sin(offer01 * Math.PI) * 0.14,
        chestTwist: lerp(0.16, 0.34, offer01),
      });
    }

    case "wrist_dab_scent_trail_wave": {
      // Hero leans to glide roll-on across inner wrist, then rises sweeping hand forward as golden scent trail blossoms!
      const glideEnv = Math.sin(clamp01(p / 0.60) * Math.PI);
      const glide = Math.sin(t * 5.0) * 13 * glideEnv;
      const sweep01 = smootherstep(clamp01((p - 0.52) / 0.38));
      return buildFromTargets({
        offsetX: lerp(-7, 9, sweep01) + glideEnv * 2,
        pelvisY: -174 + glideEnv * 4 - sweep01 * 5,
        lowerSpine: lerp(0.11, 0.0, sweep01) + glideEnv * 0.03,
        upperSpine: lerp(0.18, 0.02, sweep01) + glideEnv * 0.04,
        headPitch: lerp(0.24, -0.04, sweep01),
        backFootX: -15,
        frontFootX: 26,
        backHandIK: {
          x: lerp(34, 48, smootherstep(clamp01(p * 1.8))),
          y: lerp(-206, -228, sweep01),
        },
        frontHandIK: {
          x: lerp(42 + glide * 0.72, 76, sweep01),
          y: lerp(-218 + glide * 0.52, -248, sweep01),
        },
        coatSwing: 0.08 + glideEnv * 0.09 + sweep01 * 0.12,
        chestTwist: lerp(0.19, 0.35, sweep01),
      });
    }

    case "travel_dopp_kit_6ml_tuck": {
      // Hero leans in lowering 6ml roll-on cleanly into leather dopp kit, zips across & rises holding kit neatly!
      const tuck01 = smootherstep(clamp01((p - 0.04) / 0.46));
      const zip01 = smootherstep(clamp01((p - 0.48) / 0.40));
      const tuckDip = Math.sin(tuck01 * Math.PI) * 5.5;
      return buildFromTargets({
        offsetX: lerp(-7, 8, zip01),
        pelvisY: -174 + tuckDip - zip01 * 5,
        lowerSpine: lerp(0.14, 0.01, zip01),
        upperSpine: lerp(0.22, 0.03, zip01),
        headPitch: lerp(0.28, 0.04, zip01),
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(32, 46, tuck01),
          y: lerp(-198, -222, zip01),
        },
        frontHandIK: {
          x: lerp(68, 44, tuck01) + zip01 * 28,
          y: lerp(-246, -208, tuck01) - zip01 * 14,
        },
        coatSwing: 0.09 + tuckDip * 0.018 + zip01 * 0.10,
        chestTwist: lerp(0.18, 0.34, zip01),
      });
    }

    case "velvet_rug_plush_press_rebound": {
      // Hero leans & presses hand into plush embossed velvet pile, letting it rebound visibly twice!
      const lean01 = smootherstep(clamp01(p / 0.30));
      const press = Math.sin(t * 3.6) * 14;
      const rebound = Math.cos(t * 3.6) * 6;
      return buildFromTargets({
        offsetX: lean01 * 5,
        pelvisY: lerp(-175, -168, lean01) + press * 0.22,
        lowerSpine: lerp(0.05, 0.14, lean01) + press * 0.003,
        upperSpine: lerp(0.10, 0.22, lean01) + press * 0.005,
        headPitch: lerp(0.16, 0.26, lean01) + press * 0.003,
        backFootX: -17,
        frontFootX: 28,
        backHandIK: { x: lerp(32, 42, lean01), y: lerp(-212, -202, lean01) },
        frontHandIK: {
          x: lerp(48, 62, lean01) + rebound,
          y: lerp(-224, -206, lean01) + press,
        },
        chestTwist: 0.22 + rebound * 0.005,
      });
    }

    case "three_bottle_gift_fan_display": {
      // Hero scoops fanned trio of 6ml bottles smoothly from waist into proud chest display with gentle showcase sway
      const lift01 = smootherstep(clamp01((p - 0.04) / 0.44));
      const showcaseWave = Math.sin(t * 2.8) * 9;
      return buildFromTargets({
        offsetX: lerp(-7, 8, lift01) + showcaseWave * 0.25,
        pelvisY: -174 + Math.sin(lift01 * Math.PI) * 5 - lift01 * 4,
        lowerSpine: lerp(0.10, 0.0, lift01) + showcaseWave * 0.002,
        upperSpine: lerp(0.17, 0.02, lift01) + showcaseWave * 0.003,
        headPitch: lerp(0.20, 0.02, lift01),
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(28, 40, lift01) - showcaseWave * 0.3,
          y: lerp(-196, -228, lift01) + showcaseWave * 0.6,
        },
        frontHandIK: {
          x: lerp(48, 72, lift01) + showcaseWave * 0.3,
          y: lerp(-198, -236, lift01) - showcaseWave * 0.6,
        },
        coatSwing: 0.09 + lift01 * 0.12,
        chestTwist: lerp(0.16, 0.34, lift01),
      });
    }

    case "car_console_6ml_pocket_stash": {
      // Hero glides 6ml roll-on cleanly down into car console tray, taps it secure & straightens tall ready to drive!
      const slide01 = smootherstep(clamp01((p - 0.04) / 0.48));
      const tapEnv = Math.sin(clamp01((p - 0.44) / 0.24) * Math.PI);
      const settle01 = smootherstep(clamp01((p - 0.56) / 0.36));
      return buildFromTargets({
        offsetX: lerp(-6, 8, slide01) - settle01 * 5,
        pelvisY: -174 + Math.sin(slide01 * Math.PI) * 7 - settle01 * 4,
        lowerSpine: lerp(0.03, 0.16, slide01) - settle01 * 0.12,
        upperSpine: lerp(0.07, 0.25, slide01) - settle01 * 0.18,
        headPitch: lerp(0.12, 0.28, slide01) - settle01 * 0.20,
        backFootX: -15,
        frontFootX: 26,
        backHandIK: {
          x: lerp(26, 46, slide01) - settle01 * 8,
          y: lerp(-198, -218, slide01) - settle01 * 8,
        },
        frontHandIK: {
          x: lerp(74, 42, slide01) + settle01 * 24,
          y: lerp(-250, -196, slide01) + tapEnv * 6 - settle01 * 34,
        },
        coatSwing: 0.10 + Math.sin(slide01 * Math.PI) * 0.10,
        chestTwist: 0.20 + slide01 * 0.10,
      });
    }

    case "velvet_rug_anti_slip_backing_flip": {
      // Hero flips embossed velvet rug cleanly to reveal underside silicone anti-slip matrix, then tilts proudly!
      const flip01 = smootherstep(clamp01((p - 0.06) / 0.50));
      const tiltWave = Math.sin(t * 2.8) * 10;
      return buildFromTargets({
        offsetX: lerp(-4, 6, flip01),
        pelvisY: -175 + Math.sin(flip01 * Math.PI) * 5,
        lowerSpine: lerp(0.08, 0.03, flip01),
        upperSpine: lerp(0.15, 0.06, flip01),
        headPitch: lerp(0.22, 0.10, flip01),
        backFootX: -16,
        frontFootX: 28,
        backHandIK: {
          x: lerp(26, 40, flip01),
          y: lerp(-206, -230, flip01) + tiltWave * 0.6,
        },
        frontHandIK: {
          x: lerp(52, 74, flip01),
          y: lerp(-228, -206, flip01) - tiltWave * 0.6,
        },
        chestTwist: lerp(0.18, 0.30, flip01),
      });
    }

    case "jacket_lapel_scent_trail_check": {
      // Hero leans subtly brushing tailored jacket lapel, lifts posture tall & nods warmly as crisp musk aroma lingers!
      const brushEnv = Math.sin(clamp01(p / 0.62) * Math.PI);
      const checkWave = Math.sin(t * 4.2) * 11 * brushEnv;
      const proud01 = smootherstep(clamp01((p - 0.52) / 0.38));
      return buildFromTargets({
        offsetX: lerp(-7, 8, proud01) + brushEnv * 2,
        pelvisY: -174 + brushEnv * 4 - proud01 * 5,
        lowerSpine: lerp(0.10, -0.01, proud01) + brushEnv * 0.025,
        upperSpine: lerp(0.17, 0.01, proud01) + brushEnv * 0.035,
        headPitch: lerp(0.18, -0.07, proud01) + checkWave * 0.005,
        backFootX: -14,
        frontFootX: 26,
        backHandIK: {
          x: lerp(22, 36, proud01),
          y: lerp(-196, -218, proud01),
        },
        frontHandIK: {
          x: lerp(42, 64, proud01) + checkWave * 0.65,
          y: lerp(-218, -244, proud01) + checkWave * 0.5,
        },
        coatSwing: 0.08 + brushEnv * 0.09 + proud01 * 0.12,
        chestTwist: lerp(0.18, 0.35, proud01),
      });
    }

    case "unbox_nur_pazar_courier_parcel": {
      // Hero leans over courier box, peels lid wide open with both hands, peers inside & rises with a delighted nod!
      const open01 = smootherstep(clamp01((p - 0.04) / 0.48));
      const delight01 = smootherstep(clamp01((p - 0.52) / 0.38));
      const nod = Math.sin(clamp01((p - 0.56) / 0.34) * Math.PI) * 0.10;
      return buildFromTargets({
        offsetX: lerp(-8, 9, open01) - delight01 * 4,
        pelvisY: -174 + Math.sin(open01 * Math.PI) * 7 - delight01 * 5,
        lowerSpine: lerp(0.14, 0.01, delight01),
        upperSpine: lerp(0.23, 0.03, delight01),
        headPitch: lerp(0.30, 0.04, delight01) + nod,
        backFootX: -16,
        frontFootX: 27,
        backHandIK: {
          x: lerp(44, 20, open01) + delight01 * 10,
          y: lerp(-196, -238, open01) - delight01 * 8,
        },
        frontHandIK: {
          x: lerp(44, 80, open01) - delight01 * 6,
          y: lerp(-196, -252, open01) - delight01 * 10,
        },
        coatSwing: 0.10 + Math.sin(open01 * Math.PI) * 0.12 + delight01 * 0.08,
        chestTwist: lerp(0.16, 0.34, open01),
      });
    }

    case "collar_point_6ml_touch_refresh": {
      // Hero leans subtly bringing 6ml roll-on cleanly to collar pulse-point (clear of blank face!), dabs twice & steps tall!
      const raise01 = smootherstep(clamp01(p / 0.32));
      const dabEnv = Math.sin(clamp01((p - 0.26) / 0.42) * Math.PI);
      const dab = Math.sin(t * 4.8) * 10 * dabEnv;
      const finish01 = smootherstep(clamp01((p - 0.64) / 0.32));
      return buildFromTargets({
        offsetX: lerp(-7, 8, finish01) + dabEnv * 2,
        pelvisY: -174 + dabEnv * 4 - finish01 * 5,
        lowerSpine: lerp(0.10, -0.01, finish01) + dabEnv * 0.025,
        upperSpine: lerp(0.17, 0.01, finish01) + dabEnv * 0.035,
        headPitch: lerp(0.16, -0.07, clamp01(raise01 * 0.45 + finish01 * 0.55)),
        backFootX: -15,
        frontFootX: 26,
        backHandIK: {
          x: lerp(22, 36, raise01),
          y: lerp(-188, -214, raise01),
        },
        frontHandIK: {
          x: lerp(40, 50, raise01) + dab * 0.55 + finish01 * 18,
          y: lerp(-204, -242, raise01) + dab * 0.45 + finish01 * 6,
        },
        coatSwing: 0.08 + dabEnv * 0.09 + finish01 * 0.12,
        chestTwist: lerp(0.18, 0.34, finish01),
      });
    }

    case "gift_velvet_pouch_6ml_drawstring_pull": {
      // Hero leans in pulling twin gold drawstrings wide apart cinching velvet pouch, then rises presenting proudly!
      const pull01 = smootherstep(clamp01((p - 0.04) / 0.48));
      const lift01 = smootherstep(clamp01((p - 0.50) / 0.38));
      const cinchEnv = Math.sin(pull01 * Math.PI);
      return buildFromTargets({
        offsetX: lerp(-8, 9, lift01) - cinchEnv * 4,
        pelvisY: -174 + cinchEnv * 7 - lift01 * 6,
        lowerSpine: lerp(0.14, 0.01, lift01) + cinchEnv * 0.04,
        upperSpine: lerp(0.22, 0.03, lift01) + cinchEnv * 0.05,
        headPitch: lerp(0.28, 0.04, lift01),
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(50, 20, pull01) + lift01 * 16,
          y: lerp(-200, -228, pull01) - lift01 * 18,
        },
        frontHandIK: {
          x: lerp(48, 82, pull01) - lift01 * 8,
          y: lerp(-202, -238, pull01) - lift01 * 18,
        },
        coatSwing: 0.09 + cinchEnv * 0.14 + lift01 * 0.08,
        chestTwist: lerp(0.16, 0.36, lift01),
      });
    }

    case "velvet_rug_unroll_floor_smooth_glide": {
      // Hero crouches smoothly & glides front hand forward as plush velvet rug unrolls flat, then rises unhurriedly (0% elbow snap!)
      const crouch01 = smootherstep(clamp01(p / 0.34));
      const unroll01 = smootherstep(clamp01((p - 0.22) / 0.52));
      const stand01 = smootherstep(clamp01((p - 0.66) / 0.34));
      const lowFactor = crouch01 * (1 - stand01 * 0.85);
      const pelY = lerp(-174, -112, lowFactor);
      return buildFromTargets({
        offsetX: lerp(-12, 16, unroll01),
        pelvisY: pelY,
        lowerSpine: lerp(0.06, 0.38, lowFactor),
        upperSpine: lerp(0.10, 0.48, lowFactor),
        headPitch: lerp(0.10, 0.38, lowFactor),
        backFootX: -26,
        frontFootX: 24,
        // Hand targets track pelvisY smoothly so shoulders descend WITH hands (eliminates 9.77px elbow reach snap at p=0.19!)
        backHandIK: {
          x: lerp(30, 48, lowFactor),
          y: pelY - lerp(28, -46, lowFactor),
        },
        frontHandIK: {
          x: lerp(40, 74, unroll01) - stand01 * 14,
          y: pelY - lerp(26, -54, lowFactor),
        },
        coatSwing: 0.10 + lowFactor * 0.24,
        chestTwist: lerp(0.22, 0.16, lowFactor),
      });
    }

    case "pair_two_oils_side_by_side_compare": {
      // Hero raises twin 6ml perfume oils side-by-side, weighing & inspecting each aroma smoothly with head shift!
      const lift01 = smootherstep(clamp01((p - 0.04) / 0.36));
      const sway = Math.sin(t * 2.8) * 13;
      return buildFromTargets({
        offsetX: sway * 0.25,
        pelvisY: -175 - lift01 * 2,
        lowerSpine: lerp(0.06, 0.02, lift01) + sway * 0.002,
        upperSpine: lerp(0.11, 0.05, lift01) + sway * 0.004,
        headPitch: lerp(0.18, 0.08, lift01) + sway * 0.004,
        backFootX: -16,
        frontFootX: 26,
        backHandIK: {
          x: lerp(28, 34, lift01) - sway * 0.25,
          y: lerp(-200, -228, lift01) + sway * 0.85,
        },
        frontHandIK: {
          x: lerp(48, 72, lift01) + sway * 0.25,
          y: lerp(-202, -230, lift01) - sway * 0.85,
        },
        chestTwist: 0.24 + sway * 0.005,
      });
    }

    case "apply_rollon_wrist_closeup":
    case "apply_rollon_golden_aura":
    default: {
      // Signature hero action: focused lean-in gliding 6ml roll-on across inner wrist -> proud tall golden-aura reveal!
      const glideEnv = Math.sin(clamp01(p / 0.64) * Math.PI);
      const glide = Math.sin(t * 5.4) * 10 * glideEnv;
      const proudLift = smootherstep(clamp01((p - 0.56) / 0.34));
      return buildFromTargets({
        offsetX: lerp(-6, 7, proudLift) + glide * 0.18,
        pelvisY: -174 + glideEnv * 3.5 - proudLift * 5,
        lowerSpine: lerp(0.10, 0.0, proudLift) + glideEnv * 0.02,
        upperSpine: lerp(0.17, 0.02, proudLift) + glideEnv * 0.03,
        headPitch: lerp(0.24, -0.06, proudLift),
        backFootX: -14,
        frontFootX: 26,
        backHandIK: { x: lerp(34, 42, proudLift), y: lerp(-232, -222, proudLift) },
        frontHandIK: {
          x: lerp(42 + glide, 62, proudLift),
          y: lerp(-240 + glide * 0.25, -254, proudLift),
        },
        coatSwing: 0.08 + glideEnv * 0.08 + proudLift * 0.12,
        chestTwist: lerp(0.18, 0.34, proudLift),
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
  withRimLight = true,
): void {
  // 1. Refined dark-espresso ink silhouette
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0 + outlineW, p1, r1 + outlineW);
  appendTaperedCapsule(ctx, p1, r1 + outlineW, p2, r2 + outlineW);
  ctx.fillStyle = INK;
  ctx.fill();

  // 2. Shadow base tone
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillShadow;
  ctx.fill();

  // 3. Clipped volumetric cel-lit primary form + warm leading rim highlight + subtle joint crease
  ctx.save();
  ctx.clip();

  ctx.save();
  ctx.translate(3.4 * facing, -1.8);
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0 * 0.98, p1, r1 * 0.98);
  appendTaperedCapsule(ctx, p1, r1 * 0.98, p2, r2 * 0.98);
  ctx.fillStyle = fillMain;
  ctx.fill();
  ctx.restore();

  if (withRimLight) {
    // Crisp warm sunlit rim along the front leading contour of the sleeve/trouser
    ctx.strokeStyle = WARM_RIM;
    ctx.lineWidth = Math.max(2.0, r1 * 0.34);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(p0.x + facing * r0 * 0.68, p0.y - r0 * 0.12);
    ctx.lineTo(p1.x + facing * r1 * 0.72, p1.y - r1 * 0.08);
    ctx.lineTo(p2.x + facing * r2 * 0.65, p2.y);
    ctx.stroke();
  }

  // Subtle fabric fold accent on the inner bend of knee / elbow
  ctx.strokeStyle = "rgba(18, 14, 12, 0.16)";
  ctx.lineWidth = Math.max(1.4, r1 * 0.18);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(p1.x - facing * r1 * 0.45, p1.y - r1 * 0.18);
  ctx.quadraticCurveTo(p1.x, p1.y + r1 * 0.14, p1.x + facing * r1 * 0.28, p1.y + r1 * 0.06);
  ctx.stroke();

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
  const soleH = 4.8 * scale;

  ctx.save();
  ctx.translate(foot.heel.x, foot.heel.y);
  ctx.scale(facing, 1);

  if (foot.isPlanted && foot.pitchRad > 0.04) {
    // 2-PIECE BENT PUSH-OFF SHOE: Rear heel segment rotated by `rearAngle`, front toe-box flat on floor!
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

    // Subtle leather sheen highlight along vamp ridge
    ctx.strokeStyle = "rgba(255, 248, 232, 0.24)";
    ctx.lineWidth = 2.0 * scale;
    ctx.beginPath();
    ctx.moveTo(2 * scale, -h * 0.80);
    ctx.quadraticCurveTo(rearLen * 0.5, -h * 0.88, rearLen, -h * 0.55);
    ctx.stroke();

    ctx.lineWidth = outlineW * 0.72;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundedRectPath(ctx, -3.5 * scale, -soleH, rearLen + 6 * scale, soleH, 2.2 * scale);
    ctx.fillStyle = soleColor;
    ctx.fill();
    ctx.fillStyle = "rgba(24, 18, 14, 0.18)";
    ctx.fillRect(-3 * scale, -soleH * 0.36, rearLen + 5 * scale, soleH * 0.36);
    ctx.restore();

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

    // Toe-cap specular glint
    ctx.fillStyle = "rgba(255, 248, 235, 0.22)";
    ctx.beginPath();
    ctx.ellipse(toeLen * 0.55, -th * 0.72, toeLen * 0.32, 2.1 * scale, -0.1, 0, Math.PI * 2);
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

    // Upper leather / suede directional sheen highlight
    ctx.fillStyle = "rgba(255, 248, 235, 0.20)";
    ctx.beginPath();
    ctx.ellipse(w * 0.68, -h * 0.52, w * 0.20, 2.4 * scale, 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = outlineW * 0.75;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Crisp minimalist sneaker / loafer quarter stitch accent
    ctx.strokeStyle = "rgba(255, 250, 240, 0.28)";
    ctx.lineWidth = 1.9 * scale;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, -h * 0.62);
    ctx.lineTo(w * 0.56, -soleH - 2 * scale);
    ctx.stroke();

    roundedRectPath(ctx, -3.5 * scale, -soleH, w + 1.5 * scale, soleH, 2.4 * scale);
    ctx.fillStyle = soleColor;
    ctx.fill();
    ctx.fillStyle = "rgba(24, 18, 14, 0.18)";
    ctx.fillRect(-3 * scale, -soleH * 0.36, w, soleH * 0.36);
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
  const halfShoulder = 22.5 * scale + twistExpand;
  const halfHip = 19.8 * scale;
  const tailLag = coatTailSwing * 28 * scale;
  const shirtShiftX = chestTwist * 3.2 * scale;

  const traceJacket = (pad: number) => {
    ctx.beginPath();
    ctx.moveTo(-halfShoulder - pad, topY - pad);
    ctx.quadraticCurveTo(0, topY - 6.5 * scale - pad, halfShoulder + pad, topY - pad);
    ctx.lineTo(halfHip + 3.2 * scale + pad, botY + pad);
    ctx.quadraticCurveTo(
      0,
      botY + 5.5 * scale + pad,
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

  // Lit primary jacket body with subtle top-to-hem volumetric cloth gradient
  const jacketGrad = ctx.createLinearGradient(0, topY - 8 * scale, 0, botY + 12 * scale);
  jacketGrad.addColorStop(0, palette.jacketMain);
  jacketGrad.addColorStop(0.76, palette.jacketMain);
  jacketGrad.addColorStop(1, palette.jacketShadow);
  ctx.fillStyle = jacketGrad;
  ctx.fillRect(
    -halfShoulder + 6.5 * scale,
    topY - 10 * scale,
    halfShoulder * 2.1,
    torsoLen + 36 * scale,
  );

  // Subtle ambient shadow fold sweeping diagonally from rear shoulder to hem
  ctx.fillStyle = "rgba(12, 10, 14, 0.14)";
  ctx.beginPath();
  ctx.moveTo(-halfShoulder, topY + 6 * scale);
  ctx.quadraticCurveTo(-2 * scale, topY + torsoLen * 0.55, -halfHip * 0.25, botY + 8 * scale);
  ctx.lineTo(-halfHip - tailLag - 8 * scale, botY + 8 * scale);
  ctx.closePath();
  ctx.fill();

  // Inner crisp shirt V-panel shifting subtly with 2.5D chest counter-twist!
  ctx.beginPath();
  ctx.moveTo(2.4 * scale + shirtShiftX, topY - 2 * scale);
  ctx.lineTo(halfShoulder * 0.82 + shirtShiftX * 0.5, topY + 2 * scale);
  ctx.lineTo(halfHip * 0.58 + shirtShiftX * 0.4, botY + 4 * scale);
  ctx.lineTo(4.4 * scale + shirtShiftX, botY + 4 * scale);
  ctx.closePath();
  const shirtGrad = ctx.createLinearGradient(0, topY, 0, botY);
  shirtGrad.addColorStop(0, palette.shirtInner);
  shirtGrad.addColorStop(1, "rgba(215, 206, 192, 0.92)");
  ctx.fillStyle = shirtGrad;
  ctx.fill();

  // Soft collar cast-shadow under the neck line
  ctx.fillStyle = "rgba(24, 18, 14, 0.18)";
  ctx.beginPath();
  ctx.ellipse(halfShoulder * 0.26 + shirtShiftX * 0.5, topY + 4 * scale, 12 * scale, 5 * scale, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted notched lapel stripe with subtle highlight edge
  ctx.beginPath();
  ctx.moveTo(0.8 * scale + shirtShiftX, topY - 1 * scale);
  ctx.lineTo(7.4 * scale + shirtShiftX, topY + 1 * scale);
  ctx.lineTo(10.2 * scale + shirtShiftX * 0.8, topY + torsoLen * 0.34);
  ctx.lineTo(8.0 * scale + shirtShiftX * 0.6, botY + 4 * scale);
  ctx.lineTo(2.4 * scale + shirtShiftX * 0.6, botY + 4 * scale);
  ctx.closePath();
  ctx.fillStyle = palette.jacketLapel;
  ctx.fill();

  // Tailored pocket welt with crisp folded champagne silk pocket square & subtle jacket buttons
  ctx.fillStyle = "rgba(248, 226, 178, 0.86)";
  ctx.beginPath();
  ctx.moveTo(-8.5 * scale, topY + torsoLen * 0.355);
  ctx.lineTo(-5.2 * scale, topY + torsoLen * 0.305);
  ctx.lineTo(-1.4 * scale, topY + torsoLen * 0.355);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 245, 224, 0.32)";
  ctx.lineWidth = 2.0 * scale;
  ctx.beginPath();
  ctx.moveTo(-9.5 * scale, topY + torsoLen * 0.36);
  ctx.lineTo(-0.5 * scale, topY + torsoLen * 0.36);
  ctx.stroke();

  ctx.fillStyle = palette.jacketShadow;
  for (const by of [0.56, 0.78]) {
    ctx.beginPath();
    ctx.arc(4.8 * scale + shirtShiftX * 0.6, topY + torsoLen * by, 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm key-light rim edge along the leading front silhouette
  ctx.strokeStyle = WARM_RIM;
  ctx.lineWidth = 3.6 * scale;
  ctx.beginPath();
  ctx.moveTo(halfShoulder - 1.5 * scale, topY + 2 * scale);
  ctx.lineTo(halfHip + 1.8 * scale, botY - 2 * scale);
  ctx.stroke();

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
  // Grounded tapered neck with subtle jaw-cast shadow
  ctx.beginPath();
  appendTaperedCapsule(ctx, shoulder, 7.5 * scale + outlineW, neck, 6.8 * scale + outlineW);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  appendTaperedCapsule(ctx, shoulder, 7.5 * scale, neck, 6.8 * scale);
  ctx.fillStyle = palette.headShadow;
  ctx.fill();

  // Smooth 100% faceless oval head (ZERO eyes, ZERO nose, ZERO mouth, ZERO ears — bright smooth luma > 185!)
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

  // Lit primary dome shifted smoothly toward front-upper key light
  const headGrad = ctx.createRadialGradient(rx * 0.32, -ry * 0.24, rx * 0.08, rx * 0.14, -ry * 0.08, rx * 1.18);
  headGrad.addColorStop(0, "#FFFDF9");
  headGrad.addColorStop(0.58, palette.headFill);
  headGrad.addColorStop(1, palette.headShadow);
  ctx.beginPath();
  ctx.ellipse(rx * 0.22, -ry * 0.14, rx * 0.96, ry * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = headGrad;
  ctx.fill();

  // Subtle luminous studio rim highlight along the front-upper temple edge (bright ivory, 0 dark marks!)
  ctx.strokeStyle = "rgba(255, 252, 244, 0.72)";
  ctx.lineWidth = 3.2 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(0, 0, rx - 1.6 * scale, ry - 1.6 * scale, 0, -Math.PI * 0.42, Math.PI * 0.18);
  ctx.stroke();

  ctx.restore();

  if (hasKufi) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -ry * 0.36, rx * 1.03, ry * 0.70, -0.05, Math.PI * 1.03, Math.PI * 1.97);
    ctx.closePath();
    const kufiGrad = ctx.createLinearGradient(-rx, -ry, rx, -ry * 0.25);
    kufiGrad.addColorStop(0, palette.kufiBand);
    kufiGrad.addColorStop(0.45, palette.kufiMain);
    kufiGrad.addColorStop(1, palette.kufiMain);
    ctx.fillStyle = kufiGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Subtle sunlit top crown highlight & woven rib accents on Kufi
    ctx.fillStyle = "rgba(255, 248, 228, 0.24)";
    ctx.beginPath();
    ctx.ellipse(rx * 0.28, -ry * 0.72, rx * 0.46, ry * 0.24, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = outlineW * 0.92;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Embroidered kufi trim band with delicate highlight thread
    ctx.beginPath();
    ctx.moveTo(-rx * 0.98, -ry * 0.34);
    ctx.quadraticCurveTo(0, -ry * 0.23, rx * 0.98, -ry * 0.38);
    ctx.lineWidth = 5.0 * scale;
    ctx.strokeStyle = palette.kufiBand;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-rx * 0.92, -ry * 0.36);
    ctx.quadraticCurveTo(0, -ry * 0.26, rx * 0.92, -ry * 0.40);
    ctx.lineWidth = 1.6 * scale;
    ctx.strokeStyle = "rgba(255, 240, 198, 0.52)";
    ctx.stroke();
    ctx.restore();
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
  // Smooth fingerless capsule hand (100% Halal: zero separated fingers) with soft cel highlight
  const r = 6.4 * scale;
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, r + outlineW, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hand.x + r * 0.18, hand.y - r * 0.2, r * 0.44, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 252, 245, 0.35)";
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

/**
 * Deterministic read-only skeleton solver for all 55 Nur Pazar 2D Cinema actions
 * (used by 60fps continuity, head-clearance, and expressiveness QA tests).
 */
export function solveNurCinemaActionRig(params: {
  actionId: NurCinemaActionId;
  localSec: number;
  progress01: number;
  voiceEnergy?: number;
  scale?: number;
  originX?: number;
  floorY?: number;
  facing?: 1 | -1;
}): {
  rig: SolvedCinemaRig;
  headRx: number;
  headRy: number;
} {
  const scale = params.scale ?? 1.28;
  const originX = params.originX ?? 455;
  const floorY = params.floorY ?? 1495;
  const facing: 1 | -1 = params.facing === -1 ? -1 : 1;
  const voiceEnergy = params.voiceEnergy ?? 0.45;
  if (isPureWalkingAction(params.actionId)) {
    const stepHz = params.actionId === "check_watch_late_walk" ? 2.02 : DEFAULT_STEP_HZ;
    const carryMode: WalkCarryMode =
      params.actionId === "film_walk_carrying_bag"
        ? "shopping_bag"
        : params.actionId === "check_watch_late_walk"
          ? "check_watch"
          : params.actionId === "rain_umbrella_stroll"
            ? "umbrella"
            : "none";
    const solved = solveZeroSlipFilmWalkLocal({
      tau: Math.max(0, params.localSec) * stepHz,
      voiceEnergy,
      carryMode,
    });
    const worldWalkPx = solved.pelvisLocalX * scale;
    return {
      rig: toWorldRig(solved.rigLocal, originX + worldWalkPx * facing, floorY, scale, worldWalkPx, facing),
      headRx: HEAD_RX * scale,
      headRy: HEAD_RY * scale,
    };
  }
  const solved = solveActingPoseLocal({
    actionId: params.actionId,
    localSec: params.localSec,
    progress01: params.progress01,
    voiceEnergy,
  });
  const worldOffsetPx = solved.offsetX * scale;
  return {
    rig: toWorldRig(solved.rigLocal, originX + worldOffsetPx * facing, floorY, scale, worldOffsetPx, facing),
    headRx: HEAD_RX * scale,
    headRy: HEAD_RY * scale,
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
  const ow = 2.85 * scale;
  const f = rig.facing;

  const shadowCx = (rig.backFoot.ball.x + rig.frontFoot.ball.x) * 0.5;
  const footSpan = Math.abs(rig.frontFoot.ball.x - rig.backFoot.ball.x);
  const shadowRx = clamp(50 * scale + footSpan * 0.36, 46 * scale, 106 * scale);
  const floorY = Math.max(
    rig.backFoot.ball.y,
    rig.frontFoot.ball.y,
    rig.backFoot.heel.y,
    rig.frontFoot.heel.y,
  );

  ctx.save();
  // Dual-layer studio contact shadow: soft ambient penumbra + tight per-foot ground occlusion
  const ambGrad = ctx.createRadialGradient(
    shadowCx,
    floorY + 3 * scale,
    shadowRx * 0.14,
    shadowCx,
    floorY + 3 * scale,
    shadowRx,
  );
  ambGrad.addColorStop(0, "rgba(22, 16, 12, 0.24)");
  ambGrad.addColorStop(0.62, "rgba(22, 16, 12, 0.11)");
  ambGrad.addColorStop(1, "rgba(22, 16, 12, 0)");
  ctx.fillStyle = ambGrad;
  ctx.beginPath();
  ctx.ellipse(shadowCx, floorY + 3 * scale, shadowRx, 12.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const ft of [rig.backFoot, rig.frontFoot]) {
    const liftPx = Math.max(0, floorY - Math.max(ft.ball.y, ft.heel.y));
    const groundFactor = clamp01(1 - liftPx / (52 * scale));
    if (groundFactor <= 0.05) continue;
    const fx = (ft.heel.x + ft.toe.x) * 0.5;
    const frx = (24 + (1 - groundFactor) * 10) * scale;
    const fry = 5.4 * scale;
    ctx.fillStyle = `rgba(18, 13, 10, ${(0.34 * groundFactor * groundFactor).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(fx, floorY + 2 * scale, frx, fry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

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
    "#17141A",
    f,
    false,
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
    false,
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
    true,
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

  // 6. Front arm + tailored shirt cuff + subtle brushed gold wristwatch + hand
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
    true,
  );
  // Crisp peeking inner shirt cuff + brushed gold wristwatch band on front wrist
  {
    const ang = Math.atan2(rig.frontHand.y - rig.frontElbow.y, rig.frontHand.x - rig.frontElbow.x);
    const cuffDist = 8.4 * scale;
    const cx = rig.frontHand.x - Math.cos(ang) * cuffDist;
    const cy = rig.frontHand.y - Math.sin(ang) * cuffDist;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = pal.shirtInner;
    ctx.fillRect(-2.2 * scale, -5.8 * scale, 4.2 * scale, 11.6 * scale);
    ctx.fillStyle = "#E6BC73";
    ctx.fillRect(0.6 * scale, -5.4 * scale, 2.8 * scale, 10.8 * scale);
    ctx.fillStyle = "rgba(255, 248, 224, 0.72)";
    ctx.fillRect(1.2 * scale, -4.4 * scale, 1.3 * scale, 4.6 * scale);
    ctx.restore();
  }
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
  const pw = tw + 42;
  const ph = 52;

  // Elevated soft studio drop shadow
  roundedRectPath(ctx, -pw / 2, -ph / 2 + 6, pw, ph, 26);
  ctx.fillStyle = "rgba(18, 12, 8, 0.26)";
  ctx.fill();

  // Pill body + delicate top highlight sheen
  roundedRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 26);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  const sheen = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.16)");
  sheen.addColorStop(0.5, "rgba(255, 255, 255, 0)");
  sheen.addColorStop(1, "rgba(0, 0, 0, 0.08)");
  ctx.fillStyle = sheen;
  ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
  ctx.restore();

  // Outer metallic/accent border + subtle inner hairline
  roundedRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 26);
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  roundedRectPath(ctx, -pw / 2 + 3.5, -ph / 2 + 3.5, pw - 7, ph - 7, 22.5);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 240, 200, 0.24)";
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

  // Warm luxury amber aura radiating softly from pure concentrated perfume oil
  const aura = ctx.createRadialGradient(0, -6, 3, 0, -6, 36);
  aura.addColorStop(0, "rgba(255, 214, 118, 0.44)");
  aura.addColorStop(0.55, "rgba(236, 174, 72, 0.16)");
  aura.addColorStop(1, "rgba(236, 174, 72, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -6, 36, 0, Math.PI * 2);
  ctx.fill();

  // Glass bottle body with rich liquid amber oil gradient
  roundedRectPath(ctx, -8, -20, 16, 34, 4.5);
  const oilGrad = ctx.createLinearGradient(-8, -20, 8, 14);
  oilGrad.addColorStop(0, "#FFE299");
  oilGrad.addColorStop(0.45, "#E8A948");
  oilGrad.addColorStop(1, "#A86920");
  ctx.fillStyle = oilGrad;
  ctx.fill();

  // Vertical glass specular gleam + luxury boutique gold label band
  ctx.fillStyle = "rgba(255, 252, 240, 0.62)";
  ctx.fillRect(-5.2, -17, 2.8, 28);
  ctx.fillStyle = "#1E1712";
  ctx.fillRect(-7.2, -9, 14.4, 12);
  ctx.fillStyle = "#E6BC73";
  ctx.fillRect(-5, -4, 10, 2.2);

  roundedRectPath(ctx, -8, -20, 16, 34, 4.5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Brushed metallic gold/champagne roller cap with vertical specular band
  const capGrad = ctx.createLinearGradient(-6.5, -35, 6.5, -35);
  capGrad.addColorStop(0, "#B8904E");
  capGrad.addColorStop(0.38, "#FCE5AE");
  capGrad.addColorStop(0.75, "#CFA45A");
  capGrad.addColorStop(1, "#8A6732");
  roundedRectPath(ctx, -6.5, -35, 13, 15, 2.5);
  ctx.fillStyle = capGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.stroke();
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
  const safeSec = Number.isFinite(localSec) ? localSec : 0;
  const safeOriginX = Number.isFinite(originX) ? originX : W * 0.5;
  const safeOriginY = Number.isFinite(originY) ? originY : H * 0.6;
  ctx.save();
  // Delicate silky golden scent ribbons curling gently into the air
  for (let w = 0; w < 2; w++) {
    const shift = safeSec * 2.1 + w * 1.7;
    const x0 = safeOriginX + dirX * (16 + w * 14);
    const y0 = safeOriginY - 6 - w * 14;
    const x1 = x0 + dirX * 48;
    const y1 = y0 - 24 + Math.sin(shift) * 14;
    const x2 = x0 + dirX * 98;
    const y2 = y0 - 46 + Math.cos(shift * 1.2) * 18;
    const ribGrad = ctx.createLinearGradient(x0, y0, x2, y2);
    ribGrad.addColorStop(0, "rgba(255, 224, 140, 0.56)");
    ribGrad.addColorStop(0.65, "rgba(242, 194, 98, 0.28)");
    ribGrad.addColorStop(1, "rgba(242, 194, 98, 0)");
    ctx.strokeStyle = ribGrad;
    ctx.lineWidth = 3.2 - w * 0.7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
    ctx.stroke();
  }

  // Luminous golden aroma motes with soft bokeh halos
  for (let i = 0; i < count; i++) {
    const phase = safeSec * 2.1 + i * 0.95;
    const life = ((phase * 0.28) % 1 + 1) % 1;
    const ox = safeOriginX + dirX * (18 + life * 148);
    const oy = safeOriginY - 8 + Math.sin(phase * 1.9 + i) * 26 - life * 54 - i * 4;
    const fade = clamp01(Math.sin(life * Math.PI));
    const r = (3.6 + (i % 3) * 1.8) * (0.7 + fade * 0.45);

    const halo = ctx.createRadialGradient(ox, oy, 0, ox, oy, r * 3.1);
    halo.addColorStop(0, `rgba(255, 236, 174, ${(0.55 * fade).toFixed(3)})`);
    halo.addColorStop(0.5, `rgba(242, 192, 94, ${(0.22 * fade).toFixed(3)})`);
    halo.addColorStop(1, "rgba(242, 192, 94, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ox, oy, r * 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 246, 212, ${(0.88 * fade).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ox, oy, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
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
      const nozzleX = h.x + 12;
      const nozzleY = h.y - 44;
      const cloudCx = h.x + 118 + progress01 * 62;
      const cloudCy = rig.head.y + 8 - progress01 * 48;
      const expand = 0.68 + progress01 * 0.92;
      ctx.save();

      // Soft translucent mist cone fanning out directly from the spray nozzle
      const coneGrad = ctx.createLinearGradient(nozzleX, nozzleY, cloudCx + 42 * expand, cloudCy - 24 * expand);
      coneGrad.addColorStop(0, `rgba(232, 244, 255, ${(puffAlpha * 0.42).toFixed(3)})`);
      coneGrad.addColorStop(0.55, `rgba(218, 236, 252, ${(puffAlpha * 0.24).toFixed(3)})`);
      coneGrad.addColorStop(1, "rgba(218, 236, 252, 0)");
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(nozzleX, nozzleY);
      ctx.lineTo(cloudCx + 36 * expand, cloudCy - 68 * expand);
      ctx.lineTo(cloudCx + 52 * expand, cloudCy + 54 * expand);
      ctx.closePath();
      ctx.fill();

      // Layered feathery translucent vapor puffs (no harsh dark cartoon rim!)
      const puffs = [
        { dx: 0, dy: 0, r: 74, a: 0.44 },
        { dx: -44, dy: 14, r: 54, a: 0.34 },
        { dx: 48, dy: 8, r: 58, a: 0.36 },
        { dx: -16, dy: -38, r: 52, a: 0.32 },
        { dx: 30, dy: -34, r: 48, a: 0.30 },
        { dx: 76, dy: -18, r: 40, a: 0.22 },
      ];
      for (const pf of puffs) {
        const px = cloudCx + pf.dx * expand;
        const py = cloudCy + pf.dy * expand;
        const pr = pf.r * expand;
        const mistGrad = ctx.createRadialGradient(px - pr * 0.12, py - pr * 0.14, pr * 0.08, px, py, pr);
        mistGrad.addColorStop(0, `rgba(248, 252, 255, ${(puffAlpha * pf.a).toFixed(3)})`);
        mistGrad.addColorStop(0.52, `rgba(214, 234, 248, ${(puffAlpha * pf.a * 0.68).toFixed(3)})`);
        mistGrad.addColorStop(1, "rgba(196, 222, 242, 0)");
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate curling alcohol-evaporation wisps + fine drifting mist droplets
      ctx.lineCap = "round";
      for (let w = 0; w < 3; w++) {
        const wy = cloudCy - 24 + w * 24;
        const wave = Math.sin(localSec * 4.2 + w * 1.9) * 14;
        const wGrad = ctx.createLinearGradient(cloudCx - 45 * expand, wy, cloudCx + 82 * expand, wy - 28);
        wGrad.addColorStop(0, "rgba(244, 250, 255, 0)");
        wGrad.addColorStop(0.45, `rgba(244, 250, 255, ${(puffAlpha * 0.36).toFixed(3)})`);
        wGrad.addColorStop(1, "rgba(244, 250, 255, 0)");
        ctx.strokeStyle = wGrad;
        ctx.lineWidth = 3.2 - w * 0.5;
        ctx.beginPath();
        ctx.moveTo(cloudCx - 38 * expand, wy + 8);
        ctx.quadraticCurveTo(cloudCx + 22 * expand, wy - 18 + wave, cloudCx + 80 * expand, wy - 30 - wave * 0.4);
        ctx.stroke();
      }

      ctx.fillStyle = `rgba(248, 252, 255, ${(puffAlpha * 0.62).toFixed(3)})`;
      for (let d = 0; d < 9; d++) {
        const ang = (d * 2.17) + localSec * 0.9;
        const dist = (18 + ((d * 17) % 58)) * expand;
        const dx = cloudCx + Math.cos(ang) * dist;
        const dy = cloudCy + Math.sin(ang) * dist * 0.72 - progress01 * 18;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.0 + (d % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const badgePop = easeOutBack(clamp01((progress01 - 0.34) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 135, 240, 730),
      rig.head.y - 108,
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
    // Draw vanishing-scent wisps strictly IN FRONT of the wrist (well clear of the smooth blank faceless head!)
    const wispBaseX = Math.max(rig.frontHand.x + 36, rig.head.x + 54);
    const wispBaseY = rig.frontHand.y - 6;
    ctx.strokeStyle = "rgba(95, 110, 130, 0.72)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    for (let i = 0; i < 3; i++) {
      const ox = wispBaseX + i * 16;
      ctx.beginPath();
      ctx.moveTo(ox, wispBaseY);
      ctx.quadraticCurveTo(
        ox + 10 + Math.sin(localSec * 6 + i) * 5,
        wispBaseY - 26,
        ox + 6,
        wispBaseY - 52,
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
        rig.head.y - 236,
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

      ctx.lineWidth = 3;
      for (let r = 0; r < 2; r++) {
        const u = (((localSec * 1.35 + r * 0.5) % 1) + 1) % 1;
        const arcAlpha = Math.sin(u * Math.PI) * 0.92;
        ctx.strokeStyle = `rgba(245, 185, 66, ${arcAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bh.x + 24, bh.y - 2, 10 + u * 34, -0.62, 0.62);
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
    // Warm luxury gift glow behind box
    const gGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 68);
    gGlow.addColorStop(0, "rgba(255, 214, 128, 0.32)");
    gGlow.addColorStop(1, "rgba(255, 214, 128, 0)");
    ctx.fillStyle = gGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();

    // Satin espresso box body with vertical lighting gradient
    roundedRectPath(ctx, -38, -32, 76, 66, 9);
    const boxGrad = ctx.createLinearGradient(-38, -32, 38, 34);
    boxGrad.addColorStop(0, "#38291E");
    boxGrad.addColorStop(0.55, "#231912");
    boxGrad.addColorStop(1, "#17100B");
    ctx.fillStyle = boxGrad;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = "#E6BC73";
    ctx.stroke();

    // Beveled overhanging lid
    roundedRectPath(ctx, -42, -36, 84, 15, 5);
    ctx.fillStyle = "#3E2D20";
    ctx.fill();
    ctx.stroke();

    // Metallic brushed-gold cross ribbons
    const ribV = ctx.createLinearGradient(-7, -36, 7, -36);
    ribV.addColorStop(0, "#B8893D");
    ribV.addColorStop(0.45, "#FCE1A2");
    ribV.addColorStop(1, "#A6772E");
    ctx.fillStyle = ribV;
    ctx.fillRect(-7, -36, 14, 70);
    const ribH = ctx.createLinearGradient(0, -6, 0, 6);
    ribH.addColorStop(0, "#FCE1A2");
    ribH.addColorStop(1, "#B8893D");
    ctx.fillStyle = ribH;
    ctx.fillRect(-38, -6, 76, 12);

    // Sculpted satin bow loops resting cleanly on lid
    ctx.strokeStyle = "#F5D287";
    ctx.fillStyle = "#E6BC73";
    ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.bezierCurveTo(s * 18, -56, s * 28, -38, 0, -34);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -36, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF0C2";
    ctx.fill();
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
    const swap = smootherstep(clamp01((progress01 - 0.42) / 0.28));
    const brickAlpha = smoothstep(clamp01((0.66 - swap) / 0.34));
    const bottleAlpha = smoothstep(clamp01((swap - 0.34) / 0.34));
    // Strictly disjoint badge handoff so the two comic pill badges never collide or shrink on top of each other
    const brickBadgePop = smoothstep(clamp01((0.46 - swap) / 0.28));
    const bottleBadgePop = smoothstep(clamp01((swap - 0.54) / 0.28));
    const hx = rig.frontHand.x;
    const hy = rig.frontHand.y;

    if (brickAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = brickAlpha;
      const bScale = lerp(0.84, 1.0, brickAlpha);
      ctx.translate(hx + 2, hy + 31);
      ctx.scale(bScale, bScale);
      roundedRectPath(ctx, -28, -41, 56, 82, 10);
      ctx.fillStyle = "#6E8296";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
    if (brickBadgePop > 0.03) {
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 115, 250, 730),
        rig.head.y - 84,
        "🧱 Огромен флакон в джоба!",
        "#FFF5F0",
        "#6E2414",
        "#D46548",
        brickBadgePop,
        displayFont,
      );
    }

    if (bottleAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = bottleAlpha;
      draw6mlRollOnBottle(ctx, hx + 6, hy - 14, lerp(0.85, 1.15, easeOutBack(bottleAlpha)));
      ctx.restore();
    }
    if (bottleBadgePop > 0.03) {
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 95, 250, 720),
        rig.head.y - 92,
        shot.gagBadgeBg || "✨ 6 ml Рол-он • Побира се навсякъде!",
        "#1F1914",
        "#FFE0A3",
        "#C59B5F",
        bottleBadgePop,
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
    const aromaX = actionId === "film_walk_brisk" ? rig.chest.x - 16 : rig.frontHand.x - 10;
    const aromaY = actionId === "film_walk_brisk" ? rig.chest.y + 12 : rig.frontHand.y + 4;
    drawGoldenAromaMotes(ctx, aromaX, aromaY, localSec, -1, 7);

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
  } else if (actionId === "zip_backpack_drop_6ml") {
    // Sleek dark-olive travel backpack + compact golden 6ml roll-on dropping neatly into side pocket
    const bx = rig.frontHand.x + 12;
    const by = rig.pelvis.y + 8;
    ctx.save();
    ctx.fillStyle = "#334139";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(bx - 34, by - 58, 68, 92, 18);
    ctx.fill();
    ctx.stroke();
    // Pocket & brass zipper line
    ctx.fillStyle = "#26312B";
    ctx.beginPath();
    ctx.roundRect(bx - 24, by - 14, 48, 38, 10);
    ctx.fill();
    ctx.strokeStyle = "#E5B95C";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - 22, by - 14);
    ctx.lineTo(bx + 22, by - 14);
    ctx.stroke();
    // Mini 6ml roll-on bottle held by front hand
    ctx.fillStyle = "#D4A359";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(rig.frontHand.x - 7, rig.frontHand.y - 24, 14, 34, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 102,
      shot.gagBadgeBg || "🎒 6 ml рол-он • пасва във всеки джоб!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "open_parcel_smile_nod") {
    // Grounded warm kraft courier delivery box with open flaps & warm golden glow rising inside
    const openU = smoothstep(clamp01(progress01 / 0.45));
    const px = (rig.backHand.x + rig.frontHand.x) * 0.5 + 8;
    const py = rig.frontHand.y + 22;
    ctx.save();
    const glow = ctx.createRadialGradient(px, py - 16, 4, px, py - 16, 75 * openU);
    glow.addColorStop(0, "rgba(255, 224, 142, 0.72)");
    glow.addColorStop(1, "rgba(255, 224, 142, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py - 16, 75 * openU, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#C6955E";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px - 42, py - 24, 84, 58, 6);
    ctx.fill();
    ctx.stroke();
    // Open box lid flaps
    ctx.fillStyle = "#DDA96E";
    ctx.beginPath();
    ctx.moveTo(px - 42, py - 24);
    ctx.lineTo(px - 56, py - 44 - openU * 14);
    ctx.lineTo(px - 8, py - 40 - openU * 10);
    ctx.lineTo(px, py - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px + 42, py - 24);
    ctx.lineTo(px + 56, py - 44 - openU * 14);
    ctx.lineTo(px + 8, py - 40 - openU * 10);
    ctx.lineTo(px, py - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.24) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 102,
      shot.gagBadgeBg || "📦 Бърза доставка с преглед!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "pour_rain_coat_shake") {
    // Crisp rain droplets flying cleanly outward off the coat with gravity & smooth sin(u*PI) fade (0% wrap pop)
    ctx.save();
    for (let d = 0; d < 8; d++) {
      const u = (((localSec * 1.8 + d * 0.14) % 1) + 1) % 1;
      const side = d % 2 === 0 ? 1 : -1;
      const dx = rig.chest.x + side * (46 + u * 68);
      const dy = rig.chest.y - 10 + (d % 4) * 26 + u * u * 65;
      const dropAlpha = Math.sin(u * Math.PI) * 0.88;
      ctx.fillStyle = `rgba(154, 210, 248, ${dropAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3.6, 5.5 + u * 3.0, side * (0.35 + u * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.24) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 102,
      shot.gagBadgeBg || "🌧️ В дъжд и вятър ароматът остава!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "desk_stretch_midday_boost") {
    // Rising golden refreshment arcs around raised arms (clear of head)
    ctx.save();
    ctx.strokeStyle = "rgba(244, 198, 92, 0.78)";
    ctx.lineWidth = 4;
    for (let s = 0; s < 3; s++) {
      const r = 36 + s * 22 + Math.sin(localSec * 4 + s) * 6;
      ctx.beginPath();
      ctx.arc(rig.frontHand.x + 14, rig.frontHand.y - 8, r, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 65, 260, 720),
      rig.head.y - 118,
      shot.gagBadgeBg || "✨ Свеж рестарт по средата на деня!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "car_mirror_glance_confident") {
    // Sleek framed vanity/car mirror floating cleanly on right with gliding specular sheen & soft golden glint
    const mx = rig.head.x + 142;
    const my = rig.head.y + 12;
    ctx.save();
    ctx.fillStyle = "#D6E8F2";
    ctx.strokeStyle = "#C89D5C";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(mx - 44, my - 58, 88, 116, 18);
    ctx.fill();
    ctx.save();
    ctx.clip();
    const sheenU = (((localSec * 0.55) % 1) + 1) % 1;
    const sheenOffset = (sheenU * 2 - 1) * 78;
    const sheenAlpha = Math.sin(sheenU * Math.PI) * 0.72;
    ctx.strokeStyle = `rgba(255, 255, 255, ${sheenAlpha.toFixed(3)})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(mx - 42 + sheenOffset, my - 64);
    ctx.lineTo(mx + 26 + sheenOffset, my + 64);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(mx - 44, my - 58, 88, 116, 18);
    ctx.stroke();
    // Subtle breathing specular diamond sparkle on top-right corner of frame
    const glint = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(localSec * 3.6));
    const gx = mx + 34;
    const gy = my - 46;
    const gr = 5.5 + glint * 5.5;
    ctx.fillStyle = `rgba(255, 242, 186, ${(0.88 * glint).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(gx, gy - gr);
    ctx.quadraticCurveTo(gx + 1.5, gy - 1.5, gx + gr, gy);
    ctx.quadraticCurveTo(gx + 1.5, gy + 1.5, gx, gy + gr);
    ctx.quadraticCurveTo(gx - 1.5, gy + 1.5, gx - gr, gy);
    ctx.quadraticCurveTo(gx - 1.5, gy - 1.5, gx, gy - gr);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 102,
      shot.gagBadgeBg || "✨ Готов за среща за 2 секунди!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "rug_corner_silicone_zoom_flip") {
    // Plush velvet rug on the floor with C2-smooth peeled-up corner exposing non-slip silicone grip dots!
    const rx = rig.frontHand.x + 18;
    const ry = rig.frontFoot.ball.y;
    const flip = Math.sin(smootherstep((progress01 - 0.25) / 0.65) * Math.PI);
    ctx.save();
    ctx.fillStyle = "#7D303A";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rx - 40, ry - 14, 210, 22, 6);
    ctx.fill();
    ctx.stroke();
    // Peeled triangular underside revealing crisp non-slip white/gold silicone dots
    ctx.fillStyle = "#2A2422";
    ctx.beginPath();
    ctx.moveTo(rx - 36, ry - 12);
    ctx.lineTo(rx + 28, ry - 12);
    ctx.lineTo(rx - 14, ry - 58 - flip * 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F5E2B8";
    for (let d = 0; d < 6; d++) {
      ctx.beginPath();
      ctx.arc(rx - 14 + (d % 3) * 14, ry - 22 - Math.floor(d / 3) * 14 - flip * 8, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 98,
      shot.gagBadgeBg || "✓ Силиконова подложка • 0% Плъзгане!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "cart_tap_minus2_drop") {
    // Sleek smartphone in hand with animated tap ripple & emerald discount bar sliding smoothly in!
    const sx = rig.backHand.x + 12;
    const sy = rig.backHand.y - 16;
    ctx.save();
    ctx.fillStyle = "#1E293B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx - 18, sy - 30, 36, 60, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(sx - 13, sy - 22, 26, 42);
    // Sliding emerald discount bar & gentle screen tap ripple
    const dropE = smootherstep((progress01 - 0.16) / 0.34);
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(sx - 11, sy - 20 + dropE * 14, 22, 10);
    const tapU = (((localSec * 1.15) % 1) + 1) % 1;
    const tapAlpha = Math.sin(tapU * Math.PI) * 0.72;
    ctx.strokeStyle = `rgba(255, 255, 255, ${tapAlpha.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy + 6, 3 + tapU * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 65, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🛒 −2 € автоматично за всеки следващ!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "compare_two_bottles_scale") {
    // Heavy oversized generic glass spray bottle weighed down in back hand vs featherlight golden 6ml roll-on held high in front hand!
    ctx.save();
    // Heavy generic bulky spray bottle in back hand
    ctx.fillStyle = "#64748B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rig.backHand.x - 24, rig.backHand.y - 24, 48, 66, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(rig.backHand.x - 10, rig.backHand.y - 38, 20, 14);
    // Featherlight golden 6ml roll-on with breathing radiant aura & rising shimmer motes in front hand
    const auraR = 54 + Math.sin(localSec * 3.8) * 6;
    const aura = ctx.createRadialGradient(rig.frontHand.x, rig.frontHand.y - 10, 4, rig.frontHand.x, rig.frontHand.y - 10, auraR);
    aura.addColorStop(0, "rgba(255, 224, 138, 0.85)");
    aura.addColorStop(1, "rgba(255, 224, 138, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(rig.frontHand.x, rig.frontHand.y - 10, auraR, 0, Math.PI * 2);
    ctx.fill();
    drawGoldenAromaMotes(ctx, rig.frontHand.x, rig.frontHand.y - 26, localSec, 1, 4);
    ctx.fillStyle = "#D4A359";
    ctx.beginPath();
    ctx.roundRect(rig.frontHand.x - 8, rig.frontHand.y - 28, 16, 38, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "⚖️ 100 ml спрей vs 6 ml концентрат!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "cuff_adjust_golden_scent_check") {
    // Crisp wristwatch at wrist & warm concentric golden pulse-point aura rings (smooth onset = 0% u=0 pop!)
    const wx = rig.backHand.x + 4;
    const wy = rig.backHand.y;
    ctx.save();
    for (let r = 0; r < 3; r++) {
      const u = (((localSec * 0.9 + r / 3) % 1) + 1) % 1;
      const ringEnv = Math.sin(Math.min(1, u / 0.16) * Math.PI * 0.5) * (1 - u);
      ctx.strokeStyle = `rgba(245, 198, 92, ${(ringEnv * 0.85).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(wx, wy, 14 + u * 44, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#D4AF63";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wx, wy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "⌚ Плътен аромат по пулсовата точка!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "pocket_pat_featherlight_smile") {
    // Slim pocket outline ripple at hip + gleaming 6ml roll-on raised cleanly in front hand
    ctx.save();
    ctx.strokeStyle = "rgba(245, 206, 112, 0.78)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rig.backHand.x - 4, rig.backHand.y, 18 + Math.sin(localSec * 6) * 4, -0.7, 0.9);
    ctx.stroke();

    ctx.fillStyle = "#D4A359";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rig.frontHand.x - 8, rig.frontHand.y - 28, 16, 38, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(rig.frontHand.x - 5, rig.frontHand.y - 35, 10, 8);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🪶 6 ml в джоба • 0% излишен обем!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "fold_velvet_rug_compact_bag") {
    // Supple burgundy-and-gold embossed velvet home rug folding neatly in half between hands
    const fold01 = clamp01((progress01 - 0.08) / 0.68);
    const cx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 10;
    const cy = rig.frontHand.y + 18;
    const halfW = lerp(64, 34, fold01);
    ctx.save();
    ctx.fillStyle = "#7F1D1D";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx - halfW, cy - 12, halfW * 2, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F3C969";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - halfW + 7, cy - 5, halfW * 2 - 14, 20);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 55, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "✨ Плътно кадифе • Сгъва се лесно!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "trio_gift_tray_minus4_reveal") {
    // Neat cedar gift tray holding three distinct 6ml perfume oil bottles side-by-side!
    const tx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 12;
    const ty = rig.frontHand.y + 8;
    ctx.save();
    ctx.fillStyle = "#7C4D2B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(tx - 46, ty, 92, 14, 5);
    ctx.fill();
    ctx.stroke();
    const trioCols = ["#D97706", "#0EA5E9", "#10B981"];
    for (let b = 0; b < 3; b++) {
      const bx = tx - 26 + b * 26;
      ctx.fillStyle = trioCols[b];
      ctx.beginPath();
      ctx.roundRect(bx - 7, ty - 34, 14, 34, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(bx - 4, ty - 41, 8, 7);
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 60, 260, 720),
      rig.head.y - 106,
      shot.gagBadgeBg || "🎁 Комплект от 3 • Спестяваш 4 €!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "amber_drop_oil_viscosity_tilt") {
    // Horizontal crystal 6ml vial tilted between hands showing slow-moving thick golden oil meniscus (strictly at chest height!)
    const vx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 8;
    const vy = (rig.backHand.y + rig.frontHand.y) * 0.5 - 4;
    const tilt = Math.sin(localSec * 2.8) * 0.24;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(tilt);
    ctx.fillStyle = "rgba(241, 245, 249, 0.85)";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-24, -10, 48, 20, 6);
    ctx.fill();
    ctx.stroke();
    // Rich golden oil layer inside glass cylinder
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.roundRect(-21, -2, 38, 10, 4);
    ctx.fill();
    // Golden screw-cap & roller neck on right end
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(20, -8, 12, 16);
    ctx.strokeRect(20, -8, 12, 16);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "💧 Гъсто парфюмно масло • 0% спирт!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "desk_organizer_6ml_stand_place") {
    // Walnut desk valet tray holding keys & upright 6ml golden-cap roll-on at waist/chest level
    const ox = rig.frontHand.x + 6;
    const oy = rig.backHand.y + 12;
    ctx.save();
    ctx.fillStyle = "#6B4226";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(ox - 40, oy, 80, 14, 5);
    ctx.fill();
    ctx.stroke();
    // Brass key ring resting on left of valet tray
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ox - 18, oy - 4, 7, 0, Math.PI * 2);
    ctx.stroke();
    // Sleek 6ml roll-on placed upright on right of valet tray
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.roundRect(ox + 8, rig.frontHand.y - 18, 15, 34, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(ox + 11, rig.frontHand.y - 25, 9, 7);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🪵 Компактен 6 ml • Само 9 €!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "velvet_rug_embossed_pile_touch") {
    // Thick embossed emerald-and-gold velvet rug swatch at waist/knee height with soft golden rebound arcs
    const rx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 12;
    const ry = rig.frontHand.y + 16;
    const press = Math.sin(localSec * 4.2) * 3;
    ctx.save();
    ctx.fillStyle = "#065F46";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rx - 54, ry, 108, 26 - press * 0.4, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F3C969";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rx - 44, ry + 6, 88, 13);
    // Soft tactile rebound arcs strictly around hand level
    ctx.strokeStyle = "rgba(245, 206, 112, 0.8)";
    ctx.beginPath();
    ctx.arc(rig.frontHand.x, ry - 4, 22, -Math.PI * 0.82, -Math.PI * 0.18);
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🛋️ Плътно релефно кадифе • 14 €!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "courier_preview_checkmark_nod") {
    // Open kraft courier parcel box at chest height with crisp emerald inspection shield-check badge
    const bx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 10;
    const by = rig.frontHand.y + 14;
    ctx.save();
    ctx.fillStyle = "#C69C6D";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx - 36, by - 22, 72, 46, 6);
    ctx.fill();
    ctx.stroke();
    // Open top flaps & visible golden bottle inside
    ctx.fillStyle = "#D97706";
    ctx.fillRect(bx - 7, by - 36, 14, 16);
    // Emerald inspection checkmark circle on parcel front
    ctx.fillStyle = "#10B981";
    ctx.beginPath();
    ctx.arc(bx + 26, by - 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 20, by - 16);
    ctx.lineTo(bx + 25, by - 11);
    ctx.lineTo(bx + 33, by - 21);
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.20));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 60, 260, 720),
      rig.head.y - 106,
      shot.gagBadgeBg || "📦 Преглед преди плащане!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "pulse_point_neck_rollon_glide") {
    // Sleek 6ml amber roll-on held cleanly at shoulder/collar pulse point with warm golden sparkles strictly below chin!
    const vx = rig.frontHand.x + 8;
    const vy = rig.frontHand.y;
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(vx - 8, vy - 18, 16, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(vx - 5, vy - 25, 10, 8);
    // Warm golden aroma sparkles strictly forward of collar (0 overlap with blank head!)
    ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
    for (let s = 0; s < 3; s++) {
      const sx = vx + 22 + s * 14;
      const sy = vy - 4 + Math.sin(localSec * 4 + s * 1.6) * 8;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8 - s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "✨ Точно нанасяне • 0% спирт!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "velvet_rug_corner_grip_test") {
    // Folded velvet rug corner held at waist height revealing anti-slip silicone grip dots on underside
    const rx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 10;
    const ry = rig.backHand.y + 10;
    ctx.save();
    ctx.fillStyle = "#065F46";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rx - 48, ry - 8, 96, 26, 7);
    ctx.fill();
    ctx.stroke();
    // Turned-up corner flap revealing charcoal-slate anti-slip backing with crisp white silicone grip dots
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(rx + 6, ry - 8);
    ctx.lineTo(rx + 48, ry - 26);
    ctx.lineTo(rx + 48, ry + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F8FAFC";
    for (let d = 0; d < 4; d++) {
      ctx.beginPath();
      ctx.arc(rx + 28 + (d % 2) * 11, ry - 12 + Math.floor(d / 2) * 11, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🔒 Силиконов анти-слип • 14 €!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "coat_pocket_6ml_quick_draw") {
    // Sleek 6ml amber vial raised effortlessly from pocket with subtle speed arc lines
    const vx = rig.frontHand.x + 8;
    const vy = rig.frontHand.y - 2;
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(vx - 8, vy - 18, 16, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(vx - 5, vy - 25, 10, 8);
    ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(vx + 10, vy + 10, 16, 0.2, 1.3);
    ctx.stroke();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🧥 Винаги в джоба • Само 9 €!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "gift_ribbon_duo_box_tie") {
    // Twin sleek obsidian-and-gold gift boxes tied together with crisp satin ribbon at chest level
    const bx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 10;
    const by = rig.frontHand.y + 8;
    ctx.save();
    ctx.fillStyle = "#1E293B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx - 36, by - 22, 34, 42, 5);
    ctx.roundRect(bx + 2, by - 22, 34, 42, 5);
    ctx.fill();
    ctx.stroke();
    // Crisp golden satin ribbon banding both boxes into a -2 EUR duo set
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(bx - 36, by - 6, 72, 10);
    ctx.beginPath();
    ctx.arc(bx - 6, by - 26, 7, 0, Math.PI * 2);
    ctx.arc(bx + 6, by - 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🎁 −2 € за всеки следващ продукт!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "luggage_zip_6ml_travel_tuck") {
    // Sleek charcoal travel pouch held in back hand while front hand tucks compact 6ml amber roll-on cleanly inside
    const px = rig.backHand.x + 6;
    const py = rig.backHand.y + 8;
    const vx = rig.frontHand.x + 4;
    const vy = rig.frontHand.y;
    ctx.save();
    ctx.fillStyle = "#1E293B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px - 28, py - 18, 56, 38, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(px - 22, py - 14, 44, 5);
    // Compact 6ml amber roll-on slipping smoothly into organizer pouch
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.roundRect(vx - 7, vy - 17, 14, 34, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(vx - 5, vy - 23, 10, 7);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "✈️ 6 ml • Не тече в багажа!",
      "#1B2432",
      "#BAE6FD",
      "#38BDF8",
      pop,
      displayFont,
    );
  } else if (actionId === "velvet_rug_fold_edge_showcase") {
    // Cleanly folded thick embossed emerald-and-gold velvet rug edge held forward at chest height
    const rx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 12;
    const ry = (rig.backHand.y + rig.frontHand.y) * 0.5 + 4;
    ctx.save();
    ctx.fillStyle = "#0F5132";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rx - 36, ry - 20, 72, 42, 10);
    ctx.fill();
    ctx.stroke();
    // Stitched golden decorative piping & plush folded velvet edge thickness
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 3;
    ctx.strokeRect(rx - 28, ry - 12, 56, 26);
    ctx.fillStyle = "#166534";
    ctx.fillRect(rx - 34, ry + 12, 68, 8);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🛋️ Плътно кадифе • 14 €!",
      "#102B20",
      "#FDE68A",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "wrist_pulse_tap_scent_bloom") {
    // Clean inner-wrist roll-on pulse point bloom strictly forward of torso (0 overlap with blank head!)
    const wx = rig.frontHand.x + 12;
    const wy = rig.frontHand.y;
    ctx.save();
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(wx - 7, wy - 16, 14, 32, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(wx - 5, wy - 22, 10, 7);
    // Warm golden aroma ripples blooming strictly forward of wrist
    ctx.strokeStyle = "rgba(250, 204, 21, 0.78)";
    ctx.lineWidth = 2.6;
    for (let r = 0; r < 3; r++) {
      const rad = 14 + r * 11 + Math.sin(localSec * 4.2 + r) * 3;
      ctx.beginPath();
      ctx.arc(wx + 20, wy, rad, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "💧 100% масло • 0% спирт!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "duo_gift_bag_premium_handover") {
    // Sleek matte-obsidian & gold-foil gift bag extended forward showcasing automatic -2 EUR bundle savings
    const gx = rig.frontHand.x + 10;
    const gy = rig.frontHand.y + 22;
    ctx.save();
    // Braided gold cord handle loops resting cleanly in front hand
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(gx, gy - 26, 13, Math.PI, 0);
    ctx.stroke();
    // Matte-charcoal luxury boutique gift bag body
    ctx.fillStyle = "#18181B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(gx - 28, gy - 24, 56, 62, 6);
    ctx.fill();
    ctx.stroke();
    // Crisp gold foil band & minimal geometric diamond seal (0 religious symbols!)
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(gx - 28, gy + 2, 56, 8);
    ctx.beginPath();
    ctx.moveTo(gx, gy - 12);
    ctx.lineTo(gx + 9, gy - 3);
    ctx.lineTo(gx, gy + 6);
    ctx.lineTo(gx - 9, gy - 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🎁 Готов подарък • −2 € за 2-ри!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "wrist_dab_scent_trail_wave") {
    const vx = rig.frontHand.x + 8;
    const vy = rig.frontHand.y;
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(vx - 8, vy - 18, 16, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(vx - 5, vy - 25, 10, 8);
    ctx.fillStyle = "rgba(254, 240, 138, 0.88)";
    for (let s = 0; s < 3; s++) {
      const sx = vx + 22 + s * 15;
      const sy = vy - 2 + Math.sin(localSec * 4.2 + s * 1.4) * 8;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.0 - s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "✨ Капка масло • часове шлейф!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "travel_dopp_kit_6ml_tuck") {
    const px = rig.backHand.x + 12;
    const py = rig.backHand.y + 8;
    const vx = rig.frontHand.x + 4;
    const vy = rig.frontHand.y;
    ctx.save();
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px - 36, py - 14, 72, 42, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(px - 30, py - 14, 60, 5);
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.roundRect(vx - 7, vy - 16, 14, 32, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(vx - 4, vy - 22, 8, 7);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🧳 6 ml рол-он • 0 разливане!",
      "#1E293B",
      "#BAE6FD",
      "#38BDF8",
      pop,
      displayFont,
    );
  } else if (actionId === "velvet_rug_plush_press_rebound") {
    const rx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 8;
    const ry = rig.backHand.y + 8;
    ctx.save();
    ctx.fillStyle = "#047857";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(rx - 52, ry - 10, 104, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rx - 44, ry - 4, 88, 18);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🛋️ Плътно релефно кадифе • 14 €!",
      "#102B20",
      "#A7F3D0",
      "#10B981",
      pop,
      displayFont,
    );
  } else if (actionId === "three_bottle_gift_fan_display") {
    const cx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 12;
    const cy = rig.frontHand.y + 2;
    const vials: Array<[number, number, string]> = [
      [-18, -0.22, "#B45309"],
      [0, 0, "#047857"],
      [18, 0.22, "#9F1239"],
    ];
    ctx.save();
    for (const [dx, rot, col] of vials) {
      ctx.save();
      ctx.translate(cx + dx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-7, -18, 14, 36, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(-4, -24, 8, 7);
      ctx.restore();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🎁 3 бр. = −4 € автоматично!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "car_console_6ml_pocket_stash") {
    const tx = rig.backHand.x + 8;
    const ty = rig.backHand.y + 8;
    const vx = rig.frontHand.x + 4;
    const vy = rig.frontHand.y;
    ctx.save();
    ctx.fillStyle = "#292524";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(tx - 32, ty - 16, 64, 34, 9);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 2;
    ctx.strokeRect(tx - 24, ty - 10, 48, 22);
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(vx - 7, vy - 17, 14, 34, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(vx - 5, vy - 23, 10, 7);
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🚗 6 ml • Винаги под ръка!",
      "#1C1917",
      "#FDE68A",
      "#F59E0B",
      pop,
      displayFont,
    );
  } else if (actionId === "velvet_rug_anti_slip_backing_flip") {
    const rx = (rig.backHand.x + rig.frontHand.x) * 0.5 + 8;
    const ry = (rig.backHand.y + rig.frontHand.y) * 0.5 + 8;
    const tilt = Math.sin(localSec * 3.0) * 0.14;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(tilt);
    // Rich embossed emerald velvet top fold
    const velvGrad = ctx.createLinearGradient(-44, -24, 44, 4);
    velvGrad.addColorStop(0, "#0F5E4E");
    velvGrad.addColorStop(0.5, "#197A65");
    velvGrad.addColorStop(1, "#0B4337");
    ctx.fillStyle = velvGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-42, -22, 84, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F6D178";
    ctx.lineWidth = 2;
    ctx.strokeRect(-35, -16, 70, 12);
    // Peeled-back anti-slip silicone grip underside with crisp dot matrix
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.roundRect(-39, 2, 78, 25, 6);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#334155";
    for (let row = 0; row < 2; row++) {
      for (let dx = -26; dx <= 26; dx += 13) {
        ctx.beginPath();
        ctx.arc(dx, 9 + row * 10, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🔒 Силиконов гръб • Не се хлъзга!",
      "#0F2924",
      "#6EE7B7",
      "#10B981",
      pop,
      displayFont,
    );
  } else if (actionId === "jacket_lapel_scent_trail_check") {
    const sx = rig.frontHand.x + 18;
    const sy = rig.frontHand.y + 8;
    draw6mlRollOnBottle(ctx, rig.frontHand.x + 4, rig.frontHand.y - 6, 0.95);
    drawGoldenAromaMotes(ctx, sx + 4, sy + 6, localSec, 1, 5);
    ctx.save();
    ctx.strokeStyle = "rgba(250, 204, 21, 0.82)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      const wave = Math.sin(localSec * 4.2 + k * 1.1) * 5;
      ctx.beginPath();
      ctx.arc(sx + 8 + k * 15, sy + wave, 11 + k * 6, -0.62, 0.62);
      ctx.stroke();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "💧 0% спирт • Плътен шлейф!",
      "#1E1B18",
      "#FEF08A",
      "#EAB308",
      pop,
      displayFont,
    );
  } else if (actionId === "unbox_nur_pazar_courier_parcel") {
    const open01 = smootherstep(clamp01((progress01 - 0.08) / 0.54));
    const bx = rig.backHand.x + 14;
    const by = rig.backHand.y + 10;
    const vx = rig.frontHand.x + 4;
    const vy = rig.frontHand.y - 6;
    ctx.save();
    // Kraft courier box body with cel shadow
    const boxGrad = ctx.createLinearGradient(bx - 34, by - 18, bx + 34, by + 30);
    boxGrad.addColorStop(0, "#C49563");
    boxGrad.addColorStop(1, "#9B6D3F");
    ctx.fillStyle = boxGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx - 34, by - 16, 68, 46, 6);
    ctx.fill();
    ctx.stroke();
    // Animated opening cardboard flaps
    const flapAngle = lerp(0.15, 0.95, open01);
    ctx.fillStyle = "#D8AA78";
    ctx.save();
    ctx.translate(bx - 34, by - 16);
    ctx.rotate(-flapAngle);
    ctx.fillRect(-26, -8, 26, 9);
    ctx.strokeRect(-26, -8, 26, 9);
    ctx.restore();
    ctx.save();
    ctx.translate(bx + 34, by - 16);
    ctx.rotate(flapAngle);
    ctx.fillRect(0, -8, 26, 9);
    ctx.strokeRect(0, -8, 26, 9);
    ctx.restore();
    // Crisp green verified inspection seal on box front
    ctx.fillStyle = "#10B981";
    ctx.beginPath();
    ctx.arc(bx, by + 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx - 4, by + 8);
    ctx.lineTo(bx - 1, by + 11);
    ctx.lineTo(bx + 5, by + 5);
    ctx.stroke();
    ctx.restore();
    // Crisp 6ml glass roll-on bottle lifted cleanly from parcel
    draw6mlRollOnBottle(ctx, vx, vy, 1.02);
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "📦 Преглед преди плащане!",
      "#0F291E",
      "#86EFAC",
      "#22C55E",
      pop,
      displayFont,
    );
  } else if (actionId === "collar_point_6ml_touch_refresh") {
    const vx = rig.frontHand.x + 8;
    const vy = rig.frontHand.y - 4;
    draw6mlRollOnBottle(ctx, vx, vy, 1.04);
    ctx.save();
    // Clean subtle golden scent shimmer strictly to the forward side (clear of blank head!)
    for (let s = 0; s < 4; s++) {
      const phase = ((localSec * 1.4 + s * 0.25) % 1 + 1) % 1;
      const sx = vx + 22 + phase * 48;
      const sy = vy + 6 + Math.sin(localSec * 3.8 + s * 1.5) * 8 - phase * 10;
      const a = Math.sin(phase * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(254, 240, 138, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8 - phase * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "✨ Чист рол-он • 0% спирт!",
      "#1F1914",
      "#FFE0A3",
      "#C59B5F",
      pop,
      displayFont,
    );
  } else if (actionId === "gift_velvet_pouch_6ml_drawstring_pull") {
    const pull01 = smootherstep(clamp01((progress01 - 0.08) / 0.58));
    const px = rig.backHand.x + 12;
    const py = rig.backHand.y + 8;
    const cinchW = lerp(48, 36, pull01);
    ctx.save();
    const pouchGrad = ctx.createLinearGradient(px - 24, py - 22, px + 24, py + 36);
    pouchGrad.addColorStop(0, "#0D6E52");
    pouchGrad.addColorStop(0.6, "#064E3B");
    pouchGrad.addColorStop(1, "#033025");
    ctx.fillStyle = pouchGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px - cinchW * 0.5, py - 18, cinchW, 56, 12);
    ctx.fill();
    ctx.stroke();
    // Subtle gold emblem crest on velvet pouch
    ctx.strokeStyle = "#F6D178";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py + 14, 9, 0, Math.PI * 2);
    ctx.stroke();
    // Golden braided drawstring pulled taut to front hand
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px - cinchW * 0.45, py - 7);
    ctx.quadraticCurveTo((px + rig.frontHand.x) * 0.5, py - 2, rig.frontHand.x + 4, rig.frontHand.y);
    ctx.stroke();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.arc(rig.frontHand.x + 5, rig.frontHand.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🎁 Готов подарък • 9 €!",
      "#102B20",
      "#A7F3D0",
      "#10B981",
      pop,
      displayFont,
    );
  } else if (actionId === "velvet_rug_unroll_floor_smooth_glide") {
    // Plush embossed emerald-velvet prayer rug unrolling seamlessly across the actual floor!
    const unroll01 = smootherstep(clamp01((progress01 - 0.18) / 0.58));
    const groundY = Math.max(
      rig.backFoot.ball.y,
      rig.frontFoot.ball.y,
      rig.backFoot.heel.y,
      rig.frontFoot.heel.y,
    );
    const startX = rig.frontFoot.toe.x + 14;
    const flatSpan = lerp(46, 330, unroll01);
    const rollX = startX + flatSpan;
    const rollR = lerp(24, 11, unroll01);

    ctx.save();
    // Ground contact shadow beneath unrolled rug
    ctx.fillStyle = "rgba(12, 10, 8, 0.28)";
    ctx.beginPath();
    ctx.ellipse(startX + flatSpan * 0.5, groundY + 6, flatSpan * 0.54 + 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left fringe tassels resting flat on floor
    ctx.strokeStyle = "#F2D58C";
    ctx.lineWidth = 2.4;
    for (let f = -7; f <= 7; f += 3.5) {
      ctx.beginPath();
      ctx.moveTo(startX, groundY - 4 + f * 0.9);
      ctx.lineTo(startX - 16, groundY - 3 + f * 0.9);
      ctx.stroke();
    }

    // Perspective trapezoidal plush emerald-velvet flat rug strip
    const rugGrad = ctx.createLinearGradient(startX, groundY - 20, startX + flatSpan, groundY + 4);
    rugGrad.addColorStop(0, "#0D5E4D");
    rugGrad.addColorStop(0.5, "#157A64");
    rugGrad.addColorStop(1, "#0B4A3C");
    ctx.fillStyle = rugGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX + 12, groundY - 17);
    ctx.lineTo(rollX + 6, groundY - 17);
    ctx.lineTo(rollX + 12, groundY + 4);
    ctx.lineTo(startX - 4, groundY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Embossed gold geometric inner border
    ctx.strokeStyle = "#F5CE74";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(startX + 20, groundY - 12);
    ctx.lineTo(rollX - 2, groundY - 12);
    ctx.lineTo(rollX + 2, groundY - 1);
    ctx.lineTo(startX + 10, groundY - 1);
    ctx.closePath();
    ctx.stroke();

    // Rotating velvet cylinder roll at leading edge (shrinks naturally as rug flattens!)
    const cylGrad = ctx.createLinearGradient(rollX - rollR, groundY - rollR * 2, rollX + rollR, groundY);
    cylGrad.addColorStop(0, "#1E947A");
    cylGrad.addColorStop(0.55, "#0E6250");
    cylGrad.addColorStop(1, "#083B30");
    ctx.fillStyle = cylGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(rollX, groundY - rollR + 2, rollR * 0.92, rollR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spiral inner roll swirl
    ctx.strokeStyle = "#F5CE74";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rollX, groundY - rollR + 2, rollR * 0.48, unroll01 * 5, unroll01 * 5 + Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();

    const pop = easeOutBack(clamp01((progress01 - 0.20) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 56, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "🛋️ Релефен килим 14 € • Анти-слип!",
      "#102B20",
      "#A7F3D0",
      "#10B981",
      pop,
      displayFont,
    );
  } else if (actionId === "pair_two_oils_side_by_side_compare") {
    const lx = rig.backHand.x + 4;
    const ly = rig.backHand.y - 4;
    const rx = rig.frontHand.x + 6;
    const ry = rig.frontHand.y - 4;
    ctx.save();
    for (const [vx, vy, topCol, botCol] of [
      [lx, ly, "#10B981", "#047857"],
      [rx, ry, "#F59E0B", "#B45309"],
    ] as const) {
      const bottleGrad = ctx.createLinearGradient(vx - 8, vy - 20, vx + 8, vy + 20);
      bottleGrad.addColorStop(0, topCol);
      bottleGrad.addColorStop(1, botCol);
      ctx.fillStyle = bottleGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(vx - 8.5, vy - 20, 17, 40, 5);
      ctx.fill();
      ctx.stroke();
      // Glass specular highlight streak
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      ctx.fillRect(vx - 5.2, vy - 15, 3, 28);
      // Cream luxury label band
      ctx.fillStyle = "#FBF6EC";
      ctx.fillRect(vx - 6.5, vy - 6, 13, 14);
      ctx.fillStyle = "#C59B5F";
      ctx.fillRect(vx - 5, vy - 2, 10, 2);
      ctx.fillRect(vx - 4, vy + 2.5, 8, 1.8);
      // Brushed gold metallic roller cap
      const capGrad = ctx.createLinearGradient(vx - 6, vy - 28, vx + 6, vy - 20);
      capGrad.addColorStop(0, "#FEF08A");
      capGrad.addColorStop(0.5, "#EAB308");
      capGrad.addColorStop(1, "#A16207");
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.roundRect(vx - 5.5, vy - 28, 11, 9, 2.5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    drawGoldenAromaMotes(ctx, (lx + rx) * 0.5 + 16, (ly + ry) * 0.5 + 4, localSec, 1, 4);
    const pop = easeOutBack(clamp01((progress01 - 0.18) / 0.22));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 58, 260, 720),
      rig.head.y - 104,
      shot.gagBadgeBg || "💶 2 броя = −2 € веднага!",
      "#102B20",
      "#86EFAC",
      "#22C55E",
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

function drawSculptedCloud(
  ctx: any,
  cx: number,
  cy: number,
  scale = 1,
  topHex = "#FFFDF7",
  shadowHex = "#E4D3BE",
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft shaded under-belly
  ctx.fillStyle = shadowHex;
  ctx.beginPath();
  ctx.moveTo(-78, 22);
  ctx.bezierCurveTo(-92, -4, -56, -24, -26, -18);
  ctx.bezierCurveTo(-6, -48, 52, -46, 68, -12);
  ctx.bezierCurveTo(100, -14, 114, 16, 86, 26);
  ctx.closePath();
  ctx.fill();

  // Warm sunlit top puffs
  const cGrad = ctx.createLinearGradient(0, -44, 0, 22);
  cGrad.addColorStop(0, topHex);
  cGrad.addColorStop(0.75, "#FFF7EA");
  cGrad.addColorStop(1, shadowHex);
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.moveTo(-72, 16);
  ctx.bezierCurveTo(-86, -8, -50, -28, -22, -20);
  ctx.bezierCurveTo(-2, -52, 50, -48, 66, -16);
  ctx.bezierCurveTo(96, -16, 106, 10, 82, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStudioTree(
  ctx: any,
  tx: number,
  baseY: number,
  trunkH: number,
  canopyR: number,
  shadowBaseY?: number,
): void {
  // Grounded tree shadow pool
  if (shadowBaseY !== undefined) {
    const shGrad = ctx.createRadialGradient(tx, shadowBaseY + 6, 8, tx, shadowBaseY + 6, canopyR * 1.15);
    shGrad.addColorStop(0, "rgba(32, 24, 16, 0.22)");
    shGrad.addColorStop(1, "rgba(32, 24, 16, 0)");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(tx, shadowBaseY + 6, canopyR * 1.15, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted tapered bark trunk with sunlit edge & branching fork
  const trunkW = Math.max(16, canopyR * 0.22);
  const tGrad = ctx.createLinearGradient(tx - trunkW, 0, tx + trunkW, 0);
  tGrad.addColorStop(0, "#4A3221");
  tGrad.addColorStop(0.55, "#6A4932");
  tGrad.addColorStop(1, "#7F593E");
  ctx.fillStyle = tGrad;
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(tx - trunkW * 0.68, baseY);
  ctx.quadraticCurveTo(tx - trunkW * 0.42, baseY - trunkH * 0.55, tx - trunkW * 0.36, baseY - trunkH);
  ctx.lineTo(tx + trunkW * 0.36, baseY - trunkH);
  ctx.quadraticCurveTo(tx + trunkW * 0.42, baseY - trunkH * 0.55, tx + trunkW * 0.68, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered multi-tone painterly canopy clusters (deep underside -> mid emerald -> sunlit golden-green crown)
  const cy = baseY - trunkH - canopyR * 0.32;
  const clusters: Array<[number, number, number, string]> = [
    [-canopyR * 0.56, canopyR * 0.34, canopyR * 0.64, "#2F5B3F"],
    [canopyR * 0.58, canopyR * 0.30, canopyR * 0.62, "#2B543A"],
    [0, canopyR * 0.22, canopyR * 0.84, "#3B6F4B"],
    [-canopyR * 0.36, -canopyR * 0.10, canopyR * 0.66, "#4A8558"],
    [canopyR * 0.38, -canopyR * 0.14, canopyR * 0.64, "#4E8B5C"],
    [0, -canopyR * 0.30, canopyR * 0.72, "#5D9E69"],
    [canopyR * 0.18, -canopyR * 0.44, canopyR * 0.44, "#79B87A"],
  ];

  // Soft outer rim behind whole canopy
  ctx.fillStyle = "rgba(24, 46, 32, 0.34)";
  for (const [dx, dy, r] of clusters.slice(0, 5)) {
    ctx.beginPath();
    ctx.arc(tx + dx, cy + dy, r + 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [dx, dy, r, col] of clusters) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(tx + dx, cy + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit rim dapples along upper right crown
  ctx.fillStyle = "rgba(235, 246, 198, 0.28)";
  ctx.beginPath();
  ctx.arc(tx + canopyR * 0.22, cy - canopyR * 0.48, canopyR * 0.26, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindowGlassSheen(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.26,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = `rgba(255, 253, 246, ${alpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.14, y);
  ctx.lineTo(x + w * 0.34, y);
  ctx.lineTo(x - w * 0.04, y + h);
  ctx.lineTo(x - w * 0.24, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + w * 0.44, y);
  ctx.lineTo(x + w * 0.52, y);
  ctx.lineTo(x + w * 0.14, y + h);
  ctx.lineTo(x + w * 0.06, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawInteriorWainscoting(
  ctx: any,
  floorY: number,
  panelHex: string,
  trimHex: string,
  baseboardHex: string,
): void {
  // Subtle dado rail & recessed wall wainscot panels
  const dadoY = floorY - 310;
  ctx.fillStyle = panelHex;
  ctx.fillRect(-160, dadoY, W + 320, 310);

  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 2.4;
  for (let px = -40; px <= W + 80; px += 220) {
    roundedRectPath(ctx, px + 18, dadoY + 26, 184, 224, 6);
    ctx.stroke();
  }

  // Chair rail molding with subtle drop shadow
  ctx.fillStyle = "rgba(28, 20, 14, 0.10)";
  ctx.fillRect(-160, dadoY + 12, W + 320, 10);
  ctx.fillStyle = baseboardHex;
  ctx.fillRect(-160, dadoY - 4, W + 320, 16);
  ctx.fillStyle = "rgba(255, 252, 244, 0.38)";
  ctx.fillRect(-160, dadoY - 4, W + 320, 3);

  // Crisp baseboard skirting
  ctx.fillStyle = baseboardHex;
  ctx.fillRect(-160, floorY - 34, W + 320, 34);
  ctx.fillStyle = "rgba(255, 250, 240, 0.35)";
  ctx.fillRect(-160, floorY - 34, W + 320, 4);
  ctx.strokeStyle = BG_INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-160, floorY - 34);
  ctx.lineTo(W + 160, floorY - 34);
  ctx.stroke();
}

function drawSculptedPottedPlant(ctx: any, cx: number, floorY: number, scale = 1): void {
  ctx.save();
  ctx.translate(cx, floorY);
  ctx.scale(scale, scale);

  // Floor contact shadow under planter
  ctx.fillStyle = "rgba(26, 18, 12, 0.24)";
  ctx.beginPath();
  ctx.ellipse(0, 3, 62, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Foliage leaves behind rim (painterly multi-tone olive/ficus leaves)
  const leaves: Array<[number, number, number, number, number, string]> = [
    [-34, -172, 24, 62, -0.52, "#2F6644"],
    [36, -168, 22, 58, 0.56, "#2A5B3D"],
    [-16, -214, 24, 72, -0.22, "#3E7D54"],
    [20, -206, 22, 66, 0.28, "#478A5D"],
    [0, -236, 24, 74, 0.04, "#569C6B"],
  ];
  for (const [lx, ly, rx, ry, ang, col] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BG_INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Leaf central rib highlight
    ctx.strokeStyle = "rgba(220, 245, 210, 0.34)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ry * 0.78);
    ctx.lineTo(0, -ry * 0.65);
    ctx.stroke();
    ctx.restore();
  }

  // Tapered terracotta / ceramic artisan pot with rim highlight
  const potGrad = ctx.createLinearGradient(-48, -130, 48, 0);
  potGrad.addColorStop(0, "#D99166");
  potGrad.addColorStop(0.55, "#BE744A");
  potGrad.addColorStop(1, "#8F5130");
  ctx.fillStyle = potGrad;
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-48, -124);
  ctx.lineTo(48, -124);
  ctx.lineTo(36, 0);
  ctx.lineTo(-36, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rolled top pot lip
  roundedRectPath(ctx, -54, -138, 108, 22, 8);
  ctx.fillStyle = "#D48A5F";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 242, 224, 0.30)";
  ctx.fillRect(-46, -134, 42, 5);
  ctx.restore();
}

/**
 * Renders a 10-band Gaussian-feathered diagonal sunlight beam (ZERO flat top cutoffs or sharp polygon edges!).
 */
function drawNurFeatheredSunbeam(
  ctx: any,
  opts: {
    topX: number;
    topY: number;
    topHalfW: number;
    botX: number;
    botY: number;
    botHalfW: number;
    peakAlpha: number;
    rgb?: [number, number, number];
    bands?: number;
  },
): void {
  const {
    topX,
    topY,
    topHalfW,
    botX,
    botY,
    botHalfW,
    peakAlpha,
    rgb = [255, 244, 206],
    bands = 10,
  } = opts;
  if (peakAlpha <= 0.002) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < bands; i++) {
    const frac = bands > 1 ? i / (bands - 1) : 1;
    const wMul = 1.62 - frac * 1.36;
    const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
    const a = (peakAlpha / (bands * 0.36)) * (0.26 + 0.90 * gauss);
    const th = topHalfW * wMul;
    const bh = botHalfW * wMul;
    const g = ctx.createLinearGradient(topX, topY, botX, botY);
    g.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
    g.addColorStop(0.24, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(4)})`);
    g.addColorStop(0.72, `rgba(${rgb[0]}, ${Math.max(0, rgb[1] - 12)}, ${Math.max(0, rgb[2] - 28)}, ${(a * 0.48).toFixed(4)})`);
    g.addColorStop(1, `rgba(${rgb[0]}, ${Math.max(0, rgb[1] - 16)}, ${Math.max(0, rgb[2] - 36)}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(topX - th, topY);
    ctx.lineTo(topX + th, topY);
    ctx.lineTo(botX + bh, botY);
    ctx.lineTo(botX - bh, botY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHallwayMirrorMorning(ctx: any, floorY: number): void {
  // 1. Warm sunlit plaster entryway wall + subtle architectural wainscoting
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, "#F6ECDC");
  wallGrad.addColorStop(0.55, "#EDE0CA");
  wallGrad.addColorStop(1, "#DFCCB0");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  drawInteriorWainscoting(
    ctx,
    floorY,
    "rgba(208, 187, 158, 0.36)",
    "rgba(155, 130, 98, 0.38)",
    "#F3E8D8",
  );

  // 2. 10-band Gaussian-feathered golden morning sunlight streaming diagonally across hallway
  drawNurFeatheredSunbeam(ctx, {
    topX: 290,
    topY: -40,
    topHalfW: 215,
    botX: 645,
    botY: floorY + 20,
    botHalfW: 260,
    peakAlpha: 0.28,
    rgb: [255, 245, 210],
    bands: 10,
  });

  // 3. Arched brushed-brass hallway mirror with drop shadow & glossy glass sheen
  ctx.fillStyle = "rgba(44, 30, 18, 0.14)";
  roundedRectPath(ctx, 218, 650, 230, 412, 115);
  ctx.fill();

  roundedRectPath(ctx, 210, 640, 230, 410, 115);
  const brassGrad = ctx.createLinearGradient(210, 640, 440, 1050);
  brassGrad.addColorStop(0, "#E8C37B");
  brassGrad.addColorStop(0.5, "#C59B5F");
  brassGrad.addColorStop(1, "#9A723A");
  ctx.fillStyle = brassGrad;
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.stroke();

  roundedRectPath(ctx, 224, 654, 202, 382, 101);
  const mirGrad = ctx.createLinearGradient(224, 654, 426, 1036);
  mirGrad.addColorStop(0, "#DCEBF5");
  mirGrad.addColorStop(0.45, "#F6FAFD");
  mirGrad.addColorStop(0.75, "#DCE8F0");
  mirGrad.addColorStop(1, "#BDD2E0");
  ctx.fillStyle = mirGrad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawWindowGlassSheen(ctx, 224, 654, 202, 382, 0.48);
  ctx.restore();
  roundedRectPath(ctx, 224, 654, 202, 382, 101);
  ctx.strokeStyle = "rgba(110, 82, 42, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4. Mid-century walnut console table with drawers, brass pulls & grounded floor shadow
  ctx.fillStyle = "rgba(32, 22, 14, 0.22)";
  ctx.beginPath();
  ctx.ellipse(325, floorY + 4, 158, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5C3B22";
  ctx.fillRect(198, 1154, 16, floorY - 1154);
  ctx.fillRect(436, 1154, 16, floorY - 1154);

  roundedRectPath(ctx, 172, 1106, 306, 52, 8);
  const consGrad = ctx.createLinearGradient(172, 1106, 172, 1158);
  consGrad.addColorStop(0, "#9E6C46");
  consGrad.addColorStop(1, "#744B2D");
  ctx.fillStyle = consGrad;
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Two recessed drawer fronts + brass knobs
  ctx.strokeStyle = "rgba(38, 22, 12, 0.35)";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(186, 1116, 132, 32);
  ctx.strokeRect(332, 1116, 132, 32);
  ctx.fillStyle = "#E6BC73";
  ctx.beginPath();
  ctx.arc(252, 1132, 4.5, 0, Math.PI * 2);
  ctx.arc(398, 1132, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Decorative amber glass fragrance bottle resting on brass tray on console
  roundedRectPath(ctx, 240, 1098, 84, 8, 4);
  ctx.fillStyle = "#D4A75F";
  ctx.fill();
  roundedRectPath(ctx, 270, 1058, 24, 40, 5);
  ctx.fillStyle = "#E6A94A";
  ctx.fill();
  ctx.strokeStyle = BG_INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#2A1F18";
  ctx.fillRect(275, 1044, 14, 14);

  // 5. Sculpted ceramic terracotta planter on right
  drawSculptedPottedPlant(ctx, 785, floorY, 1.0);

  // 6. Travertine marble floor with soft morning sun reflection pool
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#DECDB3");
  floorGrad.addColorStop(0.55, "#CEB99A");
  floorGrad.addColorStop(1, "#B89F7D");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Reflected sunlight patch on floor
  const sunPatch = ctx.createRadialGradient(640, floorY + 55, 20, 640, floorY + 55, 280);
  sunPatch.addColorStop(0, "rgba(255, 248, 224, 0.34)");
  sunPatch.addColorStop(1, "rgba(255, 248, 224, 0)");
  ctx.fillStyle = sunPatch;
  ctx.beginPath();
  ctx.ellipse(640, floorY + 55, 280, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 136, "rgba(82, 62, 42, 0.22)", 2.2);
}

function drawSunnyBoulevardWalk(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  // 1. Radiant golden-hour European boulevard sky with warm atmospheric sun glow
  const sky = ctx.createLinearGradient(0, -140, 0, floorY - 140);
  sky.addColorStop(0, "#689FC9");
  sky.addColorStop(0.42, "#A8CFE3");
  sky.addColorStop(0.76, "#EADBC4");
  sky.addColorStop(1, "#F7D9AC");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Soft sunlit glow bloom on upper-right horizon
  const sunGlow = ctx.createRadialGradient(840, 620, 20, 840, 620, 480);
  sunGlow.addColorStop(0, "rgba(255, 246, 212, 0.56)");
  sunGlow.addColorStop(0.5, "rgba(255, 224, 165, 0.22)");
  sunGlow.addColorStop(1, "rgba(255, 224, 165, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(-160, 140, W + 320, 960);

  // 2. Sculpted painterly sunlit clouds (0.10x parallax, extended c=-1..4 so wrap is 100% offscreen)
  const cloudScroll = -(((cameraWorldX * 0.10 + tSec * 10) % 960 + 960) % 960);
  for (let c = -1; c <= 4; c++) {
    const cx = c * 480 + cloudScroll + 210;
    const cy = 540 + (Math.abs(c) % 2) * 58;
    drawSculptedCloud(ctx, cx, cy, Math.abs(c) % 2 === 0 ? 1.05 : 0.84, "#FFFDF8", "#E5D5C0");
  }

  // 3. Far Parallax European City Skyline Silhouette (0.18x parallax, misty warm depth!)
  const farPeriod = 460;
  const farOff = -(((cameraWorldX * 0.18) % farPeriod + farPeriod) % farPeriod);
  ctx.fillStyle = "rgba(176, 178, 192, 0.48)";
  for (let f = -1; f <= 3; f++) {
    const fx = f * farPeriod + farOff;
    ctx.fillRect(fx, 760, 148, floorY - 760);
    // Classical pitched roofline & subtle distant cupola
    ctx.beginPath();
    ctx.moveTo(fx - 6, 760);
    ctx.lineTo(fx + 74, 712);
    ctx.lineTo(fx + 154, 760);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(fx + 158, 810, 134, floorY - 810);
    ctx.fillRect(fx + 302, 745, 146, floorY - 745);
  }
  // Soft atmospheric mist veil + warm golden-hour diagonal sunlight rays separating skyline from boutiques
  const mistGrad = ctx.createLinearGradient(0, 740, 0, floorY - 40);
  mistGrad.addColorStop(0, "rgba(246, 224, 194, 0.08)");
  mistGrad.addColorStop(1, "rgba(246, 224, 194, 0.36)");
  ctx.fillStyle = mistGrad;
  ctx.fillRect(-160, 740, W + 320, floorY - 780);

  for (let ray = 0; ray < 2; ray++) {
    const rx0 = 865 + ray * 195 + Math.sin(tSec * 0.35 + ray) * 16;
    drawNurFeatheredSunbeam(ctx, {
      topX: rx0,
      topY: -120,
      topHalfW: 62,
      botX: rx0 - 385,
      botY: floorY - 20,
      botHalfW: 118,
      peakAlpha: 0.20,
      rgb: [255, 244, 204],
      bands: 10,
    });
  }

  // 4. Midground European Boutique Facades (0.48x parallax, world-indexed so parity never flashes on wrap!)
  const bldgPeriod = 540;
  const bldgScroll = cameraWorldX * 0.48;
  const bldgBaseIdx = Math.floor(bldgScroll / bldgPeriod);
  for (let i = -1; i <= 4; i++) {
    const worldIdx = bldgBaseIdx + i;
    const bx = worldIdx * bldgPeriod - bldgScroll;
    const isAlt = Math.abs(worldIdx) % 2 === 1;
    const facadeX = bx + 14;
    const facadeW = bldgPeriod - 28;
    const facadeTop = isAlt ? 675 : 705;
    const facadeH = floorY - 38 - facadeTop;

    // Warm plaster facade vertical gradient
    const bGrad = ctx.createLinearGradient(facadeX, facadeTop, facadeX, floorY - 38);
    if (isAlt) {
      bGrad.addColorStop(0, "#F0DFC7");
      bGrad.addColorStop(1, "#DFC7A7");
    } else {
      bGrad.addColorStop(0, "#E7CDB1");
      bGrad.addColorStop(1, "#D4B491");
    }
    ctx.fillStyle = bGrad;
    ctx.fillRect(facadeX, facadeTop, facadeW, facadeH);

    // Subtle right-edge architectural side shadow for 3D building block depth
    ctx.fillStyle = "rgba(86, 58, 36, 0.12)";
    ctx.fillRect(facadeX + facadeW - 22, facadeTop, 22, facadeH);

    ctx.strokeStyle = BG_INK;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(facadeX, facadeTop, facadeW, facadeH);

    // Sculpted rooftop cornice ledge with under-shadow
    ctx.fillStyle = "#F6ECDC";
    ctx.fillRect(facadeX - 8, facadeTop - 16, facadeW + 16, 18);
    ctx.strokeRect(facadeX - 8, facadeTop - 16, facadeW + 16, 18);
    ctx.fillStyle = "rgba(62, 42, 26, 0.16)";
    ctx.fillRect(facadeX, facadeTop + 2, facadeW, 12);

    // Twin classical upper arched windows with sky glass reflection + Juliet balcony rail
    for (const wx of [facadeX + 86, facadeX + facadeW - 208]) {
      roundedRectPath(ctx, wx, facadeTop + 66, 118, 152, 58);
      const uWin = ctx.createLinearGradient(wx, facadeTop + 66, wx, facadeTop + 218);
      uWin.addColorStop(0, "#A3C7DC");
      uWin.addColorStop(1, "#DDEBF2");
      ctx.fillStyle = uWin;
      ctx.fill();
      ctx.save();
      ctx.clip();
      drawWindowGlassSheen(ctx, wx, facadeTop + 66, 118, 152, 0.42);
      ctx.restore();
      roundedRectPath(ctx, wx, facadeTop + 66, 118, 152, 58);
      ctx.strokeStyle = "#F7EFE2";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = BG_INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Delicate wrought-iron Juliet balcony rail
      ctx.strokeStyle = "rgba(42, 36, 34, 0.62)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(wx - 6, facadeTop + 174, 130, 44);
      for (let r = 1; r <= 5; r++) {
        ctx.beginPath();
        ctx.moveTo(wx - 6 + r * 21.5, facadeTop + 174);
        ctx.lineTo(wx - 6 + r * 21.5, facadeTop + 218);
        ctx.stroke();
      }
    }

    // Ground-floor warm illuminated boutique storefront window
    const winX = facadeX + 46;
    const winY = 985;
    const winW = facadeW - 116;
    const winH = floorY - 38 - winY - 26;
    roundedRectPath(ctx, winX, winY, winW, winH, 12);
    const shopGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    shopGrad.addColorStop(0, "#FFF5DC");
    shopGrad.addColorStop(0.55, "#F9E6BC");
    shopGrad.addColorStop(1, "#E5C68E");
    ctx.fillStyle = shopGrad;
    ctx.fill();

    // Warm interior display shelf + luxury amber flacon silhouettes + specular glass reflection
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(56, 38, 22, 0.16)";
    ctx.fillRect(winX, winY, winW, 56); // Awning cast shadow across top of shop glass!
    ctx.fillStyle = "rgba(176, 132, 74, 0.42)";
    ctx.fillRect(winX + 34, winY + winH - 72, winW - 68, 9);
    for (let b = 0; b < 4; b++) {
      const flX = winX + 64 + b * 66;
      roundedRectPath(ctx, flX, winY + winH - 122, 24, 50, 6);
      ctx.fillStyle = b % 2 === 1 ? "#C99B52" : "#8E693F";
      ctx.fill();
      ctx.fillStyle = "#2E221A";
      ctx.fillRect(flX + 5, winY + winH - 134, 14, 12);
    }
    drawWindowGlassSheen(ctx, winX, winY, winW, winH, 0.34);
    ctx.restore();

    roundedRectPath(ctx, winX, winY, winW, winH, 12);
    ctx.strokeStyle = "#4A3525";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Striped boutique canvas awning with scalloped valance & cast shadow
    const awX = winX - 18;
    const awW = winW + 36;
    const stripeCount = 7;
    const stripeW = awW / stripeCount;
    const primaryAwning = isAlt ? "#2F5043" : "#7D3E2B";
    for (let s = 0; s < stripeCount; s++) {
      const sx0 = awX + s * stripeW;
      ctx.fillStyle = s % 2 === 0 ? primaryAwning : "#FAF3E6";
      ctx.beginPath();
      ctx.moveTo(sx0 + 6, winY - 4);
      ctx.lineTo(sx0 + stripeW + 6, winY - 4);
      ctx.lineTo(sx0 + stripeW, winY + 48);
      ctx.lineTo(sx0, winY + 48);
      ctx.closePath();
      ctx.fill();
      // Scalloped bottom hem flap
      ctx.beginPath();
      ctx.arc(sx0 + stripeW * 0.5, winY + 48, stripeW * 0.5, 0, Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = BG_INK_STRONG;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(awX + 6, winY - 4);
    ctx.lineTo(awX + awW + 6, winY - 4);
    ctx.lineTo(awX + awW, winY + 48);
    ctx.lineTo(awX, winY + 48);
    ctx.closePath();
    ctx.stroke();

    // Lush sculpted boulevard tree between boutiques
    drawStudioTree(ctx, bx + bldgPeriod - 32, floorY - 38, 224, 72, floorY - 22);
  }

  // 5. Elevated stone sidewalk curb + warm sunlit stone promenade tiles (1:1 locked!)
  const curbGrad = ctx.createLinearGradient(0, floorY - 38, 0, floorY);
  curbGrad.addColorStop(0, "#E4D9C8");
  curbGrad.addColorStop(1, "#CEC0AA");
  ctx.fillStyle = curbGrad;
  ctx.fillRect(-160, floorY - 38, W + 320, 38);

  const paveGrad = ctx.createLinearGradient(0, floorY, 0, H);
  paveGrad.addColorStop(0, "#D4C6B0");
  paveGrad.addColorStop(0.55, "#C4B49C");
  paveGrad.addColorStop(1, "#AE9D84");
  ctx.fillStyle = paveGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Subtle sunlit sidewalk highlight strip
  ctx.fillStyle = "rgba(255, 246, 222, 0.24)";
  ctx.fillRect(-160, floorY + 2, W + 320, 14);

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 132, "rgba(58, 46, 34, 0.26)", 2.5);
}

function drawCozyParquetLivingRoom(
  ctx: any,
  floorY: number,
  shot: NurCinemaShotPlan,
  progress01: number,
): void {
  // 1. Warm plaster living-room wall with subtle sunlit gradient & architectural wainscoting
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#F3E8D8");
  wall.addColorStop(0.6, "#E8D8C2");
  wall.addColorStop(1, "#DAC5A8");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  drawInteriorWainscoting(
    ctx,
    floorY,
    "rgba(202, 180, 152, 0.34)",
    "rgba(154, 128, 98, 0.34)",
    "#F6EFE2",
  );

  // 2. Framed minimalist geometric gold-on-linen wall art above sofa (100% Halal: pure geometry!)
  ctx.save();
  ctx.fillStyle = "rgba(38, 26, 16, 0.14)";
  roundedRectPath(ctx, 186, 676, 174, 212, 8);
  ctx.fill();
  roundedRectPath(ctx, 178, 668, 174, 212, 8);
  ctx.fillStyle = "#8C623B";
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "#FAF3E6";
  ctx.fillRect(190, 680, 150, 188);
  // Subtle geometric 8-point star / nested diamond gold art motif
  ctx.strokeStyle = "#C89B54";
  ctx.lineWidth = 2.6;
  ctx.strokeRect(210, 702, 110, 144);
  ctx.beginPath();
  ctx.moveTo(265, 720);
  ctx.lineTo(304, 774);
  ctx.lineTo(265, 828);
  ctx.lineTo(226, 774);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "rgba(200, 155, 84, 0.22)";
  ctx.fill();
  ctx.restore();

  // 3. Tall Sunlit French Window (right) with distant sky, garden foliage, mullions & linen sheer curtains!
  const wx = 605;
  const wy = 595;
  const ww = 315;
  const wh = 465;

  // Window drop shadow & crisp outer cream casing
  ctx.fillStyle = "rgba(42, 30, 18, 0.12)";
  roundedRectPath(ctx, wx + 8, wy + 10, ww, wh, 14);
  ctx.fill();

  roundedRectPath(ctx, wx, wy, ww, wh, 14);
  ctx.fillStyle = "#FAF6EE";
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Exterior sunlit morning sky & soft garden tree canopy inside window frame
  ctx.save();
  roundedRectPath(ctx, wx + 16, wy + 16, ww - 32, wh - 32, 8);
  ctx.clip();
  const outSky = ctx.createLinearGradient(wx, wy + 16, wx, wy + wh - 16);
  outSky.addColorStop(0, "#9CC8E4");
  outSky.addColorStop(0.6, "#DAECF6");
  outSky.addColorStop(1, "#FBE5BD");
  ctx.fillStyle = outSky;
  ctx.fillRect(wx + 16, wy + 16, ww - 32, wh - 32);

  // Soft distant garden tree silhouette visible through lower window panes
  ctx.fillStyle = "#6DA078";
  ctx.beginPath();
  ctx.arc(wx + 88, wy + wh - 55, 78, 0, Math.PI * 2);
  ctx.arc(wx + 225, wy + wh - 40, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#86B88D";
  ctx.beginPath();
  ctx.arc(wx + 162, wy + wh - 86, 62, 0, Math.PI * 2);
  ctx.fill();

  drawWindowGlassSheen(ctx, wx + 16, wy + 16, ww - 32, wh - 32, 0.36);

  // Crisp interior window mullions
  ctx.fillStyle = "#FAF6EE";
  ctx.fillRect(wx + ww * 0.5 - 6, wy + 14, 12, wh - 28);
  ctx.fillRect(wx + 14, wy + wh * 0.5 - 6, ww - 28, 12);
  ctx.restore();

  // Curtain rod + flowing cream linen curtains flanking the French window
  ctx.fillStyle = "#9C7540";
  roundedRectPath(ctx, wx - 48, wy - 20, ww + 96, 10, 5);
  ctx.fill();
  for (const side of [-1, 1] as const) {
    const cx0 = side < 0 ? wx - 36 : wx + ww - 28;
    const cGrad = ctx.createLinearGradient(cx0, wy, cx0 + 64, wy);
    cGrad.addColorStop(0, "#EFE4D1");
    cGrad.addColorStop(0.5, "#FBF6EC");
    cGrad.addColorStop(1, "#DDD0BA");
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(cx0, wy - 12);
    ctx.lineTo(cx0 + 64, wy - 12);
    ctx.quadraticCurveTo(cx0 + (side < 0 ? 52 : 76), wy + wh * 0.55, cx0 + 68, floorY - 38);
    ctx.lineTo(cx0 - 4, floorY - 38);
    ctx.quadraticCurveTo(cx0 + (side < 0 ? -12 : 12), wy + wh * 0.55, cx0, wy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(130, 108, 82, 0.30)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 4. Sculpted mid-century sofa (left) with plush seat cushions, accent pillow, tapered oak legs & floor shadow
  ctx.fillStyle = "rgba(32, 22, 14, 0.24)";
  ctx.beginPath();
  ctx.ellipse(265, floorY + 4, 215, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered oak legs
  ctx.fillStyle = "#6E492B";
  ctx.fillRect(88, floorY - 46, 14, 46);
  ctx.fillRect(426, floorY - 46, 14, 46);

  // Backrest with soft cloth gradient
  roundedRectPath(ctx, 72, floorY - 252, 386, 165, 28);
  const sofaBackGrad = ctx.createLinearGradient(72, floorY - 252, 72, floorY - 87);
  sofaBackGrad.addColorStop(0, "#D3BE9F");
  sofaBackGrad.addColorStop(1, "#B69C7B");
  ctx.fillStyle = sofaBackGrad;
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Two plush accent throw pillows
  roundedRectPath(ctx, 102, floorY - 220, 74, 72, 16);
  ctx.fillStyle = "#486B58";
  ctx.fill();
  ctx.stroke();
  roundedRectPath(ctx, 344, floorY - 216, 70, 68, 16);
  ctx.fillStyle = "#C99652";
  ctx.fill();
  ctx.stroke();

  // Sculpted sofa base & dual seat cushions
  roundedRectPath(ctx, 56, floorY - 152, 418, 110, 22);
  const sofaSeatGrad = ctx.createLinearGradient(56, floorY - 152, 56, floorY - 42);
  sofaSeatGrad.addColorStop(0, "#E7D5BC");
  sofaSeatGrad.addColorStop(0.65, "#D3BD9E");
  sofaSeatGrad.addColorStop(1, "#B89E7E");
  ctx.fillStyle = sofaSeatGrad;
  ctx.fill();
  ctx.stroke();

  // Cushion divider line & rounded armrests
  ctx.strokeStyle = "rgba(88, 66, 44, 0.34)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(265, floorY - 150);
  ctx.lineTo(265, floorY - 68);
  ctx.stroke();
  roundedRectPath(ctx, 52, floorY - 178, 42, 126, 18);
  ctx.fillStyle = "#CBB596";
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.stroke();
  roundedRectPath(ctx, 436, floorY - 178, 42, 126, 18);
  ctx.fill();
  ctx.stroke();

  // Potted olive/ficus plant tucked warmly in the right corner
  drawSculptedPottedPlant(ctx, 922, floorY, 0.92);

  // 5. Warm honey-oak parquet floor with herringbone/plank luster & diagonal sunbeam reflection!
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#C4915C");
  floorGrad.addColorStop(0.45, "#AC7A48");
  floorGrad.addColorStop(1, "#845930");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Subtle horizontal parquet plank courses + perspective plank seams
  ctx.strokeStyle = "rgba(68, 40, 18, 0.24)";
  ctx.lineWidth = 2;
  for (let row = 1; row <= 5; row++) {
    const py = floorY + row * 54;
    ctx.beginPath();
    ctx.moveTo(-140, py);
    ctx.lineTo(W + 140, py);
    ctx.stroke();
  }
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 148, "rgba(68, 40, 18, 0.20)", 2.0);

  // 10-band Gaussian-feathered volumetric golden sunbeam streaming diagonally from the right French window onto the parquet floor!
  drawNurFeatheredSunbeam(ctx, {
    topX: wx + ww * 0.5,
    topY: wy + wh * 0.25,
    topHalfW: ww * 0.44,
    botX: 478,
    botY: floorY + 210,
    botHalfW: 205,
    peakAlpha: 0.25,
    rgb: [255, 245, 206],
    bands: 10,
  });

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  // 6. Interactive Luxury Velvet Rug on the parquet floor (with woven border, fringe & cast shadow!)
  const isSlipGag = shot.actionId === "rug_slip_whoa";
  const isUnrolling = shot.actionId === "unroll_velvet_rug_smooth";
  const slipShift = isSlipGag ? smoothstep((progress01 - 0.16) / 0.26) * 105 : 0;
  const unrollFrac = isUnrolling ? clamp(0.18 + smoothstep((progress01 - 0.15) / 0.52) * 0.82, 0.18, 1) : 1;

  const rugX = 365 + slipShift;
  const rugY = floorY - 6;
  const rugW = 365 * unrollFrac;
  const rugH = 38;

  ctx.save();
  // Soft floor shadow directly underneath rug thickness
  ctx.fillStyle = "rgba(38, 22, 10, 0.26)";
  ctx.beginPath();
  ctx.moveTo(rugX + 16, rugY + 6);
  ctx.lineTo(rugX + rugW + 18, rugY + rugH + 5);
  ctx.lineTo(rugX - 18, rugY + rugH + 5);
  ctx.closePath();
  ctx.fill();

  // Main plush velvet rug body
  ctx.beginPath();
  ctx.moveTo(rugX + 20, rugY);
  ctx.lineTo(rugX + Math.max(30, rugW - 20), rugY);
  ctx.lineTo(rugX + rugW + 14, rugY + rugH);
  ctx.lineTo(rugX - 14, rugY + rugH);
  ctx.closePath();
  const rugGrad = ctx.createLinearGradient(rugX, rugY, rugX, rugY + rugH);
  if (isSlipGag) {
    rugGrad.addColorStop(0, "#99A6B3");
    rugGrad.addColorStop(1, "#798694");
  } else {
    rugGrad.addColorStop(0, "#F6ECDC");
    rugGrad.addColorStop(0.55, "#EAD8BC");
    rugGrad.addColorStop(1, "#D8C09B");
  }
  ctx.fillStyle = rugGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isSlipGag ? INK : "#C59B5F";
  ctx.stroke();

  if (isUnrolling && unrollFrac < 0.98) {
    // Rolled plush velvet cylinder at leading edge as rug unrolls!
    const rollR = 23 * (1.15 - unrollFrac * 0.65);
    const rollGrad = ctx.createLinearGradient(
      rugX + rugW - rollR,
      rugY,
      rugX + rugW + rollR,
      rugY + rugH,
    );
    rollGrad.addColorStop(0, "#F5E7CF");
    rollGrad.addColorStop(0.6, "#D8BE96");
    rollGrad.addColorStop(1, "#B4905E");
    ctx.beginPath();
    ctx.ellipse(rugX + rugW, rugY + rugH * 0.45, rollR * 0.78, rollR, 0, 0, Math.PI * 2);
    ctx.fillStyle = rollGrad;
    ctx.fill();
    ctx.strokeStyle = "#9C703B";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Spiral core swirl inside rolled cylinder
    ctx.beginPath();
    ctx.arc(rugX + rugW, rugY + rugH * 0.45, rollR * 0.36, 0, Math.PI * 1.65);
    ctx.stroke();
  } else if (!isSlipGag) {
    // Ornate golden geometric inner border & delicate tassels along left/right edges
    ctx.strokeStyle = "#B88443";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rugX + 34, rugY + 8);
    ctx.lineTo(rugX + rugW - 34, rugY + 8);
    ctx.lineTo(rugX + rugW - 8, rugY + rugH - 8);
    ctx.lineTo(rugX + 8, rugY + rugH - 8);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = "#E6D5B8";
    ctx.lineWidth = 2;
    for (let f = 0; f < 5; f++) {
      const fy = rugY + 6 + f * 6.5;
      ctx.beginPath();
      ctx.moveTo(rugX - 2 - f * 2.4, fy);
      ctx.lineTo(rugX - 16 - f * 2.4, fy);
      ctx.moveTo(rugX + rugW + 2 + f * 2.4, fy);
      ctx.lineTo(rugX + rugW + 16 + f * 2.4, fy);
      ctx.stroke();
    }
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
  const px = -(((cameraWorldX * 0.45) % 460 + 460) % 460);

  // 1. Sleek warm-slate architectural marble wall panels
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#D3DCE5");
  wall.addColorStop(0.6, "#C1CDD8");
  wall.addColorStop(1, "#AEBCCB");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Architectural wall panel seams + brushed aluminum skirting
  ctx.strokeStyle = "rgba(62, 76, 94, 0.18)";
  ctx.lineWidth = 2;
  for (let p = -1; p <= 4; p++) {
    const sx = p * 230 + px * 0.5;
    ctx.beginPath();
    ctx.moveTo(sx, 480);
    ctx.lineTo(sx, floorY - 36);
    ctx.stroke();
  }
  ctx.fillStyle = "#6F7E8F";
  ctx.fillRect(-160, floorY - 36, W + 320, 36);
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.fillRect(-160, floorY - 36, W + 320, 4);

  // 2. Brushed stainless-steel elevator bays with warm overhead downlight cones (e=-1..3 wraps offscreen!)
  for (let e = -1; e <= 3; e++) {
    const ex = 190 + e * 460 + px;

    // Warm architectural ceiling downlight cone above each elevator
    const cone = ctx.createRadialGradient(ex + 135, 650, 12, ex + 135, 760, 260);
    cone.addColorStop(0, "rgba(255, 236, 184, 0.34)");
    cone.addColorStop(0.6, "rgba(255, 224, 152, 0.10)");
    cone.addColorStop(1, "rgba(255, 224, 152, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(ex + 135, 760, 260, 0, Math.PI * 2);
    ctx.fill();

    // Brushed bronze-slate surround frame
    roundedRectPath(ctx, ex, 718, 272, floorY - 718, 8);
    ctx.fillStyle = "#6F7D8E";
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = BG_INK_STRONG;
    ctx.stroke();

    // Brushed metallic double elevator doors with vertical reflection sheen
    for (const dx of [14, 140]) {
      const doorGrad = ctx.createLinearGradient(ex + dx, 734, ex + dx + 118, 734);
      doorGrad.addColorStop(0, "#A9B7C7");
      doorGrad.addColorStop(0.35, "#D1DCE8");
      doorGrad.addColorStop(0.7, "#B5C3D2");
      doorGrad.addColorStop(1, "#98A7B8");
      ctx.fillStyle = doorGrad;
      ctx.fillRect(ex + dx, 734, 118, floorY - 736);
      drawWindowGlassSheen(ctx, ex + dx, 734, 118, floorY - 736, 0.16);
    }
    // Crisp dark center seam between doors
    ctx.fillStyle = "#2E3845";
    ctx.fillRect(ex + 134, 734, 4, floorY - 736);

    // Illuminated digital floor indicator panel with warm amber arrow
    roundedRectPath(ctx, ex + 84, 656, 104, 40, 10);
    ctx.fillStyle = "#171F2A";
    ctx.fill();
    ctx.strokeStyle = "#C59B5F";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#F7C362";
    ctx.beginPath();
    ctx.moveTo(ex + 136, 667);
    ctx.lineTo(ex + 146, 684);
    ctx.lineTo(ex + 126, 684);
    ctx.closePath();
    ctx.fill();

    // Call button panel on right frame
    roundedRectPath(ctx, ex + 292, 1080, 26, 68, 6);
    ctx.fillStyle = "#8C9AAB";
    ctx.fill();
    ctx.strokeStyle = BG_INK;
    ctx.stroke();
    ctx.fillStyle = "#F5C466";
    ctx.beginPath();
    ctx.arc(ex + 305, 1104, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Polished cream travertine marble lobby floor with subtle mirrored reflections!
  const fGrad = ctx.createLinearGradient(0, floorY, 0, H);
  fGrad.addColorStop(0, "#E8E2D7");
  fGrad.addColorStop(0.55, "#DAD2C5");
  fGrad.addColorStop(1, "#C4BAA9");
  ctx.fillStyle = fGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Subtle reflected light columns beneath elevator doors
  for (let e = -1; e <= 2; e++) {
    const ex = 190 + e * 460 + px;
    const refGrad = ctx.createLinearGradient(0, floorY, 0, floorY + 180);
    refGrad.addColorStop(0, "rgba(255, 244, 212, 0.24)");
    refGrad.addColorStop(1, "rgba(255, 244, 212, 0)");
    ctx.fillStyle = refGrad;
    ctx.fillRect(ex + 14, floorY, 244, 180);
  }

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 140, "rgba(44, 54, 68, 0.20)", 2.2);
}

function drawParkAvenueBreeze(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  // 1. Fresh morning-gold park sky with soft sunlit haze
  const sky = ctx.createLinearGradient(0, -120, 0, floorY);
  sky.addColorStop(0, "#7AB9BC");
  sky.addColorStop(0.45, "#C7E2D4");
  sky.addColorStop(0.82, "#F2E2BE");
  sky.addColorStop(1, "#F7D9A8");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  const sunBloom = ctx.createRadialGradient(810, 660, 20, 810, 660, 440);
  sunBloom.addColorStop(0, "rgba(255, 248, 218, 0.56)");
  sunBloom.addColorStop(1, "rgba(255, 248, 218, 0)");
  ctx.fillStyle = sunBloom;
  ctx.fillRect(-160, 200, W + 320, 920);

  const cloudOff = -(((cameraWorldX * 0.08 + tSec * 8) % 920 + 920) % 920);
  for (let c = -1; c <= 5; c++) {
    drawSculptedCloud(ctx, c * 460 + cloudOff + 180, 560 + (Math.abs(c) % 2) * 48, 0.9, "#FFFDF7", "#E3D9C4");
  }

  // 2. Two Parallax Layers of Misty Rolling Park Hills (0.14x far, 0.26x mid, exact period scroll = 0 whip!)
  const farHillPeriod = 240;
  const farHillOff = -(((cameraWorldX * 0.14) % farHillPeriod + farHillPeriod) % farHillPeriod);
  ctx.fillStyle = "#95BCA0";
  ctx.beginPath();
  ctx.moveTo(-480, floorY);
  ctx.lineTo(-480 + farHillOff, floorY - 220);
  for (let hx = -480; hx <= W + 480; hx += farHillPeriod) {
    ctx.quadraticCurveTo(hx + farHillPeriod * 0.5 + farHillOff, floorY - 340, hx + farHillPeriod + farHillOff, floorY - 220);
  }
  ctx.lineTo(W + 720, floorY);
  ctx.closePath();
  ctx.fill();

  const midHillPeriod = 200;
  const midHillOff = -(((cameraWorldX * 0.26) % midHillPeriod + midHillPeriod) % midHillPeriod);
  const hillGrad = ctx.createLinearGradient(0, floorY - 260, 0, floorY);
  hillGrad.addColorStop(0, "#77A87D");
  hillGrad.addColorStop(1, "#5C8E64");
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(-400, floorY);
  ctx.lineTo(-400 + midHillOff, floorY - 140);
  for (let hx = -400; hx <= W + 400; hx += midHillPeriod) {
    ctx.quadraticCurveTo(hx + midHillPeriod * 0.5 + midHillOff, floorY - 235, hx + midHillPeriod + midHillOff, floorY - 140);
  }
  ctx.lineTo(W + 720, floorY);
  ctx.closePath();
  ctx.fill();

  // 3. Sculpted Avenue Trees, Vintage Park Lampposts & Slatted Park Benches (0.55x parallax)
  const period = 520;
  const midOff = -(((cameraWorldX * 0.55) % period + period) % period);
  for (let i = -1; i <= 3; i++) {
    const tx = i * period + midOff + 115;
    drawStudioTree(ctx, tx, floorY - 22, 315, 92, floorY - 12);

    // Vintage wrought-iron park lamppost
    const lx = tx + 132;
    ctx.fillStyle = "#2A333A";
    ctx.fillRect(lx - 4, floorY - 350, 8, 328);
    ctx.fillRect(lx - 10, floorY - 48, 20, 26);
    const lampHalo = ctx.createRadialGradient(lx, floorY - 365, 4, lx, floorY - 365, 58);
    lampHalo.addColorStop(0, "rgba(255, 232, 165, 0.55)");
    lampHalo.addColorStop(1, "rgba(255, 232, 165, 0)");
    ctx.fillStyle = lampHalo;
    ctx.beginPath();
    ctx.arc(lx, floorY - 365, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF4CE";
    ctx.strokeStyle = "#2A333A";
    ctx.lineWidth = 2.4;
    roundedRectPath(ctx, lx - 12, floorY - 382, 24, 30, 6);
    ctx.fill();
    ctx.stroke();

    // Sculpted slatted park bench with floor shadow
    const bx = tx + 215;
    ctx.fillStyle = "rgba(32, 24, 16, 0.22)";
    ctx.beginPath();
    ctx.ellipse(bx + 82, floorY - 12, 92, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#293038";
    ctx.fillRect(bx + 16, floorY - 110, 9, 88);
    ctx.fillRect(bx + 138, floorY - 110, 9, 88);
    ctx.strokeStyle = BG_INK_STRONG;
    ctx.lineWidth = 2.2;
    for (const [ry, rh, col] of [
      [floorY - 120, 18, "#9C643C"],
      [floorY - 96, 16, "#895632"],
      [floorY - 72, 16, "#A66E44"],
    ] as const) {
      roundedRectPath(ctx, bx - 4, ry, 174, rh, 5);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.stroke();
    }
  }

  // 10-band Gaussian-feathered morning golden sunbeams slanting softly across the park avenue
  for (let b = 0; b < 3; b++) {
    const bx0 = 730 + b * 180 + Math.sin(tSec * 0.4 + b) * 14;
    drawNurFeatheredSunbeam(ctx, {
      topX: bx0,
      topY: -120,
      topHalfW: 54,
      botX: bx0 - 335,
      botY: floorY + 12,
      botHalfW: 105,
      peakAlpha: 0.19,
      rgb: [255, 246, 206],
      bands: 10,
    });
  }

  // 4. Manicured lawn curb & sunlit gravel-stone avenue pathway
  ctx.fillStyle = "#6B996D";
  ctx.fillRect(-160, floorY - 24, W + 320, 24);
  const pathGrad = ctx.createLinearGradient(0, floorY, 0, H);
  pathGrad.addColorStop(0, "#DDD0BA");
  pathGrad.addColorStop(0.55, "#CCBCA4");
  pathGrad.addColorStop(1, "#B5A38A");
  ctx.fillStyle = pathGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Dappled sunlit ovals dancing gently across the gravel park path
  for (let d = 0; d < 4; d++) {
    const dx = (((d * 310 + 140 - cameraWorldX * 0.65) % (W + 240)) + (W + 240)) % (W + 240) - 120;
    const dy = floorY + 58 + (d % 2) * 76;
    const dg = ctx.createRadialGradient(dx, dy, 6, dx, dy, 125);
    dg.addColorStop(0, "rgba(255, 244, 204, 0.26)");
    dg.addColorStop(1, "rgba(255, 244, 204, 0)");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 125, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 128, "rgba(62, 50, 36, 0.24)", 2.4);

  // Drifting sunlit golden breeze leaves
  for (let l = 0; l < 6; l++) {
    const lx = (((l * 210 - tSec * 62) % (W + 140)) + (W + 140)) % (W + 140) - 70;
    const ly = 630 + l * 124 + Math.sin(tSec * 2.4 + l * 1.3) * 28;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(tSec * 1.9 + l);
    ctx.fillStyle = l % 2 === 0 ? "#E0A44B" : "#C9853A";
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBoutiqueGiftLounge(ctx: any, floorY: number, tSec: number): void {
  // 1. Rich warm walnut & espresso luxury perfumery lounge wall
  const wall = ctx.createLinearGradient(0, -120, 0, floorY);
  wall.addColorStop(0, "#1E1712");
  wall.addColorStop(0.55, "#2F231A");
  wall.addColorStop(1, "#443225");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Architectural walnut wall paneling & subtle brass dado inlay trim
  ctx.strokeStyle = "rgba(197, 155, 95, 0.20)";
  ctx.lineWidth = 2;
  for (let px = 40; px <= 920; px += 230) {
    roundedRectPath(ctx, px, 560, 195, floorY - 620, 8);
    ctx.stroke();
  }
  ctx.fillStyle = "#2A1F17";
  ctx.fillRect(-160, floorY - 36, W + 320, 36);
  ctx.fillStyle = "rgba(218, 174, 102, 0.42)";
  ctx.fillRect(-160, floorY - 36, W + 320, 3);

  // 2. Recessed backlit perfumery display arch (center-back) with warm glowing shelves!
  ctx.save();
  roundedRectPath(ctx, 435, 640, 235, 455, 118);
  const nicheGrad = ctx.createLinearGradient(435, 640, 435, 1095);
  nicheGrad.addColorStop(0, "#4B3522");
  nicheGrad.addColorStop(0.5, "#382618");
  nicheGrad.addColorStop(1, "#251910");
  ctx.fillStyle = nicheGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(218, 174, 102, 0.56)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.clip();
  // Warm golden backlight + recessed top spotlight cone inside the boutique arch
  const nicheGlow = ctx.createRadialGradient(552, 820, 12, 552, 820, 210);
  nicheGlow.addColorStop(0, "rgba(255, 218, 138, 0.42)");
  nicheGlow.addColorStop(1, "rgba(255, 218, 138, 0)");
  ctx.fillStyle = nicheGlow;
  ctx.fillRect(435, 640, 235, 455);

  const spotCone = ctx.createLinearGradient(552, 650, 552, 1085);
  spotCone.addColorStop(0, "rgba(255, 240, 192, 0.34)");
  spotCone.addColorStop(0.55, "rgba(255, 216, 132, 0.14)");
  spotCone.addColorStop(1, "rgba(255, 216, 132, 0)");
  ctx.fillStyle = spotCone;
  ctx.beginPath();
  ctx.moveTo(524, 646);
  ctx.lineTo(580, 646);
  ctx.lineTo(665, 1090);
  ctx.lineTo(440, 1090);
  ctx.closePath();
  ctx.fill();

  // Illuminated brass display shelves holding luxury golden perfume flacons with glass specular sheen
  for (const sy of [830, 965]) {
    // Under-shelf warm LED strip glow
    const ledG = ctx.createLinearGradient(0, sy - 26, 0, sy);
    ledG.addColorStop(0, "rgba(255, 224, 148, 0)");
    ledG.addColorStop(1, "rgba(255, 224, 148, 0.24)");
    ctx.fillStyle = ledG;
    ctx.fillRect(455, sy - 26, 195, 26);

    ctx.fillStyle = "#D4A766";
    ctx.fillRect(455, sy, 195, 7);
    ctx.fillStyle = "rgba(255, 244, 210, 0.48)";
    ctx.fillRect(455, sy, 195, 2);

    for (let f = 0; f < 3; f++) {
      const fx = 492 + f * 52;
      roundedRectPath(ctx, fx, sy - 42, 20, 42, 5);
      const flGrad = ctx.createLinearGradient(fx, sy - 42, fx + 20, sy);
      flGrad.addColorStop(0, f === 1 ? "#FCE09A" : "#D69E52");
      flGrad.addColorStop(1, f === 1 ? "#C48A34" : "#8E6024");
      ctx.fillStyle = flGrad;
      ctx.fill();
      // Crisp crystal vertical glass gleam & gold cap neck
      ctx.fillStyle = "rgba(255, 252, 240, 0.56)";
      ctx.fillRect(fx + 3, sy - 38, 3.2, 32);
      ctx.fillStyle = "#231912";
      ctx.fillRect(fx + 5, sy - 52, 10, 10);
      ctx.fillStyle = "#E6BC73";
      ctx.fillRect(fx + 6, sy - 44, 8, 2.5);
    }
  }
  ctx.restore();

  // 3. Evening twilight city window (left) with soft out-of-focus golden bokeh lights & velvet drape
  roundedRectPath(ctx, 115, 635, 255, 420, 16);
  const nightGlass = ctx.createLinearGradient(115, 635, 115, 1055);
  nightGlass.addColorStop(0, "#101B2E");
  nightGlass.addColorStop(0.6, "#1A2B45");
  nightGlass.addColorStop(1, "#2A3950");
  ctx.fillStyle = nightGlass;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Soft distant evening city bokeh orbs (organic, varying warmth & sizes)
  const bokehSpecs = [
    [168, 745, 24, 0],
    [255, 710, 18, 1.4],
    [322, 785, 28, 2.3],
    [192, 868, 22, 3.1],
    [298, 910, 26, 4.2],
    [232, 975, 16, 5.0],
    [156, 980, 14, 0.7],
  ];
  for (const [bx, by, br, ph] of bokehSpecs) {
    const pulse = 0.28 + 0.14 * Math.sin(tSec * 1.8 + ph);
    const bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
    bg.addColorStop(0, `rgba(255, 224, 148, ${(pulse * 1.4).toFixed(3)})`);
    bg.addColorStop(0.55, `rgba(244, 182, 86, ${(pulse * 0.65).toFixed(3)})`);
    bg.addColorStop(1, "rgba(244, 182, 86, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  drawWindowGlassSheen(ctx, 115, 635, 255, 420, 0.14);
  // Crisp brass window mullion crossbars
  ctx.strokeStyle = "rgba(197, 155, 95, 0.68)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(242, 635);
  ctx.lineTo(242, 1055);
  ctx.moveTo(115, 845);
  ctx.lineTo(370, 845);
  ctx.stroke();
  ctx.restore();

  roundedRectPath(ctx, 115, 635, 255, 420, 16);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = "#C59B5F";
  ctx.stroke();

  // 4. Designer Walnut Side Console & Warm Glowing Brass Boutique Table Lamp (right)
  const lampX = 835;
  const lampPulse = 0.44 + 0.04 * Math.sin(tSec * 2.3);
  const glow = ctx.createRadialGradient(lampX, 970, 24, lampX, 980, 490);
  glow.addColorStop(0, `rgba(255, 220, 142, ${lampPulse.toFixed(3)})`);
  glow.addColorStop(0.42, `rgba(240, 174, 82, ${(lampPulse * 0.36).toFixed(3)})`);
  glow.addColorStop(1, "rgba(240, 174, 82, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(320, 480, 760, 1020);

  // Console cast shadow on floor
  ctx.fillStyle = "rgba(10, 6, 4, 0.46)";
  ctx.beginPath();
  ctx.ellipse(835, floorY + 5, 115, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted walnut side table with top bevel & brass legs
  ctx.fillStyle = "#C59B5F";
  ctx.fillRect(762, 1154, 10, floorY - 1154);
  ctx.fillRect(898, 1154, 10, floorY - 1154);
  roundedRectPath(ctx, 738, 1118, 194, 44, 9);
  const tblGrad = ctx.createLinearGradient(738, 1118, 738, 1162);
  tblGrad.addColorStop(0, "#7C5234");
  tblGrad.addColorStop(1, "#523520");
  ctx.fillStyle = tblGrad;
  ctx.fill();
  ctx.strokeStyle = "#20140C";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 224, 158, 0.25)";
  ctx.fillRect(746, 1121, 178, 4);

  // Brass lamp pedestal + pleated warm cream lamp shade casting downward light cone
  ctx.fillStyle = "#D4A75F";
  roundedRectPath(ctx, lampX - 28, 1106, 56, 12, 5);
  ctx.fill();
  ctx.fillRect(lampX - 5, 1006, 10, 102);

  // Soft downward light cone under lamp shade
  const shadeCone = ctx.createLinearGradient(lampX, 1004, lampX, 1130);
  shadeCone.addColorStop(0, "rgba(255, 232, 168, 0.56)");
  shadeCone.addColorStop(1, "rgba(255, 210, 120, 0)");
  ctx.fillStyle = shadeCone;
  ctx.beginPath();
  ctx.moveTo(lampX - 56, 1004);
  ctx.lineTo(lampX + 56, 1004);
  ctx.lineTo(lampX + 94, 1122);
  ctx.lineTo(lampX - 94, 1122);
  ctx.closePath();
  ctx.fill();

  const shadeGrad = ctx.createLinearGradient(lampX - 60, 916, lampX + 60, 1004);
  shadeGrad.addColorStop(0, "#EED198");
  shadeGrad.addColorStop(0.5, "#FFF0CA");
  shadeGrad.addColorStop(1, "#D8B06F");
  ctx.fillStyle = shadeGrad;
  ctx.beginPath();
  ctx.moveTo(lampX - 40, 916);
  ctx.lineTo(lampX + 40, 916);
  ctx.lineTo(lampX + 64, 1006);
  ctx.lineTo(lampX - 64, 1006);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#5A3E24";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 5. Polished dark walnut herringbone lounge floor with warm lamp specular sheen!
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#5B3D27");
  floorGrad.addColorStop(0.5, "#422B1B");
  floorGrad.addColorStop(1, "#27180F");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Warm lamp light pool reflected across polished lounge floor
  const floorSheen = ctx.createRadialGradient(lampX - 40, floorY + 75, 20, lampX - 40, floorY + 75, 340);
  floorSheen.addColorStop(0, "rgba(255, 214, 134, 0.24)");
  floorSheen.addColorStop(1, "rgba(255, 214, 134, 0)");
  ctx.fillStyle = floorSheen;
  ctx.beginPath();
  ctx.ellipse(lampX - 40, floorY + 75, 340, 74, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#18100A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 140, "rgba(255, 218, 155, 0.12)", 2.2);
}

/**
 * NEW SCENE 7: `modern_cafe_terrace` — Sunlit Bulgarian café terrace with bistro awning, wrought-iron chair & marble table!
 */
function drawModernCafeTerrace(
  ctx: any,
  floorY: number,
  isSeatedAtTable: boolean,
  heroX: number,
): void {
  const sky = ctx.createLinearGradient(0, -100, 0, floorY);
  sky.addColorStop(0, "#75B1CE");
  sky.addColorStop(0.45, "#DCE8EC");
  sky.addColorStop(0.8, "#F5E2C3");
  sky.addColorStop(1, "#EBCBA4");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Warm sunlit European bistro stucco & timber storefront backdrop
  const wallGrad = ctx.createLinearGradient(0, 645, 0, floorY);
  wallGrad.addColorStop(0, "#F9F2E6");
  wallGrad.addColorStop(1, "#E8D7BE");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(46, 645, 988, floorY - 645);
  ctx.strokeStyle = BG_INK;
  ctx.lineWidth = 2.6;
  ctx.strokeRect(46, 645, 988, floorY - 645);

  // Warm timber wainscot plinth along storefront base
  ctx.fillStyle = "#6F492E";
  ctx.fillRect(46, floorY - 210, 988, 210);
  ctx.fillStyle = "rgba(255, 240, 212, 0.16)";
  ctx.fillRect(46, floorY - 210, 988, 6);

  // Two large glowing café glass bays with interior pendant bulbs & specular glass sheen
  for (const [wx, ww] of [
    [118, 360],
    [556, 386],
  ]) {
    roundedRectPath(ctx, wx, 760, ww, 480, 14);
    const cg = ctx.createLinearGradient(wx, 760, wx, 1240);
    cg.addColorStop(0, "#FFF8E4");
    cg.addColorStop(0.6, "#F7E2B4");
    cg.addColorStop(1, "#DFBF84");
    ctx.fillStyle = cg;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Soft cast shadow under scalloped canopy awning
    ctx.fillStyle = "rgba(56, 36, 20, 0.18)";
    ctx.fillRect(wx, 760, ww, 42);
    // Glowing warm brass café pendant bulbs inside window
    for (const px of [wx + ww * 0.3, wx + ww * 0.7]) {
      ctx.strokeStyle = "#4A3526";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, 760);
      ctx.lineTo(px, 856);
      ctx.stroke();
      const bg = ctx.createRadialGradient(px, 872, 4, px, 872, 54);
      bg.addColorStop(0, "rgba(255, 244, 198, 0.85)");
      bg.addColorStop(1, "rgba(255, 212, 120, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(px, 872, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#C59B5F";
      ctx.beginPath();
      ctx.arc(px, 864, 15, Math.PI, 0);
      ctx.fill();
    }
    drawWindowGlassSheen(ctx, wx, 760, ww, 480, 0.34);
    ctx.restore();

    roundedRectPath(ctx, wx, 760, ww, 480, 14);
    ctx.strokeStyle = "#523522";
    ctx.lineWidth = 4.2;
    ctx.stroke();
  }

  // Striped bistro awning with scalloped valance & crisp brass endcaps
  for (let s = 0; s < 8; s++) {
    const sx = 42 + s * 124;
    ctx.fillStyle = s % 2 === 0 ? "#7E3F29" : "#FFF8EC";
    ctx.beginPath();
    ctx.moveTo(sx + 10, 645);
    ctx.lineTo(sx + 134, 645);
    ctx.lineTo(sx + 124, 730);
    ctx.lineTo(sx, 730);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + 62, 730, 62, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = BG_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Warm Parisian bistro Edison string lights draped gracefully under the awning
  ctx.save();
  ctx.strokeStyle = "rgba(38, 28, 22, 0.72)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(56, 766);
  ctx.quadraticCurveTo(300, 816, 540, 772);
  ctx.quadraticCurveTo(780, 816, 1024, 766);
  ctx.stroke();

  const bulbXs = [132, 232, 332, 436, 540, 644, 748, 848, 948];
  for (const bx of bulbXs) {
    const segU = bx < 540 ? (bx - 56) / (540 - 56) : (bx - 540) / (1024 - 540);
    const by = 769 + 4 * segU * (1 - segU) * 34;
    const bHalo = ctx.createRadialGradient(bx, by + 7, 2, bx, by + 7, 34);
    bHalo.addColorStop(0, "rgba(255, 240, 186, 0.76)");
    bHalo.addColorStop(0.5, "rgba(255, 210, 120, 0.24)");
    bHalo.addColorStop(1, "rgba(255, 210, 120, 0)");
    ctx.fillStyle = bHalo;
    ctx.beginPath();
    ctx.arc(bx, by + 7, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF6D4";
    ctx.beginPath();
    ctx.arc(bx, by + 7, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Decorative olive/ficus café planter flanking right side
  drawSculptedPottedPlant(ctx, 945, floorY, 0.86);

  // Warm sunlit terracotta patio tiles with gentle café window reflection
  const patioGrad = ctx.createLinearGradient(0, floorY, 0, H);
  patioGrad.addColorStop(0, "#D1AB86");
  patioGrad.addColorStop(0.55, "#BE956F");
  patioGrad.addColorStop(1, "#A07955");
  ctx.fillStyle = patioGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Warm diagonal sunlit reflection spill across terracotta terrace floor
  const sunSpill = ctx.createRadialGradient(520, floorY + 95, 20, 520, floorY + 110, 420);
  sunSpill.addColorStop(0, "rgba(255, 236, 186, 0.26)");
  sunSpill.addColorStop(1, "rgba(255, 236, 186, 0)");
  ctx.fillStyle = sunSpill;
  ctx.beginPath();
  ctx.ellipse(520, floorY + 110, 440, 120, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 136, "rgba(72, 46, 24, 0.22)", 2.3);

  if (isSeatedAtTable) {
    // Sculpted Parisian wrought-iron café chair behind seated hero with floor shadow
    const chairX = heroX - 18;
    ctx.fillStyle = "rgba(28, 18, 10, 0.24)";
    ctx.beginPath();
    ctx.ellipse(chairX, floorY + 3, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#22262E";
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(chairX - 42, floorY);
    ctx.lineTo(chairX - 32, floorY - 140);
    ctx.lineTo(chairX - 42, floorY - 292);
    ctx.moveTo(chairX + 36, floorY);
    ctx.lineTo(chairX + 28, floorY - 140);
    ctx.moveTo(chairX - 40, floorY - 140);
    ctx.lineTo(chairX + 38, floorY - 140);
    ctx.stroke();
    // Warm woven bistro cushion on seat
    roundedRectPath(ctx, chairX - 36, floorY - 150, 72, 12, 5);
    ctx.fillStyle = "#C99652";
    ctx.fill();
  }
}

function drawModernCafeForegroundTable(ctx: any, floorY: number, tableX: number): void {
  // Bistro marble-and-brass round table drawn in foreground over seated knees!
  ctx.save();
  ctx.fillStyle = "rgba(28, 18, 10, 0.28)";
  ctx.beginPath();
  ctx.ellipse(tableX, floorY + 4, 88, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#232830";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(tableX - 8, floorY - 192, 16, 192);
  roundedRectPath(ctx, tableX - 58, floorY - 14, 116, 14, 6);
  ctx.fill();
  ctx.stroke();

  // Marble tabletop with brushed-brass rim bevel
  roundedRectPath(ctx, tableX - 126, floorY - 208, 252, 24, 12);
  const marbleGrad = ctx.createLinearGradient(tableX - 126, floorY - 208, tableX + 126, floorY - 184);
  marbleGrad.addColorStop(0, "#FAF4EA");
  marbleGrad.addColorStop(0.55, "#F0E6D6");
  marbleGrad.addColorStop(1, "#DDD0BC");
  ctx.fillStyle = marbleGrad;
  ctx.fill();
  ctx.strokeStyle = "#B88C4A";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Small brass saucer & pastry plate on café table
  roundedRectPath(ctx, tableX + 18, floorY - 221, 68, 13, 6);
  ctx.fillStyle = "#E6BC73";
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.2;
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
  wall.addColorStop(0, "#E5EDF4");
  wall.addColorStop(0.6, "#D6E2EC");
  wall.addColorStop(1, "#C3D2DF");
  ctx.fillStyle = wall;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  drawInteriorWainscoting(
    ctx,
    floorY,
    "rgba(182, 198, 212, 0.36)",
    "rgba(128, 148, 166, 0.34)",
    "#F0F4F8",
  );

  // Floating walnut bookshelves with cast wall shadows, books & miniature ceramic planter
  for (let sh = 0; sh < 2; sh++) {
    const sy = 695 + sh * 158;
    // Soft cast shadow beneath floating shelf
    ctx.fillStyle = "rgba(32, 44, 58, 0.14)";
    ctx.fillRect(136, sy + 20, 314, 12);

    roundedRectPath(ctx, 130, sy, 326, 20, 6);
    const shGrad = ctx.createLinearGradient(130, sy, 130, sy + 20);
    shGrad.addColorStop(0, "#A06E47");
    shGrad.addColorStop(1, "#744D30");
    ctx.fillStyle = shGrad;
    ctx.fill();
    ctx.strokeStyle = BG_INK_STRONG;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const bookColors = ["#2E476B", "#C59B5F", "#3F7454", "#8F4A32", "#4E5B6E"];
    for (let b = 0; b < 5; b++) {
      const bh = 68 - (b % 3) * 8;
      const bx = 152 + b * 32;
      roundedRectPath(ctx, bx, sy - bh, 26, bh, 4);
      ctx.fillStyle = bookColors[(b + sh * 2) % bookColors.length];
      ctx.fill();
      ctx.stroke();
      // Spine gold foil stripe
      ctx.fillStyle = "rgba(255, 232, 175, 0.48)";
      ctx.fillRect(bx + 3, sy - bh + 12, 20, 4);
    }
    // Small ceramic pot with green sprig on shelf right end
    if (sh === 0) {
      ctx.fillStyle = "#3E7A54";
      ctx.beginPath();
      ctx.arc(388, sy - 42, 20, 0, Math.PI * 2);
      ctx.arc(406, sy - 38, 15, 0, Math.PI * 2);
      ctx.fill();
      roundedRectPath(ctx, 374, sy - 30, 40, 30, 6);
      ctx.fillStyle = "#F4ECE0";
      ctx.fill();
      ctx.stroke();
    }
  }

  // Sunlit architectural study window on right with sky gradient, mullions & diagonal sunlight beam!
  const wx = 625;
  const wy = 625;
  const ww = 290;
  const wh = 400;
  roundedRectPath(ctx, wx, wy, ww, wh, 14);
  ctx.fillStyle = "#FAFBFD";
  ctx.fill();
  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.save();
  roundedRectPath(ctx, wx + 16, wy + 16, ww - 32, wh - 32, 8);
  ctx.clip();
  const winSky = ctx.createLinearGradient(wx, wy + 16, wx, wy + wh - 16);
  winSky.addColorStop(0, "#9BC6E4");
  winSky.addColorStop(0.65, "#D9ECF7");
  winSky.addColorStop(1, "#F8E7C9");
  ctx.fillStyle = winSky;
  ctx.fillRect(wx + 16, wy + 16, ww - 32, wh - 32);
  drawWindowGlassSheen(ctx, wx + 16, wy + 16, ww - 32, wh - 32, 0.36);
  ctx.fillStyle = "#FAFBFD";
  ctx.fillRect(wx + ww * 0.5 - 5, wy + 14, 10, wh - 28);
  ctx.fillRect(wx + 14, wy + wh * 0.55 - 5, ww - 28, 10);
  ctx.restore();

  // Warm sunlit oak study floor + soft diagonal window sunlight shaft
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#C99F71");
  floorGrad.addColorStop(0.55, "#B08456");
  floorGrad.addColorStop(1, "#8C633B");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  const studyBeam = ctx.createLinearGradient(880, 640, 420, floorY + 180);
  studyBeam.addColorStop(0, "rgba(255, 248, 224, 0.24)");
  studyBeam.addColorStop(1, "rgba(255, 240, 200, 0)");
  ctx.fillStyle = studyBeam;
  ctx.beginPath();
  ctx.moveTo(wx + 24, wy + 24);
  ctx.lineTo(wx + ww - 18, wy + wh - 16);
  ctx.lineTo(660, floorY + 190);
  ctx.lineTo(310, floorY + 150);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = BG_INK_STRONG;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();
  drawLockedPerspectiveFloorSeams(ctx, floorY, 0, 142, "rgba(64, 40, 18, 0.20)", 2.2);

  if (isSeated) {
    // Sculpted ergonomic office chair backrest behind hero with cast shadow
    const cx = heroX - 24;
    ctx.fillStyle = "rgba(24, 18, 14, 0.24)";
    ctx.beginPath();
    ctx.ellipse(cx, floorY + 4, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    roundedRectPath(ctx, cx - 38, floorY - 310, 62, 165, 18);
    ctx.fillStyle = "#2E3642";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#1E232B";
    ctx.fillRect(cx - 10, floorY - 145, 16, 145);
    roundedRectPath(ctx, cx - 44, floorY - 10, 88, 10, 5);
    ctx.fill();
  }
}

function drawHomeOfficeDeskForeground(ctx: any, floorY: number, deskX: number): void {
  ctx.save();
  // Soft floor contact shadow beneath walnut desk
  ctx.fillStyle = "rgba(28, 18, 10, 0.24)";
  ctx.beginPath();
  ctx.ellipse(deskX + 25, floorY + 4, 168, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Matte steel desk legs + thick walnut desktop with top edge sheen
  ctx.fillStyle = "#2B313B";
  ctx.fillRect(deskX - 105, floorY - 180, 18, 180);
  ctx.fillRect(deskX + 140, floorY - 180, 18, 180);

  roundedRectPath(ctx, deskX - 130, floorY - 204, 310, 24, 8);
  const dGrad = ctx.createLinearGradient(deskX - 130, floorY - 204, deskX - 130, floorY - 180);
  dGrad.addColorStop(0, "#966540");
  dGrad.addColorStop(1, "#6C4529");
  ctx.fillStyle = dGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Warm glowing brass architect desk lamp on far right of desk
  const lx = deskX + 132;
  const lampGlow = ctx.createRadialGradient(lx - 18, floorY - 265, 8, lx - 18, floorY - 265, 110);
  lampGlow.addColorStop(0, "rgba(255, 234, 174, 0.42)");
  lampGlow.addColorStop(1, "rgba(255, 234, 174, 0)");
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(lx - 18, floorY - 265, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#C59B5F";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lx + 10, floorY - 204);
  ctx.lineTo(lx + 18, floorY - 295);
  ctx.lineTo(lx - 16, floorY - 318);
  ctx.stroke();

  // Sleek anodized aluminum laptop base + tilted screen facing hero (left)
  ctx.fillStyle = "#C4CFD9";
  roundedRectPath(ctx, deskX - 45, floorY - 216, 115, 12, 4);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(deskX + 52, floorY - 216);
  ctx.lineTo(deskX + 86, floorY - 318);
  ctx.lineTo(deskX + 98, floorY - 314);
  ctx.lineTo(deskX + 66, floorY - 216);
  ctx.closePath();
  const lidGrad = ctx.createLinearGradient(deskX + 52, floorY - 318, deskX + 98, floorY - 216);
  lidGrad.addColorStop(0, "#BAC7D4");
  lidGrad.addColorStop(1, "#7F90A2");
  ctx.fillStyle = lidGrad;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * NEW SCENE 9: `parked_car_street` — Sleek modern metallic coupe parked by sunlit boulevard curb!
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

  // Sleek cel-shaded metallic navy-slate coupe parked on right half of street
  const carX = 555 - cameraWorldX * 0.85;
  const carY = floorY - 12;
  ctx.save();
  ctx.translate(carX, carY);

  // Layered ambient occlusion car shadow
  const carSh = ctx.createRadialGradient(216, 6, 30, 216, 6, 245);
  carSh.addColorStop(0, "rgba(12, 16, 22, 0.44)");
  carSh.addColorStop(0.7, "rgba(12, 16, 22, 0.24)");
  carSh.addColorStop(1, "rgba(12, 16, 22, 0)");
  ctx.fillStyle = carSh;
  ctx.beginPath();
  ctx.ellipse(216, 6, 245, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lower body + fastback roofline with metallic sky reflection gradient!
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(8, -112, 68, -122);
  ctx.lineTo(148, -205);
  ctx.lineTo(318, -205);
  ctx.lineTo(396, -122);
  ctx.quadraticCurveTo(432, -108, 436, -52);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(0, -205, 0, -52);
  bodyGrad.addColorStop(0, "#4B688D");
  bodyGrad.addColorStop(0.38, "#2C425E");
  bodyGrad.addColorStop(0.68, "#1E2E44");
  bodyGrad.addColorStop(1, "#142030");
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Metallic sculpted shoulder crease highlight along doors
  ctx.strokeStyle = "rgba(218, 236, 255, 0.42)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(32, -108);
  ctx.lineTo(408, -104);
  ctx.stroke();

  // Tinted side windows with B-pillar divider & diagonal sky sheen
  ctx.beginPath();
  ctx.moveTo(156, -190);
  ctx.lineTo(306, -190);
  ctx.lineTo(366, -125);
  ctx.lineTo(95, -125);
  ctx.closePath();
  const glassGrad = ctx.createLinearGradient(156, -190, 260, -125);
  glassGrad.addColorStop(0, "#A9C9DF");
  glassGrad.addColorStop(0.55, "#DCEBF5");
  glassGrad.addColorStop(1, "#8FB1C9");
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawWindowGlassSheen(ctx, 95, -190, 271, 65, 0.45);
  ctx.fillStyle = "#1A2433";
  ctx.fillRect(228, -192, 12, 70);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(156, -190);
  ctx.lineTo(306, -190);
  ctx.lineTo(366, -125);
  ctx.lineTo(95, -125);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Chrome door handle & side mirror
  ctx.fillStyle = "#DCE4EE";
  roundedRectPath(ctx, 248, -114, 24, 6, 3);
  ctx.fill();
  roundedRectPath(ctx, 118, -132, 22, 14, 5);
  ctx.fillStyle = "#2E4564";
  ctx.fill();
  ctx.stroke();

  // Modern LED headlight optic + amber unlock blink!
  const blinkOn = isUnlockBlink && progress01 < 0.46 && Math.sin(tSec * 22) > -0.2;
  roundedRectPath(ctx, 4, -98, 28, 20, 6);
  ctx.fillStyle = blinkOn ? "#FFD35C" : "#F8EFE0";
  ctx.fill();
  ctx.stroke();
  if (blinkOn) {
    const hg = ctx.createRadialGradient(12, -88, 4, 12, -88, 105);
    hg.addColorStop(0, "rgba(255, 214, 96, 0.85)");
    hg.addColorStop(0.5, "rgba(255, 198, 72, 0.32)");
    hg.addColorStop(1, "rgba(255, 198, 72, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(12, -88, 105, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep wheel wells + sculpted alloy rims with spokes
  for (const wx of [92, 344]) {
    ctx.beginPath();
    ctx.arc(wx, -42, 44, 0, Math.PI * 2);
    ctx.fillStyle = "#1A1E24";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(wx, -42, 25, 0, Math.PI * 2);
    const rimGrad = ctx.createRadialGradient(wx - 6, -48, 3, wx, -42, 25);
    rimGrad.addColorStop(0, "#EEF3F8");
    rimGrad.addColorStop(1, "#9BA8B8");
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.stroke();

    // 5-spoke star accents
    ctx.strokeStyle = "#485464";
    ctx.lineWidth = 2.6;
    for (let sp = 0; sp < 5; sp++) {
      const a = (sp * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(wx, -42);
      ctx.lineTo(wx + Math.cos(a) * 22, -42 + Math.sin(a) * 22);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(wx, -42, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#2E3744";
    ctx.fill();
  }
  ctx.restore();
}

/**
 * NEW SCENE 10: `rainy_city_umbrella` — Atmospheric twilight rainy avenue with shimmering golden reflections & rain ripples!
 */
function drawRainyCityUmbrella(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  // 1. Moody twilight indigo-slate rain sky
  const sky = ctx.createLinearGradient(0, -120, 0, floorY);
  sky.addColorStop(0, "#243547");
  sky.addColorStop(0.52, "#3E546A");
  sky.addColorStop(1, "#697F94");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -160, W + 320, floorY + 200);

  // Far misty city silhouette layer (0.18x parallax)
  const farPeriod = 420;
  const farOff = -(((cameraWorldX * 0.18) % farPeriod + farPeriod) % farPeriod);
  ctx.fillStyle = "rgba(44, 58, 74, 0.56)";
  for (let f = -1; f <= 3; f++) {
    const fx = f * farPeriod + farOff;
    ctx.fillRect(fx, 720, 165, floorY - 720);
    ctx.fillRect(fx + 185, 780, 145, floorY - 780);
  }

  // 2. Midground rain-washed boutiques (world-indexed so facade tones never flash on scroll wrap!)
  const bldgPeriod = 520;
  const bldgScroll = cameraWorldX * 0.46;
  const bldgBaseIdx = Math.floor(bldgScroll / bldgPeriod);
  for (let i = -1; i <= 4; i++) {
    const worldIdx = bldgBaseIdx + i;
    const bx = worldIdx * bldgPeriod - bldgScroll;
    const fGrad = ctx.createLinearGradient(bx, 665, bx, floorY - 34);
    fGrad.addColorStop(0, Math.abs(worldIdx) % 2 === 0 ? "#495B6E" : "#3E4E60");
    fGrad.addColorStop(1, "#2D3947");
    ctx.fillStyle = fGrad;
    ctx.fillRect(bx + 14, 665, bldgPeriod - 28, floorY - 699);
    ctx.strokeStyle = "rgba(18, 24, 32, 0.52)";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 14, 665, bldgPeriod - 28, floorY - 699);

    // Warm golden glowing café/boutique window contrasting cozily against the cool rain!
    const winX = bx + 64;
    const winY = 955;
    const winW = bldgPeriod - 152;
    const winH = 295;
    const winHalo = ctx.createRadialGradient(winX + winW * 0.5, winY + winH * 0.5, 24, winX + winW * 0.5, winY + winH * 0.5, winW * 0.85);
    winHalo.addColorStop(0, "rgba(255, 212, 126, 0.34)");
    winHalo.addColorStop(1, "rgba(255, 212, 126, 0)");
    ctx.fillStyle = winHalo;
    ctx.fillRect(winX - 70, winY - 70, winW + 140, winH + 140);

    roundedRectPath(ctx, winX, winY, winW, winH, 14);
    const wg = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    wg.addColorStop(0, "#FFF1C4");
    wg.addColorStop(0.6, "#F8CF78");
    wg.addColorStop(1, "#D49B44");
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.save();
    ctx.clip();
    drawWindowGlassSheen(ctx, winX, winY, winW, winH, 0.24);
    ctx.restore();
    roundedRectPath(ctx, winX, winY, winW, winH, 14);
    ctx.strokeStyle = "#1E2530";
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Glowing vintage rainy streetlamp with volumetric misty light cone
    const lampX = bx + bldgPeriod - 26;
    ctx.fillStyle = "#1C232D";
    ctx.fillRect(lampX - 4, 755, 8, floorY - 789);
    const coneGrad = ctx.createLinearGradient(lampX, 745, lampX, floorY);
    coneGrad.addColorStop(0, "rgba(255, 226, 152, 0.24)");
    coneGrad.addColorStop(0.55, "rgba(255, 206, 118, 0.08)");
    coneGrad.addColorStop(1, "rgba(255, 206, 118, 0)");
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(lampX - 10, 752);
    ctx.lineTo(lampX + 10, 752);
    ctx.lineTo(lampX + 128, floorY);
    ctx.lineTo(lampX - 128, floorY);
    ctx.closePath();
    ctx.fill();

    const lGlow = ctx.createRadialGradient(lampX, 745, 5, lampX, 745, 102);
    lGlow.addColorStop(0, "rgba(255, 236, 174, 0.78)");
    lGlow.addColorStop(0.45, "rgba(255, 206, 114, 0.28)");
    lGlow.addColorStop(1, "rgba(255, 206, 114, 0)");
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lampX, 745, 102, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF6D6";
    ctx.beginPath();
    ctx.arc(lampX, 745, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Wet glossy rain-slicked slate pavement with shimmering golden window reflections!
  ctx.fillStyle = "#485869";
  ctx.fillRect(-160, floorY - 34, W + 320, 34);
  const wetGrad = ctx.createLinearGradient(0, floorY, 0, H);
  wetGrad.addColorStop(0, "#3D4C5C");
  wetGrad.addColorStop(0.5, "#2C3846");
  wetGrad.addColorStop(1, "#1D2632");
  ctx.fillStyle = wetGrad;
  ctx.fillRect(-160, floorY, W + 320, H - floorY + 200);

  // Shimmering vertical amber reflections across wet pavement (world-indexed so shimmer phase never jumps on wrap!)
  for (let i = -1; i <= 4; i++) {
    const worldIdx = bldgBaseIdx + i;
    const bx = worldIdx * bldgPeriod - bldgScroll;
    const rx = bx + 68;
    const rw = bldgPeriod - 160;
    const refGrad = ctx.createLinearGradient(0, floorY, 0, floorY + 230);
    refGrad.addColorStop(0, "rgba(255, 218, 134, 0.30)");
    refGrad.addColorStop(0.55, "rgba(244, 186, 86, 0.14)");
    refGrad.addColorStop(1, "rgba(244, 186, 86, 0)");
    ctx.fillStyle = refGrad;
    ctx.fillRect(rx, floorY + 2, rw, 230);

    // Fine water-ripple shimmer bands breaking the reflection naturally
    for (let s = 0; s < 5; s++) {
      const sy = floorY + 24 + s * 34;
      const wave = Math.sin(tSec * 4.2 + s * 1.4 + worldIdx) * 14;
      ctx.fillStyle = `rgba(255, 236, 178, ${(0.18 - s * 0.025).toFixed(3)})`;
      ctx.fillRect(rx + 20 + wave, sy, rw - 40, 4);
    }
  }

  ctx.strokeStyle = "#141A22";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-160, floorY);
  ctx.lineTo(W + 160, floorY);
  ctx.stroke();

  drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 132, "rgba(18, 24, 32, 0.34)", 2.6);

  // Double-ring concentric raindrop puddle splash ripples dancing on the wet pavement (smooth onset + padded wrap)
  ctx.strokeStyle = "rgba(222, 238, 252, 0.36)";
  ctx.lineWidth = 1.6;
  const splashSpan = W + 80;
  for (let sp = 0; sp < 9; sp++) {
    const phase = ((tSec * 1.65 + sp * 0.31) % 1 + 1) % 1;
    const sx = (((sp * 167 - cameraWorldX * 0.9) % splashSpan) + splashSpan) % splashSpan - 40;
    const sy = floorY + 34 + (sp % 3) * 62;
    const onset1 = Math.sin(Math.min(1, phase / 0.14) * Math.PI * 0.5);
    ctx.globalAlpha = onset1 * (1 - phase) * 0.54;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 6 + phase * 30, 2 + phase * 8.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (phase > 0.24) {
      const p2 = phase - 0.24;
      const onset2 = Math.sin(Math.min(1, p2 / 0.12) * Math.PI * 0.5);
      ctx.globalAlpha = onset2 * (1 - phase) * 0.36;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 4 + p2 * 22, 1.5 + p2 * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Two-layer depth diagonal rain streaks (far fine mist + near bright rain)
  for (let layer = 0; layer < 2; layer++) {
    ctx.strokeStyle = layer === 0 ? "rgba(215, 232, 248, 0.26)" : "rgba(232, 244, 255, 0.50)";
    ctx.lineWidth = layer === 0 ? 1.4 : 2.3;
    const count = layer === 0 ? 38 : 34;
    const speedY = layer === 0 ? 920 : 1280;
    const len = layer === 0 ? 40 : 64;
    for (let r = 0; r < count; r++) {
      const rx = (((r * 97 + layer * 43 - tSec * (260 + layer * 100)) % (W + 240)) + (W + 240)) % (W + 240) - 120;
      const ry = (((r * 173 + layer * 89 + tSec * speedY) % (H + 200)) + (H + 200)) % (H + 200) - 100;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.30, ry + len);
      ctx.stroke();
    }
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

  // wide_establishing (always >= 1.02 so extended [0..W, 0..H] scenes never show edge gaps)
  return {
    zoom: lerp(Math.max(1.02, shot.cameraZoomStart || 1.02), Math.max(1.06, shot.cameraZoomEnd || 1.07), u),
    focusX: W * 0.5,
    focusY: 1160,
    screenX: W * 0.5,
    screenY: 1160,
  };
}

let _nurCachedOffscreen: { canvas: any; ctx: any } | null = null;
function getNurReusableOffscreen(
  createOffscreenCanvas?: (w: number, h: number) => any,
): { canvas: any; ctx: any } | null {
  if (!createOffscreenCanvas) return null;
  if (_nurCachedOffscreen) return _nurCachedOffscreen;
  try {
    const canvas = createOffscreenCanvas(W, H);
    const ctx = canvas?.getContext?.("2d");
    if (canvas && ctx) {
      _nurCachedOffscreen = { canvas, ctx };
      return _nurCachedOffscreen;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Cohesive studio finishing grade applied in screen-space to every Nur Pazar 2D Cinema frame
 * (both live-coded and deterministic story shots):
 *   - Gentle warm sunlight / boutique key-light bloom breath
 *   - Crisp floating foreground ambient dust motes (depth parallax)
 *   - Subtle optical cinema lens vignette & gentle top readability veil
 */
export function applyNurStudioCinemaGrade(
  ctx: any,
  opts: { tSec?: number; voiceEnergy?: number; isDarkScene?: boolean } = {},
): void {
  const tSec = Number.isFinite(opts.tSec) ? (opts.tSec as number) : 0;
  const voice = clamp01(opts.voiceEnergy ?? 0.25);
  const isDark = Boolean(opts.isDarkScene);

  ctx.save();
  // 1. Subtle floating foreground ambient dust motes (adds cinematic 2.5D air!)
  const moteCount = 9;
  for (let i = 0; i < moteCount; i++) {
    const mx = (((i * 157 + tSec * (16 + (i % 3) * 6)) % (W + 120)) + (W + 120)) % (W + 120) - 60;
    const my = 480 + ((i * 193) % 1080) + Math.sin(tSec * 1.15 + i * 1.7) * 24;
    const mr = 2.6 + (i % 3) * 1.5;
    const ma = (isDark ? 0.26 : 0.18) * (0.65 + 0.35 * Math.sin(tSec * 2.1 + i * 2.3));
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.8);
    mg.addColorStop(0, `rgba(255, 240, 198, ${ma.toFixed(3)})`);
    mg.addColorStop(1, "rgba(255, 240, 198, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Motivated warm sunlight / boutique lamp corner bloom
  const bloomA = (isDark ? 0.075 : 0.085) + voice * 0.025;
  const keyBloom = ctx.createRadialGradient(W * 0.84, 520, 30, W * 0.84, 520, 620);
  keyBloom.addColorStop(0, `rgba(255, 234, 178, ${bloomA.toFixed(3)})`);
  keyBloom.addColorStop(1, "rgba(255, 234, 178, 0)");
  ctx.fillStyle = keyBloom;
  ctx.fillRect(0, 0, W, H);

  // 3. Gentle top readability veil so top brand header & captions pop cleanly on bright skies
  const topVeil = ctx.createLinearGradient(0, 0, 0, 300);
  topVeil.addColorStop(0, isDark ? "rgba(12, 9, 7, 0.22)" : "rgba(26, 20, 14, 0.18)");
  topVeil.addColorStop(1, "rgba(26, 20, 14, 0)");
  ctx.fillStyle = topVeil;
  ctx.fillRect(0, 0, W, 300);

  // 4. Refined optical cinema lens vignette framing the hero stage
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.54, W * 0.40, W * 0.5, H * 0.54, H * 0.66);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(0.74, isDark ? "rgba(10, 8, 6, 0.08)" : "rgba(24, 18, 12, 0.05)");
  vig.addColorStop(1, isDark ? "rgba(10, 8, 6, 0.34)" : "rgba(24, 18, 12, 0.22)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function renderSingleNurShotToContext(params: {
  ctx: any;
  active: NurCinemaShotPlan;
  tSec: number;
  voiceEnergy: number;
  displayFont: string;
  hideHero: boolean;
  entrySettleBoost?: number;
}): void {
  const { ctx, active, tSec, voiceEnergy, displayFont, hideHero, entrySettleBoost = 0 } = params;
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
  const fgGram = computeFramingGrammarTransform(active.framingGrammar, W, H, progress01);
  // Subtle organic cinema lens micro-breathing + smooth shot-entry zoom settle
  const driftX = Math.sin(tSec * 0.72 + active.shotIndex * 1.4) * 2.4 + fgGram.offsetX * 0.45;
  const driftY = Math.cos(tSec * 0.56 + active.shotIndex * 0.9) * 1.6 + fgGram.offsetY * 0.45;
  const tiltRad = fgGram.tiltRad * 0.6;
  const cosR = Math.cos(tiltRad);
  const sinR = Math.sin(tiltRad);
  const absCos = Math.abs(cosR);
  const absSin = Math.abs(sinR);
  const minSafeZoom =
    Math.max(
      (W * 0.5 * absCos + H * 0.5 * absSin) / (W * 0.5),
      (W * 0.5 * absSin + H * 0.5 * absCos) / (H * 0.5),
    ) + 0.004;
  const zoomSettled = Math.max(
    minSafeZoom,
    cam.zoom * (1 + entrySettleBoost * 0.032) * (1 + (fgGram.scaleMul - 1) * 0.35),
  );
  let safeTx = cam.screenX + driftX;
  let safeTy = cam.screenY + driftY;
  // Guarantee 0.0% black edge borders on extended [0..W, 0..H] backdrops while preserving closeup framing
  if (isExtendedNurScene(active.sceneId)) {
    const halfWorldW = (W * 0.5 * absCos + H * 0.5 * absSin) / zoomSettled;
    const halfWorldH = (W * 0.5 * absSin + H * 0.5 * absCos) / zoomSettled;
    const cx = cam.focusX + (cosR * (W * 0.5 - safeTx) + sinR * (H * 0.5 - safeTy)) / zoomSettled;
    const cy = cam.focusY + (-sinR * (W * 0.5 - safeTx) + cosR * (H * 0.5 - safeTy)) / zoomSettled;
    const safeCx = clamp(cx, Math.min(W * 0.5, halfWorldW + 1), Math.max(W * 0.5, W - halfWorldW - 1));
    const safeCy = clamp(cy, Math.min(H * 0.5, halfWorldH + 1), Math.max(H * 0.5, H - halfWorldH - 1));
    const dwx = safeCx - cam.focusX;
    const dwy = safeCy - cam.focusY;
    safeTx = W * 0.5 - zoomSettled * (cosR * dwx - sinR * dwy);
    safeTy = H * 0.5 - zoomSettled * (sinR * dwx + cosR * dwy);
  }

  ctx.save();
  ctx.translate(safeTx, safeTy);
  if (Math.abs(tiltRad) > 1e-5) ctx.rotate(tiltRad);
  ctx.scale(zoomSettled, zoomSettled);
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
      drawBoutiqueGiftLounge(ctx, floorY, tSec);
      break;
    default:
      if (isExtendedNurScene(active.sceneId)) {
        drawExtendedNurCinemaScene(ctx, active.sceneId, floorY, cameraWorldX, tSec);
        // Subtle studio depth polish: aerial horizon mist + grounded floor seam + soft perspective floor sheen
        ctx.save();
        const mistGrad = ctx.createLinearGradient(0, floorY - 190, 0, floorY + 12);
        mistGrad.addColorStop(0, "rgba(255, 244, 224, 0)");
        mistGrad.addColorStop(0.68, "rgba(255, 240, 214, 0.09)");
        mistGrad.addColorStop(1, "rgba(24, 18, 14, 0.12)");
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, floorY - 190, W, 202);

        // Crisp grounded horizon seam line separating background architecture from floor plane
        ctx.strokeStyle = "rgba(24, 20, 18, 0.34)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(W, floorY);
        ctx.stroke();

        // Soft studio floor ambient light pool & bottom depth vignette
        const floorSheen = ctx.createLinearGradient(0, floorY, 0, H);
        floorSheen.addColorStop(0, "rgba(255, 246, 228, 0.08)");
        floorSheen.addColorStop(0.35, "rgba(255, 246, 228, 0)");
        floorSheen.addColorStop(1, "rgba(14, 11, 9, 0.24)");
        ctx.fillStyle = floorSheen;
        ctx.fillRect(0, floorY, W, H - floorY);

        // Subtle locked perspective floor seams on outdoor/corridor tracking extended scenes
        if (!isNurStationaryRoomScene(active.sceneId)) {
          drawLockedPerspectiveFloorSeams(ctx, floorY, cameraWorldX, 180, "rgba(24, 20, 18, 0.14)", 2.2);
        }
        ctx.restore();
      } else if (active.scentWorldSlug) {
        drawNurScentWorldBackdrop(
          ctx,
          active.scentWorldSlug,
          tSec,
          active.architectureSeed ?? active.shotIndex + 7,
        );
      } else {
        drawBoutiqueGiftLounge(ctx, floorY, tSec);
      }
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

  if (active.lightingMood) {
    applyLightingMoodGrade(
      ctx,
      W,
      H,
      active.lightingMood,
      tSec,
      active.architectureSeed ?? active.shotIndex + 1,
    );
  }
  if (active.foregroundLayer && active.foregroundLayer !== "none") {
    drawForegroundDepthLayer(
      ctx,
      W,
      H,
      active.foregroundLayer,
      tSec,
      active.architectureSeed ?? active.shotIndex + 1,
      active.lightingMood,
    );
  }
}

export function renderNurCinemaStoryFrame(params: {
  ctx: any;
  shots: NurCinemaShotPlan[];
  tSec: number;
  voiceEnergy: number;
  displayFont: string;
  hideHero?: boolean;
  createOffscreenCanvas?: (w: number, h: number) => any;
}): void {
  const {
    ctx,
    shots,
    tSec,
    voiceEnergy,
    displayFont,
    hideHero = false,
    createOffscreenCanvas,
  } = params;
  if (!shots.length) return;

  let activeIdx = shots.length - 1;
  if (tSec < shots[0].startSec) {
    activeIdx = 0;
  } else {
    let matched = false;
    for (let i = 0; i < shots.length; i++) {
      if (tSec >= shots[i].startSec && tSec < shots[i].endSec) {
        activeIdx = i;
        matched = true;
        break;
      }
    }
    if (!matched) {
      for (let i = 0; i < shots.length - 1; i++) {
        if (tSec >= shots[i].endSec && tSec < shots[i + 1].startSec) {
          activeIdx = i;
          break;
        }
      }
    }
  }
  const active = shots[activeIdx];
  const prevShot = activeIdx > 0 ? shots[activeIdx - 1] : null;
  const localSec = Math.max(0, tSec - active.startSec);
  const transitionSec = 0.28;
  const entrySettle = activeIdx > 0 ? Math.pow(1 - clamp01(localSec / 0.36), 2) : 0;

  if (prevShot && localSec < transitionSec && active.transition !== "cut") {
    const u = clamp01(localSec / transitionSec);
    const blend = smoothstep(u);
    const off = getNurReusableOffscreen(createOffscreenCanvas);
    if (active.transition && isExtendedCinemaTransition(active.transition)) {
      if (off) {
        off.ctx.clearRect(0, 0, W, H);
        renderSingleNurShotToContext({
          ctx: off.ctx,
          active,
          tSec,
          voiceEnergy,
          displayFont,
          hideHero,
          entrySettleBoost: entrySettle,
        });
      }
      const accentColor = active.lightingMood
        ? LIGHTING_MOOD_GRADES[active.lightingMood]?.accentGlow
        : "#F8D794";
      compositeExtendedCinemaTransition({
        ctx,
        W,
        H,
        transition: active.transition,
        u,
        accentColor,
        nextCanvas: off?.canvas,
        drawPrev: () => {
          renderSingleNurShotToContext({
            ctx,
            active: prevShot,
            tSec: Math.max(prevShot.startSec, prevShot.endSec - 0.002),
            voiceEnergy: voiceEnergy * 0.5,
            displayFont,
            hideHero,
            entrySettleBoost: 0,
          });
        },
        drawNextDirect: () => {
          renderSingleNurShotToContext({
            ctx,
            active,
            tSec,
            voiceEnergy,
            displayFont,
            hideHero,
            entrySettleBoost: entrySettle,
          });
        },
      });
    } else if (off) {
      renderSingleNurShotToContext({
        ctx,
        active: prevShot,
        tSec: Math.max(prevShot.startSec, prevShot.endSec - 0.002),
        voiceEnergy: voiceEnergy * 0.5,
        displayFont,
        hideHero,
        entrySettleBoost: 0,
      });
      off.ctx.clearRect(0, 0, W, H);
      renderSingleNurShotToContext({
        ctx: off.ctx,
        active,
        tSec,
        voiceEnergy,
        displayFont,
        hideHero,
        entrySettleBoost: entrySettle,
      });
      ctx.save();
      ctx.globalAlpha = blend;
      ctx.drawImage(off.canvas, 0, 0);
      ctx.restore();

      // Whisper-subtle warm golden exposure kiss at midpoint of dissolve
      const swell = Math.sin(u * Math.PI);
      if (swell > 0.02) {
        const warmKiss = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, 740);
        warmKiss.addColorStop(0, `rgba(255, 236, 186, ${(swell * 0.09).toFixed(3)})`);
        warmKiss.addColorStop(1, "rgba(255, 236, 186, 0)");
        ctx.fillStyle = warmKiss;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      renderSingleNurShotToContext({
        ctx,
        active,
        tSec,
        voiceEnergy,
        displayFont,
        hideHero,
        entrySettleBoost: entrySettle,
      });
      const swell = Math.sin(u * Math.PI) * 0.11;
      ctx.fillStyle = `rgba(255, 240, 206, ${swell.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    renderSingleNurShotToContext({
      ctx,
      active,
      tSec,
      voiceEnergy,
      displayFont,
      hideHero,
      entrySettleBoost: entrySettle,
    });
  }

  const isDarkScene =
    active.sceneId === "boutique_gift_lounge" ||
    active.sceneId === "rainy_city_umbrella" ||
    /night|dusk|twilight|midnight|star|moon|lantern|candle|obsidian|rain|evening|lounge|ember|velvet_night|amber_vault/i.test(
      active.sceneId,
    );
  applyNurStudioCinemaGrade(ctx, { tSec, voiceEnergy, isDarkScene });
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
      drawBoutiqueGiftLounge(ctx, floorY, tSec);
      break;
    default:
      if (isExtendedNurScene(sceneKind)) {
        drawExtendedNurCinemaScene(ctx, sceneKind, floorY, scrollWorldX, tSec);
      } else {
        drawBoutiqueGiftLounge(ctx, floorY, tSec);
      }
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

  const gGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 72);
  gGlow.addColorStop(0, "rgba(255, 214, 128, 0.34)");
  gGlow.addColorStop(1, "rgba(255, 214, 128, 0)");
  ctx.fillStyle = gGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 72, 0, Math.PI * 2);
  ctx.fill();

  roundedRectPath(ctx, -42, -26, 84, 58, 9);
  const boxGrad = ctx.createLinearGradient(-42, -26, 42, 32);
  boxGrad.addColorStop(0, "#38291E");
  boxGrad.addColorStop(0.55, "#231912");
  boxGrad.addColorStop(1, "#17100B");
  ctx.fillStyle = boxGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#E6BC73";
  ctx.stroke();

  const ribV = ctx.createLinearGradient(-6, -26, 6, -26);
  ribV.addColorStop(0, "#B8893D");
  ribV.addColorStop(0.45, "#FCE1A2");
  ribV.addColorStop(1, "#A6772E");
  ctx.fillStyle = ribV;
  ctx.fillRect(-6, -26, 12, 58);

  const liftY = -clamp01(lidLift01) * 26;
  ctx.save();
  ctx.translate(0, liftY);
  roundedRectPath(ctx, -46, -36, 92, 16, 6);
  ctx.fillStyle = "#3E2D20";
  ctx.fill();
  ctx.strokeStyle = "#E6BC73";
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Satin gold ribbon bow on lid
  ctx.strokeStyle = "#F5D287";
  ctx.fillStyle = "#E6BC73";
  ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.bezierCurveTo(s * 18, -56, s * 28, -38, 0, -34);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, -36, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = "#FFF0C2";
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

