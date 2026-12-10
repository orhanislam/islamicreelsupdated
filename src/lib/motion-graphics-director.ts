import { geminiChat } from "./gemini";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import {
  ALL_REAL_ACTIONS,
  REAL_ACTION_DESCRIPTIONS_BG,
  requiresSymbolicOnlyAction,
  resolveRealActionForScene,
  type RealActionId,
} from "./real-action-animator";
import {
  ALL_TANZIL_WORLDS,
  pickTanzilWorldForScene,
  type TanzilWorldId,
} from "./tanzil-vector-style";
import {
  pickBlender3DStorySceneForText,
  type Blender3DStorySceneId,
} from "./meshy-3d-catalog";
import type { LiveFrameShotPrompt } from "./live-animation-agents";
import { ensureOpenSourceHalalAtlasLoaded } from "./halal-vector-atlas";
import {
  buildEnrichedWordSyncTimeline,
  createSceneWordSyncController,
} from "./word-sync-timeline";
import { sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import {
  buildVideoActingCueSheets,
  formatActingCueSheetForPrompt,
} from "./word-acting-director";
import {
  planTikTokCinemaStoryboard,
  type TikTokCinemaPlan,
} from "./tiktok-islamic-cinema-director";
import { buildSabr2DStoryPlan } from "./sabr-2d-director";
import type { Sabr2DStoryPlan } from "./sabr-2d-worlds";

export type {
  RealActionId,
  TanzilWorldId,
  Blender3DStorySceneId,
  LiveFrameShotPrompt,
  TikTokCinemaPlan,
  Sabr2DStoryPlan,
};

const FORBIDDEN_LIVE_CODE_TOKENS =
  /\b(process|require|import|global|globalThis|Function|eval|fetch|child_process|__proto__|constructor|prototype|setTimeout|setInterval|Proxy|Reflect)\b|while\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)/;

function sanitizeLiveShotCodeInline(raw: string): string | undefined {
  const cleaned = raw.replace(/```(?:js|javascript|ts)?/gi, "").replace(/```/g, "").trim();
  if (cleaned.length < 25 || cleaned.length > 6500) return undefined;
  if (FORBIDDEN_LIVE_CODE_TOKENS.test(cleaned)) return undefined;
  return cleaned;
}

export type MotionPaletteId =
  | "emerald_royal"
  | "midnight_sapphire"
  | "desert_amber"
  | "parchment_scholar"
  | "obsidian_glow";

export type MotionTemplateId =
  | "cinematic_ai_scene"
  | "balance_scale"
  | "path_journey"
  | "shield_protection"
  | "light_from_darkness"
  | "comparison_split"
  | "steps_ladder"
  | "dhikr_ripples"
  | "hourglass_time"
  | "open_book_rays"
  | "compass_qibla"
  | "seed_to_tree"
  | "key_door"
  | "chain_break"
  | "heart_clarity"
  | "believer_walking_path"
  | "believer_dua_hands"
  | "believer_sujood_peace"
  | "believer_crossroads";

export interface MotionPaletteSpec {
  id: MotionPaletteId;
  nameBg: string;
  isLight: boolean;
  bgOuter: string;
  bgInner: string;
  spotlightRgba: string;
  dotGridRgba: string;
  mandalaRgba: string;
  particleRgba: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentGlow: string;
  accentSecondary: string;
  warningColor: string;
  cardBg: string;
  cardBorder: string;
  strokeMain: string;
  strokeDim: string;
}

export const MOTION_PALETTES: Record<MotionPaletteId, MotionPaletteSpec> = {
  emerald_royal: {
    id: "emerald_royal",
    nameBg: "Изумрудена джамия",
    isLight: false,
    bgOuter: "#04120F",
    bgInner: "#0D352C",
    spotlightRgba: "rgba(245, 199, 107, 0.16)",
    dotGridRgba: "rgba(180, 235, 215, 0.11)",
    mandalaRgba: "rgba(245, 199, 107, 0.085)",
    particleRgba: "rgba(248, 215, 130, 0.65)",
    textPrimary: "#FAF7F0",
    textMuted: "rgba(235, 245, 240, 0.68)",
    accent: "#F5C76B",
    accentGlow: "rgba(245, 199, 107, 0.55)",
    accentSecondary: "#34D399",
    warningColor: "#F87171",
    cardBg: "rgba(8, 28, 24, 0.82)",
    cardBorder: "rgba(245, 199, 107, 0.35)",
    strokeMain: "#FAF7F0",
    strokeDim: "rgba(210, 235, 225, 0.32)",
  },
  midnight_sapphire: {
    id: "midnight_sapphire",
    nameBg: "Среднощен сапфир",
    isLight: false,
    bgOuter: "#060D1D",
    bgInner: "#142A52",
    spotlightRgba: "rgba(125, 211, 252, 0.16)",
    dotGridRgba: "rgba(186, 230, 253, 0.11)",
    mandalaRgba: "rgba(233, 196, 106, 0.08)",
    particleRgba: "rgba(186, 230, 253, 0.65)",
    textPrimary: "#F8FAFC",
    textMuted: "rgba(214, 230, 250, 0.68)",
    accent: "#E9C46A",
    accentGlow: "rgba(233, 196, 106, 0.55)",
    accentSecondary: "#7DD3FC",
    warningColor: "#FB7185",
    cardBg: "rgba(10, 22, 46, 0.84)",
    cardBorder: "rgba(125, 211, 252, 0.34)",
    strokeMain: "#F8FAFC",
    strokeDim: "rgba(186, 230, 253, 0.30)",
  },
  desert_amber: {
    id: "desert_amber",
    nameBg: "Топъл кехлибар",
    isLight: false,
    bgOuter: "#140C07",
    bgInner: "#372112",
    spotlightRgba: "rgba(251, 191, 36, 0.18)",
    dotGridRgba: "rgba(253, 230, 138, 0.10)",
    mandalaRgba: "rgba(251, 191, 36, 0.09)",
    particleRgba: "rgba(253, 224, 71, 0.65)",
    textPrimary: "#FEF8EC",
    textMuted: "rgba(254, 235, 200, 0.68)",
    accent: "#FBBF24",
    accentGlow: "rgba(251, 191, 36, 0.55)",
    accentSecondary: "#FB923C",
    warningColor: "#F87171",
    cardBg: "rgba(32, 19, 11, 0.84)",
    cardBorder: "rgba(251, 191, 36, 0.38)",
    strokeMain: "#FEF8EC",
    strokeDim: "rgba(253, 230, 138, 0.32)",
  },
  parchment_scholar: {
    id: "parchment_scholar",
    nameBg: "Светъл ръкопис",
    isLight: true,
    bgOuter: "#E3D6BC",
    bgInner: "#F7F1E5",
    spotlightRgba: "rgba(181, 131, 36, 0.16)",
    dotGridRgba: "rgba(15, 59, 49, 0.11)",
    mandalaRgba: "rgba(181, 131, 36, 0.13)",
    particleRgba: "rgba(181, 131, 36, 0.55)",
    textPrimary: "#102A24",
    textMuted: "rgba(16, 42, 36, 0.68)",
    accent: "#B07A18",
    accentGlow: "rgba(176, 122, 24, 0.38)",
    accentSecondary: "#0F5E4D",
    warningColor: "#B91C1C",
    cardBg: "rgba(255, 252, 245, 0.86)",
    cardBorder: "rgba(15, 59, 49, 0.28)",
    strokeMain: "#102A24",
    strokeDim: "rgba(16, 42, 36, 0.28)",
  },
  obsidian_glow: {
    id: "obsidian_glow",
    nameBg: "Тъмно сияние",
    isLight: false,
    bgOuter: "#05070A",
    bgInner: "#141B26",
    spotlightRgba: "rgba(255, 255, 255, 0.12)",
    dotGridRgba: "rgba(226, 232, 240, 0.11)",
    mandalaRgba: "rgba(245, 199, 107, 0.08)",
    particleRgba: "rgba(248, 250, 252, 0.58)",
    textPrimary: "#FFFFFF",
    textMuted: "rgba(226, 232, 240, 0.64)",
    accent: "#F59E0B",
    accentGlow: "rgba(245, 158, 11, 0.55)",
    accentSecondary: "#10B981",
    warningColor: "#EF4444",
    cardBg: "rgba(15, 20, 29, 0.86)",
    cardBorder: "rgba(255, 255, 255, 0.24)",
    strokeMain: "#FFFFFF",
    strokeDim: "rgba(226, 232, 240, 0.30)",
  },
};

