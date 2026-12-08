/**
 * SCENE ART DIRECTOR — invents a unique shot list (environments, light, palette, camera,
 * atmosphere, foreground, real-time controls, visual metaphors) for every video from its
 * topic + spoken text.
 *
 * - AI path: one Gemini JSON call (high temperature) fed with an "avoid" list + cooldown
 *   environments from the Visual Uniqueness Ledger so looks never repeat across videos.
 * - Offline path: seeded procedural grammar (random seed per video, persisted) covering all
 *   44 environments, 12 weathers, 14 camera moves, 9 transitions, and 9 lighting recipes.
 * - Zero-Repeat Guarantee: `enforceIntraVideoUniqueness` guarantees ZERO duplicate environments,
 *   ZERO duplicate variationKeys, and ZERO adjacent identical camera/lighting/transitionIn
 *   within a video while rotating away from recently used ledger environments.
 */
import { z } from "zod";
import { geminiChat } from "./gemini";
import { mulberry32 } from "./noor-atmosphere-engine";
import { requiresSymbolicOnlyAction } from "./real-action-animator";
import {
  ALL_KIDS_CINEMA_ATMOSPHERE_KINDS,
  ALL_KIDS_CINEMA_CAMERA_MOVES,
  ALL_KIDS_CINEMA_ENVIRONMENTS,
  ALL_KIDS_CINEMA_FOREGROUND_KINDS,
  ALL_KIDS_CINEMA_LIGHTING_RECIPES,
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
  type KidsCinemaPalette,
  type KidsCinemaShotControls,
  type KidsCinemaShotPlan,
  type KidsCinemaShotSpec,
  type KidsCinemaShotType,
  type KidsCinemaStyleMode,
  type KidsCinemaTimeOfDay,
  type KidsCinemaTransition,
  type KidsCinemaWeather,
} from "./kids-cinema-types";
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
  varyPalette,
} from "./kids-cinema-style-bible";
import {
  SPEC_SIMILARITY_LIMIT,
  buildAvoidList,
  computeVariationKey,
  getRecentEnvironmentCounts,
  maxSimilarityToHistory,
  readLedger,
  shotFingerprint,
  type LedgerState,
} from "./visual-uniqueness-ledger";

const TIMES: KidsCinemaTimeOfDay[] = [...ALL_KIDS_CINEMA_TIMES_OF_DAY];
const WEATHERS: KidsCinemaWeather[] = [...ALL_KIDS_CINEMA_WEATHERS];
const SHOT_TYPES: KidsCinemaShotType[] = ["establishing", "medium", "detail"];
const CAMERAS: KidsCinemaCameraMove[] = [...ALL_KIDS_CINEMA_CAMERA_MOVES];
const TRANSITIONS: KidsCinemaTransition[] = [...ALL_KIDS_CINEMA_TRANSITIONS];
const LIGHTINGS: KidsCinemaLightingRecipe[] = [...ALL_KIDS_CINEMA_LIGHTING_RECIPES];

const SYMBOLIC_LIGHTINGS: readonly KidsCinemaLightingRecipe[] = [
  "divine_beam",
  "noor_orb",
  "safideen_champagne_cone",
  "god_rays_arches",
];

