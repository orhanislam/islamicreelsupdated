import * as culori from "culori";
import type { TikTokCinemaBeat, TikTokCinemaSceneId } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 9.0 — CINEMATIC SHOT TRANSITIONS
 *
 * Replaces uniform 0.45s cross-dissolves with scene-aware transitions:
 *   - light_wipe: directional golden light veil sweeping from previous to next shot
 *   - light_match_cut: celestial/lantern light orb glides smoothly across the cut
 *   - dip_to_black: moody cinema dip across dramatic tonal contrasts
 *   - push_pan: smooth lateral push between worlds of the same visual family
 *   - crossfade: gentle fallback dissolve
 */

const W = 1080;
const H = 1920;

export type NoorTransitionKind =
  | "light_wipe"
  | "light_match_cut"
  | "dip_to_black"
  | "push_pan"
  | "crossfade"
  | "mihrab_arch_iris"
  | "golden_veil_dissolve"
  | "crescent_moon_iris"
  | "andalusian_arch_curtain"
  | "star_girih_iris"
  | "dawn_horizon_curtain"
  | "qandil_halo_dissolve"
  | "calligraphy_sweep_reveal"
  | "mashrabiya_light_veil_reveal"
  | "astrolabe_arc_iris_dissolve"
  | "mashrabiya_star_bloom"
  | "sanctuary_gate_part"
  | "zellige_diamond_veil_bloom"
  | "minaret_dawn_curtain_part"
  | "muqarnas_lantern_iris"
  | "silk_dawn_ribbon_wipe"
  | "mihrab_colonnade_veil_part"
  | "celestial_astrolabe_bloom_iris"
  | "zellige_star_veil_reveal"
  | "crescent_dawn_sweep_dissolve"
  | "arabesque_star_iris_bloom"
  | "qalam_calligraphy_gold_sweep"
  | "pool_lantern_ripple_reveal"
  | "brass_dividers_arch_iris"
  | "muqarnas_vault_bloom_reveal"
  | "shadirvan_dawn_wave_dissolve"
  | "zamzam_caustic_ripple_bloom"
  | "minbar_cedar_arch_part"
  | "muqarnas_arch_bloom_reveal"
  | "clepsydra_ripple_veil_dissolve"
  | "mashrabiya_prism_curtain_reveal"
  | "kufic_scroll_unfurl_dissolve"
  | "candelabra_amber_veil_bloom"
  | "aqueduct_prism_ribbon_dissolve"
  | "starlight_muqarnas_halo_bloom"
  | "oasis_mirror_ripple_curtain"
  | "qandil_filigree_rosette_bloom"
  | "muqarnas_twin_dome_curtain"
  | "zellige_lantern_prism_bloom"
  | "mihrab_tri_arch_gold_curtain"
  | "astrolabe_star_wheel_iris"
  | "caravanserai_arch_ribbon_dissolve"
  | "astrolabe_compass_star_bloom"
  | "hearth_brazier_arch_curtain"
  | "rosette_girih_star_bloom"
  | "qandil_cobalt_arch_curtain"
  | "chandelier_star_halo_bloom"
  | "qibla_plumb_arch_curtain"
  | "sabil_fountain_prism_bloom"
  | "kufic_vellum_arch_curtain"
  | "cypress_arch_dawn_prism"
  | "dallah_amber_rosette_bloom"
  | "olive_bough_sunbeam_prism"
  | "mabkhara_filigree_halo_bloom"
  | "mother_of_pearl_rosette_bloom"
  | "blossom_courtyard_arch_curtain"
  | "fanous_filigree_octagram_bloom"
  | "myrtle_arch_fountain_curtain"
  | "damascus_turquoise_rosette_bloom"
  | "samovar_amber_arch_curtain"
  | "barley_hearth_warm_prism"
  | "qibla_star_compass_bloom"
  | "damascus_fanous_rosette_bloom"
  | "sundial_meridian_arch_curtain"
  | "mint_tea_amber_prism"
  | "kufic_scriptorium_gold_iris"
  | "turquoise_fanous_star_prism"
  | "clepsydra_sand_gold_iris"
  | "emerald_qandil_halo_bloom"
  | "cedar_mihrab_arch_curtain"
  | "shamsa_gold_rosette_bloom"
  | "mishkat_amber_dome_curtain"
  | "sapphire_qandil_star_prism"
  | "orrery_meridian_gold_iris"
  | "jade_mishkat_emerald_prism"
  | "lapis_folio_gold_curtain"
  | "samarkand_lapis_star_bloom"
  | "qayrawan_mihrab_amber_curtain"
  | "emerald_fanous_prism_bloom"
  | "qibla_armillary_meridian_sweep"
  | "cordoba_crescent_qandil_bloom"
  | "cordoba_marquetry_arch_curtain"
  | "bukhara_turquoise_star_prism"
  | "cordoba_amber_colonnade_curtain"
  | "cordoba_alabaster_prism_reveal"
  | "marquetry_gold_arch_curtain"
  | "qarawiyyin_bronze_fanous_bloom"
  | "fez_zellige_courtyard_curtain"
  | "alhambra_pierced_amber_bloom"
  | "granada_courtyard_arch_curtain"
  | "fez_emerald_octagram_portal"
  | "qayrawan_arch_lantern_curtain"
  | "alhambra_cobalt_qandil_bloom"
  | "isfahan_turquoise_vault_curtain"
  | "sultan_hassan_amber_qandil_bloom"
  | "samarkand_lapis_muqarnas_curtain"
  | "qayrawan_chandelier_amber_bloom"
  | "samarkand_observatory_arch_curtain"
  | "qayrawan_amber_qandil_bloom"
  | "bukhara_turquoise_arch_curtain"
  | "medina_qandil_golden_bloom"
  | "konya_seljuk_vault_curtain"
  | "iznik_cobalt_qandil_bloom"
  | "damascus_pearl_muqarnas_curtain"
  | "cordoba_mezquita_bronze_bloom"
  | "damascus_emerald_mihrab_curtain"
  | "alquds_olive_qandil_bloom"
  | "maragheh_meridian_curtain"
  | "tlemcen_turquoise_qandil_bloom"
  | "toledo_celestial_arch_curtain"
  | "edirne_tulip_qandil_bloom"
  | "palermo_meridian_arch_curtain"
  | "tlemcen_amber_qandil_bloom"
  | "fustat_astrolabe_meridian_curtain"
  | "marrakech_koutoubia_lantern_bloom"
  | "merv_armillary_celestial_curtain"
  | "tabriz_cobalt_qandil_bloom"
  | "merv_sanjar_dome_arch_curtain"
  | "yazd_turquoise_qandil_bloom"
  | "merv_seljuk_meridian_curtain"
  | "multan_cobalt_qandil_bloom"
  | "khiva_turquoise_arch_curtain"
  | "seville_amber_qandil_bloom"
  | "khiva_turquoise_meridian_curtain"
  | "zanzibar_coral_qandil_bloom"
  | "sivas_turquoise_muqarnas_curtain"
  | "sivas_turquoise_qandil_bloom"
  | "ghardaia_oasis_arch_curtain"
  | "kilwa_coral_qandil_bloom"
  | "balkh_lapis_muqarnas_curtain"
  | "tunis_zaytuna_qandil_bloom"
  | "qazvin_cobalt_muqarnas_curtain"
  | "meknes_emerald_qandil_bloom"
  | "kano_sahel_arch_curtain"
  | "nablus_olive_qandil_bloom"
  | "shibam_lime_arch_curtain"
  | "tetouan_turquoise_qandil_bloom"
  | "sohar_maritime_arch_curtain"
  | "sfax_aghlabid_qandil_bloom"
  | "prizren_filigree_arch_curtain"
  | "sheki_prism_qandil_bloom"
  | "derbent_limestone_arch_curtain"
  | "thatta_cobalt_qandil_bloom"
  | "berat_limestone_arch_curtain"
  | "bijapur_emerald_qandil_bloom"
  | "travnik_walnut_arch_curtain"
  | "golconda_emerald_qandil_bloom"
  | "kazan_limestone_arch_curtain"
  | "mombasa_coral_qandil_bloom"
  | "shumen_tombul_arch_curtain"
  | "taza_bronze_chandelier_bloom"
  | "gaziantep_copper_arch_curtain"
  | "essaouira_sapphire_qandil_bloom"
  | "safranbolu_saffron_arch_curtain"
  | "malacca_jade_qandil_bloom"
  | "rabat_hassan_arch_curtain"
  | "ahmadabad_jali_chandelier_bloom"
  | "ohrid_saffron_arch_curtain"
  | "turpan_ochre_qandil_bloom"
  | "skopje_mustafa_arch_curtain"
  | "aceh_emerald_qandil_bloom"
  | "chefchaouen_indigo_arch_curtain"
  | "kutahya_cobalt_chandelier_bloom"
  | "shkodra_stone_arch_curtain"
  | "jaunpur_atala_qandil_bloom"
  | "bitola_ishak_arch_curtain"
  | "tripoli_emerald_qandil_bloom"
  | "oualata_sahara_arch_curtain"
  | "xian_celadon_chandelier_bloom"
  | "vidin_danube_arch_curtain"
  | "mahdia_sapphire_qandil_bloom"
  | "semnan_jameh_arch_curtain"
  | "mandu_sandstone_qandil_bloom"
  | "tetovo_painted_arch_curtain"
  | "taroudant_ochre_qandil_bloom"
  | "termez_hadith_arch_curtain"
  | "gulbarga_sanctuary_qandil_bloom"
  | "samokov_bayrakli_arch_curtain"
  | "tozeur_ochre_qandil_bloom"
  | "osh_fergana_arch_curtain"
  | "hebron_cobalt_qandil_bloom"
  | "kardzhali_rhodope_arch_curtain"
  | "alanya_terracotta_qandil_bloom"
  | "haskovo_eski_arch_curtain"
  | "hyderabad_charminar_qandil_bloom"
  | "sliven_balkan_arch_curtain"
  | "elbasan_walnut_qandil_bloom"
  | "stara_zagora_eski_arch_curtain";

/**
 * Resolves silky 28-162 frame (@60fps) adaptive transition duration for Noor Cinema shots,
 * clamped safely so short beats retain >= 72% clean unobstructed visual hold.
 */
