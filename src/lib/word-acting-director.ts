import {
  buildEnrichedWordSyncTimeline,
  type EnrichedWordSyncEntry,
  type RawWordTiming,
} from "./word-sync-timeline";

/**
 * NUR STUDIO 6.0 ("HAYAH-STAGE") — WORD-LOCKED ACTING & STAGE CHOREOGRAPHY DIRECTOR
 *
 * Decomposes EVERY spoken sentence into 2–4 millisecond-accurate `WordActingBeat`s for the
 * 100% Salafi Halal faceless 2D believer AND `WordStageEvent`s for the reactive 3D/2D environment,
 * plus continuous cross-scene spatial blocking (`entryX -> exitX`, `entryDepth -> exitDepth`)
 * so the actor NEVER teleports unnaturally across adjacent courtyard shots!
 */

export type ActorBeatKind =
  | "walk_toward"
  | "stop_ponder"
  | "gaze_sky"
  | "gaze_earth"
  | "raise_dua"
  | "bow_ruku"
  | "prostrate_sujood"
  | "open_mushaf"
  | "ik_reach_prop"
  | "ik_hand_give"
  | "ik_catch_leaf"
  | "brace_shield"
  | "shatter_chains"
  | "touch_heart_sakina"
  | "carry_heavy_burden"
  | "pour_water_wudu"
  | "plant_seed_kneel"
  | "offer_lantern_light"
  | "kindle_warmth"
  | "clear_waymarker"
  | "pour_oil_lamp"
  | "set_keystone_pillar"
  | "pour_charity_stream"
  | "clear_road_obstacle"
  | "hang_arch_qandil"
  | "drive_tawakkul_peg"
  | "scatter_sadaqah_grain"
  | "fold_sajjadah_shukr_act"
  | "kindle_oud_mabkhara_act"
  | "scoop_fountain_water_act"
  | "pour_healing_honey"
  | "serve_sunnah_dates"
  | "align_qibla_dial"
  | "place_mushaf_rahle"
  | "draw_well_water"
  | "pass_lantern_brother"
  | "unroll_saff_runner_act"
  | "pour_rosewater_mercy_act"
  | "inscribe_kufic_wisdom_act"
  | "pour_rosewater_guest_act"
  | "engrave_astrolabe_act"
  | "hoist_beacon_staff_act"
  | "align_astrolabe_act"
  | "water_jasmine_act"
  | "weigh_mizan_justice_act"
  | "spread_saff_weave_act"
  | "hoist_cistern_bucket_act"
  | "stack_scholar_codices_act"
  | "polish_qandil_act"
  | "float_basin_lantern_act"
  | "draft_geometry_act"
  | "carve_cedar_act"
  | "tend_fountain_act"
  | "present_parcel_act"
  | "pour_zamzam_cup_act"
  | "align_qibla_compass_act"
  | "carve_minbar_cedar_act"
  | "ladle_charity_broth_act"
  | "calibrate_water_clock_act"
  | "carve_cedar_star_act"
  | "carve_lattice_act"
  | "pour_oil_cruet_act"
  | "unfurl_kufic_scroll_act"
  | "polish_candelabra_act"
  | "offer_dates_tray_act"
  | "align_sundial_act"
  | "kindle_beacon_act"
  | "offer_charity_bowl_act"
  | "carve_cedar_arch_act"
  | "hang_qandil_act"
  | "pour_ibrik_act"
  | "sculpt_muqarnas_act"
  | "kindle_candelabra_act"
  | "pour_zamzam_act"
  | "carve_rosette_act"
  | "sight_astrolabe_act"
  | "share_bread_basket_act"
  | "inlay_zellige_tile_act"
  | "lower_chandelier_act"
  | "measure_grain_sa_act"
  | "plumb_arch_mason_act"
  | "kindle_brazier_act"
  | "water_sapling_act"
  | "kindle_ceramic_lamp_act"
  | "carve_sandstone_rosette_act"
  | "water_citrus_act"
  | "trim_qandil_act"
  | "inscribe_kufic_act"
  | "draw_sabil_cup_act"
  | "hoist_lantern_winch_act"
  | "pour_cardamom_qahwa_act"
  | "nurture_cypress_act"
  | "kindle_mabkhara_act"
  | "pour_mint_tea_act"
  | "tend_olive_bough_act"
  | "inlay_pearl_rahle_act"
  | "pour_blossom_carafe_act"
  | "calibrate_mizan_scale_act"
  | "kindle_fanous_act"
  | "unroll_waqf_scroll_act"
  | "nurture_myrtle_act"
  | "inscribe_thuluth_act"
  | "hang_turquoise_qandil_act"
  | "polish_sundial_act"
  | "offer_barley_broth_act"
  | "open_qibla_box_act"
  | "sweep_sahn_rain_act"
  | "pour_chamomile_ewer_act"
  | "gild_scriptorium_act"
  | "pour_spearmint_tea_act"
  | "gild_kufic_folio_act"
  | "draw_oasis_well_act"
  | "pour_cardamom_elixir_act"
  | "carve_cedar_mihrab_act"
  | "fill_copper_ibriq_act"
  | "pour_hibiscus_carafe_act"
  | "turn_sand_clepsydra_act"
  | "kindle_turquoise_fanous_act"
  | "illuminate_shamsa_act"
  | "suspend_mishkat_act"
  | "pour_rosewater_flagon_act"
  | "calibrate_brass_orrery_act"
  | "kindle_sapphire_qandil_act"
  | "pour_pomegranate_syrup_act"
  | "weave_amber_tasbih_act"
  | "kindle_jade_mishkat_act"
  | "gild_lapis_tile_act"
  | "hoist_qayrawan_lamp_act"
  | "align_armillary_act"
  | "present_saffron_dates_act"
  | "align_qibla_armillary_act"
  | "raise_emerald_fanous_act"
  | "calibrate_cordoba_sundial_act"
  | "hoist_cordoba_qandil_act"
  | "serve_pistachio_halwa_act"
  | "polish_bukhara_finial_act"
  | "inscribe_thuluth_panel_act"
  | "hoist_amber_qandil_act"
  | "tune_fez_astrolabe_act"
  | "hoist_qarawiyyin_fanous_act"
  | "offer_almond_briouat_act"
  | "carve_cordoba_alabaster_act"
  | "pour_clove_orange_tea_act"
  | "adjust_baghdad_astrolabe_act"
  | "engrave_fez_octagram_act"
  | "pour_fez_mint_tea_act"
  | "sight_qayrawan_meridian_act"
  | "inlay_alhambra_muqarnas_act"
  | "pour_isfahan_quince_tea_act"
  | "align_granada_quadrant_act"
  | "tune_granada_globe_act"
  | "hoist_alhambra_cobalt_qandil_act"
  | "offer_maqrud_sofra_act"
  | "sight_samarkand_sextant_act"
  | "hoist_sultan_hassan_qandil_act"
  | "offer_samarkand_sofra_act"
  | "carve_qayrawan_minbar_act"
  | "pour_damascus_cardamom_act"
  | "calibrate_samarkand_sextant_act"
  | "sight_qayrawan_ring_act"
  | "hoist_qayrawan_qandil_act"
  | "offer_damascus_maamoul_act"
  | "carve_konya_star_act"
  | "pour_baghdad_saffron_act"
  | "align_baghdad_armillary_act"
  | "calibrate_nishapur_torquetum_act"
  | "hoist_iznik_qandil_act"
  | "align_damascus_sundial_act"
  | "hoist_cordoba_chandelier_act"
  | "offer_damascus_sofra_act"
  | "align_maragheh_quadrant_act"
  | "hoist_alquds_qandil_act"
  | "offer_alquds_sofra_act"
  | "calibrate_toledo_astrolabe_act"
  | "hoist_tlemcen_qandil_act"
  | "offer_sanaa_sidr_sofra_act"
  | "calibrate_palermo_astrolabe_act"
  | "hoist_edirne_qandil_act"
  | "offer_edirne_sofra_act"
  | "calibrate_fustat_astrolabe_act"
  | "hoist_tlemcen_amber_qandil_act"
  | "offer_tlemcen_sofra_act"
  | "calibrate_merv_armillary_act"
  | "hoist_marrakech_qandil_act"
  | "offer_nizwa_halwa_sofra_act"
  | "align_merv_armillary_act"
  | "hoist_tabriz_qandil_act"
  | "offer_muscat_kahwa_sofra_act"
  | "calibrate_merv_balance_act"
  | "hoist_yazd_qandil_act"
  | "offer_chinguetti_sofra_act"
  | "calibrate_mardin_clock_act"
  | "hoist_multan_qandil_act"
  | "offer_harar_sofra_act"
  | "calibrate_khiva_sundial_act"
  | "hoist_seville_qandil_act"
  | "offer_tarim_sofra_act"
  | "calibrate_rayy_sextant_act"
  | "hoist_zanzibar_qandil_act"
  | "offer_zabid_sofra_act"
  | "calibrate_sivas_sundial_act"
  | "hoist_sivas_qandil_act"
  | "offer_lamu_sofra_act"
  | "calibrate_samarra_azimuth_act"
  | "hoist_kilwa_qandil_act"
  | "offer_kilwa_sofra_act"
  | "calibrate_qazvin_meridian_act"
  | "hoist_tunis_qandil_act"
  | "offer_mostar_sofra_act"
  | "calibrate_balkh_astrolabe_act"
  | "hoist_meknes_qandil_act"
  | "offer_kano_sofra_act"
  | "calibrate_divrigi_sundial_act"
  | "hoist_nablus_qandil_act"
  | "offer_shibam_sofra_act"
  | "calibrate_ghazni_astrolabe_act"
  | "hoist_tetouan_qandil_act"
  | "offer_sohar_sofra_act"
  | "calibrate_erzurum_quadrant_act"
  | "hoist_sfax_qandil_act"
  | "offer_prizren_sofra_act"
  | "calibrate_bidar_astrolabe_act"
  | "hoist_sheki_qandil_act"
  | "offer_srinagar_sofra_act"
  | "calibrate_diyarbakir_sundial_act"
  | "hoist_thatta_qandil_act"
  | "offer_berat_sofra_act"
  | "calibrate_kayseri_astrolabe_act"
  | "hoist_bijapur_qandil_act"
  | "offer_travnik_sofra_act"
  | "calibrate_turkistan_astrolabe_act"
  | "hoist_golconda_qandil_act"
  | "offer_kazan_sofra_act"
  | "calibrate_baku_astrolabe_act"
  | "hoist_mombasa_qandil_act"
  | "offer_baku_sofra_act"
  | "calibrate_nakhchivan_astrolabe_act"
  | "hoist_taza_qandil_act"
  | "offer_gaziantep_sofra_act"
  | "calibrate_shakhrisabz_astrolabe_act"
  | "hoist_essaouira_qandil_act"
  | "offer_safranbolu_sofra_act"
  | "calibrate_plovdiv_sundial_act"
  | "hoist_malacca_qandil_act"
  | "offer_plovdiv_sofra_act"
  | "calibrate_ardabil_astrolabe_act"
  | "hoist_ahmadabad_qandil_act"
  | "offer_ohrid_sofra_act"
  | "calibrate_alula_astrolabe_act"
  | "hoist_turpan_qandil_act"
  | "offer_skopje_sofra_act"
  | "calibrate_razgrad_sundial_act"
  | "hoist_aceh_qandil_act"
  | "offer_razgrad_sofra_act"
  | "calibrate_ganja_astrolabe_act"
  | "hoist_kutahya_qandil_act"
  | "offer_shkodra_sofra_act"
  | "calibrate_nain_astrolabe_act"
  | "hoist_jaunpur_qandil_act"
  | "offer_bitola_sofra_act"
  | "calibrate_shumen_sundial_act"
  | "hoist_tripoli_qandil_act"
  | "offer_shumen_sofra_act"
  | "calibrate_hama_astrolabe_act"
  | "hoist_xian_qandil_act"
  | "offer_vidin_sofra_act"
  | "calibrate_silistra_sundial_act"
  | "hoist_mahdia_qandil_act"
  | "offer_silistra_sofra_act"
  | "calibrate_zavareh_astrolabe_act"
  | "hoist_mandu_qandil_act"
  | "offer_tetovo_sofra_act"
  | "calibrate_ruse_sundial_act"
  | "hoist_taroudant_qandil_act"
  | "offer_ruse_sofra_act"
  | "calibrate_bulgar_astrolabe_act"
  | "hoist_gulbarga_qandil_act"
  | "offer_samokov_sofra_act"
  | "calibrate_kyustendil_sundial_act"
  | "hoist_tozeur_qandil_act"
  | "offer_kyustendil_sofra_act"
  | "calibrate_constantine_astrolabe_act"
  | "hoist_hebron_qandil_act"
  | "offer_kardzhali_sofra_act"
  | "calibrate_zaragoza_astrolabe_act"
  | "hoist_alanya_qandil_act"
  | "offer_haskovo_sofra_act"
  | "calibrate_basra_astrolabe_act"
  | "hoist_hyderabad_qandil_act"
  | "offer_sliven_sofra_act"
  | "calibrate_malaga_astrolabe_act"
  | "hoist_elbasan_qandil_act"
  | "offer_stara_zagora_sofra_act";

