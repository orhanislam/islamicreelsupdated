/**
 * SABR 2D STORYBOARD DIRECTOR (@sabr.stories4 Pure-2D Narrative Choreography)
 *
 * 100% deterministic, zero-network (<5ms) storyboard planner that converts a Bulgarian/Arabic
 * Islamic script + word-level timestamps into a cohesive `@sabr.stories4` 2D story plan:
 *   - Rhythmic 2.0s–3.8s beats locked to spoken sentence/clause boundaries (min 4, max 24 beats)
 *   - Cohesive multi-act visual arc (primary hero world + 1–2 complementary contrast worlds;
 *     never chaotically jumping between random unrelated worlds every 2 seconds)
 *   - 1:1 semantic choreography mapping spoken Bulgarian/Arabic keywords to exact stickman actions,
 *     props, weather, camera moves (including 2.55x `clock_punch_zoom`), Bulgarian Cyrillic
 *     departure-hall boards, authentic short Arabic dhikr callouts, diegetic counters & reminder cards
 *   - STRICT SALAFI HALAL SYMBOLIC LOCK: zero human figures (`action = "symbolic_only"`) whenever
 *     `characterMode === "none"`, `symbolicOnlyOverride === true`, or Prophets, Angels, noble
 *     Sahabah, or Allah's Divine Essence/Throne are mentioned. Zero women, zero faces, zero animals,
 *     zero music references.
 */

import type {
  Sabr2DActionId,
  Sabr2DKufiColor,
  Sabr2DPropId,
  Sabr2DRenderStyle,
} from "./sabr-2d-stickman-rig";
import {
  ALL_SABR_2D_WORLDS,
  type Sabr2DBeatPlan,
  type Sabr2DCameraMove,
  type Sabr2DStoryPlan,
  type Sabr2DTransition,
  type Sabr2DWeather,
  type Sabr2DWorldId,
} from "./sabr-2d-worlds";
import { SABR_2D_PACK2_WORLDS } from "./sabr-2d-worlds-pack2";
import { SABR_2D_PACK3_WORLDS } from "./sabr-2d-worlds-pack3";
import {
  SABR_2D_PACK4_SYMBOLIC_WORLDS,
  SABR_2D_PACK4_WORLDS,
} from "./sabr-2d-worlds-pack4";
import {
  SABR_2D_PACK5_SYMBOLIC_WORLDS,
  SABR_2D_PACK5_WORLDS,
} from "./sabr-2d-worlds-pack5";
import {
  SABR_2D_PACK6_SYMBOLIC_WORLDS,
  SABR_2D_PACK6_WORLDS,
} from "./sabr-2d-worlds-pack6";
import {
  SABR_2D_PACK7_SYMBOLIC_WORLDS,
  SABR_2D_PACK7_WORLDS,
} from "./sabr-2d-worlds-pack7";
import {
  SABR_2D_PACK8_SYMBOLIC_WORLDS,
  SABR_2D_PACK8_WORLDS,
} from "./sabr-2d-worlds-pack8";
import {
  SABR_2D_PACK9_SYMBOLIC_WORLDS,
  SABR_2D_PACK9_WORLDS,
} from "./sabr-2d-worlds-pack9";
import {
  SABR_2D_PACK10_SYMBOLIC_WORLDS,
  SABR_2D_PACK10_WORLDS,
} from "./sabr-2d-worlds-pack10";
import {
  SABR_2D_PACK11_SYMBOLIC_WORLDS,
  SABR_2D_PACK11_WORLDS,
} from "./sabr-2d-worlds-pack11";
import {
  SABR_2D_PACK12_SYMBOLIC_WORLDS,
  SABR_2D_PACK12_WORLDS,
} from "./sabr-2d-worlds-pack12";
import { SABR_2D_PACK13_WORLDS } from "./sabr-2d-worlds-pack13";
import { SABR_2D_PACK14_WORLDS } from "./sabr-2d-worlds-pack14";
import {
  ALL_CINEMA_FRAMINGS,
  DAWAH_FOREGROUND_LAYERS,
  DAWAH_LIGHTING_MOODS,
  selectUniqueOpeningWorldAndLighting,
  type CinemaFramingGrammarId,
  type CreativeGenomeLedgerState,
  type DawahLightingMoodId,
  type ForegroundDepthLayerId,
} from "./creative-genome-ledger";

export type {
  Sabr2DActionId,
  Sabr2DBeatPlan,
  Sabr2DCameraMove,
  Sabr2DKufiColor,
  Sabr2DPropId,
  Sabr2DRenderStyle,
  Sabr2DStoryPlan,
  Sabr2DTransition,
  Sabr2DWeather,
  Sabr2DWorldId,
};

export interface Sabr2DWordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface BuildSabr2DStoryPlanParams {
  scriptText: string;
  totalDurationSec: number;
  titleText?: string;
  quranArabic?: string;
  wordTimings?: Sabr2DWordTiming[];
  characterMode?: "none" | "faceless_silhouettes" | "shaykh_3d_halal" | string;
  seedHint?: string;
  symbolicOnlyOverride?: boolean;
  /** Optional cross-video Creative Genome Ledger to guarantee 0% opening world+lighting repeats */
  genomeLedger?: CreativeGenomeLedgerState;
  preferredLightingMood?: DawahLightingMoodId;
}

type SabrThemeId =
  | "prayer_salah"
  | "sabr_hardship"
  | "procrastination_time"
  | "night_tawbah"
  | "struggle_jannah"
  | "guidance_quran"
  | "dunya_akhirah";

interface ThemeProfile {
  id: SabrThemeId;
  primaryThemeLabel: string;
  openingWorld: Sabr2DWorldId;
  heroWorld: Sabr2DWorldId;
  contrastWorld: Sabr2DWorldId;
  closingWorld: Sabr2DWorldId;
  worldRotation: readonly Sabr2DWorldId[];
  kufiColor: Sabr2DKufiColor;
  headerArabic: string;
  defaultArabicFloat: string;
  keywords: RegExp;
}

// ============================================================================
// STRICT SALAFI HALAL SYMBOLIC LOCK REGEXES
// ============================================================================

const PROPHET_MENTION_RE =
  /(пророк|пратеник|пейгамбер|мухаммед|мухаммад|ибрахим|муса|иса|юсуф|нух|адам|дауд|сюлейман|сулейман|юнус|якуб|аюб|айюб|исмаил|исхак|закария|яхя|лут|шуайб|салих|худ|иляс|идри[сз]|ﷺ|с\.а\.с\.|мир\s+да\s+бъде\s+с\s+него|мир\s+нему|саллаллаху|алейхи\s+(?:ва|ве|уа)\s+селлем|\bprophet\b|\bmessenger\b|\bmuhammad\b|\bibrahim\b|\bmusa\b|\bisa\b|\byusuf\b|\bnuh\b|\badam\b|\bdawud\b|\bsulayman\b|\byunus\b|\byaqub\b|\bayyub\b|\bpbuh\b)/iu;

const ANGEL_MENTION_RE =
  /(ангел|джибрил|микаил|мелек|меляик|исрафил|азраил|маляик|\bangel\b|\bjibril\b|\bmikail\b|\bgabriel\b)/iu;

const DIVINE_ESSENCE_MENTION_RE =
  /(арш|тронът\s+на\s+аллах|трона\s+на\s+аллах|ликът\s+на\s+аллах|лика\s+на\s+аллах|лицето\s+на\s+аллах|ръката\s+на\s+аллах|окото\s+на\s+аллах|същността\s+на\s+аллах|\bthrone\s+of\s+allah\b|\bface\s+of\s+allah\b|\bessence\s+of\s+allah\b)/iu;

const SAHABAH_MENTION_RE =
  /(сподвижни|радияллаху|аллах\s+да\s+е\s+доволен|абу\s+бакр|умар\s+ибн|усман\s+ибн|али\s+ибн|ибн\s+умар|ибн\s+аббас|ибн\s+масуд|абу\s+хурайра|анас\s+ибн|муаз\s+ибн|аиша|хадиджа|фатима)/iu;

const QURAN_INTRO_BEAT_RE =
  /\[КОРАН_ИНТРО\]|откровението на свещения коран|свещеният коран озарява|знаменията на аллах в златната зора/iu;

const DIRECT_VIEWER_RE =
  /(^|\s)(ти|теб|твоят|твоята|твоето|твой|вие|вас|ви|вашият|вашия|вашата|вярващият|човекът|човек|направи|спри|стани|помоли се|прочети|започни|не отлагай|помни|когато ти|когато се)(\s|[.,!?:;—–]|$)/iu;

/**
 * Only allow `action: "cradle_light"` when the spoken beat explicitly mentions birth / newborn.
 * All other reflective/opening beats use universally fitting Islamic stances (stand_humble, dua_raised, lantern_walk).
 */
const BIRTH_NEWBORN_RE =
  /(роден|раждан|бебе|новороден|майк|деня.*роди|born|newborn|baby)/iu;

const ALL_16_SABR_2D_WORLDS: readonly Sabr2DWorldId[] = [
  "sabr_sundial_courtyard",
  "sabr_hourglass_sanctuary",
  "sabr_mushaf_rehal_light",
  "sabr_opening_arch_doors",
  "sabr_fountain_ripples_night",
  "sabr_olive_cliff_dawn",
  "sabr_breaking_chains_void",
  "sabr_geometric_girih_dome",
  "sabr_mosque_courtyard",
  "sabr_storm_meadow",
  "sabr_night_room",
  "sabr_mountain_ascent",
  "sabr_desert_lantern",
  "sabr_scales_crossroads",
  "sabr_departure_hall",
  "sabr_void_stage",
];

/**
 * Pure inanimate living 60fps worlds where the animated object/architecture/nature IS the focal hero
 * (zero human silhouettes drawn — 100% Salafi symbolic animation).
 */
const PURE_INANIMATE_WORLDS: ReadonlySet<Sabr2DWorldId> = new Set<Sabr2DWorldId>([
  "sabr_hourglass_sanctuary",
  "sabr_sundial_courtyard",
  "sabr_mushaf_rehal_light",
  "sabr_breaking_chains_void",
  "sabr_opening_arch_doors",
  "sabr_fountain_ripples_night",
  "sabr_olive_cliff_dawn",
  "sabr_geometric_girih_dome",
  "sabr_rain_window_contemplation",
  "sabr_oasis_reflection_mirror",
  "sabr_ancient_library_scrolls",
  "sabr_bridge_over_mist_valley",
  "sabr_lighthouse_dark_sea",
  "sabr_cedar_roots_storm",
  "sabr_starry_compass_dunes",
  "sabr_candle_to_dawn_arch",
  "sabr_mountain_waterfall_mist",
  "sabr_crescent_minaret_dawn",
  "sabr_courtyard_colonnade_sun",
  "sabr_cracked_earth_spring",
  "sabr_desert_caravan_horizon",
  "sabr_copper_mirror_clearing",
  "sabr_qalam_ink_parchment",
  "sabr_cypress_avenue_rain",
  "sabr_stained_mihrab_rays",
  "sabr_night_sea_moonpath",
  "sabr_alpine_pines_fog",
  "sabr_sand_dunes_wind_sweep",
  "sabr_stone_steps_clouds",
  "sabr_lantern_bridge_dusk",
  "sabr_marble_basin_wudu",
  "sabr_dawn_clouds_parting",
  ...SABR_2D_PACK2_WORLDS,
  ...SABR_2D_PACK3_WORLDS,
  ...SABR_2D_PACK4_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK5_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK6_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK7_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK8_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK9_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK10_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK11_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK12_SYMBOLIC_WORLDS,
  ...SABR_2D_PACK13_WORLDS,
  ...SABR_2D_PACK14_WORLDS,
]);

const SYMBOLIC_SAFE_WORLDS: readonly Sabr2DWorldId[] = [
  "sabr_geometric_girih_dome",
  "sabr_opening_arch_doors",
  "sabr_mushaf_rehal_light",
  "sabr_fountain_ripples_night",
  "sabr_sundial_courtyard",
  "sabr_hourglass_sanctuary",
  "sabr_olive_cliff_dawn",
  "sabr_breaking_chains_void",
  "sabr_rain_window_contemplation",
  "sabr_oasis_reflection_mirror",
  "sabr_ancient_library_scrolls",
  "sabr_bridge_over_mist_valley",
  "sabr_lighthouse_dark_sea",
  "sabr_cedar_roots_storm",
  "sabr_starry_compass_dunes",
  "sabr_candle_to_dawn_arch",
  "sabr_mountain_waterfall_mist",
  "sabr_crescent_minaret_dawn",
  "sabr_courtyard_colonnade_sun",
  "sabr_cracked_earth_spring",
  "sabr_desert_caravan_horizon",
  "sabr_copper_mirror_clearing",
  "sabr_qalam_ink_parchment",
  "sabr_cypress_avenue_rain",
  "sabr_stained_mihrab_rays",
  "sabr_night_sea_moonpath",
  "sabr_alpine_pines_fog",
  "sabr_sand_dunes_wind_sweep",
  "sabr_stone_steps_clouds",
  "sabr_lantern_bridge_dusk",
  "sabr_marble_basin_wudu",
  "sabr_dawn_clouds_parting",
  ...SABR_2D_PACK2_WORLDS,
  ...SABR_2D_PACK3_WORLDS,
  ...SABR_2D_PACK4_WORLDS,
  ...SABR_2D_PACK5_WORLDS,
  ...SABR_2D_PACK6_WORLDS,
  ...SABR_2D_PACK7_WORLDS,
  ...SABR_2D_PACK8_WORLDS,
  ...SABR_2D_PACK9_WORLDS,
  ...SABR_2D_PACK10_WORLDS,
  ...SABR_2D_PACK11_WORLDS,
  ...SABR_2D_PACK12_WORLDS,
  ...SABR_2D_PACK13_WORLDS,
  ...SABR_2D_PACK14_WORLDS,
  "sabr_void_stage",
  "sabr_scales_crossroads",
  "sabr_mosque_courtyard",
  "sabr_desert_lantern",
];

// ============================================================================
// THEME PROFILES (COHESIVE MULTI-ACT ARC DEFINITIONS ACROSS ALL 16 LIVING WORLDS)
// ============================================================================

const THEME_PROFILES: readonly ThemeProfile[] = [
  {
    id: "prayer_salah",
    primaryThemeLabel: "prayer_salah",
    openingWorld: "sabr_sundial_courtyard",
    heroWorld: "sabr_mosque_courtyard",
    contrastWorld: "sabr_opening_arch_doors",
    closingWorld: "sabr_fountain_ripples_night",
    worldRotation: [
      "sabr_sundial_courtyard",
      "sabr_mosque_courtyard",
      "sabr_opening_arch_doors",
      "sabr_fountain_ripples_night",
      "sabr_mushaf_rehal_light",
      "sabr_night_room",
      "sabr_hourglass_sanctuary",
      "sabr_geometric_girih_dome",
      "sabr_olive_cliff_dawn",
      "sabr_desert_lantern",
      "sabr_void_stage",
      "sabr_scales_crossroads",
      "sabr_mountain_ascent",
      "sabr_storm_meadow",
    ],
    kufiColor: "emerald",
    headerArabic: "اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ",
    defaultArabicFloat: "حَيَّ عَلَى الصَّلَاةِ",
    keywords:
      /(намаз|езан|азан|джами|суджуд|руку|фаджр|сутрешн|абдест|кибла|молитв|поклони|салях|салат|петъч|дуа|salah|adhan|prayer|masjid|mosque|fajr|sujood|dua|صلاة|أذان)/giu,
  },
  {
    id: "sabr_hardship",
    primaryThemeLabel: "sabr_hardship",
    openingWorld: "sabr_storm_meadow",
    heroWorld: "sabr_breaking_chains_void",
    contrastWorld: "sabr_olive_cliff_dawn",
    closingWorld: "sabr_opening_arch_doors",
    worldRotation: [
      "sabr_storm_meadow",
      "sabr_breaking_chains_void",
      "sabr_olive_cliff_dawn",
      "sabr_mountain_ascent",
      "sabr_opening_arch_doors",
      "sabr_fountain_ripples_night",
      "sabr_desert_lantern",
      "sabr_mushaf_rehal_light",
      "sabr_mosque_courtyard",
      "sabr_geometric_girih_dome",
      "sabr_void_stage",
      "sabr_night_room",
      "sabr_hourglass_sanctuary",
      "sabr_scales_crossroads",
    ],
    kufiColor: "gold",
    headerArabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    defaultArabicFloat: "صَبْر",
    keywords:
      /(сабр|сабър|търпен|изпитан|буря|дъжд|болка|сълз|трудн|дълг|отхвърл|изморен|уморен|рухва|тежко|страдан|утеха|облекчен|преминава|sabr|patience|hardship|storm|trial|debt|rejection|pain|صبر)/giu,
  },
  {
    id: "procrastination_time",
    primaryThemeLabel: "procrastination_time",
    openingWorld: "sabr_hourglass_sanctuary",
    heroWorld: "sabr_departure_hall",
    contrastWorld: "sabr_sundial_courtyard",
    closingWorld: "sabr_opening_arch_doors",
    worldRotation: [
      "sabr_hourglass_sanctuary",
      "sabr_departure_hall",
      "sabr_sundial_courtyard",
      "sabr_scales_crossroads",
      "sabr_opening_arch_doors",
      "sabr_night_room",
      "sabr_mosque_courtyard",
      "sabr_mushaf_rehal_light",
      "sabr_olive_cliff_dawn",
      "sabr_desert_lantern",
      "sabr_geometric_girih_dome",
      "sabr_void_stage",
      "sabr_mountain_ascent",
      "sabr_storm_meadow",
    ],
    kufiColor: "terracotta",
    headerArabic: "وَالْعَصْرِ",
    defaultArabicFloat: "اللَّهُ أَكْبَرُ",
    keywords:
      /(отлага|по-късно|утре|хадж|възраст|годин|време|часовник|бързай|закъсн|чака|младост|старост|смърт|кратък|догодина|мека|кааба|уредя|hajj|age|later|settled|procrastin|time|clock|waiting|tomorrow)/giu,
  },
  {
    id: "night_tawbah",
    primaryThemeLabel: "night_tawbah",
    openingWorld: "sabr_fountain_ripples_night",
    heroWorld: "sabr_night_room",
    contrastWorld: "sabr_opening_arch_doors",
    closingWorld: "sabr_olive_cliff_dawn",
    worldRotation: [
      "sabr_fountain_ripples_night",
      "sabr_night_room",
      "sabr_mushaf_rehal_light",
      "sabr_opening_arch_doors",
      "sabr_breaking_chains_void",
      "sabr_mosque_courtyard",
      "sabr_olive_cliff_dawn",
      "sabr_desert_lantern",
      "sabr_geometric_girih_dome",
      "sabr_hourglass_sanctuary",
      "sabr_void_stage",
      "sabr_scales_crossroads",
      "sabr_storm_meadow",
      "sabr_mountain_ascent",
    ],
    kufiColor: "teal",
    headerArabic: "أَسْتَغْفِرُ اللَّهَ",
    defaultArabicFloat: "أَسْتَغْفِرُ اللَّهَ",
    keywords:
      /(нощ|тахаджуд|тауба|покаян|грях|грехов|телефон|екран|скрол|изкушен|сън|стая|тайно|прошк|опрощ|истигфар|тъмно|сам|tahajjud|tawbah|sin|phone|scroll|night|forgive|repent|أستغفر)/giu,
  },
  {
    id: "struggle_jannah",
    primaryThemeLabel: "struggle_jannah",
    openingWorld: "sabr_mountain_ascent",
    heroWorld: "sabr_olive_cliff_dawn",
    contrastWorld: "sabr_breaking_chains_void",
    closingWorld: "sabr_opening_arch_doors",
    worldRotation: [
      "sabr_mountain_ascent",
      "sabr_olive_cliff_dawn",
      "sabr_breaking_chains_void",
      "sabr_opening_arch_doors",
      "sabr_storm_meadow",
      "sabr_desert_lantern",
      "sabr_mosque_courtyard",
      "sabr_sundial_courtyard",
      "sabr_mushaf_rehal_light",
      "sabr_geometric_girih_dome",
      "sabr_scales_crossroads",
      "sabr_void_stage",
      "sabr_fountain_ripples_night",
      "sabr_night_room",
    ],
    kufiColor: "gold",
    headerArabic: "الْحَمْدُ لِلَّهِ",
    defaultArabicFloat: "الْحَمْدُ لِلَّهِ",
    keywords:
      /(изкач|планин|връх|рай|дженнет|товар|бреме|усилие|борба|постоянств|истикама|стъпк|нагоре|стръм|победа|награда|jannah|climb|mountain|burden|struggle|effort|paradise)/giu,
  },
  {
    id: "guidance_quran",
    primaryThemeLabel: "guidance_quran",
    openingWorld: "sabr_mushaf_rehal_light",
    heroWorld: "sabr_geometric_girih_dome",
    contrastWorld: "sabr_opening_arch_doors",
    closingWorld: "sabr_fountain_ripples_night",
    worldRotation: [
      "sabr_mushaf_rehal_light",
      "sabr_geometric_girih_dome",
      "sabr_mosque_courtyard",
      "sabr_opening_arch_doors",
      "sabr_fountain_ripples_night",
      "sabr_sundial_courtyard",
      "sabr_desert_lantern",
      "sabr_olive_cliff_dawn",
      "sabr_night_room",
      "sabr_hourglass_sanctuary",
      "sabr_scales_crossroads",
      "sabr_mountain_ascent",
      "sabr_void_stage",
      "sabr_storm_meadow",
    ],
    kufiColor: "emerald",
    headerArabic: "سُبْحَانَ اللَّهِ",
    defaultArabicFloat: "سُبْحَانَ اللَّهِ",
    keywords:
      /(коран|аят|сура|нур|светлин|сърц|фенер|пустин|напътств|хидая|знани|сунна|зикр|споменаван|чете|книга|сакина|покой|мир|quran|nur|light|heart|guidance|lantern|dhikr|قرآن|نور)/giu,
  },
  {
    id: "dunya_akhirah",
    primaryThemeLabel: "dunya_akhirah",
    openingWorld: "sabr_scales_crossroads",
    heroWorld: "sabr_hourglass_sanctuary",
    contrastWorld: "sabr_geometric_girih_dome",
    closingWorld: "sabr_opening_arch_doors",
    worldRotation: [
      "sabr_scales_crossroads",
      "sabr_hourglass_sanctuary",
      "sabr_geometric_girih_dome",
      "sabr_opening_arch_doors",
      "sabr_sundial_courtyard",
      "sabr_breaking_chains_void",
      "sabr_mosque_courtyard",
      "sabr_mushaf_rehal_light",
      "sabr_olive_cliff_dawn",
      "sabr_fountain_ripples_night",
      "sabr_desert_lantern",
      "sabr_departure_hall",
      "sabr_mountain_ascent",
      "sabr_void_stage",
    ],
    kufiColor: "gold",
    headerArabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    defaultArabicFloat: "سُبْحَانَ اللَّهِ",
    keywords:
      /(дунйа|дуня|ахира|везна|мизан|съден|отчет|таухид|единобож|кръстопът|избор|дела|вечно|временно|истин|лъжа|ширк|справедлив|dunya|akhirah|mizan|scales|tawheed|judgment|accountability|crossroads)/giu,
  },
];

// ============================================================================
// DETERMINISTIC UTILITIES
// ============================================================================

function hashString32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function countMatches(re: RegExp, text: string): number {
  const m = text.match(re);
  return m ? m.length : 0;
}

function detectDominantTheme(fullText: string, titleText: string | undefined, seed: number): ThemeProfile {
  const titleWeighted = `${titleText || ""} ${titleText || ""}`.trim();
  const combined = `${titleWeighted} ${fullText}`.trim();

  let best: ThemeProfile = THEME_PROFILES[1]; // default sabr_hardship
  let bestScore = -1;

  for (const profile of THEME_PROFILES) {
    const titleHits = titleWeighted ? countMatches(profile.keywords, titleWeighted) * 2.5 : 0;
    const bodyHits = countMatches(profile.keywords, fullText);
    const score = titleHits + bodyHits;
    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }

  if (bestScore <= 0) {
    // Deterministic fallback among timeless core themes
    const fallbackOrder: ThemeProfile[] = [
      THEME_PROFILES[1], // sabr_hardship
      THEME_PROFILES[5], // guidance_quran
      THEME_PROFILES[0], // prayer_salah
      THEME_PROFILES[6], // dunya_akhirah
    ];
    return fallbackOrder[seed % fallbackOrder.length];
  }

  return best;
}

function isBeatSymbolicLocked(
  beatText: string,
  titleText: string | undefined,
  globalSymbolicOnly: boolean,
): boolean {
  if (globalSymbolicOnly) return true;
  const text = beatText || "";
  if (
    PROPHET_MENTION_RE.test(text) ||
    ANGEL_MENTION_RE.test(text) ||
    DIVINE_ESSENCE_MENTION_RE.test(text) ||
    SAHABAH_MENTION_RE.test(text) ||
    QURAN_INTRO_BEAT_RE.test(text)
  ) {
    return true;
  }
  if (
    titleText &&
    (PROPHET_MENTION_RE.test(titleText) || ANGEL_MENTION_RE.test(titleText)) &&
    !DIRECT_VIEWER_RE.test(text)
  ) {
    return true;
  }
  return false;
}

// ============================================================================
// BEAT TIMING & CLAUSE CHUNKING (2.0s–3.8s, MIN 4 BEATS, MAX 24 BEATS)
// ============================================================================

interface RawBeatSlice {
  text: string;
  startSec: number;
  endSec: number;
  isQuranLeadIn?: boolean;
}

const BG_CONJUNCTION_RE =
  /^(и|но|а|или|че|когато|защото|затова|който|която|които|където|докато|сякаш|ако|преди|след|само|обаче|вместо)$/iu;

function normalizeWordTimings(
  raw: Sabr2DWordTiming[] | undefined,
): Array<{ word: string; startSec: number; endSec: number }> {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const out: Array<{ word: string; startSec: number; endSec: number }> = [];
  for (const w of raw) {
    if (!w || typeof w.word !== "string") continue;
    const word = w.word.trim();
    if (!word) continue;
    const startSec = Number((w as any).startSec ?? (w as any).start);
    const endSec = Number((w as any).endSec ?? (w as any).end ?? startSec + 0.25);
    if (!Number.isFinite(startSec)) continue;
    out.push({
      word,
      startSec: Math.max(0, startSec),
      endSec: Math.max(startSec + 0.05, Number.isFinite(endSec) ? endSec : startSec + 0.25),
    });
  }
  out.sort((a, b) => a.startSec - b.startSec);
  return out;
}

function buildBeatsFromWordTimings(
  timings: Array<{ word: string; startSec: number; endSec: number }>,
  totalDurationSec: number,
  quranArabic?: string,
): RawBeatSlice[] {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 30);
  const slices: RawBeatSlice[] = [];

  // 1. Optional Quran recitation lead-in before first Bulgarian spoken word
  const firstStart = timings[0]?.startSec ?? 0;
  const hasLeadIn = firstStart >= 2.4;
  if (hasLeadIn) {
    const introBeats = clamp(Math.round(firstStart / 3.0), 1, 4);
    const step = firstStart / introBeats;
    const introLabel = quranArabic ? "[КОРАН_ИНТРО] Откровението на Свещения Коран" : "[КОРАН_ИНТРО]";
    for (let i = 0; i < introBeats; i++) {
      slices.push({
        text: introLabel,
        startSec: i * step,
        endSec: i === introBeats - 1 ? firstStart : (i + 1) * step,
        isQuranLeadIn: true,
      });
    }
  }

  // 2. Rhythmic clause-level chunking locked to word boundaries (target 2.0s–3.8s)
  let curWords: string[] = [];
  let curStart = hasLeadIn ? firstStart : 0;

  for (let i = 0; i < timings.length; i++) {
    const w = timings[i];
    if (curWords.length === 0) {
      curStart = i === 0 ? (hasLeadIn ? firstStart : 0) : w.startSec;
    }
    curWords.push(w.word);

    const next = timings[i + 1];
    const gap = next ? next.startSec - w.endSec : 0;
    const durSoFar = w.endSec - curStart;
    const remaining = timings.length - 1 - i;

    const endsSentence = /[.!?…;]$/.test(w.word);
    const isShortPunchSentence = endsSentence && durSoFar >= 1.25 && curWords.length <= 4;
    const strongPause = gap >= 0.24 && durSoFar >= 1.65 && curWords.length >= 2;
    const commaBreak = /[,:—–]$/.test(w.word) && durSoFar >= 1.80 && remaining >= 2;
    const conjBreak =
      Boolean(next) &&
      durSoFar >= 2.15 &&
      curWords.length >= 4 &&
      remaining >= 3 &&
      BG_CONJUNCTION_RE.test(next.word);
    const maxBeatBreak = Boolean(next) && durSoFar >= 2.95 && curWords.length >= 3 && remaining >= 2;

    if (!next || endsSentence || isShortPunchSentence || strongPause || commaBreak || conjBreak || maxBeatBreak) {
      const endSec = next ? Math.max(curStart + 0.35, next.startSec) : safeTotal;
      slices.push({
        text: curWords.join(" ").trim(),
        startSec: curStart,
        endSec: Math.min(safeTotal, endSec),
      });
      curWords = [];
    }
  }

  if (curWords.length > 0) {
    slices.push({
      text: curWords.join(" ").trim(),
      startSec: curStart,
      endSec: safeTotal,
    });
  }

  return balanceBeatSlices(slices, safeTotal);
}

function buildBeatsFromScriptText(scriptText: string, totalDurationSec: number): RawBeatSlice[] {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 30);
  const cleaned = String(scriptText || "")
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    const count = clamp(Math.round(safeTotal / 2.65), 4, 10);
    const step = safeTotal / count;
    return Array.from({ length: count }, (_, i) => ({
      text: "Ислямско напомняне",
      startSec: Number((i * step).toFixed(3)),
      endSec: Number((i === count - 1 ? safeTotal : (i + 1) * step).toFixed(3)),
    }));
  }

  // Split by sentences first, then subdivide long sentences at commas/conjunctions
  const rawSentences = cleaned
    .split(/(?<=[.!?…;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const clauses: string[] = [];
  for (const sent of rawSentences) {
    const words = sent.split(/\s+/).filter(Boolean);
    if (words.length <= 10) {
      clauses.push(sent);
      continue;
    }
    const subParts = sent
      .split(/(?<=[,:—–])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of subParts) {
      const pWords = part.split(/\s+/).filter(Boolean);
      if (pWords.length <= 10) {
        clauses.push(part);
      } else {
        const chunks = Math.ceil(pWords.length / 7);
        const perChunk = Math.ceil(pWords.length / chunks);
        for (let c = 0; c < pWords.length; c += perChunk) {
          clauses.push(pWords.slice(c, c + perChunk).join(" "));
        }
      }
    }
  }

  const targetCount = clamp(Math.round(safeTotal / 2.10), 4, 40);

  // If fewer clauses than min 4 (or longer than 2.95s each), split longest clauses for richer visual frame density
  while (
    clauses.length < 40 &&
    (clauses.length < 4 || (clauses.length < targetCount && safeTotal / clauses.length > 2.95))
  ) {
    let longestIdx = 0;
    let longestWords = 0;
    for (let i = 0; i < clauses.length; i++) {
      const wc = clauses[i].split(/\s+/).filter(Boolean).length;
      if (wc > longestWords) {
        longestWords = wc;
        longestIdx = i;
      }
    }
    if (longestWords < 4) break;
    const words = clauses[longestIdx].split(/\s+/).filter(Boolean);
    // Prefer splitting right before a Bulgarian conjunction near midpoint
    let splitAt = Math.floor(words.length / 2);
    for (let k = Math.max(2, splitAt - 2); k <= Math.min(words.length - 2, splitAt + 2); k++) {
      if (BG_CONJUNCTION_RE.test(words[k])) {
        splitAt = k;
        break;
      }
    }
    clauses.splice(longestIdx, 1, words.slice(0, splitAt).join(" "), words.slice(splitAt).join(" "));
  }

  // If still fewer than 4 clauses (very tiny input), duplicate/pad safely across 4 rhythmic beats
  while (clauses.length < 4) {
    clauses.push(clauses[clauses.length - 1] || cleaned);
  }

  // Weight durations by word count + gentle floor so beats feel natural
  const weights = clauses.map((c) => Math.max(2.5, c.split(/\s+/).filter(Boolean).length));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || clauses.length;
  let cursor = 0;
  const rawSlices: RawBeatSlice[] = clauses.map((text, idx) => {
    const dur = (weights[idx] / totalWeight) * safeTotal;
    const startSec = cursor;
    const endSec = idx === clauses.length - 1 ? safeTotal : Math.min(safeTotal, cursor + dur);
    cursor = endSec;
    return { text, startSec, endSec };
  });

  return balanceBeatSlices(rawSlices, safeTotal);
}

function balanceBeatSlices(input: RawBeatSlice[], safeTotal: number): RawBeatSlice[] {
  const slices = input.map((s) => ({ ...s }));

  // 1. Split overly long beats (> 1.06s) if under max 168 beats for denser, tighter visual cadence (Pass 66)
  let guard = 0;
  while (slices.length < 168 && guard++ < 168) {
    let longestIdx = -1;
    let longestDur = 0;
    for (let i = 0; i < slices.length; i++) {
      const d = slices[i].endSec - slices[i].startSec;
      if (d > longestDur) {
        longestDur = d;
        longestIdx = i;
      }
    }
    if (longestIdx === -1 || (longestDur <= 1.00 && slices.length >= 4)) break;
    if (longestDur < 0.73) break;

    const target = slices[longestIdx];
    const words = target.text.split(/\s+/).filter(Boolean);
    const midTime = (target.startSec + target.endSec) / 2;
    if (words.length >= 4) {
      const midW = Math.floor(words.length / 2);
      slices.splice(
        longestIdx,
        1,
        {
          text: words.slice(0, midW).join(" "),
          startSec: target.startSec,
          endSec: midTime,
          isQuranLeadIn: target.isQuranLeadIn,
        },
        {
          text: words.slice(midW).join(" "),
          startSec: midTime,
          endSec: target.endSec,
          isQuranLeadIn: target.isQuranLeadIn,
        },
      );
    } else {
      slices.splice(
        longestIdx,
        1,
        {
          text: target.text,
          startSec: target.startSec,
          endSec: midTime,
          isQuranLeadIn: target.isQuranLeadIn,
        },
        {
          text: target.text,
          startSec: midTime,
          endSec: target.endSec,
          isQuranLeadIn: target.isQuranLeadIn,
        },
      );
    }
  }

  // 2. Merge ultra-short beats (< 0.68s) or exceed max 296 beats (preserve >= 4 beats)
  while (slices.length > 4) {
    let shortestIdx = -1;
    let shortestDur = Infinity;
    for (let i = 0; i < slices.length; i++) {
      const d = slices[i].endSec - slices[i].startSec;
      if (d < shortestDur) {
        shortestDur = d;
        shortestIdx = i;
      }
    }
    const needTrim = slices.length > 296;
    const isTooShort = shortestDur < 0.68;
    if (!needTrim && !isTooShort) break;
    if (shortestIdx === -1) break;

    // Never merge a Quran lead-in into spoken Bulgarian if there's another neighbor, unless >24
    const canMergePrev =
      shortestIdx > 0 &&
      (Boolean(slices[shortestIdx - 1].isQuranLeadIn) === Boolean(slices[shortestIdx].isQuranLeadIn) || needTrim);
    const canMergeNext =
      shortestIdx < slices.length - 1 &&
      (Boolean(slices[shortestIdx + 1].isQuranLeadIn) === Boolean(slices[shortestIdx].isQuranLeadIn) || needTrim);

    let mergeInto: "prev" | "next";
    if (canMergePrev && canMergeNext) {
      const prevDur = slices[shortestIdx - 1].endSec - slices[shortestIdx - 1].startSec;
      const nextDur = slices[shortestIdx + 1].endSec - slices[shortestIdx + 1].startSec;
      mergeInto = prevDur <= nextDur ? "prev" : "next";
    } else if (canMergePrev) {
      mergeInto = "prev";
    } else if (canMergeNext) {
      mergeInto = "next";
    } else {
      // Both sides differ in lead-in status and <=24 beats -> stop merging
      if (!needTrim) break;
      mergeInto = shortestIdx > 0 ? "prev" : "next";
    }

    if (mergeInto === "prev") {
      const prev = slices[shortestIdx - 1];
      const cur = slices[shortestIdx];
      prev.text = prev.text === cur.text ? prev.text : `${prev.text} ${cur.text}`.trim();
      prev.endSec = cur.endSec;
      slices.splice(shortestIdx, 1);
    } else {
      const cur = slices[shortestIdx];
      const next = slices[shortestIdx + 1];
      next.text = cur.text === next.text ? next.text : `${cur.text} ${next.text}`.trim();
      next.startSec = cur.startSec;
      slices.splice(shortestIdx, 1);
    }
  }

  // 3. Enforce strict contiguous [0, safeTotal] timeline with 0 gaps
  if (slices.length > 0) {
    slices[0].startSec = 0;
    slices[slices.length - 1].endSec = safeTotal;
    for (let i = 1; i < slices.length; i++) {
      const boundary = Math.max(slices[i - 1].startSec + 0.5, Number(slices[i].startSec.toFixed(3)));
      slices[i - 1].endSec = boundary;
      slices[i].startSec = boundary;
    }
    slices[slices.length - 1].endSec = Number(safeTotal.toFixed(3));
  }

  return slices.map((s) => ({
    ...s,
    startSec: Number(s.startSec.toFixed(3)),
    endSec: Number(s.endSec.toFixed(3)),
  }));
}

// ============================================================================
// 1:1 SEMANTIC BEAT CHOREOGRAPHY
// ============================================================================

function detectStrongSemanticWorld(text: string): Sabr2DWorldId | null {
  const low = text.toLowerCase();
  if (/(перл[аи]|бисер.*дълбин|мидена\s+черупк|търпени.*перла|pearl.*shell)/iu.test(low)) {
    return "sabr_pearl_forming_inside_deep_shell";
  }
  if (/(счупен.*съд.*злат|разбит.*сърц.*изцел|пукнатин.*злат|mended.*gold|cracked.*vessel)/iu.test(low)) {
    return "sabr_cracked_ceramic_mended_with_liquid_gold";
  }
  if (/(котва|непоклатим.*буря|здрав.*котва|anchor.*tempest|steadfast.*anchor)/iu.test(low)) {
    return "sabr_anchor_holding_fast_in_tempest_waves";
  }
  if (/(мишкат|ниша.*светилник|светлина\s+върху\s+светлина|сура.*нур.*стъклен|mishkat|light\s+upon\s+light)/iu.test(low)) {
    return "sabr_olive_oil_lamp_glass_niche_ayah_verse";
  }
  if (/(дълбок.*корен.*подзем|скрит.*извор.*корен|корени.*пият|roots.*aquifer)/iu.test(low)) {
    return "sabr_roots_drinking_hidden_underground_aquifer";
  }
  if (/(крепост.*планин|цитадел.*буря|непоклатим.*крепост|mountain\s+citadel)/iu.test(low)) {
    return "sabr_storm_lightning_revealing_mountain_citadel";
  }
  if (/(пясъчн.*буря.*камък|пътепоказател|ориентир.*пустин|sandstorm.*waystone)/iu.test(low)) {
    return "sabr_sandstorm_clearing_over_inscribed_waystone";
  }
  if (/(капка\s+роса|роса.*листо|утринн.*роса|dew\s*drop.*leaf)/iu.test(low)) {
    return "sabr_dew_drop_on_leaf_reflecting_dawn_arch";
  }
  if (/(самарканд|регистан|тюркоазен\s+купол|samarkand|registan)/iu.test(low)) {
    return "sabr_samarkand_turquoise_registan_courtyard";
  }
  if (/(родоп.*чешм|каменн.*чешм|планинск.*извор.*чешм|rhodope.*fountain|stone\s+fountain)/iu.test(low)) {
    return "sabr_rhodope_stone_fountain_pine_dawn";
  }
  if (/(палмов.*кладенец|фурм.*градин|мединск.*палм|medina\s+palm|date\s+orchard)/iu.test(low)) {
    return "sabr_medina_palm_well_stone_enclosure";
  }
  if (/(акведукт|каменн.*арки.*долин|aqueduct)/iu.test(low)) {
    return "sabr_limestone_aqueduct_olive_valley";
  }
  if (/(везн.*мизан|мизан.*равновеси|точно.*мерил|справедлив.*везн|mizan\s+scale|even\s+balance)/iu.test(low)) {
    return "sabr_brass_mizan_scales_settling_equilibrium";
  }
  if (/(затъмнен|корона.*светлин|пръстен.*затъмнен|eclipse\s+corona)/iu.test(low)) {
    return "sabr_eclipse_corona_revealing_golden_ring";
  }
  if (/(сух.*клон.*разлиств|маслинов.*клон.*листа|budding\s+olive\s+branch)/iu.test(low)) {
    return "sabr_dry_olive_branch_budding_emerald_leaves";
  }
  if (/(тежк.*железн.*порта|железн.*врат.*градин|iron\s+gate.*orchard)/iu.test(low)) {
    return "sabr_heavy_iron_gate_unbolting_to_orchard_dawn";
  }
  if (/(плаващ.*пясък.*скал|твърд.*основ.*скал|bedrock\s+pillar|shifting\s+sand.*bedrock)/iu.test(low)) {
    return "sabr_sinking_sand_vs_firm_bedrock_pillars";
  }
  if (/(златн.*нишк.*кърп|съшива.*разкъсан|golden\s+threads.*mend)/iu.test(low)) {
    return "sabr_woven_golden_threads_mending_torn_cloth";
  }
  if (/(геод|кристал.*вътрешн.*светлин|камък.*кристал.*вътре|crystalline\s+geode)/iu.test(low)) {
    return "sabr_crystalline_geode_opening_inner_noor";
  }
  if (/(кордоб|двойн.*арки|червено.*бели.*арки|cordoba.*arch)/iu.test(low)) {
    return "sabr_cordoba_red_white_double_arch_hall";
  }
  if (/(босфор|мъглив.*бряг.*минарет|мрамор.*кей|bosporus)/iu.test(low)) {
    return "sabr_bosporus_marble_quay_minaret_mist";
  }
  if (/(ръкопис.*подвърз|книговез|древн.*фолио|manuscript\s+bindery)/iu.test(low)) {
    return "sabr_ancient_manuscript_bindery_arch_alcove";
  }
  if (/(канат|напоител.*канал.*палм|qanat)/iu.test(low)) {
    return "sabr_oasis_qanat_stone_channel_palm_grove";
  }
  if (/(пясъчен.*часовник.*звезд|времето.*изтича.*звезд|hourglass.*stars)/iu.test(low)) {
    return "sabr_hourglass_amber_sand_turning_to_stars";
  }
  if (/(разчуп.*оков|вериг.*златн.*прах|свобод.*от.*грех|shatter.*chains)/iu.test(low)) {
    return "sabr_iron_chains_shattering_into_gold_motes";
  }
  if (/(напукан.*земя.*извор|мъртв.*сърц.*съжив|cracked.*clay.*spring)/iu.test(low)) {
    return "sabr_cracked_desert_clay_blooming_spring";
  }
  if (/(астролаб.*кръгов|небесн.*орбит.*светлин|astrolabe.*rings)/iu.test(low)) {
    return "sabr_brass_astrolabe_rings_aligning_noor";
  }
  if (/(облац.*разпръс.*фаджр|буря.*зора.*хоризонт|storm.*parting.*fajr)/iu.test(low)) {
    return "sabr_storm_clouds_parting_to_fajr_horizon";
  }
  if (/(каменен.*мост.*пропаст|правият.*път.*мост|stone\s+bridge.*chasm)/iu.test(low)) {
    return "sabr_ancient_stone_bridge_across_dark_chasm";
  }
  if (/(пламък.*умнож|садака.*джария.*фенер|multiplying.*lantern)/iu.test(low)) {
    return "sabr_twin_lantern_flame_multiplying_darkness";
  }
  if (/(шадърван.*прелива|мраморен.*фонтан.*берекет|overflowing.*fountain)/iu.test(low)) {
    return "sabr_carved_marble_fountain_overflowing_tiers";
  }
  if (/(кедр.*корен.*скал|дълбок.*корен.*вяр|cedar\s+roots.*cliff)/iu.test(low)) {
    return "sabr_weathered_cedar_roots_anchoring_cliff";
  }
  if (/(капка.*мастил.*розет|геометрич.*звезд.*мастил|ink\s+drop.*rosette)/iu.test(low)) {
    return "sabr_ink_drop_blooming_geometric_rosette";
  }
  if (/(тунел.*долин.*облекчен|след.*трудност.*леснот|tunnel.*emerald\s+valley)/iu.test(low)) {
    return "sabr_mountain_tunnel_opening_to_emerald_valley";
  }
  if (/(хилял|полумесец.*дюн|рамадан.*полумесец|crescent\s+hilal.*dunes)/iu.test(low)) {
    return "sabr_crescent_hilal_rising_over_calm_dunes";
  }
  if (/(кайруан|kairouan)/iu.test(low)) {
    return "sabr_kairouan_great_mosque_ribbed_courtyard";
  }
  if (/(фес.*двор|карауийн|fez.*courtyard)/iu.test(low)) {
    return "sabr_fez_al_qarawiyyin_emerald_tiled_court";
  }
  if (/(исфахан|мукарнас.*кобалт|isfahan.*iwan)/iu.test(low)) {
    return "sabr_isfahan_shah_mosaic_cobalt_iwan";
  }
  if (/(пловдив|старин.*улиц.*еркер|българск.*възрожден|old\s+town.*cobble)/iu.test(low)) {
    return "sabr_plovdiv_old_town_cobble_baywindow_lane";
  }
  if (/(калем.*светлин|калиграф.*дъг|перо.*изписв|reed\s+pen.*noor)/iu.test(low)) {
    return "sabr_calligraphy_reed_pen_tracing_noor_arc";
  }
  if (/(катинар.*отключ|заключен.*врат.*лъч|padlock.*golden)/iu.test(low)) {
    return "sabr_locked_brass_padlock_opening_golden_rays";
  }
  if (/(семе.*скал|покълн.*камък|живот.*скал|seed.*sprouting.*rock)/iu.test(low)) {
    return "sabr_single_seed_sprouting_through_dark_rock";
  }
  if (/(буря.*море.*утихв|вълни.*огледал|сакин.*море|waves.*calming.*mirror)/iu.test(low)) {
    return "sabr_stormy_waves_calming_into_mirror_horizon";
  }
  if (/(есенн.*лист.*вечнозелен|дунйа.*отминав.*кедър|autumn\s+leaves.*evergreen)/iu.test(low)) {
    return "sabr_falling_autumn_leaves_revealing_evergreen_pine";
  }
  if (/(водно.*колел|нория|садака.*джария.*вода|waterwheel.*channels)/iu.test(low)) {
    return "sabr_ancient_waterwheel_turning_golden_channels";
  }
  if (/(облац.*пълнолун|луна.*зад.*облац|cloud.*dissolving.*moon)/iu.test(low)) {
    return "sabr_dark_cloud_veil_dissolving_over_full_moon";
  }
  if (/(лабиринт.*прав.*път|сират.*ал.*мустаким|labyrinth.*straight\s+path)/iu.test(low)) {
    return "sabr_stone_labyrinth_illuminating_straight_path";
  }
  if (/(закален.*стоман|изпитани.*каляв.*сърц|forged\s+steel.*quenched)/iu.test(low)) {
    return "sabr_forged_steel_quenched_rising_steam_glow";
  }
  if (/(кладенец.*коф|чиста.*вода.*кладенец|well\s+rope.*pure\s+water)/iu.test(low)) {
    return "sabr_twin_buckets_well_rope_lifting_pure_water";
  }
  if (/(счупен.*глин.*мозайк|аллах.*лекув.*счупен|pottery\s+shards.*mosaic)/iu.test(low)) {
    return "sabr_broken_pottery_shards_forming_mosaic_star";
  }
  if (/(фар.*нощн.*море|светлин.*фар.*настав|lighthouse.*fresnel)/iu.test(low)) {
    return "sabr_lighthouse_fresnel_beam_sweeping_night_sea";
  }
  if (/(бухара|калян|bukhara)/iu.test(low)) {
    return "sabr_bukhara_kalyan_brick_arcade_twilight";
  }
  if (/(одрин|селимие|edirne)/iu.test(low)) {
    return "sabr_edirne_selimiye_marble_courtyard_rain";
  }
  if (/(мостар|стари.*мост|mostar)/iu.test(low)) {
    return "sabr_mostar_stone_arch_river_mist_dawn";
  }
  if (/(тимбукту|санкоре|tombouctou|timbuktu)/iu.test(low)) {
    return "sabr_tombouctou_sankore_earth_library_court";
  }
  if (/(триград|родоп.*ждрел|trigrad)/iu.test(low)) {
    return "sabr_rhodope_trigrad_gorge_stone_bridge_fog";
  }
  if (/(сараево|башчарш|себил|sarajevo|sebilj)/iu.test(low)) {
    return "sabr_sarajevo_bascarsija_sebilj_lantern_evening";
  }
  if (/(хива|ичан.*кала|khiva)/iu.test(low)) {
    return "sabr_khiva_ichan_qala_turquoise_tower_lane";
  }
  if (/(уади.*рам|червен.*каньон|wadi\s+rum)/iu.test(low)) {
    return "sabr_wadi_rum_red_sandstone_canyon_camp";
  }
  if (/(бухара.*минарет|калян.*зора|bukhara.*minaret)/iu.test(low)) {
    return "sabr_bukhara_kalyan_brick_minaret_dawn";
  }
  if (/(одрин.*витраж|селимие.*аркад|edirne.*stained)/iu.test(low)) {
    return "sabr_edirne_selimiye_stained_glass_arcade";
  }
  if (/(тарим|хадрамаут|tarim.*courtyard)/iu.test(low)) {
    return "sabr_tarim_hadhramaut_whitewashed_lime_courtyard";
  }
  if (/(сараево.*мед|башчаршия.*улиц|sarajevo.*copper)/iu.test(low)) {
    return "sabr_sarajevo_bascarsija_copper_lane_dusk";
  }
  if (/(низва|оман.*крепост|nizwa.*fort)/iu.test(low)) {
    return "sabr_nizwa_oman_fort_ochre_terrace_palm";
  }
  if (/(мединат.*захра|madinat\s+al\s+zahra)/iu.test(low)) {
    return "sabr_cordoba_madinat_al_zahra_marble_colonnade";
  }
  if (/(коня.*каратай|селджук.*портал|konya.*karatay)/iu.test(low)) {
    return "sabr_konya_karatay_turquoise_tile_portal";
  }
  if (/(кападокия|скалн.*долин.*фаджр|cappadocia.*arch)/iu.test(low)) {
    return "sabr_cappadocia_tuff_stone_arch_valley_fajr";
  }
  if (/(алжир.*касба|бели.*стъпал.*арк|algiers.*casbah)/iu.test(low)) {
    return "sabr_algiers_casbah_white_stepped_archway";
  }
  if (/(хива.*колони|дървен.*колони.*зал|khiva.*pillar)/iu.test(low)) {
    return "sabr_khiva_ichan_qala_carved_pillar_hall";
  }
  if (/(родоп.*джами.*сняг|дървен.*минарет.*сняг|rhodope.*snow.*courtyard)/iu.test(low)) {
    return "sabr_rhodope_wooden_mosque_snow_courtyard";
  }
  if (/(слънчев.*часовник.*намаз|сянка.*дъг|brass.*sundial.*prayer)/iu.test(low)) {
    return "sabr_brass_sundial_shadow_sweeping_prayer_arc";
  }
  if (/(воденичен.*камък|мелниц.*жито|златно.*брашно|millstone.*wheat)/iu.test(low)) {
    return "sabr_millstone_grinding_wheat_into_golden_flour";
  }
  if (/(разгъва.*свитък.*изумруд|свитък.*нур|scroll.*unfurling.*noor)/iu.test(low)) {
    return "sabr_sealed_scroll_unfurling_emerald_noor";
  }
  if (/(река.*дълбае.*гранит|каньон.*търпени|river.*carving.*granite)/iu.test(low)) {
    return "sabr_river_carving_canyon_through_granite";
  }
  if (/(роза.*ветров.*звезд|полярн.*звезд.*компас|compass\s+rose.*stars)/iu.test(low)) {
    return "sabr_compass_rose_locking_true_north_stars";
  }
  if (/(акаци.*разцъф.*дъжд|пустин.*дърво.*дъжд|desert\s+acacia.*rain)/iu.test(low)) {
    return "sabr_desert_acacia_blossoming_after_night_rain";
  }
  if (/(акведукт.*чист.*поток|каменни.*арки.*вода|arched.*aqueduct)/iu.test(low)) {
    return "sabr_arched_aqueduct_carrying_pure_stream";
  }
  if (/(машраби.*звезд.*мандал|решетк.*светлин.*звезд|mashrabiya.*mandala)/iu.test(low)) {
    return "sabr_lattice_mashrabiya_casting_star_mandala";
  }
  if (/(планински.*извор.*цистерн|каменно.*корито.*вода|spring.*stone\s+cistern)/iu.test(low)) {
    return "sabr_mountain_spring_filling_stone_cistern";
  }
  if (/(отвес.*арк|прав.*път.*отвес|истикама.*арк|plummet.*arch)/iu.test(low)) {
    return "sabr_golden_plummet_line_aligning_stone_arch";
  }
  if (/(фиорд.*мъгл.*изгрев|мъгл.*вдига.*езеро|dawn\s+mist.*fjord)/iu.test(low)) {
    return "sabr_dawn_mist_lifting_from_still_fjord";
  }
  if (/(златен.*ключ|отключ.*кедров.*врат|golden\s+key.*cedar\s+gate)/iu.test(low)) {
    return "sabr_golden_key_unlocking_carved_cedar_gate";
  }
  if (/(дълбин.*океан.*светлин|издигащ.*стълб.*нур|ocean\s+trench.*noor)/iu.test(low)) {
    return "sabr_deep_ocean_trench_rising_noor_column";
  }
  if (/(ключов.*камък.*арк|свод.*заключ|arch\s+keystone)/iu.test(low)) {
    return "sabr_stone_arch_keystone_locking_into_place";
  }
  if (/(солонч|пукнат.*зем.*оазис|salt\s+flat.*oasis)/iu.test(low)) {
    return "sabr_parched_salt_flat_blooming_emerald_oasis";
  }
  if (/(затъмнен.*зора|слънчев.*корон.*зора|eclipse.*radiant\s+dawn)/iu.test(low)) {
    return "sabr_dark_eclipse_parting_into_radiant_dawn";
  }
  if (/(меден.*слънчев.*часовник|гномон.*молитв|copper\s+sundial)/iu.test(low)) {
    return "sabr_copper_sundial_gnomon_sweeping_prayer_arc";
  }
  if (/(коприн.*стан|изтъкан.*звезд|silk\s+loom.*star)/iu.test(low)) {
    return "sabr_woven_silk_loom_threads_forming_star_pattern";
  }
  if (/(буреносни.*облац.*дъга|небесн.*дъга.*след.*буря|storm.*clouds.*rainbow)/iu.test(low)) {
    return "sabr_heavy_storm_anvil_clouds_clearing_rainbow_arch";
  }
  if (/(мрамор.*канат|сухи.*басейн.*вода|marble\s+qanat)/iu.test(low)) {
    return "sabr_carved_marble_qanat_water_filling_dry_basins";
  }
  if (/(железн.*везн.*златен.*лист|прах.*вятър.*везни|scales.*golden\s+leaf)/iu.test(low)) {
    return "sabr_iron_scales_dust_blowing_away_golden_leaf";
  }
  if (/(нощн.*дюн.*компас|пустин.*компас.*север|dunes.*compass\s+beam)/iu.test(low)) {
    return "sabr_night_desert_dunes_compass_beam_north";
  }
  if (/(обсидиан.*стен.*градин|разрушен.*преград.*градин|obsidian\s+wall.*garden)/iu.test(low)) {
    return "sabr_shattered_obsidian_wall_revealing_emerald_garden";
  }
  if (/(хенералифе|гранад.*водн.*стълб|generalife.*cypress)/iu.test(low)) {
    return "sabr_granada_generalife_cypress_water_stairway";
  }
  if (/(сюлеймани.*арк|стамбул.*дъжд.*двор|suleymaniye.*rain)/iu.test(low)) {
    return "sabr_istanbul_suleymaniye_courtyard_rain_arches";
  }
  if (/(кутуби|маракеш.*портокал|koutoubia.*orange)/iu.test(low)) {
    return "sabr_marrakech_koutoubia_ochre_orange_grove_dusk";
  }
  if (/(ибн\s*тулун|спирал.*минарет|ibn\s+tulun)/iu.test(low)) {
    return "sabr_cairo_ibn_tulun_spiral_minaret_courtyard";
  }
  if (/(джене|глинен.*джами.*зора|djenne.*earth)/iu.test(low)) {
    return "sabr_djenne_earth_archway_palm_dawn";
  }
  if (/(дамаск.*мозайк|омаяд.*злат.*арк|umayyad.*mosaic)/iu.test(low)) {
    return "sabr_damascus_umayyad_gold_mosaic_arcade";
  }
  if (/(шумен.*томбул|томбул.*джами|tombul.*courtyard)/iu.test(low)) {
    return "sabr_shumen_tombul_blue_tile_courtyard_spring";
  }
  if (/(аглабид.*басейн|кайруан.*лун.*вод|aghlabid.*cistern)/iu.test(low)) {
    return "sabr_qayrawan_aghlabid_stone_cistern_moonlight";
  }
  if (/(санаа|камария|йемен.*витраж|qamariya.*terrace)/iu.test(low)) {
    return "sabr_sanaa_alabaster_qamariya_window_terrace";
  }
  if (/(алепо.*хан|камен.*свод.*фенер|aleppo.*khan)/iu.test(low)) {
    return "sabr_aleppo_stone_vaulted_khan_courtyard_lanterns";
  }
  if (/(шахи\s*зинда|самарканд.*сини.*стъпал|shah\s+i\s+zinda)/iu.test(low)) {
    return "sabr_samarkand_shah_i_zinda_azure_stairway";
  }
  if (/(пирин.*бор.*веранд|пирин.*фаджр|pirin.*veranda)/iu.test(low)) {
    return "sabr_pirin_pine_valley_timber_veranda_fajr";
  }
  if (/(воден.*часовник|клепсидр|капк.*време|clepsydra)/iu.test(low)) {
    return "sabr_brass_water_clock_clepsydra_steady_drops";
  }
  if (/(кедров.*корен.*скал|корен.*гранит|cedar\s+roots.*cliff)/iu.test(low)) {
    return "sabr_cedar_roots_anchoring_mountain_cliff";
  }
  if (/(стан.*звезд|тъкан.*нишк.*звезд|woven\s+loom.*star)/iu.test(low)) {
    return "sabr_woven_loom_threads_forming_geometric_star";
  }
  if (/(ключов.*камък.*арк|златен.*ключ.*свод|stone\s+keystone.*arch)/iu.test(low)) {
    return "sabr_stone_keystone_locking_grand_arch";
  }
  if (/(алабаст.*призм.*светлин|витраж.*лъч.*под|qamariya\s+prism)/iu.test(low)) {
    return "sabr_alabaster_qamariya_prism_sweeping_floor";
  }
  if (/(пустин.*кладенец.*коф|ведро.*чиста.*вода|desert\s+well.*bucket)/iu.test(low)) {
    return "sabr_desert_well_bucket_rising_sparkling_water";
  }
  if (/(дъждовн.*капк.*базалт|кръгов.*вълн.*вод|concentric\s+ripples.*basalt)/iu.test(low)) {
    return "sabr_raindrops_carving_concentric_ripples_basalt";
  }
  if (/(мастилниц.*пергамент.*злат|калем.*златн.*орнамент|inkwell.*blooming\s+gold)/iu.test(low)) {
    return "sabr_parchment_calligraphy_inkwell_blooming_gold";
  }
  if (/(снежн.*поток.*полянк|пролет.*ручей.*цвет|snowmelt\s+brook)/iu.test(low)) {
    return "sabr_snowmelt_brook_awakening_alpine_meadow";
  }
  if (/(астролаб.*пръстен.*полумесец|звезден.*кръг.*подравн|astrolabe\s+rings.*crescent)/iu.test(low)) {
    return "sabr_brass_astrolabe_rings_aligning_crescent";
  }
  if (/(маслин.*прес.*златно.*масл|зехтин.*поток|olive\s+press.*amber)/iu.test(low)) {
    return "sabr_olive_press_mill_streaming_amber_oil";
  }
  if (/(слънц.*пробив.*бурен.*облак|лъч.*през.*буря.*каньон|sun\s+piercing.*storm\s+cloud)/iu.test(low)) {
    return "sabr_morning_sun_piercing_storm_cloud_canyon";
  }
  // Pack 13 semantic triggers
  if (/(алхамбра|мирт.*басейн|огледал.*дворец|alhambra|myrtle.*pool)/iu.test(low)) {
    return "sabr_alhambra_reflecting_myrtle_pool";
  }
  if (/(подземен\s+канал|канат|подземн.*акведукт|qanat|underground.*aqueduct)/iu.test(low)) {
    return "sabr_desert_qanat_underground_aqueduct";
  }
  if (/(жасмин.*двор|дамаск.*фонтан|аблак|damascus.*jasmine)/iu.test(low)) {
    return "sabr_damascus_jasmine_courtyard_fountain";
  }
  if (/(махало|ритъм.*време|отмерва.*миг|pendulum)/iu.test(low)) {
    return "sabr_brass_pendulum_time_sanctuary";
  }
  if (/(самарканд|тюркоазен\s+купол|оребрен\s+купол|samarkand|ribbed.*dome)/iu.test(low)) {
    return "sabr_samarkand_turquoise_ribbed_dome";
  }
  if (/(солен.*равнин|огледал.*хоризонт|сабха|salt.*flat|sky.*mirror)/iu.test(low)) {
    return "sabr_salt_flat_sky_mirror_horizon";
  }
  if (/(ветроуловител|бадгир|пустинен\s+вятър.*кули|windcatcher|badgir)/iu.test(low)) {
    return "sabr_terracotta_windcatcher_badgir_dusk";
  }
  if (/(дъждовн.*вериг|медни\s+чаши.*дъжд|rain.*chain)/iu.test(low)) {
    return "sabr_courtyard_rain_chain_copper_cups";
  }
  if (/(слънчево\s+затъмнение|диамантен\s+пръстен|корона.*затъмнение|solar.*eclipse|diamond.*ring)/iu.test(low)) {
    return "sabr_eclipse_diamond_ring_horizon";
  }
  // Pack 14 semantic triggers
  if (/(тесен\s+каньон|каньон.*водопад|поток\s+в\s+скал|wadi|slot\s+canyon)/iu.test(low)) {
    return "sabr_wadi_sandstone_slot_cascade";
  }
  if (/(витраж.*розет|цветни\s+лъчи.*камък|розетка|rosette.*stained)/iu.test(low)) {
    return "sabr_stained_glass_qamar_rosette";
  }
  if (/(топящ\s+се\s+сняг|пролетен\s+минзухар|планински\s+ручей.*сняг|snow\s+melt|crocus)/iu.test(low)) {
    return "sabr_snow_melt_crocus_brook_spring";
  }
  if (/(четири\s+реки|райски\s+градини.*реки|мраморни\s+канали|chahar\s+bagh|four\s+rivers)/iu.test(low)) {
    return "sabr_mosaic_fountain_eight_rivers";
  }
  if (/(златна\s+порта.*стълби|стълби\s+към\s+светлината|golden\s+portal.*stair)/iu.test(low)) {
    return "sabr_golden_portal_stairway_mist";
  }
  if (/(тунис|зейтун|zaytuna|tunis)/iu.test(low)) {
    return "sabr_tunis_zaytuna_limestone_colonnade_fajr";
  }
  if (/(бурса|зелен.*плочк.*сняг|bursa)/iu.test(low)) {
    return "sabr_bursa_green_tiled_arcade_snow_dusk";
  }
  if (/(низва.*изгрев|оман.*крепост.*изгрев|nizwa.*sunrise)/iu.test(low)) {
    return "sabr_nizwa_oman_fort_ochre_terrace_sunrise";
  }
  if (/(албайсин|белосан.*уличк|albaicin)/iu.test(low)) {
    return "sabr_granada_albaicin_whitewash_cistern_lane";
  }
  if (/(лахор|бадшахи|lahore|badshahi)/iu.test(low)) {
    return "sabr_lahore_badshahi_red_sandstone_courtyard_dawn";
  }
  if (/(шумен|томбул|shumen|tombul)/iu.test(low)) {
    return "sabr_shumen_tombul_stone_courtyard_autumn";
  }
  if (/(шефшауен|синя.*арк|chefchaouen)/iu.test(low)) {
    return "sabr_chefchaouen_indigo_stepped_archway_twilight";
  }
  if (/(кападоки.*звезд|скалн.*терас.*звезд|cappadocia.*stars)/iu.test(low)) {
    return "sabr_cappadocia_tuff_stone_valley_terrace_stars";
  }
  if (/(занзибар|коралов.*веранд|zanzibar)/iu.test(low)) {
    return "sabr_zanzibar_coral_stone_veranda_ocean_dawn";
  }
  if (/(алжир.*морск|casbah.*sea)/iu.test(low)) {
    return "sabr_algiers_casbah_arched_gallery_sea_breeze";
  }
  if (/(пирин|гранит.*чешм.*бор|pirin)/iu.test(low)) {
    return "sabr_pirin_granite_alpine_spring_pine_dawn";
  }
  if (/(скъпоцен.*камък|шлифов.*поток|необработен.*камък|изпитани.*шлифов|raw\s+gem|polished.*stream)/iu.test(low)) {
    return "sabr_raw_gem_polished_by_stream";
  }
  if (/(наковалн|желязо.*кова|огън.*каляв|искри.*наковалн|anvil|forged\s+iron)/iu.test(low)) {
    return "sabr_iron_forged_sparks_anvil_dawn";
  }
  if (/(призм|фуркан|разгранич.*истин.*заблуд|лъч.*разделя|prism|furqan)/iu.test(low)) {
    return "sabr_prism_splitting_darkness_golden_rays";
  }
  if (/(запечатан.*свитък|восъч.*печат|предопределен.*кадар|sealed\s+scroll)/iu.test(low)) {
    return "sabr_sealed_scroll_wax_breaking_light";
  }
  if (/(пресъхнал.*река|сухо\s+корито|поток.*съживяв|dry\s+riverbed)/iu.test(low)) {
    return "sabr_dry_riverbed_flooding_emerald_life";
  }
  if (/(махало|успокояв.*сърц.*зикр|тревог.*покой|pendulum.*sakina)/iu.test(low)) {
    return "sabr_pendulum_stilling_into_sakina";
  }
  if (/(ръжда.*сърц|сърцата\s+ръждясват|излъскв.*сърц|hearts\s+rust)/iu.test(low)) {
    return "sabr_rust_peeling_off_polished_heart_shield";
  }
  if (/(един\s+фенер.*запалв|садака\s+джария.*светлин|сто\s+кандил|single\s+lantern.*hundred)/iu.test(low)) {
    return "sabr_single_lantern_kindling_hundred_lamps";
  }
  if (/(плява.*зърно|вятър.*отвяв.*плява|празни\s+дела.*тежки|chaff.*grain|winnow)/iu.test(low)) {
    return "sabr_wind_winnowing_chaff_from_golden_grain";
  }
  if (/(леден.*стена|закоравял.*сърц.*омекв|разтопяв.*лед|ice\s+wall.*thaw)/iu.test(low)) {
    return "sabr_ice_wall_thawing_into_spring_arch";
  }
  if (/(мираж.*пустин|измамн.*мираж|истинск.*извор|mirage.*wellspring)/iu.test(low)) {
    return "sabr_mirage_fading_before_true_wellspring";
  }
  if (/(каравансарай|пътническ.*хан|caravanserai)/iu.test(low)) {
    return "sabr_caravanserai_courtyard_arch_well";
  }
  if (/(алхамбра|миртов.*двор|огледал.*канал|myrtle.*pool|granada)/iu.test(low)) {
    return "sabr_granada_myrtle_reflecting_pool";
  }
  if (/(смокин.*градин|каменн.*терас.*смокин|fig\s+orchard)/iu.test(low)) {
    return "sabr_terraced_fig_orchard_stone_wall";
  }
  if (/(две\s+морета|двете\s+морета|барзах|не\s+се\s+смесват|сладка.*солена|two\s+seas|barzakh)/iu.test(low)) {
    return "sabr_two_seas_barzakh_meeting";
  }
  if (/(изник|кобалтов.*плочк|керамич.*орнамент|iznik)/iu.test(low)) {
    return "sabr_iznik_cobalt_arabesque_bloom";
  }
  if (/(зрънце\s+искреност|капка\s+ихляс|искреност.*тежи|малко\s+дело.*тежи|seed.*sincerity|ikhlas.*scale)/iu.test(low)) {
    return "sabr_ikhlas_seed_outweighs_boulder";
  }
  if (/(капка\s+по\s+капка|дълбае\s+камък|постоянн.*малки\s+дела|най-обичан.*постоянн|drop.*granite|constant.*deeds)/iu.test(low)) {
    return "sabr_water_drop_carving_granite";
  }
  if (/(овладей\s+гнев|потуш.*гняв|въглен.*дъжд|не\s+се\s+гневи|quench.*anger|ember.*rain)/iu.test(low)) {
    return "sabr_ember_quenched_into_sprouts";
  }
  if (/(лабиринт|правия\s+път|сират.*мустаким|объркван.*път|labyrinth|straight\s+path)/iu.test(low)) {
    return "sabr_labyrinth_lowering_straight_path";
  }
  if (/(скрито\s+добро|тайна\s+садака|само\s+аллах\s+знае|дълбини.*океан|hidden\s+deed|crystal\s+geode)/iu.test(low)) {
    return "sabr_abyssal_crystal_geode_rays";
  }
  if (/(кабинет.*учен|библиотек.*книги|търсене\s+на\s+знание|scholar\s+study)/iu.test(low)) {
    return "sabr_andalusian_scholar_study";
  }
  if (/(павилион.*шадърван|мраморен\s+шадърван|shadirvan\s+pavilion)/iu.test(low)) {
    return "sabr_shadirvan_wudu_pavilion";
  }
  if (/(покрив.*минаре|тераса.*фаджр|над\s+града.*зора|rooftop.*minaret)/iu.test(low)) {
    return "sabr_fajr_rooftop_minaret_skyline";
  }
  if (/(маслинов.*терас|златна\s+долина|olive\s+terrace)/iu.test(low)) {
    return "sabr_olive_terrace_golden_valley";
  }
  if (/(нощен\s+влак|прозорец.*влак|пътува.*нощем|night\s+train)/iu.test(low)) {
    return "sabr_night_train_window_reflection";
  }
  if (/(земзем|свещен.*кладенец|благословен.*извор|zamzam|wellhead)/iu.test(low)) {
    return "sabr_zamzam_wellhead_sanctuary";
  }
  if (/(андалус|кордоба|подковообраз.*арк|andalus|cordoba)/iu.test(low)) {
    return "sabr_andalusian_courtyard_fountain";
  }
  if (/(нарове|плодове.*градин|райск.*плод|овощн.*градин|pomegranate|orchard)/iu.test(low)) {
    return "sabr_pomegranate_orchard_sunbeams";
  }
  if (/(компас.*кибла|посока.*кибла|стрелка.*кибла|qibla.*compass)/iu.test(low)) {
    return "sabr_brass_compass_qibla_map";
  }
  if (/(пустин.*разцъфт|разцъфт.*пустин|оживяв.*мъртва.*земя|desert.*bloom)/iu.test(low)) {
    return "sabr_desert_flash_rain_bloom";
  }
  if (/(обсерватори|армилар|небесн.*орбит|движени.*небес|observatory|armillary)/iu.test(low)) {
    return "sabr_islamic_observatory_armillary";
  }
  if (/(водно\s+колело|нория|акведукт|waterwheel|noria)/iu.test(low)) {
    return "sabr_wooden_waterwheel_noria_river";
  }
  if (/(мукарнас|куполн.*свод|пчелна.*пита.*свод|muqarnas)/iu.test(low)) {
    return "sabr_muqarnas_honeycomb_vault_light";
  }
  if (/(машрабия|дървен.*решетк|сянка.*звезд|mashrabiya)/iu.test(low)) {
    return "sabr_mashrabiya_lattice_shadow_play";
  }
  if (/(морски\s+фар|фар.*мъгла|лъч.*мъгла|lighthouse.*fog)/iu.test(low)) {
    return "sabr_coastal_lighthouse_beam_fog";
  }
  if (/(каменен\s+мост.*водопад|мост\s+над\s+пропаст|waterfall.*bridge)/iu.test(low)) {
    return "sabr_waterfall_stone_arch_bridge";
  }
  if (/(шатра.*пустин|пустинен\s+лагер|жарава.*звезди|desert.*tent)/iu.test(low)) {
    return "sabr_woven_sadu_tent_desert_stars";
  }
  if (/(петъч.*час|слънчев.*часовник|благословен.*час|час.*дуа|часът|залез|икиндия|асър|friday.*hour|sundial)/iu.test(low)) {
    return "sabr_sundial_courtyard";
  }
  if (/(абдест|уду|шадърван|измива.*ръце|садака|милостин|утеш.*брат|помогн.*брат|рамото на брат|wudu|ablution|sadaqah|charity)/iu.test(low)) {
    return "sabr_mosque_courtyard";
  }
  if (/(записва|пише.*перо|калем|дневник|гостоприем|налива.*чай|семейна топлина|qalam|hospitality)/iu.test(low)) {
    return "sabr_night_room";
  }
  if (/(свали.*товар|остави.*бреме|посад.*фиданк|посад.*дърв|тояга.*хоризонт|set down.*burden|plant.*sapling)/iu.test(low)) {
    return "sabr_mountain_ascent";
  }
  if (/(пясъч.*часовник|изтича|пясък|кратък живот|миг|секунд|бързо минава|hourglass|fleeting)/iu.test(low)) {
    return "sabr_hourglass_sanctuary";
  }
  if (/(коран|мусхаф|сура|аят|откровени|четене|страниц|знание|сунна|хадис|quran|mushaf|ayah|surah|sunnah)/iu.test(low)) {
    return "sabr_mushaf_rehal_light";
  }
  if (/(вериг|оков|дълг|освобод|счуп|разкъс|тежест|избав|бреме.*грях|chain|debt|shackle|break free)/iu.test(low)) {
    return "sabr_breaking_chains_void";
  }
  if (/(врат|небесни.*врати|отваря|изход|отклик|дарява|милост.*аллах|облекчени|награда|door|gate|open|answered|relief)/iu.test(low)) {
    return "sabr_opening_arch_doors";
  }
  if (/(сърц|зикр|сълз|покаян|прошк|опрощ|чистот|вода|извор|спокойств|сакина|heart|dhikr|tears|fountain|mercy|peace)/iu.test(low)) {
    return "sabr_fountain_ripples_night";
  }
  if (/(зора|изгрев|надежд|маслин|преминав|промян|утеха|търпение.*идва|dawn|sunrise|hope|olive|ease)/iu.test(low)) {
    return "sabr_olive_cliff_dawn";
  }
  if (/(таухид|единобож|имена.*аллах|величи|арш|всевишн|творец|създател|знамени|tawheed|majesty|creator|geometry)/iu.test(low)) {
    return "sabr_geometric_girih_dome";
  }
  if (/(телефон|екран|скрол|социалн|извести|нощта в стаята|сам в стаята|буди се нощем|тахаджуд|легло|сън|phone|scroll|bedroom)/iu.test(low)) {
    return "sabr_night_room";
  }
  if (/(хадж|мека|летищ|гара|пейка|чакалн|отлага|по-късно|утре|догодина|възраст|часовник|годините минават|закъсн|уредя|hajj|clock|waiting|age|later)/iu.test(low)) {
    return "sabr_departure_hall";
  }
  if (/(буря|дъжд|вятър|чадър|отхвърл|изпитан|рухва|натиск|прегърбен|гръмотев|storm|rain|umbrella|rejection)/iu.test(low)) {
    return "sabr_storm_meadow";
  }
  if (/(намаз|джами|суджуд|руку|езан|азан|кибла|михраб|фаджр|килимче|молитв|salah|masjid|mosque|sujood|adhan)/iu.test(low)) {
    return "sabr_mosque_courtyard";
  }
  if (/(планин|връх|изкач|стръм|тежък товар|скала|стъпал|рай|дженнет|mountain|climb|summit|burden|jannah)/iu.test(low)) {
    return "sabr_mountain_ascent";
  }
  if (/(везна|мизан|кръстопът|съден ден|дунйа.*ахира|ахира.*дунйа|два пътя|отчет|избор|scales|mizan|crossroads)/iu.test(low)) {
    return "sabr_scales_crossroads";
  }
  if (/(пустин|фенер|дюни|тъмнина.*светлина|мрак.*светлина|нощен път|lantern|desert|dunes)/iu.test(low)) {
    return "sabr_desert_lantern";
  }
  if (/(роден|бебе|прошепна|душата ти|тишина|сам пред аллах|смисъл|born|whispered|silence|void)/iu.test(low)) {
    return "sabr_void_stage";
  }
  return null;
}

const WORLD_ACTION_ROSTER: Record<
  Sabr2DWorldId,
  ReadonlyArray<{ action: Sabr2DActionId; prop: Sabr2DPropId }>
> = {
  // Strictly storm-appropriate actions in pouring rain (NEVER read_mushaf / salah / bench / cradle in rain!)
  sabr_storm_meadow: [
    { action: "walk_storm", prop: "umbrella_briefcase" },
    { action: "shield_wind", prop: "none" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_mosque_courtyard: [
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
    { action: "sight_brass_mariner_astrolabe", prop: "mariner_brass_astrolabe" },
    { action: "string_courtyard_ramadan_lanterns", prop: "festoon_brass_lantern_cord" },
    { action: "restore_kufic_mosaic_tile", prop: "turquoise_zellige_tile_tray" },
    { action: "unfurl_green_mosque_banner", prop: "emerald_arch_banner_pole" },
    { action: "light_courtyard_tall_torch", prop: "brass_courtyard_standing_torch" },
    { action: "pour_oasis_well_bucket", prop: "cedar_well_water_bucket" },
    { action: "sweep_marble_masjid_colonnade", prop: "palm_courtyard_broom_long" },
    { action: "align_brass_qibla_sundial", prop: "stone_brass_qibla_dial" },
    { action: "carry_clay_water_amphora", prop: "terracotta_charity_amphora" },
    { action: "ladle_charity_soup_bowl", prop: "copper_imaret_soup_ladle" },
    { action: "calibrate_courtyard_water_clock", prop: "al_jazari_clepsydra_basin" },
    { action: "set_ramadan_iftar_tray", prop: "brass_iftar_hospitality_tray" },
    { action: "tend_courtyard_fountain_basin", prop: "octagonal_marble_shadirvan" },
    { action: "raise_fajr_lantern_minaret", prop: "archway_fajr_beacon" },
    { action: "arrange_orphan_eid_parcel", prop: "tied_linen_sadaqah_parcel" },
    { action: "unfurl_courtyard_awning", prop: "striped_courtyard_canopy" },
    { action: "float_courtyard_water_lantern", prop: "ceramic_basin_lamp" },
    { action: "stack_charity_flour_sacks", prop: "tied_burlap_sadaqah_sack" },
    { action: "water_courtyard_jasmine", prop: "copper_watering_ewer" },
    { action: "hoist_archway_crescent_lamp", prop: "pulley_courtyard_fanous" },
    { action: "hang_prayer_beads_niche", prop: "carved_cedar_misbaha_hook" },
    { action: "pour_rosewater_guest_hands", prop: "silver_rosewater_qumqum" },
    { action: "trim_courtyard_pomegranate_bough", prop: "pomegranate_arch_pruner" },
    { action: "fold_sajjadah_after_salah", prop: "folded_mihrab_sajjadah" },
    { action: "rinse_hands_marble_fountain", prop: "octagonal_marble_basin" },
    { action: "trim_courtyard_wick_scissors", prop: "brass_wick_trimmer_lamp" },
    { action: "mark_qibla_stone_sundial", prop: "carved_qibla_dial" },
    { action: "offer_date_bowl_guest", prop: "brass_date_platter" },
    { action: "arrange_lanterns_ramadan_steps", prop: "tiered_lantern_steps" },
    { action: "hang_mosque_arch_qandil", prop: "chained_brass_qandil" },
    { action: "draw_zamzam_stone_well", prop: "carved_well_pulley" },
    { action: "fold_travel_prayer_rug", prop: "folded_sajjadah_bundle" },
    { action: "fill_ceramic_water_flask", prop: "courtyard_water_spout" },
    { action: "hang_calligraphy_wall_plaque", prop: "wooden_dhikr_plaque" },
    { action: "place_mushaf_on_rahle", prop: "inlaid_cedar_rahle" },
    { action: "carry_lantern_across_arch", prop: "brass_crescent_lantern" },
    { action: "unfold_clean_sajjadah_arch", prop: "mihrab_prayer_sajjadah" },
    { action: "pour_rainwater_stone_trough", prop: "stone_water_trough" },
    { action: "mend_courtyard_arch_stone", prop: "carved_keystone_block" },
    { action: "sweep_fallen_leaves_path", prop: "palm_frond_sweeper" },
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "step_across_threshold", prop: "brass_arch_key" },
    { action: "walk_lantern_procession", prop: "swinging_brass_fanous" },
    { action: "raise_crescent_beacon", prop: "crescent_lantern_staff" },
    { action: "spread_courtyard_mat", prop: "woven_saff_carpet" },
    { action: "hang_crescent_oil_lamp", prop: "chained_mihrab_lamp" },
    { action: "walk_fajr_mosque_path", prop: "dawn_brass_lantern" },
    { action: "pour_zamzam_cup", prop: "brass_ewer_cup" },
    { action: "trim_olive_branch", prop: "olive_pruning_branch" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "lift_orphan_gift_bundle", prop: "wrapped_mercy_bundle" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "knock_sanctuary_gate", prop: "carved_sanctuary_knocker" },
    { action: "arrange_mosque_sandals", prop: "neatly_aligned_sandals" },
    { action: "offer_water_cup", prop: "brass_water_goblet" },
    { action: "plant_beacon_lantern", prop: "pedestal_beacon_lantern" },
    { action: "salah_sujood", prop: "prayer_mat" },
    { action: "salah_ruku", prop: "prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "salah_jalsah", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "stand_humble", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
  ],
  sabr_night_room: [
    { action: "read_mushaf", prop: "mushaf" },
    { action: "knead_charity_barley_loaf", prop: "warm_sadaqah_bread_basket" },
    { action: "unfurl_traveler_sajjadah_rug", prop: "woven_emerald_sajjadah_roll" },
    { action: "pour_rosewater_guest_basin", prop: "silver_rosewater_ewer_basin" },
    { action: "lower_brass_sanctuary_chandelier", prop: "brass_arch_chandelier_chain" },
    { action: "measure_charity_saffron_grain", prop: "brass_sadaqah_grain_measure" },
    { action: "draft_muqarnas_plumb_arch", prop: "mason_brass_plumb_frame" },
    { action: "unbind_scroll_library_ribbon", prop: "silk_manuscript_scroll_case" },
    { action: "water_courtyard_pomegranate_roots", prop: "terracotta_courtyard_watering_jar" },
    { action: "pass_warm_honey_milk_goblet", prop: "engraved_silver_hospitality_goblet" },
    { action: "pour_brass_ablution_ewer", prop: "carved_brass_ibrik_ewer" },
    { action: "unfurl_emerald_mihrab_runner", prop: "gilded_emerald_mihrab_runner" },
    { action: "hang_star_pierced_qandil", prop: "pierced_star_brass_qandil" },
    { action: "carve_muqarnas_stone_niche", prop: "carved_muqarnas_stone_block" },
    { action: "tend_courtyard_fig_trellis", prop: "stone_courtyard_fig_trellis" },
    { action: "offer_warm_lentil_bowl", prop: "copper_hospitality_lentil_bowl" },
    { action: "pour_brass_zamzam_flask", prop: "etched_brass_zamzam_flask" },
    { action: "unfurl_saffron_quran_cloth", prop: "embroidered_saffron_rahle_cloth" },
    { action: "kindle_brass_mihrab_candelabra", prop: "tiered_brass_mihrab_candelabra" },
    { action: "inscribe_marble_arch_medallion", prop: "carved_marble_arch_medallion" },
    { action: "tend_courtyard_pomegranate_trellis", prop: "stone_pomegranate_courtyard_trellis" },
    { action: "offer_warm_dates_milk_tray", prop: "hammered_silver_dates_milk_tray" },
    { action: "polish_brass_astrolabe_disc", prop: "gilded_meridian_astrolabe_disc" },
    { action: "sweep_sanctuary_marble_steps", prop: "woven_palm_sanctuary_broom" },
    { action: "kindle_olive_wood_brazier", prop: "pierced_olive_wood_brazier" },
    { action: "arrange_walnut_qalamdan_case", prop: "inlaid_walnut_qalamdan_case" },
    { action: "water_pomegranate_sapling", prop: "glazed_terracotta_sapling_pitcher" },
    { action: "offer_warm_honey_milk_cup", prop: "gilded_hospitality_milk_chalice" },
    { action: "polish_copper_courtyard_ewer", prop: "engraved_copper_courtyard_ewer" },
    { action: "unroll_damascus_silk_banner", prop: "embroidered_damascus_silk_banner" },
    { action: "kindle_ceramic_courtyard_lamp", prop: "glazed_ceramic_courtyard_lamp" },
    { action: "carve_sandstone_arch_rosette", prop: "carved_sandstone_arch_rosette" },
    { action: "water_courtyard_citrus_sapling", prop: "brass_garden_watering_spout" },
    { action: "offer_warm_fig_walnut_platter", prop: "hammered_brass_fig_platter" },
    { action: "trim_courtyard_olive_lamp_wick", prop: "hanging_brass_courtyard_qandil" },
    { action: "inscribe_kufic_parchment_folio", prop: "walnut_calligraphy_slanted_desk" },
    { action: "weave_emerald_mihrab_tassel", prop: "carved_cedar_carpet_loom_frame" },
    { action: "inspect_marble_qibla_compass", prop: "engraved_marble_qibla_pedestal" },
    { action: "fill_copper_sabil_water_cup", prop: "carved_limestone_sabil_fountain" },
    { action: "share_warm_spiced_ginger_tea", prop: "engraved_brass_hospitality_samovar" },
    { action: "wind_brass_minaret_lantern_cord", prop: "carved_limestone_lantern_winch" },
    { action: "polish_emerald_mizan_pans", prop: "inlaid_brass_justice_pedestal" },
    { action: "unroll_damascus_silk_quran_wrap", prop: "carved_walnut_mushaf_console" },
    { action: "pour_cardamom_qahwa_dallah", prop: "engraved_brass_dallah_brazier_stand" },
    { action: "tend_courtyard_cypress_sapling", prop: "carved_sandstone_cypress_planter" },
    { action: "offer_warm_almond_fig_platter", prop: "footed_brass_hospitality_platter_stand" },
    { action: "ignite_brass_incense_mabkhara", prop: "carved_cedar_mabkhara_pedestal" },
    { action: "draw_celestial_qibla_azimuth", prop: "inlaid_marble_azimuth_plinth" },
    { action: "fold_woven_silk_prayer_cloth", prop: "cedar_sajjadah_chest_bench" },
    { action: "pour_mint_hospitality_teapot", prop: "engraved_moroccan_tea_table" },
    { action: "prune_courtyard_olive_bough", prop: "sandstone_olive_terrace_planter" },
    { action: "offer_warm_saffron_milk_bowl", prop: "footed_copper_hospitality_tray" },
    { action: "weave_reed_prayer_mat", prop: "reed_prayer_mat_loom_frame" },
    { action: "pour_orange_blossom_carafe", prop: "fluted_silver_blossom_basin" },
    { action: "hang_emerald_mihrab_curtain", prop: "carved_cedar_curtain_arch" },
    { action: "calibrate_brass_mizan_scale", prop: "pedestal_brass_mizan_scale" },
    { action: "inlay_mother_of_pearl_rahle", prop: "walnut_mother_of_pearl_rahle" },
    { action: "offer_chilled_pomegranate_goblets", prop: "chased_silver_pomegranate_tray" },
    { action: "pour_saffron_rosewater_ewer", prop: "fluted_brass_rosewater_pedestal" },
    { action: "kindle_pierced_bronze_fanous", prop: "tall_pierced_bronze_fanous_stand" },
    { action: "unroll_illuminated_waqf_scroll", prop: "inlaid_cedar_waqf_lectern" },
    { action: "trim_courtyard_myrtle_hedge", prop: "terracotta_myrtle_courtyard_planter" },
    { action: "arrange_gilded_tasbih_tray", prop: "carved_walnut_tasbih_pedestal" },
    { action: "offer_warm_pistachio_baklava_tray", prop: "chased_brass_hospitality_samovar_tray" },
    { action: "pour_damascus_copper_samovar", prop: "ornate_damascus_samovar_table" },
    { action: "inscribe_gilded_thuluth_levha", prop: "angled_calligrapher_walnut_easel" },
    { action: "hang_turquoise_mosaic_lantern", prop: "wrought_iron_courtyard_arch_hook" },
    { action: "trim_courtyard_pomegranate_roots", prop: "carved_stone_pomegranate_basin" },
    { action: "polish_silver_qibla_sundial", prop: "octagonal_marble_sundial_pedestal" },
    { action: "offer_warm_sesame_kaak_basket", prop: "woven_reed_hospitality_kaak_stand" },
    { action: "ring_brass_sabil_water_bell", prop: "carved_limestone_sabil_fountain_bell" },
    { action: "stack_cedar_iftar_date_baskets", prop: "woven_palm_iftar_basket_stand" },
    { action: "trim_amber_mihrab_wick_shears", prop: "hanging_amber_mihrab_qandil_rack" },
    { action: "sweep_marble_sahn_rainwater", prop: "carved_marble_courtyard_channel_broom" },
    { action: "open_inlaid_compass_qibla_box", prop: "mother_of_pearl_qibla_pedestal" },
    { action: "offer_steaming_barley_broth_bowl", prop: "low_brass_imaret_hearth_table" },
    { action: "gild_quran_margin_leaf", prop: "walnut_gilding_scriptorium_desk" },
    { action: "hang_damascus_courtyard_fanous", prop: "arched_iron_courtyard_bracket" },
    { action: "pour_chamomile_hospitality_ewer", prop: "inlaid_brass_hospitality_table" },
    { action: "trim_courtyard_laurel_hedge", prop: "limestone_myrtle_courtyard_planter" },
    { action: "align_brass_sundial_gnomon", prop: "carved_travertine_sundial_pedestal" },
    { action: "offer_warm_fig_honey_chalice", prop: "carved_olivewood_hospitality_stand" },
    { action: "hang_crescent_well_bucket", prop: "carved_limestone_oasis_wellhead" },
    { action: "brush_kufic_gold_leaf", prop: "walnut_scriptorium_gilding_desk" },
    { action: "unfurl_fajr_courtyard_awning", prop: "timber_courtyard_shade_frame" },
    { action: "pour_spearmint_brass_teapot", prop: "low_brass_courtyard_tea_tray" },
    { action: "kindle_crescent_sandstone_brazier", prop: "carved_sandstone_courtyard_brazier" },
    { action: "offer_steaming_saffron_rice_platter", prop: "low_walnut_hospitality_sofra" },
    { action: "ladle_almond_rose_sharbat", prop: "carved_alabaster_sharbat_urn" },
    { action: "illuminate_andalus_sura_medallion", prop: "inlaid_cedar_shamsa_lectern" },
    { action: "suspend_amber_glass_mosque_globe", prop: "arched_brass_colonnade_crane" },
    { action: "prune_courtyard_fig_bough", prop: "terracotta_courtyard_fig_planter" },
    { action: "tune_brass_astrolabe_reticle", prop: "walnut_astronomer_astrolabe_stand" },
    { action: "offer_warm_cardamom_dates_platter", prop: "engraved_silver_hospitality_stand" },
    { action: "carve_olivewood_rosette_panel", prop: "carved_olivewood_rosette_easel" },
    { action: "fill_copper_ablution_pitcher", prop: "tiered_limestone_wudu_fountain" },
    { action: "pour_cardamom_saffron_elixir", prop: "octagonal_walnut_hospitality_table" },
    { action: "hang_emerald_glass_qandil", prop: "arched_brass_sanctuary_hook" },
    { action: "unroll_astronomy_star_chart", prop: "slanted_walnut_observatory_table" },
    { action: "offer_warm_pomegranate_bowl", prop: "carved_sycamore_guest_pedestal" },
    { action: "wind_courtyard_sand_clepsydra", prop: "carved_cedar_sand_clepsydra" },
    { action: "pour_hibiscus_courtyard_carafe", prop: "chased_copper_hibiscus_carafe_table" },
    { action: "align_cedar_mihrab_plumb_bob", prop: "timber_mihrab_plumb_frame" },
    { action: "dust_gilded_quran_rahle", prop: "inlaid_walnut_sanctuary_rahle" },
    { action: "kindle_turquoise_mosaic_fanous", prop: "pedestal_turquoise_mosaic_fanous" },
    { action: "pour_saffron_honey_samovar", prop: "chased_brass_samarkand_samovar" },
    { action: "gild_samarkand_lapis_tile", prop: "carved_cedar_tile_mosaic_easel" },
    { action: "hoist_qayrawan_brass_chandelier", prop: "tall_arched_cedar_winch_stand" },
    { action: "tend_courtyard_date_sapling", prop: "carved_sandstone_palm_planter" },
    { action: "calibrate_qibla_armillary_sphere", prop: "turned_walnut_armillary_pedestal" },
    { action: "offer_warm_fig_sesame_tray", prop: "inlaid_brass_courtyard_hospitality_stand" },
    { action: "carve_cordoba_alabaster_arch", prop: "cordoba_alabaster_carving_easel" },
    { action: "pour_clove_orange_tea_samovar", prop: "inlaid_brass_clove_samovar_stand" },
    { action: "adjust_baghdad_water_astrolabe", prop: "baghdad_limestone_water_astrolabe_plinth" },
    { action: "bind_cordoba_gold_mushaf_spine", prop: "walnut_cordoba_bookbindery_bench" },
    { action: "raise_alabaster_mihrab_lamp", prop: "alabaster_mihrab_hoist_stand" },
    { action: "offer_warm_cordoba_honey_halwa", prop: "inlaid_walnut_halwa_tabouret" },
    { action: "engrave_fez_cedar_octagram", prop: "fez_cedar_octagram_workbench" },
    { action: "pour_fez_mint_saffron_teapot", prop: "fez_brass_mint_tea_table" },
    { action: "sight_qayrawan_meridian_dial", prop: "qayrawan_limestone_meridian_plinth" },
    { action: "illuminate_fez_maghribi_folio", prop: "fez_walnut_maghribi_lectern" },
    { action: "hoist_fez_emerald_courtyard_qandil", prop: "fez_arched_brass_qandil_crane" },
    { action: "serve_warm_almond_honey_sfouf", prop: "fez_inlaid_cedar_sfouf_sofra" },
    { action: "align_brass_qibla_armillary", prop: "marble_qibla_armillary_pedestal" },
    { action: "steep_damascus_mint_samovar_kettle", prop: "copper_mint_samovar_hearth" },
    { action: "carve_iznik_octagram_tile", prop: "cedar_iznik_tile_workbench" },
    { action: "bind_gilded_hadith_codex", prop: "walnut_bookbinding_press_desk" },
    { action: "raise_emerald_courtyard_fanous", prop: "stone_emerald_fanous_hook_post" },
    { action: "present_warm_saffron_dates_sofra", prop: "carved_walnut_saffron_sofra" },
    { action: "calibrate_cordoba_brass_sundial", prop: "carved_limestone_sundial_pedestal" },
    { action: "pour_damascus_orange_blossom_ewer", prop: "inlaid_brass_ewer_wash_stand" },
    { action: "inlay_cedar_muqarnas_star", prop: "walnut_marquetry_joinery_bench" },
    { action: "unfurl_kufic_scroll_lectern", prop: "tall_cedar_scroll_lectern" },
    { action: "hoist_cordoba_crescent_qandil", prop: "arched_marble_qandil_crane" },
    { action: "serve_warm_pistachio_halwa_sofra", prop: "carved_cedar_pistachio_sofra" },
    { action: "tune_fez_brass_water_astrolabe", prop: "carved_cedar_fez_water_astrolabe" },
    { action: "pour_aleppo_pomegranate_sherbet_urn", prop: "chased_silver_aleppo_sherbet_stand" },
    { action: "carve_fez_zellige_star_plaque", prop: "walnut_zellige_mosaic_chisel_bench" },
    { action: "illuminate_maghribi_mushaf_desk", prop: "inlaid_cedar_maghribi_rahle_desk" },
    { action: "hoist_qarawiyyin_bronze_fanous", prop: "arched_limestone_qarawiyyin_hoist" },
    { action: "offer_warm_almond_briouat_sofra", prop: "carved_walnut_briouat_sofra" },
    { action: "inlay_alhambra_cedar_muqarnas", prop: "carved_walnut_alhambra_muqarnas_bench" },
    { action: "pour_isfahan_saffron_quince_samovar", prop: "engraved_copper_isfahan_samovar_stand" },
    { action: "align_granada_brass_qibla_quadrant", prop: "marble_granada_quadrant_plinth" },
    { action: "gild_andalusi_parchment_codex", prop: "inlaid_walnut_andalusi_scriptorium" },
    { action: "hoist_alhambra_pierced_amber_qandil", prop: "arched_granada_marble_qandil_hoist" },
    { action: "offer_warm_walnut_date_maqrud_sofra", prop: "carved_cedar_maqrud_sofra" },
    { action: "tune_granada_brass_celestial_globe", prop: "carved_walnut_granada_globe_stand" },
    { action: "pour_isfahan_rose_saffron_samovar", prop: "chased_copper_isfahan_samovar_stand" },
    { action: "carve_alhambra_muqarnas_plaque", prop: "cedar_alhambra_muqarnas_bench" },
    { action: "bind_granada_andalusi_codex", prop: "walnut_andalusi_bindery_desk" },
    { action: "hoist_alhambra_cobalt_qandil", prop: "arched_marble_alhambra_qandil_hoist" },
    { action: "offer_warm_fig_pistachio_maqrud_sofra", prop: "inlaid_cedar_maqrud_hospitality_sofra" },
    { action: "sight_samarkand_sextant_meridian", prop: "marble_samarkand_sextant_arc_stand" },
    { action: "pour_cairo_hibiscus_brass_ewer", prop: "hammered_brass_cairo_hibiscus_stand" },
    { action: "inlay_bukhara_turquoise_star_tile", prop: "cedar_bukhara_star_tile_workbench" },
    { action: "bind_cairo_mamluk_gilded_mushaf", prop: "walnut_mamluk_gilded_bindery_desk" },
    { action: "hoist_sultan_hassan_amber_qandil", prop: "arched_limestone_sultan_hassan_hoist" },
    { action: "offer_samarkand_apricot_pistachio_sofra", prop: "carved_cedar_samarkand_apricot_sofra" },
    { action: "align_damascus_umayyad_sundial_arch", prop: "limestone_damascus_sundial_plinth" },
    { action: "pour_damascus_tamarind_copper_pitcher", prop: "mother_of_pearl_tamarind_ewer_stand" },
    { action: "carve_cordoba_ivory_muqarnas_casket", prop: "inlaid_cordoba_ivory_casket_bench" },
    { action: "illuminate_damascus_emerald_mushaf", prop: "cedar_damascus_emerald_lectern" },
    { action: "hoist_cordoba_mezquita_bronze_chandelier", prop: "striped_cordoba_voussoir_chandelier_hoist" },
    { action: "offer_damascus_pistachio_baklava_sofra", prop: "octagonal_damascus_baklava_sofra" },
    { action: "align_maragheh_mural_quadrant_arc", prop: "maragheh_brass_quadrant_plinth" },
    { action: "pour_mosul_inlaid_rosewater_ewer", prop: "mosul_silver_inlaid_ewer_stand" },
    { action: "carve_alquds_olivewood_arch_panel", prop: "alquds_olivewood_carving_bench" },
    { action: "illuminate_kufa_parchment_mushaf", prop: "kufa_cedar_parchment_lectern" },
    { action: "hoist_alquds_olive_oil_qandil", prop: "alquds_sandstone_qandil_winch" },
    { action: "offer_alquds_sesame_kaak_sofra", prop: "alquds_olivewood_kaak_sofra" },
    { action: "calibrate_toledo_brass_astrolabe_stand", prop: "toledo_marble_astrolabe_plinth" },
    { action: "pour_sanaa_sidr_qishr_dallah", prop: "sanaa_copper_qishr_brazier_stand" },
    { action: "carve_tlemcen_cedar_muqarnas_arch", prop: "tlemcen_cedar_zellige_bench" },
    { action: "illuminate_shiraz_rose_gold_mushaf", prop: "shiraz_walnut_gilding_lectern" },
    { action: "hoist_tlemcen_pierced_bronze_qandil", prop: "tlemcen_arch_qandil_winch" },
    { action: "offer_sanaa_sidr_honey_dates_sofra", prop: "sanaa_brass_sidr_sofra" },
    { action: "calibrate_palermo_brass_astrolabe_disc", prop: "palermo_marble_astrolabe_plinth" },
    { action: "pour_sanaa_spiced_qishr_dallah", prop: "sanaa_brass_qishr_dallah_stand" },
    { action: "carve_sanaa_qamariya_alabaster_arch", prop: "sanaa_qamariya_carving_bench" },
    { action: "illuminate_timbuktu_sankore_mushaf", prop: "timbuktu_acacia_sankore_lectern" },
    { action: "hoist_edirne_selimiye_tulip_qandil", prop: "edirne_marble_qandil_winch" },
    { action: "offer_edirne_almond_halva_sofra", prop: "edirne_mother_of_pearl_sofra" },
    { action: "calibrate_fustat_brass_astrolabe_stand", prop: "fustat_brass_astrolabe_plinth" },
    { action: "pour_shiraz_rosewater_crystal_ewer", prop: "shiraz_copper_rosewater_ewer_stand" },
    { action: "inlay_kashan_lusterware_mihrab_tile", prop: "kashan_lusterware_tile_workbench" },
    { action: "illuminate_shiraz_gold_border_mushaf", prop: "shiraz_walnut_illumination_lectern" },
    { action: "hoist_tlemcen_cedar_arch_qandil", prop: "tlemcen_horseshoe_arch_qandil_winch" },
    { action: "offer_tlemcen_almond_honey_sofra", prop: "tlemcen_octagonal_almond_sofra" },
    { action: "calibrate_merv_brass_armillary_sphere", prop: "merv_turquoise_armillary_plinth" },
    { action: "pour_nizwa_copper_kahwa_dallah", prop: "nizwa_carved_kahwa_stand" },
    { action: "carve_marrakech_cedar_zellij_panel", prop: "marrakech_zellij_artisan_bench" },
    { action: "illuminate_sarajevo_gazi_mushaf", prop: "sarajevo_walnut_mushaf_lectern" },
    { action: "hoist_marrakech_koutoubia_pierced_qandil", prop: "marrakech_koutoubia_qandil_winch" },
    { action: "offer_nizwa_saffron_halwa_sofra", prop: "nizwa_octagonal_halwa_sofra" },
    { action: "align_merv_sanjar_armillary_sphere", prop: "merv_sanjar_armillary_plinth" },
    { action: "pour_muscat_copper_luban_dallah", prop: "muscat_copper_luban_brazier" },
    { action: "carve_aleppo_limestone_muqarnas_arch", prop: "aleppo_limestone_muqarnas_bench" },
    { action: "illuminate_tabriz_cobalt_gold_mushaf", prop: "tabriz_cobalt_gilding_lectern" },
    { action: "hoist_tabriz_cobalt_bronze_qandil", prop: "tabriz_cobalt_arch_qandil_winch" },
    { action: "offer_muscat_kahwa_khalas_sofra", prop: "muscat_brass_kahwa_sofra" },
    { action: "calibrate_merv_hydrostatic_wisdom_scale", prop: "merv_marble_balance_plinth" },
    { action: "pour_yazd_saffron_pomegranate_samovar", prop: "yazd_terracotta_samovar_stand" },
    { action: "inlay_bursa_emerald_hexagonal_tile", prop: "bursa_walnut_tile_workbench" },
    { action: "illuminate_chinguetti_sahara_mushaf", prop: "chinguetti_acacia_manuscript_lectern" },
    { action: "hoist_yazd_badgir_turquoise_qandil", prop: "yazd_mudbrick_arch_qandil_winch" },
    { action: "offer_chinguetti_mint_tea_dates_sofra", prop: "chinguetti_brass_sahara_sofra" },
    { action: "calibrate_mardin_artuqid_water_clock", prop: "mardin_limestone_water_clock_plinth" },
    { action: "pour_mardin_saffron_cardamom_dallah", prop: "mardin_copper_dallah_brazier" },
    { action: "inlay_khiva_majolica_turquoise_tile", prop: "khiva_carved_elm_tile_workbench" },
    { action: "illuminate_harar_acacia_manuscript", prop: "harar_carved_acacia_lectern" },
    { action: "hoist_multan_kashigari_cobalt_qandil", prop: "multan_cobalt_arch_qandil_winch" },
    { action: "offer_harar_spiced_qishr_dates_sofra", prop: "harar_woven_acacia_hospitality_sofra" },
    { action: "calibrate_khiva_majolica_sundial_pillar", prop: "khiva_turquoise_sundial_plinth" },
    { action: "pour_lahore_brass_kahwa_samovar", prop: "lahore_engraved_samovar_stand" },
    { action: "inlay_lahore_wazir_kashi_mosaic", prop: "lahore_cedar_kashi_workbench" },
    { action: "illuminate_tarim_hadrami_mushaf", prop: "tarim_whitewashed_ilb_lectern" },
    { action: "hoist_seville_giralda_bronze_qandil", prop: "seville_horseshoe_arch_qandil_winch" },
    { action: "offer_tarim_sidr_honey_dates_sofra", prop: "tarim_woven_palm_brass_sofra" },
    { action: "calibrate_rayy_khujandi_mural_sextant", prop: "rayy_marble_sextant_arc_plinth" },
    { action: "pour_sivas_copper_linden_samovar", prop: "sivas_hammered_copper_samovar_stand" },
    { action: "inlay_sivas_gok_medrese_turquoise_tile", prop: "sivas_carved_walnut_tile_workbench" },
    { action: "illuminate_zabid_ashair_mushaf", prop: "zabid_carved_tamarisk_lectern" },
    { action: "hoist_zanzibar_coral_arch_qandil", prop: "zanzibar_coral_arch_qandil_winch" },
    { action: "offer_zabid_spiced_qahwa_dates_sofra", prop: "zabid_woven_palm_copper_sofra" },
    { action: "calibrate_sivas_seljuk_meridian_sundial", prop: "sivas_limestone_seljuk_sundial_plinth" },
    { action: "pour_kashgar_jade_cardamom_samovar", prop: "kashgar_copper_carved_samovar_stand" },
    { action: "carve_lamu_coral_teak_lintel", prop: "lamu_carved_teak_coral_workbench" },
    { action: "illuminate_ghardaia_oasis_manuscript", prop: "ghardaia_palmwood_mzab_lectern" },
    { action: "hoist_sivas_gok_medrese_qandil", prop: "sivas_turquoise_arch_qandil_winch" },
    { action: "offer_lamu_clove_kahawa_dates_sofra", prop: "lamu_woven_teak_hospitality_sofra" },
    { action: "calibrate_samarra_malwiya_azimuth_dial", prop: "samarra_alabaster_azimuth_plinth" },
    { action: "pour_amasya_tin_copper_sage_samovar", prop: "amasya_carved_walnut_samovar_stand" },
    { action: "inlay_balkh_lapis_octagon_tile", prop: "balkh_carved_cedar_mosaic_bench" },
    { action: "illuminate_balkh_kufic_mushaf", prop: "balkh_inlaid_walnut_lectern" },
    { action: "hoist_kilwa_coral_dome_qandil", prop: "kilwa_coral_stone_qandil_winch" },
    { action: "offer_kilwa_spiced_clove_qahwa_sofra", prop: "kilwa_woven_raffia_brass_sofra" },
    { action: "calibrate_qazvin_celestial_meridian_ring", prop: "qazvin_lapis_marble_meridian_plinth" },
    { action: "pour_mostar_hammered_copper_linden_ibrik", prop: "mostar_carved_walnut_copper_tray_stand" },
    { action: "inlay_tunis_zaytuna_cobalt_star_tile", prop: "tunis_carved_olivewood_zellige_bench" },
    { action: "illuminate_ghadames_oasis_parchment_mushaf", prop: "ghadames_palm_cedar_scriptorium_lectern" },
    { action: "hoist_tunis_zaytuna_courtyard_qandil", prop: "tunis_zaytuna_limestone_qandil_winch" },
    { action: "offer_mostar_walnut_baklava_tea_sofra", prop: "mostar_engraved_copper_walnut_sofra" },
    { action: "calibrate_balkh_lapis_meridian_astrolabe", prop: "balkh_lapis_limestone_astrolabe_plinth" },
    { action: "pour_amasya_copper_mint_samovar", prop: "amasya_hammered_copper_samovar_stand" },
    { action: "inlay_meknes_emerald_zellij_arch", prop: "meknes_cedar_zellij_artisan_bench" },
    { action: "illuminate_kano_indigo_manuscript", prop: "kano_acacia_sahel_lectern" },
    { action: "hoist_meknes_bab_mansour_qandil", prop: "meknes_emerald_arch_qandil_winch" },
    { action: "offer_kano_ginger_dates_sofra", prop: "kano_woven_acacia_hospitality_sofra" },
    { action: "calibrate_divrigi_carved_sandstone_sundial", prop: "divrigi_carved_sandstone_sundial_plinth" },
    { action: "pour_shibam_earthen_spiced_qishr_dallah", prop: "shibam_lime_plaster_qishr_dallah_stand" },
    { action: "inlay_djerba_turquoise_courtyard_arch_tile", prop: "djerba_whitewashed_turquoise_tile_bench" },
    { action: "illuminate_djerba_whitewashed_mushaf_lectern", prop: "djerba_olivewood_courtyard_lectern" },
    { action: "hoist_nablus_olive_glass_sanctuary_qandil", prop: "nablus_limestone_olive_qandil_winch" },
    { action: "offer_shibam_date_honey_qishr_sofra", prop: "shibam_tamarisk_date_honey_sofra" },
    { action: "calibrate_ghazni_marble_celestial_astrolabe", prop: "ghazni_carved_marble_astrolabe_plinth" },
    { action: "pour_diriyah_brass_cardamom_dallah", prop: "diriyah_najdi_brass_dallah_stand" },
    { action: "inlay_tetouan_turquoise_zellij_panel", prop: "tetouan_carved_cedar_zellij_bench" },
    { action: "illuminate_sohar_frankincense_mushaf", prop: "sohar_teak_maritime_lectern" },
    { action: "hoist_tetouan_andalusian_qandil", prop: "tetouan_turquoise_arch_qandil_winch" },
    { action: "offer_sohar_halwa_kahwa_sofra", prop: "sohar_woven_palm_brass_sofra" },
    { action: "calibrate_erzurum_basalt_solar_quadrant", prop: "erzurum_carved_basalt_quadrant_plinth" },
    { action: "pour_kerman_copper_saffron_samovar", prop: "kerman_hammered_copper_samovar_stand" },
    { action: "inlay_kerman_turquoise_qanat_tile", prop: "kerman_glazed_turquoise_tile_bench" },
    { action: "illuminate_sfax_olivewood_mushaf", prop: "sfax_carved_olivewood_lectern" },
    { action: "hoist_sfax_aghlabid_courtyard_qandil", prop: "sfax_limestone_arch_qandil_winch" },
    { action: "offer_prizren_filigree_halva_sofra", prop: "prizren_walnut_filigree_sofra" },
    { action: "calibrate_bidar_silver_bidri_astrolabe", prop: "bidar_inlaid_silver_astrolabe_plinth" },
    { action: "pour_srinagar_copper_kahwa_samovar", prop: "srinagar_carved_walnut_samovar_stand" },
    { action: "inlay_sheki_stained_shebeke_lattice", prop: "sheki_carved_walnut_shebeke_bench" },
    { action: "illuminate_derbent_caspian_mushaf", prop: "derbent_limestone_walnut_lectern" },
    { action: "hoist_sheki_jewel_sanctuary_qandil", prop: "sheki_stained_arch_qandil_winch" },
    { action: "offer_srinagar_walnut_kahwa_sofra", prop: "srinagar_engraved_copper_kahwa_sofra" },
    { action: "calibrate_diyarbakir_basalt_solar_dial", prop: "diyarbakir_basalt_solar_dial_plinth" },
    { action: "pour_berat_copper_ibrik_kahwa", prop: "berat_carved_walnut_ibrik_stand" },
    { action: "inlay_thatta_cobalt_kashi_star", prop: "thatta_sandstone_kashi_bench" },
    { action: "illuminate_agadez_sahel_mushaf", prop: "agadez_acacia_mushaf_lectern" },
    { action: "hoist_thatta_kashi_sanctuary_qandil", prop: "thatta_kashi_arch_qandil_winch" },
    { action: "offer_berat_walnut_fig_sofra", prop: "berat_copper_fig_sofra" },
    { action: "calibrate_kayseri_tufa_solar_astrolabe", prop: "kayseri_tufa_solar_astrolabe_plinth" },
    { action: "pour_travnik_copper_djezva_kahwa", prop: "travnik_carved_walnut_djezva_stand" },
    { action: "inlay_kayseri_turquoise_seljuk_tile", prop: "kayseri_seljuk_turquoise_tile_bench" },
    { action: "illuminate_sousse_ribat_mushaf", prop: "sousse_olivewood_mushaf_lectern" },
    { action: "hoist_bijapur_basalt_dome_qandil", prop: "bijapur_basalt_arch_qandil_winch" },
    { action: "offer_travnik_walnut_baklava_sofra", prop: "travnik_walnut_baklava_sofra" },
    { action: "calibrate_turkistan_timurid_astrolabe", prop: "turkistan_turquoise_astrolabe_plinth" },
    { action: "pour_kazan_silver_samovar_tea", prop: "kazan_carved_birch_samovar_stand" },
    { action: "inlay_golconda_emerald_star_tile", prop: "golconda_granite_inlay_bench" },
    { action: "illuminate_djenne_toron_mushaf", prop: "djenne_adobe_cedar_mushaf_lectern" },
    { action: "hoist_golconda_deccan_sanctuary_qandil", prop: "golconda_granite_arch_qandil_winch" },
    { action: "offer_kazan_honey_walnut_sofra", prop: "kazan_silver_honey_sofra" },
    { action: "calibrate_baku_shirvanshah_astrolabe", prop: "baku_limestone_astrolabe_plinth" },
    { action: "pour_baku_absheron_saffron_samovar", prop: "baku_engraved_copper_samovar_stand" },
    { action: "inlay_tashkent_hazrati_star_tile", prop: "tashkent_turquoise_inlay_bench" },
    { action: "illuminate_tashkent_hazrati_mushaf", prop: "tashkent_carved_walnut_mushaf_lectern" },
    { action: "hoist_mombasa_coral_sanctuary_qandil", prop: "mombasa_coral_arch_qandil_winch" },
    { action: "offer_baku_saffron_pakhlava_sofra", prop: "baku_copper_pakhlava_sofra" },
    { action: "calibrate_nakhchivan_glazed_astrolabe", prop: "nakhchivan_turquoise_astrolabe_plinth" },
    { action: "pour_gaziantep_copper_kahwa", prop: "gaziantep_carved_walnut_kahwa_stand" },
    { action: "inlay_nakhchivan_turquoise_brick_tile", prop: "nakhchivan_terracotta_inlay_bench" },
    { action: "illuminate_monastir_ribat_mushaf", prop: "monastir_limestone_cedar_mushaf_lectern" },
    { action: "hoist_taza_bronze_sanctuary_qandil", prop: "taza_cedar_arch_qandil_winch" },
    { action: "offer_gaziantep_pistachio_baklava_sofra", prop: "gaziantep_copper_pistachio_sofra" },
    { action: "calibrate_shakhrisabz_majolica_astrolabe", prop: "shakhrisabz_majolica_astrolabe_plinth" },
    { action: "pour_safranbolu_copper_cezve_kahwa", prop: "safranbolu_carved_walnut_cezve_stand" },
    { action: "inlay_essaouira_thuya_star_panel", prop: "essaouira_thuya_marquetry_bench" },
    { action: "illuminate_jeddah_roshan_mushaf", prop: "jeddah_coral_teak_mushaf_lectern" },
    { action: "hoist_essaouira_atlantic_sanctuary_qandil", prop: "essaouira_sandstone_arch_qandil_winch" },
    { action: "offer_safranbolu_saffron_lokum_sofra", prop: "safranbolu_copper_lokum_sofra" },
    { action: "calibrate_plovdiv_dzhumaya_sundial", prop: "plovdiv_limestone_sundial_plinth" },
    { action: "pour_rabat_cedar_mint_samovar", prop: "rabat_engraved_brass_mint_samovar" },
    { action: "inlay_lucknow_imambara_star_tile", prop: "lucknow_marble_inlay_bench" },
    { action: "illuminate_rabat_hassan_mushaf", prop: "rabat_carved_cedar_mushaf_lectern" },
    { action: "hoist_malacca_teak_sanctuary_qandil", prop: "malacca_carved_teak_qandil_winch" },
    { action: "offer_plovdiv_walnut_baklava_sofra", prop: "plovdiv_copper_baklava_sofra" },
    { action: "calibrate_ardabil_cobalt_astrolabe", prop: "ardabil_cobalt_astrolabe_plinth" },
    { action: "pour_ohrid_saffron_kahwa", prop: "ohrid_carved_timber_kahwa_stand" },
    { action: "carve_ahmadabad_sandstone_jali", prop: "ahmadabad_sandstone_jali_bench" },
    { action: "illuminate_bejaia_ribat_mushaf", prop: "bejaia_cedar_arch_mushaf_lectern" },
    { action: "hoist_ahmadabad_brass_sanctuary_qandil", prop: "ahmadabad_jali_arch_qandil_winch" },
    { action: "offer_ohrid_saffron_lokum_sofra", prop: "ohrid_copper_lokum_sofra" },
    { action: "calibrate_alula_sandstone_astrolabe", prop: "alula_sandstone_astrolabe_plinth" },
    { action: "pour_skopje_mustafa_copper_ibrik", prop: "skopje_mustafa_copper_ibrik_stand" },
    { action: "inlay_zanjan_soltaniyeh_star_panel", prop: "zanjan_soltaniyeh_star_bench" },
    { action: "illuminate_zanjan_lapis_mushaf", prop: "zanjan_lapis_mushaf_lectern" },
    { action: "hoist_turpan_emin_sanctuary_qandil", prop: "turpan_emin_brick_qandil_winch" },
    { action: "offer_skopje_walnut_halva_sofra", prop: "skopje_walnut_halva_sofra" },
    { action: "calibrate_razgrad_ibrahim_sundial", prop: "razgrad_travertine_sundial_plinth" },
    { action: "pour_chefchaouen_indigo_mint_samovar", prop: "chefchaouen_cobalt_mint_samovar" },
    { action: "inlay_ahmedabad_jaali_star_tile", prop: "ahmedabad_sandstone_jaali_bench" },
    { action: "illuminate_chefchaouen_cedar_mushaf", prop: "chefchaouen_rif_cedar_mushaf_lectern" },
    { action: "hoist_aceh_camphor_sanctuary_qandil", prop: "aceh_carved_camphor_qandil_winch" },
    { action: "offer_razgrad_walnut_halva_sofra", prop: "razgrad_copper_halva_sofra" },
    { action: "calibrate_ganja_turquoise_astrolabe", prop: "ganja_turquoise_astrolabe_plinth" },
    { action: "pour_shkodra_copper_cezve_kahwa", prop: "shkodra_carved_walnut_kahwa_stand" },
    { action: "inlay_kutahya_cobalt_star_tile", prop: "kutahya_glazed_tile_bench" },
    { action: "illuminate_brunei_darussalam_mushaf", prop: "brunei_carved_merbau_mushaf_lectern" },
    { action: "hoist_kutahya_ceramic_sanctuary_qandil", prop: "kutahya_cobalt_arch_qandil_winch" },
    { action: "offer_shkodra_walnut_lokum_sofra", prop: "shkodra_hammered_copper_lokum_sofra" },
    { action: "calibrate_nain_stucco_astrolabe", prop: "nain_stucco_astrolabe_plinth" },
    { action: "pour_bitola_ishak_copper_ibrik", prop: "bitola_ishak_copper_ibrik_stand" },
    { action: "carve_kastamonu_mahmut_walnut_panel", prop: "kastamonu_mahmut_walnut_bench" },
    { action: "illuminate_kastamonu_gold_mushaf", prop: "kastamonu_gold_mushaf_lectern" },
    { action: "hoist_jaunpur_atala_sanctuary_qandil", prop: "jaunpur_atala_stone_qandil_winch" },
    { action: "offer_bitola_sesame_halva_sofra", prop: "bitola_sesame_halva_sofra" },
    { action: "calibrate_shumen_tombul_sundial", prop: "shumen_tombul_limestone_sundial_plinth" },
    { action: "pour_oualata_saharan_mint_teapot", prop: "oualata_engraved_silver_teapot_stand" },
    { action: "inlay_hamadan_alaviyan_stucco_panel", prop: "hamadan_alaviyan_stucco_bench" },
    { action: "illuminate_oualata_sahara_mushaf", prop: "oualata_acacia_mushaf_lectern" },
    { action: "hoist_tripoli_mansouri_sanctuary_qandil", prop: "tripoli_mansouri_qandil_winch" },
    { action: "offer_shumen_walnut_baklava_sofra", prop: "shumen_copper_baklava_sofra" },
    { action: "calibrate_hama_ablaq_astrolabe", prop: "hama_ablaq_astrolabe_plinth" },
    { action: "pour_vidin_danube_copper_ibrik", prop: "vidin_carved_walnut_ibrik_stand" },
    { action: "inlay_tripoli_mansouri_star_tile", prop: "tripoli_mansouri_limestone_bench" },
    { action: "illuminate_vidin_library_mushaf", prop: "vidin_pazvantoglu_mushaf_lectern" },
    { action: "hoist_xian_celadon_sanctuary_qandil", prop: "xian_carved_cedar_qandil_winch" },
    { action: "offer_vidin_walnut_baklava_sofra", prop: "vidin_hammered_copper_baklava_sofra" },
    { action: "calibrate_silistra_danube_sundial", prop: "silistra_danube_limestone_sundial_plinth" },
    { action: "pour_tokat_copper_kahwa_ibrik", prop: "tokat_hammered_copper_ibrik_stand" },
    { action: "inlay_tokat_gok_medrese_tile", prop: "tokat_gok_turquoise_tile_bench" },
    { action: "illuminate_semnan_jameh_mushaf", prop: "semnan_walnut_mushaf_lectern" },
    { action: "hoist_mahdia_sanctuary_qandil", prop: "mahdia_sandstone_qandil_winch" },
    { action: "offer_silistra_walnut_halva_sofra", prop: "silistra_copper_halva_sofra" },
    { action: "calibrate_zavareh_stucco_astrolabe", prop: "zavareh_stucco_astrolabe_plinth" },
    { action: "pour_tetovo_painted_copper_ibrik", prop: "tetovo_painted_walnut_ibrik_stand" },
    { action: "inlay_tokat_gok_turquoise_tile", prop: "tokat_turquoise_tile_bench" },
    { action: "illuminate_tokat_gold_mushaf", prop: "tokat_carved_walnut_mushaf_lectern" },
    { action: "hoist_mandu_sandstone_sanctuary_qandil", prop: "mandu_sandstone_arch_qandil_winch" },
    { action: "offer_tetovo_walnut_baklava_sofra", prop: "tetovo_copper_baklava_sofra" },
    { action: "calibrate_ruse_danube_sundial", prop: "ruse_danube_sandstone_sundial_plinth" },
    { action: "pour_sinop_pervane_copper_ibrik", prop: "sinop_pervane_copper_ibrik_stand" },
    { action: "inlay_sinop_alaeddin_tile", prop: "sinop_alaeddin_turquoise_tile_bench" },
    { action: "illuminate_termez_hadith_mushaf", prop: "termez_walnut_mushaf_lectern" },
    { action: "hoist_taroudant_sanctuary_qandil", prop: "taroudant_ochre_qandil_winch" },
    { action: "offer_ruse_hazelnut_baklava_sofra", prop: "ruse_copper_baklava_sofra" },
    { action: "calibrate_bulgar_limestone_astrolabe", prop: "bulgar_limestone_astrolabe_plinth" },
    { action: "pour_samokov_bayrakli_copper_ibrik", prop: "samokov_bayrakli_walnut_ibrik_stand" },
    { action: "inlay_bakhchisarai_jade_star_tile", prop: "bakhchisarai_jade_tile_bench" },
    { action: "illuminate_bakhchisarai_gold_mushaf", prop: "bakhchisarai_walnut_mushaf_lectern" },
    { action: "hoist_gulbarga_vault_sanctuary_qandil", prop: "gulbarga_sandstone_qandil_winch" },
    { action: "offer_samokov_walnut_halva_sofra", prop: "samokov_hammered_copper_halva_sofra" },
    { action: "calibrate_kyustendil_fatih_sundial", prop: "kyustendil_fatih_sandstone_sundial_plinth" },
    { action: "pour_urfa_balikli_copper_ibrik", prop: "urfa_balikli_copper_ibrik_stand" },
    { action: "inlay_urfa_limestone_tile", prop: "urfa_limestone_turquoise_tile_bench" },
    { action: "illuminate_osh_fergana_mushaf", prop: "osh_apricotwood_mushaf_lectern" },
    { action: "hoist_tozeur_oasis_qandil", prop: "tozeur_ochre_brick_qandil_winch" },
    { action: "offer_kyustendil_walnut_baklava_sofra", prop: "kyustendil_copper_baklava_sofra" },
    { action: "calibrate_constantine_limestone_astrolabe", prop: "constantine_limestone_astrolabe_plinth" },
    { action: "pour_kardzhali_rhodope_copper_ibrik", prop: "kardzhali_rhodope_copper_ibrik_stand" },
    { action: "inlay_tozeur_ochre_brick_star", prop: "tozeur_ochre_brick_bench" },
    { action: "illuminate_tozeur_palm_gold_mushaf", prop: "tozeur_palm_mushaf_lectern" },
    { action: "hoist_hebron_cobalt_sanctuary_qandil", prop: "hebron_cobalt_qandil_winch" },
    { action: "offer_kardzhali_walnut_honey_sofra", prop: "kardzhali_walnut_honey_sofra" },
    { action: "calibrate_zaragoza_alabaster_astrolabe", prop: "zaragoza_alabaster_astrolabe_plinth" },
    { action: "pour_haskovo_eski_copper_ibrik", prop: "haskovo_eski_copper_ibrik_stand" },
    { action: "inlay_kokand_turquoise_star_tile", prop: "kokand_turquoise_tile_bench" },
    { action: "illuminate_kokand_walnut_gold_mushaf", prop: "kokand_walnut_mushaf_lectern" },
    { action: "hoist_alanya_terracotta_sanctuary_qandil", prop: "alanya_terracotta_qandil_winch" },
    { action: "offer_haskovo_sesame_halva_sofra", prop: "haskovo_copper_halva_sofra" },
    { action: "calibrate_basra_limestone_astrolabe", prop: "basra_limestone_astrolabe_plinth" },
    { action: "pour_sliven_balkan_copper_ibrik", prop: "sliven_balkan_copper_ibrik_stand" },
    { action: "inlay_taiz_ashrafiya_star_tile", prop: "taiz_ashrafiya_star_bench" },
    { action: "illuminate_basra_calligraphy_mushaf", prop: "basra_calligraphy_mushaf_lectern" },
    { action: "hoist_hyderabad_charminar_qandil", prop: "hyderabad_charminar_qandil_winch" },
    { action: "offer_sliven_walnut_fig_sofra", prop: "sliven_walnut_fig_sofra" },
    { action: "calibrate_malaga_alcazaba_astrolabe", prop: "malaga_alcazaba_astrolabe_plinth" },
    { action: "pour_stara_zagora_rose_copper_ibrik", prop: "stara_zagora_copper_ibrik_stand" },
    { action: "inlay_manisa_muradiye_star_tile", prop: "manisa_muradiye_tile_bench" },
    { action: "illuminate_manisa_walnut_gold_mushaf", prop: "manisa_walnut_mushaf_lectern" },
    { action: "hoist_elbasan_walnut_sanctuary_qandil", prop: "elbasan_walnut_qandil_winch" },
    { action: "offer_stara_zagora_rose_halva_sofra", prop: "stara_zagora_copper_halva_sofra" },
    { action: "carve_qayrawan_teak_minbar_panel", prop: "carved_teak_qayrawan_minbar_bench" },
    { action: "pour_damascus_cardamom_rose_samovar", prop: "engraved_silver_damascus_samovar_stand" },
    { action: "calibrate_samarkand_mural_sextant", prop: "marble_samarkand_sextant_plinth" },
    { action: "bind_bukhara_lapis_codex_folio", prop: "inlaid_walnut_bukhara_bindery_desk" },
    { action: "hoist_qayrawan_pierced_bronze_chandelier", prop: "arched_sandstone_qayrawan_winch_frame" },
    { action: "offer_warm_pistachio_baklava_sofra", prop: "carved_walnut_baklava_sofra" },
    { action: "carve_konya_seljuk_turquoise_star_arch", prop: "konya_seljuk_turquoise_arch_bench" },
    { action: "pour_baghdad_saffron_pomegranate_ewer", prop: "baghdad_brass_saffron_ewer_stand" },
    { action: "align_baghdad_house_of_wisdom_armillary", prop: "baghdad_marble_armillary_plinth" },
    { action: "illuminate_iznik_cobalt_quran_folio", prop: "iznik_walnut_cobalt_bindery_desk" },
    { action: "hoist_medina_brass_crescent_qandil", prop: "medina_sandstone_qandil_winch_arch" },
    { action: "offer_warm_medina_ajwa_sesame_sofra", prop: "medina_carved_walnut_ajwa_sofra" },
    { action: "sight_qayrawan_brass_equatorial_ring", prop: "qayrawan_brass_equatorial_ring_stand" },
    { action: "pour_damascus_cardamom_amber_samovar", prop: "damascus_cardamom_amber_samovar_stand" },
    { action: "inlay_bukhara_turquoise_star_panel", prop: "bukhara_turquoise_star_workbench" },
    { action: "illuminate_samarkand_lapis_mushaf", prop: "samarkand_lapis_scriptorium_desk" },
    { action: "hoist_qayrawan_amber_qandil_winch", prop: "qayrawan_arched_amber_qandil_crane" },
    { action: "offer_warm_damascus_pistachio_maamoul_sofra", prop: "damascus_inlaid_maamoul_sofra" },
    { action: "carve_cordoba_ivory_pyxis_lid", prop: "cordoba_cedar_inlay_lathe_bench" },
    { action: "pour_istanbul_saffron_sherbet_ibrik", prop: "ottoman_silver_sherbet_tray_stand" },
    { action: "calibrate_nishapur_brass_torquetum", prop: "nishapur_turquoise_meridian_plinth" },
    { action: "illuminate_herat_lapis_shamsa_folio", prop: "herat_ebony_calligrapher_desk" },
    { action: "hoist_istanbul_iznik_glass_qandil", prop: "arched_marble_iznik_winch_column" },
    { action: "offer_damascus_fig_walnut_maamoul_sofra", prop: "mother_of_pearl_damascus_maamoul_sofra" },
    { action: "offer_warm_almond_halwa_platter", prop: "low_cedar_hospitality_halwa_sofra" },
    { action: "calibrate_brass_meridian_orrery", prop: "pedestal_brass_meridian_orrery" },
    { action: "pour_rosewater_crystal_flagon", prop: "marble_rosewater_flagon_stand" },
    { action: "trim_cedar_mashrabiya_lattice", prop: "carved_cedar_mashrabiya_easel" },
    { action: "ink_gilded_naskh_folio", prop: "walnut_naskh_calligraphy_desk" },
    { action: "kindle_sapphire_mihrab_qandil", prop: "limestone_sapphire_qandil_pedestal" },
    { action: "offer_warm_pistachio_qatayef_tray", prop: "low_olivewood_qatayef_sofra" },
    { action: "polish_emerald_astrolabe_ring", prop: "carved_marble_observatory_plinth" },
    { action: "pour_pomegranate_blossom_syrup", prop: "fluted_crystal_sharbat_carafe_stand" },
    { action: "weave_amber_prayer_tasbih", prop: "inlaid_cedar_beadcraft_table" },
    { action: "illuminate_lapis_muhaqqaq_mushaf", prop: "stepped_walnut_scriptorium_desk" },
    { action: "kindle_jade_courtyard_mishkat", prop: "octagonal_limestone_mishkat_arch_stand" },
    { action: "offer_warm_fig_walnut_maamoul_tray", prop: "carved_brass_hospitality_tabouret" },
    { action: "pour_cardamom_rose_dallah", prop: "carved_walnut_dallah_brazier_stand" },
    { action: "polish_bukhara_turquoise_dome_finial", prop: "fluted_sandstone_finial_workbench" },
    { action: "inscribe_cordoba_gold_thuluth_panel", prop: "tilted_cedar_thuluth_easel" },
    { action: "hoist_damascus_amber_qandil", prop: "arched_walnut_qandil_hoist_stand" },
    { action: "water_courtyard_citrus_sapling", prop: "glazed_turquoise_citrus_planter" },
    { action: "offer_warm_honey_sesame_halwa_tray", prop: "engraved_brass_hospitality_sofra" },

    { action: "inscribe_cedar_arch_beam", prop: "carved_cedar_arch_beam" },
    { action: "tend_courtyard_rose_trellis", prop: "jasmine_rose_courtyard_trellis" },
    { action: "offer_warm_barley_bowl", prop: "glazed_ceramic_charity_bowl" },
    { action: "polish_brass_mihrab_candelabra", prop: "brass_mihrab_candelabra" },
    { action: "offer_saffron_dates_tray", prop: "brass_dates_hospitality_tray" },
    { action: "fold_velvet_masjid_curtain", prop: "emerald_sanctuary_curtain" },
    { action: "carve_cedar_star_panel", prop: "carved_cedar_rosette_panel" },
    { action: "weave_emerald_sanctuary_cloth", prop: "gilded_tapestry_shuttle_frame" },
    { action: "set_ramadan_iftar_tray", prop: "brass_iftar_hospitality_tray" },
    { action: "unfurl_mihrab_arch_banner", prop: "embroidered_mihrab_banner" },
    { action: "carve_cedar_minbar_panel", prop: "cedar_minbar_workbench" },
    { action: "align_qibla_brass_compass", prop: "inlaid_marble_qibla_pedestal" },
    { action: "carve_cedar_mihrab_panel", prop: "cedar_mihrab_lattice" },
    { action: "pour_saffron_tea_samovar", prop: "brass_courtyard_samovar" },
    { action: "unfurl_library_codex_scroll", prop: "illuminated_library_codex" },
    { action: "arrange_orphan_eid_parcel", prop: "tied_linen_sadaqah_parcel" },
    { action: "ignite_brass_mihrab_lamp", prop: "carved_mihrab_qandil" },
    { action: "unroll_courtyard_saf_carpet", prop: "woven_emerald_saff_runner" },
    { action: "stack_scholar_parchment_codices", prop: "cedar_codex_lectern" },
    { action: "burnish_mihrab_lamp_glass", prop: "pierced_brass_qandil_bowl" },
    { action: "sketch_arch_compass_stone", prop: "brass_mason_dividers" },
    { action: "carve_cedar_mihrab_screen", prop: "carved_cedar_mashrabiya_panel" },
    { action: "hang_courtyard_water_skin", prop: "leather_courtyard_sabil_skin" },
    { action: "pour_olive_oil_sanctuary_lamp", prop: "spouts_copper_oil_cruet" },
    { action: "arrange_courtyard_stone_lanterns", prop: "stepped_limestone_lantern_row" },
    { action: "unroll_kufic_scroll_lectern", prop: "carved_walnut_scroll_desk" },
    { action: "shade_traveler_palm_canopy", prop: "woven_palm_shade_frame" },
    { action: "sight_qibla_astrolabe", prop: "engraved_brass_astrolabe" },
    { action: "mend_woven_prayer_mat", prop: "loom_shuttle_sajjadah" },
    { action: "weigh_honest_saffron_scale", prop: "brass_merchant_mizan" },
    { action: "inscribe_brass_astrolabe_plate", prop: "engraved_brass_reticle" },
    { action: "hang_prayer_beads_niche", prop: "carved_cedar_misbaha_hook" },
    { action: "offer_warm_milk_traveler", prop: "glazed_ceramic_hospitality_bowl" },
    { action: "pour_honey_healing_jar", prop: "earthen_honey_vessel" },
    { action: "offer_date_bowl_guest", prop: "brass_date_platter" },
    { action: "roll_caravan_prayer_scroll", prop: "cedar_scroll_case" },
    { action: "pour_incense_bakhoor_censer", prop: "brass_bakhoor_mabkhara" },
    { action: "untie_travel_scroll_covenant", prop: "wax_sealed_parchment" },
    { action: "fold_sajjadah_after_salah", prop: "folded_mihrab_sajjadah" },
    { action: "inscribe_parchment_kitab", prop: "angled_calligraphy_desk" },
    { action: "hang_mosque_arch_qandil", prop: "chained_brass_qandil" },
    { action: "place_mushaf_on_rahle", prop: "inlaid_cedar_rahle" },
    { action: "hang_calligraphy_wall_plaque", prop: "wooden_dhikr_plaque" },
    { action: "fold_travel_prayer_rug", prop: "folded_sajjadah_bundle" },
    { action: "open_knowledge_book_chest", prop: "cedar_manuscript_chest" },
    { action: "unfold_clean_sajjadah_arch", prop: "mihrab_prayer_sajjadah" },
    { action: "open_mashrabiya_shutter", prop: "mashrabiya_shutter_frame" },
    { action: "roll_out_scroll_map", prop: "brass_scroll_table" },
    { action: "cradle_healing_bowl", prop: "copper_herbal_bowl" },
    { action: "unfasten_travel_cloak", prop: "dusty_travel_cloak" },
    { action: "inscribe_stone_ayah", prop: "carved_limestone_tablet" },
    { action: "hang_crescent_oil_lamp", prop: "chained_mihrab_lamp" },
    { action: "lift_orphan_gift_bundle", prop: "wrapped_mercy_bundle" },
    { action: "sketch_geometric_star", prop: "geometric_divider_slate" },
    { action: "polish_brass_astrolabe", prop: "engraved_astrolabe_cloth" },
    { action: "turn_from_phone", prop: "phone_distraction" },
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "pour_zamzam_cup", prop: "brass_ewer_cup" },
    { action: "offer_water_cup", prop: "brass_water_goblet" },
    { action: "dua_raised", prop: "none" },
    { action: "salah_sujood", prop: "prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "salah_ruku", prop: "prayer_mat" },
    { action: "salah_jalsah", prop: "prayer_mat" },
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_mountain_ascent: [
    { action: "climb_burden", prop: "burden_stone" },
    { action: "press_golden_olive_oil", prop: "stone_olive_oil_cruet" },
    { action: "tend_courtyard_olive_graft", prop: "terracotta_olive_graft_planter" },
    { action: "kindle_courtyard_crescent_brazier", prop: "fluted_brass_courtyard_brazier" },
    { action: "raise_fajr_lantern_minaret", prop: "archway_fajr_beacon" },
    { action: "shade_courtyard_jasmine_vine", prop: "arched_jasmine_trellis" },
    { action: "lower_bucket_stone_cistern", prop: "arched_stone_cistern_pulley" },
    { action: "stack_charity_flour_sacks", prop: "tied_burlap_sadaqah_sack" },
    { action: "plant_olive_sapling_terrace", prop: "stone_terrace_sapling" },
    { action: "trim_courtyard_pomegranate_bough", prop: "pomegranate_arch_pruner" },
    { action: "raise_sanctuary_banner_lamp", prop: "crescent_courtyard_staff" },
    { action: "prune_courtyard_fig_branch", prop: "fig_courtyard_trellis" },
    { action: "fill_ceramic_water_flask", prop: "courtyard_water_spout" },
    { action: "brace_mountain_staff_wind", prop: "olivewood_travel_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "carve_arch_muqarnas_stone", prop: "limestone_chisel_plinth" },
    { action: "distribute_grain_sadaqah", prop: "woven_grain_measure" },
    { action: "shield_flame_lantern_wind", prop: "wind_guarded_lantern" },
    { action: "tend_pomegranate_orchard_branch", prop: "pomegranate_bough_trellis" },
    { action: "mend_courtyard_arch_stone", prop: "carved_keystone_block" },
    { action: "sweep_fallen_leaves_path", prop: "palm_frond_sweeper" },
    { action: "place_stone_milestone", prop: "carved_waystone_pillar" },
    { action: "shelter_sapling_wind", prop: "stone_sapling_guard" },
    { action: "trim_olive_branch", prop: "olive_pruning_branch" },
    { action: "lift_shield_steady", prop: "damascus_buckler_shield" },
    { action: "release_heavy_chains", prop: "broken_iron_shackles" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
  ],
  sabr_desert_lantern: [
    { action: "lantern_walk", prop: "lantern" },
    { action: "ladle_charity_soup_bowl", prop: "copper_imaret_soup_ladle" },
    { action: "set_ramadan_iftar_tray", prop: "brass_iftar_hospitality_tray" },
    { action: "pour_zamzam_copper_goblet", prop: "chased_zamzam_pitcher" },
    { action: "kindle_courtyard_crescent_brazier", prop: "fluted_brass_courtyard_brazier" },
    { action: "align_qibla_brass_compass", prop: "inlaid_marble_qibla_pedestal" },
    { action: "raise_fajr_lantern_minaret", prop: "archway_fajr_beacon" },
    { action: "set_marble_ablution_pitcher", prop: "hammered_copper_ibrik_basin" },
    { action: "lower_bucket_stone_cistern", prop: "arched_stone_cistern_pulley" },
    { action: "ignite_brass_mihrab_lamp", prop: "carved_mihrab_qandil" },
    { action: "wind_caravan_compass_chain", prop: "pocket_brass_qibla_dial" },
    { action: "sight_qibla_astrolabe", prop: "engraved_brass_astrolabe" },
    { action: "hoist_archway_crescent_lamp", prop: "pulley_courtyard_fanous" },
    { action: "raise_sanctuary_banner_lamp", prop: "crescent_courtyard_staff" },
    { action: "offer_warm_milk_traveler", prop: "glazed_ceramic_hospitality_bowl" },
    { action: "inscribe_brass_astrolabe_plate", prop: "engraved_brass_reticle" },
    { action: "carry_lantern_across_arch", prop: "brass_crescent_lantern" },
    { action: "fill_ceramic_water_flask", prop: "courtyard_water_spout" },
    { action: "roll_caravan_prayer_scroll", prop: "cedar_scroll_case" },
    { action: "brace_mountain_staff_wind", prop: "olivewood_travel_staff" },
    { action: "mark_qibla_stone_sundial", prop: "carved_qibla_dial" },
    { action: "arrange_lanterns_ramadan_steps", prop: "tiered_lantern_steps" },
    { action: "untie_travel_scroll_covenant", prop: "wax_sealed_parchment" },
    { action: "secure_caravan_tent_peg", prop: "cedar_tent_mallet" },
    { action: "shield_flame_lantern_wind", prop: "wind_guarded_lantern" },
    { action: "draw_zamzam_stone_well", prop: "carved_well_pulley" },
    { action: "pour_rainwater_stone_trough", prop: "stone_water_trough" },
    { action: "walk_lantern_procession", prop: "swinging_brass_fanous" },
    { action: "walk_fajr_mosque_path", prop: "dawn_brass_lantern" },
    { action: "raise_crescent_beacon", prop: "crescent_lantern_staff" },
    { action: "place_stone_milestone", prop: "carved_waystone_pillar" },
    { action: "shelter_sapling_wind", prop: "stone_sapling_guard" },
    { action: "polish_brass_astrolabe", prop: "engraved_astrolabe_cloth" },
    { action: "step_across_threshold", prop: "brass_arch_key" },
    { action: "plant_beacon_lantern", prop: "pedestal_beacon_lantern" },
    { action: "offer_water_cup", prop: "brass_water_goblet" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "stand_humble", prop: "lantern" },
    { action: "dua_raised", prop: "none" },
    { action: "read_mushaf", prop: "mushaf" },
  ],
  sabr_scales_crossroads: [
    { action: "open_sanctuary_doors", prop: "none" },
    { action: "fold_travel_prayer_rug", prop: "folded_sajjadah_bundle" },
    { action: "carry_lantern_across_arch", prop: "brass_crescent_lantern" },
    { action: "step_across_threshold", prop: "brass_arch_key" },
    { action: "roll_out_scroll_map", prop: "brass_scroll_table" },
    { action: "inscribe_stone_ayah", prop: "carved_limestone_tablet" },
    { action: "spread_courtyard_mat", prop: "woven_saff_carpet" },
    { action: "place_stone_milestone", prop: "carved_waystone_pillar" },
    { action: "open_mashrabiya_shutter", prop: "mashrabiya_shutter_frame" },
    { action: "knock_sanctuary_gate", prop: "carved_sanctuary_knocker" },
    { action: "lift_shield_steady", prop: "damascus_buckler_shield" },
    { action: "release_heavy_chains", prop: "broken_iron_shackles" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "lift_orphan_gift_bundle", prop: "wrapped_mercy_bundle" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "read_mushaf", prop: "mushaf" },
  ],
  sabr_departure_hall: [
    { action: "sit_bench_wait", prop: "suitcase" },
    { action: "walk_suitcase", prop: "suitcase" },
    { action: "fold_travel_prayer_rug", prop: "folded_sajjadah_bundle" },
    { action: "unfasten_travel_cloak", prop: "dusty_travel_cloak" },
    { action: "lift_orphan_gift_bundle", prop: "wrapped_mercy_bundle" },
    { action: "step_across_threshold", prop: "brass_arch_key" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "turn_from_phone", prop: "phone_distraction" },
  ],
  sabr_void_stage: [
    { action: "stand_humble", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "fold_travel_prayer_rug", prop: "folded_sajjadah_bundle" },
    { action: "fill_ceramic_water_flask", prop: "courtyard_water_spout" },
    { action: "hang_calligraphy_wall_plaque", prop: "wooden_dhikr_plaque" },
    { action: "prune_courtyard_fig_branch", prop: "fig_courtyard_trellis" },
    { action: "carry_lantern_across_arch", prop: "brass_crescent_lantern" },
    { action: "place_mushaf_on_rahle", prop: "inlaid_cedar_rahle" },
    { action: "spread_courtyard_mat", prop: "woven_saff_carpet" },
    { action: "lift_orphan_gift_bundle", prop: "wrapped_mercy_bundle" },
    { action: "hang_crescent_oil_lamp", prop: "chained_mihrab_lamp" },
    { action: "inscribe_stone_ayah", prop: "carved_limestone_tablet" },
    { action: "shelter_sapling_wind", prop: "stone_sapling_guard" },
    { action: "walk_fajr_mosque_path", prop: "dawn_brass_lantern" },
    { action: "unfasten_travel_cloak", prop: "dusty_travel_cloak" },
    { action: "roll_out_scroll_map", prop: "brass_scroll_table" },
    { action: "raise_crescent_beacon", prop: "crescent_lantern_staff" },
    { action: "cradle_healing_bowl", prop: "copper_herbal_bowl" },
    { action: "place_stone_milestone", prop: "carved_waystone_pillar" },
    { action: "walk_lantern_procession", prop: "swinging_brass_fanous" },
    { action: "open_mashrabiya_shutter", prop: "mashrabiya_shutter_frame" },
    { action: "pour_zamzam_cup", prop: "brass_ewer_cup" },
    { action: "trim_olive_branch", prop: "olive_pruning_branch" },
    { action: "sketch_geometric_star", prop: "geometric_divider_slate" },
    { action: "polish_brass_astrolabe", prop: "engraved_astrolabe_cloth" },
    { action: "step_across_threshold", prop: "brass_arch_key" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "knock_sanctuary_gate", prop: "carved_sanctuary_knocker" },
    { action: "lift_shield_steady", prop: "damascus_buckler_shield" },
    { action: "release_heavy_chains", prop: "broken_iron_shackles" },
    { action: "offer_water_cup", prop: "brass_water_goblet" },
    { action: "arrange_mosque_sandals", prop: "neatly_aligned_sandals" },
    { action: "plant_beacon_lantern", prop: "pedestal_beacon_lantern" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "open_sanctuary_doors", prop: "none" },
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "salah_sujood", prop: "prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "salah_ruku", prop: "prayer_mat" },
    { action: "salah_jalsah", prop: "prayer_mat" },
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
  ],
  // Pure inanimate living 60fps worlds (default to symbolic_only in buildSabr2DStoryPlan; fallback roster kept type-safe)
  sabr_hourglass_sanctuary: [{ action: "stand_humble", prop: "none" }],
  sabr_sundial_courtyard: [{ action: "stand_humble", prop: "none" }],
  sabr_mushaf_rehal_light: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_breaking_chains_void: [{ action: "stand_humble", prop: "none" }],
  sabr_opening_arch_doors: [{ action: "dua_raised", prop: "none" }],
  sabr_fountain_ripples_night: [{ action: "dua_raised", prop: "none" }],
  sabr_olive_cliff_dawn: [{ action: "stand_humble", prop: "none" }],
  sabr_geometric_girih_dome: [{ action: "stand_humble", prop: "none" }],
  sabr_rain_window_contemplation: [{ action: "stand_humble", prop: "none" }],
  sabr_oasis_reflection_mirror: [{ action: "dua_raised", prop: "none" }],
  sabr_ancient_library_scrolls: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_bridge_over_mist_valley: [{ action: "stand_humble", prop: "none" }],
  sabr_lighthouse_dark_sea: [{ action: "stand_humble", prop: "none" }],
  sabr_cedar_roots_storm: [{ action: "stand_humble", prop: "none" }],
  sabr_starry_compass_dunes: [{ action: "stand_humble", prop: "none" }],
  sabr_candle_to_dawn_arch: [{ action: "dua_raised", prop: "none" }],
  sabr_mountain_waterfall_mist: [{ action: "stand_humble", prop: "none" }],
  sabr_crescent_minaret_dawn: [{ action: "dua_raised", prop: "none" }],
  sabr_courtyard_colonnade_sun: [{ action: "stand_humble", prop: "none" }],
  sabr_cracked_earth_spring: [{ action: "dua_raised", prop: "none" }],
  sabr_desert_caravan_horizon: [{ action: "stand_humble", prop: "none" }],
  sabr_copper_mirror_clearing: [{ action: "stand_humble", prop: "none" }],
  sabr_qalam_ink_parchment: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_cypress_avenue_rain: [{ action: "stand_humble", prop: "none" }],
  sabr_stained_mihrab_rays: [{ action: "dua_raised", prop: "none" }],
  sabr_night_sea_moonpath: [{ action: "stand_humble", prop: "none" }],
  sabr_alpine_pines_fog: [{ action: "stand_humble", prop: "none" }],
  sabr_sand_dunes_wind_sweep: [{ action: "stand_humble", prop: "none" }],
  sabr_stone_steps_clouds: [{ action: "dua_raised", prop: "none" }],
  sabr_lantern_bridge_dusk: [{ action: "stand_humble", prop: "none" }],
  sabr_marble_basin_wudu: [{ action: "dua_raised", prop: "none" }],
  sabr_dawn_clouds_parting: [{ action: "dua_raised", prop: "none" }],
  sabr_aurora_mountain_sky: [{ action: "stand_humble", prop: "none" }],
  sabr_mosque_courtyard_rain_puddles: [{ action: "dua_raised", prop: "none" }],
  sabr_canyon_sunbeam_shaft: [{ action: "stand_humble", prop: "none" }],
  sabr_brass_astrolabe_stars: [{ action: "stand_humble", prop: "none" }],
  sabr_date_palm_oasis_breeze: [{ action: "stand_humble", prop: "none" }],
  sabr_snowy_minaret_quiet: [{ action: "dua_raised", prop: "none" }],
  sabr_golden_wheat_wind: [{ action: "stand_humble", prop: "none" }],
  sabr_river_valley_sunrise: [{ action: "dua_raised", prop: "none" }],
  sabr_stone_arch_sea_cliffs: [{ action: "stand_humble", prop: "none" }],
  sabr_celestial_eclipse_halo: [{ action: "stand_humble", prop: "none" }],
  sabr_autumn_sanctuary_path: [{ action: "stand_humble", prop: "none" }],
  sabr_underground_spring_cavern: [{ action: "dua_raised", prop: "none" }],
  sabr_desert_meteor_night: [{ action: "stand_humble", prop: "none" }],
  sabr_wooden_pier_calm_lake: [{ action: "dua_raised", prop: "none" }],
  sabr_courtyard_trellis_shadows: [{ action: "stand_humble", prop: "none" }],
  sabr_misty_cliff_waterfall_twin: [{ action: "stand_humble", prop: "none" }],
  sabr_sandstone_pillars_dusk: [{ action: "stand_humble", prop: "none" }],
  sabr_night_lantern_courtyard_arch: [{ action: "dua_raised", prop: "none" }],
  sabr_bamboo_grove_wind_light: [{ action: "stand_humble", prop: "none" }],
  sabr_crystal_glacier_dawn: [{ action: "stand_humble", prop: "none" }],
  sabr_olive_grove_hillside: [{ action: "stand_humble", prop: "none" }],
  sabr_ancient_sundial_sand: [{ action: "stand_humble", prop: "none" }],
  sabr_marble_colonnade_reflection: [{ action: "stand_humble", prop: "none" }],
  sabr_twilight_ridge_beacons: [{ action: "stand_humble", prop: "none" }],
  sabr_andalusian_courtyard_fountain: [{ action: "dua_raised", prop: "none" }],
  sabr_kufic_calligraphy_monolith_dawn: [{ action: "stand_humble", prop: "none" }],
  sabr_zamzam_wellhead_sanctuary: [{ action: "dua_raised", prop: "none" }],
  sabr_pomegranate_orchard_sunbeams: [{ action: "stand_humble", prop: "none" }],
  sabr_brass_compass_qibla_map: [{ action: "stand_humble", prop: "none" }],
  sabr_desert_flash_rain_bloom: [{ action: "dua_raised", prop: "none" }],
  sabr_islamic_observatory_armillary: [{ action: "stand_humble", prop: "none" }],
  sabr_waterfall_stone_arch_bridge: [{ action: "stand_humble", prop: "none" }],
  sabr_courtyard_sundial_mosaic_noon: [{ action: "stand_humble", prop: "none" }],
  sabr_lantern_alley_old_medina_rain: [{ action: "stand_humble", prop: "none" }],
  sabr_coastal_lighthouse_beam_fog: [{ action: "stand_humble", prop: "none" }],
  sabr_mountain_pass_dawn_caravan_trail: [{ action: "stand_humble", prop: "none" }],
  sabr_muqarnas_honeycomb_vault_light: [{ action: "dua_raised", prop: "none" }],
  sabr_wooden_waterwheel_noria_river: [{ action: "stand_humble", prop: "none" }],
  sabr_autumn_cypress_reflection_pool: [{ action: "stand_humble", prop: "none" }],
  sabr_crystal_cave_emerald_pool: [{ action: "dua_raised", prop: "none" }],
  sabr_scroll_chest_candlelight_study: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_tidal_sandbar_moonrise_horizon: [{ action: "stand_humble", prop: "none" }],
  sabr_cedar_ridge_snowfall_lantern: [{ action: "stand_humble", prop: "none" }],
  sabr_terracotta_rooftops_fajr_horizon: [{ action: "dua_raised", prop: "none" }],
  sabr_shattering_dark_monolith_light: [{ action: "stand_humble", prop: "none" }],
  sabr_woven_sadu_tent_desert_stars: [{ action: "stand_humble", prop: "none" }],
  sabr_stepping_stones_zenith_stream: [{ action: "stand_humble", prop: "none" }],
  sabr_mashrabiya_lattice_shadow_play: [{ action: "dua_raised", prop: "none" }],
  // Pack 4 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_andalusian_scholar_study: [
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "turn_from_phone", prop: "phone_distraction" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_shadirvan_wudu_pavilion: [
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_fajr_rooftop_minaret_skyline: [
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
    { action: "salah_sujood", prop: "prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_olive_terrace_golden_valley: [
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_sadaqah_courtyard_alcove: [
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "open_sanctuary_doors", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_seafront_stone_quay_dawn: [
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_cedar_hearth_tea_majlis: [
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_gorge_stone_bridge_crossing: [
    { action: "climb_burden", prop: "burden_stone" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_night_train_window_reflection: [
    { action: "turn_from_phone", prop: "phone_distraction" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "sit_bench_wait", prop: "suitcase" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_desert_palm_oasis_camp: [
    { action: "lantern_walk", prop: "lantern" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "salah_sujood", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_cloud_summit_stone_portal: [
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "open_sanctuary_doors", prop: "none" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_old_medina_rain_archway: [
    { action: "walk_storm", prop: "umbrella_briefcase" },
    { action: "shield_wind", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 4 — 12 Pure Symbolic Metaphor Worlds
  sabr_two_seas_barzakh_meeting: [{ action: "stand_humble", prop: "none" }],
  sabr_iznik_cobalt_arabesque_bloom: [{ action: "stand_humble", prop: "none" }],
  sabr_ikhlas_seed_outweighs_boulder: [{ action: "stand_humble", prop: "none" }],
  sabr_water_drop_carving_granite: [{ action: "stand_humble", prop: "none" }],
  sabr_ember_quenched_into_sprouts: [{ action: "dua_raised", prop: "none" }],
  sabr_labyrinth_lowering_straight_path: [{ action: "stand_humble", prop: "none" }],
  sabr_khatam_16star_dome_oculus: [{ action: "dua_raised", prop: "none" }],
  sabr_clockwork_melting_into_dunes: [{ action: "stand_humble", prop: "none" }],
  sabr_abyssal_crystal_geode_rays: [{ action: "stand_humble", prop: "none" }],
  sabr_unfurling_kufic_parchment_light: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_parting_storm_corridor_sea: [{ action: "dua_raised", prop: "none" }],
  sabr_terraced_water_cascades_garden: [{ action: "stand_humble", prop: "none" }],
  // Pack 5 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_caravanserai_courtyard_arch_well: [
    { action: "lantern_walk", prop: "lantern" },
    { action: "walk_suitcase", prop: "suitcase" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_cedar_observatory_roof_terrace: [
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_granada_myrtle_reflecting_pool: [
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_bosporus_stone_pier_mist_lanterns: [
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_terraced_fig_orchard_stone_wall: [
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_covered_souq_sunbeam_vault: [
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "open_sanctuary_doors", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_highland_meadow_wooden_footbridge: [
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_courtyard_olive_press_stone_hearth: [
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_sandstone_canyon_oasis_walkway: [
    { action: "climb_burden", prop: "burden_stone" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_snowy_pine_sanctuary_steps: [
    { action: "lantern_walk", prop: "lantern" },
    { action: "open_sanctuary_doors", prop: "none" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_wooden_veranda_rain_garden: [
    { action: "read_mushaf", prop: "mushaf" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "turn_from_phone", prop: "phone_distraction" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_sunrise_causeway_sea_arch: [
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 5 — 12 Pure Symbolic Metaphor Worlds
  sabr_raw_gem_polished_by_stream: [{ action: "stand_humble", prop: "none" }],
  sabr_iron_forged_sparks_anvil_dawn: [{ action: "stand_humble", prop: "none" }],
  sabr_prism_splitting_darkness_golden_rays: [{ action: "stand_humble", prop: "none" }],
  sabr_sealed_scroll_wax_breaking_light: [{ action: "dua_raised", prop: "none" }],
  sabr_dry_riverbed_flooding_emerald_life: [{ action: "dua_raised", prop: "none" }],
  sabr_pendulum_stilling_into_sakina: [{ action: "stand_humble", prop: "none" }],
  sabr_rust_peeling_off_polished_heart_shield: [{ action: "stand_humble", prop: "none" }],
  sabr_single_lantern_kindling_hundred_lamps: [{ action: "stand_humble", prop: "none" }],
  sabr_wind_winnowing_chaff_from_golden_grain: [{ action: "stand_humble", prop: "none" }],
  sabr_ice_wall_thawing_into_spring_arch: [{ action: "dua_raised", prop: "none" }],
  sabr_compass_rose_mosaic_aligning_zenith: [{ action: "stand_humble", prop: "none" }],
  sabr_mirage_fading_before_true_wellspring: [{ action: "stand_humble", prop: "none" }],
  // Pack 6 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_samarkand_turquoise_registan_courtyard: [
    { action: "sweep_sanctuary_courtyard", prop: "courtyard_broom" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_rhodope_stone_fountain_pine_dawn: [
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_medina_palm_well_stone_enclosure: [
    { action: "draw_well_water", prop: "well_bucket" },
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_fez_zellij_courtyard_cedar_eaves: [
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "sweep_sanctuary_courtyard", prop: "courtyard_broom" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_ottoman_library_domed_reading_hall: [
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "study_celestial_astrolabe", prop: "brass_astrolabe" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_coastal_sea_wall_storm_breakwater: [
    { action: "shield_wind", prop: "none" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_desert_wadi_acacia_starlight_camp: [
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "study_celestial_astrolabe", prop: "brass_astrolabe" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_terraced_lavender_hillside_stone_path: [
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_limestone_aqueduct_olive_valley: [
    { action: "draw_well_water", prop: "well_bucket" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_covered_wooden_bridge_autumn_river: [
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_misty_bamboo_stone_lantern_walkway: [
    { action: "sweep_sanctuary_courtyard", prop: "courtyard_broom" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_high_altitude_observatory_stone_terrace: [
    { action: "study_celestial_astrolabe", prop: "brass_astrolabe" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 6 — 12 Pure Symbolic Metaphor Worlds
  sabr_pearl_forming_inside_deep_shell: [{ action: "stand_humble", prop: "none" }],
  sabr_cracked_ceramic_mended_with_liquid_gold: [{ action: "dua_raised", prop: "none" }],
  sabr_anchor_holding_fast_in_tempest_waves: [{ action: "stand_humble", prop: "none" }],
  sabr_olive_oil_lamp_glass_niche_ayah_verse: [{ action: "dua_raised", prop: "none" }],
  sabr_roots_drinking_hidden_underground_aquifer: [{ action: "stand_humble", prop: "none" }],
  sabr_storm_lightning_revealing_mountain_citadel: [{ action: "stand_humble", prop: "none" }],
  sabr_sandstorm_clearing_over_inscribed_waystone: [{ action: "stand_humble", prop: "none" }],
  sabr_golden_rain_reviving_barren_terraces: [{ action: "dua_raised", prop: "none" }],
  sabr_twin_lantern_bridges_uniting_chasm: [{ action: "stand_humble", prop: "none" }],
  sabr_celestial_sundial_rings_locking_qibla: [{ action: "stand_humble", prop: "none" }],
  sabr_thorn_brambles_parting_for_illuminated_path: [{ action: "dua_raised", prop: "none" }],
  sabr_dew_drop_on_leaf_reflecting_dawn_arch: [{ action: "stand_humble", prop: "none" }],
  // Pack 7 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_cordoba_red_white_double_arch_hall: [
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "light_courtyard_lantern", prop: "standing_stone_lantern" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_balkan_stone_clocktower_fountain_square: [
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "weigh_just_balance", prop: "mizan_scale" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "walk_courtyard_brisk", prop: "none" },
  ],
  sabr_alhambra_partal_portico_mirror_pool: [
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_silk_road_brick_caravanserai_iwans: [
    { action: "weigh_just_balance", prop: "mizan_scale" },
    { action: "light_courtyard_lantern", prop: "standing_stone_lantern" },
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
  ],
  sabr_bosporus_marble_quay_minaret_mist: [
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "light_courtyard_lantern", prop: "standing_stone_lantern" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_atlas_cedar_snow_ridge_stone_shelter: [
    { action: "light_courtyard_lantern", prop: "standing_stone_lantern" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_granite_sea_lighthouse_causeway_dusk: [
    { action: "light_courtyard_lantern", prop: "standing_stone_lantern" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_damascus_courtyard_citron_fountain_tiles: [
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "sweep_sanctuary_courtyard", prop: "courtyard_broom" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_wadi_sandstone_siq_lantern_passage: [
    { action: "light_courtyard_lantern", prop: "standing_stone_lantern" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_terraced_tea_hills_misty_wooden_pavilion: [
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_ancient_manuscript_bindery_arch_alcove: [
    { action: "bind_leather_manuscript", prop: "manuscript_folio" },
    { action: "write_reflection_qalam", prop: "scholar_desk" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "weigh_just_balance", prop: "mizan_scale" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_oasis_qanat_stone_channel_palm_grove: [
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "draw_well_water", prop: "well_bucket" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "dua_raised", prop: "none" },
  ],
  // Pack 7 — 12 Pure Symbolic Metaphor Worlds
  sabr_brass_mizan_scales_settling_equilibrium: [{ action: "stand_humble", prop: "none" }],
  sabr_kufic_bismillah_light_ribbons_arch: [{ action: "dua_raised", prop: "none" }],
  sabr_eclipse_corona_revealing_golden_ring: [{ action: "stand_humble", prop: "none" }],
  sabr_dry_olive_branch_budding_emerald_leaves: [{ action: "dua_raised", prop: "none" }],
  sabr_obsidian_mirror_wiping_clear_reflection: [{ action: "stand_humble", prop: "none" }],
  sabr_seven_concentric_courtyard_arches_infinity: [{ action: "stand_humble", prop: "none" }],
  sabr_raindrops_on_still_pond_golden_rings: [{ action: "stand_humble", prop: "none" }],
  sabr_heavy_iron_gate_unbolting_to_orchard_dawn: [{ action: "dua_raised", prop: "none" }],
  sabr_sinking_sand_vs_firm_bedrock_pillars: [{ action: "stand_humble", prop: "none" }],
  sabr_woven_golden_threads_mending_torn_cloth: [{ action: "dua_raised", prop: "none" }],
  sabr_lantern_beacon_piercing_dense_sea_fog: [{ action: "stand_humble", prop: "none" }],
  sabr_crystalline_geode_opening_inner_noor: [{ action: "dua_raised", prop: "none" }],
  // Pack 8 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_kairouan_great_mosque_ribbed_courtyard: [
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_fez_al_qarawiyyin_emerald_tiled_court: [
    { action: "read_mushaf", prop: "mushaf" },
    { action: "bind_leather_manuscript", prop: "manuscript_folio" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_isfahan_shah_mosaic_cobalt_iwan: [
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_plovdiv_old_town_cobble_baywindow_lane: [
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_yemen_shibam_mudbrick_tower_terrace: [
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_sinai_granite_summit_dawn_overlook: [
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_marrakech_koutoubia_orange_grove_walk: [
    { action: "harvest_olive_basket", prop: "olive_harvest_basket" },
    { action: "share_dates_iftar", prop: "dates_bowl" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "plant_olive_sapling", prop: "olive_sapling" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_bosphorus_wooden_yali_pier_lantern_fog: [
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_granada_generalife_cypress_water_stair: [
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_pamir_stone_caravan_pass_starry_camp: [
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_mediterranean_olive_press_stone_vault: [
    { action: "harvest_olive_basket", prop: "olive_harvest_basket" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "weigh_just_balance", prop: "mizan_scale" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_kashgar_brick_bazaar_arched_skylight: [
    { action: "weigh_just_balance", prop: "mizan_scale" },
    { action: "harvest_olive_basket", prop: "olive_harvest_basket" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 8 — 12 Pure Symbolic Metaphor Worlds
  sabr_hourglass_amber_sand_turning_to_stars: [{ action: "stand_humble", prop: "none" }],
  sabr_iron_chains_shattering_into_gold_motes: [{ action: "dua_raised", prop: "none" }],
  sabr_cracked_desert_clay_blooming_spring: [{ action: "dua_raised", prop: "none" }],
  sabr_brass_astrolabe_rings_aligning_noor: [{ action: "stand_humble", prop: "none" }],
  sabr_storm_clouds_parting_to_fajr_horizon: [{ action: "dua_raised", prop: "none" }],
  sabr_ancient_stone_bridge_across_dark_chasm: [{ action: "stand_humble", prop: "none" }],
  sabr_twin_lantern_flame_multiplying_darkness: [{ action: "dua_raised", prop: "none" }],
  sabr_carved_marble_fountain_overflowing_tiers: [{ action: "stand_humble", prop: "none" }],
  sabr_weathered_cedar_roots_anchoring_cliff: [{ action: "stand_humble", prop: "none" }],
  sabr_ink_drop_blooming_geometric_rosette: [{ action: "dua_raised", prop: "none" }],
  sabr_mountain_tunnel_opening_to_emerald_valley: [{ action: "dua_raised", prop: "none" }],
  sabr_crescent_hilal_rising_over_calm_dunes: [{ action: "stand_humble", prop: "none" }],
  // Pack 9 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_bukhara_kalyan_brick_arcade_twilight: [
    { action: "carry_scholar_book_stack", prop: "scholar_book_stack" },
    { action: "carve_wooden_rahle", prop: "carved_rahle_stand" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_edirne_selimiye_marble_courtyard_rain: [
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "carry_scholar_book_stack", prop: "scholar_book_stack" },
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_mostar_stone_arch_river_mist_dawn: [
    { action: "mend_stone_courtyard_wall", prop: "mason_trowel_stone" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_tombouctou_sankore_earth_library_court: [
    { action: "carry_scholar_book_stack", prop: "scholar_book_stack" },
    { action: "carve_wooden_rahle", prop: "carved_rahle_stand" },
    { action: "bind_leather_manuscript", prop: "manuscript_folio" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_qatar_fanar_spiral_minaret_seafront: [
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_rhodope_trigrad_gorge_stone_bridge_fog: [
    { action: "mend_stone_courtyard_wall", prop: "mason_trowel_stone" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_jerusalem_al_aqsa_olive_terrace_sunrise: [
    { action: "carve_wooden_rahle", prop: "carved_rahle_stand" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "harvest_olive_basket", prop: "olive_harvest_basket" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_aleppo_citadel_limestone_ramp_dusk: [
    { action: "mend_stone_courtyard_wall", prop: "mason_trowel_stone" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_khiva_ichan_qala_turquoise_tower_lane: [
    { action: "carve_wooden_rahle", prop: "carved_rahle_stand" },
    { action: "carry_scholar_book_stack", prop: "scholar_book_stack" },
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_sarajevo_bascarsija_sebilj_lantern_evening: [
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_wadi_rum_red_sandstone_canyon_camp: [
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_malacca_straits_wooden_veranda_monsoon: [
    { action: "carve_wooden_rahle", prop: "carved_rahle_stand" },
    { action: "carry_scholar_book_stack", prop: "scholar_book_stack" },
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "dua_raised", prop: "none" },
  ],
  // Pack 9 — 12 Pure Symbolic Kinetic Metaphor Worlds
  sabr_calligraphy_reed_pen_tracing_noor_arc: [{ action: "stand_humble", prop: "none" }],
  sabr_locked_brass_padlock_opening_golden_rays: [{ action: "dua_raised", prop: "none" }],
  sabr_single_seed_sprouting_through_dark_rock: [{ action: "dua_raised", prop: "none" }],
  sabr_stormy_waves_calming_into_mirror_horizon: [{ action: "stand_humble", prop: "none" }],
  sabr_falling_autumn_leaves_revealing_evergreen_pine: [{ action: "stand_humble", prop: "none" }],
  sabr_ancient_waterwheel_turning_golden_channels: [{ action: "dua_raised", prop: "none" }],
  sabr_dark_cloud_veil_dissolving_over_full_moon: [{ action: "dua_raised", prop: "none" }],
  sabr_stone_labyrinth_illuminating_straight_path: [{ action: "stand_humble", prop: "none" }],
  sabr_forged_steel_quenched_rising_steam_glow: [{ action: "stand_humble", prop: "none" }],
  sabr_twin_buckets_well_rope_lifting_pure_water: [{ action: "dua_raised", prop: "none" }],
  sabr_broken_pottery_shards_forming_mosaic_star: [{ action: "dua_raised", prop: "none" }],
  sabr_lighthouse_fresnel_beam_sweeping_night_sea: [{ action: "stand_humble", prop: "none" }],
  // Pack 10 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_bukhara_kalyan_brick_minaret_dawn: [
    { action: "check_brass_sundial", prop: "stone_sundial_plinth" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_edirne_selimiye_stained_glass_arcade: [
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_tarim_hadhramaut_whitewashed_lime_courtyard: [
    { action: "sharpen_reed_qalam", prop: "qalam_ink_tray" },
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_sarajevo_bascarsija_copper_lane_dusk: [
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "console_brother_shoulder", prop: "brother_companion" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_nizwa_oman_fort_ochre_terrace_palm: [
    { action: "check_brass_sundial", prop: "stone_sundial_plinth" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_cordoba_madinat_al_zahra_marble_colonnade: [
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "check_brass_sundial", prop: "stone_sundial_plinth" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_konya_karatay_turquoise_tile_portal: [
    { action: "sharpen_reed_qalam", prop: "qalam_ink_tray" },
    { action: "bind_leather_manuscript", prop: "manuscript_folio" },
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_cappadocia_tuff_stone_arch_valley_fajr: [
    { action: "check_brass_sundial", prop: "stone_sundial_plinth" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "set_down_burden_relief", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_algiers_casbah_white_stepped_archway: [
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_khiva_ichan_qala_carved_pillar_hall: [
    { action: "sharpen_reed_qalam", prop: "qalam_ink_tray" },
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_levant_cedar_terrace_rain_portico: [
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "pour_tea_hospitality", prop: "hospitality_tray" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_rhodope_wooden_mosque_snow_courtyard: [
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 10 — 12 Pure Symbolic Metaphor Worlds
  sabr_brass_sundial_shadow_sweeping_prayer_arc: [{ action: "stand_humble", prop: "none" }],
  sabr_millstone_grinding_wheat_into_golden_flour: [{ action: "stand_humble", prop: "none" }],
  sabr_sealed_scroll_unfurling_emerald_noor: [{ action: "dua_raised", prop: "none" }],
  sabr_river_carving_canyon_through_granite: [{ action: "stand_humble", prop: "none" }],
  sabr_compass_rose_locking_true_north_stars: [{ action: "stand_humble", prop: "none" }],
  sabr_desert_acacia_blossoming_after_night_rain: [{ action: "dua_raised", prop: "none" }],
  sabr_obsidian_anvil_forging_glowing_steel: [{ action: "stand_humble", prop: "none" }],
  sabr_arched_aqueduct_carrying_pure_stream: [{ action: "dua_raised", prop: "none" }],
  sabr_lattice_mashrabiya_casting_star_mandala: [{ action: "stand_humble", prop: "none" }],
  sabr_mountain_spring_filling_stone_cistern: [{ action: "dua_raised", prop: "none" }],
  sabr_golden_plummet_line_aligning_stone_arch: [{ action: "stand_humble", prop: "none" }],
  sabr_dawn_mist_lifting_from_still_fjord: [{ action: "dua_raised", prop: "none" }],
  // Pack 11 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_tunis_zaytuna_limestone_colonnade_fajr: [
    { action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube" },
    { action: "carry_scholar_book_stack", prop: "scholar_book_stack" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_bursa_green_tiled_arcade_snow_dusk: [
    { action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern" },
    { action: "tend_lantern_wick", prop: "brass_lantern_stand" },
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_nizwa_oman_fort_ochre_terrace_sunrise: [
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "weave_palm_prayer_mat", prop: "woven_palm_mat_loom" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_granada_albaicin_whitewash_cistern_lane: [
    { action: "water_courtyard_sapling", prop: "copper_watering_can" },
    { action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_lahore_badshahi_red_sandstone_courtyard_dawn: [
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_shumen_tombul_stone_courtyard_autumn: [
    { action: "water_courtyard_sapling", prop: "copper_watering_can" },
    { action: "sweep_sanctuary_courtyard", prop: "courtyard_broom" },
    { action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube" },
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_chefchaouen_indigo_stepped_archway_twilight: [
    { action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern" },
    { action: "water_courtyard_sapling", prop: "copper_watering_can" },
    { action: "give_sadaqah_chest", prop: "sadaqah_box" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_qom_brick_caravanserai_vaulted_gallery_night: [
    { action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube" },
    { action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern" },
    { action: "carve_wooden_rahle", prop: "carved_rahle_stand" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_zanzibar_coral_stone_veranda_ocean_dawn: [
    { action: "weave_palm_prayer_mat", prop: "woven_palm_mat_loom" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "offer_warm_bread_basket", prop: "warm_bread_basket" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_cappadocia_tuff_stone_valley_terrace_stars: [
    { action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "mend_stone_courtyard_wall", prop: "mason_trowel_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_algiers_casbah_arched_gallery_sea_breeze: [
    { action: "weave_palm_prayer_mat", prop: "woven_palm_mat_loom" },
    { action: "water_courtyard_sapling", prop: "copper_watering_can" },
    { action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_pirin_granite_alpine_spring_pine_dawn: [
    { action: "water_courtyard_sapling", prop: "copper_watering_can" },
    { action: "pour_clay_jug_water", prop: "clay_water_pitcher" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 11 — 12 Pure Symbolic Kinetic Metaphor Worlds
  sabr_golden_key_unlocking_carved_cedar_gate: [{ action: "dua_raised", prop: "none" }],
  sabr_deep_ocean_trench_rising_noor_column: [{ action: "dua_raised", prop: "none" }],
  sabr_stone_arch_keystone_locking_into_place: [{ action: "stand_humble", prop: "none" }],
  sabr_parched_salt_flat_blooming_emerald_oasis: [{ action: "dua_raised", prop: "none" }],
  sabr_dark_eclipse_parting_into_radiant_dawn: [{ action: "dua_raised", prop: "none" }],
  sabr_copper_sundial_gnomon_sweeping_prayer_arc: [{ action: "stand_humble", prop: "none" }],
  sabr_woven_silk_loom_threads_forming_star_pattern: [{ action: "stand_humble", prop: "none" }],
  sabr_heavy_storm_anvil_clouds_clearing_rainbow_arch: [{ action: "dua_raised", prop: "none" }],
  sabr_carved_marble_qanat_water_filling_dry_basins: [{ action: "dua_raised", prop: "none" }],
  sabr_iron_scales_dust_blowing_away_golden_leaf: [{ action: "stand_humble", prop: "none" }],
  sabr_night_desert_dunes_compass_beam_north: [{ action: "stand_humble", prop: "none" }],
  sabr_shattered_obsidian_wall_revealing_emerald_garden: [{ action: "dua_raised", prop: "none" }],
  // Pack 12 — 12 Interactive Faceless-Character Storyteller Stage Worlds
  sabr_granada_generalife_cypress_water_stairway: [
    { action: "share_water_traveler", prop: "traveler_water_flask" },
    { action: "shelter_sapling_from_wind", prop: "windbreak_olive_sapling" },
    { action: "water_olive_sapling", prop: "brass_watering_can" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_istanbul_suleymaniye_courtyard_rain_arches: [
    { action: "dust_off_mosque_threshold", prop: "threshold_stone_brush" },
    { action: "pour_olive_oil_lamp", prop: "clay_oil_lamp_jug" },
    { action: "hold_lantern_high", prop: "elevated_brass_lantern" },
    { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_marrakech_koutoubia_ochre_orange_grove_dusk: [
    { action: "gather_harvest_figs", prop: "woven_fig_basket" },
    { action: "water_olive_sapling", prop: "brass_watering_can" },
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "hold_lantern_high", prop: "elevated_brass_lantern" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_cairo_ibn_tulun_spiral_minaret_courtyard: [
    { action: "mend_courtyard_arch_stone", prop: "carved_keystone_block" },
    { action: "guide_elder_across_bridge", prop: "elder_companion_cane" },
    { action: "seal_trust_amanah_chest", prop: "cedar_amanah_chest" },
    { action: "tie_travel_satchel", prop: "leather_travel_satchel" },
    { action: "check_brass_sundial", prop: "stone_sundial_plinth" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_djenne_earth_archway_palm_dawn: [
    { action: "sweep_fallen_leaves_path", prop: "palm_frond_sweeper" },
    { action: "plant_date_palm_seed", prop: "date_palm_sprout_bed" },
    { action: "clear_desert_waymarker", prop: "desert_waymarker_stone" },
    { action: "tie_travel_satchel", prop: "leather_travel_satchel" },
    { action: "water_olive_sapling", prop: "brass_watering_can" },
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_damascus_umayyad_gold_mosaic_arcade: [
    { action: "open_knowledge_book_chest", prop: "cedar_manuscript_chest" },
    { action: "unfold_clean_sajjadah_arch", prop: "mihrab_prayer_sajjadah" },
    { action: "read_hanging_wall_scroll", prop: "hanging_arch_scroll" },
    { action: "seal_trust_amanah_chest", prop: "cedar_amanah_chest" },
    { action: "fold_clean_garment", prop: "folded_linen_thobe" },
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "salah_qiyam", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
  ],
  sabr_shumen_tombul_blue_tile_courtyard_spring: [
    { action: "pour_rainwater_stone_trough", prop: "stone_water_trough" },
    { action: "tend_pomegranate_orchard_branch", prop: "pomegranate_bough_trellis" },
    { action: "share_water_traveler", prop: "traveler_water_flask" },
    { action: "gather_harvest_figs", prop: "woven_fig_basket" },
    { action: "water_olive_sapling", prop: "brass_watering_can" },
    { action: "fold_clean_garment", prop: "folded_linen_thobe" },
    { action: "make_wudu_shadirvan", prop: "wudu_basin" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_qayrawan_aghlabid_stone_cistern_moonlight: [
    { action: "light_oil_candle_study", prop: "scholar_study_lamp" },
    { action: "kindle_courtyard_brazier", prop: "brass_courtyard_brazier" },
    { action: "pour_olive_oil_lamp", prop: "clay_oil_lamp_jug" },
    { action: "hold_lantern_high", prop: "elevated_brass_lantern" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "inspect_compass_qibla", prop: "qibla_compass" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_sanaa_alabaster_qamariya_window_terrace: [
    { action: "fold_clean_garment", prop: "folded_linen_thobe" },
    { action: "sharpen_reed_qalam", prop: "qalam_ink_tray" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_aleppo_stone_vaulted_khan_courtyard_lanterns: [
    { action: "tie_travel_satchel", prop: "leather_travel_satchel" },
    { action: "hold_lantern_high", prop: "elevated_brass_lantern" },
    { action: "offer_warm_bread", prop: "woven_bread_cloth" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_samarkand_shah_i_zinda_azure_stairway: [
    { action: "hold_lantern_high", prop: "elevated_brass_lantern" },
    { action: "unseal_wisdom_scroll", prop: "parchment_scroll" },
    { action: "walk_courtyard_brisk", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_pirin_pine_valley_timber_veranda_fajr: [
    { action: "fold_clean_garment", prop: "folded_linen_thobe" },
    { action: "tie_travel_satchel", prop: "leather_travel_satchel" },
    { action: "gaze_horizon_contemplate", prop: "walking_staff" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  // Pack 12 — 12 Pure Symbolic Metaphor Worlds
  sabr_brass_water_clock_clepsydra_steady_drops: [{ action: "stand_humble", prop: "none" }],
  sabr_cedar_roots_anchoring_mountain_cliff: [{ action: "stand_humble", prop: "none" }],
  sabr_woven_loom_threads_forming_geometric_star: [{ action: "dua_raised", prop: "none" }],
  sabr_stone_keystone_locking_grand_arch: [{ action: "stand_humble", prop: "none" }],
  sabr_alabaster_qamariya_prism_sweeping_floor: [{ action: "dua_raised", prop: "none" }],
  sabr_desert_well_bucket_rising_sparkling_water: [{ action: "dua_raised", prop: "none" }],
  sabr_raindrops_carving_concentric_ripples_basalt: [{ action: "stand_humble", prop: "none" }],
  sabr_parchment_calligraphy_inkwell_blooming_gold: [{ action: "dua_raised", prop: "none" }],
  sabr_snowmelt_brook_awakening_alpine_meadow: [{ action: "dua_raised", prop: "none" }],
  sabr_brass_astrolabe_rings_aligning_crescent: [{ action: "stand_humble", prop: "none" }],
  sabr_olive_press_mill_streaming_amber_oil: [{ action: "dua_raised", prop: "none" }],
  sabr_morning_sun_piercing_storm_cloud_canyon: [{ action: "dua_raised", prop: "none" }],
  // Pack 13 — 24 Pure Symbolic Living Worlds
  sabr_alhambra_reflecting_myrtle_pool: [{ action: "dua_raised", prop: "none" }],
  sabr_desert_qanat_underground_aqueduct: [{ action: "stand_humble", prop: "none" }],
  sabr_damascus_jasmine_courtyard_fountain: [{ action: "dua_raised", prop: "none" }],
  sabr_brass_pendulum_time_sanctuary: [{ action: "stand_humble", prop: "none" }],
  sabr_samarkand_turquoise_ribbed_dome: [{ action: "dua_raised", prop: "none" }],
  sabr_olive_press_millstone_harvest: [{ action: "stand_humble", prop: "none" }],
  sabr_basalt_canyon_flash_waterfall: [{ action: "stand_humble", prop: "none" }],
  sabr_kufic_brass_lantern_octagon_glow: [{ action: "dua_raised", prop: "none" }],
  sabr_salt_flat_sky_mirror_horizon: [{ action: "dua_raised", prop: "none" }],
  sabr_cedar_bridge_autumn_gorge_mist: [{ action: "stand_humble", prop: "none" }],
  sabr_parchment_inkwell_reed_qalam_dawn: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_sunken_garden_stepwell_arches: [{ action: "stand_humble", prop: "none" }],
  sabr_storm_waves_breakwater_beacon: [{ action: "stand_humble", prop: "none" }],
  sabr_fig_tree_stone_wall_morning_dew: [{ action: "stand_humble", prop: "none" }],
  sabr_geometric_marble_mihrab_candle_niche: [{ action: "dua_raised", prop: "none" }],
  sabr_desert_star_trails_sand_arch: [{ action: "stand_humble", prop: "none" }],
  sabr_bamboo_water_spout_stone_basin: [{ action: "stand_humble", prop: "none" }],
  sabr_snowbound_stone_caravanserai_gate: [{ action: "stand_humble", prop: "none" }],
  sabr_sunlit_forest_canopy_cathedral: [{ action: "dua_raised", prop: "none" }],
  sabr_splitting_boulder_emerald_sprout: [{ action: "dua_raised", prop: "none" }],
  sabr_terracotta_windcatcher_badgir_dusk: [{ action: "stand_humble", prop: "none" }],
  sabr_misty_fjord_mirror_peaks_fajr: [{ action: "stand_humble", prop: "none" }],
  sabr_courtyard_rain_chain_copper_cups: [{ action: "stand_humble", prop: "none" }],
  sabr_eclipse_diamond_ring_horizon: [{ action: "dua_raised", prop: "none" }],
  // Pack 14 — 24 Pure Symbolic Living Worlds
  sabr_samarkand_turquoise_ribbed_dome_vault: [{ action: "dua_raised", prop: "none" }],
  sabr_wadi_sandstone_slot_cascade: [{ action: "stand_humble", prop: "none" }],
  sabr_alhambra_reflection_myrtle_court: [{ action: "stand_humble", prop: "none" }],
  sabr_brass_hourglass_constellation_vault: [{ action: "stand_humble", prop: "none" }],
  sabr_ottoman_tulip_iznik_alcove: [{ action: "dua_raised", prop: "none" }],
  sabr_cedar_bridge_cloud_sea_summit: [{ action: "stand_humble", prop: "none" }],
  sabr_desert_well_bucket_rope_oasis: [{ action: "stand_humble", prop: "none" }],
  sabr_kufic_scroll_unrolling_light: [{ action: "read_mushaf", prop: "mushaf" }],
  sabr_basalt_sea_stack_moonbeam: [{ action: "stand_humble", prop: "none" }],
  sabr_terraced_olive_stone_lanterns: [{ action: "stand_humble", prop: "none" }],
  sabr_stained_glass_qamar_rosette: [{ action: "dua_raised", prop: "none" }],
  sabr_snow_melt_crocus_brook_spring: [{ action: "stand_humble", prop: "none" }],
  sabr_caravanserai_courtyard_hearth: [{ action: "stand_humble", prop: "none" }],
  sabr_sunken_garden_stepwell_arches_moon: [{ action: "stand_humble", prop: "none" }],
  sabr_windswept_dune_ridge_sunrise_ray: [{ action: "stand_humble", prop: "none" }],
  sabr_library_astrolabe_celestial_globe: [{ action: "stand_humble", prop: "none" }],
  sabr_rain_courtyard_copper_spout_chain: [{ action: "stand_humble", prop: "none" }],
  sabr_limestone_grotto_skylight_beam: [{ action: "dua_raised", prop: "none" }],
  sabr_fig_tree_stone_wall_asr_breeze: [{ action: "stand_humble", prop: "none" }],
  sabr_minaret_balcony_horizon_clouds: [{ action: "dua_raised", prop: "none" }],
  sabr_split_boulder_emerald_sapling: [{ action: "dua_raised", prop: "none" }],
  sabr_mosaic_fountain_eight_rivers: [{ action: "stand_humble", prop: "none" }],
  sabr_midnight_fjord_starlight_mirror: [{ action: "stand_humble", prop: "none" }],
  sabr_golden_portal_stairway_mist: [{ action: "dua_raised", prop: "none" }],
};

function pickActionAndProp(
  text: string,
  worldId: Sabr2DWorldId,
  beatIndex: number,
  prevAction: Sabr2DActionId | "symbolic_only" | undefined,
  seed: number,
): { action: Sabr2DActionId; prop: Sabr2DPropId } {
  const low = text.toLowerCase();
  const roster = WORLD_ACTION_ROSTER[worldId];

  // ONLY allow `cradle_light` when beat explicitly mentions birth/newborn (and NEVER inside pouring storm rain)
  if (worldId !== "sabr_storm_meadow" && BIRTH_NEWBORN_RE.test(low)) {
    return { action: "cradle_light", prop: "glowing_light" };
  }

  // Direct semantic action proposal, validated strictly against world harmony roster
  let semanticCandidate: { action: Sabr2DActionId; prop: Sabr2DPropId } | null = null;
  if (/(сгъва.*килимч|пътн.*саджад|прибира.*постелк|fold.*prayer\s+rug|folded\s+sajjadah)/iu.test(low)) {
    semanticCandidate = { action: "fold_travel_prayer_rug", prop: "folded_sajjadah_bundle" };
  } else if (/(пълни.*стомн|изворн.*чучур|глинен.*съд.*вод|fill.*water\s+flask|courtyard\s+spout)/iu.test(low)) {
    semanticCandidate = { action: "fill_ceramic_water_flask", prop: "courtyard_water_spout" };
  } else if (/(окачва.*табл|дървен.*зикр|калиграф.*стен|hang.*plaque|dhikr\s+plaque)/iu.test(low)) {
    semanticCandidate = { action: "hang_calligraphy_wall_plaque", prop: "wooden_dhikr_plaque" };
  } else if (/(подрязва.*смокин|клон.*смокин|грижи.*смокин|prune.*fig|fig\s+branch)/iu.test(low)) {
    semanticCandidate = { action: "prune_courtyard_fig_branch", prop: "fig_courtyard_trellis" };
  } else if (/(пренася.*фенер.*арк|полумесец.*фенер.*път|carry.*lantern.*arch|crescent\s+lantern)/iu.test(low)) {
    semanticCandidate = { action: "carry_lantern_across_arch", prop: "brass_crescent_lantern" };
  } else if (/(поставя.*мусхаф|поставя.*коран.*рахл|кедров.*рахл|place.*mushaf.*rahle|inlaid\s+rahle)/iu.test(low)) {
    semanticCandidate = { action: "place_mushaf_on_rahle", prop: "inlaid_cedar_rahle" };
  } else if (/(разстил.*килим|постел.*двор|саф.*молитв|разгъва.*постелк|spread.*courtyard\s+mat|saff\s+carpet)/iu.test(low)) {
    semanticCandidate = { action: "spread_courtyard_mat", prop: "woven_saff_carpet" };
  } else if (/(сирак|подарък.*нужда|вързоп.*милост|дарени.*храна|orphan.*gift|mercy\s+bundle)/iu.test(low)) {
    semanticCandidate = { action: "lift_orphan_gift_bundle", prop: "wrapped_mercy_bundle" };
  } else if (/(окачва.*ламп|михраб.*светилник|кандил.*арк|hang.*oil\s+lamp|mihrab\s+lamp)/iu.test(low)) {
    semanticCandidate = { action: "hang_crescent_oil_lamp", prop: "chained_mihrab_lamp" };
  } else if (/(издълб.*аят|каменн.*плоч|надпис.*камък|inscribe.*ayah|stone\s+tablet)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_stone_ayah", prop: "carved_limestone_tablet" };
  } else if (/(пази.*фиданк|закрил.*вятър|камън.*маслин|shelter.*sapling|protect.*sapling)/iu.test(low)) {
    semanticCandidate = { action: "shelter_sapling_wind", prop: "stone_sapling_guard" };
  } else if (/(фаджр.*път|крачи.*джами.*зора|утринн.*джами|walk.*fajr|dawn.*mosque\s+path)/iu.test(low)) {
    semanticCandidate = { action: "walk_fajr_mosque_path", prop: "dawn_brass_lantern" };
  } else if (/(сваля.*намет|разкопч.*плащ|прашн.*плащ|завръщан.*дом|unfasten.*cloak|travel\s+cloak)/iu.test(low)) {
    semanticCandidate = { action: "unfasten_travel_cloak", prop: "dusty_travel_cloak" };
  } else if (/(разгъва.*карт|разстил.*свитък|правия.*път.*карт|сират.*карт|roll\s+out.*scroll|scroll\s+map)/iu.test(low)) {
    semanticCandidate = { action: "roll_out_scroll_map", prop: "brass_scroll_table" };
  } else if (/(полумесец.*фар|издига.*фар|жезъл.*светлин|факел.*полумесец|crescent.*beacon|lantern\s+staff)/iu.test(low)) {
    semanticCandidate = { action: "raise_crescent_beacon", prop: "crescent_lantern_staff" };
  } else if (/(лечебн.*купа|мед.*лечен|посещав.*болн|грижа.*болн|healing\s+bowl|herbal\s+bowl)/iu.test(low)) {
    semanticCandidate = { action: "cradle_healing_bowl", prop: "copper_herbal_bowl" };
  } else if (/(пътен.*камък|крайпът.*знак|поставя.*камък|истикама.*път|stone\s+milestone|waystone)/iu.test(low)) {
    semanticCandidate = { action: "place_stone_milestone", prop: "carved_waystone_pillar" };
  } else if (/(шествие.*фенер|носи.*фанус|люлеещ.*фенер|нощна.*крачка.*фенер|lantern\s+procession|swinging\s+fanous)/iu.test(low)) {
    semanticCandidate = { action: "walk_lantern_procession", prop: "swinging_brass_fanous" };
  } else if (/(маслинов.*мас|кандил|запали.*масл|налива.*масл|olive.*oil.*lamp|oil\s+lamp)/iu.test(low)) {
    semanticCandidate = { action: "pour_olive_oil_lamp", prop: "clay_oil_lamp_jug" };
  } else if (/(смокин.*клонк|двор.*смокин|теракот.*смокин|courtyard.*fig.*bough|fig.*planter)/iu.test(low)) {
    semanticCandidate = { action: "prune_courtyard_fig_bough", prop: "terracotta_courtyard_fig_planter" };
  } else if (/(смокин|бере.*плод|овощн.*градин|harvest.*fig|gather.*fig)/iu.test(low)) {
    semanticCandidate = { action: "gather_harvest_figs", prop: "woven_fig_basket" };
  } else if (/(укреп.*фиданк|пази.*фиданк|заслон.*вятър|shelter.*sapling|brace.*sapling)/iu.test(low)) {
    semanticCandidate = { action: "shelter_sapling_from_wind", prop: "windbreak_olive_sapling" };
  } else if (/(жарав|мангал|огнищ.*двор|запали.*топлин|kindle.*brazier|courtyard.*brazier)/iu.test(low)) {
    semanticCandidate = { action: "kindle_courtyard_brazier", prop: "brass_courtyard_brazier" };
  } else if (/(аманет|довере.*сандък|заключи.*аманет|amanah.*chest|seal.*trust)/iu.test(low)) {
    semanticCandidate = { action: "seal_trust_amanah_chest", prop: "cedar_amanah_chest" };
  } else if (/(пътепоказат|камък.*път|изчист.*пясък|clear.*waymarker|desert.*milestone)/iu.test(low)) {
    semanticCandidate = { action: "clear_desert_waymarker", prop: "desert_waymarker_stone" };
  } else if (/(ключов.*камък|гради.*арк|зид.*двор|основа.*умм|keystone.*block|mend.*arch)/iu.test(low)) {
    semanticCandidate = { action: "mend_courtyard_arch_stone", prop: "carved_keystone_block" };
  } else if (/(корито.*вод|напояв.*жажд|дъждовн.*вод|water.*trough|pour.*rainwater)/iu.test(low)) {
    semanticCandidate = { action: "pour_rainwater_stone_trough", prop: "stone_water_trough" };
  } else if (/(разстил.*килимч|саджад|постел.*намаз|unfold.*sajjadah|prayer.*rug.*arch)/iu.test(low)) {
    semanticCandidate = { action: "unfold_clean_sajjadah_arch", prop: "mihrab_prayer_sajjadah" };
  } else if (/(сандък.*знан|ръкопис.*книг|съкровищ.*илм|knowledge.*chest|manuscript.*chest)/iu.test(low)) {
    semanticCandidate = { action: "open_knowledge_book_chest", prop: "cedar_manuscript_chest" };
  } else if (/(нар.*клон|овощ.*нар|плод.*градин|pomegranate.*branch|orchard.*trellis)/iu.test(low)) {
    semanticCandidate = { action: "tend_pomegranate_orchard_branch", prop: "pomegranate_bough_trellis" };
  } else if (/(премахн.*препятств|помет.*лист|чиста.*пътек|sweep.*leaves|clear.*harm)/iu.test(low)) {
    semanticCandidate = { action: "sweep_fallen_leaves_path", prop: "palm_frond_sweeper" };
  } else if (/(земзем|кладенец.*въже|извад.*вода|draw.*zamzam|stone.*well.*pulley)/iu.test(low)) {
    semanticCandidate = { action: "draw_zamzam_stone_well", prop: "carved_well_pulley" };
  } else if (/(окач.*кандил|храмов.*полилей|арк.*кандил|hang.*qandil|mosque.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hang_mosque_arch_qandil", prop: "chained_brass_qandil" };
  } else if (/(препис.*китаб|калиграф.*писал|мастилниц.*пергамент|inscribe.*kitab|calligraphy.*desk)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_parchment_kitab", prop: "angled_calligraphy_desk" };
  } else if (/(раздав.*зърн|садака.*жито|мярка.*зърн|grain.*sadaqah|distribute.*grain)/iu.test(low)) {
    semanticCandidate = { action: "distribute_grain_sadaqah", prop: "woven_grain_measure" };
  } else if (/(вържи.*камил|таваку.*кол|заби.*кол|tent.*peg|tawakkul.*peg)/iu.test(low)) {
    semanticCandidate = { action: "secure_caravan_tent_peg", prop: "cedar_tent_mallet" };
  } else if (/(закрил.*пламък|пази.*фенер.*вятър|shield.*flame|guard.*lantern.*wind)/iu.test(low)) {
    semanticCandidate = { action: "shield_flame_lantern_wind", prop: "wind_guarded_lantern" };
  } else if (/(сгъв.*килимч|сгъне.*саджад|благодарност.*намаз|fold.*sajjadah|fold.*prayer\s+mat)/iu.test(low)) {
    semanticCandidate = { action: "fold_sajjadah_after_salah", prop: "folded_mihrab_sajjadah" };
  } else if (/(уд\s*аромат|благовон.*бахур|мабхара|кадилниц.*уд|bakhoor|oud.*censer|mabkhara)/iu.test(low)) {
    semanticCandidate = { action: "pour_incense_bakhoor_censer", prop: "brass_bakhoor_mabkhara" };
  } else if (/(дяла.*камък|мукарнас|майстор.*арк|carve.*muqarnas|chisel.*arch\s+stone)/iu.test(low)) {
    semanticCandidate = { action: "carve_arch_muqarnas_stone", prop: "limestone_chisel_plinth" };
  } else if (/(стъпал.*фенер|подрежда.*фенер|рамадан.*светлин|lantern.*steps|ramadan.*steps)/iu.test(low)) {
    semanticCandidate = { action: "arrange_lanterns_ramadan_steps", prop: "tiered_lantern_steps" };
  } else if (/(развърз.*свитък|завет.*пергамент|печат.*свитък|untie.*scroll|covenant.*scroll)/iu.test(low)) {
    semanticCandidate = { action: "untie_travel_scroll_covenant", prop: "wax_sealed_parchment" };
  } else if (/(мрамор.*шадраван|изплак.*ръце|фонтан.*вода|marble.*fountain|rinse.*fountain)/iu.test(low)) {
    semanticCandidate = { action: "rinse_hands_marble_fountain", prop: "octagonal_marble_basin" };
  } else if (/(подряз.*фитил|почист.*ламп|обнов.*пламък|trim.*wick|lamp.*scissors)/iu.test(low)) {
    semanticCandidate = { action: "trim_courtyard_wick_scissors", prop: "brass_wick_trimmer_lamp" };
  } else if (/(лечеб.*мед|шифа.*мед|налив.*мед|healing.*honey|pour.*honey)/iu.test(low)) {
    semanticCandidate = { action: "pour_honey_healing_jar", prop: "earthen_honey_vessel" };
  } else if (/(свитък.*керван|навива.*свитък|кедров.*калъф|roll.*scroll|scroll.*case)/iu.test(low)) {
    semanticCandidate = { action: "roll_caravan_prayer_scroll", prop: "cedar_scroll_case" };
  } else if (/(жезъл.*вятър|маслинов.*тояг|устои.*буря|mountain.*staff|brace.*staff)/iu.test(low)) {
    semanticCandidate = { action: "brace_mountain_staff_wind", prop: "olivewood_travel_staff" };
  } else if (/(поднос.*фурм|гостоприем.*фурм|почерп.*гост|date.*platter|offer.*dates)/iu.test(low)) {
    semanticCandidate = { action: "offer_date_bowl_guest", prop: "brass_date_platter" };
  } else if (/(слънчев.*кибл|отбележ.*кибл|гномон.*часовник|qibla.*sundial|qibla.*dial)/iu.test(low)) {
    semanticCandidate = { action: "mark_qibla_stone_sundial", prop: "carved_qibla_dial" };
  } else if (/(розов.*вод|ибрик.*розов|благоухан.*съд|rosewater.*basin|copper.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_rosewater_basin", prop: "copper_rosewater_ewer" };
  } else if (/(купол.*полумесец|връх.*купол|гради.*джами|dome.*finial|crescent.*spire)/iu.test(low)) {
    semanticCandidate = { action: "lift_crescent_dome_finial", prop: "brass_dome_finial" };
  } else if (/(сафф|редиц.*намаз|джамаат.*килим|разгър.*килим|unroll.*saff|prayer.*row)/iu.test(low)) {
    semanticCandidate = { action: "unroll_carpet_saff_row", prop: "embroidered_saff_runner" };
  } else if (/(нар|наров.*градин|плод.*нар|бере.*плод|pomegranate.*harvest|pick.*pomegranate)/iu.test(low)) {
    semanticCandidate = { action: "tend_pomegranate_harvest", prop: "woven_pomegranate_basket" };
  } else if (/(куфи|гравир.*мед|калиграф.*плоч|изпис.*плоч|kufic.*plate|engrave.*brass)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_kufic_brass_plate", prop: "engraved_brass_tablet" };
  } else if (/(камен.*мост|фенер.*мост|премина.*мост|lantern.*bridge|stone.*footbridge)/iu.test(low)) {
    semanticCandidate = { action: "guide_lantern_footbridge", prop: "stone_arch_lantern" };
  } else if (/(тасбих|мисбаха|броениц.*ниша|окач.*зикр|prayer\s+beads|misbaha.*niche)/iu.test(low)) {
    semanticCandidate = { action: "hang_prayer_beads_niche", prop: "carved_cedar_misbaha_hook" };
  } else if (/(розова\s+вода|кумкум|гостоприем.*ръц|rosewater|qumqum.*guest)/iu.test(low)) {
    semanticCandidate = { action: "pour_rosewater_guest_hands", prop: "silver_rosewater_qumqum" };
  } else if (/(подряз.*нар|градин.*нар|клонка.*нар|trim.*pomegranate|prune.*pomegranate)/iu.test(low)) {
    semanticCandidate = { action: "trim_courtyard_pomegranate_bough", prop: "pomegranate_arch_pruner" };
  } else if (/(гравир.*астролаб|месингов.*диск|звездобр.*плоч|inscribe.*astrolabe|engrave.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_brass_astrolabe_plate", prop: "engraved_brass_reticle" };
  } else if (/(издиг.*жезъл|маяк.*двор|знаме.*фенер|hoist.*banner.*lamp|sanctuary.*staff)/iu.test(low)) {
    semanticCandidate = { action: "raise_sanctuary_banner_lamp", prop: "crescent_courtyard_staff" };
  } else if (/(топло\s+мляко|купа.*пътник|нагости.*пътник|warm\s+milk.*traveler|offer.*milk)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_milk_traveler", prop: "glazed_ceramic_hospitality_bowl" };
  } else if (/(кибла.*астролаб|звезд.*астролаб|насоч.*астролаб|sight.*qibla|qibla.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "sight_qibla_astrolabe", prop: "engraved_brass_astrolabe" };
  } else if (/(полив.*жасмин|ибрик.*цвет|двор.*жасмин|water.*jasmine|copper.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "water_courtyard_jasmine", prop: "copper_watering_ewer" };
  } else if (/(тъче.*килимч|поправ.*саджад|совалка.*килим|mend.*prayer\s+mat|loom.*sajjadah)/iu.test(low)) {
    semanticCandidate = { action: "mend_woven_prayer_mat", prop: "loom_shuttle_sajjadah" };
  } else if (/(издиг.*фенер.*въже|макара.*фенер|полумесец.*фенер|hoist.*lamp|pulley.*fanous)/iu.test(low)) {
    semanticCandidate = { action: "hoist_archway_crescent_lamp", prop: "pulley_courtyard_fanous" };
  } else if (/(честн.*везн|претегл.*шафран|търгов.*везн|weigh.*saffron|honest.*scale)/iu.test(low)) {
    semanticCandidate = { action: "weigh_honest_saffron_scale", prop: "brass_merchant_mizan" };
  } else if (/(посад.*маслин.*терас|фиданк.*терас|камен.*терас.*маслин|plant.*olive.*terrace)/iu.test(low)) {
    semanticCandidate = { action: "plant_olive_sapling_terrace", prop: "stone_terrace_sapling" };
  } else if (/(дърворезб.*михраб|кедр.*пано|резб.*орнамент|carve.*cedar|mihrab.*panel)/iu.test(low)) {
    semanticCandidate = { action: "carve_cedar_mihrab_panel", prop: "cedar_mihrab_lattice" };
  } else if (/(шафран.*чай|самовар|налив.*чай.*двор|saffron.*tea|brass.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_saffron_tea_samovar", prop: "brass_courtyard_samovar" };
  } else if (/(разгръщ.*кодекс|свитък.*библиотек|древ.*ръкопис|unfurl.*codex|library.*codex)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_library_codex_scroll", prop: "illuminated_library_codex" };
  } else if (/(шадраван|осмоъгъл.*фонтан|чист.*вода.*двор|fountain.*basin|marble.*shadirvan)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_fountain_basin", prop: "octagonal_marble_shadirvan" };
  } else if (/(минарет.*фенер|фаджр.*маяк|утрин.*фенер.*арк|fajr.*lantern.*minaret|fajr.*beacon)/iu.test(low)) {
    semanticCandidate = { action: "raise_fajr_lantern_minaret", prop: "archway_fajr_beacon" };
  } else if (/(байрам.*подар|сирак.*вързоп|подрежд.*дарени|orphan.*eid.*parcel|sadaqah.*parcel)/iu.test(low)) {
    semanticCandidate = { action: "arrange_orphan_eid_parcel", prop: "tied_linen_sadaqah_parcel" };
  } else if (/(свещник.*михраб|полир.*свещник|месингов.*свещник|mihrab.*candelabra|polish.*candelabra)/iu.test(low)) {
    semanticCandidate = { action: "polish_brass_mihrab_candelabra", prop: "brass_mihrab_candelabra" };
  } else if (/(мете.*колонад|почист.*мрамор|метл.*джами|sweep.*colonnade|sweep.*marble)/iu.test(low)) {
    semanticCandidate = { action: "sweep_marble_masjid_colonnade", prop: "palm_courtyard_broom_long" };
  } else if (/(поднос.*фурм|шафран.*фурм|гостоприем.*ифтар|saffron.*dates.*tray|dates.*hospitality)/iu.test(low)) {
    semanticCandidate = { action: "offer_saffron_dates_tray", prop: "brass_dates_hospitality_tray" };
  } else if (/(кибл.*слънч.*часов|настро.*кибл|меридиан.*часов|qibla.*sundial|align.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "align_brass_qibla_sundial", prop: "stone_brass_qibla_dial" };
  } else if (/(завес.*джами|смарагд.*завес|отдръп.*завес|velvet.*curtain|sanctuary.*drape)/iu.test(low)) {
    semanticCandidate = { action: "fold_velvet_masjid_curtain", prop: "emerald_sanctuary_curtain" };
  } else if (/(глинен.*амфор|амфор.*вода|делв.*милост|water.*amphora|clay.*amphora)/iu.test(low)) {
    semanticCandidate = { action: "carry_clay_water_amphora", prop: "terracotta_charity_amphora" };
  } else if (/(зелен.*знам.*джами|развяв.*знам|смарагд.*знам|green.*mosque.*banner|emerald.*banner)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_green_mosque_banner", prop: "emerald_arch_banner_pole" };
  } else if (/(факел.*двор|запал.*факел|висок.*светилник|courtyard.*torch|light.*torch)/iu.test(low)) {
    semanticCandidate = { action: "light_courtyard_tall_torch", prop: "brass_courtyard_standing_torch" };
  } else if (/(ведро.*кладен|оазис.*вод.*ведро|полив.*оазис|well.*bucket|oasis.*bucket)/iu.test(low)) {
    semanticCandidate = { action: "pour_oasis_well_bucket", prop: "cedar_well_water_bucket" };
  } else if (/(кедров.*гред|резбов.*гред|длет.*арк|cedar.*beam|inscribe.*beam)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_cedar_arch_beam", prop: "carved_cedar_arch_beam" };
  } else if (/(розов.*асм|жасмин.*решетк|градин.*роз|rose.*trellis|jasmine.*trellis)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_rose_trellis", prop: "jasmine_rose_courtyard_trellis" };
  } else if (/(топъл.*ечемик|купа.*милостиня|горещ.*купа.*гост|barley.*bowl|charity.*bowl)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_barley_bowl", prop: "glazed_ceramic_charity_bowl" };
  } else if (/(месингов.*ибрик|ибрик.*абдест|лива.*ибрик|brass.*ewer|ablution.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_brass_ablution_ewer", prop: "carved_brass_ibrik_ewer" };
  } else if (/(смарагд.*пътек|михраб.*пътек|разстел.*михраб|emerald.*runner|mihrab.*runner)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_emerald_mihrab_runner", prop: "gilded_emerald_mihrab_runner" };
  } else if (/(звезд.*кандил|окач.*кандил|ажур.*кандил|star.*qandil|hang.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hang_star_pierced_qandil", prop: "pierced_star_brass_qandil" };
  } else if (/(мукарнас.*ниш|дял.*мукарнас|камен.*мукарнас|carve.*muqarnas|muqarnas.*niche)/iu.test(low)) {
    semanticCandidate = { action: "carve_muqarnas_stone_niche", prop: "carved_muqarnas_stone_block" };
  } else if (/(смокин.*асм|двор.*смокин|клонк.*смокин|fig.*trellis|fig.*pergola)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_fig_trellis", prop: "stone_courtyard_fig_trellis" };
  } else if (/(топла.*лещ|купа.*лещ|медна.*купа.*лещ|lentil.*bowl|warm.*lentil)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_lentil_bowl", prop: "copper_hospitality_lentil_bowl" };
  } else if (/(замзам.*флакон|месингов.*флакон|лива.*замзам|zamzam.*flask|brass.*flask)/iu.test(low)) {
    semanticCandidate = { action: "pour_brass_zamzam_flask", prop: "etched_brass_zamzam_flask" };
  } else if (/(шафран.*покривк|коприн.*рахле|разстел.*шафран|saffron.*cloth|rahle.*cloth)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_saffron_quran_cloth", prop: "embroidered_saffron_rahle_cloth" };
  } else if (/(трисвещник|михраб.*свещник|запал.*канделаб|mihrab.*candelabra|kindle.*candelabra)/iu.test(low)) {
    semanticCandidate = { action: "kindle_brass_mihrab_candelabra", prop: "tiered_brass_mihrab_candelabra" };
  } else if (/(мрамор.*медальон|розетк.*мрамор|дял.*розетк|marble.*medallion|arch.*medallion)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_marble_arch_medallion", prop: "carved_marble_arch_medallion" };
  } else if (/(нар.*асм|двор.*нар|клонк.*нар|pomegranate.*trellis|pomegranate.*pergola)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_pomegranate_trellis", prop: "stone_pomegranate_courtyard_trellis" };
  } else if (/(фурми.*мляко|поднос.*мляко|сребър.*поднос.*фурм|dates.*milk|milk.*tray)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_dates_milk_tray", prop: "hammered_silver_dates_milk_tray" };
  } else if (/(морск.*астролаб|месингов.*астролаб|звезд.*пръстен|mariner.*astrolabe|sight.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "sight_brass_mariner_astrolabe", prop: "mariner_brass_astrolabe" };
  } else if (/(ечемич.*хляб|меси.*хляб|кошниц.*хляб|barley.*loaf|charity.*bread)/iu.test(low)) {
    semanticCandidate = { action: "knead_charity_barley_loaf", prop: "warm_sadaqah_bread_basket" };
  } else if (/(гирлянд.*фенер|окач.*рамадан.*фенер|въже.*фенер|ramadan.*lantern.*cord|festoon.*lantern)/iu.test(low)) {
    semanticCandidate = { action: "string_courtyard_ramadan_lanterns", prop: "festoon_brass_lantern_cord" };
  } else if (/(зелидж|мозайк.*плочк|тюркоаз.*звезд|kufic.*mosaic|zellige.*tile)/iu.test(low)) {
    semanticCandidate = { action: "restore_kufic_mosaic_tile", prop: "turquoise_zellige_tile_tray" };
  } else if (/(пътнич.*килимч|смарагд.*саджад|разгъ.*саджад|traveler.*sajjadah|emerald.*sajjadah)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_traveler_sajjadah_rug", prop: "woven_emerald_sajjadah_roll" };
  } else if (/(сребър.*ибрик|розов.*вода.*леген|гост.*леген|silver.*rosewater|rosewater.*basin)/iu.test(low)) {
    semanticCandidate = { action: "pour_rosewater_guest_basin", prop: "silver_rosewater_ewer_basin" };
  } else if (/(полилей|месингов.*полилей|вериг.*кандил|спуска.*полилей|sanctuary.*chandelier|brass.*chandelier)/iu.test(low)) {
    semanticCandidate = { action: "lower_brass_sanctuary_chandelier", prop: "brass_arch_chandelier_chain" };
  } else if (/(мярка.*зърн|саа.*зърн|отмерва.*зърн|чувал.*зърн.*садака|charity.*grain|grain.*measure)/iu.test(low)) {
    semanticCandidate = { action: "measure_charity_saffron_grain", prop: "brass_sadaqah_grain_measure" };
  } else if (/(отвес|зидарск.*отвес|арк.*отвес|plumb.*arch|mason.*plumb)/iu.test(low)) {
    semanticCandidate = { action: "draft_muqarnas_plumb_arch", prop: "mason_brass_plumb_frame" };
  } else if (/(развърз.*свитък|коприн.*лент.*свитък|трактат.*свитък|unbind.*scroll|library.*scroll)/iu.test(low)) {
    semanticCandidate = { action: "unbind_scroll_library_ribbon", prop: "silk_manuscript_scroll_case" };
  } else if (/(полива.*нар|корен.*нар|глинен.*стомн.*двор|water.*pomegranate|pomegranate.*roots)/iu.test(low)) {
    semanticCandidate = { action: "water_courtyard_pomegranate_roots", prop: "terracotta_courtyard_watering_jar" };
  } else if (/(чаша.*мед.*мляко|сребър.*чаша.*мед|топло.*мляко.*мед|honey.*milk.*goblet|silver.*goblet)/iu.test(low)) {
    semanticCandidate = { action: "pass_warm_honey_milk_goblet", prop: "engraved_silver_hospitality_goblet" }
  } else if (/(диск.*астролаб|полир.*астролаб|меридиан.*астролаб|astrolabe.*disc|polish.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "polish_brass_astrolabe_disc", prop: "gilded_meridian_astrolabe_disc" };
  } else if (/(мрамор.*стъпал|мете.*стъпал|палмов.*метл|marble.*steps|sweep.*steps)/iu.test(low)) {
    semanticCandidate = { action: "sweep_sanctuary_marble_steps", prop: "woven_palm_sanctuary_broom" };
  } else if (/(маслинов.*мангал|разпал.*мангал|ажур.*мангал|olive.*brazier|kindle.*brazier)/iu.test(low)) {
    semanticCandidate = { action: "kindle_olive_wood_brazier", prop: "pierced_olive_wood_brazier" };
  } else if (/(калемдан|орехов.*кут.*калем|тръстиков.*калем|qalamdan|reed.*case)/iu.test(low)) {
    semanticCandidate = { action: "arrange_walnut_qalamdan_case", prop: "inlaid_walnut_qalamdan_case" };
  } else if (/(нар.*фиданк|полив.*нар|глинен.*кана.*нар|pomegranate.*sapling|water.*pomegranate)/iu.test(low)) {
    semanticCandidate = { action: "water_pomegranate_sapling", prop: "glazed_terracotta_sapling_pitcher" };
  } else if (/(мляко.*мед|чаша.*мед|топло.*мляко.*мед|honey.*milk|milk.*chalice)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_honey_milk_cup", prop: "gilded_hospitality_milk_chalice" };
  } else if (/(меден.*ибрик.*полир|полир.*ибрик|гравир.*ибрик|polish.*copper.*ewer|copper.*courtyard.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "polish_copper_courtyard_ewer", prop: "engraved_copper_courtyard_ewer" };
  } else if (/(дамаск.*коприн|коприн.*знам|разгър.*знам|damascus.*silk.*banner|unroll.*silk.*banner)/iu.test(low)) {
    semanticCandidate = { action: "unroll_damascus_silk_banner", prop: "embroidered_damascus_silk_banner" };
  } else if (/(кобалт.*кандил|керамич.*ламп|керамич.*кандил|ceramic.*courtyard.*lamp|cobalt.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "kindle_ceramic_courtyard_lamp", prop: "glazed_ceramic_courtyard_lamp" };
  } else if (/(пясъчн.*розет|дяла.*розет|каменн.*розет|sandstone.*rosette|carve.*rosette)/iu.test(low)) {
    semanticCandidate = { action: "carve_sandstone_arch_rosette", prop: "carved_sandstone_arch_rosette" };
  } else if (/(цитрус.*фиданк|портокал.*дърв|полив.*цитрус|citrus.*sapling|water.*citrus)/iu.test(low)) {
    semanticCandidate = { action: "water_courtyard_citrus_sapling", prop: "brass_garden_watering_spout" };
  } else if (/(смокин.*орех|поднос.*смокин|топли.*смокин|fig.*walnut.*platter|warm.*fig.*platter)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_fig_walnut_platter", prop: "hammered_brass_fig_platter" };
  } else if (/(подряз.*фитил|маслинов.*кандил.*двор|висящ.*кандил|trim.*wick|olive.*lamp)/iu.test(low)) {
    semanticCandidate = { action: "trim_courtyard_olive_lamp_wick", prop: "hanging_brass_courtyard_qandil" };
  } else if (/(куфическ.*пергамент|калиграф.*маса|пише.*куфическ|kufic.*parchment|calligraphy.*desk)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_kufic_parchment_folio", prop: "walnut_calligraphy_slanted_desk" };
  } else if (/(изумруд.*пискюл|тъче.*михраб|кедров.*стан|mihrab.*tassel|weave.*loom)/iu.test(low)) {
    semanticCandidate = { action: "weave_emerald_mihrab_tassel", prop: "carved_cedar_carpet_loom_frame" };
  } else if (/(мрамор.*кибла|компас.*кибла|постамент.*кибла|qibla.*compass|marble.*pedestal)/iu.test(low)) {
    semanticCandidate = { action: "inspect_marble_qibla_compass", prop: "engraved_marble_qibla_pedestal" };
  } else if (/(сабил.*чаш|медна.*чаш.*сабил|черпи.*сабил|sabil.*cup|sabil.*fountain)/iu.test(low)) {
    semanticCandidate = { action: "fill_copper_sabil_water_cup", prop: "carved_limestone_sabil_fountain" };
  } else if (/(джинджифил.*чай|подправ.*чай|топъл.*чай.*поднос|ginger.*tea|spiced.*tea)/iu.test(low)) {
    semanticCandidate = { action: "share_warm_spiced_ginger_tea", prop: "engraved_brass_hospitality_samovar" };
  } else if (/(минарет.*фенер|въже.*фенер|макара.*кандил|minaret.*lantern|lantern.*winch)/iu.test(low)) {
    semanticCandidate = { action: "wind_brass_minaret_lantern_cord", prop: "carved_limestone_lantern_winch" };
  } else if (/(изумруд.*везна|полир.*мизан|мизан.*везна|emerald.*mizan|justice.*pedestal)/iu.test(low)) {
    semanticCandidate = { action: "polish_emerald_mizan_pans", prop: "inlaid_brass_justice_pedestal" };
  } else if (/(коприн.*коран|дамаск.*коприн|покривк.*мусхаф|damascus.*silk|mushaf.*console)/iu.test(low)) {
    semanticCandidate = { action: "unroll_damascus_silk_quran_wrap", prop: "carved_walnut_mushaf_console" };
  } else if (/(кардамон.*кафе|месингов.*дала|налива.*кахуа|cardamom.*qahwa|brass.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_cardamom_qahwa_dallah", prop: "engraved_brass_dallah_brazier_stand" };
  } else if (/(кипарис.*фиданк|полива.*кипарис|млад.*кипарис|cypress.*sapling|cypress.*planter)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_cypress_sapling", prop: "carved_sandstone_cypress_planter" };
  } else if (/(смокин.*орех|поднос.*смокин|топъл.*поднос.*орех|fig.*walnut|hospitality.*platter)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_almond_fig_platter", prop: "footed_brass_hospitality_platter_stand" };
  } else if (/(мабхара|благовон.*тамян|тамян.*жарав|incense.*mabkhara|brass.*mabkhara)/iu.test(low)) {
    semanticCandidate = { action: "ignite_brass_incense_mabkhara", prop: "carved_cedar_mabkhara_pedestal" };
  } else if (/(кибла.*азимут|мрамор.*компас.*кибла|qibla.*azimuth|azimuth.*plinth)/iu.test(low)) {
    semanticCandidate = { action: "draw_celestial_qibla_azimuth", prop: "inlaid_marble_azimuth_plinth" };
  } else if (/(сгъва.*коприн.*седжаде|коприн.*килимч|woven.*silk.*prayer|sajjadah.*chest)/iu.test(low)) {
    semanticCandidate = { action: "fold_woven_silk_prayer_cloth", prop: "cedar_sajjadah_chest_bench" };
  } else if (/(ментов.*чай|чайник.*мента|мароканск.*чай|mint.*tea|hospitality.*teapot)/iu.test(low)) {
    semanticCandidate = { action: "pour_mint_hospitality_teapot", prop: "engraved_moroccan_tea_table" };
  } else if (/(маслинов.*клон|подрязва.*маслин|терас.*маслин|olive.*bough|olive.*terrace)/iu.test(low)) {
    semanticCandidate = { action: "prune_courtyard_olive_bough", prop: "sandstone_olive_terrace_planter" };
  } else if (/(шафран.*мляко|медна.*купа.*шафран|saffron.*milk|copper.*hospitality.*tray)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_saffron_milk_bowl", prop: "footed_copper_hospitality_tray" };
  } else if (/(тръстик.*килим|тъче.*тръстик|тръстик.*постелк|reed.*prayer.*mat|weave.*reed)/iu.test(low)) {
    semanticCandidate = { action: "weave_reed_prayer_mat", prop: "reed_prayer_mat_loom_frame" };
  } else if (/(портокалов.*цвят|гараф.*портокал|портокалов.*вод|orange.*blossom.*carafe|blossom.*basin)/iu.test(low)) {
    semanticCandidate = { action: "pour_orange_blossom_carafe", prop: "fluted_silver_blossom_basin" };
  } else if (/(изумруд.*завес|завес.*михраб|окач.*завес|emerald.*mihrab.*curtain|hang.*curtain)/iu.test(low)) {
    semanticCandidate = { action: "hang_emerald_mihrab_curtain", prop: "carved_cedar_curtain_arch" };
  } else if (/(калибрир.*мизан|мизан.*пиедест|везна.*справедл.*пиедест|calibrate.*mizan|mizan.*scale)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_brass_mizan_scale", prop: "pedestal_brass_mizan_scale" };
  } else if (/(седеф.*рахле|инкруст.*седеф|орехов.*рахле.*седеф|mother.*pearl.*rahle|inlay.*rahle)/iu.test(low)) {
    semanticCandidate = { action: "inlay_mother_of_pearl_rahle", prop: "walnut_mother_of_pearl_rahle" };
  } else if (/(бокал.*нар|сок.*нар.*поднос|рубинен.*бокал|pomegranate.*goblet|pomegranate.*tray)/iu.test(low)) {
    semanticCandidate = { action: "offer_chilled_pomegranate_goblets", prop: "chased_silver_pomegranate_tray" };
  } else if (/(шафран.*розов|розов.*вод.*ибрик|гюлабдан|saffron.*rosewater|rosewater.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_saffron_rosewater_ewer", prop: "fluted_brass_rosewater_pedestal" };
  } else if (/(бронзов.*фанус|звезден.*фанус|запал.*фанус|pierced.*bronze.*fanous|kindle.*fanous)/iu.test(low)) {
    semanticCandidate = { action: "kindle_pierced_bronze_fanous", prop: "tall_pierced_bronze_fanous_stand" };
  } else if (/(вакъф.*свитък|разгъва.*вакъф|кедров.*пулт|waqf.*scroll|illuminated.*waqf)/iu.test(low)) {
    semanticCandidate = { action: "unroll_illuminated_waqf_scroll", prop: "inlaid_cedar_waqf_lectern" };
  } else if (/(мирт.*двор|райхан.*двор|подрязва.*мирт|myrtle.*hedge|courtyard.*myrtle)/iu.test(low)) {
    semanticCandidate = { action: "trim_courtyard_myrtle_hedge", prop: "terracotta_myrtle_courtyard_planter" };
  } else if (/(позлатен.*тесбих|кехлибар.*тесбих|подрежда.*тесбих|gilded.*tasbih|tasbih.*tray)/iu.test(low)) {
    semanticCandidate = { action: "arrange_gilded_tasbih_tray", prop: "carved_walnut_tasbih_pedestal" };
  } else if (/(шамфъстък.*баклав|ментов.*чай.*поднос|поднос.*шамфъстък|pistachio.*baklava|mint.*tea.*tray)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_pistachio_baklava_tray", prop: "chased_brass_hospitality_samovar_tray" };
  } else if (/(дамаск.*самовар|меден.*самовар|налива.*самовар|damascus.*samovar|copper.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_damascus_copper_samovar", prop: "ornate_damascus_samovar_table" };
  } else if (/(сулюс.*левха|златн.*левха|статив.*калиграф|thuluth.*levha|gilded.*easel)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_gilded_thuluth_levha", prop: "angled_calligrapher_walnut_easel" };
  } else if (/(тюркоаз.*фенер|мозаеч.*кандил|окачва.*тюркоаз|turquoise.*mosaic.*lantern|turquoise.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hang_turquoise_mosaic_lantern", prop: "wrought_iron_courtyard_arch_hook" };
  } else if (/(корен.*нар|каменн.*корито.*нар|двор.*нар.*фиданк|pomegranate.*roots|stone.*pomegranate.*basin)/iu.test(low)) {
    semanticCandidate = { action: "trim_courtyard_pomegranate_roots", prop: "carved_stone_pomegranate_basin" };
  } else if (/(сребър.*часовник|слънчев.*часовник.*кибл|полира.*часовник|silver.*sundial|qibla.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "polish_silver_qibla_sundial", prop: "octagonal_marble_sundial_pedestal" };
  } else if (/(сусам.*геврек|каак.*кошниц|топъл.*каак|sesame.*kaak|warm.*kaak.*basket)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_sesame_kaak_basket", prop: "woven_reed_hospitality_kaak_stand" };
  } else if (/(бадем.*шербет|розов.*шербет|шербет|алабастр.*урн|almond.*sharbat|rose.*sharbat)/iu.test(low)) {
    semanticCandidate = { action: "ladle_almond_rose_sharbat", prop: "carved_alabaster_sharbat_urn" };
  } else if (/(шамса|злат.*медальон|андалус.*орнамент|shamsa.*medallion|sura.*medallion)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_andalus_sura_medallion", prop: "inlaid_cedar_shamsa_lectern" };
  } else if (/(кехлибар.*глобус|глобус.*мишкат|стъкл.*фенер.*арк|amber.*mosque.*globe|mishkat.*globe)/iu.test(low)) {
    semanticCandidate = { action: "suspend_amber_glass_mosque_globe", prop: "arched_brass_colonnade_crane" };
  } else if (/(смокин.*клонк|двор.*смокин|теракот.*смокин|courtyard.*fig.*bough|fig.*planter)/iu.test(low)) {
    semanticCandidate = { action: "prune_courtyard_fig_bough", prop: "terracotta_courtyard_fig_planter" };
  } else if (/(настрой.*астролаб|астролаб.*решетк|звезд.*решетк|орехов.*астролаб|tune.*astrolabe|astrolabe.*reticle)/iu.test(low)) {
    semanticCandidate = { action: "tune_brass_astrolabe_reticle", prop: "walnut_astronomer_astrolabe_stand" };
  } else if (/(кардамон.*фурм|фурм.*кардамон|сребър.*поднос.*фурм|cardamom.*dates|silver.*hospitality.*stand)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_cardamom_dates_platter", prop: "engraved_silver_hospitality_stand" };
  } else if (/(изумруд.*астролаб|армиларн.*сфер|мрамор.*обсерват|emerald.*astrolabe|armillary.*ring)/iu.test(low)) {
    semanticCandidate = { action: "polish_emerald_astrolabe_ring", prop: "carved_marble_observatory_plinth" };
  } else if (/(наров.*сироп|цвят.*нар.*шербет|кристал.*гараф.*нар|pomegranate.*syrup|pomegranate.*blossom.*carafe)/iu.test(low)) {
    semanticCandidate = { action: "pour_pomegranate_blossom_syrup", prop: "fluted_crystal_sharbat_carafe_stand" };
  } else if (/(кехлибар.*тесбих|броениц.*кехлибар|ниж.*тесбих|amber.*tasbih|weave.*tasbih)/iu.test(low)) {
    semanticCandidate = { action: "weave_amber_prayer_tasbih", prop: "inlaid_cedar_beadcraft_table" };
  } else if (/(мухаккак|лазур.*мусхаф|лазур.*фолио|lapis.*muhaqqaq|muhaqqaq.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_lapis_muhaqqaq_mushaf", prop: "stepped_walnut_scriptorium_desk" };
  } else if (/(нефрит.*мишкат|нефрит.*фенер|двор.*нефрит|jade.*mishkat|jade.*courtyard.*lantern)/iu.test(low)) {
    semanticCandidate = { action: "kindle_jade_courtyard_mishkat", prop: "octagonal_limestone_mishkat_arch_stand" };
  } else if (/(маамул|смокин.*орех.*сладк|топъл.*маамул|fig.*walnut.*maamoul|warm.*maamoul)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_fig_walnut_maamoul_tray", prop: "carved_brass_hospitality_tabouret" };
  } else if (/(кардамон.*роз.*дала|дала.*роз.*кафе|орехов.*жарав.*дала|cardamom.*rose.*dallah|dallah.*brazier)/iu.test(low)) {
    semanticCandidate = { action: "pour_cardamom_rose_dallah", prop: "carved_walnut_dallah_brazier_stand" };
  } else if (/(бухар.*тюркоаз.*купол|полир.*купол.*полумесец|пясъчник.*шпил|bukhara.*turquoise.*finial|dome.*finial)/iu.test(low)) {
    semanticCandidate = { action: "polish_bukhara_turquoise_dome_finial", prop: "fluted_sandstone_finial_workbench" };
  } else if (/(кордоб.*сулюс|позлат.*сулюс.*пано|кедр.*статив.*сулюс|cordoba.*thuluth|gold.*thuluth.*panel)/iu.test(low)) {
    semanticCandidate = { action: "inscribe_cordoba_gold_thuluth_panel", prop: "tilted_cedar_thuluth_easel" };
  } else if (/(дамаск.*кехлибар.*кандил|издиг.*кехлибар.*кандил|орехов.*стойк.*кандил|damascus.*amber.*qandil|qandil.*hoist)/iu.test(low)) {
    semanticCandidate = { action: "hoist_damascus_amber_qandil", prop: "arched_walnut_qandil_hoist_stand" };
  } else if (/(цитрус.*фидан|портокал.*дръвч.*двор|тюркоаз.*сакси.*цитрус|citrus.*sapling|turquoise.*citrus.*planter)/iu.test(low)) {
    semanticCandidate = { action: "water_courtyard_citrus_sapling", prop: "glazed_turquoise_citrus_planter" };
  } else if (/(меден.*сусам.*халв|халв.*сусам.*мед|гравир.*месингов.*софр|honey.*sesame.*halwa|brass.*hospitality.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_honey_sesame_halwa_tray", prop: "engraved_brass_hospitality_sofra" };
  } else if (/(самарканд.*самовар|шафран.*мед.*самовар|меден.*самовар.*шафран|saffron.*honey.*samovar|samarkand.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_saffron_honey_samovar", prop: "chased_brass_samarkand_samovar" };
  } else if (/(лазур.*плоч|самарканд.*плоч|позлат.*лазур|lapis.*tile|samarkand.*tile|mosaic.*easel)/iu.test(low)) {
    semanticCandidate = { action: "gild_samarkand_lapis_tile", prop: "carved_cedar_tile_mosaic_easel" };
  } else if (/(кайруан.*полилей|полилей.*лебедк|издиг.*полилей|qayrawan.*chandelier|hoist.*chandelier|winch.*stand)/iu.test(low)) {
    semanticCandidate = { action: "hoist_qayrawan_brass_chandelier", prop: "tall_arched_cedar_winch_stand" };
  } else if (/(финик.*палм.*фидан|палм.*фидан|полив.*палм|date.*sapling|palm.*planter)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_date_sapling", prop: "carved_sandstone_palm_planter" };
  } else if (/(армилар|небес.*сфер.*кибл|орехов.*армилар|armillary.*sphere|armillary.*pedestal)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_qibla_armillary_sphere", prop: "turned_walnut_armillary_pedestal" };
  } else if (/(смокин.*сусам|глазир.*смокин|месингов.*поднос.*смокин|fig.*sesame.*tray|glazed.*figs)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_fig_sesame_tray", prop: "inlaid_brass_courtyard_hospitality_stand" };
  } else if (/(кордов.*алабаст|алабастр.*арк|дял.*алабаст|cordoba.*alabaster|alabaster.*arch)/iu.test(low)) {
    semanticCandidate = { action: "carve_cordoba_alabaster_arch", prop: "cordoba_alabaster_carving_easel" };
  } else if (/(карамфил.*чай|портокал.*чай|самовар.*карамфил|clove.*orange.*tea|clove.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_clove_orange_tea_samovar", prop: "inlaid_brass_clove_samovar_stand" };
  } else if (/(багдад.*астролаб|воден.*астролаб|астролаб.*пиедестал|baghdad.*astrolabe|water.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "adjust_baghdad_water_astrolabe", prop: "baghdad_limestone_water_astrolabe_plinth" };
  } else if (/(подвърз.*мусхаф|кожен.*кориц.*мусхаф|злат.*гръб.*мусхаф|bind.*mushaf|cordoba.*mushaf.*spine)/iu.test(low)) {
    semanticCandidate = { action: "bind_cordoba_gold_mushaf_spine", prop: "walnut_cordoba_bookbindery_bench" };
  } else if (/(алабастр.*фенер|михраб.*алабастр|издиг.*алабастр|alabaster.*mihrab|alabaster.*lamp)/iu.test(low)) {
    semanticCandidate = { action: "raise_alabaster_mihrab_lamp", prop: "alabaster_mihrab_hoist_stand" };
  } else if (/(кордов.*халв|табурет.*халв|cordoba.*honey.*halwa|walnut.*halwa.*tabouret)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_cordoba_honey_halwa", prop: "inlaid_walnut_halwa_tabouret" };
  } else if (/(фес.*октаграм|октаграм.*кедр|гравир.*октаграм|fez.*cedar.*octagram|cedar.*octagram)/iu.test(low)) {
    semanticCandidate = { action: "engrave_fez_cedar_octagram", prop: "fez_cedar_octagram_workbench" };
  } else if (/(марокан.*чай|ментов.*шафран.*чай|фес.*чай|fez.*mint.*tea|mint.*saffron.*teapot)/iu.test(low)) {
    semanticCandidate = { action: "pour_fez_mint_saffron_teapot", prop: "fez_brass_mint_tea_table" };
  } else if (/(кайруан.*меридиан|меридиан.*кръг|кайруан.*часовник|qayrawan.*meridian|meridian.*dial)/iu.test(low)) {
    semanticCandidate = { action: "sight_qayrawan_meridian_dial", prop: "qayrawan_limestone_meridian_plinth" };
  } else if (/(магриб.*фолио|магриб.*ръкопис|позлат.*магриб|maghribi.*folio|fez.*lectern)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_fez_maghribi_folio", prop: "fez_walnut_maghribi_lectern" };
  } else if (/(фес.*изумруд.*кандил|издиг.*фес.*кандил|fez.*emerald.*qandil|emerald.*courtyard.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_fez_emerald_courtyard_qandil", prop: "fez_arched_brass_qandil_crane" };
  } else if (/(бадем.*мед.*сфуф|сфуф|топъл.*сфуф|almond.*honey.*sfouf|sfouf.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "serve_warm_almond_honey_sfouf", prop: "fez_inlaid_cedar_sfouf_sofra" };
  } else if (/(кибл.*армиляр|азимут.*кибл|настройва.*кибл.*сфер|qibla.*armillary)/iu.test(low)) {
    semanticCandidate = { action: "align_brass_qibla_armillary", prop: "marble_qibla_armillary_pedestal" };
  } else if (/(дамаск.*ментов.*самовар|меден.*самовар.*мент|запарва.*мент.*самовар|mint.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "steep_damascus_mint_samovar_kettle", prop: "copper_mint_samovar_hearth" };
  } else if (/(изник.*плочк|осмоъгъл.*изник|резбова.*изник|iznik.*octagram)/iu.test(low)) {
    semanticCandidate = { action: "carve_iznik_octagram_tile", prop: "cedar_iznik_tile_workbench" };
  } else if (/(подвърз.*хадис|кодекс.*хадис|орехов.*прес|hadith.*codex)/iu.test(low)) {
    semanticCandidate = { action: "bind_gilded_hadith_codex", prop: "walnut_bookbinding_press_desk" };
  } else if (/(изумруд.*фанус|дворен.*изумруд.*фенер|окач.*изумруд.*фанус|emerald.*fanous)/iu.test(low)) {
    semanticCandidate = { action: "raise_emerald_courtyard_fanous", prop: "stone_emerald_fanous_hook_post" };
  } else if (/(шафран.*фурм|меджул.*шафран|поднос.*шафран|saffron.*dates)/iu.test(low)) {
    semanticCandidate = { action: "present_warm_saffron_dates_sofra", prop: "carved_walnut_saffron_sofra" };
  } else if (/(кордоб.*слънчев|слънчев.*гномон|варовик.*слънчев|cordoba.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_cordoba_brass_sundial", prop: "carved_limestone_sundial_pedestal" };
  } else if (/(портокал.*цвят.*ибрик|дамаск.*ибрик.*вод|orange.*blossom.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_damascus_orange_blossom_ewer", prop: "inlaid_brass_ewer_wash_stand" };
  } else if (/(мукарнас.*звезд|инкруст.*кедър|маркетри.*орех|muqarnas.*inlay)/iu.test(low)) {
    semanticCandidate = { action: "inlay_cedar_muqarnas_star", prop: "walnut_marquetry_joinery_bench" };
  } else if (/(куфич.*свитък|разгъва.*куфич|кедров.*статив.*свитък|kufic.*scroll)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_kufic_scroll_lectern", prop: "tall_cedar_scroll_lectern" };
  } else if (/(кордоб.*кандил|полумесец.*кандил|мрамор.*кандил|cordoba.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_cordoba_crescent_qandil", prop: "arched_marble_qandil_crane" };
  } else if (/(шамфъстък.*халв|сусам.*халв|кедров.*софр.*халв|pistachio.*halwa)/iu.test(low)) {
    semanticCandidate = { action: "serve_warm_pistachio_halwa_sofra", prop: "carved_cedar_pistachio_sofra" };
  } else if (/(фес.*воден.*астролаб|воден.*астролаб|астролаб.*фас|fez.*water.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "tune_fez_brass_water_astrolabe", prop: "carved_cedar_fez_water_astrolabe" };
  } else if (/(алеп.*наров.*шербет|наров.*шербет.*алеп|aleppo.*pomegranate.*sherbet)/iu.test(low)) {
    semanticCandidate = { action: "pour_aleppo_pomegranate_sherbet_urn", prop: "chased_silver_aleppo_sherbet_stand" };
  } else if (/(зелидж.*звезд|резб.*зелидж|фес.*зелидж|fez.*zellige.*star)/iu.test(low)) {
    semanticCandidate = { action: "carve_fez_zellige_star_plaque", prop: "walnut_zellige_mosaic_chisel_bench" };
  } else if (/(магриб.*мусхаф|магриб.*писм|фес.*скриптор|maghribi.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_maghribi_mushaf_desk", prop: "inlaid_cedar_maghribi_rahle_desk" };
  } else if (/(карауин.*фанус|бронз.*фанус.*карауин|осмоъгъл.*фанус|qarawiyyin.*fanous)/iu.test(low)) {
    semanticCandidate = { action: "hoist_qarawiyyin_bronze_fanous", prop: "arched_limestone_qarawiyyin_hoist" };
  } else if (/(бадем.*бриуат|меден.*бриуат|орехов.*софр.*бриуат|almond.*briouat)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_almond_briouat_sofra", prop: "carved_walnut_briouat_sofra" };
  } else if (/(алхамбр.*мукарнас|седеф.*мукарнас|инкруст.*кедър|alhambra.*muqarnas)/iu.test(low)) {
    semanticCandidate = { action: "inlay_alhambra_cedar_muqarnas", prop: "carved_walnut_alhambra_muqarnas_bench" };
  } else if (/(исфахан.*самовар|шафран.*дюл.*чай|дюлев.*чай|isfahan.*quince.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_isfahan_saffron_quince_samovar", prop: "engraved_copper_isfahan_samovar_stand" };
  } else if (/(гранад.*квадрант|кибла.*квадрант|месингов.*квадрант|granada.*quadrant)/iu.test(low)) {
    semanticCandidate = { action: "align_granada_brass_qibla_quadrant", prop: "marble_granada_quadrant_plinth" };
  } else if (/(андалус.*пергамент|андалус.*кодекс|позлат.*пергамент|andalusi.*codex)/iu.test(low)) {
    semanticCandidate = { action: "gild_andalusi_parchment_codex", prop: "inlaid_walnut_andalusi_scriptorium" };
  } else if (/(алхамбр.*кандил|ажур.*кехлибар.*кандил|гранад.*кандил|alhambra.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_alhambra_pierced_amber_qandil", prop: "arched_granada_marble_qandil_hoist" };
  } else if (/(орехов.*макруд|фурмов.*макруд|меден.*макруд|walnut.*maqrud)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_walnut_date_maqrud_sofra", prop: "carved_cedar_maqrud_sofra" };
  } else if (/(гранад.*небесен.*глобус|небесен.*глобус|меридиан.*глобус|granada.*celestial.*globe)/iu.test(low)) {
    semanticCandidate = { action: "tune_granada_brass_celestial_globe", prop: "carved_walnut_granada_globe_stand" };
  } else if (/(роз.*шафран.*чай|меден.*самовар.*исфахан|isfahan.*rose.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_isfahan_rose_saffron_samovar", prop: "chased_copper_isfahan_samovar_stand" };
  } else if (/(мукарнас.*панел|резб.*мукарнас|alhambra.*muqarnas.*plaque)/iu.test(low)) {
    semanticCandidate = { action: "carve_alhambra_muqarnas_plaque", prop: "cedar_alhambra_muqarnas_bench" };
  } else if (/(андалус.*кодекс|гранад.*кодекс|подвърз.*кодекс|andalusi.*codex)/iu.test(low)) {
    semanticCandidate = { action: "bind_granada_andalusi_codex", prop: "walnut_andalusi_bindery_desk" };
  } else if (/(кобалт.*кандил|алхамбр.*кобалт.*кандил|alhambra.*cobalt.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_alhambra_cobalt_qandil", prop: "arched_marble_alhambra_qandil_hoist" };
  } else if (/(смокинов.*макруд|кедров.*софр.*макруд|fig.*pistachio.*maqrud)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_fig_pistachio_maqrud_sofra", prop: "inlaid_cedar_maqrud_hospitality_sofra" };
  } else if (/(самарканд.*секстант|меридиан.*секстант|улуг.*бег.*секстант|samarkand.*sextant)/iu.test(low)) {
    semanticCandidate = { action: "sight_samarkand_sextant_meridian", prop: "marble_samarkand_sextant_arc_stand" };
  } else if (/(каирск.*хибискус|каркаде.*ибрик|cairo.*hibiscus.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_cairo_hibiscus_brass_ewer", prop: "hammered_brass_cairo_hibiscus_stand" };
  } else if (/(бухарск.*плочк|тюркоаз.*звезд.*плочк|bukhara.*turquoise.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_bukhara_turquoise_star_tile", prop: "cedar_bukhara_star_tile_workbench" };
  } else if (/(мамлюк.*мусхаф|каирск.*подвърз|mamluk.*gilded.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "bind_cairo_mamluk_gilded_mushaf", prop: "walnut_mamluk_gilded_bindery_desk" };
  } else if (/(султан.*хасан.*кандил|мамлюк.*кандил|sultan.*hassan.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_sultan_hassan_amber_qandil", prop: "arched_limestone_sultan_hassan_hoist" };
  } else if (/(кайсиев.*софр|самарканд.*софр|сушен.*кайс.*шамфъстък|samarkand.*apricot.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_samarkand_apricot_pistachio_sofra", prop: "carved_cedar_samarkand_apricot_sofra" };
  } else if (/(дамаск.*слънчев.*часовник|омаяд.*слънчев|екваториал.*часовник|damascus.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "align_damascus_umayyad_sundial_arch", prop: "limestone_damascus_sundial_plinth" };
  } else if (/(тамаринд.*шербет|дамаск.*меден.*ибрик|damascus.*tamarind.*pitcher)/iu.test(low)) {
    semanticCandidate = { action: "pour_damascus_tamarind_copper_pitcher", prop: "mother_of_pearl_tamarind_ewer_stand" };
  } else if (/(слонова.*кост.*ракла|кордоб.*ракла|мукарнас.*ракла|cordoba.*ivory.*casket)/iu.test(low)) {
    semanticCandidate = { action: "carve_cordoba_ivory_muqarnas_casket", prop: "inlaid_cordoba_ivory_casket_bench" };
  } else if (/(дамаск.*изумруд.*мусхаф|изумруд.*розета.*мусхаф|damascus.*emerald.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_damascus_emerald_mushaf", prop: "cedar_damascus_emerald_lectern" };
  } else if (/(мескит.*полилей|кордоб.*бронз.*полилей|cordoba.*bronze.*chandelier)/iu.test(low)) {
    semanticCandidate = { action: "hoist_cordoba_mezquita_bronze_chandelier", prop: "striped_cordoba_voussoir_chandelier_hoist" };
  } else if (/(дамаск.*баклав|дамаск.*софр|damascus.*baklava.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_damascus_pistachio_baklava_sofra", prop: "octagonal_damascus_baklava_sofra" };
  } else if (/(мараге.*квадрант|стенен.*квадрант|обсерватор.*квадрант|maragheh.*quadrant)/iu.test(low)) {
    semanticCandidate = { action: "align_maragheh_mural_quadrant_arc", prop: "maragheh_brass_quadrant_plinth" };
  } else if (/(мосул.*ибрик|мосул.*розова.*вода|сребър.*инкруст.*ибрик|mosul.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_mosul_inlaid_rosewater_ewer", prop: "mosul_silver_inlaid_ewer_stand" };
  } else if (/(ал-?кудс.*маслин.*пано|йерусалим.*маслин.*резб|alquds.*olivewood.*panel)/iu.test(low)) {
    semanticCandidate = { action: "carve_alquds_olivewood_arch_panel", prop: "alquds_olivewood_carving_bench" };
  } else if (/(куф.*пергамент|куфическ.*мусхаф|куф.*аналой|kufa.*parchment.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_kufa_parchment_mushaf", prop: "kufa_cedar_parchment_lectern" };
  } else if (/(ал-?кудс.*кандил|йерусалим.*маслин.*кандил|маслинов.*кандил|alquds.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_alquds_olive_oil_qandil", prop: "alquds_sandstone_qandil_winch" };
  } else if (/(ал-?кудс.*каак|йерусалим.*сусам.*каак|заатар.*софр|alquds.*kaak.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_alquds_sesame_kaak_sofra", prop: "alquds_olivewood_kaak_sofra" };
  } else if (/(толед.*астролаб|андалус.*астролаб|месингов.*астролаб|toledo.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_toledo_brass_astrolabe_stand", prop: "toledo_marble_astrolabe_plinth" };
  } else if (/(санаа.*кишр|кишр.*далла|йемен.*далла|sanaa.*qishr.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_sanaa_sidr_qishr_dallah", prop: "sanaa_copper_qishr_brazier_stand" };
  } else if (/(тлемсен.*кедър|тлемсен.*мукарнас|резб.*тлемсен|tlemcen.*muqarnas)/iu.test(low)) {
    semanticCandidate = { action: "carve_tlemcen_cedar_muqarnas_arch", prop: "tlemcen_cedar_zellige_bench" };
  } else if (/(шираз.*мусхаф|шираз.*аналой|розов.*шамс|shiraz.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_shiraz_rose_gold_mushaf", prop: "shiraz_walnut_gilding_lectern" };
  } else if (/(тлемсен.*кандил|бронзов.*тлемсен|тюркоаз.*кандил|tlemcen.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tlemcen_pierced_bronze_qandil", prop: "tlemcen_arch_qandil_winch" };
  } else if (/(санаа.*сидр|йемен.*сидр|сидр.*мед.*фурм|sanaa.*sidr.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_sanaa_sidr_honey_dates_sofra", prop: "sanaa_brass_sidr_sofra" };
  } else if (/(палерм.*астролаб|сицил.*астролаб|месингов.*астролаб|palermo.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_palermo_brass_astrolabe_disc", prop: "palermo_marble_astrolabe_plinth" };
  } else if (/(санаа.*кишр|йемен.*дал+а|подправен.*кишр|sanaa.*qishr.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_sanaa_spiced_qishr_dallah", prop: "sanaa_brass_qishr_dallah_stand" };
  } else if (/(санаа.*камари|йемен.*алабаст.*арк|камария.*витраж|sanaa.*qamariya)/iu.test(low)) {
    semanticCandidate = { action: "carve_sanaa_qamariya_alabaster_arch", prop: "sanaa_qamariya_carving_bench" };
  } else if (/(тимбукт.*мусхаф|санкор.*мусхаф|акаци.*аналой|timbuktu.*sankore.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_timbuktu_sankore_mushaf", prop: "timbuktu_acacia_sankore_lectern" };
  } else if (/(одрин.*кандил|селимие.*кандил|лале.*кандил|edirne.*tulip.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_edirne_selimiye_tulip_qandil", prop: "edirne_marble_qandil_winch" };
  } else if (/(одрин.*халв|бадем.*халв|седеф.*софр|edirne.*halva.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_edirne_almond_halva_sofra", prop: "edirne_mother_of_pearl_sofra" };
  } else if (/(фустат.*астролаб|египет.*астролаб|нилск.*астролаб|fustat.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_fustat_brass_astrolabe_stand", prop: "fustat_brass_astrolabe_plinth" };
  } else if (/(шираз.*ибрик|шираз.*розова.*вода|кристал.*розова.*вода|shiraz.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_shiraz_rosewater_crystal_ewer", prop: "shiraz_copper_rosewater_ewer_stand" };
  } else if (/(кашан.*плоч|кашан.*люстр|златн.*кобалт.*плоч|kashan.*lusterware)/iu.test(low)) {
    semanticCandidate = { action: "inlay_kashan_lusterware_mihrab_tile", prop: "kashan_lusterware_tile_workbench" };
  } else if (/(шираз.*златн.*бордюр|шираз.*мусхаф.*бордюр|shiraz.*gold.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_shiraz_gold_border_mushaf", prop: "shiraz_walnut_illumination_lectern" };
  } else if (/(тлемсен.*кехлибар.*кандил|подковообраз.*кедров.*кандил|tlemcen.*cedar.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tlemcen_cedar_arch_qandil", prop: "tlemcen_horseshoe_arch_qandil_winch" };
  } else if (/(тлемсен.*софр|бадем.*мед.*софр|макрут.*софр|tlemcen.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_tlemcen_almond_honey_sofra", prop: "tlemcen_octagonal_almond_sofra" };
  } else if (/(мерв.*армил|мерв.*сфер|селджук.*армил|merv.*armillary)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_merv_brass_armillary_sphere", prop: "merv_turquoise_armillary_plinth" };
  } else if (/(низва.*кахв|оманск.*дал+а|меден.*кахв.*дал+а|nizwa.*kahwa)/iu.test(low)) {
    semanticCandidate = { action: "pour_nizwa_copper_kahwa_dallah", prop: "nizwa_carved_kahwa_stand" };
  } else if (/(маракеш.*зелидж|кедров.*зелидж|мозаич.*зелидж|marrakech.*zellij)/iu.test(low)) {
    semanticCandidate = { action: "carve_marrakech_cedar_zellij_panel", prop: "marrakech_zellij_artisan_bench" };
  } else if (/(сараев.*мусхаф|гази.*мусхаф|боснен.*мусхаф|sarajevo.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_sarajevo_gazi_mushaf", prop: "sarajevo_walnut_mushaf_lectern" };
  } else if (/(кутуби[йя].*кандил|маракеш.*кандил|шафран.*кандил|koutoubia.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_marrakech_koutoubia_pierced_qandil", prop: "marrakech_koutoubia_qandil_winch" };
  } else if (/(низва.*халв|оманск.*халв|шафран.*халв.*софр|nizwa.*halwa.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_nizwa_saffron_halwa_sofra", prop: "nizwa_octagonal_halwa_sofra" };
  } else if (/(мерв.*армилар|санджар.*армилар|армилар.*сфера|merv.*armillary)/iu.test(low)) {
    semanticCandidate = { action: "align_merv_sanjar_armillary_sphere", prop: "merv_sanjar_armillary_plinth" };
  } else if (/(маскат.*лубан|оман.*тамян|маскат.*далла|muscat.*luban.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_muscat_copper_luban_dallah", prop: "muscat_copper_luban_brazier" };
  } else if (/(халеб.*мукарнас|алепо.*варовик|халеб.*цитадел|aleppo.*muqarnas)/iu.test(low)) {
    semanticCandidate = { action: "carve_aleppo_limestone_muqarnas_arch", prop: "aleppo_limestone_muqarnas_bench" };
  } else if (/(тебриз.*мусхаф|тебриз.*кобалт.*аналой|тебриз.*шамс|tabriz.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_tabriz_cobalt_gold_mushaf", prop: "tabriz_cobalt_gilding_lectern" };
  } else if (/(тебриз.*кандил|кобалтов.*кандил|синя.*джамия.*кандил|tabriz.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tabriz_cobalt_bronze_qandil", prop: "tabriz_cobalt_arch_qandil_winch" };
  } else if (/(маскат.*кахв|оман.*фурм|халас.*фурм|muscat.*kahwa.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_muscat_kahwa_khalas_sofra", prop: "muscat_brass_kahwa_sofra" };
  } else if (/(мерв.*везна|ал-?хазини|хидростат.*везна|merv.*balance)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_merv_hydrostatic_wisdom_scale", prop: "merv_marble_balance_plinth" };
  } else if (/(йезд.*самовар|шафран.*нар.*чай|йезд.*чай|yazd.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_yazd_saffron_pomegranate_samovar", prop: "yazd_terracotta_samovar_stand" };
  } else if (/(бурс.*плоч|йешил.*плоч|шестоъгъл.*изумруд.*плоч|bursa.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_bursa_emerald_hexagonal_tile", prop: "bursa_walnut_tile_workbench" };
  } else if (/(шингет.*мусхаф|сахар.*ръкопис|акаци.*шингет|chinguetti.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_chinguetti_sahara_mushaf", prop: "chinguetti_acacia_manuscript_lectern" };
  } else if (/(йезд.*кандил|бадгир.*кандил|йезд.*тюркоаз|yazd.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_yazd_badgir_turquoise_qandil", prop: "yazd_mudbrick_arch_qandil_winch" };
  } else if (/(шингет.*софр|сахар.*чай|ментов.*чай.*шингет|chinguetti.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_chinguetti_mint_tea_dates_sofra", prop: "chinguetti_brass_sahara_sofra" };
  } else if (/(мардин.*часовник|воден.*часовник|артукид.*часовник|mardin.*clock)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_mardin_artuqid_water_clock", prop: "mardin_limestone_water_clock_plinth" };
  } else if (/(мардин.*далла|мардин.*шафран|кардамон.*далла|mardin.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_mardin_saffron_cardamom_dallah", prop: "mardin_copper_dallah_brazier" };
  } else if (/(хива.*плоч|ичан.*кала|майолик.*хива|khiva.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_khiva_majolica_turquoise_tile", prop: "khiva_carved_elm_tile_workbench" };
  } else if (/(харар.*мусхаф|харар.*ръкопис|акаци.*харар|harar.*manuscript)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_harar_acacia_manuscript", prop: "harar_carved_acacia_lectern" };
  } else if (/(мултан.*кандил|кашигар.*кандил|мултан.*кобалт|multan.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_multan_kashigari_cobalt_qandil", prop: "multan_cobalt_arch_qandil_winch" };
  } else if (/(харар.*софр|харар.*кишр|харар.*фурм|harar.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_harar_spiced_qishr_dates_sofra", prop: "harar_woven_acacia_hospitality_sofra" };
  } else if (/(хива.*слънч|хива.*майолик|ичан.*кала|khiva.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_khiva_majolica_sundial_pillar", prop: "khiva_turquoise_sundial_plinth" };
  } else if (/(лахор.*самовар|лахор.*кахв|могол.*самовар|lahore.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_lahore_brass_kahwa_samovar", prop: "lahore_engraved_samovar_stand" };
  } else if (/(лахор.*мозаик|вазир.*хан|каши.*плоч|lahore.*kashi)/iu.test(low)) {
    semanticCandidate = { action: "inlay_lahore_wazir_kashi_mosaic", prop: "lahore_cedar_kashi_workbench" };
  } else if (/(тарим.*мусхаф|хадрам.*ръкопис|тарим.*аналой|tarim.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_tarim_hadrami_mushaf", prop: "tarim_whitewashed_ilb_lectern" };
  } else if (/(севил.*кандил|хиралд.*кандил|севил.*арк|seville.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_seville_giralda_bronze_qandil", prop: "seville_horseshoe_arch_qandil_winch" };
  } else if (/(тарим.*софр|хадрам.*мед|тарим.*сидр|tarim.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_tarim_sidr_honey_dates_sofra", prop: "tarim_woven_palm_brass_sofra" };
  } else if (/(рей.*секстант|худжанд|меридиан.*секстант|rayy.*sextant)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_rayy_khujandi_mural_sextant", prop: "rayy_marble_sextant_arc_plinth" };
  } else if (/(сивас.*самовар|липов.*чай|сивас.*мед|sivas.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_sivas_copper_linden_samovar", prop: "sivas_hammered_copper_samovar_stand" };
  } else if (/(сивас.*плоч|гьок.*медресе|селджук.*плоч|sivas.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_sivas_gok_medrese_turquoise_tile", prop: "sivas_carved_walnut_tile_workbench" };
  } else if (/(забид.*мусхаф|ашаир.*ръкопис|забид.*аналой|zabid.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_zabid_ashair_mushaf", prop: "zabid_carved_tamarisk_lectern" };
  } else if (/(занзибар.*кандил|корал.*кандил|занзибар.*арк|zanzibar.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_zanzibar_coral_arch_qandil", prop: "zanzibar_coral_arch_qandil_winch" };
  } else if (/(забид.*софр|забид.*кахв|забид.*фурм|zabid.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_zabid_spiced_qahwa_dates_sofra", prop: "zabid_woven_palm_copper_sofra" };
  } else if (/(сивас.*слънч|сивас.*часовник|селджук.*меридиан|sivas.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_sivas_seljuk_meridian_sundial", prop: "sivas_limestone_seljuk_sundial_plinth" };
  } else if (/(кашгар.*самовар|кашгар.*чай|нефрит.*самовар|kashgar.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_kashgar_jade_cardamom_samovar", prop: "kashgar_copper_carved_samovar_stand" };
  } else if (/(ламу.*резб|ламу.*тик|корал.*праг|lamu.*lintel)/iu.test(low)) {
    semanticCandidate = { action: "carve_lamu_coral_teak_lintel", prop: "lamu_carved_teak_coral_workbench" };
  } else if (/(гардая.*мусхаф|гардая.*ръкопис|мзаб.*ръкопис|ghardaia.*manuscript)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_ghardaia_oasis_manuscript", prop: "ghardaia_palmwood_mzab_lectern" };
  } else if (/(сивас.*кандил|сивас.*тюркоаз|sivas.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_sivas_gok_medrese_qandil", prop: "sivas_turquoise_arch_qandil_winch" };
  } else if (/(ламу.*софр|ламу.*кахав|ламу.*карамфил|lamu.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_lamu_clove_kahawa_dates_sofra", prop: "lamu_woven_teak_hospitality_sofra" };
  } else if (/(самара.*азимут|малвия.*часов|самара.*обсерват|samarra.*azimuth)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_samarra_malwiya_azimuth_dial", prop: "samarra_alabaster_azimuth_plinth" };
  } else if (/(амася.*самовар|амася.*чай|градински.*чай.*амася|amasya.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_amasya_tin_copper_sage_samovar", prop: "amasya_carved_walnut_samovar_stand" };
  } else if (/(балх.*плоч|лазурит.*осмоъгъл|хорасан.*плоч|balkh.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_balkh_lapis_octagon_tile", prop: "balkh_carved_cedar_mosaic_bench" };
  } else if (/(балх.*мусхаф|куфич.*ръкопис.*балх|балх.*аналой|balkh.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_balkh_kufic_mushaf", prop: "balkh_inlaid_walnut_lectern" };
  } else if (/(килуа.*кандил|хусуни.*кандил|корал.*купол.*килуа|kilwa.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_kilwa_coral_dome_qandil", prop: "kilwa_coral_stone_qandil_winch" };
  } else if (/(килуа.*софр|килуа.*кахв|карамфил.*кахв.*килуа|kilwa.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_kilwa_spiced_clove_qahwa_sofra", prop: "kilwa_woven_raffia_brass_sofra" };
  } else if (/(казвин.*меридиан|казвин.*пръстен|казвин.*обсерват|qazvin.*meridian)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_qazvin_celestial_meridian_ring", prop: "qazvin_lapis_marble_meridian_plinth" };
  } else if (/(мостар.*ибрик|мостар.*чай|липов.*чай.*мостар|mostar.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_mostar_hammered_copper_linden_ibrik", prop: "mostar_carved_walnut_copper_tray_stand" };
  } else if (/(тунис.*плоч|зайтуна.*звезд|тунис.*зелидж|tunis.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tunis_zaytuna_cobalt_star_tile", prop: "tunis_carved_olivewood_zellige_bench" };
  } else if (/(гадамес.*мусхаф|гадамес.*пергамент|гадамес.*аналой|ghadames.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_ghadames_oasis_parchment_mushaf", prop: "ghadames_palm_cedar_scriptorium_lectern" };
  } else if (/(тунис.*кандил|зайтуна.*кандил|двор.*кандил.*тунис|tunis.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tunis_zaytuna_courtyard_qandil", prop: "tunis_zaytuna_limestone_qandil_winch" };
  } else if (/(мостар.*софр|мостар.*баклав|мостар.*гост|mostar.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_mostar_walnut_baklava_tea_sofra", prop: "mostar_engraved_copper_walnut_sofra" };
  } else if (/(балх.*астролаб|балх.*лапис|балх.*меридиан|balkh.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_balkh_lapis_meridian_astrolabe", prop: "balkh_lapis_limestone_astrolabe_plinth" };
  } else if (/(амасия.*самовар|амасия.*чай|амасия.*мента|amasya.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_amasya_copper_mint_samovar", prop: "amasya_hammered_copper_samovar_stand" };
  } else if (/(мекнес.*зелидж|мекнес.*мозаик|мекнес.*арк|meknes.*zellij)/iu.test(low)) {
    semanticCandidate = { action: "inlay_meknes_emerald_zellij_arch", prop: "meknes_cedar_zellij_artisan_bench" };
  } else if (/(кано.*мусхаф|кано.*ръкопис|кано.*индиг|kano.*manuscript)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_kano_indigo_manuscript", prop: "kano_acacia_sahel_lectern" };
  } else if (/(мекнес.*кандил|баб.*мансур.*кандил|meknes.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_meknes_bab_mansour_qandil", prop: "meknes_emerald_arch_qandil_winch" };
  } else if (/(кано.*софр|кано.*джинджиф|кано.*фурм|kano.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_kano_ginger_dates_sofra", prop: "kano_woven_acacia_hospitality_sofra" };
  } else if (/(дивриги.*часов|дивриги.*пясъч|дивриги.*слънч|divrigi.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_divrigi_carved_sandstone_sundial", prop: "divrigi_carved_sandstone_sundial_plinth" };
  } else if (/(шибам.*далла|шибам.*кишр.*чай|шибам.*налив|shibam.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_shibam_earthen_spiced_qishr_dallah", prop: "shibam_lime_plaster_qishr_dallah_stand" };
  } else if (/(джерб.*плоч|джерб.*тюркоаз|джерб.*арк|djerba.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_djerba_turquoise_courtyard_arch_tile", prop: "djerba_whitewashed_turquoise_tile_bench" };
  } else if (/(джерб.*мусхаф|джерб.*ръкопис|джерб.*аналой|djerba.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_djerba_whitewashed_mushaf_lectern", prop: "djerba_olivewood_courtyard_lectern" };
  } else if (/(наблус.*кандил|маслинов.*кандил.*наблус|nablus.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_nablus_olive_glass_sanctuary_qandil", prop: "nablus_limestone_olive_qandil_winch" };
  } else if (/(шибам.*софр|шибам.*фурм|шибам.*мед|shibam.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_shibam_date_honey_qishr_sofra", prop: "shibam_tamarisk_date_honey_sofra" };
  } else if (/(газни.*астролаб|газни.*мрамор|газни.*меридиан|ghazni.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_ghazni_marble_celestial_astrolabe", prop: "ghazni_carved_marble_astrolabe_plinth" };
  } else if (/(дирия.*дала|дирия.*кафе|дирия.*кардамон|diriyah.*dallah)/iu.test(low)) {
    semanticCandidate = { action: "pour_diriyah_brass_cardamom_dallah", prop: "diriyah_najdi_brass_dallah_stand" };
  } else if (/(тетуан.*зелидж|тетуан.*мозаик|тетуан.*плоч|tetouan.*zellij)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tetouan_turquoise_zellij_panel", prop: "tetouan_carved_cedar_zellij_bench" };
  } else if (/(сохар.*мусхаф|сохар.*ръкопис|сохар.*аналой|sohar.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_sohar_frankincense_mushaf", prop: "sohar_teak_maritime_lectern" };
  } else if (/(тетуан.*кандил|тетуан.*фенер|андалус.*кандил.*тетуан|tetouan.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tetouan_andalusian_qandil", prop: "tetouan_turquoise_arch_qandil_winch" };
  } else if (/(сохар.*софр|сохар.*халв|сохар.*кахв|sohar.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_sohar_halwa_kahwa_sofra", prop: "sohar_woven_palm_brass_sofra" };
  } else if (/(ерзурум.*квадрант|ерзурум.*базалт|ерзурум.*слънч|erzurum.*quadrant)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_erzurum_basalt_solar_quadrant", prop: "erzurum_carved_basalt_quadrant_plinth" };
  } else if (/(керман.*самовар|керман.*шафран|керман.*мед|kerman.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_kerman_copper_saffron_samovar", prop: "kerman_hammered_copper_samovar_stand" };
  } else if (/(керман.*плоч|керман.*канат|керман.*тюркоаз|kerman.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_kerman_turquoise_qanat_tile", prop: "kerman_glazed_turquoise_tile_bench" };
  } else if (/(сфакс.*мусхаф|сфакс.*ръкопис|сфакс.*аналой|sfax.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_sfax_olivewood_mushaf", prop: "sfax_carved_olivewood_lectern" };
  } else if (/(сфакс.*кандил|сфакс.*фенер|аглабид.*кандил|sfax.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_sfax_aghlabid_courtyard_qandil", prop: "sfax_limestone_arch_qandil_winch" };
  } else if (/(призрен.*софр|призрен.*халв|призрен.*филигран|prizren.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_prizren_filigree_halva_sofra", prop: "prizren_walnut_filigree_sofra" };
  } else if (/(бидар.*астролаб|бидри.*астролаб|бидар.*сребър|bidar.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_bidar_silver_bidri_astrolabe", prop: "bidar_inlaid_silver_astrolabe_plinth" };
  } else if (/(сринагар.*самовар|кашмир.*самовар|сринагар.*кахв|srinagar.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_srinagar_copper_kahwa_samovar", prop: "srinagar_carved_walnut_samovar_stand" };
  } else if (/(шеки.*шебеке|шеки.*витраж|шеки.*решетк|sheki.*shebeke)/iu.test(low)) {
    semanticCandidate = { action: "inlay_sheki_stained_shebeke_lattice", prop: "sheki_carved_walnut_shebeke_bench" };
  } else if (/(дербент.*мусхаф|дербент.*ръкопис|дербент.*аналой|derbent.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_derbent_caspian_mushaf", prop: "derbent_limestone_walnut_lectern" };
  } else if (/(шеки.*кандил|шеки.*фенер|витраж.*кандил.*шеки|sheki.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_sheki_jewel_sanctuary_qandil", prop: "sheki_stained_arch_qandil_winch" };
  } else if (/(сринагар.*софр|сринагар.*орех|кашмир.*софр|srinagar.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_srinagar_walnut_kahwa_sofra", prop: "srinagar_engraved_copper_kahwa_sofra" };
  } else if (/(диярбакър.*часов|диярбакър.*базалт|диярбакър.*аблак|diyarbakir.*dial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_diyarbakir_basalt_solar_dial", prop: "diyarbakir_basalt_solar_dial_plinth" };
  } else if (/(берат.*ибрик|берат.*меден|берат.*кахв|berat.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_berat_copper_ibrik_kahwa", prop: "berat_carved_walnut_ibrik_stand" };
  } else if (/(тхата.*каши|тхата.*кобалт|тхата.*звезд|thatta.*kashi)/iu.test(low)) {
    semanticCandidate = { action: "inlay_thatta_cobalt_kashi_star", prop: "thatta_sandstone_kashi_bench" };
  } else if (/(агадез.*мусхаф|агадез.*сахел|агадез.*аналой|agadez.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_agadez_sahel_mushaf", prop: "agadez_acacia_mushaf_lectern" };
  } else if (/(тхата.*кандил|тхата.*фенер|кобалт.*кандил.*тхата|thatta.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_thatta_kashi_sanctuary_qandil", prop: "thatta_kashi_arch_qandil_winch" };
  } else if (/(берат.*софр|берат.*смокин|берат.*орех|berat.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_berat_walnut_fig_sofra", prop: "berat_copper_fig_sofra" };
  } else if (/(кайсери.*астролаб|кайсери.*туфа|кайсери.*слънч|kayseri.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_kayseri_tufa_solar_astrolabe", prop: "kayseri_tufa_solar_astrolabe_plinth" };
  } else if (/(травник.*джезв|травник.*меден|травник.*кахв|travnik.*djezva)/iu.test(low)) {
    semanticCandidate = { action: "pour_travnik_copper_djezva_kahwa", prop: "travnik_carved_walnut_djezva_stand" };
  } else if (/(кайсери.*плоч|кайсери.*тюркоаз|кайсери.*селджук|kayseri.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_kayseri_turquoise_seljuk_tile", prop: "kayseri_seljuk_turquoise_tile_bench" };
  } else if (/(сус.*мусхаф|рибат.*мусхаф|сус.*аналой|sousse.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_sousse_ribat_mushaf", prop: "sousse_olivewood_mushaf_lectern" };
  } else if (/(биджапур.*кандил|биджапур.*купол|биджапур.*базалт|bijapur.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_bijapur_basalt_dome_qandil", prop: "bijapur_basalt_arch_qandil_winch" };
  } else if (/(травник.*софр|травник.*баклав|травник.*орех|travnik.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_travnik_walnut_baklava_sofra", prop: "travnik_walnut_baklava_sofra" };
  } else if (/(туркестан.*астролаб|туркестан.*тимурид|туркестан.*тюркоаз|turkistan.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_turkistan_timurid_astrolabe", prop: "turkistan_turquoise_astrolabe_plinth" };
  } else if (/(казан.*самовар|казан.*чай|казан.*сребър|kazan.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_kazan_silver_samovar_tea", prop: "kazan_carved_birch_samovar_stand" };
  } else if (/(голконда.*звезд|голконда.*изумруд|голконда.*плоч|golconda.*star)/iu.test(low)) {
    semanticCandidate = { action: "inlay_golconda_emerald_star_tile", prop: "golconda_granite_inlay_bench" };
  } else if (/(джене.*мусхаф|джене.*торон|джене.*аналой|djenne.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_djenne_toron_mushaf", prop: "djenne_adobe_cedar_mushaf_lectern" };
  } else if (/(голконда.*кандил|голконда.*фенер|декан.*кандил|golconda.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_golconda_deccan_sanctuary_qandil", prop: "golconda_granite_arch_qandil_winch" };
  } else if (/(казан.*софр|казан.*мед|казан.*чак|kazan.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_kazan_honey_walnut_sofra", prop: "kazan_silver_honey_sofra" };
  } else if (/(баку.*астролаб|ширваншах.*астролаб|баку.*каспий|baku.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_baku_shirvanshah_astrolabe", prop: "baku_limestone_astrolabe_plinth" };
  } else if (/(баку.*самовар|абшерон.*чай|баку.*шафран.*чай|baku.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_baku_absheron_saffron_samovar", prop: "baku_engraved_copper_samovar_stand" };
  } else if (/(ташкент.*звезд|ташкент.*плоч|хазрати.*плоч|tashkent.*star)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tashkent_hazrati_star_tile", prop: "tashkent_turquoise_inlay_bench" };
  } else if (/(ташкент.*мусхаф|хазрати.*мусхаф|ташкент.*аналой|tashkent.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_tashkent_hazrati_mushaf", prop: "tashkent_carved_walnut_mushaf_lectern" };
  } else if (/(момбас.*кандил|момбас.*корал|суахили.*кандил|mombasa.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_mombasa_coral_sanctuary_qandil", prop: "mombasa_coral_arch_qandil_winch" };
  } else if (/(баку.*софр|баку.*пахлав|баку.*армуд|baku.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_baku_saffron_pakhlava_sofra", prop: "baku_copper_pakhlava_sofra" };
  } else if (/(нахчиван.*астролаб|нахчиван.*тюркоаз|момине.*астролаб|nakhchivan.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_nakhchivan_glazed_astrolabe", prop: "nakhchivan_turquoise_astrolabe_plinth" };
  } else if (/(газиантеп.*кахв|газиантеп.*меден|газиантеп.*джезв|gaziantep.*kahwa)/iu.test(low)) {
    semanticCandidate = { action: "pour_gaziantep_copper_kahwa", prop: "gaziantep_carved_walnut_kahwa_stand" };
  } else if (/(нахчиван.*тухл|нахчиван.*плоч|нахчиван.*звезд|nakhchivan.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_nakhchivan_turquoise_brick_tile", prop: "nakhchivan_terracotta_inlay_bench" };
  } else if (/(монастир.*мусхаф|монастир.*рибат|монастир.*аналой|monastir.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_monastir_ribat_mushaf", prop: "monastir_limestone_cedar_mushaf_lectern" };
  } else if (/(таза.*кандил|таза.*бронз|таза.*полилей|taza.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_taza_bronze_sanctuary_qandil", prop: "taza_cedar_arch_qandil_winch" };
  } else if (/(газиантеп.*софр|газиантеп.*баклав|газиантеп.*шамфъстък|gaziantep.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_gaziantep_pistachio_baklava_sofra", prop: "gaziantep_copper_pistachio_sofra" };
  } else if (/(шахрисабз.*астролаб|ак.*сарай.*астролаб|шахрисабз.*майолик|shakhrisabz.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_shakhrisabz_majolica_astrolabe", prop: "shakhrisabz_majolica_astrolabe_plinth" };
  } else if (/(сафранболу.*джезв|сафранболу.*кахв|сафранболу.*меден|safranbolu.*cezve)/iu.test(low)) {
    semanticCandidate = { action: "pour_safranbolu_copper_cezve_kahwa", prop: "safranbolu_carved_walnut_cezve_stand" };
  } else if (/(есауир.*звезд|есауир.*туя|есауир.*маркет|essaouira.*star)/iu.test(low)) {
    semanticCandidate = { action: "inlay_essaouira_thuya_star_panel", prop: "essaouira_thuya_marquetry_bench" };
  } else if (/(джед.*мусхаф|джед.*рошан|джед.*аналой|jeddah.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_jeddah_roshan_mushaf", prop: "jeddah_coral_teak_mushaf_lectern" };
  } else if (/(есауир.*кандил|есауир.*фенер|атлант.*кандил|essaouira.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_essaouira_atlantic_sanctuary_qandil", prop: "essaouira_sandstone_arch_qandil_winch" };
  } else if (/(сафранболу.*софр|сафранболу.*локум|сафранболу.*шафран|safranbolu.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_safranbolu_saffron_lokum_sofra", prop: "safranbolu_copper_lokum_sofra" };
  } else if (/(пловдив.*слънчев|джумая.*слънчев|пловдив.*часовник|plovdiv.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_plovdiv_dzhumaya_sundial", prop: "plovdiv_limestone_sundial_plinth" };
  } else if (/(рабат.*самовар|рабат.*чай|рабат.*мента|rabat.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_rabat_cedar_mint_samovar", prop: "rabat_engraved_brass_mint_samovar" };
  } else if (/(лакнау.*звезд|лакнау.*плоч|имамбара.*мрамор|lucknow.*star)/iu.test(low)) {
    semanticCandidate = { action: "inlay_lucknow_imambara_star_tile", prop: "lucknow_marble_inlay_bench" };
  } else if (/(рабат.*мусхаф|хасан.*мусхаф|рабат.*кедър|rabat.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_rabat_hassan_mushaf", prop: "rabat_carved_cedar_mushaf_lectern" };
  } else if (/(малака.*кандил|малака.*тик|малайск.*кандил|malacca.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_malacca_teak_sanctuary_qandil", prop: "malacca_carved_teak_qandil_winch" };
  } else if (/(пловдив.*софр|пловдив.*баклав|пловдив.*орех|plovdiv.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_plovdiv_walnut_baklava_sofra", prop: "plovdiv_copper_baklava_sofra" };
  } else if (/(ардабил.*астролаб|ардабил.*кобалт|сефевид.*астролаб|ardabil.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_ardabil_cobalt_astrolabe", prop: "ardabil_cobalt_astrolabe_plinth" };
  } else if (/(охрид.*кахв|охрид.*шафран|охрид.*джезв|ohrid.*kahwa)/iu.test(low)) {
    semanticCandidate = { action: "pour_ohrid_saffron_kahwa", prop: "ohrid_carved_timber_kahwa_stand" };
  } else if (/(ахмадабад.*джали|ахмадабад.*решет|ахмадабад.*камък|ahmadabad.*jali)/iu.test(low)) {
    semanticCandidate = { action: "carve_ahmadabad_sandstone_jali", prop: "ahmadabad_sandstone_jali_bench" };
  } else if (/(беджая.*мусхаф|беджая.*рибат|беджая.*аналой|bejaia.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_bejaia_ribat_mushaf", prop: "bejaia_cedar_arch_mushaf_lectern" };
  } else if (/(ахмадабад.*кандил|ахмадабад.*бронз|ахмадабад.*полилей|ahmadabad.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_ahmadabad_brass_sanctuary_qandil", prop: "ahmadabad_jali_arch_qandil_winch" };
  } else if (/(охрид.*софр|охрид.*локум|охрид.*поднос|ohrid.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_ohrid_saffron_lokum_sofra", prop: "ohrid_copper_lokum_sofra" };
  } else if (/(алула.*астролаб|ал-ула.*астролаб|алула.*пясъч|alula.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_alula_sandstone_astrolabe", prop: "alula_sandstone_astrolabe_plinth" };
  } else if (/(скопие.*ибрик|мустафа.*ибрик|скопие.*кахв|skopje.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_skopje_mustafa_copper_ibrik", prop: "skopje_mustafa_copper_ibrik_stand" };
  } else if (/(занджан.*звезд|солтание.*звезд|занджан.*моза|zanjan.*star)/iu.test(low)) {
    semanticCandidate = { action: "inlay_zanjan_soltaniyeh_star_panel", prop: "zanjan_soltaniyeh_star_bench" };
  } else if (/(занджан.*мусхаф|солтание.*мусхаф|занджан.*аналой|zanjan.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_zanjan_lapis_mushaf", prop: "zanjan_lapis_mushaf_lectern" };
  } else if (/(турпан.*кандил|турпан.*фенер|емин.*кандил|turpan.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_turpan_emin_sanctuary_qandil", prop: "turpan_emin_brick_qandil_winch" };
  } else if (/(скопие.*софр|мустафа.*халв|скопие.*халв|skopje.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_skopje_walnut_halva_sofra", prop: "skopje_walnut_halva_sofra" };
  } else if (/(разград.*слънчев|ибрахим.*слънчев|разград.*часовник|razgrad.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_razgrad_ibrahim_sundial", prop: "razgrad_travertine_sundial_plinth" };
  } else if (/(шефшауен.*самовар|шефшауен.*чай|шефшауен.*мента|chefchaouen.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_chefchaouen_indigo_mint_samovar", prop: "chefchaouen_cobalt_mint_samovar" };
  } else if (/(ахмедабад.*звезд|ахмедабад.*решетк|джали.*звезд|ahmedabad.*jaali)/iu.test(low)) {
    semanticCandidate = { action: "inlay_ahmedabad_jaali_star_tile", prop: "ahmedabad_sandstone_jaali_bench" };
  } else if (/(шефшауен.*мусхаф|шефшауен.*кедър|риф.*мусхаф|chefchaouen.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_chefchaouen_cedar_mushaf", prop: "chefchaouen_rif_cedar_mushaf_lectern" };
  } else if (/(ачех.*кандил|ачех.*камфор|суматра.*кандил|aceh.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_aceh_camphor_sanctuary_qandil", prop: "aceh_carved_camphor_qandil_winch" };
  } else if (/(разград.*софр|разград.*халв|разград.*орех|razgrad.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_razgrad_walnut_halva_sofra", prop: "razgrad_copper_halva_sofra" };
  } else if (/(гяндж.*астролаб|гяндж.*тюркоаз|гяндж.*тухл|ganja.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_ganja_turquoise_astrolabe", prop: "ganja_turquoise_astrolabe_plinth" };
  } else if (/(шкодр.*кахв|шкодр.*джезв|шкодр.*кардамон|shkodra.*kahwa)/iu.test(low)) {
    semanticCandidate = { action: "pour_shkodra_copper_cezve_kahwa", prop: "shkodra_carved_walnut_kahwa_stand" };
  } else if (/(кютахи.*плоч|кютахи.*звезд|кютахи.*мозаик|kutahya.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_kutahya_cobalt_star_tile", prop: "kutahya_glazed_tile_bench" };
  } else if (/(бруне.*мусхаф|бруне.*даруссалам|бруне.*аналой|brunei.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_brunei_darussalam_mushaf", prop: "brunei_carved_merbau_mushaf_lectern" };
  } else if (/(кютахи.*кандил|кютахи.*керами|кютахи.*полилей|kutahya.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_kutahya_ceramic_sanctuary_qandil", prop: "kutahya_cobalt_arch_qandil_winch" };
  } else if (/(шкодр.*софр|шкодр.*локум|шкодр.*поднос|shkodra.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_shkodra_walnut_lokum_sofra", prop: "shkodra_hammered_copper_lokum_sofra" };
  } else if (/(наин.*астролаб|наин.*гипс|наин.*слънч|nain.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_nain_stucco_astrolabe", prop: "nain_stucco_astrolabe_plinth" };
  } else if (/(битоля.*ибрик|исхак.*ибрик|битоля.*кахв|bitola.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_bitola_ishak_copper_ibrik", prop: "bitola_ishak_copper_ibrik_stand" };
  } else if (/(кастамону.*орех|махмут.*дърв|кастамону.*резб|kastamonu.*walnut)/iu.test(low)) {
    semanticCandidate = { action: "carve_kastamonu_mahmut_walnut_panel", prop: "kastamonu_mahmut_walnut_bench" };
  } else if (/(кастамону.*мусхаф|махмут.*мусхаф|кастамону.*аналой|kastamonu.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_kastamonu_gold_mushaf", prop: "kastamonu_gold_mushaf_lectern" };
  } else if (/(джаунпур.*кандил|атала.*кандил|джаунпур.*фенер|jaunpur.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_jaunpur_atala_sanctuary_qandil", prop: "jaunpur_atala_stone_qandil_winch" };
  } else if (/(битоля.*софр|исхак.*халв|битоля.*халв|bitola.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_bitola_sesame_halva_sofra", prop: "bitola_sesame_halva_sofra" };
  } else if (/(шумен.*слънчев|томбул.*слънчев|шумен.*часовник|shumen.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_shumen_tombul_sundial", prop: "shumen_tombul_limestone_sundial_plinth" };
  } else if (/(уалата.*чай|уалата.*чайник|сахар.*чай.*мента|oualata.*tea)/iu.test(low)) {
    semanticCandidate = { action: "pour_oualata_saharan_mint_teapot", prop: "oualata_engraved_silver_teapot_stand" };
  } else if (/(хамадан.*звезд|алавиян.*стук|хамадан.*пано|hamadan.*stucco)/iu.test(low)) {
    semanticCandidate = { action: "inlay_hamadan_alaviyan_stucco_panel", prop: "hamadan_alaviyan_stucco_bench" };
  } else if (/(уалата.*мусхаф|уалата.*ръкопис|акац.*мусхаф|oualata.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_oualata_sahara_mushaf", prop: "oualata_acacia_mushaf_lectern" };
  } else if (/(триполи.*кандил|мансури.*кандил|триполи.*фенер|tripoli.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tripoli_mansouri_sanctuary_qandil", prop: "tripoli_mansouri_qandil_winch" };
  } else if (/(шумен.*софр|шумен.*баклав|томбул.*баклав|shumen.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_shumen_walnut_baklava_sofra", prop: "shumen_copper_baklava_sofra" };
  } else if (/(хама.*астролаб|хама.*аблак|хама.*варов|hama.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_hama_ablaq_astrolabe", prop: "hama_ablaq_astrolabe_plinth" };
  } else if (/(видин.*ибрик|видин.*кахв|дунав.*ибрик|vidin.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_vidin_danube_copper_ibrik", prop: "vidin_carved_walnut_ibrik_stand" };
  } else if (/(триполи.*плоч|мансури.*звезд|триполи.*звезд|tripoli.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tripoli_mansouri_star_tile", prop: "tripoli_mansouri_limestone_bench" };
  } else if (/(видин.*мусхаф|пазвантогл.*мусхаф|видин.*библиотек|vidin.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_vidin_library_mushaf", prop: "vidin_pazvantoglu_mushaf_lectern" };
  } else if (/(сиан.*кандил|сиан.*селадон|сиан.*кедър|xian.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_xian_celadon_sanctuary_qandil", prop: "xian_carved_cedar_qandil_winch" };
  } else if (/(видин.*софр|видин.*баклав|видин.*орех|vidin.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_vidin_walnut_baklava_sofra", prop: "vidin_hammered_copper_baklava_sofra" };
  } else if (/(силистр.*слънчев|силистр.*часовник|дунав.*слънчев|silistra.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_silistra_danube_sundial", prop: "silistra_danube_limestone_sundial_plinth" };
  } else if (/(токат.*ибрик|токат.*кахв|токат.*медн|tokat.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_tokat_copper_kahwa_ibrik", prop: "tokat_hammered_copper_ibrik_stand" };
  } else if (/(токат.*звезд|гьок.*мозаик|tokat.*turquoise.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tokat_gok_turquoise_tile", prop: "tokat_turquoise_tile_bench" };
  } else if (/(токат.*плоч|гьок.*медрес|токат.*тюркоаз|tokat.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tokat_gok_medrese_tile", prop: "tokat_gok_turquoise_tile_bench" };
  } else if (/(семнан.*мусхаф|семнан.*ръкопис|семнан.*аналой|semnan.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_semnan_jameh_mushaf", prop: "semnan_walnut_mushaf_lectern" };
  } else if (/(махдия.*кандил|махдия.*фенер|махдия.*сапфир|mahdia.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_mahdia_sanctuary_qandil", prop: "mahdia_sandstone_qandil_winch" };
  } else if (/(силистр.*софр|силистр.*халв|силистр.*орех|silistra.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_silistra_walnut_halva_sofra", prop: "silistra_copper_halva_sofra" };
  } else if (/(заварех.*астролаб|заварех.*гипс|заварех.*слънч|zavareh.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_zavareh_stucco_astrolabe", prop: "zavareh_stucco_astrolabe_plinth" };
  } else if (/(тетов.*ибрик|шарен.*ибрик|тетов.*кахв|tetovo.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_tetovo_painted_copper_ibrik", prop: "tetovo_painted_walnut_ibrik_stand" };
  } else if (/(токат.*мусхаф|токат.*аналой|токат.*ръкопис|tokat.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_tokat_gold_mushaf", prop: "tokat_carved_walnut_mushaf_lectern" };
  } else if (/(манду.*кандил|малва.*кандил|манду.*фенер|mandu.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_mandu_sandstone_sanctuary_qandil", prop: "mandu_sandstone_arch_qandil_winch" };
  } else if (/(тетов.*софр|тетов.*баклав|тетов.*орех|tetovo.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_tetovo_walnut_baklava_sofra", prop: "tetovo_copper_baklava_sofra" };
  } else if (/(русе.*слънчев|русе.*часовник|русенск.*слънчев|ruse.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_ruse_danube_sundial", prop: "ruse_danube_sandstone_sundial_plinth" };
  } else if (/(синоп.*ибрик|синоп.*кахв|перване.*ибрик|sinop.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_sinop_pervane_copper_ibrik", prop: "sinop_pervane_copper_ibrik_stand" };
  } else if (/(синоп.*плоч|алаедин.*плоч|синоп.*тюркоаз|sinop.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_sinop_alaeddin_tile", prop: "sinop_alaeddin_turquoise_tile_bench" };
  } else if (/(термез.*мусхаф|термез.*хадис|термез.*ръкопис|termez.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_termez_hadith_mushaf", prop: "termez_walnut_mushaf_lectern" };
  } else if (/(тарудант.*кандил|тарудант.*фенер|тарудант.*охр|taroudant.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_taroudant_sanctuary_qandil", prop: "taroudant_ochre_qandil_winch" };
  } else if (/(русе.*софр|русе.*баклав|русе.*лешник|ruse.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_ruse_hazelnut_baklava_sofra", prop: "ruse_copper_baklava_sofra" };
  } else if (/(булгар.*астролаб|волжск.*астролаб|булгар.*варов|bulgar.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_bulgar_limestone_astrolabe", prop: "bulgar_limestone_astrolabe_plinth" };
  } else if (/(самоков.*ибрик|байракли.*ибрик|самоков.*кахв|samokov.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_samokov_bayrakli_copper_ibrik", prop: "samokov_bayrakli_walnut_ibrik_stand" };
  } else if (/(бахчисарай.*плоч|бахчисарай.*нефрит|бахчисарай.*мозаик|bakhchisarai.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_bakhchisarai_jade_star_tile", prop: "bakhchisarai_jade_tile_bench" };
  } else if (/(бахчисарай.*мусхаф|бахчисарай.*аналой|бахчисарай.*ръкопис|bakhchisarai.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_bakhchisarai_gold_mushaf", prop: "bakhchisarai_walnut_mushaf_lectern" };
  } else if (/(гулбарг.*кандил|гулбарг.*свод|гулбарг.*фенер|gulbarga.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_gulbarga_vault_sanctuary_qandil", prop: "gulbarga_sandstone_qandil_winch" };
  } else if (/(самоков.*софр|самоков.*халв|байракли.*халв|samokov.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_samokov_walnut_halva_sofra", prop: "samokov_hammered_copper_halva_sofra" };
  } else if (/(кюстендил.*слънчев|кюстендил.*часовник|фатих.*слънчев|kyustendil.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_kyustendil_fatih_sundial", prop: "kyustendil_fatih_sandstone_sundial_plinth" };
  } else if (/(урфа.*ибрик|урфа.*мъра|балъклъгьол.*ибрик|urfa.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_urfa_balikli_copper_ibrik", prop: "urfa_balikli_copper_ibrik_stand" };
  } else if (/(урфа.*плоч|урфа.*варовик|урфа.*тюркоаз|urfa.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_urfa_limestone_tile", prop: "urfa_limestone_turquoise_tile_bench" };
  } else if (/(ош.*мусхаф|ош.*хадис|ферган.*мусхаф|osh.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_osh_fergana_mushaf", prop: "osh_apricotwood_mushaf_lectern" };
  } else if (/(тозьор.*кандил|тозьор.*фенер|тозьор.*оазис|tozeur.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_tozeur_oasis_qandil", prop: "tozeur_ochre_brick_qandil_winch" };
  } else if (/(кюстендил.*софр|кюстендил.*баклав|кюстендил.*орех|kyustendil.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_kyustendil_walnut_baklava_sofra", prop: "kyustendil_copper_baklava_sofra" };
  } else if (/(константин.*астролаб|цирт.*астролаб|константин.*варов|constantine.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_constantine_limestone_astrolabe", prop: "constantine_limestone_astrolabe_plinth" };
  } else if (/(кърджал.*ибрик|родоп.*ибрик|кърджал.*кахв|kardzhali.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_kardzhali_rhodope_copper_ibrik", prop: "kardzhali_rhodope_copper_ibrik_stand" };
  } else if (/(тозьор.*тухл|тозьор.*звезд|тозьор.*охр|tozeur.*brick)/iu.test(low)) {
    semanticCandidate = { action: "inlay_tozeur_ochre_brick_star", prop: "tozeur_ochre_brick_bench" };
  } else if (/(тозьор.*мусхаф|тозьор.*аналой|тозьор.*палм|tozeur.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_tozeur_palm_gold_mushaf", prop: "tozeur_palm_mushaf_lectern" };
  } else if (/(хеброн.*кандил|хеброн.*кобалт|халил.*кандил|hebron.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_hebron_cobalt_sanctuary_qandil", prop: "hebron_cobalt_qandil_winch" };
  } else if (/(кърджал.*софр|кърджал.*баклав|кърджал.*орех|kardzhali.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_kardzhali_walnut_honey_sofra", prop: "kardzhali_walnut_honey_sofra" };
  } else if (/(сарагос.*астролаб|алхафер.*астролаб|сарагос.*алабаст|zaragoza.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_zaragoza_alabaster_astrolabe", prop: "zaragoza_alabaster_astrolabe_plinth" };
  } else if (/(хасков.*ибрик|ески.*ибрик|хасков.*кахв|haskovo.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_haskovo_eski_copper_ibrik", prop: "haskovo_eski_copper_ibrik_stand" };
  } else if (/(коканд.*плоч|коканд.*звезд|коканд.*тюркоаз|kokand.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_kokand_turquoise_star_tile", prop: "kokand_turquoise_tile_bench" };
  } else if (/(коканд.*мусхаф|коканд.*аналой|коканд.*орех|kokand.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_kokand_walnut_gold_mushaf", prop: "kokand_walnut_mushaf_lectern" };
  } else if (/(алани.*кандил|алани.*теракот|къзъл.*кандил|alanya.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_alanya_terracotta_sanctuary_qandil", prop: "alanya_terracotta_qandil_winch" };
  } else if (/(хасков.*софр|хасков.*халв|ески.*халв|haskovo.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_haskovo_sesame_halva_sofra", prop: "haskovo_copper_halva_sofra" };
  } else if (/(баср.*астролаб|баср.*варов|шатт.*астролаб|basra.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_basra_limestone_astrolabe", prop: "basra_limestone_astrolabe_plinth" };
  } else if (/(сливен.*ибрик|балкан.*ибрик|сливен.*кахв|sliven.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_sliven_balkan_copper_ibrik", prop: "sliven_balkan_copper_ibrik_stand" };
  } else if (/(таиз.*плоч|таиз.*звезд|ашрафи.*плоч|taiz.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_taiz_ashrafiya_star_tile", prop: "taiz_ashrafiya_star_bench" };
  } else if (/(баср.*мусхаф|баср.*калиграф|баср.*аналой|basra.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_basra_calligraphy_mushaf", prop: "basra_calligraphy_mushaf_lectern" };
  } else if (/(хайдарабад.*кандил|чарминар.*кандил|хайдарабад.*фенер|hyderabad.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_hyderabad_charminar_qandil", prop: "hyderabad_charminar_qandil_winch" };
  } else if (/(сливен.*софр|сливен.*халв|сливен.*баклав|сливен.*смокин|sliven.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_sliven_walnut_fig_sofra", prop: "sliven_walnut_fig_sofra" };
  } else if (/(малаг.*астролаб|алкасаб.*астролаб|малаг.*щукатур|malaga.*astrolabe)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_malaga_alcazaba_astrolabe", prop: "malaga_alcazaba_astrolabe_plinth" };
  } else if (/(стара.*загор.*ибрик|загор.*роз.*ибрик|старозагор.*ибрик|stara.*zagora.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_stara_zagora_rose_copper_ibrik", prop: "stara_zagora_copper_ibrik_stand" };
  } else if (/(манис.*плоч|муради.*плоч|манис.*звезд|manisa.*tile)/iu.test(low)) {
    semanticCandidate = { action: "inlay_manisa_muradiye_star_tile", prop: "manisa_muradiye_tile_bench" };
  } else if (/(манис.*мусхаф|муради.*мусхаф|манис.*аналой|manisa.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_manisa_walnut_gold_mushaf", prop: "manisa_walnut_mushaf_lectern" };
  } else if (/(елбасан.*кандил|елбасан.*фенер|кралск.*кандил|elbasan.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_elbasan_walnut_sanctuary_qandil", prop: "elbasan_walnut_qandil_winch" };
  } else if (/(стара.*загор.*софр|стара.*загор.*халв|загор.*роз.*халв|stara.*zagora.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_stara_zagora_rose_halva_sofra", prop: "stara_zagora_copper_halva_sofra" };
  } else if (/(кайруан.*минбар|тиков.*минбар|резб.*минбар|qayrawan.*minbar)/iu.test(low)) {
    semanticCandidate = { action: "carve_qayrawan_teak_minbar_panel", prop: "carved_teak_qayrawan_minbar_bench" };
  } else if (/(дамаск.*самовар|кардамон.*роз.*чай|сребър.*самовар|damascus.*cardamom.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_damascus_cardamom_rose_samovar", prop: "engraved_silver_damascus_samovar_stand" };
  } else if (/(самарканд.*секстант|меридиан.*секстант|улуг.*секстант|samarkand.*sextant)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_samarkand_mural_sextant", prop: "marble_samarkand_sextant_plinth" };
  } else if (/(бухар.*лазур.*кодекс|подвърз.*кодекс|лазур.*ръкопис|bukhara.*lapis.*codex)/iu.test(low)) {
    semanticCandidate = { action: "bind_bukhara_lapis_codex_folio", prop: "inlaid_walnut_bukhara_bindery_desk" };
  } else if (/(кайруан.*полилей|бронз.*полилей|ажур.*полилей|qayrawan.*chandelier)/iu.test(low)) {
    semanticCandidate = { action: "hoist_qayrawan_pierced_bronze_chandelier", prop: "arched_sandstone_qayrawan_winch_frame" };
  } else if (/(шамфъстък.*баклав|меден.*баклав|топла.*баклав|pistachio.*baklava)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_pistachio_baklava_sofra", prop: "carved_walnut_baklava_sofra" };
  } else if (/(коня.*звезд|селджук.*арк|тюркоаз.*звезд|konya.*seljuk.*star)/iu.test(low)) {
    semanticCandidate = { action: "carve_konya_seljuk_turquoise_star_arch", prop: "konya_seljuk_turquoise_arch_bench" };
  } else if (/(багдад.*ибрик|шафран.*нар|шафранов.*шербет|baghdad.*saffron.*ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_baghdad_saffron_pomegranate_ewer", prop: "baghdad_brass_saffron_ewer_stand" };
  } else if (/(армилярн.*сфер|байт.*хикма|багдад.*армиляр|house.*of.*wisdom.*armillary)/iu.test(low)) {
    semanticCandidate = { action: "align_baghdad_house_of_wisdom_armillary", prop: "baghdad_marble_armillary_plinth" };
  } else if (/(изник.*кобалт|кобалт.*фолио|осман.*ръкопис|iznik.*cobalt.*folio)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_iznik_cobalt_quran_folio", prop: "iznik_walnut_cobalt_bindery_desk" };
  } else if (/(медин.*кандил|полумесец.*кандил|пясъчник.*кандил|medina.*crescent.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_medina_brass_crescent_qandil", prop: "medina_sandstone_qandil_winch_arch" };
  } else if (/(аджуа.*фурм|медин.*софр|сусам.*сладк|medina.*ajwa.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_medina_ajwa_sesame_sofra", prop: "medina_carved_walnut_ajwa_sofra" };
  } else if (/(кайруан.*екватор|екваториал.*пръстен|qayrawan.*equatorial.*ring)/iu.test(low)) {
    semanticCandidate = { action: "sight_qayrawan_brass_equatorial_ring", prop: "qayrawan_brass_equatorial_ring_stand" };
  } else if (/(дамаск.*самовар|кардамон.*кехлибар.*самовар|damascus.*cardamom.*samovar)/iu.test(low)) {
    semanticCandidate = { action: "pour_damascus_cardamom_amber_samovar", prop: "damascus_cardamom_amber_samovar_stand" };
  } else if (/(бухар.*тюркоаз.*панел|инкруст.*бухар.*панел|bukhara.*turquoise.*panel)/iu.test(low)) {
    semanticCandidate = { action: "inlay_bukhara_turquoise_star_panel", prop: "bukhara_turquoise_star_workbench" };
  } else if (/(самарканд.*лазур.*мусхаф|лазур.*скриптор|samarkand.*lapis.*mushaf)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_samarkand_lapis_mushaf", prop: "samarkand_lapis_scriptorium_desk" };
  } else if (/(кайруан.*кехлибар.*кандил|кайруан.*кандил.*макар|qayrawan.*amber.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_qayrawan_amber_qandil_winch", prop: "qayrawan_arched_amber_qandil_crane" };
  } else if (/(дамаск.*маамул|шамфъстък.*маамул|damascus.*maamoul)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_damascus_pistachio_maamoul_sofra", prop: "damascus_inlaid_maamoul_sofra" };
  } else if (/(кордоб.*слонов.*кост|резб.*пиксид|кордоб.*кутийк|cordoba.*ivory.*pyxis)/iu.test(low)) {
    semanticCandidate = { action: "carve_cordoba_ivory_pyxis_lid", prop: "cordoba_cedar_inlay_lathe_bench" };
  } else if (/(истанбул.*шербет|шафран.*шербет|сребър.*ибрик|saffron.*sherbet.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "pour_istanbul_saffron_sherbet_ibrik", prop: "ottoman_silver_sherbet_tray_stand" };
  } else if (/(нишапур.*торкветум|небесен.*торкветум|екваториал.*пръстен|nishapur.*torquetum)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_nishapur_brass_torquetum", prop: "nishapur_turquoise_meridian_plinth" };
  } else if (/(херат.*шамса|абанос.*писар|лазур.*шамса|herat.*lapis.*shamsa)/iu.test(low)) {
    semanticCandidate = { action: "illuminate_herat_lapis_shamsa_folio", prop: "herat_ebony_calligrapher_desk" };
  } else if (/(изник.*кандил|кобалт.*изник|истанбул.*кандил|iznik.*glass.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "hoist_istanbul_iznik_glass_qandil", prop: "arched_marble_iznik_winch_column" };
  } else if (/(дамаск.*маамул|смокин.*маамул|седеф.*софра|damascus.*maamoul.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_damascus_fig_walnut_maamoul_sofra", prop: "mother_of_pearl_damascus_maamoul_sofra" };
  } else if (/(звън.*сабил|камбанк.*сабил|сабил.*вод.*звън|sabil.*bell|water.*bell)/iu.test(low)) {
    semanticCandidate = { action: "ring_brass_sabil_water_bell", prop: "carved_limestone_sabil_fountain_bell" };
  } else if (/(кошниц.*фурм|ифтар.*кошниц|кедр.*кошниц|date.*baskets|iftar.*basket)/iu.test(low)) {
    semanticCandidate = { action: "stack_cedar_iftar_date_baskets", prop: "woven_palm_iftar_basket_stand" };
  } else if (/(кехлибар.*кандил|ножиц.*фитил|михраб.*фитил|amber.*qandil|wick.*shears)/iu.test(low)) {
    semanticCandidate = { action: "trim_amber_mihrab_wick_shears", prop: "hanging_amber_mihrab_qandil_rack" };
  } else if (/(мет.*мрамор|дъжд.*двор.*мет|мрамор.*сахн|sweep.*sahn|rainwater.*marble)/iu.test(low)) {
    semanticCandidate = { action: "sweep_marble_sahn_rainwater", prop: "carved_marble_courtyard_channel_broom" };
  } else if (/(седеф.*кибл|кутия.*компас|кибл.*кутия|qibla.*box|mother.*pearl.*qibla)/iu.test(low)) {
    semanticCandidate = { action: "open_inlaid_compass_qibla_box", prop: "mother_of_pearl_qibla_pedestal" };
  } else if (/(ечемич.*чорб|топла.*чорб|имарет.*купа|barley.*broth|imaret.*hearth)/iu.test(low)) {
    semanticCandidate = { action: "offer_steaming_barley_broth_bowl", prop: "low_brass_imaret_hearth_table" };
  } else if (/(позлат.*коран|злат.*лист|скриптор|margin.*leaf|gild.*quran)/iu.test(low)) {
    semanticCandidate = { action: "gild_quran_margin_leaf", prop: "walnut_gilding_scriptorium_desk" };
  } else if (/(дамаск.*фенер|дамаск.*фанус|желязн.*конзол|damascus.*fanous|courtyard.*fanous)/iu.test(low)) {
    semanticCandidate = { action: "hang_damascus_courtyard_fanous", prop: "arched_iron_courtyard_bracket" };
  } else if (/(лайк.*чай|ибрик.*лайк|билков.*ибрик|chamomile.*ewer|chamomile.*tea)/iu.test(low)) {
    semanticCandidate = { action: "pour_chamomile_hospitality_ewer", prop: "inlaid_brass_hospitality_table" };
  } else if (/(мирт.*двор|подрязва.*мирт|мирт.*жив|myrtle.*hedge|myrtle.*planter)/iu.test(low)) {
    semanticCandidate = { action: "trim_courtyard_laurel_hedge", prop: "limestone_myrtle_courtyard_planter" };
  } else if (/(слънчев.*часовник|гномон|травертин.*меридиан|sundial.*gnomon|align.*sundial)/iu.test(low)) {
    semanticCandidate = { action: "align_brass_sundial_gnomon", prop: "carved_travertine_sundial_pedestal" };
  } else if (/(чаша.*смокин|мед.*смокин|смокин.*чаша|fig.*honey.*chalice|olivewood.*stand)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_fig_honey_chalice", prop: "carved_olivewood_hospitality_stand" };
  } else if (/(оазис.*кладен|кладен.*ведро|полумесец.*кладен|oasis.*well|well.*bucket)/iu.test(low)) {
    semanticCandidate = { action: "hang_crescent_well_bucket", prop: "carved_limestone_oasis_wellhead" };
  } else if (/(златн.*лист.*куф|куф.*позлат|скриптор.*злат|kufic.*gold.*leaf|gilding.*desk)/iu.test(low)) {
    semanticCandidate = { action: "brush_kufic_gold_leaf", prop: "walnut_scriptorium_gilding_desk" };
  } else if (/(фаджр.*тент|сенник.*двор|ленен.*сенник|fajr.*awning|courtyard.*awning)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_fajr_courtyard_awning", prop: "timber_courtyard_shade_frame" };
  } else if (/(джоджен.*чай|чайник.*джоджен|поднос.*джоджен|spearmint.*tea|spearmint.*teapot)/iu.test(low)) {
    semanticCandidate = { action: "pour_spearmint_brass_teapot", prop: "low_brass_courtyard_tea_tray" };
  } else if (/(пясъчник.*мангал|жарав.*мангал|запал.*мангал|sandstone.*brazier|kindle.*brazier)/iu.test(low)) {
    semanticCandidate = { action: "kindle_crescent_sandstone_brazier", prop: "carved_sandstone_courtyard_brazier" };
  } else if (/(шафран.*ориз|софра.*шафран|топъл.*ориз.*бадем|saffron.*rice|walnut.*sofra)/iu.test(low)) {
    semanticCandidate = { action: "offer_steaming_saffron_rice_platter", prop: "low_walnut_hospitality_sofra" };
  } else if (/(резбов.*маслин|розет.*маслин|длето.*розет|olivewood.*rosette|rosette.*easel)/iu.test(low)) {
    semanticCandidate = { action: "carve_olivewood_rosette_panel", prop: "carved_olivewood_rosette_easel" };
  } else if (/(пълн.*ибрик|чешм.*абдест|абдест.*чешм|ablution.*fountain|copper.*pitcher)/iu.test(low)) {
    semanticCandidate = { action: "fill_copper_ablution_pitcher", prop: "tiered_limestone_wudu_fountain" };
  } else if (/(шафран.*кардамон|еликсир.*кардамон|осмоъгълн.*маса|cardamom.*elixir|saffron.*elixir)/iu.test(low)) {
    semanticCandidate = { action: "pour_cardamom_saffron_elixir", prop: "octagonal_walnut_hospitality_table" };
  } else if (/(изумруд.*кандил|зелен.*кандил|окач.*кандил|emerald.*qandil|sanctuary.*hook)/iu.test(low)) {
    semanticCandidate = { action: "hang_emerald_glass_qandil", prop: "arched_brass_sanctuary_hook" };
  } else if (/(звездн.*карт|обсерватор.*маса|небесн.*меридиан|star.*chart|observatory.*table)/iu.test(low)) {
    semanticCandidate = { action: "unroll_astronomy_star_chart", prop: "slanted_walnut_observatory_table" };
  } else if (/(купа.*нар|рубин.*нар|яворов.*поставк|pomegranate.*bowl|sycamore.*pedestal)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_pomegranate_bowl", prop: "carved_sycamore_guest_pedestal" };
  } else if (/(кедров.*пясъч.*часов|пясъчен.*часовник.*двор|клепсидр.*пясък|sand.*clepsydra)/iu.test(low)) {
    semanticCandidate = { action: "wind_courtyard_sand_clepsydra", prop: "carved_cedar_sand_clepsydra" };
  } else if (/(хибискус.*гараф|рубинен.*хибискус|каркаде.*чай|hibiscus.*carafe)/iu.test(low)) {
    semanticCandidate = { action: "pour_hibiscus_courtyard_carafe", prop: "chased_copper_hibiscus_carafe_table" };
  } else if (/(кедров.*отвес|отвес.*михраб|михраб.*отвес|plumb.*bob)/iu.test(low)) {
    semanticCandidate = { action: "align_cedar_mihrab_plumb_bob", prop: "timber_mihrab_plumb_frame" };
  } else if (/(почиств.*рахле|прах.*рахле|орехов.*рахле.*четк|dust.*rahle)/iu.test(low)) {
    semanticCandidate = { action: "dust_gilded_quran_rahle", prop: "inlaid_walnut_sanctuary_rahle" };
  } else if (/(тюркоаз.*фанус|мозаеч.*фанус|запал.*тюркоаз|turquoise.*fanous)/iu.test(low)) {
    semanticCandidate = { action: "kindle_turquoise_mosaic_fanous", prop: "pedestal_turquoise_mosaic_fanous" };
  } else if (/(бадем.*халв|сусам.*халв|топла.*халв|almond.*halwa)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_almond_halwa_platter", prop: "low_cedar_hospitality_halwa_sofra" };
  } else if (/(меридиан.*сфер|месингов.*орер|армиляр.*сфер|brass.*orrery)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_brass_meridian_orrery", prop: "pedestal_brass_meridian_orrery" };
  } else if (/(розов.*вода.*флакон|кристал.*флакон.*роз|rosewater.*flagon)/iu.test(low)) {
    semanticCandidate = { action: "pour_rosewater_crystal_flagon", prop: "marble_rosewater_flagon_stand" };
  } else if (/(машраби.*кедър|резбов.*машраби|кедров.*решетк.*статив|cedar.*mashrabiya)/iu.test(low)) {
    semanticCandidate = { action: "trim_cedar_mashrabiya_lattice", prop: "carved_cedar_mashrabiya_easel" };
  } else if (/(насх.*пергамент|калиграф.*насх|орехов.*пис.*маса|naskh.*folio)/iu.test(low)) {
    semanticCandidate = { action: "ink_gilded_naskh_folio", prop: "walnut_naskh_calligraphy_desk" };
  } else if (/(сапфир.*кандил|кобалт.*михраб|запал.*сапфир|sapphire.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "kindle_sapphire_mihrab_qandil", prop: "limestone_sapphire_qandil_pedestal" };
  } else if (/(катаиф.*шамфъстък|топли.*катаиф|поднос.*катаиф|pistachio.*qatayef)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_pistachio_qatayef_tray", prop: "low_olivewood_qatayef_sofra" };

  } else if (/(запал.*михраб|михраб.*кандил|светилник.*михраб|ignite.*mihrab.*lamp)/iu.test(low)) {
    semanticCandidate = { action: "ignite_brass_mihrab_lamp", prop: "carved_mihrab_qandil" };
  } else if (/(разстел.*саф|саф.*килим|килим.*двор|unroll.*saf.*carpet)/iu.test(low)) {
    semanticCandidate = { action: "unroll_courtyard_saf_carpet", prop: "woven_emerald_saff_runner" };
  } else if (/(меден.*ибрик|мрамор.*леген|абдест.*ибрик|ablution.*pitcher|copper.*ibrik)/iu.test(low)) {
    semanticCandidate = { action: "set_marble_ablution_pitcher", prop: "hammered_copper_ibrik_basin" };
  } else if (/(подред.*кодекс|ръкопис.*поставк|пергамент.*книг|stack.*codices|scholar.*codex)/iu.test(low)) {
    semanticCandidate = { action: "stack_scholar_parchment_codices", prop: "cedar_codex_lectern" };
  } else if (/(цистерн.*ведро|макар.*вода|дъждовн.*цистерн|stone.*cistern|cistern.*bucket)/iu.test(low)) {
    semanticCandidate = { action: "lower_bucket_stone_cistern", prop: "arched_stone_cistern_pulley" };
  } else if (/(жасмин.*лоз|решетк.*жасмин|сянк.*жасмин|jasmine.*vine|jasmine.*trellis)/iu.test(low)) {
    semanticCandidate = { action: "shade_courtyard_jasmine_vine", prop: "arched_jasmine_trellis" };
  } else if (/(сянка.*двор|тента.*двор|навес.*пътник|unfurl.*awning|courtyard.*canopy)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_courtyard_awning", prop: "striped_courtyard_canopy" };
  } else if (/(полир.*кандил|блъска.*ламп|михраб.*кандил|burnish.*lamp|polish.*qandil)/iu.test(low)) {
    semanticCandidate = { action: "burnish_mihrab_lamp_glass", prop: "pierced_brass_qandil_bowl" };
  } else if (/(чувал.*брашн|чувал.*милост|зърн.*садака|flour.*sack|stack.*charity)/iu.test(low)) {
    semanticCandidate = { action: "stack_charity_flour_sacks", prop: "tied_burlap_sadaqah_sack" };
  } else if (/(пергел.*камък|черта.*арк|геометр.*арк|arch.*compass|mason.*dividers)/iu.test(low)) {
    semanticCandidate = { action: "sketch_arch_compass_stone", prop: "brass_mason_dividers" };
  } else if (/(водн.*фенер|басейн.*фенер|плава.*светилник|water.*lantern|basin.*lamp)/iu.test(low)) {
    semanticCandidate = { action: "float_courtyard_water_lantern", prop: "ceramic_basin_lamp" };
  } else if (/(джоб.*компас|вериж.*компас|керван.*кибл|pocket.*compass|qibla.*dial)/iu.test(low)) {
    semanticCandidate = { action: "wind_caravan_compass_chain", prop: "pocket_brass_qibla_dial" };
  } else if (/(резб.*кедър|кедр.*машраби|резбова.*решетк|carve.*cedar|cedar.*screen)/iu.test(low)) {
    semanticCandidate = { action: "carve_cedar_mihrab_screen", prop: "carved_cedar_mashrabiya_panel" };
  } else if (/(сабил|кожен.*мях|мях.*вода|water.*skin|hang.*sabil)/iu.test(low)) {
    semanticCandidate = { action: "hang_courtyard_water_skin", prop: "leather_courtyard_sabil_skin" };
  } else if (/(налив.*маслин.*кандил|медн.*кана.*масл|масл.*светилник|pour.*oil.*lamp|oil.*cruet)/iu.test(low)) {
    semanticCandidate = { action: "pour_olive_oil_sanctuary_lamp", prop: "spouts_copper_oil_cruet" };
  } else if (/(камен.*фенер|подред.*фенер|пътек.*фенер|stone.*lantern|courtyard.*lantern.*row)/iu.test(low)) {
    semanticCandidate = { action: "arrange_courtyard_stone_lanterns", prop: "stepped_limestone_lantern_row" };
  } else if (/(куфич.*свитък|катедр.*свитък|разгъва.*куфич|kufic.*scroll|scroll.*lectern)/iu.test(low)) {
    semanticCandidate = { action: "unroll_kufic_scroll_lectern", prop: "carved_walnut_scroll_desk" };
  } else if (/(палм.*сянк|навес.*палм|сенник.*пътник|palm.*canopy|shade.*traveler)/iu.test(low)) {
    semanticCandidate = { action: "shade_traveler_palm_canopy", prop: "woven_palm_shade_frame" };
  } else if (/(разгън.*знам|михраб.*платн|арк.*знам|unfurl.*banner|mihrab.*banner)/iu.test(low)) {
    semanticCandidate = { action: "unfurl_mihrab_arch_banner", prop: "embroidered_mihrab_banner" };
  } else if (/(земзем.*меден|меден.*бокал|налей.*земзем|zamzam.*goblet|copper.*zamzam)/iu.test(low)) {
    semanticCandidate = { action: "pour_zamzam_copper_goblet", prop: "chased_zamzam_pitcher" };
  } else if (/(резб.*минбар|кедър.*минбар|издълб.*минбар|carve.*minbar|cedar.*minbar)/iu.test(low)) {
    semanticCandidate = { action: "carve_cedar_minbar_panel", prop: "cedar_minbar_workbench" };
  } else if (/(мангал.*двор|жарав.*месинг|разпал.*жар|crescent.*brazier|brass.*brazier)/iu.test(low)) {
    semanticCandidate = { action: "kindle_courtyard_crescent_brazier", prop: "fluted_brass_courtyard_brazier" };
  } else if (/(присад.*маслин|теракот.*маслин|калем.*маслин|olive.*graft|terracotta.*olive)/iu.test(low)) {
    semanticCandidate = { action: "tend_courtyard_olive_graft", prop: "terracotta_olive_graft_planter" };
  } else if (/(компас.*кибл|мрамор.*пиедестал.*кибл|настрой.*компас|align.*qibla.*compass|marble.*qibla)/iu.test(low)) {
    semanticCandidate = { action: "align_qibla_brass_compass", prop: "inlaid_marble_qibla_pedestal" };
  } else if (/(имарет|топла.*супа|черпак.*супа|казан.*милост|charity.*soup|ladle.*soup)/iu.test(low)) {
    semanticCandidate = { action: "ladle_charity_soup_bowl", prop: "copper_imaret_soup_ladle" };
  } else if (/(воден.*часовник|клепсидр|отмер.*време.*вода|water.*clock|clepsydra)/iu.test(low)) {
    semanticCandidate = { action: "calibrate_courtyard_water_clock", prop: "al_jazari_clepsydra_basin" };
  } else if (/(кедр.*резб|дърворезб.*звезд|резбов.*пано|carve.*cedar|cedar.*rosette)/iu.test(low)) {
    semanticCandidate = { action: "carve_cedar_star_panel", prop: "carved_cedar_rosette_panel" };
  } else if (/(тъче.*плат|смарагд.*стан|златн.*нишк|weave.*emerald|sanctuary.*cloth)/iu.test(low)) {
    semanticCandidate = { action: "weave_emerald_sanctuary_cloth", prop: "gilded_tapestry_shuttle_frame" };
  } else if (/(маслинов.*прес|зехтин.*барака|изцежд.*маслин|olive.*press|press.*olive)/iu.test(low)) {
    semanticCandidate = { action: "press_golden_olive_oil", prop: "stone_olive_oil_cruet" };
  } else if (/(ифтар.*поднос|рамадан.*трапез|фурм.*фенер|ramadan.*iftar|iftar.*tray)/iu.test(low)) {
    semanticCandidate = { action: "set_ramadan_iftar_tray", prop: "brass_iftar_hospitality_tray" };
  } else if (/(напои.*пътник|вода.*жад|подай.*вода|share.*water.*traveler|water.*thirsty)/iu.test(low)) {
    semanticCandidate = { action: "share_water_traveler", prop: "traveler_water_flask" };
  } else if (/(преведе.*възраст|подкрепи.*старец|уважен.*възраст|guide.*elder|help.*elder)/iu.test(low)) {
    semanticCandidate = { action: "guide_elder_across_bridge", prop: "elder_companion_cane" };
  } else if (/(запали.*свещ|лампа.*знани|нощн.*учен|study.*lamp|light.*candle)/iu.test(low)) {
    semanticCandidate = { action: "light_oil_candle_study", prop: "scholar_study_lamp" };
  } else if (/(засад.*палм|фиников.*семе|семе.*пустин|plant.*date\s+palm|palm\s+seed)/iu.test(low)) {
    semanticCandidate = { action: "plant_date_palm_seed", prop: "date_palm_sprout_bed" };
  } else if (/(надпис.*стен|свитък.*арк|разглежд.*орнамент|hanging.*scroll|wall\s+scroll)/iu.test(low)) {
    semanticCandidate = { action: "read_hanging_wall_scroll", prop: "hanging_arch_scroll" };
  } else if (/(почисти.*праг|мете.*джами|прах.*храм|dust.*threshold|clean.*mosque\s+step)/iu.test(low)) {
    semanticCandidate = { action: "dust_off_mosque_threshold", prop: "threshold_stone_brush" };
  } else if (/(капак.*прозор|машраби.*прозор|отвар.*капак|утринн.*прозор|open.*shutter|mashrabiya.*dawn)/iu.test(low)) {
    semanticCandidate = { action: "open_mashrabiya_shutter", prop: "mashrabiya_shutter_frame" };
  } else if (/(замзам|ибрик|налива.*вод.*чаш|чиста.*чаш.*вода|pour.*zamzam|brass\s+ewer)/iu.test(low)) {
    semanticCandidate = { action: "pour_zamzam_cup", prop: "brass_ewer_cup" };
  } else if (/(подряз.*клон|сух.*клон.*маслин|пречист.*нафс|trim.*olive|prune.*branch)/iu.test(low)) {
    semanticCandidate = { action: "trim_olive_branch", prop: "olive_pruning_branch" };
  } else if (/(чертае.*звезд|геометрич.*звезд|осмолъчн|пергел|sketch.*geometric|rub\s+el\s+hizb)/iu.test(low)) {
    semanticCandidate = { action: "sketch_geometric_star", prop: "geometric_divider_slate" };
  } else if (/(полира.*астролаб|изчист.*сърц.*блясък|лъска.*месинг|polish.*astrolabe|polish.*heart)/iu.test(low)) {
    semanticCandidate = { action: "polish_brass_astrolabe", prop: "engraved_astrolabe_cloth" };
  } else if (/(прекрач.*праг|стъпва.*праг|ключ.*врат.*светлин|step.*threshold|arch\s+key)/iu.test(low)) {
    semanticCandidate = { action: "step_across_threshold", prop: "brass_arch_key" };
  } else if (/(почук.*врат|чука.*врат|врата.*милост|knock.*gate|knock.*door)/iu.test(low)) {
    semanticCandidate = { action: "knock_sanctuary_gate", prop: "carved_sanctuary_knocker" };
  } else if (/(щит.*търпени|щит.*вяр|постът.*щит|защитен.*щит|lift.*shield|buckler)/iu.test(low)) {
    semanticCandidate = { action: "lift_shield_steady", prop: "damascus_buckler_shield" };
  } else if (/(разкъс.*вериг|счуп.*оков|освобод.*грях|окови.*грях|release.*chains|break.*shackles)/iu.test(low)) {
    semanticCandidate = { action: "release_heavy_chains", prop: "broken_iron_shackles" };
  } else if (/(напои.*вод|чаша.*вод|жаден|подаде.*вод|offer.*water|water.*cup)/iu.test(low)) {
    semanticCandidate = { action: "offer_water_cup", prop: "brass_water_goblet" };
  } else if (/(подред.*обув|праг.*джам|адаб.*джам|сандал|arrange.*sandals)/iu.test(low)) {
    semanticCandidate = { action: "arrange_mosque_sandals", prop: "neatly_aligned_sandals" };
  } else if (/(постав.*фенер|запал.*фар|фар.*път|пътеводн.*светлин|plant.*beacon|beacon.*lantern)/iu.test(low)) {
    semanticCandidate = { action: "plant_beacon_lantern", prop: "pedestal_beacon_lantern" };
  } else if (/(полее.*маслин|полива.*фиданк|лейк.*дърв|water.*olive\s+sapling)/iu.test(low)) {
    semanticCandidate = { action: "water_olive_sapling", prop: "brass_watering_can" };
  } else if (/(стяга.*торб|пътна.*чант|път.*сак|tie.*travel\s+satchel)/iu.test(low)) {
    semanticCandidate = { action: "tie_travel_satchel", prop: "leather_travel_satchel" };
  } else if (/(вдиг.*фенер|издига.*светлин|освети.*пътя|hold.*lantern\s+high)/iu.test(low)) {
    semanticCandidate = { action: "hold_lantern_high", prop: "elevated_brass_lantern" };
  } else if (/(сгъва.*дрех|чиста.*риз|подрежда.*дрех|fold.*clean\s+garment)/iu.test(low)) {
    semanticCandidate = { action: "fold_clean_garment", prop: "folded_linen_thobe" };
  } else if (/(полив.*фиданк|полей.*дърв|лейк.*маслин|water.*sapling|watering\s+can)/iu.test(low)) {
    semanticCandidate = { action: "water_courtyard_sapling", prop: "copper_watering_can" };
  } else if (/(свитък.*знани|разгръщ.*свитък|калиграф.*свитък|roll.*scroll|parchment\s+scroll)/iu.test(low)) {
    semanticCandidate = { action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube" };
  } else if (/(окач.*фенер|закач.*фенер|hang.*lantern)/iu.test(low)) {
    semanticCandidate = { action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern" };
  } else if (/(тъче.*постелк|плете.*седжад|палмов.*постелк|weave.*mat)/iu.test(low)) {
    semanticCandidate = { action: "weave_palm_prayer_mat", prop: "woven_palm_mat_loom" };
  } else if (/(разгъва.*свитък|свитък.*мъдрост|unseal.*scroll|wisdom\s+scroll)/iu.test(low)) {
    semanticCandidate = { action: "unseal_wisdom_scroll", prop: "parchment_scroll" };
  } else if (/(слънчев.*часовник|сянка.*намаз|check.*sundial|brass\s+sundial)/iu.test(low)) {
    semanticCandidate = { action: "check_brass_sundial", prop: "stone_sundial_plinth" };
  } else if (/(остри.*калем|тръстиков.*перо|sharpen.*qalam|reed\s+qalam)/iu.test(low)) {
    semanticCandidate = { action: "sharpen_reed_qalam", prop: "qalam_ink_tray" };
  } else if (/(топъл.*хляб.*кърп|ленен.*хляб|warm\s+flatbread|woven\s+bread)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_bread", prop: "woven_bread_cloth" };
  } else if (/(рахл|поставк.*коран|дървен.*стойк|carve.*rahle|rahle)/iu.test(low)) {
    semanticCandidate = { action: "carve_wooden_rahle", prop: "carved_rahle_stand" };
  } else if (/(нахрани|хляб.*бедн|кошниц.*хляб|подаде.*хляб|offer.*bread|feed.*needy)/iu.test(low)) {
    semanticCandidate = { action: "offer_warm_bread_basket", prop: "warm_bread_basket" };
  } else if (/(зидар|гради.*добр|поправ.*стен|камък.*върху.*камък|mend.*wall|mason)/iu.test(low)) {
    semanticCandidate = { action: "mend_stone_courtyard_wall", prop: "mason_trowel_stone" };
  } else if (/(търси.*знани|учени|книги.*ислям|талаб.*илм|scholar.*books|seek\s+knowledge)/iu.test(low)) {
    semanticCandidate = { action: "carry_scholar_book_stack", prop: "scholar_book_stack" };
  } else if (/(разстел.*килим|постел.*седжад|седжад|unroll.*rug|prayer\s+mat)/iu.test(low)) {
    semanticCandidate = { action: "unroll_prayer_rug", prop: "rolled_prayer_mat" };
  } else if (/(фитил|поддържа.*светлин|пази.*пламък|tend.*lantern|trim.*wick)/iu.test(low)) {
    semanticCandidate = { action: "tend_lantern_wick", prop: "brass_lantern_stand" };
  } else if (/(компас|кибл|посок.*кааб|насочи.*сърц|qibla\s+compass|find\s+qibla)/iu.test(low)) {
    semanticCandidate = { action: "inspect_compass_qibla", prop: "qibla_compass" };
  } else if (/(беритб|кошниц.*маслин|събира.*плод|harvest.*olive|olive\s+basket)/iu.test(low)) {
    semanticCandidate = { action: "harvest_olive_basket", prop: "olive_harvest_basket" };
  } else if (/(везн|мерил|справедлив|претегл|честн.*търгов|mizan|just\s+balance|weigh)/iu.test(low)) {
    semanticCandidate = { action: "weigh_just_balance", prop: "mizan_scale" };
  } else if (/(запал.*фенер|запал.*светилник|пътевод.*светлин|light.*lantern|kindle.*beacon)/iu.test(low)) {
    semanticCandidate = { action: "light_courtyard_lantern", prop: "standing_stone_lantern" };
  } else if (/(стомн|глинен.*съд|налей.*вода|напои.*жад|clay\s+pitcher|pour.*water)/iu.test(low)) {
    semanticCandidate = { action: "pour_clay_jug_water", prop: "clay_water_pitcher" };
  } else if (/(ръкопис|подвърз|книг.*знани|пази.*знани|manuscript|folio|preserve.*knowledge)/iu.test(low)) {
    semanticCandidate = { action: "bind_leather_manuscript", prop: "manuscript_folio" };
  } else if (/(фурм|ифтар|рамадан|разговяв|почерп|dates|iftar|ramadan)/iu.test(low)) {
    semanticCandidate = { action: "share_dates_iftar", prop: "dates_bowl" };
  } else if (/(астролаб|знамения.*небес|звезди.*размис|орбит|astrolabe|celestial\s+signs)/iu.test(low)) {
    semanticCandidate = { action: "study_celestial_astrolabe", prop: "brass_astrolabe" };
  } else if (/(кладенец|извади.*вода|ведро|жажда.*напои|well\s+water|draw\s+water)/iu.test(low)) {
    semanticCandidate = { action: "draw_well_water", prop: "well_bucket" };
  } else if (/(почист.*джами|мете.*двор|грижа.*храм|чистота.*половина|sweep.*courtyard)/iu.test(low)) {
    semanticCandidate = { action: "sweep_sanctuary_courtyard", prop: "courtyard_broom" };
  } else if (/(абдест|уду|измий|измива|шадърван|чиста вода|wudu|ablution|wash)/iu.test(low)) {
    semanticCandidate = { action: "make_wudu_shadirvan", prop: "wudu_basin" };
  } else if (/(садака|милостин|дарени|щедрост|зекят|помощ.*бедн|раздав|sadaqah|charity|zakat|generous)/iu.test(low)) {
    semanticCandidate = { action: "give_sadaqah_chest", prop: "sadaqah_box" };
  } else if (/(брат|ближн|приятел|утеш|подкреп|доброт|заедно|умм[аъ]|brother|friend|console|kindness|ummah)/iu.test(low)) {
    semanticCandidate = { action: "console_brother_shoulder", prop: "brother_companion" };
  } else if (/(запис|пиш[еи]|перо|калем|равносметк|дневник|тетрадк|qalam|write|journal|pen)/iu.test(low)) {
    semanticCandidate = { action: "write_reflection_qalam", prop: "scholar_desk" };
  } else if (/(облекчен|олекн|свали.*товар|остави.*бреме|леснот|след трудността|relief|set down|ease after|unburden)/iu.test(low)) {
    semanticCandidate = { action: "set_down_burden_relief", prop: "burden_stone" };
  } else if (/(отвори.*врат|прекрач|влез|порта|стъпка към|open.*door|step through|threshold)/iu.test(low)) {
    semanticCandidate = { action: "open_sanctuary_doors", prop: "none" };
  } else if (/(гостоприем|дом|семейств|трапез|чай|топлин|сподел|уют|hospitality|tea|family|home|guest)/iu.test(low)) {
    semanticCandidate = { action: "pour_tea_hospitality", prop: "hospitality_tray" };
  } else if (/(посад|фиданк|дърв|семе|плод|расте|садака джария|маслин|plant|sapling|seed|tree|grow)/iu.test(low)) {
    semanticCandidate = { action: "plant_olive_sapling", prop: "olive_sapling" };
  } else if (/(хоризонт|далеч|наблюдав|размишляв|пътник|тояг|horizon|gaze|contemplate|traveler)/iu.test(low)) {
    semanticCandidate = { action: "gaze_horizon_contemplate", prop: "walking_staff" };
  } else if (/(върви към джамия|крачк|бърза.*намаз|стъпки|тръгни сега|walk.*mosque|footsteps|stride)/iu.test(low)) {
    semanticCandidate = { action: "walk_courtyard_brisk", prop: "none" };
  } else if (/(суджуд|сежд|чело.*земя|sajdah|sujood|prostrat)/iu.test(low)) {
    semanticCandidate = { action: "salah_sujood", prop: "prayer_mat" };
  } else if (/(руку|поклони\s+се|ruku)/iu.test(low)) {
    semanticCandidate = { action: "salah_ruku", prop: "prayer_mat" };
  } else if (/(ташаххуд|между\s+двата|tashahhud|jalsah)/iu.test(low)) {
    semanticCandidate = { action: "salah_jalsah", prop: "prayer_mat" };
  } else if (/(стои\s+в\s+намаз|застан\w*\s+в\s+намаз|такбир|киям|qiyam)/iu.test(low)) {
    semanticCandidate = { action: "salah_qiyam", prop: "prayer_mat" };
  } else if (/(намаз|поклон|килимче|молитв|salah|prayer)/iu.test(low)) {
    semanticCandidate = { action: "salah_ruku_sujood", prop: "prayer_mat" };
  } else if (/(дуа|вдигни ръце|помоли|молба|прошка|опрости|милост|призов|dua|supplicat|forgive)/iu.test(low)) {
    semanticCandidate = { action: "dua_raised", prop: "none" };
  } else if (/(коран|аят|сура|чете|книга|мусхаф|знание|сунна|quran|mushaf|read)/iu.test(low)) {
    semanticCandidate = { action: "read_mushaf", prop: "mushaf" };
  } else if (/(телефон|екран|скрол|изкушен|грях|навик|разсейв|phone|scroll|distract)/iu.test(low)) {
    semanticCandidate = { action: "turn_from_phone", prop: "phone_distraction" };
  } else if (/(дълг|отхвърл|вятър|удар|натиск|едва|държиш|буря|debt|rejection|wind|gust|holding)/iu.test(low)) {
    semanticCandidate =
      prevAction === "shield_wind"
        ? { action: "walk_storm", prop: "umbrella_briefcase" }
        : { action: "shield_wind", prop: "none" };
  } else if (/(дъжд|чадър|изпитан|трудн|върви.*буря|уморен|rain|storm|umbrella|trial)/iu.test(low)) {
    semanticCandidate = { action: "walk_storm", prop: "umbrella_briefcase" };
  } else if (/(отлага|по-късно|утре|чака|седи|пейка|възраст|догодина|уредя|waiting|bench|later|settled|age)/iu.test(low)) {
    semanticCandidate = { action: "sit_bench_wait", prop: "suitcase" };
  } else if (/(хадж|пътув|куфар|мека|тръгв|замин|пътят|hajj|suitcase|travel|journey)/iu.test(low)) {
    semanticCandidate = { action: "walk_suitcase", prop: "suitcase" };
  } else if (/(изкач|товар|бреме|скала|планин|връх|тежко|усилие|climb|burden|mountain|heavy)/iu.test(low)) {
    semanticCandidate = { action: "climb_burden", prop: "burden_stone" };
  } else if (/(фенер|тъмнин|мрак|нощ|пустин|светлина в мрака|напътств|lantern|darkness|desert|guidance)/iu.test(low)) {
    semanticCandidate = { action: "lantern_walk", prop: "lantern" };
  }

  // Only accept semantic candidate if it harmonizes with this world's roster (e.g. blocks read_mushaf in storm_meadow!)
  if (semanticCandidate) {
    const matched = roster.find((item) => item.action === semanticCandidate!.action);
    if (matched && matched.action !== prevAction) {
      return { action: matched.action, prop: matched.prop };
    }
  }

  // Opening void_stage beat without birth/newborn: rotate among stand_humble, dua_raised, lantern_walk
  if (worldId === "sabr_void_stage" && beatIndex === 0) {
    const voidOpeners: ReadonlyArray<{ action: Sabr2DActionId; prop: Sabr2DPropId }> = [
      { action: "stand_humble", prop: "none" },
      { action: "dua_raised", prop: "none" },
      { action: "lantern_walk", prop: "lantern" },
    ];
    const picked = voidOpeners[seed % voidOpeners.length];
    return { action: picked.action, prop: picked.prop };
  }

  // World-coherent non-repeating choreography across this world's harmonious action roster
  const startIdx = (beatIndex + (seed % roster.length)) % roster.length;
  for (let offset = 0; offset < roster.length; offset++) {
    const candidate = roster[(startIdx + offset) % roster.length];
    if (candidate.action !== prevAction) {
      return { action: candidate.action, prop: candidate.prop };
    }
  }
  return { action: roster[0].action, prop: roster[0].prop };
}

function pickWeatherForBeat(worldId: Sabr2DWorldId, text: string): Sabr2DWeather {
  const low = text.toLowerCase();
  if (/(езан|азан|призив|прошепна|глас|зикр|споменаван|adhan|whispered|call)/iu.test(low)) {
    if (worldId === "sabr_void_stage" || worldId === "sabr_mosque_courtyard") {
      return "soundwaves";
    }
  }
  switch (worldId) {
    case "sabr_storm_meadow":
      return /(облекчен|преминава|тишин|надежда|светлин)/iu.test(low) ? "wind_leaves" : "rain_storm";
    case "sabr_departure_hall":
      return "none";
    case "sabr_void_stage":
      return "glow_motes";
    case "sabr_mosque_courtyard":
      return /(нощ|звезд|фаджр|тахаджуд)/iu.test(low) ? "stars" : "glow_motes";
    case "sabr_night_room":
      return "stars";
    case "sabr_mountain_ascent":
      return /(вятър|буря|трудно|борба)/iu.test(low) ? "wind_leaves" : "stars";
    case "sabr_desert_lantern":
      return "stars";
    case "sabr_scales_crossroads":
      return "glow_motes";
    case "sabr_hourglass_sanctuary":
      return "glow_motes";
    case "sabr_sundial_courtyard":
      return "light_rays";
    case "sabr_mushaf_rehal_light":
      return "glow_motes";
    case "sabr_breaking_chains_void":
      return "glow_motes";
    case "sabr_opening_arch_doors":
      return "light_rays";
    case "sabr_fountain_ripples_night":
      return "glow_motes";
    case "sabr_olive_cliff_dawn":
      return "wind_leaves";
    case "sabr_geometric_girih_dome":
      return "glow_motes";
    case "sabr_rain_window_contemplation":
      return "none";
    case "sabr_oasis_reflection_mirror":
      return "stars";
    case "sabr_ancient_library_scrolls":
      return "glow_motes";
    case "sabr_bridge_over_mist_valley":
      return "light_rays";
    case "sabr_lighthouse_dark_sea":
      return "rain_storm";
    case "sabr_cedar_roots_storm":
      return "wind_leaves";
    case "sabr_starry_compass_dunes":
      return "stars";
    case "sabr_candle_to_dawn_arch":
      return "light_rays";
    case "sabr_mountain_waterfall_mist":
      return "light_rays";
    case "sabr_crescent_minaret_dawn":
      return "glow_motes";
    case "sabr_courtyard_colonnade_sun":
      return "light_rays";
    case "sabr_cracked_earth_spring":
      return "glow_motes";
    case "sabr_desert_caravan_horizon":
      return "stars";
    case "sabr_copper_mirror_clearing":
      return "glow_motes";
    case "sabr_qalam_ink_parchment":
      return "glow_motes";
    case "sabr_cypress_avenue_rain":
      return "rain_storm";
    case "sabr_stained_mihrab_rays":
      return "light_rays";
    case "sabr_night_sea_moonpath":
      return "stars";
    case "sabr_alpine_pines_fog":
      return "wind_leaves";
    case "sabr_sand_dunes_wind_sweep":
      return "wind_leaves";
    case "sabr_stone_steps_clouds":
      return "light_rays";
    case "sabr_lantern_bridge_dusk":
      return "glow_motes";
    case "sabr_marble_basin_wudu":
      return "glow_motes";
    case "sabr_dawn_clouds_parting":
      return "light_rays";
    case "sabr_aurora_mountain_sky":
      return "stars";
    case "sabr_mosque_courtyard_rain_puddles":
      return "rain_storm";
    case "sabr_canyon_sunbeam_shaft":
      return "light_rays";
    case "sabr_brass_astrolabe_stars":
      return "stars";
    case "sabr_date_palm_oasis_breeze":
      return "wind_leaves";
    case "sabr_snowy_minaret_quiet":
      return "stars";
    case "sabr_golden_wheat_wind":
      return "wind_leaves";
    case "sabr_river_valley_sunrise":
      return "light_rays";
    case "sabr_stone_arch_sea_cliffs":
      return "stars";
    case "sabr_celestial_eclipse_halo":
      return "glow_motes";
    case "sabr_autumn_sanctuary_path":
      return "wind_leaves";
    case "sabr_underground_spring_cavern":
      return "glow_motes";
    case "sabr_desert_meteor_night":
      return "stars";
    case "sabr_wooden_pier_calm_lake":
      return "glow_motes";
    case "sabr_courtyard_trellis_shadows":
      return "light_rays";
    case "sabr_misty_cliff_waterfall_twin":
      return "light_rays";
    case "sabr_sandstone_pillars_dusk":
      return "glow_motes";
    case "sabr_night_lantern_courtyard_arch":
      return "glow_motes";
    case "sabr_bamboo_grove_wind_light":
      return "wind_leaves";
    case "sabr_crystal_glacier_dawn":
      return "light_rays";
    case "sabr_olive_grove_hillside":
      return "wind_leaves";
    case "sabr_ancient_sundial_sand":
      return "light_rays";
    case "sabr_marble_colonnade_reflection":
      return "glow_motes";
    case "sabr_twilight_ridge_beacons":
      return "stars";
    case "sabr_andalusian_courtyard_fountain":
      return "glow_motes";
    case "sabr_kufic_calligraphy_monolith_dawn":
      return "light_rays";
    case "sabr_zamzam_wellhead_sanctuary":
      return "glow_motes";
    case "sabr_pomegranate_orchard_sunbeams":
      return "wind_leaves";
    case "sabr_brass_compass_qibla_map":
      return "glow_motes";
    case "sabr_desert_flash_rain_bloom":
      return "light_rays";
    case "sabr_islamic_observatory_armillary":
      return "stars";
    case "sabr_waterfall_stone_arch_bridge":
      return "glow_motes";
    case "sabr_courtyard_sundial_mosaic_noon":
      return "light_rays";
    case "sabr_lantern_alley_old_medina_rain":
      return "rain_storm";
    case "sabr_coastal_lighthouse_beam_fog":
      return "stars";
    case "sabr_mountain_pass_dawn_caravan_trail":
      return "light_rays";
    case "sabr_muqarnas_honeycomb_vault_light":
      return "light_rays";
    case "sabr_wooden_waterwheel_noria_river":
      return "glow_motes";
    case "sabr_autumn_cypress_reflection_pool":
      return "wind_leaves";
    case "sabr_crystal_cave_emerald_pool":
      return "glow_motes";
    case "sabr_scroll_chest_candlelight_study":
      return "glow_motes";
    case "sabr_tidal_sandbar_moonrise_horizon":
      return "stars";
    case "sabr_cedar_ridge_snowfall_lantern":
      return "glow_motes";
    case "sabr_terracotta_rooftops_fajr_horizon":
      return "light_rays";
    case "sabr_shattering_dark_monolith_light":
      return "light_rays";
    case "sabr_woven_sadu_tent_desert_stars":
      return "stars";
    case "sabr_stepping_stones_zenith_stream":
      return "glow_motes";
    case "sabr_mashrabiya_lattice_shadow_play":
      return "light_rays";
    case "sabr_andalusian_scholar_study":
      return "glow_motes";
    case "sabr_shadirvan_wudu_pavilion":
      return "glow_motes";
    case "sabr_fajr_rooftop_minaret_skyline":
      return "light_rays";
    case "sabr_olive_terrace_golden_valley":
      return "wind_leaves";
    case "sabr_sadaqah_courtyard_alcove":
      return "glow_motes";
    case "sabr_seafront_stone_quay_dawn":
      return "stars";
    case "sabr_cedar_hearth_tea_majlis":
      return "glow_motes";
    case "sabr_gorge_stone_bridge_crossing":
      return "light_rays";
    case "sabr_night_train_window_reflection":
      return "none";
    case "sabr_desert_palm_oasis_camp":
      return "stars";
    case "sabr_cloud_summit_stone_portal":
      return "light_rays";
    case "sabr_old_medina_rain_archway":
      return "rain_storm";
    case "sabr_two_seas_barzakh_meeting":
      return "glow_motes";
    case "sabr_iznik_cobalt_arabesque_bloom":
      return "glow_motes";
    case "sabr_ikhlas_seed_outweighs_boulder":
      return "glow_motes";
    case "sabr_water_drop_carving_granite":
      return "glow_motes";
    case "sabr_ember_quenched_into_sprouts":
      return "glow_motes";
    case "sabr_labyrinth_lowering_straight_path":
      return "light_rays";
    case "sabr_khatam_16star_dome_oculus":
      return "light_rays";
    case "sabr_clockwork_melting_into_dunes":
      return "glow_motes";
    case "sabr_abyssal_crystal_geode_rays":
      return "glow_motes";
    case "sabr_unfurling_kufic_parchment_light":
      return "glow_motes";
    case "sabr_parting_storm_corridor_sea":
      return "light_rays";
    case "sabr_terraced_water_cascades_garden":
      return "glow_motes";
    case "sabr_caravanserai_courtyard_arch_well":
      return "stars";
    case "sabr_cedar_observatory_roof_terrace":
      return "stars";
    case "sabr_granada_myrtle_reflecting_pool":
      return "light_rays";
    case "sabr_bosporus_stone_pier_mist_lanterns":
      return "glow_motes";
    case "sabr_terraced_fig_orchard_stone_wall":
      return "wind_leaves";
    case "sabr_covered_souq_sunbeam_vault":
      return "light_rays";
    case "sabr_highland_meadow_wooden_footbridge":
      return "light_rays";
    case "sabr_courtyard_olive_press_stone_hearth":
      return "glow_motes";
    case "sabr_sandstone_canyon_oasis_walkway":
      return "light_rays";
    case "sabr_snowy_pine_sanctuary_steps":
      return "stars";
    case "sabr_wooden_veranda_rain_garden":
      return "rain_storm";
    case "sabr_sunrise_causeway_sea_arch":
      return "light_rays";
    case "sabr_raw_gem_polished_by_stream":
      return "glow_motes";
    case "sabr_iron_forged_sparks_anvil_dawn":
      return "glow_motes";
    case "sabr_prism_splitting_darkness_golden_rays":
      return "glow_motes";
    case "sabr_sealed_scroll_wax_breaking_light":
      return "glow_motes";
    case "sabr_dry_riverbed_flooding_emerald_life":
      return "light_rays";
    case "sabr_pendulum_stilling_into_sakina":
      return "glow_motes";
    case "sabr_rust_peeling_off_polished_heart_shield":
      return "glow_motes";
    case "sabr_single_lantern_kindling_hundred_lamps":
      return "glow_motes";
    case "sabr_wind_winnowing_chaff_from_golden_grain":
      return "wind_leaves";
    case "sabr_ice_wall_thawing_into_spring_arch":
      return "light_rays";
    case "sabr_compass_rose_mosaic_aligning_zenith":
      return "glow_motes";
    case "sabr_mirage_fading_before_true_wellspring":
      return "glow_motes";
    case "sabr_samarkand_turquoise_registan_courtyard":
      return "stars";
    case "sabr_rhodope_stone_fountain_pine_dawn":
      return "light_rays";
    case "sabr_medina_palm_well_stone_enclosure":
      return "glow_motes";
    case "sabr_fez_zellij_courtyard_cedar_eaves":
      return "light_rays";
    case "sabr_ottoman_library_domed_reading_hall":
      return "glow_motes";
    case "sabr_coastal_sea_wall_storm_breakwater":
      return "wind_leaves";
    case "sabr_desert_wadi_acacia_starlight_camp":
      return "stars";
    case "sabr_terraced_lavender_hillside_stone_path":
      return "wind_leaves";
    case "sabr_limestone_aqueduct_olive_valley":
      return "light_rays";
    case "sabr_covered_wooden_bridge_autumn_river":
      return "wind_leaves";
    case "sabr_misty_bamboo_stone_lantern_walkway":
      return "glow_motes";
    case "sabr_high_altitude_observatory_stone_terrace":
      return "stars";
    case "sabr_pearl_forming_inside_deep_shell":
      return "glow_motes";
    case "sabr_cracked_ceramic_mended_with_liquid_gold":
      return "glow_motes";
    case "sabr_anchor_holding_fast_in_tempest_waves":
      return "light_rays";
    case "sabr_olive_oil_lamp_glass_niche_ayah_verse":
      return "glow_motes";
    case "sabr_roots_drinking_hidden_underground_aquifer":
      return "glow_motes";
    case "sabr_storm_lightning_revealing_mountain_citadel":
      return "light_rays";
    case "sabr_sandstorm_clearing_over_inscribed_waystone":
      return "light_rays";
    case "sabr_golden_rain_reviving_barren_terraces":
      return "rain_storm";
    case "sabr_twin_lantern_bridges_uniting_chasm":
      return "glow_motes";
    case "sabr_celestial_sundial_rings_locking_qibla":
      return "glow_motes";
    case "sabr_thorn_brambles_parting_for_illuminated_path":
      return "light_rays";
    case "sabr_dew_drop_on_leaf_reflecting_dawn_arch":
      return "glow_motes";
    case "sabr_cordoba_red_white_double_arch_hall":
      return "light_rays";
    case "sabr_balkan_stone_clocktower_fountain_square":
      return "stars";
    case "sabr_alhambra_partal_portico_mirror_pool":
      return "glow_motes";
    case "sabr_silk_road_brick_caravanserai_iwans":
      return "stars";
    case "sabr_bosporus_marble_quay_minaret_mist":
      return "light_rays";
    case "sabr_atlas_cedar_snow_ridge_stone_shelter":
      return "light_rays";
    case "sabr_granite_sea_lighthouse_causeway_dusk":
      return "wind_leaves";
    case "sabr_damascus_courtyard_citron_fountain_tiles":
      return "light_rays";
    case "sabr_wadi_sandstone_siq_lantern_passage":
      return "stars";
    case "sabr_terraced_tea_hills_misty_wooden_pavilion":
      return "glow_motes";
    case "sabr_ancient_manuscript_bindery_arch_alcove":
      return "light_rays";
    case "sabr_oasis_qanat_stone_channel_palm_grove":
      return "glow_motes";
    case "sabr_brass_mizan_scales_settling_equilibrium":
      return "glow_motes";
    case "sabr_kufic_bismillah_light_ribbons_arch":
      return "glow_motes";
    case "sabr_eclipse_corona_revealing_golden_ring":
      return "stars";
    case "sabr_dry_olive_branch_budding_emerald_leaves":
      return "glow_motes";
    case "sabr_obsidian_mirror_wiping_clear_reflection":
      return "glow_motes";
    case "sabr_seven_concentric_courtyard_arches_infinity":
      return "light_rays";
    case "sabr_raindrops_on_still_pond_golden_rings":
      return "rain_storm";
    case "sabr_heavy_iron_gate_unbolting_to_orchard_dawn":
      return "light_rays";
    case "sabr_sinking_sand_vs_firm_bedrock_pillars":
      return "wind_leaves";
    case "sabr_woven_golden_threads_mending_torn_cloth":
      return "glow_motes";
    case "sabr_lantern_beacon_piercing_dense_sea_fog":
      return "light_rays";
    case "sabr_crystalline_geode_opening_inner_noor":
      return "glow_motes";
    case "sabr_kairouan_great_mosque_ribbed_courtyard":
      return "light_rays";
    case "sabr_fez_al_qarawiyyin_emerald_tiled_court":
      return "glow_motes";
    case "sabr_isfahan_shah_mosaic_cobalt_iwan":
      return "stars";
    case "sabr_plovdiv_old_town_cobble_baywindow_lane":
      return "stars";
    case "sabr_yemen_shibam_mudbrick_tower_terrace":
      return "stars";
    case "sabr_sinai_granite_summit_dawn_overlook":
      return "light_rays";
    case "sabr_marrakech_koutoubia_orange_grove_walk":
      return "wind_leaves";
    case "sabr_bosphorus_wooden_yali_pier_lantern_fog":
      return "glow_motes";
    case "sabr_granada_generalife_cypress_water_stair":
      return "glow_motes";
    case "sabr_pamir_stone_caravan_pass_starry_camp":
      return "stars";
    case "sabr_mediterranean_olive_press_stone_vault":
      return "light_rays";
    case "sabr_kashgar_brick_bazaar_arched_skylight":
      return "light_rays";
    case "sabr_hourglass_amber_sand_turning_to_stars":
      return "stars";
    case "sabr_iron_chains_shattering_into_gold_motes":
      return "glow_motes";
    case "sabr_cracked_desert_clay_blooming_spring":
      return "glow_motes";
    case "sabr_brass_astrolabe_rings_aligning_noor":
      return "stars";
    case "sabr_storm_clouds_parting_to_fajr_horizon":
      return "light_rays";
    case "sabr_ancient_stone_bridge_across_dark_chasm":
      return "glow_motes";
    case "sabr_twin_lantern_flame_multiplying_darkness":
      return "glow_motes";
    case "sabr_carved_marble_fountain_overflowing_tiers":
      return "glow_motes";
    case "sabr_weathered_cedar_roots_anchoring_cliff":
      return "wind_leaves";
    case "sabr_ink_drop_blooming_geometric_rosette":
      return "glow_motes";
    case "sabr_mountain_tunnel_opening_to_emerald_valley":
      return "light_rays";
    case "sabr_crescent_hilal_rising_over_calm_dunes":
      return "stars";
    case "sabr_bukhara_kalyan_brick_arcade_twilight":
      return "stars";
    case "sabr_edirne_selimiye_marble_courtyard_rain":
      return "glow_motes";
    case "sabr_mostar_stone_arch_river_mist_dawn":
      return "light_rays";
    case "sabr_tombouctou_sankore_earth_library_court":
      return "stars";
    case "sabr_qatar_fanar_spiral_minaret_seafront":
      return "stars";
    case "sabr_rhodope_trigrad_gorge_stone_bridge_fog":
      return "light_rays";
    case "sabr_jerusalem_al_aqsa_olive_terrace_sunrise":
      return "light_rays";
    case "sabr_aleppo_citadel_limestone_ramp_dusk":
      return "stars";
    case "sabr_khiva_ichan_qala_turquoise_tower_lane":
      return "glow_motes";
    case "sabr_sarajevo_bascarsija_sebilj_lantern_evening":
      return "stars";
    case "sabr_wadi_rum_red_sandstone_canyon_camp":
      return "stars";
    case "sabr_malacca_straits_wooden_veranda_monsoon":
      return "wind_leaves";
    case "sabr_calligraphy_reed_pen_tracing_noor_arc":
      return "glow_motes";
    case "sabr_locked_brass_padlock_opening_golden_rays":
      return "light_rays";
    case "sabr_single_seed_sprouting_through_dark_rock":
      return "light_rays";
    case "sabr_stormy_waves_calming_into_mirror_horizon":
      return "glow_motes";
    case "sabr_falling_autumn_leaves_revealing_evergreen_pine":
      return "wind_leaves";
    case "sabr_ancient_waterwheel_turning_golden_channels":
      return "glow_motes";
    case "sabr_dark_cloud_veil_dissolving_over_full_moon":
      return "stars";
    case "sabr_stone_labyrinth_illuminating_straight_path":
      return "light_rays";
    case "sabr_forged_steel_quenched_rising_steam_glow":
      return "glow_motes";
    case "sabr_twin_buckets_well_rope_lifting_pure_water":
      return "glow_motes";
    case "sabr_broken_pottery_shards_forming_mosaic_star":
      return "glow_motes";
    case "sabr_lighthouse_fresnel_beam_sweeping_night_sea":
      return "stars";
    case "sabr_bukhara_kalyan_brick_minaret_dawn":
      return "light_rays";
    case "sabr_edirne_selimiye_stained_glass_arcade":
      return "light_rays";
    case "sabr_tarim_hadhramaut_whitewashed_lime_courtyard":
      return "stars";
    case "sabr_sarajevo_bascarsija_copper_lane_dusk":
      return "glow_motes";
    case "sabr_nizwa_oman_fort_ochre_terrace_palm":
      return "wind_leaves";
    case "sabr_cordoba_madinat_al_zahra_marble_colonnade":
      return "light_rays";
    case "sabr_konya_karatay_turquoise_tile_portal":
      return "glow_motes";
    case "sabr_cappadocia_tuff_stone_arch_valley_fajr":
      return "light_rays";
    case "sabr_algiers_casbah_white_stepped_archway":
      return "stars";
    case "sabr_khiva_ichan_qala_carved_pillar_hall":
      return "light_rays";
    case "sabr_levant_cedar_terrace_rain_portico":
      return "glow_motes";
    case "sabr_rhodope_wooden_mosque_snow_courtyard":
      return "stars";
    case "sabr_brass_sundial_shadow_sweeping_prayer_arc":
      return "light_rays";
    case "sabr_millstone_grinding_wheat_into_golden_flour":
      return "glow_motes";
    case "sabr_sealed_scroll_unfurling_emerald_noor":
      return "glow_motes";
    case "sabr_river_carving_canyon_through_granite":
      return "light_rays";
    case "sabr_compass_rose_locking_true_north_stars":
      return "stars";
    case "sabr_desert_acacia_blossoming_after_night_rain":
      return "glow_motes";
    case "sabr_obsidian_anvil_forging_glowing_steel":
      return "glow_motes";
    case "sabr_arched_aqueduct_carrying_pure_stream":
      return "light_rays";
    case "sabr_lattice_mashrabiya_casting_star_mandala":
      return "light_rays";
    case "sabr_mountain_spring_filling_stone_cistern":
      return "glow_motes";
    case "sabr_golden_plummet_line_aligning_stone_arch":
      return "light_rays";
    case "sabr_dawn_mist_lifting_from_still_fjord":
      return "light_rays";
    case "sabr_tunis_zaytuna_limestone_colonnade_fajr":
      return "light_rays";
    case "sabr_bursa_green_tiled_arcade_snow_dusk":
      return "glow_motes";
    case "sabr_nizwa_oman_fort_ochre_terrace_sunrise":
      return "light_rays";
    case "sabr_granada_albaicin_whitewash_cistern_lane":
      return "stars";
    case "sabr_lahore_badshahi_red_sandstone_courtyard_dawn":
      return "light_rays";
    case "sabr_shumen_tombul_stone_courtyard_autumn":
      return "wind_leaves";
    case "sabr_chefchaouen_indigo_stepped_archway_twilight":
      return "stars";
    case "sabr_qom_brick_caravanserai_vaulted_gallery_night":
      return "glow_motes";
    case "sabr_zanzibar_coral_stone_veranda_ocean_dawn":
      return "light_rays";
    case "sabr_cappadocia_tuff_stone_valley_terrace_stars":
      return "stars";
    case "sabr_algiers_casbah_arched_gallery_sea_breeze":
      return "light_rays";
    case "sabr_pirin_granite_alpine_spring_pine_dawn":
      return "light_rays";
    case "sabr_golden_key_unlocking_carved_cedar_gate":
      return "light_rays";
    case "sabr_deep_ocean_trench_rising_noor_column":
      return "glow_motes";
    case "sabr_stone_arch_keystone_locking_into_place":
      return "glow_motes";
    case "sabr_parched_salt_flat_blooming_emerald_oasis":
      return "light_rays";
    case "sabr_dark_eclipse_parting_into_radiant_dawn":
      return "stars";
    case "sabr_copper_sundial_gnomon_sweeping_prayer_arc":
      return "light_rays";
    case "sabr_woven_silk_loom_threads_forming_star_pattern":
      return "glow_motes";
    case "sabr_heavy_storm_anvil_clouds_clearing_rainbow_arch":
      return "light_rays";
    case "sabr_carved_marble_qanat_water_filling_dry_basins":
      return "glow_motes";
    case "sabr_iron_scales_dust_blowing_away_golden_leaf":
      return "glow_motes";
    case "sabr_night_desert_dunes_compass_beam_north":
      return "stars";
    case "sabr_shattered_obsidian_wall_revealing_emerald_garden":
      return "light_rays";
    case "sabr_granada_generalife_cypress_water_stairway":
      return "glow_motes";
    case "sabr_istanbul_suleymaniye_courtyard_rain_arches":
      return "glow_motes";
    case "sabr_marrakech_koutoubia_ochre_orange_grove_dusk":
      return "wind_leaves";
    case "sabr_cairo_ibn_tulun_spiral_minaret_courtyard":
      return "light_rays";
    case "sabr_djenne_earth_archway_palm_dawn":
      return "light_rays";
    case "sabr_damascus_umayyad_gold_mosaic_arcade":
      return "light_rays";
    case "sabr_shumen_tombul_blue_tile_courtyard_spring":
      return "wind_leaves";
    case "sabr_qayrawan_aghlabid_stone_cistern_moonlight":
      return "stars";
    case "sabr_sanaa_alabaster_qamariya_window_terrace":
      return "glow_motes";
    case "sabr_aleppo_stone_vaulted_khan_courtyard_lanterns":
      return "glow_motes";
    case "sabr_samarkand_shah_i_zinda_azure_stairway":
      return "stars";
    case "sabr_pirin_pine_valley_timber_veranda_fajr":
      return "light_rays";
    case "sabr_brass_water_clock_clepsydra_steady_drops":
      return "glow_motes";
    case "sabr_cedar_roots_anchoring_mountain_cliff":
      return "light_rays";
    case "sabr_woven_loom_threads_forming_geometric_star":
      return "glow_motes";
    case "sabr_stone_keystone_locking_grand_arch":
      return "light_rays";
    case "sabr_alabaster_qamariya_prism_sweeping_floor":
      return "light_rays";
    case "sabr_desert_well_bucket_rising_sparkling_water":
      return "light_rays";
    case "sabr_raindrops_carving_concentric_ripples_basalt":
      return "stars";
    case "sabr_parchment_calligraphy_inkwell_blooming_gold":
      return "glow_motes";
    case "sabr_snowmelt_brook_awakening_alpine_meadow":
      return "light_rays";
    case "sabr_brass_astrolabe_rings_aligning_crescent":
      return "stars";
    case "sabr_olive_press_mill_streaming_amber_oil":
      return "glow_motes";
    case "sabr_morning_sun_piercing_storm_cloud_canyon":
      return "light_rays";
    // Pack 13
    case "sabr_alhambra_reflecting_myrtle_pool":
    case "sabr_desert_qanat_underground_aqueduct":
    case "sabr_damascus_jasmine_courtyard_fountain":
    case "sabr_basalt_canyon_flash_waterfall":
    case "sabr_kufic_brass_lantern_octagon_glow":
    case "sabr_parchment_inkwell_reed_qalam_dawn":
    case "sabr_geometric_marble_mihrab_candle_niche":
    case "sabr_bamboo_water_spout_stone_basin":
    case "sabr_snowbound_stone_caravanserai_gate":
    case "sabr_terracotta_windcatcher_badgir_dusk":
    case "sabr_samarkand_turquoise_ribbed_dome_vault":
    case "sabr_alhambra_reflection_myrtle_court":
    case "sabr_ottoman_tulip_iznik_alcove":
    case "sabr_desert_well_bucket_rope_oasis":
    case "sabr_kufic_scroll_unrolling_light":
    case "sabr_terraced_olive_stone_lanterns":
    case "sabr_sunken_garden_stepwell_arches_moon":
    case "sabr_split_boulder_emerald_sapling":
    case "sabr_mosaic_fountain_eight_rivers":
      return "glow_motes";
    case "sabr_brass_pendulum_time_sanctuary":
    case "sabr_samarkand_turquoise_ribbed_dome":
    case "sabr_sunken_garden_stepwell_arches":
    case "sabr_fig_tree_stone_wall_morning_dew":
    case "sabr_sunlit_forest_canopy_cathedral":
    case "sabr_splitting_boulder_emerald_sprout":
    case "sabr_misty_fjord_mirror_peaks_fajr":
    case "sabr_wadi_sandstone_slot_cascade":
    case "sabr_cedar_bridge_cloud_sea_summit":
    case "sabr_stained_glass_qamar_rosette":
    case "sabr_snow_melt_crocus_brook_spring":
    case "sabr_library_astrolabe_celestial_globe":
    case "sabr_limestone_grotto_skylight_beam":
    case "sabr_minaret_balcony_horizon_clouds":
    case "sabr_golden_portal_stairway_mist":
      return "light_rays";
    case "sabr_olive_press_millstone_harvest":
    case "sabr_cedar_bridge_autumn_gorge_mist":
    case "sabr_windswept_dune_ridge_sunrise_ray":
    case "sabr_fig_tree_stone_wall_asr_breeze":
      return "wind_leaves";
    case "sabr_salt_flat_sky_mirror_horizon":
    case "sabr_desert_star_trails_sand_arch":
    case "sabr_eclipse_diamond_ring_horizon":
    case "sabr_brass_hourglass_constellation_vault":
    case "sabr_basalt_sea_stack_moonbeam":
    case "sabr_caravanserai_courtyard_hearth":
    case "sabr_midnight_fjord_starlight_mirror":
      return "stars";
    case "sabr_storm_waves_breakwater_beacon":
    case "sabr_courtyard_rain_chain_copper_cups":
    case "sabr_rain_courtyard_copper_spout_chain":
      return "rain_storm";
  }
}

const SCENIC_CAMERA_ROTATION: readonly Sabr2DCameraMove[] = [
  "wide_to_hero",
  "hero_medium_focus",
  "action_closeup_frame",
  "tracking_stride_follow",
  "slow_push_in",
  "parallax_drift",
  "low_angle_rise",
  "tilt_up_sky",
  "steady_contemplate",
  "dramatic_whip_pan",
];

const VOID_CAMERA_ROTATION: readonly Sabr2DCameraMove[] = [
  "steady_contemplate",
  "hero_medium_focus",
  "slow_push_in",
  "action_closeup_frame",
  "tilt_up_sky",
  "wide_to_hero",
];

const WALKING_ACTIONS_SET: ReadonlySet<string> = new Set([
  "walk_storm",
  "walk_suitcase",
  "climb_burden",
  "lantern_walk",
  "walk_courtyard_brisk",
  "guide_elder_across_bridge",
  "step_across_threshold",
  "walk_lantern_procession",
  "walk_fajr_mosque_path",
  "carry_lantern_across_arch",
]);

const INTIMATE_PROP_ACTIONS_SET: ReadonlySet<string> = new Set([
  "make_wudu_shadirvan",
  "give_sadaqah_chest",
  "write_reflection_qalam",
  "pour_tea_hospitality",
  "plant_olive_sapling",
  "share_dates_iftar",
  "study_celestial_astrolabe",
  "weigh_just_balance",
  "bind_leather_manuscript",
  "tend_lantern_wick",
  "inspect_compass_qibla",
  "carve_wooden_rahle",
  "mend_stone_courtyard_wall",
  "unseal_wisdom_scroll",
  "sharpen_reed_qalam",
  "roll_calligraphy_scroll",
  "weave_palm_prayer_mat",
  "tie_travel_satchel",
  "fold_clean_garment",
  "light_oil_candle_study",
  "plant_date_palm_seed",
  "trim_olive_branch",
  "sketch_geometric_star",
  "polish_brass_astrolabe",
  "roll_out_scroll_map",
  "cradle_healing_bowl",
  "inscribe_stone_ayah",
  "shelter_sapling_wind",
  "offer_water_cup",
  "arrange_mosque_sandals",
  "read_mushaf",
  "turn_from_phone",
]);

const MEDIUM_INTERACTION_ACTIONS_SET: ReadonlySet<string> = new Set([
  "console_brother_shoulder",
  "set_down_burden_relief",
  "open_sanctuary_doors",
  "knock_sanctuary_gate",
  "lift_shield_steady",
  "release_heavy_chains",
  "plant_beacon_lantern",
  "gaze_horizon_contemplate",
  "draw_well_water",
  "sweep_sanctuary_courtyard",
  "light_courtyard_lantern",
  "pour_clay_jug_water",
  "unroll_prayer_rug",
  "harvest_olive_basket",
  "offer_warm_bread_basket",
  "carry_scholar_book_stack",
  "check_brass_sundial",
  "offer_warm_bread",
  "water_courtyard_sapling",
  "hang_courtyard_lantern",
  "water_olive_sapling",
  "hold_lantern_high",
  "share_water_traveler",
  "read_hanging_wall_scroll",
  "dust_off_mosque_threshold",
  "pour_olive_oil_lamp",
  "gather_harvest_figs",
  "shelter_sapling_from_wind",
  "kindle_courtyard_brazier",
  "seal_trust_amanah_chest",
  "clear_desert_waymarker",
  "mend_courtyard_arch_stone",
  "pour_rainwater_stone_trough",
  "unfold_clean_sajjadah_arch",
  "open_knowledge_book_chest",
  "tend_pomegranate_orchard_branch",
  "sweep_fallen_leaves_path",
  "draw_zamzam_stone_well",
  "hang_mosque_arch_qandil",
  "inscribe_parchment_kitab",
  "distribute_grain_sadaqah",
  "secure_caravan_tent_peg",
  "shield_flame_lantern_wind",
  "fold_sajjadah_after_salah",
  "pour_incense_bakhoor_censer",
  "carve_arch_muqarnas_stone",
  "arrange_lanterns_ramadan_steps",
  "untie_travel_scroll_covenant",
  "rinse_hands_marble_fountain",
  "trim_courtyard_wick_scissors",
  "pour_honey_healing_jar",
  "roll_caravan_prayer_scroll",
  "brace_mountain_staff_wind",
  "offer_date_bowl_guest",
  "mark_qibla_stone_sundial",
  "hang_prayer_beads_niche",
  "pour_rosewater_guest_hands",
  "trim_courtyard_pomegranate_bough",
  "inscribe_brass_astrolabe_plate",
  "raise_sanctuary_banner_lamp",
  "offer_warm_milk_traveler",
  "sight_qibla_astrolabe",
  "water_courtyard_jasmine",
  "mend_woven_prayer_mat",
  "hoist_archway_crescent_lamp",
  "weigh_honest_saffron_scale",
  "plant_olive_sapling_terrace",
  "carve_cedar_mihrab_panel",
  "pour_saffron_tea_samovar",
  "unfurl_library_codex_scroll",
  "tend_courtyard_fountain_basin",
  "raise_fajr_lantern_minaret",
  "arrange_orphan_eid_parcel",
  "polish_brass_mihrab_candelabra",
  "sweep_marble_masjid_colonnade",
  "offer_saffron_dates_tray",
  "align_brass_qibla_sundial",
  "fold_velvet_masjid_curtain",
  "carry_clay_water_amphora",
  "unfurl_green_mosque_banner",
  "light_courtyard_tall_torch",
  "pour_oasis_well_bucket",
  "inscribe_cedar_arch_beam",
  "tend_courtyard_rose_trellis",
  "offer_warm_barley_bowl",
  "pour_brass_ablution_ewer",
  "unfurl_emerald_mihrab_runner",
  "hang_star_pierced_qandil",
  "carve_muqarnas_stone_niche",
  "tend_courtyard_fig_trellis",
  "offer_warm_lentil_bowl",
  "pour_brass_zamzam_flask",
  "unfurl_saffron_quran_cloth",
  "kindle_brass_mihrab_candelabra",
  "inscribe_marble_arch_medallion",
  "tend_courtyard_pomegranate_trellis",
  "offer_warm_dates_milk_tray",
  "sight_brass_mariner_astrolabe",
  "knead_charity_barley_loaf",
  "string_courtyard_ramadan_lanterns",
  "restore_kufic_mosaic_tile",
  "unfurl_traveler_sajjadah_rug",
  "pour_rosewater_guest_basin",
  "lower_brass_sanctuary_chandelier",
  "measure_charity_saffron_grain",
  "draft_muqarnas_plumb_arch",
  "unbind_scroll_library_ribbon",
  "water_courtyard_pomegranate_roots",
  "pass_warm_honey_milk_goblet",
  "polish_brass_astrolabe_disc",
  "sweep_sanctuary_marble_steps",
  "kindle_olive_wood_brazier",
  "arrange_walnut_qalamdan_case",
  "water_pomegranate_sapling",
  "offer_warm_honey_milk_cup",
  "polish_copper_courtyard_ewer",
  "unroll_damascus_silk_banner",
  "kindle_ceramic_courtyard_lamp",
  "carve_sandstone_arch_rosette",
  "water_courtyard_citrus_sapling",
  "offer_warm_fig_walnut_platter",
  "trim_courtyard_olive_lamp_wick",
  "inscribe_kufic_parchment_folio",
  "weave_emerald_mihrab_tassel",
  "inspect_marble_qibla_compass",
  "fill_copper_sabil_water_cup",
  "share_warm_spiced_ginger_tea",
  "wind_brass_minaret_lantern_cord",
  "polish_emerald_mizan_pans",
  "unroll_damascus_silk_quran_wrap",
  "pour_cardamom_qahwa_dallah",
  "tend_courtyard_cypress_sapling",
  "offer_warm_almond_fig_platter",
  "ignite_brass_incense_mabkhara",
  "draw_celestial_qibla_azimuth",
  "fold_woven_silk_prayer_cloth",
  "pour_mint_hospitality_teapot",
  "prune_courtyard_olive_bough",
  "offer_warm_saffron_milk_bowl",
  "weave_reed_prayer_mat",
  "pour_orange_blossom_carafe",
  "hang_emerald_mihrab_curtain",
  "calibrate_brass_mizan_scale",
  "inlay_mother_of_pearl_rahle",
  "offer_chilled_pomegranate_goblets",
  "pour_saffron_rosewater_ewer",
  "kindle_pierced_bronze_fanous",
  "unroll_illuminated_waqf_scroll",
  "trim_courtyard_myrtle_hedge",
  "arrange_gilded_tasbih_tray",
  "offer_warm_pistachio_baklava_tray",
  "pour_damascus_copper_samovar",
  "inscribe_gilded_thuluth_levha",
  "hang_turquoise_mosaic_lantern",
  "trim_courtyard_pomegranate_roots",
  "polish_silver_qibla_sundial",
  "offer_warm_sesame_kaak_basket",
  "ring_brass_sabil_water_bell",
  "stack_cedar_iftar_date_baskets",
  "trim_amber_mihrab_wick_shears",
  "sweep_marble_sahn_rainwater",
  "open_inlaid_compass_qibla_box",
  "offer_steaming_barley_broth_bowl",
  "gild_quran_margin_leaf",
  "hang_damascus_courtyard_fanous",
  "pour_chamomile_hospitality_ewer",
  "trim_courtyard_laurel_hedge",
  "align_brass_sundial_gnomon",
  "offer_warm_fig_honey_chalice",
  "hang_crescent_well_bucket",
  "brush_kufic_gold_leaf",
  "unfurl_fajr_courtyard_awning",
  "pour_spearmint_brass_teapot",
  "kindle_crescent_sandstone_brazier",
  "offer_steaming_saffron_rice_platter",
  "ladle_almond_rose_sharbat",
  "illuminate_andalus_sura_medallion",
  "suspend_amber_glass_mosque_globe",
  "prune_courtyard_fig_bough",
  "tune_brass_astrolabe_reticle",
  "offer_warm_cardamom_dates_platter",
  "polish_emerald_astrolabe_ring",
  "pour_pomegranate_blossom_syrup",
  "weave_amber_prayer_tasbih",
  "illuminate_lapis_muhaqqaq_mushaf",
  "kindle_jade_courtyard_mishkat",
  "offer_warm_fig_walnut_maamoul_tray",
  "pour_cardamom_rose_dallah",
  "polish_bukhara_turquoise_dome_finial",
  "inscribe_cordoba_gold_thuluth_panel",
  "hoist_damascus_amber_qandil",
  "water_courtyard_citrus_sapling",
  "offer_warm_honey_sesame_halwa_tray",
  "carve_olivewood_rosette_panel",
  "fill_copper_ablution_pitcher",
  "pour_cardamom_saffron_elixir",
  "hang_emerald_glass_qandil",
  "unroll_astronomy_star_chart",
  "offer_warm_pomegranate_bowl",
  "wind_courtyard_sand_clepsydra",
  "pour_hibiscus_courtyard_carafe",
  "align_cedar_mihrab_plumb_bob",
  "dust_gilded_quran_rahle",
  "kindle_turquoise_mosaic_fanous",
  "offer_warm_almond_halwa_platter",
  "calibrate_brass_meridian_orrery",
  "pour_rosewater_crystal_flagon",
  "trim_cedar_mashrabiya_lattice",
  "ink_gilded_naskh_folio",
  "kindle_sapphire_mihrab_qandil",
  "offer_warm_pistachio_qatayef_tray",
  "pour_saffron_honey_samovar",
  "gild_samarkand_lapis_tile",
  "hoist_qayrawan_brass_chandelier",
  "tend_courtyard_date_sapling",
  "calibrate_qibla_armillary_sphere",
  "offer_warm_fig_sesame_tray",
  "carve_cordoba_alabaster_arch",
  "pour_clove_orange_tea_samovar",
  "adjust_baghdad_water_astrolabe",
  "bind_cordoba_gold_mushaf_spine",
  "raise_alabaster_mihrab_lamp",
  "offer_warm_cordoba_honey_halwa",
  "engrave_fez_cedar_octagram",
  "pour_fez_mint_saffron_teapot",
  "sight_qayrawan_meridian_dial",
  "illuminate_fez_maghribi_folio",
  "hoist_fez_emerald_courtyard_qandil",
  "serve_warm_almond_honey_sfouf",
  "align_brass_qibla_armillary",
  "steep_damascus_mint_samovar_kettle",
  "carve_iznik_octagram_tile",
  "bind_gilded_hadith_codex",
  "raise_emerald_courtyard_fanous",
  "present_warm_saffron_dates_sofra",
  "calibrate_cordoba_brass_sundial",
  "pour_damascus_orange_blossom_ewer",
  "inlay_cedar_muqarnas_star",
  "unfurl_kufic_scroll_lectern",
  "hoist_cordoba_crescent_qandil",
  "serve_warm_pistachio_halwa_sofra",
  "tune_fez_brass_water_astrolabe",
  "pour_aleppo_pomegranate_sherbet_urn",
  "carve_fez_zellige_star_plaque",
  "illuminate_maghribi_mushaf_desk",
  "hoist_qarawiyyin_bronze_fanous",
  "offer_warm_almond_briouat_sofra",
  "inlay_alhambra_cedar_muqarnas",
  "pour_isfahan_saffron_quince_samovar",
  "align_granada_brass_qibla_quadrant",
  "gild_andalusi_parchment_codex",
  "hoist_alhambra_pierced_amber_qandil",
  "offer_warm_walnut_date_maqrud_sofra",
  "tune_granada_brass_celestial_globe",
  "pour_isfahan_rose_saffron_samovar",
  "carve_alhambra_muqarnas_plaque",
  "bind_granada_andalusi_codex",
  "hoist_alhambra_cobalt_qandil",
  "offer_warm_fig_pistachio_maqrud_sofra",
  "sight_samarkand_sextant_meridian",
  "pour_cairo_hibiscus_brass_ewer",
  "inlay_bukhara_turquoise_star_tile",
  "bind_cairo_mamluk_gilded_mushaf",
  "hoist_sultan_hassan_amber_qandil",
  "offer_samarkand_apricot_pistachio_sofra",
  "align_damascus_umayyad_sundial_arch",
  "pour_damascus_tamarind_copper_pitcher",
  "carve_cordoba_ivory_muqarnas_casket",
  "illuminate_damascus_emerald_mushaf",
  "hoist_cordoba_mezquita_bronze_chandelier",
  "offer_damascus_pistachio_baklava_sofra",
  "align_maragheh_mural_quadrant_arc",
  "pour_mosul_inlaid_rosewater_ewer",
  "carve_alquds_olivewood_arch_panel",
  "illuminate_kufa_parchment_mushaf",
  "hoist_alquds_olive_oil_qandil",
  "offer_alquds_sesame_kaak_sofra",
  "calibrate_toledo_brass_astrolabe_stand",
  "pour_sanaa_sidr_qishr_dallah",
  "carve_tlemcen_cedar_muqarnas_arch",
  "illuminate_shiraz_rose_gold_mushaf",
  "hoist_tlemcen_pierced_bronze_qandil",
  "offer_sanaa_sidr_honey_dates_sofra",
  "calibrate_palermo_brass_astrolabe_disc",
  "pour_sanaa_spiced_qishr_dallah",
  "carve_sanaa_qamariya_alabaster_arch",
  "illuminate_timbuktu_sankore_mushaf",
  "hoist_edirne_selimiye_tulip_qandil",
  "offer_edirne_almond_halva_sofra",
  "calibrate_fustat_brass_astrolabe_stand",
  "pour_shiraz_rosewater_crystal_ewer",
  "inlay_kashan_lusterware_mihrab_tile",
  "illuminate_shiraz_gold_border_mushaf",
  "hoist_tlemcen_cedar_arch_qandil",
  "offer_tlemcen_almond_honey_sofra",
  "calibrate_merv_brass_armillary_sphere",
  "pour_nizwa_copper_kahwa_dallah",
  "carve_marrakech_cedar_zellij_panel",
  "illuminate_sarajevo_gazi_mushaf",
  "hoist_marrakech_koutoubia_pierced_qandil",
  "offer_nizwa_saffron_halwa_sofra",
  "align_merv_sanjar_armillary_sphere",
  "pour_muscat_copper_luban_dallah",
  "carve_aleppo_limestone_muqarnas_arch",
  "illuminate_tabriz_cobalt_gold_mushaf",
  "hoist_tabriz_cobalt_bronze_qandil",
  "offer_muscat_kahwa_khalas_sofra",
  "calibrate_merv_hydrostatic_wisdom_scale",
  "pour_yazd_saffron_pomegranate_samovar",
  "inlay_bursa_emerald_hexagonal_tile",
  "illuminate_chinguetti_sahara_mushaf",
  "hoist_yazd_badgir_turquoise_qandil",
  "offer_chinguetti_mint_tea_dates_sofra",
  "calibrate_mardin_artuqid_water_clock",
  "pour_mardin_saffron_cardamom_dallah",
  "inlay_khiva_majolica_turquoise_tile",
  "illuminate_harar_acacia_manuscript",
  "hoist_multan_kashigari_cobalt_qandil",
  "offer_harar_spiced_qishr_dates_sofra",
  "calibrate_khiva_majolica_sundial_pillar",
  "pour_lahore_brass_kahwa_samovar",
  "inlay_lahore_wazir_kashi_mosaic",
  "illuminate_tarim_hadrami_mushaf",
  "hoist_seville_giralda_bronze_qandil",
  "offer_tarim_sidr_honey_dates_sofra",
  "calibrate_rayy_khujandi_mural_sextant",
  "pour_sivas_copper_linden_samovar",
  "inlay_sivas_gok_medrese_turquoise_tile",
  "illuminate_zabid_ashair_mushaf",
  "hoist_zanzibar_coral_arch_qandil",
  "offer_zabid_spiced_qahwa_dates_sofra",
  "calibrate_sivas_seljuk_meridian_sundial",
  "pour_kashgar_jade_cardamom_samovar",
  "carve_lamu_coral_teak_lintel",
  "illuminate_ghardaia_oasis_manuscript",
  "hoist_sivas_gok_medrese_qandil",
  "offer_lamu_clove_kahawa_dates_sofra",
  "calibrate_samarra_malwiya_azimuth_dial",
  "pour_amasya_tin_copper_sage_samovar",
  "inlay_balkh_lapis_octagon_tile",
  "illuminate_balkh_kufic_mushaf",
  "hoist_kilwa_coral_dome_qandil",
  "offer_kilwa_spiced_clove_qahwa_sofra",
  "calibrate_qazvin_celestial_meridian_ring",
  "pour_mostar_hammered_copper_linden_ibrik",
  "inlay_tunis_zaytuna_cobalt_star_tile",
  "illuminate_ghadames_oasis_parchment_mushaf",
  "hoist_tunis_zaytuna_courtyard_qandil",
  "offer_mostar_walnut_baklava_tea_sofra",
  "calibrate_balkh_lapis_meridian_astrolabe",
  "pour_amasya_copper_mint_samovar",
  "inlay_meknes_emerald_zellij_arch",
  "illuminate_kano_indigo_manuscript",
  "hoist_meknes_bab_mansour_qandil",
  "offer_kano_ginger_dates_sofra",
  "calibrate_divrigi_carved_sandstone_sundial",
  "pour_shibam_earthen_spiced_qishr_dallah",
  "inlay_djerba_turquoise_courtyard_arch_tile",
  "illuminate_djerba_whitewashed_mushaf_lectern",
  "hoist_nablus_olive_glass_sanctuary_qandil",
  "offer_shibam_date_honey_qishr_sofra",
  "calibrate_ghazni_marble_celestial_astrolabe",
  "pour_diriyah_brass_cardamom_dallah",
  "inlay_tetouan_turquoise_zellij_panel",
  "illuminate_sohar_frankincense_mushaf",
  "hoist_tetouan_andalusian_qandil",
  "offer_sohar_halwa_kahwa_sofra",
  "calibrate_erzurum_basalt_solar_quadrant",
  "pour_kerman_copper_saffron_samovar",
  "inlay_kerman_turquoise_qanat_tile",
  "illuminate_sfax_olivewood_mushaf",
  "hoist_sfax_aghlabid_courtyard_qandil",
  "offer_prizren_filigree_halva_sofra",
  "calibrate_bidar_silver_bidri_astrolabe",
  "pour_srinagar_copper_kahwa_samovar",
  "inlay_sheki_stained_shebeke_lattice",
  "illuminate_derbent_caspian_mushaf",
  "hoist_sheki_jewel_sanctuary_qandil",
  "offer_srinagar_walnut_kahwa_sofra",
  "calibrate_diyarbakir_basalt_solar_dial",
  "pour_berat_copper_ibrik_kahwa",
  "inlay_thatta_cobalt_kashi_star",
  "illuminate_agadez_sahel_mushaf",
  "hoist_thatta_kashi_sanctuary_qandil",
  "offer_berat_walnut_fig_sofra",
  "calibrate_kayseri_tufa_solar_astrolabe",
  "pour_travnik_copper_djezva_kahwa",
  "inlay_kayseri_turquoise_seljuk_tile",
  "illuminate_sousse_ribat_mushaf",
  "hoist_bijapur_basalt_dome_qandil",
  "offer_travnik_walnut_baklava_sofra",
  "calibrate_turkistan_timurid_astrolabe",
  "pour_kazan_silver_samovar_tea",
  "inlay_golconda_emerald_star_tile",
  "illuminate_djenne_toron_mushaf",
  "hoist_golconda_deccan_sanctuary_qandil",
  "offer_kazan_honey_walnut_sofra",
  "calibrate_baku_shirvanshah_astrolabe",
  "pour_baku_absheron_saffron_samovar",
  "inlay_tashkent_hazrati_star_tile",
  "illuminate_tashkent_hazrati_mushaf",
  "hoist_mombasa_coral_sanctuary_qandil",
  "offer_baku_saffron_pakhlava_sofra",
  "calibrate_nakhchivan_glazed_astrolabe",
  "pour_gaziantep_copper_kahwa",
  "inlay_nakhchivan_turquoise_brick_tile",
  "illuminate_monastir_ribat_mushaf",
  "hoist_taza_bronze_sanctuary_qandil",
  "offer_gaziantep_pistachio_baklava_sofra",
  "calibrate_shakhrisabz_majolica_astrolabe",
  "pour_safranbolu_copper_cezve_kahwa",
  "inlay_essaouira_thuya_star_panel",
  "illuminate_jeddah_roshan_mushaf",
  "hoist_essaouira_atlantic_sanctuary_qandil",
  "offer_safranbolu_saffron_lokum_sofra",
  "calibrate_plovdiv_dzhumaya_sundial",
  "pour_rabat_cedar_mint_samovar",
  "inlay_lucknow_imambara_star_tile",
  "illuminate_rabat_hassan_mushaf",
  "hoist_malacca_teak_sanctuary_qandil",
  "offer_plovdiv_walnut_baklava_sofra",
  "calibrate_ardabil_cobalt_astrolabe",
  "pour_ohrid_saffron_kahwa",
  "carve_ahmadabad_sandstone_jali",
  "illuminate_bejaia_ribat_mushaf",
  "hoist_ahmadabad_brass_sanctuary_qandil",
  "offer_ohrid_saffron_lokum_sofra",
  "calibrate_alula_sandstone_astrolabe",
  "pour_skopje_mustafa_copper_ibrik",
  "inlay_zanjan_soltaniyeh_star_panel",
  "illuminate_zanjan_lapis_mushaf",
  "hoist_turpan_emin_sanctuary_qandil",
  "offer_skopje_walnut_halva_sofra",
  "calibrate_razgrad_ibrahim_sundial",
  "pour_chefchaouen_indigo_mint_samovar",
  "inlay_ahmedabad_jaali_star_tile",
  "illuminate_chefchaouen_cedar_mushaf",
  "hoist_aceh_camphor_sanctuary_qandil",
  "offer_razgrad_walnut_halva_sofra",
  "calibrate_ganja_turquoise_astrolabe",
  "pour_shkodra_copper_cezve_kahwa",
  "inlay_kutahya_cobalt_star_tile",
  "illuminate_brunei_darussalam_mushaf",
  "hoist_kutahya_ceramic_sanctuary_qandil",
  "offer_shkodra_walnut_lokum_sofra",
  "calibrate_nain_stucco_astrolabe",
  "pour_bitola_ishak_copper_ibrik",
  "carve_kastamonu_mahmut_walnut_panel",
  "illuminate_kastamonu_gold_mushaf",
  "hoist_jaunpur_atala_sanctuary_qandil",
  "offer_bitola_sesame_halva_sofra",
  "calibrate_shumen_tombul_sundial",
  "pour_oualata_saharan_mint_teapot",
  "inlay_hamadan_alaviyan_stucco_panel",
  "illuminate_oualata_sahara_mushaf",
  "hoist_tripoli_mansouri_sanctuary_qandil",
  "offer_shumen_walnut_baklava_sofra",
  "calibrate_hama_ablaq_astrolabe",
  "pour_vidin_danube_copper_ibrik",
  "inlay_tripoli_mansouri_star_tile",
  "illuminate_vidin_library_mushaf",
  "hoist_xian_celadon_sanctuary_qandil",
  "offer_vidin_walnut_baklava_sofra",
  "calibrate_silistra_danube_sundial",
  "pour_tokat_copper_kahwa_ibrik",
  "inlay_tokat_gok_medrese_tile",
  "illuminate_semnan_jameh_mushaf",
  "hoist_mahdia_sanctuary_qandil",
  "offer_silistra_walnut_halva_sofra",
  "calibrate_zavareh_stucco_astrolabe",
  "pour_tetovo_painted_copper_ibrik",
  "inlay_tokat_gok_turquoise_tile",
  "illuminate_tokat_gold_mushaf",
  "hoist_mandu_sandstone_sanctuary_qandil",
  "offer_tetovo_walnut_baklava_sofra",
  "calibrate_ruse_danube_sundial",
  "pour_sinop_pervane_copper_ibrik",
  "inlay_sinop_alaeddin_tile",
  "illuminate_termez_hadith_mushaf",
  "hoist_taroudant_sanctuary_qandil",
  "offer_ruse_hazelnut_baklava_sofra",
  "calibrate_bulgar_limestone_astrolabe",
  "pour_samokov_bayrakli_copper_ibrik",
  "inlay_bakhchisarai_jade_star_tile",
  "illuminate_bakhchisarai_gold_mushaf",
  "hoist_gulbarga_vault_sanctuary_qandil",
  "offer_samokov_walnut_halva_sofra",
  "calibrate_kyustendil_fatih_sundial",
  "pour_urfa_balikli_copper_ibrik",
  "inlay_urfa_limestone_tile",
  "illuminate_osh_fergana_mushaf",
  "hoist_tozeur_oasis_qandil",
  "offer_kyustendil_walnut_baklava_sofra",
  "calibrate_constantine_limestone_astrolabe",
  "pour_kardzhali_rhodope_copper_ibrik",
  "inlay_tozeur_ochre_brick_star",
  "illuminate_tozeur_palm_gold_mushaf",
  "hoist_hebron_cobalt_sanctuary_qandil",
  "offer_kardzhali_walnut_honey_sofra",
  "calibrate_zaragoza_alabaster_astrolabe",
  "pour_haskovo_eski_copper_ibrik",
  "inlay_kokand_turquoise_star_tile",
  "illuminate_kokand_walnut_gold_mushaf",
  "hoist_alanya_terracotta_sanctuary_qandil",
  "offer_haskovo_sesame_halva_sofra",
  "calibrate_basra_limestone_astrolabe",
  "pour_sliven_balkan_copper_ibrik",
  "inlay_taiz_ashrafiya_star_tile",
  "illuminate_basra_calligraphy_mushaf",
  "hoist_hyderabad_charminar_qandil",
  "offer_sliven_walnut_fig_sofra",
  "calibrate_malaga_alcazaba_astrolabe",
  "pour_stara_zagora_rose_copper_ibrik",
  "inlay_manisa_muradiye_star_tile",
  "illuminate_manisa_walnut_gold_mushaf",
  "hoist_elbasan_walnut_sanctuary_qandil",
  "offer_stara_zagora_rose_halva_sofra",
  "carve_qayrawan_teak_minbar_panel",
  "pour_damascus_cardamom_rose_samovar",
  "calibrate_samarkand_mural_sextant",
  "bind_bukhara_lapis_codex_folio",
  "hoist_qayrawan_pierced_bronze_chandelier",
  "offer_warm_pistachio_baklava_sofra",
  "carve_konya_seljuk_turquoise_star_arch",
  "pour_baghdad_saffron_pomegranate_ewer",
  "align_baghdad_house_of_wisdom_armillary",
  "illuminate_iznik_cobalt_quran_folio",
  "hoist_medina_brass_crescent_qandil",
  "offer_warm_medina_ajwa_sesame_sofra",
  "sight_qayrawan_brass_equatorial_ring",
  "pour_damascus_cardamom_amber_samovar",
  "inlay_bukhara_turquoise_star_panel",
  "illuminate_samarkand_lapis_mushaf",
  "hoist_qayrawan_amber_qandil_winch",
  "offer_warm_damascus_pistachio_maamoul_sofra",
  "carve_cordoba_ivory_pyxis_lid",
  "pour_istanbul_saffron_sherbet_ibrik",
  "calibrate_nishapur_brass_torquetum",
  "illuminate_herat_lapis_shamsa_folio",
  "hoist_istanbul_iznik_glass_qandil",
  "offer_damascus_fig_walnut_maamoul_sofra",

  "ignite_brass_mihrab_lamp",
  "unroll_courtyard_saf_carpet",
  "set_marble_ablution_pitcher",
  "stack_scholar_parchment_codices",
  "lower_bucket_stone_cistern",
  "shade_courtyard_jasmine_vine",
  "unfurl_courtyard_awning",
  "burnish_mihrab_lamp_glass",
  "stack_charity_flour_sacks",
  "sketch_arch_compass_stone",
  "float_courtyard_water_lantern",
  "wind_caravan_compass_chain",
  "unfurl_mihrab_arch_banner",
  "pour_zamzam_copper_goblet",
  "carve_cedar_minbar_panel",
  "kindle_courtyard_crescent_brazier",
  "tend_courtyard_olive_graft",
  "align_qibla_brass_compass",
  "ladle_charity_soup_bowl",
  "calibrate_courtyard_water_clock",
  "carve_cedar_star_panel",
  "weave_emerald_sanctuary_cloth",
  "press_golden_olive_oil",
  "set_ramadan_iftar_tray",
  "carve_cedar_mihrab_screen",
  "hang_courtyard_water_skin",
  "pour_olive_oil_sanctuary_lamp",
  "arrange_courtyard_stone_lanterns",
  "unroll_kufic_scroll_lectern",
  "shade_traveler_palm_canopy",
  "open_mashrabiya_shutter",
  "pour_zamzam_cup",
  "unfasten_travel_cloak",
  "raise_crescent_beacon",
  "place_stone_milestone",
  "spread_courtyard_mat",
  "lift_orphan_gift_bundle",
  "hang_crescent_oil_lamp",
  "fold_travel_prayer_rug",
  "fill_ceramic_water_flask",
  "hang_calligraphy_wall_plaque",
  "prune_courtyard_fig_branch",
  "place_mushaf_on_rahle",
  "pour_rosewater_basin",
  "lift_crescent_dome_finial",
  "unroll_carpet_saff_row",
  "tend_pomegranate_harvest",
  "inscribe_kufic_brass_plate",
]);

function pickCameraMove(
  worldId: Sabr2DWorldId,
  text: string,
  beatIndex: number,
  totalBeats: number,
  isKineticEmphasis: boolean,
  hasCounterHud: boolean,
  prevCameraMove: Sabr2DCameraMove | undefined,
  seed: number,
  action?: Sabr2DActionId | "symbolic_only",
): Sabr2DCameraMove {
  const low = text.toLowerCase();
  let chosen: Sabr2DCameraMove;

  if (
    worldId === "sabr_departure_hall" &&
    prevCameraMove !== "clock_punch_zoom" &&
    (hasCounterHud ||
      /(време|часовник|годин|възраст|отлага|по-късно|утре|закъсн|бързай|clock|age|time|years|later)/iu.test(low))
  ) {
    chosen = "clock_punch_zoom";
  } else if (action && WALKING_ACTIONS_SET.has(action)) {
    const walkCams: Sabr2DCameraMove[] = ["tracking_stride_follow", "parallax_drift", "wide_to_hero"];
    chosen = walkCams[(beatIndex + seed) % walkCams.length];
  } else if (action && INTIMATE_PROP_ACTIONS_SET.has(action)) {
    const propCams: Sabr2DCameraMove[] = ["action_closeup_frame", "hero_medium_focus", "slow_push_in"];
    chosen = propCams[(beatIndex + seed) % propCams.length];
  } else if (action && MEDIUM_INTERACTION_ACTIONS_SET.has(action)) {
    const medCams: Sabr2DCameraMove[] = ["hero_medium_focus", "wide_to_hero", "low_angle_rise"];
    chosen = medCams[(beatIndex + seed) % medCams.length];
  } else if (isKineticEmphasis) {
    chosen = beatIndex % 2 === 0 ? "dramatic_whip_pan" : "hero_medium_focus";
  } else if (/(дуа|небе|аллах|рай|дженнет|зора|фаджр|светлин|милост|надежда|sky|dawn|jannah)/iu.test(low)) {
    chosen = "tilt_up_sky";
  } else if (beatIndex === 0) {
    chosen = worldId === "sabr_void_stage" ? "steady_contemplate" : "wide_to_hero";
  } else if (beatIndex === totalBeats - 1) {
    chosen = worldId === "sabr_void_stage" ? "steady_contemplate" : "low_angle_rise";
  } else if (
    worldId === "sabr_storm_meadow" ||
    worldId === "sabr_desert_lantern" ||
    worldId === "sabr_mountain_ascent"
  ) {
    const cycle: Sabr2DCameraMove[] = ["parallax_drift", "hero_medium_focus", "low_angle_rise", "wide_to_hero"];
    chosen = cycle[(beatIndex + seed) % cycle.length];
  } else if (worldId === "sabr_void_stage") {
    chosen = VOID_CAMERA_ROTATION[(beatIndex + seed) % VOID_CAMERA_ROTATION.length];
  } else {
    const calmCycle: Sabr2DCameraMove[] = [
      "slow_push_in",
      "hero_medium_focus",
      "wide_to_hero",
      "action_closeup_frame",
      "parallax_drift",
      "low_angle_rise",
      "steady_contemplate",
    ];
    chosen = calmCycle[(beatIndex + seed) % calmCycle.length];
  }

  // Rotate cleanly whenever the beat would repeat the exact previous cameraMove
  if (prevCameraMove && chosen === prevCameraMove) {
    const pool = worldId === "sabr_void_stage" ? VOID_CAMERA_ROTATION : SCENIC_CAMERA_ROTATION;
    const start = (beatIndex + (seed % pool.length)) % pool.length;
    for (let offset = 0; offset < pool.length; offset++) {
      const candidate = pool[(start + offset) % pool.length];
      if (candidate !== prevCameraMove) {
        return candidate;
      }
    }
  }
  return chosen;
}

function pickDepartureBoardBg(text: string, theme: SabrThemeId): { boardHeader: string; boardStatus: string } {
  const low = text.toLowerCase();
  if (/(хадж|мека|кааба|hajj|makkah)/iu.test(low)) {
    return {
      boardHeader: "ХАДЖ → МЕКА",
      boardStatus: /(сега|бързай|тръгвай)/iu.test(low) ? "КАЧВАНЕ СЕГА" : "ОЧАКВА ТЕ",
    };
  }
  if (/(намаз|джами|езан|фаджр|молитв|salah|adhan)/iu.test(low) || theme === "prayer_salah") {
    return {
      boardHeader: "НАМАЗ → ДЖАМИЯ",
      boardStatus: "ПРИЗИВЪТ ЗВУЧИ",
    };
  }
  if (/(тауба|покаян|прошк|грях|tawbah|forgive)/iu.test(low) || theme === "night_tawbah") {
    return {
      boardHeader: "ТАУБА → МИЛОСТ",
      boardStatus: "ВРАТАТА Е ОТВОРЕНА",
    };
  }
  return {
    boardHeader: "ПЪТЯТ → АХИРА",
    boardStatus: "ВРЕМЕТО ТЕЧЕ",
  };
}

function pickArabicFloat(
  text: string,
  worldId: Sabr2DWorldId,
  theme: ThemeProfile,
  beatIndex: number,
  isQuranLeadIn?: boolean,
  quranArabic?: string,
): string | undefined {
  if (isQuranLeadIn) {
    if (quranArabic && quranArabic.trim().length > 0 && quranArabic.trim().length <= 42) {
      return quranArabic.trim();
    }
    return "بِسْمِ اللَّهِ";
  }

  const low = text.toLowerCase();
  if (/(езан|азан|аллаху акбар|велик е аллах|adhan|allahu akbar)/iu.test(low)) return "اللَّهُ أَكْبَرُ";
  if (/(намаз|призив към молитва|суджуд|фаджр|salah|prayer)/iu.test(low)) return "حَيَّ عَلَى الصَّلَاةِ";
  if (/(сабр|сабър|търпен|изпитан|устояв|sabr|patience)/iu.test(low)) return "صَبْر";
  if (/(благодар|алхамдулил|хвала на аллах|шукр|милост|alhamdulillah)/iu.test(low)) return "الْحَمْدُ لِلَّهِ";
  if (/(субханаллах|пречист е аллах|зикр|споменаван|сърц|subhanallah)/iu.test(low)) return "سُبْحَانَ اللَّهِ";
  if (/(покаян|тауба|прошк|истигфар|опрощ|tawbah|forgive)/iu.test(low)) return "أَسْتَغْفِرُ اللَّهَ";

  // Always show signature floating calligraphy on void_stage beats, sparingly on cel worlds
  if (worldId === "sabr_void_stage") {
    return theme.defaultArabicFloat;
  }
  if (beatIndex === 0) {
    return undefined;
  }
  return undefined;
}

function detectKineticEmphasis(
  text: string,
  renderStyle: Sabr2DRenderStyle,
  beatIndex: number,
  isQuranLeadIn?: boolean,
): boolean {
  if (isQuranLeadIn || renderStyle === "void_glow") return false;
  const words = text
    .replace(/[„“"«»()\[\]]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return false;
  // Opening hook (beat 0) stays level unless it is an ultra-short 1–3 word punchline
  if (beatIndex === 0) {
    return words.length <= 3;
  }
  if (words.length <= 5) {
    return true;
  }
  if (
    words.length <= 6 &&
    /(дълг|отхвърл|закъсн|спри|събуди|стига|край|никога|вечно|ахира|сабр|истината|време е|не забравяй|грях|смърт)/iu.test(
      text,
    )
  ) {
    return true;
  }
  return false;
}

function pickCounterHud(
  text: string,
  worldId: Sabr2DWorldId,
  usedCounterCount: number,
  themeId: SabrThemeId,
): { label: string; from: number; to: number } | undefined {
  if (usedCounterCount >= 2) return undefined;
  // Never stamp irrelevant AGE / YEARS counters onto pure inanimate focal worlds or unrelated Dua/Hadith videos
  if (PURE_INANIMATE_WORLDS.has(worldId)) return undefined;
  const low = text.toLowerCase();

  // Only emit "ВЪЗРАСТ" when the script theme is explicitly procrastination/aging AND the beat mentions age/years
  if (
    themeId === "procrastination_time" &&
    /(възраст|младост|старост|уредя живота|догодина|отлагаш.*годин|age|settled|getting older)/iu.test(low)
  ) {
    return usedCounterCount === 0
      ? { label: "ВЪЗРАСТ", from: 25, to: 38 }
      : { label: "ВЪЗРАСТ", from: 38, to: 62 };
  }
  if (
    themeId === "procrastination_time" &&
    worldId === "sabr_departure_hall" &&
    /(годините минават|годин|изтича.*време|years passing)/iu.test(low)
  ) {
    return { label: "ГОДИНИ", from: 1, to: 10 };
  }
  if (worldId === "sabr_night_room" && /(телефон|екран|скрол|phone|scroll)/iu.test(low)) {
    return { label: "МИНУТИ", from: 5, to: 90 };
  }
  return undefined;
}

function pickNotificationCard(
  text: string,
  worldId: Sabr2DWorldId,
  usedCardCount: number,
  isKineticEmphasis: boolean,
): { app: string; text: string } | undefined {
  if (usedCardCount >= 2 || isKineticEmphasis) return undefined;
  // Keep obsidian & pure sacred symbolic worlds completely uncluttered (zero iOS card chrome)
  if (
    worldId === "sabr_void_stage" ||
    worldId === "sabr_geometric_girih_dome" ||
    worldId === "sabr_breaking_chains_void"
  ) {
    return undefined;
  }

  const low = text.toLowerCase();
  if (/(фаджр|сутрешн|зора|fajr)/iu.test(low)) {
    return { app: "ФАДЖР", text: "Стани за молитва преди зората" };
  }
  if (/(намаз|езан|азан|джами|призив|молитв|salah|adhan)/iu.test(low)) {
    return { app: "НАМАЗ", text: "Време е за връщане към Аллах" };
  }
  if (/(телефон|екран|скрол|разсейв|phone|scroll)/iu.test(low)) {
    return { app: "НАПОМНЯНЕ", text: "Остави екрана — сърцето те зове" };
  }
  if (/(отлага|по-късно|утре|покаян|тауба|напомн|reminder|later)/iu.test(low)) {
    return { app: "НАПОМНЯНЕ", text: "Не отлагай връщането към Аллах" };
  }
  return undefined;
}

// ============================================================================
// MAIN PUBLIC ENTRY POINT
// ============================================================================

export function buildSabr2DStoryPlan(params: BuildSabr2DStoryPlanParams): Sabr2DStoryPlan {
  const safeDuration = Math.max(4, Number(params.totalDurationSec) || 30);
  const scriptText = String(params.scriptText || "").trim();
  const titleText = params.titleText?.trim();
  const seed = hashString32(`${params.seedHint || ""}|${titleText || ""}|${scriptText.slice(0, 140)}`);

  const globalSymbolicOnly =
    params.symbolicOnlyOverride === true || params.characterMode === "none";

  // 1. Detect cohesive dominant theme & primary hero + contrast worlds
  const theme = detectDominantTheme(scriptText, titleText, seed);

  // 2. Chunk spoken script into rhythmic 2.0s–3.8s beats (min 4, max 24)
  const normalizedTimings = normalizeWordTimings(params.wordTimings);
  const rawSlices =
    normalizedTimings.length >= 4
      ? buildBeatsFromWordTimings(normalizedTimings, safeDuration, params.quranArabic)
      : buildBeatsFromScriptText(scriptText, safeDuration);

  const totalBeats = rawSlices.length;
  const headerArabic =
    params.quranArabic && params.quranArabic.trim().length > 0 && params.quranArabic.trim().length <= 48
      ? params.quranArabic.trim()
      : theme.headerArabic;

  // 3. Assign cohesive multi-act world sequence across ALL 16 LIVING 60FPS WORLDS:
  //    - NEVER more than 2 consecutive beats (and avoids back-to-back repeats on distinct semantic beats)
  //    - Cap each world to at most 2 beats across a full reel so a 60s video showcases 9–14 living worlds!
  const beatWorlds: Sabr2DWorldId[] = [];
  const beatSymbolicFlags: boolean[] = [];
  const maxPerWorld = totalBeats >= 10 ? 2 : Math.min(2, Math.max(1, Math.floor(totalBeats * 0.35)));
  const worldCounts = new Map<Sabr2DWorldId, number>();

  const seededThemeRotation: Sabr2DWorldId[] = (() => {
    const head = theme.worldRotation.slice(0, 2);
    const tail = theme.worldRotation.slice(2);
    const shift = tail.length > 0 ? seed % tail.length : 0;
    const rotatedTail = [...tail.slice(shift), ...tail.slice(0, shift)];
    const unique: Sabr2DWorldId[] = [];
    for (const w of [...head, ...rotatedTail, ...ALL_16_SABR_2D_WORLDS]) {
      if (!unique.includes(w)) unique.push(w);
    }
    return unique;
  })();

  const isWorldEligible = (w: Sabr2DWorldId, idx: number, relaxedCap = false): boolean => {
    const count = worldCounts.get(w) ?? 0;
    const cap = relaxedCap
      ? Math.max(maxPerWorld, Math.ceil(totalBeats / ALL_16_SABR_2D_WORLDS.length) + 1)
      : maxPerWorld;
    if (count >= cap) return false;
    if (idx >= 2 && beatWorlds[idx - 1] === w && beatWorlds[idx - 2] === w) return false;
    return true;
  };

  const pickDistinctWorld = (
    idx: number,
    symbolicLocked: boolean,
    avoidPrev: boolean,
    preferredFirst?: Sabr2DWorldId[],
  ): Sabr2DWorldId => {
    const prev = idx > 0 ? beatWorlds[idx - 1] : undefined;
    const candidates: Sabr2DWorldId[] = [];
    const pushUnique = (list: readonly Sabr2DWorldId[]) => {
      for (const w of list) {
        if (!candidates.includes(w)) candidates.push(w);
      }
    };
    if (preferredFirst && preferredFirst.length > 0) pushUnique(preferredFirst);
    if (symbolicLocked) {
      const symShift = (seed + idx) % SYMBOLIC_SAFE_WORLDS.length;
      pushUnique([
        ...SYMBOLIC_SAFE_WORLDS.slice(symShift),
        ...SYMBOLIC_SAFE_WORLDS.slice(0, symShift),
      ]);
    }
    pushUnique(seededThemeRotation);
    pushUnique(ALL_16_SABR_2D_WORLDS);
    const fullShift = (seed + idx * 5) % ALL_SABR_2D_WORLDS.length;
    pushUnique([
      ...ALL_SABR_2D_WORLDS.slice(fullShift),
      ...ALL_SABR_2D_WORLDS.slice(0, fullShift),
    ]);

    const selectLowestCount = (predicate: (w: Sabr2DWorldId) => boolean): Sabr2DWorldId | null => {
      let best: Sabr2DWorldId | null = null;
      let bestCount = Infinity;
      for (const w of candidates) {
        if (!predicate(w)) continue;
        const c = worldCounts.get(w) ?? 0;
        if (c < bestCount) {
          bestCount = c;
          best = w;
          if (c === 0) break;
        }
      }
      return best;
    };

    if (avoidPrev && prev) {
      const t1 = selectLowestCount((w) => w !== prev && isWorldEligible(w, idx, false));
      if (t1) return t1;
    }
    const t2 = selectLowestCount((w) => isWorldEligible(w, idx, false));
    if (t2) return t2;

    const underCap = candidates.find((w) => (worldCounts.get(w) ?? 0) < maxPerWorld);
    if (underCap && idx >= 3) {
      for (let k = idx - 3; k >= 0; k--) {
        const earlier = beatWorlds[k];
        if (earlier === underCap) continue;
        if (earlier === prev) continue;
        if (beatSymbolicFlags[k] && !SYMBOLIC_SAFE_WORLDS.includes(underCap) && SYMBOLIC_SAFE_WORLDS.includes(earlier)) {
          continue;
        }
        const createsTripleAtK =
          (k >= 2 && beatWorlds[k - 1] === underCap && beatWorlds[k - 2] === underCap) ||
          (k >= 1 && k + 1 < beatWorlds.length && beatWorlds[k - 1] === underCap && beatWorlds[k + 1] === underCap) ||
          (k + 2 < beatWorlds.length && beatWorlds[k + 1] === underCap && beatWorlds[k + 2] === underCap);
        if (!createsTripleAtK) {
          beatWorlds[k] = underCap;
          worldCounts.set(underCap, (worldCounts.get(underCap) ?? 0) + 1);
          worldCounts.set(earlier, Math.max(0, (worldCounts.get(earlier) ?? 1) - 1));
          return earlier;
        }
      }
    }

    const t3 = selectLowestCount((w) => w !== prev && isWorldEligible(w, idx, true));
    if (t3) return t3;
    return candidates.find((w) => w !== prev) || candidates[0];
  };

  // Pre-compute cross-video unique opening (world, lightingMood) when genomeLedger is supplied
  const openingUniqueSelection = params.genomeLedger
    ? selectUniqueOpeningWorldAndLighting(
        ALL_SABR_2D_WORLDS,
        DAWAH_LIGHTING_MOODS,
        params.genomeLedger,
        `${params.seedHint || titleText}:${seed}`,
        theme.openingWorld,
      )
    : null;

  const baseLightingMood: DawahLightingMoodId =
    params.preferredLightingMood ||
    (openingUniqueSelection?.lightingMood as DawahLightingMoodId | undefined) ||
    DAWAH_LIGHTING_MOODS[Math.abs(seed) % DAWAH_LIGHTING_MOODS.length];

  for (let i = 0; i < totalBeats; i++) {
    const slice = rawSlices[i];
    const progressFrac = totalBeats > 1 ? i / (totalBeats - 1) : 0;
    const symbolicLocked =
      Boolean(slice.isQuranLeadIn) || isBeatSymbolicLocked(slice.text, titleText, globalSymbolicOnly);
    beatSymbolicFlags.push(symbolicLocked);

    const prevWorld = i > 0 ? beatWorlds[i - 1] : undefined;
    const semantic = detectStrongSemanticWorld(slice.text);

    let preferredWorld: Sabr2DWorldId | null = null;
    if (slice.isQuranLeadIn) {
      preferredWorld = "sabr_geometric_girih_dome";
    } else if (i === 0) {
      preferredWorld = openingUniqueSelection ? openingUniqueSelection.world : theme.openingWorld;
    } else if (i === totalBeats - 1) {
      preferredWorld = theme.closingWorld;
    } else if (semantic && semantic !== prevWorld && isWorldEligible(semantic, i)) {
      preferredWorld = semantic;
    } else if (
      progressFrac >= 0.68 &&
      progressFrac <= 0.86 &&
      isWorldEligible(theme.contrastWorld, i) &&
      theme.contrastWorld !== prevWorld
    ) {
      preferredWorld = theme.contrastWorld;
    } else if (i === 1 && theme.heroWorld !== prevWorld && isWorldEligible(theme.heroWorld, i)) {
      preferredWorld = theme.heroWorld;
    }

    // Strict Salafi Symbolic World preference: route sensitive sacred beats directly to pure inanimate symbolic worlds
    if (symbolicLocked && preferredWorld && !SYMBOLIC_SAFE_WORLDS.includes(preferredWorld)) {
      const low = slice.text.toLowerCase();
      if (/(везна|мизан|съден|дунйа|ахира|избор|кръстопът)/iu.test(low)) {
        preferredWorld = "sabr_scales_crossroads";
      } else if (/(коран|аят|сура|знание|сунна|хадис)/iu.test(low)) {
        preferredWorld = "sabr_mushaf_rehal_light";
      } else if (/(намаз|джами|езан|молитв|фаджр|суджуд)/iu.test(low)) {
        preferredWorld = "sabr_mosque_courtyard";
      } else if (/(врат|милост|отклик|облекчен|награда)/iu.test(low)) {
        preferredWorld = "sabr_opening_arch_doors";
      } else if (/(час|време|петъч|изтича)/iu.test(low)) {
        preferredWorld = "sabr_sundial_courtyard";
      } else if (/(сърц|зикр|покаян|прошк|спокойств)/iu.test(low)) {
        preferredWorld = "sabr_fountain_ripples_night";
      } else {
        preferredWorld = "sabr_geometric_girih_dome";
      }
    }

    const chosenWorld: Sabr2DWorldId =
      preferredWorld && preferredWorld !== prevWorld && isWorldEligible(preferredWorld, i)
        ? preferredWorld
        : pickDistinctWorld(
            i,
            symbolicLocked,
            true,
            i === totalBeats - 1
              ? [
                  theme.closingWorld,
                  "sabr_opening_arch_doors",
                  "sabr_fountain_ripples_night",
                  "sabr_geometric_girih_dome",
                ]
              : semantic
                ? [semantic]
                : undefined,
          );

    beatWorlds.push(chosenWorld);
    worldCounts.set(chosenWorld, (worldCounts.get(chosenWorld) ?? 0) + 1);
  }

  // 4. Build final frame-accurate Sabr2DBeatPlan array
  const beats: Sabr2DBeatPlan[] = [];
  let prevAction: Sabr2DActionId | "symbolic_only" | undefined;
  let prevCameraMove: Sabr2DCameraMove | undefined;
  let prevFraming: CinemaFramingGrammarId | undefined;
  let prevTransition: Sabr2DTransition | undefined;
  let usedCounterCount = 0;
  let usedCardCount = 0;

  const SIGNATURE_TRANSITIONS: readonly Sabr2DTransition[] = [
    "arch_door_wipe",
    "light_flare_bloom",
    "shadow_curtain_sweep",
    "match_cut_circle",
    "whip_vertical_rise",
    "ink_paper_dissolve",
    "split_shutter_open",
    "diagonal_light_slice",
    "zoom_portal_dive",
    "vertical_blinds_reveal",
    "radial_clock_sweep",
    "checker_mosaic_fade",
    "curtain_drop_reveal",
    "horizon_split_lift",
    "diamond_iris_open",
    "wave_ripple_wipe",
    "octagonal_star_iris",
    "double_arch_portal_open",
    "diagonal_prism_shutter",
    "sand_wind_drift_wipe",
    "pointed_mihrab_arch_iris",
    "hexagonal_girih_lattice_wipe",
    "twin_curtain_pillar_parting",
    "radial_sunbeam_fan_wipe",
    "crescent_horizon_eclipse_wipe",
    "andalusian_horseshoe_portal",
    "stepped_muqarnas_cascade",
    "prism_spectrum_shutter",
    "timurid_turquoise_ribbed_dome_iris",
    "zellij_eight_fold_rosette_bloom",
    "aqueduct_arcade_colonnade_sweep",
    "silk_scroll_parchment_unroll",
    "cordoba_double_voussoir_arch_reveal",
    "mizan_equilibrium_horizon_split",
    "ablaq_striped_stone_shutter_wipe",
    "geode_crystalline_star_burst_iris",
    "muqarnas_honeycomb_cascade_wipe",
    "hourglass_sand_curtain_dissolve",
    "cypress_arched_colonnade_part",
    "khatam_sixteen_star_bloom_iris",
    "noria_waterwheel_radial_sweep",
    "zellij_eight_star_tessellation_reveal",
    "calligraphy_qalam_diagonal_ribbon_wipe",
    "arched_stone_bridge_keystone_open",
    "bukhara_brick_chevron_wipe",
    "mashrabiya_diamond_lattice_reveal",
    "aqueduct_triple_arch_curtain",
    "compass_rose_radial_sweep",
    "muqarnas_pointed_portal_iris",
    "mashrabiya_hex_lattice_dissolve",
    "silk_loom_horizontal_weave_wipe",
    "astrolabe_meridian_ring_sweep",
    "qamariya_stained_fanlight_iris",
    "keystone_arch_interlock_wipe",
    "woven_loom_shuttle_weave_wipe",
    "clepsydra_ripple_concentric_reveal",
    "crescent_arch_eclipse_wipe",
    "zellige_petal_bloom_iris",
    "vertical_scroll_parchment_unroll",
    "prism_light_curtain_part",
    "rosette_twelve_star_bloom",
    "crescent_horizon_rise",
    "twin_scroll_unroll_wipe",
    "olive_oil_gold_wash",
    "lantern_radial_iris_bloom",
    "mihrab_triple_veil_part",
    "andalusian_star_filigree_iris",
    "celestial_crescent_veil_sweep",
    "courtyard_arch_column_part",
    "qandil_lantern_bloom_iris",
    "muqarnas_vault_curtain_reveal",
    "calligraphy_gold_ribbon_wipe",
    "muqarnas_dome_petal_iris",
    "qibla_arch_golden_curtain",
    "crescent_star_veil_dissolve",
    "lantern_halo_bloom_wipe",
    "mashrabiya_lattice_shutter_part",
    "mihrab_golden_arch_bloom",
    "astrolabe_ring_celestial_sweep",
    "mashrabiya_lattice_bloom",
    "mihrab_golden_curtain_part",
    "crescent_meridian_arc_sweep",
    "saff_colonnade_light_curtain",
    "astrolabe_celestial_ring_iris",
    "kufic_ribbon_diagonal_veil",
    "zellige_mosaic_diamond_iris",
    "minaret_vertical_dawn_part",
    "crescent_astrolabe_meridian_wipe",
    "zellige_mosaic_bloom_wipe",
    "crescent_eclipse_veil_dissolve",
    "minaret_vertical_dawn_curtain",
    "arabesque_rosette_petal_bloom",
    "sanctuary_twin_arch_slide",
    "qalam_golden_diagonal_veil",
    "mihrab_brass_filigree_iris",
    "pool_ripple_concentric_dissolve",
    "compass_arc_geometric_wipe",
    "muqarnas_starburst_aperture",
    "shadirvan_ripple_curtain_dissolve",
    "cedar_lattice_shutter_reveal",
    "mashrabiya_sunbeam_prism_wipe",
    "sabil_water_veil_ripple_iris",
    "kufic_scroll_gold_unfurl_curtain",
    "zamzam_ripple_caustic_iris",
    "minbar_geometric_lattice_curtain",
    "mihrab_crescent_sweep_veil",
    "muqarnas_honeycomb_golden_bloom",
    "clepsydra_water_ripple_iris",
    "archway_lantern_curtain_reveal",
    "andalusian_courtyard_arch_bloom",
    "qibla_meridian_radial_sweep",
    "velvet_sanctuary_drape_part",
    "mihrab_muqarnas_prism_curtain",
    "crescent_astrolabe_horizon_iris",
    "sanctuary_qandil_gold_veil",
    "qandil_star_aperture_bloom",
    "ibrik_water_arc_curtain",
    "muqarnas_tiered_arch_part",
    "zellige_octagram_petal_iris",
    "zamzam_arch_cascade_curtain",
    "candelabra_tri_arch_reveal",
    "astrolabe_celestial_ring_aperture",
    "damascene_muqarnas_cascade_wipe",
    "crescent_minaret_dawn_curtain",
    "chandelier_halo_petal_iris",
    "sadaqah_grain_veil_cascade",
    "muqarnas_plumb_arch_curtain",
    "astrolabe_compass_aperture_bloom",
    "brazier_hearth_lantern_veil",
    "pomegranate_arch_petal_part",
    "rosette_octagram_aperture_bloom",
    "ceramic_qandil_cobalt_veil",
    "citrus_grove_arch_curtain",
    "qandil_filigree_halo_iris",
    "kufic_scroll_ribbon_unfurl",
    "sabil_arch_crystal_veil",
    "cypress_arch_emerald_veil",
    "dallah_crescent_steam_iris",
    "mizan_twin_beam_parting",
    "olive_canopy_emerald_part",
    "mabkhara_amber_mist_iris",
    "azimuth_compass_gold_sweep",
    "mother_of_pearl_star_iris",
    "orange_blossom_ripple_veil",
    "mizan_arch_balance_curtain",
    "fanous_starlight_lattice_iris",
    "waqf_parchment_emerald_unfurl",
    "myrtle_courtyard_dew_veil",
    "turquoise_mosaic_rosette_iris",
    "thuluth_gilded_folio_unfurl",
    "sundial_meridian_sweep_veil",
    "shamsa_octagram_gold_iris",
    "mishkat_amber_arch_unfurl",
    "astrolabe_zenith_arc_veil",
    "amber_qandil_halo_curtain",
    "qibla_meridian_gold_parting",
    "sahn_rain_ripple_iris",
    "damascus_fanous_lattice_iris",
    "sundial_meridian_gold_wipe",
    "scriptorium_gold_leaf_curtain",
    "kufic_gold_leaf_shimmer_veil",
    "oasis_well_starlight_iris",
    "brazier_ember_arch_parting",
    "emerald_qandil_prism_iris",
    "cedar_rosette_filigree_parting",
    "wudu_crystal_ripple_curtain",
    "clepsydra_golden_sand_iris",
    "turquoise_fanous_octagram_veil",
    "hibiscus_arch_crimson_curtain",
    "orrery_celestial_meridian_iris",
    "sapphire_qandil_cobalt_veil",
    "mashrabiya_cedar_lattice_parting",
    "jade_mishkat_arch_iris",
    "amber_tasbih_meridian_veil",
    "lapis_muhaqqaq_folio_unfurl",
    "lapis_muqarnas_vault_iris",
    "samarkand_calligraphy_scroll_unfurl",
    "qayrawan_lantern_arch_curtain",
    "cordoba_alabaster_arch_iris",
    "marquetry_cedar_star_veil",
    "saffron_quill_folio_sweep",
    "fez_octagram_lattice_iris",
    "qayrawan_meridian_arc_veil",
    "maghribi_gilded_folio_sweep",
    "qibla_armillary_azimuth_iris",
    "emerald_fanous_sanctuary_veil",
    "iznik_octagram_tile_parting",
    "cordoba_sundial_gnomon_iris",
    "cedar_muqarnas_star_veil",
    "kufic_parchment_arch_unfurl",
    "bukhara_turquoise_dome_iris",
    "cordoba_amber_arch_curtain",
    "obsidian_kufic_brass_sweep",
    "fez_zellige_octagram_iris",
    "qarawiyyin_arch_lattice_veil",
    "maghribi_gold_folio_unfurl",
    "alhambra_muqarnas_star_iris",
    "isfahan_turquoise_arch_veil",
    "andalusi_gold_folio_cascade",
    "alhambra_cobalt_star_iris",
    "granada_cobalt_arch_veil",
    "andalusi_gilded_folio_unfurl",
    "samarkand_turquoise_sextant_iris",
    "cairo_mamluk_amber_arch_veil",
    "bukhara_gilded_shamsa_unfurl",
    "damascus_emerald_sundial_iris",
    "cordoba_voussoir_arch_veil",
    "umayyad_gilded_mosaic_unfurl",
    "qayrawan_teak_rosette_iris",
    "samarkand_meridian_arc_veil",
    "bukhara_lapis_gilded_cascade",
    "konya_turquoise_star_iris",
    "baghdad_armillary_meridian_veil",
    "iznik_cobalt_floral_cascade",
    "qayrawan_octagram_brass_iris",
    "bukhara_turquoise_vault_veil",
    "samarkand_lapis_folio_unfurl",
    "cordoba_ivory_octagram_iris",
    "nishapur_turquoise_torquetum_veil",
    "herat_lapis_shamsa_cascade",
    "maragheh_quadrant_azimuth_iris",
    "alquds_golden_arch_lantern_veil",
    "mosul_inlaid_octagram_unfurl",
    "toledo_astrolabe_rete_iris",
    "tlemcen_horseshoe_arch_veil",
    "shiraz_rose_gold_folio_unfurl",
    "palermo_astrolabe_celestial_iris",
    "sanaa_qamariya_stained_arch_veil",
    "timbuktu_sankore_parchment_unfurl",
    "fustat_astrolabe_azimuth_iris",
    "tlemcen_horseshoe_lantern_veil",
    "kashan_lusterware_star_unfurl",
    "merv_observatory_armillary_iris",
    "marrakech_koutoubia_zellij_veil",
    "sarajevo_sebilj_copper_unfurl",
    "merv_armillary_celestial_iris",
    "tabriz_cobalt_muqarnas_arch_veil",
    "aleppo_citadel_star_lattice_unfurl",
    "merv_wisdom_balance_zenith_iris",
    "yazd_badgir_turquoise_arch_veil",
    "chinguetti_sahara_folio_unfurl",
    "mardin_artuqid_clock_gear_iris",
    "multan_kashigari_cobalt_arch_veil",
    "khiva_itchan_kala_majolica_unfurl",
    "khiva_majolica_octagram_iris",
    "seville_horseshoe_arch_amber_veil",
    "tarim_hadrami_folio_unfurl",
    "rayy_sextant_meridian_iris",
    "zanzibar_coral_arch_emerald_veil",
    "sivas_gok_medrese_star_unfurl",
    "sivas_seljuk_sundial_star_iris",
    "lamu_coral_arch_qandil_veil",
    "kashgar_jade_lattice_unfurl",
    "samarra_malwiya_spiral_iris",
    "kilwa_coral_dome_emerald_veil",
    "balkh_lapis_octagon_unfurl",
    "qazvin_celestial_meridian_iris",
    "tunis_zaytuna_arch_amber_veil",
    "ghadames_oasis_lattice_unfurl",
    "balkh_lapis_astrolabe_iris",
    "meknes_zellij_arch_veil",
    "amasya_timber_lattice_unfurl",
    "divrigi_sandstone_portal_iris",
    "nablus_olive_arch_veil",
    "djerba_turquoise_lattice_unfurl",
    "ghazni_marble_octagram_iris",
    "tetouan_zellij_horseshoe_veil",
    "diriyah_najdi_crenellation_unfurl",
    "erzurum_basalt_octagram_iris",
    "sfax_limestone_arch_veil",
    "kerman_turquoise_qanat_unfurl",
    "bidar_silver_octagram_iris",
    "sheki_shebeke_prism_veil",
    "srinagar_walnut_khatamband_unfurl",
    "diyarbakir_ablaq_octagram_iris",
    "thatta_kashi_cobalt_veil",
    "agadez_sahel_lattice_unfurl",
    "kayseri_seljuk_octagram_iris",
    "bijapur_basalt_dome_veil",
    "sousse_ribat_limestone_unfurl",
    "turkistan_timurid_octagram_iris",
    "golconda_deccan_emerald_veil",
    "djenne_toron_terracotta_unfurl",
    "baku_shirvanshah_octagram_iris",
    "mombasa_swahili_coral_veil",
    "tashkent_hazrati_majolica_unfurl",
    "nakhchivan_kufic_octagram_iris",
    "taza_bronze_qandil_veil",
    "monastir_ribat_limestone_unfurl",
    "shakhrisabz_majolica_octagram_iris",
    "essaouira_atlantic_sapphire_veil",
    "jeddah_roshan_teak_lattice_unfurl",
    "plovdiv_dzhumaya_solar_iris",
    "malacca_teak_jade_veil",
    "lucknow_imambara_marble_unfurl",
    "ardabil_cobalt_octagram_iris",
    "ahmadabad_jali_qandil_veil",
    "bejaia_cedar_ribat_unfurl",
    "alula_sandstone_octagram_iris",
    "turpan_emin_ochre_veil",
    "zanjan_soltaniyeh_lattice_unfurl",
    "razgrad_ibrahim_solar_iris",
    "aceh_camphor_emerald_veil",
    "ahmedabad_jaali_sandstone_unfurl",
    "ganja_turquoise_octagram_iris",
    "kutahya_cobalt_qandil_veil",
    "brunei_merbau_sanctuary_unfurl",
    "nain_stucco_octagram_iris",
    "jaunpur_atala_sandstone_veil",
    "kastamonu_walnut_lattice_unfurl",
    "shumen_tombul_solar_iris",
    "tripoli_mansouri_emerald_veil",
    "hamadan_alaviyan_stucco_unfurl",
    "hama_ablaq_octagram_iris",
    "xian_celadon_qandil_veil",
    "tripoli_mansouri_arch_unfurl",
    "silistra_danube_solar_iris",
    "mahdia_sapphire_qandil_veil",
    "tokat_gok_turquoise_unfurl",
    "zavareh_stucco_octagram_iris",
    "mandu_sandstone_arch_veil",
    "tokat_turquoise_lattice_unfurl",
    "ruse_danube_solar_iris",
    "taroudant_ochre_qandil_veil",
    "sinop_alaeddin_turquoise_unfurl",
    "bulgar_limestone_octagram_iris",
    "gulbarga_dome_arcade_veil",
    "bakhchisarai_marble_lattice_unfurl",
    "kyustendil_fatih_solar_iris",
    "tozeur_ochre_brick_veil",
    "urfa_limestone_turquoise_unfurl",
    "constantine_limestone_octagram_iris",
    "hebron_cobalt_dome_veil",
    "tozeur_ochre_lattice_unfurl",
    "zaragoza_alabaster_octagram_iris",
    "alanya_terracotta_arch_veil",
    "kokand_turquoise_lattice_unfurl",
    "basra_limestone_octagram_iris",
    "hyderabad_charminar_dome_veil",
    "taiz_ashrafiya_lattice_unfurl",
    "malaga_alcazaba_octagram_iris",
    "elbasan_walnut_arch_veil",
    "manisa_muradiye_lattice_unfurl",

    "dissolve",
    "whip_slide",
  ];

  const baseMoodIdx = Math.max(0, DAWAH_LIGHTING_MOODS.indexOf(baseLightingMood));

  for (let i = 0; i < totalBeats; i++) {
    const slice = rawSlices[i];
    const worldId = beatWorlds[i];
    const prevWorld = i > 0 ? beatWorlds[i - 1] : null;
    const isPureInanimateWorld = PURE_INANIMATE_WORLDS.has(worldId);
    const symbolicLocked = beatSymbolicFlags[i] || isPureInanimateWorld;

    const renderStyle: Sabr2DRenderStyle =
      worldId === "sabr_void_stage" ? "void_glow" : "cel_outlined";

    let action: Sabr2DActionId | "symbolic_only";
    let prop: Sabr2DPropId;
    if (symbolicLocked) {
      action = "symbolic_only";
      prop = "none";
    } else {
      const picked = pickActionAndProp(slice.text, worldId, i, prevAction, seed);
      action = picked.action;
      prop = picked.prop;
    }
    prevAction = action;

    const kufiColor: Sabr2DKufiColor =
      symbolicLocked || renderStyle === "void_glow" ? "none" : theme.kufiColor;

    const kineticEmphasis = detectKineticEmphasis(slice.text, renderStyle, i, slice.isQuranLeadIn);
    const emphasisTiltDeg = kineticEmphasis ? -2.2 : undefined;

    const counterHud = pickCounterHud(slice.text, worldId, usedCounterCount, theme.id);
    if (counterHud) usedCounterCount++;

    const notificationCard = pickNotificationCard(slice.text, worldId, usedCardCount, kineticEmphasis);
    if (notificationCard) usedCardCount++;

    const weather = pickWeatherForBeat(worldId, slice.text);
    const cameraMove = pickCameraMove(
      worldId,
      slice.text,
      i,
      totalBeats,
      kineticEmphasis,
      Boolean(counterHud),
      prevCameraMove,
      seed,
      action,
    );
    prevCameraMove = cameraMove;

    let transition: Sabr2DTransition = "cut";
    if (i > 0 && prevWorld && prevWorld !== worldId) {
      if (
        worldId === "sabr_void_stage" ||
        prevWorld === "sabr_void_stage" ||
        worldId === "sabr_breaking_chains_void"
      ) {
        transition = "dip_black";
      } else if (kineticEmphasis || cameraMove === "dramatic_whip_pan") {
        transition = prevTransition === "whip_slide" ? "whip_vertical_rise" : "whip_slide";
      } else {
        const candidateIdx = (Math.abs(seed) + i * 3) % SIGNATURE_TRANSITIONS.length;
        const cand = SIGNATURE_TRANSITIONS[candidateIdx];
        transition =
          cand === prevTransition
            ? SIGNATURE_TRANSITIONS[(candidateIdx + 1) % SIGNATURE_TRANSITIONS.length]
            : cand;
      }
      prevTransition = transition;
    }

    // 6-axis ShotVisualDNA: cohesive 3-Act lighting progression + varied framing + 35mm foreground depth
    const actShift = i === 0 ? 0 : i < totalBeats * 0.4 ? 0 : i < totalBeats * 0.78 ? 1 : 2;
    const lightingMood: DawahLightingMoodId =
      i === 0
        ? baseLightingMood
        : DAWAH_LIGHTING_MOODS[(baseMoodIdx + actShift) % DAWAH_LIGHTING_MOODS.length];

    let framingGrammar: CinemaFramingGrammarId =
      ALL_CINEMA_FRAMINGS[(Math.abs(seed) + i * 3) % ALL_CINEMA_FRAMINGS.length];
    if (framingGrammar === prevFraming) {
      framingGrammar =
        ALL_CINEMA_FRAMINGS[(Math.abs(seed) + i * 3 + 1) % ALL_CINEMA_FRAMINGS.length];
    }
    prevFraming = framingGrammar;

    const foregroundLayer: ForegroundDepthLayerId =
      worldId === "sabr_void_stage"
        ? "none"
        : DAWAH_FOREGROUND_LAYERS[(Math.abs(seed) + i * 2) % DAWAH_FOREGROUND_LAYERS.length];
    const architectureSeed = ((seed ^ Math.imul(i + 1, 2654435761)) >>> 0) % 100_000;

    const departureBoard =
      worldId === "sabr_departure_hall" ? pickDepartureBoardBg(slice.text, theme.id) : undefined;

    const arabicFloat = pickArabicFloat(
      slice.text,
      worldId,
      theme,
      i,
      slice.isQuranLeadIn,
      params.quranArabic,
    );

    const beat: Sabr2DBeatPlan = {
      beatIndex: i,
      startSec: slice.startSec,
      endSec: slice.endSec,
      spokenText: slice.text,
      worldId,
      renderStyle,
      action,
      prop,
      kufiColor,
      cameraMove,
      transition,
      weather,
      lightingMood,
      framingGrammar,
      foregroundLayer,
      architectureSeed,
      ...(departureBoard ? { boardHeader: departureBoard.boardHeader, boardStatus: departureBoard.boardStatus } : {}),
      ...(arabicFloat ? { arabicFloat } : {}),
      ...(counterHud ? { counterHud } : {}),
      ...(notificationCard ? { notificationCard } : {}),
      ...(kineticEmphasis ? { kineticEmphasis: true, emphasisTiltDeg } : {}),
    };

    beats.push(beat);
  }

  return {
    version: "sabr_2d_v1",
    totalDurationSec: Number(safeDuration.toFixed(3)),
    primaryTheme: theme.primaryThemeLabel,
    headerArabic,
    beats,
  };
}
