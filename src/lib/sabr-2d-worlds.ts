/**
 * SABR 2D CEL-SHADED WORLDS, CAMERA & KINETIC METAPHOR ENGINE
 *
 * Handcrafted 1080×1920 @ 60fps 2D Canvas / CPU-Skia renderer modeled directly
 * on the signature @sabr.stories4 visual language:
 *   - 8 distinct cel-shaded architectural & atmospheric Islamic worlds
 *   - Deterministic seeded procedural motion (0 Math.random(), flicker-free 60fps)
 *   - Virtual 2D cinema camera (8 moves including 2.55x clock_punch_zoom with
 *     5-echo ghosted radial hand motion-blur trails!)
 *   - Beat-to-beat transitions (cut, dissolve, dip_black, whip_slide)
 *   - TikTok safe-zone diegetic HUD overlays (AGE counter, frosted iOS notification card,
 *     floating golden Arabic calligraphy, top caption readability vignette)
 */

import {
  drawSabr2DStickman,
  drawSabr2DPrayerRow,
  computeSabrZeroSlipWalkPlacement,
  isSabrWalkingAction,
  type Sabr2DRenderStyle,
  type Sabr2DKufiColor,
  type Sabr2DActionId,
  type Sabr2DPropId,
} from "./sabr-2d-stickman-rig";
import {
  drawWorldBreakingChainsVoid,
  drawWorldFountainRipplesNight,
  drawWorldGeometricGirihDome,
  drawWorldHourglassSanctuary,
  drawWorldMushafRehalLight,
  drawWorldOliveCliffDawn,
  drawWorldOpeningArchDoors,
  drawWorldSundialCourtyard,
  type LivingWorldSharedHelpers,
} from "./sabr-2d-living-worlds";
import type { CompiledSabrLiveBeatFn } from "./sabr-2d-live-codegen";
import {
  applyLightingMoodGrade,
  compositeExtendedCinemaTransition,
  computeFramingGrammarTransform,
  drawForegroundDepthLayer,
  isExtendedCinemaTransition,
} from "./cinema-atmosphere-fx";
import {
  LIGHTING_MOOD_GRADES,
  type CinemaFramingGrammarId,
  type CinemaTransitionId,
  type ForegroundDepthLayerId,
  type LightingMoodId,
} from "./creative-genome-ledger";

import {
  EXTENDED_SABR_2D_WORLDS,
  isExtendedSabr2DWorld,
  renderExtendedSabr2DWorld,
  type Sabr2DExtendedWorldId,
} from "./sabr-2d-extended-worlds";

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC CONTRACT TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type Sabr2DWorldId =
  | "sabr_void_stage"
  | "sabr_storm_meadow"
  | "sabr_departure_hall"
  | "sabr_mosque_courtyard"
  | "sabr_night_room"
  | "sabr_mountain_ascent"
  | "sabr_desert_lantern"
  | "sabr_scales_crossroads"
  | "sabr_hourglass_sanctuary"
  | "sabr_sundial_courtyard"
  | "sabr_mushaf_rehal_light"
  | "sabr_breaking_chains_void"
  | "sabr_opening_arch_doors"
  | "sabr_fountain_ripples_night"
  | "sabr_olive_cliff_dawn"
  | "sabr_geometric_girih_dome"
  | Sabr2DExtendedWorldId;

export const ALL_SABR_2D_WORLDS: readonly Sabr2DWorldId[] = [
  "sabr_void_stage",
  "sabr_storm_meadow",
  "sabr_departure_hall",
  "sabr_mosque_courtyard",
  "sabr_night_room",
  "sabr_mountain_ascent",
  "sabr_desert_lantern",
  "sabr_scales_crossroads",
  "sabr_hourglass_sanctuary",
  "sabr_sundial_courtyard",
  "sabr_mushaf_rehal_light",
  "sabr_breaking_chains_void",
  "sabr_opening_arch_doors",
  "sabr_fountain_ripples_night",
  "sabr_olive_cliff_dawn",
  "sabr_geometric_girih_dome",
  ...EXTENDED_SABR_2D_WORLDS,
];

export type Sabr2DCameraMove =
  | "slow_push_in"
  | "dramatic_pull_out"
  | "pan_left_reveal"
  | "pan_right_reveal"
  | "clock_punch_zoom"
  | "dramatic_whip_pan"
  | "low_angle_rise"
  | "steady_contemplate"
  | "wide_to_hero"
  | "tilt_up_sky"
  | "parallax_drift"
  | "hero_medium_focus"
  | "action_closeup_frame"
  | "tracking_stride_follow";

export type Sabr2DTransition = CinemaTransitionId;
export type Sabr2DWeather =
  | "none"
  | "rain_storm"
  | "wind_leaves"
  | "glow_motes"
  | "stars"
  | "soundwaves"
  | "light_rays";

export interface Sabr2DBeatPlan {
  beatIndex: number;
  startSec: number;
  endSec: number;
  spokenText: string;
  worldId: Sabr2DWorldId;
  renderStyle: Sabr2DRenderStyle;
  action: Sabr2DActionId | "symbolic_only";
  prop: Sabr2DPropId;
  kufiColor: Sabr2DKufiColor;
  cameraMove: Sabr2DCameraMove;
  transition: Sabr2DTransition;
  weather: Sabr2DWeather;
  /** 6-axis ShotVisualDNA fields for guaranteed cross-video visual uniqueness */
  lightingMood?: LightingMoodId;
  framingGrammar?: CinemaFramingGrammarId;
  foregroundLayer?: ForegroundDepthLayerId;
  architectureSeed?: number;
  metaphorKey?: string;
  boardHeader?: string;
  boardStatus?: string;
  arabicFloat?: string;
  counterHud?: { label: string; from: number; to: number };
  notificationCard?: { app: string; text: string };
  kineticEmphasis?: boolean;
  emphasisTiltDeg?: number;
  plateShotIndex?: number;
  platePromptSummary?: string;
  framingHint?: string;
  /** Bespoke live-generated 60fps Canvas 2D JavaScript animation code for this exact spoken beat */
  liveCode?: string;
  /** Concise summary of the live-generated visual metaphor illustrating spokenText */
  liveConceptSummary?: string;
}

export interface Sabr2DStoryPlan {
  version: "sabr_2d_v1";
  totalDurationSec: number;
  primaryTheme: string;
  headerArabic?: string;
  beats: Sabr2DBeatPlan[];
}

// ═══════════════════════════════════════════════════════════════════════════════
// CANVAS GEOMETRY, FONTS & DETERMINISTIC TABLES (ZERO PER-FRAME ALLOCATIONS)
// ═══════════════════════════════════════════════════════════════════════════════

const W = 1080;
const H = 1920;

// Strict TikTok safe-zone bounds for HUD & diegetic text
const SAFE_LEFT = 100;
const SAFE_RIGHT = 860;
const SAFE_TOP = 265;
const SAFE_BOTTOM = 1500;

// Signature station clock world coordinates in sabr_departure_hall
const CLOCK_CX = 825;
const CLOCK_CY = 760;
const CLOCK_RADIUS = 118;

const TRANSITION_SEC = 0.42;

export function resolveTransitionDurationSec(
  transition: Sabr2DTransition,
  beatDurationSec: number,
): number {
  const safeDur = Math.max(0.4, Number.isFinite(beatDurationSec) ? beatDurationSec : 2.5);
  let base = TRANSITION_SEC; // 0.42s = 25 intermediate transition frames @ 60fps
  if (
    transition === "malaga_alcazaba_octagram_iris" ||
    transition === "elbasan_walnut_arch_veil" ||
    transition === "manisa_muradiye_lattice_unfurl"
  ) {
    base = 2.600; // 156 intermediate frames @ 60fps for Pass 98 Málaga Alcazaba octagram iris, Elbasan walnut arch veil & Manisa Muradiye lattice unfurl
  } else if (
    transition === "basra_limestone_octagram_iris" ||
    transition === "hyderabad_charminar_dome_veil" ||
    transition === "taiz_ashrafiya_lattice_unfurl"
  ) {
    base = 2.567; // 154 intermediate frames @ 60fps for Pass 97 Basra limestone octagram iris, Hyderabad Charminar dome veil & Taiz Ashrafiya lattice unfurl
  } else if (
    transition === "zaragoza_alabaster_octagram_iris" ||
    transition === "alanya_terracotta_arch_veil" ||
    transition === "kokand_turquoise_lattice_unfurl"
  ) {
    base = 2.533; // 152 intermediate frames @ 60fps for Pass 96 Zaragoza alabaster octagram iris, Alanya terracotta arch veil & Kokand turquoise lattice unfurl
  } else if (
    transition === "constantine_limestone_octagram_iris" ||
    transition === "hebron_cobalt_dome_veil" ||
    transition === "tozeur_ochre_lattice_unfurl"
  ) {
    base = 2.500; // 150 intermediate frames @ 60fps for Pass 95 Constantine limestone octagram iris, Hebron cobalt dome veil & Tozeur ochre lattice unfurl
  } else if (
    transition === "kyustendil_fatih_solar_iris" ||
    transition === "tozeur_ochre_brick_veil" ||
    transition === "urfa_limestone_turquoise_unfurl"
  ) {
    base = 2.467; // 148 intermediate frames @ 60fps for Pass 94 Kyustendil Fatih solar iris, Tozeur ochre brick veil & Urfa limestone turquoise unfurl
  } else if (
    transition === "bulgar_limestone_octagram_iris" ||
    transition === "gulbarga_dome_arcade_veil" ||
    transition === "bakhchisarai_marble_lattice_unfurl"
  ) {
    base = 2.433; // 146 intermediate frames @ 60fps for Pass 93 Bulgar limestone octagram iris, Gulbarga dome arcade veil & Bakhchisarai marble lattice unfurl
  } else if (
    transition === "ruse_danube_solar_iris" ||
    transition === "taroudant_ochre_qandil_veil" ||
    transition === "sinop_alaeddin_turquoise_unfurl"
  ) {
    base = 2.400; // 144 intermediate frames @ 60fps for Pass 92 Ruse Danube solar iris, Taroudant ochre qandil veil & Sinop Alaeddin turquoise unfurl
  } else if (
    transition === "zavareh_stucco_octagram_iris" ||
    transition === "mandu_sandstone_arch_veil" ||
    transition === "tokat_turquoise_lattice_unfurl"
  ) {
    base = 2.367; // 142 intermediate frames @ 60fps for Pass 91 Zavareh stucco octagram iris, Mandu sandstone arch veil & Tokat turquoise lattice unfurl
  } else if (
    transition === "silistra_danube_solar_iris" ||
    transition === "mahdia_sapphire_qandil_veil" ||
    transition === "tokat_gok_turquoise_unfurl"
  ) {
    base = 2.333; // 140 intermediate frames @ 60fps for Pass 90 Silistra Danube solar iris, Mahdia sapphire qandil veil & Tokat Gok turquoise unfurl
  } else if (
    transition === "hama_ablaq_octagram_iris" ||
    transition === "xian_celadon_qandil_veil" ||
    transition === "tripoli_mansouri_arch_unfurl"
  ) {
    base = 2.300; // 138 intermediate frames @ 60fps for Pass 89 Hama ablaq octagram iris, Xi'an celadon qandil veil & Tripoli Al-Mansouri arch unfurl
  } else if (
    transition === "shumen_tombul_solar_iris" ||
    transition === "tripoli_mansouri_emerald_veil" ||
    transition === "hamadan_alaviyan_stucco_unfurl"
  ) {
    base = 2.267; // 136 intermediate frames @ 60fps for Pass 88 Shumen Tombul solar iris, Tripoli Al-Mansouri emerald veil & Hamadan Alaviyan stucco unfurl
  } else if (
    transition === "nain_stucco_octagram_iris" ||
    transition === "jaunpur_atala_sandstone_veil" ||
    transition === "kastamonu_walnut_lattice_unfurl"
  ) {
    base = 2.233; // 134 intermediate frames @ 60fps for Pass 87 Nain stucco octagram iris, Jaunpur Atala sandstone veil & Kastamonu walnut lattice unfurl
  } else if (
    transition === "ganja_turquoise_octagram_iris" ||
    transition === "kutahya_cobalt_qandil_veil" ||
    transition === "brunei_merbau_sanctuary_unfurl"
  ) {
    base = 2.200; // 132 intermediate frames @ 60fps for Pass 86 Ganja turquoise octagram iris, Kutahya cobalt qandil veil & Brunei merbau sanctuary unfurl
  } else if (
    transition === "razgrad_ibrahim_solar_iris" ||
    transition === "aceh_camphor_emerald_veil" ||
    transition === "ahmedabad_jaali_sandstone_unfurl"
  ) {
    base = 2.167; // 130 intermediate frames @ 60fps for Pass 85 Razgrad Ibrahim solar iris, Aceh camphor-emerald veil & Ahmedabad jaali sandstone unfurl
  } else if (
    transition === "alula_sandstone_octagram_iris" ||
    transition === "turpan_emin_ochre_veil" ||
    transition === "zanjan_soltaniyeh_lattice_unfurl"
  ) {
    base = 2.133; // 128 intermediate frames @ 60fps for Pass 84 Al-Ula sandstone octagram iris, Turpan Emin ochre veil & Zanjan Soltaniyeh lattice unfurl
  } else if (
    transition === "ardabil_cobalt_octagram_iris" ||
    transition === "ahmadabad_jali_qandil_veil" ||
    transition === "bejaia_cedar_ribat_unfurl"
  ) {
    base = 2.100; // 126 intermediate frames @ 60fps for Pass 83 Ardabil cobalt octagram iris, Ahmadabad jali qandil veil & Bejaia cedar ribat unfurl
  } else if (
    transition === "plovdiv_dzhumaya_solar_iris" ||
    transition === "malacca_teak_jade_veil" ||
    transition === "lucknow_imambara_marble_unfurl"
  ) {
    base = 2.067; // 124 intermediate frames @ 60fps for Pass 82 Plovdiv Dzhumaya solar iris, Malacca teak-jade veil & Lucknow Imambara marble unfurl
  } else if (
    transition === "shakhrisabz_majolica_octagram_iris" ||
    transition === "essaouira_atlantic_sapphire_veil" ||
    transition === "jeddah_roshan_teak_lattice_unfurl"
  ) {
    base = 2.033; // 122 intermediate frames @ 60fps for Pass 81 Shakhrisabz majolica octagram iris, Essaouira Atlantic sapphire veil & Jeddah roshan teak lattice unfurl
  } else if (
    transition === "nakhchivan_kufic_octagram_iris" ||
    transition === "taza_bronze_qandil_veil" ||
    transition === "monastir_ribat_limestone_unfurl"
  ) {
    base = 2.000; // 120 intermediate frames @ 60fps for Pass 80 Nakhchivan Kufic octagram iris, Taza bronze qandil veil & Monastir ribat limestone unfurl
  } else if (
    transition === "baku_shirvanshah_octagram_iris" ||
    transition === "mombasa_swahili_coral_veil" ||
    transition === "tashkent_hazrati_majolica_unfurl"
  ) {
    base = 1.967; // 118 intermediate frames @ 60fps for Pass 79 Baku Shirvanshah octagram iris, Mombasa Swahili coral veil & Tashkent Hazrati majolica unfurl
  } else if (
    transition === "turkistan_timurid_octagram_iris" ||
    transition === "golconda_deccan_emerald_veil" ||
    transition === "djenne_toron_terracotta_unfurl"
  ) {
    base = 1.933; // 116 intermediate frames @ 60fps for Pass 78 Turkistan Timurid octagram iris, Golconda Deccan emerald veil & Djenne toron terracotta unfurl
  } else if (
    transition === "kayseri_seljuk_octagram_iris" ||
    transition === "bijapur_basalt_dome_veil" ||
    transition === "sousse_ribat_limestone_unfurl"
  ) {
    base = 1.900; // 114 intermediate frames @ 60fps for Pass 77 Kayseri Seljuk octagram iris, Bijapur basalt dome veil & Sousse ribat limestone unfurl
  } else if (
    transition === "diyarbakir_ablaq_octagram_iris" ||
    transition === "thatta_kashi_cobalt_veil" ||
    transition === "agadez_sahel_lattice_unfurl"
  ) {
    base = 1.867; // 112 intermediate frames @ 60fps for Pass 76 Diyarbakir ablaq octagram iris, Thatta kashi cobalt veil & Agadez sahel lattice unfurl
  } else if (
    transition === "bidar_silver_octagram_iris" ||
    transition === "sheki_shebeke_prism_veil" ||
    transition === "srinagar_walnut_khatamband_unfurl"
  ) {
    base = 1.833; // 110 intermediate frames @ 60fps for Pass 75 Bidar silver octagram iris, Sheki shebeke prism veil & Srinagar walnut khatamband unfurl
  } else if (
    transition === "erzurum_basalt_octagram_iris" ||
    transition === "sfax_limestone_arch_veil" ||
    transition === "kerman_turquoise_qanat_unfurl"
  ) {
    base = 1.800; // 108 intermediate frames @ 60fps for Pass 74 Erzurum basalt octagram iris, Sfax limestone arch veil & Kerman turquoise qanat unfurl
  } else if (
    transition === "ghazni_marble_octagram_iris" ||
    transition === "tetouan_zellij_horseshoe_veil" ||
    transition === "diriyah_najdi_crenellation_unfurl"
  ) {
    base = 1.767; // 106 intermediate frames @ 60fps for Pass 73 Ghazni marble octagram iris, Tetouan zellij horseshoe veil & Diriyah Najdi crenellation unfurl
  } else if (
    transition === "divrigi_sandstone_portal_iris" ||
    transition === "nablus_olive_arch_veil" ||
    transition === "djerba_turquoise_lattice_unfurl"
  ) {
    base = 1.733; // 104 intermediate frames @ 60fps for Pass 72 Divriği sandstone portal iris, Nablus olive arch veil & Djerba turquoise lattice unfurl
  } else if (
    transition === "balkh_lapis_astrolabe_iris" ||
    transition === "meknes_zellij_arch_veil" ||
    transition === "amasya_timber_lattice_unfurl"
  ) {
    base = 1.700; // 102 intermediate frames @ 60fps for Pass 71 Balkh lapis astrolabe iris, Meknes zellij arch veil & Amasya timber lattice unfurl
  } else if (
    transition === "qazvin_celestial_meridian_iris" ||
    transition === "tunis_zaytuna_arch_amber_veil" ||
    transition === "ghadames_oasis_lattice_unfurl"
  ) {
    base = 1.667; // 100 intermediate frames @ 60fps for Pass 70 Qazvin celestial meridian iris, Tunis Zaytuna arch amber veil & Ghadames oasis lattice unfurl
  } else if (
    transition === "samarra_malwiya_spiral_iris" ||
    transition === "kilwa_coral_dome_emerald_veil" ||
    transition === "balkh_lapis_octagon_unfurl"
  ) {
    base = 1.633; // 98 intermediate frames @ 60fps for Pass 69 Samarra Malwiya spiral iris, Kilwa coral dome emerald veil & Balkh lapis octagon unfurl
  } else if (
    transition === "sivas_seljuk_sundial_star_iris" ||
    transition === "lamu_coral_arch_qandil_veil" ||
    transition === "kashgar_jade_lattice_unfurl"
  ) {
    base = 1.600; // 96 intermediate frames @ 60fps for Pass 68 Sivas Seljuk sundial star iris, Lamu coral arch qandil veil & Kashgar jade lattice unfurl
  } else if (
    transition === "rayy_sextant_meridian_iris" ||
    transition === "zanzibar_coral_arch_emerald_veil" ||
    transition === "sivas_gok_medrese_star_unfurl"
  ) {
    base = 1.567; // 94 intermediate frames @ 60fps for Pass 67 Rayy sextant meridian iris, Zanzibar coral arch emerald veil & Sivas Gok Medrese star unfurl
  } else if (
    transition === "khiva_majolica_octagram_iris" ||
    transition === "seville_horseshoe_arch_amber_veil" ||
    transition === "tarim_hadrami_folio_unfurl"
  ) {
    base = 1.533; // 92 intermediate frames @ 60fps for Pass 66 Khiva majolica octagram iris, Seville horseshoe arch amber veil & Tarim Hadrami folio unfurl
  } else if (
    transition === "merv_observatory_armillary_iris" ||
    transition === "marrakech_koutoubia_zellij_veil" ||
    transition === "sarajevo_sebilj_copper_unfurl"
  ) {
    base = 1.400; // 84 intermediate frames @ 60fps for Pass 62 Merv observatory armillary iris, Marrakech Koutoubia zellij veil & Sarajevo sebilj copper unfurl
  } else if (
    transition === "mardin_artuqid_clock_gear_iris" ||
    transition === "multan_kashigari_cobalt_arch_veil" ||
    transition === "khiva_itchan_kala_majolica_unfurl"
  ) {
    base = 1.500; // 90 intermediate frames @ 60fps for Pass 65 Mardin Artuqid clock gear iris, Multan Kashigari cobalt arch veil & Khiva Itchan Kala majolica unfurl
  } else if (
    transition === "merv_wisdom_balance_zenith_iris" ||
    transition === "yazd_badgir_turquoise_arch_veil" ||
    transition === "chinguetti_sahara_folio_unfurl"
  ) {
    base = 1.467; // 88 intermediate frames @ 60fps for Pass 64 Merv wisdom balance zenith iris, Yazd badgir turquoise arch veil & Chinguetti Sahara folio unfurl
  } else if (
    transition === "fustat_astrolabe_azimuth_iris" ||
    transition === "tlemcen_horseshoe_lantern_veil" ||
    transition === "kashan_lusterware_star_unfurl"
  ) {
    base = 1.367; // 82 intermediate frames @ 60fps for Pass 61 Fustat astrolabe azimuth iris, Tlemcen horseshoe lantern veil & Kashan lusterware star unfurl
  } else if (
    transition === "merv_armillary_celestial_iris" ||
    transition === "tabriz_cobalt_muqarnas_arch_veil" ||
    transition === "aleppo_citadel_star_lattice_unfurl" ||
    transition === "palermo_astrolabe_celestial_iris" ||
    transition === "sanaa_qamariya_stained_arch_veil" ||
    transition === "timbuktu_sankore_parchment_unfurl"
  ) {
    base = 1.333; // 80 intermediate frames @ 60fps for Pass 60 Palermo astrolabe celestial iris, Sanaa qamariya stained arch veil & Timbuktu Sankore parchment unfurl
  } else if (
    transition === "toledo_astrolabe_rete_iris" ||
    transition === "tlemcen_horseshoe_arch_veil" ||
    transition === "shiraz_rose_gold_folio_unfurl"
  ) {
    base = 1.300; // 78 intermediate frames @ 60fps for Pass 59 Toledo astrolabe rete iris, Tlemcen horseshoe arch veil & Shiraz rose-gold folio unfurl
  } else if (
    transition === "maragheh_quadrant_azimuth_iris" ||
    transition === "alquds_golden_arch_lantern_veil" ||
    transition === "mosul_inlaid_octagram_unfurl"
  ) {
    base = 1.267; // 76 intermediate frames @ 60fps for Pass 58 Maragheh quadrant azimuth iris, Al-Quds golden arch lantern veil & Mosul inlaid octagram unfurl
  } else if (
    transition === "damascus_emerald_sundial_iris" ||
    transition === "cordoba_voussoir_arch_veil" ||
    transition === "umayyad_gilded_mosaic_unfurl"
  ) {
    base = 1.200; // 72 intermediate frames @ 60fps for Pass 57 Damascus emerald sundial iris, Cordoba voussoir arch veil & Umayyad gilded mosaic unfurl
  } else   if (
    transition === "cordoba_ivory_octagram_iris" ||
    transition === "nishapur_turquoise_torquetum_veil" ||
    transition === "herat_lapis_shamsa_cascade" ||
    transition === "qayrawan_octagram_brass_iris" ||
    transition === "bukhara_turquoise_vault_veil" ||
    transition === "samarkand_lapis_folio_unfurl" ||
    transition === "konya_turquoise_star_iris" ||
    transition === "baghdad_armillary_meridian_veil" ||
    transition === "iznik_cobalt_floral_cascade"
  ) {
    base = 1.200; // 72 intermediate frames @ 60fps for Pass 54 & Pass 55 optical transitions
  } else if (
    transition === "samarkand_turquoise_sextant_iris" ||
    transition === "cairo_mamluk_amber_arch_veil" ||
    transition === "bukhara_gilded_shamsa_unfurl"
  ) {
    base = 1.167; // 70 intermediate frames @ 60fps for Pass 52 Samarkand turquoise sextant iris, Cairo Mamluk amber arch veil & Bukhara gilded shamsa unfurl
  } else if (
    transition === "qayrawan_teak_rosette_iris" ||
    transition === "samarkand_meridian_arc_veil" ||
    transition === "bukhara_lapis_gilded_cascade" ||
    transition === "alhambra_cobalt_star_iris" ||
    transition === "granada_cobalt_arch_veil" ||
    transition === "andalusi_gilded_folio_unfurl"
  ) {
    base = 1.133; // 68 intermediate frames @ 60fps for Pass 51 Alhambra cobalt star iris, Granada cobalt arch veil & Andalusi gilded folio unfurl
  } else if (
    transition === "fez_octagram_lattice_iris" ||
    transition === "qayrawan_meridian_arc_veil" ||
    transition === "maghribi_gilded_folio_sweep" ||

    transition === "alhambra_muqarnas_star_iris" ||
    transition === "isfahan_turquoise_arch_veil" ||
    transition === "andalusi_gold_folio_cascade"
  ) {
    base = 1.100; // 66 intermediate frames @ 60fps for Pass 49/50 extended optical transitions
  } else if (
    transition === "fez_zellige_octagram_iris" ||
    transition === "qarawiyyin_arch_lattice_veil" ||
    transition === "maghribi_gold_folio_unfurl" ||
    transition === "cordoba_alabaster_arch_iris" ||
    transition === "marquetry_cedar_star_veil" ||
    transition === "saffron_quill_folio_sweep"
  ) {
    base = 1.067; // 64 intermediate frames @ 60fps for Pass 47/48 optical transitions

  } else if (
    transition === "cordoba_sundial_gnomon_iris" ||
    transition === "cedar_muqarnas_star_veil" ||
    transition === "kufic_parchment_arch_unfurl"
  ) {
    base = 1.033; // 62 intermediate frames @ 60fps for Pass 45 Cordoba sundial gnomon iris, cedar muqarnas star veil & Kufic parchment arch unfurl
  } else if (
    transition === "qibla_armillary_azimuth_iris" ||
    transition === "emerald_fanous_sanctuary_veil" ||
    transition === "iznik_octagram_tile_parting" ||
    transition === "bukhara_turquoise_dome_iris" ||
    transition === "cordoba_amber_arch_curtain" ||
    transition === "obsidian_kufic_brass_sweep"
  ) {
    base = 1.000; // 60 intermediate frames @ 60fps for Pass 44/45 optical transitions
  } else if (
    transition === "lapis_muqarnas_vault_iris" ||
    transition === "samarkand_calligraphy_scroll_unfurl" ||
    transition === "qayrawan_lantern_arch_curtain"
  ) {
    base = 0.967; // 58 intermediate frames @ 60fps for Pass 41 lapis muqarnas vault iris, samarkand calligraphy scroll unfurl & qayrawan lantern arch curtain
  } else if (
    transition === "jade_mishkat_arch_iris" ||
    transition === "amber_tasbih_meridian_veil" ||
    transition === "lapis_muhaqqaq_folio_unfurl"
  ) {
    base = 0.967; // 58 intermediate frames @ 60fps for Pass 42 jade mishkat, amber tasbih & lapis folio optical transitions
  } else if (
    transition === "shamsa_octagram_gold_iris" ||
    transition === "mishkat_amber_arch_unfurl" ||
    transition === "astrolabe_zenith_arc_veil" ||
    transition === "orrery_celestial_meridian_iris" ||
    transition === "sapphire_qandil_cobalt_veil" ||
    transition === "mashrabiya_cedar_lattice_parting"
  ) {
    base = 0.933; // 56 intermediate frames @ 60fps for Pass 40/41 optical transitions
  } else if (
    transition === "emerald_qandil_prism_iris" ||
    transition === "cedar_rosette_filigree_parting" ||
    transition === "wudu_crystal_ripple_curtain" ||
    transition === "clepsydra_golden_sand_iris" ||
    transition === "turquoise_fanous_octagram_veil" ||
    transition === "hibiscus_arch_crimson_curtain" ||
    transition === "turquoise_mosaic_rosette_iris" ||
    transition === "thuluth_gilded_folio_unfurl" ||
    transition === "sundial_meridian_sweep_veil"
  ) {
    base = 0.900; // 54 intermediate frames @ 60fps for Pass 35-39 optical transitions
  } else if (
    transition === "damascus_fanous_lattice_iris" ||
    transition === "sundial_meridian_gold_wipe" ||
    transition === "scriptorium_gold_leaf_curtain" ||
    transition === "fanous_starlight_lattice_iris" ||
    transition === "waqf_parchment_emerald_unfurl" ||
    transition === "myrtle_courtyard_dew_veil" ||
    transition === "kufic_gold_leaf_shimmer_veil" ||
    transition === "oasis_well_starlight_iris" ||
    transition === "brazier_ember_arch_parting"
  ) {
    base = 0.867; // 52 intermediate frames @ 60fps for Pass 34/35 optical transitions
  } else if (
    transition === "amber_qandil_halo_curtain" ||
    transition === "qibla_meridian_gold_parting" ||
    transition === "sahn_rain_ripple_iris"
  ) {
    base = 0.833; // 50 intermediate frames @ 60fps for Pass 31 amber qandil halo curtain, qibla meridian gold parting & sahn rain ripple iris
  } else if (
    transition === "olive_canopy_emerald_part" ||
    transition === "mabkhara_amber_mist_iris" ||
    transition === "azimuth_compass_gold_sweep"
  ) {
    base = 0.833; // 50 intermediate frames @ 60fps for Pass 33 olive canopy emerald part, mabkhara amber mist iris & azimuth compass gold sweep
  } else if (
    transition === "cypress_arch_emerald_veil" ||
    transition === "dallah_crescent_steam_iris" ||
    transition === "mizan_twin_beam_parting" ||
    transition === "mother_of_pearl_star_iris" ||
    transition === "orange_blossom_ripple_veil" ||
    transition === "mizan_arch_balance_curtain"
  ) {
    base = 0.800; // 48 intermediate frames @ 60fps for Pass 29/30/31 optical transitions
  } else if (
    transition === "rosette_octagram_aperture_bloom" ||
    transition === "ceramic_qandil_cobalt_veil" ||
    transition === "citrus_grove_arch_curtain"
  ) {
    base = 0.767; // 46 intermediate frames @ 60fps for Pass 27 rosette octagram aperture, ceramic qandil cobalt veil & citrus grove arch curtain
  } else if (
    transition === "qandil_filigree_halo_iris" ||
    transition === "kufic_scroll_ribbon_unfurl" ||
    transition === "sabil_arch_crystal_veil"
  ) {
    base = 0.767; // 46 intermediate frames @ 60fps for Pass 27 qandil filigree halo iris, kufic scroll ribbon unfurl & sabil arch crystal veil
  } else if (
    transition === "chandelier_halo_petal_iris" ||
    transition === "sadaqah_grain_veil_cascade" ||
    transition === "muqarnas_plumb_arch_curtain"
  ) {
    base = 0.800; // 48 intermediate frames @ 60fps for Pass 26 chandelier halo iris, sadaqah grain cascade & muqarnas plumb arch curtain
  } else if (
    transition === "zellige_octagram_petal_iris" ||
    transition === "zamzam_arch_cascade_curtain" ||
    transition === "candelabra_tri_arch_reveal"
  ) {
    base = 0.733; // 44 intermediate frames @ 60fps for Pass 24 zellige octagram iris, zamzam arch cascade & candelabra tri-arch reveal
  } else if (
    transition === "astrolabe_compass_aperture_bloom" ||
    transition === "brazier_hearth_lantern_veil" ||
    transition === "pomegranate_arch_petal_part"
  ) {
    base = 0.733; // 44 intermediate frames @ 60fps for Pass 24 astrolabe compass aperture, brazier hearth veil & pomegranate arch petal transitions
  } else if (
    transition === "qandil_star_aperture_bloom" ||
    transition === "ibrik_water_arc_curtain" ||
    transition === "muqarnas_tiered_arch_part"
  ) {
    base = 0.700; // 42 intermediate frames @ 60fps for Pass 23 qandil star aperture, ibrik water arc & muqarnas tiered arch transitions
  } else if (
    transition === "astrolabe_celestial_ring_aperture" ||
    transition === "damascene_muqarnas_cascade_wipe" ||
    transition === "crescent_minaret_dawn_curtain" ||
    transition === "mihrab_muqarnas_prism_curtain" ||
    transition === "crescent_astrolabe_horizon_iris" ||
    transition === "sanctuary_qandil_gold_veil"
  ) {
    base = 0.667; // 40 intermediate frames @ 60fps for Pass 22 muqarnas prism curtain, astrolabe horizon iris & sanctuary qandil gold veil
  } else if (
    transition === "andalusian_courtyard_arch_bloom" ||
    transition === "qibla_meridian_radial_sweep" ||
    transition === "velvet_sanctuary_drape_part"
  ) {
    base = 0.633; // 38 intermediate frames @ 60fps for Pass 18/21 Andalusian courtyard arch, Qibla meridian sweep & velvet sanctuary drape transitions
  } else if (
    transition === "mashrabiya_sunbeam_prism_wipe" ||
    transition === "sabil_water_veil_ripple_iris" ||
    transition === "kufic_scroll_gold_unfurl_curtain"
  ) {
    base = 0.64; // 38 intermediate frames @ 60fps for Pass 19 mashrabiya sunbeam prism, sabil water ripple & kufic scroll unfurl
  } else if (
    transition === "zamzam_ripple_caustic_iris" ||
    transition === "minbar_geometric_lattice_curtain" ||
    transition === "mihrab_crescent_sweep_veil"
  ) {
    base = 0.63; // 38 intermediate frames @ 60fps for Pass 16/17 Zamzam caustic iris, Minbar lattice & crescent veil sweeps
  } else if (
    transition === "mihrab_brass_filigree_iris" ||
    transition === "pool_ripple_concentric_dissolve" ||
    transition === "compass_arc_geometric_wipe" ||
    transition === "arabesque_rosette_petal_bloom" ||
    transition === "sanctuary_twin_arch_slide" ||
    transition === "qalam_golden_diagonal_veil" ||
    transition === "muqarnas_starburst_aperture" ||
    transition === "shadirvan_ripple_curtain_dissolve" ||
    transition === "cedar_lattice_shutter_reveal" ||
    transition === "muqarnas_honeycomb_golden_bloom" ||
    transition === "clepsydra_water_ripple_iris" ||
    transition === "archway_lantern_curtain_reveal"
  ) {
    base = 0.60; // 36 intermediate frames @ 60fps for Pass 15/16 optical mihrab filigree, pool ripple, compass arc, arabesque rosette, twin-arch & qalam sweeps
  } else if (
    transition === "zellige_mosaic_bloom_wipe" ||
    transition === "crescent_eclipse_veil_dissolve" ||
    transition === "minaret_vertical_dawn_curtain"
  ) {
    base = 0.58; // 35 intermediate frames @ 60fps for Pass 14 optical zellige, crescent eclipse & minaret dawn transitions
  } else if (
    transition === "saff_colonnade_light_curtain" ||
    transition === "astrolabe_celestial_ring_iris" ||
    transition === "kufic_ribbon_diagonal_veil"
  ) {
    base = 0.57; // 34 intermediate frames @ 60fps for Pass 13 optical colonnade curtain, astrolabe iris & kufic ribbon veil
  } else if (
    transition === "zellige_mosaic_diamond_iris" ||
    transition === "minaret_vertical_dawn_part" ||
    transition === "crescent_astrolabe_meridian_wipe"
  ) {
    base = 0.56; // 34 intermediate frames @ 60fps for Pass 12 optical zellige, minaret & meridian sweeps
  } else if (
    transition === "mashrabiya_lattice_bloom" ||
    transition === "mihrab_golden_curtain_part" ||
    transition === "crescent_meridian_arc_sweep"
  ) {
    base = 0.53; // 32 intermediate frames @ 60fps for Pass 11 optical mashrabiya, mihrab curtain & crescent meridian sweeps
  } else if (
    transition === "mashrabiya_lattice_shutter_part" ||
    transition === "mihrab_golden_arch_bloom" ||
    transition === "astrolabe_ring_celestial_sweep"
  ) {
    base = 0.54; // 32 intermediate frames @ 60fps for Pass 10 optical mashrabiya, mihrab & astrolabe sweeps
  } else if (
    transition === "muqarnas_dome_petal_iris" ||
    transition === "qibla_arch_golden_curtain" ||
    transition === "crescent_star_veil_dissolve" ||
    transition === "lantern_halo_bloom_wipe" ||
    transition === "qandil_lantern_bloom_iris" ||
    transition === "muqarnas_vault_curtain_reveal" ||
    transition === "calligraphy_gold_ribbon_wipe"
  ) {
    base = 0.50; // 30 intermediate frames @ 60fps for Pass 9 majestic muqarnas, qandil & lantern-bloom optical reveals
  } else if (
    transition === "andalusian_star_filigree_iris" ||
    transition === "celestial_crescent_veil_sweep" ||
    transition === "courtyard_arch_column_part" ||
    transition === "khatam_sixteen_star_bloom_iris" ||
    transition === "zellige_petal_bloom_iris" ||
    transition === "rosette_twelve_star_bloom" ||
    transition === "crescent_horizon_rise" ||
    transition === "twin_scroll_unroll_wipe" ||
    transition === "vertical_scroll_parchment_unroll" ||
    transition === "prism_light_curtain_part"
  ) {
    base = 0.46; // 28 intermediate frames @ 60fps for Pass 8 optical filigree & column-part sweeps
  } else if (
    transition === "olive_oil_gold_wash" ||
    transition === "lantern_radial_iris_bloom" ||
    transition === "mihrab_triple_veil_part"
  ) {
    base = 0.44; // 26 intermediate frames @ 60fps for ultra-silky optical light-veil transitions
  } else if (transition === "dip_black") {
    base = 0.38; // 23 intermediate frames @ 60fps, exact velvet iris midpoint at 0.19s
  } else if (transition === "whip_slide") {
    base = 0.30; // 18 intermediate frames @ 60fps for brisk kinetic whip
  }
  return Math.min(base, Math.max(0.16, safeDur * 0.26));
}

