/**
 * UNIFIED CREATIVE GENOME LEDGER — Cross-Engine Visual & Script Uniqueness Engine
 *
 * Enforces strict non-repetition across ALL animation & script engines:
 *   - Track A ("dawah"): Sabr 2D Worlds, Sabr Live Codegen, Dawah Autopilot, Google Flow
 *   - Track B ("nur_pazar"): Nur Pazar 2D Cinema, Nur Pazar Live Codegen, Nur Pazar Ad Composer
 *
 * Strictly separates namespaces (`creative_genome_dawah.json` vs `creative_genome_nur_pazar.json`)
 * to preserve the iron Shariah wall between Dawah and Commerce.
 */

import { mutateCollectionJson, readCollectionJson } from "./studio-db";
import { hammingHex } from "./generated-asset-cache";

export type CreativeChannel = "dawah" | "nur_pazar";

// ─────────────────────────────────────────────────────────────────────────────
// 6-AXIS VISUAL SHOT DNA TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type DawahLightingMoodId =
  | "fajr_indigo_gold"
  | "amber_desert_dusk"
  | "obsidian_emerald_night"
  | "misty_dawn_silver"
  | "warm_sandstone_noon"
  | "storm_cobalt_break"
  | "deep_sapphire_tahajjud"
  | "crimson_maghrib_glow"
  | "jade_sanctuary_calm"
  | "golden_asr_shadows"
  | "velvet_isha_indigo"
  | "saffron_sunrise_mist"
  | "cedar_forest_shade"
  | "moonlit_oasis_teal"
  | "bronze_mosque_lantern"
  | "silver_frost_fajr"
  | "turquoise_andalus_noon"
  | "amethyst_pre_fajr_horizon"
  | "lapis_iznik_twilight"
  | "warm_olive_harvest_gold"
  | "andalusian_myrtle_emerald"
  | "desert_caravanserai_brass"
  | "samarkand_turquoise_dusk"
  | "rhodope_pine_morning_mist"
  | "cordoba_crimson_amber_sunbeam"
  | "bosporus_misty_turquoise_dawn"
  | "kairouan_sandstone_fajr_gold"
  | "isfahan_cobalt_muqarnas_twilight"
  | "bukhara_terracotta_dusk_amber"
  | "mostar_emerald_river_fajr_mist"
  | "bukhara_terracotta_fajr_amber"
  | "selimiye_stained_glass_twilight"
  | "chefchaouen_indigo_twilight_lantern"
  | "lahore_sandstone_fajr_rose_gold"
  | "shumen_iznik_cobalt_spring_dawn"
  | "generalife_cypress_amber_dusk"
  | "rose_quartz_fajr_mist"
  | "emerald_qanat_subterranean"
  | "samarkand_lapis_dawn"
  | "wadi_rose_sandstone_ray"
  | "damascus_courtyard_amber_dawn"
  | "qayrawan_moonlit_indigo_mist"
  | "fez_carved_cedar_amber_dusk"
  | "alhambra_moonlit_marble_jade"
  | "alhambra_amber_courtyard_noon"
  | "medina_fajr_pearl_gold"
  | "cordoba_gold_mihrab_twilight"
  | "medina_fajr_alabaster_rose"
  | "granada_courtyard_rose_dawn"
  | "medina_palm_emerald_twilight"
  | "granada_rosewater_courtyard_dawn"
  | "samarkand_obsidian_astrolabe_night"
  | "damascus_jasmine_fajr_pearl"
  | "cordoba_olive_lantern_amber"
  | "granada_jasmine_courtyard_fajr"
  | "istanbul_bosphorus_amber_maghrib"
  | "damascus_jasmine_courtyard_twilight"
  | "qayrawan_ochre_mihrab_golden_hour"
  | "fez_blue_courtyard_dawn"
  | "kairouan_lantern_amber_isha"
  | "fez_cedar_courtyard_duha"
  | "medina_shadirvan_silver_fajr"
  | "fez_blue_zellige_fajr_mist"
  | "samarkand_amber_mihrab_dusk"
  | "cordoba_mihrab_gilded_dusk"
  | "samarkand_turquoise_fajr_mist"
  | "samarkand_amber_mashrabiya_asr"
  | "andalus_fountain_fajr_sapphire"
  | "andalusian_aqueduct_amber"
  | "candelabra_sanctuary_gold"
  | "alhambra_beacon_amber_night"
  | "medina_oasis_fajr_emerald"
  | "qayrawan_qandil_gold_isha"
  | "cordoba_ibrik_dawn_jade"
  | "fez_zellige_emerald_maghrib"
  | "damascus_marble_fajr_pearl"
  | "cordoba_zellige_twilight_teal"
  | "damascus_rosewater_dawn_amber"
  | "baghdad_brass_chandelier_isha"
  | "cordoba_pomegranate_courtyard_duha"
  | "samarkand_astrolabe_indigo_gold"
  | "granada_pomegranate_amber_dawn"
  | "fez_cobalt_ceramic_maghrib"
  | "seville_citrus_courtyard_fajr"
  | "cordoba_sabil_turquoise_gold"
  | "fez_kufic_parchment_amber"
  | "cordoba_cypress_fajr_emerald"
  | "damascus_dallah_amber_isha"
  | "granada_olive_terrace_fajr"
  | "fez_mabkhara_amber_twilight"
  | "kairouan_pearl_lantern_dusk"
  | "alhambra_blossom_marble_fajr"
  | "cordoba_fanous_starlight_isha"
  | "granada_myrtle_fountain_duha"
  | "damascus_turquoise_qandil_maghrib"
  | "bursa_samovar_courtyard_fajr"
  | "istanbul_imaret_hearth_amber"
  | "medina_sahn_rain_pearl"
  | "cordoba_scriptorium_gold_duha"
  | "damascus_fanous_amber_tahajjud"
  | "fez_scriptorium_gold_leaf_dawn"
  | "oasis_well_starlight_indigo"
  | "cordoba_shamsa_gold_duha"
  | "medina_mishkat_amber_isha"
  | "fez_cedar_atelier_golden_asr"
  | "qayrawan_emerald_qandil_isha"
  | "cordoba_turquoise_fanous_isha"
  | "fez_cedar_clepsydra_duha"
  | "sapphire_mihrab_tahajjud_glow"
  | "andalusian_rosewater_fajr_mist"
  | "granada_jade_mishkat_maghrib"
  | "samarkand_lapis_folio_fajr"
  | "samarkand_lapis_gold_duha"
  | "qayrawan_cedar_amber_maghrib"
  | "samarkand_emerald_fanous_tahajjud"
  | "damascus_saffron_courtyard_duha"
  | "cordoba_cedar_amber_sanctuary"
  | "andalus_turquoise_courtyard_dusk"
  | "bukhara_turquoise_dome_fajr"
  | "cordoba_amber_colonnade_maghrib"
  | "fez_qarawiyyin_turquoise_amber_dawn"
  | "aleppo_pomegranate_gold_courtyard"
  | "cordoba_alabaster_twilight_gold"
  | "baghdad_observatory_amber_lapis"
  | "fez_emerald_zellige_fajr"
  | "qayrawan_limestone_amber_maghrib"
  | "alhambra_amber_muqarnas"
  | "isfahan_saffron_turquoise"
  | "alhambra_cobalt_amber_courtyard"
  | "isfahan_turquoise_gold_vault"
  | "samarkand_lapis_gold_observatory"
  | "cairo_mamluk_amber_sanctuary"
  | "qayrawan_honey_teak_sanctuary"
  | "samarkand_lapis_meridian_twilight"
  | "qayrawan_amber_meridian_dusk"
  | "bukhara_turquoise_lapis_sanctuary"
  | "konya_turquoise_amber_sanctuary"
  | "baghdad_cobalt_lantern_observatory"
  | "iznik_turquoise_sanctuary_dawn"
  | "herat_lapis_amber_scriptorium"
  | "damascus_umayyad_emerald_dawn"
  | "cordoba_mezquita_crimson_gold_dusk"
  | "alquds_olive_limestone_fajr"
  | "maragheh_indigo_brass_observatory"
  | "toledo_sapphire_brass_twilight"
  | "sanaa_alabaster_sidr_dawn"
  | "sanaa_qamariya_amber_dawn"
  | "palermo_sapphire_astrolabe_night"
  | "fustat_nile_sapphire_brass_dusk"
  | "kashan_cobalt_luster_amber_dawn"
  | "merv_seljuk_turquoise_dusk"
  | "marrakech_koutoubia_saffron_twilight"
  | "tabriz_cobalt_gold_sanctuary"
  | "muscat_luban_amber_courtyard"
  | "yazd_badgir_amber_dusk"
  | "chinguetti_sahara_parchment_fajr"
  | "khiva_majolica_turquoise_fajr"
  | "mardin_artuqid_honey_stone_dusk"
  | "khiva_majolica_turquoise_twilight"
  | "tarim_hadrami_amber_fajr"
  | "sivas_gok_medrese_turquoise_fajr"
  | "zabid_lime_plaster_maghrib_gold"
  | "kashgar_jade_bazaar_emerald_fajr"
  | "lamu_coral_clove_lantern_dusk"
  | "samarra_malwiya_alabaster_dusk"
  | "kilwa_coral_emerald_twilight"
  | "qazvin_safavid_cobalt_dusk"
  | "mostar_neretva_emerald_twilight"
  | "balkh_lapis_observatory_dawn"
  | "meknes_emerald_zellij_dusk"
  | "divrigi_sandstone_amber_dawn"
  | "djerba_turquoise_moonlit_courtyard"
  | "ghazni_cobalt_marble_dawn"
  | "tetouan_turquoise_zellij_dusk"
  | "erzurum_basalt_turquoise_dawn"
  | "prizren_filigree_amber_dusk"
  | "bidar_silver_bidri_twilight"
  | "sheki_jewel_shebeke_sanctuary"
  | "diyarbakir_basalt_amber_twilight"
  | "thatta_cobalt_kashi_sanctuary"
  | "kayseri_tufa_turquoise_dawn"
  | "bijapur_basalt_emerald_sanctuary"
  | "turkistan_timurid_turquoise_twilight"
  | "golconda_emerald_deccan_sanctuary"
  | "baku_shirvanshah_caspian_amber_dusk"
  | "mombasa_coral_sea_emerald_fajr"
  | "nakhchivan_turquoise_brick_twilight"
  | "taza_bronze_qandil_sanctuary"
  | "shakhrisabz_majolica_gold_twilight"
  | "jeddah_coral_roshan_sanctuary"
  | "plovdiv_dzhumaya_balkan_amber_dusk"
  | "malacca_strait_jade_monsoon_fajr"
  | "ardabil_cobalt_sanctuary_twilight"
  | "ohrid_saffron_lantern_hearth"
  | "alula_sandstone_amber_observatory"
  | "skopje_mustafa_copper_sanctuary"
  | "razgrad_travertine_amber_dawn"
  | "chefchaouen_rif_indigo_twilight"
  | "ganja_turquoise_brick_dawn"
  | "kutahya_cobalt_sanctuary_glow"
  | "nain_stucco_fajr_gold"
  | "jaunpur_atala_pylon_amber"
  | "shumen_tombul_limestone_amber_dawn"
  | "oualata_sahara_indigo_dusk"
  | "hama_ablaq_amber_dawn"
  | "xian_celadon_sanctuary_glow"
  | "silistra_danube_amber_dawn"
  | "mahdia_sapphire_sanctuary_glow"
  | "zavareh_seljuk_stucco_gold"
  | "mandu_malwa_sandstone_crimson"
  | "ruse_danube_amber_twilight"
  | "taroudant_ochre_qandil_glow"
  | "bulgar_volga_limestone_dawn"
  | "gulbarga_deccan_vault_amber"
  | "kyustendil_fatih_amber_dawn"
  | "tozeur_oasis_ochre_lantern_glow"
  | "kardzhali_rhodope_copper_dawn"
  | "hebron_cobalt_sanctuary_dusk"
  | "zaragoza_alabaster_golden_dawn"
  | "alanya_terracotta_lantern_dusk"
  | "basra_limestone_gold_twilight"
  | "hyderabad_charminar_jade_nocturne"
  | "malaga_alcazaba_golden_dawn"
  | "elbasan_walnut_lantern_dusk";

export type NurPazarLightingMoodId =
  | "crisp_morning_latte"
  | "golden_hour_boulevard"
  | "cool_rainy_editorial"
  | "warm_boutique_amber"
  | "pastel_spring_breeze"
  | "espresso_velvet_evening"
  | "ocean_mint_daylight"
  | "nordic_clean_studio"
  | "terracotta_mediterranean"
  | "champagne_atelier_glow"
  | "midnight_urban_neon"
  | "lavender_dusk_terrace"
  | "warm_travertine_daylight"
  | "cobalt_twilight_boulevard"
  | "sage_botanical_daylight"
  | "warm_walnut_lounge_glow"
  | "japandi_oak_morning"
  | "harbor_breeze_azure"
  | "cacao_artisan_patisserie"
  | "mediterranean_citrus_sun"
  | "hinoki_tea_botanical_zen"
  | "cognac_saddle_leather_warmth"
  | "espresso_copper_roastery_glow"
  | "orangerie_glasshouse_sunlight"
  | "alpine_chalet_crisp_morning"
  | "terrazzo_warm_travertine_noon"
  | "nordic_fjord_cabin_morning"
  | "travertine_lounge_golden_hour"
  | "milan_verde_marble_editorial_glow"
  | "kyoto_hinoki_morning_sunbeam"
  | "milan_terrazzo_espresso_morning"
  | "geneva_lakefront_crisp_breeze"
  | "walnut_roastery_warmth"
  | "alpine_gondola_crystal"
  | "cocoa_patisserie_warmth"
  | "cedar_nordic_daylight";

export type LightingMoodId = DawahLightingMoodId | NurPazarLightingMoodId;

export const DAWAH_LIGHTING_MOODS: readonly DawahLightingMoodId[] = [
  "fajr_indigo_gold",
  "amber_desert_dusk",
  "obsidian_emerald_night",
  "misty_dawn_silver",
  "warm_sandstone_noon",
  "storm_cobalt_break",
  "deep_sapphire_tahajjud",
  "crimson_maghrib_glow",
  "jade_sanctuary_calm",
  "golden_asr_shadows",
  "velvet_isha_indigo",
  "saffron_sunrise_mist",
  "cedar_forest_shade",
  "moonlit_oasis_teal",
  "bronze_mosque_lantern",
  "silver_frost_fajr",
  "turquoise_andalus_noon",
  "amethyst_pre_fajr_horizon",
  "lapis_iznik_twilight",
  "warm_olive_harvest_gold",
  "andalusian_myrtle_emerald",
  "desert_caravanserai_brass",
  "samarkand_turquoise_dusk",
  "rhodope_pine_morning_mist",
  "cordoba_crimson_amber_sunbeam",
  "bosporus_misty_turquoise_dawn",
  "kairouan_sandstone_fajr_gold",
  "isfahan_cobalt_muqarnas_twilight",
  "bukhara_terracotta_dusk_amber",
  "mostar_emerald_river_fajr_mist",
  "bukhara_terracotta_fajr_amber",
  "selimiye_stained_glass_twilight",
  "chefchaouen_indigo_twilight_lantern",
  "lahore_sandstone_fajr_rose_gold",
  "shumen_iznik_cobalt_spring_dawn",
  "generalife_cypress_amber_dusk",
  "rose_quartz_fajr_mist",
  "emerald_qanat_subterranean",
  "samarkand_lapis_dawn",
  "wadi_rose_sandstone_ray",
  "damascus_courtyard_amber_dawn",
  "qayrawan_moonlit_indigo_mist",
  "fez_carved_cedar_amber_dusk",
  "alhambra_moonlit_marble_jade",
  "alhambra_amber_courtyard_noon",
  "medina_fajr_pearl_gold",
  "cordoba_gold_mihrab_twilight",
  "medina_fajr_alabaster_rose",
  "granada_courtyard_rose_dawn",
  "medina_palm_emerald_twilight",
  "granada_rosewater_courtyard_dawn",
  "samarkand_obsidian_astrolabe_night",
  "damascus_jasmine_fajr_pearl",
  "cordoba_olive_lantern_amber",
  "granada_jasmine_courtyard_fajr",
  "istanbul_bosphorus_amber_maghrib",
  "damascus_jasmine_courtyard_twilight",
  "qayrawan_ochre_mihrab_golden_hour",
  "fez_blue_courtyard_dawn",
  "kairouan_lantern_amber_isha",
  "fez_cedar_courtyard_duha",
  "medina_shadirvan_silver_fajr",
  "fez_blue_zellige_fajr_mist",
  "samarkand_amber_mihrab_dusk",
  "cordoba_mihrab_gilded_dusk",
  "samarkand_turquoise_fajr_mist",
  "samarkand_amber_mashrabiya_asr",
  "andalus_fountain_fajr_sapphire",
  "andalusian_aqueduct_amber",
  "candelabra_sanctuary_gold",
  "alhambra_beacon_amber_night",
  "medina_oasis_fajr_emerald",
  "qayrawan_qandil_gold_isha",
  "cordoba_ibrik_dawn_jade",
  "fez_zellige_emerald_maghrib",
  "damascus_marble_fajr_pearl",
  "cordoba_zellige_twilight_teal",
  "damascus_rosewater_dawn_amber",
  "baghdad_brass_chandelier_isha",
  "cordoba_pomegranate_courtyard_duha",
  "samarkand_astrolabe_indigo_gold",
  "granada_pomegranate_amber_dawn",
  "fez_cobalt_ceramic_maghrib",
  "seville_citrus_courtyard_fajr",
  "cordoba_sabil_turquoise_gold",
  "fez_kufic_parchment_amber",
  "cordoba_cypress_fajr_emerald",
  "damascus_dallah_amber_isha",
  "granada_olive_terrace_fajr",
  "fez_mabkhara_amber_twilight",
  "kairouan_pearl_lantern_dusk",
  "alhambra_blossom_marble_fajr",
  "cordoba_fanous_starlight_isha",
  "granada_myrtle_fountain_duha",
  "damascus_turquoise_qandil_maghrib",
  "bursa_samovar_courtyard_fajr",
  "istanbul_imaret_hearth_amber",
  "medina_sahn_rain_pearl",
  "cordoba_scriptorium_gold_duha",
  "damascus_fanous_amber_tahajjud",
  "fez_scriptorium_gold_leaf_dawn",
  "oasis_well_starlight_indigo",
  "cordoba_shamsa_gold_duha",
  "medina_mishkat_amber_isha",
  "fez_cedar_atelier_golden_asr",
  "qayrawan_emerald_qandil_isha",
  "cordoba_turquoise_fanous_isha",
  "fez_cedar_clepsydra_duha",
  "sapphire_mihrab_tahajjud_glow",
  "andalusian_rosewater_fajr_mist",
  "granada_jade_mishkat_maghrib",
  "samarkand_lapis_folio_fajr",
  "samarkand_lapis_gold_duha",
  "qayrawan_cedar_amber_maghrib",
  "samarkand_emerald_fanous_tahajjud",
  "damascus_saffron_courtyard_duha",
  "cordoba_cedar_amber_sanctuary",
  "andalus_turquoise_courtyard_dusk",
  "bukhara_turquoise_dome_fajr",
  "cordoba_amber_colonnade_maghrib",
  "fez_qarawiyyin_turquoise_amber_dawn",
  "aleppo_pomegranate_gold_courtyard",
  "cordoba_alabaster_twilight_gold",
  "baghdad_observatory_amber_lapis",
  "fez_emerald_zellige_fajr",
  "qayrawan_limestone_amber_maghrib",
  "alhambra_amber_muqarnas",
  "isfahan_saffron_turquoise",
  "alhambra_cobalt_amber_courtyard",
  "isfahan_turquoise_gold_vault",
  "samarkand_lapis_gold_observatory",
  "cairo_mamluk_amber_sanctuary",
  "qayrawan_honey_teak_sanctuary",
  "samarkand_lapis_meridian_twilight",
  "qayrawan_amber_meridian_dusk",
  "bukhara_turquoise_lapis_sanctuary",
  "konya_turquoise_amber_sanctuary",
  "baghdad_cobalt_lantern_observatory",
  "iznik_turquoise_sanctuary_dawn",
  "herat_lapis_amber_scriptorium",
  "damascus_umayyad_emerald_dawn",
  "cordoba_mezquita_crimson_gold_dusk",
  "alquds_olive_limestone_fajr",
  "maragheh_indigo_brass_observatory",
  "toledo_sapphire_brass_twilight",
  "sanaa_alabaster_sidr_dawn",
  "sanaa_qamariya_amber_dawn",
  "palermo_sapphire_astrolabe_night",
  "fustat_nile_sapphire_brass_dusk",
  "kashan_cobalt_luster_amber_dawn",
  "merv_seljuk_turquoise_dusk",
  "marrakech_koutoubia_saffron_twilight",
  "tabriz_cobalt_gold_sanctuary",
  "muscat_luban_amber_courtyard",
  "yazd_badgir_amber_dusk",
  "chinguetti_sahara_parchment_fajr",
  "khiva_majolica_turquoise_fajr",
  "mardin_artuqid_honey_stone_dusk",
  "khiva_majolica_turquoise_twilight",
  "tarim_hadrami_amber_fajr",
  "sivas_gok_medrese_turquoise_fajr",
  "zabid_lime_plaster_maghrib_gold",
  "kashgar_jade_bazaar_emerald_fajr",
  "lamu_coral_clove_lantern_dusk",
  "samarra_malwiya_alabaster_dusk",
  "kilwa_coral_emerald_twilight",
  "qazvin_safavid_cobalt_dusk",
  "mostar_neretva_emerald_twilight",
  "balkh_lapis_observatory_dawn",
  "meknes_emerald_zellij_dusk",
  "divrigi_sandstone_amber_dawn",
  "djerba_turquoise_moonlit_courtyard",
  "ghazni_cobalt_marble_dawn",
  "tetouan_turquoise_zellij_dusk",
  "erzurum_basalt_turquoise_dawn",
  "prizren_filigree_amber_dusk",
  "bidar_silver_bidri_twilight",
  "sheki_jewel_shebeke_sanctuary",
  "diyarbakir_basalt_amber_twilight",
  "thatta_cobalt_kashi_sanctuary",
  "kayseri_tufa_turquoise_dawn",
  "bijapur_basalt_emerald_sanctuary",
  "turkistan_timurid_turquoise_twilight",
  "golconda_emerald_deccan_sanctuary",
  "baku_shirvanshah_caspian_amber_dusk",
  "mombasa_coral_sea_emerald_fajr",
  "nakhchivan_turquoise_brick_twilight",
  "taza_bronze_qandil_sanctuary",
  "shakhrisabz_majolica_gold_twilight",
  "jeddah_coral_roshan_sanctuary",
  "plovdiv_dzhumaya_balkan_amber_dusk",
  "malacca_strait_jade_monsoon_fajr",
  "ardabil_cobalt_sanctuary_twilight",
  "ohrid_saffron_lantern_hearth",
  "alula_sandstone_amber_observatory",
  "skopje_mustafa_copper_sanctuary",
  "razgrad_travertine_amber_dawn",
  "chefchaouen_rif_indigo_twilight",
  "ganja_turquoise_brick_dawn",
  "kutahya_cobalt_sanctuary_glow",
  "nain_stucco_fajr_gold",
  "jaunpur_atala_pylon_amber",
  "shumen_tombul_limestone_amber_dawn",
  "oualata_sahara_indigo_dusk",
  "hama_ablaq_amber_dawn",
  "xian_celadon_sanctuary_glow",
  "silistra_danube_amber_dawn",
  "mahdia_sapphire_sanctuary_glow",
  "zavareh_seljuk_stucco_gold",
  "mandu_malwa_sandstone_crimson",
  "ruse_danube_amber_twilight",
  "taroudant_ochre_qandil_glow",
  "bulgar_volga_limestone_dawn",
  "gulbarga_deccan_vault_amber",
  "kyustendil_fatih_amber_dawn",
  "tozeur_oasis_ochre_lantern_glow",
  "kardzhali_rhodope_copper_dawn",
  "hebron_cobalt_sanctuary_dusk",
  "zaragoza_alabaster_golden_dawn",
  "alanya_terracotta_lantern_dusk",
  "basra_limestone_gold_twilight",
  "hyderabad_charminar_jade_nocturne",
  "malaga_alcazaba_golden_dawn",
  "elbasan_walnut_lantern_dusk",
] as const;