export function resolveNoorTransitionDurationSec(
  kind: NoorTransitionKind,
  shotDurSec: number,
): number {
  const safeDur = Math.max(0.5, Number.isFinite(shotDurSec) ? shotDurSec : 2.8);
  let base = 0.48; // 29 intermediate frames @ 60fps
  if (
    kind === "elbasan_walnut_qandil_bloom" ||
    kind === "stara_zagora_eski_arch_curtain"
  ) {
    base = 2.700; // 162 intermediate frames @ 60fps for Pass 98 Elbasan walnut qandil bloom & Stara Zagora Eski arch curtain
  } else if (
    kind === "hyderabad_charminar_qandil_bloom" ||
    kind === "sliven_balkan_arch_curtain"
  ) {
    base = 2.667; // 160 intermediate frames @ 60fps for Pass 97 Hyderabad Charminar qandil bloom & Sliven Balkan arch curtain
  } else if (
    kind === "alanya_terracotta_qandil_bloom" ||
    kind === "haskovo_eski_arch_curtain"
  ) {
    base = 2.633; // 158 intermediate frames @ 60fps for Pass 96 Alanya terracotta qandil bloom & Haskovo Eski arch curtain
  } else if (
    kind === "hebron_cobalt_qandil_bloom" ||
    kind === "kardzhali_rhodope_arch_curtain"
  ) {
    base = 2.600; // 156 intermediate frames @ 60fps for Pass 95 Hebron cobalt qandil bloom & Kardzhali Rhodope arch curtain
  } else if (
    kind === "tozeur_ochre_qandil_bloom" ||
    kind === "osh_fergana_arch_curtain"
  ) {
    base = 2.567; // 154 intermediate frames @ 60fps for Pass 94 Tozeur ochre qandil bloom & Osh Fergana arch curtain
  } else if (
    kind === "gulbarga_sanctuary_qandil_bloom" ||
    kind === "samokov_bayrakli_arch_curtain"
  ) {
    base = 2.533; // 152 intermediate frames @ 60fps for Pass 93 Gulbarga sanctuary qandil bloom & Samokov Bayrakli arch curtain
  } else if (
    kind === "taroudant_ochre_qandil_bloom" ||
    kind === "termez_hadith_arch_curtain"
  ) {
    base = 2.500; // 150 intermediate frames @ 60fps for Pass 92 Taroudant ochre qandil bloom & Termez Hadith arch curtain
  } else if (
    kind === "mandu_sandstone_qandil_bloom" ||
    kind === "tetovo_painted_arch_curtain"
  ) {
    base = 2.467; // 148 intermediate frames @ 60fps for Pass 91 Mandu sandstone qandil bloom & Tetovo painted arch curtain
  } else if (
    kind === "mahdia_sapphire_qandil_bloom" ||
    kind === "semnan_jameh_arch_curtain"
  ) {
    base = 2.433; // 146 intermediate frames @ 60fps for Pass 90 Mahdia sapphire qandil bloom & Semnan Jameh arch curtain
  } else if (
    kind === "xian_celadon_chandelier_bloom" ||
    kind === "vidin_danube_arch_curtain"
  ) {
    base = 2.400; // 144 intermediate frames @ 60fps for Pass 89 Xi'an celadon chandelier bloom & Vidin Danube arch curtain
  } else if (
    kind === "tripoli_emerald_qandil_bloom" ||
    kind === "oualata_sahara_arch_curtain"
  ) {
    base = 2.367; // 142 intermediate frames @ 60fps for Pass 88 Tripoli emerald qandil bloom & Oualata Sahara arch curtain
  } else if (
    kind === "jaunpur_atala_qandil_bloom" ||
    kind === "bitola_ishak_arch_curtain"
  ) {
    base = 2.333; // 140 intermediate frames @ 60fps for Pass 87 Jaunpur Atala qandil bloom & Bitola Ishak Celebi arch curtain
  } else if (
    kind === "kutahya_cobalt_chandelier_bloom" ||
    kind === "shkodra_stone_arch_curtain"
  ) {
    base = 2.300; // 138 intermediate frames @ 60fps for Pass 86 Kutahya cobalt chandelier bloom & Shkodra stone arch curtain
  } else if (
    kind === "aceh_emerald_qandil_bloom" ||
    kind === "chefchaouen_indigo_arch_curtain"
  ) {
    base = 2.267; // 136 intermediate frames @ 60fps for Pass 85 Aceh emerald qandil bloom & Chefchaouen indigo arch curtain
  } else if (
    kind === "turpan_ochre_qandil_bloom" ||
    kind === "skopje_mustafa_arch_curtain"
  ) {
    base = 2.233; // 134 intermediate frames @ 60fps for Pass 84 Turpan ochre qandil bloom & Skopje Mustafa Pasha arch curtain
  } else if (
    kind === "ahmadabad_jali_chandelier_bloom" ||
    kind === "ohrid_saffron_arch_curtain"
  ) {
    base = 2.200; // 132 intermediate frames @ 60fps for Pass 83 Ahmadabad jali chandelier bloom & Ohrid saffron arch curtain
  } else if (
    kind === "malacca_jade_qandil_bloom" ||
    kind === "rabat_hassan_arch_curtain"
  ) {
    base = 2.167; // 130 intermediate frames @ 60fps for Pass 82 Malacca jade qandil bloom & Rabat Hassan arch curtain
  } else if (
    kind === "essaouira_sapphire_qandil_bloom" ||
    kind === "safranbolu_saffron_arch_curtain"
  ) {
    base = 2.133; // 128 intermediate frames @ 60fps for Pass 81 Essaouira sapphire qandil bloom & Safranbolu saffron arch curtain
  } else if (
    kind === "taza_bronze_chandelier_bloom" ||
    kind === "gaziantep_copper_arch_curtain"
  ) {
    base = 2.100; // 126 intermediate frames @ 60fps for Pass 80 Taza bronze chandelier bloom & Gaziantep copper arch curtain
  } else if (
    kind === "mombasa_coral_qandil_bloom" ||
    kind === "shumen_tombul_arch_curtain"
  ) {
    base = 2.067; // 124 intermediate frames @ 60fps for Pass 79 Mombasa coral qandil bloom & Shumen Tombul arch curtain
  } else if (
    kind === "golconda_emerald_qandil_bloom" ||
    kind === "kazan_limestone_arch_curtain"
  ) {
    base = 2.033; // 122 intermediate frames @ 60fps for Pass 78 Golconda emerald qandil bloom & Kazan limestone arch curtain
  } else if (
    kind === "bijapur_emerald_qandil_bloom" ||
    kind === "travnik_walnut_arch_curtain"
  ) {
    base = 2.000; // 120 intermediate frames @ 60fps for Pass 77 Bijapur emerald qandil bloom & Travnik walnut arch curtain
  } else if (
    kind === "thatta_cobalt_qandil_bloom" ||
    kind === "berat_limestone_arch_curtain"
  ) {
    base = 1.967; // 118 intermediate frames @ 60fps for Pass 76 Thatta cobalt qandil bloom & Berat limestone arch curtain
  } else if (
    kind === "sheki_prism_qandil_bloom" ||
    kind === "derbent_limestone_arch_curtain"
  ) {
    base = 1.933; // 116 intermediate frames @ 60fps for Pass 75 Sheki prism qandil bloom & Derbent limestone arch curtain
  } else if (
    kind === "sfax_aghlabid_qandil_bloom" ||
    kind === "prizren_filigree_arch_curtain"
  ) {
    base = 1.900; // 114 intermediate frames @ 60fps for Pass 74 Sfax Aghlabid qandil bloom & Prizren filigree arch curtain
  } else if (
    kind === "tetouan_turquoise_qandil_bloom" ||
    kind === "sohar_maritime_arch_curtain"
  ) {
    base = 1.867; // 112 intermediate frames @ 60fps for Pass 73 Tetouan turquoise qandil bloom & Sohar maritime arch curtain
  } else if (
    kind === "nablus_olive_qandil_bloom" ||
    kind === "shibam_lime_arch_curtain"
  ) {
    base = 1.833; // 110 intermediate frames @ 60fps for Pass 72 Nablus olive qandil bloom & Shibam lime arch curtain
  } else if (
    kind === "meknes_emerald_qandil_bloom" ||
    kind === "kano_sahel_arch_curtain"
  ) {
    base = 1.800; // 108 intermediate frames @ 60fps for Pass 71 Meknes emerald qandil bloom & Kano Sahel arch curtain
  } else if (
    kind === "tunis_zaytuna_qandil_bloom" ||
    kind === "qazvin_cobalt_muqarnas_curtain"
  ) {
    base = 1.767; // 106 intermediate frames @ 60fps for Pass 70 Tunis Zaytuna qandil bloom & Qazvin cobalt muqarnas curtain
  } else if (
    kind === "kilwa_coral_qandil_bloom" ||
    kind === "balkh_lapis_muqarnas_curtain"
  ) {
    base = 1.733; // 104 intermediate frames @ 60fps for Pass 69 Kilwa coral qandil bloom & Balkh lapis muqarnas curtain
  } else if (
    kind === "sivas_turquoise_qandil_bloom" ||
    kind === "ghardaia_oasis_arch_curtain"
  ) {
    base = 1.700; // 102 intermediate frames @ 60fps for Pass 68 Sivas turquoise qandil bloom & Ghardaia oasis arch curtain
  } else if (
    kind === "zanzibar_coral_qandil_bloom" ||
    kind === "sivas_turquoise_muqarnas_curtain"
  ) {
    base = 1.667; // 100 intermediate frames @ 60fps for Pass 67 Zanzibar coral qandil bloom & Sivas turquoise muqarnas curtain
  } else if (
    kind === "seville_amber_qandil_bloom" ||
    kind === "khiva_turquoise_meridian_curtain"
  ) {
    base = 1.633; // 98 intermediate frames @ 60fps for Pass 66 Seville amber qandil bloom & Khiva turquoise meridian curtain
  } else if (
    kind === "multan_cobalt_qandil_bloom" ||
    kind === "khiva_turquoise_arch_curtain"
  ) {
    base = 1.600; // 96 intermediate frames @ 60fps for Pass 65 Multan cobalt qandil bloom & Khiva turquoise arch curtain
  } else if (
    kind === "yazd_turquoise_qandil_bloom" ||
    kind === "merv_seljuk_meridian_curtain"
  ) {
    base = 1.567; // 94 intermediate frames @ 60fps for Pass 64 Yazd turquoise qandil bloom & Merv Seljuk meridian curtain
  } else if (
    kind === "marrakech_koutoubia_lantern_bloom" ||
    kind === "merv_armillary_celestial_curtain"
  ) {
    base = 1.500; // 90 intermediate frames @ 60fps for Pass 62 Marrakech Koutoubia lantern bloom & Merv armillary celestial curtain
  } else if (
    kind === "tlemcen_amber_qandil_bloom" ||
    kind === "fustat_astrolabe_meridian_curtain"
  ) {
    base = 1.467; // 88 intermediate frames @ 60fps for Pass 61 Tlemcen amber qandil bloom & Fustat astrolabe meridian curtain
  } else if (
    kind === "tabriz_cobalt_qandil_bloom" ||
    kind === "merv_sanjar_dome_arch_curtain" ||
    kind === "edirne_tulip_qandil_bloom" ||
    kind === "palermo_meridian_arch_curtain"
  ) {
    base = 1.433; // 86 intermediate frames @ 60fps for Pass 60 Edirne Selimiye tulip qandil bloom & Palermo meridian arch curtain
  } else if (
    kind === "tlemcen_turquoise_qandil_bloom" ||
    kind === "toledo_celestial_arch_curtain"
  ) {
    base = 1.400; // 84 intermediate frames @ 60fps for Pass 59 Tlemcen turquoise qandil bloom & Toledo celestial arch curtain
  } else if (
    kind === "alquds_olive_qandil_bloom" ||
    kind === "maragheh_meridian_curtain"
  ) {
    base = 1.367; // 82 intermediate frames @ 60fps for Pass 58 Al-Quds olive qandil bloom & Maragheh meridian curtain
  } else if (
    kind === "cordoba_mezquita_bronze_bloom" ||
    kind === "damascus_emerald_mihrab_curtain"
  ) {
    base = 1.300; // 78 intermediate frames @ 60fps for Pass 57 Cordoba Mezquita bronze bloom & Damascus emerald mihrab curtain
  } else   if (
    kind === "iznik_cobalt_qandil_bloom" ||
    kind === "damascus_pearl_muqarnas_curtain" ||
    kind === "qayrawan_amber_qandil_bloom" ||
    kind === "bukhara_turquoise_arch_curtain" ||
    kind === "medina_qandil_golden_bloom" ||
    kind === "konya_seljuk_vault_curtain"
  ) {
    base = 1.300; // 78 intermediate frames @ 60fps for Pass 54/55 optical transitions
  } else   if (
    kind === "sultan_hassan_amber_qandil_bloom" ||
    kind === "samarkand_lapis_muqarnas_curtain"
  ) {
    base = 1.267; // 76 intermediate frames @ 60fps for Pass 52 Sultan Hassan amber qandil bloom & Samarkand lapis muqarnas curtain
  } else if (
    kind === "qayrawan_chandelier_amber_bloom" ||
    kind === "samarkand_observatory_arch_curtain" ||
    kind === "alhambra_cobalt_qandil_bloom" ||
    kind === "isfahan_turquoise_vault_curtain"
  ) {
    base = 1.233; // 74 intermediate frames @ 60fps for Pass 51 Alhambra cobalt qandil bloom & Isfahan turquoise vault curtain
  } else if (
    kind === "alhambra_pierced_amber_bloom" ||
    kind === "granada_courtyard_arch_curtain" ||
    kind === "fez_emerald_octagram_portal" ||
    kind === "qayrawan_arch_lantern_curtain"
  ) {
    base = 1.200; // 72 intermediate frames @ 60fps for Pass 49 Alhambra pierced amber bloom & Granada courtyard arch curtain
  } else if (
    kind === "cordoba_alabaster_prism_reveal" ||
    kind === "marquetry_gold_arch_curtain" ||
    kind === "qarawiyyin_bronze_fanous_bloom" ||
    kind === "fez_zellige_courtyard_curtain"
  ) {
    base = 1.167; // 70 intermediate frames @ 60fps for Pass 47/48 optical transitions
  } else if (
    kind === "cordoba_crescent_qandil_bloom" ||
    kind === "cordoba_marquetry_arch_curtain"
  ) {
    base = 1.133; // 68 intermediate frames @ 60fps for Pass 45 Cordoba crescent qandil bloom & marquetry arch curtain
  } else if (
    kind === "emerald_fanous_prism_bloom" ||
    kind === "qibla_armillary_meridian_sweep" ||
    kind === "bukhara_turquoise_star_prism" ||
    kind === "cordoba_amber_colonnade_curtain"
  ) {
    base = 1.100; // 66 intermediate frames @ 60fps for Pass 44 emerald fanous prism bloom & Qibla armillary meridian sweep
  } else if (
    kind === "samarkand_lapis_star_bloom" ||
    kind === "qayrawan_mihrab_amber_curtain"
  ) {
    base = 1.067; // 64 intermediate frames @ 60fps for Pass 41 samarkand lapis star bloom & qayrawan mihrab amber curtain
  } else if (
    kind === "jade_mishkat_emerald_prism" ||
    kind === "lapis_folio_gold_curtain"
  ) {
    base = 1.067; // 64 intermediate frames @ 60fps for Pass 42 jade mishkat emerald prism & lapis folio gold curtain
  } else if (
    kind === "shamsa_gold_rosette_bloom" ||
    kind === "mishkat_amber_dome_curtain" ||
    kind === "sapphire_qandil_star_prism" ||
    kind === "orrery_meridian_gold_iris"
  ) {
    base = 1.033; // 62 intermediate frames @ 60fps for Pass 38/40 shamsa gold rosette bloom & mishkat amber dome curtain
  } else if (
    kind === "turquoise_fanous_star_prism" ||
    kind === "clepsydra_sand_gold_iris" ||
    kind === "damascus_turquoise_rosette_bloom" ||
    kind === "samovar_amber_arch_curtain" ||
    kind === "emerald_qandil_halo_bloom" ||
    kind === "cedar_mihrab_arch_curtain"
  ) {
    base = 1.000; // 60 intermediate frames @ 60fps for Pass 35/37/39 optical transitions
  } else   if (
    kind === "damascus_fanous_rosette_bloom" ||
    kind === "sundial_meridian_arch_curtain" ||
    kind === "fanous_filigree_octagram_bloom" ||
    kind === "myrtle_arch_fountain_curtain" ||
    kind === "mint_tea_amber_prism" ||
    kind === "kufic_scriptorium_gold_iris"
  ) {
    base = 0.967; // 58 intermediate frames @ 60fps for Pass 34/35 damascus fanous rosette, sundial meridian arch, fanous filigree octagram & myrtle arch fountain transitions
  } else if (kind === "olive_bough_sunbeam_prism" || kind === "mabkhara_filigree_halo_bloom") {
    base = 0.933; // 56 intermediate frames @ 60fps for Pass 33 olive bough sunbeam prism & mabkhara filigree halo bloom
  } else if (kind === "barley_hearth_warm_prism" || kind === "qibla_star_compass_bloom") {
    base = 0.933; // 56 intermediate frames @ 60fps for Pass 31/32 barley hearth warm prism & qibla star compass bloom
  } else if (
    kind === "mother_of_pearl_rosette_bloom" ||
    kind === "blossom_courtyard_arch_curtain" ||
    kind === "cypress_arch_dawn_prism" ||
    kind === "dallah_amber_rosette_bloom"
  ) {
    base = 0.900; // 54 intermediate frames @ 60fps for Pass 29 cypress arch dawn prism & dallah amber rosette bloom
  } else if (kind === "rosette_girih_star_bloom" || kind === "qandil_cobalt_arch_curtain") {
    base = 0.867; // 52 intermediate frames @ 60fps for Pass 27 rosette girih star bloom & qandil cobalt arch curtain
  } else   if (
    kind === "sabil_fountain_prism_bloom" ||
    kind === "kufic_vellum_arch_curtain" ||
    kind === "chandelier_star_halo_bloom" ||
    kind === "qibla_plumb_arch_curtain"
  ) {
    base = 0.867; // 52 intermediate frames @ 60fps for Pass 26/27 chandelier star halo, qibla plumb arch, sabil fountain prism & kufic vellum arch transitions
  } else if (kind === "astrolabe_compass_star_bloom" || kind === "hearth_brazier_arch_curtain") {
    base = 0.833; // 50 intermediate frames @ 60fps for astrolabe compass star bloom & hearth brazier arch curtain
  } else if (kind === "zellige_lantern_prism_bloom" || kind === "mihrab_tri_arch_gold_curtain") {
    base = 0.833; // 50 intermediate frames @ 60fps for Pass 24 zellige lantern prism bloom & mihrab tri-arch gold curtain
  } else if (kind === "qandil_filigree_rosette_bloom" || kind === "muqarnas_twin_dome_curtain") {
    base = 0.800; // 48 intermediate frames @ 60fps for Pass 23 qandil filigree rosette bloom & muqarnas twin dome curtain
  } else if (
    kind === "astrolabe_star_wheel_iris" ||
    kind === "caravanserai_arch_ribbon_dissolve" ||
    kind === "starlight_muqarnas_halo_bloom" ||
    kind === "oasis_mirror_ripple_curtain"
  ) {
    base = 0.767; // 46 intermediate frames @ 60fps for Pass 22 starlight muqarnas halo bloom & oasis mirror ripple curtain
  } else if (kind === "candelabra_amber_veil_bloom" || kind === "aqueduct_prism_ribbon_dissolve") {
    base = 0.733; // 44 intermediate frames @ 60fps for Pass 18/21 candelabra amber veil & aqueduct prism ribbon dissolves
  } else if (kind === "mashrabiya_prism_curtain_reveal" || kind === "kufic_scroll_unfurl_dissolve") {
    base = 0.74; // 44 intermediate frames @ 60fps for Pass 20 mashrabiya prism curtain & kufic scroll unfurl
  } else if (
    kind === "pool_lantern_ripple_reveal" ||
    kind === "brass_dividers_arch_iris" ||
    kind === "muqarnas_vault_bloom_reveal" ||
    kind === "shadirvan_dawn_wave_dissolve" ||
    kind === "zamzam_caustic_ripple_bloom" ||
    kind === "minbar_cedar_arch_part" ||
    kind === "muqarnas_arch_bloom_reveal" ||
    kind === "clepsydra_ripple_veil_dissolve"
  ) {
    base = 0.70; // 42 intermediate frames @ 60fps for Pass 16 pool lantern ripple & brass dividers arch iris
  } else if (
    kind === "arabesque_star_iris_bloom" ||
    kind === "qalam_calligraphy_gold_sweep" ||
    kind === "zellige_star_veil_reveal" ||
    kind === "crescent_dawn_sweep_dissolve"
  ) {
    base = 0.66; // 40 intermediate frames @ 60fps for Pass 14/15 arabesque star iris, qalam sweep & zellige reveals
  } else if (
    kind === "mihrab_colonnade_veil_part" ||
    kind === "celestial_astrolabe_bloom_iris"
  ) {
    base = 0.63; // 38 intermediate frames @ 60fps for Pass 13 architectural colonnade veil & celestial astrolabe bloom
  } else if (kind === "zellige_diamond_veil_bloom" || kind === "minaret_dawn_curtain_part") {
    base = 0.64; // 38 intermediate frames @ 60fps for Pass 12 zellige diamond & minaret dawn curtain dissolves
  } else if (
    kind === "mashrabiya_light_veil_reveal" ||
    kind === "astrolabe_arc_iris_dissolve" ||
    kind === "mashrabiya_star_bloom" ||
    kind === "sanctuary_gate_part"
  ) {
    base = 0.60; // 36 intermediate frames @ 60fps for Pass 10 mashrabiya light veil & astrolabe iris dissolves
  } else if (
    kind === "qandil_halo_dissolve" ||
    kind === "calligraphy_sweep_reveal" ||
    kind === "muqarnas_lantern_iris" ||
    kind === "silk_dawn_ribbon_wipe"
  ) {
    base = 0.56; // 34 intermediate frames @ 60fps for Pass 9 qandil halo & calligraphy veil sweeps
  } else if (
    kind === "crescent_moon_iris" ||
    kind === "andalusian_arch_curtain" ||
    kind === "star_girih_iris" ||
    kind === "dawn_horizon_curtain"
  ) {
    base = 0.54; // 32 intermediate frames @ 60fps for Pass 8 celestial crescent & arch-curtain reveals
  } else if (kind === "mihrab_arch_iris" || kind === "golden_veil_dissolve") {
    base = 0.52; // 31 intermediate frames @ 60fps for majestic optical arch/veil bloom
  } else if (kind === "light_match_cut") {
    base = 0.50; // 30 intermediate frames @ 60fps for celestial orb bridge
  } else if (kind === "dip_to_black") {
    base = 0.46; // 28 intermediate frames @ 60fps
  }
  return Math.min(base, Math.max(0.22, safeDur * 0.28));
}

const HIGH_INTENSITY_SCENES = new Set<TikTokCinemaSceneId>([
  "scene_epic_halal_battle",
  "scene_raging_fire_warning",
  "scene_shattering_iron_chains",
  "scene_ocean_tempest_ark",
  "safi_warning_steps_beam",
  "safi_cracking_speech_bubble",
  "scene_fortress_shield_citadel",
]);

const SERENE_SCENES = new Set<TikTokCinemaSceneId>([
  "scene_night_masjid_tahajjud",
  "scene_starry_courtyard_dua",
  "scene_serene_lake_reflection",
  "scene_reading_book_sanctuary",
  "scene_warm_home_hearth_mercy",
  "sabr_moonlight_prayer_dua",
  "sabr_tahajjud_wakeup_night",
  "sabr_masjid_brothers_salam",
]);

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hexAlpha(hex: string, alpha: number): string {
  const a = clamp01(alpha);
  try {
    const c = culori.rgb(hex);
    if (!c) return `rgba(245, 199, 107, ${a.toFixed(3)})`;
    const r = Math.round(clamp01(c.r) * 255);
    const g = Math.round(clamp01(c.g) * 255);
    const b = Math.round(clamp01(c.b) * 255);
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  } catch {
    return `rgba(245, 199, 107, ${a.toFixed(3)})`;
  }
}

/**
 * Deterministically picks the best transition between two consecutive shots.
 */
