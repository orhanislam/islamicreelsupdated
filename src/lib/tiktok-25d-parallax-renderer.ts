import * as culori from "culori";
import { gsap } from "gsap";
import Matter from "matter-js";
import { createNoise2D } from "simplex-noise";
import { svgPathProperties } from "svg-path-properties";
import type {
  TikTokCinemaBeat,
  TikTokCinemaPlan,
  TikTokCinemaSceneId,
  TikTokSilhouettePose,
} from "./tiktok-islamic-cinema-director";
import {
  renderSabrSafiChoreography,
  type ActorChoreographyId,
} from "./sabr-stories-character-rig";
import {
  drawAmbientAtmosphere,
  getCachedSkyBackdrop,
  setAtmosphereCanvasFactory,
} from "./noor-atmosphere-engine";
import { cueEnvelope } from "./noor-cue-engine";
import { isNoor90SetPiece, renderNoorSetPiece } from "./noor-set-pieces";
import { planShotFraming } from "./noor-shot-grammar";
import {
  pickTransitionKind,
  renderShotTransition,
  resolveNoorTransitionDurationSec,
} from "./noor-transitions";
import {
  drawBreakingGoldChainRing,
  drawCrackingGoldSpeechBubble,
  drawNumberedOrbsArc,
  drawSabrGrandIlluminatedArchway,
  drawSabrMeltingCandleAndSapling,
  drawSabrMoonlitPrayerRoom,
  drawSabrSafarCarAndWetRoad,
  drawSabrWarmMasjidInterior,
  drawSafiPainterlyMistFloor,
  drawSafiVelvetAtmosphereAndSpotlight,
  drawSpiralSinToGoldRibbon,
  drawWarningStepsInBeam,
} from "./safideen-luxury-shaders";

/**
 * LIVE TIKTOK ISLAMIC ANIMATION 7.0 — 6-LAYER 2.5D PARALLAX STUDIO RENDERER
 *
 * Native 1080x1920 Full HD @ 60fps procedural cinema renderer ($0.00 video cost).
 * Combines:
 *   - `culori` perceptual OKLCH sky & atmospheric haze gradients
 *   - `simplex-noise` FBM clouds, mountain ridges, sea waves, battle smoke, flames & waving cloth
 *   - `gsap` scrubbed timelines (`tl.progress(p)`) for smooth camera moves, 3D book page curls & reveals
 *   - `matter-js` rigid-body physics for battle arrows shattering on a shield & snapping iron chains
 *   - `svg-path-properties` for precision Bezier curves & ornate Islamic architectural details
 *
 * Every beat renders as ONE unified illustration world where background, light source, horizon,
 * floor reflection, weather, and foreground action share the exact same perspective and palette.
 */

const W = 1080;
const H = 1920;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** C2 quintic smootherstep: zero velocity & zero acceleration at endpoints for silky 60fps transitions. */
function smoother01(v: number): number {
  const x = clamp01(v);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOISE_2D = createNoise2D(mulberry32(0x51a7f91d));

function fbm2D(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * NOISE_2D(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

const rendererHexMemo = new Map<string, string>();

function hexAlpha(hex: string, alpha: number): string {
  const a = clamp01(alpha);
  const key = `${hex}|${a.toFixed(3)}`;
  const cached = rendererHexMemo.get(key);
  if (cached) return cached;
  let out = `rgba(245, 199, 107, ${a.toFixed(3)})`;
  try {
    const c = culori.rgb(hex);
    if (c) {
      const r = Math.round(clamp01(c.r) * 255);
      const g = Math.round(clamp01(c.g) * 255);
      const b = Math.round(clamp01(c.b) * 255);
      out = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    }
  } catch {
    // fallback
  }
  if (rendererHexMemo.size >= 512) rendererHexMemo.clear();
  rendererHexMemo.set(key, out);
  return out;
}

const rendererOklchMemo = new Map<string, string>();

function oklchMix(hexA: string, hexB: string, t: number): string {
  const tc = clamp01(t);
  const key = `${hexA}|${hexB}|${tc.toFixed(3)}`;
  const cached = rendererOklchMemo.get(key);
  if (cached) return cached;
  let out = hexA;
  try {
    const fn = culori.interpolate([hexA, hexB], "oklch");
    out = culori.formatHex(fn(tc)) || hexA;
  } catch {
    // fallback
  }
  if (rendererOklchMemo.size >= 512) rendererOklchMemo.clear();
  rendererOklchMemo.set(key, out);
  return out;
}

// ============================================================================
// DETERMINISTIC MATTER-JS PHYSICS CACHES (Battle Arrows + Shattering Chains)
// ============================================================================

interface BattleArrowSample {
  arrows: Array<{
    x: number;
    y: number;
    angle: number;
    broken: boolean;
    alpha: number;
  }>;
  sparks: Array<{ x: number; y: number; r: number; alpha: number }>;
  impactPulse: number;
}

const BATTLE_PHYSICS_FRAMES = 300;
let cachedBattleSamples: BattleArrowSample[] | null = null;

export function getBattlePhysicsSample(progress01: number): BattleArrowSample {
  if (!cachedBattleSamples) {
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 0.42 } });
    // Angled invisible shield collider at center-right (x=635, y=955)
    const shieldBody = Matter.Bodies.rectangle(635, 955, 42, 240, {
      isStatic: true,
      angle: -0.22,
      restitution: 0.82,
      friction: 0.05,
    });
    const groundBody = Matter.Bodies.rectangle(540, 1225, 1400, 40, {
      isStatic: true,
      restitution: 0.35,
    });
    Matter.Composite.add(engine.world, [shieldBody, groundBody]);

    const arrowStates = Array.from({ length: 24 }, (_, idx) => {
      const launchFrame = idx * 10 + (idx % 3) * 2;
      const startX = -40 - (idx % 4) * 45;
      const startY = 500 + (idx % 5) * 48;
      const body = Matter.Bodies.rectangle(startX, startY, 74, 6, {
        restitution: 0.78,
        frictionAir: 0.003,
        density: 0.002,
      });
      return {
        body,
        launched: false,
        broken: false,
        brokenFrame: -1,
        launchFrame,
        vx: 17.5 + (idx % 3) * 1.5,
        vy: 3.2 + (idx % 4) * 0.55,
      };
    });

    const sparks: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      r: number;
    }> = [];
    const rng = mulberry32(0x77b411e);

    cachedBattleSamples = [];
    let impactPulse = 0;

    for (let f = 0; f < BATTLE_PHYSICS_FRAMES; f++) {
      for (const st of arrowStates) {
        if (!st.launched && f >= st.launchFrame) {
          st.launched = true;
          Matter.Composite.add(engine.world, st.body);
          Matter.Body.setVelocity(st.body, { x: st.vx, y: st.vy });
          Matter.Body.setAngle(st.body, Math.atan2(st.vy, st.vx));
        }
        if (st.launched && !st.broken) {
          const dx = st.body.position.x - 625;
          const dy = st.body.position.y - 955;
          if (Math.abs(dx) < 42 && Math.abs(dy) < 125 && st.body.velocity.x > 4) {
            st.broken = true;
            st.brokenFrame = f;
            impactPulse = 1.0;
            Matter.Body.setVelocity(st.body, {
              x: -4.5 - rng() * 5.5,
              y: -5.5 + (rng() - 0.35) * 9,
            });
            Matter.Body.setAngularVelocity(st.body, (rng() - 0.5) * 0.45);
            for (let s = 0; s < 9; s++) {
              const ang = Math.PI * (0.65 + rng() * 0.95);
              const spd = 4 + rng() * 11;
              sparks.push({
                x: 615,
                y: st.body.position.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 3.5,
                life: 0,
                maxLife: 24 + Math.floor(rng() * 22),
                r: 2.2 + rng() * 3.4,
              });
            }
          } else {
            Matter.Body.setAngle(
              st.body,
              Math.atan2(st.body.velocity.y, st.body.velocity.x),
            );
          }
        }
      }

      Matter.Engine.update(engine, 1000 / 60);
      impactPulse *= 0.88;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.24;
        sp.vx *= 0.97;
        sp.life++;
        if (sp.life >= sp.maxLife) sparks.splice(i, 1);
      }

      cachedBattleSamples.push({
        arrows: arrowStates
          .filter((a) => a.launched)
          .map((a) => ({
            x: a.body.position.x,
            y: a.body.position.y,
            angle: a.body.angle,
            broken: a.broken,
            alpha: a.broken
              ? clamp01(1 - (f - a.brokenFrame) / 48)
              : 1,
          })),
        sparks: sparks.map((s) => ({
          x: s.x,
          y: s.y,
          r: s.r,
          alpha: clamp01(1 - s.life / s.maxLife),
        })),
        impactPulse,
      });
    }
  }

  const f = clamp01(progress01) * (BATTLE_PHYSICS_FRAMES - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(BATTLE_PHYSICS_FRAMES - 1, i0 + 1);
  const a = f - i0;
  if (a <= 1e-4 || i0 === i1) return cachedBattleSamples[i0];

  const s0 = cachedBattleSamples[i0];
  const s1 = cachedBattleSamples[i1];
  const arrowCount = Math.max(s0.arrows.length, s1.arrows.length);
  const arrows: BattleArrowSample["arrows"] = [];
  for (let k = 0; k < arrowCount; k++) {
    const a0 = s0.arrows[k];
    const a1 = s1.arrows[k];
    if (a0 && a1) {
      arrows.push({
        x: a0.x + (a1.x - a0.x) * a,
        y: a0.y + (a1.y - a0.y) * a,
        angle: a0.angle + (a1.angle - a0.angle) * a,
        broken: a0.broken,
        alpha: a0.alpha + (a1.alpha - a0.alpha) * a,
      });
    } else if (a1) {
      arrows.push(a1);
    } else if (a0) {
      arrows.push(a0);
    }
  }

  const sparks =
    s0.sparks.length === s1.sparks.length
      ? s0.sparks.map((sp0, k) => {
          const sp1 = s1.sparks[k];
          return {
            x: sp0.x + (sp1.x - sp0.x) * a,
            y: sp0.y + (sp1.y - sp0.y) * a,
            r: sp0.r + (sp1.r - sp0.r) * a,
            alpha: sp0.alpha + (sp1.alpha - sp0.alpha) * a,
          };
        })
      : s0.sparks;

  return {
    arrows,
    sparks,
    impactPulse: s0.impactPulse + (s1.impactPulse - s0.impactPulse) * a,
  };
}

interface ChainLinkSample {
  links: Array<{ x: number; y: number; angle: number }>;
  burst: number;
}

let cachedChainSamples: ChainLinkSample[] | null = null;

function getChainBreakSample(progress01: number): ChainLinkSample {
  if (!cachedChainSamples) {
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 0.72 } });
    const floor = Matter.Bodies.rectangle(540, 1215, 1200, 44, {
      isStatic: true,
      restitution: 0.34,
      friction: 0.78,
    });
    const leftWall = Matter.Bodies.rectangle(92, 900, 40, 900, {
      isStatic: true,
      restitution: 0.32,
    });
    const rightWall = Matter.Bodies.rectangle(988, 900, 40, 900, {
      isStatic: true,
      restitution: 0.32,
    });
    Matter.Composite.add(engine.world, [floor, leftWall, rightWall]);

    const links = Array.from({ length: 11 }, (_, i) => {
      const x = 220 + i * 64;
      const y = 900 + Math.sin((i / 10) * Math.PI) * 18;
      return Matter.Bodies.rectangle(x, y, 54, 26, {
        restitution: 0.36,
        friction: 0.78,
        frictionAir: 0.025,
      });
    });
    Matter.Composite.add(engine.world, links);

    const rng = mulberry32(0x99123a);
    cachedChainSamples = [];
    const totalF = 300;
    const snapFrame = 46;
    const initialPos = links.map((b) => ({ x: b.position.x, y: b.position.y }));

    for (let f = 0; f < totalF; f++) {
      if (f === snapFrame) {
        links.forEach((b, idx) => {
          const dir = idx < 5 ? -1 : idx > 5 ? 1 : 0;
          const distFromCenter = Math.abs(idx - 5);
          const speedScale = 0.55 + (1 - distFromCenter / 5) * 0.7;
          Matter.Body.setVelocity(b, {
            x: dir * (2.6 + rng() * 4.2) * speedScale + (rng() - 0.5) * 2.2,
            y: (-5.0 - rng() * 5.2) * speedScale,
          });
          Matter.Body.setAngularVelocity(b, (rng() - 0.5) * 0.32);
        });
      }
      if (f >= snapFrame) {
        Matter.Engine.update(engine, 1000 / 60);
      }
      const burst =
        f < snapFrame ? 0 : clamp01(1 - (f - snapFrame) / 48);
      cachedChainSamples.push({
        links: links.map((b, idx) => ({
          x:
            f < snapFrame
              ? initialPos[idx].x + Math.sin(f * 0.8 + idx) * (f / snapFrame) * 3.5
              : b.position.x,
          y: f < snapFrame ? initialPos[idx].y : b.position.y,
          angle: f < snapFrame ? Math.sin(f * 0.7 + idx) * 0.06 : b.angle,
        })),
        burst,
      });
    }
  }

  const f = clamp01(progress01) * (cachedChainSamples.length - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(cachedChainSamples.length - 1, i0 + 1);
  const a = f - i0;
  if (a <= 1e-4 || i0 === i1) return cachedChainSamples[i0];
  const s0 = cachedChainSamples[i0];
  const s1 = cachedChainSamples[i1];
  return {
    links: s0.links.map((l0, k) => {
      const l1 = s1.links[k];
      return {
        x: l0.x + (l1.x - l0.x) * a,
        y: l0.y + (l1.y - l0.y) * a,
        angle: l0.angle + (l1.angle - l0.angle) * a,
      };
    }),
    burst: s0.burst + (s1.burst - s0.burst) * a,
  };
}

// ============================================================================
// GSAP CAMERA & ACTION SCRUBBER
// ============================================================================

interface ScrubbedRigState {
  camZoom: number;
  camPanX: number;
  camPanY: number;
  reveal01: number;
  pageTurn01: number;
  rayStrength: number;
}

function evaluateGsapRig(beat: TikTokCinemaBeat, p: number): ScrubbedRigState {
  const state: ScrubbedRigState = {
    camZoom: 1.0,
    camPanX: 0,
    camPanY: 0,
    reveal01: 0,
    pageTurn01: 0,
    rayStrength: 0.55,
  };

  const tl = gsap.timeline({ paused: true });
  switch (beat.camera) {
    case "cinematic_push_in":
      tl.fromTo(
        state,
        { camZoom: 1.0, camPanX: -14, camPanY: 10 },
        { camZoom: 1.085, camPanX: 14, camPanY: -12, duration: 1, ease: "power3.inOut" },
        0,
      );
      break;
    case "parallax_pan_right":
      tl.fromTo(
        state,
        { camZoom: 1.04, camPanX: -42, camPanY: 0 },
        { camZoom: 1.06, camPanX: 42, camPanY: -8, duration: 1, ease: "power3.inOut" },
        0,
      );
      break;
    case "parallax_pan_left":
      tl.fromTo(
        state,
        { camZoom: 1.04, camPanX: 42, camPanY: 0 },
        { camZoom: 1.06, camPanX: -42, camPanY: -8, duration: 1, ease: "power3.inOut" },
        0,
      );
      break;
    case "crane_ascend_hope":
      tl.fromTo(
        state,
        { camZoom: 1.02, camPanX: 0, camPanY: 36 },
        { camZoom: 1.075, camPanX: 0, camPanY: -28, duration: 1, ease: "power3.inOut" },
        0,
      );
      break;
    case "dramatic_pull_back":
      tl.fromTo(
        state,
        { camZoom: 1.1, camPanX: 10, camPanY: -14 },
        { camZoom: 1.0, camPanX: -10, camPanY: 8, duration: 1, ease: "power3.inOut" },
        0,
      );
      break;
    case "epic_impact_track":
      tl.fromTo(
        state,
        { camZoom: 1.01, camPanX: -28, camPanY: 6 },
        { camZoom: 1.09, camPanX: 22, camPanY: -10, duration: 1, ease: "power3.inOut" },
        0,
      );
      break;
  }

  tl.fromTo(
    state,
    { reveal01: 0, rayStrength: 0.35 },
    { reveal01: 1, rayStrength: 1.0, duration: 0.85, ease: "power3.out" },
    0,
  );
  tl.fromTo(
    state,
    { pageTurn01: 0 },
    { pageTurn01: 1, duration: 1, ease: "none" },
    0,
  );

  tl.progress(clamp01(p));
  return state;
}

// ============================================================================
// SHARED ATMOSPHERIC & ARCHITECTURAL DRAWING PRIMITIVES
// ============================================================================

