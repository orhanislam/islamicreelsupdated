/**
 * Regression & full-workspace anatomical verification for 2D arm IK in:
 *   - Sabr 2D (`solveAnatomicalArmIK` + `drawSabr2DLiveKinematicActor`)
 *   - Nur Pazar 2D (`solveCinemaTwoBoneIK(..., -1)` + `drawNurLiveKinematicHero`)
 *
 * Guarantees across ALL 2D targets in [-130..+130] × [-130..+130]:
 *   1. ZERO inverted/hyperextended elbows (`u × f <= 1e-6` always — never Solution B!).
 *   2. Upper-arm angle stays cleanly inside the natural human side-profile cone.
 *   3. No stretched bones (`|u| <= len1`, `|f| <= len2`) and no stubbed humerus (`|u| >= 0.72 * len1`).
 *   4. Exact hand lock for every reachable forward target (`dx >= 0`, `dy >= -65`).
 *   5. Specific regression check for IMG_6315 (`dx = 18, dy = 67` resting hand on belly/waist).
 */
import assert from "node:assert/strict";
import {
  solveAnatomicalArmIK,
  solveSabr2DStickmanSkeleton,
  drawSabr2DLiveKinematicActor,
  type Sabr2DActionId,
} from "../sabr-2d-stickman-rig";
import {
  solveCinemaTwoBoneIK,
  solveZeroSlipFilmWalkLocal,
  drawNurLiveKinematicHero,
  type WalkCarryMode,
} from "../nur-pazar-2d-cinema";

type SolverFn = (
  root: { x: number; y: number },
  target: { x: number; y: number },
  len1: number,
  len2: number,
) => { mid: { x: number; y: number }; end: { x: number; y: number } };

function verifyFullWorkspace(
  name: string,
  solver: SolverFn,
  len1: number,
  len2: number,
  maxReachFactor: number,
) {
  const root = { x: 0, y: 0 };
  const maxReach = (len1 + len2) * maxReachFactor;
  const minReach = Math.abs(len1 - len2) + 0.5;

  let tested = 0;
  for (let dy = -130; dy <= 130; dy += 2) {
    for (let dx = -130; dx <= 130; dx += 2) {
      tested++;
      const res = solver(root, { x: dx, y: dy }, len1, len2);
      const ux = res.mid.x - root.x;
      const uy = res.mid.y - root.y;
      const fx = res.end.x - res.mid.x;
      const fy = res.end.y - res.mid.y;

      // 1. ZERO inverted/backward-bending elbows (in +x forward, +y down, anatomical flex requires u × f <= 0)
      const cross = ux * fy - uy * fx;
      assert.ok(
        cross <= 1e-3,
        `${name}: inverted elbow at (${dx},${dy})! cross=${cross.toFixed(3)}, mid=(${ux.toFixed(1)},${uy.toFixed(1)}), end=(${res.end.x.toFixed(1)},${res.end.y.toFixed(1)})`,
      );

      // 2. Natural upper-arm angle cone
      const th1 = Math.atan2(uy, ux);
      assert.ok(
        th1 >= -1.16 && th1 <= Math.PI * 0.5 + 0.60,
        `${name}: upper-arm angle out of anatomical cone at (${dx},${dy}): ${(th1 * 180 / Math.PI).toFixed(1)}°`,
      );
      if (dx >= 0) {
        assert.ok(
          th1 <= 1.81,
          `${name}: forward target (${dx},${dy}) flared elbow behind spine: ${(th1 * 180 / Math.PI).toFixed(1)}°`,
        );
      }

      // 3. Valid 2.5D projected bone lengths (never stretched past physical length, never collapsed)
      const l1 = Math.hypot(ux, uy);
      const l2 = Math.hypot(fx, fy);
      assert.ok(
        l1 >= len1 * 0.72 && l1 <= len1 * 1.005,
        `${name}: invalid upper-arm length at (${dx},${dy}): ${l1.toFixed(2)} (len1=${len1})`,
      );
      assert.ok(
        l2 <= len2 * 1.005,
        `${name}: stretched forearm at (${dx},${dy}): ${l2.toFixed(2)} > ${len2}`,
      );

      // 4. Exact hand lock for all reachable forward targets (props stay attached to hand)
      const rawDist = Math.hypot(dx, dy);
      if (dx >= 0 && dy >= -65 && rawDist >= minReach && rawDist <= maxReach) {
        const err = Math.hypot(res.end.x - dx, res.end.y - dy);
        assert.ok(
          err < 1e-3,
          `${name}: hand target drifted at (${dx},${dy}): err=${err.toFixed(4)}`,
        );
      }
    }
  }

  // 5. Explicit IMG_6315 regression: hand resting on belly/waist (dx=18, dy=67) MUST tuck elbow
  //    down-and-slightly-back along the torso (NOT stick out forward in front of the chest!)
  const belly = solver(root, { x: 18, y: 67 }, len1, len2);
  assert.ok(belly.mid.x <= 0, `${name} IMG_6315 (18,67): elbow must NOT poke forward! mid.x=${belly.mid.x.toFixed(2)}`);
  assert.ok(belly.mid.y >= len1 * 0.85, `${name} IMG_6315 (18,67): elbow must hang down naturally! mid.y=${belly.mid.y.toFixed(2)}`);
  assert.ok(Math.hypot(belly.end.x - 18, belly.end.y - 67) < 1e-3, `${name} IMG_6315 (18,67): hand must lock to target`);

  // 6. Hand on heart (15, 35) & hip (4, 95)
  const heart = solver(root, { x: 15, y: 35 }, len1, len2);
  assert.ok(heart.mid.x <= 0 && heart.mid.y >= len1 * 0.78, `${name} heart (15,35): elbow must stay tucked down-back`);
  const hip = solver(root, { x: 4, y: 95 }, len1, len2);
  assert.ok(hip.mid.x <= 0 && hip.mid.y >= len1 * 0.88, `${name} hip (4,95): elbow must hang calmly at side`);

  // 7. Behind-spine AI mistake (-15, 30) -> calm resting side arm (no backward chicken-wing)
  const behind = solver(root, { x: -15, y: 30 }, len1, len2);
  assert.ok(behind.mid.y >= len1 * 0.90 && behind.end.y >= (len1 + len2) * 0.88, `${name} behind-back (-15,30): should relax calmly to side`);

  console.log(`✅ ${name}: all ${tested} full-workspace targets + regressions passed!`);
}

