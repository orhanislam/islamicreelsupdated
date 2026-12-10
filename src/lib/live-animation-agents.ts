import { geminiChat } from "./gemini";
import {
  ALL_BLENDER_3D_STORY_SCENES,
  ARCHITECTURAL_COURTYARD_STORY_SCENES,
  sanitizeBlender3DStorySceneChoice,
  type Blender3DStorySceneId,
} from "./meshy-3d-catalog";
import type { MotionPaletteSpec } from "./motion-graphics-director";
import { requiresSymbolicOnlyAction } from "./real-action-animator";
import type { HalalFoleyEventKind } from "./salafi-halal-sfx";
import { getStage3DProfile } from "./stage-3d-profiles";
import {
  compileLiveShotCode,
  sanitizeLiveShotCode,
  transpileSymbolicSafeCode,
  verifyCompiledLiveShotDetailed,
  type LiveShotRuntimeContext,
} from "./motion-live-codegen";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";

/**
 * TWO-AGENT LIVE PER-SENTENCE ANIMATION PIPELINE
 *
 * For EVERY SINGLE spoken sentence in a video, two specialized AI agents work live on the spot:
 *   - AI Agent #1 (Live Frame Prompt Director):
 *       Analyzes each sentence's exact meaning + its calibrated Blender 4.2 Cycles 3D background stage
 *       and invents a brand-new, non-repeating 4-keyframe (`0% -> 33% -> 66% -> 100%`) live animation prompt
 *       with exact 3D floor depth coordinates so actors move INSIDE the 3D world and NEVER collide with rear props.
 *   - AI Agent #2 (Live 30fps Animation Coder):
 *       Reads AI Agent #1's live frame-by-frame prompts and codes brand-new bespoke 30fps JavaScript Canvas
 *       animations on the spot using the 3D-integrated Canvas API, compiles each shot inside a hardened
 *       Node `vm` sandbox, verifies 4 rendered keyframes on `@napi-rs/canvas` (0 errors, visible pixels,
 *       transparent 3D background preservation, genuine frame-to-frame motion, strict Salafi Halal guardrails),
 *       and runs an automatic self-repair pass for any shot that fails validation!
 */

export type Live3DFloorStyle =
  | "dark_polished_marble"
  | "warm_sandstone"
  | "wet_reflective_stone"
  | "emerald_zellige_marble"
  | "obsidian_mirror"
  | "desert_dunes";

export type Live3DCameraStyle =
  | "slow_dolly_in"
  | "crane_rise_reveal"
  | "subtle_orbit_left"
  | "subtle_orbit_right"
  | "low_hero_push"
  | "pull_back_majesty";

export type Live3DAtmosphereMood =
  | "dramatic_godrays"
  | "rising_gold_sparks"
  | "calm_clear_night"
  | "storm_clearing"
  | "warm_dawn_haze";

export type Live3DArchStyle =
  | "pointed_andalusian"
  | "horseshoe_cordoba"
  | "multifoil_moroccan"
  | "twin_arcade"
  | "open_colonnade"
  | "minimalist_monolith"
  | "domed_pavilion"
  | "none";

export type Live3DColumnLayout =
  | "flanking_pair"
  | "deep_hypostyle"
  | "wide_courtyard"
  | "octagonal_pillars"
  | "none";

export type Live3DFloorPattern =
  | "perspective_gold_grid"
  | "octagonal_star_inlay"
  | "concentric_sanctuary_rings"
  | "wide_travertine_slabs"
  | "herringbone_courtyard"
  | "minimalist_mirror_seam";

export type Live3DHorizonBackdrop =
  | "distant_minaret_skyline"
  | "misty_mountain_silhouettes"
  | "rolling_far_dunes"
  | "cypress_garden_wall"
  | "starry_open_infinity"
  | "moonlit_sea_horizon";

export type Live3DCelestialBody =
  | "crescent_left"
  | "crescent_right"
  | "full_moon_halo"
  | "low_dawn_glow"
  | "starfield_only"
  | "divine_zenith_shaft";

export type Live3DHangingElements =
  | "swaying_brass_lanterns"
  | "suspended_noor_orbs"
  | "draped_arch_lamps"
  | "none";

export interface Live3DSceneDirective {
  floorStyle: Live3DFloorStyle;
  cameraStyle: Live3DCameraStyle;
  atmosphereMood: Live3DAtmosphereMood;
  archStyle?: Live3DArchStyle;
  archCount?: number;
  archWidth?: number;
  archHeight?: number;
  columnLayout?: Live3DColumnLayout;
  floorPattern?: Live3DFloorPattern;
  floorRgb?: [number, number, number];
  stoneRgb?: [number, number, number];
  goldRgb?: [number, number, number];
  horizonBackdrop?: Live3DHorizonBackdrop;
  celestialBody?: Live3DCelestialBody;
  hangingElements?: Live3DHangingElements;
  cameraLensMm?: number;
  skyLowRgb?: [number, number, number];
  skyMidRgb?: [number, number, number];
  skyHighRgb?: [number, number, number];
  accentRgb?: [number, number, number];
  keyLightRgb?: [number, number, number];
  proceduralSeed: number;
  /** Hayah-Stage 6.0: Normalized 0.18..0.88 climax inside this shot for Blender 4.2 word-synced keyframe peak */
  wordActionPeak01?: number;
}

const ALL_FLOOR_STYLES: Live3DFloorStyle[] = [
  "dark_polished_marble",
  "warm_sandstone",
  "wet_reflective_stone",
  "emerald_zellige_marble",
  "obsidian_mirror",
  "desert_dunes",
];

/** Smooth honed architectural courtyard floor styles that harmonize 100% with 2D vector characters */
export const SMOOTH_COURTYARD_FLOOR_STYLES: Live3DFloorStyle[] = [
  "dark_polished_marble",
  "emerald_zellige_marble",
  "obsidian_mirror",
  "wet_reflective_stone",
  "warm_sandstone",
];

export const ALL_ARCH_STYLES: Live3DArchStyle[] = [
  "pointed_andalusian",
  "horseshoe_cordoba",
  "multifoil_moroccan",
  "twin_arcade",
  "open_colonnade",
  "minimalist_monolith",
  "domed_pavilion",
  "none",
];

export const ALL_COLUMN_LAYOUTS: Live3DColumnLayout[] = [
  "flanking_pair",
  "deep_hypostyle",
  "wide_courtyard",
  "octagonal_pillars",
  "none",
];

export const ALL_FLOOR_PATTERNS: Live3DFloorPattern[] = [
  "perspective_gold_grid",
  "octagonal_star_inlay",
  "concentric_sanctuary_rings",
  "wide_travertine_slabs",
  "herringbone_courtyard",
  "minimalist_mirror_seam",
];

export const ALL_HORIZON_BACKDROPS: Live3DHorizonBackdrop[] = [
  "distant_minaret_skyline",
  "misty_mountain_silhouettes",
  "rolling_far_dunes",
  "cypress_garden_wall",
  "starry_open_infinity",
  "moonlit_sea_horizon",
];

export const ALL_CELESTIAL_BODIES: Live3DCelestialBody[] = [
  "crescent_left",
  "crescent_right",
  "full_moon_halo",
  "low_dawn_glow",
  "starfield_only",
  "divine_zenith_shaft",
];

export const ALL_HANGING_ELEMENTS: Live3DHangingElements[] = [
  "swaying_brass_lanterns",
  "suspended_noor_orbs",
  "draped_arch_lamps",
  "none",
];

const ALL_CAMERA_STYLES: Live3DCameraStyle[] = [
  "slow_dolly_in",
  "crane_rise_reveal",
  "subtle_orbit_left",
  "subtle_orbit_right",
  "low_hero_push",
  "pull_back_majesty",
];

const ALL_ATMOSPHERE_MOODS: Live3DAtmosphereMood[] = [
  "dramatic_godrays",
  "rising_gold_sparks",
  "calm_clear_night",
  "storm_clearing",
  "warm_dawn_haze",
];

const ALL_SFX_HINTS: HalalFoleyEventKind[] = [
  "silk_air_whoosh",
  "deep_wind_gust",
  "parchment_page_turn",
  "stone_footsteps",
  "water_mercy_ripple",
  "cloth_prayer_settle",
  "earth_stone_rumble",
  "wood_gate_open",
  "dry_chain_snap",
  "sand_hourglass_trickle",
  "lantern_warm_flicker",
];

export interface LiveFrameShotPrompt {
  sceneIndex: number;
  shotTitleBg: string;
  /** Exact visual takeaway: what a viewer watching ON MUTE immediately understands from this scene */
  visualExplanationBg?: string;
  /** Concrete visual explainer mechanic chosen for this sentence */
  explainerMechanic?: string;
  /** 1-3 ultra-crisp uppercase Bulgarian callout labels shown right next to animated props/diagrams */
  calloutLabelsBg?: string[];
  /** Exact note on how foreground elements live INSIDE the 3D background without overlapping rear props */
  stageIntegrationNote: string;
  startX: number;
  endX: number;
  /** 0.0 = close foreground (y≈1152, scale≈1.12), 1.0 = deeper midground (y≈1066, scale≈0.80) */
  startDepth: number;
  endDepth: number;
  keyframes: {
    p00_start: string;
    p33_action: string;
    p66_climax: string;
    p100_resolve: string;
  };
  propsAndEffects: string[];
  /**
   * Creative per-sentence choice decided LIVE by AI Agent #1:
   *  - true: faceless 2D male believer best explains this sentence
   *  - false: pure character-free visual/symbolic animation fits this sentence better!
   * ALWAYS forced to false whenever `symbolicOnly` (Prophet/Angel) is true.
   */
  useCharacter: boolean;
  /** Strict Salafi Halal guardrail: true whenever Prophet/Angel is referenced (0 humans allowed!) */
  symbolicOnly: boolean;
  /** Matched Blender 4.2 Cycles 3D stage rendered behind this shot */
  blenderStoryScene: Blender3DStorySceneId;
  /** Live per-shot 3D Blender scene directive (floor, camera, sky/accent RGB, seed) so NO two videos repeat! */
  live3DSpec?: Live3DSceneDirective;
  /** Live per-sentence 100% Salafi Halal organic foley hint */
  sfxHint?: HalalFoleyEventKind;
}

export interface LiveSentenceInput {
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  spokenText: string;
  headlineTop: string;
  headlineAccent: string;
  blenderStoryScene: Blender3DStorySceneId;
  symbolicOnly?: boolean;
  /** Chronological Faster-Whisper word-by-word trigger table for millisecond choreography */
  wordSyncPromptLine?: string;
  /** Hayah-Stage 6.0: Pre-solved multi-beat word-locked actor + stage choreography cue sheet */
  actingCuePromptLine?: string;
  wordActionPeak01?: number;
}

export interface LiveAnimationAgentShotResult {
  sceneIndex: number;
  framePrompt: LiveFrameShotPrompt;
  liveCode?: string;
  verified: boolean;
  repaired: boolean;
  diagnostics?: string;
}

export interface LiveAnimationPipelineSummary {
  shots: LiveAnimationAgentShotResult[];
  promptedCount: number;
  verifiedCount: number;
  repairedCount: number;
  elapsedMs: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
}

function extractJsonPayload(raw: string): any | null {
  if (!raw || typeof raw !== "string") return null;
  const stripped = raw
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(stripped);
  } catch {
    // Try extracting the outermost JSON object or array
    const objStart = stripped.indexOf("{");
    const objEnd = stripped.lastIndexOf("}");
    if (objStart >= 0 && objEnd > objStart) {
      try {
        return JSON.parse(stripped.slice(objStart, objEnd + 1));
      } catch {}
    }
    const arrStart = stripped.indexOf("[");
    const arrEnd = stripped.lastIndexOf("]");
    if (arrStart >= 0 && arrEnd > arrStart) {
      try {
        return JSON.parse(stripped.slice(arrStart, arrEnd + 1));
      } catch {}
    }
    return null;
  }
}

interface LiveVisualHistoryEntry {
  title: string;
  paletteId: string;
  createdAt: number;
  shotTitles: string[];
  mechanics: string[];
  cameraStyles: string[];
  floorStyles: string[];
}

async function loadRecentLiveVisualHistory(): Promise<LiveVisualHistoryEntry[]> {
  if (typeof window !== "undefined") return [];
  try {
    const { readCollectionJson } = await import("./studio-db");
    const parsed = await readCollectionJson<LiveVisualHistoryEntry[]>(
      "live_animation_memory.json",
      [],
    );
    return Array.isArray(parsed) ? parsed.slice(-12) : [];
  } catch {
    return [];
  }
}

async function recordLiveVisualHistory(entry: LiveVisualHistoryEntry): Promise<void> {
  if (typeof window !== "undefined") return;
  try {
    const { mutateCollectionJson } = await import("./studio-db");
    await mutateCollectionJson<LiveVisualHistoryEntry[]>(
      "live_animation_memory.json",
      [],
      (cur) => ({
        next: [...(Array.isArray(cur) ? cur : []), entry].slice(-12),
      }),
    );
  } catch {
    // non-fatal
  }
}

function parseRgbTuple(v: unknown, minChannel = 0, maxChannel = 1): [number, number, number] | undefined {
  if (!Array.isArray(v) || v.length !== 3) return undefined;
  const nums = v.map((n) => Number(n));
  if (nums.some((n) => !Number.isFinite(n))) return undefined;
  // Support either 0..1 linear or 0..255 sRGB gracefully
  const maxV = Math.max(...nums);
  const norm =
    maxV > 1.05
      ? nums.map((n) => clamp(n / 255, minChannel, maxChannel))
      : nums.map((n) => clamp(n, minChannel, maxChannel));
  return [Number(norm[0].toFixed(4)), Number(norm[1].toFixed(4)), Number(norm[2].toFixed(4))];
}

/** Generates a fresh cryptographic 31-bit positive integer nonce so back-to-back videos NEVER share seeds */
export function createFreshVideoLiveNonce(): number {
  try {
    if (typeof globalThis.crypto?.getRandomValues === "function") {
      const arr = new Uint32Array(1);
      globalThis.crypto.getRandomValues(arr);
      const val = arr[0] & 0x7fffffff;
      if (val > 0) return val;
    }
  } catch {
    // fallback below
  }
  return Math.max(1, Math.floor(Math.random() * 0x7fffffff) || 1);
}