export const NUR_PAZAR_LIGHTING_MOODS: readonly NurPazarLightingMoodId[] = [
  "crisp_morning_latte",
  "golden_hour_boulevard",
  "cool_rainy_editorial",
  "warm_boutique_amber",
  "pastel_spring_breeze",
  "espresso_velvet_evening",
  "ocean_mint_daylight",
  "nordic_clean_studio",
  "terracotta_mediterranean",
  "champagne_atelier_glow",
  "midnight_urban_neon",
  "lavender_dusk_terrace",
  "warm_travertine_daylight",
  "cobalt_twilight_boulevard",
  "sage_botanical_daylight",
  "warm_walnut_lounge_glow",
  "japandi_oak_morning",
  "harbor_breeze_azure",
  "cacao_artisan_patisserie",
  "mediterranean_citrus_sun",
  "hinoki_tea_botanical_zen",
  "cognac_saddle_leather_warmth",
  "espresso_copper_roastery_glow",
  "orangerie_glasshouse_sunlight",
  "alpine_chalet_crisp_morning",
  "terrazzo_warm_travertine_noon",
  "nordic_fjord_cabin_morning",
  "travertine_lounge_golden_hour",
  "milan_verde_marble_editorial_glow",
  "kyoto_hinoki_morning_sunbeam",
  "milan_terrazzo_espresso_morning",
  "geneva_lakefront_crisp_breeze",
  "walnut_roastery_warmth",
  "alpine_gondola_crystal",
  "cocoa_patisserie_warmth",
  "cedar_nordic_daylight",
] as const;

export interface LightingMoodGrade {
  id: LightingMoodId;
  labelBg: string;
  skyTopTint: string;
  skyBottomTint: string;
  accentGlow: string;
  shadowTint: string;
  fogColor: string;
  overlayBlend: "multiply" | "screen" | "soft-light" | "overlay";
  overlayAlpha: number;
  sunAngleRad: number;
  warmthShift: number; // -1 (cool) .. +1 (warm)
}

