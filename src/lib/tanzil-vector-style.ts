import type { ComputedSkeleton, PoseRig, RealActionId } from "./real-action-animator";

/**
 * @tanzil_quran ("Tanzil | Quran Explained") FLAT-VECTOR 2D STORYBOOK ANIMATION ENGINE
 *
 * 100% Strict Salafi Halal Design:
 * - Faceless 2D flat-vector Muslim male characters: smooth blank skin head (ZERO eyes,
 *   ZERO nose, ZERO mouth, ZERO facial features), crisp white kufi/taqiyah cap, clean flat
 *   dark beard silhouette along lower chin, modest solid/pastel long thobe with crisp 2-tone
 *   flat shadow fold, 2-bone articulated sleeves (0 fingers), modest dark shoes.
 * - 8 signature layered flat-vector storybook worlds animated smoothly at 30fps.
 * - Kinetic visual storytelling HUD widgets: red/white "!!" conflict burst, animated gold
 *   coin stacks & vertical percentage meters, red/white striped doorway barrier arm,
 *   mechanical split-flap day counter, and bold 2-color all-caps hook headlines.
 */

export type TanzilWorldId =
  | "tanzil_sunset_city"
  | "tanzil_palm_courtyard"
  | "tanzil_desert_well"
  | "tanzil_layered_flames"
  | "tanzil_home_doorway"
  | "tanzil_teal_counter_room"
  | "tanzil_night_masjid"
  | "tanzil_boulder_cave";

export const ALL_TANZIL_WORLDS: TanzilWorldId[] = [
  "tanzil_sunset_city",
  "tanzil_palm_courtyard",
  "tanzil_desert_well",
  "tanzil_layered_flames",
  "tanzil_home_doorway",
  "tanzil_teal_counter_room",
  "tanzil_night_masjid",
  "tanzil_boulder_cave",
];

export type TanzilThobeVariant = "cream" | "sage_teal" | "warm_olive" | "soft_slate" | "warm_sand";

export interface TanzilThobePalette {
  main: string;
  shade: string;
  collar: string;
  trouser: string;
  skin: string;
  skinShade: string;
  beard: string;
  kufiMain: string;
  kufiShade: string;
  shoe: string;
}

export const TANZIL_THOBE_PALETTES: Record<TanzilThobeVariant, TanzilThobePalette> = {
  cream: {
    main: "#EFECE4",
    shade: "#DAD4C6",
    collar: "#C5BDA9",
    trouser: "#323744",
    skin: "#E2B68E",
    skinShade: "#D1A27A",
    beard: "#26201D",
    kufiMain: "#FAF8F3",
    kufiShade: "#E4DFD5",
    shoe: "#242833",
  },
  sage_teal: {
    main: "#52A395",
    shade: "#3F877B",
    collar: "#316D63",
    trouser: "#28363B",
    skin: "#D7A57E",
    skinShade: "#C5926B",
    beard: "#231E1B",
    kufiMain: "#FAF8F3",
    kufiShade: "#E2DDD3",
    shoe: "#222732",
  },
  warm_olive: {
    main: "#6F8862",
    shade: "#59704E",
    collar: "#46593D",
    trouser: "#2D342C",
    skin: "#E0B289",
    skinShade: "#CE9F76",
    beard: "#26201D",
    kufiMain: "#FAF8F3",
    kufiShade: "#E4DFD5",
    shoe: "#24272D",
  },
  soft_slate: {
    main: "#546B82",
    shade: "#41556A",
    collar: "#334456",
    trouser: "#232B36",
    skin: "#DBAC84",
    skinShade: "#C89971",
    beard: "#221D1A",
    kufiMain: "#FAF8F3",
    kufiShade: "#E2DDD3",
    shoe: "#1F242E",
  },
  warm_sand: {
    main: "#C9A87E",
    shade: "#B18F65",
    collar: "#96764E",
    trouser: "#332E29",
    skin: "#D5A177",
    skinShade: "#C28E64",
    beard: "#251E1B",
    kufiMain: "#FAF8F3",
    kufiShade: "#E4DFD5",
    shoe: "#272421",
  },
};

export interface TanzilWorldTheme {
  id: TanzilWorldId;
  headlinePrimary: string;
  headlineAccent: string;
  subPillBg: string;
  subPillBorder: string;
  subPillText: string;
  isBrightSky: boolean;
  defaultPrimaryThobe: TanzilThobeVariant;
  defaultSecondaryThobe: TanzilThobeVariant;
}

export const TANZIL_WORLD_THEMES: Record<TanzilWorldId, TanzilWorldTheme> = {
  tanzil_sunset_city: {
    id: "tanzil_sunset_city",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#F4C24E",
    subPillBg: "rgba(33, 35, 52, 0.84)",
    subPillBorder: "rgba(244, 194, 78, 0.45)",
    subPillText: "#FAF7F0",
    isBrightSky: false,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "sage_teal",
  },
  tanzil_palm_courtyard: {
    id: "tanzil_palm_courtyard",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#F3C34F",
    subPillBg: "rgba(24, 24, 46, 0.86)",
    subPillBorder: "rgba(243, 195, 79, 0.46)",
    subPillText: "#FAF7F0",
    isBrightSky: false,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "warm_olive",
  },
  tanzil_desert_well: {
    id: "tanzil_desert_well",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#FFE484",
    subPillBg: "rgba(44, 29, 20, 0.86)",
    subPillBorder: "rgba(245, 206, 122, 0.52)",
    subPillText: "#FFF8EC",
    isBrightSky: true,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "soft_slate",
  },
  tanzil_layered_flames: {
    id: "tanzil_layered_flames",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#F7BE45",
    subPillBg: "rgba(48, 12, 10, 0.86)",
    subPillBorder: "rgba(247, 190, 69, 0.50)",
    subPillText: "#FFF7EC",
    isBrightSky: false,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "soft_slate",
  },
  tanzil_home_doorway: {
    id: "tanzil_home_doorway",
    headlinePrimary: "#FFFDF8",
    headlineAccent: "#F2C452",
    subPillBg: "rgba(38, 36, 30, 0.84)",
    subPillBorder: "rgba(242, 196, 82, 0.48)",
    subPillText: "#FAF7F0",
    isBrightSky: true,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "sage_teal",
  },
  tanzil_teal_counter_room: {
    id: "tanzil_teal_counter_room",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#F4C94E",
    subPillBg: "rgba(15, 40, 48, 0.88)",
    subPillBorder: "rgba(244, 201, 78, 0.45)",
    subPillText: "#F2FAF9",
    isBrightSky: false,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "warm_sand",
  },
  tanzil_night_masjid: {
    id: "tanzil_night_masjid",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#F5C64E",
    subPillBg: "rgba(13, 27, 46, 0.88)",
    subPillBorder: "rgba(245, 198, 78, 0.45)",
    subPillText: "#F5F9FF",
    isBrightSky: false,
    defaultPrimaryThobe: "cream",
    defaultSecondaryThobe: "sage_teal",
  },
  tanzil_boulder_cave: {
    id: "tanzil_boulder_cave",
    headlinePrimary: "#FFFFFF",
    headlineAccent: "#F1C453",
    subPillBg: "rgba(26, 22, 18, 0.88)",
    subPillBorder: "rgba(241, 196, 83, 0.46)",
    subPillText: "#FBF6EC",
    isBrightSky: false,
    defaultPrimaryThobe: "warm_sand",
    defaultSecondaryThobe: "cream",
  },
};

export function getTanzilWorldTheme(worldId: TanzilWorldId): TanzilWorldTheme {
  return TANZIL_WORLD_THEMES[worldId] || TANZIL_WORLD_THEMES.tanzil_sunset_city;
}