function mixU32(x: number): number {
  let h = x >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function hashStringU32(text: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  const s = String(text || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return mixU32(h);
}

function seededCyclePick<T>(items: readonly T[], nonce: number, salt: number, index: number): T {
  const n = items.length;
  if (n <= 1) return items[0];
  const cycle = Math.floor(Math.max(0, index) / n);
  const offset = Math.max(0, index) % n;

  const buildPerm = (cyc: number): T[] => {
    const arr = [...items];
    let state = mixU32((nonce ^ Math.imul(cyc + 1, 0x9e3779b1) ^ salt) >>> 0) || 1;
    for (let i = arr.length - 1; i > 0; i--) {
      state = mixU32(state + 0x6d2b79f5);
      const j = state % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  let curPerm = buildPerm(cycle);
  if (cycle > 0) {
    const prevLast = buildPerm(cycle - 1)[n - 1];
    if (curPerm[0] === prevLast) {
      curPerm = [...curPerm.slice(1), curPerm[0]];
    }
  }
  return curPerm[offset];
}

interface PaletteLinearAnchors {
  skyHigh: [number, number, number];
  skyMid: [number, number, number];
  skyLow: [number, number, number];
  floor: [number, number, number];
  stone: [number, number, number];
  gold: [number, number, number];
  accent: [number, number, number];
  keyLight: [number, number, number];
}

const PALETTE_LINEAR_ANCHORS: Record<string, PaletteLinearAnchors> = {
  midnight_sapphire: {
    skyHigh: [0.006, 0.014, 0.038],
    skyMid: [0.018, 0.048, 0.118],
    skyLow: [0.048, 0.105, 0.215],
    floor: [0.012, 0.024, 0.048],
    stone: [0.042, 0.068, 0.115],
    gold: [0.84, 0.64, 0.24],
    accent: [0.91, 0.75, 0.38],
    keyLight: [0.96, 0.84, 0.58],
  },
  emerald_royal: {
    skyHigh: [0.005, 0.020, 0.017],
    skyMid: [0.016, 0.068, 0.056],
    skyLow: [0.044, 0.145, 0.116],
    floor: [0.011, 0.032, 0.027],
    stone: [0.038, 0.082, 0.070],
    gold: [0.86, 0.66, 0.25],
    accent: [0.94, 0.77, 0.40],
    keyLight: [0.97, 0.86, 0.60],
  },
  desert_amber: {
    skyHigh: [0.018, 0.011, 0.022],
    skyMid: [0.068, 0.036, 0.048],
    skyLow: [0.185, 0.098, 0.056],
    floor: [0.034, 0.022, 0.015],
    stone: [0.105, 0.072, 0.048],
    gold: [0.90, 0.68, 0.26],
    accent: [0.96, 0.80, 0.42],
    keyLight: [0.99, 0.86, 0.58],
  },
  parchment_scholar: {
    skyHigh: [0.014, 0.022, 0.036],
    skyMid: [0.045, 0.064, 0.096],
    skyLow: [0.142, 0.126, 0.098],
    floor: [0.028, 0.026, 0.022],
    stone: [0.096, 0.084, 0.068],
    gold: [0.82, 0.62, 0.22],
    accent: [0.90, 0.72, 0.34],
    keyLight: [0.98, 0.90, 0.72],
  },
  obsidian_glow: {
    skyHigh: [0.005, 0.008, 0.016],
    skyMid: [0.020, 0.028, 0.052],
    skyLow: [0.062, 0.074, 0.118],
    floor: [0.012, 0.015, 0.024],
    stone: [0.046, 0.054, 0.076],
    gold: [0.88, 0.64, 0.21],
    accent: [0.95, 0.72, 0.28],
    keyLight: [0.98, 0.84, 0.54],
  },
};

function shiftRgbTuple(
  base: [number, number, number],
  uR: number,
  uG: number,
  uB: number,
  spread: [number, number, number],
  minVal: number,
  maxVal: number,
): [number, number, number] {
  return [
    Number(clamp(base[0] + (uR - 0.5) * 2 * spread[0], minVal, maxVal).toFixed(4)),
    Number(clamp(base[1] + (uG - 0.5) * 2 * spread[1], minVal, maxVal).toFixed(4)),
    Number(clamp(base[2] + (uB - 0.5) * 2 * spread[2], minVal, maxVal).toFixed(4)),
  ];
}

function sanitizeFloorStyleForScene(
  rawFloor: unknown,
  storyScene: Blender3DStorySceneId,
  useCharacter: boolean,
  fallbackFloor: Live3DFloorStyle,
): Live3DFloorStyle {
  const candidate = (ALL_FLOOR_STYLES as string[]).includes(String(rawFloor || ""))
    ? (rawFloor as Live3DFloorStyle)
    : fallbackFloor;
  if (candidate === "desert_dunes") {
    const isExplicitOutdoorDesert =
      storyScene === "story_desert_well_oasis" || storyScene === "story_desert_caravan_path";
    if (useCharacter || !isExplicitOutdoorDesert) {
      return isExplicitOutdoorDesert ? "warm_sandstone" : "dark_polished_marble";
    }
  }
  return candidate;
}

interface ParsedSignatureRecord {
  sceneIndex: number;
  archStyle: string;
  floorPattern: string;
  horizonBackdrop: string;
  cameraStyle: string;
  celestialBody: string;
  floorStyle: string;
  proceduralSeed: number;
  floorRgbKey: string;
  skyMidRgbKey: string;
}

function parseUsedSignatures(usedSignatures?: Set<string>): ParsedSignatureRecord[] {
  if (!usedSignatures || usedSignatures.size === 0) return [];
  const records: ParsedSignatureRecord[] = [];
  for (const raw of usedSignatures) {
    const parts = raw.split("|");
    if (parts.length >= 10 && parts[0] === "v1") {
      records.push({
        sceneIndex: Number(parts[1]),
        archStyle: parts[2],
        floorPattern: parts[3],
        horizonBackdrop: parts[4],
        cameraStyle: parts[5],
        celestialBody: parts[6],
        floorStyle: parts[7],
        proceduralSeed: Number(parts[8]),
        floorRgbKey: parts[9],
        skyMidRgbKey: parts[10] || "",
      });
    } else if (parts.length >= 3) {
      records.push({
        sceneIndex: -1,
        archStyle: parts[0],
        floorPattern: parts[1],
        horizonBackdrop: parts[2],
        cameraStyle: parts[3] || "",
        celestialBody: parts[4] || "",
        floorStyle: parts[5] || "",
        proceduralSeed: Number(parts[6] || -1),
        floorRgbKey: parts[7] || "",
        skyMidRgbKey: parts[8] || "",
      });
    }
  }
  return records;
}

/**
 * Synthesizes a 100% unique, non-repeating live parametric 3D & 2.5D architectural world directive
 * for each spoken sentence in a video:
 *  - Uses a fresh cryptographic `videoLiveNonce` when omitted so two runs on the exact same script NEVER share worlds.
 *  - Enforces ZERO intra-video duplicate `(archStyle, floorPattern, horizonBackdrop)` tuples, ZERO consecutive
 *    `floorPattern` / `archStyle` / `cameraStyle` / `celestialBody` / `floorStyle`, and distinct per-shot RGBs & `proceduralSeed`!
 *  - Keeps ALL 6 `floorPattern`s and `floorRgb` (`0.008..0.068` linear) smooth, dark-luxury, and 100% character-harmonious!
 */
export function synthesizeUniqueLive3DSpecForSentence(params: {
  spokenText: string;
  sceneIndex: number;
  totalScenes: number;
  paletteId?: string;
  videoLiveNonce?: number;
  usedSignatures?: Set<string>;
  wordActionPeak01?: number;
  aiOverrides?: Partial<Live3DSceneDirective> | Record<string, any>;
  storyScene?: Blender3DStorySceneId;
  useCharacter?: boolean;
}): Live3DSceneDirective {
  const idx = Math.max(0, Math.floor(params.sceneIndex || 0));
  const total = Math.max(1, Math.floor(params.totalScenes || 1));
  const nonce =
    typeof params.videoLiveNonce === "number" && Number.isFinite(params.videoLiveNonce) && params.videoLiveNonce > 0
      ? Math.floor(params.videoLiveNonce) & 0x7fffffff
      : createFreshVideoLiveNonce();
  const rawAi = params.aiOverrides && typeof params.aiOverrides === "object" ? params.aiOverrides : {};
  const text = String(params.spokenText || "");
  const textHash = hashStringU32(text, nonce ^ Math.imul(idx + 1, 0x45d9f3b));
  const priorRecords = parseUsedSignatures(params.usedSignatures);
  const prevShot =
    priorRecords.find((r) => r.sceneIndex === idx - 1) ||
    (priorRecords.length > 0 ? priorRecords[priorRecords.length - 1] : undefined);

  const pickSemanticHint = (): {
    arch?: Live3DArchStyle;
    horizon?: Live3DHorizonBackdrop;
    celestial?: Live3DCelestialBody;
    hanging?: Live3DHangingElements;
  } => {
    if (/(?:мор[ея]|океан|вълн|бряг|вода)/iu.test(text)) {
      return { horizon: "moonlit_sea_horizon", celestial: "full_moon_halo" };
    }
    if (/(?:планин|връх|скал|височин)/iu.test(text)) {
      return { horizon: "misty_mountain_silhouettes", arch: "open_colonnade" };
    }
    if (/(?:пустин|пясъ|оазис|керван)/iu.test(text)) {
      return { horizon: "rolling_far_dunes", arch: "horseshoe_cordoba" };
    }
    if (/(?:градин|дърв|лист|клони|зелен|дженнет)/iu.test(text)) {
      return { horizon: "cypress_garden_wall", arch: "multifoil_moroccan" };
    }
    if (/(?:зора|утро|фаджр|изгрев)/iu.test(text)) {
      return { celestial: "low_dawn_glow", arch: "pointed_andalusian" };
    }
    if (/(?:небе|звезд|нощ|вселен)/iu.test(text)) {
      return { horizon: "starry_open_infinity", celestial: "crescent_right" };
    }
    if (/(?:джами|михраб|намаз|суджуд|храм)/iu.test(text)) {
      return { horizon: "distant_minaret_skyline", arch: "domed_pavilion", hanging: "swaying_brass_lanterns" };
    }
    return {};
  };
  const semHint = pickSemanticHint();

  const validEnum = <T extends string>(val: unknown, list: readonly T[]): T | undefined =>
    typeof val === "string" && (list as readonly string[]).includes(val.trim()) ? (val.trim() as T) : undefined;

  let archStyle: Live3DArchStyle =
    validEnum(rawAi.archStyle, ALL_ARCH_STYLES) ||
    seededCyclePick(ALL_ARCH_STYLES, nonce, 0x13579bdf, idx);
  let floorPattern: Live3DFloorPattern =
    validEnum(rawAi.floorPattern, ALL_FLOOR_PATTERNS) ||
    seededCyclePick(ALL_FLOOR_PATTERNS, nonce, 0x2468ace1, idx);
  let horizonBackdrop: Live3DHorizonBackdrop =
    validEnum(rawAi.horizonBackdrop, ALL_HORIZON_BACKDROPS) ||
    seededCyclePick(ALL_HORIZON_BACKDROPS, nonce, 0x517cc1b7, idx);
  let cameraStyle: Live3DCameraStyle =
    validEnum(rawAi.cameraStyle, ALL_CAMERA_STYLES) ||
    seededCyclePick(ALL_CAMERA_STYLES, nonce, 0x3b9aca07, idx);
  let celestialBody: Live3DCelestialBody =
    validEnum(rawAi.celestialBody, ALL_CELESTIAL_BODIES) ||
    seededCyclePick(ALL_CELESTIAL_BODIES, nonce, 0x6c8e9cf5, idx);
  let hangingElements: Live3DHangingElements =
    validEnum(rawAi.hangingElements, ALL_HANGING_ELEMENTS) ||
    seededCyclePick(ALL_HANGING_ELEMENTS, nonce, 0x7f4a7c15, idx);
  const columnLayout: Live3DColumnLayout =
    validEnum(rawAi.columnLayout, ALL_COLUMN_LAYOUTS) ||
    seededCyclePick(ALL_COLUMN_LAYOUTS, nonce, 0x94d049bb, idx);
  const atmosphereMood: Live3DAtmosphereMood =
    validEnum(rawAi.atmosphereMood, ALL_ATMOSPHERE_MOODS) ||
    seededCyclePick(ALL_ATMOSPHERE_MOODS, nonce, 0x1f83d9ab, idx);

  const baseSmoothFloor = seededCyclePick(SMOOTH_COURTYARD_FLOOR_STYLES, nonce, 0x5be0cd19, idx);
  let floorStyle: Live3DFloorStyle = sanitizeFloorStyleForScene(
    rawAi.floorStyle || baseSmoothFloor,
    params.storyScene || "story_sanctuary_gate_opening",
    params.useCharacter ?? true,
    baseSmoothFloor,
  );

  if (!rawAi.horizonBackdrop && semHint.horizon && semHint.horizon !== prevShot?.horizonBackdrop) {
    const candidateTupleUsed = priorRecords.some(
      (r) => r.archStyle === archStyle && r.floorPattern === floorPattern && r.horizonBackdrop === semHint.horizon,
    );
    if (!candidateTupleUsed) {
      horizonBackdrop = semHint.horizon;
    }
  }

  const prevArch = prevShot?.archStyle ?? (idx > 0 ? seededCyclePick(ALL_ARCH_STYLES, nonce, 0x13579bdf, idx - 1) : "");
  const prevFloorPat =
    prevShot?.floorPattern ?? (idx > 0 ? seededCyclePick(ALL_FLOOR_PATTERNS, nonce, 0x2468ace1, idx - 1) : "");
  const prevCam =
    prevShot?.cameraStyle ?? (idx > 0 ? seededCyclePick(ALL_CAMERA_STYLES, nonce, 0x3b9aca07, idx - 1) : "");
  const prevCelestial =
    prevShot?.celestialBody ?? (idx > 0 ? seededCyclePick(ALL_CELESTIAL_BODIES, nonce, 0x6c8e9cf5, idx - 1) : "");
  const prevFloorStyle =
    prevShot?.floorStyle ?? (idx > 0 ? seededCyclePick(SMOOTH_COURTYARD_FLOOR_STYLES, nonce, 0x5be0cd19, idx - 1) : "");

  if (archStyle === prevArch) {
    archStyle = ALL_ARCH_STYLES[(ALL_ARCH_STYLES.indexOf(archStyle) + 1 + (idx % (ALL_ARCH_STYLES.length - 1))) % ALL_ARCH_STYLES.length];
  }
  if (floorPattern === prevFloorPat) {
    floorPattern =
      ALL_FLOOR_PATTERNS[(ALL_FLOOR_PATTERNS.indexOf(floorPattern) + 1 + (idx % (ALL_FLOOR_PATTERNS.length - 1))) % ALL_FLOOR_PATTERNS.length];
  }
  if (cameraStyle === prevCam) {
    cameraStyle =
      ALL_CAMERA_STYLES[(ALL_CAMERA_STYLES.indexOf(cameraStyle) + 1 + (idx % (ALL_CAMERA_STYLES.length - 1))) % ALL_CAMERA_STYLES.length];
  }
  if (celestialBody === prevCelestial) {
    celestialBody =
      ALL_CELESTIAL_BODIES[
        (ALL_CELESTIAL_BODIES.indexOf(celestialBody) + 1 + (idx % (ALL_CELESTIAL_BODIES.length - 1))) %
          ALL_CELESTIAL_BODIES.length
      ];
  }
  if (floorStyle === prevFloorStyle) {
    const curSmoothIdx = Math.max(0, SMOOTH_COURTYARD_FLOOR_STYLES.indexOf(floorStyle));
    floorStyle = SMOOTH_COURTYARD_FLOOR_STYLES[(curSmoothIdx + 1) % SMOOTH_COURTYARD_FLOOR_STYLES.length];
  }

  const isTupleTaken = (a: string, f: string, h: string) =>
    priorRecords.some((r) => r.archStyle === a && r.floorPattern === f && r.horizonBackdrop === h);

  if (isTupleTaken(archStyle, floorPattern, horizonBackdrop)) {
    outerSearch: for (let da = 0; da < ALL_ARCH_STYLES.length; da++) {
      const candA = ALL_ARCH_STYLES[(ALL_ARCH_STYLES.indexOf(archStyle) + da) % ALL_ARCH_STYLES.length];
      if (candA === prevArch) continue;
      for (let df = 0; df < ALL_FLOOR_PATTERNS.length; df++) {
        const candF = ALL_FLOOR_PATTERNS[(ALL_FLOOR_PATTERNS.indexOf(floorPattern) + df) % ALL_FLOOR_PATTERNS.length];
        if (candF === prevFloorPat) continue;
        for (let dh = 0; dh < ALL_HORIZON_BACKDROPS.length; dh++) {
          const candH =
            ALL_HORIZON_BACKDROPS[(ALL_HORIZON_BACKDROPS.indexOf(horizonBackdrop) + dh) % ALL_HORIZON_BACKDROPS.length];
          if (!isTupleTaken(candA, candF, candH)) {
            archStyle = candA;
            floorPattern = candF;
            horizonBackdrop = candH;
            break outerSearch;
          }
        }
      }
    }
  }

  if (archStyle === "none" && hangingElements === "draped_arch_lamps") {
    hangingElements = "suspended_noor_orbs";
  }

  let shotMix = mixU32((nonce ^ Math.imul(idx + 1, 0x9e3779b1) ^ Math.imul(total + 7, 0x85ebca6b) ^ textHash) >>> 0);
  let proceduralSeed = ((shotMix % 2_000_000_000) + 100_003) | 0;
  while (priorRecords.some((r) => r.proceduralSeed === proceduralSeed)) {
    shotMix = mixU32(shotMix + 0x6d2b79f5);
    proceduralSeed = ((shotMix % 2_000_000_000) + 100_003) | 0;
  }

  const unit = (salt: number) => (mixU32((proceduralSeed ^ salt) >>> 0) % 10000) / 10000;

  const defaultArchCount =
    archStyle === "none"
      ? 1
      : archStyle === "twin_arcade"
        ? 2
        : archStyle === "open_colonnade"
          ? 3 + (proceduralSeed % 3)
          : 1 + ((proceduralSeed + idx) % 4);
  const archCount = Math.round(clamp(Number(rawAi.archCount ?? defaultArchCount), 1, 5));
  const archWidth = Number(clamp(Number(rawAi.archWidth ?? 2.65 + unit(0x1111) * 1.85), 2.5, 4.6).toFixed(2));
  const archHeight = Number(clamp(Number(rawAi.archHeight ?? 4.30 + unit(0x2222) * 1.55), 4.2, 5.9).toFixed(2));
  const cameraLensMm = Number(clamp(Number(rawAi.cameraLensMm ?? 29 + unit(0x3333) * 10.5), 28, 40).toFixed(1));

  const palAnchors = PALETTE_LINEAR_ANCHORS[params.paletteId || "midnight_sapphire"] || PALETTE_LINEAR_ANCHORS.midnight_sapphire;
  const idxPhase = (idx + 1) / Math.max(2, total + 1);

  let floorRgb =
    parseRgbTuple(rawAi.floorRgb, 0.008, 0.066) ||
    shiftRgbTuple(
      palAnchors.floor,
      (unit(0xa101) * 0.65 + idxPhase * 0.35) % 1,
      (unit(0xa102) * 0.65 + idxPhase * 0.53) % 1,
      (unit(0xa103) * 0.65 + idxPhase * 0.71) % 1,
      [0.014, 0.015, 0.018],
      0.008,
      0.066,
    );
  let skyMidRgb =
    parseRgbTuple(rawAi.skyMidRgb, 0.008, 0.32) ||
    shiftRgbTuple(
      palAnchors.skyMid,
      (unit(0xb201) * 0.6 + idxPhase * 0.4) % 1,
      (unit(0xb202) * 0.6 + idxPhase * 0.57) % 1,
      (unit(0xb203) * 0.6 + idxPhase * 0.79) % 1,
      [0.024, 0.028, 0.038],
      0.008,
      0.28,
    );

  let colorBump = 1;
  while (
    priorRecords.some(
      (r) => r.floorRgbKey === floorRgb.join(",") || r.skyMidRgbKey === skyMidRgb.join(","),
    ) &&
    colorBump <= 16
  ) {
    floorRgb = shiftRgbTuple(
      palAnchors.floor,
      unit(0xa101 + colorBump * 17),
      unit(0xa102 + colorBump * 31),
      unit(0xa103 + colorBump * 47),
      [0.016, 0.017, 0.020],
      0.008,
      0.066,
    );
    skyMidRgb = shiftRgbTuple(
      palAnchors.skyMid,
      unit(0xb201 + colorBump * 19),
      unit(0xb202 + colorBump * 37),
      unit(0xb203 + colorBump * 53),
      [0.028, 0.032, 0.042],
      0.008,
      0.29,
    );
    colorBump++;
  }

  const skyHighRgb =
    parseRgbTuple(rawAi.skyHighRgb, 0.003, 0.14) ||
    shiftRgbTuple(palAnchors.skyHigh, unit(0xc301), unit(0xc302), unit(0xc303), [0.009, 0.011, 0.016], 0.003, 0.095);
  const skyLowRgb =
    parseRgbTuple(rawAi.skyLowRgb, 0.02, 0.48) ||
    shiftRgbTuple(palAnchors.skyLow, unit(0xd401), unit(0xd402), unit(0xd403), [0.042, 0.038, 0.048], 0.024, 0.42);
  const stoneRgb =
    parseRgbTuple(rawAi.stoneRgb, 0.022, 0.24) ||
    shiftRgbTuple(palAnchors.stone, unit(0xe501), unit(0xe502), unit(0xe503), [0.024, 0.024, 0.028], 0.024, 0.20);
  const goldRgb =
    parseRgbTuple(rawAi.goldRgb, 0.35, 1.0) ||
    shiftRgbTuple(palAnchors.gold, unit(0xf601), unit(0xf602), unit(0xf603), [0.065, 0.06, 0.055], 0.45, 0.98);
  const accentRgb =
    parseRgbTuple(rawAi.accentRgb, 0.25, 1.0) ||
    shiftRgbTuple(palAnchors.accent, unit(0x1701), unit(0x1702), unit(0x1703), [0.06, 0.065, 0.07], 0.35, 0.99);
  const keyLightRgb =
    parseRgbTuple(rawAi.keyLightRgb, 0.35, 1.0) ||
    shiftRgbTuple(palAnchors.keyLight, unit(0x2801), unit(0x2802), unit(0x2803), [0.045, 0.055, 0.07], 0.48, 1.0);

  if (params.usedSignatures) {
    params.usedSignatures.add(
      [
        "v1",
        idx,
        archStyle,
        floorPattern,
        horizonBackdrop,
        cameraStyle,
        celestialBody,
        floorStyle,
        proceduralSeed,
        floorRgb.join(","),
        skyMidRgb.join(","),
      ].join("|"),
    );
  }

  return {
    floorStyle,
    cameraStyle,
    atmosphereMood,
    archStyle,
    archCount,
    archWidth,
    archHeight,
    columnLayout,
    floorPattern,
    floorRgb,
    stoneRgb,
    goldRgb,
    horizonBackdrop,
    celestialBody,
    hangingElements,
    cameraLensMm,
    skyLowRgb,
    skyMidRgb,
    skyHighRgb,
    accentRgb,
    keyLightRgb,
    proceduralSeed,
    wordActionPeak01: clamp(Number(params.wordActionPeak01 ?? rawAi.wordActionPeak01 ?? 0.5), 0.18, 0.88),
  };
}

export function buildDeterministicFallbackPrompt(
  sc: LiveSentenceInput,
  symbolicOnly: boolean,
  renderNonce?: number,
  titleText = "",
  opts?: {
    usedSignatures?: Set<string>;
    totalScenes?: number;
    paletteId?: string;
  },
): LiveFrameShotPrompt {
  const effNonce =
    typeof renderNonce === "number" && Number.isFinite(renderNonce) && renderNonce > 0
      ? renderNonce
      : createFreshVideoLiveNonce();
  const safeStoryScene = sanitizeBlender3DStorySceneChoice(
    sc.blenderStoryScene,
    `${sc.spokenText || ""} ${sc.headlineTop || ""} ${sc.headlineAccent || ""}`,
    titleText,
    sc.index,
  );
  const profile = getStage3DProfile(safeStoryScene);
  const sideDir = (sc.index + effNonce) % 2 === 0 ? 1 : -1;
  const startX = sideDir > 0 ? 290 : 750;
  const endX = sideDir > 0 ? 640 : 400;
  const startDepth = sc.index % 3 === 0 ? 0.12 : 0.45;
  const endDepth = sc.index % 3 === 0 ? 0.58 : 0.18;
  const useCharacter = !symbolicOnly && sc.index % 3 !== 1;
  const fallbackLabel = `${sc.headlineAccent || sc.headlineTop || "ПОУКА"}`.trim().toUpperCase().slice(0, 18);
  const live3DSpec = synthesizeUniqueLive3DSpecForSentence({
    spokenText: sc.spokenText || "",
    sceneIndex: sc.index,
    totalScenes: opts?.totalScenes ?? 8,
    paletteId: opts?.paletteId,
    videoLiveNonce: effNonce,
    usedSignatures: opts?.usedSignatures,
    wordActionPeak01: sc.wordActionPeak01,
    storyScene: safeStoryScene,
    useCharacter,
  });
  return {
    sceneIndex: sc.index,
    shotTitleBg: `${sc.headlineTop} ${sc.headlineAccent}`.trim().slice(0, 48) || `Сцена ${sc.index + 1}`,
    visualExplanationBg: `Визуално показва и разяснява: ${sc.spokenText.slice(0, 95)}`,
    explainerMechanic: !useCharacter ? "transformation_split" : "literal_action_callout",
    calloutLabelsBg: [fallbackLabel],
    stageIntegrationNote: !useCharacter
      ? `Символична 3D-интегрирана сцена без човешки фигури пред: ${profile.rearLandmarkBg}`
      : `Безлик 2D персонаж се движи по свободния преден 3D под пред: ${profile.rearLandmarkBg}`,
    startX,
    endX,
    startDepth,
    endDepth,
    keyframes: !useCharacter
      ? {
          p00_start: `Начало: меки златни лъчи и вълни се зараждат над свободния преден под за „${sc.spokenText.slice(0, 60)}“.`,
          p33_action: "Действие: символичният светлинен обект се разгръща плавно в центъра на предния план.",
          p66_climax: "Кулминация: златни искри и сакина кръгове озаряват пода в хармония със задния 3D декор.",
          p100_resolve: "Финал: спокойна сияйна атмосфера подготвя прехода към следващото изречение.",
        }
      : {
          p00_start: `Начало: вярващият влиза по свободния преден 3D под (depth=${startDepth}) за „${sc.spokenText.slice(0, 60)}“.`,
          p33_action: "Действие: крачи плавно в перспектива и извършва смирен жест, съответстващ на изречението.",
          p66_climax: "Кулминация: златна светлина и искри откликват около ръцете и стъпките му по 3D пода.",
          p100_resolve: "Финал: застава спокойно, обърнат към светлината в дълбочина на 3D сцената.",
        },
    propsAndEffects: !useCharacter
      ? ["drawLightBeam", "drawTransformationSplit", "drawGroundRipple", "drawParticles"]
      : ["drawPerson3D", "drawConceptBubble", "drawFootprints", "drawSparkTrail"],
    useCharacter,
    symbolicOnly,
    blenderStoryScene: safeStoryScene,
    live3DSpec,
  };
}

/**
 * AI AGENT #1 — Live Animation Frame Prompt Director ("Специален AI Режисьор на Кадри").
 * Produces a bespoke, non-repeating 4-keyframe live shot prompt for EVERY SINGLE SENTENCE,
 * mathematically matched to the calibrated 3D background stage behind that sentence.
 */
import { sanitizeCanvasCyrillicLabel } from "./fortress-guards";

export async function runLiveFrameDirectorAgent(params: {
  title: string;
  palette: MotionPaletteSpec;
  sentences: LiveSentenceInput[];
  overlayOn3DBackground?: boolean;
  recentHistory?: LiveVisualHistoryEntry[];
  renderNonce?: number;
  videoLiveNonce?: number;
  skipAi?: boolean;
  qaRepairFeedback?: string;
}): Promise<LiveFrameShotPrompt[]> {
  const { title, palette, sentences, overlayOn3DBackground = true, recentHistory = [], qaRepairFeedback } = params;
  const renderNonce = params.videoLiveNonce ?? params.renderNonce ?? createFreshVideoLiveNonce();
  if (!sentences || sentences.length === 0) return [];

  const resolvedFlags = sentences.map((sc) =>
    sc.symbolicOnly !== undefined
      ? Boolean(sc.symbolicOnly)
      : requiresSymbolicOnlyAction(sc.spokenText, title, `${sc.headlineTop} ${sc.headlineAccent}`),
  );

  if (params.skipAi) {
    const offlineSigs = new Set<string>();
    return sentences.map((sc, idx) =>
      buildDeterministicFallbackPrompt(sc, resolvedFlags[idx], renderNonce, title, {
        usedSignatures: offlineSigs,
        totalScenes: sentences.length,
        paletteId: palette?.id,
      }),
    );
  }

  // Chunk into batches of 8 sentences so even 20-sentence videos get rich, untruncated frame prompts in parallel!
  const BATCH_SIZE = 8;
  const batches: Array<{ items: LiveSentenceInput[]; flags: boolean[] }> = [];
  for (let i = 0; i < sentences.length; i += BATCH_SIZE) {
    batches.push({
      items: sentences.slice(i, i + BATCH_SIZE),
      flags: resolvedFlags.slice(i, i + BATCH_SIZE),
    });
  }

  const systemPrompt = `Ти си AI Агент #1 — СПЕЦИАЛЕН ВИЗУАЛЕН РАЗКАЗВАЧ И РЕЖИСЬОР НА ОБЯСНИТЕЛНИ АНИМАЦИИ (Visual Context Explainer Director) за Салафи Ислямско 3D/2D Видео Студио.

ТВОЯТА ГЛАВНА МИСИЯ (ТЕСТ ЗА РАЗБИРАНЕ БЕЗ ЗВУК!):
Зрителят ТРЯБВА да може да гледа цялото видео ДОРИ С ИЗКЛЮЧЕН ЗВУК и само от анимациите да разбере 100% КАКВО СЕ СЛУЧВА, ЗАЩО СЕ СЛУЧВА (причина -> действие -> резултат) и целия смисъл на историята!
За ВСЯКО изречение създай покадров промпт (4 ключови кадъра: p00_start -> p33_action -> p66_climax -> p100_resolve), който СВЪРЗВА историята от предишната сцена към следващата и БУКВАЛНО РАЗЯСНЯВА текста чрез визуални метафори, действия и кратки български етикети!

КАК СЕ ПРАВИ ИСТИНСКО ВИЗУАЛНО РАЗЯСНЕНИЕ (ЗАБРАНЕНИ СА ОБЩИ ПРАЗНИ СЦЕНИ!):
- НИКОГА не режисирай скучно „човек просто ходи с фенер и искри“, ако текстът говори за нещо конкретно!
- ВСЯКА сцена комбинира ДВА СИНХРОНИЗИРАНИ СЛОЯ:
  (А) ФИЗИЧЕСКО ДЕЙСТВИЕ В 3D ПРОСТРАНСТВОТО (depth 0.05..0.75, x=210..840px пред задния 3D декор): героят (или символичните обекти при SYMBOLIC_ONLY=TRUE) буквално разиграва действието (коленичи в дуа, отблъсква стрели с щит, разкъсва окови, подава садака, гледа към небето/земята, чете свитък).
  (Б) КРИСТАЛЕН 1080p ВИЗУАЛЕН ОБЯСНИТЕЛЕН СЛОЙ (зона y=565..745 над героя или до обектите): конкретна обяснителна механика с 1–3 кратки български етикета (1–2 думи на главни букви), която мигновено разяснява контекста:
    • stack_and_erase (drawExplainerStack): напр. „грехове достигнат облаците“ -> блокове ГРЕХОВЕ буквално се трупат нагоре до линия ОБЛАЦИТЕ, а при молба за прошка златен лъч ги ИЗТРИВА до 0!
    • cause_to_effect (drawCauseEffectFlow): напр. „докато Ми се молиш -> Аз ти прощавам“ -> карта ИСКРЕНА ДУА ➔ анимирана златна стрелка ➔ карта ОПРОЩЕНИЕ!
    • comparison_vs (drawComparisonCards): напр. „без да съдружаваш нищо / Таухид“ -> карта ✕ ШИРК (зачерква се и потъмнява) срещу карта ✓ ТАУХИД (издига се и сияе)!
    • meter_shift (drawVisualMeter): напр. „грехове почти колкото земята -> също толкова опрощение“ -> скала ГРЕХОВЕ: ПЪЛНА ЗЕМЯ се превръща в ОПРОЩЕНИЕ: 100%!
    • transformation_split (drawTransformationSplit): драматичен преход ПРЕДИ ➔ СЛЕД (напр. ТЕЖЪК ТОВАР ➔ ЧИСТО СЪРЦЕ)!
    • steps_ladder (drawStepsLadder): 2–3 стъпкова прогресивна Салафи стълбица, която светва ред по ред с отметки (1 ➔ 2 ➔ 3)!
    • sacred_light_card (drawSacredLightCard): царствена стъклена карта със златна корона и 8-лъчева ислямска звезда Руб ел-Хизб за ключов аят/хадис!
    • literal_action_callout (drawConceptBubble + drawFlowArrow + drawVerdictStamp): пояснителни балончета с икона и стрелка точно към действието на героя!

МАГНИТНА КУКА ОЩЕ В 0.0 СЕКУНДА (ЗА СПИРАНЕ НА СКРОЛА В TIKTOK!):
- Сцена #0 (sceneIndex=0) ТРЯБВА да започва МИГНОВЕНО В РАЗГАРА НА ДЕЙСТВИЕТО още на p=0.00 (0 празен екран!): драматичен контраст (напр. тежки окови се пукат от златен лъч, буреносни облаци се разцепват над вярващия в дуа, или везна Мизан се накланя със златни искри)!

ПРАВИЛА ЗА 100% УНИКАЛНОСТ И ЧИСТ DARK-LUXURY МИНИМАЛИЗЪМ (ЗАДЪЛЖИТЕЛНИ!):
- ЗАКОН ЗА МИНИМАЛИЗЪМ: МАКСИМУМ 1 СИЛНА ГЕРОЙ/СИМВОЛНА ВИЗУАЛИЗАЦИЯ + НАЙ-МНОГО 1–2 ЧИСТИ ОБЯСНИТЕЛНИ КАРТИ НА СЦЕНА! СТРОГО ЗАБРАНЕНО е да трупаш 3+ ленти, балончета, баджове и печати на един кадър — чистият простор продава!
- ЗАБРАНЕНА Е SCI-FI / БИОЛОГИЧНА ГРАФИКА: НИКАКВИ ДНК спирали, футуристични мрежи или техно-графики! Само достойни Салафи ислямски и природни метафори!
1. ${overlayOn3DBackground ? "Зад анимацията има жив 3D Blender Cycles свят със СВОБОДЕН ПРЕДЕН ПОД (depth 0.05..0.75). За ВСЯКА сцена ти режисираш на живо и самия 3D свят чрез live3DSpec (floorStyle, cameraStyle, atmosphereMood, и по желание skyMidRgb/accentRgb), за да бъде 3D средата напълно уникална за това конкретно видео!" : "Сцената е върху слоест 2D свят с отворен преден под."}
2. С ГЕРОЙ ИЛИ БЕЗ ГЕРОЙ ("useCharacter": true или false) — ТВОЙ ЖИВ ТВОРЧЕСКИ ИЗБОР ЗА ВСЯКО ИЗРЕЧЕНИЕ:
   - НЕ слагай механично човек във всяка сцена!
   - Избери "useCharacter": true, когато безлик 2D вярващ най-добре предава смисъла (дуа, намаз, борба с товар, садака между двама, избор на кръстопът, четене, покаяние).
   - Избери "useCharacter": false, когато ЧИСТАТА визуална/символична сцена БЕЗ човек обяснява изречението по-силно и по-въздействащо (величието на Аллах, небесни облаци, земя и планини, везна Мизан, пукнат съд, растящо дърво/корени, пясъчен часовник, разкъсващи се окови, чиста схема/сравнение, коранично откровение)!
   - ЗАДЪЛЖИТЕЛНО: Ако за изречение е указано "SYMBOLIC_ONLY: TRUE" (споменава Пророк или Ангел), "useCharacter" ВИНАГИ ТРЯБВА да е false (0 човешки фигури)!
3. СВОБОДНА ИДЕЯ ЗА УНИКАЛНИ ОБЕКТИ: Ако сценарият описва нещо конкретно (напр. пукнат съд с изтичащи добри дела, огледало което се изчиства от прах, мост над бездна, покълващо семе с корени, планина превръщаща се в прах), опиши ТОЧНО този уникален обект в keyframes — Агент #2 ще го нарисува на живо с custom Canvas векторни пътища!
4. НИКОГА две съседни сцени да не повтарят една и съща обяснителна механика, камера, под или поза!
5. Избери за всяка сцена:
   - "blenderStoryScene" измежду: ${ALL_BLENDER_3D_STORY_SCENES.join(", ")}
     * СТРОГО СЕМАНТИЧНО ОГРАНИЧЕНИЕ НА 3D ДЕКОРИТЕ:
       • НИКОГА не избирай "story_ark_waves_tawakkul", освен ако текстът ИЗРИЧНО не описва пророк Нух, ковчега, кораб или потоп (НИКОГА за общи думи като „упование“, „тауаккул“, „изпитание“ или „спасение“!).
       • НИКОГА не избирай "story_parting_sea_storm", освен ако текстът ИЗРИЧНО не описва пророк Муса, Фараона или разцепването на Червено море/океан (НИКОГА за общи думи като „изход“ или „път“!).
       • НИКОГА не избирай "story_cave_boulder_opening", освен ако текстът ИЗРИЧНО не описва пещера, Ал-Кахф, Хира или огромна скала!
       • За добродетели като Хая (срам/скромност), Сабр (търпение), Тауаккул (упование), сърце, лекота, изход, братство, дуа, праведност и ахляк (особено когато useCharacter=true) ВИНАГИ избирай достойни архитектурни дворове и светилища с гладък перспективен под: ${ARCHITECTURAL_COURTYARD_STORY_SCENES.join(", ")}!
   - "live3DSpec": {
       "floorStyle": един от [${SMOOTH_COURTYARD_FLOOR_STYLES.join(", ")}] (гладки архитектурни подове; НИКОГА "desert_dunes" под 2D персонажи!),
       "floorPattern": един от [${ALL_FLOOR_PATTERNS.join(", ")}] (гладки перспективни архитектурни инкрустации — различен за ВСЯКА сцена!),
       "archStyle": един от [${ALL_ARCH_STYLES.join(", ")}] (различна ислямска арка/архитектура за ВСЯКА сцена!),
       "archCount": число 1..5,
       "archWidth": число 2.5..4.6,
       "archHeight": число 4.2..5.9,
       "columnLayout": един от [${ALL_COLUMN_LAYOUTS.join(", ")}],
       "horizonBackdrop": един от [${ALL_HORIZON_BACKDROPS.join(", ")}] (различен далечен хоризонт за ВСЯКА сцена!),
       "celestialBody": един от [${ALL_CELESTIAL_BODIES.join(", ")}],
       "hangingElements": един от [${ALL_HANGING_ELEMENTS.join(", ")}],
       "cameraLensMm": число 28..40,
       "cameraStyle": един от [${ALL_CAMERA_STYLES.join(", ")}],
       "atmosphereMood": един от [${ALL_ATMOSPHERE_MOODS.join(", ")}]
     }
   - "sfxHint": един от 100% Халал органичните фоли звуци [${ALL_SFX_HINTS.join(", ")}] (0% музика/инструменти!).

СТРОГИ САЛАФИ ХАЛАЛ ПРАВИЛА (ЗАДЪЛЖИТЕЛНИ):
- Персонажите (когато useCharacter=true) са САМО 100% безлики плоски 2D мъжки фигури (0 очи, 0 нос, 0 уста, 0 лица, 0 пръсти, 0 жени, 0 животни/птици, 0 музикални инструменти, 0 магия/кристални топки).
- АБСОЛЮТНА ЗАБРАНА ЗА РИСУВАНЕ НА АМУЛЕТИ, СИНИ ОЧИ И ШИРК ПРЕДМЕТИ (ДОРИ КОГАТО ТЕКСТЪТ ГИ ОПРОВЕРГАВА!): Дори ако изречението опровергава червени конци, синьо око против уроки (назар), амулети, талисмани, магия, гадаене, зодии или идоли — СТРОГО ЗАБРАНЕНО е да се рисува синьо око, концентрични сини/бели кръгове със зеница, червен конец/гривна, талисман, амулет, кристална топка или идол! Визуализирай заблудата САМО чрез разкъсващи се тъмни окови (drawChains), разпадащ се тъмен камък на тежестта (drawStoneBurden) и зачеркната текстова карта (✕ СУЕВЕРИЕ), срещупоставени на златния щит на Таухида (drawShield), отворения Коран (drawBook) и лъчите на дуата (drawRisingDuaRays)!

ВЪРНИ САМО ВАЛИДЕН JSON обект:
{
  "shots": [
    {
      "sceneIndex": 0,
      "useCharacter": true,
      "blenderStoryScene": "story_sanctuary_gate_opening",
      "live3DSpec": {
        "floorStyle": "dark_polished_marble",
        "floorPattern": "octagonal_star_inlay",
        "archStyle": "pointed_andalusian",
        "archCount": 3,
        "archWidth": 3.4,
        "archHeight": 5.1,
        "columnLayout": "flanking_pair",
        "horizonBackdrop": "distant_minaret_skyline",
        "celestialBody": "crescent_left",
        "hangingElements": "swaying_brass_lanterns",
        "cameraLensMm": 32,
        "cameraStyle": "crane_rise_reveal",
        "atmosphereMood": "dramatic_godrays"
      },
      "sfxHint": "water_mercy_ripple",
      "shotTitleBg": "Грехове до облаците -> Прошка",
      "visualExplanationBg": "Блокове ГРЕХОВЕ се трупат нагоре до ОБЛАЦИТЕ, после златна светлина на прошката ги изтрива до 0",
      "explainerMechanic": "stack_and_erase",
      "calloutLabelsBg": ["ГРЕХОВЕ", "ОБЛАЦИТЕ", "ПРОШКА"],
      "stageIntegrationNote": "Персонажът коленичи вляво на мокрия 3D каменен под, вдясно се трупат и изтриват блоковете",
      "startX": 320,
      "endX": 360,
      "startDepth": 0.22,
      "endDepth": 0.34,
      "keyframes": {
        "p00_start": "Кадър 0%-25%: тъмни блокове ГРЕХОВЕ започват да се трупат високо нагоре към буреносни облаци",
        "p33_action": "Кадър 25%-55%: кулата достига линията ОБЛАЦИТЕ; вярващият коленичи и вдига ръце в искрена дуа",
        "p66_climax": "Кадър 55%-85%: облаците се разтварят от златен лъч и светлинна вълна изтрива всички блокове до 0",
        "p100_resolve": "Кадър 85%-100%: остава чиста златна светлина и печат 0 — ОПРОСТЕНИ ✓"
      },
      "propsAndEffects": ["blendPerson3D", "drawSkyCloudsClearing", "drawExplainerStack", "drawRisingDuaRays", "drawConceptBubble"]
    }
  ]
}`;

  const recentAvoidBlock =
    recentHistory.length > 0
      ? `\n\nПРЕДИШНИ ВИДЕА (ЗАБРАНЕНО Е ДА ПОВТАРЯШ СЪЩИТЕ ВИЗУАЛНИ МЕТАФОРИ, ПОДОВЕ И КАМЕРИ — ИЗМИСЛИ НОВИ!):\n${recentHistory
          .slice(-5)
          .map(
            (h, i) =>
              `  Видео -${recentHistory.slice(-5).length - i} ("${h.title.slice(0, 40)}"): сцени=[${h.shotTitles.slice(0, 5).join(", ")}], механики=[${h.mechanics.slice(0, 4).join(", ")}]`,
          )
          .join("\n")}`
      : "";

  // Give EVERY batch the full numbered story outline so Agent #1 maintains whole-video narrative continuity!
  const fullStoryArc = sentences
    .map((s) => `  #${s.index + 1}: "${s.spokenText.slice(0, 150)}"`)
    .join("\n");

  const batchResults = await Promise.all(
    batches.map(async ({ items, flags }) => {
      const promptLines = items
        .map((sc, idx) => {
          const sym = flags[idx];
          const safeInputScene = sanitizeBlender3DStorySceneChoice(
            sc.blenderStoryScene,
            `${sc.spokenText} ${sc.headlineTop} ${sc.headlineAccent}`,
            title,
            sc.index,
          );
          const stage = getStage3DProfile(safeInputScene);
          const mentionsSuperstition =
            /(?:урок|конец|конци|синьо\s*око|назар|амулет|талисман|маги|гадан|врач|зоди|хороскоп|идол)/iu.test(
              `${title} ${sc.spokenText} ${sc.headlineTop} ${sc.headlineAccent}`,
            );
          return [
            `--- SENTENCE sceneIndex=${sc.index} [${sc.startSec.toFixed(2)}s -> ${sc.endSec.toFixed(2)}s, ${sc.durationSec.toFixed(1)}s] ---`,
            `Spoken BG: "${sc.spokenText.slice(0, 280)}"`,
            ...(sc.wordSyncPromptLine ? [`Exact Spoken Word Timings (Kalima-Sync): ${sc.wordSyncPromptLine}`] : []),
            ...(sc.actingCuePromptLine ? [`Live Stage & Actor Choreography Cues (Hayah-Stage 6.0): ${sc.actingCuePromptLine}`] : []),
            `Headline: "${sc.headlineTop} ${sc.headlineAccent}"`,
            `3D Background Scene: ${safeInputScene}`,
            `Rear 3D Landmark (DO NOT OBSTRUCT OR DUPLICATE IN CENTER): ${stage.rearLandmarkEn}`,
            `Open Walkable 3D Floor: ${stage.clearForegroundEn}`,
            `SYMBOLIC_ONLY: ${sym ? "TRUE (ZERO HUMANS ALLOWED — PROPHET/ANGEL SAFE!)" : "FALSE (1-2 faceless 2D male believers allowed on open 3D floor)"}`,
            ...(mentionsSuperstition
              ? [
                  `⚠️ ANTI-SHIRK VISUAL GUARD: Even though this sentence refutes superstitions/amulets/red-threads/evil-eye, NEVER describe or draw any blue eye, nazar bead, red thread/bracelet, amulet, talisman, or occult symbol! Represent false superstition ONLY via shattering dark chains (drawChains), crumbling dark stone (drawStoneBurden), or a crossed-out text card (✕ СУЕВЕРИЕ) contrasted with drawShield / drawBook / drawRisingDuaRays!`,
                ]
              : []),
          ].join("\n");
        })
        .join("\n\n");

      try {
        const raw = await geminiChat(
          "gemini-3.8-flash",
          [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Видео заглавие: "${title}" | Уникален live render ID: #${renderNonce}\nЦветова 3D палитра: ${palette.id} (${palette.nameBg})${recentAvoidBlock}${qaRepairFeedback ? `\n\n⚠️ ЗАДЪЛЖИТЕЛНА КОРЕКЦИЯ ОТ POST-RENDER QA ИНСПЕКТОРА (ПОПРАВИ ДЕФЕКТА ОТ ПРЕДИШНИЯ РЕНДЕР!):\n"${qaRepairFeedback}"\nИзползвай чиста минималистична композиция (макс 1 обяснителна карта на сцена), кратки цели български думи (без скоби/съкращения) и чисти архитектурни 3D декори (story_sanctuary_gate_opening, story_medina_courtyard_arch, story_andalusian_courtyard, story_mihrab_light_sanctuary, story_mosque_dawn)!` : ""}\n\nПЪЛЕН СЮЖЕТ НА ЦЯЛОТО ВИДЕО (за 100% контекстна връзка между сцените):\n${fullStoryArc}\n\nСега режисирай 100% НОВА, БУКВАЛНА ВИЗУАЛНО-ОБЯСНИТЕЛНА анимация (избери useCharacter: true или false според кое пасва най-добре на всяко изречение!) за тези ${items.length} изречения:\n\n${promptLines}`,
            },
          ],
          true,
        );

        const parsed = extractJsonPayload(raw);
        const shotsArr: any[] = Array.isArray(parsed?.shots)
          ? parsed.shots
          : Array.isArray(parsed)
            ? parsed
            : [];

        return items.map((sc, idx) => {
          const sym = flags[idx];
          const fb = buildDeterministicFallbackPrompt(sc, sym, renderNonce, title);
          const ai = shotsArr.find((s) => Number(s?.sceneIndex) === sc.index) || shotsArr[idx];
          if (!ai || typeof ai !== "object") return fb;

          const kf = ai.keyframes || {};
          const cleanStr = (v: unknown, fallback: string, max = 260) => {
            const s = typeof v === "string" ? sanitizeTheologicalRespect(v.trim()) : "";
            return s.length >= 6 ? s.slice(0, max) : fallback;
          };

          const rawStoryScene =
            typeof ai.blenderStoryScene === "string" &&
            (ALL_BLENDER_3D_STORY_SCENES as string[]).includes(ai.blenderStoryScene.trim())
              ? (ai.blenderStoryScene.trim() as Blender3DStorySceneId)
              : fb.blenderStoryScene;
          const aiStoryScene = sanitizeBlender3DStorySceneChoice(
            rawStoryScene,
            `${sc.spokenText} ${sc.headlineTop} ${sc.headlineAccent}`,
            title,
            sc.index,
          );

          // Hard Salafi Aqeedah block: Prophet/Angel scenes ALWAYS force useCharacter=false;
          // otherwise honor AI Agent #1's live creative decision (character OR pure symbolic)!
          const useCharacter = sym ? false : typeof ai.useCharacter === "boolean" ? ai.useCharacter : fb.useCharacter;

          const rawSpec = ai.live3DSpec && typeof ai.live3DSpec === "object" ? ai.live3DSpec : {};
          const live3DSpec = synthesizeUniqueLive3DSpecForSentence({
            spokenText: sc.spokenText || "",
            sceneIndex: sc.index,
            totalScenes: sentences.length,
            paletteId: palette?.id,
            videoLiveNonce: renderNonce,
            wordActionPeak01: sc.wordActionPeak01 ?? 0.5,
            aiOverrides: rawSpec,
            storyScene: aiStoryScene,
            useCharacter,
          });

          const sfxHint = (ALL_SFX_HINTS as string[]).includes(String(ai.sfxHint || ""))
            ? (ai.sfxHint as HalalFoleyEventKind)
            : undefined;

          return {
            sceneIndex: sc.index,
            shotTitleBg: cleanStr(ai.shotTitleBg, fb.shotTitleBg, 60),
            visualExplanationBg: cleanStr(ai.visualExplanationBg, fb.visualExplanationBg || fb.shotTitleBg, 200),
            explainerMechanic: cleanStr(ai.explainerMechanic, fb.explainerMechanic || "literal_action_callout", 40),
            calloutLabelsBg: Array.isArray(ai.calloutLabelsBg)
              ? ai.calloutLabelsBg
                  .map((x: any) =>
                    sanitizeCanvasCyrillicLabel(sanitizeTheologicalRespect(String(x || "").trim()), 22).toUpperCase(),
                  )
                  .filter(Boolean)
                  .slice(0, 4)
              : fb.calloutLabelsBg,
            stageIntegrationNote: cleanStr(ai.stageIntegrationNote, fb.stageIntegrationNote, 200),
            startX: Math.round(clamp(Number(ai.startX ?? fb.startX), 210, 840)),
            endX: Math.round(clamp(Number(ai.endX ?? fb.endX), 210, 840)),
            startDepth: Number(clamp(Number(ai.startDepth ?? fb.startDepth), 0.05, 0.78).toFixed(2)),
            endDepth: Number(clamp(Number(ai.endDepth ?? fb.endDepth), 0.05, 0.78).toFixed(2)),
            keyframes: {
              p00_start: cleanStr(kf.p00_start, fb.keyframes.p00_start),
              p33_action: cleanStr(kf.p33_action, fb.keyframes.p33_action),
              p66_climax: cleanStr(kf.p66_climax, fb.keyframes.p66_climax),
              p100_resolve: cleanStr(kf.p100_resolve, fb.keyframes.p100_resolve),
            },
            propsAndEffects: Array.isArray(ai.propsAndEffects)
              ? ai.propsAndEffects.map((x: any) => String(x || "").trim()).filter(Boolean).slice(0, 8)
              : fb.propsAndEffects,
            useCharacter,
            symbolicOnly: sym,
            blenderStoryScene: aiStoryScene,
            live3DSpec,
            sfxHint,
          } satisfies LiveFrameShotPrompt;
        });
      } catch (err) {
        console.warn("[live-agents] AI#1 Frame Director batch fallback:", err instanceof Error ? err.message : err);
        return items.map((sc, idx) =>
          buildDeterministicFallbackPrompt(sc, flags[idx], renderNonce, title, {
            totalScenes: sentences.length,
            paletteId: palette?.id,
          }),
        );
      }
    }),
  );

  const sortedShots = batchResults.flat().sort((a, b) => a.sceneIndex - b.sceneIndex);

  // Retention & Salafi Storytelling Balance:
  // While keeping 100% strict symbolicOnly=true (ZERO humans) on any Prophet/Angel/Sahabah scene,
  // ensure at least ~40% of safe ordinary-believer scenes feature our modest faceless 2D male believer
  // enacting concrete worship/good deeds (salah, dua, sadaqah, walking toward light) instead of 0% humans!
  const safeBelieverShots = sortedShots.filter((sh) => !sh.symbolicOnly);
  const currentCharCount = safeBelieverShots.filter((sh) => sh.useCharacter).length;
  const minTargetChars = Math.min(safeBelieverShots.length, Math.max(1, Math.round(safeBelieverShots.length * 0.4)));
  if (safeBelieverShots.length >= 2 && currentCharCount < minTargetChars) {
    const actionPriorityRe = /(молитв|намаз|суджуд|дуа|ръце|садака|милостин|път|крач|стъп|сърц|покой|тежест|книга|коран)/i;
    const candidates = safeBelieverShots
      .filter((sh) => !sh.useCharacter)
      .sort((a, b) => {
        const scA = sentences.find((s) => s.index === a.sceneIndex)?.spokenText || "";
        const scB = sentences.find((s) => s.index === b.sceneIndex)?.spokenText || "";
        return Number(actionPriorityRe.test(scB)) - Number(actionPriorityRe.test(scA));
      });
    let added = 0;
    for (const cand of candidates) {
      if (currentCharCount + added >= minTargetChars) break;
      // Avoid 3 consecutive character shots so visual pacing stays dynamic
      const prev = sortedShots.find((s) => s.sceneIndex === cand.sceneIndex - 1);
      const prev2 = sortedShots.find((s) => s.sceneIndex === cand.sceneIndex - 2);
      if (prev?.useCharacter && prev2?.useCharacter) continue;
      cand.useCharacter = true;
      added++;
    }
  }

  // Whole-video sequential deduplication pass across all shots 0..N-1:
  // Guarantees ZERO intra-video duplicate (archStyle, floorPattern, horizonBackdrop) tuples,
  // ZERO adjacent duplicate floorPattern / archStyle / cameraStyle / celestialBody,
  // and unique shifted RGBs & proceduralSeed per shot across parallel batches!
  const videoUsedSignatures = new Set<string>();
  for (const shot of sortedShots) {
    const sc = sentences.find((s) => s.index === shot.sceneIndex);
    shot.live3DSpec = synthesizeUniqueLive3DSpecForSentence({
      spokenText: sc?.spokenText || shot.visualExplanationBg || shot.shotTitleBg,
      sceneIndex: shot.sceneIndex,
      totalScenes: sortedShots.length,
      paletteId: palette?.id,
      videoLiveNonce: renderNonce,
      usedSignatures: videoUsedSignatures,
      wordActionPeak01: sc?.wordActionPeak01 ?? shot.live3DSpec?.wordActionPeak01 ?? 0.5,
      aiOverrides: shot.live3DSpec,
      storyScene: shot.blenderStoryScene,
      useCharacter: shot.useCharacter,
    });
  }

  return sortedShots;
}

const LIVE_CODER_API_REFERENCE = `AVAILABLE FUNCTION SIGNATURE:
Code executes inside: function(ctx, p, t, voice, pal, api) { "use strict"; <YOUR CODE> }
  - p: normalized progress 0.0 -> 1.0 across THIS exact sentence
  - t: local elapsed seconds (0 -> durationSec)
  - voice: real-time narrator voice energy 0.0 -> 1.0 (use for subtle glow/gesture pulsing!)
  - pal: { accent, accentGlow, accentSecondary, warningColor, textPrimary, strokeMain, isLight }
  - Canvas size: api.W=1080, api.H=1920, api.CX=520, api.CY=865, api.GROUND_Y=1136
  - Safe visual stage corridor: x in [190..850], y in [580..1160] (title is at y=286, headline at y=500, subtitles at y=1385!)

3D FLOOR & CHARACTER INTEGRATION API (AUTOMATICALLY MATCHES 3D CYCLES LIGHTING, SHADOWS & MARBLE REFLECTION!):
  - api.floorPoint(x, depth01) -> { x, y, scale, depth01, fogAlpha }
      depth01=0.0 is close foreground (y≈1152, scale≈1.12); depth01=0.85 is deeper inside 3D courtyard (y≈1078, scale≈0.84)
  - api.drawPerson3D(x, depth01, pose, opts?) -> returns skeleton { head, chest, pelvis, lHand, rHand, lFoot, rFoot }
      poses: "idle" | "walk" | "talk" | "dua" | "ruku" | "sujood" | "sit_read" | "kneel" | "give" | "receive" | "climb" | "point" | "shield" | "carry" | "raise_arms" | "heart_hands" | "hunched" | "push_door" | "plant_kneel" | "chain_strain" | "turn_away"
      opts: { facing?: 1|-1, phase?: number, lean?: number, headTilt?: number, armLeftAngle?: number, armRightAngle?: number, thobe?: "cream"|"sage_teal"|"warm_olive"|"soft_slate"|"warm_sand", frontFacing?: boolean, alpha?: number }
  - api.blendPerson3D(x, depth01, poseA, poseB, blendT, opts?) -> smoothly morphs poseA -> poseB (blendT 0..1), returns skeleton!
  - api.drawActingPerson3D(opts?) -> HAYAH-STAGE 6.0! Automatically performs 2–4 word-locked acting micro-beats for THIS sentence with continuous cross-scene blocking, 2-Bone Arm IK, head gaze & TTS prosody! Returns skeleton!
  - api.reachPersonHandTo(x, depth01, pose, targetX, targetY, blend01?, opts?) -> HAYAH-STAGE 6.0! Exact 2-Bone Law-of-Cosines Arm IK so the character's hand physically touches (targetX, targetY) (door ring, scale pan, Mushaf, brother's hand, falling leaf) with 0px air gap!
  - api.triggerStageEvent(kind, triggerWord?, opts?) -> HAYAH-STAGE 6.0! Makes the BACKGROUND ITSELF act right when triggerWord is spoken! kind: "leaf_detach_and_fall" | "clouds_part_godray" | "sanctuary_gate_open" | "chains_shatter_physics" | "mizan_scale_tip" | "mercy_rain_sprout" | "lanterns_ignite" | "storm_darkness_surge" | "fajr_dawn_rise"
  - api.drawFallingLeafToHand(originX, originY, sk.rHand, triggerWord?) -> HAYAH-STAGE 6.0! Simulates a real matter-js aerodynamic olive leaf detaching on triggerWord and gliding into sk.rHand!

CRISP 1080p VISUAL EXPLAINER GRAPHICS API (ALWAYS RENDERED RAZOR-SHARP AT 1080x1920 @ 30fps OVER 3D — USE AT LEAST 1-2 PER SCENE SO VIEWER UNDERSTANDS THE CONTEXT EVEN ON MUTE!):
  * Keep upper explainer diagrams at y = 655..760 (guaranteed >= 70px breathing space below headline y<=535 & cleanly above actor head y≈840!)
  - api.drawExplainerStack(x, baseY, count, fillProgress01, eraseProgress01?, labelBg?, targetTopLabel?, color?)
      // Visually piles dark blocks upward (e.g. 'ГРЕХОВЕ' up to 'ОБЛАЦИТЕ') then sweeps golden light erasing them to '0 — ОПРОСТЕНИ ✓'!
  - api.drawCauseEffectFlow(leftLabel, rightLabel, progress01, opts?)
      // opts: { y?: 670, leftTone?: "warning"|"neutral"|"gold", rightTone?: "gold"|"emerald", arrowLabel?: string }
      // Animated Cause card ➔ glowing arrow ➔ Result card (e.g. 'ИСКРЕНА ДУА' ➔ 'ОПРОЩЕНИЕ')!
  - api.drawComparisonCards(leftLabel, rightLabel, progress01, opts?)
      // opts: { y?: 672, leftBad?: true, rightGood?: true }
      // Side-by-side '✕ ШИРК' (dimmed & struck through) vs '✓ ТАУХИД' (elevated & glowing gold)!
  - api.drawVisualMeter(x, y, width, value01, labelBg, opts?)
      // opts: { fillColor?: string, displayValue?: string, alpha?: number }
      // Sleek progress/fill meter (e.g. 'ГРЕХОВЕ: ПЪЛНА ЗЕМЯ' -> 'ОПРОЩЕНИЕ: 100%')!
  - api.drawConceptBubble(x, y, labelBg, progress01?, opts?)
      // opts: { icon?: "heart"|"book"|"dua"|"shield"|"warning"|"light"|"check"|"cross"|"time"|"scale", tone?: "gold"|"emerald"|"warning"|"neutral", pointerDir?: "down"|"left"|"right"|"none" }
      // Frosted-glass callout bubble pointing directly to sk.head / sk.rHand / prop explaining WHAT is happening!
  - api.drawFlowArrow(x1, y1, x2, y2, progress01, labelBg?, color?)
      // Smooth curved animated vector arrow connecting character/hands to a target concept!
  - api.drawVerdictStamp(x, y, type, progress01, labelBg?)
      // type: "check" | "cross" | "zero" | "one" — punchy kinetic stamp with Bulgarian caption!
  - api.drawTransformationSplit(beforeLabel, afterLabel, wipeProgress01, y?)
      // Dramatic BEFORE ➔ AFTER golden wipe banner (e.g. 'ТЕЖЪК ГРЯХ' ➔ '✓ ЧИСТО СЪРЦЕ')!
  - api.drawStepsLadder(stepsArrayBg, progress01, y?)
      // Herk-style 2-3 step progressive Salafi checklist lighting up 1 ➔ 2 ➔ 3 with emerald/gold checkmarks (e.g. ['1. ИСКРЕНО ПОКАЯНИЕ', '2. ЧИСТ ТАУХИД', '3. ПОСТОЯНЕН ЗИКР'])!
  - api.drawSacredLightCard(headerBg, bodyBg, progress01, y?)
      // Regal Dark-Luxury glassmorphic wisdom card with top 24K gold bar & 8-point Rub el-Hizb Islamic star!
  - api.drawHadithChainCard(narratorBg, sourceBg, progress01, y?)
      // Golden Hadith Sanad Chain card (e.g. 'ПРЕДАВА СЕ В ДОСТОВЕРЕН ХАДИС', 'САХИХ АЛ-БУХАРИ')!
  - api.drawThreePathsCard(titleBg, pathsArrayBg, progress01, y?)
      // 3-pillar comparison highlighting the radiant middle straight path (e.g. 'ПЪТЯТ НА СРЕДНОСТТА', ['КРАЙНОСТ', 'ПРАВИЯТ ПЪТ', 'НЕХАЙСТВО'])!
  - api.drawArabicTermSpotlight(termBg, meaningBg, progress01, y?)
      // Core Islamic term spotlight card (e.g. 'ТАУАККУЛ', 'ПЪЛНО УПОВАНИЕ В АЛЛАХ')!
  - api.drawTimelineStages(stagesArrayBg, activeIndex, progress01, y?)
      // Horizontal connected milestone timeline (e.g. ['ДУНЙА', 'БАРЗАХ', 'АХИРА'], 1, p)!
  - api.drawSunnahChecklist(itemsArrayBg, progress01, y?)
      // Practical Sunnah action checklist with glowing emerald checkmarks!
  - api.drawIlluminatedAyahFrame(arabicSnippet, refBg, progress01, y?)
      // Illuminated Mamluk/Ottoman geometric Quranic/Dalil callout frame!
  - api.wordPulse("дума") / api.wordProgress("дума") / api.hasSpoken("дума")
      // KALIMA-SYNC 5.0: Exact millisecond trigger (0..1) locked to the exact Faster-Whisper timestamp when the narrator pronounces that Bulgarian word!
  - api.drawMorphSequence([{ icon: "link", wordBg: "вериги", labelBg: "ОКОВИ" }, { icon: "key", wordBg: "ключ", labelBg: "ПРОШКА" }], x?, y?, radius?, tone?)
      // KALIMA-SYNC 5.0 (Open-Source Flubber 3Blue1Brown Morph): Smoothly morphs SVG shape A -> B at the exact spoken word!
  - api.drawWordSyncedIcon(iconOrWordBg, x, y, radius?, { tone?, captionBg?, triggerWord? })
      // KALIMA-SYNC 5.0 (Lucide Halal Path2D): Laser-ink golden spark traces the icon right as triggerWord is spoken!
  - api.drawRoughHighlight(x, y, w, h, "circle"|"underline"|"box"|"arrow", triggerWord?, tone?)
      // KALIMA-SYNC 5.0 (Rough.js): Progressive hand-drawn scholarly circle/underline/arrow!
  - api.drawLiveConceptGraph(rootLabelBg, [{ labelBg: "...", triggerWord: "..." }], y?, tone?)
      // KALIMA-SYNC 5.0 (D3-Force): Live Verlet physics branching mind-map popping each node on its spoken word!
  - api.drawRollingStat(targetNum, labelBg, triggerWord?, x?, y?, tone?)
      // KALIMA-SYNC 5.0 (Manim ValueTracker): Kinetic rolling number counter + Rough.js underline!
  - api.drawIslamicGeometricSeal(x, y, radius?, progress01?, t?, color?)
      // Pure architectural 8-pointed Rub el-Hizb (۞) Islamic geometric light seal rotating gracefully with golden Noor!
  - api.drawTextBadge(text, x, y, color?, alpha?)
  - api.drawCustomPhysical(function(c) { ... })
      // Draw ANY bespoke unique scene-specific vector object on the spot with raw Canvas2D paths (leaking vessel, bridge over chasm, mirror wiping dust, sprouting underground roots, crumbling mountain!) — lives cleanly inside 3D!
  - api.drawCustomExplainer(function(c) { ... })
      // Draw bespoke razor-sharp 1080p infographic icons/diagrams (NEVER draw empty unlabeled brown/dark boxes!)

PROPS, ATMOSPHERE & VISUAL STORYTELLING API:
  - api.drawPrayerMat(x, depth01, scale?, alpha?)
  - api.drawFootprints(pointsArrayOf_{x,depth01,alpha}, color?, alpha?)
  - api.drawSparkTrail(x1, y1, x2, y2, progress01, count?, color?, t?)
  - api.drawGroundRipple(x, depth01, maxRadius, count, t, color?, alpha?)
  - api.drawRainOrMist(intensity01, t, color?, angleRad?)
  - api.drawGiftParcel(x, y, scale?, color?, glowAlpha?)
  - api.drawScroll(x, y, scale?, unrollProgress01?, glowAlpha?)
  - api.drawHeartLight(x, y, scale?, clarityProgress01?, t?)
  - api.drawShield(x, y, scale?, glowAlpha?, hitPulse?)
  - api.drawKey(x, y, scale?, rotateRad?, glowAlpha?)
  - api.drawChains(x1, y1, x2, y2, breakProgress01?, t?)
  - api.drawDarkArrows(targetX, targetY, count, progress01, deflectX?)
  - api.drawCrescentDawn(x, y, scale?, riseProgress01?, alpha?)
  - api.drawStoneBurden(x, y, scale?, shatterProgress01?, t?)
  - api.drawTextBadge(text, x, y, color?, alpha?)
  - api.drawSkyCloudsClearing(progress01, t?, color?)   // Dramatic dark storm clouds parting as golden mercy beam breaks through!
  - api.drawEarthHorizonGlow(cx, y, radius?, clarityProgress01?, t?)  // Curved earth arc where dark shadows dissolve into pure golden light!
  - api.drawRisingDuaRays(x, y, progress01, t?, color?) // Luminous silk-like golden prayer rays ascending skyward from raised hands!
  - api.drawLantern(x, y, scale?, swingAngle?, glowAlpha?)
  - api.drawBook(x, y, scale?, openProgress01?, glowAlpha?)
  - api.drawTree(x, baseY, height, growProgress01?, swayPhase?)
  - api.drawScale(cx, bottomY, scale?, tiltRad?, leftLabel?, rightLabel?)
  - api.drawHourglass(cx, bottomY, scale?, drainProgress01?, t?)
  - api.drawWaterBasin(cx, bottomY, t?, splashIntensity?)
  - api.drawSteps(xStart, yStart, count, stepW, stepH, highlightIdx?)
  - api.drawDoor(cx, bottomY, width, height, openProgress01?)
  - api.drawPath(xStart, yStart, xEnd, yEnd, widthStart, widthEnd, progress01?)
  - api.drawLightBeam(x1, y1, x2, y2, wTop, wBot, color?, alpha?)
  - api.drawGlow(x, y, radius, color?, alpha?)
  - api.drawWaves(cx, cy, maxRadius, count, t, color?, alpha?)
  - api.drawParticles(cx, cy, spreadX, spreadY, count, t, dirY?, color?)
  - api.drawCloud(x, y, scale?, alpha?)
  - Live World Background Layer API (executes cleanly on state.renderLayer === "live_world_bg_1080p", stays 100% transparent on actor/atmosphere/explainer layers!):
      api.drawLiveWorld(overrides?), api.drawPerspectiveFloor(opts?), api.drawIslamicArch(opts?), api.drawDistantHorizon(opts?), api.drawHangingLantern(x, y, ropeLen, swayRad, glow?)
  - Math helpers: api.lerp(a,b,t), api.clamp01(x), api.easeOut(t), api.easeInOut(t), api.easeOutBack(t), api.sin(x), api.cos(x)`;

/**
 * AI AGENT #2 — Live 30fps Animation Coder ("Специален AI Програмист на Живи Анимации").
 * Reads AI Agent #1's bespoke frame prompts and writes brand-new custom JavaScript Canvas
 * animation code for EVERY SINGLE SENTENCE, then compiles, self-tests across 4 keyframes
 * on `@napi-rs/canvas`, and auto-repairs any failed shot!
 */
export async function runLiveAnimationCoderAgent(params: {
  title: string;
  palette: MotionPaletteSpec;
  sentences: LiveSentenceInput[];
  framePrompts: LiveFrameShotPrompt[];
  overlayOn3DBackground?: boolean;
  qaRepairFeedback?: string;
}): Promise<LiveAnimationAgentShotResult[]> {
  const { title, palette, sentences, framePrompts, overlayOn3DBackground = true, qaRepairFeedback } = params;
  const promptByIdx = new Map(framePrompts.map((fp) => [fp.sceneIndex, fp]));
  const sentenceByIdx = new Map(sentences.map((s) => [s.index, s]));

  const systemPrompt = `Ти си AI Агент #2 — СПЕЦИАЛЕН ПРОГРАМИСТ НА ЖИВИ 30FPS АНИМАЦИИ (Live Canvas Animator Coder) за Салафи 3D/2D Видео Студио.

ТВОЯТА ЗАДАЧА:
Получаваш покадровите промптове от AI Агент #1 (Режисьор). За ВСЯКО ИЗРЕЧЕНИЕ напиши изцяло НОВ, ОРИГИНАЛЕН, ПЛАВЕН JavaScript код (18–48 реда), който БУКВАЛНО реализира 4-те ключови кадъра (p=0.00 -> 0.33 -> 0.66 -> 1.00) на 30fps!

${LIVE_CODER_API_REFERENCE}

ЖЕЛЕЗНИ ПРАВИЛА (ЗАДЪЛЖИТЕЛНИ ЗА ПРЕМИНАВАНЕ НА АВТОМАТИЧНИЯ ВИЗУАЛЕН ТЕСТ):
1. ЗАБРАНЕНО е да извикваш api.playRealAction(...)! Трябва да КОДИРАШ изцяло нова, уникална хореография за всяко изречение с api.drawPerson3D / api.blendPerson3D, прикрепване на обекти към sk.rHand / sk.lHand / sk.head, пропсове, светлинни лъчи, следи от стъпки и частици!
2. ${overlayOn3DBackground ? "3D ФОНЪТ ВЕЧЕ Е РЕНДИРАН ОТЗАД! НИКОГА не викай api.drawGround(), api.drawStars(), api.drawMountain(), api.drawArch(), api.drawPillar() и НИКОГА не запълвай целия екран с ctx.fillRect(0,0,1080,1920)! Рисувай САМО прозрачния преден план (персонажи по 3D пода, интерактивен реквизит, светлини, частици), така че 3D Blender сцената да блести отзад!" : "Рисувай чисто върху отворената сцена без да закриваш заглавието (y<520) и субтитрите (y>1220)."}
3. РЕАЛНО 3D ВПИСВАНЕ: Използвай api.drawPerson3D(x, depth, pose, opts) и api.blendPerson3D(x, depth, poseA, poseB, blendT, opts) с плавна промяна на x (210..840) и depth (0.05..0.75) — така персонажът естествено се смалява/уголемява по 3D пода и получава 3D сенки, отражения и златна контурна светлина!
4. ЧИСТ DARK-LUXURY МИНИМАЛИЗЪМ (МАКСИМУМ 1–2 КАРТИ, НИКАКВО ТРУПАНЕ!):
   - ВСЯКА СЦЕНА ТРЯБВА да има 1 ясен фокус и МАКСИМУМ 1–2 обяснителни графики (НИКОГА 3+ карти/ленти/печати/балончета едновременно — код с >2 UI кутии се отхвърля автоматично!).
   - Композирай героя или символа смело в балансирания център (x=340..680) с много чисто пространство около него!
   - ЗАБРАНЕНИ са извънтемни/sci-fi/биологични рисунки (никакви ДНК спирали, мозъци, кибернетични мрежи) — само достойни Салафи ислямски и природни визуални метафори!
   - Всяка сцена комбинира:
     (1) Физическо действие/метафора на 3D пода: blendPerson3D с плавна смяна на пози (напр. hunched -> kneel -> dua, walk -> push_door, chain_strain -> raise_arms) ИЛИ монументален символ при SYMBOLIC_ONLY=TRUE (drawSkyCloudsClearing, drawEarthHorizonGlow, drawChains, drawShield, drawScale, drawHourglass, drawBook, drawScroll, drawStoneBurden, drawHeartLight).
     (2) 1 или 2 (НЕ ПОВЕЧЕ!) ЧИСТИ 1080p ВИЗУАЛНИ ОБЯСНИТЕЛНИ ГРАФИКИ (drawExplainerStack, drawCauseEffectFlow, drawComparisonCards, drawVisualMeter, drawConceptBubble, drawFlowArrow, drawVerdictStamp, drawTransformationSplit) с точните български етикети от Агент #1 — така зрителят МИГНОВЕНО разбира какво се случва в изречението!
     (3) Фина атмосферна светлина (drawLightBeam, drawRisingDuaRays, drawGroundRipple, drawSparkTrail, drawParticles) пулсираща с voice!
   - ПРИМЕР ЗА ВИСОК КЛАС ОБЯСНИТЕЛНА СЦЕНА (НЕ го копирай дословно, кодирай уникално за всяко изречение!):
     const fillP = api.clamp01(p / 0.50);
     const eraseP = api.clamp01((p - 0.52) / 0.44);
     api.drawSkyCloudsClearing(eraseP, t, pal.accent);
     const sk = api.blendPerson3D(330, 0.28, "hunched", "dua", api.easeInOut(api.clamp01((p - 0.30) / 0.35)), { facing: 1 });
     api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y - 12, eraseP, t, pal.accent);
     api.drawExplainerStack(730, 1080, 6, fillP, eraseP, "ГРЕХОВЕ", "ОБЛАЦИТЕ", "#FB7185");
     api.drawConceptBubble(sk.head.x, sk.head.y - 70, eraseP > 0.2 ? "ИСТИГФАР" : "СЪЖАЛЕНИЕ", p, { icon: "dua", tone: "gold", pointerDir: "down" });
     api.drawParticles(api.CX, 840, 560, 420, 16, t, -1);
5. СТРОГО ПРАВИЛО ЗА ГЕРОЙ (USE_CHARACTER):
   - Ако за дадена сцена е указано USE_CHARACTER=FALSE (или SYMBOLIC_ONLY=TRUE) -> НИКОГА не извиквай drawPerson3D, blendPerson3D или drawPerson! Създай МОЩНА, 100% БЕЗ ЧОВЕК визуално-обяснителна анимация с уникални custom векторни обекти (api.drawCustomPhysical + api.drawCustomExplainer), пропсове, лъчи, облаци, земя, везни, вериги, свитъци и обяснителни графики!
   - Ако USE_CHARACTER=TRUE -> впиши безликия 2D вярващ естествено по 3D пода с blendPerson3D + уникални пропсове и 1080p обяснителни графики!
   - СВОБОДНО ТВОРЧЕСТВО БЕЗ ШАБЛОНИ: Когато изречението описва конкретен уникален предмет (напр. пукната кана, огледало, мост, корени, везна с диамант срещу планини), НАРИСУВАЙ ГО НА ЖИВО с api.drawCustomPhysical(function(c){ ... }) вместо да повтаряш едни и същи готови икони!
   - ЗАБРАНА ЗА РИСУВАНЕ НА АМУЛЕТИ/ОЧИ И ЗАСТЪПВАНЕ НА ПЕЧАТИ: ДОРИ когато текстът опровергава червени конци, синьо око против уроки (назар), амулети, талисмани или магия — АБСОЛЮТНО ЗАБРАНЕНО е да рисуваш синьо око (концентрични сини/бели кръгове), червен конец, амулет или талисман в drawCustomPhysical/drawCustomExplainer (използвай САМО drawChains, drawStoneBurden, drawShield, drawBook и текстова карта)! Също така НИКОГА не слагай drawVerdictStamp върху или в същата сцена с drawCauseEffectFlow, drawComparisonCards или drawTransformationSplit (те вече съдържат вградена отметка ✓ / хикс ✕!).
6. БЕЗОПАСЕН JS: Забранени са process, require, import, eval, Function, fetch, global, window, document, setTimeout, setInterval, while(true), for(;;). Не използвай променливи, които не си декларирал (strict mode!).

ВЪРНИ САМО ВАЛИДЕН JSON обект:
{
  "animations": [
    {
      "sceneIndex": 0,
      "liveCode": "const walkP = api.easeOut(api.clamp01(p / 0.45));\\n..."
    }
  ]
}`;

  // Run Coder Agent in parallel batches of 4 sentences for rich 25-45 line code per sentence & low latency
  const CODE_BATCH_SIZE = 4;
  const batches: LiveFrameShotPrompt[][] = [];
  for (let i = 0; i < framePrompts.length; i += CODE_BATCH_SIZE) {
    batches.push(framePrompts.slice(i, i + CODE_BATCH_SIZE));
  }

  const rawCodeByScene = new Map<number, string>();

  await Promise.all(
    batches.map(async (batch) => {
      const batchSpec = batch
        .map((fp) => {
          const sc = sentenceByIdx.get(fp.sceneIndex);
          const stage = getStage3DProfile(fp.blenderStoryScene);
          const mentionsSuperstition =
            /(?:урок|конец|конци|синьо\s*око|назар|амулет|талисман|маги|гадан|врач|зоди|хороскоп|идол)/iu.test(
              `${title} ${sc?.spokenText || ""} ${fp.shotTitleBg} ${fp.visualExplanationBg || ""}`,
            );
          return [
            `=== SHOT sceneIndex=${fp.sceneIndex} (${sc ? `${sc.durationSec.toFixed(1)}s` : "3.5s"}) ===`,
            `Spoken BG: "${sc?.spokenText?.slice(0, 260) || ""}"`,
            ...(sc?.wordSyncPromptLine ? [`Exact Spoken Word Timings (use api.wordProgress / drawMorphSequence / drawWordSyncedIcon!): ${sc.wordSyncPromptLine}`] : []),
            ...(sc?.actingCuePromptLine ? [`Live Stage & Actor Beats (use api.drawActingPerson3D / reachPersonHandTo / triggerStageEvent!): ${sc.actingCuePromptLine}`] : []),
            `Shot Title: ${fp.shotTitleBg}`,
            `What viewer must understand EVEN ON MUTE: ${fp.visualExplanationBg || fp.shotTitleBg}`,
            `Explainer Mechanic: ${fp.explainerMechanic || "literal_action_callout"}`,
            `Exact Bulgarian Callout Labels to display: ${(fp.calloutLabelsBg || []).join(" | ")}`,
            `USE_CHARACTER: ${fp.symbolicOnly || fp.useCharacter === false ? "FALSE (PURE CHARACTER-FREE VISUAL ANIMATION — ZERO drawPerson/drawPerson3D/blendPerson3D CALLS!)" : "TRUE (faceless 2D male believer on open 3D floor + explainer graphics)"}`,
            `SYMBOLIC_ONLY: ${fp.symbolicOnly ? "TRUE (PROPHET/ANGEL HARD BLOCK — ZERO HUMANS!)" : "FALSE"}`,
            ...(mentionsSuperstition
              ? [
                  `⚠️ ANTI-SHIRK VISUAL GUARD: DO NOT draw any evil-eye bead, concentric blue/white circles, red thread, amulet, or talisman in drawCustomPhysical/drawCustomExplainer! Use ONLY drawChains / drawStoneBurden / drawShield / drawBook + text cards!`,
                ]
              : []),
            `3D Background: ${fp.blenderStoryScene} (${stage.rearLandmarkEn})`,
            `3D Stage Integration: ${fp.stageIntegrationNote}`,
            `3D Floor Path: x ${fp.startX} -> ${fp.endX}, depth01 ${fp.startDepth} -> ${fp.endDepth}`,
            `Keyframe 0%->25%: ${fp.keyframes.p00_start}`,
            `Keyframe 25%->55%: ${fp.keyframes.p33_action}`,
            `Keyframe 55%->85%: ${fp.keyframes.p66_climax}`,
            `Keyframe 85%->100%: ${fp.keyframes.p100_resolve}`,
            `Suggested Props/FX: ${fp.propsAndEffects.join(", ")}`,
          ].join("\n");
        })
        .join("\n\n");

      try {
        const raw = await geminiChat(
          "gemini-3.8-flash",
          [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Видео: "${title}" | Палитра: ${palette.id}${qaRepairFeedback ? `\n⚠️ POST-RENDER QA ПОПРАВКА (ИЗБЕГНИ НА 100% ТОЗИ ДЕФЕКТ!): "${qaRepairFeedback}" — използвай САМО 1 чиста обяснителна графика на сцена, цели кратки български думи без скоби/символи и никакви сфери на пиедестал!` : ""}\n\nКодирай уникални 30fps JS анимации за следните ${batch.length} покадрови промпта от Агент #1:\n\n${batchSpec}`,
            },
          ],
          true,
        );

        const parsed = extractJsonPayload(raw);
        const anims: any[] = Array.isArray(parsed?.animations)
          ? parsed.animations
          : Array.isArray(parsed)
            ? parsed
            : [];

        for (let i = 0; i < batch.length; i++) {
          const fp = batch[i];
          const item = anims.find((a) => Number(a?.sceneIndex) === fp.sceneIndex) || anims[i];
          if (item && typeof item.liveCode === "string" && item.liveCode.trim().length >= 25) {
            rawCodeByScene.set(fp.sceneIndex, item.liveCode.trim());
          }
        }
      } catch (err) {
        console.warn("[live-agents] AI#2 Animation Coder batch error:", err instanceof Error ? err.message : err);
      }
    }),
  );

  // Compile & visually verify EVERY coded animation across 4 keyframes on real @napi-rs/canvas!
  const verifyOne = async (fp: LiveFrameShotPrompt, rawCode: string | undefined) => {
    if (!rawCode) {
      return { ok: false, safeCode: undefined, reason: "AI did not return code for this scene" };
    }
    // Disallow lazy preset shortcut playRealAction in bespoke live-coded shots
    if (/\bplayRealAction\s*\(/i.test(rawCode)) {
      return { ok: false, safeCode: undefined, reason: "Code called playRealAction instead of coding a bespoke animation" };
    }
    // Enforce visual explainer clarity: every shot MUST include at least one crisp 1080p visual explainer graphic!
    const ALL_EXPLAINER_CALLS_RE =
      /\b(?:drawExplainerStack|drawCauseEffectFlow|drawComparisonCards|drawVisualMeter|drawConceptBubble|drawFlowArrow|drawVerdictStamp|drawTransformationSplit|drawStepsLadder|drawSacredLightCard|drawHadithChainCard|drawThreePathsCard|drawArabicTermSpotlight|drawTimelineStages|drawSunnahChecklist|drawIlluminatedAyahFrame|drawWordSyncedIcon|drawMorphSequence|drawRoughHighlight|drawLiveConceptGraph|drawRollingStat|drawTextBadge|drawCustomExplainer)\s*\(/i;
    const hasExplainerGraphic = ALL_EXPLAINER_CALLS_RE.test(rawCode);
    if (!hasExplainerGraphic) {
      return {
        ok: false,
        safeCode: undefined,
        reason:
          "Missing crisp 1080p visual explainer graphic (add drawMorphSequence / drawWordSyncedIcon / drawLiveConceptGraph / drawCauseEffectFlow / drawComparisonCards / drawVisualMeter / drawStepsLadder / drawSacredLightCard / drawConceptBubble / drawTransformationSplit so viewer understands the sentence even on mute!)",
      };
    }
    // Dark-Luxury Anti-Clutter Gate: max 2 stacked UI widgets per scene (including drawFlowArrow & drawCustomExplainer!)
    const widgetMatches =
      rawCode.match(
        /\b(?:drawExplainerStack|drawCauseEffectFlow|drawComparisonCards|drawVisualMeter|drawConceptBubble|drawFlowArrow|drawVerdictStamp|drawTransformationSplit|drawStepsLadder|drawSacredLightCard|drawHadithChainCard|drawThreePathsCard|drawArabicTermSpotlight|drawTimelineStages|drawSunnahChecklist|drawIlluminatedAyahFrame|drawWordSyncedIcon|drawMorphSequence|drawLiveConceptGraph|drawRollingStat|drawTextBadge|drawCustomExplainer)\s*\(/gi,
      ) || [];
    if (widgetMatches.length > 2) {
      return {
        ok: false,
        safeCode: undefined,
        reason: `Too many stacked UI boxes (${widgetMatches.length}) — minimalist luxury TikTok rule allows at most 1–2 clean explainer graphics per scene!`,
      };
    }
    // Strict Cyrillic Purity Gate: reject ANY mixed Cyrillic+Latin token (e.g. "УПОRESOURCE") inside string literals!
    const allLiterals = rawCode.match(/(["'`])(?:\\.|(?!\1)[^\\\r\n])*\1/g) || [];
    for (const lit of allLiterals) {
      const inner = lit.slice(1, -1);
      if (/[\p{Script=Cyrillic}]+[A-Za-z]+|[A-Za-z]+[\p{Script=Cyrillic}]+/u.test(inner)) {
        return {
          ok: false,
          safeCode: undefined,
          reason: `Corrupted mixed Cyrillic/Latin string literal detected (${inner}) — write 100% pure literary Bulgarian Cyrillic!`,
        };
      }
    }
    // Prevent redundant VerdictStamp overlapping wide banner cards (which already render built-in ✓ / ✕ icons!)
    if (
      /\bdrawVerdictStamp\s*\(/i.test(rawCode) &&
      /\b(?:drawCauseEffectFlow|drawComparisonCards|drawTransformationSplit|drawStepsLadder|drawSacredLightCard|drawHadithChainCard|drawThreePathsCard|drawArabicTermSpotlight|drawTimelineStages|drawSunnahChecklist|drawIlluminatedAyahFrame)\s*\(/i.test(rawCode)
    ) {
      return {
        ok: false,
        safeCode: undefined,
        reason:
          "Redundant drawVerdictStamp combined with wide luxury explainer card (wide cards already include ✓/✕ icons; remove drawVerdictStamp to prevent overlap!)",
      };
    }
    // Block forbidden occult / evil-eye (nazar) / amulet custom drawings (prevents Post-Render QA rejection!)
    const strippedStringLiterals = rawCode.replace(/(["'`])(?:\\.|(?!\1)[^\\\r\n])*\1/g, '""');
    const hasOccultIdentifier =
      /\b(?:nazar|evil_?eye|blue_?eye|red_?thread|amulet|talisman|pentagram|crystal_?ball|horoscope|zodiac)\b|(?:синьо\s*око|назар|амулет|талисман|червен\s*конец)/iu.test(
        strippedStringLiterals,
      );
    const hasCustomEyeBeadPattern =
      /\bdrawCustom(?:Physical|Explainer)\s*\(/i.test(rawCode) &&
      (rawCode.match(/\.arc\s*\(/g) || []).length >= 3 &&
      /#(?:0047ab|1d4ed8|2563eb|0284c7|0ea5e9|1e3a8a|0055ff|0066cc)\b/i.test(rawCode);
    if (hasOccultIdentifier || hasCustomEyeBeadPattern) {
      return {
        ok: false,
        safeCode: undefined,
        reason:
          "Forbidden amulet / blue evil-eye (nazar) / talisman custom drawing detected! Even when refuting shirk/superstition, NEVER draw an evil-eye, amulet, or red thread — use drawChains, drawStoneBurden, drawShield, and drawBook instead!",
      };
    }
    const disallowHuman = Boolean(fp.symbolicOnly || fp.useCharacter === false);
    const candidateCode = disallowHuman ? transpileSymbolicSafeCode(rawCode) : rawCode;
    const safeCode = sanitizeLiveShotCode(candidateCode, {
      symbolicOnly: disallowHuman,
      overlayOn3DBackground,
    });
    if (!safeCode) {
      return {
        ok: false,
        safeCode: undefined,
        reason: disallowHuman
          ? "Code rejected: USE_CHARACTER=FALSE / SYMBOLIC_ONLY scene MUST NOT call drawPerson/drawPerson3D/blendPerson3D"
          : "Code rejected by security/overlay sanitizer (check no full-screen fillRect or forbidden tokens)",
      };
    }
    const fn = await compileLiveShotCode(safeCode, {
      symbolicOnly: disallowHuman,
      overlayOn3DBackground,
    });
    if (!fn) {
      return { ok: false, safeCode: undefined, reason: "JavaScript syntax or VM compilation error" };
    }
    const runtimeCtx: LiveShotRuntimeContext = {
      overlayOn3DBackground,
      storyScene: fp.blenderStoryScene,
      characterStyle: "tanzil_vector",
      symbolicOnly: disallowHuman,
      live3DSpec: fp.live3DSpec as Record<string, any> | undefined,
    };
    const check = await verifyCompiledLiveShotDetailed(fn, palette, runtimeCtx);
    return {
      ok: check.ok,
      safeCode: check.ok ? safeCode : undefined,
      reason: check.reason,
    };
  };

  const resultsMap = new Map<number, LiveAnimationAgentShotResult>();
  const failedForRepair: Array<{ fp: LiveFrameShotPrompt; prevCode: string; error: string }> = [];

  for (const fp of framePrompts) {
    const rawCode = rawCodeByScene.get(fp.sceneIndex);
    const v = await verifyOne(fp, rawCode);
    if (v.ok && v.safeCode) {
      resultsMap.set(fp.sceneIndex, {
        sceneIndex: fp.sceneIndex,
        framePrompt: fp,
        liveCode: v.safeCode,
        verified: true,
        repaired: false,
      });
    } else {
      failedForRepair.push({
        fp,
        prevCode: rawCode || "",
        error: v.reason || "Unknown validation failure",
      });
      resultsMap.set(fp.sceneIndex, {
        sceneIndex: fp.sceneIndex,
        framePrompt: fp,
        liveCode: undefined,
        verified: false,
        repaired: false,
        diagnostics: v.reason,
      });
    }
  }

  // Automatic 1-pass Self-Repair for any failed sentence shots (capped at 6 per pass for speed)
  if (failedForRepair.length > 0 && failedForRepair.length <= 12) {
    const repairBatch = failedForRepair.slice(0, 6);
    console.log(
      `[live-agents] AI#2 Self-Repair pass for ${repairBatch.length} sentence(s): ${repairBatch.map((r) => `#${r.fp.sceneIndex + 1} (${r.error})`).join("; ")}`,
    );
    try {
      const repairPrompt = repairBatch
        .map((r) =>
          [
            `=== REPAIR sceneIndex=${r.fp.sceneIndex} ===`,
            `ERROR TO FIX: ${r.error}`,
            `USE_CHARACTER: ${r.fp.symbolicOnly || r.fp.useCharacter === false ? "FALSE (ZERO drawPerson* calls!)" : "TRUE"}`,
            `SYMBOLIC_ONLY: ${r.fp.symbolicOnly ? "TRUE (ZERO drawPerson* calls!)" : "FALSE"}`,
            `Shot: ${r.fp.shotTitleBg}`,
            `Path: x ${r.fp.startX}->${r.fp.endX}, depth01 ${r.fp.startDepth}->${r.fp.endDepth}`,
            `Keyframes: 0%=${r.fp.keyframes.p00_start} | 33%=${r.fp.keyframes.p33_action} | 66%=${r.fp.keyframes.p66_climax} | 100%=${r.fp.keyframes.p100_resolve}`,
            r.prevCode ? `Previous broken code:\n${r.prevCode.slice(0, 900)}` : "",
          ].join("\n"),
        )
        .join("\n\n");

      const rawRepair = await geminiChat(
        "gemini-4-neon",
        [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Поправи следните счупени/отхвърлени живи анимации така, че да минат 100% през компилатора и 4-кадровия визуален тест (реално движение, 0 грешки, прозрачен 3D фон, спазен SYMBOLIC_ONLY):\n\n${repairPrompt}`,
          },
        ],
        true,
      );
      const parsedRep = extractJsonPayload(rawRepair);
      const repAnims: any[] = Array.isArray(parsedRep?.animations)
        ? parsedRep.animations
        : Array.isArray(parsedRep)
          ? parsedRep
          : [];

      for (const r of repairBatch) {
        const repItem = repAnims.find((a) => Number(a?.sceneIndex) === r.fp.sceneIndex);
        if (repItem && typeof repItem.liveCode === "string") {
          const v2 = await verifyOne(r.fp, repItem.liveCode.trim());
          if (v2.ok && v2.safeCode) {
            resultsMap.set(r.fp.sceneIndex, {
              sceneIndex: r.fp.sceneIndex,
              framePrompt: r.fp,
              liveCode: v2.safeCode,
              verified: true,
              repaired: true,
            });
          } else {
            resultsMap.set(r.fp.sceneIndex, {
              sceneIndex: r.fp.sceneIndex,
              framePrompt: r.fp,
              liveCode: undefined,
              verified: false,
              repaired: false,
              diagnostics: v2.reason,
            });
          }
        }
      }
    } catch (repErr) {
      console.warn("[live-agents] AI#2 Self-Repair error:", repErr instanceof Error ? repErr.message : repErr);
    }
  }

  return framePrompts.map(
    (fp) =>
      resultsMap.get(fp.sceneIndex) || {
        sceneIndex: fp.sceneIndex,
        framePrompt: fp,
        verified: false,
        repaired: false,
      },
  );
}

function buildOfflineBespokeShotCode(fp: LiveFrameShotPrompt): string {
  const label = (fp.calloutLabelsBg?.[0] || "ПОУКА").replace(/["'`\\]/g, "").slice(0, 18) || "ПОУКА";
  const swayFreq = (1.35 + ((fp.sceneIndex % 5) * 0.22)).toFixed(2);
  const lanternX = 280 + ((fp.sceneIndex * 137) % 480);
  if (fp.symbolicOnly || !fp.useCharacter) {
    return [
      `if (state.renderLayer === "live_world_bg_1080p") { api.drawHangingLantern(${lanternX}, 190, 110, api.sin(t * ${swayFreq}) * 0.08, 0.55 + voice * 0.3); }`,
      `const openP = api.easeOut(api.clamp01(p / 0.65));`,
      `api.drawLightBeam(api.CX, 520, api.CX, 1130, 80, 320, pal.accent, 0.26 * openP);`,
      `api.drawScroll(api.CX, api.lerp(960, 880, openP), 1.12, openP, 0.84);`,
      `api.drawTransformationSplit("ИЗПИТАНИЕ", "${label}", openP, 675);`,
      `api.drawGroundRipple(api.CX, 0.34, 210, 4, t, pal.accent, 0.62);`,
      `api.drawParticles(api.CX, 850, 620, 400, 14, t, -1);`,
    ].join("\n");
  }
  return [
    `if (state.renderLayer === "live_world_bg_1080p") { api.drawHangingLantern(${lanternX}, 185, 105, api.sin(t * ${swayFreq}) * 0.08, 0.55 + voice * 0.3); }`,
    `const walkP = api.easeOut(api.clamp01(p / 0.58));`,
    `const x = api.lerp(${fp.startX}, ${fp.endX}, walkP);`,
    `const depth = api.lerp(${fp.startDepth}, ${fp.endDepth}, walkP);`,
    `const sk = walkP < 0.85 ? api.drawPerson3D(x, depth, "walk", { facing: ${fp.endX >= fp.startX ? 1 : -1}, phase: t * 5.6 }) : api.blendPerson3D(x, depth, "idle", "dua", api.clamp01((p - 0.58) / 0.42), { facing: ${fp.endX >= fp.startX ? 1 : -1}, phase: t * 2.0 });`,
    `api.drawConceptBubble(sk.head.x, sk.head.y - 72, "${label}", p, { icon: "dua", tone: "gold", pointerDir: "down" });`,
    `api.drawSparkTrail(sk.rHand.x, sk.rHand.y, api.CX, 660, api.clamp01((p - 0.32) / 0.68), 12, pal.accent, t);`,
    `api.drawParticles(api.CX, 860, 580, 400, 14, t, -1);`,
  ].join("\n");
}

const DEFAULT_FALLBACK_PALETTE: MotionPaletteSpec = {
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
};

/**
 * Full 2-Agent Orchestrator:
 *   Step 1: AI Agent #1 (Live Frame Prompt Director) designs bespoke 4-keyframe prompts & unique `live3DSpec` for every sentence.
 *   Step 2: AI Agent #2 (Live 30fps Animation Coder) writes, compiles, self-tests & auto-repairs live JS code.
 * Uses a fresh cryptographic `videoLiveNonce` (`Math.floor(Math.random() * 0x7fffffff)`) per call unless explicitly overridden!
 */
export async function generateLivePerSentenceAnimations(params: {
  title?: string;
  palette?: MotionPaletteSpec;
  sentences: LiveSentenceInput[];
  overlayOn3DBackground?: boolean;
  renderNonce?: number;
  videoLiveNonce?: number;
  skipAi?: boolean;
  offline?: boolean;
  skipLiveCoder?: boolean;
  qaRepairFeedback?: string;
}): Promise<LiveAnimationPipelineSummary & { videoLiveNonce: number; framePrompts: LiveFrameShotPrompt[] }> {
  const t0 = Date.now();
  const title = params.title || "Ислямско напомняне";
  const palette = params.palette || DEFAULT_FALLBACK_PALETTE;
  const overlayOn3DBackground = params.overlayOn3DBackground ?? true;
  const videoLiveNonce =
    params.videoLiveNonce ??
    params.renderNonce ??
    createFreshVideoLiveNonce();
  const isOffline = Boolean(params.skipAi || params.offline);
  const recentHistory = isOffline ? [] : await loadRecentLiveVisualHistory();

  console.log(
    `[live-agents] Launching ${params.skipLiveCoder ? "AI#1 Live 3D Director" : "2-Agent Live Animation Pipeline"} for ${params.sentences.length} sentences (nonce=#${videoLiveNonce}, palette=${palette.id}, offline=${isOffline}, recentHistory=${recentHistory.length} videos, 3dOverlay=${overlayOn3DBackground}${params.qaRepairFeedback ? ", QA-REPAIR=true" : ""})...`,
  );

  // Agent #1: Live Frame Prompt Director (with whole-video story arc & cross-video anti-repetition memory!)
  const framePrompts = await runLiveFrameDirectorAgent({
    title,
    palette,
    sentences: params.sentences,
    overlayOn3DBackground,
    recentHistory,
    renderNonce: videoLiveNonce,
    videoLiveNonce,
    skipAi: isOffline,
    qaRepairFeedback: params.qaRepairFeedback,
  });

  if (isOffline) {
    const offlineShots: LiveAnimationAgentShotResult[] = framePrompts.map((fp) => ({
      sceneIndex: fp.sceneIndex,
      framePrompt: fp,
      liveCode: buildOfflineBespokeShotCode(fp),
      verified: true,
      repaired: false,
    }));
    return {
      shots: offlineShots,
      framePrompts,
      videoLiveNonce,
      promptedCount: framePrompts.length,
      verifiedCount: offlineShots.length,
      repairedCount: 0,
      elapsedMs: Date.now() - t0,
    };
  }

  const charCount = framePrompts.filter((p) => p.useCharacter).length;
  console.log(
    `[live-agents] AI#1 Live Frame Director finished ${framePrompts.length}/${params.sentences.length} bespoke shot prompts (${charCount} with character, ${framePrompts.length - charCount} character-free) in ${((Date.now() - t0) / 1000).toFixed(1)}s.`,
  );

  // Persist visual memory so future videos NEVER repeat the same metaphors, floors, cameras, or mechanics
  await recordLiveVisualHistory({
    title,
    paletteId: palette.id,
    createdAt: Date.now(),
    shotTitles: framePrompts.map((p) => p.shotTitleBg).slice(0, 12),
    mechanics: Array.from(new Set(framePrompts.map((p) => p.explainerMechanic || "").filter(Boolean))),
    cameraStyles: Array.from(new Set(framePrompts.map((p) => p.live3DSpec?.cameraStyle || "").filter(Boolean))),
    floorStyles: Array.from(new Set(framePrompts.map((p) => p.live3DSpec?.floorStyle || "").filter(Boolean))),
  });

  // In native 3D Blender Cycles mode (`shaykh_3d_halal` / `none`), 2D liveCode overlays are never drawn,
  // so skip AI#2 Animation Coder (~45-55s saved!) while keeping all AI#1 3D shot directives intact.
  if (params.skipLiveCoder) {
    const promptOnlyShots: LiveAnimationAgentShotResult[] = framePrompts.map((fp) => ({
      sceneIndex: fp.sceneIndex,
      framePrompt: fp,
      liveCode: "",
      verified: false,
      repaired: false,
    }));
    const elapsedMs = Date.now() - t0;
    console.log(
      `[live-agents] Skipped unused AI#2 2D-canvas coder (native 3D Blender Cycles mode) — ${promptOnlyShots.length} 3D shot directives ready in ${(elapsedMs / 1000).toFixed(1)}s.`,
    );
    return {
      shots: promptOnlyShots,
      framePrompts,
      videoLiveNonce,
      promptedCount: framePrompts.length,
      verifiedCount: 0,
      repairedCount: 0,
      elapsedMs,
    };
  }

  // Agent #2: Live 30fps Animation Coder + 4-keyframe Canvas Verifier + Self-Repair
  const shots = await runLiveAnimationCoderAgent({
    title,
    palette,
    sentences: params.sentences,
    framePrompts,
    overlayOn3DBackground,
    qaRepairFeedback: params.qaRepairFeedback,
  });

  const verifiedCount = shots.filter((s) => s.verified).length;
  const repairedCount = shots.filter((s) => s.repaired).length;
  const elapsedMs = Date.now() - t0;

  console.log(
    `[live-agents] AI#2 Live Animation Coder verified ${verifiedCount}/${shots.length} bespoke 30fps animations (auto-repaired=${repairedCount}) in ${(elapsedMs / 1000).toFixed(1)}s!`,
  );

  return {
    shots,
    framePrompts,
    videoLiveNonce,
    promptedCount: framePrompts.length,
    verifiedCount,
    repairedCount,
    elapsedMs,
  };
}

/**
 * Alias / unified entry point for generating live per-shot prompts, unique `Live3DSceneDirective`s,
 * and live-coded animations (with fresh cryptographic `videoLiveNonce` by default and deterministic offline support).
 */
export async function generateLiveShotPromptsAndCode(params: {
  title?: string;
  palette?: MotionPaletteSpec;
  sentences?: LiveSentenceInput[];
  segments?: Array<{ text: string; duration?: number }>;
  overlayOn3DBackground?: boolean;
  renderNonce?: number;
  videoLiveNonce?: number;
  skipAi?: boolean;
  offline?: boolean;
  qaRepairFeedback?: string;
}): Promise<LiveAnimationPipelineSummary & { videoLiveNonce: number; framePrompts: LiveFrameShotPrompt[] }> {
  let sentences = params.sentences;
  if ((!sentences || sentences.length === 0) && Array.isArray(params.segments)) {
    let cursor = 0;
    sentences = params.segments.map((seg, index) => {
      const dur = Math.max(1.5, Number(seg.duration ?? 3.5));
      const startSec = cursor;
      cursor += dur;
      const words = String(seg.text || "").trim().split(/\s+/).filter(Boolean);
      return {
        index,
        startSec,
        endSec: cursor,
        durationSec: dur,
        spokenText: seg.text,
        headlineTop: words.slice(0, 2).join(" ").toUpperCase() || `СЦЕНА ${index + 1}`,
        headlineAccent: words.slice(2, 4).join(" ").toUpperCase() || "ПОУКА",
        blenderStoryScene: "story_sanctuary_gate_opening",
      };
    });
  }
  return generateLivePerSentenceAnimations({
    ...params,
    sentences: sentences || [],
  });
}
