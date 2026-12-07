/**
 * KIDS-CINEMA PRESETS & BULGARIAN LABELS — 100% browser-safe pure TypeScript module.
 *
 * ZERO Node / server imports so both React client components (KidsCinemaStoryboardPanel,
 * KidsCinemaLivePreviewCanvas) and server modules (scene-art-director, kids-cinema-pipeline,
 * shot-plates.functions) can safely share labels, Sabr & SafiDeen presets, and scene-aware
 * atmosphere / foreground derivation helpers.
 */
import type {
  KidsCinemaAtmosphereKind,
  KidsCinemaCameraMove,
  KidsCinemaEnvironment,
  KidsCinemaForegroundKind,
  KidsCinemaLightingRecipe,
  KidsCinemaShotControls,
  KidsCinemaShotSpec,
  KidsCinemaStyleMode,
  KidsCinemaTimeOfDay,
  KidsCinemaTransition,
  KidsCinemaWeather,
} from "./kids-cinema-types";

// ---------------------------------------------------------------------------
// Complete Bulgarian UI Labels
// ---------------------------------------------------------------------------

export const KIDS_STYLE_LABELS_BG: Record<KidsCinemaStyleMode, string> = {
  painterly_ghibli: "Рисуван акварел (Ghibli × Cartoon Saloon)",
  storybook_cartoon_saloon: "Приказна книжка (акварел & гирих)",
  stylized_3d_pixar: "Стилизирано 3D кино (Pixar)",
  flat_vector_safideen: "Плосък вектор (SafiDeen Класик)",
  sabr_3d_diorama: "Sabr 3D Топла Диорама",
  safideen_velvet_gold: "SafiDeen Кадифе & Шампанско Злато",
};

export const KIDS_ENV_LABELS_BG: Record<KidsCinemaEnvironment, string> = {
  desert_dunes: "Пустинни дюни и самотна шатра",
  old_town: "Старинна Медина с глинени къщи",
  masjid_exterior: "Джамия с куполи и тих двор",
  masjid_interior: "Молитвена зала с михраб и кандила",
  oasis: "Пустинен оазис с палми и огледална вода",
  mountain_valley: "Планинска долина с мъглива пътека",
  souq_market: "Тих традиционен пазар (сук) с фенери",
  home_interior: "Уютен дом с постлано килимче и книга",
  garden_paradise: "Светлинна райска градина с реки (символично)",
  akhirah_plain: "Безкрайна равнина под драматично небе",
  sea_shore: "Спокоен морски бряг с отражения",
  night_sky_open: "Открит хълм под Млечния път",
  path_to_gate: "Озарена пътека към висока арка от светлина",
  library_study: "Старинна библиотека на учен със свитъци",
  lantern_alley_ramadan: "Рамазанска уличка с висящи фенери",
  rain_courtyard_fountain: "Дъждовен двор с мраморен шадраван",
  olive_grove_dawn: "Маслинова горичка при пурпурен изгрев",
  palm_grove_harvest: "Палмова градина със златни фурми",
  snowy_mountain_masjid: "Заснежена планинска джамия с топъл прозорец",
  river_valley_waterwheel: "Речна долина с дървено водно колело",
  night_sea_ship_deck: "Палуба на дървен кораб под звездно море",
  minaret_rooftops_fajr: "Покриви и минарета в утринен фаджр",
  starlit_caravan_trail: "Звездна пътека сред скални каньони",
  ancient_ruins_lesson: "Древни каменни колони (поука от миналото)",
  cave_mouth_mountain_night: "Планинска пещера с гледка към нощното небе",
  wudu_courtyard_marble: "Мраморен двор за абдест с бистра вода",
  desert_well_oasis_night: "Каменен кладенец в нощен оазис",
  flower_meadow_spring: "Пролетна цветна поляна под меки облаци",
  autumn_orchard: "Есенна овощна градина със златни листа",
  misty_bamboo_bridge_path: "Мъглив дървен мост над тих поток",
  observatory_dome_stars: "Старинна обсерватория с астролабия и звезди",
  scroll_and_ink_desk: "Дървено писалище с мастилница и затворена книга",
  sabr_moonlit_prayer_room: "Sabr: Лунна стая за молитва с прозорец",
  sabr_emerald_masjid_door: "Sabr: Изумрудена порта на джамия с фенери",
  sabr_rainy_highway_safar: "Sabr: Нощен дъждовен път на пътника (сафар)",
  sabr_candle_sapling_hope: "Sabr: Младо стръкче и топъл светилник на надеждата",
  sabr_chasm_bridge_of_light: "Sabr: Мост от светлина над дълбока пропаст",
  sabr_mushaf_lectern_noor: "Sabr: Дървена поставка (рехал) със сияние нур",
  safideen_velvet_minaret_skyline: "SafiDeen: Кадифен силует на минарета и полумесец",
  safideen_champagne_spotlight_arch: "SafiDeen: Златна арка под небесен прожектор",
  safideen_seven_orbs_sanctuary: "SafiDeen: Светилище със седем сияйни сфери",
  safideen_starburst_desert_horizon: "SafiDeen: Звезден лъч над кадифен хоризонт",
  terraced_mountain_village_dusk: "Терасовидно планинско селце по здрач",
  andalusian_arch_garden_pool: "Андалуска градина с арки и огледален басейн",
};