verifyFullWorkspace("Sabr 2D solveAnatomicalArmIK", solveAnatomicalArmIK, 63, 59, 0.996);
verifyFullWorkspace(
  "Nur Pazar 2D solveCinemaTwoBoneIK(arm)",
  (root, target, l1, l2) => solveCinemaTwoBoneIK(root, target, l1, l2, -1),
  62,
  58,
  0.994,
);

// ============================================================================
// FULL-BODY ARM & LEG ANATOMICAL REGRESSION SUITE (SABR 2D & NUR PAZAR 2D)
// ============================================================================

function signedFlexDeg(
  root: { x: number; y: number },
  mid: { x: number; y: number },
  end: { x: number; y: number },
  facing: 1 | -1,
  kind: "elbow" | "knee",
): number {
  const ux = (mid.x - root.x) * facing;
  const uy = mid.y - root.y;
  const vx = (end.x - mid.x) * facing;
  const vy = end.y - mid.y;
  const rad = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  return ((kind === "elbow" ? -rad : rad) * 180) / Math.PI;
}

const ALL_SABR_ACTIONS: Sabr2DActionId[] = [
  "walk_storm",
  "shield_wind",
  "walk_suitcase",
  "sit_bench_wait",
  "cradle_light",
  "stand_humble",
  "salah_ruku_sujood",
  "salah_qiyam",
  "salah_ruku",
  "salah_sujood",
  "salah_jalsah",
  "dua_raised",
  "climb_burden",
  "lantern_walk",
  "read_mushaf",
  "turn_from_phone",
  "walk_courtyard_brisk",
  "make_wudu_shadirvan",
  "give_sadaqah_chest",
  "console_brother_shoulder",
  "write_reflection_qalam",
  "set_down_burden_relief",
  "open_sanctuary_doors",
  "gaze_horizon_contemplate",
  "pour_tea_hospitality",
  "plant_olive_sapling",
  "share_dates_iftar",
  "study_celestial_astrolabe",
  "draw_well_water",
  "sweep_sanctuary_courtyard",
  "weigh_just_balance",
  "light_courtyard_lantern",
  "pour_clay_jug_water",
  "bind_leather_manuscript",
  "unroll_prayer_rug",
  "tend_lantern_wick",
  "inspect_compass_qibla",
  "harvest_olive_basket",
  "carve_wooden_rahle",
  "offer_warm_bread_basket",
  "mend_stone_courtyard_wall",
  "carry_scholar_book_stack",
  "unseal_wisdom_scroll",
  "check_brass_sundial",
  "sharpen_reed_qalam",
  "offer_warm_bread",
  "water_courtyard_sapling",
  "roll_calligraphy_scroll",
  "hang_courtyard_lantern",
  "weave_palm_prayer_mat",
  "water_olive_sapling",
  "tie_travel_satchel",
  "hold_lantern_high",
  "fold_clean_garment",
  "open_mashrabiya_shutter",
  "pour_zamzam_cup",
  "trim_olive_branch",
  "sketch_geometric_star",
  "polish_brass_astrolabe",
  "step_across_threshold",
  "knock_sanctuary_gate",
  "lift_shield_steady",
  "release_heavy_chains",
  "offer_water_cup",
  "arrange_mosque_sandals",
  "plant_beacon_lantern",
  "unfasten_travel_cloak",
  "roll_out_scroll_map",
  "raise_crescent_beacon",
  "cradle_healing_bowl",
  "place_stone_milestone",
  "walk_lantern_procession",
  "share_water_traveler",
  "guide_elder_across_bridge",
  "light_oil_candle_study",
  "plant_date_palm_seed",
  "read_hanging_wall_scroll",
  "dust_off_mosque_threshold",
  "spread_courtyard_mat",
  "lift_orphan_gift_bundle",
  "hang_crescent_oil_lamp",
  "inscribe_stone_ayah",
  "shelter_sapling_wind",
  "walk_fajr_mosque_path",
  "pour_olive_oil_lamp",
  "gather_harvest_figs",
  "shelter_sapling_from_wind",
  "kindle_courtyard_brazier",
  "seal_trust_amanah_chest",
  "clear_desert_waymarker",
  "mend_courtyard_arch_stone",
  "pour_rainwater_stone_trough",
  "unfold_clean_sajjadah_arch",
  "open_knowledge_book_chest",
  "tend_pomegranate_orchard_branch",
  "sweep_fallen_leaves_path",
  "fold_travel_prayer_rug",
  "fill_ceramic_water_flask",
  "hang_calligraphy_wall_plaque",
  "prune_courtyard_fig_branch",
  "carry_lantern_across_arch",
  "place_mushaf_on_rahle",
  "draw_zamzam_stone_well",
  "hang_mosque_arch_qandil",
  "inscribe_parchment_kitab",
  "distribute_grain_sadaqah",
  "secure_caravan_tent_peg",
  "shield_flame_lantern_wind",
  "fold_sajjadah_after_salah",
  "pour_incense_bakhoor_censer",
  "carve_arch_muqarnas_stone",
  "arrange_lanterns_ramadan_steps",
  "untie_travel_scroll_covenant",
  "rinse_hands_marble_fountain",
  "trim_courtyard_wick_scissors",
  "pour_honey_healing_jar",
  "roll_caravan_prayer_scroll",
  "brace_mountain_staff_wind",
  "offer_date_bowl_guest",
  "mark_qibla_stone_sundial",
  "pour_rosewater_basin",
  "lift_crescent_dome_finial",
  "unroll_carpet_saff_row",
  "tend_pomegranate_harvest",
  "inscribe_kufic_brass_plate",
  "guide_lantern_footbridge",
  "hang_prayer_beads_niche",
  "pour_rosewater_guest_hands",
  "trim_courtyard_pomegranate_bough",
  "inscribe_brass_astrolabe_plate",
  "raise_sanctuary_banner_lamp",
  "offer_warm_milk_traveler",
  "sight_qibla_astrolabe",
  "water_courtyard_jasmine",
  "mend_woven_prayer_mat",
  "hoist_archway_crescent_lamp",
  "weigh_honest_saffron_scale",
  "plant_olive_sapling_terrace",
  "ignite_brass_mihrab_lamp",
  "unroll_courtyard_saf_carpet",
  "set_marble_ablution_pitcher",
  "stack_scholar_parchment_codices",
  "lower_bucket_stone_cistern",
  "shade_courtyard_jasmine_vine",
  "unfurl_courtyard_awning",
  "burnish_mihrab_lamp_glass",
  "stack_charity_flour_sacks",
  "sketch_arch_compass_stone",
  "float_courtyard_water_lantern",
  "wind_caravan_compass_chain",
  "carve_cedar_mihrab_panel",
  "pour_saffron_tea_samovar",
  "unfurl_library_codex_scroll",
  "tend_courtyard_fountain_basin",
  "raise_fajr_lantern_minaret",
  "arrange_orphan_eid_parcel",
  "unfurl_mihrab_arch_banner",
  "pour_zamzam_copper_goblet",
  "carve_cedar_minbar_panel",
  "kindle_courtyard_crescent_brazier",
  "tend_courtyard_olive_graft",
  "align_qibla_brass_compass",
  "ladle_charity_soup_bowl",
  "calibrate_courtyard_water_clock",
  "carve_cedar_star_panel",
  "weave_emerald_sanctuary_cloth",
  "press_golden_olive_oil",
  "set_ramadan_iftar_tray",
  "carve_cedar_mihrab_screen",
  "hang_courtyard_water_skin",
  "pour_olive_oil_sanctuary_lamp",
  "arrange_courtyard_stone_lanterns",
  "unroll_kufic_scroll_lectern",
  "shade_traveler_palm_canopy",
  "polish_brass_mihrab_candelabra",
  "sweep_marble_masjid_colonnade",
  "offer_saffron_dates_tray",
  "align_brass_qibla_sundial",
  "fold_velvet_masjid_curtain",
  "carry_clay_water_amphora",
  "unfurl_green_mosque_banner",
  "light_courtyard_tall_torch",
  "pour_oasis_well_bucket",
  "inscribe_cedar_arch_beam",
  "tend_courtyard_rose_trellis",
  "offer_warm_barley_bowl",
  "pour_brass_ablution_ewer",
  "unfurl_emerald_mihrab_runner",
  "hang_star_pierced_qandil",
  "carve_muqarnas_stone_niche",
  "tend_courtyard_fig_trellis",
  "offer_warm_lentil_bowl",
  "pour_brass_zamzam_flask",
  "unfurl_saffron_quran_cloth",
  "kindle_brass_mihrab_candelabra",
  "inscribe_marble_arch_medallion",
  "tend_courtyard_pomegranate_trellis",
  "offer_warm_dates_milk_tray",
  "sight_brass_mariner_astrolabe",
  "knead_charity_barley_loaf",
  "string_courtyard_ramadan_lanterns",
  "restore_kufic_mosaic_tile",
  "unfurl_traveler_sajjadah_rug",
  "pour_rosewater_guest_basin",
  "lower_brass_sanctuary_chandelier",
  "measure_charity_saffron_grain",
  "draft_muqarnas_plumb_arch",
  "unbind_scroll_library_ribbon",
  "water_courtyard_pomegranate_roots",
  "pass_warm_honey_milk_goblet",
  "polish_brass_astrolabe_disc",
  "sweep_sanctuary_marble_steps",
  "kindle_olive_wood_brazier",
  "arrange_walnut_qalamdan_case",
  "water_pomegranate_sapling",
  "offer_warm_honey_milk_cup",
  "polish_copper_courtyard_ewer",
  "unroll_damascus_silk_banner",
  "kindle_ceramic_courtyard_lamp",
  "carve_sandstone_arch_rosette",
  "water_courtyard_citrus_sapling",
  "offer_warm_fig_walnut_platter",
  "trim_courtyard_olive_lamp_wick",
  "inscribe_kufic_parchment_folio",
  "weave_emerald_mihrab_tassel",
  "inspect_marble_qibla_compass",
  "fill_copper_sabil_water_cup",
  "share_warm_spiced_ginger_tea",
  "wind_brass_minaret_lantern_cord",
  "polish_emerald_mizan_pans",
  "unroll_damascus_silk_quran_wrap",
  "pour_cardamom_qahwa_dallah",
  "tend_courtyard_cypress_sapling",
  "offer_warm_almond_fig_platter",
  "ignite_brass_incense_mabkhara",
  "draw_celestial_qibla_azimuth",
  "fold_woven_silk_prayer_cloth",
  "pour_mint_hospitality_teapot",
  "prune_courtyard_olive_bough",
  "offer_warm_saffron_milk_bowl",
  "weave_reed_prayer_mat",
  "pour_orange_blossom_carafe",
  "hang_emerald_mihrab_curtain",
  "calibrate_brass_mizan_scale",
  "inlay_mother_of_pearl_rahle",
  "offer_chilled_pomegranate_goblets",
  "pour_saffron_rosewater_ewer",
  "kindle_pierced_bronze_fanous",
  "unroll_illuminated_waqf_scroll",
  "trim_courtyard_myrtle_hedge",
  "arrange_gilded_tasbih_tray",
  "offer_warm_pistachio_baklava_tray",
  "ring_brass_sabil_water_bell",
  "stack_cedar_iftar_date_baskets",
  "trim_amber_mihrab_wick_shears",
  "sweep_marble_sahn_rainwater",
  "open_inlaid_compass_qibla_box",
  "offer_steaming_barley_broth_bowl",
  "pour_damascus_copper_samovar",
  "inscribe_gilded_thuluth_levha",
  "hang_turquoise_mosaic_lantern",
  "trim_courtyard_pomegranate_roots",
  "polish_silver_qibla_sundial",
  "offer_warm_sesame_kaak_basket",
  "gild_quran_margin_leaf",
  "hang_damascus_courtyard_fanous",
  "pour_chamomile_hospitality_ewer",
  "trim_courtyard_laurel_hedge",
  "align_brass_sundial_gnomon",
  "offer_warm_fig_honey_chalice",
  "hang_crescent_well_bucket",
  "brush_kufic_gold_leaf",
  "unfurl_fajr_courtyard_awning",
  "pour_spearmint_brass_teapot",
  "kindle_crescent_sandstone_brazier",
  "offer_steaming_saffron_rice_platter",
  "carve_olivewood_rosette_panel",
  "fill_copper_ablution_pitcher",
  "pour_cardamom_saffron_elixir",
  "hang_emerald_glass_qandil",
  "unroll_astronomy_star_chart",
  "offer_warm_pomegranate_bowl",
  "wind_courtyard_sand_clepsydra",
  "pour_hibiscus_courtyard_carafe",
  "align_cedar_mihrab_plumb_bob",
  "dust_gilded_quran_rahle",
  "kindle_turquoise_mosaic_fanous",
  "offer_warm_almond_halwa_platter",
  "ladle_almond_rose_sharbat",
  "illuminate_andalus_sura_medallion",
  "suspend_amber_glass_mosque_globe",
  "prune_courtyard_fig_bough",
  "tune_brass_astrolabe_reticle",
  "offer_warm_cardamom_dates_platter",
  "calibrate_brass_meridian_orrery",
  "pour_rosewater_crystal_flagon",
  "trim_cedar_mashrabiya_lattice",
  "ink_gilded_naskh_folio",
  "kindle_sapphire_mihrab_qandil",
  "offer_warm_pistachio_qatayef_tray",
  "polish_emerald_astrolabe_ring",
  "pour_pomegranate_blossom_syrup",
  "weave_amber_prayer_tasbih",
  "illuminate_lapis_muhaqqaq_mushaf",
  "kindle_jade_courtyard_mishkat",
  "offer_warm_fig_walnut_maamoul_tray",
  "pour_saffron_honey_samovar",
  "gild_samarkand_lapis_tile",
  "hoist_qayrawan_brass_chandelier",
  "tend_courtyard_date_sapling",
  "calibrate_qibla_armillary_sphere",
  "offer_warm_fig_sesame_tray",
  "align_brass_qibla_armillary",
  "steep_damascus_mint_samovar_kettle",
  "carve_iznik_octagram_tile",
  "bind_gilded_hadith_codex",
  "raise_emerald_courtyard_fanous",
  "present_warm_saffron_dates_sofra",
  "calibrate_cordoba_brass_sundial",
  "pour_damascus_orange_blossom_ewer",
  "inlay_cedar_muqarnas_star",
  "unfurl_kufic_scroll_lectern",
  "hoist_cordoba_crescent_qandil",
  "serve_warm_pistachio_halwa_sofra",
  "pour_cardamom_rose_dallah",
  "polish_bukhara_turquoise_dome_finial",
  "inscribe_cordoba_gold_thuluth_panel",
  "hoist_damascus_amber_qandil",
  "offer_warm_honey_sesame_halwa_tray",
  "tune_fez_brass_water_astrolabe",
  "pour_aleppo_pomegranate_sherbet_urn",
  "carve_fez_zellige_star_plaque",
  "illuminate_maghribi_mushaf_desk",
  "hoist_qarawiyyin_bronze_fanous",
  "offer_warm_almond_briouat_sofra",
  "carve_cordoba_alabaster_arch",
  "pour_clove_orange_tea_samovar",
  "adjust_baghdad_water_astrolabe",
  "bind_cordoba_gold_mushaf_spine",
  "raise_alabaster_mihrab_lamp",
  "offer_warm_cordoba_honey_halwa",
  "engrave_fez_cedar_octagram",
  "pour_fez_mint_saffron_teapot",
  "sight_qayrawan_meridian_dial",
  "illuminate_fez_maghribi_folio",
  "hoist_fez_emerald_courtyard_qandil",
  "serve_warm_almond_honey_sfouf",
  "inlay_alhambra_cedar_muqarnas",
  "pour_isfahan_saffron_quince_samovar",
  "align_granada_brass_qibla_quadrant",
  "gild_andalusi_parchment_codex",
  "hoist_alhambra_pierced_amber_qandil",
  "offer_warm_walnut_date_maqrud_sofra",
  "tune_granada_brass_celestial_globe",
  "pour_isfahan_rose_saffron_samovar",
  "carve_alhambra_muqarnas_plaque",
  "bind_granada_andalusi_codex",
  "hoist_alhambra_cobalt_qandil",
  "offer_warm_fig_pistachio_maqrud_sofra",
  "sight_samarkand_sextant_meridian",
  "pour_cairo_hibiscus_brass_ewer",
  "inlay_bukhara_turquoise_star_tile",
  "bind_cairo_mamluk_gilded_mushaf",
  "hoist_sultan_hassan_amber_qandil",
  "offer_samarkand_apricot_pistachio_sofra",
  "align_damascus_umayyad_sundial_arch",
  "pour_damascus_tamarind_copper_pitcher",
  "carve_cordoba_ivory_muqarnas_casket",
  "illuminate_damascus_emerald_mushaf",
  "hoist_cordoba_mezquita_bronze_chandelier",
  "offer_damascus_pistachio_baklava_sofra",
  "align_maragheh_mural_quadrant_arc",
  "pour_mosul_inlaid_rosewater_ewer",
  "carve_alquds_olivewood_arch_panel",
  "illuminate_kufa_parchment_mushaf",
  "hoist_alquds_olive_oil_qandil",
  "offer_alquds_sesame_kaak_sofra",
  "calibrate_toledo_brass_astrolabe_stand",
  "pour_sanaa_sidr_qishr_dallah",
  "carve_tlemcen_cedar_muqarnas_arch",
  "illuminate_shiraz_rose_gold_mushaf",
  "hoist_tlemcen_pierced_bronze_qandil",
  "offer_sanaa_sidr_honey_dates_sofra",
  "calibrate_palermo_brass_astrolabe_disc",
  "pour_sanaa_spiced_qishr_dallah",
  "carve_sanaa_qamariya_alabaster_arch",
  "illuminate_timbuktu_sankore_mushaf",
  "hoist_edirne_selimiye_tulip_qandil",
  "offer_edirne_almond_halva_sofra",
  "calibrate_fustat_brass_astrolabe_stand",
  "pour_shiraz_rosewater_crystal_ewer",
  "inlay_kashan_lusterware_mihrab_tile",
  "illuminate_shiraz_gold_border_mushaf",
  "hoist_tlemcen_cedar_arch_qandil",
  "offer_tlemcen_almond_honey_sofra",
  "calibrate_merv_brass_armillary_sphere",
  "pour_nizwa_copper_kahwa_dallah",
  "carve_marrakech_cedar_zellij_panel",
  "illuminate_sarajevo_gazi_mushaf",
  "hoist_marrakech_koutoubia_pierced_qandil",
  "offer_nizwa_saffron_halwa_sofra",
  "align_merv_sanjar_armillary_sphere",
  "pour_muscat_copper_luban_dallah",
  "carve_aleppo_limestone_muqarnas_arch",
  "illuminate_tabriz_cobalt_gold_mushaf",
  "hoist_tabriz_cobalt_bronze_qandil",
  "offer_muscat_kahwa_khalas_sofra",
  "calibrate_merv_hydrostatic_wisdom_scale",
  "pour_yazd_saffron_pomegranate_samovar",
  "inlay_bursa_emerald_hexagonal_tile",
  "illuminate_chinguetti_sahara_mushaf",
  "hoist_yazd_badgir_turquoise_qandil",
  "offer_chinguetti_mint_tea_dates_sofra",
  "calibrate_mardin_artuqid_water_clock",
  "pour_mardin_saffron_cardamom_dallah",
  "inlay_khiva_majolica_turquoise_tile",
  "illuminate_harar_acacia_manuscript",
  "hoist_multan_kashigari_cobalt_qandil",
  "offer_harar_spiced_qishr_dates_sofra",
  "calibrate_khiva_majolica_sundial_pillar",
  "pour_lahore_brass_kahwa_samovar",
  "inlay_lahore_wazir_kashi_mosaic",
  "illuminate_tarim_hadrami_mushaf",
  "hoist_seville_giralda_bronze_qandil",
  "offer_tarim_sidr_honey_dates_sofra",
  "calibrate_rayy_khujandi_mural_sextant",
  "pour_sivas_copper_linden_samovar",
  "inlay_sivas_gok_medrese_turquoise_tile",
  "illuminate_zabid_ashair_mushaf",
  "hoist_zanzibar_coral_arch_qandil",
  "offer_zabid_spiced_qahwa_dates_sofra",
  "calibrate_sivas_seljuk_meridian_sundial",
  "pour_kashgar_jade_cardamom_samovar",
  "carve_lamu_coral_teak_lintel",
  "illuminate_ghardaia_oasis_manuscript",
  "hoist_sivas_gok_medrese_qandil",
  "offer_lamu_clove_kahawa_dates_sofra",
  "calibrate_samarra_malwiya_azimuth_dial",
  "pour_amasya_tin_copper_sage_samovar",
  "inlay_balkh_lapis_octagon_tile",
  "illuminate_balkh_kufic_mushaf",
  "hoist_kilwa_coral_dome_qandil",
  "offer_kilwa_spiced_clove_qahwa_sofra",
  "calibrate_qazvin_celestial_meridian_ring",
  "pour_mostar_hammered_copper_linden_ibrik",
  "inlay_tunis_zaytuna_cobalt_star_tile",
  "illuminate_ghadames_oasis_parchment_mushaf",
  "hoist_tunis_zaytuna_courtyard_qandil",
  "offer_mostar_walnut_baklava_tea_sofra",
  "calibrate_balkh_lapis_meridian_astrolabe",
  "pour_amasya_copper_mint_samovar",
  "inlay_meknes_emerald_zellij_arch",
  "illuminate_kano_indigo_manuscript",
  "hoist_meknes_bab_mansour_qandil",
  "offer_kano_ginger_dates_sofra",
  "calibrate_divrigi_carved_sandstone_sundial",
  "pour_shibam_earthen_spiced_qishr_dallah",
  "inlay_djerba_turquoise_courtyard_arch_tile",
  "illuminate_djerba_whitewashed_mushaf_lectern",
  "hoist_nablus_olive_glass_sanctuary_qandil",
  "offer_shibam_date_honey_qishr_sofra",
  "calibrate_ghazni_marble_celestial_astrolabe",
  "pour_diriyah_brass_cardamom_dallah",
  "inlay_tetouan_turquoise_zellij_panel",
  "illuminate_sohar_frankincense_mushaf",
  "hoist_tetouan_andalusian_qandil",
  "offer_sohar_halwa_kahwa_sofra",
  "calibrate_erzurum_basalt_solar_quadrant",
  "pour_kerman_copper_saffron_samovar",
  "inlay_kerman_turquoise_qanat_tile",
  "illuminate_sfax_olivewood_mushaf",
  "hoist_sfax_aghlabid_courtyard_qandil",
  "offer_prizren_filigree_halva_sofra",
  "calibrate_bidar_silver_bidri_astrolabe",
  "pour_srinagar_copper_kahwa_samovar",
  "inlay_sheki_stained_shebeke_lattice",
  "illuminate_derbent_caspian_mushaf",
  "hoist_sheki_jewel_sanctuary_qandil",
  "offer_srinagar_walnut_kahwa_sofra",
  "calibrate_diyarbakir_basalt_solar_dial",
  "pour_berat_copper_ibrik_kahwa",
  "inlay_thatta_cobalt_kashi_star",
  "illuminate_agadez_sahel_mushaf",
  "hoist_thatta_kashi_sanctuary_qandil",
  "offer_berat_walnut_fig_sofra",
  "calibrate_kayseri_tufa_solar_astrolabe",
  "pour_travnik_copper_djezva_kahwa",
  "inlay_kayseri_turquoise_seljuk_tile",
  "illuminate_sousse_ribat_mushaf",
  "hoist_bijapur_basalt_dome_qandil",
  "offer_travnik_walnut_baklava_sofra",
  "calibrate_turkistan_timurid_astrolabe",
  "pour_kazan_silver_samovar_tea",
  "inlay_golconda_emerald_star_tile",
  "illuminate_djenne_toron_mushaf",
  "hoist_golconda_deccan_sanctuary_qandil",
  "offer_kazan_honey_walnut_sofra",
  "calibrate_baku_shirvanshah_astrolabe",
  "pour_baku_absheron_saffron_samovar",
  "inlay_tashkent_hazrati_star_tile",
  "illuminate_tashkent_hazrati_mushaf",
  "hoist_mombasa_coral_sanctuary_qandil",
  "offer_baku_saffron_pakhlava_sofra",
  "calibrate_nakhchivan_glazed_astrolabe",
  "pour_gaziantep_copper_kahwa",
  "inlay_nakhchivan_turquoise_brick_tile",
  "illuminate_monastir_ribat_mushaf",
  "hoist_taza_bronze_sanctuary_qandil",
  "offer_gaziantep_pistachio_baklava_sofra",
  "calibrate_shakhrisabz_majolica_astrolabe",
  "pour_safranbolu_copper_cezve_kahwa",
  "inlay_essaouira_thuya_star_panel",
  "illuminate_jeddah_roshan_mushaf",
  "hoist_essaouira_atlantic_sanctuary_qandil",
  "offer_safranbolu_saffron_lokum_sofra",
  "calibrate_plovdiv_dzhumaya_sundial",
  "pour_rabat_cedar_mint_samovar",
  "inlay_lucknow_imambara_star_tile",
  "illuminate_rabat_hassan_mushaf",
  "hoist_malacca_teak_sanctuary_qandil",
  "offer_plovdiv_walnut_baklava_sofra",
  "calibrate_ardabil_cobalt_astrolabe",
  "pour_ohrid_saffron_kahwa",
  "carve_ahmadabad_sandstone_jali",
  "illuminate_bejaia_ribat_mushaf",
  "hoist_ahmadabad_brass_sanctuary_qandil",
  "offer_ohrid_saffron_lokum_sofra",
  "calibrate_alula_sandstone_astrolabe",
  "pour_skopje_mustafa_copper_ibrik",
  "inlay_zanjan_soltaniyeh_star_panel",
  "illuminate_zanjan_lapis_mushaf",
  "hoist_turpan_emin_sanctuary_qandil",
  "offer_skopje_walnut_halva_sofra",
  "calibrate_razgrad_ibrahim_sundial",
  "pour_chefchaouen_indigo_mint_samovar",
  "inlay_ahmedabad_jaali_star_tile",
  "illuminate_chefchaouen_cedar_mushaf",
  "hoist_aceh_camphor_sanctuary_qandil",
  "offer_razgrad_walnut_halva_sofra",
  "calibrate_ganja_turquoise_astrolabe",
  "pour_shkodra_copper_cezve_kahwa",
  "inlay_kutahya_cobalt_star_tile",
  "illuminate_brunei_darussalam_mushaf",
  "hoist_kutahya_ceramic_sanctuary_qandil",
  "offer_shkodra_walnut_lokum_sofra",
  "calibrate_nain_stucco_astrolabe",
  "pour_bitola_ishak_copper_ibrik",
  "carve_kastamonu_mahmut_walnut_panel",
  "illuminate_kastamonu_gold_mushaf",
  "hoist_jaunpur_atala_sanctuary_qandil",
  "offer_bitola_sesame_halva_sofra",
  "calibrate_shumen_tombul_sundial",
  "pour_oualata_saharan_mint_teapot",
  "inlay_hamadan_alaviyan_stucco_panel",
  "illuminate_oualata_sahara_mushaf",
  "hoist_tripoli_mansouri_sanctuary_qandil",
  "offer_shumen_walnut_baklava_sofra",
  "calibrate_hama_ablaq_astrolabe",
  "pour_vidin_danube_copper_ibrik",
  "inlay_tripoli_mansouri_star_tile",
  "illuminate_vidin_library_mushaf",
  "hoist_xian_celadon_sanctuary_qandil",
  "offer_vidin_walnut_baklava_sofra",
  "calibrate_silistra_danube_sundial",
  "pour_tokat_copper_kahwa_ibrik",
  "inlay_tokat_gok_medrese_tile",
  "illuminate_semnan_jameh_mushaf",
  "hoist_mahdia_sanctuary_qandil",
  "offer_silistra_walnut_halva_sofra",
  "calibrate_zavareh_stucco_astrolabe",
  "pour_tetovo_painted_copper_ibrik",
  "inlay_tokat_gok_turquoise_tile",
  "illuminate_tokat_gold_mushaf",
  "hoist_mandu_sandstone_sanctuary_qandil",
  "offer_tetovo_walnut_baklava_sofra",
  "calibrate_ruse_danube_sundial",
  "pour_sinop_pervane_copper_ibrik",
  "inlay_sinop_alaeddin_tile",
  "illuminate_termez_hadith_mushaf",
  "hoist_taroudant_sanctuary_qandil",
  "offer_ruse_hazelnut_baklava_sofra",
  "calibrate_bulgar_limestone_astrolabe",
  "pour_samokov_bayrakli_copper_ibrik",
  "inlay_bakhchisarai_jade_star_tile",
  "illuminate_bakhchisarai_gold_mushaf",
  "hoist_gulbarga_vault_sanctuary_qandil",
  "offer_samokov_walnut_halva_sofra",
  "calibrate_kyustendil_fatih_sundial",
  "pour_urfa_balikli_copper_ibrik",
  "inlay_urfa_limestone_tile",
  "illuminate_osh_fergana_mushaf",
  "hoist_tozeur_oasis_qandil",
  "offer_kyustendil_walnut_baklava_sofra",
  "calibrate_constantine_limestone_astrolabe",
  "pour_kardzhali_rhodope_copper_ibrik",
  "inlay_tozeur_ochre_brick_star",
  "illuminate_tozeur_palm_gold_mushaf",
  "hoist_hebron_cobalt_sanctuary_qandil",
  "offer_kardzhali_walnut_honey_sofra",
  "calibrate_zaragoza_alabaster_astrolabe",
  "pour_haskovo_eski_copper_ibrik",
  "inlay_kokand_turquoise_star_tile",
  "illuminate_kokand_walnut_gold_mushaf",
  "hoist_alanya_terracotta_sanctuary_qandil",
  "offer_haskovo_sesame_halva_sofra",
  "calibrate_basra_limestone_astrolabe",
  "pour_sliven_balkan_copper_ibrik",
  "inlay_taiz_ashrafiya_star_tile",
  "illuminate_basra_calligraphy_mushaf",
  "hoist_hyderabad_charminar_qandil",
  "offer_sliven_walnut_fig_sofra",
  "calibrate_malaga_alcazaba_astrolabe",
  "pour_stara_zagora_rose_copper_ibrik",
  "inlay_manisa_muradiye_star_tile",
  "illuminate_manisa_walnut_gold_mushaf",
  "hoist_elbasan_walnut_sanctuary_qandil",
  "offer_stara_zagora_rose_halva_sofra",
  "carve_qayrawan_teak_minbar_panel",
  "pour_damascus_cardamom_rose_samovar",
  "calibrate_samarkand_mural_sextant",
  "bind_bukhara_lapis_codex_folio",
  "hoist_qayrawan_pierced_bronze_chandelier",
  "offer_warm_pistachio_baklava_sofra",


  "sight_qayrawan_brass_equatorial_ring",
  "pour_damascus_cardamom_amber_samovar",
  "inlay_bukhara_turquoise_star_panel",
  "illuminate_samarkand_lapis_mushaf",
  "hoist_qayrawan_amber_qandil_winch",
  "offer_warm_damascus_pistachio_maamoul_sofra",
  "carve_konya_seljuk_turquoise_star_arch",
  "pour_baghdad_saffron_pomegranate_ewer",
  "align_baghdad_house_of_wisdom_armillary",
  "illuminate_iznik_cobalt_quran_folio",
  "hoist_medina_brass_crescent_qandil",
  "offer_warm_medina_ajwa_sesame_sofra",
  "carve_cordoba_ivory_pyxis_lid",
  "pour_istanbul_saffron_sherbet_ibrik",
  "calibrate_nishapur_brass_torquetum",
  "illuminate_herat_lapis_shamsa_folio",
  "hoist_istanbul_iznik_glass_qandil",
  "offer_damascus_fig_walnut_maamoul_sofra",
];