export function pickTransitionKind(
  prevBeat: TikTokCinemaBeat,
  activeBeat: TikTokCinemaBeat,
): NoorTransitionKind {
  const intenseToSerene =
    HIGH_INTENSITY_SCENES.has(prevBeat.sceneId) && SERENE_SCENES.has(activeBeat.sceneId);
  const sereneToIntense =
    SERENE_SCENES.has(prevBeat.sceneId) && HIGH_INTENSITY_SCENES.has(activeBeat.sceneId);
  if (intenseToSerene || sereneToIntense) {
    return "dip_to_black";
  }

  if (
    activeBeat.sceneId === "scene_sanctuary_doors_opening" ||
    activeBeat.sceneId === "scene_night_masjid_tahajjud" ||
    activeBeat.sceneId === "sabr_grand_arch_chandeliers"
  ) {
    const archCycle: readonly NoorTransitionKind[] = [
      "cedar_mihrab_arch_curtain",
      "olive_bough_sunbeam_prism",
      "candelabra_amber_veil_bloom",
      "mashrabiya_prism_curtain_reveal",
      "muqarnas_arch_bloom_reveal",
      "minbar_cedar_arch_part",
      "muqarnas_vault_bloom_reveal",
      "brass_dividers_arch_iris",
      "qandil_halo_dissolve",
      "mihrab_colonnade_veil_part",
      "minaret_dawn_curtain_part",
      "sanctuary_gate_part",
      "muqarnas_lantern_iris",
      "mihrab_arch_iris",
      "andalusian_arch_curtain",
    ];
    return archCycle[activeBeat.shotIndex % archCycle.length];
  }

  if (
    activeBeat.sceneId === "scene_starry_courtyard_dua" ||
    activeBeat.sceneId === "scene_celestial_cosmos_ayat" ||
    activeBeat.sceneId === "sabr_moonlight_prayer_dua"
  ) {
    const starCycle: readonly NoorTransitionKind[] = [
      "iznik_cobalt_qandil_bloom",
      "damascus_pearl_muqarnas_curtain",
      "medina_qandil_golden_bloom",
      "konya_seljuk_vault_curtain",
      "sultan_hassan_amber_qandil_bloom",
      "qayrawan_chandelier_amber_bloom", "qayrawan_amber_qandil_bloom",
      "samarkand_lapis_muqarnas_curtain",
      "samarkand_observatory_arch_curtain",
  "cordoba_mezquita_bronze_bloom",
  "damascus_emerald_mihrab_curtain", "bukhara_turquoise_arch_curtain",
  "alquds_olive_qandil_bloom",
  "maragheh_meridian_curtain",
  "tlemcen_turquoise_qandil_bloom",
  "toledo_celestial_arch_curtain",
  "edirne_tulip_qandil_bloom",
  "palermo_meridian_arch_curtain",
  "tlemcen_amber_qandil_bloom",
  "fustat_astrolabe_meridian_curtain",
  "marrakech_koutoubia_lantern_bloom",
  "merv_armillary_celestial_curtain",
  "tabriz_cobalt_qandil_bloom",
  "merv_sanjar_dome_arch_curtain",
  "yazd_turquoise_qandil_bloom",
  "merv_seljuk_meridian_curtain",
  "multan_cobalt_qandil_bloom",
  "khiva_turquoise_arch_curtain",
  "seville_amber_qandil_bloom",
  "khiva_turquoise_meridian_curtain",
  "zanzibar_coral_qandil_bloom",
  "sivas_turquoise_muqarnas_curtain",
  "sivas_turquoise_qandil_bloom",
  "ghardaia_oasis_arch_curtain",
  "kilwa_coral_qandil_bloom",
  "balkh_lapis_muqarnas_curtain",
  "tunis_zaytuna_qandil_bloom",
  "qazvin_cobalt_muqarnas_curtain",
  "meknes_emerald_qandil_bloom",
  "kano_sahel_arch_curtain",
  "nablus_olive_qandil_bloom",
  "shibam_lime_arch_curtain",
  "tetouan_turquoise_qandil_bloom",
  "sohar_maritime_arch_curtain",
  "sfax_aghlabid_qandil_bloom",
  "prizren_filigree_arch_curtain",
  "sheki_prism_qandil_bloom",
  "derbent_limestone_arch_curtain",
  "thatta_cobalt_qandil_bloom",
  "berat_limestone_arch_curtain",
  "bijapur_emerald_qandil_bloom",
  "travnik_walnut_arch_curtain",
  "golconda_emerald_qandil_bloom",
  "kazan_limestone_arch_curtain",
  "mombasa_coral_qandil_bloom",
  "shumen_tombul_arch_curtain",
  "taza_bronze_chandelier_bloom",
  "gaziantep_copper_arch_curtain",
  "essaouira_sapphire_qandil_bloom",
  "safranbolu_saffron_arch_curtain",
  "malacca_jade_qandil_bloom",
  "rabat_hassan_arch_curtain",
  "ahmadabad_jali_chandelier_bloom",
  "ohrid_saffron_arch_curtain",
  "turpan_ochre_qandil_bloom",
  "skopje_mustafa_arch_curtain",
  "aceh_emerald_qandil_bloom",
  "chefchaouen_indigo_arch_curtain",
  "kutahya_cobalt_chandelier_bloom",
  "shkodra_stone_arch_curtain",
  "jaunpur_atala_qandil_bloom",
  "bitola_ishak_arch_curtain",
  "tripoli_emerald_qandil_bloom",
  "oualata_sahara_arch_curtain",
  "xian_celadon_chandelier_bloom",
  "vidin_danube_arch_curtain",
  "mahdia_sapphire_qandil_bloom",
  "semnan_jameh_arch_curtain",
  "mandu_sandstone_qandil_bloom",
  "tetovo_painted_arch_curtain",
  "taroudant_ochre_qandil_bloom",
  "termez_hadith_arch_curtain",
  "gulbarga_sanctuary_qandil_bloom",
  "samokov_bayrakli_arch_curtain",
  "tozeur_ochre_qandil_bloom",
  "osh_fergana_arch_curtain",
  "hebron_cobalt_qandil_bloom",
  "kardzhali_rhodope_arch_curtain",
  "alanya_terracotta_qandil_bloom",
  "haskovo_eski_arch_curtain",
  "hyderabad_charminar_qandil_bloom",
  "sliven_balkan_arch_curtain",
  "elbasan_walnut_qandil_bloom",
  "stara_zagora_eski_arch_curtain",
      "alhambra_cobalt_qandil_bloom",
      "fez_emerald_octagram_portal",
      "qayrawan_arch_lantern_curtain",
      "alhambra_pierced_amber_bloom",
      "qarawiyyin_bronze_fanous_bloom",
      "cordoba_alabaster_prism_reveal",
      "marquetry_gold_arch_curtain",
      "cordoba_crescent_qandil_bloom",
      "emerald_fanous_prism_bloom",
      "bukhara_turquoise_star_prism",
      "cordoba_amber_colonnade_curtain",
      "samarkand_lapis_star_bloom",
      "qayrawan_mihrab_amber_curtain",
      "jade_mishkat_emerald_prism",
      "lapis_folio_gold_curtain",
      "sapphire_qandil_star_prism",
      "shamsa_gold_rosette_bloom",
      "mishkat_amber_dome_curtain",
      "turquoise_fanous_star_prism",
      "emerald_qandil_halo_bloom",
      "damascus_turquoise_rosette_bloom",
      "damascus_fanous_rosette_bloom",
      "sundial_meridian_arch_curtain",
      "kufic_scriptorium_gold_iris",
      "fanous_filigree_octagram_bloom",
      "myrtle_arch_fountain_curtain",
      "mabkhara_filigree_halo_bloom",
      "dallah_amber_rosette_bloom",
      "qibla_star_compass_bloom",
      "mother_of_pearl_rosette_bloom",
      "sabil_fountain_prism_bloom",
      "chandelier_star_halo_bloom",
      "astrolabe_compass_star_bloom",
      "rosette_girih_star_bloom",
      "zellige_lantern_prism_bloom",
      "astrolabe_star_wheel_iris",
      "qandil_filigree_rosette_bloom",
      "starlight_muqarnas_halo_bloom",
      "arabesque_star_iris_bloom",
      "celestial_astrolabe_bloom_iris",
      "zellige_diamond_veil_bloom",
      "astrolabe_arc_iris_dissolve",
      "crescent_moon_iris",
      "mashrabiya_star_bloom",
    ];
    return starCycle[activeBeat.shotIndex % starCycle.length];
  }

  if (
    activeBeat.sceneId === "scene_mountain_fajr_sunrise" ||
    activeBeat.sceneId === "scene_serene_lake_reflection"
  ) {
    const dawnCycle: readonly NoorTransitionKind[] = [
      "isfahan_turquoise_vault_curtain",
      "granada_courtyard_arch_curtain",
      "fez_zellige_courtyard_curtain",
      "cordoba_marquetry_arch_curtain",
      "qibla_armillary_meridian_sweep",
      "orrery_meridian_gold_iris",
      "clepsydra_sand_gold_iris",
      "samovar_amber_arch_curtain",
      "mint_tea_amber_prism",
      "myrtle_arch_fountain_curtain",
      "cypress_arch_dawn_prism",
      "barley_hearth_warm_prism",
      "blossom_courtyard_arch_curtain",
      "kufic_vellum_arch_curtain",
      "qibla_plumb_arch_curtain",
      "hearth_brazier_arch_curtain",
      "qandil_cobalt_arch_curtain",
      "mihrab_tri_arch_gold_curtain",
      "caravanserai_arch_ribbon_dissolve",
      "muqarnas_twin_dome_curtain",
      "oasis_mirror_ripple_curtain",
      "aqueduct_prism_ribbon_dissolve",
      "clepsydra_ripple_veil_dissolve",
      "zamzam_caustic_ripple_bloom",
      "shadirvan_dawn_wave_dissolve",
      "pool_lantern_ripple_reveal",
      "crescent_dawn_sweep_dissolve",
      "silk_dawn_ribbon_wipe",
      "dawn_horizon_curtain",
    ];
    return dawnCycle[activeBeat.shotIndex % dawnCycle.length];
  }

  if (activeBeat.sceneId === "scene_reading_book_sanctuary") {
    const readingCycle: readonly NoorTransitionKind[] = [
      "kufic_scroll_unfurl_dissolve",
      "qalam_calligraphy_gold_sweep",
      "zellige_star_veil_reveal",
      "mashrabiya_star_bloom",
      "star_girih_iris",
      "calligraphy_sweep_reveal",
    ];
    return readingCycle[activeBeat.shotIndex % readingCycle.length];
  }
  if (activeBeat.sceneId === "sabr_warm_room_nasiha") {
    return activeBeat.shotIndex % 2 === 0 ? "mashrabiya_light_veil_reveal" : "calligraphy_sweep_reveal";
  }

  if (prevBeat.visualFamily === activeBeat.visualFamily) {
    return activeBeat.shotIndex % 3 === 0
      ? "golden_veil_dissolve"
      : activeBeat.shotIndex % 2 === 0
        ? "push_pan"
        : "light_wipe";
  }

  const dx = activeBeat.lightSource.x01 - prevBeat.lightSource.x01;
  const dy = activeBeat.lightSource.y01 - prevBeat.lightSource.y01;
  if (Math.hypot(dx, dy) > 0.12) {
    return "light_match_cut";
  }

  return activeBeat.shotIndex % 4 === 0 ? "mihrab_arch_iris" : "light_wipe";
}

