import type { MotionPaletteSpec, MotionScenePlan } from "./motion-graphics-director";
import {
  drawTanzilConflictBurst,
  drawTanzilDoorwayBarrier,
  drawTanzilFacelessCharacter,
  drawTanzilFlipCounter,
  drawTanzilFloatingShelfProps,
  drawTanzilGenerosityMeterAndCoins,
  getTanzilWorldTheme,
  type Scene3DCharacterLighting,
  type TanzilThobeVariant,
  type TanzilWorldId,
} from "./tanzil-vector-style";
import { getPalette3DLightingGrade, getStage3DProfile } from "./stage-3d-profiles";
import type { Blender3DStorySceneId } from "./meshy-3d-catalog";

/**
 * REAL-ACTION KINEMATIC STORYTELLING ENGINE (100% Flat 2D Faceless Salafi Halal)
 *
 * - True 2-bone articulated 2D silhouette rig (hip -> knee -> ankle -> foot,
 *   shoulder -> elbow -> forearm -> rounded hand, spine lean, head tilt, flowing robe physics)
 *   with ZERO facial features (0 eyes, 0 nose, 0 mouth, 0 fingers, 0 3D human anatomy).
 * - Smooth keyframe interpolation across multi-stage physical choreographies
 *   (Anticipation -> Core Action -> Impact/Peak -> Follow-Through) from p = 0.0 to p = 1.0.
 * - 30 physically enacted actions: 22 believer 2D kinematic scenes + 8 Prophet/Angel-safe
 *   symbolic physical actions (0 humans) so every spoken sentence literally DOES what it describes!
 * - Works seamlessly grounded on Blender 4.2 Cycles 3D worlds (with floor contact shadows &
 *   reflective marble floor reflections) AND inside the Canvas 2.5D / AI liveCode engine.
 */

export type RealActionId =
  // 22 Articulated 2D Believer Real Actions
  | "walk_to_light"
  | "pray_salah_sujood"
  | "raise_hands_dua"
  | "give_sadaqah"
  | "read_open_quran"
  | "perform_wudu_wash"
  | "carry_burden_to_relief"
  | "break_sin_chains"
  | "shield_deflect_trials"
  | "unlock_open_door"
  | "choose_straight_path"
  | "climb_ascending_steps"
  | "plant_seed_grow_tree"
  | "calm_anger_breathe"
  | "reconcile_two_brothers"
  | "two_people_advising"
  | "carry_lantern_darkness"
  | "wake_fajr_dawn"
  | "guard_tongue_silence"
  | "weigh_deeds_scale"
  | "purify_heart_clarity"
  | "honor_parents_care"
  | "race_time_hourglass"
  | "close_door_fitnah"
  | "secret_sadaqah_night"
  | "tadabbur_starry_sky"
  | "steady_heart_storm"
  | "knock_mercy_gate"
  | "share_water_charity"
  | "bow_shukr_gratitude"
  | "share_brother_burden"
  | "light_fajr_lantern_path"
  | "shelter_tender_sapling"
  | "clear_straight_waymarker"
  | "remove_harm_from_path"
  | "open_chest_of_ilm"
  | "tend_mosque_courtyard_lamp"
  | "comfort_grieving_brother"
  | "tie_camel_tawakkul_peg"
  | "guard_iman_lantern_wind"
  | "fold_prayer_mat_gratitude"
  | "kindle_tiered_fanous_steps"
  | "serve_hospitality_dates"
  | "steady_mountain_staff_ascent"
  | "place_mushaf_on_rahle_scene"
  | "pass_lantern_to_brother"
  | "offer_hospitality_rosewater"
  | "hoist_crescent_beacon_staff"
  | "unroll_saff_prayer_runner"
  | "pour_hospitality_rosewater_bowl"
  | "tend_jasmine_courtyard_ewer"
  | "balance_honest_mizan_beam"
  | "polish_mihrab_brass_lamp"
  | "lower_courtyard_pool_lantern"
  | "spread_courtyard_saff_runner"
  | "hoist_courtyard_cistern_bucket"
  // 36 Prophet/Angel-Safe Symbolic Real Actions (100% ZERO humans)
  | "symbolic_storm_to_sunlight"
  | "symbolic_open_book_revelation"
  | "symbolic_unlock_sanctuary_gate"
  | "symbolic_chains_shatter"
  | "symbolic_scale_mizan"
  | "symbolic_seed_to_olive_tree"
  | "symbolic_shield_and_dhikr"
  | "symbolic_hourglass_and_dawn"
  | "symbolic_mushaf_light"
  | "symbolic_rain_revival"
  | "symbolic_fortress_shield"
  | "symbolic_lantern_constellation"
  | "symbolic_well_living_water"
  | "symbolic_fountain_mercy"
  | "symbolic_mihrab_dawn_bloom"
  | "symbolic_olive_oil_lamp_ignite"
  | "symbolic_amanah_cedar_chest"
  | "symbolic_stone_trough_spring"
  | "symbolic_mihrab_lantern_ascend"
  | "symbolic_crescent_minaret_rise"
  | "symbolic_qandil_dome_light"
  | "symbolic_zamzam_well_overflow"
  | "symbolic_mabkhara_oud_plume"
  | "symbolic_octagonal_fountain_bloom"
  | "symbolic_honey_healing_stream"
  | "symbolic_qibla_sundial_alignment"
  | "symbolic_rahle_mushaf_bloom"
  | "symbolic_well_bucket_rising"
  | "symbolic_astrolabe_celestial_rings"
  | "symbolic_mihrab_niche_qandil"
  | "symbolic_mihrab_celestial_astrolabe"
  | "symbolic_saff_lantern_arcade"
  | "symbolic_astrolabe_celestial_align"
  | "symbolic_olive_sapling_barakah"
  | "symbolic_arch_saff_lantern_row"
  | "symbolic_copper_ibrik_mercy_stream"
  | "symbolic_arch_dividers_blueprint"
  | "symbolic_qibla_compass_meridian"
  | "carve_mihrab_cedar_panel"
  | "present_sadaqah_gift_parcel"
  | "symbolic_shadirvan_water_barakah"
  | "symbolic_minaret_fajr_beacon"
  | "pour_zamzam_copper_goblet_scene"
  | "align_qibla_pedestal_compass"
  | "serve_imaret_charity_broth"
  | "carve_sanctuary_cedar_star"
  | "symbolic_zamzam_copper_fountain_stream"
  | "symbolic_mihrab_crescent_qandil_constellation"
  | "symbolic_clepsydra_golden_drops"
  | "symbolic_iftar_crescent_lantern"
  | "pour_sanctuary_oil_cruet"
  | "hang_traveler_sabil_skin"
  | "symbolic_mashrabiya_sunbeam_lattice"
  | "symbolic_kufic_scroll_illumination"
  | "polish_sanctuary_candelabra"
  | "offer_iftar_dates_brother"
  | "symbolic_qibla_sundial_meridian"
  | "symbolic_garden_water_aqueduct"
  | "share_charity_bowl_brother"
  | "kindle_sanctuary_beacon_torch"
  | "symbolic_oasis_aqueduct_bloom"
  | "symbolic_muqarnas_starlight_vault"
  | "share_hospitality_lentil_brother"
  | "hang_sanctuary_star_qandil"
  | "symbolic_muqarnas_gold_dome"
  | "symbolic_ibrik_spring_basin"
  | "share_dates_milk_brother"
  | "kindle_mihrab_three_lamp"
  | "symbolic_zellige_star_vault"
  | "symbolic_zamzam_marble_fountain"
  | "calibrate_brass_astrolabe_sky"
  | "share_charity_bread_brother"
  | "symbolic_zellige_star_bloom"
  | "symbolic_silver_ewer_purification"
  | "share_hospitality_honey_milk_brother"
  | "kindle_courtyard_olive_brazier"
  | "symbolic_astrolabe_meridian_rose"
  | "symbolic_pomegranate_courtyard_bloom"
  | "share_hospitality_fig_platter_brother"
  | "carve_sandstone_rosette_niche"
  | "symbolic_ceramic_qandil_constellation"
  | "symbolic_citrus_courtyard_fountain"
  | "lower_sanctuary_chandelier_chain"
  | "share_honey_milk_goblet_brother"
  | "symbolic_brass_chandelier_constellation"
  | "symbolic_sadaqah_grain_abundance"
  | "share_hospitality_tea_brother"
  | "tend_courtyard_olive_qandil"
  | "symbolic_kufic_vellum_scroll"
  | "symbolic_sabil_marble_arch_spring"
  | "share_cardamom_qahwa_brother"
  | "hoist_sanctuary_lantern_winch"
  | "symbolic_cypress_courtyard_dawn"
  | "symbolic_brass_dallah_barakah_hearth"
  | "share_mint_tea_brother"
  | "kindle_sanctuary_mabkhara_brazier"
  | "symbolic_olive_bough_sunrise_canopy"
  | "symbolic_brass_mabkhara_fragrant_mist"
  | "share_pomegranate_goblet_brother"
  | "inlay_mother_of_pearl_rahle_craft"
  | "symbolic_mizan_balance_sanctuary"
  | "symbolic_orange_blossom_fountain"
  | "share_mint_tea_pistachio_brother"
  | "kindle_andalus_bronze_fanous_night"
  | "symbolic_waqf_illuminated_lectern"
  | "symbolic_andalus_myrtle_fountain"
  | "share_barley_broth_brother"
  | "open_inlaid_qibla_compass_pedestal"
  | "symbolic_amber_mihrab_qandil_bloom"
  | "symbolic_marble_sahn_rain_ripples"
  | "share_warm_kaak_samovar_brother"
  | "hang_turquoise_mosaic_qandil_dusk"
  | "symbolic_thuluth_easel_sanctuary"
  | "symbolic_silver_sundial_meridian"
  | "share_chamomile_tea_brother"
  | "gild_mushaf_scriptorium_desk"
  | "symbolic_damascus_fanous_archway"
  | "symbolic_travertine_sundial_meridian"
  | "share_spearmint_tea_brother"
  | "gild_kufic_folio_desk"
  | "symbolic_oasis_well_starlight"
  | "symbolic_saffron_brazier_embers"
  | "share_hibiscus_carafe_brother"
  | "kindle_turquoise_fanous_pedestal"
  | "symbolic_cedar_sand_clepsydra"
  | "symbolic_turquoise_mosaic_fanous"
  | "share_cardamom_elixir_brother"
  | "carve_cedar_mihrab_easel"
  | "symbolic_emerald_qandil_sanctuary"
  | "symbolic_wudu_fountain_stream"
  | "share_almond_sharbat_dates_brother"
  | "suspend_amber_mishkat_courtyard"
  | "symbolic_shamsa_lectern_illumination"
  | "symbolic_brass_astrolabe_zenith"
  | "share_pistachio_qatayef_brother"
  | "kindle_sapphire_qandil_pedestal"
  | "symbolic_brass_meridian_orrery"
  | "symbolic_sapphire_mihrab_qandil"
  | "share_fig_maamoul_brother"
  | "kindle_jade_mishkat_arch"
  | "symbolic_emerald_armillary_zenith"
  | "symbolic_jade_mishkat_courtyard_glow"
  | "share_saffron_honey_figs_brother"
  | "hoist_qayrawan_lantern_courtyard"
  | "symbolic_samarkand_lapis_star_gilding"
  | "symbolic_walnut_armillary_meridian"
  | "share_saffron_dates_brother"
  | "raise_emerald_fanous_post"
  | "symbolic_brass_qibla_armillary"
  | "symbolic_emerald_courtyard_fanous"
  | "share_pistachio_halwa_brother"
  | "hoist_cordoba_qandil_crane"
  | "symbolic_cordoba_brass_sundial"
  | "symbolic_cordoba_crescent_qandil"
  | "share_honey_halwa_brother"
  | "hoist_damascus_amber_qandil_scene"
  | "symbolic_bukhara_turquoise_dome_glow"
  | "symbolic_cordoba_amber_arch_radiance"
  | "share_cordoba_halwa_brother"
  | "raise_alabaster_mihrab_lantern_act"
  | "symbolic_cordoba_alabaster_archway"
  | "symbolic_baghdad_astrolabe_meridian"
  | "share_almond_briouat_brother"
  | "hoist_qarawiyyin_fanous_hoist"
  | "symbolic_fez_water_astrolabe"
  | "symbolic_qarawiyyin_bronze_fanous"
  | "share_maqrud_sofra_brother"
  | "hoist_alhambra_qandil_act"
  | "symbolic_alhambra_muqarnas_arch"
  | "symbolic_granada_brass_quadrant"
  | "share_fez_sfouf_brother"
  | "hoist_fez_emerald_qandil_act"
  | "symbolic_fez_cedar_octagram_arch"
  | "symbolic_qayrawan_meridian_sphere"
  | "share_maqrud_pastry_brother"
  | "hoist_alhambra_qandil_hoist"
  | "symbolic_granada_celestial_globe"
  | "symbolic_alhambra_cobalt_qandil"
  | "share_samarkand_apricot_brother"
  | "hoist_sultan_hassan_qandil_hoist"
  | "symbolic_samarkand_meridian_sextant"
  | "symbolic_sultan_hassan_amber_qandil"
  | "share_baklava_sofra_brother"
  | "hoist_qayrawan_chandelier_act"
  | "symbolic_qayrawan_teak_minbar_arch"
  | "symbolic_samarkand_brass_sextant"
  | "share_damascus_maamoul_brother"
  | "hoist_qayrawan_qandil_pulley"
  | "symbolic_qayrawan_equatorial_ring"
  | "symbolic_qayrawan_amber_qandil"
  | "share_medina_ajwa_sofra_brother"
  | "hoist_medina_qandil_winch_act"
  | "symbolic_konya_turquoise_star_arch"
  | "symbolic_baghdad_brass_armillary"
  | "share_damascus_fig_maamoul_brother"
  | "hoist_iznik_qandil_sanctuary_act"
  | "symbolic_nishapur_brass_torquetum"
  | "symbolic_iznik_enamelled_qandil"
  | "share_damascus_pistachio_brother"
  | "hoist_cordoba_mezquita_chandelier_hoist"
  | "symbolic_damascus_equatorial_sundial"
  | "symbolic_cordoba_mezquita_chandelier"
  | "share_alquds_kaak_brother"
  | "hoist_alquds_olive_qandil_hoist"
  | "symbolic_maragheh_mural_quadrant"
  | "symbolic_alquds_olive_qandil"
  | "share_sanaa_sidr_sofra_brother"
  | "hoist_tlemcen_bronze_qandil_hoist"
  | "symbolic_toledo_brass_astrolabe"
  | "symbolic_tlemcen_bronze_qandil"
  | "share_edirne_halva_brother"
  | "hoist_edirne_tulip_qandil_hoist"
  | "symbolic_palermo_brass_astrolabe"
  | "symbolic_edirne_tulip_qandil"
  | "share_tlemcen_almond_brother"
  | "hoist_tlemcen_qandil_hoist"
  | "symbolic_fustat_brass_astrolabe"
  | "symbolic_tlemcen_amber_qandil"
  | "share_nizwa_halwa_brother"
  | "hoist_marrakech_qandil_hoist"
  | "symbolic_merv_brass_armillary"
  | "symbolic_marrakech_koutoubia_qandil"
  | "share_muscat_kahwa_sofra_brother"
  | "hoist_tabriz_cobalt_qandil_hoist"
  | "symbolic_merv_sanjar_armillary"
  | "symbolic_tabriz_cobalt_qandil"
  | "share_chinguetti_tea_brother"
  | "hoist_yazd_qandil_hoist"
  | "symbolic_merv_wisdom_balance"
  | "symbolic_yazd_turquoise_qandil"
  | "share_harar_qishr_brother"
  | "hoist_multan_qandil_hoist"
  | "symbolic_mardin_water_clock"
  | "symbolic_multan_cobalt_qandil"
  | "share_tarim_sidr_brother"
  | "hoist_seville_qandil_hoist"
  | "symbolic_khiva_majolica_sundial"
  | "symbolic_seville_bronze_qandil"
  | "share_zabid_qahwa_brother"
  | "hoist_zanzibar_qandil_hoist"
  | "symbolic_rayy_mural_sextant"
  | "symbolic_zanzibar_coral_qandil"
  | "share_lamu_kahawa_brother"
  | "hoist_sivas_qandil_hoist"
  | "symbolic_sivas_seljuk_sundial"
  | "symbolic_sivas_turquoise_qandil"
  | "share_kilwa_qahwa_brother"
  | "hoist_kilwa_qandil_hoist"
  | "symbolic_samarra_malwiya_dial"
  | "symbolic_kilwa_coral_qandil"
  | "share_mostar_sofra_brother"
  | "hoist_tunis_zaytuna_qandil"
  | "symbolic_qazvin_meridian_ring"
  | "symbolic_tunis_zaytuna_qandil"
  | "share_kano_ginger_brother"
  | "hoist_meknes_qandil_hoist"
  | "symbolic_balkh_lapis_astrolabe"
  | "symbolic_meknes_emerald_qandil"
  | "share_shibam_qishr_brother"
  | "hoist_nablus_qandil_hoist"
  | "symbolic_divrigi_sandstone_sundial"
  | "symbolic_nablus_olive_qandil"
  | "share_sohar_halwa_brother"
  | "hoist_tetouan_qandil_hoist"
  | "symbolic_ghazni_marble_astrolabe"
  | "symbolic_tetouan_turquoise_qandil"
  | "share_prizren_halva_brother"
  | "hoist_sfax_qandil_hoist"
  | "symbolic_erzurum_basalt_quadrant"
  | "symbolic_sfax_aghlabid_qandil"
  | "share_srinagar_kahwa_brother"
  | "hoist_sheki_shebeke_qandil"
  | "symbolic_bidar_bidri_astrolabe"
  | "symbolic_sheki_shebeke_qandil"
  | "share_berat_kahwa_brother"
  | "hoist_thatta_kashi_qandil"
  | "symbolic_diyarbakir_basalt_sundial"
  | "symbolic_thatta_kashi_qandil"
  | "share_travnik_kahwa_brother"
  | "hoist_bijapur_dome_qandil"
  | "symbolic_kayseri_tufa_astrolabe"
  | "symbolic_bijapur_dome_qandil"
  | "share_kazan_tea_brother"
  | "hoist_golconda_deccan_qandil"
  | "symbolic_turkistan_timurid_astrolabe"
  | "symbolic_golconda_deccan_qandil"
  | "share_gaziantep_kahwa_brother"
  | "hoist_taza_bronze_qandil"
  | "symbolic_nakhchivan_turquoise_astrolabe"
  | "symbolic_taza_bronze_qandil";

export const SYMBOLIC_REAL_ACTIONS: RealActionId[] = [
  "symbolic_storm_to_sunlight",
  "symbolic_open_book_revelation",
  "symbolic_unlock_sanctuary_gate",
  "symbolic_chains_shatter",
  "symbolic_scale_mizan",
  "symbolic_seed_to_olive_tree",
  "symbolic_shield_and_dhikr",
  "symbolic_hourglass_and_dawn",
  "symbolic_mushaf_light",
  "symbolic_rain_revival",
  "symbolic_fortress_shield",
  "symbolic_fountain_mercy",
  "symbolic_lantern_constellation",
  "symbolic_well_living_water",
  "symbolic_mihrab_dawn_bloom",
  "symbolic_olive_oil_lamp_ignite",
  "symbolic_amanah_cedar_chest",
  "symbolic_stone_trough_spring",
  "symbolic_mihrab_lantern_ascend",
  "symbolic_crescent_minaret_rise",
  "symbolic_qandil_dome_light",
  "symbolic_zamzam_well_overflow",
  "symbolic_mabkhara_oud_plume",
  "symbolic_octagonal_fountain_bloom",
  "symbolic_honey_healing_stream",
  "symbolic_qibla_sundial_alignment",
  "symbolic_rahle_mushaf_bloom",
  "symbolic_well_bucket_rising",
  "symbolic_astrolabe_celestial_rings",
  "symbolic_mihrab_niche_qandil",
  "symbolic_mihrab_celestial_astrolabe",
  "symbolic_saff_lantern_arcade",
  "symbolic_astrolabe_celestial_align",
  "symbolic_olive_sapling_barakah",
  "symbolic_arch_saff_lantern_row",
  "symbolic_copper_ibrik_mercy_stream",
  "symbolic_arch_dividers_blueprint",
  "symbolic_qibla_compass_meridian",
  "symbolic_shadirvan_water_barakah",
  "symbolic_minaret_fajr_beacon",
  "symbolic_zamzam_copper_fountain_stream",
  "symbolic_mihrab_crescent_qandil_constellation",
  "symbolic_clepsydra_golden_drops",
  "symbolic_iftar_crescent_lantern",
  "symbolic_mashrabiya_sunbeam_lattice",
  "symbolic_kufic_scroll_illumination",
  "symbolic_qibla_sundial_meridian",
  "symbolic_garden_water_aqueduct",
  "symbolic_oasis_aqueduct_bloom",
  "symbolic_muqarnas_starlight_vault",
  "symbolic_muqarnas_gold_dome",
  "symbolic_ibrik_spring_basin",
  "symbolic_zellige_star_vault",
  "symbolic_zamzam_marble_fountain",
  "symbolic_zellige_star_bloom",
  "symbolic_silver_ewer_purification",
  "symbolic_astrolabe_meridian_rose",
  "symbolic_pomegranate_courtyard_bloom",
  "symbolic_ceramic_qandil_constellation",
  "symbolic_citrus_courtyard_fountain",
  "symbolic_brass_chandelier_constellation",
  "symbolic_sadaqah_grain_abundance",
  "symbolic_kufic_vellum_scroll",
  "symbolic_sabil_marble_arch_spring",
  "symbolic_cypress_courtyard_dawn",
  "symbolic_brass_dallah_barakah_hearth",
  "symbolic_olive_bough_sunrise_canopy",
  "symbolic_brass_mabkhara_fragrant_mist",
  "symbolic_mizan_balance_sanctuary",
  "symbolic_orange_blossom_fountain",
  "symbolic_waqf_illuminated_lectern",
  "symbolic_andalus_myrtle_fountain",
  "symbolic_amber_mihrab_qandil_bloom",
  "symbolic_marble_sahn_rain_ripples",
  "symbolic_thuluth_easel_sanctuary",
  "symbolic_silver_sundial_meridian",
  "symbolic_damascus_fanous_archway",
  "symbolic_travertine_sundial_meridian",
  "symbolic_oasis_well_starlight",
  "symbolic_saffron_brazier_embers",
  "symbolic_cedar_sand_clepsydra",
  "symbolic_turquoise_mosaic_fanous",
  "symbolic_emerald_qandil_sanctuary",
  "symbolic_wudu_fountain_stream",
  "symbolic_shamsa_lectern_illumination",
  "symbolic_brass_astrolabe_zenith",
  "symbolic_brass_meridian_orrery",
  "symbolic_sapphire_mihrab_qandil",
  "symbolic_emerald_armillary_zenith",
  "symbolic_jade_mishkat_courtyard_glow",
  "symbolic_samarkand_lapis_star_gilding",
  "symbolic_walnut_armillary_meridian",
  "symbolic_brass_qibla_armillary",
  "symbolic_emerald_courtyard_fanous",
  "symbolic_cordoba_brass_sundial",
  "symbolic_cordoba_crescent_qandil",
  "symbolic_bukhara_turquoise_dome_glow",
  "symbolic_cordoba_amber_arch_radiance",
  "symbolic_cordoba_alabaster_archway",
  "symbolic_baghdad_astrolabe_meridian",
  "symbolic_fez_water_astrolabe",
  "symbolic_qarawiyyin_bronze_fanous",
  "symbolic_alhambra_muqarnas_arch",
  "symbolic_granada_brass_quadrant",
  "symbolic_fez_cedar_octagram_arch",
  "symbolic_qayrawan_meridian_sphere",
  "symbolic_granada_celestial_globe",
  "symbolic_alhambra_cobalt_qandil",
  "symbolic_samarkand_meridian_sextant",
  "symbolic_sultan_hassan_amber_qandil",
  "symbolic_qayrawan_teak_minbar_arch",
  "symbolic_samarkand_brass_sextant",
  "symbolic_qayrawan_equatorial_ring",
  "symbolic_qayrawan_amber_qandil",
  "symbolic_konya_turquoise_star_arch",
  "symbolic_baghdad_brass_armillary",
  "symbolic_nishapur_brass_torquetum",
  "symbolic_iznik_enamelled_qandil",
  "symbolic_damascus_equatorial_sundial",
  "symbolic_cordoba_mezquita_chandelier",
  "symbolic_maragheh_mural_quadrant",
  "symbolic_alquds_olive_qandil",
  "symbolic_toledo_brass_astrolabe",
  "symbolic_tlemcen_bronze_qandil",
  "symbolic_palermo_brass_astrolabe",
  "symbolic_edirne_tulip_qandil",
  "symbolic_fustat_brass_astrolabe",
  "symbolic_tlemcen_amber_qandil",
  "symbolic_merv_brass_armillary",
  "symbolic_marrakech_koutoubia_qandil",
  "symbolic_merv_sanjar_armillary",
  "symbolic_tabriz_cobalt_qandil",
  "symbolic_merv_wisdom_balance",
  "symbolic_yazd_turquoise_qandil",
  "symbolic_mardin_water_clock",
  "symbolic_multan_cobalt_qandil",
  "symbolic_khiva_majolica_sundial",
  "symbolic_seville_bronze_qandil",
  "symbolic_rayy_mural_sextant",
  "symbolic_zanzibar_coral_qandil",
  "symbolic_sivas_seljuk_sundial",
  "symbolic_sivas_turquoise_qandil",
  "symbolic_samarra_malwiya_dial",
  "symbolic_kilwa_coral_qandil",
  "symbolic_qazvin_meridian_ring",
  "symbolic_tunis_zaytuna_qandil",
  "symbolic_balkh_lapis_astrolabe",
  "symbolic_meknes_emerald_qandil",
  "symbolic_divrigi_sandstone_sundial",
  "symbolic_nablus_olive_qandil",
  "symbolic_ghazni_marble_astrolabe",
  "symbolic_tetouan_turquoise_qandil",
  "symbolic_erzurum_basalt_quadrant",
  "symbolic_sfax_aghlabid_qandil",
  "symbolic_bidar_bidri_astrolabe",
  "symbolic_sheki_shebeke_qandil",
  "symbolic_diyarbakir_basalt_sundial",
  "symbolic_thatta_kashi_qandil",
  "symbolic_kayseri_tufa_astrolabe",
  "symbolic_bijapur_dome_qandil",
  "symbolic_turkistan_timurid_astrolabe",
  "symbolic_golconda_deccan_qandil",
  "symbolic_nakhchivan_turquoise_astrolabe",
  "symbolic_taza_bronze_qandil",
];

export const HUMAN_REAL_ACTIONS: RealActionId[] = [
  "walk_to_light",
  "pray_salah_sujood",
  "raise_hands_dua",
  "give_sadaqah",
  "read_open_quran",
  "perform_wudu_wash",
  "carry_burden_to_relief",
  "break_sin_chains",
  "shield_deflect_trials",
  "unlock_open_door",
  "choose_straight_path",
  "climb_ascending_steps",
  "plant_seed_grow_tree",
  "calm_anger_breathe",
  "reconcile_two_brothers",
  "two_people_advising",
  "carry_lantern_darkness",
  "wake_fajr_dawn",
  "guard_tongue_silence",
  "weigh_deeds_scale",
  "purify_heart_clarity",
  "honor_parents_care",
  "race_time_hourglass",
  "close_door_fitnah",
  "secret_sadaqah_night",
  "tadabbur_starry_sky",
  "steady_heart_storm",
  "knock_mercy_gate",
  "share_water_charity",
  "bow_shukr_gratitude",
  "share_brother_burden",
  "light_fajr_lantern_path",
  "shelter_tender_sapling",
  "clear_straight_waymarker",
  "remove_harm_from_path",
  "open_chest_of_ilm",
  "tend_mosque_courtyard_lamp",
  "comfort_grieving_brother",
  "tie_camel_tawakkul_peg",
  "guard_iman_lantern_wind",
  "fold_prayer_mat_gratitude",
  "kindle_tiered_fanous_steps",
  "serve_hospitality_dates",
  "steady_mountain_staff_ascent",
  "place_mushaf_on_rahle_scene",
  "pass_lantern_to_brother",
  "offer_hospitality_rosewater",
  "hoist_crescent_beacon_staff",
  "unroll_saff_prayer_runner",
  "pour_hospitality_rosewater_bowl",
  "tend_jasmine_courtyard_ewer",
  "balance_honest_mizan_beam",
  "spread_courtyard_saff_runner",
  "hoist_courtyard_cistern_bucket",
  "polish_mihrab_brass_lamp",
  "lower_courtyard_pool_lantern",
  "carve_mihrab_cedar_panel",
  "present_sadaqah_gift_parcel",
  "pour_zamzam_copper_goblet_scene",
  "align_qibla_pedestal_compass",
  "serve_imaret_charity_broth",
  "carve_sanctuary_cedar_star",
  "pour_sanctuary_oil_cruet",
  "hang_traveler_sabil_skin",
  "polish_sanctuary_candelabra",
  "offer_iftar_dates_brother",
  "share_charity_bowl_brother",
  "kindle_sanctuary_beacon_torch",
  "share_hospitality_lentil_brother",
  "hang_sanctuary_star_qandil",
  "share_dates_milk_brother",
  "kindle_mihrab_three_lamp",
  "calibrate_brass_astrolabe_sky",
  "share_charity_bread_brother",
  "share_hospitality_honey_milk_brother",
  "kindle_courtyard_olive_brazier",
  "share_hospitality_fig_platter_brother",
  "carve_sandstone_rosette_niche",
  "lower_sanctuary_chandelier_chain",
  "share_honey_milk_goblet_brother",
  "share_hospitality_tea_brother",
  "tend_courtyard_olive_qandil",
  "share_cardamom_qahwa_brother",
  "hoist_sanctuary_lantern_winch",
  "share_mint_tea_brother",
  "kindle_sanctuary_mabkhara_brazier",
  "share_pomegranate_goblet_brother",
  "inlay_mother_of_pearl_rahle_craft",
  "share_mint_tea_pistachio_brother",
  "kindle_andalus_bronze_fanous_night",
  "share_barley_broth_brother",
  "open_inlaid_qibla_compass_pedestal",
  "share_warm_kaak_samovar_brother",
  "hang_turquoise_mosaic_qandil_dusk",
  "share_chamomile_tea_brother",
  "gild_mushaf_scriptorium_desk",
  "share_spearmint_tea_brother",
  "gild_kufic_folio_desk",
  "share_hibiscus_carafe_brother",
  "kindle_turquoise_fanous_pedestal",
  "share_cardamom_elixir_brother",
  "carve_cedar_mihrab_easel",
  "share_almond_sharbat_dates_brother",
  "suspend_amber_mishkat_courtyard",
  "share_pistachio_qatayef_brother",
  "kindle_sapphire_qandil_pedestal",
  "share_fig_maamoul_brother",
  "kindle_jade_mishkat_arch",
  "share_saffron_honey_figs_brother",
  "hoist_qayrawan_lantern_courtyard",
  "share_saffron_dates_brother",
  "raise_emerald_fanous_post",
  "share_pistachio_halwa_brother",
  "hoist_cordoba_qandil_crane",
  "share_honey_halwa_brother",
  "hoist_damascus_amber_qandil_scene",
  "share_cordoba_halwa_brother",
  "raise_alabaster_mihrab_lantern_act",
  "share_almond_briouat_brother",
  "hoist_qarawiyyin_fanous_hoist",
  "share_maqrud_sofra_brother",
  "hoist_alhambra_qandil_act",
  "share_fez_sfouf_brother",
  "hoist_fez_emerald_qandil_act",
  "share_maqrud_pastry_brother",
  "hoist_alhambra_qandil_hoist",
  "share_samarkand_apricot_brother",
  "hoist_sultan_hassan_qandil_hoist",
  "share_baklava_sofra_brother",
  "share_damascus_maamoul_brother",
  "hoist_qayrawan_qandil_pulley",
  "hoist_qayrawan_chandelier_act",
  "share_damascus_fig_maamoul_brother",
  "hoist_iznik_qandil_sanctuary_act",
  "share_medina_ajwa_sofra_brother",
  "hoist_medina_qandil_winch_act",
  "share_damascus_pistachio_brother",
  "hoist_cordoba_mezquita_chandelier_hoist",
  "share_alquds_kaak_brother",
  "hoist_alquds_olive_qandil_hoist",
  "share_sanaa_sidr_sofra_brother",
  "hoist_tlemcen_bronze_qandil_hoist",
  "share_edirne_halva_brother",
  "hoist_edirne_tulip_qandil_hoist",
  "share_tlemcen_almond_brother",
  "hoist_tlemcen_qandil_hoist",
  "share_nizwa_halwa_brother",
  "hoist_marrakech_qandil_hoist",
  "share_muscat_kahwa_sofra_brother",
  "hoist_tabriz_cobalt_qandil_hoist",
  "share_chinguetti_tea_brother",
  "hoist_yazd_qandil_hoist",
  "share_harar_qishr_brother",
  "hoist_multan_qandil_hoist",
  "share_tarim_sidr_brother",
  "hoist_seville_qandil_hoist",
  "share_zabid_qahwa_brother",
  "hoist_zanzibar_qandil_hoist",
  "share_lamu_kahawa_brother",
  "hoist_sivas_qandil_hoist",
  "share_kilwa_qahwa_brother",
  "hoist_kilwa_qandil_hoist",
  "share_mostar_sofra_brother",
  "hoist_tunis_zaytuna_qandil",
  "share_kano_ginger_brother",
  "hoist_meknes_qandil_hoist",
  "share_shibam_qishr_brother",
  "hoist_nablus_qandil_hoist",
  "share_sohar_halwa_brother",
  "hoist_tetouan_qandil_hoist",
  "share_prizren_halva_brother",
  "hoist_sfax_qandil_hoist",
  "share_srinagar_kahwa_brother",
  "hoist_sheki_shebeke_qandil",
  "share_berat_kahwa_brother",
  "hoist_thatta_kashi_qandil",
  "share_travnik_kahwa_brother",
  "hoist_bijapur_dome_qandil",
  "share_kazan_tea_brother",
  "hoist_golconda_deccan_qandil",
  "share_gaziantep_kahwa_brother",
  "hoist_taza_bronze_qandil",
];

export const ALL_REAL_ACTIONS: RealActionId[] = [...HUMAN_REAL_ACTIONS, ...SYMBOLIC_REAL_ACTIONS];

export const REAL_ACTION_DESCRIPTIONS_BG: Record<RealActionId, string> = {
  walk_to_light: "Начало: вярващият крачи напред по пътя -> Край: достига сияйната арка на напътствието",
  pray_salah_sujood: "Начало: застава смирено в намаз и прави руку -> Край: спуска се плавно в суджуд със сакина",
  raise_hands_dua: "Начало: спира смирено и вдига двете си ръце -> Край: светлинни потоци на дуа се издигат към небето",
  give_sadaqah: "Начало: приближава се с дарение в ръка -> Край: подава садака от ръка на ръка и бараката расте",
  read_open_quran: "Начало: седи пред рахлето и отваря Корана -> Край: страниците се разлистват и озаряват с лъчи",
  perform_wudu_wash: "Начало: навежда се към чистата вода за абдест -> Край: измива ръцете си и тъмният прах изчезва",
  carry_burden_to_relief: "Начало: върви прегърбен под тежък товар -> Край: уповава се на Аллах, товарът се разпада и се изправя",
  break_sin_chains: "Начало: ръцете са оковани в тежки вериги -> Край: разкъсва оковите със златен блясък и крачи свободен",
  shield_deflect_trials: "Начало: застава твърдо и вдига златен щит -> Край: тъмните стрели се разбиват в щита на търпението",
  unlock_open_door: "Начало: завърта златния ключ в затворената порта -> Край: бута вратите широко и влиза в светлината",
  choose_straight_path: "Начало: спира на кръстопът и оглежда двата пътя -> Край: отхвърля заблудата и поема по правия път",
  climb_ascending_steps: "Начало: стъпва решително на първото стъпало -> Край: изкачва всяко осветено стъпало до върха",
  plant_seed_grow_tree: "Начало: коленичи и засажда сияйно семе в земята -> Край: от семето израства високо плодно маслиново дърво",
  calm_anger_breathe: "Начало: напрегнат сред искри на гняв -> Край: поема дълбоко въздух, сяда спокойно и гневът угасва",
  reconcile_two_brothers: "Начало: двама братя стоят обърнати с гръб -> Край: обръщат се, приближават се и си подават ръка",
  two_people_advising: "Начало: двама души разговарят и се съветват -> Край: добрите думи озаряват сърцето на слушателя",
  carry_lantern_darkness: "Начало: навлиза в мрака с месингов фенер -> Край: люлеещият се фенер разпръсква тъмнината по пътя",
  wake_fajr_dawn: "Начало: изправя се в тихата звездна нощ -> Край: вдига светлина докато изгрява златната зора на Фаджр",
  guard_tongue_silence: "Начало: остри думи се опитват да излязат -> Край: вдига ръка за сдържаност и изрича чист зикр",
  weigh_deeds_scale: "Начало: поставя добро дело на везната Мизан -> Край: златната везна на Ахира натежава решително",
  purify_heart_clarity: "Начало: поставя ръце на сърцето сред тъмни петна -> Край: тъмнината се разсейва и изгрява чисто сияние",
  honor_parents_care: "Начало: приближава се с уважение и грижа -> Край: подава помощ на възрастния под лъчи на милост",
  race_time_hourglass: "Начало: пясъкът на времето тече в часовника -> Край: вярващият ускорява крачка към светлината навреме",
  symbolic_storm_to_sunlight: "Начало: буреносни облаци и дъжд покриват небето -> Край: облаците се разтварят и бликва чист извор под слънчеви лъчи",
  symbolic_open_book_revelation: "Начало: свещената книга стои на рахлето -> Край: страниците се разтварят плавно с възходящи лъчи светлина",
  symbolic_unlock_sanctuary_gate: "Начало: златен ключ влиза в затворената ислямска порта -> Край: вратите се отварят широко и заливат двора със светлина",
  symbolic_chains_shatter: "Начало: опънати железни вериги трептят -> Край: веригите се пръскат на златни искри на освобождение",
  symbolic_scale_mizan: "Начало: везната на делата се колебае -> Край: златните добри дела натежават с истинска физика",
  symbolic_seed_to_olive_tree: "Начало: сияйно семе пада в земята -> Край: израства величествено маслиново дърво с плодове на барака",
  symbolic_shield_and_dhikr: "Начало: тъмни стрели летят към златния щит -> Край: разбиват се в искри докато вълни на сакина се разливат",
  symbolic_hourglass_and_dawn: "Начало: златният пясък изтича в пясъчния часовник -> Край: хоризонтът се озарява от изгряващата светлина",
  close_door_fitnah: "Начало: тъмни искри на фитна напират отвън -> Край: вярващият затваря решително вратата и запазва чистотата си",
  secret_sadaqah_night: "Начало: вярващият пристъпва тихо в нощта със скрит дар -> Край: оставя тайната садака и изгрява тиха барака",
  tadabbur_starry_sky: "Начало: застава в тишината под звездното небе -> Край: размишлява (тадаббур) над знаменията на Твореца",
  steady_heart_storm: "Начало: силен вятър на изпитания вее насреща -> Край: стои непоколебимо със сияйно сърце в сакина",
  knock_mercy_gate: "Начало: вярващият пристъпва към резбованата порта на милостта -> Край: почуква с дуа и вратата се залива със златна светлина",
  symbolic_mushaf_light: "Начало: свещеният Мусхаф стои върху резбовано рахле -> Край: златни стълбове от Нур се издигат към небето",
  symbolic_rain_revival: "Начало: благодатен дъжд се спуска над сухата земя -> Край: земята оживява със зелени стръкове и вълни милост",
  symbolic_fortress_shield: "Начало: осмоъгълен ислямски бастион сияе в центъра -> Край: отблъсква всяка тъмна стрела със златна светлина",
  symbolic_fountain_mercy: "Начало: мраморният шадраван на милостта стои в тишина -> Край: кристални дъги чиста вода бликват в концентрични вълни на благодат",
  share_water_charity: "Начало: вярващият пристъпва с медна стомна към жадния пътник -> Край: налива чиста вода и бликва барака на милостта",
  bow_shukr_gratitude: "Начало: поставя ръце на сърцето в благодарност (шукр) -> Край: спуска се смирено под изгряващи лъчи светлина",
  symbolic_lantern_constellation: "Начало: тъмна каменна колонада под звездната нощ -> Край: месинговите фенери пламват един след друг в сияйна редица",
  symbolic_well_living_water: "Начало: древен пустинен кладенец в тишина -> Край: ведрото издига кристална вода и земята разцъфтява",
  share_brother_burden: "Начало: братът е приведен под тежко изпитание -> Край: втори брат пристъпва, споделя тежестта и двамата се изправят в златна светлина",
  light_fajr_lantern_path: "Начало: вярващият застава пред угасналия дворен фенер -> Край: запалва месинговия фенер и лъч зора осветява целия път",
  symbolic_mihrab_dawn_bloom: "Начало: резбованият каменен михраб стои в предутринен покой -> Край: златни лъчи на зората разцъфват през арката в сияйна мраморна светлина",
  shelter_tender_sapling: "Начало: коленичи до огъната от вятъра маслинова фиданка -> Край: укрепва я с две ръце и тя израства в сияйна корона",
  clear_straight_waymarker: "Начало: навежда се към затрупан от пясък пътепоказател -> Край: разчиства пясъка и правият път засиява напред",
  symbolic_olive_oil_lamp_ignite: "Начало: глинена стомна налива златно маслиново масло -> Край: кандилът пламва и изпълва арката с топла светлина",
  symbolic_amanah_cedar_chest: "Начало: кедров сандък на аманета стои отворен -> Край: капакът се затваря и златната ключалка засиява в честност",
  remove_harm_from_path: "Начало: вярващият вижда препятствие насред пътя -> Край: премахва го с грижа и пътят на имана засиява чист",
  open_chest_of_ilm: "Начало: коленичи пред кедровия сандък на знанието -> Край: отваря капака и издига озарената книга на илма",
  symbolic_stone_trough_spring: "Начало: чист планински чучур потича в каменното корито -> Край: водата се разлива в благодатни концентрични вълни",
  symbolic_mihrab_lantern_ascend: "Начало: месингов фенер стои под каменния михраб -> Край: издига се плавно и залива арката с топло златно сияние",
  tend_mosque_courtyard_lamp: "Начало: вярващият пристъпва към високия дворен светилник -> Край: подрязва фитила, запалва топъл пламък и дворът засиява в злато",
  comfort_grieving_brother: "Начало: скърбящият брат стои приведен в тиха болка -> Край: брат полага утешаваща ръка на рамото му и двамата се озаряват в сакина",
  symbolic_crescent_minaret_rise: "Начало: утринна мъгла обгръща силуета на минаретата -> Край: златният полумесец и двойните минарета изгряват в лъчи на Фаджр",
  tie_camel_tawakkul_peg: "Начало: коленичи решително в пустинята -> Край: забива здраво кедровия кол (тавакуул) и се изправя спокоен",
  guard_iman_lantern_wind: "Начало: вечерен вихър духа срещу фенера -> Край: закриля пламъка с длан и светлината на имана засиява непоклатима",
  symbolic_qandil_dome_light: "Начало: месингов кандил виси в тишината под купола -> Край: запалва се и разлива пет златни лъча под ислямската арка",
  symbolic_zamzam_well_overflow: "Начало: издълбан каменен кладенец в оазиса -> Край: бликва жива тюркоазено-златна вода и издига сияйни капки барака",
  fold_prayer_mat_gratitude: "Начало: прикляква смирено след намаз -> Край: сгъва килимчето с благодарност (шукр) и го притиска към сърцето в мека светлина",
  kindle_tiered_fanous_steps: "Начало: пристъпва към трите мраморни стъпала -> Край: запалва поред три месингови фенера и стълбището засиява в злато",
  symbolic_mabkhara_oud_plume: "Начало: резбована месингова мабхара стои в тишина -> Край: жарта на уда пламва и благоуханни златни струи се издигат под арката",
  symbolic_octagonal_fountain_bloom: "Начало: осмоъгълен андалуски мраморен шадраван -> Край: кристални тюркоазени дъги вода бликват в концентрични вълни на благодат",
  serve_hospitality_dates: "Начало: вярващият пристъпва с месингов поднос медински фурми -> Край: поднася го топло в гостоприемство по Сунна и домът засиява",
  steady_mountain_staff_ascent: "Начало: планински вихър вее по стръмната пътека -> Край: забива маслиновия жезъл твърдо и посреща златната светлина на върха",
  symbolic_honey_healing_stream: "Начало: глинен съд се накланя над резбована дървена купа -> Край: златна струя лечебен мед (шифа) се лее в сияйни концентрични вълни",
  symbolic_qibla_sundial_alignment: "Начало: издълбан каменен слънчев часовник в двора -> Край: сянката на месинговия гномон се подравнява точно към сияйната Кибла",
  place_mushaf_on_rahle_scene: "Начало: вярващият носи Мусхафа с почит -> Край: поставя го и го разтваря на кедровия рахле, а златни лъчи се издигат нагоре",
  pass_lantern_to_brother: "Начало: брат пристъпва в тъмнината със светещ фенер -> Край: подава го от ръка на ръка на своя брат и двамата озаряват пътя",
  symbolic_rahle_mushaf_bloom: "Начало: резбованият кедров рахле стои в тишина -> Край: Мусхафът се разтваря и златни лъчи знание разцъфват в михраба",
  symbolic_well_bucket_rising: "Начало: древен каменен кладенец в двора -> Край: ведрото с чиста вода се издига и разпръсква живителни тюркоазени вълни",
  offer_hospitality_rosewater: "Начало: вярващият се покланя гостоприемно със сребърен кумкум -> Край: налива чиста розова вода и нежно сияние на милост обгръща срещата",
  hoist_crescent_beacon_staff: "Начало: вярващият хваща месинговия жезъл с полумесец -> Край: издига светилника високо и златни лъчи озаряват нощния двор",
  symbolic_astrolabe_celestial_rings: "Начало: месингови концентрични пръстени на астролабия -> Край: орбитите се завъртат плавно около златната звезда на напътствието",
  symbolic_mihrab_niche_qandil: "Начало: резбована каменна михрабна ниша в тишина -> Край: окаченият месингов кандил пламва и разлива топла светлина по мрамора",
  unroll_saff_prayer_runner: "Начало: вярващият прикляква пред джамийския ред -> Край: разгъва смарагдовия сафф килим и златни линии за намаз засияват",
  pour_hospitality_rosewater_bowl: "Начало: държи меден ибрик с розова вода -> Край: налива благоуханна струя в мраморния съд сред перлени вълни на гостоприемство",
  symbolic_mihrab_celestial_astrolabe: "Начало: месингов ислямски астролаб виси под михраба -> Край: пръстените му се завъртат в хармония и излъчват златни звездни лъчи",
  symbolic_saff_lantern_arcade: "Начало: поредица каменни арки в предразсъмване -> Край: месинговите кандили по аркадата се запалват едно след друго към зората",
  tend_jasmine_courtyard_ewer: "Начало: навежда се с меден ибрик над дворцовия жасмин -> Край: полива с кристална струя и благоуханни бели цветове разцъфват в светлина",
  balance_honest_mizan_beam: "Начало: вдига резбованите месингови везни -> Край: поставя честната тежест и кобилицата се уравновесява в златно сияние на справедливост",
  symbolic_astrolabe_celestial_align: "Начало: гравиран месингов астролаб в нощния покой -> Край: небесните кръгове се завъртат в точна хармония и излъчват златна звездна насока",
  symbolic_olive_sapling_barakah: "Начало: млада маслинова фиданка в каменна тераса -> Край: издига се нагоре и разтваря смарагдово-златни листа под лъчите на зората",
  spread_courtyard_saff_runner: "Начало: вярващият коленичи в двора на джамията -> Край: разстила смарагдово-златен саф килим за общия намаз",
  hoist_courtyard_cistern_bucket: "Начало: вярващият хваща въжето на каменната цистерна -> Край: изтегля медно ведро с чиста дъждовна вода и искрящи капки",
  symbolic_arch_saff_lantern_row: "Начало: редица арки над празен килим за намаз -> Край: месинговите фенери пламват поред и озаряват сафа в златно сияние",
  symbolic_copper_ibrik_mercy_stream: "Начало: кован меден ибрик в тишина -> Край: накланя се плавно и кристална струя чиста вода разлива концентрични вълни на милост",
  polish_mihrab_brass_lamp: "Начало: вярващият нежно полира месинговия михрабен кандил -> Край: лампата засиява с шест златни лъча из цялата джамия",
  lower_courtyard_pool_lantern: "Начало: коленичи до осмоъгълния мраморен басейн в двора -> Край: спуска светещ керамичен фенер и златни водни кръгове се разливат в покой",
  symbolic_arch_dividers_blueprint: "Начало: месингов строителен пергел над тъмна каменна плоча -> Край: очертава сияйна ислямска арка и осмолъчна звезда от златен светлинен чертеж",
  symbolic_qibla_compass_meridian: "Начало: месингов джобен компас за Кибла в нощна тишина -> Край: стрелката се уравновесява точно към Кибла и издига златен лъч насока",
  carve_mihrab_cedar_panel: "Начало: майсторът се навежда над кедровото пано с длето -> Край: резбова осмолъчна звезда на ихсан и златен прах озарява работилницата",
  present_sadaqah_gift_parcel: "Начало: прикляква да завърже ленения вързоп за сирак -> Край: издига дара напред със златна лента и топло сияние на милосърдие",
  symbolic_shadirvan_water_barakah: "Начало: осмоъгълен мраморен шадраван стои в зората -> Край: кристални водни дъги и концентрични тюркоазено-златни вълни изпълват двора",
  symbolic_minaret_fajr_beacon: "Начало: силует на ислямско минаре в предутринния мрак -> Край: златният полумесец пламва и лъчи на Фаджр разсейват нощните облаци",
  pour_zamzam_copper_goblet_scene: "Начало: вярващият накланя меден ибрик със Земзем -> Край: кристална струя изпълва месинговия бокал в благодатни искри",
  align_qibla_pedestal_compass: "Начало: пристъпва към мраморния пиедестал -> Край: подравнява месинговия компас към Кибла и изгрява златен меридианен лъч",
  symbolic_zamzam_copper_fountain_stream: "Начало: кован меден съд над осмоъгълен мраморен шадраван -> Край: жива струя Земзем разлива концентрични кристално-златни вълни",
  symbolic_mihrab_crescent_qandil_constellation: "Начало: пет окачени месингови кандила под арката на михраба -> Край: пламват симетрично от центъра навън в топло сияние",
  serve_imaret_charity_broth: "Начало: навежда се с месингов черпак над топлия меден казан на имарета -> Край: налива благодатна супа в глинената паница сред мека пара на милосърдие",
  carve_sanctuary_cedar_star: "Начало: поставя длетото върху кедровото пано -> Край: извайва осмолъчна геометрична звезда, която засиява в златна светлина",
  symbolic_clepsydra_golden_drops: "Начало: месингов воден часовник клепсидра в тих двор -> Край: кристални капки падат ритмично и златният циферблат озарява водната повърхност",
  symbolic_iftar_crescent_lantern: "Начало: каменна арка над месингов ифтарски поднос в здрача -> Край: фенерът пламва топло и златният полумесец изгрява в спокойното небе",
  pour_sanctuary_oil_cruet: "Начало: вярващият издига медната кана с чисто маслиново масло -> Край: златна струя изпълва кандила и озарява михраба с топло сияние",
  hang_traveler_sabil_skin: "Начало: вярващият повдига прохладния кожен мях (сабил) -> Край: окачва го на кедровата стойка за жадни пътници сред кристални вълни милост",
  symbolic_mashrabiya_sunbeam_lattice: "Начало: резбована кедрова машрабия стои в тих полумрак -> Край: златни слънчеви лъчи пронизват решетката в жива геометрична светлина",
  symbolic_kufic_scroll_illumination: "Начало: свит пергамент между месингови дръжки в тишина -> Край: разгръща се плавно и златна куфическа светлина озарява пространството",
  polish_sanctuary_candelabra: "Начало: вярващият приближава месинговия михрабен свещник -> Край: полира чашата и топъл златен пламък озарява джамията",
  offer_iftar_dates_brother: "Начало: двама братя се срещат при ифтар -> Край: месингов поднос с фурми преминава от ръка на ръка със златно сияние на гостоприемство",
  symbolic_qibla_sundial_meridian: "Начало: каменен и месингов слънчев часовник в тишина -> Край: сянката се уравновесява и златен меридиан на Кибла се издига към небето",
  symbolic_garden_water_aqueduct: "Начало: мраморен андалуски канал сред маслинови клони -> Край: кристална вода потича с блестящи каустични вълни на барака",
  share_charity_bowl_brother: "Начало: вярващият носи топла керамична купа милостиня -> Край: споделя гостоприемството с брат си сред златна светлина на барака",
  kindle_sanctuary_beacon_torch: "Начало: вярващият застава пред месинговия дворен факел -> Край: запалва висок топъл пламък, който озарява колонадата на джамията",
  symbolic_oasis_aqueduct_bloom: "Начало: сух каменен оазисен канал в тишината на зората -> Край: кристална вода протича и млади маслинови филизи разцъфват в светлина",
  symbolic_muqarnas_starlight_vault: "Начало: геометричен свод мукарнас под звездното небе -> Край: златна осемлъчна светлина озарява арките в хармония и покой",
  share_hospitality_lentil_brother: "Начало: вярващият носи топла медна купа леща -> Край: подава гостоприемно ястието на брат си със сияйна барака",
  hang_sanctuary_star_qandil: "Начало: вярващият повдига ажурен звезден кандил -> Край: окачва го на арката и топли златни лъчи озаряват джамията",
  symbolic_muqarnas_gold_dome: "Начало: геометричен купол мукарнас в тихата зора -> Край: концентрични златни венчелистчета засияват с небесен покой",
  symbolic_ibrik_spring_basin: "Начало: мраморен леген за абдест в тих двор -> Край: кристална изворна струя бликва и рисува сияйни вълни на чистота",
  share_dates_milk_brother: "Начало: вярващият носи сребърен поднос с фурми и топло мляко -> Край: подава гостоприемно на брат си сред сияйна барака",
  kindle_mihrab_three_lamp: "Начало: вярващият застава пред трисвещния михрабен канделабър -> Край: запалва трите златни пламъка и светлината озарява арката",
  symbolic_zellige_star_vault: "Начало: андалуски свод зелидж в тишината на нощта -> Край: осемлъчна изумрудено-златна звезда разцъфва в съвършена хармония",
  symbolic_zamzam_marble_fountain: "Начало: осмоъгълен мраморен шадраван в тих двор -> Край: двойни кристални струи Замзам бликват с вълни на чистота",
  calibrate_brass_astrolabe_sky: "Начало: вярващият вдига гравирания месингов астролаб към нощния свод -> Край: златни небесни дъги се подравняват в размисъл (тадаббур)",
  share_charity_bread_brother: "Начало: двама братя се срещат на прага -> Край: топла плетена кошница с ечемичен хляб (садака) преминава от ръка на ръка със златно сияние",
  symbolic_zellige_star_bloom: "Начало: тюркоазени и златни плочки зелидж се подреждат -> Край: осмолъчна геометрична звезда разцъфтява в спокойна светлина",
  symbolic_silver_ewer_purification: "Начало: сребърен ибрик се накланя над мраморен съд -> Край: кристална струя розова вода разлива сияйни концентрични вълни",
  share_hospitality_honey_milk_brother: "Начало: вярващият носи позлатена чаша топло мляко и мед -> Край: подава я с доброта на брат си сред светла барака",
  kindle_courtyard_olive_brazier: "Начало: вярващият се навежда край ажурен маслинов мангал -> Край: запалва топъл златен пламък, който озарява двора",
  symbolic_astrolabe_meridian_rose: "Начало: гравирана месингова астролабия под звездното небе -> Край: дванадесетлъчна меридианна роза засиява в хармония",
  lower_sanctuary_chandelier_chain: "Начало: вярващият хваща месинговата верига под купола -> Край: многоярусният полилей плавно слиза и озарява залата със златни лъчи",
  share_honey_milk_goblet_brother: "Начало: двама братя се срещат с топла почит -> Край: гравирана сребърна чаша с топло мляко и мед преминава от ръка на ръка",
  symbolic_brass_chandelier_constellation: "Начало: величествен месингов полилей се спуска под свода -> Край: кръг от живи светлини разгръща златни лъчи на спокойствие",
  symbolic_sadaqah_grain_abundance: "Начало: месингова мярка саа изсипва златни зърна -> Край: седем житни класа разцъфтяват със сияние на многократна барака",
  symbolic_pomegranate_courtyard_bloom: "Начало: каменен дворен извор край млада нарова клонка -> Край: кристална вода бликва и алени цветове разцъфват в зората",
  share_hospitality_fig_platter_brother: "Начало: вярващият носи кован месингов поднос със смокини и орехи -> Край: подава го с братска доброта сред топло сияние на барака",
  carve_sandstone_rosette_niche: "Начало: майсторът изправя длето пред пясъчна ниша -> Край: осемлъчна геометрична розетка засиява със златен прашец",
  symbolic_ceramic_qandil_constellation: "Начало: кобалтов керамичен кандил под нощния свод -> Край: топъл кехлибарен пламък озарява звездна дъга в тишина",
  symbolic_citrus_courtyard_fountain: "Начало: осмоъгълен мраморен шадраван край цитрусова градина -> Край: кристална струя напоява разцъфнали бели цветове и плодове",
  share_hospitality_tea_brother: "Начало: вярващият носи гравиран месингов поднос с топъл ароматен чай -> Край: подава го с братска топлота и барака",
  tend_courtyard_olive_qandil: "Начало: вярващият се протяга спокойно към висящия дворен маслинов кандил -> Край: подрязва фитила и златна светлина озарява арката",
  symbolic_kufic_vellum_scroll: "Начало: свитък от позлатен куфически пергамент в тишината -> Край: свитъкът се разгръща и сияйни златни редове озаряват сцената",
  symbolic_sabil_marble_arch_spring: "Начало: резбована мраморна арка на дворен сабил -> Край: кристална изворна струя бликва с концентрични тюркоазени вълни",
  share_cardamom_qahwa_brother: "Начало: вярващият носи гравирана месингова дала и чаша топло кардамоново кафе -> Край: подава гостоприемно на брат си със сияйна барака",
  hoist_sanctuary_lantern_winch: "Начало: вярващият хваща въжето на каменната макара в двора -> Край: издига плавно месинговия фенер и златни лъчи озаряват арката",
  symbolic_cypress_courtyard_dawn: "Начало: каменен съд със строен кипарис в предутринния покой -> Край: златни лъчи на зората и изумрудени капки роса озаряват двора",
  symbolic_brass_dallah_barakah_hearth: "Начало: гравирана месингова дала върху топъл поднос в тишина -> Край: благоуханни златни струи пара и концентрични светлинни вълни изпълват залата",
  share_mint_tea_brother: "Начало: вярващият носи гравиран марокански поднос с ароматен ментов чай -> Край: подава чашата на брат си с гостоприемство и барака",
  kindle_sanctuary_mabkhara_brazier: "Начало: вярващият пристъпва към резбована кедрова поставка с месингова мабхара -> Край: разпалва чисто благовоние и топли ароматни нишки озаряват двора",
  symbolic_olive_bough_sunrise_canopy: "Начало: благословен маслинов клон в предутринната тишина -> Край: златен изгрев обгръща листата и сияйна зора озарява терасата",
  symbolic_brass_mabkhara_fragrant_mist: "Начало: орнаментирана месингова мабхара върху каменен пиедестал -> Край: перлени ароматни струи и златен филигранен ореол изпълват залата",
  share_pomegranate_goblet_brother: "Начало: вярващият носи сребърен поднос с рубинен бокал сок от нар -> Край: подава го гостоприемно на брат си сред сияние на барака",
  inlay_mother_of_pearl_rahle_craft: "Начало: майсторът се навежда над ореховия рахле за Корана -> Край: инкрустира сияйни седефени звезди в съвършен ихсан",
  symbolic_mizan_balance_sanctuary: "Начало: златна везна Мизан под резбована ислямска арка -> Край: двете блюда се уравновесяват в сияйно златно равновесие на справедливостта",
  symbolic_orange_blossom_fountain: "Начало: мраморен дворен шадраван с аромат на портокалов цвят -> Край: сребърна дъга вода бликва с перлени концентрични вълни",
  share_mint_tea_pistachio_brother: "Начало: вярващият носи гравиран месингов поднос с ментов чай и медена шамфъстък баклава -> Край: поднася го гостоприемно на брат си сред топло сияние на барака",
  kindle_andalus_bronze_fanous_night: "Начало: вярващият се приближава смирено към високия ажурен бронзов фанус -> Край: запалва пламъка и златни звездни лъчи озаряват нощния двор",
  symbolic_waqf_illuminated_lectern: "Начало: резбован кедров пулт със свитък вакъф в тишината -> Край: изумрудено-златният свитък се разгъва и сияйни частици на знанието се издигат",
  symbolic_andalus_myrtle_fountain: "Начало: андалуски мраморен шадраван сред ароматна миртова зеленина -> Край: сребърни водни дъги и изумрудени капки роса озаряват утринния двор",
  share_barley_broth_brother: "Начало: вярващият носи топла медна купа с ечемичена чорба -> Край: подава я с братско гостоприемство и сияйна барака",
  open_inlaid_qibla_compass_pedestal: "Начало: вярващият отваря седефена орехова кутия с месингов компас -> Край: златен меридианен лъч очертава посоката на киблата в зората",
  symbolic_amber_mihrab_qandil_bloom: "Начало: висящ кехлибарен михрабен кандил в тихата арка -> Край: пламъкът му разцъфва със златни ореоли и сияйни прашинки",
  symbolic_marble_sahn_rain_ripples: "Начало: чист мраморен двор сахн след благодатния дъжд -> Край: кристални концентрични вълни отразяват златните арки на джамията",
  share_warm_kaak_samovar_brother: "Начало: вярващият носи плетена кошница с топъл сусамен каак и чаша чай от меден самовар -> Край: поднася ги на брат си сред златно-тюркоазена барака",
  hang_turquoise_mosaic_qandil_dusk: "Начало: вярващият издига ажурен тюркоазен мозаечен кандил в здрача -> Край: окачва го на кованата арка и звездни тюркоазено-златни лъчи озаряват двора",
  symbolic_thuluth_easel_sanctuary: "Начало: наклонен орехов статив с позлатена калиграфска левха в тишината -> Край: калемовите щрихи засияват в изумруд и злато сред плаващи частици знание",
  symbolic_silver_sundial_meridian: "Начало: осмоъгълен мраморен пиедестал със сребърен слънчев часовник -> Край: златен слънчев меридиан се завърта и озарява посоката на Кибла",
  share_chamomile_tea_brother: "Начало: вярващият носи меден ибрик с ароматен чай от лайка -> Край: подава топлата чаша на брат си с гостоприемство и барака",
  gild_mushaf_scriptorium_desk: "Начало: вярващият пристъпва към резбованата орехова маса на скриптория -> Край: позлатява полето на свещения ръкопис със златно сияние и ихсан",
  symbolic_damascus_fanous_archway: "Начало: ажурен дамаски месингов фанус виси под ислямска арка -> Край: топъл кехлибарен ореол и сияйни искри озаряват нощната колонада",
  symbolic_travertine_sundial_meridian: "Начало: резбован травертинов слънчев часовник в тихия двор -> Край: златен обеден меридианен лъч озарява знаците за молитвеното време",
  share_spearmint_tea_brother: "Начало: вярващият носи месингов поднос с ароматен ментов чай -> Край: подава го с братска топлина и сияние на барака",
  gild_kufic_folio_desk: "Начало: калиграфът се навежда над ореховия скрипторий с куфически ръкопис -> Край: позлатените букви засияват с кротка светлина на знанието",
  symbolic_oasis_well_starlight: "Начало: варовиков оазисен кладенец под звездното небе -> Край: кристални отражения и звездни кръгове озаряват тихата вода",
  symbolic_saffron_brazier_embers: "Начало: резбован пясъчников мангал в тихия двор -> Край: златни въглени и леки искри се издигат в топло сияние на мира",
  share_almond_sharbat_dates_brother: "Начало: вярващият носи сребърен поднос с фурми с кардамон и чаша розов бадемов шербет -> Край: подава ги на брат си сред топло златно-розово сияние на барака",
  suspend_amber_mishkat_courtyard: "Начало: вярващият издига кехлибарен стъклен глобус мишкат в здрача -> Край: окачва го на месинговата арка и мека златна светлина облива двора",
  symbolic_shamsa_lectern_illumination: "Начало: инкрустиран кедров пулт с андалуски ръкопис в тишината -> Край: осмолъчният златен медальон шамса разцъфва със златни частици знание",
  symbolic_brass_astrolabe_zenith: "Начало: орехов пиедестал с ажурен месингов астролаб под звездното небе -> Край: звездният кръг се завърта и издига сияен меридианен лъч към зенита",
  share_cardamom_elixir_brother: "Начало: вярващият носи месингова гарафа с топъл шафранов чай с кардамон -> Край: подава го на брат си над осмоъгълна орехова маса с гостоприемство и барака",
  carve_cedar_mihrab_easel: "Начало: майсторът пристъпва към дърворезбарския статив с маслинова розетка -> Край: извайва симетрична ислямска геометрия с топло златно сияние на ихсан",
  symbolic_emerald_qandil_sanctuary: "Начало: изумрудено-месингов джамийски кандил под ажурна арка -> Край: топъл златно-изумруден ореол и светлинни прашинки озаряват нощната тишина",
  symbolic_wudu_fountain_stream: "Начало: резбована варовикова чешма за абдест в спокойния двор -> Край: кристална водна струя и концентрични вълни блестят в чиста хармония",
  share_hibiscus_carafe_brother: "Начало: вярващият носи медна гарафа с рубинен хибискус чай -> Край: подава топлата чаша на брат си със сияйна барака",
  kindle_turquoise_fanous_pedestal: "Начало: вярващият се приближава към мраморния пиедестал с тюркоазен фанус -> Край: запалва светлината и звездни лъчи озаряват нощния двор",
  symbolic_cedar_sand_clepsydra: "Начало: кедров пясъчен часовник в златната утрин -> Край: сияен златен пясък тече плавно сред концентрични кръгове на времето",
  symbolic_turquoise_mosaic_fanous: "Начало: осмоъгълен тюркоазен мозаечен фанус под звездното небе -> Край: тюркоазени и златни лъчи се разгръщат в тиха светлина на мира",
  share_pistachio_qatayef_brother: "Начало: вярващият носи месингов поднос с топли рамадански катаифи с шамфъстък -> Край: подава ги с радост на брат си в братско гостоприемство и барака",
  kindle_sapphire_qandil_pedestal: "Начало: вярващият пристъпва към варовиковия пиедестал със сапфирен михраб кандил -> Край: запалва пламъка и сапфирено-златни лъчи озаряват тихия двор",
  symbolic_brass_meridian_orrery: "Начало: месингова небесна меридианна сфера върху мраморен пиедестал -> Край: златните орбитални пръстени се завъртат в хармонично съзерцание на творението",
  symbolic_sapphire_mihrab_qandil: "Начало: осмоъгълен сапфирено-стъклен михраб кандил под звездната арка -> Край: сапфирени и златни светлинни лъчи озаряват нощната тишина",
  share_fig_maamoul_brother: "Начало: вярващият носи месингов поднос с топли сладки маамул със смокини и орехи -> Край: подава ги с радост на брат си сред топло гостоприемство и барака",
  kindle_jade_mishkat_arch: "Начало: вярващият пристъпва към варовиковата арка с нефритен мишкат фенер -> Край: запалва светлината и нефритено-златни лъчи озаряват тихия двор",
  symbolic_emerald_armillary_zenith: "Начало: изумрудено-месингова армиларна сфера върху резбован мраморен пиедестал -> Край: концентричните пръстени се завъртат и издигат златен лъч към зенита",
  symbolic_jade_mishkat_courtyard_glow: "Начало: осмоъгълен нефритен мишкат под варовиковата арка на двора -> Край: нефритено-златни светлинни вълни разцъфват в нощната тишина",
  share_saffron_honey_figs_brother: "Начало: вярващият носи месингов поднос със смокини, сусам и шафранов меден чай -> Край: подава ги на брат си сред топло златно сияние на барака",
  hoist_qayrawan_lantern_courtyard: "Начало: вярващият поема коприненото въже на кедровата лебедка в здрача -> Край: издига месинговия кайруански полилей и светлина облива двора",
  symbolic_samarkand_lapis_star_gilding: "Начало: осмоъгълна лазурна самаркандска плочка върху кедров статив -> Край: дванадесетолъчна златна звезда разцъфва със сияйни орнаменти",
  symbolic_walnut_armillary_meridian: "Начало: стругован орехов пиедестал с небесна месингова армиларна сфера -> Край: концентричните пръстени се подравняват и издигат златния меридианен лъч",
  share_saffron_dates_brother: "Начало: вярващият носи месингов поднос с топли шафранови фурми меджул и мед -> Край: подава ги с радост на брат си в братско гостоприемство и барака",
  raise_emerald_fanous_post: "Начало: вярващият пристъпва към каменния стълб с фасетиран изумруден фанус -> Край: окачва светлината и изумрудено-златни лъчи озаряват тихия двор",
  symbolic_brass_qibla_armillary: "Начало: месингова кибла армилярна сфера върху мраморен пиедестал -> Край: златните азимутални пръстени и стрелката към Кибла сияят в мирно съзерцание",
  share_honey_halwa_brother: "Начало: вярващият носи гравиран месингов поднос с топла медена сусамова халва и дала с кардамон -> Край: подава я с радост на брат си сред топла светлина и барака",
  hoist_damascus_amber_qandil_scene: "Начало: вярващият поема месинговата верига на ореховата арка -> Край: издига кехлибарения дамаски кандил и топло сияние озарява двора",
  symbolic_bukhara_turquoise_dome_glow: "Начало: тюркоазено-златен бухарски куполен шпил върху набразден пясъчников пиедестал -> Край: осемлъчна златна звезда и тюркоазени лъчи озаряват зората",
  symbolic_cordoba_amber_arch_radiance: "Начало: двойна кордобска кехлибарена арка с висящ дамаски кандил -> Край: топли кехлибарено-златни светлинни вълни обливат мраморния двор",
  symbolic_emerald_courtyard_fanous: "Начало: фасетиран изумрудено-стъклен дворен фанус под каменна арка -> Край: изумрудени и златни светлинни лъчи озаряват спокойния нощен двор",
  share_pistachio_halwa_brother: "Начало: вярващият носи месингов поднос с топла сусамова халва с шамфъстък върху кедрова софра -> Край: подава я с братска топлота и благодарност в светлината на барака",
  hoist_cordoba_qandil_crane: "Начало: вярващият издига резбован кордобски месингов кандил към мраморната арка -> Край: топло кехлибарено сияние облива тихия нощен двор",
  symbolic_cordoba_brass_sundial: "Начало: варовиков кордобски пиедестал с месингов слънчев часовник и гномон -> Край: златни слънчеви лъчи очертават точния час на молитвата в спокойния двор",
  symbolic_cordoba_crescent_qandil: "Начало: кехлибарен кордобски кандил с полумесецов обков под мраморна арка -> Край: меки златни и кехлибарени светлинни вълни озаряват нощния покой",
  share_cordoba_halwa_brother: "Начало: вярващият носи месингов поднос с топла кордовска медена халва и карамфилов чай -> Край: подава ги с радост на брат си сред топло гостоприемство и барака",
  raise_alabaster_mihrab_lantern_act: "Начало: вярващият поема месинговото въже на алабастровия михраб фенер -> Край: издига светещия фенер и топла златно-кремова светлина озарява двора",
  symbolic_cordoba_alabaster_archway: "Начало: резбована кордовска алабастрова подковообразна арка върху кедров статив -> Край: златни и кремови лъчи озаряват хармоничните сводове на светилището",
  symbolic_baghdad_astrolabe_meridian: "Начало: багдадски воден астролаб върху стъпаловиден варовиков пиедестал -> Край: лазурното водно огледало и месинговите меридиани издигат звезден лъч към небето",
  share_almond_briouat_brother: "Начало: вярващият носи тюркоазено-златен поднос с топли медени бадемови бриуати върху орехова софра -> Край: споделя гостоприемството с братска радост и светлина на барака",
  hoist_qarawiyyin_fanous_hoist: "Начало: вярващият поема конопеното въже на варовиковата арка Ал-Карауин -> Край: издига осмоъгълния бронзов фанус и кехлибарено-тюркоазено сияние озарява двора",
  symbolic_fez_water_astrolabe: "Начало: резбован кедров пиедестал от Фас с месингов воден астролаб и водно огледало -> Край: златната алидада се подравнява и тюркоазени водни лъчи блестят в покой",
  symbolic_qarawiyyin_bronze_fanous: "Начало: резбована варовикова стойка с осмоъгълен ажурен бронзов фанус от Ал-Карауин -> Край: топли кехлибарено-тюркоазени лъчи изпълват тихия нощен двор",
  share_maqrud_sofra_brother: "Начало: вярващият носи андалуски месингов поднос с топли медени орехово-фурмови макруди върху кедрова софра -> Край: споделя братското гостоприемство в меко златно сияние на барака",
  hoist_alhambra_qandil_act: "Начало: вярващият поема копринения шнур на гранадската мраморна арка -> Край: издига ажурния кехлибарен кандил на Алхамбра и топло сияние изпълва двора",
  symbolic_alhambra_muqarnas_arch: "Начало: резбована кедрова мукарнас арка от Алхамбра с инкрустирани седефени звезди -> Край: златни и кехлибарени лъчи озаряват тихото светилище",
  symbolic_granada_brass_quadrant: "Начало: гранадски мраморен пиедестал с гравиран месингов кибла квадрант и копринен отвес -> Край: меридианната дъга засиява и насочва погледа в мир",
  share_fez_sfouf_brother: "Начало: вярващият носи кован месингов поднос с топъл бадемово-меден сфуф и ментов чай -> Край: подава го с радост и гостоприемство на брат си сред светлина и барака",
  hoist_fez_emerald_qandil_act: "Начало: вярващият поема плетеното въже на месинговия фески кран -> Край: издига изумрудено-златния фасетиран кандил и меко сияние озарява двора",
  symbolic_fez_cedar_octagram_arch: "Начало: резбована феска кедрова осмоъгълна звезда върху статив от атласки кедър -> Край: изумрудени и златни лъчи озаряват светилището",
  symbolic_qayrawan_meridian_sphere: "Начало: кайруански варовиков пиедестал с двойни месингови меридианни пръстени -> Край: тюркоазено-златен зенитен лъч се издига към звездното небе",
  share_maqrud_pastry_brother: "Начало: вярващият носи кован месингов поднос с меден макруд с шамфъстък върху кедрова софра -> Край: споделя гостоприемството с братска радост и светлина на барака",
  hoist_alhambra_qandil_hoist: "Начало: вярващият поема коприненото въже на мраморната арка Алхамбра -> Край: издига кобалтово-златния кандил и меко лазурно-кехлибарено сияние озарява двора",
  symbolic_granada_celestial_globe: "Начало: резбован орехов гранадски пиедестал с месингов небесен глобус и меридианен обръч -> Край: златно-лазурни небесни лъчи очертават величието на Творението в покой",
  symbolic_alhambra_cobalt_qandil: "Начало: мраморна гранадска колонка с ажурен кобалтово-златен кандил от Алхамбра -> Край: топли лазурно-златни светлинни вълни обливат тихия нощен двор",
  share_samarkand_apricot_brother: "Начало: вярващият носи кован меден поднос със сушени самаркандски кайсии и шамфъстък върху кедрова софра -> Край: споделя гостоприемството с братска радост и светлина на барака",
  hoist_sultan_hassan_qandil_hoist: "Начало: вярващият поема копринения шнур на каирската варовикова арка Султан Хасан -> Край: издига кехлибарено-лазурния мамлюкски кандил и топло сияние изпълва светилището",
  symbolic_samarkand_meridian_sextant: "Начало: самаркандски лазурно-мраморен пиедестал с извита месингова меридианна дъга и визьор -> Край: небесни лъчи на знанието и съзерцанието озаряват тихия двор",
  symbolic_sultan_hassan_amber_qandil: "Начало: каирска варовикова колона аблак с емайлиран мамлюкски кехлибарен кандил -> Край: меки златни светлинни вълни обливат тихия нощен храм",
  share_baklava_sofra_brother: "Начало: вярващият носи гравиран месингов поднос с топла медена шамфъстъкова баклава върху орехова софра -> Край: споделя братското гостоприемство в меко златно сияние на барака",
  hoist_qayrawan_chandelier_act: "Начало: вярващият поема копринения шнур на пясъчниковата арка от Кайруан -> Край: издига двуетажния ажурен бронзов полилей и топло сияние озарява двора",
  symbolic_qayrawan_teak_minbar_arch: "Начало: резбована тикова минбарна арка от Кайруан с осмолъчни геометрични розети -> Край: златни слънчеви прашинки озаряват мирното светилище",
  symbolic_samarkand_brass_sextant: "Начало: самаркандски мраморен пиедестал с градуирана месингова меридианна дъга -> Край: златната алидада се подравнява и небесен меридианен лъч озарява нощта",
  share_damascus_maamoul_brother: "Начало: вярващият носи кован дамаски месингов поднос с топъл маамул с шамфъстък върху седефена софра -> Край: споделя гостоприемството с братска радост и барака",
  hoist_qayrawan_qandil_pulley: "Начало: вярващият поема коприненото въже на кайруанския месингов кран -> Край: издига кехлибарено-нефритения кандил и топло сияние озарява двора",
  symbolic_qayrawan_equatorial_ring: "Начало: кайруански варовиков пиедестал с гравиран месингов екваториален пръстен -> Край: златно-тюркоазени зенитни лъчи очертават хармонията на Творението",
  share_medina_ajwa_sofra_brother: "Начало: вярващият носи кован месингов поднос с медински фурми Аджуа и медени сусамови сладки -> Край: споделя топлото братско гостоприемство в благословено златно сияние",
  hoist_medina_qandil_winch_act: "Начало: вярващият поема коприненото въже на мединската пясъчникова арка -> Край: издига светещия месингов кандил с полумесец и топла светлина изпълва двора",
  symbolic_konya_turquoise_star_arch: "Начало: селджукска тюркоазена арка от Коня с осмолъчна геометрична звезда -> Край: тюркоазени и златни каустики озаряват мирния свод",
  symbolic_baghdad_brass_armillary: "Начало: багдадски мраморен пиедестал от Байт ал-Хикма с месингови меридианни пръстени -> Край: армилярната сфера се завърта плавно под звездния свод",
  symbolic_qayrawan_amber_qandil: "Начало: кайруанска варовикова колонка с ажурен кехлибарено-нефритен кандил -> Край: меки златни и изумрудени светлинни вълни озаряват тихия нощен двор",
  share_damascus_fig_maamoul_brother: "Начало: вярващият носи седефено-месингов поднос с топъл дамаски маамул със смокини и орехи -> Край: споделя братското гостоприемство сред златно-тюркоазено сияние на барака",
  hoist_iznik_qandil_sanctuary_act: "Начало: вярващият поема копринения шнур на мраморната колона -> Край: издига кобалтово-тюркоазения стъклен кандил от Изник и мека светлина озарява светилището",
  symbolic_nishapur_brass_torquetum: "Начало: нишапурски тюркоазено-мраморен пиедестал с наклонени месингови екваториални пръстени -> Край: небесният торкветум се завърта и тюркоазено-златни лъчи озаряват нощта",
  symbolic_iznik_enamelled_qandil: "Начало: изящна мраморна колона с кобалтово-тюркоазен емайлиран стъклен кандил от Изник -> Край: златно-тюркоазени светлинни вълни обливат тихия нощен двор",
  share_damascus_pistachio_brother: "Начало: вярващият носи кован месингов поднос с дамаска баклава със шамфъстък и кардамонов чай върху осмоъгълна софра -> Край: споделя гостоприемството с братска топлина и светлина на барака",
  hoist_cordoba_mezquita_chandelier_hoist: "Начало: вярващият поема плетеното въже до раираната кордобска арка на Мескитата -> Край: издига ажурния андалуски бронзов звезден полилей и топло сияние облива двора",
  symbolic_damascus_equatorial_sundial: "Начало: дамаски омаядски варовиков пиедестал с изумрудена мозайка и месингов екваториален слънчев часовник -> Край: златни слънчеви лъчи на знанието озаряват тихия двор",
  symbolic_cordoba_mezquita_chandelier: "Начало: раирана кордобска колона от Мескитата с ажурен многочашов бронзов полилей -> Край: меки кехлибарено-златни светлинни вълни обливат тихия нощен храм",
  share_alquds_kaak_brother: "Начало: вярващият носи кован месингов поднос с топъл йерусалимски сусамов каак и маслинова софра -> Край: споделя гостоприемството с братска топлина и барака",
  hoist_alquds_olive_qandil_hoist: "Начало: вярващият поема плетеното въже до медено-варовиковата арка на Ал-Кудс -> Край: издига маслиново-златния стъклен кандил и топло сияние озарява двора",
  symbolic_maragheh_mural_quadrant: "Начало: базалтов пиедестал от обсерваторията в Мараге с градуиран месингов стенен квадрант -> Край: златният визир проследява звездната дъга и лъчи на знанието озаряват нощта",
  symbolic_alquds_olive_qandil: "Начало: медено-варовикова колона от Ал-Кудс с ажурен месингов и маслинено-зелен стъклен кандил -> Край: златно-маслинови светлинни вълни обливат тихия нощен храм",
  share_sanaa_sidr_sofra_brother: "Начало: вярващият носи кован месингов поднос от Санаа със златен мед сидр и йеменски фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_tlemcen_bronze_qandil_hoist: "Начало: вярващият поема плетеното въже до подковообразната арка на Тлемсен -> Край: издига ажурния бронзов и тюркоазен стъклен кандил и топло сияние озарява двора",
  symbolic_toledo_brass_astrolabe: "Начало: мраморен пиедестал със сапфирена мозайка от Толедо и ажурна месингова астролабия -> Край: златният визир проследява небесната сфера и лъчи на знанието озаряват нощта",
  symbolic_tlemcen_bronze_qandil: "Начало: пясъчникова колона с тюркоазена лента от Тлемсен и ажурен бронзов кандил -> Край: златно-тюркоазени светлинни вълни обливат тихия нощен храм",
  share_edirne_halva_brother: "Начало: вярващият носи кован месингов поднос с топла одринска бадемова халва към седефената софра -> Край: споделя гостоприемството с братска топлина и барака",
  hoist_edirne_tulip_qandil_hoist: "Начало: вярващият поема копринено-златното въже до мраморната арка на Селимие в Одрин -> Край: издига тюркоазения лале-кандил и меко сияние озарява двора",
  symbolic_palermo_brass_astrolabe: "Начало: мраморно-кобалтов пиедестал от Палермо с гравиран месингов астролаб -> Край: въртящият се рете и златният визир озаряват звездната нощ на знанието",
  symbolic_edirne_tulip_qandil: "Начало: одринска мраморна колона от Селимие с ажурен месингов и тюркоазен стъклен лале-кандил -> Край: тюркоазено-златни светлинни вълни обливат тихия нощен храм",
  share_tlemcen_almond_brother: "Начало: вярващият носи кован месингов поднос с бадемово-меден тлемсенски макрут над осмоъгълна кедрова софра -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_tlemcen_qandil_hoist: "Начало: вярващият поема коприненото въже при подковообразната кедрова арка на Тлемсен -> Край: издига медено-кехлибарения кандил и златна светлина озарява светилището",
  symbolic_fustat_brass_astrolabe: "Начало: варовиков пиедестал от Фустат с позлатен месингов планисферен астролаб -> Край: звездните указатели и сапфирени лъчи на знанието озаряват нощта",
  symbolic_tlemcen_amber_qandil: "Начало: кедрова подковообразна арка от Тлемсен с ажурен месингов и кехлибарен кандил -> Край: топли златни светлинни вълни обливат спокойния двор",
  share_nizwa_halwa_brother: "Начало: вярващият носи кован меден поднос с топла оманска шафранова халва от Низва и фурми -> Край: споделя гостоприемството с братска топлина и барака",
  hoist_marrakech_qandil_hoist: "Начало: вярващият поема коприненото въже при пясъчниковата арка на Кутубия в Маракеш -> Край: издига ажурния шафранено-кехлибарен кандил и топло сияние озарява двора",
  symbolic_merv_brass_armillary: "Начало: селджукски тюркоазен пиедестал от Мерв с гравирана месингова армиларна сфера -> Край: небесните кръгове се завъртат и тюркоазено-златни лъчи озаряват нощта",
  symbolic_marrakech_koutoubia_qandil: "Начало: охра-пясъчникова колона от Кутубия в Маракеш с ажурен месингов и шафранен кандил -> Край: топли шафранено-златни светлинни вълни обливат тихия нощен храм",
  share_muscat_kahwa_sofra_brother: "Начало: вярващият носи кован омански месингов поднос от Маскат с извита дала с кахва и златни фурми халас -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_tabriz_cobalt_qandil_hoist: "Начало: вярващият поема плетеното въже до кобалтовата колона на Синята джамия в Тебриз -> Край: издига ажурния бронзов и сапфирено-кобалтов стъклен кандил и топло сияние озарява двора",
  symbolic_merv_sanjar_armillary: "Начало: лазурно-мраморен пиедестал от обсерваторията на Мерв с месингова армиларна сфера -> Край: златните меридианни пръстени проследяват небесната хармония и лъчи на знанието озаряват нощта",
  symbolic_tabriz_cobalt_qandil: "Начало: кобалтово-тюркоазена колона от Тебриз с ажурен бронзов и сапфирен кандил -> Край: златно-кобалтови светлинни вълни обливат тихия нощен храм",
  share_chinguetti_tea_brother: "Начало: вярващият носи кован сребърен поднос със сахарски ментов чай и фурми меджул от Шингети -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_yazd_qandil_hoist: "Начало: вярващият поема плетеното въже до глинено-тюркоазената арка на Йезд -> Край: издига медно-тюркоазения кандил и меко сияние озарява двора",
  symbolic_merv_wisdom_balance: "Начало: селджукски алабастрово-лазурен пиедестал от Мерв с месинговата Везна на мъдростта на Ал-Хазини -> Край: двете блюда се уравновесяват в златно-сапфирено сияние на справедливостта",
  symbolic_yazd_turquoise_qandil: "Начало: пустинна арка от Йезд с тюркоазен фриз и ажурен медно-тюркоазен кандил -> Край: златно-тюркоазени светлинни вълни обливат тихия нощен двор",
  share_harar_qishr_brother: "Начало: вярващият носи плетен поднос от Харар с ароматен подправен кишр и медени фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_multan_qandil_hoist: "Начало: вярващият поема златното плетено въже при кобалтово-бялата кашигари арка на Мултан -> Край: издига кобалтово-златния кандил и меко сияние озарява двора",
  symbolic_mardin_water_clock: "Начало: медно-варовиков пиедестал от Мардин с артукидски месингов воден часовник -> Край: златните спици и лазурното сияние на хармонията и времето озаряват нощта",
  symbolic_multan_cobalt_qandil: "Начало: кобалтово-бял кашигари пиедестал от Мултан с месингов ствол и ажурен кандил -> Край: дълбоки кобалтово-златни светлинни вълни обливат спокойния двор",
  share_tarim_sidr_brother: "Начало: вярващият носи кован месингов поднос от Тарим със златен хадрамаутски мед от сидр и фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_seville_qandil_hoist: "Начало: вярващият поема плетеното въже до подковообразната арка на Севиля -> Край: издига ажурния бронзово-кехлибарен кандил и златно сияние озарява двора",
  symbolic_khiva_majolica_sundial: "Начало: тюркоазено-кобалтова майоликова колона от Ичан Кала в Хива с месингов слънчев часовник -> Край: златни меридианни пръстени проследяват светлината на знанието",
  symbolic_seville_bronze_qandil: "Начало: андалуска подковообразна арка от Севиля с ажурен бронзово-кехлибарен кандил -> Край: топли златно-кехлибарени вълни обливат тихия нощен двор",
  share_zabid_qahwa_brother: "Начало: вярващият носи кован меден поднос от Забид с ароматна подправена кахва и фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_zanzibar_qandil_hoist: "Начало: вярващият поема плетеното въже до коралово-каменната арка на Занзибар -> Край: издига ажурния смарагдово-златен кандил и меко сияние озарява двора",
  symbolic_rayy_mural_sextant: "Начало: мраморен пиедестал от Рей със златен 60-градусов меридианен секстант на Ал-Худжанди -> Край: лазурно-златни небесни лъчи отмерват хармонията на знанието",
  symbolic_zanzibar_coral_qandil: "Начало: резбован коралов пиедестал от Занзибар с месингов ствол и ажурен смарагдово-златен кандил -> Край: топли смарагдово-златни вълни обливат спокойната нощ",
  share_lamu_kahawa_brother: "Начало: вярващият носи кован месингов поднос от Ламу с ароматна карамфилова кахава и фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_sivas_qandil_hoist: "Начало: вярващият поема златното плетено въже при тюркоазено-варовиковата арка на Сивас -> Край: издига ажурния тюркоазен кандил и меко сияние озарява двора",
  symbolic_sivas_seljuk_sundial: "Начало: селджукски медено-варовиков пиедестал от Сивас с тюркоазен фриз и златен меридианен слънчев часовник -> Край: златни и тюркоазени лъчи на хармонията озаряват тихия двор",
  share_kilwa_qahwa_brother: "Начало: вярващият носи кован месингов поднос от Килуа с ароматна карамфилова кахва и фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_kilwa_qandil_hoist: "Начало: вярващият поема плетеното въже до коралово-куполната арка на Килуа -> Край: издига ажурния морско-смарагдов кандил и меко сияние озарява двора",
  symbolic_samarra_malwiya_dial: "Начало: спирално-флутиран алабастров пиедестал от Самара със златен меридианен азимутен кръг -> Край: лазурно-златни лъчи проследяват небесната хармония",
  symbolic_kilwa_coral_qandil: "Начало: резбован коралов пиедестал от Килуа с месингов ствол и ажурен морско-смарагдов кандил -> Край: топли смарагдово-златни вълни обливат спокойната нощ",
  symbolic_sivas_turquoise_qandil: "Начало: тюркоазено-варовиков пиедестал от Гьок Медресе в Сивас с месингов ствол и ажурен кандил -> Край: тюркоазено-златни светлинни вълни обливат спокойната нощ",
  share_mostar_sofra_brother: "Начало: вярващият носи кован меден поднос от Мостар с орехова баклава и липов чай -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_tunis_zaytuna_qandil: "Начало: вярващият поема плетеното златно въже при варовиковата арка на джамията Зайтуна в Тунис -> Край: издига ажурния кехлибарено-смарагдов кандил и меко сияние озарява двора",
  symbolic_qazvin_meridian_ring: "Начало: лазуритно-мраморен пиедестал от Казвин със златен небесен меридианен пръстен -> Край: сапфирено-златни лъчи отмерват небесната хармония",
  symbolic_tunis_zaytuna_qandil: "Начало: медено-варовиков пиедестал от Тунис Зайтуна с тюркоазен фриз и ажурен кехлибарен кандил -> Край: топли златно-тюркоазени вълни обливат спокойната нощ",
  share_kano_ginger_brother: "Начало: вярващият носи кован месингов поднос от Кано с ароматна джинджифилова напитка и фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_meknes_qandil_hoist: "Начало: вярващият поема златното плетено въже при изумрудената арка Баб Мансур в Мекнес -> Край: издига ажурния изумруден кандил и меко сияние озарява двора",
  symbolic_balkh_lapis_astrolabe: "Начало: тимуридски варовиков пиедестал от Балх с лапис фриз и златен меридианен астролаб -> Край: златни и лазурни лъчи на знанието озаряват тихия двор",
  symbolic_meknes_emerald_qandil: "Начало: изумрудено-зелиджен пиедестал от Мекнес с месингов ствол и ажурен кандил -> Край: изумрудено-златни светлинни вълни обливат спокойната нощ",
  share_shibam_qishr_brother: "Начало: вярващият носи кован месингов поднос от Шибам с топъл подправен кишр, сидров мед и фурми -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_nablus_qandil_hoist: "Начало: вярващият поема плетеното златно въже при варовиковата колонада в Наблус -> Край: издига маслинено-изумрудения стъклен кандил и меко сияние озарява двора",
  symbolic_divrigi_sandstone_sundial: "Начало: селджукски резбован пясъчников пиедестал от Дивриги със златен слънчев гномон -> Край: кехлибарено-тюркоазени слънчеви лъчи отмерват вечната хармония",
  symbolic_nablus_olive_qandil: "Начало: светловаровиков пиедестал от Наблус с маслинов фриз и месингов ажурен кандил -> Край: маслинено-златни светлинни вълни обливат спокойната нощ",
  share_sohar_halwa_brother: "Начало: вярващият носи кован месингов поднос от Сохар с шафранова оманска халва и ароматна кахва -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_tetouan_qandil_hoist: "Начало: вярващият поема златното плетено въже при тюркоазената андалуска арка в Тетуан -> Край: издига ажурния тюркоазен кандил и меко сияние озарява двора",
  symbolic_ghazni_marble_astrolabe: "Начало: резбован мраморен пиедестал от Газни с кобалтов фриз и позлатен небесен астролаб -> Край: кобалтови и златни лъчи на знанието озаряват тихия двор",
  symbolic_tetouan_turquoise_qandil: "Начало: тюркоазено-зелиджен пиедестал от Тетуан с месингов ствол и ажурен кандил -> Край: тюркоазено-златни светлинни вълни обливат спокойната нощ",
  share_prizren_halva_brother: "Начало: вярващият носи сребърен филигранен поднос от Призрен с орехова халва и розов шербет -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_sfax_qandil_hoist: "Начало: вярващият поема златното плетено въже при аглабидската варовикова колонада в Сфакс -> Край: издига кехлибарения ажурен кандил и меко сияние озарява двора",
  symbolic_erzurum_basalt_quadrant: "Начало: селджукски базалтов пиедестал от Ерзурум с тюркоазен фриз и позлатен слънчев квадрант -> Край: тюркоазени и златни лъчи на знанието озаряват двора",
  symbolic_sfax_aghlabid_qandil: "Начало: аглабидски варовиков пиедестал от Сфакс с месингов ствол и кехлибарен кандил -> Край: топли кехлибарено-златни светлинни вълни обливат нощта",
  share_srinagar_kahwa_brother: "Начало: вярващият носи гравиран меден поднос от Сринагар с кашмирска шафранова кахва и орехи -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_sheki_shebeke_qandil: "Начало: вярващият поема златното плетено въже при ореховата витражна арка шебеке в Шеки -> Край: издига витражния кандил и смарагдово-сапфирено сияние озарява двора",
  symbolic_bidar_bidri_astrolabe: "Начало: черен базалтово-бидри пиедестал от Бидар със сребърна инкрустация и небесен астролаб -> Край: сребърни и кобалтови лъчи на знанието озаряват тихия двор",
  symbolic_sheki_shebeke_qandil: "Начало: резбован орехов пиедестал от Шеки с витражен шебеке фриз и месингов ажурен кандил -> Край: смарагдово-златни и сапфирени светлинни вълни обливат спокойната нощ",
  share_berat_kahwa_brother: "Начало: вярващият носи кован меден поднос от Берат с ароматна балканска кахва и медени смокини с орехи -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_thatta_kashi_qandil: "Начало: вярващият поема златното плетено въже при каши арката в Тхата -> Край: издига кобалтово-тюркоазения кандил и небесно сияние озарява двора",
  symbolic_diyarbakir_basalt_sundial: "Начало: аблак пиедестал от черен базалт и бял варовик в Диярбакър с артукидски позлатен слънчев часовник -> Край: златно-кехлибарени лъчи на знанието озаряват тихия двор",
  symbolic_thatta_kashi_qandil: "Начало: резбован пясъчников пиедестал от Тхата с кобалтово-тюркоазен каши фриз и ажурен кандил -> Край: сапфирено-тюркоазени и златни светлинни вълни обливат спокойната нощ",
  share_travnik_kahwa_brother: "Начало: вярващият носи кован месингов поднос от Травник с ароматна босненска кахва в джезве и орехова баклава -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_bijapur_dome_qandil: "Начало: вярващият поема златното плетено въже при базалтовата арка в Биджапур -> Край: издига изумрудено-кехлибарения куполен кандил и светлина озарява двора",
  symbolic_kayseri_tufa_astrolabe: "Начало: селджукски пиедестал от охра туфа и тюркоазена керамика в Кайсери с позлатен астролаб -> Край: тюркоазено-златни лъчи на знанието озаряват тихия двор",
  symbolic_bijapur_dome_qandil: "Начало: резбован базалтов пиедестал от Биджапур с изумруден фриз и ажурен куполен кандил -> Край: изумрудени и златни светлинни вълни обливат спокойната нощ",
  share_kazan_tea_brother: "Начало: вярващият носи сребърно-инкрустиран поднос от Казан с ароматен самоварен чай и меден чак-чак -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_golconda_deccan_qandil: "Начало: вярващият поема златното плетено въже при гранитната арка в Голконда -> Край: издига изумрудено-златния декански кандил и светло сияние озарява двора",
  symbolic_turkistan_timurid_astrolabe: "Начало: тимуридски тюркоазено-кобалтов пиедестал от Туркестан с позлатен бронзов небесен астролаб -> Край: тюркоазено-златни лъчи на знанието озаряват тихия двор",
  symbolic_golconda_deccan_qandil: "Начало: резбован гранитен пиедестал от Голконда с изумруден декански фриз и ажурен кандил -> Край: изумрудено-златни светлинни вълни обливат спокойната нощ",
  share_gaziantep_kahwa_brother: "Начало: вярващият носи кован меден поднос от Газиантеп с ароматна кардамонова кахва и баклава с шамфъстък -> Край: споделя братското гостоприемство с топлина и барака",
  hoist_taza_bronze_qandil: "Начало: вярващият поема златното плетено въже при резбованата кедрова арка в Таза -> Край: издига монументалния ажурен бронзов полилей и топло сияние озарява двора",
  symbolic_nakhchivan_turquoise_astrolabe: "Начало: теракотен пиедестал с тюркоазена куфическа глазура от Нахчиван и позлатен небесен астролаб -> Край: тюркоазено-златни лъчи на знанието озаряват тихия двор",
  symbolic_taza_bronze_qandil: "Начало: резбован марокански кедров пиедестал от Таза с ажурен бронзов полилей и топъл фриз -> Край: кехлибарено-златни и тюркоазени светлинни вълни обливат спокойната нощ",
};

// Strict Salafi Aqeedah regexes: NEVER depict Prophets, Angels, or noble Sahabah (Companions) as human silhouettes!
const SCENE_PROPHET_OR_ANGEL_RE =
  /(пророк|пратеник|аюб|айюб|юсуф|муса|ибрахим|мухаммед|мухаммад|иса|нух|якуб|сулейман|дауд|юнус|адам|ангел|меляик|джибрил|микаил|исрафил|азраил|ибн\s+умар|ибн\s+аббас|ибн\s+масуд|абу\s+хурайра|абу\s+бакр|умар\s+ибн|усман\s+ибн|али\s+ибн|анас\s+ибн|муаз\s+ибн|аиша|хадиджа|фатима|сподвижни|радияллаху|с\.а\.с\.|ﷺ|\bprophet\b|\bmessenger\b|\bmuhammad\b|\bayyub\b|\byusuf\b|\bmusa\b|\bibrahim\b|\bangel\b|\bjibril\b|\bgabriel\b|\bpbuh\b)/i;

const NAMED_PROPHET_STORY_TITLE_RE =
  /(аюб|айюб|юсуф|муса|ибрахим|иса|нух|якуб|сулейман|дауд|юнус|адам|историята на пророк|животът на пророк|ангел|джибрил|\bprophet\b|\bayyub\b|\byusuf\b|\bmusa\b|\bibrahim\b|\bangel\b|\bjibril\b)/i;

const DIRECT_VIEWER_BELIEVER_RE =
  /(^|\s)(ти|теб|твоят|твоята|твоето|твой|вие|вас|ви|вашият|вашия|вашата|вашето|вашите|своите|своето|своята|своя|вярващият|вярващи|мюсюлманинът|мюсюлмани|човекът|човек|направи|направете|спри|спрете|стани|станете|дай|дайте|помоли се|помолете се|прочети|прочетете|измий|пази|пазете|запазете|кажете|отправете|споделете|благодарете|успокой|седни|започни|когато дадеш|когато правиш|когато се молиш)(\s|[.,!?:;]|$)/i;

const SACRED_QURAN_INTRO_SCENE_RE =
  /\[КОРАН_ИНТРО\]|откровението на свещения коран озарява|портите на милостта се отварят пред словото|знаменията на аллах в златната зора|живата вода от небето и благословената маслина|облаците се разтварят пред светлината на корана|везната мизан на вечната справедливост/i;

/**
 * Determines whether a scene MUST use a 100% human-free symbolic animation
 * to honor strict Salafi Aqeedah (NEVER depicting Prophets or Angels, even as flat silhouettes).
 */
export function requiresSymbolicOnlyAction(
  sceneText: string,
  titleText?: string,
  headlineText?: string,
): boolean {
  const localCombined = `${sceneText || ""} ${headlineText || ""}`;
  if (SCENE_PROPHET_OR_ANGEL_RE.test(localCombined) || SACRED_QURAN_INTRO_SCENE_RE.test(localCombined)) {
    return true;
  }
  if (titleText && NAMED_PROPHET_STORY_TITLE_RE.test(titleText)) {
    // If the entire video is a Prophet's story, keep it symbolic UNLESS this specific beat directly addresses the viewer/believer
    if (!DIRECT_VIEWER_BELIEVER_RE.test(sceneText || "")) {
      return true;
    }
  }
  return false;
}

export function isSymbolicAction(id: RealActionId): boolean {
  return id.startsWith("symbolic_");
}

/**
 * Maps any human action to its exact Prophet/Angel-safe symbolic equivalent (0 humans).
 */
export function mapToSymbolicEquivalent(action: RealActionId, text = ""): RealActionId {
  if (isSymbolicAction(action)) return action;
  const low = text.toLowerCase();
  // Specific heritage city symbolic overrides (evaluated before generic keyword fallbacks)
  if (/(нахчиван.*астролаб|нахчиван.*тюркоаз|нахчиван.*тухл|газиантеп.*софр|газиантеп.*кахв|газиантеп.*баклав|монастир.*мусхаф)/i.test(low)) return "symbolic_nakhchivan_turquoise_astrolabe";
  if (/(таза.*кандил|таза.*бронз|таза.*полилей|таза.*фенер)/i.test(low)) return "symbolic_taza_bronze_qandil";
  if (/(туркестан.*астролаб|туркестан.*тимурид|туркестан.*тюркоаз|казан.*софр|казан.*самовар|казан.*чай|джене.*мусхаф)/i.test(low)) return "symbolic_turkistan_timurid_astrolabe";
  if (/(голконда.*кандил|голконда.*декан|голконда.*изумруд|голконда.*фенер)/i.test(low)) return "symbolic_golconda_deccan_qandil";
  if (/(кайсери.*астролаб|кайсери.*туфа|кайсери.*плоч|травник.*софр|травник.*джезв|травник.*баклав|сус.*мусхаф)/i.test(low)) return "symbolic_kayseri_tufa_astrolabe";
  if (/(биджапур.*кандил|биджапур.*купол|биджапур.*базалт|биджапур.*фенер)/i.test(low)) return "symbolic_bijapur_dome_qandil";
  if (/(диярбакър.*часов|диярбакър.*базалт|диярбакър.*аблак|берат.*софр|берат.*ибрик|берат.*кахв|агадез.*мусхаф)/i.test(low)) return "symbolic_diyarbakir_basalt_sundial";
  if (/(тхата.*кандил|тхата.*каши|тхата.*кобалт|тхата.*фенер)/i.test(low)) return "symbolic_thatta_kashi_qandil";
  if (/(бидар.*астролаб|бидри.*астролаб|бидар.*сребър|сринагар.*софр|сринагар.*самовар|сринагар.*кахв|дербент.*мусхаф)/i.test(low)) return "symbolic_bidar_bidri_astrolabe";
  if (/(шеки.*кандил|шеки.*шебеке|шеки.*витраж|шеки.*фенер)/i.test(low)) return "symbolic_sheki_shebeke_qandil";
  if (/(ерзурум.*квадрант|ерзурум.*базалт|ерзурум.*слънч|призрен.*софр|призрен.*халв|керман.*самовар|керман.*плоч)/i.test(low)) return "symbolic_erzurum_basalt_quadrant";
  if (/(сфакс.*кандил|сфакс.*фенер|аглабид.*кандил|сфакс.*мусхаф)/i.test(low)) return "symbolic_sfax_aghlabid_qandil";
  if (/(газни.*астролаб|газни.*мрамор|газни.*меридиан|сохар.*софр|сохар.*халв|дирия.*дала)/i.test(low)) return "symbolic_ghazni_marble_astrolabe";
  if (/(тетуан.*кандил|тетуан.*зелидж|тетуан.*фенер)/i.test(low)) return "symbolic_tetouan_turquoise_qandil";
  if (/(дивриги.*часов|дивриги.*пясъч|шибам.*софр|шибам.*кишр|джерб.*плоч|джерб.*мусхаф)/i.test(low)) return "symbolic_divrigi_sandstone_sundial";
  if (/(наблус.*кандил|маслинов.*кандил.*наблус|наблус.*арк)/i.test(low)) return "symbolic_nablus_olive_qandil";
  if (/(балх.*астролаб|балх.*лапис|балх.*меридиан|кано.*софр|кано.*джинджиф)/i.test(low)) return "symbolic_balkh_lapis_astrolabe";
  if (/(мекнес.*кандил|баб.*мансур.*кандил|мекнес.*зелидж)/i.test(low)) return "symbolic_meknes_emerald_qandil";
  if (/(казвин.*меридиан|казвин.*пръстен|мостар.*ибрик|мостар.*софр|тунис.*плоч|гадамес.*мусхаф)/i.test(low)) return "symbolic_qazvin_meridian_ring";
  if (/(тунис.*кандил|зайтуна.*кандил|двор.*кандил.*тунис)/i.test(low)) return "symbolic_tunis_zaytuna_qandil";
  if (/(рахл|поставк.*коран|отвар.*мусхаф)/i.test(low)) return "symbolic_rahle_mushaf_bloom";
  if (/(ведро|кладенец.*вода|издиг.*вода)/i.test(low)) return "symbolic_well_bucket_rising";
  if (/(астролаб|звездн.*пръстен|михраб.*звезд)/i.test(low)) return "symbolic_mihrab_celestial_astrolabe";
  if (/(аркад.*фенер|редиц.*кандил|сафф.*светлин)/i.test(low)) return "symbolic_saff_lantern_arcade";
  if (/(коран|аят|сура|откровени|книга|чете|знани|сунн|хадис)/i.test(low)) return "symbolic_open_book_revelation";
  if (/(везна|дела|наград|съден|справедлив|дунйа|ахира)/i.test(low)) return "symbolic_scale_mizan";
  if (/(вериг|окови|грях|покаяни|тауба|освобод)/i.test(low)) return "symbolic_chains_shatter";
  if (/(врата|ключ|отвори|изход|порта|рай|дженнет)/i.test(low)) return "symbolic_unlock_sanctuary_gate";
  if (/(семе|дърво|плод|садака|барака|ризк|расте)/i.test(low)) return "symbolic_seed_to_olive_tree";
  if (/(щит|защит|шейтан|зло|зикр|споменаван|покой|сакина)/i.test(low)) return "symbolic_shield_and_dhikr";
  if (/(воден.*часовник|клепсидр)/i.test(low)) return "symbolic_clepsydra_golden_drops";
  if (/(ифтар|полумесец.*фенер|рамадан.*поднос)/i.test(low)) return "symbolic_iftar_crescent_lantern";
  if (/(време|часовник|кратък|живот|смърт|зора|фаджр|изгрев)/i.test(low)) return "symbolic_hourglass_and_dawn";
  if (/(аманет|довери|честност|сандък)/i.test(low)) return "symbolic_amanah_cedar_chest";
  if (/(кандил|маслиново\s+масло|светилник|маслен)/i.test(low)) return "symbolic_olive_oil_lamp_ignite";
  if (/(корито|напояв|чучур|жажд|чист\s+извор)/i.test(low)) return "symbolic_stone_trough_spring";
  if (/(михраб.*фенер|издиг.*фенер|арк.*светлин)/i.test(low)) return "symbolic_mihrab_lantern_ascend";
  if (/(купол.*кандил|полилей|храмов\s+кандил)/i.test(low)) return "symbolic_qandil_dome_light";
  if (/(земзем|кладенец.*извор|блик.*вода)/i.test(low)) return "symbolic_zamzam_well_overflow";
  if (/(бахур|мабхара|благоухан|аромат.*уд)/i.test(low)) return "symbolic_mabkhara_oud_plume";
  if (/(мрамор.*шадраван|осмоъгъл.*фонтан|кристал.*шадраван)/i.test(low)) return "symbolic_octagonal_fountain_bloom";
  if (/(мед|лечеб|шифа|изцелен)/i.test(low)) return "symbolic_honey_healing_stream";
  if (/(кибла|слънчев.*часовник|посока.*намаз|компас)/i.test(low)) return "symbolic_qibla_sundial_alignment";
  if (/(астролаб|звездобр|орбит.*звезд|небосвод)/i.test(low)) return "symbolic_astrolabe_celestial_rings";
  if (/(михраб.*ниша|ниша.*кандил|светилник.*михраб)/i.test(low)) return "symbolic_mihrab_niche_qandil";
  if (/(саф.*килим|редица.*фенер|килим.*джами)/i.test(low)) return "symbolic_arch_saff_lantern_row";
  if (/(ибрик|меден.*съд|абдест.*вода|кристал.*струя)/i.test(low)) return "symbolic_copper_ibrik_mercy_stream";

  if (/(машраби|кедр.*решетк|слънчев.*решетк)/i.test(low)) return "symbolic_mashrabiya_sunbeam_lattice";
  if (/(куфич|свитък.*пергамент|ръкопис.*светлин)/i.test(low)) return "symbolic_kufic_scroll_illumination";
  if (/(оазис.*акведукт|оазис.*филиз)/i.test(low)) return "symbolic_oasis_aqueduct_bloom";
  if (/(мукарнас.*свод|звезд.*свод)/i.test(low)) return "symbolic_muqarnas_starlight_vault";
  if (/(златен.*купол.*мукарнас|купол.*мукарнас)/i.test(low)) return "symbolic_muqarnas_gold_dome";
  if (/(извор.*леген|мрамор.*леген.*ибрик)/i.test(low)) return "symbolic_ibrik_spring_basin";
  if (/(зелидж.*свод|осемлъч.*зелидж)/i.test(low)) return "symbolic_zellige_star_vault";
  if (/(замзам.*шадраван|мрамор.*замзам)/i.test(low)) return "symbolic_zamzam_marble_fountain";

  if (/(зелидж|мозайк.*звезд|тюркоаз.*плочк)/i.test(low)) return "symbolic_zellige_star_bloom";
  if (/(сребър.*ибрик|розов.*вода.*съд|сребър.*кан)/i.test(low)) return "symbolic_silver_ewer_purification";

  if (/(меридиан.*роза|астролаб.*роза)/i.test(low)) return "symbolic_astrolabe_meridian_rose";
  if (/(наров.*двор|наров.*цвят|наров.*фиданк)/i.test(low)) return "symbolic_pomegranate_courtyard_bloom";
  if (/(кобалт.*кандил|керамич.*кандил|керамич.*ламп)/i.test(low)) return "symbolic_ceramic_qandil_constellation";
  if (/(цитрус.*двор|цитрус.*фонтан|портокал.*двор)/i.test(low)) return "symbolic_citrus_courtyard_fountain";

  if (/(полилей|месингов.*полилей|вериг.*кандил)/i.test(low)) return "symbolic_brass_chandelier_constellation";
  if (/(саа.*зърн|мярка.*зърн|седем.*клас.*зърн|житн.*садака)/i.test(low)) return "symbolic_sadaqah_grain_abundance";
  if (/(куфическ.*пергамент|куфическ.*свитък|калиграф.*свитък)/i.test(low)) return "symbolic_kufic_vellum_scroll";
  if (/(сабил.*арк|сабил.*извор|мрамор.*сабил)/i.test(low)) return "symbolic_sabil_marble_arch_spring";

  if (/(кипарис.*двор|кипарис.*зора|кипарис.*фиданк)/i.test(low)) return "symbolic_cypress_courtyard_dawn";
  if (/(месингов.*дала|дала.*кахуа|кардамон.*кафе)/i.test(low)) return "symbolic_brass_dallah_barakah_hearth";
  if (/(маслинов.*клон|терас.*маслин|изгрев.*маслин)/i.test(low)) return "symbolic_olive_bough_sunrise_canopy";
  if (/(мабхара|благовон.*тамян|тамян.*жарав)/i.test(low)) return "symbolic_brass_mabkhara_fragrant_mist";

  if (/(седеф.*рахле|инкруст.*седеф|везна.*мизан.*арк)/i.test(low)) return "symbolic_mizan_balance_sanctuary";
  if (/(портокалов.*цвят|портокалов.*шадраван|бокал.*нар)/i.test(low)) return "symbolic_orange_blossom_fountain";
  if (/(вакъф.*свитък|кедров.*пулт|бронзов.*фанус)/i.test(low)) return "symbolic_waqf_illuminated_lectern";
  if (/(мирт.*двор|райхан.*двор|шамфъстък.*баклав|ментов.*чай.*поднос)/i.test(low)) return "symbolic_andalus_myrtle_fountain";
  if (/(кехлибар.*кандил|михраб.*кехлибар|кехлибар.*фитил)/i.test(low)) return "symbolic_amber_mihrab_qandil_bloom";
  if (/(мрамор.*сахн|дъжд.*сахн|вълн.*мрамор.*двор)/i.test(low)) return "symbolic_marble_sahn_rain_ripples";
  if (/(сулюс.*левха|златн.*левха|статив.*калиграф)/i.test(low)) return "symbolic_thuluth_easel_sanctuary";
  if (/(сребър.*часовник|слънчев.*часовник.*кибл|тюркоаз.*фенер|сусам.*геврек)/i.test(low)) return "symbolic_silver_sundial_meridian";
  if (/(дамаск.*фенер|дамаск.*фанус|желязн.*конзол)/i.test(low)) return "symbolic_damascus_fanous_archway";
  if (/(слънчев.*часовник|гномон|травертин.*меридиан)/i.test(low)) return "symbolic_travertine_sundial_meridian";

  if (/(оазис.*кладен|звезд.*кладен|кладен.*отраж)/i.test(low)) return "symbolic_oasis_well_starlight";
  if (/(пясъчник.*мангал|шафран.*жарав|искр.*мангал)/i.test(low)) return "symbolic_saffron_brazier_embers";
  if (/(шамса|злат.*медальон|андалус.*орнамент)/i.test(low)) return "symbolic_shamsa_lectern_illumination";
  if (/(астролаб|месингов.*астролаб|мишкат|бадем.*шербет)/i.test(low)) return "symbolic_brass_astrolabe_zenith";
  if (/(изумруд.*кандил|зелен.*кандил|окач.*кандил)/i.test(low)) return "symbolic_emerald_qandil_sanctuary";
  if (/(чешм.*абдест|абдест.*чешм|варовик.*чешм)/i.test(low)) return "symbolic_wudu_fountain_stream";

  if (/(кедров.*пясъч.*часов|пясъчен.*часовник.*двор|клепсидр.*пясък)/i.test(low)) return "symbolic_cedar_sand_clepsydra";
  if (/(тюркоаз.*фанус|мозаеч.*фанус|хибискус.*гараф)/i.test(low)) return "symbolic_turquoise_mosaic_fanous";

  if (/(меридиан.*сфер|месингов.*орер|армиляр.*сфер|катаиф.*шамфъстък)/i.test(low)) return "symbolic_brass_meridian_orrery";
  if (/(сапфир.*кандил|кобалт.*михраб|запал.*сапфир)/i.test(low)) return "symbolic_sapphire_mihrab_qandil";
  if (/(изумруд.*астролаб|армиларн.*сфер|маамул|наров.*сироп)/i.test(low)) return "symbolic_emerald_armillary_zenith";
  if (/(нефрит.*мишкат|нефрит.*фенер|двор.*нефрит)/i.test(low)) return "symbolic_jade_mishkat_courtyard_glow";

  if (/(лазур.*плоч|самарканд.*звезд|мозаеч.*статив)/i.test(low)) return "symbolic_samarkand_lapis_star_gilding";
  if (/(армилар|кайруан.*полилей|шафран.*мед.*самовар)/i.test(low)) return "symbolic_walnut_armillary_meridian";
  if (/(кибл.*армиляр|азимут.*кибл|шафран.*фурм|меджул.*шафран)/i.test(low)) return "symbolic_brass_qibla_armillary";
  if (/(изумруд.*фанус|дворен.*изумруд.*фенер|окач.*изумруд.*фанус)/i.test(low)) return "symbolic_emerald_courtyard_fanous";
  if (/(кордоб.*слънчев|слънчев.*гномон|шамфъстък.*халв|сусам.*халв)/i.test(low)) return "symbolic_cordoba_brass_sundial";
  if (/(кордоб.*кандил|полумесец.*кандил|мрамор.*кандил)/i.test(low)) return "symbolic_cordoba_crescent_qandil";
  if (/(бухар.*тюркоаз.*купол|пясъчник.*шпил|меден.*сусам.*халв)/i.test(low)) return "symbolic_bukhara_turquoise_dome_glow";
  if (/(кордоб.*кехлибар.*арк|дамаск.*кехлибар.*кандил|кордоб.*сулюс)/i.test(low)) return "symbolic_cordoba_amber_arch_radiance";

  if (/(кордов.*алабаст|алабастр.*арк|кордов.*халв)/i.test(low)) return "symbolic_cordoba_alabaster_archway";
  if (/(багдад.*астролаб|воден.*астролаб|алабастр.*фенер)/i.test(low)) return "symbolic_baghdad_astrolabe_meridian";
  if (/(фес.*воден.*астролаб|воден.*астролаб|бадем.*бриуат|меден.*бриуат)/i.test(low)) return "symbolic_fez_water_astrolabe";
  if (/(карауин.*фанус|бронз.*фанус.*карауин|осмоъгъл.*фанус)/i.test(low)) return "symbolic_qarawiyyin_bronze_fanous";
  if (/(алхамбр.*мукарнас|орехов.*макруд|фурмов.*макруд)/i.test(low)) return "symbolic_alhambra_muqarnas_arch";
  if (/(гранад.*квадрант|кибла.*квадрант|алхамбр.*кандил)/i.test(low)) return "symbolic_granada_brass_quadrant";

  if (/(фес.*октаграм|октаграм.*кедр|сфуф)/i.test(low)) return "symbolic_fez_cedar_octagram_arch";
  if (/(кайруан.*меридиан|фес.*изумруд.*кандил|магриб.*фолио)/i.test(low)) return "symbolic_qayrawan_meridian_sphere";

  if (/(гранад.*небесен.*глобус|небесен.*глобус|меридиан.*глобус)/i.test(low)) return "symbolic_granada_celestial_globe";
  if (/(кобалт.*кандил|алхамбр.*кобалт.*кандил)/i.test(low)) return "symbolic_alhambra_cobalt_qandil";

  if (/(самарканд.*секстант|меридиан.*секстант|улуг.*бег.*секстант)/i.test(low)) return "symbolic_samarkand_meridian_sextant";
  if (/(султан.*хасан.*кандил|мамлюк.*кандил|каирск.*кандил)/i.test(low)) return "symbolic_sultan_hassan_amber_qandil";
  if (/(дамаск.*слънчев.*часовник|омаяд.*слънчев|екваториал.*часовник)/i.test(low)) return "symbolic_damascus_equatorial_sundial";
  if (/(мескит.*полилей|кордоб.*бронз.*полилей)/i.test(low)) return "symbolic_cordoba_mezquita_chandelier";
  if (/(кайруан.*минбар|шамфъстък.*баклав|меден.*баклав)/i.test(low)) return "symbolic_qayrawan_teak_minbar_arch";
  if (/(самарканд.*секстант|кайруан.*полилей|меридиан.*секстант)/i.test(low)) return "symbolic_samarkand_brass_sextant";

  if (/(коня.*звезд|селджук.*арк|аджуа.*фурм)/i.test(low)) return "symbolic_konya_turquoise_star_arch";
  if (/(багдад.*армиляр|байт.*хикма|медин.*кандил)/i.test(low)) return "symbolic_baghdad_brass_armillary";

  if (/(нишапур.*торкветум|дамаск.*смокин.*маамул|смокин.*маамул)/i.test(low)) return "symbolic_nishapur_brass_torquetum";
  if (/(изник.*кандил|кобалт.*изник|истанбул.*кандил)/i.test(low)) return "symbolic_iznik_enamelled_qandil";

  if (/(мараге.*квадрант|ал-?кудс.*каак|йерусалим.*каак)/i.test(low)) return "symbolic_maragheh_mural_quadrant";
  if (/(ал-?кудс.*кандил|маслинов.*кандил|йерусалим.*кандил)/i.test(low)) return "symbolic_alquds_olive_qandil";

  if (/(толед.*астролаб|санаа.*сидр|сидр.*мед|кишр.*далла)/i.test(low)) return "symbolic_toledo_brass_astrolabe";
  if (/(тлемсен.*кандил|бронзов.*тлемсен|тюркоаз.*кандил)/i.test(low)) return "symbolic_tlemcen_bronze_qandil";
  if (/(палерм.*астролаб|одрин.*халв|бадем.*халв)/i.test(low)) return "symbolic_palermo_brass_astrolabe";
  if (/(одрин.*кандил|селимие.*кандил|лале.*кандил)/i.test(low)) return "symbolic_edirne_tulip_qandil";
  if (/(санджар.*армилар|маскат.*кахв|маскат.*лубан|халас.*фурм)/i.test(low)) return "symbolic_merv_sanjar_armillary";
  if (/(тебриз.*кандил|кобалтов.*кандил|синя.*джамия.*кандил)/i.test(low)) return "symbolic_tabriz_cobalt_qandil";

  if (/(фустат.*астролаб|тлемсен.*софр|бадем.*мед.*софр)/i.test(low)) return "symbolic_fustat_brass_astrolabe";
  if (/(тлемсен.*кехлибар.*кандил|подковообраз.*кедров.*кандил|кедров.*кандил)/i.test(low)) return "symbolic_tlemcen_amber_qandil";
  if (/(мерв.*армил|низва.*халв|оманск.*халв|низва.*кахв)/i.test(low)) return "symbolic_merv_brass_armillary";
  if (/(кутуби[йя].*кандил|маракеш.*кандил|шафран.*кандил)/i.test(low)) return "symbolic_marrakech_koutoubia_qandil";

  if (/(мерв.*везна|ал-?хазини|хидростат.*везна|шингет.*софр|сахар.*чай)/i.test(low)) return "symbolic_merv_wisdom_balance";
  if (/(йезд.*кандил|бадгир.*кандил|йезд.*тюркоаз)/i.test(low)) return "symbolic_yazd_turquoise_qandil";

  if (/(мардин.*часовник|воден.*часовник|артукид|харар.*софр|харар.*кишр)/i.test(low)) return "symbolic_mardin_water_clock";
  if (/(мултан.*кандил|кашигар.*кандил|мултан.*кобалт)/i.test(low)) return "symbolic_multan_cobalt_qandil";
  if (/(хива.*слънч|хива.*майолик|тарим.*софр|хадрам.*мед)/i.test(low)) return "symbolic_khiva_majolica_sundial";
  if (/(севил.*кандил|хиралд.*кандил|севил.*арк)/i.test(low)) return "symbolic_seville_bronze_qandil";
  if (/(рей.*секстант|худжанд|сивас.*самовар|сивас.*плоч|забид.*софр|забид.*кахв)/i.test(low)) return "symbolic_rayy_mural_sextant";
  if (/(занзибар.*кандил|корал.*кандил|занзибар.*арк)/i.test(low)) return "symbolic_zanzibar_coral_qandil";

  if (/(сивас.*слънч|сивас.*часовник|селджук.*меридиан|ламу.*софр|ламу.*кахав)/i.test(low)) return "symbolic_sivas_seljuk_sundial";
  if (/(сивас.*кандил|сивас.*тюркоаз)/i.test(low)) return "symbolic_sivas_turquoise_qandil";
  if (/(самара.*азимут|малвия.*часов|амася.*самовар|балх.*плоч|балх.*мусхаф|килуа.*софр|килуа.*кахв)/i.test(low)) return "symbolic_samarra_malwiya_dial";
  if (/(килуа.*кандил|хусуни.*кандил|корал.*купол.*килуа)/i.test(low)) return "symbolic_kilwa_coral_qandil";

  switch (action) {
    case "share_gaziantep_kahwa_brother":
      return "symbolic_nakhchivan_turquoise_astrolabe";
    case "hoist_taza_bronze_qandil":
      return "symbolic_taza_bronze_qandil";
    case "share_kazan_tea_brother":
      return "symbolic_turkistan_timurid_astrolabe";
    case "hoist_golconda_deccan_qandil":
      return "symbolic_golconda_deccan_qandil";
    case "share_travnik_kahwa_brother":
      return "symbolic_kayseri_tufa_astrolabe";
    case "hoist_bijapur_dome_qandil":
      return "symbolic_bijapur_dome_qandil";
    case "share_berat_kahwa_brother":
      return "symbolic_diyarbakir_basalt_sundial";
    case "hoist_thatta_kashi_qandil":
      return "symbolic_thatta_kashi_qandil";
    case "share_srinagar_kahwa_brother":
      return "symbolic_bidar_bidri_astrolabe";
    case "hoist_sheki_shebeke_qandil":
      return "symbolic_sheki_shebeke_qandil";
    case "share_prizren_halva_brother":
      return "symbolic_erzurum_basalt_quadrant";
    case "hoist_sfax_qandil_hoist":
      return "symbolic_sfax_aghlabid_qandil";
    case "share_sohar_halwa_brother":
      return "symbolic_ghazni_marble_astrolabe";
    case "hoist_tetouan_qandil_hoist":
      return "symbolic_tetouan_turquoise_qandil";
    case "share_shibam_qishr_brother":
      return "symbolic_divrigi_sandstone_sundial";
    case "hoist_nablus_qandil_hoist":
      return "symbolic_nablus_olive_qandil";
    case "share_mostar_sofra_brother":
      return "symbolic_qazvin_meridian_ring";
    case "hoist_tunis_zaytuna_qandil":
      return "symbolic_tunis_zaytuna_qandil";
    case "share_kilwa_qahwa_brother":
      return "symbolic_samarra_malwiya_dial";
    case "hoist_kilwa_qandil_hoist":
      return "symbolic_kilwa_coral_qandil";
    case "share_kano_ginger_brother":
      return "symbolic_balkh_lapis_astrolabe";
    case "hoist_meknes_qandil_hoist":
      return "symbolic_meknes_emerald_qandil";
    case "share_lamu_kahawa_brother":
      return "symbolic_sivas_seljuk_sundial";
    case "hoist_sivas_qandil_hoist":
      return "symbolic_sivas_turquoise_qandil";
    case "share_zabid_qahwa_brother":
      return "symbolic_rayy_mural_sextant";
    case "hoist_zanzibar_qandil_hoist":
      return "symbolic_zanzibar_coral_qandil";
    case "share_tarim_sidr_brother":
      return "symbolic_khiva_majolica_sundial";
    case "hoist_seville_qandil_hoist":
      return "symbolic_seville_bronze_qandil";
    case "share_harar_qishr_brother":
      return "symbolic_mardin_water_clock";
    case "hoist_multan_qandil_hoist":
      return "symbolic_multan_cobalt_qandil";
    case "share_nizwa_halwa_brother":
      return "symbolic_merv_brass_armillary";
    case "hoist_marrakech_qandil_hoist":
      return "symbolic_marrakech_koutoubia_qandil";
    case "share_chinguetti_tea_brother":
      return "symbolic_merv_wisdom_balance";
    case "hoist_yazd_qandil_hoist":
      return "symbolic_yazd_turquoise_qandil";
    case "share_tlemcen_almond_brother":
      return "symbolic_fustat_brass_astrolabe";
    case "hoist_tlemcen_qandil_hoist":
      return "symbolic_tlemcen_amber_qandil";
    case "share_edirne_halva_brother":
      return "symbolic_palermo_brass_astrolabe";
    case "hoist_edirne_tulip_qandil_hoist":
      return "symbolic_edirne_tulip_qandil";
    case "share_muscat_kahwa_sofra_brother":
      return "symbolic_merv_sanjar_armillary";
    case "hoist_tabriz_cobalt_qandil_hoist":
      return "symbolic_tabriz_cobalt_qandil";
    case "share_sanaa_sidr_sofra_brother":
      return "symbolic_toledo_brass_astrolabe";
    case "hoist_tlemcen_bronze_qandil_hoist":
      return "symbolic_tlemcen_bronze_qandil";
    case "share_alquds_kaak_brother":
      return "symbolic_maragheh_mural_quadrant";
    case "hoist_alquds_olive_qandil_hoist":
      return "symbolic_alquds_olive_qandil";
    case "share_damascus_pistachio_brother":
      return "symbolic_damascus_equatorial_sundial";
    case "hoist_cordoba_mezquita_chandelier_hoist":
      return "symbolic_cordoba_mezquita_chandelier";
    case "share_damascus_fig_maamoul_brother":
      return "symbolic_nishapur_brass_torquetum";
    case "hoist_iznik_qandil_sanctuary_act":
      return "symbolic_iznik_enamelled_qandil";
    case "share_medina_ajwa_sofra_brother":
      return "symbolic_konya_turquoise_star_arch";
    case "hoist_medina_qandil_winch_act":
      return "symbolic_baghdad_brass_armillary";
    case "share_damascus_maamoul_brother":
      return "symbolic_qayrawan_equatorial_ring";
    case "hoist_qayrawan_qandil_pulley":
      return "symbolic_qayrawan_amber_qandil";
    case "share_baklava_sofra_brother":
      return "symbolic_qayrawan_teak_minbar_arch";
    case "hoist_qayrawan_chandelier_act":
      return "symbolic_samarkand_brass_sextant";
    case "share_samarkand_apricot_brother":
      return "symbolic_samarkand_meridian_sextant";
    case "hoist_sultan_hassan_qandil_hoist":
      return "symbolic_sultan_hassan_amber_qandil";
    case "share_maqrud_pastry_brother":
      return "symbolic_granada_celestial_globe";
    case "hoist_alhambra_qandil_hoist":
      return "symbolic_alhambra_cobalt_qandil";
    case "share_fez_sfouf_brother":
      return "symbolic_fez_cedar_octagram_arch";
    case "hoist_fez_emerald_qandil_act":
      return "symbolic_qayrawan_meridian_sphere";
    case "share_maqrud_sofra_brother":
      return "symbolic_alhambra_muqarnas_arch";
    case "hoist_alhambra_qandil_act":
      return "symbolic_granada_brass_quadrant";
    case "share_almond_briouat_brother":
      return "symbolic_fez_water_astrolabe";
    case "hoist_qarawiyyin_fanous_hoist":
      return "symbolic_qarawiyyin_bronze_fanous";
    case "share_cordoba_halwa_brother":
      return "symbolic_cordoba_alabaster_archway";
    case "raise_alabaster_mihrab_lantern_act":
      return "symbolic_baghdad_astrolabe_meridian";
    case "share_pistachio_halwa_brother":
      return "symbolic_cordoba_brass_sundial";
    case "hoist_cordoba_qandil_crane":
      return "symbolic_cordoba_crescent_qandil";
    case "share_saffron_dates_brother":
      return "symbolic_brass_qibla_armillary";
    case "raise_emerald_fanous_post":
      return "symbolic_emerald_courtyard_fanous";
    case "share_honey_halwa_brother":
      return "symbolic_bukhara_turquoise_dome_glow";
    case "hoist_damascus_amber_qandil_scene":
      return "symbolic_cordoba_amber_arch_radiance";
    case "share_saffron_honey_figs_brother":
      return "symbolic_walnut_armillary_meridian";
    case "hoist_qayrawan_lantern_courtyard":
      return "symbolic_samarkand_lapis_star_gilding";
    case "share_fig_maamoul_brother":
      return "symbolic_emerald_armillary_zenith";
    case "kindle_jade_mishkat_arch":
      return "symbolic_jade_mishkat_courtyard_glow";
    case "share_pistachio_qatayef_brother":
      return "symbolic_brass_meridian_orrery";
    case "kindle_sapphire_qandil_pedestal":
      return "symbolic_sapphire_mihrab_qandil";
    case "share_almond_sharbat_dates_brother":
      return "symbolic_brass_astrolabe_zenith";
    case "suspend_amber_mishkat_courtyard":
      return "symbolic_shamsa_lectern_illumination";
    case "share_hibiscus_carafe_brother":
      return "symbolic_cedar_sand_clepsydra";
    case "kindle_turquoise_fanous_pedestal":
      return "symbolic_turquoise_mosaic_fanous";
    case "share_cardamom_elixir_brother":
      return "symbolic_emerald_qandil_sanctuary";
    case "carve_cedar_mihrab_easel":
      return "symbolic_wudu_fountain_stream";
    case "share_chamomile_tea_brother":
      return "symbolic_damascus_fanous_archway";
    case "gild_mushaf_scriptorium_desk":
      return "symbolic_travertine_sundial_meridian";
    case "share_spearmint_tea_brother":
      return "symbolic_oasis_well_starlight";
    case "gild_kufic_folio_desk":
      return "symbolic_saffron_brazier_embers";
    case "share_warm_kaak_samovar_brother":
      return "symbolic_silver_sundial_meridian";
    case "hang_turquoise_mosaic_qandil_dusk":
      return "symbolic_thuluth_easel_sanctuary";
    case "share_barley_broth_brother":
      return "symbolic_amber_mihrab_qandil_bloom";
    case "open_inlaid_qibla_compass_pedestal":
      return "symbolic_marble_sahn_rain_ripples";
    case "share_mint_tea_pistachio_brother":
      return "symbolic_andalus_myrtle_fountain";
    case "kindle_andalus_bronze_fanous_night":
      return "symbolic_waqf_illuminated_lectern";
    case "share_pomegranate_goblet_brother":
      return "symbolic_orange_blossom_fountain";
    case "inlay_mother_of_pearl_rahle_craft":
      return "symbolic_mizan_balance_sanctuary";
    case "share_mint_tea_brother":
      return "symbolic_olive_bough_sunrise_canopy";
    case "kindle_sanctuary_mabkhara_brazier":
      return "symbolic_brass_mabkhara_fragrant_mist";
    case "share_hospitality_fig_platter_brother":
      return "symbolic_citrus_courtyard_fountain";
    case "carve_sandstone_rosette_niche":
      return "symbolic_ceramic_qandil_constellation";
    case "share_cardamom_qahwa_brother":
      return "symbolic_brass_dallah_barakah_hearth";
    case "hoist_sanctuary_lantern_winch":
      return "symbolic_cypress_courtyard_dawn";
    case "share_hospitality_tea_brother":
      return "symbolic_sabil_marble_arch_spring";
    case "tend_courtyard_olive_qandil":
      return "symbolic_kufic_vellum_scroll";
    case "lower_sanctuary_chandelier_chain":
      return "symbolic_brass_chandelier_constellation";
    case "share_honey_milk_goblet_brother":
      return "symbolic_sadaqah_grain_abundance";
    case "share_hospitality_honey_milk_brother":
      return "symbolic_pomegranate_courtyard_bloom";
    case "kindle_courtyard_olive_brazier":
      return "symbolic_astrolabe_meridian_rose";
    case "calibrate_brass_astrolabe_sky":
      return "symbolic_zellige_star_bloom";
    case "share_charity_bread_brother":
      return "symbolic_silver_ewer_purification";
    case "share_dates_milk_brother":
      return "symbolic_zamzam_marble_fountain";
    case "kindle_mihrab_three_lamp":
      return "symbolic_zellige_star_vault";
    case "share_hospitality_lentil_brother":
      return "symbolic_ibrik_spring_basin";
    case "hang_sanctuary_star_qandil":
      return "symbolic_muqarnas_gold_dome";
    case "share_charity_bowl_brother":
      return "symbolic_oasis_aqueduct_bloom";
    case "kindle_sanctuary_beacon_torch":
      return "symbolic_muqarnas_starlight_vault";
    case "pour_sanctuary_oil_cruet":
      return "symbolic_mashrabiya_sunbeam_lattice";
    case "hang_traveler_sabil_skin":
      return "symbolic_kufic_scroll_illumination";
    case "polish_sanctuary_candelabra":
      return "symbolic_qibla_sundial_meridian";
    case "offer_iftar_dates_brother":
      return "symbolic_garden_water_aqueduct";
    case "spread_courtyard_saff_runner":
      return "symbolic_arch_saff_lantern_row";
    case "hoist_courtyard_cistern_bucket":
      return "symbolic_copper_ibrik_mercy_stream";
    case "place_mushaf_on_rahle_scene":
      return "symbolic_rahle_mushaf_bloom";
    case "pass_lantern_to_brother":
      return "symbolic_lantern_constellation";
    case "unroll_saff_prayer_runner":
      return "symbolic_saff_lantern_arcade";
    case "pour_hospitality_rosewater_bowl":
      return "symbolic_octagonal_fountain_bloom";
    case "tend_jasmine_courtyard_ewer":
      return "symbolic_olive_sapling_barakah";
    case "balance_honest_mizan_beam":
      return "symbolic_astrolabe_celestial_align";
    case "polish_mihrab_brass_lamp":
      return "symbolic_arch_dividers_blueprint";
    case "lower_courtyard_pool_lantern":
      return "symbolic_qibla_compass_meridian";
    case "carve_mihrab_cedar_panel":
      return "symbolic_minaret_fajr_beacon";
    case "present_sadaqah_gift_parcel":
      return "symbolic_shadirvan_water_barakah";
    case "pour_zamzam_copper_goblet_scene":
      return "symbolic_zamzam_copper_fountain_stream";
    case "serve_imaret_charity_broth":
      return "symbolic_iftar_crescent_lantern";
    case "carve_sanctuary_cedar_star":
      return "symbolic_clepsydra_golden_drops";
    case "align_qibla_pedestal_compass":
      return "symbolic_mihrab_crescent_qandil_constellation";
    case "read_open_quran":
    case "open_chest_of_ilm":
      return "symbolic_mushaf_light";
    case "unlock_open_door":
    case "close_door_fitnah":
    case "walk_to_light":
    case "choose_straight_path":
    case "clear_straight_waymarker":
    case "remove_harm_from_path":
      return "symbolic_unlock_sanctuary_gate";
    case "break_sin_chains":
      return "symbolic_chains_shatter";
    case "weigh_deeds_scale":
      return "symbolic_scale_mizan";
    case "plant_seed_grow_tree":
    case "shelter_tender_sapling":
    case "give_sadaqah":
    case "secret_sadaqah_night":
    case "honor_parents_care":
      return "symbolic_seed_to_olive_tree";
    case "serve_hospitality_dates":
      return "symbolic_honey_healing_stream";
    case "shield_deflect_trials":
    case "steady_heart_storm":
    case "calm_anger_breathe":
    case "guard_tongue_silence":
    case "pray_salah_sujood":
    case "tie_camel_tawakkul_peg":
    case "fold_prayer_mat_gratitude":
    case "steady_mountain_staff_ascent":
      return "symbolic_fortress_shield";
    case "guard_iman_lantern_wind":
    case "kindle_tiered_fanous_steps":
      return "symbolic_qandil_dome_light";
    case "race_time_hourglass":
    case "wake_fajr_dawn":
    case "tadabbur_starry_sky":
    case "carry_lantern_darkness":
      return "symbolic_hourglass_and_dawn";
    case "perform_wudu_wash":
      return "symbolic_fountain_mercy";
    case "knock_mercy_gate":
      return "symbolic_unlock_sanctuary_gate";
    case "share_water_charity":
      return "symbolic_well_living_water";
    case "bow_shukr_gratitude":
      return "symbolic_storm_to_sunlight";
    case "light_fajr_lantern_path":
    case "tend_mosque_courtyard_lamp":
      return "symbolic_crescent_minaret_rise";
    case "comfort_grieving_brother":
    case "share_brother_burden":
    case "carry_burden_to_relief":
    case "raise_hands_dua":
    case "purify_heart_clarity":
    default:
      return "symbolic_storm_to_sunlight";
  }
}

/**
 * Semantic Bulgarian & Islamic verb/action resolver.
 * Guarantees that when the narrator talks about DOING something, the scene performs THAT EXACT THING!
 */
export function resolveRealActionForScene(params: {
  aiAction?: string;
  spokenText?: string;
  actionSummaryBg?: string;
  headlineTop?: string;
  headlineAccent?: string;
  actorId?: string;
  template?: string;
  titleText?: string;
  sceneIndex?: number;
  prevAction?: RealActionId;
}): RealActionId {
  const {
    aiAction,
    spokenText = "",
    actionSummaryBg = "",
    headlineTop = "",
    headlineAccent = "",
    actorId,
    template,
    titleText,
    sceneIndex = 0,
    prevAction,
  } = params;

  const symbolicOnly = requiresSymbolicOnlyAction(
    spokenText,
    titleText,
    `${headlineTop} ${headlineAccent}`,
  );
  const txt = `${spokenText} ${actionSummaryBg} ${headlineTop} ${headlineAccent}`.toLowerCase();

  // 1. Honor valid AI-directed realAction first (after enforcing Prophet/Angel safety)
  if (aiAction && (ALL_REAL_ACTIONS as string[]).includes(aiAction)) {
    const valid = aiAction as RealActionId;
    return symbolicOnly ? mapToSymbolicEquivalent(valid, txt) : valid;
  }

  // 2. Rich semantic verb & concept matcher (ordered from most concrete physical verbs -> broader themes)
  let matched: RealActionId | null = null;

  if (/(рахл|поставя.*мусхаф|поставя.*коран|place.*mushaf.*rahle)/i.test(txt)) {
    matched = "place_mushaf_on_rahle_scene";
  } else if (/(подай.*фенер|предава.*фенер|сподел.*фенер.*брат|pass.*lantern.*brother)/i.test(txt)) {
    matched = "pass_lantern_to_brother";
  } else if (/(сафф|разгъва.*килим|редиц.*намаз|unroll.*saff)/i.test(txt)) {
    matched = "unroll_saff_prayer_runner";
  } else if (/(розов.*вод|ибрик.*розов|благоухан.*съд|rosewater.*bowl)/i.test(txt)) {
    matched = "pour_hospitality_rosewater_bowl";
  } else if (/(утеши.*брат|скръб.*брат|подкрепи.*скърб|ръка.*рамото|comfort.*brother)/i.test(txt)) {
    matched = "comfort_grieving_brother";
  } else if (/(дворен.*светилник|фитил.*лампа|поддържа.*светилник|tend.*courtyard.*lamp)/i.test(txt)) {
    matched = "tend_mosque_courtyard_lamp";
  } else if (/(сподели.*тежест|подкрепи.*брат|помогни.*товар|облекчи.*грижа.*брат|share.*burden)/i.test(txt)) {
    matched = "share_brother_burden";
  } else if (/(запали.*фенер|фаджр.*фенер|освети.*пътеката|дворен.*фенер|light.*fajr.*lantern)/i.test(txt)) {
    matched = "light_fajr_lantern_path";
  } else if (/(укреп.*фиданк|пази.*фиданк|заслон.*вятър|shelter.*sapling)/i.test(txt)) {
    matched = "shelter_tender_sapling";
  } else if (/(пътепоказат|изчист.*пясък|камък.*път|clear.*waymarker)/i.test(txt)) {
    matched = "clear_straight_waymarker";
  } else if (/(напои.*жад|чаша\s+вода.*садака|дари.*вода|вода.*пътник|кладенец.*садака)/i.test(txt)) {
    matched = "share_water_charity";
  } else if (/(шукр|благодарн.*аллах|благодари.*аллах|благодарно\s+сърце)/i.test(txt)) {
    matched = "bow_shukr_gratitude";
  } else   if (/(почук.*врат|чука.*врат|врата.*милост|knock.*gate|knock.*door)/i.test(txt)) {
    matched = "knock_mercy_gate";
  } else if (/(абдест|уду|изми|измив|мие|вода|чешм|извор|чистот)/i.test(txt)) {
    matched = "perform_wudu_wash";
  } else if (/(скрита\s+садака|тайна\s+милостиня|тайно\s+дари|лявата.*дясната)/i.test(txt)) {
    matched = "secret_sadaqah_night";
  } else if (/(затвори\s+врата|отдалечи.*фитна|стой\s+далеч\s+от\s+харам|прегради\s+пътя)/i.test(txt)) {
    matched = "close_door_fitnah";
  } else if (/(звезди|небесата\s+и\s+земята|размишл|тадаббур|знаменията\s+във\s+вселената)/i.test(txt)) {
    matched = "tadabbur_starry_sky";
  } else if (/(непоколебим.*буря|устойчив.*вятър|твърдо\s+сърце\s+сред)/i.test(txt)) {
    matched = "steady_heart_storm";
  } else if (/(гняв|яд|ядос|разгнев|сдърж|избухн|гнев)/i.test(txt)) {
    matched = "calm_anger_breathe";
  } else if (/(език|клевет|одум|обид|псув|мълчани|говори добро|пази езика|лоша дума)/i.test(txt)) {
    matched = "guard_tongue_silence";
  } else if (/(родител|майк|бащ|възрастн|уважени към|гриж.*родител)/i.test(txt)) {
    matched = "honor_parents_care";
  } else if (/(фаджр|събуд|стани рано|сутреш|зора|тахаджуд|нощна молитва|сън)/i.test(txt)) {
    matched = "wake_fajr_dawn";
  } else if (/(суджуд|руку|намаз|поклон|моли се на килим|коленич|джамия.*молитв)/i.test(txt)) {
    matched = "pray_salah_sujood";
  } else if (/(садака|милостиня|дари|дарени|нахрани|помогн|беден|бедн|нуждаещ|щедрост|подай ръка)/i.test(txt)) {
    matched = "give_sadaqah";
  } else if (/(помир|прости|прошк.*брат|братств|сдобр|единств|прегърн|подад.*ръка)/i.test(txt)) {
    matched = "reconcile_two_brothers";
  } else if (/(коран|чете|прочет|аят|сура|книга|знание|учи|сунна|отвори книга|страниц)/i.test(txt)) {
    matched = "read_open_quran";
  } else if (/(вериг|окови|разкъс)/i.test(txt)) {
    matched = "break_sin_chains";
  } else if (/(време|часовник|кратък|живот.*миг|смърт|бързай|отлагай|утре|минута)/i.test(txt)) {
    matched = "race_time_hourglass";
  } else if (/(освобод|покаяни|тауба|навик|грях|страст)/i.test(txt)) {
    matched = "break_sin_chains";
  } else if (/(врата|ключ|отвори|порта|изход|затворен|отключ|влезе|джамия)/i.test(txt)) {
    matched = "unlock_open_door";
  } else if (/(тежест|товар|гриж|мък|страдани|болка|трудност|облекчени|упован|тауаккул)/i.test(txt)) {
    matched = "carry_burden_to_relief";
  } else if (/(щит|защит|шейтан|изкушени|зло|враг|търпени|сабър|сабр|устояв|изпитани)/i.test(txt)) {
    matched = "shield_deflect_trials";
  } else if (/(семе|засад|дърво|плод|барака|расте|ризк|препитани|градин)/i.test(txt)) {
    matched = "plant_seed_grow_tree";
  } else if (/(стъпал|изкач|връх|степен|усилие|първо|второ|трето|стъпк|постоянств|стрем)/i.test(txt)) {
    matched = "climb_ascending_steps";
  } else if (/(везна|мизан|дела|съден ден|справедлив|натеж|стойност)/i.test(txt)) {
    matched = "weigh_deeds_scale";
  } else if (/(кръстопът|избор|решени|заблуд|отклони|дунйа.*ахира|сравн|два пътя)/i.test(txt)) {
    matched = "choose_straight_path";
  } else if (/(дуа|молба|моли|зов|призов|изпрос|вдигн.*ръц|прошка|истигфар|небе)/i.test(txt)) {
    matched = "raise_hands_dua";
  } else if (/(разговор|съвет|напомн|обясн|попита|отговор|хората|приятел)/i.test(txt)) {
    matched = "two_people_advising";
  } else if (/(фенер|нощ|тъмнин|мрак|освети)/i.test(txt)) {
    matched = "carry_lantern_darkness";
  } else if (/(сърц|пречист|искрен|ихляс|покой|сакина|спокой|зикр|субханаллах|алхамдулиллах|светлин)/i.test(txt)) {
    matched = "purify_heart_clarity";
  } else if (/(върви|крачи|път|сират|следвай|напътстви|отиде)/i.test(txt)) {
    matched = "walk_to_light";
  }

  // 3. Fallback from blueprint actorId or template if text was very abstract
  if (!matched && actorId) {
    const actorMap: Record<string, RealActionId> = {
      sujood_tranquility: "pray_salah_sujood",
      sujood_bowing: "pray_salah_sujood",
      making_dua_skyward: "raise_hands_dua",
      raising_hands_dua: "raise_hands_dua",
      helping_giving_sadaqah: "give_sadaqah",
      reading_quran_seated: "read_open_quran",
      entering_mosque_arch: "unlock_open_door",
      climbing_mountain_steps: "climb_ascending_steps",
      planting_seed_tree: "plant_seed_grow_tree",
      breaking_sin_chains: "break_sin_chains",
      shield_blocking_darkness: "shield_deflect_trials",
      carrying_lantern_night: "carry_lantern_darkness",
      reconciling_two_brothers: "reconcile_two_brothers",
      two_people_talking: "two_people_advising",
      standing_before_scales: "weigh_deeds_scale",
      wiping_darkness_to_light: "purify_heart_clarity",
      crossroads_decision: "choose_straight_path",
      standing_crossroads: "choose_straight_path",
      walk_across_scene: "walk_to_light",
      walking_forward: "walk_to_light",
    };
    matched = actorMap[actorId] || null;
  }

  if (!matched && template) {
    const tplMap: Record<string, RealActionId> = {
      balance_scale: "weigh_deeds_scale",
      believer_sujood_peace: "pray_salah_sujood",
      believer_dua_hands: "raise_hands_dua",
      believer_crossroads: "choose_straight_path",
      believer_walking_path: "walk_to_light",
      shield_protection: "shield_deflect_trials",
      path_journey: "walk_to_light",
      hourglass_time: "race_time_hourglass",
      open_book_rays: "read_open_quran",
      dhikr_ripples: "purify_heart_clarity",
      comparison_split: "choose_straight_path",
      steps_ladder: "climb_ascending_steps",
      compass_qibla: "choose_straight_path",
      seed_to_tree: "plant_seed_grow_tree",
      key_door: "unlock_open_door",
      chain_break: "break_sin_chains",
      heart_clarity: "purify_heart_clarity",
      light_from_darkness: "carry_lantern_darkness",
    };
    matched = tplMap[template] || null;
  }

  // 4. Final varied fallback if still unmatched
  if (!matched) {
    const fallbackPool: RealActionId[] = [
      "walk_to_light",
      "raise_hands_dua",
      "read_open_quran",
      "carry_lantern_darkness",
      "climb_ascending_steps",
      "unlock_open_door",
      "purify_heart_clarity",
      "plant_seed_grow_tree",
    ];
    matched = fallbackPool[sceneIndex % fallbackPool.length];
  }

  // 5. Enforce Prophet/Angel symbolic safety
  if (symbolicOnly) {
    matched = mapToSymbolicEquivalent(matched, txt);
    if (matched === prevAction) {
      const alt = SYMBOLIC_REAL_ACTIONS.filter((a) => a !== prevAction);
      matched = alt[sceneIndex % alt.length];
    }
    return matched;
  }

  return matched;
}

// ============================================================================
// MATH & EASING HELPERS
// ============================================================================
function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}
/** C2 quintic smootherstep (f'=f''=0 at 0 & 1; zero acceleration jerk jump at 0.5) */
function easeInOutCubic(t: number): number {
  // C2-continuous quintic smootherstep (zero acceleration/jerk snaps at phase boundaries)
  return smoothstep(t);
}
function sinBell2(u: number): number {
  const s = Math.sin(clamp01(u) * Math.PI);
  return s * s;
}
function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
/** Exact zero-velocity physical underdamped harmonic spring: x(0)=0, x'(0)=0, settles to 1.0 */
export function dampedSpringFromRest(t: number, damping: number, omega: number): number {
  if (t <= 0) return 0;
  return 1 - Math.exp(-damping * t) * (Math.cos(omega * t) + (damping / omega) * Math.sin(omega * t));
}
/** C∞ smooth 3D-feel horizontal body turn pivot (eliminates 1-frame 180° mirror flips). */
export function computeSmoothFacingTurn(
  fromFacing: 1 | -1,
  toFacing: 1 | -1,
  u01: number,
): { facing: 1 | -1; turnScaleX: number } {
  if (fromFacing === toFacing) return { facing: toFacing, turnScaleX: 1 };
  const u = smoothstep(clamp01(u01));
  const cosPi = Math.cos(u * Math.PI);
  // C∞ foreshortening: 1.0 at u=0 -> 0.24 at u=0.5 -> 1.0 at u=1.0 (zero corner kink)
  const turnScaleX = 0.24 + 0.76 * (cosPi * cosPi);
  const facing: 1 | -1 = u < 0.5 ? fromFacing : toFacing;
  return { facing, turnScaleX };
}

function drawRoundedRect(ctx: any, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawPointedArchPath(ctx: any, cx: number, bottomY: number, width: number, height: number) {
  const hw = width / 2;
  const springY = bottomY - height * 0.58;
  const topY = bottomY - height;
  ctx.beginPath();
  ctx.moveTo(cx - hw, bottomY);
  ctx.lineTo(cx - hw, springY);
  ctx.quadraticCurveTo(cx - hw, topY + height * 0.14, cx, topY);
  ctx.quadraticCurveTo(cx + hw, topY + height * 0.14, cx + hw, springY);
  ctx.lineTo(cx + hw, bottomY);
}

// ============================================================================
// 2-BONE ARTICULATED 2D FACELESS SILHOUETTE KINEMATIC RIG (100% SALAFI HALAL)
// ============================================================================

/**
 * Angles are in radians in local facing space (facing = +1 means looking right):
 * - Limb angle 0 = straight down (+Y), positive = swinging forward (+X), negative = backward (-X).
 * - Knee bend >= 0 bends the shin backward naturally (human knee!).
 * - Elbow bend >= 0 bends the forearm forward/upward naturally (human elbow!).
 */
export interface PoseRig {
  /** Pelvis drop downward from standing hip height (0 = standing, 38 = kneel, 62 = seated, 78 = sujood) */
  pelvisDrop: number;
  /** Pelvis horizontal shift */
  pelvisShiftX: number;
  /** Spine forward lean in radians (0 = upright, +0.35 = hunched, +1.40 = ruku 90°, +1.85 = sujood) */
  torsoLean: number;
  /** Head additional nod/tilt in radians (+ = look down, - = look up skyward) */
  headTilt: number;
  /** Left (back) leg upper hip angle & knee bend */
  lHip: number;
  lKnee: number;
  /** Right (front) leg upper hip angle & knee bend */
  rHip: number;
  rKnee: number;
  /** Left (back) arm shoulder angle & elbow bend */
  lShoulder: number;
  lElbow: number;
  /** Right (front) arm shoulder angle & elbow bend */
  rShoulder: number;
  rElbow: number;
  /** Robe hem trail sway (-1..1) & stride flare (0..1) */
  robeTrail: number;
  robeFlare: number;
  /** Subtle ribcage breath lift (px) */
  breath: number;
}

export interface ComputedSkeleton {
  pelvis: { x: number; y: number };
  chest: { x: number; y: number };
  shoulderL: { x: number; y: number };
  shoulderR: { x: number; y: number };
  neck: { x: number; y: number };
  head: { x: number; y: number };
  lKnee: { x: number; y: number };
  lFoot: { x: number; y: number };
  rKnee: { x: number; y: number };
  rFoot: { x: number; y: number };
  lElbow: { x: number; y: number };
  lHand: { x: number; y: number };
  rElbow: { x: number; y: number };
  rHand: { x: number; y: number };
}

export const POSE_STAND_IDLE: PoseRig = {
  pelvisDrop: 0,
  pelvisShiftX: 0,
  torsoLean: 0.03,
  headTilt: 0,
  lHip: -0.07,
  lKnee: 0.06,
  rHip: 0.08,
  rKnee: 0.05,
  lShoulder: -0.14,
  lElbow: 0.25,
  rShoulder: 0.14,
  rElbow: 0.28,
  robeTrail: 0,
  robeFlare: 0.1,
  breath: 0,
};

export const POSE_DUA_RAISED: PoseRig = {
  pelvisDrop: 2,
  pelvisShiftX: 0,
  torsoLean: -0.06,
  headTilt: -0.26,
  lHip: -0.08,
  lKnee: 0.08,
  rHip: 0.1,
  rKnee: 0.08,
  lShoulder: 0.72,
  lElbow: 1.05,
  rShoulder: 0.92,
  rElbow: 1.08,
  robeTrail: 0,
  robeFlare: 0.12,
  breath: 2,
};

export const POSE_RUKU_BOW: PoseRig = {
  pelvisDrop: 8,
  pelvisShiftX: -14,
  torsoLean: 1.45,
  headTilt: -0.18,
  lHip: -0.06,
  lKnee: 0.08,
  rHip: 0.08,
  rKnee: 0.08,
  lShoulder: -0.44,
  lElbow: 0.08,
  rShoulder: -0.36,
  rElbow: 0.08,
  robeTrail: -0.12,
  robeFlare: 0.14,
  breath: 0,
};

export const POSE_KNEEL_TASHAAHUD: PoseRig = {
  pelvisDrop: 66,
  pelvisShiftX: -8,
  torsoLean: 0.06,
  headTilt: 0.14,
  lHip: 1.12,
  lKnee: 2.62,
  rHip: 1.22,
  rKnee: 2.68,
  lShoulder: 0.24,
  lElbow: 0.65,
  rShoulder: 0.34,
  rElbow: 0.68,
  robeTrail: -0.1,
  robeFlare: 0.26,
  breath: 0,
};

export const POSE_SUJOOD: PoseRig = {
  pelvisDrop: 44,
  pelvisShiftX: -24,
  torsoLean: 1.92,
  headTilt: 0.10,
  lHip: 0.56,
  lKnee: 2.15,
  rHip: 0.64,
  rKnee: 2.22,
  lShoulder: 0.28,
  lElbow: 0.52,
  rShoulder: 0.36,
  rElbow: 0.58,
  robeTrail: -0.20,
  robeFlare: 0.30,
  breath: 0,
};

export const POSE_SIT_READ: PoseRig = {
  pelvisDrop: 68,
  pelvisShiftX: -6,
  torsoLean: 0.18,
  headTilt: 0.30,
  lHip: 1.15,
  lKnee: 2.60,
  rHip: 1.26,
  rKnee: 2.65,
  lShoulder: 0.44,
  lElbow: 0.92,
  rShoulder: 0.68,
  rElbow: 0.88,
  robeTrail: 0,
  robeFlare: 0.32,
  breath: 0,
};

export const POSE_HUNCHED_BURDEN: PoseRig = {
  pelvisDrop: 14,
  pelvisShiftX: 4,
  torsoLean: 0.48,
  headTilt: 0.36,
  lHip: -0.22,
  lKnee: 0.38,
  rHip: 0.32,
  rKnee: 0.32,
  lShoulder: 0.55,
  lElbow: 1.35,
  rShoulder: 0.78,
  rElbow: 1.40,
  robeTrail: -0.18,
  robeFlare: 0.2,
  breath: 0,
};

export const POSE_SHIELD_BRACE: PoseRig = {
  pelvisDrop: 9,
  pelvisShiftX: -4,
  torsoLean: 0.12,
  headTilt: -0.04,
  lHip: -0.34,
  lKnee: 0.26,
  rHip: 0.36,
  rKnee: 0.22,
  lShoulder: -0.38,
  lElbow: 0.75,
  rShoulder: 1.18,
  rElbow: 0.96,
  robeTrail: -0.25,
  robeFlare: 0.35,
  breath: 0,
};

export const POSE_CHAIN_STRAIN: PoseRig = {
  pelvisDrop: 12,
  pelvisShiftX: -2,
  torsoLean: 0.28,
  headTilt: 0.28,
  lHip: -0.28,
  lKnee: 0.28,
  rHip: 0.28,
  rKnee: 0.24,
  lShoulder: -0.45,
  lElbow: 0.18,
  rShoulder: 0.55,
  rElbow: 0.18,
  robeTrail: 0,
  robeFlare: 0.25,
  breath: 0,
};

export const POSE_VICTORY_FREE: PoseRig = {
  pelvisDrop: -2,
  pelvisShiftX: 4,
  torsoLean: -0.08,
  headTilt: -0.22,
  lHip: -0.18,
  lKnee: 0.08,
  rHip: 0.22,
  rKnee: 0.08,
  lShoulder: -2.42,
  lElbow: -0.26,
  rShoulder: 2.42,
  rElbow: 0.26,
  robeTrail: -0.2,
  robeFlare: 0.28,
  breath: 3,
};

export const POSE_GIVE_HANDOFF: PoseRig = {
  pelvisDrop: 4,
  pelvisShiftX: 6,
  torsoLean: 0.14,
  headTilt: 0.06,
  lHip: -0.14,
  lKnee: 0.10,
  rHip: 0.20,
  rKnee: 0.10,
  lShoulder: 0.45,
  lElbow: 0.62,
  rShoulder: 1.18,
  rElbow: 0.36,
  robeTrail: -0.1,
  robeFlare: 0.2,
  breath: 0,
};

export const POSE_RECEIVE_GRATEFUL: PoseRig = {
  pelvisDrop: 4,
  pelvisShiftX: 2,
  torsoLean: 0.16,
  headTilt: 0.18,
  lHip: -0.10,
  lKnee: 0.08,
  rHip: 0.16,
  rKnee: 0.10,
  lShoulder: 0.62,
  lElbow: 0.72,
  rShoulder: 0.96,
  rElbow: 0.58,
  robeTrail: 0,
  robeFlare: 0.16,
  breath: 0,
};

export const POSE_PLANT_KNEEL_REACH: PoseRig = {
  pelvisDrop: 52,
  pelvisShiftX: 8,
  torsoLean: 0.62,
  headTilt: 0.42,
  lHip: 0.58,
  lKnee: 2.05,
  rHip: 1.18,
  rKnee: 1.38,
  lShoulder: 0.35,
  lElbow: 0.65,
  rShoulder: 0.85,
  rElbow: 0.22,
  robeTrail: -0.12,
  robeFlare: 0.3,
  breath: 0,
};

export const POSE_PUSH_OPEN_DOOR: PoseRig = {
  pelvisDrop: 6,
  pelvisShiftX: 8,
  torsoLean: 0.20,
  headTilt: -0.05,
  lHip: -0.28,
  lKnee: 0.18,
  rHip: 0.30,
  rKnee: 0.18,
  lShoulder: 1.25,
  lElbow: 0.32,
  rShoulder: 1.42,
  rElbow: 0.25,
  robeTrail: -0.22,
  robeFlare: 0.28,
  breath: 0,
};

export const POSE_HEART_HANDS: PoseRig = {
  pelvisDrop: 2,
  pelvisShiftX: 0,
  torsoLean: -0.02,
  headTilt: 0.10,
  lHip: -0.08,
  lKnee: 0.06,
  rHip: 0.09,
  rKnee: 0.06,
  lShoulder: 0.26,
  lElbow: 1.65,
  rShoulder: 0.34,
  rElbow: 1.78,
  robeTrail: 0,
  robeFlare: 0.12,
  breath: 2.5,
};

/**
 * Generates a realistic 2-bone human walk cycle rig at continuous phase `phase` (radians).
 * Features authentic swing-leg knee lift, heel-strike extension, counter-swinging bent elbows,
 * forward momentum lean, and double-frequency vertical stride bob!
 */
export function buildWalkPoseRig(
  phase: number,
  opts?: { speed?: number; carryRightArm?: boolean; hunched?: boolean; climbSlope?: number },
): PoseRig {
  const spd = opts?.speed ?? 1.0;
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const strideAmp = 0.44 * spd;

  // C∞ smooth positive/negative swing weights (replaces piecewise c>0 and Math.max kinks that caused 60fps knee/foot jerk spikes)
  const softPos = (v: number, eps = 0.14) => 0.5 * (v + Math.hypot(v, eps));
  const softAbs = (v: number, eps = 0.14) => Math.hypot(v, eps) - eps;

  // Authentic knee bend: leg bends smoothly during swing phase (moving forward), extends smoothly at heel-strike
  const rHip = s * strideAmp + (opts?.climbSlope ? 0.22 : 0.04);
  const rKnee =
    0.06 +
    (softPos(c, 0.16) * 0.68 + softPos(-c, 0.16) * 0.15) * spd +
    (opts?.climbSlope ? 0.32 : 0);
  const lHip = -s * strideAmp + (opts?.climbSlope ? 0.22 : 0.04);
  const lKnee =
    0.06 +
    (softPos(-c, 0.16) * 0.68 + softPos(c, 0.16) * 0.15) * spd +
    (opts?.climbSlope ? 0.32 : 0);

  // Smooth C∞ double-frequency vertical walk bob (highest at passing position, lowest at contact, 0 V-kink at c=0)
  const doubleWave = 0.5 - 0.5 * Math.cos(phase * 2);
  const pelvisDrop = doubleWave * 7.5 * spd + (opts?.hunched ? 14 : 0);
  // Subtle organic secondary walk kinematics: pelvis micro-surge, counter-phase head stabilization & cloth lag
  const pelvisShiftX = Math.sin(phase * 2) * 1.6 * spd;
  const torsoMomentum = Math.cos(phase * 2 - 0.35) * 0.022 * spd;
  const headCounterBob = Math.sin(phase * 2 - 0.55) * 0.026 * spd;
  const robeFollowThrough = Math.sin(phase * 2 - 0.85) * 0.075 * spd;

  return {
    pelvisDrop,
    pelvisShiftX,
    torsoLean: (opts?.hunched ? 0.46 : 0.09 * spd) + (opts?.climbSlope ? 0.14 : 0) + torsoMomentum,
    headTilt: (opts?.hunched ? 0.32 : -0.03) + headCounterBob,
    lHip,
    lKnee,
    rHip,
    rKnee,
    lShoulder: s * 0.42 * spd + (opts?.hunched ? 0.55 : 0.02),
    lElbow: opts?.hunched ? 1.32 : 0.32 + softPos(s, 0.16) * 0.32,
    rShoulder: opts?.carryRightArm
      ? 1.18 + Math.sin(phase * 0.5) * 0.06
      : opts?.hunched
        ? 0.76
        : -s * 0.42 * spd + 0.04,
    rElbow: opts?.carryRightArm ? 0.42 : opts?.hunched ? 1.38 : 0.34 + softPos(-s, 0.16) * 0.32,
    robeTrail: -0.26 * spd + robeFollowThrough,
    robeFlare: 0.16 + softAbs(s, 0.15) * 0.34 * spd,
    breath: Math.sin(phase * 0.5) * 1.2,
  };
}

export function blendPoseRig(a: PoseRig, b: PoseRig, t: number): PoseRig {
  const u = clamp01(t);
  return {
    pelvisDrop: lerp(a.pelvisDrop, b.pelvisDrop, u),
    pelvisShiftX: lerp(a.pelvisShiftX, b.pelvisShiftX, u),
    torsoLean: lerp(a.torsoLean, b.torsoLean, u),
    headTilt: lerp(a.headTilt, b.headTilt, u),
    lHip: lerp(a.lHip, b.lHip, u),
    lKnee: lerp(a.lKnee, b.lKnee, u),
    rHip: lerp(a.rHip, b.rHip, u),
    rKnee: lerp(a.rKnee, b.rKnee, u),
    lShoulder: lerp(a.lShoulder, b.lShoulder, u),
    lElbow: lerp(a.lElbow, b.lElbow, u),
    rShoulder: lerp(a.rShoulder, b.rShoulder, u),
    rElbow: lerp(a.rElbow, b.rElbow, u),
    robeTrail: lerp(a.robeTrail, b.robeTrail, u),
    robeFlare: lerp(a.robeFlare, b.robeFlare, u),
    breath: lerp(a.breath, b.breath, u),
  };
}

/**
 * Evaluates forward kinematics for our 2-bone human silhouette in world canvas coordinates.
 */
export function computeSkeleton(
  x: number,
  groundY: number,
  scale: number,
  facing: 1 | -1,
  rig: PoseRig,
): ComputedSkeleton {
  const thighLen = 46;
  const shinLen = 46;
  const torsoLen = 78;
  const upperArmLen = 36;
  const foreArmLen = 34;

  const toWorld = (lx: number, ly: number) => ({
    x: x + lx * facing * scale,
    y: groundY + ly * scale,
  });

  // Pelvis anchor (standing hips ~ 92px above ground)
  const px = rig.pelvisShiftX;
  const py = -92 + rig.pelvisDrop;

  // Spine vector (angle 0 = straight up (0, -1), positive torsoLean = leaning forward +X)
  const sinT = Math.sin(rig.torsoLean);
  const cosT = Math.cos(rig.torsoLean);
  const chestX = px + sinT * (torsoLen * 0.62);
  const chestY = py - cosT * (torsoLen * 0.62) - rig.breath;
  const neckX = px + sinT * torsoLen;
  const neckY = py - cosT * torsoLen - rig.breath;

  // Head offset along tilted neck (smoothly cushioned above floor so forehead rests softly ON prayer mat in sujood!)
  const softMin = (limit: number, v: number, eps = 3.5) =>
    0.5 * (limit + v - Math.hypot(v - limit, eps)) + eps * 0.5;
  const headAng = rig.torsoLean * 0.65 + rig.headTilt;
  const headX = neckX + Math.sin(headAng) * 26;
  const headY = Math.min(-21, softMin(-21, neckY - Math.cos(headAng) * 26, 4.0));

  // Shoulders slightly offset from upper chest
  const shBaseX = px + sinT * (torsoLen * 0.88);
  const shBaseY = py - cosT * (torsoLen * 0.88) - rig.breath;
  const perpX = cosT;
  const perpY = sinT;
  const shLX = shBaseX - perpX * 8;
  const shLY = shBaseY - perpY * 4;
  const shRX = shBaseX + perpX * 8;
  const shRY = shBaseY + perpY * 4;

  // Legs (angle 0 = straight down (0, +1), positive hip swings forward +X, positive knee bends shin backward -X)
  const calcLeg = (hipOffX: number, hipA: number, kneeBend: number) => {
    const hx = px + hipOffX;
    const hy = py + 4;
    const kx = hx + Math.sin(hipA) * thighLen;
    const ky = hy + Math.cos(hipA) * thighLen;
    const shinA = hipA - kneeBend;
    const fx = kx + Math.sin(shinA) * shinLen;
    const fy = ky + Math.cos(shinA) * shinLen;
    return { knee: { x: kx, y: ky }, foot: { x: fx, y: fy } };
  };
  const lLeg = calcLeg(-6, rig.lHip, rig.lKnee);
  const rLeg = calcLeg(6, rig.rHip, rig.rKnee);

  // Uniform 2-Bone Ground-Pinning: lift the whole skeleton if any knee/foot penetrates below y=0
  // (preserving exact thigh & shin lengths), or drop with C∞ tanh cushion to pin stance foot smoothly onto groundY.
  const lowestLegY = Math.max(lLeg.foot.y, rLeg.foot.y, lLeg.knee.y, rLeg.knee.y);
  const stanceFootY = Math.max(lLeg.foot.y, rLeg.foot.y);
  const standPinW = smoothstep((36 - rig.pelvisDrop) / 10);
  const ikGroundOffset =
    lowestLegY > 0
      ? -lowestLegY
      : stanceFootY < 0
        ? 6 * Math.tanh(-stanceFootY / 6) * standPinW
        : 0;
  const toPinnedWorld = (lx: number, ly: number) => toWorld(lx, ly + ikGroundOffset);

  // Arms (angle 0 = straight down, positive shoulder swings forward/up, positive elbow bends forearm forward/up)
  const calcArm = (sx: number, sy: number, shA: number, elBend: number) => {
    const ex = sx + Math.sin(shA) * upperArmLen;
    const ey = sy + Math.cos(shA) * upperArmLen;
    const foreA = shA + elBend;
    const hx = ex + Math.sin(foreA) * foreArmLen;
    const rawHy = ey + Math.cos(foreA) * foreArmLen;
    const hy = Math.min(-2, softMin(-2, rawHy, 4.0));
    return { elbow: { x: ex, y: ey }, hand: { x: hx, y: hy } };
  };
  const lArm = calcArm(shLX, shLY, rig.lShoulder, rig.lElbow);
  const rArm = calcArm(shRX, shRY, rig.rShoulder, rig.rElbow);

  return {
    pelvis: toPinnedWorld(px, py),
    chest: toPinnedWorld(chestX, chestY),
    shoulderL: toPinnedWorld(shLX, shLY),
    shoulderR: toPinnedWorld(shRX, shRY),
    neck: toPinnedWorld(neckX, neckY),
    head: toPinnedWorld(headX, headY),
    lKnee: toPinnedWorld(lLeg.knee.x, lLeg.knee.y),
    lFoot: toPinnedWorld(lLeg.foot.x, lLeg.foot.y),
    rKnee: toPinnedWorld(rLeg.knee.x, rLeg.knee.y),
    rFoot: toPinnedWorld(rLeg.foot.x, rLeg.foot.y),
    lElbow: toPinnedWorld(lArm.elbow.x, lArm.elbow.y),
    lHand: toPinnedWorld(lArm.hand.x, lArm.hand.y),
    rElbow: toPinnedWorld(rArm.elbow.x, rArm.elbow.y),
    rHand: toPinnedWorld(rArm.hand.x, rArm.hand.y),
  };
}

/**
 * Analytical 2-Bone Law-of-Cosines Inverse Kinematics solver for our 100% faceless 2D silhouette arm.
 * Given world shoulder coordinates `shoulderWorld`, target `(targetWorldX, targetWorldY)`,
 * rendered scale (`effScale`), and `facing` (`1 | -1`), computes the exact `(shoulderAngle, elbowBend)`
 * so the hand reaches the target (0.0px error within anatomical arm reach)!
 */
export function solveTwoBoneArmIK(params: {
  shoulderWorld: { x: number; y: number };
  targetWorldX: number;
  targetWorldY: number;
  renderedScale: number;
  facing: 1 | -1;
}): { shoulderAngle: number; elbowBend: number; withinReach: boolean } {
  const upperArmLen = 36;
  const foreArmLen = 34;
  const maxReach = upperArmLen + foreArmLen - 0.15;
  const sc = Math.max(0.25, params.renderedScale);

  const dxLocal = (params.targetWorldX - params.shoulderWorld.x) / (params.facing * sc);
  const dyLocal = (params.targetWorldY - params.shoulderWorld.y) / sc;
  const rawDist = Math.hypot(dxLocal, dyLocal);
  const d = Math.max(4, Math.min(maxReach, rawDist));

  // Angle from straight-down (0, +1) toward target in character local space
  const targetRayAngle = Math.atan2(dxLocal, dyLocal);

  const cosInterior = Math.max(
    -1,
    Math.min(
      1,
      (upperArmLen * upperArmLen + foreArmLen * foreArmLen - d * d) /
        (2 * upperArmLen * foreArmLen),
    ),
  );
  // Anatomical forward/upward elbow flexion (>= 0)
  const elbowBend = Math.PI - Math.acos(cosInterior);

  const cosAlpha = Math.max(
    -1,
    Math.min(
      1,
      (upperArmLen * upperArmLen + d * d - foreArmLen * foreArmLen) /
        (2 * upperArmLen * d),
    ),
  );
  const alpha = Math.acos(cosAlpha);
  const shoulderAngle = targetRayAngle - alpha;

  return {
    shoulderAngle,
    elbowBend,
    withinReach: rawDist <= maxReach + 0.5,
  };
}

/**
 * Applies 2-Bone Hand IK, faceless Head-Tilt Gaze Tracking, Wind-Blown Thobe physics,
 * and TTS Speech-Prosody body cadence onto a `PoseRig`.
 */
export function applyTargetIKAndProsodyToRig(params: {
  baseRig: PoseRig;
  x: number;
  groundY: number;
  rawScale?: number;
  facing?: 1 | -1;
  ikTarget?: { x: number; y: number; hand?: "right" | "left" | "both"; blend01?: number };
  gazeTarget?: { x: number; y: number; blend01?: number };
  prosody?: {
    rmsEnergy01?: number;
    syllableAccent01?: number;
    isPause?: boolean;
    breathPhaseRad?: number;
    windBoost01?: number;
  };
  tSec?: number;
}): PoseRig {
  const facing: 1 | -1 = params.facing === -1 ? -1 : 1;
  const effScale = Math.max(0.3, Math.min(2.5, (params.rawScale ?? 1.08) * 1.1));
  let rig: PoseRig = { ...params.baseRig };
  const t = params.tSec ?? 0;

  // 1. Speech-Prosody Body Language & Wind-Blown Thobe Cloth Dynamics
  if (params.prosody) {
    const accent = clamp01(params.prosody.syllableAccent01 ?? 0);
    const wind = clamp01(params.prosody.windBoost01 ?? 0.2);
    const breathRad = params.prosody.breathPhaseRad ?? t * 2.1;
    // C2 smooth upright posture & accent weights (eliminates 1-frame snap when leaning into ruku/sujood!)
    const uprightWeight =
      smoothstep((1.14 - rig.torsoLean) / 0.24) * smoothstep((44 - rig.pelvisDrop) / 14);
    const accentWeight = smoothstep((accent - 0.02) / 0.08);

    rig.breath = (rig.breath || 0) + Math.sin(breathRad) * (params.prosody.isPause ? 2.4 : 1.5);
    rig.robeTrail =
      (rig.robeTrail || 0) -
      wind * 0.34 +
      Math.sin(t * (3.8 + wind * 4.5)) * (0.04 + wind * 0.14);
    rig.robeFlare = Math.min(0.68, (rig.robeFlare || 0.12) + wind * 0.26);

    const cadenceGain = uprightWeight * accentWeight;
    if (cadenceGain > 0.001 && !params.ikTarget) {
      // Natural rhetorical cadence on spoken syllable accents with zero posture-boundary pop
      const effAccent = accent * cadenceGain;
      rig.torsoLean += effAccent * 0.048;
      rig.rElbow = Math.min(2.1, rig.rElbow + effAccent * 0.14);
      rig.rShoulder += effAccent * 0.065;
    }
  }

  // 2. Faceless Head-Tilt Gaze Tracking (+ = look down, - = look up skyward)
  if (params.gazeTarget) {
    const gBlend = clamp01(params.gazeTarget.blend01 ?? 0.85);
    if (gBlend > 0.01) {
      const preSk = computeSkeleton(params.x, params.groundY, effScale, facing, rig);
      const dx = Math.max(28, Math.abs(params.gazeTarget.x - preSk.neck.x));
      const dy = params.gazeTarget.y - preSk.neck.y;
      const desiredPitch = Math.max(-0.42, Math.min(0.45, Math.atan2(dy, dx) * 0.85 - rig.torsoLean * 0.55));
      rig.headTilt = lerp(rig.headTilt, desiredPitch, gBlend);
    }
  }

  // 3. Analytical 2-Bone Arm IK (+ Subtle Spine Reach Lean if target is slightly far)
  if (params.ikTarget) {
    const ikBlend = clamp01(params.ikTarget.blend01 ?? 1);
    if (ikBlend > 0.01) {
      let preSk = computeSkeleton(params.x, params.groundY, effScale, facing, rig);
      const reachDx = (params.ikTarget.x - preSk.shoulderR.x) * facing;
      const maxArmWorld = 69.5 * effScale;
      const standLeanW = smoothstep((38 - rig.pelvisDrop) / 10);
      if (reachDx > maxArmWorld * 0.78 && standLeanW > 0.001) {
        const extraLean = Math.min(0.28, ((reachDx - maxArmWorld * 0.78) / Math.max(40, maxArmWorld)) * 0.26) * standLeanW;
        rig.torsoLean = lerp(rig.torsoLean, rig.torsoLean + extraLean, ikBlend);
        preSk = computeSkeleton(params.x, params.groundY, effScale, facing, rig);
      }

      const lerpAngleShortest = (from: number, to: number, tBlend: number) => {
        const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
        return from + delta * tBlend;
      };

      const handMode = params.ikTarget.hand || "right";
      if (handMode === "right" || handMode === "both") {
        const solvedR = solveTwoBoneArmIK({
          shoulderWorld: preSk.shoulderR,
          targetWorldX: params.ikTarget.x,
          targetWorldY: params.ikTarget.y,
          renderedScale: effScale,
          facing,
        });
        rig.rShoulder = lerpAngleShortest(rig.rShoulder, solvedR.shoulderAngle, ikBlend);
        rig.rElbow = lerp(rig.rElbow, solvedR.elbowBend, ikBlend);
      }
      if (handMode === "left" || handMode === "both") {
        const solvedL = solveTwoBoneArmIK({
          shoulderWorld: preSk.shoulderL,
          targetWorldX: params.ikTarget.x - (handMode === "both" ? facing * 12 * effScale : 0),
          targetWorldY: params.ikTarget.y + (handMode === "both" ? 4 * effScale : 0),
          renderedScale: effScale,
          facing,
        });
        rig.lShoulder = lerpAngleShortest(rig.lShoulder, solvedL.shoulderAngle, ikBlend);
        rig.lElbow = lerp(rig.lElbow, solvedL.elbowBend, ikBlend);
      }
    }
  }

  return rig;
}

function mapBeatKindToBasePoseRig(kind: string, walkPhase: number, beatProgress01: number): PoseRig {
  switch (kind) {
    case "walk_toward":
      return buildWalkPoseRig(walkPhase, { speed: 1.0 });
    case "carry_heavy_burden":
      return buildWalkPoseRig(walkPhase * 0.7, { speed: 0.75, hunched: true });
    case "raise_dua":
      return blendPoseRig(POSE_STAND_IDLE, POSE_DUA_RAISED, smoothstep(beatProgress01 * 1.45));
    case "bow_ruku":
      return blendPoseRig(POSE_STAND_IDLE, POSE_RUKU_BOW, smoothstep(beatProgress01 * 1.4));
    case "prostrate_sujood":
      return blendPoseRig(POSE_RUKU_BOW, POSE_SUJOOD, smoothstep(beatProgress01 * 1.35));
    case "open_mushaf":
      return POSE_SIT_READ;
    case "ik_hand_give":
      return blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, smoothstep(beatProgress01 * 1.5));
    case "ik_catch_leaf":
      return blendPoseRig(POSE_STAND_IDLE, POSE_RECEIVE_GRATEFUL, smoothstep(beatProgress01 * 1.5));
    case "ik_reach_prop":
      return blendPoseRig(POSE_STAND_IDLE, POSE_PUSH_OPEN_DOOR, smoothstep(beatProgress01 * 1.4));
    case "brace_shield":
      return blendPoseRig(POSE_STAND_IDLE, POSE_SHIELD_BRACE, smoothstep(beatProgress01 * 1.6));
    case "shatter_chains":
      return beatProgress01 < 0.36
        ? POSE_CHAIN_STRAIN
        : blendPoseRig(POSE_CHAIN_STRAIN, POSE_VICTORY_FREE, smoothstep((beatProgress01 - 0.36) / 0.48));
    case "touch_heart_sakina":
      return blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, smoothstep(beatProgress01 * 1.4));
    case "pour_water_wudu":
      return blendPoseRig(
        POSE_STAND_IDLE,
        { ...POSE_RUKU_BOW, torsoLean: 0.34, pelvisDrop: 18, headTilt: 0.30, lShoulder: 0.56, rShoulder: 0.64, lElbow: 0.96, rElbow: 0.92 },
        smoothstep(beatProgress01 * 1.35),
      );
    case "plant_seed_kneel":
      return blendPoseRig(
        POSE_STAND_IDLE,
        { ...POSE_KNEEL_TASHAAHUD, torsoLean: 0.36, headTilt: 0.32, lShoulder: 0.62, rShoulder: 0.72, lElbow: 0.62, rElbow: 0.58 },
        smoothstep(beatProgress01 * 1.35),
      );
    case "offer_lantern_light":
      return blendPoseRig(
        POSE_STAND_IDLE,
        { ...POSE_STAND_IDLE, torsoLean: -0.04, headTilt: -0.14, rShoulder: 1.05, rElbow: 0.58, lShoulder: 0.16, lElbow: 0.42 },
        smoothstep(beatProgress01 * 1.4),
      );
    case "gaze_sky":
      return { ...POSE_STAND_IDLE, headTilt: -0.28, torsoLean: -0.04 };
    case "gaze_earth":
      return { ...POSE_STAND_IDLE, headTilt: 0.26, torsoLean: 0.1 };
    case "stop_ponder":
    default:
      return {
        ...POSE_STAND_IDLE,
        torsoLean: 0.05,
        rShoulder: 0.38,
        rElbow: 1.15,
      };
  }
}

/**
 * Evaluates a `SceneActingCueSheet` at exact `tSecGlobal` with smooth C1 hermite transitions
 * between consecutive word-locked beats (`anticipation -> action -> settle`).
 */
export function evaluateActingCueSheetAt(
  cueSheet: import("./word-acting-director").SceneActingCueSheet,
  tSecGlobal: number,
): {
  x: number;
  depth01: number;
  facing: 1 | -1;
  rig: PoseRig;
  activeBeat: import("./word-acting-director").WordActingBeat | null;
  ikTarget?: { x: number; y: number; hand?: "right" | "left" | "both"; blend01: number };
  gazeTarget?: { x: number; y: number; blend01: number };
} {
  const beats = cueSheet.actorBeats || [];
  if (beats.length === 0) {
    return {
      x: cueSheet.entryX,
      depth01: cueSheet.entryDepth,
      facing: cueSheet.facing,
      rig: POSE_STAND_IDLE,
      activeBeat: null,
    };
  }

  let idx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (tSecGlobal >= beats[i].startSec) {
      idx = i;
    }
  }
  const cur = beats[idx];
  const prev = idx > 0 ? beats[idx - 1] : null;
  const span = Math.max(0.25, cur.endSec - cur.startSec);
  const localP = clamp01((tSecGlobal - cur.startSec) / span);
  const smoothP = smoothstep(localP);

  const fromX = prev ? prev.targetX : cueSheet.entryX;
  const fromD = prev ? prev.targetDepth : cueSheet.entryDepth;
  const moveDx = cur.targetX - fromX;
  const isMoving = Math.abs(moveDx) > 18 || Math.abs(cur.targetDepth - fromD) > 0.05;
  const moveU = clamp01(localP / 0.72);
  const smoothMove = smoothstep(moveU);
  const curX = lerp(fromX, cur.targetX, smoothMove);
  const curD = lerp(fromD, cur.targetDepth, smoothMove);
  const dynamicFacing: 1 | -1 =
    isMoving && moveU < 0.98 && Math.abs(moveDx) > 18
      ? moveDx >= 0
        ? 1
        : -1
      : cueSheet.facing;

  const walkPhase = (tSecGlobal - cueSheet.startSec) * 6.2;
  const curRig =
    isMoving && moveU < 0.98 && cur.kind !== "prostrate_sujood" && cur.kind !== "open_mushaf"
      ? blendPoseRig(
          buildWalkPoseRig(walkPhase, { speed: 0.92 }),
          mapBeatKindToBasePoseRig(cur.kind, walkPhase, smoothP),
          smoothstep((moveU - 0.72) / 0.26),
        )
      : mapBeatKindToBasePoseRig(cur.kind, walkPhase, smoothP);

  let finalRig = curRig;
  const inCrossfade = Boolean(prev && tSecGlobal >= cur.startSec && tSecGlobal - cur.startSec < 0.26);
  const crossSmooth = inCrossfade ? smoothstep(clamp01((tSecGlobal - cur.startSec) / 0.26)) : 1;
  if (inCrossfade && prev) {
    const prevRig = mapBeatKindToBasePoseRig(prev.kind, walkPhase, 1);
    finalRig = blendPoseRig(prevRig, curRig, crossSmooth);
  }

  // Bell-shaped C2 IK envelope: rises smoothly on trigger word (`0 -> 0.26`) and decays cleanly to 0 before next beat handoff (0% boundary snap!)
  const hasNextBeat = idx < beats.length - 1;
  const tailDecay = hasNextBeat ? 1.0 : 0.35;
  const ikEnv = smoothstep(localP / 0.26) * (1 - smoothstep((localP - 0.80) / 0.20) * tailDecay);

  const gazeTarget = cur.gazeTarget
    ? {
        x:
          inCrossfade && prev?.gazeTarget
            ? lerp(prev.gazeTarget.x, cur.gazeTarget.x, crossSmooth)
            : cur.gazeTarget.x,
        y:
          inCrossfade && prev?.gazeTarget
            ? lerp(prev.gazeTarget.y, cur.gazeTarget.y, crossSmooth)
            : cur.gazeTarget.y,
        blend01: lerp(0.45, 1.0, ikEnv),
      }
    : undefined;

  return {
    x: curX,
    depth01: curD,
    facing: dynamicFacing,
    rig: finalRig,
    activeBeat: cur,
    ikTarget: cur.ikHandTarget
      ? {
          x: cur.ikHandTarget.x,
          y: cur.ikHandTarget.y,
          hand: cur.ikHandTarget.hand,
          blend01: ikEnv,
        }
      : undefined,
    gazeTarget,
  };
}

export interface DrawKinematicPersonOpts {
  x: number;
  groundY: number;
  scale?: number;
  facing?: 1 | -1;
  rig: PoseRig;
  palette: MotionPaletteSpec;
  fillOverride?: string;
  rimOverride?: string;
  alpha?: number;
  /** Draws subtle marble floor mirror reflection (for Blender Cycles 3D worlds) */
  floorReflection?: boolean;
  /** Draws warm cinematic rim backlight aura behind silhouette */
  backlightAura?: boolean;
  /** Visual character skin: @tanzil_quran thobe, cinema silhouette, or articulated @sabr.stories4 jacket+trousers brother */
  characterStyle?: "tanzil_vector" | "cinema_silhouette" | "sabr_brother";
  /** Modest thobe color variant when characterStyle === "tanzil_vector" */
  thobeVariant?: TanzilThobeVariant;
  /** Symmetrical front-facing pose (e.g. standing in house doorway) */
  frontFacing?: boolean;
  /** C∞ horizontal foreshortening scale in [0.22..1.0] during smooth 3D-feel body turns */
  turnScaleX?: number;
  /** Suppresses fake 2D floor shadow & reflection when embedded directly inside Blender 4.2 Cycles */
  suppressFloorShadow?: boolean;
  /** Optional 3D Cycles world lighting integration so character blends naturally inside 3D backgrounds */
  scene3DLighting?: Scene3DCharacterLighting;
}

function tintSabrColor3D(
  hex: string,
  lighting: Scene3DCharacterLighting | undefined,
  extraDarken = 0,
): string {
  if (!lighting) return hex;
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.slice(0, 6);
  if (full.length !== 6) return hex;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const [ar, ag, ab] = lighting.ambientRgb;
  const m = clamp01(lighting.ambientMix + extraDarken);
  let nr = r * (1 - m * 0.48) + ar * (m * 0.48);
  let ng = g * (1 - m * 0.48) + ag * (m * 0.48);
  let nb = b * (1 - m * 0.48) + ab * (m * 0.48);
  if (lighting.depthFogAlpha && lighting.depthFogAlpha > 0.005 && lighting.depthFogRgb) {
    const f = clamp01(lighting.depthFogAlpha);
    nr = nr * (1 - f) + lighting.depthFogRgb[0] * f;
    ng = ng * (1 - f) + lighting.depthFogRgb[1] * f;
    nb = nb * (1 - f) + lighting.depthFogRgb[2] * f;
  }
  return `rgb(${Math.round(Math.max(0, Math.min(255, nr)))}, ${Math.round(Math.max(0, Math.min(255, ng)))}, ${Math.round(Math.max(0, Math.min(255, nb)))})`;
}

function drawSabrArticulatedBrotherIn3D(
  ctx: any,
  opts: {
    sk: ComputedSkeleton;
    rig: PoseRig;
    x: number;
    groundY: number;
    scale: number;
    facing: 1 | -1;
    alpha: number;
    frontFacing?: boolean;
    floorReflection?: boolean;
    suppressFloorShadow?: boolean;
    scene3DLighting?: Scene3DCharacterLighting;
  },
): void {
  const { sk, rig, groundY, scale, facing } = opts;
  const alpha = clamp01(opts.alpha ?? 1);
  const lit3D = opts.scene3DLighting;
  const frontFacing = Boolean(opts.frontFacing);

  const legFront = tintSabrColor3D("#BBA280", lit3D, 0.0);
  const legBack = tintSabrColor3D("#9C8465", lit3D, 0.14);
  const jacketMain = tintSabrColor3D("#161E2E", lit3D, 0.0);
  const jacketShade = tintSabrColor3D("#0E131F", lit3D, 0.14);
  const skinMain = tintSabrColor3D("#D8B38C", lit3D, 0.02);
  const skinShade = tintSabrColor3D("#BF976E", lit3D, 0.14);
  const beardCol = tintSabrColor3D("#1B1816", lit3D, 0.08);
  const kufiMain = tintSabrColor3D("#0F131D", lit3D, 0.04);
  const kufiShade = tintSabrColor3D("#080B12", lit3D, 0.16);
  const shoeCol = tintSabrColor3D("#151922", lit3D, 0.08);
  const rimCol = lit3D?.rimLightColor || "rgba(245, 230, 200, 0.45)";

  const legW = 13.8 * scale;
  const armW = 13.2 * scale;
  const handR = 6.5 * scale;
  const shoeRx = 11.8 * scale;
  const shoeRy = 5.6 * scale;
  const headR = 22.0 * scale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const minFootX = Math.min(sk.lFoot.x, sk.rFoot.x, sk.pelvis.x);
  const maxFootX = Math.max(sk.lFoot.x, sk.rFoot.x, sk.pelvis.x);
  const shCx = (minFootX + maxFootX) * 0.5;
  const shRx = Math.max(38 * scale, (maxFootX - minFootX) * 0.6 + 22 * scale);

  // 1. Floor Contact AO & Cast Shadow (skipped in Cycles actor-card pass so Blender raytraces true 3D shadows)
  if (!opts.suppressFloorShadow) {
    const shadowRgb = lit3D?.contactShadowRgb || "4, 8, 20";
    const castShiftX = lit3D ? -lit3D.keyLightDirX * 24 * scale : 0;
    const castGrad = ctx.createRadialGradient(
      shCx + castShiftX,
      groundY + 7 * scale,
      5 * scale,
      shCx + castShiftX,
      groundY + 7 * scale,
      shRx * 1.38,
    );
    castGrad.addColorStop(0, `rgba(${shadowRgb}, 0.52)`);
    castGrad.addColorStop(0.58, `rgba(${shadowRgb}, 0.22)`);
    castGrad.addColorStop(1, `rgba(${shadowRgb}, 0)`);
    ctx.fillStyle = castGrad;
    ctx.beginPath();
    ctx.ellipse(shCx + castShiftX, groundY + 7 * scale, shRx * 1.38, 12.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const ft of [sk.lFoot, sk.rFoot]) {
      const distFloor = Math.max(0, groundY - ft.y);
      const factor = clamp01(1 - distFloor / (40 * scale));
      if (factor > 0.05) {
        const aoGrad = ctx.createRadialGradient(ft.x, groundY + 2 * scale, 2, ft.x, groundY + 2 * scale, 21 * scale);
        aoGrad.addColorStop(0, `rgba(${shadowRgb}, ${(0.72 * factor).toFixed(3)})`);
        aoGrad.addColorStop(1, `rgba(${shadowRgb}, 0)`);
        ctx.fillStyle = aoGrad;
        ctx.beginPath();
        ctx.ellipse(ft.x, groundY + 2 * scale, 21 * scale, 5.8 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const drawJacketArm = (
    sh: { x: number; y: number },
    el: { x: number; y: number },
    ha: { x: number; y: number },
    coatColor: string,
    skinColor: string,
    isBackArm: boolean,
    isReflection: boolean,
  ) => {
    const wristX = lerp(el.x, ha.x, 0.84);
    const wristY = lerp(el.y, ha.y, 0.84);
    ctx.strokeStyle = coatColor;
    ctx.lineWidth = armW;
    ctx.beginPath();
    ctx.moveTo(sh.x, sh.y);
    ctx.lineTo(el.x, el.y);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    if (!isReflection) {
      ctx.save();
      ctx.strokeStyle = rimCol;
      ctx.globalAlpha = alpha * (isBackArm ? 0.26 : 0.56);
      ctx.lineWidth = (isBackArm ? 1.4 : 1.9) * scale;
      ctx.stroke();
      ctx.restore();
    }

    // Smooth fingerless rounded hand (0 fingers!)
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(ha.x, ha.y, handR, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawArticulatedLeg = (
    hipOffsetX: number,
    knee: { x: number; y: number },
    foot: { x: number; y: number },
    trouserCol: string,
    isBackLeg: boolean,
    isReflection: boolean,
  ) => {
    const hipX = sk.pelvis.x + hipOffsetX * facing * scale;
    const hipY = sk.pelvis.y + 3 * scale;
    ctx.strokeStyle = trouserCol;
    ctx.lineWidth = legW;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(knee.x, knee.y);
    ctx.lineTo(foot.x, foot.y - 3 * scale);
    ctx.stroke();

    if (!isReflection && !isBackLeg) {
      ctx.save();
      ctx.strokeStyle = rimCol;
      ctx.globalAlpha = alpha * 0.34;
      ctx.lineWidth = 1.6 * scale;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = shoeCol;
    ctx.beginPath();
    ctx.ellipse(
      foot.x + (frontFacing ? 0 : facing * 5.2 * scale),
      foot.y - 1 * scale,
      frontFacing ? shoeRx * 0.86 : shoeRx,
      shoeRy,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    if (!isReflection) {
      ctx.save();
      ctx.strokeStyle = rimCol;
      ctx.globalAlpha = alpha * (isBackLeg ? 0.22 : 0.44);
      ctx.lineWidth = 1.3 * scale;
      ctx.stroke();
      ctx.restore();
    }
  };

  const spineDX = sk.neck.x - sk.pelvis.x;
  const spineDY = sk.neck.y - sk.pelvis.y;
  const spineLen = Math.hypot(spineDX, spineDY) || 1;
  const isBowed = rig.torsoLean > 0.95;

  const traceHipLengthJacketPath = () => {
    ctx.beginPath();
    if (isBowed) {
      let backNx = spineDY / spineLen;
      let backNy = -spineDX / spineLen;
      if (backNy > 0) {
        backNx = -backNx;
        backNy = -backNy;
      }
      const shW = 19.5 * scale;
      const hipW = 22.5 * scale;
      const nTopX = sk.neck.x + backNx * shW;
      const nTopY = sk.neck.y + backNy * shW;
      const nBotX = sk.neck.x - backNx * shW;
      const nBotY = sk.neck.y - backNy * shW;
      const pTopX = sk.pelvis.x + backNx * hipW;
      const pTopY = sk.pelvis.y + backNy * hipW;
      const pBotX = sk.pelvis.x - backNx * (hipW * 0.85);
      const pBotY = Math.min(groundY - 6 * scale, sk.pelvis.y - backNy * (hipW * 0.85));

      ctx.moveTo(pTopX, pTopY);
      ctx.quadraticCurveTo(sk.chest.x + backNx * (hipW * 1.04), sk.chest.y + backNy * (hipW * 1.04), nTopX, nTopY);
      ctx.quadraticCurveTo(sk.neck.x + (spineDX / spineLen) * 6 * scale, sk.neck.y + (spineDY / spineLen) * 6 * scale, nBotX, nBotY);
      ctx.quadraticCurveTo(sk.chest.x - backNx * (shW * 0.92), sk.chest.y - backNy * (shW * 0.92), pBotX, pBotY);
      ctx.quadraticCurveTo(sk.pelvis.x - (spineDX / spineLen) * 10 * scale, sk.pelvis.y, pTopX, pTopY);
    } else {
      let nx = -spineDY / spineLen;
      let ny = spineDX / spineLen;
      if (nx < 0) {
        nx = -nx;
        ny = -ny;
      }
      const shW = (frontFacing ? 25 : 21) * scale;
      const hipW = (frontFacing ? 26 : 22.5) * scale;
      const trailPx = frontFacing ? 0 : rig.robeTrail * 10 * facing * scale;
      const hemY = Math.min(groundY - 14 * scale, sk.pelvis.y + 14 * scale);

      const nL = { x: sk.neck.x - nx * shW, y: sk.neck.y - ny * shW };
      const nR = { x: sk.neck.x + nx * shW, y: sk.neck.y + ny * shW };
      const hL = { x: sk.pelvis.x - hipW + Math.min(0, trailPx), y: hemY };
      const hR = { x: sk.pelvis.x + hipW + Math.max(0, trailPx), y: hemY };

      ctx.moveTo(nL.x, nL.y);
      ctx.quadraticCurveTo(sk.neck.x, sk.neck.y - 5 * scale, nR.x, nR.y);
      ctx.quadraticCurveTo(sk.chest.x + nx * (hipW * 0.96), sk.chest.y + ny * (hipW * 0.96), hR.x, hR.y);
      ctx.quadraticCurveTo((hL.x + hR.x) * 0.5, hemY + 4 * scale, hL.x, hL.y);
      ctx.quadraticCurveTo(sk.chest.x - nx * (hipW * 0.96), sk.chest.y - ny * (hipW * 0.96), nL.x, nL.y);
    }
    ctx.closePath();
  };

  const paintLayers = (isReflection: boolean) => {
    // Back arm behind torso
    drawJacketArm(sk.shoulderL, sk.lElbow, sk.lHand, jacketShade, skinShade, true, isReflection);

    // Full visible articulated legs + knees + shoes (left/back then right/front)
    drawArticulatedLeg(-5, sk.lKnee, sk.lFoot, legBack, true, isReflection);
    drawArticulatedLeg(5, sk.rKnee, sk.rFoot, legFront, false, isReflection);

    // Modest tailored hip-length dark navy jacket / tunic (leaves thighs, knees & calves clearly visible!)
    traceHipLengthJacketPath();
    ctx.fillStyle = jacketMain;
    ctx.fill();

    ctx.save();
    traceHipLengthJacketPath();
    ctx.clip();
    const shadeX = frontFacing
      ? sk.pelvis.x + 2 * scale
      : facing > 0
        ? sk.pelvis.x - 42 * scale
        : sk.pelvis.x + 2 * scale;
    ctx.fillStyle = jacketShade;
    ctx.fillRect(shadeX, sk.neck.y - 25 * scale, 46 * scale, 180 * scale);

    if (!isReflection) {
      ctx.strokeStyle = "rgba(255, 248, 224, 0.20)";
      ctx.lineWidth = 2.0 * scale;
      ctx.beginPath();
      const zipperX = frontFacing ? sk.neck.x : sk.neck.x + facing * 9 * scale;
      ctx.moveTo(zipperX, sk.neck.y + 2 * scale);
      ctx.lineTo(zipperX, Math.min(groundY - 16 * scale, sk.pelvis.y + 10 * scale));
      ctx.stroke();
    }
    ctx.restore();

    if (!isReflection) {
      traceHipLengthJacketPath();
      ctx.save();
      ctx.strokeStyle = rimCol;
      ctx.globalAlpha = alpha * Math.max(0.42, lit3D?.rimLightAlpha ?? 0.65);
      ctx.lineWidth = 1.9 * scale;
      ctx.stroke();
      ctx.restore();
    }

    // Neck
    ctx.strokeStyle = skinShade;
    ctx.lineWidth = 12.5 * scale;
    ctx.beginPath();
    ctx.moveTo(sk.neck.x, sk.neck.y);
    ctx.lineTo(lerp(sk.neck.x, sk.head.x, 0.55), lerp(sk.neck.y, sk.head.y, 0.55));
    ctx.stroke();

    // Faceless head + dark Sunnah chin beard silhouette + dark Kufi (ZERO facial features!)
    const headRot = Math.atan2(sk.head.x - sk.neck.x, -(sk.head.y - sk.neck.y));
    ctx.save();
    ctx.translate(sk.head.x, sk.head.y);
    ctx.rotate(headRot);

    const headRx = headR * 0.94;
    const headRy = headR * 1.04;
    ctx.fillStyle = skinMain;
    ctx.beginPath();
    ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = skinShade;
    if (frontFacing) {
      ctx.fillRect(headRx * 0.18, -headRy, headRx, headRy * 2);
    } else {
      ctx.fillRect(facing > 0 ? -headRx : -headRx * 0.08, -headRy, headRx * 1.08, headRy * 2);
    }
    ctx.restore();

    // Clean Sunnah chin beard silhouette
    ctx.fillStyle = beardCol;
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

    // Dark fitted Kufi cap
    const kufiRimY = -headRy * 0.20;
    const kufiW = headRx * 1.04;
    const kufiTopY = -headRy * 1.12;
    const traceKufi = () => {
      ctx.beginPath();
      ctx.moveTo(-kufiW, kufiRimY);
      ctx.quadraticCurveTo(-kufiW * 1.02, kufiTopY, 0, kufiTopY);
      ctx.quadraticCurveTo(kufiW * 1.02, kufiTopY, kufiW, kufiRimY);
      ctx.quadraticCurveTo(0, kufiRimY + headRy * 0.14, -kufiW, kufiRimY);
      ctx.closePath();
    };
    traceKufi();
    ctx.fillStyle = kufiMain;
    ctx.fill();

    ctx.save();
    traceKufi();
    ctx.clip();
    ctx.fillStyle = kufiShade;
    ctx.fillRect(
      frontFacing ? kufiW * 0.22 : facing > 0 ? -kufiW - 2 : -kufiW * 0.12,
      kufiTopY - 4,
      kufiW * 1.12,
      headRy,
    );
    ctx.restore();

    if (!isReflection) {
      traceKufi();
      ctx.save();
      ctx.strokeStyle = rimCol;
      ctx.globalAlpha = alpha * 0.55;
      ctx.lineWidth = 1.6 * scale;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Front right arm
    drawJacketArm(sk.shoulderR, sk.rElbow, sk.rHand, jacketMain, skinMain, false, isReflection);
  };

  // Floor mirror reflection (skipped inside Cycles actor card)
  const reflIntensity = opts.suppressFloorShadow ? 0 : lit3D ? lit3D.floorReflectivity : opts.floorReflection ? 0.16 : 0;
  if (reflIntensity > 0.08) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, groundY + 1, 1080, 128 * scale);
    ctx.clip();
    ctx.globalAlpha = alpha * Math.min(0.24, reflIntensity * 0.6);
    ctx.translate(0, groundY + 3 * scale);
    ctx.scale(1, -0.36);
    ctx.translate(0, -groundY);
    paintLayers(true);
    ctx.restore();
  }

  paintLayers(false);
  ctx.restore();
}

/**
 * Builds calibrated 3D Cycles character lighting from a MotionPaletteSpec & Blender 3D story scene.
 */
export function buildScene3DCharacterLighting(
  palette: MotionPaletteSpec,
  storyScene?: Blender3DStorySceneId | string | null,
  depthFogAlpha = 0,
): Scene3DCharacterLighting {
  const grade = getPalette3DLightingGrade(palette.id);
  const stage = getStage3DProfile(storyScene);
  const parseRgb = (s: string): [number, number, number] => {
    const nums = s.split(",").map((x) => Number(x.trim()));
    return [nums[0] || 18, nums[1] || 34, nums[2] || 64];
  };
  const ambientRgb = parseRgb(grade.depthFogRgb);
  return {
    paletteId: palette.id,
    ambientRgb,
    ambientMix: grade.ambientStrength,
    rimLightColor: grade.rimLightColor,
    rimLightAlpha: grade.rimLightAlpha,
    contactShadowRgb: grade.contactShadowRgb,
    floorReflectivity: stage.floorReflectivity,
    keyLightDirX: stage.keyLightDirX,
    depthFogAlpha,
    depthFogRgb: ambientRgb,
  };
}

/**
 * Draws a 100% FLAT 2D FACELESS SILHOUETTE using our true 2-bone kinematic skeleton.
 * Strict Salafi Halal: 0 eyes, 0 nose, 0 mouth, 0 fingers, 0 facial details, 0 3D anatomy.
 * Returns the exact world-space ComputedSkeleton so props attach cleanly to hands/feet!
 */
export function drawArticulatedKinematicsPerson(
  ctx: any,
  opts: DrawKinematicPersonOpts,
): ComputedSkeleton {
  const turnScaleX =
    opts.turnScaleX !== undefined && Number.isFinite(opts.turnScaleX)
      ? Math.max(0.22, Math.min(1, opts.turnScaleX))
      : 1;
  if (turnScaleX >= 0.999) {
    return drawArticulatedKinematicsPersonImpl(ctx, opts);
  }
  ctx.save();
  ctx.translate(opts.x, 0);
  ctx.scale(turnScaleX, 1);
  ctx.translate(-opts.x, 0);
  const rawSk = drawArticulatedKinematicsPersonImpl(ctx, opts);
  ctx.restore();
  const mapPt = (pt: { x: number; y: number }) => ({
    x: opts.x + (pt.x - opts.x) * turnScaleX,
    y: pt.y,
  });
  return {
    pelvis: mapPt(rawSk.pelvis),
    chest: mapPt(rawSk.chest),
    shoulderL: mapPt(rawSk.shoulderL),
    shoulderR: mapPt(rawSk.shoulderR),
    neck: mapPt(rawSk.neck),
    head: mapPt(rawSk.head),
    lKnee: mapPt(rawSk.lKnee),
    lFoot: mapPt(rawSk.lFoot),
    rKnee: mapPt(rawSk.rKnee),
    rFoot: mapPt(rawSk.rFoot),
    lElbow: mapPt(rawSk.lElbow),
    lHand: mapPt(rawSk.lHand),
    rElbow: mapPt(rawSk.rElbow),
    rHand: mapPt(rawSk.rHand),
  };
}

function drawArticulatedKinematicsPersonImpl(
  ctx: any,
  opts: DrawKinematicPersonOpts,
): ComputedSkeleton {
  // Subtle +10% cinema presence scale so 2-bone limb silhouettes pop crisply on mobile TikTok screens
  const scale = Math.max(0.3, Math.min(2.5, (opts.scale ?? 1.08) * 1.10));
  const facing: 1 | -1 = opts.facing === -1 ? -1 : 1;
  const alpha = clamp01(opts.alpha ?? 1);
  const pal = opts.palette;
  const fill = opts.fillOverride || (pal.isLight ? "#102822" : "#070E16");
  const backLimbFill = opts.fillOverride || (pal.isLight ? "#1B3B33" : "#0D1724");
  const rim = opts.rimOverride || pal.accent;
  const rig = opts.rig;

  const sk = computeSkeleton(opts.x, opts.groundY, scale, facing, rig);

  // Micro foot-contact dust/light motes with C2 proximity & stride-flare envelope (0% 1-frame blink!)
  const strideDustGate = smoothstep((rig.robeFlare - 0.16) / 0.14);
  if (!opts.suppressFloorShadow && strideDustGate > 0.01 && alpha > 0.05) {
    ctx.save();
    for (const ft of [sk.lFoot, sk.rFoot]) {
      const dist = Math.abs(ft.y - opts.groundY);
      if (dist < 10) {
        const prox = smoothstep(1 - dist / 10) * strideDustGate;
        if (prox > 0.01) {
          ctx.fillStyle = rim;
          ctx.globalAlpha = 0.26 * prox * alpha;
          ctx.beginPath();
          ctx.ellipse(
            ft.x - facing * 8 * scale,
            opts.groundY - 1.5,
            (3.0 + 2.8 * prox) * scale,
            (1.1 + 1.2 * prox) * scale,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // @sabr.stories4 articulated 2-bone IK brother (jacket + sandstone trousers + kufi + beard)
  // Secondary actor in two-brother scenes (`fillOverride` set) wears white/cream thobe for classic contrast!
  if (opts.characterStyle === "sabr_brother") {
    if (opts.fillOverride) {
      drawTanzilFacelessCharacter(ctx, {
        sk,
        rig,
        x: opts.x,
        groundY: opts.groundY,
        scale,
        facing,
        thobeVariant: "cream",
        alpha,
        frontFacing: opts.frontFacing,
        floorReflection: opts.suppressFloorShadow ? false : opts.floorReflection,
        suppressFloorShadow: opts.suppressFloorShadow,
        scene3DLighting: opts.scene3DLighting,
      });
      return sk;
    }
    drawSabrArticulatedBrotherIn3D(ctx, {
      sk,
      rig,
      x: opts.x,
      groundY: opts.groundY,
      scale,
      facing,
      alpha,
      frontFacing: opts.frontFacing,
      floorReflection: opts.suppressFloorShadow ? false : opts.floorReflection,
      suppressFloorShadow: opts.suppressFloorShadow,
      scene3DLighting: opts.scene3DLighting,
    });
    return sk;
  }

  // @tanzil_quran flat-vector faceless Muslim character skin (kufi + blank head + flat beard + 2-tone thobe)
  // Automatically adapts lighting/shadows/reflections when grounded inside a 3D Cycles world!
  if (opts.characterStyle === "tanzil_vector") {
    drawTanzilFacelessCharacter(ctx, {
      sk,
      rig,
      x: opts.x,
      groundY: opts.groundY,
      scale,
      facing,
      thobeVariant: opts.thobeVariant || "cream",
      alpha,
      frontFacing: opts.frontFacing,
      floorReflection: opts.suppressFloorShadow ? false : opts.floorReflection,
      suppressFloorShadow: opts.suppressFloorShadow,
      scene3DLighting: opts.scene3DLighting,
    });
    return sk;
  }

  const drawBodyGeometry = (isReflection: boolean) => {
    const limbW = 13.5 * scale;
    const armW = 11.2 * scale;
    const footR = 7.5 * scale;
    const handR = 6.2 * scale;
    const headR = 20.5 * scale;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 1. Back (Left) Arm — 2-bone shoulder -> elbow -> hand
    ctx.strokeStyle = backLimbFill;
    ctx.lineWidth = armW;
    ctx.beginPath();
    ctx.moveTo(sk.shoulderL.x, sk.shoulderL.y);
    ctx.lineTo(sk.lElbow.x, sk.lElbow.y);
    ctx.lineTo(sk.lHand.x, sk.lHand.y);
    ctx.stroke();
    if (!isReflection) {
      ctx.strokeStyle = rim;
      ctx.globalAlpha *= 0.45;
      ctx.lineWidth = 1.6 * scale;
      ctx.stroke();
      ctx.globalAlpha = alpha;
    }
    ctx.fillStyle = backLimbFill;
    ctx.beginPath();
    ctx.arc(sk.lHand.x, sk.lHand.y, handR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Back (Left) Leg — 2-bone hip -> knee -> foot
    ctx.strokeStyle = backLimbFill;
    ctx.lineWidth = limbW;
    ctx.beginPath();
    ctx.moveTo(sk.pelvis.x, sk.pelvis.y);
    ctx.lineTo(sk.lKnee.x, sk.lKnee.y);
    ctx.lineTo(sk.lFoot.x, sk.lFoot.y);
    ctx.stroke();
    ctx.fillStyle = backLimbFill;
    ctx.beginPath();
    ctx.ellipse(sk.lFoot.x + facing * 5 * scale, sk.lFoot.y, footR * 1.45, footR * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Front (Right) Leg — 2-bone hip -> knee -> foot
    ctx.strokeStyle = fill;
    ctx.lineWidth = limbW;
    ctx.beginPath();
    ctx.moveTo(sk.pelvis.x, sk.pelvis.y);
    ctx.lineTo(sk.rKnee.x, sk.rKnee.y);
    ctx.lineTo(sk.rFoot.x, sk.rFoot.y);
    ctx.stroke();
    if (!isReflection) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.8 * scale;
      ctx.stroke();
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(sk.rFoot.x + facing * 5 * scale, sk.rFoot.y, footR * 1.5, footR * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Flowing Modest 2D Thobe / Cloak Torso (works cleanly at ANY spine angle & facing direction!)
    const spineDX = sk.neck.x - sk.pelvis.x;
    const spineDY = sk.neck.y - sk.pelvis.y;
    const spineLen = Math.hypot(spineDX, spineDY) || 1;
    const isBowed = rig.torsoLean > 0.95;

    ctx.fillStyle = fill;
    ctx.beginPath();
    if (isBowed) {
      // Smooth curved arched-back thobe silhouette for Ruku & Sujood (zero polygon self-intersection!)
      // Unit perpendicular pointing toward the sky/back side of the bent spine
      let backNx = spineDY / spineLen;
      let backNy = -spineDX / spineLen;
      if (backNy > 0) {
        backNx = -backNx;
        backNy = -backNy;
      }
      const shW = 17 * scale;
      const hipW = 24 * scale;
      const nTopX = sk.neck.x + backNx * shW;
      const nTopY = sk.neck.y + backNy * shW;
      const nBotX = sk.neck.x - backNx * shW;
      const nBotY = sk.neck.y - backNy * shW;
      const pTopX = sk.pelvis.x + backNx * hipW;
      const pTopY = sk.pelvis.y + backNy * hipW;
      const pBotX = sk.pelvis.x - backNx * (hipW * 0.9);
      const pBotY = Math.min(opts.groundY - 4 * scale, sk.pelvis.y - backNy * (hipW * 0.9));

      ctx.moveTo(pTopX, pTopY);
      ctx.quadraticCurveTo(sk.chest.x + backNx * (hipW * 1.05), sk.chest.y + backNy * (hipW * 1.05), nTopX, nTopY);
      ctx.quadraticCurveTo(sk.neck.x + (spineDX / spineLen) * 6 * scale, sk.neck.y + (spineDY / spineLen) * 6 * scale, nBotX, nBotY);
      ctx.quadraticCurveTo(sk.chest.x - backNx * (shW * 0.95), sk.chest.y - backNy * (shW * 0.95), pBotX, pBotY);
      ctx.quadraticCurveTo(sk.pelvis.x - (spineDX / spineLen) * 14 * scale, sk.pelvis.y, pTopX, pTopY);
    } else {
      // Upright / Walking / Sitting flowing modest thobe with hem physics
      let nx = -spineDY / spineLen;
      let ny = spineDX / spineLen;
      if (nx < 0) {
        nx = -nx;
        ny = -ny;
      }
      const shW = 19 * scale;
      const hipW = (24 + rig.robeFlare * 15) * scale;
      const trailPx = rig.robeTrail * 22 * facing * scale;

      const neckLeftX = sk.neck.x - nx * shW;
      const neckLeftY = sk.neck.y - ny * shW;
      const neckRightX = sk.neck.x + nx * shW;
      const neckRightY = sk.neck.y + ny * shW;

      const hemY = Math.min(opts.groundY - 12 * scale, sk.pelvis.y + 44 * scale);
      const hemLeftX =
        Math.min(sk.lKnee.x, sk.rKnee.x, sk.pelvis.x) - (10 + rig.robeFlare * 12) * scale + Math.min(0, trailPx);
      const hemRightX =
        Math.max(sk.lKnee.x, sk.rKnee.x, sk.pelvis.x) + (10 + rig.robeFlare * 12) * scale + Math.max(0, trailPx);
      const hemMidX = (hemLeftX + hemRightX) * 0.5;

      ctx.moveTo(neckLeftX, neckLeftY);
      ctx.quadraticCurveTo(sk.neck.x, sk.neck.y - 6 * scale, neckRightX, neckRightY);
      ctx.quadraticCurveTo(
        sk.chest.x + nx * hipW * 0.85,
        sk.chest.y + ny * hipW * 0.85,
        hemRightX,
        hemY,
      );
      ctx.quadraticCurveTo(hemMidX, hemY + 8 * scale, hemLeftX, hemY);
      ctx.quadraticCurveTo(
        sk.chest.x - nx * hipW * 0.85,
        sk.chest.y - ny * hipW * 0.85,
        neckLeftX,
        neckLeftY,
      );
    }
    ctx.closePath();
    ctx.fill();
    if (!isReflection) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2.3 * scale;
      ctx.stroke();
    }

    // 5. Completely Featureless Flat 2D Head Circle (ZERO eyes, ZERO nose, ZERO mouth)
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(sk.head.x, sk.head.y, headR, 0, Math.PI * 2);
    ctx.fill();
    if (!isReflection) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2.4 * scale;
      ctx.stroke();
    }

    // 6. Front (Right) Arm — 2-bone shoulder -> elbow -> rounded hand
    ctx.strokeStyle = fill;
    ctx.lineWidth = armW * 1.06;
    ctx.beginPath();
    ctx.moveTo(sk.shoulderR.x, sk.shoulderR.y);
    ctx.lineTo(sk.rElbow.x, sk.rElbow.y);
    ctx.lineTo(sk.rHand.x, sk.rHand.y);
    ctx.stroke();
    if (!isReflection) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2.2 * scale;
      ctx.stroke();
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(sk.rHand.x, sk.rHand.y, handR * 1.05, 0, Math.PI * 2);
    ctx.fill();
    if (!isReflection) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.8 * scale;
      ctx.stroke();
    }
  };

  ctx.save();

  // A. Subtle cinematic backlight halo for crisp edge separation against dark/rich Blender worlds
  if (opts.backlightAura !== false) {
    const clearStop = pal.isLight ? "rgba(255,244,210,0)" : "rgba(245,199,107,0)";
    const auraR = 128 * scale;
    const bg = ctx.createRadialGradient(sk.chest.x, sk.chest.y, 10, sk.chest.x, sk.chest.y, auraR);
    bg.addColorStop(0, pal.accentGlow);
    bg.addColorStop(1, clearStop);
    ctx.globalAlpha = alpha * (pal.isLight ? 0.14 : 0.24);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(sk.chest.x, sk.chest.y, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // B. Dynamic 3D Perspective Floor Contact Shadow (adapts width to stride/sujood!)
  if (!opts.suppressFloorShadow) {
    const minFootX = Math.min(sk.lFoot.x, sk.rFoot.x, sk.head.x);
    const maxFootX = Math.max(sk.lFoot.x, sk.rFoot.x, sk.head.x);
    const shadowCx = (minFootX + maxFootX) * 0.5;
    const shadowRx = Math.max(46 * scale, (maxFootX - minFootX) * 0.65 + 28 * scale);
    ctx.globalAlpha = alpha;
    const shGrad = ctx.createRadialGradient(shadowCx, opts.groundY + 7, 4, shadowCx, opts.groundY + 7, shadowRx);
    shGrad.addColorStop(0, "rgba(0,0,0,0.58)");
    shGrad.addColorStop(0.65, "rgba(0,0,0,0.22)");
    shGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(shadowCx, opts.groundY + 7, shadowRx, 13 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // C. Optional Mirror Reflection on Blender Reflective Marble Floor (exact pivot at groundY!)
  if (opts.floorReflection) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, opts.groundY + 2, 1080, 128 * scale);
    ctx.clip();
    ctx.globalAlpha = alpha * (pal.isLight ? 0.10 : 0.19);
    ctx.translate(0, opts.groundY + 3 * scale);
    ctx.scale(1, -0.36);
    ctx.translate(0, -opts.groundY);
    drawBodyGeometry(true);
    ctx.restore();
  }

  // D. Main 2D Articulated Silhouette
  ctx.globalAlpha = alpha;
  drawBodyGeometry(false);

  ctx.restore();
  return sk;
}

// ============================================================================
// SHARED INTERACTIVE PHYSICAL PROPS (USED BY ACTIONS + AI LIVECODE API)
// ============================================================================

export function drawSoftGlow(
  ctx: any,
  x: number,
  y: number,
  radius: number,
  pal: MotionPaletteSpec,
  alpha = 0.55,
  color?: string,
) {
  const r = Math.max(4, radius);
  const clearStop = pal.isLight ? "rgba(255,244,210,0)" : "rgba(245,199,107,0)";
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color || pal.accent);
  g.addColorStop(0.38, pal.accentGlow);
  g.addColorStop(1, clearStop);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawVolumetricRay(
  ctx: any,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  wTop: number,
  wBot: number,
  pal: MotionPaletteSpec,
  alpha = 0.28,
) {
  const clearStop = pal.isLight ? "rgba(255,244,210,0)" : "rgba(245,199,107,0)";
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, pal.accent);
  g.addColorStop(0.5, pal.accentGlow);
  g.addColorStop(1, clearStop);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x1 - wTop / 2, y1);
  ctx.lineTo(x1 + wTop / 2, y1);
  ctx.lineTo(x2 + wBot / 2, y2);
  ctx.lineTo(x2 - wBot / 2, y2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFloorRipples(
  ctx: any,
  cx: number,
  cy: number,
  maxRadius: number,
  count: number,
  t: number,
  pal: MotionPaletteSpec,
  alpha = 0.65,
  color?: string,
) {
  ctx.save();
  ctx.strokeStyle = color || pal.accent;
  for (let i = 0; i < count; i++) {
    const f = ((t * 0.55 + i / count) % 1 + 1) % 1;
    const rx = 22 + f * maxRadius;
    const ry = rx * 0.26;
    const attack = Math.sin(clamp01(f / 0.14) * Math.PI * 0.5);
    ctx.globalAlpha = attack * (1 - f) * clamp01(alpha);
    ctx.lineWidth = 3.2 * (1 - f * 0.5);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOpeningSanctuaryDoor(
  ctx: any,
  cx: number,
  groundY: number,
  width: number,
  height: number,
  openProgress: number,
  pal: MotionPaletteSpec,
  alpha = 1,
) {
  const op = clamp01(openProgress);
  const hw = width / 2;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  // Volumetric floor light spilling forward as doors open
  if (op > 0.02) {
    const spill = ctx.createLinearGradient(cx, groundY, cx, groundY + 115);
    spill.addColorStop(0, pal.accentGlow);
    spill.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spill;
    ctx.globalAlpha = alpha * op * 0.75;
    ctx.beginPath();
    ctx.moveTo(cx - hw * op * 0.9, groundY);
    ctx.lineTo(cx + hw * op * 0.9, groundY);
    ctx.lineTo(cx + hw * (0.9 + op * 0.8), groundY + 110);
    ctx.lineTo(cx - hw * (0.9 + op * 0.8), groundY + 110);
    ctx.closePath();
    ctx.fill();
  }

  // Radiant golden interior revealed behind doors
  ctx.globalAlpha = alpha * (0.25 + op * 0.75);
  const innerG = ctx.createRadialGradient(cx, groundY - height * 0.48, 8, cx, groundY - height * 0.48, height * 0.65);
  innerG.addColorStop(0, "#FFFDF2");
  innerG.addColorStop(0.45, pal.accent);
  innerG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = innerG;
  drawPointedArchPath(ctx, cx, groundY, width * 0.94, height * 0.94);
  ctx.closePath();
  ctx.fill();

  // Swinging double wood/brass door leaves (foreshortened cleanly as they open inward/outward!)
  const leafVisibleW = hw * (1 - op * 0.84);
  const doorH = height * 0.72;
  ctx.globalAlpha = alpha;
  const drawLeaf = (x: number, w: number, isLeft: boolean) => {
    if (w < 4) return;
    const dg = ctx.createLinearGradient(x, groundY - doorH, x + w, groundY);
    dg.addColorStop(0, pal.isLight ? "#593E25" : "#1D2C3F");
    dg.addColorStop(1, pal.isLight ? "#2E1E11" : "#0B1320");
    ctx.fillStyle = dg;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, x, groundY - doorH, w, doorH, 6);
    ctx.fill();
    ctx.stroke();

    // Brass handle ring
    const handleX = isLeft ? x + w - Math.min(14, w * 0.25) : x + Math.min(14, w * 0.25);
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(handleX, groundY - doorH * 0.45, 5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawLeaf(cx - hw, leafVisibleW, true);
  drawLeaf(cx + hw - leafVisibleW, leafVisibleW, false);

  // Outer carved golden archway frame
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 5.5;
  ctx.shadowColor = pal.accentGlow;
  ctx.shadowBlur = 14 + op * 16;
  drawPointedArchPath(ctx, cx, groundY, width, height);
  ctx.stroke();
  ctx.restore();
}

export function drawOpenTurningBook(
  ctx: any,
  cx: number,
  groundY: number,
  scale: number,
  openProgress: number,
  turnCycle: number,
  pal: MotionPaletteSpec,
  alpha = 1,
) {
  const op = clamp01(openProgress);
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp01(alpha);

  // Upward light rays once opened
  if (op > 0.2) {
    drawVolumetricRay(ctx, 0, -48, 0, -295, 36 * op, 220 * op, pal, 0.34 * op);
    drawSoftGlow(ctx, 0, -56, 120 * op, pal, 0.55 * op);
  }

  // Carved wooden X-rehal stand grounded on floor
  ctx.strokeStyle = pal.isLight ? "#5E3B1D" : "#B07C38";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(36, -54);
  ctx.moveTo(42, 0);
  ctx.lineTo(-36, -54);
  ctx.stroke();

  // Open curved pages (scales from closed spine -> wide open book)
  const spread = 12 + 64 * op;
  const pageArch = 26 * op;
  ctx.fillStyle = "#FFFDF4";
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(-spread * 0.5, -34 - pageArch, -spread, -44);
  ctx.lineTo(-spread + 6, -24);
  ctx.quadraticCurveTo(-spread * 0.5, -24 - pageArch * 0.45, 0, -18);
  ctx.quadraticCurveTo(spread * 0.5, -24 - pageArch * 0.45, spread - 6, -24);
  ctx.lineTo(spread, -44);
  ctx.quadraticCurveTo(spread * 0.5, -34 - pageArch, 0, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated flipping page turning right -> left smoothly with fade envelope (zero wrap snap)
  const turnGate = easeInOutCubic(clamp01((op - 0.50) / 0.16));
  if (turnGate > 0.005) {
    const flip = ((turnCycle % 1) + 1) % 1;
    const flipEnv = sinBell2(flip);
    const ang = lerp(-0.15, Math.PI + 0.15, easeInOutCubic(flip));
    const px = Math.cos(ang) * spread * 0.85;
    const py = -36 - Math.sin(ang) * 44;
    ctx.globalAlpha = clamp01(alpha) * turnGate * flipEnv;
    ctx.strokeStyle = "#FFF8E4";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.quadraticCurveTo(px * 0.5, py - 10, px, py);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawSwingingLantern(
  ctx: any,
  handX: number,
  handY: number,
  swingAngle: number,
  scale: number,
  pal: MotionPaletteSpec,
  glowRadius = 190,
  alpha = 1,
) {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(swingAngle);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp01(alpha);

  drawSoftGlow(ctx, 0, 42, glowRadius, pal, 0.62);
  drawSoftGlow(ctx, 0, 42, 42, pal, 0.92, "#FFFDF2");

  // Chain + cap
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 18);
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(-15, 22);
  ctx.quadraticCurveTo(0, 8, 15, 22);
  ctx.closePath();
  ctx.fill();

  // Faceted glowing glass core
  ctx.fillStyle = "#FFF7D6";
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-13, 22);
  ctx.lineTo(13, 22);
  ctx.lineTo(16, 48);
  ctx.lineTo(0, 62);
  ctx.lineTo(-16, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawPhysicalBalanceScale(
  ctx: any,
  cx: number,
  groundY: number,
  scale: number,
  tiltRad: number,
  leftLabel: string,
  rightLabel: string,
  heavyRight: boolean,
  pal: MotionPaletteSpec,
  alpha = 1,
) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp01(alpha);

  // Ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 95, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pedestal & pillar
  ctx.fillStyle = pal.cardBg;
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -78, -22, 156, 22, 10);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, -275);
  ctx.stroke();

  // Top finial diamond
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(0, -305);
  ctx.lineTo(15, -282);
  ctx.lineTo(0, -260);
  ctx.lineTo(-15, -282);
  ctx.closePath();
  ctx.fill();

  // Pivoting beam
  const halfBeam = 165;
  const pivotY = -265;
  const lx = -Math.cos(tiltRad) * halfBeam;
  const ly = pivotY - Math.sin(tiltRad) * halfBeam;
  const rx = Math.cos(tiltRad) * halfBeam;
  const ry = pivotY + Math.sin(tiltRad) * halfBeam;

  ctx.strokeStyle = pal.strokeMain;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  const drawPan = (ax: number, ay: number, label: string, isHeavy: boolean) => {
    const panY = ay + 115;
    ctx.strokeStyle = isHeavy ? pal.accent : pal.strokeDim;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 54, panY);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 54, panY);
    ctx.stroke();

    ctx.strokeStyle = isHeavy ? pal.accent : pal.strokeMain;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ax, panY - 8, 56, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();

    if (isHeavy) {
      drawSoftGlow(ctx, ax, panY - 12, 85, pal, 0.55);
    }

    ctx.fillStyle = isHeavy ? pal.accent : pal.cardBg;
    ctx.strokeStyle = isHeavy ? pal.accent : pal.cardBorder;
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, ax - 66, panY - 36, 132, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHeavy ? (pal.isLight ? "#FFFFFF" : "#071014") : pal.textPrimary;
    ctx.font = '800 18px "SalafiDisplay", "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label.slice(0, 11), ax, panY - 19);
  };

  drawPan(lx, ly, leftLabel || "ДУНЙА", !heavyRight);
  drawPan(rx, ry, rightLabel || "АХИРА", heavyRight);

  ctx.restore();
}

export function drawGrowingOliveTree(
  ctx: any,
  cx: number,
  groundY: number,
  growProg: number,
  t: number,
  pal: MotionPaletteSpec,
  alpha = 1,
) {
  const g = clamp01(growProg);
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  // Glowing seed in soil
  drawSoftGlow(ctx, cx, groundY - 4, 34 + g * 45, pal, 0.5 * (1 - g * 0.4));
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.ellipse(cx, groundY - 4, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (g > 0.03) {
    const trunkP = easeOutCubic(clamp01(g / 0.55));
    const sway = Math.sin(t * 2.1) * 9 * trunkP;
    const trunkH = 230 * trunkP;

    // Ground cast shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 6, 22 + 78 * g, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted trunk
    ctx.strokeStyle = pal.isLight ? "#5C3D22" : "#7A5430";
    ctx.lineWidth = 6 + 15 * trunkP;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, groundY - 4);
    ctx.quadraticCurveTo(cx + sway * 0.35, groundY - trunkH * 0.5, cx + sway, groundY - trunkH);
    ctx.stroke();

    // Branches + lush canopy lobes + glowing golden fruits
    const canopyP = easeOutBack(clamp01((g - 0.32) / 0.68));
    if (canopyP > 0.02) {
      const topX = cx + sway;
      const topY = groundY - trunkH;
      const branches = [
        { dx: -96, dy: -32, r: 58 },
        { dx: 96, dy: -34, r: 58 },
        { dx: -64, dy: -94, r: 62 },
        { dx: 64, dy: -92, r: 62 },
        { dx: 0, dy: -124, r: 74 },
      ];
      for (let i = 0; i < branches.length; i++) {
        const b = branches[i];
        const bx = topX + b.dx * canopyP + Math.sin(t * 2.5 + i) * 4;
        const by = topY + b.dy * canopyP;
        ctx.strokeStyle = pal.isLight ? "#5C3D22" : "#8C633B";
        ctx.lineWidth = 5 * canopyP;
        ctx.beginPath();
        ctx.moveTo(topX, topY + 18);
        ctx.lineTo(bx, by);
        ctx.stroke();

        const rad = b.r * canopyP;
        const lg = ctx.createRadialGradient(bx - rad * 0.3, by - rad * 0.3, rad * 0.1, bx, by, rad);
        lg.addColorStop(0, pal.accent);
        lg.addColorStop(0.45, pal.accentSecondary);
        lg.addColorStop(1, pal.isLight ? "#0C2B22" : "#072018");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();

        // Golden barakah fruit glow
        if (g > 0.68) {
          const fruitP = clamp01((g - 0.68) / 0.32);
          ctx.fillStyle = pal.accent;
          ctx.shadowColor = pal.accentGlow;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(bx + (i % 2 === 0 ? 18 : -18), by + 16, 7.5 * fruitP, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
    }
  }
  ctx.restore();
}

export function drawAnimatedHourglass(
  ctx: any,
  cx: number,
  groundY: number,
  scale: number,
  drainProg: number,
  t: number,
  pal: MotionPaletteSpec,
  alpha = 1,
) {
  const dp = clamp01(drainProg);
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp01(alpha);

  // Floor shadow
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 74, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const H = 260;
  const W2 = 72;

  // Brass top & bottom caps
  ctx.fillStyle = pal.accent;
  drawRoundedRect(ctx, -W2 - 12, -H - 18, (W2 + 12) * 2, 18, 8);
  ctx.fill();
  drawRoundedRect(ctx, -W2 - 12, -16, (W2 + 12) * 2, 16, 8);
  ctx.fill();

  // Glass outline
  ctx.strokeStyle = pal.strokeMain;
  ctx.lineWidth = 4;
  ctx.fillStyle = pal.isLight ? "rgba(255,252,240,0.35)" : "rgba(15,28,44,0.45)";
  ctx.beginPath();
  ctx.moveTo(-W2, -H);
  ctx.bezierCurveTo(-W2, -H * 0.58, -10, -H * 0.56, -8, -H * 0.5);
  ctx.bezierCurveTo(-10, -H * 0.44, -W2, -H * 0.42, -W2, -16);
  ctx.lineTo(W2, -16);
  ctx.bezierCurveTo(W2, -H * 0.42, 10, -H * 0.44, 8, -H * 0.5);
  ctx.bezierCurveTo(10, -H * 0.56, W2, -H * 0.58, W2, -H);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top remaining golden sand
  const topRem = 1 - dp * 0.88;
  const topH = topRem * (H * 0.36);
  const topW = 10 + topRem * (W2 - 16);
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(-topW, -H * 0.52 - topH);
  ctx.lineTo(topW, -H * 0.52 - topH);
  ctx.lineTo(4, -H * 0.5);
  ctx.lineTo(-4, -H * 0.5);
  ctx.closePath();
  ctx.fill();

  // Falling golden sand stream & sparkling grains
  ctx.strokeStyle = "#FFF4B8";
  ctx.lineWidth = 3.5;
  ctx.setLineDash([7, 5]);
  ctx.lineDashOffset = -t * 140;
  ctx.beginPath();
  ctx.moveTo(0, -H * 0.5);
  ctx.lineTo(0, -22);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bottom piling sand cone
  const botH = 12 + dp * (H * 0.35);
  const botW = 24 + dp * (W2 - 26);
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(-botW, -18);
  ctx.quadraticCurveTo(0, -18 - botH * 1.35, botW, -18);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawWaterFountainBasin(
  ctx: any,
  cx: number,
  groundY: number,
  t: number,
  splashIntensity: number,
  pal: MotionPaletteSpec,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);

  // Pedestal shadow
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 6, 72, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved stone basin pedestal
  ctx.fillStyle = pal.cardBg;
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 3.2;
  drawRoundedRect(ctx, cx - 26, groundY - 82, 52, 82, 8);
  ctx.fill();
  ctx.stroke();

  // Wide stone bowl
  ctx.beginPath();
  ctx.moveTo(cx - 78, groundY - 108);
  ctx.lineTo(cx + 78, groundY - 108);
  ctx.quadraticCurveTo(cx + 62, groundY - 72, cx, groundY - 70);
  ctx.quadraticCurveTo(cx - 62, groundY - 72, cx - 78, groundY - 108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shimmering aqua water surface
  ctx.fillStyle = "#67E8F9";
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.ellipse(cx, groundY - 108, 68, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sparkling water droplets splashing upward when hands scoop/wash (C∞ smooth fade)
  const splashGate = smoothstep((splashIntensity - 0.02) / 0.16);
  if (splashGate > 0.005) {
    for (let i = 0; i < 10; i++) {
      const f = ((t * 2.2 + i * 0.13) % 1 + 1) % 1;
      const spread = ((i % 5) - 2) * 28;
      const dx = cx + spread * f;
      const dy = groundY - 114 - Math.sin(f * Math.PI) * (58 + (i % 3) * 24) * splashIntensity;
      ctx.fillStyle = i % 2 === 0 ? "#E0F2FE" : pal.accent;
      ctx.globalAlpha = alpha * splashGate * sinBell2(f) * 0.9;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2 + (i % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ============================================================================
// MASTER 30-ACTION CHOREOGRAPHY RENDERER
// ============================================================================

export interface RealActionRenderParams {
  action: RealActionId;
  /** Scene progress 0.0 (startSec) -> 1.0 (endSec) */
  p: number;
  /** Local seconds elapsed in scene */
  localT: number;
  /** Voice energy 0..1 synced to spoken syllables */
  voiceEnergy: number;
  palette: MotionPaletteSpec;
  sceneAlpha: number;
  /** Grounded floor Y (default 1134 inside safe zone above y=1188 sub-label) */
  groundY?: number;
  /** Center X (default 520 inside TikTok right-rail safe corridor) */
  stageCx?: number;
  /** "blender_grounded" adds marble floor reflections; "tanzil_vector" integrates cleanly onto flat-vector worlds */
  overlayMode?: "blender_grounded" | "canvas_25d" | "tanzil_vector";
  /** Character visual style (defaults to crisp @tanzil_quran flat-vector faceless style) */
  characterStyle?: "tanzil_vector" | "cinema_silhouette" | "sabr_brother";
  /** Active @tanzil_quran storybook world (enables tailored scene props like doorway barrier & wall flip counter) */
  tanzilWorld?: TanzilWorldId;
  /** Active Blender 4.2 Cycles 3D story scene ID (calibrates 3D floor reflection & ambient lighting grade!) */
  blenderStoryScene?: Blender3DStorySceneId;
  /** True when rendering clean-albedo transparent RGBA frames to embed PHYSICALLY inside Blender 4.2 Cycles */
  forBlender3DCard?: boolean;
  leftLabel?: string;
  rightLabel?: string;
}

/**
 * Renders ANY of the 31 physical real-action choreographies cleanly at 30fps.
 * Every action progresses smoothly from p = 0.0 -> 1.0 so the viewer LITERALLY SEES
 * the action described by the narration happening in real time!
 */
export function renderRealActionScene(ctx: any, params: RealActionRenderParams): void {
  const {
    action,
    localT,
    voiceEnergy,
    palette: pal,
    sceneAlpha,
    overlayMode = "blender_grounded",
    tanzilWorld,
    blenderStoryScene,
    forBlender3DCard = false,
    leftLabel,
    rightLabel,
  } = params;
  const p = clamp01(params.p);
  const groundY = params.groundY ?? 1134;
  const cx = params.stageCx ?? 520;
  const reflect = !forBlender3DCard && overlayMode === "blender_grounded";
  const charStyle: "tanzil_vector" | "cinema_silhouette" | "sabr_brother" = params.characterStyle ?? "tanzil_vector";
  // Pure flat-2D Tanzil storybook HUD widgets (meters, wall flip counters, doorway barrier) ONLY appear in flat 2D mode,
  // never as cartoon stickers floating on top of photorealistic 3D Cycles worlds!
  const isTanzil = charStyle === "tanzil_vector" && overlayMode === "tanzil_vector" && !forBlender3DCard;
  const worldTheme = tanzilWorld ? getTanzilWorldTheme(tanzilWorld) : null;
  const lighting3D = reflect ? buildScene3DCharacterLighting(pal, blenderStoryScene, 0.04) : undefined;
  const grade3D = reflect || forBlender3DCard ? getPalette3DLightingGrade(pal.id) : null;
  const primaryThobe: TanzilThobeVariant = grade3D?.harmonizedPrimaryThobe || worldTheme?.defaultPrimaryThobe || "cream";
  const secondaryThobe: TanzilThobeVariant = grade3D?.harmonizedSecondaryThobe || worldTheme?.defaultSecondaryThobe || "sage_teal";
  const secondFill = pal.isLight ? "#1F4F42" : "#1B2E42";

  // Local wrapper so EVERY human real action automatically uses the active characterStyle,
  // palette-harmonized thobes, and true 3D Cycles lighting integration when grounded on 3D worlds!
  const drawArticulatedKinematicsPerson = (c: any, o: DrawKinematicPersonOpts): ComputedSkeleton =>
    drawArticulatedKinematicsPersonImpl(c, {
      ...o,
      characterStyle: o.characterStyle ?? charStyle,
      thobeVariant: o.thobeVariant ?? (o.fillOverride ? secondaryThobe : primaryThobe),
      suppressFloorShadow: forBlender3DCard || o.suppressFloorShadow,
      floorReflection: forBlender3DCard ? false : o.floorReflection,
      scene3DLighting: forBlender3DCard ? undefined : o.scene3DLighting ?? lighting3D,
    });

  ctx.save();
  ctx.globalAlpha = clamp01(sceneAlpha);

  // Subtle floor stage line only in legacy Canvas 2.5D mode (Blender 3D & Tanzil worlds draw their own grounded floor!)
  if (!reflect && overlayMode !== "tanzil_vector") {
    ctx.save();
    const gl = ctx.createLinearGradient(140, groundY, 900, groundY);
    gl.addColorStop(0, "rgba(0,0,0,0)");
    gl.addColorStop(0.25, pal.accent);
    gl.addColorStop(0.75, pal.accent);
    gl.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = sceneAlpha * 0.45;
    ctx.strokeStyle = gl;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(140, groundY);
    ctx.lineTo(900, groundY);
    ctx.stroke();
    ctx.restore();
  }

  switch (action) {
    // =========================================================================
    // 1. PRAY SALAH -> RUKU -> SUJOOD (Full smooth prayer sequence!)
    // =========================================================================
    case "pray_salah_sujood": {
      // Prayer mat grounded on floor (crisp @tanzil_quran emerald-teal mat with gold trim in Tanzil mode)
      ctx.save();
      ctx.fillStyle = isTanzil ? "#1B5E54" : pal.cardBg;
      ctx.strokeStyle = isTanzil ? "#F4C54C" : pal.accent;
      ctx.lineWidth = isTanzil ? 4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 155, groundY - 4);
      ctx.lineTo(cx + 165, groundY - 4);
      ctx.lineTo(cx + 195, groundY + 20);
      ctx.lineTo(cx - 185, groundY + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isTanzil) {
        ctx.strokeStyle = "rgba(244, 197, 76, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 135, groundY + 3);
        ctx.lineTo(cx + 145, groundY + 3);
        ctx.stroke();
      }
      ctx.restore();

      // Authentic Sunnah 6-phase prayer transition (NEVER skips upright Qawmah / I'tidal!):
      // Qiyam (0..0.12) -> Ruku bow + hold (0.12..0.32) -> Rise to upright Qawmah / I'tidal + hold (0.32..0.54)
      // -> Kneeling descent (0.54..0.68) -> Sujood prostration + tuma'ninah (0.68..1.0)
      let rig: PoseRig;
      if (p < 0.12) {
        const u = easeInOutCubic(p / 0.12);
        rig = blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, u);
      } else if (p < 0.32) {
        const u = easeInOutCubic(clamp01((p - 0.12) / 0.12));
        rig = blendPoseRig(POSE_HEART_HANDS, POSE_RUKU_BOW, u);
      } else if (p < 0.54) {
        const u = easeInOutCubic(clamp01((p - 0.32) / 0.12));
        rig = blendPoseRig(POSE_RUKU_BOW, POSE_HEART_HANDS, u);
      } else if (p < 0.68) {
        const u = easeInOutCubic((p - 0.54) / 0.14);
        rig = blendPoseRig(POSE_HEART_HANDS, POSE_KNEEL_TASHAAHUD, u);
      } else {
        const u = easeInOutCubic(clamp01((p - 0.68) / 0.16));
        rig = blendPoseRig(POSE_KNEEL_TASHAAHUD, POSE_SUJOOD, u);
      }

      // Tranquil expanding golden sakina ripples when forehead descends into sujood (smooth C2 onset from 0.000!)
      const sakinaAlpha = smoothstep(clamp01((p - 0.68) / 0.22)) * sceneAlpha;
      if (sakinaAlpha > 0.005) {
        drawFloorRipples(ctx, cx + 25, groundY + 2, 270, 4, localT, pal, sakinaAlpha * 0.78);
        drawVolumetricRay(ctx, cx + 10, 640, cx + 10, groundY, 75, 290, pal, sakinaAlpha * (0.24 + voiceEnergy * 0.12));
      }

      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 15,
        groundY,
        scale: 1.15,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // 2. RAISE HANDS DUA (Steps calmly -> smoothly lifts cupped hands skyward!)
    // =========================================================================
    case "raise_hands_dua": {
      const walkEnd = 0.26;
      let rig: PoseRig;
      let curX = cx;
      if (p < walkEnd) {
        const u = smoothstep(p / walkEnd);
        curX = lerp(cx - 110, cx, u);
        const stopU = smoothstep(clamp01((p - 0.16) / 0.10));
        rig = blendPoseRig(
          buildWalkPoseRig(localT * 5.8, { speed: 0.85 * (1 - stopU * 0.45) }),
          POSE_STAND_IDLE,
          stopU,
        );
      } else {
        const lift = smoothstep(clamp01((p - walkEnd) / 0.32));
        const breathe = Math.sin(localT * 2.4) * 0.05;
        const targetDua: PoseRig = {
          ...POSE_DUA_RAISED,
          lShoulder: POSE_DUA_RAISED.lShoulder + breathe,
          rShoulder: POSE_DUA_RAISED.rShoulder + breathe,
          breath: Math.sin(localT * 2.4) * 2.5,
        };
        rig = blendPoseRig(POSE_STAND_IDLE, targetDua, lift);
      }

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.14,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Ascending golden light streams rising directly from the raised cupped hands (C2/C∞ smooth)
      const duaGlow = smoothstep(clamp01((p - 0.34) / 0.3));
      if (duaGlow > 0.005) {
        const midHandX = (sk.lHand.x + sk.rHand.x) * 0.5;
        const midHandY = (sk.lHand.y + sk.rHand.y) * 0.5;
        drawSoftGlow(ctx, midHandX, midHandY - 12, 115 * duaGlow, pal, 0.55 * duaGlow * sceneAlpha);
        drawVolumetricRay(ctx, midHandX, 625, midHandX, midHandY, 175, 48, pal, (0.28 + voiceEnergy * 0.14) * duaGlow * sceneAlpha);

        for (let i = 0; i < 10; i++) {
          const f = ((localT * 0.72 + i / 10) % 1 + 1) % 1;
          const ox = midHandX + Math.sin(f * 5 + i * 1.4) * (24 + f * 48);
          const oy = midHandY - 8 - f * 290;
          ctx.fillStyle = i % 2 === 0 ? pal.accent : "#FFFDF0";
          ctx.globalAlpha = sinBell2(f) * duaGlow * sceneAlpha * 0.9;
          ctx.beginPath();
          ctx.arc(ox, oy, 3 + (1 - f) * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    // =========================================================================
    // 3. GIVE SADAQAH (Walks over -> passes glowing gift + @tanzil_quran gold coins & generosity meters!)
    // =========================================================================
    case "give_sadaqah": {
      if (isTanzil) {
        drawTanzilGenerosityMeterAndCoins(ctx, {
          cx,
          groundY,
          p,
          localT,
          leftLabel: leftLabel || "ДАРЕНИЕ",
          rightLabel: rightLabel || "БАРАКА",
          alpha: sceneAlpha,
        });
      }

      const approach = clamp01(p / 0.44);
      const handoff = clamp01((p - 0.40) / 0.36);
      const giverX = lerp(245, 425, easeOutCubic(approach));
      const receiverX = lerp(770, 625, easeOutCubic(clamp01((p - 0.15) / 0.45)));

      const giverStopBlend = easeInOutCubic(clamp01((approach - 0.76) / 0.22));
      const giverWalk = buildWalkPoseRig(localT * 6.0, { speed: 0.95 * (1 - giverStopBlend * 0.5), carryRightArm: true });
      const giverGive = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, easeOutCubic(handoff));
      const giverRig = blendPoseRig(giverWalk, giverGive, giverStopBlend);

      const recApproach = clamp01((p - 0.15) / 0.45);
      const recWalkIn = easeInOutCubic(clamp01(recApproach / 0.14));
      const recWalkOut = 1 - easeInOutCubic(clamp01((recApproach - 0.78) / 0.20));
      const recWalkWeight = recWalkIn * recWalkOut;
      const recWalk = buildWalkPoseRig(localT * 5.4, { speed: 0.75 });
      const recReceive = blendPoseRig(POSE_STAND_IDLE, POSE_RECEIVE_GRATEFUL, easeOutCubic(handoff));
      const receiverRig = blendPoseRig(recReceive, recWalk, recWalkWeight);

      const skGiver = drawArticulatedKinematicsPerson(ctx, {
        x: giverX,
        groundY,
        scale: 1.12,
        facing: 1,
        rig: giverRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const skRec = drawArticulatedKinematicsPerson(ctx, {
        x: receiverX,
        groundY,
        scale: 1.09,
        facing: -1,
        rig: receiverRig,
        palette: pal,
        fillOverride: secondFill,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Glowing Sadaqah gift moving physically from Giver's rHand -> Receiver's rHand!
      const giftT = easeInOutCubic(clamp01((p - 0.46) / 0.34));
      const gx = lerp(skGiver.rHand.x + 6, skRec.rHand.x - 6, giftT);
      const gy = lerp(skGiver.rHand.y - 6, skRec.rHand.y - 6, giftT) - Math.sin(giftT * Math.PI) * 24;
      drawSoftGlow(ctx, gx, gy, 72 + giftT * 45, pal, 0.72 * sceneAlpha);

      // Stylized glowing golden charity gift parcel / lantern box
      ctx.save();
      ctx.translate(gx, gy);
      ctx.fillStyle = pal.accent;
      ctx.strokeStyle = "#FFF8E1";
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, -14, -12, 28, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 12);
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.restore();

      // Multiplying Barakah sparks rising upward once received (C2/C∞ smooth fade)
      const mul = smoothstep((giftT - 0.35) / 0.65);
      if (mul > 0.005) {
        for (let s = 0; s < 12; s++) {
          const f = ((localT * 0.85 + s / 12) % 1 + 1) % 1;
          const sx = (gx + skRec.rHand.x) * 0.5 + Math.sin(f * 6 + s * 1.3) * (35 + f * 55);
          const sy = gy - 15 - f * 250;
          ctx.fillStyle = s % 2 === 0 ? pal.accent : pal.accentSecondary;
          ctx.globalAlpha = sinBell2(f) * mul * sceneAlpha * 0.92;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5 + (s % 3) * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    // =========================================================================
    // 4. READ & OPEN QURAN (Reaches out -> physically opens book -> turns pages!)
    // =========================================================================
    case "read_open_quran": {
      const openP = easeInOutCubic(clamp01((p - 0.14) / 0.34));
      const readSway = Math.sin(localT * 2.1) * 0.055;
      const sitRig: PoseRig = {
        ...POSE_SIT_READ,
        torsoLean: POSE_SIT_READ.torsoLean + readSway,
        headTilt: POSE_SIT_READ.headTilt + readSway * 0.6,
        rShoulder: lerp(0.55, 0.88, Math.sin(clamp01(p / 0.45) * Math.PI)),
        rElbow: lerp(0.92, 0.45, Math.sin(clamp01(p / 0.45) * Math.PI)),
      };

      // Warm floor lantern beside the reader on left
      drawSwingingLantern(ctx, cx - 195, groundY - 62, 0, 0.92, pal, 165, sceneAlpha);

      // Open Quran on carved wooden rehal right in front of the reader's hands
      drawOpenTurningBook(ctx, cx + 115, groundY, 1.15, openP, localT * 0.45, pal, sceneAlpha);

      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 55,
        groundY,
        scale: 1.15,
        facing: 1,
        rig: sitRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // 5. PERFORM WUDU / WASHING (Bends to water basin -> washes hands & arms!)
    // =========================================================================
    case "perform_wudu_wash": {
      if (isTanzil && tanzilWorld === "tanzil_teal_counter_room") {
        drawTanzilFlipCounter(ctx, {
          cx,
          cy: 608,
          label: "DAYS",
          value: 1 + Math.floor(p * 7.99),
          flipPhase: localT * 1.4,
          scale: 0.90,
          alpha: sceneAlpha,
        });
        drawTanzilFloatingShelfProps(ctx, cx, 816, sceneAlpha * 0.95);
      }

      const basinX = cx + 115;
      const scoopCycle = Math.sin(localT * 4.4);
      const washActive = smoothstep(clamp01((p - 0.15) / 0.25));
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10 + washActive * 6,
        torsoLean: lerp(0.08, 0.36 + scoopCycle * 0.06, washActive),
        headTilt: lerp(0.1, 0.34, washActive),
        lShoulder: lerp(0.2, 0.82 + scoopCycle * 0.22, washActive),
        lElbow: lerp(0.35, 0.72 - scoopCycle * 0.28, washActive),
        rShoulder: lerp(0.25, 0.96 - scoopCycle * 0.22, washActive),
        rElbow: lerp(0.4, 0.65 + scoopCycle * 0.28, washActive),
      };

      drawWaterFountainBasin(ctx, basinX, groundY, localT, washActive, pal, sceneAlpha);

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx - 65,
        groundY,
        scale: 1.12,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Dark specks lifting off arms & smoothly transmuting into luminous purity droplets (0% onset/color pop!)
      const purifyP = smoothstep(clamp01((p - 0.35) / 0.65));
      if (purifyP > 0.005) {
        ctx.save();
        drawSoftGlow(ctx, sk.rHand.x, sk.rHand.y, 95 * purifyP, pal, 0.45 * purifyP * sceneAlpha, "#7DD3FC");
        for (let i = 0; i < 8; i++) {
          const df = clamp01(purifyP * 1.25 - i * 0.08);
          if (df > 0.005 && df < 0.995) {
            const env = Math.sin(df * Math.PI);
            const lightBlend = smoothstep(clamp01((df - 0.22) / 0.34));
            const px = sk.rHand.x + Math.sin(i * 2.1) * 45 * df;
            const py = sk.rHand.y - df * 130;
            const pr = 5 * (1 - df * 0.45);
            if (lightBlend < 0.995) {
              ctx.fillStyle = "rgba(60,70,85,0.75)";
              ctx.globalAlpha = env * (1 - lightBlend) * sceneAlpha;
              ctx.beginPath();
              ctx.arc(px, py, pr, 0, Math.PI * 2);
              ctx.fill();
            }
            if (lightBlend > 0.005) {
              ctx.fillStyle = "#BAE6FD";
              ctx.globalAlpha = env * lightBlend * sceneAlpha;
              ctx.beginPath();
              ctx.arc(px, py, pr, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 6. CARRY HEAVY BURDEN -> TAWAKKUL RELIEF (Hunched -> cracks & dissolves -> stands tall!)
    // =========================================================================
    case "carry_burden_to_relief": {
      const carryEnd = 0.42;
      const shatterStart = 0.46;
      const kneelEnd = shatterStart + 0.14;
      const shatterP = clamp01((p - shatterStart) / 0.34);
      const shatterEase = smoothstep(shatterP);

      let curX: number;
      let rig: PoseRig;
      if (p < carryEnd) {
        const u = p / carryEnd;
        curX = lerp(285, cx, easeOutCubic(u));
        const settle = smoothstep(clamp01((p - (carryEnd - 0.10)) / 0.10));
        const walkRig = buildWalkPoseRig(localT * 4.0, { speed: 0.72 * (1 - settle * 0.4), hunched: true });
        rig = blendPoseRig(walkRig, POSE_HUNCHED_BURDEN, settle);
      } else if (p < kneelEnd) {
        curX = cx;
        rig = blendPoseRig(
          POSE_HUNCHED_BURDEN,
          POSE_KNEEL_TASHAAHUD,
          smoothstep(clamp01((p - carryEnd) / (kneelEnd - carryEnd))),
        );
      } else {
        curX = cx;
        const riseP = easeOutBack(clamp01((p - kneelEnd) / (1 - kneelEnd)));
        rig = blendPoseRig(POSE_KNEEL_TASHAAHUD, POSE_VICTORY_FREE, riseP);
      }

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.12,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Heavy dark jagged rock burden sitting cleanly behind hunched back -> cracks gold -> dissolves smoothly to 0!
      const rockX = sk.chest.x - 44;
      const rockY = sk.chest.y - 54 - shatterEase * 75;
      const rockAlpha = (1 - shatterEase) * sceneAlpha;
      if (rockAlpha > 0.004) {
        const crackBlend = smoothstep(clamp01(shatterP / 0.16));
        ctx.save();
        ctx.translate(rockX, rockY);
        ctx.globalAlpha = rockAlpha;
        ctx.fillStyle = "#1E293B";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-48, 12);
        ctx.lineTo(-38, -28);
        ctx.lineTo(4, -44);
        ctx.lineTo(44, -22);
        ctx.lineTo(42, 18);
        ctx.lineTo(-8, 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Smooth golden outline & fracture seams igniting across the burden (0% 1-frame snap!)
        if (crackBlend > 0.005) {
          ctx.strokeStyle = pal.accent;
          ctx.globalAlpha = rockAlpha * crackBlend;
          ctx.lineWidth = 3.2;
          ctx.stroke();
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-25, -24);
          ctx.lineTo(0, -2);
          ctx.lineTo(26, -18);
          ctx.moveTo(0, -2);
          ctx.lineTo(-12, 22);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Golden relief motes & rising light once burden shatters (smooth C2 ignition & fade = 0% 96%-alpha pop!)
      if (shatterP > 0.005) {
        const glowEnv = smoothstep(clamp01(shatterP / 0.18));
        drawSoftGlow(ctx, curX, sk.chest.y - 35, 190 * shatterEase, pal, 0.52 * glowEnv * sceneAlpha);
        const moteOnset = smoothstep(clamp01(shatterP / 0.14));
        const moteDecay = 1 - smoothstep(clamp01((shatterP - 0.55) / 0.45)) * 0.78;
        ctx.save();
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2;
          const dist = 20 + easeOutCubic(shatterP) * 195;
          ctx.fillStyle = i % 2 === 0 ? pal.accent : "#FFFDF0";
          ctx.globalAlpha = moteOnset * moteDecay * sceneAlpha;
          ctx.beginPath();
          ctx.arc(rockX + Math.cos(ang) * dist, rockY + Math.sin(ang) * dist - shatterEase * 85, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 7. BREAK SIN CHAINS (Strains taut iron chains -> snaps them -> steps free!)
    // =========================================================================
    case "break_sin_chains": {
      const snapTime = 0.42;
      const snapP = clamp01((p - snapTime) / 0.36);
      const snapEase = smoothstep(snapP);
      // Smooth C2 shake release across [snapTime, snapTime + 0.05] (eliminates 3.5px horizontal teleport!)
      const shakeEnv =
        p < snapTime
          ? smoothstep(clamp01(p / snapTime))
          : 1 - smoothstep(clamp01((p - snapTime) / 0.05));
      const tensionShake = Math.sin(localT * 36) * 3.5 * shakeEnv;

      let rig: PoseRig;
      let curX = cx + tensionShake;
      if (p < snapTime) {
        rig = POSE_CHAIN_STRAIN;
      } else if (p < 0.76) {
        rig = blendPoseRig(POSE_CHAIN_STRAIN, POSE_VICTORY_FREE, easeOutBack(clamp01((p - snapTime) / 0.28)));
      } else {
        const stepOut = clamp01((p - 0.76) / 0.24);
        curX = lerp(cx, cx + 95, easeOutCubic(stepOut));
        const walkBlend = smoothstep(clamp01((p - 0.76) / 0.11));
        rig = blendPoseRig(POSE_VICTORY_FREE, buildWalkPoseRig(localT * 6.0, { speed: 0.9 }), walkBlend);
      }

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.14,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Heavy iron chains physically anchored to ground stones -> pull taut -> snap cleanly at exact p === snapTime!
      const leftAnchorX = cx - 235;
      const rightAnchorX = cx + 235;
      const snapOriginSk =
        snapP > 0 ? computeSkeleton(cx, groundY, 1.14, 1, POSE_CHAIN_STRAIN) : sk;
      const chainLeftEnd = snapP > 0 ? snapOriginSk.lHand : sk.lHand;
      const chainRightEnd = snapP > 0 ? snapOriginSk.rHand : sk.rHand;
      const goldFlashBlend = smoothstep(clamp01(snapP / 0.16));
      ctx.save();
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";

      const drawChainLine = (x1: number, y1: number, x2: number, y2: number, broken: number) => {
        const links = 5;
        const brokenEase = smoothstep(clamp01(broken * 1.1));
        const flyDir = x1 < cx ? -1 : 1;
        for (let i = 0; i < links; i++) {
          const frac = (i + 0.5) / links;
          const isOuterBroken = i >= 3;
          const linkFade = isOuterBroken
            ? 1 - smoothstep(clamp01(broken / 0.28))
            : 1 - brokenEase * 0.65;
          if (linkFade <= 0.005) continue;
          const flyOut = isOuterBroken ? smoothstep(clamp01(broken / 0.28)) * (i - 2) * 38 : 0;
          const lx = lerp(x1, x2, frac) + flyDir * flyOut;
          const ly = Math.min(
            groundY - 6,
            lerp(y1, y2, frac) + broken * broken * (i + 1) * 34 - flyOut * 0.35,
          );
          const ang = lerp(Math.atan2(y2 - y1, x2 - x1), 0, brokenEase) + (isOuterBroken ? flyDir * flyOut * 0.015 : 0);
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(ang);
          ctx.strokeStyle = "#64748B";
          ctx.globalAlpha = linkFade * (1 - goldFlashBlend * 0.85) * sceneAlpha;
          drawRoundedRect(ctx, -16, -7, 32, 14, 7);
          ctx.stroke();
          if (goldFlashBlend > 0.005) {
            ctx.strokeStyle = pal.accent;
            ctx.globalAlpha = linkFade * goldFlashBlend * sceneAlpha;
            drawRoundedRect(ctx, -16, -7, 32, 14, 7);
            ctx.stroke();
          }
          ctx.restore();
        }
      };

      drawChainLine(leftAnchorX, groundY - 8, chainLeftEnd.x, chainLeftEnd.y, snapP);
      drawChainLine(rightAnchorX, groundY - 8, chainRightEnd.x, chainRightEnd.y, snapP);

      // Explosive golden flash & flying chain shards with smooth C2 ignition onset (0% 98%-alpha pop!)
      if (snapP > 0.005) {
        const sparkOnset = smoothstep(clamp01(snapP / 0.12));
        drawSoftGlow(ctx, cx, sk.chest.y, 175 * Math.sin(clamp01(snapP) * Math.PI), pal, 0.85 * sparkOnset * sceneAlpha);
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          const dist = 25 + easeOutCubic(snapP) * 210;
          ctx.fillStyle = pal.accent;
          ctx.globalAlpha = sparkOnset * (1 - snapEase) * sceneAlpha;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * dist, sk.chest.y + Math.sin(ang) * dist, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 8. SHIELD DEFLECTING TRIALS (Braced stance -> raises shield -> darts shatter!)
    // =========================================================================
    case "shield_deflect_trials": {
      const raiseP = easeOutBack(clamp01(p / 0.28));
      // Smooth C1 impact recoil pulse synced to incoming dart hits
      const dartCycle = ((localT * 1.15) % 1 + 1) % 1;
      const recoilWave = dartCycle > 0.72 ? Math.sin(((dartCycle - 0.72) / 0.28) * Math.PI) : 0;
      const recoil = recoilWave * recoilWave * -8;

      const rig = blendPoseRig(POSE_STAND_IDLE, POSE_SHIELD_BRACE, raiseP);
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx - 105 + recoil,
        groundY,
        scale: 1.14,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Glowing geometric golden shield held directly by right forearm/hand
      const shX = sk.rHand.x + 18;
      const shY = sk.rHand.y + 8;
      ctx.save();
      ctx.globalAlpha = sceneAlpha * clamp01(raiseP);
      drawSoftGlow(ctx, shX, shY, 125, pal, 0.45 * sceneAlpha);
      ctx.fillStyle = pal.cardBg;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(shX, shY - 82);
      ctx.quadraticCurveTo(shX + 46, shY - 52, shX + 42, shY + 12);
      ctx.quadraticCurveTo(shX + 34, shY + 68, shX, shY + 90);
      ctx.quadraticCurveTo(shX - 24, shY + 64, shX - 22, shY + 12);
      ctx.quadraticCurveTo(shX - 22, shY - 52, shX, shY - 82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Incoming dark red storm darts flying from off-screen right -> shattering into golden sparks at shield edge!
      for (let i = 0; i < 4; i++) {
        const f = ((localT * 1.15 + i * 0.25) % 1 + 1) % 1;
        const dy = shY - 52 + i * 34;
        const impactX = shX + 46;
        if (f < 0.74) {
          const flyU = f / 0.74;
          const dx = lerp(1120, impactX, flyU);
          const entryFade = easeInOutCubic(clamp01(flyU / 0.14));
          ctx.strokeStyle = pal.warningColor;
          ctx.lineWidth = 4.2;
          ctx.lineCap = "round";
          ctx.globalAlpha = 0.88 * entryFade * sceneAlpha;
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx + 58, dy);
          ctx.stroke();
        } else {
          const sp = (f - 0.74) / 0.26;
          const sparkEnv = Math.sin(clamp01(sp / 0.18) * Math.PI * 0.5) * (1 - sp);
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 3;
          ctx.globalAlpha = sparkEnv * sceneAlpha;
          ctx.beginPath();
          ctx.arc(impactX, dy, 4 + sp * 40, -Math.PI * 0.6, Math.PI * 0.6);
          ctx.stroke();
          for (let k = -1; k <= 1; k++) {
            ctx.fillStyle = pal.accent;
            ctx.beginPath();
            ctx.arc(impactX + sp * 48, dy + k * sp * 42, 4.5 * (1 - sp), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 9. UNLOCK & OPEN SANCTUARY DOOR (Or @tanzil_quran House Doorway + Lifting Striped Barrier!)
    // =========================================================================
    case "unlock_open_door": {
      if (isTanzil && tanzilWorld === "tanzil_home_doorway") {
        // Signature @tanzil_quran "DUA FOR LEAVING THE HOUSE" doorway staging:
        // Front-facing cream-thobe Muslim man standing in the centered arched doorway
        // behind the red-and-white striped barrier arm that smoothly lifts open!
        const liftP = easeInOutCubic(clamp01((p - 0.34) / 0.44));
        const duaRaiseP = easeInOutCubic(clamp01((p - 0.14) / 0.32));
        const stepOutP = easeOutCubic(clamp01((p - 0.62) / 0.38));

        const doorRig = blendPoseRig(
          {
            ...POSE_STAND_IDLE,
            lShoulder: -0.14,
            lElbow: 0.08,
            rShoulder: 0.14,
            rElbow: -0.08,
          },
          {
            ...POSE_STAND_IDLE,
            lShoulder: -0.26,
            lElbow: 0.55,
            rShoulder: 0.26,
            rElbow: -0.55,
            headTilt: -0.04,
          },
          duaRaiseP * (1 - stepOutP * 0.45),
        );

        // Warm golden protection light glowing softly behind him as barrier lifts
        if (liftP > 0.05) {
          drawSoftGlow(ctx, cx, groundY - 210, 195 * liftP, pal, 0.45 * liftP * sceneAlpha);
        }

        drawArticulatedKinematicsPerson(ctx, {
          x: cx,
          groundY: groundY + stepOutP * 14,
          scale: lerp(1.16, 1.28, stepOutP),
          facing: 1,
          rig: doorRig,
          palette: pal,
          alpha: sceneAlpha,
          floorReflection: false,
          thobeVariant: "cream",
          frontFacing: true,
        });

        // Animated red-and-white diagonal striped barrier arm right in front of the doorway!
        drawTanzilDoorwayBarrier(ctx, {
          hingeX: cx - 196,
          hingeY: groundY - 160,
          armLength: 382,
          liftProgress: liftP,
          alpha: sceneAlpha,
        });
        break;
      }

      const doorX = cx + 125;
      const walkToDoor = clamp01(p / 0.30);
      const turnKey = clamp01((p - 0.30) / 0.22);
      const openDoor = smoothstep(clamp01((p - 0.52) / 0.20));
      const walkThrough = clamp01((p - 0.72) / 0.28);

      drawOpeningSanctuaryDoor(ctx, doorX, groundY, 220, 340, openDoor, pal, sceneAlpha);

      if (isTanzil) {
        drawTanzilDoorwayBarrier(ctx, {
          hingeX: doorX - 118,
          hingeY: groundY - 148,
          armLength: 230,
          liftProgress: openDoor,
          alpha: sceneAlpha,
        });
      }

      let curX: number;
      let rig: PoseRig;
      let scale = 1.10;
      if (p < 0.30) {
        curX = lerp(245, doorX - 135, easeOutCubic(walkToDoor));
        const stopBlend = smoothstep(clamp01((p - 0.21) / 0.09));
        rig = blendPoseRig(buildWalkPoseRig(localT * 6.0, { speed: 0.95 * (1 - stopBlend * 0.45) }), POSE_STAND_IDLE, stopBlend);
      } else if (p < 0.52) {
        curX = doorX - 135;
        rig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, smoothstep(turnKey));
      } else if (p < 0.72) {
        curX = lerp(doorX - 135, doorX - 95, openDoor);
        rig = blendPoseRig(POSE_GIVE_HANDOFF, POSE_PUSH_OPEN_DOOR, openDoor);
      } else {
        const throughEase = smoothstep(walkThrough);
        curX = lerp(doorX - 95, doorX + 10, throughEase);
        scale = lerp(1.10, 0.94, throughEase);
        const startBlend = smoothstep(clamp01((p - 0.72) / 0.10));
        rig = blendPoseRig(POSE_PUSH_OPEN_DOOR, buildWalkPoseRig(localT * 5.8, { speed: 0.85 }), startBlend);
      }

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha * (1 - smoothstep(walkThrough) * 0.25),
        floorReflection: reflect,
      });

      // Glowing golden key physically held in rHand & turning in lock (C2 smooth fade & ignition glow, 0% 1-frame snap!)
      if (p >= 0.22 && p <= 0.58) {
        const keyAlpha = Math.min(smoothstep(clamp01((p - 0.22) / 0.1)), smoothstep(clamp01((0.58 - p) / 0.12)));
        const turnKeyEase = smoothstep(turnKey);
        ctx.save();
        ctx.translate(sk.rHand.x + 12, sk.rHand.y);
        ctx.rotate(turnKeyEase * 1.1);
        ctx.globalAlpha = keyAlpha * sceneAlpha;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(-8, 0, 10, 0, Math.PI * 2);
        ctx.moveTo(2, 0);
        ctx.lineTo(36, 0);
        ctx.moveTo(24, 0);
        ctx.lineTo(24, 10);
        ctx.moveTo(33, 0);
        ctx.lineTo(33, 8);
        ctx.stroke();
        if (turnKey > 0.68) {
          const unlockGlowU = smoothstep(clamp01((turnKey - 0.68) / 0.32));
          drawSoftGlow(ctx, 36, 0, 16 + 54 * unlockGlowU, pal, 0.9 * unlockGlowU * keyAlpha * sceneAlpha, "#FFFDF2");
        }
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 10. CHOOSE STRAIGHT PATH AT CROSSROADS (Looks left & right -> takes lit road!)
    // =========================================================================
    case "choose_straight_path": {
      // Left dark foggy crooked path vs Right radiant straight path
      ctx.save();
      // Left detour (dim warning)
      ctx.strokeStyle = pal.warningColor;
      ctx.globalAlpha = 0.42 * sceneAlpha;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(cx, groundY);
      ctx.quadraticCurveTo(cx - 120, groundY - 45, 160, groundY - 120);
      ctx.stroke();
      ctx.setLineDash([]);

      // Right straight illuminated path to glowing arch
      const pathBright = 0.45 + 0.55 * smoothstep((p - 0.46) / 0.4);
      ctx.strokeStyle = pal.accent;
      ctx.globalAlpha = pathBright * sceneAlpha;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, groundY);
      ctx.lineTo(820, groundY - 55);
      ctx.stroke();
      drawSoftGlow(ctx, 835, groundY - 95, 130 * pathBright, pal, 0.58 * pathBright * sceneAlpha);
      drawPointedArchPath(ctx, 835, groundY - 35, 110, 175);
      ctx.stroke();
      ctx.restore();

      let curX = cx - 40;
      let facing: 1 | -1 = 1;
      let turnScaleX = 1;
      let rig: PoseRig = POSE_STAND_IDLE;
      let strideE = 0;
      const lookLeftPose: PoseRig = { ...POSE_STAND_IDLE, headTilt: -0.05, rShoulder: 0.55, rElbow: 0.45 };
      const pointRightPose: PoseRig = { ...POSE_STAND_IDLE, rShoulder: 1.05, rElbow: 0.22 };
      if (p < 0.24) {
        curX = lerp(240, cx - 40, smoothstep(p / 0.24));
        const stopBlend = smoothstep(clamp01((p - 0.16) / 0.08));
        rig = blendPoseRig(buildWalkPoseRig(localT * 5.8, { speed: 0.9 * (1 - stopBlend * 0.45) }), POSE_STAND_IDLE, stopBlend);
      } else if (p < 0.44) {
        // C∞ 3D-feel pivot left toward dark distraction, then rejects it smoothly (0% 1-frame flip!)
        const turnLeft = computeSmoothFacingTurn(1, -1, (p - 0.24) / 0.07);
        const turnBack = computeSmoothFacingTurn(-1, 1, (p - 0.38) / 0.06);
        if (p < 0.31) {
          facing = turnLeft.facing;
          turnScaleX = turnLeft.turnScaleX;
        } else if (p > 0.38) {
          facing = turnBack.facing;
          turnScaleX = turnBack.turnScaleX;
        } else {
          facing = -1;
        }
        const lookIn = smoothstep(clamp01((p - 0.27) / 0.07));
        const lookOut = 1 - smoothstep(clamp01((p - 0.35) / 0.06));
        rig = blendPoseRig(POSE_STAND_IDLE, lookLeftPose, lookIn * lookOut);
      } else if (p < 0.56) {
        facing = 1;
        const pointIn = smoothstep(clamp01((p - 0.44) / 0.08));
        rig = blendPoseRig(POSE_STAND_IDLE, pointRightPose, pointIn);
      } else {
        facing = 1;
        const strideP = (p - 0.56) / 0.44;
        strideE = smoothstep(strideP);
        curX = lerp(cx - 40, 745, strideE);
        const strideBlend = smoothstep(clamp01((p - 0.56) / 0.10));
        rig = blendPoseRig(pointRightPose, buildWalkPoseRig(localT * 6.6, { speed: 1.05 }), strideBlend);
      }

      const strideLiftE = p > 0.56 ? smoothstep(clamp01((p - 0.56) / 0.44)) : 0;
      drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY: lerp(groundY, groundY - 38, strideLiftE),
        scale: lerp(1.12, 0.95, strideLiftE),
        facing,
        turnScaleX,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // 11. CLIMB ASCENDING STEPS (Foot contacts each step -> ignites gold -> summit!)
    // =========================================================================
    case "climb_ascending_steps": {
      const steps = [
        { x: 255, y: groundY },
        { x: 395, y: groundY - 48 },
        { x: 535, y: groundY - 96 },
        { x: 675, y: groundY - 144 },
        { x: 805, y: groundY - 192 },
      ];
      const climbPhase = clamp01(p / 0.80);
      const stepFloat = climbPhase * 4;
      const curStepIdx = Math.min(3, Math.floor(stepFloat));
      const localFrac = smoothstep(stepFloat - curStepIdx);

      // Draw 4 3D-extruded stone steps lighting up smoothly with continuous alpha blend (0% 1-frame color snap!)
      for (let i = 1; i < steps.length; i++) {
        const st = steps[i];
        const litAmt = smoothstep(clamp01((stepFloat - (i - 0.35)) / 0.28));
        const w = 132;
        const h = groundY - st.y + 4;
        ctx.save();
        ctx.globalAlpha = sceneAlpha;
        // Base unlit front face & top tread
        ctx.fillStyle = pal.cardBg;
        ctx.strokeStyle = pal.cardBorder;
        ctx.lineWidth = lerp(2, 3, litAmt);
        drawRoundedRect(ctx, st.x - w / 2, st.y, w, h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.strokeDim;
        ctx.fillRect(st.x - w / 2 + 4, st.y, w - 8, 8);
        // Continuous golden illumination wash as foot contacts tread
        if (litAmt > 0.005) {
          ctx.save();
          ctx.globalAlpha = litAmt * sceneAlpha;
          ctx.fillStyle = pal.accentGlow;
          ctx.strokeStyle = pal.accent;
          drawRoundedRect(ctx, st.x - w / 2, st.y, w, h, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = pal.accent;
          ctx.fillRect(st.x - w / 2 + 4, st.y, w - 8, 8);
          ctx.restore();
          drawSoftGlow(ctx, st.x, st.y, 72 * (0.4 + 0.6 * litAmt), pal, 0.35 * litAmt * sceneAlpha);
        }
        ctx.restore();
      }

      const curX = lerp(steps[curStepIdx].x, steps[curStepIdx + 1].x, localFrac);
      const curY =
        lerp(steps[curStepIdx].y, steps[curStepIdx + 1].y, localFrac) -
        sinBell2(localFrac) * 6;

      const summitBlend = smoothstep(clamp01((p - 0.74) / 0.12));
      const climbWalkRig = buildWalkPoseRig(stepFloat * Math.PI * 2, { speed: 1.0 * (1 - summitBlend * 0.5), climbSlope: 1 });
      const summitVictoryRig = blendPoseRig(POSE_STAND_IDLE, POSE_VICTORY_FREE, easeOutBack(clamp01((p - 0.80) / 0.20)));
      const rig = blendPoseRig(climbWalkRig, summitVictoryRig, summitBlend);

      const summitGlow = smoothstep(clamp01((p - 0.80) / 0.20));
      if (summitGlow > 0.005) {
        drawSoftGlow(ctx, steps[4].x, steps[4].y - 120, 45 + 135 * summitGlow, pal, 0.55 * summitGlow * sceneAlpha);
      }

      drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY: curY,
        scale: 1.02,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: false,
      });
      break;
    }

    // =========================================================================
    // 12. PLANT SEED -> GROW BLESSED TREE (Kneels & plants -> steps back -> blooms!)
    // =========================================================================
    case "plant_seed_grow_tree": {
      const treeX = cx + 115;
      const plantDone = 0.38;
      const growP = smoothstep(clamp01((p - 0.38) / 0.60));

      let curX: number;
      let rig: PoseRig;
      if (p < 0.16) {
        curX = lerp(310, treeX - 115, easeOutCubic(p / 0.16));
        const stopBlend = smoothstep(clamp01((p - 0.09) / 0.07));
        rig = blendPoseRig(buildWalkPoseRig(localT * 5.8, { speed: 0.9 * (1 - stopBlend * 0.45) }), POSE_STAND_IDLE, stopBlend);
      } else if (p < plantDone) {
        curX = treeX - 115;
        rig = blendPoseRig(POSE_STAND_IDLE, POSE_PLANT_KNEEL_REACH, smoothstep((p - 0.16) / 0.16));
      } else if (p < 0.56) {
        const backP = smoothstep((p - plantDone) / 0.18);
        curX = lerp(treeX - 115, treeX - 210, backP);
        rig = blendPoseRig(POSE_PLANT_KNEEL_REACH, POSE_STAND_IDLE, backP);
      } else {
        curX = treeX - 210;
        const aweP = easeOutCubic(clamp01((p - 0.58) / 0.28));
        rig = blendPoseRig(POSE_STAND_IDLE, { ...POSE_DUA_RAISED, lShoulder: 0.45, rShoulder: 0.65 }, aweP);
      }

      if (p > 0.28) {
        const treeEntryAlpha = smoothstep(clamp01((p - 0.28) / 0.08)) * sceneAlpha;
        drawGrowingOliveTree(ctx, treeX, groundY, growP, localT, pal, treeEntryAlpha);
      }

      drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.08,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // 13. CALM ANGER & BREATHE (Sunnah: tense embers -> exhales -> sits calmly!)
    // =========================================================================
    case "calm_anger_breathe": {
      const calmStart = 0.35;
      const calmP = smoothstep(clamp01((p - calmStart) / 0.42));
      const shake = p < calmStart ? Math.sin(localT * 38) * 3.5 * (1 - smoothstep(p / calmStart)) : 0;

      const tenseRig: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.18,
        rShoulder: 0.85,
        rElbow: 1.25,
        lShoulder: -0.45,
        lElbow: 1.15,
      };
      const rig =
        p < calmStart
          ? tenseRig
          : blendPoseRig(tenseRig, POSE_KNEEL_TASHAAHUD, calmP);

      // Fiery anger sparks fading out smoothly to exact 0.000 at calmP=0.85 (0% 1-frame vanish!)
      if (calmP < 0.85) {
        const emberFade = 1 - smoothstep(clamp01(calmP / 0.85));
        ctx.save();
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + localT * 2.5;
          const r = 75 + Math.sin(localT * 8 + i) * 24 + calmP * 80;
          ctx.fillStyle = pal.warningColor;
          ctx.globalAlpha = emberFade * 0.78 * sceneAlpha;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * r, groundY - 135 + Math.sin(ang) * r * 0.7, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Cool emerald-gold tranquility waves expanding as anger dissolves
      if (calmP > 0.25) {
        const coolA = smoothstep(clamp01((calmP - 0.25) / 0.5)) * sceneAlpha;
        drawFloorRipples(ctx, cx, groundY, 290, 4, localT, pal, coolA * 0.75, pal.accentSecondary);
        drawSoftGlow(ctx, cx, groundY - 110, 175 * coolA, pal, 0.42 * coolA, pal.accentSecondary);
      }

      drawArticulatedKinematicsPerson(ctx, {
        x: cx + shake,
        groundY,
        scale: 1.14,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // 14. RECONCILE TWO BROTHERS ("NOT TALKING?" !! burst -> turn -> walk together -> unity!)
    // =========================================================================
    case "reconcile_two_brothers": {
      const turnDone = 0.28;
      const meetP = easeInOutCubic(clamp01((p - turnDone) / 0.46));
      // In Tanzil style, open with the iconic "NOT TALKING?" standoff (facing each other with red/white "!!" burst!)
      // In non-Tanzil mode, smoothly pivot 180° toward each other across [0.16, 0.28] (0% 1-frame mirror flip!)
      const turnA = isTanzil
        ? { facing: 1 as const, turnScaleX: 1 }
        : computeSmoothFacingTurn(-1, 1, (p - 0.16) / 0.12);
      const turnB = isTanzil
        ? { facing: -1 as const, turnScaleX: 1 }
        : computeSmoothFacingTurn(1, -1, (p - 0.16) / 0.12);
      const ax = lerp(isTanzil ? cx - 155 : 255, cx - 80, meetP);
      const bx = lerp(isTanzil ? cx + 155 : 785, cx + 80, meetP);
      const walkInW = smoothstep(clamp01((p - (turnDone - 0.02)) / 0.10));
      const walkOutW = 1 - smoothstep(clamp01((meetP - 0.78) / 0.20));
      const walkWeight = walkInW * walkOutW;
      const reachP = smoothstep(clamp01((p - 0.68) / 0.24));

      const standHandoff = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, reachP);
      const rigA = blendPoseRig(standHandoff, buildWalkPoseRig(localT * 5.8, { speed: 0.9 }), walkWeight);
      const rigB = blendPoseRig(standHandoff, buildWalkPoseRig(localT * 5.8 + 1.2, { speed: 0.9 }), walkWeight);

      // Rising golden unity light column once hands meet (C2 smooth onset from 0.000!)
      if (reachP > 0.005) {
        drawSoftGlow(ctx, cx, groundY - 125, 170 * reachP, pal, 0.65 * reachP * sceneAlpha);
        drawVolumetricRay(ctx, cx, 635, cx, groundY, 150 * reachP, 70 * reachP, pal, 0.34 * reachP * sceneAlpha);
        drawFloorRipples(ctx, cx, groundY, 240, 3, localT, pal, 0.68 * reachP * sceneAlpha);
      }

      const skA = drawArticulatedKinematicsPerson(ctx, {
        x: ax,
        groundY,
        scale: 1.15,
        facing: turnA.facing,
        turnScaleX: turnA.turnScaleX,
        rig: rigA,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
        thobeVariant: "cream",
      });
      const skB = drawArticulatedKinematicsPerson(ctx, {
        x: bx,
        groundY,
        scale: 1.15,
        facing: turnB.facing,
        turnScaleX: turnB.turnScaleX,
        rig: rigB,
        palette: pal,
        fillOverride: secondFill,
        alpha: sceneAlpha,
        floorReflection: reflect,
        thobeVariant: "sage_teal",
      });

      // Signature @tanzil_quran red/white "!!" conflict burst during tense opening phase (p < 0.42)!
      if (isTanzil && p < 0.42) {
        const conflictIn = clamp01(p / 0.10);
        const conflictOut = clamp01((0.42 - p) / 0.14);
        const burstIntensity = Math.min(conflictIn, conflictOut);
        const midHeadX = (skA.head.x + skB.head.x) * 0.5;
        const midHeadY = Math.min(skA.head.y, skB.head.y) - 48;
        drawTanzilConflictBurst(ctx, midHeadX, midHeadY, burstIntensity, localT, sceneAlpha);
      }
      break;
    }

    // =========================================================================
    // 15. TWO PEOPLE ADVISING (Expressive voice-synced gesture + listener nodding!)
    // =========================================================================
    case "two_people_advising": {
      const spX = cx - 145 + Math.sin(localT * 0.9) * 8;
      const lsX = cx + 145;
      const gest = Math.sin(localT * 4.2) * (0.35 + voiceEnergy * 0.3);

      const speakerRig: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.08,
        headTilt: Math.sin(localT * 3.1) * 0.08,
        rShoulder: 0.78 + gest,
        rElbow: 0.85 - gest * 0.35,
        lShoulder: 0.15,
        lElbow: 0.45,
      };
      const listenerRig: PoseRig = {
        ...POSE_STAND_IDLE,
        headTilt: 0.12 + Math.sin(localT * 2.3) * 0.14,
        rShoulder: 0.28,
        rElbow: 1.45, // Hand resting thoughtfully near chest
      };

      const skSp = drawArticulatedKinematicsPerson(ctx, {
        x: spX,
        groundY,
        scale: 1.12,
        facing: 1,
        rig: speakerRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      const skLs = drawArticulatedKinematicsPerson(ctx, {
        x: lsX,
        groundY,
        scale: 1.10,
        facing: -1,
        rig: listenerRig,
        palette: pal,
        fillOverride: secondFill,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Golden wisdom waves & orbs flowing naturally from Speaker -> Listener (C∞ smooth fade)
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const f = ((localT * 0.72 + i / 5) % 1 + 1) % 1;
        const bell = sinBell2(f);
        const wx = lerp(skSp.head.x + 36, skLs.head.x - 36, f);
        const wy = lerp(skSp.head.y + 8, skLs.chest.y - 12, f) - bell * 32;
        ctx.fillStyle = i % 2 === 0 ? pal.accent : pal.accentSecondary;
        ctx.globalAlpha = bell * sceneAlpha * 0.88;
        ctx.beginPath();
        ctx.arc(wx, wy, 4.5 + bell * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 16. CARRY LANTERN THROUGH DARKNESS (Pendulum lantern physically pushes dark away!)
    // =========================================================================
    case "carry_lantern_darkness": {
      const curX = lerp(225, 735, easeInOutCubic(p));
      const walkRig = buildWalkPoseRig(localT * 5.6, { speed: 0.95, carryRightArm: true });

      // Dark mist veil retreating rightward ahead of the lantern!
      const clearX = curX + 125;
      if (clearX < 1020) {
        ctx.save();
        const darkGrad = ctx.createLinearGradient(clearX - 60, 0, clearX + 160, 0);
        darkGrad.addColorStop(0, "rgba(0,0,0,0)");
        darkGrad.addColorStop(1, "rgba(3,7,14,0.62)");
        ctx.fillStyle = darkGrad;
        ctx.fillRect(Math.max(0, clearX - 60), 580, 1080 - Math.max(0, clearX - 60), 600);
        ctx.restore();
      }

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.12,
        facing: 1,
        rig: walkRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Swinging brass lantern attached directly to rHand with pendulum swing!
      const swing = Math.sin(localT * 5.6 - 0.5) * 0.16;
      drawSwingingLantern(ctx, sk.rHand.x + 4, sk.rHand.y + 2, swing, 1.0, pal, 240, sceneAlpha);
      break;
    }

    // =========================================================================
    // 17. WAKE FOR FAJR DAWN (Rises from rest -> lifts hands -> golden dawn rises!)
    // =========================================================================
    case "wake_fajr_dawn": {
      const dawnP = easeInOutCubic(p);

      // Rising warm Fajr amber horizon glow & rays behind silhouette
      drawSoftGlow(ctx, cx, groundY - 40, 260 + dawnP * 200, pal, (0.22 + dawnP * 0.52) * sceneAlpha);
      for (let r = -2; r <= 2; r++) {
        drawVolumetricRay(
          ctx,
          cx + r * 65,
          groundY - 12,
          cx + r * 185,
          640,
          36 * dawnP,
          120 * dawnP,
          pal,
          0.22 * dawnP * sceneAlpha,
        );
      }

      // Smoothly rises from resting/kneeling -> standing -> raising arms in Fajr remembrance
      let rig: PoseRig;
      if (p < 0.48) {
        rig = blendPoseRig(POSE_KNEEL_TASHAAHUD, POSE_STAND_IDLE, easeInOutCubic(p / 0.48));
      } else {
        rig = blendPoseRig(POSE_STAND_IDLE, POSE_DUA_RAISED, easeOutCubic((p - 0.48) / 0.42));
      }

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx,
        groundY,
        scale: 1.14,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Small bedside lantern softly glowing on floor
      drawSwingingLantern(ctx, cx - 155, groundY - 62, Math.sin(localT * 1.4) * 0.03, 0.86, pal, 140, sceneAlpha);
      const rippleFade = easeInOutCubic(clamp01((p - 0.55) / 0.17));
      if (rippleFade > 0.01) {
        drawFloorRipples(ctx, sk.pelvis.x, groundY, 240, 3, localT, pal, 0.55 * rippleFade * sceneAlpha);
      }
      break;
    }

    // =========================================================================
    // 18. GUARD TONGUE & DHIKR (Stops jagged red shards -> releases pure golden orbs!)
    // =========================================================================
    case "guard_tongue_silence": {
      const restrainP = easeOutCubic(clamp01(p / 0.35));
      const dhikrP = clamp01((p - 0.45) / 0.55);

      const guardRig: PoseRig = {
        ...POSE_STAND_IDLE,
        rShoulder: lerp(0.2, 0.65, restrainP),
        rElbow: lerp(0.3, 1.55, restrainP), // Calm restraining palm lifted near chin/chest
        lShoulder: 0.15,
        lElbow: 0.45,
      };
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx - 55,
        groundY,
        scale: 1.14,
        facing: 1,
        rig: guardRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Phase 1: Harsh red shards halted and dissolved cleanly by restraining hand (C2 smooth fade)
      const stopFade = 1 - smoothstep((p - 0.32) / 0.23);
      if (stopFade > 0.005) {
        ctx.save();
        ctx.strokeStyle = pal.warningColor;
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = stopFade * 0.85 * sceneAlpha;
        for (let i = 0; i < 4; i++) {
          const sx = sk.rHand.x + 28 + i * 16;
          const sy = sk.head.y - 12 + i * 14;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 26, sy - 9);
          ctx.lineTo(sx + 48, sy + 6);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Phase 2: Pure luminous golden orbs of dhikr/kind words rising smoothly upward (C∞ sinBell2, ctx isolated)
      const dhikrSmooth = smoothstep(dhikrP);
      if (dhikrSmooth > 0.005) {
        drawSoftGlow(ctx, sk.head.x + 55, sk.head.y - 18, 95 * dhikrSmooth, pal, 0.45 * dhikrSmooth * sceneAlpha);
        ctx.save();
        for (let i = 0; i < 9; i++) {
          const f = ((localT * 0.68 + i / 9) % 1 + 1) % 1;
          const ox = sk.head.x + 48 + f * 170 + Math.sin(f * 6 + i) * 18;
          const oy = sk.head.y - 10 - f * 220;
          ctx.fillStyle = i % 2 === 0 ? pal.accent : "#FFFDF0";
          ctx.globalAlpha = sinBell2(f) * dhikrSmooth * sceneAlpha * 0.92;
          ctx.beginPath();
          ctx.arc(ox, oy, 4.5 + (i % 3) * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 19. WEIGH DEEDS ON MIZAN SCALE (Places golden deed -> damped spring beam tilt!)
    // =========================================================================
    case "weigh_deeds_scale": {
      const placeP = clamp01((p - 0.12) / 0.28);
      const dropT = Math.max(0, p - 0.36);
      // Exact zero-velocity physical damped harmonic spring when golden deed lands on the right pan (0% cusp!)
      const spring = dampedSpringFromRest(dropT, 5.2, 14.5);
      const tiltRad = 0.26 * spring + Math.sin(localT * 2.0) * 0.02;

      const scaleX = cx + 95;
      drawPhysicalBalanceScale(
        ctx,
        scaleX,
        groundY,
        0.95,
        tiltRad,
        leftLabel || "ДУНЙА",
        rightLabel || "АХИРА",
        true,
        pal,
        sceneAlpha,
      );

      const rig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, Math.pow(Math.sin(placeP * Math.PI), 2));
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx - 195,
        groundY,
        scale: 1.08,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Glowing golden deed orb arching smoothly from hand -> right pan & absorbing cleanly (0% 1-frame vanish!)
      if (p >= 0.08 && p <= 0.48) {
        const orbIn = smoothstep(clamp01((p - 0.08) / 0.08));
        const orbOut = 1 - smoothstep(clamp01((p - 0.38) / 0.10));
        const orbEnv = orbIn * orbOut;
        if (orbEnv > 0.005) {
          const arcP = smoothstep(clamp01((p - 0.14) / 0.26));
          const ox = lerp(sk.rHand.x + 12, scaleX + 150, arcP);
          const oy = lerp(sk.rHand.y, groundY - 175, arcP) - Math.sin(arcP * Math.PI) * 95;
          drawSoftGlow(ctx, ox, oy, 48 * (0.65 + 0.35 * orbEnv), pal, 0.85 * orbEnv * sceneAlpha);
          ctx.save();
          ctx.globalAlpha = orbEnv * sceneAlpha;
          ctx.fillStyle = "#FFF9DB";
          ctx.beginPath();
          ctx.arc(ox, oy, 11 * (0.45 + 0.55 * orbEnv), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }

    // =========================================================================
    // 20. PURIFY HEART CLARITY (Hands on chest -> dark fog lifts -> radiant glow!)
    // =========================================================================
    case "purify_heart_clarity": {
      const clarifyP = easeInOutCubic(clamp01((p - 0.18) / 0.65));
      const rig = blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, smoothstep(clamp01(p / 0.3)));

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx,
        groundY,
        scale: 1.16,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Dark haze specks floating up & dissolving cleanly to exact 0.000 alpha (ctx isolated, 0% 1-frame vanish!)
      const hazeFade = 1 - smoothstep(clamp01(clarifyP / 0.9));
      if (hazeFade > 0.005) {
        ctx.save();
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + 0.3;
          const dist = 18 + clarifyP * 165;
          ctx.fillStyle = "rgba(45, 55, 72, 0.72)";
          ctx.globalAlpha = hazeFade * sceneAlpha;
          ctx.beginPath();
          ctx.arc(sk.chest.x + Math.cos(ang) * dist, sk.chest.y + Math.sin(ang) * dist - clarifyP * 75, 11 * (1 - clarifyP * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Pure warm emerald-gold radiance expanding cleanly from the purified heart!
      drawSoftGlow(ctx, sk.chest.x, sk.chest.y, 45 + clarifyP * 195 + voiceEnergy * 24, pal, (0.28 + clarifyP * 0.62) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 260 * clarifyP, 4, localT, pal, 0.65 * clarifyP * sceneAlpha);
      break;
    }

    // =========================================================================
    // 21. HONOR PARENTS / CARE (Younger approaches elder seated -> respectful bow & gift!)
    // =========================================================================
    case "honor_parents_care": {
      const approach = clamp01(p / 0.48);
      const bowP = easeInOutCubic(clamp01((p - 0.45) / 0.35));
      const youngX = lerp(245, cx - 55, easeOutCubic(approach));
      const elderX = cx + 135;

      const youngStopBlend = smoothstep(clamp01((approach - 0.76) / 0.22));
      const youngWalkRig = buildWalkPoseRig(localT * 5.6, { speed: 0.88 * (1 - youngStopBlend * 0.45), carryRightArm: true });
      const youngBowRig = blendPoseRig(POSE_STAND_IDLE, { ...POSE_GIVE_HANDOFF, torsoLean: 0.28, headTilt: 0.20 }, bowP);
      const youngRig = blendPoseRig(youngWalkRig, youngBowRig, youngStopBlend);

      const elderRig: PoseRig = {
        ...POSE_SIT_READ,
        headTilt: lerp(0.18, -0.08, bowP),
        rShoulder: lerp(0.32, 0.78, bowP),
        rElbow: lerp(0.85, 0.55, bowP),
      };

      const careRayAlpha = smoothstep(clamp01((bowP - 0.08) / 0.26));
      if (careRayAlpha > 0.005) {
        drawVolumetricRay(ctx, cx + 35, 640, cx + 35, groundY, 120, 320, pal, 0.28 * careRayAlpha * sceneAlpha);
      }

      const skY = drawArticulatedKinematicsPerson(ctx, {
        x: youngX,
        groundY,
        scale: 1.10,
        facing: 1,
        rig: youngRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: elderX,
        groundY,
        scale: 1.12,
        facing: -1,
        rig: elderRig,
        palette: pal,
        fillOverride: secondFill,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Warm glowing lantern / care vessel held respectfully by younger believer
      drawSwingingLantern(ctx, skY.rHand.x + 4, skY.rHand.y, Math.sin(localT * 3) * 0.06, 0.82, pal, 150, sceneAlpha);
      break;
    }

    // =========================================================================
    // 22. RACE TIME / HOURGLASS (Sand pours -> believer turns urgently -> strides to light!)
    // =========================================================================
    case "race_time_hourglass": {
      if (isTanzil && tanzilWorld === "tanzil_teal_counter_room") {
        drawTanzilFlipCounter(ctx, {
          cx: cx + 115,
          cy: 646,
          label: "ДНИ",
          value: Math.max(1, Math.round(lerp(1, 40, p))),
          flipPhase: localT * 2.2,
          scale: 0.86,
          alpha: sceneAlpha,
        });
      }
      drawAnimatedHourglass(ctx, cx - 180, groundY, 0.96, p, localT, pal, sceneAlpha);

      let curX: number;
      let rig: PoseRig;
      const gazePose: PoseRig = { ...POSE_STAND_IDLE, headTilt: 0.08, rShoulder: 0.35, rElbow: 0.9 };
      // C∞ smooth 3D-feel pivot from facing hourglass (-1) to striding toward glowing arch (+1) across [0.22, 0.32]
      const turn = computeSmoothFacingTurn(-1, 1, (p - 0.22) / 0.10);
      if (p < 0.28) {
        curX = cx + 15;
        const turnPrep = smoothstep(clamp01((p - 0.18) / 0.10));
        rig = blendPoseRig(gazePose, POSE_STAND_IDLE, turnPrep);
      } else {
        const runP = (p - 0.28) / 0.72;
        curX = lerp(cx + 15, 775, smoothstep(runP));
        const strideBlend = smoothstep(clamp01((p - 0.28) / 0.10));
        rig = blendPoseRig(POSE_STAND_IDLE, buildWalkPoseRig(localT * 7.2, { speed: 1.12 }), strideBlend);
      }

      drawSoftGlow(ctx, 845, groundY - 125, 135, pal, 0.52 * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.10,
        facing: turn.facing,
        turnScaleX: turn.turnScaleX,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // 23. WALK TO LIGHT (Authentic 2-bone stride with glowing footsteps toward arch!)
    // =========================================================================
    case "walk_to_light": {
      const startX = 225;
      const endX = 720;
      const travelE = easeInOutCubic(p);
      const curX = lerp(startX, endX, travelE);
      const strideEnv = smoothstep(p / 0.14) * (1 - smoothstep((p - 0.86) / 0.14));
      const walkRig = blendPoseRig(
        POSE_STAND_IDLE,
        buildWalkPoseRig(localT * 6.0, { speed: 0.45 + 0.55 * strideEnv }),
        strideEnv,
      );

      // Glowing destination sanctuary beam ahead
      drawVolumetricRay(ctx, 815, 650, 770, groundY, 110, 260, pal, (0.24 + travelE * 0.24) * sceneAlpha);
      drawSoftGlow(ctx, 800, groundY - 135, 145, pal, (0.42 + travelE * 0.32) * sceneAlpha);

      // Luminous footprints left behind on marble floor smoothly as each foot passes!
      for (let f = 0; f < 5; f++) {
        const fx = startX + f * 100;
        const stepReveal = easeInOutCubic(clamp01((curX - (fx + 10)) / 48));
        if (stepReveal > 0.01) {
          ctx.save();
          ctx.fillStyle = pal.accent;
          ctx.globalAlpha = 0.45 * stepReveal * sceneAlpha;
          ctx.beginPath();
          ctx.ellipse(fx, groundY + 4, 15 * (0.65 + 0.35 * stepReveal), 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      drawArticulatedKinematicsPerson(ctx, {
        x: curX,
        groundY,
        scale: 1.12,
        facing: 1,
        rig: walkRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    // =========================================================================
    // PROPHET/ANGEL-SAFE SYMBOLIC REAL ACTIONS (100% ZERO HUMANS!)
    // =========================================================================
    case "symbolic_storm_to_sunlight": {
      const clearP = easeInOutCubic(p);

      // Dark storm clouds physically parting left & right!
      const drawStormCloud = (x: number, y: number, a: number) => {
        ctx.save();
        ctx.globalAlpha = clamp01(a) * sceneAlpha;
        ctx.fillStyle = pal.isLight ? "rgba(75, 85, 99, 0.65)" : "rgba(15, 23, 42, 0.85)";
        for (const [ox, oy, r] of [[-55, 8, 42], [0, -10, 56], [58, 10, 44]]) {
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      drawStormCloud(lerp(cx - 85, 130, clearP), 720, 0.92 * (1 - clearP * 0.72));
      drawStormCloud(lerp(cx + 85, 910, clearP), 735, 0.92 * (1 - clearP * 0.72));

      // Slanted rain fading out cleanly as storm breaks (C∞ sin² vertical envelope, zero wrap pop)
      if (clearP < 0.72) {
        ctx.save();
        ctx.strokeStyle = "#93C5FD";
        ctx.lineWidth = 2.4;
        const rainFade = (1 - smoothstep(clamp01(clearP / 0.72))) * 0.58 * sceneAlpha;
        for (let i = 0; i < 18; i++) {
          const rx = 200 + ((i * 139) % 660);
          const uR = (((localT * 420 + i * 97) % 360) + 360) % 360 / 360;
          const ry = 740 + uR * 360;
          const dropEnv = Math.sin(uR * Math.PI);
          ctx.globalAlpha = rainFade * dropEnv * dropEnv;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 14, ry + 34);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Radiant golden sunbeams bursting through center + shimmering healing spring rising (C2 onset!)
      const sunP = smoothstep(clamp01((clearP - 0.15) / 0.75));
      if (sunP > 0.005) {
        for (let i = -2; i <= 2; i++) {
          drawVolumetricRay(ctx, cx + i * 28, 650, cx + i * 115, groundY, 44 * sunP, 145 * sunP, pal, (0.24 + voiceEnergy * 0.1) * sunP * sceneAlpha);
        }
        drawSoftGlow(ctx, cx, 710, 170 * sunP, pal, 0.72 * sunP * sceneAlpha);
        drawFloorRipples(ctx, cx, groundY, 290 * sunP, 4, localT, pal, 0.78 * sunP * sceneAlpha, "#7DD3FC");
      }
      break;
    }

    case "symbolic_open_book_revelation": {
      const openP = easeInOutCubic(clamp01(p / 0.45));
      drawOpenTurningBook(ctx, cx, groundY - 12, 1.65, openP, localT * 0.5, pal, sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 270 * openP, 3, localT, pal, 0.55 * openP * sceneAlpha);
      break;
    }

    case "symbolic_unlock_sanctuary_gate": {
      const keySlide = easeOutCubic(clamp01(p / 0.34));
      const keyTurn = smoothstep(clamp01((p - 0.30) / 0.22));
      const openP = smoothstep(clamp01((p - 0.46) / 0.50));

      drawOpeningSanctuaryDoor(ctx, cx, groundY, 290, 410, openP, pal, sceneAlpha);

      // Glowing golden key gliding in, aligning & turning in lock (C2 smooth fade out)
      if (p < 0.62) {
        const ka = smoothstep(clamp01((0.62 - p) / 0.14));
        const kx = lerp(240, cx, keySlide);
        const ky = lerp(groundY - 55, groundY - 145, keySlide);
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(-0.35 * (1 - keySlide) + keyTurn * 1.3);
        ctx.globalAlpha = ka * sceneAlpha;
        drawSoftGlow(ctx, 0, 0, 75, pal, 0.65 * ka * sceneAlpha);
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-38, 0, 20, 0, Math.PI * 2);
        ctx.moveTo(-18, 0);
        ctx.lineTo(48, 0);
        ctx.moveTo(26, 0);
        ctx.lineTo(26, 16);
        ctx.moveTo(42, 0);
        ctx.lineTo(42, 12);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case "symbolic_chains_shatter": {
      const breakP = easeOutCubic(clamp01((p - 0.36) / 0.44));
      // C2 smooth tension shake ramp-in & release across [0.36, 0.42] (eliminates 4px horizontal teleport!)
      const tenseEnv =
        p < 0.36
          ? smoothstep(clamp01(p / 0.36))
          : 1 - smoothstep(clamp01((p - 0.36) / 0.06));
      const tense = Math.sin(localT * 34) * 4 * tenseEnv;
      const sep = breakP * 195;
      const goldBlend = smoothstep(clamp01(breakP / 0.16));

      ctx.save();
      ctx.translate(cx, groundY - 190);
      const drawLink = (ox: number, rot: number) => {
        const baseA = (1 - breakP * 0.45) * sceneAlpha;
        ctx.save();
        ctx.translate(ox, 0);
        ctx.rotate(rot);
        ctx.lineWidth = 11;
        ctx.strokeStyle = "#64748B";
        ctx.globalAlpha = baseA * (1 - goldBlend * 0.85);
        drawRoundedRect(ctx, -68, -32, 136, 64, 32);
        ctx.stroke();
        if (goldBlend > 0.005) {
          ctx.strokeStyle = pal.accent;
          ctx.globalAlpha = baseA * goldBlend;
          drawRoundedRect(ctx, -68, -32, 136, 64, 32);
          ctx.stroke();
        }
        ctx.restore();
      };
      drawLink(-58 - sep + tense, -0.22 * breakP);
      drawLink(58 + sep - tense, 0.22 * breakP);
      if (breakP > 0.005) {
        const sparkOnset = smoothstep(clamp01(breakP / 0.14));
        const glowWave = Math.sin(clamp01(breakP) * Math.PI);
        drawSoftGlow(ctx, 0, 0, 195 * glowWave, pal, 0.9 * sparkOnset * sceneAlpha);
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          const dist = 25 + breakP * 200;
          ctx.fillStyle = pal.accent;
          ctx.globalAlpha = sparkOnset * (1 - breakP) * sceneAlpha;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }

    case "symbolic_scale_mizan": {
      const dropT = Math.max(0, p - 0.16);
      // Exact zero-velocity physical underdamped spring (0% C0 velocity cusp at dropT=0!)
      const spring = dampedSpringFromRest(dropT, 4.2, 12.2);
      const tilt = 0.28 * spring + Math.sin(localT * 2.1) * 0.025;
      drawPhysicalBalanceScale(
        ctx,
        cx,
        groundY,
        1.22,
        tilt,
        leftLabel || "ДУНЙА",
        rightLabel || "АХИРА",
        true,
        pal,
        sceneAlpha,
      );
      break;
    }

    case "symbolic_seed_to_olive_tree": {
      // Seed drops cleanly from sky -> absorbs smoothly into soil with ripple -> blooms into swaying olive tree (0% 1-frame vanish!)
      const seedFadeOut = 1 - smoothstep(clamp01((p - 0.19) / 0.09));
      if (seedFadeOut > 0.005) {
        const drop = smoothstep(clamp01(p / 0.22));
        const sy = lerp(740, groundY - 4, drop);
        drawSoftGlow(ctx, cx, sy, 48 * (0.5 + 0.5 * seedFadeOut), pal, 0.85 * seedFadeOut * sceneAlpha);
        ctx.save();
        ctx.globalAlpha = seedFadeOut * sceneAlpha;
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(cx, sy, 10 * (0.35 + 0.65 * seedFadeOut), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (p > 0.18) {
        const g = smoothstep(clamp01((p - 0.18) / 0.80));
        const treeAlpha = smoothstep(clamp01((p - 0.18) / 0.08)) * sceneAlpha;
        drawGrowingOliveTree(ctx, cx, groundY, g, localT, pal, treeAlpha);
      }
      break;
    }

    case "symbolic_shield_and_dhikr": {
      const enter = easeOutBack(clamp01(p / 0.35));
      const sy = groundY - 195;
      drawFloorRipples(ctx, cx, groundY, 290, 4, localT, pal, 0.72 * sceneAlpha);

      ctx.save();
      ctx.translate(cx, sy);
      ctx.scale(enter, enter);
      drawSoftGlow(ctx, 0, 0, 185, pal, 0.45 * sceneAlpha);
      ctx.fillStyle = pal.cardBg;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(0, -125);
      ctx.lineTo(104, -84);
      ctx.lineTo(94, 30);
      ctx.quadraticCurveTo(84, 102, 0, 138);
      ctx.quadraticCurveTo(-84, 102, -94, 30);
      ctx.lineTo(-104, -84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Incoming darts shattering on both sides of the shield (smooth entry & impact spark envelopes)
      for (let i = 0; i < 6; i++) {
        const ang = (i % 2 === 0 ? 0 : Math.PI) + ((Math.floor(i / 2) - 1) * 0.42);
        const f = ((localT * 0.95 + i * 0.17) % 1 + 1) % 1;
        if (f < 0.7) {
          const flyU = f / 0.7;
          const dist = lerp(310, 120, flyU);
          const entryFade = smoothstep(clamp01(flyU / 0.18));
          ctx.strokeStyle = pal.warningColor;
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.85 * entryFade * sceneAlpha;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * dist, Math.sin(ang) * dist);
          ctx.lineTo(Math.cos(ang) * (dist + 44), Math.sin(ang) * (dist + 44));
          ctx.stroke();
        } else {
          const sp = (f - 0.7) / 0.3;
          const sparkEnv = smoothstep(clamp01(sp / 0.20)) * (1 - sp);
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 3;
          ctx.globalAlpha = sparkEnv * sceneAlpha;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 116, Math.sin(ang) * 116, 4 + sp * 34, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }

    case "symbolic_hourglass_and_dawn": {
      drawSoftGlow(ctx, cx, groundY - 120, 190 + p * 140, pal, (0.28 + p * 0.42) * sceneAlpha);
      drawAnimatedHourglass(ctx, cx, groundY, 1.32, p, localT, pal, sceneAlpha);
      break;
    }

    case "close_door_fitnah": {
      const closeP = 1 - easeInOutCubic(clamp01(p / 0.65));
      drawOpeningSanctuaryDoor(ctx, cx + 65, groundY, 270, 395, closeP, pal, sceneAlpha);
      const bx = lerp(cx - 120, cx - 45, easeOutCubic(clamp01(p / 0.55)));
      const rig = blendPoseRig(POSE_PUSH_OPEN_DOOR, POSE_SHIELD_BRACE, smoothstep(clamp01((p - 0.45) / 0.45)));
      drawArticulatedKinematicsPerson(ctx, {
        x: bx,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      break;
    }

    case "secret_sadaqah_night": {
      const walkP = easeOutCubic(clamp01(p / 0.52));
      const giveP = easeInOutCubic(clamp01((p - 0.50) / 0.42));
      const stopBlend = easeInOutCubic(clamp01((p - 0.38) / 0.14));
      const bx = lerp(240, cx - 40, walkP);
      const walkRig = buildWalkPoseRig(localT * 5.2, { speed: 1 - stopBlend * 0.45, carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, giveP);
      const rig = blendPoseRig(walkRig, giveRig, stopBlend);
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: bx,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      const gx = lerp(sk.rHand.x + 14, cx + 95, giveP);
      const gy = lerp(sk.rHand.y, groundY - 26, giveP);
      drawSoftGlow(ctx, gx, gy, 46 + giveP * 58, pal, (0.45 + giveP * 0.45) * sceneAlpha);
      ctx.save();
      ctx.fillStyle = pal.accent;
      ctx.globalAlpha = 0.92 * sceneAlpha;
      drawRoundedRect(ctx, gx - 20, gy - 18, 40, 34, 8);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "tadabbur_starry_sky": {
      const calmP = easeInOutCubic(p);
      const rig = blendPoseRig(POSE_STAND_IDLE, { ...POSE_DUA_RAISED, headTilt: -0.34, lShoulder: 0.45, rShoulder: 0.52 }, calmP);
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawSoftGlow(ctx, cx, 640, 140 + calmP * 110, pal, (0.35 + calmP * 0.42) * sceneAlpha);
      drawVolumetricRay(ctx, cx, 580, sk.head.x, groundY, 48, 170, pal, 0.28 * calmP * sceneAlpha);
      break;
    }

    case "steady_heart_storm": {
      const steadyP = smoothstep(p);
      const rig = blendPoseRig(POSE_SHIELD_BRACE, POSE_HEART_HANDS, smoothstep(clamp01((p - 0.35) / 0.5)));
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx,
        groundY,
        scale: 1.08,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawSoftGlow(ctx, sk.chest.x, sk.chest.y, 44 + steadyP * 56, pal, (0.5 + steadyP * 0.42) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 240 * steadyP, 3, localT, pal, 0.65 * sceneAlpha);
      break;
    }

    case "symbolic_mushaf_light": {
      const openP = easeOutCubic(clamp01(p / 0.42));
      drawVolumetricRay(ctx, cx, 560, cx, groundY, 56, 210, pal, (0.28 + openP * 0.28) * sceneAlpha);
      drawOpenTurningBook(ctx, cx, groundY - 10, 1.72, openP, localT * 0.6, pal, sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 285 * openP, 4, localT, pal, 0.62 * openP * sceneAlpha);
      break;
    }

    case "symbolic_rain_revival": {
      const revP = easeInOutCubic(p);
      const rainEnv = 1 - smoothstep(clamp01((revP - 0.45) / 0.33));
      if (rainEnv > 0.005) {
        ctx.save();
        ctx.strokeStyle = "#7DD3FC";
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 16; i++) {
          const rx = 210 + ((i * 127) % 640);
          const uR = (((localT * 390 + i * 89) % 390) + 390) % 390 / 390;
          const ry = 690 + uR * 390;
          const dropEnv = Math.sin(uR * Math.PI);
          ctx.globalAlpha = rainEnv * 0.62 * dropEnv * dropEnv * sceneAlpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 8, ry + 30);
          ctx.stroke();
        }
        ctx.restore();
      }
      drawFloorRipples(ctx, cx, groundY, 260, 4, localT, pal, 0.68 * sceneAlpha, "#34D399");
      if (revP > 0.18) {
        const treeAlpha = smoothstep(clamp01((revP - 0.18) / 0.10)) * sceneAlpha;
        drawGrowingOliveTree(ctx, cx, groundY, smoothstep(clamp01((revP - 0.18) / 0.78)), localT, pal, treeAlpha);
      }
      break;
    }

    case "symbolic_fortress_shield": {
      const pr = easeOutBack(clamp01(p / 0.36));
      const sy = groundY - 195;
      drawFloorRipples(ctx, cx, groundY, 290, 4, localT, pal, 0.75 * sceneAlpha);
      drawSoftGlow(ctx, cx, sy, 175 * pr, pal, 0.55 * sceneAlpha);
      ctx.save();
      ctx.translate(cx, sy);
      ctx.scale(pr, pr);
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate(k * (Math.PI / 4) + localT * 0.25);
        ctx.strokeStyle = k === 0 ? "#FFFDF5" : pal.accent;
        ctx.lineWidth = 5.5;
        ctx.fillStyle = "rgba(245, 199, 107, 0.14)";
        drawRoundedRect(ctx, -82, -82, 164, 164, 10);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case "knock_mercy_gate": {
      const walkP = smoothstep(clamp01(p / 0.34));
      const knockWin = clamp01((p - 0.32) / 0.36);
      const knockPulse = Math.pow(Math.sin(knockWin * Math.PI * 3), 2) * Math.sin(knockWin * Math.PI);
      const bloomP = smoothstep(clamp01((p - 0.60) / 0.36));
      const gateX = cx + 115;
      const actorX = lerp(cx - 125, cx + 12, walkP) - bloomP * 24;

      // Sculpted pointed Islamic sanctuary archway & warm mercy beam widening softly from off-top
      drawVolumetricRay(
        ctx,
        gateX,
        -40,
        cx - 40,
        groundY,
        44 + bloomP * 85,
        140 + bloomP * 190,
        pal,
        (0.14 + bloomP * 0.34) * sceneAlpha,
      );
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const doorW = 84;
      const doorH = 290;
      const doorGrad = ctx.createLinearGradient(gateX - 18, groundY - doorH, gateX + doorW, groundY);
      doorGrad.addColorStop(0, "#3D2614");
      doorGrad.addColorStop(0.55, "#5A381D");
      doorGrad.addColorStop(1, "#26160A");
      ctx.fillStyle = doorGrad;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(gateX - 18, groundY);
      ctx.lineTo(gateX - 18, groundY - doorH + 74);
      ctx.quadraticCurveTo(gateX + 24, groundY - doorH - 18, gateX + doorW - 18, groundY - doorH + 74);
      ctx.lineTo(gateX + doorW - 18, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Brass circular door knocker & expanding golden knock ripples
      const knockerY = groundY - 178;
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(gateX - 10, knockerY, 13, 0, Math.PI * 2);
      ctx.stroke();
      if (knockWin > 0.04 && knockWin < 0.96) {
        const kEnv = Math.sin(knockWin * Math.PI);
        for (let r = 0; r < 2; r++) {
          const rp = ((knockWin * 2.4 + r * 0.5) % 1);
          ctx.strokeStyle = `rgba(255, 240, 178, ${((1 - rp) * 0.55 * kEnv).toFixed(3)})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(gateX - 10, knockerY, 16 + rp * 64, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Articulated 2D believer walking up -> triple knocking -> receiving sanctuary light in humility
      const knockPose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.12 + knockPulse * 0.06,
        headTilt: -0.06,
        rShoulder: 1.15 + knockPulse * 0.22,
        rElbow: 0.96 - knockPulse * 0.34,
        lShoulder: 0.25,
        lElbow: 0.45,
      };
      const baseRig =
        p < 0.34
          ? blendPoseRig(buildWalkPoseRig(localT * 1.85, { speed: 1 }), POSE_STAND_IDLE, smoothstep(clamp01((p - 0.22) / 0.12)))
          : p < 0.68
            ? blendPoseRig(POSE_STAND_IDLE, knockPose, smoothstep(clamp01((p - 0.32) / 0.10)))
            : blendPoseRig(knockPose, POSE_HEART_HANDS, smoothstep(clamp01((p - 0.68) / 0.24)));

      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: baseRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawSoftGlow(ctx, gateX - 10, knockerY, 44 + bloomP * 68, pal, (0.28 + bloomP * 0.48) * sceneAlpha);
      drawFloorRipples(ctx, sk.pelvis.x + 28, groundY, 210 * bloomP, 3, localT, pal, 0.55 * bloomP * sceneAlpha);
      break;
    }

    case "symbolic_fountain_mercy": {
      const flowP = smoothstep(clamp01(p / 0.45));
      const basinY = groundY - 26;
      // Soft moonlight/Noor canopy beam starting off-top so zero hard cut-off appears
      drawVolumetricRay(ctx, cx, -40, cx, groundY, 72, 235, pal, (0.14 + flowP * 0.18) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 275 * flowP, 4, localT, pal, 0.62 * flowP * sceneAlpha, "#7DD3FC");

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sculpted carved limestone octagonal shadirvan basin (grounded on groundY)
      const stoneG = ctx.createLinearGradient(cx - 110, basinY - 68, cx + 110, groundY);
      stoneG.addColorStop(0, "#E7DFCF");
      stoneG.addColorStop(0.5, "#C4B79C");
      stoneG.addColorStop(1, "#7F7259");
      ctx.fillStyle = stoneG;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      // Lower wide basin
      drawRoundedRect(ctx, cx - 108, basinY - 26, 216, 48, 12);
      ctx.fill();
      ctx.stroke();
      // Central carved marble column & upper chalice bowl
      drawRoundedRect(ctx, cx - 22, basinY - 122, 44, 98, 8);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, cx - 64, basinY - 144, 128, 28, 10);
      ctx.fill();
      ctx.stroke();

      // Luminous crystal turquoise water pool inside lower basin
      ctx.fillStyle = "rgba(125, 211, 252, 0.72)";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 22, 92, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 6 continuous parabolic crystal water arcs cascading smoothly from upper bowl to basin
      if (flowP > 0.04) {
        const arcCount = 6;
        for (let side = -1; side <= 1; side += 2) {
          for (let a = 0; a < arcCount / 2; a++) {
            const reach = (44 + a * 22) * flowP;
            const startX = cx + side * 14;
            const startY = basinY - 142;
            const endX = cx + side * (28 + reach);
            const endY = basinY - 22;
            const ctrlX = (startX + endX) * 0.5 + side * 14;
            const ctrlY = startY - (36 + a * 12) * flowP;
            ctx.strokeStyle = `rgba(186, 230, 253, ${(0.68 * flowP).toFixed(3)})`;
            ctx.lineWidth = 3.2 - a * 0.5;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
            ctx.stroke();

            // Traveling shimmer water droplets along each parabolic arc
            for (let d = 0; d < 3; d++) {
              const u = (((localT * 1.15 + a * 0.27 + d * 0.33) % 1) + 1) % 1;
              const inv = 1 - u;
              const dx = inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX;
              const dy = inv * inv * startY + 2 * inv * u * ctrlY + u * u * endY;
              const dropEnv = Math.sin(u * Math.PI);
              ctx.fillStyle = `rgba(240, 249, 255, ${(0.88 * dropEnv * flowP).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(dx, dy, 3.0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
      ctx.restore();
      drawSoftGlow(ctx, cx, basinY - 152, 68 * flowP, pal, 0.55 * flowP * sceneAlpha);
      break;
    }

    case "share_water_charity": {
      const walkP = easeOutCubic(clamp01(p / 0.38));
      const stopBlend = easeInOutCubic(clamp01((p - 0.28) / 0.14));
      const pourP = easeInOutCubic(clamp01((p - 0.36) / 0.44));
      const pourEnv = Math.sin(clamp01((p - 0.34) / 0.54) * Math.PI);
      const bx = lerp(285, cx - 72, walkP);
      const walkRig = buildWalkPoseRig(localT * 5.0, { speed: 1 - stopBlend * 0.5, carryRightArm: true });
      const pourRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, pourP);
      const rig = blendPoseRig(walkRig, pourRig, stopBlend);
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: bx,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Second faceless traveler receiving water on the right
      const recvRig = blendPoseRig(
        { ...POSE_KNEEL_TASHAAHUD, torsoLean: 0.12 },
        { ...POSE_RECEIVE_GRATEFUL, pelvisDrop: 38, lHip: 0.72, lKnee: 1.48, rHip: 0.80, rKnee: 1.52 },
        smoothstep(clamp01((p - 0.32) / 0.40)),
      );
      const recvSk = drawArticulatedKinematicsPerson(ctx, {
        x: cx + 112,
        groundY,
        scale: 1.0,
        facing: -1,
        rig: recvRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Copper water pitcher & shimmering poured stream into traveler's vessel
      const jugX = sk.rHand.x + 12;
      const jugY = sk.rHand.y + 4;
      const bowlX = recvSk.lHand.x - 8;
      const bowlY = recvSk.lHand.y + 6;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(jugX, jugY, 14, 18, pourEnv * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.arc(bowlX, bowlY, 18, 0, Math.PI);
      ctx.closePath();
      ctx.fill();

      if (pourEnv > 0.05) {
        ctx.strokeStyle = `rgba(125, 211, 252, ${(0.88 * pourEnv).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(jugX + 12, jugY - 4);
        ctx.quadraticCurveTo(lerp(jugX, bowlX, 0.55), lerp(jugY, bowlY, 0.32), bowlX, bowlY + 2);
        ctx.stroke();
        drawSoftGlow(ctx, bowlX, bowlY, 55 + pourEnv * 65, pal, 0.45 * pourEnv * sceneAlpha);
      }
      ctx.restore();
      drawFloorRipples(ctx, bowlX, groundY, 220 * pourP, 3, localT, pal, 0.55 * pourP * sceneAlpha, "#38BDF8");
      break;
    }

    case "bow_shukr_gratitude": {
      const heartP = smoothstep(clamp01(p / 0.38));
      const kneelP = smoothstep(clamp01((p - 0.38) / 0.46));
      const heartRig = blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, heartP);
      const grateKneel: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        torsoLean: 0.24,
        headTilt: 0.26,
        lShoulder: 0.36,
        lElbow: 1.24,
        rShoulder: 0.42,
        rElbow: 1.24,
      };
      const rig = blendPoseRig(heartRig, grateKneel, kneelP);
      drawVolumetricRay(ctx, cx, 340, cx, groundY, 72, 240, pal, (0.20 + p * 0.30) * sceneAlpha);
      drawSoftGlow(ctx, cx, 420, 180 + p * 80, pal, (0.22 + p * 0.20) * sceneAlpha);
      const sk = drawArticulatedKinematicsPerson(ctx, {
        x: cx,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawSoftGlow(ctx, sk.chest.x, sk.chest.y, 58 + p * 68, pal, (0.38 + p * 0.40) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 260 * p, 4, localT, pal, 0.58 * p * sceneAlpha);
      break;
    }

    case "symbolic_lantern_constellation": {
      const lanterns = 5;
      const archTopY = groundY - 380;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Arched stone colonnade beam across upper stage
      ctx.strokeStyle = "rgba(245, 199, 107, 0.35)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 260, archTopY);
      ctx.lineTo(cx + 260, archTopY);
      ctx.stroke();

      for (let i = 0; i < lanterns; i++) {
        const lx = cx - 200 + i * 100;
        const cordLen = 78 + (i % 2) * 34;
        const igniteP = smoothstep(clamp01((p - i * 0.14) / 0.26));
        const swing = Math.sin(localT * (1.8 + i * 0.15) + i * 1.1) * 0.08;
        const tipX = lx + Math.sin(swing) * cordLen;
        const tipY = archTopY + Math.cos(swing) * cordLen;

        ctx.strokeStyle = "rgba(245, 210, 125, 0.65)";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(lx, archTopY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        if (igniteP > 0.02) {
          drawSoftGlow(ctx, tipX, tipY + 26, 68 + igniteP * 68, pal, (0.35 + igniteP * 0.45) * sceneAlpha);
        }
        ctx.fillStyle = igniteP > 0.1 ? "#FEF3C7" : "#475569";
        ctx.strokeStyle = "#D97706";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX + 16, tipY + 14);
        ctx.lineTo(tipX + 12, tipY + 46);
        ctx.lineTo(tipX - 12, tipY + 46);
        ctx.lineTo(tipX - 16, tipY + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 290 * p, 4, localT, pal, 0.56 * p * sceneAlpha);
      break;
    }

    case "symbolic_well_living_water": {
      const liftP = easeInOutCubic(clamp01(p / 0.58));
      const overflowP = smoothstep(clamp01((p - 0.50) / 0.45));
      const wellTopY = groundY - 110;
      const beamY = groundY - 315;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;

      // Twin stone pillars & wooden pulley crossbar
      ctx.fillStyle = "#52525B";
      drawRoundedRect(ctx, cx - 108, beamY, 20, groundY - beamY, 4);
      ctx.fill();
      drawRoundedRect(ctx, cx + 88, beamY, 20, groundY - beamY, 4);
      ctx.fill();
      ctx.fillStyle = "#92400E";
      drawRoundedRect(ctx, cx - 118, beamY - 12, 236, 18, 6);
      ctx.fill();

      // Pulley rope & rising wooden bucket filled with shimmering water
      const bucketY = lerp(wellTopY + 14, wellTopY - 92, liftP);
      ctx.strokeStyle = "#F5D080";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, beamY + 6);
      ctx.lineTo(cx, bucketY);
      ctx.stroke();

      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, cx - 24, bucketY, 48, 38, 6);
      ctx.fill();
      ctx.stroke();

      // Carved cylindrical stone well parapet
      const wellG = ctx.createLinearGradient(cx - 95, wellTopY, cx + 95, groundY);
      wellG.addColorStop(0, "#A8A29E");
      wellG.addColorStop(0.5, "#78716C");
      wellG.addColorStop(1, "#44403C");
      ctx.fillStyle = wellG;
      drawRoundedRect(ctx, cx - 92, wellTopY, 184, 110, 12);
      ctx.fill();

      // Overflowing living water arcs & glowing emerald revival ripples
      if (overflowP > 0.04) {
        drawSoftGlow(ctx, cx, bucketY + 12, 95 + overflowP * 90, pal, 0.52 * overflowP * sceneAlpha);
        ctx.strokeStyle = `rgba(125, 211, 252, ${(0.85 * overflowP).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * 22, bucketY + 10);
          ctx.quadraticCurveTo(cx + side * 78, bucketY + 46, cx + side * 124, groundY - 6);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * Math.max(0.25, overflowP), 4, localT, pal, 0.72 * sceneAlpha, "#38BDF8");
      if (overflowP > 0.15) {
        drawGrowingOliveTree(ctx, cx + 150, groundY, overflowP * 0.72, localT, pal, overflowP * sceneAlpha);
      }
      break;
    }

    case "share_brother_burden": {
      const approachP = smoothstep(clamp01(p / 0.36));
      const liftP = smoothstep(clamp01((p - 0.34) / 0.36));
      const reliefP = smoothstep(clamp01((p - 0.66) / 0.32));

      const leftX = cx - 82;
      const rightX = lerp(cx + 168, cx + 82, approachP);

      // Soft 3-layer Gaussian feathered brotherhood skylight descending cleanly from off-top
      for (let li = 0; li < 3; li++) {
        const wMul = 1.65 - li * 0.35;
        const aMul = 0.28 + li * 0.24;
        drawVolumetricRay(
          ctx,
          cx,
          -40,
          cx,
          groundY,
          (86 + reliefP * 105) * wMul,
          (195 + reliefP * 210) * wMul,
          pal,
          (0.08 + reliefP * 0.20) * aMul * sceneAlpha,
        );
      }

      const stoneAlpha = 1 - smoothstep(clamp01((p - 0.58) / 0.24));
      if (stoneAlpha > 0.02) {
        const stoneY = groundY - 46 - liftP * 58;
        ctx.save();
        ctx.globalAlpha = stoneAlpha * sceneAlpha;
        const sg = ctx.createRadialGradient(cx - 8, stoneY - 10, 6, cx, stoneY, 38);
        sg.addColorStop(0, "#64748B");
        sg.addColorStop(0.55, "#334155");
        sg.addColorStop(1, "#0F172A");
        ctx.fillStyle = sg;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(cx, stoneY, 38, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      const stoopPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.32,
        headTilt: 0.26,
        lShoulder: 0.45,
        lElbow: 0.84,
        rShoulder: 0.52,
        rElbow: 0.80,
      };
      const liftPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.14,
        headTilt: 0.06,
        lShoulder: 0.68,
        lElbow: 0.52,
        rShoulder: 0.78,
        rElbow: 0.48,
      };
      const leftRig =
        p < 0.36
          ? stoopPose
          : p < 0.68
            ? blendPoseRig(stoopPose, liftPose, smoothstep(clamp01((p - 0.36) / 0.30)))
            : blendPoseRig(liftPose, POSE_HEART_HANDS, reliefP);

      const rightWalkRig = buildWalkPoseRig(localT * 1.85, { speed: 1 });
      const rightRig =
        p < 0.38
          ? blendPoseRig(rightWalkRig, liftPose, smoothstep(clamp01((p - 0.24) / 0.14)))
          : p < 0.68
            ? liftPose
            : blendPoseRig(liftPose, POSE_HEART_HANDS, reliefP);

      drawArticulatedKinematicsPerson(ctx, {
        x: leftX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig: leftRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: rightX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: rightRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      drawSoftGlow(ctx, cx, groundY - 125, 58 + reliefP * 88, pal, (0.20 + reliefP * 0.54) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 225 * reliefP, 3, localT, pal, 0.54 * reliefP * sceneAlpha);
      break;
    }

    case "light_fajr_lantern_path": {
      const reachP = smoothstep(clamp01(p / 0.38));
      const igniteP = smoothstep(clamp01((p - 0.36) / 0.44));
      const postX = cx + 104;
      const lanternY = groundY - 196;
      const actorX = lerp(cx - 88, cx - 18, reachP);

      if (igniteP > 0.02) {
        drawVolumetricRay(
          ctx,
          postX,
          lanternY,
          cx - 70,
          groundY + 12,
          36 + igniteP * 76,
          160 + igniteP * 210,
          pal,
          (0.18 + igniteP * 0.36) * sceneAlpha,
        );
      }

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const postG = ctx.createLinearGradient(postX - 10, lanternY, postX + 10, groundY);
      postG.addColorStop(0, "#EAB308");
      postG.addColorStop(0.5, "#B45309");
      postG.addColorStop(1, "#451A03");
      ctx.fillStyle = postG;
      drawRoundedRect(ctx, postX - 6, lanternY + 26, 12, groundY - (lanternY + 26), 4);
      ctx.fill();
      drawRoundedRect(ctx, postX - 24, groundY - 16, 48, 16, 5);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 228, 132, ${(0.28 + igniteP * 0.68).toFixed(3)})`;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      drawRoundedRect(ctx, postX - 19, lanternY - 24, 38, 48, 8);
      ctx.fill();
      ctx.stroke();

      if (igniteP > 0.05) {
        const flicker = 0.92 + 0.08 * Math.sin(localT * 5.2);
        ctx.fillStyle = "#FFFDF4";
        ctx.beginPath();
        ctx.ellipse(postX, lanternY + 2, 5.5 * igniteP * flicker, 11.5 * igniteP * flicker, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const lightPose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.14,
        headTilt: -0.10,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 1.18,
        rElbow: 0.34,
      };
      const admirePose: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.04,
        headTilt: -0.16,
      };
      const walkRig = buildWalkPoseRig(localT * 1.75, { speed: 1 });
      const baseRig =
        p < 0.36
          ? blendPoseRig(walkRig, lightPose, smoothstep(clamp01((p - 0.18) / 0.18)))
          : p < 0.70
            ? lightPose
            : blendPoseRig(lightPose, admirePose, smoothstep(clamp01((p - 0.70) / 0.26)));

      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: baseRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      drawSoftGlow(ctx, postX, lanternY, 46 + igniteP * 92, pal, (0.24 + igniteP * 0.62) * sceneAlpha);
      drawFloorRipples(ctx, postX, groundY, 210 * igniteP, 3, localT, pal, 0.50 * igniteP * sceneAlpha);
      break;
    }

    case "symbolic_mihrab_dawn_bloom": {
      const bloomP = smoothstep(clamp01(p / 0.58));
      const archW = 240;
      const archH = 340;
      const archTopY = groundY - archH;

      for (let r = -1; r <= 1; r++) {
        drawVolumetricRay(
          ctx,
          cx + r * 36,
          archTopY + 52,
          cx + r * 145,
          groundY + 14,
          48 + bloomP * 44,
          125 + bloomP * 110,
          pal,
          (0.12 + bloomP * 0.22) * (r === 0 ? 1.15 : 0.78) * sceneAlpha,
        );
      }

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const nicheG = ctx.createLinearGradient(cx, archTopY, cx, groundY);
      nicheG.addColorStop(0, `rgba(255, 246, 206, ${(0.22 + bloomP * 0.64).toFixed(3)})`);
      nicheG.addColorStop(0.55, `rgba(245, 198, 92, ${(0.14 + bloomP * 0.42).toFixed(3)})`);
      nicheG.addColorStop(1, "rgba(217, 119, 6, 0.08)");
      ctx.fillStyle = nicheG;
      ctx.beginPath();
      ctx.moveTo(cx - archW * 0.5, groundY);
      ctx.lineTo(cx - archW * 0.5, archTopY + 128);
      ctx.quadraticCurveTo(cx - archW * 0.46, archTopY + 26, cx, archTopY);
      ctx.quadraticCurveTo(cx + archW * 0.46, archTopY + 26, cx + archW * 0.5, archTopY + 128);
      ctx.lineTo(cx + archW * 0.5, groundY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.2;
      ctx.stroke();

      const swing = Math.sin(localT * 1.35) * 6;
      const lanX = cx + swing;
      const lanY = archTopY + 124;
      ctx.strokeStyle = "#F5C253";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, archTopY + 14);
      ctx.lineTo(lanX, lanY - 22);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      drawRoundedRect(ctx, lanX - 15, lanY - 22, 30, 38, 7);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const u = (((localT * 0.36 + i * 0.125) % 1) + 1) % 1;
        const env = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(localT * 0.9 + i * 1.7) * (archW * 0.36);
        const my = groundY - 20 - u * (archH - 60);
        ctx.fillStyle = `rgba(255, 248, 212, ${(0.76 * env * env * bloomP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      drawSoftGlow(ctx, cx, archTopY + 124, 66 + bloomP * 76, pal, (0.30 + bloomP * 0.48) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 265 * bloomP, 4, localT, pal, 0.56 * bloomP * sceneAlpha);
      break;
    }
    case "shelter_tender_sapling": {
      const crouchP = smoothstep(clamp01(p / 0.34));
      const riseP = smoothstep(clamp01((p - 0.68) / 0.30));
      const kneelAmt = crouchP * (1 - riseP);
      const braceP = smoothstep(clamp01((p - 0.24) / 0.44));
      const bloomP = smoothstep(clamp01((p - 0.56) / 0.40));
      const sapX = cx + 108;

      // Diagonal fading wind streaks as sapling gets braced
      const windA = (1 - braceP * 0.85) * 0.48 * sceneAlpha;
      if (windA > 0.02) {
        ctx.save();
        ctx.strokeStyle = `rgba(148, 163, 184, ${windA.toFixed(3)})`;
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 5; i++) {
          const u = (((localT * 1.45 + i * 0.2) % 1) + 1) % 1;
          const wx = cx - 220 + u * 460;
          const wy = groundY - 260 + i * 44;
          const fade = Math.sin(u * Math.PI);
          ctx.globalAlpha = fade * fade;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 66, wy + 10);
          ctx.stroke();
        }
        ctx.restore();
      }

      const braceKneel: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        torsoLean: 0.34,
        headTilt: 0.26,
        lShoulder: 0.62,
        lElbow: 0.56,
        rShoulder: 0.78,
        rElbow: 0.48,
      };
      const standBase = blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, riseP);
      const rig = blendPoseRig(standBase, braceKneel, kneelAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 34,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Protective stakes + straightening olive sapling blooming into golden crown
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      if (braceP > 0.04) {
        ctx.strokeStyle = "#9A6738";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(sapX + side * 24, groundY - 4);
          ctx.lineTo(sapX + side * 14, groundY - 4 - 84 * braceP);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawGrowingOliveTree(ctx, sapX, groundY, 0.22 + bloomP * 0.76, localT, pal, sceneAlpha);
      if (bloomP > 0.08) {
        drawSoftGlow(ctx, sapX, groundY - 120, 80 + bloomP * 90, pal, 0.48 * bloomP * sceneAlpha);
        drawFloorRipples(ctx, sapX, groundY, 220 * bloomP, 3, localT, pal, 0.52 * bloomP * sceneAlpha);
      }
      break;
    }

    case "clear_straight_waymarker": {
      const crouchP = smoothstep(clamp01(p / 0.30));
      const riseP = smoothstep(clamp01((p - 0.68) / 0.30));
      const crouchAmt = crouchP * (1 - riseP);
      const revealP = smoothstep(clamp01((p - 0.24) / 0.54));
      const sweepWave = Math.sin(clamp01((p - 0.18) / 0.54) * Math.PI * 3.0) * crouchAmt;
      const mx = cx + 104;

      const brushPose: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 46,
        torsoLean: 0.36 + sweepWave * 0.05,
        headTilt: 0.30,
        lShoulder: 0.46,
        lElbow: 0.68,
        rShoulder: 0.76 + sweepWave * 0.24,
        rElbow: 0.44,
      };
      const standGaze = blendPoseRig(POSE_STAND_IDLE, POSE_DUA_RAISED, riseP * 0.42);
      const rig = blendPoseRig(standGaze, brushPose, crouchAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 42,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Carved desert sandstone waymarker stele & parting sand mound
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const stG = ctx.createLinearGradient(mx - 28, groundY - 120, mx + 28, groundY);
      stG.addColorStop(0, "#E5D7BC");
      stG.addColorStop(1, "#9D8B6E");
      ctx.fillStyle = stG;
      ctx.beginPath();
      ctx.moveTo(mx - 28, groundY);
      ctx.lineTo(mx - 24, groundY - 88);
      ctx.quadraticCurveTo(mx, groundY - 126, mx + 24, groundY - 88);
      ctx.lineTo(mx + 28, groundY);
      ctx.closePath();
      ctx.fill();

      if (revealP > 0.05) {
        drawVolumetricRay(ctx, mx + 12, groundY - 68, mx + 190, groundY - 96, 18, 92, pal, 0.38 * revealP * sceneAlpha);
        ctx.strokeStyle = `rgba(254, 240, 158, ${(0.95 * revealP).toFixed(3)})`;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(mx - 12, groundY - 64);
        ctx.lineTo(mx + 14, groundY - 64);
        ctx.moveTo(mx + 4, groundY - 74);
        ctx.lineTo(mx + 15, groundY - 64);
        ctx.lineTo(mx + 4, groundY - 54);
        ctx.stroke();
      }
      const sandH = 54 * (1 - revealP * 0.80) + 10;
      ctx.fillStyle = "#D6AE6D";
      ctx.beginPath();
      ctx.moveTo(mx - 52, groundY);
      ctx.quadraticCurveTo(mx, groundY - sandH, mx + 52, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, mx, groundY, 240 * revealP, 3, localT, pal, 0.56 * revealP * sceneAlpha);
      break;
    }

    case "symbolic_olive_oil_lamp_ignite": {
      const pourEnv = Math.sin(clamp01((p - 0.05) / 0.52) * Math.PI);
      const flameP = smoothstep(clamp01((p - 0.42) / 0.48));
      const lampY = groundY - 148;

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Monumental carved stone sanctuary lamp column
      const colG = ctx.createLinearGradient(cx - 40, lampY, cx + 40, groundY);
      colG.addColorStop(0, "#D6CBB8");
      colG.addColorStop(1, "#78716C");
      ctx.fillStyle = colG;
      drawRoundedRect(ctx, cx - 44, groundY - 22, 88, 22, 6);
      ctx.fill();
      drawRoundedRect(ctx, cx - 20, lampY + 18, 40, groundY - lampY - 38, 6);
      ctx.fill();

      // Ornate brass oil reservoir bowl
      const bowlG = ctx.createLinearGradient(cx - 56, lampY, cx + 56, lampY + 28);
      bowlG.addColorStop(0, "#FDE68A");
      bowlG.addColorStop(0.5, "#D97706");
      bowlG.addColorStop(1, "#92400E");
      ctx.fillStyle = bowlG;
      ctx.beginPath();
      ctx.moveTo(cx - 56, lampY);
      ctx.lineTo(cx + 56, lampY);
      ctx.quadraticCurveTo(cx + 44, lampY + 34, cx, lampY + 36);
      ctx.quadraticCurveTo(cx - 44, lampY + 34, cx - 56, lampY);
      ctx.closePath();
      ctx.fill();

      // Floating symbolic tilted earthenware olive-oil pitcher (0 humans)
      const jugX = cx - 96 + pourEnv * 28;
      const jugY = lampY - 118 + pourEnv * 18;
      ctx.save();
      ctx.translate(jugX, jugY);
      ctx.rotate(0.28 + pourEnv * 0.78);
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 12, 24, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, -9, -28, 18, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Liquid-gold olive oil stream pouring into lamp bowl
      if (pourEnv > 0.04) {
        ctx.strokeStyle = `rgba(251, 191, 36, ${(0.92 * pourEnv).toFixed(3)})`;
        ctx.lineWidth = 5 + pourEnv * 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(jugX + 22, jugY - 4);
        ctx.quadraticCurveTo(cx - 24, lampY - 62, cx, lampY + 2);
        ctx.stroke();
      }

      // Radiant sanctuary lamp flame & volumetric golden rays
      if (flameP > 0.03) {
        const flick = Math.sin(localT * 7.4) * 4;
        drawVolumetricRay(ctx, cx, lampY - 22, cx, 320, 48, 260, pal, 0.36 * flameP * sceneAlpha);
        drawSoftGlow(ctx, cx, lampY - 28, 90 + flameP * 140, pal, 0.78 * flameP * sceneAlpha);
        ctx.fillStyle = "#FFFBEB";
        ctx.beginPath();
        ctx.moveTo(cx + flick * 0.4, lampY - 68 * flameP);
        ctx.quadraticCurveTo(cx + 22 * flameP, lampY - 22, cx, lampY - 2);
        ctx.quadraticCurveTo(cx - 22 * flameP, lampY - 22, cx + flick * 0.4, lampY - 68 * flameP);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * flameP, 4, localT, pal, 0.62 * flameP * sceneAlpha);
      break;
    }

    case "symbolic_amanah_cedar_chest": {
      const closeP = smoothstep(clamp01((p - 0.10) / 0.48));
      const sealP = smoothstep(clamp01((p - 0.54) / 0.40));
      const boxW = 196;
      const boxH = 112;
      const topY = groundY - boxH - 12;

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Low carved stone plinth
      ctx.fillStyle = "#57534E";
      drawRoundedRect(ctx, cx - boxW * 0.58, groundY - 14, boxW * 1.16, 14, 4);
      ctx.fill();

      // Inlaid cedar Amanah chest body
      const woodG = ctx.createLinearGradient(cx - boxW * 0.5, topY, cx + boxW * 0.5, topY + boxH);
      woodG.addColorStop(0, "#9A5B2C");
      woodG.addColorStop(0.55, "#783E1B");
      woodG.addColorStop(1, "#4E260E");
      ctx.fillStyle = woodG;
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      drawRoundedRect(ctx, cx - boxW * 0.5, topY, boxW, boxH, 10);
      ctx.fill();
      ctx.stroke();

      // Vertical inlaid Damascus brass bands
      ctx.fillStyle = "#D97706";
      ctx.fillRect(cx - boxW * 0.34, topY + 4, 14, boxH - 8);
      ctx.fillRect(cx + boxW * 0.34 - 14, topY + 4, 14, boxH - 8);

      // Hinged arched lid smoothly closing into sealed alignment
      ctx.save();
      ctx.translate(cx - boxW * 0.48, topY);
      ctx.rotate(-(1 - closeP) * 0.78);
      ctx.fillStyle = "#8B4D22";
      drawRoundedRect(ctx, 0, -34, boxW * 0.96, 36, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Octagonal golden Amanah seal clasp
      ctx.fillStyle = "#FCD34D";
      drawRoundedRect(ctx, cx - 16, topY - 12, 32, 34, 6);
      ctx.fill();
      ctx.stroke();

      if (sealP > 0.03) {
        drawVolumetricRay(ctx, cx, 320, cx, topY + 6, 42, 180, pal, 0.34 * sealP * sceneAlpha);
        drawSoftGlow(ctx, cx, topY + 4, 72 + sealP * 110, pal, 0.72 * sealP * sceneAlpha);
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 260 * sealP, 4, localT, pal, 0.62 * sealP * sceneAlpha);
      break;
    }

    case "remove_harm_from_path": {
      const crouchP = smoothstep(clamp01((p - 0.06) / 0.28));
      const liftAsideP = smoothstep(clamp01((p - 0.36) / 0.34));
      const standP = smoothstep(clamp01((p - 0.70) / 0.28));
      const crouchAmt = crouchP * (1 - standP);
      const liftPose: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 42 - liftAsideP * 18,
        torsoLean: 0.34 - liftAsideP * 0.14,
        headTilt: 0.26 - liftAsideP * 0.18,
        lShoulder: 0.44 + liftAsideP * 0.14,
        lElbow: 0.62,
        rShoulder: 0.62 + liftAsideP * 0.24,
        rElbow: 0.46,
      };
      const standCalm = blendPoseRig(POSE_STAND_IDLE, POSE_DUA_RAISED, standP * 0.35);
      const rig = blendPoseRig(standCalm, liftPose, crouchAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 44 + standP * 26,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Harm obstacle stone lifted cleanly off the golden road
      const obX = lerp(cx + 58, cx + 196, liftAsideP);
      const obY = groundY - 16 - Math.sin(liftAsideP * Math.PI) * 58;
      ctx.save();
      ctx.globalAlpha = sceneAlpha * (1 - smoothstep(clamp01((liftAsideP - 0.72) / 0.28)) * 0.55);
      ctx.fillStyle = "#5C5349";
      ctx.beginPath();
      ctx.ellipse(obX, obY, 32, 18, liftAsideP * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (liftAsideP > 0.15) {
        const roadP = smoothstep((liftAsideP - 0.15) / 0.72);
        drawVolumetricRay(ctx, cx + 80, 340, cx + 62, groundY - 12, 34, 175, pal, 0.34 * roadP * sceneAlpha);
        drawSoftGlow(ctx, cx + 62, groundY - 10, 68 + roadP * 92, pal, 0.64 * roadP * sceneAlpha);
        drawFloorRipples(ctx, cx + 62, groundY, 240 * roadP, 3, localT, pal, 0.54 * roadP * sceneAlpha);
      }
      break;
    }

    case "open_chest_of_ilm": {
      const crouchP = smoothstep(clamp01((p - 0.04) / 0.24));
      const openP = smoothstep(clamp01((p - 0.28) / 0.34));
      const riseP = smoothstep(clamp01((p - 0.60) / 0.34));
      const crouchAmt = crouchP * (1 - riseP * 0.85);
      const chestPose: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 44,
        torsoLean: 0.32,
        headTilt: 0.28,
        lShoulder: 0.42,
        lElbow: 0.66,
        rShoulder: 0.68 + openP * 0.14,
        rElbow: 0.48,
      };
      const holdIlmPose = blendPoseRig(POSE_STAND_IDLE, POSE_DUA_RAISED, riseP * 0.58);
      const rig = blendPoseRig(holdIlmPose, chestPose, crouchAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 54,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const bx = cx + 78;
      const topY = groundY - 68;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Cedar knowledge chest
      ctx.fillStyle = "#7C4520";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, bx - 52, topY, 104, 68, 8);
      ctx.fill();
      ctx.stroke();

      // Hinged lid lifting back
      ctx.save();
      ctx.translate(bx - 50, topY);
      ctx.rotate(-openP * 1.15);
      ctx.fillStyle = "#9A5B2C";
      drawRoundedRect(ctx, 0, -22, 100, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Ascending illuminated book of ilm
      if (openP > 0.18) {
        const bookA = smoothstep((openP - 0.18) / 0.35);
        const by = lerp(topY - 6, topY - 82, riseP);
        ctx.globalAlpha = sceneAlpha * bookA;
        drawVolumetricRay(ctx, bx, by, bx, 320, 32, 195, pal, 0.36 * bookA * sceneAlpha);
        drawSoftGlow(ctx, bx, by, 58 + riseP * 86, pal, 0.72 * bookA * sceneAlpha);
        ctx.fillStyle = "#FFF9E6";
        ctx.beginPath();
        ctx.moveTo(bx, by + 6);
        ctx.quadraticCurveTo(bx - 22, by - 10, bx - 36, by + 2);
        ctx.lineTo(bx - 34, by + 18);
        ctx.lineTo(bx, by + 22);
        ctx.lineTo(bx + 34, by + 18);
        ctx.lineTo(bx + 36, by + 2);
        ctx.quadraticCurveTo(bx + 22, by - 10, bx, by + 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, bx, groundY, 220 * openP, 3, localT, pal, 0.52 * openP * sceneAlpha);
      break;
    }

    case "symbolic_stone_trough_spring": {
      const flowP = smoothstep(clamp01((p - 0.06) / 0.32));
      const fillP = smoothstep(clamp01((p - 0.16) / 0.74));
      const troughTop = groundY - 96;
      const spoutX = cx - 102;
      const spoutY = groundY - 216;

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved stone wall pillar & copper water spout
      ctx.fillStyle = "#78716C";
      drawRoundedRect(ctx, spoutX - 42, spoutY - 46, 52, groundY - (spoutY - 46), 6);
      ctx.fill();
      ctx.fillStyle = "#D97706";
      drawRoundedRect(ctx, spoutX + 4, spoutY - 8, 34, 16, 4);
      ctx.fill();

      // Monumental carved courtyard stone trough
      const trG = ctx.createLinearGradient(cx - 110, troughTop, cx + 110, groundY);
      trG.addColorStop(0, "#E5DDD0");
      trG.addColorStop(1, "#8C8478");
      ctx.fillStyle = trG;
      ctx.strokeStyle = "#57534E";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 116, troughTop);
      ctx.lineTo(cx + 116, troughTop);
      ctx.lineTo(cx + 96, groundY);
      ctx.lineTo(cx - 96, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rising shimmering turquoise water surface
      const waterY = groundY - 30 - fillP * 54;
      ctx.fillStyle = "rgba(56, 189, 248, 0.86)";
      ctx.beginPath();
      ctx.ellipse(cx, waterY, 88, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Parabolic crystal stream pouring into trough
      if (flowP > 0.04) {
        const sG = ctx.createLinearGradient(spoutX + 36, spoutY, cx - 10, waterY);
        sG.addColorStop(0, `rgba(224, 248, 255, ${(0.92 * flowP).toFixed(3)})`);
        sG.addColorStop(1, `rgba(56, 189, 248, ${(0.82 * flowP).toFixed(3)})`);
        ctx.strokeStyle = sG;
        ctx.lineWidth = 8 + flowP * 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(spoutX + 36, spoutY);
        ctx.quadraticCurveTo(cx - 32, spoutY + 18, cx - 8, waterY);
        ctx.stroke();

        drawSoftGlow(ctx, cx, waterY, 70 + fillP * 90, pal, 0.56 * flowP * sceneAlpha);
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * fillP, 4, localT, pal, 0.62 * fillP * sceneAlpha);
      break;
    }

    case "symbolic_mihrab_lantern_ascend": {
      const ascendP = smoothstep(clamp01((p - 0.08) / 0.72));
      const bloomP = smoothstep(clamp01((p - 0.24) / 0.64));
      const archTopY = groundY - 350;
      const lanternY = lerp(groundY - 92, groundY - 226, ascendP);
      const sway = Math.sin(localT * 2.2) * 8 * (1 - ascendP * 0.35);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Pointed stone Mihrab niche framing the rising lantern
      const nicheG = ctx.createLinearGradient(cx, archTopY, cx, groundY);
      nicheG.addColorStop(0, "#1E293B");
      nicheG.addColorStop(1, "#0F172A");
      ctx.fillStyle = nicheG;
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 122, groundY);
      ctx.lineTo(cx - 122, archTopY + 128);
      ctx.quadraticCurveTo(cx - 118, archTopY + 34, cx, archTopY);
      ctx.quadraticCurveTo(cx + 118, archTopY + 34, cx + 122, archTopY + 128);
      ctx.lineTo(cx + 122, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hanging brass chain from arch apex
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, archTopY + 6);
      ctx.lineTo(cx + sway, lanternY - 46);
      ctx.stroke();

      // Volumetric golden aura expanding outward
      if (bloomP > 0.04) {
        drawVolumetricRay(ctx, cx + sway, lanternY, cx, groundY + 40, 48, 250, pal, 0.38 * bloomP * sceneAlpha);
        drawSoftGlow(ctx, cx + sway, lanternY, 90 + bloomP * 140, pal, 0.80 * bloomP * sceneAlpha);
      }

      // Ornate octagonal brass fanous lantern body
      const lx = cx + sway;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lx, lanternY - 48);
      ctx.lineTo(lx + 28, lanternY - 18);
      ctx.lineTo(lx + 24, lanternY + 26);
      ctx.lineTo(lx, lanternY + 42);
      ctx.lineTo(lx - 24, lanternY + 26);
      ctx.lineTo(lx - 28, lanternY - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm illuminated glass core
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.ellipse(lx, lanternY + 2, 13, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 260 * bloomP, 4, localT, pal, 0.62 * bloomP * sceneAlpha);
      break;
    }

    case "tend_mosque_courtyard_lamp": {
      const walkP = smoothstep(clamp01(p / 0.36));
      const igniteP = smoothstep(clamp01((p - 0.38) / 0.36));
      const postX = cx + 92;
      const lampY = groundY - 228;
      const actorX = lerp(cx - 110, cx - 18, walkP);

      // Ornate stone-and-brass mosque courtyard lamp pillar
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      drawRoundedRect(ctx, postX - 11, lampY + 24, 22, groundY - (lampY + 24), 5);
      ctx.fill();
      ctx.stroke();

      // Domed brass lantern crown
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(postX - 22, lampY - 4);
      ctx.quadraticCurveTo(postX, lampY - 28, postX + 22, lampY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = igniteP > 0.05 ? "#FEF08A" : "#475569";
      drawRoundedRect(ctx, postX - 18, lampY - 4, 36, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const trimPose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.06,
        headTilt: -0.14,
        lShoulder: 0.42,
        lElbow: 0.72,
        rShoulder: 1.12,
        rElbow: 0.36,
      };
      const calmPose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.02,
        headTilt: -0.12,
        lShoulder: 0.24,
        lElbow: 1.12,
        rShoulder: 0.28,
        rElbow: 1.14,
      };
      const walkRig = buildWalkPoseRig(localT * 1.72, { speed: 1 });
      const baseRig =
        p < 0.36
          ? blendPoseRig(walkRig, trimPose, smoothstep(clamp01((p - 0.18) / 0.18)))
          : p < 0.70
            ? trimPose
            : blendPoseRig(trimPose, calmPose, smoothstep(clamp01((p - 0.70) / 0.26)));

      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: baseRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      drawSoftGlow(ctx, postX, lampY + 10, 48 + igniteP * 102, pal, (0.20 + igniteP * 0.68) * sceneAlpha);
      drawFloorRipples(ctx, postX, groundY, 225 * igniteP, 3, localT, pal, 0.52 * igniteP * sceneAlpha);
      break;
    }

    case "comfort_grieving_brother": {
      const approachP = smoothstep(clamp01(p / 0.42));
      const comfortP = smoothstep(clamp01((p - 0.40) / 0.42));
      const leftX = cx - 72;
      const rightX = lerp(cx + 158, cx + 62, approachP);

      const grievingRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(14, 2, comfortP),
        torsoLean: lerp(0.32, 0.04, comfortP),
        headTilt: lerp(0.30, -0.04, comfortP),
        lShoulder: lerp(0.28, 0.26, comfortP),
        lElbow: lerp(0.86, 1.12, comfortP),
        rShoulder: lerp(0.32, 0.30, comfortP),
        rElbow: lerp(0.84, 1.14, comfortP),
      };

      const walkRig = buildWalkPoseRig(localT * 1.65, { speed: 1 });
      const reassureRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.10,
        headTilt: 0.06,
        lShoulder: 0.38,
        lElbow: 0.72,
        rShoulder: 0.88,
        rElbow: 0.36,
      };
      const helperRig =
        p < 0.42
          ? blendPoseRig(walkRig, reassureRig, smoothstep(clamp01((p - 0.24) / 0.18)))
          : reassureRig;

      drawArticulatedKinematicsPerson(ctx, {
        x: leftX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig: grievingRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: rightX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: helperRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const midX = (leftX + rightX) * 0.5;
      drawSoftGlow(ctx, midX, groundY - 148, 52 + comfortP * 98, pal, (0.14 + comfortP * 0.56) * sceneAlpha);
      drawFloorRipples(ctx, midX, groundY, 215 * comfortP, 3, localT, pal, 0.48 * comfortP * sceneAlpha);
      break;
    }

    case "symbolic_crescent_minaret_rise": {
      const riseP = smoothstep(clamp01(p / 0.68));
      const horizonY = groundY - 24;

      // Twin volumetric Fajr dawn beams framing the twin minarets
      for (let r = -1; r <= 1; r++) {
        drawVolumetricRay(
          ctx,
          cx + r * 42,
          horizonY - 330,
          cx + r * 158,
          groundY + 12,
          44 + riseP * 40,
          120 + riseP * 98,
          pal,
          (0.10 + riseP * 0.24) * (r === 0 ? 1.18 : 0.76) * sceneAlpha,
        );
      }

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Twin slender Ottoman/Andalusian stone minarets rising cleanly on left & right
      for (const side of [-1, 1] as const) {
        const mx = cx + side * 116;
        const mH = 225 + riseP * 58;
        const topY = groundY - mH;
        const minGrad = ctx.createLinearGradient(mx - 18, topY, mx + 18, groundY);
        minGrad.addColorStop(0, "#1E293B");
        minGrad.addColorStop(0.55, "#0F172A");
        minGrad.addColorStop(1, "#090E1A");
        ctx.fillStyle = minGrad;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(mx - 18, groundY);
        ctx.lineTo(mx - 13, topY + 46);
        ctx.lineTo(mx, topY);
        ctx.lineTo(mx + 13, topY + 46);
        ctx.lineTo(mx + 18, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Balcony gallery (sherefe) with warm illuminated ring
        ctx.fillStyle = pal.accent;
        drawRoundedRect(ctx, mx - 20, topY + 62, 40, 8, 3);
        ctx.fill();
      }

      // Luminous golden dawn crescent ascending smoothly between the twin minarets
      const cresY = groundY - 190 - riseP * 112;
      const cresR = 38 + riseP * 10;
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(cx, cresY, cresR, 0.35 * Math.PI, 1.85 * Math.PI, false);
      ctx.arc(cx + cresR * 0.36, cresY - cresR * 0.12, cresR * 0.80, 1.78 * Math.PI, 0.42 * Math.PI, true);
      ctx.closePath();
      ctx.fill();

      // Ascending golden dawn motes
      for (let i = 0; i < 8; i++) {
        const u = (((localT * 0.34 + i * 0.125) % 1) + 1) % 1;
        const env = Math.sin(u * Math.PI);
        const px = cx + Math.sin(localT * 0.85 + i * 1.9) * 140;
        const py = groundY - 18 - u * 320;
        ctx.fillStyle = `rgba(255, 248, 212, ${(0.72 * env * env * riseP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      drawSoftGlow(ctx, cx, groundY - 190 - riseP * 112, 72 + riseP * 84, pal, (0.28 + riseP * 0.54) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 270 * riseP, 4, localT, pal, 0.54 * riseP * sceneAlpha);
      break;
    }

    case "tie_camel_tawakkul_peg": {
      const kneelP = smoothstep(clamp01((p - 0.04) / 0.24));
      const driveP = smoothstep(clamp01((p - 0.26) / 0.42));
      const riseP = smoothstep(clamp01((p - 0.72) / 0.26));
      const kneelAmt = kneelP * (1 - riseP);
      const malletSwing = Math.sin(clamp01((p - 0.24) / 0.44) * Math.PI * 3.0) * Math.sin(clamp01((p - 0.24) / 0.44) * Math.PI);
      const drivePose: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 46,
        torsoLean: 0.30 - malletSwing * 0.06,
        headTilt: 0.26,
        lShoulder: 0.44,
        lElbow: 0.58,
        rShoulder: 0.62 + malletSwing * 0.34,
        rElbow: 0.48 - malletSwing * 0.14,
      };
      const calmTawakkul = blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, riseP * 0.45);
      const rig = blendPoseRig(calmTawakkul, drivePose, kneelAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 54 + riseP * 14,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Cedar tent peg driving firmly into desert earth + taut rope
      const pegX = cx + 62;
      const pegTopY = lerp(groundY - 56, groundY - 26, driveP);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#C9A163";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(pegX, pegTopY + 10);
      ctx.lineTo(pegX + 165, groundY - 195);
      ctx.stroke();

      ctx.fillStyle = "#8C5830";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pegX - 9, pegTopY);
      ctx.lineTo(pegX + 9, pegTopY);
      ctx.lineTo(pegX + 4, groundY);
      ctx.lineTo(pegX - 6, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (driveP > 0.12) {
        const steadyP = smoothstep((driveP - 0.12) / 0.72);
        drawSoftGlow(ctx, pegX, groundY - 14, 58 + steadyP * 92, pal, 0.58 * steadyP * sceneAlpha);
        drawFloorRipples(ctx, pegX, groundY, 220 * steadyP, 4, localT, pal, 0.56 * steadyP * sceneAlpha);
      }
      break;
    }

    case "guard_iman_lantern_wind": {
      const braceP = smoothstep(clamp01((p - 0.04) / 0.24));
      const bloomP = smoothstep(clamp01((p - 0.36) / 0.48));
      const bracePose: PoseRig = {
        ...POSE_SHIELD_BRACE,
        pelvisDrop: 12,
        torsoLean: 0.22 - bloomP * 0.10,
        headTilt: 0.14 - bloomP * 0.16,
        lShoulder: 0.54,
        lElbow: 0.72,
        rShoulder: 0.94 - bloomP * 0.12,
        rElbow: 0.58,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, bracePose, braceP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 58,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const lx = cx + 56;
      const ly = groundY - 148;
      drawVolumetricRay(ctx, lx, ly - 16, lx + 12, groundY + 24, 34, 190, pal, (0.20 + 0.26 * bloomP) * sceneAlpha);
      drawSoftGlow(ctx, lx, ly, 76 + bloomP * 112, pal, (0.56 + 0.30 * bloomP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Glass & brass lantern housing
      ctx.fillStyle = "rgba(255, 244, 200, 0.65)";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(lx - 18, ly - 26, 36, 46, 6);
      ctx.fill();
      ctx.stroke();

      // Sheltered unwavering flame
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.ellipse(lx, ly - 2, 8 + bloomP * 3, 14 + bloomP * 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Deflected evening wind streaks
      const windA = Math.sin(clamp01(p) * Math.PI) * 0.48;
      for (let i = 0; i < 4; i++) {
        const wp = (((localT * 1.5 + i * 0.25) % 1) + 1) % 1;
        const wx = lx + 160 - wp * 135;
        const wy = ly - 44 + i * 24;
        ctx.strokeStyle = `rgba(186, 224, 255, ${(windA * Math.sin(wp * Math.PI)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx - 34, wy - 16, wx - 68, wy - 24);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, lx, groundY, 210 * (0.35 + 0.65 * bloomP), 3, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_qandil_dome_light": {
      // 100% pure inanimate symbolic mosque dome qandil igniting into 5 volumetric golden rays (0 humans)
      const descendP = smoothstep(clamp01((p - 0.04) / 0.36));
      const igniteP = smoothstep(clamp01((p - 0.24) / 0.56));
      const sway = Math.sin(localT * 1.8) * 10 * (0.4 + 0.6 * igniteP);
      const qx = cx + sway;
      const qy = lerp(520, 650, descendP);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Overhead pointed dome arch silhouette
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 210, groundY);
      ctx.lineTo(cx - 210, 640);
      ctx.quadraticCurveTo(cx - 200, 440, cx, 360);
      ctx.quadraticCurveTo(cx + 200, 440, cx + 210, 640);
      ctx.lineTo(cx + 210, groundY);
      ctx.stroke();

      // Suspended brass chain from dome apex
      ctx.strokeStyle = "#D99B30";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, 366);
      ctx.lineTo(qx, qy - 46);
      ctx.stroke();

      // Five radiant amber volumetric rays blooming downward
      if (igniteP > 0.04) {
        for (let r = -2; r <= 2; r++) {
          drawVolumetricRay(
            ctx,
            qx,
            qy + 8,
            cx + r * 92,
            groundY + 20,
            22,
            96,
            pal,
            (0.24 - Math.abs(r) * 0.03) * igniteP * sceneAlpha,
          );
        }
        drawSoftGlow(ctx, qx, qy, 96 + igniteP * 150, pal, 0.82 * igniteP * sceneAlpha);
      }

      // Pierced brass mosque qandil body
      ctx.fillStyle = "#D99B30";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(qx, qy - 46);
      ctx.quadraticCurveTo(qx + 34, qy - 16, qx + 26, qy + 22);
      ctx.lineTo(qx, qy + 48);
      ctx.lineTo(qx - 26, qy + 22);
      ctx.quadraticCurveTo(qx - 34, qy - 16, qx, qy - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.ellipse(qx, qy + 2, 13, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * igniteP, 4, localT, pal, 0.64 * igniteP * sceneAlpha);
      break;
    }

    case "symbolic_zamzam_well_overflow": {
      // 100% pure inanimate symbolic limestone wellhead overflowing with living turquoise-gold spring water (0 humans)
      const riseP = smoothstep(clamp01((p - 0.06) / 0.44));
      const overflowP = smoothstep(clamp01((p - 0.34) / 0.56));
      const wellTopY = groundY - 126;

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved stone cylindrical wellhead
      ctx.fillStyle = "#4A5668";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 104, wellTopY, 208, 126, 12);
      ctx.fill();
      ctx.stroke();

      // Rising glowing turquoise-gold water crown
      const crownH = 18 + riseP * 54;
      drawSoftGlow(ctx, cx, wellTopY - crownH * 0.4, 88 + overflowP * 135, pal, (0.45 + 0.42 * overflowP) * sceneAlpha);
      ctx.fillStyle = `rgba(148, 240, 255, ${(0.78 * (0.35 + 0.65 * riseP)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, wellTopY + 4, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Symmetrical overflowing water arcs cascading down both sides
      if (overflowP > 0.05) {
        ctx.strokeStyle = `rgba(186, 246, 255, ${(0.82 * overflowP).toFixed(3)})`;
        ctx.lineWidth = 6;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * 86, wellTopY + 6);
          ctx.quadraticCurveTo(cx + side * (126 + overflowP * 24), wellTopY + 42, cx + side * (134 + overflowP * 38), groundY - 4);
          ctx.stroke();
        }
        // Ascending barakah droplets
        for (let i = 0; i < 9; i++) {
          const dp = (((localT * 1.4 + i * 0.111) % 1) + 1) % 1;
          const dS = Math.sin(dp * Math.PI);
          const dx = cx + (i - 4) * 26 + Math.sin(localT * 2.2 + i) * 8;
          const dy = wellTopY - dp * 145;
          ctx.fillStyle = `rgba(224, 252, 255, ${(dS * dS * overflowP * 0.88).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 3.2 + (1 - dp) * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 310 * (0.25 + 0.75 * overflowP), 5, localT, pal, 0.68 * sceneAlpha);
      break;
    }

    case "fold_prayer_mat_gratitude": {
      const crouchP = smoothstep(clamp01((p - 0.04) / 0.24));
      const foldP = smoothstep(clamp01((p - 0.26) / 0.34));
      const riseP = smoothstep(clamp01((p - 0.62) / 0.32));
      const lowAmt = crouchP * (1 - riseP);
      const foldPose: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 42,
        torsoLean: 0.30,
        headTilt: 0.26,
        lShoulder: 0.48,
        lElbow: 0.56,
        rShoulder: 0.64,
        rElbow: 0.46,
      };
      const calmStand = blendPoseRig(POSE_STAND_IDLE, POSE_HEART_HANDS, riseP * 0.65);
      const rig = blendPoseRig(calmStand, foldPose, lowAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 50 + riseP * 14,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const mx = lerp(cx + 42, cx - 10, riseP);
      const my = lerp(groundY - 8, groundY - 142, riseP);
      const mw = lerp(128, 52, foldP);
      const mh = lerp(14, 30, foldP);
      drawSoftGlow(ctx, mx, my, 52 + riseP * 92, pal, (0.34 + 0.46 * riseP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#16594D";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(mx - mw * 0.5, my - mh * 0.5, mw, mh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawFloorRipples(ctx, cx, groundY, 240 * (0.2 + 0.8 * riseP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }

    case "kindle_tiered_fanous_steps": {
      const leanP = smoothstep(clamp01((p - 0.04) / 0.22));
      const riseReach = smoothstep(clamp01((p - 0.34) / 0.46));
      const lowPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 20,
        torsoLean: 0.22,
        headTilt: 0.18,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.72,
        rElbow: 0.42,
      };
      const highPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.08,
        lShoulder: 0.52,
        lElbow: 0.58,
        rShoulder: 0.96,
        rElbow: 0.34,
      };
      const rig = blendPoseRig(blendPoseRig(POSE_STAND_IDLE, lowPose, leanP), highPose, riseReach);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 68 + riseReach * 18,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      for (let s = 0; s < 3; s++) {
        const sx = cx + 22 + s * 48;
        const sh = 34 + s * 36;
        const sy = groundY - sh;
        ctx.fillStyle = "#364458";
        ctx.strokeStyle = "#E2B555";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(sx - 24, sy, 48, sh, 5);
        ctx.fill();
        ctx.stroke();

        const lit = smoothstep(clamp01((p - (0.14 + s * 0.22)) / 0.26));
        if (lit > 0.02) {
          drawVolumetricRay(ctx, sx, sy - 22, sx, groundY + 18, 22, 92, pal, 0.26 * lit * sceneAlpha);
          drawSoftGlow(ctx, sx, sy - 20, 42 + 64 * lit, pal, 0.66 * lit * sceneAlpha);
        }

        ctx.fillStyle = "#D49E39";
        ctx.strokeStyle = "#FFF7D6";
        ctx.beginPath();
        ctx.roundRect(sx - 11, sy - 32, 22, 30, 5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "symbolic_mabkhara_oud_plume": {
      // 100% pure inanimate pierced brass mabkhara censer with glowing oud embers & curling fragrant plumes (0 humans)
      const emberP = smoothstep(clamp01((p - 0.06) / 0.40));
      const plumeP = smoothstep(clamp01((p - 0.22) / 0.64));
      const cy = groundY - 82;

      drawSoftGlow(ctx, cx, cy - 36, 90 + plumeP * 140, pal, (0.38 + 0.46 * plumeP) * sceneAlpha);
      drawVolumetricRay(ctx, cx, cy - 180, cx, groundY + 16, 48, 240, pal, (0.18 + 0.28 * plumeP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Brass mabkhara pedestal & flared chalice
      ctx.fillStyle = "#C68B32";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 58, groundY);
      ctx.lineTo(cx + 58, groundY);
      ctx.lineTo(cx + 26, groundY - 46);
      ctx.lineTo(cx + 68, groundY - 108);
      ctx.lineTo(cx - 68, groundY - 108);
      ctx.lineTo(cx - 26, groundY - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing ember bed
      ctx.fillStyle = `rgba(255, 198, 92, ${(0.45 + 0.55 * emberP).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 108, 48, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 5 curling translucent golden-ivory oud smoke ribbons rising into starlight
      for (let i = 0; i < 5; i++) {
        const sp = (((localT * 0.72 + i * 0.2) % 1) + 1) % 1;
        const sSin = Math.sin(sp * Math.PI);
        const sa = sSin * sSin * plumeP * 0.68;
        const sx0 = cx + (i - 2) * 16;
        const sway1 = Math.sin(localT * 1.9 + i * 1.5) * 44;
        const sway2 = Math.cos(localT * 1.5 + i * 2.1) * 58;
        const yEnd = groundY - 122 - sp * 310;
        ctx.strokeStyle = `rgba(255, 246, 214, ${sa.toFixed(3)})`;
        ctx.lineWidth = 5.5 - sp * 2.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx0, groundY - 114);
        ctx.bezierCurveTo(sx0 + sway1, groundY - 190, sx0 + sway2, yEnd + 65, sx0 + sway1 * 0.6, yEnd);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 260 * (0.2 + 0.8 * plumeP), 4, localT, pal, 0.58 * sceneAlpha);
      break;
    }

    case "symbolic_octagonal_fountain_bloom": {
      // 100% pure inanimate Andalusian octagonal marble fountain with rising crystal-gold water jets (0 humans)
      const jetP = smoothstep(clamp01((p - 0.08) / 0.42));
      const bloomP = smoothstep(clamp01((p - 0.28) / 0.58));
      const basinY = groundY - 110;

      drawSoftGlow(ctx, cx, basinY - 26, 86 + bloomP * 145, pal, (0.40 + 0.44 * bloomP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Marble pedestal & octagonal basin
      ctx.fillStyle = "#4F6074";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 54, groundY - 82, 108, 82, 8);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 126, basinY);
      ctx.lineTo(cx + 126, basinY);
      ctx.lineTo(cx + 92, basinY + 42);
      ctx.lineTo(cx - 92, basinY + 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Turquoise-gold water surface
      ctx.fillStyle = "rgba(132, 240, 242, 0.82)";
      ctx.beginPath();
      ctx.ellipse(cx, basinY + 2, 110, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // Symmetrical crystal water fountain arcs
      const arcH = 40 + jetP * 148;
      ctx.strokeStyle = `rgba(206, 250, 255, ${(0.86 * (0.25 + 0.75 * jetP)).toFixed(3)})`;
      ctx.lineWidth = 5;
      for (const side of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
          const span = (56 + k * 34) * (0.4 + 0.6 * bloomP);
          ctx.beginPath();
          ctx.moveTo(cx, basinY);
          ctx.quadraticCurveTo(cx + side * span * 0.48, basinY - arcH * (1 - k * 0.22), cx + side * span, basinY + 2);
          ctx.stroke();
        }
      }

      // Shimmering water motes rising gently above the fountain crown
      for (let i = 0; i < 8; i++) {
        const mp = (((localT * 1.35 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mp * Math.PI);
        const mx = cx + (i - 3.5) * 28 + Math.sin(localT * 2.1 + i) * 7;
        const my = basinY - 24 - mp * 165;
        ctx.fillStyle = `rgba(224, 252, 255, ${(mSin * mSin * bloomP * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 3.0 + (1 - mp) * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 320 * (0.22 + 0.78 * bloomP), 5, localT, pal, 0.66 * sceneAlpha);
      break;
    }

    case "serve_hospitality_dates": {
      const walkP = smoothstep(clamp01((p - 0.04) / 0.34));
      const offerP = smoothstep(clamp01((p - 0.34) / 0.42));
      const actorX = lerp(cx - 120, cx - 36, walkP);
      const walkRig = buildWalkPoseRig(p * Math.PI * 3.0);
      const offerRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.16,
        headTilt: 0.10,
        lShoulder: 0.62,
        lElbow: 0.64,
        rShoulder: 0.88,
        rElbow: 0.56,
      };
      const rig = blendPoseRig(walkRig, offerRig, smoothstep(clamp01((p - 0.24) / 0.26)));
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const px = actorX + 68 + offerP * 24;
      const py = groundY - 128;
      drawSoftGlow(ctx, px, py - 10, 82 + offerP * 92, pal, (0.35 + 0.45 * offerP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D49E3B";
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(px, py, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#6B3418";
      for (let di = -2; di <= 2; di++) {
        ctx.beginPath();
        ctx.ellipse(px + di * 8.5, py - 6 + Math.abs(di) * 1.2, 6.5, 4.2, di * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, px, groundY, 220 * offerP, 4, localT, pal, 0.54 * offerP * sceneAlpha);
      break;
    }

    case "steady_mountain_staff_ascent": {
      const braceP = smoothstep(clamp01((p - 0.06) / 0.34));
      const calmP = smoothstep(clamp01((p - 0.68) / 0.28));
      const gustEnv = Math.sin(clamp01((p - 0.08) / 0.72) * Math.PI);
      const bracePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.24,
        headTilt: 0.12,
        lHip: -0.22,
        lKnee: 0.22,
        rHip: 0.28,
        rKnee: 0.24,
        lShoulder: 0.42,
        lElbow: 0.64,
        rShoulder: 1.06,
        rElbow: 0.42,
      };
      const summitPose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.22,
        lElbow: 0.46,
        rShoulder: 0.84,
        rElbow: 0.42,
      };
      const rig = blendPoseRig(blendPoseRig(POSE_STAND_IDLE, bracePose, braceP), summitPose, calmP);
      const actorX = cx - 44 + calmP * 18;
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const sx = actorX + 86;
      const topY = groundY - 216;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#8C5A30";
      ctx.lineWidth = 7.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx - 6, topY);
      ctx.lineTo(sx + 10, groundY - 2);
      ctx.stroke();

      if (gustEnv > 0.04) {
        for (let i = 0; i < 4; i++) {
          const wp = (((localT * 1.65 + i * 0.25) % 1) + 1) % 1;
          const wx = sx + 160 - wp * 170;
          const wy = topY + 26 + i * 32;
          ctx.strokeStyle = `rgba(190, 222, 255, ${(Math.sin(wp * Math.PI) * 0.45 * gustEnv).toFixed(3)})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx - 34, wy - 12, wx - 68, wy - 18);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawSoftGlow(ctx, sx - 6, topY, 64 + 115 * calmP, pal, (0.28 + 0.56 * calmP) * sceneAlpha);
      drawFloorRipples(ctx, sx + 10, groundY, 210 * (0.3 + 0.7 * calmP), 3, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "symbolic_honey_healing_stream": {
      // 100% pure inanimate symbolic glazed honey jar pouring golden shifa ribbon into carved wooden bowl (0 humans)
      const tiltP = smoothstep(clamp01((p - 0.06) / 0.34));
      const streamP = Math.sin(clamp01((p - 0.14) / 0.74) * Math.PI);
      const fillP = smoothstep(clamp01((p - 0.22) / 0.68));
      const bowlX = cx + 10;
      const bowlY = groundY - 46;
      const jarX = cx - 72;
      const jarY = groundY - 224;

      drawSoftGlow(ctx, bowlX, bowlY - 20, 96 + 148 * fillP, pal, (0.35 + 0.52 * fillP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved walnut bowl
      ctx.fillStyle = "#7C4D28";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(bowlX - 88, bowlY - 12);
      ctx.quadraticCurveTo(bowlX, bowlY + 56, bowlX + 88, bowlY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rising luminous golden honey surface inside bowl
      ctx.fillStyle = "#F6B932";
      ctx.beginPath();
      ctx.ellipse(bowlX, bowlY - 10, 74 * (0.45 + 0.55 * fillP), 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Suspended tilting glazed clay honey vessel
      ctx.save();
      ctx.translate(jarX, jarY);
      ctx.rotate(0.28 + tiltP * 0.68);
      ctx.fillStyle = "#C67C3E";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Shimmering continuous golden honey ribbon
      if (streamP > 0.04) {
        const shimmer = 0.88 + 0.12 * Math.sin(localT * 5.2);
        ctx.strokeStyle = `rgba(255, 214, 78, ${(0.92 * streamP * shimmer).toFixed(3)})`;
        ctx.lineWidth = 10 * streamP;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(jarX + 30, jarY + 18);
        ctx.quadraticCurveTo((jarX + bowlX) * 0.5 + 16, (jarY + bowlY) * 0.5, bowlX, bowlY - 10);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, bowlX, groundY, 270 * fillP, 4, localT, pal, 0.62 * fillP * sceneAlpha);
      break;
    }

    case "symbolic_qibla_sundial_alignment": {
      // 100% pure inanimate symbolic limestone Qibla sundial whose shadow snaps into radiant golden meridian alignment (0 humans)
      const sweepP = smoothstep(clamp01((p - 0.08) / 0.58));
      const lockP = smoothstep(clamp01((p - 0.56) / 0.36));
      const dialY = groundY - 58;

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Octagonal carved limestone sundial plinth
      ctx.fillStyle = "#3E4A5C";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, dialY, 152, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Compass degree ticks
      for (let ti = 0; ti < 12; ti++) {
        const ang = (ti / 12) * Math.PI * 2;
        ctx.strokeStyle = "rgba(245, 199, 107, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 124, dialY + Math.sin(ang) * 41);
        ctx.lineTo(cx + Math.cos(ang) * 144, dialY + Math.sin(ang) * 48);
        ctx.stroke();
      }

      // Rotating sun shadow converging cleanly onto golden Qibla meridian (angle 0)
      const shadowAng = lerp(-1.15, 0, sweepP);
      ctx.strokeStyle = `rgba(12, 18, 30, ${(0.72 * (1 - lockP * 0.45)).toFixed(3)})`;
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, dialY);
      ctx.lineTo(cx + Math.cos(shadowAng) * 136, dialY + Math.sin(shadowAng) * 44);
      ctx.stroke();

      // Brass triangular gnomon fin
      ctx.fillStyle = "#D49E3B";
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 18, dialY);
      ctx.lineTo(cx + 28, dialY);
      ctx.lineTo(cx + 20, dialY - 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Locked golden Qibla meridian ray ascending skyward
      if (lockP > 0.03) {
        drawSoftGlow(ctx, cx, dialY - 24, 95 + 150 * lockP, pal, 0.68 * lockP * sceneAlpha);
        ctx.strokeStyle = `rgba(255, 236, 146, ${(0.92 * lockP).toFixed(3)})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 142, dialY);
        ctx.lineTo(cx + 148, dialY);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 290 * (0.25 + 0.75 * lockP), 4, localT, pal, 0.64 * sceneAlpha);
      break;
    }

    case "place_mushaf_on_rahle_scene": {
      const approachP = smoothstep(clamp01(p / 0.34));
      const setP = smoothstep(clamp01((p - 0.32) / 0.34));
      const glowP = smoothstep(clamp01((p - 0.56) / 0.38));
      const actorX = lerp(cx - 150, cx - 54, approachP);
      const rahleX = cx + 52;
      const rahleY = groundY - 82;

      const walkRig = buildWalkPoseRig(localT * 1.65, { speed: 1 });
      const setPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 16,
        torsoLean: 0.28,
        headTilt: 0.24,
        lShoulder: 0.72,
        lElbow: 0.50,
        rShoulder: 0.84,
        rElbow: 0.44,
      };
      const calmPose: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
      };
      const baseRig =
        p < 0.34
          ? blendPoseRig(walkRig, setPose, smoothstep(clamp01((p - 0.16) / 0.18)))
          : p < 0.66
            ? setPose
            : blendPoseRig(setPose, calmPose, smoothstep(clamp01((p - 0.66) / 0.28)));

      // Carved cedar X-frame rahle
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#C99A4E";
      ctx.lineWidth = 4.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rahleX - 28, groundY - 2);
      ctx.lineTo(rahleX + 24, rahleY - 6);
      ctx.moveTo(rahleX + 28, groundY - 2);
      ctx.lineTo(rahleX - 24, rahleY - 6);
      ctx.stroke();

      // Luminous Mushaf gliding onto rahle & opening
      const mx = lerp(actorX + 46, rahleX, setP);
      const my = lerp(groundY - 126, rahleY - 8, setP);
      const spread = 16 + glowP * 24;
      ctx.fillStyle = "#FEF9DF";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(mx - spread, my - 12);
      ctx.quadraticCurveTo(mx, my - 2, mx + spread, my - 12);
      ctx.lineTo(mx + spread, my + 5);
      ctx.quadraticCurveTo(mx, my + 12, mx - spread, my + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: baseRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      if (glowP > 0.02) {
        drawVolumetricRay(ctx, rahleX, rahleY - 240, rahleX, groundY, 36 + glowP * 32, 118 + glowP * 68, pal, 0.28 * glowP * sceneAlpha);
      }
      drawSoftGlow(ctx, rahleX, rahleY - 16, 52 + glowP * 96, pal, (0.18 + glowP * 0.62) * sceneAlpha);
      drawFloorRipples(ctx, rahleX, groundY, 220 * glowP, 3, localT, pal, 0.48 * glowP * sceneAlpha);
      break;
    }

    case "pass_lantern_to_brother": {
      const approachP = smoothstep(clamp01(p / 0.40));
      const handoffP = smoothstep(clamp01((p - 0.38) / 0.26));
      const liftP = smoothstep(clamp01((p - 0.62) / 0.32));
      const leftX = lerp(cx - 164, cx - 64, approachP);
      const rightX = cx + 70;

      const walkRig = buildWalkPoseRig(localT * 1.65, { speed: 1 });
      const giveRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 4,
        torsoLean: 0.14,
        rShoulder: 1.02,
        rElbow: 0.38,
      };
      const giverCalm: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
      };
      const giverRig =
        p < 0.40
          ? blendPoseRig(walkRig, giveRig, smoothstep(clamp01((p - 0.22) / 0.18)))
          : p < 0.66
            ? giveRig
            : blendPoseRig(giveRig, giverCalm, smoothstep(clamp01((p - 0.66) / 0.28)));

      const recvAccept: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 4,
        torsoLean: 0.12,
        rShoulder: 0.96,
        rElbow: 0.42,
      };
      const recvLift: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: -0.04,
        headTilt: -0.14,
        rShoulder: 1.24,
        rElbow: 0.48,
      };
      const receiverRig =
        p < 0.38
          ? POSE_STAND_IDLE
          : p < 0.62
            ? blendPoseRig(POSE_STAND_IDLE, recvAccept, smoothstep(clamp01((p - 0.38) / 0.24)))
            : blendPoseRig(recvAccept, recvLift, liftP);

      drawArticulatedKinematicsPerson(ctx, {
        x: leftX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig: giverRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: rightX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receiverRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const lx = lerp(leftX + 54, rightX - 46, handoffP);
      const ly = groundY - lerp(128, 174, liftP) - Math.sin(handoffP * Math.PI) * 14;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx - 13, ly);
      ctx.quadraticCurveTo(lx, ly - 15, lx + 13, ly);
      ctx.lineTo(lx + 9, ly + 24);
      ctx.quadraticCurveTo(lx, ly + 31, lx - 9, ly + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(lx, ly + 12, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawSoftGlow(ctx, lx, ly + 12, 58 + liftP * 98, pal, (0.28 + liftP * 0.54) * sceneAlpha);
      drawFloorRipples(ctx, (leftX + rightX) * 0.5, groundY, 240 * (0.4 + liftP * 0.6), 3, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "symbolic_rahle_mushaf_bloom": {
      const openP = smoothstep(clamp01(p / 0.62));
      const ry = groundY - 96;

      for (let r = -1; r <= 1; r++) {
        drawVolumetricRay(
          ctx,
          cx + r * 36,
          ry - 310,
          cx + r * 145,
          groundY + 10,
          40 + openP * 38,
          115 + openP * 92,
          pal,
          (0.10 + openP * 0.25) * (r === 0 ? 1.2 : 0.78) * sceneAlpha,
        );
      }

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Ornate inlaid cedar X-rahle stand
      ctx.strokeStyle = "#D4A146";
      ctx.lineWidth = 6.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 46, groundY - 2);
      ctx.lineTo(cx + 38, ry - 14);
      ctx.moveTo(cx + 46, groundY - 2);
      ctx.lineTo(cx - 38, ry - 14);
      ctx.stroke();

      // Unfolding illuminated Mushaf
      const spread = 24 + openP * 54;
      ctx.fillStyle = "#065F46";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - spread, ry - 20);
      ctx.lineTo(cx, ry + 4);
      ctx.lineTo(cx + spread, ry - 20);
      ctx.lineTo(cx + spread, ry - 4);
      ctx.lineTo(cx, ry + 18);
      ctx.lineTo(cx - spread, ry - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFDF4";
      ctx.beginPath();
      ctx.moveTo(cx - spread * 0.90, ry - 24);
      ctx.quadraticCurveTo(cx - spread * 0.45, ry - 26 * openP - 14, cx, ry);
      ctx.quadraticCurveTo(cx + spread * 0.45, ry - 26 * openP - 14, cx + spread * 0.90, ry - 24);
      ctx.lineTo(cx, ry + 6);
      ctx.closePath();
      ctx.fill();

      // Ascending golden knowledge motes
      for (let i = 0; i < 8; i++) {
        const u = (((localT * 0.36 + i * 0.125) % 1) + 1) % 1;
        const env = Math.sin(u * Math.PI);
        const px = cx + Math.sin(localT * 0.9 + i * 1.7) * 124;
        const py = ry - 16 - u * 270;
        ctx.fillStyle = `rgba(255, 248, 212, ${(0.76 * env * env * openP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      drawSoftGlow(ctx, cx, ry - 22, 68 + openP * 92, pal, (0.24 + openP * 0.58) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 260 * openP, 4, localT, pal, 0.52 * openP * sceneAlpha);
      break;
    }

    case "symbolic_well_bucket_rising": {
      const liftP = smoothstep(clamp01(p / 0.72));
      const wellY = groundY - 76;
      const bucketY = lerp(wellY + 18, wellY - 96, liftP);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Timber windlass posts & crossbar
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 88, groundY - 2);
      ctx.lineTo(cx - 88, wellY - 148);
      ctx.moveTo(cx + 88, groundY - 2);
      ctx.lineTo(cx + 88, wellY - 148);
      ctx.moveTo(cx - 98, wellY - 134);
      ctx.lineTo(cx + 98, wellY - 134);
      ctx.stroke();

      // Rope & rising brass bucket brimming with living water
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, wellY - 134);
      ctx.lineTo(cx, bucketY - 18);
      ctx.stroke();

      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 26, bucketY - 14);
      ctx.lineTo(cx + 26, bucketY - 14);
      ctx.lineTo(cx + 20, bucketY + 24);
      ctx.lineTo(cx - 20, bucketY + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#BAE6FD";
      ctx.beginPath();
      ctx.ellipse(cx, bucketY - 12, 22, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carved stone well curb in front
      const stoneG = ctx.createLinearGradient(cx - 84, wellY, cx + 84, groundY);
      stoneG.addColorStop(0, "#334155");
      stoneG.addColorStop(1, "#0F172A");
      ctx.fillStyle = stoneG;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      drawRoundedRect(ctx, cx - 84, wellY, 168, 76, 8);
      ctx.fill();
      ctx.stroke();

      // Sparkling falling droplets from rising bucket
      for (let i = 0; i < 6; i++) {
        const u = (((localT * 1.3 + i * 0.167) % 1) + 1) % 1;
        const env = Math.sin(u * Math.PI);
        const dx = cx + (i - 2.5) * 14;
        const dy = bucketY + 24 + u * Math.max(24, wellY - bucketY);
        ctx.fillStyle = `rgba(186, 242, 255, ${(0.82 * env * liftP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      drawSoftGlow(ctx, cx, bucketY - 8, 56 + liftP * 86, pal, (0.20 + liftP * 0.56) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 265 * liftP, 4, localT, pal, 0.56 * liftP * sceneAlpha);
      break;
    }

    case "offer_hospitality_rosewater": {
      const bowP = smoothstep(clamp01((p - 0.04) / 0.24));
      const pourP = smoothstep(clamp01((p - 0.24) / 0.44));
      const riseP = smoothstep(clamp01((p - 0.72) / 0.24));
      const pourPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.20,
        headTilt: 0.18,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.90,
        rElbow: 0.42,
      };
      const calmPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
        lShoulder: 0.40,
        lElbow: 0.70,
        rShoulder: 0.56,
        rElbow: 0.60,
      };
      const rig = blendPoseRig(blendPoseRig(POSE_STAND_IDLE, pourPose, bowP), calmPose, riseP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 54 + bowP * 14,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const fx = cx + 24;
      const fy = groundY - 142;
      drawSoftGlow(ctx, fx + 18, fy + 24, 52 + pourP * 86, pal, (0.32 + 0.46 * pourP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Silver rosewater qumqum flask
      ctx.fillStyle = "#DCE4F0";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 16, 20, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Shimmering rosewater droplets arcing downward
      for (let i = 0; i < 7; i++) {
        const dp = (((localT * 1.9 + i * 0.143) % 1) + 1) % 1;
        const ds = Math.sin(dp * Math.PI);
        const dx = fx + 16 + dp * 38;
        const dy = fy + 4 + dp * 110;
        ctx.fillStyle = `rgba(255, 224, 234, ${(ds * ds * pourP * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, fx + 44, groundY, 220 * (0.2 + 0.8 * pourP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }

    case "hoist_crescent_beacon_staff": {
      const braceP = smoothstep(clamp01((p - 0.04) / 0.22));
      const hoistP = smoothstep(clamp01((p - 0.24) / 0.48));
      const bracePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.14,
        headTilt: 0.06,
        lShoulder: 0.48,
        lElbow: 0.60,
        rShoulder: 0.72,
        rElbow: 0.46,
      };
      const hoistPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.06,
        headTilt: -0.20,
        lShoulder: 0.76,
        lElbow: 0.48,
        rShoulder: 1.12,
        rElbow: 0.28,
      };
      const rig = blendPoseRig(blendPoseRig(POSE_STAND_IDLE, bracePose, braceP), hoistPose, hoistP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 36,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const sx = cx + 28;
      const topY = lerp(groundY - 210, groundY - 285, hoistP);
      drawVolumetricRay(ctx, sx, topY + 12, sx, groundY + 18, 34, 185, pal, (0.18 + 0.34 * hoistP) * sceneAlpha);
      drawSoftGlow(ctx, sx, topY + 12, 68 + hoistP * 115, pal, (0.42 + 0.48 * hoistP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#E5B44A";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, groundY);
      ctx.lineTo(sx, topY);
      ctx.stroke();

      ctx.fillStyle = "#F5C76B";
      ctx.strokeStyle = "#FFF8DE";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(sx - 16, topY, 32, 38, 6);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(sx, topY - 14, 13, Math.PI * 0.22, Math.PI * 1.74);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, sx, groundY, 270 * (0.2 + 0.8 * hoistP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "symbolic_astrolabe_celestial_rings": {
      // 100% pure inanimate concentric brass astrolabe rings orbiting smoothly around golden zenith star (0 humans)
      const awakenP = smoothstep(clamp01((p - 0.06) / 0.44));
      const bloomP = smoothstep(clamp01((p - 0.28) / 0.56));
      const cy = groundY - 220;

      drawSoftGlow(ctx, cx, cy, 96 + bloomP * 155, pal, (0.40 + 0.46 * bloomP) * sceneAlpha);
      drawVolumetricRay(ctx, cx, cy - 170, cx, groundY + 18, 44, 240, pal, (0.16 + 0.28 * bloomP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      for (let k = 0; k < 3; k++) {
        const rad = 58 + k * 42;
        const rot = localT * (0.48 - k * 0.12) * (k % 2 === 0 ? 1 : -1) + awakenP * 0.6;
        ctx.strokeStyle = k === 0 ? "#FFF4CC" : "#E5B44A";
        ctx.lineWidth = 5.5 - k * 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, rot, rot + Math.PI * 1.62);
        ctx.stroke();
      }
      // Central 8-point brass zenith star
      ctx.fillStyle = "#FFF7D6";
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + localT * 0.28;
        const r = i % 2 === 0 ? 22 + 6 * bloomP : 9;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Orbiting celestial starlight motes
      for (let i = 0; i < 8; i++) {
        const mp = (((localT * 0.9 + i * 0.125) % 1) + 1) % 1;
        const ms = Math.sin(mp * Math.PI);
        const ang = localT * 0.65 + (i * Math.PI) / 4;
        const mr = 78 + (i % 3) * 34;
        ctx.fillStyle = `rgba(255, 246, 206, ${(ms * ms * bloomP * 0.90).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * mr, cy + Math.sin(ang) * mr, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 290 * (0.22 + 0.78 * bloomP), 4, localT, pal, 0.58 * sceneAlpha);
      break;
    }

    case "symbolic_mihrab_niche_qandil": {
      // 100% pure inanimate carved limestone mihrab niche with swinging pierced brass qandil lamp (0 humans)
      const glowP = smoothstep(clamp01((p - 0.08) / 0.44));
      const beamP = smoothstep(clamp01((p - 0.26) / 0.58));
      const archTopY = groundY - 330;
      const sway = Math.sin(localT * 1.65) * 14;
      const lampX = cx + sway;
      const lampY = archTopY + 132;

      drawSoftGlow(ctx, lampX, lampY, 82 + beamP * 145, pal, (0.38 + 0.48 * glowP) * sceneAlpha);
      drawVolumetricRay(ctx, lampX, lampY, cx, groundY + 18, 38, 250, pal, (0.18 + 0.30 * beamP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved limestone pointed mihrab arch frame
      ctx.strokeStyle = "#E5B44A";
      ctx.fillStyle = "rgba(30, 44, 62, 0.52)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 118, groundY);
      ctx.lineTo(cx - 118, archTopY + 112);
      ctx.quadraticCurveTo(cx - 118, archTopY + 26, cx, archTopY);
      ctx.quadraticCurveTo(cx + 118, archTopY + 26, cx + 118, archTopY + 112);
      ctx.lineTo(cx + 118, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Suspension chain & brass qandil lamp
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, archTopY + 12);
      ctx.lineTo(lampX, lampY - 22);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 240, 172, ${(0.55 + 0.45 * glowP).toFixed(3)})`;
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(lampX - 18, lampY - 22, 36, 46, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 300 * (0.2 + 0.8 * beamP), 5, localT, pal, 0.62 * sceneAlpha);
      break;
    }

    case "unroll_saff_prayer_runner": {
      const crouchP = smoothstep(clamp01(p / 0.28));
      const rollP = smoothstep(clamp01((p - 0.24) / 0.48));
      const riseP = smoothstep(clamp01((p - 0.72) / 0.28));
      const actorX = cx - 96;

      const crouchRig: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 44,
        torsoLean: 0.34,
        headTilt: 0.26,
        lShoulder: 0.68,
        lElbow: 0.38,
        rShoulder: 0.94,
        rElbow: 0.30,
      };
      const standCalm: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
      };
      const rig =
        p < 0.28
          ? blendPoseRig(POSE_STAND_IDLE, crouchRig, crouchP)
          : p < 0.72
            ? crouchRig
            : blendPoseRig(crouchRig, standCalm, riseP);

      const startX = actorX + 36;
      const runnerW = lerp(28, 224, rollP);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Emerald embroidered masjid saff runner unrolling smoothly across marble floor
      ctx.fillStyle = "#065F46";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, startX, groundY - 14, runnerW, 14, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.accent;
      ctx.fillRect(startX + 4, groundY - 9, Math.max(0, runnerW - 8), 3.2);

      // Shrinking rolled carpet cylinder at leading edge
      const rollR = lerp(16, 6, rollP);
      ctx.fillStyle = "#047857";
      ctx.beginPath();
      ctx.arc(startX + runnerW, groundY - rollR, rollR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      drawSoftGlow(ctx, startX + runnerW * 0.5, groundY - 18, 64 + rollP * 92, pal, (0.16 + rollP * 0.48) * sceneAlpha);
      drawFloorRipples(ctx, startX + runnerW * 0.5, groundY, 240 * rollP, 3, localT, pal, 0.42 * rollP * sceneAlpha);
      break;
    }

    case "pour_hospitality_rosewater_bowl": {
      const liftP = smoothstep(clamp01(p / 0.26));
      const pourP = smoothstep(clamp01((p - 0.24) / 0.48));
      const settleP = smoothstep(clamp01((p - 0.74) / 0.26));
      const actorX = cx - 72;
      const bowlX = cx + 46;

      const pourRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.22,
        headTilt: 0.22,
        lShoulder: 0.36,
        lElbow: 0.58,
        rShoulder: 1.02,
        rElbow: 0.40,
      };
      const rig =
        p < 0.26
          ? blendPoseRig(POSE_STAND_IDLE, pourRig, liftP)
          : p < 0.74
            ? pourRig
            : blendPoseRig(pourRig, POSE_HEART_HANDS, settleP);

      const sk = computeSkeleton(actorX, groundY, 1.04, 1, rig);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved marble courtyard hospitality bowl
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bowlX - 42, groundY - 46);
      ctx.lineTo(bowlX + 42, groundY - 46);
      ctx.lineTo(bowlX + 30, groundY - 2);
      ctx.lineTo(bowlX - 30, groundY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Copper ewer in actor's hand & shimmering rosewater arc
      const ex = sk.rHand.x + 10;
      const ey = sk.rHand.y;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 14, 18, 0.46 * pourP, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (pourP > 0.04) {
        ctx.strokeStyle = `rgba(255, 232, 236, ${(0.82 * pourP * (1 - settleP * 0.5)).toFixed(3)})`;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(ex + 14, ey - 4);
        ctx.quadraticCurveTo((ex + bowlX) * 0.5 + 12, (ey + groundY - 46) * 0.5, bowlX, groundY - 44);
        ctx.stroke();
      }
      ctx.restore();

      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      drawSoftGlow(ctx, bowlX, groundY - 44, 58 + pourP * 88, pal, (0.18 + pourP * 0.54) * sceneAlpha);
      drawFloorRipples(ctx, bowlX, groundY, 248 * pourP, 4, localT, pal, 0.48 * pourP * sceneAlpha);
      break;
    }

    case "symbolic_mihrab_celestial_astrolabe": {
      const spinP = smoothstep(clamp01(p));
      const ay = groundY - 220;
      const outerR = 112;

      for (let r = -1; r <= 1; r++) {
        drawVolumetricRay(
          ctx,
          cx + r * 44,
          ay - 220,
          cx + r * 140,
          groundY + 12,
          36 + spinP * 32,
          112 + spinP * 76,
          pal,
          (0.10 + spinP * 0.22) * (r === 0 ? 1.2 : 0.78) * sceneAlpha,
        );
      }

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Suspension chain from mihrab crown
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, ay - 220);
      ctx.lineTo(cx, ay - outerR);
      ctx.stroke();

      // Engraved outer brass mater ring
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.arc(cx, ay, outerR, 0, Math.PI * 2);
      ctx.stroke();

      // Counter-rotating celestial meridian rete rings
      ctx.save();
      ctx.translate(cx, ay);
      ctx.rotate(spinP * Math.PI * 0.75 + localT * 0.22);
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(0, 0, outerR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * outerR * 0.26, Math.sin(a) * outerR * 0.26);
        ctx.lineTo(Math.cos(a) * outerR * 0.94, Math.sin(a) * outerR * 0.94);
        ctx.stroke();
      }
      ctx.restore();

      // Inner rotating alidade pointer
      ctx.save();
      ctx.translate(cx, ay);
      ctx.rotate(-spinP * Math.PI * 0.55);
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-outerR * 0.84, 0);
      ctx.lineTo(outerR * 0.84, 0);
      ctx.stroke();
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      drawSoftGlow(ctx, cx, ay, 72 + spinP * 98, pal, (0.24 + spinP * 0.54) * sceneAlpha);
      drawFloorRipples(ctx, cx, groundY, 260 * spinP, 4, localT, pal, 0.50 * spinP * sceneAlpha);
      break;
    }

    case "symbolic_saff_lantern_arcade": {
      const waveP = smoothstep(clamp01(p));
      const archXs = [cx - 210, cx - 105, cx, cx + 105, cx + 210];
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      for (let i = 0; i < archXs.length; i++) {
        const ax = archXs[i];
        const distFromCenter = Math.abs(i - 2);
        const archH = 265 - distFromCenter * 22;
        const archW = 46 - distFromCenter * 3;
        const lit = smoothstep(clamp01((waveP - i * 0.14) / 0.34));

        // Pointed stone colonnade arch
        ctx.strokeStyle = "#64748B";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ax - archW, groundY);
        ctx.lineTo(ax - archW, groundY - archH * 0.65);
        ctx.quadraticCurveTo(ax - archW * 0.4, groundY - archH, ax, groundY - archH - 14);
        ctx.quadraticCurveTo(ax + archW * 0.4, groundY - archH, ax + archW, groundY - archH * 0.65);
        ctx.lineTo(ax + archW, groundY);
        ctx.stroke();

        // Hanging brass qandil igniting sequentially along the arcade
        const swing = Math.sin(localT * 2.1 + i * 0.9) * 5;
        const lx = ax + swing;
        const ly = groundY - archH + 54;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(ax, groundY - archH - 10);
        ctx.lineTo(lx, ly - 10);
        ctx.stroke();

        ctx.fillStyle = lit > 0.1 ? "#FEF08A" : "#475569";
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 9, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (lit > 0.03) {
          drawSoftGlow(ctx, lx, ly, 36 + lit * 54, pal, lit * 0.56 * sceneAlpha);
        }
      }
      ctx.restore();

      drawFloorRipples(ctx, cx, groundY, 290 * waveP, 4, localT, pal, 0.52 * waveP * sceneAlpha);
      break;
    }
    case "tend_jasmine_courtyard_ewer": {
      const leanP = smoothstep(clamp01((p - 0.06) / 0.24));
      const pourEnv = Math.sin(clamp01((p - 0.24) / 0.46) * Math.PI);
      const bloomP = smoothstep(clamp01((p - 0.42) / 0.46));
      const riseP = smoothstep(clamp01((p - 0.74) / 0.22));
      const lowAmt = leanP * (1 - riseP * 0.80);
      const pourPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 16,
        torsoLean: 0.24,
        headTilt: 0.24,
        lHip: 0.14,
        lKnee: 0.30,
        rHip: 0.22,
        rKnee: 0.36,
        lShoulder: 0.36,
        lElbow: 0.60,
        rShoulder: 0.82,
        rElbow: 0.34,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, pourPose, lowAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 72 + leanP * 14,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const px = cx + 76;
      const py = groundY;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved courtyard planter
      ctx.fillStyle = "#CBBFA8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(px - 56, py - 64, 112, 64, 8);
      ctx.fill();
      ctx.stroke();

      // Unfolding jasmine blossoms & emerald foliage
      drawSoftGlow(ctx, px, py - 88, 56 + bloomP * 92, pal, (0.24 + 0.48 * bloomP) * sceneAlpha);
      for (let i = -2; i <= 2; i++) {
        const bx = px + i * 20;
        const by = py - 74 - (2 - Math.abs(i)) * 12;
        ctx.fillStyle = "#1E7F56";
        ctx.beginPath();
        ctx.ellipse(bx, by, 18, 9, i * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 252, 236, ${(0.55 + bloomP * 0.44).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by - 10, 4.5 + bloomP * 6.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sculpted hammered copper watering ewer held at actor's outstretched hand
      const ewerX = cx - 22;
      const ewerY = groundY - 176;
      ctx.save();
      ctx.translate(ewerX, ewerY);
      ctx.rotate(0.28 + pourEnv * 0.36);
      ctx.fillStyle = "#C67A3C";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 6, 15, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#E5A85C";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(10, 2);
      ctx.quadraticCurveTo(24, -6, 32, -16);
      ctx.stroke();
      ctx.restore();

      // Pouring crystal water droplets
      if (pourEnv > 0.04) {
        for (let di = 0; di < 7; di++) {
          const dp = (((localT * 2.1 + di * 0.143) % 1) + 1) % 1;
          const dSin = Math.sin(dp * Math.PI);
          const dx = lerp(cx + 4, px + (di - 3) * 7, dp);
          const dy = lerp(groundY - 174, py - 78, dp * dp);
          ctx.fillStyle = `rgba(196, 250, 255, ${(dSin * dSin * pourEnv * 0.90).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }

    case "balance_honest_mizan_beam": {
      const liftP = smoothstep(clamp01((p - 0.05) / 0.24));
      const settleP = smoothstep(clamp01((p - 0.28) / 0.56));
      const tiltRad = Math.sin(p * Math.PI * 3.0) * 0.24 * (1 - settleP);
      const holdPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.04,
        headTilt: 0.06,
        lShoulder: 0.84,
        lElbow: 0.42,
        rShoulder: 0.52,
        rElbow: 0.64,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, holdPose, liftP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 64,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const mx = cx + 48;
      const my = groundY - 216;
      const halfW = 66;
      const dx = Math.cos(tiltRad) * halfW;
      const dy = Math.sin(tiltRad) * halfW;
      drawSoftGlow(ctx, mx, my + 20, 68 + settleP * 110, pal, (0.28 + 0.56 * settleP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(mx, my - 26);
      ctx.lineTo(mx, my + 10);
      ctx.moveTo(mx - dx, my + 6 - dy);
      ctx.lineTo(mx + dx, my + 6 + dy);
      ctx.stroke();

      for (const side of [-1, 1]) {
        const bx = mx + side * dx;
        const by = my + 6 + side * dy;
        ctx.strokeStyle = "#E5B95C";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - 18, by + 48);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 18, by + 48);
        ctx.stroke();
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(bx, by + 48, 20, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case "symbolic_astrolabe_celestial_align": {
      const alignP = smoothstep(clamp01((p - 0.08) / 0.72));
      const ay = groundY - 220;
      const outerR = 112;
      const reteRot = lerp(-0.9, 0.0, alignP) + Math.sin(localT * 0.9) * 0.04;
      const alidadeRot = lerp(0.75, 0.0, alignP) - Math.sin(localT * 0.7) * 0.03;

      drawSoftGlow(ctx, cx, ay, 110 + alignP * 140, pal, (0.36 + 0.52 * alignP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Outer brass mater disc
      ctx.fillStyle = "rgba(14, 24, 42, 0.88)";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(cx, ay, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating celestial rete ring
      ctx.save();
      ctx.translate(cx, ay);
      ctx.rotate(reteRot);
      ctx.strokeStyle = "#FFE89E";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(0, -16, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Counter-rotating sighting alidade bar
      ctx.save();
      ctx.translate(cx, ay);
      ctx.rotate(alidadeRot);
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-98, 0);
      ctx.lineTo(98, 0);
      ctx.moveTo(0, -98);
      ctx.lineTo(0, 98);
      ctx.stroke();
      ctx.restore();

      // Radial golden guidance sparkles
      for (let i = 0; i < 8; i++) {
        const sp = (((localT * 1.05 + i * 0.125) % 1) + 1) % 1;
        const sSin = Math.sin(sp * Math.PI);
        const ang = i * (Math.PI / 4) + localT * 0.18;
        const dist = outerR + 22 + sp * 78;
        ctx.fillStyle = `rgba(255, 249, 214, ${(sSin * sSin * alignP * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * dist, ay + Math.sin(ang) * dist, 3.2 + (1 - sp) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 260 * (0.3 + 0.7 * alignP), 4, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "symbolic_olive_sapling_barakah": {
      const growP = smoothstep(clamp01((p - 0.08) / 0.76));
      const sway = Math.sin(localT * 1.65) * 0.055 * growP;
      const stemH = 54 + growP * 186;

      drawSoftGlow(ctx, cx, groundY - 120 - growP * 54, 96 + growP * 145, pal, (0.30 + 0.54 * growP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Terraced limestone plinth
      ctx.fillStyle = "#C6BDA8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 104, groundY - 46, 208, 46, 8);
      ctx.fill();
      ctx.stroke();

      // Flexible growing sapling trunk & unfolding emerald-gold leaves
      ctx.save();
      ctx.translate(cx, groundY - 46);
      ctx.rotate(sway);
      ctx.strokeStyle = "#8C5E35";
      ctx.lineWidth = 7.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(10, -stemH * 0.52, 0, -stemH);
      ctx.stroke();

      const tiers = [
        { h: 0.42, span: 44, size: 22 },
        { h: 0.68, span: 56, size: 26 },
        { h: 0.92, span: 40, size: 24 },
      ];
      for (const tier of tiers) {
        const lScale = 0.35 + 0.65 * growP;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * tier.span * 0.42 * lScale, -stemH * tier.h);
          ctx.rotate(side * 0.42);
          const lg = ctx.createLinearGradient(-tier.size, 0, tier.size, 0);
          lg.addColorStop(0, "#10B981");
          lg.addColorStop(0.65, "#34D399");
          lg.addColorStop(1, "#F5C76B");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.ellipse(side * tier.size * 0.45 * lScale, 0, tier.size * lScale, tier.size * 0.42 * lScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.25 + 0.75 * growP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "spread_courtyard_saff_runner": {
      const crouchP = smoothstep(clamp01((p - 0.04) / 0.24));
      const unrollP = smoothstep(clamp01((p - 0.22) / 0.48));
      const riseP = smoothstep(clamp01((p - 0.72) / 0.24));
      const kneelPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 46,
        torsoLean: 0.34,
        headTilt: 0.20,
        lHip: 0.86,
        lKnee: 1.72,
        rHip: 0.96,
        rKnee: 1.78,
        lShoulder: 0.60,
        lElbow: 0.46,
        rShoulder: 0.86,
        rElbow: 0.34,
      };
      const calmPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        lShoulder: 0.34,
        lElbow: 0.74,
        rShoulder: 0.42,
        rElbow: 0.72,
      };
      const rig = blendPoseRig(blendPoseRig(POSE_STAND_IDLE, kneelPose, crouchP), calmPose, riseP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 78 + crouchP * 14,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const matStartX = cx - 26;
      const matLen = 46 + unrollP * 224;
      drawSoftGlow(ctx, matStartX + matLen * 0.55, groundY - 12, 62 + unrollP * 92, pal, (0.28 + 0.42 * unrollP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#146C55";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(matStartX, groundY + 4);
      ctx.lineTo(matStartX + matLen, groundY + 4);
      ctx.lineTo(matStartX + matLen - 14, groundY - 22);
      ctx.lineTo(matStartX - 8, groundY - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const rollR = 16 - 9 * unrollP;
      if (rollR > 3) {
        ctx.fillStyle = "#1C8C6E";
        ctx.beginPath();
        ctx.ellipse(matStartX + matLen, groundY - rollR, rollR * 0.8, rollR, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, matStartX + matLen * 0.5, groundY, 260 * (0.2 + 0.8 * unrollP), 4, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "hoist_courtyard_cistern_bucket": {
      const braceP = smoothstep(clamp01((p - 0.04) / 0.22));
      const hoistP = smoothstep(clamp01((p - 0.22) / 0.56));
      const haulWave = Math.sin(clamp01((p - 0.20) / 0.58) * Math.PI * 3.0) * Math.sin(clamp01((p - 0.20) / 0.58) * Math.PI);
      const haulPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.16 - haulWave * 0.05,
        headTilt: 0.10,
        lShoulder: 0.62 - haulWave * 0.24,
        lElbow: 0.56,
        rShoulder: 0.86 + haulWave * 0.26,
        rElbow: 0.44,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, haulPose, braceP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 72,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const wx = cx + 64;
      const wheelY = groundY - 224;
      const bucketY = lerp(groundY - 78, groundY - 142, hoistP);
      drawSoftGlow(ctx, wx, bucketY, 54 + hoistP * 84, pal, (0.30 + 0.44 * hoistP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#5B6472";
      ctx.strokeStyle = "#E5B44A";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(wx - 48, groundY - 80, 96, 80, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#A97542";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(wx - 36, groundY - 80);
      ctx.lineTo(wx - 36, wheelY);
      ctx.lineTo(wx + 36, wheelY);
      ctx.lineTo(wx + 36, groundY - 80);
      ctx.stroke();

      ctx.strokeStyle = "#F5D992";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 12, groundY - 146);
      ctx.lineTo(wx, wheelY);
      ctx.lineTo(wx, bucketY - 18);
      ctx.stroke();

      ctx.fillStyle = "#C97A42";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(wx - 18, bucketY - 18, 36, 32, 6);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const dp = (((localT * 1.7 + i * 0.167) % 1) + 1) % 1;
        const ds = Math.sin(dp * Math.PI);
        ctx.fillStyle = `rgba(176, 238, 255, ${(ds * ds * (0.3 + 0.7 * hoistP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(wx + (i - 2.5) * 10, bucketY + 18 + dp * 52, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, wx, groundY, 240 * (0.2 + 0.8 * hoistP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }

    case "symbolic_arch_saff_lantern_row": {
      // 100% pure inanimate mosque arch lantern row igniting sequentially over emerald-gold saff carpet (0 humans)
      const glowP = smoothstep(clamp01((p - 0.06) / 0.52));
      const bloomP = smoothstep(clamp01((p - 0.30) / 0.56));
      const archTopY = groundY - 310;

      drawSoftGlow(ctx, cx, groundY - 150, 96 + bloomP * 145, pal, (0.36 + 0.44 * glowP) * sceneAlpha);
      drawVolumetricRay(ctx, cx, archTopY + 30, cx, groundY + 16, 48, 280, pal, (0.16 + 0.28 * bloomP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Emerald saff carpet base
      ctx.fillStyle = "#146C55";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 210, groundY + 4);
      ctx.lineTo(cx + 210, groundY + 4);
      ctx.lineTo(cx + 168, groundY - 36);
      ctx.lineTo(cx - 168, groundY - 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Three sequentially igniting brass mosque lanterns suspended along arch beam
      const xs = [cx - 120, cx, cx + 120];
      for (let i = 0; i < xs.length; i++) {
        const lx = xs[i];
        const lLit = smoothstep(clamp01((p - 0.12 - i * 0.16) / 0.28));
        const sway = Math.sin(localT * 1.7 + i * 1.1) * 7;
        const ly = archTopY + 108 + (i === 1 ? -14 : 8);

        ctx.strokeStyle = "#E5B44A";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(lx, archTopY);
        ctx.lineTo(lx + sway, ly - 18);
        ctx.stroke();

        if (lLit > 0.02) {
          drawSoftGlow(ctx, lx + sway, ly, 36 + lLit * 64, pal, 0.56 * lLit * sceneAlpha);
        }

        ctx.fillStyle = `rgba(255, 240, 174, ${(0.35 + 0.65 * lLit).toFixed(3)})`;
        ctx.strokeStyle = "#FFF8DE";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(lx + sway - 14, ly - 18, 28, 38, 6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 310 * (0.2 + 0.8 * bloomP), 5, localT, pal, 0.60 * sceneAlpha);
      break;
    }

    case "symbolic_copper_ibrik_mercy_stream": {
      // 100% pure inanimate hammered copper ibrik pouring crystal turquoise-gold stream into marble ripples (0 humans)
      const tiltP = smoothstep(clamp01((p - 0.08) / 0.34));
      const flowP = smoothstep(clamp01((p - 0.22) / 0.54));
      const ix = cx - 44;
      const iy = groundY - 224;

      drawSoftGlow(ctx, cx + 12, groundY - 110, 74 + flowP * 124, pal, (0.34 + 0.44 * flowP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Tilting hammered copper ibrik
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(0.18 + tiltP * 0.52);
      ctx.fillStyle = "#C97A42";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, -10);
      ctx.lineTo(54, -26);
      ctx.stroke();
      ctx.restore();

      // Crystal pouring arc & shimmering droplets
      if (flowP > 0.02) {
        ctx.strokeStyle = `rgba(176, 240, 255, ${(0.82 * flowP).toFixed(3)})`;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ix + 38, iy + 8);
        ctx.quadraticCurveTo(cx + 34, iy + 90, cx + 22, groundY - 12);
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
          const dp = (((localT * 1.9 + i * 0.125) % 1) + 1) % 1;
          const ds = Math.sin(dp * Math.PI);
          const dx = lerp(ix + 38, cx + 22, dp) + Math.sin(dp * Math.PI) * 18;
          const dy = lerp(iy + 8, groundY - 12, dp);
          ctx.fillStyle = `rgba(220, 250, 255, ${(ds * ds * flowP * 0.90).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx + 22, groundY, 310 * (0.22 + 0.78 * flowP), 5, localT, pal, 0.66 * sceneAlpha);
      break;
    }

    case "polish_mihrab_brass_lamp": {
      const poiseP = smoothstep(clamp01((p - 0.04) / 0.24));
      const rubP = clamp01((p - 0.22) / 0.52);
      const rubEnv = Math.sin(rubP * Math.PI);
      const gleamP = smoothstep(clamp01((p - 0.34) / 0.54));
      const flicker = 0.90 + 0.10 * Math.sin(localT * 4.4);
      const polishPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08 - gleamP * 0.08,
        headTilt: 0.08 - gleamP * 0.16,
        lShoulder: 0.62,
        lElbow: 0.60,
        rShoulder: 0.88 + Math.sin(rubP * Math.PI * 4.0) * 0.14 * rubEnv,
        rElbow: 0.64 - Math.cos(rubP * Math.PI * 4.0) * 0.12 * rubEnv,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, polishPose, poiseP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 58,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const qx = cx + 44;
      const qy = groundY - 210 - gleamP * 14;
      drawSoftGlow(ctx, qx, qy, (72 + gleamP * 135) * flicker, pal, (0.30 + 0.58 * gleamP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Brass suspension rod
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(qx, qy - 165);
      ctx.lineTo(qx, qy - 26);
      ctx.stroke();

      // Pierced brass mihrab qandil bowl
      ctx.fillStyle = "#EAB348";
      ctx.strokeStyle = "#FFF8DC";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(qx - 30, qy - 16);
      ctx.quadraticCurveTo(qx - 36, qy + 24, qx, qy + 34);
      ctx.quadraticCurveTo(qx + 36, qy + 24, qx + 30, qy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Expanding specular golden gleam rays
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + localT * 0.25;
        const rIn = 34;
        const rOut = 48 + gleamP * 68;
        ctx.strokeStyle = `rgba(255, 248, 212, ${(0.18 + 0.55 * gleamP).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(qx + Math.cos(ang) * rIn, qy + Math.sin(ang) * rIn);
        ctx.lineTo(qx + Math.cos(ang) * rOut, qy + Math.sin(ang) * rOut);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "lower_courtyard_pool_lantern": {
      const kneelP = smoothstep(clamp01((p - 0.05) / 0.28));
      const floatP = smoothstep(clamp01((p - 0.34) / 0.44));
      const riseP = smoothstep(clamp01((p - 0.72) / 0.24));
      const lowAmt = kneelP * (1 - riseP * 0.80);
      const kneelPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 46,
        torsoLean: 0.30,
        headTilt: 0.28,
        lHip: 0.42,
        lKnee: 0.86,
        rHip: 0.52,
        rKnee: 0.94,
        lShoulder: 0.56,
        lElbow: 0.48,
        rShoulder: 0.78,
        rElbow: 0.42,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, kneelPose, lowAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 72,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const bx = cx + 62;
      const by = groundY;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Octagonal marble courtyard water basin
      ctx.fillStyle = "#D4CEBF";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(bx - 84, by - 40, 168, 40, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#226F82";
      ctx.beginPath();
      ctx.ellipse(bx, by - 40, 72, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Concentric glowing golden ripples across water surface
      for (let i = 0; i < 4; i++) {
        const rp = (((localT * 0.85 + i * 0.25) % 1) + 1) % 1;
        const rEnv = Math.sin(rp * Math.PI);
        ctx.strokeStyle = `rgba(255, 246, 206, ${(0.76 * rEnv * rEnv * floatP).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(bx, by - 40, 14 + rp * 54, 3.5 + rp * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const lx = lerp(cx - 10, bx, floatP);
      const ly = lerp(by - 120, by - 44 + Math.sin(localT * 2.4) * 2.5 * floatP, floatP);
      drawSoftGlow(ctx, lx, ly - 10, 56 + floatP * 92, pal, (0.34 + 0.54 * floatP) * sceneAlpha);

      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(lx, ly, 20, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.ellipse(lx, ly - 10, 5.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "symbolic_arch_dividers_blueprint": {
      const sweepP = smoothstep(clamp01((p - 0.08) / 0.72));
      const ay = groundY - 210;
      const archR = 172;
      const archOff = 62;
      const beta = Math.acos(archOff / archR);
      const baseY = ay + 106;
      const sweepAng = sweepP * beta;

      drawSoftGlow(ctx, cx, ay, 96 + sweepP * 155, pal, (0.30 + 0.56 * sweepP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Dark indigo-slate architectural drafting slab
      ctx.fillStyle = "rgba(12, 22, 38, 0.90)";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(cx - 165, ay - 150, 330, 290, 18);
      ctx.fill();
      ctx.stroke();

      // Subtle golden baseline & twin sweeping pointed-arch geometric curves
      ctx.strokeStyle = "rgba(255, 232, 158, 0.35)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx - 130, baseY);
      ctx.lineTo(cx + 130, baseY);
      ctx.stroke();

      ctx.strokeStyle = "#FFE89E";
      ctx.lineWidth = 4.8;
      ctx.lineCap = "round";
      if (sweepP > 0.02) {
        ctx.beginPath();
        ctx.arc(cx + archOff, baseY, archR, Math.PI, Math.PI + sweepAng, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx - archOff, baseY, archR, 0, -sweepAng, true);
        ctx.stroke();

        // Eight-fold inner star medallion materializing at arch center
        const starR = 34 * sweepP;
        ctx.strokeStyle = `rgba(255, 248, 214, ${(0.88 * sweepP).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        for (let rot = 0; rot < 2; rot++) {
          ctx.save();
          ctx.translate(cx, baseY - 72);
          ctx.rotate(rot * (Math.PI / 4) + localT * 0.14);
          ctx.strokeRect(-starR, -starR, starR * 2, starR * 2);
          ctx.restore();
        }
      }

      // Animated brass dividers anchored at arch center & tracing the right pointed-arch sweep
      const tipX = cx - archOff + Math.cos(-sweepAng) * archR;
      const tipY = baseY + Math.sin(-sweepAng) * archR;
      const hingeX = (cx - archOff + tipX) * 0.5;
      const hingeY = Math.min(baseY, tipY) - 62;
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(cx - archOff, baseY);
      ctx.lineTo(hingeX, hingeY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = "#FFF7D6";
      ctx.beginPath();
      ctx.arc(hingeX, hingeY, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.3 + 0.7 * sweepP), 4, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "symbolic_qibla_compass_meridian": {
      const lockP = smoothstep(clamp01((p - 0.10) / 0.72));
      const cy = groundY - 216;
      const r = 108;
      const needleAng = Math.sin(p * Math.PI * 3.5) * 0.95 * (1 - lockP) - Math.PI * 0.5;

      drawSoftGlow(ctx, cx, cy, 104 + lockP * 150, pal, (0.34 + 0.56 * lockP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Vertical golden Qibla meridian beam awakening at alignment
      if (lockP > 0.08) {
        const beamGrad = ctx.createLinearGradient(cx, cy - 260, cx, cy);
        beamGrad.addColorStop(0, "rgba(255, 248, 214, 0)");
        beamGrad.addColorStop(0.55, `rgba(255, 236, 168, ${(0.36 * lockP).toFixed(3)})`);
        beamGrad.addColorStop(1, `rgba(255, 250, 224, ${(0.64 * lockP).toFixed(3)})`);
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cx - 20 * lockP, cy - 260, 40 * lockP, 260);
      }

      // Ornate brass compass housing & degree ticks
      ctx.fillStyle = "rgba(12, 22, 40, 0.90)";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 236, 178, 0.65)";
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const inner = i % 4 === 0 ? r - 18 : r - 10;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
        ctx.stroke();
      }

      // Oscillating & settling golden Qibla needle
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(needleAng);
      ctx.fillStyle = "#FFF7CC";
      ctx.beginPath();
      ctx.moveTo(76, 0);
      ctx.lineTo(0, -11);
      ctx.lineTo(-56, 0);
      ctx.lineTo(0, 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#D49B35";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 265 * (0.28 + 0.72 * lockP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }
    case "carve_mihrab_cedar_panel": {
      const workP = smoothstep(clamp01((p - 0.06) / 0.26));
      const carveOsc = Math.sin(clamp01((p - 0.22) / 0.58) * Math.PI * 4.0) * Math.sin(clamp01((p - 0.22) / 0.58) * Math.PI);
      const glowP = smoothstep(clamp01((p - 0.18) / 0.68));
      const workPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.52,
        lElbow: 0.60,
        rShoulder: 0.80 + carveOsc * 0.14,
        rElbow: 0.50 - carveOsc * 0.12,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, workPose, workP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 72,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const px = cx + 68;
      const py = groundY;
      drawSoftGlow(ctx, px, py - 150, 72 + glowP * 115, pal, (0.24 + 0.52 * glowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#6B4226";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(px - 46, py - 216, 92, 134, 10);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8 + localT * 0.16;
        const rad = (i % 2 === 0 ? 32 : 17) * (0.45 + 0.55 * glowP);
        const sx = px + Math.cos(ang) * rad;
        const sy = py - 150 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "present_sadaqah_gift_parcel": {
      const kneelP = smoothstep(clamp01((p - 0.04) / 0.24));
      const liftP = smoothstep(clamp01((p - 0.50) / 0.36));
      const kneelPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 36,
        torsoLean: 0.28,
        headTilt: 0.26,
        lHip: 0.32,
        lKnee: 0.68,
        rHip: 0.42,
        rKnee: 0.76,
        lShoulder: 0.52,
        lElbow: 0.58,
        rShoulder: 0.64,
        rElbow: 0.52,
      };
      const presentPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.04,
        lShoulder: 0.76,
        lElbow: 0.52,
        rShoulder: 0.86,
        rElbow: 0.46,
      };
      const midRig = blendPoseRig(POSE_STAND_IDLE, kneelPose, kneelP);
      const rig = blendPoseRig(midRig, presentPose, liftP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 64,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const bx = lerp(cx + 42, cx + 62, liftP);
      const by = lerp(groundY - 34, groundY - 156, liftP);
      drawSoftGlow(ctx, bx, by, 68 + liftP * 116, pal, (0.28 + 0.56 * liftP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E8D7B6";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(bx - 34, by - 22, 68, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(bx, by - 22);
      ctx.lineTo(bx, by + 22);
      ctx.moveTo(bx - 34, by);
      ctx.lineTo(bx + 34, by);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "symbolic_shadirvan_water_barakah": {
      const flowP = smoothstep(clamp01((p - 0.06) / 0.72));
      const fy = groundY - 82;
      drawSoftGlow(ctx, cx, fy - 48, 96 + flowP * 140, pal, (0.30 + 0.50 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Octagonal Carrara marble basin
      ctx.fillStyle = "#DED8CA";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(cx - 118, fy, 236, 82, 12);
      ctx.fill();
      ctx.stroke();

      // Turquoise basin surface & brass central finial spout
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.ellipse(cx, fy + 4, 102, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.roundRect(cx - 10, fy - 62, 20, 66, 6);
      ctx.fill();

      // 4 symmetrical crystalline water arcs + glistening droplets
      for (const side of [-1, 1]) {
        for (const tier of [0.68, 1.0]) {
          const arcSpan = (48 + flowP * 44) * tier;
          const arcH = (42 + flowP * 48) * tier;
          ctx.strokeStyle = `rgba(214, 250, 255, ${(0.52 + 0.36 * flowP).toFixed(3)})`;
          ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.moveTo(cx, fy - 58);
          ctx.quadraticCurveTo(cx + side * arcSpan * 0.55, fy - 58 - arcH, cx + side * arcSpan, fy + 2);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 4; i++) {
        const u = (((localT * 0.88 + i * 0.25) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        ctx.strokeStyle = `rgba(232, 252, 255, ${(sU * sU * (0.45 + 0.45 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, fy + 4, 22 + u * 78, 5 + u * 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }

    case "symbolic_minaret_fajr_beacon": {
      const dawnP = smoothstep(clamp01((p - 0.06) / 0.76));
      const topY = groundY - 296;
      drawSoftGlow(ctx, cx, topY + 24, 108 + dawnP * 175, pal, (0.34 + 0.56 * dawnP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Expanding Fajr dawn light fan rays behind minaret
      for (let i = -2; i <= 2; i++) {
        const ang = -Math.PI / 2 + i * 0.34 + Math.sin(localT * 0.8 + i) * 0.03;
        const len = 120 + dawnP * 210;
        const grad = ctx.createLinearGradient(cx, topY + 18, cx + Math.cos(ang) * len, topY + 18 + Math.sin(ang) * len);
        grad.addColorStop(0, `rgba(255, 246, 204, ${(0.48 * dawnP).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 246, 204, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 18;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, topY + 18);
        ctx.lineTo(cx + Math.cos(ang) * len, topY + 18 + Math.sin(ang) * len);
        ctx.stroke();
      }
      // Sculpted limestone minaret shaft & balcony
      ctx.fillStyle = "#1B2A3E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(cx - 38, groundY - 210, 76, 210, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#24374F";
      ctx.beginPath();
      ctx.roundRect(cx - 50, groundY - 224, 100, 18, 5);
      ctx.fill();
      ctx.stroke();
      // Pointed dome spire & glowing golden crescent finial
      ctx.fillStyle = "#1D2F45";
      ctx.beginPath();
      ctx.moveTo(cx - 34, groundY - 224);
      ctx.quadraticCurveTo(cx, topY + 16, cx + 34, groundY - 224);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#FFF5CC";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.arc(cx, topY + 8, 22, 0.35 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.28 + 0.72 * dawnP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }
    case "pour_zamzam_copper_goblet_scene": {
      const leanP = smoothstep(clamp01((p - 0.08) / 0.28));
      const pourP = Math.sin(clamp01((p - 0.22) / 0.56) * Math.PI);
      const settleP = smoothstep(clamp01((p - 0.76) / 0.22));
      const active = leanP * (1 - settleP * 0.75);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4 + active * 14,
        torsoLean: 0.06 + active * 0.20,
        headTilt: 0.06 + active * 0.16 - settleP * 0.10,
        lShoulder: 0.26 + active * 0.42,
        lElbow: 0.58 - active * 0.10,
        rShoulder: 0.34 + active * 0.68,
        rElbow: 0.54 - pourP * 0.16,
      };
      const actorX = cx - 64 + active * 16;
      const cupX = cx + 76;
      const cupY = groundY - 64;
      const sk = computeSkeleton(actorX, groundY, 1.06, 1, rig);

      drawSoftGlow(ctx, cupX, cupY - 12, 54 + pourP * 92, pal, (0.24 + 0.42 * pourP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Stone stand & brass goblet
      ctx.fillStyle = "#8C93A0";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(cupX - 28, groundY - 46, 56, 46, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D9A438";
      ctx.beginPath();
      ctx.roundRect(cupX - 15, cupY - 16, 30, 32, 6);
      ctx.fill();
      ctx.stroke();

      // Tilting copper Zamzam pitcher at right hand
      ctx.save();
      ctx.translate(sk.rHand.x + 14, sk.rHand.y - 4);
      ctx.rotate(0.18 + pourP * 0.52);
      ctx.fillStyle = "#C97A42";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (pourP > 0.03) {
        ctx.strokeStyle = `rgba(176, 244, 255, ${(0.86 * pourP).toFixed(3)})`;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sk.rHand.x + 28, sk.rHand.y);
        ctx.quadraticCurveTo(cupX - 12, sk.rHand.y + 42, cupX, cupY - 14);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cupX, groundY, 220 * (0.2 + 0.8 * pourP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "align_qibla_pedestal_compass": {
      const approachP = smoothstep(clamp01((p - 0.06) / 0.28));
      const alignP = smoothstep(clamp01((p - 0.28) / 0.44));
      const settleP = smoothstep(clamp01((p - 0.74) / 0.22));
      const active = approachP * (1 - settleP * 0.65);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4 + active * 10,
        torsoLean: 0.04 + active * 0.16,
        headTilt: 0.06 + active * 0.14 - settleP * 0.20,
        lShoulder: 0.24 + active * 0.36,
        lElbow: 0.56,
        rShoulder: 0.36 + active * 0.62,
        rElbow: 0.50 - alignP * 0.12,
      };
      const actorX = cx - 72 + approachP * 20;
      const pedX = cx + 72;
      const pedTopY = groundY - 106;

      drawVolumetricRay(ctx, pedX, pedTopY - 220, pedX, pedTopY, 24, 96, pal, (0.12 + 0.34 * alignP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6D1C4";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(pedX - 24, pedTopY, 48, 106, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D9A438";
      ctx.beginPath();
      ctx.ellipse(pedX, pedTopY - 6, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const needleAng = lerp(-0.95, 0, alignP);
      ctx.strokeStyle = "#FFF9DB";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pedX - Math.cos(needleAng) * 18, pedTopY - 6 - Math.sin(needleAng) * 6);
      ctx.lineTo(pedX + Math.cos(needleAng) * 18, pedTopY - 6 + Math.sin(needleAng) * 6);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, pedX, groundY, 240 * (0.2 + 0.8 * alignP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "symbolic_zamzam_copper_fountain_stream": {
      // 100% inanimate octagonal marble fountain + suspended copper Zamzam ewer pouring crystal stream (0 humans)
      const tiltP = smoothstep(clamp01((p - 0.08) / 0.32));
      const flowP = smoothstep(clamp01((p - 0.20) / 0.56));
      const ix = cx - 48;
      const iy = groundY - 240;

      drawSoftGlow(ctx, cx, groundY - 120, 82 + flowP * 136, pal, (0.34 + 0.44 * flowP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Octagonal marble basin
      ctx.fillStyle = "#D6D2C6";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 118, groundY - 54, 236, 54, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(98, 212, 236, 0.65)";
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 52, 98, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tilting copper Zamzam ewer
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(0.16 + tiltP * 0.54);
      ctx.fillStyle = "#C97A42";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, -10);
      ctx.lineTo(54, -24);
      ctx.stroke();
      ctx.restore();

      if (flowP > 0.02) {
        ctx.strokeStyle = `rgba(182, 244, 255, ${(0.86 * flowP).toFixed(3)})`;
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ix + 40, iy + 8);
        ctx.quadraticCurveTo(cx + 12, iy + 88, cx + 6, groundY - 52);
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
          const dp = (((localT * 1.85 + i * 0.125) % 1) + 1) % 1;
          const ds = Math.sin(dp * Math.PI);
          ctx.fillStyle = `rgba(222, 252, 255, ${(ds * ds * flowP * 0.90).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cx + 6 + (i - 3.5) * 18, groundY - 58 - Math.sin(dp * Math.PI) * 58, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 320 * (0.22 + 0.78 * flowP), 5, localT, pal, 0.64 * sceneAlpha);
      break;
    }

    case "symbolic_mihrab_crescent_qandil_constellation": {
      // 100% inanimate 5-lantern arched mihrab qandil constellation igniting symmetrically from center outward (0 humans)
      const bloomP = smoothstep(clamp01((p - 0.18) / 0.62));
      const archTopY = groundY - 324;

      drawSoftGlow(ctx, cx, groundY - 165, 92 + bloomP * 155, pal, (0.34 + 0.44 * bloomP) * sceneAlpha);
      drawVolumetricRay(ctx, cx, archTopY + 26, cx, groundY + 14, 52, 290, pal, (0.16 + 0.28 * bloomP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const offsets = [-172, -88, 0, 88, 172];
      for (let i = 0; i < offsets.length; i++) {
        const distFromCenter = Math.abs(i - 2);
        const lx = cx + offsets[i];
        const lLit = smoothstep(clamp01((p - 0.10 - distFromCenter * 0.16) / 0.28));
        const sway = Math.sin(localT * 1.65 + i * 0.9) * 6;
        const ly = archTopY + 96 + distFromCenter * 22;

        ctx.strokeStyle = "#E5B44A";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lx, archTopY);
        ctx.lineTo(lx + sway, ly - 18);
        ctx.stroke();

        if (lLit > 0.02) {
          drawSoftGlow(ctx, lx + sway, ly, 30 + lLit * 58, pal, 0.54 * lLit * sceneAlpha);
        }

        ctx.fillStyle = `rgba(255, 240, 174, ${(0.34 + 0.66 * lLit).toFixed(3)})`;
        ctx.strokeStyle = "#FFF8DE";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(lx + sway - 12, ly - 18, 24, 36, 6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 310 * (0.2 + 0.8 * bloomP), 5, localT, pal, 0.62 * sceneAlpha);
      break;
    }

    case "serve_imaret_charity_broth": {
      const leanP = smoothstep(clamp01((p - 0.06) / 0.24));
      const pourEnv = Math.sin(clamp01((p - 0.24) / 0.48) * Math.PI);
      const settleP = smoothstep(clamp01((p - 0.74) / 0.22));
      const lowAmt = leanP * (1 - settleP * 0.75);
      const ladlePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.22,
        headTilt: 0.22,
        lHip: 0.14,
        lKnee: 0.26,
        rHip: 0.20,
        rKnee: 0.32,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.80,
        rElbow: 0.36,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, ladlePose, lowAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 76 + leanP * 14,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Steaming copper Imaret cauldron + rising mercy plumes
      const potX = cx + 56;
      drawSoftGlow(ctx, potX, groundY - 82, 76 + pourEnv * 58, pal, (0.28 + 0.44 * pourEnv) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B86B35";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(potX, groundY - 46, 52, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#E9B94E";
      ctx.beginPath();
      ctx.ellipse(potX, groundY - 70, 44, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const loop = (((localT * 0.52 + i * 0.25) % 1) + 1) % 1;
        const lSin = Math.sin(loop * Math.PI);
        const sx = potX + (i - 1.5) * 20 + Math.sin(localT * 2.1 + i) * 9;
        const sy = groundY - 78 - loop * 116;
        ctx.strokeStyle = `rgba(255, 248, 224, ${(0.56 * lSin * lSin).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 14);
        ctx.quadraticCurveTo(sx + 9, sy, sx - 6, sy - 14);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, potX, groundY, 220 * (0.3 + 0.7 * pourEnv), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "carve_sanctuary_cedar_star": {
      const stanceP = smoothstep(clamp01((p - 0.06) / 0.22));
      const carveEnv = Math.sin(clamp01((p - 0.22) / 0.50) * Math.PI);
      const revealP = smoothstep(clamp01((p - 0.36) / 0.52));
      const admireP = smoothstep(clamp01((p - 0.76) / 0.20));
      const activeAmt = stanceP * (1 - admireP * 0.72);
      const carvePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.60,
        lElbow: 0.58,
        rShoulder: 0.90 + Math.sin(localT * 5.2) * 0.06 * carveEnv,
        rElbow: 0.66,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, carvePose, activeAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 78 + stanceP * 12,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const px = cx + 66;
      const starY = groundY - 146;
      drawSoftGlow(ctx, px, starY, 64 + revealP * 88, pal, (0.24 + 0.52 * revealP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#8C582E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(px - 52, groundY - 208, 104, 126, 7);
      ctx.fill();
      ctx.stroke();

      // Luminous carved 8-point cedar Rub-el-Hizb rosette
      const r = 18 + revealP * 24;
      ctx.save();
      ctx.translate(px, starY);
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3.0;
      for (let sq = 0; sq < 2; sq++) {
        ctx.save();
        ctx.rotate(sq * (Math.PI / 4) + Math.sin(localT * 0.9) * 0.02);
        ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
        ctx.restore();
      }
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, px, groundY, 210 * (0.25 + 0.75 * revealP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_clepsydra_golden_drops": {
      const flowP = smoothstep(clamp01((p - 0.06) / 0.78));
      const dialY = groundY - 256;
      const basinY = groundY - 82;

      drawSoftGlow(ctx, cx, dialY, 92 + flowP * 110, pal, (0.30 + 0.50 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Pedestal & engraved brass water-clock catch basin
      ctx.fillStyle = "#C0B6A2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 72, groundY - 76, 144, 76, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#2BB3C6";
      ctx.beginPath();
      ctx.ellipse(cx, basinY, 64, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brass twin columns
      ctx.strokeStyle = "#E2B149";
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(cx - 54, basinY);
      ctx.lineTo(cx - 54, dialY);
      ctx.moveTo(cx + 54, basinY);
      ctx.lineTo(cx + 54, dialY);
      ctx.stroke();

      // Upper golden celestial dial
      ctx.fillStyle = "#D4A344";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(cx, dialY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const handAng = -Math.PI * 0.65 + flowP * Math.PI * 1.15;
      ctx.strokeStyle = "#162033";
      ctx.lineWidth = 4.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, dialY);
      ctx.lineTo(cx + Math.cos(handAng) * 32, dialY + Math.sin(handAng) * 32);
      ctx.stroke();

      // Falling C∞ crystal droplets
      for (let d = 0; d < 3; d++) {
        const loop = (((localT * 1.05 + d * 0.333) % 1) + 1) % 1;
        const dSin = Math.sin(loop * Math.PI);
        const dy = dialY + 46 + loop * (basinY - dialY - 48);
        ctx.fillStyle = `rgba(182, 248, 255, ${(0.92 * dSin * dSin).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(cx, dy, 5.2, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }

    case "symbolic_iftar_crescent_lantern": {
      const duskP = smoothstep(clamp01((p - 0.06) / 0.76));
      const lanternY = groundY - 122;
      const crescentY = groundY - 310 - duskP * 32;

      drawSoftGlow(ctx, cx, lanternY, 108 + duskP * 145, pal, (0.34 + 0.56 * duskP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Graceful pointed Islamic sanctuary arch framing the Maghrib Iftar tableau
      ctx.strokeStyle = `rgba(245, 208, 122, ${(0.24 + 0.34 * duskP).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 148, groundY);
      ctx.lineTo(cx - 148, groundY - 220);
      ctx.quadraticCurveTo(cx - 148, groundY - 360, cx, groundY - 410);
      ctx.quadraticCurveTo(cx + 148, groundY - 360, cx + 148, groundY - 220);
      ctx.lineTo(cx + 148, groundY);
      ctx.stroke();

      // Sleek sculpted golden Hilal crescent moon above sanctuary arch (pure vector arc — preserves sky!)
      ctx.save();
      ctx.translate(cx, crescentY);
      ctx.fillStyle = "#FFF4CC";
      ctx.beginPath();
      ctx.arc(0, 0, 38, Math.PI * 0.22, Math.PI * 1.78, false);
      ctx.quadraticCurveTo(-22, 0, Math.cos(Math.PI * 0.22) * 38, Math.sin(Math.PI * 0.22) * 38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Stone sanctuary hospitality table & ornate brass tray
      ctx.fillStyle = "#C2B6A2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 96, groundY - 82, 192, 82, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#E2B149";
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 88, 86, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bowl of sweet Madinah dates (left) & small copper water ewer (right)
      ctx.fillStyle = "#7D3E20";
      ctx.beginPath();
      ctx.ellipse(cx - 48, groundY - 98, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#C87A3B";
      ctx.beginPath();
      ctx.ellipse(cx + 50, groundY - 108, 13, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing brass fanous lantern centered on tray
      ctx.fillStyle = "#FDE68A";
      ctx.strokeStyle = "#B88424";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 22, lanternY - 24, 44, 56, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#C99636";
      ctx.beginPath();
      ctx.moveTo(cx - 26, lanternY - 24);
      ctx.lineTo(cx, lanternY - 52);
      ctx.lineTo(cx + 26, lanternY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * duskP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "pour_sanctuary_oil_cruet": {
      const poiseP = smoothstep(clamp01((p - 0.04) / 0.24));
      const pourP = clamp01((p - 0.24) / 0.46);
      const pourEnv = Math.sin(pourP * Math.PI);
      const glowP = smoothstep(clamp01((p - 0.30) / 0.56));
      const flicker = 0.92 + 0.08 * Math.sin(localT * 4.1);
      const pourPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08 - glowP * 0.06,
        headTilt: -0.06 - glowP * 0.10,
        lShoulder: 0.56,
        lElbow: 0.64,
        rShoulder: 0.98 + pourEnv * 0.20,
        rElbow: 0.58 - pourEnv * 0.14,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, pourPose, poiseP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 64,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const qx = cx + 52;
      const qy = groundY - 210;
      drawSoftGlow(ctx, qx, qy, (68 + glowP * 145) * flicker, pal, (0.28 + 0.60 * glowP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Brass hanging sanctuary qandil
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(qx, qy - 165);
      ctx.lineTo(qx, qy - 22);
      ctx.stroke();

      ctx.fillStyle = "#EAB348";
      ctx.strokeStyle = "#FFF8DC";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(qx, qy, 32, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Copper cruet & golden olive-oil pouring arc
      const cruetX = cx + 4;
      const cruetY = groundY - 238 - pourEnv * 10;
      ctx.fillStyle = "#C6723B";
      ctx.beginPath();
      ctx.ellipse(cruetX, cruetY, 16, 22, 0.24 + pourEnv * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (pourEnv > 0.06) {
        ctx.strokeStyle = `rgba(255, 236, 148, ${(0.88 * pourEnv).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cruetX + 16, cruetY + 2);
        ctx.quadraticCurveTo(qx - 10, cruetY + 12, qx, qy - 4);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 240 * (0.25 + 0.75 * glowP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "hang_traveler_sabil_skin": {
      const liftP = smoothstep(clamp01((p - 0.06) / 0.34));
      const hookP = smoothstep(clamp01((p - 0.36) / 0.36));
      const settleP = smoothstep(clamp01((p - 0.74) / 0.22));
      const raiseAmt = liftP * (1 - settleP * 0.65);
      const liftPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10 * (1 - hookP),
        torsoLean: 0.14 * (1 - hookP) - 0.04 * hookP,
        headTilt: 0.06 * (1 - hookP) - 0.16 * hookP,
        lShoulder: 0.64 + hookP * 0.44,
        lElbow: 0.58 - hookP * 0.16,
        rShoulder: 0.78 + hookP * 0.46,
        rElbow: 0.54 - hookP * 0.16,
      };
      const rig = blendPoseRig(POSE_STAND_IDLE, liftPose, raiseAmt);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 68,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const tx = cx + 56;
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Cedar sabil shade tripod
      ctx.strokeStyle = "#A46B38";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx - 64, groundY);
      ctx.lineTo(tx, groundY - 260);
      ctx.lineTo(tx + 64, groundY);
      ctx.stroke();

      // Leather water-skin swinging smoothly into place
      const sway = Math.sin(localT * 2.2) * 7 * hookP;
      const sx = lerp(cx - 12, tx + sway, hookP);
      const sy = lerp(groundY - 145, groundY - 186, hookP);
      drawSoftGlow(ctx, sx, sy, 62 + hookP * 90, pal, (0.22 + 0.48 * hookP) * sceneAlpha);

      ctx.fillStyle = "#9A5B32";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 28, 42, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, tx, groundY, 270 * (0.22 + 0.78 * hookP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "symbolic_mashrabiya_sunbeam_lattice": {
      const rayP = smoothstep(clamp01((p - 0.08) / 0.74));
      const cy = groundY - 230;
      drawSoftGlow(ctx, cx, cy, 110 + rayP * 155, pal, (0.30 + 0.56 * rayP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;

      // Volumetric golden sunbeams streaming through geometric mashrabiya screen
      if (rayP > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (let i = -2; i <= 2; i++) {
          const rx = cx + i * 38;
          const beamG = ctx.createLinearGradient(rx, cy - 90, rx + i * 48, groundY);
          beamG.addColorStop(0, `rgba(255, 248, 214, ${(0.44 * rayP).toFixed(3)})`);
          beamG.addColorStop(1, "rgba(255, 240, 180, 0)");
          ctx.fillStyle = beamG;
          ctx.beginPath();
          ctx.moveTo(rx - 14, cy - 85);
          ctx.lineTo(rx + 14, cy - 85);
          ctx.lineTo(rx + i * 54 + 42, groundY);
          ctx.lineTo(rx + i * 54 - 42, groundY);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Carved cedar mashrabiya frame & 8-fold diamond filigree
      ctx.fillStyle = "rgba(74, 44, 24, 0.90)";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.roundRect(cx - 115, cy - 110, 230, 220, 18);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 240, 182, ${(0.42 + 0.52 * rayP).toFixed(3)})`;
      ctx.lineWidth = 3.0;
      for (let gx = -1; gx <= 1; gx++) {
        for (let gy = -1; gy <= 1; gy++) {
          const dx = cx + gx * 64;
          const dy = cy + gy * 60;
          ctx.beginPath();
          ctx.moveTo(dx, dy - 26);
          ctx.lineTo(dx + 28, dy);
          ctx.lineTo(dx, dy + 26);
          ctx.lineTo(dx - 28, dy);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.25 + 0.75 * rayP), 4, localT, pal, 0.54 * sceneAlpha);
      break;
    }

    case "symbolic_kufic_scroll_illumination": {
      const unfurlP = smoothstep(clamp01((p - 0.08) / 0.72));
      const cy = groundY - 220;
      const halfW = 42 + unfurlP * 142;

      drawSoftGlow(ctx, cx, cy, 98 + unfurlP * 160, pal, (0.32 + 0.58 * unfurlP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;

      // Illuminated parchment unfurling smoothly between twin brass rollers
      ctx.fillStyle = "#FCF4DF";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(cx - halfW, cy - 66, halfW * 2, 132, 10);
      ctx.fill();
      ctx.stroke();

      // Progressive golden geometric Kufic bands
      ctx.strokeStyle = `rgba(202, 146, 40, ${(0.34 + 0.58 * unfurlP).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      for (let row = -1; row <= 1; row++) {
        const ry = cy + row * 28;
        const lineHalf = Math.max(12, halfW - 34);
        ctx.beginPath();
        ctx.moveTo(cx - lineHalf, ry);
        ctx.lineTo(cx + lineHalf, ry);
        ctx.stroke();
      }

      // Twin sculpted brass scroll rollers
      ctx.fillStyle = "#D49B35";
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2.4;
      for (const rx of [cx - halfW, cx + halfW]) {
        ctx.beginPath();
        ctx.roundRect(rx - 12, cy - 82, 24, 164, 10);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * unfurlP), 4, localT, pal, 0.56 * sceneAlpha);
      break;
    }

    case "polish_sanctuary_candelabra": {
      const leanP = smoothstep(clamp01((p - 0.04) / 0.24));
      const buffP = clamp01((p - 0.24) / 0.48);
      const buffWave = Math.sin(buffP * Math.PI * 3.0) * Math.sin(buffP * Math.PI);
      const admireP = smoothstep(clamp01((p - 0.72) / 0.24));
      const buffPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.08,
        lShoulder: 0.56,
        lElbow: 0.60,
        rShoulder: 1.02 + buffWave * 0.18,
        rElbow: 0.46 - buffWave * 0.10,
      };
      const admirePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        lShoulder: 0.18,
        lElbow: 0.42,
        rShoulder: 0.34,
        rElbow: 0.48,
      };
      const midRig = blendPoseRig(POSE_STAND_IDLE, buffPose, leanP);
      const rig = blendPoseRig(midRig, admirePose, admireP);
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 72,
        groundY,
        scale: 1.04,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const sx = cx + 62;
      const topY = groundY - 216;
      const shine = smoothstep(clamp01((p - 0.22) / 0.62));
      drawSoftGlow(ctx, sx, topY - 12, 74 + shine * 136, pal, (0.30 + 0.56 * shine) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(sx - 30, groundY);
      ctx.lineTo(sx - 14, groundY - 30);
      ctx.lineTo(sx + 14, groundY - 30);
      ctx.lineTo(sx + 30, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(sx - 8, topY + 14, 16, 174, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sx, topY + 14, 28, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFF7DF";
      ctx.beginPath();
      ctx.roundRect(sx - 8, topY - 20, 16, 34, 4);
      ctx.fill();
      const fl = Math.sin(localT * 4.5) * 3.2;
      ctx.fillStyle = "#FFE58F";
      ctx.beginPath();
      ctx.moveTo(sx, topY - 20);
      ctx.quadraticCurveTo(sx - 9, topY - 34, sx + fl, topY - 48);
      ctx.quadraticCurveTo(sx + 9, topY - 34, sx, topY - 20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, sx, groundY, 220 * (0.28 + 0.72 * shine), 3, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "offer_iftar_dates_brother": {
      const offerP = smoothstep(clamp01((p - 0.14) / 0.42));
      const receiveP = smoothstep(clamp01((p - 0.42) / 0.36));
      const hostPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.06, 0.16, offerP),
        headTilt: lerp(0.04, 0.10, offerP),
        lShoulder: lerp(0.36, 0.72, offerP),
        lElbow: lerp(0.72, 0.48, offerP),
        rShoulder: lerp(0.48, 0.94, offerP),
        rElbow: lerp(0.70, 0.42, offerP),
      };
      const guestPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.14, receiveP),
        headTilt: lerp(0.04, 0.08, receiveP),
        lShoulder: lerp(0.20, 0.64, receiveP),
        lElbow: lerp(0.54, 0.50, receiveP),
        rShoulder: lerp(0.26, 0.88, receiveP),
        rElbow: lerp(0.56, 0.44, receiveP),
      };
      drawArticulatedKinematicsPerson(ctx, {
        x: lerp(cx - 126, cx - 82, offerP),
        groundY,
        scale: 1.02,
        facing: 1,
        rig: hostPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: cx + 92,
        groundY,
        scale: 1.02,
        facing: -1,
        rig: guestPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const tx = lerp(cx - 24, cx + 22, receiveP);
      const ty = groundY - 148 - Math.sin(receiveP * Math.PI) * 14;
      drawSoftGlow(ctx, tx, ty - 8, 68 + receiveP * 110, pal, (0.28 + 0.52 * receiveP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2AF47";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 4, 38, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7C3F21";
      for (const [dx, dy] of [
        [-14, -3],
        [-5, -4],
        [5, -4],
        [14, -3],
        [-6, -10],
        [6, -10],
        [0, -16],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(tx + dx, ty + dy, 5.4, 3.6, 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, tx, groundY, 240 * (0.24 + 0.76 * receiveP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_qibla_sundial_meridian": {
      const alignP = smoothstep(clamp01((p - 0.08) / 0.76));
      const pedTop = groundY - 132;
      drawSoftGlow(ctx, cx, pedTop - 24, 96 + alignP * 164, pal, (0.30 + 0.56 * alignP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sculpted limestone sundial plinth & brass dial plate
      ctx.fillStyle = "#D4CBB8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(cx - 56, pedTop, 112, 132, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(cx, pedTop, 82, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating brass gnomon shadow settling smoothly onto exact Qibla meridian
      const sweepAng = lerp(-0.85, 0, alignP);
      ctx.strokeStyle = "rgba(18, 24, 38, 0.58)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, pedTop);
      ctx.lineTo(cx + Math.sin(sweepAng) * 62, pedTop - Math.cos(sweepAng) * 14);
      ctx.stroke();

      ctx.fillStyle = "#F5C76B";
      ctx.beginPath();
      ctx.moveTo(cx - 18, pedTop);
      ctx.lineTo(cx, pedTop - 52);
      ctx.lineTo(cx + 18, pedTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Luminous golden Qibla meridian beam & celestial azimuth rings
      const beamLen = 90 + alignP * 220;
      const bg = ctx.createLinearGradient(cx, pedTop - 10, cx, pedTop - 10 - beamLen);
      bg.addColorStop(0, `rgba(255, 248, 208, ${(0.28 + 0.64 * alignP).toFixed(3)})`);
      bg.addColorStop(1, "rgba(255, 248, 208, 0)");
      ctx.strokeStyle = bg;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx, pedTop - 10);
      ctx.lineTo(cx, pedTop - 10 - beamLen);
      ctx.stroke();

      for (let r = 0; r < 2; r++) {
        const rr = 68 + r * 36 + Math.sin(localT * 1.4 + r) * 4;
        ctx.strokeStyle = `rgba(255, 236, 168, ${(0.22 + 0.44 * alignP).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, pedTop - 115, rr, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 265 * (0.28 + 0.72 * alignP), 4, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "symbolic_garden_water_aqueduct": {
      const flowP = smoothstep(clamp01((p - 0.06) / 0.76));
      const chY = groundY - 64;
      drawSoftGlow(ctx, cx, chY - 30, 100 + flowP * 160, pal, (0.26 + 0.48 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sculpted Andalusian marble aqueduct trough & twin stone lion-free geometric spouts
      ctx.fillStyle = "#DDD6C7";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(cx - 170, chY, 340, 64, 12);
      ctx.fill();
      ctx.stroke();

      // Turquoise living water surface
      const wg = ctx.createLinearGradient(cx - 156, chY, cx + 156, chY + 24);
      wg.addColorStop(0, "#0EA5E9");
      wg.addColorStop(0.5, "#38BDF8");
      wg.addColorStop(1, "#0284C7");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(cx - 156, chY + 8, 312, 24, 8);
      ctx.fill();

      // Twin carved stone arched spouts pouring shimmering crystal ribbons
      for (const side of [-1, 1]) {
        const sx = cx + side * 140;
        ctx.fillStyle = "#C7BEA9";
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(sx - 18, chY - 96, 36, 98, 6);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = `rgba(216, 252, 255, ${(0.45 + 0.44 * flowP).toFixed(3)})`;
        ctx.lineWidth = 4.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx - side * 14, chY - 68);
        ctx.quadraticCurveTo(sx - side * (56 + flowP * 24), chY - 58, sx - side * (86 + flowP * 32), chY + 18);
        ctx.stroke();
      }

      // C∞ gliding golden-cyan caustic shimmer bands along aqueduct
      for (let i = 0; i < 4; i++) {
        const u = (((localT * 0.68 + i * 0.25) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const rx = cx - 120 + u * 240;
        ctx.strokeStyle = `rgba(232, 252, 255, ${(sU * sU * (0.38 + 0.50 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(rx, chY + 20, 26 + sU * 14, 5.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "share_charity_bowl_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 195, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.14, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.66, handoff),
        lElbow: lerp(0.54, 0.48, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.44, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 120 + barakah * 110, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Glazed turquoise-gold ceramic charity bowl
      ctx.fillStyle = "#1E7B73";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx - 26, by - 4);
      ctx.quadraticCurveTo(bx - 20, by + 18, bx, by + 18);
      ctx.quadraticCurveTo(bx + 20, by + 18, bx + 26, by - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F5C76B";
      ctx.beginPath();
      ctx.ellipse(bx, by - 4, 24, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising C∞ warm steam wisps
      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + (i - 1) * 11 + Math.sin(localT * 2.5 + i * 1.7) * 6;
        const sy = by - 14 - su * 54;
        ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 8);
        ctx.quadraticCurveTo(sx + 5, sy, sx - 3, sy - 9);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 245 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_sanctuary_beacon_torch": {
      const igniteP = smoothstep(clamp01((p - 0.16) / 0.52));
      const flicker = 0.88 + 0.12 * Math.sin(localT * 5.2);
      const actorX = cx - 72;
      const torchX = cx + 82;
      const reachRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.10,
        headTilt: -0.18,
        lShoulder: -0.18,
        lElbow: 0.48,
        rShoulder: 1.65,
        rElbow: 0.36,
      };
      const curRig: PoseRig = {
        ...blendPoseRig(POSE_STAND_IDLE, reachRig, igniteP),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };

      drawSoftGlow(ctx, torchX, groundY - 220, 75 + igniteP * 175 * flicker, pal, (0.16 + 0.54 * igniteP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: curRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const cupY = groundY - 208;
      // Brass courtyard torch pedestal & brazier cup
      ctx.fillStyle = "#B5832E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(torchX - 24, groundY - 18, 48, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(torchX - 6, cupY + 18, 12, groundY - cupY - 34, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(torchX - 26, cupY);
      ctx.lineTo(torchX + 26, cupY);
      ctx.lineTo(torchX + 16, cupY + 22);
      ctx.lineTo(torchX - 16, cupY + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (igniteP > 0.02) {
        const fh = (34 + 26 * igniteP) * flicker;
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.moveTo(torchX, cupY - fh);
        ctx.quadraticCurveTo(torchX + 20 * igniteP, cupY - fh * 0.35, torchX, cupY + 2);
        ctx.quadraticCurveTo(torchX - 20 * igniteP, cupY - fh * 0.35, torchX, cupY - fh);
        ctx.fill();

        ctx.fillStyle = "#FFF9DC";
        ctx.beginPath();
        ctx.moveTo(torchX, cupY - fh * 0.66);
        ctx.quadraticCurveTo(torchX + 10 * igniteP, cupY - fh * 0.24, torchX, cupY);
        ctx.quadraticCurveTo(torchX - 10 * igniteP, cupY - fh * 0.24, torchX, cupY - fh * 0.66);
        ctx.fill();

        for (let i = 0; i < 4; i++) {
          const eu = (((localT * 0.76 + i * 0.25) % 1) + 1) % 1;
          const eSin = Math.sin(eu * Math.PI);
          ctx.fillStyle = `rgba(255, 240, 178, ${(eSin * eSin * igniteP * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(torchX + Math.sin(localT * 2.6 + i * 1.9) * 22, cupY - fh * 0.6 - eu * 96, 2.2 + 2.4 * eSin, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, torchX, groundY, 260 * (0.24 + 0.76 * igniteP), 3, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_oasis_aqueduct_bloom": {
      const flowP = smoothstep(clamp01((p - 0.06) / 0.74));
      const chY = groundY - 58;
      drawSoftGlow(ctx, cx, chY - 40, 95 + flowP * 165, pal, (0.24 + 0.48 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Limestone oasis irrigation trough
      ctx.fillStyle = "#D6CBB8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.roundRect(cx - 164, chY, 328, 58, 12);
      ctx.fill();
      ctx.stroke();

      // Living emerald-cyan water stream
      const wg = ctx.createLinearGradient(cx - 150, chY, cx + 150, chY + 26);
      wg.addColorStop(0, "#0D9488");
      wg.addColorStop(0.5, "#38BDF8");
      wg.addColorStop(1, "#0EA5E9");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(cx - 148, chY + 9, 296 * (0.18 + 0.82 * flowP), 22, 7);
      ctx.fill();

      // Blossoming olive shoots rising serenely along both banks
      for (const side of [-1, 1]) {
        const bx = cx + side * 124;
        const h = 42 + flowP * 86;
        const sway = Math.sin(localT * 2.1 + side) * 6 * flowP;
        ctx.strokeStyle = "#15803D";
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bx, chY);
        ctx.quadraticCurveTo(bx + sway * 0.5, chY - h * 0.55, bx + sway, chY - h);
        ctx.stroke();

        ctx.fillStyle = "#34D399";
        for (let k = 0; k < 3; k++) {
          const ly = chY - h * (0.42 + k * 0.26);
          const lx = bx + sway * (0.42 + k * 0.26);
          ctx.beginPath();
          ctx.ellipse(lx + side * 14, ly, 16 * (0.4 + 0.6 * flowP), 7 * (0.4 + 0.6 * flowP), side * -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.25 + 0.75 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_muqarnas_starlight_vault": {
      const bloomP = smoothstep(clamp01((p - 0.06) / 0.72));
      const vaultY = groundY - 215;
      drawSoftGlow(ctx, cx, vaultY, 110 + bloomP * 185, pal, (0.26 + 0.52 * bloomP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Stepped Islamic muqarnas honeycomb vault tiers
      for (let tier = 0; tier < 4; tier++) {
        const tw = 240 - tier * 42;
        const ty = vaultY + 90 - tier * 44;
        ctx.strokeStyle = `rgba(245, 199, 107, ${(0.34 + 0.56 * bloomP).toFixed(3)})`;
        ctx.lineWidth = 3.0 - tier * 0.35;
        ctx.beginPath();
        ctx.arc(cx, ty, tw * 0.5, Math.PI, 0);
        ctx.stroke();
      }
      // Rotating celestial 8-point Rub el Hizb star emblem
      ctx.save();
      ctx.translate(cx, vaultY - 22);
      ctx.rotate(localT * 0.22);
      const starR = 46 + bloomP * 26;
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3.2;
      for (let sq = 0; sq < 2; sq++) {
        ctx.save();
        ctx.rotate((sq * Math.PI) / 4);
        ctx.strokeRect(-starR * 0.7, -starR * 0.7, starR * 1.4, starR * 1.4);
        ctx.restore();
      }
      ctx.restore();
      // C∞ descending starlight motes
      for (let i = 0; i < 6; i++) {
        const mu = (((localT * 0.45 + i * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = cx + Math.sin(i * 1.65 + localT * 0.8) * 125;
        const my = vaultY - 50 + mu * 210;
        ctx.fillStyle = `rgba(255, 246, 204, ${(mSin * mSin * (0.35 + 0.55 * bloomP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + 2.6 * mSin, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "share_hospitality_lentil_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.90, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 19;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 124 + barakah * 112, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Hammered copper lentil hospitality bowl
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx - 27, by - 4);
      ctx.quadraticCurveTo(bx - 21, by + 18, bx, by + 18);
      ctx.quadraticCurveTo(bx + 21, by + 18, bx + 27, by - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.ellipse(bx, by - 4, 25, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.74 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + (i - 1) * 11 + Math.sin(localT * 2.5 + i * 1.9) * 6;
        const sy = by - 14 - su * 56;
        ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.74).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 8);
        ctx.quadraticCurveTo(sx + 5, sy, sx - 3, sy - 9);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 248 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hang_sanctuary_star_qandil": {
      const liftP = smoothstep(clamp01((p - 0.14) / 0.52));
      const glowP = smoothstep(clamp01((p - 0.42) / 0.44));
      const swing = Math.sin(localT * 2.6) * 0.09 * (0.35 + 0.65 * liftP);
      const flicker = 0.88 + 0.12 * Math.sin(localT * 5.0);
      const actorX = cx - 70;
      const hookX = cx + 80;
      const hookY = groundY - 266;
      const reachRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.48,
        lElbow: 0.56,
        rShoulder: 1.72,
        rElbow: 0.30,
      };
      const curRig: PoseRig = {
        ...blendPoseRig(POSE_STAND_IDLE, reachRig, liftP),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };

      drawSoftGlow(ctx, hookX, hookY + 46, 70 + glowP * 172 * flicker, pal, (0.18 + 0.52 * glowP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: curRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Wrought-iron sanctuary bracket
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hookX + 64, hookY - 24);
      ctx.quadraticCurveTo(hookX + 24, hookY - 26, hookX, hookY);
      ctx.stroke();

      const qy = lerp(groundY - 178, hookY + 28, liftP);
      ctx.translate(hookX, qy);
      ctx.rotate(swing);
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.fillStyle = "#C4912F";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-18, 16);
      ctx.quadraticCurveTo(0, -4, 18, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF4CC";
      ctx.beginPath();
      ctx.moveTo(-16, 16);
      ctx.lineTo(16, 16);
      ctx.lineTo(11, 46);
      ctx.lineTo(-11, 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#C4912F";
      ctx.beginPath();
      ctx.moveTo(-9, 46);
      ctx.lineTo(9, 46);
      ctx.lineTo(0, 60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, hookX, groundY, 240 * (0.28 + 0.72 * glowP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_muqarnas_gold_dome": {
      const bloomP = smoothstep(clamp01((p - 0.08) / 0.74));
      const domeY = groundY - 210;
      drawSoftGlow(ctx, cx, domeY, 96 + bloomP * 196, pal, (0.24 + 0.48 * bloomP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.translate(cx, domeY);
      // Concentric rotating 8-petal geometric muqarnas dome rosette
      for (let ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.rotate(localT * (ring % 2 === 0 ? 0.16 : -0.12) + ring * 0.39);
        const rad = (58 + ring * 48) * (0.45 + 0.55 * bloomP);
        ctx.strokeStyle = ring === 0 ? "#FFF4CC" : `rgba(245, 199, 107, ${(0.38 + 0.54 * bloomP).toFixed(3)})`;
        ctx.lineWidth = 3.2 - ring * 0.5;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rad * 0.38, Math.sin(a) * rad * 0.38, rad * 0.42, a - 0.75, a + 0.75);
          ctx.stroke();
        }
        ctx.restore();
      }
      // Ascending C∞ golden starlight motes
      for (let i = 0; i < 6; i++) {
        const mu = (((localT * 0.46 + i * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = Math.sin(i * 1.7 + localT * 0.9) * 130;
        const my = 120 - mu * 240;
        ctx.fillStyle = `rgba(255, 246, 204, ${(mSin * mSin * (0.35 + 0.55 * bloomP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + 2.6 * mSin, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "symbolic_ibrik_spring_basin": {
      const flowP = smoothstep(clamp01((p - 0.08) / 0.70));
      const basinY = groundY - 36;
      drawSoftGlow(ctx, cx, basinY - 40, 88 + flowP * 175, pal, (0.20 + 0.42 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sculpted marble ablution basin
      ctx.fillStyle = "#E7E0D0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 110, basinY - 26);
      ctx.quadraticCurveTo(cx - 86, basinY + 26, cx, basinY + 26);
      ctx.quadraticCurveTo(cx + 86, basinY + 26, cx + 110, basinY - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0EA5E9";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 24, 98, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Elevated brass courtyard spout & shimmering spring arc
      ctx.strokeStyle = "#E8BE5A";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 132, basinY - 160);
      ctx.quadraticCurveTo(cx - 84, basinY - 172, cx - 54, basinY - 148);
      ctx.stroke();

      if (flowP > 0.03) {
        ctx.strokeStyle = `rgba(186, 246, 255, ${(0.86 * flowP).toFixed(3)})`;
        ctx.lineWidth = 5.2;
        ctx.beginPath();
        ctx.moveTo(cx - 54, basinY - 148);
        ctx.quadraticCurveTo(cx - 12, basinY - 116, cx, basinY - 24);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const ru = (((localT * 0.92 + i * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(224, 252, 255, ${(rSin * rSin * (0.34 + 0.56 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 24, 16 + ru * 76, 4 + ru * 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 265 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_dates_milk_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.90, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 19;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 114, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Hammered silver hospitality tray with milk chalice & Medjool dates
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(bx, by + 5, 32, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFDF4";
      ctx.beginPath();
      ctx.roundRect(bx - 19, by - 14, 14, 18, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#78350F";
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.ellipse(bx + 4 + d * 7, by - 1 - (d === 1 ? 3 : 0), 5.0, 3.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.78 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx - 12 + (i - 1) * 6 + Math.sin(localT * 2.5 + i * 1.9) * 5;
        const sy = by - 20 - su * 48;
        ctx.strokeStyle = `rgba(255, 252, 240, ${(sSin * sSin * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 7);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.30 + 0.70 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_mihrab_three_lamp": {
      const reachP = smoothstep(clamp01((p - 0.10) / 0.38));
      const glowP = smoothstep(clamp01((p - 0.36) / 0.42));
      const pulse = 0.86 + 0.14 * Math.sin(localT * 4.5);
      const actorX = cx - 64;
      const candX = cx + 62;
      const topY = groundY - 216;
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: lerp(0.06, -0.04, reachP),
        headTilt: lerp(0.02, -0.22, reachP),
        lShoulder: lerp(0.16, 0.36, reachP),
        lElbow: 0.54,
        rShoulder: lerp(0.42, 1.96, reachP),
        rElbow: lerp(0.62, 0.28, reachP),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };

      drawSoftGlow(ctx, candX, topY - 12, 74 + glowP * 145, pal, (0.18 + 0.44 * glowP) * pulse * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // 3-tier brass mihrab candelabra
      ctx.fillStyle = "#C58B2B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(candX - 28, groundY - 16, 56, 16, 4);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#E8BE5A";
      ctx.lineWidth = 7.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(candX, groundY - 16);
      ctx.lineTo(candX, topY);
      ctx.stroke();

      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(candX - 38, topY + 12);
      ctx.quadraticCurveTo(candX - 22, topY + 36, candX, topY + 28);
      ctx.quadraticCurveTo(candX + 22, topY + 36, candX + 38, topY + 12);
      ctx.stroke();

      const cups: Array<[number, number, number]> = [
        [candX - 38, topY + 12, 0.30],
        [candX, topY - 2, 0.46],
        [candX + 38, topY + 12, 0.58],
      ];
      for (let i = 0; i < cups.length; i++) {
        const [bx, by, th] = cups[i];
        const lit = smoothstep(clamp01((p - th) / 0.16));
        ctx.fillStyle = "#D49B35";
        ctx.beginPath();
        ctx.ellipse(bx, by, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (lit > 0.02) {
          const fh = (22 + 5 * Math.sin(localT * 5.2 + i * 1.4)) * lit;
          ctx.fillStyle = "#FFF7CC";
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(bx, by - fh - 3);
          ctx.quadraticCurveTo(bx + 8 * lit, by - fh * 0.4, bx, by - 2);
          ctx.quadraticCurveTo(bx - 8 * lit, by - fh * 0.4, bx, by - fh - 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, candX, groundY, 225 * (0.28 + 0.72 * glowP), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_zellige_star_vault": {
      const bloomP = smoothstep(clamp01((p - 0.06) / 0.74));
      const cy = groundY - 228;
      drawSoftGlow(ctx, cx, cy, 95 + bloomP * 192, pal, (0.22 + 0.46 * bloomP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.translate(cx, cy);
      // Concentric emerald-gold zellige rings
      for (let ring = 0; ring < 3; ring++) {
        const r = (46 + ring * 44) * (0.38 + 0.62 * bloomP);
        ctx.strokeStyle = ring === 1 ? "#34D399" : pal.accent;
        ctx.lineWidth = ring === 2 ? 3.2 : 2.2;
        ctx.beginPath();
        const pts = 16;
        const rot = localT * (ring % 2 === 0 ? 0.14 : -0.10);
        for (let i = 0; i < pts; i++) {
          const a = (i / pts) * Math.PI * 2 + rot;
          const rr = i % 2 === 0 ? r : r * 0.68;
          const px = Math.cos(a) * rr;
          const py = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      // Ascending C∞ golden emerald starlight motes
      for (let i = 0; i < 6; i++) {
        const mu = (((localT * 0.48 + i * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = Math.sin(i * 1.8 + localT * 0.9) * 135;
        const my = 120 - mu * 240;
        ctx.fillStyle = `rgba(255, 246, 204, ${(mSin * mSin * (0.35 + 0.55 * bloomP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + 2.6 * mSin, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "symbolic_zamzam_marble_fountain": {
      const flowP = smoothstep(clamp01((p - 0.08) / 0.70));
      const basinY = groundY - 38;
      drawSoftGlow(ctx, cx, basinY - 46, 92 + flowP * 180, pal, (0.22 + 0.42 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Octagonal white-marble fountain basin
      ctx.fillStyle = "#EDE6D8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 118, basinY - 24);
      ctx.lineTo(cx - 88, basinY + 26);
      ctx.lineTo(cx + 88, basinY + 26);
      ctx.lineTo(cx + 118, basinY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0EA5E9";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 22, 102, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Central marble fountain spire & twin symmetrical Zamzam arcs
      ctx.fillStyle = "#E2D9C6";
      ctx.beginPath();
      ctx.roundRect(cx - 12, basinY - 144, 24, 122, 6);
      ctx.fill();
      ctx.stroke();

      if (flowP > 0.03) {
        ctx.strokeStyle = `rgba(196, 248, 255, ${(0.88 * flowP).toFixed(3)})`;
        ctx.lineWidth = 4.8;
        ctx.lineCap = "round";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * 8, basinY - 134);
          ctx.quadraticCurveTo(cx + side * 56, basinY - 122, cx + side * 64, basinY - 22);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 4; i++) {
        const ru = (((localT * 0.92 + i * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(224, 252, 255, ${(rSin * rSin * (0.34 + 0.56 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 22, 18 + ru * 78, 4 + ru * 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 268 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "calibrate_brass_astrolabe_sky": {
      const liftP = smoothstep(clamp01((p - 0.06) / 0.52));
      const scanWave = Math.sin(localT * 1.8) * 0.06 * liftP;
      const actorPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: lerp(0.03, -0.07, liftP),
        headTilt: lerp(0.04, -0.26, liftP) + scanWave * 0.5,
        lShoulder: lerp(0.20, 0.78, liftP),
        lElbow: lerp(0.46, 0.62, liftP),
        rShoulder: lerp(0.26, 1.32, liftP) + scanWave,
        rElbow: lerp(0.48, 0.38, liftP),
      };
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 34,
        groundY,
        scale: 1.04,
        facing: 1,
        rig: actorPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const ax = cx + 42;
      const ay = groundY - 226 - liftP * 38;
      drawSoftGlow(ctx, ax, ay, 72 + liftP * 116, pal, (0.28 + 0.54 * liftP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(ax, ay, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ax, ay, 18, 0, Math.PI * 2);
      ctx.stroke();

      const alidadeAng = -0.35 + liftP * 0.48 + scanWave;
      ctx.beginPath();
      ctx.moveTo(ax - Math.cos(alidadeAng) * 34, ay - Math.sin(alidadeAng) * 34);
      ctx.lineTo(ax + Math.cos(alidadeAng) * 34, ay + Math.sin(alidadeAng) * 34);
      ctx.stroke();

      // Golden celestial sighting arc rising into the starlit sky
      for (let r = 0; r < 2; r++) {
        ctx.strokeStyle = `rgba(255, 242, 182, ${(0.24 + 0.48 * liftP).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ax, ay, 78 + r * 44, -Math.PI * 0.72, -Math.PI * 0.14);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 245 * (0.25 + 0.75 * liftP), 3, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "share_charity_bread_brother": {
      const offerP = smoothstep(clamp01((p - 0.06) / 0.46));
      const receiveP = smoothstep(clamp01((p - 0.36) / 0.44));
      const giverPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.05, 0.16, offerP),
        headTilt: lerp(0.04, 0.08, offerP),
        lShoulder: lerp(0.32, 0.74, offerP),
        lElbow: lerp(0.62, 0.48, offerP),
        rShoulder: lerp(0.42, 0.96, offerP),
        rElbow: lerp(0.60, 0.38, offerP),
      };
      const receiverPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.14, receiveP),
        headTilt: lerp(0.04, 0.08, receiveP),
        lShoulder: lerp(0.20, 0.66, receiveP),
        lElbow: lerp(0.54, 0.50, receiveP),
        rShoulder: lerp(0.26, 0.90, receiveP),
        rElbow: lerp(0.56, 0.42, receiveP),
      };
      drawArticulatedKinematicsPerson(ctx, {
        x: lerp(cx - 128, cx - 82, offerP),
        groundY,
        scale: 1.02,
        facing: 1,
        rig: giverPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: cx + 92,
        groundY,
        scale: 1.02,
        facing: -1,
        rig: receiverPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const bx = lerp(cx - 24, cx + 22, receiveP);
      const by = groundY - 148 - Math.sin(receiveP * Math.PI) * 16;
      drawSoftGlow(ctx, bx, by - 10, 72 + receiveP * 112, pal, (0.28 + 0.52 * receiveP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C68E45";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(bx - 34, by + 10);
      ctx.lineTo(bx - 26, by - 10);
      ctx.lineTo(bx + 26, by - 10);
      ctx.lineTo(bx + 34, by + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#E5AE5E";
      for (const [dx, dy] of [
        [-11, -12],
        [11, -12],
        [0, -20],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(bx + dx, by + dy, 12, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, bx, groundY, 250 * (0.24 + 0.76 * receiveP), 3, localT, pal, 0.45 * sceneAlpha);
      break;
    }

    case "symbolic_zellige_star_bloom": {
      const bloomP = smoothstep(clamp01((p - 0.06) / 0.74));
      const cy = groundY - 196;
      drawSoftGlow(ctx, cx, cy, 108 + bloomP * 176, pal, (0.28 + 0.54 * bloomP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.translate(cx, cy);
      ctx.rotate(localT * 0.22);
      const sz = 44 + bloomP * 58;
      // Interlocking 8-point Cordoban turquoise & lapis zellige star squares
      ctx.fillStyle = "rgba(20, 145, 155, 0.86)";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.roundRect(-sz, -sz, sz * 2, sz * 2, 10);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "rgba(29, 78, 168, 0.86)";
      ctx.strokeStyle = "#FFF5D4";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.roundRect(-sz, -sz, sz * 2, sz * 2, 10);
      ctx.fill();
      ctx.stroke();

      // Inner gilded geometric medallion & 8 luminous compass petals
      ctx.fillStyle = "#FFF8DC";
      ctx.beginPath();
      ctx.arc(0, 0, 18 + bloomP * 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "symbolic_silver_ewer_purification": {
      const pourP = smoothstep(clamp01((p - 0.06) / 0.72));
      const basinY = groundY - 46;
      drawSoftGlow(ctx, cx, basinY - 56, 98 + pourP * 168, pal, (0.28 + 0.52 * pourP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved marble courtyard basin
      ctx.fillStyle = "#DFD8CA";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cx, basinY, 134, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 2, 114, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sculpted silver rosewater ewer tilted smoothly in mid-air above basin
      const ex = cx - 86;
      const ey = basinY - 142;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(0.24 + pourP * 0.48);
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 14, 28, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-10, -40, 20, 28, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(18, -10);
      ctx.quadraticCurveTo(56, -42, 66, -14);
      ctx.stroke();
      ctx.restore();

      // Crystal rosewater stream & C∞ concentric ripples
      if (pourP > 0.04) {
        ctx.strokeStyle = `rgba(218, 252, 255, ${(0.45 + 0.46 * pourP).toFixed(3)})`;
        ctx.lineWidth = 6.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex + 66, ey - 14);
        ctx.quadraticCurveTo(cx - 2, ey + 44, cx + 6, basinY - 2);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const u = (((localT * 0.78 + i * 0.25) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        ctx.strokeStyle = `rgba(232, 252, 255, ${(sU * sU * (0.36 + 0.52 * pourP)).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx + 6, basinY - 2, 16 + u * 88, 4 + u * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * pourP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "share_hospitality_honey_milk_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 126 + barakah * 112, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Brass hospitality salver + warm gilded milk-and-honey chalice
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bx, by + 13, 24, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.moveTo(bx - 16, by - 9);
      ctx.lineTo(bx + 16, by - 9);
      ctx.quadraticCurveTo(bx + 12, by + 12, bx, by + 12);
      ctx.quadraticCurveTo(bx - 12, by + 12, bx - 16, by - 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FCD34D";
      ctx.beginPath();
      ctx.ellipse(bx, by - 9, 15, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.76 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + (i - 1) * 9 + Math.sin(localT * 2.5 + i * 1.9) * 5;
        const sy = by - 16 - su * 54;
        ctx.strokeStyle = `rgba(255, 252, 236, ${(sSin * sSin * 0.74).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 7);
        ctx.quadraticCurveTo(sx + 5, sy, sx - 2, sy - 8);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 248 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_courtyard_olive_brazier": {
      const approach = smoothstep(clamp01(p / 0.32));
      const igniteP = smoothstep(clamp01((p - 0.30) / 0.40));
      const riseP = smoothstep(clamp01((p - 0.72) / 0.24));
      const actorX = lerp(cx - 160, cx - 54, approach);
      const brazierX = cx + 74;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.26) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.0);
      const stoopRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 16, igniteP * (1 - riseP * 0.65)),
        torsoLean: lerp(0.06, 0.28, igniteP * (1 - riseP * 0.65)),
        headTilt: lerp(0.06, 0.22, igniteP * (1 - riseP * 0.65)),
        lShoulder: 0.40,
        lElbow: 0.58,
        rShoulder: lerp(0.38, 1.06, igniteP) - riseP * 0.34,
        rElbow: 0.42,
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.35),
      };
      const actorRig = blendPoseRig(stoopRig, walkRig, walkBlend);
      const flamePulse = 0.86 + 0.14 * Math.sin(localT * 4.6);

      drawSoftGlow(ctx, brazierX, groundY - 82, 92 + igniteP * 145 * flamePulse, pal, (0.16 + 0.44 * igniteP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Pierced brass tripod olive-wood brazier
      ctx.fillStyle = "#92400E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(brazierX - 38, groundY - 68);
      ctx.lineTo(brazierX + 38, groundY - 68);
      ctx.lineTo(brazierX + 26, groundY - 26);
      ctx.lineTo(brazierX - 26, groundY - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(brazierX - 22, groundY - 26);
      ctx.lineTo(brazierX - 30, groundY);
      ctx.moveTo(brazierX + 22, groundY - 26);
      ctx.lineTo(brazierX + 30, groundY);
      ctx.stroke();

      if (igniteP > 0.02) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.moveTo(brazierX, groundY - 68 - 56 * igniteP * flamePulse);
        ctx.quadraticCurveTo(brazierX + 20, groundY - 92, brazierX, groundY - 68);
        ctx.quadraticCurveTo(brazierX - 20, groundY - 92, brazierX, groundY - 68 - 56 * igniteP * flamePulse);
        ctx.fill();

        for (let i = 0; i < 5; i++) {
          const eu = (((localT * 0.72 + i * 0.20) % 1) + 1) % 1;
          const eSin = Math.sin(eu * Math.PI);
          ctx.fillStyle = `rgba(255, 236, 152, ${(eSin * eSin * igniteP * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(brazierX + Math.sin(localT * 2.4 + i * 1.7) * 24, groundY - 104 - eu * 110, 2.4 + eSin * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, brazierX, groundY, 240 * (0.28 + 0.72 * igniteP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_astrolabe_meridian_rose": {
      const bloomP = smoothstep(clamp01((p - 0.12) / 0.76));
      const cy = groundY - 205;
      const rot = localT * 0.22;
      drawSoftGlow(ctx, cx, cy, 136 + bloomP * 140, pal, (0.22 + 0.44 * bloomP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.translate(cx, cy);
      // Outer brass astrolabe degree rings
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, 128 * (0.55 + 0.45 * bloomP), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 92 * (0.55 + 0.45 * bloomP), 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(rot);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rIn = 34 * (0.55 + 0.45 * bloomP);
        const rOut = 122 * (0.55 + 0.45 * bloomP);
        ctx.strokeStyle = i % 2 === 0 ? "#FEF3C7" : pal.accent;
        ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.0;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_pomegranate_courtyard_bloom": {
      const growP = smoothstep(clamp01((p - 0.10) / 0.76));
      const basinY = groundY - 26;
      drawSoftGlow(ctx, cx, basinY - 96, 124 + growP * 136, pal, (0.20 + 0.42 * growP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Stone courtyard fountain basin
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 122, basinY - 22, 244, 48, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 22, 108, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flourishing pomegranate bough rising above courtyard stone rim
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 6.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 64, basinY - 22);
      ctx.quadraticCurveTo(cx - 18, basinY - 94 * (0.4 + 0.6 * growP), cx + 48, basinY - 146 * (0.4 + 0.6 * growP));
      ctx.stroke();

      // Emerald leaves & glowing crimson pomegranate blossoms
      for (let i = 0; i < 4; i++) {
        const u = 0.25 + i * 0.22;
        const bx = lerp(cx - 56, cx + 44, u);
        const by = lerp(basinY - 38, basinY - 142 * (0.4 + 0.6 * growP), u);
        ctx.fillStyle = "#16A34A";
        ctx.beginPath();
        ctx.ellipse(bx - 16, by - 4, 18 * (0.45 + 0.55 * growP), 8, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.arc(bx + 12, by - 12, (6 + 7 * growP) * (0.88 + 0.12 * Math.sin(localT * 3.0 + i)), 0, Math.PI * 2);
        ctx.fill();
      }

      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.85 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(224, 252, 255, ${(rSin * rSin * (0.35 + 0.55 * growP)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 22, 18 + ru * 82, 4 + ru * 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 265 * (0.28 + 0.72 * growP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "lower_sanctuary_chandelier_chain": {
      const pullP = smoothstep(clamp01((p - 0.08) / 0.62));
      const sway = Math.sin(localT * 1.55) * 6;
      const actorPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 7, pullP),
        torsoLean: lerp(-0.04, 0.08, pullP),
        headTilt: lerp(-0.22, -0.10, pullP),
        lShoulder: lerp(1.38, 0.84, pullP),
        lElbow: lerp(0.32, 0.56, pullP),
        rShoulder: lerp(1.48, 0.92, pullP),
        rElbow: lerp(0.28, 0.52, pullP),
      };
      drawArticulatedKinematicsPerson(ctx, {
        x: cx - 54,
        groundY,
        scale: 1.04,
        facing: 1,
        rig: actorPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const chX = cx + 52 + sway;
      const chY = groundY - 310 + pullP * 78;
      drawSoftGlow(ctx, chX, chY + 12, 92 + pullP * 135, pal, (0.30 + 0.52 * pullP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#E5B454";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 10, groundY - 460);
      ctx.lineTo(cx - 10, groundY - 210 + pullP * 54);
      ctx.moveTo(chX - sway, groundY - 460);
      ctx.quadraticCurveTo(chX - sway * 0.4, (groundY - 460 + chY) * 0.5, chX, chY - 24);
      ctx.stroke();

      ctx.fillStyle = "#D49B35";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(chX, chY - 12, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(chX, chY + 10, 48, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (let i = -2; i <= 2; i++) {
        const flick = 0.84 + 0.16 * Math.sin(localT * 4.2 + i * 1.3);
        ctx.fillStyle = `rgba(255, 248, 206, ${(0.92 * flick).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(chX + i * 19, chY + 3, 4.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx + 18, groundY, 260 * (0.28 + 0.72 * pullP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_honey_milk_goblet_brother": {
      const offerP = smoothstep(clamp01((p - 0.06) / 0.46));
      const receiveP = smoothstep(clamp01((p - 0.36) / 0.44));
      const giverPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.05, 0.15, offerP),
        headTilt: lerp(0.04, 0.08, offerP),
        lShoulder: lerp(0.32, 0.72, offerP),
        lElbow: lerp(0.60, 0.46, offerP),
        rShoulder: lerp(0.42, 0.96, offerP),
        rElbow: lerp(0.58, 0.38, offerP),
      };
      const receiverPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.14, receiveP),
        headTilt: lerp(0.04, 0.08, receiveP),
        lShoulder: lerp(0.20, 0.66, receiveP),
        lElbow: lerp(0.54, 0.50, receiveP),
        rShoulder: lerp(0.26, 0.90, receiveP),
        rElbow: lerp(0.56, 0.42, receiveP),
      };
      drawArticulatedKinematicsPerson(ctx, {
        x: lerp(cx - 126, cx - 80, offerP),
        groundY,
        scale: 1.02,
        facing: 1,
        rig: giverPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: cx + 90,
        groundY,
        scale: 1.02,
        facing: -1,
        rig: receiverPose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      const gx = lerp(cx - 24, cx + 24, receiveP);
      const gy = groundY - 154 - Math.sin(receiveP * Math.PI) * 16;
      drawSoftGlow(ctx, gx, gy - 8, 72 + receiveP * 116, pal, (0.28 + 0.52 * receiveP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(gx - 16, gy - 16);
      ctx.quadraticCurveTo(gx - 13, gy + 6, gx, gy + 9);
      ctx.quadraticCurveTo(gx + 13, gy + 6, gx + 16, gy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(gx - 3, gy + 9, 6, 13, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(gx, gy + 24, 12, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 16, 14.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const u = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        ctx.strokeStyle = `rgba(255, 248, 224, ${(sU * sU * 0.76).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(gx + (i - 1) * 7, gy - 20 - u * 30);
        ctx.quadraticCurveTo(gx + (i - 1) * 7 + 5, gy - 28 - u * 30, gx + (i - 1) * 7 - 2, gy - 36 - u * 30);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 260 * (0.28 + 0.72 * receiveP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_brass_chandelier_constellation": {
      const bloomP = smoothstep(clamp01((p - 0.06) / 0.72));
      const sway = Math.sin(localT * 1.15) * 8;
      const chX = cx + sway;
      const chY = groundY - 300 + bloomP * 56;
      drawSoftGlow(ctx, chX, chY + 18, 110 + bloomP * 185, pal, (0.30 + 0.56 * bloomP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Central braided suspension chain from dome apex
      ctx.strokeStyle = "#E5B454";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 520);
      ctx.quadraticCurveTo(cx + sway * 0.4, (groundY - 520 + chY) * 0.5, chX, chY - 46);
      ctx.stroke();

      // Three-tier grand Ottoman/Andalusian brass chandelier rings
      const tiers = [
        { yOff: -34, rx: 38, ry: 10, lamps: 3 },
        { yOff: 0, rx: 72, ry: 16, lamps: 5 },
        { yOff: 38, rx: 108, ry: 22, lamps: 7 },
      ];
      for (const tier of tiers) {
        ctx.strokeStyle = "#F5C76B";
        ctx.lineWidth = 4.0;
        ctx.beginPath();
        ctx.ellipse(chX, chY + tier.yOff, tier.rx, tier.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < tier.lamps; k++) {
          const ang = (k / tier.lamps) * Math.PI * 2 + localT * 0.16;
          const lx = chX + Math.cos(ang) * tier.rx;
          const ly = chY + tier.yOff + Math.sin(ang) * tier.ry;
          const flick = 0.80 + 0.20 * Math.sin(localT * 3.8 + k * 1.4);
          ctx.fillStyle = `rgba(255, 248, 206, ${(bloomP * 0.94 * flick).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(lx, ly - 8, 4.5, 9.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 285 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.52 * sceneAlpha);
      break;
    }

    case "symbolic_sadaqah_grain_abundance": {
      const growP = smoothstep(clamp01((p - 0.06) / 0.74));
      const baseY = groundY - 32;
      drawSoftGlow(ctx, cx, baseY - 120, 96 + growP * 176, pal, (0.28 + 0.54 * growP) * sceneAlpha);

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Brass sa' measure vessel grounded at base
      ctx.fillStyle = "#D99B2E";
      ctx.strokeStyle = "#FFF4CC";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.roundRect(cx - 42, baseY - 46, 84, 52, 8);
      ctx.fill();
      ctx.stroke();

      // Seven rising golden grain stalks fanning symmetrically (Surah Al-Baqarah 2:261 metaphor)
      for (let i = -3; i <= 3; i++) {
        const sway = Math.sin(localT * 1.35 + i * 0.7) * 7 * growP;
        const tipX = cx + i * 38 * growP + sway;
        const tipY = baseY - 54 - (168 - Math.abs(i) * 18) * growP;
        ctx.strokeStyle = "#F5C76B";
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(cx + i * 6, baseY - 44);
        ctx.quadraticCurveTo(cx + i * 18 * growP, (baseY - 44 + tipY) * 0.52, tipX, tipY);
        ctx.stroke();

        // Sculpted golden wheat ear crown at each stalk tip
        if (growP > 0.14) {
          for (let g = 0; g < 4; g++) {
            const gy = tipY + g * 10;
            ctx.fillStyle = `rgba(255, 236, 152, ${(0.45 + 0.50 * growP).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(tipX - 5, gy, 4.2, 7.2, -0.35, 0, Math.PI * 2);
            ctx.ellipse(tipX + 5, gy, 4.2, 7.2, 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * growP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "share_hospitality_tea_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 114, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bx, by + 13, 26, 6.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(bx - 12, by - 11);
      ctx.lineTo(bx + 12, by - 11);
      ctx.quadraticCurveTo(bx + 8, by, bx + 11, by + 11);
      ctx.lineTo(bx - 11, by + 11);
      ctx.quadraticCurveTo(bx - 8, by, bx - 12, by - 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.ellipse(bx, by - 11, 11, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.78 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + (i - 1) * 8 + Math.sin(localT * 2.4 + i * 1.7) * 5;
        const sy = by - 18 - su * 50;
        ctx.strokeStyle = `rgba(255, 250, 230, ${(sSin * sSin * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 270 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "tend_courtyard_olive_qandil": {
      const reachP = smoothstep(clamp01((p - 0.12) / 0.48));
      const glowP = smoothstep(clamp01((p - 0.38) / 0.46));
      const sway = Math.sin(localT * 2.0) * 6;
      const actorX = cx - 64;
      const lampX = cx + 52 + sway;
      const lampY = groundY - 260;

      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: lerp(0.03, -0.07, reachP),
        headTilt: lerp(0.02, -0.25, reachP),
        lShoulder: lerp(0.24, 0.46, reachP),
        lElbow: 0.62,
        rShoulder: lerp(0.30, 1.88, reachP),
        rElbow: lerp(0.56, 0.28, reachP),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };

      drawSoftGlow(ctx, lampX, lampY, 104 + glowP * 142, pal, (0.22 + 0.46 * glowP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx + 52, lampY - 165);
      ctx.quadraticCurveTo(cx + 52 + sway * 0.45, lampY - 82, lampX, lampY - 24);
      ctx.stroke();

      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(lampX - 24, lampY - 8);
      ctx.quadraticCurveTo(lampX, lampY - 34, lampX + 24, lampY - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.moveTo(lampX - 18, lampY - 8);
      ctx.lineTo(lampX + 18, lampY - 8);
      ctx.quadraticCurveTo(lampX + 12, lampY + 26, lampX, lampY + 32);
      ctx.quadraticCurveTo(lampX - 12, lampY + 26, lampX - 18, lampY - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const flameH = 12 + 8 * glowP + 2 * Math.sin(localT * 4.2);
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY + 4, 5.5 + 2 * glowP, flameH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 245 * (0.28 + 0.72 * glowP), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_kufic_vellum_scroll": {
      const unfurlP = smoothstep(clamp01((p - 0.08) / 0.74));
      const cy = groundY - 196;
      const halfW = lerp(34, 152, unfurlP);
      drawSoftGlow(ctx, cx, cy, 120 + unfurlP * 145, pal, (0.22 + 0.44 * unfurlP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#FEF3C7";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(cx - halfW, cy - 82, halfW * 2, 164, 10);
      ctx.fill();
      ctx.stroke();

      for (const side of [-1, 1]) {
        const rx = cx + side * halfW;
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.roundRect(rx - 10, cy - 96, 20, 192, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(rx, cy - 102, 8, 0, Math.PI * 2);
        ctx.arc(rx, cy + 102, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (unfurlP > 0.12) {
        const lineW = (halfW - 26) * 2 * smoothstep(clamp01((unfurlP - 0.12) / 0.72));
        ctx.strokeStyle = "#B45309";
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        for (let row = -1; row <= 1; row++) {
          const ry = cy + row * 34;
          ctx.beginPath();
          ctx.moveTo(cx - lineW * 0.5, ry);
          ctx.lineTo(cx + lineW * 0.5, ry);
          ctx.stroke();
        }
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(cx, cy, 12 * unfurlP, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let m = 0; m < 6; m++) {
        const mu = (((localT * 0.52 + m * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = cx + (m - 2.5) * 48 + Math.sin(localT * 1.9 + m) * 12;
        const my = cy + 40 - mu * 190;
        ctx.fillStyle = `rgba(255, 240, 174, ${(mSin * mSin * 0.76 * unfurlP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.5 + mSin * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 265 * (0.28 + 0.72 * unfurlP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_sabil_marble_arch_spring": {
      const flowP = smoothstep(clamp01((p - 0.10) / 0.74));
      const basinY = groundY - 26;
      drawSoftGlow(ctx, cx, basinY - 120, 124 + flowP * 144, pal, (0.20 + 0.44 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 116, basinY - 18);
      ctx.lineTo(cx - 116, basinY - 168);
      ctx.quadraticCurveTo(cx, basinY - 262, cx + 116, basinY - 168);
      ctx.lineTo(cx + 116, basinY - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.moveTo(cx - 76, basinY - 22);
      ctx.lineTo(cx - 76, basinY - 152);
      ctx.quadraticCurveTo(cx, basinY - 222, cx + 76, basinY - 152);
      ctx.lineTo(cx + 76, basinY - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.roundRect(cx - 128, basinY - 24, 256, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#14B8A6";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 24, 112, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(cx, basinY - 134, 12, 0, Math.PI * 2);
      ctx.fill();

      if (flowP > 0.04) {
        const streamGrad = ctx.createLinearGradient(cx, basinY - 128, cx, basinY - 24);
        streamGrad.addColorStop(0, "rgba(224, 254, 255, 0.94)");
        streamGrad.addColorStop(1, "rgba(45, 212, 191, 0.72)");
        ctx.strokeStyle = streamGrad;
        ctx.lineWidth = 6 + 4 * flowP;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, basinY - 128);
        ctx.lineTo(cx + Math.sin(localT * 4.5) * 2.5, basinY - 128 + flowP * 104);
        ctx.stroke();
      }

      for (let r = 0; r < 4; r++) {
        const ru = (((localT * 0.82 + r * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(204, 251, 241, ${(rSin * rSin * (0.35 + 0.55 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 24, 16 + ru * 90, 4 + ru * 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_hospitality_fig_platter_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.86, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 16;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 126 + barakah * 112, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Hammered brass hospitality platter + ripe figs & walnuts
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bx, by + 10, 30, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const [dx, dy, r, col] of [
        [-11, 2, 6.2, "#6B21A8"],
        [0, -3, 6.8, "#581C87"],
        [11, 2, 6.2, "#6B21A8"],
        [-5, 4, 4.4, "#B45309"],
        [6, 4, 4.4, "#B45309"],
      ] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx + dx, by + dy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      for (let i = 0; i < 3; i++) {
        const wu = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const wSin = Math.sin(wu * Math.PI);
        const wx = bx + (i - 1) * 9 + Math.sin(localT * 2.4 + i * 1.7) * 5;
        const wy = by - 14 - wu * 46;
        ctx.strokeStyle = `rgba(255, 250, 224, ${(wSin * wSin * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy + 5);
        ctx.quadraticCurveTo(wx + 4, wy, wx - 2, wy - 6);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "carve_sandstone_rosette_niche": {
      const brace = smoothstep(clamp01((p - 0.08) / 0.28));
      const carveP = smoothstep(clamp01((p - 0.28) / 0.56));
      const tapOsc = Math.sin(carveP * Math.PI * 3.0) * 0.14 * Math.sin(carveP * Math.PI);
      const actorX = lerp(cx - 118, cx - 54, brace);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 6, brace),
        torsoLean: lerp(0.04, 0.16, brace),
        headTilt: lerp(0.03, 0.12, brace),
        lShoulder: lerp(0.24, 0.64, brace),
        lElbow: lerp(0.56, 0.58, brace),
        rShoulder: lerp(0.28, 0.72, brace) + tapOsc,
        rElbow: lerp(0.56, 0.62, brace) - tapOsc * 0.7,
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.35),
      };
      const slabX = cx + 82;
      const slabY = groundY - 126;

      drawSoftGlow(ctx, slabX, slabY, 118 + carveP * 92, pal, (0.20 + 0.38 * carveP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B08E5F";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(slabX - 44, slabY - 54, 88, 108, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7D623F";
      ctx.fillRect(slabX - 20, slabY + 54, 40, Math.max(12, groundY - (slabY + 54)));

      ctx.strokeStyle = `rgba(255, 246, 194, ${(0.36 + 0.60 * carveP).toFixed(3)})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      const rOut = 32;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + carveP * 0.24;
        const r = i % 2 === 0 ? rOut : rOut * 0.54;
        const px = slabX + Math.cos(a) * r;
        const py = slabY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const mu = (((localT * 0.85 + i * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = slabX - 18 + Math.sin(localT * 2.2 + i * 1.8) * 22;
        const my = slabY + mu * 74;
        ctx.fillStyle = `rgba(255, 242, 184, ${(mSin * mSin * (0.30 + 0.58 * carveP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.2 + mSin * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, slabX, groundY, 250 * (0.28 + 0.72 * carveP), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_ceramic_qandil_constellation": {
      const bloomP = smoothstep(clamp01((p - 0.10) / 0.76));
      const pulse = 0.86 + 0.14 * Math.sin(localT * 3.1);
      const qy = groundY - 196;
      drawSoftGlow(ctx, cx, qy - 10, 134 + bloomP * 140, pal, (0.22 + 0.46 * bloomP * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Brass hanging chain + glazed cobalt ceramic mosque qandil
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, qy - 165);
      ctx.lineTo(cx, qy - 46);
      ctx.stroke();

      ctx.fillStyle = "#1D4ED8";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(cx, qy, 44, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#FCD34D";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 40, qy);
      ctx.lineTo(cx + 40, qy);
      ctx.stroke();

      // Starlight vault rays radiating around glazed qandil
      ctx.translate(cx, qy);
      ctx.rotate(localT * 0.16);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rIn = 58 * (0.6 + 0.4 * bloomP);
        const rOut = 148 * (0.52 + 0.48 * bloomP);
        ctx.strokeStyle = i % 2 === 0 ? "#FEF3C7" : "#93C5FD";
        ctx.lineWidth = i % 2 === 0 ? 2.8 : 1.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 275 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "symbolic_citrus_courtyard_fountain": {
      const flowP = smoothstep(clamp01((p - 0.10) / 0.76));
      const basinY = groundY - 28;
      drawSoftGlow(ctx, cx, basinY - 96, 128 + flowP * 136, pal, (0.20 + 0.42 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Octagonal marble courtyard fountain rim
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 128, basinY - 24, 256, 52, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 24, 112, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Twin shimmering fountain arcs
      ctx.strokeStyle = `rgba(224, 252, 255, ${(0.45 + 0.50 * flowP).toFixed(3)})`;
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      for (const dir of [-1, 1] as const) {
        ctx.beginPath();
        ctx.moveTo(cx, basinY - 28);
        ctx.quadraticCurveTo(cx + dir * 42, basinY - 126 * (0.4 + 0.6 * flowP), cx + dir * 82, basinY - 26);
        ctx.stroke();
      }

      // Flanking courtyard citrus boughs with glowing oranges & white blossoms
      for (const dir of [-1, 1] as const) {
        const bx = cx + dir * 138;
        ctx.fillStyle = "#15803D";
        ctx.beginPath();
        ctx.arc(bx, basinY - 92, 34 * (0.55 + 0.45 * flowP), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FB923C";
        ctx.beginPath();
        ctx.arc(bx - dir * 10, basinY - 94, 7.5 * (0.6 + 0.4 * flowP), 0, Math.PI * 2);
        ctx.arc(bx + dir * 12, basinY - 82, 6.5 * (0.6 + 0.4 * flowP), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFBEB";
        ctx.beginPath();
        ctx.arc(bx, basinY - 106, 4.5 * (0.5 + 0.5 * flowP), 0, Math.PI * 2);
        ctx.fill();
      }

      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.85 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(224, 252, 255, ${(rSin * rSin * (0.35 + 0.55 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 24, 18 + ru * 86, 4 + ru * 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_cardamom_qahwa_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 116, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Curved brass dallah & finjan hospitality tray transferred between brothers
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(bx, by + 10, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Finjan porcelain cup & brass dallah silhouette
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.moveTo(bx + 6, by - 4);
      ctx.lineTo(bx + 18, by - 4);
      ctx.lineTo(bx + 15, by + 8);
      ctx.lineTo(bx + 9, by + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.ellipse(bx - 10, by - 4, 9, 12, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + 10 + (i - 1) * 6 + Math.sin(localT * 2.4 + i) * 4;
        const sy = by - 10 - su * 44;
        ctx.strokeStyle = `rgba(255, 248, 224, ${(sSin * sSin * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 5);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 6);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 245 * (0.25 + 0.75 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_sanctuary_lantern_winch": {
      const reach = smoothstep(clamp01((p - 0.08) / 0.28));
      const hoist = smoothstep(clamp01((p - 0.28) / 0.58));
      const pull = Math.sin(hoist * Math.PI * 2) * 0.14;
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 6, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.02, -0.09, hoist),
        headTilt: lerp(0.0, -0.22, hoist),
        lShoulder: lerp(0.24, 0.96, reach) - pull,
        lElbow: lerp(0.54, 0.42, reach),
        rShoulder: lerp(0.32, 1.18, reach) + pull,
        rElbow: lerp(0.52, 0.36, reach),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.4),
      };
      const ax = cx - 64;
      const sk = computeSkeleton(ax, groundY, 1.06, 1, rig);
      const postX = cx + 52;
      const lanX = postX + 36 + Math.sin(localT * 1.8) * 6;
      const lanY = lerp(groundY - 196, groundY - 294, hoist);

      drawSoftGlow(ctx, lanX, lanY, 110 + hoist * 124, pal, (0.22 + 0.42 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: ax,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Limestone winch post
      ctx.fillStyle = "#D6CFC0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 12, groundY - 332, 24, 332);
      ctx.strokeRect(postX - 12, groundY - 332, 24, 332);
      ctx.beginPath();
      ctx.moveTo(postX, groundY - 324);
      ctx.lineTo(postX + 42, groundY - 324);
      ctx.stroke();

      // Winch rope & ascending brass lantern
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sk.rHand.x, sk.rHand.y);
      ctx.lineTo(postX, groundY - 168);
      ctx.lineTo(postX + 36, groundY - 324);
      ctx.lineTo(lanX, lanY - 18);
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.roundRect(lanX - 16, lanY - 14, 32, 34, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(lanX - 20, lanY - 14);
      ctx.quadraticCurveTo(lanX, lanY - 36, lanX + 20, lanY - 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lanX, groundY, 240 * (0.28 + 0.72 * hoist), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_cypress_courtyard_dawn": {
      const dawnP = smoothstep(clamp01((p - 0.08) / 0.78));
      const sway = Math.sin(localT * 1.7) * 8;
      const baseY = groundY - 22;
      drawSoftGlow(ctx, cx, baseY - 175, 140 + dawnP * 165, pal, (0.22 + 0.44 * dawnP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Feathered rising dawn sunbeams behind sanctuary cypress (0-alpha top & bottom -> zero hard edge!)
      ctx.globalCompositeOperation = "screen";
      for (let i = -2; i <= 2; i++) {
        const bx = cx + i * 52;
        const rg = ctx.createLinearGradient(bx, baseY - 390, bx + i * 38, baseY + 10);
        rg.addColorStop(0, "rgba(255, 244, 188, 0)");
        rg.addColorStop(0.28, `rgba(255, 244, 188, ${(0.24 * dawnP).toFixed(3)})`);
        rg.addColorStop(0.72, `rgba(110, 231, 183, ${(0.14 * dawnP).toFixed(3)})`);
        rg.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(bx - 12, baseY - 390);
        ctx.lineTo(bx + 12, baseY - 390);
        ctx.lineTo(bx + i * 38 + 46, baseY + 10);
        ctx.lineTo(bx + i * 38 - 46, baseY + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      // Carved sandstone octagonal courtyard planter with molded rim & relief band
      const planterGrad = ctx.createLinearGradient(cx - 58, baseY - 58, cx + 58, baseY + 18);
      planterGrad.addColorStop(0, "#E7D3B0");
      planterGrad.addColorStop(0.55, "#CEB388");
      planterGrad.addColorStop(1, "#A6895B");
      ctx.fillStyle = planterGrad;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - 58, baseY - 58);
      ctx.lineTo(cx + 58, baseY - 58);
      ctx.lineTo(cx + 42, baseY + 18);
      ctx.lineTo(cx - 42, baseY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top molded stone lip & carved geometric relief line
      ctx.fillStyle = "#EFE0C4";
      ctx.beginPath();
      ctx.roundRect(cx - 64, baseY - 68, 128, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 244, 206, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 49, baseY - 32);
      ctx.lineTo(cx + 49, baseY - 32);
      ctx.stroke();

      // Sculpted layered emerald cypress silhouette rising in dawn light
      const h = 172 + dawnP * 96;
      const cypGrad = ctx.createLinearGradient(cx - 48, baseY - 68 - h, cx + 48, baseY - 68);
      cypGrad.addColorStop(0, "#10B981");
      cypGrad.addColorStop(0.45, "#047857");
      cypGrad.addColorStop(1, "#064E3B");
      ctx.fillStyle = cypGrad;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx + sway, baseY - 68 - h);
      ctx.bezierCurveTo(cx + 50 + sway * 0.5, baseY - 68 - h * 0.62, cx + 46, baseY - 92, cx, baseY - 68);
      ctx.bezierCurveTo(cx - 46, baseY - 92, cx - 50 + sway * 0.5, baseY - 68 - h * 0.62, cx + sway, baseY - 68 - h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle inner golden-emerald foliage core rib & sheen
      ctx.strokeStyle = `rgba(167, 243, 208, ${(0.34 + 0.28 * dawnP).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx + sway * 0.6, baseY - 68 - h * 0.86);
      ctx.quadraticCurveTo(cx + sway * 0.2, baseY - 68 - h * 0.42, cx, baseY - 72);
      ctx.stroke();

      // Floating emerald-gold dawn dew motes
      for (let m = 0; m < 7; m++) {
        const mu = (((localT * 0.45 + m * 0.143) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = cx + (m - 3) * 32 + Math.sin(localT * 1.9 + m) * 10;
        const my = baseY - 76 - mu * 225;
        ctx.fillStyle = `rgba(209, 250, 229, ${(mSin * mSin * (0.4 + 0.55 * dawnP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.6 + mSin * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * dawnP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_brass_dallah_barakah_hearth": {
      const warmP = smoothstep(clamp01((p - 0.08) / 0.76));
      const baseY = groundY - 34;
      drawSoftGlow(ctx, cx, baseY - 110, 130 + warmP * 155, pal, (0.22 + 0.45 * warmP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Low carved brass hospitality hearth tray with gilded double rim
      const trayGrad = ctx.createLinearGradient(cx - 108, baseY - 22, cx + 108, baseY + 22);
      trayGrad.addColorStop(0, "#78350F");
      trayGrad.addColorStop(0.5, "#B45309");
      trayGrad.addColorStop(1, "#78350F");
      ctx.fillStyle = trayGrad;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cx, baseY, 108, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 246, 204, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, baseY, 94, 16, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Curved brass rear handle on left of dallah
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 5.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 22, baseY - 122);
      ctx.bezierCurveTo(cx - 72, baseY - 118, cx - 74, baseY - 34, cx - 28, baseY - 24);
      ctx.stroke();

      // Sculpted brass dallah vessel with metallic shading & engraved bands
      const dallahGrad = ctx.createLinearGradient(cx - 42, baseY - 144, cx + 42, baseY - 8);
      dallahGrad.addColorStop(0, "#FBBF24");
      dallahGrad.addColorStop(0.45, "#D97706");
      dallahGrad.addColorStop(1, "#92400E");
      ctx.fillStyle = dallahGrad;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 32, baseY - 6);
      ctx.lineTo(cx - 24, baseY - 16);
      ctx.bezierCurveTo(cx - 46, baseY - 64, cx - 22, baseY - 118, cx - 12, baseY - 144);
      ctx.lineTo(cx + 12, baseY - 144);
      ctx.bezierCurveTo(cx + 22, baseY - 118, cx + 46, baseY - 64, cx + 24, baseY - 16);
      ctx.lineTo(cx + 32, baseY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Engraved ornamental waist band & vertical specular highlight
      ctx.strokeStyle = "rgba(255, 250, 224, 0.72)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx - 26, baseY - 76);
      ctx.quadraticCurveTo(cx, baseY - 68, cx + 26, baseY - 76);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 252, 232, 0.45)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 10, baseY - 124);
      ctx.quadraticCurveTo(cx - 18, baseY - 76, cx - 12, baseY - 28);
      ctx.stroke();

      // Graceful curved brass spout & crescent spire lid
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx + 24, baseY - 82);
      ctx.quadraticCurveTo(cx + 76, baseY - 128, cx + 88, baseY - 154);
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - 14, baseY - 144);
      ctx.quadraticCurveTo(cx, baseY - 190, cx + 14, baseY - 144);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Small porcelain finjan hospitality cup beside dallah on tray
      ctx.fillStyle = "#FFFBEB";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx + 50, baseY - 28);
      ctx.lineTo(cx + 74, baseY - 28);
      ctx.lineTo(cx + 68, baseY - 6);
      ctx.lineTo(cx + 56, baseY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rising golden aromatic cardamom steam ribbons
      for (let s = 0; s < 4; s++) {
        const su = (((localT * 0.46 + s * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = cx + 48 + (s - 1.5) * 26;
        const sy = baseY - 156 - su * 136;
        ctx.strokeStyle = `rgba(255, 244, 198, ${(sSin * sSin * (0.42 + 0.50 * warmP)).toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 28);
        ctx.bezierCurveTo(
          sx + Math.sin(localT * 2.2 + s) * 16,
          sy + 10,
          sx - Math.sin(localT * 2.2 + s) * 14,
          sy - 10,
          sx + 6,
          sy - 28,
        );
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 268 * (0.28 + 0.72 * warmP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_pomegranate_goblet_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.86, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 16;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 126 + barakah * 112, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Chased silver hospitality tray + ruby pomegranate nectar goblet
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bx, by + 10, 30, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#BE123C";
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - 14);
      ctx.lineTo(bx + 11, by - 14);
      ctx.lineTo(bx + 7, by + 9);
      ctx.lineTo(bx - 7, by + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FDA4AF";
      ctx.beginPath();
      ctx.ellipse(bx, by - 14, 10.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const wu = (((localT * 0.76 + i * 0.333) % 1) + 1) % 1;
        const wSin = Math.sin(wu * Math.PI);
        const wx = bx + (i - 1) * 9 + Math.sin(localT * 2.2 + i * 1.5) * 4.5;
        const wy = by - 18 - wu * 44;
        ctx.fillStyle = `rgba(255, 241, 242, ${(wSin * wSin * 0.76).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(wx, wy, 2.0 + wSin * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "inlay_mother_of_pearl_rahle_craft": {
      const brace = smoothstep(clamp01((p - 0.08) / 0.28));
      const inlayP = smoothstep(clamp01((p - 0.28) / 0.56));
      const tapOsc = Math.sin(inlayP * Math.PI * 3.0) * 0.14 * Math.sin(inlayP * Math.PI);
      const actorX = lerp(cx - 118, cx - 54, brace);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, brace),
        torsoLean: lerp(0.04, 0.20, brace),
        headTilt: lerp(0.03, 0.16, brace),
        lShoulder: lerp(0.24, 0.64, brace),
        lElbow: lerp(0.56, 0.54, brace),
        rShoulder: lerp(0.28, 0.76, brace) + tapOsc,
        rElbow: lerp(0.56, 0.58, brace) - tapOsc * 0.7,
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.35),
      };
      const rx = cx + 86;
      const ry = groundY;

      drawSoftGlow(ctx, rx, ry - 86, 118 + inlayP * 92, pal, (0.20 + 0.38 * inlayP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Walnut floor plinth & X-frame Quran rahle
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(rx - 36, ry - 14, 72, 14);
      ctx.strokeRect(rx - 36, ry - 14, 72, 14);
      ctx.beginPath();
      ctx.moveTo(rx - 28, ry - 14);
      ctx.lineTo(rx + 34, ry - 114);
      ctx.lineTo(rx + 22, ry - 120);
      ctx.lineTo(rx - 36, ry - 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx + 28, ry - 14);
      ctx.lineTo(rx - 34, ry - 114);
      ctx.lineTo(rx - 22, ry - 120);
      ctx.lineTo(rx + 36, ry - 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Luminous mother-of-pearl geometric stars
      const shimmer = 0.72 + 0.28 * Math.sin(localT * 3.2);
      ctx.fillStyle = `rgba(240, 253, 250, ${((0.36 + 0.62 * inlayP) * shimmer).toFixed(3)})`;
      for (const [dx, dy, rad] of [[0, -68, 9], [-16, -90, 6.5], [16, -90, 6.5]] as const) {
        ctx.beginPath();
        ctx.moveTo(rx + dx, ry + dy - rad);
        ctx.lineTo(rx + dx + rad, ry + dy);
        ctx.lineTo(rx + dx, ry + dy + rad);
        ctx.lineTo(rx + dx - rad, ry + dy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, rx, groundY, 240 * (0.26 + 0.74 * inlayP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_mizan_balance_sanctuary": {
      const equilP = smoothstep(clamp01((p - 0.10) / 0.76));
      const pivotY = groundY - 216;
      const tilt = (1 - equilP) * 0.26 * Math.cos(localT * 2.1);
      drawSoftGlow(ctx, cx, pivotY, 134 + equilP * 138, pal, (0.22 + 0.42 * equilP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sanctuary horseshoe arch silhouette framing the golden balance
      ctx.strokeStyle = `rgba(245, 199, 107, ${(0.45 + 0.45 * equilP).toFixed(3)})`;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(cx - 138, groundY);
      ctx.lineTo(cx - 138, pivotY + 24);
      ctx.quadraticCurveTo(cx - 138, pivotY - 122, cx, pivotY - 134);
      ctx.quadraticCurveTo(cx + 138, pivotY - 122, cx + 138, pivotY + 24);
      ctx.lineTo(cx + 138, groundY);
      ctx.stroke();

      // Golden Mizan column & settling beam
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 32, groundY - 16, 64, 16);
      ctx.strokeRect(cx - 32, groundY - 16, 64, 16);
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 16);
      ctx.lineTo(cx, pivotY - 16);
      ctx.stroke();

      const lx = cx - Math.cos(tilt) * 86;
      const ly = pivotY - Math.sin(tilt) * 86;
      const rx = cx + Math.cos(tilt) * 86;
      const ry = pivotY + Math.sin(tilt) * 86;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();

      for (const [px, py] of [[lx, ly], [rx, ry]]) {
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 22, py + 66);
        ctx.moveTo(px, py);
        ctx.lineTo(px + 22, py + 66);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py + 66, 26, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * equilP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "symbolic_orange_blossom_fountain": {
      const flowP = smoothstep(clamp01((p - 0.10) / 0.76));
      const basinY = groundY - 30;
      drawSoftGlow(ctx, cx, basinY - 98, 128 + flowP * 136, pal, (0.20 + 0.42 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Scalloped Andalusian marble fountain rim
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 132, basinY - 26, 264, 56, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#7DD3FC";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 26, 114, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Silver fountain jets arching from central lotus finial
      ctx.strokeStyle = `rgba(240, 249, 255, ${(0.48 + 0.50 * flowP).toFixed(3)})`;
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      for (const dir of [-1, 1] as const) {
        ctx.beginPath();
        ctx.moveTo(cx, basinY - 34);
        ctx.quadraticCurveTo(cx + dir * 46, basinY - 134 * (0.4 + 0.6 * flowP), cx + dir * 88, basinY - 26);
        ctx.stroke();
      }

      // Flanking white orange-blossom petals floating softly around fountain
      for (let i = 0; i < 6; i++) {
        const pu = (((localT * 0.58 + i * 0.166) % 1) + 1) % 1;
        const pSin = Math.sin(pu * Math.PI);
        const angle = (i / 6) * Math.PI * 2 + localT * 0.35;
        const px = cx + Math.cos(angle) * (76 + pu * 48);
        const py = basinY - 56 - pu * 72;
        ctx.fillStyle = `rgba(255, 251, 235, ${(pSin * pSin * (0.35 + 0.55 * flowP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(px, py, 6.2, 3.2, angle, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.86 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(240, 253, 250, ${(rSin * rSin * (0.36 + 0.56 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 26, 18 + ru * 90, 4 + ru * 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_barley_broth_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.62) / 0.32));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.70, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 118, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Hammered copper barley broth bowl & rising aromatic steam ribbons
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(bx, by + 2, 18, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.ellipse(bx, by + 2, 16, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.70 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + (i - 1) * 7 + Math.sin(localT * 2.3 + i) * 4;
        const sy = by - 10 - su * 46;
        ctx.strokeStyle = `rgba(255, 248, 224, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 5);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 6);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 248 * (0.25 + 0.75 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "open_inlaid_qibla_compass_pedestal": {
      const lean = smoothstep(clamp01((p - 0.08) / 0.28));
      const open = smoothstep(clamp01((p - 0.32) / 0.52));
      const actorX = cx - 44 + open * 16;
      const pedX = cx + 68;
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4 + lean * 8,
        torsoLean: lerp(0.04, 0.22, lean) - open * 0.06,
        headTilt: lerp(0.04, 0.18, lean) - open * 0.10,
        lShoulder: lerp(0.28, 0.64, lean),
        lElbow: lerp(0.56, 0.46, lean),
        rShoulder: lerp(0.36, 0.88, lean),
        rElbow: lerp(0.54, 0.38, lean),
        breath: Math.sin(localT * 2.2) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, pedX, groundY - 126, 95 + open * 125, pal, (0.20 + 0.42 * open) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded inlaid walnut Qibla pedestal & open brass compass box
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(pedX - 20, groundY - 104, 40, 104);
      ctx.strokeRect(pedX - 20, groundY - 104, 40, 104);
      ctx.fillRect(pedX - 30, groundY - 112, 60, 10);
      ctx.strokeRect(pedX - 30, groundY - 112, 60, 10);

      ctx.fillStyle = "#D97706";
      ctx.fillRect(pedX - 22, groundY - 124, 44, 12);
      ctx.strokeRect(pedX - 22, groundY - 124, 44, 12);

      // Hinged lid opening smoothly & glowing Qibla meridian beam
      ctx.save();
      ctx.translate(pedX + 22, groundY - 124);
      ctx.rotate(-open * 1.2);
      ctx.fillStyle = "#B45309";
      ctx.fillRect(-44, -5, 44, 5);
      ctx.strokeRect(-44, -5, 44, 5);
      ctx.restore();

      if (open > 0.08) {
        ctx.strokeStyle = `rgba(254, 240, 138, ${(open * 0.78).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(pedX, groundY - 126);
        ctx.lineTo(pedX + 90 * open, groundY - 216 * open);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, pedX, groundY, 224 * (0.25 + 0.75 * open), 3, localT, pal, 0.40 * sceneAlpha);
      break;
    }

    case "symbolic_amber_mihrab_qandil_bloom": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const sway = Math.sin(localT * 1.9) * 8;
      const lx = cx + sway;
      const ly = groundY - 228;
      drawSoftGlow(ctx, lx, ly, 120 + bloom * 170, pal, (0.26 + 0.48 * bloom) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Pointed sanctuary mihrab arch framing the hanging amber qandil
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(cx - 126, groundY);
      ctx.lineTo(cx - 126, groundY - 260);
      ctx.quadraticCurveTo(cx - 120, groundY - 390, cx, groundY - 430);
      ctx.quadraticCurveTo(cx + 120, groundY - 390, cx + 126, groundY - 260);
      ctx.lineTo(cx + 126, groundY);
      ctx.stroke();

      // Brass suspension chain from arch keystone
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 424);
      ctx.lineTo(lx, ly - 32);
      ctx.stroke();

      // Amber glass qandil vessel with luminous flame core & concentric halos
      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 26, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const flameScale = 0.85 + 0.35 * bloom + 0.08 * Math.sin(localT * 4.5);
      ctx.fillStyle = "#FFFCE8";
      ctx.beginPath();
      ctx.ellipse(lx, ly - 4, 9 * flameScale, 16 * flameScale, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.42 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(255, 240, 178, ${(rSin * rSin * (0.28 + 0.46 * bloom)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(lx, ly, 46 + ru * 140, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 268 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_marble_sahn_rain_ripples": {
      const calm = smoothstep(clamp01((p - 0.06) / 0.80));
      drawSoftGlow(ctx, cx, groundY - 120, 140 + calm * 140, pal, (0.22 + 0.38 * calm) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Distant courtyard arcade silhouettes reflected in rainwater sahn
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      for (let a = -1; a <= 1; a++) {
        const ax = cx + a * 118;
        ctx.beginPath();
        ctx.moveTo(ax - 44, groundY - 26);
        ctx.lineTo(ax - 44, groundY - 150);
        ctx.quadraticCurveTo(ax, groundY - 210, ax + 44, groundY - 150);
        ctx.lineTo(ax + 44, groundY - 26);
        ctx.stroke();
      }

      // Falling silver-cyan mercy raindrops
      for (let d = 0; d < 9; d++) {
        const du = (((localT * 0.95 + d * 0.111) % 1) + 1) % 1;
        const dx = cx + ((d - 4) * 58) + Math.sin(d * 1.9) * 14;
        const dy = groundY - 340 + du * 320;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(Math.sin(du * Math.PI) * (0.35 + 0.45 * calm)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx - 4, dy + 22);
        ctx.stroke();
      }

      // Expanding concentric crystal marble sahn ripples
      for (let r = 0; r < 5; r++) {
        const ru = (((localT * 0.46 + r * 0.2) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        const rx = cx + (r - 2) * 74;
        ctx.strokeStyle = `rgba(125, 211, 252, ${(rSin * rSin * (0.38 + 0.48 * calm)).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(rx, groundY - 8, 22 + ru * 108, 4 + ru * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * calm), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_mint_tea_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 116, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(bx, by + 10, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.ellipse(bx - 10, by - 3, 9, 10, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#A7F3D0";
      ctx.beginPath();
      ctx.rect(bx + 6, by - 5, 11, 14);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + 11 + (i - 1) * 6 + Math.sin(localT * 2.4 + i) * 4;
        const sy = by - 10 - su * 44;
        ctx.strokeStyle = `rgba(210, 252, 232, ${(sSin * sSin * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 5);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 6);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_sanctuary_mabkhara_brazier": {
      const approach = clamp01(p / 0.36);
      const kindle = smoothstep(clamp01((p - 0.34) / 0.48));
      const actorX = lerp(cx - 146, cx - 56, smoothstep(approach));
      const walkBlend = 1 - smoothstep(clamp01((p - 0.30) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.0);
      const tendPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 14, kindle),
        torsoLean: lerp(0.06, 0.24, kindle),
        headTilt: lerp(0.06, 0.20, kindle),
        lShoulder: lerp(0.32, 0.64, kindle),
        lElbow: lerp(0.58, 0.48, kindle),
        rShoulder: lerp(0.46, 0.92, kindle),
        rElbow: lerp(0.54, 0.38, kindle),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.35),
      };
      const actorRig = blendPoseRig(tendPose, walkRig, walkBlend);
      const px = cx + 64;
      drawSoftGlow(ctx, px, groundY - 120, 120 + kindle * 136, pal, (0.20 + 0.42 * kindle) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#6B3A1E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(px - 22, groundY - 96, 44, 96);
      ctx.strokeRect(px - 22, groundY - 96, 44, 96);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(px - 18, groundY - 96);
      ctx.lineTo(px - 26, groundY - 130);
      ctx.lineTo(px + 26, groundY - 130);
      ctx.lineTo(px + 18, groundY - 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const su = (((localT * 0.56 + i * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = px + Math.sin(localT * 2.2 + i * 1.4) * 18;
        const sy = groundY - 138 - su * (96 + kindle * 76);
        ctx.strokeStyle = `rgba(255, 246, 208, ${(sSin * sSin * (0.36 + 0.54 * kindle)).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy + 12);
        ctx.quadraticCurveTo(sx + 8, sy, sx - 3, sy - 14);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, px, groundY, 224 * (0.28 + 0.72 * kindle), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_olive_bough_sunrise_canopy": {
      const dawnP = smoothstep(clamp01((p - 0.06) / 0.78));
      const baseY = groundY - 26;
      const sway = Math.sin(localT * 1.65) * 9;
      drawSoftGlow(ctx, cx, baseY - 175, 145 + dawnP * 165, pal, (0.24 + 0.46 * dawnP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sandstone terrace planter
      ctx.fillStyle = "#C9B08A";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 64, baseY - 58);
      ctx.lineTo(cx + 64, baseY - 58);
      ctx.lineTo(cx + 46, baseY + 14);
      ctx.lineTo(cx - 46, baseY + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sunlit olive trunk & spreading canopy boughs
      const h = 152 + dawnP * 76;
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 58);
      ctx.quadraticCurveTo(cx - 10, baseY - 58 - h * 0.52, cx + sway * 0.6, baseY - 58 - h);
      ctx.stroke();

      const clusters = [
        { dx: -52, dy: -58 - h * 0.76, r: 34 + dawnP * 14 },
        { dx: 50, dy: -58 - h * 0.80, r: 36 + dawnP * 14 },
        { dx: 0, dy: -58 - h * 1.02, r: 44 + dawnP * 18 },
      ];
      for (const c of clusters) {
        ctx.fillStyle = "#15803D";
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx + c.dx + sway, baseY + c.dy, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Rising dawn sunbeams & golden pollen glints
      for (let i = 0; i < 6; i++) {
        const pu = (((localT * 0.44 + i * 0.167) % 1) + 1) % 1;
        const pSin = Math.sin(pu * Math.PI);
        const px = cx + (i - 2.5) * 44 + Math.sin(localT * 1.9 + i) * 14;
        const py = baseY - 120 - pu * 170;
        ctx.fillStyle = `rgba(255, 246, 188, ${(pSin * pSin * (0.38 + 0.52 * dawnP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.8 + pSin * 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * dawnP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_brass_mabkhara_fragrant_mist": {
      const mistP = smoothstep(clamp01((p - 0.08) / 0.76));
      const baseY = groundY - 28;
      drawSoftGlow(ctx, cx, baseY - 148, 138 + mistP * 160, pal, (0.24 + 0.46 * mistP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Sculpted limestone & cedar pedestal with gilded cornice molding
      ctx.fillStyle = "#6B3A1E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.0;
      ctx.fillRect(cx - 40, baseY - 94, 80, 108);
      ctx.strokeRect(cx - 40, baseY - 94, 80, 108);
      ctx.fillStyle = "#92400E";
      ctx.fillRect(cx - 48, baseY - 102, 96, 10);
      ctx.strokeRect(cx - 48, baseY - 102, 96, 10);
      ctx.fillRect(cx - 48, baseY + 4, 96, 10);
      ctx.strokeRect(cx - 48, baseY + 4, 96, 10);

      // Ornate pierced brass mabkhara chalice with glowing ember arch cutouts
      const mGrad = ctx.createLinearGradient(cx - 44, baseY - 172, cx + 44, baseY - 102);
      mGrad.addColorStop(0, "#FBBF24");
      mGrad.addColorStop(0.5, "#D97706");
      mGrad.addColorStop(1, "#92400E");
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 32, baseY - 102);
      ctx.lineTo(cx - 50, baseY - 160);
      ctx.lineTo(cx + 50, baseY - 160);
      ctx.lineTo(cx + 32, baseY - 102);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (const ox of [-20, 0, 20]) {
        ctx.fillStyle = `rgba(255, 248, 214, ${(0.55 + 0.35 * mistP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + ox, baseY - 134, 5.5, Math.PI, 0);
        ctx.lineTo(cx + ox + 5.5, baseY - 122);
        ctx.lineTo(cx + ox - 5.5, baseY - 122);
        ctx.closePath();
        ctx.fill();
      }

      // Golden filigree halo behind incense plume
      ctx.strokeStyle = `rgba(255, 240, 178, ${(0.34 + 0.42 * mistP).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, baseY - 178, 56 + mistP * 38, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 5; s++) {
        const su = (((localT * 0.48 + s * 0.2) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = cx + (s - 2) * 24;
        const sy = baseY - 164 - su * 162;
        ctx.strokeStyle = `rgba(255, 248, 224, ${(sSin * sSin * (0.42 + 0.50 * mistP)).toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 24);
        ctx.bezierCurveTo(
          sx + Math.sin(localT * 2.1 + s) * 18,
          sy + 8,
          sx - Math.sin(localT * 2.1 + s) * 16,
          sy - 10,
          sx + 6,
          sy - 26,
        );
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * mistP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_chamomile_tea_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 116, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(bx, by + 10, 27, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#C2410C";
      ctx.beginPath();
      ctx.ellipse(bx - 10, by - 3, 9, 11, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.rect(bx + 6, by - 5, 11, 14);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.68 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = bx + 11 + (i - 1) * 6 + Math.sin(localT * 2.2 + i) * 4;
        const sy = by - 10 - su * 44;
        ctx.strokeStyle = `rgba(255, 248, 214, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 5);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 6);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "gild_mushaf_scriptorium_desk": {
      const approach = clamp01(p / 0.36);
      const gild = smoothstep(clamp01((p - 0.34) / 0.48));
      const actorX = lerp(cx - 144, cx - 54, smoothstep(approach));
      const walkBlend = 1 - smoothstep(clamp01((p - 0.30) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.0);
      const workPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 14, gild),
        torsoLean: lerp(0.06, 0.26, gild),
        headTilt: lerp(0.05, 0.24, gild),
        lShoulder: lerp(0.28, 0.68, gild),
        lElbow: lerp(0.56, 0.48, gild),
        rShoulder: lerp(0.36, 0.98, gild) + Math.sin(localT * 3.2) * 0.05 * gild,
        rElbow: lerp(0.54, 0.38, gild),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.35),
      };
      const actorRig = blendPoseRig(workPose, walkRig, walkBlend);
      const deskX = cx + 72;

      drawSoftGlow(ctx, deskX, groundY - 102, 118 + gild * 92, pal, (0.18 + 0.34 * gild) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.fillRect(deskX - 24, groundY - 86, 8, 86);
      ctx.fillRect(deskX + 16, groundY - 86, 8, 86);
      ctx.beginPath();
      ctx.moveTo(deskX - 34, groundY - 82);
      ctx.lineTo(deskX + 34, groundY - 98);
      ctx.lineTo(deskX + 34, groundY - 88);
      ctx.lineTo(deskX - 34, groundY - 72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF9E7";
      ctx.beginPath();
      ctx.moveTo(deskX - 24, groundY - 84);
      ctx.lineTo(deskX + 24, groundY - 96);
      ctx.lineTo(deskX + 18, groundY - 108);
      ctx.lineTo(deskX - 26, groundY - 94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 5; i++) {
        const u = (((localT * 0.50 + i * 0.20) % 1) + 1) % 1;
        const env = Math.sin(u * Math.PI);
        const mx = deskX + (i - 2) * 14 + Math.sin(localT * 2.1 + i) * 6;
        const my = groundY - 104 - u * 84;
        ctx.fillStyle = `rgba(255, 240, 158, ${(env * env * (0.35 + 0.55 * gild)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.2 + env * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, deskX, groundY, 210 * (0.28 + 0.72 * gild), 3, localT, pal, 0.40 * sceneAlpha);
      break;
    }

    case "symbolic_damascus_fanous_archway": {
      const glowP = smoothstep(clamp01((p - 0.14) / 0.68));
      const baseY = groundY;
      const sway = Math.sin(localT * 1.9) * 10;
      const fx = cx + sway;
      const fy = baseY - 224;
      const breath = 0.88 + 0.12 * Math.sin(localT * 3.8);

      drawSoftGlow(ctx, fx, fy, 154 + glowP * 130, pal, (0.26 + 0.44 * glowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Pointed Damascus sanctuary arch framing the hanging fanous
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx - 128, baseY);
      ctx.lineTo(cx - 128, baseY - 240);
      ctx.quadraticCurveTo(cx - 128, baseY - 352, cx, baseY - 388);
      ctx.quadraticCurveTo(cx + 128, baseY - 352, cx + 128, baseY - 240);
      ctx.lineTo(cx + 128, baseY);
      ctx.stroke();

      // Brass suspension chain + pierced Damascus fanous
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 386);
      ctx.lineTo(fx, fy - 42);
      ctx.stroke();

      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fx - 30, fy - 18);
      ctx.quadraticCurveTo(fx, fy - 52, fx + 30, fy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.moveTo(fx - 26, fy - 18);
      ctx.lineTo(fx + 26, fy - 18);
      ctx.lineTo(fx + 18, fy + 34);
      ctx.lineTo(fx - 18, fy + 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.ellipse(fx, fy + 6, 8 + 3 * glowP, (16 + 8 * glowP) * breath, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const eu = (((localT * 0.45 + i * 0.166) % 1) + 1) % 1;
        const eSin = Math.sin(eu * Math.PI);
        const ex = fx + Math.sin(localT * 1.8 + i * 1.7) * 44;
        const ey = fy - 20 - eu * 130;
        ctx.fillStyle = `rgba(255, 245, 192, ${(eSin * eSin * (0.35 + 0.55 * glowP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.0 + eSin * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.28 + 0.72 * glowP), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_travertine_sundial_meridian": {
      const sunP = smoothstep(clamp01((p - 0.14) / 0.68));
      const baseY = groundY;
      const dialY = baseY - 124;

      drawSoftGlow(ctx, cx, dialY - 26, 146 + sunP * 124, pal, (0.24 + 0.42 * sunP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Fluted travertine plinth
      ctx.fillStyle = "#D6C7AE";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.fillRect(cx - 28, dialY + 12, 56, baseY - (dialY + 12));
      ctx.strokeRect(cx - 28, dialY + 12, 56, baseY - (dialY + 12));
      ctx.fillRect(cx - 48, dialY, 96, 16);
      ctx.strokeRect(cx - 48, dialY, 96, 16);

      // Brass circular meridian plate & triangular gnomon
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(cx, dialY, 46, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 16, dialY);
      ctx.lineTo(cx + 24, dialY);
      ctx.lineTo(cx + 20, dialY - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sweeping golden solar meridian ray & glowing prayer-time markers
      const ang = lerp(-2.35, -0.78, sunP);
      ctx.strokeStyle = `rgba(255, 246, 188, ${(0.45 + 0.50 * sunP).toFixed(3)})`;
      ctx.lineWidth = 4.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + 20, dialY - 46);
      ctx.lineTo(cx + 20 + Math.cos(ang) * 165, dialY - 46 + Math.sin(ang) * 165);
      ctx.stroke();

      for (let m = 0; m < 5; m++) {
        const ma = -2.45 + (m / 4) * 1.75;
        const mx = cx + Math.cos(ma) * 98;
        const my = dialY - 24 + Math.sin(ma) * 98;
        const lit = 0.35 + 0.65 * Math.exp(-Math.pow((ma - ang) * 2.2, 2));
        ctx.fillStyle = `rgba(255, 248, 206, ${(lit * (0.4 + 0.6 * sunP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 4.2 + lit * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 268 * (0.28 + 0.72 * sunP), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "share_mint_tea_pistachio_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.68, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.86, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };

      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 16;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 126 + barakah * 112, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Chased brass tray + honeyed pistachio baklava & steaming crystal mint tea glass
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bx, by + 10, 32, 7.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(bx - 18, by - 3, 14, 11, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.fillRect(bx - 15, by - 5.5, 8, 3);

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(bx + 4, by - 14);
      ctx.lineTo(bx + 17, by - 14);
      ctx.lineTo(bx + 14, by + 9);
      ctx.lineTo(bx + 7, by + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const wu = (((localT * 0.78 + i * 0.333) % 1) + 1) % 1;
        const wSin = Math.sin(wu * Math.PI);
        const wx = bx + 10 + Math.sin(localT * 2.2 + i * 1.5) * 4.5;
        const wy = by - 18 - wu * 44;
        ctx.fillStyle = `rgba(255, 250, 232, ${(wSin * wSin * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(wx, wy, 2.0 + wSin * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "kindle_andalus_bronze_fanous_night": {
      const approach = smoothstep(clamp01((p - 0.06) / 0.28));
      const igniteP = smoothstep(clamp01((p - 0.28) / 0.52));
      const actorX = lerp(cx - 124, cx - 58, approach);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 10, approach) - igniteP * 4,
        torsoLean: lerp(0.04, 0.22, approach) - igniteP * 0.08,
        headTilt: lerp(0.03, 0.14, approach) - igniteP * 0.10,
        lShoulder: lerp(0.24, 0.56, approach),
        lElbow: lerp(0.56, 0.52, approach),
        rShoulder: lerp(0.28, 0.92, approach) - igniteP * 0.14,
        rElbow: lerp(0.56, 0.36, approach) + igniteP * 0.12,
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.35),
      };
      const fx = cx + 88;
      const pulse = 0.85 + 0.15 * Math.sin(localT * 3.1);
      drawSoftGlow(ctx, fx, groundY - 122, 118 + igniteP * 144, pal, (0.20 + 0.46 * igniteP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Limestone plinth + tall pierced bronze fanous
      ctx.fillStyle = "#78716C";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(fx - 28, groundY - 76, 56, 76);
      ctx.strokeRect(fx - 28, groundY - 76, 56, 76);

      ctx.fillStyle = "#92400E";
      ctx.beginPath();
      ctx.moveTo(fx - 20, groundY - 76);
      ctx.lineTo(fx - 25, groundY - 152);
      ctx.lineTo(fx + 25, groundY - 152);
      ctx.lineTo(fx + 20, groundY - 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 245, 196, ${((0.32 + 0.68 * igniteP) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(fx - 12, groundY - 140, 24, 48, 4);
      ctx.fill();

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(fx - 26, groundY - 152);
      ctx.quadraticCurveTo(fx, groundY - 188, fx + 26, groundY - 152);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Radiating golden starlight beams
      if (igniteP > 0.05) {
        ctx.globalCompositeOperation = "screen";
        ctx.strokeStyle = `rgba(255, 232, 148, ${(0.42 * igniteP * pulse).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        for (let r = 0; r < 8; r++) {
          const ang = (r / 8) * Math.PI * 2 + localT * 0.25;
          ctx.beginPath();
          ctx.moveTo(fx + Math.cos(ang) * 28, groundY - 116 + Math.sin(ang) * 28);
          ctx.lineTo(fx + Math.cos(ang) * (54 + 62 * igniteP), groundY - 116 + Math.sin(ang) * (54 + 62 * igniteP));
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, fx, groundY, 260 * (0.28 + 0.72 * igniteP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_waqf_illuminated_lectern": {
      const unfurlP = smoothstep(clamp01((p - 0.10) / 0.76));
      const lx = cx;
      const deskY = groundY - 146;
      drawSoftGlow(ctx, lx, deskY - 18, 128 + unfurlP * 136, pal, (0.20 + 0.44 * unfurlP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved cedar lectern base & column
      ctx.fillStyle = "#5A3820";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(lx - 20, deskY + 12, 40, groundY - (deskY + 12));
      ctx.strokeRect(lx - 20, deskY + 12, 40, groundY - (deskY + 12));
      ctx.fillRect(lx - 54, groundY - 18, 108, 18);
      ctx.strokeRect(lx - 54, groundY - 18, 108, 18);

      // Wide unrolling emerald-and-gold parchment scroll
      const halfSpan = 34 + 92 * unfurlP;
      ctx.fillStyle = "#FDF6E3";
      ctx.beginPath();
      ctx.roundRect(lx - halfSpan, deskY - 26, halfSpan * 2, 44, 6);
      ctx.fill();
      ctx.stroke();

      // Emerald calligraphy lines + brass rollers
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 3.0;
      for (let row = 0; row < 3; row++) {
        ctx.beginPath();
        ctx.moveTo(lx - halfSpan + 16, deskY - 14 + row * 11);
        ctx.lineTo(lx + halfSpan - 16, deskY - 14 + row * 11);
        ctx.stroke();
      }
      ctx.fillStyle = "#D4A039";
      ctx.fillRect(lx - halfSpan - 8, deskY - 32, 10, 56);
      ctx.fillRect(lx + halfSpan - 2, deskY - 32, 10, 56);

      // Rising emerald-gold light motes
      for (let i = 0; i < 6; i++) {
        const mu = (((localT * 0.62 + i * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = lx + (i - 2.5) * 34 + Math.sin(localT * 1.9 + i) * 10;
        const my = deskY - 34 - mu * 124;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(110, 231, 183, ${(mSin * mSin * (0.35 + 0.55 * unfurlP)).toFixed(3)})`
          : `rgba(255, 236, 168, ${(mSin * mSin * (0.35 + 0.55 * unfurlP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 3.0 + mSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, lx, groundY, 276 * (0.28 + 0.72 * unfurlP), 4, localT, pal, 0.50 * sceneAlpha);
      break;
    }

    case "symbolic_andalus_myrtle_fountain": {
      const flowP = smoothstep(clamp01((p - 0.10) / 0.76));
      const basinY = groundY - 30;
      const sway = Math.sin(localT * 1.8) * 5;
      drawSoftGlow(ctx, cx, basinY - 96, 128 + flowP * 136, pal, (0.20 + 0.42 * flowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Flanking Andalusian terracotta planters with lush myrtle crowns
      for (const dir of [-1, 1] as const) {
        const px = cx + dir * 164;
        ctx.fillStyle = "#B55D3C";
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(px - 28, groundY - 62);
        ctx.lineTo(px + 28, groundY - 62);
        ctx.lineTo(px + 20, groundY);
        ctx.lineTo(px - 20, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.arc(px + sway * 0.4, groundY - 92, 34 * (0.90 + 0.12 * flowP), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Central octagonal marble fountain basin
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 114, basinY - 26, 228, 56, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#6EE7B7";
      ctx.beginPath();
      ctx.ellipse(cx, basinY - 26, 98, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Twin crystal water arcs
      ctx.strokeStyle = `rgba(236, 253, 245, ${(0.48 + 0.50 * flowP).toFixed(3)})`;
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      for (const dir of [-1, 1] as const) {
        ctx.beginPath();
        ctx.moveTo(cx, basinY - 34);
        ctx.quadraticCurveTo(cx + dir * 42, basinY - 134 * (0.4 + 0.6 * flowP), cx + dir * 78, basinY - 26);
        ctx.stroke();
      }

      // Concentric water ripples
      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.84 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(236, 253, 245, ${(rSin * rSin * (0.36 + 0.56 * flowP)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, basinY - 26, 16 + ru * 76, 4 + ru * 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * flowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_spearmint_tea_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.62) / 0.32));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.70, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const gx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const gy = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 128 + barakah * 118, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Chased brass tray + amber-mint hospitality tea glass & fragrant C∞ steam ribbons
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 22, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FDE047";
      ctx.beginPath();
      ctx.roundRect(gx - 7, gy - 10, 14, 20, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#34D399";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 6, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = gx + (i - 1) * 7 + Math.sin(localT * 2.3 + i) * 4;
        const sy = gy - 14 - su * 44;
        ctx.strokeStyle = `rgba(236, 253, 245, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "gild_kufic_folio_desk": {
      const lean = smoothstep(clamp01((p - 0.08) / 0.34));
      const gild = smoothstep(clamp01((p - 0.34) / 0.50));
      const actorX = cx - 64;
      const deskX = cx + 56;
      const topY = groundY - 122;
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 9, lean),
        torsoLean: lerp(0.05, 0.22, lean),
        headTilt: lerp(0.04, 0.20, lean),
        lShoulder: lerp(0.24, 0.62, lean),
        lElbow: lerp(0.52, 0.54, lean),
        rShoulder: lerp(0.32, 0.96, lean) + Math.sin(gild * Math.PI * 2) * 0.08,
        rElbow: lerp(0.54, 0.44, lean),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      drawSoftGlow(ctx, deskX, topY - 8, 96 + gild * 96, pal, (0.20 + 0.36 * gild) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Walnut scriptorium desk & illuminated Kufic gold-leaf folio
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(deskX - 28, groundY);
      ctx.lineTo(deskX - 26, topY + 6);
      ctx.lineTo(deskX + 30, topY - 10);
      ctx.lineTo(deskX + 30, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.moveTo(deskX - 20, topY + 2);
      ctx.lineTo(deskX + 22, topY - 10);
      ctx.lineTo(deskX + 24, topY - 2);
      ctx.lineTo(deskX - 18, topY + 10);
      ctx.closePath();
      ctx.fill();

      // Shimmering gold leaf motes lifting from manuscript
      for (let i = 0; i < 6; i++) {
        const mu = (((localT * 0.56 + i * 0.167) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = deskX + Math.sin(localT * 1.9 + i * 1.4) * 34;
        const my = topY - 10 - mu * 92;
        ctx.fillStyle = `rgba(254, 240, 138, ${(mSin * (0.38 + 0.52 * gild)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.2 + (i % 2) * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, deskX, groundY, 224 * (0.28 + 0.72 * gild), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_oasis_well_starlight": {
      const calm = smoothstep(clamp01((p - 0.06) / 0.80));
      drawSoftGlow(ctx, cx, groundY - 124, 138 + calm * 142, pal, (0.22 + 0.40 * calm) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Limestone oasis well curb & wooden pulley frame
      ctx.fillStyle = "#D6CFC0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 72, groundY - 84, 144, 84, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 60, groundY - 84);
      ctx.lineTo(cx - 60, groundY - 240);
      ctx.lineTo(cx + 60, groundY - 240);
      ctx.lineTo(cx + 60, groundY - 84);
      ctx.stroke();

      // Suspended cedar bucket & starlight water reflection pool
      const bucketY = groundY - 124 - Math.sin(localT * 1.2) * 14 - calm * 24;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 240);
      ctx.lineTo(cx, bucketY - 14);
      ctx.stroke();

      ctx.fillStyle = "#78350F";
      ctx.beginPath();
      ctx.roundRect(cx - 18, bucketY - 14, 36, 30, 5);
      ctx.fill();
      ctx.stroke();

      for (let r = 0; r < 4; r++) {
        const ru = (((localT * 0.50 + r * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(125, 211, 252, ${(rSin * rSin * (0.40 + 0.48 * calm)).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, groundY - 84, 24 + ru * 76, 6 + ru * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.30 + 0.70 * calm), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_saffron_brazier_embers": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.1);
      drawSoftGlow(ctx, cx, groundY - 138, 148 + bloom * 150, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Carved sandstone pedestal & hammered brass courtyard brazier
      ctx.fillStyle = "#C8B89A";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - 46, groundY);
      ctx.lineTo(cx - 28, groundY - 102);
      ctx.lineTo(cx + 28, groundY - 102);
      ctx.lineTo(cx + 46, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.arc(cx, groundY - 118, 56, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 118, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising C∞ golden ember motes
      for (let i = 0; i < 8; i++) {
        const eu = (((localT * 0.58 + i * 0.125) % 1) + 1) % 1;
        const eSin = Math.sin(eu * Math.PI);
        const ex = cx + Math.sin(localT * 2.2 + i * 1.3) * (24 + eu * 36);
        const ey = groundY - 126 - eu * 186;
        ctx.fillStyle = `rgba(254, 240, 138, ${(eSin * eSin * (0.44 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.6 + (i % 3) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_warm_kaak_samovar_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.12 * handoff,
        lShoulder: 0.38 * handoff,
        lElbow: 0.56 * handoff,
        rShoulder: 0.66 * handoff,
        rElbow: 0.52 * handoff,
        breath: Math.sin(localT * 2.4 + 0.7) * 0.8,
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 14, guestSk.rHand.x - 14, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 16;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 124, 128 + barakah * 124, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Woven sesame kaak basket & copper samovar tea tumbler
      ctx.fillStyle = "#C28E46";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx - 28, by - 2);
      ctx.lineTo(bx + 12, by - 2);
      ctx.lineTo(bx + 6, by + 16);
      ctx.lineTo(bx - 22, by + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4.2;
      for (const dx of [-15, -4]) {
        ctx.beginPath();
        ctx.ellipse(bx + dx, by - 7, 8.5, 5.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(bx + 14, by - 14, 14, 26, 3.5);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const su = (((localT * 0.78 + i * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        ctx.fillStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx + 21 + Math.sin(localT * 2.2 + i * 1.5) * 5, by - 18 - su * 54, 2.4 + sSin * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hang_turquoise_mosaic_qandil_dusk": {
      const approach = smoothstep(clamp01(p / 0.34));
      const liftP = smoothstep(clamp01((p - 0.32) / 0.36));
      const glowP = smoothstep(clamp01((p - 0.52) / 0.40));
      const actorX = lerp(cx - 146, cx - 54, approach);
      const hookX = cx + 82;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.30) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 4.8, { carryRightArm: true });
      const reachRig: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.06 * liftP,
        headTilt: -0.22 * liftP,
        lShoulder: 0.72 * liftP,
        lElbow: 0.46 * liftP,
        rShoulder: 1.32 * liftP,
        rElbow: 0.28 * liftP,
        breath: Math.sin(localT * 2.3) * 0.9,
      };
      const actorRig = blendPoseRig(reachRig, walkRig, walkBlend);
      const sway = Math.sin(localT * 2.2) * 5.5 * (0.25 + 0.75 * glowP);
      const lx = hookX - 24 + sway;
      const ly = groundY - 236;

      drawSoftGlow(ctx, lx, ly, 120 + glowP * 140, pal, (0.22 + 0.46 * glowP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded wrought-iron arch hook stand
      ctx.fillStyle = "#6B7280";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(hookX - 22, groundY - 20, 44, 20);
      ctx.strokeRect(hookX - 22, groundY - 20, 44, 20);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(hookX + 8, groundY - 20);
      ctx.lineTo(hookX + 8, groundY - 294);
      ctx.quadraticCurveTo(hookX + 8, groundY - 318, hookX - 24, groundY - 300);
      ctx.stroke();

      // Pierced turquoise-gold mosaic lantern suspended on chain
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hookX - 24, groundY - 300);
      ctx.lineTo(lx, ly - 24);
      ctx.stroke();

      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.moveTo(lx - 18, ly - 20);
      ctx.lineTo(lx + 18, ly - 20);
      ctx.lineTo(lx + 22, ly + 12);
      ctx.lineTo(lx, ly + 30);
      ctx.lineTo(lx - 22, ly + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 249, 214, ${(0.45 + 0.53 * glowP).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(lx, ly - 2, 10.5, 0, Math.PI * 2);
      ctx.fill();

      // Radiating turquoise-gold star rays
      if (glowP > 0.04) {
        ctx.strokeStyle = `rgba(94, 234, 212, ${(0.56 * glowP).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        for (let r = 0; r < 8; r++) {
          const a = (r / 8) * Math.PI * 2 + localT * 0.22;
          ctx.beginPath();
          ctx.moveTo(lx + Math.cos(a) * 28, ly + Math.sin(a) * 28);
          ctx.lineTo(lx + Math.cos(a) * (62 + glowP * 68), ly + Math.sin(a) * (62 + glowP * 68));
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFloorRipples(ctx, lx, groundY, 260 * (0.28 + 0.72 * glowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_thuluth_easel_sanctuary": {
      const inkP = smoothstep(clamp01((p - 0.08) / 0.78));
      const ex = cx;
      const ey = groundY;
      drawSoftGlow(ctx, ex, ey - 196, 134 + inkP * 144, pal, (0.22 + 0.44 * inkP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded carved walnut calligrapher easel A-frame (100% pure inanimate symbolic)
      ctx.fillStyle = "#5D3A1F";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      for (const dx of [-58, 58]) {
        ctx.beginPath();
        ctx.moveTo(ex + dx * 0.52, ey - 284);
        ctx.lineTo(ex + dx, ey);
        ctx.lineTo(ex + dx + (dx < 0 ? 12 : -12), ey);
        ctx.lineTo(ex + dx * 0.52, ey - 266);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Illuminated gilded levha parchment panel
      ctx.fillStyle = "#4A2C16";
      ctx.beginPath();
      ctx.roundRect(ex - 96, ey - 310, 192, 168, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FAF3DF";
      ctx.fillRect(ex - 80, ey - 294, 160, 136);
      ctx.strokeStyle = "#B47B1B";
      ctx.lineWidth = 2.6;
      ctx.strokeRect(ex - 70, ey - 284, 140, 116);

      // Luminous progressive emerald-gold ornamental calligraphy strokes
      ctx.strokeStyle = "#047857";
      ctx.lineWidth = 4.0;
      ctx.lineCap = "round";
      for (let row = 0; row < 3; row++) {
        const rowU = smoothstep(clamp01((inkP - row * 0.22) / 0.45));
        if (rowU <= 0.01) continue;
        const ry = ey - 252 + row * 34;
        ctx.beginPath();
        ctx.moveTo(ex - 54, ry);
        ctx.quadraticCurveTo(ex, ry - 8, ex - 54 + 108 * rowU, ry);
        ctx.stroke();
      }

      // Floating golden knowledge motes rising from easel
      for (let k = 0; k < 6; k++) {
        const mu = (((localT * 0.58 + k * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = ex + (k - 2.5) * 34 + Math.sin(localT * 1.8 + k * 1.2) * 10;
        const my = ey - 296 - mu * 124;
        ctx.fillStyle = k % 2 === 0
          ? `rgba(255, 240, 178, ${(mSin * mSin * (0.4 + 0.55 * inkP)).toFixed(3)})`
          : `rgba(110, 231, 183, ${(mSin * mSin * (0.4 + 0.55 * inkP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 3.0 + mSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, ex, groundY, 276 * (0.28 + 0.72 * inkP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_silver_sundial_meridian": {
      const alignP = smoothstep(clamp01((p - 0.10) / 0.76));
      const sx = cx;
      const topY = groundY - 156;
      drawSoftGlow(ctx, sx, topY - 24, 132 + alignP * 142, pal, (0.22 + 0.44 * alignP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded octagonal marble pedestal (100% pure inanimate symbolic)
      ctx.fillStyle = "#E7E2D8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.fillRect(sx - 38, topY + 18, 76, groundY - (topY + 18));
      ctx.strokeRect(sx - 38, topY + 18, 76, groundY - (topY + 18));
      ctx.fillRect(sx - 64, groundY - 24, 128, 24);
      ctx.strokeRect(sx - 64, groundY - 24, 128, 24);

      // Inlaid silver-and-brass sundial plate
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.ellipse(sx, topY + 12, 86, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating crisp shadow & golden meridian gnomon ray
      const angle = lerp(-0.85, 0.0, alignP) + Math.sin(localT * 0.9) * 0.06;
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.moveTo(sx - 20, topY + 10);
      ctx.lineTo(sx + 20, topY + 10);
      ctx.lineTo(sx + Math.sin(angle) * 28, topY - 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ascending golden-turquoise meridian guide beam
      ctx.strokeStyle = `rgba(255, 242, 184, ${(0.42 + 0.54 * alignP).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(sx, topY - 52);
      ctx.lineTo(sx + Math.sin(angle) * 64, topY - 178 * (0.35 + 0.65 * alignP));
      ctx.stroke();

      // Concentric celestial compass rings
      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.72 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(94, 234, 212, ${(rSin * rSin * (0.38 + 0.54 * alignP)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(sx, topY + 12, 26 + ru * 76, 8 + ru * 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, sx, groundY, 276 * (0.28 + 0.72 * alignP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_cardamom_elixir_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.62) / 0.32));
      const hostX = lerp(cx - 196, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: lerp(0.04, 0.15, handoff),
        headTilt: lerp(0.04, 0.09, handoff),
        lShoulder: lerp(0.20, 0.70, handoff),
        lElbow: lerp(0.54, 0.46, handoff),
        rShoulder: lerp(0.26, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.4 + 0.7) * (1 + voiceEnergy * 0.3),
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const gx = lerp(hostSk.rHand.x + 12, guestSk.rHand.x - 12, handoff);
      const gy = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 40, 132 + barakah * 120, pal, (0.22 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Chased brass saffron-cardamom hospitality carafe & glowing porcelain cup + steam curls
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 23, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(gx - 8, gy + 9);
      ctx.quadraticCurveTo(gx - 11, gy - 2, gx - 4, gy - 12);
      ctx.lineTo(gx + 4, gy - 12);
      ctx.quadraticCurveTo(gx + 11, gy - 2, gx + 8, gy + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(gx + 12, gy + 4, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.70 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = gx + (i - 1) * 7 + Math.sin(localT * 2.2 + i) * 4;
        const sy = gy - 14 - su * 46;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.82).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 8);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 3, sy - 8);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 270 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "carve_cedar_mihrab_easel": {
      const approach = clamp01(p / 0.34);
      const carve = smoothstep(clamp01((p - 0.30) / 0.54));
      const actorX = lerp(cx - 140, cx - 56, smoothstep(approach));
      const walkBlend = 1 - smoothstep(clamp01((p - 0.28) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.0);
      const strokeOsc = Math.sin(carve * Math.PI * 3);
      const craftRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5 + carve * 4,
        torsoLean: lerp(0.06, 0.19, carve),
        headTilt: lerp(0.06, 0.16, carve),
        lShoulder: lerp(0.32, 0.64, carve),
        lElbow: lerp(0.58, 0.48, carve),
        rShoulder: lerp(0.42, 0.86, carve) + strokeOsc * 0.08,
        rElbow: lerp(0.56, 0.40, carve) - strokeOsc * 0.06,
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.3),
      };
      const rig = blendPoseRig(craftRig, walkRig, walkBlend);
      const easelX = cx + 62;

      drawSoftGlow(ctx, easelX, groundY - 118, 128 + carve * 114, pal, (0.20 + 0.36 * carve) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Floor-grounded artisan woodworking easel + carved geometric 8-point olivewood rosette panel
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(easelX - 34, groundY);
      ctx.lineTo(easelX - 8, groundY - 178);
      ctx.moveTo(easelX + 34, groundY);
      ctx.lineTo(easelX + 8, groundY - 178);
      ctx.stroke();

      ctx.fillStyle = "#78350F";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(easelX - 42, groundY - 168, 84, 96, 8);
      ctx.fill();
      ctx.stroke();

      // Illuminated 8-point rosette motif emerging under chisel
      const rCx = easelX;
      const rCy = groundY - 120;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.36 + 0.56 * carve).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + carve * 0.2;
        const rr = i % 2 === 0 ? 28 : 14;
        const px = rCx + Math.cos(a) * rr;
        const py = rCy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      for (let k = 0; k < 6; k++) {
        const ku = (((localT * 0.62 + k * 0.166) % 1) + 1) % 1;
        const kSin = Math.sin(ku * Math.PI);
        const kx = rCx + Math.sin(localT * 2.1 + k * 1.4) * (16 + ku * 28);
        const ky = rCy + ku * 56 - 10;
        ctx.fillStyle = `rgba(251, 191, 36, ${(kSin * kSin * (0.40 + 0.50 * carve)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(kx, ky, 2.2 + (k % 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, easelX, groundY, 260 * (0.28 + 0.72 * carve), 4, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_emerald_qandil_sanctuary": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const sway = Math.sin(localT * 1.35) * 9;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.9);
      const qx = cx + sway;
      const qy = groundY - 196;
      drawSoftGlow(ctx, qx, qy, 152 + bloom * 158, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;

      // Pointed sanctuary arch framing the suspended emerald qandil
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 118, groundY);
      ctx.lineTo(cx - 118, groundY - 210);
      ctx.quadraticCurveTo(cx - 110, groundY - 308, cx, groundY - 332);
      ctx.quadraticCurveTo(cx + 110, groundY - 308, cx + 118, groundY - 210);
      ctx.lineTo(cx + 118, groundY);
      ctx.stroke();

      // Brass chain from arch apex to emerald glass lantern
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 330);
      ctx.lineTo(qx, qy - 36);
      ctx.stroke();

      // Pierced brass cap + translucent emerald glass vessel + golden inner flame
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(qx - 24, qy - 16);
      ctx.lineTo(qx, qy - 38);
      ctx.lineTo(qx + 24, qy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#10B981";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(qx - 22, qy - 16);
      ctx.quadraticCurveTo(qx - 34, qy + 18, qx, qy + 44);
      ctx.quadraticCurveTo(qx + 34, qy + 18, qx + 22, qy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.ellipse(qx, qy + 6, 8 + bloom * 3, 14 + bloom * 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Breathing light motes ascending around sanctuary arch
      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.46 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = qx + Math.sin(localT * 1.9 + i * 1.5) * (36 + mu * 42);
        const my = qy + 46 - mu * 190;
        ctx.fillStyle = `rgba(167, 243, 208, ${(mSin * mSin * (0.40 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_wudu_fountain_stream": {
      const calm = smoothstep(clamp01((p - 0.06) / 0.80));
      drawSoftGlow(ctx, cx, groundY - 120, 146 + calm * 144, pal, (0.22 + 0.40 * calm) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;

      // Carved tiered limestone courtyard wudu fountain
      ctx.fillStyle = "#D6CFC2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 88, groundY - 48, 176, 48, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#C2B9A7";
      ctx.beginPath();
      ctx.roundRect(cx - 34, groundY - 178, 68, 134, 8);
      ctx.fill();
      ctx.stroke();

      // Brass spout & shimmering parabolic crystal water stream
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 6, groundY - 144, 28, 10, 4);
      ctx.fill();

      ctx.strokeStyle = "#67E8F9";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + 22, groundY - 139);
      ctx.quadraticCurveTo(cx + 54, groundY - 120, cx + 48, groundY - 46);
      ctx.stroke();

      // Luminous concentric surface ripples in limestone basin
      for (let r = 0; r < 4; r++) {
        const ru = (((localT * 0.56 + r * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(165, 243, 252, ${(rSin * rSin * (0.45 + 0.48 * calm)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx + 46, groundY - 46, 10 + ru * 34, 3 + ru * 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.30 + 0.70 * calm), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "share_hibiscus_carafe_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const gx = lerp(hostX + 74, guestX - 68, smoothstep(clamp01((p - 0.42) / 0.30)));
      const gy = groundY - 148 - Math.sin(smoothstep(clamp01((p - 0.42) / 0.30)) * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 114 + barakah * 84, pal, (0.20 + 0.34 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Chased copper tray & ruby hibiscus cup with rising warm aromatic wisps
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C2410C";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 22, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#E11D48";
      ctx.beginPath();
      ctx.roundRect(gx - 7, gy - 10, 14, 20, 3);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = gx + (i - 1) * 7 + Math.sin(localT * 2.3 + i) * 4;
        const sy = gy - 14 - su * 44;
        ctx.strokeStyle = `rgba(255, 228, 230, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_turquoise_fanous_pedestal": {
      const reach = smoothstep(clamp01((p - 0.08) / 0.34));
      const ignite = smoothstep(clamp01((p - 0.34) / 0.50));
      const actorX = cx - 72;
      const fx = cx + 64;
      const lampY = groundY - 156;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.1);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 7, reach),
        torsoLean: lerp(0.04, 0.17, reach),
        headTilt: lerp(0.02, 0.08, reach) - ignite * 0.10,
        lShoulder: lerp(0.24, 0.56, reach),
        lElbow: lerp(0.54, 0.56, reach),
        rShoulder: lerp(0.34, 0.96, reach),
        rElbow: lerp(0.56, 0.42, reach),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      drawSoftGlow(ctx, fx, lampY, 108 + ignite * 116, pal, (0.20 + 0.40 * ignite * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Carved limestone pedestal + octagonal turquoise stained-glass fanous lantern
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(fx - 24, groundY - 116, 48, 116, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.moveTo(fx - 18, groundY - 116);
      ctx.lineTo(fx - 24, lampY - 26);
      ctx.lineTo(fx + 24, lampY - 26);
      ctx.lineTo(fx + 18, groundY - 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#5EEAD4";
      ctx.globalAlpha = sceneAlpha * (0.34 + 0.64 * ignite) * pulse;
      ctx.beginPath();
      ctx.roundRect(fx - 12, lampY - 16, 24, 34, 4);
      ctx.fill();

      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(fx - 26, lampY - 26);
      ctx.quadraticCurveTo(fx, lampY - 58, fx + 26, lampY - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, fx, groundY, 232 * (0.28 + 0.72 * ignite), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_cedar_sand_clepsydra": {
      const flow = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.80 + 0.20 * Math.sin(localT * 2.8);
      drawSoftGlow(ctx, cx, groundY - 148, 142 + flow * 140, pal, (0.22 + 0.38 * flow * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved cedar pedestal & gilded hourglass cradle
      ctx.fillStyle = "#6B3A1E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 48, groundY);
      ctx.lineTo(cx - 28, groundY - 82);
      ctx.lineTo(cx + 28, groundY - 82);
      ctx.lineTo(cx + 48, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top & bottom brass plates + twin cedar columns
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 56, groundY - 246, 112, 16, 4);
      ctx.roundRect(cx - 56, groundY - 98, 112, 16, 4);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 44, groundY - 230);
      ctx.lineTo(cx - 44, groundY - 98);
      ctx.moveTo(cx + 44, groundY - 230);
      ctx.lineTo(cx + 44, groundY - 98);
      ctx.stroke();

      // Hourglass chambers & shimmering falling sand ribbon
      ctx.fillStyle = "rgba(254, 240, 138, 0.82)";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 34, groundY - 228);
      ctx.lineTo(cx + 34, groundY - 228);
      ctx.lineTo(cx + 5, groundY - 164);
      ctx.lineTo(cx + 34, groundY - 100);
      ctx.lineTo(cx - 34, groundY - 100);
      ctx.lineTo(cx - 5, groundY - 164);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const gu = (((localT * 0.88 + i * 0.167) % 1) + 1) % 1;
        const gSin = Math.sin(gu * Math.PI);
        ctx.fillStyle = `rgba(255, 251, 235, ${(gSin * (0.50 + 0.45 * flow)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(localT * 3.0 + i) * 2.5, groundY - 164 + gu * 56, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.30 + 0.70 * flow), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_turquoise_mosaic_fanous": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.2);
      drawSoftGlow(ctx, cx, groundY - 166, 152 + bloom * 150, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Limestone plinth + octagonal turquoise-gold mosaic fanous lantern
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 106, 92, 106, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.moveTo(cx - 34, groundY - 106);
      ctx.lineTo(cx - 46, groundY - 216);
      ctx.lineTo(cx + 46, groundY - 216);
      ctx.lineTo(cx + 34, groundY - 106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#5EEAD4";
      ctx.globalAlpha = sceneAlpha * (0.36 + 0.62 * bloom) * pulse;
      ctx.beginPath();
      ctx.roundRect(cx - 22, groundY - 202, 44, 72, 6);
      ctx.fill();

      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(cx - 48, groundY - 216);
      ctx.quadraticCurveTo(cx, groundY - 274, cx + 48, groundY - 216);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Radial C∞ turquoise-gold starlight motes
      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.54 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const ang = (i / 8) * Math.PI * 2 + localT * 0.32;
        const rad = 54 + mu * 124;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(94, 234, 212, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`
          : `rgba(254, 240, 138, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, groundY - 166 + Math.sin(ang) * rad * 0.72, 2.8 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_almond_sharbat_dates_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.12 * handoff,
        lShoulder: 0.38 * handoff,
        lElbow: 0.56 * handoff,
        rShoulder: 0.66 * handoff,
        rElbow: 0.52 * handoff,
        breath: Math.sin(localT * 2.4 + 0.7) * 0.8,
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 14, guestSk.rHand.x - 14, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 16;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 124, 128 + barakah * 124, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Engraved silver platter of cardamom dates + rose-almond sharbat crystal goblet
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(bx - 4, by + 6, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#7C2D12";
      for (const [dx, dy] of [
        [-14, 1],
        [-4, -2],
        [5, 1],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(bx + dx, by + dy, 6.0, 4.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = "#E88795";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(bx + 14, by - 14, 14, 24, 3.5);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const su = (((localT * 0.76 + i * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        ctx.fillStyle = `rgba(255, 236, 224, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx + 21 + Math.sin(localT * 2.2 + i * 1.5) * 5, by - 18 - su * 52, 2.4 + sSin * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "suspend_amber_mishkat_courtyard": {
      const approach = smoothstep(clamp01(p / 0.34));
      const liftP = smoothstep(clamp01((p - 0.32) / 0.36));
      const glowP = smoothstep(clamp01((p - 0.52) / 0.40));
      const actorX = lerp(cx - 146, cx - 54, approach);
      const hookX = cx + 82;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.30) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 4.8, { carryRightArm: true });
      const reachRig: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.06 * liftP,
        headTilt: -0.22 * liftP,
        lShoulder: 0.72 * liftP,
        lElbow: 0.46 * liftP,
        rShoulder: 1.32 * liftP,
        rElbow: 0.28 * liftP,
        breath: Math.sin(localT * 2.3) * 0.9,
      };
      const actorRig = blendPoseRig(reachRig, walkRig, walkBlend);
      const sway = Math.sin(localT * 2.1) * 5.5 * (0.25 + 0.75 * glowP);
      const gx = hookX - 24 + sway;
      const gy = groundY - 236;

      drawSoftGlow(ctx, gx, gy, 124 + glowP * 144, pal, (0.22 + 0.46 * glowP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved stone plinth & arched brass colonnade crane
      ctx.fillStyle = "#9C8F7A";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(hookX - 22, groundY - 20, 44, 20);
      ctx.strokeRect(hookX - 22, groundY - 20, 44, 20);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(hookX + 8, groundY - 20);
      ctx.lineTo(hookX + 8, groundY - 294);
      ctx.quadraticCurveTo(hookX + 8, groundY - 318, hookX - 24, groundY - 300);
      ctx.stroke();

      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hookX - 24, groundY - 300);
      ctx.lineTo(gx, gy - 22);
      ctx.stroke();

      // Glowing blown-glass amber mosque mishkat globe
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.arc(gx, gy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 250, 218, ${(0.48 + 0.50 * glowP).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx, gy - 1, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, gx, groundY, 240 * (0.28 + 0.72 * glowP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_shamsa_lectern_illumination": {
      const gildP = smoothstep(clamp01((p - 0.10) / 0.76));
      const lx = cx;
      const deskY = groundY - 190;
      drawSoftGlow(ctx, lx, deskY - 30, 134 + gildP * 144, pal, (0.22 + 0.46 * gildP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded inlaid cedar Shamsa illumination lectern (100% pure inanimate symbolic)
      ctx.fillStyle = "#5E371E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.fillRect(lx - 26, deskY + 26, 52, groundY - (deskY + 26));
      ctx.strokeRect(lx - 26, deskY + 26, 52, groundY - (deskY + 26));
      ctx.fillRect(lx - 64, groundY - 24, 128, 24);
      ctx.strokeRect(lx - 64, groundY - 24, 128, 24);

      ctx.fillStyle = "#FAF3DF";
      ctx.beginPath();
      ctx.roundRect(lx - 86, deskY - 108, 172, 136, 10);
      ctx.fill();
      ctx.stroke();

      // Rotating 16-point golden Andalusian Shamsa medallion (100% geometric ornament)
      const mx = lx;
      const my = deskY - 40;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#1E3A8A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + localT * 0.28;
        const rr = (i % 2 === 0 ? 48 : 28) * (0.45 + 0.55 * gildP);
        const px = mx + Math.cos(a) * rr;
        const py = my + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 5; i++) {
        const mu = (((localT * 0.64 + i * 0.2) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        ctx.fillStyle = `rgba(255, 244, 184, ${(mSin * mSin * (0.42 + 0.52 * gildP)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx + Math.sin(localT * 1.9 + i * 1.4) * 52, my - 22 - mu * 136, 2.6 + mSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, lx, groundY, 276 * (0.28 + 0.72 * gildP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_brass_astrolabe_zenith": {
      const alignP = smoothstep(clamp01((p - 0.10) / 0.76));
      const ax = cx;
      const topY = groundY - 178;
      const rot = localT * 0.60 + alignP * 1.2;
      drawSoftGlow(ctx, ax, topY - 26, 134 + alignP * 144, pal, (0.22 + 0.46 * alignP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded carved walnut astronomer column plinth (100% pure inanimate symbolic)
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.fillRect(ax - 32, topY + 26, 64, groundY - (topY + 26));
      ctx.strokeRect(ax - 32, topY + 26, 64, groundY - (topY + 26));
      ctx.fillRect(ax - 62, groundY - 24, 124, 24);
      ctx.strokeRect(ax - 62, groundY - 24, 124, 24);

      // Pierced brass astrolabe concentric rings & rotating alidade
      const cy = topY - 28;
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(ax, cy, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(ax, cy, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ax - Math.cos(rot) * 54, cy - Math.sin(rot) * 54);
      ctx.lineTo(ax + Math.cos(rot) * 54, cy + Math.sin(rot) * 54);
      ctx.stroke();

      // Ascending golden-emerald celestial zenith beam
      ctx.strokeStyle = `rgba(255, 246, 198, ${(0.42 + 0.54 * alignP).toFixed(3)})`;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(ax, cy - 56);
      ctx.lineTo(ax, cy - 186 * (0.35 + 0.65 * alignP));
      ctx.stroke();

      for (let r = 0; r < 3; r++) {
        const ru = (((localT * 0.68 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(253, 224, 132, ${(rSin * rSin * (0.36 + 0.54 * alignP)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ax, cy, 56 + ru * 64, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, ax, groundY, 276 * (0.28 + 0.72 * alignP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_pistachio_qatayef_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const gx = lerp(hostX + 74, guestX - 68, smoothstep(clamp01((p - 0.42) / 0.30)));
      const gy = groundY - 148 - Math.sin(smoothstep(clamp01((p - 0.42) / 0.30)) * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 114 + barakah * 84, pal, (0.20 + 0.34 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      // Chased brass platter with warm pistachio qatayef crescents & rising honey steam
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 24, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const qx of [-9, 0, 9]) {
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.arc(gx + qx, gy + 10, 6.8, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#34D399";
        ctx.beginPath();
        ctx.arc(gx + qx, gy + 6, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = gx + (i - 1) * 8 + Math.sin(localT * 2.3 + i) * 4;
        const sy = gy - 4 - su * 44;
        ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 242 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_sapphire_qandil_pedestal": {
      const approach = smoothstep(clamp01(p / 0.38));
      const ignite = smoothstep(clamp01((p - 0.34) / 0.42));
      const bloom = smoothstep(clamp01((p - 0.52) / 0.42));
      const actorX = lerp(cx - 178, cx - 72, approach);
      const pedX = cx + 62;
      const lampY = groundY - 166;
      const pulse = 0.84 + 0.16 * Math.sin(localT * 3.1);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, ignite),
        torsoLean: lerp(0.06, 0.15, ignite),
        headTilt: lerp(0.04, -0.06, ignite),
        lShoulder: lerp(0.24, 0.46, ignite),
        lElbow: lerp(0.54, 0.56, ignite),
        rShoulder: lerp(0.42, 1.16, ignite),
        rElbow: lerp(0.58, 0.36, ignite),
        breath: Math.sin(localT * 2.2) * (1 + voiceEnergy * 0.35),
      };
      const actorSk = computeSkeleton(actorX, groundY, 1.05, 1, rig);
      drawSoftGlow(ctx, pedX, lampY, 120 + bloom * 134, pal, (0.22 + 0.38 * bloom * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(pedX - 24, groundY - 118, 48, 118);
      ctx.strokeRect(pedX - 24, groundY - 118, 48, 118);

      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(pedX - 18, groundY - 118);
      ctx.lineTo(pedX - 24, lampY - 26);
      ctx.lineTo(pedX + 24, lampY - 26);
      ctx.lineTo(pedX + 18, groundY - 118);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#93C5FD";
      ctx.globalAlpha = sceneAlpha * (0.36 + 0.62 * bloom) * pulse;
      ctx.beginPath();
      ctx.roundRect(pedX - 12, lampY - 16, 24, 34, 5);
      ctx.fill();

      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(pedX - 26, lampY - 26);
      ctx.quadraticCurveTo(pedX, lampY - 58, pedX + 26, lampY - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Brass lighting taper connecting actor hand smoothly to sapphire qandil flame
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorSk.rHand.x, actorSk.rHand.y);
      ctx.lineTo(lerp(actorSk.rHand.x + 18, pedX - 8, ignite), lerp(actorSk.rHand.y - 6, lampY, ignite));
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, pedX, groundY, 244 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_brass_meridian_orrery": {
      const orbit = smoothstep(clamp01((p - 0.05) / 0.84));
      const spin = Math.sin(localT * 1.4) * 0.46 + orbit * 1.1;
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.6);
      const orbY = groundY - 186;
      drawSoftGlow(ctx, cx, orbY, 148 + orbit * 144, pal, (0.22 + 0.40 * orbit * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 42, groundY - 106, 84, 106, 7);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 106);
      ctx.lineTo(cx, orbY + 58);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, orbY, 58, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, orbY);
      ctx.rotate(spin);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 54, 22, 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 54, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#60A5FA";
      ctx.beginPath();
      ctx.arc(Math.cos(localT * 2.0) * 46, Math.sin(localT * 2.0) * 20, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * orbit), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_sapphire_mihrab_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.1);
      drawSoftGlow(ctx, cx, groundY - 166, 152 + bloom * 150, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 106, 92, 106, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(cx - 34, groundY - 106);
      ctx.lineTo(cx - 46, groundY - 216);
      ctx.lineTo(cx + 46, groundY - 216);
      ctx.lineTo(cx + 34, groundY - 106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#93C5FD";
      ctx.globalAlpha = sceneAlpha * (0.36 + 0.62 * bloom) * pulse;
      ctx.beginPath();
      ctx.roundRect(cx - 22, groundY - 202, 44, 72, 6);
      ctx.fill();

      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(cx - 48, groundY - 216);
      ctx.quadraticCurveTo(cx, groundY - 274, cx + 48, groundY - 216);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.54 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const ang = (i / 8) * Math.PI * 2 + localT * 0.32;
        const rad = 54 + mu * 124;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(147, 197, 253, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`
          : `rgba(254, 240, 138, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, groundY - 166 + Math.sin(ang) * rad * 0.72, 2.8 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_fig_maamoul_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoff = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoff);
      const gy = groundY - 148 - Math.sin(handoff * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 118 + barakah * 88, pal, (0.20 + 0.34 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const mx of [-10, 0, 10]) {
        ctx.fillStyle = "#EAB308";
        ctx.beginPath();
        ctx.arc(gx + mx, gy + 9, 6.4, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#E11D48";
      ctx.beginPath();
      ctx.roundRect(gx + 15, gy - 2, 9, 12, 3);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = gx + (i - 1) * 8 + Math.sin(localT * 2.2 + i) * 4;
        const sy = gy - 6 - su * 44;
        ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 244 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "kindle_jade_mishkat_arch": {
      const approach = smoothstep(clamp01(p / 0.38));
      const ignite = smoothstep(clamp01((p - 0.34) / 0.42));
      const bloom = smoothstep(clamp01((p - 0.52) / 0.42));
      const actorX = lerp(cx - 178, cx - 72, approach);
      const archX = cx + 66;
      const lampY = groundY - 196;
      const sway = Math.sin(localT * 1.9) * 5 * (0.35 + 0.65 * bloom);
      const pulse = 0.84 + 0.16 * Math.sin(localT * 3.1);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, ignite),
        torsoLean: lerp(0.05, -0.04, ignite),
        headTilt: lerp(0.02, -0.20, ignite),
        lShoulder: lerp(0.18, 0.38, ignite),
        lElbow: lerp(0.50, 0.54, ignite),
        rShoulder: lerp(0.46, 1.38, ignite),
        rElbow: lerp(0.54, 0.34, ignite),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };

      drawSoftGlow(ctx, archX + sway, lampY, 134 + bloom * 144, pal, (0.20 + 0.42 * bloom * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(archX - 24, groundY - 22, 48, 22);
      ctx.strokeRect(archX - 24, groundY - 22, 48, 22);

      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(archX + 12, groundY - 22);
      ctx.lineTo(archX + 12, groundY - 266);
      ctx.quadraticCurveTo(archX + 12, groundY - 294, archX - 16, groundY - 274);
      ctx.stroke();

      const lx = archX - 16 + sway;
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(archX - 16, groundY - 274);
      ctx.lineTo(lx, lampY - 20);
      ctx.stroke();

      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.moveTo(lx - 17, lampY - 18);
      ctx.lineTo(lx + 17, lampY - 18);
      ctx.lineTo(lx + 21, lampY + 12);
      ctx.lineTo(lx, lampY + 28);
      ctx.lineTo(lx - 21, lampY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#A7F3D0";
      ctx.globalAlpha = sceneAlpha * (0.38 + 0.60 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(lx, lampY - 2, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, archX, groundY, 260 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_emerald_armillary_zenith": {
      const orbit = smoothstep(clamp01((p - 0.06) / 0.82));
      const spin = localT * 0.72 + orbit * 1.3;
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.6);
      const orbY = groundY - 194;
      drawSoftGlow(ctx, cx, orbY, 146 + orbit * 140, pal, (0.22 + 0.36 * orbit * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 116, 92, 116, 7);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#EAB308";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 116);
      ctx.lineTo(cx, orbY + 58);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, orbY, 58, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, orbY);
      ctx.rotate(spin);
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 54, 22, 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 54, -0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const beam = ctx.createLinearGradient(cx, orbY - 58, cx, orbY - 190);
      beam.addColorStop(0, `rgba(167, 243, 208, ${(0.56 * orbit * pulse).toFixed(3)})`);
      beam.addColorStop(1, "rgba(167, 243, 208, 0)");
      ctx.strokeStyle = beam;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(cx, orbY - 58);
      ctx.lineTo(cx, orbY - 190);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 274 * (0.28 + 0.72 * orbit), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_jade_mishkat_courtyard_glow": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.1);
      const lampY = groundY - 178;
      drawSoftGlow(ctx, cx, lampY, 154 + bloom * 154, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Limestone pointed sanctuary arch framing the jade mishkat
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(cx - 102, groundY);
      ctx.lineTo(cx - 102, groundY - 210);
      ctx.quadraticCurveTo(cx - 102, groundY - 294, cx, groundY - 324);
      ctx.quadraticCurveTo(cx + 102, groundY - 294, cx + 102, groundY - 210);
      ctx.lineTo(cx + 102, groundY);
      ctx.stroke();

      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 320);
      ctx.lineTo(cx, lampY - 34);
      ctx.stroke();

      ctx.fillStyle = "#10B981";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 28, lampY - 32);
      ctx.lineTo(cx + 28, lampY - 32);
      ctx.lineTo(cx + 36, lampY + 18);
      ctx.lineTo(cx, lampY + 46);
      ctx.lineTo(cx - 36, lampY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.38 + 0.60 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, lampY - 4, 15, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.54 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const ang = (i / 8) * Math.PI * 2 + localT * 0.30;
        const rad = 56 + mu * 126;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(110, 231, 183, ${(mSin * mSin * (0.46 + 0.50 * bloom)).toFixed(3)})`
          : `rgba(254, 240, 138, ${(mSin * mSin * (0.46 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, lampY + Math.sin(ang) * rad * 0.72, 2.8 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_saffron_honey_figs_brother": {
      const approach = clamp01(p / 0.42);
      const handoff = smoothstep(clamp01((p - 0.40) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.64) / 0.30));
      const hostX = lerp(cx - 194, cx - 72, smoothstep(approach));
      const guestX = cx + 76;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.36) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 5.2, { carryRightArm: true });
      const giveRig = blendPoseRig(POSE_STAND_IDLE, POSE_GIVE_HANDOFF, handoff);
      const hostRig: PoseRig = {
        ...blendPoseRig(giveRig, walkRig, walkBlend),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.12 * handoff,
        lShoulder: 0.38 * handoff,
        lElbow: 0.56 * handoff,
        rShoulder: 0.66 * handoff,
        rElbow: 0.52 * handoff,
        breath: Math.sin(localT * 2.4 + 0.7) * 0.8,
      };
      const hostSk = computeSkeleton(hostX, groundY, 1.05, 1, hostRig);
      const guestSk = computeSkeleton(guestX, groundY, 1.04, -1, receivePose);
      const bx = lerp(hostSk.rHand.x + 14, guestSk.rHand.x - 14, handoff);
      const by = lerp(hostSk.rHand.y + 4, guestSk.rHand.y + 4, handoff) - Math.sin(handoff * Math.PI) * 16;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, groundY - 124, 128 + barakah * 124, pal, (0.20 + 0.38 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Chased brass Samarkand tray of glazed figs, sesame loaf & warm saffron-honey cup
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(bx - 4, by + 6, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#6B21A8";
      for (const [dx, dy] of [
        [-14, 1],
        [-4, -2],
        [4, 1],
      ] as const) {
        ctx.beginPath();
        ctx.arc(bx + dx, by + dy, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#C26D3D";
      ctx.fillRect(bx + 11, by - 9, 11, 13);
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_qayrawan_lantern_courtyard": {
      const approach = clamp01(p / 0.34);
      const hoistP = smoothstep(clamp01((p - 0.30) / 0.54));
      const actorX = lerp(cx - 170, cx - 54, smoothstep(approach));
      const walkBlend = 1 - smoothstep(clamp01((p - 0.28) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 4.8, { carryRightArm: false });
      const pullRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6 * Math.sin(hoistP * Math.PI),
        torsoLean: lerp(0.06, -0.08, hoistP),
        headTilt: lerp(-0.10, -0.24, hoistP),
        lShoulder: lerp(0.96, 0.48, hoistP),
        lElbow: lerp(0.44, 0.72, hoistP),
        rShoulder: lerp(1.12, 0.58, hoistP),
        rElbow: lerp(0.36, 0.66, hoistP),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.4),
      };
      const actorRig = blendPoseRig(pullRig, walkRig, walkBlend);
      const wx = cx + 68;
      const lx = wx + 28;
      const ly = lerp(groundY - 156, groundY - 248, hoistP);
      const sway = Math.sin(localT * 2.1) * 4.5;

      drawSoftGlow(ctx, lx + sway, ly, 118 + hoistP * 136, pal, (0.22 + 0.48 * hoistP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded limestone base & tall carved cedar Qayrawan hoist upright
      ctx.fillStyle = "#9C8F7A";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(wx - 22, groundY - 20, 44, 20);
      ctx.strokeRect(wx - 22, groundY - 20, 44, 20);
      ctx.strokeStyle = "#6B4226";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(wx, groundY - 20);
      ctx.lineTo(wx, groundY - 308);
      ctx.quadraticCurveTo(wx, groundY - 326, lx, groundY - 318);
      ctx.stroke();

      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lx, groundY - 318);
      ctx.lineTo(lx + sway, ly - 20);
      ctx.stroke();

      // Multi-tier pierced brass Qayrawan chandelier
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(lx + sway, ly - 4, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(lx + sway, ly + 11, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFBE6";
      ctx.beginPath();
      ctx.arc(lx + sway, ly - 10, 4.5 + hoistP * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lx, groundY, 246 * (0.28 + 0.72 * hoistP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_samarkand_lapis_star_gilding": {
      const gildP = smoothstep(clamp01((p - 0.08) / 0.78));
      const tileY = groundY - 220;
      const rot = localT * 0.24;

      drawSoftGlow(ctx, cx, tileY, 138 + gildP * 144, pal, (0.22 + 0.46 * gildP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved cedar mosaic easel (100% pure inanimate symbolic)
      ctx.strokeStyle = "#5C3A21";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx - 58, groundY);
      ctx.lineTo(cx - 10, tileY - 70);
      ctx.moveTo(cx + 58, groundY);
      ctx.lineTo(cx + 10, tileY - 70);
      ctx.stroke();

      // Octagonal Samarkand cobalt-lapis tile
      ctx.fillStyle = "#1D4ED8";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = cx + Math.cos(a) * 72;
        const py = tileY + Math.sin(a) * 72;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Blooming 12-point golden star filigree
      ctx.fillStyle = `rgba(245, 199, 107, ${(0.52 + 0.44 * gildP).toFixed(3)})`;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + rot;
        const rr = (i % 2 === 0 ? 52 : 24) * (0.45 + 0.55 * gildP);
        const px = cx + Math.cos(a) * rr;
        const py = tileY + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * gildP), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_walnut_armillary_meridian": {
      const alignP = smoothstep(clamp01((p - 0.08) / 0.78));
      const ax = cx;
      const topY = groundY - 178;
      const cy = topY - 30;
      const spin = localT * 0.56 + alignP * 1.1;

      drawSoftGlow(ctx, ax, cy, 134 + alignP * 146, pal, (0.22 + 0.46 * alignP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded turned walnut pedestal (100% pure inanimate symbolic)
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.fillRect(ax - 30, topY + 26, 60, groundY - (topY + 26));
      ctx.strokeRect(ax - 30, topY + 26, 60, groundY - (topY + 26));
      ctx.fillRect(ax - 60, groundY - 24, 120, 24);
      ctx.strokeRect(ax - 60, groundY - 24, 120, 24);

      // Nested rotating brass celestial armillary rings
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.arc(ax, cy, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(ax, cy, 56, Math.max(8, Math.abs(Math.cos(spin)) * 48), 0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(ax, cy, Math.max(8, Math.abs(Math.sin(spin)) * 48), 56, -0.32, 0, Math.PI * 2);
      ctx.stroke();

      // Golden meridian beam rising to zenith
      ctx.strokeStyle = `rgba(255, 246, 198, ${(0.42 + 0.54 * alignP).toFixed(3)})`;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(ax, cy - 56);
      ctx.lineTo(ax, cy - 188 * (0.35 + 0.65 * alignP));
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, ax, groundY, 276 * (0.28 + 0.72 * alignP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }


    case "share_honey_halwa_brother": {
      const approach = clamp01(p / 0.34);
      const handoff = smoothstep(clamp01((p - 0.32) / 0.36));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 178, cx - 74, smoothstep(approach));
      const guestX = cx + 82;
      const walkBlend = 1 - smoothstep(clamp01((p - 0.28) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 4.8, { carryRightArm: true });
      const offerPose: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 4,
        torsoLean: lerp(0.10, 0.18, handoff),
        headTilt: 0.08,
        lShoulder: lerp(0.54, 0.80, handoff),
        lElbow: lerp(0.68, 0.44, handoff),
        rShoulder: lerp(0.76, 0.96, handoff),
        rElbow: lerp(0.56, 0.40, handoff),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.4),
      };
      const hostRig = blendPoseRig(offerPose, walkRig, walkBlend);
      const receivePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: lerp(0.04, 0.14, handoff),
        headTilt: 0.06,
        lShoulder: lerp(0.22, 0.76, handoff),
        lElbow: lerp(0.52, 0.46, handoff),
        rShoulder: lerp(0.28, 0.88, handoff),
        rElbow: lerp(0.56, 0.42, handoff),
        breath: Math.sin(localT * 2.1 + 0.8) * 1.1,
      };
      const bx = lerp(hostX + 52, guestX - 48, handoff);
      const by = groundY - 126 - Math.sin(handoff * Math.PI) * 14;

      drawSoftGlow(ctx, bx, by, 128 + barakah * 124, pal, (0.24 + 0.44 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.04,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.04,
        facing: -1,
        rig: receivePose,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Engraved brass hospitality platter of honey-sesame halwa & cardamom dallah
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(bx - 4, by + 6, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D97706";
      for (const [dx, dy] of [
        [-12, 0],
        [0, -3],
        [10, 0],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(bx + dx, by + dy - 5);
        ctx.lineTo(bx + dx + 6, by + dy);
        ctx.lineTo(bx + dx, by + dy + 5);
        ctx.lineTo(bx + dx - 6, by + dy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#F5C76B";
      ctx.beginPath();
      ctx.ellipse(bx + 17, by - 3, 6, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 244 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_damascus_amber_qandil_scene": {
      const approach = clamp01(p / 0.34);
      const hoistP = smoothstep(clamp01((p - 0.30) / 0.54));
      const actorX = lerp(cx - 170, cx - 54, smoothstep(approach));
      const walkBlend = 1 - smoothstep(clamp01((p - 0.28) / 0.14));
      const walkRig = buildWalkPoseRig(localT * 4.8, { carryRightArm: false });
      const pullRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6 * Math.sin(hoistP * Math.PI),
        torsoLean: lerp(0.06, -0.08, hoistP),
        headTilt: lerp(-0.10, -0.24, hoistP),
        lShoulder: lerp(0.96, 0.48, hoistP),
        lElbow: lerp(0.44, 0.72, hoistP),
        rShoulder: lerp(1.12, 0.58, hoistP),
        rElbow: lerp(0.36, 0.66, hoistP),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.4),
      };
      const actorRig = blendPoseRig(pullRig, walkRig, walkBlend);
      const wx = cx + 68;
      const lx = wx + 28;
      const ly = lerp(groundY - 152, groundY - 252, hoistP);
      const sway = Math.sin(localT * 2.1) * 4.5;

      drawSoftGlow(ctx, lx + sway, ly, 122 + hoistP * 140, pal, (0.24 + 0.50 * hoistP) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded arched walnut hoist stand & ascending Damascus amber qandil
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(wx - 22, groundY - 20, 44, 20);
      ctx.strokeRect(wx - 22, groundY - 20, 44, 20);
      ctx.strokeStyle = "#6B4226";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(wx, groundY - 20);
      ctx.lineTo(wx, groundY - 310);
      ctx.quadraticCurveTo(wx, groundY - 328, lx, groundY - 320);
      ctx.stroke();

      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lx, groundY - 320);
      ctx.lineTo(lx + sway, ly - 20);
      ctx.stroke();

      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(lx + sway, ly, 17, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(lx + sway - 15, ly - 18);
      ctx.lineTo(lx + sway, ly - 34);
      ctx.lineTo(lx + sway + 15, ly - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, lx, groundY, 248 * (0.28 + 0.72 * hoistP), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_bukhara_turquoise_dome_glow": {
      const bloomP = smoothstep(clamp01((p - 0.08) / 0.78));
      const cy = groundY - 210;
      const rot = localT * 0.28;

      drawSoftGlow(ctx, cx, cy, 140 + bloomP * 148, pal, (0.24 + 0.48 * bloomP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded fluted sandstone pedestal (100% pure inanimate symbolic)
      ctx.fillStyle = "#C9B79C";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 34, cy + 44, 68, groundY - (cy + 44));
      ctx.strokeRect(cx - 34, cy + 44, 68, groundY - (cy + 44));
      ctx.fillRect(cx - 62, groundY - 24, 124, 24);
      ctx.strokeRect(cx - 62, groundY - 24, 124, 24);

      // Bukhara turquoise enameled dome orb & crescent crown
      ctx.fillStyle = "#0D9488";
      ctx.strokeStyle = "#5EEAD4";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Blooming 8-point celestial golden star filigree
      ctx.fillStyle = `rgba(253, 224, 132, ${(0.50 + 0.46 * bloomP).toFixed(3)})`;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + rot;
        const rr = (i % 2 === 0 ? 40 : 18) * (0.45 + 0.55 * bloomP);
        const px = cx + Math.cos(a) * rr;
        const py = cy + 6 + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden crescent spire
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.arc(cx, cy - 64, 22, 0.25 * Math.PI, 1.75 * Math.PI, false);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloomP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_cordoba_amber_arch_radiance": {
      const glowP = smoothstep(clamp01((p - 0.08) / 0.78));
      const archTopY = groundY - 310;
      const sway = Math.sin(localT * 1.9) * 5;
      const lampY = archTopY + 128;

      drawSoftGlow(ctx, cx + sway, lampY, 136 + glowP * 150, pal, (0.24 + 0.50 * glowP) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Cordoba twin sandstone & amber horseshoe archway (100% pure inanimate symbolic)
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.fillRect(cx - 122, archTopY + 96, 26, groundY - (archTopY + 96));
      ctx.strokeRect(cx - 122, archTopY + 96, 26, groundY - (archTopY + 96));
      ctx.fillRect(cx + 96, archTopY + 96, 26, groundY - (archTopY + 96));
      ctx.strokeRect(cx + 96, archTopY + 96, 26, groundY - (archTopY + 96));

      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, archTopY + 98, 108, Math.PI, 0, false);
      ctx.stroke();
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, archTopY + 98, 96, Math.PI, 0, false);
      ctx.stroke();

      // Suspended amber Damascus qandil glowing cleanly under arch
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, archTopY + 2);
      ctx.lineTo(cx + sway, lampY - 26);
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx + sway, lampY, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * glowP), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_saffron_dates_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const gx = lerp(hostX + 74, guestX - 68, smoothstep(clamp01((p - 0.42) / 0.30)));
      const gy = groundY - 148 - Math.sin(smoothstep(clamp01((p - 0.42) / 0.30)) * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 118 + barakah * 86, pal, (0.20 + 0.35 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 24, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const dxOff of [-9, -3, 3, 9]) {
        ctx.fillStyle = "#7C2D12";
        ctx.beginPath();
        ctx.ellipse(gx + dxOff, gy + 9, 4.2, 2.7, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.arc(gx, gy + 4.5, 4.8, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const su = (((localT * 0.72 + i * 0.333) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = gx + (i - 1) * 8 + Math.sin(localT * 2.3 + i) * 4;
        const sy = gy - 4 - su * 44;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.80).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 244 * (0.28 + 0.72 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "raise_emerald_fanous_post": {
      const approach = smoothstep(clamp01(p / 0.38));
      const hoist = smoothstep(clamp01((p - 0.34) / 0.42));
      const bloom = smoothstep(clamp01((p - 0.52) / 0.42));
      const actorX = lerp(cx - 176, cx - 68, approach);
      const postX = cx + 74;
      const hookY = groundY - 224;
      const fanousX = postX - 24;
      const fanousY = lerp(groundY - 144, hookY + 30, hoist);
      const pulse = 0.84 + 0.16 * Math.sin(localT * 3.1);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 0, hoist),
        torsoLean: lerp(0.05, -0.05, hoist),
        headTilt: lerp(0.04, -0.14, hoist),
        lShoulder: lerp(0.26, 0.68, hoist),
        lElbow: lerp(0.56, 0.50, hoist),
        rShoulder: lerp(0.46, 1.24, hoist),
        rElbow: lerp(0.58, 0.34, hoist),
        breath: Math.sin(localT * 2.2) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, fanousX, fanousY, 126 + bloom * 138, pal, (0.22 + 0.40 * bloom * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#94A3B8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 18, groundY - 16, 36, 16);
      ctx.strokeRect(postX - 18, groundY - 16, 36, 16);
      ctx.fillRect(postX - 9, hookY, 18, groundY - 16 - hookY);
      ctx.strokeRect(postX - 9, hookY, 18, groundY - 16 - hookY);

      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 6);
      ctx.quadraticCurveTo(postX - 14, hookY - 12, fanousX, hookY + 4);
      ctx.stroke();

      ctx.fillStyle = "#10B981";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(fanousX - 14, fanousY - 16);
      ctx.lineTo(fanousX + 14, fanousY - 16);
      ctx.lineTo(fanousX + 18, fanousY + 4);
      ctx.lineTo(fanousX + 10, fanousY + 20);
      ctx.lineTo(fanousX - 10, fanousY + 20);
      ctx.lineTo(fanousX - 18, fanousY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.globalAlpha = sceneAlpha * (0.42 + 0.56 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(fanousX, fanousY + 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, fanousX, groundY, 260 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_brass_qibla_armillary": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.9);
      const sphereY = groundY - 178;
      drawSoftGlow(ctx, cx, sphereY, 154 + bloom * 144, pal, (0.24 + 0.40 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 22, 92, 22, 5);
      ctx.roundRect(cx - 24, groundY - 118, 48, 96, 5);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(cx, sphereY, 64, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(cx, sphereY, 62, 24, 0.24 + bloom * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, sphereY, 24, 62, -0.30 - bloom * 0.52, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 46, sphereY + 20);
      ctx.lineTo(cx + 46, sphereY - 20);
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(cx, sphereY, 10, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.52 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const ang = (i / 8) * Math.PI * 2 + localT * 0.34;
        const rad = 58 + mu * 120;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`
          : `rgba(52, 211, 153, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, sphereY + Math.sin(ang) * rad * 0.72, 2.8 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 274 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_emerald_courtyard_fanous": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.1);
      const fanousY = groundY - 172;
      drawSoftGlow(ctx, cx, fanousY, 156 + bloom * 150, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#94A3B8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 96, 92, 96, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#047857";
      ctx.beginPath();
      ctx.moveTo(cx - 32, groundY - 96);
      ctx.lineTo(cx - 46, groundY - 210);
      ctx.lineTo(cx + 46, groundY - 210);
      ctx.lineTo(cx + 32, groundY - 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#6EE7B7";
      ctx.globalAlpha = sceneAlpha * (0.38 + 0.60 * bloom) * pulse;
      ctx.beginPath();
      ctx.roundRect(cx - 22, groundY - 196, 44, 72, 6);
      ctx.fill();

      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(cx - 48, groundY - 210);
      ctx.quadraticCurveTo(cx, groundY - 268, cx + 48, groundY - 210);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.54 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const ang = (i / 8) * Math.PI * 2 + localT * 0.32;
        const rad = 54 + mu * 124;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(110, 231, 183, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`
          : `rgba(254, 240, 138, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, fanousY + Math.sin(ang) * rad * 0.72, 2.8 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_pistachio_halwa_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const gx = lerp(hostX + 74, guestX - 68, smoothstep(clamp01((p - 0.42) / 0.30)));
      const gy = groundY - 148 - Math.sin(smoothstep(clamp01((p - 0.42) / 0.30)) * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 122 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 24, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const dxOff of [-9, -3, 3, 9]) {
        ctx.fillStyle = "#FDE68A";
        ctx.beginPath();
        ctx.roundRect(gx + dxOff - 3, gy + 5, 6, 5.5, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#10B981";
        ctx.beginPath();
        ctx.arc(gx + dxOff, gy + 6.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.30 + 0.70 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_cordoba_qandil_crane": {
      const approach = smoothstep(clamp01(p / 0.34));
      const hoist = smoothstep(clamp01((p - 0.30) / 0.52));
      const actorX = lerp(cx - 118, cx - 54, approach);
      const postX = cx + 76;
      const hookY = groundY - 228;
      const qx = postX - 28;
      const qy = lerp(groundY - 144, hookY + 28, hoist);
      const pulse = 0.84 + 0.16 * Math.sin(localT * 3.0);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, -2, hoist),
        torsoLean: lerp(0.08, -0.05, hoist),
        headTilt: lerp(0.05, -0.18, hoist),
        lShoulder: lerp(0.38, 0.76, hoist),
        lElbow: lerp(0.62, 0.50, hoist),
        rShoulder: lerp(0.56, 1.24, hoist),
        rElbow: lerp(0.60, 0.36, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 118 + hoist * 124, pal, (0.22 + 0.40 * hoist * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.fillRect(postX - 18, groundY - 16, 36, 16);
      ctx.strokeRect(postX - 18, groundY - 16, 36, 16);
      ctx.fillRect(postX - 9, hookY, 18, groundY - 16 - hookY);
      ctx.strokeRect(postX - 9, hookY, 18, groundY - 16 - hookY);

      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 6);
      ctx.quadraticCurveTo(postX - 14, hookY - 14, qx, hookY + 4);
      ctx.stroke();

      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(qx, qy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(qx, qy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 264 * (0.30 + 0.70 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_cordoba_brass_sundial": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const dialY = groundY - 156;
      drawSoftGlow(ctx, cx, dialY, 148 + bloom * 144, pal, (0.24 + 0.40 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6C7B2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 22, 96, 22, 5);
      ctx.roundRect(cx - 26, dialY + 14, 52, groundY - 22 - (dialY + 14), 4);
      ctx.roundRect(cx - 52, dialY, 104, 16, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(cx, dialY - 4, 44, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const gnomonX = cx + Math.sin(localT * 1.1 + bloom * 1.6) * 18;
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.moveTo(cx - 18, dialY - 4);
      ctx.lineTo(gnomonX, dialY - 56);
      ctx.lineTo(cx + 18, dialY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const ang = -Math.PI * 0.85 + (i / 7) * Math.PI * 0.70;
        const len = 48 + bloom * 82;
        ctx.strokeStyle = `rgba(253, 224, 132, ${(0.34 + 0.46 * bloom * pulse).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 24, dialY - 12 + Math.sin(ang) * 24);
        ctx.lineTo(cx + Math.cos(ang) * len, dialY - 12 + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_cordoba_crescent_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.1);
      const qandilY = groundY - 178;
      drawSoftGlow(ctx, cx, qandilY, 156 + bloom * 150, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 94, 92, 94, 7);
      ctx.fill();
      ctx.stroke();

      // Chased brass stem seamlessly grounding crescent qandil globe onto marble pedestal
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 34, 24, groundY - 94 - (qandilY + 34) + 2, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.arc(cx, qandilY, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FDE68A";
      ctx.globalAlpha = sceneAlpha * (0.42 + 0.56 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, qandilY, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(cx - 40, qandilY - 30);
      ctx.quadraticCurveTo(cx, qandilY - 76, cx + 40, qandilY - 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const mu = (((localT * 0.54 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const ang = (i / 8) * Math.PI * 2 + localT * 0.30;
        const rad = 54 + mu * 124;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`
          : `rgba(245, 158, 11, ${(mSin * mSin * (0.44 + 0.50 * bloom)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, qandilY + Math.sin(ang) * rad * 0.72, 2.8 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    // Pass 44 Real-Action 1: 2-actor honey-sesame halwa & clove-orange tea hospitality
    case "share_cordoba_halwa_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoff = smoothstep(clamp01((p - 0.42) / 0.30));
      const trayX = lerp(hostX + 74, guestX - 68, handoff);
      const trayY = groundY - 148 - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, trayY, 118 + barakah * 88, pal, (0.20 + 0.34 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(trayX, trayY + 8, 30, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dx of [-12, 0, 12]) {
        ctx.fillStyle = "#F5C451";
        ctx.beginPath();
        ctx.moveTo(trayX + dx, trayY - 2);
        ctx.lineTo(trayX + dx + 7, trayY + 4);
        ctx.lineTo(trayX + dx, trayY + 9);
        ctx.lineTo(trayX + dx - 7, trayY + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.25 + 0.75 * handoff), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    // Pass 44 Real-Action 2: Raise carved alabaster mihrab lantern via arched brass hoist
    case "raise_alabaster_mihrab_lantern_act": {
      const approach = smoothstep(clamp01(p / 0.32));
      const hoist = smoothstep(clamp01((p - 0.30) / 0.54));
      const ax = lerp(cx - 140, cx - 54, approach);
      const standX = cx + 76;
      const lampX = standX - 20;
      const lampY = lerp(groundY - 126, groundY - 210, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 1, hoist),
        torsoLean: lerp(0.05, -0.06, hoist),
        headTilt: lerp(0.02, -0.14, hoist),
        lShoulder: lerp(0.42, 0.90, hoist),
        lElbow: lerp(0.64, 0.48, hoist),
        rShoulder: lerp(0.56, 1.20, hoist),
        rElbow: lerp(0.58, 0.38, hoist),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.35),
      };
      const sk = computeSkeleton(ax, groundY, 1.05, 1, rig);

      drawSoftGlow(ctx, lampX, lampY, 108 + hoist * 124, pal, (0.28 + 0.44 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: ax,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(standX, groundY);
      ctx.lineTo(standX, groundY - 266);
      ctx.quadraticCurveTo(standX, groundY - 284, lampX, groundY - 274);
      ctx.stroke();

      ctx.strokeStyle = "rgba(254, 243, 199, 0.84)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(lampX, groundY - 274);
      ctx.lineTo(lampX, lampY - 22);
      ctx.moveTo(lampX, groundY - 274);
      ctx.lineTo(sk.rHand.x, sk.rHand.y);
      ctx.stroke();

      ctx.fillStyle = "#FEF3C7";
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, standX, groundY, 260 * (0.26 + 0.74 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    // Pass 44 Real-Action 3: Pure inanimate symbolic Cordoba alabaster horseshoe arch easel
    case "symbolic_cordoba_alabaster_archway": {
      const bloom = smoothstep(clamp01((p - 0.08) / 0.78));
      const panelY = groundY - 178;
      drawSoftGlow(ctx, cx, panelY, 132 + bloom * 144, pal, (0.24 + 0.46 * bloom) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded cedar carving easel
      ctx.strokeStyle = "#6B4226";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx - 64, groundY);
      ctx.lineTo(cx - 12, panelY - 82);
      ctx.moveTo(cx + 64, groundY);
      ctx.lineTo(cx + 12, panelY - 82);
      ctx.stroke();

      // Alabaster relief panel with glowing Cordoba horseshoe arch
      ctx.fillStyle = "#EFE5D1";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.fillRect(cx - 56, panelY - 68, 112, 136);
      ctx.strokeRect(cx - 56, panelY - 68, 112, 136);

      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.arc(cx, panelY - 8, 36, Math.PI * 0.82, Math.PI * 2.18);
      ctx.stroke();

      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.45 + 0.50 * bloom).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, panelY - 8, 24 * (0.65 + 0.35 * bloom), Math.PI * 0.84, Math.PI * 2.16);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    // Pass 44 Real-Action 4: Pure inanimate symbolic Baghdad water-astrolabe meridian plinth
    case "symbolic_baghdad_astrolabe_meridian": {
      const align = smoothstep(clamp01((p - 0.08) / 0.78));
      const topY = groundY - 178;
      const cy = topY - 34;
      const spin = localT * 0.58 + align * 1.15;

      drawSoftGlow(ctx, cx, cy, 136 + align * 148, pal, (0.24 + 0.46 * align) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded limestone water-astrolabe plinth
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.fillRect(cx - 32, topY + 26, 64, groundY - (topY + 26));
      ctx.strokeRect(cx - 32, topY + 26, 64, groundY - (topY + 26));
      ctx.fillRect(cx - 62, groundY - 24, 124, 24);
      ctx.strokeRect(cx - 62, groundY - 24, 124, 24);

      // Lapis water mirror pool
      ctx.fillStyle = "#0284C7";
      ctx.beginPath();
      ctx.ellipse(cx, topY + 24, 42, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating brass meridian rings & celestial beam
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56, Math.max(8, Math.abs(Math.cos(spin)) * 46), 0.34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(191, 219, 254, ${(0.44 + 0.52 * align).toFixed(3)})`;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 56);
      ctx.lineTo(cx, cy - 190 * (0.35 + 0.65 * align));
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * align), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_almond_briouat_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 124 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Glazed turquoise Fez platter with golden triangular almond briouat pastries
      ctx.fillStyle = "#0F766E";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const bx of [-12, 0, 12]) {
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.moveTo(gx + bx - 6, gy + 9);
        ctx.lineTo(gx + bx, gy - 2);
        ctx.lineTo(gx + bx + 6, gy + 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_qarawiyyin_fanous_hoist": {
      const approach = smoothstep(clamp01(p / 0.34));
      const hoist = smoothstep(clamp01((p - 0.32) / 0.54));
      const actorX = lerp(cx - 140, cx - 56, approach);
      const postX = cx + 82;
      const hookY = groundY - 302;
      const qx = postX - 46;
      const qy = lerp(groundY - 142, hookY + 62, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 2, hoist),
        torsoLean: lerp(0.08, -0.06, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.42, 0.88, hoist),
        lElbow: lerp(0.60, 0.42, hoist),
        rShoulder: lerp(0.64, 1.26, hoist),
        rElbow: lerp(0.56, 0.34, hoist),
        breath: Math.sin(localT * 2.5) * 0.9,
      };
      drawSoftGlow(ctx, qx, qy, 130 + hoist * 124, pal, (0.22 + 0.44 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded Qarawiyyin limestone hoist post & arched arm
      ctx.fillStyle = "#D6C7B2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 18, groundY - 18, 36, 18);
      ctx.strokeRect(postX - 18, groundY - 18, 36, 18);
      ctx.fillRect(postX - 9, hookY, 18, groundY - 18 - hookY);
      ctx.strokeRect(postX - 9, hookY, 18, groundY - 18 - hookY);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 10);
      ctx.quadraticCurveTo(postX - 24, hookY - 18, qx, hookY + 6);
      ctx.lineTo(qx, qy - 22);
      ctx.stroke();
      // Pierced bronze octagonal Qarawiyyin fanous
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(qx, qy - 24);
      ctx.lineTo(qx + 18, qy - 10);
      ctx.lineTo(qx + 18, qy + 12);
      ctx.lineTo(qx, qy + 24);
      ctx.lineTo(qx - 18, qy + 12);
      ctx.lineTo(qx - 18, qy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.beginPath();
      ctx.arc(qx, qy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(qx, qy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 268 * (0.30 + 0.70 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_fez_water_astrolabe": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const topY = groundY - 158;
      drawSoftGlow(ctx, cx, topY, 146 + bloom * 144, pal, (0.24 + 0.40 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved Fez cedar pedestal
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 50, groundY - 22, 100, 22, 5);
      ctx.roundRect(cx - 24, topY + 14, 48, groundY - 22 - (topY + 14), 4);
      ctx.roundRect(cx - 54, topY, 108, 16, 5);
      ctx.fill();
      ctx.stroke();
      // Turquoise water mirror basin
      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.ellipse(cx, topY - 2, 46, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Brass astrolabe ring & rotating alidade
      const ringY = topY - 58;
      ctx.fillStyle = "#B45309";
      ctx.fillRect(cx - 6, topY - 18, 12, 18);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, ringY, 40, 0, Math.PI * 2);
      ctx.stroke();
      const ang = -0.65 + bloom * 1.15 + Math.sin(localT * 1.2) * 0.12;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 44, ringY - Math.sin(ang) * 44);
      ctx.lineTo(cx + Math.cos(ang) * 44, ringY + Math.sin(ang) * 44);
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.beginPath();
      ctx.arc(cx, ringY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_qarawiyyin_bronze_fanous": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const fanousY = groundY - 184;
      drawSoftGlow(ctx, cx, fanousY, 156 + bloom * 150, pal, (0.24 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded limestone plinth + chased bronze stem connecting fanous flush to floor
      ctx.fillStyle = "#D6C7B2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.roundRect(cx - 12, fanousY + 34, 24, groundY - 92 - (fanousY + 34) + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Octagonal pierced bronze fanous body + turquoise jewel glow
      ctx.fillStyle = "#92400E";
      ctx.beginPath();
      ctx.moveTo(cx, fanousY - 46);
      ctx.lineTo(cx + 36, fanousY - 18);
      ctx.lineTo(cx + 36, fanousY + 20);
      ctx.lineTo(cx, fanousY + 42);
      ctx.lineTo(cx - 36, fanousY + 20);
      ctx.lineTo(cx - 36, fanousY - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.globalAlpha = sceneAlpha * (0.44 + 0.54 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, fanousY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cx, fanousY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_maqrud_sofra_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 126 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Chased Andalusi brass platter with honey-glazed walnut-date maqrud diamonds
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dxOff of [-12, 0, 12]) {
        ctx.fillStyle = "#B45309";
        ctx.beginPath();
        ctx.moveTo(gx + dxOff, gy - 2);
        ctx.lineTo(gx + dxOff + 6.5, gy + 4);
        ctx.lineTo(gx + dxOff, gy + 9);
        ctx.lineTo(gx + dxOff - 6.5, gy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_alhambra_qandil_act": {
      const grasp = smoothstep(clamp01(p / 0.30));
      const hoist = smoothstep(clamp01((p - 0.26) / 0.56));
      const actorX = cx - 84;
      const postX = cx + 108;
      const hookY = groundY - 266;
      const qx = postX - 24;
      const qy = lerp(groundY - 146, hookY + 38, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 2, hoist),
        torsoLean: lerp(0.06, -0.05, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.38, 0.88, hoist),
        lElbow: lerp(0.60, 0.42, hoist),
        rShoulder: lerp(0.56, 1.24, hoist),
        rElbow: lerp(0.54, 0.36, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 118 + hoist * 108, pal, (0.24 + 0.42 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Granada marble hoist pillar & bronze horseshoe crane
      ctx.fillStyle = "#D6C7B2";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(postX - 24, groundY - 18, 48, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(postX - 11, hookY, 22, groundY - 18 - hookY, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 6);
      ctx.quadraticCurveTo(postX - 12, hookY - 12, qx, hookY + 4);
      ctx.lineTo(qx, qy - 20);
      ctx.stroke();
      // Star-pierced Alhambra amber qandil
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(qx, qy - 20);
      ctx.lineTo(qx + 16, qy - 7);
      ctx.lineTo(qx + 14, qy + 11);
      ctx.lineTo(qx, qy + 20);
      ctx.lineTo(qx - 14, qy + 11);
      ctx.lineTo(qx - 16, qy - 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.48 + 0.50 * grasp * hoist);
      ctx.beginPath();
      ctx.arc(qx, qy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 240 * (0.28 + 0.72 * hoist), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_alhambra_muqarnas_arch": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const archCy = groundY - 196;
      drawSoftGlow(ctx, cx, archCy, 148 + bloom * 116, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved Alhambra cedar muqarnas arch frame (0 human anatomy)
      ctx.fillStyle = "#7C4A24";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.roundRect(cx - 72, groundY - 310, 144, 310, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1E140E";
      ctx.beginPath();
      ctx.arc(cx, archCy, 46, Math.PI, 0);
      ctx.lineTo(cx + 46, groundY);
      ctx.lineTo(cx - 46, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mother-of-pearl muqarnas octagram star glowing inside arch
      ctx.strokeStyle = "#FEF9C3";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + localT * 0.22;
        const r = i % 2 === 0 ? 34 * (0.7 + 0.3 * bloom) : 18 * (0.7 + 0.3 * bloom);
        const px = cx + Math.cos(a) * r;
        const py = archCy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_granada_brass_quadrant": {
      const bloom = smoothstep(clamp01(p / 0.78));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.9);
      const quadCy = groundY - 216;
      const tilt = -0.22 + bloom * 0.44 + Math.sin(localT * 1.3) * 0.06;
      drawSoftGlow(ctx, cx, quadCy, 146 + bloom * 112, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Stepped Granada marble plinth (0 human anatomy)
      ctx.fillStyle = "#E7E2D8";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 56, groundY - 24, 112, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 28, groundY - 172, 56, 148, 5);
      ctx.fill();
      ctx.stroke();
      // Engraved brass Qibla quadrant arc + silk plumb-bob
      ctx.save();
      ctx.translate(cx, quadCy);
      ctx.rotate(tilt);
      ctx.fillStyle = "#D99B2B";
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.arc(0, -34, 62, 0, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#FEF9C3";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, quadCy - 26);
      ctx.lineTo(cx + Math.sin(localT * 2.0) * 6, quadCy + 38);
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.arc(cx + Math.sin(localT * 2.0) * 6, quadCy + 40, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    // Pass 49 Real-Action 1: 2-actor Fez warm almond-honey sfouf & mint tea hospitality
    case "share_fez_sfouf_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoff = smoothstep(clamp01((p - 0.42) / 0.30));
      const trayX = lerp(hostX + 74, guestX - 68, handoff);
      const trayY = groundY - 148 - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, trayY, 120 + barakah * 88, pal, (0.20 + 0.34 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(trayX, trayY + 8, 30, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dx of [-12, 0, 12]) {
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.roundRect(trayX + dx - 6, trayY - 2, 12, 10, 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.25 + 0.75 * handoff), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    // Pass 49 Real-Action 2: Hoist faceted emerald-gold Fez qandil via arched brass crane
    case "hoist_fez_emerald_qandil_act": {
      const approach = smoothstep(clamp01(p / 0.32));
      const hoist = smoothstep(clamp01((p - 0.30) / 0.54));
      const ax = lerp(cx - 140, cx - 54, approach);
      const standX = cx + 76;
      const lampX = standX - 20;
      const lampY = lerp(groundY - 124, groundY - 212, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 1, hoist),
        torsoLean: lerp(0.05, -0.06, hoist),
        headTilt: lerp(0.02, -0.14, hoist),
        lShoulder: lerp(0.42, 0.90, hoist),
        lElbow: lerp(0.64, 0.48, hoist),
        rShoulder: lerp(0.56, 1.20, hoist),
        rElbow: lerp(0.58, 0.38, hoist),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.35),
      };
      const sk = computeSkeleton(ax, groundY, 1.05, 1, rig);

      drawSoftGlow(ctx, lampX, lampY, 110 + hoist * 124, pal, (0.28 + 0.44 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: ax,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(standX, groundY);
      ctx.lineTo(standX, groundY - 266);
      ctx.quadraticCurveTo(standX, groundY - 284, lampX, groundY - 274);
      ctx.stroke();

      ctx.strokeStyle = "rgba(254, 243, 199, 0.84)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(lampX, groundY - 274);
      ctx.lineTo(lampX, lampY - 22);
      ctx.moveTo(lampX, groundY - 274);
      ctx.lineTo(sk.rHand.x, sk.rHand.y);
      ctx.stroke();

      ctx.fillStyle = "#34D399";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(lampX, lampY - 24);
      ctx.lineTo(lampX + 18, lampY - 5);
      ctx.lineTo(lampX + 13, lampY + 20);
      ctx.lineTo(lampX - 13, lampY + 20);
      ctx.lineTo(lampX - 18, lampY - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, standX, groundY, 260 * (0.26 + 0.74 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    // Pass 49 Real-Action 3: Pure inanimate symbolic Fez cedar 8-fold octagram arch easel
    case "symbolic_fez_cedar_octagram_arch": {
      const bloom = smoothstep(clamp01((p - 0.08) / 0.78));
      const panelY = groundY - 178;
      drawSoftGlow(ctx, cx, panelY, 134 + bloom * 144, pal, (0.24 + 0.46 * bloom) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.strokeStyle = "#633D22";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx - 64, groundY);
      ctx.lineTo(cx - 12, panelY - 82);
      ctx.moveTo(cx + 64, groundY);
      ctx.lineTo(cx + 12, panelY - 82);
      ctx.stroke();

      ctx.fillStyle = "#134E4A";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.2;
      ctx.fillRect(cx - 56, panelY - 68, 112, 136);
      ctx.strokeRect(cx - 56, panelY - 68, 112, 136);

      const starR = 26 + 18 * bloom;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.52 + 0.44 * bloom).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + localT * 0.14;
        const rr = i % 2 === 0 ? starR : starR * 0.56;
        const px = cx + Math.cos(a) * rr;
        const py = panelY + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    // Pass 49 Real-Action 4: Pure inanimate symbolic Qayrawan meridian brass sphere plinth
    case "symbolic_qayrawan_meridian_sphere": {
      const align = smoothstep(clamp01((p - 0.08) / 0.78));
      const topY = groundY - 178;
      const cy = topY - 34;
      const spin = localT * 0.56 + align * 1.15;

      drawSoftGlow(ctx, cx, cy, 136 + align * 148, pal, (0.24 + 0.46 * align) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6C7B2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.8;
      ctx.fillRect(cx - 32, topY + 26, 64, groundY - (topY + 26));
      ctx.strokeRect(cx - 32, topY + 26, 64, groundY - (topY + 26));
      ctx.fillRect(cx - 62, groundY - 24, 124, 24);
      ctx.strokeRect(cx - 62, groundY - 24, 124, 24);

      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#5EEAD4";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56, Math.hypot(Math.cos(spin), 0.18) * 44, 0.34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(153, 246, 228, ${(0.44 + 0.52 * align).toFixed(3)})`;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 56);
      ctx.lineTo(cx, cy - 190 * (0.35 + 0.65 * align));
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * align), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_maqrud_pastry_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 124 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded inlaid cedar hospitality sofra centered between brothers
      const sx = cx + 8;
      ctx.fillStyle = "#633D22";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      // Chased brass platter with honeyed pistachio-fig maqrud diamonds
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dxOff of [-12, 0, 12]) {
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.moveTo(gx + dxOff, gy - 4);
        ctx.lineTo(gx + dxOff + 6.5, gy + 2);
        ctx.lineTo(gx + dxOff, gy + 7);
        ctx.lineTo(gx + dxOff - 6.5, gy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#34D399";
        ctx.beginPath();
        ctx.arc(gx + dxOff, gy + 1.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_alhambra_qandil_hoist": {
      const grasp = smoothstep(clamp01(p / 0.28));
      const hoist = smoothstep(clamp01((p - 0.26) / 0.56));
      const shimmer = 0.84 + 0.16 * Math.sin(localT * 3.0);
      const actorX = cx - 78;
      const postX = cx + 96;
      const hookY = groundY - 318;
      const qx = postX - 38;
      const qy = lerp(groundY - 178, hookY + 54, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, hoist),
        torsoLean: lerp(0.10, -0.04, hoist),
        headTilt: lerp(-0.06, -0.20, hoist),
        lShoulder: lerp(0.76, 0.44, hoist),
        lElbow: lerp(0.46, 0.78, hoist),
        rShoulder: lerp(0.94, 0.56, hoist),
        rElbow: lerp(0.40, 0.72, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 128 + hoist * 124, pal, (0.24 + 0.42 * hoist * shimmer) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.08,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded twin-toned marble plinth & arched brass hoist crane
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 24, groundY - 22, 48, 22);
      ctx.strokeRect(postX - 24, groundY - 22, 48, 22);
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(postX, groundY - 22);
      ctx.lineTo(postX, hookY + 24);
      ctx.quadraticCurveTo(postX, hookY - 4, qx, hookY + 10);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(qx, hookY + 10);
      ctx.lineTo(qx, qy - 26);
      ctx.moveTo(qx, hookY + 10);
      ctx.lineTo(actorX + 52, groundY - 178 + hoist * 28);
      ctx.stroke();
      // Hexagonal cobalt-and-gold Alhambra qandil lantern
      ctx.fillStyle = "#1D4ED8";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(qx, qy - 28);
      ctx.lineTo(qx + 22, qy - 8);
      ctx.lineTo(qx + 18, qy + 18);
      ctx.lineTo(qx, qy + 30);
      ctx.lineTo(qx - 18, qy + 18);
      ctx.lineTo(qx - 22, qy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.48 + 0.50 * hoist) * shimmer;
      ctx.beginPath();
      ctx.arc(qx, qy + 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 260 * (0.28 + 0.72 * hoist * grasp), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_granada_celestial_globe": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const globeY = groundY - 216;
      const rot = -0.5 + bloom * 1.25 + Math.sin(localT * 1.2) * 0.10;
      drawSoftGlow(ctx, cx, globeY, 152 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved walnut Granada meridian pedestal
      ctx.fillStyle = "#5C3A21";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 48, groundY - 24, 96, 24);
      ctx.strokeRect(cx - 48, groundY - 24, 96, 24);
      ctx.fillRect(cx - 22, groundY - 148, 44, 124);
      ctx.strokeRect(cx - 22, groundY - 148, 44, 124);
      ctx.fillRect(cx - 52, groundY - 166, 104, 18);
      ctx.strokeRect(cx - 52, groundY - 166, 104, 18);
      // Pierced brass meridian cradle + cobalt-enamel celestial globe
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(cx, globeY, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.arc(cx, globeY, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, globeY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 40, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_alhambra_cobalt_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 158 + bloom * 150, pal, (0.24 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded marble Alhambra pedestal + chased brass stem
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 34, 24, groundY - 92 - (qandilY + 34) + 2, 4);
      ctx.fill();
      ctx.stroke();
      // Hexagonal pierced cobalt-and-gold Alhambra qandil body
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(cx, qandilY - 46);
      ctx.lineTo(cx + 36, qandilY - 16);
      ctx.lineTo(cx + 32, qandilY + 22);
      ctx.lineTo(cx, qandilY + 42);
      ctx.lineTo(cx - 32, qandilY + 22);
      ctx.lineTo(cx - 36, qandilY - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#93C5FD";
      ctx.globalAlpha = sceneAlpha * (0.44 + 0.54 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, qandilY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cx, qandilY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_samarkand_apricot_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 128 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#6B3F22";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#F59E0B" : "#10B981";
        ctx.beginPath();
        ctx.arc(gx + i * 7.5, gy + 1.5 - (i === 0 ? 3 : 0), 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 242 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_sultan_hassan_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.24) / 0.58));
      const shimmer = 0.84 + 0.16 * Math.sin(localT * 3.1);
      const actorX = cx - 78;
      const postX = cx + 96;
      const hookY = groundY - 318;
      const qx = postX - 38;
      const qy = lerp(groundY - 178, hookY + 54, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, hoist),
        torsoLean: lerp(0.10, -0.04, hoist),
        headTilt: lerp(-0.06, -0.20, hoist),
        lShoulder: lerp(0.76, 0.44, hoist),
        lElbow: lerp(0.46, 0.78, hoist),
        rShoulder: lerp(0.94, 0.56, hoist),
        rElbow: lerp(0.40, 0.72, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 132 + hoist * 124, pal, (0.24 + 0.44 * hoist * shimmer) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.08,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6C5A5";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, hookY, 20, groundY - hookY);
      ctx.strokeRect(postX - 10, hookY, 20, groundY - hookY);
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 14);
      ctx.quadraticCurveTo(postX - 20, hookY - 8, qx, hookY + 14);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(actorX + 58, groundY - 178 + hoist * 28);
      ctx.lineTo(qx, hookY + 14);
      ctx.lineTo(qx, qy - 22);
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(qx - 15, qy - 22);
      ctx.lineTo(qx + 15, qy - 22);
      ctx.quadraticCurveTo(qx + 22, qy + 2, qx + 12, qy + 22);
      ctx.lineTo(qx - 12, qy + 22);
      ctx.quadraticCurveTo(qx - 22, qy + 2, qx - 15, qy - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38BDF8";
      ctx.fillRect(qx - 16, qy - 4, 32, 7);
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 250 * (0.28 + 0.72 * hoist), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_samarkand_meridian_sextant": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const arcCy = groundY - 210;
      const sightAng = lerp(Math.PI * 0.68, Math.PI * 1.32, bloom);
      drawSoftGlow(ctx, cx, arcCy, 154 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(cx - 52, groundY - 24, 104, 24);
      ctx.strokeRect(cx - 52, groundY - 24, 104, 24);
      ctx.fillStyle = "#1E3A8A";
      ctx.fillRect(cx - 24, groundY - 152, 48, 128);
      ctx.strokeRect(cx - 24, groundY - 152, 48, 128);
      ctx.fillStyle = "#D97706";
      ctx.fillRect(cx - 46, groundY - 168, 92, 16);
      ctx.strokeRect(cx - 46, groundY - 168, 92, 16);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(cx, arcCy, 58, Math.PI * 0.60, Math.PI * 1.40);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, arcCy);
      ctx.lineTo(cx + Math.cos(sightAng) * 58, arcCy + Math.sin(sightAng) * 58);
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(sightAng) * 58, arcCy + Math.sin(sightAng) * 58, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_sultan_hassan_amber_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6C5A5";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9A6B3F";
      ctx.fillRect(cx - 48, groundY - 56, 96, 16);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 36, 24, groundY - 92 - (qandilY + 36) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(cx - 26, qandilY - 44);
      ctx.lineTo(cx + 26, qandilY - 44);
      ctx.quadraticCurveTo(cx + 38, qandilY + 4, cx + 22, qandilY + 40);
      ctx.lineTo(cx - 22, qandilY + 40);
      ctx.quadraticCurveTo(cx - 38, qandilY + 4, cx - 26, qandilY - 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0284C7";
      ctx.fillRect(cx - 28, qandilY - 6, 56, 11);
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.48 + 0.50 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, qandilY - 4, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    // Pass 53 Real-Action 1: 2-actor Damascus warm pistachio-date maamoul hospitality
    case "share_damascus_maamoul_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.17, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.96, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoff = smoothstep(clamp01((p - 0.42) / 0.30));
      const trayX = lerp(hostX + 74, guestX - 68, handoff);
      const trayY = groundY - 148 - Math.sin(handoff * Math.PI) * 18;

      drawSoftGlow(ctx, (hostX + guestX) * 0.5, trayY, 124 + barakah * 90, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });

      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(trayX, trayY + 8, 30, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dx of [-11, 0, 11]) {
        ctx.fillStyle = "#EAB308";
        ctx.beginPath();
        ctx.arc(trayX + dx, trayY + 5, 6.2, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#34D399";
        ctx.beginPath();
        ctx.arc(trayX + dx, trayY + 1, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.25 + 0.75 * handoff), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    // Pass 53 Real-Action 2: Hoist glowing amber-jade Qayrawan qandil via arched brass pulley
    case "hoist_qayrawan_qandil_pulley": {
      const approach = smoothstep(clamp01(p / 0.32));
      const hoist = smoothstep(clamp01((p - 0.30) / 0.54));
      const ax = lerp(cx - 140, cx - 54, approach);
      const standX = cx + 76;
      const lampX = standX - 22;
      const lampY = lerp(groundY - 126, groundY - 214, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 1, hoist),
        torsoLean: lerp(0.05, -0.06, hoist),
        headTilt: lerp(0.02, -0.14, hoist),
        lShoulder: lerp(0.42, 0.90, hoist),
        lElbow: lerp(0.62, 0.44, hoist),
        rShoulder: lerp(0.58, 1.06, hoist),
        rElbow: lerp(0.58, 0.38, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + hoist * 124, pal, (0.22 + 0.42 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: ax,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C7B69B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(standX - 10, groundY - 270, 20, 270);
      ctx.strokeRect(standX - 10, groundY - 270, 20, 270);
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(standX, groundY - 260);
      ctx.quadraticCurveTo(standX - 12, groundY - 276, lampX, groundY - 264);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lampX, groundY - 264);
      ctx.lineTo(lampX, lampY - 22);
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(lampX, lampY - 24);
      ctx.lineTo(lampX + 18, lampY - 6);
      ctx.lineTo(lampX + 15, lampY + 14);
      ctx.lineTo(lampX, lampY + 24);
      ctx.lineTo(lampX - 15, lampY + 14);
      ctx.lineTo(lampX - 18, lampY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.25 + 0.75 * hoist), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    // Pass 53 Real-Action 3 (Symbolic 0-human): Qayrawan limestone plinth with brass equatorial azimuth ring
    case "symbolic_qayrawan_equatorial_ring": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const ringY = groundY - 186;
      drawSoftGlow(ctx, cx, ringY, 152 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C9B79C";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 50, groundY - 96, 100, 96, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, ringY + 42, 24, groundY - 96 - (ringY + 42) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, ringY);
      ctx.rotate(-0.4 + bloom * 0.9);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#2DD4BF";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 16, 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.lineTo(44, 0);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 272 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    // Pass 53 Real-Action 4 (Symbolic 0-human): Qayrawan marble column with pierced amber-jade qandil
    case "symbolic_qayrawan_amber_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 158 + bloom * 150, pal, (0.24 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C7B69B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 34, 24, groundY - 92 - (qandilY + 34) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(cx, qandilY - 46);
      ctx.lineTo(cx + 36, qandilY - 16);
      ctx.lineTo(cx + 32, qandilY + 22);
      ctx.lineTo(cx, qandilY + 42);
      ctx.lineTo(cx - 32, qandilY + 22);
      ctx.lineTo(cx - 36, qandilY - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5EEAD4";
      ctx.globalAlpha = sceneAlpha * (0.44 + 0.54 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, qandilY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cx, qandilY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_baklava_sofra_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 90, pal, (0.22 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Chased brass platter with honey-pistachio baklava diamonds
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dxOff of [-12, 0, 12]) {
        ctx.fillStyle = "#D97706";
        ctx.beginPath();
        ctx.moveTo(gx + dxOff, gy - 2);
        ctx.lineTo(gx + dxOff + 6.5, gy + 4);
        ctx.lineTo(gx + dxOff, gy + 9);
        ctx.lineTo(gx + dxOff - 6.5, gy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#10B981";
        ctx.beginPath();
        ctx.arc(gx + dxOff, gy + 3, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 244 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_qayrawan_chandelier_act": {
      const hoist = smoothstep(clamp01((p - 0.24) / 0.58));
      const actorX = cx - 84;
      const postX = cx + 108;
      const hookY = groundY - 268;
      const qx = postX - 28;
      const qy = lerp(groundY - 144, hookY + 42, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 2, hoist),
        torsoLean: lerp(0.06, -0.05, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.38, 0.88, hoist),
        lElbow: lerp(0.60, 0.42, hoist),
        rShoulder: lerp(0.56, 1.24, hoist),
        rElbow: lerp(0.54, 0.36, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 122 + hoist * 110, pal, (0.24 + 0.44 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded sandstone Qayrawan winch stanchion & two-tier bronze chandelier
      ctx.fillStyle = "#B99972";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.6;
      ctx.fillRect(postX - 18, groundY - 18, 36, 18);
      ctx.strokeRect(postX - 18, groundY - 18, 36, 18);
      ctx.fillRect(postX - 8, hookY, 16, groundY - 18 - hookY);
      ctx.strokeRect(postX - 8, hookY, 16, groundY - 18 - hookY);
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 6);
      ctx.quadraticCurveTo(postX - 16, hookY - 14, qx, hookY + 8);
      ctx.lineTo(qx, qy - 10);
      ctx.stroke();
      ctx.fillStyle = "#B47B22";
      ctx.beginPath();
      ctx.ellipse(qx, qy - 2, 18, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(qx, qy + 11, 28, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 260 * (0.28 + 0.72 * hoist), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_qayrawan_teak_minbar_arch": {
      const bloom = smoothstep(clamp01(p / 0.78));
      const pulse = 0.85 + 0.15 * Math.sin(localT * 2.7);
      const archCy = groundY - 210;
      drawSoftGlow(ctx, cx, archCy, 150 + bloom * 116, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded carved Qayrawan teak minbar archway (0 human anatomy)
      ctx.fillStyle = "#5C371E";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.roundRect(cx - 102, groundY - 26, 204, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 84, groundY - 278, 28, 252, 5);
      ctx.roundRect(cx + 56, groundY - 278, 28, 252, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, groundY - 278, 70, Math.PI, 0);
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#7A4A27";
      ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = "#FDE68A";
      ctx.stroke();
      // Central pierced Qayrawan octagram teak rosette rotating softly
      ctx.save();
      ctx.translate(cx, archCy - 18);
      ctx.rotate(bloom * 0.32 + Math.sin(localT * 1.1) * 0.06);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.0;
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.rotate((r * Math.PI) / 4);
        ctx.strokeRect(-26, -26, 52, 52);
        ctx.restore();
      }
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_samarkand_brass_sextant": {
      const bloom = smoothstep(clamp01(p / 0.78));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.9);
      const sexCy = groundY - 210;
      const alidadeAng = -0.64 + bloom * 1.16 + Math.sin(localT * 1.2) * 0.05;
      drawSoftGlow(ctx, cx, sexCy, 148 + bloom * 114, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Samarkand travertine-marble & turquoise tile plinth (0 human anatomy)
      ctx.fillStyle = "#D8CFC2";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 60, groundY - 24, 120, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 30, groundY - 172, 60, 148, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(cx - 24, groundY - 146, 48, 16);
      // Graduated brass Samarkand meridian sextant arc & sweeping alidade
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 6.0;
      ctx.beginPath();
      ctx.arc(cx, sexCy + 28, 76, Math.PI * 1.10, Math.PI * 1.90);
      ctx.stroke();
      const tipX = cx + Math.cos(Math.PI * 1.5 + alidadeAng) * 84;
      const tipY = sexCy + 28 + Math.sin(Math.PI * 1.5 + alidadeAng) * 84;
      ctx.strokeStyle = "#FEF9C3";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, sexCy + 28);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 7.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_medina_ajwa_sofra_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 134 + barakah * 90, pal, (0.22 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dxOff of [-12, 0, 12]) {
        ctx.fillStyle = "#4A2214";
        ctx.beginPath();
        ctx.ellipse(gx + dxOff, gy + 4, 6.2, 4.2, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FEF08A";
        ctx.beginPath();
        ctx.arc(gx + dxOff - 1.5, gy + 2.8, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 246 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_medina_qandil_winch_act": {
      const hoist = smoothstep(clamp01((p - 0.24) / 0.58));
      const actorX = cx - 84;
      const postX = cx + 108;
      const hookY = groundY - 268;
      const qx = postX - 28;
      const qy = lerp(groundY - 144, hookY + 42, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 2, hoist),
        torsoLean: lerp(0.06, -0.05, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.38, 0.88, hoist),
        lElbow: lerp(0.60, 0.42, hoist),
        rShoulder: lerp(0.56, 1.24, hoist),
        rElbow: lerp(0.54, 0.36, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 126 + hoist * 112, pal, (0.24 + 0.44 * hoist) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C2A37A";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.6;
      ctx.fillRect(postX - 20, groundY - 18, 40, 18);
      ctx.strokeRect(postX - 20, groundY - 18, 40, 18);
      ctx.fillRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.strokeRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 8);
      ctx.quadraticCurveTo(postX - 16, hookY - 14, qx, hookY + 6);
      ctx.lineTo(qx, qy - 16);
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(qx - 18, qy - 8);
      ctx.lineTo(qx, qy - 24);
      ctx.lineTo(qx + 18, qy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(qx - 14, qy - 8);
      ctx.lineTo(qx + 14, qy - 8);
      ctx.lineTo(qx + 9, qy + 18);
      ctx.lineTo(qx - 9, qy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(qx, qy + 4, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 250 * (0.28 + 0.72 * hoist), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_konya_turquoise_star_arch": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.85 + 0.15 * Math.sin(localT * 2.7);
      const archCy = groundY - 210;
      drawSoftGlow(ctx, cx, archCy, 152 + bloom * 116, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Konya Seljuk glazed turquoise arch & rotating 8-point star medallion (0 human anatomy)
      ctx.fillStyle = "#0F766E";
      ctx.strokeStyle = "#5EEAD4";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.roundRect(cx - 64, groundY - 280, 128, 280, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#081C20";
      ctx.beginPath();
      ctx.arc(cx, groundY - 148, 42, Math.PI, 0);
      ctx.lineTo(cx + 42, groundY);
      ctx.lineTo(cx - 42, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, archCy);
      ctx.rotate(bloom * 0.48 + Math.sin(localT * 1.1) * 0.08);
      ctx.strokeStyle = "#99F6E4";
      ctx.lineWidth = 3.2;
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = "#FEF08A";
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_baghdad_brass_armillary": {
      const bloom = smoothstep(clamp01(p / 0.78));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const armCy = groundY - 224;
      const rot = -0.52 + bloom * 1.04 + Math.sin(localT * 1.2) * 0.06;
      drawSoftGlow(ctx, cx, armCy, 150 + bloom * 116, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Baghdad House of Wisdom fluted marble plinth & brass armillary rings (0 human anatomy)
      ctx.fillStyle = "#D8CFC2";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 60, groundY - 24, 120, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 30, groundY - 166, 60, 142, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 5.6;
      ctx.beginPath();
      ctx.arc(cx, armCy, 64, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, armCy);
      ctx.rotate(rot);
      ctx.strokeStyle = "#5EEAD4";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 22, 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 22, -0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_damascus_fig_maamoul_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 132 + barakah * 92, pal, (0.22 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dxOff of [-12, 0, 12]) {
        ctx.fillStyle = "#CA8A04";
        ctx.beginPath();
        ctx.ellipse(gx + dxOff, gy + 4, 6.5, 4.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FEFCE8";
        ctx.beginPath();
        ctx.arc(gx + dxOff, gy + 2.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_iznik_qandil_sanctuary_act": {
      const grasp = smoothstep(clamp01(p / 0.28));
      const hoist = smoothstep(clamp01((p - 0.24) / 0.58));
      const actorX = lerp(cx - 108, cx - 72, grasp);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 1, hoist),
        torsoLean: lerp(0.06, -0.06, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.42, 0.90, hoist),
        lElbow: lerp(0.56, 0.42, hoist),
        rShoulder: lerp(0.66, 1.24, hoist),
        rElbow: lerp(0.52, 0.34, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      const postX = cx + 84;
      const topY = groundY - 266;
      const qx = postX - 28;
      const qy = lerp(groundY - 134, topY + 52, hoist);
      const pulse = 0.85 + 0.15 * Math.sin(localT * 2.8);
      drawSoftGlow(ctx, qx, qy, 128 + hoist * 108, pal, (0.24 + 0.42 * hoist) * pulse * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2DDD2";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 18, groundY - 16, 36, 16);
      ctx.strokeRect(postX - 18, groundY - 16, 36, 16);
      ctx.fillRect(postX - 9, topY, 18, groundY - 16 - topY);
      ctx.strokeRect(postX - 9, topY, 18, groundY - 16 - topY);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 10);
      ctx.quadraticCurveTo(postX - 14, topY - 12, qx, topY + 8);
      ctx.lineTo(qx, qy - 16);
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.ellipse(qx, qy, 16, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.fillRect(qx - 13, qy - 3, 26, 6);
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(qx, qy + 4, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 260 * (0.28 + 0.72 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_nishapur_brass_torquetum": {
      const bloom = smoothstep(clamp01(p / 0.78));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const tCy = groundY - 210;
      const tilt = -0.34 + bloom * 0.56 + Math.sin(localT * 1.2) * 0.05;
      drawSoftGlow(ctx, cx, tCy, 146 + bloom * 112, pal, (0.26 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Nishapur turquoise-inlaid marble plinth (0 human anatomy)
      ctx.fillStyle = "#D9D2C5";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(cx - 58, groundY - 24, 116, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 28, groundY - 168, 56, 144, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 22, groundY - 140, 44, 18);
      // Inclined brass equatorial torquetum rings
      ctx.translate(cx, tCy);
      ctx.rotate(tilt);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 68, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF9C3";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-72, 0);
      ctx.lineTo(72, 0);
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "symbolic_iznik_enamelled_qandil": {
      const bloom = smoothstep(clamp01(p / 0.78));
      const pulse = 0.85 + 0.15 * Math.sin(localT * 2.9);
      const qandilY = lerp(groundY - 186, groundY - 222, bloom) + Math.sin(localT * 1.6) * 4;
      drawSoftGlow(ctx, cx, qandilY, 154 + bloom * 118, pal, (0.28 + 0.44 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Arched marble sanctuary frame & suspended cobalt-turquoise Iznik glass qandil (0 human anatomy)
      ctx.strokeStyle = "#E2DDD2";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx - 118, groundY);
      ctx.lineTo(cx - 118, groundY - 246);
      ctx.quadraticCurveTo(cx, groundY - 350, cx + 118, groundY - 246);
      ctx.lineTo(cx + 118, groundY);
      ctx.stroke();
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 298);
      ctx.lineTo(cx, qandilY - 36);
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 32, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2DD4BF";
      ctx.fillRect(cx - 26, qandilY - 7, 52, 14);
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.48 + 0.50 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, qandilY + 4, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 282 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_damascus_pistachio_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 128 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#5C351D";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.roundRect(gx + i * 9 - 4, gy - 2, 8, 6.5, 1.5);
        ctx.fill();
        ctx.fillStyle = "#10B981";
        ctx.beginPath();
        ctx.arc(gx + i * 9, gy - 2, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_cordoba_mezquita_chandelier_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E7DCC6";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#991B1B";
      for (let bi = 0; bi < 5; bi++) {
        ctx.fillRect(postX - 10, groundY - (52 + bi * 54), 20, 16);
      }
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.quadraticCurveTo(postX - 24, topY - 12, lampX, topY + 10);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 12);
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY + 6, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dx of [-18, 0, 18]) {
        ctx.fillStyle = "#FEF08A";
        ctx.beginPath();
        ctx.arc(lampX + dx, lampY - 3, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.28 + 0.72 * bloom), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_damascus_equatorial_sundial": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const ringY = groundY - 196;
      drawSoftGlow(ctx, cx, ringY, 158 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E7E2D2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 52, groundY - 96, 104, 96, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#047857";
      ctx.fillRect(cx - 52, groundY - 62, 104, 20);
      // Engraved brass support stem & cradle connecting plinth cleanly to equatorial ring
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.roundRect(cx - 10, ringY + 50, 20, groundY - 96 - (ringY + 50) + 4, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(cx - 26, groundY - 104, 52, 10);
      ctx.strokeRect(cx - 26, groundY - 104, 52, 10);
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 6.0;
      ctx.beginPath();
      ctx.arc(cx, ringY, 54, 0, Math.PI * 2);
      ctx.stroke();
      const ang = lerp(-0.55, 0.55, bloom);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 54, ringY - Math.sin(ang) * 54);
      ctx.lineTo(cx + Math.cos(ang) * 54, ringY + Math.sin(ang) * 54);
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(cx, ringY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_cordoba_mezquita_chandelier": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E7DCC6";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#991B1B";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY + 14, 52, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const dx of [-32, 0, 32]) {
        ctx.fillStyle = "#FEF9C3";
        ctx.globalAlpha = sceneAlpha * (0.48 + 0.50 * bloom) * pulse;
        ctx.beginPath();
        ctx.arc(cx + dx, qandilY - 4, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_alquds_kaak_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#6D4622";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.ellipse(gx + i * 11, gy - 1, 6.2, 4.0, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#65A30D";
      ctx.beginPath();
      ctx.arc(gx, gy - 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_alquds_olive_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C7A670";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.quadraticCurveTo(postX - 24, topY - 12, lampX, topY + 10);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#65A30D";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.28 + 0.72 * bloom), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_maragheh_mural_quadrant": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const hubY = groundY - 154;
      drawSoftGlow(ctx, cx, hubY - 34, 158 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#283244";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 52, groundY - 96, 104, 96, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#312E81";
      ctx.fillRect(cx - 52, groundY - 62, 104, 20);
      // Grounded brass support stem connecting basalt plinth cleanly to quadrant hub
      ctx.fillStyle = "#C9963B";
      ctx.beginPath();
      ctx.roundRect(cx - 10, hubY - 2, 20, groundY - 96 - (hubY - 2) + 4, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(217, 155, 43, 0.28)";
      ctx.beginPath();
      ctx.moveTo(cx - 18, hubY);
      ctx.arc(cx - 18, hubY, 72, -Math.PI * 0.52, 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 6.0;
      ctx.beginPath();
      ctx.arc(cx - 18, hubY, 72, -Math.PI * 0.52, 0.04);
      ctx.stroke();
      const ang = lerp(-Math.PI * 0.46, -0.06, bloom);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(cx - 18, hubY);
      ctx.lineTo(cx - 18 + Math.cos(ang) * 84, hubY + Math.sin(ang) * 84);
      ctx.stroke();
      ctx.fillStyle = "#818CF8";
      ctx.beginPath();
      ctx.arc(cx - 18, hubY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_alquds_olive_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C7A670";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4D7C0F";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#65A30D";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_sanaa_sidr_sofra_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Hammered Sana'a brass tray with Sidr honey & Yemen dates
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.roundRect(gx - 16, gy - 6, 15, 14, 3);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#92400E";
        ctx.beginPath();
        ctx.ellipse(gx + 5 + i * 6, gy + 3 - (i === 1 ? 3 : 0), 4.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 250 * (0.25 + 0.75 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_tlemcen_bronze_qandil_hoist": {
      const grasp = smoothstep(clamp01(p / 0.28));
      const hoist = smoothstep(clamp01((p - 0.24) / 0.56));
      const bloom = smoothstep(clamp01((p - 0.62) / 0.32));
      const actorX = cx - 72;
      const archX = cx + 96;
      const topY = groundY - 310;
      const qx = archX - 28 + Math.sin(localT * 2.0) * 5;
      const qy = lerp(groundY - 134, topY + 76, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, hoist),
        torsoLean: lerp(0.06, -0.06, hoist),
        headTilt: lerp(0.04, -0.18, hoist),
        lShoulder: lerp(0.45, 0.98, grasp) - hoist * 0.20,
        lElbow: lerp(0.62, 0.38, grasp),
        rShoulder: lerp(0.55, 0.76, grasp) + hoist * 0.24,
        rElbow: lerp(0.58, 0.44, grasp),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 130 + bloom * 130, pal, (0.24 + 0.40 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6BC92";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(archX - 12, topY, 24, groundY - topY);
      ctx.strokeRect(archX - 12, topY, 24, groundY - topY);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(archX - 12, topY + 62, 24, 18);
      ctx.fillStyle = "#DEC294";
      ctx.fillRect(archX - 88, topY, 100, 14);
      ctx.strokeRect(archX - 88, topY, 100, 14);
      // Brass pulley & braided hoist rope descending to actor's hands
      const pulleyX = archX - 74;
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.arc(pulleyX, topY + 18, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pulleyX, topY + 18);
      ctx.lineTo(actorX + 86, groundY - 134);
      ctx.stroke();
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(archX - 28, topY + 14);
      ctx.lineTo(qx, qy - 20);
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(qx, qy, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.ellipse(qx, qy, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 260 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_toledo_brass_astrolabe": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const hubY = groundY - 196;
      drawSoftGlow(ctx, cx, hubY, 166 + bloom * 150, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Floor-grounded Toledo ivory-marble & sapphire-banded plinth
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 50, groundY - 24, 100, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 26, groundY - 134, 52, 112, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 26, groundY - 96, 52, 22);
      ctx.fillStyle = "#C9963B";
      ctx.fillRect(cx - 12, hubY + 52, 24, groundY - 134 - (hubY + 52) + 4);
      // Rotating brass Toledo astrolabe mater, ecliptic rete & alidade
      ctx.fillStyle = "#C9963B";
      ctx.beginPath();
      ctx.arc(cx, hubY, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1E3A5F";
      ctx.beginPath();
      ctx.arc(cx, hubY, 44, 0, Math.PI * 2);
      ctx.fill();
      const ang = lerp(-0.68, 0.72, bloom);
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * 7, hubY - 5, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 52, hubY - Math.sin(ang) * 52);
      ctx.lineTo(cx + Math.cos(ang) * 52, hubY + Math.sin(ang) * 52);
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cx, hubY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_tlemcen_bronze_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6BC92";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_edirne_halva_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#5C371C";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#E2E8F0";
      for (const ix of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.arc(sx + ix, groundY - 57, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.arc(gx + i * 11, gy + 1, 6.0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#10B981";
        ctx.beginPath();
        ctx.arc(gx + i * 11, gy - 4, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_edirne_tulip_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 148, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 11, topY, 22, groundY - topY);
      ctx.strokeRect(postX - 11, topY, 22, groundY - topY);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(postX - 46, topY, 58, 12);
      ctx.strokeRect(postX - 46, topY, 58, 12);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 52, lerp(groundY - 196, groundY - 148, hoist));
      ctx.lineTo(lampX, topY + 12);
      ctx.lineTo(lampX, lampY - 16);
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 16, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 6, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.28 + 0.72 * bloom), 3, localT, pal, 0.38 * sceneAlpha);
      break;
    }

    case "symbolic_palermo_brass_astrolabe": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const hubY = groundY - 188;
      drawSoftGlow(ctx, cx, hubY, 160 + bloom * 144, pal, (0.26 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E3A8A";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 50, groundY - 94, 100, 94, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(cx - 50, groundY - 64, 100, 22);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 11, hubY + 42, 22, groundY - 94 - (hubY + 42) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.arc(cx, hubY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0F2248";
      ctx.beginPath();
      ctx.arc(cx, hubY, 40, 0, Math.PI * 2);
      ctx.fill();
      const ang = lerp(-Math.PI * 0.42, Math.PI * 0.18, bloom);
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * 7, hubY + Math.sin(ang) * 7, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 52, hubY - Math.sin(ang) * 52);
      ctx.lineTo(cx + Math.cos(ang) * 52, hubY + Math.sin(ang) * 52);
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cx, hubY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_edirne_tulip_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
    case "share_tlemcen_almond_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#6B3F1D";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        const mx = gx + i * 11;
        const my = gy - 1;
        ctx.fillStyle = "#D97706";
        ctx.beginPath();
        ctx.moveTo(mx, my - 5);
        ctx.lineTo(mx + 6.5, my);
        ctx.lineTo(mx, my + 4.5);
        ctx.lineTo(mx - 6.5, my);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(gx, gy - 1, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_tlemcen_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#7C4D25";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.28 + 0.72 * bloom), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_fustat_brass_astrolabe": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const dialY = groundY - 184;
      drawSoftGlow(ctx, cx, dialY, 158 + bloom * 148, pal, (0.26 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C2AB84";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 90, 92, 90, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1D4E89";
      ctx.fillRect(cx - 46, groundY - 56, 92, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, dialY + 34, 24, groundY - 90 - (dialY + 34) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#15325B";
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.arc(cx, dialY, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, dialY);
      ctx.rotate(bloom * 1.25 + Math.sin(localT * 1.4) * 0.08);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -6, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-38, 0);
      ctx.lineTo(38, 0);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_tlemcen_amber_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B98B56";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7C4D25";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_nizwa_halwa_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#63381B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 1, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FBBF24";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 2.5, 8.5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_marrakech_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#9A4E27";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#EA580C";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.28 + 0.72 * bloom), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_merv_brass_armillary": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const sphereY = groundY - 184;
      drawSoftGlow(ctx, cx, sphereY, 158 + bloom * 148, pal, (0.26 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C6A477";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 90, 92, 90, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(cx - 46, groundY - 56, 92, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, sphereY + 34, 24, groundY - 90 - (sphereY + 34) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#062A36";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.arc(cx, sphereY, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, sphereY);
      ctx.rotate(bloom * 1.25 + Math.sin(localT * 1.4) * 0.08);
      ctx.strokeStyle = "#2DD4BF";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 16, 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-36, -10);
      ctx.lineTo(36, 10);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_marrakech_koutoubia_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C26D3D";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9A4E27";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#EA580C";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_muscat_kahwa_sofra_brother": {
      const approach = smoothstep(clamp01(p / 0.40));
      const offer = smoothstep(clamp01((p - 0.36) / 0.32));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 196, cx - 86, approach);
      const guestX = cx + 106;
      const hostRig: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.36, 0.74, offer),
        lElbow: lerp(0.64, 0.48, offer),
        rShoulder: lerp(0.52, 0.94, offer),
        rElbow: lerp(0.60, 0.42, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Hammered Muscat brass tray with Omani kahwa dallah & golden Khalas dates
      ctx.fillStyle = "#D9A441";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#B87333";
      ctx.beginPath();
      ctx.ellipse(gx - 12, gy - 2, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#B45309";
        ctx.beginPath();
        ctx.ellipse(gx + 5 + i * 7, gy + 3 - (i === 1 ? 3 : 0), 4.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.25 + 0.75 * barakah), 3, localT, pal, 0.34 * sceneAlpha);
      break;
    }

    case "hoist_tabriz_cobalt_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.68));
      const bloom = smoothstep(clamp01((p - 0.42) / 0.50));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 3.0);
      const actorX = cx - 84;
      const postX = cx + 92;
      const hookY = groundY - 266;
      const qx = postX - 36;
      const qy = lerp(groundY - 142, hookY + 40, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.04, -0.08, hoist),
        headTilt: lerp(-0.06, -0.22, hoist),
        lShoulder: lerp(0.95, 1.32, hoist),
        lElbow: lerp(0.42, 0.28, hoist),
        rShoulder: lerp(1.22, 0.88, hoist),
        rElbow: lerp(0.36, 0.56, hoist),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, qx, qy, 130 + bloom * 135, pal, (0.20 + 0.42 * bloom * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded Tabriz Blue Mosque cobalt-tiled sanctuary pillar
      ctx.fillStyle = "#D2C3A6";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 24, groundY - 20, 48, 20);
      ctx.strokeRect(postX - 24, groundY - 20, 48, 20);
      ctx.fillRect(postX - 13, hookY, 26, groundY - 20 - hookY);
      ctx.strokeRect(postX - 13, hookY, 26, groundY - 20 - hookY);
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(postX - 13, hookY + 52, 26, 30);
      ctx.fillStyle = "#2DD4BF";
      ctx.fillRect(postX - 13, hookY + 62, 26, 10);
      // Curved brass hoist arm + braided pulley rope
      ctx.strokeStyle = "#C9963B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, hookY + 8);
      ctx.quadraticCurveTo(postX - 18, hookY - 14, qx, hookY + 6);
      ctx.lineTo(qx, qy - 22);
      ctx.stroke();
      ctx.strokeStyle = "#E7D3A6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(postX - 8, hookY + 14);
      ctx.lineTo(actorX + 54, groundY - 184);
      ctx.stroke();
      // Pierced bronze & sapphire-cobalt glass qandil
      ctx.fillStyle = "#1D4ED8";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.52 + 0.44 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 250 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_merv_sanjar_armillary": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.8);
      const hubY = groundY - 196;
      drawSoftGlow(ctx, cx, hubY, 158 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      // Grounded Merv lapis-marble pedestal
      ctx.fillStyle = "#D8CFC0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 52, groundY - 26, 104, 26, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1E3A8A";
      ctx.fillRect(cx - 32, groundY - 122, 64, 96);
      ctx.strokeRect(cx - 32, groundY - 122, 64, 96);
      ctx.fillStyle = "#2DD4BF";
      ctx.fillRect(cx - 32, groundY - 82, 64, 16);
      // Grounded brass support stem
      ctx.fillStyle = "#C9963B";
      ctx.fillRect(cx - 10, hubY + 42, 20, groundY - 122 - (hubY + 42) + 2);
      ctx.strokeRect(cx - 10, hubY + 42, 20, groundY - 122 - (hubY + 42) + 2);
      // Rotating multi-ring Merv brass armillary sphere
      const tilt = 0.30 + bloom * 0.55;
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(cx, hubY, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, hubY, 42, 18, tilt, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, hubY, 42, 16, -tilt * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.55 + 0.43 * bloom) * pulse;
      ctx.beginPath();
      ctx.arc(cx, hubY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_tabriz_cobalt_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 154, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D2C3A6";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 48, groundY - 60, 96, 24);
      ctx.fillStyle = "#2DD4BF";
      ctx.fillRect(cx - 48, groundY - 52, 96, 8);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 282 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_chinguetti_tea_brother": {
      const approach = smoothstep(clamp01((p - 0.05) / 0.34));
      const offer = smoothstep(clamp01((p - 0.36) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.38));
      const hostX = lerp(cx - 132, cx - 54, approach);
      const guestX = cx + 74;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#7C4A22";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        const dx = gx + i * 11;
        const dy = gy - 1;
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(dx, dy, 6.2, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.roundRect(gx - 4, gy - 12, 8, 10, 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_yazd_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B07648";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(postX - 11, topY + 28, 22, 14);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 240 * (0.28 + 0.72 * bloom), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "symbolic_merv_wisdom_balance": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const fulcY = groundY - 196;
      const tilt = lerp(0.18, 0.0, bloom) + Math.sin(localT * 1.9) * 0.025;
      drawSoftGlow(ctx, cx, fulcY, 158 + bloom * 148, pal, (0.26 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 92, 92, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 46, groundY - 56, 92, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 10, fulcY, 20, groundY - 92 - fulcY + 2, 4);
      ctx.fill();
      ctx.stroke();
      const lx = cx - Math.cos(tilt) * 58;
      const ly = fulcY - Math.sin(tilt) * 58;
      const rx = cx + Math.cos(tilt) * 58;
      const ry = fulcY + Math.sin(tilt) * 58;
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();
      for (const [bx, by] of [
        [lx, ly],
        [rx, ry],
      ] as const) {
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - 16, by + 34);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 16, by + 34);
        ctx.stroke();
        ctx.fillStyle = "#D9A441";
        ctx.beginPath();
        ctx.ellipse(bx, by + 36, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_yazd_turquoise_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 162 + bloom * 152, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#C48A56";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_harar_qishr_brother": {
      const approach = smoothstep(clamp01((p - 0.05) / 0.34));
      const offer = smoothstep(clamp01((p - 0.36) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.38));
      const hostX = lerp(cx - 132, cx - 54, approach);
      const guestX = cx + 74;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E5B85B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = "#7C2D12";
        ctx.beginPath();
        ctx.ellipse(gx + i * 9.5, gy + 3, 5.2, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.roundRect(gx - 4, gy - 8, 8, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_multan_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E40AF";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_mardin_water_clock": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 128 + bloom * 136, pal, (0.22 + 0.40 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6AE7B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 118, 92, 118);
      ctx.strokeRect(cx - 46, groundY - 118, 92, 118);
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 32, groundY - 82, 64, 22);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.strokeRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_multan_cobalt_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E40AF";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(cx - 44, groundY - 68, 88, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_tarim_sidr_brother": {
      const approach = smoothstep(clamp01((p - 0.05) / 0.34));
      const offer = smoothstep(clamp01((p - 0.36) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.38));
      const hostX = lerp(cx - 134, cx - 54, approach);
      const guestX = cx + 74;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 132 + barakah * 90, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#92400E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 2, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 15, gy + 2, 5.5, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_seville_qandil_hoist": {
      const grasp = smoothstep(clamp01((p - 0.06) / 0.24));
      const hoist = smoothstep(clamp01((p - 0.26) / 0.52));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.9);
      const actorX = cx - 64;
      const postX = cx + 82;
      const hookY = groundY - 264;
      const qx = postX - 42;
      const qy = lerp(groundY - 148, hookY + 42, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.06, -0.08, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.76, 0.42, hoist),
        lElbow: lerp(0.40, 0.72, hoist),
        rShoulder: lerp(1.04, 0.56, hoist),
        rElbow: lerp(0.36, 0.68, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.3),
      };
      drawSoftGlow(ctx, qx, qy, 136 + hoist * 138, pal, (0.24 + 0.44 * hoist * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 20, groundY - 18, 40, 18);
      ctx.strokeRect(postX - 20, groundY - 18, 40, 18);
      ctx.fillRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.strokeRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.fillStyle = "#FEF3C7";
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(postX - 10, hookY + 28 + k * 48, 20, 14);
      }
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 44, groundY - 178 + hoist * 34);
      ctx.lineTo(postX - 6, hookY + 10);
      ctx.quadraticCurveTo(postX - 24, hookY - 16, qx, hookY + 10);
      ctx.lineTo(qx, qy - 20);
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = pal.accent;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * hoist) * pulse;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 260 * (0.28 + 0.72 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_khiva_majolica_sundial": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.78));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const topY = groundY - 188;
      drawSoftGlow(ctx, cx, topY, 158 + bloom * 144, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#0F766E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 24, 92, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.strokeRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 24, topY + 76, 48, 28);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(cx, topY + 16, 46, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const ang = -0.62 + bloom * 0.56;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(cx, topY + 12);
      ctx.lineTo(cx + Math.sin(ang) * 44, topY - 38);
      ctx.stroke();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, topY + 8, 56 * (0.4 + 0.6 * bloom), -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 276 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_seville_bronze_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 164 + bloom * 154, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF3C7";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 282 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_zabid_qahwa_brother": {
      const approach = smoothstep(clamp01((p - 0.05) / 0.34));
      const offer = smoothstep(clamp01((p - 0.36) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.38));
      const hostX = lerp(cx - 134, cx - 54, approach);
      const guestX = cx + 74;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 134 + barakah * 90, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#78350F";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 2, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 15, gy + 2, 5.5, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 244 * (0.3 + 0.7 * barakah), 3, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_zanzibar_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.24) / 0.54));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.9);
      const actorX = cx - 64;
      const postX = cx + 82;
      const hookY = groundY - 264;
      const qx = postX - 42;
      const qy = lerp(groundY - 148, hookY + 42, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.06, -0.08, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.76, 0.42, hoist),
        lElbow: lerp(0.40, 0.72, hoist),
        rShoulder: lerp(1.04, 0.56, hoist),
        rElbow: lerp(0.36, 0.68, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.3),
      };
      drawSoftGlow(ctx, qx, qy, 138 + hoist * 140, pal, (0.24 + 0.44 * hoist * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6D3D1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 20, groundY - 18, 40, 18);
      ctx.strokeRect(postX - 20, groundY - 18, 40, 18);
      ctx.fillStyle = "#A8A29E";
      ctx.fillRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.strokeRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.fillStyle = "#0F766E";
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(postX - 10, hookY + 28 + k * 48, 20, 12);
      }
      // Braided golden hoist pulley rope from hand over coral arch to Zanzibar qandil
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 44, groundY - 178 + hoist * 34);
      ctx.lineTo(postX - 6, hookY + 10);
      ctx.quadraticCurveTo(postX - 24, hookY - 16, qx, hookY + 10);
      ctx.lineTo(qx, qy - 20);
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.strokeStyle = pal.accent;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * hoist) * pulse;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 264 * (0.28 + 0.72 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_rayy_mural_sextant": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.78));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const topY = groundY - 188;
      drawSoftGlow(ctx, cx, topY, 160 + bloom * 146, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#CBD5E1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 24, 92, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.strokeRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(cx, topY + 56);
      ctx.lineTo(cx + 14, topY + 80);
      ctx.lineTo(cx, topY + 104);
      ctx.lineTo(cx - 14, topY + 80);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 38, topY + 10, 76, 14);
      ctx.strokeRect(cx - 38, topY + 10, 76, 14);
      // 60-degree gilded brass mural sextant arc & sighting alidade
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, topY - 14, 54 * (0.48 + 0.52 * bloom), Math.PI * 0.14, Math.PI * 0.86);
      ctx.stroke();
      const ang = -0.56 + bloom * 0.72;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(cx, topY - 14);
      ctx.lineTo(cx + Math.sin(ang) * 48, topY - 14 - Math.cos(ang) * 42);
      ctx.stroke();
      ctx.fillStyle = "#F7CE68";
      ctx.beginPath();
      ctx.arc(cx, topY - 14, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 278 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_zanzibar_coral_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 166 + bloom * 156, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6D3D1";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 284 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_lamu_kahawa_brother": {
      const approach = smoothstep(clamp01(p / 0.42));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.38));
      const hostX = lerp(cx - 132, cx - 54, approach);
      const guestX = cx + 74;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E5B85B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(gx + i * 9.5, gy + 3, 5.2, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.roundRect(gx - 4, gy - 8, 8, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_sivas_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6AE7B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_sivas_seljuk_sundial": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 128 + bloom * 136, pal, (0.22 + 0.40 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6AE7B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 118, 92, 118);
      ctx.strokeRect(cx - 46, groundY - 118, 92, 118);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 32, groundY - 82, 64, 22);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.strokeRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#14B8A6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#F7CE68";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_sivas_turquoise_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6AE7B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 44, groundY - 68, 88, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_kilwa_qahwa_brother": {
      const approach = smoothstep(clamp01((p - 0.05) / 0.34));
      const offer = smoothstep(clamp01((p - 0.36) / 0.34));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.38));
      const hostX = lerp(cx - 134, cx - 54, approach);
      const guestX = cx + 74;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 136 + barakah * 90, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#78350F";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 2, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 15, gy + 2, 5.5, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_kilwa_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.24) / 0.54));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.9);
      const actorX = cx - 64;
      const postX = cx + 82;
      const hookY = groundY - 264;
      const qx = postX - 42;
      const qy = lerp(groundY - 148, hookY + 42, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.06, -0.08, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.76, 0.42, hoist),
        lElbow: lerp(0.40, 0.72, hoist),
        rShoulder: lerp(1.04, 0.56, hoist),
        rElbow: lerp(0.36, 0.68, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.3),
      };
      drawSoftGlow(ctx, qx, qy, 140 + hoist * 140, pal, (0.24 + 0.44 * hoist * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E7E5E4";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 20, groundY - 18, 40, 18);
      ctx.strokeRect(postX - 20, groundY - 18, 40, 18);
      ctx.fillStyle = "#B4AEA8";
      ctx.fillRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.strokeRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.fillStyle = "#047857";
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(postX - 10, hookY + 28 + k * 48, 20, 12);
      }
      // Braided golden hoist pulley rope from hand over coral dome arch to Kilwa qandil
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 44, groundY - 178 + hoist * 34);
      ctx.lineTo(postX - 6, hookY + 10);
      ctx.quadraticCurveTo(postX - 24, hookY - 16, qx, hookY + 10);
      ctx.lineTo(qx, qy - 20);
      ctx.stroke();
      ctx.fillStyle = "#059669";
      ctx.strokeStyle = pal.accent;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * hoist) * pulse;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 266 * (0.28 + 0.72 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_samarra_malwiya_dial": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.78));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const topY = groundY - 188;
      drawSoftGlow(ctx, cx, topY, 162 + bloom * 148, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 24, 92, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.strokeRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.arc(cx, topY + 80, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 38, topY + 10, 76, 14);
      ctx.strokeRect(cx - 38, topY + 10, 76, 14);
      // Gilded brass Samarra azimuth ring & sighting vane
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, topY - 18, 46 * (0.48 + 0.52 * bloom), 0, Math.PI * 2);
      ctx.stroke();
      const ang = -0.58 + bloom * 0.82;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 40, topY - 18 - Math.sin(ang) * 40);
      ctx.lineTo(cx + Math.cos(ang) * 40, topY - 18 + Math.sin(ang) * 40);
      ctx.stroke();
      ctx.fillStyle = "#F7CE68";
      ctx.beginPath();
      ctx.arc(cx, topY - 18, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_kilwa_coral_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 168 + bloom * 156, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E7E5E4";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#047857";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 286 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_mostar_sofra_brother": {
      const offer = smoothstep(clamp01((p - 0.14) / 0.56));
      const barakah = smoothstep(clamp01((p - 0.44) / 0.42));
      const hostX = lerp(cx - 118, cx - 54, smoothstep(clamp01(p / 0.40)));
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.04, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.68, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.56, 0.40, offer),
        breath: Math.sin(localT * 2.3) * (1 + voiceEnergy * 0.3),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 136 + barakah * 90, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      const sx = cx + 8;
      ctx.fillStyle = "#5C361C";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.fillRect(sx - 34, groundY - 62, 68, 10);
      ctx.strokeRect(sx - 34, groundY - 62, 68, 10);
      ctx.fillRect(sx - 26, groundY - 52, 8, 52);
      ctx.fillRect(sx + 18, groundY - 52, 8, 52);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 8, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#C2410C";
      ctx.beginPath();
      ctx.ellipse(gx, gy - 2, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        ctx.moveTo(gx + sgn * 15, gy - 2);
        ctx.lineTo(gx + sgn * 15 + 5.5, gy + 2);
        ctx.lineTo(gx + sgn * 15, gy + 6);
        ctx.lineTo(gx + sgn * 15 - 5.5, gy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 260 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_tunis_zaytuna_qandil": {
      const hoist = smoothstep(clamp01((p - 0.24) / 0.54));
      const pulse = 0.84 + 0.16 * Math.sin(localT * 2.9);
      const actorX = cx - 64;
      const postX = cx + 82;
      const hookY = groundY - 264;
      const qx = postX - 42;
      const qy = lerp(groundY - 148, hookY + 42, hoist);
      const actorRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.06, -0.08, hoist),
        headTilt: lerp(-0.04, -0.22, hoist),
        lShoulder: lerp(0.76, 0.42, hoist),
        lElbow: lerp(0.40, 0.72, hoist),
        rShoulder: lerp(1.04, 0.56, hoist),
        rElbow: lerp(0.36, 0.68, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.3),
      };
      drawSoftGlow(ctx, qx, qy, 140 + hoist * 140, pal, (0.24 + 0.44 * hoist * pulse) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig: actorRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#F5E8C7";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 20, groundY - 18, 40, 18);
      ctx.strokeRect(postX - 20, groundY - 18, 40, 18);
      ctx.fillStyle = "#D6AE7B";
      ctx.fillRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.strokeRect(postX - 10, hookY, 20, groundY - 18 - hookY);
      ctx.fillStyle = "#0D9488";
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(postX - 10, hookY + 28 + k * 48, 20, 12);
      }
      // Braided golden hoist pulley rope from hand over Zaytuna limestone arch to qandil
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(actorX + 44, groundY - 178 + hoist * 34);
      ctx.lineTo(postX - 6, hookY + 10);
      ctx.quadraticCurveTo(postX - 24, hookY - 16, qx, hookY + 10);
      ctx.lineTo(qx, qy - 20);
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = pal.accent;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * hoist) * pulse;
      ctx.beginPath();
      ctx.ellipse(qx, qy, 7.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, qx, groundY, 266 * (0.28 + 0.72 * hoist), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_qazvin_meridian_ring": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.78));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.8);
      const topY = groundY - 188;
      drawSoftGlow(ctx, cx, topY, 162 + bloom * 148, pal, (0.24 + 0.42 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, groundY - 24, 92, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1E3A8A";
      ctx.fillRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.strokeRect(cx - 24, topY + 24, 48, groundY - 24 - (topY + 24));
      ctx.fillStyle = "#14B8A6";
      ctx.beginPath();
      ctx.moveTo(cx, topY + 42);
      ctx.lineTo(cx + 14, topY + 76);
      ctx.lineTo(cx, topY + 114);
      ctx.lineTo(cx - 14, topY + 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 38, topY + 10, 76, 14);
      ctx.strokeRect(cx - 38, topY + 10, 76, 14);
      // Gilded brass Qazvin celestial meridian ring & sighting vane
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, topY - 18, 46 * (0.48 + 0.52 * bloom), 0, Math.PI * 2);
      ctx.stroke();
      const ang = -0.58 + bloom * 0.82;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 40, topY - 18 - Math.sin(ang) * 40);
      ctx.lineTo(cx + Math.cos(ang) * 40, topY - 18 + Math.sin(ang) * 40);
      ctx.stroke();
      ctx.fillStyle = "#F7CE68";
      ctx.beginPath();
      ctx.arc(cx, topY - 18, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_tunis_zaytuna_qandil": {
      const bloom = smoothstep(clamp01((p - 0.06) / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const qandilY = groundY - 186;
      drawSoftGlow(ctx, cx, qandilY, 168 + bloom * 156, pal, (0.26 + 0.44 * bloom * pulse) * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#F5E8C7";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 48, groundY - 92, 96, 92, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 48, groundY - 56, 96, 18);
      ctx.fillStyle = "#D9A441";
      ctx.beginPath();
      ctx.roundRect(cx - 12, qandilY + 26, 24, groundY - 92 - (qandilY + 26) + 2, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF9C3";
      ctx.globalAlpha = sceneAlpha * (0.50 + 0.48 * bloom) * pulse;
      ctx.beginPath();
      ctx.ellipse(cx, qandilY, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 286 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_kano_ginger_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E5B85B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(gx + i * 9.5, gy + 3, 5.2, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#4338CA";
      ctx.beginPath();
      ctx.roundRect(gx - 4, gy - 8, 8, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_meknes_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D0AE7E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#059669";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#047857";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_balkh_lapis_astrolabe": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 128 + bloom * 136, pal, (0.22 + 0.40 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2D2B2";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 118, 92, 118);
      ctx.strokeRect(cx - 46, groundY - 118, 92, 118);
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 32, groundY - 82, 64, 22);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.strokeRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#3B82F6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#F7CE68";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_meknes_emerald_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D0AE7E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#059669";
      ctx.fillRect(cx - 44, groundY - 68, 88, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#047857";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_shibam_qishr_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E5B454";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = "#78350F";
        ctx.beginPath();
        ctx.ellipse(gx + i * 9.5, gy + 3, 5.2, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.roundRect(gx - 4, gy - 8, 8, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_nablus_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#DDD0B8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#4D7C0F";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#3F6212";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_divrigi_sandstone_sundial": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.44 + Math.sin(localT * 1.55) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.5);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 128 + bloom * 136, pal, (0.22 + 0.40 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6AE7B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 118, 92, 118);
      ctx.strokeRect(cx - 46, groundY - 118, 92, 118);
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(cx - 32, groundY - 82, 64, 22);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.strokeRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#14B8A6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#F7CE68";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_nablus_olive_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.9);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#DDD0B8";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#4D7C0F";
      ctx.fillRect(cx - 44, groundY - 68, 88, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#3F6212";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_sohar_halwa_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E5B85B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 2, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 3, 4.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_tetouan_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 144, topY + 66, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2D6C0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_ghazni_marble_astrolabe": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 128 + bloom * 136, pal, (0.22 + 0.40 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#F1F5F9";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 118, 92, 118);
      ctx.strokeRect(cx - 46, groundY - 118, 92, 118);
      ctx.fillStyle = "#1E40AF";
      ctx.fillRect(cx - 32, groundY - 82, 64, 22);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.strokeRect(cx - 8, hubY, 16, groundY - 118 - hubY);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#F7CE68";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_tetouan_turquoise_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2D6C0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 44, groundY - 68, 88, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#0F766E";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_prizren_halva_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 3, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#F8FAFC";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 4, 4.4, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_sfax_qandil_hoist": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 146, groundY - 252, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6C3A0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#B45309";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 18);
      ctx.stroke();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(postX - 6, topY + 16);
      ctx.lineTo(actorX + 58, groundY - 188 + hoist * 28);
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 16, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.35 + 0.65 * bloom), 3, localT, pal, 0.40 * sceneAlpha);
      break;
    }

    case "symbolic_erzurum_basalt_quadrant": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const qY = groundY - 210;
      drawSoftGlow(ctx, cx, qY, 132 + bloom * 140, pal, (0.22 + 0.40 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 110, 92, 110);
      ctx.strokeRect(cx - 46, groundY - 110, 92, 110);
      ctx.fillStyle = "#0D9488";
      ctx.fillRect(cx - 46, groundY - 72, 92, 18);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, qY + 14, 20, groundY - 110 - (qY + 14));
      ctx.strokeRect(cx - 10, qY + 14, 20, groundY - 110 - (qY + 14));
      ctx.translate(cx, qY);
      ctx.rotate(bloom * 0.72 + Math.sin(localT * 1.45) * 0.08);
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, 52, -Math.PI * 0.88, -Math.PI * 0.12);
      ctx.stroke();
      ctx.strokeStyle = "#5EEAD4";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(0, 0, 34, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -56);
      ctx.stroke();
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_sfax_aghlabid_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D6C3A0";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#B45309";
      ctx.fillRect(cx - 44, groundY - 68, 88, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 249, 195, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_srinagar_kahwa_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#92400E";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 2, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 3, 4.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.35 + 0.65 * barakah), 3, localT, pal, 0.36 * sceneAlpha);
      break;
    }

    case "hoist_sheki_shebeke_qandil": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.64));
      const bloom = smoothstep(clamp01((p - 0.44) / 0.46));
      const actorX = cx - 88;
      const postX = cx + 92;
      const topY = groundY - 320;
      const lampX = postX - 38;
      const lampY = lerp(groundY - 144, topY + 66, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(4, 10, hoist),
        torsoLean: lerp(-0.04, -0.09, hoist),
        headTilt: lerp(-0.14, -0.24, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.46, 0.72, hoist),
        rShoulder: lerp(1.34, 0.84, hoist),
        rElbow: lerp(0.36, 0.66, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 130 + bloom * 140, pal, (0.24 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#5C361E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 10, topY, 20, groundY - topY);
      ctx.strokeRect(postX - 10, topY, 20, groundY - topY);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(postX - 11, topY + 34, 22, 12);
      ctx.fillStyle = "#2563EB";
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(postX, topY + 12);
      ctx.bezierCurveTo(postX - 16, topY - 16, lampX + 10, topY - 14, lampX, topY + 10);
      ctx.stroke();
      // Braided golden pulley rope
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#14B8A6";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_bidar_bidri_astrolabe": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 136 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 110, 92, 110);
      ctx.strokeRect(cx - 46, groundY - 110, 92, 110);
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(cx - 46, groundY - 68, 92, 16);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#F8FAFC";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#F5C76B";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_sheki_shebeke_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#5C361E";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(cx - 44, groundY - 68, 44, 16);
      ctx.fillStyle = "#2563EB";
      ctx.fillRect(cx, groundY - 68, 44, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#14B8A6";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_berat_kahwa_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#78350F";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 4, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 5, 4.6, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.30 + 0.70 * barakah), 4, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_thatta_kashi_qandil": {
      const walkU = smoothstep(clamp01(p / 0.28));
      const hoist = smoothstep(clamp01((p - 0.24) / 0.56));
      const bloom = smoothstep(clamp01((p - 0.52) / 0.40));
      const actorX = lerp(cx - 122, cx - 54, walkU);
      const postX = cx + 88;
      const topY = groundY - 242;
      const lampX = postX - 30;
      const lampY = lerp(groundY - 122, topY + 46, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, hoist),
        torsoLean: lerp(0.08, -0.04, hoist),
        headTilt: lerp(-0.08, -0.22, hoist),
        lShoulder: lerp(0.56, 0.86, hoist),
        lElbow: lerp(0.54, 0.62, hoist),
        rShoulder: lerp(0.88, 1.18, hoist),
        rElbow: lerp(0.46, 0.50, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 118 + bloom * 134, pal, (0.20 + 0.42 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B48656";
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 11, topY, 22, groundY - topY);
      ctx.strokeRect(postX - 11, topY, 22, groundY - topY);
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(postX - 11, topY + 42, 22, 12);
      ctx.fillStyle = "#06B6D4";
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      // Braided golden hoist pulley rope connecting actor's raised hands over crown bracket to qandil
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(postX - 4, topY + 10);
      ctx.quadraticCurveTo(postX - 16, topY - 10, lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#06B6D4";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_diyarbakir_basalt_sundial": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 136 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 110, 92, 110);
      ctx.strokeRect(cx - 46, groundY - 110, 92, 110);
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(cx - 46, groundY - 82, 92, 16);
      ctx.fillRect(cx - 46, groundY - 44, 92, 16);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_thatta_kashi_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B48656";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 44, groundY - 68, 44, 16);
      ctx.fillStyle = "#06B6D4";
      ctx.fillRect(cx, groundY - 68, 44, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#06B6D4";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_travnik_kahwa_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 12, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#92400E";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 4, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 5, 4.6, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 210 * (0.30 + 0.70 * barakah), 4, localT, pal, 0.42 * sceneAlpha);
      break;
    }

    case "hoist_bijapur_dome_qandil": {
      const walkU = smoothstep(clamp01(p / 0.28));
      const hoist = smoothstep(clamp01((p - 0.24) / 0.56));
      const bloom = smoothstep(clamp01((p - 0.52) / 0.40));
      const actorX = lerp(cx - 122, cx - 54, walkU);
      const postX = cx + 88;
      const topY = groundY - 242;
      const lampX = postX - 30;
      const lampY = lerp(groundY - 122, topY + 46, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, hoist),
        torsoLean: lerp(0.08, -0.04, hoist),
        headTilt: lerp(-0.08, -0.22, hoist),
        lShoulder: lerp(0.56, 0.86, hoist),
        lElbow: lerp(0.54, 0.62, hoist),
        rShoulder: lerp(0.88, 1.18, hoist),
        rElbow: lerp(0.46, 0.50, hoist),
        breath: Math.sin(localT * 2.5) * (1 + voiceEnergy * 0.35),
      };
      drawSoftGlow(ctx, lampX, lampY, 118 + bloom * 134, pal, (0.20 + 0.42 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.06,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 11, topY, 22, groundY - topY);
      ctx.strokeRect(postX - 11, topY, 22, groundY - topY);
      ctx.fillStyle = "#10B981";
      ctx.fillRect(postX - 11, topY + 42, 22, 12);
      ctx.fillStyle = "#F5C76B";
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      // Braided golden hoist pulley rope connecting actor's raised hands over crown bracket to qandil
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(postX - 4, topY + 10);
      ctx.quadraticCurveTo(postX - 16, topY - 10, lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_kayseri_tufa_astrolabe": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.48 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 136 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#B48656";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 110, 92, 110);
      ctx.strokeRect(cx - 46, groundY - 110, 92, 110);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(cx - 46, groundY - 82, 92, 16);
      ctx.fillStyle = "#F5C76B";
      ctx.fillRect(cx - 46, groundY - 44, 92, 14);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#2DD4BF";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_bijapur_dome_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#10B981";
      ctx.fillRect(cx - 44, groundY - 68, 44, 16);
      ctx.fillStyle = "#F5C76B";
      ctx.fillRect(cx, groundY - 68, 44, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_kazan_tea_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 2, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#CCFBF1";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 3, 4.6, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_golconda_deccan_qandil": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.60));
      const bloom = smoothstep(clamp01((p - 0.42) / 0.46));
      const actorX = cx - 64;
      const postX = cx + 88;
      const topY = groundY - 246;
      const lampX = postX - 30;
      const lampY = lerp(groundY - 134, topY + 48, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.05, -0.08, hoist),
        headTilt: lerp(-0.08, -0.22, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.44, 0.72, hoist),
        rShoulder: lerp(1.28, 0.84, hoist),
        rElbow: lerp(0.36, 0.64, hoist),
        breath: Math.sin(localT * 2.5) * 1.1,
      };
      drawSoftGlow(ctx, lampX, lampY, 96 + bloom * 136, pal, (0.20 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 11, topY, 22, groundY - topY);
      ctx.strokeRect(postX - 11, topY, 22, groundY - topY);
      ctx.fillStyle = "#10B981";
      ctx.fillRect(postX - 11, topY + 42, 22, 12);
      ctx.fillStyle = "#F5C76B";
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      // Braided golden hoist pulley rope connecting actor's raised hands over crown bracket to qandil
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(postX - 4, topY + 10);
      ctx.quadraticCurveTo(postX - 16, topY - 10, lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 14);
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_turkistan_timurid_astrolabe": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.52 + Math.sin(localT * 1.6) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.6);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 136 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#0F4C5C";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 110, 92, 110);
      ctx.strokeRect(cx - 46, groundY - 110, 92, 110);
      ctx.fillStyle = "#2DD4BF";
      ctx.fillRect(cx - 46, groundY - 82, 92, 15);
      ctx.fillStyle = "#1D4ED8";
      ctx.fillRect(cx - 46, groundY - 46, 92, 15);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#2DD4BF";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#2DD4BF";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_golconda_deccan_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.0);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#10B981";
      ctx.fillRect(cx - 44, groundY - 68, 44, 16);
      ctx.fillStyle = "#F5C76B";
      ctx.fillRect(cx, groundY - 68, 44, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${((0.54 + 0.44 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }

    case "share_gaziantep_kahwa_brother": {
      const walkU = smoothstep(clamp01(p / 0.36));
      const offer = smoothstep(clamp01((p - 0.34) / 0.38));
      const barakah = smoothstep(clamp01((p - 0.56) / 0.36));
      const hostX = lerp(cx - 148, cx - 70, walkU);
      const guestX = cx + 76;
      const hostRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(3, 6, offer),
        torsoLean: lerp(0.06, 0.16, offer),
        headTilt: lerp(0.05, 0.10, offer),
        lShoulder: lerp(0.46, 0.78, offer),
        lElbow: lerp(0.72, 0.44, offer),
        rShoulder: lerp(0.72, 0.96, offer),
        rElbow: lerp(0.58, 0.40, offer),
        breath: Math.sin(localT * 2.4) * (1 + voiceEnergy * 0.4),
      };
      const guestRig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 5, offer),
        torsoLean: lerp(0.04, 0.14, offer),
        headTilt: lerp(0.04, 0.09, offer),
        lShoulder: lerp(0.20, 0.68, offer),
        lElbow: lerp(0.52, 0.48, offer),
        rShoulder: lerp(0.26, 0.84, offer),
        rElbow: lerp(0.54, 0.44, offer),
        breath: Math.sin(localT * 2.3 + 0.7) * 0.9,
      };
      const handoffU = smoothstep(clamp01((p - 0.42) / 0.30));
      const gx = lerp(hostX + 74, guestX - 68, handoffU);
      const gy = groundY - 148 - Math.sin(handoffU * Math.PI) * 18;
      drawSoftGlow(ctx, (hostX + guestX) * 0.5, gy, 130 + barakah * 88, pal, (0.20 + 0.36 * barakah) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: hostX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig: hostRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      drawArticulatedKinematicsPerson(ctx, {
        x: guestX,
        groundY,
        scale: 1.05,
        facing: -1,
        rig: guestRig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 10, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.ellipse(gx, gy + 2, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(gx - 3, gy + 1, 2.0, 0, Math.PI * 2);
      ctx.arc(gx + 3, gy + 1, 2.0, 0, Math.PI * 2);
      ctx.fill();
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.ellipse(gx + sgn * 14, gy + 3, 4.6, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      drawFloorRipples(ctx, (hostX + guestX) * 0.5, groundY, 240 * (0.28 + 0.72 * barakah), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "hoist_taza_bronze_qandil": {
      const hoist = smoothstep(clamp01((p - 0.14) / 0.60));
      const bloom = smoothstep(clamp01((p - 0.42) / 0.46));
      const actorX = cx - 64;
      const postX = cx + 88;
      const topY = groundY - 246;
      const lampX = postX - 30;
      const lampY = lerp(groundY - 134, topY + 48, hoist);
      const rig: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: lerp(2, 8, Math.sin(hoist * Math.PI)),
        torsoLean: lerp(0.05, -0.08, hoist),
        headTilt: lerp(-0.08, -0.22, hoist),
        lShoulder: lerp(1.06, 0.66, hoist),
        lElbow: lerp(0.44, 0.72, hoist),
        rShoulder: lerp(1.28, 0.84, hoist),
        rElbow: lerp(0.36, 0.64, hoist),
        breath: Math.sin(localT * 2.5) * 1.1,
      };
      drawSoftGlow(ctx, lampX, lampY, 96 + bloom * 136, pal, (0.20 + 0.44 * bloom) * sceneAlpha);
      drawArticulatedKinematicsPerson(ctx, {
        x: actorX,
        groundY,
        scale: 1.05,
        facing: 1,
        rig,
        palette: pal,
        alpha: sceneAlpha,
        floorReflection: reflect,
      });
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#6B3E26";
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.4;
      ctx.fillRect(postX - 11, topY, 22, groundY - topY);
      ctx.strokeRect(postX - 11, topY, 22, groundY - topY);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(postX - 11, topY + 42, 22, 12);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(postX - 11, topY + 114, 22, 12);
      // Braided golden hoist pulley rope connecting actor's raised hands over crown bracket to Taza chandelier
      ctx.strokeStyle = "#F7CE68";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(actorX + 54, groundY - 188 + hoist * 28);
      ctx.lineTo(postX - 4, topY + 10);
      ctx.quadraticCurveTo(postX - 16, topY - 10, lampX, topY + 10);
      ctx.lineTo(lampX, lampY - 18);
      ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(lampX, lampY - 18);
      ctx.lineTo(lampX + 20, lampY + 10);
      ctx.lineTo(lampX - 20, lampY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.58 + 0.40 * bloom).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lampX, lampY - 2, 8, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, lampX, groundY, 220 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.44 * sceneAlpha);
      break;
    }

    case "symbolic_nakhchivan_turquoise_astrolabe": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const rot = bloom * 1.54 + Math.sin(localT * 1.62) * 0.08;
      const pulse = 0.82 + 0.18 * Math.sin(localT * 2.64);
      const hubY = groundY - 210;
      drawSoftGlow(ctx, cx, hubY, 136 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#9A4E2A";
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 46, groundY - 110, 92, 110);
      ctx.strokeRect(cx - 46, groundY - 110, 92, 110);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(cx - 46, groundY - 82, 92, 15);
      ctx.fillStyle = "#0EA5E9";
      ctx.fillRect(cx - 46, groundY - 46, 92, 15);
      ctx.translate(cx, hubY);
      ctx.rotate(rot);
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#14B8A6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
        ctx.stroke();
      }
      ctx.fillStyle = "#14B8A6";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 270 * (0.30 + 0.70 * bloom), 4, localT, pal, 0.46 * sceneAlpha);
      break;
    }

    case "symbolic_taza_bronze_qandil": {
      const bloom = smoothstep(clamp01(p / 0.80));
      const pulse = 0.82 + 0.18 * Math.sin(localT * 3.04);
      const lampY = groundY - 216;
      drawSoftGlow(ctx, cx, lampY, 134 + bloom * 144, pal, (0.24 + 0.42 * bloom) * pulse * sceneAlpha);
      ctx.save();
      ctx.globalAlpha = sceneAlpha;
      ctx.fillStyle = "#6B3E26";
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(cx - 44, groundY - 108, 88, 108);
      ctx.strokeRect(cx - 44, groundY - 108, 88, 108);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 44, groundY - 68, 44, 16);
      ctx.fillStyle = "#14B8A6";
      ctx.fillRect(cx, groundY - 68, 44, 16);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.strokeRect(cx - 10, lampY + 26, 20, groundY - 108 - (lampY + 26));
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(cx, lampY - 34);
      ctx.lineTo(cx + 34, lampY + 20);
      ctx.lineTo(cx - 34, lampY + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${((0.56 + 0.42 * bloom) * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, lampY - 4, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawFloorRipples(ctx, cx, groundY, 280 * (0.28 + 0.72 * bloom), 4, localT, pal, 0.48 * sceneAlpha);
      break;
    }
  }

  ctx.restore();
}