export type StageEventKind =
  | "leaf_detach_and_fall"
  | "storm_darkness_surge"
  | "clouds_part_godray"
  | "sanctuary_gate_open"
  | "mercy_rain_sprout"
  | "lanterns_ignite"
  | "mizan_scale_tip"
  | "fajr_dawn_rise"
  | "chains_shatter_physics"
  | "quran_noor_ascend"
  | "water_ripples_purify"
  | "olive_blossom_bloom"
  | "celestial_crescent_halo"
  | "mihrab_gold_caustics"
  | "starfield_sakina_drift"
  | "amber_brazier_sparks"
  | "sand_veil_parting_path"
  | "lantern_oil_gold_stream"
  | "keystone_arch_halo"
  | "charity_trough_ripples"
  | "path_clear_gold_sweep"
  | "qandil_amber_cascade"
  | "tawakkul_steadfast_rings"
  | "sadaqah_grain_blessing"
  | "sajjadah_shukr_halo"
  | "oud_incense_gold_plumes"
  | "fountain_crystal_ripples"
  | "honey_barakah_ribbon"
  | "hospitality_hearth_glow"
  | "qibla_meridian_beam"
  | "rahle_noor_pillars"
  | "wellspring_aqua_caustics"
  | "brotherhood_lantern_bridge"
  | "saff_golden_alignment_lines"
  | "rosewater_pearl_mist_bloom"
  | "kufic_gold_spark_ribbons"
  | "rosewater_hospitality_mist"
  | "astrolabe_celestial_arcs"
  | "beacon_staff_halo_beams"
  | "astrolabe_star_arcs"
  | "jasmine_blossom_mist"
  | "mizan_equilibrium_gleam"
  | "saff_carpet_gold_weave"
  | "cistern_water_prism_arcs"
  | "codex_calligraphy_light_ribbon"
  | "qandil_polish_starburst"
  | "pool_lantern_ripple_rings"
  | "compass_arch_geometry_trace"
  | "cedar_lattice_gold_dust"
  | "shadirvan_ripple_mist"
  | "sadaqah_ribbon_barakah"
  | "zamzam_crystal_arc_ripples"
  | "qibla_compass_meridian_arcs"
  | "minbar_cedar_golden_motifs"
  | "imaret_mercy_steam_plume"
  | "clepsydra_time_ripples"
  | "cedar_star_craft_sparks"
  | "mashrabiya_sunbeam_grid"
  | "sanctuary_lamp_oil_gleam"
  | "kufic_parchment_gold_ribbon"
  | "candelabra_amber_flares"
  | "iftar_hospitality_lantern_glow"
  | "qibla_meridian_light_compass"
  | "sanctuary_beacon_ember_rise"
  | "oasis_channel_shimmer_stream"
  | "muqarnas_celestial_gold_lattice"
  | "qandil_star_filigree_rays"
  | "ibrik_crystal_ripple_mist"
  | "muqarnas_artisan_gold_dust"
  | "candelabra_triple_gold_rays"
  | "zamzam_mist_prism_ripples"
  | "marble_rosette_chisel_sparks"
  | "astrolabe_celestial_reticle_rings"
  | "charity_hearth_warmth_wisps"
  | "zellige_turquoise_prism_glints"
  | "chandelier_tiered_gold_shafts"
  | "sadaqah_grain_sparkle_cascade"
  | "mason_plumb_geometry_rays"
  | "astrolabe_meridian_star_arcs"
  | "brazier_amber_hearth_sparks"
  | "pomegranate_blossom_dew_glint"
  | "ceramic_qandil_cobalt_halo"
  | "sandstone_rosette_gold_motes"
  | "citrus_blossom_spring_mist"
  | "qandil_olive_amber_aurora"
  | "kufic_gold_ink_shimmer"
  | "sabil_crystal_water_arcs"
  | "minaret_lantern_golden_rays"
  | "cardamom_qahwa_steam_ribbons"
  | "cypress_dawn_emerald_dewdrops"
  | "mabkhara_amber_incense_veils"
  | "mint_tea_golden_steam_arcs"
  | "olive_bough_sunbeam_pollen"
  | "mother_of_pearl_star_glints"
  | "orange_blossom_basin_ripples"
  | "mizan_equilibrium_gold_halo"
  | "fanous_starlight_filigree_rays"
  | "waqf_scroll_emerald_gold_motes"
  | "myrtle_courtyard_dew_shimmer"
  | "thuluth_gilded_ink_motes"
  | "turquoise_mosaic_star_rays"
  | "silver_sundial_meridian_beam"
  | "barley_broth_hearth_wisps"
  | "qibla_compass_golden_meridian"
  | "sahn_marble_rain_shimmer"
  | "chamomile_golden_steam_ribbons"
  | "scriptorium_gold_leaf_motes"
  | "sundial_meridian_sunbeam_arc"
  | "mint_tea_steam_arabesques"
  | "kufic_gold_leaf_motes"
  | "oasis_well_starlight_ripples"
  | "cardamom_saffron_steam_curls"
  | "cedar_rosette_gold_shavings"
  | "wudu_fountain_crystal_droplets"
  | "hibiscus_ruby_steam_veils"
  | "clepsydra_golden_sand_stream"
  | "turquoise_fanous_starlight_rays"
  | "shamsa_gold_leaf_rosette_rays"
  | "mishkat_amber_globe_radiance"
  | "astrolabe_zenith_star_arcs"
  | "rosewater_petal_mist_veils"
  | "orrery_celestial_meridian_arcs"
  | "sapphire_qandil_cobalt_rays"
  | "pomegranate_ruby_mist_veils"
  | "amber_tasbih_golden_constellation"
  | "jade_mishkat_sanctuary_rays"
  | "samarkand_lapis_star_shimmer"
  | "qayrawan_chandelier_gold_rays"
  | "armillary_meridian_zenith_rings"
  | "saffron_honey_warmth_motes"
  | "qibla_armillary_azimuth_arcs"
  | "emerald_fanous_sanctuary_rays"
  | "cordoba_sundial_shadow_rays"
  | "cordoba_qandil_amber_halo"
  | "pistachio_halwa_hospitality_motes"
  | "bukhara_turquoise_dome_rays"
  | "cordoba_amber_arch_caustics"
  | "damascus_qandil_lantern_bloom"
  | "fez_astrolabe_water_caustics"
  | "qarawiyyin_fanous_amber_beams"
  | "almond_briouat_hospitality_motes"
  | "cordoba_alabaster_golden_shafts"
  | "clove_orange_amber_steam_ribbon"
  | "baghdad_astrolabe_celestial_arcs"
  | "fez_cedar_octagram_light_beams"
  | "fez_mint_saffron_steam_wisp"
  | "qayrawan_meridian_zenith_arcs"
  | "alhambra_muqarnas_gold_dust_beams"
  | "isfahan_saffron_quince_steam_plume"
  | "granada_quadrant_meridian_caustics"
  | "granada_meridian_starlight_arcs"
  | "alhambra_cobalt_qandil_beams"
  | "maqrud_hospitality_amber_motes"
  | "samarkand_sextant_meridian_rays"
  | "sultan_hassan_qandil_amber_shafts"
  | "samarkand_apricot_tea_steam_motes"
  | "qayrawan_minbar_cedar_light_motes"
  | "damascus_cardamom_rose_steam_veil"
  | "samarkand_sextant_meridian_beam"
  | "qayrawan_equatorial_starlight_arcs"
  | "qayrawan_amber_qandil_beams"
  | "damascus_maamoul_hospitality_motes"
  | "konya_turquoise_star_caustic_motes"
  | "baghdad_saffron_steam_veil"
  | "medina_qandil_golden_shafts"
  | "nishapur_torquetum_meridian_arcs"
  | "iznik_qandil_turquoise_caustics"
  | "damascus_maamoul_saffron_motes"
  | "damascus_equatorial_sundial_beams"
  | "cordoba_mezquita_chandelier_rays"
  | "damascus_cardamom_steam_ribbons"
  | "maragheh_quadrant_starlight_arcs"
  | "alquds_olive_qandil_rays"
  | "mosul_rosewater_mist_ribbons"
  | "toledo_astrolabe_celestial_rings"
  | "tlemcen_turquoise_qandil_rays"
  | "sanaa_sidr_amber_vapor_ribbons"
  | "palermo_astrolabe_azimuth_rings"
  | "edirne_tulip_qandil_rays"
  | "sanaa_qishr_amber_steam_ribbons"
  | "fustat_astrolabe_starlight_rings"
  | "tlemcen_amber_qandil_rays"
  | "kashan_lusterware_gold_shimmer"
  | "merv_armillary_celestial_rings"
  | "marrakech_koutoubia_lantern_rays"
  | "nizwa_saffron_halwa_steam_ribbons"
  | "merv_armillary_celestial_arcs"
  | "tabriz_cobalt_qandil_rays"
  | "muscat_luban_amber_vapor_ribbons"
  | "merv_balance_equilibrium_rings"
  | "yazd_turquoise_qandil_rays"
  | "chinguetti_sahara_gold_motes"
  | "mardin_water_clock_meridian_rings"
  | "multan_kashigari_cobalt_rays"
  | "harar_spiced_gold_lantern_motes"
  | "khiva_majolica_azimuth_rings"
  | "seville_giralda_amber_rays"
  | "tarim_sidr_gold_motes"
  | "rayy_sextant_meridian_arcs"
  | "zanzibar_coral_qandil_rays"
  | "zabid_spiced_gold_lantern_motes"
  | "sivas_seljuk_meridian_rings"
  | "sivas_turquoise_qandil_rays"
  | "lamu_clove_gold_lantern_motes"
  | "samarra_malwiya_azimuth_rings"
  | "kilwa_coral_emerald_qandil_rays"
  | "kilwa_clove_amber_lantern_motes"
  | "qazvin_celestial_meridian_arcs"
  | "tunis_zaytuna_amber_qandil_rays"
  | "mostar_copper_linden_warmth_motes"
  | "balkh_lapis_astrolabe_rings"
  | "meknes_emerald_qandil_rays"
  | "kano_indigo_gold_lantern_motes"
  | "divrigi_sandstone_solar_arcs"
  | "nablus_olive_qandil_rays"
  | "shibam_qishr_amber_lantern_motes"
  | "ghazni_marble_astrolabe_rings"
  | "tetouan_turquoise_qandil_rays"
  | "sohar_saffron_halwa_motes"
  | "erzurum_basalt_quadrant_arcs"
  | "sfax_aghlabid_qandil_rays"
  | "prizren_filigree_halva_motes"
  | "bidar_silver_inlay_meridian_rings"
  | "sheki_shebeke_prism_qandil_rays"
  | "srinagar_saffron_kahwa_motes"
  | "diyarbakir_ablaq_meridian_rings"
  | "thatta_kashi_cobalt_qandil_rays"
  | "berat_copper_walnut_steam_motes"
  | "kayseri_tufa_meridian_rings"
  | "bijapur_basalt_dome_qandil_rays"
  | "travnik_walnut_kahwa_steam_motes"
  | "turkistan_timurid_meridian_rings"
  | "golconda_deccan_emerald_qandil_rays"
  | "kazan_silver_honey_steam_motes"
  | "baku_shirvanshah_meridian_rings"
  | "mombasa_coral_turquoise_qandil_rays"
  | "baku_saffron_honey_steam_motes"
  | "nakhchivan_turquoise_meridian_rings"
  | "taza_bronze_qandil_sanctuary_rays"
  | "gaziantep_copper_pistachio_steam_motes"
  | "shakhrisabz_majolica_meridian_rings"
  | "essaouira_atlantic_qandil_rays"
  | "safranbolu_saffron_steam_motes"
  | "plovdiv_dzhumaya_solar_rings"
  | "malacca_teak_jade_qandil_rays"
  | "plovdiv_walnut_honey_steam_motes"
  | "ardabil_cobalt_meridian_rings"
  | "ahmadabad_jali_qandil_sanctuary_rays"
  | "ohrid_saffron_lokum_steam_motes"
  | "alula_sandstone_meridian_rings"
  | "turpan_emin_qandil_rays"
  | "skopje_walnut_steam_motes"
  | "razgrad_ibrahim_solar_rings"
  | "aceh_camphor_emerald_qandil_rays"
  | "razgrad_walnut_halva_steam_motes"
  | "ganja_turquoise_meridian_rings"
  | "kutahya_ceramic_qandil_rays"
  | "shkodra_walnut_kahwa_steam_motes"
  | "nain_stucco_meridian_rings"
  | "jaunpur_atala_qandil_rays"
  | "bitola_sesame_steam_motes"
  | "shumen_tombul_solar_rings"
  | "tripoli_mansouri_qandil_rays"
  | "shumen_walnut_baklava_steam_motes"
  | "hama_ablaq_meridian_rings"
  | "xian_celadon_qandil_rays"
  | "vidin_walnut_kahwa_steam_motes"
  | "silistra_danube_solar_rings"
  | "mahdia_sapphire_qandil_rays"
  | "silistra_walnut_halva_steam_motes"
  | "zavareh_stucco_meridian_rings"
  | "mandu_sandstone_qandil_rays"
  | "tetovo_floral_steam_motes"
  | "ruse_danube_solar_rings"
  | "taroudant_ochre_qandil_rays"
  | "ruse_hazelnut_baklava_steam_motes"
  | "bulgar_limestone_meridian_rings"
  | "gulbarga_vault_qandil_rays"
  | "samokov_floral_steam_motes"
  | "kyustendil_fatih_solar_rings"
  | "tozeur_ochre_qandil_rays"
  | "kyustendil_walnut_baklava_steam_motes"
  | "constantine_limestone_meridian_rings"
  | "hebron_cobalt_qandil_rays"
  | "kardzhali_rhodope_steam_motes"
  | "zaragoza_alabaster_meridian_rings"
  | "alanya_terracotta_qandil_rays"
  | "haskovo_thracian_steam_motes"
  | "basra_limestone_meridian_rings"
  | "hyderabad_charminar_qandil_rays"
  | "sliven_balkan_steam_motes"
  | "malaga_alcazaba_meridian_rings"
  | "elbasan_walnut_qandil_rays"
  | "stara_zagora_rose_steam_motes";

export interface WordActingBeat {
  beatIndex: number;
  kind: ActorBeatKind;
  triggerWord: string;
  startSec: number;
  endSec: number;
  /** Target screen X (180..860) where the actor moves or turns toward on this word */
  targetX: number;
  /** Target 3D floor depth (0.08..0.72) */
  targetDepth: number;
  /** Optional 2-Bone IK hand target `{ x, y }` on the 1080x1920 stage */
  ikHandTarget?: { x: number; y: number; hand: "right" | "left" | "both" };
  /** Optional head-tilt gaze target `{ x, y }` (faceless silhouette posture only — 0 eyes/mouth!) */
  gazeTarget?: { x: number; y: number };
}

export interface WordStageEvent {
  eventIndex: number;
  kind: StageEventKind;
  triggerWord: string;
  startSec: number;
  peakSec: number;
  endSec: number;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  intensity01: number;
}

export interface SceneActingCueSheet {
  sceneIndex: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  symbolicOnly: boolean;
  entryX: number;
  exitX: number;
  entryDepth: number;
  exitDepth: number;
  facing: 1 | -1;
  /** Normalized 0.18..0.88 climax inside this scene for Blender 4.2 3D keyframe peak sync! */
  wordActionPeak01: number;
  actorBeats: WordActingBeat[];
  stageEvents: WordStageEvent[];
}

interface VerbActingRule {
  re: RegExp;
  actorKind: ActorBeatKind;
  stageKind?: StageEventKind;
  priority: number;
}

