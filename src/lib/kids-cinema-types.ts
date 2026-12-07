/**
 * KIDS-CINEMA ENGINE — shared types.
 *
 * Every shot of a video gets a unique, topic-driven background "plate" (AI-painted or
 * procedurally composed) that is animated live at render time (camera + atmosphere layers).
 * Style references: Ghibli × Cartoon Saloon painterly mattes, SafiDeen flat-vector nights,
 * Sabr-Story-like stylized 3D dioramas — always 100% people-free / face-free.
 */

export type KidsCinemaStyleMode =
  | "painterly_ghibli"
  | "storybook_cartoon_saloon"
  | "stylized_3d_pixar"
  | "flat_vector_safideen"
  | "sabr_3d_diorama"
  | "safideen_velvet_gold";

export const ALL_KIDS_CINEMA_STYLE_MODES: KidsCinemaStyleMode[] = [
  "painterly_ghibli",
  "storybook_cartoon_saloon",
  "stylized_3d_pixar",
  "flat_vector_safideen",
  "sabr_3d_diorama",
  "safideen_velvet_gold",
];

export type KidsCinemaCharacterMode = "none" | "faceless_silhouettes" | "shaykh_3d_halal";

export type KidsCinemaEnvironment =
  | "desert_dunes"
  | "old_town"
  | "masjid_exterior"
  | "masjid_interior"
  | "oasis"
  | "mountain_valley"
  | "souq_market"
  | "home_interior"
  | "garden_paradise"
  | "akhirah_plain"
  | "sea_shore"
  | "night_sky_open"
  | "path_to_gate"
  | "library_study"
  // ── v2 cinematic environments (kids-cinema background upgrade) ──
  | "lantern_alley_ramadan"
  | "rain_courtyard_fountain"
  | "olive_grove_dawn"
  | "palm_grove_harvest"
  | "snowy_mountain_masjid"
  | "river_valley_waterwheel"
  | "night_sea_ship_deck"
  | "minaret_rooftops_fajr"
  | "starlit_caravan_trail"
  | "ancient_ruins_lesson"
  | "cave_mouth_mountain_night"
  | "wudu_courtyard_marble"
  | "desert_well_oasis_night"
  | "flower_meadow_spring"
  | "autumn_orchard"
  | "misty_bamboo_bridge_path"
  | "observatory_dome_stars"
  | "scroll_and_ink_desk"
  // ── v3 Sabr & SafiDeen cinematic environments ──
  | "sabr_moonlit_prayer_room"
  | "sabr_emerald_masjid_door"
  | "sabr_rainy_highway_safar"
  | "sabr_candle_sapling_hope"
  | "sabr_chasm_bridge_of_light"
  | "sabr_mushaf_lectern_noor"
  | "safideen_velvet_minaret_skyline"
  | "safideen_champagne_spotlight_arch"
  | "safideen_seven_orbs_sanctuary"
  | "safideen_starburst_desert_horizon"
  | "terraced_mountain_village_dusk"
  | "andalusian_arch_garden_pool";

export const ALL_KIDS_CINEMA_ENVIRONMENTS: KidsCinemaEnvironment[] = [
  "desert_dunes",
  "old_town",
  "masjid_exterior",
  "masjid_interior",
  "oasis",
  "mountain_valley",
  "souq_market",
  "home_interior",
  "garden_paradise",
  "akhirah_plain",
  "sea_shore",
  "night_sky_open",
  "path_to_gate",
  "library_study",
  "lantern_alley_ramadan",
  "rain_courtyard_fountain",
  "olive_grove_dawn",
  "palm_grove_harvest",
  "snowy_mountain_masjid",
  "river_valley_waterwheel",
  "night_sea_ship_deck",
  "minaret_rooftops_fajr",
  "starlit_caravan_trail",
  "ancient_ruins_lesson",
  "cave_mouth_mountain_night",
  "wudu_courtyard_marble",
  "desert_well_oasis_night",
  "flower_meadow_spring",
  "autumn_orchard",
  "misty_bamboo_bridge_path",
  "observatory_dome_stars",
  "scroll_and_ink_desk",
  "sabr_moonlit_prayer_room",
  "sabr_emerald_masjid_door",
  "sabr_rainy_highway_safar",
  "sabr_candle_sapling_hope",
  "sabr_chasm_bridge_of_light",
  "sabr_mushaf_lectern_noor",
  "safideen_velvet_minaret_skyline",
  "safideen_champagne_spotlight_arch",
  "safideen_seven_orbs_sanctuary",
  "safideen_starburst_desert_horizon",
  "terraced_mountain_village_dusk",
  "andalusian_arch_garden_pool",
];

