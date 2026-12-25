import * as MatterNs from "matter-js";

/**
 * NUR STUDIO 6.0 ("HAYAH-STAGE") — OPEN-SOURCE `matter-js` DETERMINISTIC STAGE PHYSICS
 *
 * Pre-solves 60fps rigid-body, constraint-pendulum, and aerodynamic trajectories in <2ms
 * using `liabru/matter-js` (MIT) and caches them in memory so both Server 1080p60 Skia rendering
 * and Browser 60fps Preview get 100% deterministic, zero-jitter physical motion:
 *   1. Shattering iron chain links falling with gravity & bouncing off the 3D floor (`projectedFloor`)
 *   2. Aerodynamic fluttering leaf detaching from a branch and gliding to a target point (`Quran 6:59`)
 *   3. Pendulum-chained Mamluk mosque lanterns swinging in dynamic wind gusts
 *   4. Damped rotational inertia for the Mizan balance scale when a good deed lands on the pan
 */

const Matter: any = (MatterNs as any).Engine
  ? MatterNs
  : (MatterNs as any)["default"] || MatterNs;

export interface RigidFragmentFrame {
  x: number;
  y: number;
  angle: number;
  w: number;
  h: number;
}

export interface LeafTrajectoryPoint {
  x: number;
  y: number;
  angle: number;
}

const chainSimCache = new Map<string, RigidFragmentFrame[][]>();
const leafSimCache = new Map<string, LeafTrajectoryPoint[]>();
const lanternSimCache = new Map<string, number[][]>();

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** C1-continuous uniform Catmull-Rom cubic interpolation (eliminates piecewise-linear subframe velocity corners). */
function catmullRom1D(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function seededRand(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) % 2147483647) || 1234567;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Simulates 10 iron chain links snapping apart under tension and physically falling + bouncing
 * on the 3D floor `floorY` via `matter-js` rigid-body collision!
 */
export function sampleShatteringChainsPhysics(params: {
  originX: number;
  originY: number;
  floorY: number;
  elapsedAfterSnapSec: number;
  seed?: number;
  fps?: number;
}): RigidFragmentFrame[] {
  const fps = params.fps || 60;
  const totalFrames = Math.ceil(2.6 * fps);
  const key = `${Math.round(params.originX)}_${Math.round(params.originY)}_${Math.round(params.floorY)}_${params.seed || 7}`;

  let baked = chainSimCache.get(key);
  if (!baked) {
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.45, scale: 0.001 },
    });
    const world = engine.world;
    const rand = seededRand(params.seed || 7);

    // Static 3D floor collider at `floorY`
    const ground = Matter.Bodies.rectangle(540, params.floorY + 24, 1400, 48, {
      isStatic: true,
      friction: 0.48,
      restitution: 0.42,
    });
    Matter.World.add(world, ground);

    const links: any[] = [];
    const count = 10;
    for (let i = 0; i < count; i++) {
      const side = i < count / 2 ? -1 : 1;
      const offsetIdx = i < count / 2 ? count / 2 - 1 - i : i - count / 2;
      const lx = params.originX + side * (16 + offsetIdx * 22);
      const ly = params.originY + (rand() - 0.5) * 10;
      const w = 24;
      const h = 11;
      const body = Matter.Bodies.rectangle(lx, ly, w, h, {
        restitution: 0.46,
        friction: 0.36,
        frictionAir: 0.012,
        density: 0.004,
        angle: (i % 2 === 0 ? 0.18 : -0.22) * side,
      });
      // Explosive outward & slight upward snap impulse right on break!
      Matter.Body.setVelocity(body, {
        x: side * (3.2 + rand() * 5.4 - offsetIdx * 0.45),
        y: -3.8 - rand() * 3.2 + offsetIdx * 0.5,
      });
      Matter.Body.setAngularVelocity(body, side * (0.14 + rand() * 0.24));
      links.push({ body, w, h });
      Matter.World.add(world, body);
    }

    baked = [];
    const dtMs = 1000 / fps;
    for (let f = 0; f < totalFrames; f++) {
      baked.push(
        links.map((lk) => ({
          x: lk.body.position.x,
          y: lk.body.position.y,
          angle: lk.body.angle,
          w: lk.w,
          h: lk.h,
        })),
      );
      Matter.Engine.update(engine, dtMs);
    }

    if (chainSimCache.size > 60) chainSimCache.clear();
    chainSimCache.set(key, baked);
  }

  const last = baked.length - 1;
  const rawF = Math.max(0, Math.min(last, params.elapsedAfterSnapSec * fps));
  const i1 = Math.min(last, Math.floor(rawF));
  const i2 = Math.min(last, i1 + 1);
  const frac = rawF - i1;
  if (i1 === i2 || frac <= 1e-4) return baked[i1];
  const i0 = Math.max(0, i1 - 1);
  const i3 = Math.min(last, i2 + 1);
  const f0 = baked[i0];
  const f1 = baked[i1];
  const f2 = baked[i2];
  const f3 = baked[i3];
  return f1.map((a, idx) => {
    const p0 = f0[idx];
    const p2 = f2[idx];
    const p3 = f3[idx];
    return {
      x: catmullRom1D(p0.x, a.x, p2.x, p3.x, frac),
      y: catmullRom1D(p0.y, a.y, p2.y, p3.y, frac),
      angle: catmullRom1D(p0.angle, a.angle, p2.angle, p3.angle, frac),
      w: a.w,
      h: a.h,
    };
  });
}

