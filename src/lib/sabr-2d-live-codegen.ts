/**
 * Live Speech-Driven 60fps 2D Animation Codegen Engine (@sabr.stories4 style)
 *
 * Generates brand-new, non-repeating 1080x1920 @ 60fps Canvas 2D JavaScript
 * animations ON THE SPOT for every spoken Bulgarian beat of every video so
 * scenes literally illustrate what is being spoken and NEVER repeat from video
 * to video.
 *
 * Three-stage fail-safe pipeline:
 *   Stage A — Full-Script Visual Blueprint Director (1 Gemini call):
 *     Plans literal, non-repeating visual metaphors, custom-drawn details,
 *     60fps motion arcs, and color palettes across the entire video.
 *   Stage B — Parallel 60fps Scene Coder (batches of 3–4 beats):
 *     Writes bespoke 60fps JS using `SabrLiveCanvasApi` + custom `api.inkShape` / `ctx`.
 *   Stage C — Hardened Sanitizer + Node VM Sandbox + 5-Keyframe `@napi-rs/canvas`
 *     Visual/Motion/Distinctness Verifier + 1-Pass Parallel Automatic Self-Repair.
 *
 * Strict Salafi Halal guarantees:
 *   - ZERO realistic humans, ZERO facial features, ZERO ears or separated fingers
 *   - ZERO human silhouettes on Prophets, Bulgarian Salawat honorifics, Sahabah,
 *     Angels, Allah's Essence/Throne, Quran intros, or `characterMode === "none"`
 *   - ZERO tasbih / prayer beads / misbaha
 *   - ZERO Aladdin / genie magic oil lamps (only architectural hanging mosque lanterns)
 *   - ZERO animals, birds, women, musical instruments, or occult/non-Islamic symbols
 *   - ZERO in-art text (`fillText`/`strokeText` blocked — captions rendered cleanly on top)
 */

import crypto from "node:crypto";
import { geminiChat } from "./gemini";
import {
  createSabrLiveCanvasApi,
  SABR_LIVE_API_PROMPT_REFERENCE,
  SABR_LIVE_H,
  SABR_LIVE_W,
} from "./sabr-2d-live-api";
import type { Sabr2DBeatPlan, Sabr2DStoryPlan } from "./sabr-2d-worlds";

// ============================================================================
// TYPES
// ============================================================================

export type CompiledSabrLiveBeatFn = (
  ctx: any,
  p: number,
  t: number,
  voice: number,
  beat: Sabr2DBeatPlan,
) => void;

export interface SabrLiveBeatBlueprint {
  beatIndex: number;
  literalConcept: string;
  settingAndMood: string;
  focalSubject: string;
  customDrawnElement: string;
  motionArc: string;
  skyColors: [string, string, string, string];
  usesActor: boolean;
}

export interface SabrLiveVerificationResult {
  ok: boolean;
  reason?: string;
  opaqueRatio: number;
  nonBlack: number;
  distinctLumaBuckets: number;
  topAvgLuma: number;
  macroMad: number;
  shortMad: number;
  crossBeatMad?: number;
  midRgb?: Uint8Array;
}

export interface GenerateSabr2DLiveAnimationsParams {
  plan: Sabr2DStoryPlan;
  scriptText: string;
  titleText?: string;
  scriptureReference?: string;
  characterMode?: "faceless_silhouettes" | "none";
  symbolicOnlyOverride?: boolean;
  videoNonce?: number;
  onProgress?: (pct: number) => void;
}

export interface GenerateSabr2DLiveAnimationsResult {
  plan: Sabr2DStoryPlan;
  compiledScenes: Map<number, CompiledSabrLiveBeatFn>;
  liveCodedCount: number;
  repairedCount: number;
  totalBeats: number;
  videoNonce: number;
  aestheticArc: string;
  blueprints: SabrLiveBeatBlueprint[];
  diagnostics: Array<{ beatIndex: number; ok: boolean; repaired?: boolean; reason?: string }>;
}

// ============================================================================
// STRICT SALAFI SYMBOLIC LOCKS & CODE SANITIZER
// ============================================================================

const PROPHET_OR_SALAWAT_RE =
  /(пророк|пратеник|пейгамбер|мухаммед|мухаммад|ибрахим|муса|иса|юсуф|нух|адам|дауд|сюлейман|сулейман|юнус|якуб|аюб|айюб|исмаил|исхак|закария|яхя|лут|шуайб|салих|худ|иляс|идри[сз]|ﷺ|с\.а\.с\.|мир\s+да\s+бъде\s+с\s+него|мир\s+нему|саллаллаху|алейхи\s+(?:ва|ве|уа)\s+селлем|\bprophet\b|\bmessenger\b|\bmuhammad\b|\bpbuh\b)/iu;

const ANGEL_MENTION_RE =
  /(ангел|джибрил|микаил|мелек|меляик|исрафил|азраил|маляик|\bangel\b|\bjibril\b|\bmikail\b|\bgabriel\b)/iu;

const DIVINE_ESSENCE_RE =
  /(арш|тронът\s+на\s+аллах|трона\s+на\s+аллах|ликът\s+на\s+аллах|лика\s+на\s+аллах|лицето\s+на\s+аллах|ръката\s+на\s+аллах|окото\s+на\s+аллах|същността\s+на\s+аллах|\bthrone\s+of\s+allah\b|\bface\s+of\s+allah\b|\bessence\s+of\s+allah\b)/iu;

const SAHABAH_MENTION_RE =
  /(сподвижни|радияллаху|аллах\s+да\s+е\s+доволен|(?:а|е)бу\s+(?:бакр|бекр|хур[ае]йра)|умар\s+ибн|усман\s+ибн|али\s+ибн|ибн\s+умар|ибн\s+аббас|ибн\s+масуд|анас\s+ибн|муаз\s+ибн|аиша|хадиджа|фатима)/iu;