const FONT_CONDENSED = '"Oswald", "SalafiDisplay", "DejaVu Sans", sans-serif';
const FONT_DISPLAY = '"SalafiDisplay", "Montserrat", "DejaVu Sans", sans-serif';
const FONT_BODY = '"SalafiBody", "SalafiDisplay", "DejaVu Sans", sans-serif';
const FONT_ARABIC = '"DejaVu Serif", "FreeSerif", "DejaVu Sans", serif';

const INK_DARK = "#0B0E14";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** C2 quintic smootherstep (f'=f''=0 at 0, 1; smooth inflection at 0.5) */
function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** C∞ smooth bell envelope (0 at 0 and 1, zero derivative at both endpoints) */
function cycleBell(u01: number): number {
  const s = Math.sin(clamp01(u01) * Math.PI);
  return s * s;
}

function easeInOutQuad(t: number): number {
  return smootherstep(t);
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  return smootherstep(t);
}

function easeOutQuart(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u;
}

function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x * x * x * x * (35 - 84 * x + 70 * x * x - 20 * x * x * x);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/** Deterministic PRNG (Mulberry32) — zero Math.random() calls anywhere */
function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  warm: boolean;
}

interface RainStreak {
  x0: number;
  y0: number;
  len: number;
  speed: number;
  width: number;
  alpha: number;
  depth: number;
}

interface RainSplash {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
}

interface WindLeaf {
  x0: number;
  y0: number;
  size: number;
  speedX: number;
  speedY: number;
  spinSpeed: number;
  phase: number;
  tone: 0 | 1 | 2;
}

interface GlowMote {
  x0: number;
  y0: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  gold: boolean;
}

interface GrassBlade {
  x: number;
  y: number;
  h: number;
  w: number;
  lean: number;
  phase: number;
  tone: 0 | 1 | 2;
}

const STARS: readonly StarParticle[] = (() => {
  const rnd = createSeededRng(0x5ab8101);
  const out: StarParticle[] = [];
  for (let i = 0; i < 120; i++) {
    out.push({
      x: rnd() * W,
      y: 40 + rnd() * 1020,
      r: 0.9 + rnd() * 2.4,
      phase: rnd() * Math.PI * 2,
      speed: 1.1 + rnd() * 2.8,
      warm: rnd() > 0.62,
    });
  }
  return out;
})();

const RAIN_STREAKS: readonly RainStreak[] = (() => {
  const rnd = createSeededRng(0x5ab8202);
  const out: RainStreak[] = [];
  for (let i = 0; i < 96; i++) {
    const depth = i < 34 ? 0.55 : i < 72 ? 0.85 : 1.15;
    out.push({
      x0: rnd() * (W + 520),
      y0: rnd() * H,
      len: (78 + rnd() * 135) * depth,
      speed: (1250 + rnd() * 580) * depth,
      width: (1.5 + rnd() * 1.9) * depth,
      alpha: 0.24 + rnd() * 0.44,
      depth,
    });
  }
  return out;
})();

const RAIN_SPLASHES: readonly RainSplash[] = (() => {
  const rnd = createSeededRng(0x5ab8303);
  const out: RainSplash[] = [];
  for (let i = 0; i < 28; i++) {
    const x = 40 + rnd() * (W - 80);
    // Align splashes along the diagonal storm meadow dirt path / meadow floor
    const pathY = 1700 - (x / W) * 205;
    out.push({
      x,
      y: pathY - 35 + rnd() * 140,
      phase: rnd(),
      speed: 1.8 + rnd() * 1.6,
      size: 10 + rnd() * 14,
    });
  }
  return out;
})();

const WIND_LEAVES: readonly WindLeaf[] = (() => {
  const rnd = createSeededRng(0x5ab8404);
  const out: WindLeaf[] = [];
  for (let i = 0; i < 38; i++) {
    out.push({
      x0: rnd() * (W + 300),
      y0: 200 + rnd() * 1400,
      size: 10 + rnd() * 16,
      speedX: 260 + rnd() * 340,
      speedY: 45 + rnd() * 110,
      spinSpeed: (rnd() > 0.5 ? 1 : -1) * (2.2 + rnd() * 3.8),
      phase: rnd() * Math.PI * 2,
      tone: (i % 3) as 0 | 1 | 2,
    });
  }
  return out;
})();

const GLOW_MOTES: readonly GlowMote[] = (() => {
  const rnd = createSeededRng(0x5ab8505);
  const out: GlowMote[] = [];
  for (let i = 0; i < 56; i++) {
    out.push({
      x0: 40 + rnd() * (W - 80),
      y0: 260 + rnd() * 1460,
      r: 1.6 + rnd() * 3.8,
      vx: -14 + rnd() * 28,
      vy: -(16 + rnd() * 36),
      phase: rnd() * Math.PI * 2,
      gold: rnd() > 0.32,
    });
  }
  return out;
})();

const MEADOW_MID_GRASS: readonly GrassBlade[] = (() => {
  const rnd = createSeededRng(0x5ab8606);
  const out: GrassBlade[] = [];
  for (let i = 0; i < 68; i++) {
    const x = -20 + (i / 67) * (W + 40) + (rnd() - 0.5) * 18;
    const hillY = 1488 - Math.sin((x / W) * Math.PI * 0.9) * 22 + (rnd() - 0.5) * 48;
    out.push({
      x,
      y: hillY,
      h: 36 + rnd() * 44,
      w: 11 + rnd() * 9,
      lean: -14 + rnd() * 20,
      phase: rnd() * Math.PI * 2,
      tone: (i % 3) as 0 | 1 | 2,
    });
  }
  return out;
})();

const MEADOW_FG_GRASS: readonly GrassBlade[] = (() => {
  const rnd = createSeededRng(0x5ab8707);
  const out: GrassBlade[] = [];
  for (let i = 0; i < 64; i++) {
    const x = -40 + (i / 63) * (W + 80) + (rnd() - 0.5) * 24;
    // Higher tufts on bottom-right & bottom-left framing the dirt path, matching step_60_shot_1
    const edgeLift = x > 580 ? ((x - 580) / 500) * 145 : 0;
    const baseY = 1860 - edgeLift + (rnd() - 0.5) * 115;
    out.push({
      x,
      y: baseY,
      h: 115 + rnd() * 145,
      w: 22 + rnd() * 18,
      lean: -26 + rnd() * 38,
      phase: rnd() * Math.PI * 2,
      tone: (i % 3) as 0 | 1 | 2,
    });
  }
  return out;
})();

// Reusable offscreen transition buffer so 60fps dissolves/slides never thrash memory
let cachedOffscreenCanvas: any = null;
let cachedOffscreenCtx: any = null;

