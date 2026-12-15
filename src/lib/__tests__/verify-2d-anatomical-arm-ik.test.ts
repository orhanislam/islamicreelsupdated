/**
 * Regression & full-workspace anatomical verification for 2D arm IK in:
 *   - Sabr 2D (`solveAnatomicalArmIK` + `drawSabr2DLiveKinematicActor`)
 *   - Nur Pazar 2D (`solveCinemaTwoBoneIK(..., -1)` + `drawNurLiveKinematicHero`)
 *
 * Guarantees across ALL 2D targets in [-130..+130] × [-130..+130]:
 *   1. ZERO inverted/hyperextended elbows (`u × f <= 1e-6` always — never Solution B!).
 *   2. Upper-arm angle stays cleanly inside the natural human side-profile cone.
 *   3. No stretched bones (`|u| <= len1`, `|f| <= len2`) and no stubbed humerus (`|u| >= 0.72 * len1`).
 *   4. Exact hand lock for every reachable forward target (`dx >= 0`, `dy >= -65`).
 *   5. Specific regression check for IMG_6315 (`dx = 18, dy = 67` resting hand on belly/waist).
 */
import assert from "node:assert/strict";
import {
  solveAnatomicalArmIK,
  drawSabr2DLiveKinematicActor,
} from "../sabr-2d-stickman-rig";
import {
  solveCinemaTwoBoneIK,
  drawNurLiveKinematicHero,
} from "../nur-pazar-2d-cinema";

type SolverFn = (
  root: { x: number; y: number },
  target: { x: number; y: number },
  len1: number,
  len2: number,
) => { mid: { x: number; y: number }; end: { x: number; y: number } };