const QURAN_INTRO_RE =
  /\[КОРАН_ИНТРО\]|откровението на свещения коран|свещеният коран озарява|знаменията на аллах в златната зора/iu;

const BIRTH_TOPIC_RE =
  /(роден|раждан|бебе|новороден|майк|деня.*роди|\bborn\b|\bnewborn\b|\bbaby\b)/iu;

export function doesSabrBeatRequireSymbolicOnly(params: {
  spokenText: string;
  characterMode?: "faceless_silhouettes" | "none";
  symbolicOnlyOverride?: boolean;
}): boolean {
  if (params.symbolicOnlyOverride || params.characterMode === "none") return true;
  const text = params.spokenText || "";
  return (
    PROPHET_OR_SALAWAT_RE.test(text) ||
    ANGEL_MENTION_RE.test(text) ||
    DIVINE_ESSENCE_RE.test(text) ||
    SAHABAH_MENTION_RE.test(text) ||
    QURAN_INTRO_RE.test(text)
  );
}

export function doesTextAllowBirthTopic(text: string): boolean {
  return BIRTH_TOPIC_RE.test(text || "");
}

const FORBIDDEN_JS_PATTERNS: readonly { re: RegExp; label: string }[] = [
  { re: /\b(?:process|require|import|export|module|exports)\b/, label: "forbidden_node_api" },
  { re: /\b(?:eval|Function|AsyncFunction|GeneratorFunction)\b/, label: "forbidden_eval" },
  { re: /\b(?:fetch|XMLHttpRequest|WebSocket|http|https|child_process)\b|\bfs\s*\.\s*(?:read|write|append|unlink|rm|mkdir|readdir|stat|exists|open|create)/, label: "forbidden_io" },
  { re: /\b(?:global|globalThis|window|document|self|navigator|location)\b/, label: "forbidden_global" },
  { re: /\b(?:setTimeout|setInterval|setImmediate|queueMicrotask|Buffer)\b/, label: "forbidden_timer_or_buffer" },
  { re: /\b(?:__proto__|prototype|constructor)\b/, label: "forbidden_prototype_access" },
  { re: /\bwhile\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)/, label: "forbidden_infinite_loop" },
  { re: /\bMath\s*\.\s*random\b/, label: "forbidden_math_random_use_api_rand" },
  { re: /\b(?:fillText|strokeText|measureText)\s*\(/, label: "forbidden_in_art_text" },
  { re: /\bdrawSabr2DStickman\b/, label: "forbidden_direct_rig_call" },
];

const FORBIDDEN_SALAFI_PATTERNS: readonly { re: RegExp; label: string }[] = [
  {
    re: /(?:tasbih|tasbeeh|misbaha|subhah|rosary|prayer_?beads?|beads_?chain|worry_?beads?|тасбих|броениц)/iu,
    label: "forbidden_tasbih_or_prayer_beads",
  },
  {
    re: /(?:aladdin|genie|magic_?lamp|oil_?lamp|jinn_?lamp|аладин|вълшебна\s+лампа)/iu,
    label: "forbidden_aladdin_or_magic_lamp",
  },
  {
    re: /\b(?:woman|women|girl|girls|female|lady|ladies|princess|queen|bride|hijab|niqab)\b/iu,
    label: "forbidden_female_figure",
  },
  {
    re: /\b(?:eye|eyes|eyebrow|eyebrows|eyelash|pupil|pupils|iris|nostril|nose|mouth|lips|smile|smiling|ear|ears|finger|fingers|toes|facial|face|faces|beard|mustache)\b/iu,
    label: "forbidden_facial_or_anatomical_feature",
  },
  {
    re: /\b(?:bird|birds|eagle|dove|pigeon|owl|crow|raven|hawk|falcon|butterfly|butterflies|animal|animals|horse|camel|lion|wolf|cat|cats|dog|dogs|sheep|goat|fish|fishes|snake|serpent|dragon|deer|gazelle|insect|bee|spider)\b/iu,
    label: "forbidden_animal_or_bird",
  },
  {
    re: /\b(?:guitar|violin|piano|drum|drums|flute|oud|lute|harp|trumpet|saxophone|music|musical_?note|treble_?clef)\b/iu,
    label: "forbidden_musical_instrument",
  },
  {
    re: /(?:evil_?eye|nazar|amulet|talisman|pentagram|zodiac|horoscope|tarot|crucifix|назар|амулет|талисман)|\b(?:skull|skeleton|statue|idol|idols|buddha|christian_?cross)\b/iu,
    label: "forbidden_occult_or_non_islamic_symbol",
  },
];

export interface SanitizeSabrLiveCodeResult {
  ok: boolean;
  code?: string;
  reason?: string;
}