export const LIGHTING_MOOD_GRADES: Record<LightingMoodId, LightingMoodGrade> = {
  // Dawah 10 cinema moods
  fajr_indigo_gold: {
    id: "fajr_indigo_gold",
    labelBg: "Предразсъмване (Индиго & Злато)",
    skyTopTint: "#0D1533",
    skyBottomTint: "#E5A852",
    accentGlow: "#F8D27A",
    shadowTint: "#0B1024",
    fogColor: "rgba(230, 174, 98, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.35,
    warmthShift: 0.25,
  },
  amber_desert_dusk: {
    id: "amber_desert_dusk",
    labelBg: "Кехлибарен Пустинен Залез",
    skyTopTint: "#2C1829",
    skyBottomTint: "#E07A3A",
    accentGlow: "#FFB562",
    shadowTint: "#1E0F18",
    fogColor: "rgba(224, 122, 58, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.28,
    sunAngleRad: 0.42,
    warmthShift: 0.72,
  },
  obsidian_emerald_night: {
    id: "obsidian_emerald_night",
    labelBg: "Смарагдова Нощна Тишина",
    skyTopTint: "#040E12",
    skyBottomTint: "#0E3436",
    accentGlow: "#6BE0B8",
    shadowTint: "#02080A",
    fogColor: "rgba(38, 128, 114, 0.15)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.65,
    warmthShift: -0.45,
  },
  misty_dawn_silver: {
    id: "misty_dawn_silver",
    labelBg: "Сребърна Утринна Мъгла",
    skyTopTint: "#263344",
    skyBottomTint: "#A7B9C9",
    accentGlow: "#E8F1F8",
    shadowTint: "#18222E",
    fogColor: "rgba(205, 220, 232, 0.22)",
    overlayBlend: "screen",
    overlayAlpha: 0.14,
    sunAngleRad: -0.2,
    warmthShift: -0.3,
  },
  warm_sandstone_noon: {
    id: "warm_sandstone_noon",
    labelBg: "Топъл Пясъчник & Остри Сенки",
    skyTopTint: "#3B4F6B",
    skyBottomTint: "#EBD2A8",
    accentGlow: "#FFF0C7",
    shadowTint: "#3A2B1D",
    fogColor: "rgba(242, 214, 168, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.2,
    sunAngleRad: 0.08,
    warmthShift: 0.55,
  },
  storm_cobalt_break: {
    id: "storm_cobalt_break",
    labelBg: "Кобалтова Буря с Пробиващ Лъч",
    skyTopTint: "#0B162C",
    skyBottomTint: "#284B6E",
    accentGlow: "#F9D976",
    shadowTint: "#070E1C",
    fogColor: "rgba(48, 86, 126, 0.22)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.26,
    sunAngleRad: -0.52,
    warmthShift: -0.55,
  },
  deep_sapphire_tahajjud: {
    id: "deep_sapphire_tahajjud",
    labelBg: "Сапфирена Нощ (Тахаджуд)",
    skyTopTint: "#050A1F",
    skyBottomTint: "#142959",
    accentGlow: "#C8DEFF",
    shadowTint: "#030612",
    fogColor: "rgba(72, 118, 196, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: -0.72,
    warmthShift: -0.65,
  },
  crimson_maghrib_glow: {
    id: "crimson_maghrib_glow",
    labelBg: "Пурпурен Магриб & Златен Хоризонт",
    skyTopTint: "#230E24",
    skyBottomTint: "#B84743",
    accentGlow: "#FFD08A",
    shadowTint: "#140814",
    fogColor: "rgba(204, 96, 78, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.26,
    sunAngleRad: 0.55,
    warmthShift: 0.68,
  },
  jade_sanctuary_calm: {
    id: "jade_sanctuary_calm",
    labelBg: "Нефритен Покой (Сакина)",
    skyTopTint: "#081C1B",
    skyBottomTint: "#1D5950",
    accentGlow: "#B8F2D6",
    shadowTint: "#051211",
    fogColor: "rgba(62, 162, 140, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.18,
    warmthShift: -0.25,
  },
  golden_asr_shadows: {
    id: "golden_asr_shadows",
    labelBg: "Златен Следобед (Аср)",
    skyTopTint: "#29324A",
    skyBottomTint: "#E5AF58",
    accentGlow: "#FFE69C",
    shadowTint: "#1C1810",
    fogColor: "rgba(235, 182, 92, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: 0.32,
    warmthShift: 0.65,
  },
  velvet_isha_indigo: {
    id: "velvet_isha_indigo",
    labelBg: "Кадифена Иша (Индиго & Перли)",
    skyTopTint: "#06081A",
    skyBottomTint: "#1B1E4A",
    accentGlow: "#D2D9FF",
    shadowTint: "#040510",
    fogColor: "rgba(92, 102, 198, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.6,
    warmthShift: -0.58,
  },
  saffron_sunrise_mist: {
    id: "saffron_sunrise_mist",
    labelBg: "Шафранов Изгрев & Мъгла",
    skyTopTint: "#2A1F2E",
    skyBottomTint: "#F0A24B",
    accentGlow: "#FFE394",
    shadowTint: "#1C1216",
    fogColor: "rgba(244, 178, 92, 0.21)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: 0.28,
    warmthShift: 0.78,
  },
  cedar_forest_shade: {
    id: "cedar_forest_shade",
    labelBg: "Кедрова Гора & Слънчев Проблясък",
    skyTopTint: "#081713",
    skyBottomTint: "#1F4B3B",
    accentGlow: "#C8F0B4",
    shadowTint: "#050F0C",
    fogColor: "rgba(72, 148, 112, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.22,
    warmthShift: -0.2,
  },
  moonlit_oasis_teal: {
    id: "moonlit_oasis_teal",
    labelBg: "Лунен Оазис (Тюркоаз & Сребро)",
    skyTopTint: "#05141E",
    skyBottomTint: "#184F66",
    accentGlow: "#B6F4FF",
    shadowTint: "#030B12",
    fogColor: "rgba(68, 176, 196, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.48,
    warmthShift: -0.52,
  },
  bronze_mosque_lantern: {
    id: "bronze_mosque_lantern",
    labelBg: "Бронзов Фенер в Тишината",
    skyTopTint: "#1A120E",
    skyBottomTint: "#7A4824",
    accentGlow: "#FFD27D",
    shadowTint: "#0F0A07",
    fogColor: "rgba(218, 144, 68, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.26,
    sunAngleRad: 0.16,
    warmthShift: 0.74,
  },
  silver_frost_fajr: {
    id: "silver_frost_fajr",
    labelBg: "Кристален Сребърен Фаджр",
    skyTopTint: "#162033",
    skyBottomTint: "#92B4CC",
    accentGlow: "#EBF7FF",
    shadowTint: "#0D1524",
    fogColor: "rgba(182, 214, 236, 0.20)",
    overlayBlend: "screen",
    overlayAlpha: 0.15,
    sunAngleRad: -0.34,
    warmthShift: -0.42,
  },
  turquoise_andalus_noon: {
    id: "turquoise_andalus_noon",
    labelBg: "Андалуски Тюркоаз & Варовик",
    skyTopTint: "#0D2B38",
    skyBottomTint: "#2D8291",
    accentGlow: "#FCE19C",
    shadowTint: "#081820",
    fogColor: "rgba(74, 184, 198, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.14,
    warmthShift: 0.18,
  },
  amethyst_pre_fajr_horizon: {
    id: "amethyst_pre_fajr_horizon",
    labelBg: "Аметистов Хоризонт преди Зора",
    skyTopTint: "#0B081E",
    skyBottomTint: "#4A2E5C",
    accentGlow: "#F4C28D",
    shadowTint: "#050410",
    fogColor: "rgba(136, 94, 168, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: -0.44,
    warmthShift: -0.15,
  },
  lapis_iznik_twilight: {
    id: "lapis_iznik_twilight",
    labelBg: "Лазурен Изник Здрач",
    skyTopTint: "#06142E",
    skyBottomTint: "#1C5D7D",
    accentGlow: "#7BE8DC",
    shadowTint: "#040B1A",
    fogColor: "rgba(44, 146, 178, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.28,
    warmthShift: -0.32,
  },
  warm_olive_harvest_gold: {
    id: "warm_olive_harvest_gold",
    labelBg: "Златна Маслинова Светлина",
    skyTopTint: "#1F261A",
    skyBottomTint: "#C99642",
    accentGlow: "#FFE394",
    shadowTint: "#12170E",
    fogColor: "rgba(212, 166, 82, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.34,
    warmthShift: 0.62,
  },
  andalusian_myrtle_emerald: {
    id: "andalusian_myrtle_emerald",
    labelBg: "Андалуски Мирт & Изумрудена Вода",
    skyTopTint: "#081C18",
    skyBottomTint: "#20685A",
    accentGlow: "#A7F3D0",
    shadowTint: "#04110E",
    fogColor: "rgba(48, 158, 134, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: -0.18,
  },
  desert_caravanserai_brass: {
    id: "desert_caravanserai_brass",
    labelBg: "Каравансарай & Месингов Фенер",
    skyTopTint: "#1C141F",
    skyBottomTint: "#C77D44",
    accentGlow: "#FFE09E",
    shadowTint: "#110B13",
    fogColor: "rgba(214, 142, 74, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: 0.38,
    warmthShift: 0.68,
  },
  samarkand_turquoise_dusk: {
    id: "samarkand_turquoise_dusk",
    labelBg: "Самаркандски Тюркоаз & Здрач",
    skyTopTint: "#061428",
    skyBottomTint: "#196B7D",
    accentGlow: "#99F6E4",
    shadowTint: "#040D1A",
    fogColor: "rgba(38, 166, 178, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.28,
    warmthShift: -0.14,
  },
  rhodope_pine_morning_mist: {
    id: "rhodope_pine_morning_mist",
    labelBg: "Родопска Утрин & Борова Мъгла",
    skyTopTint: "#0E1D26",
    skyBottomTint: "#C89D66",
    accentGlow: "#FDE68A",
    shadowTint: "#091418",
    fogColor: "rgba(186, 206, 192, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.24,
    warmthShift: 0.36,
  },
  cordoba_crimson_amber_sunbeam: {
    id: "cordoba_crimson_amber_sunbeam",
    labelBg: "Кордобска Арка & Кехлибарен Лъч",
    skyTopTint: "#1C0B09",
    skyBottomTint: "#B46432",
    accentGlow: "#FDE08D",
    shadowTint: "#100605",
    fogColor: "rgba(218, 148, 84, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.34,
    warmthShift: 0.62,
  },
  bosporus_misty_turquoise_dawn: {
    id: "bosporus_misty_turquoise_dawn",
    labelBg: "Босфорска Утрин & Сребрист Тюркоаз",
    skyTopTint: "#091A26",
    skyBottomTint: "#5B9AA8",
    accentGlow: "#FDE68A",
    shadowTint: "#061118",
    fogColor: "rgba(180, 224, 232, 0.21)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: -0.22,
    warmthShift: 0.12,
  },
  kairouan_sandstone_fajr_gold: {
    id: "kairouan_sandstone_fajr_gold",
    labelBg: "Кайруански Пясъчник & Златен Фаджр",
    skyTopTint: "#111A30",
    skyBottomTint: "#D99B58",
    accentGlow: "#FEF0B4",
    shadowTint: "#120D09",
    fogColor: "rgba(235, 190, 128, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.28,
    warmthShift: 0.56,
  },
  isfahan_cobalt_muqarnas_twilight: {
    id: "isfahan_cobalt_muqarnas_twilight",
    labelBg: "Исфахански Кобалт & Мукарнас Здрач",
    skyTopTint: "#050B20",
    skyBottomTint: "#1D4E89",
    accentGlow: "#FDE68A",
    shadowTint: "#040816",
    fogColor: "rgba(116, 178, 232, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.18,
    warmthShift: -0.14,
  },
  bukhara_terracotta_dusk_amber: {
    id: "bukhara_terracotta_dusk_amber",
    labelBg: "Бухарска Теракота & Кехлибарен Здрач",
    skyTopTint: "#0C1226",
    skyBottomTint: "#B9643B",
    accentGlow: "#FDE68A",
    shadowTint: "#160D0A",
    fogColor: "rgba(218, 138, 84, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.26,
    warmthShift: 0.48,
  },
  mostar_emerald_river_fajr_mist: {
    id: "mostar_emerald_river_fajr_mist",
    labelBg: "Мостарски Изумруд & Утринна Мъгла",
    skyTopTint: "#0B1628",
    skyBottomTint: "#2F7A73",
    accentGlow: "#FEF0B4",
    shadowTint: "#0B1D1D",
    fogColor: "rgba(134, 214, 202, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: -0.20,
    warmthShift: 0.08,
  },
  bukhara_terracotta_fajr_amber: {
    id: "bukhara_terracotta_fajr_amber",
    labelBg: "Бухарски Пясъчник & Утринен Кехлибар",
    skyTopTint: "#12152E",
    skyBottomTint: "#C97542",
    accentGlow: "#FFE8A8",
    shadowTint: "#160D09",
    fogColor: "rgba(238, 178, 118, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.26,
    warmthShift: 0.58,
  },
  selimiye_stained_glass_twilight: {
    id: "selimiye_stained_glass_twilight",
    labelBg: "Селимие Витраж & Изумруден Здрач",
    skyTopTint: "#061124",
    skyBottomTint: "#184E68",
    accentGlow: "#A7F3D0",
    shadowTint: "#050B16",
    fogColor: "rgba(94, 212, 198, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.20,
    warmthShift: -0.10,
  },
  chefchaouen_indigo_twilight_lantern: {
    id: "chefchaouen_indigo_twilight_lantern",
    labelBg: "Шефшауенско Индиго & Меден Фенер",
    skyTopTint: "#060B1E",
    skyBottomTint: "#1E4E8C",
    accentGlow: "#FDE68A",
    shadowTint: "#0A142D",
    fogColor: "rgba(96, 165, 250, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.22,
    warmthShift: -0.16,
  },
  lahore_sandstone_fajr_rose_gold: {
    id: "lahore_sandstone_fajr_rose_gold",
    labelBg: "Лахорски Пясъчник & Розово-Златна Зора",
    skyTopTint: "#140B1E",
    skyBottomTint: "#A84E4E",
    accentGlow: "#FDE68A",
    shadowTint: "#210E10",
    fogColor: "rgba(244, 185, 130, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.24,
    warmthShift: 0.44,
  },

  shumen_iznik_cobalt_spring_dawn: {
    id: "shumen_iznik_cobalt_spring_dawn",
    labelBg: "Шуменски Изник Кобалт & Пролетна Зора",
    skyTopTint: "#0A1A3A",
    skyBottomTint: "#5B9BD5",
    accentGlow: "#FEF0C7",
    shadowTint: "#0B162C",
    fogColor: "rgba(186, 230, 253, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.22,
    warmthShift: 0.18,
  },
  generalife_cypress_amber_dusk: {
    id: "generalife_cypress_amber_dusk",
    labelBg: "Хенералифе Кипарис & Кехлибарен Здрач",
    skyTopTint: "#0D1326",
    skyBottomTint: "#9C5540",
    accentGlow: "#FDE2A4",
    shadowTint: "#140D0B",
    fogColor: "rgba(221, 163, 101, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.24,
    warmthShift: 0.48,
  },

  // Nur Pazar secular lifestyle moods
  crisp_morning_latte: {
    id: "crisp_morning_latte",
    labelBg: "Свежа Сутрин (Лате & Слънце)",
    skyTopTint: "#D8E8F5",
    skyBottomTint: "#FFF3E0",
    accentGlow: "#FFE2B2",
    shadowTint: "#3C322A",
    fogColor: "rgba(255, 241, 218, 0.14)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.16,
    sunAngleRad: -0.25,
    warmthShift: 0.35,
  },
  golden_hour_boulevard: {
    id: "golden_hour_boulevard",
    labelBg: "Златен Час на Булеварда",
    skyTopTint: "#7A5478",
    skyBottomTint: "#F7B267",
    accentGlow: "#FFD280",
    shadowTint: "#3A232E",
    fogColor: "rgba(247, 178, 103, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.38,
    warmthShift: 0.7,
  },
  cool_rainy_editorial: {
    id: "cool_rainy_editorial",
    labelBg: "Дъждовен Градски Минимализъм",
    skyTopTint: "#2E3E52",
    skyBottomTint: "#8AA0B5",
    accentGlow: "#D2E8FF",
    shadowTint: "#1C2735",
    fogColor: "rgba(148, 176, 202, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.2,
    sunAngleRad: -0.42,
    warmthShift: -0.5,
  },
  warm_boutique_amber: {
    id: "warm_boutique_amber",
    labelBg: "Луксозен Кехлибарен Интериор",
    skyTopTint: "#3E2A20",
    skyBottomTint: "#D7A46B",
    accentGlow: "#F8D794",
    shadowTint: "#22150E",
    fogColor: "rgba(222, 168, 102, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.2,
    sunAngleRad: 0.22,
    warmthShift: 0.62,
  },
  pastel_spring_breeze: {
    id: "pastel_spring_breeze",
    labelBg: "Пролетен Пастелен Бриз",
    skyTopTint: "#CBE4F2",
    skyBottomTint: "#FBE5D6",
    accentGlow: "#FFF0D6",
    shadowTint: "#3D4754",
    fogColor: "rgba(246, 224, 212, 0.15)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.17,
    sunAngleRad: -0.15,
    warmthShift: 0.25,
  },
  espresso_velvet_evening: {
    id: "espresso_velvet_evening",
    labelBg: "Кадифена Вечер (Еспресо & Злато)",
    skyTopTint: "#211612",
    skyBottomTint: "#7A4C32",
    accentGlow: "#F5CA7B",
    shadowTint: "#140D0A",
    fogColor: "rgba(182, 118, 68, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.45,
    warmthShift: 0.58,
  },
  ocean_mint_daylight: {
    id: "ocean_mint_daylight",
    labelBg: "Морска Свежест & Светлина",
    skyTopTint: "#5CA4C4",
    skyBottomTint: "#D7F3F2",
    accentGlow: "#ECFFFF",
    shadowTint: "#1B3B4B",
    fogColor: "rgba(180, 234, 236, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.18,
    sunAngleRad: -0.3,
    warmthShift: -0.35,
  },
  nordic_clean_studio: {
    id: "nordic_clean_studio",
    labelBg: "Чисто Скандинавско Студио",
    skyTopTint: "#BFCAD6",
    skyBottomTint: "#F1F5F9",
    accentGlow: "#FFFFFF",
    shadowTint: "#334155",
    fogColor: "rgba(226, 234, 242, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.15,
    sunAngleRad: 0.05,
    warmthShift: -0.15,
  },
  terracotta_mediterranean: {
    id: "terracotta_mediterranean",
    labelBg: "Средиземноморска Теракота",
    skyTopTint: "#6E554B",
    skyBottomTint: "#EBAC7D",
    accentGlow: "#FFE2BA",
    shadowTint: "#362018",
    fogColor: "rgba(232, 162, 114, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.2,
    sunAngleRad: 0.3,
    warmthShift: 0.64,
  },
  champagne_atelier_glow: {
    id: "champagne_atelier_glow",
    labelBg: "Шампанско Бутик Ателие",
    skyTopTint: "#D9CFC1",
    skyBottomTint: "#FAF0DC",
    accentGlow: "#FFF6DE",
    shadowTint: "#463D32",
    fogColor: "rgba(248, 236, 210, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.17,
    sunAngleRad: 0.12,
    warmthShift: 0.32,
  },
  midnight_urban_neon: {
    id: "midnight_urban_neon",
    labelBg: "Полунощен Градски Контраст",
    skyTopTint: "#121829",
    skyBottomTint: "#2C3E5E",
    accentGlow: "#9AD2FF",
    shadowTint: "#0B0F1A",
    fogColor: "rgba(104, 152, 216, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.45,
    warmthShift: -0.48,
  },
  lavender_dusk_terrace: {
    id: "lavender_dusk_terrace",
    labelBg: "Лавандулов Вечерен Залез",
    skyTopTint: "#3E3254",
    skyBottomTint: "#CFA0B8",
    accentGlow: "#FFE0D6",
    shadowTint: "#251D34",
    fogColor: "rgba(210, 162, 192, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: 0.4,
    warmthShift: 0.22,
  },
  warm_travertine_daylight: {
    id: "warm_travertine_daylight",
    labelBg: "Топъл Травертин & Дневна Светлина",
    skyTopTint: "#CFC2B2",
    skyBottomTint: "#F7EFE2",
    accentGlow: "#FFF5DB",
    shadowTint: "#3B3128",
    fogColor: "rgba(244, 230, 208, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.17,
    sunAngleRad: 0.18,
    warmthShift: 0.42,
  },
  cobalt_twilight_boulevard: {
    id: "cobalt_twilight_boulevard",
    labelBg: "Кобалтов Вечерен Булевард",
    skyTopTint: "#142242",
    skyBottomTint: "#3B628E",
    accentGlow: "#FFD89B",
    shadowTint: "#0C1426",
    fogColor: "rgba(86, 134, 196, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.32,
    warmthShift: -0.22,
  },
  sage_botanical_daylight: {
    id: "sage_botanical_daylight",
    labelBg: "Ботаническа Салвия & Светлина",
    skyTopTint: "#C4D6CA",
    skyBottomTint: "#F3F7EE",
    accentGlow: "#FFF7DB",
    shadowTint: "#28362D",
    fogColor: "rgba(216, 232, 218, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.17,
    sunAngleRad: -0.18,
    warmthShift: 0.12,
  },
  warm_walnut_lounge_glow: {
    id: "warm_walnut_lounge_glow",
    labelBg: "Топъл Орехов Салон",
    skyTopTint: "#3C2A1E",
    skyBottomTint: "#C28B56",
    accentGlow: "#FFE0A8",
    shadowTint: "#1E140D",
    fogColor: "rgba(206, 152, 98, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.28,
    warmthShift: 0.64,
  },
  japandi_oak_morning: {
    id: "japandi_oak_morning",
    labelBg: "Джапанди Дъб & Утринна Светлина",
    skyTopTint: "#D9CFC1",
    skyBottomTint: "#F7F1E6",
    accentGlow: "#FFF7DF",
    shadowTint: "#3D3228",
    fogColor: "rgba(242, 230, 212, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.16,
    sunAngleRad: 0.14,
    warmthShift: 0.38,
  },
  harbor_breeze_azure: {
    id: "harbor_breeze_azure",
    labelBg: "Пристанищен Бриз & Лазур",
    skyTopTint: "#1F5E8E",
    skyBottomTint: "#BCE7F7",
    accentGlow: "#E8F9FF",
    shadowTint: "#132A3E",
    fogColor: "rgba(156, 218, 242, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.18,
    sunAngleRad: -0.26,
    warmthShift: -0.28,
  },
  cacao_artisan_patisserie: {
    id: "cacao_artisan_patisserie",
    labelBg: "Какаово Ателие & Топъл Кехлибар",
    skyTopTint: "#3B241A",
    skyBottomTint: "#D49B63",
    accentGlow: "#FFE4B5",
    shadowTint: "#1F120C",
    fogColor: "rgba(216, 158, 98, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.32,
    warmthShift: 0.66,
  },
  mediterranean_citrus_sun: {
    id: "mediterranean_citrus_sun",
    labelBg: "Средиземноморски Цитрус & Слънце",
    skyTopTint: "#5B9BD5",
    skyBottomTint: "#FCE7B2",
    accentGlow: "#FFF9DB",
    shadowTint: "#253848",
    fogColor: "rgba(253, 228, 158, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.18,
    sunAngleRad: 0.22,
    warmthShift: 0.46,
  },
  hinoki_tea_botanical_zen: {
    id: "hinoki_tea_botanical_zen",
    labelBg: "Хиноки Дърво & Ботанически Чай",
    skyTopTint: "#243228",
    skyBottomTint: "#C8A677",
    accentGlow: "#FEF3C7",
    shadowTint: "#141D17",
    fogColor: "rgba(202, 219, 198, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: 0.26,
    warmthShift: 0.34,
  },
  cognac_saddle_leather_warmth: {
    id: "cognac_saddle_leather_warmth",
    labelBg: "Коняк Кожа & Топло Ателие",
    skyTopTint: "#382218",
    skyBottomTint: "#C9854C",
    accentGlow: "#FFE0A8",
    shadowTint: "#1E110B",
    fogColor: "rgba(206, 142, 86, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.30,
    warmthShift: 0.64,
  },
  espresso_copper_roastery_glow: {
    id: "espresso_copper_roastery_glow",
    labelBg: "Медно Еспресо & Топла Пекарна",
    skyTopTint: "#261712",
    skyBottomTint: "#B86B3B",
    accentGlow: "#FFE2A8",
    shadowTint: "#160D09",
    fogColor: "rgba(214, 146, 94, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.28,
    warmthShift: 0.60,
  },
  orangerie_glasshouse_sunlight: {
    id: "orangerie_glasshouse_sunlight",
    labelBg: "Стъклена Оранжерия & Цитрусово Слънце",
    skyTopTint: "#6EC3E8",
    skyBottomTint: "#FEF5C8",
    accentGlow: "#FFF7C2",
    shadowTint: "#273B30",
    fogColor: "rgba(255, 246, 204, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.18,
    sunAngleRad: -0.20,
    warmthShift: 0.38,
  },
  alpine_chalet_crisp_morning: {
    id: "alpine_chalet_crisp_morning",
    labelBg: "Алпийско Утро & Снежна Свежест",
    skyTopTint: "#3B82B6",
    skyBottomTint: "#E0F2FE",
    accentGlow: "#FEF9C3",
    shadowTint: "#1E293B",
    fogColor: "rgba(224, 242, 254, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: 0.22,
    warmthShift: -0.06,
  },
  terrazzo_warm_travertine_noon: {
    id: "terrazzo_warm_travertine_noon",
    labelBg: "Топъл Травертин & Терацо Блясък",
    skyTopTint: "#D8C8B4",
    skyBottomTint: "#F5ECE0",
    accentGlow: "#FFE6B8",
    shadowTint: "#3F352B",
    fogColor: "rgba(245, 232, 212, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: -0.14,
    warmthShift: 0.32,
  },
  nordic_fjord_cabin_morning: {
    id: "nordic_fjord_cabin_morning",
    labelBg: "Скандинавски Фиорд & Свежо Утро",
    skyTopTint: "#68B5E8",
    skyBottomTint: "#F7EFE0",
    accentGlow: "#FFF5CE",
    shadowTint: "#283546",
    fogColor: "rgba(224, 242, 254, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: 0.24,
    warmthShift: 0.16,
  },
  travertine_lounge_golden_hour: {
    id: "travertine_lounge_golden_hour",
    labelBg: "Травертин Лоундж & Златен Час",
    skyTopTint: "#3E3228",
    skyBottomTint: "#D1A16C",
    accentGlow: "#FDE7AE",
    shadowTint: "#1C1611",
    fogColor: "rgba(232, 198, 152, 0.20)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.24,
    warmthShift: 0.54,
  },
  milan_verde_marble_editorial_glow: {
    id: "milan_verde_marble_editorial_glow",
    labelBg: "Милански Мрамор & Едиториал Блясък",
    skyTopTint: "#122B24",
    skyBottomTint: "#285849",
    accentGlow: "#FDE68A",
    shadowTint: "#0D1F1A",
    fogColor: "rgba(212, 175, 55, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.18,
    warmthShift: 0.24,
  },
  kyoto_hinoki_morning_sunbeam: {
    id: "kyoto_hinoki_morning_sunbeam",
    labelBg: "Киотски Хиноки & Утринен Лъч",
    skyTopTint: "#DCE8DC",
    skyBottomTint: "#F5F0E4",
    accentGlow: "#FEF3C7",
    shadowTint: "#3A332B",
    fogColor: "rgba(236, 244, 232, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.18,
    sunAngleRad: -0.16,
    warmthShift: 0.22,
  },
  milan_terrazzo_espresso_morning: {
    id: "milan_terrazzo_espresso_morning",
    labelBg: "Милански Терацо & Утринно Еспресо",
    skyTopTint: "#31424A",
    skyBottomTint: "#E5D8C5",
    accentGlow: "#FFE7B8",
    shadowTint: "#1E1915",
    fogColor: "rgba(235, 220, 198, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.20,
    warmthShift: 0.36,
  },
  geneva_lakefront_crisp_breeze: {
    id: "geneva_lakefront_crisp_breeze",
    labelBg: "Женевско Езеро & Кристален Бриз",
    skyTopTint: "#3B82F6",
    skyBottomTint: "#F0F9FF",
    accentGlow: "#FEF9C3",
    shadowTint: "#24344D",
    fogColor: "rgba(219, 234, 254, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.18,
    sunAngleRad: 0.18,
    warmthShift: 0.12,
  },
  rose_quartz_fajr_mist: {
    id: "rose_quartz_fajr_mist",
    labelBg: "Розов Кварц & Утринен Хоризонт",
    skyTopTint: "#12132B",
    skyBottomTint: "#B56E84",
    accentGlow: "#FFE3CC",
    shadowTint: "#0A0B18",
    fogColor: "rgba(216, 146, 166, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.28,
    warmthShift: 0.28,
  },
  emerald_qanat_subterranean: {
    id: "emerald_qanat_subterranean",
    labelBg: "Подземен Изумруден Извор",
    skyTopTint: "#05141A",
    skyBottomTint: "#165C63",
    accentGlow: "#A2F5E8",
    shadowTint: "#030B0F",
    fogColor: "rgba(44, 168, 172, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.16,
    warmthShift: -0.38,
  },
  samarkand_lapis_dawn: {
    id: "samarkand_lapis_dawn",
    labelBg: "Самаркандски Лазурит & Златна Зора",
    skyTopTint: "#071836",
    skyBottomTint: "#1C7A8C",
    accentGlow: "#FFE28A",
    shadowTint: "#050E20",
    fogColor: "rgba(48, 174, 192, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.26,
    warmthShift: 0.22,
  },
  wadi_rose_sandstone_ray: {
    id: "wadi_rose_sandstone_ray",
    labelBg: "Розов Пясъчник & Зенитен Лъч",
    skyTopTint: "#28121B",
    skyBottomTint: "#B25842",
    accentGlow: "#FFD68E",
    shadowTint: "#180A10",
    fogColor: "rgba(206, 112, 82, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.28,
    warmthShift: 0.62,
  },
  damascus_courtyard_amber_dawn: {
    id: "damascus_courtyard_amber_dawn",
    labelBg: "Дамаски Двор & Кехлибарена Зора",
    skyTopTint: "#141D36",
    skyBottomTint: "#D9924A",
    accentGlow: "#FFE7A6",
    shadowTint: "#0C1224",
    fogColor: "rgba(224, 158, 86, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.22,
    warmthShift: 0.48,
  },
  qayrawan_moonlit_indigo_mist: {
    id: "qayrawan_moonlit_indigo_mist",
    labelBg: "Кайруанска Луна & Индигова Мъгла",
    skyTopTint: "#060F26",
    skyBottomTint: "#1E4B6E",
    accentGlow: "#CBEBFF",
    shadowTint: "#040A19",
    fogColor: "rgba(92, 168, 212, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.34,
    warmthShift: -0.42,
  },
  fez_carved_cedar_amber_dusk: {
    id: "fez_carved_cedar_amber_dusk",
    labelBg: "Фес Резбован Кедър & Кехлибарен Залез",
    skyTopTint: "#1A1224",
    skyBottomTint: "#C87D3A",
    accentGlow: "#FFE098",
    shadowTint: "#110B18",
    fogColor: "rgba(218, 142, 72, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.31,
    warmthShift: 0.56,
  },
  alhambra_moonlit_marble_jade: {
    id: "alhambra_moonlit_marble_jade",
    labelBg: "Алхамбра Лунен Мрамор & Нефрит",
    skyTopTint: "#06141C",
    skyBottomTint: "#1E5C5A",
    accentGlow: "#A8F5E0",
    shadowTint: "#040C12",
    fogColor: "rgba(74, 186, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.38,
    warmthShift: -0.36,
  },
  alhambra_amber_courtyard_noon: {
    id: "alhambra_amber_courtyard_noon",
    labelBg: "Алхамбра Кехлибарен Двор & Смарагдова Сянка",
    skyTopTint: "#233B4D",
    skyBottomTint: "#E6AD63",
    accentGlow: "#FFF0B8",
    shadowTint: "#13222B",
    fogColor: "rgba(232, 178, 102, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.24,
    warmthShift: 0.54,
  },
  medina_fajr_pearl_gold: {
    id: "medina_fajr_pearl_gold",
    labelBg: "Медински Фаджр & Перлено Злато",
    skyTopTint: "#0B1633",
    skyBottomTint: "#D8A568",
    accentGlow: "#FFF4CE",
    shadowTint: "#070E22",
    fogColor: "rgba(235, 194, 128, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.28,
    warmthShift: 0.32,
  },
  cordoba_gold_mihrab_twilight: {
    id: "cordoba_gold_mihrab_twilight",
    labelBg: "Кордобски Златен Михраб & Сумрак",
    skyTopTint: "#160E28",
    skyBottomTint: "#C48A34",
    accentGlow: "#FFE28A",
    shadowTint: "#0C0717",
    fogColor: "rgba(218, 162, 64, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.26,
    warmthShift: 0.52,
  },
  medina_fajr_alabaster_rose: {
    id: "medina_fajr_alabaster_rose",
    labelBg: "Мединска Зора & Алабастрова Светлина",
    skyTopTint: "#101E38",
    skyBottomTint: "#D8A49B",
    accentGlow: "#FFF0D4",
    shadowTint: "#081020",
    fogColor: "rgba(232, 186, 174, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.24,
    warmthShift: 0.18,
  },
  granada_courtyard_rose_dawn: {
    id: "granada_courtyard_rose_dawn",
    labelBg: "Гранада Розова Утрин & Мрамор",
    skyTopTint: "#20142A",
    skyBottomTint: "#DF8B6B",
    accentGlow: "#FFE2B2",
    shadowTint: "#140B1A",
    fogColor: "rgba(228, 152, 122, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.28,
    warmthShift: 0.44,
  },
  medina_palm_emerald_twilight: {
    id: "medina_palm_emerald_twilight",
    labelBg: "Медина Смарагдов Здрач & Палми",
    skyTopTint: "#051412",
    skyBottomTint: "#144A3D",
    accentGlow: "#9CF0C8",
    shadowTint: "#030B0A",
    fogColor: "rgba(48, 158, 124, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.44,
    warmthShift: -0.28,
  },
  granada_rosewater_courtyard_dawn: {
    id: "granada_rosewater_courtyard_dawn",
    labelBg: "Гранада Розова Вода & Утринен Двор",
    skyTopTint: "#16243E",
    skyBottomTint: "#E0AE9C",
    accentGlow: "#FFEBD2",
    shadowTint: "#0B1424",
    fogColor: "rgba(240, 196, 186, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.24,
  },
  samarkand_obsidian_astrolabe_night: {
    id: "samarkand_obsidian_astrolabe_night",
    labelBg: "Самарканд Обсидиан & Астролабия Нощ",
    skyTopTint: "#050B1C",
    skyBottomTint: "#163B5A",
    accentGlow: "#FFE69C",
    shadowTint: "#030712",
    fogColor: "rgba(56, 148, 172, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.34,
    warmthShift: -0.28,
  },
  damascus_jasmine_fajr_pearl: {
    id: "damascus_jasmine_fajr_pearl",
    labelBg: "Дамаск Жасминова Перлена Зора",
    skyTopTint: "#0B1E2D",
    skyBottomTint: "#E6C792",
    accentGlow: "#FFF1C8",
    shadowTint: "#07121C",
    fogColor: "rgba(235, 212, 168, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.34,
    warmthShift: 0.32,
  },
  cordoba_olive_lantern_amber: {
    id: "cordoba_olive_lantern_amber",
    labelBg: "Кордоба Маслинов Фенер & Кехлибар",
    skyTopTint: "#0D1A18",
    skyBottomTint: "#9E6428",
    accentGlow: "#FAD27A",
    shadowTint: "#07100E",
    fogColor: "rgba(218, 156, 72, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: 0.38,
    warmthShift: 0.56,
  },
  granada_jasmine_courtyard_fajr: {
    id: "granada_jasmine_courtyard_fajr",
    labelBg: "Гранада — Жасминов Двор на Фаджр",
    skyTopTint: "#0E2239",
    skyBottomTint: "#74B8A8",
    accentGlow: "#FFF3CE",
    shadowTint: "#071420",
    fogColor: "rgba(182, 232, 218, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.28,
    warmthShift: -0.08,
  },
  istanbul_bosphorus_amber_maghrib: {
    id: "istanbul_bosphorus_amber_maghrib",
    labelBg: "Истанбул — Босфорски Кехлибарен Магриб",
    skyTopTint: "#141A3B",
    skyBottomTint: "#D98A48",
    accentGlow: "#FFE29A",
    shadowTint: "#0B0E22",
    fogColor: "rgba(226, 152, 84, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.34,
    warmthShift: 0.56,
  },
  damascus_jasmine_courtyard_twilight: {
    id: "damascus_jasmine_courtyard_twilight",
    labelBg: "Дамаск Жасминов Двор & Сапфирен Здрач",
    skyTopTint: "#081228",
    skyBottomTint: "#2A4E6C",
    accentGlow: "#FFF6D8",
    shadowTint: "#040916",
    fogColor: "rgba(182, 218, 232, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.32,
    warmthShift: -0.18,
  },
  qayrawan_ochre_mihrab_golden_hour: {
    id: "qayrawan_ochre_mihrab_golden_hour",
    labelBg: "Кайруан Златна Охра & Михрабен Лъч",
    skyTopTint: "#23160D",
    skyBottomTint: "#D49B4B",
    accentGlow: "#FFE9A8",
    shadowTint: "#140C06",
    fogColor: "rgba(232, 184, 96, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.28,
    warmthShift: 0.48,
  },
  fez_blue_courtyard_dawn: {
    id: "fez_blue_courtyard_dawn",
    labelBg: "Фес — Син Двор на Зора",
    skyTopTint: "#0C1F3E",
    skyBottomTint: "#4E95A8",
    accentGlow: "#FFF2C8",
    shadowTint: "#061124",
    fogColor: "rgba(138, 206, 224, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.26,
    warmthShift: -0.14,
  },
  kairouan_lantern_amber_isha: {
    id: "kairouan_lantern_amber_isha",
    labelBg: "Кайруан — Кехлибарен Фенер на Иша",
    skyTopTint: "#0B1028",
    skyBottomTint: "#B87333",
    accentGlow: "#FFE192",
    shadowTint: "#060818",
    fogColor: "rgba(214, 146, 72, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: 0.32,
    warmthShift: 0.52,
  },
  fez_cedar_courtyard_duha: {
    id: "fez_cedar_courtyard_duha",
    labelBg: "Фес — Кедров Двор на Духа",
    skyTopTint: "#1A2938",
    skyBottomTint: "#D8A462",
    accentGlow: "#FFF1C4",
    shadowTint: "#10161E",
    fogColor: "rgba(232, 184, 118, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.24,
    warmthShift: 0.44,
  },
  medina_shadirvan_silver_fajr: {
    id: "medina_shadirvan_silver_fajr",
    labelBg: "Медина — Сребрист Шадраван на Фаджр",
    skyTopTint: "#0B1D34",
    skyBottomTint: "#68B4B8",
    accentGlow: "#E6FAF8",
    shadowTint: "#06111F",
    fogColor: "rgba(164, 224, 228, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.32,
    warmthShift: -0.18,
  },
  fez_blue_zellige_fajr_mist: {
    id: "fez_blue_zellige_fajr_mist",
    labelBg: "Фес Лазурен Зелидж & Утринна Мъгла",
    skyTopTint: "#0B1E3D",
    skyBottomTint: "#3B7496",
    accentGlow: "#E8F6FF",
    shadowTint: "#061124",
    fogColor: "rgba(168, 218, 240, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.26,
    warmthShift: -0.24,
  },
  samarkand_amber_mihrab_dusk: {
    id: "samarkand_amber_mihrab_dusk",
    labelBg: "Самарканд Кехлибарен Михраб & Здрач",
    skyTopTint: "#161B38",
    skyBottomTint: "#C9893E",
    accentGlow: "#FFE29A",
    shadowTint: "#0C1022",
    fogColor: "rgba(228, 172, 92, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.31,
    warmthShift: 0.44,
  },
  cordoba_mihrab_gilded_dusk: {
    id: "cordoba_mihrab_gilded_dusk",
    labelBg: "Кордоба — Позлатен Михраб на Здрач",
    skyTopTint: "#1B1228",
    skyBottomTint: "#C97240",
    accentGlow: "#FFE49E",
    shadowTint: "#0F0A18",
    fogColor: "rgba(218, 134, 78, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.36,
    warmthShift: 0.60,
  },
  samarkand_turquoise_fajr_mist: {
    id: "samarkand_turquoise_fajr_mist",
    labelBg: "Самарканд — Тюркоазена Утринна Мъгла на Фаджр",
    skyTopTint: "#0B2438",
    skyBottomTint: "#5AB8C4",
    accentGlow: "#FFF6D6",
    shadowTint: "#061420",
    fogColor: "rgba(138, 224, 232, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.26,
    warmthShift: -0.14,
  },
  samarkand_amber_mashrabiya_asr: {
    id: "samarkand_amber_mashrabiya_asr",
    labelBg: "Самарканд — Кехлибарен Асир през Машрабия",
    skyTopTint: "#142644",
    skyBottomTint: "#D99244",
    accentGlow: "#FFE8A8",
    shadowTint: "#091324",
    fogColor: "rgba(232, 168, 86, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.36,
    warmthShift: 0.58,
  },
  andalus_fountain_fajr_sapphire: {
    id: "andalus_fountain_fajr_sapphire",
    labelBg: "Андалуски Шадраван — Сапфирено Разсъмване",
    skyTopTint: "#0B1E3D",
    skyBottomTint: "#4E8EA8",
    accentGlow: "#F8E0A0",
    shadowTint: "#061126",
    fogColor: "rgba(126, 200, 224, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.24,
    warmthShift: -0.18,
  },
  andalusian_aqueduct_amber: {
    id: "andalusian_aqueduct_amber",
    labelBg: "Андалуски Акведукт (Кехлибар & Тюркоаз)",
    skyTopTint: "#0D2434",
    skyBottomTint: "#D99B4E",
    accentGlow: "#FFE6A8",
    shadowTint: "#07141E",
    fogColor: "rgba(222, 188, 128, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.26,
    warmthShift: 0.36,
  },
  candelabra_sanctuary_gold: {
    id: "candelabra_sanctuary_gold",
    labelBg: "Михрабен Свещник (Топло Злато & Нощ)",
    skyTopTint: "#0B1124",
    skyBottomTint: "#C8933B",
    accentGlow: "#FFF2C2",
    shadowTint: "#050812",
    fogColor: "rgba(245, 206, 120, 0.15)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.18,
    warmthShift: 0.52,
  },
  alhambra_beacon_amber_night: {
    id: "alhambra_beacon_amber_night",
    labelBg: "Алхамбра — Нощен Факел и Златен Михраб",
    skyTopTint: "#081022",
    skyBottomTint: "#D48836",
    accentGlow: "#FFE9A8",
    shadowTint: "#040814",
    fogColor: "rgba(242, 184, 92, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: -0.22,
    warmthShift: 0.56,
  },
  medina_oasis_fajr_emerald: {
    id: "medina_oasis_fajr_emerald",
    labelBg: "Медина — Оазисно Разсъмване и Смарагд",
    skyTopTint: "#0A2426",
    skyBottomTint: "#46A896",
    accentGlow: "#FCE7A4",
    shadowTint: "#051416",
    fogColor: "rgba(116, 224, 198, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.28,
    warmthShift: -0.08,
  },
  qayrawan_qandil_gold_isha: {
    id: "qayrawan_qandil_gold_isha",
    labelBg: "Кайруан — Звезден Кандил и Златна Иша",
    skyTopTint: "#0B1126",
    skyBottomTint: "#6E4B23",
    accentGlow: "#FFE39A",
    shadowTint: "#040712",
    fogColor: "rgba(246, 194, 96, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.25,
    sunAngleRad: -0.24,
    warmthShift: 0.52,
  },
  cordoba_ibrik_dawn_jade: {
    id: "cordoba_ibrik_dawn_jade",
    labelBg: "Кордоба — Ибрик и Нефритен Фаджр",
    skyTopTint: "#0D272B",
    skyBottomTint: "#56B4A6",
    accentGlow: "#FFF1B8",
    shadowTint: "#061518",
    fogColor: "rgba(134, 232, 212, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.30,
    warmthShift: -0.06,
  },
  fez_zellige_emerald_maghrib: {
    id: "fez_zellige_emerald_maghrib",
    labelBg: "Фес — Зелидж Изумруд и Магриб",
    skyTopTint: "#081C24",
    skyBottomTint: "#3E7A66",
    accentGlow: "#FFE6A0",
    shadowTint: "#040E14",
    fogColor: "rgba(246, 200, 102, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.22,
    warmthShift: 0.44,
  },
  damascus_marble_fajr_pearl: {
    id: "damascus_marble_fajr_pearl",
    labelBg: "Дамаск — Мраморна Перла и Фаджр",
    skyTopTint: "#102430",
    skyBottomTint: "#76BDB5",
    accentGlow: "#FFF6CC",
    shadowTint: "#07131A",
    fogColor: "rgba(182, 240, 232, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.32,
    warmthShift: -0.04,
  },
  cordoba_zellige_twilight_teal: {
    id: "cordoba_zellige_twilight_teal",
    labelBg: "Кордобски Зелидж (Тюркоаз & Ковано Злато)",
    skyTopTint: "#0A1C2C",
    skyBottomTint: "#1E6674",
    accentGlow: "#FFEAA8",
    shadowTint: "#05101A",
    fogColor: "rgba(116, 204, 214, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.22,
    warmthShift: -0.12,
  },
  damascus_rosewater_dawn_amber: {
    id: "damascus_rosewater_dawn_amber",
    labelBg: "Дамаскинска Зора (Розов Кехлибар & Сребро)",
    skyTopTint: "#1A1934",
    skyBottomTint: "#D4886A",
    accentGlow: "#FFF1D0",
    shadowTint: "#0B0D1D",
    fogColor: "rgba(238, 184, 152, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.28,
    warmthShift: 0.44,
  },
  baghdad_brass_chandelier_isha: {
    id: "baghdad_brass_chandelier_isha",
    labelBg: "Багдадски Полилей (Нощен Лапис & Ковано Злато)",
    skyTopTint: "#081226",
    skyBottomTint: "#233C5E",
    accentGlow: "#FFE9A6",
    shadowTint: "#040814",
    fogColor: "rgba(246, 204, 108, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.18,
    warmthShift: 0.48,
  },
  cordoba_pomegranate_courtyard_duha: {
    id: "cordoba_pomegranate_courtyard_duha",
    labelBg: "Кордобска Градина (Утринен Духа & Смарагд)",
    skyTopTint: "#122B32",
    skyBottomTint: "#B98856",
    accentGlow: "#FFF2C4",
    shadowTint: "#08171B",
    fogColor: "rgba(236, 198, 140, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.34,
    warmthShift: 0.38,
  },
  samarkand_astrolabe_indigo_gold: {
    id: "samarkand_astrolabe_indigo_gold",
    labelBg: "Самарканд — Астролабия и Индигово Злато",
    skyTopTint: "#0A102B",
    skyBottomTint: "#3E5485",
    accentGlow: "#FFE6A3",
    shadowTint: "#040714",
    fogColor: "rgba(244, 198, 102, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.20,
    warmthShift: 0.38,
  },
  granada_pomegranate_amber_dawn: {
    id: "granada_pomegranate_amber_dawn",
    labelBg: "Гранада — Наров Двор и Кехлибарена Зора",
    skyTopTint: "#1E162B",
    skyBottomTint: "#B56A4C",
    accentGlow: "#FFEBC2",
    shadowTint: "#0E0914",
    fogColor: "rgba(255, 196, 134, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.32,
    warmthShift: 0.56,
  },
  cordoba_sabil_turquoise_gold: {
    id: "cordoba_sabil_turquoise_gold",
    labelBg: "Кордоба — Сабил и Тюркоазено Злато",
    skyTopTint: "#08202A",
    skyBottomTint: "#286C74",
    accentGlow: "#FFE6A8",
    shadowTint: "#041016",
    fogColor: "rgba(153, 246, 228, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.18,
    warmthShift: 0.28,
  },
  fez_kufic_parchment_amber: {
    id: "fez_kufic_parchment_amber",
    labelBg: "Фес — Куфически Пергамент и Кехлибар",
    skyTopTint: "#1C1410",
    skyBottomTint: "#9E6C3E",
    accentGlow: "#FFF0C4",
    shadowTint: "#0D0906",
    fogColor: "rgba(255, 214, 140, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.26,
    warmthShift: 0.52,
  },
  fez_cobalt_ceramic_maghrib: {
    id: "fez_cobalt_ceramic_maghrib",
    labelBg: "Фес — Кобалтов Керамичен Магриб",
    skyTopTint: "#091433",
    skyBottomTint: "#2F5899",
    accentGlow: "#FFE49E",
    shadowTint: "#04091A",
    fogColor: "rgba(186, 212, 255, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.24,
    warmthShift: 0.28,
  },
  seville_citrus_courtyard_fajr: {
    id: "seville_citrus_courtyard_fajr",
    labelBg: "Севиля — Цитрусов Двор на Фаджр",
    skyTopTint: "#0D2426",
    skyBottomTint: "#4F8A7C",
    accentGlow: "#FFF1C4",
    shadowTint: "#061414",
    fogColor: "rgba(232, 248, 220, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.22,
  },
  cordoba_cypress_fajr_emerald: {
    id: "cordoba_cypress_fajr_emerald",
    labelBg: "Кордоба — Кипарисова Зора и Изумруд",
    skyTopTint: "#071C1A",
    skyBottomTint: "#1E6659",
    accentGlow: "#E6FFF2",
    shadowTint: "#030E0C",
    fogColor: "rgba(110, 231, 183, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.22,
    warmthShift: 0.24,
  },
  damascus_dallah_amber_isha: {
    id: "damascus_dallah_amber_isha",
    labelBg: "Дамаск — Месингова Дала и Кехлибарена Иша",
    skyTopTint: "#140D12",
    skyBottomTint: "#8A542B",
    accentGlow: "#FFE9B0",
    shadowTint: "#0A0608",
    fogColor: "rgba(255, 206, 128, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.30,
    warmthShift: 0.56,
  },
  granada_olive_terrace_fajr: {
    id: "granada_olive_terrace_fajr",
    labelBg: "Гранада — Маслинова Тераса и Зора Фаджр",
    skyTopTint: "#0C1E1C",
    skyBottomTint: "#3E7B68",
    accentGlow: "#E6FCD8",
    shadowTint: "#05100E",
    fogColor: "rgba(167, 243, 208, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.24,
    warmthShift: 0.28,
  },
  fez_mabkhara_amber_twilight: {
    id: "fez_mabkhara_amber_twilight",
    labelBg: "Фес — Месингова Мабхара и Кехлибарен Здрач",
    skyTopTint: "#160E14",
    skyBottomTint: "#8F5829",
    accentGlow: "#FFE8AC",
    shadowTint: "#0B0709",
    fogColor: "rgba(253, 212, 134, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.32,
    warmthShift: 0.58,
  },
  kairouan_pearl_lantern_dusk: {
    id: "kairouan_pearl_lantern_dusk",
    labelBg: "Кайруан — Седефен Фенер на Здрач",
    skyTopTint: "#10162E",
    skyBottomTint: "#4F3F6B",
    accentGlow: "#FDEFC8",
    shadowTint: "#070914",
    fogColor: "rgba(224, 214, 245, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.22,
    warmthShift: 0.34,
  },
  alhambra_blossom_marble_fajr: {
    id: "alhambra_blossom_marble_fajr",
    labelBg: "Алхамбра — Портокалов Цвят & Мраморен Фаджр",
    skyTopTint: "#0E2229",
    skyBottomTint: "#6B8E8E",
    accentGlow: "#FFF4D6",
    shadowTint: "#071317",
    fogColor: "rgba(240, 248, 244, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.28,
    warmthShift: 0.20,
  },
  istanbul_imaret_hearth_amber: {
    id: "istanbul_imaret_hearth_amber",
    labelBg: "Истанбул — Имарет Огнище и Топъл Кехлибар",
    skyTopTint: "#160F14",
    skyBottomTint: "#945B2A",
    accentGlow: "#FFE6A8",
    shadowTint: "#0B0709",
    fogColor: "rgba(255, 210, 134, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.28,
    warmthShift: 0.58,
  },
  medina_sahn_rain_pearl: {
    id: "medina_sahn_rain_pearl",
    labelBg: "Медина — Мраморен Сахн и Дъждовен Перлен Изгрев",
    skyTopTint: "#091826",
    skyBottomTint: "#2C6B82",
    accentGlow: "#E2F4FF",
    shadowTint: "#040A12",
    fogColor: "rgba(186, 230, 253, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,

    warmthShift: 0.18,
  },
  cordoba_scriptorium_gold_duha: {
    id: "cordoba_scriptorium_gold_duha",
    labelBg: "Кордоба — Скрипторий Златен Духа",
    skyTopTint: "#1C140A",
    skyBottomTint: "#9A6B2F",
    accentGlow: "#FFE9A3",
    shadowTint: "#0D0904",
    fogColor: "rgba(255, 224, 146, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.34,
    warmthShift: 0.62,
  },
  damascus_fanous_amber_tahajjud: {
    id: "damascus_fanous_amber_tahajjud",
    labelBg: "Дамаск — Ажурен Фанус и Кехлибарен Тахаджуд",
    skyTopTint: "#091021",
    skyBottomTint: "#3E3224",
    accentGlow: "#FDE68A",
    shadowTint: "#040812",
    fogColor: "rgba(245, 199, 107, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.26,
    warmthShift: 0.44,
  },
  cordoba_fanous_starlight_isha: {
    id: "cordoba_fanous_starlight_isha",
    labelBg: "Кордоба — Звезден Фанус на Иша",
    skyTopTint: "#0B1126",
    skyBottomTint: "#5B3E2B",
    accentGlow: "#FFE6A3",
    shadowTint: "#050814",
    fogColor: "rgba(245, 199, 107, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.24,
    warmthShift: 0.48,
  },
  granada_myrtle_fountain_duha: {
    id: "granada_myrtle_fountain_duha",
    labelBg: "Гранада — Миртов Двор & Шадраван на Духа",
    skyTopTint: "#0A2422",
    skyBottomTint: "#3E7A6B",
    accentGlow: "#E8FFF5",
    shadowTint: "#051412",
    fogColor: "rgba(134, 239, 198, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.20,
  },
  damascus_turquoise_qandil_maghrib: {
    id: "damascus_turquoise_qandil_maghrib",
    labelBg: "Дамаск — Тюркоазен Кандил на Магриб",
    skyTopTint: "#0A1929",
    skyBottomTint: "#1E5B63",
    accentGlow: "#99F6E4",
    shadowTint: "#040D18",
    fogColor: "rgba(94, 234, 212, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.22,
    warmthShift: 0.32,
  },
  bursa_samovar_courtyard_fajr: {
    id: "bursa_samovar_courtyard_fajr",
    labelBg: "Бурса — Меден Самовар & Двор на Фаджр",
    skyTopTint: "#0F1B2D",
    skyBottomTint: "#6B4429",
    accentGlow: "#FDE68A",
    shadowTint: "#070C16",
    fogColor: "rgba(253, 224, 132, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.28,
    warmthShift: 0.44,
  },
  fez_scriptorium_gold_leaf_dawn: {
    id: "fez_scriptorium_gold_leaf_dawn",
    labelBg: "Фес — Куфически Скрипторий и Златен Изгрев",
    skyTopTint: "#14101B",
    skyBottomTint: "#8A5E2B",
    accentGlow: "#FEF08A",
    shadowTint: "#09070D",
    fogColor: "rgba(253, 224, 138, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.24,
    warmthShift: 0.54,
  },
  oasis_well_starlight_indigo: {
    id: "oasis_well_starlight_indigo",
    labelBg: "Оазисен Кладенец — Звездно Индиго и Прозрачна Вода",
    skyTopTint: "#061022",
    skyBottomTint: "#1E4B6E",
    accentGlow: "#BAE6FD",
    shadowTint: "#030712",
    fogColor: "rgba(125, 211, 252, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.12,
  },
  cordoba_shamsa_gold_duha: {
    id: "cordoba_shamsa_gold_duha",
    labelBg: "Кордоба — Златна Шамса и Утро на Духа",
    skyTopTint: "#101936",
    skyBottomTint: "#7D5A2A",
    accentGlow: "#FDE68A",
    shadowTint: "#070B1A",
    fogColor: "rgba(253, 224, 132, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.26,
    warmthShift: 0.48,
  },
  medina_mishkat_amber_isha: {
    id: "medina_mishkat_amber_isha",
    labelBg: "Медина — Кехлибарен Мишкат на Иша",
    skyTopTint: "#090F22",
    skyBottomTint: "#5B3324",
    accentGlow: "#FDBA74",
    shadowTint: "#040712",
    fogColor: "rgba(251, 191, 114, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.26,
    warmthShift: 0.42,
  },
  fez_cedar_atelier_golden_asr: {
    id: "fez_cedar_atelier_golden_asr",
    labelBg: "Фес — Кедрово Ателие и Златен Асър",
    skyTopTint: "#1A120A",
    skyBottomTint: "#9E6A30",
    accentGlow: "#FDE68A",
    shadowTint: "#0C0804",
    fogColor: "rgba(251, 191, 36, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.31,
    warmthShift: 0.58,
  },
  qayrawan_emerald_qandil_isha: {
    id: "qayrawan_emerald_qandil_isha",
    labelBg: "Кайруан — Изумруден Кандил и Нощна Иша",
    skyTopTint: "#06181A",
    skyBottomTint: "#1E524B",
    accentGlow: "#A7F3D0",
    shadowTint: "#030B0D",
    fogColor: "rgba(52, 211, 153, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: -0.25,
    warmthShift: 0.22,
  },
  cordoba_turquoise_fanous_isha: {
    id: "cordoba_turquoise_fanous_isha",
    labelBg: "Кордоба — Тюркоазен Фанус и Нощно Сияние",
    skyTopTint: "#051420",
    skyBottomTint: "#134E5E",
    accentGlow: "#5EEAD4",
    shadowTint: "#030912",
    fogColor: "rgba(45, 212, 191, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.18,
    warmthShift: 0.16,
  },
  fez_cedar_clepsydra_duha: {
    id: "fez_cedar_clepsydra_duha",
    labelBg: "Фес — Кедров Пясъчен Часовник и Утринна Светлина",
    skyTopTint: "#181218",
    skyBottomTint: "#946230",
    accentGlow: "#FDE68A",
    shadowTint: "#0A0708",
    fogColor: "rgba(251, 191, 36, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.28,
    warmthShift: 0.56,
  },
  samarkand_lapis_gold_duha: {
    id: "samarkand_lapis_gold_duha",
    labelBg: "Самарканд — Лазурна Мозайка и Златен Духа",
    skyTopTint: "#0D1B3E",
    skyBottomTint: "#3B6CB7",
    accentGlow: "#FDE68A",
    shadowTint: "#060D1F",
    fogColor: "rgba(147, 197, 253, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.44,
  },
  qayrawan_cedar_amber_maghrib: {
    id: "qayrawan_cedar_amber_maghrib",
    labelBg: "Кайруан — Кедров Полилей и Кехлибарен Магриб",
    skyTopTint: "#1C1216",
    skyBottomTint: "#9A5B2C",
    accentGlow: "#FCD34D",
    shadowTint: "#0D0708",
    fogColor: "rgba(245, 158, 11, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.30,
    warmthShift: 0.62,
  },
  cordoba_alabaster_twilight_gold: {
    id: "cordoba_alabaster_twilight_gold",
    labelBg: "Кордова — Алабастрова Арка и Златен Здрач",
    skyTopTint: "#1B1626",
    skyBottomTint: "#A86C35",
    accentGlow: "#FEF3C7",
    shadowTint: "#0E0A14",
    fogColor: "rgba(253, 224, 132, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: 0.29,
    warmthShift: 0.64,
  },
  baghdad_observatory_amber_lapis: {
    id: "baghdad_observatory_amber_lapis",
    labelBg: "Багдад — Воден Астролаб и Лазурен Кехлибар",
    skyTopTint: "#0B1633",
    skyBottomTint: "#2D5B9E",
    accentGlow: "#FDE68A",
    shadowTint: "#050B1C",
    fogColor: "rgba(147, 197, 253, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.25,
    warmthShift: 0.42,
  },
  fez_emerald_zellige_fajr: {
    id: "fez_emerald_zellige_fajr",
    labelBg: "Фес — Изумруден Зелидж и Златна Зора",
    skyTopTint: "#071E1D",
    skyBottomTint: "#1C6B5C",
    accentGlow: "#6EE7B7",
    shadowTint: "#031011",
    fogColor: "rgba(110, 231, 183, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.23,
    sunAngleRad: -0.28,
    warmthShift: 0.18,
  },
  qayrawan_limestone_amber_maghrib: {
    id: "qayrawan_limestone_amber_maghrib",
    labelBg: "Кайруан — Варовиков Свод и Кехлибарен Магриб",
    skyTopTint: "#1F1522",
    skyBottomTint: "#B57136",
    accentGlow: "#FDE68A",
    shadowTint: "#100A14",
    fogColor: "rgba(251, 191, 114, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.24,
    sunAngleRad: 0.34,
    warmthShift: 0.68,
  },
  walnut_roastery_warmth: {
    id: "walnut_roastery_warmth",
    labelBg: "Орехов Бар & Топъл Кехлибар",
    skyTopTint: "#332219",
    skyBottomTint: "#BA7D4B",
    accentGlow: "#FFE0A3",
    shadowTint: "#1B110C",
    fogColor: "rgba(212, 148, 92, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.2,
    sunAngleRad: 0.26,
    warmthShift: 0.66,
  },
  alpine_gondola_crystal: {
    id: "alpine_gondola_crystal",
    labelBg: "Алпийски Кристален Въздух",
    skyTopTint: "#2C6394",
    skyBottomTint: "#DCEFFA",
    accentGlow: "#F5FBFF",
    shadowTint: "#1A324A",
    fogColor: "rgba(196, 232, 250, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.16,
    sunAngleRad: -0.22,
    warmthShift: -0.32,
  },
  cocoa_patisserie_warmth: {
    id: "cocoa_patisserie_warmth",
    labelBg: "Топло Какао & Патисерия",
    skyTopTint: "#2C1A14",
    skyBottomTint: "#9E623C",
    accentGlow: "#FFE0A8",
    shadowTint: "#1A0E0A",
    fogColor: "rgba(196, 130, 82, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.2,
    sunAngleRad: 0.26,
    warmthShift: 0.66,
  },
  cedar_nordic_daylight: {
    id: "cedar_nordic_daylight",
    labelBg: "Кедрова Скандинавска Светлина",
    skyTopTint: "#8FA8BA",
    skyBottomTint: "#F2E6D6",
    accentGlow: "#FFF8EB",
    shadowTint: "#2E353D",
    fogColor: "rgba(224, 214, 198, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.16,
    sunAngleRad: -0.18,
    warmthShift: 0.18,
  },
  sapphire_mihrab_tahajjud_glow: {
    id: "sapphire_mihrab_tahajjud_glow",
    labelBg: "Сапфирен Михраб Тахаджуд",
    skyTopTint: "#08142C",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#FDE68A",
    shadowTint: "#050B18",
    fogColor: "rgba(96, 165, 250, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.32,
    warmthShift: -0.24,
  },
  andalusian_rosewater_fajr_mist: {
    id: "andalusian_rosewater_fajr_mist",
    labelBg: "Андалуска Розова Зора Фаджр",
    skyTopTint: "#2A1F3D",
    skyBottomTint: "#D98A9C",
    accentGlow: "#FEF3C7",
    shadowTint: "#1A1226",
    fogColor: "rgba(251, 207, 232, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: 0.28,
    warmthShift: 0.34,
  },
  granada_jade_mishkat_maghrib: {
    id: "granada_jade_mishkat_maghrib",
    labelBg: "Гранада Нефритен Мишкат Магриб",
    skyTopTint: "#06211C",
    skyBottomTint: "#0E4F42",
    accentGlow: "#F5D06B",
    shadowTint: "#041411",
    fogColor: "rgba(52, 211, 153, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.26,
    warmthShift: 0.14,
  },
  samarkand_lapis_folio_fajr: {
    id: "samarkand_lapis_folio_fajr",
    labelBg: "Самарканд Лазурен Фолио Фаджр",
    skyTopTint: "#0B1638",
    skyBottomTint: "#24438E",
    accentGlow: "#FDE68A",
    shadowTint: "#060C1E",
    fogColor: "rgba(147, 197, 253, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.22,
    warmthShift: -0.16,
  },
  samarkand_emerald_fanous_tahajjud: {
    id: "samarkand_emerald_fanous_tahajjud",
    labelBg: "Самарканд Изумруден Фанус Тахаджуд",
    skyTopTint: "#06161C",
    skyBottomTint: "#0F4C5C",
    accentGlow: "#6EE7B7",
    shadowTint: "#040E12",
    fogColor: "rgba(52, 211, 153, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.30,
    warmthShift: -0.18,
  },
  damascus_saffron_courtyard_duha: {
    id: "damascus_saffron_courtyard_duha",
    labelBg: "Дамаски Шафранов Двор Духа",
    skyTopTint: "#2C1D0E",
    skyBottomTint: "#D97706",
    accentGlow: "#FEF08A",
    shadowTint: "#1C1208",
    fogColor: "rgba(253, 224, 71, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.19,
    sunAngleRad: 0.26,
    warmthShift: 0.38,
  },
  cordoba_cedar_amber_sanctuary: {
    id: "cordoba_cedar_amber_sanctuary",
    labelBg: "Кордобски Кедров и Кехлибарен Михраб",
    skyTopTint: "#1B120C",
    skyBottomTint: "#B45309",
    accentGlow: "#FDE68A",
    shadowTint: "#130B06",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.22,
    warmthShift: 0.36,
  },
  andalus_turquoise_courtyard_dusk: {
    id: "andalus_turquoise_courtyard_dusk",
    labelBg: "Андалуски Тюркоазен Двор в Здрача",
    skyTopTint: "#081C24",
    skyBottomTint: "#0F766E",
    accentGlow: "#5EEAD4",
    shadowTint: "#041118",
    fogColor: "rgba(94, 234, 212, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: -0.28,
    warmthShift: -0.14,
  },
  bukhara_turquoise_dome_fajr: {
    id: "bukhara_turquoise_dome_fajr",
    labelBg: "Бухара Тюркоазен Купол Фаджр",
    skyTopTint: "#071D26",
    skyBottomTint: "#125E66",
    accentGlow: "#FDE68A",
    shadowTint: "#041218",
    fogColor: "rgba(45, 212, 191, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.24,
    warmthShift: -0.12,
  },
  cordoba_amber_colonnade_maghrib: {
    id: "cordoba_amber_colonnade_maghrib",
    labelBg: "Кордоба Кехлибарена Колонада Магриб",
    skyTopTint: "#26120B",
    skyBottomTint: "#9A4A1C",
    accentGlow: "#FEF08A",
    shadowTint: "#170A06",
    fogColor: "rgba(251, 191, 36, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.28,
    warmthShift: 0.36,
  },
  fez_qarawiyyin_turquoise_amber_dawn: {
    id: "fez_qarawiyyin_turquoise_amber_dawn",
    labelBg: "Фас Ал-Карауин Тюркоаз и Кехлибар Фаджр",
    skyTopTint: "#071E26",
    skyBottomTint: "#0F6C72",
    accentGlow: "#FDE68A",
    shadowTint: "#041218",
    fogColor: "rgba(45, 212, 191, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.24,
    warmthShift: 0.08,
  },
  aleppo_pomegranate_gold_courtyard: {
    id: "aleppo_pomegranate_gold_courtyard",
    labelBg: "Алепски Наров и Златен Двор Духа",
    skyTopTint: "#21100C",
    skyBottomTint: "#9F3B24",
    accentGlow: "#FEF08A",
    shadowTint: "#150907",
    fogColor: "rgba(251, 191, 36, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.28,
    warmthShift: 0.38,
  },
  alhambra_amber_muqarnas: {
    id: "alhambra_amber_muqarnas",
    labelBg: "Алхамбра Кехлибарен Мукарнас",
    skyTopTint: "#1F120A",
    skyBottomTint: "#9A4C1F",
    accentGlow: "#FDE68A",
    shadowTint: "#120A06",
    fogColor: "rgba(245, 158, 11, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.36,
  },
  isfahan_saffron_turquoise: {
    id: "isfahan_saffron_turquoise",
    labelBg: "Исфахан Шафран и Тюркоаз Двор",
    skyTopTint: "#071E26",
    skyBottomTint: "#0F6C72",
    accentGlow: "#FEF08A",
    shadowTint: "#041218",
    fogColor: "rgba(45, 212, 191, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.22,
    warmthShift: 0.12,
  },
  alhambra_cobalt_amber_courtyard: {
    id: "alhambra_cobalt_amber_courtyard",
    labelBg: "Алхамбра Кобалтов и Кехлибарен Двор",
    skyTopTint: "#08142C",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#FDE68A",
    shadowTint: "#050B18",
    fogColor: "rgba(96, 165, 250, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.22,
    warmthShift: 0.14,
  },
  isfahan_turquoise_gold_vault: {
    id: "isfahan_turquoise_gold_vault",
    labelBg: "Исфахански Тюркоазен и Златен Свод",
    skyTopTint: "#062028",
    skyBottomTint: "#0F766E",
    accentGlow: "#FEF08A",
    shadowTint: "#04141A",
    fogColor: "rgba(45, 212, 191, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.24,
    warmthShift: 0.18,
  },
  samarkand_lapis_gold_observatory: {
    id: "samarkand_lapis_gold_observatory",
    labelBg: "Самаркандска Лазурна Обсерватория",
    skyTopTint: "#07132B",
    skyBottomTint: "#1D4ED8",
    accentGlow: "#FDE68A",
    shadowTint: "#040A18",
    fogColor: "rgba(96, 165, 250, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.24,
    warmthShift: 0.14,
  },
  cairo_mamluk_amber_sanctuary: {
    id: "cairo_mamluk_amber_sanctuary",
    labelBg: "Каирско Мамлюкско Кехлибарено Светилище",
    skyTopTint: "#1A1108",
    skyBottomTint: "#92400E",
    accentGlow: "#FEF3C7",
    shadowTint: "#0D0804",
    fogColor: "rgba(251, 191, 36, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.20,
    warmthShift: 0.22,
  },
  qayrawan_honey_teak_sanctuary: {
    id: "qayrawan_honey_teak_sanctuary",
    labelBg: "Кайруан Меден Тиков Минбар",
    skyTopTint: "#1C120B",
    skyBottomTint: "#8C4E22",
    accentGlow: "#FDE68A",
    shadowTint: "#110B07",
    fogColor: "rgba(217, 155, 43, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.27,
    warmthShift: 0.36,
  },
  samarkand_lapis_meridian_twilight: {
    id: "samarkand_lapis_meridian_twilight",
    labelBg: "Самарканд Лазурен Меридианен Здрач",
    skyTopTint: "#08172E",
    skyBottomTint: "#1B4B7A",
    accentGlow: "#FEF08A",
    shadowTint: "#050E1C",
    fogColor: "rgba(96, 165, 250, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.22,
    warmthShift: 0.18,
  },
  qayrawan_amber_meridian_dusk: {
    id: "qayrawan_amber_meridian_dusk",
    labelBg: "Кайруански Кехлибарен Меридианен Здрач",
    skyTopTint: "#13172B",
    skyBottomTint: "#9A5B25",
    accentGlow: "#FDE68A",
    shadowTint: "#0B0E1A",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.30,
    warmthShift: 0.42,
  },
  bukhara_turquoise_lapis_sanctuary: {
    id: "bukhara_turquoise_lapis_sanctuary",
    labelBg: "Бухарско Тюркоазено и Лазурно Светилище",
    skyTopTint: "#071A2F",
    skyBottomTint: "#0D6E6E",
    accentGlow: "#99F6E4",
    shadowTint: "#04101E",
    fogColor: "rgba(45, 212, 191, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.26,
    warmthShift: -0.18,
  },
  konya_turquoise_amber_sanctuary: {
    id: "konya_turquoise_amber_sanctuary",
    labelBg: "Коня Селджукско Тюркоазено Светилище",
    skyTopTint: "#062226",
    skyBottomTint: "#0F5E5B",
    accentGlow: "#99F6E4",
    shadowTint: "#041418",
    fogColor: "rgba(45, 212, 191, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.26,
    warmthShift: 0.22,
  },
  baghdad_cobalt_lantern_observatory: {
    id: "baghdad_cobalt_lantern_observatory",
    labelBg: "Багдад Байт ал-Хикма Кобалтов Свод",
    skyTopTint: "#07132B",
    skyBottomTint: "#1D3E78",
    accentGlow: "#FDE68A",
    shadowTint: "#040A18",
    fogColor: "rgba(59, 130, 246, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.20,
    sunAngleRad: 0.20,
    warmthShift: 0.26,
  },
  iznik_turquoise_sanctuary_dawn: {
    id: "iznik_turquoise_sanctuary_dawn",
    labelBg: "Изник Тюркоазена Светилищна Зора",
    skyTopTint: "#081C2E",
    skyBottomTint: "#135D66",
    accentGlow: "#FEF08A",
    shadowTint: "#05111C",
    fogColor: "rgba(45, 212, 191, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.25,
    warmthShift: 0.24,
  },
  herat_lapis_amber_scriptorium: {
    id: "herat_lapis_amber_scriptorium",
    labelBg: "Херат Лазурно-Кехлибарен Скрипторий",
    skyTopTint: "#0A1530",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#F5C76B",
    shadowTint: "#060C1B",
    fogColor: "rgba(245, 199, 107, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.28,
    warmthShift: 0.30,
  },
  damascus_umayyad_emerald_dawn: {
    id: "damascus_umayyad_emerald_dawn",
    labelBg: "Дамаска Омаядска Изумрудена Зора",
    skyTopTint: "#06211B",
    skyBottomTint: "#047857",
    accentGlow: "#FEF08A",
    shadowTint: "#03120E",
    fogColor: "rgba(16, 185, 129, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.22,
    warmthShift: 0.15,
  },
  cordoba_mezquita_crimson_gold_dusk: {
    id: "cordoba_mezquita_crimson_gold_dusk",
    labelBg: "Кордобски Мескита Рубинено-Златен Здрач",
    skyTopTint: "#1E0B0B",
    skyBottomTint: "#991B1B",
    accentGlow: "#FDE68A",
    shadowTint: "#100505",
    fogColor: "rgba(245, 158, 11, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.22,
    warmthShift: 0.24,
  },
  alquds_olive_limestone_fajr: {
    id: "alquds_olive_limestone_fajr",
    labelBg: "Ал-Кудс Маслиново-Златна Зора",
    skyTopTint: "#111A14",
    skyBottomTint: "#3F6212",
    accentGlow: "#FEF08A",
    shadowTint: "#080E0A",
    fogColor: "rgba(132, 204, 22, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.20,
    warmthShift: 0.22,
  },
  maragheh_indigo_brass_observatory: {
    id: "maragheh_indigo_brass_observatory",
    labelBg: "Мараге Индигово-Месингова Обсерватория",
    skyTopTint: "#0A0E24",
    skyBottomTint: "#312E81",
    accentGlow: "#F5C76B",
    shadowTint: "#050714",
    fogColor: "rgba(129, 140, 248, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.18,
  },
  toledo_sapphire_brass_twilight: {
    id: "toledo_sapphire_brass_twilight",
    labelBg: "Толедо Сапфирено-Месингов Здрач",
    skyTopTint: "#071329",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#F5C76B",
    shadowTint: "#040A17",
    fogColor: "rgba(56, 189, 248, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.22,
    warmthShift: 0.19,
  },
  sanaa_alabaster_sidr_dawn: {
    id: "sanaa_alabaster_sidr_dawn",
    labelBg: "Санаа Алебастрово-Медена Зора",
    skyTopTint: "#1B120C",
    skyBottomTint: "#78350F",
    accentGlow: "#FEF08A",
    shadowTint: "#0F0A06",
    fogColor: "rgba(245, 158, 11, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.21,
    warmthShift: 0.25,
  },
  sanaa_qamariya_amber_dawn: {
    id: "sanaa_qamariya_amber_dawn",
    labelBg: "Санаа Камария Кехлибарена Зора",
    skyTopTint: "#1C1010",
    skyBottomTint: "#9A3412",
    accentGlow: "#FDE68A",
    shadowTint: "#0D0707",
    fogColor: "rgba(245, 158, 11, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.22,
    warmthShift: 0.25,
  },
  palermo_sapphire_astrolabe_night: {
    id: "palermo_sapphire_astrolabe_night",
    labelBg: "Палермо Сапфирено-Месингова Нощ",
    skyTopTint: "#071026",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#F5C76B",
    shadowTint: "#040814",
    fogColor: "rgba(56, 189, 248, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.21,
    warmthShift: 0.16,
  },
  fustat_nile_sapphire_brass_dusk: {
    id: "fustat_nile_sapphire_brass_dusk",
    labelBg: "Фустат Сапфирено-Месингов Здрач",
    skyTopTint: "#071426",
    skyBottomTint: "#1D4E89",
    accentGlow: "#F7CE68",
    shadowTint: "#040A14",
    fogColor: "rgba(56, 189, 248, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.19,
  },
  kashan_cobalt_luster_amber_dawn: {
    id: "kashan_cobalt_luster_amber_dawn",
    labelBg: "Кашан Кобалтово-Кехлибарена Зора",
    skyTopTint: "#0C1430",
    skyBottomTint: "#1E40AF",
    accentGlow: "#FCD34D",
    shadowTint: "#060A18",
    fogColor: "rgba(251, 191, 36, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.26,
    warmthShift: 0.25,
  },
  merv_seljuk_turquoise_dusk: {
    id: "merv_seljuk_turquoise_dusk",
    labelBg: "Мерв Селджукски Тюркоазен Здрач",
    skyTopTint: "#061A24",
    skyBottomTint: "#0F766E",
    accentGlow: "#F5C76B",
    shadowTint: "#030D14",
    fogColor: "rgba(20, 184, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.24,
    warmthShift: 0.18,
  },
  marrakech_koutoubia_saffron_twilight: {
    id: "marrakech_koutoubia_saffron_twilight",
    labelBg: "Маракеш Кутубия Шафранен Здрач",
    skyTopTint: "#1F0E0A",
    skyBottomTint: "#B45309",
    accentGlow: "#FDE68A",
    shadowTint: "#100705",
    fogColor: "rgba(234, 88, 12, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.27,
  },
  tabriz_cobalt_gold_sanctuary: {
    id: "tabriz_cobalt_gold_sanctuary",
    labelBg: "Тебриз Кобалтово-Златен Храм",
    skyTopTint: "#07142B",
    skyBottomTint: "#1D4ED8",
    accentGlow: "#F5C76B",
    shadowTint: "#040917",
    fogColor: "rgba(37, 99, 235, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.23,
    warmthShift: 0.18,
  },
  muscat_luban_amber_courtyard: {
    id: "muscat_luban_amber_courtyard",
    labelBg: "Маскат Тамянено-Кехлибарен Двор",
    skyTopTint: "#1A120A",
    skyBottomTint: "#92400E",
    accentGlow: "#FDE68A",
    shadowTint: "#0E0905",
    fogColor: "rgba(217, 119, 6, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.26,
  },
  yazd_badgir_amber_dusk: {
    id: "yazd_badgir_amber_dusk",
    labelBg: "Йезд Бадгир Тюркоазено-Кехлибарен Здрач",
    skyTopTint: "#0B1622",
    skyBottomTint: "#115E59",
    accentGlow: "#F5C76B",
    shadowTint: "#050B12",
    fogColor: "rgba(20, 184, 166, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.24,
    warmthShift: 0.22,
  },
  chinguetti_sahara_parchment_fajr: {
    id: "chinguetti_sahara_parchment_fajr",
    labelBg: "Шингети Сахарски Пергамент Фаджр",
    skyTopTint: "#0D1528",
    skyBottomTint: "#1E3A5F",
    accentGlow: "#FDE68A",
    shadowTint: "#060A14",
    fogColor: "rgba(245, 199, 107, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.28,
    warmthShift: 0.24,
  },
  khiva_majolica_turquoise_fajr: {
    id: "khiva_majolica_turquoise_fajr",
    labelBg: "Хива Майолика Тюркоазен Фаджр",
    skyTopTint: "#081428",
    skyBottomTint: "#0F766E",
    accentGlow: "#FDE68A",
    shadowTint: "#040A14",
    fogColor: "rgba(20, 184, 166, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.21,
  },
  mardin_artuqid_honey_stone_dusk: {
    id: "mardin_artuqid_honey_stone_dusk",
    labelBg: "Мардин Меден Варовик Здрач",
    skyTopTint: "#0C1526",
    skyBottomTint: "#92400E",
    accentGlow: "#F7CE68",
    shadowTint: "#060A12",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.25,
    warmthShift: 0.25,
  },
  khiva_majolica_turquoise_twilight: {
    id: "khiva_majolica_turquoise_twilight",
    labelBg: "Хива Майолика Тюркоазен Здрач",
    skyTopTint: "#081422",
    skyBottomTint: "#0F766E",
    accentGlow: "#F5C76B",
    shadowTint: "#040912",
    fogColor: "rgba(20, 184, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.25,
    warmthShift: 0.21,
  },
  tarim_hadrami_amber_fajr: {
    id: "tarim_hadrami_amber_fajr",
    labelBg: "Тарим Хадрамаутски Кехлибарен Фаджр",
    skyTopTint: "#0F172A",
    skyBottomTint: "#1E3A5F",
    accentGlow: "#FDE68A",
    shadowTint: "#060A14",
    fogColor: "rgba(251, 191, 36, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: 0.27,
    warmthShift: 0.25,
  },
  sivas_gok_medrese_turquoise_fajr: {
    id: "sivas_gok_medrese_turquoise_fajr",
    labelBg: "Сивас Гьок Медресе Тюркоазен Фаджр",
    skyTopTint: "#071324",
    skyBottomTint: "#0F766E",
    accentGlow: "#F7CE68",
    shadowTint: "#040A12",
    fogColor: "rgba(20, 184, 166, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.20,
  },
  zabid_lime_plaster_maghrib_gold: {
    id: "zabid_lime_plaster_maghrib_gold",
    labelBg: "Забид Бял Варовик Златен Магриб",
    skyTopTint: "#0E1628",
    skyBottomTint: "#9A3412",
    accentGlow: "#FDE68A",
    shadowTint: "#060A12",
    fogColor: "rgba(251, 191, 36, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.26,
    warmthShift: 0.25,
  },
  kashgar_jade_bazaar_emerald_fajr: {
    id: "kashgar_jade_bazaar_emerald_fajr",
    labelBg: "Кашгар Нефритен Изумруден Фаджр",
    skyTopTint: "#071428",
    skyBottomTint: "#0F766E",
    accentGlow: "#FEF08A",
    shadowTint: "#040A14",
    fogColor: "rgba(16, 185, 129, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.27,
    warmthShift: 0.20,
  },
  lamu_coral_clove_lantern_dusk: {
    id: "lamu_coral_clove_lantern_dusk",
    labelBg: "Ламу Коралов Карамфил Здрач",
    skyTopTint: "#0D1528",
    skyBottomTint: "#B45309",
    accentGlow: "#F7CE68",
    shadowTint: "#060A12",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.24,
    warmthShift: 0.26,
  },
  samarra_malwiya_alabaster_dusk: {
    id: "samarra_malwiya_alabaster_dusk",
    labelBg: "Самара Малвия Алабастров Здрач",
    skyTopTint: "#081226",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#F7CE68",
    shadowTint: "#040814",
    fogColor: "rgba(56, 189, 248, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.18,
  },
  kilwa_coral_emerald_twilight: {
    id: "kilwa_coral_emerald_twilight",
    labelBg: "Килуа Коралов Изумруден Сумрак",
    skyTopTint: "#06141C",
    skyBottomTint: "#047857",
    accentGlow: "#FDE68A",
    shadowTint: "#030B10",
    fogColor: "rgba(16, 185, 129, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.24,
    warmthShift: 0.22,
  },
  qazvin_safavid_cobalt_dusk: {
    id: "qazvin_safavid_cobalt_dusk",
    labelBg: "Казвин Сефевидски Кобалтов Здрач",
    skyTopTint: "#071026",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#F7CE68",
    shadowTint: "#030712",
    fogColor: "rgba(56, 189, 248, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.25,
    warmthShift: 0.18,
  },
  mostar_neretva_emerald_twilight: {
    id: "mostar_neretva_emerald_twilight",
    labelBg: "Мостар Неретва Изумруден Сумрак",
    skyTopTint: "#06151C",
    skyBottomTint: "#0F766E",
    accentGlow: "#FDE68A",
    shadowTint: "#030B10",
    fogColor: "rgba(245, 158, 11, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.24,
  },
  balkh_lapis_observatory_dawn: {
    id: "balkh_lapis_observatory_dawn",
    labelBg: "Балх Лапис Обсерватория Зора",
    skyTopTint: "#061029",
    skyBottomTint: "#1D4ED8",
    accentGlow: "#FEF08A",
    shadowTint: "#030816",
    fogColor: "rgba(96, 165, 250, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.18,
  },
  meknes_emerald_zellij_dusk: {
    id: "meknes_emerald_zellij_dusk",
    labelBg: "Мекнес Изумруден Зелидж Здрач",
    skyTopTint: "#071A1A",
    skyBottomTint: "#047857",
    accentGlow: "#F7CE68",
    shadowTint: "#040E10",
    fogColor: "rgba(16, 185, 129, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.23,
    warmthShift: 0.24,
  },
  divrigi_sandstone_amber_dawn: {
    id: "divrigi_sandstone_amber_dawn",
    labelBg: "Дивриги Пясъчник Кехлибарена Зора",
    skyTopTint: "#1C140C",
    skyBottomTint: "#B45309",
    accentGlow: "#FEF08A",
    shadowTint: "#0D0906",
    fogColor: "rgba(245, 158, 11, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.28,
    warmthShift: 0.26,
  },
  djerba_turquoise_moonlit_courtyard: {
    id: "djerba_turquoise_moonlit_courtyard",
    labelBg: "Джерба Тюркоазен Лунен Двор",
    skyTopTint: "#071A22",
    skyBottomTint: "#0F766E",
    accentGlow: "#5EEAD4",
    shadowTint: "#040D12",
    fogColor: "rgba(20, 184, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.21,
    sunAngleRad: -0.24,
    warmthShift: 0.16,
  },
  ghazni_cobalt_marble_dawn: {
    id: "ghazni_cobalt_marble_dawn",
    labelBg: "Газни Кобалтов Мрамор Зора",
    skyTopTint: "#071326",
    skyBottomTint: "#1E40AF",
    accentGlow: "#FEF08A",
    shadowTint: "#030916",
    fogColor: "rgba(56, 189, 248, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.19,
  },
  tetouan_turquoise_zellij_dusk: {
    id: "tetouan_turquoise_zellij_dusk",
    labelBg: "Тетуан Тюркоазен Зелидж Здрач",
    skyTopTint: "#06191D",
    skyBottomTint: "#0F766E",
    accentGlow: "#F7CE68",
    shadowTint: "#030D11",
    fogColor: "rgba(20, 184, 166, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.23,
  },
  erzurum_basalt_turquoise_dawn: {
    id: "erzurum_basalt_turquoise_dawn",
    labelBg: "Ерзурум Базалтов Тюркоаз Зора",
    skyTopTint: "#09131F",
    skyBottomTint: "#0E7490",
    accentGlow: "#5EEAD4",
    shadowTint: "#040A12",
    fogColor: "rgba(20, 184, 166, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.25,
    warmthShift: 0.18,
  },
  prizren_filigree_amber_dusk: {
    id: "prizren_filigree_amber_dusk",
    labelBg: "Призрен Филигран Кехлибарен Здрач",
    skyTopTint: "#18110B",
    skyBottomTint: "#B45309",
    accentGlow: "#FEF08A",
    shadowTint: "#0B0704",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.23,
    warmthShift: 0.27,
  },
  bidar_silver_bidri_twilight: {
    id: "bidar_silver_bidri_twilight",
    labelBg: "Бидар Сребърен Бидри Здрач",
    skyTopTint: "#09101E",
    skyBottomTint: "#1E3A5F",
    accentGlow: "#E2E8F0",
    shadowTint: "#040812",
    fogColor: "rgba(148, 163, 184, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.25,
    warmthShift: 0.14,
  },
  sheki_jewel_shebeke_sanctuary: {
    id: "sheki_jewel_shebeke_sanctuary",
    labelBg: "Шеки Витражен Шебеке Храм",
    skyTopTint: "#071822",
    skyBottomTint: "#0F766E",
    accentGlow: "#FDE047",
    shadowTint: "#040E14",
    fogColor: "rgba(20, 184, 166, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.22,
  },
  diyarbakir_basalt_amber_twilight: {
    id: "diyarbakir_basalt_amber_twilight",
    labelBg: "Диярбакър Базалтов Кехлибарен Здрач",
    skyTopTint: "#0B111C",
    skyBottomTint: "#2A3648",
    accentGlow: "#F5C76B",
    shadowTint: "#05070E",
    fogColor: "rgba(245, 199, 107, 0.16)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.20,
  },
  thatta_cobalt_kashi_sanctuary: {
    id: "thatta_cobalt_kashi_sanctuary",
    labelBg: "Тхата Кобалтов Каши Храм",
    skyTopTint: "#071426",
    skyBottomTint: "#164E63",
    accentGlow: "#38BDF8",
    shadowTint: "#040A16",
    fogColor: "rgba(6, 182, 212, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.21,
    warmthShift: 0.15,
  },
  kayseri_tufa_turquoise_dawn: {
    id: "kayseri_tufa_turquoise_dawn",
    labelBg: "Кайсери Туфа и Тюркоазена Зора",
    skyTopTint: "#0B1626",
    skyBottomTint: "#284B59",
    accentGlow: "#2DD4BF",
    shadowTint: "#060B14",
    fogColor: "rgba(45, 212, 191, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.22,
    warmthShift: 0.18,
  },
  bijapur_basalt_emerald_sanctuary: {
    id: "bijapur_basalt_emerald_sanctuary",
    labelBg: "Биджапур Базалтов Изумруден Храм",
    skyTopTint: "#08121E",
    skyBottomTint: "#1B3B3A",
    accentGlow: "#34D399",
    shadowTint: "#04080F",
    fogColor: "rgba(16, 185, 129, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.23,
    warmthShift: 0.17,
  },
  turkistan_timurid_turquoise_twilight: {
    id: "turkistan_timurid_turquoise_twilight",
    labelBg: "Туркестан Тимуридски Тюркоазен Здрач",
    skyTopTint: "#061523",
    skyBottomTint: "#0F4C5C",
    accentGlow: "#2DD4BF",
    shadowTint: "#030B14",
    fogColor: "rgba(45, 212, 191, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.22,
    warmthShift: 0.18,
  },
  golconda_emerald_deccan_sanctuary: {
    id: "golconda_emerald_deccan_sanctuary",
    labelBg: "Голконда Изумруден Декански Храм",
    skyTopTint: "#071A17",
    skyBottomTint: "#134E4A",
    accentGlow: "#34D399",
    shadowTint: "#040E0D",
    fogColor: "rgba(16, 185, 129, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.19,
  },
  baku_shirvanshah_caspian_amber_dusk: {
    id: "baku_shirvanshah_caspian_amber_dusk",
    labelBg: "Баку Ширваншахски Каспийски Здрач",
    skyTopTint: "#08172B",
    skyBottomTint: "#1E3A5F",
    accentGlow: "#38BDF8",
    shadowTint: "#040B16",
    fogColor: "rgba(56, 189, 248, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.21,
    warmthShift: 0.19,
  },
  mombasa_coral_sea_emerald_fajr: {
    id: "mombasa_coral_sea_emerald_fajr",
    labelBg: "Момбаса Коралов Океански Фаджр",
    skyTopTint: "#06191D",
    skyBottomTint: "#0F4C4A",
    accentGlow: "#2DD4BF",
    shadowTint: "#030E10",
    fogColor: "rgba(13, 148, 136, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.19,
    warmthShift: 0.18,
  },
  nakhchivan_turquoise_brick_twilight: {
    id: "nakhchivan_turquoise_brick_twilight",
    labelBg: "Нахчиван Тюркоазен Куфически Здрач",
    skyTopTint: "#071622",
    skyBottomTint: "#164E63",
    accentGlow: "#14B8A6",
    shadowTint: "#040A12",
    fogColor: "rgba(20, 184, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.21,
    warmthShift: 0.18,
  },
  shakhrisabz_majolica_gold_twilight: {
    id: "shakhrisabz_majolica_gold_twilight",
    labelBg: "Шахрисабз Майоликов Златен Здрач",
    skyTopTint: "#07142B",
    skyBottomTint: "#163F6B",
    accentGlow: "#06B6D4",
    shadowTint: "#040A16",
    fogColor: "rgba(6, 182, 212, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.22,
    warmthShift: 0.19,
  },
  jeddah_coral_roshan_sanctuary: {
    id: "jeddah_coral_roshan_sanctuary",
    labelBg: "Джеда Коралов Рошан Храм",
    skyTopTint: "#061A1E",
    skyBottomTint: "#134E4A",
    accentGlow: "#F5C76B",
    shadowTint: "#030D10",
    fogColor: "rgba(13, 148, 136, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.20,
  },
  taza_bronze_qandil_sanctuary: {
    id: "taza_bronze_qandil_sanctuary",
    labelBg: "Таза Ажурен Бронзов Храм",
    skyTopTint: "#0A141D",
    skyBottomTint: "#3B2818",
    accentGlow: "#F5C76B",
    shadowTint: "#050910",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.20,
  },
  plovdiv_dzhumaya_balkan_amber_dusk: {
    id: "plovdiv_dzhumaya_balkan_amber_dusk",
    labelBg: "Пловдив Джумая Балкански Кехлибарен Здрач",
    skyTopTint: "#0E1624",
    skyBottomTint: "#2A3E36",
    accentGlow: "#F5C76B",
    shadowTint: "#060B12",
    fogColor: "rgba(245, 199, 107, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.22,
    warmthShift: 0.21,
  },
  malacca_strait_jade_monsoon_fajr: {
    id: "malacca_strait_jade_monsoon_fajr",
    labelBg: "Малака Нефритен Пролив Фаджр",
    skyTopTint: "#05191A",
    skyBottomTint: "#0E4B3E",
    accentGlow: "#34D399",
    shadowTint: "#020D0D",
    fogColor: "rgba(16, 185, 129, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.18,
    warmthShift: 0.17,
  },
  ardabil_cobalt_sanctuary_twilight: {
    id: "ardabil_cobalt_sanctuary_twilight",
    labelBg: "Ардабил Кобалтово-Тюркоазен Здрач",
    skyTopTint: "#061124",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#38BDF8",
    shadowTint: "#030712",
    fogColor: "rgba(59, 130, 246, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.20,
    warmthShift: 0.16,
  },
  ohrid_saffron_lantern_hearth: {
    id: "ohrid_saffron_lantern_hearth",
    labelBg: "Охрид Шафранено Огнище",
    skyTopTint: "#0C121C",
    skyBottomTint: "#3E2614",
    accentGlow: "#FBBF24",
    shadowTint: "#05080F",
    fogColor: "rgba(251, 191, 36, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.21,
    warmthShift: 0.21,
  },
  alula_sandstone_amber_observatory: {
    id: "alula_sandstone_amber_observatory",
    labelBg: "Ал-Ула Пясъчников Кехлибарен Храм",
    skyTopTint: "#120A04",
    skyBottomTint: "#451A03",
    accentGlow: "#F59E0B",
    shadowTint: "#090502",
    fogColor: "rgba(217, 119, 6, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.23,
    warmthShift: 0.22,
  },
  skopje_mustafa_copper_sanctuary: {
    id: "skopje_mustafa_copper_sanctuary",
    labelBg: "Скопие Мустафа Паша Меден Двор",
    skyTopTint: "#07161E",
    skyBottomTint: "#164E63",
    accentGlow: "#FDE047",
    shadowTint: "#040B10",
    fogColor: "rgba(194, 65, 12, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.19,
    warmthShift: 0.20,
  },
  razgrad_travertine_amber_dawn: {
    id: "razgrad_travertine_amber_dawn",
    labelBg: "Разград Травертинова Кехлибарена Зора",
    skyTopTint: "#101828",
    skyBottomTint: "#34423C",
    accentGlow: "#F5C76B",
    shadowTint: "#070C14",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.20,
    warmthShift: 0.22,
  },
  chefchaouen_rif_indigo_twilight: {
    id: "chefchaouen_rif_indigo_twilight",
    labelBg: "Шефшауен Риф Индигов Здрач",
    skyTopTint: "#07142B",
    skyBottomTint: "#173D74",
    accentGlow: "#38BDF8",
    shadowTint: "#030916",
    fogColor: "rgba(56, 189, 248, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.14,
  },
  ganja_turquoise_brick_dawn: {
    id: "ganja_turquoise_brick_dawn",
    labelBg: "Гянджа Тюркоазена Зора",
    skyTopTint: "#05141E",
    skyBottomTint: "#134E4A",
    accentGlow: "#2DD4BF",
    shadowTint: "#020A10",
    fogColor: "rgba(20, 184, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.21,
    warmthShift: 0.17,
  },
  kutahya_cobalt_sanctuary_glow: {
    id: "kutahya_cobalt_sanctuary_glow",
    labelBg: "Кютахия Кобалтово Сияние",
    skyTopTint: "#071024",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#F5C76B",
    shadowTint: "#030712",
    fogColor: "rgba(37, 99, 235, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.19,
    warmthShift: 0.19,
  },
  nain_stucco_fajr_gold: {
    id: "nain_stucco_fajr_gold",
    labelBg: "Наин Гипсов Зора Злато",
    skyTopTint: "#120D05",
    skyBottomTint: "#45230A",
    accentGlow: "#F59E0B",
    shadowTint: "#0A0602",
    fogColor: "rgba(217, 119, 6, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.22,
  },
  jaunpur_atala_pylon_amber: {
    id: "jaunpur_atala_pylon_amber",
    labelBg: "Джаунпур Атала Пилон Кехлибар",
    skyTopTint: "#07161B",
    skyBottomTint: "#134E4A",
    accentGlow: "#FDE047",
    shadowTint: "#040B0E",
    fogColor: "rgba(180, 83, 9, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.21,
  },
  shumen_tombul_limestone_amber_dawn: {
    id: "shumen_tombul_limestone_amber_dawn",
    labelBg: "Шумен Томбул Варовикова Кехлибарена Зора",
    skyTopTint: "#101B29",
    skyBottomTint: "#354942",
    accentGlow: "#F5C76B",
    shadowTint: "#070D15",
    fogColor: "rgba(245, 199, 107, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.20,
    warmthShift: 0.22,
  },
  oualata_sahara_indigo_dusk: {
    id: "oualata_sahara_indigo_dusk",
    labelBg: "Уалата Сахарски Индигов Здрач",
    skyTopTint: "#14112B",
    skyBottomTint: "#4A2F1F",
    accentGlow: "#F59E0B",
    shadowTint: "#080614",
    fogColor: "rgba(245, 158, 11, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.18,
    warmthShift: 0.21,
  },
  zavareh_seljuk_stucco_gold: {
    id: "zavareh_seljuk_stucco_gold",
    labelBg: "Заварех Селджукски Гипс Злато",
    skyTopTint: "#140E06",
    skyBottomTint: "#4E2A0B",
    accentGlow: "#F5C76B",
    shadowTint: "#0A0703",
    fogColor: "rgba(217, 152, 54, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.22,
  },
  mandu_malwa_sandstone_crimson: {
    id: "mandu_malwa_sandstone_crimson",
    labelBg: "Манду Малва Пясъчник Рубин",
    skyTopTint: "#1A0A0D",
    skyBottomTint: "#4C1D24",
    accentGlow: "#FDE047",
    shadowTint: "#0B0406",
    fogColor: "rgba(185, 28, 28, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.20,
  },
  bulgar_volga_limestone_dawn: {
    id: "bulgar_volga_limestone_dawn",
    labelBg: "Волжка Булгария Бял Варовик Зора",
    skyTopTint: "#07131A",
    skyBottomTint: "#134E4A",
    accentGlow: "#F5C76B",
    shadowTint: "#03090E",
    fogColor: "rgba(16, 185, 129, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.21,
  },
  gulbarga_deccan_vault_amber: {
    id: "gulbarga_deccan_vault_amber",
    labelBg: "Гулбарга Декански Свод Кехлибар",
    skyTopTint: "#14100A",
    skyBottomTint: "#4A3219",
    accentGlow: "#FDE047",
    shadowTint: "#090704",
    fogColor: "rgba(217, 119, 6, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.22,
  },
  kardzhali_rhodope_copper_dawn: {
    id: "kardzhali_rhodope_copper_dawn",
    labelBg: "Кърджали Родопски Меден Изгрев",
    skyTopTint: "#08141C",
    skyBottomTint: "#115E59",
    accentGlow: "#F5C76B",
    shadowTint: "#040A10",
    fogColor: "rgba(15, 118, 110, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.25,
    warmthShift: 0.21,
  },
  hebron_cobalt_sanctuary_dusk: {
    id: "hebron_cobalt_sanctuary_dusk",
    labelBg: "Хеброн Кобалтов Светилник Здрач",
    skyTopTint: "#081126",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#FDE047",
    shadowTint: "#040814",
    fogColor: "rgba(29, 78, 216, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.21,
    warmthShift: 0.19,
  },
  zaragoza_alabaster_golden_dawn: {
    id: "zaragoza_alabaster_golden_dawn",
    labelBg: "Сарагоса Алабастрова Златна Зора",
    skyTopTint: "#091522",
    skyBottomTint: "#0F766E",
    accentGlow: "#F5C76B",
    shadowTint: "#040A12",
    fogColor: "rgba(20, 184, 166, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.26,
    warmthShift: 0.21,
  },
  alanya_terracotta_lantern_dusk: {
    id: "alanya_terracotta_lantern_dusk",
    labelBg: "Алания Теракотов Кандил Здрач",
    skyTopTint: "#120C1A",
    skyBottomTint: "#9A3412",
    accentGlow: "#FDE047",
    shadowTint: "#08050D",
    fogColor: "rgba(194, 65, 12, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.23,
  },
  basra_limestone_gold_twilight: {
    id: "basra_limestone_gold_twilight",
    labelBg: "Басра Варовиков Златен Здрач",
    skyTopTint: "#08161A",
    skyBottomTint: "#0F766E",
    accentGlow: "#F5C76B",
    shadowTint: "#030B0D",
    fogColor: "rgba(16, 185, 129, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.24,
    warmthShift: 0.20,
  },
  hyderabad_charminar_jade_nocturne: {
    id: "hyderabad_charminar_jade_nocturne",
    labelBg: "Хайдарабад Чарминар Нефритен Ноктюрн",
    skyTopTint: "#061418",
    skyBottomTint: "#065F46",
    accentGlow: "#FDE047",
    shadowTint: "#03090C",
    fogColor: "rgba(15, 118, 110, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.19,
  },
  malaga_alcazaba_golden_dawn: {
    id: "malaga_alcazaba_golden_dawn",
    labelBg: "Малага Алкасаба Златна Зора",
    skyTopTint: "#081622",
    skyBottomTint: "#047857",
    accentGlow: "#F5C76B",
    shadowTint: "#040A12",
    fogColor: "rgba(16, 185, 129, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.27,
    warmthShift: 0.21,
  },
  elbasan_walnut_lantern_dusk: {
    id: "elbasan_walnut_lantern_dusk",
    labelBg: "Елбасан Орехов Кандил Здрач",
    skyTopTint: "#0B131E",
    skyBottomTint: "#065F46",
    accentGlow: "#FDE047",
    shadowTint: "#050910",
    fogColor: "rgba(16, 185, 129, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.22,
    warmthShift: 0.22,
  },
  hama_ablaq_amber_dawn: {
    id: "hama_ablaq_amber_dawn",
    labelBg: "Хама Аблак Кехлибарена Зора",
    skyTopTint: "#0C1220",
    skyBottomTint: "#78350F",
    accentGlow: "#F5C76B",
    shadowTint: "#04070E",
    fogColor: "rgba(217, 119, 6, 0.17)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.22,
    warmthShift: 0.20,
  },
  xian_celadon_sanctuary_glow: {
    id: "xian_celadon_sanctuary_glow",
    labelBg: "Сиан Селадоново Сияние",
    skyTopTint: "#041614",
    skyBottomTint: "#065F46",
    accentGlow: "#6EE7B7",
    shadowTint: "#020A09",
    fogColor: "rgba(16, 185, 129, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.18,
    warmthShift: 0.16,
  },
  silistra_danube_amber_dawn: {
    id: "silistra_danube_amber_dawn",
    labelBg: "Силистра Дунавска Кехлибарена Зора",
    skyTopTint: "#0C1A2A",
    skyBottomTint: "#1B4B4A",
    accentGlow: "#F5C76B",
    shadowTint: "#060D15",
    fogColor: "rgba(20, 184, 166, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.21,
    warmthShift: 0.21,
  },
  mahdia_sapphire_sanctuary_glow: {
    id: "mahdia_sapphire_sanctuary_glow",
    labelBg: "Махдия Сапфирено Светилищно Сияние",
    skyTopTint: "#081228",
    skyBottomTint: "#1E3A8A",
    accentGlow: "#38BDF8",
    shadowTint: "#040814",
    fogColor: "rgba(37, 99, 235, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.17,
    warmthShift: 0.18,
  },
  ruse_danube_amber_twilight: {
    id: "ruse_danube_amber_twilight",
    labelBg: "Русе Дунавски Кехлибарен Здрач",
    skyTopTint: "#0D1B2E",
    skyBottomTint: "#1A4D4C",
    accentGlow: "#F59E0B",
    shadowTint: "#050B14",
    fogColor: "rgba(45, 212, 191, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.22,
    warmthShift: 0.22,
  },
  taroudant_ochre_qandil_glow: {
    id: "taroudant_ochre_qandil_glow",
    labelBg: "Тарудант Охрено Кандилно Сияние",
    skyTopTint: "#1A120B",
    skyBottomTint: "#5C2D12",
    accentGlow: "#34D399",
    shadowTint: "#0B0704",
    fogColor: "rgba(217, 119, 6, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.19,
    warmthShift: 0.24,
  },
  kyustendil_fatih_amber_dawn: {
    id: "kyustendil_fatih_amber_dawn",
    labelBg: "Кюстендил Фатих Кехлибарена Зора",
    skyTopTint: "#0D2024",
    skyBottomTint: "#164A3D",
    accentGlow: "#F59E0B",
    shadowTint: "#050D0B",
    fogColor: "rgba(52, 211, 153, 0.18)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: 0.23,
    warmthShift: 0.22,
  },
  tozeur_oasis_ochre_lantern_glow: {
    id: "tozeur_oasis_ochre_lantern_glow",
    labelBg: "Тозьор Оазисно Охрено Сияние",
    skyTopTint: "#1B1209",
    skyBottomTint: "#643414",
    accentGlow: "#34D399",
    shadowTint: "#0C0704",
    fogColor: "rgba(202, 138, 74, 0.19)",
    overlayBlend: "soft-light",
    overlayAlpha: 0.22,
    sunAngleRad: -0.20,
    warmthShift: 0.25,
  },
};

