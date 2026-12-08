/**
 * KIDS-CINEMA PIPELINE — orchestration used by the server render queue, the autopilot and
 * the Create-page storyboard panel.
 *
 *   prepareKidsCinemaPlates()  -> art direction + plates + 2.5D depth layers
 *   finalizeKidsCinemaAssets() -> maps shots onto the real word timings for the renderer
 */
import {
  enforceIntraVideoUniqueness,
  planKidsCinemaShots,
  sanitizeDescription,
  sanitizeElements,
  tokenizeScriptWords,
} from "./scene-art-director";
import {
  buildDepthBandsFromHorizon,
  generateShotPlates,
  resolveShotTimings,
  type PlateProgressEvent,
} from "./cartoon-plate-generator";
import { getCachedPlate, getCachedPlateLayers } from "./generated-asset-cache";
import {
  deriveDefaultAtmosphere,
  deriveDefaultForeground,
} from "./kids-cinema-presets";
import {
  ENVIRONMENT_PROMPTS,
  KEY_ELEMENT_POOLS,
  KIDS_BASE_PALETTES,
  basePaletteKeyFor,
  sanitizePalette,
} from "./kids-cinema-style-bible";
import { computeVariationKey } from "./visual-uniqueness-ledger";
import {
  ALL_KIDS_CINEMA_ATMOSPHERE_KINDS,
  ALL_KIDS_CINEMA_CAMERA_MOVES,
  ALL_KIDS_CINEMA_ENVIRONMENTS,
  ALL_KIDS_CINEMA_FOREGROUND_KINDS,
  ALL_KIDS_CINEMA_LIGHTING_RECIPES,
  ALL_KIDS_CINEMA_STYLE_MODES,
  ALL_KIDS_CINEMA_TIMES_OF_DAY,
  ALL_KIDS_CINEMA_TRANSITIONS,
  ALL_KIDS_CINEMA_WEATHERS,
  clampShotControls,
  type KidsCinemaAtmosphereKind,
  type KidsCinemaCameraMove,
  type KidsCinemaCharacterMode,
  type KidsCinemaEnvironment,
  type KidsCinemaForegroundKind,
  type KidsCinemaLightingRecipe,
  type KidsCinemaPlateLayout,
  type KidsCinemaPlateRecord,
  type KidsCinemaRenderAssets,
  type KidsCinemaShotPlan,
  type KidsCinemaShotSpec,
  type KidsCinemaShotType,
  type KidsCinemaStyleMode,
  type KidsCinemaTimeOfDay,
  type KidsCinemaTransition,
  type KidsCinemaWeather,
} from "./kids-cinema-types";

const SHOT_TYPES: readonly KidsCinemaShotType[] = ["establishing", "medium", "detail"];

export interface PrepareKidsCinemaInput {
  jobId?: string;
  title?: string;
  script: string;
  styleMode?: string;
  characterMode?: string;
  durationSec?: number;
  /** Re-use a plan approved in the storyboard panel (or from a previous render of the same job). */
  existingPlan?: KidsCinemaShotPlan | null;
  lockedPlates?: KidsCinemaPlateRecord[] | null;
  allowAi?: boolean;
  budgetMs?: number;
  onProgress?: (e: PlateProgressEvent) => void;
}

export interface PreparedKidsCinema {
  plan: KidsCinemaShotPlan;
  plates: KidsCinemaPlateRecord[];
}

function pickValidEnum<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

export function normalizeStyleMode(v: unknown): KidsCinemaStyleMode {
  return pickValidEnum(v, ALL_KIDS_CINEMA_STYLE_MODES, "stylized_3d_pixar");
}

export function normalizeCharacterMode(v: unknown): KidsCinemaCharacterMode {
  if (v === "shaykh_3d_halal") return "shaykh_3d_halal";
  return v === "faceless_silhouettes" ? "faceless_silhouettes" : "none";
}

export function isValidShotPlan(p: unknown): p is KidsCinemaShotPlan {
  const plan = p as KidsCinemaShotPlan;
  return Boolean(
    plan &&
      plan.version === "kids_cinema_1" &&
      Array.isArray(plan.shots) &&
      plan.shots.length > 0 &&
      Number.isFinite(plan.seed),
  );
}

