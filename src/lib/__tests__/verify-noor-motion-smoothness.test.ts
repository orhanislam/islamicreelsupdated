import assert from "assert";
import {
  computeChoreographySkeletons,
  type ActorChoreographyId,
  type ComputedActorInstance,
} from "../sabr-stories-character-rig";
import type { ComputedSkeleton } from "../real-action-animator";
import { buildTikTokCinemaPlanDeterministic } from "../tiktok-islamic-cinema-director";
import { getBattlePhysicsSample } from "../tiktok-25d-parallax-renderer";

const ALL_CHOREOGRAPHIES: ActorChoreographyId[] = [
  "kneel_dua_to_sujood",
  "stand_gaze_spotlight",
  "stand_dua",
  "spiral_purification_stand",
  "two_brothers_salam_handshake",
  "two_estranged_across_barrier",
  "two_advising_nasiha",
  "stack_golden_deeds",
  "walk_across",
  "walk_hunched_boulder_to_free",
  "walk_in_rain_safar_dua",
  "bridge_across_chasm",
  "wake_from_bed_to_salah",
  "turn_from_phone_to_quran",
  "sit_read_turning_pages",
  "brace_shield_against_arrows",
  "strain_and_snap_chains",
  "catch_falling_leaves",
  "place_deed_on_mizan",
  "carry_lantern_walk",
  "sit_by_hearth",
  "turn_at_crossroads",
  "offer_sadaqah_generosity",
  "knock_mercy_door_open",
  "calm_anger_sit_sakina",
  "ascend_steps_to_light",
  "open_lattice_to_dawn",
  "pour_hospitality_ewer",
  "walk_and_unlock_arch",
  "plant_olive_nurture",
  "unroll_mushaf_sanctuary",
  "two_brothers_lift_burden",
  "step_onto_prayer_mat_qiyam",
  "make_wudu_ablution",
  "plant_olive_sapling_grow",
  "guide_brother_with_lantern",
  "step_through_sanctuary_gate",
  "light_mihrab_hanging_lamp",
  "offer_dates_and_water",
  "shield_sapling_from_storm",
  "two_brothers_share_mushaf",
  "shelter_sapling_in_gale",
  "ignite_courtyard_brazier",
  "guard_amanah_chest",
  "clear_path_waymarker",
  "lift_and_set_keystone",
  "pour_charity_water_trough",
  "open_scholar_chest_light",
  "clear_harm_from_road",
  "place_mushaf_on_rahle_reverence",
  "draw_water_from_courtyard_well",
  "two_brothers_exchange_lantern",
  "sweep_masjid_courtyard_dawn",
  "draw_well_pulley_barakah",
  "hang_sanctuary_qandil",
  "measure_sadaqah_grain",
  "guard_lantern_in_gale",
  "fold_sajjadah_shukr",
  "light_tiered_courtyard_lanterns",
  "unseal_covenant_parchment",
  "rinse_fountain_serenity",
  "pour_healing_honey_vessel",
  "plant_staff_against_gale",
  "serve_dates_brass_platter",
  "align_qibla_stone_dial",
  "pour_rosewater_hospitality_ewer",
  "unroll_masjid_saff_carpet",
  "two_brothers_share_bread_dates",
  "raise_lantern_over_stone_bridge",
  "pour_hospitality_rosewater",
  "engrave_astrolabe_meridian",
  "hoist_sanctuary_beacon_staff",
  "hang_misbaha_wall_niche",
  "align_celestial_astrolabe",
  "tend_courtyard_jasmine_ewer",
  "balance_just_mizan_scales",
  "plant_sadaqah_olive_sapling",
  "unroll_mosque_saff_runner",
  "hoist_cistern_water_bucket",
  "arrange_scholar_codices_desk",
  "two_brothers_share_warm_bread",
  "polish_mihrab_brass_qandil",
  "lift_sadaqah_grain_sacks",
  "lower_water_basin_lantern",
  "draft_arch_geometry_dividers",
  "carve_cedar_mihrab_lattice",
  "pour_saffron_hospitality_tea",
  "tend_marble_shadirvan_water",
  "present_orphan_sadaqah_parcel",
  "unfurl_sanctuary_geometric_banner",
  "pour_zamzam_copper_ewer_cup",
  "align_marble_qibla_compass",
  "two_brothers_pass_zamzam_cup",
  "serve_imaret_charity_bowl",
  "calibrate_clepsydra_timepiece",
  "carve_geometric_cedar_rosette",
  "prepare_iftar_lantern_table",
  "carve_cedar_lattice_arch",
  "fill_sanctuary_oil_cruet",
  "hang_sabil_water_skin",
  "unroll_kufic_manuscript_desk",
  "polish_mihrab_candelabra",
  "offer_iftar_dates_hospitality",
  "align_qibla_stone_sundial",
  "pour_amphora_garden_channel",
  "share_barley_bowl_hospitality",
  "kindle_courtyard_beacon_torch",
  "carve_cedar_arch_star",
  "pour_well_water_garden",
  "share_lentil_bowl_hospitality",
  "hang_archway_star_qandil",
  "pour_brass_ibrik_ablution",
  "sculpt_muqarnas_arch_stone",
  "share_dates_milk_hospitality",
  "kindle_mihrab_candelabra_lamps",
  "pour_zamzam_brass_flask",
  "carve_marble_rosette_medallion",
  "sight_celestial_brass_astrolabe",
  "share_warm_charity_bread",
  "inlay_turquoise_zellige_star",
  "pour_silver_rosewater_hospitality",
  "lower_mosque_brass_chandelier",
  "share_warm_honey_milk_hospitality",
  "measure_sadaqah_grain_sa",
  "sight_mason_plumb_archway",
  "share_honey_milk_hospitality",
  "polish_courtyard_brass_astrolabe",
  "kindle_sanctuary_olive_brazier",
  "water_pomegranate_courtyard_sapling",
  "share_fig_walnut_hospitality",
  "carve_sanctuary_sandstone_rosette",
  "kindle_glazed_ceramic_qandil",
  "water_courtyard_citrus_sapling",
  "share_spiced_tea_hospitality",
  "tend_hanging_sanctuary_qandil",
  "write_gilded_kufic_manuscript",
  "draw_sabil_spring_water_cup",
  "share_cardamom_qahwa_hospitality",
  "hoist_minaret_courtyard_lantern",
  "unfold_mushaf_emerald_cloth",
  "nurture_courtyard_cypress_sapling",
  "share_mint_tea_hospitality",
  "kindle_courtyard_brass_mabkhara",
  "align_marble_qibla_azimuth",
  "tend_terrace_olive_bough",
  "share_pomegranate_goblet_hospitality",
  "weave_sanctuary_reed_mat",
  "calibrate_sanctuary_mizan_scale",
  "inlay_pearl_quran_rahle",
  "share_mint_tea_pistachio_hospitality",
  "kindle_andalus_bronze_fanous",
  "unroll_waqf_sanctuary_scroll",
  "nurture_courtyard_myrtle_planter",
  "share_warm_barley_broth_hospitality",
  "open_inlaid_qibla_compass_box",
  "stack_charity_date_baskets_dawn",
  "trim_amber_mihrab_qandil_wick",
  "share_warm_kaak_samovar_hospitality",
  "inscribe_gilded_thuluth_easel",
  "hang_turquoise_courtyard_qandil",
  "tend_stone_pomegranate_basin",
  "share_chamomile_ewer_hospitality",
  "gild_mushaf_margin_scriptorium",
  "hang_damascus_fanous_colonnade",
  "calibrate_travertine_sundial_meridian",
  "share_spearmint_tea_hospitality",
  "gild_kufic_manuscript_desk",
  "hoist_fajr_shade_canopy",
  "kindle_sanctuary_hearth_brazier",
  "share_cardamom_elixir_hospitality",
  "carve_cedar_rosette_easel",
  "fill_copper_ibriq_fountain",
  "study_celestial_meridian_chart",
  "share_hibiscus_carafe_hospitality",
  "turn_sanctuary_sand_clepsydra",
  "kindle_turquoise_mosaic_fanous",
  "dust_walnut_sanctuary_rahle",
  "share_almond_sharbat_dates_hospitality",
  "illuminate_shamsa_folio_lectern",
  "suspend_amber_mishkat_globe",
  "align_brass_astrolabe_plinth",
  "share_pistachio_qatayef_hospitality",
  "calibrate_sanctuary_brass_orrery",
  "kindle_sapphire_mihrab_qandil",
  "inscribe_walnut_naskh_desk",
  "share_fig_maamoul_pomegranate_hospitality",
  "weave_amber_tasbih_sanctuary",
  "kindle_jade_courtyard_mishkat",
  "illuminate_lapis_muhaqqaq_folio",
  "share_saffron_honey_figs_hospitality",
  "gild_lapis_mosaic_easel",
  "hoist_qayrawan_sanctuary_lamp",
  "align_walnut_armillary_meridian",
  "share_saffron_dates_sofra_hospitality",
  "align_sanctuary_qibla_armillary",
  "raise_emerald_fanous_courtyard_post",
  "bind_walnut_hadith_codex_press",
  "share_pistachio_halwa_sofra_hospitality",
  "calibrate_sanctuary_cordoba_sundial",
  "hoist_cordoba_crescent_qandil_crane",
  "unfurl_cedar_kufic_scroll_lectern",
  "share_honey_halwa_dallah_hospitality",
  "polish_bukhara_turquoise_finial_sanctuary",
  "hoist_damascus_amber_qandil_arch",
  "inscribe_cordoba_thuluth_sanctuary",
  "share_almond_briouat_sofra_hospitality",
  "calibrate_fez_water_astrolabe",
  "hoist_qarawiyyin_bronze_fanous_winch",
  "illuminate_maghribi_mushaf_scriptorium",
  "share_honey_halwa_clove_tea_hospitality",
  "carve_cordoba_alabaster_sanctuary",
  "adjust_baghdad_astrolabe_courtyard",
  "raise_alabaster_mihrab_lantern",
  "share_fez_almond_sfouf_mint_hospitality",
  "engrave_fez_cedar_octagram_atelier",
  "sight_qayrawan_meridian_courtyard",
  "hoist_fez_emerald_qandil_arch",
  "share_maqrud_quince_tea_hospitality",
  "inlay_alhambra_muqarnas_workshop",
  "align_granada_qibla_quadrant_courtyard",
  "hoist_alhambra_amber_qandil_arch",
  "share_maqrud_sofra_hospitality",
  "calibrate_granada_celestial_globe",
  "hoist_alhambra_cobalt_qandil_winch",
  "bind_andalusi_codex_scriptorium",
  "share_samarkand_apricot_sofra_hospitality",
  "sight_samarkand_meridian_sextant",
  "hoist_sultan_hassan_qandil_winch",
  "gild_cairo_mamluk_codex_desk",
  "share_damascus_pistachio_sofra_hospitality",
  "align_damascus_equatorial_sundial",
  "hoist_cordoba_mezquita_bronze_winch",
  "illuminate_damascus_emerald_lectern",
  "share_alquds_kaak_olive_hospitality",
  "align_maragheh_quadrant_observatory",
  "hoist_alquds_olive_qandil_sanctuary",
  "illuminate_kufa_gold_scriptorium",
  "share_sanaa_sidr_honey_hospitality",
  "calibrate_toledo_astrolabe_observatory",
  "hoist_tlemcen_bronze_qandil_sanctuary",
  "illuminate_shiraz_rose_scriptorium",
  "share_edirne_almond_halva_hospitality",
  "calibrate_palermo_astrolabe_observatory",
  "hoist_edirne_tulip_qandil_sanctuary",
  "illuminate_timbuktu_sankore_scriptorium",
  "share_tlemcen_almond_honey_hospitality",
  "calibrate_fustat_astrolabe_observatory",
  "hoist_tlemcen_amber_qandil_arch",
  "inlay_kashan_lusterware_studio",
  "share_nizwa_halwa_kahwa_hospitality",
  "calibrate_merv_armillary_observatory",
  "hoist_marrakech_koutoubia_qandil_arch",
  "carve_marrakech_zellij_studio",
  "share_muscat_kahwa_khalas_hospitality",
  "align_merv_armillary_observatory",
  "hoist_tabriz_cobalt_qandil_sanctuary",
  "illuminate_tabriz_cobalt_scriptorium",
  "share_chinguetti_mint_tea_hospitality",
  "calibrate_merv_wisdom_balance_observatory",
  "hoist_yazd_badgir_qandil_courtyard",
  "illuminate_chinguetti_library_scriptorium",
  "share_harar_qishr_dates_hospitality",
  "calibrate_mardin_water_clock_observatory",
  "hoist_multan_kashigari_qandil_sanctuary",
  "illuminate_harar_manuscript_scriptorium",
  "share_tarim_sidr_honey_hospitality",
  "calibrate_khiva_majolica_sundial_courtyard",
  "hoist_seville_giralda_qandil_arch",
  "illuminate_tarim_library_scriptorium",
  "share_zabid_qahwa_dates_hospitality",
  "calibrate_rayy_mural_sextant_observatory",
  "hoist_zanzibar_coral_qandil_arch",
  "illuminate_zabid_ashair_scriptorium",
  "share_lamu_clove_kahawa_hospitality",
  "calibrate_sivas_sundial_observatory",
  "hoist_sivas_turquoise_qandil_sanctuary",
  "illuminate_ghardaia_manuscript_scriptorium",
  "share_kilwa_clove_qahwa_hospitality",
  "calibrate_samarra_azimuth_observatory",
  "hoist_kilwa_coral_dome_qandil_arch",
  "illuminate_balkh_khorasan_scriptorium",
  "share_mostar_copper_sofra_hospitality",
  "calibrate_qazvin_meridian_observatory",
  "hoist_tunis_zaytuna_qandil_arch",
  "illuminate_ghadames_oasis_scriptorium",
  "share_kano_ginger_dates_hospitality",
  "calibrate_balkh_astrolabe_observatory",
  "hoist_meknes_emerald_qandil_sanctuary",
  "illuminate_kano_manuscript_scriptorium",
  "share_shibam_qishr_dates_hospitality",
  "calibrate_divrigi_sunportal_observatory",
  "hoist_nablus_olive_qandil_sanctuary",
  "illuminate_djerba_courtyard_scriptorium",
  "share_sohar_halwa_kahwa_hospitality",
  "calibrate_ghazni_astrolabe_observatory",
  "hoist_tetouan_turquoise_qandil_sanctuary",
  "illuminate_sohar_maritime_scriptorium",
  "share_prizren_halva_sherbet_hospitality",
  "calibrate_erzurum_quadrant_observatory",
  "hoist_sfax_aghlabid_qandil_sanctuary",
  "illuminate_sfax_medina_scriptorium",
  "share_srinagar_kahwa_walnut_hospitality",
  "calibrate_bidar_bidri_observatory",
  "hoist_sheki_shebeke_qandil_sanctuary",
  "illuminate_derbent_limestone_scriptorium",
  "share_berat_walnut_ibrik_hospitality",
  "calibrate_diyarbakir_ablaq_observatory",
  "hoist_thatta_kashi_qandil_sanctuary",
  "illuminate_agadez_sahel_scriptorium",
  "share_travnik_walnut_djezva_hospitality",
  "calibrate_kayseri_tufa_observatory",
  "hoist_bijapur_basalt_qandil_sanctuary",
  "illuminate_sousse_ribat_scriptorium",
  "share_kazan_samovar_honey_hospitality",
  "calibrate_turkistan_timurid_observatory",
  "hoist_golconda_deccan_qandil_sanctuary",
  "illuminate_djenne_toron_scriptorium",
  "share_baku_saffron_pakhlava_hospitality",
  "calibrate_baku_shirvanshah_observatory",
  "hoist_mombasa_coral_qandil_sanctuary",
  "illuminate_tashkent_hazrati_scriptorium",
  "share_gaziantep_copper_baklava_hospitality",
  "calibrate_nakhchivan_turquoise_observatory",
  "hoist_taza_bronze_qandil_sanctuary",
  "illuminate_monastir_ribat_scriptorium",
  "share_safranbolu_saffron_lokum_hospitality",
  "calibrate_shakhrisabz_aksaray_observatory",
  "hoist_essaouira_atlantic_qandil_sanctuary",
  "illuminate_jeddah_roshan_scriptorium",
  "share_plovdiv_walnut_baklava_hospitality",
  "calibrate_plovdiv_dzhumaya_observatory",
  "hoist_malacca_teak_qandil_sanctuary",
  "illuminate_rabat_hassan_scriptorium",
  "share_ohrid_saffron_lokum_hospitality",
  "calibrate_ardabil_cobalt_observatory",
  "hoist_ahmadabad_brass_qandil_sanctuary",
  "illuminate_bejaia_ribat_scriptorium",
  "share_skopje_walnut_halva_hospitality",
  "calibrate_alula_sandstone_observatory",
  "hoist_turpan_emin_qandil_sanctuary",
  "illuminate_zanjan_lapis_scriptorium",
  "share_razgrad_walnut_halva_hospitality",
  "calibrate_razgrad_ibrahim_observatory",
  "hoist_aceh_camphor_qandil_sanctuary",
  "illuminate_chefchaouen_cedar_scriptorium",
  "share_shkodra_walnut_lokum_hospitality",
  "calibrate_ganja_turquoise_observatory",
  "hoist_kutahya_ceramic_qandil_sanctuary",
  "illuminate_brunei_darussalam_scriptorium",
  "share_bitola_sesame_halva_hospitality",
  "calibrate_nain_stucco_observatory",
  "hoist_jaunpur_atala_qandil_sanctuary",
  "illuminate_kastamonu_walnut_scriptorium",
  "share_shumen_walnut_baklava_hospitality",
  "calibrate_shumen_tombul_observatory",
  "hoist_tripoli_mansouri_qandil_sanctuary",
  "illuminate_oualata_sahara_scriptorium",
  "share_vidin_walnut_baklava_hospitality",
  "calibrate_hama_ablaq_observatory",
  "hoist_xian_celadon_qandil_sanctuary",
  "illuminate_vidin_library_scriptorium",
  "share_silistra_walnut_halva_hospitality",
  "calibrate_silistra_danube_observatory",
  "hoist_mahdia_sanctuary_qandil_hall",
  "illuminate_semnan_jameh_scriptorium",
  "share_tetovo_walnut_baklava_hospitality",
  "calibrate_zavareh_stucco_observatory",
  "hoist_mandu_sandstone_qandil_sanctuary",
  "illuminate_tokat_gok_scriptorium",
  "share_ruse_hazelnut_baklava_hospitality",
  "calibrate_ruse_danube_observatory",
  "hoist_taroudant_sanctuary_qandil_hall",
  "illuminate_termez_hadith_scriptorium",
  "share_samokov_walnut_halva_hospitality",
  "calibrate_bulgar_limestone_observatory",
  "hoist_gulbarga_vault_qandil_sanctuary",
  "illuminate_bakhchisarai_khan_scriptorium",
  "share_kyustendil_walnut_baklava_hospitality",
  "calibrate_kyustendil_fatih_observatory",
  "hoist_tozeur_oasis_qandil_hall",
  "illuminate_osh_fergana_scriptorium",
  "share_kardzhali_walnut_honey_hospitality",
  "calibrate_constantine_limestone_observatory",
  "hoist_hebron_cobalt_qandil_sanctuary",
  "illuminate_tozeur_ochre_scriptorium",
  "share_haskovo_sesame_halva_hospitality",
  "calibrate_zaragoza_alabaster_observatory",
  "hoist_alanya_terracotta_qandil_sanctuary",
  "illuminate_kokand_turquoise_scriptorium",
  "share_sliven_walnut_fig_hospitality",
  "calibrate_basra_limestone_observatory",
  "hoist_hyderabad_charminar_qandil_sanctuary",
  "illuminate_taiz_ashrafiya_scriptorium",
  "share_stara_zagora_rose_halva_hospitality",
  "calibrate_malaga_alcazaba_observatory",
  "hoist_elbasan_walnut_qandil_sanctuary",
  "illuminate_manisa_muradiye_scriptorium",
  "share_pistachio_baklava_cardamom_hospitality",
  "carve_qayrawan_minbar_workshop",
  "calibrate_samarkand_sextant_observatory",
  "hoist_qayrawan_chandelier_sanctuary",


  "share_damascus_maamoul_sofra_hospitality",
  "sight_qayrawan_equatorial_ring",
  "hoist_qayrawan_amber_qandil_pulley",
  "illuminate_samarkand_lapis_codex",
  "share_medina_ajwa_saffron_hospitality",
  "carve_konya_turquoise_star_workshop",
  "align_baghdad_armillary_observatory",
  "hoist_medina_crescent_qandil_sanctuary",
  "share_damascus_maamoul_sherbet_hospitality",
  "calibrate_nishapur_torquetum_observatory",
  "hoist_istanbul_iznik_qandil_sanctuary",
  "illuminate_herat_shamsa_scriptorium",
];