export type CinemaFramingGrammarId =
  | "rule_of_thirds_left"
  | "rule_of_thirds_right"
  | "extreme_low_heroic"
  | "high_angle_isolation"
  | "over_shoulder_horizon"
  | "macro_object_foreground"
  | "architectural_frame_within_frame"
  | "split_diopter_contrast";

export const ALL_CINEMA_FRAMINGS: readonly CinemaFramingGrammarId[] = [
  "rule_of_thirds_left",
  "rule_of_thirds_right",
  "extreme_low_heroic",
  "high_angle_isolation",
  "over_shoulder_horizon",
  "macro_object_foreground",
  "architectural_frame_within_frame",
  "split_diopter_contrast",
] as const;

export type ForegroundDepthLayerId =
  | "none"
  | "olive_branch_bokeh"
  | "stone_arch_edge"
  | "rain_drops_glass"
  | "drifting_leaves_depth"
  | "sun_dust_bokeh"
  | "cafe_cup_foreground"
  | "doorway_frame_edge"
  | "car_window_frame"
  | "mashrabiya_corner_shadow"
  | "hanging_lantern_chain_edge"
  | "glass_reflection_shimmer"
  | "potted_foliage_edge"
  | "cedar_arch_silhouette_edge"
  | "warm_window_mullion_glow"
  | "cedar_bough_corner_sway"
  | "arch_colonnade_shadow_frame";

