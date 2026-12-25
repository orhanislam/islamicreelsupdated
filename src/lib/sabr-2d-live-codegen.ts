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
  applySabrStudioCinemaGrade,
  createSabrLiveCanvasApi,
  SABR_LIVE_API_PROMPT_REFERENCE,
  SABR_LIVE_H,
  SABR_LIVE_W,
  type SabrLiveForegroundKind,
} from "./sabr-2d-live-api";
import {
  inspectRenderedActorHeadsFaceless,
  inspectRenderedBeatsWithSalafiVision,
  inspectSalafiCodeAndTextDeterministically,
  type CustomSalafiVisionInspectorFn,
  type RenderedActorHeadBox,
  type SalafiBeatViolation,
  type SalafiInspectorRoundTelemetry,
  type SalafiLiveInspectionReport,
} from "./salafi-halal-live-inspector";
import type { Sabr2DGarmentColor } from "./sabr-2d-stickman-rig";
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
  wordPulse01?: number,
  onActorHeadRendered?: (box: RenderedActorHeadBox) => void,
) => void;

export type SabrLiveCameraShot =
  | "wide_establishing"
  | "medium_framed"
  | "close_focal"
  | "low_angle_monumental"
  | "foreground_parallax";

export interface SabrLiveBeatBlueprint {
  beatIndex: number;
  literalConcept: string;
  settingAndMood: string;
  focalSubject: string;
  customDrawnElement: string;
  motionArc: string;
  cameraShot: SabrLiveCameraShot;
  foregroundFraming: SabrLiveForegroundKind | "bokeh_only";
  garmentColor: Sabr2DGarmentColor;
  skyColors: [string, string, string, string];
  usesActor: boolean;
}

export interface SabrLiveVerificationResult {
  ok: boolean;
  reason?: string;
  salafiViolation?: SalafiBeatViolation;
  opaqueRatio: number;
  nonBlack: number;
  distinctLumaBuckets: number;
  bottomLumaBuckets?: number;
  topAvgLuma: number;
  macroMad: number;
  shortMad: number;
  microStepMad?: number;
  hookEarlyMad?: number;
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
  maxSalafiRepairRounds?: number;
  qaRepairFeedback?: string;
  customVisionInspector?: CustomSalafiVisionInspectorFn;
  customInitialCodeByBeat?: Map<number, string>;
  customRepairCoder?: (params: {
    round: number;
    items: Array<{ beat: Sabr2DBeatPlan; prevCode: string; reason: string; allowActor: boolean }>;
  }) => Promise<Map<number, string>>;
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
  salafiReport: SalafiLiveInspectionReport;
  diagnostics: Array<{ beatIndex: number; ok: boolean; repaired?: boolean; roundsUsed?: number; reason?: string }>;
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