const JOINT_NAMES: (keyof ComputedSkeleton)[] = [
  "pelvis",
  "chest",
  "shoulderL",
  "shoulderR",
  "neck",
  "head",
  "lKnee",
  "lFoot",
  "rKnee",
  "rFoot",
  "lElbow",
  "lHand",
  "rElbow",
  "rHand",
];

function main() {
  console.log("=== VERIFYING NOOR CINEMA 8.1 MOTION SMOOTHNESS @ 60FPS ===");

  const shotDur = 3.5;
  const totalFrames = 210; // 3.5s @ 60fps
  let worstDisp = 0;
  let worstDispLabel = "";
  let worstAccel = 0;
  let worstAccelLabel = "";
  let worstFootSlide = 0;
  let worstFootSlideLabel = "";

  for (const choreo of ALL_CHOREOGRAPHIES) {
    const history: ComputedActorInstance[][] = [];
    for (let f = 0; f <= totalFrames; f++) {
      const p = f / totalFrames;
      const tSec = f / 60;
      const actors = computeChoreographySkeletons(choreo, {
        cx: 540,
        groundY: 1165,
        p,
        tSec,
        shotDurSec: shotDur,
        skin: "sabr_rim_lit",
      });
      assert.ok(actors.length >= 1, `Expected at least 1 actor for ${choreo}`);
      history.push(actors);
    }

    for (let f = 1; f < history.length; f++) {
      const prevActors = history[f - 1];
      const currActors = history[f];
      const prev2Actors = f >= 2 ? history[f - 2] : null;
      assert.strictEqual(currActors.length, prevActors.length, `Actor count changed in ${choreo} at f=${f}`);

      for (let aIdx = 0; aIdx < currActors.length; aIdx++) {
        const cur = currActors[aIdx];
        const prev = prevActors[aIdx];
        const prev2 = prev2Actors ? prev2Actors[aIdx] : null;

        for (const jName of JOINT_NAMES) {
          const jC = cur.sk[jName];
          const jP = prev.sk[jName];
          const disp = Math.hypot(jC.x - jP.x, jC.y - jP.y);
          if (disp > worstDisp) {
            worstDisp = disp;
            worstDispLabel = `${choreo}:${cur.id}.${jName}@f=${f}`;
          }
          assert.ok(
            disp <= 9.0,
            `Joint velocity jump in ${choreo}:${cur.id}.${jName} at f=${f} (p=${(f / totalFrames).toFixed(3)}): ${disp.toFixed(2)} px > 9.0 px`,
          );

          if (prev2) {
            const jP2 = prev2.sk[jName];
            const d2x = jC.x - 2 * jP.x + jP2.x;
            const d2y = jC.y - 2 * jP.y + jP2.y;
            const accel = Math.hypot(d2x, d2y);
            if (accel > worstAccel) {
              worstAccel = accel;
              worstAccelLabel = `${choreo}:${cur.id}.${jName}@f=${f}`;
            }
            assert.ok(
              accel <= 3.0,
              `C1 pop (2nd difference) in ${choreo}:${cur.id}.${jName} at f=${f} (p=${(f / totalFrames).toFixed(3)}): ${accel.toFixed(2)} px > 3.0 px`,
            );
          }
        }

        // Planted foot-slide check while actively walking (`speed01 > 0.35`)
        if (cur.speed01 > 0.35 && prev.speed01 > 0.35) {
          const curStanceKey = cur.sk.lFoot.y >= cur.sk.rFoot.y ? "lFoot" : "rFoot";
          const prevStanceKey = prev.sk.lFoot.y >= prev.sk.rFoot.y ? "lFoot" : "rFoot";
          if (curStanceKey === prevStanceKey) {
            const slidePx = Math.abs(cur.sk[curStanceKey].x - prev.sk[curStanceKey].x);
            if (slidePx > worstFootSlide) {
              worstFootSlide = slidePx;
              worstFootSlideLabel = `${choreo}:${cur.id}.${curStanceKey}@f=${f}`;
            }
            assert.ok(
              slidePx <= 2.5,
              `Foot slide in ${choreo}:${cur.id}.${curStanceKey} at f=${f}: ${slidePx.toFixed(2)} px > 2.5 px`,
            );
          }
        }
      }
    }
  }

  console.log(
    `✔ 1. All ${ALL_CHOREOGRAPHIES.length} choreographies passed @ 60fps: max disp=${worstDisp.toFixed(2)}px (${worstDispLabel}), max |Δ²|=${worstAccel.toFixed(2)}px (${worstAccelLabel}), max foot slide=${worstFootSlide.toFixed(2)}px (${worstFootSlideLabel})`,
  );

  // 2. Shot continuity across consecutive same-scene segments
  const splitPlan = buildTikTokCinemaPlanDeterministic({
    totalDurationSec: 7.0,
    scenes: [
      { index: 0, startSec: 0, endSec: 3.5, spokenText: "Двама братя в джамията се срещат и си подават ръка за салям." },
      { index: 1, startSec: 3.5, endSec: 7.0, spokenText: "В джамията двама братя си стискат ръка с искрено помирение." },
    ],
  });
  assert.ok(splitPlan.beats.length >= 2, "Expected 2 beats");
  const b0 = splitPlan.beats[0];
  const b1 = splitPlan.beats[1];
  assert.strictEqual(b0.sceneId, b1.sceneId, "Expected same sceneId");
  assert.strictEqual(b0.shotIndex, b1.shotIndex, "Consecutive same-scene beats must share shotIndex");
  assert.strictEqual(b0.shotStartSec, b1.shotStartSec, "Consecutive beats must share shotStartSec");
  assert.strictEqual(b0.shotEndSec, b1.shotEndSec, "Consecutive beats must share shotEndSec");

  const sDur = b0.shotEndSec - b0.shotStartSec;
  const sampleAtT = (beat: typeof b0, tSec: number) =>
    computeChoreographySkeletons(beat.actorChoreography, {
      cx: 540,
      groundY: beat.horizonY + 38,
      p: (tSec - beat.shotStartSec) / Math.max(0.4, sDur),
      tSec,
      shotDurSec: sDur,
      skin: beat.characterSkin,
    });

  const beforeBoundary = sampleAtT(b0, b0.endSec - 1 / 60);
  const acrossBoundary = sampleAtT(b1, b0.endSec);
  for (let i = 0; i < beforeBoundary.length; i++) {
    for (const jName of JOINT_NAMES) {
      const d = Math.hypot(
        acrossBoundary[i].sk[jName].x - beforeBoundary[i].sk[jName].x,
        acrossBoundary[i].sk[jName].y - beforeBoundary[i].sk[jName].y,
      );
      assert.ok(d <= 9.0, `Boundary snap in ${jName}: ${d.toFixed(2)} px`);
    }
  }
  console.log("✔ 2. Continuous shotIndex & boundary smoothness (0 teleport) verified!");

  // 3. Battle physics fractional interpolation must produce distinct frames across half-frame steps
  const physA = getBattlePhysicsSample(60 / 299);
  const physB = getBattlePhysicsSample(60.5 / 299);
  assert.ok(physA.arrows.length > 0 && physB.arrows.length > 0, "Battle physics should contain active arrows");
  const diffX = Math.abs(physB.arrows[0].x - physA.arrows[0].x);
  assert.ok(diffX > 0.05, `Consecutive interpolated physics samples must differ (diffX=${diffX})`);
  console.log(`✔ 3. Interpolated Matter.js 300-frame physics verified (half-frame Δx=${diffX.toFixed(2)}px)!`);
}

main();