export const DAWAH_FOREGROUND_LAYERS: readonly ForegroundDepthLayerId[] = [
  "none",
  "olive_branch_bokeh",
  "stone_arch_edge",
  "rain_drops_glass",
  "drifting_leaves_depth",
  "sun_dust_bokeh",
  "mashrabiya_corner_shadow",
  "hanging_lantern_chain_edge",
  "glass_reflection_shimmer",
  "cedar_arch_silhouette_edge",
  "cedar_bough_corner_sway",
  "arch_colonnade_shadow_frame",
] as const;

export const NUR_PAZAR_FOREGROUND_LAYERS: readonly ForegroundDepthLayerId[] = [
  "none",
  "doorway_frame_edge",
  "cafe_cup_foreground",
  "rain_drops_glass",
  "car_window_frame",
  "sun_dust_bokeh",
  "drifting_leaves_depth",
  "glass_reflection_shimmer",
  "potted_foliage_edge",
  "warm_window_mullion_glow",
  "cedar_bough_corner_sway",
] as const;

export type CinemaTransitionId =
  | "cut"
  | "dissolve"
  | "dip_black"
  | "whip_slide"
  | "match_cut_circle"
  | "arch_door_wipe"
  | "light_flare_bloom"
  | "shadow_curtain_sweep"
  | "whip_vertical_rise"
  | "ink_paper_dissolve"
  | "split_shutter_open"
  | "diagonal_light_slice"
  | "zoom_portal_dive"
  | "vertical_blinds_reveal"
  | "radial_clock_sweep"
  | "checker_mosaic_fade"
  | "curtain_drop_reveal"
  | "horizon_split_lift"
  | "diamond_iris_open"
  | "wave_ripple_wipe"
  | "octagonal_star_iris"
  | "double_arch_portal_open"
  | "diagonal_prism_shutter"
  | "sand_wind_drift_wipe"
  | "pointed_mihrab_arch_iris"
  | "hexagonal_girih_lattice_wipe"
  | "twin_curtain_pillar_parting"
  | "radial_sunbeam_fan_wipe"
  | "crescent_horizon_eclipse_wipe"
  | "andalusian_horseshoe_portal"
  | "stepped_muqarnas_cascade"
  | "prism_spectrum_shutter"
  | "timurid_turquoise_ribbed_dome_iris"
  | "zellij_eight_fold_rosette_bloom"
  | "aqueduct_arcade_colonnade_sweep"
  | "silk_scroll_parchment_unroll"
  | "cordoba_double_voussoir_arch_reveal"
  | "mizan_equilibrium_horizon_split"
  | "ablaq_striped_stone_shutter_wipe"
  | "geode_crystalline_star_burst_iris"
  | "muqarnas_honeycomb_cascade_wipe"
  | "hourglass_sand_curtain_dissolve"
  | "cypress_arched_colonnade_part"
  | "khatam_sixteen_star_bloom_iris"
  | "noria_waterwheel_radial_sweep"
  | "zellij_eight_star_tessellation_reveal"
  | "calligraphy_qalam_diagonal_ribbon_wipe"
  | "arched_stone_bridge_keystone_open"
  | "bukhara_brick_chevron_wipe"
  | "mashrabiya_diamond_lattice_reveal"
  | "aqueduct_triple_arch_curtain"
  | "compass_rose_radial_sweep"
  | "muqarnas_pointed_portal_iris"
  | "mashrabiya_hex_lattice_dissolve"
  | "silk_loom_horizontal_weave_wipe"
  | "astrolabe_meridian_ring_sweep"
  | "qamariya_stained_fanlight_iris"
  | "keystone_arch_interlock_wipe"
  | "woven_loom_shuttle_weave_wipe"
  | "clepsydra_ripple_concentric_reveal"
  | "crescent_arch_eclipse_wipe"
  | "zellige_petal_bloom_iris"
  | "vertical_scroll_parchment_unroll"
  | "prism_light_curtain_part"
  | "rosette_twelve_star_bloom"
  | "crescent_horizon_rise"
  | "twin_scroll_unroll_wipe"
  | "olive_oil_gold_wash"
  | "lantern_radial_iris_bloom"
  | "mihrab_triple_veil_part"
  | "andalusian_star_filigree_iris"
  | "celestial_crescent_veil_sweep"
  | "courtyard_arch_column_part"
  | "qandil_lantern_bloom_iris"
  | "muqarnas_vault_curtain_reveal"
  | "calligraphy_gold_ribbon_wipe"
  | "muqarnas_dome_petal_iris"
  | "qibla_arch_golden_curtain"
  | "crescent_star_veil_dissolve"
  | "lantern_halo_bloom_wipe"
  | "mashrabiya_lattice_shutter_part"
  | "mihrab_golden_arch_bloom"
  | "astrolabe_ring_celestial_sweep"
  | "mashrabiya_lattice_bloom"
  | "mihrab_golden_curtain_part"
  | "crescent_meridian_arc_sweep"
  | "zellige_mosaic_diamond_iris"
  | "minaret_vertical_dawn_part"
  | "crescent_astrolabe_meridian_wipe"
  | "saff_colonnade_light_curtain"
  | "astrolabe_celestial_ring_iris"
  | "kufic_ribbon_diagonal_veil"
  | "zellige_mosaic_bloom_wipe"
  | "crescent_eclipse_veil_dissolve"
  | "minaret_vertical_dawn_curtain"
  | "arabesque_rosette_petal_bloom"
  | "sanctuary_twin_arch_slide"
  | "qalam_golden_diagonal_veil"
  | "mihrab_brass_filigree_iris"
  | "pool_ripple_concentric_dissolve"
  | "compass_arc_geometric_wipe"
  | "muqarnas_starburst_aperture"
  | "shadirvan_ripple_curtain_dissolve"
  | "cedar_lattice_shutter_reveal"
  | "zamzam_ripple_caustic_iris"
  | "minbar_geometric_lattice_curtain"
  | "mihrab_crescent_sweep_veil"
  | "muqarnas_honeycomb_golden_bloom"
  | "clepsydra_water_ripple_iris"
  | "archway_lantern_curtain_reveal"
  | "mashrabiya_sunbeam_prism_wipe"
  | "sabil_water_veil_ripple_iris"
  | "kufic_scroll_gold_unfurl_curtain"
  | "andalusian_courtyard_arch_bloom"
  | "qibla_meridian_radial_sweep"
  | "velvet_sanctuary_drape_part"
  | "mihrab_muqarnas_prism_curtain"
  | "crescent_astrolabe_horizon_iris"
  | "sanctuary_qandil_gold_veil"
  | "qandil_star_aperture_bloom"
  | "ibrik_water_arc_curtain"
  | "muqarnas_tiered_arch_part"
  | "zellige_octagram_petal_iris"
  | "zamzam_arch_cascade_curtain"
  | "candelabra_tri_arch_reveal"
  | "astrolabe_celestial_ring_aperture"
  | "damascene_muqarnas_cascade_wipe"
  | "crescent_minaret_dawn_curtain"
  | "chandelier_halo_petal_iris"
  | "sadaqah_grain_veil_cascade"
  | "muqarnas_plumb_arch_curtain"
  | "astrolabe_compass_aperture_bloom"
  | "brazier_hearth_lantern_veil"
  | "pomegranate_arch_petal_part"
  | "rosette_octagram_aperture_bloom"
  | "ceramic_qandil_cobalt_veil"
  | "citrus_grove_arch_curtain"
  | "qandil_filigree_halo_iris"
  | "kufic_scroll_ribbon_unfurl"
  | "sabil_arch_crystal_veil"
  | "cypress_arch_emerald_veil"
  | "dallah_crescent_steam_iris"
  | "mizan_twin_beam_parting"
  | "olive_canopy_emerald_part"
  | "mabkhara_amber_mist_iris"
  | "azimuth_compass_gold_sweep"
  | "mother_of_pearl_star_iris"
  | "orange_blossom_ripple_veil"
  | "mizan_arch_balance_curtain"
  | "fanous_starlight_lattice_iris"
  | "waqf_parchment_emerald_unfurl"
  | "myrtle_courtyard_dew_veil"
  | "turquoise_mosaic_rosette_iris"
  | "thuluth_gilded_folio_unfurl"
  | "sundial_meridian_sweep_veil"
  | "amber_qandil_halo_curtain"
  | "qibla_meridian_gold_parting"
  | "sahn_rain_ripple_iris"
  | "damascus_fanous_lattice_iris"
  | "sundial_meridian_gold_wipe"
  | "scriptorium_gold_leaf_curtain"
  | "kufic_gold_leaf_shimmer_veil"
  | "oasis_well_starlight_iris"
  | "brazier_ember_arch_parting"
  | "shamsa_octagram_gold_iris"
  | "mishkat_amber_arch_unfurl"
  | "astrolabe_zenith_arc_veil"
  | "emerald_qandil_prism_iris"
  | "cedar_rosette_filigree_parting"
  | "wudu_crystal_ripple_curtain"
  | "clepsydra_golden_sand_iris"
  | "turquoise_fanous_octagram_veil"
  | "hibiscus_arch_crimson_curtain"
  | "orrery_celestial_meridian_iris"
  | "sapphire_qandil_cobalt_veil"
  | "mashrabiya_cedar_lattice_parting"
  | "jade_mishkat_arch_iris"
  | "amber_tasbih_meridian_veil"
  | "lapis_muhaqqaq_folio_unfurl"
  | "lapis_muqarnas_vault_iris"
  | "samarkand_calligraphy_scroll_unfurl"
  | "qayrawan_lantern_arch_curtain"
  | "qibla_armillary_azimuth_iris"
  | "emerald_fanous_sanctuary_veil"
  | "iznik_octagram_tile_parting"
  | "cordoba_sundial_gnomon_iris"
  | "cedar_muqarnas_star_veil"
  | "kufic_parchment_arch_unfurl"
  | "bukhara_turquoise_dome_iris"
  | "cordoba_amber_arch_curtain"
  | "obsidian_kufic_brass_sweep"
  | "fez_zellige_octagram_iris"
  | "qarawiyyin_arch_lattice_veil"
  | "maghribi_gold_folio_unfurl"
  | "cordoba_alabaster_arch_iris"
  | "marquetry_cedar_star_veil"
  | "saffron_quill_folio_sweep"
  | "fez_octagram_lattice_iris"
  | "qayrawan_meridian_arc_veil"
  | "maghribi_gilded_folio_sweep"
  | "alhambra_muqarnas_star_iris"
  | "isfahan_turquoise_arch_veil"
  | "andalusi_gold_folio_cascade"
  | "alhambra_cobalt_star_iris"
  | "granada_cobalt_arch_veil"
  | "andalusi_gilded_folio_unfurl"
  | "samarkand_turquoise_sextant_iris"
  | "cairo_mamluk_amber_arch_veil"
  | "bukhara_gilded_shamsa_unfurl"
  | "qayrawan_teak_rosette_iris"
  | "samarkand_meridian_arc_veil"
  | "bukhara_lapis_gilded_cascade"
  | "qayrawan_octagram_brass_iris"
  | "bukhara_turquoise_vault_veil"
  | "samarkand_lapis_folio_unfurl"
  | "konya_turquoise_star_iris"
  | "baghdad_armillary_meridian_veil"
  | "iznik_cobalt_floral_cascade"
  | "cordoba_ivory_octagram_iris"
  | "nishapur_turquoise_torquetum_veil"
  | "herat_lapis_shamsa_cascade"
  | "damascus_emerald_sundial_iris"
  | "cordoba_voussoir_arch_veil"
  | "umayyad_gilded_mosaic_unfurl"
  | "maragheh_quadrant_azimuth_iris"
  | "alquds_golden_arch_lantern_veil"
  | "mosul_inlaid_octagram_unfurl"
  | "toledo_astrolabe_rete_iris"
  | "tlemcen_horseshoe_arch_veil"
  | "shiraz_rose_gold_folio_unfurl"
  | "palermo_astrolabe_celestial_iris"
  | "sanaa_qamariya_stained_arch_veil"
  | "timbuktu_sankore_parchment_unfurl"
  | "fustat_astrolabe_azimuth_iris"
  | "tlemcen_horseshoe_lantern_veil"
  | "kashan_lusterware_star_unfurl"
  | "merv_observatory_armillary_iris"
  | "marrakech_koutoubia_zellij_veil"
  | "sarajevo_sebilj_copper_unfurl"
  | "merv_armillary_celestial_iris"
  | "tabriz_cobalt_muqarnas_arch_veil"
  | "aleppo_citadel_star_lattice_unfurl"
  | "merv_wisdom_balance_zenith_iris"
  | "yazd_badgir_turquoise_arch_veil"
  | "chinguetti_sahara_folio_unfurl"
  | "mardin_artuqid_clock_gear_iris"
  | "multan_kashigari_cobalt_arch_veil"
  | "khiva_itchan_kala_majolica_unfurl"
  | "khiva_majolica_octagram_iris"
  | "seville_horseshoe_arch_amber_veil"
  | "tarim_hadrami_folio_unfurl"
  | "rayy_sextant_meridian_iris"
  | "zanzibar_coral_arch_emerald_veil"
  | "sivas_gok_medrese_star_unfurl"
  | "sivas_seljuk_sundial_star_iris"
  | "lamu_coral_arch_qandil_veil"
  | "kashgar_jade_lattice_unfurl"
  | "samarra_malwiya_spiral_iris"
  | "kilwa_coral_dome_emerald_veil"
  | "balkh_lapis_octagon_unfurl"
  | "qazvin_celestial_meridian_iris"
  | "tunis_zaytuna_arch_amber_veil"
  | "ghadames_oasis_lattice_unfurl"
  | "balkh_lapis_astrolabe_iris"
  | "meknes_zellij_arch_veil"
  | "amasya_timber_lattice_unfurl"
  | "divrigi_sandstone_portal_iris"
  | "nablus_olive_arch_veil"
  | "djerba_turquoise_lattice_unfurl"
  | "ghazni_marble_octagram_iris"
  | "tetouan_zellij_horseshoe_veil"
  | "diriyah_najdi_crenellation_unfurl"
  | "erzurum_basalt_octagram_iris"
  | "sfax_limestone_arch_veil"
  | "kerman_turquoise_qanat_unfurl"
  | "bidar_silver_octagram_iris"
  | "sheki_shebeke_prism_veil"
  | "srinagar_walnut_khatamband_unfurl"
  | "diyarbakir_ablaq_octagram_iris"
  | "thatta_kashi_cobalt_veil"
  | "agadez_sahel_lattice_unfurl"
  | "kayseri_seljuk_octagram_iris"
  | "bijapur_basalt_dome_veil"
  | "sousse_ribat_limestone_unfurl"
  | "turkistan_timurid_octagram_iris"
  | "golconda_deccan_emerald_veil"
  | "djenne_toron_terracotta_unfurl"
  | "baku_shirvanshah_octagram_iris"
  | "mombasa_swahili_coral_veil"
  | "tashkent_hazrati_majolica_unfurl"
  | "nakhchivan_kufic_octagram_iris"
  | "taza_bronze_qandil_veil"
  | "monastir_ribat_limestone_unfurl"
  | "shakhrisabz_majolica_octagram_iris"
  | "essaouira_atlantic_sapphire_veil"
  | "jeddah_roshan_teak_lattice_unfurl"
  | "plovdiv_dzhumaya_solar_iris"
  | "malacca_teak_jade_veil"
  | "lucknow_imambara_marble_unfurl"
  | "ardabil_cobalt_octagram_iris"
  | "ahmadabad_jali_qandil_veil"
  | "bejaia_cedar_ribat_unfurl"
  | "alula_sandstone_octagram_iris"
  | "turpan_emin_ochre_veil"
  | "zanjan_soltaniyeh_lattice_unfurl"
  | "razgrad_ibrahim_solar_iris"
  | "aceh_camphor_emerald_veil"
  | "ahmedabad_jaali_sandstone_unfurl"
  | "ganja_turquoise_octagram_iris"
  | "kutahya_cobalt_qandil_veil"
  | "brunei_merbau_sanctuary_unfurl"
  | "nain_stucco_octagram_iris"
  | "jaunpur_atala_sandstone_veil"
  | "kastamonu_walnut_lattice_unfurl"
  | "shumen_tombul_solar_iris"
  | "tripoli_mansouri_emerald_veil"
  | "hamadan_alaviyan_stucco_unfurl"
  | "hama_ablaq_octagram_iris"
  | "xian_celadon_qandil_veil"
  | "tripoli_mansouri_arch_unfurl"
  | "silistra_danube_solar_iris"
  | "mahdia_sapphire_qandil_veil"
  | "tokat_gok_turquoise_unfurl"
  | "zavareh_stucco_octagram_iris"
  | "mandu_sandstone_arch_veil"
  | "tokat_turquoise_lattice_unfurl"
  | "ruse_danube_solar_iris"
  | "taroudant_ochre_qandil_veil"
  | "sinop_alaeddin_turquoise_unfurl"
  | "bulgar_limestone_octagram_iris"
  | "gulbarga_dome_arcade_veil"
  | "bakhchisarai_marble_lattice_unfurl"
  | "kyustendil_fatih_solar_iris"
  | "tozeur_ochre_brick_veil"
  | "urfa_limestone_turquoise_unfurl"
  | "constantine_limestone_octagram_iris"
  | "hebron_cobalt_dome_veil"
  | "tozeur_ochre_lattice_unfurl"
  | "zaragoza_alabaster_octagram_iris"
  | "alanya_terracotta_arch_veil"
  | "kokand_turquoise_lattice_unfurl"
  | "basra_limestone_octagram_iris"
  | "hyderabad_charminar_dome_veil"
  | "taiz_ashrafiya_lattice_unfurl"
  | "malaga_alcazaba_octagram_iris"
  | "elbasan_walnut_arch_veil"
  | "manisa_muradiye_lattice_unfurl";