export async function prepareKidsCinemaPlates(
  input: PrepareKidsCinemaInput,
): Promise<PreparedKidsCinema> {
  const styleMode = normalizeStyleMode(input.styleMode ?? input.existingPlan?.styleMode);
  const characterMode = normalizeCharacterMode(
    input.characterMode ?? input.existingPlan?.characterMode,
  );
  // A plan made for a different text (e.g. 1-Click re-translated the script) is discarded,
  // together with its locked plates, so shots never illustrate the wrong words.
  const scriptWords = tokenizeScriptWords(input.script || input.title || "").length;
  const planMatchesScript =
    isValidShotPlan(input.existingPlan) &&
    Math.abs(input.existingPlan.totalWords - scriptWords) <= Math.max(3, scriptWords * 0.15);
  const plan: KidsCinemaShotPlan = planMatchesScript
    ? sanitizeIncomingPlan({
        ...(input.existingPlan as KidsCinemaShotPlan),
        styleMode,
        characterMode,
      })
    : await planKidsCinemaShots({
        title: input.title,
        script: input.script,
        styleMode,
        characterMode,
        durationSec: input.durationSec,
      });
  const lockedPlates = planMatchesScript ? await resolveLockedPlates(input.lockedPlates) : [];
  const plates = await generateShotPlates({
    plan,
    jobId: input.jobId,
    lockedPlates,
    allowAi: input.allowAi,
    budgetMs: input.budgetMs,
    onProgress: input.onProgress,
  });
  return { plan, plates };
}

export function finalizeKidsCinemaAssets(params: {
  prepared: PreparedKidsCinema;
  totalDurationSec: number;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  leadInSec?: number;
}): KidsCinemaRenderAssets {
  return {
    plan: params.prepared.plan,
    shots: resolveShotTimings({
      plan: params.prepared.plan,
      plates: params.prepared.plates,
      totalDurationSec: params.totalDurationSec,
      wordTimings: params.wordTimings,
      leadInSec: params.leadInSec,
    }),
  };
}

/**
 * Client-supplied plates are trusted ONLY by content-addressed cache key: the file path and
 * multi-plane depth layers are always re-resolved server-side (never read an arbitrary browser path).
 */
export async function resolveLockedPlates(input: unknown): Promise<KidsCinemaPlateRecord[]> {
  if (!Array.isArray(input)) return [];
  const out: KidsCinemaPlateRecord[] = [];
  for (const raw of input.slice(0, 18)) {
    const r = raw as { cacheKey?: unknown; shotIndex?: unknown } | null;
    const key = String(r?.cacheKey || "");
    const shotIndex = Number(r?.shotIndex);
    if (
      !/^[a-f0-9]{64}$/i.test(key) ||
      !Number.isInteger(shotIndex) ||
      shotIndex < 0 ||
      shotIndex > 17
    ) {
      continue;
    }
    const cached = await getCachedPlate(key);
    if (!cached) continue;
    const layers = await getCachedPlateLayers(key);
    const rawLayout = cached.meta.layout as KidsCinemaPlateLayout | undefined;
    const hy01 = Number.isFinite(rawLayout?.horizonY01) ? rawLayout!.horizonY01 : 0.62;
    const sky01 = Number.isFinite(rawLayout?.skyBottom01) ? rawLayout!.skyBottom01 : 0.4;
    const layout: KidsCinemaPlateLayout = {
      horizonY01: hy01,
      skyBottom01: sky01,
      lights: Array.isArray(rawLayout?.lights) ? rawLayout!.lights : [],
      hasMoon: Boolean(rawLayout?.hasMoon),
      ...(rawLayout?.moon ? { moon: rawLayout.moon } : {}),
      depthBands:
        Array.isArray(rawLayout?.depthBands) && rawLayout!.depthBands.length > 0
          ? rawLayout!.depthBands
          : buildDepthBandsFromHorizon(hy01, sky01),
    };
    out.push({
      shotIndex,
      cacheKey: key,
      filePath: cached.filePath,
      source: "locked",
      layout,
      model: cached.meta.model,
      pHash: cached.meta.pHash,
      locked: true,
      ...(layers.length ? { layers } : {}),
    });
  }
  return out;
}