export const KIDS_TIME_LABELS_BG: Record<KidsCinemaTimeOfDay, string> = {
  fajr: "Фаджр (предзори)",
  morning: "Сутрин (мека светлина)",
  noon: "Обед (ясно небе)",
  golden_hour: "Златен час (топъл залез)",
  maghrib: "Магриб (пурпурен здрач)",
  night: "Нощ (полумесец и звезди)",
  tahajjud: "Тахаджуд (последна третина на нощта)",
};

export const KIDS_WEATHER_LABELS_BG: Record<KidsCinemaWeather, string> = {
  clear: "Ясно и спокойно",
  mist: "Мека утринна мъгла",
  light_rain: "Благословен тих дъжд",
  storm: "Драматични облаци с пробив светлина",
  dust: "Топъл пустинен прашец",
  snow_light: "Тиха снежна покривка",
  clouds_parting: "Разтварящи се облаци с лъч",
  glow_motes: "Сияйни златни прашинки (нур)",
  falling_leaves: "Падащи есенни листа",
  petals: "Носещи се цветни венчелистчета",
  sand_veil: "Фина пясъчна омара",
  drizzle_mist: "Дъждовна роса и мъгла",
};

export const KIDS_CAMERA_LABELS_BG: Record<KidsCinemaCameraMove, string> = {
  push_in: "Плавно приближаване (Push In)",
  pull_out: "Плавно отдалечаване (Pull Out)",
  pan_left: "Панорама наляво",
  pan_right: "Панорама надясно",
  tilt_down_reveal: "Разкриване от небето надолу",
  tilt_up: "Издигане към небето",
  static_breathe: "Спокойно дишане на кадъра",
  dolly_parallax_left: "2.5D Паралакс плъзгане наляво",
  dolly_parallax_right: "2.5D Паралакс плъзгане надясно",
  crane_up_reveal: "Кран нагоре с разкриване на хоризонта",
  crane_down_settle: "Кран надолу към детайла",
  orbit_drift: "Мека орбитална дъга (3D обем)",
  rack_focus_pull: "Префокусиране в дълбочина",
  dutch_drift_soft: "Кинематографичен плавен наклон",
};

export const KIDS_TRANSITION_LABELS_BG: Record<KidsCinemaTransition, string> = {
  dissolve: "Плавно преливане (Dissolve)",
  light_flash: "Проблясък от светлина (Noor Flash)",
  fade_black: "Потъмняване през кадифено черно",
  match_moon: "Преход през луната / небето",
  parallax_wipe: "Дълбочинен паралакс преход",
  lantern_iris: "Топъл кръг от фенер (Lantern Iris)",
  page_turn: "Разгръщане на приказна страница",
  ink_bloom: "Акварелно разцъфване",
  light_leak_sweep: "Златен светлинен воал (Light Leak)",
};

