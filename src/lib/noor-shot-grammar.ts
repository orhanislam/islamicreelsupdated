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
  return x * x * (3 - 2 * x);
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
 * Pure C1-continuous camera framing planner for a beat at `tSec`.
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
  // Wide establishing (0..0.20) -> Medium composition (0.20..0.55..1.0)
  const medEase = smoothstep((p - 0.14) / 0.34);
  const baseZoom = lerp(1.0, 1.44, medEase);

  // Push smoothly to Detail framing when a strong word-level cue is firing
  const strongestCue = getStrongestCueAt(beat.cues, tSec);
  const detailBlend =
    strongestCue && strongestCue.value >= 0.45
      ? smoothstep((strongestCue.value - 0.45) / 0.45) * 0.85
      : 0;

  const zoom = lerp(baseZoom, 1.54, detailBlend);
  const anchorX = lerp(W * 0.5, subject.x, clamp01(medEase * 0.85 + detailBlend * 0.15));
  const anchorY = lerp(960, subject.y, clamp01(medEase * 0.9 + detailBlend * 0.1));

  const scale: ShotScaleId =
    detailBlend > 0.35 ? "detail" : medEase > 0.4 ? "medium" : "wide";

  return {
    scale,
    zoom,
    anchorX: clamp(anchorX, 340, 740),
    anchorY: clamp(anchorY, 820, 1210),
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