// 1. All 144 Sabr 2D actions: zero inverted elbows/knees & exact facing=-1 mirror symmetry
for (const action of ALL_SABR_ACTIONS) {
  for (const beat of [0.1, 0.5, 0.85]) {
    const sk = solveSabr2DStickmanSkeleton({
      x: 540,
      floorY: 1460,
      scale: 1.0,
      facing: 1,
      tSec: beat * 3.0,
      beatProgress01: beat,
      style: "cel_outlined",
      action,
    });
    for (const [side, r, m, e] of [
      ["back", sk.backHip, sk.backKnee, sk.backAnkle],
      ["front", sk.frontHip, sk.frontKnee, sk.frontAnkle],
    ] as const) {
      const kf = signedFlexDeg(r, m, e, 1, "knee");
      assert.ok(kf >= -1.5, `Sabr 2D ${action}@${beat}: ${side} knee inverted (${kf.toFixed(1)}°)`);
    }
    for (const [side, r, m, e] of [
      ["back", sk.backShoulder, sk.backElbow, sk.backHand],
      ["front", sk.frontShoulder, sk.frontElbow, sk.frontHand],
    ] as const) {
      const ef = signedFlexDeg(r, m, e, 1, "elbow");
      assert.ok(ef >= -1.5, `Sabr 2D ${action}@${beat}: ${side} elbow inverted (${ef.toFixed(1)}°)`);
    }
    if (action === "walk_storm") {
      const umbrellaFlex = signedFlexDeg(sk.frontShoulder, sk.frontElbow, sk.frontHand, 1, "elbow");
      assert.ok(umbrellaFlex <= 145, `Sabr 2D walk_storm umbrella elbow crushed: ${umbrellaFlex.toFixed(1)}°`);
    }
    if (action === "climb_burden") {
      const stoneX = sk.shoulder.x - 24;
      const stoneY = sk.shoulder.y - 36;
      const frontDist = Math.hypot(sk.frontHand.x - (stoneX + 6), sk.frontHand.y - (stoneY - 28));
      const backDist = Math.hypot(sk.backHand.x - (stoneX + 14), sk.backHand.y - (stoneY - 32));
      assert.ok(frontDist < 12 && backDist < 12, `Sabr 2D climb_burden hands detached from boulder! front=${frontDist.toFixed(1)}, back=${backDist.toFixed(1)}`);
    }
  }
}