function drawOklchSkyAndCelestial(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  rig: ScrubbedRigState,
  voiceEnergy: number,
) {
  const pal = beat.palette;
  const hy = beat.horizonY;
  const staticH = Math.max(400, Math.round(hy + 80));

  const buildSkyGrad = (targetCtx: any) => {
    const sg = targetCtx.createLinearGradient(0, 0, 0, staticH);
    sg.addColorStop(0, pal.skyZenith);
    sg.addColorStop(0.32, oklchMix(pal.skyZenith, pal.skyMid, 0.55));
    sg.addColorStop(0.66, pal.skyMid);
    sg.addColorStop(0.88, oklchMix(pal.skyMid, pal.skyHorizon, 0.62));
    sg.addColorStop(1, pal.skyHorizon);
    return sg;
  };

  const paintStatic = (targetCtx: any, padX: number) => {
    targetCtx.save();
    targetCtx.translate(padX, 0);

    // 1. 5-stop perceptual OKLCH sky base
    targetCtx.fillStyle = buildSkyGrad(targetCtx);
    targetCtx.fillRect(-padX, 0, W + padX * 2, staticH);

    // Deterministic per-scene PRNG for static sky painting
    let seedAcc = 0x51a9c3;
    for (let k = 0; k < beat.sceneId.length; k++) {
      seedAcc = (Math.imul(seedAcc, 31) + beat.sceneId.charCodeAt(k)) | 0;
    }
    const rng = mulberry32(seedAcc >>> 0);

    // 2. Painterly sky bands (22 elongated subtle gouache washes, lighter near horizon)
    for (let b = 0; b < 22; b++) {
      const bx = -padX * 0.5 + rng() * (W + padX);
      const y01 = rng();
      const by = 45 + y01 * Math.max(200, hy - 80);
      const bRad = 180 + rng() * 190;
      const bandCol =
        y01 > 0.55
          ? oklchMix(pal.skyHorizon, pal.specularHighlight, 0.22)
          : oklchMix(pal.skyZenith, pal.skyMid, 0.5);
      const bAlpha = 0.04 + rng() * 0.05;

      targetCtx.save();
      targetCtx.translate(bx, by);
      targetCtx.scale(1, 0.22);
      const bg = targetCtx.createRadialGradient(0, 0, 10, 0, 0, bRad);
      bg.addColorStop(0, hexAlpha(bandCol, bAlpha));
      bg.addColorStop(1, "rgba(0,0,0,0)");
      targetCtx.fillStyle = bg;
      targetCtx.beginPath();
      targetCtx.arc(0, 0, bRad, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    // 3. Soft horizon luminous atmosphere band (`hy - 240 .. hy + 40`)
    const hzGlow = targetCtx.createLinearGradient(0, hy - 240, 0, hy + 40);
    hzGlow.addColorStop(0, "rgba(0,0,0,0)");
    hzGlow.addColorStop(0.55, hexAlpha(pal.celestialGlow, 0.16));
    hzGlow.addColorStop(1, "rgba(0,0,0,0)");
    targetCtx.fillStyle = hzGlow;
    targetCtx.fillRect(-padX, hy - 240, W + padX * 2, 280);

    // 4. Soft feathered high-altitude cirrus cloud veils biased toward light source side (zero wireframe strokes!)
    const lightAnchorX = beat.lightSource.x01 * W;
    for (let w = 0; w < 8; w++) {
      const wx = lightAnchorX + (rng() - 0.5) * 760;
      const wy = 95 + rng() * Math.max(180, hy - 350);
      const wRx = 115 + rng() * 145;
      const wRy = 14 + rng() * 18;
      const wRot = (rng() - 0.5) * 0.12;
      const wA = 0.045 + rng() * 0.05;
      targetCtx.save();
      targetCtx.translate(wx, wy);
      targetCtx.rotate(wRot);
      targetCtx.scale(wRx / wRy, 1);
      const wg = targetCtx.createRadialGradient(0, 0, wRy * 0.12, 0, 0, wRy);
      wg.addColorStop(0, hexAlpha(pal.specularHighlight, wA));
      wg.addColorStop(0.55, hexAlpha(pal.celestialGlow, wA * 0.45));
      wg.addColorStop(1, "rgba(0,0,0,0)");
      targetCtx.fillStyle = wg;
      targetCtx.beginPath();
      targetCtx.arc(0, 0, wRy, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    // 5. Very-far 4th atmospheric ridge layer (`baseY = hy - 300`, amp 90, freq 0.0016)
    const far4BaseY = hy - 300;
    const far4Col = oklchMix(pal.farHorizon, pal.skyHorizon, 0.6);
    targetCtx.beginPath();
    targetCtx.moveTo(-padX, hy + 60);
    for (let x = -padX; x <= W + padX; x += 24) {
      const n = 0.5 + 0.5 * fbm2D(x * 0.0016 + 11.4, 3.7, 3);
      targetCtx.lineTo(x, far4BaseY - n * 90);
    }
    targetCtx.lineTo(W + padX, hy + 60);
    targetCtx.closePath();
    targetCtx.fillStyle = far4Col;
    targetCtx.fill();

    // Foot mist melting 4th ridge seamlessly into horizon sky
    const footMist = targetCtx.createLinearGradient(0, far4BaseY - 40, 0, hy + 40);
    footMist.addColorStop(0, "rgba(0,0,0,0)");
    footMist.addColorStop(1, hexAlpha(pal.skyHorizon, 0.48));
    targetCtx.fillStyle = footMist;
    targetCtx.fillRect(-padX, far4BaseY - 40, W + padX * 2, hy - far4BaseY + 80);

    targetCtx.restore();
  };

  const cached = getCachedSkyBackdrop(beat, paintStatic);
  if (cached) {
    ctx.drawImage(cached, -96 - rig.camPanX * 0.1, 0);
    if (staticH < H) {
      ctx.fillStyle = pal.skyHorizon;
      ctx.fillRect(0, staticH - 2, W, H - staticH + 2);
    }
  } else {
    paintStatic(ctx, 0);
  }

  // Subtle starfield on night / twilight / cosmos worlds
  const isStarry =
    beat.weather === "starry_shimmer" ||
    beat.sceneId === "scene_night_masjid_tahajjud" ||
    beat.sceneId === "scene_starry_courtyard_dua" ||
    beat.sceneId === "scene_celestial_cosmos_ayat" ||
    beat.sceneId === "scene_serene_lake_reflection";

  if (isStarry) {
    ctx.save();
    for (let i = 0; i < 68; i++) {
      const sx = ((i * 173 + 41) % 1040) + 20 - rig.camPanX * 0.06;
      const sy = ((i * 127 + 29) % Math.max(300, beat.horizonY - 260)) + 40;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * (1.8 + (i % 4) * 0.7) + i));
      const sr = i % 9 === 0 ? 2.3 : 1.25;
      ctx.fillStyle = hexAlpha(pal.celestialCore, tw * 0.82);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Unified Celestial Light Source (tight bounded halo fillRect for fast Skia pass!)
  const lx = beat.lightSource.x01 * W - rig.camPanX * 0.08;
  const ly = beat.lightSource.y01 * H - rig.camPanY * 0.08;
  const glowR = (285 + voiceEnergy * 55) * beat.lightSource.intensity;

  const gx0 = Math.max(0, Math.floor(lx - glowR));
  const gy0 = Math.max(0, Math.floor(ly - glowR));
  const gx1 = Math.min(W, Math.ceil(lx + glowR));
  const gy1 = Math.min(H, Math.ceil(ly + glowR));
  if (gx1 > gx0 && gy1 > gy0) {
    const halo = ctx.createRadialGradient(lx, ly, 12, lx, ly, glowR);
    halo.addColorStop(0, hexAlpha(pal.celestialCore, 0.92));
    halo.addColorStop(0.18, hexAlpha(pal.celestialGlow, 0.52));
    halo.addColorStop(0.55, hexAlpha(pal.skyHorizon, 0.22));
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  }

  // Crisp true-vector analytical crescent moon on night scenes (ZERO destination-out sky holes or flat patch artifacts!)
  if (
    beat.sceneId === "scene_night_masjid_tahajjud" ||
    beat.sceneId === "scene_starry_courtyard_dua" ||
    beat.sceneId === "scene_serene_lake_reflection"
  ) {
    drawTrueVectorCrescent(ctx, lx, ly, 44, 18, -10, 39, pal.celestialCore, pal.celestialGlow, 28);
  } else if (
    beat.sceneId === "scene_mountain_fajr_sunrise" ||
    beat.sceneId === "scene_desert_dunes_footsteps" ||
    beat.sceneId === "scene_celestial_cosmos_ayat"
  ) {
    ctx.save();
    const sunDisc = ctx.createRadialGradient(lx, ly, 4, lx, ly, 66);
    sunDisc.addColorStop(0, pal.celestialCore);
    sunDisc.addColorStop(0.7, hexAlpha(pal.celestialGlow, 0.85));
    sunDisc.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sunDisc;
    ctx.beginPath();
    ctx.arc(lx, ly, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Draws a mathematically exact 2-arc vector crescent moon with zero opaque cutout circle
 * or `destination-out` hole over the surrounding atmospheric halo.
 */
function drawTrueVectorCrescent(
  ctx: any,
  cx: number,
  cy: number,
  rOuter: number,
  dx: number,
  dy: number,
  rInner: number,
  fillColor: string,
  glowColor?: string,
  glowBlur = 0,
) {
  const d = Math.hypot(dx, dy);
  if (d <= Math.abs(rOuter - rInner) + 0.5 || d >= rOuter + rInner - 0.5) {
    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const a = (rOuter * rOuter - rInner * rInner + d * d) / (2 * d);
  const theta = Math.atan2(dy, dx);
  const alphaOut = Math.acos(Math.max(-1, Math.min(1, a / rOuter)));
  const outStart = theta + alphaOut;
  const outEnd = theta - alphaOut + Math.PI * 2;
  const p1x = cx + Math.cos(outStart) * rOuter;
  const p1y = cy + Math.sin(outStart) * rOuter;
  const p2x = cx + Math.cos(theta - alphaOut) * rOuter;
  const p2y = cy + Math.sin(theta - alphaOut) * rOuter;
  const ix = cx + dx;
  const iy = cy + dy;
  const inStart = Math.atan2(p2y - iy, p2x - ix);
  const inEnd = Math.atan2(p1y - iy, p1x - ix);

  ctx.save();
  ctx.fillStyle = fillColor;
  if (glowColor && glowBlur > 0) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = glowBlur;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, outStart, outEnd, false);
  ctx.arc(ix, iy, rInner, inStart, inEnd, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Multi-layer C2 Gaussian-feathered volumetric light cone (screen blend, zero hard triangle edges).
 */
function drawFeatheredVolumetricCone(
  ctx: any,
  topX: number,
  topY: number,
  topHalfW: number,
  botX: number,
  botY: number,
  botHalfW: number,
  coreColor: string,
  midColor: string,
  peakAlpha = 0.24,
  layers = 10,
) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < layers; i++) {
    const f = layers > 1 ? i / (layers - 1) : 0;
    const spread = 0.28 + f * 0.92;
    const falloff = Math.pow(1 - f, 1.55);
    const layerAlpha = (peakAlpha * (0.24 + 0.76 * falloff)) / (layers * 0.34);
    const g = ctx.createLinearGradient(topX, topY, botX, botY);
    g.addColorStop(0, hexAlpha(coreColor, Math.min(0.85, layerAlpha * 1.45)));
    g.addColorStop(0.32, hexAlpha(midColor, Math.min(0.7, layerAlpha * 0.92)));
    g.addColorStop(0.76, hexAlpha(midColor, Math.min(0.5, layerAlpha * 0.34)));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(topX - topHalfW * spread, topY);
    ctx.lineTo(topX + topHalfW * spread, topY);
    ctx.lineTo(botX + botHalfW * spread, botY);
    ctx.lineTo(botX - botHalfW * spread, botY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSimplexClouds(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  rig: ScrubbedRigState,
  density = 0.65,
  partingGapAtLight: boolean | number = false,
) {
  const pal = beat.palette;
  const lx = beat.lightSource.x01 * W;
  const ly = beat.lightSource.y01 * H;
  const partingStrength =
    typeof partingGapAtLight === "number" ? clamp01(partingGapAtLight) : partingGapAtLight ? 1 : 0;
  const cloudSpan = W + 860;
  ctx.save();
  for (let layer = 0; layer < 3; layer++) {
    const baseY = 185 + layer * 135;
    const speed = (12 + layer * 9) * tSec;
    const parX = rig.camPanX * (0.1 + layer * 0.07);
    const cloudFill =
      layer === 0
        ? oklchMix(pal.skyMid, pal.specularHighlight, 0.16)
        : layer === 1
          ? oklchMix(pal.skyMid, pal.farHorizon, 0.55)
          : oklchMix(pal.farHorizon, pal.nearArchitecture, 0.5);

    const cloudSpan = W + 860;
    for (let i = -1; i < 9; i++) {
      const uX = ((((i * 204 + speed + layer * 65 - parX) % cloudSpan) + cloudSpan) % cloudSpan) / cloudSpan;
      const cx = uX * cloudSpan - 430;
      const edgeFade = smoother01(uX / 0.14) * smoother01((1 - uX) / 0.14);
      const n = fbm2D(i * 0.7 + layer * 3.1, tSec * 0.05, 3);
      const cy = baseY + n * 44;
      let gapScale = 1;
      if (partingStrength > 0.001) {
        const dist = Math.hypot(cx - lx, (cy - ly) * 1.35);
        const targetGap = smoother01((dist - 95 * rig.reveal01) / 210);
        gapScale = 1 + (targetGap - 1) * partingStrength;
      }
      const effScale = gapScale * edgeFade;
      if (effScale < 0.005) continue;

      const rad = (145 + (Math.abs(i) % 3) * 48) * density * (0.65 + 0.35 * gapScale);
      // Soft feathered volumetric cloud puffs (zero hard oval seams, zero edge wrap pop!)
      const puff = ctx.createRadialGradient(cx, cy - rad * 0.18, rad * 0.08, cx, cy, rad);
      puff.addColorStop(0, hexAlpha(oklchMix(cloudFill, pal.specularHighlight, 0.22), 0.62 * effScale));
      puff.addColorStop(0.52, hexAlpha(cloudFill, 0.45 * effScale));
      puff.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = puff;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1.55, 0.58);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawParallaxRidges(
  ctx: any,
  beat: TikTokCinemaBeat,
  rig: ScrubbedRigState,
  opts: {
    mode: "mountains" | "dunes" | "canyon" | "mosque_skyline" | "ocean_swells";
    seedOffset?: number;
  },
  tSec = 0,
) {
  const pal = beat.palette;
  const seed = opts.seedOffset || 0;
  const layers =
    opts.mode === "ocean_swells"
      ? [
          { par: 0.14, yOff: -68, amp: 24, freq: 0.0036, col: pal.farHorizon, haze: 0.42 },
          { par: 0.28, yOff: -34, amp: 30, freq: 0.0046, col: pal.midPlane, haze: 0.24 },
          { par: 0.46, yOff: -8, amp: 34, freq: 0.0058, col: pal.nearArchitecture, haze: 0.08 },
        ]
      : [
          { par: 0.16, yOff: -230, amp: 125, freq: 0.0022, col: pal.farHorizon, haze: 0.38 },
          { par: 0.34, yOff: -125, amp: 95, freq: 0.0031, col: pal.midPlane, haze: 0.2 },
          { par: 0.56, yOff: -38, amp: 64, freq: 0.0042, col: pal.nearArchitecture, haze: 0.06 },
        ];

  const lx = beat.lightSource.x01 * W;
  const sampleRidgeHeight = (x: number, pan: number, L: (typeof layers)[0], idx: number) => {
    const sampleX = (x + pan) * L.freq + idx * 7.3 + seed;
    if (opts.mode === "ocean_swells") {
      const wavePhase = tSec * (0.48 + idx * 0.22);
      const swell =
        0.52 +
        0.34 * Math.sin(sampleX * 1.9 + wavePhase) +
        0.22 * Math.sin(sampleX * 3.4 - wavePhase * 1.3 + idx * 1.8) +
        0.18 * NOISE_2D(sampleX * 1.2, wavePhase * 0.35 + idx * 2.1);
      return Math.max(0.05, swell) * L.amp;
    }
    if (opts.mode === "dunes") {
      const s = Math.sin(sampleX * 1.6) * 0.6 + NOISE_2D(sampleX, idx * 2.1) * 0.4;
      return Math.abs(s) * L.amp * 0.85;
    }
    if (opts.mode === "canyon") {
      const sideFactor = Math.pow(Math.abs((x - W * 0.5) / (W * 0.55)), 1.5);
      return sideFactor * L.amp * 1.9 + fbm2D(sampleX * 1.5, idx * 4.2, 3) * 52;
    }
    return (0.5 + 0.5 * fbm2D(sampleX, idx * 5.1 + 1.7, 4)) * L.amp * 1.45;
  };

  layers.forEach((L, idx) => {
    const pan = rig.camPanX * L.par;
    const baseY = beat.horizonY + L.yOff - rig.camPanY * L.par * 0.4;
    ctx.save();
    const pts: Array<{ x: number; y: number }> = [];
    let minY = baseY;
    for (let x = -40; x <= W + 40; x += 20) {
      const py = baseY - sampleRidgeHeight(x, pan, L, idx);
      if (py < minY) minY = py;
      pts.push({ x, y: py });
    }

    const traceSmoothRidgeCrest = () => {
      if (pts.length === 0) return;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
    };

    ctx.beginPath();
    ctx.moveTo(-40, beat.horizonY + 40);
    ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) * 0.5;
      const my = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.lineTo(W + 40, beat.horizonY + 40);
    ctx.closePath();

    const fillGrad = ctx.createLinearGradient(0, baseY - L.amp * 1.5, 0, beat.horizonY + 30);
    fillGrad.addColorStop(0, oklchMix(L.col, pal.specularHighlight, idx === 0 ? 0.14 : 0.08));
    fillGrad.addColorStop(1, L.col);
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Directional light/shadow face shading for midground & foreground ridges (`idx 1 & 2`)
    if (idx === 1 || idx === 2) {
      ctx.save();
      ctx.clip();
      const lx01 = clamp01(lx / W);
      const faceGrad = ctx.createLinearGradient(0, 0, W, 0);
      if (lx01 <= 0.12) {
        faceGrad.addColorStop(0, hexAlpha(pal.specularHighlight, 0.1));
        faceGrad.addColorStop(0.45, "rgba(0,0,0,0)");
        faceGrad.addColorStop(1, hexAlpha(pal.vignetteDark, 0.18));
      } else if (lx01 >= 0.88) {
        faceGrad.addColorStop(0, hexAlpha(pal.vignetteDark, 0.18));
        faceGrad.addColorStop(0.55, "rgba(0,0,0,0)");
        faceGrad.addColorStop(1, hexAlpha(pal.specularHighlight, 0.1));
      } else {
        faceGrad.addColorStop(0, hexAlpha(pal.vignetteDark, 0.16));
        faceGrad.addColorStop(lx01, hexAlpha(pal.specularHighlight, 0.1));
        faceGrad.addColorStop(1, hexAlpha(pal.vignetteDark, 0.16));
      }
      ctx.fillStyle = faceGrad;
      ctx.fillRect(-40, minY - 12, W + 80, beat.horizonY + 55 - (minY - 12));
      ctx.restore();
    }

    // Subtle directional atmospheric crest rim highlight weighted toward lightX (soft glow, never a harsh wireframe outline!)
    const crestGrad = ctx.createLinearGradient(Math.max(0, lx - 360), 0, Math.min(W, lx + 360), 0);
    crestGrad.addColorStop(0, hexAlpha(pal.specularHighlight, 0.01));
    crestGrad.addColorStop(0.5, hexAlpha(pal.specularHighlight, Math.max(0.05, 0.14 - idx * 0.03)));
    crestGrad.addColorStop(1, hexAlpha(pal.specularHighlight, 0.01));
    ctx.beginPath();
    traceSmoothRidgeCrest();
    ctx.strokeStyle = crestGrad;
    ctx.lineWidth = idx === 2 ? 1.4 : 1.1;
    ctx.stroke();

    // Near-layer crest silhouettes (`idx === 2`): multi-tiered cypress/pine trees, rock spires, palms, or dune highlight
    if (idx === 2) {
      const silCol = oklchMix(L.col, pal.vignetteDark, 0.14);
      const prng = mulberry32(Math.round((seed + 13.7) * 997));
      ctx.fillStyle = silCol;
      ctx.strokeStyle = silCol;

      if (opts.mode === "ocean_swells") {
        // Distant storm-tossed whitecap sheen along rolling open-sea swells (zero land trees in the ocean!)
        ctx.beginPath();
        traceSmoothRidgeCrest();
        ctx.strokeStyle = hexAlpha("#E0F2FE", 0.22);
        ctx.lineWidth = 2.0;
        ctx.stroke();
      } else if (opts.mode === "dunes") {
        ctx.beginPath();
        traceSmoothRidgeCrest();
        ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.20);
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (opts.mode === "canyon") {
        for (let k = 0; k < 8; k++) {
          const sx = 65 + k * 135 + (prng() - 0.5) * 48 - pan * 0.08;
          const sy = baseY - sampleRidgeHeight(sx, pan, L, idx) + 4;
          const rw = 26 + prng() * 28;
          const rh = 24 + prng() * 34;
          ctx.beginPath();
          ctx.moveTo(sx - rw * 0.5, sy + 6);
          ctx.lineTo(sx - rw * 0.22, sy - rh);
          ctx.lineTo(sx + rw * 0.18, sy - rh * 0.72);
          ctx.lineTo(sx + rw * 0.5, sy + 6);
          ctx.closePath();
          ctx.fill();
        }
      } else if (opts.mode === "mosque_skyline") {
        const palmXs = [145, 310, 770, 935];
        for (let pIdx = 0; pIdx < palmXs.length; pIdx++) {
          const px = palmXs[pIdx] + (prng() - 0.5) * 32 - pan * 0.08;
          const py = baseY - sampleRidgeHeight(px, pan, L, idx) + 6;
          const sway = Math.sin(tSec * 1.1 + pIdx * 1.7) * 0.05;
          const th = 56 + prng() * 18;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(sway);
          ctx.fillRect(-3.5, -th, 7, th);
          for (let f = 0; f < 5; f++) {
            const ang = -Math.PI * 0.85 + (f / 4) * Math.PI * 0.7;
            ctx.beginPath();
            ctx.moveTo(0, -th);
            ctx.quadraticCurveTo(
              Math.cos(ang) * 18,
              -th - 10 + Math.sin(ang) * 8,
              Math.cos(ang) * 30,
              -th + 10 + Math.abs(f - 2) * 3,
            );
            ctx.lineWidth = 3.2;
            ctx.stroke();
          }
          ctx.restore();
        }
      } else {
        // Mountains: organic sculpted multi-tiered pine & slender Mediterranean cypress silhouettes (zero flat triangles!)
        for (let k = 0; k < 15; k++) {
          const tx = 36 + k * 70 + (prng() - 0.5) * 28 - pan * 0.08;
          const ty = baseY - sampleRidgeHeight(tx, pan, L, idx) + 5;
          const th = 30 + prng() * 38;
          const tw = 11 + prng() * 9;
          const isCypress = k % 3 === 0;
          const sway = Math.sin(tSec * 1.05 + k * 1.37) * 0.025;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(sway);
          // Tapered trunk anchored cleanly into ridge slope
          ctx.fillRect(-tw * 0.14, -th * 0.24, tw * 0.28, th * 0.30);
          if (isCypress) {
            // Sculpted slender cypress flame silhouette
            ctx.beginPath();
            ctx.moveTo(0, -th);
            ctx.bezierCurveTo(tw * 0.42, -th * 0.72, tw * 0.68, -th * 0.34, tw * 0.34, -th * 0.12);
            ctx.quadraticCurveTo(0, -th * 0.04, -tw * 0.34, -th * 0.12);
            ctx.bezierCurveTo(-tw * 0.68, -th * 0.34, -tw * 0.42, -th * 0.72, 0, -th);
            ctx.closePath();
            ctx.fill();
          } else {
            // 3-tier organic drooping pine boughs
            for (let tier = 0; tier < 3; tier++) {
              const tTop = -th * (1 - tier * 0.22);
              const tBot = -th * (0.52 - tier * 0.21);
              const halfW = tw * (0.48 + tier * 0.28);
              ctx.beginPath();
              ctx.moveTo(0, tTop);
              ctx.quadraticCurveTo(halfW * 0.45, (tTop + tBot) * 0.5 + 2, halfW, tBot);
              ctx.quadraticCurveTo(0, tBot - 4, -halfW, tBot);
              ctx.quadraticCurveTo(-halfW * 0.45, (tTop + tBot) * 0.5 + 2, 0, tTop);
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }
    }

    // Distant mosque domes & minarets on `mosque_skyline` midground
    if (opts.mode === "mosque_skyline" && idx === 1) {
      const mCx = W * 0.5 - pan * 0.8;
      const mBaseY = baseY - 28;
      ctx.fillStyle = L.col;
      // Central dome
      ctx.beginPath();
      ctx.arc(mCx, mBaseY, 92, Math.PI, 0);
      ctx.fill();
      // Side domes
      ctx.beginPath();
      ctx.arc(mCx - 115, mBaseY + 18, 52, Math.PI, 0);
      ctx.arc(mCx + 115, mBaseY + 18, 52, Math.PI, 0);
      ctx.fill();
      // Twin slender minarets
      for (const dir of [-1, 1]) {
        const mx = mCx + dir * 205;
        ctx.fillRect(mx - 10, mBaseY - 175, 20, 195);
        ctx.beginPath();
        ctx.moveTo(mx - 13, mBaseY - 175);
        ctx.lineTo(mx, mBaseY - 222);
        ctx.lineTo(mx + 13, mBaseY - 175);
        ctx.closePath();
        ctx.fill();
        // Warm illuminated minaret balcony window
        ctx.fillStyle = hexAlpha(pal.accentWarm, 0.78);
        ctx.fillRect(mx - 4, mBaseY - 145, 8, 16);
        ctx.fillStyle = L.col;
      }
      // Warm arched windows in main dome base
      ctx.fillStyle = hexAlpha(pal.accentWarm, 0.72);
      for (let w = -2; w <= 2; w++) {
        ctx.beginPath();
        ctx.roundRect(mCx + w * 28 - 6, mBaseY - 12, 12, 22, [6, 6, 0, 0]);
        ctx.fill();
      }
    }

    // Aerial perspective mist band at the foot of each depth plane
    if (L.haze > 0.05) {
      const mist = ctx.createLinearGradient(0, baseY - 40, 0, beat.horizonY + 25);
      mist.addColorStop(0, "rgba(0,0,0,0)");
      mist.addColorStop(1, hexAlpha(pal.skyHorizon, L.haze));
      ctx.fillStyle = mist;
      ctx.fillRect(0, baseY - 40, W, beat.horizonY - baseY + 70);
    }

    // Soft light scatter toward lightX
    const scatter = ctx.createRadialGradient(lx, beat.horizonY - 60, 10, lx, beat.horizonY - 60, 420);
    scatter.addColorStop(0, hexAlpha(pal.celestialGlow, 0.09));
    scatter.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = scatter;
    ctx.fillRect(0, baseY - 160, W, 320);

    // Drifting mid-plane atmospheric fog right behind foreground ridge (`idx === 1`, C∞ sin² wrap fade = 0% edge pop!)
    if (idx === 1) {
      const wrapSpan = W + 860;
      for (let mf = 0; mf < 5; mf++) {
        const rawX = (((mf * 388 + tSec * 10 - pan * 0.5) % wrapSpan) + wrapSpan) % wrapSpan;
        const mfu = rawX / wrapSpan;
        const mfSin = Math.sin(mfu * Math.PI);
        const mfEnv = mfSin * mfSin;
        if (mfEnv < 0.005) continue;
        const mfx = rawX - 430;
        const mfy = beat.horizonY - 48 - (mf % 2) * 26;
        const mfR = 165 + (mf % 3) * 34;
        ctx.save();
        ctx.translate(mfx, mfy);
        ctx.scale(2.2, 0.35);
        const mfg = ctx.createRadialGradient(0, 0, 8, 0, 0, mfR);
        mfg.addColorStop(0, hexAlpha(pal.skyHorizon, 0.13 * mfEnv));
        mfg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mfg;
        ctx.beginPath();
        ctx.arc(0, 0, mfR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  });
}

function drawGroundedPerspectiveFloor(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  rig: ScrubbedRigState,
  surface: "wet_stone" | "water" | "sand" | "sanctuary_wood" | "scorched_rock" | "meadow",
) {
  const pal = beat.palette;
  const hy = beat.horizonY;
  const floorH = H - hy;

  const fg = ctx.createLinearGradient(0, hy, 0, H);
  fg.addColorStop(0, oklchMix(pal.groundTop, pal.skyHorizon, surface === "water" || surface === "wet_stone" ? 0.35 : 0.14));
  fg.addColorStop(0.35, pal.groundTop);
  fg.addColorStop(1, pal.groundBottom);
  ctx.fillStyle = fg;
  ctx.fillRect(0, hy, W, floorH);

  // Unified light reflection column directly below beat.lightSource.x01!
  const lx = beat.lightSource.x01 * W - rig.camPanX * 0.25;
  const reflAlpha =
    surface === "water" ? 0.52 : surface === "wet_stone" ? 0.38 : surface === "sanctuary_wood" ? 0.26 : 0.16;
  const refl = ctx.createRadialGradient(lx, hy + 40, 14, lx, hy + 240, 380);
  refl.addColorStop(0, hexAlpha(pal.specularHighlight, reflAlpha));
  refl.addColorStop(0.45, hexAlpha(pal.celestialGlow, reflAlpha * 0.45));
  refl.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = refl;
  ctx.fillRect(0, hy, W, floorH);

  // Subtle painterly surface sheen / water shimmer / sand dunes (zero wireframe grid!)
  ctx.save();
  // Organic undulating terrain lip along horizonY so sky/mountains melt naturally into ground
  ctx.fillStyle = oklchMix(pal.groundTop, pal.nearArchitecture, 0.35);
  ctx.beginPath();
  ctx.moveTo(0, hy + 18);
  for (let x = 0; x <= W; x += 24) {
    const lipY = hy - 4 + NOISE_2D((x + rig.camPanX * 0.6) * 0.008, 9.2) * 10;
    ctx.lineTo(x, lipY);
  }
  ctx.lineTo(W, hy + 24);
  ctx.closePath();
  ctx.fill();

  // Soft horizon atmospheric mist cushion
  const hzMist = ctx.createLinearGradient(0, hy - 36, 0, hy + 38);
  hzMist.addColorStop(0, "rgba(0,0,0,0)");
  hzMist.addColorStop(0.5, hexAlpha(pal.skyHorizon, 0.22));
  hzMist.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hzMist;
  ctx.fillRect(0, hy - 36, W, 74);

  // Contact-AO seam softening ridge-to-floor junction
  const floorAo = ctx.createLinearGradient(0, hy, 0, hy + 70);
  floorAo.addColorStop(0, hexAlpha(pal.vignetteDark, 0.28));
  floorAo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = floorAo;
  ctx.fillRect(0, hy, W, 70);

  if (surface === "water") {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 24; i++) {
      const prog = i / 23;
      const ry = hy + 10 + Math.pow(prog, 1.52) * 430;
      const sway = Math.sin(tSec * 2.2 + i * 1.35) * (10 + prog * 24);
      const rw = (75 + prog * 255) * (1 - prog * 0.22);
      const rx = lx + sway;
      const aPeak = (1 - prog) * 0.36;
      const rg = ctx.createLinearGradient(rx - rw * 0.5, ry, rx + rw * 0.5, ry);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.3, hexAlpha(pal.specularHighlight, aPeak * 0.55));
      rg.addColorStop(0.5, hexAlpha(pal.celestialCore, aPeak));
      rg.addColorStop(0.7, hexAlpha(pal.specularHighlight, aPeak * 0.55));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw * 0.5, 1.3 + prog * 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (surface === "wet_stone" || surface === "sanctuary_wood") {
    // Soft feathered radial sheen pools (zero hard solid ellipses!)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let pIdx = 0; pIdx < 9; pIdx++) {
      const prog = (pIdx + 0.5) / 9;
      const py = hy + 24 + Math.pow(prog, 1.45) * 380;
      const px = lx + Math.sin(pIdx * 2.7) * (95 + prog * 180) - rig.camPanX * 0.5;
      const pw = 85 + (pIdx % 3) * 65 + prog * 110;
      const ph = 7 + prog * 11;
      const poolA = 0.085 * (1 - prog * 0.42);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(pw / ph, 1);
      const pg = ctx.createRadialGradient(0, 0, ph * 0.1, 0, 0, ph);
      pg.addColorStop(0, hexAlpha(pal.specularHighlight, poolA));
      pg.addColorStop(0.55, hexAlpha(pal.celestialGlow, poolA * 0.4));
      pg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, ph, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (surface === "sand") {
    ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.14);
    ctx.lineWidth = 1.6;
    for (let r = 1; r <= 8; r++) {
      const y = hy + Math.pow(r / 8, 1.5) * 460;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 36) {
        const wy = y + Math.sin(x * 0.02 + r * 1.4 - rig.camPanX * 0.02) * (3 + r * 0.8);
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  }

  // Soft feathered vertical shimmer reflection column directly under `lx` on water & wet_stone (zero hard bars!)
  if (surface === "water" || surface === "wet_stone") {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const colBreath = 0.85 + 0.15 * Math.sin(tSec * 1.8);
    const colW = surface === "water" ? 110 : 88;
    const colG = ctx.createRadialGradient(lx, hy + 28, 6, lx, hy + 150, colW * 2.1);
    colG.addColorStop(0, hexAlpha(pal.celestialCore, (surface === "water" ? 0.24 : 0.16) * colBreath));
    colG.addColorStop(0.5, hexAlpha(pal.celestialGlow, (surface === "water" ? 0.1 : 0.06) * colBreath));
    colG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = colG;
    ctx.fillRect(lx - colW * 2.1, hy, colW * 4.2, Math.min(floorH, 320));
    ctx.restore();
  }

  // Deterministic painterly ground micro-texture strokes (<= 24 strokes)
  ctx.strokeStyle = hexAlpha(pal.specularHighlight, surface === "water" ? 0.18 : 0.1);
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let g = 0; g < 22; g++) {
    const gx = ((g * 149 + 37 - rig.camPanX * (0.45 + (g % 3) * 0.15)) % (W + 80) + (W + 80)) % (W + 80) - 40;
    const prog = ((g * 47) % 100) / 100;
    const gy = hy + 18 + Math.pow(prog, 1.4) * Math.min(460, floorH - 30);
    const sw = 18 + (g % 4) * 14 + prog * 28;
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + sw, gy + (surface === "meadow" ? -3 : 0.5));
  }
  ctx.stroke();

  ctx.restore();
}

function drawVolumetricGodRays(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  rig: ScrubbedRigState,
  rayCount = 5,
  strength = 0.24,
) {
  const pal = beat.palette;
  const lx = beat.lightSource.x01 * W - rig.camPanX * 0.1;
  const ly = beat.lightSource.y01 * H - rig.camPanY * 0.08;

  ctx.save();
  ctx.globalCompositeOperation = "screen";

  // Soft wide atmospheric scattering base cone so individual shafts melt together seamlessly (ZERO stripe banding!)
  const coneBotY = beat.horizonY + 210;
  const baseConeA = strength * rig.rayStrength * 0.42;
  if (baseConeA > 0.003) {
    for (let c = 0; c < 5; c++) {
      const cu = c / 4;
      const topR = 115 - cu * 62;
      const botR = 470 - cu * 240;
      const ca = baseConeA * (0.14 + 0.16 * cu);
      const cg = ctx.createLinearGradient(lx, ly - 10, lx, coneBotY);
      cg.addColorStop(0, "rgba(0,0,0,0)");
      cg.addColorStop(0.14, hexAlpha(pal.celestialCore, ca * 0.48));
      cg.addColorStop(0.36, hexAlpha(pal.celestialCore, ca));
      cg.addColorStop(0.68, hexAlpha(pal.celestialGlow, ca * 0.42));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(lx - topR, ly - 10);
      ctx.lineTo(lx + topR, ly - 10);
      ctx.lineTo(lx + botR, coneBotY);
      ctx.lineTo(lx - botR, coneBotY);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 9-band Gaussian-feathered lateral layers per ray (eliminates razor-sharp polygon edges & top cutoff bars!)
  const featherLayers = 9;
  for (let i = 0; i < rayCount; i++) {
    const spread = (i - (rayCount - 1) / 2) * 0.135 + Math.sin(tSec * 0.5 + i) * 0.018;
    const baseX = W * 0.5 + spread * 920;
    const halfWTop = 36 + (i % 2) * 16;
    const halfWBot = 165 + (i % 3) * 46;
    const baseA = strength * rig.rayStrength * (0.58 + 0.28 * Math.sin(tSec * 1.1 + i * 1.7));
    if (baseA <= 0.004) continue;

    for (let s = 0; s < featherLayers; s++) {
      const u = s / (featherLayers - 1);
      const wScale = 1.65 - u * 1.2;
      const gaussW = Math.exp(-Math.pow((1 - u) * 1.95, 2));
      const a = baseA * (0.075 + 0.135 * gaussW);
      const topY = ly - 32 + u * 20;
      const botY = beat.horizonY + 195 - u * 24;
      const g = ctx.createLinearGradient(lx, topY, baseX, botY);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.16, hexAlpha(pal.celestialCore, a * 0.42));
      g.addColorStop(0.34, hexAlpha(pal.celestialCore, a));
      g.addColorStop(0.64, hexAlpha(pal.celestialGlow, a * 0.44));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(lx - halfWTop * wScale, topY);
      ctx.lineTo(lx + halfWTop * wScale, topY);
      ctx.lineTo(baseX + halfWBot * wScale, botY);
      ctx.lineTo(baseX - halfWBot * wScale, botY);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * 100% SALAFI HALAL 2D FACELESS MODEST SILHOUETTE
 *   - 0 facial features (0 eyes, 0 nose, 0 mouth, 0 ears, 0 fingers)
 *   - Shaded in `palette.nearArchitecture` + rim-lit on the side facing `beat.lightSource`
 *     with an elliptical contact shadow grounded on the exact perspective floor!
 *   - NEVER called when `beat.symbolicOnly === true`.
 */
function getBeatShotWindow(beat: TikTokCinemaBeat, tSec: number) {
  const shotStart = beat.shotStartSec ?? beat.startSec;
  const shotEnd = beat.shotEndSec ?? beat.endSec;
  const shotDur = Math.max(0.4, shotEnd - shotStart);
  const p = clamp01((tSec - shotStart) / shotDur);
  const physP = clamp01(((tSec - shotStart) * 60) / 299);
  return { shotStart, shotEnd, shotDur, p, physP };
}

/**
 * Draws an articulated 2-bone Sabr-style faceless believer anchored cleanly to the world's ground horizon.
 *   - Driven by `renderSabrSafiChoreography` + `sabr-motion-engine.ts` (zero static blobs).
 *   - Rim-lit with `beat.palette.specularHighlight` + grounded elliptical contact shadow.
 *   - NEVER called when `beat.symbolicOnly === true`.
 */
// Matte / porous ground scenes where glossy mirror reflections break visual realism
const NON_REFLECTIVE_FLOOR_SCENES = new Set<TikTokCinemaSceneId>([
  "scene_desert_dunes_footsteps",
  "scene_warm_home_hearth_mercy",
  "scene_mountain_fajr_sunrise",
  "scene_compass_crossroads_path",
  "scene_cave_boulder_relief",
  "scene_olive_seed_barakah",
  "scene_autumn_tree_forgiving_leaves",
  "scene_reading_book_sanctuary",
]);

function drawArticulatedBeatActor(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  p: number,
  shotDur: number,
  rig: ScrubbedRigState,
  overrideX?: number,
  overrideY?: number,
  scaleMul = 1.0,
  impactPulse?: number,
  cuePulse?: number,
  lightDirOverride?: 1 | -1,
) {
  if (beat.symbolicOnly || beat.silhouettePose === "none") return;

  const px = (overrideX ?? beat.silhouetteX01 * W) - rig.camPanX * 0.78;
  const py = overrideY ?? beat.horizonY + 62;
  const pal = beat.palette;
  const lightDir = lightDirOverride ?? (beat.lightSource.x01 * W >= px ? 1 : -1);

  let choreo: ActorChoreographyId =
    beat.actorChoreography && beat.actorChoreography !== "none"
      ? beat.actorChoreography
      : "stand_gaze_spotlight";

  if (choreo === "stand_gaze_spotlight" || beat.actorChoreography === "none") {
    switch (beat.silhouettePose) {
      case "sujood_prostration":
        choreo = "kneel_dua_to_sujood";
        break;
      case "seated_reading":
        choreo = "sit_read_turning_pages";
        break;
      case "walking_traveler":
        choreo = "walk_across";
        break;
      case "dua_raised_hands":
        choreo = "stand_dua";
        break;
      case "steadfast_guardian":
        choreo = "brace_shield_against_arrows";
        break;
      default:
        choreo = "stand_gaze_spotlight";
        break;
    }
  }

  let anchorCx = px;
  if (choreo === "sit_read_turning_pages") anchorCx = px + 145;
  else if (choreo === "brace_shield_against_arrows") anchorCx = px - 55;
  else if (choreo === "kneel_dua_to_sujood") anchorCx = px + 24;
  else if (choreo === "catch_falling_leaves") anchorCx = px + 115;

  const isMatteFloor = NON_REFLECTIVE_FLOOR_SCENES.has(beat.sceneId);
  const shGrad = ctx.createRadialGradient(
    px - lightDir * 14,
    py + 4,
    6,
    px - lightDir * 18,
    py + 4,
    (isMatteFloor ? 96 : 84) * scaleMul,
  );
  shGrad.addColorStop(0, hexAlpha(pal.vignetteDark, isMatteFloor ? 0.72 : 0.65));
  shGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(
    px - lightDir * 14,
    py + 4,
    (isMatteFloor ? 86 : 76) * scaleMul,
    (isMatteFloor ? 19 : 16) * scaleMul,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();

  const skin =
    beat.characterSkin && beat.characterSkin !== "none"
      ? beat.characterSkin
      : "sabr_rim_lit";

  ctx.save();
  if (scaleMul !== 1) {
    ctx.translate(px, py);
    ctx.scale(scaleMul, scaleMul);
    ctx.translate(-px, -py);
  }
  renderSabrSafiChoreography({
    ctx,
    choreography: choreo,
    skin,
    cx: anchorCx,
    groundY: py,
    p,
    tSec,
    shotDurSec: shotDur,
    rimColor: pal.specularHighlight,
    extraState: {
      impactPulse,
      cuePulse,
      lightDirX: lightDir,
      floorReflectionOpacity: isMatteFloor ? 0 : undefined,
    },
  });
  ctx.restore();
}

// ============================================================================
// BESPOKE HERO SCENE RENDERERS (RAIN, BOOK, BATTLE + 21 WORLDS)
// ============================================================================

function renderSceneRainStormMercy(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  p: number,
  rig: ScrubbedRigState,
  voiceEnergy: number,
) {
  const rainCue = cueEnvelope(beat.cues, "rain_burst", tSec);
  const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
  const smoother01 = (v: number) => {
    const c = clamp01(v);
    return c * c * c * (c * (c * 6 - 15) + 10);
  };
  const macroParting =
    beat.weather === "parting_storm_sunbeam" ? 1 : smoother01((p - 0.42) / 0.34);
  // Smooth probabilistic union (zero Math.max C0 kink) keeps massive storm clouds parting majestically rather than snapping open in 5 frames on light_bloom!
  const parting01 = 1 - (1 - macroParting) * (1 - lightCue * 0.38);
  const rayStrength = 0.34 * macroParting + 0.24 * lightCue;
  drawOklchSkyAndCelestial(ctx, beat, tSec, rig, voiceEnergy);
  drawParallaxRidges(ctx, beat, rig, { mode: "mountains", seedOffset: 1.4 }, tSec);
  drawSimplexClouds(ctx, beat, tSec, rig, 0.92, parting01);
  if (rayStrength > 0.005) {
    drawVolumetricGodRays(ctx, beat, tSec, rig, 6, rayStrength);
  }
  drawGroundedPerspectiveFloor(ctx, beat, tSec, rig, "wet_stone");

  // Sculpted wind-bent olive tree silhouette in midground left with unified lobed canopy & rain-lit upper rim
  const treeX = 168 - rig.camPanX * 0.55;
  const treeY = beat.horizonY + 20;
  const windBend = 18 + rainCue * 8 + Math.sin(tSec * 2.8) * (7 + rainCue * 3.5);
  ctx.save();
  // Soft ground shadow under roots
  const tShadow = ctx.createRadialGradient(treeX + 18, treeY + 4, 8, treeX + 18, treeY + 4, 78);
  tShadow.addColorStop(0, "rgba(0,0,0,0.45)");
  tShadow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = tShadow;
  ctx.beginPath();
  ctx.ellipse(treeX + 18, treeY + 4, 78, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapering organic curved trunk & forked branches
  const trunkG = ctx.createLinearGradient(treeX - 18, treeY, treeX + 34, treeY - 220);
  trunkG.addColorStop(0, "#050912");
  trunkG.addColorStop(0.65, beat.palette.nearArchitecture);
  trunkG.addColorStop(1, oklchMix(beat.palette.nearArchitecture, beat.palette.specularHighlight, 0.14));
  ctx.fillStyle = trunkG;
  ctx.beginPath();
  ctx.moveTo(treeX - 16, treeY + 4);
  ctx.quadraticCurveTo(treeX - 12, treeY - 105, treeX + windBend * 0.85 - 7, treeY - 215);
  ctx.lineTo(treeX + windBend * 0.85 + 7, treeY - 215);
  ctx.quadraticCurveTo(treeX + 8, treeY - 102, treeX + 17, treeY + 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = beat.palette.nearArchitecture;
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(treeX + windBend * 0.45, treeY - 125);
  ctx.quadraticCurveTo(treeX + windBend * 0.8 + 38, treeY - 172, treeX + windBend + 76, treeY - 196);
  ctx.moveTo(treeX + windBend * 0.55, treeY - 148);
  ctx.quadraticCurveTo(treeX + windBend * 0.7 - 34, treeY - 188, treeX + windBend - 68, treeY - 214);
  ctx.stroke();

  // Unified wind-swept compound olive crown (smooth continuous silhouette + rain-lit silver-blue top rim)
  const drawStormCrown = (cxC: number, cyC: number, rxC: number, ryC: number, rimAlpha: number) => {
    const cg = ctx.createLinearGradient(cxC, cyC - ryC, cxC, cyC + ryC);
    cg.addColorStop(0, oklchMix(beat.palette.nearArchitecture, beat.palette.specularHighlight, 0.2));
    cg.addColorStop(0.45, beat.palette.nearArchitecture);
    cg.addColorStop(1, "#04070E");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cxC - rxC, cyC + ryC * 0.22);
    ctx.bezierCurveTo(cxC - rxC * 1.05, cyC - ryC * 0.55, cxC - rxC * 0.48, cyC - ryC * 1.08, cxC - rxC * 0.08, cyC - ryC * 0.94);
    ctx.bezierCurveTo(cxC + rxC * 0.28, cyC - ryC * 1.18, cxC + rxC * 0.88, cyC - ryC * 0.72, cxC + rxC * 1.06, cyC - ryC * 0.14);
    ctx.bezierCurveTo(cxC + rxC * 1.14, cyC + ryC * 0.36, cxC + rxC * 0.58, cyC + ryC * 0.62, cxC + rxC * 0.08, cyC + ryC * 0.52);
    ctx.bezierCurveTo(cxC - rxC * 0.42, cyC + ryC * 0.64, cxC - rxC * 0.96, cyC + ryC * 0.54, cxC - rxC, cyC + ryC * 0.22);
    ctx.closePath();
    ctx.fill();

    // Soft silver-blue backlit storm rim along top contour facing sky beam
    ctx.strokeStyle = hexAlpha(beat.palette.specularHighlight, rimAlpha);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cxC - rxC * 0.42, cyC - ryC * 0.82);
    ctx.bezierCurveTo(cxC + rxC * 0.18, cyC - ryC * 1.14, cxC + rxC * 0.84, cyC - ryC * 0.7, cxC + rxC * 1.02, cyC - ryC * 0.18);
    ctx.stroke();
  };
  const swayA = Math.sin(tSec * 3.1) * 5.5;
  const swayB = Math.sin(tSec * 3.4 + 0.9) * 6.5;
  drawStormCrown(treeX + windBend - 14 + swayA * 0.6, treeY - 238, 118, 56, 0.24);
  drawStormCrown(treeX + windBend + 68 + swayB, treeY - 208, 86, 42, 0.34);
  drawStormCrown(treeX + windBend - 52 + swayA * 0.8, treeY - 216, 74, 38, 0.16);
  ctx.restore();

  drawArticulatedBeatActor(ctx, beat, tSec, p, getBeatShotWindow(beat, tSec).shotDur, rig, 540, beat.horizonY + 68, 1.02);

  // 3 Depth Planes of Live Tapered Diagonal Rain Streaks + Dual-Ring Specular Wet Ground Ripples!
  // Fixed streak counts + constant vertical fall speeds avoid discrete count pops & phase time-warps during rainCue swells!
  const pal = beat.palette;
  ctx.save();
  ctx.lineCap = "round";
  // Keep rain fall velocity constant (never multiply tSec by time-varying rainCue — avoids phase-whiplash/reverse rain!)
  // Express rain_burst cue cleanly via streak elongation, alpha intensity, and smooth fade-in of extra rain streaks.
  const rainAlphaBoost = 1 + rainCue * 0.42;
  const rainPlanes = [
    { baseCount: 115, extraCount: 35, speed: 1220, len: 36 + rainCue * 16, width: 0.85, alpha: Math.min(0.85, 0.20 * rainAlphaBoost) },
    { baseCount: 78, extraCount: 28, speed: 1760, len: 60 + rainCue * 22, width: 1.35, alpha: Math.min(0.90, 0.36 * rainAlphaBoost) },
    { baseCount: 30, extraCount: 14, speed: 2320, len: 94 + rainCue * 28, width: 1.85, alpha: Math.min(0.92, 0.48 * rainAlphaBoost) },
  ];
  const slantX = -0.18;
  const rainSpanY = 2120;
  const drawRainRange = (rp: (typeof rainPlanes)[number], startIdx: number, endIdx: number, alpha: number) => {
    if (alpha <= 0.004 || endIdx <= startIdx) return;
    // Pass 1: Delicate trailing mist tail (full length, lower opacity)
    ctx.strokeStyle = hexAlpha(pal.specularHighlight, alpha * 0.46);
    ctx.lineWidth = rp.width * 0.78;
    ctx.beginPath();
    for (let i = startIdx; i < endIdx; i++) {
      const seedX = (i * 293 + 67) % 1280;
      const seedY = (i * 419 + 113) % 1980;
      const y = ((((seedY + tSec * rp.speed) % rainSpanY) + rainSpanY) % rainSpanY) - 120;
      const x = ((((seedX + y * slantX - rig.camPanX * 0.4) % 1280) + 1280) % 1280) - 100;
      ctx.moveTo(x, y);
      ctx.lineTo(x + rp.len * slantX, y + rp.len);
    }
    ctx.stroke();

    // Pass 2: Brighter tapered leading droplet core (bottom 45% of each streak for natural Shinkai rainfall taper)
    ctx.strokeStyle = hexAlpha(pal.celestialCore, alpha * 0.88);
    ctx.lineWidth = rp.width;
    ctx.beginPath();
    for (let i = startIdx; i < endIdx; i++) {
      const seedX = (i * 293 + 67) % 1280;
      const seedY = (i * 419 + 113) % 1980;
      const y = ((((seedY + tSec * rp.speed) % rainSpanY) + rainSpanY) % rainSpanY) - 120;
      const x = ((((seedX + y * slantX - rig.camPanX * 0.4) % 1280) + 1280) % 1280) - 100;
      const tailLen = rp.len * 0.55;
      ctx.moveTo(x + tailLen * slantX, y + tailLen);
      ctx.lineTo(x + rp.len * slantX, y + rp.len);
    }
    ctx.stroke();
  };
  for (const rp of rainPlanes) {
    drawRainRange(rp, 0, rp.baseCount, rp.alpha);
    // Smoothly fade extra storm drops by C2 smoother01(rainCue) instead of discrete Math.round(rainCue * N) popping!
    drawRainRange(rp, rp.baseCount, rp.baseCount + rp.extraCount, rp.alpha * smoother01(rainCue));
  }

  // Live Concentric Dual-Ring Splash Ripples on Wet Stone Courtyard using 2D Plastic-Constant (R2) quasi-random scatter
  // (Eliminates modular aliasing / vertical stacked oval columns!)
  const R2_A1 = 0.7548776662466927;
  const R2_A2 = 0.5698402909980532;
  for (let r = 0; r < 26; r++) {
    const rate = 1.15 + ((r * 7) % 5) * 0.18;
    const rawPhase = tSec * rate + ((r * 0.6180339887) % 1);
    const cycleIdx = Math.floor(rawPhase);
    const cycle = rawPhase - cycleIdx;
    // Re-seed position cleanly every full cycle (when rippleEnv === 0 -> ZERO pop!) using R2 low-discrepancy scatter
    const seedN = r * 17 + cycleIdx * 29 + 1;
    const ux = (0.5 + seedN * R2_A1) % 1;
    const uy = (0.5 + seedN * R2_A2) % 1;
    const rx = 70 + ux * 940 - rig.camPanX * 0.65;
    const depth = Math.pow(uy, 1.35) * 355;
    const ry = beat.horizonY + 18 + depth;
    const persp = 0.20 + (depth / 355) * 0.09;
    const maxRad = (20 + (depth / 355) * 44) * cycle;
    const sRip = Math.sin(cycle * Math.PI);
    const rippleEnv = sRip * sRip * (1 - cycle * 0.35);

    // Outer primary ring
    ctx.strokeStyle = hexAlpha(pal.specularHighlight, rippleEnv * 0.48);
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(rx, ry, maxRad, maxRad * persp, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner secondary harmonic ring (lagged 0.58x radius)
    if (cycle > 0.14) {
      const innerR = maxRad * 0.58;
      ctx.strokeStyle = hexAlpha(pal.celestialCore, rippleEnv * 0.30);
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.ellipse(rx, ry, innerR, innerR * persp, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Impact crown droplet & micro splash glint
    if (cycle < 0.20) {
      const sDrop = Math.sin((cycle / 0.20) * Math.PI);
      const dropEnv = sDrop * sDrop;
      ctx.fillStyle = hexAlpha(pal.celestialCore, dropEnv * 0.78);
      ctx.beginPath();
      ctx.arc(rx, ry - dropEnv * 15, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexAlpha(pal.specularHighlight, dropEnv * 0.45);
      ctx.beginPath();
      ctx.arc(rx - 5 * cycle * 4, ry - dropEnv * 9, 1.2, 0, Math.PI * 2);
      ctx.arc(rx + 5 * cycle * 4, ry - dropEnv * 8, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function renderSceneReadingBookSanctuary(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  p: number,
  rig: ScrubbedRigState,
  voiceEnergy: number,
) {
  const pal = beat.palette;

  // 1. Exterior Night Sky + Crescent Moon + Distant Minaret visible through the arched window!
  drawOklchSkyAndCelestial(ctx, beat, tSec, rig, voiceEnergy);
  ctx.save();
  // Luminous true-vector analytical crescent moon inside upper-right of arched window (zero flat-circle sky cutout!)
  const moonX = W * 0.5 + 115 - rig.camPanX * 0.12;
  const moonY = 545;
  const moonHalo = ctx.createRadialGradient(moonX - 4, moonY + 2, 8, moonX, moonY, 96);
  moonHalo.addColorStop(0, hexAlpha("#FEF9C3", 0.34));
  moonHalo.addColorStop(0.45, hexAlpha("#FDE68A", 0.14));
  moonHalo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 96, 0, Math.PI * 2);
  ctx.fill();
  drawTrueVectorCrescent(ctx, moonX, moonY, 28, 11, -7, 25, "#FEF9C3", "#FDE68A", 20);
  // Twinkling night stars & distant mosque dome/minaret silhouette outside window
  for (let st = 0; st < 24; st++) {
    const sx = 300 + ((st * 79) % 480);
    const sy = 450 + ((st * 61) % 360);
    ctx.fillStyle = hexAlpha("#FEF9C3", 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 2 + st)));
    ctx.beginPath();
    ctx.arc(sx, sy, st % 4 === 0 ? 2.1 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hexAlpha("#091328", 0.92);
  ctx.beginPath();
  ctx.arc(W * 0.5 + 88, 1085, 74, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(W * 0.5 + 172, 935, 14, 155);
  ctx.beginPath();
  ctx.moveTo(W * 0.5 + 169, 935);
  ctx.lineTo(W * 0.5 + 179, 902);
  ctx.lineTo(W * 0.5 + 189, 935);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Sanctuary Interior Walls framing the Horseshoe Arched Window (with `svg-path-properties` arch trim!)
  const winCx = W * 0.5 - rig.camPanX * 0.3;
  const winBottomY = 1095;
  const winW = 500;
  const winH = 660;
  const archPathD = `M ${winCx - winW / 2} ${winBottomY} L ${winCx - winW / 2} ${winBottomY - winH * 0.58} Q ${winCx - winW / 2} ${winBottomY - winH * 0.92} ${winCx} ${winBottomY - winH} Q ${winCx + winW / 2} ${winBottomY - winH * 0.92} ${winCx + winW / 2} ${winBottomY - winH * 0.58} L ${winCx + winW / 2} ${winBottomY} Z`;

  ctx.save();
  ctx.fillStyle = oklchMix(pal.nearArchitecture, "#1A120E", 0.5);
  ctx.beginPath();
  ctx.rect(0, 0, W, beat.horizonY + 10);
  // Cut out arched window using evenodd fill rule!
  ctx.moveTo(winCx - winW / 2, winBottomY);
  ctx.lineTo(winCx - winW / 2, winBottomY - winH * 0.58);
  ctx.quadraticCurveTo(winCx - winW / 2, winBottomY - winH * 0.92, winCx, winBottomY - winH);
  ctx.quadraticCurveTo(winCx + winW / 2, winBottomY - winH * 0.92, winCx + winW / 2, winBottomY - winH * 0.58);
  ctx.lineTo(winCx + winW / 2, winBottomY);
  ctx.closePath();
  ctx.fill("evenodd");

  // Ornate golden studs sampled along the arch curve via `svg-path-properties`
  const archProps = new svgPathProperties(archPathD);
  const totalArchLen = archProps.getTotalLength();
  ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.55);
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let s = 0; s <= 48; s++) {
    const pt = archProps.getPointAtLength((s / 48) * totalArchLen);
    if (s === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();

  // Soft background bookshelves on left & right walls
  ctx.fillStyle = hexAlpha("#090605", 0.65);
  for (const side of [48, W - 198]) {
    ctx.fillRect(side, 520, 150, 560);
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = 590 + shelf * 125;
      ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.14);
      ctx.fillRect(side + 8, sy, 134, 6);
      for (let b = 0; b < 6; b++) {
        const bh = 58 + ((b * 17 + shelf * 11) % 32);
        ctx.fillStyle = hexAlpha(pal.midPlane, 0.85);
        ctx.fillRect(side + 14 + b * 20, sy - bh, 15, bh);
      }
    }
  }
  ctx.restore();

  // 3. Warm Sanctuary Wood & Carpet Floor
  drawGroundedPerspectiveFloor(ctx, beat, tSec, rig, "sanctuary_wood");

  // 4. Swaying Pierced-Brass Fanous Lantern + 14-Layer Gaussian Volumetric Amber Cone + Dust Motes
  const sway = Math.sin(tSec * 1.65) * 0.055;
  const flameFlicker = 0.94 + 0.06 * Math.sin(tSec * 4.8) + 0.025 * Math.sin(tSec * 8.1 + 1.2);
  const lantPivotX = winCx;
  const lantPivotY = winBottomY - winH + 6;
  const chainLen = 268;
  const lantX = lantPivotX + Math.sin(sway) * chainLen;
  const lantY = lantPivotY + Math.cos(sway) * chainLen;

  // 14-layer Gaussian-feathered volumetric amber lantern cone (ZERO razor-sharp triangular edges!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const sanctuaryConeSteps = 14;
  for (let s = 0; s < sanctuaryConeSteps; s++) {
    const u = s / (sanctuaryConeSteps - 1);
    const wMul = 1.52 - u * 1.12;
    const gaussW = Math.exp(-Math.pow((1 - u) * 1.85, 2));
    const aCore = (0.042 + 0.068 * gaussW) * flameFlicker;
    const aMid = aCore * 0.44;
    const cone = ctx.createLinearGradient(lantX, lantY + 12, lantX, 1295);
    cone.addColorStop(0, hexAlpha("#FFF8DE", aCore));
    cone.addColorStop(0.36, hexAlpha(pal.accentPrimary, aMid));
    cone.addColorStop(0.78, hexAlpha(pal.accentWarm || "#F8DF9C", aMid * 0.35));
    cone.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lantX - 24 * wMul, lantY + 14);
    ctx.lineTo(lantX + 24 * wMul, lantY + 14);
    ctx.lineTo(lantX + 390 * wMul, 1295);
    ctx.lineTo(lantX - 390 * wMul, 1295);
    ctx.closePath();
    ctx.fill();
  }

  // Soft spherical amber halo bathing the lantern body & floating sanctuary dust motes
  const lHalo = ctx.createRadialGradient(lantX, lantY + 8, 6, lantX, lantY + 8, 175 * flameFlicker);
  lHalo.addColorStop(0, hexAlpha("#FFFCEB", 0.56 * flameFlicker));
  lHalo.addColorStop(0.38, hexAlpha(pal.accentPrimary, 0.22 * flameFlicker));
  lHalo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lHalo;
  ctx.fillRect(lantX - 180, lantY - 172, 360, 360);

  for (let m = 0; m < 14; m++) {
    const mu = (((tSec * (0.055 + (m % 4) * 0.015) + m * 0.17) % 1) + 1) % 1;
    const my = lantY + 42 + mu * 490;
    const spread = 24 + mu * 215;
    const mx = lantX + Math.sin(tSec * 0.85 + m * 2.15) * spread;
    const env = Math.sin(mu * Math.PI);
    const ma = env * env * 0.52 * flameFlicker;
    if (ma <= 0.01) continue;
    ctx.fillStyle = hexAlpha("#FFF5D0", ma);
    ctx.beginPath();
    ctx.arc(mx, my, 1.4 + (m % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Ornate pierced-brass Fanous lantern silhouette, cupola dome, ribs & glowing flame core
  ctx.save();
  ctx.strokeStyle = pal.accentPrimary;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(lantPivotX, lantPivotY);
  ctx.lineTo(lantX, lantY - 40);
  ctx.stroke();

  ctx.translate(lantX, lantY);
  ctx.rotate(sway);

  // Brass cupola dome
  const domeG = ctx.createLinearGradient(-22, -32, 22, -32);
  domeG.addColorStop(0, "#3D2610");
  domeG.addColorStop(0.5, pal.accentPrimary);
  domeG.addColorStop(1, "#2A1809");
  ctx.fillStyle = domeG;
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.quadraticCurveTo(-16, -30, 0, -38);
  ctx.quadraticCurveTo(16, -30, 22, -14);
  ctx.closePath();
  ctx.fill();

  // Tapered amber-glass chamber with hot candle heart
  const chamberG = ctx.createRadialGradient(0, 8, 2, 0, 8, 26);
  chamberG.addColorStop(0, "#FFFDF5");
  chamberG.addColorStop(0.42, "#FDE68A");
  chamberG.addColorStop(0.84, "#D97706");
  chamberG.addColorStop(1, "#5C2C0A");
  ctx.fillStyle = chamberG;
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(22, -14);
  ctx.lineTo(17, 28);
  ctx.lineTo(-17, 28);
  ctx.closePath();
  ctx.fill();

  // Dark brass frame ribs & lower finial
  ctx.strokeStyle = "#2E1A0B";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-6, 28);
  ctx.moveTo(8, -14);
  ctx.lineTo(6, 28);
  ctx.stroke();

  ctx.fillStyle = domeG;
  ctx.fillRect(-20, 27, 40, 5);
  ctx.beginPath();
  ctx.moveTo(-14, 32);
  ctx.quadraticCurveTo(0, 44, 0, 44);
  ctx.quadraticCurveTo(0, 44, 14, 32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Modest seated scholar silhouette in three-quarter profile to the left (never sticking out of book spine!)
  if (!beat.symbolicOnly) {
    drawArticulatedBeatActor(ctx, beat, tSec, p, getBeatShotWindow(beat, tSec).shotDur, rig, winCx - 175, 1142, 1.12);
  }

  // 5. Carved Wooden Rehal (`Рахле`) + Large Open Illuminated Book with Live 3D Bezier Turning Pages!
  const bookOpenCue = cueEnvelope(beat.cues, "book_open", tSec);
  const pageTurnCue = cueEnvelope(beat.cues, "page_turn", tSec);
  const bookCx = beat.symbolicOnly ? winCx : winCx + 42;
  const bookCy = 1148;
  const bookScale = (beat.symbolicOnly ? 1.32 : 1.22) * (1 + bookOpenCue * 0.09);

  ctx.save();
  ctx.translate(bookCx, bookCy);
  ctx.scale(bookScale, bookScale);

  // Contact shadow on rug
  const rugSh = ctx.createRadialGradient(0, 56, 12, 0, 56, 210);
  rugSh.addColorStop(0, "rgba(0,0,0,0.72)");
  rugSh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rugSh;
  ctx.beginPath();
  ctx.ellipse(0, 56, 200, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // X-shaped carved wooden Rehal stand
  ctx.strokeStyle = "#4A2C18";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-115, 52);
  ctx.lineTo(95, -18);
  ctx.moveTo(115, 52);
  ctx.lineTo(-95, -18);
  ctx.stroke();
  ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.45);
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Leather book covers
  ctx.fillStyle = "#3B1D11";
  ctx.strokeStyle = pal.accentPrimary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(-176, -24);
  ctx.lineTo(-154, -96);
  ctx.lineTo(0, -68);
  ctx.lineTo(154, -96);
  ctx.lineTo(176, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left & Right Cream Parchment Pages
  const drawPageSide = (dir: -1 | 1) => {
    const pg = ctx.createLinearGradient(0, -50, dir * 165, -50);
    pg.addColorStop(0, "#D9C398");
    pg.addColorStop(0.25, "#FFF7E0");
    pg.addColorStop(1, "#EFE0BA");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(dir * 82, -26, dir * 164, -28);
    ctx.lineTo(dir * 144, -94);
    ctx.quadraticCurveTo(dir * 72, -92, 0, -66);
    ctx.closePath();
    ctx.fill();

    // Subtle abstract golden scripture lines (zero distorted Arabic glyphs)
    ctx.strokeStyle = "rgba(120, 82, 34, 0.42)";
    ctx.lineWidth = 2.2;
    for (let ln = 0; ln < 5; ln++) {
      const ly = -54 + ln * 10;
      ctx.beginPath();
      ctx.moveTo(dir * 18, ly);
      ctx.quadraticCurveTo(dir * 76, ly - 12, dir * (132 - ln * 3), ly - 13);
      ctx.stroke();
    }
  };
  drawPageSide(-1);
  drawPageSide(1);

  // LIVE 3D BEZIER PAGE TURN (monotonic C2 quintic curl + cue-driven lift arc = 0% backwards cue-whiplash!)
  const turnCycle = (((tSec * 0.42) % 1) + 1) % 1;
  const curlEase = smoother01(turnCycle);
  const liftEnv = smoother01(turnCycle / 0.14) * smoother01((1 - turnCycle) / 0.14);
  // Angle sweeps smoothly from right page (0) over spine (0.5) to left page (1.0)
  const theta = curlEase * Math.PI;
  const tipX = Math.cos(theta) * 156;
  const tipLiftY = -Math.sin(theta) * (76 + pageTurnCue * 14 + bookOpenCue * 8);
  const topTipX = Math.cos(theta) * 138;

  if (liftEnv > 0.01) {
    ctx.save();
    ctx.globalAlpha *= liftEnv;
    const curlGrad = ctx.createLinearGradient(0, -35, tipX, -35 + tipLiftY);
    curlGrad.addColorStop(0, "#DEC79B");
    curlGrad.addColorStop(0.5, "#FFFDF5");
    curlGrad.addColorStop(1, "#EAD8AE");
    ctx.fillStyle = curlGrad;
    ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.65);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(tipX * 0.55, -24 + tipLiftY * 0.9, tipX, -28 + tipLiftY * 0.35);
    ctx.lineTo(topTipX, -94 + tipLiftY * 0.35);
    ctx.quadraticCurveTo(topTipX * 0.55, -90 + tipLiftY * 0.9, 0, -66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Rising warm golden dust motes in the lantern beam (smooth vertical sine fade = 0% top/bottom pop!)
  ctx.save();
  for (let m = 0; m < 32; m++) {
    const mx = winCx + Math.sin(tSec * 0.9 + m * 2.1) * (60 + (m % 6) * 38);
    const yPhase = ((((tSec * 36 + m * 47) % 560) + 560) % 560) / 560;
    const my = 1140 - yPhase * 560;
    const ma = (0.28 + 0.52 * (0.5 + 0.5 * Math.sin(tSec * 2.4 + m))) * Math.sin(yPhase * Math.PI);
    ctx.fillStyle = hexAlpha(pal.accentWarm, ma);
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (m % 3) * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderSceneEpicHalalBattle(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  p: number,
  rig: ScrubbedRigState,
  voiceEnergy: number,
) {
  const { shotDur, physP } = getBeatShotWindow(beat, tSec);
  const phys = getBattlePhysicsSample(physP);
  const arrowCue = cueEnvelope(beat.cues, "arrow_volley", tSec);
  const shieldCue = cueEnvelope(beat.cues, "shield_impact", tSec);
  const effectiveImpact = Math.min(1, phys.impactPulse + shieldCue * 0.55 + arrowCue * 0.25);
  const shakeX = (Math.sin(tSec * 48) * 7) * effectiveImpact;
  const shakeY = (Math.cos(tSec * 54) * 5) * effectiveImpact;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawOklchSkyAndCelestial(ctx, beat, tSec, rig, voiceEnergy);
  drawParallaxRidges(ctx, beat, rig, { mode: "canyon", seedOffset: 4.2 }, tSec);

  // Bounded billowing `simplex-noise` battlefield smoke across horizon (padded off-screen wrap + edge fade = 0% pop!)
  const pal = beat.palette;
  const smokeSpan = W + 640;
  for (let s = 0; s < 2; s++) {
    const uX = ((((s * 680 + tSec * 52 - rig.camPanX * 0.4) % smokeSpan) + smokeSpan) % smokeSpan) / smokeSpan;
    const sx = uX * smokeSpan - 320;
    const smokeFade = Math.sin(uX * Math.PI);
    const sy = beat.horizonY - 90 + fbm2D(s * 1.3, tSec * 0.2, 2) * 50;
    const sr = 115 + s * 35;
    const smGrad = ctx.createRadialGradient(sx, sy, 12, sx, sy, sr);
    smGrad.addColorStop(0, hexAlpha(pal.skyHorizon, 0.38 * smokeFade));
    smGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = smGrad;
    ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  }

  // Planted Spears & Wind-Waving Islamic Standards along Midground Ridge with gilded finials & trim
  const bannerPositions = [155, 310, 790, 920];
  for (let b = 0; b < bannerPositions.length; b++) {
    const bx = bannerPositions[b] - rig.camPanX * 0.52;
    const by = beat.horizonY + 10;
    const poleH = 255 + (b % 2) * 45;
    const topX = bx + 8;
    const topY = by - poleH + 14;

    // Tapered dark hardwood spear shaft with warm edge catchlight
    ctx.strokeStyle = pal.nearArchitecture;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(topX, topY - 14);
    ctx.stroke();
    ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.32);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx + 1.5, by);
    ctx.lineTo(topX + 1.5, topY - 14);
    ctx.stroke();

    // Gilded spearhead finial
    ctx.fillStyle = pal.accentPrimary;
    ctx.beginPath();
    ctx.moveTo(topX, topY - 30);
    ctx.lineTo(topX + 5.5, topY - 14);
    ctx.lineTo(topX, topY - 10);
    ctx.lineTo(topX - 5.5, topY - 14);
    ctx.closePath();
    ctx.fill();

    // Waving shaded cloth banner with gold trim hem
    const flagW = 112;
    const flagH = 48;
    const flagG = ctx.createLinearGradient(topX, topY, topX - flagW, topY + flagH);
    if (b % 2 === 0) {
      flagG.addColorStop(0, "#1D4D3D");
      flagG.addColorStop(0.55, "#113227");
      flagG.addColorStop(1, "#0A1F18");
    } else {
      flagG.addColorStop(0, oklchMix(pal.midPlane, pal.accentPrimary, 0.2));
      flagG.addColorStop(1, oklchMix(pal.midPlane, "#0B0709", 0.55));
    }
    ctx.fillStyle = flagG;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    for (let seg = 1; seg <= 6; seg++) {
      const u = seg / 6;
      const wy = topY + u * 16 + Math.sin(tSec * 7.2 - u * 4.0 + b) * (6 + u * 12);
      ctx.lineTo(topX - u * flagW, wy);
    }
    for (let seg = 6; seg >= 0; seg--) {
      const u = seg / 6;
      const wy = topY + flagH + u * 12 + Math.sin(tSec * 7.2 - u * 4.0 + b + 0.55) * (6 + u * 12);
      ctx.lineTo(topX - u * (flagW - 8), wy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.48);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  drawGroundedPerspectiveFloor(ctx, beat, tSec, rig, "scorched_rock");

  // Guardian silhouette with wind-swept cloak (when allowed) + Gleaming Forged Damascus & Gold Shield
  if (!beat.symbolicOnly) {
    const gx = 682 - rig.camPanX * 0.78;
    const gy = beat.horizonY + 62;
    ctx.save();
    // Wind-rippling battle cloak streaming back from shoulders with subtle ember rim
    const cloakG = ctx.createLinearGradient(gx + 12, gy - 165, gx + 145, gy - 32);
    cloakG.addColorStop(0, oklchMix(pal.nearArchitecture, "#3B1812", 0.42));
    cloakG.addColorStop(1, "#140B0C");
    ctx.fillStyle = cloakG;
    ctx.beginPath();
    ctx.moveTo(gx + 10, gy - 162);
    ctx.quadraticCurveTo(
      gx + 92,
      gy - 132 + Math.sin(tSec * 6.5) * 12,
      gx + 142,
      gy - 38 + Math.cos(tSec * 7.2) * 14,
    );
    ctx.quadraticCurveTo(gx + 78, gy - 20, gx + 16, gy - 44);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawArticulatedBeatActor(ctx, beat, tSec, p, shotDur, rig, 682, gy, 1.14, effectiveImpact);
  }

  // Anchor the shield cleanly on the guardian's forward shield arm (clear of the head silhouette!)
  const shX = 602 - rig.camPanX * 0.78;
  const shY = beat.horizonY - 58;

  // Impact golden shockwave halo when arrows strike!
  if (effectiveImpact > 0.04) {
    const shockR = 72 + (1 - effectiveImpact) * 155;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const sGlow = ctx.createRadialGradient(shX - 10, shY, 6, shX - 10, shY, shockR);
    sGlow.addColorStop(0, hexAlpha("#FFFBEB", effectiveImpact * 0.42));
    sGlow.addColorStop(0.55, hexAlpha(pal.accentWarm, effectiveImpact * 0.2));
    sGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sGlow;
    ctx.beginPath();
    ctx.arc(shX - 10, shY, shockR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexAlpha(pal.accentWarm, effectiveImpact * 0.62);
    ctx.lineWidth = 3.5 * effectiveImpact;
    ctx.beginPath();
    ctx.arc(shX - 10, shY, shockR * 0.76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ornate Proportioned Damascus Steel & Antique Gold Buckler Shield with 8-Pointed Rub-el-Hizb Boss & Rim Rivets
  ctx.save();
  ctx.translate(shX, shY);
  ctx.rotate(-0.14);
  const shRx = 52;
  const shRy = 94;

  // 3D beveled thickness rim (back edge)
  ctx.fillStyle = "#2E1C0E";
  ctx.beginPath();
  ctx.ellipse(5, 3, shRx, shRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hammered Damascus steel-to-bronze radial shield face
  const shGrad = ctx.createRadialGradient(-16, -24, 6, 0, 0, shRy * 1.1);
  shGrad.addColorStop(0, "#5C4326");
  shGrad.addColorStop(0.32, "#35261A");
  shGrad.addColorStop(0.72, "#1E1612");
  shGrad.addColorStop(1, "#0E0A09");
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, shRx, shRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm metallic outer brass bezel ring
  const rimG = ctx.createLinearGradient(-shRx, -shRy, shRx, shRy);
  rimG.addColorStop(0, "#FFF4C2");
  rimG.addColorStop(0.35, "#D99B38");
  rimG.addColorStop(0.7, "#7C4D15");
  rimG.addColorStop(1, "#F6D37B");
  ctx.strokeStyle = rimG;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, shRx, shRy, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Decorative brass rivets along the beveled shield border
  ctx.fillStyle = "#FDE68A";
  for (let rv = 0; rv < 12; rv++) {
    const ra = (rv / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(ra) * (shRx - 8), Math.sin(ra) * (shRy - 12), 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner concentric engraved gold fillet ring
  ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.72);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, shRx * 0.68, shRy * 0.68, 0, 0, Math.PI * 2);
  ctx.stroke();

  // True 8-Pointed Islamic Rub-el-Hizb geometric boss emblem (scaled to shield perspective)
  ctx.save();
  ctx.scale(shRx / shRy, 1);
  ctx.strokeStyle = hexAlpha("#FDE68A", 0.85);
  ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.28);
  ctx.lineWidth = 2.0;
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.rect(-24, -24, 48, 48);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Raised hammered gold umbo (central boss dome)
  const bossG = ctx.createRadialGradient(-5, -6, 2, 0, 0, 17);
  bossG.addColorStop(0, "#FFFBEB");
  bossG.addColorStop(0.45, "#EAB308");
  bossG.addColorStop(1, "#78350F");
  ctx.fillStyle = bossG;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // `matter-js` Rigid-Body Flying & Shattering Arrows with tapered ash shafts, forged steel broadheads & layered fletching!
  for (const ar of phys.arrows) {
    if (ar.alpha <= 0.02) continue;
    ctx.save();
    ctx.globalAlpha = ar.alpha;
    ctx.translate(ar.x - rig.camPanX * 0.5, ar.y);
    ctx.rotate(ar.angle);
    const halfLen = ar.broken ? 22 : 44;
    if (!ar.broken) {
      const trailG = ctx.createLinearGradient(-115, 0, 20, 0);
      trailG.addColorStop(0, "rgba(255,220,140,0)");
      trailG.addColorStop(1, hexAlpha(pal.accentWarm, 0.34));
      ctx.strokeStyle = trailG;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-115, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
    }
    // Tapered dark ash shaft with warm top catchlight
    ctx.strokeStyle = "#1E1410";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-halfLen, 0);
    ctx.lineTo(halfLen, 0);
    ctx.stroke();
    ctx.strokeStyle = hexAlpha("#C8A27A", 0.45);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-halfLen + 4, -1);
    ctx.lineTo(halfLen - 2, -1);
    ctx.stroke();

    // Layered fletching feathers at tail
    ctx.fillStyle = "#8C3216";
    ctx.beginPath();
    ctx.moveTo(-halfLen + 14, -1);
    ctx.lineTo(-halfLen + 4, -7.5);
    ctx.lineTo(-halfLen - 6, -6.5);
    ctx.lineTo(-halfLen, -1);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-halfLen + 14, 1);
    ctx.lineTo(-halfLen + 4, 7.5);
    ctx.lineTo(-halfLen - 6, 6.5);
    ctx.lineTo(-halfLen, 1);
    ctx.closePath();
    ctx.fill();

    // Forged steel broadhead with metallic spine glint
    if (!ar.broken) {
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.moveTo(halfLen + 14, 0);
      ctx.lineTo(halfLen - 4, -5.5);
      ctx.lineTo(halfLen, 0);
      ctx.lineTo(halfLen - 4, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.moveTo(halfLen + 14, 0);
      ctx.lineTo(halfLen - 3, -5.2);
      ctx.lineTo(halfLen + 1, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // `matter-js` Collision Sparks + Wind-Blown Battle Embers (fast source-over pass)
  ctx.save();
  for (const sp of phys.sparks) {
    ctx.fillStyle = hexAlpha(pal.celestialCore, Math.min(1, sp.alpha * 1.15));
    ctx.beginPath();
    ctx.arc(sp.x - rig.camPanX * 0.5, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let e = 0; e < 24; e++) {
    const ex = ((((e * 199 + tSec * (160 + (e % 4) * 45)) % 1220) + 1220) % 1220) - 70;
    const yPhase = ((((e * 163 + tSec * 125) % 860) + 860) % 860) / 860;
    const ey = 1220 - yPhase * 860;
    const edgeFade = Math.sin(yPhase * Math.PI);
    ctx.fillStyle = hexAlpha(e % 3 === 0 ? pal.celestialCore : pal.celestialGlow, 0.78 * edgeFade);
    ctx.beginPath();
    ctx.arc(ex, ey, 1.8 + (e % 3) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function renderRemainingWorlds(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  p: number,
  rig: ScrubbedRigState,
  voiceEnergy: number,
) {
  const pal = beat.palette;
  const sid = beat.sceneId;

  drawOklchSkyAndCelestial(ctx, beat, tSec, rig, voiceEnergy);

  // Choose ridge architecture matched 1:1 to sceneId
  if (sid === "scene_ocean_tempest_ark") {
    drawParallaxRidges(ctx, beat, rig, { mode: "ocean_swells", seedOffset: 4.9 }, tSec);
  } else if (sid === "scene_desert_dunes_footsteps" || sid === "scene_hourglass_passing_time") {
    drawParallaxRidges(ctx, beat, rig, { mode: "dunes", seedOffset: 2.7 }, tSec);
  } else if (sid === "scene_night_masjid_tahajjud" || sid === "scene_starry_courtyard_dua") {
    drawParallaxRidges(ctx, beat, rig, { mode: "mosque_skyline", seedOffset: 6.1 }, tSec);
  } else if (
    sid === "scene_raging_fire_warning" ||
    sid === "scene_cave_boulder_relief" ||
    sid === "scene_jannah_waterfall_oasis"
  ) {
    drawParallaxRidges(ctx, beat, rig, { mode: "canyon", seedOffset: 8.4 }, tSec);
  } else {
    drawParallaxRidges(ctx, beat, rig, { mode: "mountains", seedOffset: beat.beatIndex * 1.3 }, tSec);
  }

  // Clouds & volumetric rays
  if (sid === "scene_trial_clouds_parting_beam" || sid === "scene_cave_boulder_relief") {
    drawSimplexClouds(ctx, beat, tSec, rig, 0.88, true);
    drawVolumetricGodRays(ctx, beat, tSec, rig, 6, 0.36);
  } else if (sid === "scene_ocean_tempest_ark") {
    drawSimplexClouds(ctx, beat, tSec, rig, 0.95, false);
  } else if (
    sid === "scene_mountain_fajr_sunrise" ||
    sid === "scene_jannah_waterfall_oasis" ||
    sid === "scene_olive_seed_barakah" ||
    sid === "scene_sanctuary_doors_opening"
  ) {
    drawVolumetricGodRays(ctx, beat, tSec, rig, 5, 0.28);
  }

  // Floor surface matched 1:1 to sceneId
  const floorType =
    sid === "scene_ocean_tempest_ark" ||
    sid === "scene_jannah_waterfall_oasis" ||
    sid === "scene_serene_lake_reflection"
      ? "water"
      : sid === "scene_desert_dunes_footsteps" || sid === "scene_hourglass_passing_time"
        ? "sand"
        : sid === "scene_raging_fire_warning"
          ? "scorched_rock"
          : "wet_stone";
  drawGroundedPerspectiveFloor(ctx, beat, tSec, rig, floorType);

  // ---- Scene-Specific Literal Hero Foreground Choreography ----
  const cx = W * 0.5 - rig.camPanX * 0.65;
  const hy = beat.horizonY;

  if (sid === "scene_ocean_tempest_ark") {
    const waterCue = cueEnvelope(beat.cues, "water_ripple", tSec);
    // Dramatic ribbed wooden ark hull + clean staysail & billowing square mainsail + glowing cabin lanterns over whitecap swells!
    // Keep noise frequency constant (avoid tSec * waterCue phase-whiplash!) and modulate heave/roll amplitude cleanly.
    const shipX = cx;
    const shipWave = fbm2D(shipX * 0.004, tSec * 0.85, 3) * (34 + waterCue * 14);
    const shipY = hy - 14 + shipWave;
    const billow = 14 + Math.sin(tSec * 2.5) * 6;
    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.rotate(Math.sin(tSec * 1.9) * (0.095 + waterCue * 0.025));

    // Standing rigging stays (forestay + backstay) behind sails
    ctx.strokeStyle = hexAlpha("#CBD5E1", 0.34);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, -274);
    ctx.lineTo(-182, -92);
    ctx.moveTo(2, -274);
    ctx.lineTo(174, -90);
    ctx.stroke();

    // Forward triangular staysail cleanly rigged forward of the main mast (never intersects mainsail!)
    const jibG = ctx.createLinearGradient(-175, -110, -42, -250);
    jibG.addColorStop(0, hexAlpha(pal.skyHorizon, 0.72));
    jibG.addColorStop(0.65, hexAlpha(pal.celestialCore, 0.86));
    jibG.addColorStop(1, "#FFFBEB");
    ctx.fillStyle = jibG;
    ctx.beginPath();
    ctx.moveTo(-8, -266);
    ctx.quadraticCurveTo(-96 - billow * 0.45, -182, -176, -96);
    ctx.quadraticCurveTo(-94 - billow * 0.25, -118, -32, -124);
    ctx.quadraticCurveTo(-20, -192, -8, -266);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hexAlpha("#FFFFFF", 0.28);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Towering wooden mast & yardarm
    ctx.fillStyle = "#3E2416";
    ctx.fillRect(-5, -278, 10, 200);
    ctx.fillRect(-94, -238, 188, 7);

    // Main wind-filled billowing square sail with stitched canvas panel ribs
    const sailG = ctx.createLinearGradient(-72, -238, 108, -126);
    sailG.addColorStop(0, hexAlpha(pal.skyHorizon, 0.76));
    sailG.addColorStop(0.42, hexAlpha(pal.celestialCore, 0.9));
    sailG.addColorStop(0.85, "#FFFBEB");
    sailG.addColorStop(1, hexAlpha("#E2E8F0", 0.82));
    ctx.fillStyle = sailG;
    ctx.beginPath();
    ctx.moveTo(-88, -233);
    ctx.quadraticCurveTo(4, -242, 88, -233);
    ctx.quadraticCurveTo(108 + billow, -180, 78, -126);
    ctx.quadraticCurveTo(8 + billow * 0.5, -138, -74, -130);
    ctx.quadraticCurveTo(-50 + billow * 0.6, -180, -88, -233);
    ctx.closePath();
    ctx.fill();
    // Subtle stitched sail panel seams
    ctx.strokeStyle = hexAlpha("#7C5A3C", 0.22);
    ctx.lineWidth = 1.2;
    for (const rx of [-42, 0, 42]) {
      ctx.beginPath();
      ctx.moveTo(rx, -234);
      ctx.quadraticCurveTo(rx + billow * 0.82, -180, rx + 4, -131);
      ctx.stroke();
    }

    // Ornate carved wooden hull with bevel gradient & deck ribs
    const hullG = ctx.createLinearGradient(0, -82, 0, -8);
    hullG.addColorStop(0, "#5C3723");
    hullG.addColorStop(0.48, "#2B180F");
    hullG.addColorStop(1, "#120A07");
    ctx.fillStyle = hullG;
    ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.62);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-142, -16);
    ctx.quadraticCurveTo(-168, -56, -195, -92);
    ctx.lineTo(-145, -78);
    ctx.lineTo(145, -78);
    ctx.lineTo(195, -96);
    ctx.quadraticCurveTo(166, -54, 142, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Horizontal timber strakes + arched shelter cabin + warm lantern-lit portholes
    ctx.strokeStyle = hexAlpha(pal.accentWarm, 0.28);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-164, -56);
    ctx.lineTo(164, -56);
    ctx.moveTo(-152, -36);
    ctx.lineTo(152, -36);
    ctx.stroke();

    ctx.fillStyle = "#2A1810";
    ctx.fillRect(-74, -120, 148, 42);
    ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.48);
    ctx.strokeRect(-74, -120, 148, 42);
    for (const wx of [-44, 0, 44]) {
      const winGlow = ctx.createRadialGradient(wx, -98, 2, wx, -98, 24);
      winGlow.addColorStop(0, hexAlpha("#FEF3C7", 0.58));
      winGlow.addColorStop(0.45, hexAlpha("#F59E0B", 0.22));
      winGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = winGlow;
      ctx.beginPath();
      ctx.arc(wx, -98, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.arc(wx, -98, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4 Turbulent Ocean Swells with smooth quadratic crests & foaming whitecap highlights + C∞ storm spray mist
    for (let wl = 0; wl < 4; wl++) {
      const wyBase = hy - 26 + wl * 54;
      const wCol = oklchMix(pal.groundTop, pal.groundBottom, wl * 0.3);
      const wavePts: Array<{ x: number; y: number }> = [];
      for (let x = -28; x <= W + 28; x += 28) {
        const wy =
          wyBase +
          Math.sin(x * 0.015 + tSec * (2.2 + wl * 0.55) + wl * 1.4) * (20 + wl * 7) +
          NOISE_2D(x * 0.008, tSec * 0.7 + wl) * 14;
        wavePts.push({ x, y: wy });
      }
      const traceSmoothWave = () => {
        ctx.moveTo(wavePts[0].x, wavePts[0].y);
        for (let i = 1; i < wavePts.length - 1; i++) {
          const mx = (wavePts[i].x + wavePts[i + 1].x) * 0.5;
          const my = (wavePts[i].y + wavePts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(wavePts[i].x, wavePts[i].y, mx, my);
        }
        const last = wavePts[wavePts.length - 1];
        ctx.lineTo(last.x, last.y);
      };

      ctx.fillStyle = wCol;
      ctx.beginPath();
      ctx.moveTo(-28, H);
      ctx.lineTo(wavePts[0].x, wavePts[0].y);
      for (let i = 1; i < wavePts.length - 1; i++) {
        const mx = (wavePts[i].x + wavePts[i + 1].x) * 0.5;
        const my = (wavePts[i].y + wavePts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(wavePts[i].x, wavePts[i].y, mx, my);
      }
      const lastPt = wavePts[wavePts.length - 1];
      ctx.lineTo(lastPt.x, lastPt.y);
      ctx.lineTo(W + 28, H);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      traceSmoothWave();
      ctx.strokeStyle = hexAlpha("#E0F2FE", 0.36 - wl * 0.06);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    // Wind-driven sea-spray droplets rising off wave crests (smooth sine-window C∞ fade)
    ctx.save();
    for (let sp = 0; sp < 22; sp++) {
      const cyc = ((((tSec * (0.42 + (sp % 4) * 0.11) + sp * 0.17) % 1) + 1) % 1);
      const env = Math.sin(cyc * Math.PI);
      const sx = ((sp * 113 + tSec * 95) % (W + 120)) - 60;
      const sy = hy + 18 + (sp % 3) * 58 - cyc * 44;
      ctx.fillStyle = hexAlpha("#E0F2FE", 0.34 * env);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (sp % 3) * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (sid === "scene_shattering_iron_chains") {
    const { shotDur, physP } = getBeatShotWindow(beat, tSec);
    const ch = getChainBreakSample(physP);
    const chainCue = cueEnvelope(beat.cues, "chain_snap", tSec);
    const burstAmt = clamp01(ch.burst + chainCue * 0.45);
    const reliefGlow = Math.max(burstAmt, smoother01((physP - 0.14) / 0.25) * 0.45);

    // Warm golden liberation dawn aura & soft radial light rays behind the believer (ZERO thin 1px white circle!)
    if (reliefGlow > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rB = 340 + burstAmt * 110;
      const bg = ctx.createRadialGradient(cx, 905, 10, cx, 905, rB);
      bg.addColorStop(0, hexAlpha("#FFFBEB", reliefGlow * 0.72));
      bg.addColorStop(0.38, hexAlpha(pal.accentPrimary, reliefGlow * 0.34));
      bg.addColorStop(0.72, hexAlpha(pal.celestialGlow, reliefGlow * 0.12));
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(cx - rB, 905 - rB, rB * 2, rB * 2);

      // Soft feathered golden shockwave pulse only during active burst (delicate atmospheric ripple, zero stark ring!)
      if (burstAmt > 0.12) {
        const ringR = 85 + (1 - burstAmt) * 205;
        const ringG = ctx.createRadialGradient(cx, 905, Math.max(8, ringR - 38), cx, 905, ringR + 38);
        ringG.addColorStop(0, "rgba(255,244,194,0)");
        ringG.addColorStop(0.5, hexAlpha("#FDE68A", burstAmt * 0.2));
        ringG.addColorStop(1, "rgba(255,244,194,0)");
        ctx.fillStyle = ringG;
        ctx.beginPath();
        ctx.arc(cx, 905, ringR + 38, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Carved Stone Floor Anchor Blocks & Iron Mooring Rings at left/right floor margins
    for (const side of [-1, 1] as const) {
      const ax = cx + side * 350;
      const ay = hy + 42;
      ctx.save();
      // Contact shadow under anchor block
      const aShadow = ctx.createRadialGradient(ax, ay + 24, 6, ax, ay + 24, 58);
      aShadow.addColorStop(0, "rgba(0,0,0,0.58)");
      aShadow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aShadow;
      ctx.beginPath();
      ctx.ellipse(ax, ay + 24, 58, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Beveled carved stone plinth
      const stG = ctx.createLinearGradient(ax - 32, ay - 14, ax + 32, ay + 26);
      stG.addColorStop(0, "#334155");
      stG.addColorStop(0.5, "#1E293B");
      stG.addColorStop(1, "#0B1120");
      ctx.fillStyle = stG;
      ctx.beginPath();
      ctx.moveTo(ax - 28, ay - 10);
      ctx.lineTo(ax + 28, ay - 10);
      ctx.lineTo(ax + 36, ay + 24);
      ctx.lineTo(ax - 36, ay + 24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexAlpha(pal.specularHighlight, 0.25);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Forged iron mooring ring bolted to the stone block
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(ax, ay - 12, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#E2E8F0", 0.55);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ax, ay - 12, 13, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();
    }

    // Forged 3D-Beveled Heavy Dark Iron Chain Links with cast floor shadows & warm fracture sparks
    for (let li = 0; li < ch.links.length; li++) {
      const lk = ch.links[li];
      const lx = lk.x - rig.camPanX * 0.45;
      const ly = lk.y;
      const distFloor = Math.max(0, hy + 72 - ly);
      const shAlpha = clamp01(0.46 - distFloor / 520);
      if (shAlpha > 0.03) {
        ctx.fillStyle = `rgba(0,0,0,${shAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(lx, Math.max(ly + 14, hy + 68), 28 + distFloor * 0.04, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(lk.angle);

      // Outer dark forged iron silhouette
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 13.5;
      ctx.beginPath();
      ctx.roundRect(-27, -13, 54, 26, 12);
      ctx.stroke();

      // Main hammered gunmetal-iron body gradient
      const ironG = ctx.createLinearGradient(-26, -14, 26, 14);
      ironG.addColorStop(0, "#64748B");
      ironG.addColorStop(0.45, "#334155");
      ironG.addColorStop(1, "#1E293B");
      ctx.strokeStyle = ironG;
      ctx.lineWidth = 9.2;
      ctx.beginPath();
      ctx.roundRect(-27, -13, 54, 26, 12);
      ctx.stroke();

      // Warm liberation rim catchlight along upper metallic bevel
      const isCenterBroken = li === 4 || li === 5 || li === 6;
      ctx.strokeStyle = isCenterBroken && burstAmt > 0.06
        ? hexAlpha("#FEF08A", 0.5 + burstAmt * 0.48)
        : hexAlpha("#E2E8F0", 0.42);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-25, -12, 50, 22, 10);
      ctx.stroke();
      ctx.restore();
    }

    // Drifting golden liberation ember sparks rising after chain break
    if (reliefGlow > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let sp = 0; sp < 18; sp++) {
        const phase = ((((tSec * 0.42 + sp * 0.19) % 1) + 1) % 1);
        const sx = cx + Math.sin(sp * 2.3 + tSec * 1.4) * (70 + phase * 210);
        const sy = hy + 30 - phase * 420;
        const sa = Math.sin(phase * Math.PI) * reliefGlow * 0.85;
        ctx.fillStyle = hexAlpha(sp % 2 === 0 ? "#FFFBEB" : pal.accentWarm, sa);
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8 + (sp % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawArticulatedBeatActor(ctx, beat, tSec, p, shotDur, rig, cx, hy + 68, 1.02, undefined, burstAmt);
  } else if (sid === "scene_raging_fire_warning") {
    const flameCue = cueEnvelope(beat.cues, "flame_flare", tSec);
    // Framing Obsidian Volcanic Crag Cliffs & glowing fissure beneath organic billowing flames!
    const magmaR = 480;
    const mg = ctx.createRadialGradient(cx, hy + 80, 24, cx, hy + 110, magmaR);
    mg.addColorStop(0, hexAlpha("#FEF08A", 0.56 + flameCue * 0.22));
    mg.addColorStop(0.36, hexAlpha("#F97316", 0.36 + flameCue * 0.14));
    mg.addColorStop(0.7, hexAlpha("#991B1B", 0.18));
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.fillRect(cx - magmaR, hy + 110 - magmaR, magmaR * 2, magmaR * 2);

    ctx.save();
    // Keep flame fbm drift speed constant (avoid tSec * flameCue phase-whiplash!) and express flare via height/glow.
    // 4 smooth billowing organic flame curtains using quadratic midpoint curves (zero jagged sawtooth spikes!)
    const flameLayers = [
      { topCol: "#7F1D1D", midCol: "#B91C1C", botCol: "#3B0808", h: 385 + flameCue * 90, speed: 1.9, alpha: 0.92, baseOff: 88 },
      { topCol: "#DC2626", midCol: "#EA580C", botCol: "#5C1208", h: 300 + flameCue * 74, speed: 2.5, alpha: 0.88, baseOff: 96 },
      { topCol: "#FB923C", midCol: "#F59E0B", botCol: "#7C1D0B", h: 210 + flameCue * 55, speed: 3.1, alpha: 0.84, baseOff: 108 },
      { topCol: "#FEF08A", midCol: "#FBBF24", botCol: "#9A3412", h: 122 + flameCue * 36, speed: 3.6, alpha: 0.78, baseOff: 126 },
    ];
    for (let li = 0; li < flameLayers.length; li++) {
      const fl = flameLayers[li];
      const fPts: Array<{ x: number; y: number }> = [];
      for (let x = -32; x <= W + 32; x += 28) {
        const distFromCenter = Math.abs((x - W * 0.5) / (W * 0.58));
        const centerBoost = Math.max(0.28, 1 - distFromCenter * distFromCenter * 0.62);
        const wave = 0.5 + 0.5 * Math.sin(x * (0.017 + li * 0.004) + tSec * (1.8 + li * 0.45) + li * 1.9);
        const turb = 0.5 + 0.5 * fbm2D(x * 0.009 + li * 3.7, -tSec * fl.speed * 0.42, 3);
        const tongue = Math.pow(0.45 * wave + 0.55 * turb, 1.15);
        const fy = hy + fl.baseOff - tongue * fl.h * centerBoost;
        fPts.push({ x, y: fy });
      }
      const flG = ctx.createLinearGradient(0, hy + fl.baseOff - fl.h, 0, hy + fl.baseOff + 260);
      flG.addColorStop(0, hexAlpha(fl.topCol, fl.alpha));
      flG.addColorStop(0.42, hexAlpha(fl.midCol, fl.alpha));
      flG.addColorStop(0.78, hexAlpha(fl.botCol, fl.alpha * 0.92));
      flG.addColorStop(1, "#0B0403");
      ctx.fillStyle = flG;
      ctx.beginPath();
      ctx.moveTo(-32, H);
      ctx.lineTo(fPts[0].x, fPts[0].y);
      for (let i = 1; i < fPts.length - 1; i++) {
        const mx = (fPts[i].x + fPts[i + 1].x) * 0.5;
        const my = (fPts[i].y + fPts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(fPts[i].x, fPts[i].y, mx, my);
      }
      const lastF = fPts[fPts.length - 1];
      ctx.lineTo(lastF.x, lastF.y);
      ctx.lineTo(W + 32, H);
      ctx.closePath();
      ctx.fill();
    }

    // Molten fissure heat haze glow softening the foreground pit into volcanic rock
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pitGlow = ctx.createRadialGradient(cx, hy + 118, 18, cx, hy + 128, 360);
    pitGlow.addColorStop(0, hexAlpha("#FEF3C7", 0.36 + flameCue * 0.14));
    pitGlow.addColorStop(0.48, hexAlpha("#F97316", 0.18));
    pitGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pitGlow;
    ctx.fillRect(cx - 360, hy + 128 - 360, 720, 720);
    ctx.restore();

    // Sculpted Multi-Faceted Basalt Canyon Shoulders framing left & right foreground pit
    for (const side of [-1, 1]) {
      const edgeX = side === -1 ? -10 : W + 10;
      const cragG = ctx.createLinearGradient(
        side === -1 ? 260 : W - 260,
        hy,
        edgeX,
        hy + 220,
      );
      cragG.addColorStop(0, "#2C110B");
      cragG.addColorStop(0.35, "#170907");
      cragG.addColorStop(1, "#090303");
      ctx.fillStyle = cragG;
      ctx.beginPath();
      ctx.moveTo(edgeX, hy - 235);
      ctx.lineTo(side === -1 ? 118 : W - 125, hy - 160);
      ctx.lineTo(side === -1 ? 198 : W - 204, hy - 42);
      ctx.lineTo(side === -1 ? 252 : W - 246, hy + 52);
      ctx.lineTo(side === -1 ? 205 : W - 200, hy + 205);
      ctx.lineTo(side === -1 ? 240 : W - 235, H + 10);
      ctx.lineTo(edgeX, H + 10);
      ctx.closePath();
      ctx.fill();

      // Molten firelight rim ONLY on the flame-facing cliff silhouette edge
      ctx.strokeStyle = hexAlpha("#FB923C", 0.42 + flameCue * 0.16);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(side === -1 ? 118 : W - 125, hy - 160);
      ctx.lineTo(side === -1 ? 198 : W - 204, hy - 42);
      ctx.lineTo(side === -1 ? 252 : W - 246, hy + 52);
      ctx.lineTo(side === -1 ? 205 : W - 200, hy + 205);
      ctx.stroke();
    }

    for (let e = 0; e < 32; e++) {
      const baseX = 82 + ((e * 179) % 916);
      const ex = baseX + Math.sin(tSec * 2.2 + e) * 44;
      const yPhase = ((((tSec * (155 + (e % 5) * 35) + e * 97) % 760) + 760) % 760) / 760;
      const ey = hy + 55 - yPhase * 760;
      const fade = Math.sin(yPhase * Math.PI);
      ctx.fillStyle = hexAlpha("#FEF08A", 0.85 * fade);
      ctx.beginPath();
      ctx.arc(ex, ey, 2 + (e % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (sid === "scene_jannah_waterfall_oasis") {
    const waterCue = cueEnvelope(beat.cues, "water_ripple", tSec);
    // Towering Multi-Tier Mossy Canyon Cliffs + Tiered Double Cascade + Contrasting Oasis Palms & Rocky Shore Banks!
    const wfX = cx;
    const wfTopY = hy - 350;

    ctx.save();
    // Soft valley backlight mist behind the upper falls so cliffs have atmospheric separation
    const canyonGlow = ctx.createRadialGradient(wfX, wfTopY + 120, 20, wfX, wfTopY + 140, 390);
    canyonGlow.addColorStop(0, hexAlpha("#D1FAE5", 0.34));
    canyonGlow.addColorStop(0.5, hexAlpha("#34D399", 0.16));
    canyonGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = canyonGlow;
    ctx.fillRect(wfX - 390, wfTopY - 120, 780, 560);

    // Sculpted multi-tiered mossy canyon cliff shoulders (upper sunlit terrace + craggy lower rock face)
    const drawCliffShoulder = (side: -1 | 1) => {
      const edgeX = side === -1 ? -10 : W + 10;
      const cliffGrad = ctx.createLinearGradient(
        wfX + side * 90,
        wfTopY - 45,
        wfX + side * 360,
        hy + 15,
      );
      cliffGrad.addColorStop(0, oklchMix(pal.midPlane, "#0B5D47", 0.48));
      cliffGrad.addColorStop(0.45, oklchMix(pal.nearArchitecture, "#063D2E", 0.56));
      cliffGrad.addColorStop(1, "#042119");
      ctx.fillStyle = cliffGrad;
      ctx.beginPath();
      ctx.moveTo(edgeX, hy + 18);
      ctx.lineTo(edgeX, wfTopY - 78);
      ctx.quadraticCurveTo(wfX + side * 365, wfTopY - 62, wfX + side * 265, wfTopY - 44);
      ctx.lineTo(wfX + side * 208, wfTopY - 14);
      ctx.lineTo(wfX + side * 142, wfTopY - 6);
      ctx.lineTo(wfX + side * 98, wfTopY + 24);
      ctx.lineTo(wfX + side * 118, wfTopY + 135);
      ctx.lineTo(wfX + side * 102, wfTopY + 215);
      ctx.lineTo(wfX + side * 144, hy + 18);
      ctx.closePath();
      ctx.fill();

      // Sunlit hanging emerald moss cap along the top cliff rim
      const mossGrad = ctx.createLinearGradient(0, wfTopY - 78, 0, wfTopY + 24);
      mossGrad.addColorStop(0, hexAlpha("#6EE7B7", 0.44));
      mossGrad.addColorStop(0.6, hexAlpha("#10B981", 0.28));
      mossGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mossGrad;
      ctx.beginPath();
      ctx.moveTo(edgeX, wfTopY - 78);
      ctx.quadraticCurveTo(wfX + side * 365, wfTopY - 62, wfX + side * 265, wfTopY - 44);
      ctx.lineTo(wfX + side * 208, wfTopY - 14);
      ctx.lineTo(wfX + side * 142, wfTopY - 6);
      ctx.lineTo(wfX + side * 98, wfTopY + 24);
      ctx.lineTo(wfX + side * 148, wfTopY + 38);
      ctx.quadraticCurveTo(wfX + side * 270, wfTopY + 6, edgeX, wfTopY - 22);
      ctx.closePath();
      ctx.fill();

      // Secondary stepped crag buttress for genuine 2.5D cliff depth
      ctx.fillStyle = hexAlpha("#031914", 0.62);
      ctx.beginPath();
      ctx.moveTo(edgeX, hy + 20);
      ctx.lineTo(edgeX, wfTopY + 65);
      ctx.lineTo(wfX + side * 265, wfTopY + 92);
      ctx.lineTo(wfX + side * 195, wfTopY + 175);
      ctx.lineTo(wfX + side * 218, hy + 20);
      ctx.closePath();
      ctx.fill();

      // Subtle sunlit cliff edge rim stroke facing the waterfall
      ctx.strokeStyle = hexAlpha("#A7F3D0", 0.28);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wfX + side * 265, wfTopY - 44);
      ctx.lineTo(wfX + side * 208, wfTopY - 14);
      ctx.lineTo(wfX + side * 142, wfTopY - 6);
      ctx.lineTo(wfX + side * 98, wfTopY + 24);
      ctx.lineTo(wfX + side * 118, wfTopY + 135);
      ctx.stroke();
    };
    drawCliffShoulder(-1);
    drawCliffShoulder(1);

    // Flowing curved silver-emerald waterfall ribbons (arched lip + layered vertical streams + misty plunge!)
    const drawCascadeRibbon = (rx: number, rw: number, topY: number, botY: number) => {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const auraG = ctx.createLinearGradient(rx - rw * 0.9, topY, rx + rw * 0.9, topY);
      auraG.addColorStop(0, "rgba(0,0,0,0)");
      auraG.addColorStop(0.5, hexAlpha("#A7F3D0", 0.26));
      auraG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = auraG;
      ctx.fillRect(rx - rw * 0.9, topY - 12, rw * 1.8, botY - topY + 28);
      ctx.restore();

      const wfGrad = ctx.createLinearGradient(rx, topY - 10, rx, botY + 12);
      wfGrad.addColorStop(0, hexAlpha("#ECFDF5", 0.88));
      wfGrad.addColorStop(0.14, "#ECFDF5");
      wfGrad.addColorStop(0.42, hexAlpha("#A7F3D0", 0.88));
      wfGrad.addColorStop(0.78, hexAlpha("#6EE7B7", 0.78));
      wfGrad.addColorStop(1, hexAlpha("#ECFDF5", 0.05));
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.45, topY + 8);
      ctx.quadraticCurveTo(rx, topY - 14, rx + rw * 0.45, topY + 8);
      ctx.quadraticCurveTo(rx + rw * 0.65, (topY + botY) * 0.5, rx + rw * 0.58, botY + 8);
      ctx.quadraticCurveTo(rx, botY + 18, rx - rw * 0.58, botY + 8);
      ctx.quadraticCurveTo(rx - rw * 0.65, (topY + botY) * 0.5, rx - rw * 0.45, topY + 8);
      ctx.closePath();
      ctx.fill();

      // Internal silky vertical stream bands inside the cascade curtain
      for (let st = -2; st <= 2; st++) {
        const bx = rx + st * (rw * 0.19);
        const bw = rw * (0.14 - Math.abs(st) * 0.015);
        const stG = ctx.createLinearGradient(bx, topY, bx, botY);
        stG.addColorStop(0, hexAlpha("#FFFFFF", 0.42));
        stG.addColorStop(0.5, hexAlpha("#D1FAE5", 0.24));
        stG.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = stG;
        ctx.fillRect(bx - bw * 0.5, topY + 2, bw, botY - topY);
      }

      // Soft foaming crest lip where the upper river spills over the ledge (scaled elliptical radial = zero clip!)
      ctx.save();
      ctx.translate(rx, topY + 4);
      ctx.scale(1, 0.28);
      const lipR = rw * 0.62;
      const lipG = ctx.createRadialGradient(0, 0, 2, 0, 0, lipR);
      lipG.addColorStop(0, hexAlpha("#FFFFFF", 0.68));
      lipG.addColorStop(0.5, hexAlpha("#D1FAE5", 0.28));
      lipG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lipG;
      ctx.beginPath();
      ctx.arc(0, 0, lipR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCascadeRibbon(wfX - 14, 138, wfTopY + 6, hy + 18);
    drawCascadeRibbon(wfX + 48, 54, wfTopY + 55, hy + 22);

    // Animated glistening foam streaks down waterfall body (monotonic phase + smooth vertical sine fade = 0% time-warp/wrap pop!)
    ctx.lineWidth = 2.4;
    for (let s = 0; s < 14; s++) {
      const sx = wfX - 68 + ((s * 29) % 146);
      const yPhase = ((((s * 61 + tSec * 440 + waterCue * 42) % 300) + 300) % 300) / 300;
      const sy = wfTopY + 18 + yPhase * 300;
      ctx.strokeStyle = hexAlpha("#FFFFFF", (0.65 + waterCue * 0.18) * Math.sin(yPhase * Math.PI));
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + 36);
      ctx.stroke();
    }

    // Multi-layered Foaming Emerald Plunge Pool Mist Cloud + Expanding Ripples in Foreground
    const mistR = 260 + waterCue * 24;
    const mist = ctx.createRadialGradient(wfX, hy + 18, 14, wfX, hy + 22, mistR);
    mist.addColorStop(0, hexAlpha("#FFFFFF", 0.82));
    mist.addColorStop(0.28, hexAlpha("#D1FAE5", 0.58));
    mist.addColorStop(0.62, hexAlpha("#34D399", 0.24));
    mist.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mist;
    ctx.fillRect(wfX - mistR, hy + 22 - mistR, mistR * 2, mistR * 2);

    // Silky overlapping plunge spray mist puffs (scaled elliptical radial gradients = zero hard edges!)
    for (let pf = -3; pf <= 3; pf++) {
      const px2 = wfX + pf * 36 + Math.sin(tSec * 1.8 + pf * 1.4) * 8;
      const py2 = hy + 18 + Math.abs(pf) * 3 + Math.cos(tSec * 2.1 + pf) * 4;
      const pr = 78 - Math.abs(pf) * 9 + waterCue * 10;
      ctx.save();
      ctx.translate(px2, py2);
      ctx.scale(1, 0.44);
      const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, pr);
      pg.addColorStop(0, hexAlpha("#FFFFFF", 0.42 - Math.abs(pf) * 0.05));
      pg.addColorStop(0.45, hexAlpha("#D1FAE5", 0.18));
      pg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let r = 0; r < 4; r++) {
      const cyc = (((tSec * 0.58 + waterCue * 0.14 + r * 0.25) % 1) + 1) % 1;
      const rad = 75 + cyc * 240;
      const env = Math.sin(cyc * Math.PI) * (1 - cyc * 0.3);
      ctx.strokeStyle = hexAlpha("#D1FAE5", env * (0.58 + waterCue * 0.18));
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(wfX, hy + 72 + cyc * 65, rad, rad * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Lush flanking Date Palms (contrasting dark silhouette + sunlit emerald rim fronds) & sculpted mossy shore banks
    for (const side of [-1, 1]) {
      const px = wfX + side * 320;
      const py = hy + 96;
      const sway = Math.sin(tSec * 1.15 + (side === -1 ? 0 : 1.7)) * 12;
      const topX = px - side * 78 + sway;
      const topY = py - 268;

      // Sculpted organic rocky shore bank with sunlit moss crown (zero flat dark ovals!)
      const bankGrad = ctx.createLinearGradient(0, hy + 72, 0, hy + 188);
      bankGrad.addColorStop(0, "#0E4638");
      bankGrad.addColorStop(0.42, "#062A21");
      bankGrad.addColorStop(1, "#02130F");
      ctx.fillStyle = bankGrad;
      ctx.beginPath();
      ctx.moveTo(side === -1 ? -10 : W + 10, hy + 190);
      ctx.lineTo(side === -1 ? -10 : W + 10, hy + 76);
      ctx.quadraticCurveTo(px + side * 60, hy + 68, px - side * 12, hy + 98);
      ctx.quadraticCurveTo(px - side * 95, hy + 122, px - side * 135, hy + 158);
      ctx.quadraticCurveTo(px - side * 50, hy + 185, side === -1 ? -10 : W + 10, hy + 190);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexAlpha("#6EE7B7", 0.26);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(side === -1 ? -10 : W + 10, hy + 76);
      ctx.quadraticCurveTo(px + side * 60, hy + 68, px - side * 12, hy + 98);
      ctx.quadraticCurveTo(px - side * 95, hy + 122, px - side * 135, hy + 158);
      ctx.stroke();

      // Tapered gracefully curved date palm trunk anchored into the rocky bank
      const ctrlX = px - side * 18 + sway * 0.4;
      const ctrlY = py - 138;
      ctx.fillStyle = "#041A14";
      ctx.beginPath();
      ctx.moveTo(px - 11, py + 8);
      ctx.quadraticCurveTo(ctrlX - 6, ctrlY, topX - 4, topY);
      ctx.lineTo(topX + 4, topY);
      ctx.quadraticCurveTo(ctrlX + 6, ctrlY, px + 11, py + 8);
      ctx.closePath();
      ctx.fill();
      // Subtle sunlit trunk edge facing the waterfall glow
      ctx.strokeStyle = hexAlpha("#6EE7B7", 0.24);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px - side * 9, py + 4);
      ctx.quadraticCurveTo(ctrlX - side * 5, ctrlY, topX - side * 3, topY);
      ctx.stroke();

      // 9 Arching feathered date-palm fronds with contrasting sunlit upper-edge highlights
      const frondSpecs = [
        { ang: -2.75, len: 108, droop: 44 },
        { ang: -2.25, len: 118, droop: 36 },
        { ang: -1.78, len: 102, droop: 24 },
        { ang: -1.32, len: 104, droop: 24 },
        { ang: -0.82, len: 118, droop: 38 },
        { ang: -0.35, len: 106, droop: 46 },
        { ang: -2.98, len: 82, droop: 52 },
        { ang: -0.14, len: 84, droop: 54 },
        { ang: -1.55, len: 86, droop: 14 },
      ];
      for (let fi = 0; fi < frondSpecs.length; fi++) {
        const fs = frondSpecs[fi];
        const fSway = Math.sin(tSec * 1.45 + fi * 0.9 + side) * 0.045;
        const a = fs.ang + fSway;
        const tipX = topX + Math.cos(a) * fs.len;
        const tipY = topY + Math.sin(a) * fs.len + fs.droop;
        const midX = topX + Math.cos(a) * fs.len * 0.56;
        const midY = topY + Math.sin(a) * fs.len * 0.56 - 14 + fs.droop * 0.22;
        const nx = -Math.sin(a) * 10;
        const ny = Math.cos(a) * 10;

        ctx.fillStyle = "#031B14";
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(midX + nx, midY + ny, tipX, tipY);
        ctx.quadraticCurveTo(midX - nx * 0.55, midY - ny * 0.55, topX, topY);
        ctx.closePath();
        ctx.fill();

        // Sunlit emerald rim along top arch of each frond so silhouette pops crisply over the cliff!
        ctx.strokeStyle = hexAlpha("#6EE7B7", 0.36);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(midX + nx * 0.45, midY + ny * 0.45, tipX, tipY);
        ctx.stroke();
      }
    }
    ctx.restore();
  } else if (sid === "scene_mizan_scales_judgment") {
    // Monumental Sculpted Brass & Obsidian Mizan Scales set on a subtitle-clear Beveled Ceremonial Dais (clears y >= 1310 captions!)
    const tilt = Math.sin(p * Math.PI * 1.4) * 0.16 * Math.exp(-p * 0.6) + 0.11 * rig.reveal01;
    ctx.save();
    // Anchor plinth cleanly above subtitle corridor (`y = hy - 34` keeps 2-tier dais strictly above y=1265!)
    ctx.translate(cx, Math.min(hy - 34, 1188));

    // Soft grounded ambient occlusion shadow pool under obsidian dais
    ctx.save();
    ctx.translate(0, 62);
    ctx.scale(1, 0.22);
    const daisAO = ctx.createRadialGradient(0, 0, 30, 0, 0, 265);
    daisAO.addColorStop(0, "rgba(2, 5, 12, 0.70)");
    daisAO.addColorStop(0.6, "rgba(2, 5, 12, 0.28)");
    daisAO.addColorStop(1, "rgba(2, 5, 12, 0)");
    ctx.fillStyle = daisAO;
    ctx.beginPath();
    ctx.arc(0, 0, 265, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Compact 2-Tiered Beveled Obsidian Marble & Inlaid Gold Ceremonial Dais cleanly above subtitles
    for (let st = 1; st >= 0; st--) {
      const tw = 246 + st * 114;
      const ty = st * 28;
      const th = 30;
      // Top beveled marble shelf
      const topG = ctx.createLinearGradient(0, ty - 7, 0, ty + 5);
      topG.addColorStop(0, oklchMix("#334155", pal.accentPrimary, 0.16));
      topG.addColorStop(1, "#182132");
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.5 + 12, ty - 6);
      ctx.lineTo(tw * 0.5 - 12, ty - 6);
      ctx.lineTo(tw * 0.5, ty + 2);
      ctx.lineTo(-tw * 0.5, ty + 2);
      ctx.closePath();
      ctx.fill();

      // Front vertical obsidian marble riser with horizontal cylindrical shading
      const faceG = ctx.createLinearGradient(-tw * 0.5, ty, tw * 0.5, ty);
      faceG.addColorStop(0, "#080C15");
      faceG.addColorStop(0.25, oklchMix("#1E293B", "#0F172A", st * 0.25));
      faceG.addColorStop(0.5, oklchMix("#2A384F", "#141D2E", st * 0.28));
      faceG.addColorStop(0.75, oklchMix("#1E293B", "#0F172A", st * 0.25));
      faceG.addColorStop(1, "#060912");
      ctx.fillStyle = faceG;
      ctx.fillRect(-tw * 0.5, ty + 2, tw, th - 2);

      // Gold inlaid bevel trim line along top edge
      const trimG = ctx.createLinearGradient(-tw * 0.5, ty, tw * 0.5, ty);
      trimG.addColorStop(0, "rgba(217,155,56,0.08)");
      trimG.addColorStop(0.5, hexAlpha("#FDE68A", 0.58 - st * 0.12));
      trimG.addColorStop(1, "rgba(217,155,56,0.08)");
      ctx.strokeStyle = trimG;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.5, ty + 2);
      ctx.lineTo(tw * 0.5, ty + 2);
      ctx.stroke();
    }

    // Turned Multi-Ring Sculpted Brass Base Pedestal
    const baseG = ctx.createLinearGradient(-108, 0, 108, 0);
    baseG.addColorStop(0, "#5C2D0A");
    baseG.addColorStop(0.28, "#C98A2B");
    baseG.addColorStop(0.5, "#FFF4C2");
    baseG.addColorStop(0.72, "#B46F19");
    baseG.addColorStop(1, "#451A03");
    ctx.fillStyle = baseG;
    ctx.beginPath();
    ctx.ellipse(0, 1, 104, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -10, 70, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -23, 40, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Metallic Shaded Tapering Fluted Balance Column
    const colG = ctx.createLinearGradient(-20, 0, 20, 0);
    colG.addColorStop(0, "#6B340B");
    colG.addColorStop(0.28, "#D99B38");
    colG.addColorStop(0.48, "#FFFBEB");
    colG.addColorStop(0.7, "#B45309");
    colG.addColorStop(1, "#451A03");
    ctx.fillStyle = colG;
    ctx.beginPath();
    ctx.moveTo(-18, -21);
    ctx.lineTo(-12, -372);
    ctx.lineTo(12, -372);
    ctx.lineTo(18, -21);
    ctx.closePath();
    ctx.fill();

    // Turned brass decorative shaft collars
    for (const cy of [-114, -236, -334]) {
      const cw = cy === -334 ? 20 : 23;
      ctx.fillStyle = colG;
      ctx.beginPath();
      ctx.ellipse(0, cy, cw, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexAlpha("#FFFBEB", 0.45);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, cy, cw * 0.85, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    // Ornate Islamic Finial Spire & Beveled Fulcrum Medallion
    ctx.fillStyle = colG;
    ctx.beginPath();
    ctx.moveTo(0, -432);
    ctx.quadraticCurveTo(14, -400, 16, -380);
    ctx.lineTo(-16, -380);
    ctx.quadraticCurveTo(-14, -400, 0, -432);
    ctx.closePath();
    ctx.fill();

    const fulcG = ctx.createRadialGradient(-7, -374, 3, 0, -368, 26);
    fulcG.addColorStop(0, "#FFFBEB");
    fulcG.addColorStop(0.48, "#EAB308");
    fulcG.addColorStop(1, "#78350F");
    ctx.fillStyle = fulcG;
    ctx.beginPath();
    ctx.arc(0, -368, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexAlpha("#FFFBEB", 0.72);
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Tilting Sculpted Tapered Crossbar & 3D Hammered-Brass Hanging Scale Pans
    ctx.translate(0, -356);
    ctx.rotate(tilt);

    // Tapered ornamental brass beam (thicker at fulcrum, gracefully flared scrolled ends)
    const barG = ctx.createLinearGradient(0, -13, 0, 13);
    barG.addColorStop(0, "#FFFBEB");
    barG.addColorStop(0.42, "#EAB308");
    barG.addColorStop(0.85, "#92400E");
    barG.addColorStop(1, "#451A03");
    ctx.fillStyle = barG;
    ctx.beginPath();
    ctx.moveTo(-244, -4);
    ctx.quadraticCurveTo(-130, -11, 0, -12);
    ctx.quadraticCurveTo(130, -11, 244, -4);
    ctx.lineTo(244, 5);
    ctx.quadraticCurveTo(130, 10, 0, 11);
    ctx.quadraticCurveTo(-130, 10, -244, 5);
    ctx.closePath();
    ctx.fill();

    // Scrolled brass end finials & suspension rings
    for (const side of [-1, 1] as const) {
      const ex = side * 244;
      ctx.fillStyle = fulcG;
      ctx.beginPath();
      ctx.arc(ex, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(side * 224, 9, 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const side of [-1, 1] as const) {
      const px = side * 224;
      ctx.save();
      ctx.translate(px, 12);
      ctx.rotate(-tilt);

      // 3 Delicate linked golden chains suspending each hammered brass bowl
      const anchors: Array<[number, number]> = [
        [-64, 136],
        [0, 142],
        [64, 136],
      ];
      for (const [ax, ay] of anchors) {
        ctx.strokeStyle = hexAlpha("#D99B38", 0.82);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ax, ay);
        ctx.stroke();
        // Tiny golden chain-link glints along each strand
        ctx.fillStyle = hexAlpha("#FFFBEB", 0.72);
        for (let lk = 1; lk <= 5; lk++) {
          const u = lk / 6;
          ctx.beginPath();
          ctx.arc(ax * u, ay * u, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Recessed shadowed interior of the 3D hammered-brass bowl (gives true depth!)
      const rimY = 136;
      const bowlRx = 68;
      const innerG = ctx.createRadialGradient(0, rimY + 2, 6, 0, rimY, bowlRx);
      if (side === 1) {
        innerG.addColorStop(0, "#FFF4C2");
        innerG.addColorStop(0.55, "#B45309");
        innerG.addColorStop(1, "#451A03");
      } else {
        innerG.addColorStop(0, "#2A1809");
        innerG.addColorStop(0.65, "#45240A");
        innerG.addColorStop(1, "#78350F");
      }
      ctx.fillStyle = innerG;
      ctx.beginPath();
      ctx.ellipse(0, rimY, bowlRx, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Radiant Noor Light Orb cradled inside the right pan (drawn between back rim & front lip!)
      if (side === 1) {
        const orbBreath = 0.92 + 0.08 * Math.sin(tSec * 2.6);
        const orbR = 92 * orbBreath;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const orbHalo = ctx.createRadialGradient(0, rimY - 26, 6, 0, rimY - 26, orbR);
        orbHalo.addColorStop(0, "#FFFFFF");
        orbHalo.addColorStop(0.28, hexAlpha("#FEF3C7", 0.92));
        orbHalo.addColorStop(0.58, hexAlpha(pal.accentPrimary, 0.42));
        orbHalo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = orbHalo;
        ctx.beginPath();
        ctx.arc(0, rimY - 26, orbR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Crisp luminous inner core sphere
        const coreG = ctx.createRadialGradient(-8, rimY - 34, 3, 0, rimY - 26, 36);
        coreG.addColorStop(0, "#FFFFFF");
        coreG.addColorStop(0.65, "#FFFBEB");
        coreG.addColorStop(1, hexAlpha("#FDE68A", 0.85));
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(0, rimY - 26, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sculpted 3D hammered-brass convex underside bowl
      const panG = ctx.createLinearGradient(-bowlRx, rimY, bowlRx, rimY + 58);
      panG.addColorStop(0, "#78350F");
      panG.addColorStop(0.32, "#F5D076");
      panG.addColorStop(0.52, side === 1 ? "#FFFBEB" : "#FDE68A");
      panG.addColorStop(0.76, "#B45309");
      panG.addColorStop(1, "#451A03");
      ctx.fillStyle = panG;
      ctx.beginPath();
      ctx.moveTo(-bowlRx, rimY);
      ctx.bezierCurveTo(-bowlRx * 0.96, rimY + 62, bowlRx * 0.96, rimY + 62, bowlRx, rimY);
      ctx.ellipse(0, rimY, bowlRx, 12, 0, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // Burnished gold front rim lip highlight & turned bottom finial drop
      ctx.strokeStyle = hexAlpha("#FFFBEB", side === 1 ? 0.85 : 0.55);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, rimY, bowlRx, 12, 0, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(-8, rimY + 46);
      ctx.quadraticCurveTo(0, rimY + 64, 8, rimY + 46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (sid === "scene_sanctuary_doors_opening") {
    // Ornate Carved Stone Pointed Archway + Beveled Cedar & Brass Sanctuary Double Doors!
    const doorCue = cueEnvelope(beat.cues, "door_open", tSec);
    const open01 = Math.min(1, rig.reveal01 + doorCue * 0.35);
    const doorW = 195 * (1 - open01 * 0.64);
    const gateY = hy + 22;
    const gateH = 520;
    const halfSpan = 215;

    ctx.save();
    // Blazing golden sanctuary core light behind doors
    const coreR = 385;
    const core = ctx.createRadialGradient(cx, gateY - gateH * 0.48, 16, cx, gateY - gateH * 0.48, coreR);
    core.addColorStop(0, "#FFFBEB");
    core.addColorStop(0.45, hexAlpha(pal.accentPrimary, 0.72 * open01));
    core.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = core;
    ctx.fillRect(cx - coreR, gateY - gateH * 0.48 - coreR, coreR * 2, coreR * 2);

    // Carved Masonry Stone Arch Surround framing portal
    const springY = gateY - gateH * 0.65;
    const innerApexY = gateY - gateH - 38;
    const innerCtrlY = gateY - gateH - 12;

    // Beveled Left & Right Arched Cedar Double Doors shaped to the inner pointed arch (zero rectangles poking through stonework!)
    ctx.save();
    // Clip doors cleanly to the interior doorway opening so open leaves sit realistically inside the stone jambs
    ctx.beginPath();
    ctx.moveTo(cx - halfSpan, gateY);
    ctx.lineTo(cx - halfSpan, springY);
    ctx.quadraticCurveTo(cx - halfSpan, innerCtrlY, cx, innerApexY);
    ctx.quadraticCurveTo(cx + halfSpan, innerCtrlY, cx + halfSpan, springY);
    ctx.lineTo(cx + halfSpan, gateY);
    ctx.closePath();
    ctx.clip();

    for (const side of [-1, 1]) {
      const hingeX = cx + side * halfSpan;
      const edgeX = hingeX - side * doorW;
      const ctrlX = hingeX;
      // Arched top edge of each door leaf rises from hinge springline to inner edge apex
      const leafTopInnerY = innerApexY + (1 - open01 * 0.14) * 6;
      const woodG = ctx.createLinearGradient(hingeX, 0, edgeX, 0);
      woodG.addColorStop(0, "#1B0F0A");
      woodG.addColorStop(0.6, "#361F13");
      woodG.addColorStop(1, "#4E2E1C");
      ctx.fillStyle = woodG;
      ctx.strokeStyle = pal.accentPrimary;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(hingeX, gateY);
      ctx.lineTo(hingeX, springY);
      ctx.quadraticCurveTo(ctrlX, innerCtrlY + 8, edgeX, leafTopInnerY);
      ctx.lineTo(edgeX, gateY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Luminous inner-edge golden bounce highlight facing the open sanctuary core
      const bounceW = Math.min(22, doorW * 0.32);
      const bounceG = ctx.createLinearGradient(edgeX, 0, edgeX + side * bounceW, 0);
      bounceG.addColorStop(0, hexAlpha("#FFF4C2", 0.48 * open01));
      bounceG.addColorStop(1, "rgba(255, 244, 194, 0)");
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(hingeX, gateY);
      ctx.lineTo(hingeX, springY);
      ctx.quadraticCurveTo(ctrlX, innerCtrlY + 8, edgeX, leafTopInnerY);
      ctx.lineTo(edgeX, gateY);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = bounceG;
      ctx.fillRect(side === -1 ? edgeX - bounceW : edgeX, innerApexY - 12, bounceW, gateH + 40);
      ctx.restore();

      // Decorative recessed cedar panels, 8-point brass rosette & ring pull when leaf is wide enough
      if (doorW > 52) {
        const inset = Math.min(16, doorW * 0.18);
        const pOuterX = hingeX - side * inset;
        const pInnerX = edgeX + side * inset;
        const pMinX = Math.min(pOuterX, pInnerX);
        const pW = Math.abs(pInnerX - pOuterX);
        ctx.strokeStyle = hexAlpha(pal.celestialCore, 0.44);
        ctx.lineWidth = 1.8;
        // Upper arched panel
        ctx.beginPath();
        ctx.moveTo(pOuterX, gateY - gateH * 0.50);
        ctx.lineTo(pOuterX, springY + 14);
        ctx.quadraticCurveTo(pOuterX, innerCtrlY + 34, pInnerX, leafTopInnerY + 32);
        ctx.lineTo(pInnerX, gateY - gateH * 0.50);
        ctx.closePath();
        ctx.stroke();
        // Carved 8-point brass medallion rosette centered in upper arched panel
        const rSz = Math.min(16, pW * 0.36);
        if (rSz > 6) {
          const rCx = pMinX + pW * 0.5;
          const rCy = gateY - gateH * 0.68;
          ctx.save();
          ctx.translate(rCx, rCy);
          ctx.strokeStyle = hexAlpha("#FDE68A", 0.52);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-rSz * 0.65, -rSz * 0.65, rSz * 1.3, rSz * 1.3);
          ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-rSz * 0.65, -rSz * 0.65, rSz * 1.3, rSz * 1.3);
          ctx.restore();
        }
        // Lower rectangular panel
        ctx.strokeRect(pMinX, gateY - gateH * 0.44, pW, gateH * 0.36);
        // Forged brass ring knocker
        const pullX = edgeX + side * Math.min(22, doorW * 0.25);
        ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.82);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pullX, gateY - gateH * 0.43, 9.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Stone Pointed Archway Frame rendered OVER door hinge edges for crisp architectural grounding
    const archStoneG = ctx.createLinearGradient(cx, gateY - gateH - 85, cx, gateY);
    archStoneG.addColorStop(0, "#1E2534");
    archStoneG.addColorStop(0.55, "#151A25");
    archStoneG.addColorStop(1, "#0E121B");
    ctx.fillStyle = archStoneG;
    ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.65);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - halfSpan - 44, gateY);
    ctx.lineTo(cx - halfSpan - 44, springY);
    ctx.quadraticCurveTo(cx - halfSpan - 44, gateY - gateH - 56, cx, gateY - gateH - 86);
    ctx.quadraticCurveTo(cx + halfSpan + 44, gateY - gateH - 56, cx + halfSpan + 44, springY);
    ctx.lineTo(cx + halfSpan + 44, gateY);
    ctx.lineTo(cx + halfSpan, gateY);
    ctx.lineTo(cx + halfSpan, springY);
    ctx.quadraticCurveTo(cx + halfSpan, innerCtrlY, cx, innerApexY);
    ctx.quadraticCurveTo(cx - halfSpan, innerCtrlY, cx - halfSpan, springY);
    ctx.lineTo(cx - halfSpan, gateY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle golden arch crown keystone ornament
    ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.72);
    ctx.beginPath();
    ctx.moveTo(cx, gateY - gateH - 76);
    ctx.lineTo(cx + 12, gateY - gateH - 58);
    ctx.lineTo(cx, gateY - gateH - 44);
    ctx.lineTo(cx - 12, gateY - gateH - 58);
    ctx.closePath();
    ctx.fill();

    // 10-layer continuous Gaussian-weighted volumetric golden floor light spilling onto threshold (0% polygon banding!)
    const openingHalfW = Math.max(12, halfSpan - doorW);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const spillSteps = 10;
    for (let si = 0; si < spillSteps; si++) {
      const f = si / (spillSteps - 1); // 0 = widest soft scatter, 1 = tight bright core
      const topMul = 1.48 - f * 0.86;
      const botHalfW = 395 - f * 245;
      const spillLen = 405 - f * 155;
      const layerA = (0.032 + f * 0.052) * open01;
      const spillG = ctx.createLinearGradient(0, gateY - 8, 0, gateY + spillLen);
      spillG.addColorStop(0, hexAlpha("#FFF8D6", layerA));
      spillG.addColorStop(0.36, hexAlpha("#FDE08C", layerA * 0.58));
      spillG.addColorStop(0.76, hexAlpha(pal.accentPrimary, layerA * 0.18));
      spillG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spillG;
      ctx.beginPath();
      ctx.moveTo(cx - openingHalfW * topMul, gateY - 6);
      ctx.lineTo(cx + openingHalfW * topMul, gateY - 6);
      ctx.lineTo(cx + botHalfW, gateY + spillLen);
      ctx.lineTo(cx - botHalfW, gateY + spillLen);
      ctx.closePath();
      ctx.fill();
    }

    // Soft elliptical threshold light bloom melting the doorway sill into the ground
    ctx.save();
    ctx.translate(cx, gateY + 12);
    ctx.scale(1, 0.24);
    const sillR = Math.max(160, openingHalfW * 1.9);
    const sillG = ctx.createRadialGradient(0, 0, 12, 0, 0, sillR);
    sillG.addColorStop(0, hexAlpha("#FFFCE8", 0.34 * open01));
    sillG.addColorStop(0.45, hexAlpha("#F8D378", 0.14 * open01));
    sillG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sillG;
    ctx.beginPath();
    ctx.arc(0, 0, sillR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
    ctx.restore();

    drawArticulatedBeatActor(ctx, beat, tSec, p, getBeatShotWindow(beat, tSec).shotDur, rig, cx, hy + 82, 0.96, undefined, open01);
  } else if (sid === "scene_hourglass_passing_time") {
    // Ornate Architectural Brass, Walnut & Cut-Glass Hourglass grounded on desert stone plinth!
    const hgY = hy - 165;
    ctx.save();
    ctx.translate(cx, hgY);

    // Grounded desert sand contact shadow beneath the hourglass base
    const hgAo = ctx.createRadialGradient(0, 248, 35, 0, 248, 225);
    hgAo.addColorStop(0, "rgba(0,0,0,0.62)");
    hgAo.addColorStop(0.6, "rgba(0,0,0,0.24)");
    hgAo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hgAo;
    ctx.beginPath();
    ctx.ellipse(0, 248, 225, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich brushed antique-brass metallic gradient (ZERO harsh white 1px box borders!)
    const brassG = ctx.createLinearGradient(-156, 0, 156, 0);
    brassG.addColorStop(0, "#4A2208");
    brassG.addColorStop(0.24, "#B87A24");
    brassG.addColorStop(0.46, "#FFF4C2");
    brassG.addColorStop(0.68, "#C98A2B");
    brassG.addColorStop(0.88, "#78350F");
    brassG.addColorStop(1, "#3A1805");

    const walnutG = ctx.createLinearGradient(-156, 0, 156, 0);
    walnutG.addColorStop(0, "#1E1008");
    walnutG.addColorStop(0.35, "#3E2212");
    walnutG.addColorStop(0.55, "#52301B");
    walnutG.addColorStop(1, "#180C06");

    // Turned Fluted Brass Framing Pillars (drawn behind cornices with capital & base collars)
    for (const px of [-122, 122]) {
      const pilG = ctx.createLinearGradient(px - 9, 0, px + 9, 0);
      pilG.addColorStop(0, "#451A03");
      pilG.addColorStop(0.35, "#EAB308");
      pilG.addColorStop(0.55, "#FFF4C2");
      pilG.addColorStop(1, "#3B1503");
      ctx.fillStyle = pilG;
      ctx.fillRect(px - 7.5, -196, 15, 392);
      // Decorative turned rings at top, middle & bottom of each pillar
      for (const ry of [-184, 0, 184]) {
        ctx.fillStyle = pilG;
        ctx.beginPath();
        ctx.ellipse(px, ry, 13, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cut-Glass Bulb Path Helper (shared for clipping sand inside glass!)
    const traceGlassBulb = (inset = 0) => {
      const w = 104 - inset;
      const neck = Math.max(5, 11 - inset * 0.45);
      const topY = -194 + inset * 0.5;
      const botY = 194 - inset * 0.5;
      ctx.beginPath();
      ctx.moveTo(-w, topY);
      ctx.lineTo(w, topY);
      ctx.bezierCurveTo(w * 0.98, -74, neck + 28, -28, neck, 0);
      ctx.bezierCurveTo(neck + 28, 28, w * 0.98, 74, w, botY);
      ctx.lineTo(-w, botY);
      ctx.bezierCurveTo(-w * 0.98, 74, -(neck + 28), 28, -neck, 0);
      ctx.bezierCurveTo(-(neck + 28), -28, -w * 0.98, -74, -w, topY);
      ctx.closePath();
    };

    // Translucent Cut-Glass Optical Body Gradient
    const glassFillG = ctx.createRadialGradient(-28, -75, 12, 0, 0, 220);
    glassFillG.addColorStop(0, "rgba(255,248,225,0.22)");
    glassFillG.addColorStop(0.55, hexAlpha(pal.skyHorizon, 0.14));
    glassFillG.addColorStop(1, "rgba(20,16,28,0.34)");
    traceGlassBulb(0);
    ctx.fillStyle = glassFillG;
    ctx.fill();

    // Clipped Golden Sand Simulation inside Cut-Glass Bulb
    ctx.save();
    traceGlassBulb(5);
    ctx.clip();

    // Upper depleting sand with shaded concave draining funnel crater
    const rem = 1 - p * 0.65;
    const sandTopY = -28 - 112 * rem;
    const upperSandG = ctx.createLinearGradient(-85, sandTopY, 85, -4);
    upperSandG.addColorStop(0, "#B47119");
    upperSandG.addColorStop(0.42, "#F6D37B");
    upperSandG.addColorStop(0.7, "#E2A63C");
    upperSandG.addColorStop(1, "#854D0E");
    ctx.fillStyle = upperSandG;
    ctx.beginPath();
    ctx.moveTo(-98, sandTopY);
    ctx.quadraticCurveTo(0, sandTopY + 18 + (1 - rem) * 10, 98, sandTopY);
    ctx.lineTo(14, -2);
    ctx.lineTo(-14, -2);
    ctx.closePath();
    ctx.fill();

    // Subtle shadowed top funnel dimple ellipse
    ctx.fillStyle = "rgba(120, 62, 12, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, sandTopY + 4, 72 * Math.max(0.35, rem), 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shaded Conical Lower Growing Sand Mound (warm lit left slope + rich ochre right shadow slope)
    const botH = 44 + p * 98;
    const apexY = 192 - botH;
    const moundG = ctx.createLinearGradient(-96, apexY, 96, 192);
    moundG.addColorStop(0, "#854D0E");
    moundG.addColorStop(0.36, "#FDE68A");
    moundG.addColorStop(0.54, "#EAB308");
    moundG.addColorStop(1, "#713F12");
    ctx.fillStyle = moundG;
    ctx.beginPath();
    ctx.moveTo(-102, 194);
    ctx.bezierCurveTo(-54, 192 - botH * 0.42, -18, apexY + 4, 0, apexY);
    ctx.bezierCurveTo(18, apexY + 4, 54, 192 - botH * 0.42, 102, 194);
    ctx.closePath();
    ctx.fill();

    // Sparkling vertical falling golden sand stream & animated falling sand grains
    const streamG = ctx.createLinearGradient(0, -4, 0, apexY + 8);
    streamG.addColorStop(0, "#FFFBEB");
    streamG.addColorStop(0.5, "#FDE68A");
    streamG.addColorStop(1, "#F59E0B");
    ctx.fillStyle = streamG;
    ctx.fillRect(-2.2, -4, 4.4, apexY + 8);

    // Animated falling micro-grains + apex splash shimmer
    ctx.fillStyle = "#FFFBEB";
    for (let gr = 0; gr < 10; gr++) {
      const gy = ((((tSec * 290 + gr * 23) % Math.max(24, apexY + 6)) + Math.max(24, apexY + 6)) % Math.max(24, apexY + 6));
      const gx = Math.sin(gr * 3.1 + tSec * 14) * 2.1;
      ctx.beginPath();
      ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    const splashG = ctx.createRadialGradient(0, apexY, 1, 0, apexY, 16);
    splashG.addColorStop(0, "rgba(255,251,235,0.75)");
    splashG.addColorStop(1, "rgba(255,251,235,0)");
    ctx.fillStyle = splashG;
    ctx.beginPath();
    ctx.arc(0, apexY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cut-Glass Rim Refraction Edge & Dual Curved Specular Glass Highlights
    traceGlassBulb(0);
    const glassRimG = ctx.createLinearGradient(-104, -194, 104, 194);
    glassRimG.addColorStop(0, hexAlpha("#FFFBEB", 0.72));
    glassRimG.addColorStop(0.5, hexAlpha(pal.accentPrimary, 0.52));
    glassRimG.addColorStop(1, hexAlpha("#FFF4C2", 0.65));
    ctx.strokeStyle = glassRimG;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Primary curved specular glare on left glass wall + soft warm counter-glint on right
    ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-84, -166);
    ctx.bezierCurveTo(-78, -94, -46, -42, -20, -14);
    ctx.moveTo(-84, 164);
    ctx.bezierCurveTo(-78, 96, -46, 44, -20, 16);
    ctx.stroke();

    ctx.strokeStyle = "rgba(253, 230, 138, 0.28)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(82, -158);
    ctx.bezierCurveTo(76, -94, 48, -46, 22, -16);
    ctx.stroke();

    // Sculpted Chamfered Upper Brass & Walnut Cornice + Finial Cap
    ctx.fillStyle = walnutG;
    ctx.beginPath();
    ctx.roundRect(-142, -214, 284, 20, 4);
    ctx.fill();
    ctx.fillStyle = brassG;
    ctx.beginPath();
    ctx.roundRect(-146, -201, 292, 8, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-126, -226, 252, 13, 4);
    ctx.fill();
    // Subtle top specular bevel highlight
    ctx.fillStyle = "rgba(255,251,235,0.42)";
    ctx.fillRect(-118, -226, 236, 2);

    // Sculpted Multi-Tier Lower Walnut & Brass Architectural Base Pedestal
    ctx.fillStyle = brassG;
    ctx.beginPath();
    ctx.roundRect(-144, 194, 288, 9, 3);
    ctx.fill();
    ctx.fillStyle = walnutG;
    ctx.beginPath();
    ctx.roundRect(-148, 202, 296, 18, 4);
    ctx.fill();
    ctx.fillStyle = brassG;
    ctx.beginPath();
    ctx.roundRect(-162, 219, 324, 18, 5);
    ctx.fill();
    ctx.fillStyle = "rgba(255,251,235,0.34)";
    ctx.fillRect(-154, 219, 308, 2);

    ctx.restore();
  } else if (sid === "scene_olive_seed_barakah" || sid === "scene_autumn_tree_forgiving_leaves") {
    // Ancient Rooted Living Tree with Seamless Unified Compound Foliage Canopy & Sculpted Earth Terrace!
    const isOlive = sid === "scene_olive_seed_barakah";
    const grow = isOlive ? 0.42 + 0.58 * rig.reveal01 : 1.0;
    ctx.save();
    ctx.translate(cx, hy + 34);
    ctx.scale(grow, grow);

    // Soft ambient ground contact shadow under the stone terrace hillock
    const hillAo = ctx.createRadialGradient(0, 26, 20, 0, 26, 245);
    hillAo.addColorStop(0, "rgba(0,0,0,0.68)");
    hillAo.addColorStop(0.65, "rgba(0,0,0,0.28)");
    hillAo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hillAo;
    ctx.beginPath();
    ctx.ellipse(0, 26, 245, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Organic sculpted stone-and-earth terrace mound (zero flat dark oval!)
    const moundG = ctx.createLinearGradient(0, -18, 0, 36);
    moundG.addColorStop(0, isOlive ? "#263B2A" : "#3E2A1A");
    moundG.addColorStop(0.45, isOlive ? "#17231A" : "#24170F");
    moundG.addColorStop(1, "#0B0907");
    ctx.fillStyle = moundG;
    ctx.beginPath();
    ctx.moveTo(-215, 24);
    ctx.quadraticCurveTo(-130, -8, -48, -14);
    ctx.quadraticCurveTo(0, -20, 56, -12);
    ctx.quadraticCurveTo(138, -4, 215, 24);
    ctx.quadraticCurveTo(105, 42, 0, 38);
    ctx.quadraticCurveTo(-105, 42, -215, 24);
    ctx.closePath();
    ctx.fill();
    // Sunlit ridge rim along terrace top
    ctx.strokeStyle = hexAlpha(isOlive ? "#86EFAC" : "#F59E0B", 0.24);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-185, 16);
    ctx.quadraticCurveTo(-85, -10, 0, -16);
    ctx.quadraticCurveTo(92, -10, 185, 16);
    ctx.stroke();

    // Gnarled Rooted Trunk & Tapered Forking Limbs with warm directional bark rim highlight
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Outer bark silhouette
    ctx.strokeStyle = "#26170F";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-46, 8);
    ctx.quadraticCurveTo(-14, -8, -4, -92);
    ctx.moveTo(46, 8);
    ctx.quadraticCurveTo(14, -8, 4, -92);
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-12, -145, 6, -258);
    ctx.stroke();

    // Primary & secondary tapered boughs reaching naturally into crown
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(-2, -162);
    ctx.quadraticCurveTo(-78, -222, -138, -288);
    ctx.moveTo(4, -178);
    ctx.quadraticCurveTo(84, -238, 140, -296);
    ctx.moveTo(0, -208);
    ctx.quadraticCurveTo(-24, -268, -42, -328);
    ctx.moveTo(5, -214);
    ctx.quadraticCurveTo(34, -274, 52, -330);
    ctx.stroke();

    // Directional warm sunlit bark rim along right/upper trunk contour
    ctx.strokeStyle = hexAlpha(isOlive ? "#A3B18A" : "#D97706", 0.34);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.quadraticCurveTo(4, -135, 14, -242);
    ctx.moveTo(10, -182);
    ctx.quadraticCurveTo(84, -238, 134, -292);
    ctx.stroke();

    // Seamless Unified Compound Foliage Canopy (single-path union per tier = ZERO Venn-diagram overlap rings!)
    const crownLobes: Array<[number, number, number]> = [
      [0, -332, 114],
      [-126, -296, 88],
      [130, -298, 90],
      [-68, -372, 78],
      [74, -372, 78],
      [-172, -272, 54],
      [176, -274, 56],
      [-18, -408, 66],
      [34, -402, 62],
    ];
    const drawUnifiedCrownTier = (
      dx: number,
      dy: number,
      rScale: number,
      topCol: string,
      botCol: string,
      alpha: number,
      swayAmp: number,
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createLinearGradient(-40, -475, 65, -220);
      g.addColorStop(0, topCol);
      g.addColorStop(1, botCol);
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i < crownLobes.length; i++) {
        const [bx, by, br] = crownLobes[i];
        const swayX = Math.sin(tSec * 1.45 + bx * 0.025 + i * 0.7) * swayAmp;
        const swayY = Math.cos(tSec * 1.2 + i * 1.1) * (swayAmp * 0.35);
        const lx = bx + dx + swayX;
        const ly = by + dy + swayY;
        const lr = br * rScale;
        ctx.moveTo(lx + lr, ly);
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    };

    // Tier 1: Deep shaded core silhouette (grounds canopy volume & frames boughs)
    drawUnifiedCrownTier(
      -8,
      14,
      1.07,
      isOlive ? "#123526" : "#4A2711",
      isOlive ? "#081C14" : "#241308",
      0.98,
      3.5,
    );
    // Tier 2: Rich mid-tone unified canopy body
    drawUnifiedCrownTier(
      0,
      2,
      0.97,
      isOlive ? "#28654C" : "#A6531B",
      isOlive ? "#143A2B" : "#582C0F",
      0.96,
      4.5,
    );
    // Tier 3: Sunlit upper-right directional crown highlight (unified silhouette, zero internal circles!)
    drawUnifiedCrownTier(
      14,
      -14,
      0.79,
      isOlive ? "#6EE7B7" : "#FBBF24",
      isOlive ? "#2A7355" : "#B45309",
      0.58,
      5.2,
    );

    // Subtle sunlit leaf-cluster highlights nestled inside the upper crown for painterly texture
    ctx.save();
    for (let h = 0; h < 12; h++) {
      const ang = -Math.PI * 0.88 + (h / 11) * Math.PI * 0.76;
      const dist = 128 + (h % 3) * 28;
      const hx = 8 + Math.cos(ang) * dist + Math.sin(tSec * 1.6 + h) * 4;
      const hy2 = -310 + Math.sin(ang) * dist * 0.62;
      ctx.fillStyle = hexAlpha(isOlive ? "#A7F3D0" : "#FDE68A", 0.28 + (h % 2) * 0.14);
      ctx.beginPath();
      ctx.ellipse(hx, hy2, 16 + (h % 3) * 5, 7 + (h % 2) * 3, ang + Math.PI * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    // Floating / shedding golden leaves + fallen leaves on terrace ground (2D sine edge fade = 0% mid-air teleport!)
    for (let lf = 0; lf < 26; lf++) {
      const xPhase = ((((lf * 173 + tSec * (65 + (lf % 3) * 28)) % 980) + 980) % 980) / 980;
      const yPhase = ((((lf * 139 + tSec * 78) % 540) + 540) % 540) / 540;
      const lx = xPhase * 980 + 50;
      const ly = 640 + yPhase * 540;
      const edgeFade = Math.sin(xPhase * Math.PI) * Math.sin(yPhase * Math.PI);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(tSec * 2.1 + lf + Math.sin(tSec * 2.8 + lf) * 0.3);
      ctx.fillStyle = hexAlpha(pal.accentPrimary, 0.85 * edgeFade);
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (!beat.symbolicOnly && sid === "scene_autumn_tree_forgiving_leaves") {
      drawArticulatedBeatActor(ctx, beat, tSec, p, getBeatShotWindow(beat, tSec).shotDur, rig, cx - 165, hy + 68, 0.96);
    }
  } else if (sid === "scene_cave_boulder_relief") {
    // Rugged Multi-Crag Limestone Cave Cavern + Faceted Sunlit Rolling Boulder!
    const rollX = cx + rig.reveal01 * 215;
    ctx.save();
    // Angular rocky cavern surround (cut out faceted cave mouth polygon!)
    ctx.fillStyle = "#090B11";
    ctx.beginPath();
    ctx.rect(0, 0, W, hy + 22);
    ctx.moveTo(cx - 265, hy + 18);
    ctx.lineTo(cx - 245, hy - 145);
    ctx.lineTo(cx - 175, hy - 235);
    ctx.lineTo(cx - 48, hy - 275);
    ctx.lineTo(cx + 86, hy - 260);
    ctx.lineTo(cx + 210, hy - 185);
    ctx.lineTo(cx + 265, hy - 70);
    ctx.lineTo(cx + 275, hy + 18);
    ctx.closePath();
    ctx.fill("evenodd");

    // Jagged inner limestone rim highlights
    ctx.strokeStyle = hexAlpha(pal.accentWarm, 0.32);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 265, hy + 18);
    ctx.lineTo(cx - 245, hy - 145);
    ctx.lineTo(cx - 175, hy - 235);
    ctx.lineTo(cx - 48, hy - 275);
    ctx.lineTo(cx + 86, hy - 260);
    ctx.lineTo(cx + 210, hy - 185);
    ctx.lineTo(cx + 265, hy - 70);
    ctx.stroke();

    // Grounded heavy boulder contact shadow on limestone floor
    ctx.save();
    ctx.translate(rollX + 18, hy + 18);
    ctx.scale(1, 0.22);
    const bShadow = ctx.createRadialGradient(0, 0, 12, 0, 0, 225);
    bShadow.addColorStop(0, "rgba(0,0,0,0.82)");
    bShadow.addColorStop(0.65, "rgba(0,0,0,0.34)");
    bShadow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bShadow;
    ctx.beginPath();
    ctx.arc(0, 0, 225, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sculpted Multi-Faceted Heavy Limestone Boulder (directional cave dawn planes, zero flat stop-sign wireframe!)
    const bY = hy - 155;
    const bR = 192;
    const boulderPoly: Array<[number, number]> = [
      [rollX - 188, bY + 25],
      [rollX - 168, bY - 104],
      [rollX - 46, bY - 188],
      [rollX + 94, bY - 170],
      [rollX + 186, bY - 68],
      [rollX + 192, bY + 64],
      [rollX + 92, bY + 168],
      [rollX - 88, bY + 162],
    ];
    const bGrad = ctx.createRadialGradient(rollX - 82, bY - 72, 18, rollX + 20, bY + 24, bR * 1.25);
    bGrad.addColorStop(0, "#5B6472");
    bGrad.addColorStop(0.42, "#2A3342");
    bGrad.addColorStop(0.78, "#141A24");
    bGrad.addColorStop(1, "#080B10");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(boulderPoly[0][0], boulderPoly[0][1]);
    for (let i = 1; i < boulderPoly.length; i++) ctx.lineTo(boulderPoly[i][0], boulderPoly[i][1]);
    ctx.closePath();
    ctx.fill();

    // Internal sculpted stone facets clipped cleanly inside the boulder mass
    ctx.save();
    ctx.clip();
    // 1. Warm sunlit upper-left bevel facet catching cave opening rays
    const litFacetG = ctx.createLinearGradient(rollX - 185, bY - 170, rollX - 15, bY + 10);
    litFacetG.addColorStop(0, hexAlpha(pal.specularHighlight, 0.34));
    litFacetG.addColorStop(0.65, hexAlpha("#94A3B8", 0.14));
    litFacetG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = litFacetG;
    ctx.beginPath();
    ctx.moveTo(rollX - 188, bY + 25);
    ctx.lineTo(rollX - 168, bY - 104);
    ctx.lineTo(rollX - 46, bY - 188);
    ctx.lineTo(rollX + 28, bY - 82);
    ctx.lineTo(rollX - 48, bY + 18);
    ctx.closePath();
    ctx.fill();

    // 2. Deep shadowed lower-right basalt rock face for heavy 3D mass
    ctx.fillStyle = "rgba(4, 7, 13, 0.54)";
    ctx.beginPath();
    ctx.moveTo(rollX - 48, bY + 18);
    ctx.lineTo(rollX + 28, bY - 82);
    ctx.lineTo(rollX + 186, bY - 68);
    ctx.lineTo(rollX + 195, bY + 175);
    ctx.lineTo(rollX - 95, bY + 175);
    ctx.closePath();
    ctx.fill();

    // 3. Secondary upper-right angled ridge facet
    ctx.fillStyle = "rgba(30, 41, 59, 0.42)";
    ctx.beginPath();
    ctx.moveTo(rollX - 46, bY - 188);
    ctx.lineTo(rollX + 94, bY - 170);
    ctx.lineTo(rollX + 186, bY - 68);
    ctx.lineTo(rollX + 28, bY - 82);
    ctx.closePath();
    ctx.fill();

    // 4. Subtle carved limestone ridge creases & fissures
    ctx.strokeStyle = "rgba(255, 245, 220, 0.12)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rollX - 46, bY - 188);
    ctx.lineTo(rollX + 28, bY - 82);
    ctx.lineTo(rollX - 48, bY + 18);
    ctx.lineTo(rollX - 88, bY + 162);
    ctx.stroke();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.42)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(rollX + 28, bY - 82);
    ctx.lineTo(rollX + 126, bY + 24);
    ctx.lineTo(rollX + 92, bY + 168);
    ctx.stroke();
    ctx.restore();

    // Directional golden dawn rim light ONLY along the cave-facing upper-left boulder edges
    const rimG = ctx.createLinearGradient(rollX - 188, bY - 140, rollX + 80, bY + 120);
    rimG.addColorStop(0, hexAlpha("#FEF3C7", 0.72));
    rimG.addColorStop(0.55, hexAlpha(pal.specularHighlight, 0.44));
    rimG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.strokeStyle = rimG;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(rollX - 88, bY + 162);
    ctx.lineTo(rollX - 188, bY + 25);
    ctx.lineTo(rollX - 168, bY - 104);
    ctx.lineTo(rollX - 46, bY - 188);
    ctx.lineTo(rollX + 94, bY - 170);
    ctx.stroke();
    ctx.restore();
  } else if (sid === "scene_trial_clouds_parting_beam") {
    const lightCue = cueEnvelope(beat.cues, "light_bloom", tSec);
    const partAmt = smoother01(0.35 + rig.reveal01 * 0.65);

    // Dramatic Multi-Layered Parting Storm Cloud Banks flanking the heavenly light break with silver-gold backlit rims!
    ctx.save();
    const drawPartedCloudBank = (side: -1 | 1) => {
      const shiftX = side * (175 + partAmt * 120 + Math.sin(tSec * 0.45 + side) * 12);
      const bankX = cx + shiftX;
      const bankY = 505;
      const puffs = [
        { ox: side * 85, oy: -64, rx: 245, ry: 88, a: 0.72, rim: 0.24 },
        { ox: side * 22, oy: -8, rx: 210, ry: 78, a: 0.64, rim: 0.42 },
        { ox: side * 120, oy: 24, rx: 225, ry: 74, a: 0.58, rim: 0.18 },
        { ox: -side * 12, oy: 42, rx: 165, ry: 58, a: 0.52, rim: 0.48 },
      ];
      for (const cl of puffs) {
        const x0 = bankX + cl.ox;
        const y0 = bankY + cl.oy;
        ctx.save();
        ctx.translate(x0, y0);
        ctx.scale(1, cl.ry / cl.rx);
        const cg = ctx.createRadialGradient(-side * cl.rx * 0.16, cl.rx * 0.1, cl.rx * 0.06, 0, 0, cl.rx);
        cg.addColorStop(0, hexAlpha(oklchMix("#142038", pal.celestialGlow, 0.16), cl.a));
        cg.addColorStop(0.55, hexAlpha("#0A1120", cl.a * 0.78));
        cg.addColorStop(0.84, hexAlpha("#070C17", cl.a * 0.24));
        cg.addColorStop(1, "rgba(7,12,23,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, cl.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Warm silver-gold backlit cloud rim facing the central heavenly light shaft
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rimX = x0 - side * cl.rx * 0.42;
        const rimY = y0 + cl.ry * 0.18;
        ctx.translate(rimX, rimY);
        ctx.scale(1, (cl.ry * 0.72) / (cl.rx * 0.52));
        const rimR = cl.rx * 0.52;
        const rimG = ctx.createRadialGradient(0, 0, 4, 0, 0, rimR);
        rimG.addColorStop(0, hexAlpha("#FFFBEB", (cl.rim + lightCue * 0.22) * 0.36));
        rimG.addColorStop(0.55, hexAlpha(pal.accentWarm, (cl.rim + lightCue * 0.18) * 0.15));
        rimG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rimG;
        ctx.beginPath();
        ctx.arc(0, 0, rimR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    drawPartedCloudBank(-1);
    drawPartedCloudBank(1);
    ctx.restore();

    // Sculpted Pointed Islamic Sanctuary Stone Archway with beveled masonry pilasters & luminous inner reveal
    ctx.save();
    const archG = ctx.createLinearGradient(cx - 185, hy - 295, cx + 185, hy + 12);
    archG.addColorStop(0, "#192338");
    archG.addColorStop(0.5, "#0B1120");
    archG.addColorStop(1, "#182236");
    ctx.fillStyle = archG;
    ctx.beginPath();
    ctx.moveTo(cx - 186, hy + 10);
    ctx.lineTo(cx - 186, hy - 142);
    ctx.quadraticCurveTo(cx - 182, hy - 252, cx, hy - 304);
    ctx.quadraticCurveTo(cx + 182, hy - 252, cx + 186, hy - 142);
    ctx.lineTo(cx + 186, hy + 10);
    ctx.lineTo(cx + 132, hy + 10);
    ctx.lineTo(cx + 132, hy - 128);
    ctx.quadraticCurveTo(cx + 128, hy - 208, cx, hy - 248);
    ctx.quadraticCurveTo(cx - 128, hy - 208, cx - 132, hy - 128);
    ctx.lineTo(cx - 132, hy + 10);
    ctx.closePath();
    ctx.fill();

    // Warm golden backlight catching the inner pointed intrados of the sanctuary arch
    ctx.strokeStyle = hexAlpha("#FEF3C7", 0.56 + lightCue * 0.24);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 132, hy + 8);
    ctx.lineTo(cx - 132, hy - 128);
    ctx.quadraticCurveTo(cx - 128, hy - 208, cx, hy - 248);
    ctx.quadraticCurveTo(cx + 128, hy - 208, cx + 132, hy - 128);
    ctx.lineTo(cx + 132, hy + 8);
    ctx.stroke();

    // Subtle stone base plinth blocks anchoring left/right archway piers
    for (const side of [-1, 1] as const) {
      const px = cx + side * 159;
      ctx.fillStyle = "#111827";
      ctx.fillRect(px - 34, hy - 8, 68, 20);
      ctx.strokeStyle = hexAlpha(pal.accentPrimary, 0.28);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(px - 34, hy - 8, 68, 20);
    }

    // 12-layer Gaussian-feathered courtyard light spill + luminous archway threshold pool (ZERO hard trapezoid edges!)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pathLayers = 12;
    for (let li = 0; li < pathLayers; li++) {
      const f = li / (pathLayers - 1);
      const topHalf = 132 - f * 64;
      const botHalf = 360 - f * 170;
      const botY = H - 120 - f * 70;
      const peakA = (0.024 + f * 0.032) * (1 + lightCue * 0.55);
      const pathG = ctx.createLinearGradient(0, hy, 0, botY);
      pathG.addColorStop(0, hexAlpha(pal.accentWarm, peakA));
      pathG.addColorStop(0.52, hexAlpha(pal.accentPrimary, peakA * 0.44));
      pathG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pathG;
      ctx.beginPath();
      ctx.moveTo(cx - topHalf, hy + 4);
      ctx.lineTo(cx + topHalf, hy + 4);
      ctx.lineTo(cx + botHalf, botY);
      ctx.lineTo(cx - botHalf, botY);
      ctx.closePath();
      ctx.fill();
    }

    // Elliptical luminous archway threshold light pool
    ctx.save();
    ctx.translate(cx, hy + 46);
    ctx.scale(1, 0.28);
    const archPool = ctx.createRadialGradient(0, 0, 10, 0, 0, 230);
    archPool.addColorStop(0, hexAlpha(pal.celestialCore, 0.30 + lightCue * 0.14));
    archPool.addColorStop(0.55, hexAlpha(pal.accentWarm, 0.12));
    archPool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = archPool;
    ctx.beginPath();
    ctx.arc(0, 0, 230, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Softly feathered flagstone perspective rings
    for (let st = 1; st <= 4; st++) {
      const sy = hy + st * 92;
      const hw = 105 + st * 48;
      const sg = ctx.createLinearGradient(cx - hw, sy, cx + hw, sy);
      sg.addColorStop(0, "rgba(0,0,0,0)");
      sg.addColorStop(0.28, hexAlpha(pal.specularHighlight, 0.15));
      sg.addColorStop(0.72, hexAlpha(pal.specularHighlight, 0.15));
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - hw, sy);
      ctx.lineTo(cx + hw, sy);
      ctx.stroke();
    }
    ctx.restore();

    drawArticulatedBeatActor(ctx, beat, tSec, p, getBeatShotWindow(beat, tSec).shotDur, rig, cx, hy + 68, 1.02, undefined, lightCue);

    ctx.save();
    for (let m = 0; m < 28; m++) {
      const xPhase = ((((m * 211 + tSec * 28) % 980) + 980) % 980) / 980;
      const yPhase = ((((m * 167 - tSec * 34) % 580) + 580) % 580) / 580;
      const mx = xPhase * 980 + 50;
      const my = 560 + yPhase * 580;
      const ma = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * 2.6 + m))) * Math.sin(xPhase * Math.PI) * Math.sin(yPhase * Math.PI);
      ctx.fillStyle = hexAlpha(pal.accentWarm, ma);
      ctx.beginPath();
      ctx.arc(mx, my, 2.0 + (m % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    // Fallback safety (should never be reached for any of the 42 catalog scenes)
    drawArticulatedBeatActor(ctx, beat, tSec, p, getBeatShotWindow(beat, tSec).shotDur, rig);
  }
}

const SPECIALIZED_SCENE_IDS = new Set<TikTokCinemaSceneId>([
  "safi_spotlight_believer_mist",
  "safi_spiral_erase_sins",
  "safi_warning_steps_beam",
  "safi_cracking_speech_bubble",
  "safi_seven_orbs_grave_light",
  "safi_breaking_gold_chain_ring",
  "sabr_moonlight_prayer_dua",
  "sabr_barrier_estrangement",
  "sabr_grand_arch_chandeliers",
  "sabr_masjid_brothers_salam",
  "sabr_warm_room_nasiha",
  "sabr_golden_deeds_spotlight",
  "sabr_melting_candle_sacrifice",
  "sabr_rainy_road_safar_car",
  "sabr_bridge_over_chasm",
  "sabr_tahajjud_wakeup_night",
  "sabr_phone_vs_quran",
  "sabr_heavy_boulder_relief",
  "scene_rain_storm_mercy",
  "scene_reading_book_sanctuary",
  "scene_epic_halal_battle",
  "scene_ocean_tempest_ark",
  "scene_shattering_iron_chains",
  "scene_raging_fire_warning",
  "scene_jannah_waterfall_oasis",
  "scene_mizan_scales_judgment",
  "scene_sanctuary_doors_opening",
  "scene_hourglass_passing_time",
  "scene_olive_seed_barakah",
  "scene_autumn_tree_forgiving_leaves",
  "scene_cave_boulder_relief",
  "scene_trial_clouds_parting_beam",
]);

export function hasBespokeSceneRenderer(sceneId: TikTokCinemaSceneId): boolean {
  return SPECIALIZED_SCENE_IDS.has(sceneId) || isNoor90SetPiece(sceneId);
}

function drawForegroundCinemaFramingAndScrims(
  ctx: any,
  beat: TikTokCinemaBeat,
  _rig: ScrubbedRigState,
) {
  const pal = beat.palette;

  // Plane 6: Seamless 6-stop C2 smootherstep cinema edge vignette (ZERO Mach-band vertical stripes!)
  ctx.save();
  const sideFeatherW = 195;
  const sideStops: ReadonlyArray<readonly [number, number]> = [
    [0.0, 0.44],
    [0.18, 0.34],
    [0.38, 0.21],
    [0.58, 0.10],
    [0.78, 0.032],
    [1.0, 0.0],
  ];
  const leftVig = ctx.createLinearGradient(0, 0, sideFeatherW, 0);
  for (const [pos, a] of sideStops) {
    leftVig.addColorStop(pos, a > 0 ? hexAlpha(pal.vignetteDark, a) : "rgba(0,0,0,0)");
  }
  ctx.fillStyle = leftVig;
  ctx.fillRect(0, 0, sideFeatherW, H);

  const rightVig = ctx.createLinearGradient(W, 0, W - sideFeatherW, 0);
  for (const [pos, a] of sideStops) {
    rightVig.addColorStop(pos, a > 0 ? hexAlpha(pal.vignetteDark, a) : "rgba(0,0,0,0)");
  }
  ctx.fillStyle = rightVig;
  ctx.fillRect(W - sideFeatherW, 0, sideFeatherW, H);

  // Top Title Readability Scrim (`y = 0..475`) with smooth C2 falloff (zero horizontal band line)
  const topScrim = ctx.createLinearGradient(0, 0, 0, 475);
  topScrim.addColorStop(0.0, hexAlpha(pal.vignetteDark, 0.78));
  topScrim.addColorStop(0.28, hexAlpha(pal.vignetteDark, 0.56));
  topScrim.addColorStop(0.56, hexAlpha(pal.vignetteDark, 0.28));
  topScrim.addColorStop(0.80, hexAlpha(pal.vignetteDark, 0.08));
  topScrim.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, W, 475);

  // Bottom Karaoke Subtitle Scrim (`y = 1300..1920`, preserves mirror floor reflections at `y = 1150..1300`!)
  const botScrim = ctx.createLinearGradient(0, 1300, 0, H);
  botScrim.addColorStop(0.0, "rgba(0,0,0,0)");
  botScrim.addColorStop(0.18, hexAlpha(pal.vignetteDark, 0.16));
  botScrim.addColorStop(0.42, hexAlpha(pal.vignetteDark, 0.48));
  botScrim.addColorStop(0.72, hexAlpha(pal.vignetteDark, 0.74));
  botScrim.addColorStop(1.0, hexAlpha(pal.vignetteDark, 0.88));
  ctx.fillStyle = botScrim;
  ctx.fillRect(0, 1300, W, H - 1300);
  ctx.restore();
}

function drawBedroomStage(ctx: any, cx: number, groundY: number, tSec = 0) {
  // 1. Deep tahajjud midnight bedroom wall gradient
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, "#050914");
  sky.addColorStop(0.55, "#0B1326");
  sky.addColorStop(1, "#13203C");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, groundY);

  // Subtle architectural wall wainscoting / baseboard
  ctx.fillStyle = "rgba(7, 11, 22, 0.55)";
  ctx.fillRect(0, groundY - 120, W, 120);
  ctx.strokeStyle = "rgba(148, 179, 224, 0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY - 120);
  ctx.lineTo(W, groundY - 120);
  ctx.stroke();

  // 2. Arched Islamic night window positioned cleanly inside frame (never clips crescent moon!)
  const wx = cx + 98;
  const wy = 455;
  const ww = 212;
  const wh = 290;
  const archR = ww * 0.5;
  const archCy = wy + archR;

  const traceWindowArch = () => {
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    ctx.lineTo(wx, archCy);
    ctx.quadraticCurveTo(wx, wy + 12, wx + ww * 0.5, wy);
    ctx.quadraticCurveTo(wx + ww, wy + 12, wx + ww, archCy);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.closePath();
  };

  // Outer window frame glow on wall
  const wallMoonGlow = ctx.createRadialGradient(
    wx + ww * 0.5,
    wy + wh * 0.42,
    30,
    wx + ww * 0.5,
    wy + wh * 0.48,
    340,
  );
  wallMoonGlow.addColorStop(0, "rgba(186, 214, 255, 0.22)");
  wallMoonGlow.addColorStop(0.55, "rgba(110, 152, 220, 0.08)");
  wallMoonGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wallMoonGlow;
  ctx.fillRect(wx - 220, wy - 140, ww + 440, wh + 380);

  // Window night sky interior clipped to Islamic pointed arch
  ctx.save();
  traceWindowArch();
  ctx.clip();
  const nightSky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  nightSky.addColorStop(0, "#0A1733");
  nightSky.addColorStop(0.58, "#162C59");
  nightSky.addColorStop(1, "#223E74");
  ctx.fillStyle = nightSky;
  ctx.fillRect(wx, wy, ww, wh);

  // Twinkling stars visible through the window
  const stars: Array<[number, number, number]> = [
    [0.2, 0.22, 1.5],
    [0.34, 0.36, 1.2],
    [0.78, 0.2, 1.7],
    [0.84, 0.45, 1.3],
    [0.25, 0.56, 1.4],
    [0.52, 0.16, 1.6],
    [0.64, 0.52, 1.1],
  ];
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy, sr] = stars[i];
    const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(tSec * (1.5 + i * 0.35) + i * 2.1));
    ctx.fillStyle = `rgba(236, 245, 255, ${tw.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx + sx * ww, wy + sy * wh, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous crescent moon centered cleanly in upper-right of window
  const mx = wx + ww * 0.6;
  const my = wy + wh * 0.33;
  const moonHalo = ctx.createRadialGradient(mx, my, 8, mx, my, 76);
  moonHalo.addColorStop(0, "rgba(241, 248, 255, 0.58)");
  moonHalo.addColorStop(0.4, "rgba(186, 214, 255, 0.20)");
  moonHalo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(mx, my, 76, 0, Math.PI * 2);
  ctx.fill();

  // True vector Islamic crescent moon (zero dark cutout disk over the halo!)
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(-0.34);
  ctx.fillStyle = "#F8FBFF";
  ctx.beginPath();
  ctx.arc(0, 0, 24, -Math.PI * 0.54, Math.PI * 0.54, false);
  ctx.quadraticCurveTo(15, 13, 14, 0);
  ctx.quadraticCurveTo(15, -13, Math.cos(-Math.PI * 0.54) * 24, Math.sin(-Math.PI * 0.54) * 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle distant silhouette rooftops / cypress tips at window sill
  ctx.fillStyle = "#091326";
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + wh - 24);
  ctx.lineTo(wx + 42, wy + wh - 32);
  ctx.lineTo(wx + 66, wy + wh - 18);
  ctx.quadraticCurveTo(wx + 115, wy + wh - 52, wx + 158, wy + wh - 18);
  ctx.lineTo(wx + ww, wy + wh - 28);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath();
  ctx.fill();

  // Delicate window mullion bars
  ctx.strokeStyle = "rgba(15, 23, 42, 0.78)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.5, wy + 10);
  ctx.lineTo(wx + ww * 0.5, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.62);
  ctx.lineTo(wx + ww, wy + wh * 0.62);
  ctx.stroke();
  ctx.restore();

  // Window stone arch surround & sill
  ctx.save();
  traceWindowArch();
  ctx.strokeStyle = "#1F2E49";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = "rgba(191, 219, 254, 0.28)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#263757";
  ctx.beginPath();
  ctx.roundRect(wx - 14, wy + wh - 4, ww + 28, 15, 4);
  ctx.fill();
  ctx.restore();

  // 3. Polished dark midnight bedroom floor
  const floor = ctx.createLinearGradient(0, groundY, 0, H);
  floor.addColorStop(0, "#101B32");
  floor.addColorStop(0.28, "#0A1020");
  floor.addColorStop(1, "#04060D");
  ctx.fillStyle = floor;
  ctx.fillRect(0, groundY, W, H - groundY);

  // Soft horizon baseboard seam
  const seamG = ctx.createLinearGradient(0, groundY - 3, 0, groundY + 6);
  seamG.addColorStop(0, "rgba(0,0,0,0)");
  seamG.addColorStop(0.5, "rgba(147, 197, 253, 0.16)");
  seamG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = seamG;
  ctx.fillRect(0, groundY - 3, W, 9);

  // 4. 8-layer silky volumetric diagonal moonlight shaft cascading from window onto prayer rug
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const shaftPulse = 0.92 + 0.08 * Math.sin(tSec * 0.75);
  for (let si = 0; si < 8; si++) {
    const f = si / 7;
    const pad = 62 - f * 82;
    const alpha = (0.022 + f * 0.016) * shaftPulse;
    const sg = ctx.createLinearGradient(wx + ww * 0.5, wy + 90, cx + 65, groundY + 45);
    sg.addColorStop(0, "rgba(196, 224, 255, 0)");
    sg.addColorStop(0.18, `rgba(196, 224, 255, ${alpha.toFixed(4)})`);
    sg.addColorStop(0.76, `rgba(165, 205, 255, ${(alpha * 0.55).toFixed(4)})`);
    sg.addColorStop(1, "rgba(147, 197, 253, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(wx - pad * 0.28, wy + wh - 6);
    ctx.lineTo(wx + ww + pad * 0.28, wy + wh - 6);
    ctx.lineTo(cx + 215 + pad, groundY + 45);
    ctx.lineTo(cx - 55 - pad, groundY + 45);
    ctx.closePath();
    ctx.fill();
  }

  // Luminous moonlight puddle on the floor around the prayer rug
  ctx.save();
  ctx.translate(cx + 88, groundY + 8);
  ctx.scale(1, 0.25);
  const moonPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 195);
  moonPool.addColorStop(0, "rgba(214, 234, 255, 0.24)");
  moonPool.addColorStop(0.55, "rgba(147, 197, 253, 0.09)");
  moonPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonPool;
  ctx.beginPath();
  ctx.arc(0, 0, 195, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // 5. Layered bed silhouette on left with headboard, draped quilt, pillow & warm nightstand ember
  const bedX = cx - 345;
  const bedW = 215;
  // Floor contact shadow under bed
  ctx.fillStyle = "rgba(2, 4, 10, 0.72)";
  ctx.beginPath();
  ctx.ellipse(bedX + bedW * 0.5, groundY + 4, bedW * 0.55, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle warm dim bedside candle/lamp glow behind headboard
  const lampGlow = ctx.createRadialGradient(bedX - 24, groundY - 96, 4, bedX - 24, groundY - 96, 95);
  lampGlow.addColorStop(0, "rgba(245, 188, 92, 0.28)");
  lampGlow.addColorStop(0.5, "rgba(217, 138, 48, 0.08)");
  lampGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(bedX - 24, groundY - 96, 95, 0, Math.PI * 2);
  ctx.fill();

  // Wooden headboard & frame
  ctx.fillStyle = "#162033";
  ctx.beginPath();
  ctx.roundRect(bedX - 8, groundY - 122, 18, 122, [6, 6, 0, 0]);
  ctx.fill();
  ctx.fillStyle = "#1B2840";
  ctx.fillRect(bedX + 6, groundY - 34, bedW - 10, 22);
  ctx.fillStyle = "#101829";
  ctx.fillRect(bedX + 12, groundY - 12, 12, 12);
  ctx.fillRect(bedX + bedW - 22, groundY - 12, 12, 12);

  // Mattress & draped blanket with soft moonlight top edge
  const blanketG = ctx.createLinearGradient(bedX, groundY - 76, bedX + bedW, groundY - 20);
  blanketG.addColorStop(0, "#243451");
  blanketG.addColorStop(0.55, "#1B2942");
  blanketG.addColorStop(1, "#121D32");
  ctx.fillStyle = blanketG;
  ctx.beginPath();
  ctx.roundRect(bedX + 8, groundY - 68, bedW - 8, 38, [10, 14, 4, 4]);
  ctx.fill();
  ctx.strokeStyle = "rgba(186, 214, 255, 0.18)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bedX + 16, groundY - 67);
  ctx.lineTo(bedX + bedW - 10, groundY - 67);
  ctx.stroke();

  // Soft shaded pillow
  const pillowG = ctx.createLinearGradient(bedX + 10, groundY - 92, bedX + 68, groundY - 64);
  pillowG.addColorStop(0, "#465D82");
  pillowG.addColorStop(1, "#253450");
  ctx.fillStyle = pillowG;
  ctx.beginPath();
  ctx.roundRect(bedX + 12, groundY - 88, 62, 24, 10);
  ctx.fill();

  // 6. Ornate woven prayer rug on right with mihrab arch pattern & golden corner tassels
  const rxL = cx + 8;
  const rxR = cx + 196;
  // Rug floor contact shadow
  ctx.fillStyle = "rgba(2, 4, 10, 0.58)";
  ctx.beginPath();
  ctx.ellipse((rxL + rxR) * 0.5, groundY + 13, 102, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const rugG = ctx.createLinearGradient(rxL, groundY - 8, rxR, groundY + 14);
  rugG.addColorStop(0, "#6E1D24");
  rugG.addColorStop(0.5, "#87252D");
  rugG.addColorStop(1, "#54151B");
  ctx.fillStyle = rugG;
  ctx.strokeStyle = "#D4A146";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(rxL, groundY + 12);
  ctx.lineTo(rxR, groundY + 12);
  ctx.lineTo(rxR - 18, groundY - 7);
  ctx.lineTo(rxL + 18, groundY - 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner gold mihrab trim line
  ctx.strokeStyle = "rgba(246, 211, 128, 0.62)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(rxL + 16, groundY + 8);
  ctx.lineTo(rxR - 16, groundY + 8);
  ctx.lineTo(rxR - 29, groundY - 3);
  ctx.lineTo(rxL + 29, groundY - 3);
  ctx.closePath();
  ctx.stroke();

  // Fine golden tassels along left & right edges
  ctx.strokeStyle = "rgba(229, 193, 114, 0.65)";
  ctx.lineWidth = 1.4;
  for (let ts = 0; ts < 4; ts++) {
    const f = (ts + 0.5) / 4;
    const ty = groundY - 5 + f * 15;
    ctx.beginPath();
    ctx.moveTo(rxL + (1 - f) * 16, ty);
    ctx.lineTo(rxL + (1 - f) * 16 - 7, ty);
    ctx.moveTo(rxR - (1 - f) * 16, ty);
    ctx.lineTo(rxR - (1 - f) * 16 + 7, ty);
    ctx.stroke();
  }
}

function drawPhoneVsQuranStage(ctx: any, cx: number, groundY: number, p: number, tSec = 0) {
  const turnEase = smoother01((p - 0.32) / 0.38);

  // 1. Deep nocturnal contrast backdrop (cool slate left -> warm amber-tinted night right)
  const sky = ctx.createLinearGradient(0, 0, W, groundY);
  sky.addColorStop(0, "#060A16");
  sky.addColorStop(0.5, "#0D1528");
  sky.addColorStop(1, "#181924");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, groundY);

  const floor = ctx.createLinearGradient(0, groundY, 0, H);
  floor.addColorStop(0, "#171F30");
  floor.addColorStop(0.32, "#0B101C");
  floor.addColorStop(1, "#05070D");
  ctx.fillStyle = floor;
  ctx.fillRect(0, groundY, W, H - groundY);

  // 2. Cold blue smartphone on left (dims smoothly with C2 quintic easing as believer turns to Quran)
  const phoneDim = 1 - turnEase * 0.72;
  const px = cx - 220;
  const py = groundY - 96;
  ctx.save();
  ctx.globalAlpha = phoneDim;

  // Cold atmospheric screen glow
  const pGlow = ctx.createRadialGradient(px, py, 8, px, py, 195);
  pGlow.addColorStop(0, "rgba(96, 165, 250, 0.50)");
  pGlow.addColorStop(0.45, "rgba(59, 130, 246, 0.16)");
  pGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pGlow;
  ctx.beginPath();
  ctx.arc(px, py, 195, 0, Math.PI * 2);
  ctx.fill();

  // Cold reflection puddle on dark floor under phone
  ctx.save();
  ctx.translate(px, groundY + 12);
  ctx.scale(1, 0.24);
  const pPool = ctx.createRadialGradient(0, 0, 6, 0, 0, 115);
  pPool.addColorStop(0, "rgba(96, 165, 250, 0.22)");
  pPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pPool;
  ctx.beginPath();
  ctx.arc(0, 0, 115, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle metallic phone chassis + illuminated screen + faint scrolling feed bars
  const phW = 50;
  const phH = 88;
  ctx.fillStyle = "#091122";
  ctx.strokeStyle = "#60A5FA";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(px - phW / 2, py - phH / 2, phW, phH, 10);
  ctx.fill();
  ctx.stroke();

  const screenG = ctx.createLinearGradient(px, py - phH / 2 + 6, px, py + phH / 2 - 6);
  screenG.addColorStop(0, "rgba(59, 130, 246, 0.36)");
  screenG.addColorStop(1, "rgba(30, 58, 138, 0.22)");
  ctx.fillStyle = screenG;
  ctx.beginPath();
  ctx.roundRect(px - phW / 2 + 5, py - phH / 2 + 7, phW - 10, phH - 14, 5);
  ctx.fill();

  // Faint distraction feed bars scrolling gently inside screen
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px - phW / 2 + 6, py - phH / 2 + 10, phW - 12, phH - 20, 4);
  ctx.clip();
  for (let b = 0; b < 4; b++) {
    const rawY = ((b * 18 + tSec * 22) % 72) - 8;
    const barAlpha = 0.28 * Math.sin(clamp01((rawY + 8) / 72) * Math.PI);
    ctx.fillStyle = `rgba(191, 219, 254, ${barAlpha.toFixed(3)})`;
    ctx.fillRect(px - phW / 2 + 10, py - phH / 2 + 10 + rawY, phW - 20 - (b % 2) * 8, 6);
  }
  ctx.restore();
  ctx.restore();

  // 3. Warm radiant open Mushaf on carved wooden rehal on right (brightens smoothly with turnEase!)
  const qx = cx + 178;
  const qy = groundY - 46;
  const qBright = 0.84 + 0.24 * turnEase + 0.04 * Math.sin(tSec * 1.4);

  // 9-layer silky ascending warm golden volumetric light fan rising from the open Mushaf
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let r = 0; r < 9; r++) {
    const f = r / 8; // 0 = widest soft veil, 1 = bright tight core
    const halfSpread = 250 - f * 155;
    const baseHalf = 82 - f * 32;
    const rayH = 490 - f * 120;
    const rayA = (0.018 + f * 0.022) * qBright;
    const rg = ctx.createLinearGradient(qx, qy - 18, qx, qy - rayH);
    rg.addColorStop(0, `rgba(255, 246, 205, ${rayA.toFixed(4)})`);
    rg.addColorStop(0.45, `rgba(245, 203, 99, ${(rayA * 0.45).toFixed(4)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(qx - baseHalf, qy - 24);
    ctx.lineTo(qx + baseHalf, qy - 24);
    ctx.lineTo(qx + halfSpread, qy - rayH);
    ctx.lineTo(qx - halfSpread, qy - rayH);
    ctx.closePath();
    ctx.fill();
  }

  // Broad warm aura around the Mushaf
  const qGlow = ctx.createRadialGradient(qx, qy - 22, 10, qx, qy - 22, 275);
  qGlow.addColorStop(0, `rgba(255, 246, 204, ${(0.56 * qBright).toFixed(3)})`);
  qGlow.addColorStop(0.42, `rgba(245, 203, 99, ${(0.22 * qBright).toFixed(3)})`);
  qGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = qGlow;
  ctx.beginPath();
  ctx.arc(qx, qy - 22, 275, 0, Math.PI * 2);
  ctx.fill();

  // Rising golden light motes floating softly upward from the Mushaf (C∞ sin² wrap fade)
  for (let m = 0; m < 10; m++) {
    const u = ((m * 0.13 + tSec * (0.11 + (m % 3) * 0.03)) % 1 + 1) % 1;
    const env = Math.sin(u * Math.PI);
    const ma = 0.55 * env * env * qBright;
    if (ma < 0.01) continue;
    const mx = qx + Math.sin(tSec * 0.9 + m * 2.4) * (42 + u * 68);
    const my = qy - 34 - u * 270;
    ctx.fillStyle = `rgba(255, 248, 214, ${ma.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.5 + (m % 3) * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Warm golden reflection pool & rehal shadow on floor
  ctx.save();
  ctx.translate(qx, groundY + 12);
  ctx.scale(1, 0.25);
  const qPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 185);
  qPool.addColorStop(0, "rgba(254, 232, 162, 0.34)");
  qPool.addColorStop(0.55, "rgba(218, 165, 52, 0.11)");
  qPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = qPool;
  ctx.beginPath();
  ctx.arc(0, 0, 185, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "rgba(4, 6, 12, 0.58)";
  ctx.beginPath();
  ctx.ellipse(qx, groundY + 4, 82, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved walnut wooden Rehal stand with warm highlight bevel
  const woodG = ctx.createLinearGradient(qx - 70, qy - 20, qx + 70, groundY);
  woodG.addColorStop(0, "#7C4C26");
  woodG.addColorStop(0.5, "#5A3418");
  woodG.addColorStop(1, "#3B200D");
  ctx.save();
  ctx.strokeStyle = woodG;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(qx - 66, groundY + 2);
  ctx.lineTo(qx + 58, qy - 12);
  ctx.moveTo(qx + 66, groundY + 2);
  ctx.lineTo(qx - 58, qy - 12);
  ctx.stroke();
  // Warm golden rim along top edges of rehal arms
  ctx.strokeStyle = "rgba(245, 203, 99, 0.45)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(qx - 64, groundY - 2);
  ctx.lineTo(qx + 56, qy - 15);
  ctx.moveTo(qx + 64, groundY - 2);
  ctx.lineTo(qx - 56, qy - 15);
  ctx.stroke();
  ctx.restore();

  // Golden leather Mushaf outer binding cover behind pages
  ctx.fillStyle = "#8B5E1A";
  ctx.strokeStyle = "#E9BE58";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(qx, qy - 2);
  ctx.quadraticCurveTo(qx - 56, qy - 19, qx - 102, qy - 15);
  ctx.lineTo(qx - 90, qy - 68);
  ctx.quadraticCurveTo(qx - 46, qy - 72, qx, qy - 47);
  ctx.quadraticCurveTo(qx + 46, qy - 72, qx + 90, qy - 68);
  ctx.lineTo(qx + 102, qy - 15);
  ctx.quadraticCurveTo(qx + 56, qy - 19, qx, qy - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream illuminated Mushaf open pages with subtle center crease shading
  const pageG = ctx.createLinearGradient(qx - 96, qy - 40, qx + 96, qy - 40);
  pageG.addColorStop(0, "#FFF6DC");
  pageG.addColorStop(0.45, "#FFFDF5");
  pageG.addColorStop(0.5, "#E8D39E");
  pageG.addColorStop(0.55, "#FFFDF5");
  pageG.addColorStop(1, "#FFF2CE");
  ctx.fillStyle = pageG;
  ctx.strokeStyle = "#F5CB63";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(qx, qy - 6);
  ctx.quadraticCurveTo(qx - 52, qy - 24, qx - 96, qy - 20);
  ctx.lineTo(qx - 82, qy - 66);
  ctx.quadraticCurveTo(qx - 42, qy - 70, qx, qy - 46);
  ctx.quadraticCurveTo(qx + 42, qy - 70, qx + 82, qy - 66);
  ctx.lineTo(qx + 96, qy - 20);
  ctx.quadraticCurveTo(qx + 52, qy - 24, qx, qy - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Delicate golden calligraphic line accents across left & right open pages
  ctx.strokeStyle = "rgba(180, 134, 48, 0.36)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (let row = 0; row < 4; row++) {
    const ry = qy - 54 + row * 9;
    ctx.beginPath();
    ctx.moveTo(qx - 74 + row * 2, ry);
    ctx.quadraticCurveTo(qx - 44, ry - 4, qx - 14, ry + 3);
    ctx.moveTo(qx + 14, ry + 3);
    ctx.quadraticCurveTo(qx + 44, ry - 4, qx + 74 - row * 2, ry);
    ctx.stroke();
  }
}

function drawChasmCliffsStage(ctx: any, cx: number, groundY: number, tSec = 0) {
  // 1. Soft rising chasm abyss mist between cliffs (C∞ sin² horizontal drift -> zero pop!)
  ctx.save();
  const abyssGlow = ctx.createLinearGradient(0, groundY - 20, 0, H);
  abyssGlow.addColorStop(0, "rgba(28, 36, 56, 0.36)");
  abyssGlow.addColorStop(0.35, "rgba(12, 16, 28, 0.22)");
  abyssGlow.addColorStop(1, "rgba(4, 6, 12, 0.92)");
  ctx.fillStyle = abyssGlow;
  ctx.fillRect(cx - 260, groundY - 20, 520, H - groundY + 20);

  for (let m = 0; m < 4; m++) {
    const u = ((m * 0.25 + tSec * 0.035) % 1 + 1) % 1;
    const env = Math.sin(u * Math.PI);
    const ma = 0.14 * env * env;
    if (ma < 0.004) continue;
    const mx = cx - 220 + u * 440;
    const my = groundY + 95 + (m % 2) * 85 + Math.sin(tSec * 0.5 + m) * 10;
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(2.1, 0.45);
    const mg = ctx.createRadialGradient(0, 0, 10, 0, 0, 145);
    mg.addColorStop(0, `rgba(180, 198, 228, ${ma.toFixed(4)})`);
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 2. Sculpted Multi-Strata Basalt Canyon Cliff Faces with recessed rocky buttresses & warm spotlight rim edges
  const leftCliffG = ctx.createLinearGradient(0, groundY - 30, cx - 175, H);
  leftCliffG.addColorStop(0, "#212B40");
  leftCliffG.addColorStop(0.28, "#111725");
  leftCliffG.addColorStop(1, "#05070C");
  ctx.fillStyle = leftCliffG;
  ctx.beginPath();
  ctx.moveTo(0, groundY - 26);
  ctx.lineTo(cx - 255, groundY - 18);
  ctx.lineTo(cx - 196, groundY - 10);
  ctx.lineTo(cx - 186, groundY + 26);
  ctx.lineTo(cx - 214, groundY + 95);
  ctx.lineTo(cx - 192, groundY + 175);
  ctx.lineTo(cx - 236, groundY + 320);
  ctx.lineTo(cx - 220, groundY + 490);
  ctx.lineTo(cx - 260, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Internal chiseled basalt rock facets on left canyon wall
  ctx.fillStyle = "rgba(6, 9, 17, 0.56)";
  ctx.beginPath();
  ctx.moveTo(cx - 196, groundY - 10);
  ctx.lineTo(cx - 264, groundY + 58);
  ctx.lineTo(cx - 226, groundY + 148);
  ctx.lineTo(cx - 295, groundY + 285);
  ctx.lineTo(cx - 236, groundY + 320);
  ctx.lineTo(cx - 192, groundY + 175);
  ctx.lineTo(cx - 214, groundY + 95);
  ctx.lineTo(cx - 186, groundY + 26);
  ctx.closePath();
  ctx.fill();

  const rightCliffG = ctx.createLinearGradient(W, groundY - 30, cx + 175, H);
  rightCliffG.addColorStop(0, "#212B40");
  rightCliffG.addColorStop(0.28, "#111725");
  rightCliffG.addColorStop(1, "#05070C");
  ctx.fillStyle = rightCliffG;
  ctx.beginPath();
  ctx.moveTo(W, groundY - 24);
  ctx.lineTo(cx + 258, groundY - 18);
  ctx.lineTo(cx + 196, groundY - 10);
  ctx.lineTo(cx + 188, groundY + 30);
  ctx.lineTo(cx + 218, groundY + 105);
  ctx.lineTo(cx + 195, groundY + 190);
  ctx.lineTo(cx + 238, groundY + 340);
  ctx.lineTo(cx + 222, groundY + 510);
  ctx.lineTo(cx + 262, H);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Internal chiseled basalt rock facets on right canyon wall
  ctx.fillStyle = "rgba(6, 9, 17, 0.56)";
  ctx.beginPath();
  ctx.moveTo(cx + 196, groundY - 10);
  ctx.lineTo(cx + 268, groundY + 62);
  ctx.lineTo(cx + 230, groundY + 154);
  ctx.lineTo(cx + 298, groundY + 295);
  ctx.lineTo(cx + 238, groundY + 340);
  ctx.lineTo(cx + 195, groundY + 190);
  ctx.lineTo(cx + 218, groundY + 105);
  ctx.lineTo(cx + 188, groundY + 30);
  ctx.closePath();
  ctx.fill();

  // Soft warm golden light bounce illuminating inner chasm cliff shelves directly under the bridge of light
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const side of [-1, 1] as const) {
    const bx = cx + side * 204;
    const bg = ctx.createRadialGradient(bx, groundY + 18, 6, bx, groundY + 48, 125);
    bg.addColorStop(0, "rgba(255, 238, 182, 0.24)");
    bg.addColorStop(0.55, "rgba(232, 184, 78, 0.08)");
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, groundY + 48, 125, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Warm rim-light highlights along top cliff ledges catching the bridge & overhead spotlight
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const rimL = ctx.createLinearGradient(0, groundY - 20, cx - 185, groundY + 95);
  rimL.addColorStop(0, "rgba(245, 212, 134, 0.04)");
  rimL.addColorStop(0.65, "rgba(255, 236, 178, 0.42)");
  rimL.addColorStop(1, "rgba(245, 212, 134, 0.06)");
  ctx.strokeStyle = rimL;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, groundY - 25);
  ctx.lineTo(cx - 255, groundY - 18);
  ctx.lineTo(cx - 196, groundY - 10);
  ctx.lineTo(cx - 186, groundY + 26);
  ctx.lineTo(cx - 214, groundY + 95);
  ctx.stroke();

  const rimR = ctx.createLinearGradient(W, groundY - 20, cx + 185, groundY + 95);
  rimR.addColorStop(0, "rgba(245, 212, 134, 0.05)");
  rimR.addColorStop(0.65, "rgba(255, 240, 188, 0.50)");
  rimR.addColorStop(1, "rgba(245, 212, 134, 0.08)");
  ctx.strokeStyle = rimR;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(W, groundY - 23);
  ctx.lineTo(cx + 258, groundY - 18);
  ctx.lineTo(cx + 196, groundY - 10);
  ctx.lineTo(cx + 188, groundY + 30);
  ctx.lineTo(cx + 218, groundY + 105);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders any of the 18 Sabr Stories (@sabr.stories4) × SafiDeen (@safideenn) specialized scenes.
 */
function renderSabrSafiSpecializedWorld(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  p: number,
  shotDur: number,
  physP: number,
  rig: ScrubbedRigState,
  voiceEnergy: number,
): boolean {
  const sid = beat.sceneId;
  const cx = W * 0.5 - rig.camPanX * 0.35;
  const hy = beat.horizonY;
  const rimColor = beat.palette.specularHighlight;

  switch (sid) {
    case "safi_spotlight_believer_mist":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "champagne_gold",
        lightX: cx,
        lightY: 445,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: true,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "silver_mist");
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "safi_spiral_erase_sins":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "champagne_gold",
        lightX: cx,
        lightY: 430,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: true,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "warm_gold_mist");
      if (!beat.symbolicOnly && beat.characterSkin !== "none") {
        drawSpiralSinToGoldRibbon(ctx, cx, hy - 18, hy - 295, p, tSec);
        renderSabrSafiChoreography({
          ctx,
          choreography: beat.actorChoreography,
          skin: beat.characterSkin,
          cx,
          groundY: hy,
          p,
          tSec,
          shotDurSec: shotDur,
          rimColor,
        });
      }
      drawNumberedOrbsArc(
        ctx,
        cx,
        hy - 120,
        beat.numberCount || 7,
        p,
        tSec,
        beat.symbolicOnly ? "mushaf" : "believer",
      );
      return true;

    case "safi_warning_steps_beam":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "warning_crimson",
        lightX: cx,
        lightY: 435,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: true,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "silver_mist");
      drawWarningStepsInBeam(ctx, cx, 865, beat.numberCount || 5, p, tSec);
      return true;

    case "safi_cracking_speech_bubble":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "champagne_gold",
        lightX: cx,
        lightY: 265,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: false,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "silver_mist");
      drawCrackingGoldSpeechBubble(ctx, cx, 845, p, tSec);
      return true;

    case "safi_seven_orbs_grave_light":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "champagne_gold",
        lightX: cx,
        lightY: 265,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: false,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "warm_gold_mist");
      drawNumberedOrbsArc(ctx, cx, hy - 95, beat.numberCount || 7, p, tSec, "grave");
      return true;

    case "safi_breaking_gold_chain_ring":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "champagne_gold",
        lightX: cx,
        lightY: 675,
        groundY: hy,
        showSpotlightCone: false,
        showBulbStarburst: false,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "silver_mist");
      drawBreakingGoldChainRing(ctx, cx, 860, physP, tSec);
      return true;

    case "sabr_moonlight_prayer_dua":
      drawSabrMoonlitPrayerRoom(ctx, hy, tSec);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_barrier_estrangement":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "obsidian_sabr",
        lightX: cx,
        lightY: 850,
        groundY: hy,
        showSpotlightCone: false,
        showBulbStarburst: false,
      });
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_grand_arch_chandeliers":
      drawSabrGrandIlluminatedArchway(ctx, cx, hy, tSec);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy + 18,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_masjid_brothers_salam":
    case "sabr_warm_room_nasiha":
      drawSabrWarmMasjidInterior(ctx, cx, hy, tSec);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy + 38,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_golden_deeds_spotlight":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "obsidian_sabr",
        lightX: cx,
        lightY: 270,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: false,
      });
      renderSabrSafiChoreography({
        ctx,
        choreography: "stack_golden_deeds",
        skin: beat.symbolicOnly ? "none" : "sabr_ivory_glow",
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
        deedBrickLabelsBg: beat.deedBrickLabelsBg,
      });
      return true;

    case "sabr_melting_candle_sacrifice":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "obsidian_sabr",
        lightX: cx - 75,
        lightY: 850,
        groundY: hy,
        showSpotlightCone: false,
        showBulbStarburst: false,
      });
      drawSabrMeltingCandleAndSapling(ctx, cx, hy, p, tSec);
      return true;

    case "sabr_rainy_road_safar_car": {
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "obsidian_sabr",
        lightX: cx,
        lightY: 450,
        groundY: hy,
        showSpotlightCone: false,
        showBulbStarburst: false,
      });
      const carX = cx + 105;
      const domeP = smoother01((p - 0.62) / 0.35);
      drawSabrSafarCarAndWetRoad(ctx, carX, hy, tSec, domeP);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
        extraState: { carX },
      });
      return true;
    }

    case "sabr_bridge_over_chasm":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "obsidian_sabr",
        lightX: cx,
        lightY: 450,
        groundY: hy,
        showSpotlightCone: true,
        showBulbStarburst: false,
      });
      drawChasmCliffsStage(ctx, cx, hy, tSec);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_tahajjud_wakeup_night":
      drawBedroomStage(ctx, cx, hy, tSec);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_phone_vs_quran":
      drawPhoneVsQuranStage(ctx, cx, hy, p, tSec);
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    case "sabr_heavy_boulder_relief":
      drawSafiVelvetAtmosphereAndSpotlight(ctx, {
        tSec,
        voiceEnergy,
        mode: "obsidian_sabr",
        lightX: cx + 15,
        lightY: 440,
        groundY: hy,
        showSpotlightCone: true,
        spotlightOpacity: smoother01((p - 0.45) / 0.35),
        showBulbStarburst: false,
      });
      drawSafiPainterlyMistFloor(ctx, hy, tSec, "silver_mist");
      renderSabrSafiChoreography({
        ctx,
        choreography: beat.actorChoreography,
        skin: beat.characterSkin,
        cx,
        groundY: hy,
        p,
        tSec,
        shotDurSec: shotDur,
        rimColor,
      });
      return true;

    default:
      return false;
  }
}

function renderSingleBeatWorld(
  ctx: any,
  beat: TikTokCinemaBeat,
  tSec: number,
  voiceEnergy: number,
) {
  const { shotDur, p, physP } = getBeatShotWindow(beat, tSec);
  const rig = evaluateGsapRig(beat, p);
  const framing = planShotFraming(beat, tSec);
  const effZoom = rig.camZoom * framing.zoom;

  ctx.save();
  // Apply Shot Grammar framing (Wide -> Medium -> Detail) around optical subject anchor
  ctx.translate(framing.anchorX, framing.anchorY);
  ctx.scale(effZoom, effZoom);
  ctx.translate(-framing.anchorX, -framing.anchorY);

  if (renderSabrSafiSpecializedWorld(ctx, beat, tSec, p, shotDur, physP, rig, voiceEnergy)) {
    // Rendered Sabr × SafiDeen specialized scene cleanly!
  } else if (
    renderNoorSetPiece({
      ctx,
      beat,
      tSec,
      p,
      shotDur,
      rig,
      voiceEnergy,
      drawActor: (ox, oy, sm, cp, ldo) =>
        drawArticulatedBeatActor(ctx, beat, tSec, p, shotDur, rig, ox, oy, sm, undefined, cp, ldo),
    })
  ) {
    // Rendered bespoke Noor 9.0 architectural / environmental set piece cleanly!
  } else if (beat.sceneId === "scene_rain_storm_mercy") {
    renderSceneRainStormMercy(ctx, beat, tSec, p, rig, voiceEnergy);
  } else if (beat.sceneId === "scene_reading_book_sanctuary") {
    renderSceneReadingBookSanctuary(ctx, beat, tSec, p, rig, voiceEnergy);
  } else if (beat.sceneId === "scene_epic_halal_battle") {
    renderSceneEpicHalalBattle(ctx, beat, tSec, p, rig, voiceEnergy);
  } else {
    renderRemainingWorlds(ctx, beat, tSec, p, rig, voiceEnergy);
  }

  drawAmbientAtmosphere(ctx, beat, tSec, rig.camPanX, voiceEnergy);

  ctx.restore();
  drawForegroundCinemaFramingAndScrims(ctx, beat, rig);
}

// Reuse a single offscreen crossfade canvas so 0.45s transitions allocate ZERO per-frame memory!
let sharedCrossfadeCanvas: any = null;

/**
 * Main entry point called at 60fps from `renderMotionFrame` when `artEngine === "live_tiktok_cinema"`.
 * Renders the exact spoken beat's 6-layer 2.5D world with smooth 0.45s cinema cross-dissolves across shots!
 */
export function renderTikTok25DCinemaFrame(params: {
  ctx: any;
  cinemaPlan: TikTokCinemaPlan;
  tSec: number;
  voiceEnergy: number;
  createOffscreenCanvas?: (w: number, h: number) => any;
}): TikTokCinemaBeat {
  const { ctx, cinemaPlan, tSec, voiceEnergy } = params;
  setAtmosphereCanvasFactory(params.createOffscreenCanvas);
  const beats = cinemaPlan.beats;
  let activeIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (tSec >= beats[i].startSec && (tSec < beats[i].endSec || i === beats.length - 1)) {
      activeIdx = i;
      break;
    }
  }

  const activeBeat = beats[activeIdx];
  const prevBeat = activeIdx > 0 ? beats[activeIdx - 1] : undefined;
  const activeShotStart = activeBeat.shotStartSec ?? activeBeat.startSec;
  const activeShotEnd = activeBeat.shotEndSec ?? activeBeat.endSec;
  const activeShotDur = Math.max(0.5, activeShotEnd - activeShotStart);
  const localT = Math.max(0, tSec - activeShotStart);
  const isNewShot =
    prevBeat !== undefined &&
    (prevBeat.shotIndex !== undefined && activeBeat.shotIndex !== undefined
      ? prevBeat.shotIndex !== activeBeat.shotIndex
      : prevBeat.sceneId !== activeBeat.sceneId);
  const tKind = isNewShot && prevBeat ? pickTransitionKind(prevBeat, activeBeat) : "crossfade";
  const transitionSec = resolveNoorTransitionDurationSec(tKind, activeShotDur);

  if (
    isNewShot &&
    prevBeat &&
    localT < transitionSec &&
    params.createOffscreenCanvas
  ) {
    if (!sharedCrossfadeCanvas) {
      sharedCrossfadeCanvas = params.createOffscreenCanvas(W, H);
    }
    renderSingleBeatWorld(ctx, prevBeat, tSec, voiceEnergy);
    const offCtx = sharedCrossfadeCanvas.getContext("2d");
    offCtx.clearRect(0, 0, W, H);
    renderSingleBeatWorld(offCtx, activeBeat, tSec, voiceEnergy);

    renderShotTransition({
      ctx,
      offCanvas: sharedCrossfadeCanvas,
      prevBeat,
      activeBeat,
      u01: clamp01(localT / transitionSec),
      kind: tKind,
    });
  } else {
    renderSingleBeatWorld(ctx, activeBeat, tSec, voiceEnergy);
  }

  return activeBeat;
}