export const KIDS_LIGHTING_LABELS_BG: Record<KidsCinemaLightingRecipe, string> = {
  divine_beam: "Небесен вертикален лъч светлина",
  lantern_glow: "Топло сияние от висящи фенери",
  moonlight_split: "Сребърна лунна светлина и топли прозорци",
  golden_hour_sun: "Ниско златно слънце с меки сенки",
  god_rays_arches: "Диагонални лъчи през арки и решетки",
  noor_orb: "Нежна плаваща сфера от светлина (нур)",
  overcast_soft: "Мека дифузна облачна светлина",
  safideen_champagne_cone: "SafiDeen: Конус от шампанско злато",
  sabr_warm_window: "Sabr: Обемен топъл лъч от прозорец",
};

export const KIDS_ATMOSPHERE_LABELS_BG: Record<KidsCinemaAtmosphereKind, string> = {
  glow_motes: "Сияйни частици нур",
  dust_motes: "Прашинки в светлинния лъч",
  stars_twinkle: "Трепкащи звезди",
  shooting_star: "Падаща звезда",
  lantern_flicker: "Трептене на фенери",
  water_shimmer: "Водни отблясъци",
  rain: "Дъждовни капки",
  snow: "Снежинки",
  leaves: "Есенни листа",
  petals: "Пролетни венчелистчета",
  god_rays: "Слънчеви / небесни лъчи",
  heat_haze: "Топла мараня",
  clouds_drift: "Плаващи облаци",
  fog_roll: "Дълбочинна мъгла",
  candle_breath: "Дишащ пламък на светилник",
  aurora_soft: "Нежно небесно сияние",
};

export const KIDS_FOREGROUND_LABELS_BG: Record<KidsCinemaForegroundKind, string> = {
  none: "Без преден елемент",
  palm_fronds: "Палмови клонки по краищата",
  arch_frame: "Ислямска островърха арка",
  lantern_string: "Гирлянд от рамазански фенери",
  reeds: "Крайбрежни тръстики",
  rocks: "Скален силует в близък план",
  window_frame: "Дървена рамка на прозорец",
  olive_branches: "Маслинови клонки",
  curtain_drape: "Мека завеса край прозорец",
  ship_rope: "Корабни въжета и борд",
  flower_bed: "Цветни стръкчета в ниското",
  bookshelf_edge: "Рафт с книги в близък план",
};

// ---------------------------------------------------------------------------
// Curated Sabr × SafiDeen × Ghibli Visual Presets
// ---------------------------------------------------------------------------

export interface KidsCinemaVisualPreset {
  id: string;
  labelBg: string;
  subtitleBg: string;
  recommendedStyle?: KidsCinemaStyleMode;
  controls: KidsCinemaShotControls;
  atmosphere?: KidsCinemaAtmosphereKind[];
  lighting?: KidsCinemaLightingRecipe;
}