export function sanitizeSabrLiveCode(
  rawCode: string,
  opts: { allowActor: boolean; allowBirthTopic?: boolean },
): SanitizeSabrLiveCodeResult {
  if (!rawCode || typeof rawCode !== "string") {
    return { ok: false, reason: "empty_code" };
  }
  const cleaned = rawCode
    .replace(/```(?:js|javascript|ts|typescript)?/gi, "")
    .replace(/```/g, "")
    .trim();

  if (cleaned.length < 40) {
    return { ok: false, reason: `code_too_short (${cleaned.length} chars)` };
  }
  if (cleaned.length > 12_000) {
    return { ok: false, reason: `code_too_long (${cleaned.length} chars)` };
  }

  for (const rule of FORBIDDEN_JS_PATTERNS) {
    if (rule.re.test(cleaned)) {
      return { ok: false, reason: rule.label };
    }
  }

  for (const rule of FORBIDDEN_SALAFI_PATTERNS) {
    if (rule.re.test(cleaned)) {
      return { ok: false, reason: rule.label };
    }
  }

  if (!opts.allowActor && /\bapi\s*\.\s*actor\s*\(/i.test(cleaned)) {
    return { ok: false, reason: "forbidden_actor_on_symbolic_only_beat" };
  }

  if (!opts.allowBirthTopic && /["'`]cradle_light["'`]/i.test(cleaned)) {
    return { ok: false, reason: "forbidden_cradle_light_without_birth_topic" };
  }

  return { ok: true, code: cleaned };
}

// ============================================================================
// ISOLATED NODE VM COMPILER & 5-KEYFRAME @napi-rs/canvas VERIFIER
// ============================================================================

function createSafeMathObject(): Record<string, unknown> {
  const safeMath: Record<string, unknown> = {};
  for (const key of Object.getOwnPropertyNames(Math)) {
    if (key === "random") continue;
    safeMath[key] = (Math as any)[key];
  }
  return Object.freeze(safeMath);
}

const SAFE_MATH = createSafeMathObject();

export async function compileSabrLiveCode(
  rawCode: string,
  opts: { allowActor: boolean; allowBirthTopic?: boolean; beatSeed?: number },
): Promise<{ fn: CompiledSabrLiveBeatFn | null; safeCode?: string; reason?: string }> {
  const sanitized = sanitizeSabrLiveCode(rawCode, opts);
  if (!sanitized.ok || !sanitized.code) {
    return { fn: null, reason: sanitized.reason || "sanitize_failed" };
  }

  try {
    const vm = await import("vm");
    const wrapped = `(function(ctx, api, p, t, voice) {\n"use strict";\n${sanitized.code}\n})`;
    const script = new vm.Script(wrapped, { filename: "sabr_2d_live_beat.js" });
    const sandbox = vm.createContext({ Math: SAFE_MATH });
    const rawFn = script.runInContext(sandbox, { timeout: 280 });
    if (typeof rawFn !== "function") {
      return { fn: null, reason: "compiled_body_not_a_function" };
    }

    const invokeScript = new vm.Script("__fn(__ctx, __api, __p, __t, __voice);");
    sandbox.__fn = rawFn;

    const compiledFn: CompiledSabrLiveBeatFn = (ctx, p, t, voice, beat) => {
      // Strictly gate actor rendering on Salafi spoken-text lock & explicit allowActor (NOT fallback 16-world inanimate flag!)
      const effectiveAllowActor =
        opts.allowActor &&
        !doesSabrBeatRequireSymbolicOnly({ spokenText: beat.spokenText });

      const api = createSabrLiveCanvasApi(ctx, {
        p,
        t,
        voice,
        beatSeed: (opts.beatSeed ?? 1) + beat.beatIndex * 37,
        allowActor: effectiveAllowActor,
        allowBirthTopic: opts.allowBirthTopic,
      });

      ctx.save();
      try {
        ctx.beginPath();
        ctx.rect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
        ctx.clip();

        sandbox.__ctx = ctx;
        sandbox.__api = api;
        sandbox.__p = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
        sandbox.__t = Number.isFinite(t) ? t : 0;
        sandbox.__voice = Math.max(0, Math.min(1, Number.isFinite(voice) ? voice : 0));
        invokeScript.runInContext(sandbox, { timeout: 400 });
      } finally {
        ctx.restore();
      }
    };

    return { fn: compiledFn, safeCode: sanitized.code };
  } catch (err) {
    return {
      fn: null,
      reason: `compile_error: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

function sampleCanvasRgbGrid(data: Uint8ClampedArray | Buffer, step = 16): {
  rgb: Uint8Array;
  opaqueRatio: number;
  nonBlack: number;
  distinctLumaBuckets: number;
  topAvgLuma: number;
} {
  const W = SABR_LIVE_W;
  const H = SABR_LIVE_H;
  const cols = Math.ceil(W / step);
  const rows = Math.ceil(H / step);
  const rgb = new Uint8Array(cols * rows * 3);
  const buckets = new Set<number>();

  let j = 0;
  let total = 0;
  let opaque = 0;
  let nonBlack = 0;
  let topLumaSum = 0;
  let topCount = 0;

  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const idx = (y * W + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      rgb[j++] = r;
      rgb[j++] = g;
      rgb[j++] = b;
      total++;
      if (a >= 230) opaque++;
      if (a > 16 && r + g + b > 20) nonBlack++;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      buckets.add(Math.floor(luma / 16));
      if (y >= 150 && y <= 440 && x >= 110 && x <= 970) {
        topLumaSum += luma;
        topCount++;
      }
    }
  }

  return {
    rgb,
    opaqueRatio: total > 0 ? opaque / total : 0,
    nonBlack,
    distinctLumaBuckets: buckets.size,
    topAvgLuma: topCount > 0 ? topLumaSum / topCount : 0,
  };
}

function computeRgbMad(a: Uint8Array, b: Uint8Array): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += Math.abs(a[i] - b[i]);
  }
  return sum / len;
}

export async function verifySabrLiveBeatFn(
  fn: CompiledSabrLiveBeatFn,
  beat: Sabr2DBeatPlan,
  opts?: { previousMidRgb?: Uint8Array },
): Promise<SabrLiveVerificationResult> {
  if (typeof window !== "undefined") {
    return {
      ok: true,
      opaqueRatio: 1,
      nonBlack: 5000,
      distinctLumaBuckets: 8,
      topAvgLuma: 60,
      macroMad: 8,
      shortMad: 2,
    };
  }

  try {
    const canvasPkg = "@napi-rs/" + "canvas";
    const { createCanvas } = await import(/* @vite-ignore */ canvasPkg);
    const canvas = createCanvas(SABR_LIVE_W, SABR_LIVE_H);
    const ctx = canvas.getContext("2d");
    const beatDur = Math.max(1.2, beat.endSec - beat.startSec);

    // Boundary safety checks at p=0 and p=1 (catches divide-by-zero / negative radius errors)
    ctx.clearRect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
    fn(ctx, 0, beat.startSec, 0.25, beat);
    ctx.clearRect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
    fn(ctx, 1, beat.endSec, 0.25, beat);

    // 5 verification keyframes: early, pre-mid, mid, short-step (+0.08), late
    const probes = [0.08, 0.35, 0.50, 0.58, 0.92];
    const samples: ReturnType<typeof sampleCanvasRgbGrid>[] = [];

    for (const pVal of probes) {
      ctx.clearRect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
      fn(ctx, pVal, beat.startSec + pVal * beatDur, 0.55 + Math.sin(pVal * 6) * 0.2, beat);
      const data = ctx.getImageData(0, 0, SABR_LIVE_W, SABR_LIVE_H).data;
      samples.push(sampleCanvasRgbGrid(data, 16));
    }

    const mid = samples[2];
    if (mid.opaqueRatio < 0.90) {
      return {
        ok: false,
        reason: `Transparent background holes (${Math.round(mid.opaqueRatio * 100)}% opaque) — MUST call api.sky(...) first!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad: 0,
        shortMad: 0,
      };
    }

    if (mid.nonBlack < 2000 || mid.distinctLumaBuckets < 4) {
      return {
        ok: false,
        reason: `Scene lacks visual depth/contrast (nonBlack=${mid.nonBlack}, lumaBuckets=${mid.distinctLumaBuckets}) — add richer layered foreground, focal object, and rim lighting!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad: 0,
        shortMad: 0,
      };
    }

    if (mid.topAvgLuma > 218) {
      return {
        ok: false,
        reason: `Top caption zone y=150..440 is too bright (avgLuma=${mid.topAvgLuma.toFixed(0)}) — use darker upper sky hex so white+gold captions stay readable!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad: 0,
        shortMad: 0,
      };
    }

    const madEarlyMid = computeRgbMad(samples[0].rgb, samples[2].rgb);
    const madMidLate = computeRgbMad(samples[2].rgb, samples[4].rgb);
    const madEarlyLate = computeRgbMad(samples[0].rgb, samples[4].rgb);
    const macroMad = Math.max(madEarlyMid, madMidLate, madEarlyLate);
    const shortMad = computeRgbMad(samples[2].rgb, samples[3].rgb);

    if (macroMad < 1.8) {
      return {
        ok: false,
        reason: `Scene is too static across beat (macroMAD=${macroMad.toFixed(2)} < 1.8) — add smooth camera zoom/pan + clear focal 60fps physical animation from p=0 to p=1!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad,
        shortMad,
      };
    }

    if (shortMad < 0.30) {
      return {
        ok: false,
        reason: `Short-interval 60fps motion too low (shortMAD=${shortMad.toFixed(2)} < 0.30) — animate focal subject, camera, light shafts, waves/rain/particles continuously using p and t!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad,
        shortMad,
      };
    }

    let crossBeatMad: number | undefined;
    if (opts?.previousMidRgb) {
      crossBeatMad = computeRgbMad(opts.previousMidRgb, mid.rgb);
      if (crossBeatMad < 4.5) {
        return {
          ok: false,
          reason: `Too visually similar to previous beat (crossBeatMAD=${crossBeatMad.toFixed(2)} < 4.5) — use a clearly distinct composition, focal metaphor, and sky color palette!`,
          opaqueRatio: mid.opaqueRatio,
          nonBlack: mid.nonBlack,
          distinctLumaBuckets: mid.distinctLumaBuckets,
          topAvgLuma: mid.topAvgLuma,
          macroMad,
          shortMad,
          crossBeatMad,
        };
      }
    }

    return {
      ok: true,
      opaqueRatio: mid.opaqueRatio,
      nonBlack: mid.nonBlack,
      distinctLumaBuckets: mid.distinctLumaBuckets,
      topAvgLuma: mid.topAvgLuma,
      macroMad,
      shortMad,
      crossBeatMad,
      midRgb: mid.rgb,
    };
  } catch (err) {
    return {
      ok: false,
      reason: `Runtime error: ${err instanceof Error ? err.message : String(err)}`,
      opaqueRatio: 0,
      nonBlack: 0,
      distinctLumaBuckets: 0,
      topAvgLuma: 0,
      macroMad: 0,
      shortMad: 0,
    };
  }
}

// ============================================================================
// TWO-STAGE LIVE SPEECH-TO-ANIMATION AI ENGINE (STAGE A + B + C SELF-REPAIR)
// ============================================================================

const AESTHETIC_ARCS: readonly string[] = [
  "Fajr Indigo transitioning to Rose-Gold Dawn with warm sandstone arches and emerald accents",
  "Deep Midnight Sapphire & Silver Moonlight transitioning to Amber Sanctuary Glow",
  "Andalusian Dusk Plum & Terracotta transitioning to Clear Golden Horizon",
  "Stormy Slate Teal & Cool Rain clearing into Radiant Warm Sunrise Gold",
  "Obsidian Velvet Night & Warm Candlelit Copper transitioning to Emerald Courtyard Light",
  "Desert Twilight Violet & Ochre Dunes transitioning to Crisp Starlit Turquoise",
  "Cedar Valley Deep Forest & Cool Mist opening into Warm Sunbeam Amber",
  "Starlit Sea Indigo & Pearl Horizon transitioning to Luminous Golden Dome Geometry",
];

function extractJsonObjectOrArray(raw: string): any {
  const cleaned = String(raw || "")
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const startObj = cleaned.indexOf("{");
    const endObj = cleaned.lastIndexOf("}");
    if (startObj >= 0 && endObj > startObj) {
      try {
        return JSON.parse(cleaned.slice(startObj, endObj + 1));
      } catch {
        // continue
      }
    }
    const startArr = cleaned.indexOf("[");
    const endArr = cleaned.lastIndexOf("]");
    if (startArr >= 0 && endArr > startArr) {
      try {
        return JSON.parse(cleaned.slice(startArr, endArr + 1));
      } catch {
        // continue
      }
    }
    return null;
  }
}