// --- Math & Drawing Helpers ---
function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function roundedRectPath(ctx: any, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function pointedArchPath(ctx: any, cx: number, bottomY: number, width: number, height: number) {
  const hw = width / 2;
  const springY = bottomY - height * 0.56;
  const topY = bottomY - height;
  ctx.beginPath();
  ctx.moveTo(cx - hw, bottomY);
  ctx.lineTo(cx - hw, springY);
  ctx.quadraticCurveTo(cx - hw, topY + height * 0.14, cx, topY);
  ctx.quadraticCurveTo(cx + hw, topY + height * 0.14, cx + hw, springY);
  ctx.lineTo(cx + hw, bottomY);
  ctx.closePath();
}

// ============================================================================
// SMART SEMANTIC SCENE -> TANZIL WORLD MAPPER
// ============================================================================

export function pickTanzilWorldForScene(params: {
  realAction?: RealActionId;
  spokenText?: string;
  headlineTop?: string;
  headlineAccent?: string;
  sceneIndex?: number;
  prevWorld?: TanzilWorldId;
}): TanzilWorldId {
  const {
    realAction,
    spokenText = "",
    headlineTop = "",
    headlineAccent = "",
    sceneIndex = 0,
    prevWorld,
  } = params;

  const txt = `${spokenText} ${headlineTop} ${headlineAccent}`.toLowerCase();
  let matched: TanzilWorldId | null = null;

  // 1. Direct strong keyword cues (Bulgarian + English with strict Cyrillic/Latin word boundaries)
  if (
    /(?<![а-яА-ЯёЁ])ад(?:а|ът)?(?![а-яА-ЯёЁ])|джехеннем|огън|пламък|наказан|гняв|гнев|(?<![а-яА-ЯёЁ])яд(?:а|ът|ос[а-я]*)?(?![а-яА-ЯёЁ])|избухн|\bhell(?:fire)?\b|\bfire\b|\bflames?\b|\banger\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_layered_flames";
  } else if (/пещер|скала|камък|вериг|окови|\bboulder\b|\bcave\b/i.test(txt)) {
    matched = "tanzil_boulder_cave";
  } else if (
    /къщ|(?<![а-яА-ЯёЁ])дом(?:а|ът|ове)?(?![а-яА-ЯёЁ])|врата|излизаш|излизане|(?<![а-яА-ЯёЁ])праг(?:а|ът)?(?![а-яА-ЯёЁ])|бариера|ключ|\bhouse\b|\bdoor(?:way)?\b|\bleaving\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_home_doorway";
  } else if (
    /нокти|(?<![а-яА-ЯёЁ])дни(?:те)?(?![а-яА-ЯёЁ])|брояч|абдест|(?<![а-яА-ЯёЁ])уду(?![а-яА-ЯёЁ])|изми|(?<![а-яА-ЯёЁ])вод(?:а|ата|ен|на|ни)?(?![а-яА-ЯёЁ])|чешм|мисвак|часовник|време|\bnails?\b|\bdays?\b|\bcounter\b|\bwudu\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_teal_counter_room";
  } else if (
    /садака|милостиня|щедр|дарени|монет|богатств|(?<![а-яА-ЯёЁ])умар(?![а-яА-ЯёЁ])|везна|мизан|\bgenerous\b|\bcharity\b|\bcoins?\b|\bumar\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_palm_courtyard";
  } else if (
    /не\s+(?:си\s+)?говор|скаран|помир|брат|(?<![а-яА-ЯёЁ])спор(?:а|ът|ят|иш|ите)?(?![а-яА-ЯёЁ])|разговор|съвет|\bnot talking\b|\btalking\b|\bconflict\b|\bbrother\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_sunset_city";
  } else if (
    /кладенец|пустин|грях|грех|съгреш|покаяни|тауба|буря|извор|\bsinned\b|\bdesert\b|\bwell\b|\btawbah\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_desert_well";
  } else if (
    /джамия|масджид|намаз|суджуд|фаджр|тахаджуд|нощ|коран|(?<![а-яА-ЯёЁ])дуа(?:та)?(?![а-яА-ЯёЁ])|\bmasjid\b|\bmosque\b|\bsalah\b|\bsujood\b/i.test(
      txt,
    )
  ) {
    matched = "tanzil_night_masjid";
  }

  // 2. Action-based mapping if no direct keyword matched
  if (!matched && realAction) {
    const actionToWorld: Record<RealActionId, TanzilWorldId> = {
      reconcile_two_brothers: "tanzil_sunset_city",
      two_people_advising: "tanzil_sunset_city",
      give_sadaqah: "tanzil_palm_courtyard",
      weigh_deeds_scale: "tanzil_palm_courtyard",
      plant_seed_grow_tree: "tanzil_palm_courtyard",
      symbolic_scale_mizan: "tanzil_palm_courtyard",
      symbolic_seed_to_olive_tree: "tanzil_palm_courtyard",
      carry_burden_to_relief: "tanzil_desert_well",
      walk_to_light: "tanzil_desert_well",
      choose_straight_path: "tanzil_desert_well",
      symbolic_storm_to_sunlight: "tanzil_desert_well",
      calm_anger_breathe: "tanzil_layered_flames",
      guard_tongue_silence: "tanzil_layered_flames",
      shield_deflect_trials: "tanzil_layered_flames",
      unlock_open_door: "tanzil_home_doorway",
      honor_parents_care: "tanzil_home_doorway",
      symbolic_unlock_sanctuary_gate: "tanzil_home_doorway",
      perform_wudu_wash: "tanzil_teal_counter_room",
      race_time_hourglass: "tanzil_teal_counter_room",
      symbolic_hourglass_and_dawn: "tanzil_teal_counter_room",
      pray_salah_sujood: "tanzil_night_masjid",
      raise_hands_dua: "tanzil_night_masjid",
      wake_fajr_dawn: "tanzil_night_masjid",
      read_open_quran: "tanzil_night_masjid",
      carry_lantern_darkness: "tanzil_night_masjid",
      purify_heart_clarity: "tanzil_night_masjid",
      symbolic_open_book_revelation: "tanzil_night_masjid",
      symbolic_shield_and_dhikr: "tanzil_night_masjid",
      break_sin_chains: "tanzil_boulder_cave",
      climb_ascending_steps: "tanzil_boulder_cave",
      symbolic_chains_shatter: "tanzil_boulder_cave",
      close_door_fitnah: "tanzil_home_doorway",
      secret_sadaqah_night: "tanzil_sunset_city",
      tadabbur_starry_sky: "tanzil_night_masjid",
      steady_heart_storm: "tanzil_desert_well",
      symbolic_mushaf_light: "tanzil_night_masjid",
      symbolic_rain_revival: "tanzil_palm_courtyard",
      symbolic_fortress_shield: "tanzil_boulder_cave",
      knock_mercy_gate: "tanzil_home_doorway",
      symbolic_fountain_mercy: "tanzil_palm_courtyard",
      share_brother_burden: "tanzil_sunset_city",
      light_fajr_lantern_path: "tanzil_night_masjid",
      symbolic_mihrab_dawn_bloom: "tanzil_night_masjid",
      share_water_charity: "tanzil_desert_well",
      bow_shukr_gratitude: "tanzil_night_masjid",
      symbolic_lantern_constellation: "tanzil_night_masjid",
      symbolic_well_living_water: "tanzil_desert_well",
      tend_mosque_courtyard_lamp: "tanzil_night_masjid",
      comfort_grieving_brother: "tanzil_sunset_city",
      symbolic_crescent_minaret_rise: "tanzil_night_masjid",
      shelter_tender_sapling: "tanzil_palm_courtyard",
      clear_straight_waymarker: "tanzil_desert_well",
      symbolic_olive_oil_lamp_ignite: "tanzil_night_masjid",
      symbolic_amanah_cedar_chest: "tanzil_home_doorway",
      remove_harm_from_path: "tanzil_palm_courtyard",
      open_chest_of_ilm: "tanzil_night_masjid",
      symbolic_stone_trough_spring: "tanzil_desert_well",
      symbolic_mihrab_lantern_ascend: "tanzil_night_masjid",
      place_mushaf_on_rahle_scene: "tanzil_night_masjid",
      pass_lantern_to_brother: "tanzil_sunset_city",
      symbolic_rahle_mushaf_bloom: "tanzil_night_masjid",
      symbolic_well_bucket_rising: "tanzil_desert_well",
      tie_camel_tawakkul_peg: "tanzil_desert_well",
      guard_iman_lantern_wind: "tanzil_night_masjid",
      symbolic_qandil_dome_light: "tanzil_night_masjid",
      symbolic_zamzam_well_overflow: "tanzil_desert_well",
      fold_prayer_mat_gratitude: "tanzil_night_masjid",
      kindle_tiered_fanous_steps: "tanzil_night_masjid",
      symbolic_mabkhara_oud_plume: "tanzil_home_doorway",
      symbolic_octagonal_fountain_bloom: "tanzil_palm_courtyard",
      serve_hospitality_dates: "tanzil_home_doorway",
      steady_mountain_staff_ascent: "tanzil_desert_well",
      symbolic_honey_healing_stream: "tanzil_palm_courtyard",
      symbolic_qibla_sundial_alignment: "tanzil_night_masjid",
      unroll_saff_prayer_runner: "tanzil_night_masjid",
      pour_hospitality_rosewater_bowl: "tanzil_palm_courtyard",
      symbolic_mihrab_celestial_astrolabe: "tanzil_night_masjid",
      symbolic_saff_lantern_arcade: "tanzil_sunset_city",
      offer_hospitality_rosewater: "tanzil_home_doorway",
      hoist_crescent_beacon_staff: "tanzil_night_masjid",
      symbolic_astrolabe_celestial_rings: "tanzil_night_masjid",
      symbolic_mihrab_niche_qandil: "tanzil_night_masjid",
      tend_jasmine_courtyard_ewer: "tanzil_palm_courtyard",
      balance_honest_mizan_beam: "tanzil_home_doorway",
      symbolic_astrolabe_celestial_align: "tanzil_night_masjid",
      symbolic_olive_sapling_barakah: "tanzil_palm_courtyard",
      spread_courtyard_saff_runner: "tanzil_night_masjid",
      hoist_courtyard_cistern_bucket: "tanzil_palm_courtyard",
      symbolic_arch_saff_lantern_row: "tanzil_night_masjid",
      symbolic_copper_ibrik_mercy_stream: "tanzil_palm_courtyard",
      polish_mihrab_brass_lamp: "tanzil_night_masjid",
      lower_courtyard_pool_lantern: "tanzil_palm_courtyard",
      symbolic_arch_dividers_blueprint: "tanzil_night_masjid",
      symbolic_qibla_compass_meridian: "tanzil_night_masjid",
      carve_mihrab_cedar_panel: "tanzil_home_doorway",
      present_sadaqah_gift_parcel: "tanzil_home_doorway",
      symbolic_shadirvan_water_barakah: "tanzil_palm_courtyard",
      symbolic_minaret_fajr_beacon: "tanzil_night_masjid",
      pour_sanctuary_oil_cruet: "tanzil_night_masjid",
      hang_traveler_sabil_skin: "tanzil_palm_courtyard",
      symbolic_mashrabiya_sunbeam_lattice: "tanzil_home_doorway",
      symbolic_kufic_scroll_illumination: "tanzil_night_masjid",
      pour_zamzam_copper_goblet_scene: "tanzil_palm_courtyard",
      align_qibla_pedestal_compass: "tanzil_night_masjid",
      symbolic_zamzam_copper_fountain_stream: "tanzil_palm_courtyard",
      symbolic_mihrab_crescent_qandil_constellation: "tanzil_night_masjid",
      serve_imaret_charity_broth: "tanzil_home_doorway",
      carve_sanctuary_cedar_star: "tanzil_night_masjid",
      symbolic_clepsydra_golden_drops: "tanzil_palm_courtyard",
      symbolic_iftar_crescent_lantern: "tanzil_night_masjid",
      polish_sanctuary_candelabra: "tanzil_night_masjid",
      offer_iftar_dates_brother: "tanzil_home_doorway",
      symbolic_qibla_sundial_meridian: "tanzil_night_masjid",
      symbolic_garden_water_aqueduct: "tanzil_palm_courtyard",
      share_charity_bowl_brother: "tanzil_home_doorway",
      kindle_sanctuary_beacon_torch: "tanzil_night_masjid",
      symbolic_oasis_aqueduct_bloom: "tanzil_palm_courtyard",
      symbolic_muqarnas_starlight_vault: "tanzil_night_masjid",
      share_hospitality_lentil_brother: "tanzil_home_doorway",
      hang_sanctuary_star_qandil: "tanzil_night_masjid",
      symbolic_muqarnas_gold_dome: "tanzil_night_masjid",
      symbolic_ibrik_spring_basin: "tanzil_palm_courtyard",
      share_dates_milk_brother: "tanzil_home_doorway",
      kindle_mihrab_three_lamp: "tanzil_night_masjid",
      symbolic_zellige_star_vault: "tanzil_night_masjid",
      symbolic_zamzam_marble_fountain: "tanzil_palm_courtyard",
      calibrate_brass_astrolabe_sky: "tanzil_night_masjid",
      share_charity_bread_brother: "tanzil_home_doorway",
      symbolic_zellige_star_bloom: "tanzil_night_masjid",
      symbolic_silver_ewer_purification: "tanzil_palm_courtyard",
      lower_sanctuary_chandelier_chain: "tanzil_night_masjid",
      share_honey_milk_goblet_brother: "tanzil_home_doorway",
      symbolic_brass_chandelier_constellation: "tanzil_night_masjid",
      symbolic_sadaqah_grain_abundance: "tanzil_palm_courtyard",
      share_hospitality_honey_milk_brother: "tanzil_home_doorway",
      kindle_courtyard_olive_brazier: "tanzil_night_masjid",
      symbolic_astrolabe_meridian_rose: "tanzil_night_masjid",
      symbolic_pomegranate_courtyard_bloom: "tanzil_palm_courtyard",
      share_hospitality_fig_platter_brother: "tanzil_home_doorway",
      carve_sandstone_rosette_niche: "tanzil_night_masjid",
      symbolic_ceramic_qandil_constellation: "tanzil_night_masjid",
      symbolic_citrus_courtyard_fountain: "tanzil_palm_courtyard",
      share_hospitality_tea_brother: "tanzil_home_doorway",
      tend_courtyard_olive_qandil: "tanzil_night_masjid",
      symbolic_kufic_vellum_scroll: "tanzil_night_masjid",
      symbolic_sabil_marble_arch_spring: "tanzil_palm_courtyard",
      share_cardamom_qahwa_brother: "tanzil_home_doorway",
      hoist_sanctuary_lantern_winch: "tanzil_night_masjid",
      symbolic_cypress_courtyard_dawn: "tanzil_palm_courtyard",
      symbolic_brass_dallah_barakah_hearth: "tanzil_home_doorway",
      share_mint_tea_brother: "tanzil_home_doorway",
      kindle_sanctuary_mabkhara_brazier: "tanzil_night_masjid",
      symbolic_olive_bough_sunrise_canopy: "tanzil_palm_courtyard",
      symbolic_brass_mabkhara_fragrant_mist: "tanzil_night_masjid",
      share_pomegranate_goblet_brother: "tanzil_home_doorway",
      inlay_mother_of_pearl_rahle_craft: "tanzil_night_masjid",
      symbolic_mizan_balance_sanctuary: "tanzil_night_masjid",
      symbolic_orange_blossom_fountain: "tanzil_palm_courtyard",
      share_mint_tea_pistachio_brother: "tanzil_home_doorway",
      kindle_andalus_bronze_fanous_night: "tanzil_night_masjid",
      symbolic_waqf_illuminated_lectern: "tanzil_night_masjid",
      symbolic_andalus_myrtle_fountain: "tanzil_palm_courtyard",
      share_barley_broth_brother: "tanzil_home_doorway",
      open_inlaid_qibla_compass_pedestal: "tanzil_night_masjid",
      symbolic_amber_mihrab_qandil_bloom: "tanzil_night_masjid",
      symbolic_marble_sahn_rain_ripples: "tanzil_palm_courtyard",
      share_warm_kaak_samovar_brother: "tanzil_home_doorway",
      hang_turquoise_mosaic_qandil_dusk: "tanzil_night_masjid",
      symbolic_thuluth_easel_sanctuary: "tanzil_night_masjid",
      symbolic_silver_sundial_meridian: "tanzil_palm_courtyard",
      share_chamomile_tea_brother: "tanzil_home_doorway",
      gild_mushaf_scriptorium_desk: "tanzil_night_masjid",
      symbolic_damascus_fanous_archway: "tanzil_night_masjid",
      symbolic_travertine_sundial_meridian: "tanzil_palm_courtyard",
      share_spearmint_tea_brother: "tanzil_home_doorway",
      gild_kufic_folio_desk: "tanzil_night_masjid",
      symbolic_oasis_well_starlight: "tanzil_palm_courtyard",
      symbolic_saffron_brazier_embers: "tanzil_night_masjid",
      share_cardamom_elixir_brother: "tanzil_home_doorway",
      carve_cedar_mihrab_easel: "tanzil_night_masjid",
      symbolic_emerald_qandil_sanctuary: "tanzil_night_masjid",
      symbolic_wudu_fountain_stream: "tanzil_palm_courtyard",
      share_hibiscus_carafe_brother: "tanzil_home_doorway",
      kindle_turquoise_fanous_pedestal: "tanzil_night_masjid",
      symbolic_cedar_sand_clepsydra: "tanzil_palm_courtyard",
      symbolic_turquoise_mosaic_fanous: "tanzil_night_masjid",
      share_almond_sharbat_dates_brother: "tanzil_home_doorway",
      suspend_amber_mishkat_courtyard: "tanzil_night_masjid",
      symbolic_shamsa_lectern_illumination: "tanzil_night_masjid",
      symbolic_brass_astrolabe_zenith: "tanzil_palm_courtyard",
      share_pistachio_qatayef_brother: "tanzil_home_doorway",
      kindle_sapphire_qandil_pedestal: "tanzil_night_masjid",
      symbolic_brass_meridian_orrery: "tanzil_palm_courtyard",
      symbolic_sapphire_mihrab_qandil: "tanzil_night_masjid",
      share_fig_maamoul_brother: "tanzil_home_doorway",
      kindle_jade_mishkat_arch: "tanzil_night_masjid",
      symbolic_emerald_armillary_zenith: "tanzil_palm_courtyard",
      symbolic_jade_mishkat_courtyard_glow: "tanzil_night_masjid",
      share_cordoba_halwa_brother: "tanzil_home_doorway",
      raise_alabaster_mihrab_lantern_act: "tanzil_night_masjid",
      symbolic_cordoba_alabaster_archway: "tanzil_palm_courtyard",
      symbolic_baghdad_astrolabe_meridian: "tanzil_night_masjid",
      share_fez_sfouf_brother: "tanzil_home_doorway",
      hoist_fez_emerald_qandil_act: "tanzil_night_masjid",
      symbolic_fez_cedar_octagram_arch: "tanzil_palm_courtyard",
      symbolic_qayrawan_meridian_sphere: "tanzil_night_masjid",
      share_honey_halwa_brother: "tanzil_home_doorway",
      hoist_damascus_amber_qandil_scene: "tanzil_night_masjid",
      symbolic_bukhara_turquoise_dome_glow: "tanzil_palm_courtyard",
      symbolic_cordoba_amber_arch_radiance: "tanzil_night_masjid",
      share_saffron_honey_figs_brother: "tanzil_home_doorway",
      hoist_qayrawan_lantern_courtyard: "tanzil_night_masjid",
      symbolic_samarkand_lapis_star_gilding: "tanzil_night_masjid",
      symbolic_walnut_armillary_meridian: "tanzil_palm_courtyard",
      share_saffron_dates_brother: "tanzil_home_doorway",
      raise_emerald_fanous_post: "tanzil_night_masjid",
      symbolic_brass_qibla_armillary: "tanzil_palm_courtyard",
      symbolic_emerald_courtyard_fanous: "tanzil_night_masjid",
      share_pistachio_halwa_brother: "tanzil_home_doorway",
      hoist_cordoba_qandil_crane: "tanzil_night_masjid",
      symbolic_cordoba_brass_sundial: "tanzil_palm_courtyard",
      symbolic_cordoba_crescent_qandil: "tanzil_night_masjid",
      share_almond_briouat_brother: "tanzil_home_doorway",
      hoist_qarawiyyin_fanous_hoist: "tanzil_night_masjid",
      symbolic_fez_water_astrolabe: "tanzil_palm_courtyard",
      symbolic_qarawiyyin_bronze_fanous: "tanzil_night_masjid",
      share_maqrud_sofra_brother: "tanzil_home_doorway",
      hoist_alhambra_qandil_act: "tanzil_night_masjid",
      symbolic_alhambra_muqarnas_arch: "tanzil_palm_courtyard",
      symbolic_granada_brass_quadrant: "tanzil_night_masjid",
      share_maqrud_pastry_brother: "tanzil_home_doorway",
      hoist_alhambra_qandil_hoist: "tanzil_night_masjid",
      symbolic_granada_celestial_globe: "tanzil_palm_courtyard",
      symbolic_alhambra_cobalt_qandil: "tanzil_night_masjid",
      share_samarkand_apricot_brother: "tanzil_home_doorway",
      hoist_sultan_hassan_qandil_hoist: "tanzil_night_masjid",
      symbolic_samarkand_meridian_sextant: "tanzil_palm_courtyard",
      symbolic_sultan_hassan_amber_qandil: "tanzil_night_masjid",
      share_damascus_pistachio_brother: "tanzil_home_doorway",
      hoist_cordoba_mezquita_chandelier_hoist: "tanzil_night_masjid",
      symbolic_damascus_equatorial_sundial: "tanzil_palm_courtyard",
      symbolic_cordoba_mezquita_chandelier: "tanzil_night_masjid",
      share_alquds_kaak_brother: "tanzil_home_doorway",
      hoist_alquds_olive_qandil_hoist: "tanzil_night_masjid",
      symbolic_maragheh_mural_quadrant: "tanzil_palm_courtyard",
      symbolic_alquds_olive_qandil: "tanzil_night_masjid",
      share_sanaa_sidr_sofra_brother: "tanzil_home_doorway",
      hoist_tlemcen_bronze_qandil_hoist: "tanzil_night_masjid",
      symbolic_toledo_brass_astrolabe: "tanzil_palm_courtyard",
      symbolic_tlemcen_bronze_qandil: "tanzil_night_masjid",
      share_edirne_halva_brother: "tanzil_home_doorway",
      hoist_edirne_tulip_qandil_hoist: "tanzil_night_masjid",
      symbolic_palermo_brass_astrolabe: "tanzil_palm_courtyard",
      symbolic_edirne_tulip_qandil: "tanzil_night_masjid",
      share_tlemcen_almond_brother: "tanzil_home_doorway",
      hoist_tlemcen_qandil_hoist: "tanzil_night_masjid",
      symbolic_fustat_brass_astrolabe: "tanzil_palm_courtyard",
      symbolic_tlemcen_amber_qandil: "tanzil_night_masjid",
      share_nizwa_halwa_brother: "tanzil_home_doorway",
      hoist_marrakech_qandil_hoist: "tanzil_night_masjid",
      symbolic_merv_brass_armillary: "tanzil_palm_courtyard",
      symbolic_marrakech_koutoubia_qandil: "tanzil_night_masjid",
      share_muscat_kahwa_sofra_brother: "tanzil_home_doorway",
      hoist_tabriz_cobalt_qandil_hoist: "tanzil_night_masjid",
      symbolic_merv_sanjar_armillary: "tanzil_palm_courtyard",
      symbolic_tabriz_cobalt_qandil: "tanzil_night_masjid",
      share_chinguetti_tea_brother: "tanzil_home_doorway",
      hoist_yazd_qandil_hoist: "tanzil_night_masjid",
      symbolic_merv_wisdom_balance: "tanzil_palm_courtyard",
      symbolic_yazd_turquoise_qandil: "tanzil_night_masjid",
      share_harar_qishr_brother: "tanzil_home_doorway",
      hoist_multan_qandil_hoist: "tanzil_night_masjid",
      symbolic_mardin_water_clock: "tanzil_palm_courtyard",
      symbolic_multan_cobalt_qandil: "tanzil_night_masjid",
      share_tarim_sidr_brother: "tanzil_home_doorway",
      hoist_seville_qandil_hoist: "tanzil_night_masjid",
      symbolic_khiva_majolica_sundial: "tanzil_palm_courtyard",
      symbolic_seville_bronze_qandil: "tanzil_night_masjid",
      share_zabid_qahwa_brother: "tanzil_home_doorway",
      hoist_zanzibar_qandil_hoist: "tanzil_night_masjid",
      symbolic_rayy_mural_sextant: "tanzil_palm_courtyard",
      symbolic_zanzibar_coral_qandil: "tanzil_night_masjid",
      share_lamu_kahawa_brother: "tanzil_home_doorway",
      hoist_sivas_qandil_hoist: "tanzil_night_masjid",
      symbolic_sivas_seljuk_sundial: "tanzil_palm_courtyard",
      symbolic_sivas_turquoise_qandil: "tanzil_night_masjid",
      share_kilwa_qahwa_brother: "tanzil_home_doorway",
      hoist_kilwa_qandil_hoist: "tanzil_night_masjid",
      symbolic_samarra_malwiya_dial: "tanzil_palm_courtyard",
      symbolic_kilwa_coral_qandil: "tanzil_night_masjid",
      share_mostar_sofra_brother: "tanzil_home_doorway",
      hoist_tunis_zaytuna_qandil: "tanzil_night_masjid",
      symbolic_qazvin_meridian_ring: "tanzil_palm_courtyard",
      symbolic_tunis_zaytuna_qandil: "tanzil_night_masjid",
      share_kano_ginger_brother: "tanzil_home_doorway",
      hoist_meknes_qandil_hoist: "tanzil_night_masjid",
      symbolic_balkh_lapis_astrolabe: "tanzil_palm_courtyard",
      symbolic_meknes_emerald_qandil: "tanzil_night_masjid",
      share_shibam_qishr_brother: "tanzil_home_doorway",
      hoist_nablus_qandil_hoist: "tanzil_night_masjid",
      symbolic_divrigi_sandstone_sundial: "tanzil_palm_courtyard",
      symbolic_nablus_olive_qandil: "tanzil_night_masjid",
      share_sohar_halwa_brother: "tanzil_home_doorway",
      hoist_tetouan_qandil_hoist: "tanzil_night_masjid",
      symbolic_ghazni_marble_astrolabe: "tanzil_palm_courtyard",
      symbolic_tetouan_turquoise_qandil: "tanzil_night_masjid",
      share_prizren_halva_brother: "tanzil_home_doorway",
      hoist_sfax_qandil_hoist: "tanzil_night_masjid",
      symbolic_erzurum_basalt_quadrant: "tanzil_palm_courtyard",
      symbolic_sfax_aghlabid_qandil: "tanzil_night_masjid",
      share_srinagar_kahwa_brother: "tanzil_home_doorway",
      hoist_sheki_shebeke_qandil: "tanzil_night_masjid",
      symbolic_bidar_bidri_astrolabe: "tanzil_palm_courtyard",
      symbolic_sheki_shebeke_qandil: "tanzil_night_masjid",
      share_berat_kahwa_brother: "tanzil_home_doorway",
      hoist_thatta_kashi_qandil: "tanzil_night_masjid",
      symbolic_diyarbakir_basalt_sundial: "tanzil_palm_courtyard",
      symbolic_thatta_kashi_qandil: "tanzil_night_masjid",
      share_travnik_kahwa_brother: "tanzil_home_doorway",
      hoist_bijapur_dome_qandil: "tanzil_night_masjid",
      symbolic_kayseri_tufa_astrolabe: "tanzil_palm_courtyard",
      symbolic_bijapur_dome_qandil: "tanzil_night_masjid",
      share_kazan_tea_brother: "tanzil_home_doorway",
      hoist_golconda_deccan_qandil: "tanzil_night_masjid",
      symbolic_turkistan_timurid_astrolabe: "tanzil_palm_courtyard",
      symbolic_golconda_deccan_qandil: "tanzil_night_masjid",
      share_baku_tea_brother: "tanzil_home_doorway",
      hoist_mombasa_coral_qandil: "tanzil_night_masjid",
      symbolic_baku_shirvanshah_astrolabe: "tanzil_palm_courtyard",
      symbolic_mombasa_coral_qandil: "tanzil_night_masjid",
      share_gaziantep_kahwa_brother: "tanzil_home_doorway",
      hoist_taza_bronze_qandil: "tanzil_night_masjid",
      symbolic_nakhchivan_turquoise_astrolabe: "tanzil_palm_courtyard",
      symbolic_taza_bronze_qandil: "tanzil_night_masjid",
      share_safranbolu_kahwa_brother: "tanzil_home_doorway",
      hoist_essaouira_atlantic_qandil: "tanzil_night_masjid",
      symbolic_shakhrisabz_majolica_astrolabe: "tanzil_palm_courtyard",
      symbolic_essaouira_atlantic_qandil: "tanzil_night_masjid",
      share_plovdiv_baklava_brother: "tanzil_home_doorway",
      hoist_malacca_teak_qandil: "tanzil_night_masjid",
      symbolic_plovdiv_dzhumaya_sundial: "tanzil_palm_courtyard",
      symbolic_malacca_teak_qandil: "tanzil_night_masjid",
      share_ohrid_kahwa_brother: "tanzil_home_doorway",
      hoist_ahmadabad_brass_qandil: "tanzil_night_masjid",
      symbolic_ardabil_cobalt_astrolabe: "tanzil_palm_courtyard",
      symbolic_ahmadabad_brass_qandil: "tanzil_night_masjid",
      share_skopje_kahwa_brother: "tanzil_home_doorway",
      hoist_turpan_emin_qandil: "tanzil_night_masjid",
      symbolic_alula_sandstone_astrolabe: "tanzil_palm_courtyard",
      symbolic_turpan_emin_qandil: "tanzil_night_masjid",
      share_razgrad_halva_brother: "tanzil_home_doorway",
      hoist_aceh_camphor_qandil: "tanzil_night_masjid",
      symbolic_razgrad_ibrahim_sundial: "tanzil_palm_courtyard",
      symbolic_aceh_camphor_qandil: "tanzil_night_masjid",
      share_shkodra_kahwa_brother: "tanzil_home_doorway",
      hoist_kutahya_ceramic_qandil: "tanzil_night_masjid",
      symbolic_ganja_turquoise_astrolabe: "tanzil_palm_courtyard",
      symbolic_kutahya_ceramic_qandil: "tanzil_night_masjid",
      share_bitola_kahwa_brother: "tanzil_home_doorway",
      hoist_jaunpur_atala_qandil: "tanzil_night_masjid",
      symbolic_nain_stucco_astrolabe: "tanzil_palm_courtyard",
      symbolic_jaunpur_atala_qandil: "tanzil_night_masjid",
      share_shumen_baklava_brother: "tanzil_home_doorway",
      hoist_tripoli_mansouri_qandil: "tanzil_night_masjid",
      symbolic_shumen_tombul_sundial: "tanzil_palm_courtyard",
      symbolic_tripoli_mansouri_qandil: "tanzil_night_masjid",
      share_vidin_kahwa_brother: "tanzil_home_doorway",
      hoist_xian_celadon_qandil: "tanzil_night_masjid",
      symbolic_hama_ablaq_astrolabe: "tanzil_palm_courtyard",
      symbolic_xian_celadon_qandil: "tanzil_night_masjid",
      share_silistra_halva_brother: "tanzil_home_doorway",
      hoist_mahdia_sanctuary_qandil: "tanzil_night_masjid",
      symbolic_silistra_danube_sundial: "tanzil_palm_courtyard",
      symbolic_mahdia_sanctuary_qandil: "tanzil_night_masjid",
      share_tetovo_kahwa_brother: "tanzil_home_doorway",
      hoist_mandu_sandstone_qandil: "tanzil_night_masjid",
      symbolic_zavareh_stucco_astrolabe: "tanzil_palm_courtyard",
      symbolic_mandu_sandstone_qandil: "tanzil_night_masjid",
      share_ruse_baklava_brother: "tanzil_home_doorway",
      hoist_taroudant_sanctuary_qandil: "tanzil_night_masjid",
      symbolic_ruse_danube_sundial: "tanzil_palm_courtyard",
      symbolic_taroudant_sanctuary_qandil: "tanzil_night_masjid",
      share_samokov_kahwa_brother: "tanzil_home_doorway",
      hoist_gulbarga_vault_qandil: "tanzil_night_masjid",
      symbolic_bulgar_limestone_astrolabe: "tanzil_palm_courtyard",
      symbolic_gulbarga_vault_qandil: "tanzil_night_masjid",
      share_kyustendil_baklava_brother: "tanzil_home_doorway",
      hoist_tozeur_oasis_qandil: "tanzil_night_masjid",
      symbolic_kyustendil_fatih_sundial: "tanzil_palm_courtyard",
      symbolic_tozeur_oasis_qandil: "tanzil_night_masjid",
      share_kardzhali_kahwa_brother: "tanzil_home_doorway",
      hoist_hebron_cobalt_qandil: "tanzil_night_masjid",
      symbolic_constantine_limestone_astrolabe: "tanzil_palm_courtyard",
      symbolic_hebron_cobalt_qandil: "tanzil_night_masjid",
      share_haskovo_kahwa_brother: "tanzil_home_doorway",
      hoist_alanya_terracotta_qandil: "tanzil_night_masjid",
      symbolic_zaragoza_alabaster_astrolabe: "tanzil_palm_courtyard",
      symbolic_alanya_terracotta_qandil: "tanzil_night_masjid",
      share_sliven_kahwa_brother: "tanzil_home_doorway",
      hoist_hyderabad_charminar_qandil: "tanzil_night_masjid",
      symbolic_basra_limestone_astrolabe: "tanzil_palm_courtyard",
      symbolic_hyderabad_charminar_qandil: "tanzil_night_masjid",
      share_stara_zagora_kahwa_brother: "tanzil_home_doorway",
      hoist_elbasan_walnut_qandil: "tanzil_night_masjid",
      symbolic_malaga_alcazaba_astrolabe: "tanzil_palm_courtyard",
      symbolic_elbasan_walnut_qandil: "tanzil_night_masjid",
      share_baklava_sofra_brother: "tanzil_home_doorway",
      hoist_qayrawan_chandelier_act: "tanzil_night_masjid",
      symbolic_qayrawan_teak_minbar_arch: "tanzil_palm_courtyard",
      symbolic_samarkand_brass_sextant: "tanzil_night_masjid",
      share_medina_ajwa_sofra_brother: "tanzil_home_doorway",
      hoist_medina_qandil_winch_act: "tanzil_night_masjid",
      symbolic_konya_turquoise_star_arch: "tanzil_palm_courtyard",
      symbolic_baghdad_brass_armillary: "tanzil_night_masjid",


      share_damascus_maamoul_brother: "tanzil_home_doorway",
      hoist_qayrawan_qandil_pulley: "tanzil_night_masjid",
      symbolic_qayrawan_equatorial_ring: "tanzil_palm_courtyard",
      symbolic_qayrawan_amber_qandil: "tanzil_night_masjid",
      share_damascus_fig_maamoul_brother: "tanzil_home_doorway",
      hoist_iznik_qandil_sanctuary_act: "tanzil_night_masjid",
      symbolic_nishapur_brass_torquetum: "tanzil_palm_courtyard",
      symbolic_iznik_enamelled_qandil: "tanzil_night_masjid",
    };
    matched = actionToWorld[realAction] || null;
  }

  if (!matched) {
    matched = ALL_TANZIL_WORLDS[sceneIndex % ALL_TANZIL_WORLDS.length];
  }

  // Gentle anti-repeat when consecutive scenes have no strong keyword forcing the exact same world
  if (prevWorld && matched === prevWorld && !txt.trim()) {
    const others = ALL_TANZIL_WORLDS.filter((w) => w !== prevWorld);
    matched = others[sceneIndex % others.length];
  }

  return matched;
}

// ============================================================================
// 8 LAYERED FLAT-VECTOR STORYBOOK WORLDS (30fps SMOOTH ANIMATION, 1080x1920)
// ============================================================================

export interface DrawTanzilWorldOptions {
  groundY?: number;
  stageCx?: number;
  voiceEnergy?: number;
  /** Optional subtle lower scrim so captions at y=1385 stay effortlessly readable */
  subtitleScrim?: boolean;
}

function drawFourPointStar(ctx: any, x: number, y: number, r: number, alpha: number, color = "#FFF6D6") {
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPalmTreeSilhouette(
  ctx: any,
  baseX: number,
  baseY: number,
  height: number,
  leanX: number,
  swayRad: number,
  color: string,
) {
  ctx.save();
  const topX = baseX + leanX + Math.sin(swayRad) * 18;
  const topY = baseY - height;

  // Curved tapered trunk
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(baseX - 16, baseY);
  ctx.quadraticCurveTo(baseX + leanX * 0.45 - 8, baseY - height * 0.55, topX - 5, topY);
  ctx.lineTo(topX + 6, topY);
  ctx.quadraticCurveTo(baseX + leanX * 0.45 + 11, baseY - height * 0.55, baseX + 18, baseY);
  ctx.closePath();
  ctx.fill();

  // 7 clean flat-vector palm fronds arching gracefully
  const frondAngles = [-2.55, -2.05, -1.55, -0.95, -0.45, 0.12, 0.62];
  const frondLens = [148, 175, 160, 172, 165, 142, 118];
  for (let i = 0; i < frondAngles.length; i++) {
    const a = frondAngles[i] + swayRad * (0.45 + (i % 3) * 0.12);
    const len = frondLens[i];
    const tipX = topX + Math.cos(a) * len;
    const tipY = topY + Math.sin(a) * len + 48;
    const midX = topX + Math.cos(a) * (len * 0.54);
    const midY = topY + Math.sin(a) * (len * 0.54) - 18;

    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(midX, midY - 22, tipX, tipY);
    ctx.quadraticCurveTo(midX + 6, midY + 14, topX, topY + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawTanzilVectorWorld(
  ctx: any,
  worldId: TanzilWorldId,
  tSec: number,
  sceneProg: number,
  options?: DrawTanzilWorldOptions,
): void {
  const W = 1080;
  const H = 1920;
  const groundY = options?.groundY ?? 1134;
  const cx = options?.stageCx ?? 520;
  const voice = options?.voiceEnergy ?? 0.5;
  const p = clamp01(sceneProg);

  ctx.save();

  switch (worldId) {
    // =========================================================================
    // 1. TANZIL SUNSET CITY (Matches "NOT TALKING?")
    // =========================================================================
    case "tanzil_sunset_city": {
      // Dusty plum -> warm coral -> soft apricot sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#463149");
      sky.addColorStop(0.28, "#6E4652");
      sky.addColorStop(0.60, "#B06C52");
      sky.addColorStop(0.86, "#E09A64");
      sky.addColorStop(1, "#F0BC7A");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft warm atmospheric horizon haze band
      const horizonHaze = ctx.createLinearGradient(0, groundY - 380, 0, groundY);
      horizonHaze.addColorStop(0, "rgba(255, 206, 128, 0)");
      horizonHaze.addColorStop(0.72, "rgba(255, 210, 134, 0.16)");
      horizonHaze.addColorStop(1, "rgba(255, 224, 158, 0.30)");
      ctx.fillStyle = horizonHaze;
      ctx.fillRect(0, groundY - 380, W, 380);

      // Soft layered horizontal sunset cloud ribbons drifting gently
      ctx.fillStyle = "rgba(248, 204, 142, 0.17)";
      const cShift1 = Math.sin(tSec * 0.25) * 24;
      const cShift2 = Math.cos(tSec * 0.2) * 30;
      roundedRectPath(ctx, 110 + cShift1, 555, 295, 22, 11);
      ctx.fill();
      roundedRectPath(ctx, 635 + cShift2, 646, 325, 20, 10);
      ctx.fill();
      roundedRectPath(ctx, 255 - cShift2 * 0.6, 732, 225, 16, 8);
      ctx.fill();

      // Warm setting sun perched near right horizon with smooth radial atmospheric corona
      const sunX = 955;
      const sunY = groundY - 178;
      const sunPulse = 1 + Math.sin(tSec * 1.4) * 0.03 + voice * 0.02;
      const sunCoronaR = 230 * sunPulse;
      const sunCorona = ctx.createRadialGradient(sunX, sunY, 44, sunX, sunY, sunCoronaR);
      sunCorona.addColorStop(0, "rgba(255, 238, 168, 0.68)");
      sunCorona.addColorStop(0.32, "rgba(255, 214, 122, 0.34)");
      sunCorona.addColorStop(0.68, "rgba(244, 166, 88, 0.10)");
      sunCorona.addColorStop(1, "rgba(244, 166, 88, 0)");
      ctx.fillStyle = sunCorona;
      ctx.fillRect(sunX - sunCoronaR, sunY - sunCoronaR, sunCoronaR * 2, sunCoronaR * 2);

      const sunCore = ctx.createRadialGradient(sunX - 10, sunY - 10, 8, sunX, sunY, 62);
      sunCore.addColorStop(0, "#FFF7D6");
      sunCore.addColorStop(0.65, "#FAD275");
      sunCore.addColorStop(1, "#F3B654");
      ctx.fillStyle = sunCore;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 60, 0, Math.PI * 2);
      ctx.fill();

      // Far layered low-rise city skyline (muted lavender-slate with subtle masjid dome & minaret accent)
      ctx.fillStyle = "#3E3B52";
      const farBuildings = [
        [0, 215, 130],
        [115, 290, 115],
        [218, 195, 100],
        [306, 260, 125],
        [420, 185, 110],
        [520, 275, 118],
        [626, 205, 108],
        [720, 295, 122],
        [832, 230, 110],
        [930, 195, 155],
      ];
      for (const [bx, bh, bw] of farBuildings) {
        ctx.fillRect(bx, groundY - bh, bw, bh + 8);
      }
      // Distant mosque dome & slender minaret silhouette nestled gracefully into the far skyline
      ctx.beginPath();
      ctx.arc(475, groundY - 185, 42, Math.PI, 0, false);
      ctx.fill();
      ctx.fillRect(422, groundY - 262, 12, 82);
      ctx.beginPath();
      ctx.moveTo(422, groundY - 262);
      ctx.lineTo(428, groundY - 284);
      ctx.lineTo(434, groundY - 262);
      ctx.closePath();
      ctx.fill();

      // Near layered dark indigo-slate city silhouette with clean stepped rooftops
      ctx.fillStyle = "#26283B";
      const nearBuildings = [
        [-10, 175, 118],
        [98, 228, 96],
        [184, 150, 88],
        [262, 245, 92],
        [345, 178, 86],
        [422, 128, 104],
        [516, 156, 86],
        [594, 216, 102],
        [688, 174, 90],
        [768, 222, 108],
        [868, 148, 88],
        [948, 208, 142],
      ];
      for (const [bx, bh, bw] of nearBuildings) {
        ctx.fillRect(bx, groundY - bh, bw, bh + 8);
      }

      // Warm lit flat apartment windows on select towers with subtle warm bloom
      const winSpots = [
        [124, 190], [150, 190], [124, 160],
        [286, 210], [312, 210], [286, 175],
        [624, 180], [652, 180], [624, 148],
        [794, 190], [824, 190], [978, 170],
      ];
      for (let i = 0; i < winSpots.length; i++) {
        const [wx, wy] = winSpots[i];
        const flicker = 0.34 + 0.08 * Math.sin(tSec * 1.3 + i * 1.7);
        ctx.fillStyle = `rgba(252, 212, 118, ${flicker.toFixed(3)})`;
        ctx.fillRect(wx, groundY - wy, 14, 18);
      }

      // Curved dark slate streetlamp on the right with 9-layer feathered volumetric warm light cone
      const lampX = 876;
      const lampTopY = groundY - 255;
      ctx.strokeStyle = "#3E4257";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lampX, groundY - 6);
      ctx.lineTo(lampX, lampTopY + 34);
      ctx.quadraticCurveTo(lampX, lampTopY, lampX - 54, lampTopY);
      ctx.stroke();

      const lampHeadX = lampX - 58;
      const lampHeadY = lampTopY + 6;
      const lampBreath = 0.94 + 0.06 * Math.sin(tSec * 2.1);

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // 9-layer feathered Gaussian-profile streetlamp volumetric cone (ZERO hard geometric triangle!)
      const coneLayers = 9;
      for (let li = 0; li < coneLayers; li++) {
        const frac = (li + 0.5) / coneLayers;
        const topHalf = 10 + (1 - frac) * 14;
        const botHalf = 62 + (1 - frac) * 96;
        const aTop = (0.042 + frac * 0.046) * lampBreath;
        const coneGrad = ctx.createLinearGradient(lampHeadX, lampHeadY, lampHeadX - 10, groundY + 18);
        coneGrad.addColorStop(0, `rgba(255, 236, 168, ${aTop.toFixed(4)})`);
        coneGrad.addColorStop(0.55, `rgba(255, 210, 112, ${(aTop * 0.42).toFixed(4)})`);
        coneGrad.addColorStop(1, "rgba(255, 206, 102, 0)");
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(lampHeadX - topHalf, lampHeadY);
        ctx.lineTo(lampHeadX + topHalf, lampHeadY);
        ctx.lineTo(lampHeadX + botHalf - 4, groundY + 14);
        ctx.lineTo(lampHeadX - botHalf - 10, groundY + 14);
        ctx.closePath();
        ctx.fill();
      }
      // Soft radial bulb halo
      const bulbHalo = ctx.createRadialGradient(lampHeadX, lampHeadY + 2, 3, lampHeadX, lampHeadY + 2, 54);
      bulbHalo.addColorStop(0, `rgba(255, 248, 212, ${(0.56 * lampBreath).toFixed(3)})`);
      bulbHalo.addColorStop(0.45, `rgba(253, 214, 118, ${(0.22 * lampBreath).toFixed(3)})`);
      bulbHalo.addColorStop(1, "rgba(253, 214, 118, 0)");
      ctx.fillStyle = bulbHalo;
      ctx.fillRect(lampHeadX - 54, lampHeadY - 52, 108, 108);
      ctx.restore();

      ctx.fillStyle = "#52576E";
      roundedRectPath(ctx, lampHeadX - 18, lampTopY - 8, 36, 14, 6);
      ctx.fill();
      ctx.fillStyle = "#FEF0B2";
      ctx.beginPath();
      ctx.ellipse(lampHeadX, lampTopY + 7, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sidewalk & curb ground plane (clean horizontal band at groundY)
      ctx.fillStyle = "#3C4054";
      ctx.fillRect(0, groundY - 26, W, 56);
      // Warm golden light pool reflected on the sidewalk directly beneath the streetlamp
      const walkPool = ctx.createRadialGradient(lampHeadX - 4, groundY + 2, 6, lampHeadX - 4, groundY + 2, 115);
      walkPool.addColorStop(0, "rgba(255, 224, 136, 0.24)");
      walkPool.addColorStop(0.6, "rgba(255, 206, 104, 0.08)");
      walkPool.addColorStop(1, "rgba(255, 206, 104, 0)");
      ctx.fillStyle = walkPool;
      ctx.beginPath();
      ctx.ellipse(lampHeadX - 4, groundY + 2, 115, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Curb highlight edge
      ctx.fillStyle = "#4D526A";
      ctx.fillRect(0, groundY - 26, W, 6);
      // Curb drop lip
      ctx.fillStyle = "#2E3142";
      ctx.fillRect(0, groundY + 30, W, 14);
      // Lower asphalt street extending cleanly to bottom
      const roadGrad = ctx.createLinearGradient(0, groundY + 44, 0, H);
      roadGrad.addColorStop(0, "#252838");
      roadGrad.addColorStop(0.55, "#1B1D2B");
      roadGrad.addColorStop(1, "#12141F");
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, groundY + 44, W, H - (groundY + 44));
      break;
    }

    // =========================================================================
    // 2. TANZIL PALM COURTYARD (Matches "THINK YOU'RE GENEROUS?")
    // =========================================================================
    case "tanzil_palm_courtyard": {
      // Deep twilight indigo sky with warm moonlit horizon haze
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#12162E");
      sky.addColorStop(0.45, "#222446");
      sky.addColorStop(0.84, "#3A335C");
      sky.addColorStop(1, "#534064");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft nocturnal atmospheric horizon glow rising behind palm silhouettes
      const haze = ctx.createRadialGradient(cx, groundY - 240, 40, cx, groundY - 220, 560);
      haze.addColorStop(0, "rgba(186, 152, 214, 0.14)");
      haze.addColorStop(0.6, "rgba(116, 98, 168, 0.06)");
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, groundY - 760, W, 560);

      // Crisp twinkling stars with soft starlight glow cores in upper sky
      for (let i = 0; i < 28; i++) {
        const sx = 65 + ((i * 193) % 950);
        const sy = 185 + ((i * 131) % 445);
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.1 + i * 1.4));
        if (i % 4 === 0) {
          const sg = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 12);
          sg.addColorStop(0, `rgba(255, 244, 206, ${(0.32 * tw).toFixed(3)})`);
          sg.addColorStop(1, "rgba(255, 244, 206, 0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, 12, 0, Math.PI * 2);
          ctx.fill();
        }
        drawFourPointStar(ctx, sx, sy, 3.2 + (i % 3) * 1.6, tw * 0.82, "#FFF4CE");
      }

      // Gently swaying dark palm tree silhouettes rising behind the courtyard wall
      const sway1 = Math.sin(tSec * 1.1) * 0.06;
      const sway2 = Math.sin(tSec * 1.1 + 1.4) * 0.065;
      drawPalmTreeSilhouette(ctx, 185, groundY - 120, 420, -45, sway1, "#171A33");
      drawPalmTreeSilhouette(ctx, 355, groundY - 130, 480, 28, sway2, "#1B1E3A");
      drawPalmTreeSilhouette(ctx, 735, groundY - 130, 470, -24, -sway1, "#1B1E3A");
      drawPalmTreeSilhouette(ctx, 915, groundY - 120, 415, 42, -sway2, "#171A33");

      // Layered pointed Islamic archway courtyard wall
      const wallTopY = groundY - 260;
      const wallGrad = ctx.createLinearGradient(0, wallTopY, 0, groundY);
      wallGrad.addColorStop(0, "#343150");
      wallGrad.addColorStop(1, "#26243D");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, wallTopY, W, 268);
      // Crenelated / stepped top trim strip with delicate moonlit bevel
      ctx.fillStyle = "#464266";
      ctx.fillRect(0, wallTopY, W, 12);
      ctx.fillStyle = "rgba(255, 240, 200, 0.12)";
      ctx.fillRect(0, wallTopY, W, 3);

      // 7 crisp pointed Islamic arched niches along the courtyard wall with warm feathered lantern glow!
      const archCount = 7;
      const archSpacing = 152;
      const startArchX = 84;
      for (let i = 0; i < archCount; i++) {
        const ax = startArchX + i * archSpacing;
        ctx.fillStyle = "#19182C";
        pointedArchPath(ctx, ax, groundY - 10, 92, 182);
        ctx.fill();

        const glowA = 0.42 + 0.14 * Math.sin(tSec * 1.6 + i);
        // Feathered warm interior lantern spill radiating softly inside each pointed niche
        const nicheGlow = ctx.createRadialGradient(ax, groundY - 118, 4, ax, groundY - 105, 68);
        nicheGlow.addColorStop(0, `rgba(255, 236, 168, ${(glowA * 0.65).toFixed(3)})`);
        nicheGlow.addColorStop(0.5, `rgba(246, 196, 84, ${(glowA * 0.22).toFixed(3)})`);
        nicheGlow.addColorStop(1, "rgba(246, 196, 84, 0)");
        ctx.fillStyle = nicheGlow;
        ctx.beginPath();
        ctx.arc(ax, groundY - 105, 68, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(253, 224, 128, ${clamp01(glowA + 0.22).toFixed(3)})`;
        pointedArchPath(ctx, ax, groundY - 108, 22, 38);
        ctx.fill();
      }

      // Small flanking flat-vector sanctuary pavilions at left & right edges (harmonized dusk shading)
      const drawMiniHouse = (hx: number, hy: number) => {
        ctx.fillStyle = "#B8B0A6";
        ctx.fillRect(hx - 34, hy - 54, 68, 54);
        ctx.fillStyle = "#968E87";
        ctx.fillRect(hx + 6, hy - 54, 28, 54);
        ctx.fillStyle = "#35304A";
        ctx.beginPath();
        ctx.moveTo(hx - 42, hy - 52);
        ctx.lineTo(hx, hy - 86);
        ctx.lineTo(hx + 42, hy - 52);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#F3CA72";
        roundedRectPath(ctx, hx - 10, hy - 30, 20, 30, 8);
        ctx.fill();
      };
      drawMiniHouse(94, groundY - 8);
      drawMiniHouse(975, groundY - 8);

      // Warm muted plum-brown courtyard terrace extending downward with subtle warm lantern bounce
      const floorG = ctx.createLinearGradient(0, groundY - 12, 0, H);
      floorG.addColorStop(0, "#503E49");
      floorG.addColorStop(0.28, "#3F303B");
      floorG.addColorStop(0.65, "#281F29");
      floorG.addColorStop(1, "#18131B");
      ctx.fillStyle = floorG;
      ctx.fillRect(0, groundY - 12, W, H - (groundY - 12));
      ctx.fillStyle = "#695462";
      ctx.fillRect(0, groundY - 12, W, 5);
      break;
    }

    // =========================================================================
    // 3. TANZIL DESERT WELL (Matches "YOU'VE SINNED TOO MUCH")
    // =========================================================================
    case "tanzil_desert_well": {
      // Golden ochre-amber desert sky with atmospheric depth
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#A9712D");
      sky.addColorStop(0.36, "#CF9647");
      sky.addColorStop(0.76, "#EAC075");
      sky.addColorStop(1, "#F5D799");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Smooth warm atmospheric solar corona (replaces harsh jagged straight-line starburst!)
      const sunX = 845;
      const sunY = 585;
      const pulse = 1 + Math.sin(tSec * 1.5) * 0.032;
      const outerCoronaR = 250 * pulse;
      const coronaG = ctx.createRadialGradient(sunX, sunY, 52, sunX, sunY, outerCoronaR);
      coronaG.addColorStop(0, "rgba(255, 250, 224, 0.72)");
      coronaG.addColorStop(0.28, "rgba(255, 238, 178, 0.36)");
      coronaG.addColorStop(0.62, "rgba(250, 210, 126, 0.12)");
      coronaG.addColorStop(1, "rgba(250, 210, 126, 0)");
      ctx.fillStyle = coronaG;
      ctx.fillRect(sunX - outerCoronaR, sunY - outerCoronaR, outerCoronaR * 2, outerCoronaR * 2);

      const sunDiskG = ctx.createRadialGradient(sunX - 12, sunY - 12, 8, sunX, sunY, 72);
      sunDiskG.addColorStop(0, "#FFFDF2");
      sunDiskG.addColorStop(0.7, "#FFF4CB");
      sunDiskG.addColorStop(1, "#F9DE96");
      ctx.fillStyle = sunDiskG;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
      ctx.fill();

      // Far rolling ochre desert dunes with sunlit crest highlight
      const farDuneG = ctx.createLinearGradient(0, groundY - 195, 0, groundY + 40);
      farDuneG.addColorStop(0, "#D39A4A");
      farDuneG.addColorStop(1, "#BC8237");
      ctx.fillStyle = farDuneG;
      ctx.beginPath();
      ctx.moveTo(0, groundY - 40);
      ctx.quadraticCurveTo(180, groundY - 195, 380, groundY - 105);
      ctx.quadraticCurveTo(610, groundY - 190, 820, groundY - 115);
      ctx.quadraticCurveTo(960, groundY - 165, W, groundY - 95);
      ctx.lineTo(W, groundY + 40);
      ctx.lineTo(0, groundY + 40);
      ctx.closePath();
      ctx.fill();

      // Midground shaded dune ridge
      const midDuneG = ctx.createLinearGradient(0, groundY - 140, 0, groundY + 60);
      midDuneG.addColorStop(0, "#B87E36");
      midDuneG.addColorStop(1, "#9B6627");
      ctx.fillStyle = midDuneG;
      ctx.beginPath();
      ctx.moveTo(0, groundY - 78);
      ctx.quadraticCurveTo(260, groundY - 140, 520, groundY - 72);
      ctx.quadraticCurveTo(790, groundY - 138, W, groundY - 62);
      ctx.lineTo(W, groundY + 60);
      ctx.lineTo(0, groundY + 60);
      ctx.closePath();
      ctx.fill();

      // Sunlit desert ground plane
      const sandG = ctx.createLinearGradient(0, groundY - 45, 0, H);
      sandG.addColorStop(0, "#D7A459");
      sandG.addColorStop(0.28, "#C28E45");
      sandG.addColorStop(0.62, "#875C28");
      sandG.addColorStop(1, "#3A2611");
      ctx.fillStyle = sandG;
      ctx.fillRect(0, groundY - 45, W, H - (groundY - 45));

      // Draped Bedouin desert tent on left with graceful sloped canopy, warm sunlit rim & guy-rope
      ctx.save();
      const tentBaseY = groundY - 14;
      // Soft ground shadow beneath tent
      ctx.fillStyle = "rgba(58, 36, 14, 0.28)";
      ctx.beginPath();
      ctx.ellipse(130, tentBaseY + 6, 165, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Main draped dark umber-plum tent canopy with gentle catenary roof sag
      const tentG = ctx.createLinearGradient(0, tentBaseY - 175, 290, tentBaseY);
      tentG.addColorStop(0, "#3D242B");
      tentG.addColorStop(0.6, "#2C1820");
      tentG.addColorStop(1, "#201117");
      ctx.fillStyle = tentG;
      ctx.beginPath();
      ctx.moveTo(-10, tentBaseY - 142);
      ctx.quadraticCurveTo(45, tentBaseY - 150, 92, tentBaseY - 178);
      ctx.quadraticCurveTo(165, tentBaseY - 154, 236, tentBaseY - 168);
      ctx.lineTo(292, tentBaseY - 122);
      ctx.lineTo(272, tentBaseY);
      ctx.lineTo(-10, tentBaseY);
      ctx.closePath();
      ctx.fill();
      // Sunlit golden ridge rim highlight along right-facing tent crest
      ctx.strokeStyle = "rgba(246, 206, 134, 0.42)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(92, tentBaseY - 178);
      ctx.quadraticCurveTo(165, tentBaseY - 154, 236, tentBaseY - 168);
      ctx.lineTo(292, tentBaseY - 122);
      ctx.stroke();
      // Subtle woven Sadu crimson-ochre trim band along lower valance
      ctx.fillStyle = "rgba(176, 68, 72, 0.82)";
      ctx.fillRect(0, tentBaseY - 26, 272, 7);
      ctx.fillStyle = "rgba(236, 196, 118, 0.55)";
      ctx.fillRect(0, tentBaseY - 19, 272, 3);
      // Guy-rope staked into desert sand
      ctx.strokeStyle = "rgba(92, 62, 36, 0.65)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(290, tentBaseY - 122);
      ctx.lineTo(334, tentBaseY + 2);
      ctx.stroke();
      ctx.restore();

      // Carved stone well on right-center with timber A-frame pulley & rope!
      const wellX = 810;
      const wellY = groundY - 10;
      const wellW = 190;
      const wellH = 112;
      // Timber upright posts & crossbeam behind well rim
      ctx.fillStyle = "#6E4728";
      ctx.fillRect(wellX - wellW * 0.44, wellY - wellH - 96, 12, 102);
      ctx.fillRect(wellX + wellW * 0.44 - 12, wellY - wellH - 96, 12, 102);
      ctx.fillStyle = "#855834";
      roundedRectPath(ctx, wellX - wellW * 0.50, wellY - wellH - 104, wellW, 14, 4);
      ctx.fill();
      // Wooden rope roller & hemp rope descending into well
      ctx.fillStyle = "#56351C";
      roundedRectPath(ctx, wellX - 24, wellY - wellH - 86, 48, 12, 5);
      ctx.fill();
      ctx.strokeStyle = "#D6B278";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(wellX, wellY - wellH - 74);
      ctx.lineTo(wellX + Math.sin(tSec * 1.4) * 3, wellY - wellH + 4);
      ctx.stroke();

      // Ground shadow
      ctx.fillStyle = "rgba(58, 36, 14, 0.36)";
      ctx.beginPath();
      ctx.ellipse(wellX, wellY + 10, wellW * 0.64, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      // Well cylinder body with smooth warm-sunlit-to-cool-shadow cylindrical shading
      const wellGrad = ctx.createLinearGradient(wellX - wellW / 2, wellY - wellH, wellX + wellW / 2, wellY);
      wellGrad.addColorStop(0, "#777B85");
      wellGrad.addColorStop(0.55, "#9498A2");
      wellGrad.addColorStop(0.88, "#B4B1AA");
      wellGrad.addColorStop(1, "#8A8A8E");
      ctx.fillStyle = wellGrad;
      ctx.beginPath();
      ctx.moveTo(wellX - wellW / 2, wellY - wellH);
      ctx.lineTo(wellX + wellW / 2, wellY - wellH);
      ctx.lineTo(wellX + wellW / 2, wellY - 10);
      ctx.ellipse(wellX, wellY - 10, wellW / 2, 20, 0, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      // Crisp carved stone brick courses
      ctx.strokeStyle = "rgba(68, 71, 80, 0.62)";
      ctx.lineWidth = 2.4;
      for (let row = 1; row <= 3; row++) {
        const ry = wellY - wellH + row * 27;
        ctx.beginPath();
        ctx.ellipse(wellX, ry, wellW / 2, 15, 0, 0.04 * Math.PI, 0.96 * Math.PI);
        ctx.stroke();
      }
      for (let col = -2; col <= 2; col++) {
        const bx = wellX + col * 34;
        ctx.beginPath();
        ctx.moveTo(bx, wellY - wellH + 14);
        ctx.lineTo(bx, wellY - 8);
        ctx.stroke();
      }
      // Well top rim with sunlit warm bevel & dark water opening with animated shimmer
      ctx.fillStyle = "#B5B3AC";
      ctx.beginPath();
      ctx.ellipse(wellX, wellY - wellH, wellW / 2 + 6, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1B212A";
      ctx.beginPath();
      ctx.ellipse(wellX, wellY - wellH, wellW / 2 - 14, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(147, 218, 252, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(wellX, wellY - wellH + 2, 26 + Math.sin(tSec * 2.2) * 8, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    // =========================================================================
    // 4. TANZIL LAYERED FLAMES (Matches "YOU THINK HELL IS RED?")
    // =========================================================================
    case "tanzil_layered_flames": {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#630A05");
      bg.addColorStop(0.45, "#9A150B");
      bg.addColorStop(0.85, "#640D07");
      bg.addColorStop(1, "#220503");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft volumetric incandescent heat glow behind the flame tongues
      const heatGlow = ctx.createRadialGradient(cx, groundY - 120, 40, cx, groundY - 100, 680);
      heatGlow.addColorStop(0, "rgba(255, 168, 42, 0.36)");
      heatGlow.addColorStop(0.55, "rgba(218, 54, 16, 0.16)");
      heatGlow.addColorStop(1, "rgba(120, 14, 8, 0)");
      ctx.fillStyle = heatGlow;
      ctx.fillRect(0, groundY - 780, W, 820);

      // 4 organic billowing S-curved flame bands (cubic Bezier tongues — ZERO sharp sawtooth triangles!)
      const drawBillowingFlameLayer = (
        baseY: number,
        peaks: number[],
        colorBot: string,
        colorTop: string,
        speed: number,
        phaseOffset: number,
        amp: number,
      ) => {
        const maxPeak = Math.max(...peaks);
        const fGrad = ctx.createLinearGradient(0, baseY - maxPeak - amp * 2, 0, baseY + 30);
        fGrad.addColorStop(0, colorTop);
        fGrad.addColorStop(1, colorBot);
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.moveTo(-30, H);
        ctx.lineTo(-30, baseY - peaks[0] * 0.25);

        const step = (W + 60) / (peaks.length - 1);
        for (let i = 1; i < peaks.length; i += 2) {
          const prevX = -30 + (i - 1) * step;
          const prevY = baseY - peaks[i - 1] * 0.26;
          const tipBaseX = -30 + i * step;
          const nextIdx = Math.min(peaks.length - 1, i + 1);
          const nextX = -30 + nextIdx * step;
          const nextY = baseY - peaks[nextIdx] * 0.26;

          const sway = Math.sin(tSec * speed + i * 1.35 + phaseOffset) * amp;
          const sway2 = Math.sin(tSec * (speed * 1.45) + i * 2.1 + phaseOffset) * (amp * 0.45);
          const tipLift = Math.cos(tSec * (speed * 1.18) + i * 2.0 + phaseOffset) * (amp * 1.35);
          const tipX = tipBaseX + sway;
          const tipY = baseY - peaks[i] - tipLift;

          // Left rising S-curve belly into licking flame tip
          ctx.bezierCurveTo(
            prevX + step * 0.14 - sway2 * 0.5,
            prevY - (prevY - tipY) * 0.42,
            tipX - step * 0.34 + sway2,
            tipY + (prevY - tipY) * 0.36,
            tipX,
            tipY,
          );
          // Right descending S-curve back down to next trough
          ctx.bezierCurveTo(
            tipX + step * 0.28 + sway2,
            tipY + (nextY - tipY) * 0.38,
            nextX - step * 0.14 - sway2 * 0.4,
            nextY - (nextY - tipY) * 0.40,
            nextX,
            nextY,
          );
        }
        ctx.lineTo(W + 30, H);
        ctx.closePath();
        ctx.fill();
      };

      // Layer 1 (tallest back crimson tongues rising organically from groundY)
      drawBillowingFlameLayer(
        groundY + 12,
        [140, 565, 120, 680, 155, 735, 135, 645, 115, 545, 125],
        "#A6190C",
        "#D82C14",
        2.3,
        0.0,
        24,
      );
      // Layer 2 (fiery vermilion-orange billowing tongues)
      drawBillowingFlameLayer(
        groundY + 18,
        [100, 445, 92, 548, 118, 515, 98, 585, 112, 445, 100],
        "#CC3810",
        "#EE5B16",
        3.0,
        1.1,
        20,
      );
      // Layer 3 (bright amber-orange front tongues)
      drawBillowingFlameLayer(
        groundY + 24,
        [80, 325, 72, 405, 94, 438, 76, 372, 84, 330, 80],
        "#E56C14",
        "#FA9B22",
        3.7,
        2.3,
        16,
      );
      // Layer 4 (incandescent golden-ivory inner flame core)
      drawBillowingFlameLayer(
        groundY + 28,
        [52, 215, 56, 268, 66, 245, 52, 286, 60, 205, 52],
        "#F5A824",
        "#FDE26C",
        4.3,
        3.6,
        12,
      );

      // Rich dark volcanic floor plane cleanly below groundY so flames roar behind & sub-labels/captions pop!
      const lavaFloor = ctx.createLinearGradient(0, groundY, 0, H);
      lavaFloor.addColorStop(0, "#3D0D08");
      lavaFloor.addColorStop(0.22, "#240705");
      lavaFloor.addColorStop(0.65, "#150403");
      lavaFloor.addColorStop(1, "#0B0202");
      ctx.fillStyle = lavaFloor;
      ctx.fillRect(0, groundY, W, H - groundY);
      // Soft feathered warm ember bounce on ground horizon
      const rimGlow = ctx.createLinearGradient(0, groundY, 0, groundY + 46);
      rimGlow.addColorStop(0, "rgba(252, 162, 42, 0.44)");
      rimGlow.addColorStop(0.5, "rgba(220, 72, 18, 0.14)");
      rimGlow.addColorStop(1, "rgba(220, 72, 18, 0)");
      ctx.fillStyle = rimGlow;
      ctx.fillRect(0, groundY, W, 46);

      // Rising glowing ember sparks with soft radial halos (C∞ sin^2 boundary fade)
      for (let i = 0; i < 20; i++) {
        const cycle = ((tSec * (0.36 + (i % 3) * 0.08) + i / 20) % 1 + 1) % 1;
        const ex = 75 + ((i * 197) % 930) + Math.sin(tSec * 2.4 + i) * 26;
        const ey = groundY + 30 - cycle * 690;
        const env = Math.sin(cycle * Math.PI);
        const alpha = env * env * 0.92;
        if (alpha < 0.01) continue;
        const r = 3.2 + (i % 3) * 1.4;
        const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, r * 3.6);
        eg.addColorStop(0, `rgba(255, 248, 198, ${alpha.toFixed(3)})`);
        eg.addColorStop(0.45, `rgba(251, 146, 60, ${(alpha * 0.45).toFixed(3)})`);
        eg.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    // =========================================================================
    // 5. TANZIL HOME DOORWAY (Matches "DUA FOR LEAVING THE HOUSE")
    // =========================================================================
    case "tanzil_home_doorway": {
      // Warm plastered stucco exterior facade with gentle architectural ambient top shading (zero muddy bar!)
      const wallGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      wallGrad.addColorStop(0, "#5E5546");
      wallGrad.addColorStop(0.18, "#8F836D");
      wallGrad.addColorStop(0.34, "#B5A88F");
      wallGrad.addColorStop(0.80, "#BFB299");
      wallGrad.addColorStop(1, "#A89B82");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural cornice ledge near top of stucco wall
      ctx.fillStyle = "#8C806A";
      ctx.fillRect(0, 560, W, 14);
      ctx.fillStyle = "rgba(255, 248, 232, 0.25)";
      ctx.fillRect(0, 558, W, 3);
      ctx.fillStyle = "rgba(58, 50, 38, 0.28)";
      ctx.fillRect(0, 574, W, 12);

      // Centered large arched doorway frame (recessed double-beveled carved limestone trim)
      const doorW = 365;
      const doorH = 485;
      ctx.fillStyle = "#857965";
      ctx.beginPath();
      ctx.moveTo(cx - doorW / 2 - 26, groundY + 6);
      ctx.lineTo(cx - doorW / 2 - 26, groundY - doorH + 175);
      ctx.arc(cx, groundY - doorH + 175, doorW / 2 + 26, Math.PI, 0, false);
      ctx.lineTo(cx + doorW / 2 + 26, groundY + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#6F6452";
      ctx.beginPath();
      ctx.moveTo(cx - doorW / 2 - 11, groundY + 6);
      ctx.lineTo(cx - doorW / 2 - 11, groundY - doorH + 175);
      ctx.arc(cx, groundY - doorH + 175, doorW / 2 + 11, Math.PI, 0, false);
      ctx.lineTo(cx + doorW / 2 + 11, groundY + 6);
      ctx.closePath();
      ctx.fill();

      // Deep serene interior doorway threshold with subtle warm sanctuary hall depth gradient
      const doorIntG = ctx.createRadialGradient(cx, groundY - 220, 24, cx, groundY - 190, 280);
      doorIntG.addColorStop(0, "#3D3A30");
      doorIntG.addColorStop(0.55, "#2A2B25");
      doorIntG.addColorStop(1, "#1C1E1A");
      ctx.fillStyle = doorIntG;
      ctx.beginPath();
      ctx.moveTo(cx - doorW / 2, groundY + 6);
      ctx.lineTo(cx - doorW / 2, groundY - doorH + 175);
      ctx.arc(cx, groundY - doorH + 175, doorW / 2, Math.PI, 0, false);
      ctx.lineTo(cx + doorW / 2, groundY + 6);
      ctx.closePath();
      ctx.fill();

      // Inner doorway subtle depth shadow band on left jamb
      ctx.fillStyle = "rgba(18, 20, 16, 0.55)";
      ctx.fillRect(cx - doorW / 2, groundY - doorH + 175, 26, doorH - 170);

      // Warm glowing wall sconce lantern on left of doorway with soft radial bloom
      const plaqueX = cx - doorW / 2 - 110;
      const plaqueY = groundY - 315;
      const sconceGlow = ctx.createRadialGradient(plaqueX, plaqueY, 6, plaqueX, plaqueY, 76);
      sconceGlow.addColorStop(0, "rgba(255, 236, 165, 0.44)");
      sconceGlow.addColorStop(0.55, "rgba(244, 206, 114, 0.14)");
      sconceGlow.addColorStop(1, "rgba(244, 206, 114, 0)");
      ctx.fillStyle = sconceGlow;
      ctx.beginPath();
      ctx.arc(plaqueX, plaqueY, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#6B604E";
      roundedRectPath(ctx, plaqueX - 24, plaqueY - 28, 48, 56, 6);
      ctx.fill();
      ctx.fillStyle = "#FCE39A";
      roundedRectPath(ctx, plaqueX - 14, plaqueY - 18, 28, 36, 4);
      ctx.fill();

      // Warm arched gridded side window on the right with subtle warm stucco halo
      const winX = cx + doorW / 2 + 130;
      const winW = 148;
      const winH = 210;
      const winBotY = groundY - 135;
      const winHalo = ctx.createRadialGradient(winX, winBotY - 95, 20, winX, winBotY - 95, 165);
      winHalo.addColorStop(0, "rgba(255, 228, 148, 0.28)");
      winHalo.addColorStop(0.6, "rgba(244, 202, 112, 0.10)");
      winHalo.addColorStop(1, "rgba(244, 202, 112, 0)");
      ctx.fillStyle = winHalo;
      ctx.fillRect(winX - 165, winBotY - 260, 330, 330);

      ctx.fillStyle = "#665B48";
      ctx.beginPath();
      ctx.moveTo(winX - winW / 2 - 10, winBotY + 12);
      ctx.lineTo(winX - winW / 2 - 10, winBotY - winH + 74);
      ctx.arc(winX, winBotY - winH + 74, winW / 2 + 10, Math.PI, 0, false);
      ctx.lineTo(winX + winW / 2 + 10, winBotY + 12);
      ctx.closePath();
      ctx.fill();

      const winGlow = 0.88 + Math.sin(tSec * 1.5) * 0.08;
      ctx.fillStyle = `rgba(246, 212, 128, ${winGlow})`;
      ctx.beginPath();
      ctx.moveTo(winX - winW / 2, winBotY);
      ctx.lineTo(winX - winW / 2, winBotY - winH + 74);
      ctx.arc(winX, winBotY - winH + 74, winW / 2, Math.PI, 0, false);
      ctx.lineTo(winX + winW / 2, winBotY);
      ctx.closePath();
      ctx.fill();

      // Wooden muntin window grid lines
      ctx.strokeStyle = "#6B5E48";
      ctx.lineWidth = 6;
      for (let gx = -1; gx <= 1; gx++) {
        ctx.beginPath();
        ctx.moveTo(winX + gx * 36, winBotY - winH + 14);
        ctx.lineTo(winX + gx * 36, winBotY);
        ctx.stroke();
      }
      for (let gy = 1; gy <= 3; gy++) {
        ctx.beginPath();
        ctx.moveTo(winX - winW / 2, winBotY - gy * 46);
        ctx.lineTo(winX + winW / 2, winBotY - gy * 46);
        ctx.stroke();
      }
      // Stone window sill
      ctx.fillStyle = "#8C806B";
      roundedRectPath(ctx, winX - winW / 2 - 18, winBotY + 4, winW + 36, 16, 4);
      ctx.fill();

      // Lush flat-vector green potted plant bottom-left (gently swaying leaves!)
      const plantX = 148;
      const plantBaseY = groundY + 12;
      const leafSway = Math.sin(tSec * 1.8) * 0.05;
      const leaves = [
        { a: -1.95, len: 135, c: "#236851" },
        { a: -1.55, len: 162, c: "#2E8265" },
        { a: -1.18, len: 145, c: "#3B9A78" },
        { a: -2.25, len: 112, c: "#2A775D" },
        { a: -0.82, len: 118, c: "#236851" },
      ];
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        const a = lf.a + leafSway * (i % 2 === 0 ? 1 : -1);
        const ex = plantX + Math.cos(a) * lf.len;
        const ey = plantBaseY - 70 + Math.sin(a) * lf.len;
        const mx = (plantX + ex) * 0.5;
        const my = (plantBaseY - 70 + ey) * 0.5;
        const nx = -(ey - (plantBaseY - 70)) * 0.22;
        const ny = (ex - plantX) * 0.22;
        ctx.fillStyle = lf.c;
        ctx.beginPath();
        ctx.moveTo(plantX, plantBaseY - 70);
        ctx.quadraticCurveTo(mx + nx, my + ny, ex, ey);
        ctx.quadraticCurveTo(mx - nx, my - ny, plantX, plantBaseY - 70);
        ctx.closePath();
        ctx.fill();
      }
      // Terracotta / stone plant pot with contact shadow
      ctx.fillStyle = "rgba(38, 30, 22, 0.30)";
      ctx.beginPath();
      ctx.ellipse(plantX, plantBaseY + 2, 46, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8C5A40";
      ctx.beginPath();
      ctx.moveTo(plantX - 48, plantBaseY - 76);
      ctx.lineTo(plantX + 48, plantBaseY - 76);
      ctx.lineTo(plantX + 34, plantBaseY);
      ctx.lineTo(plantX - 34, plantBaseY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#764A34";
      roundedRectPath(ctx, plantX - 54, plantBaseY - 88, 108, 16, 5);
      ctx.fill();

      // Warm stone entryway floor extending down with soft warm window light spill
      const floorG = ctx.createLinearGradient(0, groundY, 0, H);
      floorG.addColorStop(0, "#756C5E");
      floorG.addColorStop(0.28, "#595247");
      floorG.addColorStop(0.65, "#322E28");
      floorG.addColorStop(1, "#1C1915");
      ctx.fillStyle = floorG;
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.fillStyle = "#8C8170";
      ctx.fillRect(0, groundY, W, 6);

      const winFloorSpill = ctx.createRadialGradient(winX - 18, groundY + 42, 12, winX - 18, groundY + 42, 165);
      winFloorSpill.addColorStop(0, "rgba(255, 226, 146, 0.22)");
      winFloorSpill.addColorStop(0.6, "rgba(244, 202, 112, 0.07)");
      winFloorSpill.addColorStop(1, "rgba(244, 202, 112, 0)");
      ctx.fillStyle = winFloorSpill;
      ctx.beginPath();
      ctx.ellipse(winX - 18, groundY + 42, 165, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // =========================================================================
    // 6. TANZIL TEAL COUNTER ROOM (Matches "CHECK YOUR NAILS")
    // =========================================================================
    case "tanzil_teal_counter_room": {
      // Moody deep teal tiled/brick interior wall with soft studio vignette
      const bg = ctx.createRadialGradient(cx, 820, 90, cx, 860, 1080);
      bg.addColorStop(0, "#235765");
      bg.addColorStop(0.55, "#153842");
      bg.addColorStop(1, "#0B1E25");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Crisp brick tile grout pattern
      const tileW = 128;
      const tileH = 74;
      ctx.strokeStyle = "rgba(8, 22, 28, 0.44)";
      ctx.lineWidth = 3;
      for (let row = 0; row * tileH < groundY + 40; row++) {
        const y = row * tileH;
        const offsetX = row % 2 === 0 ? 0 : tileW / 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();

        for (let col = -1; col * tileW < W + tileW; col++) {
          const x = col * tileW + offsetX;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + tileH);
          ctx.stroke();

          // Subtle lighter teal ceramic tile highlight for crisp depth
          if ((row * 7 + col * 3) % 5 === 0) {
            ctx.fillStyle = "rgba(75, 152, 168, 0.11)";
            ctx.fillRect(x + 3, y + 3, tileW - 6, tileH - 6);
          }
        }
      }

      // Soft warm overhead sanctuary light pool focusing subtly behind storyteller
      const roomBreath = 0.94 + 0.06 * Math.sin(tSec * 1.6);
      const studioSpot = ctx.createRadialGradient(cx, groundY - 260, 40, cx, groundY - 190, 480);
      studioSpot.addColorStop(0, `rgba(176, 232, 236, ${(0.16 * roomBreath).toFixed(3)})`);
      studioSpot.addColorStop(0.5, `rgba(74, 156, 170, ${(0.07 * roomBreath).toFixed(3)})`);
      studioSpot.addColorStop(1, "rgba(10, 28, 34, 0)");
      ctx.fillStyle = studioSpot;
      ctx.fillRect(0, groundY - 720, W, 740);

      // Architectural wooden/stone baseboard trim along ground horizon
      ctx.fillStyle = "#19434F";
      ctx.fillRect(0, groundY - 22, W, 22);
      ctx.fillStyle = "rgba(148, 214, 224, 0.18)";
      ctx.fillRect(0, groundY - 22, W, 3);

      // Clean slate tiled floor below groundY with subtle center light reflection
      const floorG = ctx.createLinearGradient(0, groundY, 0, H);
      floorG.addColorStop(0, "#12303A");
      floorG.addColorStop(0.45, "#0C2128");
      floorG.addColorStop(1, "#071419");
      ctx.fillStyle = floorG;
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.fillStyle = "#2E6D7C";
      ctx.fillRect(0, groundY, W, 5);

      const floorGlow = ctx.createRadialGradient(cx, groundY + 12, 16, cx, groundY + 12, 240);
      floorGlow.addColorStop(0, "rgba(140, 212, 222, 0.12)");
      floorGlow.addColorStop(1, "rgba(140, 212, 222, 0)");
      ctx.fillStyle = floorGlow;
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 12, 240, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // =========================================================================
    // 7. TANZIL NIGHT MASJID (Matches "STOP DON'T WALK INTO THE MASJID")
    // =========================================================================
    case "tanzil_night_masjid": {
      // Deep midnight indigo sky
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#091324");
      sky.addColorStop(0.48, "#12243E");
      sky.addColorStop(0.85, "#1C3556");
      sky.addColorStop(1, "#274770");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Twinkling flat stars with soft starlight glow blooms on primary stars
      for (let i = 0; i < 32; i++) {
        const sx = 60 + ((i * 179) % 940);
        const sy = 175 + ((i * 127) % 480);
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.0 + i * 1.3));
        if (i % 5 === 0) {
          const sg = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 13);
          sg.addColorStop(0, `rgba(255, 247, 214, ${(0.34 * tw).toFixed(3)})`);
          sg.addColorStop(1, "rgba(255, 247, 214, 0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        drawFourPointStar(ctx, sx, sy, 3.0 + (i % 3) * 1.5, tw * 0.88, "#FFF7D6");
      }

      // Glowing golden crescent moon in upper-right sky with wide unclipped volumetric moonlight aura
      const moonX = 835;
      const moonY = 535;
      const moonR = 148 + Math.sin(tSec * 1.4) * 6;
      const moonHalo = ctx.createRadialGradient(moonX - 6, moonY + 4, 18, moonX, moonY, moonR);
      moonHalo.addColorStop(0, "rgba(255, 232, 146, 0.34)");
      moonHalo.addColorStop(0.38, "rgba(247, 206, 94, 0.14)");
      moonHalo.addColorStop(0.72, "rgba(247, 206, 94, 0.04)");
      moonHalo.addColorStop(1, "rgba(247, 206, 94, 0)");
      ctx.fillStyle = moonHalo;
      ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

      ctx.save();
      ctx.translate(moonX, moonY);
      ctx.rotate(-0.35);
      ctx.fillStyle = "#FBE07B";
      ctx.beginPath();
      // Outer left arc of crescent
      ctx.arc(0, 0, 44, -Math.PI * 0.42, Math.PI * 0.42, true);
      // Inner curved hollow returning back cleanly to top horn
      ctx.quadraticCurveTo(-10, 0, Math.cos(-Math.PI * 0.42) * 44, Math.sin(-Math.PI * 0.42) * 44);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Subtle drifting flat night clouds (spaced cleanly clear of both minaret finials)
      ctx.fillStyle = "rgba(56, 92, 134, 0.24)";
      const clX = Math.sin(tSec * 0.22) * 20;
      roundedRectPath(ctx, 255 + clX, 588, 210, 20, 10);
      ctx.fill();
      roundedRectPath(ctx, 610 - clX, 668, 220, 18, 9);
      ctx.fill();

      // Flat-vector Mosque Silhouette (Tall minaret + banded teal-blue dome + illuminated archway!)
      const mCx = cx + 25;
      // Left & right slender minarets
      const drawMinaret = (mx: number, h: number) => {
        ctx.fillStyle = "#1D3654";
        ctx.fillRect(mx - 22, groundY - h, 44, h);
        // Right-half 2-tone flat shade
        ctx.fillStyle = "#162A43";
        ctx.fillRect(mx + 2, groundY - h, 20, h);
        // Balcony band with warm lantern accent
        ctx.fillStyle = "#2C4F78";
        roundedRectPath(ctx, mx - 30, groundY - h + 65, 60, 14, 4);
        ctx.fill();
        ctx.fillStyle = "rgba(253, 224, 128, 0.42)";
        ctx.fillRect(mx - 14, groundY - h + 58, 28, 7);
        // Pointed spire top
        ctx.fillStyle = "#234266";
        ctx.beginPath();
        ctx.moveTo(mx - 22, groundY - h);
        ctx.quadraticCurveTo(mx, groundY - h - 68, mx, groundY - h - 78);
        ctx.quadraticCurveTo(mx, groundY - h - 68, mx + 22, groundY - h);
        ctx.closePath();
        ctx.fill();
        // Gold finial
        ctx.strokeStyle = "#F6C84C";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(mx, groundY - h - 78);
        ctx.lineTo(mx, groundY - h - 104);
        ctx.stroke();
        ctx.fillStyle = "#FDE07A";
        ctx.beginPath();
        ctx.arc(mx, groundY - h - 108, 6, 0, Math.PI * 2);
        ctx.fill();
      };
      drawMinaret(185, 420);
      drawMinaret(885, 420);

      // Main Masjid Dome with subtle moonlight rim gradient
      const domeBaseY = groundY - 225;
      const domeG = ctx.createLinearGradient(mCx - 195, domeBaseY - 265, mCx + 195, domeBaseY);
      domeG.addColorStop(0, "#1D3858");
      domeG.addColorStop(0.55, "#264972");
      domeG.addColorStop(1, "#335F8E");
      ctx.fillStyle = domeG;
      ctx.beginPath();
      ctx.moveTo(mCx - 195, domeBaseY);
      ctx.bezierCurveTo(mCx - 195, domeBaseY - 175, mCx - 65, domeBaseY - 235, mCx, domeBaseY - 265);
      ctx.bezierCurveTo(mCx + 65, domeBaseY - 235, mCx + 195, domeBaseY - 175, mCx + 195, domeBaseY);
      ctx.closePath();
      ctx.fill();

      // Clean decorative horizontal teal bands on dome
      ctx.strokeStyle = "rgba(82, 134, 184, 0.55)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(mCx - 176, domeBaseY - 62);
      ctx.lineTo(mCx + 176, domeBaseY - 62);
      ctx.moveTo(mCx - 135, domeBaseY - 124);
      ctx.lineTo(mCx + 135, domeBaseY - 124);
      ctx.stroke();

      // Golden crescent finial atop dome with warm glint
      ctx.strokeStyle = "#F6C84C";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(mCx, domeBaseY - 265);
      ctx.lineTo(mCx, domeBaseY - 302);
      ctx.stroke();
      ctx.fillStyle = "#FDE07A";
      ctx.beginPath();
      ctx.arc(mCx, domeBaseY - 310, 12, 0.3, Math.PI * 1.85);
      ctx.fill();

      // Main Masjid Facade Wall
      ctx.fillStyle = "#1D3858";
      ctx.fillRect(mCx - 295, domeBaseY, 590, 232);
      ctx.fillStyle = "#294C74";
      ctx.fillRect(mCx - 305, domeBaseY - 10, 610, 18);

      // Illuminated golden central pointed entrance archway + soft warm facade halo
      const archGlow = 0.78 + 0.14 * Math.sin(tSec * 1.8) + voice * 0.08;
      const archHalo = ctx.createRadialGradient(mCx, groundY - 96, 22, mCx, groundY - 96, 178);
      archHalo.addColorStop(0, `rgba(255, 238, 168, ${(0.34 * archGlow).toFixed(3)})`);
      archHalo.addColorStop(0.55, `rgba(246, 200, 92, ${(0.12 * archGlow).toFixed(3)})`);
      archHalo.addColorStop(1, "rgba(246, 200, 92, 0)");
      ctx.fillStyle = archHalo;
      ctx.fillRect(mCx - 178, groundY - 274, 356, 278);

      const archG = ctx.createLinearGradient(mCx, groundY - 200, mCx, groundY);
      archG.addColorStop(0, `rgba(255, 238, 152, ${clamp01(archGlow)})`);
      archG.addColorStop(1, `rgba(244, 186, 68, ${clamp01(archGlow * 0.80)})`);
      ctx.fillStyle = archG;
      pointedArchPath(ctx, mCx, groundY + 4, 165, 198);
      ctx.fill();

      // Smaller flanking illuminated arched windows with warm radial blooms
      for (const ox of [-205, 205]) {
        const wHalo = ctx.createRadialGradient(mCx + ox, groundY - 92, 8, mCx + ox, groundY - 92, 86);
        wHalo.addColorStop(0, "rgba(255, 230, 142, 0.28)");
        wHalo.addColorStop(0.6, "rgba(246, 198, 92, 0.08)");
        wHalo.addColorStop(1, "rgba(246, 198, 92, 0)");
        ctx.fillStyle = wHalo;
        ctx.beginPath();
        ctx.arc(mCx + ox, groundY - 92, 86, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(250, 212, 114, 0.62)";
        pointedArchPath(ctx, mCx + ox, groundY - 36, 74, 124);
        ctx.fill();
      }

      // Midnight courtyard marble floor extending to bottom
      const floorG = ctx.createLinearGradient(0, groundY, 0, H);
      floorG.addColorStop(0, "#142740");
      floorG.addColorStop(0.35, "#0E1C30");
      floorG.addColorStop(1, "#08101C");
      ctx.fillStyle = floorG;
      ctx.fillRect(0, groundY, W, H - groundY);

      // 10-layer feathered volumetric golden light carpet spilling across courtyard marble (ZERO hard trapezoid!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const spillLayers = 10;
      for (let li = 0; li < spillLayers; li++) {
        const frac = (li + 0.5) / spillLayers;
        const wTop = 86 * (1.22 - frac * 0.58);
        const wBot = 215 * (1.16 - frac * 0.60);
        const len = 148 * (0.86 + frac * 0.24);
        const a0 = (0.030 + frac * 0.036) * archGlow;
        const spillG = ctx.createLinearGradient(mCx, groundY, mCx, groundY + len);
        spillG.addColorStop(0, `rgba(255, 238, 162, ${a0.toFixed(4)})`);
        spillG.addColorStop(0.55, `rgba(246, 200, 92, ${(a0 * 0.42).toFixed(4)})`);
        spillG.addColorStop(1, "rgba(246, 200, 92, 0)");
        ctx.fillStyle = spillG;
        ctx.beginPath();
        ctx.moveTo(mCx - wTop, groundY);
        ctx.lineTo(mCx + wTop, groundY);
        ctx.lineTo(mCx + wBot, groundY + len);
        ctx.lineTo(mCx - wBot, groundY + len);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 8. TANZIL BOULDER CAVE (Matches "A BOULDER SEALS...")
    // =========================================================================
    case "tanzil_boulder_cave": {
      // Deep warm rocky cavern background
      ctx.fillStyle = "#15120F";
      ctx.fillRect(0, 0, W, H);

      // Sculpted organic cave opening behind the rolling boulder (warm sunlit exterior!)
      const mouthX = cx + 10;
      const mouthY = groundY - 210;
      const mouthR = 238;

      const traceCaveOpening = (rx: number, ry: number) => {
        ctx.beginPath();
        const pts = 24;
        for (let i = 0; i < pts; i++) {
          const a = (i / pts) * Math.PI * 2;
          // Deterministic natural rock irregularity around cavern mouth
          const jag = 1 + 0.055 * Math.sin(a * 5 + 0.7) + 0.035 * Math.cos(a * 9 - 0.4);
          const px = mouthX + Math.cos(a) * rx * jag;
          const py = mouthY + Math.sin(a) * ry * jag;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      const daylight = ctx.createRadialGradient(mouthX - 18, mouthY - 40, 20, mouthX, mouthY, mouthR + 55);
      daylight.addColorStop(0, "#FFFBE6");
      daylight.addColorStop(0.45, "#F9D67A");
      daylight.addColorStop(0.82, "#C98D3B");
      daylight.addColorStop(1, "#6E471C");
      ctx.fillStyle = daylight;
      traceCaveOpening(mouthR + 12, mouthR * 0.96 + 12);
      ctx.fill();

      // 9-layer feathered volumetric golden sunbeam pouring diagonally into the cavern as boulder rolls open!
      const openFactor = 0.25 + 0.75 * smootherstep(p);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const beamLayers = 9;
      for (let li = 0; li < beamLayers; li++) {
        const frac = (li + 0.5) / beamLayers;
        const topHalf = (145 * openFactor) * (1.22 - frac * 0.72);
        const botHalf = (290 * (0.55 + 0.45 * openFactor)) * (1.18 - frac * 0.68);
        const aTop = (0.034 + frac * 0.042) * openFactor;
        const beamG = ctx.createLinearGradient(mouthX, mouthY - 120, mouthX - 120, groundY + 165);
        beamG.addColorStop(0, `rgba(255, 244, 186, ${aTop.toFixed(4)})`);
        beamG.addColorStop(0.58, `rgba(246, 202, 98, ${(aTop * 0.45).toFixed(4)})`);
        beamG.addColorStop(1, "rgba(245, 198, 92, 0)");
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(mouthX - topHalf, mouthY - 110);
        ctx.lineTo(mouthX + topHalf, mouthY - 110);
        ctx.lineTo(mouthX + botHalf - 30, groundY + 160);
        ctx.lineTo(mouthX - botHalf - 95, groundY + 160);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Rolling 3D-faceted monolith boulder shifting smoothly right with C2 heavy inertia & golden rim light!
      const rollShift = lerp(12, 225, smootherstep(p));
      const bCx = mouthX + rollShift;
      const bCy = mouthY + 24;
      const bR = 205;
      ctx.save();
      ctx.translate(bCx, bCy);
      ctx.rotate(rollShift * 0.0045);

      const facetVerts: Array<[number, number]> = [];
      const facets = 12;
      for (let i = 0; i < facets; i++) {
        const a = (i / facets) * Math.PI * 2;
        const rad = bR * (0.89 + 0.075 * Math.sin(i * 2.3 + 0.5) + 0.035 * Math.cos(i * 4.1));
        facetVerts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
      }

      // Main sculpted rock gradient (sunlit warm stone facing cave light -> deep cool cavern umber on shadow side)
      const rockG = ctx.createLinearGradient(-bR, -bR * 0.6, bR * 0.85, bR * 0.85);
      rockG.addColorStop(0, "#8A7A68");
      rockG.addColorStop(0.32, "#65594E");
      rockG.addColorStop(0.72, "#423932");
      rockG.addColorStop(1, "#2A241F");
      ctx.fillStyle = rockG;
      ctx.beginPath();
      facetVerts.forEach(([vx, vy], idx) => (idx === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy)));
      ctx.closePath();
      ctx.fill();

      // Chiseled interior geological planes (clean low-poly rock facets instead of crude "L" line!)
      ctx.fillStyle = "rgba(32, 26, 22, 0.34)";
      ctx.beginPath();
      ctx.moveTo(facetVerts[0][0], facetVerts[0][1]);
      ctx.lineTo(facetVerts[2][0], facetVerts[2][1]);
      ctx.lineTo(facetVerts[5][0], facetVerts[5][1]);
      ctx.lineTo(18, 12);
      ctx.lineTo(-24, -18);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255, 228, 168, 0.14)";
      ctx.beginPath();
      ctx.moveTo(facetVerts[7][0], facetVerts[7][1]);
      ctx.lineTo(facetVerts[9][0], facetVerts[9][1]);
      ctx.lineTo(facetVerts[10][0], facetVerts[10][1]);
      ctx.lineTo(-32, -26);
      ctx.closePath();
      ctx.fill();

      // Crisp warm sunlit rim stroke along the light-facing edge of the boulder
      ctx.strokeStyle = "rgba(255, 228, 158, 0.36)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 6; i <= 10; i++) {
        const [vx, vy] = facetVerts[i % facets];
        if (i === 6) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.stroke();
      ctx.restore();

      // Sculpted organic stratified cavern rock wall framing the opening (ZERO polka-dot oval necklace!)
      const caveWallG = ctx.createRadialGradient(mouthX, mouthY, mouthR - 10, mouthX, mouthY, 760);
      caveWallG.addColorStop(0, "#3A322A");
      caveWallG.addColorStop(0.28, "#28221D");
      caveWallG.addColorStop(0.7, "#1C1814");
      caveWallG.addColorStop(1, "#120F0C");
      ctx.fillStyle = caveWallG;
      ctx.beginPath();
      ctx.rect(0, 0, W, groundY + 12);
      const ptsOuter = 24;
      for (let i = ptsOuter - 1; i >= 0; i--) {
        const a = (i / ptsOuter) * Math.PI * 2;
        const jag = 1 + 0.055 * Math.sin(a * 5 + 0.7) + 0.035 * Math.cos(a * 9 - 0.4);
        const px = mouthX + Math.cos(a) * (mouthR + 4) * jag;
        const py = mouthY + Math.sin(a) * (mouthR * 0.96 + 4) * jag;
        if (i === ptsOuter - 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill("evenodd");

      // Warm golden backlit inner rock rim tracing the sculpted organic cavern mouth
      ctx.strokeStyle = `rgba(248, 206, 118, ${(0.34 + 0.24 * openFactor).toFixed(3)})`;
      ctx.lineWidth = 4;
      traceCaveOpening(mouthR + 5, mouthR * 0.96 + 5);
      ctx.stroke();

      // Subtle layered geological rock ledges & stalactite ridges on outer cavern surround
      ctx.strokeStyle = "rgba(88, 76, 64, 0.22)";
      ctx.lineWidth = 3;
      for (let ring = 1; ring <= 2; ring++) {
        traceCaveOpening(mouthR + 46 * ring, mouthR * 0.96 + 42 * ring);
        ctx.stroke();
      }

      // Drifting golden dust motes floating inside the sunlight pouring through the cave mouth
      for (let m = 0; m < 10; m++) {
        const u = (((tSec * (0.16 + (m % 3) * 0.05) + m * 0.13) % 1) + 1) % 1;
        const mEnv = Math.sin(u * Math.PI);
        const mx = mouthX - 110 + (m * 39) % 220 + Math.sin(tSec * 1.2 + m * 1.9) * 26;
        const my = mouthY - 90 + u * (groundY - mouthY + 120);
        const ma = 0.56 * mEnv * mEnv * openFactor;
        if (ma > 0.01) {
          ctx.fillStyle = `rgba(255, 246, 204, ${ma.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(mx, my, 2.0 + (m % 3) * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Rocky cavern floor plane extending downward with warm golden sunlight spill
      const floorG = ctx.createLinearGradient(0, groundY - 8, 0, H);
      floorG.addColorStop(0, "#352D25");
      floorG.addColorStop(0.35, "#231D18");
      floorG.addColorStop(1, "#120F0C");
      ctx.fillStyle = floorG;
      ctx.fillRect(0, groundY - 8, W, H - (groundY - 8));

      const caveFloorPool = ctx.createRadialGradient(mouthX - 35, groundY + 26, 12, mouthX - 35, groundY + 26, 240);
      caveFloorPool.addColorStop(0, `rgba(255, 232, 152, ${(0.28 * openFactor).toFixed(3)})`);
      caveFloorPool.addColorStop(0.55, `rgba(245, 198, 92, ${(0.10 * openFactor).toFixed(3)})`);
      caveFloorPool.addColorStop(1, "rgba(245, 198, 92, 0)");
      ctx.fillStyle = caveFloorPool;
      ctx.beginPath();
      ctx.ellipse(mouthX - 35, groundY + 26, 240, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // Optional clean lower readability gradient scrim so 3D subtitles at y=1385 ALWAYS pop
  if (options?.subtitleScrim !== false) {
    const scrim = ctx.createLinearGradient(0, 1265, 0, H);
    scrim.addColorStop(0, "rgba(0, 0, 0, 0)");
    scrim.addColorStop(0.45, "rgba(8, 10, 16, 0.42)");
    scrim.addColorStop(1, "rgba(6, 8, 14, 0.74)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 1265, W, H - 1265);
  }

  ctx.restore();
}

// ============================================================================
// @tanzil_quran 100% SALAFI HALAL FACELESS 2D VECTOR CHARACTER SKIN
// ============================================================================

export interface Scene3DCharacterLighting {
  paletteId?: string;
  /** Ambient RGB target to color-grade flat vector tones into the 3D Cycles exposure */
  ambientRgb: [number, number, number];
  /** Mix factor (0 = pure flat daytime vector, 0.35 = dark moonlit 3D Cycles interior) */
  ambientMix: number;
  /** Warm/golden Cycles sanctuary rim light color */
  rimLightColor: string;
  /** Rim-light opacity (0..1) */
  rimLightAlpha: number;
  /** Floor contact shadow RGB string e.g. "3, 8, 22" */
  contactShadowRgb: string;
  /** Reflective floor intensity (0 = matte sand, 0.36 = polished mosque marble) */
  floorReflectivity: number;
  /** Key light X direction (-1 = left, +1 = right) */
  keyLightDirX: number;
  /** Optional depth atmospheric fog fade (0..0.25) when walking deeper into the 3D scene */
  depthFogAlpha?: number;
  depthFogRgb?: [number, number, number];
}

export interface DrawTanzilCharacterOpts {
  sk: ComputedSkeleton;
  rig: PoseRig;
  x: number;
  groundY: number;
  scale: number;
  facing: 1 | -1;
  thobeVariant?: TanzilThobeVariant;
  alpha?: number;
  /** Front-facing symmetrical pose (like the iconic doorway scene!) */
  frontFacing?: boolean;
  /** Optional subtle marble floor mirror reflection */
  floorReflection?: boolean;
  /** Suppresses fake 2D oval floor shadow when character is embedded as a real raytraced 3D card inside Blender Cycles */
  suppressFloorShadow?: boolean;
  /** Optional 3D Cycles world lighting integration (color grading, directional shadow, rim wrap, AO feet!) */
  scene3DLighting?: Scene3DCharacterLighting;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [220, 210, 195];
}

function mixHexInto3DLight(
  hex: string,
  lighting: Scene3DCharacterLighting | undefined,
  extraDarken = 0,
): string {
  if (!lighting) return hex;
  const [r, g, b] = parseHexRgb(hex);
  const [ar, ag, ab] = lighting.ambientRgb;
  const m = clamp01(lighting.ambientMix + extraDarken);
  // Multiplicative + ambient tint blend so colors pick up genuine 3D Cycles HDRI mood without looking muddy
  let nr = r * (1 - m * 0.58) + ar * (m * 0.58);
  let ng = g * (1 - m * 0.58) + ag * (m * 0.58);
  let nb = b * (1 - m * 0.58) + ab * (m * 0.58);
  if (lighting.depthFogAlpha && lighting.depthFogAlpha > 0.005 && lighting.depthFogRgb) {
    const f = clamp01(lighting.depthFogAlpha);
    nr = nr * (1 - f) + lighting.depthFogRgb[0] * f;
    ng = ng * (1 - f) + lighting.depthFogRgb[1] * f;
    nb = nb * (1 - f) + lighting.depthFogRgb[2] * f;
  }
  return `rgb(${Math.round(Math.max(0, Math.min(255, nr)))}, ${Math.round(Math.max(0, Math.min(255, ng)))}, ${Math.round(Math.max(0, Math.min(255, nb)))})`;
}

/**
 * Renders a crisp `@tanzil_quran` flat-vector Muslim man strictly adhering to Salafi Halal rules:
 * - ZERO eyes, ZERO nose, ZERO mouth, ZERO eyebrows, ZERO fingers, ZERO facial features.
 * - Crisp kufi/taqiyah cap sitting cleanly on top of smooth blank skin head.
 * - Clean solid dark flat beard silhouette hugging the lower chin/jaw.
 * - Long modest thobe with signature 2-tone flat shadow fold & articulated 2-bone sleeves.
 * - When `scene3DLighting` is provided, harmonizes cloth/skin exposure to the 3D Cycles HDRI,
 *   adds dual foot ambient-occlusion + directional floor cast shadow, soft reflective marble
 *   floor reflection, and golden sanctuary rim-light edge wrap so the character truly lives INSIDE the 3D world!
 */
export function drawTanzilFacelessCharacter(ctx: any, opts: DrawTanzilCharacterOpts): void {
  const { sk, rig, groundY, scale, facing } = opts;
  const alpha = clamp01(opts.alpha ?? 1);
  const basePal = TANZIL_THOBE_PALETTES[opts.thobeVariant || "cream"] || TANZIL_THOBE_PALETTES.cream;
  const lit3D = opts.scene3DLighting;
  const pal: TanzilThobePalette = lit3D
    ? {
        main: mixHexInto3DLight(basePal.main, lit3D, 0.0),
        shade: mixHexInto3DLight(basePal.shade, lit3D, 0.16),
        collar: mixHexInto3DLight(basePal.collar, lit3D, 0.14),
        trouser: mixHexInto3DLight(basePal.trouser, lit3D, 0.12),
        skin: mixHexInto3DLight(basePal.skin, lit3D, 0.04),
        skinShade: mixHexInto3DLight(basePal.skinShade, lit3D, 0.16),
        beard: mixHexInto3DLight(basePal.beard, lit3D, 0.08),
        kufiMain: mixHexInto3DLight(basePal.kufiMain, lit3D, 0.06),
        kufiShade: mixHexInto3DLight(basePal.kufiShade, lit3D, 0.18),
        shoe: mixHexInto3DLight(basePal.shoe, lit3D, 0.10),
      }
    : basePal;
  const frontFacing = Boolean(opts.frontFacing);

  const legW = 13.5 * scale;
  const sleeveW = 15.2 * scale;
  const handR = 6.8 * scale;
  const shoeRx = 11.5 * scale;
  const shoeRy = 5.6 * scale;
  const headR = 22.5 * scale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const minFootX = Math.min(sk.lFoot.x, sk.rFoot.x, sk.pelvis.x);
  const maxFootX = Math.max(sk.lFoot.x, sk.rFoot.x, sk.pelvis.x);
  const shCx = (minFootX + maxFootX) * 0.5;
  const shRx = Math.max(40 * scale, (maxFootX - minFootX) * 0.62 + 24 * scale);

  // 1. Grounded 3D Contact Shadow & Directional Cast Shadow on the 3D Floor Plane
  //    Skipped when embedded directly inside Blender 4.2 Cycles (Cycles raytraces the REAL 3D shadow!)
  if (opts.suppressFloorShadow) {
    // Real Cycles raytraced shadow replaces 2D cast shadow
  } else if (lit3D) {
    const shadowRgb = lit3D.contactShadowRgb || "3, 8, 22";
    const castShiftX = -lit3D.keyLightDirX * 26 * scale;

    // 1a. Soft directional cast shadow stretched across perspective floor away from 3D key light
    ctx.save();
    const castGrad = ctx.createRadialGradient(
      shCx + castShiftX,
      groundY + 8 * scale,
      6 * scale,
      shCx + castShiftX,
      groundY + 8 * scale,
      shRx * 1.48,
    );
    castGrad.addColorStop(0, `rgba(${shadowRgb}, 0.52)`);
    castGrad.addColorStop(0.55, `rgba(${shadowRgb}, 0.24)`);
    castGrad.addColorStop(1, `rgba(${shadowRgb}, 0)`);
    ctx.fillStyle = castGrad;
    ctx.beginPath();
    ctx.ellipse(shCx + castShiftX, groundY + 8 * scale, shRx * 1.48, 13.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1b. Crisp per-foot Ambient Occlusion contact shadows locking BOTH shoes solidly onto the 3D floor!
    const feet = [sk.lFoot, sk.rFoot];
    for (const ft of feet) {
      const distFromFloor = Math.max(0, groundY - ft.y);
      const rawContact = clamp01(1 - distFromFloor / (42 * scale));
      const contactFactor = rawContact * rawContact;
      if (contactFactor > 0.004) {
        const aoGrad = ctx.createRadialGradient(ft.x, groundY + 2 * scale, 2, ft.x, groundY + 2 * scale, 22 * scale);
        aoGrad.addColorStop(0, `rgba(${shadowRgb}, ${(0.72 * contactFactor).toFixed(3)})`);
        aoGrad.addColorStop(0.6, `rgba(${shadowRgb}, ${(0.28 * contactFactor).toFixed(3)})`);
        aoGrad.addColorStop(1, `rgba(${shadowRgb}, 0)`);
        ctx.fillStyle = aoGrad;
        ctx.beginPath();
        ctx.ellipse(ft.x, groundY + 2 * scale, 22 * scale, 6.2 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else {
    ctx.fillStyle = "rgba(12, 14, 22, 0.34)";
    ctx.beginPath();
    ctx.ellipse(shCx, groundY + 5 * scale, shRx, 9.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Helper: draw 2-bone articulated arm with gracefully draped modest Qamis sleeve, woven cuff & blank rounded hand (0 fingers!)
  const drawSleeveArm = (
    sh: { x: number; y: number },
    el: { x: number; y: number },
    ha: { x: number; y: number },
    sleeveColor: string,
    cuffColor: string,
    skinColor: string,
    isReflection = false,
  ) => {
    const wristX = lerp(el.x, ha.x, 0.85);
    const wristY = lerp(el.y, ha.y, 0.85);

    // Upper sleeve (shoulder -> elbow) + gracefully wider draped forearm sleeve (elbow -> wrist)
    const upperW = sleeveW * 0.94;
    const foreW = sleeveW * 1.14;
    ctx.strokeStyle = sleeveColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = upperW;
    ctx.beginPath();
    ctx.moveTo(sh.x, sh.y);
    ctx.lineTo(el.x, el.y);
    ctx.stroke();

    ctx.lineWidth = foreW;
    ctx.beginPath();
    ctx.moveTo(el.x, el.y);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    // Subtle underside sleeve fold line
    if (!isReflection) {
      ctx.save();
      ctx.strokeStyle = cuffColor;
      ctx.globalAlpha = alpha * 0.35;
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.moveTo(lerp(sh.x, el.x, 0.35), lerp(sh.y, el.y, 0.35) + 3 * scale);
      ctx.lineTo(el.x, el.y + 3.5 * scale);
      ctx.lineTo(wristX, wristY + 3 * scale);
      ctx.stroke();
      ctx.restore();
    }

    if (!isReflection) {
      ctx.strokeStyle = lit3D ? lit3D.rimLightColor : "rgba(22, 26, 36, 0.14)";
      ctx.save();
      if (lit3D) ctx.globalAlpha = alpha * lit3D.rimLightAlpha * 0.48;
      ctx.lineWidth = (lit3D ? 2.0 : 1.4) * scale;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(el.x, el.y);
      ctx.lineTo(wristX, wristY);
      ctx.stroke();
      ctx.restore();
    }

    // Tailored woven cuff band at wrist
    ctx.strokeStyle = cuffColor;
    ctx.lineWidth = foreW * 0.96;
    ctx.beginPath();
    ctx.moveTo(lerp(el.x, ha.x, 0.77), lerp(el.y, ha.y, 0.77));
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    // Smooth round fingerless palm (100% Salafi Halal: 0 fingers!)
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(ha.x, ha.y, handR, 0, Math.PI * 2);
    ctx.fill();
  };

  const spineDX = sk.neck.x - sk.pelvis.x;
  const spineDY = sk.neck.y - sk.pelvis.y;
  const spineLen = Math.hypot(spineDX, spineDY) || 1;
  const isBowed = rig.torsoLean > 0.95;
  const seatedBlend = isBowed ? 0 : smootherstep((rig.pelvisDrop - 16) / 24);
  const strideSpread = Math.abs(sk.lFoot.x - sk.rFoot.x);
  const strideHemLift = smootherstep((strideSpread / Math.max(0.001, scale) - 22) / 36) * 16 * scale;
  const smoothHemDrop = lerp(78 * scale - strideHemLift, 36 * scale, seatedBlend);
  const smoothHemY = Math.min(groundY - 10 * scale, sk.pelvis.y + smoothHemDrop);

  const traceThobePath = () => {
    ctx.beginPath();
    if (isBowed) {
      let backNx = spineDY / spineLen;
      let backNy = -spineDX / spineLen;
      if (backNy > 0) {
        backNx = -backNx;
        backNy = -backNy;
      }
      const shW = 19 * scale;
      const hipW = 26 * scale;
      const nTopX = sk.neck.x + backNx * shW;
      const nTopY = sk.neck.y + backNy * shW;
      const nBotX = sk.neck.x - backNx * shW;
      const nBotY = sk.neck.y - backNy * shW;
      const pTopX = sk.pelvis.x + backNx * hipW;
      const pTopY = sk.pelvis.y + backNy * hipW;
      const pBotX = sk.pelvis.x - backNx * (hipW * 0.95);
      const pBotY = Math.min(groundY - 4 * scale, sk.pelvis.y - backNy * (hipW * 0.95));

      ctx.moveTo(pTopX, pTopY);
      ctx.quadraticCurveTo(sk.chest.x + backNx * (hipW * 1.06), sk.chest.y + backNy * (hipW * 1.06), nTopX, nTopY);
      ctx.quadraticCurveTo(sk.neck.x + (spineDX / spineLen) * 6 * scale, sk.neck.y + (spineDY / spineLen) * 6 * scale, nBotX, nBotY);
      ctx.quadraticCurveTo(sk.chest.x - backNx * (shW * 0.95), sk.chest.y - backNy * (shW * 0.95), pBotX, pBotY);
      ctx.quadraticCurveTo(sk.pelvis.x - (spineDX / spineLen) * 14 * scale, sk.pelvis.y, pTopX, pTopY);
    } else {
      let nx = -spineDY / spineLen;
      let ny = spineDX / spineLen;
      if (nx < 0) {
        nx = -nx;
        ny = -ny;
      }
      const shW = (frontFacing ? 26 : 21) * scale;
      const hipW = (frontFacing ? 29 : 25 + rig.robeFlare * 13) * scale;
      const trailPx = frontFacing ? 0 : rig.robeTrail * 20 * facing * scale;

      const neckLeftX = sk.neck.x - nx * shW;
      const neckLeftY = sk.neck.y - ny * shW;
      const neckRightX = sk.neck.x + nx * shW;
      const neckRightY = sk.neck.y + ny * shW;

      const hemY = smoothHemY;
      const baseHalfHem = (frontFacing ? 30 : 25 + rig.robeFlare * 11) * scale;
      const hemLeftX = Math.min(sk.pelvis.x - baseHalfHem, Math.min(sk.lKnee.x, sk.rKnee.x) - 10 * scale) + Math.min(0, trailPx);
      const hemRightX = Math.max(sk.pelvis.x + baseHalfHem, Math.max(sk.lKnee.x, sk.rKnee.x) + 10 * scale) + Math.max(0, trailPx);
      const hemMidX = (hemLeftX + hemRightX) * 0.5;

      ctx.moveTo(neckLeftX, neckLeftY);
      ctx.quadraticCurveTo(sk.neck.x, sk.neck.y - 6 * scale, neckRightX, neckRightY);
      ctx.quadraticCurveTo(sk.chest.x + nx * hipW * 0.92, sk.chest.y + ny * hipW * 0.92, hemRightX, hemY);
      ctx.quadraticCurveTo(hemMidX, hemY + 6 * scale, hemLeftX, hemY);
      ctx.quadraticCurveTo(sk.chest.x - nx * hipW * 0.92, sk.chest.y - ny * hipW * 0.92, neckLeftX, neckLeftY);
    }
    ctx.closePath();
  };

  const drawLegAndShoe = (
    knee: { x: number; y: number },
    foot: { x: number; y: number },
    trouserColor: string,
    shoeColor: string,
  ) => {
    ctx.strokeStyle = trouserColor;
    ctx.lineWidth = legW;
    ctx.beginPath();
    ctx.moveTo(sk.pelvis.x, sk.pelvis.y);
    ctx.lineTo(knee.x, knee.y);
    ctx.lineTo(foot.x, foot.y - 3 * scale);
    ctx.stroke();

    // Subtle C-infinity shin-derived shoe pitch when airborne/striding (0 when planted flat on floor)
    const airLift = smootherstep((groundY - foot.y) / (18 * scale));
    const shinDx = foot.x - knee.x;
    const shinDy = Math.max(8 * scale, foot.y - knee.y);
    const shoePitch = frontFacing ? 0 : Math.tanh((shinDx / shinDy) * 0.65) * 0.24 * airLift;

    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.ellipse(
      foot.x + (frontFacing ? 0 : facing * 5 * scale),
      foot.y - 1 * scale,
      frontFacing ? shoeRx * 0.85 : shoeRx,
      shoeRy,
      shoePitch,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  };

  const drawFullCharacterLayers = (isReflection: boolean) => {
    // 2. Back (Left) Arm
    drawSleeveArm(sk.shoulderL, sk.lElbow, sk.lHand, pal.shade, pal.collar, pal.skinShade, isReflection);

    // 3. Legs & Modest Dark Shoes
    drawLegAndShoe(sk.lKnee, sk.lFoot, pal.trouser, pal.shoe);
    drawLegAndShoe(sk.rKnee, sk.rFoot, pal.trouser, pal.shoe);

    // 4. Long Modest Thobe Body
    traceThobePath();
    ctx.fillStyle = pal.main;
    ctx.fill();

    // Clip inside thobe for 2-tone fold, chest placket, and 3D directional lighting wrap
    ctx.save();
    traceThobePath();
    ctx.clip();

    if (isBowed) {
      ctx.fillStyle = pal.shade;
      ctx.fillRect(
        Math.min(sk.pelvis.x, sk.neck.x) - 40 * scale,
        Math.min(sk.pelvis.y, sk.neck.y) + 4 * scale,
        Math.abs(sk.neck.x - sk.pelvis.x) + 80 * scale,
        80 * scale,
      );
    } else {
      const shadeDir = frontFacing ? 1 : -facing;
      const shadeX = shadeDir > 0 ? sk.pelvis.x + 2 * scale : sk.pelvis.x - 86 * scale;
      ctx.fillStyle = pal.shade;
      ctx.fillRect(shadeX, sk.neck.y - 25 * scale, 84 * scale, groundY - sk.neck.y + 40 * scale);

      const placketX = frontFacing ? sk.neck.x : sk.neck.x + facing * 11 * scale;
      ctx.strokeStyle = pal.collar;
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(placketX, sk.neck.y + 2 * scale);
      ctx.lineTo(placketX, sk.chest.y + 18 * scale);
      ctx.stroke();

      // Dynamic flowing cloth pleat folds reacting to stride & robeTrail
      const pleatSway = (frontFacing ? 0 : rig.robeTrail * 12 * facing * scale);
      ctx.strokeStyle = pal.collar;
      ctx.save();
      ctx.globalAlpha = alpha * 0.28;
      ctx.lineWidth = 1.6 * scale;
      const pleatBotY = Math.min(groundY - 12 * scale, smoothHemY - 4 * scale);
      for (const offsetSign of [-1, 1]) {
        const px0 = sk.chest.x + offsetSign * 9 * scale;
        const pxMid = sk.pelvis.x + offsetSign * 14 * scale + pleatSway * 0.4;
        const pxBot = sk.pelvis.x + offsetSign * (17 + rig.robeFlare * 6) * scale + pleatSway;
        ctx.beginPath();
        ctx.moveTo(px0, sk.chest.y + 24 * scale);
        ctx.quadraticCurveTo(pxMid, lerp(sk.chest.y + 24 * scale, pleatBotY, 0.55), pxBot, pleatBotY);
        ctx.stroke();
      }
      // Subtle dignified golden woven Qamis/Bisht hem trim line locked smoothly to hemY
      if (lit3D) {
        ctx.strokeStyle = lit3D.rimLightColor;
        ctx.globalAlpha = alpha * 0.42;
        ctx.lineWidth = 1.8 * scale;
        const hemTrimY = Math.min(groundY - 12 * scale, smoothHemY - 3 * scale);
        ctx.beginPath();
        ctx.moveTo(sk.pelvis.x - 36 * scale, hemTrimY);
        ctx.lineTo(sk.pelvis.x + 36 * scale, hemTrimY);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = pal.collar;
      ctx.beginPath();
      ctx.ellipse(sk.neck.x, sk.neck.y + 2 * scale, 13 * scale, 5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D Cycles directional light-to-shadow gradient + lower floor bounce inside thobe!
    if (lit3D && !isReflection) {
      const lx0 = sk.chest.x + lit3D.keyLightDirX * 55 * scale;
      const lx1 = sk.chest.x - lit3D.keyLightDirX * 55 * scale;
      const wrapGrad = ctx.createLinearGradient(lx0, sk.neck.y, lx1, groundY);
      wrapGrad.addColorStop(0, "rgba(255, 232, 178, 0.19)");
      wrapGrad.addColorStop(0.48, "rgba(0, 0, 0, 0)");
      wrapGrad.addColorStop(1, `rgba(${lit3D.contactShadowRgb}, 0.28)`);
      ctx.fillStyle = wrapGrad;
      ctx.fillRect(sk.pelvis.x - 95 * scale, sk.neck.y - 30 * scale, 190 * scale, groundY - sk.neck.y + 50 * scale);
    }
    ctx.restore();

    // Dual Cinema Rim-Light contour edge hugging the character in 3D Cycles worlds (24K gold key rim + subtle cool moonlight fill)
    if (!isReflection) {
      traceThobePath();
      if (lit3D) {
        ctx.save();
        ctx.strokeStyle = "rgba(147, 197, 253, 0.22)";
        ctx.lineWidth = 3.2 * scale;
        ctx.stroke();
        ctx.strokeStyle = lit3D.rimLightColor;
        ctx.globalAlpha = alpha * lit3D.rimLightAlpha * 0.68;
        ctx.lineWidth = 2.2 * scale;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = "rgba(20, 24, 34, 0.16)";
        ctx.lineWidth = 1.6 * scale;
        ctx.stroke();
      }
    }

    // 5. Smooth Skin Neck
    ctx.strokeStyle = pal.skinShade;
    ctx.lineWidth = 13 * scale;
    ctx.beginPath();
    ctx.moveTo(sk.neck.x, sk.neck.y);
    ctx.lineTo(lerp(sk.neck.x, sk.head.x, 0.55), lerp(sk.neck.y, sk.head.y, 0.55));
    ctx.stroke();

    // 6. 100% SALAFI HALAL FACELESS HEAD + KUFI CAP + FLAT DARK BEARD SILHOUETTE
    //    (ZERO eyes, ZERO nose, ZERO mouth, ZERO facial features!)
    const headRot = Math.atan2(sk.head.x - sk.neck.x, -(sk.head.y - sk.neck.y));
    ctx.save();
    ctx.translate(sk.head.x, sk.head.y);
    ctx.rotate(headRot);

    const headRx = headR * 0.94;
    const headRy = headR * 1.04;
    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = pal.skinShade;
    if (frontFacing) {
      ctx.fillRect(headRx * 0.18, -headRy, headRx, headRy * 2);
    } else {
      const shadeStartX = facing > 0 ? -headRx : -headRx * 0.08;
      ctx.fillRect(shadeStartX, -headRy, headRx * 1.08, headRy * 2);
    }
    ctx.restore();

    ctx.fillStyle = pal.beard;
    ctx.beginPath();
    if (frontFacing) {
      ctx.moveTo(-headRx * 0.92, headRy * 0.12);
      ctx.quadraticCurveTo(-headRx * 0.50, headRy * 0.28, 0, headRy * 0.28);
      ctx.quadraticCurveTo(headRx * 0.50, headRy * 0.28, headRx * 0.92, headRy * 0.12);
      ctx.quadraticCurveTo(headRx * 0.96, headRy * 0.92, 0, headRy * 1.14);
      ctx.quadraticCurveTo(-headRx * 0.96, headRy * 0.92, -headRx * 0.92, headRy * 0.12);
    } else {
      const f = facing;
      ctx.moveTo(f * headRx * 0.96, headRy * 0.18);
      ctx.quadraticCurveTo(f * headRx * 0.98, headRy * 0.96, f * headRx * 0.22, headRy * 1.12);
      ctx.quadraticCurveTo(-f * headRx * 0.52, headRy * 1.06, -f * headRx * 0.86, headRy * 0.34);
      ctx.lineTo(-f * headRx * 0.92, -headRy * 0.24);
      ctx.lineTo(-f * headRx * 0.52, -headRy * 0.24);
      ctx.lineTo(-f * headRx * 0.44, headRy * 0.30);
      ctx.quadraticCurveTo(f * headRx * 0.22, headRy * 0.46, f * headRx * 0.96, headRy * 0.18);
    }
    ctx.closePath();
    ctx.fill();

    const kufiRimY = -headRy * 0.20;
    const kufiW = headRx * 1.04;
    const kufiTopY = -headRy * 1.12;
    const traceKufiPath = () => {
      ctx.beginPath();
      ctx.moveTo(-kufiW, kufiRimY);
      ctx.quadraticCurveTo(-kufiW * 1.02, kufiTopY, 0, kufiTopY);
      ctx.quadraticCurveTo(kufiW * 1.02, kufiTopY, kufiW, kufiRimY);
      ctx.quadraticCurveTo(0, kufiRimY + headRy * 0.14, -kufiW, kufiRimY);
      ctx.closePath();
    };

    traceKufiPath();
    ctx.fillStyle = pal.kufiMain;
    ctx.fill();

    ctx.save();
    traceKufiPath();
    ctx.clip();
    ctx.fillStyle = pal.kufiShade;
    if (frontFacing) {
      ctx.fillRect(kufiW * 0.22, kufiTopY - 4, kufiW, headRy);
    } else {
      const kShadeX = facing > 0 ? -kufiW - 2 : -kufiW * 0.12;
      ctx.fillRect(kShadeX, kufiTopY - 4, kufiW * 1.12, headRy);
    }
    // Tailored woven Taqiyah rim band along base of prayer cap
    ctx.strokeStyle = "rgba(196, 184, 162, 0.52)";
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.moveTo(-kufiW * 0.96, kufiRimY - headRy * 0.08);
    ctx.quadraticCurveTo(0, kufiRimY + headRy * 0.05, kufiW * 0.96, kufiRimY - headRy * 0.08);
    ctx.stroke();
    ctx.restore();

    if (!isReflection) {
      traceKufiPath();
      if (lit3D) {
        ctx.save();
        ctx.strokeStyle = lit3D.rimLightColor;
        ctx.globalAlpha = alpha * lit3D.rimLightAlpha * 0.62;
        ctx.lineWidth = 1.9 * scale;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = "rgba(25, 28, 38, 0.16)";
        ctx.lineWidth = 1.4 * scale;
        ctx.stroke();
      }
    }
    ctx.restore();

    // 7. Front (Right) Arm
    drawSleeveArm(sk.shoulderR, sk.rElbow, sk.rHand, pal.main, pal.shade, pal.skin, isReflection);
  };

  // Optional Subtle Perspective Mirror Reflection on Reflective 3D Marble Floors!
  // Uses exact pivot transform around y=groundY so reflection meets the exact shoe soles and extends downward!
  const reflIntensity = lit3D ? lit3D.floorReflectivity : opts.floorReflection ? 0.16 : 0;
  if (reflIntensity > 0.08) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, groundY + 1, 1080, 128 * scale);
    ctx.clip();
    ctx.globalAlpha = alpha * Math.min(0.26, reflIntensity * 0.62);
    ctx.translate(0, groundY + 3 * scale);
    ctx.scale(1, -0.36);
    ctx.translate(0, -groundY);
    drawFullCharacterLayers(true);
    ctx.restore();
  }

  // Optional subtle warm sanctuary backlight wrap behind character when inside a dark 3D Cycles scene
  if (lit3D && lit3D.ambientMix >= 0.22) {
    ctx.save();
    const auraR = 110 * scale;
    const aura = ctx.createRadialGradient(sk.chest.x, sk.chest.y, 10 * scale, sk.chest.x, sk.chest.y, auraR);
    aura.addColorStop(0, lit3D.rimLightColor);
    aura.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.globalAlpha = alpha * 0.14;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(sk.chest.x, sk.chest.y, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Main Grounded Character Pass
  ctx.globalAlpha = alpha;
  drawFullCharacterLayers(false);

  ctx.restore();
}

// ============================================================================
// @tanzil_quran VISUAL STORYTELLING HUD WIDGETS
// ============================================================================

/**
 * 1. Red & White "!!" Conflict Burst (Matches "NOT TALKING?")
 */
export function drawTanzilConflictBurst(
  ctx: any,
  cx: number,
  cy: number,
  intensity: number,
  tSec: number,
  alpha = 1,
): void {
  const s = clamp01(intensity);
  if (s <= 0.01) return;
  const pop = easeOutBack(s);
  const pulse = 1 + Math.sin(tSec * 9.5) * 0.05;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop * pulse, pop * pulse);
  ctx.globalAlpha = clamp01(alpha) * s;

  // Radiating sharp amber-coral tension lines
  ctx.strokeStyle = "#F47E4E";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  const rays = [
    [-2.55, 58, 96],
    [-2.05, 54, 102],
    [-1.12, 54, 98],
    [-0.58, 58, 92],
    [0.45, 56, 86],
    [2.65, 56, 86],
  ];
  for (const [a, r1, r2] of rays) {
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }

  // Flat crimson starburst speech badge
  ctx.fillStyle = "#D93832";
  ctx.beginPath();
  const spikes = 12;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? 54 : 38;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad * 0.88;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Crisp inner highlight ring
  ctx.strokeStyle = "#F9A8A5";
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Bold "!!" exclamation marks in crisp white with dark shadow
  ctx.font = '900 44px "SalafiDisplay", "DejaVu Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1B1214";
  ctx.fillText("!!", 2.5, 4.5);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("!!", 0, 2);

  ctx.restore();
}

/**
 * 2. Stacked Gold Coins + Falling Coins + Vertical Percentage Progress Meters
 *    (Matches "THINK YOU'RE GENEROUS?")
 */
export function drawTanzilGenerosityMeterAndCoins(
  ctx: any,
  opts: {
    cx: number;
    groundY: number;
    p: number;
    localT: number;
    leftLabel?: string;
    rightLabel?: string;
    alpha?: number;
  },
): void {
  const { cx, groundY, localT } = opts;
  const p = clamp01(opts.p);
  const alpha = clamp01(opts.alpha ?? 1);
  const leftLabel = (opts.leftLabel || "ДАРЕНИЕ").slice(0, 10).toUpperCase();
  const rightLabel = (opts.rightLabel || "БАРАКА").slice(0, 10).toUpperCase();

  const leftPctFloat = smootherstep(clamp01(p / 0.85)) * 50;
  const rightPctFloat = smootherstep(clamp01((p - 0.12) / 0.82)) * 100;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Helper: flat-vector gold coin stack with fractional top-coin settle (0% integer pops!)
  const drawCoinStack = (sx: number, baseY: number, fractionalCount: number) => {
    const coinW = 40;
    const coinH = 11;
    const fullCount = Math.max(0, Math.floor(fractionalCount));
    const rem = clamp01(fractionalCount - fullCount);
    const drawSingleCoin = (cy: number, idx: number, scaleK: number, localAlpha: number) => {
      if (localAlpha <= 0.004 || scaleK <= 0.05) return;
      ctx.save();
      ctx.globalAlpha = alpha * localAlpha;
      const cw = coinW * scaleK;
      const ch = coinH * scaleK;
      // Side rim
      ctx.fillStyle = idx % 2 === 0 ? "#D1931F" : "#BC7F14";
      ctx.beginPath();
      ctx.ellipse(sx, cy + 4 * scaleK, cw / 2, ch / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(sx - cw / 2, cy, cw, 4 * scaleK);
      // Top gold face
      ctx.fillStyle = "#F9CE4D";
      ctx.beginPath();
      ctx.ellipse(sx, cy, cw / 2, ch / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF2A6";
      ctx.beginPath();
      ctx.ellipse(sx - 5 * scaleK, cy - 1 * scaleK, cw * 0.22, ch * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    for (let i = 0; i < fullCount; i++) {
      drawSingleCoin(baseY - i * 8.5, i, 1, 1);
    }
    if (rem > 0.005) {
      const eRem = smootherstep(rem);
      const dropY = lerp(-14, 0, eRem);
      drawSingleCoin(baseY - fullCount * 8.5 + dropY, fullCount, 0.72 + 0.28 * eRem, eRem);
    }
  };

  // Helper: sleek dark vertical percentage bar with pill label above (continuous 60fps fill height)
  const drawMeter = (mx: number, topY: number, label: string, pctFloat: number, barColor: string) => {
    const meterW = 64;
    const meterH = 225;
    const pctLabel = Math.round(pctFloat);

    // Dark pill header badge
    ctx.fillStyle = "#141625";
    ctx.strokeStyle = "#F3C34F";
    ctx.lineWidth = 2.4;
    roundedRectPath(ctx, mx - 70, topY - 82, 140, 38, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = '800 20px "SalafiDisplay", "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, mx, topY - 62);

    // Bold percentage counter readout
    ctx.fillStyle = "#FFF7DC";
    ctx.font = '900 28px "SalafiDisplay", "DejaVu Sans", sans-serif';
    ctx.fillText(`${pctLabel}%`, mx, topY - 22);

    // Translucent dark vertical meter track
    ctx.fillStyle = "rgba(12, 14, 24, 0.72)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.20)";
    ctx.lineWidth = 2.5;
    roundedRectPath(ctx, mx - meterW / 2, topY, meterW, meterH, 16);
    ctx.fill();
    ctx.stroke();

    // Smooth continuous glowing fill bar rising from bottom
    const fillH = Math.max(8, (meterH - 12) * (clamp01(pctFloat / 100)));
    ctx.fillStyle = barColor;
    roundedRectPath(ctx, mx - meterW / 2 + 6, topY + meterH - 6 - fillH, meterW - 12, fillH, 11);
    ctx.fill();
  };

  const leftMx = cx - 225;
  const rightMx = cx + 225;
  const meterTopY = 665;
  drawMeter(leftMx, meterTopY, leftLabel, leftPctFloat, "#F5C542");
  drawMeter(rightMx, meterTopY, rightLabel, rightPctFloat, "#34D399");

  // Falling animated golden coins with parabolic gravity, tumble foreshortening & C2 zero-pop fade edges
  for (let i = 0; i < 8; i++) {
    const f = ((localT * 0.95 + i * 0.14) % 1 + 1) % 1;
    const sinEdge = Math.sin(f * Math.PI);
    const fadeEdge = sinEdge * sinEdge;
    const isRight = i % 2 === 1;
    const fx = (isRight ? rightMx : leftMx) + Math.sin(i * 3.1 + f * 1.4) * 44;
    const fallCurve = 0.22 * f + 0.78 * f * f;
    const fy = lerp(meterTopY + 115, groundY - 25, fallCurve);
    const tumbleRy = 3.2 + 4.0 * (0.5 + 0.5 * Math.cos(localT * 5.2 + i * 1.3));
    ctx.save();
    ctx.globalAlpha = alpha * fadeEdge;
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(localT * 3.1 + i) * 0.35);
    ctx.fillStyle = "#F9CE4D";
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, tumbleRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#C98B1A";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Grounded golden coin piles growing smoothly via fractional coin heights (0% pops!)
  const leftGrowth = 3 + p * 4;
  const rightGrowth = 4 + p * 7;
  drawCoinStack(leftMx - 36, groundY - 4, leftGrowth);
  drawCoinStack(leftMx + 8, groundY + 4, leftGrowth + 2);
  drawCoinStack(leftMx + 46, groundY - 2, Math.max(2, leftGrowth - 1));

  drawCoinStack(rightMx - 42, groundY - 4, rightGrowth - 1);
  drawCoinStack(rightMx, groundY + 4, rightGrowth + 2);
  drawCoinStack(rightMx + 42, groundY - 2, rightGrowth);

  ctx.restore();
}

/**
 * 3. Red & White Diagonal Striped Barrier Arm (Matches "DUA FOR LEAVING THE HOUSE")
 */
export function drawTanzilDoorwayBarrier(
  ctx: any,
  opts: {
    hingeX: number;
    hingeY: number;
    armLength?: number;
    /** 0 = horizontal closed barrier blocking doorway, 1 = fully lifted upward (-78 deg) */
    liftProgress: number;
    alpha?: number;
  },
): void {
  const { hingeX, hingeY } = opts;
  const armLen = opts.armLength ?? 340;
  const lift = clamp01(opts.liftProgress);
  const easedLift = smootherstep(lift);
  // Subtle critically-damped mechanical settle wave (strictly 0 at lift=0 and lift=1)
  const settleWave = Math.sin(lift * Math.PI * 2) * 0.022 * lift * (1 - lift);
  const angle = lerp(0, -1.32, easedLift) - settleWave;

  ctx.save();
  ctx.globalAlpha = clamp01(opts.alpha ?? 1);

  // Dark metallic ground mounting post
  ctx.fillStyle = "#34373D";
  roundedRectPath(ctx, hingeX - 18, hingeY - 24, 36, 175, 8);
  ctx.fill();
  ctx.fillStyle = "#22252A";
  roundedRectPath(ctx, hingeX - 28, hingeY + 138, 56, 18, 6);
  ctx.fill();

  // Pivoting red-and-white striped barrier bar
  ctx.save();
  ctx.translate(hingeX, hingeY);
  ctx.rotate(angle);

  const barH = 26;
  // Drop shadow behind bar
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  roundedRectPath(ctx, -12, -barH / 2 + 6, armLen + 16, barH, 6);
  ctx.fill();

  // Clipped crisp diagonal red & white stripes
  ctx.save();
  roundedRectPath(ctx, -12, -barH / 2, armLen + 16, barH, 6);
  ctx.clip();

  ctx.fillStyle = "#F8F7F2";
  ctx.fillRect(-16, -barH / 2 - 2, armLen + 26, barH + 4);

  ctx.fillStyle = "#D63A32";
  const stripeW = 28;
  for (let sx = -24; sx < armLen + 36; sx += stripeW * 2) {
    ctx.beginPath();
    ctx.moveTo(sx, -barH / 2 - 4);
    ctx.lineTo(sx + stripeW, -barH / 2 - 4);
    ctx.lineTo(sx + stripeW - 14, barH / 2 + 4);
    ctx.lineTo(sx - 14, barH / 2 + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Crisp subtle border around bar
  ctx.strokeStyle = "rgba(25, 25, 30, 0.22)";
  ctx.lineWidth = 2;
  roundedRectPath(ctx, -12, -barH / 2, armLen + 16, barH, 6);
  ctx.stroke();

  // Pivot bolt cap
  ctx.fillStyle = "#E5E7EB";
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4B5563";
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * 4. Mechanical Split-Flap Day/Number Counter (Matches "CHECK YOUR NAILS" — DAYS 0 8)
 */
export function drawTanzilFlipCounter(
  ctx: any,
  opts: {
    cx: number;
    cy: number;
    label?: string;
    value: number;
    flipPhase?: number;
    scale?: number;
    alpha?: number;
  },
): void {
  const { cx, cy } = opts;
  const scale = opts.scale ?? 1.0;
  const alpha = clamp01(opts.alpha ?? 1);
  const label = (opts.label || "ДНИ").toUpperCase();
  const safeVal = Math.max(0, Math.min(99, Math.floor(opts.value)));
  const d1 = String(Math.floor(safeVal / 10));
  const d2 = String(safeVal % 10);
  const flipFrac = ((opts.flipPhase ?? 0) % 1 + 1) % 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const boxW = 330;
  const boxH = 186;

  // Soft realistic wall cast shadow
  ctx.fillStyle = "rgba(6, 15, 20, 0.45)";
  roundedRectPath(ctx, -boxW / 2 + 6, -boxH / 2 + 12, boxW, boxH, 24);
  ctx.fill();

  // Outer sleek charcoal matte housing
  ctx.fillStyle = "#1E242B";
  ctx.strokeStyle = "#36404C";
  ctx.lineWidth = 3;
  roundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 24);
  ctx.fill();
  ctx.stroke();

  // Subtle top label ("DAYS" / "ДНИ")
  ctx.fillStyle = "#9BA6B2";
  ctx.font = '700 18px "SalafiBody", "DejaVu Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 0, -boxH / 2 + 24);

  // Draw two split-flap digit cards
  const drawCard = (ox: number, digit: string, animateFlip: boolean) => {
    const cw = 128;
    const ch = 122;
    const topY = -boxH / 2 + 44;

    // Dark split-flap card recess
    ctx.fillStyle = "#0F1216";
    roundedRectPath(ctx, ox - cw / 2, topY, cw, ch, 14);
    ctx.fill();

    // Subtle upper half glossy card sheen
    ctx.fillStyle = "#171C22";
    roundedRectPath(ctx, ox - cw / 2 + 2, topY + 2, cw - 4, ch / 2 - 2, 12);
    ctx.fill();

    // Bold crisp white digit with C2 smooth split-flap compression (no V-cusp snap!)
    let flipShade = 0;
    ctx.save();
    ctx.translate(ox, topY + ch / 2 + 4);
    if (animateFlip && flipFrac < 0.28) {
      const u = smootherstep(flipFrac / 0.28);
      const wave = 0.5 + 0.5 * Math.cos(u * Math.PI * 2);
      const sq = 0.24 + 0.76 * wave;
      flipShade = (1 - wave) * 0.32;
      ctx.scale(1, sq);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '900 84px "SalafiDisplay", "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(digit, 0, 0);
    ctx.restore();

    if (flipShade > 0.005) {
      ctx.fillStyle = `rgba(0, 0, 0, ${flipShade.toFixed(3)})`;
      ctx.fillRect(ox - cw / 2 + 2, topY + ch / 2, cw - 4, ch / 2 - 2);
    }

    // Mechanical horizontal split hinge crease across middle of tile
    ctx.fillStyle = "#080A0D";
    ctx.fillRect(ox - cw / 2, topY + ch / 2 - 2, cw, 4);
    // Tiny side hinge notches
    ctx.fillStyle = "#3A4450";
    ctx.fillRect(ox - cw / 2 - 2, topY + ch / 2 - 6, 6, 12);
    ctx.fillRect(ox + cw / 2 - 4, topY + ch / 2 - 6, 6, 12);
  };

  drawCard(-74, d1, false);
  drawCard(74, d2, true);

  ctx.restore();
}

/**
 * Minimalist floating shelf & crisp vector props (for teal counter room / wudu / cleanliness scenes)
 */
export function drawTanzilFloatingShelfProps(
  ctx: any,
  cx: number,
  shelfY: number,
  alpha = 1,
): void {
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  const shelfW = 420;
  // Brackets under shelf
  ctx.fillStyle = "#7D959E";
  ctx.fillRect(cx - 140, shelfY + 12, 14, 34);
  ctx.fillRect(cx + 126, shelfY + 12, 14, 34);

  // Clean light-grey shelf plank with 2-tone underside shadow
  ctx.fillStyle = "#DFE6EB";
  roundedRectPath(ctx, cx - shelfW / 2, shelfY, shelfW, 14, 6);
  ctx.fill();
  ctx.fillStyle = "#B7C4CC";
  ctx.fillRect(cx - shelfW / 2 + 4, shelfY + 10, shelfW - 8, 5);

  // Left: minimalist clean teal/mint soap/oil bottle
  ctx.fillStyle = "#3B9EA8";
  roundedRectPath(ctx, cx - 150, shelfY - 68, 36, 68, 10);
  ctx.fill();
  ctx.fillStyle = "#DCE6EC";
  roundedRectPath(ctx, cx - 140, shelfY - 82, 16, 16, 4);
  ctx.fill();

  // Center: sleek minimalist miswak / cleanliness bar resting horizontally
  ctx.fillStyle = "#C7D2DA";
  roundedRectPath(ctx, cx - 78, shelfY - 18, 160, 14, 6);
  ctx.fill();
  ctx.fillStyle = "#E8EEF2";
  roundedRectPath(ctx, cx - 64, shelfY - 46, 138, 12, 5);
  ctx.fill();

  // Right: clean white ceramic water cup
  ctx.fillStyle = "#F0F4F7";
  roundedRectPath(ctx, cx + 106, shelfY - 52, 46, 52, 6);
  ctx.fill();
  ctx.fillStyle = "#CFD9E0";
  ctx.fillRect(cx + 132, shelfY - 52, 20, 52);

  ctx.restore();
}

/**
 * 5. Bold 2-Color All-Caps @tanzil_quran Hook Headline
 *    (Matches "NOT TALKING?", "THINK YOU'RE GENEROUS?", "CHECK YOUR NAILS")
 */
export function drawTanzilBold2ColorHeadline(
  ctx: any,
  opts: {
    headlineTop: string;
    headlineAccent: string;
    subLabel?: string;
    cx: number;
    topY: number;
    subY?: number;
    worldId: TanzilWorldId;
    localT: number;
    sceneAlpha: number;
    displayFont?: string;
    bodyFont?: string;
    /** When true, joins top + accent onto a single punchy 2-color horizontal line if short enough */
    preferSingleLine?: boolean;
  },
): void {
  const {
    headlineTop,
    headlineAccent,
    subLabel,
    cx,
    topY,
    subY = 1190,
    worldId,
    localT,
    sceneAlpha,
  } = opts;
  const dFont = opts.displayFont || '"SalafiDisplay", "DejaVu Sans", sans-serif';
  const bFont = opts.bodyFont || '"SalafiBody", "DejaVu Sans", sans-serif';
  const theme = getTanzilWorldTheme(worldId);

  const topStr = String(headlineTop || "").trim().toUpperCase();
  const accStr = String(headlineAccent || "").trim().toUpperCase();

  const topProg = smootherstep(clamp01(localT / 0.36));
  const accProg = easeOutBack(clamp01((localT - 0.08) / 0.44));
  const subProg = smootherstep(clamp01((localT - 0.22) / 0.40));

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  // Soft unclipped elliptical contrast veil behind headline on bright desert/stucco skies (zero hard box edge!)
  if (theme.isBrightSky && (topStr || accStr)) {
    const scrimA = clamp01(sceneAlpha * topProg * 0.28);
    if (scrimA > 0.005) {
      ctx.save();
      ctx.translate(cx, topY + 28);
      ctx.scale(1, 0.34);
      const scrimG = ctx.createRadialGradient(0, 0, 40, 0, 0, 450);
      scrimG.addColorStop(0, `rgba(22, 16, 10, ${scrimA.toFixed(3)})`);
      scrimG.addColorStop(0.52, `rgba(22, 16, 10, ${(scrimA * 0.42).toFixed(3)})`);
      scrimG.addColorStop(1, "rgba(22, 16, 10, 0)");
      ctx.fillStyle = scrimG;
      ctx.fillRect(-450, -450, 900, 900);
      ctx.restore();
    }
  }

  const drawBoldCrisp = (text: string, x: number, y: number, fillColor: string, fontSize: number, align: "left" | "center" = "center") => {
    ctx.font = `900 ${fontSize}px ${dFont}`;
    ctx.textAlign = align;
    // Tight dark flat-vector contrast outline + crisp drop shadow (zero blurry halo!)
    ctx.save();
    ctx.shadowColor = "rgba(10, 12, 18, 0.55)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.strokeStyle = "rgba(14, 16, 24, 0.72)";
    ctx.lineWidth = Math.max(5, fontSize * 0.12);
    ctx.strokeText(text, x, y);
    ctx.restore();

    ctx.fillStyle = fillColor;
    ctx.fillText(text, x, y);
  };

  const maxW = 790;
  const combinedLen = topStr.length + (topStr && accStr ? 1 : 0) + accStr.length;
  const canSingleLine = Boolean(opts.preferSingleLine && topStr && accStr && combinedLen <= 21);

  if (canSingleLine) {
    let fs = 54;
    ctx.font = `900 ${fs}px ${dFont}`;
    const gap = 18;
    while (fs > 32 && ctx.measureText(topStr).width + gap + ctx.measureText(accStr).width > maxW) {
      fs -= 2;
      ctx.font = `900 ${fs}px ${dFont}`;
    }
    const w1 = ctx.measureText(topStr).width;
    const w2 = ctx.measureText(accStr).width;
    const totalW = w1 + gap + w2;
    const startX = cx - totalW / 2;
    const yPos = topY + (1 - topProg) * 18;

    ctx.globalAlpha = clamp01(sceneAlpha * topProg);
    drawBoldCrisp(topStr, startX, yPos, theme.headlinePrimary, fs, "left");
    ctx.globalAlpha = clamp01(sceneAlpha * clamp01(accProg));
    drawBoldCrisp(accStr, startX + w1 + gap, yPos, theme.headlineAccent, fs, "left");
  } else {
    // Crisp 2-line stacked @tanzil_quran hook (Line 1 white, Line 2 bold gold/coral accent!)
    if (topStr) {
      let fs1 = 48;
      ctx.font = `900 ${fs1}px ${dFont}`;
      while (fs1 > 28 && ctx.measureText(topStr).width > maxW) {
        fs1 -= 2;
        ctx.font = `900 ${fs1}px ${dFont}`;
      }
      ctx.globalAlpha = clamp01(sceneAlpha * topProg);
      drawBoldCrisp(topStr, cx, topY + (1 - topProg) * 18, theme.headlinePrimary, fs1, "center");
    }

    if (accStr) {
      let fs2 = 56;
      ctx.font = `900 ${fs2}px ${dFont}`;
      while (fs2 > 30 && ctx.measureText(accStr).width > maxW) {
        fs2 -= 2;
        ctx.font = `900 ${fs2}px ${dFont}`;
      }
      ctx.save();
      const y2 = topY + 58 + (1 - clamp01(accProg)) * 14;
      const sc = 0.88 + 0.12 * accProg;
      ctx.globalAlpha = clamp01(sceneAlpha * clamp01(accProg));
      ctx.translate(cx, y2);
      ctx.scale(sc, sc);
      drawBoldCrisp(accStr, 0, 0, theme.headlineAccent, fs2, "center");
      ctx.restore();
    }
  }

  // Clean subtle sub-label pill cleanly below floor horizon (y=1190, safely above progress bar y=1238)
  if (subLabel && subLabel.trim().length > 0) {
    const cleanSub = subLabel.trim().toUpperCase();
    const subAlpha = clamp01(sceneAlpha * subProg * 0.94);
    ctx.font = `800 21px ${bFont}`;
    const tracking = 5.5;
    const chars = Array.from(cleanSub);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const textW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    const pillW = Math.min(600, textW + 52);
    const pillH = 34;
    const drawSubY = subY + (1 - subProg) * 10;

    ctx.globalAlpha = subAlpha;
    ctx.fillStyle = theme.subPillBg;
    roundedRectPath(ctx, cx - pillW / 2, drawSubY - pillH / 2, pillW, pillH, 17);
    ctx.fill();
    ctx.strokeStyle = theme.subPillBorder;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = theme.subPillText;
    ctx.textAlign = "left";
    let curX = cx - textW / 2;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], curX, drawSubY + 1);
      curX += widths[i] + tracking;
    }
  }

  ctx.restore();
}