const ACTING_RULES: VerbActingRule[] = [
  {
    re: /^(лист|листа|листенц|клон|клонка)/iu,
    actorKind: "ik_catch_leaf",
    stageKind: "leaf_detach_and_fall",
    priority: 10,
  },
  {
    re: /^(пада|падне|падат|рон|орон)/iu,
    actorKind: "gaze_earth",
    stageKind: "leaf_detach_and_fall",
    priority: 8,
  },
  {
    re: /^(суджуд|чело|земята\s+в\s+поклон)/iu,
    actorKind: "prostrate_sujood",
    stageKind: "clouds_part_godray",
    priority: 10,
  },
  {
    re: /^(руку|поклони|преклони)/iu,
    actorKind: "bow_ruku",
    priority: 9,
  },
  {
    re: /^(дуа|молб|моли|помоли|вдигн|зов|проси|истигфар|астагфир)/iu,
    actorKind: "raise_dua",
    stageKind: "clouds_part_godray",
    priority: 10,
  },
  {
    re: /^(коран|аят|сура|мусхаф|чете|прочет|книга|писани)/iu,
    actorKind: "open_mushaf",
    stageKind: "quran_noor_ascend",
    priority: 9,
  },
  {
    re: /^(врата|врати|порта|порти|ключ|отключ|отвор|отваря)/iu,
    actorKind: "ik_reach_prop",
    stageKind: "sanctuary_gate_open",
    priority: 10,
  },
  {
    re: /^(везна|везни|мизан|тежи|натеж|претегл|справедлив)/iu,
    actorKind: "ik_reach_prop",
    stageKind: "mizan_scale_tip",
    priority: 10,
  },
  {
    re: /^(оков|вериг|разкъс|счуп|освобод|робств)/iu,
    actorKind: "shatter_chains",
    stageKind: "chains_shatter_physics",
    priority: 10,
  },
  {
    re: /^(тежест|товар|бреме|натиск|прегърб|умор)/iu,
    actorKind: "carry_heavy_burden",
    stageKind: "storm_darkness_surge",
    priority: 9,
  },
  {
    re: /^(грях|грехов|мрак|тъмнин|буря|страх|тревог|скръб|болка|огън|наказан)/iu,
    actorKind: "stop_ponder",
    stageKind: "storm_darkness_surge",
    priority: 8,
  },
  {
    re: /^(щит|пази|защит|предпаз|удар|стрел|изпитан|сабър|търпен)/iu,
    actorKind: "brace_shield",
    priority: 9,
  },
  {
    re: /^(садака|милостин|дари|даряв|подай|подава|помогн|щедр|брат)/iu,
    actorKind: "ik_hand_give",
    priority: 9,
  },
  {
    re: /^(дъжд|вода|капк|съжив|покъл|трев|семе|расте|градин|плод)/iu,
    actorKind: "gaze_earth",
    stageKind: "mercy_rain_sprout",
    priority: 9,
  },
  {
    re: /^(фенер|светилник|лампа|освет|пътевод|нощ|тахаджуд)/iu,
    actorKind: "ik_reach_prop",
    stageKind: "lanterns_ignite",
    priority: 9,
  },
  {
    re: /^(зора|фаджр|утро|изгрев|събуд|разсъм)/iu,
    actorKind: "gaze_sky",
    stageKind: "fajr_dawn_rise",
    priority: 9,
  },
  {
    re: /^(аллах|всевишн|господ|творец|милост|прошк|опрощ|светлин|нур|изход|спасен)/iu,
    actorKind: "gaze_sky",
    stageKind: "clouds_part_godray",
    priority: 9,
  },
  {
    re: /^(сърц|душа|покой|сакина|мир|искрен|ихляс|вяра|иман)/iu,
    actorKind: "touch_heart_sakina",
    stageKind: "clouds_part_godray",
    priority: 8,
  },
  {
    re: /^(абдест|изми|умив|пречист|извор|кладен)/iu,
    actorKind: "pour_water_wudu",
    stageKind: "water_ripples_purify",
    priority: 10,
  },
  {
    re: /^(засад|маслин|фиданк|поник|цъфн|разцъф)/iu,
    actorKind: "plant_seed_kneel",
    stageKind: "olive_blossom_bloom",
    priority: 10,
  },
  {
    re: /^(михраб|джами|барак|благодат|рахмет)/iu,
    actorKind: "touch_heart_sakina",
    stageKind: "mihrab_gold_caustics",
    priority: 10,
  },
  {
    re: /^(тишин|спокойстви|тадаббур|съзерц)/iu,
    actorKind: "gaze_sky",
    stageKind: "starfield_sakina_drift",
    priority: 10,
  },
  {
    re: /^(полумесец|луна|лунн|съзвезд|сиян)/iu,
    actorKind: "offer_lantern_light",
    stageKind: "celestial_crescent_halo",
    priority: 9,
  },
  {
    re: /^(жарав|мангал|огнищ|топлин|искр)/iu,
    actorKind: "kindle_warmth",
    stageKind: "amber_brazier_sparks",
    priority: 10,
  },
  {
    re: /^(пясък|пътепоказат|разчист|прахът)/iu,
    actorKind: "clear_waymarker",
    stageKind: "sand_veil_parting_path",
    priority: 10,
  },
  {
    re: /^(кандил|маслинов|масло|светилник)/iu,
    actorKind: "pour_oil_lamp",
    stageKind: "lantern_oil_gold_stream",
    priority: 10,
  },
  {
    re: /^(основа|стълб|гради|единств|укреп|ключов)/iu,
    actorKind: "set_keystone_pillar",
    stageKind: "keystone_arch_halo",
    priority: 10,
  },
  {
    re: /^(корито|напояв|жажд|чучур|чешм)/iu,
    actorKind: "pour_charity_stream",
    stageKind: "charity_trough_ripples",
    priority: 10,
  },
  {
    re: /^(препятств|премахн|пътек|чистот)/iu,
    actorKind: "clear_road_obstacle",
    stageKind: "path_clear_gold_sweep",
    priority: 10,
  },
  {
    re: /^(полилей|окач|ламп|освет|светилник)/iu,
    actorKind: "hang_arch_qandil",
    stageKind: "qandil_amber_cascade",
    priority: 10,
  },
  {
    re: /^(упован|таваку|върж|устойчив|здрав|непоклат)/iu,
    actorKind: "drive_tawakkul_peg",
    stageKind: "tawakkul_steadfast_rings",
    priority: 10,
  },
  {
    re: /^(зърн|жит|клас|умнож|плодоро|реколт)/iu,
    actorKind: "scatter_sadaqah_grain",
    stageKind: "sadaqah_grain_blessing",
    priority: 10,
  },
  {
    re: /^(саджад|килимч|шукр|благодарн|сгъв)/iu,
    actorKind: "fold_sajjadah_shukr_act",
    stageKind: "sajjadah_shukr_halo",
    priority: 10,
  },
  {
    re: /^(бахур|мабхара|благоухан|аромат|уд)/iu,
    actorKind: "kindle_oud_mabkhara_act",
    stageKind: "oud_incense_gold_plumes",
    priority: 10,
  },
  {
    re: /^(фонтан|изплак|кристалн|бистр)/iu,
    actorKind: "scoop_fountain_water_act",
    stageKind: "fountain_crystal_ripples",
    priority: 10,
  },
  {
    re: /^(мед|изцел|лечеб|шифа|сладк)/iu,
    actorKind: "pour_healing_honey",
    stageKind: "honey_barakah_ribbon",
    priority: 10,
  },
  {
    re: /^(гост|гостоприем|фурм|почерп|щедр)/iu,
    actorKind: "serve_sunnah_dates",
    stageKind: "hospitality_hearth_glow",
    priority: 10,
  },
  {
    re: /^(кибл|посок|компас|насоч|ориент)/iu,
    actorKind: "align_qibla_dial",
    stageKind: "qibla_meridian_beam",
    priority: 10,
  },
  {
    re: /^(рахл|поставк.*коран|отвар.*мусхаф|свещен.*страниц)/iu,
    actorKind: "place_mushaf_rahle",
    stageKind: "rahle_noor_pillars",
    priority: 10,
  },
  {
    re: /^(кладенец|ведро|черпи.*вода|жив.*извор|кладен)/iu,
    actorKind: "draw_well_water",
    stageKind: "wellspring_aqua_caustics",
    priority: 10,
  },
  {
    re: /^(подай.*фенер|братств|предава.*светлин|сподел.*фенер)/iu,
    actorKind: "pass_lantern_brother",
    stageKind: "brotherhood_lantern_bridge",
    priority: 10,
  },
  {
    re: /^(сафф|редиц.*намаз|джамаат|разгър.*килим|постел.*ред)/iu,
    actorKind: "unroll_saff_runner_act",
    stageKind: "saff_golden_alignment_lines",
    priority: 10,
  },
  {
    re: /^(розов.*вод|ибрик.*розов|благоухан.*вод|освеж.*двор)/iu,
    actorKind: "pour_rosewater_mercy_act",
    stageKind: "rosewater_pearl_mist_bloom",
    priority: 10,
  },
  {
    re: /^(куфи|гравир.*мед|калиграф.*плоч|изпис.*злат)/iu,
    actorKind: "inscribe_kufic_wisdom_act",
    stageKind: "kufic_gold_spark_ribbons",
    priority: 10,
  },
  {
    re: /^(розов|кумкум|налей)/iu,
    actorKind: "pour_rosewater_guest_act",
    stageKind: "rosewater_hospitality_mist",
    priority: 10,
  },
  {
    re: /^(астролаб|звездобр|орбит|небосвод)/iu,
    actorKind: "engrave_astrolabe_act",
    stageKind: "astrolabe_celestial_arcs",
    priority: 10,
  },
  {
    re: /^(фар|маяк|знаме|жезъл)/iu,
    actorKind: "hoist_beacon_staff_act",
    stageKind: "beacon_staff_halo_beams",
    priority: 10,
  },
  {
    re: /^(астролаб|компас|кибл|ориентир|насоч)/iu,
    actorKind: "align_astrolabe_act",
    stageKind: "astrolabe_star_arcs",
    priority: 10,
  },
  {
    re: /^(жасмин|цветн|полив|ибрик|разцъф)/iu,
    actorKind: "water_jasmine_act",
    stageKind: "jasmine_blossom_mist",
    priority: 10,
  },
  {
    re: /^(везн|справедлив|честн|претегл|шафран)/iu,
    actorKind: "weigh_mizan_justice_act",
    stageKind: "mizan_equilibrium_gleam",
    priority: 10,
  },
  {
    re: /^(саф|килим|постел.*джами|разстел)/iu,
    actorKind: "spread_saff_weave_act",
    stageKind: "saff_carpet_gold_weave",
    priority: 10,
  },
  {
    re: /^(цистерн|дъждовн.*вод|изтегл.*ведро|макар)/iu,
    actorKind: "hoist_cistern_bucket_act",
    stageKind: "cistern_water_prism_arcs",
    priority: 10,
  },
  {
    re: /^(кодекс|ръкопис|пергамент|подред.*книг|библиотек)/iu,
    actorKind: "stack_scholar_codices_act",
    stageKind: "codex_calligraphy_light_ribbon",
    priority: 10,
  },
  {
    re: /^(полир|блъска|кандил|лампад|светилник)/iu,
    actorKind: "polish_qandil_act",
    stageKind: "qandil_polish_starburst",
    priority: 10,
  },
  {
    re: /^(басейн|водн.*фенер|отражен|плава)/iu,
    actorKind: "float_basin_lantern_act",
    stageKind: "pool_lantern_ripple_rings",
    priority: 10,
  },
  {
    re: /^(пергел|чертеж|симетр|геометр|архитект)/iu,
    actorKind: "draft_geometry_act",
    stageKind: "compass_arch_geometry_trace",
    priority: 10,
  },
  {
    re: /^(майстор|дърворезб|кедр|михраб|орнамент|изкус)/iu,
    actorKind: "carve_cedar_act",
    stageKind: "cedar_lattice_gold_dust",
    priority: 10,
  },
  {
    re: /^(шадраван|фонтан|чистот|абдест|измив)/iu,
    actorKind: "tend_fountain_act",
    stageKind: "shadirvan_ripple_mist",
    priority: 10,
  },
  {
    re: /^(сирак|подар|вързоп|байрам|милосърд)/iu,
    actorKind: "present_parcel_act",
    stageKind: "sadaqah_ribbon_barakah",
    priority: 10,
  },
  {
    re: /^(машраби|резб|кедров|решетк|дърворезб)/iu,
    actorKind: "carve_lattice_act",
    stageKind: "mashrabiya_sunbeam_grid",
    priority: 10,
  },
  {
    re: /^(маслинов.*масл|масл.*кандил|медн.*кана|налива.*масл)/iu,
    actorKind: "pour_oil_cruet_act",
    stageKind: "sanctuary_lamp_oil_gleam",
    priority: 10,
  },
  {
    re: /^(куфич|калиграф.*свитък|разгъва.*свитък|свитък.*мъдрост)/iu,
    actorKind: "unfurl_kufic_scroll_act",
    stageKind: "kufic_parchment_gold_ribbon",
    priority: 10,
  },
  {
    re: /^(земзем|бокал.*вод|меден.*бокал|кристал.*вод)/iu,
    actorKind: "pour_zamzam_cup_act",
    stageKind: "zamzam_crystal_arc_ripples",
    priority: 11,
  },
  {
    re: /^(пиедестал|меридиан|компас.*кибл|настрой.*кибл)/iu,
    actorKind: "align_qibla_compass_act",
    stageKind: "qibla_compass_meridian_arcs",
    priority: 11,
  },
  {
    re: /^(минбар|кедър.*резб|резб.*дърв|издълб.*орнамент)/iu,
    actorKind: "carve_minbar_cedar_act",
    stageKind: "minbar_cedar_golden_motifs",
    priority: 11,
  },
  {
    re: /^(имарет|супа|черпак|нахрани|трапез)/iu,
    actorKind: "ladle_charity_broth_act",
    stageKind: "imaret_mercy_steam_plume",
    priority: 10,
  },
  {
    re: /^(клепсидр|воден.*часовник|отмер|капк.*време)/iu,
    actorKind: "calibrate_water_clock_act",
    stageKind: "clepsydra_time_ripples",
    priority: 10,
  },
  {
    re: /^(кедр|резб|орнамент|розетк|дърворезб)/iu,
    actorKind: "carve_cedar_star_act",
    stageKind: "cedar_star_craft_sparks",
    priority: 10,
  },
  {
    re: /^(свещник|месингов.*свещ|канделабр|свещ.*михраб)/iu,
    actorKind: "polish_candelabra_act",
    stageKind: "candelabra_amber_flares",
    priority: 10,
  },
  {
    re: /^(ифтар|фурм|поднос|гостоприем|трапез)/iu,
    actorKind: "offer_dates_tray_act",
    stageKind: "iftar_hospitality_lantern_glow",
    priority: 10,
  },
  {
    re: /^(слънч.*часов|меридиан|кибл.*часов|ориентир.*кибл)/iu,
    actorKind: "align_sundial_act",
    stageKind: "qibla_meridian_light_compass",
    priority: 10,
  },
  {
    re: /^(факел|висок.*светилник|пламък.*двор|искр.*нощ)/iu,
    actorKind: "kindle_beacon_act",
    stageKind: "sanctuary_beacon_ember_rise",
    priority: 10,
  },
  {
    re: /^(оазис|кладен.*ведро|купа.*ечемик|канал.*оазис)/iu,
    actorKind: "offer_charity_bowl_act",
    stageKind: "oasis_channel_shimmer_stream",
    priority: 10,
  },
  {
    re: /^(мукарнас|кедров.*гред|звезд.*свод|резбов.*арк)/iu,
    actorKind: "carve_cedar_arch_act",
    stageKind: "muqarnas_celestial_gold_lattice",
    priority: 10,
  },
  {
    re: /^(ажур|филигран|шестоъгъл|звезд.*кандил|окач.*звезд)/iu,
    actorKind: "hang_qandil_act",
    stageKind: "qandil_star_filigree_rays",
    priority: 10,
  },
  {
    re: /^(леген|излива|месингов.*ибрик|ибрик.*леген|лива.*ибрик)/iu,
    actorKind: "pour_ibrik_act",
    stageKind: "ibrik_crystal_ripple_mist",
    priority: 10,
  },
  {
    re: /^(варовик|длето|дял|каменодел|дял.*мукарнас|камен.*мукарнас)/iu,
    actorKind: "sculpt_muqarnas_act",
    stageKind: "muqarnas_artisan_gold_dust",
    priority: 10,
  },
  {
    re: /^(трисвещник|свещник|канделаб|запал.*свещник|триплам)/iu,
    actorKind: "kindle_candelabra_act",
    stageKind: "candelabra_triple_gold_rays",
    priority: 10,
  },
  {
    re: /^(флакон|замзам|изворна|кристална.*струя|лива.*замзам)/iu,
    actorKind: "pour_zamzam_act",
    stageKind: "zamzam_mist_prism_ripples",
    priority: 10,
  },
  {
    re: /^(розетк|медальон|мрамор.*резб|орнамент|осемлъч)/iu,
    actorKind: "carve_rosette_act",
    stageKind: "marble_rosette_chisel_sparks",
    priority: 10,
  },
  {
    re: /^(астролаб|звезд.*пръстен|небес.*свод)/iu,
    actorKind: "sight_astrolabe_act",
    stageKind: "astrolabe_celestial_reticle_rings",
    priority: 10,
  },
  {
    re: /^(ечемич.*хляб|хляб.*садака|кошниц.*хляб|пекарн)/iu,
    actorKind: "share_bread_basket_act",
    stageKind: "charity_hearth_warmth_wisps",
    priority: 10,
  },
  {
    re: /^(зелидж|тюркоаз.*плочк|мозайк.*звезд)/iu,
    actorKind: "inlay_zellige_tile_act",
    stageKind: "zellige_turquoise_prism_glints",
    priority: 10,
  },
  {
    re: /^(полилей|месингов.*полилей|вериг.*кандил)/iu,
    actorKind: "lower_chandelier_act",
    stageKind: "chandelier_tiered_gold_shafts",
    priority: 10,
  },
  {
    re: /^(саа.*зърн|мярка.*зърн|отмерва.*зърн|житн.*садака)/iu,
    actorKind: "measure_grain_sa_act",
    stageKind: "sadaqah_grain_sparkle_cascade",
    priority: 10,
  },
  {
    re: /^(отвес|зидарск.*отвес|арк.*отвес)/iu,
    actorKind: "plumb_arch_mason_act",
    stageKind: "mason_plumb_geometry_rays",
    priority: 10,
  },
  {
    re: /^(диск.*астролаб|полир.*астролаб|меридиан.*астролаб|астролаб)/iu,
    actorKind: "align_astrolabe_act",
    stageKind: "astrolabe_meridian_star_arcs",
    priority: 10,
  },
  {
    re: /^(маслинов.*мангал|разпал.*мангал|ажур.*мангал|жарава|огнищ)/iu,
    actorKind: "kindle_brazier_act",
    stageKind: "brazier_amber_hearth_sparks",
    priority: 10,
  },
  {
    re: /^(нар.*фиданк|полив.*нар|наров.*двор|глинен.*кана.*нар)/iu,
    actorKind: "water_sapling_act",
    stageKind: "pomegranate_blossom_dew_glint",
    priority: 10,
  },
  {
    re: /^(подряз.*фитил|маслинов.*кандил.*двор|висящ.*кандил|фитил)/iu,
    actorKind: "trim_qandil_act",
    stageKind: "qandil_olive_amber_aurora",
    priority: 10,
  },
  {
    re: /^(куфическ.*пергамент|калиграф.*маса|пише.*куфическ|куфическ.*свитък)/iu,
    actorKind: "inscribe_kufic_act",
    stageKind: "kufic_gold_ink_shimmer",
    priority: 10,
  },
  {
    re: /^(сабил.*чаш|медна.*чаш.*сабил|черпи.*сабил|сабил)/iu,
    actorKind: "draw_sabil_cup_act",
    stageKind: "sabil_crystal_water_arcs",
    priority: 10,
  },
  {
    re: /^(кобалт.*кандил|керамич.*ламп|керамич.*кандил|кобалт)/iu,
    actorKind: "kindle_ceramic_lamp_act",
    stageKind: "ceramic_qandil_cobalt_halo",
    priority: 10,
  },
  {
    re: /^(пясъчн.*розет|дяла.*розет|каменн.*розет|розетк)/iu,
    actorKind: "carve_sandstone_rosette_act",
    stageKind: "sandstone_rosette_gold_motes",
    priority: 10,
  },
  {
    re: /^(цитрус.*фиданк|портокал.*дърв|цитрус|полив.*цитрус)/iu,
    actorKind: "water_citrus_act",
    stageKind: "citrus_blossom_spring_mist",
    priority: 10,
  },
  {
    re: /^(минарет.*фенер|въже.*фенер|вдиг.*фенер|макара.*кандил)/iu,
    actorKind: "hoist_lantern_winch_act",
    stageKind: "minaret_lantern_golden_rays",
    priority: 10,
  },
  {
    re: /^(ечемич.*чорб|топла.*чорб|имарет.*купа|чорба)/iu,
    actorKind: "offer_barley_broth_act",
    stageKind: "barley_broth_hearth_wisps",
    priority: 10,
  },
  {
    re: /^(седеф.*кибл|кутия.*компас|кибл.*кутия)/iu,
    actorKind: "open_qibla_box_act",
    stageKind: "qibla_compass_golden_meridian",
    priority: 10,
  },
  {
    re: /^(мет.*мрамор|дъжд.*двор.*мет|мрамор.*сахн|сахн)/iu,
    actorKind: "sweep_sahn_rain_act",
    stageKind: "sahn_marble_rain_shimmer",
    priority: 10,
  },
  {
    re: /^(ментов.*чай|чайник.*мента|поднос.*мента|мента)/iu,
    actorKind: "pour_spearmint_tea_act",
    stageKind: "mint_tea_steam_arabesques",
    priority: 10,
  },
  {
    re: /^(златн.*лист.*куф|куф.*позлат|скриптор.*злат|позлат)/iu,
    actorKind: "gild_kufic_folio_act",
    stageKind: "kufic_gold_leaf_motes",
    priority: 10,
  },
  {
    re: /^(оазис.*кладен|кладен.*ведро|полумесец.*кладен|кладенец)/iu,
    actorKind: "draw_oasis_well_act",
    stageKind: "oasis_well_starlight_ripples",
    priority: 10,
  },
  {
    re: /^(хибискус.*гараф|рубинен.*хибискус|каркаде|хибискус)/iu,
    actorKind: "pour_hibiscus_carafe_act",
    stageKind: "hibiscus_ruby_steam_veils",
    priority: 10,
  },
  {
    re: /^(кедров.*пясъч.*часов|пясъчен.*часовник|клепсидр.*пясък)/iu,
    actorKind: "turn_sand_clepsydra_act",
    stageKind: "clepsydra_golden_sand_stream",
    priority: 10,
  },
  {
    re: /^(тюркоаз.*фанус|мозаеч.*фанус|тюркоазен.*фенер)/iu,
    actorKind: "kindle_turquoise_fanous_act",
    stageKind: "turquoise_fanous_starlight_rays",
    priority: 10,
  },
  {
    re: /^(розов.*вода.*флакон|кристал.*флакон.*роз|налива.*розов.*вод)/iu,
    actorKind: "pour_rosewater_flagon_act",
    stageKind: "rosewater_petal_mist_veils",
    priority: 10,
  },
  {
    re: /^(меридиан.*сфер|месингов.*орер|армиляр.*сфер|небесн.*сфер)/iu,
    actorKind: "calibrate_brass_orrery_act",
    stageKind: "orrery_celestial_meridian_arcs",
    priority: 10,
  },
  {
    re: /^(сапфир.*кандил|кобалт.*михраб|сапфир.*фенер)/iu,
    actorKind: "kindle_sapphire_qandil_act",
    stageKind: "sapphire_qandil_cobalt_rays",
    priority: 10,
  },
  {
    re: /^(наров.*сироп|цвят.*нар.*шербет|кристал.*гараф.*нар|наров)/iu,
    actorKind: "pour_pomegranate_syrup_act",
    stageKind: "pomegranate_ruby_mist_veils",
    priority: 10,
  },
  {
    re: /^(кехлибар.*тесбих|броениц.*кехлибар|ниж.*тесбих|тесбих)/iu,
    actorKind: "weave_amber_tasbih_act",
    stageKind: "amber_tasbih_golden_constellation",
    priority: 10,
  },
  {
    re: /^(нефрит.*мишкат|нефрит.*фенер|двор.*нефрит|нефрит)/iu,
    actorKind: "kindle_jade_mishkat_act",
    stageKind: "jade_mishkat_sanctuary_rays",
    priority: 10,
  },
  {
    re: /^(фес.*октаграм|октаграм.*кедр|гравир.*октаграм|октаграм)/iu,
    actorKind: "engrave_fez_octagram_act",
    stageKind: "fez_cedar_octagram_light_beams",
    priority: 10,
  },
  {
    re: /^(марокан.*чай|ментов.*шафран.*чай|фес.*чай|сфуф)/iu,
    actorKind: "pour_fez_mint_tea_act",
    stageKind: "fez_mint_saffron_steam_wisp",
    priority: 10,
  },
  {
    re: /^(кайруан.*меридиан|меридиан.*кръг|кайруан.*часовник|кайруан)/iu,
    actorKind: "sight_qayrawan_meridian_act",
    stageKind: "qayrawan_meridian_zenith_arcs",
    priority: 10,
  },
  {
    re: /^(кордов.*алабаст|алабастр.*арк|дял.*алабаст|алабаст)/iu,
    actorKind: "carve_cordoba_alabaster_act",
    stageKind: "cordoba_alabaster_golden_shafts",
    priority: 10,
  },
  {
    re: /^(карамфил.*чай|портокал.*чай|самовар.*карамфил|карамфил)/iu,
    actorKind: "pour_clove_orange_tea_act",
    stageKind: "clove_orange_amber_steam_ribbon",
    priority: 10,
  },
  {
    re: /^(багдад.*астролаб|воден.*астролаб|багдад)/iu,
    actorKind: "adjust_baghdad_astrolabe_act",
    stageKind: "baghdad_astrolabe_celestial_arcs",
    priority: 10,
  },
  {
    re: /^(бухар.*тюркоаз|купол.*полумесец|пясъчник.*шпил|бухар)/iu,
    actorKind: "polish_bukhara_finial_act",
    stageKind: "bukhara_turquoise_dome_rays",
    priority: 10,
  },
  {
    re: /^(кордоб.*сулюс|позлат.*сулюс|кедр.*статив|кордоб)/iu,
    actorKind: "inscribe_thuluth_panel_act",
    stageKind: "cordoba_amber_arch_caustics",
    priority: 10,
  },
  {
    re: /^(дамаск.*кехлибар.*кандил|издиг.*кехлибар.*кандил|орехов.*стойк.*кандил)/iu,
    actorKind: "hoist_amber_qandil_act",
    stageKind: "damascus_qandil_lantern_bloom",
    priority: 10,
  },
  {
    re: /^(кардамон.*кафе|дала|месингов.*дала|налива.*кахуа|кахуа)/iu,
    actorKind: "pour_cardamom_qahwa_act",
    stageKind: "cardamom_qahwa_steam_ribbons",
    priority: 10,
  },
  {
    re: /^(кипарис.*фиданк|полива.*кипарис|млад.*кипарис|кипарис)/iu,
    actorKind: "nurture_cypress_act",
    stageKind: "cypress_dawn_emerald_dewdrops",
    priority: 10,
  },
  {
    re: /^(мабхара|тамян|бахур|благовон)/iu,
    actorKind: "kindle_mabkhara_act",
    stageKind: "mabkhara_amber_incense_veils",
    priority: 10,
  },
  {
    re: /^(ментов.*чай|чайник.*мента|мароканск.*чай|мента)/iu,
    actorKind: "pour_mint_tea_act",
    stageKind: "mint_tea_golden_steam_arcs",
    priority: 10,
  },
  {
    re: /^(маслинов.*клон|подрязва.*маслин|терас.*маслин)/iu,
    actorKind: "tend_olive_bough_act",
    stageKind: "olive_bough_sunbeam_pollen",
    priority: 10,
  },
  {
    re: /^(седеф.*рахле|инкруст.*седеф|седеф)/iu,
    actorKind: "inlay_pearl_rahle_act",
    stageKind: "mother_of_pearl_star_glints",
    priority: 10,
  },
  {
    re: /^(портокалов.*цвят|гараф.*портокал|портокалов.*вод)/iu,
    actorKind: "pour_blossom_carafe_act",
    stageKind: "orange_blossom_basin_ripples",
    priority: 10,
  },
  {
    re: /^(калибрир.*мизан|мизан.*пиедест|равновес.*мизан)/iu,
    actorKind: "calibrate_mizan_scale_act",
    stageKind: "mizan_equilibrium_gold_halo",
    priority: 10,
  },
  {
    re: /^(лайк.*чай|ибрик.*лайк|билков.*ибрик|лайк)/iu,
    actorKind: "pour_chamomile_ewer_act",
    stageKind: "chamomile_golden_steam_ribbons",
    priority: 10,
  },
  {
    re: /^(позлат|злат.*лист|скриптор|калиграф.*позлат)/iu,
    actorKind: "gild_scriptorium_act",
    stageKind: "scriptorium_gold_leaf_motes",
    priority: 10,
  },
  {
    re: /^(слънчев.*часовник|гномон|травертин.*меридиан)/iu,
    actorKind: "align_sundial_act",
    stageKind: "sundial_meridian_sunbeam_arc",
    priority: 10,
  },
  {
    re: /^(фанус|бронзов.*фанус|звезден.*фанус)/iu,
    actorKind: "kindle_fanous_act",
    stageKind: "fanous_starlight_filigree_rays",
    priority: 10,
  },
  {
    re: /^(вакъф|кедров.*пулт|свитък.*вакъф)/iu,
    actorKind: "unroll_waqf_scroll_act",
    stageKind: "waqf_scroll_emerald_gold_motes",
    priority: 10,
  },
  {
    re: /^(мирт|райхан|миртов.*двор)/iu,
    actorKind: "nurture_myrtle_act",
    stageKind: "myrtle_courtyard_dew_shimmer",
    priority: 10,
  },
  {
    re: /^(шафран.*кардамон|еликсир.*кардамон|осмоъгълн.*маса|шафранов.*чай)/iu,
    actorKind: "pour_cardamom_elixir_act",
    stageKind: "cardamom_saffron_steam_curls",
    priority: 10,
  },
  {
    re: /^(роцет.*кедър|дърворезб.*михраб|резбов.*маслин|длето.*розет)/iu,
    actorKind: "carve_cedar_mihrab_act",
    stageKind: "cedar_rosette_gold_shavings",
    priority: 10,
  },
  {
    re: /^(меден.*ибрик|чешм.*абдест|пълн.*ибрик|абдест.*чешм)/iu,
    actorKind: "fill_copper_ibriq_act",
    stageKind: "wudu_fountain_crystal_droplets",
    priority: 10,
  },
  {
    re: /^(сулюс|левха|калиграф|перо.*злат)/iu,
    actorKind: "inscribe_thuluth_act",
    stageKind: "thuluth_gilded_ink_motes",
    priority: 10,
  },
  {
    re: /^(тюркоаз|мозаеч.*кандил|тюркоаз.*фенер)/iu,
    actorKind: "hang_turquoise_qandil_act",
    stageKind: "turquoise_mosaic_star_rays",
    priority: 10,
  },
  {
    re: /^(слънчев.*часовник|гномон|меридиан)/iu,
    actorKind: "polish_sundial_act",
    stageKind: "silver_sundial_meridian_beam",
    priority: 10,
  },
  {
    re: /^(шамса|медальон|орнамент|позлат)/iu,
    actorKind: "illuminate_shamsa_act",
    stageKind: "shamsa_gold_leaf_rosette_rays",
    priority: 10,
  },
  {
    re: /^(мишкат|кехлибар.*глобус|стъкл.*фенер)/iu,
    actorKind: "suspend_mishkat_act",
    stageKind: "mishkat_amber_globe_radiance",
    priority: 10,
  },
  {
    re: /^(астролаб|зенит|решетк.*звезд)/iu,
    actorKind: "align_astrolabe_act",
    stageKind: "astrolabe_zenith_star_arcs",
    priority: 10,
  },
  {
    re: /^(лазур|самарканд|мозайк)/iu,
    actorKind: "gild_lapis_tile_act",
    stageKind: "samarkand_lapis_star_shimmer",
    priority: 10,
  },
  {
    re: /^(кайруан|полилей|лебедк)/iu,
    actorKind: "hoist_qayrawan_lamp_act",
    stageKind: "qayrawan_chandelier_gold_rays",
    priority: 10,
  },
  {
    re: /^(армилар|меридиан.*сфер|пръстен.*звезд)/iu,
    actorKind: "align_armillary_act",
    stageKind: "armillary_meridian_zenith_rings",
    priority: 10,
  },
  {
    re: /^(шафран.*фурм|меджул.*шафран|поднася.*шафран.*фурм)/iu,
    actorKind: "present_saffron_dates_act",
    stageKind: "saffron_honey_warmth_motes",
    priority: 10,
  },
  {
    re: /^(кибл.*армиляр|азимут.*кибл|настройва.*кибл.*сфер)/iu,
    actorKind: "align_qibla_armillary_act",
    stageKind: "qibla_armillary_azimuth_arcs",
    priority: 10,
  },
  {
    re: /^(изумруд.*фанус|дворен.*изумруд.*фенер|окач.*изумруд.*фанус)/iu,
    actorKind: "raise_emerald_fanous_act",
    stageKind: "emerald_fanous_sanctuary_rays",
    priority: 10,
  },
  {
    re: /^(кордоб.*слънчев|слънчев.*гномон|варовик.*слънчев)/iu,
    actorKind: "calibrate_cordoba_sundial_act",
    stageKind: "cordoba_sundial_shadow_rays",
    priority: 10,
  },
  {
    re: /^(кордоб.*кандил|полумесец.*кандил|мрамор.*кандил)/iu,
    actorKind: "hoist_cordoba_qandil_act",
    stageKind: "cordoba_qandil_amber_halo",
    priority: 10,
  },
  {
    re: /^(шамфъстък.*халв|сусам.*халв|кедров.*софр.*халв)/iu,
    actorKind: "serve_pistachio_halwa_act",
    stageKind: "pistachio_halwa_hospitality_motes",
    priority: 10,
  },
  {
    re: /^(фес.*воден.*астролаб|воден.*астролаб|астролаб.*фас)/iu,
    actorKind: "tune_fez_astrolabe_act",
    stageKind: "fez_astrolabe_water_caustics",
    priority: 10,
  },
  {
    re: /^(карауин.*фанус|бронз.*фанус.*карауин|осмоъгъл.*фанус)/iu,
    actorKind: "hoist_qarawiyyin_fanous_act",
    stageKind: "qarawiyyin_fanous_amber_beams",
    priority: 10,
  },
  {
    re: /^(бадем.*бриуат|меден.*бриуат|орехов.*софр.*бриуат)/iu,
    actorKind: "offer_almond_briouat_act",
    stageKind: "almond_briouat_hospitality_motes",
    priority: 10,
  },
  {
    re: /^(алхамбр.*мукарнас|седеф.*мукарнас|инкруст.*кедър)/iu,
    actorKind: "inlay_alhambra_muqarnas_act",
    stageKind: "alhambra_muqarnas_gold_dust_beams",
    priority: 10,
  },
  {
    re: /^(исфахан.*самовар|шафран.*дюл.*чай|дюлев.*чай)/iu,
    actorKind: "pour_isfahan_quince_tea_act",
    stageKind: "isfahan_saffron_quince_steam_plume",
    priority: 10,
  },
  {
    re: /^(гранад.*квадрант|кибла.*квадрант|месингов.*квадрант)/iu,
    actorKind: "align_granada_quadrant_act",
    stageKind: "granada_quadrant_meridian_caustics",
    priority: 10,
  },
  {
    re: /^(гранад.*небесен.*глобус|небесен.*глобус|меридиан.*глобус)/iu,
    actorKind: "tune_granada_globe_act",
    stageKind: "granada_meridian_starlight_arcs",
    priority: 10,
  },
  {
    re: /^(кобалт.*кандил|алхамбр.*кобалт.*кандил|гранад.*кобалт.*кандил)/iu,
    actorKind: "hoist_alhambra_cobalt_qandil_act",
    stageKind: "alhambra_cobalt_qandil_beams",
    priority: 10,
  },
  {
    re: /^(смокинов.*макруд|кедров.*софр.*макруд|шамфъстък.*макруд)/iu,
    actorKind: "offer_maqrud_sofra_act",
    stageKind: "maqrud_hospitality_amber_motes",
    priority: 10,
  },
  {
    re: /^(самарканд.*секстант|меридиан.*секстант|улуг.*бег.*секстант)/iu,
    actorKind: "sight_samarkand_sextant_act",
    stageKind: "samarkand_sextant_meridian_rays",
    priority: 10,
  },
  {
    re: /^(султан.*хасан.*кандил|мамлюк.*кандил|каирск.*кандил)/iu,
    actorKind: "hoist_sultan_hassan_qandil_act",
    stageKind: "sultan_hassan_qandil_amber_shafts",
    priority: 10,
  },
  {
    re: /^(кайсиев.*софр|самарканд.*софр|сушен.*кайс.*шамфъстък)/iu,
    actorKind: "offer_samarkand_sofra_act",
    stageKind: "samarkand_apricot_tea_steam_motes",
    priority: 10,
  },
  {
    re: /^(дамаск.*слънчев.*часовник|омаяд.*слънчев|екваториал.*часовник)/iu,
    actorKind: "align_damascus_sundial_act",
    stageKind: "damascus_equatorial_sundial_beams",
    priority: 10,
  },
  {
    re: /^(мескит.*полилей|кордоб.*бронз.*полилей)/iu,
    actorKind: "hoist_cordoba_chandelier_act",
    stageKind: "cordoba_mezquita_chandelier_rays",
    priority: 10,
  },
  {
    re: /^(дамаск.*баклав|дамаск.*софр)/iu,
    actorKind: "offer_damascus_sofra_act",
    stageKind: "damascus_cardamom_steam_ribbons",
    priority: 10,
  },
  {
    re: /^(мараге.*квадрант|стенен.*квадрант|обсерватор.*квадрант)/iu,
    actorKind: "align_maragheh_quadrant_act",
    stageKind: "maragheh_quadrant_starlight_arcs",
    priority: 10,
  },
  {
    re: /^(ал-?кудс.*кандил|йерусалим.*кандил)/iu,
    actorKind: "hoist_alquds_qandil_act",
    stageKind: "alquds_olive_qandil_rays",
    priority: 11,
  },
  {
    re: /^(ал-?кудс.*каак|йерусалим.*каак|мосул.*ибрик|заатар.*софр)/iu,
    actorKind: "offer_alquds_sofra_act",
    stageKind: "mosul_rosewater_mist_ribbons",
    priority: 10,
  },
  {
    re: /^(толед.*астролаб|андалус.*астролаб|месингов.*астролаб)/iu,
    actorKind: "calibrate_toledo_astrolabe_act",
    stageKind: "toledo_astrolabe_celestial_rings",
    priority: 10,
  },
  {
    re: /^(тлемсен.*кандил|бронзов.*тлемсен|тюркоаз.*кандил)/iu,
    actorKind: "hoist_tlemcen_qandil_act",
    stageKind: "tlemcen_turquoise_qandil_rays",
    priority: 11,
  },
  {
    re: /^(санаа.*сидр|йемен.*сидр|сидр.*мед|кишр.*далла|сидр.*софр)/iu,
    actorKind: "offer_sanaa_sidr_sofra_act",
    stageKind: "sanaa_sidr_amber_vapor_ribbons",
    priority: 10,
  },
  {
    re: /^(палерм.*астролаб|сицил.*астролаб|месингов.*астролаб)/iu,
    actorKind: "calibrate_palermo_astrolabe_act",
    stageKind: "palermo_astrolabe_azimuth_rings",
    priority: 10,
  },
  {
    re: /^(одрин.*кандил|селимие.*кандил|лале.*кандил)/iu,
    actorKind: "hoist_edirne_qandil_act",
    stageKind: "edirne_tulip_qandil_rays",
    priority: 11,
  },
  {
    re: /^(одрин.*халв|бадем.*халв|санаа.*кишр|йемен.*дал+а)/iu,
    actorKind: "offer_edirne_sofra_act",
    stageKind: "sanaa_qishr_amber_steam_ribbons",
    priority: 10,
  },
  {
    re: /^(фустат.*астролаб|египет.*астролаб|нилск.*астролаб|fustat.*astrolabe)/iu,
    actorKind: "calibrate_fustat_astrolabe_act",
    stageKind: "fustat_astrolabe_starlight_rings",
    priority: 10,
  },
  {
    re: /^(тлемсен.*кехлибар.*кандил|подковообраз.*кедров.*кандил|кедров.*кандил|tlemcen.*amber.*qandil)/iu,
    actorKind: "hoist_tlemcen_amber_qandil_act",
    stageKind: "tlemcen_amber_qandil_rays",
    priority: 11,
  },
  {
    re: /^(тлемсен.*софр|бадем.*мед.*софр|кашан.*плоч|шираз.*ибрик|tlemcen.*sofra)/iu,
    actorKind: "offer_tlemcen_sofra_act",
    stageKind: "kashan_lusterware_gold_shimmer",
    priority: 10,
  },
  {
    re: /^(мерв.*армил|мерв.*сфер|селджук.*армил|merv.*armillary)/iu,
    actorKind: "calibrate_merv_armillary_act",
    stageKind: "merv_armillary_celestial_rings",
    priority: 10,
  },
  {
    re: /^(кутуби[йя].*кандил|маракеш.*кандил|шафран.*кандил|koutoubia.*qandil)/iu,
    actorKind: "hoist_marrakech_qandil_act",
    stageKind: "marrakech_koutoubia_lantern_rays",
    priority: 11,
  },
  {
    re: /^(низва.*халв|оманск.*халв|низва.*кахв|маракеш.*зелидж|сараев.*мусхаф|nizwa.*halwa)/iu,
    actorKind: "offer_nizwa_halwa_sofra_act",
    stageKind: "nizwa_saffron_halwa_steam_ribbons",
    priority: 10,
  },
  {
    re: /^(санджар.*армилар|армилар.*сфера)/iu,
    actorKind: "align_merv_armillary_act",
    stageKind: "merv_armillary_celestial_arcs",
    priority: 10,
  },
  {
    re: /^(тебриз.*кандил|кобалтов.*кандил|синя.*джамия.*кандил)/iu,
    actorKind: "hoist_tabriz_qandil_act",
    stageKind: "tabriz_cobalt_qandil_rays",
    priority: 11,
  },
  {
    re: /^(маскат.*кахв|маскат.*лубан|оман.*фурм|халас.*фурм|кахв.*софр)/iu,
    actorKind: "offer_muscat_kahwa_sofra_act",
    stageKind: "muscat_luban_amber_vapor_ribbons",
    priority: 10,
  },
  {
    re: /^(мерв.*везна|ал-?хазини|хидростат.*везна|merv.*balance)/iu,
    actorKind: "calibrate_merv_balance_act",
    stageKind: "merv_balance_equilibrium_rings",
    priority: 10,
  },
  {
    re: /^(йезд.*кандил|бадгир.*кандил|йезд.*тюркоаз|yazd.*qandil)/iu,
    actorKind: "hoist_yazd_qandil_act",
    stageKind: "yazd_turquoise_qandil_rays",
    priority: 11,
  },
  {
    re: /^(шингет.*софр|сахар.*чай|бурс.*плоч|шингет.*мусхаф|chinguetti.*sofra)/iu,
    actorKind: "offer_chinguetti_sofra_act",
    stageKind: "chinguetti_sahara_gold_motes",
    priority: 10,
  },
  {
    re: /^(мардин.*часовник|воден.*часовник|артукид.*часовник|mardin.*clock)/iu,
    actorKind: "calibrate_mardin_clock_act",
    stageKind: "mardin_water_clock_meridian_rings",
    priority: 10,
  },
  {
    re: /^(мултан.*кандил|кашигар.*кандил|мултан.*кобалт|multan.*qandil)/iu,
    actorKind: "hoist_multan_qandil_act",
    stageKind: "multan_kashigari_cobalt_rays",
    priority: 11,
  },
  {
    re: /^(харар.*софр|харар.*кишр|хива.*плоч|харар.*мусхаф|harar.*sofra)/iu,
    actorKind: "offer_harar_sofra_act",
    stageKind: "harar_spiced_gold_lantern_motes",
    priority: 10,
  },
  {
    re: /^(хива.*слънч|хива.*майолик|ичан.*кала|khiva.*sundial)/iu,
    actorKind: "calibrate_khiva_sundial_act",
    stageKind: "khiva_majolica_azimuth_rings",
    priority: 10,
  },
  {
    re: /^(севил.*кандил|хиралд.*кандил|севил.*арк|seville.*qandil)/iu,
    actorKind: "hoist_seville_qandil_act",
    stageKind: "seville_giralda_amber_rays",
    priority: 11,
  },
  {
    re: /^(тарим.*софр|хадрам.*мед|лахор.*самовар|тарим.*мусхаф|tarim.*sofra)/iu,
    actorKind: "offer_tarim_sofra_act",
    stageKind: "tarim_sidr_gold_motes",
    priority: 10,
  },
  {
    re: /^(рей.*секстант|худжанд|сивас.*плоч|rayy.*sextant)/iu,
    actorKind: "calibrate_rayy_sextant_act",
    stageKind: "rayy_sextant_meridian_arcs",
    priority: 10,
  },
  {
    re: /^(занзибар.*кандил|корал.*кандил|занзибар.*арк|zanzibar.*qandil)/iu,
    actorKind: "hoist_zanzibar_qandil_act",
    stageKind: "zanzibar_coral_qandil_rays",
    priority: 11,
  },
  {
    re: /^(забид.*софр|забид.*кахв|сивас.*самовар|забид.*мусхаф|zabid.*sofra)/iu,
    actorKind: "offer_zabid_sofra_act",
    stageKind: "zabid_spiced_gold_lantern_motes",
    priority: 10,
  },
  {
    re: /^(сивас.*слънч|сивас.*часовник|селджук.*меридиан|sivas.*sundial)/iu,
    actorKind: "calibrate_sivas_sundial_act",
    stageKind: "sivas_seljuk_meridian_rings",
    priority: 10,
  },
  {
    re: /^(сивас.*кандил|сивас.*тюркоаз|sivas.*qandil)/iu,
    actorKind: "hoist_sivas_qandil_act",
    stageKind: "sivas_turquoise_qandil_rays",
    priority: 11,
  },
  {
    re: /^(ламу.*софр|ламу.*кахав|кашгар.*самовар|гардая.*мусхаф|lamu.*sofra)/iu,
    actorKind: "offer_lamu_sofra_act",
    stageKind: "lamu_clove_gold_lantern_motes",
    priority: 10,
  },
  {
    re: /^(самара.*азимут|малвия|балх.*плоч|samarra.*azimuth)/iu,
    actorKind: "calibrate_samarra_azimuth_act",
    stageKind: "samarra_malwiya_azimuth_rings",
    priority: 10,
  },
  {
    re: /^(килуа.*кандил|хусуни.*кандил|корал.*купол|kilwa.*qandil)/iu,
    actorKind: "hoist_kilwa_qandil_act",
    stageKind: "kilwa_coral_emerald_qandil_rays",
    priority: 11,
  },
  {
    re: /^(килуа.*софр|килуа.*кахв|амася.*самовар|балх.*мусхаф|kilwa.*sofra)/iu,
    actorKind: "offer_kilwa_sofra_act",
    stageKind: "kilwa_clove_amber_lantern_motes",
    priority: 10,
  },
  {
    re: /^(казвин.*меридиан|казвин.*пръстен|тунис.*плоч|qazvin.*meridian)/iu,
    actorKind: "calibrate_qazvin_meridian_act",
    stageKind: "qazvin_celestial_meridian_arcs",
    priority: 10,
  },
  {
    re: /^(тунис.*кандил|зайтуна.*кандил|двор.*кандил|tunis.*qandil)/iu,
    actorKind: "hoist_tunis_qandil_act",
    stageKind: "tunis_zaytuna_amber_qandil_rays",
    priority: 11,
  },
  {
    re: /^(мостар.*софр|мостар.*ибрик|гадамес.*мусхаф|mostar.*sofra)/iu,
    actorKind: "offer_mostar_sofra_act",
    stageKind: "mostar_copper_linden_warmth_motes",
    priority: 10,
  },
  {
    re: /^(балх.*астролаб|балх.*лапис|балх.*меридиан|balkh.*astrolabe)/iu,
    actorKind: "calibrate_balkh_astrolabe_act",
    stageKind: "balkh_lapis_astrolabe_rings",
    priority: 10,
  },
  {
    re: /^(мекнес.*кандил|баб.*мансур.*кандил|мекнес.*зелидж|meknes.*qandil)/iu,
    actorKind: "hoist_meknes_qandil_act",
    stageKind: "meknes_emerald_qandil_rays",
    priority: 11,
  },
  {
    re: /^(кано.*софр|кано.*джинджиф|амасия.*самовар|кано.*мусхаф|kano.*sofra)/iu,
    actorKind: "offer_kano_sofra_act",
    stageKind: "kano_indigo_gold_lantern_motes",
    priority: 10,
  },
  {
    re: /^(дивриги.*часов|дивриги.*пясъч|джерб.*плоч|divrigi.*sundial)/iu,
    actorKind: "calibrate_divrigi_sundial_act",
    stageKind: "divrigi_sandstone_solar_arcs",
    priority: 10,
  },
  {
    re: /^(наблус.*кандил|маслинов.*кандил.*наблус|nablus.*qandil)/iu,
    actorKind: "hoist_nablus_qandil_act",
    stageKind: "nablus_olive_qandil_rays",
    priority: 11,
  },
  {
    re: /^(шибам.*софр|шибам.*кишр|шибам.*далла|джерб.*мусхаф|shibam.*sofra)/iu,
    actorKind: "offer_shibam_sofra_act",
    stageKind: "shibam_qishr_amber_lantern_motes",
    priority: 10,
  },
  {
    re: /^(газни.*астролаб|газни.*мрамор|газни.*меридиан|ghazni.*astrolabe)/iu,
    actorKind: "calibrate_ghazni_astrolabe_act",
    stageKind: "ghazni_marble_astrolabe_rings",
    priority: 10,
  },
  {
    re: /^(тетуан.*кандил|тетуан.*зелидж|тетуан.*фенер|tetouan.*qandil)/iu,
    actorKind: "hoist_tetouan_qandil_act",
    stageKind: "tetouan_turquoise_qandil_rays",
    priority: 11,
  },
  {
    re: /^(сохар.*софр|сохар.*халв|дирия.*дала|сохар.*мусхаф|sohar.*sofra)/iu,
    actorKind: "offer_sohar_sofra_act",
    stageKind: "sohar_saffron_halwa_motes",
    priority: 10,
  },
  {
    re: /^(ерзурум.*квадрант|ерзурум.*базалт|ерзурум.*слънч|керман.*плоч|erzurum.*quadrant)/iu,
    actorKind: "calibrate_erzurum_quadrant_act",
    stageKind: "erzurum_basalt_quadrant_arcs",
    priority: 10,
  },
  {
    re: /^(сфакс.*кандил|сфакс.*фенер|аглабид.*кандил|sfax.*qandil)/iu,
    actorKind: "hoist_sfax_qandil_act",
    stageKind: "sfax_aghlabid_qandil_rays",
    priority: 11,
  },
  {
    re: /^(призрен.*софр|призрен.*халв|керман.*самовар|сфакс.*мусхаф|prizren.*sofra)/iu,
    actorKind: "offer_prizren_sofra_act",
    stageKind: "prizren_filigree_halva_motes",
    priority: 10,
  },
  {
    re: /^(бидар.*астролаб|бидри.*астролаб|бидар.*сребър|bidar.*astrolabe)/iu,
    actorKind: "calibrate_bidar_astrolabe_act",
    stageKind: "bidar_silver_inlay_meridian_rings",
    priority: 10,
  },
  {
    re: /^(шеки.*кандил|шеки.*шебеке|шеки.*витраж|sheki.*qandil)/iu,
    actorKind: "hoist_sheki_qandil_act",
    stageKind: "sheki_shebeke_prism_qandil_rays",
    priority: 11,
  },
  {
    re: /^(сринагар.*софр|сринагар.*кахв|сринагар.*самовар|дербент.*мусхаф|srinagar.*sofra)/iu,
    actorKind: "offer_srinagar_sofra_act",
    stageKind: "srinagar_saffron_kahwa_motes",
    priority: 10,
  },
  {
    re: /^(диярбакър.*часов|диярбакър.*базалт|диярбакър.*аблак|diyarbakir.*dial)/iu,
    actorKind: "calibrate_diyarbakir_sundial_act",
    stageKind: "diyarbakir_ablaq_meridian_rings",
    priority: 10,
  },
  {
    re: /^(тхата.*кандил|тхата.*каши|тхата.*кобалт|thatta.*qandil)/iu,
    actorKind: "hoist_thatta_qandil_act",
    stageKind: "thatta_kashi_cobalt_qandil_rays",
    priority: 11,
  },
  {
    re: /^(берат.*софр|берат.*ибрик|берат.*смокин|агадез.*мусхаф|berat.*sofra)/iu,
    actorKind: "offer_berat_sofra_act",
    stageKind: "berat_copper_walnut_steam_motes",
    priority: 10,
  },
  {
    re: /^(кайсери.*астролаб|кайсери.*туфа|кайсери.*плоч|kayseri.*astrolabe)/iu,
    actorKind: "calibrate_kayseri_astrolabe_act",
    stageKind: "kayseri_tufa_meridian_rings",
    priority: 10,
  },
  {
    re: /^(биджапур.*кандил|биджапур.*купол|биджапур.*базалт|bijapur.*qandil)/iu,
    actorKind: "hoist_bijapur_qandil_act",
    stageKind: "bijapur_basalt_dome_qandil_rays",
    priority: 11,
  },
  {
    re: /^(травник.*софр|травник.*джезв|травник.*баклав|сус.*мусхаф|travnik.*sofra)/iu,
    actorKind: "offer_travnik_sofra_act",
    stageKind: "travnik_walnut_kahwa_steam_motes",
    priority: 10,
  },
  {
    re: /^(туркестан.*астролаб|туркестан.*тимурид|туркестан.*тюркоаз|turkistan.*astrolabe)/iu,
    actorKind: "calibrate_turkistan_astrolabe_act",
    stageKind: "turkistan_timurid_meridian_rings",
    priority: 10,
  },
  {
    re: /^(голконда.*кандил|голконда.*декан|голконда.*изумруд|golconda.*qandil)/iu,
    actorKind: "hoist_golconda_qandil_act",
    stageKind: "golconda_deccan_emerald_qandil_rays",
    priority: 11,
  },
  {
    re: /^(казан.*софр|казан.*самовар|казан.*мед|джене.*мусхаф|kazan.*sofra)/iu,
    actorKind: "offer_kazan_sofra_act",
    stageKind: "kazan_silver_honey_steam_motes",
    priority: 10,
  },
  {
    re: /^(баку.*астролаб|ширваншах.*астролаб|баку.*каспий|baku.*astrolabe)/iu,
    actorKind: "calibrate_baku_astrolabe_act",
    stageKind: "baku_shirvanshah_meridian_rings",
    priority: 10,
  },
  {
    re: /^(момбас.*кандил|момбас.*корал|суахили.*кандил|mombasa.*qandil)/iu,
    actorKind: "hoist_mombasa_qandil_act",
    stageKind: "mombasa_coral_turquoise_qandil_rays",
    priority: 11,
  },
  {
    re: /^(баку.*софр|баку.*самовар|баку.*пахлав|ташкент.*мусхаф|baku.*sofra)/iu,
    actorKind: "offer_baku_sofra_act",
    stageKind: "baku_saffron_honey_steam_motes",
    priority: 10,
  },
  {
    re: /^(нахчиван.*астролаб|нахчиван.*тюркоаз|нахчиван.*тухл|nakhchivan.*astrolabe)/iu,
    actorKind: "calibrate_nakhchivan_astrolabe_act",
    stageKind: "nakhchivan_turquoise_meridian_rings",
    priority: 10,
  },
  {
    re: /^(таза.*кандил|таза.*бронз|таза.*полилей|taza.*qandil)/iu,
    actorKind: "hoist_taza_qandil_act",
    stageKind: "taza_bronze_qandil_sanctuary_rays",
    priority: 11,
  },
  {
    re: /^(газиантеп.*софр|газиантеп.*кахв|газиантеп.*баклав|монастир.*мусхаф|gaziantep.*sofra)/iu,
    actorKind: "offer_gaziantep_sofra_act",
    stageKind: "gaziantep_copper_pistachio_steam_motes",
    priority: 10,
  },
  {
    re: /^(шахрисабз.*астролаб|ак.*сарай.*астролаб|шахрисабз.*майолик|shakhrisabz.*astrolabe)/iu,
    actorKind: "calibrate_shakhrisabz_astrolabe_act",
    stageKind: "shakhrisabz_majolica_meridian_rings",
    priority: 10,
  },
  {
    re: /^(есауир.*кандил|есауир.*фенер|атлант.*кандил|essaouira.*qandil)/iu,
    actorKind: "hoist_essaouira_qandil_act",
    stageKind: "essaouira_atlantic_qandil_rays",
    priority: 11,
  },
  {
    re: /^(сафранболу.*софр|сафранболу.*джезв|сафранболу.*локум|джед.*мусхаф|safranbolu.*sofra)/iu,
    actorKind: "offer_safranbolu_sofra_act",
    stageKind: "safranbolu_saffron_steam_motes",
    priority: 10,
  },
  {
    re: /^(пловдив.*слънчев|джумая.*слънчев|пловдив.*часовник|plovdiv.*sundial)/iu,
    actorKind: "calibrate_plovdiv_sundial_act",
    stageKind: "plovdiv_dzhumaya_solar_rings",
    priority: 10,
  },
  {
    re: /^(малака.*кандил|малака.*тик|малайск.*кандил|malacca.*qandil)/iu,
    actorKind: "hoist_malacca_qandil_act",
    stageKind: "malacca_teak_jade_qandil_rays",
    priority: 11,
  },
  {
    re: /^(пловдив.*софр|пловдив.*баклав|рабат.*мусхаф|рабат.*чай|plovdiv.*sofra)/iu,
    actorKind: "offer_plovdiv_sofra_act",
    stageKind: "plovdiv_walnut_honey_steam_motes",
    priority: 10,
  },
  {
    re: /^(ардабил.*астролаб|ардабил.*кобалт|ардабил.*тюркоаз|ardabil.*astrolabe)/iu,
    actorKind: "calibrate_ardabil_astrolabe_act",
    stageKind: "ardabil_cobalt_meridian_rings",
    priority: 10,
  },
  {
    re: /^(ахмадабад.*кандил|ахмадабад.*джали|ахмадабад.*полилей|ahmadabad.*qandil)/iu,
    actorKind: "hoist_ahmadabad_qandil_act",
    stageKind: "ahmadabad_jali_qandil_sanctuary_rays",
    priority: 11,
  },
  {
    re: /^(охрид.*софр|охрид.*кахв|охрид.*локум|беджая.*мусхаф|ohrid.*sofra)/iu,
    actorKind: "offer_ohrid_sofra_act",
    stageKind: "ohrid_saffron_lokum_steam_motes",
    priority: 10,
  },
  {
    re: /^(разград.*слънчев|ибрахим.*слънчев|разград.*часовник|razgrad.*sundial)/iu,
    actorKind: "calibrate_razgrad_sundial_act",
    stageKind: "razgrad_ibrahim_solar_rings",
    priority: 10,
  },
  {
    re: /^(ачех.*кандил|ачех.*камфор|суматра.*кандил|aceh.*qandil)/iu,
    actorKind: "hoist_aceh_qandil_act",
    stageKind: "aceh_camphor_emerald_qandil_rays",
    priority: 11,
  },
  {
    re: /^(разград.*софр|разград.*халв|шефшауен.*мусхаф|шефшауен.*чай|razgrad.*sofra)/iu,
    actorKind: "offer_razgrad_sofra_act",
    stageKind: "razgrad_walnut_halva_steam_motes",
    priority: 10,
  },
  {
    re: /^(гяндж.*астролаб|гяндж.*тюркоаз|гяндж.*тухл|ganja.*astrolabe)/iu,
    actorKind: "calibrate_ganja_astrolabe_act",
    stageKind: "ganja_turquoise_meridian_rings",
    priority: 10,
  },
  {
    re: /^(кютахи.*кандил|кютахи.*керами|кютахи.*полилей|кютахи.*плоч|kutahya.*qandil)/iu,
    actorKind: "hoist_kutahya_qandil_act",
    stageKind: "kutahya_ceramic_qandil_rays",
    priority: 11,
  },
  {
    re: /^(шкодр.*софр|шкодр.*кахв|шкодр.*локум|бруне.*мусхаф|shkodra.*sofra)/iu,
    actorKind: "offer_shkodra_sofra_act",
    stageKind: "shkodra_walnut_kahwa_steam_motes",
    priority: 10,
  },
  {
    re: /^(наин.*астролаб|наин.*гипс|наин.*слънч|nain.*astrolabe)/iu,
    actorKind: "calibrate_nain_astrolabe_act",
    stageKind: "nain_stucco_meridian_rings",
    priority: 10,
  },
  {
    re: /^(джаунпур.*кандил|атала.*кандил|джаунпур.*фенер|jaunpur.*qandil)/iu,
    actorKind: "hoist_jaunpur_qandil_act",
    stageKind: "jaunpur_atala_qandil_rays",
    priority: 11,
  },
  {
    re: /^(битоля.*софр|битоля.*ибрик|исхак.*халв|кастамону.*мусхаф|bitola.*sofra)/iu,
    actorKind: "offer_bitola_sofra_act",
    stageKind: "bitola_sesame_steam_motes",
    priority: 10,
  },
  {
    re: /^(шумен.*слънчев|томбул.*слънчев|шумен.*часовник|shumen.*sundial)/iu,
    actorKind: "calibrate_shumen_sundial_act",
    stageKind: "shumen_tombul_solar_rings",
    priority: 10,
  },
  {
    re: /^(триполи.*кандил|мансури.*кандил|триполи.*фенер|tripoli.*qandil)/iu,
    actorKind: "hoist_tripoli_qandil_act",
    stageKind: "tripoli_mansouri_qandil_rays",
    priority: 11,
  },
  {
    re: /^(шумен.*софр|шумен.*баклав|уалата.*мусхаф|уалата.*чай|shumen.*sofra)/iu,
    actorKind: "offer_shumen_sofra_act",
    stageKind: "shumen_walnut_baklava_steam_motes",
    priority: 10,
  },
  {
    re: /^(хама.*астролаб|хама.*аблак|хама.*варов|hama.*astrolabe)/iu,
    actorKind: "calibrate_hama_astrolabe_act",
    stageKind: "hama_ablaq_meridian_rings",
    priority: 10,
  },
  {
    re: /^(сиан.*кандил|сиан.*селадон|сиан.*кедър|триполи.*плоч|xian.*qandil)/iu,
    actorKind: "hoist_xian_qandil_act",
    stageKind: "xian_celadon_qandil_rays",
    priority: 11,
  },
  {
    re: /^(видин.*софр|видин.*кахв|видин.*баклав|видин.*мусхаф|vidin.*sofra)/iu,
    actorKind: "offer_vidin_sofra_act",
    stageKind: "vidin_walnut_kahwa_steam_motes",
    priority: 10,
  },
  {
    re: /^(силистр.*слънчев|силистр.*часовник|дунав.*слънчев|silistra.*sundial)/iu,
    actorKind: "calibrate_silistra_sundial_act",
    stageKind: "silistra_danube_solar_rings",
    priority: 10,
  },
  {
    re: /^(махдия.*кандил|махдия.*фенер|махдия.*сапфир|mahdia.*qandil)/iu,
    actorKind: "hoist_mahdia_qandil_act",
    stageKind: "mahdia_sapphire_qandil_rays",
    priority: 11,
  },
  {
    re: /^(силистр.*софр|силистр.*халв|токат.*ибрик|токат.*плоч|семнан.*мусхаф|silistra.*sofra)/iu,
    actorKind: "offer_silistra_sofra_act",
    stageKind: "silistra_walnut_halva_steam_motes",
    priority: 10,
  },
  {
    re: /^(заварех.*астролаб|заварех.*гипс|заварех.*слънч|zavareh.*astrolabe)/iu,
    actorKind: "calibrate_zavareh_astrolabe_act",
    stageKind: "zavareh_stucco_meridian_rings",
    priority: 10,
  },
  {
    re: /^(манду.*кандил|малва.*кандил|манду.*фенер|mandu.*qandil)/iu,
    actorKind: "hoist_mandu_qandil_act",
    stageKind: "mandu_sandstone_qandil_rays",
    priority: 11,
  },
  {
    re: /^(тетов.*софр|тетов.*ибрик|тетов.*баклав|токат.*мусхаф|tetovo.*sofra)/iu,
    actorKind: "offer_tetovo_sofra_act",
    stageKind: "tetovo_floral_steam_motes",
    priority: 10,
  },
  {
    re: /^(русе.*слънчев|русе.*часовник|русенск.*слънчев|ruse.*sundial)/iu,
    actorKind: "calibrate_ruse_sundial_act",
    stageKind: "ruse_danube_solar_rings",
    priority: 10,
  },
  {
    re: /^(тарудант.*кандил|тарудант.*фенер|тарудант.*охр|taroudant.*qandil)/iu,
    actorKind: "hoist_taroudant_qandil_act",
    stageKind: "taroudant_ochre_qandil_rays",
    priority: 11,
  },
  {
    re: /^(русе.*софр|русе.*баклав|синоп.*ибрик|синоп.*плоч|термез.*мусхаф|термез.*хадис|ruse.*sofra)/iu,
    actorKind: "offer_ruse_sofra_act",
    stageKind: "ruse_hazelnut_baklava_steam_motes",
    priority: 10,
  },
  {
    re: /^(булгар.*астролаб|волжск.*астролаб|булгар.*варов|bulgar.*astrolabe)/iu,
    actorKind: "calibrate_bulgar_astrolabe_act",
    stageKind: "bulgar_limestone_meridian_rings",
    priority: 10,
  },
  {
    re: /^(гулбарг.*кандил|гулбарг.*фенер|гулбарг.*свод|gulbarga.*qandil)/iu,
    actorKind: "hoist_gulbarga_qandil_act",
    stageKind: "gulbarga_vault_qandil_rays",
    priority: 11,
  },
  {
    re: /^(самоков.*софр|самоков.*ибрик|самоков.*халв|бахчисарай.*мусхаф|samokov.*sofra)/iu,
    actorKind: "offer_samokov_sofra_act",
    stageKind: "samokov_floral_steam_motes",
    priority: 10,
  },
  {
    re: /^(кюстендил.*слънчев|кюстендил.*часовник|фатих.*слънчев|kyustendil.*sundial)/iu,
    actorKind: "calibrate_kyustendil_sundial_act",
    stageKind: "kyustendil_fatih_solar_rings",
    priority: 10,
  },
  {
    re: /^(тозьор.*кандил|тозьор.*фенер|тозьор.*оазис|tozeur.*qandil)/iu,
    actorKind: "hoist_tozeur_qandil_act",
    stageKind: "tozeur_ochre_qandil_rays",
    priority: 11,
  },
  {
    re: /^(кюстендил.*софр|кюстендил.*баклав|урфа.*ибрик|урфа.*плоч|ош.*мусхаф|ферган.*мусхаф|kyustendil.*sofra)/iu,
    actorKind: "offer_kyustendil_sofra_act",
    stageKind: "kyustendil_walnut_baklava_steam_motes",
    priority: 10,
  },
  {
    re: /^(константин.*астролаб|цирт.*астролаб|константин.*варов|constantine.*astrolabe)/iu,
    actorKind: "calibrate_constantine_astrolabe_act",
    stageKind: "constantine_limestone_meridian_rings",
    priority: 10,
  },
  {
    re: /^(хеброн.*кандил|хеброн.*фенер|хеброн.*кобалт|халил.*кандил|hebron.*qandil)/iu,
    actorKind: "hoist_hebron_qandil_act",
    stageKind: "hebron_cobalt_qandil_rays",
    priority: 11,
  },
  {
    re: /^(кърджал.*софр|кърджал.*ибрик|кърджал.*баклав|тозьор.*мусхаф|kardzhali.*sofra)/iu,
    actorKind: "offer_kardzhali_sofra_act",
    stageKind: "kardzhali_rhodope_steam_motes",
    priority: 10,
  },
  {
    re: /^(сарагос.*астролаб|алхафер.*астролаб|сарагос.*алабаст|zaragoza.*astrolabe)/iu,
    actorKind: "calibrate_zaragoza_astrolabe_act",
    stageKind: "zaragoza_alabaster_meridian_rings",
    priority: 10,
  },
  {
    re: /^(алани.*кандил|алани.*фенер|алани.*теракот|къзъл.*кандил|alanya.*qandil)/iu,
    actorKind: "hoist_alanya_qandil_act",
    stageKind: "alanya_terracotta_qandil_rays",
    priority: 11,
  },
  {
    re: /^(хасков.*софр|хасков.*ибрик|хасков.*халв|коканд.*мусхаф|haskovo.*sofra)/iu,
    actorKind: "offer_haskovo_sofra_act",
    stageKind: "haskovo_thracian_steam_motes",
    priority: 10,
  },
  {
    re: /^(баср.*астролаб|баср.*варов|шатт.*астролаб|basra.*astrolabe)/iu,
    actorKind: "calibrate_basra_astrolabe_act",
    stageKind: "basra_limestone_meridian_rings",
    priority: 10,
  },
  {
    re: /^(хайдарабад.*кандил|чарминар.*кандил|хайдарабад.*фенер|hyderabad.*qandil)/iu,
    actorKind: "hoist_hyderabad_qandil_act",
    stageKind: "hyderabad_charminar_qandil_rays",
    priority: 11,
  },
  {
    re: /^(сливен.*софр|сливен.*ибрик|сливен.*халв|сливен.*баклав|баср.*мусхаф|таиз.*плоч|sliven.*sofra)/iu,
    actorKind: "offer_sliven_sofra_act",
    stageKind: "sliven_balkan_steam_motes",
    priority: 10,
  },
  {
    re: /^(малаг.*астролаб|алкасаб.*астролаб|малаг.*щукатур|malaga.*astrolabe)/iu,
    actorKind: "calibrate_malaga_astrolabe_act",
    stageKind: "malaga_alcazaba_meridian_rings",
    priority: 10,
  },
  {
    re: /^(елбасан.*кандил|елбасан.*фенер|кралск.*кандил|elbasan.*qandil)/iu,
    actorKind: "hoist_elbasan_qandil_act",
    stageKind: "elbasan_walnut_qandil_rays",
    priority: 11,
  },
  {
    re: /^(стара.*загор.*софр|стара.*загор.*ибрик|стара.*загор.*халв|манис.*мусхаф|stara.*zagora.*sofra)/iu,
    actorKind: "offer_stara_zagora_sofra_act",
    stageKind: "stara_zagora_rose_steam_motes",
    priority: 10,
  },
  {
    re: /^(алула.*астролаб|ал-ула.*астролаб|алула.*пясъч|alula.*astrolabe)/iu,
    actorKind: "calibrate_alula_astrolabe_act",
    stageKind: "alula_sandstone_meridian_rings",
    priority: 10,
  },
  {
    re: /^(турпан.*кандил|турпан.*фенер|емин.*кандил|turpan.*qandil)/iu,
    actorKind: "hoist_turpan_qandil_act",
    stageKind: "turpan_emin_qandil_rays",
    priority: 11,
  },
  {
    re: /^(скопие.*софр|скопие.*ибрик|мустафа.*халв|занджан.*мусхаф|skopje.*sofra)/iu,
    actorKind: "offer_skopje_sofra_act",
    stageKind: "skopje_walnut_steam_motes",
    priority: 10,
  },
  {
    re: /^(кайруан.*минбар|тиков.*минбар|резб.*минбар)/iu,
    actorKind: "carve_qayrawan_minbar_act",
    stageKind: "qayrawan_minbar_cedar_light_motes",
    priority: 10,
  },
  {
    re: /^(дамаск.*самовар|кардамон.*роз.*чай|сребър.*самовар)/iu,
    actorKind: "pour_damascus_cardamom_act",
    stageKind: "damascus_cardamom_rose_steam_veil",
    priority: 10,
  },
  {
    re: /^(мрамор.*секстант|стенен.*секстант|обсерватор.*секстант)/iu,
    actorKind: "calibrate_samarkand_sextant_act",
    stageKind: "samarkand_sextant_meridian_beam",
    priority: 10,
  },
  {
    re: /^(кайруан.*екватор|екваториал.*пръстен|месингов.*екватор)/iu,
    actorKind: "sight_qayrawan_ring_act",
    stageKind: "qayrawan_equatorial_starlight_arcs",
    priority: 10,
  },
  {
    re: /^(кайруан.*кехлибар.*кандил|кайруан.*кандил.*макар|кехлибар.*нефрит.*кандил)/iu,
    actorKind: "hoist_qayrawan_qandil_act",
    stageKind: "qayrawan_amber_qandil_beams",
    priority: 10,
  },
  {
    re: /^(дамаск.*маамул|шамфъстък.*маамул|седеф.*софр.*маамул)/iu,
    actorKind: "offer_damascus_maamoul_act",
    stageKind: "damascus_maamoul_hospitality_motes",
    priority: 10,
  },
  {
    re: /^(коня.*звезд|селджук.*арк|тюркоаз.*звезд)/iu,
    actorKind: "carve_konya_star_act",
    stageKind: "konya_turquoise_star_caustic_motes",
    priority: 10,
  },
  {
    re: /^(багдад.*ибрик|шафран.*нар|шафранов.*шербет)/iu,
    actorKind: "pour_baghdad_saffron_act",
    stageKind: "baghdad_saffron_steam_veil",
    priority: 10,
  },
  {
    re: /^(армилярн.*сфер|байт.*хикма|медин.*кандил)/iu,
    actorKind: "align_baghdad_armillary_act",
    stageKind: "medina_qandil_golden_shafts",
    priority: 10,
  },
  {
    re: /^(нишапур.*торкветум|небесен.*торкветум)/iu,
    actorKind: "calibrate_nishapur_torquetum_act",
    stageKind: "nishapur_torquetum_meridian_arcs",
    priority: 10,
  },
  {
    re: /^(изник.*кандил|кобалт.*изник|истанбул.*кандил)/iu,
    actorKind: "hoist_iznik_qandil_act",
    stageKind: "iznik_qandil_turquoise_caustics",
    priority: 10,
  },
  {
    re: /^(смокин.*маамул|дамаск.*смокин|седеф.*софра)/iu,
    actorKind: "offer_damascus_maamoul_act",
    stageKind: "damascus_maamoul_saffron_motes",
    priority: 10,
  },
  {
    re: /^(небе|облац|звезд|вселен|горе|възвиш)/iu,
    actorKind: "gaze_sky",
    stageKind: "celestial_crescent_halo",
    priority: 7,
  },
  {
    re: /^(тръгн|върв|крач|път|пътека|следва|приближ)/iu,
    actorKind: "walk_toward",
    priority: 7,
  },
];

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function matchActingRule(wordLower: string): VerbActingRule | null {
  let best: VerbActingRule | null = null;
  for (const r of ACTING_RULES) {
    if (r.re.test(wordLower)) {
      if (!best || r.priority > best.priority) {
        best = r;
      }
    }
  }
  return best;
}

