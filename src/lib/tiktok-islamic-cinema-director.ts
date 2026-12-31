import * as culori from "culori";
import { geminiChat } from "./gemini";
import { requiresSymbolicOnlyAction } from "./real-action-animator";
import type { HalalFoleyEventKind } from "./salafi-halal-sfx";
import type {
  ActorChoreographyId,
  SabrSafiCharacterSkin,
} from "./sabr-stories-character-rig";
import type { HeroPropId } from "./safideen-luxury-shaders";
import { sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import { extractVisualCues, type NoorVisualCue } from "./noor-cue-engine";

/**
 * NOOR CINEMA 8.0 — COMPOSABLE `Sabr Stories` × `SafiDeen` LIVE DIRECTOR ($0.00 VIDEO COST)
 *
 * Guarantees 1:1 visual storytelling cohesion ("за всяко нещо, за което се говори, максимално точни анимации"):
 *   1. Splits long narration (>3.8s) into crisp 2.2s–3.8s clause-level visual beats locked to exact wordTimings.
 *   2. Maps every spoken beat to one of 36 composable worlds combining:
 *        - 10 SafiDeen (`@safideenn`) brushed-gold & mist luxury scenes,
 *        - 14 Sabr Stories (`@sabr.stories4`) articulated 2-bone acting scenes (obsidian rim-lit & warm mosque),
 *        - 12 Nature & Sanctuary 2.5D parallax worlds (rain, book, battle, ocean, fire, waterfall, dawn, etc.).
 *   3. Extracts dynamic spoken numerals (`3..7`) & deed labels (`НАМАЗ / ПОСТ / САДАКА`) in pure Cyrillic.
 *   4. Strictly enforces Salafi Halal guardrails (`symbolicOnly` -> 0 human silhouettes whenever
 *      Prophets, Angels, or Sahabah are mentioned; 0 women, 0 faces, 0 animals, 0 occult symbols).
 */

export type TikTokVisualFamilyId =
  | "safideen_gold_luxury"
  | "sabr_dark_glow"
  | "sabr_warm_masjid"
  | "nature_parallax";

export type TikTokCinemaSceneId =
  // Legacy / Nature 24 (full compatibility)
  | "scene_rain_storm_mercy"
  | "scene_reading_book_sanctuary"
  | "scene_epic_halal_battle"
  | "scene_trial_clouds_parting_beam"
  | "scene_autumn_tree_forgiving_leaves"
  | "scene_ocean_tempest_ark"
  | "scene_desert_dunes_footsteps"
  | "scene_shattering_iron_chains"
  | "scene_raging_fire_warning"
  | "scene_jannah_waterfall_oasis"
  | "scene_mizan_scales_judgment"
  | "scene_sanctuary_doors_opening"
  | "scene_hourglass_passing_time"
  | "scene_olive_seed_barakah"
  | "scene_mountain_fajr_sunrise"
  | "scene_night_masjid_tahajjud"
  | "scene_starry_courtyard_dua"
  | "scene_cave_boulder_relief"
  | "scene_serene_lake_reflection"
  | "scene_lantern_dark_corridor"
  | "scene_compass_crossroads_path"
  | "scene_fortress_shield_citadel"
  | "scene_celestial_cosmos_ayat"
  | "scene_warm_home_hearth_mercy"
  // 12 Specialized Sabr Stories × SafiDeen Scenes (total 36)
  | "safi_spotlight_believer_mist"
  | "safi_spiral_erase_sins"
  | "safi_warning_steps_beam"
  | "safi_cracking_speech_bubble"
  | "safi_seven_orbs_grave_light"
  | "safi_breaking_gold_chain_ring"
  | "sabr_moonlight_prayer_dua"
  | "sabr_barrier_estrangement"
  | "sabr_grand_arch_chandeliers"
  | "sabr_masjid_brothers_salam"
  | "sabr_golden_deeds_spotlight"
  | "sabr_melting_candle_sacrifice"
  | "sabr_rainy_road_safar_car"
  | "sabr_bridge_over_chasm"
  | "sabr_warm_room_nasiha"
  | "sabr_tahajjud_wakeup_night"
  | "sabr_phone_vs_quran"
  | "sabr_heavy_boulder_relief";

export type TikTokCameraMotionId =
  | "cinematic_push_in"
  | "parallax_pan_right"
  | "parallax_pan_left"
  | "crane_ascend_hope"
  | "dramatic_pull_back"
  | "epic_impact_track";

export type TikTokWeatherKind =
  | "pouring_rain"
  | "parting_storm_sunbeam"
  | "warm_dust_motes"
  | "battle_smoke_embers"
  | "falling_golden_leaves"
  | "sea_spray_lightning"
  | "desert_sand_breeze"
  | "rising_fire_sparks"
  | "oasis_mist_rays"
  | "starry_shimmer";

export type TikTokSilhouettePose =
  | "none"
  | "standing_contemplation"
  | "dua_raised_hands"
  | "seated_reading"
  | "walking_traveler"
  | "sujood_prostration"
  | "steadfast_guardian";

export interface TikTokOklchWorldPalette {
  skyZenith: string;
  skyMid: string;
  skyHorizon: string;
  celestialCore: string;
  celestialGlow: string;
  farHorizon: string;
  midPlane: string;
  nearArchitecture: string;
  groundTop: string;
  groundBottom: string;
  specularHighlight: string;
  accentPrimary: string;
  accentWarm: string;
  hazeRgba: string;
  vignetteDark: string;
}

export interface TikTokCinemaBeat {
  beatIndex: number;
  parentSceneIndex: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  shotStartSec: number;
  shotEndSec: number;
  shotIndex: number;
  spokenText: string;
  sceneId: TikTokCinemaSceneId;
  visualFamily: TikTokVisualFamilyId;
  characterSkin: SabrSafiCharacterSkin;
  actorChoreography: ActorChoreographyId;
  heroProp: HeroPropId;
  numberCount?: number;
  deedBrickLabelsBg?: string[];
  weather: TikTokWeatherKind;
  camera: TikTokCameraMotionId;
  /** Normalized light source position [0..1] unifying sky glow, god-rays, floor reflection & rim light */
  lightSource: { x01: number; y01: number; radius01: number; intensity: number };
  /** Unified horizon Y on 1080x1920 canvas (typically 1130..1185) so background & action share 1 perspective */
  horizonY: number;
  symbolicOnly: boolean;
  silhouettePose: TikTokSilhouettePose;
  silhouetteX01: number;
  weatherIntensity: number;
  palette: TikTokOklchWorldPalette;
  sfxAction?: HalalFoleyEventKind;
  cues?: NoorVisualCue[];
}

export interface TikTokCinemaPlan {
  version: "noor_cinema_9.0" | "noor_cinema_8.0" | "tiktok_cinema_7.0";
  masterGradeId: string;
  totalDurationSec: number;
  beats: TikTokCinemaBeat[];
}

interface RawSceneRule {
  id: TikTokCinemaSceneId;
  patterns: Array<{ re: RegExp; weight: number }>;
  defaultWeather: TikTokWeatherKind;
  defaultCamera: TikTokCameraMotionId;
  defaultPose: TikTokSilhouettePose;
  visualFamily?: TikTokVisualFamilyId;
  characterSkin?: SabrSafiCharacterSkin;
  actorChoreography?: ActorChoreographyId;
  heroProp?: HeroPropId;
  lightX01: number;
  lightY01: number;
  horizonY: number;
  sfxAction: HalalFoleyEventKind;
  palette: Omit<TikTokOklchWorldPalette, "hazeRgba">;
}

function oklchMixHex(hexA: string, hexB: string, t: number): string {
  try {
    const fn = culori.interpolate([hexA, hexB], "oklch");
    return culori.formatHex(fn(Math.max(0, Math.min(1, t)))) || hexA;
  } catch {
    return hexA;
  }
}

function hexToRgba(hex: string, alpha: number): string {
  try {
    const c = culori.rgb(hex);
    if (!c) return `rgba(245, 199, 107, ${alpha})`;
    const r = Math.round(Math.max(0, Math.min(1, c.r)) * 255);
    const g = Math.round(Math.max(0, Math.min(1, c.g)) * 255);
    const b = Math.round(Math.max(0, Math.min(1, c.b)) * 255);
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  } catch {
    return `rgba(245, 199, 107, ${alpha})`;
  }
}

const SCENE_CATALOG: Record<TikTokCinemaSceneId, RawSceneRule> = {
  scene_rain_storm_mercy: {
    id: "scene_rain_storm_mercy",
    patterns: [
      { re: /(?<!\p{L})(дъжд\p{L}*|завал\p{L}*|вали|валя\p{L}*|порой\p{L}*|капк\p{L}*|роса\p{L}*|облац\p{L}*|буря\p{L}*|гръм\p{L}*)/giu, weight: 14 },
      { re: /(небесн\p{L}*\s+вод\p{L}*|съживява\s+земят\p{L}*|след\s+бурят\p{L}*|мокр\p{L}*\s+зем\p{L}*)/giu, weight: 16 },
    ],
    defaultWeather: "pouring_rain",
    defaultCamera: "cinematic_push_in",
    defaultPose: "dua_raised_hands",
    lightX01: 0.55,
    lightY01: 0.31,
    horizonY: 1155,
    sfxAction: "pouring_rain_shower" as HalalFoleyEventKind,
    palette: {
      skyZenith: "#07111E",
      skyMid: "#11283F",
      skyHorizon: "#274D68",
      celestialCore: "#FCE7B2",
      celestialGlow: "#7CC4E8",
      farHorizon: "#163147",
      midPlane: "#0E2233",
      nearArchitecture: "#091724",
      groundTop: "#132B3D",
      groundBottom: "#061019",
      specularHighlight: "#BAE6FD",
      accentPrimary: "#7DD3FC",
      accentWarm: "#FDE68A",
      vignetteDark: "#030810",
    },
  },
  scene_reading_book_sanctuary: {
    id: "scene_reading_book_sanctuary",
    patterns: [
      { re: /(?<!\p{L})(чет\p{L}*|прочет\p{L}*|книг\p{L}*|коран\p{L}*|мусхаф\p{L}*|страниц\p{L}*|отвор\p{L}*\s+книг\p{L}*)/giu, weight: 16 },
      { re: /(?<!\p{L})(аят\p{L}*|сура\p{L}*|хадис\p{L}*|знани\p{L}*|учен\p{L}*|писани\p{L}*|откровени\p{L}*|слово\p{L}*|мъдрост\p{L}*|науч\p{L}*)/giu, weight: 11 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "seated_reading",
    lightX01: 0.48,
    lightY01: 0.37,
    horizonY: 1165,
    sfxAction: "parchment_page_turn",
    palette: {
      skyZenith: "#070E22",
      skyMid: "#122142",
      skyHorizon: "#263B63",
      celestialCore: "#FFF3C4",
      celestialGlow: "#F59E0B",
      farHorizon: "#172544",
      midPlane: "#1C1613",
      nearArchitecture: "#120E0C",
      groundTop: "#2A1E17",
      groundBottom: "#0E0A08",
      specularHighlight: "#FCD34D",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF3C7",
      vignetteDark: "#060508",
    },
  },
  scene_epic_halal_battle: {
    id: "scene_epic_halal_battle",
    patterns: [
      { re: /(?<!\p{L})(битк\p{L}*|сражени\p{L}*|сражав\p{L}*|бой(?!\p{L})|бойн\p{L}*|войн\p{L}*|войск\p{L}*|арми\p{L}*|враг\p{L}*)/giu, weight: 17 },
      { re: /(?<!\p{L})(щит\p{L}*|стрел\p{L}*|меч\p{L}*|копи\p{L}*|знамен\p{L}*|знаме\p{L}*|побед\p{L}*|смелост\p{L}*|отбран\p{L}*|удърж\p{L}*)/giu, weight: 13 },
    ],
    defaultWeather: "battle_smoke_embers",
    defaultCamera: "epic_impact_track",
    defaultPose: "steadfast_guardian",
    lightX01: 0.62,
    lightY01: 0.44,
    horizonY: 1150,
    sfxAction: "battle_wind_and_shield" as HalalFoleyEventKind,
    palette: {
      skyZenith: "#14090D",
      skyMid: "#3B1518",
      skyHorizon: "#8C3B1E",
      celestialCore: "#FDE68A",
      celestialGlow: "#F97316",
      farHorizon: "#4A1E1B",
      midPlane: "#2B1212",
      nearArchitecture: "#180A0B",
      groundTop: "#2D1612",
      groundBottom: "#0F0707",
      specularHighlight: "#FBBF24",
      accentPrimary: "#F59E0B",
      accentWarm: "#FDBA74",
      vignetteDark: "#090405",
    },
  },
  scene_trial_clouds_parting_beam: {
    id: "scene_trial_clouds_parting_beam",
    patterns: [
      { re: /(?<!\p{L})(изпитани\p{L}*|изпитв\p{L}*|тежко\p{L}*|тежък|тежест\p{L}*|трудност\p{L}*|беда\p{L}*|болка\p{L}*|скръб\p{L}*|тъга\p{L}*)/giu, weight: 13 },
      { re: /(скритат\p{L}*\s+милост|зад\s+тежкото|след\s+всяка\s+трудност|милост\p{L}*|търпени\p{L}*|сабр|уповани\p{L}*)/giu, weight: 12 },
    ],
    defaultWeather: "parting_storm_sunbeam",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.31,
    horizonY: 1152,
    sfxAction: "deep_wind_gust",
    palette: {
      skyZenith: "#080F1E",
      skyMid: "#192B48",
      skyHorizon: "#4B5E78",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F5C76B",
      farHorizon: "#23354F",
      midPlane: "#162236",
      nearArchitecture: "#0C1422",
      groundTop: "#232B38",
      groundBottom: "#0A0F18",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5C76B",
      accentWarm: "#FEF3C7",
      vignetteDark: "#04070E",
    },
  },
  scene_autumn_tree_forgiving_leaves: {
    id: "scene_autumn_tree_forgiving_leaves",
    patterns: [
      { re: /(?<!\p{L})(лист\p{L}*|рони\p{L}*|опадв\p{L}*|клони\p{L}*|болест\p{L}*|треск\p{L}*|умор\p{L}*|страдани\p{L}*)/giu, weight: 13 },
      { re: /(изтрива\s+грех\p{L}*|падат\s+грех\p{L}*|опрощава\s+грех\p{L}*|пречиств\p{L}*|прошк\p{L}*|опрощени\p{L}*)/giu, weight: 15 },
    ],
    defaultWeather: "falling_golden_leaves",
    defaultCamera: "parallax_pan_right",
    defaultPose: "standing_contemplation",
    lightX01: 0.66,
    lightY01: 0.34,
    horizonY: 1158,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#0D1624",
      skyMid: "#22364A",
      skyHorizon: "#6B5B45",
      celestialCore: "#FFF7D6",
      celestialGlow: "#F59E0B",
      farHorizon: "#2D3B46",
      midPlane: "#1E2830",
      nearArchitecture: "#141A1F",
      groundTop: "#2B251E",
      groundBottom: "#0F0D0B",
      specularHighlight: "#FCD34D",
      accentPrimary: "#F59E0B",
      accentWarm: "#FDE68A",
      vignetteDark: "#07090D",
    },
  },
  scene_ocean_tempest_ark: {
    id: "scene_ocean_tempest_ark",
    patterns: [
      { re: /(?<!\p{L})(море\p{L}*|морск\p{L}*|океан\p{L}*|вълн\p{L}*|кораб\p{L}*|ковчег\p{L}*|потоп\p{L}*|дълбин\p{L}*|бряг\p{L}*|брег\p{L}*)/giu, weight: 16 },
    ],
    defaultWeather: "sea_spray_lightning",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "none",
    lightX01: 0.45,
    lightY01: 0.28,
    horizonY: 1135,
    sfxAction: "deep_wind_gust",
    palette: {
      skyZenith: "#040D18",
      skyMid: "#0D263B",
      skyHorizon: "#1E4E68",
      celestialCore: "#E0F2FE",
      celestialGlow: "#38BDF8",
      farHorizon: "#0F354C",
      midPlane: "#092638",
      nearArchitecture: "#061A28",
      groundTop: "#0C3B54",
      groundBottom: "#041521",
      specularHighlight: "#BAE6FD",
      accentPrimary: "#38BDF8",
      accentWarm: "#FDE68A",
      vignetteDark: "#02080F",
    },
  },
  scene_desert_dunes_footsteps: {
    id: "scene_desert_dunes_footsteps",
    patterns: [
      { re: /(?<!\p{L})(пустин\p{L}*|пясъ\p{L}*|дюни\p{L}*|керван\p{L}*|оазис\p{L}*|жажд\p{L}*|странник\p{L}*|пътник\p{L}*)/giu, weight: 15 },
      { re: /(?<!\p{L})(дуня\p{L}*|този\s+свят|пътуван\p{L}*|стъпк\p{L}*|крачк\p{L}*|преходен)/giu, weight: 12 },
    ],
    defaultWeather: "desert_sand_breeze",
    defaultCamera: "parallax_pan_right",
    defaultPose: "walking_traveler",
    lightX01: 0.72,
    lightY01: 0.42,
    horizonY: 1145,
    sfxAction: "stone_footsteps",
    palette: {
      skyZenith: "#1A1228",
      skyMid: "#4E2A42",
      skyHorizon: "#C87A42",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F59E0B",
      farHorizon: "#8C4E2B",
      midPlane: "#63341D",
      nearArchitecture: "#3B1D10",
      groundTop: "#A66030",
      groundBottom: "#33190B",
      specularHighlight: "#FDE68A",
      accentPrimary: "#FBBF24",
      accentWarm: "#FED7AA",
      vignetteDark: "#0E080A",
    },
  },
  scene_shattering_iron_chains: {
    id: "scene_shattering_iron_chains",
    patterns: [
      { re: /(?<!\p{L})(вериг\p{L}*|оков\p{L}*|робств\p{L}*|плен\p{L}*|освобод\p{L}*|свобод\p{L}*|разкъс\p{L}*|счуп\p{L}*\s+оков\p{L}*|капан\p{L}*)/giu, weight: 16 },
    ],
    defaultWeather: "rising_fire_sparks",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "dua_raised_hands",
    lightX01: 0.50,
    lightY01: 0.48,
    horizonY: 1160,
    sfxAction: "dry_chain_snap",
    palette: {
      skyZenith: "#090D16",
      skyMid: "#182235",
      skyHorizon: "#384963",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F59E0B",
      farHorizon: "#222E42",
      midPlane: "#151D2B",
      nearArchitecture: "#0C111A",
      groundTop: "#1F2838",
      groundBottom: "#090C12",
      specularHighlight: "#FCD34D",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF08A",
      vignetteDark: "#04060A",
    },
  },
  scene_raging_fire_warning: {
    id: "scene_raging_fire_warning",
    patterns: [
      { re: /(?<!\p{L})(огън\p{L}*|огнен\p{L}*|пламъ\p{L}*|ад(?!\p{L})|ада(?!\p{L})|джаханнам\p{L}*|джехеннем\p{L}*|изгаря\p{L}*|изгор\p{L}*|жарав\p{L}*|пепел\p{L}*)/giu, weight: 17 },
      { re: /(пазете\s+се\s+от\s+огън\p{L}*|тежко\s+наказани\p{L}*|гнев\p{L}*\s+на\s+аллах)/giu, weight: 15 },
    ],
    defaultWeather: "rising_fire_sparks",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.68,
    horizonY: 1170,
    sfxAction: "fire_embers_crackle" as HalalFoleyEventKind,
    palette: {
      skyZenith: "#0D0506",
      skyMid: "#2A0B0B",
      skyHorizon: "#7F1D1D",
      celestialCore: "#FEF08A",
      celestialGlow: "#EA580C",
      farHorizon: "#451010",
      midPlane: "#280909",
      nearArchitecture: "#140405",
      groundTop: "#38100C",
      groundBottom: "#0E0303",
      specularHighlight: "#FB923C",
      accentPrimary: "#F97316",
      accentWarm: "#FDE047",
      vignetteDark: "#070202",
    },
  },
  scene_jannah_waterfall_oasis: {
    id: "scene_jannah_waterfall_oasis",
    patterns: [
      { re: /(?<!\p{L})(дженнет\p{L}*|рай(?!\p{L})|рая(?!\p{L})|райск\p{L}*|градин\p{L}*|водопад\p{L}*|реки\p{L}*|река\p{L}*|извор\p{L}*|блаженств\p{L}*)/giu, weight: 16 },
    ],
    defaultWeather: "oasis_mist_rays",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "none",
    lightX01: 0.52,
    lightY01: 0.26,
    horizonY: 1155,
    sfxAction: "water_mercy_ripple",
    palette: {
      skyZenith: "#05201C",
      skyMid: "#0E4A3E",
      skyHorizon: "#348F76",
      celestialCore: "#FFFBEB",
      celestialGlow: "#6EE7B7",
      farHorizon: "#14594B",
      midPlane: "#0B3B31",
      nearArchitecture: "#06241E",
      groundTop: "#115E52",
      groundBottom: "#05211D",
      specularHighlight: "#A7F3D0",
      accentPrimary: "#34D399",
      accentWarm: "#FDE68A",
      vignetteDark: "#02110E",
    },
  },
  scene_mizan_scales_judgment: {
    id: "scene_mizan_scales_judgment",
    patterns: [
      { re: /(?<!\p{L})(везн\p{L}*|мизан\p{L}*|претегл\p{L}*|тежат|тежи|съдния\s+ден|съдният\s+ден|възкресени\p{L}*|равносметк\p{L}*|справедливост\p{L}*)/giu, weight: 16 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.32,
    horizonY: 1160,
    sfxAction: "earth_stone_rumble",
    palette: {
      skyZenith: "#0B0D1F",
      skyMid: "#1E2246",
      skyHorizon: "#4A436E",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F5C76B",
      farHorizon: "#2A2B52",
      midPlane: "#191B38",
      nearArchitecture: "#0E1024",
      groundTop: "#252442",
      groundBottom: "#0A0B18",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5C76B",
      accentWarm: "#FEF3C7",
      vignetteDark: "#050610",
    },
  },
  scene_sanctuary_doors_opening: {
    id: "scene_sanctuary_doors_opening",
    patterns: [
      { re: /(?<!\p{L})(врат\p{L}*|порт\p{L}*|отвар\p{L}*|отворен\p{L}*|ключ\p{L}*|покаяни\p{L}*|тауба\p{L}*|приема|завърн\p{L}*\s+се)/giu, weight: 15 },
    ],
    defaultWeather: "oasis_mist_rays",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.45,
    horizonY: 1165,
    sfxAction: "wood_gate_open",
    palette: {
      skyZenith: "#0C1322",
      skyMid: "#23314C",
      skyHorizon: "#7A5C38",
      celestialCore: "#FFFDF2",
      celestialGlow: "#FBBF24",
      farHorizon: "#3D352E",
      midPlane: "#241D18",
      nearArchitecture: "#14100D",
      groundTop: "#33281E",
      groundBottom: "#100D0A",
      specularHighlight: "#FDE68A",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF3C7",
      vignetteDark: "#070606",
    },
  },
  scene_hourglass_passing_time: {
    id: "scene_hourglass_passing_time",
    patterns: [
      { re: /(?<!\p{L})(време\p{L}*|часовник\p{L}*|секунд\p{L}*|минут\p{L}*|часът|аср(?!\p{L})|смърт\p{L}*|животът\s+е\s+кратък|отлага\p{L}*|преди\s+да\s+е\s+късно)/giu, weight: 15 },
    ],
    defaultWeather: "desert_sand_breeze",
    defaultCamera: "cinematic_push_in",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.42,
    horizonY: 1160,
    sfxAction: "sand_hourglass_trickle",
    palette: {
      skyZenith: "#110E1C",
      skyMid: "#2E2440",
      skyHorizon: "#78533A",
      celestialCore: "#FEF3C7",
      celestialGlow: "#F59E0B",
      farHorizon: "#40303C",
      midPlane: "#261C26",
      nearArchitecture: "#150F16",
      groundTop: "#382920",
      groundBottom: "#120D0B",
      specularHighlight: "#FCD34D",
      accentPrimary: "#F59E0B",
      accentWarm: "#FDE68A",
      vignetteDark: "#08060A",
    },
  },
  scene_olive_seed_barakah: {
    id: "scene_olive_seed_barakah",
    patterns: [
      { re: /(?<!\p{L})(семе\p{L}*|зрънц\p{L}*|покъл\p{L}*|расте\p{L}*|израст\p{L}*|плод\p{L}*|маслин\p{L}*|дърво\p{L}*|корен\p{L}*)/giu, weight: 14 },
      { re: /(?<!\p{L})(садака\p{L}*|милостин\p{L}*|дари\p{L}*|даряв\p{L}*|умножав\p{L}*|барака\p{L}*|благодат\p{L}*|препитани\p{L}*|ризк)/giu, weight: 13 },
    ],
    defaultWeather: "oasis_mist_rays",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.30,
    horizonY: 1158,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#081C18",
      skyMid: "#153E33",
      skyHorizon: "#4C7A58",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FCD34D",
      farHorizon: "#1E4638",
      midPlane: "#143026",
      nearArchitecture: "#0B1D17",
      groundTop: "#233827",
      groundBottom: "#0B140D",
      specularHighlight: "#FDE68A",
      accentPrimary: "#A7F3D0",
      accentWarm: "#FBBF24",
      vignetteDark: "#040C09",
    },
  },
  scene_mountain_fajr_sunrise: {
    id: "scene_mountain_fajr_sunrise",
    patterns: [
      { re: /(?<!\p{L})(планин\p{L}*|връх|върх\p{L}*|скали\p{L}*|изгрев\p{L}*|зора\p{L}*|фаджр\p{L}*|утро\p{L}*|утрин\p{L}*|нов\s+ден|надежд\p{L}*)/giu, weight: 14 },
    ],
    defaultWeather: "oasis_mist_rays",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "standing_contemplation",
    lightX01: 0.54,
    lightY01: 0.46,
    horizonY: 1148,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#101830",
      skyMid: "#343B63",
      skyHorizon: "#D98A4E",
      celestialCore: "#FFFDF5",
      celestialGlow: "#FBBF24",
      farHorizon: "#4C4463",
      midPlane: "#2E2B44",
      nearArchitecture: "#191829",
      groundTop: "#332B38",
      groundBottom: "#110F17",
      specularHighlight: "#FDE68A",
      accentPrimary: "#FBBF24",
      accentWarm: "#FED7AA",
      vignetteDark: "#080912",
    },
  },
  scene_night_masjid_tahajjud: {
    id: "scene_night_masjid_tahajjud",
    patterns: [
      { re: /(?<!\p{L})(джами\p{L}*|минаре\p{L}*|намаз\p{L}*|суджуд\p{L}*|руку\p{L}*|поклонени\p{L}*|тахаджуд\p{L}*|езан\p{L}*|кибла\p{L}*)/giu, weight: 16 },
    ],
    defaultWeather: "starry_shimmer",
    defaultCamera: "cinematic_push_in",
    defaultPose: "sujood_prostration",
    lightX01: 0.68,
    lightY01: 0.24,
    horizonY: 1160,
    sfxAction: "cloth_prayer_settle",
    palette: {
      skyZenith: "#040917",
      skyMid: "#0B1B3B",
      skyHorizon: "#1B355E",
      celestialCore: "#FEF9C3",
      celestialGlow: "#FDE047",
      farHorizon: "#102344",
      midPlane: "#0A1730",
      nearArchitecture: "#060E1F",
      groundTop: "#13223D",
      groundBottom: "#060C1A",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5C76B",
      accentWarm: "#BAE6FD",
      vignetteDark: "#02050E",
    },
  },
  scene_starry_courtyard_dua: {
    id: "scene_starry_courtyard_dua",
    patterns: [
      { re: /(?<!\p{L})(дуа\p{L}*|молб\p{L}*|помоли\p{L}*|моли(?!\p{L})|зова\p{L}*|позов\p{L}*|вдигн\p{L}*\s+ръце|сълз\p{L}*|плач\p{L}*|нощт\p{L}*)/giu, weight: 15 },
    ],
    defaultWeather: "starry_shimmer",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "dua_raised_hands",
    lightX01: 0.50,
    lightY01: 0.24,
    horizonY: 1158,
    sfxAction: "lantern_warm_flicker",
    palette: {
      skyZenith: "#050A1C",
      skyMid: "#101E42",
      skyHorizon: "#233B6E",
      celestialCore: "#FEF9C3",
      celestialGlow: "#93C5FD",
      farHorizon: "#15274F",
      midPlane: "#0D1936",
      nearArchitecture: "#081024",
      groundTop: "#162647",
      groundBottom: "#070E1F",
      specularHighlight: "#BFDBFE",
      accentPrimary: "#F5C76B",
      accentWarm: "#E0F2FE",
      vignetteDark: "#030611",
    },
  },
  scene_cave_boulder_relief: {
    id: "scene_cave_boulder_relief",
    patterns: [
      { re: /(?<!\p{L})(пещер\p{L}*|скала\p{L}*|камък\p{L}*|безизходиц\p{L}*|притиснат\p{L}*|затворен\p{L}*|отмест\p{L}*|изход\p{L}*)/giu, weight: 15 },
    ],
    defaultWeather: "parting_storm_sunbeam",
    defaultCamera: "cinematic_push_in",
    defaultPose: "none",
    lightX01: 0.52,
    lightY01: 0.44,
    horizonY: 1165,
    sfxAction: "earth_stone_rumble",
    palette: {
      skyZenith: "#0A0E17",
      skyMid: "#1D283A",
      skyHorizon: "#6E5A3E",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FBBF24",
      farHorizon: "#2B323D",
      midPlane: "#1B1F26",
      nearArchitecture: "#0F1217",
      groundTop: "#292622",
      groundBottom: "#0D0C0B",
      specularHighlight: "#FDE68A",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF3C7",
      vignetteDark: "#050608",
    },
  },
  scene_serene_lake_reflection: {
    id: "scene_serene_lake_reflection",
    patterns: [
      { re: /(?<!\p{L})(сърц\p{L}*|душ\p{L}*|покой\p{L}*|спокойстви\p{L}*|тишин\p{L}*|мир(?!\p{L})|зикр\p{L}*|споменаван\p{L}*|искреност\p{L}*|чистот\p{L}*)/giu, weight: 13 },
    ],
    defaultWeather: "starry_shimmer",
    defaultCamera: "parallax_pan_left",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.28,
    horizonY: 1138,
    sfxAction: "water_mercy_ripple",
    palette: {
      skyZenith: "#061322",
      skyMid: "#102E4A",
      skyHorizon: "#285D78",
      celestialCore: "#FEF9C3",
      celestialGlow: "#67E8F9",
      farHorizon: "#133B54",
      midPlane: "#0C293D",
      nearArchitecture: "#071B29",
      groundTop: "#12425C",
      groundBottom: "#061926",
      specularHighlight: "#A5F3FC",
      accentPrimary: "#67E8F9",
      accentWarm: "#FDE68A",
      vignetteDark: "#030B14",
    },
  },
  scene_lantern_dark_corridor: {
    id: "scene_lantern_dark_corridor",
    patterns: [
      { re: /(?<!\p{L})(мрак\p{L}*|тъмнин\p{L}*|заблуд\p{L}*|фенер\p{L}*|ламп\p{L}*|светилни\p{L}*|светлин\p{L}*|напътстви\p{L}*|хидая\p{L}*|иман\p{L}*|вяр\p{L}*)/giu, weight: 13 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "walking_traveler",
    lightX01: 0.50,
    lightY01: 0.40,
    horizonY: 1162,
    sfxAction: "lantern_warm_flicker",
    palette: {
      skyZenith: "#080B14",
      skyMid: "#141C2E",
      skyHorizon: "#2C3548",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F59E0B",
      farHorizon: "#1A2233",
      midPlane: "#121724",
      nearArchitecture: "#0A0E17",
      groundTop: "#26201B",
      groundBottom: "#0B0A09",
      specularHighlight: "#FBBF24",
      accentPrimary: "#F59E0B",
      accentWarm: "#FEF3C7",
      vignetteDark: "#04050A",
    },
  },
  scene_compass_crossroads_path: {
    id: "scene_compass_crossroads_path",
    patterns: [
      { re: /(?<!\p{L})(път(?!\p{L})|пътя(?!\p{L})|пътищ\p{L}*|кръстопът\p{L}*|избор\p{L}*|посок\p{L}*|сират\p{L}*|правия\s+път|следва\p{L}*)/giu, weight: 13 },
    ],
    defaultWeather: "oasis_mist_rays",
    defaultCamera: "cinematic_push_in",
    defaultPose: "walking_traveler",
    lightX01: 0.58,
    lightY01: 0.36,
    horizonY: 1150,
    sfxAction: "stone_footsteps",
    palette: {
      skyZenith: "#0B1324",
      skyMid: "#1F3352",
      skyHorizon: "#596878",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F5C76B",
      farHorizon: "#2B3C54",
      midPlane: "#1B2738",
      nearArchitecture: "#101824",
      groundTop: "#2B2D36",
      groundBottom: "#0E1017",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5C76B",
      accentWarm: "#FEF3C7",
      vignetteDark: "#050811",
    },
  },
  scene_fortress_shield_citadel: {
    id: "scene_fortress_shield_citadel",
    patterns: [
      { re: /(?<!\p{L})(крепост\p{L}*|цитадел\p{L}*|закрил\p{L}*|пази|опаз\p{L}*|защит\p{L}*|убежищ\p{L}*|шейтан\p{L}*|зло\p{L}*|азкар\p{L}*)/giu, weight: 14 },
    ],
    defaultWeather: "parting_storm_sunbeam",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "steadfast_guardian",
    lightX01: 0.50,
    lightY01: 0.30,
    horizonY: 1155,
    sfxAction: "deep_wind_gust",
    palette: {
      skyZenith: "#08121C",
      skyMid: "#162E42",
      skyHorizon: "#35586E",
      celestialCore: "#FFFBEB",
      celestialGlow: "#38BDF8",
      farHorizon: "#1D384D",
      midPlane: "#132636",
      nearArchitecture: "#0B1722",
      groundTop: "#1B2E3D",
      groundBottom: "#08111A",
      specularHighlight: "#BAE6FD",
      accentPrimary: "#F5C76B",
      accentWarm: "#7DD3FC",
      vignetteDark: "#040910",
    },
  },
  scene_celestial_cosmos_ayat: {
    id: "scene_celestial_cosmos_ayat",
    patterns: [
      { re: /(?<!\p{L})(вселен\p{L}*|космос\p{L}*|небеса\p{L}*|звезд\p{L}*|слънц\p{L}*|луна\p{L}*|творени\p{L}*|знамени\p{L}*|създал\p{L}*|величи\p{L}*|всемогъщ\p{L}*)/giu, weight: 13 },
    ],
    defaultWeather: "starry_shimmer",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.26,
    horizonY: 1155,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#040714",
      skyMid: "#0E1838",
      skyHorizon: "#273869",
      celestialCore: "#FFFBEB",
      celestialGlow: "#818CF8",
      farHorizon: "#172247",
      midPlane: "#0E1630",
      nearArchitecture: "#070C1C",
      groundTop: "#141D3B",
      groundBottom: "#050917",
      specularHighlight: "#C7D2FE",
      accentPrimary: "#F5C76B",
      accentWarm: "#A5B4FC",
      vignetteDark: "#02040C",
    },
  },
  scene_warm_home_hearth_mercy: {
    id: "scene_warm_home_hearth_mercy",
    patterns: [
      { re: /(?<!\p{L})(майк\p{L}*|баща\p{L}*|родител\p{L}*|семейств\p{L}*|дом(?!\p{L})|дома(?!\p{L})|деца\p{L}*|дете\p{L}*|доброт\p{L}*|усмивк\p{L}*|ближн\p{L}*|съсед\p{L}*|брат\p{L}*)/giu, weight: 15 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "parallax_pan_right",
    defaultPose: "seated_reading",
    lightX01: 0.60,
    lightY01: 0.40,
    horizonY: 1160,
    sfxAction: "lantern_warm_flicker",
    palette: {
      skyZenith: "#1C1018",
      skyMid: "#4A2533",
      skyHorizon: "#B86B43",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FBBF24",
      farHorizon: "#6E3B2B",
      midPlane: "#45231A",
      nearArchitecture: "#26130E",
      groundTop: "#4A2B1D",
      groundBottom: "#170D09",
      specularHighlight: "#FDE68A",
      accentPrimary: "#FBBF24",
      accentWarm: "#FED7AA",
      vignetteDark: "#0C0608",
    },
  },
  // =========================================================================
  // 18 NEW SABR STORIES (@sabr.stories4) × SAFIDEEN (@safideenn) WORLDS
  // =========================================================================
  safi_spotlight_believer_mist: {
    id: "safi_spotlight_believer_mist",
    visualFamily: "safideen_gold_luxury",
    characterSkin: "safi_white_thobe",
    actorChoreography: "stand_gaze_spotlight",
    heroProp: "none",
    patterns: [
      { re: /\b(въпрос\w*|пред\s+аллах|какво\s+ще\s+отговор\w*|доволен\s+ли\s+си|в\s+дженнета\s+аллах|равносметк\w*)/giu, weight: 18 },
      { re: /\b(застан\w*\s+пред|съдния\s+час|осъзна\w*\s+се)/giu, weight: 13 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.24,
    horizonY: 1175,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#070B16",
      skyMid: "#181E2D",
      skyHorizon: "#594A31",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F7D782",
      farHorizon: "#23293A",
      midPlane: "#151A26",
      nearArchitecture: "#0B0E17",
      groundTop: "#1C2130",
      groundBottom: "#06080F",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FFF3C4",
      vignetteDark: "#04060B",
    },
  },
  safi_spiral_erase_sins: {
    id: "safi_spiral_erase_sins",
    visualFamily: "safideen_gold_luxury",
    characterSkin: "safi_white_thobe",
    actorChoreography: "spiral_purification_stand",
    heroProp: "spiral_sin_to_gold_ribbon",
    patterns: [
      { re: /(изтрив\w*\s+грех\w*|изтри\w*\s+грех\w*|пречиств\w*\s+от\s+грех\w*|опрощав\w*\s+грех\w*|неща,?\s+които\s+изтрив\w*)/giu, weight: 22 },
      { re: /\b(истигфар\w*|астагфируллах|покаяни\w*\s+измива|греховете\s+ти)/giu, weight: 16 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.24,
    horizonY: 1175,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#070B16",
      skyMid: "#1B2130",
      skyHorizon: "#6E5A38",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F7D782",
      farHorizon: "#252B3B",
      midPlane: "#161B28",
      nearArchitecture: "#0B0E17",
      groundTop: "#1C2130",
      groundBottom: "#06080F",
      specularHighlight: "#FEF08A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FFF8DB",
      vignetteDark: "#04060B",
    },
  },
  safi_warning_steps_beam: {
    id: "safi_warning_steps_beam",
    visualFamily: "safideen_gold_luxury",
    characterSkin: "none",
    actorChoreography: "none",
    heroProp: "warning_steps_crimson_beam",
    patterns: [
      { re: /\b(стъпк\w*\s+към|капан\w*\s+на\s+шейтан|зина\w*|прелюбодеяни\w*|приближав\w*\s+до\s+грях|забранен\w*\s+поглед)/giu, weight: 20 },
      { re: /(5\s+стъпк|пет\s+стъпк|предупреждени\w*\s+срещу)/giu, weight: 18 },
    ],
    defaultWeather: "rising_fire_sparks",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.24,
    horizonY: 1175,
    sfxAction: "deep_wind_gust",
    palette: {
      skyZenith: "#09060B",
      skyMid: "#2A1116",
      skyHorizon: "#6B2420",
      celestialCore: "#FECACA",
      celestialGlow: "#EF4444",
      farHorizon: "#2B1418",
      midPlane: "#1B0C10",
      nearArchitecture: "#0D0609",
      groundTop: "#1E1014",
      groundBottom: "#060306",
      specularHighlight: "#FCA5A5",
      accentPrimary: "#F59E0B",
      accentWarm: "#FDE68A",
      vignetteDark: "#040204",
    },
  },
  safi_cracking_speech_bubble: {
    id: "safi_cracking_speech_bubble",
    visualFamily: "safideen_gold_luxury",
    characterSkin: "none",
    actorChoreography: "none",
    heroProp: "cracking_gold_speech_bubble",
    patterns: [
      { re: /\b(кълн\w*|клетв\w*|гийба\w*|злослов\w*|клюк\w*|лъж\w*|лък\w*|обид\w*|псувн\w*|език\w*|остра\s+дума|говориш\s+зад\s+гърба)/giu, weight: 20 },
      { re: /\b(дума\w*\s+е\s+грях|грях\s+на\s+езика|пази\s+езика)/giu, weight: 19 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.25,
    horizonY: 1175,
    sfxAction: "dry_chain_snap",
    palette: {
      skyZenith: "#070A13",
      skyMid: "#1B1E28",
      skyHorizon: "#5B4A30",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F5CB63",
      farHorizon: "#222532",
      midPlane: "#151822",
      nearArchitecture: "#0A0C12",
      groundTop: "#1A1E29",
      groundBottom: "#06080E",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FFF7D6",
      vignetteDark: "#040509",
    },
  },
  safi_seven_orbs_grave_light: {
    id: "safi_seven_orbs_grave_light",
    visualFamily: "safideen_gold_luxury",
    characterSkin: "none",
    actorChoreography: "none",
    heroProp: "numbered_orbs_grave_light",
    patterns: [
      { re: /\b(гроб\w*|кабър\w*|след\s+смъртта|садака\s+джария|продължават\s+след|непрекъсната\s+награда|вечна\s+награда)/giu, weight: 21 },
      { re: /(7\s+дела|седем\s+дела|остават\s+в\s+гроба)/giu, weight: 22 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.24,
    horizonY: 1175,
    sfxAction: "lantern_warm_flicker",
    palette: {
      skyZenith: "#070B14",
      skyMid: "#1C1E2A",
      skyHorizon: "#685535",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F7D782",
      farHorizon: "#232533",
      midPlane: "#151722",
      nearArchitecture: "#090B12",
      groundTop: "#1B1F2B",
      groundBottom: "#06070C",
      specularHighlight: "#FEF08A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FFF8DB",
      vignetteDark: "#040509",
    },
  },
  safi_breaking_gold_chain_ring: {
    id: "safi_breaking_gold_chain_ring",
    visualFamily: "safideen_gold_luxury",
    characterSkin: "none",
    actorChoreography: "none",
    heroProp: "breaking_gold_chain_ring",
    patterns: [
      { re: /\b(цикъл\w*\s+на\s+греха|прекъсн\w*|зависимост\w*|лош\w*\s+навик\w*|порочен\s+кръг|отърв\w*\s+от\s+греха)/giu, weight: 21 },
      { re: /(5\s+начина|пет\s+начина|разкъс\w*\s+цикъла)/giu, weight: 19 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "dramatic_pull_back",
    defaultPose: "none",
    lightX01: 0.50,
    lightY01: 0.34,
    horizonY: 1175,
    sfxAction: "dry_chain_snap",
    palette: {
      skyZenith: "#060912",
      skyMid: "#191E2A",
      skyHorizon: "#6B5634",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FBE08D",
      farHorizon: "#212534",
      midPlane: "#141824",
      nearArchitecture: "#090B13",
      groundTop: "#191E2A",
      groundBottom: "#05070C",
      specularHighlight: "#FFF7D6",
      accentPrimary: "#F5CB63",
      accentWarm: "#FEF08A",
      vignetteDark: "#030408",
    },
  },
  sabr_moonlight_prayer_dua: {
    id: "sabr_moonlight_prayer_dua",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "kneel_dua_to_sujood",
    heroProp: "moonlit_prayer_room",
    patterns: [
      { re: /\b(тахаджуд\w*|нощен\s+намаз|килимче\w*|седжаде\w*|коленич\w*|суджуд\w*|дуа\s+в\s+нощта|през\s+нощта\s+се\s+моли)/giu, weight: 21 },
      { re: /\b(дуа\w*|молб\w*|помоли\w*|сълз\w*\s+в\s+тишината|вдига\s+ръце)/giu, weight: 15 },
    ],
    defaultWeather: "starry_shimmer",
    defaultCamera: "cinematic_push_in",
    defaultPose: "sujood_prostration",
    lightX01: 0.78,
    lightY01: 0.28,
    horizonY: 1155,
    sfxAction: "cloth_prayer_settle",
    palette: {
      skyZenith: "#050914",
      skyMid: "#0B1426",
      skyHorizon: "#1B2E52",
      celestialCore: "#F8FAFC",
      celestialGlow: "#93C5FD",
      farHorizon: "#101E38",
      midPlane: "#0A1326",
      nearArchitecture: "#060B18",
      groundTop: "#0D1528",
      groundBottom: "#04070E",
      specularHighlight: "#BAE6FD",
      accentPrimary: "#F5C76B",
      accentWarm: "#E0F2FE",
      vignetteDark: "#03050B",
    },
  },
  sabr_barrier_estrangement: {
    id: "sabr_barrier_estrangement",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "two_estranged_across_barrier",
    heroProp: "none",
    patterns: [
      { re: /\b(скаран\w*|преград\w*|стена\s+между|не\s+си\s+говорят|отдалеч\w*|гордост\w*|разрив\w*|обид\w*\s+брат)/giu, weight: 20 },
      { re: /\b(сдобр\w*|прегърн\w*|прости\s+му|помирени\w*)/giu, weight: 18 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.45,
    horizonY: 1155,
    sfxAction: "silk_air_whoosh",
    palette: {
      skyZenith: "#05060A",
      skyMid: "#13161F",
      skyHorizon: "#272C3B",
      celestialCore: "#F5E6C8",
      celestialGlow: "#E2C992",
      farHorizon: "#171B26",
      midPlane: "#0F121A",
      nearArchitecture: "#070910",
      groundTop: "#131722",
      groundBottom: "#040508",
      specularHighlight: "#F5E6C8",
      accentPrimary: "#F5C76B",
      accentWarm: "#FEF3C7",
      vignetteDark: "#030407",
    },
  },
  sabr_grand_arch_chandeliers: {
    id: "sabr_grand_arch_chandeliers",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "stand_gaze_spotlight",
    heroProp: "grand_arch_chandeliers",
    patterns: [
      { re: /\b(величествен\w*\s+джами|лайлат\w*\s+ал-?кадр|нощта\s+кадър|полиле\w*|свещен\w*\s+храм|джамаат\w*|рамадан\w*|байрам\w*)/giu, weight: 19 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.40,
    horizonY: 1155,
    sfxAction: "lantern_warm_flicker",
    palette: {
      skyZenith: "#100B0B",
      skyMid: "#261A17",
      skyHorizon: "#6E5535",
      celestialCore: "#FFF9E6",
      celestialGlow: "#E2C992",
      farHorizon: "#241916",
      midPlane: "#18110F",
      nearArchitecture: "#0D0908",
      groundTop: "#1E1612",
      groundBottom: "#080606",
      specularHighlight: "#FEF08A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FFF8DB",
      vignetteDark: "#070505",
    },
  },
  sabr_masjid_brothers_salam: {
    id: "sabr_masjid_brothers_salam",
    visualFamily: "sabr_warm_masjid",
    characterSkin: "sabr_warm_masjid",
    actorChoreography: "two_brothers_salam_handshake",
    heroProp: "warm_masjid_interior",
    patterns: [
      { re: /\b(подаде\s+ръка|ръкув\w*|салям\w*|брат\s+си|двама\s+братя|в\s+джамията|петъчна\s+молитва|джума|посещава\w*\s+брат)/giu, weight: 21 },
      { re: /\b(братство\w*|помощ\s+на\s+брат|усмихн\w*\s+на\s+брата)/giu, weight: 17 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.38,
    horizonY: 1155,
    sfxAction: "cloth_prayer_settle",
    palette: {
      skyZenith: "#5C4D3C",
      skyMid: "#8A745B",
      skyHorizon: "#A68F72",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FDE68A",
      farHorizon: "#357B59",
      midPlane: "#245C41",
      nearArchitecture: "#191512",
      groundTop: "#9E2B22",
      groundBottom: "#3A0D0A",
      specularHighlight: "#FDE047",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF3C7",
      vignetteDark: "#1B120C",
    },
  },
  sabr_golden_deeds_spotlight: {
    id: "sabr_golden_deeds_spotlight",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_ivory_glow",
    actorChoreography: "stack_golden_deeds",
    heroProp: "none",
    patterns: [
      { re: /\b(молеше\s+се\s+и\s+постеше|намаз\s+и\s+пост|трупа\w*\s+дела|добри\w*\s+дела|планина\s+от\s+дела|награда\w*\s+при\s+аллах)/giu, weight: 21 },
      { re: /\b(пости|садака|благи\s+дела|праведен\s+човек)/giu, weight: 15 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.24,
    horizonY: 1160,
    sfxAction: "earth_stone_rumble",
    palette: {
      skyZenith: "#06070A",
      skyMid: "#181B22",
      skyHorizon: "#3F3829",
      celestialCore: "#FFFDF2",
      celestialGlow: "#F5CB63",
      farHorizon: "#1D2029",
      midPlane: "#12151C",
      nearArchitecture: "#080A0F",
      groundTop: "#141720",
      groundBottom: "#040507",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FFF3C4",
      vignetteDark: "#030406",
    },
  },
  sabr_melting_candle_sacrifice: {
    id: "sabr_melting_candle_sacrifice",
    visualFamily: "sabr_dark_glow",
    characterSkin: "none",
    actorChoreography: "none",
    heroProp: "melting_candle_sapling",
    patterns: [
      { re: /\b(майк\w*|свещ\w*|изгаря\s+за\s+теб|да\s+светиш|родител\w*|жертва\w*\s+за\s+децата|майчина\s+грижа)/giu, weight: 22 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "none",
    lightX01: 0.44,
    lightY01: 0.46,
    horizonY: 1160,
    sfxAction: "lantern_warm_flicker",
    palette: {
      skyZenith: "#0A0708",
      skyMid: "#221512",
      skyHorizon: "#57321D",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F59E0B",
      farHorizon: "#2D1C15",
      midPlane: "#1C110D",
      nearArchitecture: "#0D0806",
      groundTop: "#1E140F",
      groundBottom: "#060403",
      specularHighlight: "#FDE68A",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF3C7",
      vignetteDark: "#050303",
    },
  },
  sabr_rainy_road_safar_car: {
    id: "sabr_rainy_road_safar_car",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "walk_in_rain_safar_dua",
    heroProp: "safar_white_car_rain",
    patterns: [
      { re: /\b(кола\w*|автомобил\w*|пътна\s+дуа|сафар|шофир\w*|път\s+в\s+дъжда|качва\w*\s+се\s+в\s+кола|тръгваш\s+на\s+път)/giu, weight: 22 },
    ],
    defaultWeather: "pouring_rain",
    defaultCamera: "parallax_pan_right",
    defaultPose: "dua_raised_hands",
    lightX01: 0.56,
    lightY01: 0.36,
    horizonY: 1155,
    sfxAction: "pouring_rain_shower" as HalalFoleyEventKind,
    palette: {
      skyZenith: "#060910",
      skyMid: "#141E2B",
      skyHorizon: "#253445",
      celestialCore: "#FEF08A",
      celestialGlow: "#93C5FD",
      farHorizon: "#182230",
      midPlane: "#101721",
      nearArchitecture: "#090D14",
      groundTop: "#19202C",
      groundBottom: "#080B10",
      specularHighlight: "#BAE6FD",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF08A",
      vignetteDark: "#04060A",
    },
  },
  sabr_bridge_over_chasm: {
    id: "sabr_bridge_over_chasm",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_ivory_glow",
    actorChoreography: "bridge_across_chasm",
    heroProp: "chasm_cliffs",
    patterns: [
      { re: /\b(баща\w*|мост\w*|пропаст\w*|да\s+не\s+паднеш|преведе\s+през|подкрепа\w*\s+в\s+беда|подаде\s+ръка\s+над)/giu, weight: 20 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.25,
    horizonY: 1135,
    sfxAction: "deep_wind_gust",
    palette: {
      skyZenith: "#06080E",
      skyMid: "#171C28",
      skyHorizon: "#384152",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F5CB63",
      farHorizon: "#1E2433",
      midPlane: "#121621",
      nearArchitecture: "#080A10",
      groundTop: "#11151E",
      groundBottom: "#030407",
      specularHighlight: "#FAF4E6",
      accentPrimary: "#F5C76B",
      accentWarm: "#FFF7D6",
      vignetteDark: "#030407",
    },
  },
  sabr_warm_room_nasiha: {
    id: "sabr_warm_room_nasiha",
    visualFamily: "sabr_warm_masjid",
    characterSkin: "sabr_warm_masjid",
    actorChoreography: "two_advising_nasiha",
    heroProp: "warm_masjid_interior",
    patterns: [
      { re: /\b(не\s+ли\s+се\s+молиш|защо\s+не\s+кланяш|съвет\w*|насиха\w*|каза\s+му|попита\s+го|напомни\s+на\s+приятел)/giu, weight: 19 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "cinematic_push_in",
    defaultPose: "standing_contemplation",
    lightX01: 0.50,
    lightY01: 0.36,
    horizonY: 1155,
    sfxAction: "cloth_prayer_settle",
    palette: {
      skyZenith: "#473A2C",
      skyMid: "#7A654D",
      skyHorizon: "#A68F72",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FDE68A",
      farHorizon: "#357B59",
      midPlane: "#245C41",
      nearArchitecture: "#191512",
      groundTop: "#8B241D",
      groundBottom: "#300A08",
      specularHighlight: "#FDE047",
      accentPrimary: "#FBBF24",
      accentWarm: "#FEF3C7",
      vignetteDark: "#18100A",
    },
  },
  sabr_tahajjud_wakeup_night: {
    id: "sabr_tahajjud_wakeup_night",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "wake_from_bed_to_salah",
    heroProp: "bedroom_to_rug",
    patterns: [
      { re: /\b(събуд\w*\s+се|става\s+от\s+сън|спиш|легло\w*|аларма\w*|преди\s+изгрев\s+се\s+изправя)/giu, weight: 19 },
    ],
    defaultWeather: "starry_shimmer",
    defaultCamera: "parallax_pan_right",
    defaultPose: "dua_raised_hands",
    lightX01: 0.76,
    lightY01: 0.28,
    horizonY: 1155,
    sfxAction: "cloth_prayer_settle",
    palette: {
      skyZenith: "#050914",
      skyMid: "#0E172E",
      skyHorizon: "#1E325C",
      celestialCore: "#F8FAFC",
      celestialGlow: "#93C5FD",
      farHorizon: "#111D36",
      midPlane: "#0B1326",
      nearArchitecture: "#060B18",
      groundTop: "#0F172A",
      groundBottom: "#04060D",
      specularHighlight: "#BAE6FD",
      accentPrimary: "#F5C76B",
      accentWarm: "#E0F2FE",
      vignetteDark: "#02040A",
    },
  },
  sabr_phone_vs_quran: {
    id: "sabr_phone_vs_quran",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "turn_from_phone_to_quran",
    heroProp: "phone_to_quran",
    patterns: [
      { re: /\b(телефон\w*|екран\w*|скрол\w*|социалн\w*\s+мреж\w*|разсейв\w*|гафла|оставя\s+телефона)/giu, weight: 21 },
    ],
    defaultWeather: "warm_dust_motes",
    defaultCamera: "parallax_pan_right",
    defaultPose: "seated_reading",
    lightX01: 0.65,
    lightY01: 0.42,
    horizonY: 1158,
    sfxAction: "parchment_page_turn",
    palette: {
      skyZenith: "#060913",
      skyMid: "#131C30",
      skyHorizon: "#38465E",
      celestialCore: "#FFFBEB",
      celestialGlow: "#FBBF24",
      farHorizon: "#1B263B",
      midPlane: "#121A2B",
      nearArchitecture: "#090D18",
      groundTop: "#192030",
      groundBottom: "#05070D",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5CB63",
      accentWarm: "#FEF3C7",
      vignetteDark: "#030509",
    },
  },
  sabr_heavy_boulder_relief: {
    id: "sabr_heavy_boulder_relief",
    visualFamily: "sabr_dark_glow",
    characterSkin: "sabr_rim_lit",
    actorChoreography: "walk_hunched_boulder_to_free",
    heroProp: "none",
    patterns: [
      { re: /\b(тежък\s+товар|бреме\w*|нося\s+тежест|тревог\w*\s+ти\s+тежи|прегърб\w*|свален\s+товар)/giu, weight: 20 },
    ],
    defaultWeather: "parting_storm_sunbeam",
    defaultCamera: "crane_ascend_hope",
    defaultPose: "standing_contemplation",
    lightX01: 0.54,
    lightY01: 0.25,
    horizonY: 1155,
    sfxAction: "earth_stone_rumble",
    palette: {
      skyZenith: "#070B14",
      skyMid: "#182336",
      skyHorizon: "#4C5E75",
      celestialCore: "#FFFBEB",
      celestialGlow: "#F5C76B",
      farHorizon: "#212D40",
      midPlane: "#141D2B",
      nearArchitecture: "#0A0E17",
      groundTop: "#1A2230",
      groundBottom: "#06080F",
      specularHighlight: "#FDE68A",
      accentPrimary: "#F5C76B",
      accentWarm: "#FFF3C4",
      vignetteDark: "#03050A",
    },
  },
};

export const ALL_TIKTOK_CINEMA_SCENE_IDS = Object.keys(SCENE_CATALOG) as TikTokCinemaSceneId[];

const CAMERA_ROTATION: TikTokCameraMotionId[] = [
  "cinematic_push_in",
  "parallax_pan_right",
  "crane_ascend_hope",
  "parallax_pan_left",
  "dramatic_pull_back",
];

function harmonizeWorldPalette(
  raw: Omit<TikTokOklchWorldPalette, "hazeRgba">,
  masterTintHex: string,
  blendStrength = 0.12,
): TikTokOklchWorldPalette {
  const skyZenith = oklchMixHex(raw.skyZenith, masterTintHex, blendStrength * 0.6);
  const skyMid = oklchMixHex(raw.skyMid, masterTintHex, blendStrength * 0.75);
  const skyHorizon = oklchMixHex(raw.skyHorizon, masterTintHex, blendStrength * 0.5);
  // Classical aerial perspective: far/mid planes are mixed toward skyHorizon in OKLCH space!
  const farHorizon = oklchMixHex(raw.farHorizon, skyHorizon, 0.34);
  const midPlane = oklchMixHex(raw.midPlane, skyHorizon, 0.18);
  return {
    ...raw,
    skyZenith,
    skyMid,
    skyHorizon,
    farHorizon,
    midPlane,
    hazeRgba: hexToRgba(skyHorizon, 0.28),
  };
}

function toUnicodeBgRegex(re: RegExp): RegExp {
  const src = re.source
    .replace(/\\b(?=[(]|[А-Яа-яЁё])/gu, "(?<=^|[^\\p{L}\\p{N}])")
    .replace(/(?<=[А-Яа-яЁё)])\\b/gu, "(?=$|[^\\p{L}\\p{N}])")
    .replace(/\\w/g, "\\p{L}");
  return new RegExp(src, "giu");
}

/**
 * Scores a Bulgarian clause/sentence against all 24 literal worlds.
 * Context from the video title breaks ties so zero scenes ever feel generic or mismatched.
 */
export function matchTikTokSceneForText(
  spokenText: string,
  titleContext = "",
  prevSceneId?: TikTokCinemaSceneId,
  beatIndex = 0,
): { sceneId: TikTokCinemaSceneId; score: number } {
  const clause = String(spokenText || "").trim();
  const title = String(titleContext || "").trim();

  let bestId: TikTokCinemaSceneId | null = null;
  let bestScore = 0;
  let secondBestId: TikTokCinemaSceneId | null = null;
  let secondScore = 0;

  for (const rule of Object.values(SCENE_CATALOG)) {
    let score = 0;
    for (const p of rule.patterns) {
      const uniRe = toUnicodeBgRegex(p.re);
      const clauseMatches = clause.match(uniRe);
      if (clauseMatches) {
        score += clauseMatches.length * p.weight;
      }
      if (title) {
        const titleMatches = title.match(uniRe);
        if (titleMatches) {
          score += Math.min(2, titleMatches.length) * (p.weight * 0.22);
        }
      }
    }
    if (score > bestScore) {
      secondScore = bestScore;
      secondBestId = bestId;
      bestScore = score;
      bestId = rule.id;
    } else if (score > secondScore) {
      secondScore = score;
      secondBestId = rule.id;
    }
  }

  // Prevent monotonous back-to-back identical backgrounds ONLY when a strong secondary concept is also spoken,
  // while ALWAYS keeping explicit literal scenes (rain / book / battle / fire / ocean) 100% faithful!
  const isExplicitLiteral = bestScore >= 14;
  if (bestId && bestId === prevSceneId && !isExplicitLiteral && secondBestId && secondScore >= bestScore * 0.65) {
    return { sceneId: secondBestId, score: secondScore };
  }

  if (bestId && bestScore >= 3) {
    return { sceneId: bestId, score: bestScore };
  }

  // Meaningful atmospheric progression when a brief transitional phrase has no concrete noun
  const poeticCycle: TikTokCinemaSceneId[] = [
    "scene_trial_clouds_parting_beam",
    "scene_lantern_dark_corridor",
    "scene_serene_lake_reflection",
    "scene_mountain_fajr_sunrise",
    "scene_starry_courtyard_dua",
    "scene_compass_crossroads_path",
  ];
  let fallback = poeticCycle[beatIndex % poeticCycle.length];
  if (fallback === prevSceneId) {
    fallback = poeticCycle[(beatIndex + 1) % poeticCycle.length];
  }
  return { sceneId: fallback, score: 1 };
}

interface TimedClause {
  parentSceneIndex: number;
  startSec: number;
  endSec: number;
  text: string;
}

/**
 * Extracts explicit listicle counts (3..7) spoken in Bulgarian phrases
 * ("7 неща...", "5 начина...", "три дела...") so SafiDeen orb arcs match 1:1!
 */
export function extractSpokenNumberCount(text: string): number | undefined {
  const s = String(text || "").toLowerCase();
  const digitMatch = s.match(/(?:^|\s)([3-7])(?:\s|[.,!?:;]|$)/);
  if (digitMatch) return Number(digitMatch[1]);
  if (/(?<=^|[^\p{L}])седем(?=$|[^\p{L}])/iu.test(s)) return 7;
  if (/(?<=^|[^\p{L}])шест(?=$|[^\p{L}])/iu.test(s)) return 6;
  if (/(?<=^|[^\p{L}])пет(?=$|[^\p{L}])/iu.test(s)) return 5;
  if (/(?<=^|[^\p{L}])четири(?=$|[^\p{L}])/iu.test(s)) return 4;
  if (/(?<=^|[^\p{L}])три(?=$|[^\p{L}])/iu.test(s)) return 3;
  return undefined;
}

/**
 * Extracts pure Bulgarian deed-brick labels (`НАМАЗ`, `ПОСТ`, `САДАКА`, `ЗИКР`, `ТЪРПЕНИЕ`, `ДОБРОТА`)
 * filtered strictly through `sanitizeCanvasCyrillicLabel`.
 */
export function extractDeedBrickLabelsBg(text: string): string[] {
  const s = String(text || "").toLowerCase();
  const picks: string[] = [];
  if (/(намаз|молеше|молитв|суджуд)/iu.test(s)) picks.push("НАМАЗ");
  if (/(пост|постеше|рамадан|говее)/iu.test(s)) picks.push("ПОСТ");
  if (/(садака|милостин|дари|зекат)/iu.test(s)) picks.push("САДАКА");
  if (/(зикр|споменав|тасбих)/iu.test(s)) picks.push("ЗИКР");
  if (/(търпени|сабр)/iu.test(s)) picks.push("ТЪРПЕНИЕ");
  if (/(прошк|прости)/iu.test(s)) picks.push("ПРОШКА");
  if (/(коран|чете|аят)/iu.test(s)) picks.push("КОРАН");
  if (picks.length === 0) picks.push("НАМАЗ", "ПОСТ", "САДАКА");
  return picks.map((p) => sanitizeCanvasCyrillicLabel(p, 14).toUpperCase()).filter(Boolean);
}

/**
 * Splits long narration scenes (> 3.8s) into crisp 2.2s–3.8s clause beats using exact wordTimings
 * (when available) or proportional character count, so compound sentences ("когато вали дъжд ...
 * а после чете книга") switch backgrounds right on the spoken phrase!
 */
function splitScenesIntoClauseBeats(
  scenes: Array<{ index: number; startSec: number; endSec: number; spokenText: string }>,
  wordTimings?: Array<{ word?: string; start: number; end: number }>,
): TimedClause[] {
  const out: TimedClause[] = [];

  for (const sc of scenes) {
    const dur = Math.max(0.8, sc.endSec - sc.startSec);
    const text = String(sc.spokenText || "").replace(/\s+/g, " ").trim();
    if (dur <= 3.4 || text.length < 32) {
      out.push({
        parentSceneIndex: sc.index,
        startSec: sc.startSec,
        endSec: sc.endSec,
        text,
      });
      continue;
    }

    // Split on natural punctuation or Bulgarian conjunctions ("когато", "а когато", "но", "затова", "докато")
    const rawParts = text
      .split(
        /(?<=[.!?;:—–,])\s+|(?=(?<=^|[^\p{L}\p{N}])(?:а\s+когато|когато|докато|но\s+когато|затова|защото)(?=$|[^\p{L}\p{N}]))/iu,
      )
      .map((s) => s.trim())
      .filter(Boolean);

    const targetBeatCount =
      dur > 4.0
        ? Math.max(2, Math.min(12, Math.round(dur / 1.75)))
        : Math.max(1, Math.min(4, Math.round(dur / 3.2)));
    if (rawParts.length <= 1 || targetBeatCount <= 1) {
      out.push({
        parentSceneIndex: sc.index,
        startSec: sc.startSec,
        endSec: sc.endSec,
        text,
      });
      continue;
    }

    // Merge tiny fragments into balanced `targetBeatCount` clauses
    const merged: string[] = [];
    const idealChars = text.length / targetBeatCount;
    let acc = "";
    for (const part of rawParts) {
      if (!acc) {
        acc = part;
      } else if (acc.length < idealChars * 0.68 || merged.length >= targetBeatCount - 1) {
        acc = `${acc} ${part}`;
      } else {
        merged.push(acc);
        acc = part;
      }
    }
    if (acc) merged.push(acc);

    if (merged.length <= 1) {
      out.push({ parentSceneIndex: sc.index, startSec: sc.startSec, endSec: sc.endSec, text });
      continue;
    }

    // Lock split timestamps to wordTimings inside [sc.startSec, sc.endSec] if available
    const sceneWords = (wordTimings || []).filter(
      (w) => w.end > sc.startSec + 0.05 && w.start < sc.endSec - 0.05,
    );
    const totalChars = Math.max(1, merged.reduce((s, m) => s + m.length, 0));
    let cursorSec = sc.startSec;
    let charAcc = 0;

    for (let i = 0; i < merged.length; i++) {
      charAcc += merged[i].length;
      const isLast = i === merged.length - 1;
      let beatEnd = sc.endSec;
      if (!isLast) {
        const ratio = charAcc / totalChars;
        const approxSec = sc.startSec + dur * ratio;
        if (sceneWords.length >= merged.length * 2) {
          let bestBoundary = approxSec;
          let minDiff = Infinity;
          for (const w of sceneWords) {
            const d = Math.abs(w.end - approxSec);
            if (d < minDiff && w.end > cursorSec + 1.4 && w.end < sc.endSec - 1.2) {
              minDiff = d;
              bestBoundary = w.end;
            }
          }
          beatEnd = bestBoundary;
        } else {
          beatEnd = approxSec;
        }
      }
      out.push({
        parentSceneIndex: sc.index,
        startSec: Number(cursorSec.toFixed(3)),
        endSec: Number(beatEnd.toFixed(3)),
        text: merged[i],
      });
      cursorSec = beatEnd;
    }
  }

  return out;
}

const MASTER_GRADE_TINTS: Record<string, string> = {
  emerald_royal: "#0F3D33",
  midnight_sapphire: "#13294B",
  desert_amber: "#5C3A21",
  parchment_scholar: "#3D2B1F",
  obsidian_glow: "#182030",
};

/**
 * Unifies character visual style across an entire multi-scene video (`sabr_rim_lit` vs `safi_white_thobe`)
 * while preserving `none` (`symbolicOnly` / mother scenes) and bespoke interior/deeds exceptions.
 */
export function resolveVideoCharacterStyle(
  beats: TikTokCinemaBeat[],
): "sabr_rim_lit" | "safi_white_thobe" {
  let safiStyledCount = 0;
  let otherStyledCount = 0;
  for (const b of beats) {
    if (b.symbolicOnly || b.characterSkin === "none") continue;
    if (
      b.sceneId === "sabr_masjid_brothers_salam" ||
      b.sceneId === "sabr_warm_room_nasiha" ||
      b.sceneId === "sabr_golden_deeds_spotlight"
    ) {
      continue;
    }
    if (b.sceneId.startsWith("safi_")) {
      safiStyledCount++;
    } else {
      otherStyledCount++;
    }
  }
  return safiStyledCount > 0 && safiStyledCount >= otherStyledCount
    ? "safi_white_thobe"
    : "sabr_rim_lit";
}

/**
 * Deterministic ($0, 0ms latency) builder for the complete 24-world TikTok Cinema Plan.
 */
export function buildTikTokCinemaPlanDeterministic(params: {
  scenes: Array<{ index: number; startSec: number; endSec: number; spokenText: string }>;
  totalDurationSec: number;
  titleText?: string;
  masterPaletteId?: string;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  aiSceneOverrides?: Map<number, TikTokCinemaSceneId>;
}): TikTokCinemaPlan {
  const masterGradeId = params.masterPaletteId || "midnight_sapphire";
  const masterTint = MASTER_GRADE_TINTS[masterGradeId] || MASTER_GRADE_TINTS.midnight_sapphire;
  const clauses = splitScenesIntoClauseBeats(params.scenes, params.wordTimings);

  const beats: TikTokCinemaBeat[] = [];
  let prevSceneId: TikTokCinemaSceneId | undefined;
  let sameSceneStreak = 0;

  for (let i = 0; i < clauses.length; i++) {
    const cl = clauses[i];
    const aiPick = params.aiSceneOverrides?.get(i);
    const matched =
      aiPick && SCENE_CATALOG[aiPick]
        ? { sceneId: aiPick, score: 20 }
        : matchTikTokSceneForText(cl.text, params.titleText, prevSceneId, i);

    const rule = SCENE_CATALOG[matched.sceneId];
    if (matched.sceneId === prevSceneId) {
      sameSceneStreak++;
    } else {
      sameSceneStreak = 0;
    }
    prevSceneId = matched.sceneId;

    // Evolve weather & camera dynamically if consecutive clauses stay in the same world!
    let weather = rule.defaultWeather;
    if (
      matched.sceneId === "scene_rain_storm_mercy" &&
      (sameSceneStreak >= 1 || /(милост|облекчени|слънц|светлин|надежд|дар)/iu.test(cl.text))
    ) {
      weather = "parting_storm_sunbeam";
    }

    let camera = rule.defaultCamera;
    if (sameSceneStreak > 0) {
      camera = CAMERA_ROTATION[(i + sameSceneStreak) % CAMERA_ROTATION.length];
    }

    const symbolicOnly = requiresSymbolicOnlyAction(cl.text, params.titleText);
    const silhouettePose: TikTokSilhouettePose = symbolicOnly ? "none" : rule.defaultPose;
    const silhouetteX01 = i % 2 === 0 ? 0.44 : 0.56;

    const visualFamily: TikTokVisualFamilyId =
      rule.visualFamily ||
      (matched.sceneId === "scene_rain_storm_mercy" ||
      matched.sceneId === "scene_ocean_tempest_ark" ||
      matched.sceneId === "scene_raging_fire_warning" ||
      matched.sceneId === "scene_jannah_waterfall_oasis"
        ? "nature_parallax"
        : "sabr_dark_glow");

    let characterSkin: SabrSafiCharacterSkin = symbolicOnly
      ? "none"
      : rule.characterSkin ||
        (matched.sceneId === "scene_epic_halal_battle"
          ? "sabr_rim_lit"
          : matched.sceneId === "scene_reading_book_sanctuary"
            ? "sabr_rim_lit"
            : matched.sceneId === "scene_autumn_tree_forgiving_leaves"
              ? "sabr_rim_lit"
              : matched.sceneId === "scene_mizan_scales_judgment"
                ? "sabr_ivory_glow"
                : rule.defaultPose === "none"
                  ? "none"
                  : "sabr_rim_lit");

    let actorChoreography: ActorChoreographyId = symbolicOnly
      ? "none"
      : rule.actorChoreography ||
        (matched.sceneId === "scene_reading_book_sanctuary"
          ? /(куфич.*свитък|свитък.*катедр|разгъва.*куфич)/iu.test(cl.text)
            ? "unroll_kufic_manuscript_desk"
            : /(дърворезб|кедр.*михраб|резб.*пано)/iu.test(cl.text)
            ? "carve_cedar_mihrab_lattice"
            : /(брат|заедно.*коран|споделя.*коран|учат.*заедно)/iu.test(cl.text)
              ? "two_brothers_share_mushaf"
            : /(кодекс|ръкопис.*подред|подред.*книг|пергамент.*маса)/iu.test(cl.text)
              ? "arrange_scholar_codices_desk"
              : /(рахл|поставя.*мусхаф|поставя.*коран)/iu.test(cl.text)
                ? "place_mushaf_on_rahle_reverence"
                : /(завет|развърз.*свитък|печат.*пергамент)/iu.test(cl.text)
                  ? "unseal_covenant_parchment"
                  : /(сандък.*знан|съкровищ.*илм|ръкопис.*сандък)/iu.test(cl.text)
                    ? "open_scholar_chest_light"
                    : /(свитък|разгъва|размисъл|тадаббур|учи.*коран|изучав)/iu.test(cl.text)
                      ? "unroll_mushaf_sanctuary"
                      : "sit_read_turning_pages"
          : matched.sceneId === "scene_epic_halal_battle"
            ? /(жезъл|буря.*планин|тояга.*вятър)/iu.test(cl.text)
              ? "plant_staff_against_gale"
              : "brace_shield_against_arrows"
            : matched.sceneId === "scene_shattering_iron_chains"
              ? "strain_and_snap_chains"
              : matched.sceneId === "scene_autumn_tree_forgiving_leaves"
                ? /(буря.*фиданк|ураган.*дърв|укреп.*фиданк)/iu.test(cl.text)
                  ? "shelter_sapling_in_gale"
                  : /(пази.*фиданк|буря.*дърв|закрил.*вятър)/iu.test(cl.text)
                    ? "shield_sapling_from_storm"
                    : /(садака.*маслин|терас.*маслин|посад.*садака)/iu.test(cl.text)
                      ? "plant_sadaqah_olive_sapling"
                      : /(раст.*маслин|израств.*дърв|покълн)/iu.test(cl.text)
                        ? "plant_olive_sapling_grow"
                      : /(засад|фиданк|маслин|дърв.*раст|полей)/iu.test(cl.text)
                        ? "plant_olive_nurture"
                        : "catch_falling_leaves"
                : matched.sceneId === "scene_mizan_scales_judgment"
                  ? /(сирак.*подар|байрам.*вързоп|садака.*вързоп)/iu.test(cl.text)
                    ? "present_orphan_sadaqah_parcel"
                    : /(чувал.*брашн|чувал.*милост|чувал.*садака)/iu.test(cl.text)
                      ? "lift_sadaqah_grain_sacks"
                    : /(честн.*везн|справедлив.*мизан|шафран.*везн)/iu.test(cl.text)
                    ? "balance_just_mizan_scales"
                    : /(зърн|жит.*милост|отмер.*садака)/iu.test(cl.text)
                      ? "measure_sadaqah_grain"
                    : /(аманет|довере.*сандък|пази.*довери)/iu.test(cl.text)
                      ? "guard_amanah_chest"
                      : "place_deed_on_mizan"
                  : matched.sceneId === "scene_night_masjid_tahajjud"
                    ? /(малаг.*астролаб|алкасаб.*астролаб|малаг.*щукатур)/iu.test(cl.text)
                      ? "calibrate_malaga_alcazaba_observatory"
                      : /(елбасан.*кандил|елбасан.*фенер|кралск.*кандил)/iu.test(cl.text)
                        ? "hoist_elbasan_walnut_qandil_sanctuary"
                        : /(манис.*мусхаф|муради.*мусхаф|манис.*плоч|манис.*аналой)/iu.test(cl.text)
                          ? "illuminate_manisa_muradiye_scriptorium"
                          : /(баср.*астролаб|баср.*варов|шатт.*астролаб)/iu.test(cl.text)
                            ? "calibrate_basra_limestone_observatory"
                      : /(хайдарабад.*кандил|чарминар.*кандил|хайдарабад.*фенер)/iu.test(cl.text)
                        ? "hoist_hyderabad_charminar_qandil_sanctuary"
                        : /(таиз.*плоч|таиз.*мусхаф|ашрафи.*плоч|баср.*мусхаф)/iu.test(cl.text)
                          ? "illuminate_taiz_ashrafiya_scriptorium"
                          : /(сарагос.*астролаб|алхафер.*астролаб|сарагос.*алабаст)/iu.test(cl.text)
                      ? "calibrate_zaragoza_alabaster_observatory"
                      : /(алани.*кандил|алани.*фенер|алани.*теракот|къзъл.*кандил)/iu.test(cl.text)
                        ? "hoist_alanya_terracotta_qandil_sanctuary"
                        : /(коканд.*мусхаф|коканд.*плоч|коканд.*аналой)/iu.test(cl.text)
                          ? "illuminate_kokand_turquoise_scriptorium"
                          : /(константин.*астролаб|цирт.*астролаб|константин.*варов)/iu.test(cl.text)
                            ? "calibrate_constantine_limestone_observatory"
                      : /(хеброн.*кандил|хеброн.*фенер|хеброн.*кобалт|халил.*кандил)/iu.test(cl.text)
                        ? "hoist_hebron_cobalt_qandil_sanctuary"
                        : /(тозьор.*мусхаф|тозьор.*тухл|тозьор.*аналой)/iu.test(cl.text)
                          ? "illuminate_tozeur_ochre_scriptorium"
                          : /(кюстендил.*слънчев|кюстендил.*часовник|фатих.*слънчев)/iu.test(cl.text)
                            ? "calibrate_kyustendil_fatih_observatory"
                            : /(тозьор.*кандил|тозьор.*фенер|тозьор.*оазис)/iu.test(cl.text)
                              ? "hoist_tozeur_oasis_qandil_hall"
                              : /(ош.*мусхаф|ош.*хадис|ферган.*мусхаф)/iu.test(cl.text)
                                ? "illuminate_osh_fergana_scriptorium"
                                : /(булгар.*астролаб|волжск.*астролаб|булгар.*варов)/iu.test(cl.text)
                                  ? "calibrate_bulgar_limestone_observatory"
                      : /(гулбарг.*кандил|гулбарг.*фенер|гулбарг.*свод)/iu.test(cl.text)
                        ? "hoist_gulbarga_vault_qandil_sanctuary"
                        : /(бахчисарай.*мусхаф|бахчисарай.*плоч|бахчисарай.*аналой)/iu.test(cl.text)
                          ? "illuminate_bakhchisarai_khan_scriptorium"
                          : /(русе.*слънчев|русе.*часовник|русенск.*слънчев)/iu.test(cl.text)
                            ? "calibrate_ruse_danube_observatory"
                            : /(тарудант.*кандил|тарудант.*фенер|тарудант.*охр)/iu.test(cl.text)
                              ? "hoist_taroudant_sanctuary_qandil_hall"
                              : /(термез.*мусхаф|термез.*хадис|термез.*ръкопис)/iu.test(cl.text)
                                ? "illuminate_termez_hadith_scriptorium"
                                : /(заварех.*астролаб|заварех.*гипс|заварех.*слънч)/iu.test(cl.text)
                                  ? "calibrate_zavareh_stucco_observatory"
                                  : /(манду.*кандил|малва.*кандил|манду.*фенер)/iu.test(cl.text)
                                    ? "hoist_mandu_sandstone_qandil_sanctuary"
                                    : /(токат.*мусхаф|токат.*тюркоаз|токат.*аналой)/iu.test(cl.text)
                                      ? "illuminate_tokat_gok_scriptorium"
                                      : /(силистр.*слънчев|силистр.*часовник|дунав.*слънчев)/iu.test(cl.text)
                                        ? "calibrate_silistra_danube_observatory"
                                        : /(махдия.*кандил|махдия.*фенер|махдия.*сапфир)/iu.test(cl.text)
                                          ? "hoist_mahdia_sanctuary_qandil_hall"
                                          : /(семнан.*мусхаф|семнан.*ръкопис|семнан.*аналой)/iu.test(cl.text)
                                            ? "illuminate_semnan_jameh_scriptorium"
                                            : /(хама.*астролаб|хама.*аблак|хама.*варов)/iu.test(cl.text)
                                              ? "calibrate_hama_ablaq_observatory"
                                              : /(сиан.*кандил|сиан.*селадон|сиан.*кедър)/iu.test(cl.text)
                                                ? "hoist_xian_celadon_qandil_sanctuary"
                                                : /(видин.*мусхаф|пазвантогл.*мусхаф|видин.*библиотек)/iu.test(cl.text)
                                                  ? "illuminate_vidin_library_scriptorium"
                                                  : /(шумен.*слънчев|томбул.*слънчев|шумен.*часовник)/iu.test(cl.text)
                      ? "calibrate_shumen_tombul_observatory"
                      : /(триполи.*кандил|мансури.*кандил|триполи.*фенер)/iu.test(cl.text)
                        ? "hoist_tripoli_mansouri_qandil_sanctuary"
                        : /(уалата.*мусхаф|уалата.*ръкопис|акац.*мусхаф)/iu.test(cl.text)
                          ? "illuminate_oualata_sahara_scriptorium"
                          : /(наин.*астролаб|наин.*гипс|наин.*слънч)/iu.test(cl.text)
                      ? "calibrate_nain_stucco_observatory"
                      : /(джаунпур.*кандил|атала.*кандил|джаунпур.*фенер)/iu.test(cl.text)
                        ? "hoist_jaunpur_atala_qandil_sanctuary"
                        : /(кастамону.*мусхаф|махмут.*мусхаф|кастамону.*орех)/iu.test(cl.text)
                          ? "illuminate_kastamonu_walnut_scriptorium"
                          : /(гяндж.*астролаб|гяндж.*тюркоаз|гяндж.*тухл)/iu.test(cl.text)
                      ? "calibrate_ganja_turquoise_observatory"
                      : /(кютахи.*кандил|кютахи.*керами|кютахи.*полилей)/iu.test(cl.text)
                        ? "hoist_kutahya_ceramic_qandil_sanctuary"
                        : /(бруне.*мусхаф|бруне.*даруссалам|бруне.*аналой)/iu.test(cl.text)
                          ? "illuminate_brunei_darussalam_scriptorium"
                          : /(разград.*слънчев|ибрахим.*слънчев|разград.*часовник)/iu.test(cl.text)
                      ? "calibrate_razgrad_ibrahim_observatory"
                      : /(ачех.*кандил|ачех.*камфор|суматра.*кандил)/iu.test(cl.text)
                        ? "hoist_aceh_camphor_qandil_sanctuary"
                        : /(шефшауен.*мусхаф|шефшауен.*кедър|риф.*мусхаф)/iu.test(cl.text)
                          ? "illuminate_chefchaouen_cedar_scriptorium"
                          : /(алула.*астролаб|ал-ула.*астролаб|алула.*пясъч)/iu.test(cl.text)
                      ? "calibrate_alula_sandstone_observatory"
                      : /(турпан.*кандил|турпан.*фенер|емин.*кандил)/iu.test(cl.text)
                        ? "hoist_turpan_emin_qandil_sanctuary"
                        : /(занджан.*мусхаф|солтание.*мусхаф|занджан.*аналой)/iu.test(cl.text)
                          ? "illuminate_zanjan_lapis_scriptorium"
                          : /(ардабил.*астролаб|ардабил.*кобалт|ардабил.*тюркоаз)/iu.test(cl.text)
                      ? "calibrate_ardabil_cobalt_observatory"
                      : /(ахмадабад.*кандил|ахмадабад.*джали|ахмадабад.*полилей)/iu.test(cl.text)
                        ? "hoist_ahmadabad_brass_qandil_sanctuary"
                        : /(беджая.*мусхаф|беджая.*рибат|беджая.*аналой)/iu.test(cl.text)
                          ? "illuminate_bejaia_ribat_scriptorium"
                          : /(пловдив.*слънчев|джумая.*слънчев|пловдив.*часовник)/iu.test(cl.text)
                      ? "calibrate_plovdiv_dzhumaya_observatory"
                      : /(малака.*кандил|малака.*тик|малайск.*кандил)/iu.test(cl.text)
                        ? "hoist_malacca_teak_qandil_sanctuary"
                        : /(рабат.*мусхаф|хасан.*мусхаф|рабат.*кедър)/iu.test(cl.text)
                          ? "illuminate_rabat_hassan_scriptorium"
                          : /(шахрисабз.*астролаб|ак.*сарай.*астролаб|шахрисабз.*майолик)/iu.test(cl.text)
                      ? "calibrate_shakhrisabz_aksaray_observatory"
                      : /(есауир.*кандил|есауир.*фенер|атлант.*кандил)/iu.test(cl.text)
                        ? "hoist_essaouira_atlantic_qandil_sanctuary"
                        : /(джед.*мусхаф|джед.*рошан|джед.*аналой)/iu.test(cl.text)
                          ? "illuminate_jeddah_roshan_scriptorium"
                          : /(нахчиван.*астролаб|нахчиван.*тюркоаз|нахчиван.*тухл)/iu.test(cl.text)
                      ? "calibrate_nakhchivan_turquoise_observatory"
                      : /(таза.*кандил|таза.*бронз|таза.*полилей)/iu.test(cl.text)
                        ? "hoist_taza_bronze_qandil_sanctuary"
                        : /(монастир.*мусхаф|монастир.*рибат|монастир.*аналой)/iu.test(cl.text)
                          ? "illuminate_monastir_ribat_scriptorium"
                          : /(баку.*астролаб|ширваншах.*астролаб|баку.*каспий)/iu.test(cl.text)
                      ? "calibrate_baku_shirvanshah_observatory"
                      : /(момбас.*кандил|момбас.*корал|суахили.*кандил)/iu.test(cl.text)
                        ? "hoist_mombasa_coral_qandil_sanctuary"
                        : /(ташкент.*мусхаф|хазрати.*мусхаф|ташкент.*аналой)/iu.test(cl.text)
                          ? "illuminate_tashkent_hazrati_scriptorium"
                          : /(туркестан.*астролаб|туркестан.*тимурид|туркестан.*тюркоаз)/iu.test(cl.text)
                      ? "calibrate_turkistan_timurid_observatory"
                      : /(голконда.*кандил|голконда.*декан|голконда.*фенер)/iu.test(cl.text)
                        ? "hoist_golconda_deccan_qandil_sanctuary"
                        : /(джене.*мусхаф|джене.*торон|джене.*аналой)/iu.test(cl.text)
                          ? "illuminate_djenne_toron_scriptorium"
                          : /(кайсери.*астролаб|кайсери.*туфа|кайсери.*слънч)/iu.test(cl.text)
                      ? "calibrate_kayseri_tufa_observatory"
                      : /(биджапур.*кандил|биджапур.*купол|биджапур.*базалт)/iu.test(cl.text)
                        ? "hoist_bijapur_basalt_qandil_sanctuary"
                        : /(сус.*мусхаф|рибат.*мусхаф|сус.*аналой)/iu.test(cl.text)
                          ? "illuminate_sousse_ribat_scriptorium"
                          : /(диярбакър.*часов|диярбакър.*базалт|диярбакър.*аблак)/iu.test(cl.text)
                      ? "calibrate_diyarbakir_ablaq_observatory"
                      : /(тхата.*кандил|тхата.*каши|тхата.*фенер)/iu.test(cl.text)
                        ? "hoist_thatta_kashi_qandil_sanctuary"
                        : /(агадез.*мусхаф|агадез.*сахел|агадез.*аналой)/iu.test(cl.text)
                          ? "illuminate_agadez_sahel_scriptorium"
                          : /(бидар.*астролаб|бидри.*астролаб|бидар.*сребър)/iu.test(cl.text)
                      ? "calibrate_bidar_bidri_observatory"
                      : /(шеки.*кандил|шеки.*шебеке|шеки.*фенер)/iu.test(cl.text)
                        ? "hoist_sheki_shebeke_qandil_sanctuary"
                        : /(дербент.*мусхаф|дербент.*ръкопис|дербент.*аналой)/iu.test(cl.text)
                          ? "illuminate_derbent_limestone_scriptorium"
                          : /(ерзурум.*квадрант|ерзурум.*базалт|ерзурум.*слънч)/iu.test(cl.text)
                      ? "calibrate_erzurum_quadrant_observatory"
                      : /(сфакс.*кандил|сфакс.*фенер|аглабид.*кандил)/iu.test(cl.text)
                        ? "hoist_sfax_aghlabid_qandil_sanctuary"
                        : /(сфакс.*мусхаф|сфакс.*ръкопис|сфакс.*аналой)/iu.test(cl.text)
                          ? "illuminate_sfax_medina_scriptorium"
                          : /(газни.*астролаб|газни.*мрамор|газни.*меридиан)/iu.test(cl.text)
                      ? "calibrate_ghazni_astrolabe_observatory"
                      : /(тетуан.*кандил|тетуан.*зелидж|тетуан.*фенер)/iu.test(cl.text)
                        ? "hoist_tetouan_turquoise_qandil_sanctuary"
                        : /(сохар.*мусхаф|сохар.*ръкопис|сохар.*аналой)/iu.test(cl.text)
                          ? "illuminate_sohar_maritime_scriptorium"
                          : /(дивриги.*часов|дивриги.*пясъч|дивриги.*слънч)/iu.test(cl.text)
                      ? "calibrate_divrigi_sunportal_observatory"
                      : /(наблус.*кандил|маслинов.*кандил.*наблус|наблус.*арк)/iu.test(cl.text)
                        ? "hoist_nablus_olive_qandil_sanctuary"
                        : /(джерб.*мусхаф|джерб.*ръкопис|джерб.*аналой)/iu.test(cl.text)
                          ? "illuminate_djerba_courtyard_scriptorium"
                          : /(балх.*астролаб|балх.*лапис|балх.*меридиан)/iu.test(cl.text)
                      ? "calibrate_balkh_astrolabe_observatory"
                      : /(мекнес.*кандил|баб.*мансур.*кандил|мекнес.*зелидж)/iu.test(cl.text)
                        ? "hoist_meknes_emerald_qandil_sanctuary"
                        : /(кано.*мусхаф|кано.*ръкопис|кано.*индиг)/iu.test(cl.text)
                          ? "illuminate_kano_manuscript_scriptorium"
                          : /(казвин.*меридиан|казвин.*пръстен|казвин.*обсерват)/iu.test(cl.text)
                      ? "calibrate_qazvin_meridian_observatory"
                      : /(тунис.*кандил|зайтуна.*кандил|двор.*кандил.*тунис)/iu.test(cl.text)
                        ? "hoist_tunis_zaytuna_qandil_arch"
                        : /(гадамес.*мусхаф|гадамес.*пергамент|гадамес.*аналой)/iu.test(cl.text)
                          ? "illuminate_ghadames_oasis_scriptorium"
                          : /(самара.*азимут|малвия.*часов|самара.*обсерват)/iu.test(cl.text)
                      ? "calibrate_samarra_azimuth_observatory"
                      : /(килуа.*кандил|хусуни.*кандил|корал.*купол.*килуа)/iu.test(cl.text)
                        ? "hoist_kilwa_coral_dome_qandil_arch"
                        : /(балх.*мусхаф|куфич.*ръкопис.*балх|балх.*аналой)/iu.test(cl.text)
                          ? "illuminate_balkh_khorasan_scriptorium"
                          : /(сивас.*слънч|сивас.*часовник|селджук.*меридиан)/iu.test(cl.text)
                      ? "calibrate_sivas_sundial_observatory"
                      : /(сивас.*кандил|сивас.*тюркоаз)/iu.test(cl.text)
                        ? "hoist_sivas_turquoise_qandil_sanctuary"
                        : /(гардая.*мусхаф|гардая.*ръкопис|мзаб.*ръкопис)/iu.test(cl.text)
                          ? "illuminate_ghardaia_manuscript_scriptorium"
                          : /(рей.*секстант|худжанд.*секстант|рей.*обсерват)/iu.test(cl.text)
                      ? "calibrate_rayy_mural_sextant_observatory"
                      : /(занзибар.*кандил|корал.*кандил|занзибар.*арк)/iu.test(cl.text)
                        ? "hoist_zanzibar_coral_qandil_arch"
                        : /(забид.*мусхаф|ашаир.*ръкопис|забид.*аналой)/iu.test(cl.text)
                          ? "illuminate_zabid_ashair_scriptorium"
                          : /(хива.*слънч.*часов|хива.*майолик|ичан.*кала)/iu.test(cl.text)
                      ? "calibrate_khiva_majolica_sundial_courtyard"
                      : /(севил.*кандил|хиралд.*кандил|севил.*арк)/iu.test(cl.text)
                        ? "hoist_seville_giralda_qandil_arch"
                        : /(тарим.*мусхаф|хадрам.*ръкопис|тарим.*аналой)/iu.test(cl.text)
                          ? "illuminate_tarim_library_scriptorium"
                          : /(мардин.*часовник|воден.*часовник|артукид.*часовник)/iu.test(cl.text)
                      ? "calibrate_mardin_water_clock_observatory"
                      : /(мултан.*кандил|кашигар.*кандил|мултан.*кобалт)/iu.test(cl.text)
                        ? "hoist_multan_kashigari_qandil_sanctuary"
                        : /(харар.*мусхаф|харар.*ръкопис|акаци.*харар)/iu.test(cl.text)
                          ? "illuminate_harar_manuscript_scriptorium"
                          : /(мерв.*везна|ал-?хазини|хидростат.*везна)/iu.test(cl.text)
                            ? "calibrate_merv_wisdom_balance_observatory"
                      : /(йезд.*кандил|бадгир.*кандил|йезд.*тюркоаз)/iu.test(cl.text)
                        ? "hoist_yazd_badgir_qandil_courtyard"
                        : /(шингет.*мусхаф|сахар.*ръкопис|акаци.*шингет)/iu.test(cl.text)
                          ? "illuminate_chinguetti_library_scriptorium"
                          : /(санджар.*армилар|армилар.*сфера)/iu.test(cl.text)
                            ? "align_merv_armillary_observatory"
                            : /(тебриз.*кандил|кобалтов.*кандил|синя.*джамия.*кандил)/iu.test(cl.text)
                              ? "hoist_tabriz_cobalt_qandil_sanctuary"
                              : /(тебриз.*мусхаф|тебриз.*кобалт.*аналой|тебриз.*шамс)/iu.test(cl.text)
                                ? "illuminate_tabriz_cobalt_scriptorium"
                                : /(мерв.*армил|мерв.*сфер|селджук.*армил)/iu.test(cl.text)
                      ? "calibrate_merv_armillary_observatory"
                      : /(кутуби[йя].*кандил|маракеш.*кандил|шафран.*кандил)/iu.test(cl.text)
                        ? "hoist_marrakech_koutoubia_qandil_arch"
                        : /(маракеш.*зелидж|кедров.*зелидж|мозаич.*зелидж)/iu.test(cl.text)
                          ? "carve_marrakech_zellij_studio"
                          : /(фустат.*астролаб|египет.*астролаб|нилск.*астролаб)/iu.test(cl.text)
                      ? "calibrate_fustat_astrolabe_observatory"
                      : /(тлемсен.*кехлибар.*кандил|подковообраз.*кедров.*кандил|кедров.*арк.*кандил)/iu.test(cl.text)
                        ? "hoist_tlemcen_amber_qandil_arch"
                        : /(кашан.*плоч|кашан.*люстр|златн.*кобалт.*плоч)/iu.test(cl.text)
                          ? "inlay_kashan_lusterware_studio"
                          : /(палерм.*астролаб|сицил.*астролаб)/iu.test(cl.text)
                      ? "calibrate_palermo_astrolabe_observatory"
                      : /(одрин.*кандил|селимие.*кандил|лале.*кандил)/iu.test(cl.text)
                        ? "hoist_edirne_tulip_qandil_sanctuary"
                        : /(тимбукт.*мусхаф|санкор.*мусхаф|акаци.*аналой)/iu.test(cl.text)
                          ? "illuminate_timbuktu_sankore_scriptorium"
                          : /(толед.*астролаб|андалус.*астролаб|месингов.*астролаб)/iu.test(cl.text)
                      ? "calibrate_toledo_astrolabe_observatory"
                      : /(тлемсен.*кандил|бронзов.*тлемсен|тюркоаз.*кандил)/iu.test(cl.text)
                        ? "hoist_tlemcen_bronze_qandil_sanctuary"
                        : /(шираз.*мусхаф|шираз.*аналой|розов.*шамс)/iu.test(cl.text)
                          ? "illuminate_shiraz_rose_scriptorium"
                          : /(мараге.*квадрант|стенен.*квадрант|обсерватор.*квадрант)/iu.test(cl.text)
                      ? "align_maragheh_quadrant_observatory"
                      : /(ал-?кудс.*кандил|йерусалим.*кандил|маслинов.*кандил)/iu.test(cl.text)
                        ? "hoist_alquds_olive_qandil_sanctuary"
                        : /(куф.*пергамент|куфическ.*мусхаф|куф.*аналой)/iu.test(cl.text)
                          ? "illuminate_kufa_gold_scriptorium"
                          : /(дамаск.*слънчев.*часовник|омаяд.*слънчев|екваториал.*часовник)/iu.test(cl.text)
                      ? "align_damascus_equatorial_sundial"
                      : /(мескит.*полилей|кордоб.*бронз.*полилей)/iu.test(cl.text)
                        ? "hoist_cordoba_mezquita_bronze_winch"
                        : /(дамаск.*изумруд.*мусхаф|изумруд.*розета.*мусхаф|дамаск.*аналой)/iu.test(cl.text)
                          ? "illuminate_damascus_emerald_lectern"
                          : /(нишапур.*торкветум|небесен.*торкветум)/iu.test(cl.text)
                      ? "calibrate_nishapur_torquetum_observatory"
                      : /(изник.*кандил|кобалт.*изник|истанбул.*кандил)/iu.test(cl.text)
                        ? "hoist_istanbul_iznik_qandil_sanctuary"
                        : /(херат.*шамса|абанос.*писар|лазур.*шамса)/iu.test(cl.text)
                          ? "illuminate_herat_shamsa_scriptorium"
                          : /(армилярн.*сфер|байт.*хикма|багдад.*армиляр)/iu.test(cl.text)
                      ? "align_baghdad_armillary_observatory"
                      : /(медин.*кандил|полумесец.*кандил|пясъчник.*кандил)/iu.test(cl.text)
                        ? "hoist_medina_crescent_qandil_sanctuary"
                        : /(коня.*звезд|селджук.*арк|тюркоаз.*звезд)/iu.test(cl.text)
                          ? "carve_konya_turquoise_star_workshop"
                          : /(кайруан.*екватор|екваториал.*пръстен|месингов.*екватор)/iu.test(cl.text)
                      ? "sight_qayrawan_equatorial_ring"
                      : /(кайруан.*кехлибар.*кандил|кайруан.*кандил.*макар)/iu.test(cl.text)
                        ? "hoist_qayrawan_amber_qandil_pulley"
                        : /(самарканд.*лазур.*кодекс|лазур.*мусхаф|самарканд.*скриптор)/iu.test(cl.text)
                          ? "illuminate_samarkand_lapis_codex"
                          : /(обсерватор.*секстант|самарканд.*мрамор.*секстант|мрамор.*секстант)/iu.test(cl.text)
                      ? "calibrate_samarkand_sextant_observatory"
                      : /(кайруан.*полилей|бронз.*полилей|ажур.*полилей)/iu.test(cl.text)
                        ? "hoist_qayrawan_chandelier_sanctuary"
                        : /(кайруан.*минбар|тиков.*минбар|резб.*минбар)/iu.test(cl.text)
                          ? "carve_qayrawan_minbar_workshop"
                          : /(самарканд.*секстант|меридиан.*секстант|улуг.*бег.*секстант)/iu.test(cl.text)
                            ? "sight_samarkand_meridian_sextant"
                            : /(султан.*хасан.*кандил|мамлюк.*кандил|каирск.*кандил)/iu.test(cl.text)
                              ? "hoist_sultan_hassan_qandil_winch"
                              : /(мамлюк.*кодекс|каирск.*мусхаф|мамлюк.*подвърз)/iu.test(cl.text)
                                ? "gild_cairo_mamluk_codex_desk"
                                : /(гранад.*небесен.*глобус|небесен.*глобус|меридиан.*глобус)/iu.test(cl.text)
                                  ? "calibrate_granada_celestial_globe"
                                  : /(кобалт.*кандил|алхамбр.*кобалт.*кандил)/iu.test(cl.text)
                                    ? "hoist_alhambra_cobalt_qandil_winch"
                                    : /(андалус.*кодекс|гранад.*кодекс|подвърз.*кодекс)/iu.test(cl.text)
                                      ? "bind_andalusi_codex_scriptorium"

                          : /(гранад.*квадрант|кибла.*квадрант|месингов.*квадрант)/iu.test(cl.text)
                      ? "align_granada_qibla_quadrant_courtyard"
                      : /(алхамбр.*кандил|ажур.*кехлибар.*кандил|гранад.*кандил)/iu.test(cl.text)
                        ? "hoist_alhambra_amber_qandil_arch"
                        : /(алхамбр.*мукарнас|седеф.*мукарнас|инкруст.*кедър)/iu.test(cl.text)
                          ? "inlay_alhambra_muqarnas_workshop"
                          : /(фес.*воден.*астролаб|воден.*астролаб|астролаб.*фас)/iu.test(cl.text)
                      ? "calibrate_fez_water_astrolabe"
                      : /(карауин.*фанус|бронз.*фанус.*карауин|осмоъгъл.*фанус)/iu.test(cl.text)
                        ? "hoist_qarawiyyin_bronze_fanous_winch"
                        : /(магриб.*мусхаф|магриб.*писм|фес.*скриптор)/iu.test(cl.text)
                          ? "illuminate_maghribi_mushaf_scriptorium"
                          : /(кордоб.*слънчев|слънчев.*гномон|варовик.*слънчев)/iu.test(cl.text)
                      ? "calibrate_sanctuary_cordoba_sundial"
                      : /(кордоб.*кандил|полумесец.*кандил|мрамор.*кандил)/iu.test(cl.text)
                        ? "hoist_cordoba_crescent_qandil_crane"
                        : /(куфич.*свитък|разгъва.*куфич|кедров.*статив.*свитък)/iu.test(cl.text)
                          ? "unfurl_cedar_kufic_scroll_lectern"
                          : /(лазур.*плоч|самарканд.*плоч|мозаеч.*статив)/iu.test(cl.text)
                      ? "gild_lapis_mosaic_easel"
                      : /(кайруан.*полилей|полилей.*лебедк|издиг.*полилей)/iu.test(cl.text)
                        ? "hoist_qayrawan_sanctuary_lamp"
                        : /(армилар|небес.*сфер.*кибл|орехов.*армилар)/iu.test(cl.text)
                          ? "align_walnut_armillary_meridian"
                        : /(кибл.*армиляр|азимут.*кибл|настройва.*кибл.*сфер)/iu.test(cl.text)
                          ? "align_sanctuary_qibla_armillary"
                        : /(изумруд.*фанус|дворен.*изумруд.*фенер|окач.*изумруд.*фанус)/iu.test(cl.text)
                          ? "raise_emerald_fanous_courtyard_post"
                        : /(подвърз.*хадис|кодекс.*хадис|орехов.*прес)/iu.test(cl.text)
                          ? "bind_walnut_hadith_codex_press"
                          : /(шамса|злат.*медальон|андалус.*орнамент)/iu.test(cl.text)
                      ? "illuminate_shamsa_folio_lectern"
                      : /(мишкат|кехлибар.*глобус|стъкл.*фенер.*арк)/iu.test(cl.text)
                        ? "suspend_amber_mishkat_globe"
                        : /(астролаб|месингов.*астролаб|звезд.*решетк)/iu.test(cl.text)
                          ? "align_brass_astrolabe_plinth"
                          : /(сулюс.*левха|златн.*левха|статив.*калиграф)/iu.test(cl.text)
                      ? "inscribe_gilded_thuluth_easel"
                      : /(тюркоаз.*фенер|мозаеч.*кандил|окачва.*тюркоаз)/iu.test(cl.text)
                        ? "hang_turquoise_courtyard_qandil"
                        : /(корен.*нар|каменн.*корито.*нар|двор.*нар.*фиданк)/iu.test(cl.text)
                          ? "tend_stone_pomegranate_basin"
                          : /(позлат.*коран|злат.*лист|скриптор)/iu.test(cl.text)
                            ? "gild_mushaf_margin_scriptorium"
                            : /(дамаск.*фенер|дамаск.*фанус|желязн.*конзол)/iu.test(cl.text)
                              ? "hang_damascus_fanous_colonnade"
                              : /(слънчев.*часовник|гномон|травертин.*меридиан)/iu.test(cl.text)
                                ? "calibrate_travertine_sundial_meridian"
                                : /(бронзов.*фанус|звезден.*фанус|запал.*фанус)/iu.test(cl.text)
                                  ? "kindle_andalus_bronze_fanous"
                                  : /(вакъф.*свитък|кедров.*пулт|разгъва.*вакъф)/iu.test(cl.text)
                                    ? "unroll_waqf_sanctuary_scroll"
                                    : /(мирт.*двор|райхан.*двор|подрязва.*мирт)/iu.test(cl.text)
                                      ? "nurture_courtyard_myrtle_planter"
                                      : /(тръстик.*килим|тъче.*тръстик|тръстик.*постелк)/iu.test(cl.text)
                      ? "weave_sanctuary_reed_mat"
                      : /(калибрир.*мизан|златн.*мизан.*пиедест|везна.*справедл.*пиедест)/iu.test(cl.text)
                        ? "calibrate_sanctuary_mizan_scale"
                        : /(седеф.*рахле|инкруст.*седеф|орехов.*рахле.*седеф)/iu.test(cl.text)
                          ? "inlay_pearl_quran_rahle"
                    : /(седеф.*кибл|кутия.*компас|кибл.*кутия)/iu.test(cl.text)
                      ? "open_inlaid_qibla_compass_box"
                      : /(кошниц.*фурм|ифтар.*кошниц|кедр.*кошниц)/iu.test(cl.text)
                        ? "stack_charity_date_baskets_dawn"
                        : /(кехлибар.*кандил|ножиц.*фитил|михраб.*фитил)/iu.test(cl.text)
                          ? "trim_amber_mihrab_qandil_wick"
                        : /(златн.*лист.*куф|куф.*позлат|скриптор.*злат)/iu.test(cl.text)
                          ? "gild_kufic_manuscript_desk"
                        : /(фаджр.*тент|сенник.*двор|ленен.*сенник)/iu.test(cl.text)
                          ? "hoist_fajr_shade_canopy"
                        : /(пясъчник.*мангал|жарав.*мангал|запал.*мангал)/iu.test(cl.text)
                          ? "kindle_sanctuary_hearth_brazier"
                        : /(роцет.*кедър|дърворезб.*михраб|резбов.*маслин|длето.*розет)/iu.test(cl.text)
                          ? "carve_cedar_rosette_easel"
                        : /(меден.*ибрик|чешм.*абдест|пълн.*ибрик|абдест.*чешм)/iu.test(cl.text)
                          ? "fill_copper_ibriq_fountain"
                        : /(звездн.*карт|обсерватор.*маса|небесн.*меридиан.*свитък)/iu.test(cl.text)
                          ? "study_celestial_meridian_chart"
                        : /(кедров.*пясъч.*часов|пясъчен.*часовник.*двор|клепсидр.*пясък)/iu.test(cl.text)
                          ? "turn_sanctuary_sand_clepsydra"
                        : /(тюркоаз.*фанус|мозаеч.*фанус|запал.*тюркоаз)/iu.test(cl.text)
                          ? "kindle_turquoise_mosaic_fanous"
                        : /(почиств.*рахле|прах.*рахле|орехов.*рахле.*четк)/iu.test(cl.text)
                          ? "dust_walnut_sanctuary_rahle"
                        : /(меридиан.*сфер|месингов.*орер|армиляр.*сфер|небесн.*сфер)/iu.test(cl.text)
                          ? "calibrate_sanctuary_brass_orrery"
                        : /(сапфир.*кандил|кобалт.*михраб|запал.*сапфир)/iu.test(cl.text)
                          ? "kindle_sapphire_mihrab_qandil"
                        : /(насх.*пергамент|калиграф.*пис.*насх|орехов.*пис.*маса)/iu.test(cl.text)
                          ? "inscribe_walnut_naskh_desk"
                        : /(кехлибар.*тесбих|броениц.*кехлибар|ниж.*тесбих)/iu.test(cl.text)
                          ? "weave_amber_tasbih_sanctuary"
                        : /(нефрит.*мишкат|нефрит.*фенер|двор.*нефрит)/iu.test(cl.text)
                          ? "kindle_jade_courtyard_mishkat"
                        : /(мухаккак|лазур.*мусхаф|лазур.*фолио)/iu.test(cl.text)
                          ? "illuminate_lapis_muhaqqaq_folio"
                        : /(фес.*октаграм|октаграм.*кедр|гравир.*октаграм)/iu.test(cl.text)
                          ? "engrave_fez_cedar_octagram_atelier"
                        : /(кайруан.*меридиан|меридиан.*кръг|кайруан.*часовник)/iu.test(cl.text)
                          ? "sight_qayrawan_meridian_courtyard"
                        : /(фес.*изумруд.*кандил|издиг.*фес.*кандил|изумруд.*фенер.*фес)/iu.test(cl.text)
                          ? "hoist_fez_emerald_qandil_arch"
                        : /(кордов.*алабаст|алабастр.*арк|дял.*алабаст)/iu.test(cl.text)
                          ? "carve_cordoba_alabaster_sanctuary"
                        : /(багдад.*астролаб|воден.*астролаб|астролаб.*пиедестал)/iu.test(cl.text)
                          ? "adjust_baghdad_astrolabe_courtyard"
                        : /(алабастр.*фенер|михраб.*алабастр|издиг.*алабастр)/iu.test(cl.text)
                          ? "raise_alabaster_mihrab_lantern"
                        : /(бухар.*тюркоаз.*купол|полир.*купол.*полумесец|пясъчник.*шпил)/iu.test(cl.text)
                          ? "polish_bukhara_turquoise_finial_sanctuary"
                        : /(дамаск.*кехлибар.*кандил|издиг.*кехлибар.*кандил|орехов.*стойк.*кандил)/iu.test(cl.text)
                          ? "hoist_damascus_amber_qandil_arch"
                        : /(кордоб.*сулюс|позлат.*сулюс.*пано|кедр.*статив.*сулюс)/iu.test(cl.text)
                          ? "inscribe_cordoba_thuluth_sanctuary"

                          : /(мабхара|благовон.*тамян|тамян.*жарав)/iu.test(cl.text)
                      ? "kindle_courtyard_brass_mabkhara"
                      : /(кибла.*азимут|мрамор.*компас.*кибла|азимут.*кибла)/iu.test(cl.text)
                        ? "align_marble_qibla_azimuth"
                        : /(маслинов.*клон|подрязва.*маслин|терас.*маслин)/iu.test(cl.text)
                          ? "tend_terrace_olive_bough"
                          : /(минарет.*фенер|въже.*фенер|макара.*кандил)/iu.test(cl.text)
                      ? "hoist_minaret_courtyard_lantern"
                      : /(коприн.*коран|дамаск.*коприн|покривк.*мусхаф)/iu.test(cl.text)
                        ? "unfold_mushaf_emerald_cloth"
                        : /(кипарис.*фиданк|полива.*кипарис|млад.*кипарис)/iu.test(cl.text)
                          ? "nurture_courtyard_cypress_sapling"
                          : /(пясъчн.*розет|дяла.*розет|каменн.*розет)/iu.test(cl.text)
                            ? "carve_sanctuary_sandstone_rosette"
                            : /(кобалт.*кандил|керамич.*ламп|керамич.*кандил)/iu.test(cl.text)
                              ? "kindle_glazed_ceramic_qandil"
                              : /(цитрус.*фиданк|портокал.*дърв|полив.*цитрус)/iu.test(cl.text)
                                ? "water_courtyard_citrus_sapling"
                                : /(подряз.*фитил|маслинов.*кандил.*двор|висящ.*кандил)/iu.test(cl.text)
                      ? "tend_hanging_sanctuary_qandil"
                      : /(куфическ.*пергамент|калиграф.*маса|пише.*куфическ)/iu.test(cl.text)
                        ? "write_gilded_kufic_manuscript"
                        : /(сабил.*чаш|медна.*чаш.*сабил|черпи.*сабил)/iu.test(cl.text)
                          ? "draw_sabil_spring_water_cup"
                          : /(полилей|месингов.*полилей|вериг.*кандил)/iu.test(cl.text)
                            ? "lower_mosque_brass_chandelier"
                            : /(зидарск.*отвес|отвес.*арк|мукарнас.*отвес)/iu.test(cl.text)
                              ? "sight_mason_plumb_archway"
                              : /(зелидж|тюркоаз.*мозайк|плочк.*звезд)/iu.test(cl.text)
                      ? "inlay_turquoise_zellige_star"
                      : /(трисвещник|михраб.*свещник|запал.*канделаб)/iu.test(cl.text)
                      ? "kindle_mihrab_candelabra_lamps"
                      : /(замзам.*флакон|месингов.*флакон|лива.*замзам)/iu.test(cl.text)
                        ? "pour_zamzam_brass_flask"
                        : /(мрамор.*медальон|розетк.*мрамор|дял.*розетк)/iu.test(cl.text)
                          ? "carve_marble_rosette_medallion"
                    : /(диск.*астролаб|полир.*астролаб|меридиан.*астролаб)/iu.test(cl.text)
                      ? "polish_courtyard_brass_astrolabe"
                      : /(маслинов.*мангал|разпал.*мангал|ажур.*мангал)/iu.test(cl.text)
                        ? "kindle_sanctuary_olive_brazier"
                        : /(нар.*фиданк|полив.*нар|глинен.*кана.*нар)/iu.test(cl.text)
                          ? "water_pomegranate_courtyard_sapling"
                          : /(звезд.*кандил|ажур.*кандил|шестоъгъл.*кандил)/iu.test(cl.text)
                      ? "hang_archway_star_qandil"
                      : /(месингов.*ибрик|ибрик.*абдест|лива.*ибрик)/iu.test(cl.text)
                        ? "pour_brass_ibrik_ablution"
                        : /(мукарнас.*ниш|дял.*мукарнас|камен.*мукарнас)/iu.test(cl.text)
                          ? "sculpt_muqarnas_arch_stone"
                          : /(факел.*двор|запал.*факел|висок.*светилник)/iu.test(cl.text)
                      ? "kindle_courtyard_beacon_torch"
                      : /(кедров.*гред|резбов.*гред|длет.*арк)/iu.test(cl.text)
                        ? "carve_cedar_arch_star"
                        : /(ведро.*кладен|оазис.*вод.*ведро|полив.*оазис)/iu.test(cl.text)
                          ? "pour_well_water_garden"
                          : /(резбова.*кедър|кедр.*машраби|резб.*решетк)/iu.test(cl.text)
                      ? "carve_cedar_lattice_arch"
                      : /(налив.*маслин.*кандил|медн.*кана.*масл|масл.*светилник)/iu.test(cl.text)
                        ? "fill_sanctuary_oil_cruet"
                        : /(свещник.*михраб|полир.*свещник|месингов.*свещник)/iu.test(cl.text)
                          ? "polish_mihrab_candelabra"
                          : /(амфор.*канал|глинен.*амфор|градин.*канал.*вода)/iu.test(cl.text)
                            ? "pour_amphora_garden_channel"
                            : /(разгън.*знам|михраб.*платн|арк.*знам)/iu.test(cl.text)
                      ? "unfurl_sanctuary_geometric_banner"
                      : /(шадраван|осмоъгъл.*фонтан|чист.*вода.*двор)/iu.test(cl.text)
                      ? "tend_marble_shadirvan_water"
                      : /(разстел.*саф|саф.*килим|килим.*редиц)/iu.test(cl.text)
                        ? "unroll_mosque_saff_runner"
                      : /(полир.*кандил|блъска.*кандил|михраб.*ламп)/iu.test(cl.text)
                        ? "polish_mihrab_brass_qandil"
                        : /(пергел|геометр.*арк|черта.*арк)/iu.test(cl.text)
                          ? "draft_arch_geometry_dividers"
                          : /(сафф|редиц.*намаз|разгър.*килим)/iu.test(cl.text)
                            ? "unroll_masjid_saff_carpet"
                            : /(сгъв.*килимч|шукр.*саджад)/iu.test(cl.text)
                              ? "fold_sajjadah_shukr"
                              : /(окач.*кандил|арк.*кандил)/iu.test(cl.text)
                                ? "hang_sanctuary_qandil"
                                : /(кандил|михраб.*ламп|запали.*ламп|окач.*светилник)/iu.test(cl.text)
                                  ? "light_mihrab_hanging_lamp"
                                  : /(стъпал.*фенер|рамадан.*фенер)/iu.test(cl.text)
                                    ? "light_tiered_courtyard_lanterns"
                                    : /(помет.*двор|чисти.*джами|мете.*двор)/iu.test(cl.text)
                                      ? "sweep_masjid_courtyard_dawn"
                                      : /(ключов.*камък|гради.*арк|зид.*джами)/iu.test(cl.text)
                                        ? "lift_and_set_keystone"
                                        : /(намаз|киям|постелк|молитв|застан.*пред)/iu.test(cl.text)
                                          ? "step_onto_prayer_mat_qiyam"
                                          : "walk_across"
                    : matched.sceneId === "scene_starry_courtyard_dua"
                      ? /(стара.*загор.*софр|стара.*загор.*ибрик|стара.*загор.*халв|загор.*роз.*халв|stara.*zagora.*sofra)/iu.test(cl.text)
                        ? "share_stara_zagora_rose_halva_hospitality"
                        : /(сливен.*софр|сливен.*ибрик|сливен.*халв|сливен.*баклав|сливен.*смокин|sliven.*sofra)/iu.test(cl.text)
                          ? "share_sliven_walnut_fig_hospitality"
                        : /(хасков.*софр|хасков.*ибрик|хасков.*халв|ески.*халв|haskovo.*sofra)/iu.test(cl.text)
                        ? "share_haskovo_sesame_halva_hospitality"
                        : /(кърджал.*софр|кърджал.*ибрик|кърджал.*баклав|кърджал.*орех|kardzhali.*sofra)/iu.test(cl.text)
                          ? "share_kardzhali_walnut_honey_hospitality"
                        : /(кюстендил.*софр|кюстендил.*баклав|кюстендил.*орех|kyustendil.*sofra)/iu.test(cl.text)
                          ? "share_kyustendil_walnut_baklava_hospitality"
                          : /(самоков.*софр|самоков.*ибрик|самоков.*халв|байракли.*халв|samokov.*sofra)/iu.test(cl.text)
                            ? "share_samokov_walnut_halva_hospitality"
                        : /(русе.*софр|русе.*баклав|русе.*лешник|ruse.*sofra)/iu.test(cl.text)
                          ? "share_ruse_hazelnut_baklava_hospitality"
                          : /(тетов.*софр|тетов.*ибрик|тетов.*баклав|tetovo.*sofra)/iu.test(cl.text)
                            ? "share_tetovo_walnut_baklava_hospitality"
                            : /(силистр.*софр|силистр.*халв|силистр.*орех|silistra.*sofra)/iu.test(cl.text)
                              ? "share_silistra_walnut_halva_hospitality"
                              : /(видин.*софр|видин.*ибрик|видин.*баклав|видин.*кахв|vidin.*sofra)/iu.test(cl.text)
                                ? "share_vidin_walnut_baklava_hospitality"
                                : /(шумен.*софр|шумен.*баклав|томбул.*баклав|shumen.*sofra)/iu.test(cl.text)
                        ? "share_shumen_walnut_baklava_hospitality"
                        : /(битоля.*софр|битоля.*ибрик|исхак.*халв|bitola.*sofra)/iu.test(cl.text)
                        ? "share_bitola_sesame_halva_hospitality"
                        : /(шкодр.*софр|шкодр.*кахв|шкодр.*локум|shkodra.*sofra)/iu.test(cl.text)
                        ? "share_shkodra_walnut_lokum_hospitality"
                        : /(разград.*софр|разград.*халв|разград.*орех|razgrad.*sofra)/iu.test(cl.text)
                        ? "share_razgrad_walnut_halva_hospitality"
                        : /(скопие.*софр|скопие.*ибрик|мустафа.*халв|skopje.*sofra)/iu.test(cl.text)
                        ? "share_skopje_walnut_halva_hospitality"
                        : /(охрид.*софр|охрид.*кахв|охрид.*локум|ohrid.*sofra)/iu.test(cl.text)
                        ? "share_ohrid_saffron_lokum_hospitality"
                        : /(пловдив.*софр|пловдив.*баклав|пловдив.*орех|plovdiv.*sofra)/iu.test(cl.text)
                        ? "share_plovdiv_walnut_baklava_hospitality"
                        : /(сафранболу.*софр|сафранболу.*джезв|сафранболу.*локум|safranbolu.*sofra)/iu.test(cl.text)
                        ? "share_safranbolu_saffron_lokum_hospitality"
                        : /(газиантеп.*софр|газиантеп.*кахв|газиантеп.*баклав|gaziantep.*sofra)/iu.test(cl.text)
                        ? "share_gaziantep_copper_baklava_hospitality"
                        : /(баку.*софр|баку.*самовар|баку.*пахлав|baku.*sofra)/iu.test(cl.text)
                        ? "share_baku_saffron_pakhlava_hospitality"
                        : /(казан.*софр|казан.*самовар|казан.*мед|kazan.*sofra)/iu.test(cl.text)
                        ? "share_kazan_samovar_honey_hospitality"
                        : /(травник.*софр|травник.*джезв|травник.*баклав|travnik.*sofra)/iu.test(cl.text)
                        ? "share_travnik_walnut_djezva_hospitality"
                        : /(берат.*софр|берат.*ибрик|берат.*смокин|berat.*sofra)/iu.test(cl.text)
                        ? "share_berat_walnut_ibrik_hospitality"
                        : /(сринагар.*софр|сринагар.*кахв|кашмир.*софр|srinagar.*sofra)/iu.test(cl.text)
                        ? "share_srinagar_kahwa_walnut_hospitality"
                        : /(призрен.*софр|призрен.*халв|призрен.*гост|prizren.*sofra)/iu.test(cl.text)
                        ? "share_prizren_halva_sherbet_hospitality"
                        : /(сохар.*софр|сохар.*халв|сохар.*гост|sohar.*sofra)/iu.test(cl.text)
                        ? "share_sohar_halwa_kahwa_hospitality"
                        : /(шибам.*софр|шибам.*кишр|шибам.*гост|shibam.*sofra)/iu.test(cl.text)
                        ? "share_shibam_qishr_dates_hospitality"
                        : /(кано.*софр|кано.*джинджиф|кано.*гост|kano.*sofra)/iu.test(cl.text)
                        ? "share_kano_ginger_dates_hospitality"
                        : /(мостар.*софр|мостар.*баклав|мостар.*гост|mostar.*sofra)/iu.test(cl.text)
                        ? "share_mostar_copper_sofra_hospitality"
                        : /(килуа.*софр|килуа.*кахв|карамфил.*кахв.*килуа|kilwa.*sofra)/iu.test(cl.text)
                        ? "share_kilwa_clove_qahwa_hospitality"
                        : /(ламу.*софр|ламу.*кахав|ламу.*гост|lamu.*sofra)/iu.test(cl.text)
                        ? "share_lamu_clove_kahawa_hospitality"
                        : /(забид.*софр|забид.*кахв|забид.*гост|zabid.*sofra)/iu.test(cl.text)
                        ? "share_zabid_qahwa_dates_hospitality"
                        : /(тарим.*софр|хадрам.*мед|тарим.*сидр|тарим.*гост)/iu.test(cl.text)
                          ? "share_tarim_sidr_honey_hospitality"
                        : /(харар.*софр|харар.*кишр|харар.*гост|harar.*sofra)/iu.test(cl.text)
                        ? "share_harar_qishr_dates_hospitality"
                        : /(шингет.*софр|сахар.*чай|ментов.*чай.*шингет|шингет.*гост)/iu.test(cl.text)
                          ? "share_chinguetti_mint_tea_hospitality"
                        : /(маскат.*кахв|маскат.*лубан|оман.*фурм|халас.*фурм|кахв.*софр)/iu.test(cl.text)
                          ? "share_muscat_kahwa_khalas_hospitality"
                        : /(низва.*халв|оманск.*халв|шафран.*халв|низва.*кахв)/iu.test(cl.text)
                        ? "share_nizwa_halwa_kahwa_hospitality"
                        : /(тлемсен.*софр|бадем.*мед.*софр|макрут.*софр|тлемсен.*гост)/iu.test(cl.text)
                        ? "share_tlemcen_almond_honey_hospitality"
                        : /(одрин.*халв|бадем.*халв|седеф.*софр)/iu.test(cl.text)
                        ? "share_edirne_almond_halva_hospitality"
                        : /(санаа.*сидр|йемен.*сидр|сидр.*мед|кишр.*далла|сидр.*софр)/iu.test(cl.text)
                        ? "share_sanaa_sidr_honey_hospitality"
                        : /(ал-?кудс.*каак|йерусалим.*каак|заатар.*софр|сусам.*каак)/iu.test(cl.text)
                        ? "share_alquds_kaak_olive_hospitality"
                        : /(дамаск.*баклав|дамаск.*софр)/iu.test(cl.text)
                        ? "share_damascus_pistachio_sofra_hospitality"
                        : /(дамаск.*смокин.*маамул|смокин.*маамул|шафран.*шербет|истанбул.*шербет)/iu.test(cl.text)
                        ? "share_damascus_maamoul_sherbet_hospitality"
                        : /(аджуа.*фурм|медин.*софр|сусам.*сладк|шафранов.*шербет|багдад.*ибрик)/iu.test(cl.text)
                        ? "share_medina_ajwa_saffron_hospitality"
                        : /(дамаск.*маамул|шамфъстък.*маамул|седеф.*софр.*маамул)/iu.test(cl.text)
                        ? "share_damascus_maamoul_sofra_hospitality"
                        : /(шамфъстък.*баклав|меден.*баклав|топла.*баклав|кардамон.*роз.*чай|дамаск.*самовар)/iu.test(cl.text)
                        ? "share_pistachio_baklava_cardamom_hospitality"
                        : /(кайсиев.*софр|самарканд.*софр|сушен.*кайс.*шамфъстък)/iu.test(cl.text)
                          ? "share_samarkand_apricot_sofra_hospitality"
                          : /(смокинов.*макруд|кедров.*софр.*макруд|шамфъстък.*макруд)/iu.test(cl.text)
                            ? "share_maqrud_sofra_hospitality"

                        : /(сфуф|бадем.*мед.*сфуф|марокан.*чай|фес.*чай)/iu.test(cl.text)
                        ? "share_fez_almond_sfouf_mint_hospitality"

                        : /(орехов.*макруд|фурмов.*макруд|меден.*макруд|дюлев.*чай|шафран.*дюл)/iu.test(cl.text)
                        ? "share_maqrud_quince_tea_hospitality"
                        : /(бадем.*бриуат|меден.*бриуат|орехов.*софр.*бриуат)/iu.test(cl.text)
                        ? "share_almond_briouat_sofra_hospitality"
                        : /(карамфил.*чай|портокал.*чай|кордов.*халв)/iu.test(cl.text)
                        ? "share_honey_halwa_clove_tea_hospitality"

                        : /(шамфъстък.*халв|сусам.*халв|кедров.*софр.*халв)/iu.test(cl.text)
                        ? "share_pistachio_halwa_sofra_hospitality"
                        : /(шафран.*фурм|меджул.*шафран|поднос.*шафран)/iu.test(cl.text)
                        ? "share_saffron_dates_sofra_hospitality"
                        : /(меден.*сусам.*халв|халв.*сусам.*мед|кардамон.*роз.*дала|дала.*роз.*кафе)/iu.test(cl.text)
                        ? "share_honey_halwa_dallah_hospitality"
                        : /(шафран.*мед.*самовар|самарканд.*самовар|смокин.*сусам)/iu.test(cl.text)
                        ? "share_saffron_honey_figs_hospitality"
                        : /(маамул|смокин.*орех.*сладк|наров.*сироп)/iu.test(cl.text)
                        ? "share_fig_maamoul_pomegranate_hospitality"
                        : /(катаиф.*шамфъстък|топли.*катаиф|поднос.*катаиф)/iu.test(cl.text)
                          ? "share_pistachio_qatayef_hospitality"
                        : /(бадем.*шербет|розов.*шербет|кардамон.*фурм)/iu.test(cl.text)
                          ? "share_almond_sharbat_dates_hospitality"
                        : /(сусам.*геврек|каак.*кошниц|дамаск.*самовар)/iu.test(cl.text)
                        ? "share_warm_kaak_samovar_hospitality"
                        : /(лайк.*чай|ибрик.*лайк|билков.*ибрик)/iu.test(cl.text)
                          ? "share_chamomile_ewer_hospitality"
                          : /(шамфъстък.*баклав|ментов.*чай.*поднос|поднос.*шамфъстък)/iu.test(cl.text)
                            ? "share_mint_tea_pistachio_hospitality"
                            : /(хибискус.*гараф|рубинен.*хибискус|каркаде.*чай)/iu.test(cl.text)
                            ? "share_hibiscus_carafe_hospitality"
                            : /(бокал.*нар|сок.*нар.*поднос|рубинен.*бокал)/iu.test(cl.text)
                        ? "share_pomegranate_goblet_hospitality"
                      : /(ечемич.*чорб|топла.*чорб|имарет.*купа)/iu.test(cl.text)
                        ? "share_warm_barley_broth_hospitality"
                      : /(джоджен.*чай|чайник.*джоджен|поднос.*джоджен|spearmint.*tea)/iu.test(cl.text)
                        ? "share_spearmint_tea_hospitality"
                      : /(шафран.*кардамон|еликсир.*кардамон|осмоъгълн.*маса|шафранов.*чай)/iu.test(cl.text)
                        ? "share_cardamom_elixir_hospitality"

                        : /(ментов.*чай|чайник.*мента|мароканск.*чай)/iu.test(cl.text)
                        ? "share_mint_tea_hospitality"
                        : /(кардамон.*кафе|месингов.*дала|налива.*кахуа)/iu.test(cl.text)
                        ? "share_cardamom_qahwa_hospitality"
                        : /(смокин.*орех|поднос.*смокин|топли.*смокин)/iu.test(cl.text)
                          ? "share_fig_walnut_hospitality"
                          : /(джинджифил.*чай|подправ.*чай|топъл.*чай.*поднос)/iu.test(cl.text)
                        ? "share_spiced_tea_hospitality"
                        : /(чаша.*мед.*мляко|сребър.*чаша.*мед|топло.*мляко.*мед)/iu.test(cl.text)
                          ? "share_warm_honey_milk_hospitality"
                          : /(саа.*зърн|мярка.*зърн|отмерва.*зърн.*садака)/iu.test(cl.text)
                            ? "measure_sadaqah_grain_sa"
                            : /(морск.*астролаб|звезд.*астролаб|мери.*звезд)/iu.test(cl.text)
                        ? "sight_celestial_brass_astrolabe"
                        : /(ечемич.*хляб|кошниц.*хляб|топъл.*хляб.*садака)/iu.test(cl.text)
                          ? "share_warm_charity_bread"
                          : /(сребър.*ибрик|розов.*вода.*гост|налив.*розов)/iu.test(cl.text)
                            ? "pour_silver_rosewater_hospitality"
                            : /(фурми.*мляко|поднос.*мляко|сребър.*поднос.*фурм)/iu.test(cl.text)
                        ? "share_dates_milk_hospitality"
                      : /(мляко.*мед|чаша.*мед|топло.*мляко.*мед)/iu.test(cl.text)
                        ? "share_honey_milk_hospitality"
                        : /(топла.*лещ|купа.*лещ|медна.*купа.*лещ)/iu.test(cl.text)
                        ? "share_lentil_bowl_hospitality"
                        : /(топъл.*ечемик|купа.*милостиня|горещ.*купа.*гост)/iu.test(cl.text)
                        ? "share_barley_bowl_hospitality"
                        : /(ифтар.*фурм|поднос.*фурм|гостоприем.*фурм)/iu.test(cl.text)
                        ? "offer_iftar_dates_hospitality"
                        : /(кибл.*слънч.*часов|камен.*слънч.*часов|меридиан.*кибл)/iu.test(cl.text)
                          ? "align_qibla_stone_sundial"
                          : /(компас.*кибл|мрамор.*кибл|настрой.*компас)/iu.test(cl.text)
                        ? "align_marble_qibla_compass"
                        : /(шафран.*чай|самовар.*гост|гостоприем.*чай)/iu.test(cl.text)
                        ? "pour_saffron_hospitality_tea"
                        : /(водн.*фенер|басейн.*фенер|плава.*светилник)/iu.test(cl.text)
                          ? "lower_water_basin_lantern"
                        : /(астролаб.*кибл|насоч.*астролаб|звезд.*кибл)/iu.test(cl.text)
                          ? "align_celestial_astrolabe"
                          : /(полив.*жасмин|жасмин.*двор|ибрик.*цвет)/iu.test(cl.text)
                            ? "tend_courtyard_jasmine_ewer"
                            : /(дуа.*прав|изправ.*молитв|вдигн.*ръце.*небе)/iu.test(cl.text)
                              ? "stand_dua"
                          : /(жарав|мангал|огнищ.*двор)/iu.test(cl.text)
                            ? "ignite_courtyard_brazier"
                            : /(прозор|капак|машраби|зора|изгрев)/iu.test(cl.text)
                              ? "open_lattice_to_dawn"
                              : "kneel_dua_to_sujood"
                      : matched.sceneId === "scene_lantern_dark_corridor"
                        ? /(маяк|фар.*светлин|жезъл.*светилник)/iu.test(cl.text)
                          ? "hoist_sanctuary_beacon_staff"
                          : /(мост.*фенер|камен.*мост|премина.*мост)/iu.test(cl.text)
                            ? "raise_lantern_over_stone_bridge"
                            : /(води.*брат|придруж.*брат.*фенер)/iu.test(cl.text)
                              ? "guide_brother_with_lantern"
                              : /(пази.*пламък|вятър.*фенер|закрил.*фенер)/iu.test(cl.text)
                                ? "guard_lantern_in_gale"
                                : /(подай.*фенер|предава.*фенер|споделя.*светлин|двама.*фенер)/iu.test(cl.text)
                                  ? "two_brothers_exchange_lantern"
                                  : /(ключ|отключ|праг|порта.*светлин)/iu.test(cl.text)
                                    ? "walk_and_unlock_arch"
                                    : "carry_lantern_walk"
                        : matched.sceneId === "scene_warm_home_hearth_mercy"
                          ? /(сабил|кожен.*мях|мях.*вода)/iu.test(cl.text)
                            ? "hang_sabil_water_skin"
                            : /(имарет|топла.*супа|черпак.*супа|нахрани.*гладн)/iu.test(cl.text)
                            ? "serve_imaret_charity_bowl"
                            : /(рамадан.*ифтар|трапез.*ифтар|поднос.*ифтар)/iu.test(cl.text)
                              ? "prepare_iftar_lantern_table"
                              : /(подай.*земзем|двама.*земзем|сподел.*земзем)/iu.test(cl.text)
                            ? "two_brothers_pass_zamzam_cup"
                            : /(налей.*земзем|меден.*бокал.*земзем|земзем.*ибрик)/iu.test(cl.text)
                              ? "pour_zamzam_copper_ewer_cup"
                              : /(сподел.*хляб|топъл\s+хляб|подай.*хляб|двама.*хляб)/iu.test(cl.text)
                            ? "two_brothers_share_warm_bread"
                            : /(цистерн|дъждовн.*ведро|макар.*ведро)/iu.test(cl.text)
                              ? "hoist_cistern_water_bucket"
                              : /(кумкум|розова.*вода.*гост)/iu.test(cl.text)
                                ? "pour_hospitality_rosewater"
                                : /(розов.*вод|благоухан.*ибрик)/iu.test(cl.text)
                                  ? "pour_rosewater_hospitality_ewer"
                                  : /(лечеб.*мед|шифа.*мед|налив.*мед)/iu.test(cl.text)
                                    ? "pour_healing_honey_vessel"
                                    : /(хляб.*фурм|двама.*трапез|споделя.*хляб)/iu.test(cl.text)
                                      ? "two_brothers_share_bread_dates"
                                      : /(поднос.*фурм|месингов.*поднос)/iu.test(cl.text)
                                        ? "serve_dates_brass_platter"
                                        : /(макар.*кладен|барака.*кладен)/iu.test(cl.text)
                                          ? "draw_well_pulley_barakah"
                                          : /(кладен|извор.*коф|черпи.*вода)/iu.test(cl.text)
                                            ? "draw_water_from_courtyard_well"
                                            : /(корито.*вод|напояв.*жажд|дъждовн.*вод)/iu.test(cl.text)
                                              ? "pour_charity_water_trough"
                                              : /(фурм|ифтар|почерп|вода.*фурм|гост)/iu.test(cl.text)
                                                ? "offer_dates_and_water"
                                                : /(ибрик|замзам|налива|гостоприем|чаш.*вода|чай)/iu.test(cl.text)
                                                  ? "pour_hospitality_ewer"
                                                  : /(брат|помогн.*товар|облекч.*тежест|подкреп|заедно)/iu.test(cl.text)
                                                    ? "two_brothers_lift_burden"
                                                    : /(садака|милостиня|дари|дарени|щедрост|помощ|подад)/iu.test(cl.text)
                                                      ? "offer_sadaqah_generosity"
                                                      : "sit_by_hearth"
                          : matched.sceneId === "scene_compass_crossroads_path"
                            ? /(воден.*часовник|клепсидр|отмер.*време)/iu.test(cl.text)
                              ? "calibrate_clepsydra_timepiece"
                              : /(астролаб|меридиан.*небосвод)/iu.test(cl.text)
                              ? "engrave_astrolabe_meridian"
                              : /(кибл.*часовник|слънчев.*кибл|гномон)/iu.test(cl.text)
                                ? "align_qibla_stone_dial"
                                : /(премахн.*препятств|вред.*път|камък.*от.*път)/iu.test(cl.text)
                                  ? "clear_harm_from_road"
                                  : /(пътепоказат|изчист.*пясък|знак.*път)/iu.test(cl.text)
                                    ? "clear_path_waymarker"
                                    : "turn_at_crossroads"
                            : matched.sceneId === "scene_sanctuary_doors_opening"
                              ? /(кедр.*резб|геометр.*звезд|дърворезб.*храм)/iu.test(cl.text)
                                ? "carve_geometric_cedar_rosette"
                                : /(ниша.*зикр|мисбаха.*ниша)/iu.test(cl.text)
                                ? "hang_misbaha_wall_niche"
                                : /(прекрач.*порта|влиза.*храм|стъп.*праг)/iu.test(cl.text)
                                  ? "step_through_sanctuary_gate"
                                  : /(ключ|отключ|прекрач)/iu.test(cl.text)
                                    ? "walk_and_unlock_arch"
                                    : "knock_mercy_door_open"
                              : matched.sceneId === "scene_mountain_fajr_sunrise"
                                ? /(жезъл|вятър.*връх|устояв.*буря)/iu.test(cl.text)
                                  ? "plant_staff_against_gale"
                                  : "ascend_steps_to_light"
                                : matched.sceneId === "scene_serene_lake_reflection"
                                  ? /(абдест|уду|измиван.*преди)/iu.test(cl.text)
                                    ? "make_wudu_ablution"
                                    : /(шадраван|фонтан|изплак.*ръце)/iu.test(cl.text)
                                      ? "rinse_fountain_serenity"
                                      : /(гняв|успоко|търпени|сакина|спокойстви)/iu.test(cl.text)
                                        ? "calm_anger_sit_sakina"
                                        : "none"
                                  : "none");

    let heroProp: HeroPropId = rule.heroProp || "none";
    if (symbolicOnly && matched.sceneId === "safi_spiral_erase_sins") {
      characterSkin = "none";
      actorChoreography = "none";
      heroProp = "numbered_orbs_mushaf_light";
    } else if (symbolicOnly && matched.sceneId === "sabr_moonlight_prayer_dua") {
      heroProp = "moonlit_prayer_room";
    }

    const spokenCount = extractSpokenNumberCount(cl.text) || extractSpokenNumberCount(params.titleText || "");
    const numberCount =
      spokenCount ||
      (matched.sceneId === "safi_seven_orbs_grave_light" || matched.sceneId === "safi_spiral_erase_sins"
        ? 7
        : matched.sceneId === "safi_warning_steps_beam"
          ? 5
          : undefined);
    const deedBrickLabelsBg =
      matched.sceneId === "sabr_golden_deeds_spotlight"
        ? extractDeedBrickLabelsBg(`${cl.text} ${params.titleText || ""}`)
        : undefined;

    const lightShift = sameSceneStreak > 0 ? (sameSceneStreak % 2 === 1 ? 0.08 : -0.06) : 0;
    const lightX01 = Math.max(0.22, Math.min(0.78, rule.lightX01 + lightShift));

    beats.push({
      beatIndex: i,
      parentSceneIndex: cl.parentSceneIndex,
      startSec: cl.startSec,
      endSec: cl.endSec,
      durationSec: Math.max(0.6, Number((cl.endSec - cl.startSec).toFixed(3))),
      shotStartSec: cl.startSec,
      shotEndSec: cl.endSec,
      shotIndex: i,
      spokenText: cl.text,
      sceneId: matched.sceneId,
      visualFamily,
      characterSkin,
      actorChoreography,
      heroProp,
      numberCount,
      deedBrickLabelsBg,
      weather,
      camera,
      lightSource: {
        x01: lightX01,
        y01: rule.lightY01,
        radius01: 0.42,
        intensity: weather === "parting_storm_sunbeam" ? 1.15 : 0.95,
      },
      horizonY: rule.horizonY,
      symbolicOnly,
      silhouettePose,
      silhouetteX01,
      weatherIntensity: matched.score >= 14 ? 1.0 : 0.82,
      palette: harmonizeWorldPalette(rule.palette, masterTint, 0.12),
      sfxAction: rule.sfxAction,
      cues: extractVisualCues(cl.text, params.wordTimings, cl.startSec, cl.endSec),
    });
  }

  // Enforce consistent dominant character style across the video before shot-anchoring
  const unifiedCharacterSkin = resolveVideoCharacterStyle(beats);
  for (const b of beats) {
    if (b.symbolicOnly || b.characterSkin === "none") continue;
    if (
      b.sceneId === "sabr_masjid_brothers_salam" ||
      b.sceneId === "sabr_warm_room_nasiha" ||
      b.sceneId === "sabr_golden_deeds_spotlight"
    ) {
      continue;
    }
    b.characterSkin = unifiedCharacterSkin;
  }

  // Group consecutive beats with identical sceneId (& symbolicOnly flag) into continuous shots
  // so camera, lighting, and character choreography progress smoothly without beat-boundary pops.
  let shotIdx = -1;
  let shotAnchorIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    const prev = i > 0 ? beats[i - 1] : null;
    const sameShot =
      prev !== null &&
      prev.sceneId === beats[i].sceneId &&
      prev.symbolicOnly === beats[i].symbolicOnly;

    if (!sameShot) {
      shotIdx++;
      shotAnchorIdx = i;
    }

    const anchor = beats[shotAnchorIdx];
    beats[i].shotIndex = shotIdx;
    if (sameShot) {
      beats[i].camera = anchor.camera;
      beats[i].lightSource = { ...anchor.lightSource };
      beats[i].characterSkin = anchor.characterSkin;
      beats[i].actorChoreography = anchor.actorChoreography;
      beats[i].heroProp = anchor.heroProp;
      beats[i].palette = anchor.palette;
      beats[i].silhouetteX01 = anchor.silhouetteX01;
    }
  }

  // Backfill exact shotStartSec & shotEndSec across every beat belonging to the same shot
  let runStart = 0;
  while (runStart < beats.length) {
    let runEnd = runStart;
    while (runEnd + 1 < beats.length && beats[runEnd + 1].shotIndex === beats[runStart].shotIndex) {
      runEnd++;
    }
    const sStart = beats[runStart].startSec;
    const sEnd = beats[runEnd].endSec;
    const mergedCues: NoorVisualCue[] = [];
    for (let k = runStart; k <= runEnd; k++) {
      if (beats[k].cues?.length) mergedCues.push(...beats[k].cues!);
    }
    for (let k = runStart; k <= runEnd; k++) {
      beats[k].shotStartSec = sStart;
      beats[k].shotEndSec = sEnd;
      beats[k].cues = mergedCues;
    }
    runStart = runEnd + 1;
  }

  return {
    version: "noor_cinema_9.0",
    masterGradeId,
    totalDurationSec: params.totalDurationSec,
    beats,
  };
}

/**
 * Optional ultra-light text-JSON semantic verifier (uses existing GEMINI_API_KEY at temperature 0.20,
 * $0.00 video/image cost) so even subtle metaphorical Bulgarian sentences pick the exact matching world.
 * Falls back instantaneously to `buildTikTokCinemaPlanDeterministic` when offline or in unit tests.
 */
export async function planTikTokCinemaStoryboard(params: {
  scenes: Array<{ index: number; startSec: number; endSec: number; spokenText: string }>;
  totalDurationSec: number;
  titleText?: string;
  masterPaletteId?: string;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  allowAiRefinement?: boolean;
}): Promise<TikTokCinemaPlan> {
  const basePlan = buildTikTokCinemaPlanDeterministic(params);
  const hasApiKey = Boolean(typeof process !== "undefined" && process.env?.GEMINI_API_KEY);
  if (!params.allowAiRefinement || !hasApiKey || basePlan.beats.length === 0) {
    return basePlan;
  }

  try {
    const clausesSummary = basePlan.beats
      .map((b) => `[${b.beatIndex}] "${b.spokenText}" (default: ${b.sceneId})`)
      .join("\n");
    const validIds = ALL_TIKTOK_CINEMA_SCENE_IDS.join(", ");
    const rawJson = await geminiChat(
      "gemini-3.8-flash",
      [
        {
          role: "system",
          content: `Ти си визуален режисьор на Noor Cinema 8.0 (Sabr Stories × SafiDeen) за ислямски TikTok видеа. За всяко изречение избери НАЙ-ТОЧНАТА буквална сцена от 36-те налични свята, така че фонът, светлината и действието на героя да отговарят 1:1 на изговорените думи (напр. дъжд -> scene_rain_storm_mercy, книга/Коран -> scene_reading_book_sanctuary, битка/щит -> scene_epic_halal_battle, изтриване на грехове -> safi_spiral_erase_sins, кълнене/език/гийба -> safi_cracking_speech_bubble, дела в гроба -> safi_seven_orbs_grave_light, прекъсване на цикъл на грях -> safi_breaking_gold_chain_ring, стъпки към грях -> safi_warning_steps_beam, нощна дуа на килимче -> sabr_moonlight_prayer_dua, двама братя салям в джамията -> sabr_masjid_brothers_salam, молеше се и постеше -> sabr_golden_deeds_spotlight, кола в дъжда -> sabr_rainy_road_safar_car, майка/свещ -> sabr_melting_candle_sacrifice). Валидни sceneId: ${validIds}. Върни САМО JSON: {"picks":[{"beatIndex":0,"sceneId":"..."}]}`,
        },
        {
          role: "user",
          content: `Заглавие: ${params.titleText || ""}\nИзречения:\n${clausesSummary}`,
        },
      ],
      true,
      false,
      { temperature: 0.2 },
    );
    const parsed = JSON.parse(rawJson);
    if (Array.isArray(parsed?.picks)) {
      const overrides = new Map<number, TikTokCinemaSceneId>();
      for (const item of parsed.picks) {
        const idx = Number(item?.beatIndex);
        const sid = String(item?.sceneId || "") as TikTokCinemaSceneId;
        if (Number.isInteger(idx) && SCENE_CATALOG[sid]) {
          overrides.set(idx, sid);
        }
      }
      if (overrides.size > 0) {
        return buildTikTokCinemaPlanDeterministic({ ...params, aiSceneOverrides: overrides });
      }
    }
  } catch {
    // Non-fatal: deterministic morphological matcher already covers all 24 worlds cleanly
  }
  return basePlan;
}