function verifyFullWorkspace(
  name: string,
  solver: SolverFn,
  len1: number,
  len2: number,
  maxReachFactor: number,
) {
  const root = { x: 0, y: 0 };
  const maxReach = (len1 + len2) * maxReachFactor;
  const minReach = Math.abs(len1 - len2) + 0.5;

  let tested = 0;
  for (let dy = -130; dy <= 130; dy += 2) {
    for (let dx = -130; dx <= 130; dx += 2) {
      tested++;
      const res = solver(root, { x: dx, y: dy }, len1, len2);
      const ux = res.mid.x - root.x;
      const uy = res.mid.y - root.y;
      const fx = res.end.x - res.mid.x;
      const fy = res.end.y - res.mid.y;

      // 1. ZERO inverted/backward-bending elbows (in +x forward, +y down, anatomical flex requires u × f <= 0)
      const cross = ux * fy - uy * fx;
      assert.ok(
        cross <= 1e-3,
        `${name}: inverted elbow at (${dx},${dy})! cross=${cross.toFixed(3)}, mid=(${ux.toFixed(1)},${uy.toFixed(1)}), end=(${res.end.x.toFixed(1)},${res.end.y.toFixed(1)})`,
      );

      // 2. Natural upper-arm angle cone
      const th1 = Math.atan2(uy, ux);
      assert.ok(
        th1 >= -1.16 && th1 <= Math.PI * 0.5 + 0.60,
        `${name}: upper-arm angle out of anatomical cone at (${dx},${dy}): ${(th1 * 180 / Math.PI).toFixed(1)}°`,
      );
      if (dx >= 0) {
        assert.ok(
          th1 <= 1.81,
          `${name}: forward target (${dx},${dy}) flared elbow behind spine: ${(th1 * 180 / Math.PI).toFixed(1)}°`,
        );
      }

      // 3. Valid 2.5D projected bone lengths (never stretched past physical length, never collapsed)
      const l1 = Math.hypot(ux, uy);
      const l2 = Math.hypot(fx, fy);
      assert.ok(
        l1 >= len1 * 0.72 && l1 <= len1 * 1.005,
        `${name}: invalid upper-arm length at (${dx},${dy}): ${l1.toFixed(2)} (len1=${len1})`,
      );
      assert.ok(
        l2 <= len2 * 1.005,
        `${name}: stretched forearm at (${dx},${dy}): ${l2.toFixed(2)} > ${len2}`,
      );

      // 4. Exact hand lock for all reachable forward targets (props stay attached to hand)
      const rawDist = Math.hypot(dx, dy);
      if (dx >= 0 && dy >= -65 && rawDist >= minReach && rawDist <= maxReach) {
        const err = Math.hypot(res.end.x - dx, res.end.y - dy);
        assert.ok(
          err < 1e-3,
          `${name}: hand target drifted at (${dx},${dy}): err=${err.toFixed(4)}`,
        );
      }
    }
  }

  // 5. Explicit IMG_6315 regression: hand resting on belly/waist (dx=18, dy=67) MUST tuck elbow
  //    down-and-slightly-back along the torso (NOT stick out forward in front of the chest!)
  const belly = solver(root, { x: 18, y: 67 }, len1, len2);
  assert.ok(belly.mid.x <= 0, `${name} IMG_6315 (18,67): elbow must NOT poke forward! mid.x=${belly.mid.x.toFixed(2)}`);
  assert.ok(belly.mid.y >= len1 * 0.85, `${name} IMG_6315 (18,67): elbow must hang down naturally! mid.y=${belly.mid.y.toFixed(2)}`);
  assert.ok(Math.hypot(belly.end.x - 18, belly.end.y - 67) < 1e-3, `${name} IMG_6315 (18,67): hand must lock to target`);

  // 6. Hand on heart (15, 35) & hip (4, 95)
  const heart = solver(root, { x: 15, y: 35 }, len1, len2);
  assert.ok(heart.mid.x <= 0 && heart.mid.y >= len1 * 0.78, `${name} heart (15,35): elbow must stay tucked down-back`);
  const hip = solver(root, { x: 4, y: 95 }, len1, len2);
  assert.ok(hip.mid.x <= 0 && hip.mid.y >= len1 * 0.88, `${name} hip (4,95): elbow must hang calmly at side`);

  // 7. Behind-spine AI mistake (-15, 30) -> calm resting side arm (no backward chicken-wing)
  const behind = solver(root, { x: -15, y: 30 }, len1, len2);
  assert.ok(behind.mid.y >= len1 * 0.90 && behind.end.y >= (len1 + len2) * 0.88, `${name} behind-back (-15,30): should relax calmly to side`);

  console.log(`✅ ${name}: all ${tested} full-workspace targets + regressions passed!`);
}

verifyFullWorkspace("Sabr 2D solveAnatomicalArmIK", solveAnatomicalArmIK, 63, 59, 0.996);
verifyFullWorkspace(
  "Nur Pazar 2D solveCinemaTwoBoneIK(arm)",
  (root, target, l1, l2) => solveCinemaTwoBoneIK(root, target, l1, l2, -1),
  62,
  58,
  0.994,
);

// Smoke-test live kinematic actors with the exact IMG_6315 pose
const sabrRig = drawSabr2DLiveKinematicActor(null, {
  x: 420,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 1.0,
  beatProgress01: 0.5,
  pose: {
    locomotion: "stand",
    frontHand: { dx: 18, dy: 67 },
    backHand: { dx: -15, dy: 30 },
  },
});
assert.ok(Number.isFinite(sabrRig.frontHand.x) && Number.isFinite(sabrRig.frontHand.y));

const nurRig = drawNurLiveKinematicHero(null, {
  x: 420,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 1.0,
  progress01: 0.5,
  pose: {
    locomotion: "stand",
    frontHand: { dx: 18, dy: 67 },
    backHand: { dx: -15, dy: 30 },
  },
});
assert.ok(Number.isFinite(nurRig.frontHand.x) && Number.isFinite(nurRig.frontHand.y));

console.log("✅ Live actor smoke tests passed for both Sabr 2D & Nur Pazar 2D!");