  if (!opts.allowActor && /\bapi\s*\.\s*(?:actor|poseActor)\s*\(/i.test(cleaned)) {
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

const BLOCKED_SANDBOX_PROPS = new Set<string | symbol>([
  "constructor",
  "__proto__",
  "prototype",
  "caller",
  "arguments",
]);

const sandboxProxyToRaw = new WeakMap<object, object>();

function unwrapSandboxValue<T>(value: T): T {
  if (value && (typeof value === "object" || typeof value === "function")) {
    const raw = sandboxProxyToRaw.get(value as unknown as object);
    if (raw) return raw as unknown as T;
  }
  return value;
}

function wrapSandboxValue<T>(value: T, seen = new WeakMap<object, any>()): T {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) {
    return value;
  }
  const obj = value as unknown as object;
  if (sandboxProxyToRaw.has(obj)) return value;
  const cached = seen.get(obj);
  if (cached) return cached;

  const proxy = new Proxy(obj, {
    getPrototypeOf() {
      return null;
    },
    setPrototypeOf() {
      return false;
    },
    get(target, prop) {
      if (BLOCKED_SANDBOX_PROPS.has(prop)) return undefined;
      const v = Reflect.get(target, prop, target);
      if (typeof v === "function") {
        // Avoid double-wrapping already-proxied functions and preserve Proxy invariants on frozen targets (e.g. SAFE_MATH)
        if (sandboxProxyToRaw.has(v)) return v;
        return wrapSandboxValue(
          function (...args: any[]) {
            const ret = v.apply(target, args.map(unwrapSandboxValue));
            return wrapSandboxValue(ret, seen);
          },
          seen,
        );
      }
      if (v && typeof v === "object") {
        if (sandboxProxyToRaw.has(v)) return v;
        return wrapSandboxValue(v, seen);
      }
      return v;
    },
    set(target, prop, val) {
      if (BLOCKED_SANDBOX_PROPS.has(prop)) return false;
      return Reflect.set(target, prop, unwrapSandboxValue(val), target);
    },
    apply(target, thisArg, argArray) {
      const ret = Reflect.apply(
        target as unknown as (...a: any[]) => any,
        unwrapSandboxValue(thisArg),
        argArray.map(unwrapSandboxValue),
      );
      return wrapSandboxValue(ret, seen);
    },
  });
  seen.set(obj, proxy);
  sandboxProxyToRaw.set(proxy, obj);
  return proxy as unknown as T;
}

function createSafeMathObject(): Record<string, unknown> {
  const safeMath: Record<string, unknown> = Object.create(null);
  for (const key of Object.getOwnPropertyNames(Math)) {
    if (key === "random" || key === "constructor" || key === "__proto__") continue;
    const val = (Math as any)[key];
    safeMath[key] = typeof val === "function" ? wrapSandboxValue(val) : val;
  }
  return Object.freeze(safeMath);
}

const SAFE_MATH = createSafeMathObject();

function createGuardedCanvasCtx(rawCtx: any): { ctx: any; unwindSaves: () => void } {
  let localSaveDepth = 0;
  const seen = new WeakMap<object, any>();
  const proxy = new Proxy(rawCtx, {
    getPrototypeOf() {
      return null;
    },
    setPrototypeOf() {
      return false;
    },
    get(target, prop) {
      if (BLOCKED_SANDBOX_PROPS.has(prop)) return undefined;
      if (prop === "save") {
        return wrapSandboxValue(() => {
          localSaveDepth++;
          return target.save();
        }, seen);
      }
      if (prop === "restore") {
        return wrapSandboxValue(() => {
          if (localSaveDepth <= 0) return;
          localSaveDepth--;
          return target.restore();
        }, seen);
      }
      const v = Reflect.get(target, prop, target);
      if (typeof v === "function") {
        return wrapSandboxValue(
          function (...args: any[]) {
            const ret = v.apply(target, args.map(unwrapSandboxValue));
            return wrapSandboxValue(ret, seen);
          },
          seen,
        );
      }
      if (v && typeof v === "object") {
        return wrapSandboxValue(v, seen);
      }
      return v;
    },
    set(target, prop, val) {
      if (BLOCKED_SANDBOX_PROPS.has(prop)) return false;
      return Reflect.set(target, prop, unwrapSandboxValue(val), target);
    },
  });
  sandboxProxyToRaw.set(proxy, rawCtx);
  return {
    ctx: proxy,
    unwindSaves: () => {
      while (localSaveDepth > 0) {
        localSaveDepth--;
        try {
          rawCtx.restore();
        } catch {
          break;
        }
      }
    },
  };
}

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
    const sandboxObj = Object.create(null);
    sandboxObj.Math = wrapSandboxValue(SAFE_MATH);
    const sandbox = vm.createContext(sandboxObj, {
      codeGeneration: { strings: false, wasm: false },
    });
    const rawFn = script.runInContext(sandbox, { timeout: 280 });
    if (typeof rawFn !== "function") {
      return { fn: null, reason: "compiled_body_not_a_function" };
    }

    const invokeScript = new vm.Script("__fn(__ctx, __api, __p, __t, __voice);");
    sandbox.__fn = rawFn;

    // Static analysis of api.actor(...) first argument to guarantee 0.00px foot-slip whether static x or api.lerp(x0, x1, p) is used!
    const lerpActorMatch =
      /\bapi\s*\.\s*actor\s*\(\s*api\s*\.\s*lerp\s*\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,/.exec(
        sanitized.code,
      );
    const detectedWalkSpan = lerpActorMatch
      ? { startX: Number(lerpActorMatch[1]), endX: Number(lerpActorMatch[2]) }
      : undefined;
    const actorCallMatch = /\bapi\s*\.\s*actor\s*\(([^,]+),/.exec(sanitized.code);
    const staticActorX = actorCallMatch
      ? !/\b(?:p|t)\b/.test(actorCallMatch[1])
      : false;

    const compiledFn: CompiledSabrLiveBeatFn = (
      ctx,
      p,
      t,
      voice,
      beat,
      wordPulse01,
      onActorHeadRendered,
    ) => {
      // Strictly gate actor rendering on Salafi spoken-text lock & explicit allowActor (NOT fallback 16-world inanimate flag!)
      const effectiveAllowActor =
        opts.allowActor &&
        !doesSabrBeatRequireSymbolicOnly({ spokenText: beat.spokenText });

      const safeP = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
      const safeT = Number.isFinite(t) ? t : 0;
      const safeVoice = Math.max(0, Math.min(1, Number.isFinite(voice) ? voice : 0));
      const safePulse = Math.max(
        0,
        Math.min(1, Number.isFinite(wordPulse01 as number) ? (wordPulse01 as number) : safeVoice * 0.6),
      );
      const beatDurationSec = Math.max(1.2, (Number(beat.endSec) || 3.1) - (Number(beat.startSec) || 0));

      const api = createSabrLiveCanvasApi(ctx, {
        p: safeP,
        t: safeT,
        voice: safeVoice,
        pulse: safePulse,
        beatSeed: (opts.beatSeed ?? 1) + beat.beatIndex * 37,
        allowActor: effectiveAllowActor,
        allowBirthTopic: opts.allowBirthTopic,
        beatDurationSec,
        staticActorX,
        detectedWalkSpan,
        onActorHeadRendered,
      });

      ctx.save();
      try {
        ctx.beginPath();
        ctx.rect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
        ctx.clip();

        ctx.save();
        const guarded = createGuardedCanvasCtx(ctx);
        try {
          sandbox.__ctx = guarded.ctx;
          sandbox.__api = wrapSandboxValue(api);
          sandbox.__p = safeP;
          sandbox.__t = safeT;
          sandbox.__voice = safeVoice;
          invokeScript.runInContext(sandbox, { timeout: 400 });
        } finally {
          sandbox.__ctx = undefined;
          sandbox.__api = undefined;
          guarded.unwindSaves();
          ctx.restore();
        }

        // Screen-space studio finishing pass (optical vignette, top caption veil, subtle Kalima-Sync glow & air motes)
        applySabrStudioCinemaGrade(ctx, { voice: safeVoice, pulse: safePulse, tSec: safeT });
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
  bottomLumaBuckets: number;
  topAvgLuma: number;
} {
  const W = SABR_LIVE_W;
  const H = SABR_LIVE_H;
  const cols = Math.ceil(W / step);
  const rows = Math.ceil(H / step);
  const rgb = new Uint8Array(cols * rows * 3);
  const buckets = new Set<number>();
  const bottomBuckets = new Set<number>();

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
      const bucket = Math.floor(luma / 16);
      buckets.add(bucket);
      if (y >= 1060 && y <= 1820) {
        bottomBuckets.add(bucket);
      }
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
    bottomLumaBuckets: bottomBuckets.size,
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
  opts?: { previousMidRgb?: Uint8Array; recentMidRgbs?: Uint8Array[] },
): Promise<SabrLiveVerificationResult> {
  if (typeof window !== "undefined") {
    return {
      ok: true,
      opaqueRatio: 1,
      nonBlack: 5000,
      distinctLumaBuckets: 8,
      bottomLumaBuckets: 5,
      topAvgLuma: 60,
      macroMad: 8,
      shortMad: 2,
      microStepMad: 0.4,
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
    fn(ctx, 0, beat.startSec, 0.25, beat, 0.2);
    const hookStartSample =
      beat.beatIndex === 0
        ? sampleCanvasRgbGrid(ctx.getImageData(0, 0, SABR_LIVE_W, SABR_LIVE_H).data, 16)
        : null;
    ctx.clearRect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
    fn(ctx, 1, beat.endSec, 0.25, beat, 0.2);

    // 5 verification keyframes: early, pre-mid, mid, short-step (+0.08), late
    const probes = [0.08, 0.35, 0.50, 0.58, 0.92];
    const samples: ReturnType<typeof sampleCanvasRgbGrid>[] = [];

    for (const pVal of probes) {
      ctx.clearRect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
      const vVal = 0.55 + Math.sin(pVal * 6) * 0.2;
      const probeHeadBoxes: RenderedActorHeadBox[] = [];
      fn(ctx, pVal, beat.startSec + pVal * beatDur, vVal, beat, vVal * 0.75, (hb) =>
        probeHeadBoxes.push(hb),
      );
      const data = ctx.getImageData(0, 0, SABR_LIVE_W, SABR_LIVE_H).data;

      // SALAFI PIXEL FACE-BLANKNESS GUARD: Reject immediately if custom strokes drew dark eyes/mouth on any faceless head!
      if (probeHeadBoxes.length > 0) {
        const headViolations = inspectRenderedActorHeadsFaceless({
          beatIndex: beat.beatIndex,
          rgba: data,
          width: SABR_LIVE_W,
          height: SABR_LIVE_H,
          headBoxes: probeHeadBoxes,
        });
        if (headViolations.length > 0) {
          return {
            ok: false,
            reason: headViolations[0].fixInstructionEn,
            salafiViolation: headViolations[0],
            opaqueRatio: 1,
            nonBlack: 0,
            distinctLumaBuckets: 0,
            bottomLumaBuckets: 0,
            topAvgLuma: 0,
            macroMad: 0,
            shortMad: 0,
          };
        }
      }

      samples.push(sampleCanvasRgbGrid(data, 16));
    }

    // 60fps 1-frame micro-step probe (dt = 1/60s from p=0.50) to guarantee silky frame-to-frame continuity (zero strobe flicker)
    const dt60 = 1 / 60;
    const pMicro = Math.min(0.99, 0.50 + dt60 / beatDur);
    ctx.clearRect(0, 0, SABR_LIVE_W, SABR_LIVE_H);
    const vMid = 0.55 + Math.sin(0.50 * 6) * 0.2;
    fn(ctx, pMicro, beat.startSec + 0.50 * beatDur + dt60, vMid, beat, vMid * 0.75);
    const microSample = sampleCanvasRgbGrid(
      ctx.getImageData(0, 0, SABR_LIVE_W, SABR_LIVE_H).data,
      16,
    );
    const microStepMad = computeRgbMad(samples[2].rgb, microSample.rgb);

    const mid = samples[2];
    if (mid.opaqueRatio < 0.90) {
      return {
        ok: false,
        reason: `Transparent background holes (${Math.round(mid.opaqueRatio * 100)}% opaque) — MUST call api.sky(...) first!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad: 0,
        shortMad: 0,
        microStepMad,
      };
    }

    if (mid.nonBlack < 2000 || mid.distinctLumaBuckets < 4 || mid.bottomLumaBuckets < 2) {
      return {
        ok: false,
        reason: `Scene lacks layered 2.5D depth/grounding (nonBlack=${mid.nonBlack}, lumaBuckets=${mid.distinctLumaBuckets}, bottomBuckets=${mid.bottomLumaBuckets}) — add grounded api.ground(...), architectural/nature set-piece, focal object, and api.foreground(...)!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad: 0,
        shortMad: 0,
        microStepMad,
      };
    }

    if (mid.topAvgLuma > 195) {
      return {
        ok: false,
        reason: `Top caption zone y=150..440 is too bright (avgLuma=${mid.topAvgLuma.toFixed(0)} > 195) — use deeper upper sky topHex so white+gold Bulgarian captions stay razor-sharp!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad: 0,
        shortMad: 0,
        microStepMad,
      };
    }

    const madEarlyMid = computeRgbMad(samples[0].rgb, samples[2].rgb);
    const madMidLate = computeRgbMad(samples[2].rgb, samples[4].rgb);
    const madEarlyLate = computeRgbMad(samples[0].rgb, samples[4].rgb);
    const macroMad = Math.max(madEarlyMid, madMidLate, madEarlyLate);
    const shortMad = computeRgbMad(samples[2].rgb, samples[3].rgb);
    const hookEarlyMad = hookStartSample ? computeRgbMad(hookStartSample.rgb, samples[0].rgb) : undefined;

    if (macroMad < 1.8) {
      return {
        ok: false,
        reason: `Scene is too static across beat (macroMAD=${macroMad.toFixed(2)} < 1.8) — add smooth 2.5D camera zoom/pan + clear focal 60fps physical animation from p=0 to p=1!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad,
        shortMad,
        microStepMad,
        hookEarlyMad,
      };
    }

    if (shortMad < 0.30) {
      return {
        ok: false,
        reason: `Short-interval 60fps motion too low (shortMAD=${shortMad.toFixed(2)} < 0.30) — animate focal subject, camera, light shafts, waves/rain/particles continuously using p and t!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad,
        shortMad,
        microStepMad,
        hookEarlyMad,
      };
    }

    if (beat.beatIndex === 0 && hookEarlyMad !== undefined && hookEarlyMad < 0.25) {
      return {
        ok: false,
        reason: `Hook beat 0 opens too statically in frames 0..18 (hookEarlyMAD=${hookEarlyMad.toFixed(2)} < 0.25) — add immediate parallax camera push, breaking light shafts, or silhouette motion starting right at p=0!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad,
        shortMad,
        microStepMad,
        hookEarlyMad,
      };
    }

    if (microStepMad > 34) {
      return {
        ok: false,
        reason: `Chaotic single-frame 60fps flicker detected (microStepMAD=${microStepMad.toFixed(2)} > 34) — remove high-frequency strobe/flicker and use smooth continuous functions of p and t!`,
        opaqueRatio: mid.opaqueRatio,
        nonBlack: mid.nonBlack,
        distinctLumaBuckets: mid.distinctLumaBuckets,
        bottomLumaBuckets: mid.bottomLumaBuckets,
        topAvgLuma: mid.topAvgLuma,
        macroMad,
        shortMad,
        microStepMad,
        hookEarlyMad,
      };
    }

    // Multi-beat anti-repetition check across up to the last 3 verified beats
    const history: Uint8Array[] =
      opts?.recentMidRgbs && opts.recentMidRgbs.length > 0
        ? opts.recentMidRgbs
        : opts?.previousMidRgb
          ? [opts.previousMidRgb]
          : [];

    let crossBeatMad: number | undefined;
    for (let hIdx = 0; hIdx < history.length; hIdx++) {
      const distFromCurrent = history.length - hIdx; // 1 = immediate prev, 2 = 2 beats ago, 3 = 3 beats ago
      const mad = computeRgbMad(history[hIdx], mid.rgb);
      if (distFromCurrent === 1) crossBeatMad = mad;
      const minRequiredMad = distFromCurrent === 1 ? 4.5 : 3.6;
      if (mad < minRequiredMad) {
        return {
          ok: false,
          reason: `Too visually similar to a recent beat (${distFromCurrent} beat(s) ago, MAD=${mad.toFixed(2)} < ${minRequiredMad}) — switch environment, camera angle, architectural/nature set-piece, and sky color palette!`,
          opaqueRatio: mid.opaqueRatio,
          nonBlack: mid.nonBlack,
          distinctLumaBuckets: mid.distinctLumaBuckets,
          bottomLumaBuckets: mid.bottomLumaBuckets,
          topAvgLuma: mid.topAvgLuma,
          macroMad,
          shortMad,
          microStepMad,
          crossBeatMad: mad,
        };
      }
    }

    return {
      ok: true,
      opaqueRatio: mid.opaqueRatio,
      nonBlack: mid.nonBlack,
      distinctLumaBuckets: mid.distinctLumaBuckets,
      bottomLumaBuckets: mid.bottomLumaBuckets,
      topAvgLuma: mid.topAvgLuma,
      macroMad,
      shortMad,
      microStepMad,
      hookEarlyMad,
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
      bottomLumaBuckets: 0,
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
  "3-Act Andalusian Alhambra: Act I Terracotta Sunset (#1C1124/#56283E/#B25D3D) -> Act II Deep Starlit Sapphire (#0B182E/#1D3A58/#355874) -> Act III Fajr Rose-Gold (#1B1732/#6C3D52/#EAAC5D)",
  "3-Act Cedar & Emerald Sanctuary: Act I Misty Forest Jade (#0A1E1B/#19423B/#366E5E) -> Act II Lantern Courtyard Teal (#0D222B/#1E4B52/#3A7070) -> Act III Warm Travertine Sunbeam (#152522/#3F6B52/#EBC26C)",
  "3-Act Sahara Dusk to Oasis Dawn: Act I Desert Violet & Ochre (#1A1128/#4C284B/#A65F3A) -> Act II Turquoise Starlight (#091E2D/#154B5D/#2E737E) -> Act III Amber Horizon Radiance (#1B1930/#6F4334/#F2B958)",
  "3-Act Stormy Sea to Harbor Sunrise: Act I Slate Storm & Cool Rain (#0E1824/#24394E/#46627A) -> Act II Lantern Harbor Indigo (#0B1930/#1E3B5F/#3B5D7C) -> Act III Pearl-Gold Sunrise (#172338/#4B637A/#F4C86A)",
  "3-Act Scholar's Candlelit Library to Courtyard Fajr: Act I Warm Burgundy & Walnut (#1E1118/#49222C/#804735) -> Act II Quiet Marble Riwaq (#121D2E/#2A405A/#49627B) -> Act III Ivory-Gold Dawn (#1C1A2B/#5E463C/#F0C46F)",
  "3-Act Atlas Highlands: Act I Copper & Plum Ridge (#1B1324/#4D2C43/#9E573B) -> Act II Crisp Astral Cobalt (#08162E/#183862/#315B85) -> Act III Golden Valley Mist (#162030/#4C5F64/#F1C366)",
  "3-Act Ottoman Lapis & Turquoise: Act I Deep Teal Dusk (#081D28/#15475A/#2C7480) -> Act II Warm Brass Mihrab Glow (#131E30/#2D3F56/#55555E) -> Act III Rose-Amber Horizon (#1B1930/#6C404E/#F3BF64)",
  "3-Act Revival of Dry Earth: Act I Umber & Charcoal Drought (#1B1614/#3E2F27/#6F513C) -> Act II Cleansing Rain Teal (#0D202B/#1F4B5A/#3B6F7A) -> Act III Lush Emerald Sprout Light (#0F2620/#295F49/#E9C569)",
  "3-Act Damascus Velvet Plum: Act I Rose-Copper Twilight (#1F1024/#532445/#9F504B) -> Act II Silver Moonlit Courtyard (#101B2D/#263D5A/#46617D) -> Act III Radiant Gold Zenith (#1A1A30/#5D4739/#F6CA6E)",
  "3-Act Red-Sea Horizon: Act I Coral & Mulberry Dusk (#1A1326/#4E2A3F/#9F5541) -> Act II Starlit Dhow Indigo (#08182E/#163B60/#2C5D82) -> Act III Warm Saffron Fajr (#181C32/#6C483A/#F4C05E)",
  "3-Act Mamluk Sandstone & Olive: Act I Olive & Bronze Dusk (#191A16/#3B3E2F/#746947) -> Act II Jade Riwaq Lanterns (#0C2124/#1D4A4C/#376E6B) -> Act III Luminous Amber Courtyard (#172226/#4E5F49/#F0C66B)",
  "3-Act Silver Mist to Sunbeam Sanctuary: Act I Highland Indigo & Mist (#0F1726/#283A54/#536983) -> Act II Hearth-Lit Stone (#181824/#3E3439/#6C5348) -> Act III Clear Golden Sunbeams (#152033/#505F6F/#F5CA6B)",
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

const CAMERA_SHOTS: readonly SabrLiveCameraShot[] = [
  "wide_establishing",
  "medium_framed",
  "close_focal",
  "low_angle_monumental",
  "foreground_parallax",
];

const FOREGROUND_FRAMINGS: readonly (SabrLiveForegroundKind | "bokeh_only")[] = [
  "mist_veil",
  "arch_frame",
  "olive_branches",
  "cliff_silhouette",
  "colonnade_pillars",
  "desert_rocks",
  "bokeh_only",
];

const GARMENT_COLORS: readonly Sabr2DGarmentColor[] = [
  "ivory",
  "sand",
  "emerald",
  "slate",
  "navy",
];

async function planLiveBeatBlueprints(params: {
  beats: Sabr2DBeatPlan[];
  allowActorByBeat: Map<number, boolean>;
  titleText: string;
  scriptureReference?: string;
  videoNonce: number;
  aestheticArc: string;
  uniquenessAvoidBlock?: string;
}): Promise<SabrLiveBeatBlueprint[]> {
  const {
    beats,
    allowActorByBeat,
    titleText,
    scriptureReference,
    videoNonce,
    aestheticArc,
    uniquenessAvoidBlock,
  } = params;

  const beatList = beats
    .map((b, i) => {
      const allowActor = allowActorByBeat.get(b.beatIndex) === true;
      const dur = Math.max(0.8, b.endSec - b.startSec).toFixed(1);
      const actNum = i < beats.length * 0.34 ? "Act I" : i < beats.length * 0.68 ? "Act II" : "Act III";
      return `Beat #${b.beatIndex} [${actNum}, ${dur}s] | allowActor=${allowActor ? "TRUE" : "FALSE (STRICT ZERO HUMANS)"} | Spoken BG: "${b.spokenText}"`;
    })
    .join("\n");

  const systemPrompt = `You are a Master 2.5D Graphic-Novel Cinema Director (@sabr.stories4 style) for authentic Salafi Islamic short-form 9:16 videos in Bulgarian.

GOAL: Design a BRAND-NEW, STUDIO-CINEMA visual storyboard where EVERY SINGLE BEAT literally illustrates WHAT IS BEING SPOKEN in that exact Bulgarian beat — with rich 3-Act color evolution, 4-plane 2.5D parallax depth, and ZERO repetitive compositions!

STRICT SALAFI VISUAL RULES (NON-NEGOTIABLE):
1. ZERO human silhouettes whenever allowActor=FALSE (Prophets, Bulgarian Salawat like "мир да бъде с него", Sahabah, Angels, Allah's Essence/Throne, Quran intros). When allowActor=TRUE, mix ~45–55% PURE INANIMATE LIVING SCENES (architecture, nature, light, symbolic Islamic objects) with ~45–55% RICH VARIED BELIEVER ACTIVITIES so the character performs many distinct, meaningful Islamic & everyday actions across different camera angles (making Wudu at a shadirvan spout, placing golden Sadaqah charity into a carved chest, comforting a seated Muslim brother on the shoulder, writing reflections with a reed qalam at a candlelit walnut desk, pouring warm hospitality tea, setting down a heavy stone burden in relief, planting a young olive sapling, pushing open sanctuary doors, gazing at the dawn horizon with a wooden traveler's staff, walking briskly across a mosque courtyard, walking with lantern/umbrella/suitcase, reading Mushaf, turning away from a phone, or performing authentic Sunnah Salah pillars) — NEVER repeating the same actor action twice in one video!
2. ZERO faces, eyes, eyebrows, noses, mouths, ears, fingers, or realistic human anatomy.
3. ZERO tasbih / prayer beads / misbaha / rosary beads.
4. ZERO Aladdin / genie spouted magic oil lamps (ONLY vertical architectural hanging mosque lanterns or simple pillar candles!).
5. ZERO animals, birds, insects, women/girls, musical instruments, skulls, crosses, evil-eye/nazar, amulets, or occult symbols.
6. ZERO text or letters inside the artwork (Bulgarian captions are rendered separately at the top y=0..460!).
7. Top sky zone (y=0..465) MUST use deep/dark atmospheric colors (topHex luma < 70, e.g. deep plum, forest jade, midnight cobalt, warm umber, deep teal) so white+gold top captions pop with razor-sharp contrast!

STUDIO CINEMATOGRAPHY & ANTI-REPETITION MANDATE:
- Video Nonce: ${videoNonce} | 3-Act Color Script: ${aestheticArc}
- EVOLVE THE SKY PALETTE across Act I -> Act II -> Act III following the 3-Act Color Script! Do NOT reuse generic #0B162C dark navy on every beat!
- ROTATE CAMERA SHOTS & SET-PIECES DRAMATICALLY:
  * NEVER repeat the same \`cameraShot\`, \`foregroundFraming\`, or \`focalSubject\` on consecutive beats! Cut dynamically between \`wide_establishing\`, \`medium_framed\` (knee-up character/prop framing), \`close_focal\` (tight dramatic detail on hands/water/coin/qalam/tea/mushaf/hourglass), \`low_angle_monumental\`, and \`foreground_parallax\` (lateral tracking follow)!
  * Use single-doorway \`arch\` at most TWICE in the entire video! Rotate richly across: colonnaded \`courtyardArcade\`, marble \`fountain\` shadirvan, ornate \`mihrab\` Qibla niche, slender \`minaret\` against sky, carved \`lecternTable\` with \`qalamScroll\`/\`mushaf\`/\`candle\`, wind-swept \`oliveTree\` ridge, lateen \`boat\` on \`sea_waves\`, stone \`bridge\` over mist, desert \`tent\` & dunes, \`hourglass\`, \`sundial\`, \`scale\` of justice, purifying \`heartVessel\`, \`seedToSprout\` in cracked earth, glowing \`pathway\` into mountains!
- For EVERY beat, specify ONE unique \`customDrawnElement\` (bespoke custom-coded animated detail literally matching the spoken Bulgarian metaphor — e.g. golden rain droplets soaking into cracked clay, dark rust dissolving off a radiant vessel, stone bridge keystone locking into place, warm footsteps of light trailing along a mountain path, storm clouds parting to reveal a golden horizon, etc.).
- MANDATORY MOTION PROGRESSION: Every beat MUST have an unmistakable Start State -> Transform -> End State animation arc (never static drawings).
${uniquenessAvoidBlock ? `\n${uniquenessAvoidBlock}\n` : ""}
Return ONLY valid JSON:
{
  "blueprints": [
    {
      "beatIndex": 0,
      "literalConcept": "Concise visual scene literally depicting the exact Bulgarian spoken line",
      "settingAndMood": "Specific 4-plane environment, lighting, weather, and architectural/nature setting",
      "focalSubject": "Primary 60fps animated subject (must differ from adjacent beats)",
      "customDrawnElement": "One unique bespoke custom Canvas 2D animated detail for this sentence",
      "motionArc": "Exact 60fps progression from p=0.0 -> p=0.5 -> p=1.0",
      "cameraShot": "wide_establishing",
      "foregroundFraming": "arch_frame",
      "garmentColor": "ivory",
      "skyColors": ["#1C1124", "#56283E", "#B25D3D", "#F5C96A"],
      "usesActor": false
    }
  ]
}`;

  const userPrompt = `Title: "${titleText}"${scriptureReference ? ` | Source: ${scriptureReference}` : ""}
Total Beats: ${beats.length}

Plan a bespoke, non-repeating 2.5D studio-cinema 60fps visual blueprint for EVERY beat below:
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

  const itemByBeatIndex = new Map<number, any>();
  for (const it of items) {
    if (it && Number.isFinite(Number(it.beatIndex))) {
      itemByBeatIndex.set(Number(it.beatIndex), it);
    }
  }

  let prevShot: SabrLiveCameraShot | undefined;
  let prevFg: (SabrLiveForegroundKind | "bokeh_only") | undefined;

  return beats.map((b, idx) => {
    const found = itemByBeatIndex.get(b.beatIndex) || {};
    const allowActor = allowActorByBeat.get(b.beatIndex) === true;
    const rawColors = Array.isArray(found.skyColors) && found.skyColors.length >= 4
      ? found.skyColors.map((c: any) => (typeof c === "string" && /^#[0-9a-f]{3,6}$/i.test(c.trim()) ? c.trim() : "#141D30"))
      : ["#12182B", "#2C3E5B", "#5A5364", "#F4C968"];

    let cameraShot: SabrLiveCameraShot = CAMERA_SHOTS.includes(found.cameraShot)
      ? found.cameraShot
      : CAMERA_SHOTS[(idx + videoNonce) % CAMERA_SHOTS.length];
    if (cameraShot === prevShot) {
      cameraShot = CAMERA_SHOTS[(CAMERA_SHOTS.indexOf(cameraShot) + 1) % CAMERA_SHOTS.length];
    }
    prevShot = cameraShot;

    const settingDesc = `${found.literalConcept || ""} ${found.settingAndMood || ""} ${found.focalSubject || ""}`;
    const isIndoorOrArchitectural =
      /\b(mihrab|indoor|interior|study|desk|table|lectern|hourglass|mushaf|scroll|qalam|candle|sanctuary|arch|colonnade|courtyard|arcade|scale|justice|heart|vessel|mosque|hall|room|chest|sadaqah|charity|fountain|shadirvan)\b/i.test(
        settingDesc,
      ) && !/\b(desert|dune|mountain|cliff|olive tree|forest|sea|ocean|boat|valley|meadow|hill|ridge)\b/i.test(settingDesc);

    const allowedForegrounds: readonly (SabrLiveForegroundKind | "bokeh_only")[] = isIndoorOrArchitectural
      ? ["mist_veil", "arch_frame", "colonnade_pillars", "bokeh_only"]
      : FOREGROUND_FRAMINGS;

    let foregroundFraming: SabrLiveForegroundKind | "bokeh_only" = allowedForegrounds.includes(
      found.foregroundFraming,
    )
      ? found.foregroundFraming
      : allowedForegrounds[(idx * 2 + videoNonce) % allowedForegrounds.length];
    if (foregroundFraming === prevFg) {
      foregroundFraming =
        allowedForegrounds[
          (allowedForegrounds.indexOf(foregroundFraming) + 1) % allowedForegrounds.length
        ];
    }
    prevFg = foregroundFraming;

    const garmentColor: Sabr2DGarmentColor = GARMENT_COLORS.includes(found.garmentColor)
      ? found.garmentColor
      : GARMENT_COLORS[(idx + videoNonce) % GARMENT_COLORS.length];

    return {
      beatIndex: b.beatIndex,
      literalConcept: String(found.literalConcept || `Atmospheric 2.5D symbolic scene illustrating: ${b.spokenText}`).slice(0, 260),
      settingAndMood: String(found.settingAndMood || aestheticArc).slice(0, 180),
      focalSubject: String(found.focalSubject || `Living light and architecture beat ${b.beatIndex + 1}`).slice(0, 140),
      customDrawnElement: String(found.customDrawnElement || "Glowing rising geometric light ribbons and layered silhouettes").slice(0, 180),
      motionArc: String(found.motionArc || "0->0.5 gradual 2.5D camera push-in and light buildup, 0.5->1.0 smooth focal animation climax and rising motes").slice(0, 220),
      cameraShot,
      foregroundFraming,
      garmentColor,
      skyColors: [rawColors[0], rawColors[1], rawColors[2], rawColors[3]],
      usesActor: allowActor && found.usesActor === true,
    };
  });
}

function buildCoderSystemPrompt(qaRepairFeedback?: string): string {
  const feedbackBanner = qaRepairFeedback
    ? `\nURGENT POST-RENDER QA / SALAFI INSPECTOR FEEDBACK TO OBEY ON EVERY BEAT:\n${qaRepairFeedback}\n`
    : "";
  return `You are a Master 2.5D 60fps Canvas Graphic-Novel Cinema Animator (@sabr.stories4 style) for Salafi Islamic 9:16 vertical videos.
${feedbackBanner}
TASK:
For each beat blueprint below, write clean, self-contained, 38–78 line JavaScript Canvas 2D animation code that renders a 100% LIVE, NON-RECORDED, multi-plane 2.5D 60fps graphic-novel scene literally illustrating the spoken Bulgarian sentence!

${SABR_LIVE_API_PROMPT_REFERENCE}

MANDATORY 4-PLANE 2.5D STUDIO COMPOSITION PATTERN (ZERO PRE-RECORDED ACTIONS!):
1. PLANE 1 — MULTI-ANGLE CAMERA & SKY (TOP OF CODE):
   - Call \`api.camera(zoom, panX, panY, rotDeg)\` ONCE at the top matching the blueprint's \`Camera Shot\` so consecutive beats look like real multi-camera film cuts:
     * \`wide_establishing\`: \`zoom = api.lerp(0.97, 1.06, api.easeInOut(p))\`
     * \`medium_framed\`: \`zoom = api.lerp(1.18, 1.28, api.easeInOut(p))\`, \`panY = -70\` (frames knee-up character & interactive prop!)
     * \`close_focal\`: \`zoom = api.lerp(1.32, 1.44, api.easeInOut(p))\`, \`panY = -110\` (dramatic close-up on hands/water/coin/qalam/tea/mushaf/hourglass!)
     * \`low_angle_monumental\`: \`zoom = api.lerp(1.05, 1.15, api.easeInOut(p))\`, \`panY = api.lerp(-50, 35, p)\`
     * \`foreground_parallax\`: \`zoom = api.lerp(1.08, 1.16, api.easeInOut(p))\`, \`panX = api.lerp(-45, 45, p)\` (smooth lateral tracking shot!)
   - Immediately call \`api.sky(topHex, midHex, botHex, accentHex, horizonY)\`. Keep \`topHex\` deep/dark so \`y = 0..465\` gives razor-sharp contrast for top white+gold Bulgarian captions!
   - Add \`api.stars(...)\`, \`api.celestial(...)\` (keep moons at \`x <= 155\` or \`x >= 925\` when \`y < 465\`!), and/or \`api.clouds(...)\`.
2. PLANE 2 — DISTANT HORIZON & VOLUMETRIC HAZE:
   - Call \`api.horizon(...)\` and \`api.atmosphereHaze(horizonY, 220, accentHex, 0.20)\` so background melts cinematically into midground! NEVER use \`cliff_ridge\` behind indoor desk/hourglass/mushaf/mihrab scenes — use \`mosque_skyline\`, \`courtyardArcade\`, or soft \`atmosphereHaze\` for interior/courtyard scenes!
3. PLANE 3 — GROUNDED STAGE, MUSEUM SET-PIECE & 100% LIVE KINEMATIC ACTING (\`y = 520..1620\`):
   - Anchor the lower frame with \`api.ground(yTop, ...)\` (\`yTop = 1240..1460\`).
   - Use the dedicated studio set-pieces (\`api.fountain\`, \`api.courtyardArcade\`, \`api.mihrab\`, \`api.minaret\`, \`api.lecternTable\`, \`api.qalamScroll\`, \`api.oliveTree\`, \`api.bridge\`, \`api.pathway\`, \`api.tent\`, or a single \`api.arch\`). Ground table props on \`topY = baseY - height - 12\`.
   - Code at least ONE bespoke speech-specific animated detail using \`api.inkShape(...)\` or smooth gradient Bezier paths for \`customDrawnElement\`. NEVER outline light beams, glows, fog, or shadows!
   - 100% LIVE UNRECORDED CHARACTER CHOREOGRAPHY (\`api.poseActor\`):
     * When \`usesActor=TRUE\` (and \`allowActor=TRUE\`), DO NOT rely on canned presets — choreograph the faceless believer LIVE for this exact sentence using \`const rig = api.poseActor(x, floorY, scale, livePose, opts)\`!
     * ACTIVE 60FPS MOTION MANDATE: NEVER leave an actor frozen in a single static pose! Smoothly animate \`torsoLean\`, \`headTilt\`, \`frontHand\`, and/or \`backHand\` over BOTH \`p\` (clear Start -> Mid -> End gesture arc, e.g. scooping water into hands, lowering a golden coin into the sadaqah chest, writing fluid strokes with qalam, raising both hands smoothly to chest-level du'a, stepping forward) AND \`Math.sin(t * 2.6)\` micro-life!
     * PROP CLEARANCE RULE: NEVER place an actor's feet on top of a fountain rim, table leg, or chest! \`api.fountain(fx, fy, s)\` has outer basin radius \`204 * s\`, so place a washing actor cleanly beside it at \`x = fx - 245 * s\` (or \`fx + 245 * s\`) with \`torsoLean: 0.22..0.34\` reaching comfortably toward the upper basin water stream!
     * For walking across the scene, set \`locomotion: "walk", walk: { startX: 280, endX: 690, stepHz: 1.85 }\` — the rig automatically locks 0.000px zero-slip 2-bone IK foot-planting in a full flowing thobe while your live \`frontHand\`/\`backHand\`/\`torsoLean\`/\`headTilt\` expressions animate the upper body!
     * Check \`if (rig)\` and draw bespoke live interactive props (water drops, golden charity coin, warm tea glass, reed qalam, lantern, olive sapling, key, traveler's staff, scroll) attached directly to \`rig.frontHand.x, rig.frontHand.y\` — NEVER touching \`rig.head.x, rig.head.y\` so the faceless head stays 100% blank!
     * You may call \`api.poseActor\` TWICE for two interacting Muslim brothers (e.g. standing brother gently placing \`frontHand: { worldX: seated.shoulder.x, worldY: seated.shoulder.y }\`)!
     * HAND RULES: total arm length is ~122px (shoulder dy=0, chest dy=+25..+45, hip/resting side dy=+95..+110). Keep hands at chest/waist height — NEVER above the head or cramped directly over the chin/face (keep du'a hands cleanly forward at \`dx: 48..66, dy: 8..22\`). When one hand holds a prop (staff, lantern, scroll, cup) and the other arm is resting at the side, OMIT \`backHand\` completely (do NOT pass behind-back coordinates like \`{ dx: -15, dy: 30 }\` which fold the elbow backwards!). Arm reach is ~120px, so when two brothers exchange/hold an object they MUST stand close (centres ~220-260px apart), pick ONE object point (objX/objY at chest height) and aim BOTH hands with \`worldX/worldY\` at the LEFT/RIGHT edges of the object, drawing the prop at exactly that point — the object must NEVER float apart from the hands! While walking let the free arm swing naturally (do NOT override both hands with rigid 90° forward arms).
     * For Sunnah Salah pillars ONLY, set \`locomotion\` to \`"salah_qiyam"\`, \`"salah_ruku"\`, \`"salah_sujood"\`, or \`"salah_jalsah"\` so authentic Bukhari 822 Salah fiqh is preserved!
4. PLANE 4 — CLOSE 2.5D FOREGROUND FRAMING, PARTICLES & KALIMA-SYNC PULSE:
   - Finish with \`api.foreground(...)\` (unless \`bokeh_only\`; NEVER use \`olive_branches\` on indoor/architectural scenes!), \`api.particles(...)\`, and \`api.bokeh(...)\`, using \`api.pulse\` subtly to breathe warm highlights in sync with spoken words!
   - STUDIO CINEMA CRAFT STANDARDS:
     * MOTIVATED LIGHTING & RIM CONTRAST: Every focal prop or architecture MUST connect to a clear light source (\`api.celestial\`, \`api.lightShafts\`, \`api.hangingLantern\`, \`api.candle\`, or \`api.glow\`) with \`rimHex\` edge highlights and zero flat unshaded polygons!
     * GROUNDED WEIGHT: Every custom floor/table prop drawn via \`api.inkShape\` MUST include a soft translucent dark contact shadow ellipse directly underneath it!
     * SMOOTH C1 EASING & ANTICIPATION: Always drive camera and focal motion with \`api.easeInOut(p)\`, \`api.easeOut(p)\`, or \`api.smoothstep(...)\` — never stiff robotic linear jumps!
5. STRICT SALAFI HALAL & SANDBOX SAFETY (AUDITED LIVE BY SALAFI INSPECTOR — INSTANT REJECTION IF VIOLATED!):
   - If \`allowActor=FALSE\` -> NEVER call \`api.poseActor(...)\` or \`api.actor(...)\`!
   - NEVER hand-draw human heads or bodies with \`api.inkShape\`/\`ctx.arc\`!
   - NEVER draw or name: tasbih/prayer beads/misbaha, Aladdin/genie oil lamps, faces/eyes/eyebrows/nose/mouth/ears/fingers, women/girls, animals/birds, musical instruments/notes, evil-eye/nazar/amulets/skulls/crosses!
   - NEVER draw any dark strokes over \`rig.head\`!
   - NEVER call \`ctx.fillText\`, \`ctx.strokeText\`, or \`Math.random()\`! Declare all variables with \`const\`/\`let\`.

Return ONLY valid JSON:
{
  "scenes": [
    {
      "beatIndex": 0,
      "code": "const z = api.lerp(1.0, 1.10, api.easeInOut(p));\\napi.camera(z, api.lerp(-18, 18, p), 0, 0);\\n..."
    }
  ]
}`;
}

/**
 * Generates a 100% guaranteed-halal, pure-inanimate (0 humans, 0 forbidden symbols)
 * live 60fps procedural Canvas 2D JS scene if any beat still fails after all AI repair rounds.
 * Ensures 100% live rendering (`liveCodedCount === totalBeats`) and `finalHaramCount === 0`.
 */
export function buildGuaranteedHalalLiveFallbackCode(
  beat: Sabr2DBeatPlan,
  bp: SabrLiveBeatBlueprint | undefined,
  seed: number,
): string {
  const sky = bp?.skyColors || ["#0D182C", "#1E3A5A", "#3A5A78", "#F4C96A"];
  const variant = Math.abs(seed + beat.beatIndex * 7) % 6;
  const panDir = beat.beatIndex % 2 === 0 ? 1 : -1;

  switch (variant) {
    case 0:
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(0.99, 1.09, u), api.lerp(${-24 * panDir}, ${24 * panDir}, u), Math.sin(t * 0.9) * 4, Math.sin(t * 0.65) * 0.003);
api.sky("${sky[0]}", "${sky[1]}", "${sky[2]}", "${sky[3]}", 1310);
api.stars(54, ${beat.beatIndex + 3}, 940, 0.85);
api.celestial("crescent", ${panDir > 0 ? 945 : 135}, 310, 44, 0.95);
api.horizon("mosque_skyline", 1240, "#102038", "${sky[3]}", ${beat.beatIndex + 5});
api.atmosphereHaze(1260, 210, "${sky[3]}", 0.22);
api.ground(1290, "#13243B", "${sky[3]}", "marble_tiles", 0.75);
api.courtyardArcade(1295, 4, "#1A2E4A", "${sky[3]}", "#FFE29A");
api.lightShafts(540, 320, 520, 1120, 4, "#FFE29A", 0.20 + api.pulse * 0.08);
api.foreground("arch_frame", "#080E1A", "${sky[3]}");
api.particles("rising_motes", 30, "#FFE29A", 520, 1620);
api.bokeh(8, "#FFE29A", 0.16);
`.trim();
    case 1:
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.16, 1.28, u), api.lerp(${22 * panDir}, ${-22 * panDir}, u), -65 + Math.sin(t * 0.85) * 4, Math.sin(t * 0.6) * 0.003);
api.sky("${sky[0]}", "${sky[1]}", "${sky[2]}", "${sky[3]}", 1340);
api.clouds(5, 640, 24, "#243B55", "${sky[3]}", 0.55);
api.horizon("hills", 1260, "#162C38", "${sky[3]}", ${beat.beatIndex + 11});
api.atmosphereHaze(1280, 200, "${sky[3]}", 0.20);
api.ground(1320, "#18313A", "${sky[3]}", "stone_courtyard", 0.8);
api.fountain(540, 1470, 1.12, 0.75 + 0.25 * u);
api.oliveTree(175, 1340, 410, 1.1, u);
api.foreground("olive_branches", "#091418", "${sky[3]}");
api.particles("golden_sparks", 28, "#FFE4A0", 540, 1580);
`.trim();
    case 2:
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.24, 1.36, u), api.lerp(-18, 18, u), -85 + Math.sin(t * 0.8) * 3.5, Math.sin(t * 0.55) * 0.0025);
api.sky("${sky[0]}", "${sky[1]}", "${sky[2]}", "${sky[3]}", 1330);
api.stars(48, ${beat.beatIndex + 19}, 920, 0.82);
api.horizon("dunes", 1250, "#1D2840", "${sky[3]}", ${beat.beatIndex + 7});
api.ground(1300, "#1A2438", "${sky[3]}", "marble_tiles", 0.7);
api.lecternTable(540, 1520, 470, 190, "#4B301E");
api.mushaf(540, 1160, 1.04, api.smoothstep(p * 1.15), u * 1.6, false);
api.candle(710, 1252, 0.95, t * 3.2);
api.lightShafts(540, 340, 460, 1060, 3, "#FFE6A3", 0.22 + api.pulse * 0.08);
api.foreground("colonnade_pillars", "#090F1C", "${sky[3]}");
api.particles("rising_motes", 28, "#FFE6A3", 500, 1560);
`.trim();
    case 3:
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.02, 1.13, u), api.lerp(${-30 * panDir}, ${30 * panDir}, u), -20 + Math.sin(t * 0.9) * 4, Math.sin(t * 0.65) * 0.003);
api.sky("${sky[0]}", "${sky[1]}", "${sky[2]}", "${sky[3]}", 1280);
api.clouds(6, 610, 28, "#293F59", "${sky[3]}", 0.6);
api.horizon("mountains", 1210, "#182942", "${sky[3]}", ${beat.beatIndex + 23});
api.atmosphereHaze(1230, 220, "${sky[3]}", 0.24);
api.ground(1260, "#1B2E3E", "${sky[3]}", "mountain_path", 0.75);
api.pathway(540, 540, 1780, 1260, 390, 66, "#D7B46A", 0.45 + 0.45 * u);
api.oliveTree(870, 1290, 390, 1.25, u);
api.foreground("cliff_silhouette", "#0A101B", "${sky[3]}");
api.particles("wind_leaves", 24, "#F5D27E", 540, 1580);
`.trim();
    case 4:
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.04, 1.14, u), api.lerp(24, -24, u), Math.sin(t * 0.95) * 4.5, Math.sin(t * 0.7) * 0.003);
api.sky("${sky[0]}", "${sky[1]}", "${sky[2]}", "${sky[3]}", 1260);
api.celestial("dawn_sun", 540, 1180 - u * 70, 110, 0.85);
api.horizon("sea_waves", 1240, "#13324C", "${sky[3]}", ${beat.beatIndex + 31});
api.ground(1280, "#0F2940", "${sky[3]}", "water_mirror", 0.85);
api.boat(api.lerp(360, 640, u), 1330, 1.08, t * 2.1, 0.65 + 0.3 * u);
api.lightShafts(540, 420, 620, 1050, 4, "#FFE094", 0.18 + api.pulse * 0.07);
api.foreground("mist_veil", "#0C1828", "${sky[3]}");
api.particles("rising_motes", 26, "#FFE094", 540, 1620);
`.trim();
    default:
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.14, 1.26, u), api.lerp(-20, 20, u), -55 + Math.sin(t * 0.85) * 4, Math.sin(t * 0.6) * 0.0025);
api.sky("${sky[0]}", "${sky[1]}", "${sky[2]}", "${sky[3]}", 1310);
api.stars(60, ${beat.beatIndex + 41}, 960, 0.88);
api.horizon("cypress_garden", 1250, "#132928", "${sky[3]}", ${beat.beatIndex + 17});
api.ground(1290, "#152D2B", "${sky[3]}", "cracked_earth", u);
api.seedToSprout(540, 1450, 1.25, u);
api.rain(0.35 * (1 - u * 0.6), 0.14, "#BFDFFF");
api.foreground("desert_rocks", "#0A1416", "${sky[3]}");
api.particles("golden_sparks", 30, "#FFE59E", 560, 1600);
`.trim();
  }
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
        `allowActor: ${allowActor ? "TRUE" : "FALSE (FORBIDDEN: ZERO api.poseActor / api.actor CALLS!)"}`,
        `usesActor: ${allowActor && bp.usesActor ? `TRUE (use api.poseActor with live 2-bone IK choreography, garmentColor="${bp.garmentColor}")` : "FALSE"}`,
        `Camera Shot: ${bp.cameraShot}`,
        `2.5D Foreground Framing: ${bp.foregroundFraming}`,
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
        content: `Video: "${titleText}"\n\nWrite unique, 100% LIVE (zero pre-recorded actions!), 4-plane 2.5D 60fps Canvas 2D JavaScript animation code for these ${batch.length} beats:\n\n${spec}`,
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

  const sceneByBeatIndex = new Map<number, any>();
  for (const s of scenes) {
    const idx = Number(s?.beatIndex);
    if (Number.isFinite(idx) && !sceneByBeatIndex.has(idx)) {
      sceneByBeatIndex.set(idx, s);
    }
  }
  const allUnindexed = scenes.length === batch.length && sceneByBeatIndex.size === 0;

  const out = new Map<number, string>();
  for (let i = 0; i < batch.length; i++) {
    const targetIdx = batch[i].beat.beatIndex;
    const item = sceneByBeatIndex.get(targetIdx) ?? (allUnindexed ? scenes[i] : undefined);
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
    qaRepairFeedback,
    customVisionInspector,
    customInitialCodeByBeat,
    customRepairCoder,
    onProgress,
  } = params;

  const maxRounds = Math.max(2, Math.min(6, params.maxSalafiRepairRounds ?? 4));
  const videoNonce = params.videoNonce ?? crypto.randomInt(100_000, 999_999_999);
  const aestheticArc = AESTHETIC_ARCS[videoNonce % AESTHETIC_ARCS.length];
  const beats = plan.beats || [];
  const beatByIndex = new Map(beats.map((b) => [b.beatIndex, b]));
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

  onProgress?.(8);

  // Stage A: Full-script non-repeating visual blueprints
  let uniquenessAvoidBlock = "";
  try {
    const { buildUniquenessConstraints, readCreativeGenomeLedger } = await import(
      "./creative-genome-ledger"
    );
    const ledger = await readCreativeGenomeLedger("dawah");
    uniquenessAvoidBlock = buildUniquenessConstraints(ledger, `sabr_live_${videoNonce}`).promptAvoidBlockBg;
  } catch {
    // Offline / test environment fallback
  }

  let blueprints: SabrLiveBeatBlueprint[];
  if (customInitialCodeByBeat) {
    blueprints = beats.map((b, idx) => ({
      beatIndex: b.beatIndex,
      literalConcept: `Live scene for beat #${b.beatIndex}`,
      settingAndMood: aestheticArc,
      focalSubject: `Live subject #${b.beatIndex}`,
      customDrawnElement: "Live custom detail",
      motionArc: "Continuous 60fps progression",
      cameraShot: CAMERA_SHOTS[idx % CAMERA_SHOTS.length],
      foregroundFraming: FOREGROUND_FRAMINGS[idx % FOREGROUND_FRAMINGS.length],
      garmentColor: GARMENT_COLORS[idx % GARMENT_COLORS.length],
      skyColors: ["#12182B", "#263D5A", "#46617D", "#F4C968"],
      usesActor: allowActorByBeat.get(b.beatIndex) === true,
    }));
  } else {
    blueprints = await planLiveBeatBlueprints({
      beats,
      allowActorByBeat,
      titleText,
      scriptureReference,
      videoNonce,
      aestheticArc,
      uniquenessAvoidBlock,
    });
  }
  const bpByBeat = new Map(blueprints.map((bp) => [bp.beatIndex, bp]));
  onProgress?.(26);

  // Stage B: Initial Parallel 60fps Live Scene Coding
  const systemPrompt = buildCoderSystemPrompt(qaRepairFeedback);
  const candidateCodeByBeat = new Map<number, string>();

  if (customInitialCodeByBeat) {
    for (const [k, v] of customInitialCodeByBeat.entries()) {
      candidateCodeByBeat.set(k, v);
    }
  } else {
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

    let completedBatches = 0;
    await Promise.all(
      batches.map(async (batch) => {
        try {
          const res = await codeLiveBeatBatch({ batch, titleText, systemPrompt });
          for (const [idx, code] of res.entries()) {
            candidateCodeByBeat.set(idx, code);
          }
        } catch (err) {
          console.warn("[sabr-live-codegen] Batch error:", err instanceof Error ? err.message : err);
        } finally {
          completedBatches++;
          onProgress?.(26 + Math.round((completedBatches / Math.max(1, batches.length)) * 34));
        }
      }),
    );
  }

  // Stage C: Closed-Loop Real-Time Salafi Halal Inspector + Auto-Repair & Re-Test Loop
  // Repeats Inspect -> Fix -> Re-Compile -> Re-Render -> Re-Inspect until 0 haram elements remain!
  const compiledScenes = new Map<number, CompiledSabrLiveBeatFn>();
  const verifiedCodeByBeat = new Map<number, string>();
  const verifiedMidRgbByBeat = new Map<number, Uint8Array>();
  const visionCertifiedBeats = new Set<number>();
  const roundsUsedByBeat = new Map<number, number>();
  const repairedBeatSet = new Set<number>();
  const lastReasonByBeat = new Map<number, string>();

  const roundTelemetries: SalafiInspectorRoundTelemetry[] = [];
  let totalViolationsCaughtAndFixed = 0;
  let pendingBeatIndices = beats.map((b) => b.beatIndex);

  for (let round = 1; round <= maxRounds && pendingBeatIndices.length > 0; round++) {
    const roundViolations: SalafiBeatViolation[] = [];
    const failedForNextRound: Array<{
      beat: Sabr2DBeatPlan;
      bp: SabrLiveBeatBlueprint;
      allowActor: boolean;
      prevCode: string;
      reason: string;
    }> = [];
    const passedDeterministicThisRound: number[] = [];

    for (const beatIdx of pendingBeatIndices) {
      const beat = beatByIndex.get(beatIdx)!;
      const bp = bpByBeat.get(beatIdx)!;
      const allowActor = allowActorByBeat.get(beatIdx) === true;
      const rawCode = candidateCodeByBeat.get(beatIdx) || "";
      roundsUsedByBeat.set(beatIdx, round);

      if (!rawCode) {
        const reason = "AI did not return live Canvas JS code for this beat";
        lastReasonByBeat.set(beatIdx, reason);
        failedForNextRound.push({ beat, bp, allowActor, prevCode: "", reason });
        continue;
      }

      // Layer 1: Deterministic Salafi Aqeedah & Fiqh Code + Text Firewall
      const codeViolations = inspectSalafiCodeAndTextDeterministically({
        mode: "dawah",
        beatIndex: beatIdx,
        code: rawCode,
        spokenText: beat.spokenText,
        allowActor,
      });
      if (codeViolations.length > 0) {
        roundViolations.push(...codeViolations);
        const reason = codeViolations.map((v) => `${v.violationBg} -> ${v.fixInstructionEn}`).join(" | ");
        lastReasonByBeat.set(beatIdx, reason);
        failedForNextRound.push({ beat, bp, allowActor, prevCode: rawCode, reason });
        continue;
      }

      // Sandbox Compilation
      const compiled = await compileSabrLiveCode(rawCode, {
        allowActor,
        allowBirthTopic,
        beatSeed: videoNonce + beatIdx * 997 + (round - 1) * 31,
      });
      if (!compiled.fn || !compiled.safeCode) {
        const reason = compiled.reason || "Compilation or Salafi sanitization failed";
        roundViolations.push({
          beatIndex: beatIdx,
          haramCategory: reason.startsWith("forbidden_")
            ? "shirk_magic_or_non_islamic"
            : "visual_or_motion_defect",
          isHaram: reason.startsWith("forbidden_"),
          source: "code_firewall",
          violationBg: `Кодът бе блокиран от Салафи/VM защитата (${reason}).`,
          fixInstructionEn: `Fix sanitizer/compile error (${reason}). Obey all Salafi rules and declare clean JS variables.`,
        });
        lastReasonByBeat.set(beatIdx, reason);
        failedForNextRound.push({ beat, bp, allowActor, prevCode: rawCode, reason });
        continue;
      }

      // Layer 2: 5-Keyframe + 60fps Micro-Step + 3-Beat Anti-Repetition + Pixel Face-Blankness Guard
      const neighborRgbs: Uint8Array[] = [];
      for (let back = 3; back >= 1; back--) {
        const prevRgb = verifiedMidRgbByBeat.get(beatIdx - back);
        if (prevRgb) neighborRgbs.push(prevRgb);
      }
      const check = await verifySabrLiveBeatFn(compiled.fn, beat, { recentMidRgbs: neighborRgbs });
      if (!check.ok) {
        if (check.salafiViolation) {
          roundViolations.push(check.salafiViolation);
        } else {
          roundViolations.push({
            beatIndex: beatIdx,
            haramCategory: "visual_or_motion_defect",
            isHaram: false,
            source: "motion_verifier",
            violationBg: check.reason || "Недостатъчно движение или контраст при 60fps проверка.",
            fixInstructionEn: check.reason || "Ensure smooth 60fps motion and layered 2.5D depth.",
          });
        }
        const reason = check.reason || "Visual/motion verification failed";
        lastReasonByBeat.set(beatIdx, reason);
        failedForNextRound.push({ beat, bp, allowActor, prevCode: rawCode, reason });
        continue;
      }

      // Tentatively store deterministic pass before Layer 3 Vision Salafi Inspection
      compiledScenes.set(beatIdx, compiled.fn);
      verifiedCodeByBeat.set(beatIdx, compiled.safeCode);
      if (check.midRgb) verifiedMidRgbByBeat.set(beatIdx, check.midRgb);
      passedDeterministicThisRound.push(beatIdx);
    }

    // Layer 3: Independent Gemini Vision Salafi Fiqh Keyframe Inspection on rendered pixels!
    let visionChecked = false;
    let visionSummaryBg: string | undefined;
    const beatsForVision = passedDeterministicThisRound
      .filter((idx) => !visionCertifiedBeats.has(idx))
      .map((idx) => {
        const beat = beatByIndex.get(idx)!;
        const fn = compiledScenes.get(idx)!;
        const dur = Math.max(1.2, beat.endSec - beat.startSec);
        return {
          beatIndex: idx,
          spokenText: beat.spokenText,
          allowActor: allowActorByBeat.get(idx) === true,
          code: verifiedCodeByBeat.get(idx) || "",
          renderAtProgress: (ctx: any, pProbe: number) => {
            fn(ctx, pProbe, beat.startSec + pProbe * dur, 0.55, beat, 0.45);
          },
        };
      });

    if (beatsForVision.length > 0) {
      const visionRes = await inspectRenderedBeatsWithSalafiVision({
        mode: "dawah",
        round,
        beats: beatsForVision,
        customInspector: customVisionInspector,
      });
      visionChecked = visionRes.checked;
      visionSummaryBg = visionRes.summaryBg;

      const flaggedByVision = new Map<number, SalafiBeatViolation[]>();
      for (const v of visionRes.violations) {
        const list = flaggedByVision.get(v.beatIndex) || [];
        list.push(v);
        flaggedByVision.set(v.beatIndex, list);
        roundViolations.push(v);
      }

      for (const bVis of beatsForVision) {
        const vList = flaggedByVision.get(bVis.beatIndex);
        if (vList && vList.length > 0) {
          // Immediately revoke tentative scene so a Vision-flagged haram frame NEVER survives!
          const prevCode = verifiedCodeByBeat.get(bVis.beatIndex) || "";
          compiledScenes.delete(bVis.beatIndex);
          verifiedCodeByBeat.delete(bVis.beatIndex);
          verifiedMidRgbByBeat.delete(bVis.beatIndex);
          const reason = vList
            .map((v) => `[Salafi Vision Inspector: ${v.haramCategory}] ${v.violationBg} -> ${v.fixInstructionEn}`)
            .join(" | ");
          lastReasonByBeat.set(bVis.beatIndex, reason);
          failedForNextRound.push({
            beat: beatByIndex.get(bVis.beatIndex)!,
            bp: bpByBeat.get(bVis.beatIndex)!,
            allowActor: allowActorByBeat.get(bVis.beatIndex) === true,
            prevCode,
            reason,
          });
        } else {
          visionCertifiedBeats.add(bVis.beatIndex);
          lastReasonByBeat.delete(bVis.beatIndex);
          if (round > 1) repairedBeatSet.add(bVis.beatIndex);
        }
      }
    }

    roundTelemetries.push({
      round,
      inspectedBeats: [...pendingBeatIndices],
      violationsFound: roundViolations,
      visionChecked,
      visionSummaryBg,
    });

    onProgress?.(Math.min(94, 62 + Math.round((round / maxRounds) * 30)));

    if (failedForNextRound.length === 0) {
      console.log(
        `🛡️ [Салафи Халал Инспектор] Кръг #${round}: 100% ЧИСТО (0 харам елемента във всички ${beats.length} живи сцени)!`,
      );
      pendingBeatIndices = [];
      break;
    }

    totalViolationsCaughtAndFixed += roundViolations.length;

    if (round >= maxRounds) {
      pendingBeatIndices = failedForNextRound.map((f) => f.beat.beatIndex);
      break;
    }

    console.log(
      `🛡️ [Салафи Халал Инспектор — Кръг #${round}/${maxRounds}] Открити ${failedForNextRound.length} сцени за поправка -> автоматично пренаписване и повторен тест: ${failedForNextRound.map((f) => `#${f.beat.beatIndex}(${f.reason.slice(0, 90)})`).join("; ")}`,
    );

    // Parallel AI Repair for ALL flagged beats before looping back to re-compile, re-render & re-inspect!
    if (customRepairCoder) {
      const repMap = await customRepairCoder({
        round,
        items: failedForNextRound.map((f) => ({
          beat: f.beat,
          prevCode: f.prevCode,
          reason: f.reason,
          allowActor: f.allowActor,
        })),
      });
      for (const [idx, newCode] of repMap.entries()) {
        candidateCodeByBeat.set(idx, newCode);
      }
    } else {
      const repairBatches: typeof failedForNextRound[] = [];
      for (let i = 0; i < failedForNextRound.length; i += 4) {
        repairBatches.push(failedForNextRound.slice(i, i + 4));
      }

      await Promise.all(
        repairBatches.map(async (rBatch) => {
          try {
            const repairUser = rBatch
              .map((item) =>
                [
                  `=== SALAFI INSPECTOR REPAIR ROUND #${round} — BEAT #${item.beat.beatIndex} ===`,
                  `EXACT SALAFI / QA VIOLATION TO ELIMINATE: ${item.reason}`,
                  `Spoken BG: "${item.beat.spokenText}"`,
                  `allowActor: ${item.allowActor ? "TRUE" : "FALSE (STRICT ZERO api.poseActor / api.actor CALLS!)"}`,
                  `usesActor: ${item.allowActor && item.bp.usesActor && !/ZERO HUMANS|sacred_unseen/i.test(item.reason) ? `TRUE (use api.poseActor with blank faceless head, garmentColor="${item.bp.garmentColor}")` : "FALSE (use pure inanimate architecture/nature/light!)"}`,
                  `Camera Shot: ${item.bp.cameraShot} | Foreground Framing: ${item.bp.foregroundFraming}`,
                  `Literal Concept: ${item.bp.literalConcept}`,
                  `Sky Palette: ${JSON.stringify(item.bp.skyColors)}`,
                  item.prevCode ? `Rejected code to fix:\n${item.prevCode.slice(0, 1300)}` : "",
                ].join("\n"),
              )
              .join("\n\n");

            const rawRep = await geminiChat(
              "gemini-4-hydrogen",
              [
                { role: "system", content: systemPrompt },
                {
                  role: "user",
                  content: `Eliminate 100% of the Salafi Halal and 60fps motion violations below! Ensure ZERO tasbih/beads, ZERO Aladdin lamps, ZERO faces/eyes/mouth/ears/fingers, ZERO animals/birds/women/music, ZERO actors when allowActor=FALSE, and smooth 4-plane 2.5D 60fps animation:\n\n${repairUser}`,
                },
              ],
              true,
              false,
              { temperature: 0.35, timeoutMs: 55_000, thinkingLevel: "low" },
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
              if (code) {
                candidateCodeByBeat.set(item.beat.beatIndex, code);
              }
            }
          } catch (repErr) {
            console.warn("[sabr-live-codegen] Salafi repair batch error:", repErr instanceof Error ? repErr.message : repErr);
          }
        }),
      );
    }

    pendingBeatIndices = failedForNextRound.map((f) => f.beat.beatIndex);
  }

  // Fail-Closed Pure-Inanimate Live Procedural Guarantee (0 humans, 0 haram, 100% live 60fps JS!)
  const pureInanimateFailSafeBeats: number[] = [];
  for (const beat of beats) {
    if (!compiledScenes.has(beat.beatIndex)) {
      const safeLiveCode = buildGuaranteedHalalLiveFallbackCode(
        beat,
        bpByBeat.get(beat.beatIndex),
        videoNonce,
      );
      const safeDet = inspectSalafiCodeAndTextDeterministically({
        mode: "dawah",
        beatIndex: beat.beatIndex,
        code: safeLiveCode,
        spokenText: beat.spokenText,
        allowActor: false,
      });
      const safeCompiled = await compileSabrLiveCode(safeLiveCode, {
        allowActor: false,
        allowBirthTopic: false,
        beatSeed: videoNonce + beat.beatIndex * 997 + 777,
      });
      if (safeDet.length === 0 && safeCompiled.fn && safeCompiled.safeCode) {
        compiledScenes.set(beat.beatIndex, safeCompiled.fn);
        verifiedCodeByBeat.set(beat.beatIndex, safeCompiled.safeCode);
        pureInanimateFailSafeBeats.push(beat.beatIndex);
        repairedBeatSet.add(beat.beatIndex);
        lastReasonByBeat.delete(beat.beatIndex);
      }
    }
  }

  const diagnostics = beats.map((beat) => ({
    beatIndex: beat.beatIndex,
    ok: compiledScenes.has(beat.beatIndex),
    repaired: repairedBeatSet.has(beat.beatIndex),
    roundsUsed: roundsUsedByBeat.get(beat.beatIndex) || 1,
    reason: lastReasonByBeat.get(beat.beatIndex),
  }));

  const finalHaramCount = beats.filter((b) => !compiledScenes.has(b.beatIndex)).length;
  const salafiReport: SalafiLiveInspectionReport = {
    mode: "dawah",
    certifiedHalal: finalHaramCount === 0,
    finalHaramCount,
    roundsExecuted: roundTelemetries.length,
    totalViolationsCaughtAndFixed,
    pureInanimateFailSafeBeats,
    rounds: roundTelemetries,
    summaryBg:
      finalHaramCount === 0
        ? `Салафи Халал Инспекторът сертифицира 100% чисти живи 60fps сцени (${compiledScenes.size}/${beats.length}, поправени нарушения: ${totalViolationsCaughtAndFixed}, кръгове: ${roundTelemetries.length}, 0 харам елемента).`
        : `Остават ${finalHaramCount} невалидни сцени.`,
  };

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
    repairedCount: repairedBeatSet.size,
    totalBeats: beats.length,
    videoNonce,
    aestheticArc,
    blueprints,
    salafiReport,
    diagnostics,
  };
}