// ---------------------------------------------------------------------------
// Script segmentation
// ---------------------------------------------------------------------------
export function tokenizeScriptWords(script: string): string[] {
  return String(script || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

export interface ScriptChunk {
  wordStart: number;
  wordEnd: number;
  text: string;
}

/**
 * Splits the script into `shotCount` contiguous chunks, preferring sentence boundaries.
 * Word indices refer to `tokenizeScriptWords(script)`.
 */
export function chunkScriptForShots(
  script: string,
  opts?: { targetShotSec?: number; durationSec?: number },
): ScriptChunk[] {
  const words = tokenizeScriptWords(script);
  if (!words.length) return [{ wordStart: 0, wordEnd: 0, text: "" }];
  const durationSec =
    opts?.durationSec && opts.durationSec > 0 ? opts.durationSec : words.length / 2.5;
  const target = Math.max(2.8, Math.min(8, opts?.targetShotSec || 4.1));
  const maxShots = durationSec <= 44 ? 10 : 16;
  const shotCount = Math.max(1, Math.min(maxShots, Math.round(durationSec / target), words.length));
  const perShot = words.length / shotCount;

  // sentence-end and clause-end word indices so every shot cleanly matches a spoken thought
  const sentenceEnds = new Set<number>();
  const clauseEnds = new Set<number>();
  words.forEach((w, i) => {
    if (/[.!?…;:]["»”)]*$/.test(w)) sentenceEnds.add(i);
    else if (/[,—–]["»”)]*$/.test(w)) clauseEnds.add(i);
  });

  const chunks: ScriptChunk[] = [];
  let start = 0;
  for (let s = 0; s < shotCount; s++) {
    if (start >= words.length) break;
    if (s === shotCount - 1) {
      chunks.push({
        wordStart: start,
        wordEnd: words.length - 1,
        text: words.slice(start).join(" "),
      });
      break;
    }
    const ideal = Math.round((s + 1) * perShot) - 1;
    let end = Math.min(words.length - 2, Math.max(start, ideal));
    // snap to a nearby sentence end (±42% of a shot), or clause end if no sentence end exists
    const window = Math.max(1, Math.round(perShot * 0.42));
    let bestDist = Infinity;
    let foundSentence = false;
    for (
      let i = Math.max(start, ideal - window);
      i <= Math.min(words.length - 2, ideal + window);
      i++
    ) {
      if (sentenceEnds.has(i) && Math.abs(i - ideal) < bestDist) {
        bestDist = Math.abs(i - ideal);
        end = i;
        foundSentence = true;
      }
    }
    if (!foundSentence) {
      for (
        let i = Math.max(start, ideal - window);
        i <= Math.min(words.length - 2, ideal + window);
        i++
      ) {
        if (clauseEnds.has(i) && Math.abs(i - ideal) < bestDist) {
          bestDist = Math.abs(i - ideal);
          end = i;
        }
      }
    }
    chunks.push({ wordStart: start, wordEnd: end, text: words.slice(start, end + 1).join(" ") });
    start = end + 1;
  }
  return chunks;
}

// ---------------------------------------------------------------------------
// Bulgarian & Islamic theme cues -> all 44 environment candidates
// (no \b: JS word boundaries ignore Cyrillic)
// ---------------------------------------------------------------------------
const THEME_RULES: Array<{
  re: RegExp;
  envs: KidsCinemaEnvironment[];
  time?: KidsCinemaTimeOfDay[];
  weather?: KidsCinemaWeather;
  lighting?: KidsCinemaLightingRecipe;
}> = [
  {
    re: /рамаз[ая]н|ифтар|сухур|пост|говеен|фенер|кадър|лейлят/i,
    envs: [
      "lantern_alley_ramadan",
      "sabr_emerald_masjid_door",
      "safideen_velvet_minaret_skyline",
      "old_town",
    ],
    time: ["maghrib", "night", "tahajjud"],
    weather: "glow_motes",
    lighting: "lantern_glow",
  },
  {
    re: /абдест|уду|чистот|омиван|шадраван|извор/i,
    envs: [
      "wudu_courtyard_marble",
      "rain_courtyard_fountain",
      "andalusian_arch_garden_pool",
      "desert_well_oasis_night",
    ],
    time: ["fajr", "morning", "noon"],
    weather: "clear",
    lighting: "god_rays_arches",
  },
  {
    re: /нощ|тахаджуд|тъмнин|луна|полумесец|сън|заспи|тишин/i,
    envs: [
      "sabr_moonlit_prayer_room",
      "safideen_velvet_minaret_skyline",
      "night_sky_open",
      "desert_well_oasis_night",
      "old_town",
    ],
    time: ["night", "tahajjud"],
    weather: "glow_motes",
    lighting: "moonlight_split",
  },
  {
    re: /звезд|вселен|небес|космос|знамени|айет|аят|сътворен/i,
    envs: [
      "observatory_dome_stars",
      "safideen_seven_orbs_sanctuary",
      "safideen_starburst_desert_horizon",
      "night_sky_open",
      "starlit_caravan_trail",
    ],
    time: ["night", "tahajjud"],
    weather: "clear",
    lighting: "safideen_champagne_cone",
  },
  {
    re: /зор|фаджр|сутрин|изгрев|събуд|утро/i,
    envs: [
      "minaret_rooftops_fajr",
      "olive_grove_dawn",
      "masjid_exterior",
      "misty_bamboo_bridge_path",
    ],
    time: ["fajr", "morning"],
    weather: "mist",
    lighting: "golden_hour_sun",
  },
  {
    re: /джамия|намаз|молитв|седжд|кибла|имам|минаре|езан|врат/i,
    envs: [
      "masjid_interior",
      "sabr_emerald_masjid_door",
      "sabr_moonlit_prayer_room",
      "masjid_exterior",
      "safideen_champagne_spotlight_arch",
    ],
    lighting: "god_rays_arches",
  },
  {
    re: /дженнет|рай|градин|наград|вечност|блаженств/i,
    envs: [
      "garden_paradise",
      "andalusian_arch_garden_pool",
      "flower_meadow_spring",
      "safideen_seven_orbs_sanctuary",
      "path_to_gate",
    ],
    time: ["morning", "golden_hour"],
    weather: "petals",
    lighting: "divine_beam",
  },
  {
    re: /ахира|гроб|смърт|съден ден|сметк|огън|адск|джехеннем|възкрес|сират|мост/i,
    envs: [
      "akhirah_plain",
      "sabr_chasm_bridge_of_light",
      "ancient_ruins_lesson",
      "safideen_starburst_desert_horizon",
    ],
    time: ["maghrib", "night"],
    weather: "storm",
    lighting: "divine_beam",
  },
  {
    re: /народ|истори|древн|фараон|ад|самуд|развалин|преходн|дуня/i,
    envs: [
      "ancient_ruins_lesson",
      "desert_dunes",
      "akhirah_plain",
      "autumn_orchard",
    ],
    time: ["golden_hour", "maghrib"],
    weather: "sand_veil",
  },
  {
    re: /пустин|пясък|керван|пътешеств|хиджр|сафар|пътник/i,
    envs: [
      "starlit_caravan_trail",
      "sabr_rainy_highway_safar",
      "desert_dunes",
      "desert_well_oasis_night",
      "oasis",
    ],
    time: ["golden_hour", "maghrib", "night"],
    weather: "dust",
  },
  {
    re: /кораб|море|океан|вълн|плава|нух|ной|ковчег|потоп|бряг/i,
    envs: [
      "night_sea_ship_deck",
      "sea_shore",
      "river_valley_waterwheel",
      "oasis",
    ],
    weather: "mist",
    lighting: "moonlight_split",
  },
  {
    re: /река|поток|мост|колело|зелен|пролет|цвет|трев/i,
    envs: [
      "river_valley_waterwheel",
      "misty_bamboo_bridge_path",
      "flower_meadow_spring",
      "andalusian_arch_garden_pool",
    ],
    time: ["morning", "golden_hour"],
    weather: "petals",
  },
  {
    re: /есен|лист|плод|реколт|фурм|палм|маслин|благодарн|шукр|ризк|прехран/i,
    envs: [
      "palm_grove_harvest",
      "olive_grove_dawn",
      "autumn_orchard",
      "souq_market",
    ],
    time: ["morning", "golden_hour"],
    weather: "falling_leaves",
    lighting: "golden_hour_sun",
  },
  {
    re: /сняг|зим|студ|лед|връх/i,
    envs: [
      "snowy_mountain_masjid",
      "terraced_mountain_village_dusk",
      "mountain_valley",
    ],
    time: ["fajr", "maghrib"],
    weather: "snow_light",
    lighting: "sabr_warm_window",
  },
  {
    re: /дъжд|милост|рахма|облак|капк|буря/i,
    envs: [
      "rain_courtyard_fountain",
      "sabr_rainy_highway_safar",
      "mountain_valley",
      "terraced_mountain_village_dusk",
    ],
    weather: "light_rain",
  },
  {
    re: /знани|книг|учен|чет|кор[ая]н|мусхаф|тефсир|хадис|перо|мастил|писан/i,
    envs: [
      "sabr_mushaf_lectern_noor",
      "scroll_and_ink_desk",
      "library_study",
      "masjid_interior",
    ],
    lighting: "sabr_warm_window",
  },
  {
    re: /дом|семейств|майк|баща|родител|дете|деца|съпруг|уют|село|съсед/i,
    envs: [
      "home_interior",
      "sabr_moonlit_prayer_room",
      "terraced_mountain_village_dusk",
      "old_town",
    ],
    lighting: "sabr_warm_window",
  },
  {
    re: /пазар|търгов|пари|богатств|садака|милостин|закят|щедрост|честн/i,
    envs: [
      "souq_market",
      "lantern_alley_ramadan",
      "palm_grove_harvest",
      "old_town",
    ],
    time: ["morning", "golden_hour"],
    lighting: "lantern_glow",
  },
  {
    re: /надежд|път|прав път|истин|светлин|нур|покая|тауба|опрощ|дуа|зов/i,
    envs: [
      "sabr_candle_sapling_hope",
      "path_to_gate",
      "safideen_champagne_spotlight_arch",
      "sabr_chasm_bridge_of_light",
    ],
    lighting: "divine_beam",
    weather: "clouds_parting",
  },
  {
    re: /изпитани|трудност|сабр|търпени|болест|тъга|скръб|самота|болка/i,
    envs: [
      "sabr_candle_sapling_hope",
      "sabr_rainy_highway_safar",
      "cave_mouth_mountain_night",
      "sabr_chasm_bridge_of_light",
      "mountain_valley",
    ],
    weather: "drizzle_mist",
    lighting: "sabr_warm_window",
  },
  {
    re: /планин|пещер|хира|скал|уединен/i,
    envs: [
      "cave_mouth_mountain_night",
      "mountain_valley",
      "terraced_mountain_village_dusk",
      "snowy_mountain_masjid",
    ],
    time: ["night", "fajr"],
    lighting: "moonlight_split",
  },
  {
    re: /пророк|пратеник|ангел|джибрил|сахаб|откровени|сунна/i,
    envs: [
      "cave_mouth_mountain_night",
      "safideen_champagne_spotlight_arch",
      "safideen_starburst_desert_horizon",
      "sabr_mushaf_lectern_noor",
      "masjid_exterior",
    ],
    lighting: "noor_orb",
  },
];

function pick<T>(arr: readonly T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length) % arr.length];
}

function pickN<T>(arr: readonly T[], n: number, rand: () => number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (copy.length && out.length < n)
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
}

/**
 * Picks an environment preferring unused environments in the current video AND lowest
 * recent appearance count in the cross-video ledger.
 */
function pickFreshEnvironment(
  candidates: readonly KidsCinemaEnvironment[],
  rand: () => number,
  usedEnvs?: Set<KidsCinemaEnvironment>,
  recentCounts?: Map<string, number>,
): KidsCinemaEnvironment {
  const uniqueCandidates = Array.from(new Set(candidates));
  const unused = usedEnvs
    ? uniqueCandidates.filter((e) => !usedEnvs.has(e))
    : uniqueCandidates;
  const pool =
    unused.length > 0
      ? unused
      : usedEnvs
        ? ALL_KIDS_CINEMA_ENVIRONMENTS.filter((e) => !usedEnvs.has(e))
        : ALL_KIDS_CINEMA_ENVIRONMENTS;

  const effectivePool = pool.length > 0 ? pool : ALL_KIDS_CINEMA_ENVIRONMENTS;
  if (!recentCounts || recentCounts.size === 0) {
    return pick(effectivePool, rand);
  }

  let minCount = Infinity;
  for (const env of effectivePool) {
    const c = recentCounts.get(env) || 0;
    if (c < minCount) minCount = c;
  }
  const freshest = effectivePool.filter((env) => (recentCounts.get(env) || 0) === minCount);
  return pick(freshest.length > 0 ? freshest : effectivePool, rand);
}

/**
 * Tailors default real-time visual controls for a shot based on styleMode, shotType, and mood.
 */
export function deriveDefaultControlsForShot(
  spec: Pick<KidsCinemaShotSpec, "environment" | "timeOfDay" | "shotType" | "lighting" | "mood">,
  styleMode: KidsCinemaStyleMode,
  rand?: () => number,
): KidsCinemaShotControls {
  const jitter = rand ? (rand() - 0.5) * 0.08 : 0;
  let parallaxDepth = 1.15 + jitter;
  let cameraIntensity = 1.0;
  let cameraSpeed = 0.92;
  let atmosphereDensity = 1.1;
  let lightIntensity = 1.15;
  let fogAmount = 0.34;
  let grain = 0.22;
  let vignette = 0.42;
  let warmth = 0.0;
  let saturation = 1.05;
  const focusX01 = spec.shotType === "detail" ? 0.5 : 0.48;
  const focusY01 = spec.shotType === "establishing" ? 0.54 : 0.5;

  switch (styleMode) {
    case "sabr_3d_diorama":
      parallaxDepth = 1.4 + jitter;
      cameraIntensity = 1.12;
      atmosphereDensity = 1.28;
      lightIntensity = 1.32;
      fogAmount = 0.38;
      grain = 0.18;
      vignette = 0.48;
      warmth = 0.34;
      saturation = 1.12;
      break;
    case "safideen_velvet_gold":
      parallaxDepth = 1.32 + jitter;
      cameraIntensity = 1.02;
      cameraSpeed = 0.84;
      atmosphereDensity = 1.22;
      lightIntensity = 1.45;
      fogAmount = 0.28;
      grain = 0.2;
      vignette = 0.58;
      warmth = 0.14;
      saturation = 1.04;
      break;
    case "painterly_ghibli":
      parallaxDepth = 1.35 + jitter;
      cameraIntensity = 1.1;
      atmosphereDensity = 1.15;
      fogAmount = 0.35;
      grain = 0.25;
      vignette = 0.35;
      warmth = 0.12;
      saturation = 1.14;
      break;
    case "storybook_cartoon_saloon":
      parallaxDepth = 1.18 + jitter;
      cameraIntensity = 0.96;
      grain = 0.35;
      vignette = 0.44;
      warmth = 0.22;
      saturation = 1.08;
      break;
    case "stylized_3d_pixar":
      parallaxDepth = 1.36 + jitter;
      cameraIntensity = 1.12;
      lightIntensity = 1.24;
      grain = 0.16;
      vignette = 0.4;
      warmth = 0.18;
      saturation = 1.15;
      break;
    case "flat_vector_safideen":
      parallaxDepth = 1.24 + jitter;
      cameraIntensity = 0.95;
      cameraSpeed = 0.82;
      grain = 0.16;
      vignette = 0.5;
      warmth = -0.08;
      saturation = 1.02;
      break;
  }

  if (spec.timeOfDay === "night" || spec.timeOfDay === "tahajjud") {
    vignette += 0.06;
    if (styleMode !== "sabr_3d_diorama" && styleMode !== "safideen_velvet_gold") {
      warmth -= 0.12;
    }
  } else if (spec.timeOfDay === "golden_hour" || spec.timeOfDay === "maghrib") {
    warmth += 0.18;
  }

  if (/solemn/i.test(spec.mood)) {
    vignette += 0.08;
    saturation -= 0.08;
  }

  return clampShotControls({
    parallaxDepth,
    cameraIntensity,
    cameraSpeed,
    atmosphereDensity,
    lightIntensity,
    fogAmount,
    grain,
    vignette,
    warmth,
    saturation,
    focusX01,
    focusY01,
  });
}

function transitionFor(
  spec: Pick<KidsCinemaShotSpec, "environment" | "lighting" | "timeOfDay">,
  prev?: KidsCinemaShotSpec,
  rand?: () => number,
): KidsCinemaTransition {
  let candidate: KidsCinemaTransition = "dissolve";
  if (spec.environment === "akhirah_plain" || spec.environment === "sabr_chasm_bridge_of_light") {
    candidate = "fade_black";
  } else if (
    spec.lighting === "divine_beam" ||
    spec.lighting === "noor_orb" ||
    spec.lighting === "safideen_champagne_cone"
  ) {
    candidate = rand && rand() < 0.45 ? "light_leak_sweep" : "light_flash";
  } else if (spec.lighting === "lantern_glow" || spec.lighting === "sabr_warm_window") {
    candidate = rand && rand() < 0.5 ? "lantern_iris" : "parallax_wipe";
  } else if (
    spec.environment === "library_study" ||
    spec.environment === "scroll_and_ink_desk" ||
    spec.environment === "sabr_mushaf_lectern_noor"
  ) {
    candidate = rand && rand() < 0.5 ? "page_turn" : "ink_bloom";
  } else if (
    prev &&
    (prev.timeOfDay === "night" || prev.timeOfDay === "tahajjud") &&
    (spec.timeOfDay === "night" || spec.timeOfDay === "tahajjud")
  ) {
    candidate = "match_moon";
  } else if (rand) {
    candidate = pick(["dissolve", "parallax_wipe", "light_leak_sweep", "ink_bloom"] as const, rand);
  }

  if (prev && candidate === prev.transitionIn) {
    const others = TRANSITIONS.filter((t) => t !== prev.transitionIn);
    return rand ? pick(others, rand) : others[0];
  }
  return candidate;
}

function moodFor(text: string): string {
  if (/ахира|гроб|смърт|огън|адск|джехеннем|наказ/i.test(text))
    return "solemn, awe-inspiring, reflective";
  if (/дженнет|рай|радост|наград|надежд/i.test(text)) return "hopeful, luminous, joyful";
  if (/сабр|изпитан|тъга|скръб|болест/i.test(text)) return "tender, patient, quietly hopeful";
  if (/знани|книг|учен|кор[ая]н|мусхаф/i.test(text)) return "calm, studious, warm";
  if (/рамаз[ая]н|фенер|ифтар/i.test(text)) return "warm, festive, spiritually serene";
  return "serene, peaceful, gently uplifting";
}

function stylePreferredEnvs(styleMode?: KidsCinemaStyleMode): KidsCinemaEnvironment[] {
  if (styleMode === "sabr_3d_diorama") {
    return [
      "sabr_moonlit_prayer_room",
      "sabr_emerald_masjid_door",
      "sabr_rainy_highway_safar",
      "sabr_candle_sapling_hope",
      "sabr_chasm_bridge_of_light",
      "sabr_mushaf_lectern_noor",
      "lantern_alley_ramadan",
      "snowy_mountain_masjid",
      "terraced_mountain_village_dusk",
    ];
  }
  if (styleMode === "safideen_velvet_gold") {
    return [
      "safideen_velvet_minaret_skyline",
      "safideen_champagne_spotlight_arch",
      "safideen_seven_orbs_sanctuary",
      "safideen_starburst_desert_horizon",
      "observatory_dome_stars",
      "night_sky_open",
      "andalusian_arch_garden_pool",
    ];
  }
  return [];
}

/** Seeded procedural grammar: always available, always different per seed, zero intra-video repeats. */
export function buildGrammarShot(params: {
  chunk: ScriptChunk;
  shotIndex: number;
  totalShots: number;
  rand: () => number;
  title?: string;
  prev?: KidsCinemaShotSpec;
  worldEnv?: KidsCinemaEnvironment;
  styleMode?: KidsCinemaStyleMode;
  usedEnvs?: Set<KidsCinemaEnvironment>;
  recentCounts?: Map<string, number>;
}): KidsCinemaShotSpec {
  const { chunk, shotIndex, totalShots, rand, title, prev, styleMode, usedEnvs, recentCounts } =
    params;
  const text = chunk.text;
  const matched = THEME_RULES.filter((r) => r.re.test(text));
  const titleMatched = THEME_RULES.filter((r) => r.re.test(title || ""));
  const rules = matched.length ? matched : titleMatched;

  const envCandidates: KidsCinemaEnvironment[] = rules.flatMap((r) => r.envs);
  const styleEnvs = stylePreferredEnvs(styleMode);

  let environment: KidsCinemaEnvironment;
  if (envCandidates.length && rand() < 0.88) {
    environment = pickFreshEnvironment(envCandidates, rand, usedEnvs, recentCounts);
  } else if (styleEnvs.length && rand() < 0.55) {
    environment = pickFreshEnvironment(styleEnvs, rand, usedEnvs, recentCounts);
  } else if (params.worldEnv && (!usedEnvs || !usedEnvs.has(params.worldEnv)) && rand() < 0.3) {
    environment = params.worldEnv;
  } else {
    environment = pickFreshEnvironment(ALL_KIDS_CINEMA_ENVIRONMENTS, rand, usedEnvs, recentCounts);
  }

  const timeCandidates = rules.flatMap((r) => r.time || []);
  let timeOfDay: KidsCinemaTimeOfDay =
    timeCandidates.length && rand() < 0.8
      ? pick(timeCandidates, rand)
      : styleMode === "safideen_velvet_gold" && rand() < 0.65
        ? pick(["night", "tahajjud", "maghrib"] as const, rand)
        : prev && rand() < 0.35
          ? prev.timeOfDay
          : pick(TIMES, rand);
  if (shotIndex === totalShots - 1 && totalShots > 1 && rand() < 0.45) {
    timeOfDay = pick(["fajr", "golden_hour", "morning"] as const, rand);
  }

  const weather: KidsCinemaWeather =
    rules.find((r) => r.weather && rand() < 0.72)?.weather ||
    (styleMode === "safideen_velvet_gold" && rand() < 0.5
      ? "glow_motes"
      : rand() < 0.45
        ? "clear"
        : pick(WEATHERS, rand));

  const symbolicOnly = requiresSymbolicOnlyAction(text, title);

  let lighting: KidsCinemaLightingRecipe =
    rules.find((r) => r.lighting && rand() < 0.75)?.lighting ||
    (styleMode === "safideen_velvet_gold" && rand() < 0.6
      ? "safideen_champagne_cone"
      : styleMode === "sabr_3d_diorama" && rand() < 0.55
        ? "sabr_warm_window"
        : timeOfDay === "night" || timeOfDay === "tahajjud"
          ? pick(
              ["moonlight_split", "lantern_glow", "noor_orb", "safideen_champagne_cone"] as const,
              rand,
            )
          : timeOfDay === "golden_hour" || timeOfDay === "maghrib"
            ? "golden_hour_sun"
            : pick(LIGHTINGS, rand));

  if (symbolicOnly && !SYMBOLIC_LIGHTINGS.includes(lighting)) {
    lighting = pick(SYMBOLIC_LIGHTINGS, rand);
  }
  if (prev && lighting === prev.lighting) {
    const allowedLightings = (symbolicOnly ? SYMBOLIC_LIGHTINGS : LIGHTINGS).filter(
      (l) => l !== prev.lighting,
    );
    lighting = pick(allowedLightings, rand);
  }

  const is3DFilmStyle = styleMode === "stylized_3d_pixar" || styleMode === "sabr_3d_diorama";
  const shotType: KidsCinemaShotType = is3DFilmStyle
    ? shotIndex % 3 === 0
      ? "detail"
      : shotIndex % 3 === 1
        ? "medium"
        : shotIndex === 0
          ? "medium"
          : "detail"
    : shotIndex === 0
      ? "establishing"
      : pick(SHOT_TYPES, rand);

  const openingCameras: readonly KidsCinemaCameraMove[] = [
    "tilt_down_reveal",
    "push_in",
    "crane_up_reveal",
    "dolly_parallax_right",
  ];
  let camera: KidsCinemaCameraMove =
    shotIndex === 0 ? pick(openingCameras, rand) : pick(CAMERAS, rand);
  if (prev && camera === prev.camera) {
    camera = pick(
      CAMERAS.filter((c) => c !== prev.camera),
      rand,
    );
  }

  const keyElements = pickN(KEY_ELEMENT_POOLS[environment], 3 + Math.floor(rand() * 2), rand);
  const palette = varyPalette(
    KIDS_BASE_PALETTES[basePaletteKeyFor(timeOfDay, environment)],
    rand,
    1,
  );
  const mood = moodFor(text);
  const subjectAnchor = symbolicOnly
    ? "a gentle beam of light and an empty place of honor (the noble person is never shown)"
    : lighting === "divine_beam" || lighting === "safideen_champagne_cone"
      ? `a radiant shaft of golden light illuminating ${keyElements[0]}, symbolizing guidance`
      : `${keyElements[0]} as the focal point`;

  const fgSeed = Math.floor(rand() * 100000);
  const foreground = deriveDefaultForeground({ environment, shotType }, fgSeed);
  const atmosphere = deriveDefaultAtmosphere({ environment, timeOfDay, weather, lighting });
  const effectiveStyle = styleMode || "stylized_3d_pixar";
  const controls = deriveDefaultControlsForShot(
    { environment, timeOfDay, shotType, lighting, mood },
    effectiveStyle,
    rand,
  );

  const base: Omit<KidsCinemaShotSpec, "transitionIn" | "variationKey"> = {
    shotIndex,
    wordStart: chunk.wordStart,
    wordEnd: chunk.wordEnd,
    text,
    environment,
    timeOfDay,
    weather,
    shotType,
    camera,
    lighting,
    palette,
    keyElements,
    subjectAnchor,
    mood,
    description: `${ENVIRONMENT_PROMPTS[environment]}, featuring ${keyElements.join(", ")}`,
    symbolicOnly,
    controls,
    atmosphere,
    foreground,
  };

  const transitionIn = shotIndex === 0 ? "dissolve" : transitionFor(base, prev, rand);
  const variationKey = computeVariationKey(base);
  return { ...base, transitionIn, variationKey };
}

// ---------------------------------------------------------------------------
// AI director
// ---------------------------------------------------------------------------
const aiShotSchema = z.object({
  environment: z.string(),
  timeOfDay: z.string().optional(),
  weather: z.string().optional(),
  shotType: z.string().optional(),
  camera: z.string().optional(),
  lighting: z.string().optional(),
  foreground: z.string().optional(),
  atmosphere: z.array(z.string()).optional(),
  palette: z.record(z.string()).optional(),
  keyElements: z.array(z.string()).optional(),
  subjectAnchor: z.string().optional(),
  mood: z.string().optional(),
  description: z.string().optional(),
});
const aiResponseSchema = z.object({ shots: z.array(aiShotSchema).min(1) });

function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

const FORBIDDEN_ELEMENT_RE =
  /\b(person|people|man|woman|men|women|child|children|boy|girl|figure|silhouette|face|hand|hands|crowd|prophet|angel|wings|animal|bird|camel|horse|cat|dog|sheep|lion|statue|idol|cross|church|temple|music|instrument|drum|guitar|oud|text|letter|calligraphy|writing)s?\b/i;

/** Removes anything that could make an image model draw people/animals/text. */
export function sanitizeElements(elements: unknown, fallbackPool: string[]): string[] {
  const arr = Array.isArray(elements) ? elements : [];
  const clean = arr
    .map((e) =>
      String(e || "")
        .replace(/[^\p{L}\p{N}\s,'-]/gu, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80),
    )
    .filter((e) => e.length > 2 && !FORBIDDEN_ELEMENT_RE.test(e));
  const out = Array.from(new Set(clean)).slice(0, 6);
  for (const f of fallbackPool) {
    if (out.length >= 3) break;
    if (!out.includes(f)) out.push(f);
  }
  return out;
}

export function sanitizeDescription(desc: unknown, fallback: string): string {
  const s = String(desc || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 420);
  if (!s || FORBIDDEN_ELEMENT_RE.test(s)) return fallback;
  return s;
}

const DIRECTOR_SYSTEM = `You are the Lead 3D Film Director of a theatrical Pixar / Unreal Engine 5 Islamic animated short-film studio (matching the dramatic close-up 3D movie look of @islamimasyon).
For EACH Bulgarian script chunk you MUST design ONE specific, tactile, CLOSE-UP 3D animated film shot that LITERALLY and UNAMBIGUOUSLY visualizes the EXACT words, objects, metaphors, or setting spoken in that chunk.

CRITICAL CINEMATIC DIRECTION RULES:
1. LITERAL 1:1 VISUAL MATCH TO THE SPOKEN WORDS:
   - Read each Bulgarian chunk closely and put the EXACT thing being talked about right in front of the camera!
   - Examples:
     * "отсъдиш справедливо между двама души" -> tight close-up of antique hammered-brass balance scales settling into perfect level equilibrium on carved walnut wood beside a glowing amber oil lamp.
     * "вдигнеш товара върху добитъка / помогнеш с товара" -> tight close-up of heavy woven burlap cargo sacks and leather desert saddlebags securely lashed with thick braided hemp rope onto a carved cedar pack-saddle under golden sunset dust (no animals/people).
     * "всяка крачка към молитвата / джамията" -> dramatic low-angle close-up looking up wet lantern-lit marble steps leading straight through open emerald-and-brass masjid doors glowing with warm Fajr dawn light.
     * "премахнеш нещо вредно от пътя" -> extreme low-angle close-up on a sunlit Middle Eastern limestone cobblestone alley showing a sharp dry thorny branch and jagged stones on the cobbles in foreground bokeh with a clean warm lane opening ahead.
     * "добрата дума / сърце / покой" -> intimate close-up of a warm pierced-brass fanoos lantern illuminating white jasmine petals and golden ripples in a tranquil carved marble fountain basin.
     * "изгрява слънцето / нов ден" -> dramatic close-up of warm golden sunrise beams slicing through an intricate carved sandstone mashrabiya window onto morning-lit cedar floor planks with floating dust motes.
     * "корабът на Нух / буря / изпитание" -> dramatic close-up of rain-drenched weathered ancient timber ship planks, thick wet braided ropes, and a glowing brass storm lantern swaying in pouring rain.
2. CLOSE-UP & MEDIUM CLOSE-UP FRAMING ("CLOSED SCENES"):
   - At least 80% of shots MUST use "detail" (tight close-up / macro, hero object filling 50-65% of the central frame) or "medium" (intimate 35mm medium close-up right inside the scene).
   - Use "establishing" on at most 1-2 shots in the entire video, and even then ALWAYS include dramatic close foreground framing. NEVER place tiny distant architecture far away!
3. AUTHENTIC ISLAMIC FILM WORLD:
   - Use traditional Middle Eastern, Madinah, Andalusian, or Ottoman craftsmanship: carved limestone, weathered cedar wood, hammered brass, wet marble, mashrabiya lattice, date palms, woven wool. NEVER European half-timbered houses or modern plastic!
4. HARD SALAFI HALAL RULES (ZERO EXCEPTIONS):
   - NEVER include people, human figures, silhouettes, faces, hands, crowds, animals, birds, camels, horses, angels, wings, statues, idols, crosses, churches, temples, musical instruments, text, letters, numbers, or calligraphy.
   - Prophets, angels, and companions are NEVER depicted: express their mention through golden volumetric light, an open glowing archway, an empty scholar's study, a lantern, or a quiet path.
   - Jannah/Akhirah are purely symbolic (radiant gates of light, crystal rivers, blossoming trees / dramatic parting storm clouds, bridges of golden light).
5. ZERO-REPETITION & SAFE ZONES:
   - EVERY shot must look visually distinct: unique close-up focal object, unique camera angle, unique "environment" enum tag, and never repeat "camera" or "lighting" on two consecutive shots.
   - Keep the upper third calm/darker (title zone) and bottom fifth darker (subtitle zone).

Return JSON: {"shots":[{"environment":one of ${JSON.stringify(ALL_KIDS_CINEMA_ENVIRONMENTS)},"timeOfDay":one of ${JSON.stringify(TIMES)},"weather":one of ${JSON.stringify(WEATHERS)},"shotType":one of ${JSON.stringify(SHOT_TYPES)},"camera":one of ${JSON.stringify(CAMERAS)},"lighting":one of ${JSON.stringify(LIGHTINGS)},"foreground":one of ${JSON.stringify(ALL_KIDS_CINEMA_FOREGROUND_KINDS)},"palette":{"skyTop":"#hex","skyMid":"#hex","horizon":"#hex","far":"#hex","mid":"#hex","near":"#hex","light":"#hex","accent":"#hex"},"keyElements":["3-6 concrete close-up English props/textures with zero people/animals"],"subjectAnchor":"Exact close-up hero subject matching the spoken Bulgarian phrase","mood":"2-4 English adjectives","description":"2 vivid English sentences describing the exact close-up 3D animated film shot, camera angle, hero object, tactile textures, and dramatic lighting matching that exact Bulgarian chunk"}]} with EXACTLY one shot per chunk, in order.`;

async function callAiDirector(params: {
  title?: string;
  chunks: ScriptChunk[];
  avoid: string[];
  cooldownEnvs?: string[];
  styleMode: KidsCinemaStyleMode;
  seed: number;
  extraAvoid?: string[];
}): Promise<z.infer<typeof aiShotSchema>[] | null> {
  const user = [
    `Title/topic: ${params.title || "(none)"}`,
    `Style mode: ${params.styleMode} (remember: theatrical Pixar/UE5 3D animated film close-ups, 1:1 literal match to every Bulgarian chunk!)`,
    `Creative seed: ${params.seed} (use it to vary camera angles and color temperatures)`,
    `Recently used environments on cooldown (prefer other environment tags where natural): ${JSON.stringify((params.cooldownEnvs || []).slice(0, 18))}`,
    `AVOID looks used in recent videos: ${JSON.stringify([...(params.avoid || []), ...(params.extraAvoid || [])].slice(0, 24))}`,
    `Script chunks (Bulgarian — design ONE tight close-up 3D film shot literally illustrating EACH numbered chunk):`,
    ...params.chunks.map((c, i) => `${i + 1}. "${c.text}"`),
  ].join("\n");
  const raw = await geminiChat(
    "gemini-4-carbon",
    [
      { role: "system", content: DIRECTOR_SYSTEM },
      { role: "user", content: user },
    ],
    true,
    false,
    { temperature: 0.72, timeoutMs: 55_000, role: "orchestrator" },
  );
  const jsonStr = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const parsed = aiResponseSchema.safeParse(JSON.parse(jsonStr));
  if (!parsed.success) return null;
  return parsed.data.shots;
}

function summarize(spec: KidsCinemaShotSpec): string {
  return `${spec.environment}/${spec.timeOfDay}/${spec.weather}: ${spec.keyElements.slice(0, 3).join(", ")}`;
}

function mergeAiShot(
  ai: z.infer<typeof aiShotSchema> | undefined,
  grammar: KidsCinemaShotSpec,
  prev: KidsCinemaShotSpec | undefined,
  styleMode: KidsCinemaStyleMode,
  rand: () => number,
): KidsCinemaShotSpec {
  if (!ai) return grammar;
  const environment = oneOf(ai.environment, ALL_KIDS_CINEMA_ENVIRONMENTS, grammar.environment);
  const timeOfDay = oneOf(ai.timeOfDay, TIMES, grammar.timeOfDay);
  const weather = oneOf(ai.weather, WEATHERS, grammar.weather);
  const shotType = oneOf(ai.shotType, SHOT_TYPES, grammar.shotType);
  const camera = oneOf(ai.camera, CAMERAS, grammar.camera);
  const rawLighting = oneOf(ai.lighting, LIGHTINGS, grammar.lighting);
  const lighting =
    grammar.symbolicOnly && !SYMBOLIC_LIGHTINGS.includes(rawLighting) ? "noor_orb" : rawLighting;
  const keyElements = sanitizeElements(ai.keyElements, KEY_ELEMENT_POOLS[environment]);
  const fallbackPalette = KIDS_BASE_PALETTES[basePaletteKeyFor(timeOfDay, environment)];
  const mood = String(ai.mood || grammar.mood).slice(0, 80);

  const aiAtmosphere = Array.isArray(ai.atmosphere)
    ? ai.atmosphere.filter((a): a is KidsCinemaAtmosphereKind =>
        (ALL_KIDS_CINEMA_ATMOSPHERE_KINDS as readonly string[]).includes(a),
      )
    : [];
  const atmosphere =
    aiAtmosphere.length >= 2
      ? aiAtmosphere.slice(0, 3)
      : deriveDefaultAtmosphere({ environment, timeOfDay, weather, lighting });

  const foreground: KidsCinemaForegroundKind = oneOf(
    ai.foreground,
    ALL_KIDS_CINEMA_FOREGROUND_KINDS,
    deriveDefaultForeground({ environment, shotType }, Math.floor(rand() * 10000)),
  );

  const controls = deriveDefaultControlsForShot(
    { environment, timeOfDay, shotType, lighting, mood },
    styleMode,
    rand,
  );

  const subjectAnchor = sanitizeDescription(ai.subjectAnchor, grammar.subjectAnchor).slice(0, 200);
  const spec: KidsCinemaShotSpec = {
    ...grammar,
    environment,
    timeOfDay,
    weather,
    shotType,
    camera,
    lighting,
    palette: sanitizePalette(ai.palette as Partial<KidsCinemaPalette> | undefined, fallbackPalette),
    keyElements,
    subjectAnchor,
    mood,
    description: sanitizeDescription(
      ai.description,
      `${ENVIRONMENT_PROMPTS[environment]}, featuring ${keyElements.join(", ")}`,
    ),
    controls,
    atmosphere,
    foreground,
  };
  spec.transitionIn = spec.shotIndex === 0 ? "dissolve" : transitionFor(spec, prev, rand);
  spec.variationKey = computeVariationKey(spec);
  return spec;
}

/**
 * Nudges a colliding shot into a fresh variant without another LLM round trip.
 * When `usedEnvs` is provided (or when rotating away from history), selects an unused
 * environment with the lowest recent ledger appearance count.
 */
export function mutateForUniqueness(
  spec: KidsCinemaShotSpec,
  rand: () => number,
  usedEnvs?: Set<KidsCinemaEnvironment>,
  recentCounts?: Map<string, number>,
): KidsCinemaShotSpec {
  const matched = THEME_RULES.filter((r) => r.re.test(spec.text || ""));
  const semanticPeers = matched
    .flatMap((r) => r.envs)
    .filter((e) => e !== spec.environment && (!usedEnvs || !usedEnvs.has(e)));

  let environment = spec.environment;
  if (usedEnvs) {
    const candidates =
      semanticPeers.length > 0
        ? semanticPeers
        : ALL_KIDS_CINEMA_ENVIRONMENTS.filter((e) => e !== spec.environment && !usedEnvs.has(e));
    if (candidates.length > 0) {
      environment = pickFreshEnvironment(candidates, rand, usedEnvs, recentCounts);
    }
  } else if (rand() < 0.75) {
    const candidates =
      semanticPeers.length > 0
        ? semanticPeers
        : ALL_KIDS_CINEMA_ENVIRONMENTS.filter((e) => e !== spec.environment);
    environment = pickFreshEnvironment(candidates, rand, undefined, recentCounts);
  }

  const timeOfDay = pick(
    TIMES.filter((t) => t !== spec.timeOfDay),
    rand,
  );
  const weather = pick(
    WEATHERS.filter((w) => w !== spec.weather),
    rand,
  );
  const lightingPool = (spec.symbolicOnly ? SYMBOLIC_LIGHTINGS : LIGHTINGS).filter(
    (l) => l !== spec.lighting,
  );
  const lighting = pick(lightingPool.length > 0 ? lightingPool : LIGHTINGS, rand);
  const keyElements = pickN(KEY_ELEMENT_POOLS[environment], 4, rand);
  const foreground = deriveDefaultForeground(
    { environment, shotType: spec.shotType },
    Math.floor(rand() * 100000),
  );
  const atmosphere = deriveDefaultAtmosphere({ environment, timeOfDay, weather, lighting });
  const subjectAnchor = spec.symbolicOnly
    ? "a gentle beam of light and an empty place of honor (the noble person is never shown)"
    : `${keyElements[0]} illuminated in ${timeOfDay.replace(/_/g, " ")} light`;

  const updated: KidsCinemaShotSpec = {
    ...spec,
    environment,
    timeOfDay,
    weather,
    lighting,
    keyElements,
    foreground,
    atmosphere,
    subjectAnchor,
    controls: clampShotControls(spec.controls),
    palette: varyPalette(
      KIDS_BASE_PALETTES[basePaletteKeyFor(timeOfDay, environment)],
      rand,
      1.3,
    ),
    description: `${ENVIRONMENT_PROMPTS[environment]}, featuring ${keyElements.join(", ")}`,
  };
  updated.variationKey = computeVariationKey(updated);
  return updated;
}

const CINEMA_3D_TRANSITIONS: readonly KidsCinemaTransition[] = [
  "dissolve",
  "light_leak_sweep",
  "fade_black",
  "light_flash",
  "match_moon",
];

/**
 * Enforces strict intra-video and cross-video visual uniqueness:
 *  - ZERO duplicate `environment`s within the same video
 *  - ZERO adjacent identical `camera`, `lighting`, or `transitionIn`
 *  - ZERO duplicate `variationKey`s
 *  - Penalizes/rotates away from environments heavily used in recent `ledger` videos
 *    and mutates any shot exceeding `SPEC_SIMILARITY_LIMIT` against ledger history.
 *  - When `preserveLiteralDescriptions` is true (AI Film Director path), never overwrites
 *    the literal spoken-sentence `description`, `subjectAnchor`, or `keyElements`!
 */
export function enforceIntraVideoUniqueness(
  shots: KidsCinemaShotSpec[],
  seed: number,
  ledger?: LedgerState,
  opts?: { preserveLiteralDescriptions?: boolean; cinemaTransitionsOnly?: boolean },
): KidsCinemaShotSpec[] {
  const rand = mulberry32((Number(seed) || 1) >>> 0);
  const usedEnvs = new Set<KidsCinemaEnvironment>();
  const usedVarKeys = new Set<string>();
  const recentCounts = ledger ? getRecentEnvironmentCounts(ledger, 10) : new Map<string, number>();
  const ledgerVarKeys = new Set<string>(
    ledger?.videos?.flatMap((v) => v.variationKeys || []) || [],
  );
  const preserveLiteral = Boolean(opts?.preserveLiteralDescriptions);
  const allowedTransitions = opts?.cinemaTransitionsOnly ? CINEMA_3D_TRANSITIONS : TRANSITIONS;

  const out: KidsCinemaShotSpec[] = [];

  for (let i = 0; i < shots.length; i++) {
    const orig = shots[i];
    let cur: KidsCinemaShotSpec = {
      ...orig,
      shotIndex: i,
      controls: clampShotControls(orig.controls),
    };

    const isEnvDuplicate = usedEnvs.has(cur.environment);
    const recentUses = recentCounts.get(cur.environment) || 0;
    const hasFresherAlternative =
      !preserveLiteral &&
      ledger &&
      recentUses > 0 &&
      ALL_KIDS_CINEMA_ENVIRONMENTS.some(
        (e) => !usedEnvs.has(e) && (recentCounts.get(e) || 0) < recentUses,
      );

    // 1. Guarantee unique environment in this video & rotate away from recent ledger cooldowns
    if (isEnvDuplicate || hasFresherAlternative) {
      cur = mutateForUniqueness(cur, rand, usedEnvs, recentCounts);
    }

    // Double-lock if still colliding (e.g. if environment wasn't swapped above)
    if (usedEnvs.has(cur.environment)) {
      const unusedPool = ALL_KIDS_CINEMA_ENVIRONMENTS.filter((e) => !usedEnvs.has(e));
      if (unusedPool.length > 0) {
        const nextEnv = pickFreshEnvironment(unusedPool, rand, usedEnvs, recentCounts);
        const nextElements = pickN(KEY_ELEMENT_POOLS[nextEnv], 4, rand);
        cur = {
          ...cur,
          environment: nextEnv,
          keyElements: preserveLiteral ? orig.keyElements : nextElements,
          palette: preserveLiteral
            ? orig.palette
            : varyPalette(
                KIDS_BASE_PALETTES[basePaletteKeyFor(cur.timeOfDay, nextEnv)],
                rand,
                1.15,
              ),
          atmosphere: deriveDefaultAtmosphere({
            environment: nextEnv,
            timeOfDay: cur.timeOfDay,
            weather: cur.weather,
            lighting: cur.lighting,
          }),
          foreground: deriveDefaultForeground(
            { environment: nextEnv, shotType: cur.shotType },
            Math.floor(rand() * 100000),
          ),
          subjectAnchor: preserveLiteral
            ? orig.subjectAnchor
            : cur.symbolicOnly
              ? cur.subjectAnchor
              : `${nextElements[0]} as the focal point`,
          description: preserveLiteral
            ? orig.description
            : `${ENVIRONMENT_PROMPTS[nextEnv]}, featuring ${nextElements.join(", ")}`,
        };
      }
    }

    // Restore AI Film Director's literal close-up scene semantics so the viewer ALWAYS sees what is narrated
    if (preserveLiteral && orig.description) {
      cur = {
        ...cur,
        description: orig.description,
        subjectAnchor: orig.subjectAnchor,
        keyElements: orig.keyElements,
        shotType: orig.shotType,
        timeOfDay: orig.timeOfDay,
        weather: orig.weather,
        palette: orig.palette,
      };
    }

    // 2. Ensure cross-video fingerprint & variationKey uniqueness against ledger history
    if (!preserveLiteral && ledger && ledger.videos.length > 0) {
      for (
        let attempt = 0;
        attempt < 6 &&
        (maxSimilarityToHistory(shotFingerprint(cur), ledger) > SPEC_SIMILARITY_LIMIT ||
          ledgerVarKeys.has(cur.variationKey || computeVariationKey(cur)));
        attempt++
      ) {
        cur = mutateForUniqueness(cur, rand, usedEnvs, recentCounts);
      }
    }

    // 3. Ensure atmosphere & foreground are always populated with valid values
    if (!Array.isArray(cur.atmosphere) || cur.atmosphere.length === 0) {
      cur.atmosphere = deriveDefaultAtmosphere(cur);
    }
    if (!cur.foreground || !(ALL_KIDS_CINEMA_FOREGROUND_KINDS as string[]).includes(cur.foreground)) {
      cur.foreground = deriveDefaultForeground(cur, i + 1);
    }

    // 3b. Keep transitions strictly cinematic for 3D film styles
    if (opts?.cinemaTransitionsOnly && !CINEMA_3D_TRANSITIONS.includes(cur.transitionIn)) {
      cur = { ...cur, transitionIn: i === 0 ? "dissolve" : pick(CINEMA_3D_TRANSITIONS, rand) };
    }

    // 4. Enforce ZERO adjacent identical camera, lighting, or transitionIn
    const prev = out[i - 1];
    if (prev) {
      if (cur.camera === prev.camera) {
        cur = {
          ...cur,
          camera: pick(
            CAMERAS.filter((c) => c !== prev.camera),
            rand,
          ),
        };
      }
      if (cur.lighting === prev.lighting) {
        const pool = (cur.symbolicOnly ? SYMBOLIC_LIGHTINGS : LIGHTINGS).filter(
          (l) => l !== prev.lighting,
        );
        cur = {
          ...cur,
          lighting: pick(pool.length > 0 ? pool : LIGHTINGS.filter((l) => l !== prev.lighting), rand),
        };
      }
      if (cur.transitionIn === prev.transitionIn) {
        const tPool = allowedTransitions.filter((t) => t !== prev.transitionIn);
        cur = {
          ...cur,
          transitionIn: pick(tPool.length > 0 ? tPool : allowedTransitions, rand),
        };
      }
    }

    // 5. Compute and guarantee unique variationKey
    let varKey = computeVariationKey(cur);
    let suffix = 2;
    while (usedVarKeys.has(varKey)) {
      varKey = `${computeVariationKey(cur)}__v${suffix++}`;
    }
    cur.variationKey = varKey;

    usedEnvs.add(cur.environment);
    usedVarKeys.add(varKey);
    out.push(cur);
  }

  return out;
}

export async function planKidsCinemaShots(params: {
  title?: string;
  script: string;
  styleMode?: KidsCinemaStyleMode;
  characterMode?: KidsCinemaCharacterMode;
  seed?: number;
  durationSec?: number;
  targetShotSec?: number;
  skipAi?: boolean;
  ledger?: LedgerState;
}): Promise<KidsCinemaShotPlan> {
  const seed = Number.isFinite(params.seed)
    ? (params.seed as number) >>> 0
    : (Math.random() * 0xffffffff) >>> 0;
  const rand = mulberry32(seed);
  const styleMode: KidsCinemaStyleMode = params.styleMode || "stylized_3d_pixar";
  const chunks = chunkScriptForShots(params.script || params.title || "", {
    durationSec: params.durationSec,
    targetShotSec: params.targetShotSec,
  });
  const totalWords = tokenizeScriptWords(params.script || params.title || "").length;

  const ledger =
    params.ledger ||
    (await readLedger().catch(() => ({ videos: [], dailyImages: {} }) as LedgerState));
  const recentCounts = getRecentEnvironmentCounts(ledger, 10);
  const cooldownEnvs = Array.from(recentCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([env]) => env);

  // Grammar baseline (also the per-field fallback for the AI path)
  const grammarUsedEnvs = new Set<KidsCinemaEnvironment>();
  const worldEnv = pickFreshEnvironment(ALL_KIDS_CINEMA_ENVIRONMENTS, rand, undefined, recentCounts);
  const grammarShots: KidsCinemaShotSpec[] = [];
  chunks.forEach((chunk, i) => {
    const built = buildGrammarShot({
      chunk,
      shotIndex: i,
      totalShots: chunks.length,
      rand,
      title: params.title,
      prev: grammarShots[i - 1],
      worldEnv,
      styleMode,
      usedEnvs: grammarUsedEnvs,
      recentCounts,
    });
    grammarUsedEnvs.add(built.environment);
    grammarShots.push(built);
  });

  let shots = grammarShots;
  let source: KidsCinemaShotPlan["source"] = "procedural_grammar";

  const hasKey = typeof process !== "undefined" && Boolean(process.env?.GEMINI_API_KEY);
  if (!params.skipAi && hasKey) {
    const avoid = buildAvoidList(ledger);
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const ai = await callAiDirector({
          title: params.title,
          chunks,
          avoid,
          cooldownEnvs,
          styleMode,
          seed: seed + attempt,
          extraAvoid: attempt > 0 ? shots.map(summarize) : undefined,
        });
        if (!ai) continue;
        const merged: KidsCinemaShotSpec[] = [];
        grammarShots.forEach((g, i) =>
          merged.push(mergeAiShot(ai[i], g, merged[i - 1], styleMode, rand)),
        );
        shots = merged;
        source = "ai_director";
        const collisions = merged.filter(
          (s) => maxSimilarityToHistory(shotFingerprint(s), ledger) > SPEC_SIMILARITY_LIMIT,
        ).length;
        if (collisions / Math.max(1, merged.length) <= 0.3) break;
      } catch (e) {
        console.warn(
          "[kids-cinema] AI art director failed, using procedural grammar:",
          (e as Error)?.message || e,
        );
        break;
      }
    }
  }

  // Final ironclad intra-video & cross-video uniqueness pass (preserving AI literal close-ups!)
  const is3DFilmStyle = styleMode === "stylized_3d_pixar" || styleMode === "sabr_3d_diorama";
  shots = enforceIntraVideoUniqueness(shots, seed ^ 0x9e3779b9, ledger, {
    preserveLiteralDescriptions: source === "ai_director",
    cinemaTransitionsOnly: is3DFilmStyle,
  });

  return {
    version: "kids_cinema_1",
    styleMode,
    characterMode: params.characterMode || "none",
    seed,
    source,
    totalWords,
    shots,
  };
}

export function summarizeShotForLedger(spec: KidsCinemaShotSpec): string {
  return summarize(spec);
}