export const ALL_MOTION_TEMPLATES: MotionTemplateId[] = [
  "cinematic_ai_scene",
  "light_from_darkness",
  "balance_scale",
  "believer_walking_path",
  "believer_dua_hands",
  "believer_sujood_peace",
  "believer_crossroads",
  "path_journey",
  "shield_protection",
  "comparison_split",
  "steps_ladder",
  "dhikr_ripples",
  "hourglass_time",
  "open_book_rays",
  "compass_qibla",
  "seed_to_tree",
  "key_door",
  "chain_break",
  "heart_clarity",
];

export interface MotionInputSegment {
  text: string;
  duration: number;
  themeBg?: string;
}

export type Motion2DActorId =
  | "walk_across_scene"
  | "two_people_talking"
  | "helping_giving_sadaqah"
  | "entering_mosque_arch"
  | "reading_quran_seated"
  | "making_dua_skyward"
  | "sujood_tranquility"
  | "crossroads_decision"
  | "climbing_mountain_steps"
  | "planting_seed_tree"
  | "breaking_sin_chains"
  | "shield_blocking_darkness"
  | "carrying_lantern_night"
  | "reconciling_two_brothers"
  | "standing_before_scales"
  | "wiping_darkness_to_light"
  | "none"
  | "walking_forward"
  | "raising_hands_dua"
  | "sujood_bowing"
  | "standing_looking_up"
  | "standing_crossroads";

export type Motion2DPropId =
  | "none"
  | "glowing_archway"
  | "open_quran_light"
  | "rising_crescent_dawn"
  | "growing_olive_tree"
  | "breaking_chains"
  | "protective_shield"
  | "flowing_hourglass"
  | "tilting_balance_scale"
  | "ascending_steps"
  | "radiating_dhikr_waves"
  | "swaying_lantern"
  | "guiding_compass";

export type Motion2DStyleMoveId =
  | "zoom_in_dramatic"
  | "pan_sweep_right"
  | "pan_sweep_left"
  | "rise_upward"
  | "pulse_reveal";

/**
 * Dynamic AI-composed 2.5D animation blueprint for an exact [startSec -> endSec] spoken sentence.
 * Combines 5 worlds x 5 atmospheres x 6 faceless 2D actors x 13 animated props x 5 camera moves = 45,000+ unique scenes!
 */
export interface Custom25DSceneBlueprint {
  world: Motion2DArtStyleId;
  atmosphere: MotionAtmosphereId;
  actor: Motion2DActorId;
  prop: Motion2DPropId;
  motionStyle: Motion2DStyleMoveId;
}

export interface MotionScenePlan {
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  template: MotionTemplateId;
  headlineTop: string;
  headlineAccent: string;
  subLabel: string;
  leftLabel?: string;
  rightLabel?: string;
  heavierSide?: "left" | "right";
  steps?: [string, string, string];
  centerPhrase?: string;
  /** Dynamic AI-composed 2.5D background/camera blueprint for this exact [startSec -> endSec] range */
  customBlueprint?: Custom25DSceneBlueprint;
  /** Exact physically enacted 2-bone kinematic real action (or Prophet/Angel-safe symbolic action) for this beat */
  realAction?: RealActionId;
  /** Layered @tanzil_quran flat-vector storybook world assigned for this beat */
  tanzilWorld?: TanzilWorldId;
  /** Matched Blender 4.2 Cycles 3D stage scene ID (shared by Agent #1, Agent #2, Blender, and 3D lighting compositor!) */
  blenderStoryScene?: Blender3DStorySceneId;
  /** Live 4-keyframe shot prompt generated on the spot by AI Agent #1 (Live Frame Director) */
  liveFramePrompt?: LiveFrameShotPrompt;
  /** Bulgarian Start -> End visual story description invented on the spot by AI for this shot */
  actionSummaryBg?: string;
  /** Brand-new custom 30fps 3D-integrated JS animation code written on the spot by AI Agent #2 */
  liveCode?: string;
  /** True when `liveCode` passed Node VM compilation + 4-keyframe Canvas motion & Halal verification */
  liveCodeVerified?: boolean;
  /** Unique 100% Salafi Halal 9:16 cinematic image prompt strictly synced to this spoken sentence */
  visualPrompt?: string;
  spokenText: string;
}

export type MotionAtmosphereId =
  | "golden_sunbeams"
  | "drifting_mist"
  | "mercy_rain"
  | "starry_shimmer"
  | "desert_breeze";

export type MotionCameraProfileId =
  | "zoom_push"
  | "pan_left_right"
  | "pan_right_left"
  | "pull_back_reveal"
  | "gentle_rise";

export type Motion2DArtStyleId =
  | "desert_dunes_horizon"
  | "mosque_courtyard_night"
  | "mountain_river_valley"
  | "olive_grove_breeze"
  | "starlit_archway_journey";

export interface MotionStoryboardPlan {
  paletteId: MotionPaletteId;
  palette: MotionPaletteSpec;
  /** Visual rendering engine: pure-2D @sabr.stories4, 6-layer 2.5D live TikTok cinema, @tanzil_quran flat-vector 2D, or legacy Blender 3D */
  artEngine?: "sabr_stories_2d" | "live_tiktok_cinema" | "tanzil_vector" | "cinema_3d";
  /** Pre-planned pure-2D @sabr.stories4 storyboard plan when `artEngine === "sabr_stories_2d"` */
  sabr2DPlan?: Sabr2DStoryPlan;
  /** Pre-planned 24-world cohesive 2.5D cinema beat plan when `artEngine === "live_tiktok_cinema"` */
  tiktokCinemaPlan?: TikTokCinemaPlan;
  atmosphereId?: MotionAtmosphereId;
  artStyleId?: Motion2DArtStyleId;
  cameraProfileId?: MotionCameraProfileId;
  /** True when scene startSec/endSec boundaries were locked to real spoken wordTimings */
  wordLocked?: boolean;
  totalDurationSec: number;
  scenes: MotionScenePlan[];
}

/**
 * Builds EXACT millisecond-locked motion scenes directly from spoken word timings.
 * Every scene starts at the exact millisecond the narrator begins speaking that sentence/clause
 * and NEVER splits mid-phrase — eliminating any audio/visual timing mismatch!
 */
const QURAN_INTRO_SYMBOLIC_BEATS: string[] = [
  "Откровението на Свещения Коран озарява света от Мусхафа на рахлето.",
  "Златният ключ и портите на милостта се отварят пред словото в джамията.",
  "Знаменията на Аллах в златната зора на Фаджр над минаретата.",
  "Живата вода от небето и благословената маслина растат с барака.",
  "Облаците се разтварят пред светлината на Корана над морето.",
  "Везната Мизан на вечната справедливост и наградата в Ахира.",
];