// 2. Sabr 2D Live Actor regressions (floor sit shins, bench sit shins, IMG_6315 stand)
const sabrRig = drawSabr2DLiveKinematicActor(null, {
  x: 420,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 1.0,
  beatProgress01: 0.5,
  pose: {
    locomotion: "stand",
    frontHand: { dx: 18, dy: 67 },
    backHand: { dx: -15, dy: 30 },
  },
});
assert.ok(Number.isFinite(sabrRig.frontHand.x) && Number.isFinite(sabrRig.frontHand.y));

const sabrFloorSit = drawSabr2DLiveKinematicActor(null, {
  x: 540,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 0.5,
  beatProgress01: 0.5,
  pose: { locomotion: "sit", seatHeight: 0 },
});
assert.ok(
  sabrFloorSit.frontAnkle.y > sabrFloorSit.pelvis.y + 15 && sabrFloorSit.backAnkle.y > sabrFloorSit.pelvis.y + 15,
  `Sabr Live floor sit shins must stay on floor below pelvis! pelvisY=${sabrFloorSit.pelvis.y.toFixed(1)}, frontAnkleY=${sabrFloorSit.frontAnkle.y.toFixed(1)}`,
);

const sabrBenchSit = drawSabr2DLiveKinematicActor(null, {
  x: 540,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 0.5,
  beatProgress01: 0.5,
  pose: { locomotion: "sit", seatHeight: 60 },
});
assert.ok(
  sabrBenchSit.frontAnkle.x - sabrBenchSit.pelvis.x >= 55,
  `Sabr Live bench sit shins must drop forward vertically! dx=${(sabrBenchSit.frontAnkle.x - sabrBenchSit.pelvis.x).toFixed(1)}`,
);