export const KIDS_VISUAL_PRESETS: readonly KidsCinemaVisualPreset[] = [
  {
    id: "sabr_warm_diorama",
    labelBg: "Sabr 3D Топла Диорама",
    subtitleBg: "Уютен 3D обем, кехлибарен прозорец, дълбок паралакс и плаващи частици",
    recommendedStyle: "sabr_3d_diorama",
    lighting: "sabr_warm_window",
    atmosphere: ["glow_motes", "dust_motes", "candle_breath"],
    controls: {
      parallaxDepth: 1.45,
      cameraIntensity: 1.15,
      cameraSpeed: 0.9,
      atmosphereDensity: 1.3,
      lightIntensity: 1.35,
      fogAmount: 0.38,
      grain: 0.18,
      vignette: 0.48,
      warmth: 0.42,
      saturation: 1.12,
      focusX01: 0.48,
      focusY01: 0.54,
    },
  },
  {
    id: "safideen_velvet_champagne",
    labelBg: "SafiDeen Кадифе & Шампанско Злато",
    subtitleBg: "Дълбоко нощно индиго, златни силуети, небесен конус и звезден прах",
    recommendedStyle: "safideen_velvet_gold",
    lighting: "safideen_champagne_cone",
    atmosphere: ["glow_motes", "stars_twinkle", "god_rays"],
    controls: {
      parallaxDepth: 1.35,
      cameraIntensity: 1.05,
      cameraSpeed: 0.85,
      atmosphereDensity: 1.25,
      lightIntensity: 1.5,
      fogAmount: 0.28,
      grain: 0.22,
      vignette: 0.58,
      warmth: 0.18,
      saturation: 1.05,
      focusX01: 0.5,
      focusY01: 0.48,
    },
  },
  {
    id: "sabr_rainy_reflection",
    labelBg: "Sabr Дъждовен Размисъл",
    subtitleBg: "Благословен нощен дъжд, мокри отражения, топли фенери и мека мъгла",
    recommendedStyle: "sabr_3d_diorama",
    lighting: "lantern_glow",
    atmosphere: ["rain", "fog_roll", "lantern_flicker"],
    controls: {
      parallaxDepth: 1.4,
      cameraIntensity: 1.0,
      cameraSpeed: 0.8,
      atmosphereDensity: 1.4,
      lightIntensity: 1.2,
      fogAmount: 0.52,
      grain: 0.24,
      vignette: 0.5,
      warmth: -0.12,
      saturation: 0.96,
      focusX01: 0.5,
      focusY01: 0.58,
    },
  },
  {
    id: "safideen_celestial_night",
    labelBg: "SafiDeen Небесна Тишина",
    subtitleBg: "Кристални звезди, падаща звезда, хладна луна и минималистична дълбочина",
    recommendedStyle: "flat_vector_safideen",
    lighting: "moonlight_split",
    atmosphere: ["stars_twinkle", "shooting_star", "aurora_soft"],
    controls: {
      parallaxDepth: 1.25,
      cameraIntensity: 0.95,
      cameraSpeed: 0.78,
      atmosphereDensity: 1.15,
      lightIntensity: 1.28,
      fogAmount: 0.24,
      grain: 0.16,
      vignette: 0.52,
      warmth: -0.28,
      saturation: 1.02,
      focusX01: 0.5,
      focusY01: 0.44,
    },
  },
  {
    id: "ghibli_lush_parallax",
    labelBg: "Ghibli Живописен Паралакс",
    subtitleBg: "Богата акварелна перспектива, плаващи облаци, венчелистчета и слънчеви лъчи",
    recommendedStyle: "painterly_ghibli",
    lighting: "golden_hour_sun",
    atmosphere: ["clouds_drift", "petals", "god_rays"],
    controls: {
      parallaxDepth: 1.55,
      cameraIntensity: 1.2,
      cameraSpeed: 1.0,
      atmosphereDensity: 1.2,
      lightIntensity: 1.18,
      fogAmount: 0.34,
      grain: 0.26,
      vignette: 0.34,
      warmth: 0.26,
      saturation: 1.18,
      focusX01: 0.46,
      focusY01: 0.52,
    },
  },
  {
    id: "cartoon_saloon_storybook",
    labelBg: "Cartoon Saloon Приказна Книга",
    subtitleBg: "Хартиена текстура, ислямска геометрия, топло злато и ръчно рисуван чар",
    recommendedStyle: "storybook_cartoon_saloon",
    lighting: "god_rays_arches",
    atmosphere: ["dust_motes", "glow_motes", "lantern_flicker"],
    controls: {
      parallaxDepth: 1.2,
      cameraIntensity: 0.95,
      cameraSpeed: 0.88,
      atmosphereDensity: 1.1,
      lightIntensity: 1.15,
      fogAmount: 0.3,
      grain: 0.38,
      vignette: 0.44,
      warmth: 0.32,
      saturation: 1.08,
      focusX01: 0.5,
      focusY01: 0.5,
    },
  },
  {
    id: "tahajjud_deep_noor",
    labelBg: "Тахаджуд Дълбок Нур",
    subtitleBg: "Последна третина на нощта, вертикален лъч светлина и тихо дишане",
    recommendedStyle: "safideen_velvet_gold",
    lighting: "divine_beam",
    atmosphere: ["glow_motes", "stars_twinkle", "candle_breath"],
    controls: {
      parallaxDepth: 1.3,
      cameraIntensity: 0.85,
      cameraSpeed: 0.72,
      atmosphereDensity: 1.35,
      lightIntensity: 1.45,
      fogAmount: 0.36,
      grain: 0.22,
      vignette: 0.62,
      warmth: 0.08,
      saturation: 0.98,
      focusX01: 0.5,
      focusY01: 0.5,
    },
  },
  {
    id: "fajr_misty_horizon",
    labelBg: "Фаджр Утринна Мъгла",
    subtitleBg: "Нежно синьо-прасковено небе, утринна омара и първи лъчи над минаретата",
    recommendedStyle: "painterly_ghibli",
    lighting: "overcast_soft",
    atmosphere: ["fog_roll", "clouds_drift", "glow_motes"],
    controls: {
      parallaxDepth: 1.38,
      cameraIntensity: 1.05,
      cameraSpeed: 0.85,
      atmosphereDensity: 1.18,
      lightIntensity: 1.1,
      fogAmount: 0.58,
      grain: 0.2,
      vignette: 0.36,
      warmth: -0.08,
      saturation: 1.04,
      focusX01: 0.52,
      focusY01: 0.48,
    },
  },
  {
    id: "andalusian_emerald_serenity",
    labelBg: "Андалуски Изумруд & Вода",
    subtitleBg: "Мраморни арки, водни отблясъци, лъчи през решетки и спокойна градина",
    recommendedStyle: "stylized_3d_pixar",
    lighting: "god_rays_arches",
    atmosphere: ["water_shimmer", "god_rays", "petals"],
    controls: {
      parallaxDepth: 1.42,
      cameraIntensity: 1.1,
      cameraSpeed: 0.92,
      atmosphereDensity: 1.22,
      lightIntensity: 1.25,
      fogAmount: 0.26,
      grain: 0.16,
      vignette: 0.38,
      warmth: 0.16,
      saturation: 1.16,
      focusX01: 0.5,
      focusY01: 0.56,
    },
  },
];