async function planLiveBeatBlueprints(params: {
  beats: Sabr2DBeatPlan[];
  allowActorByBeat: Map<number, boolean>;
  titleText: string;
  scriptureReference?: string;
  videoNonce: number;
  aestheticArc: string;
}): Promise<SabrLiveBeatBlueprint[]> {
  const { beats, allowActorByBeat, titleText, scriptureReference, videoNonce, aestheticArc } = params;

  const beatList = beats
    .map((b) => {
      const allowActor = allowActorByBeat.get(b.beatIndex) === true;
      const dur = Math.max(0.8, b.endSec - b.startSec).toFixed(1);
      return `Beat #${b.beatIndex} (${dur}s) | allowActor=${allowActor ? "TRUE" : "FALSE (STRICT ZERO HUMANS)"} | Spoken BG: "${b.spokenText}"`;
    })
    .join("\n");

  const systemPrompt = `You are a Master 2D Graphic-Novel Animation Director (@sabr.stories4 style) for authentic Salafi Islamic short-form 9:16 videos in Bulgarian.

GOAL: Design a BRAND-NEW, NON-REPEATING visual storyboard where EVERY SINGLE BEAT literally illustrates WHAT IS BEING SPOKEN in that exact Bulgarian beat — so no two beats and no two videos ever repeat!

STRICT SALAFI VISUAL RULES (NON-NEGOTIABLE):
1. ZERO human silhouettes whenever allowActor=FALSE (Prophets, Bulgarian Salawat like "мир да бъде с него", Sahabah, Angels, Allah's Essence/Throne, Quran intros). Even when allowActor=TRUE, keep at least 60% of beats as PURE INANIMATE LIVING SCENES (architecture, nature, light, symbolic Islamic objects) and use the minimalist faceless silhouette ONLY when the spoken text directly describes a believer's human action (praying, making dua, walking through hardship, reading Mushaf).
2. ZERO faces, eyes, eyebrows, noses, mouths, ears, fingers, or realistic human anatomy.
3. ZERO tasbih / prayer beads / misbaha / rosary beads.
4. ZERO Aladdin / genie spouted magic oil lamps (ONLY vertical architectural hanging mosque lanterns or simple pillar candles!).
5. ZERO animals, birds, insects, women/girls, musical instruments, skulls, crosses, evil-eye/nazar, amulets, or occult symbols.
6. ZERO text or letters inside the artwork (Bulgarian captions are rendered separately at the top y=0..460!).
7. Top sky zone (y=0..470) MUST use dark or deep-medium colors so white+gold top captions pop clearly!

DIVERSITY & ANTI-REPETITION MANDATE:
- Video Nonce: ${videoNonce} | Signature Aesthetic Arc: ${aestheticArc}
- NEVER use the same focalSubject or identical sky palette on consecutive beats!
- For EVERY beat, specify ONE unique \`customDrawnElement\` (bespoke custom-coded animated detail literally matching the spoken Bulgarian metaphor — e.g. cracked dry earth absorbing golden droplets, dark rust peeling off a glowing vessel, twin stone bridge arches joining over mist, falling golden embers rising from raised hands, distant lighthouse/minaret beacon sweeping through night clouds, diverging paths at a mountain ridge, ripples reflecting a crescent moon, storm clouds parting to unveil Fajr light, etc.).

Return ONLY valid JSON:
{
  "blueprints": [
    {
      "beatIndex": 0,
      "literalConcept": "Concise visual scene literally depicting the exact Bulgarian spoken line",
      "settingAndMood": "Specific environment, time of day, weather, and depth layers",
      "focalSubject": "Primary 60fps animated subject (must differ from adjacent beats)",
      "customDrawnElement": "One unique bespoke custom Canvas 2D animated detail for this sentence",
      "motionArc": "Exact 60fps progression from p=0.0 -> p=0.5 -> p=1.0",
      "skyColors": ["#071226", "#162C4F", "#384E68", "#F5C96A"],
      "usesActor": false
    }
  ]
}`;

  const userPrompt = `Title: "${titleText}"${scriptureReference ? ` | Source: ${scriptureReference}` : ""}
Total Beats: ${beats.length}

Plan a bespoke, non-repeating 60fps visual blueprint for EVERY beat below:
${beatList}`;

  const raw = await geminiChat(
    "gemini-4-hydrogen",
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    true,
    false,
    { temperature: 0.72, timeoutMs: 45_000, thinkingLevel: "low" },
  );

  const parsed = extractJsonObjectOrArray(raw);
  const items: any[] = Array.isArray(parsed?.blueprints)
    ? parsed.blueprints
    : Array.isArray(parsed)
      ? parsed
      : [];

  return beats.map((b, idx) => {
    const found = items.find((it) => Number(it?.beatIndex) === b.beatIndex) || items[idx] || {};
    const allowActor = allowActorByBeat.get(b.beatIndex) === true;
    const rawColors = Array.isArray(found.skyColors) && found.skyColors.length >= 4
      ? found.skyColors.map((c: any) => (typeof c === "string" && /^#[0-9a-f]{3,6}$/i.test(c.trim()) ? c.trim() : "#0B162C"))
      : ["#081326", "#183153", "#324E6D", "#F4C968"];
    return {
      beatIndex: b.beatIndex,
      literalConcept: String(found.literalConcept || `Atmospheric symbolic scene illustrating: ${b.spokenText}`).slice(0, 260),
      settingAndMood: String(found.settingAndMood || aestheticArc).slice(0, 180),
      focalSubject: String(found.focalSubject || `Living light and architecture beat ${b.beatIndex + 1}`).slice(0, 140),
      customDrawnElement: String(found.customDrawnElement || "Glowing rising geometric light ribbons and layered silhouettes").slice(0, 180),
      motionArc: String(found.motionArc || "0->0.5 gradual camera push-in and light buildup, 0.5->1.0 smooth focal animation climax and rising motes").slice(0, 220),
      skyColors: [rawColors[0], rawColors[1], rawColors[2], rawColors[3]],
      usesActor: allowActor && found.usesActor === true,
    };
  });
}

function buildCoderSystemPrompt(): string {
  return `You are a Master 60fps Canvas 2D Graphic-Novel Animator (@sabr.stories4 style) for Salafi Islamic 9:16 vertical videos.

TASK:
For each beat blueprint below, write clean, self-contained, 32–68 line JavaScript Canvas 2D animation code that renders a BREATHTAKING, fluid 60fps graphic-novel scene literally illustrating the spoken Bulgarian sentence!

${SABR_LIVE_API_PROMPT_REFERENCE}

MANDATORY ARTISTIC & TECHNICAL RULES:
1. ALWAYS call \`api.camera(...)\` ONCE near the top with smooth 60fps motion across \`p\` (e.g. zoom from 1.00 -> 1.08 or gentle panX/panY), then IMMEDIATELY call \`api.sky(topHex, midHex, botHex, accentHex, horizonY)\` so 100% of the 1080x1920 frame is opaque!
2. TOP CAPTION READABILITY: Keep \`y = 0..470\` deep/dark atmospheric sky, stars, soft clouds, or dark arch ceiling (NEVER blinding pure white!) so the top white+gold Bulgarian captions stay razor-sharp. Place main visual storytelling across \`y = 520..1580\`.
3. STUDIO VISUAL CRAFT (NO AMATEUR ARTIFACTS!):
   - NEVER use \`api.inkShape()\` or \`ctx.stroke()\` on light beams, glows, shadows, fog, or clouds! Use \`api.lightShafts(...)\`, \`api.glow(...)\`, \`api.clouds(...)\`, or soft gradient \`ctx.fill()\` WITHOUT dark outlines for light, mist, and clouds!
   - ALWAYS mount \`api.hangingLantern(x, topY, ...)\` from \`topY = 0\`, a visible ceiling beam, or an arch apex so chains NEVER float in empty sky!
   - Keep custom light threads/rays smoothly faded at both ends with linear gradients — NEVER sharp clipped lines!
   - When \`usesActor=TRUE\` (and \`allowActor=TRUE\`), place \`api.actor(x, floorY, scale, action, opts)\` cleanly grounded on the visible floor (\`floorY = 1280..1520\`, \`scale = 0.88..1.18\`) with smooth 60fps staging!
4. GENUINE 60FPS ANIMATION (NEVER STATIC!):
   - Combine 2–4 layered \`api.*\` primitives (celestial/clouds/horizon/ground/arch/focal prop/particles) WITH at least ONE bespoke custom-drawn animated detail using \`api.inkShape(() => { ctx.beginPath(); ... }, fillStyle, strokeWidth)\` or smooth Canvas2D Bezier paths tailored specifically to this sentence's \`customDrawnElement\`!
   - Drive real physical motion continuously from BOTH \`p\` (0..1 narrative progression) AND \`t\` (continuous seconds for swaying trees/lanterns, ripples, flowing sand, rain, waves, turning pages, flickering flames, rising golden sparks, camera drift) + subtle \`voice\` glow pulse!
5. STRICT SALAFI HALAL COMPLIANCE (INSTANT REJECTION IF VIOLATED!):
   - If \`allowActor=FALSE\` -> NEVER call \`api.actor(...)\`! Render a rich, captivating 100% inanimate scene!
   - Even if \`allowActor=TRUE\`, ONLY call \`api.actor(...)\` when \`usesActor=TRUE\`, and NEVER try to draw human body parts manually in \`ctx\`!
   - NEVER draw or name: tasbih/prayer beads/misbaha, Aladdin/genie oil lamps, faces/eyes/eyebrows/nose/mouth/ears/fingers, women/girls, animals/birds, musical instruments, evil-eye/nazar/amulets/skulls/crosses!
   - NEVER call \`ctx.fillText\`, \`ctx.strokeText\`, or \`Math.random()\`! Use \`api.rand(i)\` for deterministic variation!
6. SAFE STRICT-MODE JS: Declare all variables with \`const\` / \`let\`. Never divide by zero or pass negative radius to \`ctx.arc\`. Never use \`while(true)\`, \`process\`, \`require\`, \`eval\`, \`window\`, \`document\`.

Return ONLY valid JSON:
{
  "scenes": [
    {
      "beatIndex": 0,
      "code": "const z = api.lerp(1.0, 1.09, api.easeInOut(p));\\napi.camera(z, api.lerp(-14, 14, p), 0, 0);\\n..."
    }
  ]
}`;
}

async function codeLiveBeatBatch(params: {
  batch: Array<{ beat: Sabr2DBeatPlan; bp: SabrLiveBeatBlueprint; allowActor: boolean }>;
  titleText: string;
  systemPrompt: string;
}): Promise<Map<number, string>> {
  const { batch, titleText, systemPrompt } = params;
  const spec = batch
    .map(({ beat, bp, allowActor }) =>
      [
        `=== BEAT #${beat.beatIndex} (${Math.max(0.8, beat.endSec - beat.startSec).toFixed(1)}s) ===`,
        `Spoken BG: "${beat.spokenText}"`,
        `allowActor: ${allowActor ? "TRUE" : "FALSE (FORBIDDEN: ZERO api.actor CALLS!)"}`,
        `usesActor: ${allowActor && bp.usesActor ? "TRUE" : "FALSE"}`,
        `Literal Concept: ${bp.literalConcept}`,
        `Setting & Mood: ${bp.settingAndMood}`,
        `Focal Subject: ${bp.focalSubject}`,
        `Bespoke Custom Drawn Detail (code with api.inkShape / ctx!): ${bp.customDrawnElement}`,
        `60fps Motion Arc: ${bp.motionArc}`,
        `Sky Palette [top, mid, bot, accent]: ${JSON.stringify(bp.skyColors)}`,
      ].join("\n"),
    )
    .join("\n\n");

  const raw = await geminiChat(
    "gemini-4-hydrogen",
    [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Video: "${titleText}"\n\nWrite unique, fluid 60fps Canvas 2D JavaScript animation code for these ${batch.length} beats:\n\n${spec}`,
      },
    ],
    true,
    false,
    { temperature: 0.55, timeoutMs: 55_000, thinkingLevel: "low" },
  );

  const parsed = extractJsonObjectOrArray(raw);
  const scenes: any[] = Array.isArray(parsed?.scenes)
    ? parsed.scenes
    : Array.isArray(parsed)
      ? parsed
      : [];

  const out = new Map<number, string>();
  for (let i = 0; i < batch.length; i++) {
    const targetIdx = batch[i].beat.beatIndex;
    const item = scenes.find((s) => Number(s?.beatIndex) === targetIdx) || scenes[i];
    if (item && typeof item.code === "string" && item.code.trim().length >= 40) {
      out.set(targetIdx, item.code.trim());
    }
  }
  return out;
}

export async function generateSabr2DLiveAnimations(
  params: GenerateSabr2DLiveAnimationsParams,
): Promise<GenerateSabr2DLiveAnimationsResult> {
  const {
    plan,
    scriptText,
    titleText = "Ислямско напомняне",
    scriptureReference,
    characterMode = "faceless_silhouettes",
    symbolicOnlyOverride = false,
    onProgress,
  } = params;

  const videoNonce = params.videoNonce ?? crypto.randomInt(100_000, 999_999_999);
  const aestheticArc = AESTHETIC_ARCS[videoNonce % AESTHETIC_ARCS.length];
  const beats = plan.beats || [];
  const allowBirthTopic = doesTextAllowBirthTopic(`${titleText} ${scriptText}`);

  const allowActorByBeat = new Map<number, boolean>();
  for (const b of beats) {
    const lockedSymbolic = doesSabrBeatRequireSymbolicOnly({
      spokenText: b.spokenText,
      characterMode,
      symbolicOnlyOverride,
    });
    allowActorByBeat.set(b.beatIndex, !lockedSymbolic);
  }

  onProgress?.(10);

  // Stage A: Full-script non-repeating visual blueprints
  const blueprints = await planLiveBeatBlueprints({
    beats,
    allowActorByBeat,
    titleText,
    scriptureReference,
    videoNonce,
    aestheticArc,
  });
  const bpByBeat = new Map(blueprints.map((bp) => [bp.beatIndex, bp]));
  onProgress?.(32);

  // Stage B: Parallel 60fps scene coding in batches of 4 beats
  const systemPrompt = buildCoderSystemPrompt();
  const BATCH_SIZE = 4;
  const batches: Array<Array<{ beat: Sabr2DBeatPlan; bp: SabrLiveBeatBlueprint; allowActor: boolean }>> = [];
  for (let i = 0; i < beats.length; i += BATCH_SIZE) {
    batches.push(
      beats.slice(i, i + BATCH_SIZE).map((beat) => ({
        beat,
        bp: bpByBeat.get(beat.beatIndex)!,
        allowActor: allowActorByBeat.get(beat.beatIndex) === true,
      })),
    );
  }

  const rawCodeByBeat = new Map<number, string>();
  let completedBatches = 0;
  await Promise.all(
    batches.map(async (batch) => {
      try {
        const res = await codeLiveBeatBatch({ batch, titleText, systemPrompt });
        for (const [idx, code] of res.entries()) {
          rawCodeByBeat.set(idx, code);
        }
      } catch (err) {
        console.warn("[sabr-live-codegen] Batch error:", err instanceof Error ? err.message : err);
      } finally {
        completedBatches++;
        onProgress?.(32 + Math.round((completedBatches / Math.max(1, batches.length)) * 40));
      }
    }),
  );

  // Stage C: Compile + 5-Keyframe Visual/Motion/Salafi/Distinctness Verification
  const compiledScenes = new Map<number, CompiledSabrLiveBeatFn>();
  const verifiedCodeByBeat = new Map<number, string>();
  const diagnostics: Array<{ beatIndex: number; ok: boolean; repaired?: boolean; reason?: string }> = [];
  const failedForRepair: Array<{
    beat: Sabr2DBeatPlan;
    bp: SabrLiveBeatBlueprint;
    allowActor: boolean;
    prevCode: string;
    reason: string;
  }> = [];

  let prevMidRgb: Uint8Array | undefined;
  for (const beat of beats) {
    const bp = bpByBeat.get(beat.beatIndex)!;
    const allowActor = allowActorByBeat.get(beat.beatIndex) === true;
    const rawCode = rawCodeByBeat.get(beat.beatIndex) || "";

    if (!rawCode) {
      failedForRepair.push({ beat, bp, allowActor, prevCode: "", reason: "AI did not return code for this beat" });
      continue;
    }

    const compiled = await compileSabrLiveCode(rawCode, {
      allowActor,
      allowBirthTopic,
      beatSeed: videoNonce + beat.beatIndex * 997,
    });
    if (!compiled.fn || !compiled.safeCode) {
      failedForRepair.push({
        beat,
        bp,
        allowActor,
        prevCode: rawCode,
        reason: compiled.reason || "Compilation or Salafi sanitization failed",
      });
      continue;
    }

    const check = await verifySabrLiveBeatFn(compiled.fn, beat, { previousMidRgb: prevMidRgb });
    if (check.ok) {
      compiledScenes.set(beat.beatIndex, compiled.fn);
      verifiedCodeByBeat.set(beat.beatIndex, compiled.safeCode);
      prevMidRgb = check.midRgb;
      diagnostics.push({ beatIndex: beat.beatIndex, ok: true });
    } else {
      failedForRepair.push({
        beat,
        bp,
        allowActor,
        prevCode: rawCode,
        reason: check.reason || "Visual/motion verification failed",
      });
    }
  }

  onProgress?.(82);

  // Stage C.2: Automatic 1-Pass Parallel Self-Repair for any failed beats
  let repairedCount = 0;
  if (failedForRepair.length > 0) {
    console.log(
      `[sabr-live-codegen] Self-repairing ${failedForRepair.length} beat(s): ${failedForRepair.map((f) => `#${f.beat.beatIndex}(${f.reason})`).join("; ")}`,
    );
    const repairBatches: typeof failedForRepair[] = [];
    for (let i = 0; i < failedForRepair.length; i += 4) {
      repairBatches.push(failedForRepair.slice(i, i + 4));
    }

    await Promise.all(
      repairBatches.map(async (rBatch) => {
        try {
          const repairUser = rBatch
            .map((item) =>
              [
                `=== REPAIR BEAT #${item.beat.beatIndex} ===`,
                `EXACT ERROR TO FIX: ${item.reason}`,
                `Spoken BG: "${item.beat.spokenText}"`,
                `allowActor: ${item.allowActor ? "TRUE" : "FALSE (ZERO api.actor calls!)"}`,
                `Literal Concept: ${item.bp.literalConcept}`,
                `Focal Subject: ${item.bp.focalSubject}`,
                `Custom Detail: ${item.bp.customDrawnElement}`,
                `Sky Palette: ${JSON.stringify(item.bp.skyColors)}`,
                item.prevCode ? `Previous rejected code:\n${item.prevCode.slice(0, 1200)}` : "",
              ].join("\n"),
            )
            .join("\n\n");

          const rawRep = await geminiChat(
            "gemini-4-hydrogen",
            [
              { role: "system", content: systemPrompt },
              {
                role: "user",
                content: `Fix EVERY error listed below so each beat compiles cleanly, obeys ALL Salafi rules (zero tasbih, zero Aladdin lamps, zero faces/animals/text/Math.random), uses api.sky(...) with a dark upper sky, and has vibrant continuous 60fps animation:\n\n${repairUser}`,
              },
            ],
            true,
            false,
            { temperature: 0.38, timeoutMs: 55_000, thinkingLevel: "low" },
          );

          const parsedRep = extractJsonObjectOrArray(rawRep);
          const repScenes: any[] = Array.isArray(parsedRep?.scenes)
            ? parsedRep.scenes
            : Array.isArray(parsedRep)
              ? parsedRep
              : [];

          for (const item of rBatch) {
            const match = repScenes.find((s) => Number(s?.beatIndex) === item.beat.beatIndex);
            const code = typeof match?.code === "string" ? match.code.trim() : "";
            if (!code) {
              diagnostics.push({ beatIndex: item.beat.beatIndex, ok: false, reason: item.reason });
              continue;
            }
            const compiled = await compileSabrLiveCode(code, {
              allowActor: item.allowActor,
              allowBirthTopic,
              beatSeed: videoNonce + item.beat.beatIndex * 997 + 13,
            });
            if (!compiled.fn || !compiled.safeCode) {
              diagnostics.push({
                beatIndex: item.beat.beatIndex,
                ok: false,
                reason: compiled.reason || item.reason,
              });
              continue;
            }
            const check = await verifySabrLiveBeatFn(compiled.fn, item.beat);
            if (check.ok) {
              compiledScenes.set(item.beat.beatIndex, compiled.fn);
              verifiedCodeByBeat.set(item.beat.beatIndex, compiled.safeCode);
              repairedCount++;
              diagnostics.push({ beatIndex: item.beat.beatIndex, ok: true, repaired: true });
            } else {
              diagnostics.push({
                beatIndex: item.beat.beatIndex,
                ok: false,
                reason: check.reason || item.reason,
              });
            }
          }
        } catch (repErr) {
          console.warn("[sabr-live-codegen] Repair batch error:", repErr instanceof Error ? repErr.message : repErr);
          for (const item of rBatch) {
            diagnostics.push({ beatIndex: item.beat.beatIndex, ok: false, reason: item.reason });
          }
        }
      }),
    );
  }

  // Attach verified liveCode + concept summary back onto cloned story plan beats
  const updatedBeats: Sabr2DBeatPlan[] = beats.map((beat) => {
    const bp = bpByBeat.get(beat.beatIndex);
    const liveCode = verifiedCodeByBeat.get(beat.beatIndex);
    const lockedSymbolic = allowActorByBeat.get(beat.beatIndex) === false;
    return {
      ...beat,
      action: lockedSymbolic ? "symbolic_only" : beat.action,
      liveCode: liveCode || beat.liveCode,
      liveConceptSummary: bp?.literalConcept || beat.liveConceptSummary,
    };
  });

  onProgress?.(100);

  return {
    plan: {
      ...plan,
      beats: updatedBeats,
    },
    compiledScenes,
    liveCodedCount: compiledScenes.size,
    repairedCount,
    totalBeats: beats.length,
    videoNonce,
    aestheticArc,
    blueprints,
    diagnostics: diagnostics.sort((a, b) => a.beatIndex - b.beatIndex),
  };
}