function getReusableOffscreen(
  createOffscreenCanvas?: (w: number, h: number) => any,
): { canvas: any; ctx: any } | null {
  if (cachedOffscreenCanvas && cachedOffscreenCtx) {
    return { canvas: cachedOffscreenCanvas, ctx: cachedOffscreenCtx };
  }
  if (!createOffscreenCanvas) return null;
  try {
    const canvas = createOffscreenCanvas(W, H);
    const ctx = canvas?.getContext?.("2d");
    if (!canvas || !ctx) return null;
    cachedOffscreenCanvas = canvas;
    cachedOffscreenCtx = ctx;
    return { canvas, ctx };
  } catch {
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// LOW-LEVEL CANVAS DRAWING HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

function traceRoundedRect(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCrescentMoon(
  ctx: any,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  _bgColor: string,
  glowAlpha = 0.28,
): void {
  ctx.save();
  if (glowAlpha > 0) {
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius * 3.4);
    glow.addColorStop(0, `rgba(248, 220, 140, ${glowAlpha.toFixed(3)})`);
    glow.addColorStop(0.45, `rgba(245, 200, 105, ${(glowAlpha * 0.35).toFixed(3)})`);
    glow.addColorStop(1, "rgba(245, 200, 105, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Exact two-arc geometric crescent (100% transparent interior cutout — never paints a dark disk!)
  const R = radius;
  const r = radius * 0.84;
  const dx = radius * 0.42;
  const dy = -radius * 0.14;
  const d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, R * R - a * a));
  const ux = dx / d;
  const uy = dy / d;
  const mx = cx + a * ux;
  const my = cy + a * uy;
  const p1x = mx - h * uy;
  const p1y = my + h * ux;
  const p2x = mx + h * uy;
  const p2y = my - h * ux;

  const c2x = cx + dx;
  const c2y = cy + dy;
  const a1 = Math.atan2(p1y - cy, p1x - cx);
  const a2 = Math.atan2(p2y - cy, p2x - cx);
  const b1 = Math.atan2(p1y - c2y, p1x - c2x);
  const b2 = Math.atan2(p2y - c2y, p2x - c2x);

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, R, a1, a2, false);
  ctx.arc(c2x, c2y, r, b2, b1, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPointedIslamicArchPath(
  ctx: any,
  cx: number,
  bottomY: number,
  halfW: number,
  totalH: number,
): void {
  const springY = bottomY - totalH * 0.56;
  const apexY = bottomY - totalH;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, bottomY);
  ctx.lineTo(cx - halfW, springY);
  ctx.bezierCurveTo(
    cx - halfW,
    springY - totalH * 0.24,
    cx - halfW * 0.42,
    apexY + totalH * 0.09,
    cx,
    apexY,
  );
  ctx.bezierCurveTo(
    cx + halfW * 0.42,
    apexY + totalH * 0.09,
    cx + halfW,
    springY - totalH * 0.24,
    cx + halfW,
    springY,
  );
  ctx.lineTo(cx + halfW, bottomY);
  ctx.closePath();
}

function drawStarfield(
  ctx: any,
  tSec: number,
  maxY: number,
  alphaScale: number,
  parallaxX = 0,
): void {
  ctx.save();
  // Batch stars into 2 simple buckets (warm + cool) for blazing fast CPU Skia rendering
  // Padded wrap span (W + 24, offset -12) guarantees stars wrap 100% off-screen (zero edge pop!)
  const starSpan = W + 24;
  ctx.fillStyle = `rgba(255, 240, 200, ${(0.82 * alphaScale).toFixed(3)})`;
  ctx.beginPath();
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    if (!s.warm || s.y > maxY) continue;
    const tw = 0.55 + 0.45 * Math.sin(tSec * s.speed + s.phase);
    const sx = (((s.x + parallaxX) % starSpan + starSpan) % starSpan) - 12;
    const rr = s.r * (0.65 + 0.45 * tw);
    ctx.moveTo(sx + rr, s.y);
    ctx.arc(sx, s.y, rr, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = `rgba(215, 232, 255, ${(0.76 * alphaScale).toFixed(3)})`;
  ctx.beginPath();
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    if (s.warm || s.y > maxY) continue;
    const tw = 0.55 + 0.45 * Math.sin(tSec * s.speed + s.phase);
    const sx = (((s.x + parallaxX) % starSpan + starSpan) % starSpan) - 12;
    const rr = s.r * (0.65 + 0.45 * tw);
    ctx.moveTo(sx + rr, s.y);
    ctx.arc(sx, s.y, rr, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawGlowMotesLayer(
  ctx: any,
  tSec: number,
  alphaScale: number,
  goldBias = true,
  parallaxX = 0,
): void {
  // Fast 4-pass batched concentric glow motes (0 per-particle gradients -> <0.4ms on CPU Skia!)
  ctx.save();
  const aOuter = clamp01(alphaScale * 0.16);
  const aMid = clamp01(alphaScale * 0.32);
  const aCore = clamp01(alphaScale * 0.78);

  const renderGroup = (wantGold: boolean) => {
    const xSpan = W + 120;
    const renderPass = (fillStyle: string, rMult: number) => {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      for (let i = 0; i < GLOW_MOTES.length; i++) {
        const m = GLOW_MOTES[i];
        const isGold = goldBias ? m.gold || i % 2 === 0 : m.gold;
        if (isGold !== wantGold) continue;
        const x =
          ((((m.x0 + m.vx * tSec + Math.sin(tSec * 0.9 + m.phase) * 26 + parallaxX) % xSpan) +
            xSpan) %
            xSpan) -
          60;
        const uY = ((((m.y0 + m.vy * tSec) % 1560) + 1560) % 1560) / 1560;
        const y = uY * 1560 + 200;
        // Smooth boundary envelope shrinks motes to r=0 before vertical wrap (eliminates y=200/1760 pops)
        const edgeEnv =
          Math.sin(Math.min(1, uY / 0.12) * Math.PI * 0.5) *
          Math.sin(Math.min(1, (1 - uY) / 0.12) * Math.PI * 0.5);
        const pulse = 0.55 + 0.45 * Math.sin(tSec * 2.1 + m.phase);
        const r = m.r * rMult * pulse * edgeEnv;
        if (r < 0.12) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    // Pass 1: Soft outer halo circles
    renderPass(
      wantGold
        ? `rgba(244, 196, 88, ${aOuter.toFixed(3)})`
        : `rgba(185, 215, 248, ${aOuter.toFixed(3)})`,
      3.1,
    );
    // Pass 2: Mid glow rings
    renderPass(
      wantGold
        ? `rgba(250, 218, 128, ${aMid.toFixed(3)})`
        : `rgba(215, 232, 255, ${aMid.toFixed(3)})`,
      1.55,
    );
    // Pass 3: Luminous core pinpoints
    renderPass(
      wantGold
        ? `rgba(255, 244, 198, ${aCore.toFixed(3)})`
        : `rgba(242, 248, 255, ${aCore.toFixed(3)})`,
      0.65,
    );
  };

  renderGroup(true);
  renderGroup(false);
  ctx.restore();
}

function drawDiagonalRainLayer(
  ctx: any,
  tSec: number,
  intensity = 1,
  withGroundSplashes = true,
): void {
  ctx.save();
  // Diagonal angle slanting top-right -> bottom-left (~24 deg from vertical, exact step_34_shot_1)
  const slantX = -0.43;
  const slantY = 1.0;

  // Batch rain streaks into 3 depth buckets (3 stroke() calls instead of 96!)
  const buckets = [
    { minD: 0, maxD: 0.7, width: 1.6, alpha: clamp01(0.28 * intensity) },
    { minD: 0.7, maxD: 1.0, width: 2.3, alpha: clamp01(0.44 * intensity) },
    { minD: 1.0, maxD: 2.0, width: 3.1, alpha: clamp01(0.62 * intensity) },
  ];

  ctx.lineCap = "round";
  const ySpan = H + 260;
  const xSpan = W + 460;
  for (let b = 0; b < buckets.length; b++) {
    const bk = buckets[b];
    ctx.strokeStyle = `rgba(214, 230, 250, ${bk.alpha.toFixed(3)})`;
    ctx.lineWidth = bk.width;
    ctx.beginPath();
    for (let i = 0; i < RAIN_STREAKS.length; i++) {
      const r = RAIN_STREAKS[i];
      if (r.depth < bk.minD || r.depth >= bk.maxD) continue;
      const travel = tSec * r.speed;
      const rawY = (((r.y0 + travel) % ySpan) + ySpan) % ySpan;
      const y1 = rawY - 160;
      const rawX = r.x0 + travel * slantX;
      const x1 = (((rawX % xSpan) + xSpan) % xSpan) - 120;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + r.len * slantX, y1 + r.len * slantY);
    }
    ctx.stroke();
  }

  if (withGroundSplashes) {
    ctx.lineWidth = 1.7;
    for (let i = 0; i < RAIN_SPLASHES.length; i++) {
      const sp = RAIN_SPLASHES[i];
      const cyc = ((tSec * sp.speed + sp.phase) % 1 + 1) % 1;
      if (cyc >= 0.85) continue;
      const u = cyc / 0.85;
      const env = Math.sin(u * Math.PI);
      const splashA = clamp01(0.42 * intensity * env);
      if (splashA < 0.006) continue;

      const rx = sp.size * (0.35 + cyc * 0.9);
      const ry = rx * 0.3;
      ctx.strokeStyle = `rgba(220, 236, 255, ${splashA.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, rx, ry, 0, 0, Math.PI * 2);

      if (cyc < 0.5) {
        const sPop = Math.sin((cyc / 0.5) * Math.PI);
        const hPop = sp.size * 0.65 * sPop * sPop;
        ctx.moveTo(sp.x - rx * 0.4, sp.y);
        ctx.lineTo(sp.x - rx * 0.88, sp.y - hPop);
        ctx.moveTo(sp.x + rx * 0.4, sp.y);
        ctx.lineTo(sp.x + rx * 0.88, sp.y - hPop);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWindLeavesLayer(ctx: any, tSec: number, gustStrength = 1): void {
  ctx.save();
  const leafColors = ["#2B781E", "#46A32A", "#D9A441"];
  const leafYSpan = H + 160;
  for (let i = 0; i < WIND_LEAVES.length; i++) {
    const lf = WIND_LEAVES[i];
    const x =
      W +
      160 -
      ((((tSec * lf.speedX * (0.75 + 0.35 * gustStrength) + lf.x0) % (W + 320)) + (W + 320)) %
        (W + 320));
    const wave = Math.sin(tSec * 2.8 + lf.phase) * 58;
    const uy = ((((lf.y0 + tSec * lf.speedY + wave) / (H - 120)) % 1) + 1) % 1;
    const y = uy * (H - 120) + 120;
    const leafAlpha = Math.min(1, Math.sin(uy * Math.PI) * 3.2);
    if (leafAlpha < 0.01) continue;
    const rot = tSec * lf.spinSpeed + lf.phase;

    ctx.save();
    ctx.globalAlpha = leafAlpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = leafColors[lf.tone];
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-lf.size, 0);
    ctx.quadraticCurveTo(0, -lf.size * 0.65, lf.size, 0);
    ctx.quadraticCurveTo(0, lf.size * 0.65, -lf.size, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Subtle curved wind gust ribbons (C∞ cycleBell = 0% entry/exit pop)
  ctx.lineCap = "round";
  for (let g = 0; g < 5; g++) {
    const cyc = ((tSec * 0.55 + g * 0.21) % 1 + 1) % 1;
    const gx = W + 220 - cyc * (W + 520);
    const gy = 540 + g * 210 + Math.sin(tSec * 1.9 + g) * 28;
    const ga = cycleBell(cyc) * 0.18 * clamp(gustStrength, 0.5, 1.4);
    if (ga < 0.004) continue;
    ctx.strokeStyle = `rgba(210, 228, 248, ${ga.toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.bezierCurveTo(gx + 95, gy - 26, gx + 190, gy + 24, gx + 285, gy - 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSoundwaveRings(
  ctx: any,
  originX: number,
  originY: number,
  tSec: number,
  voiceEnergy: number,
  maxRadius = 460,
  colorRgb = "247, 207, 106",
  alphaScale = 1,
): void {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const count = 4;
  const boost = (1 + clamp01(voiceEnergy) * 0.32) * alphaScale;
  for (let i = 0; i < count; i++) {
    const u = ((tSec * 0.36 + i / count) % 1 + 1) % 1;
    const radius = 26 + easeOutCubic(u) * maxRadius;
    const spawnIn = smootherstep(u / 0.18);
    const alpha = spawnIn * Math.pow(1 - u, 2.1) * 0.36 * boost;
    if (alpha < 0.005) continue;

    // Soft outer luminous atmospheric halo ring (eliminates sharp radar wireframe feel!)
    ctx.strokeStyle = `rgba(${colorRgb}, ${clamp01(alpha * 0.28).toFixed(3)})`;
    ctx.lineWidth = lerp(14, 5, u);
    ctx.beginPath();
    ctx.arc(originX, originY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Delicate luminous inner acoustic shimmer crest
    ctx.strokeStyle = `rgba(255, 240, 186, ${clamp01(alpha * 0.72).toFixed(3)})`;
    ctx.lineWidth = lerp(2.8, 1.0, u);
    ctx.beginPath();
    ctx.arc(originX, originY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle upper harmonic echo arc
    ctx.strokeStyle = `rgba(255, 246, 210, ${clamp01(alpha * 0.42).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(originX, originY, Math.max(8, radius - 10), -Math.PI * 0.82, Math.PI * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

interface VolumetricRaySpec {
  topX: number;
  topWidth: number;
  bottomSpread: number;
  length: number;
  angleRad: number;
  swayAmpRad: number;
  swaySpeed: number;
  pulseSpeed: number;
  phase: number;
  baseAlpha: number;
}

const VOLUMETRIC_RAYS: readonly VolumetricRaySpec[] = [
  {
    topX: 260,
    topWidth: 74,
    bottomSpread: 195,
    length: 1640,
    angleRad: 0.32,
    swayAmpRad: 0.018,
    swaySpeed: 0.38,
    pulseSpeed: 0.72,
    phase: 0.4,
    baseAlpha: 0.105,
  },
  {
    topX: 480,
    topWidth: 96,
    bottomSpread: 250,
    length: 1780,
    angleRad: 0.35,
    swayAmpRad: 0.022,
    swaySpeed: 0.31,
    pulseSpeed: 0.64,
    phase: 1.7,
    baseAlpha: 0.13,
  },
  {
    topX: 710,
    topWidth: 112,
    bottomSpread: 275,
    length: 1860,
    angleRad: 0.38,
    swayAmpRad: 0.016,
    swaySpeed: 0.44,
    pulseSpeed: 0.81,
    phase: 3.1,
    baseAlpha: 0.145,
  },
  {
    topX: 930,
    topWidth: 88,
    bottomSpread: 230,
    length: 1740,
    angleRad: 0.4,
    swayAmpRad: 0.02,
    swaySpeed: 0.35,
    pulseSpeed: 0.69,
    phase: 4.5,
    baseAlpha: 0.12,
  },
  {
    topX: 1140,
    topWidth: 78,
    bottomSpread: 210,
    length: 1660,
    angleRad: 0.42,
    swayAmpRad: 0.015,
    swaySpeed: 0.41,
    pulseSpeed: 0.77,
    phase: 5.4,
    baseAlpha: 0.1,
  },
];

function drawLightRaysLayer(
  ctx: any,
  tSec: number,
  voiceEnergy: number,
  parallaxX = 0,
): void {
  const voiceBoost = 1 + clamp01(voiceEnergy) * 0.42;
  ctx.save();
  try {
    ctx.globalCompositeOperation = "screen";
  } catch {
    // Fallback to standard alpha compositing when screen blend isn't supported
  }

  // Subtle celestial source bloom in the upper-right sky
  const bloomAlpha = clamp01((0.13 + Math.sin(tSec * 0.9) * 0.028) * voiceBoost);
  const bloomX = W * 0.76 + parallaxX * 0.45;
  const bloomY = -40;
  const bloom = ctx.createRadialGradient(bloomX, bloomY, 24, bloomX, bloomY, 620);
  bloom.addColorStop(0, `rgba(255, 238, 182, ${bloomAlpha.toFixed(3)})`);
  bloom.addColorStop(0.42, `rgba(248, 206, 108, ${(bloomAlpha * 0.44).toFixed(3)})`);
  bloom.addColorStop(1, "rgba(248, 206, 108, 0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, 900);

  // Soft translucent diagonal golden volumetric light beams breathing with voiceEnergy
  for (let i = 0; i < VOLUMETRIC_RAYS.length; i++) {
    const ray = VOLUMETRIC_RAYS[i];
    const pulse = 0.72 + 0.28 * Math.sin(tSec * ray.pulseSpeed + ray.phase);
    const peakAlpha = clamp01(ray.baseAlpha * pulse * voiceBoost);
    if (peakAlpha < 0.015) continue;

    const ang = ray.angleRad + Math.sin(tSec * ray.swaySpeed + ray.phase) * ray.swayAmpRad;
    const ox = ray.topX + parallaxX * (0.35 + i * 0.1);
    const oy = -120;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(ang);

    // Horizontally feathered soft volumetric cone (0 at left edge -> silky peak at center -> 0 at right edge)
    const softAlpha = clamp01(peakAlpha * 0.42);
    const halfSpread = Math.max(ray.topWidth, ray.bottomSpread) * 0.52;
    const beamGrad = ctx.createLinearGradient(-halfSpread, 0, halfSpread, 0);
    beamGrad.addColorStop(0, "rgba(255, 232, 158, 0)");
    beamGrad.addColorStop(0.28, `rgba(255, 232, 158, ${(softAlpha * 0.42).toFixed(3)})`);
    beamGrad.addColorStop(0.5, `rgba(255, 242, 194, ${softAlpha.toFixed(3)})`);
    beamGrad.addColorStop(0.72, `rgba(255, 232, 158, ${(softAlpha * 0.42).toFixed(3)})`);
    beamGrad.addColorStop(1, "rgba(255, 232, 158, 0)");

    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-ray.topWidth * 0.55, 0);
    ctx.lineTo(ray.topWidth * 0.55, 0);
    ctx.lineTo(ray.bottomSpread * 0.55, ray.length * 0.85);
    ctx.lineTo(-ray.bottomSpread * 0.55, ray.length * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHARACTER RIG BRIDGE (SINGLE CLEAN ADAPTER TO ./sabr-2d-stickman-rig)
// ═══════════════════════════════════════════════════════════════════════════════

interface HeroPlacement {
  x: number;
  floorY: number;
  scale: number;
  facing: 1 | -1;
  drawReflection?: boolean;
  walkCycle?: number;
}

function resolveWorldHeroWalk(
  beat: Sabr2DBeatPlan,
  baseX: number,
  scale: number,
  progress01: number,
  minX = 165,
  maxX = 875,
): { x: number; walkCycle?: number } {
  if (beat.action === "symbolic_only" || !isSabrWalkingAction(beat.action)) {
    return { x: baseX };
  }
  const beatDur = Math.max(1.5, (Number(beat.endSec) || 3.1) - (Number(beat.startSec) || 0));
  const wp = computeSabrZeroSlipWalkPlacement({
    baseX,
    progress01,
    beatDurationSec: beatDur,
    scale,
    facing: 1,
    action: beat.action,
    minX,
    maxX,
  });
  return { x: wp.x, walkCycle: wp.walkCycle };
}

function renderRigStickman(
  ctx: any,
  beat: Sabr2DBeatPlan,
  placement: HeroPlacement,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
): void {
  if (beat.action === "symbolic_only") return;
  drawSabr2DStickman(ctx, {
    x: placement.x,
    floorY: placement.floorY,
    scale: placement.scale,
    facing: placement.facing,
    tSec,
    beatProgress01: progress01,
    style: beat.renderStyle,
    action: beat.action,
    prop: beat.prop,
    kufiColor: beat.kufiColor,
    voiceEnergy,
    drawReflection: placement.drawReflection,
    walkCycle: placement.walkCycle,
  });
}

function renderRigPrayerRow(
  ctx: any,
  beat: Sabr2DBeatPlan,
  centerX: number,
  floorY: number,
  scale: number,
  count: number,
  tSec: number,
  beatProgress01?: number,
): void {
  if (beat.action === "symbolic_only") return;
  const rowAction:
    | "stand_humble"
    | "salah_ruku_sujood"
    | "salah_qiyam"
    | "salah_ruku"
    | "salah_sujood"
    | "salah_jalsah" =
    beat.action === "salah_ruku_sujood" ||
    beat.action === "salah_qiyam" ||
    beat.action === "salah_ruku" ||
    beat.action === "salah_sujood" ||
    beat.action === "salah_jalsah"
      ? beat.action
      : "stand_humble";
  const kufiColors: Sabr2DKufiColor[] =
    beat.renderStyle === "cel_outlined"
      ? [beat.kufiColor || "gold", "teal", "emerald", "terracotta", "gold"]
      : ["none"];
  drawSabr2DPrayerRow(ctx, {
    centerX,
    floorY,
    scale,
    tSec,
    style: beat.renderStyle,
    count,
    beatProgress01,
    action: rowAction,
    kufiColors,
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// VIRTUAL 2D CINEMA CAMERA ENGINE (14 CAMERA MOVES + MULTI-ANGLE FRAMINGS)
// ═══════════════════════════════════════════════════════════════════════════════

interface CameraState {
  zoom: number;
  /** World point that maps to screen target `(screenTargetX, screenTargetY)` */
  focusX: number;
  focusY: number;
  screenTargetX: number;
  screenTargetY: number;
  panX: number;
  panY: number;
  tiltRad: number;
  parallaxNormX: number;
  whipEchoAlpha: number;
  whipDx: number;
}

function getWorldFocalPoint(worldId: Sabr2DWorldId): { x: number; y: number } {
  switch (worldId) {
    case "sabr_departure_hall":
      return { x: CLOCK_CX, y: CLOCK_CY };
    case "sabr_storm_meadow":
      return { x: 540, y: 1290 };
    case "sabr_mosque_courtyard":
      return { x: 540, y: 1020 };
    case "sabr_night_room":
      return { x: 690, y: 1240 };
    case "sabr_mountain_ascent":
      return { x: 600, y: 1200 };
    case "sabr_desert_lantern":
      return { x: 540, y: 1280 };
    case "sabr_scales_crossroads":
      return { x: 540, y: 1060 };
    case "sabr_hourglass_sanctuary":
      return { x: 540, y: 1100 };
    case "sabr_sundial_courtyard":
      return { x: 540, y: 985 };
    case "sabr_mushaf_rehal_light":
      return { x: 540, y: 1210 };
    case "sabr_breaking_chains_void":
      return { x: 540, y: 1090 };
    case "sabr_opening_arch_doors":
      return { x: 540, y: 1140 };
    case "sabr_fountain_ripples_night":
      return { x: 540, y: 1240 };
    case "sabr_olive_cliff_dawn":
      return { x: 420, y: 1080 };
    case "sabr_geometric_girih_dome":
      return { x: 540, y: 1090 };
    case "sabr_void_stage":
    default:
      return { x: 510, y: 1180 };
  }
}

function getWorldHeroFocusPoint(beat: Sabr2DBeatPlan): { x: number; y: number } {
  if (beat.action === "symbolic_only") {
    return getWorldFocalPoint(beat.worldId);
  }
  switch (beat.worldId) {
    case "sabr_void_stage":
      return { x: 515, y: 1250 };
    case "sabr_storm_meadow":
      return { x: 485, y: 1305 };
    case "sabr_departure_hall":
      return beat.action === "sit_bench_wait" ? { x: 505, y: 1195 } : { x: 610, y: 1185 };
    case "sabr_mosque_courtyard":
      return { x: 530, y: 1345 };
    case "sabr_night_room":
      return { x: 525, y: 1320 };
    case "sabr_mountain_ascent":
      return { x: 505, y: 1185 };
    case "sabr_desert_lantern":
      return { x: 510, y: 1310 };
    case "sabr_scales_crossroads":
      return { x: 465, y: 1295 };
    default:
      // Extended worlds place the standing/acting believer on floorY≈1488 with upper torso around y≈1260
      if (isExtendedSabr2DWorld(beat.worldId)) {
        const seed = beat.architectureSeed ?? beat.beatIndex + 17;
        return { x: seed % 2 === 0 ? 495 : 585, y: 1260 };
      }
      return getWorldFocalPoint(beat.worldId);
  }
}

function computeCameraState(
  beat: Sabr2DBeatPlan,
  progress01: number,
  tSec: number,
  voiceEnergy: number,
): CameraState {
  const p = clamp01(progress01);
  const voice = clamp01(voiceEnergy);

  let zoom = 1.03;
  let focusX = W * 0.5;
  let focusY = H * 0.55;
  let screenTargetX = W * 0.5;
  let screenTargetY = H * 0.55;
  let panX = 0;
  let panY = 0;
  let tiltRad = 0;
  let parallaxNormX = 0;
  let whipEchoAlpha = 0;
  let whipDx = 0;

  switch (beat.cameraMove) {
    case "clock_punch_zoom": {
      const focal = getWorldFocalPoint(beat.worldId);
      const zCurve = easeInOutCubic(clamp01(p * 1.28));
      if (beat.worldId === "sabr_departure_hall") {
        // Exact step_36_shot_3 framing: zoom straight onto (825, 760) up to 2.55x!
        zoom = lerp(1.03, 2.55, zCurve);
        focusX = lerp(W * 0.5, CLOCK_CX, zCurve);
        focusY = lerp(H * 0.52, CLOCK_CY, zCurve);
        screenTargetX = lerp(W * 0.5, 515, zCurve);
        screenTargetY = lerp(H * 0.52, 985, zCurve);
        tiltRad = Math.sin(zCurve * Math.PI) * -0.018;
      } else {
        zoom = lerp(1.03, 1.78, zCurve);
        focusX = lerp(W * 0.5, focal.x, zCurve);
        focusY = lerp(H * 0.54, focal.y, zCurve);
        screenTargetX = W * 0.5;
        screenTargetY = H * 0.54;
      }
      break;
    }

    case "slow_push_in": {
      const e = easeInOutCubic(p);
      zoom = lerp(1.02, 1.13, e);
      focusX = 505;
      focusY = 1140;
      screenTargetX = 505;
      screenTargetY = 1140;
      break;
    }

    case "dramatic_pull_out": {
      const e = easeInOutQuad(p);
      zoom = lerp(1.15, 1.02, e);
      focusX = W * 0.5;
      focusY = H * 0.54;
      screenTargetX = W * 0.5;
      screenTargetY = H * 0.54;
      break;
    }

    case "pan_left_reveal": {
      const e = easeInOutQuad(p);
      zoom = lerp(1.12, 1.16, e);
      panX = lerp(52, -52, e);
      parallaxNormX = lerp(1, -1, e);
      break;
    }

    case "pan_right_reveal": {
      const e = easeInOutQuad(p);
      zoom = lerp(1.12, 1.16, e);
      panX = lerp(-52, 52, e);
      parallaxNormX = lerp(-1, 1, e);
      break;
    }

    case "dramatic_whip_pan": {
      const whipU = clamp01(p / 0.28);
      const whipE = easeOutQuart(whipU);
      const settle = smootherstep(p);
      zoom = lerp(1.24, 1.08, whipE) + settle * 0.03;
      panX = (1 - whipE) * 96;
      tiltRad = (1 - whipE) * -0.022;
      parallaxNormX = -panX / 96;
      const echo = Math.pow(1 - whipU, 2.2) * 0.42;
      if (echo > 0.002) {
        whipEchoAlpha = echo;
        whipDx = (1 - whipU) * 44;
      }
      break;
    }

    case "low_angle_rise": {
      const e = smootherstep(p);
      zoom = lerp(1.16, 1.08, e);
      panY = lerp(-72, 48, e);
      focusX = 515;
      focusY = 1220;
      screenTargetX = 515;
      screenTargetY = 1220;
      break;
    }

    case "steady_contemplate": {
      zoom = 1.03 + Math.sin(tSec * 0.65) * 0.012;
      panX = Math.sin(tSec * 0.42) * 6;
      panY = Math.cos(tSec * 0.36) * 5;
      parallaxNormX = panX / 60;
      break;
    }

    case "wide_to_hero": {
      const e = smootherstep(p);
      zoom = lerp(1.04, 1.26, e);
      focusX = 500;
      focusY = 1180;
      screenTargetX = 500;
      screenTargetY = 1150;
      panY = lerp(22, -18, e);
      break;
    }

    case "tilt_up_sky": {
      const e = smootherstep(p);
      zoom = lerp(1.14, 1.11, e);
      panY = lerp(-52, 82, e);
      break;
    }

    case "parallax_drift": {
      const e = smootherstep(p);
      zoom = 1.13;
      panX = lerp(-54, 54, e);
      panY = cycleBell(p) * -14;
      parallaxNormX = lerp(-1, 1, e);
      break;
    }

    case "hero_medium_focus": {
      const heroPt = getWorldHeroFocusPoint(beat);
      const e = easeInOutCubic(p);
      zoom = lerp(1.24, 1.33, e);
      focusX = heroPt.x;
      focusY = heroPt.y;
      screenTargetX = W * 0.5;
      screenTargetY = 1165;
      parallaxNormX = lerp(-0.25, 0.25, e);
      break;
    }

    case "action_closeup_frame": {
      const heroPt = getWorldHeroFocusPoint(beat);
      const e = easeInOutCubic(p);
      zoom = lerp(1.42, 1.52, e);
      focusX = beat.action === "symbolic_only" ? heroPt.x : heroPt.x + 26;
      focusY = beat.action === "symbolic_only" ? heroPt.y : heroPt.y + 22;
      screenTargetX = W * 0.5;
      screenTargetY = 1185;
      parallaxNormX = lerp(-0.18, 0.18, e);
      break;
    }

    case "tracking_stride_follow": {
      const heroPt = getWorldHeroFocusPoint(beat);
      const e = easeInOutQuad(p);
      zoom = lerp(1.16, 1.22, e);
      focusX = lerp(heroPt.x - 68, heroPt.x + 68, e);
      focusY = heroPt.y;
      screenTargetX = W * 0.5;
      screenTargetY = 1170;
      parallaxNormX = lerp(-0.85, 0.85, e);
      break;
    }
  }

  // Smooth cinema gimbal beat-entry settle & organic voice-energy micro-breathing
  const entrySettle =
    beat.beatIndex > 0 &&
    beat.cameraMove !== "clock_punch_zoom" &&
    beat.cameraMove !== "dramatic_whip_pan"
      ? Math.pow(1 - clamp01(p / 0.22), 2)
      : 0;
  const microBreath = Math.sin(tSec * 2.4) * 0.004 + voice * 0.011;
  zoom += microBreath + entrySettle * 0.022;
  panX += Math.sin(tSec * 0.88 + beat.beatIndex * 1.1) * 3.2;
  panY += Math.sin(tSec * 1.35) * 2.5 - voice * 3.0 + entrySettle * 8.0;

  // Kinetic emphasis pop & intentional dynamic tilt
  if (beat.kineticEmphasis) {
    const impact = Math.exp(-p * 7.5);
    zoom += impact * 0.055;
    const deg = typeof beat.emphasisTiltDeg === "number" ? beat.emphasisTiltDeg : 1.75;
    tiltRad += (deg * Math.PI) / 180 * (0.4 + 0.6 * Math.sin(clamp01(p * 1.4) * Math.PI * 0.5));
  }

  // Exact overscan-safe bounding clamp for [0..W, 0..H] procedural worlds:
  // guarantees 0.0% exposed black edge gaps under ANY pan, tilt, or zoom!
  const cosR = Math.cos(tiltRad);
  const sinR = Math.sin(tiltRad);
  const absCos = Math.abs(cosR);
  const absSin = Math.abs(sinR);
  const minSafeZoom =
    Math.max(
      (W * 0.5 * absCos + H * 0.5 * absSin) / (W * 0.5),
      (W * 0.5 * absSin + H * 0.5 * absCos) / (H * 0.5),
    ) + 0.004;
  if (zoom < minSafeZoom) {
    zoom = minSafeZoom;
  }
  const halfWorldW = (W * 0.5 * absCos + H * 0.5 * absSin) / zoom;
  const halfWorldH = (W * 0.5 * absSin + H * 0.5 * absCos) / zoom;
  const tx = screenTargetX + panX;
  const ty = screenTargetY + panY;
  const cx = focusX + (cosR * (W * 0.5 - tx) + sinR * (H * 0.5 - ty)) / zoom;
  const cy = focusY + (-sinR * (W * 0.5 - tx) + cosR * (H * 0.5 - ty)) / zoom;
  const safeCx = clamp(cx, Math.min(W * 0.5, halfWorldW + 1), Math.max(W * 0.5, W - halfWorldW - 1));
  const safeCy = clamp(cy, Math.min(H * 0.5, halfWorldH + 1), Math.max(H * 0.5, H - halfWorldH - 1));
  const dwx = safeCx - focusX;
  const dwy = safeCy - focusY;
  const safeTx = W * 0.5 - zoom * (cosR * dwx - sinR * dwy);
  const safeTy = H * 0.5 - zoom * (sinR * dwx + cosR * dwy);
  panX = safeTx - screenTargetX;
  panY = safeTy - screenTargetY;

  return {
    zoom,
    focusX,
    focusY,
    screenTargetX,
    screenTargetY,
    panX,
    panY,
    tiltRad,
    parallaxNormX,
    whipEchoAlpha,
    whipDx,
  };
}

function applyCameraTransform(ctx: any, cam: CameraState): void {
  ctx.translate(cam.screenTargetX + cam.panX, cam.screenTargetY + cam.panY);
  if (Math.abs(cam.tiltRad) > 1e-4) {
    ctx.rotate(cam.tiltRad);
  }
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.focusX, -cam.focusY);
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 1: SABR_VOID_STAGE (Exact step_47_shot_1.png Obsidian Reflection Stage)
// ═══════════════════════════════════════════════════════════════════════════════

function drawWorldVoidStage(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  const HORIZON_Y = 1545;

  // 1. Obsidian charcoal backdrop gradient (#08090D -> #171923)
  const bg = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  bg.addColorStop(0, "#08090D");
  bg.addColorStop(0.55, "#10121A");
  bg.addColorStop(1, "#171923");
  ctx.fillStyle = bg;
  ctx.fillRect(-160, -160, W + 320, HORIZON_Y + 160);

  // 2. Subtle backlit radial haze centered behind the hero figure
  const hazePulse = 0.055 + Math.sin(tSec * 1.4) * 0.008 + clamp01(voiceEnergy) * 0.02;
  const haze = ctx.createRadialGradient(505, 1140, 20, 505, 1140, 490);
  haze.addColorStop(0, `rgba(220, 226, 245, ${hazePulse.toFixed(3)})`);
  haze.addColorStop(0.5, `rgba(180, 190, 220, ${(hazePulse * 0.32).toFixed(3)})`);
  haze.addColorStop(1, "rgba(23, 25, 35, 0)");
  ctx.fillStyle = haze;
  ctx.fillRect(-120, 450, W + 240, HORIZON_Y - 450);

  // Localized luminous aura when hero carries a glowing prop (like step_47_shot_1)
  const hasWarmProp =
    String(beat.prop).includes("lantern") ||
    String(beat.prop).includes("quran") ||
    String(beat.prop).includes("mushaf") ||
    String(beat.prop).includes("light") ||
    String(beat.prop).includes("sadaqah") ||
    String(beat.prop).includes("scholar");
  if (hasWarmProp && beat.action !== "symbolic_only") {
    const aura = ctx.createRadialGradient(545, 1120, 8, 545, 1120, 230);
    aura.addColorStop(0, "rgba(255, 248, 224, 0.22)");
    aura.addColorStop(0.42, "rgba(246, 212, 130, 0.08)");
    aura.addColorStop(1, "rgba(246, 212, 130, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(545, 1120, 230, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Soft luminous dust motes floating in the void
  drawGlowMotesLayer(ctx, tSec, 0.42, true, cam.parallaxNormX * 18);

  // 4. Pure dark glossy reflection floor below y = 1545 (#040508)
  const floorGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, H + 160);
  floorGrad.addColorStop(0, "#040508");
  floorGrad.addColorStop(0.4, "#030406");
  floorGrad.addColorStop(1, "#010203");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-160, HORIZON_Y, W + 320, H - HORIZON_Y + 340);

  // Subtle floor specular sheen band right beneath the horizon
  const sheen = ctx.createLinearGradient(0, HORIZON_Y, 0, HORIZON_Y + 55);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.07)");
  sheen.addColorStop(0.25, "rgba(200, 210, 235, 0.025)");
  sheen.addColorStop(1, "rgba(4, 5, 8, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(-160, HORIZON_Y, W + 320, 55);

  // Crisp horizon line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.065)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-160, HORIZON_Y);
  ctx.lineTo(W + 160, HORIZON_Y);
  ctx.stroke();

  // 5. Stickman hero + glossy mirrored reflection below y = 1545 (zero-slip stride when walking!)
  if (beat.action !== "symbolic_only") {
    const voidScale = isSabrWalkingAction(beat.action) ? 1.48 : 1.82;
    const walkState = resolveWorldHeroWalk(beat, 495, voidScale, progress01, 150, 880);
    const heroPlacement: HeroPlacement = {
      x: walkState.x,
      floorY: HORIZON_Y,
      scale: voidScale,
      facing: 1,
      drawReflection: true,
      walkCycle: walkState.walkCycle,
    };

    // Soft feathered radial contact grounding shadow along the obsidian horizon
    const contactR = 96;
    ctx.save();
    ctx.translate(heroPlacement.x, HORIZON_Y + 2);
    ctx.scale(1, 0.14);
    const cg = ctx.createRadialGradient(0, 0, 8, 0, 0, contactR);
    cg.addColorStop(0, "rgba(0, 0, 0, 0.48)");
    cg.addColorStop(0.55, "rgba(0, 0, 0, 0.20)");
    cg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, contactR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Main luminous figure with integrated single-pass glossy floor reflection
    renderRigStickman(ctx, beat, heroPlacement, tSec, progress01, voiceEnergy);
  } else {
    // Symbolic-only void stage centerpiece: floating luminous golden Noor orb & subtle crescent rays
    const orbY = 1090 + Math.sin(tSec * 1.4) * 14;
    const orbGlow = ctx.createRadialGradient(510, orbY, 12, 510, orbY, 260);
    orbGlow.addColorStop(0, "rgba(255, 245, 210, 0.72)");
    orbGlow.addColorStop(0.28, "rgba(245, 200, 98, 0.28)");
    orbGlow.addColorStop(0.7, "rgba(245, 195, 85, 0.06)");
    orbGlow.addColorStop(1, "rgba(245, 195, 85, 0)");
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(510, orbY, 260, 0, Math.PI * 2);
    ctx.fill();

    // Soft glossy reflection pool on the obsidian floor
    const floorGlow = ctx.createRadialGradient(510, HORIZON_Y + 25, 8, 510, HORIZON_Y + 25, 220);
    floorGlow.addColorStop(0, "rgba(245, 202, 102, 0.16)");
    floorGlow.addColorStop(1, "rgba(4, 5, 8, 0)");
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.ellipse(510, HORIZON_Y + 28, 220, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Optional floating golden Arabic calligraphy phrase (matches step_47_shot_1!)
  if (beat.arabicFloat && beat.arabicFloat.trim()) {
    const floatY =
      (beat.action === "symbolic_only" ? 910 : 845) + Math.sin(tSec * 1.25) * 10;
    const floatX = beat.action === "symbolic_only" ? 510 : 695;
    const fadeIn = smoothstep(progress01 * 3.5);
    ctx.save();
    ctx.globalAlpha = 0.92 * fadeIn;
    ctx.font = `700 44px ${FONT_ARABIC}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Soft radial golden halo behind calligraphy (faster & cleaner than heavy blur)
    const cg = ctx.createRadialGradient(floatX, floatY, 8, floatX, floatY, 130);
    cg.addColorStop(0, "rgba(245, 205, 100, 0.25)");
    cg.addColorStop(1, "rgba(245, 205, 100, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(floatX, floatY, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F5D47C";
    ctx.fillText(beat.arabicFloat.trim(), floatX, floatY);
    ctx.restore();
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 2: SABR_STORM_MEADOW (Exact step_34_shot_1 & step_60_shot_1 Storm Hill)
// ═══════════════════════════════════════════════════════════════════════════════

function drawScallopedStormCloud(
  ctx: any,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number,
  topColor: string,
  bottomColor: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);

  const grad = ctx.createLinearGradient(0, -85, 0, 55);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.65, bottomColor);
  grad.addColorStop(1, "#0B1220");

  ctx.beginPath();
  ctx.moveTo(-210, 42);
  ctx.bezierCurveTo(-225, 10, -190, -28, -142, -24);
  ctx.bezierCurveTo(-132, -68, -72, -88, -28, -62);
  ctx.bezierCurveTo(6, -98, 86, -92, 112, -46);
  ctx.bezierCurveTo(162, -52, 208, -18, 205, 26);
  ctx.bezierCurveTo(212, 46, 178, 52, 145, 48);
  ctx.lineTo(-175, 48);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = "#080D16";
  ctx.lineWidth = 4.2;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Cel highlight along top puffy scallops
  ctx.strokeStyle = "rgba(85, 118, 160, 0.28)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-132, -24);
  ctx.bezierCurveTo(-115, -62, -62, -78, -26, -56);
  ctx.bezierCurveTo(8, -88, 76, -82, 104, -44);
  ctx.stroke();
  ctx.restore();
}

function drawTreeCanopyTier(
  ctx: any,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lobes: number,
  swayX: number,
): void {
  ctx.save();
  ctx.translate(cx + swayX, cy);

  const grad = ctx.createLinearGradient(0, -ry, 0, ry * 1.05);
  grad.addColorStop(0, "#1C5630");
  grad.addColorStop(0.42, "#113B21");
  grad.addColorStop(0.76, "#0A2617");
  grad.addColorStop(1, "#05140C");

  // Build organic puffed multi-lobe silhouette matching step_34_shot_1's iconic layered tree!
  ctx.beginPath();
  const pts = lobes * 2;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const bump = isOuter ? 1.06 : 0.88;
    const px = Math.cos(a) * rx * bump;
    const py = Math.sin(a) * ry * bump;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      const prevA = ((i - 1) / pts) * Math.PI * 2;
      const midA = (prevA + a) * 0.5;
      const cBump = isOuter ? 1.14 : 1.08;
      const cx1 = Math.cos(midA) * rx * cBump;
      const cy1 = Math.sin(midA) * ry * cBump;
      ctx.quadraticCurveTo(cx1, cy1, px, py);
    }
  }
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  // Bold hand-inked outline
  ctx.strokeStyle = "#070B0E";
  ctx.lineWidth = 5.5;
  ctx.stroke();

  // Soft curved cel highlight along upper canopy crown (no clip needed -> super fast!)
  ctx.strokeStyle = "rgba(48, 136, 76, 0.34)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(0, -ry * 0.14, rx * 0.82, ry * 0.72, 0, Math.PI * 1.14, Math.PI * 1.88);
  ctx.stroke();
  ctx.restore();
}

function drawBendingGreenSapling(
  ctx: any,
  baseX: number,
  baseY: number,
  tSec: number,
  voiceEnergy: number,
): void {
  // Dynamic storm wind gusts bending the flexible green sapling (exact step_34_shot_1 / step_60_shot_1!)
  const gust =
    0.46 +
    0.34 * Math.sin(tSec * 1.85) +
    0.18 * Math.sin(tSec * 4.2 + 0.9) +
    clamp01(voiceEnergy) * 0.16;
  const bendDir = -1; // Storm wind blowing right-to-left matching diagonal rain
  const height = 275;
  const tipBendX = bendDir * (42 + gust * 112);
  const tipDropY = 18 + gust * 48;

  const p0x = baseX;
  const p0y = baseY;
  const c1x = baseX + tipBendX * 0.14;
  const c1y = baseY - height * 0.44;
  const c2x = baseX + tipBendX * 0.58;
  const c2y = baseY - height * 0.82 + tipDropY * 0.4;
  const p3x = baseX + tipBendX;
  const p3y = baseY - height + tipDropY;

  const sampleCubic = (u: number) => {
    const mu = 1 - u;
    const x =
      mu * mu * mu * p0x +
      3 * mu * mu * u * c1x +
      3 * mu * u * u * c2x +
      u * u * u * p3x;
    const y =
      mu * mu * mu * p0y +
      3 * mu * mu * u * c1y +
      3 * mu * u * u * c2y +
      u * u * u * p3y;
    const dx =
      3 * mu * mu * (c1x - p0x) +
      6 * mu * u * (c2x - c1x) +
      3 * u * u * (p3x - c2x);
    const dy =
      3 * mu * mu * (c1y - p0y) +
      6 * mu * u * (c2y - c1y) +
      3 * u * u * (p3y - c2y);
    return { x, y, angle: Math.atan2(dy, dx) };
  };

  ctx.save();
  // Dark outline stem
  ctx.lineCap = "round";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(p0x, p0y);
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p3x, p3y);
  ctx.stroke();

  // Bright emerald inner flexible stem
  ctx.strokeStyle = "#48A82C";
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(p0x, p0y);
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p3x, p3y);
  ctx.stroke();

  // Cel highlight along sunlit edge
  ctx.strokeStyle = "#6CD149";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(p0x - 1.5, p0y);
  ctx.bezierCurveTo(c1x - 1.5, c1y, c2x - 1.5, c2y, p3x - 1.5, p3y);
  ctx.stroke();

  // 8 alternating curved green leaves flexing dynamically along the curved sapling!
  const leafPositions = [0.36, 0.46, 0.56, 0.66, 0.76, 0.85, 0.93, 1.0];
  for (let i = 0; i < leafPositions.length; i++) {
    const u = leafPositions[i];
    const pt = sampleCubic(u);
    const side = i % 2 === 0 ? -1 : 1;
    const flutter = Math.sin(tSec * 7.5 + i * 1.4) * (0.08 + gust * 0.14);
    const leafLen = 28 + (1 - Math.abs(u - 0.72)) * 28;
    const leafAngle =
      pt.angle + side * (0.62 - gust * 0.24) + (side > 0 ? -gust * 0.35 : -gust * 0.12) + flutter;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(leafAngle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(leafLen * 0.48, -leafLen * 0.36, leafLen, -leafLen * 0.08);
    ctx.quadraticCurveTo(leafLen * 0.46, leafLen * 0.32, 0, 0);
    ctx.closePath();

    ctx.fillStyle = i % 2 === 0 ? "#52BA32" : "#378E21";
    ctx.fill();
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Leaf center vein
    ctx.strokeStyle = "#225B13";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(leafLen * 0.72, -leafLen * 0.04);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawGrassTufts(
  ctx: any,
  blades: readonly GrassBlade[],
  tSec: number,
  windGust: number,
  parallaxX: number,
): void {
  const fills = ["#0F3314", "#184A1E", "#246428"];
  ctx.save();
  ctx.lineJoin = "round";
  // Batch organic slender curved blades by tone into 3 single draw calls (fast CPU Skia!)
  for (let tone = 0; tone < 3; tone++) {
    ctx.beginPath();
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      if (b.tone !== tone) continue;
      const bx = b.x + parallaxX;
      const wave = Math.sin(tSec * 2.8 + bx * 0.0085 + b.phase) * 14;
      const sway = wave - windGust * 26;
      const bladeH = b.h * 0.78;
      const halfBaseW = Math.min(b.w * 0.28, 7.5);
      const tipX = bx + b.lean * 0.8 + sway;
      // C∞ smooth inextensible bend shortening (eliminates Math.abs(sway) V-cusp jerk at sway=0)
      const tipY = b.y - bladeH + ((sway * sway) / (Math.hypot(sway, 14) + 14)) * 0.16;
      const ctrlX = bx + (b.lean + sway) * 0.34;
      const ctrlY = b.y - bladeH * 0.62;

      ctx.moveTo(bx - halfBaseW, b.y + 10);
      ctx.quadraticCurveTo(ctrlX - halfBaseW * 0.35, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + halfBaseW * 0.35, ctrlY, bx + halfBaseW, b.y + 10);
      ctx.closePath();
    }
    ctx.fillStyle = fills[tone];
    ctx.fill();
    ctx.strokeStyle = "rgba(6, 18, 9, 0.32)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawWorldStormMeadow(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  const windGust = 0.55 + 0.32 * Math.sin(tSec * 1.85) + 0.14 * Math.sin(tSec * 4.1);

  // 1. Deep storm-navy sky (#090F1C -> #18253A)
  const sky = ctx.createLinearGradient(0, -120, 0, 1480);
  sky.addColorStop(0, "#090F1C");
  sky.addColorStop(0.5, "#111B2E");
  sky.addColorStop(1, "#18253A");
  ctx.fillStyle = sky;
  ctx.fillRect(-200, -200, W + 400, 1750);

  // Subtle ambient storm cloud glow behind horizon (soft, non-strobing)
  const horizonHaze = ctx.createRadialGradient(620, 1220, 40, 620, 1220, 620);
  horizonHaze.addColorStop(0, "rgba(70, 98, 138, 0.24)");
  horizonHaze.addColorStop(1, "rgba(18, 28, 46, 0)");
  ctx.fillStyle = horizonHaze;
  ctx.fillRect(-160, 600, W + 320, 920);

  // 2. Layered drifting dark-slate scalloped storm clouds (continuous drift = 0% modulo mismatch jump!)
  const driftBack = -tSec * 16;
  const driftMid = -tSec * 28;
  const cloudP = cam.parallaxNormX * 26;
  const cloudSpan = 1860; // [-390 .. W+390] clears full scale=1.35 scalloped cloud width cleanly off-screen

  drawScallopedStormCloud(ctx, (((760 + driftBack + cloudP) % cloudSpan) + cloudSpan) % cloudSpan - 390, 1085, 1.35, 1.05, "#23344D", "#152134");
  drawScallopedStormCloud(ctx, (((180 + driftBack + cloudP) % cloudSpan) + cloudSpan) % cloudSpan - 390, 1135, 1.25, 0.95, "#1F2F47", "#131D2E");
  drawScallopedStormCloud(ctx, (((920 + driftMid + cloudP * 1.3) % cloudSpan) + cloudSpan) % cloudSpan - 390, 1205, 1.15, 0.85, "#263954", "#162338");
  drawScallopedStormCloud(ctx, (((420 + driftMid + cloudP * 1.3) % cloudSpan) + cloudSpan) % cloudSpan - 390, 1255, 1.05, 0.82, "#1E2E46", "#111B2B");

  // 3. Distant dark indigo mountain ridge
  ctx.save();
  ctx.translate(cam.parallaxNormX * 22, 0);
  ctx.beginPath();
  ctx.moveTo(-200, 1520);
  ctx.lineTo(-200, 1345);
  ctx.quadraticCurveTo(120, 1290, 340, 1338);
  ctx.quadraticCurveTo(610, 1395, 865, 1318);
  ctx.quadraticCurveTo(1040, 1285, W + 220, 1345);
  ctx.lineTo(W + 220, 1520);
  ctx.closePath();
  const ridgeGrad = ctx.createLinearGradient(0, 1280, 0, 1480);
  ridgeGrad.addColorStop(0, "#1D283C");
  ridgeGrad.addColorStop(1, "#111929");
  ctx.fillStyle = ridgeGrad;
  ctx.fill();
  ctx.restore();

  // 4. Rolling cel-shaded green grass hill (#164711 -> #2E781C)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-200, H + 220);
  ctx.lineTo(-200, 1425);
  ctx.bezierCurveTo(160, 1375, 480, 1388, 790, 1418);
  ctx.bezierCurveTo(960, 1434, W + 60, 1422, W + 220, 1410);
  ctx.lineTo(W + 220, H + 220);
  ctx.closePath();
  const hillGrad = ctx.createLinearGradient(0, 1380, 0, H + 80);
  hillGrad.addColorStop(0, "#2E781C");
  hillGrad.addColorStop(0.28, "#226116");
  hillGrad.addColorStop(0.65, "#164711");
  hillGrad.addColorStop(1, "#0B2908");
  ctx.fillStyle = hillGrad;
  ctx.fill();
  ctx.strokeStyle = "#081A06";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // 5. Massive dark-bark tree on upper-left (#2C170D trunk + multi-tiered forest-emerald canopy)
  ctx.save();
  ctx.translate(cam.parallaxNormX * 42, 0);

  // Flared tree trunk grounded on the hill (x = 185..345)
  ctx.beginPath();
  ctx.moveTo(145, 1515);
  ctx.quadraticCurveTo(212, 1455, 218, 1340);
  ctx.lineTo(222, 740);
  ctx.lineTo(352, 740);
  ctx.lineTo(346, 1350);
  ctx.quadraticCurveTo(354, 1455, 428, 1508);
  ctx.quadraticCurveTo(290, 1538, 145, 1515);
  ctx.closePath();

  const barkGrad = ctx.createLinearGradient(170, 0, 395, 0);
  barkGrad.addColorStop(0, "#3D2114");
  barkGrad.addColorStop(0.35, "#2C170D");
  barkGrad.addColorStop(0.8, "#1A0D07");
  barkGrad.addColorStop(1, "#120804");
  ctx.fillStyle = barkGrad;
  ctx.fill();

  // Subtle vertical bark cel texture lines
  ctx.strokeStyle = "#160B06";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(252, 820);
  ctx.quadraticCurveTo(246, 1120, 232, 1480);
  ctx.moveTo(302, 840);
  ctx.quadraticCurveTo(312, 1180, 326, 1475);
  ctx.stroke();

  // Bold ink outline on trunk
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(145, 1515);
  ctx.quadraticCurveTo(212, 1455, 218, 1340);
  ctx.lineTo(222, 740);
  ctx.moveTo(352, 740);
  ctx.lineTo(346, 1350);
  ctx.quadraticCurveTo(354, 1455, 428, 1508);
  ctx.stroke();

  // 4 stacked puffed forest-emerald foliage canopy tiers (exact step_34_shot_1 silhouette!)
  const sway0 = Math.sin(tSec * 2.1) * 7 - windGust * 10;
  const sway1 = Math.sin(tSec * 2.1 + 0.6) * 10 - windGust * 14;
  const sway2 = Math.sin(tSec * 2.1 + 1.2) * 12 - windGust * 18;
  const sway3 = Math.sin(tSec * 2.1 + 1.8) * 14 - windGust * 20;

  drawTreeCanopyTier(ctx, 290, 740, 445, 138, 7, sway0);
  drawTreeCanopyTier(ctx, 275, 535, 420, 152, 7, sway1);
  drawTreeCanopyTier(ctx, 265, 315, 365, 148, 6, sway2);
  drawTreeCanopyTier(ctx, 260, 105, 290, 135, 6, sway3);
  ctx.restore();

  // 6. Midground spiky grass tufts behind the dirt path
  drawGrassTufts(ctx, MEADOW_MID_GRASS, tSec, windGust, cam.parallaxNormX * 45);

  // 7. Warm winding dirt path (#3B2314 -> #59351F) cutting diagonally across the meadow
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-180, 1650);
  ctx.bezierCurveTo(220, 1585, 680, 1515, W + 180, 1468);
  ctx.lineTo(W + 180, 1565);
  ctx.bezierCurveTo(680, 1628, 220, 1745, -180, 1835);
  ctx.closePath();

  const pathGrad = ctx.createLinearGradient(0, 1480, 0, 1790);
  pathGrad.addColorStop(0, "#3B2314");
  pathGrad.addColorStop(0.45, "#59351F");
  pathGrad.addColorStop(0.85, "#462A17");
  pathGrad.addColorStop(1, "#2E1A0E");
  ctx.fillStyle = pathGrad;
  ctx.fill();

  // Subtle dirt path edge ink & soft soil sheen
  ctx.strokeStyle = "#24140B";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  // 8. Animated flexible green sapling rooted cleanly on the grassy meadow verge beside the walking path!
  drawBendingGreenSapling(ctx, 778, 1485, tSec, voiceEnergy);

  // 9. Hero stickman grounded cleanly on the dirt path (100% zero-slip stride!)
  if (beat.action !== "symbolic_only") {
    const stormScale = 1.44;
    const walkState = resolveWorldHeroWalk(beat, 465, stormScale, progress01, 145, 865);
    const heroX = walkState.x;
    const heroGroundY = 1615 - (heroX / W) * 115;

    // Ground contact shadow on dirt path
    ctx.fillStyle = "rgba(12, 8, 5, 0.42)";
    ctx.beginPath();
    ctx.ellipse(heroX, heroGroundY + 4, 68, 14, -0.09, 0, Math.PI * 2);
    ctx.fill();

    renderRigStickman(
      ctx,
      beat,
      {
        x: heroX,
        floorY: heroGroundY,
        scale: stormScale,
        facing: 1,
        drawReflection: false,
        walkCycle: walkState.walkCycle,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  }

  // 10. Foreground swaying spiky grass tufts along bottom edge (exact step_60_shot_1 framing!)
  drawGrassTufts(ctx, MEADOW_FG_GRASS, tSec, windGust * 1.15, cam.parallaxNormX * 72);

  // 11. Crisp diagonal 2D silver-white rain streaks & splashes (signature storm atmosphere)
  if (beat.weather === "rain_storm" || beat.weather === "none") {
    drawDiagonalRainLayer(ctx, tSec, beat.weather === "rain_storm" ? 1.05 : 0.72, true);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 3: SABR_DEPARTURE_HALL (Exact step_36_shot_1 / shot_2 / shot_3 Station!)
// ═══════════════════════════════════════════════════════════════════════════════

function drawAnalogStationClock(
  ctx: any,
  cx: number,
  cy: number,
  radius: number,
  tSec: number,
  progress01: number,
  isZoomSpin: boolean,
  hasTickingCounter: boolean,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer drop shadow behind clock housing
  ctx.fillStyle = "rgba(6, 9, 16, 0.45)";
  ctx.beginPath();
  ctx.arc(4, 7, radius + 16, 0, Math.PI * 2);
  ctx.fill();

  // Thick dark mahogany-black bezel (exact step_36_shot_3!)
  ctx.fillStyle = "#1E130D";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp inner dark rim
  ctx.fillStyle = "#090B0E";
  ctx.beginPath();
  ctx.arc(0, 0, radius + 3, 0, Math.PI * 2);
  ctx.fill();

  // Ivory-white clock dial face with subtle glass depth shading
  const dialGrad = ctx.createRadialGradient(-radius * 0.22, -radius * 0.22, radius * 0.08, 0, 0, radius);
  dialGrad.addColorStop(0, "#FAF8F2");
  dialGrad.addColorStop(0.76, "#EEEBE3");
  dialGrad.addColorStop(1, "#D6D1C5");
  ctx.fillStyle = dialGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
  ctx.fill();

  // 60 crisp ticks: 12 bold hour bars + 48 sharp minute ticks (exact step_36_shot_3!)
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 15 === 0;
    const isHour = i % 5 === 0;
    const rOuter = radius - 8;
    const rInner = isMajor ? radius - 30 : isHour ? radius - 24 : radius - 16;

    ctx.strokeStyle = "#111318";
    ctx.lineWidth = isMajor ? 6.5 : isHour ? 4.6 : 2.1;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
    ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // Hand kinematics: dramatically accelerate when camera punches onto the clock!
  const fastMode = isZoomSpin || hasTickingCounter;
  const accelRamp = isZoomSpin ? 0.55 + 1.45 * easeInOutCubic(progress01) : 1.0;

  // Base angles (start near classic 10:10 / 9:15 readable silhouette, then sweep!)
  const spinBase = fastMode
    ? tSec * 7.8 * accelRamp + progress01 * Math.PI * 6.5
    : tSec * 0.65;

  const hourAngle = -Math.PI * 0.72 + (fastMode ? spinBase * 0.14 : tSec * 0.05);
  const minuteAngle = -Math.PI * 0.14 + (fastMode ? spinBase * 0.92 : tSec * 0.32);
  const secondAngle = -Math.PI * 0.48 + (fastMode ? spinBase * 2.65 : tSec * 1.9);

  // 5-ECHO GHOSTED MOTION-BLUR TRAILS for minute & red-second hands (exact step_36_shot_3!)
  const echoCount = 5;
  const minTrailSpread = isZoomSpin ? 0.24 : fastMode ? 0.14 : 0.04;
  const secTrailSpread = isZoomSpin ? 0.34 : fastMode ? 0.2 : 0.07;

  // 1) Minute hand 5 ghosted charcoal echoes
  for (let e = echoCount; e >= 1; e--) {
    const frac = e / echoCount;
    const a = minuteAngle - e * minTrailSpread;
    const alpha = lerp(0.36, 0.06, frac) * (fastMode ? 1.0 : 0.38);
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = `rgba(38, 42, 50, ${alpha.toFixed(3)})`;
    ctx.lineWidth = lerp(8.5, 6.0, frac);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-radius * 0.16, 0);
    ctx.lineTo(radius * 0.72, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 2) Hour hand (3 subtle echoes during rapid zoom spin + bold black solid hand)
  if (isZoomSpin) {
    for (let e = 3; e >= 1; e--) {
      const a = hourAngle - e * 0.09;
      ctx.save();
      ctx.rotate(a);
      ctx.strokeStyle = `rgba(22, 24, 30, ${(0.24 - e * 0.06).toFixed(3)})`;
      ctx.lineWidth = 10.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-radius * 0.12, 0);
      ctx.lineTo(radius * 0.48, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Main solid hour hand
  ctx.save();
  ctx.rotate(hourAngle);
  ctx.strokeStyle = "#0F1116";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-radius * 0.14, 0);
  ctx.lineTo(radius * 0.49, 0);
  ctx.stroke();
  ctx.restore();

  // Main solid minute hand
  ctx.save();
  ctx.rotate(minuteAngle);
  ctx.strokeStyle = "#161920";
  ctx.lineWidth = 8.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-radius * 0.18, 0);
  ctx.lineTo(radius * 0.73, 0);
  ctx.stroke();
  ctx.restore();

  // 3) Red second hand 5 vivid crimson-red ghosted motion-blur echoes (with lollipop tips!)
  for (let e = echoCount; e >= 1; e--) {
    const frac = e / echoCount;
    const a = secondAngle - e * secTrailSpread;
    const alpha = lerp(0.46, 0.07, frac) * (fastMode ? 1.0 : 0.42);
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = `rgba(226, 52, 52, ${alpha.toFixed(3)})`;
    ctx.fillStyle = `rgba(226, 52, 52, ${(alpha * 0.92).toFixed(3)})`;
    ctx.lineWidth = 3.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-radius * 0.22, 0);
    ctx.lineTo(radius * 0.76, 0);
    ctx.stroke();
    // Signature red lollipop circle tip from step_36_shot_3!
    ctx.beginPath();
    ctx.arc(radius * 0.62, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Main solid crimson second hand
  ctx.save();
  ctx.rotate(secondAngle);
  ctx.strokeStyle = "#D92626";
  ctx.fillStyle = "#D92626";
  ctx.lineWidth = 4.0;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-radius * 0.23, 0);
  ctx.lineTo(radius * 0.78, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(radius * 0.62, 0, 7.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Center pin rivet
  ctx.fillStyle = "#C92424";
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0F1116";
  ctx.beginPath();
  ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawDepartureBoard(
  ctx: any,
  boardHeader: string,
  boardStatus: string,
  tSec: number,
): void {
  const bx = 92;
  const by = 548;
  const bw = 676;
  const bh = 326;

  ctx.save();
  // Two overhead iron suspension rods connecting up to ceiling beam
  ctx.fillStyle = "#12161E";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3;
  ctx.fillRect(bx + 92, 435, 12, by - 435);
  ctx.fillRect(bx + bw - 104, 435, 12, by - 435);

  // Subtle wall shadow behind board
  ctx.fillStyle = "rgba(5, 8, 14, 0.42)";
  ctx.fillRect(bx + 10, by + 12, bw, bh);

  // Dark metallic casing + slate screen (#0E1724)
  const screenGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
  screenGrad.addColorStop(0, "#101B2B");
  screenGrad.addColorStop(0.5, "#0E1724");
  screenGrad.addColorStop(1, "#09101A");
  ctx.fillStyle = screenGrad;
  ctx.strokeStyle = "#090C11";
  ctx.lineWidth = 10;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeRect(bx, by, bw, bh);

  // Inner metallic bezel trim
  ctx.strokeStyle = "#22324A";
  ctx.lineWidth = 2.2;
  ctx.strokeRect(bx + 8, by + 8, bw - 16, bh - 16);

  // Subtle horizontal mechanical split-flap rows
  ctx.strokeStyle = "rgba(180, 205, 240, 0.08)";
  ctx.lineWidth = 1.6;
  for (let row = 1; row <= 4; row++) {
    const ry = by + 76 + row * 56;
    ctx.beginPath();
    ctx.moveTo(bx + 20, ry);
    ctx.lineTo(bx + bw - 20, ry);
    ctx.stroke();
  }

  // Parse header e.g. "HAJJ → MAKKAH" or "ХАДЖ -> МЕКА"
  const rawHeader = (boardHeader || "HAJJ → MAKKAH").trim();
  const arrowSplit = rawHeader.split(/\s*(?:→|->|—|-)\s*/);
  const leftTitle = (arrowSplit[0] || rawHeader).toUpperCase();
  const rightDest = arrowSplit.length > 1 ? arrowSplit.slice(1).join(" · ").toUpperCase() : "";

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `700 46px ${FONT_CONDENSED}`;
  ctx.fillStyle = "#F4F6FA";
  ctx.fillText(leftTitle, bx + 26, by + 56, 235);

  if (rightDest) {
    const leftW = Math.min(235, ctx.measureText(leftTitle).width);
    ctx.font = `600 22px ${FONT_BODY}`;
    ctx.fillStyle = "#6F839E";
    ctx.fillText("→", bx + 38 + leftW, by + 56);

    ctx.font = `700 24px ${FONT_BODY}`;
    ctx.fillStyle = "#E8B954";
    ctx.fillText(rightDest, bx + 68 + leftW, by + 56, 210);
  }

  // Right-side glowing green departure status (exact step_36_shot_1!)
  const statusText = (boardStatus || "NOW BOARDING").toUpperCase();
  const blink = 0.78 + 0.22 * Math.sin(tSec * 3.4);
  ctx.textAlign = "right";
  ctx.font = `700 22px ${FONT_BODY}`;
  // Subtle green phosphor glow
  ctx.fillStyle = `rgba(46, 229, 139, ${(0.22 * blink).toFixed(3)})`;
  ctx.fillText(statusText, bx + bw - 24, by + 57, 230);
  ctx.fillStyle = `rgba(54, 236, 146, ${blink.toFixed(3)})`;
  ctx.fillText(statusText, bx + bw - 25, by + 56, 230);

  // Divider under primary departure header
  ctx.strokeStyle = "rgba(130, 165, 210, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 20, by + 94);
  ctx.lineTo(bx + bw - 20, by + 94);
  ctx.stroke();

  ctx.restore();
}

function drawSlattedWoodenBench(ctx: any, bx: number, by: number): void {
  const bw = 366;
  ctx.save();

  // Floor shadow under bench
  ctx.fillStyle = "rgba(24, 15, 8, 0.34)";
  ctx.beginPath();
  ctx.ellipse(bx + bw * 0.5, by + 232, bw * 0.48, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back vertical support legs (#2A170C)
  ctx.fillStyle = "#2A170C";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.fillRect(bx + 28, by + 102, 24, 132);
  ctx.strokeRect(bx + 28, by + 102, 24, 132);
  ctx.fillRect(bx + bw - 52, by + 102, 24, 132);
  ctx.strokeRect(bx + bw - 52, by + 102, 24, 132);

  // Horizontal seat apron bar
  ctx.fillStyle = "#4A2B16";
  ctx.fillRect(bx - 6, by + 114, bw + 12, 24);
  ctx.strokeRect(bx - 6, by + 114, bw + 12, 24);

  // Upper slatted backrest (#5C381F with cel top highlight)
  const backGrad = ctx.createLinearGradient(0, by, 0, by + 108);
  backGrad.addColorStop(0, "#6E4326");
  backGrad.addColorStop(0.22, "#5C381F");
  backGrad.addColorStop(1, "#452814");
  ctx.fillStyle = backGrad;
  ctx.fillRect(bx, by, bw, 102);
  ctx.strokeRect(bx, by, bw, 102);

  // Subtle wood slat seam lines & top highlight rim
  ctx.strokeStyle = "#261409";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + 4, by + 50);
  ctx.lineTo(bx + bw - 4, by + 50);
  ctx.stroke();

  ctx.strokeStyle = "rgba(155, 104, 64, 0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + 4, by + 6);
  ctx.lineTo(bx + bw - 4, by + 6);
  ctx.stroke();

  ctx.restore();
}

function drawWorldDepartureHall(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  const WALL_TOP = 755;
  const WALL_BOTTOM = 1288;
  const FLOOR_BOTTOM = 1758;

  // 1. Deep night architectural ceiling & upper atrium (#081020 -> #0E1A30)
  const ceilGrad = ctx.createLinearGradient(0, -140, 0, WALL_TOP);
  ceilGrad.addColorStop(0, "#070D1B");
  ceilGrad.addColorStop(0.7, "#0B1427");
  ceilGrad.addColorStop(1, "#121E36");
  ctx.fillStyle = ceilGrad;
  ctx.fillRect(-200, -200, W + 400, WALL_TOP + 210);

  // Distant high clerestory illuminated atrium window panes with soft ambient glow halos
  for (const pane of [
    { x: 410, y: 195, w: 28, h: 36, col: "rgba(218, 195, 152, 0.42)", halo: "rgba(245, 212, 146, 0.14)" },
    { x: 585, y: 65, w: 34, h: 42, col: "rgba(132, 162, 206, 0.34)", halo: "rgba(148, 184, 232, 0.11)" },
  ]) {
    const hg = ctx.createRadialGradient(pane.x + pane.w * 0.5, pane.y + pane.h * 0.5, 4, pane.x + pane.w * 0.5, pane.y + pane.h * 0.5, 64);
    hg.addColorStop(0, pane.halo);
    hg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(pane.x + pane.w * 0.5, pane.y + pane.h * 0.5, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pane.col;
    ctx.fillRect(pane.x, pane.y, pane.w, pane.h);
  }

  // Sturdy horizontal dark structural ceiling beam across hall
  ctx.fillStyle = "#24160F";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4;
  ctx.fillRect(-200, 428, W + 400, 38);
  ctx.strokeRect(-200, 428, W + 400, 38);

  // 2. Cream architectural hall walls (#F2E4C8 -> #DECBA7)
  const wallGrad = ctx.createLinearGradient(0, WALL_TOP, 0, WALL_BOTTOM);
  wallGrad.addColorStop(0, "#F2E4C8");
  wallGrad.addColorStop(0.55, "#E8D7B6");
  wallGrad.addColorStop(1, "#DECBA7");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-200, WALL_TOP, W + 400, WALL_BOTTOM - WALL_TOP);

  // Subtle horizontal crown rail along top of cream wall
  ctx.fillStyle = "#CBB58D";
  ctx.fillRect(-200, WALL_TOP, W + 400, 14);
  ctx.strokeStyle = "#0C0F14";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-200, WALL_TOP);
  ctx.lineTo(W + 200, WALL_TOP);
  ctx.stroke();

  // 3. Rich emerald wainscoting stripe (#166B47) along lower wall
  const stripeY = 1192;
  const stripeH = 54;
  ctx.fillStyle = "#166B47";
  ctx.fillRect(-200, stripeY, W + 400, stripeH);
  ctx.fillStyle = "#105035";
  ctx.fillRect(-200, stripeY + stripeH - 9, W + 400, 9);
  ctx.strokeStyle = "#0C0F14";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-200, stripeY);
  ctx.lineTo(W + 200, stripeY);
  ctx.moveTo(-200, stripeY + stripeH);
  ctx.lineTo(W + 200, stripeY + stripeH);
  ctx.stroke();

  // Cream baseboard below emerald stripe
  ctx.fillStyle = "#D8C39C";
  ctx.fillRect(-200, stripeY + stripeH, W + 400, WALL_BOTTOM - (stripeY + stripeH));

  // 4. Outlined framed posters & green HAJJ gate plaque (#0C0F14 ink borders)
  const drawWallFrame = (fx: number, fy: number, fw: number, fh: number, withIcon = false) => {
    ctx.fillStyle = "#E8D5AE";
    ctx.strokeStyle = "#0C0F14";
    ctx.lineWidth = 5.5;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeRect(fx, fy, fw, fh);
    if (withIcon) {
      // Minimalist geometric station icon inside left frame (exact step_36_shot_1)
      ctx.fillStyle = "#6F5A3B";
      ctx.beginPath();
      ctx.arc(fx + fw * 0.34, fy + fh * 0.45, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(fx + fw * 0.22, fy + fh * 0.58, fw * 0.24, fh * 0.3);
    }
  };

  // Left emerald sign plaque above poster ("HAJJ" or first word of boardHeader)
  const signLabel = (beat.boardHeader || "HAJJ")
    .split(/\s*(?:→|->|—|-|\s)\s*/)[0]
    .slice(0, 10)
    .toUpperCase();
  ctx.fillStyle = "#166B47";
  ctx.strokeStyle = "#0C0F14";
  ctx.lineWidth = 5;
  ctx.fillRect(142, 868, 255, 76);
  ctx.strokeRect(142, 868, 255, 76);
  ctx.strokeStyle = "#E8DEC6";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(150, 876, 239, 60);
  ctx.fillStyle = "#F5F2E8";
  ctx.font = `700 40px ${FONT_CONDENSED}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(signLabel, 270, 908, 215);

  drawWallFrame(-40, 928, 150, 165, false);
  drawWallFrame(178, 932, 182, 162, true);
  drawWallFrame(422, 926, 198, 168, false);
  drawWallFrame(924, 926, 196, 168, false);

  // 5. Glowing cream-gold departure doorway arch / gate (x = 664..874, y = 890..1288)
  const doorX = 664;
  const doorY = 890;
  const doorW = 210;
  const doorH = WALL_BOTTOM - doorY;
  const doorGrad = ctx.createLinearGradient(doorX, doorY, doorX, WALL_BOTTOM);
  doorGrad.addColorStop(0, "#FFF7DE");
  doorGrad.addColorStop(0.55, "#F7E6BC");
  doorGrad.addColorStop(1, "#E5CE9A");
  ctx.fillStyle = doorGrad;
  ctx.fillRect(doorX, doorY, doorW, doorH);

  // Inner architectural recessed doorway jamb shadow
  ctx.fillStyle = "rgba(115, 92, 58, 0.22)";
  ctx.fillRect(doorX, doorY, 18, doorH);
  ctx.fillRect(doorX, doorY, doorW, 14);

  ctx.strokeStyle = "#0C0F14";
  ctx.lineWidth = 5.5;
  ctx.strokeRect(doorX, doorY, doorW, doorH);

  // 6. Perspective-tiled warm golden floor (#E6C28A -> #C69E68 -> #A97F4B)
  const floorGrad = ctx.createLinearGradient(0, WALL_BOTTOM, 0, FLOOR_BOTTOM);
  floorGrad.addColorStop(0, "#E6C28A");
  floorGrad.addColorStop(0.45, "#D4AC72");
  floorGrad.addColorStop(1, "#B88C54");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-200, WALL_BOTTOM, W + 400, FLOOR_BOTTOM - WALL_BOTTOM);

  // Warm light spill radiating forward from the glowing departure doorway
  const doorSpill = ctx.createRadialGradient(
    doorX + doorW * 0.5,
    WALL_BOTTOM + 20,
    15,
    doorX + doorW * 0.5,
    WALL_BOTTOM + 120,
    310,
  );
  doorSpill.addColorStop(0, "rgba(255, 245, 208, 0.42)");
  doorSpill.addColorStop(0.55, "rgba(255, 232, 175, 0.14)");
  doorSpill.addColorStop(1, "rgba(230, 194, 138, 0)");
  ctx.fillStyle = doorSpill;
  ctx.fillRect(-100, WALL_BOTTOM, W + 200, FLOOR_BOTTOM - WALL_BOTTOM);

  // Yellow station safety curb line along wall base
  ctx.fillStyle = "#D69E32";
  ctx.fillRect(-200, WALL_BOTTOM + 6, W + 400, 14);

  // Vanishing-point perspective grout lines (exact step_36_shot_1 geometry!)
  const vpX = 540;
  const vpY = 865;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-200, WALL_BOTTOM, W + 400, FLOOR_BOTTOM - WALL_BOTTOM);
  ctx.clip();

  ctx.strokeStyle = "#22180E";
  ctx.lineWidth = 3.0;
  const hRows = [1328, 1384, 1462, 1568, 1702];
  for (let i = 0; i < hRows.length; i++) {
    ctx.beginPath();
    ctx.moveTo(-200, hRows[i]);
    ctx.lineTo(W + 200, hRows[i]);
    ctx.stroke();
  }

  for (let k = -5; k <= 5; k++) {
    const xAtTop = vpX + k * 142;
    const tScale = (FLOOR_BOTTOM - vpY) / (WALL_BOTTOM - vpY);
    const xAtBot = vpX + (xAtTop - vpX) * tScale;
    ctx.beginPath();
    ctx.moveTo(xAtTop, WALL_BOTTOM);
    ctx.lineTo(xAtBot, FLOOR_BOTTOM);
    ctx.stroke();
  }
  ctx.restore();

  // Deep navy-obsidian foreground station apron bar (#081122)
  const apronGrad = ctx.createLinearGradient(0, FLOOR_BOTTOM, 0, H + 180);
  apronGrad.addColorStop(0, "#0A1426");
  apronGrad.addColorStop(1, "#050912");
  ctx.fillStyle = apronGrad;
  ctx.fillRect(-200, FLOOR_BOTTOM, W + 400, H - FLOOR_BOTTOM + 220);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-200, FLOOR_BOTTOM);
  ctx.lineTo(W + 200, FLOOR_BOTTOM);
  ctx.stroke();

  // 7. Hero stickman & slatted wooden bench layering
  const actStr = String(beat.action).toLowerCase();
  const isSeated = beat.action === "sit_bench_wait";

  if (beat.action !== "symbolic_only" && isSeated) {
    // Agent 6's sit_bench_wait draws its integrated slatted station bench around the seated figure
    renderRigStickman(
      ctx,
      beat,
      {
        x: 482,
        floorY: 1372,
        scale: 1.02,
        facing: 1,
        drawReflection: false,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  } else {
    drawSlattedWoodenBench(ctx, 298, 1138);
    if (beat.action !== "symbolic_only") {
      const hallScale = 1.04;
      const baseX = isSabrWalkingAction(beat.action) ? 595 : 705;
      const walkState = resolveWorldHeroWalk(beat, baseX, hallScale, progress01, 185, 885);
      const hx = walkState.x;
      const hy = 1368;
      ctx.fillStyle = "rgba(35, 22, 10, 0.34)";
      ctx.beginPath();
      ctx.ellipse(hx, hy + 4, 56, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      renderRigStickman(
        ctx,
        beat,
        {
          x: hx,
          floorY: hy,
          scale: hallScale,
          facing: 1,
          drawReflection: false,
          walkCycle: walkState.walkCycle,
        },
        tSec,
        progress01,
        voiceEnergy,
      );
    }
  }

  // 8. Overhead dark slate departure board (#0E1724)
  drawDepartureBoard(
    ctx,
    beat.boardHeader || "HAJJ → MAKKAH",
    beat.boardStatus || "NOW BOARDING",
    tSec,
  );

  // 9. Post-mounted analog station clock at EXACT (825, 760) with 5-echo motion-blur hands!
  // Floor shadow under clock post
  ctx.fillStyle = "rgba(20, 12, 6, 0.42)";
  ctx.beginPath();
  ctx.ellipse(955, 1418, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sturdy dark mahogany-iron post & overhanging L-bracket arm
  ctx.save();
  const postGrad = ctx.createLinearGradient(935, 0, 976, 0);
  postGrad.addColorStop(0, "#3A2216");
  postGrad.addColorStop(0.55, "#26150D");
  postGrad.addColorStop(1, "#160C07");
  ctx.fillStyle = postGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.8;
  // Vertical post
  ctx.fillRect(936, 598, 38, 822);
  ctx.strokeRect(936, 598, 38, 822);
  // Horizontal top arm extending left over clock
  ctx.fillRect(805, 598, 169, 30);
  ctx.strokeRect(805, 598, 169, 30);
  // Short vertical hanger stem from arm down into clock bezel
  ctx.fillRect(CLOCK_CX - 11, 624, 22, 34);
  ctx.strokeRect(CLOCK_CX - 11, 624, 22, 34);
  ctx.restore();

  drawAnalogStationClock(
    ctx,
    CLOCK_CX,
    CLOCK_CY,
    CLOCK_RADIUS,
    tSec,
    progress01,
    beat.cameraMove === "clock_punch_zoom",
    Boolean(beat.counterHud),
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 4: SABR_MOSQUE_COURTYARD (Twilight Dusk Mosque + Adhan Soundwaves)
// ═══════════════════════════════════════════════════════════════════════════════

function drawWorldMosqueCourtyard(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  const FLOOR_Y = 1385;

  // 1. Deep twilight-to-dusk gradient (#0A0F1E -> #1C1B30 -> #522110 warm horizon glow)
  const sky = ctx.createLinearGradient(0, -140, 0, FLOOR_Y);
  sky.addColorStop(0, "#0A0F1E");
  sky.addColorStop(0.45, "#1C1B30");
  sky.addColorStop(0.78, "#381F26");
  sky.addColorStop(1, "#522110");
  ctx.fillStyle = sky;
  ctx.fillRect(-200, -200, W + 400, FLOOR_Y + 220);

  // Subtle dusk stars in upper twilight sky + crisp golden crescent
  drawStarfield(ctx, tSec, 780, 0.55, cam.parallaxNormX * 14);
  drawCrescentMoon(ctx, 220 + cam.parallaxNormX * 12, 495, 28, "#F8DA85", "#0E1324", 0.22);

  // Warm sunset horizon halo behind the grand central dome
  const sunsetGlow = ctx.createRadialGradient(540, 1290, 40, 540, 1290, 560);
  sunsetGlow.addColorStop(0, "rgba(235, 136, 52, 0.34)");
  sunsetGlow.addColorStop(0.5, "rgba(195, 86, 38, 0.16)");
  sunsetGlow.addColorStop(1, "rgba(82, 33, 16, 0)");
  ctx.fillStyle = sunsetGlow;
  ctx.fillRect(-160, 700, W + 320, FLOOR_Y - 700);

  // 2. Concentric expanding golden Adhan soundwave rings pulsing from minaret!
  const minaretAdhanX = 858 + cam.parallaxNormX * 28;
  const minaretAdhanY = 770;
  drawSoundwaveRings(ctx, minaretAdhanX, minaretAdhanY, tSec, voiceEnergy, 450, "247, 207, 106");

  // 3. Grand Mosque Silhouette + Cel-Shaded Architecture (crisp #0B0E14 outlines)
  ctx.save();
  ctx.translate(cam.parallaxNormX * 28, 0);

  const drawMinaret = (mx: number) => {
    const shaftW = 46;
    const baseY = FLOOR_Y;
    const topY = 740;
    const spireTipY = 620;

    // Minaret shaft
    const mGrad = ctx.createLinearGradient(mx - shaftW * 0.5, 0, mx + shaftW * 0.5, 0);
    mGrad.addColorStop(0, "#24334C");
    mGrad.addColorStop(0.55, "#162033");
    mGrad.addColorStop(1, "#0E1524");
    ctx.fillStyle = mGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.2;
    ctx.fillRect(mx - shaftW * 0.5, topY, shaftW, baseY - topY);
    ctx.strokeRect(mx - shaftW * 0.5, topY, shaftW, baseY - topY);

    // Sherefe balcony with warm golden lantern band
    ctx.fillStyle = "#1E2B42";
    ctx.fillRect(mx - shaftW * 0.85, topY + 28, shaftW * 1.7, 24);
    ctx.strokeRect(mx - shaftW * 0.85, topY + 28, shaftW * 1.7, 24);

    // Glowing balcony lantern strip
    ctx.fillStyle = "#F5C45A";
    ctx.fillRect(mx - shaftW * 0.62, topY + 34, shaftW * 1.24, 8);

    // Conical spire
    ctx.fillStyle = "#141D2E";
    ctx.beginPath();
    ctx.moveTo(mx - shaftW * 0.52, topY);
    ctx.lineTo(mx, spireTipY);
    ctx.lineTo(mx + shaftW * 0.52, topY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden finial + tiny crescent
    ctx.strokeStyle = "#F5CB69";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx, spireTipY);
    ctx.lineTo(mx, spireTipY - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, spireTipY - 34, 9, 0.4, Math.PI * 1.8);
    ctx.stroke();
  };

  drawMinaret(222);
  drawMinaret(858);

  // Flanking secondary domes
  const drawDome = (dx: number, dy: number, rx: number, ry: number, withFinial: boolean) => {
    const dGrad = ctx.createLinearGradient(dx - rx, dy - ry, dx + rx, dy);
    dGrad.addColorStop(0, "#2D4260");
    dGrad.addColorStop(0.45, "#19263C");
    dGrad.addColorStop(1, "#0E1626");
    ctx.fillStyle = dGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(dx - rx, dy);
    ctx.bezierCurveTo(dx - rx, dy - ry * 0.85, dx - rx * 0.35, dy - ry * 1.05, dx, dy - ry * 1.15);
    ctx.bezierCurveTo(dx + rx * 0.35, dy - ry * 1.05, dx + rx, dy - ry * 0.85, dx + rx, dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculptural fluted dome ribs & twilight specular rim highlight
    ctx.strokeStyle = "rgba(130, 168, 215, 0.16)";
    ctx.lineWidth = 2.2;
    for (const rOff of [-0.52, -0.22, 0.22, 0.52]) {
      ctx.beginPath();
      ctx.moveTo(dx + rx * rOff * 0.92, dy - 4);
      ctx.quadraticCurveTo(dx + rx * rOff * 0.65, dy - ry * 0.62, dx, dy - ry * 1.12);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(155, 195, 240, 0.34)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(dx - rx + 10, dy - 8);
    ctx.bezierCurveTo(
      dx - rx + 12,
      dy - ry * 0.72,
      dx - rx * 0.35,
      dy - ry * 0.94,
      dx - 6,
      dy - ry * 1.04,
    );
    ctx.stroke();

    if (withFinial) {
      const tipY = dy - ry * 1.15;
      // Soft golden aura around central dome crescent finial
      const finGlow = ctx.createRadialGradient(dx, tipY - 52, 4, dx, tipY - 52, 56);
      finGlow.addColorStop(0, "rgba(255, 224, 134, 0.42)");
      finGlow.addColorStop(1, "rgba(255, 224, 134, 0)");
      ctx.fillStyle = finGlow;
      ctx.beginPath();
      ctx.arc(dx, tipY - 52, 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#F5CB69";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(dx, tipY);
      ctx.lineTo(dx, tipY - 46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx, tipY - 58, 15, 0.45, Math.PI * 1.78);
      ctx.stroke();
    }
  };

  drawDome(360, 1135, 92, 86, false);
  drawDome(720, 1135, 92, 86, false);
  drawDome(540, 1125, 188, 178, true);

  // Mosque facade base wall with carved cornice parapet trim
  const wallGrad = ctx.createLinearGradient(0, 1120, 0, FLOOR_Y);
  wallGrad.addColorStop(0, "#1E2C44");
  wallGrad.addColorStop(1, "#0E1524");
  ctx.fillStyle = wallGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.6;
  ctx.fillRect(150, 1120, 780, FLOOR_Y - 1120);
  ctx.strokeRect(150, 1120, 780, FLOOR_Y - 1120);

  // Subtle carved stone cornice band catching warm amber dusk rim light
  ctx.fillStyle = "#293B58";
  ctx.fillRect(142, 1114, 796, 16);
  ctx.fillStyle = "rgba(248, 206, 112, 0.26)";
  ctx.fillRect(142, 1114, 796, 3);
  ctx.strokeRect(142, 1114, 796, 16);

  // Glowing amber arched windows along the mosque courtyard arcade!
  const windowXs = [245, 345, 442, 540, 638, 735, 835];
  for (let i = 0; i < windowXs.length; i++) {
    const wx = windowXs[i];
    const isCenterPortal = i === 3;
    const hw = isCenterPortal ? 44 : 28;
    const hh = isCenterPortal ? 168 : 118;
    const wb = isCenterPortal ? FLOOR_Y : 1320;

    // Warm golden window halo
    const wg = ctx.createRadialGradient(wx, wb - hh * 0.45, 8, wx, wb - hh * 0.45, hw * 3.4);
    wg.addColorStop(0, "rgba(255, 212, 112, 0.38)");
    wg.addColorStop(1, "rgba(255, 185, 70, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, wb - hh * 0.45, hw * 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Recessed architectural arch surround frame
    drawPointedIslamicArchPath(ctx, wx, wb + 2, hw + 7, hh + 9);
    ctx.fillStyle = "#101829";
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 204, 108, 0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing arched window glass with subtle gothic/islamic mullion tracery
    drawPointedIslamicArchPath(ctx, wx, wb, hw, hh);
    const glassGrad = ctx.createLinearGradient(wx, wb - hh, wx, wb);
    glassGrad.addColorStop(0, "#FFF0B5");
    glassGrad.addColorStop(0.55, "#F2B64C");
    glassGrad.addColorStop(1, "#C47824");
    ctx.fillStyle = glassGrad;
    ctx.fill();
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Delicate inner window transom bar
    ctx.strokeStyle = "rgba(38, 22, 10, 0.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wb - hh + 12);
    ctx.lineTo(wx, wb);
    ctx.moveTo(wx - hw + 4, wb - hh * 0.48);
    ctx.lineTo(wx + hw - 4, wb - hh * 0.48);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Clean reflective marble courtyard tiles (y = 1385..1920)
  const tileGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, H + 160);
  tileGrad.addColorStop(0, "#1C263B");
  tileGrad.addColorStop(0.45, "#111726");
  tileGrad.addColorStop(1, "#080C15");
  ctx.fillStyle = tileGrad;
  ctx.fillRect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 220);

  // Silky 3-layer feathered amber reflections of arched windows across polished marble tiles (zero hard cutout edges!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < windowXs.length; i++) {
    const wx = windowXs[i] + cam.parallaxNormX * 28;
    const isPortal = i === 3;
    const rw = isPortal ? 104 : 58;
    const rh = isPortal ? 295 : 235;
    const baseA = isPortal ? 0.14 : 0.075;

    // 7 concentric Gaussian-weighted reflection layers eliminate ALL visible polygon step edges
    const reflSteps = 7;
    for (let ri = 0; ri < reflSteps; ri++) {
      const f = ri / (reflSteps - 1); // 0 = widest soft scatter, 1 = bright narrow core
      const tw = rw * (1.68 - f * 1.06);
      const th = rh * (1.08 - f * 0.24);
      const a0 = baseA * (0.20 + f * 0.34);
      const rg = ctx.createLinearGradient(wx, FLOOR_Y, wx, FLOOR_Y + th);
      rg.addColorStop(0, `rgba(255, 222, 134, ${a0.toFixed(4)})`);
      rg.addColorStop(0.42, `rgba(246, 184, 72, ${(a0 * 0.46).toFixed(4)})`);
      rg.addColorStop(1, "rgba(240, 175, 70, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(wx - tw * 0.44, FLOOR_Y);
      ctx.lineTo(wx + tw * 0.44, FLOOR_Y);
      ctx.lineTo(wx + tw * 0.74, FLOOR_Y + th);
      ctx.lineTo(wx - tw * 0.74, FLOOR_Y + th);
      ctx.closePath();
      ctx.fill();
    }

    // Soft elliptical threshold light pool right where the window light hits the marble floor
    const poolRx = isPortal ? 128 : 68;
    const poolRy = isPortal ? 36 : 22;
    ctx.save();
    ctx.translate(wx, FLOOR_Y + 6);
    ctx.scale(1, poolRy / poolRx);
    const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, poolRx);
    pg.addColorStop(0, isPortal ? "rgba(255, 232, 162, 0.24)" : "rgba(252, 206, 110, 0.12)");
    pg.addColorStop(0.55, isPortal ? "rgba(245, 190, 82, 0.08)" : "rgba(245, 190, 82, 0.04)");
    pg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, poolRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Perspective courtyard tile grout lines
  ctx.save();
  ctx.beginPath();
  ctx.rect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 220);
  ctx.clip();
  ctx.strokeStyle = "rgba(210, 224, 250, 0.10)";
  ctx.lineWidth = 2;
  const rows = [1422, 1474, 1545, 1640, 1765];
  for (let r = 0; r < rows.length; r++) {
    ctx.beginPath();
    ctx.moveTo(-200, rows[r]);
    ctx.lineTo(W + 200, rows[r]);
    ctx.stroke();
  }
  const vpX = 540;
  const vpY = 1040;
  for (let k = -5; k <= 5; k++) {
    const xTop = vpX + k * 135;
    const xBot = vpX + (xTop - vpX) * ((H + 160 - vpY) / (FLOOR_Y - vpY));
    ctx.beginPath();
    ctx.moveTo(xTop, FLOOR_Y);
    ctx.lineTo(xBot, H + 160);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp courtyard threshold edge
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-200, FLOOR_Y);
  ctx.lineTo(W + 200, FLOOR_Y);
  ctx.stroke();

  // 5. Congregation Prayer Row & Imam / Hero (when action !== "symbolic_only")
  if (beat.action !== "symbolic_only") {
    const isSalahAct =
      beat.action === "salah_ruku_sujood" ||
      beat.action === "salah_qiyam" ||
      beat.action === "salah_ruku" ||
      beat.action === "salah_sujood" ||
      beat.action === "salah_jalsah";

    // Authentic Fiqh of Salah al-Jama'ah:
    // - Imam stands strictly IN FRONT (towards Qibla on the right, x = 835, facing right +1).
    // - Congregation (5 Ma'mumeen in one straight saff) stand BEHIND the Imam (left, centerX = 330, scale = 0.70),
    //   synchronized to the EXACT same `progress01` so everyone performs the same Salah pillar together!
    if (isSalahAct) {
      ctx.save();
      ctx.globalAlpha = 0.94;
      renderRigPrayerRow(ctx, beat, 330, 1530, 0.70, 5, tSec, progress01);
      ctx.restore();
    }

    // Foreground Imam (in front during Salah) or lone believer (when walking / Dua / Mushaf)
    const courtyardScale = isSalahAct ? 1.08 : 1.25;
    const walkState = resolveWorldHeroWalk(beat, 485, courtyardScale, progress01, 155, 875);
    const heroX = isSalahAct ? 835 : walkState.x;
    const heroY = isSalahAct ? 1565 : 1620;
    ctx.fillStyle = "rgba(4, 7, 14, 0.5)";
    ctx.beginPath();
    ctx.ellipse(heroX, heroY + 4, 68, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    renderRigStickman(
      ctx,
      beat,
      {
        x: heroX,
        floorY: heroY,
        scale: courtyardScale,
        facing: 1,
        drawReflection: beat.renderStyle === "void_glow",
        walkCycle: walkState.walkCycle,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 5: SABR_NIGHT_ROOM (Midnight Study/Bedroom: Cold Phone vs Glowing Mushaf)
// ═══════════════════════════════════════════════════════════════════════════════

function drawWorldNightRoom(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  const FLOOR_Y = 1365;

  // 1. Quiet dark midnight bedroom wall (#080C17 -> #121A2E)
  const wallGrad = ctx.createLinearGradient(0, -120, 0, FLOOR_Y);
  wallGrad.addColorStop(0, "#070B15");
  wallGrad.addColorStop(0.55, "#0D1424");
  wallGrad.addColorStop(1, "#141E33");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-200, -200, W + 400, FLOOR_Y + 210);

  // Architectural room corner line & subtle baseboard
  ctx.strokeStyle = "#060910";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(155, -160);
  ctx.lineTo(155, FLOOR_Y);
  ctx.stroke();

  ctx.fillStyle = "#192238";
  ctx.fillRect(-200, FLOOR_Y - 26, W + 400, 26);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-200, FLOOR_Y - 26, W + 400, 26);

  // 2. Dark midnight perspective tiled floor (y = 1365..1920)
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, H + 160);
  floorGrad.addColorStop(0, "#101729");
  floorGrad.addColorStop(0.5, "#0B101D");
  floorGrad.addColorStop(1, "#060810");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 220);

  ctx.save();
  ctx.beginPath();
  ctx.rect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 220);
  ctx.clip();
  ctx.strokeStyle = "rgba(170, 195, 235, 0.08)";
  ctx.lineWidth = 2;
  const rows = [1405, 1465, 1545, 1650, 1785];
  for (let i = 0; i < rows.length; i++) {
    ctx.beginPath();
    ctx.moveTo(-200, rows[i]);
    ctx.lineTo(W + 200, rows[i]);
    ctx.stroke();
  }
  const vpX = 520;
  const vpY = 950;
  for (let k = -5; k <= 5; k++) {
    const xt = vpX + k * 140;
    const xb = vpX + (xt - vpX) * ((H + 160 - vpY) / (FLOOR_Y - vpY));
    ctx.beginPath();
    ctx.moveTo(xt, FLOOR_Y);
    ctx.lineTo(xb, H + 160);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Tall outlined bedroom window (x = 585..895, y = 515..1045) with crescent moon & stars
  const wx = 585;
  const wy = 515;
  const ww = 310;
  const wh = 530;

  ctx.save();
  // Night sky inside window clipped cleanly
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  const winSky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  winSky.addColorStop(0, "#050914");
  winSky.addColorStop(1, "#0F1C36");
  ctx.fillStyle = winSky;
  ctx.fillRect(wx, wy, ww, wh);

  // Twinkling stars inside the tall window
  for (let i = 0; i < 28; i++) {
    const s = STARS[i];
    const sx = wx + 18 + (s.x / W) * (ww - 36);
    const sy = wy + 24 + ((s.y % 600) / 600) * (wh - 60);
    const a = 0.4 + 0.6 * Math.sin(tSec * s.speed + s.phase);
    ctx.fillStyle = `rgba(230, 240, 255, ${(a * 0.85).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crescent moon in window
  drawCrescentMoon(ctx, wx + ww * 0.66, wy + 132, 34, "#FAF0C8", "#081022", 0.34);
  ctx.restore();

  // Dark wooden window frame & mullions (#241A15 with #0B0E14 ink outline)
  ctx.strokeStyle = INK_DARK;
  ctx.fillStyle = "#241A15";
  ctx.lineWidth = 5;
  // Outer frame
  ctx.strokeRect(wx, wy, ww, wh);
  // Center vertical & horizontal mullions
  ctx.fillRect(wx + ww * 0.5 - 7, wy, 14, wh);
  ctx.strokeRect(wx + ww * 0.5 - 7, wy, 14, wh);
  ctx.fillRect(wx, wy + wh * 0.48 - 7, ww, 14);
  ctx.strokeRect(wx, wy + wh * 0.48 - 7, ww, 14);
  // Window sill ledge
  ctx.fillStyle = "#2F221B";
  ctx.fillRect(wx - 18, wy + wh, ww + 36, 22);
  ctx.strokeRect(wx - 18, wy + wh, ww + 36, 22);

  // 4. 14-layer symmetric Gaussian-feathered silver moonlight shaft hitting tiled floor (ZERO razor-sharp beam edges!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const moonBreath = 0.9 + 0.1 * Math.sin(tSec * 1.15);
  const nightRoomBeamSteps = 14;
  const beamTopCx = wx + ww * 0.5;
  const beamTopHalfW = ww * 0.46;
  const beamBotCx = 420;
  const beamBotHalfW = 215;
  for (let s = 0; s < nightRoomBeamSteps; s++) {
    const u = s / (nightRoomBeamSteps - 1);
    const wMul = 1.48 - u * 1.24; // wide soft atmospheric penumbra -> glowing core
    const gaussW = Math.exp(-Math.pow((1 - u) * 1.85, 2));
    const aTop = (0.009 + 0.015 * gaussW) * moonBreath;
    const aMid = aTop * 0.60;
    const th = beamTopHalfW * wMul;
    const bh = beamBotHalfW * wMul;
    const beamGrad = ctx.createLinearGradient(beamTopCx, wy + 16, beamBotCx, 1615);
    beamGrad.addColorStop(0, "rgba(210, 232, 255, 0)");
    beamGrad.addColorStop(0.18, `rgba(210, 232, 255, ${aTop.toFixed(4)})`);
    beamGrad.addColorStop(0.60, `rgba(182, 212, 252, ${aMid.toFixed(4)})`);
    beamGrad.addColorStop(1, "rgba(165, 198, 245, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(beamTopCx - th, wy + 24);
    ctx.lineTo(beamTopCx + th, wy + 24);
    ctx.lineTo(beamBotCx + bh, 1625);
    ctx.lineTo(beamBotCx - bh, 1585);
    ctx.closePath();
    ctx.fill();
  }

  // Soft feathered radial silver moonlight pool on the tiled floor
  const poolG = ctx.createRadialGradient(435, 1495, 18, 435, 1510, 265);
  poolG.addColorStop(0, `rgba(205, 228, 255, ${(0.16 * moonBreath).toFixed(3)})`);
  poolG.addColorStop(0.52, `rgba(175, 206, 248, ${(0.075 * moonBreath).toFixed(3)})`);
  poolG.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = poolG;
  ctx.beginPath();
  ctx.ellipse(435, 1510, 265, 118, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Quiet drifting moonlit dust motes floating inside the shaft (C∞ sin² wrap fade)
  for (let m = 0; m < 14; m++) {
    const mu = (((tSec * (0.045 + (m % 4) * 0.014) + m * 0.19) % 1) + 1) % 1;
    const mx = 695 - mu * 315 + Math.sin(tSec * 0.9 + m * 1.7) * 32;
    const my = 690 + mu * 810 + Math.cos(tSec * 0.7 + m * 1.3) * 14;
    const env = Math.sin(mu * Math.PI);
    const ma = env * env * (0.28 + 0.22 * Math.sin(tSec * 2.2 + m));
    if (ma <= 0.01) continue;
    ctx.fillStyle = `rgba(226, 240, 255, ${ma.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.4 + (m % 3) * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 5. Left side: Wooden bedside desk + cold pale-blue glowing smartphone silhouette
  const deskX = 92;
  const deskY = 1175;
  const deskW = 248;

  // Cold cyan glow from smartphone hitting left wall & desk
  const phonePulse = 0.22 + 0.06 * Math.sin(tSec * 2.8);
  const coldGlow = ctx.createRadialGradient(212, deskY - 22, 10, 212, deskY - 22, 215);
  coldGlow.addColorStop(0, `rgba(110, 200, 255, ${phonePulse.toFixed(3)})`);
  coldGlow.addColorStop(0.55, `rgba(70, 150, 235, ${(phonePulse * 0.35).toFixed(3)})`);
  coldGlow.addColorStop(1, "rgba(50, 110, 200, 0)");
  ctx.fillStyle = coldGlow;
  ctx.beginPath();
  ctx.arc(212, deskY - 22, 215, 0, Math.PI * 2);
  ctx.fill();

  // Outlined wooden desk
  ctx.fillStyle = "#2A1E17";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.fillRect(deskX, deskY, deskW, 24);
  ctx.strokeRect(deskX, deskY, deskW, 24);
  ctx.fillStyle = "#201611";
  ctx.fillRect(deskX + 18, deskY + 24, 22, 205);
  ctx.strokeRect(deskX + 18, deskY + 24, 22, 205);
  ctx.fillRect(deskX + deskW - 40, deskY + 24, 22, 205);
  ctx.strokeRect(deskX + deskW - 40, deskY + 24, 22, 205);
  // Desk drawer front
  ctx.fillStyle = "#251A14";
  ctx.fillRect(deskX + 40, deskY + 24, deskW - 80, 62);
  ctx.strokeRect(deskX + 40, deskY + 24, deskW - 80, 62);

  // Cold pale-blue glowing smartphone propped on desk
  ctx.save();
  ctx.translate(212, deskY - 34);
  ctx.rotate(-0.14);
  traceRoundedRect(ctx, -20, -34, 40, 68, 8);
  ctx.fillStyle = "#0C1018";
  ctx.fill();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const screenGrad = ctx.createLinearGradient(-15, -28, 15, 28);
  screenGrad.addColorStop(0, "#B8E7FF");
  screenGrad.addColorStop(1, "#58AEF2");
  traceRoundedRect(ctx, -15, -28, 30, 56, 4);
  ctx.fillStyle = screenGrad;
  ctx.fill();
  // Tiny notification pill on cold phone screen
  ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
  ctx.fillRect(-10, -14, 20, 6);
  ctx.restore();

  // 6. Right side: Emerald Prayer Mat (Sajjadah) + Glowing Open Mushaf on Wooden Rehal!
  if (beat.prop !== "scholar_desk" && beat.prop !== "hospitality_tray") {
    ctx.save();
    // Perspective emerald prayer mat
    ctx.beginPath();
    ctx.moveTo(575, 1412);
    ctx.lineTo(862, 1412);
    ctx.lineTo(935, 1588);
    ctx.lineTo(505, 1588);
    ctx.closePath();
    const matGrad = ctx.createLinearGradient(0, 1412, 0, 1588);
    matGrad.addColorStop(0, "#156F49");
    matGrad.addColorStop(1, "#0E4C31");
    ctx.fillStyle = matGrad;
    ctx.fill();
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Gold woven mihrab border inside prayer mat
    ctx.strokeStyle = "#E4BA5B";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(594, 1428);
    ctx.lineTo(843, 1428);
    ctx.lineTo(906, 1570);
    ctx.lineTo(534, 1570);
    ctx.closePath();
    ctx.stroke();

    // Subtle gold fringe tassels on right/top edges
    ctx.strokeStyle = "rgba(228, 186, 91, 0.72)";
    ctx.lineWidth = 2;
    for (let f = 0; f < 9; f++) {
      const fx = lerp(586, 852, f / 8);
      ctx.beginPath();
      ctx.moveTo(fx, 1411);
      ctx.lineTo(fx, 1397);
      ctx.stroke();
    }

    // Warm golden tranquility glow from open Mushaf on Rehal (skip if actor already reads/holds Mushaf!)
    if (beat.prop !== "mushaf" && beat.action !== "read_mushaf") {
      const rx = 742;
      const ry = 1430;
      const mushafPulse = 0.30 + 0.06 * Math.sin(tSec * 1.9);
      const mushafGlow = ctx.createRadialGradient(rx, ry - 26, 8, rx, ry - 26, 225);
      mushafGlow.addColorStop(0, `rgba(255, 226, 142, ${mushafPulse.toFixed(3)})`);
      mushafGlow.addColorStop(0.5, `rgba(242, 188, 82, ${(mushafPulse * 0.38).toFixed(3)})`);
      mushafGlow.addColorStop(1, "rgba(242, 188, 82, 0)");
      ctx.fillStyle = mushafGlow;
      ctx.beginPath();
      ctx.arc(rx, ry - 26, 225, 0, Math.PI * 2);
      ctx.fill();

      // Carved walnut wooden Rehal (X-frame Quran stand)
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = "#54321B";
      ctx.beginPath();
      ctx.moveTo(rx - 44, ry + 12);
      ctx.lineTo(rx + 28, ry - 32);
      ctx.lineTo(rx + 36, ry - 22);
      ctx.lineTo(rx - 32, ry + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#683F23";
      ctx.beginPath();
      ctx.moveTo(rx + 44, ry + 12);
      ctx.lineTo(rx - 28, ry - 32);
      ctx.lineTo(rx - 36, ry - 22);
      ctx.lineTo(rx + 32, ry + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Open luminous Mushaf pages resting cleanly on Rehal
      ctx.fillStyle = "#FFF5DA";
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx, ry - 26);
      ctx.quadraticCurveTo(rx - 28, ry - 48, rx - 58, ry - 34);
      ctx.lineTo(rx - 46, ry - 12);
      ctx.quadraticCurveTo(rx - 22, ry - 20, rx, ry - 10);
      ctx.quadraticCurveTo(rx + 22, ry - 20, rx + 46, ry - 12);
      ctx.lineTo(rx + 58, ry - 34);
      ctx.quadraticCurveTo(rx + 28, ry - 48, rx, ry - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Hero stickman positioned cleanly inside the quiet moonlit room (centered ON prayer mat when reading/praying!)
  if (beat.action !== "symbolic_only") {
    const roomScale = 1.35;
    const isMatAct =
      beat.action === "read_mushaf" ||
      beat.action === "salah_ruku_sujood" ||
      beat.action === "salah_sujood" ||
      beat.action === "salah_jalsah" ||
      beat.action === "salah_qiyam" ||
      beat.action === "salah_ruku";
    const defaultRoomX = isMatAct ? 648 : 490;
    const walkState = resolveWorldHeroWalk(beat, defaultRoomX, roomScale, progress01, 180, 860);
    const hx = walkState.x;
    const hy = isMatAct ? 1528 : 1545;
    ctx.fillStyle = "rgba(4, 6, 12, 0.48)";
    ctx.beginPath();
    ctx.ellipse(hx, hy + 4, 66, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    renderRigStickman(
      ctx,
      beat,
      {
        x: hx,
        floorY: hy,
        scale: roomScale,
        facing: 1,
        drawReflection: false,
        walkCycle: walkState.walkCycle,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 6: SABR_MOUNTAIN_ASCENT (Steep Dawn Diagonal Trail + Mist & Sunrise Glow)
// ═══════════════════════════════════════════════════════════════════════════════

function getMountainTrailY(x: number): number {
  // Climbs steeply left-to-right from (0, 1660) to (1080, 1090) with subtle rocky undulation
  const t = x / W;
  return 1655 - t * 565 + Math.sin(t * Math.PI * 2.2) * 24;
}

function drawWorldMountainAscent(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  // 1. Dawn / Twilight dramatic sky gradient (full height to prevent any seam below left trail)
  const sky = ctx.createLinearGradient(0, -140, 0, 1680);
  sky.addColorStop(0, "#0A1024");
  sky.addColorStop(0.35, "#1E2242");
  sky.addColorStop(0.64, "#5A302B");
  sky.addColorStop(0.84, "#C6712E");
  sky.addColorStop(1, "#F5C464");
  ctx.fillStyle = sky;
  ctx.fillRect(-220, -220, W + 440, H + 440);

  // Subtle fading twilight stars high at the zenith
  drawStarfield(ctx, tSec, 650, 0.42, cam.parallaxNormX * 12);

  // 2. Golden-amber sunrise bloom cresting the upper-right summit!
  const sunX = 915 + cam.parallaxNormX * 18;
  const sunY = 985;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 580);
  sunGlow.addColorStop(0, "rgba(255, 244, 198, 0.85)");
  sunGlow.addColorStop(0.22, "rgba(248, 196, 92, 0.48)");
  sunGlow.addColorStop(0.55, "rgba(220, 122, 46, 0.18)");
  sunGlow.addColorStop(1, "rgba(220, 122, 46, 0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 580, 0, Math.PI * 2);
  ctx.fill();

  // 7-band Gaussian-feathered volumetric dawn sunbeams fanning smoothly from the summit
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const summitRayBands = 7;
  for (let b = 0; b < 4; b++) {
    const angle = Math.PI + 0.18 + b * 0.24 + Math.sin(tSec * 0.4 + b) * 0.025;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(angle);
    for (let bi = 0; bi < summitRayBands; bi++) {
      const frac = bi / (summitRayBands - 1);
      const wScale = 1.65 - frac * 1.38;
      const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
      const a = (0.14 / 3.3) * (0.28 + 0.88 * gauss);
      const beamG = ctx.createLinearGradient(0, 0, 880, 0);
      beamG.addColorStop(0, `rgba(255, 236, 175, ${a.toFixed(4)})`);
      beamG.addColorStop(0.55, `rgba(255, 224, 142, ${(a * 0.42).toFixed(4)})`);
      beamG.addColorStop(1, "rgba(255, 220, 130, 0)");
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(0, -14 * wScale);
      ctx.lineTo(880, -90 * wScale);
      ctx.lineTo(880, 90 * wScale);
      ctx.lineTo(0, 14 * wScale);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // 3. Distant cel-shaded indigo peaks extending cleanly down to H + 220
  ctx.save();
  ctx.translate(cam.parallaxNormX * 22, 0);
  ctx.beginPath();
  ctx.moveTo(-220, H + 220);
  ctx.lineTo(-220, 1185);
  ctx.lineTo(-80, 1145);
  ctx.lineTo(145, 985);
  ctx.lineTo(355, 1170);
  ctx.lineTo(595, 935);
  ctx.lineTo(820, 1110);
  ctx.lineTo(1065, 955);
  ctx.lineTo(W + 240, 1140);
  ctx.lineTo(W + 240, H + 220);
  ctx.closePath();
  const farPeak = ctx.createLinearGradient(0, 930, 0, 1780);
  farPeak.addColorStop(0, "#242B48");
  farPeak.addColorStop(0.55, "#161D33");
  farPeak.addColorStop(1, "#0E1324");
  ctx.fillStyle = farPeak;
  ctx.fill();
  // Warm sunrise rim along eastern ridge faces
  ctx.strokeStyle = "rgba(244, 180, 92, 0.42)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(595, 935);
  ctx.lineTo(820, 1110);
  ctx.moveTo(1065, 955);
  ctx.lineTo(W + 140, 1085);
  ctx.stroke();
  ctx.restore();

  // 4. Drifting valley mist bands behind the main ascent cliff (overscan > 2*420px + sine fade = 0% pop)
  for (let m = 0; m < 3; m++) {
    const span = W + 920;
    const mu = (((tSec * (18 + m * 8) + m * 360) / span) % 1 + 1) % 1;
    const mx = mu * span - 460;
    const my = 1145 + m * 95 + Math.sin(tSec * 0.7 + m) * 14;
    const mistA = 0.14 * Math.sin(mu * Math.PI);
    if (mistA < 0.004) continue;
    const mistG = ctx.createRadialGradient(mx, my, 20, mx, my, 380);
    mistG.addColorStop(0, `rgba(245, 224, 198, ${mistA.toFixed(3)})`);
    mistG.addColorStop(1, "rgba(245, 224, 198, 0)");
    ctx.fillStyle = mistG;
    ctx.beginPath();
    ctx.ellipse(mx, my, 420, 72, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Steep dramatic diagonal cel-shaded mountain cliff & rocky ascent trail
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-220, H + 220);
  ctx.lineTo(-220, getMountainTrailY(-220));
  for (let x = -160; x <= W + 220; x += 60) {
    ctx.lineTo(x, getMountainTrailY(x));
  }
  ctx.lineTo(W + 220, H + 220);
  ctx.closePath();

  const cliffGrad = ctx.createLinearGradient(0, 1050, 0, H + 120);
  cliffGrad.addColorStop(0, "#313F5C");
  cliffGrad.addColorStop(0.36, "#1E2A42");
  cliffGrad.addColorStop(0.76, "#131C2F");
  cliffGrad.addColorStop(1, "#090E1A");
  ctx.fillStyle = cliffGrad;
  ctx.fill();

  // Craggy cel-shaded geological rock strata facets integrated cleanly into cliff base with warm dawn bounce
  ctx.fillStyle = "#3B4A68";
  ctx.beginPath();
  ctx.moveTo(110, getMountainTrailY(110) + 42);
  ctx.lineTo(355, getMountainTrailY(355) + 36);
  ctx.lineTo(420, 1690);
  ctx.lineTo(295, H + 220);
  ctx.lineTo(25, H + 220);
  ctx.closePath();
  ctx.fill();

  const sunlitFacet = ctx.createLinearGradient(625, 1220, 1040, 1820);
  sunlitFacet.addColorStop(0, "#5B4F55");
  sunlitFacet.addColorStop(0.42, "#353E59");
  sunlitFacet.addColorStop(1, "#182236");
  ctx.fillStyle = sunlitFacet;
  ctx.beginPath();
  ctx.moveTo(625, getMountainTrailY(625) + 38);
  ctx.lineTo(985, getMountainTrailY(985) + 32);
  ctx.lineTo(1080, H + 220);
  ctx.lineTo(540, H + 220);
  ctx.closePath();
  ctx.fill();

  // Warm golden dawn rock ledge highlights catching sunrise directly below the ochre footpath
  ctx.strokeStyle = "rgba(246, 192, 108, 0.24)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(355, getMountainTrailY(355) + 52);
  ctx.lineTo(420, 1690);
  ctx.moveTo(625, getMountainTrailY(625) + 48);
  ctx.lineTo(685, 1615);
  ctx.lineTo(790, 1860);
  ctx.stroke();

  // Subtle dark rock crag ink fissures
  ctx.strokeStyle = "#0B111E";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(355, getMountainTrailY(355) + 44);
  ctx.lineTo(420, 1690);
  ctx.lineTo(360, 1890);
  ctx.moveTo(625, getMountainTrailY(625) + 44);
  ctx.lineTo(585, 1595);
  ctx.lineTo(665, 1840);
  ctx.stroke();

  // Ochre-stone climbing footpath embankment integrated smoothly into rock slope
  ctx.beginPath();
  ctx.moveTo(-180, getMountainTrailY(-180));
  for (let x = -120; x <= W + 180; x += 60) {
    ctx.lineTo(x, getMountainTrailY(x));
  }
  for (let x = W + 180; x >= -180; x -= 60) {
    ctx.lineTo(x, getMountainTrailY(x) + 52);
  }
  ctx.closePath();
  const trailGrad = ctx.createLinearGradient(0, 1080, 0, 1720);
  trailGrad.addColorStop(0, "#9B764D");
  trailGrad.addColorStop(0.5, "#6A5038");
  trailGrad.addColorStop(1, "#3E2E22");
  ctx.fillStyle = trailGrad;
  ctx.fill();

  // Soft contact shadow blending the underside of the footpath seamlessly into the cliff strata
  ctx.strokeStyle = "rgba(10, 14, 24, 0.55)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-180, getMountainTrailY(-180) + 52);
  for (let x = -120; x <= W + 180; x += 60) {
    ctx.lineTo(x, getMountainTrailY(x) + 52);
  }
  ctx.stroke();

  // Bold ink ridge outline + golden dawn highlight edge along top of trail
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-180, getMountainTrailY(-180));
  for (let x = -120; x <= W + 180; x += 60) {
    ctx.lineTo(x, getMountainTrailY(x));
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(248, 206, 118, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(220, getMountainTrailY(220) + 4);
  for (let x = 280; x <= W + 160; x += 60) {
    ctx.lineTo(x, getMountainTrailY(x) + 4);
  }
  ctx.stroke();
  ctx.restore();

  // 6. Hero stickman climbing dynamically along the diagonal trail (0.00px foot-slip!)
  if (beat.action !== "symbolic_only") {
    const mountainScale = 1.24;
    const walkState = resolveWorldHeroWalk(beat, 485, mountainScale, progress01, 165, 845);
    const climbX = walkState.x;
    const climbY = getMountainTrailY(climbX) + 18;

    ctx.fillStyle = "rgba(8, 10, 16, 0.45)";
    ctx.beginPath();
    ctx.ellipse(climbX, climbY + 3, 62, 12, -0.46, 0, Math.PI * 2);
    ctx.fill();

    renderRigStickman(
      ctx,
      beat,
      {
        x: climbX,
        floorY: climbY,
        scale: mountainScale,
        facing: 1,
        drawReflection: false,
        walkCycle: walkState.walkCycle,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  }

  // 7. Rising golden dawn light motes
  drawGlowMotesLayer(ctx, tSec, 0.62, true, cam.parallaxNormX * 42);
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 7: SABR_DESERT_LANTERN (Starry Night Dunes + Winding Golden Path)
// ═══════════════════════════════════════════════════════════════════════════════

function drawWorldDesertLantern(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  // 1. Deep starry desert night sky (#070D1C -> #152540)
  const sky = ctx.createLinearGradient(0, -140, 0, 1280);
  sky.addColorStop(0, "#070D1C");
  sky.addColorStop(0.55, "#0E1A33");
  sky.addColorStop(1, "#152540");
  ctx.fillStyle = sky;
  ctx.fillRect(-200, -200, W + 400, 1520);

  // Twinkling desert starfield + crisp golden crescent moon (positioned below upper caption zone)
  drawStarfield(ctx, tSec, 1100, 0.92, cam.parallaxNormX * 14);
  drawCrescentMoon(ctx, 815 + cam.parallaxNormX * 16, 585, 42, "#F9DE8B", "#0B152B", 0.34);

  // 2. Distant Sanctuary Silhouette on the desert horizon crest (x = 772, y = 1108)
  const sancX = 772 + cam.parallaxNormX * 22;
  const sancY = 1118;
  const sancGlow = ctx.createRadialGradient(sancX, sancY - 12, 8, sancX, sancY - 12, 165);
  sancGlow.addColorStop(0, "rgba(255, 212, 112, 0.56)");
  sancGlow.addColorStop(0.45, "rgba(240, 168, 64, 0.18)");
  sancGlow.addColorStop(1, "rgba(240, 168, 64, 0)");
  ctx.fillStyle = sancGlow;
  ctx.beginPath();
  ctx.arc(sancX, sancY - 12, 165, 0, Math.PI * 2);
  ctx.fill();

  // Sanctuary silhouette (graceful dome + twin slender minarets)
  ctx.save();
  ctx.fillStyle = "#0D1526";
  ctx.strokeStyle = "rgba(245, 204, 110, 0.72)";
  ctx.lineWidth = 1.8;
  // Dome + main pavilion
  ctx.beginPath();
  ctx.arc(sancX, sancY - 12, 34, Math.PI, 0);
  ctx.lineTo(sancX + 44, sancY + 14);
  ctx.lineTo(sancX - 44, sancY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Finial spire
  ctx.beginPath();
  ctx.moveTo(sancX, sancY - 46);
  ctx.lineTo(sancX, sancY - 62);
  ctx.stroke();
  // Twin slender minarets with pointed caps
  const drawTinyMinaret = (mx: number) => {
    ctx.beginPath();
    ctx.moveTo(mx - 4, sancY + 12);
    ctx.lineTo(mx - 4, sancY - 56);
    ctx.lineTo(mx, sancY - 72);
    ctx.lineTo(mx + 4, sancY - 56);
    ctx.lineTo(mx + 4, sancY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawTinyMinaret(sancX - 56);
  drawTinyMinaret(sancX + 56);
  // Warm illuminated arched doorway
  ctx.fillStyle = "#FFE79E";
  ctx.beginPath();
  ctx.arc(sancX, sancY + 4, 10, Math.PI, 0);
  ctx.lineTo(sancX + 10, sancY + 14);
  ctx.lineTo(sancX - 10, sancY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Three Layered Cel-Shaded Sweeping Desert Dunes with Lunar Rim Highlights & Atmospheric Depth
  // Layer A: Far moonlit dune ridge
  ctx.save();
  ctx.translate(cam.parallaxNormX * 22, 0);
  ctx.beginPath();
  ctx.moveTo(-200, 1450);
  ctx.lineTo(-200, 1165);
  ctx.bezierCurveTo(160, 1085, 420, 1175, 680, 1118);
  ctx.bezierCurveTo(855, 1084, 995, 1122, W + 220, 1148);
  ctx.lineTo(W + 220, 1450);
  ctx.closePath();
  const d1 = ctx.createLinearGradient(0, 1085, 0, 1340);
  d1.addColorStop(0, "#2D3F5E");
  d1.addColorStop(1, "#162035");
  ctx.fillStyle = d1;
  ctx.fill();
  ctx.strokeStyle = "#0A0E18";
  ctx.lineWidth = 3.8;
  ctx.stroke();

  // Crisp silver-blue lunar moonlight catching far dune crest
  ctx.strokeStyle = "rgba(182, 214, 252, 0.28)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-200, 1168);
  ctx.bezierCurveTo(160, 1088, 420, 1178, 680, 1121);
  ctx.bezierCurveTo(855, 1087, 995, 1125, W + 220, 1151);
  ctx.stroke();
  ctx.restore();

  // Soft atmospheric twilight mist band separating far dune from midground ridge
  const desertHaze = ctx.createLinearGradient(0, 1160, 0, 1340);
  desertHaze.addColorStop(0, "rgba(110, 146, 196, 0)");
  desertHaze.addColorStop(0.55, "rgba(130, 162, 206, 0.14)");
  desertHaze.addColorStop(1, "rgba(110, 146, 196, 0)");
  ctx.fillStyle = desertHaze;
  ctx.fillRect(-200, 1160, W + 400, 180);

  // Layer B: Mid S-curve desert dune
  ctx.save();
  ctx.translate(cam.parallaxNormX * 40, 0);
  ctx.beginPath();
  ctx.moveTo(-200, 1650);
  ctx.lineTo(-200, 1285);
  ctx.bezierCurveTo(120, 1218, 410, 1272, 690, 1348);
  ctx.bezierCurveTo(875, 1396, 1005, 1320, W + 220, 1295);
  ctx.lineTo(W + 220, 1650);
  ctx.closePath();
  const d2 = ctx.createLinearGradient(0, 1220, 0, 1540);
  d2.addColorStop(0, "#413A52");
  d2.addColorStop(0.55, "#252437");
  d2.addColorStop(1, "#181828");
  ctx.fillStyle = d2;
  ctx.fill();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Subtle moonlight-to-amber ridge rim along mid dune
  ctx.strokeStyle = "rgba(218, 202, 168, 0.24)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-200, 1288);
  ctx.bezierCurveTo(120, 1221, 410, 1275, 690, 1351);
  ctx.bezierCurveTo(875, 1399, 1005, 1323, W + 220, 1298);
  ctx.stroke();
  ctx.restore();

  // Layer C: Foreground warm lantern-lit sand dune with wind-sculpted ripples
  ctx.save();
  ctx.translate(cam.parallaxNormX * 56, 0);
  ctx.beginPath();
  ctx.moveTo(-220, H + 220);
  ctx.lineTo(-220, 1480);
  ctx.bezierCurveTo(180, 1418, 520, 1410, 825, 1495);
  ctx.bezierCurveTo(960, 1532, W + 80, 1520, W + 220, 1498);
  ctx.lineTo(W + 220, H + 220);
  ctx.closePath();
  const d3 = ctx.createLinearGradient(0, 1415, 0, H + 120);
  d3.addColorStop(0, "#59422D");
  d3.addColorStop(0.42, "#35271E");
  d3.addColorStop(1, "#161110");
  ctx.fillStyle = d3;
  ctx.fill();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.6;
  ctx.stroke();

  // Warm golden lantern rim catching foreground dune crest + delicate wind ripples
  ctx.strokeStyle = "rgba(255, 216, 132, 0.28)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-220, 1483);
  ctx.bezierCurveTo(180, 1421, 520, 1413, 825, 1498);
  ctx.bezierCurveTo(960, 1535, W + 80, 1523, W + 220, 1501);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 210, 132, 0.08)";
  ctx.lineWidth = 2.2;
  for (let r = 0; r < 4; r++) {
    const ry = 1585 + r * 68;
    ctx.beginPath();
    ctx.moveTo(-140, ry);
    ctx.bezierCurveTo(220, ry - 22, 620, ry + 26, W + 140, ry - 8);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Perspective-tapered Winding Golden Glowing Path extending smoothly from bottom to sanctuary!
  ctx.save();
  const pathSx = sancX;
  const pathSy = sancY + 12;
  const buildTaperedPath = (halfBot: number, halfTop: number) => {
    ctx.beginPath();
    ctx.moveTo(435 - halfBot, H + 140);
    ctx.bezierCurveTo(510 - halfBot * 0.75, 1640, 295 - halfBot * 0.45, 1430, 545 - halfBot * 0.3, 1292);
    ctx.bezierCurveTo(705 - halfTop * 2.2, 1208, 665 - halfTop * 1.4, 1152, pathSx - halfTop, pathSy);
    ctx.lineTo(pathSx + halfTop, pathSy);
    ctx.bezierCurveTo(665 + halfTop * 1.4, 1152, 705 + halfTop * 2.2, 1208, 545 + halfBot * 0.3, 1292);
    ctx.bezierCurveTo(295 + halfBot * 0.45, 1430, 510 + halfBot * 0.75, 1640, 435 + halfBot, H + 140);
    ctx.closePath();
  };

  // Soft wide outer amber aura along path
  buildTaperedPath(56, 14);
  const outerPathG = ctx.createLinearGradient(0, H, 0, pathSy);
  outerPathG.addColorStop(0, "rgba(245, 194, 85, 0.16)");
  outerPathG.addColorStop(0.55, "rgba(245, 194, 85, 0.24)");
  outerPathG.addColorStop(1, "rgba(255, 226, 138, 0.36)");
  ctx.fillStyle = outerPathG;
  ctx.fill();

  // Luminous perspective-tapered golden ribbon core
  buildTaperedPath(18, 4);
  const pathGrad = ctx.createLinearGradient(440, H, pathSx, pathSy);
  pathGrad.addColorStop(0, "rgba(255, 218, 120, 0.48)");
  pathGrad.addColorStop(0.5, "rgba(248, 202, 96, 0.62)");
  pathGrad.addColorStop(1, "rgba(255, 242, 192, 0.88)");
  ctx.fillStyle = pathGrad;
  ctx.fill();
  ctx.restore();

  // 5. Warm Amber Ground Light Pool around hero's lantern & feet (zero-slip stride!)
  const desertScale = 1.32;
  const walkState = resolveWorldHeroWalk(beat, 485, desertScale, progress01, 155, 865);
  const heroX = walkState.x;
  const heroY = 1560;
  const flicker = 0.34 + 0.05 * Math.sin(tSec * 5.2) + 0.03 * Math.sin(tSec * 11.3);
  const poolGrad = ctx.createRadialGradient(heroX + 18, heroY - 12, 16, heroX + 18, heroY - 12, 315);
  poolGrad.addColorStop(0, `rgba(255, 212, 108, ${flicker.toFixed(3)})`);
  poolGrad.addColorStop(0.45, `rgba(240, 154, 48, ${(flicker * 0.42).toFixed(3)})`);
  poolGrad.addColorStop(1, "rgba(240, 154, 48, 0)");
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(heroX + 18, heroY, 320, 130, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Hero stickman carrying lantern light across the dunes
  if (beat.action !== "symbolic_only") {
    ctx.fillStyle = "rgba(12, 9, 7, 0.48)";
    ctx.beginPath();
    ctx.ellipse(heroX, heroY + 4, 64, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    renderRigStickman(
      ctx,
      beat,
      {
        x: heroX,
        floorY: heroY,
        scale: desertScale,
        facing: 1,
        drawReflection: false,
        walkCycle: walkState.walkCycle,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  }

  // Warm desert night light motes
  drawGlowMotesLayer(ctx, tSec, 0.5, true, cam.parallaxNormX * 48);
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD 8: SABR_SCALES_CROSSROADS (Obsidian-Emerald Sacred Hall: Mizan / Archway)
// ═══════════════════════════════════════════════════════════════════════════════

const ARCHWAY_HINT_RE =
  /врата|врати|порта|път|дженнет|рай|светлин|покаян|завръщ|кръстопът|избор|gate|arch|door|jannah|paradise|crossroads|path|return|light/i;

function drawGoldenMizanScale(
  ctx: any,
  cx: number,
  baseY: number,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
): void {
  const topY = baseY - 765;
  const pivotY = topY + 95;
  const beamHalf = 250;
  // Gentle majestic harmonic tipping motion
  const tilt =
    Math.sin(tSec * 0.85) * 0.13 +
    Math.sin(progress01 * Math.PI) * 0.08 +
    clamp01(voiceEnergy) * 0.03;

  ctx.save();
  // 14-layer Gaussian-feathered overhead volumetric golden light shaft (ZERO sharp trapezoid edges!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const mizanBands = 14;
  for (let bi = 0; bi < mizanBands; bi++) {
    const frac = bi / (mizanBands - 1);
    const wMul = 1.56 - frac * 1.28;
    const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
    const a = (0.18 / (mizanBands * 0.36)) * (0.26 + 0.90 * gauss);
    const shaftG = ctx.createLinearGradient(cx, 120, cx, baseY);
    shaftG.addColorStop(0, "rgba(255, 232, 152, 0)");
    shaftG.addColorStop(0.20, `rgba(255, 224, 130, ${a.toFixed(4)})`);
    shaftG.addColorStop(0.66, `rgba(244, 192, 82, ${(a * 0.45).toFixed(4)})`);
    shaftG.addColorStop(1, "rgba(244, 192, 82, 0)");
    ctx.fillStyle = shaftG;
    ctx.beginPath();
    ctx.moveTo(cx - 120 * wMul, 120);
    ctx.lineTo(cx + 120 * wMul, 120);
    ctx.lineTo(cx + 340 * wMul, baseY);
    ctx.lineTo(cx - 340 * wMul, baseY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate stepped obsidian & gold pedestal base
  const goldGrad = ctx.createLinearGradient(cx - 120, topY, cx + 120, baseY);
  goldGrad.addColorStop(0, "#FCE29B");
  goldGrad.addColorStop(0.45, "#DFAA42");
  goldGrad.addColorStop(1, "#9B6D21");

  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  traceRoundedRect(ctx, cx - 125, baseY - 30, 250, 30, 6);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, cx - 84, baseY - 62, 168, 34, 6);
  ctx.fill();
  ctx.stroke();

  // Central fluted golden pillar
  ctx.fillRect(cx - 18, pivotY, 36, baseY - 62 - pivotY);
  ctx.strokeRect(cx - 18, pivotY, 36, baseY - 62 - pivotY);

  // Decorative emerald centerpiece medallion on pillar
  ctx.fillStyle = "#166B47";
  ctx.beginPath();
  ctx.arc(cx, pivotY + 185, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top spire & crescent finial
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 16, pivotY);
  ctx.lineTo(cx, topY);
  ctx.lineTo(cx + 16, pivotY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#FCE29B";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, topY - 22, 18, 0.4, Math.PI * 1.8);
  ctx.stroke();

  // Pivoting balance beam
  const leftEndX = cx - Math.cos(tilt) * beamHalf;
  const leftEndY = pivotY - Math.sin(tilt) * beamHalf;
  const rightEndX = cx + Math.cos(tilt) * beamHalf;
  const rightEndY = pivotY + Math.sin(tilt) * beamHalf;

  ctx.save();
  ctx.translate(cx, pivotY);
  ctx.rotate(tilt);
  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-beamHalf - 16, 0);
  ctx.lineTo(-beamHalf, -14);
  ctx.lineTo(0, -20);
  ctx.lineTo(beamHalf, -14);
  ctx.lineTo(beamHalf + 16, 0);
  ctx.lineTo(beamHalf, 12);
  ctx.lineTo(0, 16);
  ctx.lineTo(-beamHalf, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pivot hub boss
  ctx.fillStyle = "#FCE29B";
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, pivotY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Helper to draw each suspended balance pan
  const drawPan = (ax: number, ay: number, isLightNoor: boolean) => {
    const chainLen = 215;
    const panY = ay + chainLen;
    const panW = 112;

    // 3 golden suspension chains
    ctx.strokeStyle = "#E7BC5C";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax, ay + 6);
    ctx.lineTo(ax - panW * 0.85, panY);
    ctx.moveTo(ax, ay + 6);
    ctx.lineTo(ax, panY + 6);
    ctx.moveTo(ax, ay + 6);
    ctx.lineTo(ax + panW * 0.85, panY);
    ctx.stroke();

    // Content resting inside the pan
    if (isLightNoor) {
      // Radiant Noor light orb rising with golden beams!
      const noorG = ctx.createRadialGradient(ax, panY - 36, 8, ax, panY - 36, 155);
      noorG.addColorStop(0, "rgba(255, 252, 232, 0.92)");
      noorG.addColorStop(0.32, "rgba(252, 212, 108, 0.46)");
      noorG.addColorStop(1, "rgba(252, 212, 108, 0)");
      ctx.fillStyle = noorG;
      ctx.beginPath();
      ctx.arc(ax, panY - 36, 155, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFF8DF";
      ctx.beginPath();
      ctx.arc(ax, panY - 26, 26 + Math.sin(tSec * 2.5) * 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Dim heavy worldly obsidian weight block
      ctx.fillStyle = "#18222B";
      ctx.strokeStyle = INK_DARK;
      ctx.lineWidth = 3.5;
      traceRoundedRect(ctx, ax - 38, panY - 38, 76, 40, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Ornate curved brass-gold pan bowl
    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ax - panW, panY);
    ctx.quadraticCurveTo(ax, panY + 56, ax + panW, panY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  drawPan(leftEndX, leftEndY, false);
  drawPan(rightEndX, rightEndY, true);
  ctx.restore();
}

function drawRadiantSanctuaryArchway(
  ctx: any,
  cx: number,
  floorY: number,
  tSec: number,
  voiceEnergy: number,
): void {
  const halfW = 225;
  const totalH = 785;
  const pulse = 1 + Math.sin(tSec * 1.6) * 0.04 + clamp01(voiceEnergy) * 0.08;

  ctx.save();
  // Massive warm radiant golden aura spilling behind & around the archway
  const halo = ctx.createRadialGradient(cx, floorY - totalH * 0.42, 40, cx, floorY - totalH * 0.42, 540 * pulse);
  halo.addColorStop(0, "rgba(255, 248, 218, 0.56)");
  halo.addColorStop(0.45, "rgba(246, 198, 92, 0.22)");
  halo.addColorStop(1, "rgba(246, 198, 92, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, floorY - totalH * 0.42, 540 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Outer emerald-obsidian architectural archway frame
  drawPointedIslamicArchPath(ctx, cx, floorY, halfW + 46, totalH + 56);
  ctx.fillStyle = "#0F2925";
  ctx.fill();
  ctx.strokeStyle = "#D9A844";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Inner dazzling luminous golden portal
  drawPointedIslamicArchPath(ctx, cx, floorY, halfW, totalH);
  const portalGrad = ctx.createLinearGradient(cx, floorY - totalH, cx, floorY);
  portalGrad.addColorStop(0, "#FFFDF2");
  portalGrad.addColorStop(0.45, "#FDE8A6");
  portalGrad.addColorStop(0.85, "#EBB54E");
  portalGrad.addColorStop(1, "#C9852B");
  ctx.fillStyle = portalGrad;
  ctx.fill();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  ctx.stroke();

  // 14-layer Gaussian-feathered golden carpet of light spilling forward across the obsidian floor (ZERO sharp trapezoid edges!)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const spillBands = 14;
  for (let bi = 0; bi < spillBands; bi++) {
    const frac = bi / (spillBands - 1);
    const wMul = 1.44 - frac * 1.18;
    const gauss = Math.exp(-Math.pow((1 - frac) * 1.85, 2));
    const a = (0.52 / (spillBands * 0.36)) * (0.24 + 0.90 * gauss);
    const spillGrad = ctx.createLinearGradient(cx, floorY, cx, H + 120);
    spillGrad.addColorStop(0, `rgba(255, 238, 178, ${a.toFixed(4)})`);
    spillGrad.addColorStop(0.44, `rgba(244, 194, 88, ${(a * 0.44).toFixed(4)})`);
    spillGrad.addColorStop(1, "rgba(244, 192, 86, 0)");
    ctx.fillStyle = spillGrad;
    ctx.beginPath();
    ctx.moveTo(cx - halfW * wMul, floorY);
    ctx.lineTo(cx + halfW * wMul, floorY);
    ctx.lineTo(cx + halfW * 2.25 * wMul, H + 120);
    ctx.lineTo(cx - halfW * 2.25 * wMul, H + 120);
    ctx.closePath();
    ctx.fill();
  }
  // Soft luminous threshold glow anchoring archway sill to polished obsidian floor
  const threshG = ctx.createRadialGradient(cx, floorY + 8, 12, cx, floorY + 18, halfW * 1.25);
  threshG.addColorStop(0, "rgba(255, 248, 214, 0.38)");
  threshG.addColorStop(0.55, "rgba(248, 206, 108, 0.14)");
  threshG.addColorStop(1, "rgba(248, 206, 108, 0)");
  ctx.fillStyle = threshG;
  ctx.beginPath();
  ctx.ellipse(cx, floorY + 14, halfW * 1.25, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawWorldScalesCrossroads(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  cam: CameraState,
): void {
  const FLOOR_Y = 1525;

  // 1. Minimal dramatic obsidian-and-emerald sacred hall backdrop
  const bg = ctx.createLinearGradient(0, -140, 0, FLOOR_Y);
  bg.addColorStop(0, "#05090C");
  bg.addColorStop(0.5, "#0B1B1A");
  bg.addColorStop(1, "#091516");
  ctx.fillStyle = bg;
  ctx.fillRect(-200, -200, W + 400, FLOOR_Y + 220);

  // Subtle emerald architectural pilasters framing left & right edges
  ctx.fillStyle = "#081414";
  ctx.strokeStyle = "rgba(217, 168, 68, 0.22)";
  ctx.lineWidth = 2.5;
  ctx.fillRect(-80, -140, 155, FLOOR_Y + 140);
  ctx.strokeRect(-80, -140, 155, FLOOR_Y + 140);
  ctx.fillRect(W - 75, -140, 155, FLOOR_Y + 140);
  ctx.strokeRect(W - 75, -140, 155, FLOOR_Y + 140);

  // 2. Polished obsidian sacred floor (y = 1525..1920)
  const floorG = ctx.createLinearGradient(0, FLOOR_Y, 0, H + 160);
  floorG.addColorStop(0, "#050A0B");
  floorG.addColorStop(0.45, "#030607");
  floorG.addColorStop(1, "#010203");
  ctx.fillStyle = floorG;
  ctx.fillRect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 220);

  // Subtle inlaid golden geometric floor medallion in perspective
  ctx.save();
  ctx.translate(540, FLOOR_Y + 95);
  ctx.scale(1, 0.28);
  ctx.strokeStyle = "rgba(217, 168, 68, 0.24)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 260, 0, Math.PI * 2);
  ctx.stroke();
  for (let sq = 0; sq < 2; sq++) {
    ctx.save();
    ctx.rotate((sq * Math.PI) / 4);
    ctx.strokeRect(-180, -180, 360, 360);
    ctx.restore();
  }
  ctx.restore();

  // Crisp gold-tinted horizon edge
  ctx.strokeStyle = "rgba(217, 168, 68, 0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-200, FLOOR_Y);
  ctx.lineTo(W + 200, FLOOR_Y);
  ctx.stroke();

  // 3. Centerpiece choice: Radiant Golden Sanctuary Archway vs Animated Golden Mizan Scale
  const spoken = beat.spokenText || "";
  const explicitMizan = /везн|мизан|дела|равносметк|съдн|теж|mizan|scale|balance|deed|weigh/i.test(
    spoken,
  );
  const useArchway =
    !explicitMizan && (ARCHWAY_HINT_RE.test(spoken) || beat.beatIndex % 2 === 1);
  if (useArchway) {
    drawRadiantSanctuaryArchway(ctx, 540, FLOOR_Y, tSec, voiceEnergy);
  } else {
    drawGoldenMizanScale(ctx, 540, FLOOR_Y, tSec, progress01, voiceEnergy);
  }

  // 4. Optional hero stickman contemplating or striding before the scales / sanctuary doorway
  if (beat.action !== "symbolic_only") {
    const scalesScale = 1.24;
    const baseHx = useArchway ? 515 : 315;
    const walkState = resolveWorldHeroWalk(beat, baseHx, scalesScale, progress01, 155, 865);
    const hx = walkState.x;
    const hy = FLOOR_Y + 25;
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(hx, hy + 4, 62, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    renderRigStickman(
      ctx,
      beat,
      {
        x: hx,
        floorY: hy,
        scale: scalesScale,
        facing: 1,
        drawReflection: true,
        walkCycle: walkState.walkCycle,
      },
      tSec,
      progress01,
      voiceEnergy,
    );
  }

  drawGlowMotesLayer(ctx, tSec, 0.58, true, cam.parallaxNormX * 36);
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORLD DISPATCH + WEATHER OVERLAY + WHIP-PAN MOTION ECHO
// ═══════════════════════════════════════════════════════════════════════════════

const LIVING_WORLD_HELPERS: LivingWorldSharedHelpers = {
  drawStarfield,
  drawCrescentMoon,
  drawLightRaysLayer,
  drawGlowMotesLayer,
  traceRoundedRect,
};

function renderWorldAndWeather(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
): void {
  const cam = computeCameraState(beat, progress01, tSec, voiceEnergy);

  ctx.save();
  // Clean solid base fill so camera zoom-out / tilt edges never reveal transparent pixels
  ctx.fillStyle = "#06080D";
  ctx.fillRect(0, 0, W, H);

  applyCameraTransform(ctx, cam);

  switch (beat.worldId) {
    case "sabr_void_stage":
      drawWorldVoidStage(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_storm_meadow":
      drawWorldStormMeadow(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_departure_hall":
      drawWorldDepartureHall(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_mosque_courtyard":
      drawWorldMosqueCourtyard(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_night_room":
      drawWorldNightRoom(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_mountain_ascent":
      drawWorldMountainAscent(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_desert_lantern":
      drawWorldDesertLantern(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_scales_crossroads":
      drawWorldScalesCrossroads(ctx, beat, tSec, progress01, voiceEnergy, cam);
      break;
    case "sabr_hourglass_sanctuary":
      drawWorldHourglassSanctuary(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_sundial_courtyard":
      drawWorldSundialCourtyard(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_mushaf_rehal_light":
      drawWorldMushafRehalLight(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_breaking_chains_void":
      drawWorldBreakingChainsVoid(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_opening_arch_doors":
      drawWorldOpeningArchDoors(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_fountain_ripples_night":
      drawWorldFountainRipplesNight(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_olive_cliff_dawn":
      drawWorldOliveCliffDawn(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    case "sabr_geometric_girih_dome":
      drawWorldGeometricGirihDome(ctx, beat, tSec, progress01, voiceEnergy, cam, LIVING_WORLD_HELPERS);
      break;
    default:
      if (isExtendedSabr2DWorld(beat.worldId)) {
        renderExtendedSabr2DWorld(
          ctx,
          beat.worldId,
          tSec,
          progress01,
          voiceEnergy,
          beat.architectureSeed ?? beat.beatIndex + 17,
          beat,
        );
      } else {
        drawWorldDesertLantern(ctx, beat, tSec, progress01, voiceEnergy, cam);
      }
      break;
  }

  // Additional beat-requested weather effects (avoiding double overlays on worlds with native weather/particles)
  switch (beat.weather) {
    case "rain_storm":
      if (beat.worldId !== "sabr_storm_meadow") {
        drawDiagonalRainLayer(ctx, tSec, 0.92, false);
      }
      break;
    case "wind_leaves":
      if (beat.worldId !== "sabr_olive_cliff_dawn") {
        drawWindLeavesLayer(ctx, tSec, 1.0 + clamp01(voiceEnergy) * 0.35);
      }
      break;
    case "glow_motes":
      if (
        beat.worldId !== "sabr_void_stage" &&
        beat.worldId !== "sabr_mountain_ascent" &&
        beat.worldId !== "sabr_desert_lantern" &&
        beat.worldId !== "sabr_scales_crossroads" &&
        beat.worldId !== "sabr_opening_arch_doors" &&
        beat.worldId !== "sabr_geometric_girih_dome"
      ) {
        drawGlowMotesLayer(ctx, tSec, 0.65, true, cam.parallaxNormX * 40);
      }
      break;
    case "stars":
      if (
        beat.worldId !== "sabr_desert_lantern" &&
        beat.worldId !== "sabr_mosque_courtyard" &&
        beat.worldId !== "sabr_mountain_ascent" &&
        beat.worldId !== "sabr_hourglass_sanctuary" &&
        beat.worldId !== "sabr_mushaf_rehal_light" &&
        beat.worldId !== "sabr_fountain_ripples_night" &&
        beat.worldId !== "sabr_olive_cliff_dawn" &&
        beat.worldId !== "sabr_geometric_girih_dome"
      ) {
        drawStarfield(ctx, tSec, 820, 0.72, cam.parallaxNormX * 14);
      }
      break;
    case "soundwaves":
      if (beat.worldId !== "sabr_mosque_courtyard") {
        drawSoundwaveRings(ctx, 520, 960, tSec, voiceEnergy, 440, "247, 207, 106");
      }
      break;
    case "light_rays":
      if (beat.worldId !== "sabr_opening_arch_doors") {
        drawLightRaysLayer(ctx, tSec, voiceEnergy, cam.parallaxNormX * 40);
      }
      break;
    case "none":
    default:
      break;
  }

  ctx.restore();

  // Fast cel-style directional motion streaks during dramatic_whip_pan (0 pixel loops!)
  if (cam.whipEchoAlpha > 0.02) {
    drawHorizontalWhipStreaks(ctx, cam.whipEchoAlpha, cam.whipDx);
  }
}

function drawHorizontalWhipStreaks(ctx: any, alpha: number, dx: number): void {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    const y = 160 + i * 122 + ((i * 37) % 45);
    const len = 180 + (i % 4) * 115 + Math.abs(dx) * 4;
    const x = ((i * 211) % (W - 120)) - 60;
    ctx.strokeStyle =
      i % 3 === 0
        ? `rgba(255, 245, 220, ${(alpha * 0.34).toFixed(3)})`
        : `rgba(10, 14, 24, ${(alpha * 0.45).toFixed(3)})`;
    ctx.lineWidth = 3 + (i % 3) * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════════
// BESPOKE 2D AI PLATE COMPOSITOR (@sabr.stories4 — 60FPS OVERSCAN-SAFE CAMERA FX)
// ═══════════════════════════════════════════════════════════════════════════════

function getDecodedPlateForBeat(
  beat: Sabr2DBeatPlan,
  decodedPlates?: Map<number, any>,
): any | null {
  if (!decodedPlates || typeof beat.plateShotIndex !== "number") return null;
  const img = decodedPlates.get(beat.plateShotIndex);
  if (!img) return null;
  const imgW = Number(img.naturalWidth || img.width || 0);
  const imgH = Number(img.naturalHeight || img.height || 0);
  if (!Number.isFinite(imgW) || !Number.isFinite(imgH) || imgW <= 0 || imgH <= 0) return null;
  return img;
}

function drawOpticalEdgeVignette(ctx: any): void {
  // Subtle optical perimeter vignette for luxury cinema depth without dimming central artwork
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(1, H / W);
  const rInner = W * 0.42;
  const rOuter = W * 0.78;
  const vig = ctx.createRadialGradient(0, 0, rInner, 0, 0, rOuter);
  vig.addColorStop(0, "rgba(4, 6, 12, 0)");
  vig.addColorStop(0.62, "rgba(4, 6, 12, 0.08)");
  vig.addColorStop(0.86, "rgba(4, 6, 12, 0.24)");
  vig.addColorStop(1, "rgba(3, 5, 10, 0.44)");
  ctx.fillStyle = vig;
  ctx.fillRect(-W * 0.55, -W * 0.55, W * 1.1, W * 1.1);
  ctx.restore();
}

function drawBespokeSabr2DPlate(
  ctx: any,
  plateImg: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
): void {
  const imgW = Number(plateImg.naturalWidth || plateImg.width || W);
  const imgH = Number(plateImg.naturalHeight || plateImg.height || H);
  const p = clamp01(progress01);
  const voice = clamp01(voiceEnergy);

  // 14% overscan cover margin guarantees ±75px horizontal & ±130px vertical clean travel
  const baseScale = Math.max(W / imgW, H / imgH) * 1.14;

  let zoomMul = 1.0;
  let panX = 0;
  let panY = 0;
  let rotDeg = 0;
  let whipEchoAlpha = 0;
  let whipDx = 0;

  switch (beat.cameraMove) {
    case "slow_push_in": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.0, 1.1, e);
      panY = lerp(0, -18, e);
      break;
    }

    case "dramatic_pull_out": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.11, 1.0, e);
      panY = lerp(-10, 0, e);
      break;
    }

    case "pan_left_reveal": {
      const e = easeInOutQuad(p);
      panX = lerp(55, -55, e);
      zoomMul = lerp(1.02, 1.06, e);
      break;
    }

    case "pan_right_reveal": {
      const e = easeInOutQuad(p);
      panX = lerp(-55, 55, e);
      zoomMul = lerp(1.02, 1.06, e);
      break;
    }

    case "low_angle_rise": {
      const e = easeInOutQuad(p);
      panY = lerp(65, -45, e);
      zoomMul = lerp(1.03, 1.09, e);
      break;
    }

    case "tilt_up_sky": {
      const e = easeInOutQuad(p);
      panY = lerp(-40, 60, e);
      zoomMul = lerp(1.01, 1.05, e);
      break;
    }

    case "clock_punch_zoom": {
      const e = easeOutCubic(p);
      zoomMul = lerp(1.0, 1.13, e);
      panY = lerp(10, -14, e);
      rotDeg = Math.sin(e * Math.PI) * 0.6;
      break;
    }

    case "dramatic_whip_pan": {
      const e = easeOutCubic(p);
      const whipU = clamp01(p / 0.3);
      const whipE = easeOutQuart(whipU);
      zoomMul = lerp(1.0, 1.13, e);
      panX = (1 - whipE) * 58;
      rotDeg = (1 - whipE) * -0.6;
      if (whipU < 0.92) {
        whipEchoAlpha = Math.pow(1 - whipU, 1.65) * 0.36;
        whipDx = (1 - whipU) * 40;
      }
      break;
    }

    case "wide_to_hero": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.0, 1.07, e);
      panX = Math.sin(tSec * 0.62) * 9.5 + Math.sin(tSec * 1.18) * 4.5;
      panY = lerp(10, -10, e) + Math.cos(tSec * 0.54) * 6.5 + Math.sin(tSec * 1.02) * 3.5;
      break;
    }

    case "parallax_drift": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.0, 1.07, e);
      panX = lerp(-20, 20, e) + Math.sin(tSec * 0.68) * 9.5 + Math.sin(tSec * 1.24) * 4.5;
      panY = Math.cos(tSec * 0.56) * 6.5 + Math.sin(tSec * 1.08) * 3.5;
      break;
    }

    case "hero_medium_focus": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.10, 1.18, e);
      panY = lerp(-8, -22, e);
      break;
    }

    case "action_closeup_frame": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.16, 1.24, e);
      panY = lerp(-14, -28, e);
      break;
    }

    case "tracking_stride_follow": {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.04, 1.10, e);
      panX = lerp(34, -34, e);
      break;
    }

    case "steady_contemplate":
    default: {
      const e = easeInOutQuad(p);
      zoomMul = lerp(1.0, 1.07, e);
      panX = Math.sin(tSec * 0.58) * 9.5 + Math.sin(tSec * 1.14) * 4.5;
      panY = Math.cos(tSec * 0.5) * 6.5 + Math.sin(tSec * 0.96) * 3.5;
      break;
    }
  }

  // Optional subtle framing bias when director provides framingHint
  if (beat.framingHint) {
    const hint = beat.framingHint.toLowerCase();
    if (hint.includes("upper") || hint.includes("top") || hint.includes("sky")) panY += 20;
    else if (hint.includes("lower") || hint.includes("bottom") || hint.includes("ground")) panY -= 20;
    if (hint.includes("left")) panX += 16;
    else if (hint.includes("right")) panX -= 16;
    if (hint.includes("close") || hint.includes("tight")) zoomMul += 0.03;
  }

  // Voice-energy reactive micro-breathing (+0.008 * voiceEnergy) & sub-pixel organic floating drift
  zoomMul += voice * 0.008 + Math.sin(tSec * 1.9) * 0.0028;
  panX += Math.sin(tSec * 0.87 + beat.beatIndex * 1.7) * 2.8 + Math.sin(tSec * 1.73) * 1.1;
  panY += Math.cos(tSec * 0.74 + beat.beatIndex * 2.3) * 2.2 + Math.sin(tSec * 1.41) * 0.9 - voice * 2.0;

  // Kinetic emphasis pop & controlled dynamic tilt
  if (beat.kineticEmphasis) {
    const impact = Math.exp(-p * 7.5);
    zoomMul += impact * 0.032;
    const deg =
      typeof beat.emphasisTiltDeg === "number" ? clamp(beat.emphasisTiltDeg, -1.2, 1.2) : 0.6;
    rotDeg += deg * (0.35 + 0.65 * Math.sin(clamp01(p * 1.4) * Math.PI * 0.5));
  }

  // Exact overscan-safe bounding math: mathematically impossible to expose black edge gaps!
  const rotRad = (rotDeg * Math.PI) / 180;
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);
  const absCos = Math.abs(cosR);
  const absSin = Math.abs(sinR);
  const reqHalfW = W * 0.5 * absCos + H * 0.5 * absSin;
  const reqHalfH = W * 0.5 * absSin + H * 0.5 * absCos;

  let totalScale = baseScale * Math.max(1.0, zoomMul);
  const minSafeScale = Math.max(
    (reqHalfW + 2) / (imgW * 0.5),
    (reqHalfH + 2) / (imgH * 0.5),
  );
  if (totalScale < minSafeScale) {
    totalScale = minSafeScale;
  }

  const halfDrawW = imgW * totalScale * 0.5;
  const halfDrawH = imgH * totalScale * 0.5;
  const availLocalX = Math.max(0, halfDrawW - reqHalfW - 2);
  const availLocalY = Math.max(0, halfDrawH - reqHalfH - 2);

  // Clamp pan cleanly in image-local space and rotate back to screen space
  const localPanX = clamp(panX * cosR + panY * sinR, -availLocalX, availLocalX);
  const localPanY = clamp(-panX * sinR + panY * cosR, -availLocalY, availLocalY);
  const safeTx = localPanX * cosR - localPanY * sinR;
  const safeTy = localPanX * sinR + localPanY * cosR;

  ctx.save();
  // Clip cleanly to viewport [0..W, 0..H] so whip_slide transitions never bleed overscan edges
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  ctx.fillStyle = "#06080D";
  ctx.fillRect(0, 0, W, H);

  // 1. Bespoke 2D plate with smooth sub-pixel camera choreography
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(W * 0.5 + safeTx, H * 0.5 + safeTy);
  if (Math.abs(rotRad) > 1e-5) {
    ctx.rotate(rotRad);
  }
  ctx.scale(totalScale, totalScale);
  ctx.drawImage(plateImg, -imgW * 0.5, -imgH * 0.5, imgW, imgH);
  ctx.restore();

  // 2. Subtle optical edge vignette around the outer frame perimeter
  drawOpticalEdgeVignette(ctx);

  // 3. Live 60fps atmospheric & weather overlays on top of the bespoke plate
  const parallaxX = safeTx * 0.55;
  switch (beat.weather) {
    case "rain_storm":
      drawDiagonalRainLayer(ctx, tSec, 0.94, false);
      break;
    case "glow_motes":
      drawGlowMotesLayer(ctx, tSec, 0.72 + voice * 0.18, true, parallaxX);
      break;
    case "stars":
      // Strictly in the top dark sky (y < 600) so stars never clutter subjects below
      drawStarfield(ctx, tSec, 592, 0.85, parallaxX * 0.35);
      break;
    case "wind_leaves":
      drawWindLeavesLayer(ctx, tSec, 0.95 + voice * 0.28);
      break;
    case "soundwaves":
      drawSoundwaveRings(ctx, W * 0.5, 920, tSec, voice, 460, "247, 207, 106", 0.68);
      break;
    case "light_rays":
      drawLightRaysLayer(ctx, tSec, voice, parallaxX);
      break;
    case "none":
    default:
      break;
  }

  // 4. Crisp kinetic directional whip streaks during dramatic_whip_pan onset
  if (whipEchoAlpha > 0.02) {
    drawHorizontalWhipStreaks(ctx, whipEchoAlpha, whipDx);
  }

  ctx.restore();
}

/**
 * Routes a beat cleanly through:
 *   1. Live speech-driven 60fps compiled scene (`compiledLiveScenes`, default when GEMINI_API_KEY is active)
 *   2. Optional bespoke 2D plate (`decodedPlates`, only on explicit opt-in)
 *   3. 16 handcrafted living procedural 60fps 2D worlds (`renderWorldAndWeather`)
 * Returns `true` when rendered from a live-coded scene or bespoke plate (enabling top caption scrim).
 */
function renderBeatToContext(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  decodedPlates?: Map<number, any>,
  compiledLiveScenes?: Map<number, CompiledSabrLiveBeatFn>,
  wordPulse01 = 0,
): { usedPlate: boolean; usedLive: boolean } {
  const liveFn = compiledLiveScenes?.get(beat.beatIndex);
  if (liveFn) {
    try {
      liveFn(ctx, progress01, tSec, voiceEnergy, beat, wordPulse01);
      drawOpticalEdgeVignette(ctx);
      return { usedPlate: true, usedLive: true };
    } catch (err) {
      console.warn(
        `[sabr-2d-worlds] Live beat #${beat.beatIndex} runtime fallback -> ${beat.worldId}:`,
        err instanceof Error ? err.message : err,
      );
    }
  }
  const plateImg = getDecodedPlateForBeat(beat, decodedPlates);
  if (plateImg) {
    drawBespokeSabr2DPlate(ctx, plateImg, beat, tSec, progress01, voiceEnergy);
    return { usedPlate: true, usedLive: false };
  }
  const fgTransform = computeFramingGrammarTransform(beat.framingGrammar, W, H, progress01);
  if (
    fgTransform.scaleMul !== 1 ||
    fgTransform.offsetX !== 0 ||
    fgTransform.offsetY !== 0 ||
    fgTransform.tiltRad !== 0
  ) {
    ctx.save();
    ctx.translate(W * 0.5 + fgTransform.offsetX, H * 0.5 + fgTransform.offsetY);
    if (fgTransform.tiltRad !== 0) ctx.rotate(fgTransform.tiltRad);
    ctx.scale(fgTransform.scaleMul, fgTransform.scaleMul);
    ctx.translate(-W * 0.5, -H * 0.5);
    renderWorldAndWeather(ctx, beat, tSec, progress01, voiceEnergy);
    ctx.restore();
  } else {
    renderWorldAndWeather(ctx, beat, tSec, progress01, voiceEnergy);
  }
  if (beat.lightingMood) {
    applyLightingMoodGrade(
      ctx,
      W,
      H,
      beat.lightingMood,
      tSec,
      beat.architectureSeed ?? beat.beatIndex + 1,
    );
  }
  if (beat.foregroundLayer && beat.foregroundLayer !== "none") {
    drawForegroundDepthLayer(
      ctx,
      W,
      H,
      beat.foregroundLayer,
      tSec,
      beat.architectureSeed ?? beat.beatIndex + 1,
      beat.lightingMood,
    );
  }
  // Cohesive theatrical finishing grade on procedural worlds (matches live-coded cinema scenes!)
  drawOpticalEdgeVignette(ctx);
  const procBloomA = 0.018 + clamp01(voiceEnergy) * 0.018 + clamp01(wordPulse01) * 0.028;
  if (procBloomA > 0.005) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pBloom = ctx.createRadialGradient(W * 0.5, H * 0.54, 48, W * 0.5, H * 0.54, 700);
    pBloom.addColorStop(0, `rgba(255, 228, 162, ${procBloomA.toFixed(3)})`);
    pBloom.addColorStop(0.55, `rgba(248, 202, 114, ${(procBloomA * 0.42).toFixed(3)})`);
    pBloom.addColorStop(1, "rgba(255, 224, 152, 0)");
    ctx.fillStyle = pBloom;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  return { usedPlate: false, usedLive: false };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SCREEN-SPACE READABILITY VIGNETTE & DIEGETIC SAFE-ZONE HUD OVERLAYS
// ═══════════════════════════════════════════════════════════════════════════════

function drawTopReadabilityGradient(
  ctx: any,
  worldId: Sabr2DWorldId,
  hasBespokePlate = false,
): void {
  const gradH = hasBespokePlate ? 480 : 470;
  const topAlpha = hasBespokePlate
    ? 0.56
    : worldId === "sabr_void_stage"
      ? 0.44
      : worldId === "sabr_departure_hall"
        ? 0.78
        : 0.68;

  // 5-stop cosine-eased optical scrim eliminates Mach banding at the y=470 horizon edge
  const grad = ctx.createLinearGradient(0, 0, 0, gradH);
  grad.addColorStop(0, `rgba(4, 6, 12, ${topAlpha.toFixed(3)})`);
  grad.addColorStop(0.28, `rgba(4, 6, 12, ${(topAlpha * 0.76).toFixed(3)})`);
  grad.addColorStop(0.56, `rgba(4, 6, 12, ${(topAlpha * 0.42).toFixed(3)})`);
  grad.addColorStop(0.80, `rgba(4, 6, 12, ${(topAlpha * 0.14).toFixed(3)})`);
  grad.addColorStop(1, "rgba(4, 6, 12, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, gradH);
}

function drawCounterHud(
  ctx: any,
  counter: { label: string; from: number; to: number },
  progress01: number,
  isClockZoom: boolean,
): void {
  // Exact step_36_shot_1 / step_36_shot_3 "AGE 32 -> 33" placement:
  // Wide shot -> open lower-left tiles (x=115); clock_punch_zoom -> open lower-center-right tiles (x=545) clear of left-panned seated figure!
  const x = isClockZoom ? 545 : 115;
  const labelY = isClockZoom ? 1365 : 1310;
  const numY = isClockZoom ? 1458 : 1404;

  const p = isClockZoom ? easeInOutCubic(progress01) : smootherstep(progress01);
  const rawVal = lerp(counter.from, counter.to, p);
  const intVal = Math.round(rawVal);
  const frac = Math.abs(rawVal - intVal);
  // Subtle crisp C∞ tick pop whenever the counter clicks over to a new integer
  const tickPop = counter.from !== counter.to ? Math.pow(Math.max(0, 1 - frac * 5.0), 2) * 0.065 : 0;

  ctx.save();
  const label = String(counter.label || "AGE").toUpperCase();
  const tracked = label.split("").join(" ");

  // Subtle translucent frosted glass backdrop card behind metric for guaranteed contrast on bright or dark tiles
  ctx.font = `700 24px ${FONT_BODY}`;
  const labelW = ctx.measureText(tracked).width;
  ctx.font = `700 94px ${FONT_CONDENSED}`;
  const numW = Math.max(122, ctx.measureText(String(intVal)).width);
  const cardX = x - 22;
  const cardY = labelY - 38;
  const cardW = Math.max(numW, labelW) + 52;
  const cardH = numY - labelY + 60;
  const bgG = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  bgG.addColorStop(0, "rgba(10, 14, 24, 0.56)");
  bgG.addColorStop(1, "rgba(6, 9, 16, 0.42)");
  traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 18);
  ctx.fillStyle = bgG;
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 185, 84, 0.28)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Golden micro-accent top rule
  ctx.fillStyle = "rgba(232, 185, 84, 0.78)";
  traceRoundedRect(ctx, x, labelY - 29, 44, 3.2, 2);
  ctx.fill();

  // Tracked amber-gold uppercase label above integer
  ctx.font = `700 24px ${FONT_BODY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(8, 10, 16, 0.92)";
  ctx.lineWidth = 6;
  ctx.strokeText(tracked, x + 2, labelY);
  ctx.fillStyle = "#E8B954";
  ctx.fillText(tracked, x + 2, labelY);

  // Large bold condensed white outlined integer (exact step_36_shot_1 / shot_3!)
  ctx.save();
  ctx.translate(x, numY);
  ctx.scale(1 + tickPop, 1 + tickPop);
  ctx.font = `700 94px ${FONT_CONDENSED}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  // Crisp drop shadow offset
  ctx.fillStyle = "rgba(5, 7, 12, 0.65)";
  ctx.fillText(String(intVal), 5, 6);
  // Heavy crisp ink outline
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 10;
  ctx.strokeText(String(intVal), 0, 0);
  // Subtle warm-ivory vertical sheen fill
  const numFill = ctx.createLinearGradient(0, -76, 0, 4);
  numFill.addColorStop(0, "#FFFFFF");
  numFill.addColorStop(0.75, "#F8FAFC");
  numFill.addColorStop(1, "#F5E4B8");
  ctx.fillStyle = numFill;
  ctx.fillText(String(intVal), 0, 0);
  ctx.restore();

  ctx.restore();
}

function drawNotificationCard(
  ctx: any,
  card: { app: string; text: string },
  beatLocalSec: number,
  beatDurationSec: number,
): void {
  // Strictly inside TikTok safe zone: x = 140..840 (w = 700), y = 520..614 (h = 94)
  const enterU = clamp01(beatLocalSec / 0.44);
  const exitRemaining = beatDurationSec - beatLocalSec;
  const exitU = exitRemaining < 0.28 ? clamp01(exitRemaining / 0.28) : 1;
  const alpha = smootherstep(enterU) * smootherstep(exitU);
  if (alpha < 0.02) return;

  const slideY = (1 - easeOutBack(enterU)) * -44 + (1 - smootherstep(exitU)) * -22;
  const x = 140;
  const y = 520 + slideY;
  const w = 700;
  const h = 94;
  const r = 22;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Soft elevation shadow
  traceRoundedRect(ctx, x, y + 8, w, h, r);
  ctx.fillStyle = "rgba(4, 6, 12, 0.50)";
  ctx.fill();

  // Frosted dark-mode iOS card surface
  const cardGrad = ctx.createLinearGradient(x, y, x, y + h);
  cardGrad.addColorStop(0, "rgba(22, 28, 42, 0.93)");
  cardGrad.addColorStop(1, "rgba(13, 17, 26, 0.91)");
  traceRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = cardGrad;
  ctx.fill();

  // Subtle C∞ diagonal specular glass sheen sweep clipped cleanly to card bounds
  const sheenPhase = clamp01((beatLocalSec - 0.35) / Math.max(1.2, beatDurationSec - 0.6));
  const sheenEnv = Math.sin(sheenPhase * Math.PI);
  if (sheenEnv > 0.02) {
    ctx.save();
    traceRoundedRect(ctx, x, y, w, h, r);
    ctx.clip();
    const sheenX = x - 120 + sheenPhase * (w + 240);
    const sg = ctx.createLinearGradient(sheenX - 85, y, sheenX + 85, y + h);
    sg.addColorStop(0, "rgba(255, 250, 232, 0)");
    sg.addColorStop(0.5, `rgba(255, 248, 224, ${(0.11 * sheenEnv * sheenEnv).toFixed(3)})`);
    sg.addColorStop(1, "rgba(255, 250, 232, 0)");
    ctx.fillStyle = sg;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Crisp frosted glass border & warm gold top highlight hairline
  traceRoundedRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = "rgba(244, 200, 98, 0.26)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 246, 214, 0.26)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + r, y + 1);
  ctx.lineTo(x + w - r, y + 1);
  ctx.stroke();

  // Left dark-emerald app icon badge with golden crescent
  const iconX = x + 18;
  const iconY = y + 21;
  const iconSize = 52;
  traceRoundedRect(ctx, iconX, iconY, iconSize, iconSize, 13);
  ctx.fillStyle = "#12382B";
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 200, 98, 0.48)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  drawCrescentMoon(
    ctx,
    iconX + iconSize * 0.48,
    iconY + iconSize * 0.5,
    13,
    "#F5CB69",
    "#12382B",
    0,
  );

  // Uppercase tracked app label
  const appLabel = String(card.app || "REMINDER").toUpperCase().slice(0, 26);
  const textX = iconX + iconSize + 18;
  ctx.font = `700 17px ${FONT_BODY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#E8BF63";
  ctx.fillText(appLabel, textX, y + 32, 420);

  // Subtle timestamp on right edge of card
  ctx.font = `600 16px ${FONT_BODY}`;
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(215, 224, 240, 0.54)";
  ctx.fillText("СЕГА", x + w - 22, y + 32);

  // Concise reminder text (auto-clamped cleanly to safe card interior)
  const bodyText = String(card.text || "").trim();
  ctx.font = `700 24px ${FONT_DISPLAY}`;
  ctx.textAlign = "left";
  ctx.fillStyle = "#F5F7FA";
  ctx.fillText(bodyText, textX, y + 65, w - (textX - x) - 24);

  ctx.restore();
}

function drawDiegeticArabicFloatOverlay(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  progress01: number,
  hasBespokePlate = false,
): void {
  // Procedural sabr_void_stage already draws its signature floating Arabic inside world space
  if (!hasBespokePlate && beat.worldId === "sabr_void_stage") return;
  if (!beat.arabicFloat || !beat.arabicFloat.trim()) return;

  // Smooth C2 fade-in AND fade-out at beat exit (0% 1-frame pop on cuts!)
  const fadeIn = smootherstep(clamp01(progress01 * 4.2));
  const fadeOut = smootherstep(clamp01((1 - progress01) * 7.0));
  const env = fadeIn * fadeOut;
  if (env < 0.015) return;

  const hasNotifCard = Boolean(beat.notificationCard && beat.notificationCard.text);
  const baseY = hasNotifCard
    ? 685
    : beat.worldId === "sabr_scales_crossroads"
      ? 575
      : 655;
  const y = clamp(baseY + Math.sin(tSec * 1.25) * 8, SAFE_TOP + 60, SAFE_BOTTOM - 60);
  const x = clamp(480, SAFE_LEFT + 80, SAFE_RIGHT - 80);

  ctx.save();
  // Soft warm volumetric halo behind Arabic dhikr calligraphy for luxury readability
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(x, y);
  ctx.scale(1.0, 0.34);
  const haloR = 230;
  const hg = ctx.createRadialGradient(0, 0, 12, 0, 0, haloR);
  hg.addColorStop(0, `rgba(246, 213, 126, ${(0.22 * env).toFixed(3)})`);
  hg.addColorStop(0.55, `rgba(218, 165, 52, ${(0.08 * env).toFixed(3)})`);
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.globalAlpha = 0.94 * env;
  ctx.font = `700 40px ${FONT_ARABIC}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "rgba(6, 9, 14, 0.86)";
  ctx.lineWidth = 6.5;
  ctx.strokeText(beat.arabicFloat.trim(), x, y, SAFE_RIGHT - SAFE_LEFT - 40);
  ctx.fillStyle = "#F6D57E";
  ctx.fillText(beat.arabicFloat.trim(), x, y, SAFE_RIGHT - SAFE_LEFT - 40);
  ctx.restore();
}

function drawScreenOverlays(
  ctx: any,
  beat: Sabr2DBeatPlan,
  tSec: number,
  beatLocalSec: number,
  beatDur: number,
  progress01: number,
  hasBespokePlate = false,
  isLiveCodedScene = false,
  overlayFade01 = 1,
): void {
  // 1. Subtle dark top readability gradient (y = 0..470 on bespoke plates/live scenes, y = 0..460 on procedural)
  drawTopReadabilityGradient(ctx, beat.worldId, hasBespokePlate || isLiveCodedScene);

  // Bespoke live speech-driven 60fps scenes are self-contained graphic-novel art — keep them
  // 100% free of fallback notification cards, AGE counters, or floating Arabic badges that clash with art.
  if (isLiveCodedScene) return;
  const overlayFade = clamp01(overlayFade01);
  if (overlayFade <= 0.01) return;
  ctx.save();
  if (overlayFade < 0.999) ctx.globalAlpha *= overlayFade;

  // 2. Floating Arabic calligraphy on bespoke plates & non-void procedural worlds when requested
  drawDiegeticArabicFloatOverlay(ctx, beat, tSec, progress01, hasBespokePlate);

  // 3. Diegetic AGE / metric counter HUD (strictly inside safe zone x=100..860, y=265..1500)
  if (beat.counterHud) {
    drawCounterHud(
      ctx,
      beat.counterHud,
      progress01,
      beat.cameraMove === "clock_punch_zoom",
    );
  }

  // 4. Clean dark-mode iOS-style frosted notification card (x=140..840, y=520..614)
  if (beat.notificationCard && beat.notificationCard.text) {
    drawNotificationCard(ctx, beat.notificationCard, beatLocalSec, beatDur);
  }
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════════
// BEAT LOOKUP & PUBLIC ENTRY POINT
// ═══════════════════════════════════════════════════════════════════════════════

function createFallbackBeat(totalDurationSec: number): Sabr2DBeatPlan {
  return {
    beatIndex: 0,
    startSec: 0,
    endSec: Math.max(1, totalDurationSec || 10),
    spokenText: "",
    worldId: "sabr_void_stage",
    renderStyle: "void_glow",
    action: "symbolic_only",
    prop: "none",
    kufiColor: "none",
    cameraMove: "steady_contemplate",
    transition: "cut",
    weather: "glow_motes",
  };
}

function resolveBeatAtTime(
  plan: Sabr2DStoryPlan,
  tSec: number,
): { beat: Sabr2DBeatPlan; beatIndex: number; prevBeat: Sabr2DBeatPlan | null } {
  const beats = plan?.beats;
  if (!beats || beats.length === 0) {
    return { beat: createFallbackBeat(plan?.totalDurationSec || 10), beatIndex: 0, prevBeat: null };
  }

  const t = Math.max(0, tSec);
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (t >= b.startSec && t < b.endSec) {
      return { beat: b, beatIndex: i, prevBeat: i > 0 ? beats[i - 1] : null };
    }
  }

  if (t < beats[0].startSec) {
    return { beat: beats[0], beatIndex: 0, prevBeat: null };
  }

  // Check if t fell in a tiny floating-point gap between beats
  for (let i = 0; i < beats.length - 1; i++) {
    if (t >= beats[i].endSec && t < beats[i + 1].startSec) {
      return { beat: beats[i], beatIndex: i, prevBeat: i > 0 ? beats[i - 1] : null };
    }
  }

  const lastIdx = beats.length - 1;
  return {
    beat: beats[lastIdx],
    beatIndex: lastIdx,
    prevBeat: lastIdx > 0 ? beats[lastIdx - 1] : null,
  };
}

export function renderSabr2DWorldFrame(
  ctx: any,
  plan: Sabr2DStoryPlan,
  tSec: number,
  voiceEnergy: number,
  createOffscreenCanvas?: (w: number, h: number) => any,
  decodedPlates?: Map<number, any>,
  compiledLiveScenes?: Map<number, CompiledSabrLiveBeatFn>,
  wordPulse01 = 0,
): { beat: Sabr2DBeatPlan; beatIndex: number; progress01: number } {
  const safeT = Number.isFinite(tSec) ? Math.max(0, tSec) : 0;
  const safeVoice = Number.isFinite(voiceEnergy) ? clamp01(voiceEnergy) : 0;
  const safePulse = Number.isFinite(wordPulse01) ? clamp01(wordPulse01) : 0;

  const { beat, beatIndex, prevBeat } = resolveBeatAtTime(plan, safeT);
  const beatDur = Math.max(0.05, beat.endSec - beat.startSec);
  const beatLocalSec = Math.max(0, safeT - beat.startSec);
  const progress01 = clamp01(beatLocalSec / beatDur);

  const transitionSec = resolveTransitionDurationSec(beat.transition, beatDur);
  const inTransition =
    Boolean(prevBeat) &&
    beatIndex > 0 &&
    beat.transition !== "cut" &&
    beatLocalSec < transitionSec;

  if (!inTransition || !prevBeat) {
    const { usedPlate, usedLive } = renderBeatToContext(
      ctx,
      beat,
      safeT,
      progress01,
      safeVoice,
      decodedPlates,
      compiledLiveScenes,
      safePulse,
    );
    drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive);
    return { beat, beatIndex, progress01 };
  }

  const u = clamp01(beatLocalSec / transitionSec);
  const overlayInFade = smootherstep(clamp01((u - 0.15) / 0.75));
  const prevEndT = Math.max(prevBeat.startSec, prevBeat.endSec - 0.002);

  if (beat.transition === "dip_black") {
    const dipAlpha = u < 0.5 ? easeInOutCubic(u * 2) : easeInOutCubic((1 - u) * 2);
    if (u < 0.5) {
      const { usedPlate: usedPrevPlate, usedLive: usedPrevLive } = renderBeatToContext(
        ctx,
        prevBeat,
        prevEndT,
        1,
        safeVoice * 0.5,
        decodedPlates,
        compiledLiveScenes,
        safePulse * 0.3,
      );
      drawScreenOverlays(
        ctx,
        prevBeat,
        prevEndT,
        Math.max(0, prevEndT - prevBeat.startSec),
        Math.max(0.05, prevBeat.endSec - prevBeat.startSec),
        1,
        usedPrevPlate,
        usedPrevLive,
      );
    } else {
      const { usedPlate, usedLive } = renderBeatToContext(
        ctx,
        beat,
        safeT,
        progress01,
        safeVoice,
        decodedPlates,
        compiledLiveScenes,
        safePulse,
      );
      drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive);
    }
    // Velvet radial cinema iris dip closing seamlessly to 100% black at u=0.5 (0% midpoint pop!)
    ctx.save();
    const centerA = Math.min(1, dipAlpha * dipAlpha * 0.16 + dipAlpha * 0.86);
    const edgeA = Math.min(1, dipAlpha * 1.16);
    const irisGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, H * 0.62);
    irisGrad.addColorStop(0, `rgba(4, 6, 11, ${centerA.toFixed(3)})`);
    irisGrad.addColorStop(1, `rgba(3, 5, 10, ${edgeA.toFixed(3)})`);
    ctx.fillStyle = irisGrad;
    ctx.fillRect(0, 0, W, H);
    // Whisper-subtle golden optical iris rim sheen during open/close wings (strictly 0 at u=0, u=0.5, u=1)
    const rimEnv = Math.sin(clamp01(u * 2) * Math.PI) * (u < 0.5 ? 1 : 0) + Math.sin(clamp01((u - 0.5) * 2) * Math.PI) * (u >= 0.5 ? 1 : 0);
    if (rimEnv > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const rimR = lerp(H * 0.58, 120, dipAlpha);
      const rg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.max(24, rimR - 140), W * 0.5, H * 0.5, rimR + 120);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, `rgba(246, 206, 118, ${(rimEnv * 0.075).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    return { beat, beatIndex, progress01 };
  }

  if (beat.transition === "dissolve") {
    const off = getReusableOffscreen(createOffscreenCanvas);
    const swell = cycleBell(u);
    if (off) {
      renderBeatToContext(
        ctx,
        prevBeat,
        prevEndT,
        1,
        safeVoice * 0.5,
        decodedPlates,
        compiledLiveScenes,
        safePulse * 0.3,
      );
      off.ctx.clearRect(0, 0, W, H);
      const { usedPlate, usedLive } = renderBeatToContext(
        off.ctx,
        beat,
        safeT,
        progress01,
        safeVoice,
        decodedPlates,
        compiledLiveScenes,
        safePulse,
      );
      ctx.save();
      ctx.globalAlpha = easeInOutCubic(u);
      ctx.drawImage(off.canvas, 0, 0);
      ctx.restore();

      // Whisper-subtle warm golden anamorphic bloom swell peaking at mid-dissolve (C∞ zero-slope entry/exit)
      if (swell > 0.004) {
        ctx.save();
        const bloom = ctx.createRadialGradient(W * 0.5, H * 0.52, 60, W * 0.5, H * 0.52, 760);
        bloom.addColorStop(0, `rgba(255, 224, 152, ${(swell * 0.11).toFixed(3)})`);
        bloom.addColorStop(1, "rgba(255, 224, 152, 0)");
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive, overlayInFade);
    } else {
      const { usedPlate, usedLive } = renderBeatToContext(
        ctx,
        beat,
        safeT,
        progress01,
        safeVoice,
        decodedPlates,
        compiledLiveScenes,
        safePulse,
      );
      drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive);
      ctx.save();
      ctx.fillStyle = `rgba(6, 8, 13, ${((1 - easeOutCubic(u)) * 0.65).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return { beat, beatIndex, progress01 };
  }

  if (beat.transition === "whip_slide") {
    const e = easeInOutQuart(u);
    const speedPeak = cycleBell(u);
    const off = getReusableOffscreen(createOffscreenCanvas);
    let usedPlate = false;
    let usedLive = false;
    if (off) {
      off.ctx.clearRect(0, 0, W, H);
      ({ usedPlate, usedLive } = renderBeatToContext(
        off.ctx,
        beat,
        safeT,
        progress01,
        safeVoice,
        decodedPlates,
        compiledLiveScenes,
        safePulse,
      ));

      // Render previous beat sliding out left
      ctx.save();
      ctx.translate(-e * W, 0);
      renderBeatToContext(
        ctx,
        prevBeat,
        prevEndT,
        1,
        safeVoice * 0.5,
        decodedPlates,
        compiledLiveScenes,
        safePulse * 0.3,
      );
      ctx.restore();

      // Composite incoming beat sliding in from right with subtle 2.5D scale settle
      const inScale = lerp(1.032, 1.0, e);
      ctx.save();
      ctx.translate((1 - e) * W + W * 0.5, H * 0.5);
      ctx.scale(inScale, inScale);
      ctx.drawImage(off.canvas, -W * 0.5, -H * 0.5);
      ctx.restore();
    } else {
      ctx.fillStyle = "#06080D";
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate((1 - e) * 280, 0);
      ({ usedPlate, usedLive } = renderBeatToContext(
        ctx,
        beat,
        safeT,
        progress01,
        safeVoice,
        decodedPlates,
        compiledLiveScenes,
        safePulse,
      ));
      ctx.restore();
    }

    drawHorizontalWhipStreaks(ctx, speedPeak * 0.62, speedPeak * 60);
    drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive, overlayInFade);
    return { beat, beatIndex, progress01 };
  }

  if (isExtendedCinemaTransition(beat.transition)) {
    const off = getReusableOffscreen(createOffscreenCanvas);
    let usedPlate = false;
    let usedLive = false;
    if (off) {
      off.ctx.clearRect(0, 0, W, H);
      ({ usedPlate, usedLive } = renderBeatToContext(
        off.ctx,
        beat,
        safeT,
        progress01,
        safeVoice,
        decodedPlates,
        compiledLiveScenes,
        safePulse,
      ));
    }
    const accentColor = beat.lightingMood
      ? LIGHTING_MOOD_GRADES[beat.lightingMood]?.accentGlow
      : "#F3D179";
    compositeExtendedCinemaTransition({
      ctx,
      W,
      H,
      transition: beat.transition,
      u,
      accentColor,
      nextCanvas: off?.canvas,
      drawPrev: () => {
        renderBeatToContext(
          ctx,
          prevBeat,
          prevEndT,
          1,
          safeVoice * 0.5,
          decodedPlates,
          compiledLiveScenes,
          safePulse * 0.3,
        );
      },
      drawNextDirect: () => {
        ({ usedPlate, usedLive } = renderBeatToContext(
          ctx,
          beat,
          safeT,
          progress01,
          safeVoice,
          decodedPlates,
          compiledLiveScenes,
          safePulse,
        ));
      },
    });
    drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive, overlayInFade);
    return { beat, beatIndex, progress01 };
  }

  // Defensive fallback
  const { usedPlate, usedLive } = renderBeatToContext(
    ctx,
    beat,
    safeT,
    progress01,
    safeVoice,
    decodedPlates,
    compiledLiveScenes,
    safePulse,
  );
  drawScreenOverlays(ctx, beat, safeT, beatLocalSec, beatDur, progress01, usedPlate, usedLive);
  return { beat, beatIndex, progress01 };
}