function computeTargetsForBeat(
  kind: ActorBeatKind,
  actorX: number,
  actorDepth: number,
  facing: 1 | -1,
): {
  ikHandTarget?: { x: number; y: number; hand: "right" | "left" | "both" };
  gazeTarget?: { x: number; y: number };
} {
  const approxGroundY = 1136 - actorDepth * 78;
  const shoulderY = approxGroundY - 158;

  switch (kind) {
    case "gaze_sky":
      return {
        gazeTarget: { x: actorX + facing * 90, y: 640 },
      };
    case "gaze_earth":
      return {
        gazeTarget: { x: actorX + facing * 85, y: approxGroundY + 12 },
      };
    case "raise_dua":
      return {
        gazeTarget: { x: actorX + facing * 60, y: 660 },
        ikHandTarget: {
          x: actorX + facing * 52,
          y: shoulderY - 38,
          hand: "both",
        },
      };
    case "ik_catch_leaf":
      return {
        gazeTarget: { x: actorX + facing * 95, y: shoulderY - 25 },
        ikHandTarget: {
          x: actorX + facing * 88,
          y: shoulderY + 6,
          hand: "right",
        },
      };
    case "ik_reach_prop":
      return {
        gazeTarget: { x: actorX + facing * 135, y: shoulderY - 8 },
        ikHandTarget: {
          x: actorX + facing * 118,
          y: shoulderY + 4,
          hand: "right",
        },
      };
    case "ik_hand_give":
      return {
        gazeTarget: { x: actorX + facing * 140, y: shoulderY },
        ikHandTarget: {
          x: actorX + facing * 112,
          y: shoulderY + 14,
          hand: "right",
        },
      };
    case "open_mushaf":
      return {
        gazeTarget: { x: actorX + facing * 65, y: approxGroundY - 72 },
        ikHandTarget: {
          x: actorX + facing * 62,
          y: approxGroundY - 82,
          hand: "both",
        },
      };
    case "touch_heart_sakina":
      return {
        gazeTarget: { x: actorX + facing * 50, y: shoulderY - 10 },
        ikHandTarget: {
          x: actorX + facing * 10,
          y: shoulderY + 18,
          hand: "both",
        },
      };
    case "brace_shield":
      return {
        gazeTarget: { x: actorX + facing * 150, y: shoulderY - 12 },
        ikHandTarget: {
          x: actorX + facing * 74,
          y: shoulderY - 4,
          hand: "right",
        },
      };
    case "pour_water_wudu":
      return {
        gazeTarget: { x: actorX + facing * 76, y: approxGroundY - 60 },
        ikHandTarget: {
          x: actorX + facing * 74,
          y: shoulderY + 34,
          hand: "both",
        },
      };
    case "plant_seed_kneel":
      return {
        gazeTarget: { x: actorX + facing * 68, y: approxGroundY - 14 },
        ikHandTarget: {
          x: actorX + facing * 66,
          y: approxGroundY - 36,
          hand: "both",
        },
      };
    case "offer_lantern_light":
      return {
        gazeTarget: { x: actorX + facing * 125, y: shoulderY - 42 },
        ikHandTarget: {
          x: actorX + facing * 88,
          y: shoulderY - 34,
          hand: "right",
        },
      };
    case "kindle_warmth":
      return {
        gazeTarget: { x: actorX + facing * 92, y: approxGroundY - 56 },
        ikHandTarget: {
          x: actorX + facing * 78,
          y: shoulderY + 26,
          hand: "both",
        },
      };
    case "clear_waymarker":
      return {
        gazeTarget: { x: actorX + facing * 86, y: approxGroundY - 34 },
        ikHandTarget: {
          x: actorX + facing * 80,
          y: approxGroundY - 44,
          hand: "right",
        },
      };
    case "pour_oil_lamp":
      return {
        gazeTarget: { x: actorX + facing * 96, y: shoulderY - 18 },
        ikHandTarget: {
          x: actorX + facing * 84,
          y: shoulderY - 12,
          hand: "right",
        },
      };
    case "pour_rosewater_flagon_act":
    case "pour_pomegranate_syrup_act":
    case "present_saffron_dates_act":
    case "serve_pistachio_halwa_act":
    case "pour_clove_orange_tea_act":
    case "pour_fez_mint_tea_act":
    case "offer_almond_briouat_act":
    case "offer_maqrud_sofra_act":
    case "offer_samarkand_sofra_act":
    case "offer_damascus_sofra_act":
    case "offer_damascus_maamoul_act":
    case "pour_healing_honey":
    case "serve_sunnah_dates":
    case "pour_rosewater_mercy_act":
    case "pour_isfahan_quince_tea_act":
    case "pour_damascus_cardamom_act":
    case "pour_baghdad_saffron_act":
    case "pour_mint_tea_act":
    case "pour_blossom_carafe_act":
    case "offer_barley_broth_act":
    case "pour_chamomile_ewer_act":
    case "pour_spearmint_tea_act":
    case "pour_cardamom_elixir_act":
    case "fill_copper_ibriq_act":
    case "pour_hibiscus_carafe_act":
    case "draw_oasis_well_act":
    case "sweep_sahn_rain_act":
    case "tend_olive_bough_act":
    case "nurture_myrtle_act":
    case "pour_charity_stream":
    case "scatter_sadaqah_grain":
    case "pour_rosewater_guest_act":
    case "water_jasmine_act":
    case "present_parcel_act":
    case "pour_zamzam_cup_act":
    case "ladle_charity_broth_act":
    case "pour_oil_cruet_act":
    case "offer_dates_tray_act":
    case "offer_charity_bowl_act":
    case "pour_ibrik_act":
    case "pour_zamzam_act":
    case "share_bread_basket_act":
    case "measure_grain_sa_act":
    case "water_sapling_act":
    case "water_citrus_act":
    case "draw_sabil_cup_act":
    case "pour_cardamom_qahwa_act":
    case "nurture_cypress_act":
    case "offer_tlemcen_sofra_act":
    case "offer_nizwa_halwa_sofra_act":
    case "align_merv_armillary_act":
    case "hoist_tabriz_qandil_act":
    case "offer_muscat_kahwa_sofra_act":
    case "offer_chinguetti_sofra_act":
    case "offer_harar_sofra_act":
    case "offer_tarim_sofra_act":
    case "offer_zabid_sofra_act":
    case "offer_lamu_sofra_act":
    case "offer_kilwa_sofra_act":
    case "offer_mostar_sofra_act":
    case "offer_kano_sofra_act":
    case "offer_shibam_sofra_act":
    case "offer_sohar_sofra_act":
    case "offer_prizren_sofra_act":
    case "offer_srinagar_sofra_act":
    case "offer_berat_sofra_act":
    case "offer_travnik_sofra_act":
    case "offer_kazan_sofra_act":
    case "offer_baku_sofra_act":
    case "offer_gaziantep_sofra_act":
    case "offer_safranbolu_sofra_act":
    case "offer_plovdiv_sofra_act":
    case "offer_ohrid_sofra_act":
    case "offer_skopje_sofra_act":
    case "offer_razgrad_sofra_act":
    case "offer_shkodra_sofra_act":
    case "offer_bitola_sofra_act":
    case "offer_shumen_sofra_act":
    case "offer_vidin_sofra_act":
    case "offer_silistra_sofra_act":
    case "offer_tetovo_sofra_act":
    case "offer_ruse_sofra_act":
    case "offer_samokov_sofra_act":
    case "offer_kyustendil_sofra_act":
    case "offer_kardzhali_sofra_act":
    case "offer_haskovo_sofra_act":
    case "offer_sliven_sofra_act":
    case "offer_stara_zagora_sofra_act":
      return {
        gazeTarget: { x: actorX + facing * 124, y: shoulderY + 12 },
        ikHandTarget: {
          x: actorX + facing * 102,
          y: shoulderY + 14,
          hand: "both",
        },
      };
    case "calibrate_brass_orrery_act":
    case "align_astrolabe_act":
    case "align_armillary_act":
    case "align_qibla_armillary_act":
    case "calibrate_cordoba_sundial_act":
    case "align_sundial_act":
    case "carve_cordoba_alabaster_act":
    case "adjust_baghdad_astrolabe_act":
    case "polish_bukhara_finial_act":
    case "inscribe_thuluth_panel_act":
    case "engrave_fez_octagram_act":
    case "sight_qayrawan_meridian_act":
    case "tune_fez_astrolabe_act":
    case "align_granada_quadrant_act":
    case "tune_granada_globe_act":
    case "sight_samarkand_sextant_act":
    case "align_damascus_sundial_act":
    case "align_maragheh_quadrant_act":
    case "hoist_alquds_qandil_act":
    case "offer_alquds_sofra_act":
    case "calibrate_toledo_astrolabe_act":
    case "hoist_tlemcen_qandil_act":
    case "offer_sanaa_sidr_sofra_act":
    case "calibrate_palermo_astrolabe_act":
    case "calibrate_fustat_astrolabe_act":
    case "calibrate_merv_armillary_act":
    case "calibrate_merv_balance_act":
    case "calibrate_mardin_clock_act":
    case "calibrate_khiva_sundial_act":
    case "calibrate_rayy_sextant_act":
    case "calibrate_sivas_sundial_act":
    case "calibrate_samarra_azimuth_act":
    case "calibrate_qazvin_meridian_act":
    case "calibrate_balkh_astrolabe_act":
    case "calibrate_divrigi_sundial_act":
    case "calibrate_ghazni_astrolabe_act":
    case "calibrate_erzurum_quadrant_act":
    case "calibrate_bidar_astrolabe_act":
    case "calibrate_diyarbakir_sundial_act":
    case "calibrate_kayseri_astrolabe_act":
    case "calibrate_turkistan_astrolabe_act":
    case "calibrate_baku_astrolabe_act":
    case "calibrate_nakhchivan_astrolabe_act":
    case "calibrate_shakhrisabz_astrolabe_act":
    case "calibrate_plovdiv_sundial_act":
    case "calibrate_ardabil_astrolabe_act":
    case "calibrate_alula_astrolabe_act":
    case "calibrate_razgrad_sundial_act":
    case "calibrate_ganja_astrolabe_act":
    case "calibrate_nain_astrolabe_act":
    case "calibrate_shumen_sundial_act":
    case "calibrate_hama_astrolabe_act":
    case "calibrate_silistra_sundial_act":
    case "calibrate_zavareh_astrolabe_act":
    case "calibrate_ruse_sundial_act":
    case "calibrate_kyustendil_sundial_act":
    case "calibrate_bulgar_astrolabe_act":
    case "calibrate_constantine_astrolabe_act":
    case "calibrate_zaragoza_astrolabe_act":
    case "calibrate_basra_astrolabe_act":
    case "calibrate_malaga_astrolabe_act":
    case "hoist_edirne_qandil_act":
    case "offer_edirne_sofra_act":
    case "sight_qayrawan_ring_act":
    case "align_qibla_dial":
    case "place_mushaf_rahle":
    case "kindle_oud_mabkhara_act":
    case "inscribe_kufic_wisdom_act":
    case "inlay_alhambra_muqarnas_act":
    case "carve_qayrawan_minbar_act":
    case "calibrate_samarkand_sextant_act":
    case "calibrate_nishapur_torquetum_act":
    case "hoist_iznik_qandil_act":
    case "carve_konya_star_act":
    case "align_baghdad_armillary_act":
    case "weave_amber_tasbih_act":
    case "gild_lapis_tile_act":
    case "inlay_pearl_rahle_act":
    case "calibrate_mizan_scale_act":
    case "unroll_waqf_scroll_act":
    case "inscribe_thuluth_act":
    case "polish_sundial_act":
    case "open_qibla_box_act":
    case "gild_scriptorium_act":
    case "gild_kufic_folio_act":
    case "carve_cedar_mihrab_act":
    case "turn_sand_clepsydra_act":
    case "illuminate_shamsa_act":
    case "engrave_astrolabe_act":
    case "weigh_mizan_justice_act":
    case "stack_scholar_codices_act":
    case "polish_qandil_act":
    case "draft_geometry_act":
    case "carve_cedar_act":
    case "align_qibla_compass_act":
    case "carve_minbar_cedar_act":
    case "calibrate_water_clock_act":
    case "carve_cedar_star_act":
    case "carve_lattice_act":
    case "unfurl_kufic_scroll_act":
    case "polish_candelabra_act":
    case "carve_cedar_arch_act":
    case "sculpt_muqarnas_act":
    case "carve_rosette_act":
    case "sight_astrolabe_act":
    case "inlay_zellige_tile_act":
    case "plumb_arch_mason_act":
    case "carve_sandstone_rosette_act":
    case "trim_qandil_act":
    case "inscribe_kufic_act":
      return {
        gazeTarget: { x: actorX + facing * 128, y: shoulderY - 12 },
        ikHandTarget: {
          x: actorX + facing * 108,
          y: shoulderY - 8,
          hand: "right",
        },
      };
    case "kindle_sapphire_qandil_act":
    case "suspend_mishkat_act":
    case "kindle_jade_mishkat_act":
    case "hoist_qayrawan_lamp_act":
    case "raise_emerald_fanous_act":
    case "hoist_cordoba_qandil_act":
    case "hoist_amber_qandil_act":
    case "hoist_qarawiyyin_fanous_act":
    case "hoist_alhambra_cobalt_qandil_act":
    case "hoist_sultan_hassan_qandil_act":
    case "hoist_cordoba_chandelier_act":
    case "hoist_qayrawan_qandil_act":
    case "hoist_tlemcen_amber_qandil_act":
    case "hoist_marrakech_qandil_act":
    case "hoist_yazd_qandil_act":
    case "hoist_multan_qandil_act":
    case "hoist_seville_qandil_act":
    case "hoist_zanzibar_qandil_act":
    case "hoist_sivas_qandil_act":
    case "hoist_kilwa_qandil_act":
    case "hoist_tunis_qandil_act":
    case "hoist_meknes_qandil_act":
    case "hoist_nablus_qandil_act":
    case "hoist_tetouan_qandil_act":
    case "hoist_sfax_qandil_act":
    case "hoist_sheki_qandil_act":
    case "hoist_thatta_qandil_act":
    case "hoist_bijapur_qandil_act":
    case "hoist_golconda_qandil_act":
    case "hoist_mombasa_qandil_act":
    case "hoist_taza_qandil_act":
    case "hoist_essaouira_qandil_act":
    case "hoist_malacca_qandil_act":
    case "hoist_ahmadabad_qandil_act":
    case "hoist_turpan_qandil_act":
    case "hoist_aceh_qandil_act":
    case "hoist_kutahya_qandil_act":
    case "hoist_jaunpur_qandil_act":
    case "hoist_tripoli_qandil_act":
    case "hoist_xian_qandil_act":
    case "hoist_mahdia_qandil_act":
    case "hoist_mandu_qandil_act":
    case "hoist_taroudant_qandil_act":
    case "hoist_tozeur_qandil_act":
    case "hoist_gulbarga_qandil_act":
    case "hoist_hebron_qandil_act":
    case "hoist_alanya_qandil_act":
    case "hoist_hyderabad_qandil_act":
    case "hoist_elbasan_qandil_act":
    case "pass_lantern_brother":
    case "kindle_mabkhara_act":
    case "kindle_fanous_act":
    case "hang_turquoise_qandil_act":
    case "kindle_turquoise_fanous_act":
    case "hang_arch_qandil":
    case "hoist_beacon_staff_act":
    case "kindle_beacon_act":
    case "hang_qandil_act":
    case "kindle_candelabra_act":
    case "lower_chandelier_act":
    case "kindle_brazier_act":
    case "kindle_ceramic_lamp_act":
    case "hoist_lantern_winch_act":
      return {
        gazeTarget: { x: actorX + facing * 116, y: shoulderY - 42 },
        ikHandTarget: {
          x: actorX + facing * 98,
          y: shoulderY - 38,
          hand: "right",
        },
      };
    case "fold_sajjadah_shukr_act":
    case "unroll_saff_runner_act":
    case "scoop_fountain_water_act":
    case "draw_well_water":
    case "spread_saff_weave_act":
    case "hoist_cistern_bucket_act":
    case "float_basin_lantern_act":
    case "tend_fountain_act":
    case "drive_tawakkul_peg":
    case "clear_road_obstacle":
    case "set_keystone_pillar":
    case "bow_ruku":
    case "prostrate_sujood":
      return {
        gazeTarget: { x: actorX + facing * 104, y: approxGroundY - 68 },
        ikHandTarget: {
          x: actorX + facing * 88,
          y: approxGroundY - 76,
          hand: "both",
        },
      };
    case "walk_toward":
    case "stop_ponder":
    case "shatter_chains":
    case "carry_heavy_burden":
      return {
        gazeTarget: { x: actorX + facing * 118, y: shoulderY - 4 },
        ikHandTarget: { x: actorX + facing * 74, y: shoulderY + 18, hand: "both" },
      };
    default:
      return {
        gazeTarget: { x: actorX + facing * 110, y: shoulderY - 6 },
      };
  }
}