function smootherstep01(v: number): number {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function smoothBell(v: number): number {
  const s = Math.sin(clamp01(v) * Math.PI);
  return s * s;
}

/**
 * Composites transition from `ctx` (prevBeat already drawn) to `offCanvas` (activeBeat already drawn).
 * Zero offscreen canvas allocations.
 */
export function renderShotTransition(params: {
  ctx: any;
  offCanvas: any;
  prevBeat: TikTokCinemaBeat;
  activeBeat: TikTokCinemaBeat;
  u01: number;
  kind: NoorTransitionKind;
}): void {
  const { ctx, offCanvas, prevBeat, activeBeat, u01, kind } = params;
  const u = clamp01(u01);
  // C2 quintic smootherstep (f'=f''=0 at u=0,1; smooth inflection at u=0.5)
  const ease = smootherstep01(u);

  if (kind === "dip_to_black") {
    // C∞ raised-cosine bell (sin^2): zero derivative at u=0, u=0.5, u=1 and gentle max slope pi!
    const dipAlpha = smoothBell(u) * 0.985;
    const crossU = clamp01((u - 0.42) / 0.16);
    if (crossU > 0.001) {
      ctx.save();
      ctx.globalAlpha = smootherstep01(crossU);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (dipAlpha > 0.002) {
      // Iris-feathered velvet cinema dip: perimeter closes slightly ahead of optical center!
      const darkHex = activeBeat.palette.vignetteDark || "#04060D";
      const centerAlpha = dipAlpha * (0.78 + 0.22 * dipAlpha);
      const edgeAlpha = clamp01(dipAlpha * 1.08);
      ctx.save();
      const irisG = ctx.createRadialGradient(W * 0.5, H * 0.48, 120, W * 0.5, H * 0.48, 1180);
      irisG.addColorStop(0, hexAlpha(darkHex, centerAlpha));
      irisG.addColorStop(0.62, hexAlpha(darkHex, (centerAlpha + edgeAlpha) * 0.5));
      irisG.addColorStop(1, hexAlpha(darkHex, edgeAlpha));
      ctx.fillStyle = irisG;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "light_wipe") {
    const fromRight = activeBeat.lightSource.x01 < prevBeat.lightSource.x01;
    // C∞ raised-cosine sweep (zero start/end velocity, gentle peak slope π/2 = 1.571 vs 1.875 -> ultra-silky 60fps motion!)
    const wipeEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const slant = 76;
    const featherHalfW = 72;
    const totalTravel = W + slant + featherHalfW * 2;
    const seamTopX = fromRight
      ? W + slant + featherHalfW - totalTravel * wipeEase
      : -featherHalfW + totalTravel * wipeEase;
    const seamBotX = seamTopX - slant;

    if (wipeEase > 0.0005) {
      // 1. Solid revealed region cleanly behind the feathered leading edge
      const solidTopX = fromRight ? seamTopX + featherHalfW : seamTopX - featherHalfW;
      const solidBotX = fromRight ? seamBotX + featherHalfW : seamBotX - featherHalfW;
      ctx.save();
      ctx.beginPath();
      if (fromRight) {
        ctx.moveTo(solidTopX, 0);
        ctx.lineTo(W + slant + featherHalfW * 2, 0);
        ctx.lineTo(W + slant + featherHalfW * 2, H);
        ctx.lineTo(solidBotX, H);
      } else {
        ctx.moveTo(-slant - featherHalfW * 2, 0);
        ctx.lineTo(solidTopX, 0);
        ctx.lineTo(solidBotX, H);
        ctx.lineTo(-slant - featherHalfW * 2, H);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 2. 22-band C2-feathered diagonal dissolve zone across [-featherHalfW .. +featherHalfW] (~6.5px per band)
      //    Eliminates visible strip steps even across high-contrast dark-to-bright doorways with ZERO offscreen allocations!
      const stripCount = 22;
      const stripW = (featherHalfW * 2) / stripCount;
      for (let si = 0; si < stripCount; si++) {
        // frac = 0 at leading edge (entering), 1 at trailing edge (meeting solid region)
        const frac = (si + 0.5) / stripCount;
        const stripAlpha = smootherstep01(frac);
        const offsetA = fromRight
          ? -featherHalfW + si * stripW
          : featherHalfW - (si + 1) * stripW;
        const offsetB = offsetA + stripW + 0.8; // +0.8px overlap prevents subpixel anti-alias hairline cracks
        ctx.save();
        ctx.globalAlpha = stripAlpha;
        ctx.beginPath();
        ctx.moveTo(seamTopX + offsetA, 0);
        ctx.lineTo(seamTopX + offsetB, 0);
        ctx.lineTo(seamBotX + offsetB, H);
        ctx.lineTo(seamBotX + offsetA, H);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    // Angled feathered anamorphic cinema light-leak sweep (warm optical bloom masking the soft dissolve band)
    const veilAlpha = smoothBell(u);
    if (veilAlpha > 0.002) {
      const seamMidX = (seamTopX + seamBotX) * 0.5;
      const angle = Math.atan2(H, seamBotX - seamTopX) - Math.PI * 0.5;
      const diagLen = Math.hypot(W, H) + 240;

      ctx.save();
      ctx.translate(seamMidX, H * 0.5);
      ctx.rotate(angle);
      ctx.globalCompositeOperation = "screen";

      // Broad warm outer atmospheric light-leak veil
      const outerW = 240;
      const og = ctx.createLinearGradient(-outerW * 0.5, 0, outerW * 0.5, 0);
      og.addColorStop(0, "rgba(0,0,0,0)");
      og.addColorStop(0.24, hexAlpha(activeBeat.palette.accentPrimary || "#E5B454", veilAlpha * 0.14));
      og.addColorStop(0.5, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", veilAlpha * 0.31));
      og.addColorStop(0.76, hexAlpha(activeBeat.palette.accentPrimary || "#E5B454", veilAlpha * 0.14));
      og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og;
      ctx.fillRect(-outerW * 0.5, -diagLen * 0.5, outerW, diagLen);

      // Soft luminous ivory-gold optical core streak
      const coreW = 80;
      const cg = ctx.createLinearGradient(-coreW * 0.5, 0, coreW * 0.5, 0);
      cg.addColorStop(0, "rgba(0,0,0,0)");
      cg.addColorStop(0.32, hexAlpha("#FFF3CA", veilAlpha * 0.12));
      cg.addColorStop(0.5, hexAlpha("#FFFBF0", veilAlpha * 0.24));
      cg.addColorStop(0.68, hexAlpha("#FFF3CA", veilAlpha * 0.12));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.fillRect(-coreW * 0.5, -diagLen * 0.5, coreW, diagLen);

      ctx.restore();
    }
    return;
  }

  if (kind === "push_pan") {
    const dir = activeBeat.shotIndex % 2 === 0 ? -1 : 1;
    const bell = smoothBell(u);
    // Single clean overscanned lateral push-zoom (ZERO triple-ghosting, ZERO edge seams, 100% exact at u=0 and u=1!)
    const zoom = 1 + bell * 0.048;
    const shiftX = -dir * bell * 22;

    if (ease > 0.0005) {
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(W * 0.5 + shiftX, H * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    // Subtle directional golden light-drift atmosphere across peak motion
    if (bell > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const streakX = dir < 0 ? W * (1 - ease) : W * ease;
      const streakW = 460;
      const sg = ctx.createLinearGradient(streakX - streakW * 0.5, 0, streakX + streakW * 0.5, 0);
      sg.addColorStop(0, "rgba(0,0,0,0)");
      sg.addColorStop(0.5, hexAlpha(activeBeat.palette.accentWarm || "#F5D27B", bell * 0.22));
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(streakX - streakW * 0.5, 0, streakW, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "light_match_cut") {
    const pulse = smoothBell(u);
    // Subtle C∞ optical zoom breathe peaking cleanly at midpoint (100% identity at u=0 and u=1!)
    const matchZoom = 1 + pulse * 0.016;
    ctx.save();
    if (ease > 0.0005) {
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(matchZoom, matchZoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    // Bridge orb gliding smoothly from previous lightSource to next lightSource with trailing comet & anamorphic lens flare
    const px = prevBeat.lightSource.x01 * W;
    const py = prevBeat.lightSource.y01 * H;
    const nx = activeBeat.lightSource.x01 * W;
    const ny = activeBeat.lightSource.y01 * H;
    const gx = px + (nx - px) * ease;
    const gy = py + (ny - py) * ease;
    if (pulse > 0.003) {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "screen";

      // Soft trailing comet wake lagging slightly behind the gliding orb
      const trailEase = smootherstep01(clamp01(u - 0.09));
      const tx = px + (nx - px) * trailEase;
      const ty = py + (ny - py) * trailEase;
      const trailR = 110 + pulse * 95;
      const tg = ctx.createRadialGradient(tx, ty, 4, tx, ty, trailR);
      tg.addColorStop(0, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.34));
      tg.addColorStop(0.55, hexAlpha(activeBeat.palette.accentPrimary || "#D4A146", pulse * 0.14));
      tg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = tg;
      ctx.fillRect(tx - trailR, ty - trailR, trailR * 2, trailR * 2);

      // Core celestial bridge orb bloom
      const orbR = 165 + pulse * 170;
      const g = ctx.createRadialGradient(gx, gy, 6, gx, gy, orbR);
      g.addColorStop(0, hexAlpha("#FFFDF0", pulse * 0.88));
      g.addColorStop(0.24, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.54));
      g.addColorStop(0.58, hexAlpha(activeBeat.palette.accentPrimary || "#D4A146", pulse * 0.22));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx - orbR, gy - orbR, orbR * 2, orbR * 2);

      // Subtle horizontal anamorphic cinema lens streak across the orb
      const flareHalfW = 240 + pulse * 180;
      const flareHalfH = 14 + pulse * 10;
      const fg = ctx.createLinearGradient(gx - flareHalfW, gy, gx + flareHalfW, gy);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.32, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.18));
      fg.addColorStop(0.5, hexAlpha("#FFFDF2", pulse * 0.44));
      fg.addColorStop(0.68, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.18));
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(gx, gy, flareHalfW, flareHalfH, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (kind === "mihrab_arch_iris") {
    const pulse = smoothBell(u);
    const irisEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxScale = 1.95;
    const sc = irisEase * maxScale;

    if (sc > 0.002) {
      const traceMihrabArch = (scaleMul: number) => {
        const hw = W * 0.52 * scaleMul;
        const hh = H * 0.56 * scaleMul;
        const topY = cy - hh;
        const botY = cy + hh;
        const shoulderY = cy - hh * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx - hw, botY);
        ctx.lineTo(cx - hw, shoulderY);
        ctx.quadraticCurveTo(cx - hw * 0.96, topY + hh * 0.24, cx, topY);
        ctx.quadraticCurveTo(cx + hw * 0.96, topY + hh * 0.24, cx + hw, shoulderY);
        ctx.lineTo(cx + hw, botY);
        ctx.closePath();
      };

      // 1. Solid inner Mihrab arch reveal
      ctx.save();
      traceMihrabArch(sc);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 2. 6-pass feathered outer arch dissolve ring for silky zero-aliasing edge
      const ringPasses = 6;
      for (let rp = 1; rp <= ringPasses; rp++) {
        const frac = rp / ringPasses;
        const ringScale = sc + frac * 0.14;
        const ringAlpha = smootherstep01(1 - frac) * 0.34 * pulse;
        if (ringAlpha < 0.005) continue;
        ctx.save();
        ctx.globalAlpha = ringAlpha;
        traceMihrabArch(ringScale);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      // 3. 3-pass luminous golden filigree Mihrab arch rim sheen (strictly 0 at u=0 and u=1!)
      if (pulse > 0.004) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rimWidths = [34, 14, 4.5];
        const rimAlphas = [0.16, 0.30, 0.62];
        const rimCols = [
          activeBeat.palette.accentPrimary || "#D4A146",
          activeBeat.palette.accentWarm || "#F8DF9C",
          "#FFFBF0",
        ];
        for (let r = 0; r < 3; r++) {
          traceMihrabArch(sc);
          ctx.strokeStyle = hexAlpha(rimCols[r], pulse * rimAlphas[r]);
          ctx.lineWidth = rimWidths[r];
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Ensure 100% clean identity at u -> 1
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "star_girih_iris") {
    const pulse = smoothBell(u);
    const irisEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.55, H * 0.56) * 1.38;
    const curR = irisEase * maxR;
    const rot = irisEase * (Math.PI * 0.25);

    if (curR > 2) {
      const traceRubElHizb = (outerR: number) => {
        const innerR = outerR * 0.72;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const ang = rot + (i * Math.PI) / 8;
          const r = i % 2 === 0 ? outerR : innerR;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      // 1. Solid inner Rub-el-Hizb geometric star reveal
      ctx.save();
      traceRubElHizb(curR);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 2. 6-pass feathered outer star halo dissolve ring
      for (let rp = 1; rp <= 6; rp++) {
        const frac = rp / 6;
        const ringAlpha = smootherstep01(1 - frac) * 0.34 * pulse;
        if (ringAlpha < 0.005) continue;
        ctx.save();
        ctx.globalAlpha = ringAlpha;
        traceRubElHizb(curR + frac * 118);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      // 3. 3-pass luminous golden filigree star rim sheen (strictly 0 at u=0 & u=1)
      if (pulse > 0.004) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rimWidths = [30, 12, 4.0];
        const rimAlphas = [0.16, 0.30, 0.62];
        const rimCols = [
          activeBeat.palette.accentPrimary || "#D4A146",
          activeBeat.palette.accentWarm || "#F8DF9C",
          "#FFFBF0",
        ];
        for (let r = 0; r < 3; r++) {
          traceRubElHizb(curR);
          ctx.strokeStyle = hexAlpha(rimCols[r], pulse * rimAlphas[r]);
          ctx.lineWidth = rimWidths[r];
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "dawn_horizon_curtain") {
    const pulse = smoothBell(u);
    const sweepEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const featherHalfH = 88;
    const totalTravel = H + featherHalfH * 2;
    const seamY = H + featherHalfH - totalTravel * sweepEase;

    if (sweepEase > 0.0005) {
      // 1. Solid revealed lower dawn region cleanly below the feathered horizon edge
      const solidTopY = Math.round(seamY + featherHalfH);
      if (solidTopY < H) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, Math.max(0, solidTopY), W, H - Math.max(0, solidTopY));
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      // 2. 48-band C2-feathered vertical horizon dissolve strip (exact adjacent bounds = 0 overlap banding lines!)
      const stripCount = 48;
      const stripH = (featherHalfH * 2) / stripCount;
      const topBandY = seamY - featherHalfH;
      for (let si = 0; si < stripCount; si++) {
        const frac = (si + 0.5) / stripCount;
        const stripAlpha = smootherstep01(frac);
        const y0 = Math.round(topBandY + si * stripH);
        const y1 = Math.round(topBandY + (si + 1) * stripH);
        if (y1 <= 0 || y0 >= H || y1 <= y0) continue;
        ctx.save();
        ctx.globalAlpha = stripAlpha;
        ctx.beginPath();
        ctx.rect(0, y0, W, y1 - y0);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    // 3. Soft warm Fajr horizon light band gliding smoothly across the seam (0 at u=0 & u=1)
    if (pulse > 0.003) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandH = 260;
      const hg = ctx.createLinearGradient(0, seamY - bandH * 0.5, 0, seamY + bandH * 0.5);
      hg.addColorStop(0, "rgba(0,0,0,0)");
      hg.addColorStop(0.32, hexAlpha(activeBeat.palette.accentPrimary || "#E5B454", pulse * 0.16));
      hg.addColorStop(0.5, hexAlpha("#FFF8DC", pulse * 0.34));
      hg.addColorStop(0.68, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.16));
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.fillRect(0, seamY - bandH * 0.5, W, bandH);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "golden_veil_dissolve") {
    const pulse = smoothBell(u);
    const zoom = 1 + pulse * 0.022;
    if (ease > 0.0005) {
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.003) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const veilR = 760 + pulse * 260;
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.46, 40, W * 0.5, H * 0.46, veilR);
      vg.addColorStop(0, hexAlpha("#FFF8DC", pulse * 0.32));
      vg.addColorStop(0.48, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.18));
      vg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "crescent_moon_iris") {
    const pulse = smoothBell(u);
    const irisEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const cx = W * 0.5;
    const cy = H * 0.44;
    const maxR = Math.hypot(W * 0.5, H * 0.62) * 1.15;
    const rad = irisEase * maxR;

    if (rad > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 5-pass feathered outer crescent lumen ring
      for (let rp = 1; rp <= 5; rp++) {
        const frac = rp / 5;
        const ringAlpha = smootherstep01(1 - frac) * 0.30 * pulse;
        if (ringAlpha < 0.005) continue;
        ctx.save();
        ctx.globalAlpha = ringAlpha;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + frac * 68, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      if (pulse > 0.004) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.strokeStyle = hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.62);
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, -Math.PI * 0.78, Math.PI * 0.28);
        ctx.stroke();
        ctx.strokeStyle = hexAlpha("#FFFBF0", pulse * 0.48);
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "andalusian_arch_curtain") {
    const pulse = smoothBell(u);
    const openEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const halfGap = openEase * (W * 0.58);

    if (halfGap > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfGap, 0, halfGap * 2, H);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 8-band feathered vertical curtain seam dissolve on left & right edges
      const featherW = 54;
      const bands = 8;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.42 * pulse;
        if (a < 0.005) continue;
        const bw = featherW / bands + 0.8;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(W * 0.5 - halfGap - (b + 1) * (featherW / bands), 0, bw, H);
        ctx.rect(W * 0.5 + halfGap + b * (featherW / bands), 0, bw, H);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createRadialGradient(W * 0.5, H * 0.46, 20, W * 0.5, H * 0.46, W * 0.62);
      cg.addColorStop(0, hexAlpha("#FFF8DC", pulse * 0.34));
      cg.addColorStop(0.55, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.16));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qandil_halo_dissolve") {
    const pulse = smoothBell(u);
    const crossEase = smootherstep01(u);
    if (crossEase > 0.001) {
      ctx.save();
      ctx.globalAlpha = crossEase;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004) {
      const cx = W * 0.5;
      const cy = H * 0.44;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Concentric warm mosque-qandil bokeh rings expanding gently at midpoint
      for (let ri = 0; ri < 3; ri++) {
        const ringR = 140 + ri * 175 + crossEase * 240;
        const ringA = pulse * (0.28 - ri * 0.06);
        const rg = ctx.createRadialGradient(cx, cy, ringR * 0.52, cx, cy, ringR);
        rg.addColorStop(0, "rgba(0,0,0,0)");
        rg.addColorStop(0.55, hexAlpha("#FFF4CC", ringA));
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }
    return;
  }

  if (kind === "calligraphy_sweep_reveal") {
    const pulse = smoothBell(u);
    const sweepEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const slant = 128;
    const featherHalfW = 84;
    const totalTravel = W + slant + featherHalfW * 2;
    const seamTopX = -featherHalfW + totalTravel * sweepEase;
    const seamBotX = seamTopX - slant;

    if (sweepEase > 0.0005) {
      const solidTopX = seamTopX - featherHalfW;
      const solidBotX = seamBotX - featherHalfW;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-slant - featherHalfW * 2, 0);
      ctx.lineTo(solidTopX, 0);
      ctx.lineTo(solidBotX, H);
      ctx.lineTo(-slant - featherHalfW * 2, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 22-band C2-feathered slanted golden calligraphy dissolve band
      const stripCount = 22;
      const stripW = (featherHalfW * 2) / stripCount;
      for (let si = 0; si < stripCount; si++) {
        const frac = (si + 0.5) / stripCount;
        const stripAlpha = smootherstep01(frac);
        const offsetA = featherHalfW - (si + 1) * stripW;
        const offsetB = offsetA + stripW + 0.8;
        ctx.save();
        ctx.globalAlpha = stripAlpha;
        ctx.beginPath();
        ctx.moveTo(seamTopX + offsetA, 0);
        ctx.lineTo(seamTopX + offsetB, 0);
        ctx.lineTo(seamBotX + offsetB, H);
        ctx.lineTo(seamBotX + offsetA, H);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const midX = (seamTopX + seamBotX) * 0.5;
      const glowW = 115;
      const lg = ctx.createLinearGradient(midX - glowW, 0, midX + glowW, 0);
      lg.addColorStop(0, "rgba(255, 232, 152, 0)");
      lg.addColorStop(0.5, hexAlpha("#FFF6D2", pulse * 0.42));
      lg.addColorStop(1, "rgba(255, 232, 152, 0)");
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mashrabiya_light_veil_reveal") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const halfGap = openEase * (W * 0.56);

    if (halfGap > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfGap, 0, halfGap * 2, H);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 10-band feathered vertical mashrabiya light veil dissolve along both opening seams
      const featherW = 64;
      const bands = 10;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.45 * pulse;
        if (a < 0.005) continue;
        const bw = featherW / bands + 0.8;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(W * 0.5 - halfGap - (b + 1) * (featherW / bands), 0, bw, H);
        ctx.rect(W * 0.5 + halfGap + b * (featherW / bands), 0, bw, H);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createLinearGradient(W * 0.5 - 150, 0, W * 0.5 + 150, 0);
      cg.addColorStop(0, "rgba(255, 240, 184, 0)");
      cg.addColorStop(0.5, hexAlpha("#FFF8DE", pulse * 0.36));
      cg.addColorStop(1, "rgba(255, 240, 184, 0)");
      ctx.fillStyle = cg;
      ctx.fillRect(W * 0.5 - 150, 0, 300, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "astrolabe_arc_iris_dissolve") {
    const pulse = smoothBell(u);
    const irisEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.55, H * 0.58) * 1.15;
    const r = irisEase * maxR;

    if (r > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(40, r);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 95), cx, cy, ringR + 95);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF4CC", pulse * 0.44));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mashrabiya_star_bloom") {
    const pulse = smoothBell(u);
    const crossEase = smootherstep01(u);
    if (crossEase > 0.001) {
      ctx.save();
      ctx.globalAlpha = crossEase;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004) {
      const cx = W * 0.5;
      const cy = H * 0.48;
      const r = 120 + crossEase * 480;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Subtle geometric 8-point mashrabiya golden lattice star shimmer
      ctx.strokeStyle = hexAlpha("#FFF0B8", pulse * 0.36);
      ctx.lineWidth = 4;
      for (let layer = 0; layer < 2; layer++) {
        const rot = layer * (Math.PI / 8) + crossEase * 0.22 * (layer === 0 ? 1 : -1);
        const lr = r * (0.76 + layer * 0.24);
        ctx.beginPath();
        for (let i = 0; i <= 16; i++) {
          const ang = rot + (i / 16) * Math.PI * 2;
          const rad = i % 2 === 0 ? lr : lr * 0.72;
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, r * 1.15);
      rg.addColorStop(0, hexAlpha("#FFF6D2", pulse * 0.24));
      rg.addColorStop(0.6, hexAlpha("#F5C76B", pulse * 0.12));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "sanctuary_gate_part") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const featherW = 72;
    const halfSpan = openEase * (W * 0.5 + featherW);

    if (openEase > 0.0005) {
      const solidHalf = Math.max(0, halfSpan - featherW);
      if (solidHalf > 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(W * 0.5 - solidHalf, 0, solidHalf * 2, H);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      // 18-band C2-feathered twin vertical sanctuary gate doors parting symmetrically
      const stripCount = 18;
      const stripW = featherW / stripCount;
      for (const side of [-1, 1]) {
        for (let si = 0; si < stripCount; si++) {
          const frac = (si + 0.5) / stripCount;
          const stripAlpha = smootherstep01(1 - frac);
          const innerX = W * 0.5 + side * (solidHalf + si * stripW);
          const x0 = side > 0 ? innerX : innerX - stripW - 0.8;
          ctx.save();
          ctx.globalAlpha = stripAlpha;
          ctx.beginPath();
          ctx.rect(x0, 0, stripW + 0.8, H);
          ctx.clip();
          ctx.drawImage(offCanvas, 0, 0);
          ctx.restore();
        }
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const side of [-1, 1]) {
        const edgeX = W * 0.5 + side * Math.min(W * 0.5, halfSpan);
        const lg = ctx.createLinearGradient(edgeX - 88, 0, edgeX + 88, 0);
        lg.addColorStop(0, "rgba(255, 232, 152, 0)");
        lg.addColorStop(0.5, hexAlpha("#FFF6D2", pulse * 0.40));
        lg.addColorStop(1, "rgba(255, 232, 152, 0)");
        ctx.fillStyle = lg;
        ctx.fillRect(edgeX - 88, 0, 176, H);
      }
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "muqarnas_lantern_iris") {
    const pulse = smoothBell(u);
    const irisEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.5, H * 0.58) * 1.18;
    const rad = irisEase * maxR;

    const traceScallop = (r: number) => {
      ctx.beginPath();
      const lobes = 16;
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2 - Math.PI * 0.5 + (1 - irisEase) * 0.22;
        const wave = 1 + 0.055 * Math.cos(ang * lobes);
        const rr = r * wave;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (rad > 1) {
      ctx.save();
      traceScallop(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 5-ring soft outer muqarnas optical feather
      for (let rp = 1; rp <= 5; rp++) {
        const frac = rp / 5;
        const ringAlpha = smootherstep01(1 - frac) * 0.30 * pulse;
        if (ringAlpha < 0.005) continue;
        ctx.save();
        ctx.globalAlpha = ringAlpha;
        traceScallop(rad + frac * 62);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      if (pulse > 0.004) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.strokeStyle = hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.58);
        ctx.lineWidth = 10;
        traceScallop(rad);
        ctx.stroke();
        ctx.strokeStyle = hexAlpha("#FFFBF0", pulse * 0.45);
        ctx.lineWidth = 3.2;
        traceScallop(rad);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "silk_dawn_ribbon_wipe") {
    const pulse = smoothBell(u);
    const sweepEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const slant = 280;
    const frontX = -slant + sweepEase * (W + slant * 2);

    if (frontX + slant > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(frontX + slant * 0.5, 0);
      ctx.lineTo(frontX - slant * 0.5, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 8-band feathered diagonal silk edge dissolve
      const bands = 8;
      const feather = 68;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.40 * pulse;
        if (a < 0.005) continue;
        const shift = (b + 1) * (feather / bands);
        const bw = feather / bands + 1.2;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(frontX + slant * 0.5 + shift - bw, 0);
        ctx.lineTo(frontX + slant * 0.5 + shift, 0);
        ctx.lineTo(frontX - slant * 0.5 + shift, H);
        ctx.lineTo(frontX - slant * 0.5 + shift - bw, H);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandW = 140;
      const rg = ctx.createLinearGradient(frontX - bandW, 0, frontX + bandW, 0);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF7D6", pulse * 0.42));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(frontX - bandW - slant * 0.5, 0, bandW * 2 + slant, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "zellige_diamond_veil_bloom") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.58) * 1.48;
    const r = openEase * maxR;
    const traceDiamond = (rad: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.16;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (r > 1) {
      ctx.save();
      traceDiamond(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(40, r);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 105), cx, cy, ringR + 105);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF4CC", pulse * 0.42));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "minaret_dawn_curtain_part") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const halfGap = openEase * (W * 0.56);

    if (halfGap > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfGap, 0, halfGap * 2, H);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      const featherW = 72;
      const bands = 10;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.46 * pulse;
        if (a < 0.005) continue;
        const bw = featherW / bands + 0.8;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(W * 0.5 - halfGap - (b + 1) * (featherW / bands), 0, bw, H);
        ctx.rect(W * 0.5 + halfGap + b * (featherW / bands), 0, bw, H);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createLinearGradient(W * 0.5 - 160, 0, W * 0.5 + 160, 0);
      cg.addColorStop(0, "rgba(255, 226, 178, 0)");
      cg.addColorStop(0.5, hexAlpha("#FFF8DE", pulse * 0.38));
      cg.addColorStop(1, "rgba(255, 226, 178, 0)");
      ctx.fillStyle = cg;
      ctx.fillRect(W * 0.5 - 160, 0, 320, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mihrab_colonnade_veil_part") {
    const pulse = smoothBell(u);
    const partEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const halfW = partEase * (W * 0.58);

    if (halfW > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5 - halfW, 0, halfW * 2, H);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      const bands = 6;
      const feather = 56;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.36 * pulse;
        if (a < 0.005) continue;
        const shift = (b + 1) * (feather / bands);
        const bw = feather / bands + 1.2;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.rect(W * 0.5 - halfW - shift, 0, bw, H);
        ctx.rect(W * 0.5 + halfW + shift - bw, 0, bw, H);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createRadialGradient(W * 0.5, H * 0.45, 24, W * 0.5, H * 0.45, W * 0.56);
      cg.addColorStop(0, hexAlpha("#FFFBF0", pulse * 0.38));
      cg.addColorStop(0.55, hexAlpha(activeBeat.palette.accentWarm || "#F5C76B", pulse * 0.24));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = hexAlpha("#FFF4CC", pulse * 0.44);
      ctx.fillRect(W * 0.5 - halfW - 4, 0, 8, H);
      ctx.fillRect(W * 0.5 + halfW - 4, 0, 8, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "celestial_astrolabe_bloom_iris") {
    const pulse = smoothBell(u);
    const irisEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const cx = clamp01(activeBeat.lightSource.x01) * W * 0.5 + W * 0.25;
    const cy = clamp01(activeBeat.lightSource.y01) * H * 0.35 + H * 0.28;
    const maxR = Math.hypot(W, H) * 1.02;
    const rad = irisEase * maxR;

    const traceAstrolabe = (r: number) => {
      ctx.beginPath();
      const petals = 12;
      const steps = 72;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2 - Math.PI * 0.5 + (1 - irisEase) * 0.32;
        const wave = 1 + 0.048 * Math.cos(ang * petals);
        const rr = r * wave;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (rad > 1) {
      ctx.save();
      traceAstrolabe(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      for (let rp = 1; rp <= 5; rp++) {
        const frac = rp / 5;
        const ringAlpha = smootherstep01(1 - frac) * 0.32 * pulse;
        if (ringAlpha < 0.005) continue;
        ctx.save();
        ctx.globalAlpha = ringAlpha;
        traceAstrolabe(rad + frac * 68);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }

      if (pulse > 0.004) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.strokeStyle = hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.56);
        ctx.lineWidth = 9;
        traceAstrolabe(rad);
        ctx.stroke();
        ctx.strokeStyle = hexAlpha("#FFFBF0", pulse * 0.44);
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.90, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "zellige_star_veil_reveal") {
    const pulse = smoothBell(u);
    const irisEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.56, H * 0.60) * 1.18;
    const outerR = irisEase * maxR;
    const innerR = outerR * 0.78;
    const rot = (1 - irisEase) * 0.24;

    const traceStar = (rOut: number, rIn: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = rot + (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? rOut : rIn;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (outerR > 1) {
      ctx.save();
      traceStar(outerR, innerR);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowR = Math.max(48, outerR);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, glowR - 110), cx, cy, glowR + 110);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF4CC", pulse * 0.42));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "crescent_dawn_sweep_dissolve") {
    const pulse = smoothBell(u);
    const sweepEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const horizonY = H * (1.06 - sweepEase * 1.14);

    if (sweepEase > 0.0005) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, horizonY + 80);
      ctx.quadraticCurveTo(W * 0.5, horizonY - 95, W, horizonY + 80);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // Feathered 10-band golden dawn veil gliding smoothly ahead of the curved crescent horizon
      const featherH = 96;
      const bands = 10;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.46 * pulse;
        if (a < 0.005) continue;
        const bandY = horizonY - (b + 1) * (featherH / bands);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(0, bandY + 80 + featherH / bands + 2);
        ctx.quadraticCurveTo(W * 0.5, bandY - 95 + featherH / bands + 2, W, bandY + 80 + featherH / bands + 2);
        ctx.lineTo(W, bandY + 80);
        ctx.quadraticCurveTo(W * 0.5, bandY - 95, 0, bandY + 80);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const dg = ctx.createLinearGradient(0, horizonY - 140, 0, horizonY + 140);
      dg.addColorStop(0, "rgba(255, 236, 174, 0)");
      dg.addColorStop(0.5, hexAlpha("#FFF6D6", pulse * 0.40));
      dg.addColorStop(1, "rgba(255, 236, 174, 0)");
      ctx.fillStyle = dg;
      ctx.fillRect(0, horizonY - 140, W, 280);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "arabesque_star_iris_bloom") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.47;
    const maxR = Math.hypot(W * 0.58, H * 0.60) * 1.48;
    const r = openEase * maxR;
    const traceStar = (rad: number) => {
      ctx.beginPath();
      const points = 24;
      for (let i = 0; i < points; i++) {
        const a = (i * Math.PI * 2) / points - Math.PI / 2;
        const rr = i % 2 === 0 ? rad : rad * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (r > 1) {
      ctx.save();
      traceStar(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(40, r);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 110), cx, cy, ringR + 110);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF6D4", pulse * 0.44));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qalam_calligraphy_gold_sweep") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const slant = W * 0.40;
    const frontX = -slant - 10 + openEase * (W + slant * 2 + 20);

    if (openEase > 0.002) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(frontX + slant * 0.5, 0);
      ctx.lineTo(frontX - slant * 0.5, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandW = 148;
      const qg = ctx.createLinearGradient(frontX - bandW, 0, frontX + bandW, 0);
      qg.addColorStop(0, "rgba(0,0,0,0)");
      qg.addColorStop(0.5, hexAlpha("#FFF8DA", pulse * 0.42));
      qg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = qg;
      ctx.fillRect(frontX - bandW - slant * 0.5, 0, bandW * 2 + slant, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "pool_lantern_ripple_reveal") {
    const pulse = smoothBell(u);
    const irisEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.58, H * 0.58) * 1.18;
    const rad = irisEase * maxR;

    if (rad > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 3; k++) {
        const ringR = Math.max(12, rad * (1 - k * 0.12));
        ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * (0.48 - k * 0.12));
        ctx.lineWidth = Math.max(2, 10 - k * 2.5);
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "brass_dividers_arch_iris") {
    const pulse = smoothBell(u);
    const irisEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.62, H * 0.62) * 1.22;
    const r = irisEase * maxR;

    const traceArch = (rad: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.72, cy + rad * 0.95);
      ctx.lineTo(cx - rad * 0.72, cy - rad * 0.10);
      ctx.quadraticCurveTo(cx - rad * 0.68, cy - rad * 0.84, cx, cy - rad * 1.08);
      ctx.quadraticCurveTo(cx + rad * 0.68, cy - rad * 0.84, cx + rad * 0.72, cy - rad * 0.10);
      ctx.lineTo(cx + rad * 0.72, cy + rad * 0.95);
      ctx.closePath();
    };

    if (r > 1) {
      ctx.save();
      traceArch(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.52);
      ctx.lineWidth = 10;
      traceArch(Math.max(10, r));
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.30);
      ctx.lineWidth = 5;
      traceArch(Math.max(8, r * 0.91));
      ctx.stroke();
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "muqarnas_vault_bloom_reveal") {
    const pulse = smoothBell(u);
    const irisEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.44;
    const maxR = Math.hypot(W * 0.58, H * 0.62) * 1.24;
    const outerR = irisEase * maxR;
    const innerR = outerR * 0.80;
    const rot = (1 - irisEase) * 0.28;

    const traceMuqarnas = (rOut: number, rIn: number) => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const ang = rot + (i * Math.PI) / 12;
        const rad = i % 2 === 0 ? rOut : rIn;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (outerR > 1) {
      ctx.save();
      traceMuqarnas(outerR, innerR);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // Feathered 6-ring optical muqarnas halo veil around expanding vault
      for (let rp = 1; rp <= 6; rp++) {
        const frac = rp / 6;
        const ringAlpha = smootherstep01(1 - frac) * 0.28 * pulse;
        if (ringAlpha < 0.005) continue;
        ctx.save();
        ctx.globalAlpha = ringAlpha;
        traceMuqarnas(outerR + frac * 72, innerR + frac * 58);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004 && outerR > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.58);
      ctx.lineWidth = 8.5;
      traceMuqarnas(outerR, innerR);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFFBF0", pulse * 0.42);
      ctx.lineWidth = 2.6;
      traceMuqarnas(outerR * 0.90, innerR * 0.90);
      ctx.stroke();
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "shadirvan_dawn_wave_dissolve") {
    const pulse = smoothBell(u);
    const waveEase = smootherstep01(u);
    const baseY = H * (1.06 - waveEase * 1.14);
    const amp = 46 * pulse;

    const traceWaveClip = (yBase: number) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const nx = x / W;
        const wy =
          yBase +
          Math.sin(nx * Math.PI * 3.0 + waveEase * 3.4) * amp +
          Math.cos(nx * Math.PI * 2.0 - waveEase * 2.1) * (amp * 0.45);
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
    };

    if (waveEase > 0.0005) {
      ctx.save();
      traceWaveClip(baseY);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // Feathered 10-band pearlescent fountain mist crest
      const featherH = 92;
      const bands = 10;
      for (let b = 0; b < bands; b++) {
        const frac = (b + 0.5) / bands;
        const a = smootherstep01(1 - frac) * 0.42 * pulse;
        if (a < 0.005) continue;
        const bandY = baseY - (b + 1) * (featherH / bands);
        ctx.save();
        ctx.globalAlpha = a;
        traceWaveClip(bandY);
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.52);
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 36) {
        const nx = x / W;
        const wy =
          baseY +
          Math.sin(nx * Math.PI * 3.0 + waveEase * 3.4) * amp +
          Math.cos(nx * Math.PI * 2.0 - waveEase * 2.1) * (amp * 0.45);
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "zamzam_caustic_ripple_bloom") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.58, H * 0.60) * 1.44;
    const r = openEase * maxR;
    const traceCaustic = (rad: number) => {
      ctx.beginPath();
      const segs = 56;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const rr = rad * (1 + 0.03 * Math.sin(a * 8 + u * Math.PI * 2));
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 1.12;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (r > 1) {
      ctx.save();
      traceCaustic(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(40, r);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 115), cx, cy, ringR + 115);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.45, hexAlpha("#B8F2FF", pulse * 0.36));
      rg.addColorStop(0.62, hexAlpha("#FFF6D4", pulse * 0.38));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "minbar_cedar_arch_part") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const halfGap = openEase * (W * 0.56);
    const archCurve = 64 * pulse;

    if (halfGap > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - halfGap, 0);
      ctx.lineTo(W * 0.5 + halfGap, 0);
      ctx.quadraticCurveTo(W * 0.5 + halfGap + archCurve, H * 0.45, W * 0.5 + halfGap, H);
      ctx.lineTo(W * 0.5 - halfGap, H);
      ctx.quadraticCurveTo(W * 0.5 - halfGap - archCurve, H * 0.45, W * 0.5 - halfGap, 0);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bandW = 140;
      for (const edgeX of [W * 0.5 - halfGap, W * 0.5 + halfGap]) {
        const lg = ctx.createLinearGradient(edgeX - bandW * 0.5, 0, edgeX + bandW * 0.5, 0);
        lg.addColorStop(0, "rgba(0,0,0,0)");
        lg.addColorStop(0.5, hexAlpha("#FFEAB2", pulse * 0.36));
        lg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lg;
        ctx.fillRect(edgeX - bandW * 0.5, 0, bandW, H);
      }
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "muqarnas_arch_bloom_reveal") {
    const pulse = smoothBell(u);
    const archEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.5;
    const halfW = archEase * W * 0.78;
    const halfH = archEase * H * 0.78;

    const traceArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.quadraticCurveTo(cx + hw * 0.76, cy - hh * 0.58, cx + hw, cy + hh * 0.14);
      ctx.lineTo(cx + hw * 0.88, cy + hh);
      ctx.lineTo(cx - hw * 0.88, cy + hh);
      ctx.lineTo(cx - hw, cy + hh * 0.14);
      ctx.quadraticCurveTo(cx - hw * 0.76, cy - hh * 0.58, cx, cy - hh);
      ctx.closePath();
    };

    if (halfW > 1 && halfH > 1) {
      ctx.save();
      traceArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowR = Math.max(56, Math.hypot(halfW, halfH) * 0.72);
      const ag = ctx.createRadialGradient(cx, cy, Math.max(0, glowR - 120), cx, cy, glowR + 120);
      ag.addColorStop(0, "rgba(0,0,0,0)");
      ag.addColorStop(0.5, hexAlpha("#FFF4CC", pulse * 0.42));
      ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "clepsydra_ripple_veil_dissolve") {
    const pulse = smoothBell(u);
    const ripEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.60) * 1.18;
    const radius = ripEase * maxR;

    if (radius > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(40, radius);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 105), cx, cy, ringR + 105);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#E2FAFF", pulse * 0.34));
      rg.addColorStop(0.75, hexAlpha("#FFF4CC", pulse * 0.24));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mashrabiya_prism_curtain_reveal") {
    const e = smootherstep01(u);
    const pulse = smoothBell(u);
    const cols = 4;
    const colW = W / cols;
    if (e > 0.002) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const localU = clamp01((e * 1.22 - i * 0.07) / 0.94);
        const h = H * smootherstep01(localU);
        if (h > 0.5) {
          ctx.rect(i * colW - 1, H * 0.5 - h * 0.5, colW + 2, h);
        }
      }
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.50);
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let i = 1; i < cols; i++) {
        ctx.moveTo(i * colW, H * 0.12);
        ctx.lineTo(i * colW, H * 0.88);
      }
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kufic_scroll_unfurl_dissolve") {
    const e = smootherstep01(u);
    const pulse = smoothBell(u);
    const cx = W * 0.5;
    const halfW = W * 0.52 * e;
    if (halfW > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - halfW, 0, halfW * 2, H);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.54);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, 0);
      ctx.lineTo(cx - halfW, H);
      ctx.moveTo(cx + halfW, 0);
      ctx.lineTo(cx + halfW, H);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.30);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - halfW * 0.92, 0);
      ctx.lineTo(cx - halfW * 0.92, H);
      ctx.moveTo(cx + halfW * 0.92, 0);
      ctx.lineTo(cx + halfW * 0.92, H);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "candelabra_amber_veil_bloom") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W * 0.58, H * 0.60) * 1.44;
    const outerR = openEase * maxR;
    const innerR = outerR * 0.84;
    const traceRosette = (rOut: number, rIn: number) => {
      ctx.beginPath();
      const verts = 24;
      for (let i = 0; i < verts; i++) {
        const ang = (i * Math.PI * 2) / verts - Math.PI / 2;
        const rad = i % 2 === 0 ? rOut : rIn;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad * 1.12;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (outerR > 1) {
      ctx.save();
      traceRosette(outerR, innerR);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(36, outerR);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 115), cx, cy, ringR + 115);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF4CC", pulse * 0.44));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "aqueduct_prism_ribbon_dissolve") {
    const pulse = smoothBell(u);
    const waveEase = smootherstep01(u);
    const slant = W * 0.36;
    const frontX = -slant - 12 + waveEase * (W + slant * 2 + 24);
    const amp = 32 * pulse;

    if (waveEase > 0.002) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        const wx = frontX + (0.5 - ny) * slant + Math.sin(ny * Math.PI * 3.0 + waveEase * 3.0) * amp;
        ctx.lineTo(wx, y);
      }
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D8FAFF", pulse * 0.46);
      ctx.lineWidth = 22;
      ctx.beginPath();
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        const wx = frontX + (0.5 - ny) * slant + Math.sin(ny * Math.PI * 3.0 + waveEase * 3.0) * amp;
        if (y === 0) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();

      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.56);
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        const wx = frontX + (0.5 - ny) * slant + Math.sin(ny * Math.PI * 3.0 + waveEase * 3.0) * amp;
        if (y === 0) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "starlight_muqarnas_halo_bloom") {
    const pulse = smoothBell(u);
    const irisEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.56, H * 0.56);
    const r = irisEase * maxR;

    if (r > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.48);
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = hexAlpha("#FFF6D4", pulse * 0.62);
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary inner 8-point celestial star rim
      ctx.translate(cx, cy);
      ctx.rotate(irisEase * Math.PI * 0.25);
      const starR = r * 0.72;
      ctx.strokeStyle = hexAlpha("#FFE8A6", pulse * 0.36);
      ctx.lineWidth = 3.2;
      for (let sq = 0; sq < 2; sq++) {
        ctx.save();
        ctx.rotate((sq * Math.PI) / 4);
        ctx.strokeRect(-starR * 0.62, -starR * 0.62, starR * 1.24, starR * 1.24);
        ctx.restore();
      }
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "oasis_mirror_ripple_curtain") {
    const pulse = smoothBell(u);
    const waveEase = smootherstep01(u);
    const halfH = H * 0.54 * waveEase;
    const cy = H * 0.5;
    const rippleAmp = 24 * pulse;

    if (halfH > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, cy - halfH);
      for (let x = 0; x <= W; x += 60) {
        const nx = x / W;
        const wy = cy - halfH + Math.sin(nx * Math.PI * 3.0 + waveEase * 2.6) * rippleAmp;
        ctx.lineTo(x, wy);
      }
      for (let x = W; x >= 0; x -= 60) {
        const nx = x / W;
        const wy = cy + halfH - Math.sin(nx * Math.PI * 3.0 + waveEase * 2.6) * rippleAmp;
        ctx.lineTo(x, wy);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004 && halfH > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const sign of [-1, 1]) {
        ctx.strokeStyle = hexAlpha("#B8F4FF", pulse * 0.44);
        ctx.lineWidth = 18;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 60) {
          const nx = x / W;
          const wy = cy + sign * halfH - sign * Math.sin(nx * Math.PI * 3.0 + waveEase * 2.6) * rippleAmp;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        ctx.strokeStyle = hexAlpha("#FFF6D2", pulse * 0.58);
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 60) {
          const nx = x / W;
          const wy = cy + sign * halfH - sign * Math.sin(nx * Math.PI * 3.0 + waveEase * 2.6) * rippleAmp;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qandil_filigree_rosette_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.25;
    const pulse = Math.sin(u * Math.PI);
    const traceRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6C863", pulse * 0.44);
      ctx.lineWidth = 18;
      traceRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF6D2", pulse * 0.62);
      ctx.lineWidth = 5.5;
      traceRosette(r * 0.96, -rot * 0.6);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "muqarnas_twin_dome_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const halfW = W * 0.64 * ease;
    const halfH = H * 0.62 * ease;
    const pulse = Math.sin(u * Math.PI);
    const tracePointedDome = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.quadraticCurveTo(cx + hw * 1.05, cy - hh * 0.2, cx + hw, cy + hh * 0.45);
      ctx.quadraticCurveTo(cx + hw * 0.6, cy + hh, cx, cy + hh);
      ctx.quadraticCurveTo(cx - hw * 0.6, cy + hh, cx - hw, cy + hh * 0.45);
      ctx.quadraticCurveTo(cx - hw * 1.05, cy - hh * 0.2, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      tracePointedDome(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.46);
      ctx.lineWidth = 18;
      tracePointedDome(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF7D6", pulse * 0.62);
      ctx.lineWidth = 5.5;
      tracePointedDome(halfW * 0.94, halfH * 0.94);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "zellige_lantern_prism_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.25;
    const pulse = Math.sin(u * Math.PI);
    const traceOctagonPrism = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const sides = 8;
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2 + angleOff;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceOctagonPrism(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6C863", pulse * 0.46);
      ctx.lineWidth = 18;
      traceOctagonPrism(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF7D6", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceOctagonPrism(r * 0.95, -rot * 0.75 + Math.PI / 8);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mihrab_tri_arch_gold_curtain") {
    const centers = [W * 0.18, W * 0.5, W * 0.82];
    const pulse = Math.sin(u * Math.PI);
    const halfWs = centers.map((_, i) => {
      const lag = i === 1 ? 0 : 0.10;
      const localE = smootherstep01(clamp01((ease * 1.15 - lag) / 0.92));
      return W * 0.24 * localE;
    });
    if (halfWs.some((hw) => hw > 1.5)) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < centers.length; i++) {
        const hw = halfWs[i];
        if (hw > 0.5) {
          ctx.rect(centers[i] - hw, 0, hw * 2, H);
        }
      }
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfWs[1] > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.46);
      ctx.lineWidth = 16;
      ctx.beginPath();
      for (let i = 0; i < centers.length; i++) {
        const hw = halfWs[i];
        if (hw > 1) {
          ctx.moveTo(centers[i] - hw, 0);
          ctx.lineTo(centers[i] - hw, H);
          ctx.moveTo(centers[i] + hw, 0);
          ctx.lineTo(centers[i] + hw, H);
        }
      }
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DC", pulse * 0.62);
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "astrolabe_star_wheel_iris") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.58, H * 0.60) * 1.38;
    const outerR = openEase * maxR;
    const innerR = outerR * 0.80;
    const rot = openEase * Math.PI * 0.35;
    const traceStarWheel = (rOut: number, rIn: number) => {
      ctx.beginPath();
      const verts = 24;
      for (let i = 0; i < verts; i++) {
        const ang = rot + (i * Math.PI * 2) / verts - Math.PI / 2;
        const rad = i % 2 === 0 ? rOut : rIn;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad * 1.08;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (outerR > 1) {
      ctx.save();
      traceStarWheel(outerR, innerR);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ringR = Math.max(36, outerR);
      const rg = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - 110), cx, cy, ringR + 110);
      rg.addColorStop(0, "rgba(0,0,0,0)");
      rg.addColorStop(0.5, hexAlpha("#FFF4CC", pulse * 0.46));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "caravanserai_arch_ribbon_dissolve") {
    const pulse = smoothBell(u);
    const waveEase = smootherstep01(u);
    const slant = W * 0.34;
    const frontX = -slant - 12 + waveEase * (W + slant * 2 + 24);
    const amp = 28 * pulse;

    if (waveEase > 0.002) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        const wx = frontX + (0.5 - ny) * slant + Math.cos(ny * Math.PI * 2.5 + waveEase * 2.8) * amp;
        ctx.lineTo(wx, y);
      }
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    if (pulse > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FFEAB8", pulse * 0.48);
      ctx.lineWidth = 20;
      ctx.beginPath();
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        const wx = frontX + (0.5 - ny) * slant + Math.cos(ny * Math.PI * 2.5 + waveEase * 2.8) * amp;
        if (y === 0) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();

      ctx.strokeStyle = hexAlpha("#C8F6FF", pulse * 0.52);
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      for (let y = 0; y <= H; y += 64) {
        const ny = y / H;
        const wx = frontX + (0.5 - ny) * slant + Math.cos(ny * Math.PI * 2.5 + waveEase * 2.8) * amp;
        if (y === 0) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "astrolabe_compass_star_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.33;
    const pulse = Math.sin(u * Math.PI);
    const traceCompassStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const spikes = 12;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceCompassStar(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6CA66", pulse * 0.46);
      ctx.lineWidth = 18;
      traceCompassStar(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF7D8", pulse * 0.62);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.90, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "hearth_brazier_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.52;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceHearthArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.48, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.98, cy - hh * 0.48, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceHearthArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6C560", pulse * 0.46);
      ctx.lineWidth = 18;
      traceHearthArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF6D4", pulse * 0.62);
      ctx.lineWidth = 5.5;
      traceHearthArch(halfW * 0.92, halfH * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "chandelier_star_halo_bloom") {
    const pulse = smoothBell(u);
    const bloomEase = smootherstep01(u);
    const maxR = Math.hypot(W * 0.5, H * 0.52) * 1.16;
    const rad = bloomEase * maxR;
    const cx = W * 0.5;
    const cy = H * 0.45;
    const traceChandelierHalo = (r: number) => {
      ctx.beginPath();
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const starLobe = 1 + 0.085 * Math.cos(ang * 8 + bloomEase * 0.9) * pulse;
        const px = cx + Math.cos(ang) * r * starLobe;
        const py = cy + Math.sin(ang) * r * starLobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    if (rad > 1) {
      ctx.save();
      traceChandelierHalo(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6 && u < 0.98) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FFEAB8", pulse * 0.52);
      ctx.lineWidth = 22;
      traceChandelierHalo(rad);
      ctx.stroke();

      ctx.strokeStyle = hexAlpha("#FFF6D6", pulse * 0.62);
      ctx.lineWidth = 6;
      traceChandelierHalo(rad);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qibla_plumb_arch_curtain") {
    const pulse = smoothBell(u);
    const openEase = smootherstep01(u);
    const halfGap = openEase * (W * 0.62);
    const cx = W * 0.5;
    const bow = 40 * pulse;
    const traceArchCurtain = () => {
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.lineTo(cx + halfGap, 0);
      ctx.quadraticCurveTo(cx + halfGap + bow, H * 0.45, cx + halfGap, H);
      ctx.lineTo(cx - halfGap, H);
      ctx.quadraticCurveTo(cx - halfGap - bow, H * 0.45, cx - halfGap, 0);
      ctx.closePath();
    };

    if (halfGap > 1) {
      ctx.save();
      traceArchCurtain();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfGap > 5 && u < 0.98) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6CA6E", pulse * 0.50);
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.quadraticCurveTo(cx - halfGap - bow, H * 0.45, cx - halfGap, H);
      ctx.moveTo(cx + halfGap, 0);
      ctx.quadraticCurveTo(cx + halfGap + bow, H * 0.45, cx + halfGap, H);
      ctx.stroke();

      ctx.strokeStyle = hexAlpha("#FFF7DB", pulse * 0.58);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.quadraticCurveTo(cx - halfGap - bow, H * 0.45, cx - halfGap, H);
      ctx.moveTo(cx + halfGap, 0);
      ctx.quadraticCurveTo(cx + halfGap + bow, H * 0.45, cx + halfGap, H);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sabil_fountain_prism_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.28;
    const pulse = Math.sin(u * Math.PI);
    const traceFountainRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const lobes = 12;
      for (let i = 0; i < lobes * 2; i++) {
        const a = (i / (lobes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceFountainRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#5EEAD4", pulse * 0.46);
      ctx.lineWidth = 18;
      traceFountainRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF7D8", pulse * 0.62);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.90, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kufic_vellum_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.52;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceVellumArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.54, cx + hw * 1.04, cy + hh * 0.30, cx + hw * 0.84, cy + hh);
      ctx.lineTo(cx - hw * 0.84, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.30, cx - hw * 0.94, cy - hh * 0.54, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceVellumArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6C560", pulse * 0.48);
      ctx.lineWidth = 18;
      traceVellumArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceVellumArch(halfW * 0.92, halfH * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "rosette_girih_star_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.28;
    const pulse = Math.sin(u * Math.PI);
    const traceGirihRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const spikes = 16;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceGirihRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6CA66", pulse * 0.46);
      ctx.lineWidth = 18;
      traceGirihRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF7D8", pulse * 0.64);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qandil_cobalt_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceQandilArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.06, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.34, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceQandilArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6C560", pulse * 0.46);
      ctx.lineWidth = 18;
      traceQandilArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#DBEAFE", pulse * 0.58);
      ctx.lineWidth = 5.5;
      traceQandilArch(halfW * 0.91, halfH * 0.91);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "cypress_arch_dawn_prism") {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceCypressArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.62, cy - hh * 0.56, cx + hw * 0.98, cy + hh * 0.18, cx + hw * 0.74, cy + hh);
      ctx.lineTo(cx - hw * 0.74, cy + hh);
      ctx.bezierCurveTo(cx - hw * 0.98, cy + hh * 0.18, cx - hw * 0.62, cy - hh * 0.56, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceCypressArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.46);
      ctx.lineWidth = 18;
      traceCypressArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DC", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceCypressArch(halfW * 0.90, halfH * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "dallah_amber_rosette_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.26;
    const pulse = Math.sin(u * Math.PI);
    const traceRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const lobes = 14;
      for (let i = 0; i < lobes * 2; i++) {
        const a = (i / (lobes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5B942", pulse * 0.48);
      ctx.lineWidth = 18;
      traceRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.64);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mother_of_pearl_rosette_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const r = maxR * ease;
    const rot = ease * 0.36;
    const pulse = Math.sin(u * Math.PI);
    const tracePearlRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      tracePearlRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6CA66", pulse * 0.46);
      ctx.lineWidth = 18;
      tracePearlRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F0FDFA", pulse * 0.68);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "blossom_courtyard_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceBlossomArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.06, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.34, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceBlossomArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F6C560", pulse * 0.46);
      ctx.lineWidth = 18;
      traceBlossomArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#E0F2FE", pulse * 0.62);
      ctx.lineWidth = 5.5;
      traceBlossomArch(halfW * 0.91, halfH * 0.91);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "barley_hearth_warm_prism") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.58, H * 0.62);
    const r = ease * maxR;
    const pulse = Math.sin(u * Math.PI);
    const traceHearthArch = (rad: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad * 1.12);
      ctx.bezierCurveTo(cx + rad * 0.88, cy - rad * 0.52, cx + rad * 0.94, cy + rad * 0.52, cx, cy + rad * 1.04);
      ctx.bezierCurveTo(cx - rad * 0.94, cy + rad * 0.52, cx - rad * 0.88, cy - rad * 0.52, cx, cy - rad * 1.12);
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceHearthArch(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceHearthArch(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF3C7", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceHearthArch(r * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qibla_star_compass_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.25;
    const pulse = Math.sin(u * Math.PI);
    const traceCompassStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const points = 16;
      for (let i = 0; i < points * 2; i++) {
        const a = (i / (points * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceCompassStar(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FACC15", pulse * 0.48);
      ctx.lineWidth = 18;
      traceCompassStar(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFFBEB", pulse * 0.64);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "olive_bough_sunbeam_prism") {
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxW = W * 0.86;
    const maxH = H * 0.86;
    const hw = ease * maxW;
    const hh = ease * maxH;
    const pulse = Math.sin(u * Math.PI);
    const traceOliveArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh);
      ctx.quadraticCurveTo(cx + rw * 0.80, cy - rh * 0.45, cx + rw, cy + rh * 0.16);
      ctx.lineTo(cx + rw * 0.86, cy + rh);
      ctx.lineTo(cx - rw * 0.86, cy + rh);
      ctx.lineTo(cx - rw, cy + rh * 0.16);
      ctx.quadraticCurveTo(cx - rw * 0.80, cy - rh * 0.45, cx, cy - rh);
      ctx.closePath();
    };
    if (hw > 2 && hh > 2) {
      ctx.save();
      traceOliveArch(hw, hh);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && hw > 8) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#6EE7B7", pulse * 0.46);
      ctx.lineWidth = 18;
      traceOliveArch(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF7D6", pulse * 0.62);
      ctx.lineWidth = 5.5;
      traceOliveArch(hw * 0.94, hh * 0.94);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mabkhara_filigree_halo_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.24;
    const pulse = Math.sin(u * Math.PI);
    const traceHalo = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const lobes = 16;
      for (let i = 0; i < lobes * 2; i++) {
        const a = (i / (lobes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.82;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceHalo(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceHalo(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.64);
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "damascus_fanous_rosette_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.62, H * 0.62);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.22;
    const pulse = Math.sin(u * Math.PI);
    const traceRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const lobes = 12;
      for (let i = 0; i < lobes * 2; i++) {
        const a = (i / (lobes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.48);
      ctx.lineWidth = 17;
      traceRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.64);
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sundial_meridian_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.52;
    const maxR = Math.hypot(W * 0.64, H * 0.64);
    const r = ease * maxR;
    const pulse = Math.sin(u * Math.PI);
    const traceArch = (rad: number) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 0.84, rad * 1.08, 0, 0, Math.PI * 2);
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceArch(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.46);
      ctx.lineWidth = 16;
      traceArch(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.62);
      ctx.lineWidth = 4.6;
      traceArch(r * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "fanous_filigree_octagram_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.67;
    const r = maxR * ease;
    const rot = ease * 0.40;
    const pulse = Math.sin(u * Math.PI);
    const traceFanousOctagram = (rad: number, angleOff: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.68;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceFanousOctagram(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C156", pulse * 0.48);
      ctx.lineWidth = 18;
      traceFanousOctagram(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceFanousOctagram(r * 0.85, -rot * 0.55);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "myrtle_arch_fountain_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMyrtleFountainArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.56, cx + hw * 1.06, cy + hh * 0.30, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.30, cx - hw * 0.94, cy - hh * 0.56, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceMyrtleFountainArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 18;
      traceMyrtleFountainArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceMyrtleFountainArch(halfW * 0.90, halfH * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mint_tea_amber_prism") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.56, H * 0.60);
    const r = ease * maxR;
    const pulse = Math.sin(u * Math.PI);
    const traceMintArch = (rad: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad * 1.10);
      ctx.bezierCurveTo(cx + rad * 0.90, cy - rad * 0.48, cx + rad * 0.92, cy + rad * 0.52, cx, cy + rad * 1.02);
      ctx.bezierCurveTo(cx - rad * 0.92, cy + rad * 0.52, cx - rad * 0.90, cy - rad * 0.48, cx, cy - rad * 1.10);
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceMintArch(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 18;
      traceMintArch(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceMintArch(r * 0.91);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kufic_scriptorium_gold_iris") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.60, H * 0.60);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.20;
    const pulse = Math.sin(u * Math.PI);
    const traceKuficOctagram = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const points = 12;
      for (let i = 0; i < points * 2; i++) {
        const a = (i / (points * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceKuficOctagram(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceKuficOctagram(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFFBEB", pulse * 0.64);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "damascus_turquoise_rosette_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.67;
    const r = maxR * ease;
    const rot = ease * 0.36;
    const pulse = Math.sin(u * Math.PI);
    const traceDamascusRosette = (rad: number, angleOff: number) => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceDamascusRosette(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.48);
      ctx.lineWidth = 18;
      traceDamascusRosette(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DE", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceDamascusRosette(r * 0.86, -rot * 0.5);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "samovar_amber_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSamovarOgeeArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.bezierCurveTo(cx + hw * 0.90, cy - hh * 0.58, cx + hw * 1.06, cy + hh * 0.30, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.30, cx - hw * 0.90, cy - hh * 0.58, cx, cy - hh);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSamovarOgeeArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.46);
      ctx.lineWidth = 18;
      traceSamovarOgeeArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceSamovarOgeeArch(halfW * 0.90, halfH * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "emerald_qandil_halo_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W * 0.60, H * 0.60);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.24;
    const pulse = Math.sin(u * Math.PI);
    const traceQandilStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const lobes = 10;
      for (let i = 0; i < lobes * 2; i++) {
        const a = (i / (lobes * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceQandilStar(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.46);
      ctx.lineWidth = 17;
      traceQandilStar(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.66);
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "cedar_mihrab_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.64 * ease;
    const halfH = H * 0.64 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceCedarMihrab = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.92, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.34, cx - hw * 0.92, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceCedarMihrab(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.46);
      ctx.lineWidth = 17;
      traceCedarMihrab(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFFBEB", pulse * 0.64);
      ctx.lineWidth = 5.0;
      traceCedarMihrab(halfW * 0.90, halfH * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "turquoise_fanous_star_prism") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W * 0.58, H * 0.60);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.25;
    const pulse = Math.sin(u * Math.PI);
    const traceFanousStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const pts = 8;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceFanousStar(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.48);
      ctx.lineWidth = 18;
      traceFanousStar(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceFanousStar(r * 0.90, rot);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "clepsydra_sand_gold_iris") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = ease * maxR;
    const pulse = Math.sin(u * Math.PI);
    const traceSandIris = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const lobe = 1 - 0.12 * Math.cos(a * 2) * pulse + 0.04 * Math.sin(a * 10 + u * Math.PI * 2) * pulse;
        const px = cx + Math.cos(a) * rad * lobe;
        const py = cy + Math.sin(a) * rad * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceSandIris(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.46);
      ctx.lineWidth = 18;
      traceSandIris(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFFBEB", pulse * 0.64);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "shamsa_gold_rosette_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * ease;
    const rot = ease * 0.44;
    const pulse = Math.sin(u * Math.PI);
    const traceShamsaStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.68;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceShamsaStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceShamsaStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DC", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceShamsaStar(rad * 0.84, -rot * 0.5);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mishkat_amber_dome_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMishkatDome = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.92, cy - hh * 0.56, cx + hw * 1.06, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.34, cx - hw * 0.92, cy - hh * 0.56, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceMishkatDome(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceMishkatDome(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF4CC", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceMishkatDome(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sapphire_qandil_star_prism") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W * 0.58, H * 0.60);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.25;
    const pulse = Math.sin(u * Math.PI);
    const traceSapphireStar = (rad: number, angleOff: number) => {
      ctx.beginPath();
      const pts = 8;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2 + angleOff;
        const rr = i % 2 === 0 ? rad : rad * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceSapphireStar(r, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceSapphireStar(r, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceSapphireStar(r * 0.90, rot);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "orrery_meridian_gold_iris") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.38;
    const pulse = Math.sin(u * Math.PI);
    const traceOrreryIris = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2 + rot;
        const lobe = 1 + 0.08 * Math.cos(a * 4) * pulse;
        const px = cx + Math.cos(a) * rad * lobe;
        const py = cy + Math.sin(a) * rad * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceOrreryIris(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.46);
      ctx.lineWidth = 18;
      traceOrreryIris(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#93C5FD", pulse * 0.56);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.86, r * 0.38, rot, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "jade_mishkat_emerald_prism") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxW = W * 0.62;
    const maxH = H * 0.64;
    const hw = ease * maxW;
    const hh = ease * maxH;
    const pulse = Math.sin(u * Math.PI);
    const traceJadeArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh * 1.06);
      ctx.quadraticCurveTo(cx + rw * 0.88, cy - rh * 0.48, cx + rw, cy + rh * 0.28);
      ctx.lineTo(cx + rw, cy + rh * 1.04);
      ctx.lineTo(cx - rw, cy + rh * 1.04);
      ctx.lineTo(cx - rw, cy + rh * 0.28);
      ctx.quadraticCurveTo(cx - rw * 0.88, cy - rh * 0.48, cx, cy - rh * 1.06);
      ctx.closePath();
    };
    if (hw > 2 && hh > 2) {
      ctx.save();
      traceJadeArch(hw, hh);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && hw > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.50);
      ctx.lineWidth = 18;
      traceJadeArch(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceJadeArch(hw * 0.92, hh * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "lapis_folio_gold_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxW = W * 0.56;
    const maxH = H * 0.56;
    const hw = ease * maxW;
    const hh = ease * maxH;
    const pulse = Math.sin(u * Math.PI);
    const notch = hh * 0.14 * pulse;
    const traceFolio = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - rw, cy - rh);
      ctx.lineTo(cx, cy - rh + notch);
      ctx.lineTo(cx + rw, cy - rh);
      ctx.lineTo(cx + rw, cy + rh);
      ctx.lineTo(cx, cy + rh - notch);
      ctx.lineTo(cx - rw, cy + rh);
      ctx.closePath();
    };
    if (hw > 2 && hh > 2) {
      ctx.save();
      traceFolio(hw, hh);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && hw > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceFolio(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceFolio(hw * 0.92, hh * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "samarkand_lapis_star_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * ease;
    const rot = ease * 0.42;
    const pulse = Math.sin(u * Math.PI);
    const traceSamarkandStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceSamarkandStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#60A5FA", pulse * 0.46);
      ctx.lineWidth = 18;
      traceSamarkandStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceSamarkandStar(rad * 0.84, -rot * 0.5);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qayrawan_mihrab_amber_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceQayrawanArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.54, cx + hw * 1.06, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.54, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceQayrawanArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceQayrawanArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DC", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceQayrawanArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "bukhara_turquoise_star_prism") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.68;
    const rad = maxR * ease;
    const rot = ease * 0.46;
    const pulse = Math.sin(u * Math.PI);
    const traceBukharaStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceBukharaStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.48);
      ctx.lineWidth = 18;
      traceBukharaStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.70);
      ctx.lineWidth = 5.5;
      traceBukharaStar(rad * 0.86, -rot * 0.5);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "cordoba_amber_colonnade_curtain") {
    const cx = W * 0.5;
    const halfGap = W * 0.58 * ease;
    const bow = W * 0.11 * Math.sin(u * Math.PI);
    const pulse = Math.sin(u * Math.PI);
    const traceCordobaCurtain = (g: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - g, 0);
      ctx.lineTo(cx + g, 0);
      ctx.quadraticCurveTo(cx + g + bow, H * 0.5, cx + g, H);
      ctx.lineTo(cx - g, H);
      ctx.quadraticCurveTo(cx - g - bow, H * 0.5, cx - g, 0);
      ctx.closePath();
    };
    if (halfGap > 2) {
      ctx.save();
      traceCordobaCurtain(halfGap);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfGap > 4) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(cx - halfGap, 0);
      ctx.quadraticCurveTo(cx - halfGap - bow, H * 0.5, cx - halfGap, H);
      ctx.moveTo(cx + halfGap, 0);
      ctx.quadraticCurveTo(cx + halfGap + bow, H * 0.5, cx + halfGap, H);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DC", pulse * 0.68);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(cx - halfGap * 0.92, 0);
      ctx.quadraticCurveTo(cx - halfGap * 0.92 - bow * 0.85, H * 0.5, cx - halfGap * 0.92, H);
      ctx.moveTo(cx + halfGap * 0.92, 0);
      ctx.quadraticCurveTo(cx + halfGap * 0.92 + bow * 0.85, H * 0.5, cx + halfGap * 0.92, H);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "emerald_fanous_prism_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.34;
    const pulse = Math.sin(u * Math.PI);
    const traceFanousPrism = (rad: number) => {
      ctx.beginPath();
      const sides = 8;
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2 + rot;
        const facet = 1 + 0.08 * Math.cos(a * 4) * pulse;
        const px = cx + Math.cos(a) * rad * facet;
        const py = cy + Math.sin(a) * rad * facet;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceFanousPrism(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.48);
      ctx.lineWidth = 18;
      traceFanousPrism(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.58);
      ctx.lineWidth = 5;
      traceFanousPrism(r * 0.94);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qibla_armillary_meridian_sweep") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W * 0.56, H * 0.58);
    const r = ease * maxR;
    const rot = ease * Math.PI * 0.42;
    const pulse = Math.sin(u * Math.PI);
    const traceArmillaryIris = (rad: number) => {
      ctx.beginPath();
      const segs = 40;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2 + rot;
        const lobe = 1 + 0.07 * Math.cos(a * 4) * pulse;
        const px = cx + Math.cos(a) * rad * lobe;
        const py = cy + Math.sin(a) * rad * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (r > 2) {
      ctx.save();
      traceArmillaryIris(r);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && r > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceArmillaryIris(r);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.56);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.86, r * 0.36, rot, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "cordoba_crescent_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * ease;
    const rot = ease * 0.44;
    const pulse = Math.sin(u * Math.PI);
    const traceCordobaStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.74;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceCordobaStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceCordobaStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceCordobaStar(rad * 0.85, -rot * 0.5);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "cordoba_marquetry_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceCordobaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.54, cx + hw * 1.06, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.06, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.54, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceCordobaArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#5EEAD4", pulse * 0.44);
      ctx.lineWidth = 18;
      traceCordobaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceCordobaArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  // Pass 44 (66f @ 60fps): Cordoba Alabaster Prism Reveal — horseshoe arch alabaster aperture with dual gold/cream prism rim
  if (kind === "cordoba_alabaster_prism_reveal") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.62 * ease;
    const hh = H * 0.64 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceCordobaArch = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh * 1.04);
      ctx.bezierCurveTo(cx + rw * 0.98, cy - rh * 0.58, cx + rw * 1.06, cy + rh * 0.24, cx + rw * 0.64, cy + rh * 0.68);
      ctx.lineTo(cx + rw * 0.64, cy + rh * 1.02);
      ctx.lineTo(cx - rw * 0.64, cy + rh * 1.02);
      ctx.lineTo(cx - rw * 0.64, cy + rh * 0.68);
      ctx.bezierCurveTo(cx - rw * 1.06, cy + rh * 0.24, cx - rw * 0.98, cy - rh * 0.58, cx, cy - rh * 1.04);
      ctx.closePath();
    };
    if (hw > 2 && hh > 2) {
      ctx.save();
      traceCordobaArch(hw, hh);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && hw > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FEF3C7", pulse * 0.52);
      ctx.lineWidth = 18;
      traceCordobaArch(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceCordobaArch(hw * 0.91, hh * 0.91);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  // Pass 44 (66f @ 60fps): Marquetry Gold Arch Curtain — 8-fold inlaid marquetry star portal expanding cleanly from center
  if (kind === "marquetry_gold_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const rot = ease * 0.40;
    const pulse = Math.sin(u * Math.PI);
    const traceMarquetry = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.68;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceMarquetry(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.48);
      ctx.lineWidth = 18;
      traceMarquetry(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FFF8DC", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceMarquetry(rad * 0.86, -rot * 0.45);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qarawiyyin_bronze_fanous_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * ease;
    const rot = ease * 0.46;
    const pulse = Math.sin(u * Math.PI);
    const traceQarawiyyinFanous = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceQarawiyyinFanous(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceQarawiyyinFanous(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceQarawiyyinFanous(rad * 0.86, -rot * 0.45);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "fez_zellige_courtyard_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceZelligeDiamondArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceZelligeDiamondArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.46);
      ctx.lineWidth = 18;
      traceZelligeDiamondArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceZelligeDiamondArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "alhambra_pierced_amber_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const rot = ease * 0.50;
    const pulse = Math.sin(u * Math.PI);
    const traceAlhambraStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.73;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceAlhambraStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceAlhambraStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceAlhambraStar(rad * 0.87, -rot * 0.42);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "granada_courtyard_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * ease;
    const halfH = H * 0.65 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceGranadaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.05);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.56, cx + hw * 1.03, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.03, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.56, cx, cy - hh * 1.05);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceGranadaArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.46);
      ctx.lineWidth = 18;
      traceGranadaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceGranadaArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  // Pass 49 (72f @ 60fps): Fez Emerald Octagram Portal — centered 8-fold emerald-gold octagram iris with dual rim sheen
  if (kind === "fez_emerald_octagram_portal") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const rot = ease * 0.36;
    const pulse = Math.sin(u * Math.PI);
    const traceFezPortal = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.69;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceFezPortal(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.50);
      ctx.lineWidth = 18;
      traceFezPortal(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceFezPortal(rad * 0.87, -rot * 0.42);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  // Pass 49 (72f @ 60fps): Qayrawan Arch Lantern Curtain — centered pointed Maghribi horseshoe arch reveal with teal-gold rim
  if (kind === "qayrawan_arch_lantern_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const hw = W * 0.62 * ease;
    const hh = H * 0.64 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceQayrawanPortal = (rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh * 1.04);
      ctx.bezierCurveTo(cx + rw * 0.96, cy - rh * 0.56, cx + rw * 1.04, cy + rh * 0.24, cx + rw * 0.62, cy + rh * 0.68);
      ctx.lineTo(cx + rw * 0.62, cy + rh * 1.02);
      ctx.lineTo(cx - rw * 0.62, cy + rh * 1.02);
      ctx.lineTo(cx - rw * 0.62, cy + rh * 0.68);
      ctx.bezierCurveTo(cx - rw * 1.04, cy + rh * 0.24, cx - rw * 0.96, cy - rh * 0.56, cx, cy - rh * 1.04);
      ctx.closePath();
    };
    if (hw > 2 && hh > 2) {
      ctx.save();
      traceQayrawanPortal(hw, hh);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && hw > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#5EEAD4", pulse * 0.48);
      ctx.lineWidth = 18;
      traceQayrawanPortal(hw, hh);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceQayrawanPortal(hw * 0.90, hh * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "alhambra_cobalt_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.66;
    const rad = maxR * ease;
    const rot = ease * 0.44;
    const pulse = Math.sin(u * Math.PI);
    const traceAlhambraQandil = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceAlhambraQandil(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceAlhambraQandil(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceAlhambraQandil(rad * 0.86, -rot * 0.45);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "isfahan_turquoise_vault_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceIsfahanVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceIsfahanVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.46);
      ctx.lineWidth = 18;
      traceIsfahanVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceIsfahanVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sultan_hassan_amber_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceQandilStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const ang = (i / pts) * Math.PI * 2 - Math.PI / 2 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceQandilStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.50);
      ctx.lineWidth = 18;
      traceQandilStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF3C7", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceQandilStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "samarkand_lapis_muqarnas_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSamarkandVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSamarkandVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceSamarkandVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceSamarkandVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qayrawan_chandelier_amber_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const rot = ease * 0.52;
    const pulse = Math.sin(u * Math.PI);
    const traceQayrawanStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceQayrawanStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D99B2B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceQayrawanStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceQayrawanStar(rad * 0.87, -rot * 0.42);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "samarkand_observatory_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * ease;
    const halfH = H * 0.65 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSamarkandArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.05);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.56, cx + hw * 1.03, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.03, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.56, cx, cy - hh * 1.05);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSamarkandArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.46);
      ctx.lineWidth = 18;
      traceSamarkandArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceSamarkandArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }


  // Pass 53 (78f @ 60fps): Qayrawan Amber Qandil Bloom — strict corner-isolated 16-vertex amber-jade medallion reveal
  if (kind === "qayrawan_amber_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const maxR = Math.hypot(W, H) * 0.62;
    const rad = maxR * ease;
    const rot = ease * 0.42;
    const pulse = Math.sin(u * Math.PI);
    const traceQayrawanQandil = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceQayrawanQandil(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.48);
      ctx.lineWidth = 18;
      traceQayrawanQandil(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#5EEAD4", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceQayrawanQandil(rad * 0.86, -rot * 0.45);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  // Pass 53 (78f @ 60fps): Bukhara Turquoise Arch Curtain — strict corner-isolated pointed Bukhara sanctuary vault veil
  if (kind === "bukhara_turquoise_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceBukharaCurtain = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceBukharaCurtain(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.48);
      ctx.lineWidth = 18;
      traceBukharaCurtain(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceBukharaCurtain(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "medina_qandil_golden_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.58;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceQandilIris = (r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8 + (1 - ease) * 0.35;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceQandilIris(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.50);
      ctx.lineWidth = 18;
      traceQandilIris(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceQandilIris(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "konya_seljuk_vault_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.64 * ease;
    const halfH = H * 0.64 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKonyaVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.04);
      ctx.bezierCurveTo(cx + hw * 0.92, cy - hh * 0.54, cx + hw * 1.02, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.02, cy + hh * 0.34, cx - hw * 0.92, cy - hh * 0.54, cx, cy - hh * 1.04);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceKonyaVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceKonyaVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceKonyaVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "iznik_cobalt_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const rot = ease * 0.50;
    const pulse = Math.sin(u * Math.PI);
    const traceIznikStar = (r: number, ang: number) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ang;
        const rr = i % 2 === 0 ? r : r * 0.72;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceIznikStar(rad, rot);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.48);
      ctx.lineWidth = 18;
      traceIznikStar(rad, rot);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.66);
      ctx.lineWidth = 5.5;
      traceIznikStar(rad * 0.87, -rot * 0.42);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "damascus_pearl_muqarnas_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * ease;
    const halfH = H * 0.65 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceDamascusArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.05);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.56, cx + hw * 1.03, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.03, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.56, cx, cy - hh * 1.05);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceDamascusArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#E2E8F0", pulse * 0.46);
      ctx.lineWidth = 18;
      traceDamascusArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.64);
      ctx.lineWidth = 5.5;
      traceDamascusArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "cordoba_mezquita_bronze_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceCordobaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.20;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceCordobaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.50);
      ctx.lineWidth = 18;
      traceCordobaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF3C7", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceCordobaStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "damascus_emerald_mihrab_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceDamascusVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceDamascusVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.48);
      ctx.lineWidth = 18;
      traceDamascusVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceDamascusVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "alquds_olive_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceAlqudsStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.20;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceAlqudsStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#65A30D", pulse * 0.50);
      ctx.lineWidth = 18;
      traceAlqudsStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceAlqudsStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "maragheh_meridian_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMaraghehVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceMaraghehVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#818CF8", pulse * 0.48);
      ctx.lineWidth = 18;
      traceMaraghehVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceMaraghehVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tlemcen_turquoise_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTlemcenStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.22;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTlemcenStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.52);
      ctx.lineWidth = 18;
      traceTlemcenStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceTlemcenStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "toledo_celestial_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceToledoVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceToledoVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.48);
      ctx.lineWidth = 18;
      traceToledoVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceToledoVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }
  if (kind === "edirne_tulip_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceEdirneTulipStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.22;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceEdirneTulipStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.52);
      ctx.lineWidth = 18;
      traceEdirneTulipStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceEdirneTulipStar(rad * 0.89);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "palermo_meridian_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const tracePalermoArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.98, cy - hh * 0.48, cx + hw * 1.02, cy + hh * 0.38, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.02, cy + hh * 0.38, cx - hw * 0.98, cy - hh * 0.48, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      tracePalermoArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.48);
      ctx.lineWidth = 18;
      tracePalermoArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.70);
      ctx.lineWidth = 5.5;
      tracePalermoArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }


  if (kind === "tlemcen_amber_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTlemcenStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.79;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTlemcenStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.50);
      ctx.lineWidth = 18;
      traceTlemcenStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceTlemcenStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "fustat_astrolabe_meridian_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceFustatVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceFustatVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.48);
      ctx.lineWidth = 18;
      traceFustatVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceFustatVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "marrakech_koutoubia_lantern_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKoutoubiaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.26;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceKoutoubiaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#EA580C", pulse * 0.50);
      ctx.lineWidth = 18;
      traceKoutoubiaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceKoutoubiaStar(rad * 0.89);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "merv_armillary_celestial_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMervVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.95, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.95, cy - hh * 0.50, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceMervVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceMervVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 5.5;
      traceMervVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tabriz_cobalt_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTabrizStar = (r: number) => {
      const pts = 20;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.81;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTabrizStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#1D4ED8", pulse * 0.54);
      ctx.lineWidth = 19;
      traceTabrizStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.44);
      ctx.lineWidth = 9;
      traceTabrizStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.74);
      ctx.lineWidth = 5.2;
      traceTabrizStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "merv_sanjar_dome_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.65 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMervDome = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.94, cy - hh * 0.56, cx + hw * 1.05, cy + hh * 0.34, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.34, cx - hw * 0.94, cy - hh * 0.56, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceMervDome(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2563EB", pulse * 0.50);
      ctx.lineWidth = 18;
      traceMervDome(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.70);
      ctx.lineWidth = 5.5;
      traceMervDome(halfW * 0.89, halfH * 0.89);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "yazd_turquoise_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceYazdStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.79;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceYazdStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.52);
      ctx.lineWidth = 18;
      traceYazdStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceYazdStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "merv_seljuk_meridian_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMervVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceMervVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.48);
      ctx.lineWidth = 18;
      traceMervVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.70);
      ctx.lineWidth = 5.5;
      traceMervVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "multan_cobalt_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMultanStar = (r: number) => {
      const pts = 18;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceMultanStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2563EB", pulse * 0.52);
      ctx.lineWidth = 18;
      traceMultanStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceMultanStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "khiva_turquoise_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKhivaVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceKhivaVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.50);
      ctx.lineWidth = 18;
      traceKhivaVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceKhivaVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "seville_amber_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSevilleStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceSevilleStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.52);
      ctx.lineWidth = 18;
      traceSevilleStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceSevilleStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "khiva_turquoise_meridian_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKhivaVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceKhivaVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.50);
      ctx.lineWidth = 18;
      traceKhivaVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceKhivaVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "zanzibar_coral_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceZanzibarStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceZanzibarStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.52);
      ctx.lineWidth = 18;
      traceZanzibarStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceZanzibarStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sivas_turquoise_muqarnas_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSivasVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSivasVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0EA5E9", pulse * 0.50);
      ctx.lineWidth = 18;
      traceSivasVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceSivasVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sivas_turquoise_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSivasSunburst = (r: number) => {
      const pts = 20;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.26;
        const rr = i % 2 === 0 ? r : r * 0.80;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceSivasSunburst(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.54);
      ctx.lineWidth = 18;
      traceSivasSunburst(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceSivasSunburst(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "ghardaia_oasis_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceGhardaiaVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceGhardaiaVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.50);
      ctx.lineWidth = 18;
      traceGhardaiaVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceGhardaiaVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kilwa_coral_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKilwaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.79;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceKilwaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.54);
      ctx.lineWidth = 20;
      traceKilwaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.78);
      ctx.lineWidth = 6;
      traceKilwaStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "balkh_lapis_muqarnas_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceBalkhVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceBalkhVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.50);
      ctx.lineWidth = 18;
      traceBalkhVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.72);
      ctx.lineWidth = 5.5;
      traceBalkhVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tunis_zaytuna_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceZaytunaStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.26;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceZaytunaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.54);
      ctx.lineWidth = 20;
      traceZaytunaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.78);
      ctx.lineWidth = 6;
      traceZaytunaStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "qazvin_cobalt_muqarnas_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceQazvinVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceQazvinVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.50);
      ctx.lineWidth = 18;
      traceQazvinVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceQazvinVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "meknes_emerald_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMeknesStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.79;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceMeknesStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#059669", pulse * 0.54);
      ctx.lineWidth = 18;
      traceMeknesStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceMeknesStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kano_sahel_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKanoVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceKanoVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#4F46E5", pulse * 0.50);
      ctx.lineWidth = 18;
      traceKanoVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceKanoVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "nablus_olive_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceNablusStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.24;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceNablusStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#65A30D", pulse * 0.52);
      ctx.lineWidth = 20;
      traceNablusStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.78);
      ctx.lineWidth = 6;
      traceNablusStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "shibam_lime_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceShibamVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.06);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.52, cx + hw * 1.04, cy + hh * 0.36, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.04, cy + hh * 0.36, cx - hw * 0.96, cy - hh * 0.52, cx, cy - hh * 1.06);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceShibamVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.50);
      ctx.lineWidth = 18;
      traceShibamVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceShibamVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tetouan_turquoise_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTetouanStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.28;
        const rr = i % 2 === 0 ? r : r * 0.79;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTetouanStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.54);
      ctx.lineWidth = 18;
      traceTetouanStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceTetouanStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sohar_maritime_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSoharVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSoharVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0F766E", pulse * 0.50);
      ctx.lineWidth = 18;
      traceSoharVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceSoharVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sfax_aghlabid_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.65;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSfaxStar = (r: number) => {
      const pts = 16;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.26;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceSfaxStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.52);
      ctx.lineWidth = 20;
      traceSfaxStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FEF08A", pulse * 0.78);
      ctx.lineWidth = 6;
      traceSfaxStar(rad * 0.90);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "prizren_filigree_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const tracePrizrenVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      tracePrizrenVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#CBD5E1", pulse * 0.48);
      ctx.lineWidth = 18;
      tracePrizrenVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F7CE68", pulse * 0.76);
      ctx.lineWidth = 5.5;
      tracePrizrenVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sheki_prism_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceShekiStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceShekiStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.54);
      ctx.lineWidth = 18;
      traceShekiStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2563EB", pulse * 0.44);
      ctx.lineWidth = 10;
      traceShekiStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceShekiStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "derbent_limestone_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceDerbentVault = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceDerbentVault(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#CBBFA8", pulse * 0.52);
      ctx.lineWidth = 18;
      traceDerbentVault(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceDerbentVault(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "thatta_cobalt_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceThattaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceThattaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#06B6D4", pulse * 0.54);
      ctx.lineWidth = 18;
      traceThattaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#1D4ED8", pulse * 0.44);
      ctx.lineWidth = 10;
      traceThattaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceThattaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "berat_limestone_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceBeratArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceBeratArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#E2D6C0", pulse * 0.52);
      ctx.lineWidth = 18;
      traceBeratArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceBeratArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "bijapur_emerald_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceBijapurStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceBijapurStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.54);
      ctx.lineWidth = 18;
      traceBijapurStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 10;
      traceBijapurStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceBijapurStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "travnik_walnut_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTravnikArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceTravnikArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.52);
      ctx.lineWidth = 18;
      traceTravnikArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.74);
      ctx.lineWidth = 5.5;
      traceTravnikArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "golconda_emerald_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceGolcondaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceGolcondaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.54);
      ctx.lineWidth = 18;
      traceGolcondaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 10;
      traceGolcondaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceGolcondaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kazan_limestone_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKazanArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceKazanArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#E2E8F0", pulse * 0.52);
      ctx.lineWidth = 18;
      traceKazanArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceKazanArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mombasa_coral_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMombasaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceMombasaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.54);
      ctx.lineWidth = 18;
      traceMombasaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.44);
      ctx.lineWidth = 10;
      traceMombasaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceMombasaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "shumen_tombul_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceShumenArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceShumenArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.52);
      ctx.lineWidth = 18;
      traceShumenArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceShumenArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "taza_bronze_chandelier_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTazaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTazaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.54);
      ctx.lineWidth = 18;
      traceTazaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.44);
      ctx.lineWidth = 10;
      traceTazaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceTazaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "gaziantep_copper_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceGaziantepArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceGaziantepArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.52);
      ctx.lineWidth = 18;
      traceGaziantepArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceGaziantepArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "essaouira_sapphire_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceEssaouiraStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceEssaouiraStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0284C7", pulse * 0.54);
      ctx.lineWidth = 18;
      traceEssaouiraStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.44);
      ctx.lineWidth = 10;
      traceEssaouiraStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceEssaouiraStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "safranbolu_saffron_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSafranboluArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSafranboluArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.54);
      ctx.lineWidth = 18;
      traceSafranboluArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceSafranboluArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "malacca_jade_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMalaccaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceMalaccaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.54);
      ctx.lineWidth = 18;
      traceMalaccaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 10;
      traceMalaccaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceMalaccaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "rabat_hassan_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceRabatArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceRabatArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2563EB", pulse * 0.52);
      ctx.lineWidth = 18;
      traceRabatArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceRabatArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }
  if (kind === "ahmadabad_jali_chandelier_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceAhmadabadStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceAhmadabadStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.54);
      ctx.lineWidth = 18;
      traceAhmadabadStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#3B82F6", pulse * 0.42);
      ctx.lineWidth = 10;
      traceAhmadabadStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceAhmadabadStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "ohrid_saffron_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceOhridArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceOhridArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#FBBF24", pulse * 0.52);
      ctx.lineWidth = 18;
      traceOhridArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#14B8A6", pulse * 0.66);
      ctx.lineWidth = 6.0;
      traceOhridArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }


  if (kind === "turpan_ochre_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTurpanStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTurpanStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.54);
      ctx.lineWidth = 18;
      traceTurpanStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.44);
      ctx.lineWidth = 10;
      traceTurpanStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceTurpanStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "skopje_mustafa_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSkopjeArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSkopjeArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#C2410C", pulse * 0.54);
      ctx.lineWidth = 18;
      traceSkopjeArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceSkopjeArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "aceh_emerald_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceAcehStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceAcehStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.54);
      ctx.lineWidth = 18;
      traceAcehStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 10;
      traceAcehStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceAcehStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "chefchaouen_indigo_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceChefchaouenArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceChefchaouenArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.52);
      ctx.lineWidth = 18;
      traceChefchaouenArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceChefchaouenArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kutahya_cobalt_chandelier_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKutahyaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceKutahyaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2563EB", pulse * 0.54);
      ctx.lineWidth = 18;
      traceKutahyaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#E11D48", pulse * 0.40);
      ctx.lineWidth = 10;
      traceKutahyaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceKutahyaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "shkodra_stone_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceShkodraArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceShkodraArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.52);
      ctx.lineWidth = 18;
      traceShkodraArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#2DD4BF", pulse * 0.66);
      ctx.lineWidth = 6.0;
      traceShkodraArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }


  if (kind === "jaunpur_atala_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceJaunpurStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceJaunpurStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0F766E", pulse * 0.54);
      ctx.lineWidth = 18;
      traceJaunpurStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.44);
      ctx.lineWidth = 10;
      traceJaunpurStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceJaunpurStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "bitola_ishak_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceBitolaArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceBitolaArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#B45309", pulse * 0.54);
      ctx.lineWidth = 18;
      traceBitolaArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceBitolaArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tripoli_emerald_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTripoliStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTripoliStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#059669", pulse * 0.54);
      ctx.lineWidth = 18;
      traceTripoliStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#34D399", pulse * 0.44);
      ctx.lineWidth = 10;
      traceTripoliStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceTripoliStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "oualata_sahara_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceOualataArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceOualataArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.52);
      ctx.lineWidth = 18;
      traceOualataArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceOualataArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "xian_celadon_chandelier_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceXianStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceXianStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.54);
      ctx.lineWidth = 18;
      traceXianStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#6EE7B7", pulse * 0.44);
      ctx.lineWidth = 10;
      traceXianStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceXianStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "vidin_danube_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceVidinArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceVidinArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.52);
      ctx.lineWidth = 18;
      traceVidinArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceVidinArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mandu_sandstone_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceManduStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.32;
        const rr = i % 2 === 0 ? r : r * 0.77;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceManduStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#B91C1C", pulse * 0.54);
      ctx.lineWidth = 18;
      traceManduStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.44);
      ctx.lineWidth = 10;
      traceManduStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceManduStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tetovo_painted_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTetovoArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceTetovoArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0D9488", pulse * 0.52);
      ctx.lineWidth = 18;
      traceTetovoArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceTetovoArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "gulbarga_sanctuary_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceGulbargaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceGulbargaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0F766E", pulse * 0.54);
      ctx.lineWidth = 18;
      traceGulbargaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.46);
      ctx.lineWidth = 10;
      traceGulbargaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceGulbargaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "samokov_bayrakli_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSamokovArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSamokovArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#1E40AF", pulse * 0.52);
      ctx.lineWidth = 18;
      traceSamokovArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceSamokovArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "hebron_cobalt_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceHebronStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceHebronStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#1D4ED8", pulse * 0.54);
      ctx.lineWidth = 18;
      traceHebronStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.46);
      ctx.lineWidth = 10;
      traceHebronStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceHebronStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "kardzhali_rhodope_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceKardzhaliArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceKardzhaliArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0F766E", pulse * 0.52);
      ctx.lineWidth = 18;
      traceKardzhaliArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceKardzhaliArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "alanya_terracotta_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceAlanyaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceAlanyaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#C2410C", pulse * 0.54);
      ctx.lineWidth = 18;
      traceAlanyaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F59E0B", pulse * 0.46);
      ctx.lineWidth = 10;
      traceAlanyaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceAlanyaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "haskovo_eski_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceHaskovoArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceHaskovoArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#B45309", pulse * 0.52);
      ctx.lineWidth = 18;
      traceHaskovoArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceHaskovoArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "hyderabad_charminar_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceHyderabadStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceHyderabadStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0F766E", pulse * 0.54);
      ctx.lineWidth = 18;
      traceHyderabadStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.46);
      ctx.lineWidth = 10;
      traceHyderabadStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceHyderabadStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "sliven_balkan_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSlivenArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSlivenArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#047857", pulse * 0.52);
      ctx.lineWidth = 18;
      traceSlivenArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceSlivenArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "elbasan_walnut_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceElbasanStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceElbasanStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#047857", pulse * 0.54);
      ctx.lineWidth = 18;
      traceElbasanStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.46);
      ctx.lineWidth = 10;
      traceElbasanStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceElbasanStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "stara_zagora_eski_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceStaraZagoraArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceStaraZagoraArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#9F1239", pulse * 0.52);
      ctx.lineWidth = 18;
      traceStaraZagoraArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE68A", pulse * 0.72);
      ctx.lineWidth = 6.0;
      traceStaraZagoraArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "mahdia_sapphire_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceMahdiaStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.30;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceMahdiaStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#2563EB", pulse * 0.54);
      ctx.lineWidth = 18;
      traceMahdiaStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#38BDF8", pulse * 0.46);
      ctx.lineWidth = 10;
      traceMahdiaStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceMahdiaStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "semnan_jameh_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceSemnanArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceSemnanArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#1D4ED8", pulse * 0.52);
      ctx.lineWidth = 18;
      traceSemnanArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.68);
      ctx.lineWidth = 6.0;
      traceSemnanArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "taroudant_ochre_qandil_bloom") {
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.hypot(W, H) * 0.64;
    const rad = maxR * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTaroudantStar = (r: number) => {
      const pts = 24;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.32;
        const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) {
      ctx.save();
      traceTaroudantStar(rad);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && rad > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#D97706", pulse * 0.54);
      ctx.lineWidth = 18;
      traceTaroudantStar(rad);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.48);
      ctx.lineWidth = 10;
      traceTaroudantStar(rad * 0.94);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76);
      ctx.lineWidth = 5.5;
      traceTaroudantStar(rad * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "termez_hadith_arch_curtain") {
    const cx = W * 0.5;
    const cy = H * 0.50;
    const halfW = W * 0.66 * ease;
    const halfH = H * 0.66 * ease;
    const pulse = Math.sin(u * Math.PI);
    const traceTermezArch = (hw: number, hh: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) {
      ctx.save();
      traceTermezArch(halfW, halfH);
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0284C7", pulse * 0.52);
      ctx.lineWidth = 18;
      traceTermezArch(halfW, halfH);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.70);
      ctx.lineWidth = 6.0;
      traceTermezArch(halfW * 0.88, halfH * 0.88);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) {
      const fin = smootherstep01((u - 0.96) / 0.04);
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    return;
  }

  if (kind === "tozeur_ochre_qandil_bloom") {
    const cx = W * 0.5; const cy = H * 0.48; const maxR = Math.hypot(W, H) * 0.64; const rad = maxR * ease; const pulse = Math.sin(u * Math.PI);
    const traceStar = (r: number) => {
      const pts = 24; ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + ease * 0.32; const rr = i % 2 === 0 ? r : r * 0.78;
        const px = cx + Math.cos(a) * rr; const py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    if (rad > 2) { ctx.save(); traceStar(rad); ctx.clip(); ctx.drawImage(offCanvas, 0, 0); ctx.restore(); }
    if (pulse > 0.004 && rad > 6) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#CA8A4A", pulse * 0.54); ctx.lineWidth = 18; traceStar(rad); ctx.stroke();
      ctx.strokeStyle = hexAlpha("#10B981", pulse * 0.48); ctx.lineWidth = 10; traceStar(rad * 0.94); ctx.stroke();
      ctx.strokeStyle = hexAlpha("#FDE047", pulse * 0.76); ctx.lineWidth = 5.5; traceStar(rad * 0.88); ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) { const fin = smootherstep01((u - 0.96) / 0.04); ctx.save(); ctx.globalAlpha = fin; ctx.drawImage(offCanvas, 0, 0); ctx.restore(); }
    return;
  }

  if (kind === "osh_fergana_arch_curtain") {
    const cx = W * 0.5; const cy = H * 0.50; const halfW = W * 0.66 * ease; const halfH = H * 0.66 * ease; const pulse = Math.sin(u * Math.PI);
    const traceArch = (hw: number, hh: number) => {
      ctx.beginPath(); ctx.moveTo(cx, cy - hh * 1.07);
      ctx.bezierCurveTo(cx + hw * 0.96, cy - hh * 0.50, cx + hw * 1.05, cy + hh * 0.35, cx, cy + hh);
      ctx.bezierCurveTo(cx - hw * 1.05, cy + hh * 0.35, cx - hw * 0.96, cy - hh * 0.50, cx, cy - hh * 1.07);
      ctx.closePath();
    };
    if (halfW > 2 && halfH > 2) { ctx.save(); traceArch(halfW, halfH); ctx.clip(); ctx.drawImage(offCanvas, 0, 0); ctx.restore(); }
    if (pulse > 0.004 && halfW > 6) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = hexAlpha("#0369A1", pulse * 0.52); ctx.lineWidth = 18; traceArch(halfW, halfH); ctx.stroke();
      ctx.strokeStyle = hexAlpha("#F5C76B", pulse * 0.70); ctx.lineWidth = 6.0; traceArch(halfW * 0.88, halfH * 0.88); ctx.stroke();
      ctx.restore();
    }
    if (u > 0.96) { const fin = smootherstep01((u - 0.96) / 0.04); ctx.save(); ctx.globalAlpha = fin; ctx.drawImage(offCanvas, 0, 0); ctx.restore(); }
    return;
  }

  // Fallback crossfade
  ctx.save();
  ctx.globalAlpha = ease;
  ctx.drawImage(offCanvas, 0, 0);
  ctx.restore();
}