export const ALL_CINEMA_TRANSITIONS: readonly CinemaTransitionId[] = [
  "cut",
  "dissolve",
  "dip_black",
  "whip_slide",
  "match_cut_circle",
  "arch_door_wipe",
  "light_flare_bloom",
  "shadow_curtain_sweep",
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
  "zellige_mosaic_diamond_iris",
  "minaret_vertical_dawn_part",
  "crescent_astrolabe_meridian_wipe",
  "saff_colonnade_light_curtain",
  "astrolabe_celestial_ring_iris",
  "kufic_ribbon_diagonal_veil",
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
  "zamzam_ripple_caustic_iris",
  "minbar_geometric_lattice_curtain",
  "mihrab_crescent_sweep_veil",
  "muqarnas_honeycomb_golden_bloom",
  "clepsydra_water_ripple_iris",
  "archway_lantern_curtain_reveal",
  "mashrabiya_sunbeam_prism_wipe",
  "sabil_water_veil_ripple_iris",
  "kufic_scroll_gold_unfurl_curtain",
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
  "amber_qandil_halo_curtain",
  "qibla_meridian_gold_parting",
  "sahn_rain_ripple_iris",
  "damascus_fanous_lattice_iris",
  "sundial_meridian_gold_wipe",
  "scriptorium_gold_leaf_curtain",
  "kufic_gold_leaf_shimmer_veil",
  "oasis_well_starlight_iris",
  "brazier_ember_arch_parting",
  "shamsa_octagram_gold_iris",
  "mishkat_amber_arch_unfurl",
  "astrolabe_zenith_arc_veil",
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
  "cordoba_alabaster_arch_iris",
  "marquetry_cedar_star_veil",
  "saffron_quill_folio_sweep",
  "fez_octagram_lattice_iris",
  "qayrawan_meridian_arc_veil",
  "maghribi_gilded_folio_sweep",
  "alhambra_muqarnas_star_iris",
  "isfahan_turquoise_arch_veil",
  "andalusi_gold_folio_cascade",
  "alhambra_cobalt_star_iris",
  "granada_cobalt_arch_veil",
  "andalusi_gilded_folio_unfurl",
  "samarkand_turquoise_sextant_iris",
  "cairo_mamluk_amber_arch_veil",
  "bukhara_gilded_shamsa_unfurl",
  "qayrawan_teak_rosette_iris",
  "samarkand_meridian_arc_veil",
  "bukhara_lapis_gilded_cascade",
  "qayrawan_octagram_brass_iris",
  "bukhara_turquoise_vault_veil",
  "samarkand_lapis_folio_unfurl",
  "konya_turquoise_star_iris",
  "baghdad_armillary_meridian_veil",
  "iznik_cobalt_floral_cascade",
  "cordoba_ivory_octagram_iris",
  "nishapur_turquoise_torquetum_veil",
  "herat_lapis_shamsa_cascade",
  "damascus_emerald_sundial_iris",
  "cordoba_voussoir_arch_veil",
  "umayyad_gilded_mosaic_unfurl",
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
] as const;

