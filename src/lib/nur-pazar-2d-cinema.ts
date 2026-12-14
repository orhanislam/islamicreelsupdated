/**
 * НУР ПАЗАР (nurpazar.com) — FILM-GRADE 2D CARTOON WALK RIG, EVERYDAY WORLDS & COMEDIC VISUAL GAGS
 *
 * Engineered specifically for 1080×1920 @ 60fps commercial story ads:
 *   1. REAL ANIMATED-FILM WALK CYCLE (Richard Williams' Contact → Down → Passing → Up):
 *      - Zero-slip 2-bone Inverse Kinematics stance locking: the planted foot NEVER slides on the floor
 *        (0.0 px moonwalking — world X translation and background tile scrolling are mathematically
 *        derived from the exact planted-foot stride integral!).
 *      - Articulated heel-strike (-19.5° dorsiflexion) → flat weight-absorption Down knee bend →
 *        Passing high swing-knee lift with trailing toe overlap → rolling ball-of-foot push-off (+30°).
 *      - Modest modern hip-length jacket/overshirt + full visible two-bone trousers (distinct dark back leg
 *        & lit front leg) + dynamic secondary coat-tail bounce + opposite-phase forearm lag.
 *   2. 6 VIBRANT CEL-SHADED EVERYDAY STORY ENVIRONMENTS:
 *      - `hallway_mirror_morning`   (Sunlit apartment entryway, mirror, console table, monstera plant)
 *      - `sunny_boulevard_walk`     (Golden-hour city sidewalk, boutique windows, trees, tile-locked parallax)
 *      - `cozy_parquet_living_room` (Warm oak parquet planks, window sunbeams, sofa, sliding vs anti-slip rug)
 *      - `elevator_office_lobby`    (Modern glass/wood office & elevator doors with floor LEDs & comic clouds)
 *      - `park_avenue_breeze`       (Lush green-gold park promenade, wrought-iron bench, drifting leaves)
 *      - `boutique_gift_lounge`     (Warm amber evening lounge, gift table, glowing lamp & twilight window)
 *   3. 100% SALAFI HALAL GUARDRAILS:
 *      - Faceless minimalist head (0 eyes, 0 eyebrows, 0 nose, 0 mouth, 0 ears, 0 separated fingers, 0 women).
 *      - Zero sacred symbols/mosques/calligraphy mixed into commercial advertising.
 */

export type NurCinemaSceneId =
  | "hallway_mirror_morning"
  | "sunny_boulevard_walk"
  | "cozy_parquet_living_room"
  | "elevator_office_lobby"
  | "park_avenue_breeze"
  | "boutique_gift_lounge";

export type NurCinemaActionId =
  | "film_walk_brisk"
  | "spray_puff_cough"
  | "walk_sniff_wrist_question"
  | "rug_slip_whoa"
  | "rug_solid_step_check"
  | "gift_bubbles_eureka"
  | "heavy_pocket_brick_vs_mini"
  | "apply_rollon_golden_aura";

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
  outfitId: NurOutfitPaletteId;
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

// Anatomical proportions (in unscaled character units; scale=1.26 -> ~455px tall hero)
const HEAD_RX = 23.5;
const HEAD_RY = 25.5;
const NECK_LEN = 29.0;
const LOWER_SPINE = 50.0;
const UPPER_SPINE = 54.0;
const THIGH_LEN = 86.0;
const SHIN_LEN = 84.0; // Total leg = 170px
const UPPER_ARM_LEN = 62.0;
const FOREARM_LEN = 58.0;
const SHOE_HEEL_BACK = 11.0;
const SHOE_BALL_FWD = 22.0;
const SHOE_TOE_TIP = 32.0;
const SHOE_SOLE_H = 11.0;

// Exact single-step ground stride in unscaled local coordinates (never exceeds natural leg reach!)
const STEP_STRIDE_LOCAL = 104.0;
const DEFAULT_STEP_HZ = 1.82; // ~109 BPM natural confident film walking cadence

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

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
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
  const jointAngle = baseAngle - bendDir * angleA;

  const mid: Vec2 = {
    x: root.x + Math.cos(jointAngle) * len1,
    y: root.y + Math.sin(jointAngle) * len1,
  };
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
  walkDistanceWorldPx: number;
}

/**
 * Given a foot's ground reference point `groundX` (where flat ball rests on y=0) and `liftY` (>=0 up),
 * computes exact ankle, heel, ball, and toe positions respecting rolling heel-strike & ball push-off pivots!
 */
function buildRollingFootFromGroundContact(
  groundBallX: number,
  liftY: number,
  pitchRad: number,
): SolvedFootState {
  // Flat neutral geometry (when liftY=0, pitchRad=0):
  // ball = (groundBallX, 0), heel = (groundBallX - 33, 0), toe = (groundBallX + 10, 0), ankle = (groundBallX - 22, -11)
  const heelDistFromBall = SHOE_BALL_FWD + SHOE_HEEL_BACK; // 33px behind ball
  const toeDistFromBall = SHOE_TOE_TIP - SHOE_BALL_FWD; // 10px ahead of ball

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
    // heel peels upward around the ball while toes stay flat on the floor when liftY == 0!
    const a = pitchRad; // positive -> heel lifts UP (-y)!
    ball = { x: groundBallX, y: -liftY };
    heel = {
      x: ball.x - Math.cos(a) * heelDistFromBall,
      y: ball.y - Math.sin(a) * heelDistFromBall,
    };
    // Toe stays level on ground during push-off, tilting slightly down only once airborne
    const toeDrop = liftY > 2 ? Math.sin(a * 0.45) * toeDistFromBall : 0;
    toe = {
      x: ball.x + toeDistFromBall,
      y: Math.min(0, ball.y + toeDrop),
    };
  } else {
    // FLAT PLANTED STANCE: 100% flush with y = -liftY
    ball = { x: groundBallX, y: -liftY };
    heel = { x: groundBallX - heelDistFromBall, y: -liftY };
    toe = { x: groundBallX + toeDistFromBall, y: -liftY };
  }

  // Ankle sits SHOE_SOLE_H perpendicular above the heel->ball line, 11px forward from heel
  const ux = (ball.x - heel.x) / Math.max(1e-4, Math.hypot(ball.x - heel.x, ball.y - heel.y));
  const uy = (ball.y - heel.y) / Math.max(1e-4, Math.hypot(ball.x - heel.x, ball.y - heel.y));
  // Upward normal to sole vector (ux, uy) is (uy, -ux)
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