/** The original 14 environments (pre-v2) — handy for fallbacks in older code paths. */
export const LEGACY_KIDS_CINEMA_ENVIRONMENTS: KidsCinemaEnvironment[] = ALL_KIDS_CINEMA_ENVIRONMENTS.slice(0, 14);

export type KidsCinemaTimeOfDay =
  "fajr" | "morning" | "noon" | "golden_hour" | "maghrib" | "night" | "tahajjud";
export const ALL_KIDS_CINEMA_TIMES_OF_DAY: KidsCinemaTimeOfDay[] = [
  "fajr", "morning", "noon", "golden_hour", "maghrib", "night", "tahajjud",
];
export type KidsCinemaWeather =
  | "clear" | "mist" | "light_rain" | "storm" | "dust" | "snow_light" | "clouds_parting"
  | "glow_motes" | "falling_leaves" | "petals" | "sand_veil" | "drizzle_mist";
export const ALL_KIDS_CINEMA_WEATHERS: KidsCinemaWeather[] = [
  "clear", "mist", "light_rain", "storm", "dust", "snow_light", "clouds_parting",
  "glow_motes", "falling_leaves", "petals", "sand_veil", "drizzle_mist",
];
export type KidsCinemaShotType = "establishing" | "medium" | "detail";
export type KidsCinemaCameraMove =
  | "push_in"
  | "pull_out"
  | "pan_left"
  | "pan_right"
  | "tilt_down_reveal"
  | "tilt_up"
  | "static_breathe"
  | "dolly_parallax_left"
  | "dolly_parallax_right"
  | "crane_up_reveal"
  | "crane_down_settle"
  | "orbit_drift"
  | "rack_focus_pull"
  | "dutch_drift_soft";
export const ALL_KIDS_CINEMA_CAMERA_MOVES: KidsCinemaCameraMove[] = [
  "push_in", "pull_out", "pan_left", "pan_right", "tilt_down_reveal", "tilt_up", "static_breathe",
  "dolly_parallax_left", "dolly_parallax_right", "crane_up_reveal", "crane_down_settle",
  "orbit_drift", "rack_focus_pull", "dutch_drift_soft",
];
export type KidsCinemaTransition =
  | "dissolve" | "light_flash" | "fade_black" | "match_moon"
  | "parallax_wipe" | "lantern_iris" | "page_turn" | "ink_bloom" | "light_leak_sweep";
export const ALL_KIDS_CINEMA_TRANSITIONS: KidsCinemaTransition[] = [
  "dissolve", "light_flash", "fade_black", "match_moon",
  "parallax_wipe", "lantern_iris", "page_turn", "ink_bloom", "light_leak_sweep",
];

/** Live (render-time) atmosphere layers drawn over/between plate depth layers. */
export type KidsCinemaAtmosphereKind =
  | "glow_motes" | "dust_motes" | "stars_twinkle" | "shooting_star" | "lantern_flicker"
  | "water_shimmer" | "rain" | "snow" | "leaves" | "petals" | "god_rays" | "heat_haze"
  | "clouds_drift" | "fog_roll" | "candle_breath" | "aurora_soft";
export const ALL_KIDS_CINEMA_ATMOSPHERE_KINDS: KidsCinemaAtmosphereKind[] = [
  "glow_motes", "dust_motes", "stars_twinkle", "shooting_star", "lantern_flicker",
  "water_shimmer", "rain", "snow", "leaves", "petals", "god_rays", "heat_haze",
  "clouds_drift", "fog_roll", "candle_breath", "aurora_soft",
];