export function buildExactTimedMotionSegments(
  wordTimings: Array<{ word: string; start: number; end: number }>,
  totalDurationSec: number,
): Array<{ text: string; startSec: number; endSec: number; durationSec: number }> {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 30);
  const valid = (wordTimings || []).filter(
    (w) => w && typeof w.word === "string" && w.word.trim().length > 0 && Number.isFinite(w.start),
  );
  if (valid.length < 4) return [];

  // 1. Subdivide any Arabic Quran recitation lead-in [0, firstWordStart] into dynamic ~3s symbolic beats!
  const clauses: Array<{ words: string[]; startSec: number; endSec: number }> = [];
  const firstWordStart = Math.max(0, Number(valid[0]?.start) || 0);
  const hasQuranLeadIn = firstWordStart >= 3.2;
  if (hasQuranLeadIn) {
    const introCount = Math.max(1, Math.min(8, Math.round(firstWordStart / 3.0)));
    const step = firstWordStart / introCount;
    for (let k = 0; k < introCount; k++) {
      const sSec = Number((k * step).toFixed(3));
      const eSec = Number((k === introCount - 1 ? firstWordStart : (k + 1) * step).toFixed(3));
      const label = QURAN_INTRO_SYMBOLIC_BEATS[k % QURAN_INTRO_SYMBOLIC_BEATS.length];
      clauses.push({
        words: [label],
        startSec: sSec,
        endSec: Math.min(safeTotal, eSec),
      });
    }
  }

  // 2. Split Bulgarian spoken narration into dynamic 2.2s–3.5s sentence/phrase beats
  let curWords: string[] = [];
  let curStart = 0;

  for (let i = 0; i < valid.length; i++) {
    const t = valid[i];
    if (curWords.length === 0) {
      curStart = i === 0 ? (hasQuranLeadIn ? firstWordStart : 0) : Math.max(0, Number(t.start) || 0);
    }
    const wordTrim = t.word.trim();
    curWords.push(wordTrim);
    const next = valid[i + 1];
    const gap = next ? (Number(next.start) || 0) - (Number(t.end) || 0) : 0;
    const durSoFar = (Number(t.end) || curStart + 0.3) - curStart;

    const endsSentence = /[.!?…;]$/.test(wordTrim);
    const strongPause = gap >= 0.30 && curWords.length >= 3;
    const commaBreak = /[,:—–]$/.test(wordTrim) && durSoFar >= 2.1;
    const nextWordTrim = next ? next.word.trim() : "";
    const conjunctionBreak =
      Boolean(next) &&
      durSoFar >= 2.7 &&
      curWords.length >= 4 &&
      i < valid.length - 3 &&
      /^(и|но|а|или|че|когато|защото|затова|който|която|които|където|докато|сякаш|за|към|във|със|пред|след)$/iu.test(
        nextWordTrim,
      );
    const maxBeatCap = Boolean(next) && durSoFar >= 3.5 && curWords.length >= 4 && i < valid.length - 3;

    if (!next || endsSentence || strongPause || commaBreak || conjunctionBreak || maxBeatCap) {
      const endSec = next ? Math.max(curStart + 0.3, Number(next.start) || Number(t.end) || curStart + 1) : safeTotal;
      clauses.push({
        words: curWords,
        startSec: Number(curStart.toFixed(3)),
        endSec: Number(Math.min(safeTotal, endSec).toFixed(3)),
      });
      curWords = [];
    }
  }
  if (curWords.length > 0) {
    clauses.push({
      words: curWords,
      startSec: Number(curStart.toFixed(3)),
      endSec: Number(safeTotal.toFixed(3)),
    });
  }

  // 3. Merge only ultra-short fragments (< 1.6s) or trim > 28 beats while preferring the shorter neighbor
  const merged = clauses.map((c) => ({
    text: c.words.join(" ").trim(),
    startSec: c.startSec,
    endSec: c.endSec,
  }));

  while (merged.length > 3) {
    let shortestIdx = -1;
    let shortestDur = Infinity;
    for (let i = 0; i < merged.length; i++) {
      const d = merged[i].endSec - merged[i].startSec;
      if (d < shortestDur) {
        shortestDur = d;
        shortestIdx = i;
      }
    }
    if (shortestDur >= 1.6 && merged.length <= 28) break;
    if (shortestIdx === -1) break;

    if (shortestIdx === 0) {
      merged[1].text = `${merged[0].text} ${merged[1].text}`.trim();
      merged[1].startSec = merged[0].startSec;
      merged.splice(0, 1);
    } else if (shortestIdx === merged.length - 1) {
      merged[shortestIdx - 1].text = `${merged[shortestIdx - 1].text} ${merged[shortestIdx].text}`.trim();
      merged[shortestIdx - 1].endSec = merged[shortestIdx].endSec;
      merged.splice(shortestIdx, 1);
    } else {
      const prevDur = merged[shortestIdx - 1].endSec - merged[shortestIdx - 1].startSec;
      const nextDur = merged[shortestIdx + 1].endSec - merged[shortestIdx + 1].startSec;
      if (prevDur <= nextDur) {
        merged[shortestIdx - 1].text = `${merged[shortestIdx - 1].text} ${merged[shortestIdx].text}`.trim();
        merged[shortestIdx - 1].endSec = merged[shortestIdx].endSec;
        merged.splice(shortestIdx, 1);
      } else {
        merged[shortestIdx + 1].text = `${merged[shortestIdx].text} ${merged[shortestIdx + 1].text}`.trim();
        merged[shortestIdx + 1].startSec = merged[shortestIdx].startSec;
        merged.splice(shortestIdx, 1);
      }
    }
  }

  // Ensure contiguous 0 -> safeTotal coverage with zero gaps
  if (merged.length > 0) {
    merged[0].startSec = 0;
    merged[merged.length - 1].endSec = Number(safeTotal.toFixed(3));
    for (let i = 1; i < merged.length; i++) {
      merged[i].startSec = merged[i - 1].endSec;
    }
  }

  return merged.map((m) => ({
    text: m.text,
    startSec: Number(m.startSec.toFixed(3)),
    endSec: Number(m.endSec.toFixed(3)),
    durationSec: Math.max(1.0, Number((m.endSec - m.startSec).toFixed(3))),
  }));
}

/**
 * Coalesces fine-grained script segments into 5-8 rhythmic animation chapters (5.5s-11s each)
 * covering 100% of totalDurationSec seamlessly without gaps.
 */
export function coalesceMotionSegments(
  segments: MotionInputSegment[],
  totalDurationSec: number,
): Array<{ text: string; startSec: number; endSec: number; durationSec: number }> {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 30);
  const cleaned =
    segments && segments.length > 0
      ? segments.map((s) => ({ text: String(s.text || "").trim(), duration: Math.max(1.5, Number(s.duration) || 5) }))
      : [{ text: "Ислямско напомняне", duration: safeTotal }];

  const targetCount = Math.max(4, Math.min(20, Math.round(safeTotal / 3.4)));

  // If fewer segments than target and duration is long, split long segments cleanly by sentences/words
  while (cleaned.length < targetCount && cleaned.some((s) => s.duration >= 5.5)) {
    let longestIdx = 0;
    for (let i = 1; i < cleaned.length; i++) {
      if (cleaned[i].duration > cleaned[longestIdx].duration) longestIdx = i;
    }
    const seg = cleaned[longestIdx];
    const words = seg.text.split(/\s+/).filter(Boolean);
    if (words.length < 6) break;
    const mid = Math.floor(words.length / 2);
    const halfDur = Number((seg.duration / 2).toFixed(2));
    cleaned.splice(
      longestIdx,
      1,
      { text: words.slice(0, mid).join(" "), duration: halfDur },
      { text: words.slice(mid).join(" "), duration: Number((seg.duration - halfDur).toFixed(2)) },
    );
  }

  // Merge shortest adjacent segments down to targetCount
  while (cleaned.length > targetCount) {
    let shortestIdx = 0;
    for (let i = 1; i < cleaned.length; i++) {
      if (cleaned[i].duration < cleaned[shortestIdx].duration) shortestIdx = i;
    }
    if (shortestIdx === 0 && cleaned.length > 1) {
      cleaned[1].text = `${cleaned[0].text} ${cleaned[1].text}`.trim();
      cleaned[1].duration += cleaned[0].duration;
      cleaned.splice(0, 1);
    } else if (shortestIdx > 0) {
      cleaned[shortestIdx - 1].text = `${cleaned[shortestIdx - 1].text} ${cleaned[shortestIdx].text}`.trim();
      cleaned[shortestIdx - 1].duration += cleaned[shortestIdx].duration;
      cleaned.splice(shortestIdx, 1);
    } else {
      break;
    }
  }

  // Normalize exact startSec/endSec to match totalDurationSec perfectly
  const rawSum = cleaned.reduce((acc, s) => acc + s.duration, 0) || safeTotal;
  const scale = safeTotal / rawSum;
  let cursor = 0;
  return cleaned.map((s, idx) => {
    const startSec = Number(cursor.toFixed(3));
    const endSec =
      idx === cleaned.length - 1
        ? Number(safeTotal.toFixed(3))
        : Number(Math.min(safeTotal, cursor + s.duration * scale).toFixed(3));
    cursor = endSec;
    return {
      text: s.text,
      startSec,
      endSec,
      durationSec: Math.max(1.0, Number((endSec - startSec).toFixed(3))),
    };
  });
}

/**
 * Deterministic topic-aware Salafi palette picker (used as default / fallback).
 */