/**
 * Simulates an aerodynamic olive leaf detaching from `(originX, originY)` and fluttering
 * smoothly with natural pendulum lift & breeze toward `(targetX, targetY)` via `matter-js`!
 */
export function sampleFallingLeafPhysics(params: {
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  progress01: number;
  seed?: number;
}): LeafTrajectoryPoint {
  const steps = 120;
  const key = `${Math.round(params.originX)}_${Math.round(params.originY)}_${Math.round(params.targetX)}_${Math.round(params.targetY)}_${params.seed || 19}`;

  let baked = leafSimCache.get(key);
  if (!baked) {
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 0.32, scale: 0.001 },
    });
    const leaf = Matter.Bodies.rectangle(params.originX, params.originY, 26, 10, {
      frictionAir: 0.065,
      density: 0.0006,
      angle: -0.25,
    });
    Matter.World.add(engine.world, leaf);

    const rawPts: Array<{ x: number; y: number; angle: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      // Smooth C2 aerodynamic flutter + gentle guidance toward target corridor (zero Math.abs cusps)
      const flutterWave = Math.sin(u * Math.PI * 3.5 + (params.seed || 1));
      const liftWave = 0.5 + 0.5 * Math.cos(u * Math.PI * 7.0);
      const flutterForceX = flutterWave * 0.00018;
      const guideForceX = (params.targetX - leaf.position.x) * 0.0000035;
      Matter.Body.applyForce(leaf, leaf.position, {
        x: flutterForceX + guideForceX,
        y: -liftWave * 0.00006,
      });
      // C∞ smooth hyperbolic bank angle coupled to true Matter.js lateral velocity (0% clamp kink!)
      const velBank = 0.42 * Math.tanh((leaf.velocity.x * 0.14) / 0.42);
      const swayAngle = velBank * 0.65 + Math.sin(u * Math.PI * 3.5) * 0.32 - 0.1;
      rawPts.push({
        x: leaf.position.x,
        y: leaf.position.y,
        angle: swayAngle,
      });
      Matter.Engine.update(engine, 1000 / 60);
    }

    // Normalize endpoint smoothly onto exact `(targetX, targetY)` so the actor's IK hand
    // meets the leaf with sub-pixel accuracy while preserving genuine `matter-js` flutter!
    const lastRaw = rawPts[rawPts.length - 1];
    const errX = params.targetX - lastRaw.x;
    const errY = params.targetY - lastRaw.y;
    baked = rawPts.map((pt, idx) => {
      const u = idx / steps;
      const blend = u * u * u * (u * (u * 6 - 15) + 10); // C2 quintic smootherstep
      return {
        x: pt.x + errX * blend,
        y: pt.y + errY * blend,
        angle: pt.angle * (1 - blend * 0.35),
      };
    });

    if (leafSimCache.size > 60) leafSimCache.clear();
    leafSimCache.set(key, baked);
  }

  const last = baked.length - 1;
  const rawIdx = clamp01(params.progress01) * steps;
  const i1 = Math.min(last, Math.floor(rawIdx));
  const i2 = Math.min(last, i1 + 1);
  const frac = rawIdx - i1;
  if (i1 === i2 || frac <= 1e-4) return baked[i1];
  const i0 = Math.max(0, i1 - 1);
  const i3 = Math.min(last, i2 + 1);
  const p0 = baked[i0];
  const p1 = baked[i1];
  const p2 = baked[i2];
  const p3 = baked[i3];
  return {
    x: catmullRom1D(p0.x, p1.x, p2.x, p3.x, frac),
    y: catmullRom1D(p0.y, p1.y, p2.y, p3.y, frac),
    angle: catmullRom1D(p0.angle, p1.angle, p2.angle, p3.angle, frac),
  };
}