/**
 * Solves a 100% zero-slip Richard Williams 4-pose animated film walk cycle at arbitrary continuous step time `tau`
 * (`tau = tSec * stepHz`, so each integer increment `k -> k+1` is one exact planted step of `STEP_STRIDE_LOCAL`).
 */
export function solveZeroSlipFilmWalkLocal(params: {
  tau: number;
  voiceEnergy?: number;
  carryMode?: "none" | "rollon_glow" | "shopping_bag";
}): {
  pelvisLocalX: number;
  rigLocal: Omit<SolvedCinemaRig, "walkDistanceWorldPx">;
} {
  const tau = Math.max(0, params.tau);
  const k = Math.floor(tau);
  const u = tau - k; // [0..1) progress within current single step
  const frontIsStance = k % 2 === 0;

  // 1. Stance foot is LOCKED to fixed walk-space coordinate `k * S` (0.00px slip!)
  const stanceBallX = k * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  let stancePitch = 0;
  if (u < 0.16) {
    // Contact heel-strike (-0.33 rad) slapping smoothly flat by u=0.16 (Down)
    stancePitch = lerp(-0.33, 0, smoothstep(u / 0.16));
  } else if (u < 0.64) {
    // Rock-solid flat plant through Down & Passing
    stancePitch = 0;
  } else {
    // Smooth heel peel onto ball of foot for Up push-off (+0.50 rad at u=1.0)
    stancePitch = lerp(0, 0.50, smoothstep((u - 0.64) / 0.36));
  }
  const stanceFoot = buildRollingFootFromGroundContact(stanceBallX, 0, stancePitch);

  // 2. Swing foot travels through air from previous step `(k-1)*S` to next step `(k+1)*S`
  const prevBallX = (k - 1) * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  const nextBallX = (k + 1) * STEP_STRIDE_LOCAL + SHOE_BALL_FWD;
  const swingAdvance = smootherstep(u);
  const swingBallX = lerp(prevBallX, nextBallX, swingAdvance);

  // Asymmetric animated-film swing clearance curve: quick knee lift peaking at u=0.45 (32px clearance), smooth extend into heel-strike
  const liftBell = Math.sin(Math.pow(clamp01(u), 0.86) * Math.PI);
  const swingLiftY = Math.pow(Math.max(0, liftBell), 1.15) * 31.0;

  let swingPitch = 0;
  if (u < 0.42) {
    // Toe trails downward after push-off (+0.50 -> +0.26 rad overlap!)
    swingPitch = lerp(0.50, 0.24, smoothstep(u / 0.42));
  } else {
    // Foot swings forward & flexes toes UP into crisp heel-strike (-0.33 rad at u=1.0)
    swingPitch = lerp(0.24, -0.33, smoothstep((u - 0.42) / 0.58));
  }
  const swingFoot = buildRollingFootFromGroundContact(swingBallX, swingLiftY, swingPitch);

  // 3. Pelvis trajectory: smooth horizontal advance + Richard Williams Contact -> Down -> Passing -> Up vertical bounce!
  const pelvisWalkX = (k - 0.46 + u + 0.022 * Math.sin(u * Math.PI * 2)) * STEP_STRIDE_LOCAL;

  // Classic 4-pose vertical hip curve matched to 170px leg + 11px sole (= 181px full extension):
  // u=0.00 (Contact): -170.5 (nearly straight reaching front leg!)
  // u=0.22 (Down cushion): -161.5 (natural weight-absorbing knee flex!)
  // u=0.52 (Passing): -175.5 (tall straight standing leg!)
  // u=0.76 (Up peak): -179.0 (buoyant ball-of-foot push-off!)
  let pelvisY = -170.5;
  if (u < 0.22) {
    pelvisY = lerp(-170.5, -161.5, Math.sin((u / 0.22) * (Math.PI * 0.5)));
  } else if (u < 0.76) {
    pelvisY = lerp(-161.5, -179.0, smoothstep((u - 0.22) / 0.54));
  } else {
    pelvisY = lerp(-179.0, -170.5, smoothstep((u - 0.76) / 0.24));
  }

  const frontFootRaw = frontIsStance ? stanceFoot : swingFoot;
  const backFootRaw = frontIsStance ? swingFoot : stanceFoot;

  // Re-center local coordinates around `pelvisWalkX` so pelvis.x = 0 in character space while walkX carries the exact world motion!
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
  const backHip: Vec2 = { x: pelvis.x - 3.5, y: pelvis.y };
  const frontHip: Vec2 = { x: pelvis.x + 3.5, y: pelvis.y };
  const backLegIK = solveCinemaTwoBoneIK(backHip, backFoot.ankle, THIGH_LEN, SHIN_LEN, 1);
  const frontLegIK = solveCinemaTwoBoneIK(frontHip, frontFoot.ankle, THIGH_LEN, SHIN_LEN, 1);

  // 5. Spine, Chest Counter-Twist & Head Overlap (subtle forward walk lean + phase-lagged nod)
  const stepWave2 = Math.sin((u - 0.18) * Math.PI * 2);
  const lowerSpineAngle = 0.048 + stepWave2 * 0.020;
  const upperSpineAngle = 0.072 + stepWave2 * 0.028;
  const chest: Vec2 = {
    x: pelvis.x + Math.sin(lowerSpineAngle) * LOWER_SPINE,
    y: pelvis.y - Math.cos(lowerSpineAngle) * LOWER_SPINE,
  };
  const shoulder: Vec2 = {
    x: chest.x + Math.sin(upperSpineAngle) * UPPER_SPINE,
    y: chest.y - Math.cos(upperSpineAngle) * UPPER_SPINE,
  };
  const headPitch = 0.02 - Math.sin((u - 0.32) * Math.PI * 2) * 0.035 + (params.voiceEnergy || 0) * 0.025;
  const neckAngle = lerp(upperSpineAngle, headPitch, 0.5);
  const neck: Vec2 = {
    x: shoulder.x + Math.sin(neckAngle) * 11,
    y: shoulder.y - Math.cos(neckAngle) * 11,
  };
  const head: Vec2 = {
    x: shoulder.x + Math.sin(neckAngle) * NECK_LEN,
    y: shoulder.y - Math.cos(neckAngle) * NECK_LEN,
  };

  // 6. Opposite-phase Pendulum Arms with Forearm Follow-Through Lag!
  const fullCyclePhase = ((k % 2) + u) * Math.PI;
  const armWave = -Math.cos(fullCyclePhase - 0.14);
  const forearmLagWave = -Math.cos(fullCyclePhase - 0.46);

  const backShoulder: Vec2 = { x: shoulder.x - 4, y: shoulder.y + 4 };
  const frontShoulder: Vec2 = { x: shoulder.x + 4, y: shoulder.y + 4 };

  const backUpperA = -armWave * 0.44 + 0.04;
  const backForeA = backUpperA + 0.28 + Math.max(0, -forearmLagWave) * 0.34 - forearmLagWave * 0.18;

  let frontUpperA = armWave * 0.46 + 0.04;
  let frontForeA = frontUpperA + 0.30 + Math.max(0, forearmLagWave) * 0.36 + forearmLagWave * 0.18;

  if (params.carryMode === "shopping_bag") {
    frontUpperA = 0.10 + armWave * 0.12;
    frontForeA = 0.24 + forearmLagWave * 0.10;
  } else if (params.carryMode === "rollon_glow") {
    frontUpperA = 0.36 + armWave * 0.10;
    frontForeA = 1.18 + forearmLagWave * 0.12;
  }

  const fkLimb = (orig: Vec2, a1: number, l1: number, a2: number, l2: number) => {
    const mid = { x: orig.x + Math.sin(a1) * l1, y: orig.y + Math.cos(a1) * l1 };
    const end = { x: mid.x + Math.sin(a2) * l2, y: mid.y + Math.cos(a2) * l2 };
    return { mid, end };
  };

  const backArm = fkLimb(backShoulder, backUpperA, UPPER_ARM_LEN, backForeA, FOREARM_LEN);
  const frontArm = fkLimb(frontShoulder, frontUpperA, UPPER_ARM_LEN, frontForeA, FOREARM_LEN);

  // Secondary cloth follow-through on jacket tail
  const coatTailSwing = 0.14 + Math.sin((u - 0.28) * Math.PI * 2) * 0.10;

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
    },
  };
}