/** Nearest-depth framing element (always people-free, animal-free). */
export type KidsCinemaForegroundKind =
  | "none" | "palm_fronds" | "arch_frame" | "lantern_string" | "reeds" | "rocks" | "window_frame"
  | "olive_branches" | "curtain_drape" | "ship_rope" | "flower_bed" | "bookshelf_edge";
export const ALL_KIDS_CINEMA_FOREGROUND_KINDS: KidsCinemaForegroundKind[] = [
  "none", "palm_fronds", "arch_frame", "lantern_string", "reeds", "rocks", "window_frame",
  "olive_branches", "curtain_drape", "ship_rope", "flower_bed", "bookshelf_edge",
];

/** Real-time per-shot visual controls (all optional on the shot; defaults applied by clampShotControls). */
export interface KidsCinemaShotControls {
  /** 0..2, default 1 — multiplier on layer parallax separation. */
  parallaxDepth: number;
  /** 0..2, default 1 — amplitude of the camera move. */
  cameraIntensity: number;
  /** 0.25..2, default 1 — speed of the camera move. */
  cameraSpeed: number;
  /** 0..2, default 1 — particle / atmosphere density. */
  atmosphereDensity: number;
  /** 0..2, default 1 — strength of light glows / god rays. */
  lightIntensity: number;
  /** 0..1, default 0.35. */
  fogAmount: number;
  /** 0..1, default 0.25. */
  grain: number;
  /** 0..1, default 0.4. */
  vignette: number;
  /** -1..1, default 0 (negative = cooler, positive = warmer). */
  warmth: number;
  /** 0..2, default 1. */
  saturation: number;
  /** 0..1, default 0.5 — camera focus / push target. */
  focusX01: number;
  /** 0..1, default 0.5. */
  focusY01: number;
}

export const DEFAULT_KIDS_SHOT_CONTROLS: Readonly<KidsCinemaShotControls> = Object.freeze({
  parallaxDepth: 1,
  cameraIntensity: 1,
  cameraSpeed: 1,
  atmosphereDensity: 1,
  lightIntensity: 1,
  fogAmount: 0.35,
  grain: 0.25,
  vignette: 0.4,
  warmth: 0,
  saturation: 1,
  focusX01: 0.5,
  focusY01: 0.5,
});

const SHOT_CONTROL_RANGES: Record<keyof KidsCinemaShotControls, [number, number]> = {
  parallaxDepth: [0, 2],
  cameraIntensity: [0, 2],
  cameraSpeed: [0.25, 2],
  atmosphereDensity: [0, 2],
  lightIntensity: [0, 2],
  fogAmount: [0, 1],
  grain: [0, 1],
  vignette: [0, 1],
  warmth: [-1, 1],
  saturation: [0, 2],
  focusX01: [0, 1],
  focusY01: [0, 1],
};

/** Min/max for each control (UI sliders + validation). */
export const KIDS_SHOT_CONTROL_RANGES: Readonly<Record<keyof KidsCinemaShotControls, readonly [number, number]>> =
  SHOT_CONTROL_RANGES;

/** Pure, NaN-safe: accepts anything, returns a complete, clamped controls object. */
export function clampShotControls(c: unknown): KidsCinemaShotControls {
  const src = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_KIDS_SHOT_CONTROLS } as KidsCinemaShotControls;
  for (const key of Object.keys(SHOT_CONTROL_RANGES) as Array<keyof KidsCinemaShotControls>) {
    const raw = src[key];
    const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isFinite(n)) continue;
    const [lo, hi] = SHOT_CONTROL_RANGES[key];
    out[key] = Math.min(hi, Math.max(lo, n));
  }
  return out;
}
export type KidsCinemaLightingRecipe =
  | "divine_beam"
  | "lantern_glow"
  | "moonlight_split"
  | "golden_hour_sun"
  | "god_rays_arches"
  | "noor_orb"
  | "overcast_soft"
  | "safideen_champagne_cone"
  | "sabr_warm_window";

export const ALL_KIDS_CINEMA_LIGHTING_RECIPES: KidsCinemaLightingRecipe[] = [
  "divine_beam",
  "lantern_glow",
  "moonlight_split",
  "golden_hour_sun",
  "god_rays_arches",
  "noor_orb",
  "overcast_soft",
  "safideen_champagne_cone",
  "sabr_warm_window",
];