export function selectSalafiPaletteByTopic(fullText: string, title?: string): MotionPaletteId {
  const combined = `${title || ""} ${fullText}`.toLowerCase();
  if (/(нощ|тахаджуд|дуа|молитв|звезд|луна|сън|спокой|покой|тишин)/i.test(combined)) {
    return "midnight_sapphire";
  }
  if (/(коран|знани|учени|сунн|книг|аят|хадис|учете|истин|мъдрост)/i.test(combined)) {
    return "parchment_scholar";
  }
  if (/(препитани|ризк|милост|благодат|щедрост|слънц|светлин|надежд|рай|дженнет)/i.test(combined)) {
    return "desert_amber";
  }
  if (/(смърт|съден|грях|шейтан|изпитани|предупрежд|страх|време|кратък|дунйа)/i.test(combined)) {
    return "obsidian_glow";
  }
  return "emerald_royal";
}

function pickDeterministicTemplate(text: string, idx: number, prevTemplate?: MotionTemplateId): MotionTemplateId {
  const lower = text.toLowerCase();
  let candidate: MotionTemplateId | null = null;

  if (/(везна|вечни|дунйа|ахира|добрин|грехов|награда|сравн|по-добр|стойност)/i.test(lower)) {
    candidate = "balance_scale";
  } else if (/(намаз|суджуд|молитв|поклон|смирен|джамия)/i.test(lower)) {
    candidate = "believer_sujood_peace";
  } else if (/(дуа|моли|зов|призов|помоли|изпрос|вдигн)/i.test(lower)) {
    candidate = "believer_dua_hands";
  } else if (/(избор|кръстопът|решени|изкушен|заблуд|правият)/i.test(lower)) {
    candidate = "believer_crossroads";
  } else if (/(върви|крачи|следвай|пътят|сират|напътстви|вярващият)/i.test(lower)) {
    candidate = "believer_walking_path";
  } else if (/(защит|щит|шейтан|зло|търпени|сабър|изпитани|враг)/i.test(lower)) {
    candidate = "shield_protection";
  } else if (/(път|крачк|посока|води)/i.test(lower)) {
    candidate = "path_journey";
  } else if (/(време|крат|живот|смърт|миг|покаяни|бързай|отлагай|утре)/i.test(lower)) {
    candidate = "hourglass_time";
  } else if (/(коран|аят|книга|сунна|знание|чете|слово|откровени)/i.test(lower)) {
    candidate = "open_book_rays";
  } else if (/(споменаван|зикр|субханаллах|алхамдулиллах|сърц|покой|дуа)/i.test(lower)) {
    candidate = "dhikr_ripples";
  } else if (/(не|вместо|разлик|срещу|истина|лъжа|ширк|таухид)/i.test(lower)) {
    candidate = "comparison_split";
  } else if (/(стъпк|първо|второ|трето|начин|действие|започни|приложи)/i.test(lower)) {
    candidate = "steps_ladder";
  } else if (/(компас|цел|ориентир|посока|кибла|вяра|иман)/i.test(lower)) {
    candidate = "compass_qibla";
  } else if (/(садака|барака|плод|дърво|семе|расте|препитани|ризк|благодат)/i.test(lower)) {
    candidate = "seed_to_tree";
  } else if (/(врата|ключ|дуа|истигфар|облекчени|отвори|изход)/i.test(lower)) {
    candidate = "key_door";
  } else if (/(вериг|окови|освобод|покаяни|тауба|навик|грях|страст)/i.test(lower)) {
    candidate = "chain_break";
  } else if (/(пречист|искрен|ихляс|сърц|душа|намерени|таухид)/i.test(lower)) {
    candidate = "heart_clarity";
  } else if (/(светлин|тъмнин|мрак|надежд|милост)/i.test(lower)) {
    candidate = "light_from_darkness";
  }

  const activeTemplates = ALL_MOTION_TEMPLATES.filter((t) => t !== "cinematic_ai_scene");
  if (!candidate || candidate === prevTemplate) {
    const rotation = activeTemplates.filter((t) => t !== prevTemplate);
    candidate = rotation[idx % rotation.length];
  }
  return candidate;
}

function pickSemanticSubLabel(text: string, fallbackIndex: number): string {
  const low = text.toLowerCase();
  if (/търпен|сабр|устояв|изпитан|трудност|болка|страдан/.test(low)) return "ТЪРПЕНИЕ И САБР";
  if (/дуа|молитв|молба|зова|обърнете\s+се|помощ/.test(low)) return "ИСКРЕНА ДУА";
  if (/упован|тауаккул|довери|сигурност/.test(low)) return "УПОВАНИЕ В АЛЛАХ";
  if (/милост|прошк|опрощ|покаян|тауба/.test(low)) return "МИЛОСТ ОТ АЛЛАХ";
  if (/сърц|покой|сакина|спокой|утеха/.test(low)) return "ПОКОЙ ЗА СЪРЦЕТО";
  if (/наград|рай|дженнет|побед|вечн/.test(low)) return "ВЕЧНА НАГРАДА";
  if (/коран|сура|аят|откровен|книга/.test(low)) return "СЪВЕТ ОТ КОРАНА";
  if (/благодар|алхамдулиллях|шукр|милости/.test(low)) return "БЛАГОДАРНОСТ";
  const pool = [
    "СЪВЕТ ОТ КОРАНА",
    "СИЛАТА НА ВЯРАТА",
    "ТЪРПЕНИЕ И САБР",
    "УПОВАНИЕ В АЛЛАХ",
    "МИЛОСТ ОТ АЛЛАХ",
    "ПОКОЙ ЗА СЪРЦЕТО",
  ];
  return pool[fallbackIndex % pool.length];
}