/**
 * Solves stationary / physical-comedy acting poses in the same clean anatomical coordinate system.
 */
function solveActingPoseLocal(params: {
  actionId: Exclude<NurCinemaActionId, "film_walk_brisk">;
  localSec: number;
  progress01: number;
  voiceEnergy: number;
}): {
  offsetX: number;
  rigLocal: Omit<SolvedCinemaRig, "walkDistanceWorldPx">;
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
  }) => {
    const pelvis: Vec2 = { x: 0, y: cfg.pelvisY ?? -175 + breath * 1.1 };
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

    const backShoulder: Vec2 = { x: shoulder.x - 4, y: shoulder.y + 4 };
    const frontShoulder: Vec2 = { x: shoulder.x + 4, y: shoulder.y + 4 };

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
      },
    };
  };

  switch (actionId) {
    case "spray_puff_cough": {
      const coughPhase = smoothstep((p - 0.28) / 0.22);
      const wave = Math.sin(t * 14.5) * coughPhase;
      return buildFromTargets({
        offsetX: -coughPhase * 18,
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

    case "walk_sniff_wrist_question": {
      if (p < 0.44) {
        const subTau = (p / 0.44) * 1.65;
        const w = solveZeroSlipFilmWalkLocal({ tau: subTau, voiceEnergy });
        return { offsetX: w.pelvisLocalX, rigLocal: w.rigLocal };
      }
      const settle = smoothstep((p - 0.44) / 0.2);
      const sniffBob = Math.sin((t - 0.8) * 5.2) * 3.5 * settle;
      const walkedDist = 1.65 * STEP_STRIDE_LOCAL;
      return buildFromTargets({
        offsetX: walkedDist,
        pelvisY: -174,
        lowerSpine: lerp(0.05, 0.09, settle),
        upperSpine: lerp(0.08, 0.20, settle),
        headPitch: lerp(0.03, 0.32, settle) + Math.sin(t * 4.0) * 0.04,
        backFootX: -14,
        frontFootX: 28,
        backArmAngles: [-0.14, 0.18],
        frontHandIK: {
          x: lerp(26, 30, settle),
          y: lerp(-176, -270 + sniffBob, settle),
        },
      });
    }

    case "rug_slip_whoa": {
      const slip = smoothstep((p - 0.18) / 0.26);
      const recover = smoothstep((p - 0.68) / 0.24);
      const wobble = Math.sin(t * 13.0) * slip * (1 - recover * 0.7);
      const slideX = slip * 68 - recover * 14;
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
        backArmAngles: [-1.05 - wobble * 0.55, -1.55 - wobble * 0.65],
        frontArmAngles: [1.18 + wobble * 0.55, 1.85 + wobble * 0.65],
        coatSwing: 0.36 * slip,
      });
    }

    case "rug_solid_step_check": {
      const stepOn = smoothstep(p / 0.32);
      const testBounce = Math.sin(clamp01((p - 0.32) / 0.5) * Math.PI * 2) * 5.5 * stepOn;
      return buildFromTargets({
        offsetX: lerp(-36, 12, stepOn),
        pelvisY: -174 + Math.max(0, testBounce),
        lowerSpine: 0.04,
        upperSpine: 0.08,
        headPitch: lerp(0.05, 0.18, stepOn),
        backFootX: -18,
        frontFootX: lerp(12, 34, stepOn),
        backArmAngles: [-0.12, 0.22],
        frontHandIK: { x: 36, y: -232 - testBounce * 0.4 },
      });
    }

    case "gift_bubbles_eureka": {
      const eureka = smoothstep((p - 0.5) / 0.18);
      const scratch = Math.sin(t * 7.5) * (1 - eureka);
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -175 - eureka * 3,
        lowerSpine: lerp(0.02, -0.02, eureka),
        upperSpine: lerp(0.05, -0.04, eureka),
        headPitch: lerp(0.14 + scratch * 0.04, -0.08, eureka),
        backFootX: -10,
        frontFootX: 26,
        backHandIK: eureka > 0.4 ? { x: 42, y: -230 } : { x: -16, y: -170 },
        frontHandIK: eureka > 0.4 ? { x: 48, y: -228 } : { x: 18, y: -286 + scratch * 4 },
      });
    }

    case "heavy_pocket_brick_vs_mini": {
      const swap = smoothstep((p - 0.46) / 0.2);
      const strain = (1 - swap) * (1 + 0.12 * Math.sin(t * 6));
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -174 + strain * 10,
        lowerSpine: lerp(0.22, 0.04, swap),
        upperSpine: lerp(0.34, 0.06, swap),
        headPitch: lerp(0.24, -0.04, swap),
        backFootX: -16,
        frontFootX: 28,
        backArmAngles: [-0.22, 0.12],
        frontHandIK: {
          x: lerp(36, 48, swap),
          y: lerp(-166, -246, swap),
        },
      });
    }

    case "apply_rollon_golden_aura":
    default: {
      if (p >= 0.48) {
        const walkTau = ((p - 0.48) / 0.52) * 1.9;
        const w = solveZeroSlipFilmWalkLocal({
          tau: walkTau,
          voiceEnergy,
          carryMode: "rollon_glow",
        });
        return { offsetX: w.pelvisLocalX, rigLocal: w.rigLocal };
      }
      const glide = Math.sin((p / 0.48) * Math.PI * 2) * 7;
      return buildFromTargets({
        offsetX: 0,
        pelvisY: -175,
        lowerSpine: 0.04,
        upperSpine: 0.10,
        headPitch: 0.17,
        backFootX: -12,
        frontFootX: 26,
        backHandIK: { x: 34, y: -232 },
        frontHandIK: { x: 36 + glide, y: -240 },
      });
    }
  }
}