/**
 * Builds complete word-locked acting & stage event cue sheets across ALL scenes of a video
 * with smooth spatial continuity (`prevExit -> nextEntry`) when consecutive scenes share a world!
 */
export function buildVideoActingCueSheets(params: {
  scenes: Array<{
    index: number;
    startSec: number;
    endSec: number;
    durationSec: number;
    spokenText: string;
    worldKey?: string;
    symbolicOnly?: boolean;
    preferredStartX?: number;
    preferredEndX?: number;
    preferredStartDepth?: number;
    preferredEndDepth?: number;
  }>;
  wordTimings?: RawWordTiming[];
  totalDurationSec?: number;
}): Map<number, SceneActingCueSheet> {
  const totalDur =
    params.totalDurationSec ||
    params.scenes.reduce((m, s) => Math.max(m, s.endSec), 10);
  const fullScript = params.scenes.map((s) => s.spokenText || "").join(" ");
  const enrichedWords = buildEnrichedWordSyncTimeline(
    params.wordTimings,
    fullScript,
    totalDur,
  );

  const result = new Map<number, SceneActingCueSheet>();
  let prevWorldKey: string | undefined;
  let prevExitX = 360;
  let prevExitDepth = 0.26;
  let prevHadActor = false;

  for (let sIdx = 0; sIdx < params.scenes.length; sIdx++) {
    const sc = params.scenes[sIdx];
    const dur = Math.max(1.2, sc.durationSec || sc.endSec - sc.startSec || 4);
    const symbolicOnly = Boolean(sc.symbolicOnly);
    const sameWorldAsPrev =
      !symbolicOnly &&
      prevHadActor &&
      Boolean(sc.worldKey && prevWorldKey && sc.worldKey === prevWorldKey);

    const entryX = sameWorldAsPrev
      ? prevExitX
      : clamp(sc.preferredStartX ?? (sIdx % 2 === 0 ? 340 : 640), 220, 800);
    const exitX = clamp(
      sc.preferredEndX ??
        (sameWorldAsPrev
          ? entryX < 520
            ? entryX + 130
            : entryX - 130
          : entryX < 520
            ? Math.min(700, entryX + 145)
            : Math.max(330, entryX - 145)),
      220,
      800,
    );
    const entryDepth = sameWorldAsPrev
      ? prevExitDepth
      : clamp(sc.preferredStartDepth ?? 0.24, 0.1, 0.68);
    const exitDepth = clamp(
      sc.preferredEndDepth ?? (entryDepth < 0.35 ? entryDepth + 0.14 : entryDepth - 0.12),
      0.1,
      0.68,
    );
    const facing: 1 | -1 = exitX >= entryX - 15 ? 1 : -1;

    const sceneWords: EnrichedWordSyncEntry[] = enrichedWords.filter(
      (w) => w.end > sc.startSec + 0.02 && w.start < sc.endSec - 0.02,
    );

    const matchedCandidates: Array<{
      word: EnrichedWordSyncEntry;
      rule: VerbActingRule;
    }> = [];
    for (let wi = 0; wi < sceneWords.length; wi++) {
      const w = sceneWords[wi];
      // Pass 42: Check 3-word, 2-word, and 1-word phrase windows starting at wi so multi-word Bulgarian/Arabic acting rules trigger reliably
      // without being shadowed by earlier single-word prefix rules!
      const singleRule = matchActingRule(w.cleanLower);
      const bigramText = wi + 1 < sceneWords.length ? `${w.cleanLower} ${sceneWords[wi + 1].cleanLower}` : "";
      const trigramText = wi + 2 < sceneWords.length ? `${bigramText} ${sceneWords[wi + 2].cleanLower}` : "";
      const matchPhraseOnly = (phrase: string, firstWord: string): VerbActingRule | null => {
        if (!phrase) return null;
        let best: VerbActingRule | null = null;
        for (const r of ACTING_RULES) {
          if (r.re.test(phrase) && !r.re.test(firstWord)) {
            if (!best || r.priority > best.priority) {
              best = r;
            }
          }
        }
        return best;
      };
      const bigramRule = matchPhraseOnly(bigramText, w.cleanLower);
      const trigramRule = matchPhraseOnly(trigramText, bigramText || w.cleanLower);

      let rule: VerbActingRule | null = singleRule;
      let consumedWords = 1;
      if (bigramRule && (!rule || bigramRule.priority >= rule.priority)) {
        rule = bigramRule;
        consumedWords = 2;
      }
      if (trigramRule && (!rule || trigramRule.priority >= rule.priority)) {
        rule = trigramRule;
        consumedWords = 3;
      }

      if (rule) {
        // Deduplicate back-to-back identical beat kinds within 0.62s for higher choreography density
        const prev = matchedCandidates[matchedCandidates.length - 1];
        if (
          prev &&
          prev.rule.actorKind === rule.actorKind &&
          w.start - prev.word.start < 0.62
        ) {
          continue;
        }
        matchedCandidates.push({ word: w, rule });
        if (consumedWords > 1) {
          wi += consumedWords - 1;
        }
      }
    }

    // Select up to 6 most meaningful spaced beats inside this sentence for richer word-locked acting
    const chosen = matchedCandidates.slice(0, 6);
    const actorBeats: WordActingBeat[] = [];
    const stageEvents: WordStageEvent[] = [];

    if (chosen.length === 0) {
      // Always provide at least 2 natural acting beats (entrance + contemplative gesture)
      const midSec = Number((sc.startSec + dur * 0.46).toFixed(3));
      const midX = Math.round((entryX + exitX) * 0.5);
      const midDepth = Number(((entryDepth + exitDepth) * 0.5).toFixed(2));
      actorBeats.push({
        beatIndex: 0,
        kind: Math.abs(exitX - entryX) > 45 ? "walk_toward" : "stop_ponder",
        triggerWord: sceneWords[0]?.word || "",
        startSec: sc.startSec,
        endSec: midSec,
        targetX: midX,
        targetDepth: midDepth,
        ...computeTargetsForBeat("walk_toward", midX, midDepth, facing),
      });
      actorBeats.push({
        beatIndex: 1,
        kind: "touch_heart_sakina",
        triggerWord: sceneWords[Math.floor(sceneWords.length / 2)]?.word || "",
        startSec: midSec,
        endSec: sc.endSec,
        targetX: exitX,
        targetDepth: exitDepth,
        ...computeTargetsForBeat("touch_heart_sakina", exitX, exitDepth, facing),
      });
    } else {
      for (let b = 0; b < chosen.length; b++) {
        const cur = chosen[b];
        const bStart = b === 0 ? sc.startSec : cur.word.start;
        const bEnd = b < chosen.length - 1 ? chosen[b + 1].word.start : sc.endSec;
        const frac = chosen.length > 1 ? b / (chosen.length - 1) : 0.65;
        const bx = Math.round(entryX + (exitX - entryX) * frac);
        const bd = Number((entryDepth + (exitDepth - entryDepth) * frac).toFixed(2));

        if (!symbolicOnly) {
          actorBeats.push({
            beatIndex: b,
            kind: cur.rule.actorKind,
            triggerWord: cur.word.word,
            startSec: Number(bStart.toFixed(3)),
            endSec: Number(Math.max(bStart + 0.35, bEnd).toFixed(3)),
            targetX: bx,
            targetDepth: bd,
            ...computeTargetsForBeat(cur.rule.actorKind, bx, bd, facing),
          });
        }

        if (cur.rule.stageKind) {
          const targetGroundY = 1136 - bd * 78;
          const handOrCenterX = symbolicOnly ? 520 : bx + facing * 86;
          const handOrCenterY = symbolicOnly ? 960 : targetGroundY - 148;
          stageEvents.push({
            eventIndex: stageEvents.length,
            kind: cur.rule.stageKind,
            triggerWord: cur.word.word,
            startSec: Number(cur.word.start.toFixed(3)),
            peakSec: Number(Math.min(sc.endSec - 0.1, cur.word.start + 0.55).toFixed(3)),
            endSec: Number(sc.endSec.toFixed(3)),
            originX:
              cur.rule.stageKind === "leaf_detach_and_fall"
                ? clamp(handOrCenterX - facing * 90, 220, 820)
                : 520,
            originY: cur.rule.stageKind === "leaf_detach_and_fall" ? 635 : 590,
            targetX: handOrCenterX,
            targetY: handOrCenterY,
            intensity01: clamp(cur.word.emphasisWeight || 0.85, 0.55, 1.0),
          });
        }
      }
    }

    // Guarantee at least 1 reactive stage atmosphere event per scene so the background ALWAYS acts!
    if (stageEvents.length === 0) {
      const hasNegative = sceneWords.some((w) => w.category === "negative_trial");
      const fallbackWord =
        sceneWords.find((w) => w.emphasisWeight >= 0.8) ||
        sceneWords[Math.floor(sceneWords.length * 0.45)];
      const trigSec = fallbackWord ? fallbackWord.start : sc.startSec + dur * 0.42;
      stageEvents.push({
        eventIndex: 0,
        kind: hasNegative ? "storm_darkness_surge" : "clouds_part_godray",
        triggerWord: fallbackWord?.word || "",
        startSec: Number(trigSec.toFixed(3)),
        peakSec: Number(Math.min(sc.endSec - 0.1, trigSec + 0.6).toFixed(3)),
        endSec: Number(sc.endSec.toFixed(3)),
        originX: 520,
        originY: 590,
        targetX: symbolicOnly ? 520 : exitX,
        targetY: symbolicOnly ? 980 : 985,
        intensity01: 0.78,
      });
    }

    const primarySec =
      stageEvents[0]?.startSec ??
      actorBeats[Math.min(1, actorBeats.length - 1)]?.startSec ??
      sc.startSec + dur * 0.5;
    const wordActionPeak01 = Number(
      clamp((primarySec - sc.startSec) / dur, 0.18, 0.88).toFixed(3),
    );

    result.set(sc.index, {
      sceneIndex: sc.index,
      startSec: sc.startSec,
      endSec: sc.endSec,
      durationSec: dur,
      symbolicOnly,
      entryX,
      exitX,
      entryDepth,
      exitDepth,
      facing,
      wordActionPeak01,
      actorBeats,
      stageEvents,
    });

    prevWorldKey = sc.worldKey;
    prevExitX = exitX;
    prevExitDepth = exitDepth;
    prevHadActor = !symbolicOnly;
  }

  return result;
}