function extractCompactHeadlines(text: string, fallbackIndex: number): { top: string; accent: string; sub: string } {
  const clean = text
    .replace(/[„“"«»()\[\].,!?:;—–]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = clean.split(" ").filter((w) => w.length >= 2);
  const sub = pickSemanticSubLabel(clean, fallbackIndex);
  if (words.length >= 4) {
    const top = words.slice(0, 2).join(" ").toUpperCase();
    const accent = words.slice(2, 4).join(" ").toUpperCase();
    return { top: top.slice(0, 22), accent: accent.slice(0, 22), sub };
  }
  if (words.length >= 2) {
    return { top: words[0].toUpperCase().slice(0, 20), accent: words[1].toUpperCase().slice(0, 20), sub };
  }
  const defaults = [
    { top: "СИЛАТА НА", accent: "ТАУХИДА", sub: "ЕДИНОБОЖИЕ" },
    { top: "ИСТИНСКИЯТ", accent: "ПОКОЙ", sub: "ПОКОЙ ЗА СЪРЦЕТО" },
    { top: "ПРАВИЯТ", accent: "ПЪТ", sub: "ПЪТЯТ НА ВЯРАТА" },
    { top: "ВЕЧНАТА", accent: "НАГРАДА", sub: "ВЕЧНА НАГРАДА" },
  ];
  return defaults[fallbackIndex % defaults.length];
}

const FORBIDDEN_MOTION_LABEL_RE =
  /(суфи|дервиш|талисман|амулет|музика|магия|астролог|зодиак|карма|чакра|вселената\s+ти|моли\s+се\s+на\s+светец|идол|икона)/iu;

function sanitizeLabel(val: unknown, maxLen: number, fallback: string): string {
  let s = String(val || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[„“"«»\[\]{}*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return sanitizeCanvasCyrillicLabel(fallback, maxLen) || fallback;

  // Apply Salafi theological respect & terminology sanitization to every on-screen Motion Graphics label
  s = sanitizeTheologicalRespect(s).replace(/\s+/g, " ").trim();

  // Reject any non-Salafi, Sufi, shirk, or esoteric label immediately -> safe fallback
  if (!s || FORBIDDEN_MOTION_LABEL_RE.test(s)) {
    return sanitizeCanvasCyrillicLabel(fallback, maxLen) || fallback;
  }

  // Strip unsupported Canvas glyphs (`ﷺ`/`ﷻ`/tofu `▯`) and trim on WHOLE WORDS without mid-blessing `…` cuts!
  const clean = sanitizeCanvasCyrillicLabel(s, maxLen);
  return clean || sanitizeCanvasCyrillicLabel(fallback, maxLen) || fallback;
}

const ALL_ATMOSPHERES: MotionAtmosphereId[] = [
  "golden_sunbeams",
  "drifting_mist",
  "mercy_rain",
  "starry_shimmer",
  "desert_breeze",
];
const ALL_CAMERAS: MotionCameraProfileId[] = [
  "zoom_push",
  "pan_left_right",
  "pan_right_left",
  "pull_back_reveal",
  "gentle_rise",
];
const ALL_2D_STYLES: Motion2DArtStyleId[] = [
  "desert_dunes_horizon",
  "mosque_courtyard_night",
  "mountain_river_valley",
  "olive_grove_breeze",
  "starlit_archway_journey",
];

interface MotionVisualMemoryEntry {
  paletteId: MotionPaletteId;
  atmosphereId: MotionAtmosphereId;
  artStyleId: Motion2DArtStyleId;
  cameraProfileId: MotionCameraProfileId;
  templates: MotionTemplateId[];
  createdAt: number;
}

async function readRecentMotionMemory(): Promise<MotionVisualMemoryEntry[]> {
  if (typeof window !== "undefined") return [];
  try {
    const { readCollectionJson } = await import("./studio-db");
    const parsed = await readCollectionJson<MotionVisualMemoryEntry[]>(
      "motion_visual_memory.json",
      [],
    );
    return Array.isArray(parsed) ? parsed.slice(-6) : [];
  } catch {
    return [];
  }
}

async function saveMotionMemory(entry: MotionVisualMemoryEntry): Promise<void> {
  if (typeof window !== "undefined") return;
  try {
    const { mutateCollectionJson } = await import("./studio-db");
    await mutateCollectionJson<MotionVisualMemoryEntry[]>(
      "motion_visual_memory.json",
      [],
      (cur) => ({
        next: [...(Array.isArray(cur) ? cur : []), entry].slice(-6),
      }),
    );
  } catch {}
}

function pickNonRepeating<T>(all: T[], recentValues: T[]): T {
  const fresh = all.filter((item) => !recentValues.includes(item));
  const pool = fresh.length > 0 ? fresh : all.filter((item) => item !== recentValues[recentValues.length - 1]);
  const finalPool = pool.length > 0 ? pool : all;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

const ALL_ACTORS: Motion2DActorId[] = [
  "walk_across_scene",
  "two_people_talking",
  "helping_giving_sadaqah",
  "entering_mosque_arch",
  "reading_quran_seated",
  "making_dua_skyward",
  "sujood_tranquility",
  "crossroads_decision",
  "climbing_mountain_steps",
  "planting_seed_tree",
  "breaking_sin_chains",
  "shield_blocking_darkness",
  "carrying_lantern_night",
  "reconciling_two_brothers",
  "standing_before_scales",
  "wiping_darkness_to_light",
];
const ALL_PROPS: Motion2DPropId[] = [
  "none",
  "glowing_archway",
  "open_quran_light",
  "rising_crescent_dawn",
  "growing_olive_tree",
  "breaking_chains",
  "protective_shield",
  "flowing_hourglass",
  "tilting_balance_scale",
  "ascending_steps",
  "radiating_dhikr_waves",
  "swaying_lantern",
  "guiding_compass",
];
const ALL_STYLE_MOVES: Motion2DStyleMoveId[] = [
  "zoom_in_dramatic",
  "pan_sweep_right",
  "pan_sweep_left",
  "rise_upward",
  "pulse_reveal",
];

function composeFallbackBlueprint(
  spokenText: string,
  idx: number,
  defaultWorld: Motion2DArtStyleId,
  defaultAtm: MotionAtmosphereId,
): Custom25DSceneBlueprint {
  const lower = spokenText.toLowerCase();
  const world = ALL_2D_STYLES[(ALL_2D_STYLES.indexOf(defaultWorld) + idx) % ALL_2D_STYLES.length];
  const atmosphere = ALL_ATMOSPHERES[(ALL_ATMOSPHERES.indexOf(defaultAtm) + Math.floor(idx / 2)) % ALL_ATMOSPHERES.length];
  const motionStyle = ALL_STYLE_MOVES[idx % ALL_STYLE_MOVES.length];

  let actor: Motion2DActorId = ALL_ACTORS[idx % ALL_ACTORS.length];
  if (/(намаз|суджуд|молитв|поклон|смирен)/i.test(lower)) actor = "sujood_tranquility";
  else if (/(дуа|моли|зов|призов|изпрос|вдигн)/i.test(lower)) actor = "making_dua_skyward";
  else if (/(садака|милостиня|помог|дари|бедн)/i.test(lower)) actor = "helping_giving_sadaqah";
  else if (/(помир|прост|прошк|братств|единств)/i.test(lower)) actor = "reconciling_two_brothers";
  else if (/(разговор|каза|попита|хората|съвет|напомн|обясн)/i.test(lower)) actor = "two_people_talking";
  else if (/(коран|книга|чете|аят|знание|учи|сунна)/i.test(lower)) actor = "reading_quran_seated";
  else if (/(джамия|врата|влезе|арка|домът на аллах|облекчени)/i.test(lower)) actor = "entering_mosque_arch";
  else if (/(стъпк|изкач|връх|усилие|цел|постоянств)/i.test(lower)) actor = "climbing_mountain_steps";
  else if (/(семе|дърво|плод|барака|расте|ризк)/i.test(lower)) actor = "planting_seed_tree";
  else if (/(вериг|грях|покаяни|тауба|свобод|окови)/i.test(lower)) actor = "breaking_sin_chains";
  else if (/(защит|щит|търпени|сабър|изпитани|шейтан|зло)/i.test(lower)) actor = "shield_blocking_darkness";
  else if (/(нощ|тъмнин|фенер|тахаджуд|мрак)/i.test(lower)) actor = "carrying_lantern_night";
  else if (/(везна|дела|награда|съден|справедлив)/i.test(lower)) actor = "standing_before_scales";
  else if (/(светлин|надежд|зора|изгрев|милост)/i.test(lower)) actor = "wiping_darkness_to_light";
  else if (/(избор|кръстопът|решени|заблуд|дунйа|ахира)/i.test(lower)) actor = "crossroads_decision";
  else if (/(върви|крачи|път|сират|следвай|отиде|живот)/i.test(lower)) actor = "walk_across_scene";

  let prop: Motion2DPropId = "radiating_dhikr_waves";
  if (/(коран|книга|аят|сунна|знание)/i.test(lower)) prop = "open_quran_light";
  else if (/(везна|дела|награда|дунйа|ахира)/i.test(lower)) prop = "tilting_balance_scale";
  else if (/(защит|щит|търпени|сабър|изпитани)/i.test(lower)) prop = "protective_shield";
  else if (/(време|крат|смърт|живот|миг)/i.test(lower)) prop = "flowing_hourglass";
  else if (/(садака|барака|плод|дърво|ризк|милост)/i.test(lower)) prop = "growing_olive_tree";
  else if (/(врата|ключ|изход|облекчени)/i.test(lower)) prop = "glowing_archway";
  else if (/(вериг|грях|покаяни|тауба|свобод)/i.test(lower)) prop = "breaking_chains";
  else if (/(стъпк|първо|второ|трето|действие)/i.test(lower)) prop = "ascending_steps";
  else if (/(нощ|тахаджуд|тъмнин|фенер)/i.test(lower)) prop = "swaying_lantern";
  else if (/(посока|компас|кибла|истина)/i.test(lower)) prop = "guiding_compass";
  else if (/(изгрев|надежд|зора|светлин)/i.test(lower)) prop = "rising_crescent_dawn";

  return { world, atmosphere, actor, prop, motionStyle };
}

/**
 * Plans a complete Salafi 2.5D Pure-2D Motion Graphics storyboard using 1 single fast Gemini 3.8 Flash call
 * with cross-video anti-repeat memory so NO two consecutive videos repeat the same art style,
 * atmosphere, camera choreography, palette, or template sequence!
 */
export async function planSalafiMotionStoryboard(params: {
  segments: MotionInputSegment[];
  totalDurationSec: number;
  title?: string;
  preferredPalette?: "auto" | MotionPaletteId;
  artEngine?: "sabr_stories_2d" | "live_tiktok_cinema" | "tanzil_vector" | "cinema_3d";
  wordTimings?: Array<{ word: string; start: number; end: number }>;
  /** Optional character mode passed through to pure-2D Sabr Stories planner (e.g. "none" enforces strict symbolic lock) */
  characterMode?: "none" | "faceless_silhouettes" | "shaykh_3d_halal" | string;
  /** Optional Arabic Quran calligraphy text for Sabr 2D void-stage headers */
  quranArabic?: string;
  skipAi?: boolean;
  /** Skip the 2-Agent live per-sentence Prompt Director + Coder (e.g. during early pre-TTS proposal drafts) */
  skipLiveAgents?: boolean;
  /** Skip AI#2 2D-canvas Animation Coder when native 3D Blender Cycles scenes supply all visuals */
  skipLiveCoder?: boolean;
  /** True when foreground live-coded animations will composite over a 3D Cycles / Tanzil world */
  overlayOn3DBackground?: boolean;
  /** Explicit Post-Render QA repair directive when self-healing a video that failed visual QA */
  qaRepairFeedback?: string;
}): Promise<MotionStoryboardPlan> {
  const chosenArtEngine: "sabr_stories_2d" | "live_tiktok_cinema" | "tanzil_vector" | "cinema_3d" =
    params.artEngine || "tanzil_vector";
  const recentMem = await readRecentMotionMemory();
  const lastEntry = recentMem[recentMem.length - 1];
  const recentPalettes = recentMem.slice(-2).map((m) => m.paletteId);
  const recentAtmospheres = recentMem.slice(-2).map((m) => m.atmosphereId);
  const recentStyles = recentMem.slice(-3).map((m) => m.artStyleId);
  const recentCameras = recentMem.slice(-2).map((m) => m.cameraProfileId);
  const lastVideoTemplates = new Set(lastEntry?.templates || []);

  const exactTimed =
    params.wordTimings && params.wordTimings.length >= 4
      ? buildExactTimedMotionSegments(params.wordTimings, params.totalDurationSec)
      : [];
  const timed =
    exactTimed.length >= 2
      ? exactTimed
      : coalesceMotionSegments(params.segments, params.totalDurationSec);
  const fullText = timed.map((t) => t.text).join(" ");
  let fallbackPalette =
    params.preferredPalette && params.preferredPalette !== "auto" && MOTION_PALETTES[params.preferredPalette]
      ? params.preferredPalette
      : selectSalafiPaletteByTopic(fullText, params.title);

  // Rotate palette automatically when in "auto" mode if the previous video used the exact same palette
  if ((!params.preferredPalette || params.preferredPalette === "auto") && recentPalettes.includes(fallbackPalette)) {
    const allPaletteIds = Object.keys(MOTION_PALETTES) as MotionPaletteId[];
    fallbackPalette = pickNonRepeating(allPaletteIds, recentPalettes);
  }

  const chosenAtmosphereId = pickNonRepeating(ALL_ATMOSPHERES, recentAtmospheres);
  const chosenArtStyleId = pickNonRepeating(ALL_2D_STYLES, recentStyles);
  const chosenCameraProfileId = pickNonRepeating(ALL_CAMERAS, recentCameras);

  let chosenPaletteId: MotionPaletteId = fallbackPalette;
  let aiScenes: any[] | null = null;

  if (!params.skipAi && chosenArtEngine !== "sabr_stories_2d") {
    try {
      const segPrompt = timed
        .map((s, i) => `Scene ${i + 1} [${s.startSec.toFixed(2)}s -> ${s.endSec.toFixed(2)}s] (${s.durationSec}s): "${s.text.slice(0, 220)}"`)
        .join("\n");

      const systemPrompt = `Ти си Главен Филмов Анимационен Хореограф (3D Blender Свят + Реалистично 2-ставно 2D Движение) на Салафи видео студио.

ГЛАВНО ЗЛАТНО ПРАВИЛО ("КОГАТО ГОВОРИ ЗА ДЕЙСТВИЕ — АНИМАЦИЯТА БУКВАЛНО ГО ИЗВЪРШВА!"):
За всяка от ${timed.length} точно времево заключени български сцени ([startSec -> endSec]) прочети КАКВО КОНКРЕТНО ДЕЙСТВИЕ се споменава и избери ТОЧНИЯ "realAction", който физически го изиграва от p=0.0 (startSec) до p=1.0 (endSec)!

ДОСТЪПНИ "realAction" СЦЕНИ (2-ставен 2D безлик силует с истински колена/лакти и физически реквизит):
- "pray_salah_sujood": застава в намаз -> прави руку (поклон) -> коленичи -> спуска чело в суджуд на килима
- "raise_hands_dua": спира смирено -> вдига двете свити ръце нагоре за дуа -> златни лъчи се издигат
- "give_sadaqah": приближава се с дарение -> подава садака от ръка на ръка на нуждаещ се -> бараката расте
- "read_open_quran": седи пред рахлето -> физически отваря Корана -> страниците се разлистват със светлина
- "perform_wudu_wash": навежда се над чешма/вода -> гребе вода и измива ръцете си (абдест) -> мръсотията изчезва
- "carry_burden_to_relief": върви прегърбен под тежка скала/товар -> коленичи в упование -> товарът се пръска и се изправя
- "break_sin_chains": опъва тежки железни вериги на китките -> разкъсва ги на златни искри -> крачи свободен
- "shield_deflect_trials": вдига златен щит -> тъмни стрели се удрят и разбиват в щита на търпението
- "unlock_open_door": завърта златен ключ в затворена ислямска порта -> бута двете врати широко -> влиза в светлината
- "choose_straight_path": спира на кръстопът -> оглежда тъмния и светлия път -> отхвърля заблудата -> тръгва по правия път
- "climb_ascending_steps": стъпва крак по крак по 4 каменни стъпала (всяко светва при докосване) -> стига върха
- "plant_seed_grow_tree": коленичи и засажда сияйно семе в земята -> отстъпва -> израства високо маслиново дърво с плодове
- "calm_anger_breathe": напрегнат сред искри на гняв -> поема дъх, сяда спокойно (Сунна при гняв) -> гневът угасва
- "reconcile_two_brothers": двама братя с гръб един към друг -> обръщат се -> приближават се и си подават ръце в помирение
- "two_people_advising": двама души разговарят — говорещият жестикулира с гласа, слушателят кима и приема съвета
- "carry_lantern_darkness": върви в тъмнината с люлеещ се фенер, чиято светлина буквално прогонва мрака пред него
- "wake_fajr_dawn": изправя се в нощта -> вдига ръце/светлина докато изгрява златната зора на Фаджр
- "guard_tongue_silence": спира остри червени думи с ръка -> изрича чисти златни искри на зикр/добри думи
- "weigh_deeds_scale": поставя добро дело на везната Мизан -> рамото се накланя с истинска физика към Ахира
- "purify_heart_clarity": слага ръце на сърцето -> тъмните петна излизат и се разсейват -> сърцето озарява двора
- "honor_parents_care": по-млад човек се приближава с уважение и грижа към седнал възрастен под лъчи милост
- "race_time_hourglass": гледа изтичащия пясъчен часовник -> обръща се решително и ускорява крачка към светлината
- "walk_to_light": уверено крачи с реалистична походка и оставя сияйни стъпки към осветената арка

ЗАДЪЛЖИТЕЛНО ХАЛАЛ ПРАВИЛО ЗА ПРОРОЦИ И АНГЕЛИ (0 ЧОВЕШКИ ФИГУРИ!):
Ако конкретното изречение говори за Пророк (Мухаммед ﷺ, Аюб, Муса, Юсуф, Ибрахим и др.) или Ангел, НИКОГА не избирай човешки realAction! Избери САМО един от тези 8 символични действия (0 хора):
- "symbolic_storm_to_sunlight": буреносни облаци и дъжд се разтварят -> слънчеви лъчи и бликащ извор
- "symbolic_open_book_revelation": затворен Коран на рахле се разтваря сам и разлиства светещи страници
- "symbolic_unlock_sanctuary_gate": златен ключ влиза, завърта се и отваря широко двойните порти към светлина
- "symbolic_chains_shatter": опънати железни вериги се пръскат на златни искри
- "symbolic_scale_mizan": златната везна Мизан се накланя с пружинна физика към вечната награда
- "symbolic_seed_to_olive_tree": сияйно семе пада в почвата и израства величествено маслиново дърво
- "symbolic_shield_and_dhikr": златен щит отблъсква стрели докато вълни на сакина се разливат
- "symbolic_hourglass_and_dawn": златен пясъчен часовник изтича докато хоризонтът се озарява

СЪЩО ТАКА върни за всяка сцена:
- realAction: точният ID от горния списък.
- actionSummaryBg: кратко описание на български "Начало: ... -> Край: ..." (до 95 знака).
- blueprint: { world, atmosphere, actor, prop, motionStyle }:
  * world: "desert_dunes_horizon" | "mosque_courtyard_night" | "mountain_river_valley" | "olive_grove_breeze" | "starlit_archway_journey"
  * atmosphere: "golden_sunbeams" | "drifting_mist" | "mercy_rain" | "starry_shimmer" | "desert_breeze"
  * actor: "walk_across_scene" | "two_people_talking" | "helping_giving_sadaqah" | "entering_mosque_arch" | "reading_quran_seated" | "making_dua_skyward" | "sujood_tranquility" | "crossroads_decision" | "climbing_mountain_steps" | "planting_seed_tree" | "breaking_sin_chains" | "shield_blocking_darkness" | "carrying_lantern_night" | "reconciling_two_brothers" | "standing_before_scales" | "wiping_darkness_to_light"
  * prop: "none" | "glowing_archway" | "open_quran_light" | "rising_crescent_dawn" | "growing_olive_tree" | "breaking_chains" | "protective_shield" | "flowing_hourglass" | "tilting_balance_scale" | "ascending_steps" | "radiating_dhikr_waves" | "swaying_lantern" | "guiding_compass"
  * motionStyle: "zoom_in_dramatic" | "pan_sweep_right" | "pan_sweep_left" | "rise_upward" | "pulse_reveal"
- liveCode: 8–20 реда чист JS за (ctx, p, t, voice, pal, api), който извиква api.drawGround(api.GROUND_Y,22); api.playRealAction('<realAction>', p, t, voice); и добавя подходяща 3D среда (api.drawStars / api.drawMountain / api.drawPillar / api.drawArch / api.drawParticles). ЗАБРАНЕНИ: process, require, import, eval, Function, fetch, while(true), for(;;), window, document.
- headlineTop (1–3 думи, макс 20 знака, БГ ГЛАВНИ БУКВИ), headlineAccent (1–2 думи, макс 18 знака), subLabel (1–2 думи, макс 18 знака), leftLabel (макс 14 знака), rightLabel (макс 14 знака).

СТРОГИ ХАЛАЛ ПРАВИЛА: 0 очи/нос/уста/лица, 0 жени, 0 животни, 0 музика, 0 кристални топки/магия, никога Пророци или Ангели като хора.

ВЪРНИ САМО ВАЛИДЕН JSON обект без markdown:
{
  "paletteId": "midnight_sapphire",
  "scenes": [
    {
      "realAction": "pray_salah_sujood",
      "headlineTop": "ПОКОЙ В",
      "headlineAccent": "СУДЖУДА",
      "subLabel": "НАМАЗ",
      "leftLabel": "ДУНЙА",
      "rightLabel": "АХИРА",
      "actionSummaryBg": "Начало: застава в намаз и прави руку -> Край: спуска се в суджуд със златна сакина",
      "blueprint": {
        "world": "mosque_courtyard_night",
        "atmosphere": "starry_shimmer",
        "actor": "sujood_tranquility",
        "prop": "radiating_dhikr_waves",
        "motionStyle": "zoom_in_dramatic"
      },
      "liveCode": "api.drawStars(t,24);api.drawGround(api.GROUND_Y,22);api.drawPillar(145,api.GROUND_Y,46,420,0.8);api.drawPillar(905,api.GROUND_Y,46,420,0.8);api.playRealAction('pray_salah_sujood',p,t,voice);api.drawParticles(api.CX,api.CY,740,520,20,t,-1);"
    }
  ]
}`;

      const raw = await geminiChat(
        "gemini-3.8-flash",
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Заглавие: ${params.title || "Ислямско напомняне"}\n\nСцени:\n${segPrompt}` },
        ],
        true,
      );

      const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (
        (!params.preferredPalette || params.preferredPalette === "auto") &&
        parsed?.paletteId &&
        MOTION_PALETTES[parsed.paletteId as MotionPaletteId]
      ) {
        chosenPaletteId = parsed.paletteId as MotionPaletteId;
      }
      if (Array.isArray(parsed?.scenes) && parsed.scenes.length > 0) {
        aiScenes = parsed.scenes;
      }
    } catch (err) {
      console.warn("[motion-director] Falling back to deterministic Salafi storyboard:", err);
    }
  }

  let prevTemplate: MotionTemplateId | undefined;
  let prevRealAction: RealActionId | undefined;
  let prevTanzilWorld: TanzilWorldId | undefined;
  let prevBlenderStoryScene: Blender3DStorySceneId | undefined;
  const usedBlenderSceneCounts = new Map<Blender3DStorySceneId, number>();
  const usedActorsInVideo = new Set<Motion2DActorId>();
  const finalScenes: MotionScenePlan[] = timed.map((seg, idx) => {
    const ai = aiScenes?.[idx];
    let tpl: MotionTemplateId =
      ai?.template && ALL_MOTION_TEMPLATES.includes(ai.template)
        ? (ai.template as MotionTemplateId)
        : pickDeterministicTemplate(seg.text, idx, prevTemplate);

    if (tpl === prevTemplate || (tpl !== "cinematic_ai_scene" && lastVideoTemplates.has(tpl) && idx % 2 === 1)) {
      const freshPool = ALL_MOTION_TEMPLATES.filter((t) => t !== prevTemplate && !lastVideoTemplates.has(t));
      tpl = freshPool.length > 0 ? freshPool[idx % freshPool.length] : pickDeterministicTemplate(seg.text, idx + 1, prevTemplate);
    }
    prevTemplate = tpl;

    const fallbackHead = extractCompactHeadlines(seg.text, idx);
    const rawSteps = Array.isArray(ai?.steps) && ai.steps.length >= 3 ? ai.steps : ["ОСЪЗНАВАНЕ", "ДЕЙСТВИЕ", "ПОСТОЯНСТВО"];
    const fbBp = composeFallbackBlueprint(seg.text, idx, chosenArtStyleId, chosenAtmosphereId);
    const aiBp = ai?.blueprint;
    let chosenActor: Motion2DActorId = ALL_ACTORS.includes(aiBp?.actor) ? aiBp.actor : fbBp.actor;
    if (usedActorsInVideo.has(chosenActor)) {
      const freshActors = ALL_ACTORS.filter((a) => !usedActorsInVideo.has(a));
      if (freshActors.length > 0) chosenActor = freshActors[idx % freshActors.length];
    }
    usedActorsInVideo.add(chosenActor);

    const customBlueprint: Custom25DSceneBlueprint = {
      world: ALL_2D_STYLES.includes(aiBp?.world) ? aiBp.world : fbBp.world,
      atmosphere: ALL_ATMOSPHERES.includes(aiBp?.atmosphere) ? aiBp.atmosphere : fbBp.atmosphere,
      actor: chosenActor,
      prop: ALL_PROPS.includes(aiBp?.prop) ? aiBp.prop : fbBp.prop,
      motionStyle: ALL_STYLE_MOVES.includes(aiBp?.motionStyle) ? aiBp.motionStyle : fbBp.motionStyle,
    };

    const headlineTopClean = sanitizeLabel(ai?.headlineTop, 22, fallbackHead.top).toUpperCase();
    const headlineAccentClean = sanitizeLabel(ai?.headlineAccent, 20, fallbackHead.accent).toUpperCase();
    const rawSummary =
      typeof ai?.actionSummaryBg === "string" && ai.actionSummaryBg.trim().length > 4
        ? sanitizeTheologicalRespect(ai.actionSummaryBg.trim()).slice(0, 140)
        : undefined;

    const resolvedRealAction = resolveRealActionForScene({
      aiAction: typeof ai?.realAction === "string" ? ai.realAction : undefined,
      spokenText: seg.text,
      actionSummaryBg: rawSummary,
      headlineTop: headlineTopClean,
      headlineAccent: headlineAccentClean,
      actorId: customBlueprint.actor,
      template: tpl,
      titleText: params.title,
      sceneIndex: idx,
      prevAction: prevRealAction,
    });
    prevRealAction = resolvedRealAction;

    const aiWorld =
      typeof ai?.tanzilWorld === "string" && (ALL_TANZIL_WORLDS as string[]).includes(ai.tanzilWorld)
        ? (ai.tanzilWorld as TanzilWorldId)
        : undefined;
    const resolvedTanzilWorld =
      aiWorld ||
      pickTanzilWorldForScene({
        realAction: resolvedRealAction,
        spokenText: seg.text,
        headlineTop: headlineTopClean,
        headlineAccent: headlineAccentClean,
        sceneIndex: idx,
        prevWorld: prevTanzilWorld,
      });
    prevTanzilWorld = resolvedTanzilWorld;

    // Assign matched Blender 4.2 Cycles 3D stage upfront so Agent #1, Agent #2, Blender, and 3D compositor stay 100% synced!
    const pickedBlender3D = pickBlender3DStorySceneForText(
      `${seg.text} ${rawSummary || ""}`,
      params.title || "",
      idx,
      prevBlenderStoryScene,
      usedBlenderSceneCounts,
    );
    prevBlenderStoryScene = pickedBlender3D.storyScene;

    const liveCode = typeof ai?.liveCode === "string" ? sanitizeLiveShotCodeInline(ai.liveCode) : undefined;
    const actionSummaryBg = rawSummary || REAL_ACTION_DESCRIPTIONS_BG[resolvedRealAction];

    return {
      index: idx,
      startSec: seg.startSec,
      endSec: seg.endSec,
      durationSec: seg.durationSec,
      template: tpl,
      headlineTop: headlineTopClean,
      headlineAccent: headlineAccentClean,
      subLabel: sanitizeLabel(ai?.subLabel, 20, fallbackHead.sub).toUpperCase(),
      leftLabel: sanitizeLabel(ai?.leftLabel, 15, "ВРЕМЕННО").toUpperCase(),
      rightLabel: sanitizeLabel(ai?.rightLabel, 15, "ВЕЧНО").toUpperCase(),
      heavierSide: ai?.heavierSide === "left" ? "left" : "right",
      steps: [
        sanitizeLabel(rawSteps[0], 15, "СТЪПКА 1").toUpperCase(),
        sanitizeLabel(rawSteps[1], 15, "СТЪПКА 2").toUpperCase(),
        sanitizeLabel(rawSteps[2], 15, "СТЪПКА 3").toUpperCase(),
      ],
      centerPhrase: sanitizeLabel(ai?.centerPhrase, 20, fallbackHead.accent).toUpperCase(),
      customBlueprint,
      realAction: resolvedRealAction,
      tanzilWorld: resolvedTanzilWorld,
      blenderStoryScene: pickedBlender3D.storyScene,
      actionSummaryBg,
      liveCode,
      liveCodeVerified: false,
      spokenText: seg.text,
    };
  });

  // =========================================================================
  // TWO-AGENT LIVE PER-SENTENCE ANIMATION PIPELINE (AI #1 Prompt Director + AI #2 Live Coder)
  // Generates a brand-new, frame-by-frame prompted, freshly coded & canvas-verified
  // 30fps animation for EVERY SINGLE SENTENCE grounded inside its exact 3D background!
  // =========================================================================
  const resolvedPalette = MOTION_PALETTES[chosenPaletteId];
  await ensureOpenSourceHalalAtlasLoaded().catch(() => {});
  const enrichedWordTimeline = buildEnrichedWordSyncTimeline(
    params.wordTimings,
    fullText,
    params.totalDurationSec,
  );
  const actingCueSheets = buildVideoActingCueSheets({
    scenes: finalScenes.map((sc) => ({
      index: sc.index,
      startSec: sc.startSec,
      endSec: sc.endSec,
      durationSec: sc.durationSec,
      spokenText: sc.spokenText,
      worldKey: sc.blenderStoryScene || sc.tanzilWorld,
      symbolicOnly: requiresSymbolicOnlyAction(
        sc.spokenText,
        params.title,
        `${sc.headlineTop} ${sc.headlineAccent}`,
      ),
    })),
    wordTimings: params.wordTimings,
    totalDurationSec: params.totalDurationSec,
  });
  let tiktokCinemaPlan: TikTokCinemaPlan | undefined;
  let sabr2DPlan: Sabr2DStoryPlan | undefined;
  if (chosenArtEngine === "sabr_stories_2d") {
    sabr2DPlan = buildSabr2DStoryPlan({
      scriptText: fullText,
      totalDurationSec: params.totalDurationSec,
      titleText: params.title,
      quranArabic: params.quranArabic,
      wordTimings: params.wordTimings?.map((w) => ({
        word: w.word,
        startSec: w.start,
        endSec: w.end,
      })),
      characterMode: params.characterMode,
      seedHint: `${params.title || ""}|${fullText.slice(0, 64)}`,
    });
  } else if (chosenArtEngine === "live_tiktok_cinema") {
    tiktokCinemaPlan = await planTikTokCinemaStoryboard({
      scenes: finalScenes,
      totalDurationSec: params.totalDurationSec,
      titleText: params.title,
      masterPaletteId: chosenPaletteId,
      wordTimings: params.wordTimings,
      allowAiRefinement: !params.skipAi,
    });
  } else if (typeof window === "undefined" && !params.skipAi && !params.skipLiveAgents && finalScenes.length > 0) {
    try {
      const { generateLivePerSentenceAnimations } = await import("./live-animation-agents");
      const liveOverlay = params.overlayOn3DBackground !== false;
      const agentSummary = await generateLivePerSentenceAnimations({
        title: params.title || "Ислямско напомняне",
        palette: resolvedPalette,
        overlayOn3DBackground: liveOverlay,
        skipLiveCoder: params.skipLiveCoder,
        qaRepairFeedback: params.qaRepairFeedback,
        sentences: finalScenes.map((sc) => {
          const cue = actingCueSheets.get(sc.index);
          return {
            index: sc.index,
            startSec: sc.startSec,
            endSec: sc.endSec,
            durationSec: sc.durationSec,
            spokenText: sc.spokenText,
            headlineTop: sc.headlineTop,
            headlineAccent: sc.headlineAccent,
            blenderStoryScene: sc.blenderStoryScene || "story_mosque_dawn",
            symbolicOnly: requiresSymbolicOnlyAction(
              sc.spokenText,
              params.title,
              `${sc.headlineTop} ${sc.headlineAccent}`,
            ),
            wordSyncPromptLine: createSceneWordSyncController(
              enrichedWordTimeline,
              sc.startSec,
              sc.endSec,
              sc.spokenText,
            ).formatForAiPrompt(),
            actingCuePromptLine: formatActingCueSheetForPrompt(cue),
            wordActionPeak01: cue?.wordActionPeak01 ?? 0.5,
          };
        }),
      });

      for (const shot of agentSummary.shots) {
        const targetScene = finalScenes[shot.sceneIndex];
        if (!targetScene) continue;
        targetScene.liveFramePrompt = shot.framePrompt;
        if (shot.framePrompt?.blenderStoryScene) {
          targetScene.blenderStoryScene = shot.framePrompt.blenderStoryScene;
        }
        if (shot.framePrompt?.keyframes?.p00_start && shot.framePrompt?.keyframes?.p100_resolve) {
          targetScene.actionSummaryBg = `${shot.framePrompt.shotTitleBg}: ${shot.framePrompt.keyframes.p33_action}`.slice(
            0,
            140,
          );
        }
        if (shot.verified && shot.liveCode) {
          targetScene.liveCode = shot.liveCode;
          targetScene.liveCodeVerified = true;
        }
      }
    } catch (liveErr) {
      console.warn(
        "[motion-director] 2-Agent live animation pipeline non-fatal fallback:",
        liveErr instanceof Error ? liveErr.message : liveErr,
      );
    }
  }

  await saveMotionMemory({
    paletteId: chosenPaletteId,
    atmosphereId: chosenAtmosphereId,
    artStyleId: chosenArtStyleId,
    cameraProfileId: chosenCameraProfileId,
    templates: finalScenes.map((s) => s.template).filter((t) => t !== "cinematic_ai_scene"),
    createdAt: Date.now(),
  });

  return {
    paletteId: chosenPaletteId,
    palette: resolvedPalette,
    artEngine: chosenArtEngine,
    sabr2DPlan,
    tiktokCinemaPlan,
    atmosphereId: chosenAtmosphereId,
    artStyleId: chosenArtStyleId,
    cameraProfileId: chosenCameraProfileId,
    wordLocked: exactTimed.length >= 2,
    totalDurationSec: Number(params.totalDurationSec.toFixed(3)),
    scenes: finalScenes,
  };
}