// ============================================================================
// CEL-SHADED CHARACTER RENDERER (JACKET + FULL TROUSERS + ARTICULATED SHOES)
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
): void {
  // Pass 1: Unified bold ink silhouette
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0 + outlineW, p1, r1 + outlineW);
  appendTaperedCapsule(ctx, p1, r1 + outlineW, p2, r2 + outlineW);
  ctx.fillStyle = INK;
  ctx.fill();

  // Pass 2: Base shadow tone
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillShadow;
  ctx.fill();

  // Pass 3: Key-lit forward cel plane clipped cleanly inside limb
  ctx.save();
  ctx.clip();
  ctx.translate(3.2, -1.6);
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillMain;
  ctx.fill();
  ctx.restore();
}

function drawArticulatedShoe(
  ctx: any,
  foot: SolvedFootState,
  scale: number,
  outlineW: number,
  upperColor: string,
  soleColor: string,
): void {
  const dx = foot.ball.x - foot.heel.x;
  const dy = foot.ball.y - foot.heel.y;
  const angle = Math.atan2(dy, dx);
  const lenHeelToToe = Math.hypot(foot.toe.x - foot.heel.x, foot.toe.y - foot.heel.y);

  ctx.save();
  ctx.translate(foot.heel.x, foot.heel.y);
  ctx.rotate(angle);

  const w = Math.max(26 * scale, lenHeelToToe + 6 * scale);
  const h = 15.5 * scale;
  const soleH = 4.6 * scale;

  // Outer ink contour
  roundedRectPath(ctx, -4 * scale - outlineW, -h - outlineW, w + outlineW * 2, h + outlineW * 2, 7.5 * scale);
  ctx.fillStyle = INK;
  ctx.fill();

  // Upper sneaker/loafer body
  ctx.beginPath();
  ctx.moveTo(-3 * scale, -soleH);
  ctx.lineTo(-2 * scale, -h * 0.88);
  ctx.quadraticCurveTo(w * 0.34, -h * 1.06, w * 0.64, -h * 0.64);
  ctx.quadraticCurveTo(w * 0.96, -h * 0.52, w - 2 * scale, -soleH);
  ctx.closePath();
  ctx.fillStyle = upperColor;
  ctx.fill();
  ctx.lineWidth = outlineW * 0.75;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Clean light rubber/leather sole strip along bottom contact plane
  roundedRectPath(ctx, -3.5 * scale, -soleH, w + 1 * scale, soleH, 2.4 * scale);
  ctx.fillStyle = soleColor;
  ctx.fill();

  ctx.restore();
}