/**
 * Formats a scene's `SceneActingCueSheet` as a concise directive string for AI Agent #1 & AI Agent #2!
 */
export function formatActingCueSheetForPrompt(cueSheet?: SceneActingCueSheet): string {
  if (!cueSheet) return "";
  const actorPart = cueSheet.symbolicOnly
    ? "ACTOR: SYMBOLIC_ONLY (0 humans — the 3D/2D environment & props perform the entire scene!)"
    : `ACTOR BLOCKING: continuous path (${cueSheet.entryX}, depth=${cueSheet.entryDepth}) -> (${cueSheet.exitX}, depth=${cueSheet.exitDepth}), Beats: ` +
      cueSheet.actorBeats
        .map(
          (b) =>
            `[${(b.startSec - cueSheet.startSec).toFixed(2)}s "${b.triggerWord}" -> ${b.kind}${b.ikHandTarget ? ` IK(${b.ikHandTarget.x},${b.ikHandTarget.y})` : ""}]`,
        )
        .join(" ➔ ");
  const stagePart =
    "STAGE ENVIRONMENT EVENTS: " +
    cueSheet.stageEvents
      .map(
        (e) =>
          `[${(e.startSec - cueSheet.startSec).toFixed(2)}s "${e.triggerWord}" -> ${e.kind} target=(${e.targetX},${e.targetY})]`,
      )
      .join(", ");
  return `${actorPart} | ${stagePart}`;
}