// ---------------------------------------------------------------------------
// Scene-Aware Pure Helpers (Client + Server Safe)
// ---------------------------------------------------------------------------

/**
 * Derives 2-3 rich live atmosphere layers tailored to the shot's environment,
 * time of day, weather, and lighting recipe.
 */
export function deriveDefaultAtmosphere(
  spec: Pick<KidsCinemaShotSpec, "environment" | "timeOfDay" | "weather" | "lighting">,
): KidsCinemaAtmosphereKind[] {
  const out: KidsCinemaAtmosphereKind[] = [];
  const push = (k: KidsCinemaAtmosphereKind) => {
    if (!out.includes(k)) out.push(k);
  };

  // 1. Weather-driven primary layer
  switch (spec.weather) {
    case "light_rain":
    case "drizzle_mist":
      push("rain");
      if (spec.weather === "drizzle_mist") push("fog_roll");
      break;
    case "storm":
      push("clouds_drift");
      push("fog_roll");
      break;
    case "snow_light":
      push("snow");
      break;
    case "mist":
      push("fog_roll");
      break;
    case "dust":
    case "sand_veil":
      push("dust_motes");
      if (spec.weather === "sand_veil") push("heat_haze");
      break;
    case "falling_leaves":
      push("leaves");
      break;
    case "petals":
      push("petals");
      break;
    case "glow_motes":
      push("glow_motes");
      break;
    case "clouds_parting":
      push("clouds_drift");
      push("god_rays");
      break;
    default:
      break;
  }

  // 2. Environment-specific signature layers
  const env = spec.environment;
  if (
    env === "sea_shore" ||
    env === "oasis" ||
    env === "rain_courtyard_fountain" ||
    env === "river_valley_waterwheel" ||
    env === "night_sea_ship_deck" ||
    env === "wudu_courtyard_marble" ||
    env === "desert_well_oasis_night" ||
    env === "andalusian_arch_garden_pool"
  ) {
    push("water_shimmer");
  }
  if (
    env === "lantern_alley_ramadan" ||
    env === "souq_market" ||
    env === "sabr_emerald_masjid_door" ||
    env === "old_town"
  ) {
    push("lantern_flicker");
  }
  if (
    env === "sabr_candle_sapling_hope" ||
    env === "sabr_mushaf_lectern_noor" ||
    env === "scroll_and_ink_desk" ||
    env === "library_study" ||
    env === "home_interior"
  ) {
    push("candle_breath");
  }
  if (
    env === "safideen_velvet_minaret_skyline" ||
    env === "safideen_champagne_spotlight_arch" ||
    env === "safideen_seven_orbs_sanctuary" ||
    env === "safideen_starburst_desert_horizon"
  ) {
    push("glow_motes");
  }
  if (env === "flower_meadow_spring" || env === "garden_paradise") {
    push("petals");
  }
  if (env === "autumn_orchard") {
    push("leaves");
  }
  if (env === "snowy_mountain_masjid") {
    push("snow");
  }
  if (env === "sabr_rainy_highway_safar") {
    push("rain");
  }

  // 3. Lighting & Time-of-Day layers
  if (
    spec.lighting === "divine_beam" ||
    spec.lighting === "god_rays_arches" ||
    spec.lighting === "safideen_champagne_cone" ||
    spec.lighting === "sabr_warm_window"
  ) {
    push("god_rays");
    push("dust_motes");
  } else if (spec.lighting === "lantern_glow") {
    push("lantern_flicker");
  } else if (spec.lighting === "noor_orb") {
    push("glow_motes");
  }

  const isIndoor =
    env === "masjid_interior" ||
    env === "home_interior" ||
    env === "library_study" ||
    env === "scroll_and_ink_desk" ||
    env === "sabr_moonlit_prayer_room" ||
    env === "sabr_mushaf_lectern_noor";

  if (!isIndoor && (spec.timeOfDay === "night" || spec.timeOfDay === "tahajjud")) {
    push("stars_twinkle");
    if (
      env === "night_sky_open" ||
      env === "observatory_dome_stars" ||
      env === "starlit_caravan_trail" ||
      env === "safideen_starburst_desert_horizon"
    ) {
      push("shooting_star");
    }
  } else if (!isIndoor && spec.timeOfDay === "fajr") {
    push("fog_roll");
  } else if (!isIndoor && spec.timeOfDay === "noon" && env === "desert_dunes") {
    push("heat_haze");
  }

  // Ensure 2-3 rich layers
  if (out.length < 2) push("glow_motes");
  if (out.length < 2) push("dust_motes");
  return out.slice(0, 3);
}