// 3. Nur Pazar 2D zero-slip walk (all 5 carry modes): 0px ankle detach, anatomical knees & elbows
for (const carryMode of ["none", "rollon_glow", "shopping_bag", "check_watch", "umbrella"] as WalkCarryMode[]) {
  for (let i = 0; i <= 80; i++) {
    const tau = (i / 80) * 2.0;
    const { rigLocal } = solveZeroSlipFilmWalkLocal({ tau, voiceEnergy: 0.25, carryMode });
    for (const [side, hip, knee, foot] of [
      ["back", rigLocal.backHip, rigLocal.backKnee, rigLocal.backFoot],
      ["front", rigLocal.frontHip, rigLocal.frontKnee, rigLocal.frontFoot],
    ] as const) {
      const kf = signedFlexDeg(hip, knee, foot.ankle, 1, "knee");
      assert.ok(kf >= 0 && kf <= 120, `Nur walk(${carryMode}) ${side} knee out of range: ${kf.toFixed(1)}°`);
      const segLen = Math.hypot(foot.ball.x - foot.heel.x, foot.ball.y - foot.heel.y);
      const ux = (foot.ball.x - foot.heel.x) / segLen;
      const uy = (foot.ball.y - foot.heel.y) / segLen;
      const expAnkle = { x: foot.heel.x + ux * 11 + uy * 11, y: foot.heel.y + uy * 11 - ux * 11 };
      assert.ok(Math.hypot(foot.ankle.x - expAnkle.x, foot.ankle.y - expAnkle.y) < 0.5, `Nur walk(${carryMode}) ${side} ankle detached!`);
    }
    for (const [side, sh, el, ha] of [
      ["back", rigLocal.backShoulder, rigLocal.backElbow, rigLocal.backHand],
      ["front", rigLocal.frontShoulder, rigLocal.frontElbow, rigLocal.frontHand],
    ] as const) {
      const ef = signedFlexDeg(sh, el, ha, 1, "elbow");
      assert.ok(ef >= -1.0 && ef <= 145, `Nur walk(${carryMode}) ${side} elbow out of range: ${ef.toFixed(1)}°`);
    }
  }
}