export interface ShotVisualDNA {
  environmentId: string;
  architectureSeed: number;
  lightingMood: LightingMoodId;
  framing: CinemaFramingGrammarId;
  foregroundLayer: ForegroundDepthLayerId;
  transition: CinemaTransitionId;
  metaphorKey?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// NARRATIVE & SCRIPT GENOME TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type DawahNarrativeArcId =
  | "paradox_reversal"
  | "single_quran_word_tafsir"
  | "hidden_trap_rescue"
  | "inner_muhasabah_mirror"
  | "time_scale_contrast"
  | "three_signs_diagnostic"
  | "nature_parable_symbol"
  | "night_refuge_letter";

export const DAWAH_NARRATIVE_ARCS: readonly DawahNarrativeArcId[] = [
  "paradox_reversal",
  "single_quran_word_tafsir",
  "hidden_trap_rescue",
  "inner_muhasabah_mirror",
  "time_scale_contrast",
  "three_signs_diagnostic",
  "nature_parable_symbol",
  "night_refuge_letter",
] as const;

export type DawahHookFormulaId =
  | "contrast_question"
  | "inverted_belief"
  | "concrete_number_time"
  | "moment_recognition"
  | "unfinished_parable"
  | "quiet_command"
  | "myth_debunk"
  | "scale_comparison"
  | "hidden_single_word"
  | "what_if_reframe"
  | "direct_habit_question"
  | "sunnah_riddle";

export const DAWAH_HOOK_FORMULAS: readonly DawahHookFormulaId[] = [
  "contrast_question",
  "inverted_belief",
  "concrete_number_time",
  "moment_recognition",
  "unfinished_parable",
  "quiet_command",
  "myth_debunk",
  "scale_comparison",
  "hidden_single_word",
  "what_if_reframe",
  "direct_habit_question",
  "sunnah_riddle",
] as const;

export type NurPazarNarrativeFormatId =
  | "myth_vs_reality"
  | "mini_detective"
  | "smart_buyer_math"
  | "real_life_stress_test"
  | "zero_fail_gift"
  | "scent_profile_25s";

export const NUR_PAZAR_NARRATIVE_FORMATS: readonly NurPazarNarrativeFormatId[] = [
  "myth_vs_reality",
  "mini_detective",
  "smart_buyer_math",
  "real_life_stress_test",
  "zero_fail_gift",
  "scent_profile_25s",
] as const;

export type NurPazarOfferAngleId =
  | "single_accessible"
  | "bundle_minus2_math"
  | "combo_rug_plus_musk"
  | "risk_free_preview"
  | "pocket_value_longevity";

export const NUR_PAZAR_OFFER_ANGLES: readonly NurPazarOfferAngleId[] = [
  "single_accessible",
  "bundle_minus2_math",
  "combo_rug_plus_musk",
  "risk_free_preview",
  "pocket_value_longevity",
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// LEDGER RECORD SCHEMA & COOLDOWN CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

export const MAX_GENOME_VIDEOS = 60;
export const OPENING_WORLD_LIGHTING_COOLDOWN = 10;
export const NARRATIVE_ARC_COOLDOWN = 6;
export const HOOK_FORMULA_COOLDOWN = 6;
export const METAPHOR_COOLDOWN = 15;
export const TOPIC_COOLDOWN = 60;
export const NUR_COMBO_COOLDOWN = 12;
export const OPENING_NGRAM_WINDOW = 30;
export const OPENING_NGRAM_SIMILARITY_LIMIT = 0.35;
export const FRAME_PHASH_WINDOW = 40;
export const FRAME_PHASH_MIN_HAMMING = 12;

export interface CreativeGenomeEntry {
  jobId: string;
  channel: CreativeChannel;
  createdAt: number;
  /** Opening beat visual identity */
  openingWorld: string;
  openingLighting: LightingMoodId;
  openingFraming?: CinemaFramingGrammarId;
  /** All worlds/scenes used across beats in order */
  worlds: string[];
  lightingMoods: LightingMoodId[];
  transitions?: CinemaTransitionId[];
  /** Script & narrative genome */
  topicId?: string;
  scriptureId?: string;
  narrativeArcId?: string;
  hookFormulaId?: string;
  metaphorKeys: string[];
  openingText: string;
  openingNgrams: string[];
  /** Perceptual dHash64 hex strings of key rendered frames (0%, 25%, 50%, 75%) */
  framePHashes: string[];
  /** Nur Pazar specific (always empty for Dawah) */
  nurSituationId?: string;
  nurProductId?: string;
  nurOutfitPalette?: string;
  nurOfferAngleId?: string;
  nurComboKey?: string;
  /** Google Flow metadata */
  flowStyleId?: string;
  flowLensId?: string;
}

export interface CreativeGenomeLedgerState {
  channel: CreativeChannel;
  entries: CreativeGenomeEntry[];
}

function ledgerFileForChannel(channel: CreativeChannel): string {
  return channel === "dawah" ? "creative_genome_dawah.json" : "creative_genome_nur_pazar.json";
}

export function createEmptyGenomeLedger(channel: CreativeChannel): CreativeGenomeLedgerState {
  return { channel, entries: [] };
}

export async function readCreativeGenomeLedger(
  channel: CreativeChannel,
): Promise<CreativeGenomeLedgerState> {
  const empty = createEmptyGenomeLedger(channel);
  const raw = await readCollectionJson<CreativeGenomeLedgerState>(
    ledgerFileForChannel(channel),
    empty,
  );
  return {
    channel,
    entries: Array.isArray(raw?.entries) ? raw.entries : [],
  };
}

export async function recordCreativeGenomeEntry(
  entry: Omit<CreativeGenomeEntry, "createdAt" | "openingNgrams"> & {
    openingNgrams?: string[];
  },
): Promise<void> {
  const normalizedNgrams =
    Array.isArray(entry.openingNgrams) && entry.openingNgrams.length > 0
      ? entry.openingNgrams
      : extractNormalizedNgrams(entry.openingText, 3);

  const empty = createEmptyGenomeLedger(entry.channel);
  await mutateCollectionJson<CreativeGenomeLedgerState, void>(
    ledgerFileForChannel(entry.channel),
    empty,
    (cur) => {
      const existing = Array.isArray(cur?.entries) ? cur.entries : [];
      const filtered = existing.filter((e) => e.jobId !== entry.jobId);
      const nextEntry: CreativeGenomeEntry = {
        ...entry,
        openingNgrams: normalizedNgrams,
        metaphorKeys: Array.isArray(entry.metaphorKeys) ? entry.metaphorKeys : [],
        framePHashes: Array.isArray(entry.framePHashes) ? entry.framePHashes : [],
        createdAt: Date.now(),
      };
      filtered.unshift(nextEntry);
      filtered.sort((a, b) => b.createdAt - a.createdAt);
      return {
        next: {
          channel: entry.channel,
          entries: filtered.slice(0, MAX_GENOME_VIDEOS),
        },
      };
    },
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// N-GRAM SIMILARITY & PERCEPTUAL FRAME HASHING
// ─────────────────────────────────────────────────────────────────────────────

const BG_EN_STOPWORDS = new Set([
  "и",
  "в",
  "на",
  "за",
  "с",
  "от",
  "до",
  "по",
  "не",
  "да",
  "че",
  "се",
  "е",
  "са",
  "си",
  "ти",
  "ви",
  "го",
  "я",
  "ги",
  "му",
  "им",
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "you",
]);

export function tokenizeNormalizedWords(text: string, maxWords = 14): string[] {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .slice(0, maxWords);
}

/**
 * Extracts normalized word n-grams (default bigrams + trigrams) from the opening hook text
 * so near-duplicate sentence openings are caught deterministically.
 */
export function extractNormalizedNgrams(text: string, n = 3): string[] {
  const words = tokenizeNormalizedWords(text, 12);
  if (words.length === 0) return [];
  const grams = new Set<string>();
  // Include meaningful unigrams/bigrams when opening is short
  const contentWords = words.filter((w) => !BG_EN_STOPWORDS.has(w));
  for (let i = 0; i <= words.length - 2; i++) {
    grams.add(`${words[i]}_${words[i + 1]}`);
  }
  for (let i = 0; i <= words.length - n; i++) {
    grams.add(words.slice(i, i + n).join("_"));
  }
  for (let i = 0; i <= contentWords.length - 2; i++) {
    grams.add(`c:${contentWords[i]}_${contentWords[i + 1]}`);
  }
  if (grams.size === 0) {
    for (const w of words) grams.add(w);
  }
  return Array.from(grams);
}

export function ngramJaccard(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter++;
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

export interface OpeningNoveltyResult {
  isUnique: boolean;
  maxSimilarity: number;
  closestJobId?: string;
  closestOpening?: string;
}

export function checkOpeningNgramNovelty(
  candidateOpening: string,
  state: CreativeGenomeLedgerState,
  windowSize = OPENING_NGRAM_WINDOW,
  limit = OPENING_NGRAM_SIMILARITY_LIMIT,
): OpeningNoveltyResult {
  const candGrams = extractNormalizedNgrams(candidateOpening, 3);
  if (candGrams.length === 0) {
    return { isUnique: true, maxSimilarity: 0 };
  }
  const recent = [...state.entries]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, windowSize);

  let maxSimilarity = 0;
  let closestJobId: string | undefined;
  let closestOpening: string | undefined;

  for (const e of recent) {
    const refGrams =
      e.openingNgrams && e.openingNgrams.length > 0
        ? e.openingNgrams
        : extractNormalizedNgrams(e.openingText, 3);
    const sim = ngramJaccard(candGrams, refGrams);
    if (sim > maxSimilarity) {
      maxSimilarity = sim;
      closestJobId = e.jobId;
      closestOpening = e.openingText;
    }
  }

  return {
    isUnique: maxSimilarity <= limit,
    maxSimilarity: Number(maxSimilarity.toFixed(3)),
    closestJobId,
    closestOpening,
  };
}

/**
 * Pure 64-bit perceptual difference hash (dHash 9×8) over an RGBA pixel buffer.
 * Works directly with `@napi-rs/canvas` `ctx.getImageData(0, 0, w, h).data` with zero extra deps.
 */
export function computeRgbaDHash64(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
): string {
  if (!rgba || width <= 0 || height <= 0) return "0000000000000000";
  const cols = 9;
  const rows = 8;
  const luma = new Float32Array(cols * rows);

  for (let r = 0; r < rows; r++) {
    const y0 = Math.floor((r / rows) * height);
    const y1 = Math.max(y0 + 1, Math.floor(((r + 1) / rows) * height));
    for (let c = 0; c < cols; c++) {
      const x0 = Math.floor((c / cols) * width);
      const x1 = Math.max(x0 + 1, Math.floor(((c + 1) / cols) * width));
      let sum = 0;
      let count = 0;
      const stepY = Math.max(1, Math.floor((y1 - y0) / 4));
      const stepX = Math.max(1, Math.floor((x1 - x0) / 4));
      for (let y = y0; y < y1; y += stepY) {
        for (let x = x0; x < x1; x += stepX) {
          const idx = (y * width + x) * 4;
          sum += 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
          count++;
        }
      }
      luma[r * cols + c] = count > 0 ? sum / count : 0;
    }
  }

  let hex = "";
  let nibble = 0;
  let bitInNibble = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 8; c++) {
      const bit = luma[r * cols + c] > luma[r * cols + c + 1] ? 1 : 0;
      nibble = (nibble << 1) | bit;
      bitInNibble++;
      if (bitInNibble === 4) {
        hex += nibble.toString(16);
        nibble = 0;
        bitInNibble = 0;
      }
    }
  }
  return hex.padStart(16, "0");
}

export function isNearDuplicateFramePHash(
  pHashHex: string,
  state: CreativeGenomeLedgerState,
  minHamming = FRAME_PHASH_MIN_HAMMING,
  windowSize = FRAME_PHASH_WINDOW,
  excludeJobId?: string,
): { isDuplicate: boolean; minDistance: number; matchedJobId?: string } {
  const recent = [...state.entries]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, windowSize);

  let minDistance = 64;
  let matchedJobId: string | undefined;
  for (const e of recent) {
    if (excludeJobId && e.jobId === excludeJobId) continue;
    for (const h of e.framePHashes || []) {
      const d = hammingHex(pHashHex, h);
      if (d < minDistance) {
        minDistance = d;
        matchedJobId = e.jobId;
      }
    }
  }
  return {
    isDuplicate: minDistance < minHamming,
    minDistance,
    matchedJobId,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// DETERMINISTIC COOLDOWN ROTATION & CONSTRAINT BUILDERS
// ─────────────────────────────────────────────────────────────────────────────

function hashStringSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Selects an item from `pool` that has NOT appeared in `recentUsed` (within `cooldown`),
 * falling back to the least-recently-used item if the entire pool was exhausted.
 */
export function selectUniqueFromPool<T extends string>(
  pool: readonly T[],
  recentUsed: readonly string[],
  cooldown: number,
  seedStr: string,
): T {
  if (pool.length === 0) {
    throw new Error("selectUniqueFromPool called with empty pool");
  }
  const windowItems = recentUsed.slice(0, Math.max(0, cooldown));
  const blocked = new Set(windowItems);
  const fresh = pool.filter((item) => !blocked.has(item));
  const seed = hashStringSeed(seedStr);

  if (fresh.length > 0) {
    return fresh[seed % fresh.length];
  }

  // Fallback: pick item with largest last-used index (oldest)
  let best = pool[0];
  let bestAge = -1;
  for (let i = 0; i < pool.length; i++) {
    const item = pool[(seed + i) % pool.length];
    const idx = recentUsed.indexOf(item);
    const age = idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
    if (age > bestAge) {
      bestAge = age;
      best = item;
    }
  }
  return best;
}

export interface UniquenessConstraints {
  channel: CreativeChannel;
  recentOpeningPairs: string[];
  recentOpeningWorlds: string[];
  recentLightingMoods: LightingMoodId[];
  recentNarrativeArcs: string[];
  recentHookFormulas: string[];
  recentMetaphors: string[];
  recentTopics: string[];
  recentOpenings: string[];
  recentNurCombos: string[];
  recentNurOutfits: string[];
  recentNurSituations: string[];
  recentFlowStyles: string[];
  recentFlowLenses: string[];
  recommendedLightingMood: LightingMoodId;
  recommendedFraming: CinemaFramingGrammarId;
  recommendedForeground: ForegroundDepthLayerId;
  recommendedNarrativeArc: string;
  recommendedHookFormula?: DawahHookFormulaId;
  recommendedOfferAngle?: NurPazarOfferAngleId;
  promptAvoidBlockBg: string;
}

export function buildUniquenessConstraints(
  state: CreativeGenomeLedgerState,
  seedStr = `seed_${Date.now()}`,
): UniquenessConstraints {
  const sorted = [...state.entries].sort((a, b) => b.createdAt - a.createdAt);

  const recentOpeningPairs = sorted
    .slice(0, OPENING_WORLD_LIGHTING_COOLDOWN)
    .map((e) => `${e.openingWorld}::${e.openingLighting}`);
  const recentOpeningWorlds = sorted
    .slice(0, OPENING_WORLD_LIGHTING_COOLDOWN)
    .map((e) => e.openingWorld)
    .filter(Boolean);
  const recentLightingMoods = sorted
    .slice(0, 6)
    .map((e) => e.openingLighting)
    .filter(Boolean);
  const recentFramings = sorted
    .slice(0, 6)
    .map((e) => e.openingFraming || "")
    .filter(Boolean);
  const recentNarrativeArcs = sorted
    .slice(0, NARRATIVE_ARC_COOLDOWN)
    .map((e) => e.narrativeArcId || "")
    .filter(Boolean);
  const recentHookFormulas = sorted
    .slice(0, HOOK_FORMULA_COOLDOWN)
    .map((e) => e.hookFormulaId || "")
    .filter(Boolean);
  const recentMetaphors = Array.from(
    new Set(sorted.slice(0, METAPHOR_COOLDOWN).flatMap((e) => e.metaphorKeys || [])),
  ).slice(0, 24);
  const recentTopics = sorted
    .slice(0, TOPIC_COOLDOWN)
    .map((e) => e.topicId || "")
    .filter(Boolean);
  const recentOpenings = sorted
    .slice(0, 12)
    .map((e) => e.openingText)
    .filter(Boolean);
  const recentNurCombos = sorted
    .slice(0, NUR_COMBO_COOLDOWN)
    .map((e) => e.nurComboKey || "")
    .filter(Boolean);
  const recentNurOutfits = sorted
    .slice(0, 5)
    .map((e) => e.nurOutfitPalette || "")
    .filter(Boolean);
  const recentNurSituations = sorted
    .slice(0, NUR_COMBO_COOLDOWN)
    .map((e) => e.nurSituationId || "")
    .filter(Boolean);
  const recentNurOffers = sorted
    .slice(0, 4)
    .map((e) => e.nurOfferAngleId || "")
    .filter(Boolean);
  const recentFlowStyles = sorted
    .slice(0, 6)
    .map((e) => e.flowStyleId || "")
    .filter(Boolean);
  const recentFlowLenses = sorted
    .slice(0, 4)
    .map((e) => e.flowLensId || "")
    .filter(Boolean);

  const lightingPool =
    state.channel === "dawah" ? DAWAH_LIGHTING_MOODS : NUR_PAZAR_LIGHTING_MOODS;
  const fgPool =
    state.channel === "dawah" ? DAWAH_FOREGROUND_LAYERS : NUR_PAZAR_FOREGROUND_LAYERS;

  const recommendedLightingMood = selectUniqueFromPool(
    lightingPool,
    recentLightingMoods,
    Math.min(4, lightingPool.length - 1),
    `${seedStr}:light`,
  );
  const recommendedFraming = selectUniqueFromPool(
    ALL_CINEMA_FRAMINGS,
    recentFramings,
    5,
    `${seedStr}:framing`,
  );
  const recommendedForeground = selectUniqueFromPool(
    fgPool,
    [],
    0,
    `${seedStr}:fg`,
  );

  const recommendedNarrativeArc =
    state.channel === "dawah"
      ? selectUniqueFromPool(
          DAWAH_NARRATIVE_ARCS,
          recentNarrativeArcs,
          NARRATIVE_ARC_COOLDOWN,
          `${seedStr}:arc`,
        )
      : selectUniqueFromPool(
          NUR_PAZAR_NARRATIVE_FORMATS,
          recentNarrativeArcs,
          Math.min(NUR_PAZAR_NARRATIVE_FORMATS.length - 1, NARRATIVE_ARC_COOLDOWN),
          `${seedStr}:nur_arc`,
        );

  const recommendedHookFormula =
    state.channel === "dawah"
      ? selectUniqueFromPool(
          DAWAH_HOOK_FORMULAS,
          recentHookFormulas,
          HOOK_FORMULA_COOLDOWN,
          `${seedStr}:hook`,
        )
      : undefined;

  const recommendedOfferAngle =
    state.channel === "nur_pazar"
      ? selectUniqueFromPool(
          NUR_PAZAR_OFFER_ANGLES,
          recentNurOffers,
          3,
          `${seedStr}:offer`,
        )
      : undefined;

  const lines: string[] = [
    "═══ UNIQUENESS GENOME GUARD (0% REPETITION ACROSS VIDEOS) ═══",
    `• Препоръчана светлинна атмосфера: ${recommendedLightingMood} (${LIGHTING_MOOD_GRADES[recommendedLightingMood].labelBg})`,
    `• Препоръчана кино-композиция за кадър 1: ${recommendedFraming}`,
    `• Препоръчана драматургична структура: ${recommendedNarrativeArc}`,
  ];
  if (recommendedHookFormula) {
    lines.push(`• Препоръчана Hook ДНК формула: ${recommendedHookFormula}`);
  }
  if (recommendedOfferAngle) {
    lines.push(`• Препоръчан офертен ъгъл: ${recommendedOfferAngle}`);
  }
  if (recentOpeningWorlds.length > 0) {
    lines.push(
      `• ЗАБРАНЕНИ откриващи светове (използвани наскоро): ${Array.from(new Set(recentOpeningWorlds)).slice(0, 8).join(", ")}`,
    );
  }
  if (recentMetaphors.length > 0) {
    lines.push(
      `• ЗАБРАНЕНИ клише-метафори (вече показани): ${recentMetaphors.slice(0, 12).join(", ")}`,
    );
  }
  if (recentOpenings.length > 0) {
    lines.push(
      `• НИКОГА не започвай с подобна фраза на последните хукове:\n  - ${recentOpenings.slice(0, 6).join("\n  - ")}`,
    );
  }

  return {
    channel: state.channel,
    recentOpeningPairs,
    recentOpeningWorlds,
    recentLightingMoods,
    recentNarrativeArcs,
    recentHookFormulas,
    recentMetaphors,
    recentTopics,
    recentOpenings,
    recentNurCombos,
    recentNurOutfits,
    recentNurSituations,
    recentFlowStyles,
    recentFlowLenses,
    recommendedLightingMood,
    recommendedFraming,
    recommendedForeground,
    recommendedNarrativeArc,
    recommendedHookFormula,
    recommendedOfferAngle,
    promptAvoidBlockBg: lines.join("\n"),
  };
}

/**
 * Picks an opening `(world, lightingMood)` pair that has NEVER appeared in the last 10 videos,
 * preferring a world not used as an opener recently.
 */
export function selectUniqueOpeningWorldAndLighting<W extends string>(
  worldPool: readonly W[],
  lightingPool: readonly LightingMoodId[],
  state: CreativeGenomeLedgerState,
  seedStr: string,
  preferredWorld?: W,
): { world: W; lightingMood: LightingMoodId; pairKey: string } {
  const recentEntries = [...state.entries]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, OPENING_WORLD_LIGHTING_COOLDOWN);

  const usedPairs = new Set(recentEntries.map((e) => `${e.openingWorld}::${e.openingLighting}`));
  const usedWorlds = recentEntries.map((e) => e.openingWorld);
  const usedLights = recentEntries.map((e) => e.openingLighting);

  const seed = hashStringSeed(seedStr);

  // If preferredWorld is given and not in recent opening worlds, try pairing it with a fresh light
  if (preferredWorld && !usedWorlds.includes(preferredWorld)) {
    const light = selectUniqueFromPool(
      lightingPool,
      usedLights,
      Math.min(4, lightingPool.length - 1),
      `${seedStr}:prefLight`,
    );
    const pairKey = `${preferredWorld}::${light}`;
    if (!usedPairs.has(pairKey)) {
      return { world: preferredWorld, lightingMood: light, pairKey };
    }
  }

  // First try completely fresh world + fresh lighting
  const freshWorld = selectUniqueFromPool(
    worldPool,
    usedWorlds,
    Math.min(worldPool.length - 1, OPENING_WORLD_LIGHTING_COOLDOWN),
    `${seedStr}:world`,
  );
  const freshLight = selectUniqueFromPool(
    lightingPool,
    usedLights,
    Math.min(lightingPool.length - 1, 4),
    `${seedStr}:light`,
  );
  if (!usedPairs.has(`${freshWorld}::${freshLight}`)) {
    return {
      world: freshWorld,
      lightingMood: freshLight,
      pairKey: `${freshWorld}::${freshLight}`,
    };
  }

  // Brute-force guaranteed unused pair
  for (let wi = 0; wi < worldPool.length; wi++) {
    const w = worldPool[(seed + wi) % worldPool.length];
    for (let li = 0; li < lightingPool.length; li++) {
      const l = lightingPool[(seed + wi * 3 + li) % lightingPool.length];
      const pairKey = `${w}::${l}`;
      if (!usedPairs.has(pairKey)) {
        return { world: w, lightingMood: l, pairKey };
      }
    }
  }

  return {
    world: freshWorld,
    lightingMood: freshLight,
    pairKey: `${freshWorld}::${freshLight}`,
  };
}

/**
 * Mutates a ShotVisualDNA deterministically when a collision or near-duplicate pHash is detected.
 */
export function autoMutateShotDNA<W extends string>(
  current: ShotVisualDNA,
  channel: CreativeChannel,
  worldPool: readonly W[],
  attempt: number,
  seedStr: string,
): ShotVisualDNA {
  const lightingPool = channel === "dawah" ? DAWAH_LIGHTING_MOODS : NUR_PAZAR_LIGHTING_MOODS;
  const fgPool = channel === "dawah" ? DAWAH_FOREGROUND_LAYERS : NUR_PAZAR_FOREGROUND_LAYERS;
  const h = hashStringSeed(`${seedStr}:mut:${attempt}:${current.environmentId}`);

  const altWorlds = worldPool.filter((w) => w !== current.environmentId);
  const nextEnv =
    altWorlds.length > 0 ? altWorlds[h % altWorlds.length] : (current.environmentId as W);

  const altLights = lightingPool.filter((l) => l !== current.lightingMood);
  const nextLight =
    altLights.length > 0 ? altLights[(h >>> 3) % altLights.length] : current.lightingMood;

  const altFramings = ALL_CINEMA_FRAMINGS.filter((f) => f !== current.framing);
  const nextFraming = altFramings[(h >>> 6) % altFramings.length] || current.framing;

  const altFg = fgPool.filter((f) => f !== current.foregroundLayer);
  const nextFg = altFg[(h >>> 9) % altFg.length] || current.foregroundLayer;

  const altTrans = ALL_CINEMA_TRANSITIONS.filter((t) => t !== current.transition);
  const nextTrans = altTrans[(h >>> 12) % altTrans.length] || current.transition;

  return {
    ...current,
    environmentId: nextEnv,
    architectureSeed: (current.architectureSeed + 7919 * (attempt + 1)) >>> 0,
    lightingMood: nextLight,
    framing: nextFraming,
    foregroundLayer: nextFg,
    transition: nextTrans,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIQUENESS AUDIT & SCORING (0..100)
// ─────────────────────────────────────────────────────────────────────────────

export interface CreativeUniquenessAuditInput {
  channel: CreativeChannel;
  openingWorld: string;
  openingLighting: LightingMoodId;
  worlds: string[];
  cameraMoves?: string[];
  transitions?: string[];
  narrativeArcId?: string;
  hookFormulaId?: string;
  metaphorKeys?: string[];
  openingText?: string;
  framePHashes?: string[];
  nurComboKey?: string;
}

export interface CreativeUniquenessAuditReport {
  score: number; // 0..100
  passed: boolean;
  intraVideoDiversityScore: number; // 0..30
  crossVideoVisualScore: number; // 0..30
  scriptNoveltyScore: number; // 0..25
  framePHashScore: number; // 0..15
  violations: string[];
  warnings: string[];
}

export function auditCreativeUniqueness(
  input: CreativeUniquenessAuditInput,
  state: CreativeGenomeLedgerState,
): CreativeUniquenessAuditReport {
  const violations: string[] = [];
  const warnings: string[] = [];
  const sorted = [...state.entries].sort((a, b) => b.createdAt - a.createdAt);

  // 1) Intra-Video Diversity (30 pts)
  let intraPts = 30;
  let adjWorldRepeats = 0;
  for (let i = 1; i < input.worlds.length; i++) {
    if (input.worlds[i] === input.worlds[i - 1]) adjWorldRepeats++;
  }
  if (adjWorldRepeats > 0) {
    intraPts -= Math.min(18, adjWorldRepeats * 9);
    violations.push(`Adjacent world repeat detected (${adjWorldRepeats}x inside video)`);
  }
  const uniqueWorldsRatio =
    input.worlds.length > 0 ? new Set(input.worlds).size / input.worlds.length : 1;
  if (input.worlds.length >= 4 && uniqueWorldsRatio < 0.65) {
    intraPts -= 8;
    warnings.push(`Low intra-video world diversity (${Math.round(uniqueWorldsRatio * 100)}%)`);
  }
  if (input.cameraMoves && input.cameraMoves.length > 1) {
    let adjCam = 0;
    for (let i = 1; i < input.cameraMoves.length; i++) {
      if (input.cameraMoves[i] === input.cameraMoves[i - 1]) adjCam++;
    }
    if (adjCam > 0) {
      intraPts -= Math.min(8, adjCam * 4);
      warnings.push(`Adjacent camera move repeat (${adjCam}x)`);
    }
  }
  intraPts = Math.max(0, intraPts);

  // 2) Cross-Video Visual Novelty (30 pts)
  let crossVisualPts = 30;
  const recent10 = sorted.slice(0, OPENING_WORLD_LIGHTING_COOLDOWN);
  const openingPair = `${input.openingWorld}::${input.openingLighting}`;
  if (recent10.some((e) => `${e.openingWorld}::${e.openingLighting}` === openingPair)) {
    crossVisualPts -= 18;
    violations.push(
      `Opening (world+lighting) pair "${openingPair}" repeated within last ${OPENING_WORLD_LIGHTING_COOLDOWN} videos`,
    );
  }
  if (input.nurComboKey) {
    const recent12 = sorted.slice(0, NUR_COMBO_COOLDOWN);
    if (recent12.some((e) => e.nurComboKey === input.nurComboKey)) {
      crossVisualPts -= 14;
      violations.push(
        `Nur Pazar combo "${input.nurComboKey}" repeated within last ${NUR_COMBO_COOLDOWN} videos`,
      );
    }
  }
  if (input.metaphorKeys && input.metaphorKeys.length > 0) {
    const recentMetaphors = new Set(
      sorted.slice(0, METAPHOR_COOLDOWN).flatMap((e) => e.metaphorKeys || []),
    );
    const dupMeta = input.metaphorKeys.filter((m) => recentMetaphors.has(m));
    if (dupMeta.length > 0) {
      crossVisualPts -= Math.min(12, dupMeta.length * 6);
      warnings.push(`Visual metaphor(s) reused within cooldown: ${dupMeta.join(", ")}`);
    }
  }
  crossVisualPts = Math.max(0, crossVisualPts);

  // 3) Script & Narrative Novelty (25 pts)
  let scriptPts = 25;
  if (input.narrativeArcId) {
    const recentArcs = sorted
      .slice(0, NARRATIVE_ARC_COOLDOWN)
      .map((e) => e.narrativeArcId)
      .filter(Boolean);
    if (recentArcs.includes(input.narrativeArcId)) {
      scriptPts -= 10;
      violations.push(
        `Narrative arc "${input.narrativeArcId}" repeated within last ${NARRATIVE_ARC_COOLDOWN} videos`,
      );
    }
  }
  if (input.hookFormulaId) {
    const recentHooks = sorted
      .slice(0, HOOK_FORMULA_COOLDOWN)
      .map((e) => e.hookFormulaId)
      .filter(Boolean);
    if (recentHooks.includes(input.hookFormulaId)) {
      scriptPts -= 8;
      violations.push(
        `Hook formula "${input.hookFormulaId}" repeated within last ${HOOK_FORMULA_COOLDOWN} videos`,
      );
    }
  }
  if (input.openingText) {
    const ngramCheck = checkOpeningNgramNovelty(input.openingText, state);
    if (!ngramCheck.isUnique) {
      scriptPts -= 12;
      violations.push(
        `Opening hook n-gram similarity ${(ngramCheck.maxSimilarity * 100).toFixed(0)}% exceeds ${OPENING_NGRAM_SIMILARITY_LIMIT * 100}%`,
      );
    }
  }
  scriptPts = Math.max(0, scriptPts);

  // 4) Frame pHash Distance (15 pts)
  let pHashPts = 15;
  if (input.framePHashes && input.framePHashes.length > 0) {
    let dupFrames = 0;
    for (const h of input.framePHashes) {
      const check = isNearDuplicateFramePHash(h, state);
      if (check.isDuplicate) dupFrames++;
    }
    if (dupFrames > 0) {
      pHashPts -= Math.min(15, dupFrames * 8);
      violations.push(`${dupFrames} rendered keyframe(s) had pHash Hamming distance < ${FRAME_PHASH_MIN_HAMMING}`);
    }
  }
  pHashPts = Math.max(0, pHashPts);

  const score = Math.min(100, Math.max(0, intraPts + crossVisualPts + scriptPts + pHashPts));
  return {
    score,
    passed: violations.length === 0 && score >= 75,
    intraVideoDiversityScore: intraPts,
    crossVideoVisualScore: crossVisualPts,
    scriptNoveltyScore: scriptPts,
    framePHashScore: pHashPts,
    violations,
    warnings,
  };
}