const ENV_FOREGROUND_CANDIDATES: Record<KidsCinemaEnvironment, KidsCinemaForegroundKind[]> = {
  desert_dunes: ["rocks", "palm_fronds", "none"],
  old_town: ["arch_frame", "lantern_string", "window_frame"],
  masjid_exterior: ["arch_frame", "palm_fronds", "lantern_string"],
  masjid_interior: ["arch_frame", "curtain_drape", "lantern_string"],
  oasis: ["palm_fronds", "reeds", "rocks"],
  mountain_valley: ["rocks", "olive_branches", "flower_bed"],
  souq_market: ["lantern_string", "arch_frame", "curtain_drape"],
  home_interior: ["window_frame", "curtain_drape", "bookshelf_edge"],
  garden_paradise: ["flower_bed", "arch_frame", "olive_branches"],
  akhirah_plain: ["rocks", "none"],
  sea_shore: ["rocks", "reeds", "none"],
  night_sky_open: ["olive_branches", "rocks", "none"],
  path_to_gate: ["arch_frame", "flower_bed", "lantern_string"],
  library_study: ["bookshelf_edge", "window_frame", "curtain_drape"],
  lantern_alley_ramadan: ["lantern_string", "arch_frame", "window_frame"],
  rain_courtyard_fountain: ["arch_frame", "olive_branches", "lantern_string"],
  olive_grove_dawn: ["olive_branches", "rocks", "flower_bed"],
  palm_grove_harvest: ["palm_fronds", "reeds", "rocks"],
  snowy_mountain_masjid: ["rocks", "arch_frame", "window_frame"],
  river_valley_waterwheel: ["reeds", "olive_branches", "rocks"],
  night_sea_ship_deck: ["ship_rope", "lantern_string"],
  minaret_rooftops_fajr: ["arch_frame", "lantern_string", "window_frame"],
  starlit_caravan_trail: ["rocks", "palm_fronds", "none"],
  ancient_ruins_lesson: ["arch_frame", "rocks", "olive_branches"],
  cave_mouth_mountain_night: ["rocks", "none"],
  wudu_courtyard_marble: ["arch_frame", "olive_branches", "lantern_string"],
  desert_well_oasis_night: ["palm_fronds", "rocks", "lantern_string"],
  flower_meadow_spring: ["flower_bed", "olive_branches", "reeds"],
  autumn_orchard: ["olive_branches", "rocks", "flower_bed"],
  misty_bamboo_bridge_path: ["reeds", "rocks", "olive_branches"],
  observatory_dome_stars: ["arch_frame", "bookshelf_edge", "window_frame"],
  scroll_and_ink_desk: ["bookshelf_edge", "window_frame", "curtain_drape"],
  sabr_moonlit_prayer_room: ["window_frame", "curtain_drape", "arch_frame"],
  sabr_emerald_masjid_door: ["arch_frame", "lantern_string", "olive_branches"],
  sabr_rainy_highway_safar: ["rocks", "reeds", "window_frame"],
  sabr_candle_sapling_hope: ["flower_bed", "rocks", "window_frame"],
  sabr_chasm_bridge_of_light: ["rocks", "arch_frame", "none"],
  sabr_mushaf_lectern_noor: ["arch_frame", "bookshelf_edge", "curtain_drape"],
  safideen_velvet_minaret_skyline: ["arch_frame", "palm_fronds", "lantern_string"],
  safideen_champagne_spotlight_arch: ["arch_frame", "curtain_drape", "lantern_string"],
  safideen_seven_orbs_sanctuary: ["arch_frame", "rocks", "flower_bed"],
  safideen_starburst_desert_horizon: ["rocks", "palm_fronds", "arch_frame"],
  terraced_mountain_village_dusk: ["olive_branches", "rocks", "lantern_string"],
  andalusian_arch_garden_pool: ["arch_frame", "flower_bed", "olive_branches"],
};

/**
 * Deterministically picks a nearest-depth framing element matching the scene and shot type.
 */
export function deriveDefaultForeground(
  spec: Pick<KidsCinemaShotSpec, "environment" | "shotType">,
  seed = 0,
): KidsCinemaForegroundKind {
  const candidates = ENV_FOREGROUND_CANDIDATES[spec.environment] || ["arch_frame", "none"];
  // Detail shots prefer cleaner or softer framing so the hero still-life isn't occluded
  if (spec.shotType === "detail") {
    const nonBlocking = candidates.filter(
      (c) => c === "bookshelf_edge" || c === "window_frame" || c === "curtain_drape" || c === "flower_bed" || c === "none",
    );
    if (nonBlocking.length > 0) {
      const idx = Math.abs(Math.trunc(seed)) % nonBlocking.length;
      return nonBlocking[idx];
    }
  }
  const clean = candidates.filter((c) => c !== "none");
  const pool = clean.length > 0 ? clean : candidates;
  const idx = Math.abs(Math.trunc(seed)) % pool.length;
  return pool[idx];
}