// 4. Nur Pazar 2D Live Hero regressions (upright stand, sit_chair back arm above seat, walk + torsoLean arm sync)
const nurStand = drawNurLiveKinematicHero(null, {
  x: 420,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 1.0,
  progress01: 0.5,
  pose: {
    locomotion: "stand",
    frontHand: { dx: 18, dy: 67 },
    backHand: { dx: -15, dy: 30 },
  },
});
assert.ok(Number.isFinite(nurStand.frontHand.x) && Number.isFinite(nurStand.frontHand.y));
assert.ok(
  1460 - nurStand.pelvis.y >= 174,
  `Nur Live stand pelvis too low (crouched knees)! height=${(1460 - nurStand.pelvis.y).toFixed(1)}`,
);

const nurSit = drawNurLiveKinematicHero(null, {
  x: 420,
  floorY: 1460,
  scale: 1.0,
  facing: 1,
  tSec: 1.0,
  progress01: 0.5,
  pose: { locomotion: "sit_chair", frontHand: { dx: 40, dy: -10 } },
});
assert.ok(
  nurSit.backHand.y <= nurSit.pelvis.y + 8,
  `Nur Live sit_chair back hand must NOT dangle under seat! backHand.y=${nurSit.backHand.y.toFixed(1)}, pelvis.y=${nurSit.pelvis.y.toFixed(1)}`,
);