function drawTailoredJacketTorso(
  ctx: any,
  pelvis: Vec2,
  chest: Vec2,
  shoulder: Vec2,
  coatTailSwing: number,
  scale: number,
  outlineW: number,
  palette: OutfitColors,
): void {
  const dx = shoulder.x - pelvis.x;
  const dy = shoulder.y - pelvis.y;
  const spineAngle = Math.atan2(dx, -dy); // 0 = upright, + = leaning right
  const torsoLen = Math.hypot(dx, dy);

  ctx.save();
  ctx.translate(pelvis.x, pelvis.y);
  ctx.rotate(spineAngle);

  const topY = -torsoLen - 4 * scale;
  const botY = 14 * scale; // Hip-length modern jacket hem — keeps 92% of legs completely visible!
  const halfShoulder = 22 * scale;
  const halfHip = 19.5 * scale;
  const tailLag = coatTailSwing * 28 * scale;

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

  // Ink silhouette
  traceJacket(outlineW);
  ctx.fillStyle = INK;
  ctx.fill();

  // Jacket base & directional cel highlight
  traceJacket(0);
  ctx.fillStyle = palette.jacketShadow;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = palette.jacketMain;
  ctx.fillRect(-halfShoulder + 5 * scale, topY - 10 * scale, halfShoulder * 2.1, torsoLen + 35 * scale);

  // Inner crisp shirt V-panel on front chest
  ctx.beginPath();
  ctx.moveTo(2 * scale, topY - 2 * scale);
  ctx.lineTo(halfShoulder * 0.78, topY + 2 * scale);
  ctx.lineTo(halfHip * 0.56, botY + 4 * scale);
  ctx.lineTo(4 * scale, botY + 4 * scale);
  ctx.closePath();
  ctx.fillStyle = palette.shirtInner;
  ctx.fill();

  // Subtle lapel accent stripe
  ctx.beginPath();
  ctx.moveTo(1 * scale, topY);
  ctx.lineTo(6.5 * scale, topY);
  ctx.lineTo(8 * scale, botY + 4 * scale);
  ctx.lineTo(2.5 * scale, botY + 4 * scale);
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
): void {
  // Neck connector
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
    // Neat fitted cel-shaded kufi cap on crown of head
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
  local: Omit<SolvedCinemaRig, "walkDistanceWorldPx">,
  originX: number,
  floorY: number,
  scale: number,
  walkDistWorld: number,
): SolvedCinemaRig {
  const tr = (p: Vec2): Vec2 => ({
    x: originX + p.x * scale,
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

  // Ground contact shadow anchored directly beneath midpoint of feet
  const shadowCx = (rig.backFoot.ball.x + rig.frontFoot.ball.x) * 0.5;
  const footSpan = Math.abs(rig.frontFoot.ball.x - rig.backFoot.ball.x);
  const shadowRx = clamp(46 * scale + footSpan * 0.34, 42 * scale, 96 * scale);
  const floorY = Math.max(rig.backFoot.ball.y, rig.frontFoot.ball.y, rig.backFoot.heel.y, rig.frontFoot.heel.y);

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
  );
  drawRoundedMittenHand(ctx, rig.backHand, scale, ow, pal.headShadow);

  // 2. Back leg + shoe (distinct darker plane so walk crossover is 100% crisp!)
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
  );
  drawArticulatedShoe(ctx, rig.backFoot, scale, ow, pal.shoeBack, pal.shoeSole);

  // 3. Front leg + shoe (bright key-lit plane!)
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
  );
  drawArticulatedShoe(ctx, rig.frontFoot, scale, ow, pal.shoeMain, pal.shoeSole);

  // 4. Tailored modern jacket torso with dynamic coat-tail bounce
  drawTailoredJacketTorso(
    ctx,
    rig.pelvis,
    rig.chest,
    rig.shoulder,
    rig.coatTailSwing,
    scale,
    ow,
    pal,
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

function drawActionPropsAndGags(
  ctx: any,
  shot: NurCinemaShotPlan,
  rig: SolvedCinemaRig,
  localSec: number,
  progress01: number,
  scale: number,
  displayFont: string,
): void {
  const { actionId } = shot;
  ctx.save();

  if (actionId === "spray_puff_cough") {
    // 1. Generic bulky spray bottle in front hand
    const h = rig.frontHand;
    roundedRectPath(ctx, h.x - 8, h.y - 38, 28, 52, 8);
    ctx.fillStyle = "#89B4D8";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = "#D8E6F3";
    ctx.fillRect(h.x + 1, h.y - 50, 10, 12);

    // 2. Unified fluffy two-pass cartoon alcohol cloud puff (zero internal ring lines!)
    const puffAppear = smoothstep((progress01 - 0.12) / 0.16);
    const puffFade = 1 - smoothstep((progress01 - 0.62) / 0.34);
    const puffAlpha = puffAppear * Math.max(0.12, puffFade);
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

    const badgePop = easeOutBack(clamp01((progress01 - 0.44) / 0.2));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 150, 240, 740),
      rig.head.y - 96,
      shot.gagBadgeBg || "💨 Спиртен облак: 3 сек и го няма!",
      "#FFF8EC",
      "#231A14",
      "#D96B43",
      badgePop,
      displayFont,
    );
  } else if (actionId === "walk_sniff_wrist_question") {
    if (progress01 > 0.46) {
      const pop = easeOutBack(clamp01((progress01 - 0.48) / 0.2));
      // Dashed empty "where did the smell go?" lines above wrist
      ctx.strokeStyle = "rgba(95, 110, 130, 0.7)";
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

      // Big comic "?" thought bubble beside head
      const bx = clamp(rig.head.x + 118, 220, 780);
      const by = rig.head.y - 84;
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
          clamp(rig.head.x + 40, 260, 720),
          rig.head.y - 155,
          shot.gagBadgeBg,
          "#1F1914",
          "#FFE0A3",
          "#C59B5F",
          pop,
          displayFont,
        );
      }
    }
  } else if (actionId === "gift_bubbles_eureka") {
    const eureka = smoothstep((progress01 - 0.5) / 0.18);
    if (eureka < 0.85) {
      const bob1 = Math.sin(localSec * 3.8) * 6;
      const bob2 = Math.cos(localSec * 3.4) * 6;
      const alpha = 1 - eureka;
      ctx.save();
      ctx.globalAlpha = alpha;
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
        725,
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
      // Sleek cream & gold Nur Pazar gift box held proudly in hands!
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
      // Gold ribbon cross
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
    const swap = smoothstep((progress01 - 0.46) / 0.2);
    if (swap < 0.6) {
      // Comically oversized heavy 100ml glass brick bottle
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
        clamp(rig.head.x + 115, 250, 740),
        rig.head.y - 84,
        "🧱 Огромен флакон в джоба!",
        "#FFF5F0",
        "#6E2414",
        "#D46548",
        1 - swap,
        displayFont,
      );
    } else {
      // Sleek compact 6ml silver-cap glass Al-Rehab roll-on!
      const hx = rig.frontHand.x + 6;
      const hy = rig.frontHand.y - 18;
      roundedRectPath(ctx, hx - 7, hy - 22, 14, 34, 4);
      ctx.fillStyle = "#F5C97B";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = "#DCE3EC";
      ctx.fillRect(hx - 6, hy - 36, 12, 14);
      ctx.strokeRect(hx - 6, hy - 36, 12, 14);

      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 95, 250, 730),
        rig.head.y - 92,
        shot.gagBadgeBg || "✨ 6 ml Рол-он • Побира се навсякъде!",
        "#1F1914",
        "#FFE0A3",
        "#C59B5F",
        swap,
        displayFont,
      );
    }
  } else if (actionId === "apply_rollon_golden_aura" || actionId === "film_walk_brisk") {
    // Sleek 6ml roll-on + warm golden non-alcoholic musk shimmer motes trailing gently!
    if (actionId === "apply_rollon_golden_aura") {
      const hx = rig.frontHand.x + 4;
      const hy = rig.frontHand.y - 16;
      roundedRectPath(ctx, hx - 6, hy - 18, 12, 28, 4);
      ctx.fillStyle = "#E8B968";
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(hx - 5, hy - 30, 10, 12);
    }

    // Golden warm aroma ribbons floating gracefully behind hero
    for (let i = 0; i < 6; i++) {
      const phase = localSec * 2.1 + i * 1.05;
      const ox = rig.shoulder.x - 35 - ((phase * 34) % 135);
      const oy = rig.shoulder.y - 10 + Math.sin(phase * 1.8 + i) * 34 - i * 8;
      const r = 4.5 + (i % 3) * 2.2;
      ctx.fillStyle = "rgba(238, 192, 108, 0.76)";
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (shot.gagBadgeBg) {
      const pop = easeOutBack(clamp01((progress01 - 0.14) / 0.22));
      drawComicPillBadge(
        ctx,
        clamp(rig.head.x + 60, 260, 720),
        rig.head.y - 96,
        shot.gagBadgeBg,
        "rgba(28, 21, 16, 0.94)",
        "#FFE0A3",
        "#C59B5F",
        pop,
        displayFont,
      );
    }
  } else if (actionId === "rug_slip_whoa") {
    const pop = easeOutBack(clamp01((progress01 - 0.22) / 0.2));
    drawComicPillBadge(
      ctx,
      clamp(rig.head.x + 40, 260, 720),
      rig.head.y - 98,
      shot.gagBadgeBg || "〰️ Обикновено килимче върху ламинат!",
      "#FFF5F0",
      "#7A2414",
      "#D96040",
      pop,
      displayFont,
    );
  } else if (actionId === "rug_solid_step_check") {
    const pop = easeOutBack(clamp01((progress01 - 0.24) / 0.2));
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
// 6 BESPOKE CEL-SHADED EVERYDAY 2D ENVIRONMENTS (WITH TILE-LOCKED PARALLAX)
// ============================================================================

function drawHallwayMirrorMorning(ctx: any, floorY: number, scrollX: number): void {
  // Warm cream plaster apartment wall + sunlit diagonal window beam
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, "#F4E9D8");
  wallGrad.addColorStop(1, "#E5D3B8");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-120, -120, W + 240, floorY + 140);

  // Diagonal morning sunlight beam across wall
  ctx.fillStyle = "rgba(255, 248, 224, 0.38)";
  ctx.beginPath();
  ctx.moveTo(140, 0);
  ctx.lineTo(540, 0);
  ctx.lineTo(820, floorY);
  ctx.lineTo(390, floorY);
  ctx.closePath();
  ctx.fill();

  const px = -scrollX * 0.35;

  // Arched brass-framed hallway mirror
  roundedRectPath(ctx, 210 + px, 640, 230, 410, 115);
  ctx.fillStyle = "#C59B5F";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  roundedRectPath(ctx, 226 + px, 656, 198, 378, 99);
  const mirGrad = ctx.createLinearGradient(226 + px, 656, 424 + px, 1034);
  mirGrad.addColorStop(0, "#D9EAF5");
  mirGrad.addColorStop(0.5, "#F2F8FC");
  mirGrad.addColorStop(1, "#BFD7E8");
  ctx.fillStyle = mirGrad;
  ctx.fill();

  // Entryway oak console table under mirror
  roundedRectPath(ctx, 175 + px, 1110, 300, 32, 8);
  ctx.fillStyle = "#8C5E3C";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = "#6B452A";
  ctx.fillRect(202 + px, 1142, 18, floorY - 1142);
  ctx.fillRect(430 + px, 1142, 18, floorY - 1142);

  // Potted green plant beside console
  roundedRectPath(ctx, 710 + px, floorY - 130, 96, 130, 14);
  ctx.fillStyle = "#C67D53";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3E7A56";
  for (const [lx, ly, lr, ang] of [
    [725, -185, 58, -0.45],
    [762, -210, 66, 0.05],
    [795, -178, 54, 0.5],
  ]) {
    ctx.beginPath();
    ctx.ellipse(lx + px, floorY + ly, 26, lr, ang, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Baseboard + warm travertine floor tiles
  ctx.fillStyle = "#C9B393";
  ctx.fillRect(-120, floorY - 22, W + 240, 22);
  ctx.fillStyle = "#D9C7AC";
  ctx.fillRect(-120, floorY, W + 240, H - floorY + 140);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(W + 120, floorY);
  ctx.stroke();
}

function drawSunnyBoulevardWalk(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  // Golden-hour warm sky
  const sky = ctx.createLinearGradient(0, 0, 0, floorY - 180);
  sky.addColorStop(0, "#7FB5D9");
  sky.addColorStop(0.58, "#C9DFEC");
  sky.addColorStop(1, "#F7E1BE");
  ctx.fillStyle = sky;
  ctx.fillRect(-120, -120, W + 240, floorY + 160);

  // Soft drifting clouds (0.12x parallax — drawn circle-by-circle for seamless fluffy silhouette)
  const cloudScroll = -(cameraWorldX * 0.12 + tSec * 12) % 900;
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

  // Mid-ground European/Bulgarian warm limestone boutique facades & trees (0.48x parallax)
  const bldgPeriod = 520;
  const bldgOffset = -((cameraWorldX * 0.48) % bldgPeriod);
  for (let i = -1; i <= 3; i++) {
    const bx = i * bldgPeriod + bldgOffset;
    const isAlt = Math.abs(i) % 2 === 1;
    ctx.fillStyle = isAlt ? "#E9D6BC" : "#DFC7A7";
    ctx.fillRect(bx + 12, 690, bldgPeriod - 24, floorY - 730);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 12, 690, bldgPeriod - 24, floorY - 730);

    // Upper floor warm balcony window
    roundedRectPath(ctx, bx + 165, 760, 150, 155, 75);
    ctx.fillStyle = "#D4E4EF";
    ctx.fill();
    ctx.stroke();

    // Boutique striped awning + warm glass display window with subtle bottle silhouettes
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

    // Boulevard ornamental tree (unified two-pass cel canopy: zero internal overlap lines!)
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

  // Sidewalk curb & foreground stone pavement LOCKED 1.00x to `cameraWorldX` so planted shoes have 0.0px slip!
  ctx.fillStyle = "#DED4C3";
  ctx.fillRect(-120, floorY - 40, W + 240, 40);
  ctx.fillStyle = "#CFC2AE";
  ctx.fillRect(-120, floorY, W + 240, H - floorY + 140);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(W + 120, floorY);
  ctx.stroke();

  // Perspective pavement tile seams scrolling at exact 1:1 ground speed `cameraWorldX`!
  const tileW = 132;
  const firstTileIdx = Math.floor((cameraWorldX - 240) / tileW);
  ctx.strokeStyle = "rgba(42, 35, 28, 0.34)";
  ctx.lineWidth = 3;
  for (let ti = firstTileIdx; ti <= firstTileIdx + 13; ti++) {
    const seamTopX = ti * tileW - cameraWorldX;
    const seamBotX = seamTopX + (seamTopX - W * 0.5) * 0.28;
    ctx.beginPath();
    ctx.moveTo(seamTopX, floorY);
    ctx.lineTo(seamBotX, floorY + 210);
    ctx.stroke();
  }
}

function drawCozyParquetLivingRoom(
  ctx: any,
  floorY: number,
  shot: NurCinemaShotPlan,
  progress01: number,
): void {
  // Warm living room wall + window frame
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#EFE4D4");
  wall.addColorStop(1, "#DECBB2");
  ctx.fillStyle = wall;
  ctx.fillRect(-120, -120, W + 240, floorY + 160);

  // Sunny window on right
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

  // Cozy cream sofa silhouette on left
  roundedRectPath(ctx, 70, floorY - 250, 390, 190, 28);
  ctx.fillStyle = "#C7B299";
  ctx.fill();
  ctx.stroke();
  roundedRectPath(ctx, 54, floorY - 155, 422, 115, 22);
  ctx.fillStyle = "#DFCCB4";
  ctx.fill();
  ctx.stroke();

  // Glossy oak parquet floor
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, "#BA8856");
  floorGrad.addColorStop(1, "#8F6339");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-120, floorY, W + 240, H - floorY + 140);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(W + 120, floorY);
  ctx.stroke();

  // Parquet plank lines
  ctx.strokeStyle = "rgba(64, 38, 18, 0.28)";
  ctx.lineWidth = 2.2;
  for (let row = 1; row <= 4; row++) {
    const py = floorY + row * 56;
    ctx.beginPath();
    ctx.moveTo(-100, py);
    ctx.lineTo(W + 100, py);
    ctx.stroke();
  }

  // Interactive Rug on the parquet floor!
  const isSlipGag = shot.actionId === "rug_slip_whoa";
  const slipShift = isSlipGag
    ? smoothstep((progress01 - 0.18) / 0.26) * 105
    : 0;
  const rugX = 365 + slipShift;
  const rugY = floorY - 6;
  const rugW = 360;
  const rugH = 34;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(rugX + 26, rugY);
  ctx.lineTo(rugX + rugW - 26, rugY);
  ctx.lineTo(rugX + rugW + 18, rugY + rugH);
  ctx.lineTo(rugX - 18, rugY + rugH);
  ctx.closePath();
  ctx.fillStyle = isSlipGag ? "#8C99A6" : "#EFE3CE";
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = isSlipGag ? INK : "#C59B5F";
  ctx.stroke();

  if (!isSlipGag) {
    ctx.strokeStyle = "#B87C44";
    ctx.lineWidth = 3;
    ctx.strokeRect(rugX + 22, rugY + 8, rugW - 44, rugH - 16);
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
  const px = -cameraWorldX * 0.45;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#DCE4EC");
  wall.addColorStop(1, "#C4D0DC");
  ctx.fillStyle = wall;
  ctx.fillRect(-120, -120, W + 240, floorY + 160);

  // Clean architectural baseboard molding (soft slate instead of harsh pitch black)
  ctx.fillStyle = "#7D8B9B";
  ctx.fillRect(-120, floorY - 36, W + 240, 36);

  // Brushed steel elevator doors + glowing floor indicator
  for (let e = 0; e < 2; e++) {
    const ex = 190 + e * 440 + (px % 440);
    roundedRectPath(ctx, ex, 720, 270, floorY - 720, 8);
    ctx.fillStyle = "#9BA8B8";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = "#B5C2D1";
    ctx.fillRect(ex + 14, 736, 116, floorY - 738);
    ctx.fillRect(ex + 140, 736, 116, floorY - 738);

    // Floor LED header above elevator
    roundedRectPath(ctx, ex + 85, 662, 100, 38, 10);
    ctx.fillStyle = "#18202B";
    ctx.fill();
    ctx.fillStyle = "#F5B95F";
    ctx.beginPath();
    ctx.arc(ex + 135, 681, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Polished terrazzo lobby floor with 1:1 locked tile seams
  ctx.fillStyle = "#E7E2D8";
  ctx.fillRect(-120, floorY, W + 240, H - floorY + 140);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(W + 120, floorY);
  ctx.stroke();

  const tileW = 140;
  const firstIdx = Math.floor((cameraWorldX - 220) / tileW);
  ctx.strokeStyle = "rgba(40, 50, 65, 0.24)";
  ctx.lineWidth = 2.6;
  for (let ti = firstIdx; ti <= firstIdx + 12; ti++) {
    const sx = ti * tileW - cameraWorldX;
    ctx.beginPath();
    ctx.moveTo(sx, floorY);
    ctx.lineTo(sx + (sx - W * 0.5) * 0.25, floorY + 210);
    ctx.stroke();
  }
}

function drawParkAvenueBreeze(ctx: any, floorY: number, cameraWorldX: number, tSec: number): void {
  // Warm golden-green park sky
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#8EC5C0");
  sky.addColorStop(0.55, "#DCEAD6");
  sky.addColorStop(1, "#F7E6C4");
  ctx.fillStyle = sky;
  ctx.fillRect(-120, -120, W + 240, floorY + 160);

  // Soft distant park hills (0.25x parallax)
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

  // Mid-ground trees & park bench (0.55x parallax — unified two-pass cel canopy!)
  const period = 480;
  const midOff = -((cameraWorldX * 0.55) % period);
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

    // Wooden park bench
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

  // Park stone promenade with 1:1 locked cobblestones
  ctx.fillStyle = "#7BA479";
  ctx.fillRect(-120, floorY - 22, W + 240, 22);
  ctx.fillStyle = "#D4C6B0";
  ctx.fillRect(-120, floorY, W + 240, H - floorY + 140);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(W + 120, floorY);
  ctx.stroke();

  const stoneW = 128;
  const firstStone = Math.floor((cameraWorldX - 220) / stoneW);
  ctx.strokeStyle = "rgba(55, 45, 34, 0.30)";
  ctx.lineWidth = 2.8;
  for (let si = firstStone; si <= firstStone + 13; si++) {
    const sx = si * stoneW - cameraWorldX;
    ctx.beginPath();
    ctx.moveTo(sx, floorY);
    ctx.lineTo(sx + (sx - W * 0.5) * 0.26, floorY + 210);
    ctx.stroke();
  }

  // Gentle floating park leaves
  ctx.fillStyle = "#D99B4E";
  for (let l = 0; l < 5; l++) {
    const lx = ((l * 240 - tSec * 55) % (W + 120) + (W + 120)) % (W + 120) - 60;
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
  ctx.fillRect(-120, -120, W + 240, floorY + 160);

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

  roundedRectPath(ctx, 710, 1120, 190, floorY - 1120, 10);
  ctx.fillStyle = "#69462C";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = "#F5D79C";
  ctx.beginPath();
  ctx.moveTo(765, 920);
  ctx.lineTo(835, 920);
  ctx.lineTo(860, 1005);
  ctx.lineTo(740, 1005);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#C59B5F";
  ctx.fillRect(794, 1005, 12, 115);

  ctx.fillStyle = "#593C27";
  ctx.fillRect(-120, floorY, W + 240, H - floorY + 140);
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(W + 120, floorY);
  ctx.stroke();
}

// ============================================================================
// MAIN SHOT RENDERER (60FPS DETERMINISTIC COMPOSITOR)
// ============================================================================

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
  for (const s of shots) {
    if (tSec >= s.startSec && tSec < s.endSec) {
      active = s;
      break;
    }
  }

  const localSec = Math.max(0, tSec - active.startSec);
  const dur = Math.max(0.25, active.endSec - active.startSec);
  const progress01 = clamp01(localSec / dur);

  const floorY = 1495;
  const heroScale = 1.28;

  let rig: SolvedCinemaRig;
  let cameraWorldX = 0;

  if (active.actionId === "film_walk_brisk") {
    const tau = localSec * DEFAULT_STEP_HZ;
    const solved = solveZeroSlipFilmWalkLocal({
      tau,
      voiceEnergy,
      carryMode: active.shotIndex >= 3 ? "rollon_glow" : "none",
    });
    const worldWalkPx = solved.pelvisLocalX * heroScale;
    const screenHeroX = 420 + worldWalkPx * 0.16;
    cameraWorldX = worldWalkPx - (screenHeroX - 420);
    rig = toWorldRig(solved.rigLocal, screenHeroX, floorY, heroScale, worldWalkPx);
  } else {
    const solved = solveActingPoseLocal({
      actionId: active.actionId,
      localSec,
      progress01,
      voiceEnergy,
    });
    const worldOffsetPx = solved.offsetX * heroScale;
    const isTrackingSubWalk =
      active.actionId === "walk_sniff_wrist_question" ||
      active.actionId === "apply_rollon_golden_aura";
    const baseScreenX = active.actionId === "rug_slip_whoa" ? 425 : 465;
    const screenHeroX = isTrackingSubWalk
      ? 375 + worldOffsetPx * 0.42
      : baseScreenX + worldOffsetPx;
    cameraWorldX = isTrackingSubWalk ? worldOffsetPx * 0.58 : 0;
    rig = toWorldRig(solved.rigLocal, screenHeroX, floorY, heroScale, worldOffsetPx);
  }

  const zoom = lerp(active.cameraZoomStart, active.cameraZoomEnd, smoothstep(progress01));
  ctx.save();
  const focusX = W * 0.5;
  const focusY = 1140;
  ctx.translate(focusX, focusY);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);

  switch (active.sceneId) {
    case "hallway_mirror_morning":
      drawHallwayMirrorMorning(ctx, floorY, cameraWorldX);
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
    case "boutique_gift_lounge":
    default:
      drawBoutiqueGiftLounge(ctx, floorY, tSec);
      break;
  }

  if (!hideHero) {
    drawCinemaHeroCharacter(ctx, rig, heroScale, active.outfitId, active.hasKufi);
    drawActionPropsAndGags(ctx, active, rig, localSec, progress01, heroScale, displayFont);
  }

  ctx.restore();

  if (active.shotIndex > 0 && localSec < 0.14) {
    const flash = (1 - localSec / 0.14) * 0.18;
    ctx.fillStyle = `rgba(255, 248, 236, ${flash.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