export interface KidsCinemaPalette {
  skyTop: string;
  skyMid: string;
  horizon: string;
  far: string;
  mid: string;
  near: string;
  light: string;
  accent: string;
}

export interface KidsCinemaShotSpec {
  shotIndex: number;
  /** Inclusive word index range in the normalized script (whitespace tokens). */
  wordStart: number;
  wordEnd: number;
  /** The spoken text this shot illustrates. */
  text: string;
  environment: KidsCinemaEnvironment;
  timeOfDay: KidsCinemaTimeOfDay;
  weather: KidsCinemaWeather;
  shotType: KidsCinemaShotType;
  camera: KidsCinemaCameraMove;
  transitionIn: KidsCinemaTransition;
  lighting: KidsCinemaLightingRecipe;
  palette: KidsCinemaPalette;
  /** 3-6 concrete, depictable, people-free elements (English, for the image model). */
  keyElements: string[];
  /** Visual metaphor tying the image to the meaning (e.g. "empty lit path toward a glowing gate" = hope). */
  subjectAnchor: string;
  mood: string;
  /** Full English scene description written by the art director. */
  description: string;
  /** True when the text mentions prophets/angels/sahabah -> light/places/text only. */
  symbolicOnly: boolean;
  /** v2: real-time visual controls (missing = DEFAULT_KIDS_SHOT_CONTROLS). */
  controls?: KidsCinemaShotControls;
  /** v2: live atmosphere layers for this shot (missing = derived from weather/time). */
  atmosphere?: KidsCinemaAtmosphereKind[];
  /** v2: nearest-depth framing element. */
  foreground?: KidsCinemaForegroundKind;
  /** v2: compact unique scene fingerprint used for no-repeat (within + across videos). */
  variationKey?: string;
}

export interface KidsCinemaShotPlan {
  version: "kids_cinema_1";
  styleMode: KidsCinemaStyleMode;
  characterMode: KidsCinemaCharacterMode;
  /** Random per video (persisted so a re-render is reproducible). */
  seed: number;
  source: "ai_director" | "procedural_grammar";
  totalWords: number;
  shots: KidsCinemaShotSpec[];
}

export interface KidsCinemaLightPoint {
  x01: number;
  y01: number;
  r01: number;
  warm: boolean;
}

/** Layout of a plate, used by live layers (stars only in sky, glow on lamps, fog at horizon). */
export interface KidsCinemaPlateLayout {
  horizonY01: number;
  skyBottom01: number;
  lights: KidsCinemaLightPoint[];
  hasMoon: boolean;
  moon?: { x01: number; y01: number; r01: number };
  /** v2: horizontal depth bands (depth 0 = sky … 1 = nearest) for parallax + atmosphere placement. */
  depthBands?: Array<{ top01: number; bottom01: number; depth: number }>;
}

export type KidsCinemaPlateSource = "gemini_image" | "procedural" | "cache" | "locked";

export interface KidsCinemaPlateRecord {
  shotIndex: number;
  cacheKey: string;
  /** Absolute path of the 1188x2112 webp/png plate on disk. */
  filePath: string;
  source: KidsCinemaPlateSource;
  layout: KidsCinemaPlateLayout;
  promptUsed?: string;
  model?: string;
  fallbackReason?: string;
  pHash?: string;
  locked?: boolean;
  /** v2: transparent depth-layer PNGs (depth 0 = sky … 1 = nearest), same size as the plate. */
  layers?: Array<{ depth: number; filePath: string; cacheKey?: string }>;
}

export interface KidsCinemaTimedShot {
  spec: KidsCinemaShotSpec;
  plate: KidsCinemaPlateRecord;
  startSec: number;
  endSec: number;
}

/** Everything the frame renderer needs (images decoded by the renderer). */
export interface KidsCinemaRenderAssets {
  plan: KidsCinemaShotPlan;
  shots: KidsCinemaTimedShot[];
}

/** Plate oversize for camera moves (10% overscan of 1080x1920). */
export const KIDS_PLATE_W = 1188;
export const KIDS_PLATE_H = 2112;