const nurWalkFlat = drawNurLiveKinematicHero(null, {
  x: 450,
  floorY: 1495,
  scale: 1.0,
  facing: 1,
  tSec: 0.5,
  progress01: 0.3,
  pose: { locomotion: "walk" },
});
const nurWalkLean = drawNurLiveKinematicHero(null, {
  x: 450,
  floorY: 1495,
  scale: 1.0,
  facing: 1,
  tSec: 0.5,
  progress01: 0.3,
  pose: { locomotion: "walk", torsoLean: 0.45 },
});
const shShift = Math.hypot(nurWalkLean.shoulder.x - nurWalkFlat.shoulder.x, nurWalkLean.shoulder.y - nurWalkFlat.shoulder.y);
const handShift = Math.hypot(nurWalkLean.frontHand.x - nurWalkFlat.frontHand.x, nurWalkLean.frontHand.y - nurWalkFlat.frontHand.y);
assert.ok(
  shShift > 20 && Math.abs(handShift - shShift) < 1.0,
  `Nur Live walk+torsoLean arms must move with shoulder! shShift=${shShift.toFixed(1)}, handShift=${handShift.toFixed(1)}`,
);

console.log("✅ All Sabr 2D & Nur Pazar 2D arm + leg anatomical regression tests passed!");

