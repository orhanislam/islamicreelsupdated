import { gsap } from "gsap";
import { getStrongestCueAt } from "./noor-cue-engine";
import type { TikTokCinemaBeat, TikTokCinemaSceneId } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 9.0 — CINEMATIC SHOT GRAMMAR
 *
 * Drives continuous Wide -> Medium -> Detail camera framing within every shot,
 * adapting dynamically to word-level `NoorVisualCue` peaks while preserving
 * strict title (`y < 410`) and subtitle (`y > 1330`) safe zones.
 */

const W = 1080;

export type ShotScaleId = "wide" | "medium" | "detail";

export interface ShotFraming {
  scale: ShotScaleId;
  zoom: number;
  anchorX: number;
  anchorY: number;
}

const CONSERVATIVE_FRAMING_SCENES = new Set<TikTokCinemaSceneId>([
  "safi_spotlight_believer_mist",
  "safi_spiral_erase_sins",
  "safi_warning_steps_beam",
  "safi_cracking_speech_bubble",
  "safi_seven_orbs_grave_light",
  "safi_breaking_gold_chain_ring",
  "sabr_masjid_brothers_salam",
  "sabr_warm_room_nasiha",
  "sabr_golden_deeds_spotlight",
  "sabr_barrier_estrangement",
  "sabr_grand_arch_chandeliers",
  "sabr_rainy_road_safar_car",
]);

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getHeroSubjectOffset(beat: TikTokCinemaBeat): { x: number; y: number } {
  const hy = beat.horizonY;
  const actorX = clamp(beat.silhouetteX01 * W, 240, 840);
  if (beat.sceneId === "scene_reading_book_sanctuary") {
    return { x: 540, y: hy - 35 };
  }
  if (beat.sceneId === "scene_epic_halal_battle") {
    return { x: 645, y: hy - 80 };
  }
  if (beat.sceneId === "scene_rain_storm_mercy") {
    return { x: 540, y: hy - 15 };
  }
  if (beat.sceneId === "scene_compass_crossroads_path") {
    return { x: 520, y: hy + 20 };
  }
  if (beat.sceneId === "scene_warm_home_hearth_mercy") {
    return { x: 560, y: hy + 25 };
  }
  if (beat.sceneId === "scene_mizan_scales_judgment") {
    return { x: 540, y: hy - 140 };
  }
  if (beat.sceneId === "scene_hourglass_passing_time") {
    return { x: 540, y: hy - 155 };
  }
  return { x: actorX, y: hy - 12 };
}

/**
 * Computes a C2-smooth aggregate cue energy across all active cues (0..1) so
 * overlapping cues blend gently without abrupt single-cue winner-switch snaps.
 */
function computeSmoothCueDetailBlend(
  cues: TikTokCinemaBeat["cues"],
  tSec: number,
): number {
  if (!cues || cues.length === 0) return 0;
  // Softly combine active cues using probabilistic union `1 - Π(1 - e_i)` over a gentle ramp
  // so camera zoom accelerates smoothly over ~0.35s instead of slamming in 2 frames.
  let complement = 1;
  const ATTACK = 0.52;
  const DECAY = 1.12;
  for (const c of cues) {
    if (tSec <= c.startSec - 0.08 || tSec >= c.endSec + DECAY) continue;
    const tStart = c.startSec - 0.08;
    let env = 1;
    if (tSec < tStart + ATTACK) {
      env = smoothstep((tSec - tStart) / ATTACK);
    } else if (tSec > c.endSec) {
      env = 1 - smoothstep((tSec - c.endSec) / DECAY);
    }
    const weighted = clamp01(env * c.strength);
    const softContribution = weighted * weighted * (3 - 2 * weighted) * 0.85;
    complement *= 1 - softContribution;
  }
  return clamp01(1 - complement);
}

/**
 * Pure C2-continuous camera framing planner for a beat at `tSec`.
 */
export function planShotFraming(beat: TikTokCinemaBeat, tSec: number): ShotFraming {
  const shotStart = beat.shotStartSec ?? beat.startSec;
  const shotEnd = beat.shotEndSec ?? beat.endSec;
  const shotDur = Math.max(0.4, shotEnd - shotStart);
  const p = clamp01((tSec - shotStart) / shotDur);

  // Conservative framing keeps 7 orbs & wide masjid interiors unclipped
  if (CONSERVATIVE_FRAMING_SCENES.has(beat.sceneId)) {
    const push = gsap.parseEase("sine.inOut")(p);
    return {
      scale: push > 0.65 ? "medium" : "wide",
      zoom: lerp(1.0, 1.12, push),
      anchorX: W * 0.5,
      anchorY: beat.horizonY - 60,
    };
  }

  const subject = getHeroSubjectOffset(beat);
  // Pre-clamp target subject inside safe camera bounds so pan eases smoothly without mid-shot hard-clamp walls
  const targetAnchorX = clamp(subject.x, 340, 740);
  const targetAnchorY = clamp(subject.y, 820, 1210);
  // Continuous full-shot camera push: gentle establishing glide (0..0.12) -> medium settle (0.12..0.56) -> alive cinematic drift (0.56..1.0)
  const medEase = smoothstep((p - 0.12) / 0.44);
  const continuousGlide = gsap.parseEase("sine.inOut")(p);
  const baseZoom = lerp(1.0, 1.435, medEase) + continuousGlide * 0.018;

  // Smooth C2 detail push when word-level cues fire (capped delta so zoom velocity stays silky at 60fps)
  const rawCueBlend = computeSmoothCueDetailBlend(beat.cues, tSec);
  const strongestCue = getStrongestCueAt(beat.cues, tSec);
  // Gate detail zoom gently by establishing progress so early cues at p<0.15 never slam zoom from 1.0 -> 1.46
  const establishGate = smoothstep(p / 0.26);
  const detailBlend = rawCueBlend * lerp(0.32, 1.0, establishGate);

  const targetDetailZoom = Math.max(baseZoom + 0.04, 1.54);
  const zoom = lerp(baseZoom, targetDetailZoom, detailBlend);
  const anchorBlendX = clamp01(medEase * 0.85 + continuousGlide * 0.015 + detailBlend * 0.135);
  const anchorBlendY = clamp01(medEase * 0.90 + continuousGlide * 0.012 + detailBlend * 0.088);
  const anchorX = lerp(W * 0.5, targetAnchorX, anchorBlendX);
  const anchorY = lerp(960, targetAnchorY, anchorBlendY);

  const scale: ShotScaleId =
    detailBlend > 0.35 || (strongestCue && strongestCue.value >= 0.75 && detailBlend > 0.25)
      ? "detail"
      : medEase > 0.4
        ? "medium"
        : "wide";

  return {
    scale,
    zoom,
    anchorX,
    anchorY,
  };
}

export function projectPointThroughFraming(
  x: number,
  y: number,
  framing: ShotFraming,
  extraZoom = 1,
): { x: number; y: number } {
  const totalZoom = framing.zoom * extraZoom;
  return {
    x: framing.anchorX + (x - framing.anchorX) * totalZoom,
    y: framing.anchorY + (y - framing.anchorY) * totalZoom,
  };
}