/** Re-validates a plan that came from the client / job JSON (enums, controls, atmosphere, uniqueness). */
export function sanitizeIncomingPlan(plan: KidsCinemaShotPlan): KidsCinemaShotPlan {
  const seed = Math.floor(Math.abs(Number(plan.seed) || 1)) >>> 0;
  const styleMode = normalizeStyleMode(plan.styleMode);
  const characterMode = normalizeCharacterMode(plan.characterMode);

  const requestedVarKeys: string[] = [];

  const preSanitized: KidsCinemaShotSpec[] = (Array.isArray(plan.shots) ? plan.shots : [])
    .slice(0, 18)
    .map((s, i) => {
      const environment: KidsCinemaEnvironment = pickValidEnum(
        s.environment,
        ALL_KIDS_CINEMA_ENVIRONMENTS,
        "old_town",
      );
      const timeOfDay: KidsCinemaTimeOfDay = pickValidEnum(
        s.timeOfDay,
        ALL_KIDS_CINEMA_TIMES_OF_DAY,
        "night",
      );
      const weather: KidsCinemaWeather = pickValidEnum(
        s.weather,
        ALL_KIDS_CINEMA_WEATHERS,
        "clear",
      );
      const shotType: KidsCinemaShotType = pickValidEnum(s.shotType, SHOT_TYPES, "medium");
      const camera: KidsCinemaCameraMove = pickValidEnum(
        s.camera,
        ALL_KIDS_CINEMA_CAMERA_MOVES,
        "push_in",
      );
      const transitionIn: KidsCinemaTransition = pickValidEnum(
        s.transitionIn,
        ALL_KIDS_CINEMA_TRANSITIONS,
        i === 0 ? "dissolve" : "dissolve",
      );
      const lighting: KidsCinemaLightingRecipe = pickValidEnum(
        s.lighting,
        ALL_KIDS_CINEMA_LIGHTING_RECIPES,
        "lantern_glow",
      );

      const fallbackPalette =
        KIDS_BASE_PALETTES[basePaletteKeyFor(timeOfDay, environment)] ||
        KIDS_BASE_PALETTES.tahajjud_night;

      const validAtmosphere: KidsCinemaAtmosphereKind[] = Array.isArray(s.atmosphere)
        ? Array.from(
            new Set(
              s.atmosphere.filter((a): a is KidsCinemaAtmosphereKind =>
                (ALL_KIDS_CINEMA_ATMOSPHERE_KINDS as readonly string[]).includes(String(a)),
              ),
            ),
          ).slice(0, 6)
        : [];
      const atmosphere =
        validAtmosphere.length > 0
          ? validAtmosphere
          : deriveDefaultAtmosphere({ environment, timeOfDay, weather, lighting });

      const foreground: KidsCinemaForegroundKind = (
        ALL_KIDS_CINEMA_FOREGROUND_KINDS as readonly string[]
      ).includes(String(s.foreground))
        ? (s.foreground as KidsCinemaForegroundKind)
        : deriveDefaultForeground({ environment, shotType }, seed + i + 1);

      const controls = clampShotControls(s.controls);
      const customVarKey =
        typeof s.variationKey === "string"
          ? s.variationKey.replace(/[^a-zA-Z0-9_\u0400-\u04ff:-]/g, "").slice(0, 140)
          : "";
      requestedVarKeys.push(customVarKey);

      const keyElements = sanitizeElements(s.keyElements, KEY_ELEMENT_POOLS[environment]);
      const subjectAnchor = sanitizeDescription(s.subjectAnchor, `${keyElements[0]} focal point`).slice(
        0,
        200,
      );

      return {
        ...s,
        shotIndex: i,
        wordStart: Math.max(0, Math.floor(Number(s.wordStart) || 0)),
        wordEnd: Math.max(0, Math.floor(Number(s.wordEnd) || 0)),
        text: String(s.text || "").slice(0, 600),
        environment,
        timeOfDay,
        weather,
        shotType,
        camera,
        transitionIn,
        lighting,
        palette: sanitizePalette(s.palette, fallbackPalette),
        keyElements,
        subjectAnchor,
        mood: String(s.mood || "serene")
          .replace(/[^\p{L}\s,'-]/gu, "")
          .slice(0, 80),
        description: sanitizeDescription(s.description, `${ENVIRONMENT_PROMPTS[environment]}`),
        symbolicOnly: Boolean(s.symbolicOnly),
        controls,
        atmosphere,
        foreground,
        variationKey: customVarKey || undefined,
      };
    });

  const uniqueShots = enforceIntraVideoUniqueness(preSanitized, seed ^ 0x5bd1e995);

  // Preserve caller-supplied custom variationKeys when the shot was not mutated for collision
  const seenKeys = new Set<string>();
  const finalShots = uniqueShots.map((shot, idx) => {
    const reqKey = requestedVarKeys[idx];
    const unchangedEnv = shot.environment === preSanitized[idx]?.environment;
    if (reqKey && unchangedEnv && !seenKeys.has(reqKey)) {
      seenKeys.add(reqKey);
      return { ...shot, variationKey: reqKey };
    }
    let key = shot.variationKey || computeVariationKey(shot);
    let n = 2;
    while (seenKeys.has(key)) {
      key = `${computeVariationKey(shot)}__v${n++}`;
    }
    seenKeys.add(key);
    return { ...shot, variationKey: key };
  });

  return {
    ...plan,
    version: "kids_cinema_1",
    styleMode,
    characterMode,
    seed,
    totalWords: Math.max(1, Math.floor(Number(plan.totalWords) || 1)),
    shots: finalShots,
  };
}

/** Compact, JSON-safe summary persisted on the job (re-render / QA self-heal / UI). */
export function summarizePreparedForJob(prepared: PreparedKidsCinema) {
  return {
    plan: prepared.plan,
    plates: prepared.plates.map((p) => ({
      shotIndex: p.shotIndex,
      cacheKey: p.cacheKey,
      filePath: p.filePath,
      source: p.source,
      layout: p.layout,
      model: p.model,
      fallbackReason: p.fallbackReason,
      pHash: p.pHash,
      locked: p.locked,
      ...(p.layers && p.layers.length > 0
        ? {
            layers: p.layers.map((l) => ({
              depth: l.depth,
              filePath: l.filePath,
              ...(l.cacheKey ? { cacheKey: l.cacheKey } : {}),
            })),
          }
        : {}),
    })),
  };
}