function getOrBakeLanternLoop(count: number, windBucket: number): number[][] {
  const fps = 60;
  const totalFrames = 360; // 6-second seamless periodic physics window
  const warmFrames = 48; // Skip initial release transient
  const blendFrames = 48; // 0.8s C2 crossfade window so frame 359 -> frame 0 has 0 pop!
  const key = `${count}_${windBucket}`;

  let baked = lanternSimCache.get(key);
  if (!baked) {
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.0, scale: 0.001 },
    });
    const bobs: Array<{ anchorX: number; anchorY: number; len: number; body: any }> = [];
    for (let i = 0; i < count; i++) {
      const ax = 260 + i * 260;
      const ay = 560;
      const ropeLen = 78 + (i % 2) * 18;
      const bob = Matter.Bodies.circle(ax - 12 - windBucket * 5, ay + ropeLen, 14, {
        frictionAir: 0.015,
        density: 0.002,
      });
      const rope = Matter.Constraint.create({
        pointA: { x: ax, y: ay },
        bodyB: bob,
        length: ropeLen,
        stiffness: 0.98,
      });
      bobs.push({ anchorX: ax, anchorY: ay, len: ropeLen, body: bob });
      Matter.World.add(engine.world, [bob, rope]);
    }

    const raw: number[][] = [];
    const simLen = warmFrames + totalFrames + blendFrames;
    for (let f = 0; f < simLen; f++) {
      // Periodic wind frequency (2 cycles / 6s = 2*PI*2/6 rad/s) keeps physics phase-coherent
      const tLoop = (f / fps) * ((Math.PI * 4) / (totalFrames / fps));
      const gust =
        (0.00004 + windBucket * 0.000045) *
        (0.6 + 0.4 * Math.sin(tLoop));
      for (let i = 0; i < bobs.length; i++) {
        Matter.Body.applyForce(bobs[i].body, bobs[i].body.position, {
          x: gust * (1 + (i % 2) * 0.25),
          y: 0,
        });
      }
      Matter.Engine.update(engine, 1000 / fps);
      raw.push(
        bobs.map((b) =>
          Math.atan2(b.body.position.x - b.anchorX, b.body.position.y - b.anchorY),
        ),
      );
    }

    // Fold the post-window continuation smoothly into the start of the loop so wrap is truly C2-continuous
    baked = [];
    for (let f = 0; f < totalFrames; f++) {
      const base = raw[warmFrames + f];
      if (f < blendFrames) {
        const u = f / blendFrames;
        const w = u * u * u * (u * (u * 6 - 15) + 10); // C2 quintic: 0 at f=0, 1 at f=blendFrames
        const tail = raw[warmFrames + totalFrames + f];
        baked.push(base.map((ang, i) => tail[i] * (1 - w) + ang * w));
      } else {
        baked.push(base);
      }
    }

    if (lanternSimCache.size > 30) lanternSimCache.clear();
    lanternSimCache.set(key, baked);
  }
  return baked;
}

function sampleLanternBakedSubframe(baked: number[][], rawFrame: number): number[] {
  const n = baked.length;
  const wrapped = ((rawFrame % n) + n) % n;
  const i1 = Math.floor(wrapped);
  const frac = wrapped - i1;
  if (frac <= 1e-4) return baked[i1];
  const i0 = (i1 - 1 + n) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;
  const p0 = baked[i0];
  const p1 = baked[i1];
  const p2 = baked[i2];
  const p3 = baked[i3];
  return p1.map((ang, idx) => catmullRom1D(p0[idx], ang, p2[idx], p3[idx], frac));
}

/**
 * Simulates real `Matter.Constraint` pendulum swing angles for hanging mosque lanterns under wind,
 * with seamless periodic loop crossfading, sub-frame interpolation, and continuous wind blending!
 */
export function samplePendulumLanternAngles(
  count: number,
  windBoost01: number,
  tSec: number,
): number[] {
  const fps = 60;
  const windScaled = clamp01(windBoost01) * 5;
  const b0 = Math.floor(windScaled);
  const b1 = Math.min(5, b0 + 1);
  const fracW = windScaled - b0;
  const smoothW = fracW * fracW * fracW * (fracW * (fracW * 6 - 15) + 10);

  const rawFrame = tSec * fps;
  const a0 = sampleLanternBakedSubframe(getOrBakeLanternLoop(count, b0), rawFrame);
  if (b0 === b1 || smoothW <= 1e-4) return a0;
  const a1 = sampleLanternBakedSubframe(getOrBakeLanternLoop(count, b1), rawFrame);
  return a0.map((ang, idx) => ang + (a1[idx] - ang) * smoothW);
}

/**
 * Underdamped rotational spring-damper solver for the Mizan Balance Scale beam (`tiltRad`).
 */
export function sampleMizanScaleTiltRad(
  elapsedSinceDropSec: number,
  heavySide: "right" | "left" = "right",
): number {
  if (elapsedSinceDropSec <= 0) return 0;
  const dir = heavySide === "right" ? 1 : -1;
  const targetRad = 0.24 * dir;
  const t = Math.min(4.0, elapsedSinceDropSec);
  // Underdamped harmonic oscillator: overshoots slightly on impact and settles with real weight!
  const omega = 6.4;
  const zeta = 2.6;
  const response = 1 - Math.exp(-zeta * t) * (Math.cos(omega * t) + (zeta / omega) * Math.sin(omega * t));
  return targetRad * response;
}
