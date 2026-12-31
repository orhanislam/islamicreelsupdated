import {
  POSE_CHAIN_STRAIN,
  POSE_DUA_RAISED,
  POSE_GIVE_HANDOFF,
  POSE_HEART_HANDS,
  POSE_HUNCHED_BURDEN,
  POSE_KNEEL_TASHAAHUD,
  POSE_RUKU_BOW,
  POSE_SHIELD_BRACE,
  POSE_SIT_READ,
  POSE_STAND_IDLE,
  POSE_SUJOOD,
  POSE_VICTORY_FREE,
  blendPoseRig,
  computeSkeleton,
  solveTwoBoneArmIK,
  type ComputedSkeleton,
  type PoseRig,
} from "./real-action-animator";
import {
  addIdleLife,
  blendLocomotion,
  plantWalkFeet,
  sampleLocomotion,
  sampleOverlapPose,
  samplePoseKeys,
  sampleSmoothTurn,
  type LocomotionSample,
  type PoseKey,
  type XKey,
} from "./sabr-motion-engine";
import { drawTanzilFacelessCharacter } from "./tanzil-vector-style";
import { sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import { getAtmosphereCanvasFactory } from "./noor-atmosphere-engine";

/**
 * SABR STORIES (@sabr.stories4) × SAFIDEEN (@safideenn) CHARACTER RIG ENGINE — 8.1 CINEMATIC MOTION
 *
 * Strictly Salafi Halal 2D Faceless Silhouettes:
 *   - 0 facial features (0 eyes, 0 eyebrows, 0 nose, 0 mouth, 0 ears, 0 fingers)
 *   - 0 female depictions
 *   - Full 2-bone articulated skeleton (`PoseRig` + `computeSkeleton` + `solveTwoBoneArmIK`)
 *   - Driven by `sabr-motion-engine.ts` (C1 Hermite splines, anticipation, overshoot, overlapping follow-through,
 *     calibrated zero-slide locomotion, continuous global `addIdleLife`, and smooth Y-turnaround foreshortening).
 */

export type SabrSafiCharacterSkin =
  | "none"
  | "sabr_rim_lit"
  | "sabr_ivory_glow"
  | "sabr_warm_masjid"
  | "safi_white_thobe";

export type ActorChoreographyId =
  | "none"
  | "kneel_dua_to_sujood"
  | "stand_gaze_spotlight"
  | "stand_dua"
  | "spiral_purification_stand"
  | "two_brothers_salam_handshake"
  | "two_estranged_across_barrier"
  | "two_advising_nasiha"
  | "stack_golden_deeds"
  | "walk_across"
  | "walk_hunched_boulder_to_free"
  | "walk_in_rain_safar_dua"
  | "bridge_across_chasm"
  | "wake_from_bed_to_salah"
  | "turn_from_phone_to_quran"
  | "sit_read_turning_pages"
  | "brace_shield_against_arrows"
  | "strain_and_snap_chains"
  | "catch_falling_leaves"
  | "place_deed_on_mizan"
  | "carry_lantern_walk"
  | "sit_by_hearth"
  | "turn_at_crossroads"
  | "open_lattice_to_dawn"
  | "pour_hospitality_ewer"
  | "walk_and_unlock_arch"
  | "offer_sadaqah_generosity"
  | "knock_mercy_door_open"
  | "calm_anger_sit_sakina"
  | "make_wudu_ablution"
  | "plant_olive_sapling_grow"
  | "guide_brother_with_lantern"
  | "step_through_sanctuary_gate"
  | "ascend_steps_to_light"
  | "plant_olive_nurture"
  | "unroll_mushaf_sanctuary"
  | "two_brothers_lift_burden"
  | "step_onto_prayer_mat_qiyam"
  | "shelter_sapling_in_gale"
  | "ignite_courtyard_brazier"
  | "guard_amanah_chest"
  | "clear_path_waymarker"
  | "lift_and_set_keystone"
  | "pour_charity_water_trough"
  | "open_scholar_chest_light"
  | "clear_harm_from_road"
  | "light_mihrab_hanging_lamp"
  | "offer_dates_and_water"
  | "shield_sapling_from_storm"
  | "two_brothers_share_mushaf"
  | "draw_well_pulley_barakah"
  | "hang_sanctuary_qandil"
  | "measure_sadaqah_grain"
  | "guard_lantern_in_gale"
  | "fold_sajjadah_shukr"
  | "light_tiered_courtyard_lanterns"
  | "unseal_covenant_parchment"
  | "rinse_fountain_serenity"
  | "pour_healing_honey_vessel"
  | "plant_staff_against_gale"
  | "serve_dates_brass_platter"
  | "align_qibla_stone_dial"
  | "place_mushaf_on_rahle_reverence"
  | "draw_water_from_courtyard_well"
  | "two_brothers_exchange_lantern"
  | "sweep_masjid_courtyard_dawn"
  | "pour_hospitality_rosewater"
  | "engrave_astrolabe_meridian"
  | "hoist_sanctuary_beacon_staff"
  | "hang_misbaha_wall_niche"
  | "pour_rosewater_hospitality_ewer"
  | "unroll_masjid_saff_carpet"
  | "two_brothers_share_bread_dates"
  | "raise_lantern_over_stone_bridge"
  | "align_celestial_astrolabe"
  | "tend_courtyard_jasmine_ewer"
  | "balance_just_mizan_scales"
  | "plant_sadaqah_olive_sapling"
  | "unroll_mosque_saff_runner"
  | "hoist_cistern_water_bucket"
  | "arrange_scholar_codices_desk"
  | "two_brothers_share_warm_bread"
  | "polish_mihrab_brass_qandil"
  | "lift_sadaqah_grain_sacks"
  | "lower_water_basin_lantern"
  | "draft_arch_geometry_dividers"
  | "carve_cedar_mihrab_lattice"
  | "pour_saffron_hospitality_tea"
  | "tend_marble_shadirvan_water"
  | "present_orphan_sadaqah_parcel"
  | "unfurl_sanctuary_geometric_banner"
  | "pour_zamzam_copper_ewer_cup"
  | "align_marble_qibla_compass"
  | "two_brothers_pass_zamzam_cup"
  | "serve_imaret_charity_bowl"
  | "calibrate_clepsydra_timepiece"
  | "carve_geometric_cedar_rosette"
  | "prepare_iftar_lantern_table"
  | "carve_cedar_lattice_arch"
  | "fill_sanctuary_oil_cruet"
  | "hang_sabil_water_skin"
  | "unroll_kufic_manuscript_desk"
  | "polish_mihrab_candelabra"
  | "offer_iftar_dates_hospitality"
  | "align_qibla_stone_sundial"
  | "pour_amphora_garden_channel"
  | "share_barley_bowl_hospitality"
  | "kindle_courtyard_beacon_torch"
  | "carve_cedar_arch_star"
  | "pour_well_water_garden"
  | "share_lentil_bowl_hospitality"
  | "hang_archway_star_qandil"
  | "pour_brass_ibrik_ablution"
  | "sculpt_muqarnas_arch_stone"
  | "share_dates_milk_hospitality"
  | "kindle_mihrab_candelabra_lamps"
  | "pour_zamzam_brass_flask"
  | "carve_marble_rosette_medallion"
  | "sight_celestial_brass_astrolabe"
  | "share_warm_charity_bread"
  | "inlay_turquoise_zellige_star"
  | "pour_silver_rosewater_hospitality"
  | "lower_mosque_brass_chandelier"
  | "share_warm_honey_milk_hospitality"
  | "measure_sadaqah_grain_sa"
  | "sight_mason_plumb_archway"
  | "share_honey_milk_hospitality"
  | "polish_courtyard_brass_astrolabe"
  | "kindle_sanctuary_olive_brazier"
  | "water_pomegranate_courtyard_sapling"
  | "share_fig_walnut_hospitality"
  | "carve_sanctuary_sandstone_rosette"
  | "kindle_glazed_ceramic_qandil"
  | "water_courtyard_citrus_sapling"
  | "share_spiced_tea_hospitality"
  | "tend_hanging_sanctuary_qandil"
  | "write_gilded_kufic_manuscript"
  | "draw_sabil_spring_water_cup"
  | "share_cardamom_qahwa_hospitality"
  | "hoist_minaret_courtyard_lantern"
  | "unfold_mushaf_emerald_cloth"
  | "nurture_courtyard_cypress_sapling"
  | "share_mint_tea_hospitality"
  | "kindle_courtyard_brass_mabkhara"
  | "align_marble_qibla_azimuth"
  | "tend_terrace_olive_bough"
  | "share_pomegranate_goblet_hospitality"
  | "weave_sanctuary_reed_mat"
  | "calibrate_sanctuary_mizan_scale"
  | "inlay_pearl_quran_rahle"
  | "share_mint_tea_pistachio_hospitality"
  | "kindle_andalus_bronze_fanous"
  | "unroll_waqf_sanctuary_scroll"
  | "nurture_courtyard_myrtle_planter"
  | "share_warm_kaak_samovar_hospitality"
  | "inscribe_gilded_thuluth_easel"
  | "hang_turquoise_courtyard_qandil"
  | "tend_stone_pomegranate_basin"
  | "share_warm_barley_broth_hospitality"
  | "open_inlaid_qibla_compass_box"
  | "stack_charity_date_baskets_dawn"
  | "trim_amber_mihrab_qandil_wick"
  | "share_chamomile_ewer_hospitality"
  | "gild_mushaf_margin_scriptorium"
  | "hang_damascus_fanous_colonnade"
  | "calibrate_travertine_sundial_meridian"
  | "share_spearmint_tea_hospitality"
  | "gild_kufic_manuscript_desk"
  | "hoist_fajr_shade_canopy"
  | "kindle_sanctuary_hearth_brazier"
  | "share_almond_sharbat_dates_hospitality"
  | "illuminate_shamsa_folio_lectern"
  | "suspend_amber_mishkat_globe"
  | "align_brass_astrolabe_plinth"
  | "share_hibiscus_carafe_hospitality"
  | "turn_sanctuary_sand_clepsydra"
  | "kindle_turquoise_mosaic_fanous"
  | "dust_walnut_sanctuary_rahle"
  | "share_cardamom_elixir_hospitality"
  | "carve_cedar_rosette_easel"
  | "fill_copper_ibriq_fountain"
  | "study_celestial_meridian_chart"
  | "share_pistachio_qatayef_hospitality"
  | "calibrate_sanctuary_brass_orrery"
  | "kindle_sapphire_mihrab_qandil"
  | "inscribe_walnut_naskh_desk"
  | "share_fig_maamoul_pomegranate_hospitality"
  | "weave_amber_tasbih_sanctuary"
  | "kindle_jade_courtyard_mishkat"
  | "illuminate_lapis_muhaqqaq_folio"
  | "share_saffron_honey_figs_hospitality"
  | "gild_lapis_mosaic_easel"
  | "hoist_qayrawan_sanctuary_lamp"
  | "align_walnut_armillary_meridian"
  | "share_saffron_dates_sofra_hospitality"
  | "align_sanctuary_qibla_armillary"
  | "raise_emerald_fanous_courtyard_post"
  | "bind_walnut_hadith_codex_press"
  | "share_pistachio_halwa_sofra_hospitality"
  | "calibrate_sanctuary_cordoba_sundial"
  | "hoist_cordoba_crescent_qandil_crane"
  | "unfurl_cedar_kufic_scroll_lectern"
  | "share_honey_halwa_dallah_hospitality"
  | "polish_bukhara_turquoise_finial_sanctuary"
  | "hoist_damascus_amber_qandil_arch"
  | "inscribe_cordoba_thuluth_sanctuary"
  | "share_almond_briouat_sofra_hospitality"
  | "calibrate_fez_water_astrolabe"
  | "hoist_qarawiyyin_bronze_fanous_winch"
  | "illuminate_maghribi_mushaf_scriptorium"
  | "share_honey_halwa_clove_tea_hospitality"
  | "carve_cordoba_alabaster_sanctuary"
  | "adjust_baghdad_astrolabe_courtyard"
  | "raise_alabaster_mihrab_lantern"
  | "share_fez_almond_sfouf_mint_hospitality"
  | "engrave_fez_cedar_octagram_atelier"
  | "sight_qayrawan_meridian_courtyard"
  | "hoist_fez_emerald_qandil_arch"
  | "share_maqrud_quince_tea_hospitality"
  | "inlay_alhambra_muqarnas_workshop"
  | "align_granada_qibla_quadrant_courtyard"
  | "hoist_alhambra_amber_qandil_arch"
  | "share_maqrud_sofra_hospitality"
  | "calibrate_granada_celestial_globe"
  | "hoist_alhambra_cobalt_qandil_winch"
  | "bind_andalusi_codex_scriptorium"
  | "share_samarkand_apricot_sofra_hospitality"
  | "sight_samarkand_meridian_sextant"
  | "hoist_sultan_hassan_qandil_winch"
  | "gild_cairo_mamluk_codex_desk"
  | "share_pistachio_baklava_cardamom_hospitality"
  | "carve_qayrawan_minbar_workshop"
  | "calibrate_samarkand_sextant_observatory"
  | "hoist_qayrawan_chandelier_sanctuary"
  | "share_damascus_maamoul_sofra_hospitality"
  | "sight_qayrawan_equatorial_ring"
  | "hoist_qayrawan_amber_qandil_pulley"
  | "illuminate_samarkand_lapis_codex"
  | "share_medina_ajwa_saffron_hospitality"
  | "carve_konya_turquoise_star_workshop"
  | "align_baghdad_armillary_observatory"
  | "hoist_medina_crescent_qandil_sanctuary"
  | "share_damascus_maamoul_sherbet_hospitality"
  | "calibrate_nishapur_torquetum_observatory"
  | "hoist_istanbul_iznik_qandil_sanctuary"
  | "illuminate_herat_shamsa_scriptorium"
  | "share_damascus_pistachio_sofra_hospitality"
  | "align_damascus_equatorial_sundial"
  | "hoist_cordoba_mezquita_bronze_winch"
  | "illuminate_damascus_emerald_lectern"
  | "share_alquds_kaak_olive_hospitality"
  | "align_maragheh_quadrant_observatory"
  | "hoist_alquds_olive_qandil_sanctuary"
  | "illuminate_kufa_gold_scriptorium"
  | "share_sanaa_sidr_honey_hospitality"
  | "calibrate_toledo_astrolabe_observatory"
  | "hoist_tlemcen_bronze_qandil_sanctuary"
  | "illuminate_shiraz_rose_scriptorium"
  | "share_edirne_almond_halva_hospitality"
  | "calibrate_palermo_astrolabe_observatory"
  | "hoist_edirne_tulip_qandil_sanctuary"
  | "illuminate_timbuktu_sankore_scriptorium"
  | "share_tlemcen_almond_honey_hospitality"
  | "calibrate_fustat_astrolabe_observatory"
  | "hoist_tlemcen_amber_qandil_arch"
  | "inlay_kashan_lusterware_studio"
  | "share_nizwa_halwa_kahwa_hospitality"
  | "calibrate_merv_armillary_observatory"
  | "hoist_marrakech_koutoubia_qandil_arch"
  | "carve_marrakech_zellij_studio"
  | "share_muscat_kahwa_khalas_hospitality"
  | "align_merv_armillary_observatory"
  | "hoist_tabriz_cobalt_qandil_sanctuary"
  | "illuminate_tabriz_cobalt_scriptorium";

export interface ComputedActorInstance {
  id: string;
  x: number;
  facing: 1 | -1;
  foreshortenX: number;
  rig: PoseRig;
  sk: ComputedSkeleton;
  effScale: number;
  speed01: number;
  wearRobe?: boolean;
  skinOverride?: SabrSafiCharacterSkin;
  isTraveler?: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function foreshortenSkeletonX(
  sk: ComputedSkeleton,
  originX: number,
  signedScaleX: number,
): ComputedSkeleton {
  const fx = (pt: { x: number; y: number }) => ({
    x: originX + (pt.x - originX) * signedScaleX,
    y: pt.y,
  });
  return {
    pelvis: fx(sk.pelvis),
    chest: fx(sk.chest),
    shoulderL: fx(sk.shoulderL),
    shoulderR: fx(sk.shoulderR),
    neck: fx(sk.neck),
    head: fx(sk.head),
    lKnee: fx(sk.lKnee),
    lFoot: fx(sk.lFoot),
    rKnee: fx(sk.rKnee),
    rFoot: fx(sk.rFoot),
    lElbow: fx(sk.lElbow),
    lHand: fx(sk.lHand),
    rElbow: fx(sk.rElbow),
    rHand: fx(sk.rHand),
  };
}

function fillTaperedSegment(
  ctx: any,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  rA: number,
  rB: number,
  fillStyle: any,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(ax, ay, Math.max(rA, rB), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const nx = -dy / len;
  const ny = dx / len;
  const ang = Math.atan2(dy, dx);

  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(ax + nx * rA, ay + ny * rA);
  ctx.lineTo(bx + nx * rB, by + ny * rB);
  ctx.arc(bx, by, rB, ang + Math.PI / 2, ang - Math.PI / 2, true);
  ctx.lineTo(ax - nx * rA, ay - ny * rA);
  ctx.arc(ax, ay, rA, ang - Math.PI / 2, ang + Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws an articulated 2-bone Sabr rim-lit (`sabr_rim_lit`) OR ivory-glow (`sabr_ivory_glow`) character.
 * Features tapered limbs, connected neck, knee-aware trailing robe, and shaded ivory gradient.
 */
export function drawSabrMinimalistFigure(
  ctx: any,
  opts: {
    sk: ComputedSkeleton;
    rig: PoseRig;
    groundY: number;
    scale: number;
    facing: 1 | -1;
    variant: "sabr_rim_lit" | "sabr_ivory_glow";
    rimColor?: string;
    alpha?: number;
    isReflection?: boolean;
    wearRobe?: boolean;
    foreshortenX?: number;
    lightDirX?: number;
  },
): void {
  const { sk, rig, groundY, scale, variant } = opts;
  const isIvory = variant === "sabr_ivory_glow";
  const rim = opts.rimColor || "#F5E6C8";
  const alpha = clamp01(opts.alpha ?? 1);
  const fScale = clamp01(opts.foreshortenX ?? 1);
  const torsoWidthMul = Math.max(0.45, fScale);
  const rimPad = (isIvory ? 1.4 : 0.95) * scale;
  const headR = 20.5 * scale;
  const handR = 5.6 * scale;
  const wearRobe = Boolean(opts.wearRobe);
  const lightDir = (opts.lightDirX ?? 1) >= 0 ? 1 : -1;

  // Cylindrical luminous shader: directional rim-lit charcoal volume for sabr_rim_lit, warm porcelain for ivory_glow
  let fill: any = "#070910";
  let backLimbFill: any = "#040509";
  let rimStyle: any = rim;
  if (isIvory) {
    const g = ctx.createLinearGradient(
      sk.head.x - lightDir * 14 * scale,
      sk.head.y - headR,
      sk.pelvis.x + lightDir * 18 * scale,
      groundY,
    );
    g.addColorStop(0, "#FFFDF7");
    g.addColorStop(0.35, "#F9F0D8");
    g.addColorStop(0.78, "#EDE0BD");
    g.addColorStop(1, "#D8C69A");
    fill = g;
    backLimbFill = "#DFCE9F";
    rimStyle = "rgba(255, 248, 224, 0.92)";
  } else if (!opts.isReflection) {
    const fg = ctx.createLinearGradient(
      sk.pelvis.x - lightDir * 24 * scale,
      sk.head.y,
      sk.pelvis.x + lightDir * 24 * scale,
      sk.pelvis.y,
    );
    fg.addColorStop(0, "#05070C");
    fg.addColorStop(0.55, "#0D1220");
    fg.addColorStop(1, "#222C42");
    fill = fg;
    backLimbFill = "#05070C";

    // True directional cinema rim light: whisper-thin dark occlusion on shadow side, sleek luminous key rim toward lightDir
    const rg = ctx.createLinearGradient(
      sk.pelvis.x - lightDir * 24 * scale,
      sk.head.y,
      sk.pelvis.x + lightDir * 24 * scale,
      sk.pelvis.y,
    );
    rg.addColorStop(0, "rgba(120, 145, 185, 0.05)");
    rg.addColorStop(0.42, "rgba(180, 196, 224, 0.16)");
    rg.addColorStop(0.76, rim);
    rg.addColorStop(1, "rgba(255, 251, 235, 0.84)");
    rimStyle = rg;
  }

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Single fast bounded key-light rim bloom (zero expensive per-segment shadowBlur passes!)
  if (!opts.isReflection) {
    const auraX = sk.chest.x + lightDir * 8 * scale;
    const auraY = sk.chest.y - 12 * scale;
    const auraR = (isIvory ? 115 : 92) * scale;
    const ag = ctx.createRadialGradient(auraX, auraY, 8 * scale, auraX, auraY, auraR);
    ag.addColorStop(0, isIvory ? "rgba(250, 224, 150, 0.32)" : "rgba(245, 230, 200, 0.21)");
    ag.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ag;
    ctx.fillRect(auraX - auraR, auraY - auraR, auraR * 2, auraR * 2);
  }

  const paintPass = (pass: "outer_rim" | "inner_fill") => {
    const isOuter = pass === "outer_rim";
    ctx.shadowBlur = 0;

    const activeStyle = isOuter ? rimStyle : fill;
    const activeBackStyle = isOuter ? rimStyle : backLimbFill;
    const pad = isOuter ? rimPad : 0;

    if (isOuter && !opts.isReflection) {
      ctx.save();
      ctx.translate(lightDir * (isIvory ? 1.3 : 1.45) * scale, -0.85 * scale);
    }

    const drawTaperedLimb = (
      a: { x: number; y: number },
      b: { x: number; y: number },
      c: { x: number; y: number },
      rUpper: number,
      rMid: number,
      rLower: number,
      limbStyle: any,
    ) => {
      fillTaperedSegment(ctx, a.x, a.y, b.x, b.y, rUpper + pad, rMid + pad, limbStyle);
      fillTaperedSegment(ctx, b.x, b.y, c.x, c.y, rMid + pad, rLower + pad, limbStyle);
    };

    const drawNeckAndTorso = () => {
      // Smooth tapered neck bridge so head sits naturally on torso
      fillTaperedSegment(
        ctx,
        sk.neck.x,
        sk.neck.y + 4 * scale,
        sk.head.x,
        sk.head.y + 7 * scale,
        7.8 * scale * torsoWidthMul + pad,
        6.2 * scale * torsoWidthMul + pad,
        activeStyle,
      );

      const dx = sk.neck.x - sk.pelvis.x;
      const dy = sk.neck.y - sk.pelvis.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const topW = 15.8 * scale * torsoWidthMul + pad;
      const midW = 14.2 * scale * torsoWidthMul + pad;
      const botW = (wearRobe ? 27.5 : 16.8) * scale * torsoWidthMul + pad;
      const shDrop = 8.5 * scale;
      const hemY = wearRobe ? Math.min(groundY - 2 * scale, sk.pelvis.y + 74 * scale) : sk.pelvis.y;
      const kneeBias = wearRobe
        ? (((sk.lKnee.x + sk.rKnee.x) * 0.5 - sk.pelvis.x) * 0.35)
        : 0;
      const hemShift = wearRobe ? (rig.robeTrail || 0) * 16 * scale + kneeBias : 0;

      // Sculpted rounded-shoulder torso silhouette (eliminates sharp 90° blocky shoulder & hip corners!)
      ctx.fillStyle = activeStyle;
      ctx.beginPath();
      ctx.moveTo(sk.neck.x - ux * shDrop - nx * topW, sk.neck.y - uy * shDrop - ny * topW);
      ctx.bezierCurveTo(
        sk.neck.x + ux * 2 * scale - nx * (topW * 0.85),
        sk.neck.y + uy * 2 * scale - ny * (topW * 0.85),
        sk.neck.x + ux * 4 * scale + nx * (topW * 0.85),
        sk.neck.y + uy * 4 * scale + ny * (topW * 0.85),
        sk.neck.x - ux * shDrop + nx * topW,
        sk.neck.y - uy * shDrop + ny * topW,
      );
      if (wearRobe && rig.pelvisDrop < 30 && rig.torsoLean < 0.85) {
        ctx.quadraticCurveTo(
          sk.chest.x + nx * midW,
          sk.chest.y,
          sk.pelvis.x + nx * (botW * 0.78),
          sk.pelvis.y,
        );
        ctx.quadraticCurveTo(
          sk.pelvis.x + nx * botW + hemShift,
          hemY,
          sk.pelvis.x - nx * botW + hemShift,
          hemY,
        );
        ctx.quadraticCurveTo(
          sk.chest.x - nx * midW,
          sk.chest.y,
          sk.neck.x - ux * shDrop - nx * topW,
          sk.neck.y - uy * shDrop - ny * topW,
        );
      } else {
        ctx.quadraticCurveTo(
          sk.chest.x + nx * midW,
          sk.chest.y,
          sk.pelvis.x + nx * botW,
          sk.pelvis.y + ny * botW,
        );
        ctx.quadraticCurveTo(
          sk.pelvis.x - ux * 9 * scale,
          sk.pelvis.y - uy * 9 * scale,
          sk.pelvis.x - nx * botW,
          sk.pelvis.y - ny * botW,
        );
        ctx.quadraticCurveTo(
          sk.chest.x - nx * midW,
          sk.chest.y,
          sk.neck.x - ux * shDrop - nx * topW,
          sk.neck.y - uy * shDrop - ny * topW,
        );
      }
      ctx.closePath();
      ctx.fill();
    };

    const drawHead = () => {
      ctx.fillStyle = activeStyle;
      ctx.beginPath();
      ctx.arc(sk.head.x, sk.head.y, headR + pad, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawFoot = (ft: { x: number; y: number }, style: any) => {
      ctx.fillStyle = style;
      ctx.beginPath();
      ctx.ellipse(
        ft.x + opts.facing * 5 * scale * torsoWidthMul,
        ft.y - 2 * scale,
        11.2 * scale * torsoWidthMul + pad * 0.85,
        5.0 * scale + pad * 0.8,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    };

    const drawHand = (ha: { x: number; y: number }, style: any) => {
      ctx.fillStyle = style;
      ctx.beginPath();
      ctx.arc(ha.x, ha.y, handR + pad * 0.8, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBackFootAndHand = () => {
      // Draw back shoe and back hand BEFORE torso so back limbs never punch dark dots onto the front torso!
      drawFoot(sk.lFoot, activeBackStyle);
      drawHand(sk.lHand, activeBackStyle);
    };

    // Strict anatomical back-to-front z-order: back arm + back hand stay BEHIND torso (0% floating hip dot!)
    drawTaperedLimb(sk.shoulderL, sk.lElbow, sk.lHand, 7.6 * scale, 6.2 * scale, 4.8 * scale, activeBackStyle);
    drawTaperedLimb(sk.pelvis, sk.lKnee, sk.lFoot, 8.6 * scale, 6.8 * scale, 4.9 * scale, activeBackStyle);
    drawBackFootAndHand();
    drawTaperedLimb(sk.pelvis, sk.rKnee, sk.rFoot, 8.6 * scale, 6.8 * scale, 4.9 * scale, activeStyle);
    drawFoot(sk.rFoot, activeStyle);
    drawNeckAndTorso();
    drawHead();
    drawTaperedLimb(sk.shoulderR, sk.rElbow, sk.rHand, 7.6 * scale, 6.2 * scale, 4.8 * scale, activeStyle);
    drawHand(sk.rHand, activeStyle);

    // Soft spherical crown & robe-fold specular highlight on inner pass toward light source (zero hard inner stroke arc!)
    if (!isOuter && !opts.isReflection && !isIvory) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(sk.head.x, sk.head.y, headR, 0, Math.PI * 2);
      ctx.clip();
      const specCx = sk.head.x + lightDir * headR * 0.58;
      const specCy = sk.head.y - headR * 0.36;
      const headSpec = ctx.createRadialGradient(specCx, specCy, headR * 0.08, specCx, specCy, headR * 1.05);
      headSpec.addColorStop(0, "rgba(255, 248, 224, 0.24)");
      headSpec.addColorStop(0.52, "rgba(245, 230, 200, 0.07)");
      headSpec.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = headSpec;
      ctx.fillRect(sk.head.x - headR, sk.head.y - headR, headR * 2, headR * 2);
      ctx.restore();

      if (wearRobe && rig.pelvisDrop < 30 && rig.torsoLean < 0.85) {
        const hemY = Math.min(groundY - 4 * scale, sk.pelvis.y + 72 * scale);
        ctx.strokeStyle = "rgba(255, 248, 224, 0.14)";
        ctx.lineWidth = Math.max(1.2, 1.8 * scale);
        ctx.beginPath();
        ctx.moveTo(sk.chest.x + lightDir * 7 * scale, sk.chest.y + 6 * scale);
        ctx.quadraticCurveTo(
          sk.pelvis.x + lightDir * 12 * scale,
          sk.pelvis.y + 26 * scale,
          sk.pelvis.x + lightDir * 18 * scale + (rig.robeTrail || 0) * 14 * scale,
          hemY,
        );
        ctx.stroke();
      }
    }

    if (isOuter && !opts.isReflection) {
      ctx.restore();
    }
  };

  // Grounded ambient-occlusion contact shadow directly beneath feet/knees
  if (!opts.isReflection) {
    const aoX = (sk.lFoot.x + sk.rFoot.x) * 0.5;
    const aoY = Math.max(groundY - 1 * scale, Math.max(sk.lFoot.y, sk.rFoot.y));
    const aoRx = Math.max(32 * scale, Math.abs(sk.lFoot.x - sk.rFoot.x) * 0.65 + 22 * scale);
    const aoRy = 9.5 * scale;
    ctx.save();
    ctx.translate(aoX, aoY);
    ctx.scale(1, aoRy / aoRx);
    const aog = ctx.createRadialGradient(0, 0, 2, 0, 0, aoRx);
    aog.addColorStop(0, "rgba(0, 0, 0, 0.56)");
    aog.addColorStop(0.55, "rgba(0, 0, 0, 0.24)");
    aog.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aog;
    ctx.beginPath();
    ctx.arc(0, 0, aoRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  paintPass("outer_rim");
  paintPass("inner_fill");

  ctx.restore();
}

let sharedReflectionCanvas: any = null;

/**
 * Draws a soft glossy vertical reflection of a Sabr silhouette onto a dark polished floor (`groundY`).
 * Uses a reusable 1080x260 offscreen buffer + `destination-in` alpha dissolve so limb joints never
 * double-stack as translucent x-ray circles and zero dark horizontal fade stripe ever bands the floor.
 */
export function drawSabrFloorReflection(
  ctx: any,
  groundY: number,
  drawCallback: (targetCtx?: any) => void,
  opacity = 0.24,
): void {
  const reflH = 260;
  const factory = getAtmosphereCanvasFactory();
  if (factory) {
    if (!sharedReflectionCanvas) {
      sharedReflectionCanvas = factory(1080, reflH);
    }
    const rCtx = sharedReflectionCanvas.getContext("2d");
    rCtx.save();
    rCtx.setTransform(1, 0, 0, 1, 0, 0);
    rCtx.globalCompositeOperation = "source-over";
    rCtx.globalAlpha = 1;
    rCtx.clearRect(0, 0, 1080, reflH);

    // Draw full-opacity inverted character into reflection space (y=0 sits right at groundY)
    rCtx.save();
    rCtx.translate(0, 3);
    rCtx.scale(1, -0.52);
    rCtx.translate(0, -groundY);
    drawCallback(rCtx);
    rCtx.restore();

    // Smoothly dissolve reflection alpha to 0% vertically using destination-in mask (0% floor banding!)
    rCtx.globalCompositeOperation = "destination-in";
    const mask = rCtx.createLinearGradient(0, 0, 0, 215);
    mask.addColorStop(0, "rgba(255,255,255,0.92)");
    mask.addColorStop(0.22, "rgba(255,255,255,0.62)");
    mask.addColorStop(0.62, "rgba(255,255,255,0.16)");
    mask.addColorStop(1, "rgba(255,255,255,0)");
    rCtx.fillStyle = mask;
    rCtx.fillRect(0, 0, 1080, reflH);
    rCtx.restore();

    ctx.save();
    ctx.globalAlpha *= clamp01(opacity);
    ctx.drawImage(sharedReflectionCanvas, 0, groundY);
    ctx.restore();
    return;
  }

  // Fallback when no offscreen factory is provided (clipped cleanly with zero hard bottom dark band)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, groundY + 1, 1080, 220);
  ctx.clip();
  ctx.translate(0, groundY + 3);
  ctx.scale(1, -0.52);
  ctx.translate(0, -groundY);
  ctx.globalAlpha *= clamp01(opacity * 0.78);
  drawCallback(ctx);
  ctx.restore();
}

/**
 * Draws a `@sabr.stories4` Thumbnail 4 style Muslim brother wearing modest everyday clothing
 * (dark jacket/shirt, beige trousers, flat dark shoes, black kufi, clean dark chin beard silhouette,
 * ZERO facial features).
 */
export function drawSabrWarmJacketBrother(
  ctx: any,
  opts: {
    sk: ComputedSkeleton;
    rig: PoseRig;
    groundY: number;
    scale: number;
    facing: 1 | -1;
  },
): void {
  const { sk, scale, facing, groundY } = opts;
  const jacketHi = "#273044";
  const jacket = "#171C28";
  const jacketShade = "#0D111A";
  const trouserHi = "#C9B18D";
  const trouser = "#B59C79";
  const trouserShade = "#8F7858";
  const skin = "#E2B68E";
  const skinShade = "#C7966D";
  const kufi = "#11141C";
  const shoe = "#1B1E28";

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft feathered radial contact shadow on the crimson saf carpet
  ctx.save();
  ctx.translate(sk.pelvis.x, groundY + 4 * scale);
  ctx.scale(1, 0.22);
  const shG = ctx.createRadialGradient(0, 0, 4 * scale, 0, 0, 52 * scale);
  shG.addColorStop(0, "rgba(18, 6, 4, 0.42)");
  shG.addColorStop(0.65, "rgba(18, 6, 4, 0.16)");
  shG.addColorStop(1, "rgba(18, 6, 4, 0)");
  ctx.fillStyle = shG;
  ctx.beginPath();
  ctx.arc(0, 0, 52 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const drawLeg = (knee: { x: number; y: number }, foot: { x: number; y: number }, isFront: boolean) => {
    const legGrad = ctx.createLinearGradient(
      sk.pelvis.x - facing * 12 * scale,
      sk.pelvis.y,
      sk.pelvis.x + facing * 12 * scale,
      foot.y,
    );
    legGrad.addColorStop(0, isFront ? trouserShade : "#7C674B");
    legGrad.addColorStop(0.6, isFront ? trouser : trouserShade);
    legGrad.addColorStop(1, isFront ? trouserHi : trouser);
    fillTaperedSegment(ctx, sk.pelvis.x, sk.pelvis.y, knee.x, knee.y, 10.2 * scale, 8.0 * scale, legGrad);
    fillTaperedSegment(ctx, knee.x, knee.y, foot.x, foot.y, 8.0 * scale, 6.0 * scale, legGrad);

    ctx.fillStyle = shoe;
    ctx.beginPath();
    ctx.ellipse(foot.x + facing * 6 * scale, foot.y - 1 * scale, 13 * scale, 5.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawArm = (sh: { x: number; y: number }, el: { x: number; y: number }, ha: { x: number; y: number }, col: any) => {
    fillTaperedSegment(ctx, sh.x, sh.y, el.x, el.y, 8.2 * scale, 6.6 * scale, col);
    fillTaperedSegment(ctx, el.x, el.y, ha.x, ha.y, 6.6 * scale, 5.1 * scale, col);

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(ha.x, ha.y, 6.6 * scale, 0, Math.PI * 2);
    ctx.fill();
  };

  drawArm(sk.shoulderL, sk.lElbow, sk.lHand, jacketShade);
  drawLeg(sk.lKnee, sk.lFoot, false);
  drawLeg(sk.rKnee, sk.rFoot, true);

  const dx = sk.neck.x - sk.pelvis.x;
  const dy = sk.neck.y - sk.pelvis.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const topW = 18.5 * scale;
  const botW = 20.5 * scale;
  const shDrop = 8.5 * scale;

  const torsoG = ctx.createLinearGradient(
    sk.chest.x - facing * 22 * scale,
    sk.neck.y,
    sk.chest.x + facing * 22 * scale,
    sk.pelvis.y,
  );
  torsoG.addColorStop(0, jacketShade);
  torsoG.addColorStop(0.55, jacket);
  torsoG.addColorStop(1, jacketHi);

  // Rounded anatomical jacket torso (zero harsh boxy corners!)
  ctx.fillStyle = torsoG;
  ctx.beginPath();
  ctx.moveTo(sk.neck.x - ux * shDrop - nx * topW, sk.neck.y - uy * shDrop - ny * topW);
  ctx.bezierCurveTo(
    sk.neck.x + ux * 2 * scale - nx * (topW * 0.85),
    sk.neck.y + uy * 2 * scale - ny * (topW * 0.85),
    sk.neck.x + ux * 4 * scale + nx * (topW * 0.85),
    sk.neck.y + uy * 4 * scale + ny * (topW * 0.85),
    sk.neck.x - ux * shDrop + nx * topW,
    sk.neck.y - uy * shDrop + ny * topW,
  );
  ctx.quadraticCurveTo(sk.chest.x + nx * (topW * 1.02), sk.chest.y, sk.pelvis.x + nx * botW, sk.pelvis.y + ny * botW);
  ctx.quadraticCurveTo(sk.pelvis.x - ux * 6 * scale, sk.pelvis.y - uy * 6 * scale, sk.pelvis.x - nx * botW, sk.pelvis.y - ny * botW);
  ctx.quadraticCurveTo(sk.chest.x - nx * (topW * 1.02), sk.chest.y, sk.neck.x - ux * shDrop - nx * topW, sk.neck.y - uy * shDrop - ny * topW);
  ctx.closePath();
  ctx.fill();

  // Warm overhead sanctuary rim glint along jacket shoulder facing the mosque arch
  ctx.strokeStyle = "rgba(255, 228, 168, 0.22)";
  ctx.lineWidth = Math.max(1.2, 1.8 * scale);
  ctx.beginPath();
  ctx.moveTo(sk.neck.x - ux * 3 * scale + facing * topW * 0.72, sk.neck.y - uy * 3 * scale);
  ctx.quadraticCurveTo(
    sk.chest.x + facing * topW * 0.96,
    sk.chest.y,
    sk.pelvis.x + facing * botW * 0.92,
    sk.pelvis.y,
  );
  ctx.stroke();

  fillTaperedSegment(ctx, sk.neck.x, sk.neck.y + 4 * scale, sk.head.x, sk.head.y + 8 * scale, 7 * scale, 5.5 * scale, skinShade);

  const hr = 22.0 * scale;
  const headG = ctx.createRadialGradient(
    sk.head.x + facing * hr * 0.25,
    sk.head.y - hr * 0.25,
    hr * 0.12,
    sk.head.x,
    sk.head.y,
    hr,
  );
  headG.addColorStop(0, "#EFC6A0");
  headG.addColorStop(0.65, skin);
  headG.addColorStop(1, skinShade);
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.arc(sk.head.x, sk.head.y, hr, 0, Math.PI * 2);
  ctx.fill();

  // Clean contoured dark beard silhouette (0 facial features)
  ctx.fillStyle = "#1D1917";
  ctx.beginPath();
  ctx.arc(sk.head.x + facing * 1.5 * scale, sk.head.y + 2.5 * scale, hr * 0.95, 0.20, Math.PI - 0.20);
  ctx.fill();

  // Softly domed black kufi cap with warm lantern highlight
  const kufiG = ctx.createLinearGradient(sk.head.x - hr, sk.head.y - hr, sk.head.x + hr, sk.head.y - hr * 0.4);
  kufiG.addColorStop(0, "#0D1017");
  kufiG.addColorStop(0.6, kufi);
  kufiG.addColorStop(1, "#2A3142");
  ctx.fillStyle = kufiG;
  ctx.beginPath();
  ctx.roundRect(
    sk.head.x - hr * 0.92,
    sk.head.y - hr * 1.14,
    hr * 1.84,
    hr * 0.66,
    [11 * scale, 11 * scale, 3 * scale, 3 * scale],
  );
  ctx.fill();

  drawArm(sk.shoulderR, sk.rElbow, sk.rHand, torsoG);

  ctx.restore();
}

/**
 * Draws the iconic `@safideenn` Thumbnail 1 & 2 believer in soft 2.5D cylindrical-shaded white thobe
 * and white kufi, gently illuminated by top golden spotlight (back / 3-quarter faceless contemplation).
 */
export function drawSafiDeenWhiteThobeBeliever(
  ctx: any,
  opts: {
    cx: number;
    groundY: number;
    scale: number;
    tSec: number;
    headTiltRad?: number;
    alpha?: number;
  },
): void {
  const { cx, groundY, scale, tSec } = opts;
  const breath = Math.sin(tSec * 2.15) * 2.2 * scale;
  const sway = Math.sin(tSec * 1.15 + 0.5) * 1.4 * scale;
  const tilt = (opts.headTiltRad ?? -0.08) + Math.sin(tSec * 1.38 + 1.1) * 0.02;
  const h = 235 * scale;

  ctx.save();
  ctx.globalAlpha *= clamp01(opts.alpha ?? 1);
  ctx.translate(cx + sway, groundY);

  const shGrad = ctx.createRadialGradient(0, 4 * scale, 8 * scale, 0, 4 * scale, 72 * scale);
  shGrad.addColorStop(0, "rgba(8, 12, 22, 0.55)");
  shGrad.addColorStop(1, "rgba(8, 12, 22, 0)");
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4 * scale, 72 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const robeGrad = ctx.createLinearGradient(-46 * scale, -h * 0.8, 46 * scale, 0);
  robeGrad.addColorStop(0, "#CBD3E1");
  robeGrad.addColorStop(0.28, "#F8F7F2");
  robeGrad.addColorStop(0.55, "#FFFDF8");
  robeGrad.addColorStop(0.84, "#E2E7F0");
  robeGrad.addColorStop(1, "#B8C2D4");

  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-26 * scale, -h + 52 * scale + breath);
  ctx.quadraticCurveTo(0, -h + 44 * scale + breath, 26 * scale, -h + 52 * scale + breath);
  ctx.quadraticCurveTo(44 * scale, -h * 0.45, 48 * scale, 0);
  ctx.quadraticCurveTo(0, 7 * scale, -48 * scale, 0);
  ctx.quadraticCurveTo(-44 * scale, -h * 0.45, -26 * scale, -h + 52 * scale + breath);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 245, 206, 0.72)";
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.moveTo(-26 * scale, -h + 52 * scale + breath);
  ctx.quadraticCurveTo(0, -h + 44 * scale + breath, 26 * scale, -h + 52 * scale + breath);
  ctx.stroke();

  ctx.fillStyle = "#B89B7C";
  ctx.fillRect(-9 * scale, -h + 34 * scale + breath, 18 * scale, 18 * scale);

  const hy = -h + 18 * scale + breath + tilt * 6 * scale;
  const hr = 24 * scale;
  const headGrad = ctx.createRadialGradient(0, hy - 8 * scale, 4 * scale, 0, hy, hr);
  headGrad.addColorStop(0, "#E5C19B");
  headGrad.addColorStop(0.7, "#C89B74");
  headGrad.addColorStop(1, "#9E7554");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, hy, hr, 0, Math.PI * 2);
  ctx.fill();

  const kufiGrad = ctx.createLinearGradient(-hr, hy - hr, hr, hy);
  kufiGrad.addColorStop(0, "#E2E8F0");
  kufiGrad.addColorStop(0.5, "#FFFFFF");
  kufiGrad.addColorStop(1, "#CBD5E1");
  ctx.fillStyle = kufiGrad;
  ctx.strokeStyle = "rgba(255, 244, 198, 0.78)";
  ctx.lineWidth = 1.6 * scale;
  ctx.beginPath();
  ctx.arc(0, hy - 3 * scale, hr * 0.98, Math.PI * 1.05, -Math.PI * 0.05);
  ctx.quadraticCurveTo(0, hy - 6 * scale, -hr * 0.96, hy - 3 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawGoldDeedStackBesideActor(
  ctx: any,
  stackX: number,
  groundY: number,
  labelsBg: string[],
  p: number,
) {
  const safeLabels =
    labelsBg.length > 0
      ? labelsBg.map((l) => sanitizeCanvasCyrillicLabel(l, 14).toUpperCase()).filter(Boolean)
      : ["НАМАЗ", "ПОСТ", "САДАКА"];

  const cols = 3;
  const bw = 96;
  const bh = 40;
  const gap = 8;
  const totalBricks = 9;
  const dropP = smoothstep(clamp01((p - 0.15) / 0.6));

  const paintStack = (isReflection: boolean, c: any = ctx) => {
    for (let i = 0; i < totalBricks; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = stackX + col * (bw + gap);
      let by = groundY - bh - row * (bh + 6);
      if (i === totalBricks - 1) {
        by -= (1 - dropP) * 58;
      }

      const g = c.createLinearGradient(bx, by, bx + bw, by + bh);
      g.addColorStop(0, "#FFF3B8");
      g.addColorStop(0.35, "#E8B743");
      g.addColorStop(0.75, "#B7811E");
      g.addColorStop(1, "#F6CF69");

      c.save();
      if (!isReflection) {
        c.shadowColor = "rgba(245, 199, 107, 0.35)";
        c.shadowBlur = 12;
      }
      c.fillStyle = g;
      c.strokeStyle = "#FFF7D6";
      c.lineWidth = 1.6;
      c.beginPath();
      c.roundRect(bx, by, bw, bh, 5);
      c.fill();
      c.stroke();
      c.shadowBlur = 0;

      const label = safeLabels[i % safeLabels.length] || "ДОБРО";
      c.fillStyle = "#3E2606";
      c.font = '900 15px "SalafiDisplay", "DejaVu Sans", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(label, bx + bw / 2, by + bh / 2 + 1, bw - 10);
      c.restore();
    }
  };

  // Warm golden light pool reflected under stacked deed bricks
  ctx.save();
  ctx.translate(stackX + 148, groundY + 14);
  ctx.scale(1, 0.24);
  const goldPool = ctx.createRadialGradient(0, 0, 12, 0, 0, 225);
  goldPool.addColorStop(0, "rgba(248, 208, 108, 0.24)");
  goldPool.addColorStop(0.55, "rgba(218, 165, 52, 0.08)");
  goldPool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = goldPool;
  ctx.beginPath();
  ctx.arc(0, 0, 225, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawSabrFloorReflection(ctx, groundY, (rCtx) => paintStack(true, rCtx || ctx), 0.24);
  paintStack(false, ctx);
}

/**
 * Pure skeleton sampler for ANY `ActorChoreographyId`, driving every action via
 * `sabr-motion-engine.ts` (`PoseKey[]`, `sampleOverlapPose`, `sampleLocomotion`, `blendLocomotion`,
 * `addIdleLife`, `sampleSmoothTurn`). Shared directly between renderer and 60fps smoothness tests!
 */
export function computeChoreographySkeletons(
  choreography: ActorChoreographyId,
  params: {
    cx: number;
    groundY: number;
    p: number;
    tSec: number;
    shotDurSec?: number;
    skin?: SabrSafiCharacterSkin;
    scale?: number;
    extraState?: { carX?: number; orbYOffset?: number; impactPulse?: number; cuePulse?: number };
  },
): ComputedActorInstance[] {
  const { cx, groundY, tSec } = params;
  const p = clamp01(params.p);
  const shotDurSec = Math.max(0.4, params.shotDurSec ?? 3.5);
  const scale = params.scale ?? 1.18;
  const skin = params.skin ?? "sabr_rim_lit";

  if (choreography === "none") return [];

  // 1. Kneel Dua -> Ruku -> Sujood (with inhale anticipation & overshoot settle)
  if (choreography === "kneel_dua_to_sujood") {
    const kneelDua: PoseRig = {
      ...POSE_KNEEL_TASHAAHUD,
      torsoLean: -0.04,
      headTilt: -0.24,
      lShoulder: 0.78,
      lElbow: 1.12,
      rShoulder: 0.96,
      rElbow: 1.16,
    };
    const kneelInhale: PoseRig = {
      ...kneelDua,
      torsoLean: -0.08,
      headTilt: -0.28,
      lShoulder: 0.86,
      lElbow: 1.24,
      rShoulder: 1.04,
      rElbow: 1.28,
      breath: 2.2,
    };
    const anticipateBow: PoseRig = {
      ...kneelDua,
      pelvisDrop: kneelDua.pelvisDrop - 3,
      torsoLean: -0.1,
      headTilt: -0.22,
    };
    const kneelMidBow: PoseRig = {
      ...POSE_KNEEL_TASHAAHUD,
      pelvisDrop: 54,
      pelvisShiftX: -16,
      torsoLean: 0.96,
      headTilt: 0.04,
      lHip: 0.84,
      lKnee: 2.38,
      rHip: 0.92,
      rKnee: 2.44,
      lShoulder: 0.52,
      lElbow: 0.82,
      rShoulder: 0.64,
      rElbow: 0.86,
    };
    const sujoodOver: PoseRig = {
      ...POSE_SUJOOD,
      pelvisDrop: POSE_SUJOOD.pelvisDrop,
      torsoLean: POSE_SUJOOD.torsoLean + 0.02,
      rElbow: POSE_SUJOOD.rElbow + 0.04,
    };
    const keys: PoseKey[] = [
      { p: 0.0, pose: kneelDua },
      { p: 0.28, pose: kneelInhale },
      { p: 0.48, pose: anticipateBow },
      { p: 0.68, pose: kneelMidBow },
      { p: 0.86, pose: sujoodOver },
      { p: 0.94, pose: POSE_SUJOOD, hold: true },
      { p: 1.0, pose: POSE_SUJOOD },
    ];
    const rig = addIdleLife(sampleOverlapPose(keys, p), tSec, 0.35);
    const effScale = scale * 1.16;
    const x = cx - 24;
    return [
      {
        id: "kneel_believer",
        x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(x, groundY, effScale, 1, rig),
        effScale,
        speed01: 0,
      },
    ];
  }

  // 2. Two brothers walk toward center, settle, and clasp hands in Salam
  if (choreography === "two_brothers_salam_handshake") {
    const effScale = scale * 1.12;
    const xKeysA: XKey[] = [
      { p: 0.0, x: cx - 175 },
      { p: 0.52, x: cx - 72 },
      { p: 1.0, x: cx - 72 },
    ];
    const xKeysB: XKey[] = [
      { p: 0.0, x: cx + 175 },
      { p: 0.52, x: cx + 72 },
      { p: 1.0, x: cx + 72 },
    ];
    const locoA = sampleLocomotion(xKeysA, p, shotDurSec, effScale, 1);
    const locoB = sampleLocomotion(xKeysB, p, shotDurSec, effScale, -1);

    const upperKeys: PoseKey[] = [
      { p: 0.0, pose: POSE_STAND_IDLE },
      { p: 0.42, pose: POSE_STAND_IDLE },
      { p: 0.52, pose: { ...POSE_STAND_IDLE, torsoLean: -0.02, headTilt: -0.04 } },
      { p: 0.68, pose: POSE_GIVE_HANDOFF },
      { p: 0.88, pose: { ...POSE_GIVE_HANDOFF, breath: 1.6 }, hold: true },
      { p: 1.0, pose: POSE_GIVE_HANDOFF },
    ];
    const baseUpperA = sampleOverlapPose(upperKeys, p);
    const baseUpperB = sampleOverlapPose(upperKeys, p);

    let rigA = blendLocomotion(baseUpperA, locoA);
    let rigB = blendLocomotion(baseUpperB, locoB);
    const armBlendW = smoothstep((p - 0.42) / 0.12);
    if (armBlendW > 0.001) {
      rigA = {
        ...rigA,
        rShoulder: lerp(rigA.rShoulder, baseUpperA.rShoulder, armBlendW),
        rElbow: lerp(rigA.rElbow, baseUpperA.rElbow, armBlendW),
      };
      rigB = {
        ...rigB,
        rShoulder: lerp(rigB.rShoulder, baseUpperB.rShoulder, armBlendW),
        rElbow: lerp(rigB.rElbow, baseUpperB.rElbow, armBlendW),
      };
    }
    rigA = addIdleLife(rigA, tSec, 0.85);
    rigB = addIdleLife(rigB, tSec, 0.85);

    // Smooth IK clasp convergence in [0.46 .. 0.70]
    const handX = cx;
    const handY = groundY - 122 * (effScale / (1.18 * 1.12));
    const ikBlend = smoothstep((p - 0.46) / 0.24);
    if (ikBlend > 0.001) {
      const lerpAngle = (from: number, to: number, t: number) =>
        from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * t;
      const preSkA = computeSkeleton(locoA.x, groundY, effScale, 1, rigA);
      const ikA = solveTwoBoneArmIK({
        shoulderWorld: preSkA.shoulderR,
        targetWorldX: handX,
        targetWorldY: handY,
        renderedScale: effScale,
        facing: 1,
      });
      rigA = {
        ...rigA,
        rShoulder: lerpAngle(rigA.rShoulder, ikA.shoulderAngle, ikBlend),
        rElbow: lerp(rigA.rElbow, ikA.elbowBend, ikBlend),
      };

      const preSkB = computeSkeleton(locoB.x, groundY, effScale, -1, rigB);
      const ikB = solveTwoBoneArmIK({
        shoulderWorld: preSkB.shoulderR,
        targetWorldX: handX,
        targetWorldY: handY,
        renderedScale: effScale,
        facing: -1,
      });
      rigB = {
        ...rigB,
        rShoulder: lerpAngle(rigB.rShoulder, ikB.shoulderAngle, ikBlend),
        rElbow: lerp(rigB.rElbow, ikB.elbowBend, ikBlend),
      };
    }

    rigA = plantWalkFeet(rigA, locoA, effScale);
    rigB = plantWalkFeet(rigB, locoB, effScale);

    return [
      {
        id: "brother_a",
        x: locoA.x,
        facing: 1,
        foreshortenX: 1,
        rig: rigA,
        sk: computeSkeleton(locoA.x, groundY, effScale, 1, rigA),
        effScale,
        speed01: locoA.speed01,
        skinOverride: "sabr_warm_masjid",
      },
      {
        id: "brother_b",
        x: locoB.x,
        facing: -1,
        foreshortenX: 1,
        rig: rigB,
        sk: computeSkeleton(locoB.x, groundY, effScale, -1, rigB),
        effScale,
        speed01: locoB.speed01,
        skinOverride: "sabr_warm_masjid",
      },
    ];
  }

  // 3. Two estranged brothers slowly turn inward across barrier & step together
  if (choreography === "two_estranged_across_barrier") {
    const effScale = scale * 1.12;
    const locoL = sampleLocomotion(
      [
        { p: 0.0, x: cx - 148 },
        { p: 0.45, x: cx - 148 },
        { p: 0.88, x: cx - 86 },
        { p: 1.0, x: cx - 86 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const locoR = sampleLocomotion(
      [
        { p: 0.0, x: cx + 148 },
        { p: 0.45, x: cx + 148 },
        { p: 0.88, x: cx + 86 },
        { p: 1.0, x: cx + 86 },
      ],
      p,
      shotDurSec,
      effScale,
      -1,
    );

    const sadPose: PoseRig = {
      ...POSE_STAND_IDLE,
      torsoLean: 0.14,
      headTilt: 0.32,
      rShoulder: 0.08,
      lShoulder: -0.08,
    };
    const reachPose: PoseRig = { ...POSE_GIVE_HANDOFF, headTilt: 0.02 };
    const poseKeys: PoseKey[] = [
      { p: 0.0, pose: sadPose },
      { p: 0.25, pose: sadPose },
      { p: 0.39, pose: { ...POSE_STAND_IDLE, headTilt: 0.05 } },
      { p: 0.56, pose: POSE_STAND_IDLE },
      { p: 0.82, pose: reachPose },
      { p: 0.94, pose: reachPose, hold: true },
      { p: 1.0, pose: reachPose },
    ];
    const basePose = sampleOverlapPose(poseKeys, p);
    let rigL = blendLocomotion(basePose, locoL);
    let rigR = blendLocomotion(basePose, locoR);
    const armBlendW = smoothstep((p - 0.65) / 0.12);
    if (armBlendW > 0.001) {
      rigL = {
        ...rigL,
        rShoulder: lerp(rigL.rShoulder, basePose.rShoulder, armBlendW),
        rElbow: lerp(rigL.rElbow, basePose.rElbow, armBlendW),
      };
      rigR = {
        ...rigR,
        rShoulder: lerp(rigR.rShoulder, basePose.rShoulder, armBlendW),
        rElbow: lerp(rigR.rElbow, basePose.rElbow, armBlendW),
      };
    }
    rigL = plantWalkFeet(addIdleLife(rigL, tSec, 0.8), locoL, effScale);
    rigR = plantWalkFeet(addIdleLife(rigR, tSec, 0.8), locoR, effScale);

    const turnL = sampleSmoothTurn(-1, 1, p, 0.26, 0.44);
    const turnR = sampleSmoothTurn(1, -1, p, 0.26, 0.44);
    const tTurn = clamp01((p - 0.26) / 0.18);
    const signedL = -(1 - 2 * smoothstep(tTurn));
    const signedR = 1 - 2 * smoothstep(tTurn);

    const skL = foreshortenSkeletonX(computeSkeleton(locoL.x, groundY, effScale, 1, rigL), locoL.x, signedL);
    const skR = foreshortenSkeletonX(computeSkeleton(locoR.x, groundY, effScale, 1, rigR), locoR.x, signedR);

    return [
      {
        id: "estranged_left",
        x: locoL.x,
        facing: turnL.facing,
        foreshortenX: turnL.foreshortenX,
        rig: rigL,
        sk: skL,
        effScale,
        speed01: locoL.speed01,
        skinOverride: "sabr_rim_lit",
        wearRobe: false,
      },
      {
        id: "estranged_right",
        x: locoR.x,
        facing: turnR.facing,
        foreshortenX: turnR.foreshortenX,
        rig: rigR,
        sk: skR,
        effScale,
        speed01: locoR.speed01,
        skinOverride: "sabr_rim_lit",
        wearRobe: true,
      },
    ];
  }

  // 4. Golden deeds stack placement (soft crouch/extend/settle loop)
  if (choreography === "stack_golden_deeds") {
    const effScale = scale * 1.15;
    const x = cx - 142;
    const standReady: PoseRig = { ...POSE_STAND_IDLE, torsoLean: 0.08, headTilt: 0.12 };
    const reachDeed: PoseRig = { ...POSE_GIVE_HANDOFF, torsoLean: 0.16, rShoulder: 1.24, rElbow: 0.34 };
    const rig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: standReady },
          { p: 0.18, pose: { ...standReady, torsoLean: -0.02, pelvisDrop: 4 } },
          { p: 0.52, pose: reachDeed },
          { p: 0.78, pose: POSE_HEART_HANDS },
          { p: 0.94, pose: standReady, hold: true },
          { p: 1.0, pose: standReady },
        ],
        p,
      ),
      tSec,
      0.85,
    );
    return [
      {
        id: "deed_stacker",
        x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(x, groundY, effScale, 1, rig),
        effScale,
        speed01: 0,
        skinOverride: "sabr_ivory_glow",
      },
    ];
  }

  // 5. Walk in rain -> smooth stop -> Safar dua
  if (choreography === "walk_in_rain_safar_dua") {
    const effScale = scale * 1.05;
    const carX = params.extraState?.carX ?? cx + 105;
    const stopX = carX - 208;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 265 },
        { p: 0.62, x: stopX },
        { p: 1.0, x: stopX },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const duaKeys: PoseKey[] = [
      { p: 0.0, pose: POSE_STAND_IDLE },
      { p: 0.58, pose: POSE_STAND_IDLE },
      { p: 0.70, pose: { ...POSE_STAND_IDLE, torsoLean: 0.04, breath: 1.5 } },
      { p: 0.88, pose: { ...POSE_DUA_RAISED, lShoulder: 0.82, rShoulder: 1.02 } },
      { p: 0.96, pose: POSE_DUA_RAISED, hold: true },
      { p: 1.0, pose: POSE_DUA_RAISED },
    ];
    const base = sampleOverlapPose(duaKeys, p);
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, loco), tSec, 0.85), loco, effScale);
    return [
      {
        id: "safar_traveler",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(loco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: loco.speed01,
        skinOverride: "sabr_rim_lit",
      },
    ];
  }

  // 6. Bridge across chasm (traveler calibrated to bridge deck)
  if (choreography === "bridge_across_chasm") {
    const effScale = scale * 0.92;
    const bridgeGround = groundY - 16;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 145 },
        { p: 0.92, x: cx + 130 },
        { p: 1.0, x: cx + 130 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(POSE_STAND_IDLE, loco), tSec, 0.75), loco, effScale);
    return [
      {
        id: "chasm_traveler",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(loco.x, bridgeGround, effScale, 1, rig),
        effScale,
        speed01: loco.speed01,
        skinOverride: "sabr_rim_lit",
        isTraveler: true,
      },
    ];
  }

  // 7. Two brothers advising (Nasiha: continuous gesture & attentive nod)
  if (choreography === "two_advising_nasiha") {
    const effScale = scale * 1.12;
    const gestureStart: PoseRig = { ...POSE_GIVE_HANDOFF, rShoulder: 0.65, rElbow: 0.72 };
    const gestureSpeak: PoseRig = { ...POSE_GIVE_HANDOFF, rShoulder: 0.92, rElbow: 0.54, torsoLean: 0.16 };
    const gestureSoft: PoseRig = { ...POSE_GIVE_HANDOFF, rShoulder: 0.76, rElbow: 0.68, torsoLean: 0.11 };
    const rigA = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: gestureStart },
          { p: 0.30, pose: gestureSpeak },
          { p: 0.58, pose: gestureSoft },
          { p: 0.80, pose: gestureSpeak },
          { p: 0.95, pose: gestureSoft, hold: true },
          { p: 1.0, pose: gestureSoft },
        ],
        p,
      ),
      tSec,
      0.9,
    );
    const listenStart: PoseRig = { ...POSE_STAND_IDLE, headTilt: 0.08 };
    const rigB = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: listenStart },
          { p: 0.35, pose: { ...listenStart, headTilt: 0.16 } },
          { p: 0.68, pose: POSE_HEART_HANDS },
          { p: 0.92, pose: { ...POSE_HEART_HANDS, headTilt: 0.12 }, hold: true },
          { p: 1.0, pose: POSE_HEART_HANDS },
        ],
        p,
      ),
      tSec,
      0.85,
    );
    return [
      {
        id: "nasiha_advisor",
        x: cx - 108,
        facing: 1,
        foreshortenX: 1,
        rig: rigA,
        sk: computeSkeleton(cx - 108, groundY, effScale, 1, rigA),
        effScale,
        speed01: 0,
        skinOverride: "sabr_warm_masjid",
      },
      {
        id: "nasiha_listener",
        x: cx + 108,
        facing: -1,
        foreshortenX: 1,
        rig: rigB,
        sk: computeSkeleton(cx + 108, groundY, effScale, -1, rigB),
        effScale,
        speed01: 0,
        skinOverride: "sabr_warm_masjid",
      },
    ];
  }

  // 7b. Two brothers walking out of darkness together: leader holding warm lantern, companion following into sakina
  // 7a. Two brothers sharing & lifting a heavy burden into upright brotherhood relief
  if (choreography === "two_brothers_lift_burden") {
    const effScale = scale * 1.12;
    const burdenedStoop: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 14,
      torsoLean: 0.34,
      headTilt: 0.28,
      lShoulder: 0.42,
      lElbow: 0.88,
      rShoulder: 0.48,
      rElbow: 0.84,
    };
    const sharedLiftMid: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 6,
      torsoLean: 0.14,
      headTilt: 0.06,
      lShoulder: 0.56,
      lElbow: 0.62,
      rShoulder: 0.64,
      rElbow: 0.58,
      breath: 1.4,
    };
    const uprightRelief: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 0,
      torsoLean: -0.02,
      headTilt: -0.10,
      breath: 2.0,
    };
    const rigA = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: burdenedStoop },
          { p: 0.34, pose: burdenedStoop },
          { p: 0.66, pose: sharedLiftMid },
          { p: 0.88, pose: uprightRelief, hold: true },
          { p: 1.0, pose: uprightRelief },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    const helperLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx + 154 },
        { p: 0.44, x: cx + 78 },
        { p: 1.0, x: cx + 78 },
      ],
      p,
      shotDurSec,
      effScale,
      -1,
    );
    const reachSteady: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 8,
      torsoLean: 0.22,
      headTilt: 0.12,
      lShoulder: 0.72,
      lElbow: 0.44,
      rShoulder: 0.94,
      rElbow: 0.34,
    };
    const helperBase = sampleOverlapPose(
      [
        { p: 0.0, pose: POSE_STAND_IDLE },
        { p: 0.40, pose: POSE_STAND_IDLE },
        { p: 0.56, pose: reachSteady },
        { p: 0.74, pose: sharedLiftMid },
        { p: 0.90, pose: uprightRelief, hold: true },
        { p: 1.0, pose: uprightRelief },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const helperBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(helperBase, helperLoco), tSec, 0.84),
      helperLoco,
      effScale,
    );
    return [
      {
        id: "burdened_brother",
        x: cx - 78,
        facing: 1,
        foreshortenX: 1,
        rig: rigA,
        sk: computeSkeleton(cx - 78, groundY, effScale, 1, rigA),
        effScale,
        speed01: 0,
      },
      {
        id: "helping_brother",
        x: helperLoco.x,
        facing: -1,
        foreshortenX: 1,
        rig: helperBlended,
        sk: computeSkeleton(helperLoco.x, groundY, effScale, -1, helperBlended),
        effScale,
        speed01: helperLoco.speed01,
      },
    ];
  }

  if (choreography === "two_brothers_share_mushaf") {
    const effScale = scale * 1.10;
    const readerOpen: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 8,
      torsoLean: 0.16,
      headTilt: 0.24,
      lShoulder: 0.56,
      lElbow: 0.78,
      rShoulder: 0.64,
      rElbow: 0.74,
    };
    const readerGesture: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 6,
      torsoLean: 0.18,
      headTilt: 0.22,
      lShoulder: 0.52,
      lElbow: 0.84,
      rShoulder: 0.86,
      rElbow: 0.48,
      breath: 1.5,
    };
    const readerHeart: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 4,
      torsoLean: 0.08,
      headTilt: 0.12,
      breath: 1.8,
    };
    const rigReader = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: readerOpen },
          { p: 0.34, pose: readerGesture },
          { p: 0.68, pose: readerOpen },
          { p: 0.90, pose: readerHeart, hold: true },
          { p: 1.0, pose: readerHeart },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
      ),
      tSec,
      0.86,
    );

    const listenerLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx + 146 },
        { p: 0.42, x: cx + 82 },
        { p: 1.0, x: cx + 82 },
      ],
      p,
      shotDurSec,
      effScale,
      -1,
    );
    const listenLean: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 6,
      torsoLean: 0.18,
      headTilt: 0.26,
      lShoulder: 0.32,
      lElbow: 0.88,
      rShoulder: 0.38,
      rElbow: 0.82,
    };
    const listenReflect: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 3,
      torsoLean: 0.10,
      headTilt: 0.14,
      breath: 1.9,
    };
    const listenerBase = sampleOverlapPose(
      [
        { p: 0.0, pose: POSE_STAND_IDLE },
        { p: 0.38, pose: POSE_STAND_IDLE },
        { p: 0.64, pose: listenLean },
        { p: 0.88, pose: listenReflect, hold: true },
        { p: 1.0, pose: listenReflect },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const listenerBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(listenerBase, listenerLoco), tSec, 0.84),
      listenerLoco,
      effScale,
    );
    return [
      {
        id: "mushaf_reader_brother",
        x: cx - 82,
        facing: 1,
        foreshortenX: 1,
        rig: rigReader,
        sk: computeSkeleton(cx - 82, groundY, effScale, 1, rigReader),
        effScale,
        speed01: 0,
      },
      {
        id: "mushaf_listener_brother",
        x: listenerLoco.x,
        facing: -1,
        foreshortenX: 1,
        rig: listenerBlended,
        sk: computeSkeleton(listenerLoco.x, groundY, effScale, -1, listenerBlended),
        effScale,
        speed01: listenerLoco.speed01,
      },
    ];
  }

  if (choreography === "two_brothers_exchange_lantern") {
    const effScale = scale * 1.09;
    const giverLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 152 },
        { p: 0.38, x: cx - 68 },
        { p: 1.0, x: cx - 68 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const giverCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.08,
      headTilt: 0.04,
      lShoulder: -0.10,
      lElbow: 0.34,
      rShoulder: 0.68,
      rElbow: 0.72,
    };
    const giverExtend: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.04,
      rShoulder: 1.04,
      rElbow: 0.36,
    };
    const giverPeace: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.8,
    };
    const giverBase = sampleOverlapPose(
      [
        { p: 0.0, pose: giverCarry },
        { p: 0.38, pose: giverExtend },
        { p: 0.62, pose: giverExtend },
        { p: 0.88, pose: giverPeace, hold: true },
        { p: 1.0, pose: giverPeace },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const giverBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(giverBase, giverLoco), tSec, 0.85),
      giverLoco,
      effScale,
    );

    const receiverWait: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.06,
      headTilt: 0.08,
      lShoulder: 0.18,
      lElbow: 0.56,
      rShoulder: 0.24,
      rElbow: 0.58,
    };
    const receiverAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 4,
      torsoLean: 0.12,
      headTilt: 0.06,
      lShoulder: 0.54,
      lElbow: 0.62,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const receiverLift: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 1,
      torsoLean: -0.04,
      headTilt: -0.14,
      lShoulder: 0.26,
      lElbow: 0.84,
      rShoulder: 1.24,
      rElbow: 0.48,
      breath: 2.0,
    };
    const receiverRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: receiverWait },
          { p: 0.36, pose: receiverWait },
          { p: 0.58, pose: receiverAccept },
          { p: 0.86, pose: receiverLift, hold: true },
          { p: 1.0, pose: receiverLift },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "lantern_giver_brother",
        x: giverLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: giverBlended,
        sk: computeSkeleton(giverLoco.x, groundY, effScale, 1, giverBlended),
        effScale,
        speed01: giverLoco.speed01,
      },
      {
        id: "lantern_receiver_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: receiverRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, receiverRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "two_brothers_share_bread_dates") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 134 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.42,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.76,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.08,
      lShoulder: 0.72,
      lElbow: 0.52,
      rShoulder: 0.98,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.02,
      breath: 1.8,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.64, pose: hostOffer },
        { p: 0.88, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestWait: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: 0.06,
      lShoulder: 0.22,
      lElbow: 0.58,
      rShoulder: 0.28,
      rElbow: 0.60,
    };
    const guestReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.08,
      lShoulder: 0.64,
      lElbow: 0.56,
      rShoulder: 0.92,
      rElbow: 0.46,
    };
    const guestGrateful: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.06,
      breath: 1.9,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestWait },
          { p: 0.36, pose: guestWait },
          { p: 0.60, pose: guestReceive },
          { p: 0.86, pose: guestGrateful, hold: true },
          { p: 1.0, pose: guestGrateful },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "hospitality_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "hospitality_guest_brother",
        x: cx + 74,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 74, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "offer_iftar_dates_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 132 },
        { p: 0.42, x: cx - 62 },
        { p: 1.0, x: cx - 62 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.05,
      lShoulder: 0.40,
      lElbow: 0.76,
      rShoulder: 0.54,
      rElbow: 0.74,
    };
    const hostExtend: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.06,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.04,
      breath: 1.7,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.38, pose: hostExtend },
        { p: 0.66, pose: hostExtend },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.20,
      lElbow: 0.56,
      rShoulder: 0.26,
      rElbow: 0.58,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 4,
      torsoLean: 0.13,
      headTilt: 0.08,
      lShoulder: 0.66,
      lElbow: 0.52,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestDua: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.06,
      breath: 1.8,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestIdle },
          { p: 0.38, pose: guestIdle },
          { p: 0.62, pose: guestAccept },
          { p: 0.88, pose: guestDua, hold: true },
          { p: 1.0, pose: guestDua },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "iftar_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "iftar_guest_brother",
        x: cx + 74,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 74, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_barley_bowl_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 138 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostHold: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.44,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.76,
    };
    const hostPresent: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.08,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.04,
      breath: 1.7,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostHold },
        { p: 0.36, pose: hostPresent },
        { p: 0.66, pose: hostPresent },
        { p: 0.90, pose: hostGratitude, hold: true },
        { p: 1.0, pose: hostGratitude },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestWait: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.68,
      lElbow: 0.50,
      rShoulder: 0.88,
      rElbow: 0.46,
    };
    const guestShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.06,
      breath: 1.8,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestWait },
          { p: 0.36, pose: guestWait },
          { p: 0.60, pose: guestReceive },
          { p: 0.88, pose: guestShukr, hold: true },
          { p: 1.0, pose: guestShukr },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "barley_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "barley_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_warm_charity_bread") {
    const effScale = scale * 1.09;
    const bakerLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 134 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const bakerCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.44,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.74,
    };
    const bakerOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.06,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.38,
    };
    const bakerShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.04,
      breath: 1.6,
    };
    const bakerBase = sampleOverlapPose(
      [
        { p: 0.0, pose: bakerCarry },
        { p: 0.38, pose: bakerOffer },
        { p: 0.68, pose: bakerOffer },
        { p: 0.90, pose: bakerShukr, hold: true },
        { p: 1.0, pose: bakerShukr },
      ],
      p,
      { armLag: 0.02, headLag: 0.026, robeLag: 0.036 },
    );
    const bakerBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(bakerBase, bakerLoco), tSec, 0.85),
      bakerLoco,
      effScale,
    );

    const brotherIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.20,
      lElbow: 0.56,
      rShoulder: 0.26,
      rElbow: 0.58,
    };
    const brotherReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 4,
      torsoLean: 0.14,
      headTilt: 0.08,
      lShoulder: 0.68,
      lElbow: 0.50,
      rShoulder: 0.92,
      rElbow: 0.42,
    };
    const brotherDua: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.06,
      breath: 1.7,
    };
    const brotherRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: brotherIdle },
          { p: 0.38, pose: brotherIdle },
          { p: 0.64, pose: brotherReceive },
          { p: 0.88, pose: brotherDua, hold: true },
          { p: 1.0, pose: brotherDua },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "bread_giver_brother",
        x: bakerLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: bakerBlended,
        sk: computeSkeleton(bakerLoco.x, groundY, effScale, 1, bakerBlended),
        effScale,
        speed01: bakerLoco.speed01,
      },
      {
        id: "bread_receiver_brother",
        x: cx + 74,
        facing: -1,
        foreshortenX: 1,
        rig: brotherRig,
        sk: computeSkeleton(cx + 74, groundY, effScale, -1, brotherRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "pour_silver_rosewater_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.36, x: cx - 90 },
        { p: 1.0, x: cx - 90 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostHold: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: 0.06,
      lShoulder: 0.32,
      lElbow: 0.68,
      rShoulder: 0.48,
      rElbow: 0.62,
    };
    const hostPour: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.16,
      lShoulder: 0.40,
      lElbow: 0.62,
      rShoulder: 0.72,
      rElbow: 0.48,
    };
    const hostBow: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.02,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostHold },
        { p: 0.34, pose: hostPour },
        { p: 0.72, pose: hostPour },
        { p: 0.92, pose: hostBow, hold: true },
        { p: 1.0, pose: hostBow },
      ],
      p,
      { armLag: 0.02, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: 0.06,
      lShoulder: 0.20,
      lElbow: 0.56,
      rShoulder: 0.24,
      rElbow: 0.58,
    };
    const guestCupHands: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.18,
      lShoulder: 0.52,
      lElbow: 0.54,
      rShoulder: 0.60,
      rElbow: 0.52,
    };
    const guestGrateful: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.05,
      breath: 1.7,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestIdle },
          { p: 0.30, pose: guestCupHands },
          { p: 0.72, pose: guestCupHands },
          { p: 0.92, pose: guestGrateful, hold: true },
          { p: 1.0, pose: guestGrateful },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "rosewater_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "rosewater_guest_brother",
        x: cx + 90,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 90, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "lower_mosque_brass_chandelier") {
    const effScale = scale * 1.09;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 70 },
        { p: 0.40, x: cx - 22 },
        { p: 1.0, x: cx - 22 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const reachUp: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: -0.05,
      headTilt: -0.18,
      lShoulder: -1.32,
      lElbow: 0.34,
      rShoulder: -1.46,
      rElbow: 0.30,
    };
    const drawChain: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 7,
      torsoLean: 0.08,
      headTilt: -0.08,
      lShoulder: -0.58,
      lElbow: 0.56,
      rShoulder: -0.70,
      rElbow: 0.50,
    };
    const warmHold: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 3,
      torsoLean: 0.03,
      headTilt: -0.10,
      breath: 1.6,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: reachUp },
        { p: 0.38, pose: reachUp },
        { p: 0.72, pose: drawChain },
        { p: 0.92, pose: warmHold, hold: true },
        { p: 1.0, pose: warmHold },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const blended = plantWalkFeet(addIdleLife(blendLocomotion(base, loco), tSec, 0.85), loco, effScale);
    return [
      {
        id: "chandelier_keeper",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig: blended,
        sk: computeSkeleton(loco.x, groundY, effScale, 1, blended),
        effScale,
        speed01: loco.speed01,
      },
    ];
  }

  if (choreography === "share_warm_honey_milk_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 128 },
        { p: 0.42, x: cx - 72 },
        { p: 1.0, x: cx - 72 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: 0.04,
      lShoulder: 0.34,
      lElbow: 0.64,
      rShoulder: 0.50,
      rElbow: 0.58,
    };
    const hostExtend: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.10,
      lShoulder: 0.44,
      lElbow: 0.54,
      rShoulder: 0.72,
      rElbow: 0.44,
    };
    const hostWarm: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.02,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.38, pose: hostExtend },
        { p: 0.72, pose: hostExtend },
        { p: 0.92, pose: hostWarm, hold: true },
        { p: 1.0, pose: hostWarm },
      ],
      p,
      { armLag: 0.02, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85), hostLoco, effScale);

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: 0.04,
      lShoulder: 0.22,
      lElbow: 0.56,
      rShoulder: 0.26,
      rElbow: 0.58,
    };
    const guestReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.12,
      headTilt: 0.12,
      lShoulder: 0.52,
      lElbow: 0.52,
      rShoulder: 0.64,
      rElbow: 0.48,
    };
    const guestThanks: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.04,
      breath: 1.7,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestIdle },
          { p: 0.34, pose: guestReceive },
          { p: 0.72, pose: guestReceive },
          { p: 0.92, pose: guestThanks, hold: true },
          { p: 1.0, pose: guestThanks },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );
    return [
      {
        id: "honey_milk_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "honey_milk_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "measure_sadaqah_grain_sa") {
    const effScale = scale * 1.09;
    const donorLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 130 },
        { p: 0.40, x: cx - 80 },
        { p: 1.0, x: cx - 80 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const donorScoop: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 5,
      torsoLean: 0.12,
      headTilt: 0.14,
      lShoulder: 0.36,
      lElbow: 0.62,
      rShoulder: 0.50,
      rElbow: 0.58,
    };
    const donorPour: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 8,
      torsoLean: 0.20,
      headTilt: 0.18,
      lShoulder: 0.44,
      lElbow: 0.58,
      rShoulder: 0.70,
      rElbow: 0.46,
    };
    const donorGrace: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.02,
      breath: 1.6,
    };
    const donorBase = sampleOverlapPose(
      [
        { p: 0.0, pose: donorScoop },
        { p: 0.36, pose: donorPour },
        { p: 0.72, pose: donorPour },
        { p: 0.92, pose: donorGrace, hold: true },
        { p: 1.0, pose: donorGrace },
      ],
      p,
      { armLag: 0.02, headLag: 0.026, robeLag: 0.036 },
    );
    const donorBlended = plantWalkFeet(addIdleLife(blendLocomotion(donorBase, donorLoco), tSec, 0.85), donorLoco, effScale);

    const recipIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: 0.08,
      lShoulder: 0.28,
      lElbow: 0.58,
      rShoulder: 0.34,
      rElbow: 0.56,
    };
    const recipHoldSack: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.14,
      headTilt: 0.14,
      lShoulder: 0.48,
      lElbow: 0.56,
      rShoulder: 0.56,
      rElbow: 0.54,
    };
    const recipThanks: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.05,
      breath: 1.7,
    };
    const recipRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: recipIdle },
          { p: 0.30, pose: recipHoldSack },
          { p: 0.72, pose: recipHoldSack },
          { p: 0.92, pose: recipThanks, hold: true },
          { p: 1.0, pose: recipThanks },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );
    return [
      {
        id: "sadaqah_grain_donor",
        x: donorLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: donorBlended,
        sk: computeSkeleton(donorLoco.x, groundY, effScale, 1, donorBlended),
        effScale,
        speed01: donorLoco.speed01,
      },
      {
        id: "sadaqah_grain_recipient",
        x: cx + 84,
        facing: -1,
        foreshortenX: 1,
        rig: recipRig,
        sk: computeSkeleton(cx + 84, groundY, effScale, -1, recipRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "sight_mason_plumb_archway") {
    const effScale = scale * 1.09;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 72 },
        { p: 0.40, x: cx - 24 },
        { p: 1.0, x: cx - 24 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const raisePlumb: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.06,
      lShoulder: -0.42,
      lElbow: 0.56,
      rShoulder: -0.78,
      rElbow: 0.44,
    };
    const alignArch: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: -0.14,
      lShoulder: -0.52,
      lElbow: 0.50,
      rShoulder: -0.94,
      rElbow: 0.36,
    };
    const settleCraft: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.02,
      breath: 1.5,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: raisePlumb },
        { p: 0.38, pose: alignArch },
        { p: 0.72, pose: alignArch },
        { p: 0.92, pose: settleCraft, hold: true },
        { p: 1.0, pose: settleCraft },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const blended = plantWalkFeet(addIdleLife(blendLocomotion(base, loco), tSec, 0.85), loco, effScale);
    return [
      {
        id: "mason_plumb_artisan",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig: blended,
        sk: computeSkeleton(loco.x, groundY, effScale, 1, blended),
        effScale,
        speed01: loco.speed01,
      },
    ];
  }


  if (choreography === "share_dates_milk_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.44,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.76,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.08,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.08,
      lShoulder: 0.70,
      lElbow: 0.48,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "dates_milk_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "dates_milk_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale * 0.985, -1, guestRig),
        effScale: effScale * 0.985,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_lentil_bowl_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.09,
      headTilt: 0.06,
      lShoulder: 0.46,
      lElbow: 0.78,
      rShoulder: 0.58,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.70,
      lElbow: 0.48,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "lentil_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "lentil_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_honey_milk_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.05,
      lShoulder: 0.46,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.70,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "milk_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "milk_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_spiced_tea_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 146 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.05,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.58,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "tea_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "tea_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_pomegranate_goblet_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 62 },
        { p: 1.0, x: cx - 62 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.05,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.58,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "nectar_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "nectar_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_mint_tea_pistachio_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.42, x: cx - 60 },
        { p: 1.0, x: cx - 60 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.05,
      lShoulder: 0.46,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.70,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "mint_tea_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "mint_tea_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_warm_kaak_samovar_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 60 },
        { p: 1.0, x: cx - 60 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.04,
      lShoulder: 0.44,
      lElbow: 0.78,
      rShoulder: 0.56,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.08,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.92,
      rElbow: 0.44,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.5,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.20,
      lElbow: 0.52,
      rShoulder: 0.26,
      rElbow: 0.50,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.08,
      lShoulder: 0.64,
      lElbow: 0.54,
      rShoulder: 0.78,
      rElbow: 0.52,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.03,
      breath: 1.4,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.70, 0.8);
    return [
      {
        id: "kaak_samovar_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "kaak_samovar_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_almond_sharbat_dates_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 60 },
        { p: 1.0, x: cx - 60 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.04,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.58,
      rElbow: 0.72,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.08,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.5,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.52,
      rShoulder: 0.28,
      rElbow: 0.50,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.08,
      lShoulder: 0.64,
      lElbow: 0.54,
      rShoulder: 0.80,
      rElbow: 0.50,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.03,
      breath: 1.4,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.72, 0.8);
    return [
      {
        id: "almond_sharbat_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "almond_sharbat_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_saffron_honey_figs_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 58 },
        { p: 1.0, x: cx - 58 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.04,
      lShoulder: 0.44,
      lElbow: 0.78,
      rShoulder: 0.60,
      rElbow: 0.70,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.5,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.34, pose: hostOffer },
        { p: 0.68, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.52,
      rShoulder: 0.30,
      rElbow: 0.48,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.08,
      lShoulder: 0.66,
      lElbow: 0.52,
      rShoulder: 0.82,
      rElbow: 0.48,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.03,
      breath: 1.4,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.64, 0.8);
    return [
      {
        id: "saffron_samovar_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "saffron_samovar_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_fig_walnut_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.05,
      lShoulder: 0.44,
      lElbow: 0.78,
      rShoulder: 0.54,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.10,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.92,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.38, pose: hostOffer },
        { p: 0.68, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.68,
      lElbow: 0.50,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.55, 0.8);
    return [
      {
        id: "fig_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "fig_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "carve_sanctuary_sandstone_rosette") {
    const effScale = scale * 1.10;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 98 },
        { p: 0.40, x: cx - 34 },
        { p: 1.0, x: cx - 34 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const brace: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.12,
      headTilt: 0.10,
      lShoulder: 0.52,
      lElbow: 0.72,
      rShoulder: 0.34,
      rElbow: 0.96,
    };
    const tap: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 5,
      torsoLean: 0.16,
      headTilt: 0.12,
      lShoulder: 0.62,
      lElbow: 0.60,
      rShoulder: 0.74,
      rElbow: 0.64,
    };
    const admire: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.05,
      breath: 1.6,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: brace },
        { p: 0.40, pose: tap },
        { p: 0.58, pose: brace },
        { p: 0.74, pose: tap },
        { p: 0.92, pose: admire, hold: true },
        { p: 1.0, pose: admire },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, loco), tSec, 0.85), loco, effScale);
    return [
      {
        id: "rosette_artisan",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(loco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: loco.speed01,
      },
    ];
  }

  if (choreography === "kindle_glazed_ceramic_qandil") {
    const effScale = scale * 1.10;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 100 },
        { p: 0.40, x: cx - 36 },
        { p: 1.0, x: cx - 36 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const ready: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.04,
      lShoulder: 0.34,
      lElbow: 0.68,
      rShoulder: 0.44,
      rElbow: 0.76,
    };
    const ignite: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 4,
      torsoLean: 0.14,
      headTilt: -0.06,
      lShoulder: 0.46,
      lElbow: 0.62,
      rShoulder: 1.02,
      rElbow: 0.34,
    };
    const reflect: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.08,
      breath: 1.6,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: ready },
        { p: 0.42, pose: ignite },
        { p: 0.70, pose: ignite },
        { p: 0.90, pose: reflect, hold: true },
        { p: 1.0, pose: reflect },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, loco), tSec, 0.85), loco, effScale);
    return [
      {
        id: "qandil_keeper",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(loco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: loco.speed01,
      },
    ];
  }

  if (choreography === "water_courtyard_citrus_sapling") {
    const effScale = scale * 1.10;
    const loco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 98 },
        { p: 0.40, x: cx - 34 },
        { p: 1.0, x: cx - 34 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const carry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.36,
      lElbow: 0.66,
      rShoulder: 0.48,
      rElbow: 0.70,
    };
    const pour: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 8,
      torsoLean: 0.22,
      headTilt: 0.16,
      lShoulder: 0.64,
      lElbow: 0.56,
      rShoulder: 0.88,
      rElbow: 0.48,
    };
    const gratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: 0.02,
      breath: 1.6,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: carry },
        { p: 0.42, pose: pour },
        { p: 0.70, pose: pour },
        { p: 0.90, pose: gratitude, hold: true },
        { p: 1.0, pose: gratitude },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, loco), tSec, 0.85), loco, effScale);
    return [
      {
        id: "citrus_gardener",
        x: loco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(loco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: loco.speed01,
      },
    ];
  }

  if (choreography === "share_cardamom_qahwa_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 146 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.05,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.58,
      rElbow: 0.74,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "qahwa_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "qahwa_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_warm_barley_broth_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.09,
      headTilt: 0.06,
      lShoulder: 0.50,
      lElbow: 0.80,
      rShoulder: 0.58,
      rElbow: 0.76,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.18,
      headTilt: 0.10,
      lShoulder: 0.80,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.44,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "broth_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "broth_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_mint_tea_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.05,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.58,
      rElbow: 0.72,
    };
    const hostOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostOffer },
        { p: 0.66, pose: hostOffer },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.90,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.7, 0.8);
    return [
      {
        id: "mint_tea_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "mint_tea_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_chamomile_ewer_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: 0.05,
      lShoulder: 0.44,
      lElbow: 0.72,
      rShoulder: 0.62,
      rElbow: 0.68,
    };
    const hostPour: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 1.02,
      rElbow: 0.36,
    };
    const hostShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostPour },
        { p: 0.68, pose: hostPour },
        { p: 0.90, pose: hostShukr, hold: true },
        { p: 1.0, pose: hostShukr },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.56,
      rShoulder: 0.30,
      rElbow: 0.58,
    };
    const guestReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.08,
      lShoulder: 0.70,
      lElbow: 0.50,
      rShoulder: 0.88,
      rElbow: 0.46,
    };
    const guestShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.34, pose: guestIdle },
        { p: 0.56, pose: guestReceive },
        { p: 0.86, pose: guestShukr, hold: true },
        { p: 1.0, pose: guestShukr },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.6, 0.8);
    return [
      {
        id: "chamomile_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "chamomile_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_spearmint_tea_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 62 },
        { p: 1.0, x: cx - 62 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostPour: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostPour },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "mint_tea_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "mint_tea_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_cardamom_elixir_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 146 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.06,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostPour: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 7,
      torsoLean: 0.18,
      headTilt: 0.11,
      lShoulder: 0.76,
      lElbow: 0.48,
      rShoulder: 0.98,
      rElbow: 0.40,
    };
    const hostBless: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.05,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.34, pose: hostPour },
        { p: 0.66, pose: hostPour },
        { p: 0.90, pose: hostBless, hold: true },
        { p: 1.0, pose: hostBless },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.52,
      rShoulder: 0.30,
      rElbow: 0.56,
    };
    const guestReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestReceive },
        { p: 0.86, pose: guestShukr, hold: true },
        { p: 1.0, pose: guestShukr },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "cardamom_elixir_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "cardamom_elixir_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_pistachio_qatayef_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "qatayef_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "qatayef_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  // Pass 44: 2-actor Cordoba honey-sesame halwa & clove-orange tea hospitality
  if (choreography === "share_honey_halwa_clove_tea_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "halwa_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "halwa_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  // Pass 44: Carve Cordoba alabaster horseshoe arch relief in serene studio
  if (choreography === "carve_cordoba_alabaster_sanctuary") {
    const effScale = scale * 1.08;
    const approachLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 106 },
        { p: 0.40, x: cx - 44 },
        { p: 1.0, x: cx - 44 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const poise: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.56,
      lElbow: 0.72,
      rShoulder: 0.74,
      rElbow: 0.62,
    };
    const sculptA: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.10,
      lShoulder: 0.68,
      lElbow: 0.62,
      rShoulder: 1.02,
      rElbow: 0.44,
    };
    const sculptB: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.06,
      lShoulder: 0.64,
      lElbow: 0.66,
      rShoulder: 0.88,
      rElbow: 0.56,
    };
    const admire: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.05,
      breath: 1.5,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: poise },
        { p: 0.38, pose: sculptA },
        { p: 0.58, pose: sculptB },
        { p: 0.76, pose: sculptA },
        { p: 0.92, pose: admire, hold: true },
        { p: 1.0, pose: admire },
      ],
      p,
      { armLag: 0.018, headLag: 0.025, robeLag: 0.034 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, approachLoco), tSec, 0.82), approachLoco, effScale);
    return [
      {
        id: "cordoba_alabaster_artisan",
        x: approachLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(approachLoco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: approachLoco.speed01,
      },
    ];
  }

  // Pass 44: Adjust Baghdad water-astrolabe meridian ring under starry courtyard dome
  if (choreography === "adjust_baghdad_astrolabe_courtyard") {
    const effScale = scale * 1.08;
    const approachLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 104 },
        { p: 0.40, x: cx - 42 },
        { p: 1.0, x: cx - 42 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const poise: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: 0.04,
      lShoulder: 0.52,
      lElbow: 0.70,
      rShoulder: 0.68,
      rElbow: 0.62,
    };
    const calibrate: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.12,
      headTilt: 0.08,
      lShoulder: 0.78,
      lElbow: 0.52,
      rShoulder: 0.96,
      rElbow: 0.44,
    };
    const gazeSky: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 1,
      torsoLean: -0.05,
      headTilt: -0.18,
      lShoulder: 0.44,
      lElbow: 0.64,
      rShoulder: 0.78,
      rElbow: 0.50,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: poise },
        { p: 0.38, pose: calibrate },
        { p: 0.68, pose: calibrate },
        { p: 0.90, pose: gazeSky, hold: true },
        { p: 1.0, pose: gazeSky },
      ],
      p,
      { armLag: 0.020, headLag: 0.028, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, approachLoco), tSec, 0.85), approachLoco, effScale);
    return [
      {
        id: "baghdad_astrolabe_scholar",
        x: approachLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(approachLoco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: approachLoco.speed01,
      },
    ];
  }

  // Pass 44: Raise glowing carved alabaster mihrab lantern via brass hoist cord
  if (choreography === "raise_alabaster_mihrab_lantern") {
    const effScale = scale * 1.08;
    const approachLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 108 },
        { p: 0.40, x: cx - 46 },
        { p: 1.0, x: cx - 46 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const grasp: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: -0.04,
      lShoulder: 0.76,
      lElbow: 0.60,
      rShoulder: 1.04,
      rElbow: 0.50,
    };
    const pullHigh: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: -0.06,
      headTilt: -0.14,
      lShoulder: 0.92,
      lElbow: 0.48,
      rShoulder: 1.24,
      rElbow: 0.36,
    };
    const reverence: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.12,
      breath: 1.6,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: grasp },
        { p: 0.36, pose: pullHigh },
        { p: 0.68, pose: pullHigh },
        { p: 0.90, pose: reverence, hold: true },
        { p: 1.0, pose: reverence },
      ],
      p,
      { armLag: 0.019, headLag: 0.026, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, approachLoco), tSec, 0.85), approachLoco, effScale);
    return [
      {
        id: "alabaster_lantern_keeper",
        x: approachLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(approachLoco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: approachLoco.speed01,
      },
    ];
  }

  // Pass 48: 2-actor Fez warm almond-honey sfouf & mint-saffron tea hospitality
  if (choreography === "share_fez_almond_sfouf_mint_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "fez_sfouf_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "fez_sfouf_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  // Pass 48: Engrave Fez cedar 8-fold octagram relief on floor-grounded joinery easel
  if (choreography === "engrave_fez_cedar_octagram_atelier") {
    const effScale = scale * 1.08;
    const approachLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 106 },
        { p: 0.40, x: cx - 44 },
        { p: 1.0, x: cx - 44 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const poise: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.56,
      lElbow: 0.72,
      rShoulder: 0.74,
      rElbow: 0.62,
    };
    const carveA: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.10,
      lShoulder: 0.68,
      lElbow: 0.62,
      rShoulder: 1.02,
      rElbow: 0.44,
    };
    const carveB: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.06,
      lShoulder: 0.64,
      lElbow: 0.66,
      rShoulder: 0.88,
      rElbow: 0.56,
    };
    const admire: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.05,
      breath: 1.5,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: poise },
        { p: 0.38, pose: carveA },
        { p: 0.58, pose: carveB },
        { p: 0.76, pose: carveA },
        { p: 0.92, pose: admire, hold: true },
        { p: 1.0, pose: admire },
      ],
      p,
      { armLag: 0.018, headLag: 0.025, robeLag: 0.034 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, approachLoco), tSec, 0.82), approachLoco, effScale);
    return [
      {
        id: "fez_octagram_artisan",
        x: approachLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(approachLoco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: approachLoco.speed01,
      },
    ];
  }

  // Pass 48: Sight Qayrawan meridian brass sphere on limestone courtyard plinth
  if (choreography === "sight_qayrawan_meridian_courtyard") {
    const effScale = scale * 1.08;
    const approachLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 104 },
        { p: 0.40, x: cx - 42 },
        { p: 1.0, x: cx - 42 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const poise: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.06,
      headTilt: 0.04,
      lShoulder: 0.52,
      lElbow: 0.70,
      rShoulder: 0.68,
      rElbow: 0.62,
    };
    const dial: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.12,
      headTilt: 0.08,
      lShoulder: 0.78,
      lElbow: 0.52,
      rShoulder: 0.96,
      rElbow: 0.44,
    };
    const gazeSky: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 1,
      torsoLean: -0.05,
      headTilt: -0.18,
      lShoulder: 0.44,
      lElbow: 0.64,
      rShoulder: 0.78,
      rElbow: 0.50,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: poise },
        { p: 0.38, pose: dial },
        { p: 0.68, pose: dial },
        { p: 0.90, pose: gazeSky, hold: true },
        { p: 1.0, pose: gazeSky },
      ],
      p,
      { armLag: 0.020, headLag: 0.028, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, approachLoco), tSec, 0.85), approachLoco, effScale);
    return [
      {
        id: "qayrawan_meridian_scholar",
        x: approachLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(approachLoco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: approachLoco.speed01,
      },
    ];
  }

  // Pass 48: Hoist faceted emerald-gold Fez qandil via arched brass crane
  if (choreography === "hoist_fez_emerald_qandil_arch") {
    const effScale = scale * 1.08;
    const approachLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 108 },
        { p: 0.40, x: cx - 46 },
        { p: 1.0, x: cx - 46 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const grasp: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 3,
      torsoLean: 0.07,
      headTilt: -0.04,
      lShoulder: 0.76,
      lElbow: 0.60,
      rShoulder: 1.04,
      rElbow: 0.50,
    };
    const pullHigh: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: -0.06,
      headTilt: -0.14,
      lShoulder: 0.92,
      lElbow: 0.48,
      rShoulder: 1.24,
      rElbow: 0.36,
    };
    const reverence: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.02,
      headTilt: -0.12,
      breath: 1.6,
    };
    const base = sampleOverlapPose(
      [
        { p: 0.0, pose: grasp },
        { p: 0.36, pose: pullHigh },
        { p: 0.68, pose: pullHigh },
        { p: 0.90, pose: reverence, hold: true },
        { p: 1.0, pose: reverence },
      ],
      p,
      { armLag: 0.019, headLag: 0.026, robeLag: 0.036 },
    );
    const rig = plantWalkFeet(addIdleLife(blendLocomotion(base, approachLoco), tSec, 0.85), approachLoco, effScale);
    return [
      {
        id: "fez_qandil_keeper",
        x: approachLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig,
        sk: computeSkeleton(approachLoco.x, groundY, effScale, 1, rig),
        effScale,
        speed01: approachLoco.speed01,
      },
    ];
  }

  if (choreography === "share_fig_maamoul_pomegranate_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "maamoul_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "maamoul_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_honey_halwa_dallah_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "halwa_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "halwa_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_saffron_dates_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 62 },
        { p: 1.0, x: cx - 62 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.74,
      rElbow: 0.64,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "saffron_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "saffron_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_pistachio_halwa_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.74,
      rElbow: 0.64,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "pistachio_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "pistachio_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_almond_briouat_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.72,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "briouat_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "briouat_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_damascus_maamoul_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.72,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "damascus_maamoul_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "damascus_maamoul_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_pistachio_baklava_cardamom_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 148 },
        { p: 0.38, x: cx - 66 },
        { p: 1.0, x: cx - 66 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.45,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "baklava_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "baklava_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_medina_ajwa_saffron_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 148 },
        { p: 0.38, x: cx - 66 },
        { p: 1.0, x: cx - 66 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.45,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "medina_ajwa_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "medina_ajwa_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_damascus_maamoul_sherbet_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 150 },
        { p: 0.38, x: cx - 68 },
        { p: 1.0, x: cx - 68 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.45,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "maamoul_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "maamoul_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_maqrud_quince_tea_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.72,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "maqrud_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "maqrud_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_maqrud_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 142 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.72,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "maqrud_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "maqrud_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_samarkand_apricot_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.72,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "samarkand_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "samarkand_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_damascus_pistachio_sofra_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.46,
      lElbow: 0.76,
      rShoulder: 0.72,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.76,
      lElbow: 0.46,
      rShoulder: 0.94,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "damascus_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "damascus_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_nizwa_halwa_kahwa_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "nizwa_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "nizwa_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_tlemcen_almond_honey_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "tlemcen_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "tlemcen_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_alquds_kaak_olive_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "alquds_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "alquds_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_sanaa_sidr_honey_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "sanaa_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "sanaa_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }
  if (choreography === "share_edirne_almond_halva_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "edirne_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "edirne_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }


  if (choreography === "share_muscat_kahwa_khalas_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.38, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.74,
      rShoulder: 0.74,
      rElbow: 0.60,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.09,
      lShoulder: 0.78,
      lElbow: 0.44,
      rShoulder: 0.96,
      rElbow: 0.40,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.24,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.14,
      headTilt: 0.09,
      lShoulder: 0.72,
      lElbow: 0.48,
      rShoulder: 0.86,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "muscat_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "muscat_guest_brother",
        x: cx + 76,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 76, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "share_hibiscus_carafe_hospitality") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 144 },
        { p: 0.40, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.11,
      headTilt: 0.07,
      lShoulder: 0.48,
      lElbow: 0.78,
      rShoulder: 0.76,
      rElbow: 0.62,
    };
    const hostServe: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.17,
      headTilt: 0.10,
      lShoulder: 0.78,
      lElbow: 0.46,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const hostWarmth: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.6,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.36, pose: hostServe },
        { p: 0.66, pose: hostServe },
        { p: 0.90, pose: hostWarmth, hold: true },
        { p: 1.0, pose: hostWarmth },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 2,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.54,
      rShoulder: 0.28,
      rElbow: 0.56,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 5,
      torsoLean: 0.15,
      headTilt: 0.09,
      lShoulder: 0.74,
      lElbow: 0.48,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.03,
      breath: 1.6,
    };
    const guestBase = sampleOverlapPose(
      [
        { p: 0.0, pose: guestIdle },
        { p: 0.36, pose: guestIdle },
        { p: 0.58, pose: guestAccept },
        { p: 0.86, pose: guestGratitude, hold: true },
        { p: 1.0, pose: guestGratitude },
      ],
      p,
      { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
    );
    const guestRig = addIdleLife(guestBase, tSec + 0.65, 0.8);
    return [
      {
        id: "hibiscus_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "hibiscus_guest_brother",
        x: cx + 78,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 78, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "two_brothers_share_warm_bread") {
    const effScale = scale * 1.09;
    const giverLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 126 },
        { p: 0.42, x: cx - 64 },
        { p: 1.0, x: cx - 64 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const giverCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.08,
      headTilt: 0.06,
      lShoulder: 0.36,
      lElbow: 0.68,
      rShoulder: 0.44,
      rElbow: 0.66,
    };
    const giverOffer: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.16,
      headTilt: 0.08,
      lShoulder: 0.72,
      lElbow: 0.50,
      rShoulder: 0.96,
      rElbow: 0.42,
    };
    const giverGratitude: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.04,
      headTilt: -0.04,
      breath: 1.7,
    };
    const giverBase = sampleOverlapPose(
      [
        { p: 0.0, pose: giverCarry },
        { p: 0.42, pose: giverOffer },
        { p: 0.66, pose: giverOffer },
        { p: 0.88, pose: giverGratitude, hold: true },
        { p: 1.0, pose: giverGratitude },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const giverBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(giverBase, giverLoco), tSec, 0.85),
      giverLoco,
      effScale,
    );

    const guestIdle: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.05,
      headTilt: 0.06,
      lShoulder: 0.20,
      lElbow: 0.56,
      rShoulder: 0.26,
      rElbow: 0.58,
    };
    const guestReceive: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.14,
      headTilt: 0.10,
      lShoulder: 0.64,
      lElbow: 0.58,
      rShoulder: 0.88,
      rElbow: 0.46,
    };
    const guestBow: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 4,
      torsoLean: 0.10,
      headTilt: 0.12,
      breath: 1.9,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestIdle },
          { p: 0.36, pose: guestIdle },
          { p: 0.58, pose: guestReceive },
          { p: 0.86, pose: guestBow, hold: true },
          { p: 1.0, pose: guestBow },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "bread_giver_brother",
        x: giverLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: giverBlended,
        sk: computeSkeleton(giverLoco.x, groundY, effScale, 1, giverBlended),
        effScale,
        speed01: giverLoco.speed01,
      },
      {
        id: "bread_receiver_brother",
        x: cx + 74,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 74, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "two_brothers_pass_zamzam_cup") {
    const effScale = scale * 1.09;
    const hostLoco = sampleLocomotion(
      [
        { p: 0.0, x: cx - 122 },
        { p: 0.40, x: cx - 60 },
        { p: 1.0, x: cx - 60 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const hostCarry: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.07,
      headTilt: 0.06,
      lShoulder: 0.34,
      lElbow: 0.68,
      rShoulder: 0.56,
      rElbow: 0.64,
    };
    const hostExtend: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.15,
      headTilt: 0.06,
      lShoulder: 0.64,
      lElbow: 0.54,
      rShoulder: 0.98,
      rElbow: 0.38,
    };
    const hostPeace: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 2,
      torsoLean: 0.03,
      headTilt: -0.05,
      breath: 1.8,
    };
    const hostBase = sampleOverlapPose(
      [
        { p: 0.0, pose: hostCarry },
        { p: 0.40, pose: hostExtend },
        { p: 0.66, pose: hostExtend },
        { p: 0.88, pose: hostPeace, hold: true },
        { p: 1.0, pose: hostPeace },
      ],
      p,
      { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
    );
    const hostBlended = plantWalkFeet(
      addIdleLife(blendLocomotion(hostBase, hostLoco), tSec, 0.85),
      hostLoco,
      effScale,
    );

    const guestReady: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.05,
      headTilt: 0.05,
      lShoulder: 0.22,
      lElbow: 0.58,
      rShoulder: 0.28,
      rElbow: 0.58,
    };
    const guestAccept: PoseRig = {
      ...POSE_GIVE_HANDOFF,
      pelvisDrop: 6,
      torsoLean: 0.14,
      headTilt: 0.10,
      lShoulder: 0.68,
      lElbow: 0.54,
      rShoulder: 0.88,
      rElbow: 0.44,
    };
    const guestShukr: PoseRig = {
      ...POSE_HEART_HANDS,
      pelvisDrop: 4,
      torsoLean: 0.08,
      headTilt: 0.10,
      breath: 1.9,
    };
    const guestRig = addIdleLife(
      sampleOverlapPose(
        [
          { p: 0.0, pose: guestReady },
          { p: 0.36, pose: guestReady },
          { p: 0.60, pose: guestAccept },
          { p: 0.86, pose: guestShukr, hold: true },
          { p: 1.0, pose: guestShukr },
        ],
        p,
        { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
      ),
      tSec,
      0.86,
    );

    return [
      {
        id: "zamzam_host_brother",
        x: hostLoco.x,
        facing: 1,
        foreshortenX: 1,
        rig: hostBlended,
        sk: computeSkeleton(hostLoco.x, groundY, effScale, 1, hostBlended),
        effScale,
        speed01: hostLoco.speed01,
      },
      {
        id: "zamzam_guest_brother",
        x: cx + 72,
        facing: -1,
        foreshortenX: 1,
        rig: guestRig,
        sk: computeSkeleton(cx + 72, groundY, effScale, -1, guestRig),
        effScale,
        speed01: 0,
      },
    ];
  }

  if (choreography === "guide_brother_with_lantern") {
    const effScale = scale * 1.08;
    const locoLeader = sampleLocomotion(
      [
        { p: 0.0, x: cx - 80 },
        { p: 0.88, x: cx + 128 },
        { p: 1.0, x: cx + 128 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const locoFollower = sampleLocomotion(
      [
        { p: 0.0, x: cx - 205 },
        { p: 0.90, x: cx + 8 },
        { p: 1.0, x: cx + 8 },
      ],
      p,
      shotDurSec,
      effScale,
      1,
    );
    const leaderHold: PoseRig = {
      ...POSE_STAND_IDLE,
      torsoLean: 0.04,
      headTilt: -0.06,
      rShoulder: 0.88,
      rElbow: 0.62,
      lShoulder: -0.10,
      lElbow: 0.30,
    };
    const leaderSettle: PoseRig = {
      ...leaderHold,
      torsoLean: -0.02,
      headTilt: -0.14,
      rShoulder: 0.96,
      rElbow: 0.54,
    };
    const baseLeader = sampleOverlapPose(
      [
        { p: 0.0, pose: POSE_STAND_IDLE },
        { p: 0.18, pose: leaderHold },
        { p: 0.56, pose: { ...leaderHold, rShoulder: 0.94, headTilt: -0.10 } },
        { p: 0.88, pose: leaderSettle, hold: true },
        { p: 1.0, pose: leaderSettle },
      ],
      p,
    );
    const followerStart: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 4,
      torsoLean: 0.14,
      headTilt: 0.18,
      lShoulder: -0.16,
      lElbow: 0.42,
      rShoulder: 0.18,
      rElbow: 0.48,
    };
    const followerUplift: PoseRig = {
      ...POSE_STAND_IDLE,
      pelvisDrop: 0,
      torsoLean: 0.02,
      headTilt: -0.10,
      lShoulder: -0.08,
      lElbow: 0.28,
      rShoulder: 0.34,
      rElbow: 0.72,
    };
    const baseFollower = sampleOverlapPose(
      [
        { p: 0.0, pose: followerStart },
        { p: 0.42, pose: { ...followerStart, torsoLean: 0.09, headTilt: 0.06 } },
        { p: 0.76, pose: followerUplift },
        { p: 0.94, pose: POSE_HEART_HANDS, hold: true },
        { p: 1.0, pose: POSE_HEART_HANDS },
      ],
      p,
    );
    const rigLeader = plantWalkFeet(
      addIdleLife(blendLocomotion(baseLeader, locoLeader), tSec, 0.85),
      locoLeader,
      effScale,
    );
    // Keep leader's lantern-holding right arm cleanly raised during locomotion
    rigLeader.rShoulder = lerp(rigLeader.rShoulder, baseLeader.rShoulder, 0.78);
    rigLeader.rElbow = lerp(rigLeader.rElbow, baseLeader.rElbow, 0.78);
    const rigFollower = plantWalkFeet(
      addIdleLife(blendLocomotion(baseFollower, locoFollower), tSec, 0.85),
      locoFollower,
      effScale,
    );
    return [
      {
        id: "guide_leader",
        x: locoLeader.x,
        facing: 1,
        foreshortenX: 1,
        rig: rigLeader,
        sk: computeSkeleton(locoLeader.x, groundY, effScale, 1, rigLeader),
        effScale,
        speed01: locoLeader.speed01,
        skinOverride: skin,
      },
      {
        id: "guided_brother",
        x: locoFollower.x,
        facing: 1,
        foreshortenX: 1,
        rig: rigFollower,
        sk: computeSkeleton(locoFollower.x, groundY, effScale, 1, rigFollower),
        effScale,
        speed01: locoFollower.speed01,
        skinOverride: skin === "sabr_ivory_glow" ? "sabr_rim_lit" : skin,
      },
    ];
  }

  // 8. Remaining single-actor rich choreographies (including new `walk_across` & `stand_dua`)
  const effScale = scale * 1.14;
  let ax = cx;
  let facing: 1 | -1 = 1;
  let foreshortenX = 1;
  let signedScaleX = 1;
  let useContinuousTurn = false;
  let speed01 = 0;
  let rig: PoseRig = POSE_STAND_IDLE;
  let activeLoco: LocomotionSample | null = null;

  switch (choreography) {
    case "walk_across": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 150 },
          { p: 0.92, x: cx + 110 },
          { p: 1.0, x: cx + 110 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      facing = loco.facing;
      speed01 = loco.speed01;
      activeLoco = loco;
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.85, pose: { ...POSE_STAND_IDLE, torsoLean: 0.05 } },
          { p: 1.0, pose: POSE_STAND_IDLE },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "stand_dua": {
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: POSE_STAND_IDLE },
            { p: 0.18, pose: { ...POSE_STAND_IDLE, torsoLean: 0.05, lShoulder: -0.2, rShoulder: 0.05 } },
            { p: 0.52, pose: { ...POSE_DUA_RAISED, lShoulder: 0.84, rShoulder: 1.04 } },
            { p: 0.72, pose: POSE_DUA_RAISED },
            { p: 0.94, pose: POSE_DUA_RAISED, hold: true },
            { p: 1.0, pose: POSE_DUA_RAISED },
          ],
          p,
        ),
        tSec,
        0.9,
      );
      break;
    }

    case "walk_hunched_boulder_to_free": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 115 },
          { p: 0.52, x: cx + 10 },
          { p: 1.0, x: cx + 10 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const dropRelief: PoseRig = {
        ...POSE_HUNCHED_BURDEN,
        pelvisDrop: POSE_HUNCHED_BURDEN.pelvisDrop + 4,
        lShoulder: -0.25,
        lElbow: 0.65,
        rShoulder: 0.35,
        rElbow: 0.65,
      };
      const freeOver: PoseRig = { ...POSE_VICTORY_FREE, lShoulder: -2.44, rShoulder: 2.44, headTilt: -0.24 };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_HUNCHED_BURDEN },
          { p: 0.44, pose: POSE_HUNCHED_BURDEN },
          { p: 0.60, pose: dropRelief },
          { p: 0.88, pose: freeOver },
          { p: 0.96, pose: POSE_VICTORY_FREE, hold: true },
          { p: 1.0, pose: POSE_VICTORY_FREE },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco, { hunched: true }), tSec, 0.85);
      break;
    }

    case "wake_from_bed_to_salah": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 115 },
          { p: 0.36, x: cx - 115 },
          { p: 0.84, x: cx + 22 },
          { p: 1.0, x: cx + 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      // Intermediate squat keeps foot grounded (`stanceFootY >= 0`) past `pelvisDrop = 32` so `computeSkeleton`'s IK offset stays 0
      const crouchRise: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 38,
        pelvisShiftX: -4,
        torsoLean: 0.22,
        headTilt: 0.12,
        lHip: 0.55,
        lKnee: 1.15,
        rHip: 0.62,
        rKnee: 1.20,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_SIT_READ },
          { p: 0.16, pose: crouchRise },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.82, pose: POSE_STAND_IDLE },
          { p: 0.97, pose: POSE_DUA_RAISED, hold: true },
          { p: 1.0, pose: POSE_DUA_RAISED },
        ],
        p,
      );
      rig = addIdleLife(
        blendLocomotion(base, loco),
        tSec,
        lerp(0.35, 0.85, smoothstep((p - 0.18) / 0.18)),
      );
      break;
    }

    case "turn_from_phone_to_quran": {
      const phonePose: PoseRig = {
        ...POSE_STAND_IDLE,
        headTilt: 0.30,
        rShoulder: 0.72,
        rElbow: 1.02,
      };
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 80 },
          { p: 0.36, x: cx - 80 },
          { p: 0.76, x: cx - 5 },
          { p: 1.0, x: cx - 5 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const crouchSit: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 38,
        pelvisShiftX: -4,
        torsoLean: 0.18,
        headTilt: 0.16,
        lHip: 0.55,
        lKnee: 1.15,
        rHip: 0.62,
        rKnee: 1.20,
        lShoulder: 0.22,
        lElbow: 0.80,
        rShoulder: 0.45,
        rElbow: 0.82,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: phonePose },
          { p: 0.18, pose: phonePose },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.78, pose: POSE_STAND_IDLE },
          { p: 0.88, pose: crouchSit },
          { p: 0.98, pose: POSE_SIT_READ, hold: true },
          { p: 1.0, pose: POSE_SIT_READ },
        ],
        p,
      );
      rig = addIdleLife(
        blendLocomotion(base, loco),
        tSec,
        lerp(0.85, 0.35, smoothstep((p - 0.78) / 0.14)),
      );
      const turn = sampleSmoothTurn(-1, 1, p, 0.20, 0.38);
      facing = turn.facing;
      foreshortenX = turn.foreshortenX;
      signedScaleX = -(1 - 2 * smoothstep((p - 0.20) / 0.18));
      useContinuousTurn = true;
      break;
    }

    case "sit_read_turning_pages": {
      ax = cx - 145;
      const readIdle: PoseRig = { ...POSE_SIT_READ, headTilt: 0.28, rShoulder: 0.60, rElbow: 1.05 };
      const reachPage: PoseRig = { ...POSE_SIT_READ, headTilt: 0.22, rShoulder: 0.96, rElbow: 0.56, torsoLean: 0.24 };
      const turnPage: PoseRig = { ...POSE_SIT_READ, headTilt: 0.26, rShoulder: 0.78, rElbow: 0.86, torsoLean: 0.16 };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: readIdle },
            { p: 0.28, pose: reachPage },
            { p: 0.48, pose: turnPage },
            { p: 0.68, pose: readIdle },
            { p: 0.86, pose: reachPage },
            { p: 1.0, pose: readIdle },
          ],
          p,
        ),
        tSec,
        0.35,
      );
      break;
    }

    case "brace_shield_against_arrows": {
      ax = cx + 55;
      const pulse = clamp01(params.extraState?.impactPulse ?? 0);
      const alertReady: PoseRig = {
        ...POSE_SHIELD_BRACE,
        pelvisDrop: 4,
        torsoLean: 0.05,
        headTilt: 0.04,
        lShoulder: -0.22,
        lElbow: 0.58,
        rShoulder: POSE_SHIELD_BRACE.rShoulder - 0.36,
        rElbow: POSE_SHIELD_BRACE.rElbow + 0.24,
      };
      const shieldRaise: PoseRig = {
        ...POSE_SHIELD_BRACE,
        pelvisDrop: 10 + pulse * 2.5,
        torsoLean: 0.14 - pulse * 0.06,
        headTilt: -0.04,
        lShoulder: -0.44,
        lElbow: 0.84,
        rShoulder: POSE_SHIELD_BRACE.rShoulder + 0.14 - pulse * 0.08,
        rElbow: POSE_SHIELD_BRACE.rElbow - 0.06 + pulse * 0.12,
      };
      const impactAbsorb: PoseRig = {
        ...POSE_SHIELD_BRACE,
        pelvisDrop: 15 + pulse * 3.5,
        pelvisShiftX: -5,
        torsoLean: 0.06 - pulse * 0.08,
        headTilt: -0.09,
        lShoulder: -0.56,
        lElbow: 0.96,
        rShoulder: POSE_SHIELD_BRACE.rShoulder - 0.10 - pulse * 0.10,
        rElbow: POSE_SHIELD_BRACE.rElbow + 0.18 + pulse * 0.12,
      };
      const counterFirm: PoseRig = {
        ...POSE_SHIELD_BRACE,
        pelvisDrop: 11 + pulse * 2.0,
        pelvisShiftX: 4,
        torsoLean: 0.18 - pulse * 0.06,
        headTilt: -0.07,
        lShoulder: -0.34,
        lElbow: 0.72,
        rShoulder: POSE_SHIELD_BRACE.rShoulder + 0.20 - pulse * 0.06,
        rElbow: POSE_SHIELD_BRACE.rElbow - 0.10 + pulse * 0.08,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: alertReady },
            { p: 0.26, pose: shieldRaise },
            { p: 0.52, pose: impactAbsorb },
            { p: 0.78, pose: counterFirm },
            { p: 1.0, pose: shieldRaise },
          ],
          p,
        ),
        tSec,
        0.85,
      );
      break;
    }

    case "strain_and_snap_chains": {
      const pullDeep: PoseRig = { ...POSE_CHAIN_STRAIN, pelvisDrop: 18, torsoLean: 0.34, lShoulder: -0.58, rShoulder: 0.42 };
      const burstOver: PoseRig = { ...POSE_VICTORY_FREE, lShoulder: -2.52, rShoulder: 2.52, headTilt: -0.28 };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: POSE_CHAIN_STRAIN },
            { p: 0.22, pose: pullDeep },
            { p: 0.36, pose: { ...pullDeep, torsoLean: 0.38 } },
            { p: 0.64, pose: burstOver },
            { p: 0.88, pose: POSE_VICTORY_FREE, hold: true },
            { p: 1.0, pose: POSE_VICTORY_FREE },
          ],
          p,
        ),
        tSec,
        0.85,
      );
      break;
    }

    case "catch_falling_leaves": {
      ax = cx - 115;
      const catchPose: PoseRig = { ...POSE_GIVE_HANDOFF, headTilt: -0.18, rShoulder: 1.45, rElbow: 0.42 };
      const reachHigh: PoseRig = { ...catchPose, rShoulder: 1.62, rElbow: 0.30, pelvisDrop: -2 };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: POSE_STAND_IDLE },
            { p: 0.36, pose: reachHigh },
            { p: 0.62, pose: catchPose },
            { p: 0.88, pose: POSE_HEART_HANDS, hold: true },
            { p: 1.0, pose: POSE_HEART_HANDS },
          ],
          p,
        ),
        tSec,
        0.9,
      );
      break;
    }

    case "place_deed_on_mizan": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 175 },
          { p: 0.54, x: cx - 110 },
          { p: 1.0, x: cx - 110 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.44, pose: POSE_STAND_IDLE },
          { p: 0.68, pose: POSE_GIVE_HANDOFF },
          { p: 0.88, pose: POSE_HEART_HANDS, hold: true },
          { p: 1.0, pose: POSE_HEART_HANDS },
        ],
        p,
      );
      let blended = blendLocomotion(base, loco);
      const armBlendW = smoothstep((p - 0.44) / 0.12);
      if (armBlendW > 0.001) {
        blended = {
          ...blended,
          rShoulder: lerp(blended.rShoulder, base.rShoulder, armBlendW),
          rElbow: lerp(blended.rElbow, base.rElbow, armBlendW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.85);
      break;
    }

    case "carry_lantern_walk": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 110 },
          { p: 0.88, x: cx + 75 },
          { p: 1.0, x: cx + 75 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const cueBoost = clamp01(params.extraState?.cuePulse ?? 0);
      const holdPose: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.06,
        headTilt: -0.06 - cueBoost * 0.08,
        rShoulder: 0.96 + cueBoost * 0.24,
        rElbow: 1.12 - cueBoost * 0.14,
      };
      const raisedPose: PoseRig = {
        ...holdPose,
        rShoulder: 1.12 + cueBoost * 0.22,
        rElbow: 1.04 - cueBoost * 0.12,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdPose },
          { p: 0.45, pose: raisedPose },
          { p: 0.92, pose: holdPose },
          { p: 1.0, pose: holdPose },
        ],
        p,
      );
      let blended = blendLocomotion(base, loco);
      // Keep right arm steadily holding the glowing lantern forward during locomotion
      blended = {
        ...blended,
        rShoulder: base.rShoulder + Math.sin(tSec * 2.1) * 0.04,
        rElbow: base.rElbow,
      };
      rig = addIdleLife(blended, tSec, 0.85);
      break;
    }

    case "sit_by_hearth": {
      ax = cx - 85;
      const cueBoost = clamp01(params.extraState?.cuePulse ?? 0);
      const calmSit: PoseRig = {
        ...POSE_SIT_READ,
        torsoLean: 0.06,
        headTilt: -0.05,
        lShoulder: 0.42,
        lElbow: 0.95,
        rShoulder: 0.68,
        rElbow: 0.98,
      };
      const warmHands: PoseRig = {
        ...calmSit,
        torsoLean: 0.12 + cueBoost * 0.04,
        headTilt: -0.02,
        lShoulder: 0.64,
        lElbow: 0.86,
        rShoulder: 0.84 + cueBoost * 0.08,
        rElbow: 0.86,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: calmSit },
            { p: 0.35, pose: warmHands },
            { p: 0.68, pose: calmSit },
            { p: 0.90, pose: warmHands },
            { p: 1.0, pose: calmSit },
          ],
          p,
        ),
        tSec,
        0.35,
      );
      break;
    }

    case "turn_at_crossroads": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 95 },
          { p: 0.50, x: cx - 8 },
          { p: 1.0, x: cx - 8 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const inspectLeft: PoseRig = {
        ...POSE_STAND_IDLE,
        headTilt: -0.14,
        torsoLean: -0.02,
        rShoulder: 0.48,
        rElbow: 0.82,
      };
      const resolveRight: PoseRig = {
        ...POSE_STAND_IDLE,
        headTilt: -0.16,
        torsoLean: 0.04,
        rShoulder: 0.92,
        rElbow: 0.46,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: POSE_STAND_IDLE },
          { p: 0.64, pose: inspectLeft },
          { p: 0.84, pose: resolveRight },
          { p: 0.96, pose: POSE_STAND_IDLE, hold: true },
          { p: 1.0, pose: POSE_STAND_IDLE },
        ],
        p,
      );
      let blended = blendLocomotion(base, loco);
      const upperW = smoothstep((p - 0.46) / 0.14);
      if (upperW > 0.001) {
        blended = {
          ...blended,
          headTilt: lerp(blended.headTilt, base.headTilt, upperW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, upperW),
          rElbow: lerp(blended.rElbow, base.rElbow, upperW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.85);
      // Subtle smooth glance turnaround toward left path and back right without abrupt flips
      const lookLeft = Math.sin(smoothstep((p - 0.50) / 0.34) * Math.PI);
      signedScaleX = 1 - lookLeft * 0.45;
      foreshortenX = Math.max(0.25, signedScaleX);
      useContinuousTurn = true;
      break;
    }

    case "offer_sadaqah_generosity": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 108 },
          { p: 0.42, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const warmOffer: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        torsoLean: 0.16,
        headTilt: 0.08,
        lShoulder: 0.72,
        lElbow: 0.42,
        rShoulder: 1.08,
        rElbow: 0.34,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: warmOffer },
          { p: 0.76, pose: { ...warmOffer, breath: 1.5 }, hold: true },
          { p: 0.92, pose: POSE_HEART_HANDS },
          { p: 1.0, pose: POSE_HEART_HANDS },
        ],
        p,
      );
      let blended = blendLocomotion(base, loco);
      const upperW = smoothstep((p - 0.36) / 0.14);
      if (upperW > 0.001) {
        blended = {
          ...blended,
          torsoLean: lerp(blended.torsoLean, base.torsoLean, upperW),
          headTilt: lerp(blended.headTilt, base.headTilt, upperW),
          lShoulder: lerp(blended.lShoulder, base.lShoulder, upperW),
          lElbow: lerp(blended.lElbow, base.lElbow, upperW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, upperW),
          rElbow: lerp(blended.rElbow, base.rElbow, upperW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.85);
      break;
    }

    case "knock_mercy_door_open": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 115 },
          { p: 0.38, x: cx - 28 },
          { p: 0.74, x: cx - 28 },
          { p: 1.0, x: cx - 44 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const knockRaise: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.08,
        headTilt: -0.06,
        rShoulder: 1.14,
        rElbow: 1.02,
      };
      const knockTap: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.14,
        headTilt: -0.08,
        rShoulder: 1.32,
        rElbow: 0.62,
      };
      const aweReceive: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.06,
        headTilt: -0.22,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: knockRaise },
          { p: 0.57, pose: knockTap },
          { p: 0.65, pose: knockRaise },
          { p: 0.73, pose: knockTap },
          { p: 0.90, pose: aweReceive },
          { p: 1.0, pose: aweReceive },
        ],
        p,
      );
      let blended = blendLocomotion(base, loco);
      const upperW = smoothstep((p - 0.34) / 0.12);
      if (upperW > 0.001) {
        blended = {
          ...blended,
          torsoLean: lerp(blended.torsoLean, base.torsoLean, upperW),
          headTilt: lerp(blended.headTilt, base.headTilt, upperW),
          lShoulder: lerp(blended.lShoulder, base.lShoulder, upperW),
          lElbow: lerp(blended.lElbow, base.lElbow, upperW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, upperW),
          rElbow: lerp(blended.rElbow, base.rElbow, upperW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.8);
      break;
    }

    case "calm_anger_sit_sakina": {
      const tenseStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.22,
        headTilt: 0.12,
        lShoulder: -0.26,
        lElbow: 0.56,
        rShoulder: 0.42,
        rElbow: 0.78,
      };
      const deepInhale: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.14,
        breath: 2.2,
      };
      const seatedCalm: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        torsoLean: 0.02,
        headTilt: 0.06,
        lShoulder: 0.36,
        lElbow: 0.88,
        rShoulder: 0.44,
        rElbow: 0.92,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: tenseStart },
            { p: 0.28, pose: deepInhale },
            { p: 0.62, pose: seatedCalm },
            { p: 0.86, pose: { ...seatedCalm, headTilt: -0.06, breath: 1.6 }, hold: true },
            { p: 1.0, pose: seatedCalm },
          ],
          p,
        ),
        tSec,
        0.55,
      );
      ax = cx;
      break;
    }

    case "ascend_steps_to_light": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 145 },
          { p: 0.74, x: cx + 28 },
          { p: 1.0, x: cx + 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const climbLean: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.16,
        headTilt: -0.14,
      };
      const summitAwe: PoseRig = {
        ...POSE_DUA_RAISED,
        torsoLean: -0.05,
        headTilt: -0.22,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: climbLean },
          { p: 0.66, pose: climbLean },
          { p: 0.86, pose: summitAwe },
          { p: 1.0, pose: summitAwe },
        ],
        p,
      );
      const climbLift = smoothstep(clamp01(p / 0.76)) * 4;
      let blended = blendLocomotion(base, loco);
      blended = {
        ...blended,
        pelvisDrop: blended.pelvisDrop - climbLift,
      };
      const upperW = smoothstep((p - 0.66) / 0.14);
      if (upperW > 0.001) {
        blended = {
          ...blended,
          torsoLean: lerp(blended.torsoLean, base.torsoLean, upperW),
          headTilt: lerp(blended.headTilt, base.headTilt, upperW),
          lShoulder: lerp(blended.lShoulder, base.lShoulder, upperW),
          lElbow: lerp(blended.lElbow, base.lElbow, upperW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, upperW),
          rElbow: lerp(blended.rElbow, base.rElbow, upperW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.8);
      break;
    }

    case "spiral_purification_stand": {
      const heavyStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.11,
        headTilt: 0.16,
        lShoulder: -0.18,
        lElbow: 0.34,
        rShoulder: 0.16,
        rElbow: 0.42,
      };
      const liftChest: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: 0.01,
        headTilt: -0.08,
        lShoulder: 0.30,
        lElbow: 0.78,
        rShoulder: 0.56,
        rElbow: 0.88,
        breath: 1.8,
      };
      const purifiedOpen: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.05,
        headTilt: -0.20,
        lShoulder: -0.42,
        lElbow: 0.58,
        rShoulder: 0.78,
        rElbow: 0.52,
        breath: 2.2,
      };
      const sereneHeart: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.02,
        headTilt: -0.14,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: heavyStart },
            { p: 0.30, pose: liftChest },
            { p: 0.62, pose: purifiedOpen },
            { p: 0.90, pose: sereneHeart, hold: true },
            { p: 1.0, pose: sereneHeart },
          ],
          p,
        ),
        tSec,
        0.95,
      );
      break;
    }

    case "open_lattice_to_dawn": {
      const cueBoost = clamp01(params.extraState?.cuePulse ?? 0);
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: 0.24,
        lElbow: 0.48,
        rShoulder: 0.28,
        rElbow: 0.52,
      };
      const gripLatches: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.02,
        lShoulder: 0.88,
        lElbow: 0.72,
        rShoulder: 0.94,
        rElbow: 0.68,
      };
      const pushShuttersWide: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.10,
        lShoulder: 1.18,
        lElbow: 0.24,
        rShoulder: 1.24,
        rElbow: 0.22,
        breath: 1.8,
      };
      const baskInDawn: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.06,
        headTilt: -0.24 - cueBoost * 0.04,
        lShoulder: -0.24,
        lElbow: 0.52,
        rShoulder: 0.72,
        rElbow: 0.48,
        breath: 2.3,
      };
      const gratefulHeart: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.02,
        headTilt: -0.16,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: approachPose },
            { p: 0.20, pose: gripLatches },
            { p: 0.44, pose: pushShuttersWide },
            { p: 0.66, pose: baskInDawn },
            { p: 0.86, pose: gratefulHeart, hold: true },
            { p: 1.0, pose: gratefulHeart },
          ],
          p,
          { armLag: 0.024, headLag: 0.032, robeLag: 0.045 },
        ),
        tSec,
        0.92,
      );
      break;
    }

    case "pour_hospitality_ewer": {
      const cueBoost = clamp01(params.extraState?.cuePulse ?? 0);
      const gatherEwer: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.14,
        lShoulder: 0.42,
        lElbow: 0.86,
        rShoulder: 0.48,
        rElbow: 0.92,
      };
      const liftEwerHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.11,
        headTilt: 0.22,
        lShoulder: 0.64,
        lElbow: 0.92,
        rShoulder: 1.12,
        rElbow: 0.68,
      };
      const sustainedPour: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.14 + cueBoost * 0.03,
        headTilt: 0.26,
        lShoulder: 0.68,
        lElbow: 0.88,
        rShoulder: 1.24,
        rElbow: 0.56,
        breath: 1.4,
      };
      const extendCupOffer: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.06,
        lShoulder: 0.96,
        lElbow: 0.34,
        rShoulder: 0.42,
        rElbow: 0.88,
      };
      const humbleSettle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: 0.04,
        headTilt: 0.08,
        lShoulder: 0.36,
        lElbow: 0.72,
        rShoulder: 0.28,
        rElbow: 0.74,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: gatherEwer },
            { p: 0.22, pose: liftEwerHigh },
            { p: 0.48, pose: sustainedPour },
            { p: 0.72, pose: extendCupOffer },
            { p: 0.92, pose: humbleSettle, hold: true },
            { p: 1.0, pose: humbleSettle },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.040 },
        ),
        tSec,
        0.85,
      );
      break;
    }

    case "walk_and_unlock_arch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 108 },
          { p: 0.46, x: cx - 8 },
          { p: 0.78, x: cx - 8 },
          { p: 1.0, x: cx + 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachKey: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.12,
        headTilt: -0.04,
        lShoulder: 0.18,
        lElbow: 0.56,
        rShoulder: 1.06,
        rElbow: 0.38,
      };
      const turnKeyLock: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.14,
        headTilt: -0.08,
        lShoulder: 0.24,
        lElbow: 0.62,
        rShoulder: 1.18,
        rElbow: 0.24,
      };
      const openIntoLight: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.20,
        lShoulder: -0.18,
        lElbow: 0.46,
        rShoulder: 0.88,
        rElbow: 0.44,
        breath: 2.0,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.42, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: reachKey },
          { p: 0.72, pose: turnKeyLock },
          { p: 0.88, pose: openIntoLight },
          { p: 1.0, pose: openIntoLight },
        ],
        p,
      );
      let blended = blendLocomotion(base, loco);
      const keyW = smoothstep((p - 0.42) / 0.12);
      if (keyW > 0.001) {
        blended = {
          ...blended,
          headTilt: lerp(blended.headTilt, base.headTilt, keyW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, keyW),
          rElbow: lerp(blended.rElbow, base.rElbow, keyW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.88);
      break;
    }

    case "make_wudu_ablution": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 96 },
          { p: 0.36, x: cx - 32 },
          { p: 1.0, x: cx - 32 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const stoopCup: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 18,
        torsoLean: 0.32,
        headTilt: 0.28,
        lHip: 0.22,
        lKnee: 0.44,
        rHip: 0.26,
        rKnee: 0.48,
        lShoulder: 0.56,
        lElbow: 0.88,
        rShoulder: 0.64,
        rElbow: 0.84,
      };
      const rinseLift: PoseRig = {
        ...stoopCup,
        pelvisDrop: 12,
        torsoLean: 0.22,
        headTilt: 0.16,
        lShoulder: 0.48,
        lElbow: 1.18,
        rShoulder: 0.72,
        rElbow: 1.12,
      };
      const washForearm: PoseRig = {
        ...stoopCup,
        pelvisDrop: 15,
        torsoLean: 0.26,
        headTilt: 0.22,
        lShoulder: 0.66,
        lElbow: 0.98,
        rShoulder: 0.54,
        rElbow: 1.06,
      };
      const refreshStand: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.02,
        headTilt: -0.14,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.50, pose: stoopCup },
          { p: 0.64, pose: rinseLift },
          { p: 0.78, pose: washForearm },
          { p: 0.94, pose: refreshStand, hold: true },
          { p: 1.0, pose: refreshStand },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "plant_olive_sapling_grow": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 98 },
          { p: 0.34, x: cx - 36 },
          { p: 1.0, x: cx - 36 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      // Intermediate grounded crouch avoids vertical foot-snap while lowering & rising!
      const crouchMid: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 36,
        pelvisShiftX: -4,
        torsoLean: 0.26,
        headTilt: 0.22,
        lHip: 0.52,
        lKnee: 1.12,
        rHip: 0.58,
        rKnee: 1.16,
        lShoulder: 0.42,
        lElbow: 0.74,
        rShoulder: 0.54,
        rElbow: 0.70,
      };
      const plantLow: PoseRig = {
        ...crouchMid,
        pelvisDrop: 46,
        torsoLean: 0.40,
        headTilt: 0.34,
        lHip: 0.68,
        lKnee: 1.32,
        rHip: 0.74,
        rKnee: 1.34,
        lShoulder: 0.68,
        lElbow: 0.54,
        rShoulder: 0.76,
        rElbow: 0.48,
      };
      const patEarth: PoseRig = {
        ...plantLow,
        lShoulder: 0.58,
        lElbow: 0.74,
        rShoulder: 0.82,
        rElbow: 0.60,
      };
      const gazeSapling: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.04,
        headTilt: -0.18,
        lShoulder: -0.14,
        lElbow: 0.36,
        rShoulder: 0.48,
        rElbow: 0.64,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.32, pose: POSE_STAND_IDLE },
          { p: 0.45, pose: crouchMid },
          { p: 0.56, pose: plantLow },
          { p: 0.67, pose: patEarth },
          { p: 0.80, pose: crouchMid },
          { p: 0.94, pose: gazeSapling, hold: true },
          { p: 1.0, pose: gazeSapling },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.75);
      break;
    }

    case "step_through_sanctuary_gate": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.46, x: cx - 64 },
          { p: 0.96, x: cx + 64 },
          { p: 1.0, x: cx + 64 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bracePush: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.18,
        headTilt: 0.06,
        lShoulder: 0.78,
        lElbow: 0.72,
        rShoulder: 0.88,
        rElbow: 0.66,
      };
      const pushWide: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.12,
        headTilt: -0.06,
        lShoulder: 0.98,
        lElbow: 0.44,
        rShoulder: 1.04,
        rElbow: 0.40,
      };
      const pushRelease: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.05,
        headTilt: -0.09,
        lShoulder: 0.24,
        lElbow: 0.44,
        rShoulder: 0.28,
        rElbow: 0.42,
      };
      const enterSerene: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.03,
        headTilt: -0.16,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.18, pose: bracePush },
          { p: 0.34, pose: pushWide },
          { p: 0.54, pose: pushRelease },
          { p: 0.78, pose: { ...POSE_STAND_IDLE, torsoLean: 0.02, headTilt: -0.12 } },
          { p: 0.96, pose: enterSerene, hold: true },
          { p: 1.0, pose: enterSerene },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "plant_olive_nurture": {
      const kneelReach: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 46,
        torsoLean: 0.28,
        headTilt: 0.26,
        lShoulder: 0.56,
        lElbow: 0.54,
        rShoulder: 0.68,
        rElbow: 0.48,
      };
      const pressEarth: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 52,
        torsoLean: 0.34,
        headTilt: 0.32,
        lShoulder: 0.72,
        lElbow: 0.38,
        rShoulder: 0.82,
        rElbow: 0.34,
      };
      const cupWaterPour: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 42,
        torsoLean: 0.20,
        headTilt: 0.20,
        lShoulder: 0.48,
        lElbow: 0.72,
        rShoulder: 0.96,
        rElbow: 0.42,
        breath: 1.4,
      };
      const gazeSprout: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 36,
        torsoLean: 0.06,
        headTilt: -0.10,
        lShoulder: 0.26,
        lElbow: 0.86,
        rShoulder: 0.34,
        rElbow: 0.84,
        breath: 2.0,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: kneelReach },
            { p: 0.28, pose: pressEarth },
            { p: 0.60, pose: cupWaterPour },
            { p: 0.88, pose: gazeSprout, hold: true },
            { p: 1.0, pose: gazeSprout },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.042 },
        ),
        tSec,
        0.86,
      );
      break;
    }

    case "unroll_mushaf_sanctuary": {
      const cueBoost = clamp01(params.extraState?.cuePulse ?? 0);
      const approachLectern: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.10,
        headTilt: 0.14,
        lShoulder: 0.32,
        lElbow: 0.68,
        rShoulder: 0.36,
        rElbow: 0.66,
      };
      const unfurlScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.20,
        headTilt: 0.28,
        lShoulder: 0.72,
        lElbow: 0.46,
        rShoulder: 0.82,
        rElbow: 0.42,
      };
      const tadabburRead: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.14 + cueBoost * 0.02,
        headTilt: 0.24,
        lShoulder: 0.54,
        lElbow: 0.74,
        rShoulder: 0.62,
        rElbow: 0.70,
        breath: 1.6,
      };
      const heartReflect: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 1,
        torsoLean: -0.02,
        headTilt: -0.14,
        breath: 2.1,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: approachLectern },
            { p: 0.26, pose: unfurlScroll },
            { p: 0.58, pose: tadabburRead },
            { p: 0.86, pose: heartReflect, hold: true },
            { p: 1.0, pose: heartReflect },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.040 },
        ),
        tSec,
        0.90,
      );
      break;
    }

    case "step_onto_prayer_mat_qiyam": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 92 },
          { p: 0.46, x: cx },
          { p: 1.0, x: cx },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const takbirLift: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: 0.02,
        headTilt: 0.10,
        lShoulder: 0.62,
        lElbow: 1.12,
        rShoulder: 0.68,
        rElbow: 1.14,
      };
      const qiyamFolded: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 0,
        torsoLean: 0.04,
        headTilt: 0.16,
        lShoulder: 0.24,
        lElbow: 1.16,
        rShoulder: 0.28,
        rElbow: 1.18,
        breath: 1.9,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.44, pose: POSE_STAND_IDLE },
          { p: 0.64, pose: takbirLift },
          { p: 0.86, pose: qiyamFolded, hold: true },
          { p: 1.0, pose: qiyamFolded },
        ],
        p,
        { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
      );
      let blended = blendLocomotion(base, loco);
      const qiyamW = smoothstep((p - 0.44) / 0.16);
      if (qiyamW > 0.001) {
        blended = {
          ...blended,
          headTilt: lerp(blended.headTilt, base.headTilt, qiyamW),
          lShoulder: lerp(blended.lShoulder, base.lShoulder, qiyamW),
          lElbow: lerp(blended.lElbow, base.lElbow, qiyamW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, qiyamW),
          rElbow: lerp(blended.rElbow, base.rElbow, qiyamW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.88);
      break;
    }

    case "shelter_sapling_in_gale": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 94 },
          { p: 0.34, x: cx - 34 },
          { p: 1.0, x: cx - 34 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const braceCrouch: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 30,
        pelvisShiftX: -4,
        torsoLean: 0.28,
        headTilt: 0.22,
        lHip: 0.44,
        lKnee: 0.94,
        rHip: 0.48,
        rKnee: 0.98,
        lShoulder: 0.56,
        lElbow: 0.72,
        rShoulder: 0.68,
        rElbow: 0.62,
      };
      const stakeFirm: PoseRig = {
        ...braceCrouch,
        pelvisDrop: 38,
        torsoLean: 0.36,
        lHip: 0.56,
        lKnee: 1.14,
        rHip: 0.60,
        rKnee: 1.18,
        lShoulder: 0.70,
        lElbow: 0.58,
        rShoulder: 0.78,
        rElbow: 0.52,
      };
      const standBloom: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.04,
        headTilt: -0.18,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.50, pose: braceCrouch },
          { p: 0.66, pose: stakeFirm },
          { p: 0.80, pose: braceCrouch },
          { p: 0.94, pose: standBloom, hold: true },
          { p: 1.0, pose: standBloom },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "ignite_courtyard_brazier": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 88 },
          { p: 0.34, x: cx - 32 },
          { p: 1.0, x: cx - 32 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const leanIgnite: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 18,
        torsoLean: 0.30,
        headTilt: 0.26,
        lHip: 0.24,
        lKnee: 0.46,
        rHip: 0.28,
        rKnee: 0.50,
        lShoulder: 0.46,
        lElbow: 0.78,
        rShoulder: 0.82,
        rElbow: 0.48,
      };
      const warmHands: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: 0.56,
        lElbow: 0.92,
        rShoulder: 0.62,
        rElbow: 0.88,
      };
      const sereneWarmth: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.02,
        headTilt: -0.14,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.52, pose: leanIgnite },
          { p: 0.74, pose: warmHands },
          { p: 0.94, pose: sereneWarmth, hold: true },
          { p: 1.0, pose: sereneWarmth },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.88);
      break;
    }

    case "guard_amanah_chest": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 90 },
          { p: 0.34, x: cx - 30 },
          { p: 1.0, x: cx - 30 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const lowerLid: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 26,
        torsoLean: 0.30,
        headTilt: 0.26,
        lHip: 0.38,
        lKnee: 0.80,
        rHip: 0.42,
        rKnee: 0.84,
        lShoulder: 0.62,
        lElbow: 0.68,
        rShoulder: 0.74,
        rElbow: 0.56,
      };
      const lockClasp: PoseRig = {
        ...lowerLid,
        pelvisDrop: 32,
        lHip: 0.46,
        lKnee: 0.96,
        rHip: 0.50,
        rKnee: 1.00,
        lShoulder: 0.70,
        lElbow: 0.74,
        rShoulder: 0.82,
        rElbow: 0.64,
      };
      const honorStand: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.03,
        headTilt: -0.16,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.50, pose: lowerLid },
          { p: 0.66, pose: lockClasp },
          { p: 0.80, pose: lowerLid },
          { p: 0.94, pose: honorStand, hold: true },
          { p: 1.0, pose: honorStand },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "clear_path_waymarker": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 98 },
          { p: 0.34, x: cx - 34 },
          { p: 1.0, x: cx - 34 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sweepLeft: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 24,
        torsoLean: 0.28,
        headTilt: 0.24,
        lHip: 0.36,
        lKnee: 0.76,
        rHip: 0.40,
        rKnee: 0.80,
        lShoulder: 0.42,
        lElbow: 0.74,
        rShoulder: 0.64,
        rElbow: 0.58,
      };
      const sweepRight: PoseRig = {
        ...sweepLeft,
        torsoLean: 0.34,
        rShoulder: 0.84,
        rElbow: 0.44,
      };
      const gazePathForward: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.04,
        headTilt: -0.16,
        lShoulder: -0.12,
        lElbow: 0.34,
        rShoulder: 0.62,
        rElbow: 0.42,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: sweepLeft },
          { p: 0.60, pose: sweepRight },
          { p: 0.74, pose: sweepLeft },
          { p: 0.92, pose: gazePathForward, hold: true },
          { p: 1.0, pose: gazePathForward },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.88);
      break;
    }

    case "lift_and_set_keystone": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 86 },
          { p: 0.36, x: cx - 32 },
          { p: 1.0, x: cx - 32 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const gripStone: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 24,
        torsoLean: 0.30,
        headTilt: 0.24,
        lHip: 0.34,
        lKnee: 0.72,
        rHip: 0.38,
        rKnee: 0.76,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.56,
        rElbow: 0.62,
      };
      const liftChest: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.66,
        lElbow: 0.92,
        rShoulder: 0.78,
        rElbow: 0.86,
      };
      const seatStone: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.04,
        lShoulder: 0.78,
        lElbow: 0.54,
        rShoulder: 0.92,
        rElbow: 0.48,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.52, pose: gripStone },
          { p: 0.70, pose: liftChest },
          { p: 0.88, pose: seatStone, hold: true },
          { p: 1.0, pose: seatStone },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_charity_water_trough": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 86 },
          { p: 0.36, x: cx - 34 },
          { p: 1.0, x: cx - 34 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdPitcher: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.14,
        headTilt: 0.14,
        lShoulder: 0.48,
        lElbow: 0.82,
        rShoulder: 0.68,
        rElbow: 0.74,
      };
      const pourStream: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.24,
        headTilt: 0.22,
        lHip: 0.18,
        lKnee: 0.36,
        rHip: 0.22,
        rKnee: 0.40,
        lShoulder: 0.56,
        lElbow: 0.76,
        rShoulder: 0.88,
        rElbow: 0.52,
      };
      const calmSettle: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.34,
        lElbow: 0.76,
        rShoulder: 0.46,
        rElbow: 0.72,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.50, pose: holdPitcher },
          { p: 0.70, pose: pourStream },
          { p: 0.90, pose: calmSettle, hold: true },
          { p: 1.0, pose: calmSettle },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "open_scholar_chest_light": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 86 },
          { p: 0.36, x: cx - 36 },
          { p: 1.0, x: cx - 36 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const openLid: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 24,
        torsoLean: 0.28,
        headTilt: 0.24,
        lHip: 0.34,
        lKnee: 0.72,
        rHip: 0.38,
        rKnee: 0.76,
        lShoulder: 0.42,
        lElbow: 0.66,
        rShoulder: 0.68,
        rElbow: 0.54,
      };
      const raiseBook: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.68,
        lElbow: 0.88,
        rShoulder: 0.82,
        rElbow: 0.84,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: openLid },
          { p: 0.76, pose: raiseBook, hold: true },
          { p: 1.0, pose: raiseBook },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "clear_harm_from_road": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 90 },
          { p: 0.36, x: cx - 38 },
          { p: 1.0, x: cx - 38 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const crouchBranch: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 24,
        torsoLean: 0.28,
        headTilt: 0.24,
        lHip: 0.34,
        lKnee: 0.72,
        rHip: 0.38,
        rKnee: 0.76,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.60,
        rElbow: 0.56,
      };
      const moveAside: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.16,
        headTilt: 0.06,
        lShoulder: 0.54,
        lElbow: 0.68,
        rShoulder: 0.84,
        rElbow: 0.48,
      };
      const gazeClearedPath: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.03,
        headTilt: -0.14,
        lShoulder: -0.10,
        lElbow: 0.32,
        rShoulder: 0.52,
        rElbow: 0.44,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: crouchBranch },
          { p: 0.72, pose: moveAside },
          { p: 0.90, pose: gazeClearedPath, hold: true },
          { p: 1.0, pose: gazeClearedPath },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "light_mihrab_hanging_lamp": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 78 },
          { p: 0.36, x: cx - 22 },
          { p: 0.68, x: cx - 22 },
          { p: 1.0, x: cx - 44 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachLamp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.05,
        headTilt: -0.22,
        lShoulder: 0.42,
        lElbow: 0.72,
        rShoulder: 1.18,
        rElbow: 0.36,
      };
      const aweReflect: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.18,
        breath: 2.0,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.58, pose: reachLamp },
          { p: 0.84, pose: aweReflect, hold: true },
          { p: 1.0, pose: aweReflect },
        ],
        p,
        { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
      );
      let blended = blendLocomotion(base, loco);
      const actW = smoothstep((p - 0.32) / 0.16);
      if (actW > 0.001) {
        blended = {
          ...blended,
          headTilt: lerp(blended.headTilt, base.headTilt, actW),
          lShoulder: lerp(blended.lShoulder, base.lShoulder, actW),
          lElbow: lerp(blended.lElbow, base.lElbow, actW),
          rShoulder: lerp(blended.rShoulder, base.rShoulder, actW),
          rElbow: lerp(blended.rElbow, base.rElbow, actW),
        };
      }
      rig = addIdleLife(blended, tSec, 0.88);
      break;
    }

    case "offer_dates_and_water": {
      const bowServe: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 12,
        torsoLean: 0.22,
        headTilt: 0.16,
        lShoulder: 0.68,
        lElbow: 0.62,
        rShoulder: 0.78,
        rElbow: 0.54,
      };
      const extendTray: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 10,
        torsoLean: 0.24,
        headTilt: 0.14,
        lShoulder: 0.84,
        lElbow: 0.38,
        rShoulder: 0.92,
        rElbow: 0.32,
        breath: 1.5,
      };
      const heartWarmth: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.06,
        headTilt: 0.08,
        breath: 1.9,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: POSE_STAND_IDLE },
            { p: 0.26, pose: bowServe },
            { p: 0.62, pose: extendTray },
            { p: 0.88, pose: heartWarmth, hold: true },
            { p: 1.0, pose: heartWarmth },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
        ),
        tSec,
        0.88,
      );
      break;
    }

    case "shield_sapling_from_storm": {
      const braceWind: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.28,
        headTilt: 0.22,
        lShoulder: 0.56,
        lElbow: 0.78,
        rShoulder: 0.64,
        rElbow: 0.72,
      };
      const placeGuard: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 26,
        torsoLean: 0.42,
        headTilt: 0.34,
        lShoulder: 0.74,
        lElbow: 0.56,
        rShoulder: 0.88,
        rElbow: 0.42,
      };
      const sereneRise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
        breath: 2.0,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: braceWind },
            { p: 0.36, pose: placeGuard },
            { p: 0.68, pose: placeGuard },
            { p: 0.90, pose: sereneRise, hold: true },
            { p: 1.0, pose: sereneRise },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
        ),
        tSec,
        0.88,
      );
      break;
    }

    case "draw_well_pulley_barakah": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 84 },
          { p: 0.30, x: cx - 34 },
          { p: 1.0, x: cx - 34 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.14,
        lHip: -0.14,
        lKnee: 0.18,
        rHip: 0.22,
        rKnee: 0.28,
        lShoulder: 0.68,
        lElbow: 0.56,
        rShoulder: 0.84,
        rElbow: 0.42,
      };
      const pullBack: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: -0.06,
        headTilt: 0.04,
        lHip: -0.22,
        lKnee: 0.26,
        rHip: 0.26,
        rKnee: 0.34,
        lShoulder: 0.28,
        lElbow: 0.96,
        rShoulder: 0.42,
        rElbow: 0.88,
      };
      const liftBucket: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.06,
        headTilt: -0.08,
        lShoulder: 0.46,
        lElbow: 0.72,
        rShoulder: 0.62,
        rElbow: 0.64,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: reachRope },
          { p: 0.68, pose: pullBack },
          { p: 0.86, pose: liftBucket, hold: true },
          { p: 1.0, pose: liftBucket },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "hang_sanctuary_qandil": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 78 },
          { p: 0.32, x: cx - 22 },
          { p: 0.74, x: cx - 22 },
          { p: 1.0, x: cx - 44 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const liftLamp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.06,
        headTilt: -0.20,
        lShoulder: 1.05,
        lElbow: 0.42,
        rShoulder: 1.24,
        rElbow: 0.32,
      };
      const admireGlow: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.02,
        headTilt: -0.16,
        lShoulder: 0.24,
        lElbow: 0.72,
        rShoulder: 0.38,
        rElbow: 0.66,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.32, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: liftLamp, hold: true },
          { p: 0.76, pose: admireGlow },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "measure_sadaqah_grain": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.34, x: cx - 32 },
          { p: 1.0, x: cx - 32 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const scoopLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 18,
        torsoLean: 0.24,
        headTilt: 0.20,
        lHip: 0.22,
        lKnee: 0.46,
        rHip: 0.26,
        rKnee: 0.50,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.62,
        rElbow: 0.50,
      };
      const pourGenerous: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.14,
        headTilt: 0.10,
        lShoulder: 0.62,
        lElbow: 0.68,
        rShoulder: 0.92,
        rElbow: 0.44,
      };
      const peaceSettle: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.04,
        headTilt: -0.08,
        lShoulder: 0.30,
        lElbow: 0.74,
        rShoulder: 0.44,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: scoopLow },
          { p: 0.76, pose: pourGenerous, hold: true },
          { p: 0.92, pose: peaceSettle },
          { p: 1.0, pose: peaceSettle },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "guard_lantern_in_gale": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.32, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const braceWind: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.14,
        lHip: -0.18,
        lKnee: 0.20,
        rHip: 0.24,
        rKnee: 0.24,
        lShoulder: 0.56,
        lElbow: 0.72,
        rShoulder: 0.94,
        rElbow: 0.64,
      };
      const steadyGlow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.52,
        lElbow: 0.74,
        rShoulder: 0.72,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.32, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: braceWind, hold: true },
          { p: 0.78, pose: braceWind },
          { p: 0.94, pose: steadyGlow },
          { p: 1.0, pose: steadyGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "fold_sajjadah_shukr": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.30, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const crouchFold: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 34,
        torsoLean: 0.32,
        headTilt: 0.28,
        lHip: 0.36,
        lKnee: 0.78,
        rHip: 0.44,
        rKnee: 0.84,
        lShoulder: 0.48,
        lElbow: 0.56,
        rShoulder: 0.64,
        rElbow: 0.46,
      };
      const holdChestShukr: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.08,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: crouchFold, hold: true },
          { p: 0.82, pose: holdChestShukr, hold: true },
          { p: 1.0, pose: holdChestShukr },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "light_tiered_courtyard_lanterns": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 76 },
          { p: 0.32, x: cx - 26 },
          { p: 0.82, x: cx - 26 },
          { p: 1.0, x: cx - 38 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const lightLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 20,
        torsoLean: 0.24,
        headTilt: 0.20,
        lHip: 0.16,
        lKnee: 0.38,
        rHip: 0.24,
        rKnee: 0.46,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.68,
        rElbow: 0.44,
      };
      const lightHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.52,
        lElbow: 0.60,
        rShoulder: 0.96,
        rElbow: 0.36,
      };
      const admireWarmth: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.02,
        headTilt: -0.10,
        lShoulder: 0.26,
        lElbow: 0.72,
        rShoulder: 0.40,
        rElbow: 0.64,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.50, pose: lightLow },
          { p: 0.74, pose: lightHigh, hold: true },
          { p: 0.92, pose: admireWarmth },
          { p: 1.0, pose: admireWarmth },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "unseal_covenant_parchment": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 74 },
          { p: 0.32, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const unrollWide: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.12,
        headTilt: 0.16,
        lShoulder: 0.58,
        lElbow: 0.62,
        rShoulder: 0.84,
        rElbow: 0.48,
      };
      const reflectUp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.10,
        lShoulder: 0.46,
        lElbow: 0.72,
        rShoulder: 0.64,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.32, pose: POSE_STAND_IDLE },
          { p: 0.62, pose: unrollWide, hold: true },
          { p: 0.86, pose: reflectUp },
          { p: 1.0, pose: reflectUp },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "rinse_fountain_serenity": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 76 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const scoopBasin: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 16,
        torsoLean: 0.24,
        headTilt: 0.24,
        lHip: 0.16,
        lKnee: 0.34,
        rHip: 0.22,
        rKnee: 0.40,
        lShoulder: 0.56,
        lElbow: 0.54,
        rShoulder: 0.72,
        rElbow: 0.48,
      };
      const liftClean: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.04,
        headTilt: -0.06,
        lShoulder: 0.48,
        lElbow: 0.78,
        rShoulder: 0.62,
        rElbow: 0.72,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.52, pose: scoopBasin },
          { p: 0.72, pose: scoopBasin },
          { p: 0.90, pose: liftClean, hold: true },
          { p: 1.0, pose: liftClean },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_healing_honey_vessel": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 78 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const tiltPour: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.44,
        lElbow: 0.72,
        rShoulder: 0.96,
        rElbow: 0.54,
      };
      const offerBowl: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: 0.54,
        lElbow: 0.64,
        rShoulder: 0.72,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: tiltPour, hold: true },
          { p: 0.80, pose: offerBowl },
          { p: 1.0, pose: offerBowl },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "plant_staff_against_gale": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 86 },
          { p: 0.36, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const braceStaff: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.24,
        headTilt: 0.12,
        lHip: -0.22,
        lKnee: 0.22,
        rHip: 0.28,
        rKnee: 0.24,
        lShoulder: 0.42,
        lElbow: 0.66,
        rShoulder: 1.06,
        rElbow: 0.44,
      };
      const calmSummit: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.22,
        lElbow: 0.48,
        rShoulder: 0.82,
        rElbow: 0.42,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: braceStaff, hold: true },
          { p: 0.78, pose: braceStaff },
          { p: 0.94, pose: calmSummit },
          { p: 1.0, pose: calmSummit },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "serve_dates_brass_platter": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 84 },
          { p: 0.38, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bowOffer: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.18,
        headTilt: 0.12,
        lShoulder: 0.66,
        lElbow: 0.62,
        rShoulder: 0.88,
        rElbow: 0.56,
      };
      const warmWelcome: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: 0.58,
        lElbow: 0.66,
        rShoulder: 0.78,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.36, pose: POSE_STAND_IDLE },
          { p: 0.62, pose: bowOffer, hold: true },
          { p: 0.86, pose: warmWelcome },
          { p: 1.0, pose: warmWelcome },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "align_qibla_stone_dial": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 76 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const leanDial: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 24,
        torsoLean: 0.32,
        headTilt: 0.24,
        lHip: -0.26,
        lKnee: 0.42,
        rHip: 0.36,
        rKnee: 0.38,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.84,
        rElbow: 0.42,
      };
      const gazeQibla: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.24,
        lElbow: 0.62,
        rShoulder: 0.44,
        rElbow: 0.56,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: leanDial, hold: true },
          { p: 0.78, pose: gazeQibla },
          { p: 1.0, pose: gazeQibla },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "place_mushaf_on_rahle_reverence": {
      const carryMushaf: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: 0.12,
        lShoulder: 0.44,
        lElbow: 0.88,
        rShoulder: 0.54,
        rElbow: 0.82,
      };
      const setOnRahle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 18,
        torsoLean: 0.28,
        headTilt: 0.24,
        lShoulder: 0.72,
        lElbow: 0.52,
        rShoulder: 0.82,
        rElbow: 0.46,
      };
      const revereStep: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
        breath: 2.0,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: carryMushaf },
            { p: 0.36, pose: setOnRahle },
            { p: 0.66, pose: setOnRahle },
            { p: 0.90, pose: revereStep, hold: true },
            { p: 1.0, pose: revereStep },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
        ),
        tSec,
        0.88,
      );
      break;
    }

    case "draw_water_from_courtyard_well": {
      const leanReach: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.30,
        headTilt: 0.26,
        lShoulder: 0.74,
        lElbow: 0.34,
        rShoulder: 0.88,
        rElbow: 0.26,
      };
      const pullHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: -0.04,
        headTilt: 0.08,
        lShoulder: 0.46,
        lElbow: 0.92,
        rShoulder: 0.72,
        rElbow: 0.74,
      };
      const pullSecond: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.14,
        headTilt: 0.14,
        lShoulder: 0.76,
        lElbow: 0.48,
        rShoulder: 0.48,
        rElbow: 0.88,
      };
      const offerCalm: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
        breath: 1.9,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: leanReach },
            { p: 0.30, pose: pullHigh },
            { p: 0.56, pose: pullSecond },
            { p: 0.78, pose: pullHigh },
            { p: 0.94, pose: offerCalm, hold: true },
            { p: 1.0, pose: offerCalm },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
        ),
        tSec,
        0.86,
      );
      break;
    }

    case "sweep_masjid_courtyard_dawn": {
      const sweepBack: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.22,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.54,
      };
      const sweepForward: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.28,
        headTilt: 0.24,
        lShoulder: 0.64,
        lElbow: 0.42,
        rShoulder: 0.84,
        rElbow: 0.36,
      };
      const dawnPause: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.10,
        lShoulder: 0.22,
        lElbow: 0.58,
        rShoulder: 0.34,
        rElbow: 0.56,
        breath: 1.9,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: sweepBack },
            { p: 0.28, pose: sweepForward },
            { p: 0.54, pose: sweepBack },
            { p: 0.76, pose: sweepForward },
            { p: 0.92, pose: dawnPause, hold: true },
            { p: 1.0, pose: dawnPause },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.038 },
        ),
        tSec,
        0.88,
      );
      break;
    }

    case "pour_hospitality_rosewater": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.34, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const pourBow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.18,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.88,
        rElbow: 0.44,
      };
      const welcomeRise: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
        lShoulder: 0.38,
        lElbow: 0.68,
        rShoulder: 0.56,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.62, pose: pourBow, hold: true },
          { p: 0.88, pose: welcomeRise },
          { p: 1.0, pose: welcomeRise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "engrave_astrolabe_meridian": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 68 },
          { p: 0.34, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const etchLean: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.26,
        headTilt: 0.26,
        lShoulder: 0.54,
        lElbow: 0.60,
        rShoulder: 0.78,
        rElbow: 0.52,
      };
      const inspectDisc: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.04,
        headTilt: -0.10,
        lShoulder: 0.50,
        lElbow: 0.66,
        rShoulder: 0.72,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.64, pose: etchLean, hold: true },
          { p: 0.88, pose: inspectDisc },
          { p: 1.0, pose: inspectDisc },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "hoist_sanctuary_beacon_staff": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.34, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const braceStaff: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.14,
        headTilt: 0.08,
        lShoulder: 0.48,
        lElbow: 0.58,
        rShoulder: 0.70,
        rElbow: 0.46,
      };
      const hoistHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.06,
        headTilt: -0.18,
        lShoulder: 0.74,
        lElbow: 0.48,
        rShoulder: 1.08,
        rElbow: 0.30,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: braceStaff },
          { p: 0.66, pose: hoistHigh, hold: true },
          { p: 1.0, pose: hoistHigh },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "hang_misbaha_wall_niche": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.34, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachNiche: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.08,
        headTilt: -0.14,
        lShoulder: 0.42,
        lElbow: 0.66,
        rShoulder: 1.04,
        rElbow: 0.34,
      };
      const calmDhikr: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.03,
        headTilt: 0.06,
        lShoulder: 0.32,
        lElbow: 0.78,
        rShoulder: 0.40,
        rElbow: 0.76,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.34, pose: POSE_STAND_IDLE },
          { p: 0.62, pose: reachNiche, hold: true },
          { p: 0.88, pose: calmDhikr },
          { p: 1.0, pose: calmDhikr },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_rosewater_hospitality_ewer": {
      const holdEwer: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.06,
        headTilt: 0.08,
        lShoulder: 0.28,
        lElbow: 0.66,
        rShoulder: 0.68,
        rElbow: 0.72,
      };
      const pourStream: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.24,
        headTilt: 0.24,
        lShoulder: 0.42,
        lElbow: 0.56,
        rShoulder: 1.04,
        rElbow: 0.42,
      };
      const warmSettle: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 3,
        torsoLean: 0.05,
        headTilt: 0.02,
        breath: 1.8,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: holdEwer },
            { p: 0.28, pose: pourStream },
            { p: 0.68, pose: pourStream },
            { p: 0.90, pose: warmSettle, hold: true },
            { p: 1.0, pose: warmSettle },
          ],
          p,
          { armLag: 0.022, headLag: 0.028, robeLag: 0.036 },
        ),
        tSec,
        0.88,
      );
      break;
    }

    case "unroll_masjid_saff_carpet": {
      const crouchPrep: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.24,
        headTilt: 0.22,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.58,
        rElbow: 0.54,
      };
      const rollOut: PoseRig = {
        ...POSE_KNEEL_TASHAAHUD,
        pelvisDrop: 46,
        torsoLean: 0.36,
        headTilt: 0.28,
        lShoulder: 0.74,
        lElbow: 0.36,
        rShoulder: 0.96,
        rElbow: 0.28,
      };
      const riseCalm: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
        lShoulder: 0.14,
        lElbow: 0.44,
        rShoulder: 0.22,
        rElbow: 0.46,
        breath: 1.9,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: crouchPrep },
            { p: 0.26, pose: rollOut },
            { p: 0.66, pose: rollOut },
            { p: 0.90, pose: riseCalm, hold: true },
            { p: 1.0, pose: riseCalm },
          ],
          p,
          { armLag: 0.024, headLag: 0.030, robeLag: 0.040 },
        ),
        tSec,
        0.88,
      );
      break;
    }

    case "raise_lantern_over_stone_bridge": {
      const locoBridge = sampleLocomotion(
        [
          { p: 0.0, x: cx - 124 },
          { p: 0.64, x: cx + 22 },
          { p: 1.0, x: cx + 56 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = locoBridge.x;
      activeLoco = locoBridge;
      speed01 = locoBridge.speed01;
      const carryLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: -0.14,
        lElbow: 0.36,
        rShoulder: 0.68,
        rElbow: 0.66,
      };
      const raiseHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.12,
        lShoulder: -0.10,
        lElbow: 0.34,
        rShoulder: 1.28,
        rElbow: 0.40,
        breath: 1.9,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryLow },
          { p: 0.44, pose: raiseHigh },
          { p: 0.85, pose: raiseHigh, hold: true },
          { p: 1.0, pose: raiseHigh },
        ],
        p,
        { armLag: 0.020, headLag: 0.026, robeLag: 0.036 },
      );
      rig = plantWalkFeet(
        addIdleLife(blendLocomotion(base, locoBridge), tSec, 0.86),
        locoBridge,
        effScale,
      );
      break;
    }

    case "align_celestial_astrolabe": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const dialHold: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: 0.14,
        lShoulder: 0.54,
        lElbow: 0.72,
        rShoulder: 0.68,
        rElbow: 0.66,
      };
      const sightSky: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.08,
        headTilt: -0.24,
        lShoulder: 0.84,
        lElbow: 0.56,
        rShoulder: 0.96,
        rElbow: 0.48,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: dialHold },
          { p: 0.86, pose: sightSky, hold: true },
          { p: 1.0, pose: sightSky },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "tend_courtyard_jasmine_ewer": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 78 },
          { p: 0.28, x: cx - 32 },
          { p: 1.0, x: cx - 32 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const pourLean: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.24,
        headTilt: 0.26,
        lHip: 0.14,
        lKnee: 0.28,
        rHip: 0.20,
        rKnee: 0.34,
        lShoulder: 0.38,
        lElbow: 0.62,
        rShoulder: 0.78,
        rElbow: 0.36,
      };
      const admireBloom: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.02,
        lShoulder: 0.28,
        lElbow: 0.56,
        rShoulder: 0.52,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: pourLean },
          { p: 0.74, pose: pourLean },
          { p: 0.90, pose: admireBloom, hold: true },
          { p: 1.0, pose: admireBloom },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "balance_just_mizan_scales": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const weighPlace: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.10,
        headTilt: 0.12,
        lShoulder: 0.78,
        lElbow: 0.44,
        rShoulder: 0.62,
        rElbow: 0.58,
      };
      const holdLevel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.02,
        headTilt: -0.04,
        lShoulder: 0.86,
        lElbow: 0.36,
        rShoulder: 0.34,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: weighPlace },
          { p: 0.84, pose: holdLevel, hold: true },
          { p: 1.0, pose: holdLevel },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "plant_sadaqah_olive_sapling": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const kneelPlant: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 36,
        torsoLean: 0.28,
        headTilt: 0.26,
        lHip: 0.34,
        lKnee: 0.72,
        rHip: 0.44,
        rKnee: 0.82,
        lShoulder: 0.48,
        lElbow: 0.56,
        rShoulder: 0.64,
        rElbow: 0.48,
      };
      const riseBless: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.10,
        lShoulder: 0.44,
        lElbow: 0.72,
        rShoulder: 0.56,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: kneelPlant },
          { p: 0.74, pose: kneelPlant },
          { p: 0.92, pose: riseBless, hold: true },
          { p: 1.0, pose: riseBless },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "unroll_mosque_saff_runner": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.28, x: cx - 34 },
          { p: 1.0, x: cx - 34 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const kneelPush: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 46,
        torsoLean: 0.34,
        headTilt: 0.22,
        lHip: 0.85,
        lKnee: 1.72,
        rHip: 0.96,
        rKnee: 1.78,
        lShoulder: 0.62,
        lElbow: 0.42,
        rShoulder: 0.84,
        rElbow: 0.36,
      };
      const riseReady: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
        lShoulder: 0.32,
        lElbow: 0.78,
        rShoulder: 0.38,
        rElbow: 0.76,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.58, pose: kneelPush, hold: true },
          { p: 0.88, pose: riseReady },
          { p: 1.0, pose: riseReady },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "hoist_cistern_water_bucket": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const pullHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.16,
        headTilt: 0.12,
        lShoulder: 0.52,
        lElbow: 0.68,
        rShoulder: 1.08,
        rElbow: 0.38,
      };
      const pullLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.22,
        headTilt: 0.16,
        lShoulder: 0.96,
        lElbow: 0.44,
        rShoulder: 0.54,
        rElbow: 0.68,
      };
      const setBucket: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.10,
        headTilt: 0.04,
        lShoulder: 0.46,
        lElbow: 0.64,
        rShoulder: 0.66,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: pullHigh },
          { p: 0.54, pose: pullLow },
          { p: 0.78, pose: pullHigh },
          { p: 0.94, pose: setBucket },
          { p: 1.0, pose: setBucket },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "arrange_scholar_codices_desk": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 68 },
          { p: 0.32, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const placeCodex: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.18,
        lShoulder: 0.68,
        lElbow: 0.56,
        rShoulder: 0.82,
        rElbow: 0.48,
      };
      const contemplate: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.32, pose: POSE_STAND_IDLE },
          { p: 0.62, pose: placeCodex, hold: true },
          { p: 0.88, pose: contemplate },
          { p: 1.0, pose: contemplate },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "polish_mihrab_brass_qandil": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const rubA: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.06,
        lShoulder: 0.56,
        lElbow: 0.62,
        rShoulder: 0.84,
        rElbow: 0.72,
      };
      const rubB: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.06,
        headTilt: 0.02,
        lShoulder: 0.62,
        lElbow: 0.60,
        rShoulder: 1.02,
        rElbow: 0.54,
      };
      const admireGlow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.44,
        lElbow: 0.74,
        rShoulder: 0.58,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: rubA },
          { p: 0.68, pose: rubB },
          { p: 0.88, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "lift_sadaqah_grain_sacks": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.26, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const squatGrab: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 32,
        torsoLean: 0.26,
        headTilt: 0.20,
        lHip: 0.30,
        lKnee: 0.66,
        rHip: 0.40,
        rKnee: 0.76,
        lShoulder: 0.46,
        lElbow: 0.48,
        rShoulder: 0.62,
        rElbow: 0.44,
      };
      const stackLift: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: 0.66,
        lElbow: 0.56,
        rShoulder: 0.82,
        rElbow: 0.52,
      };
      const shukrStand: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 0,
        torsoLean: -0.02,
        headTilt: -0.08,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: squatGrab },
          { p: 0.72, pose: stackLift },
          { p: 0.90, pose: shukrStand, hold: true },
          { p: 1.0, pose: shukrStand },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "lower_water_basin_lantern": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const kneelLower: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 36,
        torsoLean: 0.28,
        headTilt: 0.26,
        lHip: 0.34,
        lKnee: 0.72,
        rHip: 0.44,
        rKnee: 0.82,
        lShoulder: 0.54,
        lElbow: 0.48,
        rShoulder: 0.72,
        rElbow: 0.44,
      };
      const calmRise: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.03,
        headTilt: -0.08,
        lShoulder: 0.40,
        lElbow: 0.72,
        rShoulder: 0.54,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: kneelLower },
          { p: 0.72, pose: kneelLower },
          { p: 0.90, pose: calmRise, hold: true },
          { p: 1.0, pose: calmRise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "draft_arch_geometry_dividers": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.26, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const leanTraceA: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 22,
        torsoLean: 0.22,
        headTilt: 0.24,
        lHip: 0.20,
        lKnee: 0.46,
        rHip: 0.30,
        rKnee: 0.56,
        lShoulder: 0.42,
        lElbow: 0.58,
        rShoulder: 0.68,
        rElbow: 0.52,
      };
      const leanTraceB: PoseRig = {
        ...leanTraceA,
        rShoulder: 0.90,
        rElbow: 0.44,
        headTilt: 0.18,
      };
      const inspectUpright: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.02,
        headTilt: -0.06,
        lShoulder: 0.32,
        lElbow: 0.62,
        rShoulder: 0.48,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: leanTraceA },
          { p: 0.70, pose: leanTraceB },
          { p: 0.90, pose: inspectUpright, hold: true },
          { p: 1.0, pose: inspectUpright },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "carve_cedar_mihrab_lattice": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carveA: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.52,
        lElbow: 0.62,
        rShoulder: 0.86,
        rElbow: 0.42,
      };
      const carveB: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.18,
        headTilt: 0.20,
        lShoulder: 0.58,
        lElbow: 0.56,
        rShoulder: 0.72,
        rElbow: 0.66,
      };
      const admirePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.08,
        lShoulder: 0.30,
        lElbow: 0.64,
        rShoulder: 0.46,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: carveA },
          { p: 0.68, pose: carveB },
          { p: 0.88, pose: admirePose, hold: true },
          { p: 1.0, pose: admirePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_saffron_hospitality_tea": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const pourPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.22,
        lShoulder: 0.46,
        lElbow: 0.68,
        rShoulder: 0.92,
        rElbow: 0.44,
      };
      const servePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: 0.04,
        lShoulder: 0.64,
        lElbow: 0.54,
        rShoulder: 0.72,
        rElbow: 0.48,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: pourPose },
          { p: 0.74, pose: pourPose },
          { p: 0.92, pose: servePose, hold: true },
          { p: 1.0, pose: servePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "tend_marble_shadirvan_water": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const scoopPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 30,
        torsoLean: 0.28,
        headTilt: 0.26,
        lHip: 0.28,
        lKnee: 0.62,
        rHip: 0.38,
        rKnee: 0.70,
        lShoulder: 0.54,
        lElbow: 0.56,
        rShoulder: 0.66,
        rElbow: 0.50,
      };
      const liftWater: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.04,
        headTilt: -0.08,
        lShoulder: 0.62,
        lElbow: 0.78,
        rShoulder: 0.68,
        rElbow: 0.74,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: scoopPose },
          { p: 0.74, pose: scoopPose },
          { p: 0.92, pose: liftWater, hold: true },
          { p: 1.0, pose: liftWater },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "present_orphan_sadaqah_parcel": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const tieParcel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 32,
        torsoLean: 0.26,
        headTilt: 0.28,
        lHip: 0.30,
        lKnee: 0.66,
        rHip: 0.40,
        rKnee: 0.74,
        lShoulder: 0.52,
        lElbow: 0.60,
        rShoulder: 0.64,
        rElbow: 0.54,
      };
      const offerParcel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.02,
        lShoulder: 0.76,
        lElbow: 0.52,
        rShoulder: 0.86,
        rElbow: 0.46,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.54, pose: tieParcel },
          { p: 0.70, pose: tieParcel },
          { p: 0.90, pose: offerParcel, hold: true },
          { p: 1.0, pose: offerParcel },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "unfurl_sanctuary_geometric_banner": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 68 },
          { p: 0.28, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.14,
        lShoulder: 0.72,
        lElbow: 0.56,
        rShoulder: 1.12,
        rElbow: 0.36,
      };
      const drawDown: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.10,
        headTilt: 0.08,
        lShoulder: 0.42,
        lElbow: 0.66,
        rShoulder: 0.62,
        rElbow: 0.52,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: reachHigh },
          { p: 0.64, pose: drawDown, hold: true },
          { p: 0.90, pose: POSE_HEART_HANDS },
          { p: 1.0, pose: POSE_HEART_HANDS },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_zamzam_copper_ewer_cup": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 66 },
          { p: 0.28, x: cx - 30 },
          { p: 1.0, x: cx - 30 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const pourPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.22,
        headTilt: 0.18,
        lShoulder: 0.58,
        lElbow: 0.54,
        rShoulder: 0.94,
        rElbow: 0.40,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.60, pose: pourPose, hold: true },
          { p: 0.88, pose: POSE_HEART_HANDS },
          { p: 1.0, pose: POSE_HEART_HANDS },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "align_marble_qibla_compass": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const calibratePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.48,
        lElbow: 0.62,
        rShoulder: 0.82,
        rElbow: 0.44,
      };
      const gazeRay: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.18,
        lShoulder: 0.28,
        lElbow: 0.72,
        rShoulder: 0.36,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.60, pose: calibratePose, hold: true },
          { p: 0.88, pose: gazeRay },
          { p: 1.0, pose: gazeRay },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "serve_imaret_charity_bowl": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const dipLadle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.22,
        headTilt: 0.24,
        lHip: 0.12,
        lKnee: 0.22,
        rHip: 0.18,
        rKnee: 0.28,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.78,
        rElbow: 0.38,
      };
      const offerBowl: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.08,
        lShoulder: 0.62,
        lElbow: 0.54,
        rShoulder: 0.74,
        rElbow: 0.46,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: dipLadle },
          { p: 0.86, pose: offerBowl, hold: true },
          { p: 1.0, pose: offerBowl },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "calibrate_clepsydra_timepiece": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const tuneValve: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.14,
        headTilt: 0.18,
        lShoulder: 0.52,
        lElbow: 0.68,
        rShoulder: 0.82,
        rElbow: 0.52,
      };
      const watchDial: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.02,
        headTilt: -0.08,
        lShoulder: 0.36,
        lElbow: 0.62,
        rShoulder: 0.48,
        rElbow: 0.60,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.58, pose: tuneValve },
          { p: 0.86, pose: watchDial, hold: true },
          { p: 1.0, pose: watchDial },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "carve_geometric_cedar_rosette": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const strikeMallet: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.18,
        headTilt: 0.20,
        lShoulder: 0.62,
        lElbow: 0.60,
        rShoulder: 0.94,
        rElbow: 0.72,
      };
      const admireCraft: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.06,
        headTilt: -0.10,
        lShoulder: 0.34,
        lElbow: 0.58,
        rShoulder: 0.46,
        rElbow: 0.56,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.58, pose: strikeMallet },
          { p: 0.86, pose: admireCraft, hold: true },
          { p: 1.0, pose: admireCraft },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "prepare_iftar_lantern_table": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 28 },
          { p: 1.0, x: cx - 28 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const setTray: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 16,
        torsoLean: 0.24,
        headTilt: 0.22,
        lHip: 0.14,
        lKnee: 0.28,
        rHip: 0.20,
        rKnee: 0.34,
        lShoulder: 0.66,
        lElbow: 0.52,
        rShoulder: 0.76,
        rElbow: 0.48,
      };
      const welcomeDusk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.46,
        lElbow: 0.68,
        rShoulder: 0.64,
        rElbow: 0.60,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.30, pose: POSE_STAND_IDLE },
          { p: 0.58, pose: setTray },
          { p: 0.86, pose: welcomeDusk, hold: true },
          { p: 1.0, pose: welcomeDusk },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "carve_cedar_lattice_arch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.26, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const chiselA: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.14,
        headTilt: 0.10,
        lShoulder: 0.54,
        lElbow: 0.62,
        rShoulder: 0.86,
        rElbow: 0.64,
      };
      const chiselB: PoseRig = {
        ...chiselA,
        torsoLean: 0.10,
        rShoulder: 1.04,
        rElbow: 0.48,
      };
      const admireArch: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.36,
        lElbow: 0.68,
        rShoulder: 0.52,
        rElbow: 0.64,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: chiselA },
          { p: 0.68, pose: chiselB },
          { p: 0.88, pose: admireArch, hold: true },
          { p: 1.0, pose: admireArch },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "fill_sanctuary_oil_cruet": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const raiseCruet: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.52,
        lElbow: 0.66,
        rShoulder: 1.02,
        rElbow: 0.58,
      };
      const pourCruet: PoseRig = {
        ...raiseCruet,
        torsoLean: 0.10,
        headTilt: -0.10,
        rShoulder: 1.18,
        rElbow: 0.44,
      };
      const reverence: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 0,
        torsoLean: -0.03,
        headTilt: -0.12,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.46, pose: raiseCruet },
          { p: 0.70, pose: pourCruet },
          { p: 0.90, pose: reverence, hold: true },
          { p: 1.0, pose: reverence },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "hang_sabil_water_skin": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.26, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const liftSkin: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.14,
        headTilt: 0.06,
        lHip: 0.14,
        lKnee: 0.30,
        rHip: 0.22,
        rKnee: 0.38,
        lShoulder: 0.72,
        lElbow: 0.56,
        rShoulder: 0.86,
        rElbow: 0.52,
      };
      const hookHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.05,
        headTilt: -0.18,
        lShoulder: 1.12,
        lElbow: 0.42,
        rShoulder: 1.24,
        rElbow: 0.38,
      };
      const calmShukr: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 0,
        torsoLean: -0.02,
        headTilt: -0.06,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.46, pose: liftSkin },
          { p: 0.70, pose: hookHigh },
          { p: 0.90, pose: calmShukr, hold: true },
          { p: 1.0, pose: calmShukr },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "unroll_kufic_manuscript_desk": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.26, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const unfurlA: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.20,
        lShoulder: 0.56,
        lElbow: 0.62,
        rShoulder: 0.72,
        rElbow: 0.58,
      };
      const unfurlB: PoseRig = {
        ...unfurlA,
        torsoLean: 0.18,
        headTilt: 0.24,
        lShoulder: 0.42,
        lElbow: 0.68,
        rShoulder: 0.92,
        rElbow: 0.46,
      };
      const reflectScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.14,
        lShoulder: 0.48,
        lElbow: 0.64,
        rShoulder: 0.64,
        rElbow: 0.60,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: unfurlA },
          { p: 0.72, pose: unfurlB },
          { p: 0.90, pose: reflectScroll, hold: true },
          { p: 1.0, pose: reflectScroll },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "polish_mihrab_candelabra": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const buffHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: 0.06,
        lShoulder: 0.58,
        lElbow: 0.58,
        rShoulder: 1.08,
        rElbow: 0.44,
      };
      const buffLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.12,
        lShoulder: 0.54,
        lElbow: 0.62,
        rShoulder: 0.84,
        rElbow: 0.58,
      };
      const admirePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        lShoulder: 0.18,
        lElbow: 0.42,
        rShoulder: 0.32,
        rElbow: 0.46,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: buffHigh },
          { p: 0.68, pose: buffLow },
          { p: 0.90, pose: admirePose, hold: true },
          { p: 1.0, pose: admirePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "align_qibla_stone_sundial": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const calibrateDial: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 24,
        torsoLean: 0.24,
        headTilt: 0.26,
        lHip: 0.24,
        lKnee: 0.52,
        rHip: 0.32,
        rKnee: 0.58,
        lShoulder: 0.48,
        lElbow: 0.58,
        rShoulder: 0.72,
        rElbow: 0.44,
      };
      const gazeQibla: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.14,
        lShoulder: 0.14,
        lElbow: 0.38,
        rShoulder: 0.64,
        rElbow: 0.34,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.28, pose: POSE_STAND_IDLE },
          { p: 0.56, pose: calibrateDial },
          { p: 0.72, pose: calibrateDial },
          { p: 0.92, pose: gazeQibla, hold: true },
          { p: 1.0, pose: gazeQibla },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_amphora_garden_channel": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryAmphora: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.48,
        lElbow: 0.82,
        rShoulder: 0.58,
        rElbow: 0.78,
      };
      const tiltPour: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.22,
        lShoulder: 0.68,
        lElbow: 0.58,
        rShoulder: 0.88,
        rElbow: 0.44,
      };
      const restAmphora: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.04,
        headTilt: 0.02,
        lShoulder: 0.36,
        lElbow: 0.62,
        rShoulder: 0.46,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryAmphora },
          { p: 0.30, pose: carryAmphora },
          { p: 0.58, pose: tiltPour },
          { p: 0.76, pose: tiltPour },
          { p: 0.94, pose: restAmphora, hold: true },
          { p: 1.0, pose: restAmphora },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "kindle_courtyard_beacon_torch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.32, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.05,
        headTilt: -0.04,
        lShoulder: 0.16,
        lElbow: 0.50,
        rShoulder: 0.42,
        rElbow: 0.62,
      };
      const igniteReach: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: -0.22,
        lShoulder: -0.18,
        lElbow: 0.44,
        rShoulder: 1.72,
        rElbow: 0.32,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.14,
        breath: 1.7,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPose },
          { p: 0.30, pose: approachPose },
          { p: 0.56, pose: igniteReach },
          { p: 0.74, pose: igniteReach },
          { p: 0.94, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "carve_cedar_arch_star": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const braceBeam: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.15,
        headTilt: 0.20,
        lShoulder: 0.52,
        lElbow: 0.68,
        rShoulder: 0.64,
        rElbow: 0.86,
      };
      const strikeMallet: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.20,
        headTilt: 0.24,
        lShoulder: 0.58,
        lElbow: 0.62,
        rShoulder: 0.92,
        rElbow: 0.44,
      };
      const inspectStar: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.05,
        headTilt: 0.08,
        lShoulder: 0.28,
        lElbow: 0.56,
        rShoulder: 0.36,
        rElbow: 0.52,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: braceBeam },
          { p: 0.28, pose: braceBeam },
          { p: 0.48, pose: strikeMallet },
          { p: 0.64, pose: braceBeam },
          { p: 0.80, pose: strikeMallet },
          { p: 0.96, pose: inspectStar, hold: true },
          { p: 1.0, pose: inspectStar },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "pour_well_water_garden": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 66 },
          { p: 0.30, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const liftBucket: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.10,
        headTilt: 0.08,
        lShoulder: 0.46,
        lElbow: 0.78,
        rShoulder: 0.56,
        rElbow: 0.74,
      };
      const pourOasis: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.22,
        headTilt: 0.24,
        lShoulder: 0.70,
        lElbow: 0.54,
        rShoulder: 0.90,
        rElbow: 0.42,
      };
      const restBucket: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.04,
        headTilt: 0.02,
        lShoulder: 0.34,
        lElbow: 0.60,
        rShoulder: 0.44,
        rElbow: 0.56,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: liftBucket },
          { p: 0.30, pose: liftBucket },
          { p: 0.58, pose: pourOasis },
          { p: 0.76, pose: pourOasis },
          { p: 0.94, pose: restBucket, hold: true },
          { p: 1.0, pose: restBucket },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "hang_archway_star_qandil": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.34, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryLamp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.04,
        lShoulder: 0.34,
        lElbow: 0.70,
        rShoulder: 0.64,
        rElbow: 0.68,
      };
      const liftHook: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.08,
        headTilt: -0.22,
        lShoulder: 0.68,
        lElbow: 0.48,
        rShoulder: 1.56,
        rElbow: 0.30,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.03,
        headTilt: -0.14,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryLamp },
          { p: 0.32, pose: carryLamp },
          { p: 0.58, pose: liftHook },
          { p: 0.76, pose: liftHook },
          { p: 0.94, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "pour_brass_ibrik_ablution": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.34, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdIbrik: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: 0.06,
        lShoulder: 0.42,
        lElbow: 0.74,
        rShoulder: 0.58,
        rElbow: 0.70,
      };
      const pourIbrik: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.22,
        lShoulder: 0.64,
        lElbow: 0.54,
        rShoulder: 0.94,
        rElbow: 0.40,
      };
      const settleIbrik: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.04,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.46,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdIbrik },
          { p: 0.32, pose: holdIbrik },
          { p: 0.58, pose: pourIbrik },
          { p: 0.76, pose: pourIbrik },
          { p: 0.94, pose: settleIbrik, hold: true },
          { p: 1.0, pose: settleIbrik },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "sculpt_muqarnas_arch_stone": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.34, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const chiselUp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.74,
        lElbow: 0.54,
        rShoulder: 1.18,
        rElbow: 0.84,
      };
      const chiselTap: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 11,
        torsoLean: 0.21,
        headTilt: 0.20,
        lShoulder: 0.76,
        lElbow: 0.52,
        rShoulder: 0.88,
        rElbow: 0.46,
      };
      const admireStone: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.06,
        headTilt: 0.08,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: chiselUp },
          { p: 0.26, pose: chiselUp },
          { p: 0.44, pose: chiselTap },
          { p: 0.58, pose: chiselUp },
          { p: 0.74, pose: chiselTap },
          { p: 0.94, pose: admireStone, hold: true },
          { p: 1.0, pose: admireStone },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "kindle_mihrab_candelabra_lamps": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 72 },
          { p: 0.32, x: cx - 32 },
          { p: 1.0, x: cx - 32 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.06,
        headTilt: -0.05,
        lShoulder: 0.20,
        lElbow: 0.56,
        rShoulder: 0.72,
        rElbow: 0.64,
      };
      const igniteLeft: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: 0.03,
        headTilt: -0.18,
        lShoulder: 0.26,
        lElbow: 0.52,
        rShoulder: 1.72,
        rElbow: 0.36,
      };
      const igniteCenter: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.04,
        headTilt: -0.24,
        lShoulder: 0.32,
        lElbow: 0.50,
        rShoulder: 1.98,
        rElbow: 0.28,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.16,
        breath: 1.5,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPose },
          { p: 0.28, pose: approachPose },
          { p: 0.48, pose: igniteLeft },
          { p: 0.68, pose: igniteCenter },
          { p: 0.90, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.88);
      break;
    }

    case "pour_zamzam_brass_flask": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.32, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const liftFlask: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.10,
        headTilt: 0.12,
        lShoulder: 0.46,
        lElbow: 0.72,
        rShoulder: 0.84,
        rElbow: 0.62,
      };
      const pourFlask: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.20,
        headTilt: 0.22,
        lShoulder: 0.64,
        lElbow: 0.56,
        rShoulder: 1.06,
        rElbow: 0.42,
      };
      const settleFlask: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.06,
        headTilt: 0.06,
        lShoulder: 0.38,
        lElbow: 0.66,
        rShoulder: 0.54,
        rElbow: 0.64,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: liftFlask },
          { p: 0.30, pose: liftFlask },
          { p: 0.54, pose: pourFlask },
          { p: 0.76, pose: pourFlask },
          { p: 0.94, pose: settleFlask, hold: true },
          { p: 1.0, pose: settleFlask },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "carve_marble_rosette_medallion": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.32, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseChisel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.72,
        lElbow: 0.54,
        rShoulder: 1.16,
        rElbow: 0.82,
      };
      const strikeChisel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 11,
        torsoLean: 0.21,
        headTilt: 0.20,
        lShoulder: 0.76,
        lElbow: 0.52,
        rShoulder: 0.88,
        rElbow: 0.46,
      };
      const admireMedallion: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.05,
        headTilt: 0.07,
        lShoulder: 0.40,
        lElbow: 0.62,
        rShoulder: 0.50,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseChisel },
          { p: 0.26, pose: poiseChisel },
          { p: 0.44, pose: strikeChisel },
          { p: 0.58, pose: poiseChisel },
          { p: 0.74, pose: strikeChisel },
          { p: 0.94, pose: admireMedallion, hold: true },
          { p: 1.0, pose: admireMedallion },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }
    case "sight_celestial_brass_astrolabe": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const liftAstro: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.74,
        lElbow: 0.64,
        rShoulder: 1.24,
        rElbow: 0.42,
      };
      const scanZenith: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: -0.10,
        headTilt: -0.28,
        lShoulder: 0.82,
        lElbow: 0.58,
        rShoulder: 1.38,
        rElbow: 0.34,
      };
      const calmReflect: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.08,
        lShoulder: 0.24,
        lElbow: 0.48,
        rShoulder: 0.42,
        rElbow: 0.52,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.24, pose: POSE_STAND_IDLE },
          { p: 0.48, pose: liftAstro },
          { p: 0.70, pose: scanZenith },
          { p: 0.92, pose: calmReflect, hold: true },
          { p: 1.0, pose: calmReflect },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "inlay_turquoise_zellige_star": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const crouchDado: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 28,
        torsoLean: 0.26,
        headTilt: 0.26,
        lHip: 0.28,
        lKnee: 0.58,
        rHip: 0.36,
        rKnee: 0.64,
        lShoulder: 0.50,
        lElbow: 0.56,
        rShoulder: 0.78,
        rElbow: 0.42,
      };
      const pressTile: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 30,
        torsoLean: 0.28,
        headTilt: 0.24,
        lHip: 0.30,
        lKnee: 0.62,
        rHip: 0.38,
        rKnee: 0.68,
        lShoulder: 0.56,
        lElbow: 0.50,
        rShoulder: 0.92,
        rElbow: 0.36,
      };
      const riseAdmire: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.03,
        headTilt: 0.02,
        lShoulder: 0.18,
        lElbow: 0.44,
        rShoulder: 0.34,
        rElbow: 0.48,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: POSE_STAND_IDLE },
          { p: 0.26, pose: POSE_STAND_IDLE },
          { p: 0.50, pose: crouchDado },
          { p: 0.70, pose: pressTile },
          { p: 0.92, pose: riseAdmire, hold: true },
          { p: 1.0, pose: riseAdmire },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }


    case "polish_courtyard_brass_astrolabe": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.34, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.05,
        headTilt: 0.06,
        lShoulder: 0.44,
        lElbow: 0.72,
        rShoulder: 0.54,
        rElbow: 0.68,
      };
      const sightSky: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.07,
        headTilt: -0.22,
        lShoulder: 0.82,
        lElbow: 0.52,
        rShoulder: 1.48,
        rElbow: 0.44,
      };
      const reflectCalm: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdLow },
          { p: 0.28, pose: holdLow },
          { p: 0.52, pose: sightSky },
          { p: 0.74, pose: sightSky },
          { p: 0.94, pose: reflectCalm, hold: true },
          { p: 1.0, pose: reflectCalm },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_sanctuary_olive_brazier": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.34, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.12,
        lShoulder: 0.30,
        lElbow: 0.56,
        rShoulder: 0.56,
        rElbow: 0.52,
      };
      const igniteStoop: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.26,
        headTilt: 0.24,
        lShoulder: 0.48,
        lElbow: 0.60,
        rShoulder: 0.96,
        rElbow: 0.40,
      };
      const warmStand: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.08,
        breath: 1.7,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPose },
          { p: 0.28, pose: approachPose },
          { p: 0.50, pose: igniteStoop },
          { p: 0.72, pose: igniteStoop },
          { p: 0.94, pose: warmStand, hold: true },
          { p: 1.0, pose: warmStand },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.86);
      break;
    }

    case "water_pomegranate_courtyard_sapling": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.32, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryPitcher: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.06,
        lShoulder: 0.42,
        lElbow: 0.70,
        rShoulder: 0.56,
        rElbow: 0.66,
      };
      const pourLean: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.68,
        lElbow: 0.54,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const calmAdmire: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.05,
        headTilt: 0.06,
        lShoulder: 0.36,
        lElbow: 0.58,
        rShoulder: 0.46,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryPitcher },
          { p: 0.28, pose: carryPitcher },
          { p: 0.50, pose: pourLean },
          { p: 0.76, pose: pourLean },
          { p: 0.94, pose: calmAdmire, hold: true },
          { p: 1.0, pose: calmAdmire },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "tend_hanging_sanctuary_qandil": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.30, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        lShoulder: 0.32,
        lElbow: 0.62,
        rShoulder: 0.44,
        rElbow: 0.58,
      };
      const reachTrim: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.07,
        headTilt: -0.26,
        lShoulder: 0.46,
        lElbow: 0.68,
        rShoulder: 1.88,
        rElbow: 0.28,
      };
      const sereneAdmire: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.03,
        headTilt: -0.14,
        breath: 1.5,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyPose },
          { p: 0.26, pose: readyPose },
          { p: 0.48, pose: reachTrim },
          { p: 0.74, pose: reachTrim },
          { p: 0.94, pose: sereneAdmire, hold: true },
          { p: 1.0, pose: sereneAdmire },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "write_gilded_kufic_manuscript": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const dipInk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: 0.18,
        lShoulder: 0.48,
        lElbow: 0.66,
        rShoulder: 0.62,
        rElbow: 0.60,
      };
      const writeStroke: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.24,
        headTilt: 0.26,
        lShoulder: 0.62,
        lElbow: 0.56,
        rShoulder: 0.86,
        rElbow: 0.46,
      };
      const inspectFolio: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.12,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.54,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: dipInk },
          { p: 0.26, pose: dipInk },
          { p: 0.48, pose: writeStroke },
          { p: 0.76, pose: writeStroke },
          { p: 0.94, pose: inspectFolio, hold: true },
          { p: 1.0, pose: inspectFolio },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "draw_sabil_spring_water_cup": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdCup: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.08,
        lShoulder: 0.42,
        lElbow: 0.68,
        rShoulder: 0.56,
        rElbow: 0.62,
      };
      const catchStream: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.20,
        headTilt: 0.18,
        lShoulder: 0.68,
        lElbow: 0.52,
        rShoulder: 0.92,
        rElbow: 0.40,
      };
      const liftShukr: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        lShoulder: 0.52,
        lElbow: 0.64,
        rShoulder: 0.68,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdCup },
          { p: 0.28, pose: holdCup },
          { p: 0.48, pose: catchStream },
          { p: 0.74, pose: catchStream },
          { p: 0.94, pose: liftShukr, hold: true },
          { p: 1.0, pose: liftShukr },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_minaret_courtyard_lantern": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.06,
        lShoulder: 0.56,
        lElbow: 0.62,
        rShoulder: 0.72,
        rElbow: 0.54,
      };
      const pullHoist: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: -0.08,
        headTilt: -0.22,
        lShoulder: 0.92,
        lElbow: 0.44,
        rShoulder: 1.16,
        rElbow: 0.34,
      };
      const gazeLantern: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.18,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.82,
        rElbow: 0.48,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspCord },
          { p: 0.26, pose: graspCord },
          { p: 0.52, pose: pullHoist },
          { p: 0.76, pose: pullHoist },
          { p: 0.94, pose: gazeLantern, hold: true },
          { p: 1.0, pose: gazeLantern },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "unfold_mushaf_emerald_cloth": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.30, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.10,
        lShoulder: 0.36,
        lElbow: 0.64,
        rShoulder: 0.44,
        rElbow: 0.60,
      };
      const unfoldSilk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.22,
        lShoulder: 0.72,
        lElbow: 0.48,
        rShoulder: 0.86,
        rElbow: 0.42,
      };
      const reverence: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.05,
        headTilt: 0.04,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPose },
          { p: 0.28, pose: approachPose },
          { p: 0.50, pose: unfoldSilk },
          { p: 0.76, pose: unfoldSilk },
          { p: 0.94, pose: reverence, hold: true },
          { p: 1.0, pose: reverence },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "nurture_courtyard_cypress_sapling": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 62 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryPitcher: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.09,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.58,
      };
      const waterSapling: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 14,
        torsoLean: 0.26,
        headTilt: 0.24,
        lShoulder: 0.66,
        lElbow: 0.50,
        rShoulder: 0.92,
        rElbow: 0.38,
      };
      const riseGratitude: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        lShoulder: 0.44,
        lElbow: 0.60,
        rShoulder: 0.58,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryPitcher },
          { p: 0.26, pose: carryPitcher },
          { p: 0.48, pose: waterSapling },
          { p: 0.74, pose: waterSapling },
          { p: 0.94, pose: riseGratitude, hold: true },
          { p: 1.0, pose: riseGratitude },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "weave_sanctuary_reed_mat": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const leanStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.24,
        headTilt: 0.22,
        lShoulder: 0.56,
        lElbow: 0.64,
        rShoulder: 0.64,
        rElbow: 0.56,
      };
      const passRight: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 13,
        torsoLean: 0.30,
        headTilt: 0.25,
        lShoulder: 0.48,
        lElbow: 0.62,
        rShoulder: 0.92,
        rElbow: 0.42,
      };
      const passLeft: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.28,
        headTilt: 0.23,
        lShoulder: 0.88,
        lElbow: 0.44,
        rShoulder: 0.52,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: leanStart },
          { p: 0.26, pose: leanStart },
          { p: 0.48, pose: passRight },
          { p: 0.72, pose: passLeft },
          { p: 0.92, pose: passRight, hold: true },
          { p: 1.0, pose: passRight },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_sanctuary_mizan_scale": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poised: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.06,
        lShoulder: 0.36,
        lElbow: 0.68,
        rShoulder: 0.54,
        rElbow: 0.64,
      };
      const placeWeight: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.12,
        lShoulder: 0.52,
        lElbow: 0.58,
        rShoulder: 0.94,
        rElbow: 0.38,
      };
      const observeBalance: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.02,
        lShoulder: 0.40,
        lElbow: 0.64,
        rShoulder: 0.58,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poised },
          { p: 0.28, pose: poised },
          { p: 0.52, pose: placeWeight },
          { p: 0.72, pose: placeWeight },
          { p: 0.92, pose: observeBalance, hold: true },
          { p: 1.0, pose: observeBalance },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "inlay_pearl_quran_rahle": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const steadyRahle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.20,
        headTilt: 0.18,
        lShoulder: 0.58,
        lElbow: 0.56,
        rShoulder: 0.64,
        rElbow: 0.54,
      };
      const setStar: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.24,
        headTilt: 0.22,
        lShoulder: 0.64,
        lElbow: 0.52,
        rShoulder: 0.88,
        rElbow: 0.42,
      };
      const admireGlow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.09,
        headTilt: 0.05,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.60,
        rElbow: 0.56,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: steadyRahle },
          { p: 0.26, pose: steadyRahle },
          { p: 0.48, pose: setStar },
          { p: 0.72, pose: setStar },
          { p: 0.92, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "open_inlaid_qibla_compass_box": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPedestal: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.06,
        headTilt: 0.08,
        lShoulder: 0.28,
        lElbow: 0.56,
        rShoulder: 0.42,
        rElbow: 0.54,
      };
      const openBox: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.64,
        lElbow: 0.48,
        rShoulder: 0.90,
        rElbow: 0.40,
      };
      const orientQibla: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.05,
        headTilt: -0.06,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.78,
        rElbow: 0.36,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPedestal },
          { p: 0.26, pose: approachPedestal },
          { p: 0.48, pose: openBox },
          { p: 0.74, pose: openBox },
          { p: 0.94, pose: orientQibla, hold: true },
          { p: 1.0, pose: orientQibla },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "stack_charity_date_baskets_dawn": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryBasket: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.11,
        headTilt: 0.09,
        lShoulder: 0.48,
        lElbow: 0.76,
        rShoulder: 0.56,
        rElbow: 0.74,
      };
      const stackBasket: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.22,
        headTilt: 0.18,
        lShoulder: 0.74,
        lElbow: 0.46,
        rShoulder: 0.88,
        rElbow: 0.44,
      };
      const warmSettle: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        breath: 1.5,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryBasket },
          { p: 0.26, pose: carryBasket },
          { p: 0.48, pose: stackBasket },
          { p: 0.74, pose: stackBasket },
          { p: 0.94, pose: warmSettle, hold: true },
          { p: 1.0, pose: warmSettle },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "trim_amber_mihrab_qandil_wick": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const stepNear: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.05,
        headTilt: -0.05,
        lShoulder: 0.34,
        lElbow: 0.66,
        rShoulder: 0.52,
        rElbow: 0.68,
      };
      const trimWick: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: -0.10,
        lShoulder: 0.72,
        lElbow: 0.54,
        rShoulder: 1.04,
        rElbow: 0.44,
      };
      const sereneBloom: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: stepNear },
          { p: 0.26, pose: stepNear },
          { p: 0.48, pose: trimWick },
          { p: 0.74, pose: trimWick },
          { p: 0.94, pose: sereneBloom, hold: true },
          { p: 1.0, pose: sereneBloom },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_courtyard_brass_mabkhara": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.08,
        lShoulder: 0.36,
        lElbow: 0.62,
        rShoulder: 0.50,
        rElbow: 0.58,
      };
      const kindlePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.24,
        headTilt: 0.20,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.90,
        rElbow: 0.40,
      };
      const serenePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        lShoulder: 0.42,
        lElbow: 0.60,
        rShoulder: 0.56,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPose },
          { p: 0.26, pose: approachPose },
          { p: 0.50, pose: kindlePose },
          { p: 0.74, pose: kindlePose },
          { p: 0.94, pose: serenePose, hold: true },
          { p: 1.0, pose: serenePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_marble_qibla_azimuth": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const steadyPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.07,
        headTilt: 0.09,
        lShoulder: 0.40,
        lElbow: 0.58,
        rShoulder: 0.54,
        rElbow: 0.56,
      };
      const sightPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.22,
        lShoulder: 0.62,
        lElbow: 0.48,
        rShoulder: 0.92,
        rElbow: 0.36,
      };
      const confirmPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.05,
        headTilt: -0.04,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.66,
        rElbow: 0.48,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: steadyPose },
          { p: 0.26, pose: steadyPose },
          { p: 0.50, pose: sightPose },
          { p: 0.76, pose: sightPose },
          { p: 0.94, pose: confirmPose, hold: true },
          { p: 1.0, pose: confirmPose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "tend_terrace_olive_bough": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const stepPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.38,
        lElbow: 0.60,
        rShoulder: 0.54,
        rElbow: 0.56,
      };
      const prunePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.14,
        headTilt: -0.04,
        lShoulder: 0.70,
        lElbow: 0.48,
        rShoulder: 1.02,
        rElbow: 0.38,
      };
      const admirePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.08,
        lShoulder: 0.44,
        lElbow: 0.58,
        rShoulder: 0.60,
        rElbow: 0.52,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: stepPose },
          { p: 0.26, pose: stepPose },
          { p: 0.50, pose: prunePose },
          { p: 0.76, pose: prunePose },
          { p: 0.94, pose: admirePose, hold: true },
          { p: 1.0, pose: admirePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "gild_mushaf_margin_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const stepPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.07,
        headTilt: 0.06,
        lShoulder: 0.34,
        lElbow: 0.64,
        rShoulder: 0.48,
        rElbow: 0.62,
      };
      const gildPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.22,
        headTilt: 0.22,
        lShoulder: 0.62,
        lElbow: 0.56,
        rShoulder: 0.96,
        rElbow: 0.42,
      };
      const admirePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.08,
        lShoulder: 0.42,
        lElbow: 0.60,
        rShoulder: 0.58,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: stepPose },
          { p: 0.26, pose: stepPose },
          { p: 0.50, pose: gildPose },
          { p: 0.78, pose: gildPose },
          { p: 0.94, pose: admirePose, hold: true },
          { p: 1.0, pose: admirePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hang_damascus_fanous_colonnade": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.06,
        headTilt: 0.03,
        lShoulder: 0.42,
        lElbow: 0.66,
        rShoulder: 0.62,
        rElbow: 0.60,
      };
      const hangPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.06,
        headTilt: -0.16,
        lShoulder: 0.96,
        lElbow: 0.34,
        rShoulder: 1.24,
        rElbow: 0.26,
      };
      const gazePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        lShoulder: 0.38,
        lElbow: 0.58,
        rShoulder: 0.52,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryPose },
          { p: 0.26, pose: carryPose },
          { p: 0.52, pose: hangPose },
          { p: 0.78, pose: hangPose },
          { p: 0.94, pose: gazePose, hold: true },
          { p: 1.0, pose: gazePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_travertine_sundial_meridian": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.06,
        lShoulder: 0.36,
        lElbow: 0.62,
        rShoulder: 0.50,
        rElbow: 0.58,
      };
      const alignPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.19,
        headTilt: 0.18,
        lShoulder: 0.66,
        lElbow: 0.52,
        rShoulder: 0.98,
        rElbow: 0.40,
      };
      const poisePose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.04,
        lShoulder: 0.40,
        lElbow: 0.56,
        rShoulder: 0.56,
        rElbow: 0.52,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachPose },
          { p: 0.26, pose: approachPose },
          { p: 0.52, pose: alignPose },
          { p: 0.78, pose: alignPose },
          { p: 0.94, pose: poisePose, hold: true },
          { p: 1.0, pose: poisePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_andalus_bronze_fanous": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachFanous: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.08,
        headTilt: 0.06,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.44,
        rElbow: 0.58,
      };
      const igniteFanous: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.24,
        headTilt: 0.16,
        lShoulder: 0.58,
        lElbow: 0.52,
        rShoulder: 0.96,
        rElbow: 0.34,
      };
      const admireFanous: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        lShoulder: 0.36,
        lElbow: 0.72,
        rShoulder: 0.48,
        rElbow: 0.68,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachFanous },
          { p: 0.26, pose: approachFanous },
          { p: 0.48, pose: igniteFanous },
          { p: 0.72, pose: igniteFanous },
          { p: 0.92, pose: admireFanous, hold: true },
          { p: 1.0, pose: admireFanous },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "unroll_waqf_sanctuary_scroll": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.54,
        lElbow: 0.58,
        rShoulder: 0.62,
        rElbow: 0.56,
      };
      const unfurlScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.24,
        headTilt: 0.22,
        lShoulder: 0.58,
        lElbow: 0.52,
        rShoulder: 0.92,
        rElbow: 0.36,
      };
      const readScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: 0.14,
        lShoulder: 0.48,
        lElbow: 0.62,
        rShoulder: 0.68,
        rElbow: 0.50,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdScroll },
          { p: 0.26, pose: holdScroll },
          { p: 0.50, pose: unfurlScroll },
          { p: 0.74, pose: unfurlScroll },
          { p: 0.92, pose: readScroll, hold: true },
          { p: 1.0, pose: readScroll },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "nurture_courtyard_myrtle_planter": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyMyrtle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.14,
        headTilt: 0.14,
        lShoulder: 0.50,
        lElbow: 0.60,
        rShoulder: 0.58,
        rElbow: 0.56,
      };
      const trimMyrtle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.22,
        headTilt: 0.18,
        lShoulder: 0.60,
        lElbow: 0.52,
        rShoulder: 0.88,
        rElbow: 0.42,
      };
      const stepBackMyrtle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.36,
        lElbow: 0.68,
        rShoulder: 0.48,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyMyrtle },
          { p: 0.26, pose: readyMyrtle },
          { p: 0.48, pose: trimMyrtle },
          { p: 0.72, pose: trimMyrtle },
          { p: 0.92, pose: stepBackMyrtle, hold: true },
          { p: 1.0, pose: stepBackMyrtle },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "gild_kufic_manuscript_desk": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachDesk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.10,
        lShoulder: 0.36,
        lElbow: 0.62,
        rShoulder: 0.48,
        rElbow: 0.66,
      };
      const brushGold: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.62,
        lElbow: 0.56,
        rShoulder: 0.94,
        rElbow: 0.46,
      };
      const admireFolio: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachDesk },
          { p: 0.26, pose: approachDesk },
          { p: 0.50, pose: brushGold },
          { p: 0.76, pose: brushGold },
          { p: 0.94, pose: admireFolio, hold: true },
          { p: 1.0, pose: admireFolio },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_fajr_shade_canopy": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: -0.04,
        headTilt: -0.14,
        lShoulder: 0.62,
        lElbow: 0.58,
        rShoulder: 0.96,
        rElbow: 0.44,
      };
      const drawCanopy: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.14,
        headTilt: -0.08,
        lShoulder: 0.82,
        lElbow: 0.48,
        rShoulder: 1.06,
        rElbow: 0.40,
      };
      const tieShade: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspCord },
          { p: 0.28, pose: graspCord },
          { p: 0.52, pose: drawCanopy },
          { p: 0.76, pose: drawCanopy },
          { p: 0.94, pose: tieShade, hold: true },
          { p: 1.0, pose: tieShade },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_sanctuary_hearth_brazier": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachHearth: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.07,
        headTilt: 0.08,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.50,
        rElbow: 0.64,
      };
      const lowerTaper: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 12,
        torsoLean: 0.26,
        headTilt: 0.22,
        lShoulder: 0.58,
        lElbow: 0.52,
        rShoulder: 0.92,
        rElbow: 0.40,
      };
      const warmGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachHearth },
          { p: 0.26, pose: approachHearth },
          { p: 0.50, pose: lowerTaper },
          { p: 0.74, pose: lowerTaper },
          { p: 0.94, pose: warmGlow, hold: true },
          { p: 1.0, pose: warmGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "inscribe_gilded_thuluth_easel": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseEasel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.10,
        lShoulder: 0.44,
        lElbow: 0.66,
        rShoulder: 0.62,
        rElbow: 0.56,
      };
      const strokeEasel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.12,
        lShoulder: 0.54,
        lElbow: 0.58,
        rShoulder: 0.94,
        rElbow: 0.36,
      };
      const admireEasel: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.04,
        lShoulder: 0.32,
        lElbow: 0.68,
        rShoulder: 0.46,
        rElbow: 0.64,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseEasel },
          { p: 0.26, pose: poiseEasel },
          { p: 0.48, pose: strokeEasel },
          { p: 0.74, pose: strokeEasel },
          { p: 0.92, pose: admireEasel, hold: true },
          { p: 1.0, pose: admireEasel },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hang_turquoise_courtyard_qandil": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryLantern: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.02,
        lShoulder: 0.44,
        lElbow: 0.68,
        rShoulder: 0.60,
        rElbow: 0.64,
      };
      const liftHook: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.18,
        lShoulder: 0.76,
        lElbow: 0.46,
        rShoulder: 1.32,
        rElbow: 0.30,
      };
      const beholdGlow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.12,
        lShoulder: 0.34,
        lElbow: 0.64,
        rShoulder: 0.50,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryLantern },
          { p: 0.28, pose: carryLantern },
          { p: 0.50, pose: liftHook },
          { p: 0.72, pose: liftHook },
          { p: 0.92, pose: beholdGlow, hold: true },
          { p: 1.0, pose: beholdGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "tend_stone_pomegranate_basin": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyBasin: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: 0.14,
        lShoulder: 0.48,
        lElbow: 0.60,
        rShoulder: 0.58,
        rElbow: 0.56,
      };
      const pourRoots: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.62,
        lElbow: 0.50,
        rShoulder: 0.88,
        rElbow: 0.40,
      };
      const riseGratitude: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.34,
        lElbow: 0.66,
        rShoulder: 0.46,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyBasin },
          { p: 0.26, pose: readyBasin },
          { p: 0.48, pose: pourRoots },
          { p: 0.72, pose: pourRoots },
          { p: 0.92, pose: riseGratitude, hold: true },
          { p: 1.0, pose: riseGratitude },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "carve_cedar_rosette_easel": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const steadyWood: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.12,
        lShoulder: 0.56,
        lElbow: 0.60,
        rShoulder: 0.64,
        rElbow: 0.62,
      };
      const chiselStroke: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.17,
        lShoulder: 0.66,
        lElbow: 0.50,
        rShoulder: 0.88,
        rElbow: 0.44,
      };
      const stepBackAdmire: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: steadyWood },
          { p: 0.26, pose: steadyWood },
          { p: 0.52, pose: chiselStroke },
          { p: 0.76, pose: chiselStroke },
          { p: 0.94, pose: stepBackAdmire, hold: true },
          { p: 1.0, pose: stepBackAdmire },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "fill_copper_ibriq_fountain": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.30, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachSpout: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.09,
        headTilt: 0.09,
        lShoulder: 0.36,
        lElbow: 0.60,
        rShoulder: 0.54,
        rElbow: 0.64,
      };
      const fillPitcher: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 10,
        torsoLean: 0.22,
        headTilt: 0.19,
        lShoulder: 0.60,
        lElbow: 0.50,
        rShoulder: 0.90,
        rElbow: 0.42,
      };
      const liftFilled: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.04,
        headTilt: -0.04,
        lShoulder: 0.50,
        lElbow: 0.66,
        rShoulder: 0.74,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachSpout },
          { p: 0.28, pose: approachSpout },
          { p: 0.54, pose: fillPitcher },
          { p: 0.76, pose: fillPitcher },
          { p: 0.94, pose: liftFilled, hold: true },
          { p: 1.0, pose: liftFilled },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "study_celestial_meridian_chart": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const unrollScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.58,
        lElbow: 0.56,
        rShoulder: 0.70,
        rElbow: 0.54,
      };
      const traceMeridian: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.22,
        headTilt: 0.21,
        lShoulder: 0.62,
        lElbow: 0.50,
        rShoulder: 0.92,
        rElbow: 0.42,
      };
      const gazeHeavens: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.14,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.64,
        rElbow: 0.56,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: unrollScroll },
          { p: 0.26, pose: unrollScroll },
          { p: 0.52, pose: traceMeridian },
          { p: 0.74, pose: traceMeridian },
          { p: 0.94, pose: gazeHeavens, hold: true },
          { p: 1.0, pose: gazeHeavens },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "turn_sanctuary_sand_clepsydra": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspHourglass: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.08,
        lShoulder: 0.42,
        lElbow: 0.64,
        rShoulder: 0.56,
        rElbow: 0.60,
      };
      const turnFrame: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.10,
        lShoulder: 0.64,
        lElbow: 0.56,
        rShoulder: 0.96,
        rElbow: 0.42,
      };
      const watchSand: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: 0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspHourglass },
          { p: 0.26, pose: graspHourglass },
          { p: 0.50, pose: turnFrame },
          { p: 0.74, pose: turnFrame },
          { p: 0.94, pose: watchSand, hold: true },
          { p: 1.0, pose: watchSand },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_turquoise_mosaic_fanous": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 62 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const approachFanous: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.60,
      };
      const touchTaper: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.16,
        headTilt: 0.06,
        lShoulder: 0.56,
        lElbow: 0.54,
        rShoulder: 0.98,
        rElbow: 0.42,
      };
      const starlightCalm: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.08,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: approachFanous },
          { p: 0.26, pose: approachFanous },
          { p: 0.50, pose: touchTaper },
          { p: 0.74, pose: touchTaper },
          { p: 0.94, pose: starlightCalm, hold: true },
          { p: 1.0, pose: starlightCalm },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "dust_walnut_sanctuary_rahle": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bowApproach: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.10,
        lShoulder: 0.36,
        lElbow: 0.62,
        rShoulder: 0.48,
        rElbow: 0.66,
      };
      const brushRahle: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.60,
        lElbow: 0.56,
        rShoulder: 0.94,
        rElbow: 0.46,
      };
      const reverencePose: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: bowApproach },
          { p: 0.26, pose: bowApproach },
          { p: 0.50, pose: brushRahle },
          { p: 0.76, pose: brushRahle },
          { p: 0.94, pose: reverencePose, hold: true },
          { p: 1.0, pose: reverencePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_shamsa_folio_lectern": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseLectern: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.11,
        headTilt: 0.12,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.62,
        rElbow: 0.56,
      };
      const gildShamsa: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.16,
        headTilt: 0.16,
        lShoulder: 0.54,
        lElbow: 0.58,
        rShoulder: 0.92,
        rElbow: 0.38,
      };
      const admireShamsa: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.04,
        lShoulder: 0.32,
        lElbow: 0.66,
        rShoulder: 0.46,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseLectern },
          { p: 0.26, pose: poiseLectern },
          { p: 0.48, pose: gildShamsa },
          { p: 0.74, pose: gildShamsa },
          { p: 0.92, pose: admireShamsa, hold: true },
          { p: 1.0, pose: admireShamsa },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "suspend_amber_mishkat_globe": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const carryGlobe: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.02,
        lShoulder: 0.46,
        lElbow: 0.68,
        rShoulder: 0.62,
        rElbow: 0.64,
      };
      const hangGlobe: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.04,
        headTilt: -0.18,
        lShoulder: 0.78,
        lElbow: 0.46,
        rShoulder: 1.34,
        rElbow: 0.30,
      };
      const beholdMishkat: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.12,
        lShoulder: 0.34,
        lElbow: 0.64,
        rShoulder: 0.50,
        rElbow: 0.58,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: carryGlobe },
          { p: 0.28, pose: carryGlobe },
          { p: 0.50, pose: hangGlobe },
          { p: 0.72, pose: hangGlobe },
          { p: 0.92, pose: beholdMishkat, hold: true },
          { p: 1.0, pose: beholdMishkat },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_brass_astrolabe_plinth": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseDial: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.10,
        lShoulder: 0.46,
        lElbow: 0.62,
        rShoulder: 0.60,
        rElbow: 0.56,
      };
      const tuneRete: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.15,
        headTilt: 0.12,
        lShoulder: 0.58,
        lElbow: 0.52,
        rShoulder: 0.88,
        rElbow: 0.40,
      };
      const gazeZenith: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: -0.04,
        headTilt: -0.20,
        lShoulder: 0.34,
        lElbow: 0.66,
        rShoulder: 0.48,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseDial },
          { p: 0.26, pose: poiseDial },
          { p: 0.48, pose: tuneRete },
          { p: 0.72, pose: tuneRete },
          { p: 0.92, pose: gazeZenith, hold: true },
          { p: 1.0, pose: gazeZenith },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_sanctuary_brass_orrery": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.09,
        headTilt: 0.07,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.58,
      };
      const turnOrrery: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.10,
        lShoulder: 0.76,
        lElbow: 0.46,
        rShoulder: 1.02,
        rElbow: 0.42,
      };
      const admireSky: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: reachRing },
          { p: 0.26, pose: reachRing },
          { p: 0.50, pose: turnOrrery },
          { p: 0.76, pose: turnOrrery },
          { p: 0.94, pose: admireSky, hold: true },
          { p: 1.0, pose: admireSky },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_sapphire_mihrab_qandil": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdTaper: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.34,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.60,
      };
      const lightQandil: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.14,
        headTilt: -0.06,
        lShoulder: 0.46,
        lElbow: 0.56,
        rShoulder: 1.18,
        rElbow: 0.36,
      };
      const calmWatch: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdTaper },
          { p: 0.26, pose: holdTaper },
          { p: 0.52, pose: lightQandil },
          { p: 0.78, pose: lightQandil },
          { p: 0.94, pose: calmWatch, hold: true },
          { p: 1.0, pose: calmWatch },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "inscribe_walnut_naskh_desk": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bowDesk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.12,
        lShoulder: 0.38,
        lElbow: 0.62,
        rShoulder: 0.50,
        rElbow: 0.64,
      };
      const inkStroke: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.62,
        lElbow: 0.54,
        rShoulder: 0.92,
        rElbow: 0.46,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: bowDesk },
          { p: 0.26, pose: bowDesk },
          { p: 0.50, pose: inkStroke },
          { p: 0.76, pose: inkStroke },
          { p: 0.94, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "weave_amber_tasbih_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bowCraft: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.14,
        lShoulder: 0.40,
        lElbow: 0.64,
        rShoulder: 0.52,
        rElbow: 0.66,
      };
      const threadAmber: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.64,
        lElbow: 0.58,
        rShoulder: 0.86,
        rElbow: 0.52,
      };
      const dhikrPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.02,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: bowCraft },
          { p: 0.26, pose: bowCraft },
          { p: 0.52, pose: threadAmber },
          { p: 0.78, pose: threadAmber },
          { p: 0.94, pose: dhikrPoise, hold: true },
          { p: 1.0, pose: dhikrPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "kindle_jade_courtyard_mishkat": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 60 },
          { p: 0.30, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const prepareTaper: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.04,
        lShoulder: 0.28,
        lElbow: 0.56,
        rShoulder: 0.64,
        rElbow: 0.52,
      };
      const reachMishkat: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.22,
        lShoulder: 0.36,
        lElbow: 0.52,
        rShoulder: 1.38,
        rElbow: 0.34,
      };
      const admireJade: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.14,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: prepareTaper },
          { p: 0.28, pose: prepareTaper },
          { p: 0.52, pose: reachMishkat },
          { p: 0.78, pose: reachMishkat },
          { p: 0.94, pose: admireJade, hold: true },
          { p: 1.0, pose: admireJade },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_lapis_muhaqqaq_folio": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bowDesk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.13,
        lShoulder: 0.40,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.64,
      };
      const gildStroke: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.22,
        headTilt: 0.21,
        lShoulder: 0.64,
        lElbow: 0.54,
        rShoulder: 0.94,
        rElbow: 0.46,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: bowDesk },
          { p: 0.26, pose: bowDesk },
          { p: 0.50, pose: gildStroke },
          { p: 0.76, pose: gildStroke },
          { p: 0.94, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "gild_lapis_mosaic_easel": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseBrush: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.10,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.58,
        rElbow: 0.58,
      };
      const gildStroke: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.14,
        lShoulder: 0.52,
        lElbow: 0.58,
        rShoulder: 0.90,
        rElbow: 0.42,
      };
      const admireTile: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        breath: 1.4,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseBrush },
          { p: 0.26, pose: poiseBrush },
          { p: 0.50, pose: gildStroke },
          { p: 0.74, pose: gildStroke },
          { p: 0.92, pose: admireTile, hold: true },
          { p: 1.0, pose: admireTile },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_qayrawan_sanctuary_lamp": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.04,
        headTilt: -0.14,
        lShoulder: 0.96,
        lElbow: 0.44,
        rShoulder: 1.12,
        rElbow: 0.36,
      };
      const pullDown: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.46,
        lElbow: 0.72,
        rShoulder: 0.58,
        rElbow: 0.66,
      };
      const gazeLamp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: -0.05,
        headTilt: -0.24,
        lShoulder: 0.28,
        lElbow: 0.58,
        rShoulder: 0.42,
        rElbow: 0.54,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: reachCord },
          { p: 0.28, pose: reachCord },
          { p: 0.60, pose: pullDown },
          { p: 0.78, pose: pullDown },
          { p: 0.94, pose: gazeLamp, hold: true },
          { p: 1.0, pose: gazeLamp },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_walnut_armillary_meridian": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseSphere: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.10,
        lShoulder: 0.48,
        lElbow: 0.60,
        rShoulder: 0.62,
        rElbow: 0.56,
      };
      const rotateRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.15,
        headTilt: 0.08,
        lShoulder: 0.60,
        lElbow: 0.50,
        rShoulder: 0.90,
        rElbow: 0.40,
      };
      const sightMeridian: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 1,
        torsoLean: -0.04,
        headTilt: -0.20,
        lShoulder: 0.34,
        lElbow: 0.66,
        rShoulder: 0.48,
        rElbow: 0.62,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseSphere },
          { p: 0.26, pose: poiseSphere },
          { p: 0.48, pose: rotateRing },
          { p: 0.72, pose: rotateRing },
          { p: 0.92, pose: sightMeridian, hold: true },
          { p: 1.0, pose: sightMeridian },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "polish_bukhara_turquoise_finial_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseFinial: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.10,
        lShoulder: 0.46,
        lElbow: 0.62,
        rShoulder: 0.60,
        rElbow: 0.56,
      };
      const burnishArc: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.12,
        lShoulder: 0.58,
        lElbow: 0.52,
        rShoulder: 0.92,
        rElbow: 0.40,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.08,
        breath: 1.4,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseFinial },
          { p: 0.26, pose: poiseFinial },
          { p: 0.50, pose: burnishArc },
          { p: 0.74, pose: burnishArc },
          { p: 0.92, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_damascus_amber_qandil_arch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspChain: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.04,
        headTilt: -0.10,
        lShoulder: 0.72,
        lElbow: 0.62,
        rShoulder: 0.92,
        rElbow: 0.50,
      };
      const hoistLift: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: -0.05,
        headTilt: -0.22,
        lShoulder: 1.02,
        lElbow: 0.44,
        rShoulder: 1.24,
        rElbow: 0.34,
      };
      const admireLantern: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 1,
        torsoLean: -0.04,
        headTilt: -0.18,
        breath: 1.5,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspChain },
          { p: 0.26, pose: graspChain },
          { p: 0.52, pose: hoistLift },
          { p: 0.76, pose: hoistLift },
          { p: 0.92, pose: admireLantern, hold: true },
          { p: 1.0, pose: admireLantern },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "inscribe_cordoba_thuluth_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseQalam: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.10,
        lShoulder: 0.44,
        lElbow: 0.64,
        rShoulder: 0.58,
        rElbow: 0.58,
      };
      const writeThuluth: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.15,
        headTilt: 0.13,
        lShoulder: 0.52,
        lElbow: 0.58,
        rShoulder: 0.90,
        rElbow: 0.42,
      };
      const stepBackAdmire: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.06,
        breath: 1.4,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseQalam },
          { p: 0.26, pose: poiseQalam },
          { p: 0.50, pose: writeThuluth },
          { p: 0.74, pose: writeThuluth },
          { p: 0.92, pose: stepBackAdmire, hold: true },
          { p: 1.0, pose: stepBackAdmire },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_sanctuary_qibla_armillary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const stepIn: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.09,
        headTilt: 0.08,
        lShoulder: 0.36,
        lElbow: 0.58,
        rShoulder: 0.54,
        rElbow: 0.60,
      };
      const dialRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.12,
        lShoulder: 0.62,
        lElbow: 0.52,
        rShoulder: 0.96,
        rElbow: 0.42,
      };
      const poise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.02,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: stepIn },
          { p: 0.28, pose: stepIn },
          { p: 0.52, pose: dialRing },
          { p: 0.78, pose: dialRing },
          { p: 0.95, pose: poise, hold: true },
          { p: 1.0, pose: poise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "raise_emerald_fanous_courtyard_post": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 64 },
          { p: 0.32, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: 0.04,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.62,
        rElbow: 0.56,
      };
      const hoistHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 0,
        torsoLean: -0.05,
        headTilt: -0.14,
        lShoulder: 0.78,
        lElbow: 0.48,
        rShoulder: 1.24,
        rElbow: 0.32,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.08,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdLow },
          { p: 0.28, pose: holdLow },
          { p: 0.54, pose: hoistHigh },
          { p: 0.78, pose: hoistHigh },
          { p: 0.95, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "bind_walnut_hadith_codex_press": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyDesk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.12,
        lShoulder: 0.38,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.64,
      };
      const pressCodex: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: 0.22,
        headTilt: 0.20,
        lShoulder: 0.64,
        lElbow: 0.52,
        rShoulder: 0.90,
        rElbow: 0.46,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyDesk },
          { p: 0.26, pose: readyDesk },
          { p: 0.52, pose: pressCodex },
          { p: 0.78, pose: pressCodex },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_sanctuary_cordoba_sundial": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyDial: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.12,
        lShoulder: 0.36,
        lElbow: 0.60,
        rShoulder: 0.56,
        rElbow: 0.62,
      };
      const turnGnomon: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.20,
        headTilt: 0.18,
        lShoulder: 0.58,
        lElbow: 0.48,
        rShoulder: 0.92,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyDial },
          { p: 0.26, pose: readyDial },
          { p: 0.54, pose: turnGnomon },
          { p: 0.80, pose: turnGnomon },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_cordoba_crescent_qandil_crane": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const holdLow: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.09,
        headTilt: 0.06,
        lShoulder: 0.42,
        lElbow: 0.64,
        rShoulder: 0.62,
        rElbow: 0.62,
      };
      const hoistHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: -2,
        torsoLean: -0.05,
        headTilt: -0.18,
        lShoulder: 0.78,
        lElbow: 0.50,
        rShoulder: 1.24,
        rElbow: 0.36,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 1,
        torsoLean: -0.03,
        headTilt: -0.14,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: holdLow },
          { p: 0.28, pose: holdLow },
          { p: 0.54, pose: hoistHigh },
          { p: 0.78, pose: hoistHigh },
          { p: 0.95, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "unfurl_cedar_kufic_scroll_lectern": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: 0.12,
        lShoulder: 0.40,
        lElbow: 0.62,
        rShoulder: 0.52,
        rElbow: 0.64,
      };
      const unfurlScroll: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.68,
        lElbow: 0.48,
        rShoulder: 0.90,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyScroll },
          { p: 0.26, pose: readyScroll },
          { p: 0.54, pose: unfurlScroll },
          { p: 0.80, pose: unfurlScroll },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_fez_water_astrolabe": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.12,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.56,
        rElbow: 0.64,
      };
      const sightPose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: 0.19,
        headTilt: 0.17,
        lShoulder: 0.68,
        lElbow: 0.48,
        rShoulder: 0.92,
        rElbow: 0.42,
      };
      const settlePose: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyPose },
          { p: 0.26, pose: readyPose },
          { p: 0.54, pose: sightPose },
          { p: 0.80, pose: sightPose },
          { p: 0.95, pose: settlePose, hold: true },
          { p: 1.0, pose: settlePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "inlay_alhambra_muqarnas_workshop": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyBench: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: 0.08,
        lShoulder: 0.42,
        lElbow: 0.64,
        rShoulder: 0.62,
        rElbow: 0.58,
      };
      const inlayStar: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.14,
        lShoulder: 0.64,
        lElbow: 0.52,
        rShoulder: 0.88,
        rElbow: 0.44,
      };
      const admireCraft: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.02,
        breath: 1.5,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyBench },
          { p: 0.24, pose: readyBench },
          { p: 0.52, pose: inlayStar },
          { p: 0.78, pose: inlayStar },
          { p: 0.94, pose: admireCraft, hold: true },
          { p: 1.0, pose: admireCraft },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_granada_qibla_quadrant_courtyard": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.02,
        lShoulder: 0.44,
        lElbow: 0.60,
        rShoulder: 0.68,
        rElbow: 0.52,
      };
      const sightArc: PoseRig = {
        ...POSE_GIVE_HANDOFF,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: -0.10,
        lShoulder: 0.70,
        lElbow: 0.48,
        rShoulder: 0.98,
        rElbow: 0.40,
      };
      const settlePose: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.24, pose: sightStart },
          { p: 0.54, pose: sightArc },
          { p: 0.80, pose: sightArc },
          { p: 0.94, pose: settlePose, hold: true },
          { p: 1.0, pose: settlePose },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_alhambra_amber_qandil_arch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.72,
        rElbow: 0.54,
      };
      const hoistLantern: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.05,
        headTilt: -0.22,
        lShoulder: 0.86,
        lElbow: 0.44,
        rShoulder: 1.24,
        rElbow: 0.36,
      };
      const calmShukr: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspCord },
          { p: 0.24, pose: graspCord },
          { p: 0.54, pose: hoistLantern },
          { p: 0.80, pose: hoistLantern },
          { p: 0.95, pose: calmShukr, hold: true },
          { p: 1.0, pose: calmShukr },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "sight_qayrawan_equatorial_ring": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.08,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.64,
      };
      const alignRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: 0.14,
        lShoulder: 0.68,
        lElbow: 0.48,
        rShoulder: 0.92,
        rElbow: 0.40,
      };
      const reflectPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.28, pose: sightStart },
          { p: 0.56, pose: alignRing },
          { p: 0.80, pose: alignRing },
          { p: 0.95, pose: reflectPoise, hold: true },
          { p: 1.0, pose: reflectPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_qayrawan_amber_qandil_pulley": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.09,
        headTilt: -0.08,
        lShoulder: 0.72,
        lElbow: 0.56,
        rShoulder: 0.94,
        rElbow: 0.44,
      };
      const pullDown: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: -0.04,
        headTilt: -0.18,
        lShoulder: 0.42,
        lElbow: 0.82,
        rShoulder: 0.56,
        rElbow: 0.74,
      };
      const gazeLight: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.26, pose: graspRope },
          { p: 0.56, pose: pullDown },
          { p: 0.80, pose: pullDown },
          { p: 0.95, pose: gazeLight, hold: true },
          { p: 1.0, pose: gazeLight },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_samarkand_lapis_codex": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyPen: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.13,
        lShoulder: 0.40,
        lElbow: 0.62,
        rShoulder: 0.54,
        rElbow: 0.66,
      };
      const strokeLapis: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.90,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyPen },
          { p: 0.26, pose: readyPen },
          { p: 0.54, pose: strokeLapis },
          { p: 0.80, pose: strokeLapis },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "carve_qayrawan_minbar_workshop": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const steadyBench: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.14,
        headTilt: 0.16,
        lShoulder: 0.50,
        lElbow: 0.62,
        rShoulder: 0.72,
        rElbow: 0.56,
      };
      const carveStar: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.20,
        headTilt: 0.20,
        lShoulder: 0.64,
        lElbow: 0.52,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const admireCraft: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.05,
        headTilt: 0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: steadyBench },
          { p: 0.26, pose: steadyBench },
          { p: 0.56, pose: carveStar },
          { p: 0.80, pose: carveStar },
          { p: 0.95, pose: admireCraft, hold: true },
          { p: 1.0, pose: admireCraft },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_samarkand_sextant_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightArc: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.52,
        lElbow: 0.58,
        rShoulder: 0.78,
        rElbow: 0.48,
      };
      const sweepAlidade: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: -0.14,
        lShoulder: 0.68,
        lElbow: 0.48,
        rShoulder: 1.08,
        rElbow: 0.36,
      };
      const reflectSky: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightArc },
          { p: 0.26, pose: sightArc },
          { p: 0.58, pose: sweepAlidade },
          { p: 0.82, pose: sweepAlidade },
          { p: 0.95, pose: reflectSky, hold: true },
          { p: 1.0, pose: reflectSky },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_qayrawan_chandelier_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspWinch: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.48,
        lElbow: 0.56,
        rShoulder: 0.74,
        rElbow: 0.52,
      };
      const raiseTier: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.88,
        lElbow: 0.42,
        rShoulder: 1.26,
        rElbow: 0.34,
      };
      const calmPeace: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspWinch },
          { p: 0.24, pose: graspWinch },
          { p: 0.54, pose: raiseTier },
          { p: 0.80, pose: raiseTier },
          { p: 0.95, pose: calmPeace, hold: true },
          { p: 1.0, pose: calmPeace },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "carve_konya_turquoise_star_workshop": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const braceBench: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.14,
        headTilt: 0.14,
        lShoulder: 0.56,
        lElbow: 0.62,
        rShoulder: 0.82,
        rElbow: 0.52,
      };
      const engraveStar: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.22,
        headTilt: 0.18,
        lShoulder: 0.68,
        lElbow: 0.52,
        rShoulder: 1.04,
        rElbow: 0.42,
      };
      const admireWork: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: braceBench },
          { p: 0.28, pose: braceBench },
          { p: 0.58, pose: engraveStar },
          { p: 0.82, pose: engraveStar },
          { p: 0.95, pose: admireWork, hold: true },
          { p: 1.0, pose: admireWork },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_baghdad_armillary_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightRings: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.54,
        lElbow: 0.58,
        rShoulder: 0.80,
        rElbow: 0.48,
      };
      const rotateMeridian: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: -0.15,
        lShoulder: 0.72,
        lElbow: 0.46,
        rShoulder: 1.10,
        rElbow: 0.36,
      };
      const ponderSky: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightRings },
          { p: 0.26, pose: sightRings },
          { p: 0.58, pose: rotateMeridian },
          { p: 0.82, pose: rotateMeridian },
          { p: 0.95, pose: ponderSky, hold: true },
          { p: 1.0, pose: ponderSky },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_medina_crescent_qandil_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.50,
        lElbow: 0.56,
        rShoulder: 0.76,
        rElbow: 0.50,
      };
      const hoistLantern: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.90,
        lElbow: 0.42,
        rShoulder: 1.28,
        rElbow: 0.34,
      };
      const calmHeart: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.24, pose: graspRope },
          { p: 0.54, pose: hoistLantern },
          { p: 0.80, pose: hoistLantern },
          { p: 0.95, pose: calmHeart, hold: true },
          { p: 1.0, pose: calmHeart },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_nishapur_torquetum_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.05,
        lShoulder: 0.44,
        lElbow: 0.54,
        rShoulder: 0.72,
        rElbow: 0.48,
      };
      const turnRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: -0.14,
        lShoulder: 0.72,
        lElbow: 0.42,
        rShoulder: 1.04,
        rElbow: 0.36,
      };
      const reflectSky: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.24, pose: sightStart },
          { p: 0.54, pose: turnRing },
          { p: 0.80, pose: turnRing },
          { p: 0.95, pose: reflectSky, hold: true },
          { p: 1.0, pose: reflectSky },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_istanbul_iznik_qandil_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspWinch: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.48,
        lElbow: 0.56,
        rShoulder: 0.74,
        rElbow: 0.52,
      };
      const raiseQandil: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.88,
        lElbow: 0.42,
        rShoulder: 1.26,
        rElbow: 0.34,
      };
      const calmPeace: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspWinch },
          { p: 0.24, pose: graspWinch },
          { p: 0.54, pose: raiseQandil },
          { p: 0.80, pose: raiseQandil },
          { p: 0.95, pose: calmPeace, hold: true },
          { p: 1.0, pose: calmPeace },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_herat_shamsa_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const bowDesk: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.16,
        headTilt: 0.18,
        lShoulder: 0.52,
        lElbow: 0.62,
        rShoulder: 0.68,
        rElbow: 0.56,
      };
      const brushGold: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.20,
        headTilt: 0.22,
        lShoulder: 0.56,
        lElbow: 0.58,
        rShoulder: 0.88,
        rElbow: 0.44,
      };
      const admireFolio: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.05,
        headTilt: 0.06,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: bowDesk },
          { p: 0.26, pose: bowDesk },
          { p: 0.56, pose: brushGold },
          { p: 0.82, pose: brushGold },
          { p: 0.95, pose: admireFolio, hold: true },
          { p: 1.0, pose: admireFolio },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_qarawiyyin_bronze_fanous_winch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.06,
        headTilt: -0.06,
        lShoulder: 0.46,
        lElbow: 0.58,
        rShoulder: 0.72,
        rElbow: 0.54,
      };
      const hoistHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 2,
        torsoLean: -0.05,
        headTilt: -0.22,
        lShoulder: 0.86,
        lElbow: 0.44,
        rShoulder: 1.24,
        rElbow: 0.36,
      };
      const quietAwe: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.24, pose: graspRope },
          { p: 0.54, pose: hoistHigh },
          { p: 0.80, pose: hoistHigh },
          { p: 0.95, pose: quietAwe, hold: true },
          { p: 1.0, pose: quietAwe },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_maghribi_mushaf_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyQalam: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.13,
        lShoulder: 0.40,
        lElbow: 0.62,
        rShoulder: 0.54,
        rElbow: 0.66,
      };
      const gildStroke: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.90,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyQalam },
          { p: 0.26, pose: readyQalam },
          { p: 0.54, pose: gildStroke },
          { p: 0.80, pose: gildStroke },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_granada_celestial_globe": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.11,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.56,
        rElbow: 0.64,
      };
      const turnRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.17,
        headTilt: 0.16,
        lShoulder: 0.66,
        lElbow: 0.48,
        rShoulder: 0.92,
        rElbow: 0.40,
      };
      const reflectPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.28, pose: sightStart },
          { p: 0.56, pose: turnRing },
          { p: 0.80, pose: turnRing },
          { p: 0.95, pose: reflectPoise, hold: true },
          { p: 1.0, pose: reflectPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_alhambra_cobalt_qandil_winch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.09,
        headTilt: -0.08,
        lShoulder: 0.72,
        lElbow: 0.56,
        rShoulder: 0.94,
        rElbow: 0.44,
      };
      const pullDown: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: -0.04,
        headTilt: -0.18,
        lShoulder: 0.42,
        lElbow: 0.82,
        rShoulder: 0.56,
        rElbow: 0.74,
      };
      const gazeLight: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.26, pose: graspRope },
          { p: 0.56, pose: pullDown },
          { p: 0.80, pose: pullDown },
          { p: 0.95, pose: gazeLight, hold: true },
          { p: 1.0, pose: gazeLight },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "bind_andalusi_codex_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyBind: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.13,
        lShoulder: 0.40,
        lElbow: 0.62,
        rShoulder: 0.54,
        rElbow: 0.66,
      };
      const gildSpine: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.90,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyBind },
          { p: 0.26, pose: readyBind },
          { p: 0.54, pose: gildSpine },
          { p: 0.80, pose: gildSpine },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "sight_samarkand_meridian_sextant": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.10,
        headTilt: 0.06,
        lShoulder: 0.44,
        lElbow: 0.60,
        rShoulder: 0.68,
        rElbow: 0.56,
      };
      const sightZenith: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: -0.06,
        lShoulder: 0.60,
        lElbow: 0.48,
        rShoulder: 1.04,
        rElbow: 0.36,
      };
      const reflectPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.26, pose: sightStart },
          { p: 0.58, pose: sightZenith },
          { p: 0.82, pose: sightZenith },
          { p: 0.95, pose: reflectPoise, hold: true },
          { p: 1.0, pose: reflectPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_sultan_hassan_qandil_winch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 26 },
          { p: 1.0, x: cx - 26 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.08,
        lShoulder: 0.72,
        lElbow: 0.48,
        rShoulder: 0.98,
        rElbow: 0.38,
      };
      const pullLamp: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: -0.06,
        headTilt: -0.22,
        lShoulder: 0.44,
        lElbow: 0.80,
        rShoulder: 0.54,
        rElbow: 0.74,
      };
      const admireGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.14,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.26, pose: graspRope },
          { p: 0.58, pose: pullLamp },
          { p: 0.82, pose: pullLamp },
          { p: 0.95, pose: admireGlow, hold: true },
          { p: 1.0, pose: admireGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "gild_cairo_mamluk_codex_desk": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyGild: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.56,
        rElbow: 0.64,
      };
      const burnishShamsa: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.92,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyGild },
          { p: 0.26, pose: readyGild },
          { p: 0.56, pose: burnishShamsa },
          { p: 0.80, pose: burnishShamsa },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_damascus_equatorial_sundial": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const poiseAlign: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.11,
        headTilt: 0.08,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.60,
        rElbow: 0.56,
      };
      const turnRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: -0.02,
        lShoulder: 0.64,
        lElbow: 0.48,
        rShoulder: 0.96,
        rElbow: 0.40,
      };
      const quietContemplate: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.04,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: poiseAlign },
          { p: 0.26, pose: poiseAlign },
          { p: 0.56, pose: turnRing },
          { p: 0.80, pose: turnRing },
          { p: 0.95, pose: quietContemplate, hold: true },
          { p: 1.0, pose: quietContemplate },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_cordoba_mezquita_bronze_winch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 48 },
          { p: 0.26, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: -0.04,
        headTilt: -0.16,
        lShoulder: 1.12,
        lElbow: 0.42,
        rShoulder: 1.38,
        rElbow: 0.34,
      };
      const pullChandelier: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: -0.08,
        headTilt: -0.22,
        lShoulder: 0.68,
        lElbow: 0.72,
        rShoulder: 0.84,
        rElbow: 0.66,
      };
      const gazeLight: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.03,
        headTilt: -0.14,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: reachCord },
          { p: 0.28, pose: reachCord },
          { p: 0.58, pose: pullChandelier },
          { p: 0.82, pose: pullChandelier },
          { p: 0.95, pose: gazeLight, hold: true },
          { p: 1.0, pose: gazeLight },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_damascus_emerald_lectern": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyWrite: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.42,
        lElbow: 0.62,
        rShoulder: 0.56,
        rElbow: 0.64,
      };
      const traceRosette: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.18,
        headTilt: 0.18,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.92,
        rElbow: 0.44,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyWrite },
          { p: 0.26, pose: readyWrite },
          { p: 0.56, pose: traceRosette },
          { p: 0.80, pose: traceRosette },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_maragheh_quadrant_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.30, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.56,
        lElbow: 0.62,
        rShoulder: 0.72,
        rElbow: 0.56,
      };
      const sightAlign: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: -0.14,
        lShoulder: 0.84,
        lElbow: 0.44,
        rShoulder: 1.06,
        rElbow: 0.36,
      };
      const contemplate: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.10,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.28, pose: sightStart },
          { p: 0.58, pose: sightAlign },
          { p: 0.80, pose: sightAlign },
          { p: 0.95, pose: contemplate, hold: true },
          { p: 1.0, pose: contemplate },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_alquds_olive_qandil_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 48 },
          { p: 0.26, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const pullHigh: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: -0.06,
        headTilt: -0.18,
        lShoulder: 1.26,
        lElbow: 0.44,
        rShoulder: 0.72,
        rElbow: 0.64,
      };
      const pullSwap: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: -0.10,
        headTilt: -0.20,
        lShoulder: 0.74,
        lElbow: 0.66,
        rShoulder: 1.30,
        rElbow: 0.42,
      };
      const gazeUp: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.16,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: pullHigh },
          { p: 0.24, pose: pullHigh },
          { p: 0.48, pose: pullSwap },
          { p: 0.72, pose: pullHigh },
          { p: 0.94, pose: gazeUp, hold: true },
          { p: 1.0, pose: gazeUp },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_kufa_gold_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyWrite: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.62,
      };
      const traceKufic: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.19,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyWrite },
          { p: 0.26, pose: readyWrite },
          { p: 0.56, pose: traceKufic },
          { p: 0.80, pose: traceKufic },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_toledo_astrolabe_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readySight: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.09,
        headTilt: 0.06,
        lShoulder: 0.42,
        lElbow: 0.58,
        rShoulder: 0.56,
        rElbow: 0.56,
      };
      const dialRete: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.14,
        headTilt: -0.10,
        lShoulder: 0.72,
        lElbow: 0.46,
        rShoulder: 0.96,
        rElbow: 0.38,
      };
      const calmReflect: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readySight },
          { p: 0.26, pose: readySight },
          { p: 0.56, pose: dialRete },
          { p: 0.80, pose: dialRete },
          { p: 0.95, pose: calmReflect, hold: true },
          { p: 1.0, pose: calmReflect },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_tlemcen_bronze_qandil_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const gripRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.05,
        headTilt: -0.08,
        lShoulder: 0.78,
        lElbow: 0.46,
        rShoulder: 0.96,
        rElbow: 0.40,
      };
      const pullHoist: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 8,
        torsoLean: -0.05,
        headTilt: -0.18,
        lShoulder: 1.02,
        lElbow: 0.34,
        rShoulder: 0.68,
        rElbow: 0.52,
      };
      const aweGaze: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.12,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: gripRope },
          { p: 0.24, pose: gripRope },
          { p: 0.52, pose: pullHoist },
          { p: 0.78, pose: pullHoist },
          { p: 0.94, pose: aweGaze, hold: true },
          { p: 1.0, pose: aweGaze },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_shiraz_rose_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyWrite: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.62,
      };
      const gildRose: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.19,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyWrite },
          { p: 0.26, pose: readyWrite },
          { p: 0.56, pose: gildRose },
          { p: 0.80, pose: gildRose },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }
    case "calibrate_palermo_astrolabe_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.30, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.08,
        lShoulder: 0.56,
        lElbow: 0.56,
        rShoulder: 0.72,
        rElbow: 0.50,
      };
      const dialSweep: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.16,
        headTilt: -0.06,
        lShoulder: 0.82,
        lElbow: 0.44,
        rShoulder: 1.02,
        rElbow: 0.36,
      };
      const reflectPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.08,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.28, pose: sightStart },
          { p: 0.62, pose: dialSweep },
          { p: 0.84, pose: dialSweep },
          { p: 0.96, pose: reflectPoise, hold: true },
          { p: 1.0, pose: reflectPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_edirne_tulip_qandil_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: -0.03,
        headTilt: -0.14,
        lShoulder: 1.04,
        lElbow: 0.46,
        rShoulder: 1.28,
        rElbow: 0.38,
      };
      const pullDown: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: -0.08,
        headTilt: -0.22,
        lShoulder: 0.66,
        lElbow: 0.68,
        rShoulder: 0.84,
        rElbow: 0.64,
      };
      const gazeUp: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.04,
        headTilt: -0.18,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.26, pose: graspRope },
          { p: 0.64, pose: pullDown },
          { p: 0.82, pose: pullDown },
          { p: 0.94, pose: gazeUp, hold: true },
          { p: 1.0, pose: gazeUp },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_timbuktu_sankore_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyWrite: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.62,
      };
      const traceScript: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.19,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyWrite },
          { p: 0.26, pose: readyWrite },
          { p: 0.56, pose: traceScript },
          { p: 0.80, pose: traceScript },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }


    case "calibrate_fustat_astrolabe_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.30, x: cx - 20 },
          { p: 1.0, x: cx - 20 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightStart: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.05,
        lShoulder: 0.56,
        lElbow: 0.62,
        rShoulder: 0.72,
        rElbow: 0.56,
      };
      const dialRotate: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: 0.14,
        headTilt: -0.12,
        lShoulder: 0.84,
        lElbow: 0.44,
        rShoulder: 1.06,
        rElbow: 0.36,
      };
      const contemplate: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.02,
        headTilt: -0.09,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightStart },
          { p: 0.28, pose: sightStart },
          { p: 0.58, pose: dialRotate },
          { p: 0.80, pose: dialRotate },
          { p: 0.95, pose: contemplate, hold: true },
          { p: 1.0, pose: contemplate },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_tlemcen_amber_qandil_arch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 48 },
          { p: 0.26, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: -0.02,
        headTilt: -0.14,
        lShoulder: 1.08,
        lElbow: 0.40,
        rShoulder: 1.32,
        rElbow: 0.34,
      };
      const pullRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: -0.08,
        headTilt: -0.22,
        lShoulder: 0.68,
        lElbow: 0.68,
        rShoulder: 0.86,
        rElbow: 0.60,
      };
      const gazeGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.18,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: reachCord },
          { p: 0.26, pose: reachCord },
          { p: 0.58, pose: pullRope },
          { p: 0.82, pose: pullRope },
          { p: 0.96, pose: gazeGlow, hold: true },
          { p: 1.0, pose: gazeGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "inlay_kashan_lusterware_studio": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const prepareTile: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.52,
        lElbow: 0.64,
        rShoulder: 0.68,
        rElbow: 0.58,
      };
      const burnishStar: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.19,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: prepareTile },
          { p: 0.26, pose: prepareTile },
          { p: 0.56, pose: burnishStar },
          { p: 0.80, pose: burnishStar },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "calibrate_merv_armillary_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.30, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightHorizon: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: 0.08,
        headTilt: -0.06,
        lShoulder: 0.56,
        lElbow: 0.58,
        rShoulder: 0.78,
        rElbow: 0.52,
      };
      const alignRings: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.14,
        headTilt: -0.14,
        lShoulder: 0.82,
        lElbow: 0.44,
        rShoulder: 1.04,
        rElbow: 0.38,
      };
      const calmPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.08,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightHorizon },
          { p: 0.28, pose: sightHorizon },
          { p: 0.60, pose: alignRings },
          { p: 0.84, pose: alignRings },
          { p: 0.96, pose: calmPoise, hold: true },
          { p: 1.0, pose: calmPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_marrakech_koutoubia_qandil_arch": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.26, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const reachCord: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 3,
        torsoLean: -0.02,
        headTilt: -0.14,
        lShoulder: 1.08,
        lElbow: 0.40,
        rShoulder: 1.32,
        rElbow: 0.34,
      };
      const pullRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: -0.08,
        headTilt: -0.22,
        lShoulder: 0.68,
        lElbow: 0.68,
        rShoulder: 0.86,
        rElbow: 0.60,
      };
      const gazeGlow: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: -0.02,
        headTilt: -0.18,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: reachCord },
          { p: 0.26, pose: reachCord },
          { p: 0.58, pose: pullRope },
          { p: 0.82, pose: pullRope },
          { p: 0.96, pose: gazeGlow, hold: true },
          { p: 1.0, pose: gazeGlow },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "carve_marrakech_zellij_studio": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 18 },
          { p: 1.0, x: cx - 18 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const prepareTile: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.52,
        lElbow: 0.64,
        rShoulder: 0.68,
        rElbow: 0.58,
      };
      const chiselStar: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.19,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: prepareTile },
          { p: 0.26, pose: prepareTile },
          { p: 0.56, pose: chiselStar },
          { p: 0.80, pose: chiselStar },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "align_merv_armillary_observatory": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 58 },
          { p: 0.28, x: cx - 24 },
          { p: 1.0, x: cx - 24 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const sightReady: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.10,
        headTilt: -0.05,
        lShoulder: 0.54,
        lElbow: 0.52,
        rShoulder: 0.72,
        rElbow: 0.48,
      };
      const calibrateRing: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 6,
        torsoLean: 0.15,
        headTilt: -0.14,
        lShoulder: 0.78,
        lElbow: 0.40,
        rShoulder: 1.02,
        rElbow: 0.36,
      };
      const aweHold: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: -0.08,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: sightReady },
          { p: 0.26, pose: sightReady },
          { p: 0.56, pose: calibrateRing },
          { p: 0.80, pose: calibrateRing },
          { p: 0.95, pose: aweHold, hold: true },
          { p: 1.0, pose: aweHold },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "hoist_tabriz_cobalt_qandil_sanctuary": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 56 },
          { p: 0.26, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const graspRope: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 5,
        torsoLean: -0.04,
        headTilt: -0.12,
        lShoulder: 1.05,
        lElbow: 0.42,
        rShoulder: 1.24,
        rElbow: 0.34,
      };
      const hoistPull: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 9,
        torsoLean: -0.10,
        headTilt: -0.22,
        lShoulder: 1.28,
        lElbow: 0.30,
        rShoulder: 0.92,
        rElbow: 0.56,
      };
      const warmGaze: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.03,
        headTilt: -0.14,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: graspRope },
          { p: 0.24, pose: graspRope },
          { p: 0.54, pose: hoistPull },
          { p: 0.78, pose: hoistPull },
          { p: 0.95, pose: warmGaze, hold: true },
          { p: 1.0, pose: warmGaze },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "illuminate_tabriz_cobalt_scriptorium": {
      const loco = sampleLocomotion(
        [
          { p: 0.0, x: cx - 54 },
          { p: 0.28, x: cx - 22 },
          { p: 1.0, x: cx - 22 },
        ],
        p,
        shotDurSec,
        effScale,
        1,
      );
      ax = loco.x;
      speed01 = loco.speed01;
      activeLoco = loco;
      const readyWrite: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 4,
        torsoLean: 0.12,
        headTilt: 0.14,
        lShoulder: 0.44,
        lElbow: 0.62,
        rShoulder: 0.58,
        rElbow: 0.62,
      };
      const gildCobalt: PoseRig = {
        ...POSE_STAND_IDLE,
        pelvisDrop: 7,
        torsoLean: 0.19,
        headTilt: 0.19,
        lShoulder: 0.64,
        lElbow: 0.50,
        rShoulder: 0.94,
        rElbow: 0.42,
      };
      const quietPoise: PoseRig = {
        ...POSE_HEART_HANDS,
        pelvisDrop: 2,
        torsoLean: 0.04,
        headTilt: 0.05,
        breath: 1.6,
      };
      const base = sampleOverlapPose(
        [
          { p: 0.0, pose: readyWrite },
          { p: 0.26, pose: readyWrite },
          { p: 0.56, pose: gildCobalt },
          { p: 0.80, pose: gildCobalt },
          { p: 0.95, pose: quietPoise, hold: true },
          { p: 1.0, pose: quietPoise },
        ],
        p,
      );
      rig = addIdleLife(blendLocomotion(base, loco), tSec, 0.85);
      break;
    }

    case "stand_gaze_spotlight":
    default: {
      const arrivePoise: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: 0.05,
        headTilt: 0.04,
        lShoulder: -0.12,
        lElbow: 0.28,
        rShoulder: 0.12,
        rElbow: 0.34,
      };
      const liftGaze: PoseRig = {
        ...POSE_STAND_IDLE,
        torsoLean: -0.03,
        headTilt: -0.22,
        lShoulder: 0.16,
        lElbow: 0.64,
        rShoulder: 0.54,
        rElbow: 0.96,
        breath: 1.6,
      };
      const aweHeart: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.05,
        headTilt: -0.26,
        lShoulder: -0.26,
        lElbow: 0.44,
        breath: 2.1,
      };
      const calmReflect: PoseRig = {
        ...POSE_HEART_HANDS,
        torsoLean: -0.02,
        headTilt: -0.19,
        lShoulder: -0.14,
        lElbow: 0.36,
      };
      rig = addIdleLife(
        sampleOverlapPose(
          [
            { p: 0.0, pose: arrivePoise },
            { p: 0.32, pose: liftGaze },
            { p: 0.68, pose: aweHeart },
            { p: 0.94, pose: calmReflect, hold: true },
            { p: 1.0, pose: calmReflect },
          ],
          p,
        ),
        tSec,
        0.95,
      );
      break;
    }
  }

  if (activeLoco) {
    rig = plantWalkFeet(rig, activeLoco, effScale);
  }

  let sk = computeSkeleton(ax, groundY, effScale, useContinuousTurn ? 1 : facing, rig);
  if (useContinuousTurn) {
    sk = foreshortenSkeletonX(sk, ax, signedScaleX);
  }

  return [
    {
      id: choreography,
      x: ax,
      facing,
      foreshortenX,
      rig,
      sk,
      effScale,
      speed01,
      skinOverride: skin,
    },
  ];
}

/**
 * Executes an entire Sabr × SafiDeen character choreography scene at normalized progress `p` (0..1).
 */
export function renderSabrSafiChoreography(params: {
  ctx: any;
  choreography: ActorChoreographyId;
  skin: SabrSafiCharacterSkin;
  cx: number;
  groundY: number;
  p: number;
  tSec: number;
  shotDurSec?: number;
  rimColor?: string;
  deedBrickLabelsBg?: string[];
  extraState?: {
    carX?: number;
    orbYOffset?: number;
    impactPulse?: number;
    cuePulse?: number;
    lightDirX?: number;
    floorReflectionOpacity?: number;
  };
}): void {
  const { ctx, choreography, skin, cx, groundY, p, tSec, rimColor } = params;
  if (skin === "none" || choreography === "none") return;

  const scale = 1.18;
  const instances = computeChoreographySkeletons(choreography, {
    cx,
    groundY,
    p,
    tSec,
    shotDurSec: params.shotDurSec,
    skin,
    scale,
    extraState: params.extraState,
  });

  if (
    choreography === "spiral_purification_stand" ||
    (skin === "safi_white_thobe" && choreography === "stand_gaze_spotlight")
  ) {
    const headTiltRad = instances[0]?.rig.headTilt ?? -0.1;
    drawSafiDeenWhiteThobeBeliever(ctx, {
      cx,
      groundY,
      scale: 1.24,
      tSec,
      headTiltRad,
    });
    return;
  }

  if (choreography === "two_brothers_salam_handshake" && instances.length >= 2) {
    const a = instances[0];
    const b = instances[1];
    drawTanzilFacelessCharacter(ctx, {
      x: a.x,
      sk: a.sk,
      rig: a.rig,
      groundY,
      scale: a.effScale,
      facing: 1,
      thobeVariant: "cream",
    });
    drawSabrWarmJacketBrother(ctx, {
      sk: b.sk,
      rig: b.rig,
      groundY,
      scale: b.effScale,
      facing: -1,
    });
    const shakeP = smoothstep((p - 0.42) / 0.32);
    if (shakeP > 0.25) {
      const handX = cx;
      const handY = groundY - 122;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const salamGlow = ctx.createRadialGradient(handX, handY, 2, handX, handY, 64 * shakeP);
      salamGlow.addColorStop(0, "rgba(255, 245, 198, 0.72)");
      salamGlow.addColorStop(1, "rgba(255, 245, 198, 0)");
      ctx.fillStyle = salamGlow;
      ctx.beginPath();
      ctx.arc(handX, handY, 64 * shakeP, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (choreography === "two_estranged_across_barrier" && instances.length >= 2) {
    const reconcileP = smoothstep((p - 0.50) / 0.42);
    const barrierAlpha = clamp01(1 - reconcileP * 1.35);
    if (barrierAlpha > 0.04) {
      ctx.save();
      ctx.strokeStyle = `rgba(245, 230, 200, ${(0.42 * barrierAlpha).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 14]);
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 360);
      ctx.lineTo(cx, groundY + 12);
      ctx.stroke();
      ctx.restore();
    }
    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const inst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: inst.sk,
          rig: inst.rig,
          groundY,
          scale: inst.effScale,
          facing: inst.facing,
          foreshortenX: inst.foreshortenX,
          variant: "sabr_rim_lit",
          rimColor,
          wearRobe: inst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.22);
    drawPair(false, ctx);
    return;
  }

  if (choreography === "stack_golden_deeds" && instances.length >= 1) {
    const inst = instances[0];
    const drawActor = (isRef: boolean, c: any = ctx) =>
      drawSabrMinimalistFigure(c, {
        sk: inst.sk,
        rig: inst.rig,
        groundY,
        scale: inst.effScale,
        facing: 1,
        variant: "sabr_ivory_glow",
        rimColor,
        lightDirX: 1,
        isReflection: isRef,
      });
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawActor(true, rCtx || ctx), 0.25);
    drawActor(false, ctx);
    drawGoldDeedStackBesideActor(
      ctx,
      cx - 22,
      groundY,
      params.deedBrickLabelsBg || ["НАМАЗ", "ПОСТ", "САДАКА"],
      p,
    );
    return;
  }

  if (choreography === "bridge_across_chasm" && instances.length >= 1) {
    ctx.save();
    // Luminous bridge under-glow spilling softly down into the chasm mist
    const underGlow = ctx.createRadialGradient(cx, groundY + 6, 18, cx, groundY + 26, 265);
    underGlow.addColorStop(0, "rgba(255, 244, 204, 0.30)");
    underGlow.addColorStop(0.5, "rgba(232, 188, 92, 0.10)");
    underGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = underGlow;
    ctx.fillRect(cx - 265, groundY - 40, 530, 290);

    // Radiant beacon orb halo at far end of bridge
    const orbX = cx + 225;
    const orbY = groundY - 12;
    const orbHalo = ctx.createRadialGradient(orbX, orbY, 6, orbX, orbY, 118);
    orbHalo.addColorStop(0, "rgba(255, 252, 232, 0.85)");
    orbHalo.addColorStop(0.32, "rgba(246, 212, 128, 0.34)");
    orbHalo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = orbHalo;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 118, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = "rgba(255, 245, 206, 0.72)";
    ctx.shadowBlur = 18;
    const bridgeG = ctx.createLinearGradient(cx - 210, groundY - 12, cx + 210, groundY + 6);
    bridgeG.addColorStop(0, "#E8D3A2");
    bridgeG.addColorStop(0.5, "#FFFDF6");
    bridgeG.addColorStop(1, "#F5DFAA");
    ctx.strokeStyle = bridgeG;
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 210, groundY - 4);
    ctx.lineTo(cx + 210, groundY - 4);
    ctx.stroke();

    // Subtle crisp bright top specular edge on bridge deck
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 255, 248, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 202, groundY - 11);
    ctx.lineTo(cx + 202, groundY - 11);
    ctx.stroke();

    const orbCore = ctx.createRadialGradient(orbX - 4, orbY - 4, 2, orbX, orbY, 22);
    orbCore.addColorStop(0, "#FFFFFF");
    orbCore.addColorStop(0.65, "#FFF6D6");
    orbCore.addColorStop(1, "#E8C36A");
    ctx.fillStyle = orbCore;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tr = instances[0];
    drawSabrMinimalistFigure(ctx, {
      sk: tr.sk,
      rig: tr.rig,
      groundY: groundY - 16,
      scale: tr.effScale,
      facing: 1,
      variant: "sabr_rim_lit",
      rimColor,
      lightDirX: 1,
    });
    return;
  }

  if (choreography === "two_advising_nasiha" && instances.length >= 2) {
    const a = instances[0];
    const b = instances[1];
    drawTanzilFacelessCharacter(ctx, {
      x: a.x,
      sk: a.sk,
      rig: a.rig,
      groundY,
      scale: a.effScale,
      facing: 1,
      thobeVariant: "cream",
    });
    drawSabrWarmJacketBrother(ctx, {
      sk: b.sk,
      rig: b.rig,
      groundY,
      scale: b.effScale,
      facing: -1,
    });
    return;
  }

  if (choreography === "two_brothers_lift_burden" && instances.length >= 2) {
    const lift01 = smoothstep(clamp01((p - 0.36) / 0.44));
    const relief01 = smoothstep(clamp01((p - 0.66) / 0.30));
    const midX = (instances[0].x + instances[1].x) * 0.5;
    const midY = (instances[0].sk.chest.y + instances[1].sk.chest.y) * 0.5;
    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.24);
    drawPair(false, ctx);

    const stoneAlpha = 1 - smoothstep(clamp01((p - 0.56) / 0.24));
    if (stoneAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = stoneAlpha;
      const stoneY = groundY - 54 - lift01 * 56;
      const sg = ctx.createRadialGradient(midX - 6, stoneY - 6, 4, midX, stoneY, 34);
      sg.addColorStop(0, "#64748B");
      sg.addColorStop(0.55, "#334155");
      sg.addColorStop(1, "#0F172A");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(midX, stoneY, 34, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (relief01 > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const gr = 104 + relief01 * 86;
      const bg = ctx.createRadialGradient(midX, midY - 12, 6, midX, midY - 12, gr);
      bg.addColorStop(0, `rgba(255, 246, 204, ${(0.48 * relief01).toFixed(3)})`);
      bg.addColorStop(0.55, `rgba(245, 198, 84, ${(0.18 * relief01).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(midX, midY - 12, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (choreography === "two_brothers_share_mushaf" && instances.length >= 2) {
    const studyGlow = smoothstep(clamp01((p - 0.14) / 0.44));
    const midX = (instances[0].x + instances[1].x) * 0.5;
    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.24);
    drawPair(false, ctx);

    // Carved rehal lectern & open golden mushaf between both brothers
    const ry = groundY - 82;
    ctx.save();
    ctx.strokeStyle = "#C99A4E";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(midX - 24, groundY - 2);
    ctx.lineTo(midX + 18, ry - 4);
    ctx.moveTo(midX + 24, groundY - 2);
    ctx.lineTo(midX - 18, ry - 4);
    ctx.stroke();

    const spread = 18 + studyGlow * 20;
    ctx.fillStyle = "#FEF8DF";
    ctx.strokeStyle = "#D4A146";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(midX - spread, ry - 10);
    ctx.quadraticCurveTo(midX, ry - 2, midX + spread, ry - 10);
    ctx.lineTo(midX + spread, ry + 4);
    ctx.quadraticCurveTo(midX, ry + 10, midX - spread, ry + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (studyGlow > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const gr = 92 + studyGlow * 78;
      const mg = ctx.createRadialGradient(midX, ry - 22, 6, midX, ry - 22, gr);
      mg.addColorStop(0, `rgba(255, 249, 212, ${(0.54 * studyGlow).toFixed(3)})`);
      mg.addColorStop(0.5, `rgba(245, 198, 86, ${(0.22 * studyGlow).toFixed(3)})`);
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(midX, ry - 22, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "two_brothers_exchange_lantern" && instances.length >= 2) {
    const giver = instances[0];
    const receiver = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.44) / 0.22));
    const liftBloom01 = smoothstep(clamp01((p - 0.62) / 0.30));
    const lx = lerp(giver.sk.rHand.x + 12, receiver.sk.rHand.x - 10, handoff01);
    const ly = lerp(giver.sk.rHand.y + 12, receiver.sk.rHand.y + 12, handoff01) - Math.sin(handoff01 * Math.PI) * 14;
    const flicker = 0.93 + 0.07 * Math.sin(tSec * 5.0);

    // Warm golden floor light pool illuminating both brothers
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(lx, groundY + 6, 12, lx, groundY + 6, (215 + liftBloom01 * 75) * flicker);
    pool.addColorStop(0, `rgba(255, 240, 186, ${(0.34 + liftBloom01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.15)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(lx, groundY + 6, (215 + liftBloom01 * 75) * flicker, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Brass lantern passing smoothly between both brothers' hands
    ctx.save();
    ctx.strokeStyle = "#EAB308";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 14);
    ctx.lineTo(lx, ly - 2);
    ctx.stroke();

    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx - 13, ly + 4);
    ctx.quadraticCurveTo(lx, ly - 12, lx + 13, ly + 4);
    ctx.lineTo(lx + 9, ly + 26);
    ctx.quadraticCurveTo(lx, ly + 33, lx - 9, ly + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.ellipse(lx, ly + 15, 5.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "screen";
    const gr = (78 + liftBloom01 * 72) * flicker;
    const lg = ctx.createRadialGradient(lx, ly + 14, 4, lx, ly + 14, gr);
    lg.addColorStop(0, `rgba(255, 252, 224, ${(0.64 + liftBloom01 * 0.16).toFixed(3)})`);
    lg.addColorStop(0.45, "rgba(248, 204, 96, 0.28)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly + 14, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (choreography === "two_brothers_share_bread_dates" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.58) / 0.34));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 10;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 210 + warmth01 * 70);
    pool.addColorStop(0, `rgba(255, 242, 196, ${(0.30 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.13)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 210 + warmth01 * 70, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Woven brass hospitality tray with warm bread & Medinan dates passing between both brothers
    ctx.save();
    ctx.fillStyle = "#C68B2C";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, 28, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm golden bread loaf & date cluster
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(tx - 8, ty - 1, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#78350F";
    for (const dx of [6, 12, 9]) {
      ctx.beginPath();
      ctx.arc(tx + dx, ty - 1, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (warmth01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 10, 4, tx, ty - 10, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(255, 250, 218, ${(0.52 * warmth01).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.22 * warmth01).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 10, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_honey_milk_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 215 + warmth01 * 76);
    pool.addColorStop(0, `rgba(255, 246, 206, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(250, 204, 102, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 215 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Gilded brass salver + warm honey-milk chalice with aromatic steam wisps
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 22, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.moveTo(tx - 14, ty - 9);
    ctx.lineTo(tx + 14, ty - 9);
    ctx.quadraticCurveTo(tx + 11, ty + 10, tx, ty + 10);
    ctx.quadraticCurveTo(tx - 11, ty + 10, tx - 14, ty - 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FCD34D";
    ctx.beginPath();
    ctx.ellipse(tx, ty - 9, 13, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.76 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + (i - 1) * 8 + Math.sin(tSec * 2.5 + i * 1.8) * 5;
      const sy = ty - 16 - su * 48;
      ctx.strokeStyle = `rgba(255, 252, 236, ${(sSin * sSin * 0.74).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 8, 6, tx, ty - 8, 66 + warmth01 * 56);
      hg.addColorStop(0, `rgba(255, 244, 186, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 8, 66 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_spiced_tea_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 220 + warmth01 * 76);
    pool.addColorStop(0, `rgba(255, 232, 162, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(217, 119, 6, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 220 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Engraved brass tray + steaming waist-tapered spiced ginger tea glass
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 24, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.moveTo(tx - 11, ty - 11);
    ctx.lineTo(tx + 11, ty - 11);
    ctx.quadraticCurveTo(tx + 7, ty, tx + 10, ty + 10);
    ctx.lineTo(tx - 10, ty + 10);
    ctx.quadraticCurveTo(tx - 7, ty, tx - 11, ty - 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.ellipse(tx, ty - 11, 10.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + (i - 1) * 7.5 + Math.sin(tSec * 2.4 + i * 1.7) * 5;
      const sy = ty - 18 - su * 48;
      ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.76).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 8, 6, tx, ty - 8, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(255, 236, 168, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 8, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_pomegranate_goblet_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 76);
    pool.addColorStop(0, `rgba(253, 186, 198, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 198, 102, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased silver hospitality tray + ruby pomegranate nectar goblet & rising mist pearls
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 26, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#BE123C";
    ctx.beginPath();
    ctx.moveTo(tx - 10, ty - 12);
    ctx.lineTo(tx + 10, ty - 12);
    ctx.lineTo(tx + 6, ty + 10);
    ctx.lineTo(tx - 6, ty + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FDA4AF";
    ctx.beginPath();
    ctx.ellipse(tx, ty - 12, 9.6, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.78 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i * 1.6) * 4.5;
      const sy = ty - 18 - su * 44;
      ctx.fillStyle = `rgba(255, 241, 242, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0 + sSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(253, 186, 198, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_mint_tea_pistachio_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 76);
    pool.addColorStop(0, `rgba(253, 224, 132, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(52, 211, 153, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass hospitality tray + honeyed pistachio baklava & steaming mint tea glass
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 28, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pistachio baklava pastry
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.roundRect(tx - 16, ty - 2, 13, 10, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#10B981";
    ctx.fillRect(tx - 13, ty - 4, 7, 3);

    // Steaming crystal mint-tea tulip glass
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.moveTo(tx + 3, ty - 14);
    ctx.lineTo(tx + 15, ty - 14);
    ctx.lineTo(tx + 12, ty + 10);
    ctx.lineTo(tx + 6, ty + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.78 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + 9 + Math.sin(tSec * 2.3 + i * 1.6) * 4.5;
      const sy = ty - 18 - su * 44;
      ctx.fillStyle = `rgba(254, 249, 231, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0 + sSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(253, 224, 132, ${(warmth01 * 0.36).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_warm_kaak_samovar_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 76);
    pool.addColorStop(0, `rgba(253, 224, 132, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(45, 212, 191, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Woven reed basket of warm sesame kaak bread rings + copper samovar tea tumbler
    ctx.save();
    ctx.fillStyle = "#C28E46";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(tx - 24, ty - 2);
    ctx.lineTo(tx + 12, ty - 2);
    ctx.lineTo(tx + 7, ty + 13);
    ctx.lineTo(tx - 19, ty + 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 3.8;
    for (const dx of [-13, -4]) {
      ctx.beginPath();
      ctx.ellipse(tx + dx, ty - 6, 7.5, 5.0, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Copper samovar tea glass beside basket
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(tx + 14, ty - 12, 12, 22, 3);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.78 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + 20 + Math.sin(tSec * 2.3 + i * 1.6) * 4.2;
      const sy = ty - 16 - su * 44;
      ctx.fillStyle = `rgba(254, 249, 231, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0 + sSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(253, 224, 132, ${(warmth01 * 0.36).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_almond_sharbat_dates_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 76);
    pool.addColorStop(0, `rgba(253, 214, 168, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(244, 143, 160, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Engraved silver platter of Medjool dates + rose-almond sharbat crystal cup
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx - 4, ty + 6, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#7C2D12";
    for (const [dx, dy] of [
      [-14, 1],
      [-4, -2],
      [4, 1],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(tx + dx, ty + dy, 5.5, 3.8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#E88795";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(tx + 12, ty - 14, 12, 20, 3);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.76 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + 18 + Math.sin(tSec * 2.2 + i * 1.6) * 4.2;
      const sy = ty - 18 - su * 42;
      ctx.fillStyle = `rgba(255, 236, 224, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0 + sSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(253, 214, 152, ${(warmth01 * 0.36).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_saffron_honey_figs_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.58) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;
    const sx = (host.x + guest.x) * 0.5;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(sx, groundY + 4, 14, sx, groundY + 4, 228 + warmth01 * 76);
    pool.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 199, 107, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 4, 228 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Floor-grounded low inlaid cedar stand + chased Samarkand brass samovar between the two brothers
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 1.9;
    ctx.fillRect(sx - 38, groundY - 72, 76, 10);
    ctx.strokeRect(sx - 38, groundY - 72, 76, 10);
    ctx.fillRect(sx - 28, groundY - 62, 8, 62);
    ctx.fillRect(sx + 20, groundY - 62, 8, 62);

    ctx.fillStyle = "#D9A441";
    ctx.beginPath();
    ctx.moveTo(sx - 11, groundY - 72);
    ctx.quadraticCurveTo(sx - 21, groundY - 96, sx - 12, groundY - 118);
    ctx.lineTo(sx + 12, groundY - 118);
    ctx.quadraticCurveTo(sx + 21, groundY - 96, sx + 11, groundY - 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chased brass tray of glazed figs & warm saffron-honey earthen cup passing from host to guest
    ctx.fillStyle = "#F5C76B";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx - 4, ty + 6, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6B21A8";
    for (const [dx, dy] of [
      [-12, 0],
      [-2, -3],
      [6, 0],
    ] as const) {
      ctx.beginPath();
      ctx.arc(tx + dx, ty + dy, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#C26D3D";
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(tx + 11, ty - 12, 11, 16, 3);
    ctx.fill();
    ctx.stroke();

    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 68 + warmth01 * 56);
      hg.addColorStop(0, `rgba(254, 240, 138, ${(warmth01 * 0.36).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 68 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_fig_walnut_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 215 + warmth01 * 76);
    pool.addColorStop(0, `rgba(255, 240, 196, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 190, 92, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 215 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered brass hospitality platter with ripe figs & walnuts
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 8, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const figSpecs = [
      { dx: -11, dy: 1, r: 5.8, col: "#6B21A8" },
      { dx: 0, dy: -4, r: 6.4, col: "#581C87" },
      { dx: 11, dy: 1, r: 5.8, col: "#6B21A8" },
      { dx: -5, dy: 3, r: 4.2, col: "#B45309" },
      { dx: 6, dy: 3, r: 4.2, col: "#B45309" },
    ];
    for (const fg of figSpecs) {
      ctx.fillStyle = fg.col;
      ctx.beginPath();
      ctx.arc(tx + fg.dx, ty + fg.dy, fg.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + (i - 1) * 9 + Math.sin(tSec * 2.4 + i * 1.7) * 5;
      const sy = ty - 14 - su * 44;
      ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.72).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 6);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 64 + warmth01 * 56);
      hg.addColorStop(0, `rgba(255, 244, 188, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 64 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "carve_sanctuary_sandstone_rosette" && instances.length >= 1) {
    const artisan = instances[0];
    const carve01 = smoothstep(clamp01((p - 0.25) / 0.60));
    const slabX = cx + 76;
    const slabY = groundY - 122;

    const drawArtisan = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: artisan.sk,
        rig: artisan.rig,
        groundY,
        scale: artisan.effScale,
        facing: artisan.facing,
        foreshortenX: artisan.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: artisan.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawArtisan(true, rCtx || ctx), 0.24);
    drawArtisan(false, ctx);

    ctx.save();
    // Carved sandstone pedestal slab + illuminated 8-point rosette
    ctx.fillStyle = "#A6865A";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(slabX - 38, slabY - 46, 76, 92, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#7C6240";
    ctx.fillRect(slabX - 18, slabY + 46, 36, Math.max(12, groundY - (slabY + 46)));

    ctx.strokeStyle = `rgba(255, 244, 186, ${(0.40 + 0.56 * carve01).toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const rOut = 26;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + carve01 * 0.25;
      const r = i % 2 === 0 ? rOut : rOut * 0.54;
      const px = slabX + Math.cos(a) * r;
      const py = slabY + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const mu = (((tSec * 0.85 + i * 0.166) % 1) + 1) % 1;
      const mSin = Math.sin(mu * Math.PI);
      const mx = slabX - 16 + Math.sin(tSec * 2.2 + i * 1.7) * 20;
      const my = slabY + mu * 68;
      ctx.fillStyle = `rgba(255, 242, 184, ${(mSin * mSin * (0.30 + 0.58 * carve01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.2 + mSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "kindle_glazed_ceramic_qandil" && instances.length >= 1) {
    const keeper = instances[0];
    const ignite01 = smoothstep(clamp01((p - 0.30) / 0.50));
    const pulse = 0.86 + 0.14 * Math.sin(tSec * 3.4);
    const lx = cx + 72;
    const ly = groundY - 148;

    const drawKeeper = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: keeper.sk,
        rig: keeper.rig,
        groundY,
        scale: keeper.effScale,
        facing: keeper.facing,
        foreshortenX: keeper.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: keeper.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawKeeper(true, rCtx || ctx), 0.24);
    drawKeeper(false, ctx);

    ctx.save();
    if (ignite01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const glow = ctx.createRadialGradient(lx, ly - 18, 6, lx, ly - 18, 86 + ignite01 * 72);
      glow.addColorStop(0, `rgba(255, 246, 188, ${(0.56 * ignite01 * pulse).toFixed(3)})`);
      glow.addColorStop(0.5, `rgba(245, 184, 72, ${(0.24 * ignite01).toFixed(3)})`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly - 18, 86 + ignite01 * 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    // Brass stand + cobalt glazed ceramic qandil vessel
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 24);
    ctx.lineTo(lx, groundY);
    ctx.moveTo(lx - 26, groundY - 2);
    ctx.lineTo(lx + 26, groundY - 2);
    ctx.stroke();

    ctx.fillStyle = "#1D4ED8";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(lx, ly + 4, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#FCD34D";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx - 22, ly + 4);
    ctx.lineTo(lx + 22, ly + 4);
    ctx.stroke();

    if (ignite01 > 0.04) {
      const fh = (18 + 16 * ignite01) * pulse;
      ctx.fillStyle = "#FFF9D6";
      ctx.beginPath();
      ctx.moveTo(lx, ly - 18 - fh);
      ctx.quadraticCurveTo(lx + 10 * ignite01, ly - 22, lx, ly - 16);
      ctx.quadraticCurveTo(lx - 10 * ignite01, ly - 22, lx, ly - 18 - fh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "water_courtyard_citrus_sapling" && instances.length >= 1) {
    const gardener = instances[0];
    const pour01 = smoothstep(clamp01((p - 0.30) / 0.44));
    const sapX = cx + 84;
    const sway = Math.sin(tSec * 2.1) * 4;

    const drawGardener = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: gardener.sk,
        rig: gardener.rig,
        groundY,
        scale: gardener.effScale,
        facing: gardener.facing,
        foreshortenX: gardener.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: gardener.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawGardener(true, rCtx || ctx), 0.24);
    drawGardener(false, ctx);

    ctx.save();
    // Brass watering vessel in right hand + crystalline water arc
    const canX = gardener.sk.rHand.x + 12;
    const canY = gardener.sk.rHand.y + 4;
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(canX - 15, canY - 12, 30, 24, 5);
    ctx.fill();
    ctx.stroke();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.84 * pour01).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(canX + 16, canY - 4);
      ctx.quadraticCurveTo((canX + sapX) * 0.5 + 14, canY + 20, sapX, groundY - 24);
      ctx.stroke();
    }

    // Terracotta planter + flowering citrus sapling
    ctx.fillStyle = "#9A3412";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sapX - 24, groundY - 34);
    ctx.lineTo(sapX + 24, groundY - 34);
    ctx.lineTo(sapX + 17, groundY);
    ctx.lineTo(sapX - 17, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#22C55E";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(sapX, groundY - 34);
    ctx.quadraticCurveTo(sapX + sway * 0.5, groundY - 72, sapX + sway, groundY - 104);
    ctx.stroke();

    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.arc(sapX + sway, groundY - 108, 24 + pour01 * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FB923C";
    ctx.beginPath();
    ctx.arc(sapX + sway - 9, groundY - 104, 5.2, 0, Math.PI * 2);
    ctx.arc(sapX + sway + 10, groundY - 113, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.arc(sapX + sway + 2, groundY - 98, 3.4 * (0.5 + 0.5 * pour01), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (choreography === "share_cardamom_qahwa_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 78);
    pool.addColorStop(0, `rgba(255, 236, 174, ${(0.30 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(217, 119, 6, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 78, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Engraved brass dallah tray + warm porcelain finjan cup & cardamom steam
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 25, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.ellipse(tx - 9, ty - 2, 8.5, 11, 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.moveTo(tx + 4, ty - 5);
    ctx.lineTo(tx + 16, ty - 5);
    ctx.lineTo(tx + 14, ty + 9);
    ctx.lineTo(tx + 6, ty + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + 10 + (i - 1) * 6.5 + Math.sin(tSec * 2.3 + i * 1.6) * 4.5;
      const sy = ty - 14 - su * 46;
      ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 6, 6, tx, ty - 6, 70 + warmth01 * 56);
      hg.addColorStop(0, `rgba(255, 238, 174, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 70 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_warm_barley_broth_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.58) / 0.32));
    const bx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const by = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 4, 14, bx, groundY + 4, 226 + warmth01 * 80);
    pool.addColorStop(0, `rgba(255, 236, 174, ${(0.32 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(217, 119, 6, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 4, 226 + warmth01 * 80, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered copper barley broth bowl & rising deterministic steam wisps
    ctx.save();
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
      const su = (((tSec * 0.70 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = bx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i * 1.5) * 4.5;
      const sy = by - 10 - su * 48;
      ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.80).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(bx, by - 4, 6, bx, by - 4, 72 + warmth01 * 58);
      hg.addColorStop(0, `rgba(255, 238, 174, ${(warmth01 * 0.36).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(bx, by - 4, 72 + warmth01 * 58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_mint_tea_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const warmth01 = smoothstep(clamp01((p - 0.60) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 76);
    pool.addColorStop(0, `rgba(255, 240, 178, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(16, 185, 129, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Engraved Moroccan brass tea tray + silver teapot + mint tea glass + rising aroma steam
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 26, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.ellipse(tx - 9, ty - 1, 9, 10, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#A7F3D0";
    ctx.beginPath();
    ctx.rect(tx + 5, ty - 5, 11, 14);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + 10 + (i - 1) * 6 + Math.sin(tSec * 2.2 + i * 1.5) * 4.5;
      const sy = ty - 14 - su * 44;
      ctx.strokeStyle = `rgba(210, 252, 232, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_chamomile_ewer_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.58) / 0.30));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 224 + warmth01 * 76);
    pool.addColorStop(0, `rgba(255, 240, 178, ${(0.30 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 199, 107, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 224 + warmth01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered copper hospitality tray + copper chamomile ewer + golden tea cup + rising steam
    ctx.save();
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 11, 27, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#C2410C";
    ctx.beginPath();
    ctx.ellipse(tx - 9, ty - 2, 9, 11, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.rect(tx + 6, ty - 5, 11, 14);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.68 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = tx + 11 + (i - 1) * 6 + Math.sin(tSec * 2.1 + i * 1.6) * 4.5;
      const sy = ty - 14 - su * 44;
      ctx.strokeStyle = `rgba(255, 248, 214, ${(sSin * sSin * 0.80).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_spearmint_tea_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 224 + warmth01 * 82);
    pool.addColorStop(0, `rgba(167, 243, 208, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 199, 107, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 224 + warmth01 * 82, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass tray & glowing amber-mint glass + rising fragrant steam curls
    ctx.save();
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
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 7 + Math.sin(tSec * 2.3 + i * 1.4) * 4.5;
      const sy = gy - 14 - su * 48;
      ctx.strokeStyle = `rgba(236, 253, 245, ${(sSin * sSin * 0.80).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(gx, gy - 4, 6, gx, gy - 4, 72 + warmth01 * 56);
      hg.addColorStop(0, `rgba(254, 240, 138, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(gx, gy - 4, 72 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_cardamom_elixir_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 224 + warmth01 * 82);
    pool.addColorStop(0, `rgba(253, 224, 138, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 224 + warmth01 * 82, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass tray + saffron-cardamom carafe & glowing cup + rising aromatic steam
    ctx.save();
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 23, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.roundRect(gx - 8, gy - 11, 16, 21, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(gx, gy - 7, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.70 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 7 + Math.sin(tSec * 2.2 + i * 1.4) * 4.5;
      const sy = gy - 14 - su * 48;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.82).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(gx, gy - 4, 6, gx, gy - 4, 72 + warmth01 * 56);
      hg.addColorStop(0, `rgba(254, 240, 138, ${(warmth01 * 0.36).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(gx, gy - 4, 72 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_pistachio_qatayef_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 226 + warmth01 * 84);
    pool.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(52, 211, 153, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 226 + warmth01 * 84, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass tray of golden pistachio qatayef + rising honey-blossom steam
    ctx.save();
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
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Pass 44: 2-actor Cordoba honey-sesame halwa & clove-orange tea hospitality with drawPair floor reflections
  if (choreography === "share_honey_halwa_clove_tea_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 236 + warmth01 * 90);
    pool.addColorStop(0, `rgba(254, 243, 199, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(234, 88, 12, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 236 + warmth01 * 90, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.26);
    drawPair(false, ctx);

    // Chased brass tray of diamond-cut honey-sesame halwa & amber clove-orange tea glass
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 27, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const mx of [-11, 0, 11]) {
      ctx.fillStyle = "#F5C451";
      ctx.beginPath();
      ctx.moveTo(gx + mx, gy + 3);
      ctx.lineTo(gx + mx + 6.5, gy + 8);
      ctx.lineTo(gx + mx, gy + 12);
      ctx.lineTo(gx + mx - 6.5, gy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#EA580C";
    ctx.beginPath();
    ctx.roundRect(gx + 16, gy - 3, 9, 13, 3);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i) * 4;
      const sy = gy - 6 - su * 44;
      ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Pass 44: Carve Cordoba alabaster horseshoe arch relief on cedar easel
  if (choreography === "carve_cordoba_alabaster_sanctuary" && instances.length >= 1) {
    const actor = instances[0];
    const carve01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const easelX = cx + 62;
    const panelY = groundY - 126;

    const drawSingle = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        foreshortenX: actor.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: actor.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawSingle(true, rCtx || ctx), 0.24);
    drawSingle(false, ctx);

    ctx.save();
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(easelX - 24, groundY);
    ctx.lineTo(easelX - 5, groundY - 178);
    ctx.moveTo(easelX + 24, groundY);
    ctx.lineTo(easelX + 5, groundY - 178);
    ctx.stroke();

    const glow = ctx.createRadialGradient(easelX, panelY, 8, easelX, panelY, 44 + carve01 * 34);
    glow.addColorStop(0, `rgba(254, 243, 199, ${(0.32 + carve01 * 0.28).toFixed(3)})`);
    glow.addColorStop(1, "rgba(254, 243, 199, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(easelX, panelY, 44 + carve01 * 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#EFE5D1";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.fillRect(easelX - 26, panelY - 34, 52, 68);
    ctx.strokeRect(easelX - 26, panelY - 34, 52, 68);

    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(easelX, panelY - 4, 16, Math.PI * 0.82, Math.PI * 2.18);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Pass 44: Adjust Baghdad water-astrolabe meridian ring on limestone plinth
  if (choreography === "adjust_baghdad_astrolabe_courtyard" && instances.length >= 1) {
    const actor = instances[0];
    const align01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const plinthX = cx + 62;
    const ringCy = groundY - 126;
    const spin = align01 * 1.15 + Math.sin(tSec * 1.4) * 0.10;

    const drawSingle = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        foreshortenX: actor.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: actor.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawSingle(true, rCtx || ctx), 0.24);
    drawSingle(false, ctx);

    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.fillRect(plinthX - 18, groundY - 96, 36, 96);
    ctx.strokeRect(plinthX - 18, groundY - 96, 36, 96);

    const glow = ctx.createRadialGradient(plinthX, ringCy, 6, plinthX, ringCy, 44 + align01 * 34);
    glow.addColorStop(0, `rgba(147, 197, 253, ${(0.32 + align01 * 0.28).toFixed(3)})`);
    glow.addColorStop(1, "rgba(147, 197, 253, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(plinthX, ringCy, 44 + align01 * 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(plinthX, ringCy, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(plinthX, ringCy);
    ctx.rotate(spin);
    ctx.strokeStyle = "#93C5FD";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // Pass 44: Raise glowing alabaster mihrab lantern via arched brass hoist
  if (choreography === "raise_alabaster_mihrab_lantern" && instances.length >= 1) {
    const actor = instances[0];
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const standX = cx + 68;
    const lampX = standX - 14;
    const lampY = lerp(groundY - 120, groundY - 176, hoist01);

    const drawSingle = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        foreshortenX: actor.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: actor.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawSingle(true, rCtx || ctx), 0.24);
    drawSingle(false, ctx);

    ctx.save();
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(standX, groundY);
    ctx.lineTo(standX, groundY - 220);
    ctx.quadraticCurveTo(standX, groundY - 234, lampX, groundY - 226);
    ctx.stroke();

    ctx.strokeStyle = "rgba(254, 243, 199, 0.80)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(lampX, groundY - 226);
    ctx.lineTo(lampX, lampY - 16);
    ctx.moveTo(lampX, groundY - 226);
    ctx.lineTo(actor.sk.rHand.x, actor.sk.rHand.y);
    ctx.stroke();

    const aura = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, 48 + hoist01 * 42);
    aura.addColorStop(0, `rgba(254, 243, 199, ${(0.46 + hoist01 * 0.26).toFixed(3)})`);
    aura.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 48 + hoist01 * 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FEF3C7";
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(lampX, lampY, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Pass 48: 2-actor Fez warm almond-honey sfouf & mint-saffron tea hospitality with drawPair floor reflections
  if (choreography === "share_fez_almond_sfouf_mint_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 238 + warmth01 * 92);
    pool.addColorStop(0, `rgba(253, 230, 138, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(52, 211, 153, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 238 + warmth01 * 92, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.26);
    drawPair(false, ctx);

    // Hammered brass platter of golden almond-honey sfouf & emerald Moroccan mint tea glass
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 27, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const mx of [-11, 0, 11]) {
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.roundRect(gx + mx - 5.5, gy + 3, 11, 9, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.roundRect(gx + 16, gy - 3, 9, 13, 3);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i) * 4;
      const sy = gy - 6 - su * 44;
      ctx.strokeStyle = `rgba(167, 243, 208, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Pass 48: Engrave Fez cedar 8-fold octagram relief on floor-grounded joinery easel
  if (choreography === "engrave_fez_cedar_octagram_atelier" && instances.length >= 1) {
    const actor = instances[0];
    const carve01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const easelX = cx + 62;
    const panelY = groundY - 126;

    const drawSingle = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        foreshortenX: actor.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: actor.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawSingle(true, rCtx || ctx), 0.24);
    drawSingle(false, ctx);

    ctx.save();
    ctx.strokeStyle = "#633D22";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(easelX - 24, groundY);
    ctx.lineTo(easelX - 5, groundY - 178);
    ctx.moveTo(easelX + 24, groundY);
    ctx.lineTo(easelX + 5, groundY - 178);
    ctx.stroke();

    const glow = ctx.createRadialGradient(easelX, panelY, 8, easelX, panelY, 44 + carve01 * 34);
    glow.addColorStop(0, `rgba(110, 231, 183, ${(0.32 + carve01 * 0.28).toFixed(3)})`);
    glow.addColorStop(1, "rgba(110, 231, 183, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(easelX, panelY, 44 + carve01 * 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#134E4A";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.fillRect(easelX - 26, panelY - 34, 52, 68);
    ctx.strokeRect(easelX - 26, panelY - 34, 52, 68);

    const starR = 11 + 8 * carve01;
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rr = i % 2 === 0 ? starR : starR * 0.56;
      const px = easelX + Math.cos(a) * rr;
      const py = panelY + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Pass 48: Sight Qayrawan meridian brass sphere on limestone plinth
  if (choreography === "sight_qayrawan_meridian_courtyard" && instances.length >= 1) {
    const actor = instances[0];
    const align01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const plinthX = cx + 62;
    const ringCy = groundY - 126;
    const spin = align01 * 1.15 + Math.sin(tSec * 1.4) * 0.10;

    const drawSingle = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        foreshortenX: actor.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: actor.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawSingle(true, rCtx || ctx), 0.24);
    drawSingle(false, ctx);

    ctx.save();
    ctx.fillStyle = "#D6C7B2";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.fillRect(plinthX - 18, groundY - 96, 36, 96);
    ctx.strokeRect(plinthX - 18, groundY - 96, 36, 96);

    const glow = ctx.createRadialGradient(plinthX, ringCy, 6, plinthX, ringCy, 44 + align01 * 34);
    glow.addColorStop(0, `rgba(94, 234, 212, ${(0.32 + align01 * 0.28).toFixed(3)})`);
    glow.addColorStop(1, "rgba(94, 234, 212, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(plinthX, ringCy, 44 + align01 * 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(plinthX, ringCy, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(plinthX, ringCy);
    ctx.rotate(spin);
    ctx.strokeStyle = "#5EEAD4";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // Pass 48: Hoist faceted emerald-gold Fez qandil via arched brass crane
  if (choreography === "hoist_fez_emerald_qandil_arch" && instances.length >= 1) {
    const actor = instances[0];
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const standX = cx + 68;
    const lampX = standX - 14;
    const lampY = lerp(groundY - 120, groundY - 178, hoist01);

    const drawSingle = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        foreshortenX: actor.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: actor.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawSingle(true, rCtx || ctx), 0.24);
    drawSingle(false, ctx);

    ctx.save();
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(standX, groundY);
    ctx.lineTo(standX, groundY - 222);
    ctx.quadraticCurveTo(standX, groundY - 236, lampX, groundY - 228);
    ctx.stroke();

    ctx.strokeStyle = "rgba(254, 243, 199, 0.80)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(lampX, groundY - 228);
    ctx.lineTo(lampX, lampY - 16);
    ctx.moveTo(lampX, groundY - 228);
    ctx.lineTo(actor.sk.rHand.x, actor.sk.rHand.y);
    ctx.stroke();

    const aura = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, 48 + hoist01 * 42);
    aura.addColorStop(0, `rgba(110, 231, 183, ${(0.46 + hoist01 * 0.26).toFixed(3)})`);
    aura.addColorStop(1, "rgba(52, 211, 153, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 48 + hoist01 * 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#34D399";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY - 18);
    ctx.lineTo(lampX + 13, lampY - 4);
    ctx.lineTo(lampX + 10, lampY + 15);
    ctx.lineTo(lampX - 10, lampY + 15);
    ctx.lineTo(lampX - 13, lampY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (choreography === "share_fig_maamoul_pomegranate_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 232 + warmth01 * 88);
    pool.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(244, 63, 94, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 232 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass tray of domed fig-walnut maamoul & ruby pomegranate chalice
    ctx.save();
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
      ctx.arc(gx + mx, gy + 9, 6.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Ruby pomegranate blossom cup beside maamoul
    ctx.fillStyle = "#E11D48";
    ctx.beginPath();
    ctx.roundRect(gx + 15, gy - 2, 9, 12, 3);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i) * 4;
      const sy = gy - 6 - su * 44;
      ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_honey_halwa_dallah_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 236 + warmth01 * 88);
    pool.addColorStop(0, `rgba(253, 224, 132, ${(0.30 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 236 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Engraved brass platter of diamond honey-sesame halwa & curved cardamom-rose dallah
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 27, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const mx of [-10, 0, 10]) {
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(gx + mx, gy + 1);
      ctx.lineTo(gx + mx + 6, gy + 6);
      ctx.lineTo(gx + mx, gy + 10);
      ctx.lineTo(gx + mx - 6, gy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Small brass cardamom-rose dallah beside halwa
    ctx.fillStyle = "#F5C76B";
    ctx.beginPath();
    ctx.ellipse(gx + 16, gy + 2, 5.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i) * 4;
      const sy = gy - 6 - su * 44;
      ctx.strokeStyle = `rgba(255, 250, 224, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_saffron_dates_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 228 + warmth01 * 84);
    pool.addColorStop(0, `rgba(253, 224, 71, ${(0.28 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 228 + warmth01 * 84, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass saffron-honey Medjool dates platter with warm rising wisps
    ctx.save();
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
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_pistachio_halwa_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 232 + warmth01 * 86);
    pool.addColorStop(0, `rgba(110, 231, 183, ${(0.24 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.18)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 232 + warmth01 * 86, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass platter with pistachio-dusted sesame halwa & warm rising wisps
    ctx.save();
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

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_almond_briouat_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 232 + warmth01 * 86);
    pool.addColorStop(0, `rgba(45, 212, 191, ${(0.24 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.18)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 232 + warmth01 * 86, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Glazed Fez turquoise platter with golden triangular honey-almond briouat pastries & rising warmth
    ctx.save();
    ctx.fillStyle = "#0F766E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 24, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9, 0, 9]) {
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(gx + dxOff - 5, gy + 10);
      ctx.lineTo(gx + dxOff, gy + 2);
      ctx.lineTo(gx + dxOff + 5, gy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_damascus_maamoul_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 232 + warmth01 * 86);
    pool.addColorStop(0, `rgba(253, 224, 132, ${(0.24 + warmth01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(45, 212, 191, 0.20)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 232 + warmth01 * 86, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 24, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9, 0, 9]) {
      ctx.fillStyle = "#EAB308";
      ctx.beginPath();
      ctx.arc(gx + dxOff, gy + 9.5, 5.4, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#34D399";
      ctx.beginPath();
      ctx.arc(gx + dxOff, gy + 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_pistachio_baklava_cardamom_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.38) / 0.28));
    const warmth01 = smoothstep(clamp01((p - 0.54) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 236 + warmth01 * 88);
    pool.addColorStop(0, `rgba(245, 199, 107, ${(0.28 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(16, 185, 129, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 236 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass Damascus platter with diamond honey-pistachio baklava & cardamom-rose aroma
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9.5, 0, 9.5]) {
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(gx + dxOff, gy + 3);
      ctx.lineTo(gx + dxOff + 5.5, gy + 8);
      ctx.lineTo(gx + dxOff, gy + 12);
      ctx.lineTo(gx + dxOff - 5.5, gy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(gx + dxOff, gy + 7, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_medina_ajwa_saffron_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.38) / 0.28));
    const warmth01 = smoothstep(clamp01((p - 0.54) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 240 + warmth01 * 88);
    pool.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(20, 184, 166, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 240 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased Medina brass platter with glossy Ajwa dates & warm Baghdad saffron steam
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9.5, 0, 9.5]) {
      ctx.fillStyle = "#4A2214";
      ctx.beginPath();
      ctx.ellipse(gx + dxOff, gy + 8, 5.2, 3.6, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(gx + dxOff - 1.2, gy + 7, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_damascus_maamoul_sherbet_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.38) / 0.28));
    const warmth01 = smoothstep(clamp01((p - 0.54) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 240 + warmth01 * 90);
    pool.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(45, 212, 191, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 240 + warmth01 * 90, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Mother-of-pearl & brass Damascus platter with dusted fig-walnut maamoul & saffron sherbet aura
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9.5, 0, 9.5]) {
      ctx.fillStyle = "#CA8A04";
      ctx.beginPath();
      ctx.ellipse(gx + dxOff, gy + 7, 5.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEFCE8";
      ctx.beginPath();
      ctx.arc(gx + dxOff, gy + 5.5, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_maqrud_quince_tea_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 232 + warmth01 * 86);
    pool.addColorStop(0, `rgba(245, 199, 107, ${(0.26 + warmth01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(45, 212, 191, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 232 + warmth01 * 86, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased Andalusi brass platter with honey-glazed walnut-date maqrud & saffron quince tea cup
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 25, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9, 0, 9]) {
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.moveTo(gx + dxOff, gy + 3);
      ctx.lineTo(gx + dxOff + 5.5, gy + 8);
      ctx.lineTo(gx + dxOff, gy + 12);
      ctx.lineTo(gx + dxOff - 5.5, gy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_maqrud_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 232 + warmth01 * 86);
    pool.addColorStop(0, `rgba(96, 165, 250, ${(0.22 + warmth01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.20)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 232 + warmth01 * 86, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass platter with honey-glazed diamond maqrud pastries topped with pistachio dust
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 24, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dxOff of [-9, 0, 9]) {
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(gx + dxOff, gy + 1);
      ctx.lineTo(gx + dxOff + 5.5, gy + 6);
      ctx.lineTo(gx + dxOff, gy + 10.5);
      ctx.lineTo(gx + dxOff - 5.5, gy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#34D399";
      ctx.beginPath();
      ctx.arc(gx + dxOff, gy + 5.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.3 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_samarkand_apricot_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 236 + warmth01 * 88);
    pool.addColorStop(0, `rgba(45, 212, 191, ${(0.24 + warmth01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.22)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 236 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered Samarkand copper tray with dried apricots, pistachios & green tea steam
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 25, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = i === 0 ? "#F59E0B" : "#10B981";
      ctx.beginPath();
      ctx.arc(gx + i * 9, gy + 5.5, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.2 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(153, 246, 228, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_damascus_pistachio_sofra_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 236 + warmth01 * 88);
    pool.addColorStop(0, `rgba(16, 185, 129, ${(0.24 + warmth01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.22)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 236 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered Damascus brass tray of pistachio baklava & cardamom tea steam
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 25, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.roundRect(gx + i * 9 - 4, gy + 3, 8, 6.5, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(gx + i * 9, gy + 3, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.70 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(167, 243, 208, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_nizwa_halwa_kahwa_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 240 + warmth01 * 88);
    pool.addColorStop(0, `rgba(245, 158, 11, ${(0.24 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(234, 88, 12, 0.22)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 240 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered copper Nizwa tray with glazed Omani saffron halwa bowl, palm dates & cardamom kahwa steam
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.ellipse(gx, gy + 4, 12, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.ellipse(gx, gy + 2.5, 8, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const dx of [-14, 14]) {
      ctx.fillStyle = "#78350F";
      ctx.beginPath();
      ctx.ellipse(gx + dx, gy + 6, 3.6, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_tlemcen_almond_honey_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 240 + warmth01 * 88);
    pool.addColorStop(0, `rgba(251, 191, 36, ${(0.24 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(217, 119, 6, 0.22)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 240 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered brass Tlemcen tray with honey-almond makrout & warm mint-tea steam
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      const mx = gx + i * 9;
      const my = gy + 4;
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(mx, my - 4.5);
      ctx.lineTo(mx + 5.5, my);
      ctx.lineTo(mx, my + 4.2);
      ctx.lineTo(mx - 5.5, my);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.arc(gx, gy + 3, 2.8, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_alquds_kaak_olive_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 238 + warmth01 * 88);
    pool.addColorStop(0, `rgba(132, 204, 22, ${(0.22 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.24)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 238 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered brass Al-Quds tray with golden sesame ka'ak rings, olive-oil za'atar bowl & warm sage steam
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(gx + i * 9, gy + 4, 5.5, 3.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#65A30D";
    ctx.beginPath();
    ctx.arc(gx, gy + 4, 3.0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_sanaa_sidr_honey_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 240 + warmth01 * 90);
    pool.addColorStop(0, `rgba(245, 158, 11, ${(0.24 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(254, 240, 138, 0.22)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 240 + warmth01 * 90, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered Sana'a brass tray with golden Sidr honeycomb jar, Yemen dates & rising spiced qishr aroma
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.roundRect(gx - 13, gy - 2, 12, 12, 3);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#92400E";
      ctx.beginPath();
      ctx.ellipse(gx + 5 + i * 5, gy + 5 - (i === 1 ? 3 : 0), 3.6, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (choreography === "share_edirne_almond_halva_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 238 + warmth01 * 88);
    pool.addColorStop(0, `rgba(20, 184, 166, ${(0.22 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(245, 199, 107, 0.24)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 238 + warmth01 * 88, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased brass Edirne tray with almond-pistachio halva domes & warm rosewater steam
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.arc(gx + i * 9, gy + 6, 5.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(gx + i * 9, gy + 1, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 243, 199, ${(sSin * 0.72).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }


  if (choreography === "share_muscat_kahwa_khalas_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 240 + warmth01 * 92);
    pool.addColorStop(0, `rgba(217, 119, 6, ${(0.24 + warmth01 * 0.16).toFixed(3)})`);
    pool.addColorStop(0.52, "rgba(253, 224, 132, 0.22)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 240 + warmth01 * 92, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered Omani Muscat brass tray with curved kahwa dallah, finjan cup & golden Khalas dates
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(gx, gy + 12, 26, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#B87333";
    ctx.beginPath();
    ctx.ellipse(gx - 10, gy + 2, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.ellipse(gx + 5 + i * 5, gy + 5 - (i === 1 ? 3 : 0), 3.6, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 8 + Math.sin(tSec * 2.1 + i) * 4;
      const sy = gy - 4 - su * 44;
      ctx.strokeStyle = `rgba(254, 240, 138, ${(sSin * sSin * 0.78).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_hibiscus_carafe_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const warmth01 = smoothstep(clamp01((p - 0.56) / 0.34));
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y + 2, guest.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 224 + warmth01 * 82);
    pool.addColorStop(0, `rgba(253, 164, 175, ${(0.28 + warmth01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 199, 107, 0.16)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 224 + warmth01 * 82, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Chased copper tray & ruby hibiscus hospitality glass + warm steam curls
    ctx.save();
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
      const su = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = gx + (i - 1) * 7 + Math.sin(tSec * 2.3 + i * 1.4) * 4.5;
      const sy = gy - 14 - su * 48;
      ctx.strokeStyle = `rgba(255, 228, 230, ${(sSin * sSin * 0.80).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }
    if (warmth01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(gx, gy - 4, 6, gx, gy - 4, 72 + warmth01 * 56);
      hg.addColorStop(0, `rgba(253, 164, 175, ${(warmth01 * 0.34).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(gx, gy - 4, 72 + warmth01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "offer_iftar_dates_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const barakah01 = smoothstep(clamp01((p - 0.60) / 0.32));
    const tx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const ty = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 12;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(tx, groundY + 4, 14, tx, groundY + 4, 215 + barakah01 * 72);
    pool.addColorStop(0, `rgba(255, 244, 200, ${(0.30 + barakah01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 4, 215 + barakah01 * 72, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered brass hospitality tray with pyramid of Medjool dates & saffron barakah glow
    ctx.save();
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#7C3F21";
    for (const [dx, dy] of [
      [-10, -2],
      [-3, -3],
      [4, -3],
      [10, -2],
      [-4, -8],
      [4, -8],
      [0, -13],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(tx + dx, ty + dy, 4.4, 2.9, 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    if (barakah01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(tx, ty - 10, 4, tx, ty - 10, 72 + barakah01 * 58);
      hg.addColorStop(0, `rgba(255, 250, 218, ${(0.52 * barakah01).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.22 * barakah01).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(tx, ty - 10, 72 + barakah01 * 58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_barley_bowl_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const barakah01 = smoothstep(clamp01((p - 0.58) / 0.34));
    const bx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const by = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 4, 14, bx, groundY + 4, 220 + barakah01 * 76);
    pool.addColorStop(0, `rgba(255, 244, 200, ${(0.30 + barakah01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 4, 220 + barakah01 * 76, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Glazed turquoise & gold ceramic charity bowl with rising C∞ warm steam wisps
    ctx.save();
    ctx.fillStyle = "#1E7B73";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx - 24, by - 4);
    ctx.quadraticCurveTo(bx - 18, by + 16, bx, by + 16);
    ctx.quadraticCurveTo(bx + 18, by + 16, bx + 24, by - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#F5C76B";
    ctx.beginPath();
    ctx.ellipse(bx, by - 4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.75 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = bx + (i - 1) * 10 + Math.sin(tSec * 2.4 + i * 1.8) * 5;
      const sy = by - 12 - su * 48;
      ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.74).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 7);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }

    if (barakah01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(bx, by - 10, 4, bx, by - 10, 74 + barakah01 * 58);
      hg.addColorStop(0, `rgba(255, 250, 218, ${(0.52 * barakah01).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.22 * barakah01).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(bx, by - 10, 74 + barakah01 * 58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_warm_charity_bread" && instances.length >= 2) {
    const giver = instances[0];
    const receiver = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const barakah01 = smoothstep(clamp01((p - 0.58) / 0.34));
    const bx = lerp(giver.sk.rHand.x + 12, receiver.sk.rHand.x - 10, handoff01);
    const by = lerp(giver.sk.rHand.y + 2, receiver.sk.rHand.y + 2, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 4, 14, bx, groundY + 4, 210 + barakah01 * 68);
    pool.addColorStop(0, `rgba(255, 244, 200, ${(0.30 + barakah01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 4, 210 + barakah01 * 68, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Woven sadaqah basket with warm barley loaves & rising golden wisps
    ctx.save();
    ctx.fillStyle = "#C68E45";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(bx - 24, by + 6);
    ctx.lineTo(bx - 18, by - 8);
    ctx.lineTo(bx + 18, by - 8);
    ctx.lineTo(bx + 24, by + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#E5AE5E";
    for (const [dx, dy] of [
      [-8, -10],
      [8, -10],
      [0, -16],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(bx + dx, by + dy, 9.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (barakah01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(bx, by - 12, 4, bx, by - 12, 68 + barakah01 * 56);
      hg.addColorStop(0, `rgba(255, 250, 218, ${(0.50 * barakah01).toFixed(3)})`);
      hg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.20 * barakah01).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(bx, by - 12, 68 + barakah01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "pour_silver_rosewater_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const pour01 = Math.sin(clamp01((p - 0.24) / 0.56) * Math.PI);
    const bx = (host.x + guest.x) * 0.5;
    const by = groundY - 8;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 4, 14, bx, groundY + 4, 210 + pour01 * 56);
    pool.addColorStop(0, `rgba(216, 248, 255, ${(0.26 + pour01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 199, 107, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 4, 210 + pour01 * 56, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Silver ewer in host hand + carved hospitality basin between brothers + shimmering rosewater ribbon
    const ex = host.sk.rHand.x + 8;
    const ey = host.sk.rHand.y - 4;
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(bx, by, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(0.18 + pour01 * 0.56);
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.ellipse(0, 6, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-4, -20, 8, 12, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(210, 248, 255, ${(pour01 * 0.88).toFixed(3)})`;
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex + 14, ey - 8);
      ctx.quadraticCurveTo(bx - 4, (ey + by) * 0.48, bx, by - 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "lower_mosque_brass_chandelier" && instances.length >= 1) {
    const keeper = instances[0];
    const lower01 = smoothstep(clamp01((p - 0.16) / 0.56));
    const sway = Math.sin(tSec * 1.45) * 6;
    const chX = keeper.x + 76 + sway;
    const chY = groundY - 310 + lower01 * 76;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(chX, groundY + 4, 16, chX, groundY + 4, 215 + lower01 * 75);
    pool.addColorStop(0, `rgba(255, 232, 146, ${(0.28 + lower01 * 0.24).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 186, 74, 0.12)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(chX, groundY + 4, 215 + lower01 * 75, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawKeeper = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: keeper.sk,
        rig: keeper.rig,
        groundY,
        scale: keeper.effScale,
        facing: keeper.facing,
        foreshortenX: keeper.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: keeper.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawKeeper(true, rCtx || ctx), 0.25);
    drawKeeper(false, ctx);

    ctx.save();
    ctx.strokeStyle = "#E5B454";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(keeper.sk.rHand.x, groundY - 460);
    ctx.lineTo(keeper.sk.rHand.x, keeper.sk.rHand.y);
    ctx.moveTo(chX - sway, groundY - 460);
    ctx.quadraticCurveTo(chX - sway * 0.4, (groundY - 460 + chY) * 0.5, chX, chY - 22);
    ctx.stroke();

    ctx.fillStyle = "#D49B35";
    ctx.strokeStyle = "#FFF4CC";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(chX, chY - 12, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(chX, chY + 8, 42, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      const flick = 0.84 + 0.16 * Math.sin(tSec * 4.2 + i * 1.4);
      ctx.fillStyle = `rgba(255, 248, 206, ${(0.92 * flick).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(chX + i * 17, chY + 2, 4, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_warm_honey_milk_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.36) / 0.30));
    const barakah01 = smoothstep(clamp01((p - 0.54) / 0.36));
    const gx = lerp(host.sk.rHand.x + 10, guest.sk.rHand.x - 10, handoff01);
    const gy = lerp(host.sk.rHand.y - 4, guest.sk.rHand.y - 4, handoff01) - Math.sin(handoff01 * Math.PI) * 14;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 4, 14, gx, groundY + 4, 218 + barakah01 * 72);
    pool.addColorStop(0, `rgba(255, 240, 184, ${(0.30 + barakah01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, 218 + barakah01 * 72, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    ctx.save();
    ctx.fillStyle = "#E2E8F0";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy - 14);
    ctx.quadraticCurveTo(gx - 10, gy + 5, gx, gy + 7);
    ctx.quadraticCurveTo(gx + 10, gy + 5, gx + 12, gy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(gx - 2.5, gy + 7, 5, 11, 1);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(gx, gy + 19, 9.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.ellipse(gx, gy - 14, 11, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(255, 248, 224, ${(sU * sU * 0.72).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(gx + (i - 1) * 6, gy - 18 - u * 26);
      ctx.quadraticCurveTo(gx + (i - 1) * 6 + 4, gy - 24 - u * 26, gx + (i - 1) * 6 - 2, gy - 32 - u * 26);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "measure_sadaqah_grain_sa" && instances.length >= 2) {
    const donor = instances[0];
    const recip = instances[1];
    const pour01 = Math.sin(clamp01((p - 0.24) / 0.56) * Math.PI);
    const sx = (donor.x + recip.x) * 0.5 + 14;
    const sy = groundY - 26;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(sx, groundY + 4, 14, sx, groundY + 4, 214 + pour01 * 64);
    pool.addColorStop(0, `rgba(255, 228, 128, ${(0.28 + pour01 * 0.22).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 178, 62, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 4, 214 + pour01 * 64, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    const mx = donor.sk.rHand.x + 8;
    const my = donor.sk.rHand.y - 4;
    ctx.save();
    ctx.fillStyle = "#D8C296";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 6, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EAB308";
    ctx.beginPath();
    ctx.ellipse(sx, sy - 10, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(0.16 + pour01 * 0.62);
    ctx.fillStyle = "#D99B2E";
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 22, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(255, 228, 132, ${(pour01 * 0.88).toFixed(3)})`;
      ctx.lineWidth = 4.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(mx + 12, my + 2);
      ctx.quadraticCurveTo(sx - 6, (my + sy) * 0.48, sx, sy - 10);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (choreography === "sight_mason_plumb_archway" && instances.length >= 1) {
    const artisan = instances[0];
    const align01 = smoothstep(clamp01((p - 0.16) / 0.56));
    const px = artisan.sk.rHand.x + 18;
    const py = artisan.sk.rHand.y - 12;
    const swing = Math.sin(tSec * 2.1) * (1 - align01 * 0.72) * 8;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(px, groundY + 4, 14, px, groundY + 4, 198 + align01 * 62);
    pool.addColorStop(0, `rgba(255, 234, 152, ${(0.24 + align01 * 0.20).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 199, 107, 0.11)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(px, groundY + 4, 198 + align01 * 62, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawArtisan = (isRef: boolean, c: any = ctx) => {
      drawSabrMinimalistFigure(c, {
        sk: artisan.sk,
        rig: artisan.rig,
        groundY,
        scale: artisan.effScale,
        facing: artisan.facing,
        foreshortenX: artisan.foreshortenX,
        variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
        rimColor,
        wearRobe: artisan.wearRobe,
        lightDirX: 1,
        isReflection: isRef,
      });
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawArtisan(true, rCtx || ctx), 0.25);
    drawArtisan(false, ctx);

    ctx.save();
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(px, py - 26);
    ctx.lineTo(px - 20, py + 18);
    ctx.lineTo(px + 20, py + 18);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px, py - 24);
    ctx.lineTo(px + swing, py + 54);
    ctx.stroke();
    ctx.fillStyle = "#FFF4CC";
    ctx.beginPath();
    ctx.moveTo(px + swing - 6, py + 50);
    ctx.lineTo(px + swing + 6, py + 50);
    ctx.lineTo(px + swing, py + 64);
    ctx.closePath();
    ctx.fill();
    if (align01 > 0.08) {
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = `rgba(255, 240, 178, ${(align01 * 0.58).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(px, py - 70);
      ctx.lineTo(px, groundY - 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    return;
  }


  if (choreography === "share_dates_milk_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const barakah01 = smoothstep(clamp01((p - 0.58) / 0.34));
    const bx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const by = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 15;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 4, 14, bx, groundY + 4, 228 + barakah01 * 80);
    pool.addColorStop(0, `rgba(255, 240, 186, ${(0.34 + barakah01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 178, 72, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 4, 228 + barakah01 * 80, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered silver hospitality tray with warm milk chalice, Medjool dates & rising C∞ steam
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(bx, by + 5, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFDF4";
    ctx.beginPath();
    ctx.roundRect(bx - 18, by - 13, 13, 17, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#78350F";
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.ellipse(bx + 4 + d * 6.5, by - 1 - (d === 1 ? 3 : 0), 4.8, 3.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.74 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = bx - 11 + (i - 1) * 6 + Math.sin(tSec * 2.5 + i * 1.9) * 4;
      const sy = by - 18 - su * 46;
      ctx.strokeStyle = `rgba(255, 252, 240, ${(sSin * sSin * 0.76).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 6);
      ctx.stroke();
    }

    if (barakah01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(bx, by - 10, 4, bx, by - 10, 78 + barakah01 * 58);
      hg.addColorStop(0, `rgba(255, 248, 214, ${(0.52 * barakah01).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(245, 190, 82, ${(0.22 * barakah01).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(bx, by - 10, 78 + barakah01 * 58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "share_lentil_bowl_hospitality" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.26));
    const barakah01 = smoothstep(clamp01((p - 0.58) / 0.34));
    const bx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 10, handoff01);
    const by = lerp(host.sk.rHand.y + 4, guest.sk.rHand.y + 4, handoff01) - Math.sin(handoff01 * Math.PI) * 15;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 4, 14, bx, groundY + 4, 224 + barakah01 * 78);
    pool.addColorStop(0, `rgba(255, 236, 178, ${(0.32 + barakah01 * 0.18).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(234, 148, 48, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 4, 224 + barakah01 * 78, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Hammered copper hospitality lentil bowl with rising C∞ aromatic steam
    ctx.save();
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx - 25, by - 4);
    ctx.quadraticCurveTo(bx - 19, by + 16, bx, by + 16);
    ctx.quadraticCurveTo(bx + 19, by + 16, bx + 25, by - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.ellipse(bx, by - 4, 23, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const su = (((tSec * 0.76 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(su * Math.PI);
      const sx = bx + (i - 1) * 10 + Math.sin(tSec * 2.5 + i * 1.9) * 5;
      const sy = by - 12 - su * 50;
      ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.76).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy + 7);
      ctx.quadraticCurveTo(sx + 4, sy, sx - 2, sy - 7);
      ctx.stroke();
    }

    if (barakah01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(bx, by - 10, 4, bx, by - 10, 76 + barakah01 * 58);
      hg.addColorStop(0, `rgba(255, 246, 206, ${(0.52 * barakah01).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(245, 178, 72, ${(0.22 * barakah01).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(bx, by - 10, 76 + barakah01 * 58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (choreography === "two_brothers_share_warm_bread" && instances.length >= 2) {
    const giver = instances[0];
    const receiver = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.42) / 0.24));
    const arcLift = Math.sin(handoff01 * Math.PI);
    const bx = lerp(giver.sk.rHand.x + 12, receiver.sk.rHand.x - 12, handoff01);
    const by = lerp(giver.sk.rHand.y - 4, receiver.sk.rHand.y - 4, handoff01) - arcLift * arcLift * 18;
    const warmPulse = 0.94 + 0.06 * Math.sin(tSec * 4.2);

    // Warm hospitality floor bounce pool illuminating both brothers
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(bx, groundY + 6, 10, bx, groundY + 6, (210 + arcLift * 60) * warmPulse);
    pool.addColorStop(0, `rgba(255, 240, 188, ${(0.32 + arcLift * 0.16).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 192, 82, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(bx, groundY + 6, (210 + arcLift * 60) * warmPulse, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Warm golden hospitality loaf transferring smoothly from giver to brother with rising steam wisps
    ctx.save();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (76 + arcLift * 36) * warmPulse;
    const bg = ctx.createRadialGradient(bx, by, 6, bx, by, gr);
    bg.addColorStop(0, `rgba(255, 248, 214, ${(0.58 + 0.26 * arcLift).toFixed(3)})`);
    bg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.26 + 0.14 * arcLift).toFixed(3)})`);
    bg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#D99A4E";
    ctx.strokeStyle = "#FFF4CC";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(bx, by, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft C∞ rising warm steam wisps
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      const sp = (((tSec * 1.05 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(sp * Math.PI);
      const sx = bx + (i - 1) * 8;
      ctx.strokeStyle = `rgba(255, 250, 232, ${(sSin * sSin * 0.56).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, by - 12);
      ctx.quadraticCurveTo(sx + Math.sin(tSec * 2.2 + i) * 6, by - 22 - sp * 14, sx, by - 18 - sp * 32);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (choreography === "two_brothers_pass_zamzam_cup" && instances.length >= 2) {
    const host = instances[0];
    const guest = instances[1];
    const handoff01 = smoothstep(clamp01((p - 0.40) / 0.24));
    const arcLift = Math.sin(handoff01 * Math.PI);
    const gx = lerp(host.sk.rHand.x + 12, guest.sk.rHand.x - 12, handoff01);
    const gy = lerp(host.sk.rHand.y - 4, guest.sk.rHand.y - 4, handoff01) - arcLift * arcLift * 16;
    const pulse = 0.94 + 0.06 * Math.sin(tSec * 4.0);

    // Luminous crystal-gold floor reflection beneath both brothers
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(gx, groundY + 6, 10, gx, groundY + 6, (205 + arcLift * 58) * pulse);
    pool.addColorStop(0, `rgba(182, 244, 255, ${(0.30 + arcLift * 0.16).toFixed(3)})`);
    pool.addColorStop(0.55, "rgba(245, 204, 112, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 6, (205 + arcLift * 58) * pulse, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawPair = (isRef: boolean, c: any = ctx) => {
      for (let i = 0; i < instances.length; i++) {
        const actorInst = instances[i];
        drawSabrMinimalistFigure(c, {
          sk: actorInst.sk,
          rig: actorInst.rig,
          groundY,
          scale: actorInst.effScale,
          facing: actorInst.facing,
          foreshortenX: actorInst.foreshortenX,
          variant: skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit",
          rimColor,
          wearRobe: actorInst.wearRobe,
          lightDirX: i === 0 ? 1 : -1,
          isReflection: isRef,
        });
      }
    };
    drawSabrFloorReflection(ctx, groundY, (rCtx) => drawPair(true, rCtx || ctx), 0.25);
    drawPair(false, ctx);

    // Gleaming copper-gold Zamzam goblet gliding from host to brother with crystal mist motes
    ctx.save();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (70 + arcLift * 34) * pulse;
    const bg = ctx.createRadialGradient(gx, gy, 5, gx, gy, gr);
    bg.addColorStop(0, `rgba(218, 252, 255, ${(0.56 + 0.24 * arcLift).toFixed(3)})`);
    bg.addColorStop(0.5, `rgba(245, 204, 112, ${(0.24 + 0.14 * arcLift).toFixed(3)})`);
    bg.addColorStop(1, "rgba(245, 204, 112, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#D49B3E";
    ctx.strokeStyle = "#FFF6D8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(gx - 12, gy - 14, 24, 24, 5);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      const sp = (((tSec * 1.15 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(sp * Math.PI);
      ctx.fillStyle = `rgba(196, 246, 255, ${(sSin * sSin * 0.72).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx + (i - 1) * 9, gy - 16 - sp * 32, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (choreography === "guide_brother_with_lantern" && instances.length >= 2) {
    const leader = instances[0];
    const follower = instances[1];
    const lanternX = leader.sk.rHand.x + 12;
    const lanternY = leader.sk.rHand.y + 18;
    const flicker = 0.92 + 0.06 * Math.sin(tSec * 5.2) + 0.02 * Math.sin(tSec * 9.6);

    // Draw warm golden floor light pool illuminating both brothers
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pool = ctx.createRadialGradient(lanternX, groundY + 6, 12, lanternX - 30, groundY + 6, 260 * flicker);
    pool.addColorStop(0, "rgba(255, 232, 162, 0.34)");
    pool.addColorStop(0.55, "rgba(245, 186, 78, 0.14)");
    pool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(lanternX - 30, groundY + 6, 260 * flicker, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const actor of [follower, leader]) {
      const variant = actor.skinOverride === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit";
      drawSabrFloorReflection(
        ctx,
        groundY,
        (rCtx) =>
          drawSabrMinimalistFigure(rCtx || ctx, {
            sk: actor.sk,
            rig: actor.rig,
            groundY,
            scale: actor.effScale,
            facing: actor.facing,
            variant,
            rimColor: rimColor || "#F6D585",
            lightDirX: 1,
            isReflection: true,
          }),
        0.18,
      );
      drawSabrMinimalistFigure(ctx, {
        sk: actor.sk,
        rig: actor.rig,
        groundY,
        scale: actor.effScale,
        facing: actor.facing,
        variant,
        rimColor: rimColor || "#F6D585",
        lightDirX: 1,
        isReflection: false,
      });
    }

    // Swinging volumetric brass fanous lantern in leader's hand
    const swing = Math.sin(tSec * 2.6) * 0.11;
    ctx.save();
    ctx.translate(leader.sk.rHand.x + 8, leader.sk.rHand.y + 4);
    ctx.rotate(swing);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const halo = ctx.createRadialGradient(0, 28, 3, 0, 28, 138 * flicker);
    halo.addColorStop(0, "rgba(255, 250, 224, 0.72)");
    halo.addColorStop(0.4, "rgba(245, 196, 88, 0.28)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 28, 138 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#F5C253";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();

    ctx.fillStyle = "#FFF4C2";
    ctx.strokeStyle = "#B47A1E";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(10, 14);
    ctx.lineTo(8, 38);
    ctx.lineTo(-8, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  const inst = instances[0];
  if (!inst) return;

  const lightDirX =
    choreography === "carry_lantern_walk"
      ? inst.facing
      : params.extraState?.lightDirX;
  if (skin === "sabr_warm_masjid") {
    drawTanzilFacelessCharacter(ctx, {
      x: inst.x,
      sk: inst.sk,
      rig: inst.rig,
      groundY,
      scale: inst.effScale,
      facing: inst.facing,
      thobeVariant: "cream",
    });
  } else {
    const variant = skin === "sabr_ivory_glow" ? "sabr_ivory_glow" : "sabr_rim_lit";
    const defaultRefOpacity =
      choreography === "kneel_dua_to_sujood"
        ? 0.2
        : choreography === "walk_in_rain_safar_dua"
          ? 0.18
          : 0.22;
    const refOpacity =
      params.extraState?.floorReflectionOpacity !== undefined
        ? params.extraState.floorReflectionOpacity
        : defaultRefOpacity;
    if (refOpacity > 0.005) {
      drawSabrFloorReflection(
        ctx,
        groundY,
        (rCtx) =>
          drawSabrMinimalistFigure(rCtx || ctx, {
            sk: inst.sk,
            rig: inst.rig,
            groundY,
            scale: inst.effScale,
            facing: inst.facing,
            foreshortenX: inst.foreshortenX,
            variant,
            rimColor,
            lightDirX,
            isReflection: true,
          }),
        refOpacity,
      );
    }
    drawSabrMinimalistFigure(ctx, {
      sk: inst.sk,
      rig: inst.rig,
      groundY,
      scale: inst.effScale,
      facing: inst.facing,
      foreshortenX: inst.foreshortenX,
      variant,
      rimColor,
      lightDirX,
      isReflection: false,
    });
  }

  if (choreography === "carry_lantern_walk") {
    const swing =
      Math.sin(tSec * 2.8) * 0.12 +
      Math.sin(tSec * 5.6 + 0.9) * 0.025;
    const flicker = 0.90 + 0.07 * Math.sin(tSec * 5.4) + 0.03 * Math.sin(tSec * 9.8 + 1.1);
    const boost = clamp01(params.extraState?.cuePulse ?? 0);
    const handX = inst.sk.rHand.x + 10 * inst.facing;
    const handY = inst.sk.rHand.y + 6;
    const glowR = (152 + boost * 82) * flicker;
    ctx.save();

    // Warm golden light pool cast onto floor directly beneath the carried lantern
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const poolRx = 148 + boost * 55;
    const poolRy = 34 + boost * 10;
    ctx.translate(handX, groundY + 4);
    ctx.scale(1, poolRy / poolRx);
    const floorPool = ctx.createRadialGradient(0, 0, 8, 0, 0, poolRx);
    floorPool.addColorStop(0, `rgba(255, 228, 152, ${((0.24 + boost * 0.14) * flicker).toFixed(3)})`);
    floorPool.addColorStop(0.55, `rgba(245, 158, 11, ${((0.10 + boost * 0.06) * flicker).toFixed(3)})`);
    floorPool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = floorPool;
    ctx.beginPath();
    ctx.arc(0, 0, poolRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft dual-layer volumetric halo around the brass fanous
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lg = ctx.createRadialGradient(handX, handY + 28, 5, handX, handY + 28, glowR);
    lg.addColorStop(0, `rgba(255, 248, 214, ${((0.60 + boost * 0.22) * flicker).toFixed(3)})`);
    lg.addColorStop(0.35, `rgba(248, 186, 68, ${((0.26 + boost * 0.14) * flicker).toFixed(3)})`);
    lg.addColorStop(0.68, `rgba(217, 119, 6, ${((0.08 + boost * 0.05) * flicker).toFixed(3)})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(handX - glowR, handY + 28 - glowR, glowR * 2, glowR * 2);
    ctx.restore();

    // Sculpted Islamic brass fanous lantern (suspension ring -> pointed dome -> tapered amber chamber -> base finial)
    ctx.translate(handX, handY);
    ctx.rotate(swing);

    // Suspension ring & short handle link
    ctx.strokeStyle = "#F5C253";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 3, 3.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 6.8);
    ctx.lineTo(0, 11.5);
    ctx.stroke();

    // Metallic brass gradient for sculpted cupola dome & base
    const brassG = ctx.createLinearGradient(-12, 10, 12, 10);
    brassG.addColorStop(0, "#5C3D19");
    brassG.addColorStop(0.5, "#F5CA63");
    brassG.addColorStop(1, "#452C10");

    // Pointed Islamic dome cupola
    ctx.fillStyle = brassG;
    ctx.strokeStyle = "#F5C253";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(9, 13, 12.5, 19);
    ctx.lineTo(-12.5, 19);
    ctx.quadraticCurveTo(-9, 13, 0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tapered glowing amber glass chamber
    const glassGrad = ctx.createRadialGradient(0, 31, 2, 0, 31, 17);
    glassGrad.addColorStop(0, "#FFFDF2");
    glassGrad.addColorStop(0.45, "#FDE07A");
    glassGrad.addColorStop(0.85, "#D9821B");
    glassGrad.addColorStop(1, "#8A4510");
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(-11, 19);
    ctx.lineTo(11, 19);
    ctx.lineTo(8.5, 43);
    ctx.lineTo(-8.5, 43);
    ctx.closePath();
    ctx.fill();

    // Organic flickering inner candle teardrop flame
    const flameH = 12 * flicker;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(0, 38 - flameH);
    ctx.quadraticCurveTo(4.2, 34, 0, 39);
    ctx.quadraticCurveTo(-4.2, 34, 0, 38 - flameH);
    ctx.closePath();
    ctx.fill();

    // Pierced dark-bronze frame & vertical mullions
    ctx.strokeStyle = "#3B2309";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-11, 19);
    ctx.lineTo(11, 19);
    ctx.lineTo(8.5, 43);
    ctx.lineTo(-8.5, 43);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-3.8, 19);
    ctx.lineTo(-3.0, 43);
    ctx.moveTo(3.8, 19);
    ctx.lineTo(3.0, 43);
    ctx.stroke();

    // Tiered brass base & finial tip
    ctx.fillStyle = brassG;
    ctx.strokeStyle = "#F5C253";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10.5, 43);
    ctx.lineTo(10.5, 43);
    ctx.lineTo(6.5, 47.5);
    ctx.lineTo(-6.5, 47.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 50, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "walk_hunched_boulder_to_free" && p < 0.64) {
    const dissolve = smoothstep(clamp01((p - 0.50) / 0.14));
    // Anchor boulder cleanly on hunched upper back/shoulders (completely clear of head silhouette!)
    const bx = inst.sk.neck.x - 42 * inst.facing;
    const by = inst.sk.neck.y - 22 - dissolve * 18;
    const br = 46 * (1 - dissolve * 0.12);
    ctx.save();
    ctx.globalAlpha = 1 - dissolve * dissolve;
    ctx.translate(bx, by);
    // Sculpted faceted dark basalt boulder with solid mineral rim highlight
    const rockGrad = ctx.createLinearGradient(-br, -br, br, br);
    rockGrad.addColorStop(0, "#334155");
    rockGrad.addColorStop(0.42, "#171F30");
    rockGrad.addColorStop(1, "#060911");
    ctx.fillStyle = rockGrad;
    ctx.strokeStyle = "rgba(245, 230, 200, 0.40)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    const verts: Array<[number, number]> = [
      [-0.95, 0.15],
      [-0.78, -0.62],
      [-0.18, -0.98],
      [0.54, -0.82],
      [0.96, -0.18],
      [0.84, 0.56],
      [0.24, 0.94],
      [-0.58, 0.78],
    ];
    ctx.moveTo(verts[0][0] * br, verts[0][1] * br);
    for (let vi = 1; vi < verts.length; vi++) {
      ctx.lineTo(verts[vi][0] * br, verts[vi][1] * br);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Facet shadow plane & lit top bevel plane for solid chiseled 3D weight
    ctx.fillStyle = "rgba(4, 6, 12, 0.44)";
    ctx.beginPath();
    ctx.moveTo(-0.18 * br, -0.98 * br);
    ctx.lineTo(0.18 * br, -0.08 * br);
    ctx.lineTo(0.84 * br, 0.56 * br);
    ctx.lineTo(0.24 * br, 0.94 * br);
    ctx.lineTo(-0.58 * br, 0.78 * br);
    ctx.lineTo(-0.95 * br, 0.15 * br);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(186, 206, 236, 0.12)";
    ctx.beginPath();
    ctx.moveTo(-0.78 * br, -0.62 * br);
    ctx.lineTo(-0.18 * br, -0.98 * br);
    ctx.lineTo(0.54 * br, -0.82 * br);
    ctx.lineTo(0.18 * br, -0.08 * br);
    ctx.lineTo(-0.45 * br, -0.22 * br);
    ctx.closePath();
    ctx.fill();

    // Subtle interior chiseled rock ridge planes
    ctx.strokeStyle = "rgba(245, 230, 200, 0.16)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-0.52 * br, -0.42 * br);
    ctx.lineTo(0.08 * br, -0.12 * br);
    ctx.lineTo(0.56 * br, -0.46 * br);
    ctx.moveTo(0.08 * br, -0.12 * br);
    ctx.lineTo(-0.18 * br, 0.54 * br);
    ctx.stroke();

    // Glowing golden relief fracture seams + warm bloom emerging right before burden lifts
    const crackGlow = smoothstep(clamp01((p - 0.34) / 0.16));
    if (crackGlow > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const fBloom = ctx.createRadialGradient(0, -4, 4, 0, -4, br * 1.15);
      fBloom.addColorStop(0, `rgba(255, 244, 198, ${(0.42 * crackGlow).toFixed(3)})`);
      fBloom.addColorStop(0.55, `rgba(245, 198, 84, ${(0.18 * crackGlow).toFixed(3)})`);
      fBloom.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fBloom;
      ctx.beginPath();
      ctx.arc(0, -4, br * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 246, 202, ${(0.92 * crackGlow).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-0.18 * br, -0.86 * br);
      ctx.lineTo(0.05 * br, -0.26 * br);
      ctx.lineTo(-0.32 * br, 0.14 * br);
      ctx.lineTo(0.14 * br, 0.78 * br);
      ctx.moveTo(0.05 * br, -0.26 * br);
      ctx.lineTo(0.64 * br, -0.10 * br);
      ctx.stroke();

      // Rising golden relief sparks & crumbling dust motes as boulder dissolves
      if (dissolve > 0.02) {
        for (let m = 0; m < 10; m++) {
          const ang = (m / 10) * Math.PI * 2 + 0.3;
          const dist = br * (0.45 + dissolve * 1.25);
          const mx = Math.cos(ang) * dist;
          const my = Math.sin(ang) * dist - dissolve * 38;
          ctx.fillStyle = `rgba(255, 242, 188, ${((1 - dissolve) * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(mx, my, 2.2 + (m % 3) * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "open_lattice_to_dawn") {
    const openBeam = smoothstep(clamp01((p - 0.24) / 0.36));
    if (openBeam > 0.02) {
      const originX = inst.sk.rHand.x + 36 * inst.facing;
      const originY = inst.sk.rHand.y - 34;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft radial dawn aperture bloom eliminating any hard vertical start seam
      const orbR = 64 + openBeam * 52;
      const orbG = ctx.createRadialGradient(originX, originY, 4, originX, originY, orbR);
      orbG.addColorStop(0, `rgba(255, 246, 204, ${(0.36 * openBeam).toFixed(3)})`);
      orbG.addColorStop(0.5, `rgba(248, 206, 108, ${(0.14 * openBeam).toFixed(3)})`);
      orbG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = orbG;
      ctx.beginPath();
      ctx.arc(originX, originY, orbR, 0, Math.PI * 2);
      ctx.fill();

      for (let li = 0; li < 6; li++) {
        const frac = li / 5;
        const spread = (1 - frac * 0.62) * (58 + openBeam * 74);
        const a = openBeam * (0.042 + frac * 0.048) * (0.9 + 0.1 * Math.sin(tSec * 2.1));
        const bg = ctx.createLinearGradient(
          originX + 18 * inst.facing,
          originY,
          originX - 240 * inst.facing,
          originY + 180,
        );
        bg.addColorStop(0, "rgba(0,0,0,0)");
        bg.addColorStop(0.14, `rgba(255, 240, 186, ${a.toFixed(3)})`);
        bg.addColorStop(0.62, `rgba(245, 198, 96, ${(a * 0.42).toFixed(3)})`);
        bg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(originX + 18 * inst.facing, originY - spread * 0.34);
        ctx.lineTo(originX - 240 * inst.facing, originY + 180 - spread);
        ctx.lineTo(originX - 240 * inst.facing, originY + 180 + spread);
        ctx.lineTo(originX + 18 * inst.facing, originY + spread * 0.34);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  if (choreography === "pour_hospitality_ewer") {
    const pourEnv = Math.sin(clamp01((p - 0.22) / 0.48) * Math.PI);
    const ewerX = inst.sk.rHand.x + 10 * inst.facing;
    const ewerY = inst.sk.rHand.y + 4;
    const cupX = inst.sk.lHand.x + 8 * inst.facing;
    const cupY = inst.sk.lHand.y - 2;
    ctx.save();
    if (pourEnv > 0.04) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.82 * pourEnv).toFixed(3)})`;
      ctx.lineWidth = 2.4 + pourEnv * 1.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ewerX + 14 * inst.facing, ewerY - 6);
      ctx.quadraticCurveTo((ewerX + cupX) * 0.5 + 12 * inst.facing, (ewerY + cupY) * 0.5 - 8, cupX, cupY - 4);
      ctx.stroke();
    }
    // Engraved brass ewer silhouette
    const eg = ctx.createLinearGradient(ewerX - 12, ewerY - 14, ewerX + 12, ewerY + 14);
    eg.addColorStop(0, "#FEF08A");
    eg.addColorStop(0.55, "#D49B35");
    eg.addColorStop(1, "#78490E");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(ewerX, ewerY, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Brass cup
    ctx.fillStyle = "#D4A446";
    ctx.fillRect(cupX - 7, cupY - 6, 14, 13);
    ctx.restore();
  }

  if (choreography === "walk_and_unlock_arch") {
    const unlockGlow = smoothstep(clamp01((p - 0.50) / 0.34));
    const kx = inst.sk.rHand.x + 8 * inst.facing;
    const ky = inst.sk.rHand.y;
    const tipX = kx + 26 * inst.facing;
    ctx.save();
    if (unlockGlow > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const kg = ctx.createRadialGradient(tipX, ky, 2, tipX, ky, 42 + unlockGlow * 38);
      kg.addColorStop(0, `rgba(255, 246, 200, ${(0.75 * unlockGlow).toFixed(3)})`);
      kg.addColorStop(0.5, `rgba(245, 198, 92, ${(0.28 * unlockGlow).toFixed(3)})`);
      kg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(tipX, ky, 42 + unlockGlow * 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = "#F5C253";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(kx, ky, 7.5, 0, Math.PI * 2);
    ctx.moveTo(kx + 7.5 * inst.facing, ky);
    ctx.lineTo(tipX, ky);
    ctx.moveTo(tipX - 5 * inst.facing, ky);
    ctx.lineTo(tipX - 5 * inst.facing, ky + 7);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "offer_sadaqah_generosity") {
    const offerEnv = smoothstep(clamp01((p - 0.40) / 0.24));
    if (offerEnv > 0.01) {
      const gx = inst.sk.rHand.x + 14 * inst.facing;
      const gy = inst.sk.rHand.y - 4;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const r = 68 * offerEnv;
      const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, r);
      g.addColorStop(0, `rgba(255, 248, 206, ${(0.62 * offerEnv).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(245, 192, 74, ${(0.24 * offerEnv).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();

      for (let m = 0; m < 8; m++) {
        const mp = ((tSec * 0.65 + m * 0.13) % 1);
        const mx = gx + Math.sin(m * 2.1 + tSec * 1.4) * (16 + mp * 26);
        const my = gy - mp * 96;
        const ma = Math.sin(mp * Math.PI) * offerEnv * 0.82;
        ctx.fillStyle = `rgba(255, 240, 178, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + (m % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  if (choreography === "knock_mercy_door_open") {
    const knockEnv = smoothstep(clamp01((p - 0.42) / 0.22));
    const hx = inst.sk.rHand.x + 12 * inst.facing;
    const hy = inst.sk.rHand.y - 2;
    if (knockEnv > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft feathered radial mercy glow centered at the knocking hand (ZERO hard vertical bar!)
      const bloomR = 68 + smoothstep(clamp01((p - 0.64) / 0.30)) * 74;
      const bg = ctx.createRadialGradient(hx, hy, 4, hx, hy, bloomR);
      bg.addColorStop(0, `rgba(255, 250, 224, ${(0.56 * knockEnv).toFixed(3)})`);
      bg.addColorStop(0.45, `rgba(248, 206, 102, ${(0.22 * knockEnv).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(hx, hy, bloomR, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 2; k++) {
        const rp = ((tSec * 1.1 + k * 0.5) % 1);
        const rad = 14 + rp * 58;
        ctx.strokeStyle = `rgba(255, 238, 174, ${((1 - rp) * 0.48 * knockEnv).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(hx, hy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  if (choreography === "calm_anger_sit_sakina") {
    const emberFade = 1 - smoothstep(clamp01((p - 0.14) / 0.26));
    const calmGlow = smoothstep(clamp01((p - 0.30) / 0.35));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    if (emberFade > 0.02) {
      for (let e = 0; e < 7; e++) {
        const ep = ((tSec * 1.2 + e * 0.17) % 1);
        const ex = inst.sk.chest.x + Math.cos(e * 1.9) * (28 + ep * 42);
        const ey = inst.sk.chest.y - ep * 75;
        ctx.fillStyle = `rgba(249, 115, 22, ${(Math.sin(ep * Math.PI) * emberFade * 0.62).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.5 + (e % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (calmGlow > 0.02) {
      const sg = ctx.createRadialGradient(inst.sk.chest.x, inst.sk.chest.y, 4, inst.sk.chest.x, inst.sk.chest.y, 88 * calmGlow);
      sg.addColorStop(0, `rgba(209, 250, 229, ${(0.38 * calmGlow).toFixed(3)})`);
      sg.addColorStop(0.55, `rgba(52, 211, 153, ${(0.14 * calmGlow).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(inst.sk.chest.x, inst.sk.chest.y, 88 * calmGlow, 0, Math.PI * 2);
      ctx.fill();

      for (let r = 0; r < 2; r++) {
        const rp = ((tSec * 0.55 + r * 0.5) % 1);
        ctx.strokeStyle = `rgba(167, 243, 208, ${((1 - rp) * 0.36 * calmGlow).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(inst.x, groundY + 2, 42 + rp * 115, 11 + rp * 24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (choreography === "ascend_steps_to_light") {
    ctx.save();
    // Soft illuminated ground stone path & ascending light ripples cleanly below feet (zero ankle clipping!)
    ctx.globalCompositeOperation = "screen";
    ctx.save();
    ctx.translate(inst.x + 18, groundY + 10);
    ctx.scale(1, 0.22);
    const pathR = 175;
    const pg = ctx.createRadialGradient(0, 0, 10, 0, 0, pathR);
    pg.addColorStop(0, "rgba(255, 242, 188, 0.30)");
    pg.addColorStop(0.55, "rgba(245, 192, 74, 0.12)");
    pg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, pathR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const summitGlow = smoothstep(clamp01((p - 0.52) / 0.38));
    if (summitGlow > 0.01) {
      const sg = ctx.createRadialGradient(inst.sk.head.x, inst.sk.head.y - 36, 6, inst.sk.head.x, inst.sk.head.y - 36, 138 * summitGlow);
      sg.addColorStop(0, `rgba(255, 248, 212, ${(0.46 * summitGlow).toFixed(3)})`);
      sg.addColorStop(0.55, `rgba(245, 198, 84, ${(0.16 * summitGlow).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(inst.sk.head.x, inst.sk.head.y - 36, 138 * summitGlow, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "make_wudu_ablution") {
    const basinX = cx + 76;
    const basinTopY = groundY - 88;
    const washEnv = Math.sin(clamp01((p - 0.30) / 0.56) * Math.PI);
    ctx.save();
    // Carved marble shadirvan basin pedestal
    const stoneG = ctx.createLinearGradient(basinX - 42, basinTopY, basinX + 42, groundY);
    stoneG.addColorStop(0, "#E2DDD2");
    stoneG.addColorStop(0.55, "#B7B0A1");
    stoneG.addColorStop(1, "#7F796C");
    ctx.fillStyle = stoneG;
    ctx.strokeStyle = "rgba(255, 248, 224, 0.35)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(basinX - 24, basinTopY + 22, 48, groundY - (basinTopY + 22), 6);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(basinX, basinTopY + 12, 48, 18, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Luminous azure water surface & purification droplets rising
    const waterG = ctx.createRadialGradient(basinX, basinTopY + 10, 4, basinX, basinTopY + 10, 44);
    waterG.addColorStop(0, "rgba(224, 242, 254, 0.92)");
    waterG.addColorStop(0.65, "rgba(56, 189, 248, 0.72)");
    waterG.addColorStop(1, "rgba(14, 116, 144, 0.5)");
    ctx.fillStyle = waterG;
    ctx.beginPath();
    ctx.ellipse(basinX, basinTopY + 11, 43, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (washEnv > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const dp = (tSec * 1.45 + i * 0.17) % 1;
        const dx = basinX + Math.sin(tSec * 3.0 + i * 2.2) * 26;
        const dy = basinTopY + 4 - dp * 72;
        const da = Math.sin(dp * Math.PI) * washEnv * 0.82;
        ctx.fillStyle = i % 2 === 0 ? `rgba(186, 230, 253, ${da.toFixed(3)})` : `rgba(254, 243, 199, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2 + (1 - dp) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "plant_olive_sapling_grow") {
    const sx = cx + 64;
    const grow01 = smoothstep(clamp01((p - 0.36) / 0.58));
    const breeze = Math.sin(tSec * 2.2) * 5 * grow01;
    ctx.save();
    // Fertile soil mound
    ctx.fillStyle = "#5A3E28";
    ctx.beginPath();
    ctx.moveTo(sx - 44, groundY);
    ctx.quadraticCurveTo(sx, groundY - 22, sx + 44, groundY);
    ctx.closePath();
    ctx.fill();

    // Soft golden barakah floor bloom
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 32 + grow01 * 88;
    const g = ctx.createRadialGradient(sx, groundY - 24, 4, sx, groundY - 24, glowR);
    g.addColorStop(0, `rgba(254, 240, 170, ${(0.22 + grow01 * 0.34).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(52, 211, 153, ${(0.14 + grow01 * 0.22).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, groundY - 24, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (grow01 > 0.04) {
      const h = 14 + grow01 * 110;
      const topX = sx + breeze * 0.5;
      const topY = groundY - 12 - h;
      ctx.strokeStyle = "#5C4028";
      ctx.lineWidth = 3.5 + grow01 * 3.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 10);
      ctx.quadraticCurveTo(sx + breeze * 0.2, groundY - 10 - h * 0.55, topX, topY);
      ctx.stroke();

      const leafS = smoothstep(clamp01((grow01 - 0.12) / 0.88));
      if (leafS > 0.04) {
        for (const lf of [
          { dx: -32, dy: -8, r: 24 },
          { dx: 30, dy: -12, r: 22 },
          { dx: 0, dy: -26, r: 28 },
        ]) {
          const cg = ctx.createRadialGradient(topX + lf.dx * leafS - 6, topY + lf.dy * leafS - 6, 3, topX + lf.dx * leafS, topY + lf.dy * leafS, lf.r * leafS);
          cg.addColorStop(0, "#6EE7B7");
          cg.addColorStop(0.55, "#10B981");
          cg.addColorStop(1, "#065F46");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(topX + lf.dx * leafS + breeze * 0.4, topY + lf.dy * leafS, lf.r * leafS, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  if (choreography === "step_through_sanctuary_gate") {
    const open01 = smoothstep(clamp01((p - 0.34) / 0.42));
    if (open01 > 0.02) {
      const gx = cx + 22;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // 7-layer feathered volumetric golden light pouring through parting sanctuary doors
      for (let li = 0; li < 7; li++) {
        const frac = (li + 0.5) / 7;
        const halfW = (26 + open01 * 128) * (1.25 - frac * 0.75);
        const a = (0.045 + 0.055 * Math.sin(frac * Math.PI * 0.5)) * open01;
        const beamG = ctx.createLinearGradient(gx, groundY - 340, gx, groundY + 35);
        beamG.addColorStop(0, "rgba(255, 250, 224, 0)");
        beamG.addColorStop(0.25, `rgba(255, 244, 198, ${a.toFixed(4)})`);
        beamG.addColorStop(0.85, `rgba(245, 198, 92, ${(a * 1.15).toFixed(4)})`);
        beamG.addColorStop(1, "rgba(245, 198, 92, 0)");
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(gx - halfW * 0.62, groundY - 340);
        ctx.lineTo(gx + halfW * 0.62, groundY - 340);
        ctx.lineTo(gx + halfW * 1.18, groundY + 30);
        ctx.lineTo(gx - halfW * 1.18, groundY + 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  if (choreography === "plant_olive_nurture") {
    const sprout01 = smoothstep(clamp01((p - 0.34) / 0.50));
    const sx = inst.x + 68 * inst.facing;
    const sy = groundY - 2;
    ctx.save();
    ctx.fillStyle = "#3E2C1E";
    ctx.beginPath();
    ctx.ellipse(sx, sy, 34, 9, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    const stemH = 22 + sprout01 * 56;
    ctx.strokeStyle = "#8B6F4E";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy - 4);
    ctx.quadraticCurveTo(sx + 5 * inst.facing, sy - stemH * 0.5, sx, sy - stemH);
    ctx.stroke();
    const leafPairs = 3;
    for (let li = 0; li < leafPairs; li++) {
      const ly = sy - stemH * (0.42 + li * 0.24);
      const ls = (7 + sprout01 * 9) * (1 - li * 0.14);
      for (const side of [-1, 1] as const) {
        ctx.fillStyle = side > 0 ? "#4ADE80" : "#22C55E";
        ctx.beginPath();
        ctx.ellipse(sx + side * ls * 0.72, ly, ls * 0.72, ls * 0.32, side * -0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (sprout01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const gr = 56 + sprout01 * 62;
      const gg = ctx.createRadialGradient(sx, sy - stemH * 0.7, 4, sx, sy - stemH * 0.7, gr);
      gg.addColorStop(0, `rgba(217, 249, 157, ${(0.36 * sprout01).toFixed(3)})`);
      gg.addColorStop(0.55, `rgba(74, 222, 128, ${(0.14 * sprout01).toFixed(3)})`);
      gg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(sx, sy - stemH * 0.7, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "unroll_mushaf_sanctuary") {
    const readGlow = smoothstep(clamp01((p - 0.22) / 0.42));
    const rx = inst.x + 62 * inst.facing;
    const ry = groundY - 88;
    ctx.save();
    ctx.strokeStyle = "#C99A4E";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(rx - 22, groundY - 2);
    ctx.lineTo(rx + 18, ry - 4);
    ctx.moveTo(rx + 22, groundY - 2);
    ctx.lineTo(rx - 18, ry - 4);
    ctx.stroke();
    const spread = 16 + readGlow * 22;
    ctx.fillStyle = "#FEF7DC";
    ctx.strokeStyle = "#D4A146";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rx - spread, ry - 8);
    ctx.quadraticCurveTo(rx, ry - 2, rx + spread, ry - 8);
    ctx.lineTo(rx + spread, ry + 4);
    ctx.quadraticCurveTo(rx, ry + 10, rx - spread, ry + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (readGlow > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(rx, ry - 18, 4, rx, ry - 18, 76 + readGlow * 54);
      rg.addColorStop(0, `rgba(255, 246, 200, ${(0.48 * readGlow).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(245, 198, 92, ${(0.18 * readGlow).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, ry - 18, 76 + readGlow * 54, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "step_onto_prayer_mat_qiyam") {
    const qiyamGlow = smoothstep(clamp01((p - 0.46) / 0.40));
    ctx.save();
    ctx.fillStyle = "#14532D";
    ctx.strokeStyle = "#EAB308";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 86, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (qiyamGlow > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const gr = 88 + qiyamGlow * 68;
      const qg = ctx.createRadialGradient(inst.sk.chest.x, inst.sk.chest.y - 24, 6, inst.sk.chest.x, inst.sk.chest.y - 24, gr);
      qg.addColorStop(0, `rgba(255, 248, 212, ${(0.38 * qiyamGlow).toFixed(3)})`);
      qg.addColorStop(0.55, `rgba(245, 198, 92, ${(0.14 * qiyamGlow).toFixed(3)})`);
      qg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = qg;
      ctx.beginPath();
      ctx.arc(inst.sk.chest.x, inst.sk.chest.y - 24, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "shelter_sapling_in_gale") {
    const sx = cx + 66;
    const brace01 = smoothstep(clamp01((p - 0.34) / 0.40));
    const bloom01 = smoothstep(clamp01((p - 0.56) / 0.40));
    const gust = (1 - brace01 * 0.85) * (20 + Math.sin(tSec * 4.6) * 7);
    ctx.save();
    // Soil mound & protective cedar stakes
    ctx.fillStyle = "#5B4028";
    ctx.beginPath();
    ctx.moveTo(sx - 40, groundY);
    ctx.quadraticCurveTo(sx, groundY - 18, sx + 40, groundY);
    ctx.closePath();
    ctx.fill();
    if (brace01 > 0.03) {
      ctx.strokeStyle = "#9C6B3B";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx + side * 22, groundY - 4);
        ctx.lineTo(sx + side * 14, groundY - 4 - 72 * brace01);
        ctx.stroke();
      }
    }
    const topX = sx + gust;
    const topY = groundY - 16 - (86 + bloom01 * 34);
    ctx.strokeStyle = "#6B4E32";
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(sx, groundY - 10);
    ctx.quadraticCurveTo(sx + gust * 0.42, groundY - 56, topX, topY);
    ctx.stroke();
    for (const lf of [{ dx: -22, dy: -6, r: 20 }, { dx: 22, dy: -10, r: 18 }, { dx: 0, dy: -22, r: 24 }]) {
      const r = lf.r * (0.65 + bloom01 * 0.5);
      const lg = ctx.createRadialGradient(topX + lf.dx - 4, topY + lf.dy - 4, 2, topX + lf.dx, topY + lf.dy, r);
      lg.addColorStop(0, "#6EE7B7");
      lg.addColorStop(0.6, "#10B981");
      lg.addColorStop(1, "#065F46");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(topX + lf.dx, topY + lf.dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (bloom01 > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(topX, topY - 10, 6, topX, topY - 10, 78);
      g.addColorStop(0, `rgba(254, 240, 175, ${(0.38 * bloom01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(topX, topY - 10, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "ignite_courtyard_brazier") {
    const bx = cx + 74;
    const fire01 = smoothstep(clamp01((p - 0.36) / 0.44));
    const rimY = groundY - 82;
    ctx.save();
    // Brass tripod legs & ornate bowl
    ctx.fillStyle = "#8C6024";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(bx + side * 16, rimY + 28);
      ctx.lineTo(bx + side * 28, groundY);
      ctx.lineTo(bx + side * 19, groundY);
      ctx.lineTo(bx + side * 10, rimY + 28);
      ctx.closePath();
      ctx.fill();
    }
    const bowlG = ctx.createLinearGradient(bx - 38, rimY, bx + 38, rimY + 34);
    bowlG.addColorStop(0, "#E5B454");
    bowlG.addColorStop(0.55, "#B77E28");
    bowlG.addColorStop(1, "#6E4614");
    ctx.fillStyle = bowlG;
    ctx.beginPath();
    ctx.moveTo(bx - 38, rimY);
    ctx.lineTo(bx + 38, rimY);
    ctx.quadraticCurveTo(bx + 32, rimY + 34, bx, rimY + 36);
    ctx.quadraticCurveTo(bx - 32, rimY + 34, bx - 38, rimY);
    ctx.closePath();
    ctx.fill();

    if (fire01 > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowR = 54 + fire01 * 96;
      const g = ctx.createRadialGradient(bx, rimY - 18, 6, bx, rimY - 18, glowR);
      g.addColorStop(0, `rgba(255, 246, 200, ${(0.68 * fire01).toFixed(3)})`);
      g.addColorStop(0.42, `rgba(245, 158, 11, ${(0.36 * fire01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, rimY - 18, glowR, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 7; i++) {
        const ep = (((tSec * 1.05 + i * 0.143) % 1) + 1) % 1;
        const ea = Math.sin(ep * Math.PI) * fire01 * 0.85;
        const ex = bx + Math.sin(tSec * 2.9 + i * 1.8 + ep * 4.5) * (12 + ep * 28);
        const ey = rimY - 12 - ep * 118;
        ctx.fillStyle = `rgba(254, 240, 158, ${ea.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 + (1 - ep) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "guard_amanah_chest") {
    const chX = cx + 72;
    const close01 = smoothstep(clamp01((p - 0.34) / 0.34));
    const seal01 = smoothstep(clamp01((p - 0.64) / 0.30));
    const topY = groundY - 48;
    ctx.save();
    ctx.fillStyle = "#7C4D2B";
    ctx.strokeStyle = "rgba(255, 244, 206, 0.38)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(chX - 38, topY, 76, 48, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D6A13C";
    ctx.fillRect(chX - 24, topY + 2, 6, 44);
    ctx.fillRect(chX + 18, topY + 2, 6, 44);

    // Hinged arched lid smoothly closing & locking
    ctx.save();
    ctx.translate(chX - 34, topY);
    ctx.rotate(-(1 - close01) * 0.86);
    ctx.fillStyle = "#8F5A34";
    ctx.beginPath();
    ctx.roundRect(0, -16, 72, 17, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#F5C76B";
    ctx.beginPath();
    ctx.roundRect(chX - 7, topY - 6, 14, 15, 3);
    ctx.fill();

    if (seal01 > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(chX, topY, 4, chX, topY, 54 + seal01 * 40);
      sg.addColorStop(0, `rgba(255, 249, 212, ${(0.68 * seal01).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.28 * seal01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(chX, topY, 54 + seal01 * 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "clear_path_waymarker") {
    const mx = cx + 70;
    const reveal01 = smoothstep(clamp01((p - 0.36) / 0.44));
    ctx.save();
    // Carved sandstone desert waymarker stele
    const stG = ctx.createLinearGradient(mx - 24, groundY - 108, mx + 24, groundY);
    stG.addColorStop(0, "#DFD2B8");
    stG.addColorStop(1, "#9B8B70");
    ctx.fillStyle = stG;
    ctx.beginPath();
    ctx.moveTo(mx - 26, groundY);
    ctx.lineTo(mx - 22, groundY - 78);
    ctx.quadraticCurveTo(mx, groundY - 112, mx + 22, groundY - 78);
    ctx.lineTo(mx + 26, groundY);
    ctx.closePath();
    ctx.fill();

    if (reveal01 > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(mx, groundY - 58, 4, mx, groundY - 58, 66);
      g.addColorStop(0, `rgba(255, 246, 200, ${(0.58 * reveal01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, groundY - 58, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(254, 240, 160, ${(0.95 * reveal01).toFixed(3)})`;
      ctx.lineWidth = 3.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(mx - 11, groundY - 58);
      ctx.lineTo(mx + 12, groundY - 58);
      ctx.moveTo(mx + 4, groundY - 66);
      ctx.lineTo(mx + 13, groundY - 58);
      ctx.lineTo(mx + 4, groundY - 50);
      ctx.stroke();
      ctx.restore();
    }

    const sandH = 44 * (1 - reveal01 * 0.80) + 8;
    ctx.fillStyle = "rgba(217, 179, 118, 0.85)";
    ctx.beginPath();
    ctx.moveTo(mx - 44, groundY);
    ctx.quadraticCurveTo(mx, groundY - sandH, mx + 44, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "lift_and_set_keystone") {
    const px = cx + 68;
    const set01 = smoothstep(clamp01((p - 0.56) / 0.34));
    ctx.save();
    // Carved limestone courtyard pier
    const pG = ctx.createLinearGradient(px - 32, groundY - 96, px + 32, groundY);
    pG.addColorStop(0, "#DFD2B8");
    pG.addColorStop(1, "#8C7D64");
    ctx.fillStyle = pG;
    ctx.fillRect(px - 32, groundY - 96, 64, 96);

    // Lifted keystone settling smoothly onto pier crown
    const handX = inst ? (inst.sk.lHand.x + inst.sk.rHand.x) * 0.5 + 14 : cx + 32;
    const handY = inst ? (inst.sk.lHand.y + inst.sk.rHand.y) * 0.5 : groundY - 120;
    const kx = lerp(handX, px, set01);
    const ky = lerp(handY, groundY - 118, set01);
    ctx.fillStyle = "#EFE2C4";
    ctx.strokeStyle = "#5C4B32";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(kx - 28, ky - 18);
    ctx.lineTo(kx + 28, ky - 18);
    ctx.lineTo(kx + 20, ky + 20);
    ctx.lineTo(kx - 20, ky + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (set01 > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(px, groundY - 104, 4, px, groundY - 104, 78);
      g.addColorStop(0, `rgba(255, 246, 206, ${(0.56 * set01).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.22 * set01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, groundY - 104, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "pour_charity_water_trough") {
    const tx = cx + 74;
    const pourEnv = Math.sin(clamp01((p - 0.36) / 0.48) * Math.PI);
    const fill01 = smoothstep(clamp01((p - 0.38) / 0.46));
    ctx.save();
    // Carved stone courtyard trough
    const trG = ctx.createLinearGradient(tx - 46, groundY - 54, tx + 46, groundY);
    trG.addColorStop(0, "#D6CEC0");
    trG.addColorStop(1, "#7B7468");
    ctx.fillStyle = trG;
    ctx.beginPath();
    ctx.moveTo(tx - 46, groundY - 54);
    ctx.lineTo(tx + 46, groundY - 54);
    ctx.lineTo(tx + 38, groundY);
    ctx.lineTo(tx - 38, groundY);
    ctx.closePath();
    ctx.fill();

    // Rising water surface
    const wy = groundY - 22 - fill01 * 24;
    ctx.fillStyle = "rgba(56, 189, 248, 0.84)";
    ctx.beginPath();
    ctx.ellipse(tx, wy, 36, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Luminous charity pouring stream + ripples
    if (pourEnv > 0.04) {
      const sx = inst ? inst.sk.rHand.x + 12 : cx + 30;
      const sy = inst ? inst.sk.rHand.y - 4 : groundY - 132;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(186, 240, 255, ${(0.88 * pourEnv).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + tx) * 0.5 + 8, (sy + wy) * 0.45, tx, wy);
      ctx.stroke();
      for (let r = 0; r < 3; r++) {
        const rp = (((tSec * 1.85 + r * 0.333) % 1) + 1) % 1;
        ctx.strokeStyle = `rgba(224, 249, 255, ${(Math.sin(rp * Math.PI) * pourEnv * 0.8).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(tx, wy, 8 + rp * 28, 2 + rp * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "open_scholar_chest_light") {
    const bx = cx + 64;
    const open01 = smoothstep(clamp01((p - 0.34) / 0.36));
    const glow01 = smoothstep(clamp01((p - 0.44) / 0.42));
    ctx.save();
    if (glow01 > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(bx, groundY - 56, 6, bx, groundY - 110, 108);
      rg.addColorStop(0, `rgba(255, 248, 212, ${(0.62 * glow01).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.24 * glow01).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(bx, groundY - 110, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Carved cedar manuscript chest
    ctx.fillStyle = "#7B4622";
    ctx.strokeStyle = "#D4A138";
    ctx.lineWidth = 2.4;
    ctx.fillRect(bx - 38, groundY - 48, 76, 48);
    ctx.strokeRect(bx - 38, groundY - 48, 76, 48);

    // Hinged lid opening cleanly
    ctx.save();
    ctx.translate(bx - 38, groundY - 48);
    ctx.rotate(-open01 * 1.15);
    ctx.fillStyle = "#96582E";
    ctx.fillRect(0, -14, 76, 14);
    ctx.strokeRect(0, -14, 76, 14);
    ctx.restore();
    ctx.restore();
  }

  if (choreography === "clear_harm_from_road") {
    const clear01 = smoothstep(clamp01((p - 0.44) / 0.34));
    const obX = lerp(cx + 46, cx + 148, clear01);
    const obY = groundY - 12 - Math.sin(clear01 * Math.PI) * 34;
    ctx.save();
    // Obstacle stone/branch being lifted off the center road
    ctx.globalAlpha = 1 - smoothstep(clamp01((clear01 - 0.72) / 0.28)) * 0.45;
    ctx.fillStyle = "#6B6258";
    ctx.beginPath();
    ctx.ellipse(obX, obY, 26, 14, clear01 * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Gleaming golden straight-path illumination emerging where harm was removed
    if (clear01 > 0.12) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const roadA = smoothstep((clear01 - 0.12) / 0.65);
      const rg = ctx.createRadialGradient(cx + 52, groundY - 6, 8, cx + 52, groundY - 6, 118);
      rg.addColorStop(0, `rgba(255, 248, 212, ${(0.52 * roadA).toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(245, 199, 107, ${(0.20 * roadA).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(cx + 52, groundY - 4, 118, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "light_mihrab_hanging_lamp") {
    const ignite01 = smoothstep(clamp01((p - 0.42) / 0.36));
    const lampX = cx + 44 * inst.facing;
    const lampY = groundY - 252;
    const sway = Math.sin(tSec * 1.9) * 5 * ignite01;
    ctx.save();
    ctx.strokeStyle = "#D4A146";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lampX, groundY - 360);
    ctx.lineTo(lampX + sway, lampY - 14);
    ctx.stroke();

    ctx.fillStyle = "#B88024";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lampX + sway - 14, lampY);
    ctx.quadraticCurveTo(lampX + sway, lampY - 16, lampX + sway + 14, lampY);
    ctx.lineTo(lampX + sway + 10, lampY + 24);
    ctx.quadraticCurveTo(lampX + sway, lampY + 34, lampX + sway - 10, lampY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (ignite01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const gr = 74 + ignite01 * 96;
      const lg = ctx.createRadialGradient(lampX + sway, lampY + 12, 4, lampX + sway, lampY + 12, gr);
      lg.addColorStop(0, `rgba(255, 252, 224, ${(0.66 * ignite01).toFixed(3)})`);
      lg.addColorStop(0.45, `rgba(248, 204, 96, ${(0.28 * ignite01).toFixed(3)})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lampX + sway, lampY + 12, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "offer_dates_and_water") {
    const offer01 = smoothstep(clamp01((p - 0.16) / 0.44));
    const tx = inst.sk.rHand.x + 12 * inst.facing;
    const ty = inst.sk.rHand.y + 4;
    ctx.save();
    // Engraved brass hospitality tray
    ctx.fillStyle = "#D4A146";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Dates bowl + sparkling water goblet
    ctx.fillStyle = "#7C2D12";
    ctx.beginPath();
    ctx.ellipse(tx - 10 * inst.facing, ty - 6, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(tx + 8 * inst.facing - 5, ty - 18, 10, 15);
    if (offer01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const gr = 54 + offer01 * 52;
      const og = ctx.createRadialGradient(tx, ty - 10, 4, tx, ty - 10, gr);
      og.addColorStop(0, `rgba(255, 246, 206, ${(0.42 * offer01).toFixed(3)})`);
      og.addColorStop(0.55, `rgba(245, 198, 92, ${(0.16 * offer01).toFixed(3)})`);
      og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(tx, ty - 10, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "shield_sapling_from_storm") {
    const calm01 = smoothstep(clamp01((p - 0.34) / 0.44));
    const sx = cx + 68 * inst.facing;
    const windSway = Math.sin(tSec * 4.0) * (1 - calm01 * 0.78) * 10;
    ctx.save();
    ctx.fillStyle = "#4A3A2B";
    ctx.beginPath();
    ctx.ellipse(sx, groundY, 30, 8, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8B6F4E";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(sx, groundY - 4);
    ctx.quadraticCurveTo(sx + windSway * 0.5, groundY - 32, sx + windSway, groundY - 62);
    ctx.stroke();
    for (let li = 0; li < 3; li++) {
      const frac = 0.44 + li * 0.24;
      const lx = sx + windSway * frac;
      const ly = groundY - 62 * frac;
      for (const side of [-1, 1] as const) {
        ctx.fillStyle = side > 0 ? "#4ADE80" : "#16A34A";
        ctx.beginPath();
        ctx.ellipse(lx + side * 8, ly, 8.5, 3.8, side * -0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Windbreak stones rising smoothly
    for (let i = 0; i < 3; i++) {
      const st = smoothstep(clamp01(calm01 * 1.35 - i * 0.16));
      if (st <= 0.02) continue;
      ctx.fillStyle = "#94A3B8";
      ctx.beginPath();
      ctx.ellipse(sx - inst.facing * (18 - i * 8), groundY - (5 + i * 5) * st, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (calm01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const gr = 56 + calm01 * 64;
      const sg = ctx.createRadialGradient(sx, groundY - 36, 4, sx, groundY - 36, gr);
      sg.addColorStop(0, `rgba(187, 247, 208, ${(0.38 * calm01).toFixed(3)})`);
      sg.addColorStop(0.55, `rgba(74, 222, 128, ${(0.15 * calm01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, groundY - 36, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "draw_well_pulley_barakah") {
    const lift01 = smoothstep(clamp01((p - 0.36) / 0.44));
    const wx = cx + 82;
    ctx.save();
    // Carved stone wellhead & pulley beam
    ctx.fillStyle = "#4A5260";
    ctx.strokeStyle = "rgba(255, 240, 198, 0.48)";
    ctx.lineWidth = 2;
    ctx.fillRect(wx - 34, groundY - 52, 68, 52);
    ctx.strokeRect(wx - 34, groundY - 52, 68, 52);

    ctx.strokeStyle = "#9C7644";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx - 28, groundY - 52);
    ctx.lineTo(wx - 28, groundY - 148);
    ctx.quadraticCurveTo(wx, groundY - 172, wx + 28, groundY - 148);
    ctx.lineTo(wx + 28, groundY - 52);
    ctx.stroke();

    // Rising brass bucket & turquoise barakah shimmer
    const bucketY = lerp(groundY - 42, groundY - 88, lift01);
    ctx.strokeStyle = "#D4B172";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(wx, groundY - 156);
    ctx.lineTo(wx, bucketY - 14);
    ctx.stroke();

    ctx.fillStyle = "#D9A441";
    ctx.beginPath();
    ctx.roundRect(wx - 14, bucketY - 14, 28, 26, 4);
    ctx.fill();

    if (lift01 > 0.14) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowA = smoothstep((lift01 - 0.14) / 0.65);
      const wg = ctx.createRadialGradient(wx, bucketY - 10, 4, wx, bucketY - 10, 88);
      wg.addColorStop(0, `rgba(180, 246, 255, ${(0.58 * glowA).toFixed(3)})`);
      wg.addColorStop(0.55, `rgba(110, 212, 238, ${(0.24 * glowA).toFixed(3)})`);
      wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx, bucketY - 10, 88, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "hang_sanctuary_qandil") {
    const hook01 = smoothstep(clamp01((p - 0.34) / 0.30));
    const qx = cx + 52 + Math.sin(tSec * 2.2) * 8 * hook01;
    const qy = lerp(groundY - 142, groundY - 216, hook01);
    ctx.save();
    // Arch chain & pierced brass qandil
    ctx.strokeStyle = "#C99A3B";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + 52, groundY - 310);
    ctx.lineTo(qx, qy - 18);
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + 86 * hook01;
    const qg = ctx.createRadialGradient(qx, qy, 4, qx, qy, glowR);
    qg.addColorStop(0, `rgba(255, 250, 214, ${(0.68 * (0.4 + 0.6 * hook01)).toFixed(3)})`);
    qg.addColorStop(0.5, `rgba(248, 198, 86, ${(0.28 * (0.4 + 0.6 * hook01)).toFixed(3)})`);
    qg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = qg;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#E0AC3E";
    ctx.beginPath();
    ctx.moveTo(qx, qy - 18);
    ctx.lineTo(qx + 14, qy);
    ctx.lineTo(qx, qy + 22);
    ctx.lineTo(qx - 14, qy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF7CC";
    ctx.beginPath();
    ctx.arc(qx, qy + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "measure_sadaqah_grain") {
    const pour01 = smoothstep(clamp01((p - 0.48) / 0.32));
    const bowlX = cx + 76;
    ctx.save();
    ctx.fillStyle = "#B88C4A";
    ctx.beginPath();
    ctx.arc(bowlX, groundY - 16, 26, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    if (pour01 > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(bowlX, groundY - 22, 4, bowlX, groundY - 22, 92 * pour01);
      sg.addColorStop(0, `rgba(255, 242, 174, ${(0.58 * pour01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(bowlX, groundY - 22, 92 * pour01, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 7; i++) {
        const gp = (((tSec * 1.9 + i * 0.143) % 1) + 1) % 1;
        const gx = lerp(cx + 30, bowlX, gp);
        const gy = lerp(groundY - 122, groundY - 20, gp * gp);
        const ga = Math.sin(gp * Math.PI) * pour01 * 0.9;
        ctx.fillStyle = `rgba(255, 224, 114, ${ga.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (choreography === "guard_lantern_in_gale") {
    const steady01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 44;
    const ly = groundY - 124;
    ctx.save();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + 78 * steady01;
    const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, glowR);
    lg.addColorStop(0, `rgba(255, 250, 212, ${(0.64 * (0.45 + 0.55 * steady01)).toFixed(3)})`);
    lg.addColorStop(0.52, `rgba(248, 198, 88, ${(0.26 * (0.45 + 0.55 * steady01)).toFixed(3)})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#E0AC3E";
    ctx.strokeStyle = "#FFF7D6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx - 13, ly - 18, 26, 34, 5);
    ctx.fill();
    ctx.stroke();

    // Swirling wind streaks deflected gracefully above the shielded lantern
    for (let i = 0; i < 4; i++) {
      const wp = (((tSec * 1.6 + i * 0.25) % 1) + 1) % 1;
      const wx = lx + 128 - wp * 116;
      const wy = ly - 32 + i * 18;
      const wa = Math.sin(wp * Math.PI) * 0.42;
      ctx.strokeStyle = `rgba(186, 218, 255, ${wa.toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx - 28, wy - 14, wx - 56, wy - 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "fold_sajjadah_shukr") {
    const fold01 = smoothstep(clamp01((p - 0.36) / 0.30));
    const lift01 = smoothstep(clamp01((p - 0.66) / 0.24));
    const mx = lerp(cx + 34, cx + 10, lift01);
    const my = lerp(groundY - 6, groundY - 122, lift01);
    const mw = lerp(96, 40, fold01);
    const mh = lerp(12, 26, fold01);
    ctx.save();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + 68 * lift01;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, glowR);
    mg.addColorStop(0, `rgba(255, 248, 214, ${(0.52 * (0.35 + 0.65 * lift01)).toFixed(3)})`);
    mg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.22 * (0.35 + 0.65 * lift01)).toFixed(3)})`);
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#16594D";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(mx - mw * 0.5, my - mh * 0.5, mw, mh, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "light_tiered_courtyard_lanterns") {
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const sx = cx + 38 + s * 34;
      const sh = 28 + s * 28;
      const sy = groundY - sh;
      ctx.fillStyle = "#3A4658";
      ctx.strokeStyle = "#D4A84B";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(sx - 18, sy, 36, sh, 4);
      ctx.fill();
      ctx.stroke();

      const lit01 = smoothstep(clamp01((p - (0.32 + s * 0.18)) / 0.24));
      if (lit01 > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const lr = 24 + 44 * lit01;
        const lg = ctx.createRadialGradient(sx, sy - 16, 2, sx, sy - 16, lr);
        lg.addColorStop(0, `rgba(255, 250, 214, ${(0.72 * lit01).toFixed(3)})`);
        lg.addColorStop(0.55, `rgba(248, 198, 86, ${(0.30 * lit01).toFixed(3)})`);
        lg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(sx, sy - 16, lr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = "#D9A43D";
      ctx.strokeStyle = "#FFF5D6";
      ctx.beginPath();
      ctx.roundRect(sx - 9, sy - 26, 18, 24, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "unseal_covenant_parchment") {
    const open01 = smoothstep(clamp01((p - 0.34) / 0.42));
    const sx = cx + 28;
    const sy = groundY - 126;
    const sw = lerp(22, 86, open01);
    ctx.save();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const rg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 52 + 72 * open01);
    rg.addColorStop(0, `rgba(255, 248, 212, ${(0.56 * (0.3 + 0.7 * open01)).toFixed(3)})`);
    rg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.24 * open01).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy, 52 + 72 * open01, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#F5E8CA";
    ctx.strokeStyle = "#D4A23B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sx - sw * 0.5, sy - 24, sw, 48, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "rinse_fountain_serenity") {
    const splash01 = smoothstep(clamp01((p - 0.34) / 0.40));
    const fx = cx + 52;
    const fy = groundY;
    ctx.save();
    ctx.fillStyle = "#5B6B7C";
    ctx.strokeStyle = "#E8D5A8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(fx - 22, fy - 70, 44, 70, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(fx - 44, fy - 98, 88, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(125, 234, 232, 0.78)";
    ctx.beginPath();
    ctx.ellipse(fx, fy - 96, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (splash01 > 0.04) {
      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 1.9 + i * 0.167) % 1) + 1) % 1;
        const ds = Math.sin(dp * Math.PI);
        const dx = fx + (i - 2.5) * 14;
        const dy = fy - 102 - ds * 38;
        ctx.fillStyle = `rgba(216, 252, 250, ${(ds * ds * splash01 * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (choreography === "pour_healing_honey_vessel") {
    const pour01 = Math.sin(clamp01((p - 0.16) / 0.66) * Math.PI);
    const bowlX = cx + 44;
    const bowlY = groundY - 98;
    const jarX = cx + 62;
    const jarY = groundY - 156;
    ctx.save();
    if (pour01 > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowR = 46 + 68 * pour01;
      const bg = ctx.createRadialGradient(bowlX, bowlY - 8, 4, bowlX, bowlY - 8, glowR);
      bg.addColorStop(0, `rgba(255, 240, 156, ${(0.58 * pour01).toFixed(3)})`);
      bg.addColorStop(0.55, `rgba(245, 182, 58, ${(0.24 * pour01).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bowlX, bowlY - 8, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Carved wooden bowl
    ctx.fillStyle = "#8C5830";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bowlX - 24, bowlY - 4);
    ctx.quadraticCurveTo(bowlX, bowlY + 18, bowlX + 24, bowlY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilted clay honey jar + golden pouring ribbon
    ctx.fillStyle = "#C67C3E";
    ctx.beginPath();
    ctx.ellipse(jarX, jarY, 13, 18, -0.45 * pour01, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(255, 214, 78, ${(0.92 * pour01).toFixed(3)})`;
      ctx.lineWidth = 4.2 * pour01;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(jarX - 10, jarY + 8);
      ctx.quadraticCurveTo((jarX + bowlX) * 0.5, (jarY + bowlY) * 0.5 + 8, bowlX, bowlY - 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "plant_staff_against_gale") {
    const steady01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const sx = cx + 48;
    const topY = groundY - 216;
    ctx.save();
    ctx.strokeStyle = "#8C5A30";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx - 6, topY);
    ctx.lineTo(sx + 10, groundY - 4);
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 44 + 62 * steady01;
    const rg = ctx.createRadialGradient(sx - 6, topY, 4, sx - 6, topY, glowR);
    rg.addColorStop(0, `rgba(255, 248, 206, ${(0.56 * steady01).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx - 6, topY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < 4; i++) {
      const wp = (((tSec * 1.55 + i * 0.25) % 1) + 1) % 1;
      const wx = sx + 124 - wp * 116;
      const wy = topY + 24 + i * 28;
      const wa = Math.sin(wp * Math.PI) * 0.40;
      ctx.strokeStyle = `rgba(186, 218, 255, ${wa.toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx - 28, wy - 10, wx - 56, wy - 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "serve_dates_brass_platter") {
    const offer01 = smoothstep(clamp01((p - 0.26) / 0.50));
    const px = cx + 48 + offer01 * 18;
    const py = groundY - 126;
    ctx.save();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + 56 * offer01;
    const rg = ctx.createRadialGradient(px, py - 8, 4, px, py - 8, glowR);
    rg.addColorStop(0, `rgba(255, 244, 194, ${(0.56 * (0.35 + 0.65 * offer01)).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(px, py - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#D49E3B";
    ctx.strokeStyle = "#FFF7D6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6B3418";
    for (let di = -2; di <= 2; di++) {
      ctx.beginPath();
      ctx.ellipse(px + di * 8, py - 6 + Math.abs(di) * 1.2, 6.2, 4.0, di * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "align_qibla_stone_dial") {
    const align01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const dx = cx + 56;
    const dy = groundY - 18;
    ctx.save();
    ctx.fillStyle = "#C9BDA6";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#CFA042";
    ctx.beginPath();
    ctx.moveTo(dx - 8, dy);
    ctx.lineTo(dx + 14, dy);
    ctx.lineTo(dx + 10, dy - 26);
    ctx.closePath();
    ctx.fill();

    if (align01 > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 234, 140, ${(0.88 * align01).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(dx - 34, dy);
      ctx.lineTo(dx + 42, dy);
      ctx.stroke();

      const rg = ctx.createRadialGradient(dx, dy - 10, 4, dx, dy - 10, 42 + 68 * align01);
      rg.addColorStop(0, `rgba(255, 248, 206, ${(0.56 * align01).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(dx, dy - 10, 42 + 68 * align01, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "place_mushaf_on_rahle_reverence") {
    const place01 = smoothstep(clamp01((p - 0.24) / 0.36));
    const glow01 = smoothstep(clamp01((p - 0.44) / 0.38));
    const rx = cx + 68 * inst.facing;
    const ry = groundY - 78;
    ctx.save();
    // Carved cedar rahle X-stand
    ctx.strokeStyle = "#C99A4E";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(rx - 22, groundY - 2);
    ctx.lineTo(rx + 18, ry - 6);
    ctx.moveTo(rx + 22, groundY - 2);
    ctx.lineTo(rx - 18, ry - 6);
    ctx.stroke();

    // Mushaf transitioning from hands onto rahle & opening
    const mx = lerp(inst.sk.rHand.x + 8 * inst.facing, rx, place01);
    const my = lerp(inst.sk.rHand.y, ry - 8, place01);
    const spread = 14 + glow01 * 18;
    ctx.fillStyle = "#FEF9DF";
    ctx.strokeStyle = "#D4A146";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(mx - spread, my - 10);
    ctx.quadraticCurveTo(mx, my - 2, mx + spread, my - 10);
    ctx.lineTo(mx + spread, my + 4);
    ctx.quadraticCurveTo(mx, my + 10, mx - spread, my + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (glow01 > 0.03) {
      ctx.globalCompositeOperation = "screen";
      const gr = 74 + glow01 * 88;
      const mg = ctx.createRadialGradient(mx, my - 16, 6, mx, my - 16, gr);
      mg.addColorStop(0, `rgba(255, 250, 218, ${(0.58 * glow01).toFixed(3)})`);
      mg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.24 * glow01).toFixed(3)})`);
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my - 16, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "draw_water_from_courtyard_well") {
    const haul01 = smoothstep(clamp01((p - 0.14) / 0.58));
    const shimmer01 = smoothstep(clamp01((p - 0.54) / 0.36));
    const wx = cx + 76 * inst.facing;
    ctx.save();
    // Carved stone courtyard well curb
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1.8;
    ctx.fillRect(wx - 34, groundY - 56, 68, 56);
    ctx.strokeRect(wx - 34, groundY - 56, 68, 56);

    // Rope & rising brass water bucket
    const bucketY = lerp(groundY - 26, groundY - 76, haul01);
    ctx.strokeStyle = "#D4A146";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(inst.sk.rHand.x, inst.sk.rHand.y);
    ctx.lineTo(wx, bucketY - 10);
    ctx.stroke();

    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wx - 14, bucketY - 8);
    ctx.lineTo(wx + 14, bucketY - 8);
    ctx.lineTo(wx + 10, bucketY + 14);
    ctx.lineTo(wx - 10, bucketY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (shimmer01 > 0.03) {
      ctx.globalCompositeOperation = "screen";
      const gr = 58 + shimmer01 * 64;
      const wg = ctx.createRadialGradient(wx, bucketY - 6, 4, wx, bucketY - 6, gr);
      wg.addColorStop(0, `rgba(224, 249, 255, ${(0.54 * shimmer01).toFixed(3)})`);
      wg.addColorStop(0.5, `rgba(56, 189, 248, ${(0.22 * shimmer01).toFixed(3)})`);
      wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx, bucketY - 6, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "sweep_masjid_courtyard_dawn") {
    const clean01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const hx = inst.sk.rHand.x;
    const hy = inst.sk.rHand.y;
    const tipX = cx + (56 + Math.sin(p * Math.PI * 3.5) * 34) * inst.facing;
    const tipY = groundY - 4;
    ctx.save();
    // Wooden palm-frond courtyard sweeper handle & fan head
    ctx.strokeStyle = "#C99A4E";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(hx - 12 * inst.facing, hy - 14);
    ctx.lineTo(tipX, tipY - 8);
    ctx.stroke();

    ctx.fillStyle = "#D4A146";
    ctx.beginPath();
    ctx.moveTo(tipX - 4, tipY - 12);
    ctx.lineTo(tipX + 18 * inst.facing, tipY + 2);
    ctx.lineTo(tipX - 14 * inst.facing, tipY + 2);
    ctx.closePath();
    ctx.fill();

    // Golden dawn floor sheen emerging across swept tiles
    if (clean01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createRadialGradient(cx + 54 * inst.facing, groundY - 4, 8, cx + 54 * inst.facing, groundY - 4, 128);
      cg.addColorStop(0, `rgba(255, 248, 212, ${(0.48 * clean01).toFixed(3)})`);
      cg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 * clean01).toFixed(3)})`);
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx + 54 * inst.facing, groundY - 2, 128, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "pour_hospitality_rosewater") {
    const pour01 = smoothstep(clamp01((p - 0.30) / 0.42));
    const fx = cx + 44;
    const fy = groundY - 122;
    ctx.save();
    if (pour01 > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(fx, fy + 24, 4, fx, fy + 24, 38 + 46 * pour01);
      rg.addColorStop(0, `rgba(255, 228, 236, ${(0.56 * pour01).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.22 * pour01).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(fx, fy + 24, 38 + 46 * pour01, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Silver qumqum flask
    ctx.fillStyle = "#D8E0EC";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 14, 18, 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rosewater droplets arcing downward
    if (pour01 > 0.04) {
      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 2.1 + i * 0.167) % 1) + 1) % 1;
        const ds = Math.sin(dp * Math.PI);
        const dx = fx + 12 + dp * 26;
        const dy = fy + 6 + dp * 78;
        ctx.fillStyle = `rgba(255, 224, 234, ${(ds * ds * pour01 * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (choreography === "engrave_astrolabe_meridian") {
    const etch01 = smoothstep(clamp01((p - 0.30) / 0.44));
    const px = cx + 48;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#5C4026";
    ctx.strokeStyle = "#E2B555";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(px - 28, py - 84, 56, 84, 5);
    ctx.fill();
    ctx.stroke();

    // Glowing brass astrolabe disc
    ctx.fillStyle = "#D8A43C";
    ctx.strokeStyle = "#FFF7D6";
    ctx.beginPath();
    ctx.ellipse(px, py - 92, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (etch01 > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const sp = (((tSec * 2.0 + i * 0.2) % 1) + 1) % 1;
        const ss = Math.sin(sp * Math.PI);
        const sx = px + Math.cos(tSec * 2.2 + i * 1.5) * 18 * sp;
        const sy = py - 96 - sp * 44;
        ctx.fillStyle = `rgba(255, 246, 198, ${(ss * ss * etch01 * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "hoist_sanctuary_beacon_staff") {
    const hoist01 = smoothstep(clamp01((p - 0.26) / 0.42));
    const sx = cx + 30;
    const topY = lerp(groundY - 196, groundY - 252, hoist01);
    ctx.save();
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(sx, groundY);
    ctx.lineTo(sx, topY);
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const r = 34 + 62 * hoist01;
    const lg = ctx.createRadialGradient(sx, topY + 12, 3, sx, topY + 12, r);
    lg.addColorStop(0, `rgba(255, 250, 214, ${(0.76 * (0.3 + 0.7 * hoist01)).toFixed(3)})`);
    lg.addColorStop(0.55, `rgba(248, 198, 86, ${(0.34 * (0.3 + 0.7 * hoist01)).toFixed(3)})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(sx, topY + 12, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#F5C76B";
    ctx.strokeStyle = "#FFF8DE";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(sx - 12, topY, 24, 30, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "hang_misbaha_wall_niche") {
    const hang01 = smoothstep(clamp01((p - 0.30) / 0.42));
    const nx = cx + 56;
    const ny = groundY - 144;
    ctx.save();
    ctx.fillStyle = "#4F3520";
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(nx - 26, ny + 42);
    ctx.lineTo(nx - 26, ny - 8);
    ctx.quadraticCurveTo(nx - 26, ny - 32, nx, ny - 44);
    ctx.quadraticCurveTo(nx + 26, ny - 32, nx + 26, ny - 8);
    ctx.lineTo(nx + 26, ny + 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const sway = Math.sin(tSec * 2.2) * 5 * hang01;
    ctx.fillStyle = "#F5C76B";
    for (let i = 0; i < 8; i++) {
      const a = (i / 7) * Math.PI;
      const bx = nx + Math.cos(a) * 12 + sway * Math.sin(a);
      const by = ny - 14 + Math.sin(a) * 32;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "pour_rosewater_hospitality_ewer") {
    const pour01 = smoothstep(clamp01((p - 0.18) / 0.48));
    const bx = cx + 74 * inst.facing;
    const ex = inst.sk.rHand.x + 10 * inst.facing;
    const ey = inst.sk.rHand.y;
    ctx.save();
    // Carved marble courtyard basin
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bx - 28, groundY - 34);
    ctx.lineTo(bx + 28, groundY - 34);
    ctx.lineTo(bx + 20, groundY - 2);
    ctx.lineTo(bx - 20, groundY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long-necked copper ewer
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 11, 14, inst.facing * 0.45 * pour01, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (pour01 > 0.05) {
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 232, 236, ${(0.76 * pour01).toFixed(3)})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(ex + 12 * inst.facing, ey - 4);
      ctx.quadraticCurveTo((ex + bx) * 0.5 + 10 * inst.facing, (ey + groundY - 34) * 0.5, bx, groundY - 32);
      ctx.stroke();

      const gr = 56 + pour01 * 64;
      const rg = ctx.createRadialGradient(bx, groundY - 30, 4, bx, groundY - 30, gr);
      rg.addColorStop(0, `rgba(255, 240, 242, ${(0.50 * pour01).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(186, 242, 232, ${(0.22 * pour01).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(bx, groundY - 30, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "unroll_masjid_saff_carpet") {
    const roll01 = smoothstep(clamp01((p - 0.16) / 0.54));
    const startX = cx + 28 * inst.facing;
    const endX = startX + lerp(20, 152, roll01) * inst.facing;
    const x0 = Math.min(startX, endX);
    const w = Math.abs(endX - startX);
    ctx.save();
    // Unrolling emerald-and-gold saff runner resting cleanly on groundY
    ctx.fillStyle = "#065F46";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 1.8;
    ctx.fillRect(x0, groundY - 10, w, 10);
    ctx.strokeRect(x0, groundY - 10, w, 10);

    ctx.fillStyle = "#F5C76B";
    ctx.fillRect(x0 + 3, groundY - 6.5, Math.max(0, w - 6), 2.5);

    const rollR = lerp(12, 5, roll01);
    ctx.fillStyle = "#047857";
    ctx.beginPath();
    ctx.arc(endX, groundY - rollR, rollR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (roll01 > 0.08) {
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient((startX + endX) * 0.5, groundY - 4, 8, (startX + endX) * 0.5, groundY - 4, 130);
      sg.addColorStop(0, `rgba(255, 248, 212, ${(0.46 * roll01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse((startX + endX) * 0.5, groundY - 2, 130, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "raise_lantern_over_stone_bridge") {
    const lift01 = smoothstep(clamp01((p - 0.14) / 0.48));
    const lx = inst.sk.rHand.x + 12 * inst.facing;
    const ly = inst.sk.rHand.y + 16;
    const flicker = 0.92 + 0.08 * Math.sin(tSec * 4.8);
    ctx.save();
    // Subtle arched stone footbridge parapet behind floor line
    ctx.strokeStyle = "rgba(203, 213, 225, 0.32)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 180, groundY + 12);
    ctx.quadraticCurveTo(cx, groundY - 26, cx + 180, groundY + 12);
    ctx.stroke();

    // Raised brass bridge lantern
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly);
    ctx.quadraticCurveTo(lx, ly - 14, lx + 12, ly);
    ctx.lineTo(lx + 9, ly + 22);
    ctx.lineTo(lx - 9, ly + 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.globalCompositeOperation = "screen";
    const gr = (74 + lift01 * 86) * flicker;
    const lg = ctx.createRadialGradient(lx, ly + 10, 4, lx, ly + 10, gr);
    lg.addColorStop(0, `rgba(255, 250, 218, ${(0.62 + lift01 * 0.18).toFixed(3)})`);
    lg.addColorStop(0.45, "rgba(245, 199, 107, 0.28)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly + 10, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (choreography === "align_celestial_astrolabe") {
    const glow01 = smoothstep(clamp01((p - 0.30) / 0.54));
    const axp = cx + 26;
    const ayp = groundY - 215 - glow01 * 28;
    const rot = p * Math.PI * 1.15 + Math.sin(tSec * 1.2) * 0.08;
    ctx.save();
    const g = ctx.createRadialGradient(axp, ayp, 4, axp, ayp, 54 + glow01 * 48);
    g.addColorStop(0, `rgba(255, 246, 206, ${(0.35 + glow01 * 0.42).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 + glow01 * 0.22).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(axp, ayp, 54 + glow01 * 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#F5C76B";
    ctx.fillStyle = "#18283C";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(axp, ayp, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.translate(axp, ayp);
    ctx.rotate(rot);
    ctx.strokeStyle = "#FFF1B8";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, -5, 13, 0, Math.PI * 2);
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "tend_courtyard_jasmine_ewer") {
    const pourEnv = Math.sin(clamp01((p - 0.34) / 0.44) * Math.PI);
    const bloom01 = smoothstep(clamp01((p - 0.48) / 0.42));
    const px = cx + 56;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#C9C0AF";
    ctx.strokeStyle = "#E8D5A8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(px - 38, py - 54, 76, 54, 6);
    ctx.fill();
    ctx.stroke();

    for (let i = -2; i <= 2; i++) {
      const bx = px + i * 14;
      const by = py - 60 - (2 - Math.abs(i)) * 8;
      ctx.fillStyle = "#1F7A54";
      ctx.beginPath();
      ctx.ellipse(bx, by, 12, 7, i * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 252, 236, ${(0.55 + bloom01 * 0.44).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by - 7, 3.0 + bloom01 * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (pourEnv > 0.04) {
      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 2.1 + i * 0.167) % 1) + 1) % 1;
        const dSin = Math.sin(dp * Math.PI);
        const dx = lerp(cx + 12, px + (i - 2.5) * 6, dp);
        const dy = lerp(groundY - 148, py - 62, dp * dp);
        ctx.fillStyle = `rgba(196, 248, 255, ${(dSin * dSin * pourEnv * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (choreography === "balance_just_mizan_scales") {
    const settle01 = smoothstep(clamp01((p - 0.34) / 0.52));
    const tiltRad = Math.sin(p * Math.PI * 3.0) * 0.24 * (1 - settle01);
    const sx = cx + 30;
    const sy = groundY - 210;
    const halfW = 42;
    const dx = Math.cos(tiltRad) * halfW;
    const dy = Math.sin(tiltRad) * halfW;
    ctx.save();
    if (settle01 > 0.1) {
      const g = ctx.createRadialGradient(sx, sy + 18, 4, sx, sy + 18, 52 + settle01 * 48);
      g.addColorStop(0, `rgba(255, 248, 212, ${(0.38 * settle01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy + 18, 52 + settle01 * 48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 16);
    ctx.lineTo(sx, sy + 6);
    ctx.moveTo(sx - dx, sy + 4 - dy);
    ctx.lineTo(sx + dx, sy + 4 + dy);
    ctx.stroke();

    for (const side of [-1, 1]) {
      const bx = sx + side * dx;
      const by = sy + 4 + side * dy;
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 13, by + 34);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 13, by + 34);
      ctx.stroke();
      ctx.fillStyle = "#F5C76B";
      ctx.beginPath();
      ctx.arc(bx, by + 34, 14, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "plant_sadaqah_olive_sapling") {
    const grow01 = smoothstep(clamp01((p - 0.36) / 0.52));
    const tx = cx + 52;
    const ty = groundY;
    const stemH = 26 + grow01 * 62;
    ctx.save();
    ctx.fillStyle = "#BEB5A4";
    ctx.strokeStyle = "#E8D5A8";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(tx - 40, ty - 28, 80, 28, 5);
    ctx.fill();
    ctx.stroke();

    const g = ctx.createRadialGradient(tx, ty - 64, 4, tx, ty - 64, 42 + grow01 * 56);
    g.addColorStop(0, `rgba(255, 248, 214, ${(0.28 + grow01 * 0.38).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(52, 211, 153, ${(0.12 + grow01 * 0.18).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty - 64, 42 + grow01 * 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#8B5E34";
    ctx.lineWidth = 4.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty - 28);
    ctx.lineTo(tx, ty - 28 - stemH);
    ctx.stroke();

    for (const side of [-1, 1]) {
      ctx.fillStyle = "#2FA875";
      ctx.beginPath();
      ctx.ellipse(tx + side * 14 * (0.4 + 0.6 * grow01), ty - 28 - stemH * 0.68, 14 * (0.4 + 0.6 * grow01), 6, side * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(tx + side * 11 * (0.4 + 0.6 * grow01), ty - 28 - stemH * 0.92, 12 * (0.4 + 0.6 * grow01), 5, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "unroll_mosque_saff_runner") {
    const unroll01 = smoothstep(clamp01((p - 0.24) / 0.50));
    const startX = cx - 22;
    const len = 36 + unroll01 * 172;
    ctx.save();
    ctx.fillStyle = "#146C55";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(startX, groundY + 2);
    ctx.lineTo(startX + len, groundY + 2);
    ctx.lineTo(startX + len - 10, groundY - 16);
    ctx.lineTo(startX - 6, groundY - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const rollR = 13 - 7 * unroll01;
    if (rollR > 2.5) {
      ctx.fillStyle = "#1C8C6E";
      ctx.beginPath();
      ctx.ellipse(startX + len, groundY - rollR, rollR * 0.85, rollR, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "hoist_cistern_water_bucket") {
    const lift01 = smoothstep(clamp01((p - 0.22) / 0.58));
    const wx = cx + 64;
    const wheelY = groundY - 186;
    const bucketY = lerp(groundY - 58, groundY - 118, lift01);
    ctx.save();
    ctx.fillStyle = "#5B6472";
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(wx - 38, groundY - 62, 76, 62, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#A97542";
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(wx - 28, groundY - 62);
    ctx.lineTo(wx - 28, wheelY);
    ctx.lineTo(wx + 28, wheelY);
    ctx.lineTo(wx + 28, groundY - 62);
    ctx.stroke();

    ctx.strokeStyle = "#F5D992";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(wx, wheelY);
    ctx.lineTo(wx, bucketY - 14);
    ctx.stroke();

    ctx.fillStyle = "#C97A42";
    ctx.strokeStyle = "#FFF4CC";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(wx - 14, bucketY - 14, 28, 26, 5);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 4; i++) {
      const dp = (((tSec * 1.6 + i * 0.25) % 1) + 1) % 1;
      const ds = Math.sin(dp * Math.PI);
      ctx.fillStyle = `rgba(176, 238, 255, ${(ds * ds * (0.3 + 0.7 * lift01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(wx + (i - 1.5) * 8, bucketY + 14 + dp * 42, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  if (choreography === "arrange_scholar_codices_desk") {
    const place01 = smoothstep(clamp01((p - 0.28) / 0.46));
    const dx = cx + 56;
    ctx.save();
    ctx.fillStyle = "#6F4424";
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(dx - 32, groundY - 102, 64, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(dx - 10, groundY - 90, 20, 90, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1D5E4C";
    ctx.beginPath();
    ctx.roundRect(dx - 24, groundY - 114, 48, 11, 3);
    ctx.fill();
    ctx.stroke();

    const topY = lerp(groundY - 156, groundY - 126, place01);
    ctx.fillStyle = "#D9A438";
    ctx.beginPath();
    ctx.roundRect(dx - 22, topY, 44, 11, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "polish_mihrab_brass_qandil") {
    const gleam01 = smoothstep(clamp01((p - 0.28) / 0.56));
    const flicker = 0.90 + 0.10 * Math.sin(tSec * 4.2);
    const qx = cx + 28;
    const qy = groundY - 210 - gleam01 * 18;
    ctx.save();
    const g = ctx.createRadialGradient(qx, qy, 4, qx, qy, (46 + gleam01 * 72) * flicker);
    g.addColorStop(0, `rgba(255, 250, 218, ${(0.32 + gleam01 * 0.48).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 + gleam01 * 0.24).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, (46 + gleam01 * 72) * flicker, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(qx, qy - 110);
    ctx.lineTo(qx, qy - 22);
    ctx.stroke();

    ctx.fillStyle = "#EAB348";
    ctx.strokeStyle = "#FFF8DC";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(qx - 22, qy - 12);
    ctx.quadraticCurveTo(qx - 26, qy + 18, qx, qy + 26);
    ctx.quadraticCurveTo(qx + 26, qy + 18, qx + 22, qy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.ellipse(qx - 7, qy + 2, 5 + gleam01 * 4, 3 + gleam01 * 2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "lift_sadaqah_grain_sacks") {
    const lift01 = smoothstep(clamp01((p - 0.30) / 0.44));
    const glow01 = smoothstep(clamp01((p - 0.56) / 0.36));
    const px = cx + 56;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#8C5D34";
    ctx.strokeStyle = "#E8D5A8";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(px - 44, py - 18, 88, 18, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#C7A672";
    ctx.beginPath();
    ctx.roundRect(px - 34, py - 52, 68, 34, 12);
    ctx.fill();
    ctx.stroke();

    const sy = lerp(py - 36, py - 74, lift01);
    const sx = lerp(cx + 12, px, lift01);
    if (glow01 > 0.05) {
      const g = ctx.createRadialGradient(px, py - 74, 4, px, py - 74, 46 + glow01 * 56);
      g.addColorStop(0, `rgba(255, 248, 214, ${(0.34 * glow01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py - 74, 46 + glow01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#DCBC89";
    ctx.beginPath();
    ctx.ellipse(sx, sy, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "lower_water_basin_lantern") {
    const float01 = smoothstep(clamp01((p - 0.36) / 0.44));
    const bob = Math.sin(tSec * 2.5) * 2.2 * float01;
    const bx = cx + 58;
    const by = groundY;
    ctx.save();
    ctx.fillStyle = "#D4CEBF";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx - 56, by - 28, 112, 28, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2A7A8C";
    ctx.beginPath();
    ctx.ellipse(bx, by - 28, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (float01 > 0.05) {
      for (let i = 0; i < 3; i++) {
        const rp = (((tSec * 0.85 + i * 0.333) % 1) + 1) % 1;
        const rEnv = Math.sin(rp * Math.PI);
        ctx.strokeStyle = `rgba(255, 245, 204, ${(0.72 * rEnv * rEnv * float01).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(bx, by - 28, 12 + rp * 34, 3 + rp * 8.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const lx = lerp(cx + 18, bx, float01);
    const ly = lerp(by - 92, by - 32 + bob, float01);
    const g = ctx.createRadialGradient(lx, ly - 8, 3, lx, ly - 8, 36 + float01 * 52);
    g.addColorStop(0, `rgba(255, 250, 214, ${(0.44 + float01 * 0.40).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 + float01 * 0.20).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly - 8, 36 + float01 * 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#E4B85B";
    ctx.beginPath();
    ctx.arc(lx, ly, 15, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.ellipse(lx, ly - 8, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "draft_arch_geometry_dividers") {
    const trace01 = smoothstep(clamp01((p - 0.28) / 0.56));
    const sx = cx + 52;
    const sy = groundY;
    ctx.save();
    ctx.fillStyle = "#CBC4B5";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sx - 48, sy - 64, 96, 64, 7);
    ctx.fill();
    ctx.stroke();

    if (trace01 > 0.04) {
      const archR = 46;
      const archOff = 17;
      const beta = Math.acos(archOff / archR);
      const sweep = trace01 * beta;
      const baseY = sy - 10;
      const g = ctx.createRadialGradient(sx, sy - 34, 4, sx, sy - 34, 38 + trace01 * 54);
      g.addColorStop(0, `rgba(255, 248, 214, ${(0.34 * trace01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy - 34, 38 + trace01 * 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FFE69C";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(sx + archOff, baseY, archR, Math.PI, Math.PI + sweep, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - archOff, baseY, archR, 0, -sweep, true);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "carve_cedar_mihrab_lattice") {
    const carve01 = smoothstep(clamp01((p - 0.30) / 0.56));
    const px = cx + 56;
    const py = groundY;
    ctx.save();
    // Carved cedar panel on trestle
    ctx.fillStyle = "#6B4226";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(px - 32, py - 156, 64, 92, 8);
    ctx.fill();
    ctx.stroke();

    const g = ctx.createRadialGradient(px, py - 110, 4, px, py - 110, 38 + carve01 * 52);
    g.addColorStop(0, `rgba(255, 246, 206, ${(0.24 + carve01 * 0.42).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py - 110, 38 + carve01 * 52, 0, Math.PI * 2);
    ctx.fill();

    // Illuminated 8-point cedar mihrab star
    ctx.strokeStyle = "#FFE79A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8 + tSec * 0.14;
      const rad = i % 2 === 0 ? 22 * (0.55 + 0.45 * carve01) : 12 * (0.55 + 0.45 * carve01);
      const sx = px + Math.cos(ang) * rad;
      const sy = py - 110 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "pour_saffron_hospitality_tea") {
    const pourEnv = Math.sin(clamp01((p - 0.30) / 0.44) * Math.PI);
    const tx = cx + 52;
    const ty = groundY;
    ctx.save();
    ctx.fillStyle = "#5A3820";
    ctx.strokeStyle = "#E8C476";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(tx - 32, ty - 72, 64, 72, 6);
    ctx.fill();
    ctx.stroke();

    // Brass samovar & amber tea cup
    ctx.fillStyle = "#D9A441";
    ctx.beginPath();
    ctx.ellipse(tx + 10, ty - 102, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.roundRect(tx - 20, ty - 90, 16, 18, 3);
    ctx.fill();
    ctx.stroke();

    if (pourEnv > 0.04) {
      ctx.strokeStyle = `rgba(255, 218, 102, ${(pourEnv * 0.92).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(tx - 4, ty - 100);
      ctx.quadraticCurveTo(tx - 10, ty - 98, tx - 12, ty - 84);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const u = (((tSec * 0.85 + i * 0.25) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(255, 250, 232, ${(sU * sU * 0.62).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(tx - 12 + Math.sin(tSec * 2 + i) * 7, ty - 96 - u * 44, 3.2 + u * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "tend_marble_shadirvan_water") {
    const rip01 = smoothstep(clamp01((p - 0.28) / 0.56));
    const fx = cx + 54;
    const fy = groundY;
    ctx.save();
    ctx.fillStyle = "#DDD7C9";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(fx - 44, fy - 54, 88, 54, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.ellipse(fx, fy - 52, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 0.90 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(224, 252, 255, ${(sU * sU * (0.42 + 0.48 * rip01)).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(fx, fy - 52, 10 + u * 30, 3 + u * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "present_orphan_sadaqah_parcel") {
    const lift01 = smoothstep(clamp01((p - 0.62) / 0.30));
    const bx = lerp(cx + 50, cx + 62, lift01);
    const by = lerp(groundY - 24, groundY - 126, lift01);
    ctx.save();
    const g = ctx.createRadialGradient(bx, by, 4, bx, by, 42 + lift01 * 54);
    g.addColorStop(0, `rgba(255, 248, 212, ${(0.24 + lift01 * 0.44).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, 42 + lift01 * 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#E7D5B4";
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(bx - 24, by - 16, 48, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by - 16);
    ctx.lineTo(bx, by + 16);
    ctx.moveTo(bx - 24, by);
    ctx.lineTo(bx + 24, by);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "unfurl_sanctuary_geometric_banner") {
    const unfurl01 = smoothstep(clamp01((p - 0.24) / 0.48));
    const bx = cx + 62;
    const topY = groundY - 210;
    const h = 28 + unfurl01 * 124;
    const sway = Math.sin(tSec * 2.1) * 4 * unfurl01;
    ctx.save();
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 4.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 32, topY);
    ctx.lineTo(bx + 32, topY);
    ctx.stroke();

    ctx.fillStyle = "#146C55";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx - 24, topY + 2);
    ctx.lineTo(bx + 24, topY + 2);
    ctx.lineTo(bx + 22 + sway, topY + h - 14);
    ctx.lineTo(bx + sway, topY + h + 6);
    ctx.lineTo(bx - 22 + sway, topY + h - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "pour_zamzam_copper_ewer_cup") {
    const pour01 = Math.sin(clamp01((p - 0.24) / 0.56) * Math.PI);
    const cupX = cx + 66;
    const cupY = groundY - 56;
    ctx.save();
    ctx.fillStyle = "#8C93A0";
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cupX - 24, groundY - 42, 48, 42, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#D9A438";
    ctx.beginPath();
    ctx.roundRect(cupX - 12, cupY - 12, 24, 24, 5);
    ctx.fill();
    ctx.stroke();

    if (pour01 > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(176, 244, 255, ${(0.84 * pour01).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cupX - 38, cupY - 68);
      ctx.quadraticCurveTo(cupX - 14, cupY - 36, cupX, cupY - 12);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "align_marble_qibla_compass") {
    const align01 = smoothstep(clamp01((p - 0.24) / 0.52));
    const px = cx + 64;
    const topY = groundY - 102;
    ctx.save();
    ctx.fillStyle = "#D8D4C8";
    ctx.strokeStyle = "#E5B44A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(px - 22, topY, 44, 102, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#D9A438";
    ctx.beginPath();
    ctx.ellipse(px, topY - 4, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (align01 > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createLinearGradient(px, topY - 6, px, topY - 168);
      rg.addColorStop(0, `rgba(255, 246, 204, ${(0.68 * align01).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(px - 18, topY - 168, 36, 162);
      ctx.restore();
    }
    ctx.restore();
  }

  if (choreography === "serve_imaret_charity_bowl") {
    const pour01 = smoothstep(clamp01((p - 0.42) / 0.40));
    const tx = cx + 56;
    const ty = groundY;
    ctx.save();
    // Copper Imaret charity cauldron & warm ember halo
    const g = ctx.createRadialGradient(tx, ty - 42, 4, tx, ty - 42, 68 + pour01 * 28);
    g.addColorStop(0, `rgba(255, 224, 140, ${(0.32 + 0.28 * pour01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty - 42, 68 + pour01 * 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#B86B35";
    ctx.strokeStyle = "#F5D27B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(tx, ty - 34, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#E8B64A";
    ctx.beginPath();
    ctx.ellipse(tx, ty - 50, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising C∞ steam threads
    for (let i = 0; i < 3; i++) {
      const loop = (((tSec * 0.52 + i * 0.333) % 1) + 1) % 1;
      const env = Math.sin(loop * Math.PI);
      const sx = tx + (i - 1) * 14 + Math.sin(tSec * 2.0 + i) * 6;
      const sy = ty - 56 - loop * 58;
      ctx.strokeStyle = `rgba(255, 248, 224, ${(0.48 * env * env).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 12);
      ctx.quadraticCurveTo(sx + 6, sy, sx - 4, sy - 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "calibrate_clepsydra_timepiece") {
    const align01 = smoothstep(clamp01((p - 0.32) / 0.54));
    const tx = cx + 56;
    const ty = groundY;
    ctx.save();
    // Carved pedestal & brass clepsydra frame
    ctx.fillStyle = "#B8B0A0";
    ctx.strokeStyle = "#E8D5A8";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(tx - 26, ty - 56, 52, 56, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#32B4C6";
    ctx.beginPath();
    ctx.ellipse(tx, ty - 62, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#E2B149";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(tx - 22, ty - 62);
    ctx.lineTo(tx - 22, ty - 134);
    ctx.moveTo(tx + 22, ty - 62);
    ctx.lineTo(tx + 22, ty - 134);
    ctx.stroke();

    const dialY = ty - 138;
    ctx.fillStyle = "#D4A344";
    ctx.beginPath();
    ctx.arc(tx, dialY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const ang = -Math.PI * 0.5 + align01 * Math.PI * 0.85;
    ctx.strokeStyle = "#FFF8DC";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tx, dialY);
    ctx.lineTo(tx + Math.cos(ang) * 16, dialY + Math.sin(ang) * 16);
    ctx.stroke();

    // Falling water drop
    const loop = (((tSec * 1.1) % 1) + 1) % 1;
    const env = Math.sin(loop * Math.PI);
    ctx.fillStyle = `rgba(186, 248, 255, ${(0.88 * env * env).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(tx, dialY + 22 + loop * 52, 3.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "carve_geometric_cedar_rosette") {
    const rev01 = smoothstep(clamp01((p - 0.30) / 0.56));
    const tx = cx + 56;
    const ty = groundY;
    ctx.save();
    ctx.strokeStyle = "#6E4726";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(tx - 22, ty);
    ctx.lineTo(tx - 8, ty - 134);
    ctx.moveTo(tx + 22, ty);
    ctx.lineTo(tx + 8, ty - 134);
    ctx.stroke();

    ctx.fillStyle = "#8C582E";
    ctx.strokeStyle = "#E8C884";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(tx - 32, ty - 128, 64, 76, 5);
    ctx.fill();
    ctx.stroke();

    const starY = ty - 90;
    const r = 12 + rev01 * 14;
    const g = ctx.createRadialGradient(tx, starY, 3, tx, starY, 26 + rev01 * 32);
    g.addColorStop(0, `rgba(255, 240, 170, ${(0.24 + 0.42 * rev01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, starY, 26 + rev01 * 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(tx, starY);
    ctx.strokeStyle = "#FFF3C4";
    ctx.lineWidth = 2.2;
    for (let sq = 0; sq < 2; sq++) {
      ctx.save();
      ctx.rotate(sq * (Math.PI / 4));
      ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  if (choreography === "prepare_iftar_lantern_table") {
    const glow01 = smoothstep(clamp01((p - 0.34) / 0.50));
    const tx = cx + 56;
    const ty = groundY;
    ctx.save();
    ctx.fillStyle = "#C2B6A3";
    ctx.strokeStyle = "#E8D5A8";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(tx - 38, ty - 52, 76, 52, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#E2B149";
    ctx.beginPath();
    ctx.ellipse(tx, ty - 55, 32, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm Maghrib fanous beacon on the Iftar tray
    const lampX = tx + 14;
    const lampY = ty - 72;
    const gR = 38 + glow01 * 48 + Math.sin(tSec * 3.1) * 5;
    const lg = ctx.createRadialGradient(lampX, lampY, 3, lampX, lampY, gR);
    lg.addColorStop(0, `rgba(255, 246, 198, ${(0.42 + 0.36 * glow01).toFixed(3)})`);
    lg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 + 0.20 * glow01).toFixed(3)})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lampX, lampY, gR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.roundRect(lampX - 7, lampY - 10, 14, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Dates bowl
    ctx.fillStyle = "#7A3D20";
    ctx.beginPath();
    ctx.ellipse(tx - 13, ty - 62, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "carve_cedar_lattice_arch") {
    const carve01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 52;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#6B4226";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(px - 34, py - 118, 68, 92, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#4E2E18";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(px - 26, py - 26);
    ctx.lineTo(px - 30, py);
    ctx.moveTo(px + 26, py - 26);
    ctx.lineTo(px + 30, py);
    ctx.stroke();

    if (carve01 > 0.05) {
      const g = ctx.createRadialGradient(px, py - 74, 4, px, py - 74, 44 + carve01 * 56);
      g.addColorStop(0, `rgba(255, 248, 214, ${(0.38 * carve01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py - 74, 44 + carve01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = `rgba(255, 236, 172, ${(0.40 + carve01 * 0.55).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    for (let row = 0; row < 3; row++) {
      const cy = py - 98 + row * 24;
      ctx.beginPath();
      ctx.moveTo(px, cy - 10);
      ctx.lineTo(px + 18, cy);
      ctx.lineTo(px, cy + 10);
      ctx.lineTo(px - 18, cy);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "fill_sanctuary_oil_cruet") {
    const pourEnv = Math.sin(clamp01((p - 0.30) / 0.48) * Math.PI);
    const glow01 = smoothstep(clamp01((p - 0.34) / 0.54));
    const lx = cx + 72;
    const ly = groundY - 146;
    ctx.save();
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 36 + glow01 * 58);
    g.addColorStop(0, `rgba(255, 250, 214, ${(0.36 + glow01 * 0.48).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 + glow01 * 0.22).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 36 + glow01 * 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 94);
    ctx.lineTo(lx, ly - 16);
    ctx.stroke();

    ctx.fillStyle = "#EAB348";
    ctx.beginPath();
    ctx.arc(lx, ly, 18, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    if (pourEnv > 0.06) {
      ctx.strokeStyle = `rgba(255, 236, 152, ${(0.88 * pourEnv).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + 42, ly - 24);
      ctx.quadraticCurveTo(lx - 10, ly - 18, lx, ly - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "hang_sabil_water_skin") {
    const hang01 = smoothstep(clamp01((p - 0.34) / 0.44));
    const tx = cx + 52;
    const ty = groundY;
    const sway = Math.sin(tSec * 2.1) * 4 * hang01;
    ctx.save();
    ctx.strokeStyle = "#8C5428";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx - 34, ty);
    ctx.lineTo(tx, ty - 146);
    ctx.lineTo(tx + 34, ty);
    ctx.stroke();

    const sx = lerp(cx + 12, tx + sway, hang01);
    const sy = lerp(ty - 92, ty - 102, hang01);
    if (hang01 > 0.06) {
      const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 34 + hang01 * 48);
      g.addColorStop(0, `rgba(186, 240, 255, ${(0.34 * hang01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 34 + hang01 * 48, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#9A5B32";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 18, 28, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "unroll_kufic_manuscript_desk") {
    const unfurl01 = smoothstep(clamp01((p - 0.28) / 0.52));
    const dx = cx + 50;
    const dy = groundY - 82;
    ctx.save();
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(dx, dy + 8);
    ctx.lineTo(dx, groundY);
    ctx.moveTo(dx - 24, groundY);
    ctx.lineTo(dx + 24, groundY);
    ctx.stroke();

    const halfW = 16 + unfurl01 * 32;
    if (unfurl01 > 0.05) {
      const g = ctx.createRadialGradient(dx, dy - 10, 4, dx, dy - 10, 38 + unfurl01 * 56);
      g.addColorStop(0, `rgba(255, 250, 216, ${(0.40 * unfurl01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(dx, dy - 10, 38 + unfurl01 * 56, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#FCF4DF";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(dx - halfW, dy - 18, halfW * 2, 26, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#D49B35";
    for (const rx of [dx - halfW, dx + halfW]) {
      ctx.beginPath();
      ctx.roundRect(rx - 4, dy - 22, 8, 34, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "polish_mihrab_candelabra") {
    const glow01 = smoothstep(clamp01((p - 0.24) / 0.58));
    const sx = cx + 56;
    const sy = groundY;
    const topY = sy - 174;
    ctx.save();
    const g = ctx.createRadialGradient(sx, topY - 10, 4, sx, topY - 10, 48 + glow01 * 64);
    g.addColorStop(0, `rgba(255, 250, 218, ${(0.32 + glow01 * 0.48).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 + glow01 * 0.22).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, topY - 10, 48 + glow01 * 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(sx - 24, sy);
    ctx.lineTo(sx - 12, sy - 24);
    ctx.lineTo(sx + 12, sy - 24);
    ctx.lineTo(sx + 24, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(sx - 6, topY + 12, 12, 138, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, topY + 12, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFF7DF";
    ctx.beginPath();
    ctx.roundRect(sx - 6, topY - 14, 12, 26, 3);
    ctx.fill();
    const fl = Math.sin(tSec * 4.4) * 2.5;
    ctx.fillStyle = "#FFE58F";
    ctx.beginPath();
    ctx.moveTo(sx, topY - 14);
    ctx.quadraticCurveTo(sx - 7, topY - 24, sx + fl, topY - 35);
    ctx.quadraticCurveTo(sx + 7, topY - 24, sx, topY - 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "align_qibla_stone_sundial") {
    const align01 = smoothstep(clamp01((p - 0.36) / 0.50));
    const dx = cx + 56;
    const fy = groundY;
    const topY = fy - 76;
    ctx.save();
    ctx.fillStyle = "#D4CBB8";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(dx - 20, topY + 6, 40, 70, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#D9A441";
    ctx.beginPath();
    ctx.ellipse(dx, topY + 6, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx - 9, topY + 6);
    ctx.lineTo(dx + 11, topY - 16);
    ctx.lineTo(dx + 9, topY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (align01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createLinearGradient(dx, topY + 4, dx + 54, topY - 110);
      rg.addColorStop(0, `rgba(255, 248, 212, ${(align01 * 0.78).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.strokeStyle = rg;
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(dx, topY + 4);
      ctx.lineTo(dx + 54, topY - 110);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "pour_amphora_garden_channel") {
    const pour01 = Math.sin(clamp01((p - 0.34) / 0.48) * Math.PI);
    const gx = cx + 56;
    const gy = groundY;
    ctx.save();
    // Carved marble Andalusian garden channel
    ctx.fillStyle = "#DCD5C7";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(gx - 42, gy - 26, 84, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.ellipse(gx, gy - 24, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta amphora tilted smoothly in hands
    const ax = cx + 18;
    const ay = gy - 118;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(0.14 + pour01 * 0.56);
    ctx.fillStyle = "#C66B3D";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(0, 6, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-6, -22, 12, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(196, 246, 255, ${(pour01 * 0.88).toFixed(3)})`;
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ax + 14, ay - 14);
      ctx.quadraticCurveTo(ax + 34, ay + 12, gx - 4, gy - 24);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 0.95 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(224, 252, 255, ${(sU * sU * (0.34 + 0.54 * pour01)).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy - 24, 8 + u * 26, 2.2 + u * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "kindle_courtyard_beacon_torch") {
    const ignite01 = smoothstep(clamp01((p - 0.34) / 0.38));
    const flicker = 0.88 + 0.12 * Math.sin(tSec * 5.2);
    const tx = cx + 62;
    const cupY = groundY - 196;
    ctx.save();
    // Brass sanctuary torch pedestal & cup
    ctx.fillStyle = "#B5832E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(tx - 20, groundY - 14, 40, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(tx - 5, cupY + 14, 10, groundY - cupY - 26, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx - 22, cupY);
    ctx.lineTo(tx + 22, cupY);
    ctx.lineTo(tx + 14, cupY + 18);
    ctx.lineTo(tx - 14, cupY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (ignite01 > 0.02) {
      const fh = (32 + 24 * ignite01) * flicker;
      ctx.globalCompositeOperation = "screen";
      const glow = ctx.createRadialGradient(tx, cupY - 22, 6, tx, cupY - 22, 74 + ignite01 * 56);
      glow.addColorStop(0, `rgba(255, 244, 198, ${(0.55 * ignite01 * flicker).toFixed(3)})`);
      glow.addColorStop(0.55, `rgba(245, 180, 62, ${(0.22 * ignite01).toFixed(3)})`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, cupY - 22, 74 + ignite01 * 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(tx, cupY - fh);
      ctx.quadraticCurveTo(tx + 18 * ignite01, cupY - fh * 0.35, tx, cupY + 2);
      ctx.quadraticCurveTo(tx - 18 * ignite01, cupY - fh * 0.35, tx, cupY - fh);
      ctx.fill();
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.moveTo(tx, cupY - fh * 0.65);
      ctx.quadraticCurveTo(tx + 9 * ignite01, cupY - fh * 0.22, tx, cupY);
      ctx.quadraticCurveTo(tx - 9 * ignite01, cupY - fh * 0.22, tx, cupY - fh * 0.65);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "carve_cedar_arch_star") {
    const carve01 = smoothstep(clamp01((p - 0.20) / 0.66));
    const bx = cx + 52;
    const beamY = groundY - 108;
    ctx.save();
    // Cedar beam trestle & carved arch beam
    ctx.strokeStyle = "#7C4D2A";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(bx - 22, beamY + 18);
    ctx.lineTo(bx - 28, groundY);
    ctx.moveTo(bx + 22, beamY + 18);
    ctx.lineTo(bx + 28, groundY);
    ctx.stroke();

    ctx.fillStyle = "#8A542C";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(bx - 36, beamY - 14, 72, 30, 5);
    ctx.fill();
    ctx.stroke();

    // Emerging 8-point geometric golden star relief
    ctx.strokeStyle = `rgba(255, 232, 146, ${(0.36 + 0.60 * carve01).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.save();
    ctx.translate(bx, beamY + 1);
    for (let sq = 0; sq < 2; sq++) {
      ctx.save();
      ctx.rotate((sq * Math.PI) / 4);
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.restore();
    }
    ctx.restore();

    for (let i = 0; i < 3; i++) {
      const sp = (((tSec * 1.4 + i * 0.333) % 1) + 1) % 1;
      const sSin = Math.sin(sp * Math.PI);
      ctx.fillStyle = `rgba(255, 240, 178, ${(sSin * sSin * (0.30 + 0.60 * carve01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx - 12 + sp * 28, beamY - 10 - sp * 34, 1.8 + 2.0 * sSin, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "pour_well_water_garden") {
    const pour01 = Math.sin(clamp01((p - 0.32) / 0.50) * Math.PI);
    const gx = cx + 58;
    const gy = groundY;
    ctx.save();
    // Limestone oasis garden trough
    ctx.fillStyle = "#D6CBB8";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(gx - 42, gy - 26, 84, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0EA5E9";
    ctx.beginPath();
    ctx.ellipse(gx, gy - 24, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Banded cedar well bucket tilted in hands
    const bx = cx + 16;
    const by = gy - 114;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(0.10 + pour01 * 0.58);
    ctx.fillStyle = "#8C5A34";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-16, -15);
    ctx.lineTo(16, -15);
    ctx.lineTo(12, 15);
    ctx.lineTo(-12, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(186, 246, 255, ${(pour01 * 0.88).toFixed(3)})`;
      ctx.lineWidth = 4.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx + 14, by - 10);
      ctx.quadraticCurveTo(bx + 36, by + 16, gx - 4, gy - 24);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 1.05 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(218, 252, 255, ${(sU * sU * (0.34 + 0.54 * pour01)).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy - 24, 8 + u * 26, 2.2 + u * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "hang_archway_star_qandil") {
    const hang01 = smoothstep(clamp01((p - 0.34) / 0.32));
    const glow01 = smoothstep(clamp01((p - 0.42) / 0.42));
    const swing = Math.sin(tSec * 2.5) * 0.10 * (0.35 + 0.65 * hang01);
    const flame = 0.86 + 0.14 * Math.sin(tSec * 4.9);
    const qx = cx + 56;
    const qy = lerp(groundY - 196, groundY - 252, hang01);
    ctx.save();
    // Sanctuary wrought-iron hook bracket
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(qx + 54, groundY - 284);
    ctx.quadraticCurveTo(qx + 22, groundY - 288, qx, groundY - 266);
    ctx.stroke();

    ctx.globalCompositeOperation = "screen";
    const hg = ctx.createRadialGradient(qx, qy + 24, 6, qx, qy + 24, (64 + glow01 * 76) * flame);
    hg.addColorStop(0, `rgba(255, 246, 200, ${(0.34 + 0.36 * glow01).toFixed(3)})`);
    hg.addColorStop(0.55, "rgba(245, 182, 62, 0.15)");
    hg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(qx, qy + 24, (64 + glow01 * 76) * flame, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(qx, qy);
    ctx.rotate(swing);
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.fillStyle = "#C4912F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-16, 14);
    ctx.quadraticCurveTo(0, -2, 16, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFF4CC";
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.lineTo(14, 14);
    ctx.lineTo(10, 40);
    ctx.lineTo(-10, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#C4912F";
    ctx.beginPath();
    ctx.moveTo(-8, 40);
    ctx.lineTo(8, 40);
    ctx.lineTo(0, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "pour_brass_ibrik_ablution") {
    const pour01 = Math.sin(clamp01((p - 0.30) / 0.52) * Math.PI);
    const bx = cx + 60;
    const by = groundY;
    ctx.save();
    // Hammered copper courtyard ablution basin
    ctx.fillStyle = "#9C5A2B";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx - 34, by - 20);
    ctx.quadraticCurveTo(bx - 26, by, bx, by);
    ctx.quadraticCurveTo(bx + 26, by, bx + 34, by - 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.ellipse(bx, by - 19, 30, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tilted carved brass ibrik
    const ex = cx + 16;
    const ey = by - 118;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(0.14 + pour01 * 0.48);
    ctx.fillStyle = "#D4A13E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(10, 4);
    ctx.quadraticCurveTo(24, -4, 26, -15);
    ctx.stroke();
    ctx.restore();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(186, 246, 255, ${(pour01 * 0.86).toFixed(3)})`;
      ctx.lineWidth = 3.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex + 26, ey - 10);
      ctx.quadraticCurveTo(ex + 44, ey + 24, bx, by - 19);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 1.02 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(220, 252, 255, ${(sU * sU * (0.34 + 0.54 * pour01)).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(bx, by - 19, 7 + u * 23, 2 + u * 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "sculpt_muqarnas_arch_stone") {
    const work01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const sx = cx + 56;
    const sy = groundY;
    ctx.save();
    // Cedar trestle & limestone muqarnas block
    ctx.fillStyle = "#78512E";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(sx - 30, sy - 80, 60, 80, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E7DCC4";
    ctx.beginPath();
    ctx.roundRect(sx - 28, sy - 150, 56, 70, 6);
    ctx.fill();
    ctx.stroke();

    // Carved muqarnas tiers
    ctx.strokeStyle = "#A68B5B";
    ctx.lineWidth = 2.0;
    for (let tier = 0; tier < 3; tier++) {
      const ty = sy - 134 + tier * 18;
      const cnt = tier + 1;
      for (let k = 0; k < cnt; k++) {
        const ax = sx + (k - (cnt - 1) * 0.5) * 15;
        ctx.beginPath();
        ctx.arc(ax, ty + 6, 6.5, Math.PI, 0);
        ctx.stroke();
      }
    }
    // Floating C∞ golden limestone dust motes
    for (let i = 0; i < 5; i++) {
      const du = (((tSec * 0.78 + i * 0.20) % 1) + 1) % 1;
      const dSin = Math.sin(du * Math.PI);
      ctx.fillStyle = `rgba(255, 242, 188, ${(dSin * dSin * (0.34 + 0.56 * work01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx - 12 + Math.sin(tSec * 2.2 + i * 1.7) * 18, sy - 132 - du * 54, 2.0 + dSin * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "kindle_mihrab_candelabra_lamps") {
    const ignite01 = smoothstep(clamp01((p - 0.30) / 0.42));
    const pulse = 0.86 + 0.14 * Math.sin(tSec * 4.4);
    const lx = cx + 64;
    const ly = groundY;
    const topY = ly - 222;
    ctx.save();
    // Warm golden sanctuary floor pool & 3-branch crown glow
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(lx, topY - 10, 8, lx, topY - 10, 86 + ignite01 * 56);
    glow.addColorStop(0, `rgba(255, 244, 188, ${((0.18 + 0.42 * ignite01) * pulse).toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(245, 182, 62, ${((0.08 + 0.18 * ignite01) * pulse).toFixed(3)})`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, topY - 10, 86 + ignite01 * 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "#C58B2B";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(lx - 24, ly - 14, 48, 14, 4);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#E5B44B";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, ly - 14);
    ctx.lineTo(lx, topY);
    ctx.stroke();

    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(lx - 32, topY + 10);
    ctx.quadraticCurveTo(lx - 18, topY + 32, lx, topY + 26);
    ctx.quadraticCurveTo(lx + 18, topY + 32, lx + 32, topY + 10);
    ctx.stroke();

    const cups: Array<[number, number, number]> = [
      [lx - 32, topY + 10, 0.34],
      [lx, topY - 2, 0.48],
      [lx + 32, topY + 10, 0.60],
    ];
    for (let i = 0; i < cups.length; i++) {
      const [bx, by, thresh] = cups[i];
      const lit = smoothstep(clamp01((p - thresh) / 0.16));
      ctx.fillStyle = "#D49B35";
      ctx.beginPath();
      ctx.ellipse(bx, by, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (lit > 0.02) {
        const fh = (18 + 4 * Math.sin(tSec * 5.0 + i * 1.4)) * lit;
        ctx.fillStyle = "#FFF7CC";
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bx, by - fh - 3);
        ctx.quadraticCurveTo(bx + 7 * lit, by - fh * 0.4, bx, by - 2);
        ctx.quadraticCurveTo(bx - 7 * lit, by - fh * 0.4, bx, by - fh - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (choreography === "pour_zamzam_brass_flask") {
    const pour01 = smoothstep(clamp01((p - 0.30) / 0.38));
    const bx = cx + 56;
    const by = groundY;
    ctx.save();
    // Carved stone pedestal & stoneware cup
    ctx.fillStyle = "#CFC2AA";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(bx - 24, by - 64, 48, 64, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#E7DEC8";
    ctx.beginPath();
    ctx.moveTo(bx - 16, by - 82);
    ctx.lineTo(bx - 12, by - 64);
    ctx.lineTo(bx + 12, by - 64);
    ctx.lineTo(bx + 16, by - 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Etched brass flask tilted near actor's front hand
    const fx = bx - 30;
    const fy = by - 134;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(0.45 + pour01 * 0.42);
    ctx.fillStyle = "#D49B35";
    ctx.strokeStyle = "#FFF7D6";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (pour01 > 0.03) {
      ctx.strokeStyle = `rgba(186, 248, 255, ${(0.84 * pour01).toFixed(3)})`;
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx + 14, fy - 4);
      ctx.quadraticCurveTo(bx - 4, fy + 16, bx, by - 78);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 0.94 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(216, 252, 255, ${(sU * sU * (0.30 + 0.56 * pour01)).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(bx, by - 80, 6 + u * 22, 2 + u * 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "carve_marble_rosette_medallion") {
    const work01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const sx = cx + 58;
    const sy = groundY;
    ctx.save();
    // Cedar easel stand + carved white marble medallion
    ctx.strokeStyle = "#8C5A34";
    ctx.lineWidth = 6.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx - 28, sy);
    ctx.lineTo(sx, sy - 160);
    ctx.lineTo(sx + 28, sy);
    ctx.stroke();

    ctx.fillStyle = "#F5F0E6";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(sx, sy - 118, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#B48332";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + work01 * 0.22;
      const r = i % 2 === 0 ? 25 : 12;
      const px = sx + Math.cos(a) * r;
      const py = sy - 118 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const du = (((tSec * 0.80 + i * 0.20) % 1) + 1) % 1;
      const dSin = Math.sin(du * Math.PI);
      ctx.fillStyle = `rgba(255, 246, 200, ${(dSin * dSin * (0.34 + 0.56 * work01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx - 8 + Math.sin(tSec * 2.2 + i * 1.6) * 18, sy - 122 - du * 56, 2.0 + dSin * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "sight_celestial_brass_astrolabe") {
    const sight01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const ax = cx + 38;
    const ay = groundY - 186 - sight01 * 28;
    ctx.save();
    const g = ctx.createRadialGradient(ax, ay, 4, ax, ay, 42 + sight01 * 56);
    g.addColorStop(0, `rgba(255, 250, 214, ${(0.28 + sight01 * 0.48).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ax, ay, 42 + sight01 * 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ax, ay, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#FFF8DC";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(ax, ay, 11, 0, Math.PI * 2);
    ctx.stroke();
    const rot = -0.32 + sight01 * 0.44 + Math.sin(tSec * 1.6) * 0.06;
    ctx.beginPath();
    ctx.moveTo(ax - Math.cos(rot) * 22, ay - Math.sin(rot) * 22);
    ctx.lineTo(ax + Math.cos(rot) * 22, ay + Math.sin(rot) * 22);
    ctx.stroke();

    if (sight01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 244, 192, ${(sight01 * 0.68).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ax, ay, 56 + sight01 * 28, -Math.PI * 0.72, -Math.PI * 0.16);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "inlay_turquoise_zellige_star") {
    const seat01 = smoothstep(clamp01((p - 0.28) / 0.50));
    const px = cx + 56;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#D8D0BE";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(px - 26, py - 118, 52, 118, 6);
    ctx.fill();
    ctx.stroke();

    const sx = lerp(cx + 18, px, seat01);
    const sy = lerp(py - 84, py - 72, seat01);
    if (seat01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 36 + seat01 * 48);
      g.addColorStop(0, `rgba(148, 246, 250, ${(0.34 * seat01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 36 + seat01 * 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    ctx.translate(sx, sy);
    ctx.rotate(Math.sin(tSec * 1.4) * 0.04);
    ctx.fillStyle = "#14919B";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.rect(-12, -12, 24, 24);
    ctx.fill();
    ctx.stroke();
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.rect(-12, -12, 24, 24);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }


  if (choreography === "polish_courtyard_brass_astrolabe") {
    const raise01 = smoothstep(clamp01((p - 0.24) / 0.34));
    const ax = cx + 44;
    const ay = lerp(groundY - 142, groundY - 210, raise01);
    const rot = Math.sin(tSec * 1.7) * 0.45;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(ax, ay, 4, ax, ay, 58 + raise01 * 38);
    glow.addColorStop(0, `rgba(255, 240, 174, ${(0.28 + raise01 * 0.22).toFixed(3)})`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ax, ay, 58 + raise01 * 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(ax, ay);
    ctx.fillStyle = "#D49B35";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "kindle_sanctuary_olive_brazier") {
    const ignite01 = smoothstep(clamp01((p - 0.34) / 0.36));
    const bx = cx + 62;
    const by = groundY;
    const pulse = 0.85 + 0.15 * Math.sin(tSec * 4.4);
    ctx.save();
    ctx.fillStyle = "#92400E";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bx - 30, by - 58);
    ctx.lineTo(bx + 30, by - 58);
    ctx.lineTo(bx + 20, by - 22);
    ctx.lineTo(bx - 20, by - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx - 16, by - 22);
    ctx.lineTo(bx - 24, by);
    ctx.moveTo(bx + 16, by - 22);
    ctx.lineTo(bx + 24, by);
    ctx.stroke();

    if (ignite01 > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const fg = ctx.createRadialGradient(bx, by - 76, 6, bx, by - 76, (56 + ignite01 * 56) * pulse);
      fg.addColorStop(0, `rgba(255, 240, 168, ${(0.42 * ignite01).toFixed(3)})`);
      fg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.20 * ignite01).toFixed(3)})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(bx, by - 76, (56 + ignite01 * 56) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.moveTo(bx, by - 58 - 44 * ignite01 * pulse);
      ctx.quadraticCurveTo(bx + 15, by - 76, bx, by - 58);
      ctx.quadraticCurveTo(bx - 15, by - 76, bx, by - 58 - 44 * ignite01 * pulse);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const eu = (((tSec * 0.74 + i * 0.25) % 1) + 1) % 1;
        const eSin = Math.sin(eu * Math.PI);
        ctx.fillStyle = `rgba(255, 236, 152, ${(eSin * eSin * ignite01 * 0.84).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx + Math.sin(tSec * 2.4 + i * 1.9) * 20, by - 88 - eu * 88, 2.2 + eSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (choreography === "water_pomegranate_courtyard_sapling") {
    const pour01 = Math.sin(clamp01((p - 0.30) / 0.52) * Math.PI);
    const actor = instances[0];
    const sx = (actor ? actor.x : cx) + 86;
    const sy = groundY;
    ctx.save();
    // Terracotta garden pitcher locked directly to actor's right hand
    const px = actor ? actor.sk.rHand.x + 8 : cx + 34;
    const py = actor ? actor.sk.rHand.y + 4 : sy - 152;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(0.24 + pour01 * 0.46);
    ctx.fillStyle = "#C26D47";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Pomegranate sapling trunk, leaves & ruby blossoms
    ctx.strokeStyle = "#6B4423";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx - 5, sy - 46, sx + 4, sy - 94);
    ctx.stroke();
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.ellipse(sx - 15, sy - 68, 16, 7.5, -0.45, 0, Math.PI * 2);
    ctx.ellipse(sx + 16, sy - 78, 16, 7.5, 0.38, 0, Math.PI * 2);
    ctx.fill();
    const bloomR = 6 + 3.5 * smoothstep(clamp01((p - 0.45) / 0.45));
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.arc(sx + 5, sy - 96, bloomR, 0, Math.PI * 2);
    ctx.fill();

    if (pour01 > 0.04) {
      ctx.strokeStyle = `rgba(186, 246, 255, ${(pour01 * 0.86).toFixed(3)})`;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(px + 12, py + 4);
      ctx.quadraticCurveTo((px + sx) * 0.5 + 10, py + 32, sx, sy - 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "tend_hanging_sanctuary_qandil") {
    const glow01 = smoothstep(clamp01((p - 0.34) / 0.42));
    const actor = instances[0];
    const qx = (actor ? actor.x : cx) + 74;
    const qy = groundY - 266;
    const sway = Math.sin(tSec * 1.8) * 6;
    ctx.save();
    // Hanging brass chain from archway above
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(qx, qy - 120);
    ctx.quadraticCurveTo(qx + sway * 0.4, qy - 60, qx + sway, qy - 24);
    ctx.stroke();
    // Warm olive-oil qandil radial glow
    ctx.globalCompositeOperation = "screen";
    const lg = ctx.createRadialGradient(qx + sway, qy, 8, qx + sway, qy, 74 + glow01 * 56);
    lg.addColorStop(0, `rgba(255, 240, 166, ${(0.42 + glow01 * 0.28).toFixed(3)})`);
    lg.addColorStop(1, "rgba(245, 180, 62, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(qx + sway, qy, 74 + glow01 * 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    // Pierced brass lantern crown & glowing glass vessel
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(qx + sway - 20, qy - 10);
    ctx.quadraticCurveTo(qx + sway, qy - 32, qx + sway + 20, qy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.moveTo(qx + sway - 16, qy - 10);
    ctx.lineTo(qx + sway + 16, qy - 10);
    ctx.quadraticCurveTo(qx + sway + 11, qy + 22, qx + sway, qy + 28);
    ctx.quadraticCurveTo(qx + sway - 11, qy + 22, qx + sway - 16, qy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "write_gilded_kufic_manuscript") {
    const stroke01 = smoothstep(clamp01((p - 0.28) / 0.56));
    const actor = instances[0];
    const dx = (actor ? actor.x : cx) + 84;
    const dy = groundY - 122;
    ctx.save();
    // Slanted walnut calligraphy desk
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(dx - 38, dy + 8);
    ctx.lineTo(dx + 38, dy - 12);
    ctx.lineTo(dx + 40, dy - 2);
    ctx.lineTo(dx - 36, dy + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx - 26, dy + 16);
    ctx.lineTo(dx - 28, groundY);
    ctx.moveTo(dx + 26, dy + 2);
    ctx.lineTo(dx + 28, groundY);
    ctx.stroke();
    // Illuminated parchment folio
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(dx - 28, dy + 4);
    ctx.lineTo(dx + 28, dy - 10);
    ctx.lineTo(dx + 24, dy - 24);
    ctx.lineTo(dx - 32, dy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Animated golden Kufic stroke reveal
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(dx - 20, dy - 4);
    ctx.lineTo(dx - 20 + stroke01 * 38, dy - 4 - stroke01 * 10);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "draw_sabil_spring_water_cup") {
    const stream01 = Math.sin(clamp01((p - 0.28) / 0.50) * Math.PI);
    const actor = instances[0];
    const fx = (actor ? actor.x : cx) + 106;
    const fy = groundY;
    const cupX = actor ? actor.sk.rHand.x + 10 : cx + 44;
    const cupY = actor ? actor.sk.rHand.y + 4 : fy - 146;
    ctx.save();
    // Carved limestone sabil fountain arch pillar & basin
    ctx.fillStyle = "#D6CFC0";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(fx - 14, fy - 208, 42, 208);
    ctx.strokeRect(fx - 14, fy - 208, 42, 208);
    ctx.fillStyle = "#0D9488";
    ctx.beginPath();
    ctx.ellipse(fx - 20, fy - 16, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Beaten copper cup in actor's hand
    ctx.fillStyle = "#C2410C";
    ctx.beginPath();
    ctx.moveTo(cupX - 11, cupY - 8);
    ctx.lineTo(cupX + 11, cupY - 8);
    ctx.quadraticCurveTo(cupX + 8, cupY + 12, cupX, cupY + 12);
    ctx.quadraticCurveTo(cupX - 8, cupY + 12, cupX - 11, cupY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (stream01 > 0.04) {
      ctx.strokeStyle = `rgba(125, 242, 232, ${(stream01 * 0.90).toFixed(3)})`;
      ctx.lineWidth = 4.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy - 178);
      ctx.quadraticCurveTo((fx + cupX) * 0.5, fy - 176, cupX, cupY - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "hoist_minaret_courtyard_lantern") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.58));
    const actor = instances[0];
    const postX = (actor ? actor.x : cx) + 86;
    const lanX = postX + 26 + Math.sin(tSec * 1.9) * 5;
    const lanY = lerp(groundY - 196, groundY - 282, hoist01);
    ctx.save();
    // Carved limestone winch pillar grounded to groundY
    ctx.fillStyle = "#D6CFC0";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 10, groundY - 310, 20, 310);
    ctx.strokeRect(postX - 10, groundY - 310, 20, 310);
    // Cantilevered brass arm & hoisting cord
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(postX, groundY - 306);
    ctx.lineTo(postX + 28, groundY - 306);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (actor) {
      ctx.moveTo(actor.sk.rHand.x, actor.sk.rHand.y);
      ctx.lineTo(postX, groundY - 165);
    }
    ctx.moveTo(postX + 26, groundY - 306);
    ctx.lineTo(lanX, lanY - 16);
    ctx.stroke();
    // Glowing pierced minaret lantern
    ctx.globalCompositeOperation = "screen";
    const lg = ctx.createRadialGradient(lanX, lanY, 8, lanX, lanY, 72 + hoist01 * 58);
    lg.addColorStop(0, `rgba(255, 242, 168, ${(0.38 + hoist01 * 0.30).toFixed(3)})`);
    lg.addColorStop(1, "rgba(245, 180, 62, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lanX, lanY, 72 + hoist01 * 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#FEF08A";
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lanX - 13, lanY - 12, 26, 28);
    ctx.strokeRect(lanX - 13, lanY - 12, 26, 28);
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.moveTo(lanX - 16, lanY - 12);
    ctx.quadraticCurveTo(lanX, lanY - 30, lanX + 16, lanY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "unfold_mushaf_emerald_cloth") {
    const unfold01 = smoothstep(clamp01((p - 0.26) / 0.54));
    const actor = instances[0];
    const tx = (actor ? actor.x : cx) + 84;
    const ty = groundY - 118;
    ctx.save();
    // Carved walnut console table grounded to groundY
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(tx - 40, ty, 80, 12);
    ctx.strokeRect(tx - 40, ty, 80, 12);
    ctx.fillRect(tx - 32, ty + 12, 10, 106);
    ctx.fillRect(tx + 22, ty + 12, 10, 106);
    // Expanding emerald Damascus silk wrap
    const wrapW = 18 + unfold01 * 26;
    ctx.fillStyle = "#047857";
    ctx.beginPath();
    ctx.moveTo(tx - wrapW, ty);
    ctx.lineTo(tx + wrapW, ty);
    ctx.lineTo(tx + wrapW + 4, ty + 34);
    ctx.quadraticCurveTo(tx, ty + 42, tx - wrapW - 4, ty + 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Illuminated Mushaf aura
    ctx.globalCompositeOperation = "screen";
    const mg = ctx.createRadialGradient(tx, ty - 14, 6, tx, ty - 14, 52 + unfold01 * 48);
    mg.addColorStop(0, `rgba(255, 246, 198, ${(0.32 + unfold01 * 0.28).toFixed(3)})`);
    mg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(tx, ty - 14, 52 + unfold01 * 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(tx - 24, ty - 4);
    ctx.lineTo(tx, ty - 18);
    ctx.lineTo(tx + 24, ty - 4);
    ctx.lineTo(tx + 20, ty + 2);
    ctx.lineTo(tx - 20, ty + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "nurture_courtyard_cypress_sapling") {
    const grow01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const pour01 = Math.sin(clamp01((p - 0.24) / 0.48) * Math.PI);
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 92;
    const py = groundY;
    const sway = Math.sin(tSec * 1.8) * 5;
    const treeH = 112 + grow01 * 38;
    ctx.save();
    // Carved sandstone planter grounded to groundY
    ctx.fillStyle = "#D4BC96";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(px - 30, py - 42);
    ctx.lineTo(px + 30, py - 42);
    ctx.lineTo(px + 22, py);
    ctx.lineTo(px - 22, py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Slender emerald cypress rising
    ctx.fillStyle = "#047857";
    ctx.beginPath();
    ctx.moveTo(px + sway, py - 42 - treeH);
    ctx.bezierCurveTo(px + 26 + sway * 0.5, py - 42 - treeH * 0.65, px + 24, py - 58, px, py - 42);
    ctx.bezierCurveTo(px - 24, py - 58, px - 26 + sway * 0.5, py - 42 - treeH * 0.65, px + sway, py - 42 - treeH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (pour01 > 0.04 && actor) {
      ctx.strokeStyle = `rgba(167, 243, 208, ${(pour01 * 0.88).toFixed(3)})`;
      ctx.lineWidth = 3.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(actor.sk.rHand.x + 12, actor.sk.rHand.y + 4);
      ctx.quadraticCurveTo((actor.sk.rHand.x + px) * 0.5 + 8, actor.sk.rHand.y + 22, px, py - 46);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "weave_sanctuary_reed_mat") {
    const weave01 = smoothstep(clamp01((p - 0.18) / 0.68));
    const actor = instances[0];
    const lx = (actor ? actor.x : cx) + 96;
    const ly = groundY;
    ctx.save();
    ctx.fillStyle = "#7C4D25";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(lx - 42, ly);
    ctx.lineTo(lx - 26, ly - 76);
    ctx.lineTo(lx + 34, ly - 76);
    ctx.lineTo(lx + 46, ly);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const bandY = ly - 10 - i * 12;
      ctx.fillStyle = i % 2 === 0 ? "#D9A441" : "#0F766E";
      ctx.fillRect(lx - 32 + i * 2, bandY, (64 - i * 4) * (0.4 + 0.6 * weave01), 7);
    }
    const shuttleX = lx + Math.sin(tSec * 2.8) * 24;
    ctx.fillStyle = "#FFF7D6";
    ctx.beginPath();
    ctx.ellipse(shuttleX, ly - 52, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_sanctuary_mizan_scale") {
    const settle01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const mx = (actor ? actor.x : cx) + 106;
    const my = groundY;
    const pivotY = my - 172;
    const tilt = (1 - settle01) * 0.22 * Math.cos(tSec * 2.4);
    ctx.save();
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.2;
    ctx.fillRect(mx - 22, my - 12, 44, 12);
    ctx.strokeRect(mx - 22, my - 12, 44, 12);
    ctx.beginPath();
    ctx.moveTo(mx, my - 12);
    ctx.lineTo(mx, pivotY - 12);
    ctx.stroke();
    const lx = mx - Math.cos(tilt) * 44;
    const ly = pivotY - Math.sin(tilt) * 44;
    const rx = mx + Math.cos(tilt) * 44;
    const ry = pivotY + Math.sin(tilt) * 44;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.stroke();
    for (const [px, py] of [[lx, ly], [rx, ry]]) {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 12, py + 38);
      ctx.moveTo(px, py);
      ctx.lineTo(px + 12, py + 38);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py + 38, 14, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (settle01 > 0.1) {
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(mx, pivotY, 4, mx, pivotY, 54 * settle01);
      g.addColorStop(0, `rgba(255, 245, 196, ${(settle01 * 0.45).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, pivotY, 54 * settle01, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "inlay_pearl_quran_rahle") {
    const gleam01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const rx = (actor ? actor.x : cx) + 98;
    const ry = groundY;
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(rx - 30, ry - 12, 60, 12);
    ctx.strokeRect(rx - 30, ry - 12, 60, 12);
    ctx.beginPath();
    ctx.moveTo(rx - 24, ry - 12);
    ctx.lineTo(rx + 28, ry - 94);
    ctx.lineTo(rx + 18, ry - 98);
    ctx.lineTo(rx - 30, ry - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx + 24, ry - 12);
    ctx.lineTo(rx - 28, ry - 94);
    ctx.lineTo(rx - 18, ry - 98);
    ctx.lineTo(rx + 30, ry - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Luminous mother-of-pearl stars
    const pulse = 0.72 + 0.28 * Math.sin(tSec * 3.1);
    ctx.fillStyle = `rgba(240, 253, 250, ${((0.35 + 0.65 * gleam01) * pulse).toFixed(3)})`;
    for (const [dx, dy] of [[0, -56], [-12, -74], [12, -74]]) {
      ctx.beginPath();
      ctx.moveTo(rx + dx, ry + dy - 6);
      ctx.lineTo(rx + dx + 6, ry + dy);
      ctx.lineTo(rx + dx, ry + dy + 6);
      ctx.lineTo(rx + dx - 6, ry + dy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "open_inlaid_qibla_compass_box") {
    const open01 = smoothstep(clamp01((p - 0.30) / 0.44));
    const beam01 = smoothstep(clamp01((p - 0.50) / 0.42));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 88;
    const py = groundY;
    ctx.save();
    // Grounded mother-of-pearl inlaid walnut pedestal
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 18, py - 94, 36, 94);
    ctx.strokeRect(px - 18, py - 94, 36, 94);
    ctx.fillRect(px - 28, py - 102, 56, 10);
    ctx.strokeRect(px - 28, py - 102, 56, 10);
    // Open brass qibla box & golden meridian ray
    ctx.fillStyle = "#D97706";
    ctx.fillRect(px - 20, py - 114, 40, 12);
    ctx.strokeRect(px - 20, py - 114, 40, 12);
    const lidAng = -open01 * 1.15;
    ctx.save();
    ctx.translate(px + 20, py - 114);
    ctx.rotate(lidAng);
    ctx.fillStyle = "#B45309";
    ctx.fillRect(-40, -5, 40, 5);
    ctx.strokeRect(-40, -5, 40, 5);
    ctx.restore();
    if (beam01 > 0.02) {
      ctx.globalCompositeOperation = "screen";
      const bg = ctx.createRadialGradient(px, py - 118, 6, px, py - 118, 92 + beam01 * 64);
      bg.addColorStop(0, `rgba(254, 240, 138, ${(0.45 * beam01).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(px, py - 118, 92 + beam01 * 64, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "stack_charity_date_baskets_dawn") {
    const stack01 = smoothstep(clamp01((p - 0.30) / 0.48));
    const actor = instances[0];
    const tx = (actor ? actor.x : cx) + 88;
    const ty = groundY;
    ctx.save();
    // Carved cedar charity stand grounded to groundY
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(tx - 32, ty - 62, 64, 9);
    ctx.strokeRect(tx - 32, ty - 62, 64, 9);
    ctx.fillRect(tx - 26, ty - 53, 8, 53);
    ctx.fillRect(tx + 18, ty - 53, 8, 53);
    // Base woven date basket on stand
    ctx.fillStyle = "#C28B44";
    ctx.beginPath();
    ctx.roundRect(tx - 24, ty - 84, 48, 22, 6);
    ctx.fill();
    ctx.stroke();
    // Stacked upper date basket transitioning smoothly from actor hands onto stand
    const bx = lerp((actor ? actor.sk.rHand.x + 10 : tx - 30), tx, stack01);
    const by = lerp((actor ? actor.sk.rHand.y : ty - 116), ty - 106, stack01);
    ctx.fillStyle = "#D49B4B";
    ctx.beginPath();
    ctx.roundRect(bx - 21, by - 10, 42, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "trim_amber_mihrab_qandil_wick") {
    const bloom01 = smoothstep(clamp01((p - 0.34) / 0.48));
    const actor = instances[0];
    const rx = (actor ? actor.x : cx) + 88;
    const ry = groundY;
    const lampX = rx - 14 + Math.sin(tSec * 2.0) * 3.5;
    const lampY = ry - 156;
    ctx.save();
    // Grounded wrought-brass qandil rack
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(rx - 20, ry);
    ctx.lineTo(rx + 20, ry);
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry - 196);
    ctx.quadraticCurveTo(rx, ry - 212, lampX, ry - 196);
    ctx.lineTo(lampX, lampY - 16);
    ctx.stroke();
    // Warm amber sanctuary halo expanding as wick is trimmed
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + bloom01 * 72 + Math.sin(tSec * 3.8) * 6;
    const lg = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, glowR);
    lg.addColorStop(0, `rgba(255, 240, 168, ${(0.42 + bloom01 * 0.32).toFixed(3)})`);
    lg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.18 + bloom01 * 0.16).toFixed(3)})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lampX, lampY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    // Amber glass vessel & bright flame core
    ctx.fillStyle = "#F59E0B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(lampX, lampY, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFCE8";
    ctx.beginPath();
    ctx.ellipse(lampX, lampY - 3, 4.5 + bloom01 * 2.5, 8 + bloom01 * 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "kindle_courtyard_brass_mabkhara") {
    const glow01 = smoothstep(clamp01((p - 0.28) / 0.52));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 86;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#6B3A1E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 18, py - 74, 36, 74);
    ctx.strokeRect(px - 18, py - 74, 36, 74);
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.moveTo(px - 14, py - 74);
    ctx.lineTo(px - 20, py - 98);
    ctx.lineTo(px + 20, py - 98);
    ctx.lineTo(px + 14, py - 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const g = ctx.createRadialGradient(px, py - 102, 4, px, py - 102, 58 + glow01 * 48);
    g.addColorStop(0, `rgba(255, 236, 162, ${(0.30 + glow01 * 0.36).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py - 102, 58 + glow01 * 48, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 0.62 + i * 0.333) % 1) + 1) % 1;
      const env = Math.sin(u * Math.PI);
      const wx = px + Math.sin(tSec * 2.1 + i * 1.6) * 11;
      const wy = py - 106 - u * (54 + glow01 * 34);
      ctx.strokeStyle = `rgba(255, 248, 224, ${(env * env * (0.42 + glow01 * 0.45)).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(wx - 4, wy + 7);
      ctx.quadraticCurveTo(wx + 5, wy, wx - 2, wy - 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "align_marble_qibla_azimuth") {
    const align01 = smoothstep(clamp01((p - 0.25) / 0.54));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 88;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#E2DFD5";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 16, py - 82, 32, 82);
    ctx.strokeRect(px - 16, py - 82, 32, 82);
    ctx.fillRect(px - 30, py - 92, 60, 12);
    ctx.strokeRect(px - 30, py - 92, 60, 12);
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(px, py - 94, 24, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const ang = lerp(-0.65, 0.35, align01);
    ctx.strokeStyle = "#FFFBEB";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(ang) * 22, py - 94 - Math.sin(ang) * 6);
    ctx.lineTo(px + Math.cos(ang) * 22, py - 94 + Math.sin(ang) * 6);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "tend_terrace_olive_bough") {
    const bloom01 = smoothstep(clamp01((p - 0.26) / 0.54));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 92;
    const py = groundY;
    const sway = Math.sin(tSec * 1.9) * 5;
    ctx.save();
    ctx.fillStyle = "#C9B08A";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(px - 28, py - 46);
    ctx.lineTo(px + 28, py - 46);
    ctx.lineTo(px + 20, py);
    ctx.lineTo(px - 20, py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py - 46);
    ctx.quadraticCurveTo(px - 5, py - 98, px + sway * 0.6, py - 142 - bloom01 * 16);
    ctx.stroke();
    const rAdd = bloom01 * 6;
    for (const b of [
      { dx: -18, dy: -124, r: 17 + rAdd },
      { dx: 16, dy: -134, r: 19 + rAdd },
      { dx: 0, dy: -152, r: 21 + rAdd },
    ]) {
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.arc(px + b.dx + sway, py + b.dy, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "gild_mushaf_margin_scriptorium") {
    const gild01 = smoothstep(clamp01((p - 0.28) / 0.52));
    const actor = instances[0];
    const dx = (actor ? actor.x : cx) + 88;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(dx - 24, py - 82, 8, 82);
    ctx.fillRect(dx + 16, py - 82, 8, 82);
    ctx.beginPath();
    ctx.moveTo(dx - 32, py - 78);
    ctx.lineTo(dx + 32, py - 94);
    ctx.lineTo(dx + 32, py - 84);
    ctx.lineTo(dx - 32, py - 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF9E7";
    ctx.beginPath();
    ctx.moveTo(dx - 22, py - 80);
    ctx.lineTo(dx + 22, py - 92);
    ctx.lineTo(dx + 18, py - 102);
    ctx.lineTo(dx - 24, py - 90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const glow = ctx.createRadialGradient(dx, py - 92, 4, dx, py - 92, 42 + gild01 * 28);
    glow.addColorStop(0, `rgba(255, 232, 138, ${(0.24 + gild01 * 0.36).toFixed(3)})`);
    glow.addColorStop(1, "rgba(255, 232, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(dx, py - 92, 42 + gild01 * 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hang_damascus_fanous_colonnade") {
    const lift01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const actor = instances[0];
    const postX = (actor ? actor.x : cx) + 98;
    const py = groundY;
    const sway = Math.sin(tSec * 2.1) * 5;
    const lanX = postX - 28 + sway;
    const lanY = lerp(py - 148, py - 196, lift01);
    ctx.save();
    ctx.fillStyle = "#C7B697";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 10, py - 244, 20, 244);
    ctx.strokeRect(postX - 10, py - 244, 20, 244);
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(postX - 10, py - 230);
    ctx.quadraticCurveTo(postX - 24, py - 238, lanX, py - 222);
    ctx.lineTo(lanX, lanY - 18);
    ctx.stroke();
    const glow = ctx.createRadialGradient(lanX, lanY, 4, lanX, lanY, 44 + lift01 * 36);
    glow.addColorStop(0, `rgba(255, 236, 152, ${(0.28 + lift01 * 0.34).toFixed(3)})`);
    glow.addColorStop(1, "rgba(255, 236, 152, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lanX, lanY, 44 + lift01 * 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(lanX - 11, lanY - 12, 22, 26);
    ctx.strokeRect(lanX - 11, lanY - 12, 22, 26);
    ctx.restore();
  }

  if (choreography === "calibrate_travertine_sundial_meridian") {
    const align01 = smoothstep(clamp01((p - 0.26) / 0.54));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 88;
    const py = groundY;
    ctx.save();
    ctx.fillStyle = "#D6C7AE";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 16, py - 92, 32, 92);
    ctx.strokeRect(px - 16, py - 92, 32, 92);
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(px, py - 92, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - 8, py - 92);
    ctx.lineTo(px + 12, py - 92);
    ctx.lineTo(px + 10, py - 116);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const ang = lerp(-0.55, 0.42, align01);
    ctx.strokeStyle = `rgba(255, 248, 196, ${(0.45 + align01 * 0.45).toFixed(3)})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px + 10, py - 116);
    ctx.lineTo(px + 10 + Math.cos(ang) * 78, py - 116 - Math.sin(ang + 0.65) * 68);
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "kindle_andalus_bronze_fanous") {
    const ignite01 = smoothstep(clamp01((p - 0.24) / 0.48));
    const actor = instances[0];
    const fx = (actor ? actor.x : cx) + 102;
    const fy = groundY;
    const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.1);
    ctx.save();
    ctx.fillStyle = "#78716C";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(fx - 26, fy - 76, 52, 76);
    ctx.strokeRect(fx - 26, fy - 76, 52, 76);

    // Pierced bronze fanous body
    ctx.fillStyle = "#92400E";
    ctx.beginPath();
    ctx.moveTo(fx - 18, fy - 76);
    ctx.lineTo(fx - 22, fy - 144);
    ctx.lineTo(fx + 22, fy - 144);
    ctx.lineTo(fx + 18, fy - 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing lantern core
    ctx.fillStyle = `rgba(255, 245, 196, ${((0.35 + 0.65 * ignite01) * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(fx - 11, fy - 134, 22, 42, 4);
    ctx.fill();

    // Pierced bronze dome
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.moveTo(fx - 23, fy - 144);
    ctx.quadraticCurveTo(fx, fy - 176, fx + 23, fy - 144);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (ignite01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const fg = ctx.createRadialGradient(fx, fy - 114, 8, fx, fy - 114, 128 * ignite01);
      fg.addColorStop(0, `rgba(255, 232, 138, ${(0.52 * ignite01 * pulse).toFixed(3)})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy - 114, 128 * ignite01, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "unroll_waqf_sanctuary_scroll") {
    const unfurl01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const lx = (actor ? actor.x : cx) + 98;
    const ly = groundY;
    ctx.save();
    ctx.fillStyle = "#5A3820";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 15, ly - 118, 30, 118);
    ctx.strokeRect(lx - 15, ly - 118, 30, 118);
    ctx.fillRect(lx - 30, ly - 12, 60, 12);
    ctx.strokeRect(lx - 30, ly - 12, 60, 12);

    // Lectern top & unrolling parchment
    const spread = 18 + 26 * unfurl01;
    ctx.fillStyle = "#FDF6E3";
    ctx.beginPath();
    ctx.roundRect(lx - spread, ly - 134, spread * 2, 24, 4);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(lx - spread + 8, ly - 126);
    ctx.lineTo(lx + spread - 8, ly - 126);
    ctx.moveTo(lx - spread + 8, ly - 118);
    ctx.lineTo(lx + spread - 8, ly - 118);
    ctx.stroke();

    if (unfurl01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(lx, ly - 122, 6, lx, ly - 122, 88 * unfurl01);
      sg.addColorStop(0, `rgba(110, 231, 183, ${(0.34 * unfurl01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(lx, ly - 122, 88 * unfurl01, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "nurture_courtyard_myrtle_planter") {
    const bloom01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const mx = (actor ? actor.x : cx) + 98;
    const my = groundY;
    const sway = Math.sin(tSec * 2.2) * 3.0;
    ctx.save();
    ctx.fillStyle = "#B55D3C";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(mx - 30, my - 76);
    ctx.lineTo(mx + 30, my - 76);
    ctx.lineTo(mx + 22, my);
    ctx.lineTo(mx - 22, my);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const lobes: Array<[number, number, number, string]> = [
      [-18, -100, 22, "#065F46"],
      [18, -102, 22, "#065F46"],
      [0, -122, 26, "#059669"],
      [0, -138, 18, "#10B981"],
    ];
    for (const [dx, dy, r, col] of lobes) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(mx + dx + sway * (0.4 + bloom01 * 0.6), my + dy, r * (0.90 + 0.14 * bloom01), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const du = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const dSin = Math.sin(du * Math.PI);
      const dx = mx + (i - 1) * 18 + sway;
      const dy = my - 122 - du * 52;
      ctx.fillStyle = `rgba(236, 253, 245, ${(dSin * dSin * (0.42 + 0.48 * bloom01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2 + dSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "gild_kufic_manuscript_desk") {
    const gild01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const dx = (actor ? actor.x : cx) + 86;
    const dy = groundY;
    const topY = dy - 118;
    const shimmer = 0.76 + 0.24 * Math.sin(tSec * 3.4);
    ctx.save();
    // Slanted walnut scriptorium desk grounded at groundY
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(dx - 26, dy);
    ctx.lineTo(dx - 24, topY + 6);
    ctx.lineTo(dx + 28, topY - 10);
    ctx.lineTo(dx + 28, dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Illuminated parchment folio + gilded sheen halo
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(dx - 18, topY + 2);
    ctx.lineTo(dx + 20, topY - 10);
    ctx.lineTo(dx + 22, topY - 2);
    ctx.lineTo(dx - 16, topY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + gild01 * 62;
    const g = ctx.createRadialGradient(dx, topY - 4, 6, dx, topY - 4, glowR);
    g.addColorStop(0, `rgba(253, 224, 71, ${(0.36 + gild01 * 0.30) * shimmer})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, topY - 4, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_fajr_shade_canopy") {
    const unfurl01 = smoothstep(clamp01((p - 0.28) / 0.56));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 92;
    const py = groundY;
    const topY = py - 344; // Overhead shade timber rising cleanly above actor silhouette
    const wave = Math.sin(tSec * 2.2) * 5;
    ctx.save();
    // Cedar shade timber upright
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.2;
    ctx.fillRect(px - 6, topY, 12, py - topY);
    ctx.strokeRect(px - 6, topY, 12, py - topY);
    // Unfurling woven cream Fajr courtyard canopy overhead
    const span = 38 + unfurl01 * 96;
    ctx.fillStyle = "rgba(254, 243, 199, 0.86)";
    ctx.beginPath();
    ctx.moveTo(px, topY + 4);
    ctx.quadraticCurveTo(px - span * 0.5, topY + 18 + wave, px - span, topY + 34);
    ctx.lineTo(px - span + 6, topY + 52 + wave * 0.5);
    ctx.quadraticCurveTo(px - span * 0.5, topY + 34 + wave, px, topY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (actor) {
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px - 2, topY + 24);
      ctx.lineTo(actor.sk.rHand.x, actor.sk.rHand.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "kindle_sanctuary_hearth_brazier") {
    const ignite01 = smoothstep(clamp01((p - 0.34) / 0.50));
    const actor = instances[0];
    const bx = (actor ? actor.x : cx) + 90;
    const by = groundY;
    const bowlY = by - 78;
    const pulse = 0.78 + 0.22 * Math.sin(tSec * 3.3);
    ctx.save();
    // Carved sandstone pedestal & hammered brass hearth basin
    ctx.fillStyle = "#C8B89A";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx - 18, by);
    ctx.lineTo(bx - 12, bowlY + 12);
    ctx.lineTo(bx + 12, bowlY + 12);
    ctx.lineTo(bx + 18, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.arc(bx, bowlY, 22, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + ignite01 * 76;
    const hg = ctx.createRadialGradient(bx, bowlY - 6, 6, bx, bowlY - 6, glowR);
    hg.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + ignite01 * 0.38) * pulse).toFixed(3)})`);
    hg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.18 + ignite01 * 0.16).toFixed(3)})`);
    hg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(bx, bowlY - 6, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(bx, bowlY, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (choreography === "inscribe_gilded_thuluth_easel") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const ex = (actor ? actor.x : cx) + 96;
    const ey = groundY;
    ctx.save();
    // Grounded walnut easel A-frame
    ctx.fillStyle = "#5D3A1F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    for (const dx of [-24, 24]) {
      ctx.beginPath();
      ctx.moveTo(ex + dx * 0.5, ey - 216);
      ctx.lineTo(ex + dx, ey);
      ctx.lineTo(ex + dx + (dx < 0 ? 7 : -7), ey);
      ctx.lineTo(ex + dx * 0.5, ey - 204);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Framed gilded levha parchment
    ctx.fillStyle = "#4A2C16";
    ctx.beginPath();
    ctx.roundRect(ex - 36, ey - 224, 72, 96, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FAF3DF";
    ctx.fillRect(ex - 28, ey - 214, 56, 76);

    // Progressive gilded geometric ornamental strokes
    ctx.strokeStyle = "#B47B1B";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(ex - 23, ey - 209, 46, 66);
    ctx.strokeStyle = "#047857";
    ctx.lineWidth = 2.6;
    for (let row = 0; row < 3; row++) {
      const ry = ey - 192 + row * 19;
      ctx.beginPath();
      ctx.moveTo(ex - 16, ry);
      ctx.quadraticCurveTo(ex, ry - 4, ex - 16 + 32 * (0.25 + 0.75 * stroke01), ry);
      ctx.stroke();
    }
    if (stroke01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(ex, ey - 176, 6, ex, ey - 176, 86 * stroke01);
      sg.addColorStop(0, `rgba(253, 224, 132, ${(0.36 * stroke01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(ex, ey - 176, 86 * stroke01, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "hang_turquoise_courtyard_qandil") {
    const glow01 = smoothstep(clamp01((p - 0.34) / 0.48));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 104;
    const py = groundY;
    const sway = Math.sin(tSec * 2.2) * 5.0 * (0.3 + 0.7 * glow01);
    const lx = px - 18 + sway;
    const ly = py - 244;
    ctx.save();
    // Grounded wrought-iron arch hook standard
    ctx.fillStyle = "#6B7280";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 20, py - 18, 40, 18);
    ctx.strokeRect(px - 20, py - 18, 40, 18);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(px + 8, py - 18);
    ctx.lineTo(px + 8, py - 294);
    ctx.quadraticCurveTo(px + 8, py - 314, px - 18, py - 300);
    ctx.stroke();

    // Suspension chain & hexagonal turquoise mosaic qandil
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px - 18, py - 300);
    ctx.lineTo(lx, ly - 22);
    ctx.stroke();

    ctx.fillStyle = "#0D9488";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(lx - 15, ly - 18);
    ctx.lineTo(lx + 15, ly - 18);
    ctx.lineTo(lx + 18, ly + 10);
    ctx.lineTo(lx, ly + 26);
    ctx.lineTo(lx - 18, ly + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 248, 214, ${(0.50 + 0.48 * glow01).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lx, ly - 2, 8.5, 0, Math.PI * 2);
    ctx.fill();

    if (glow01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const lg = ctx.createRadialGradient(lx, ly, 8, lx, ly, 96 * glow01 + 26);
      lg.addColorStop(0, `rgba(94, 234, 212, ${(0.42 * glow01).toFixed(3)})`);
      lg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.24 * glow01).toFixed(3)})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 96 * glow01 + 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "tend_stone_pomegranate_basin") {
    const bloom01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const bx = (actor ? actor.x : cx) + 96;
    const by = groundY;
    const sway = Math.sin(tSec * 2.1) * 3.0;
    ctx.save();
    // Carved limestone basin resting flush on groundY
    ctx.fillStyle = "#A89F91";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx - 32, by - 76);
    ctx.lineTo(bx + 32, by - 76);
    ctx.lineTo(bx + 24, by);
    ctx.lineTo(bx - 24, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pomegranate sapling trunk & emerald canopy
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(bx, by - 76);
    ctx.quadraticCurveTo(bx + sway * 0.5, by - 114, bx + sway, by - 150);
    ctx.stroke();

    const lobes: Array<[number, number, number, string]> = [
      [-18, -142, 20, "#065F46"],
      [18, -140, 19, "#065F46"],
      [0, -162, 24, "#15803D"],
    ];
    for (const [dx, dy, r, col] of lobes) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx + dx + sway * (0.4 + bloom01 * 0.6), by + dy, r * (0.90 + 0.14 * bloom01), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#B91C1C";
    for (const [dx, dy] of [
      [-12, -134],
      [12, -148],
    ] as const) {
      ctx.beginPath();
      ctx.arc(bx + dx + sway, by + dy, 6.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const du = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
      const dSin = Math.sin(du * Math.PI);
      ctx.fillStyle = `rgba(209, 250, 229, ${(dSin * dSin * (0.42 + 0.48 * bloom01)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx + (i - 1) * 18 + sway, by - 122 - du * 52, 2.2 + dSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "carve_cedar_rosette_easel") {
    const carve01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const ex = (actor ? actor.x : cx) + 88;
    const ey = groundY;
    const panelCy = ey - 134;
    ctx.save();
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(ex - 26, ey);
    ctx.lineTo(ex - 6, ey - 188);
    ctx.moveTo(ex + 26, ey);
    ctx.lineTo(ex + 6, ey - 188);
    ctx.stroke();
    ctx.fillStyle = "#92400E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(ex - 32, panelCy - 38, 64, 76, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = `rgba(254, 240, 138, ${(0.44 + carve01 * 0.52).toFixed(3)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + carve01 * 0.2;
      const rr = i % 2 === 0 ? 22 : 11;
      const px = ex + Math.cos(a) * rr;
      const py = panelCy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "fill_copper_ibriq_fountain") {
    const fill01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const fy = groundY;
    const ibriqX = actor ? actor.sk.rHand.x + 8 : cx + 62;
    const ibriqY = actor ? actor.sk.rHand.y + 8 : fy - 122;
    const fx = ibriqX + 42;
    const spoutY = Math.min(fy - 168, ibriqY - 30);
    ctx.save();
    ctx.fillStyle = "#D6CFC2";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(fx - 34, fy - 34, 68, 34, 6);
    ctx.roundRect(fx - 15, spoutY - 22, 30, fy - 34 - (spoutY - 22), 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.roundRect(fx - 26, spoutY - 4, 12, 8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = `rgba(103, 232, 249, ${(0.68 + 0.26 * fill01).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(fx - 24, spoutY);
    ctx.quadraticCurveTo(ibriqX + 4, spoutY + 4, ibriqX, ibriqY - 12);
    ctx.stroke();
    ctx.fillStyle = "#C2410C";
    ctx.beginPath();
    ctx.ellipse(ibriqX, ibriqY + 2, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (choreography === "study_celestial_meridian_chart") {
    const study01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const tx = (actor ? actor.x : cx) + 84;
    const ty = groundY;
    const deskTopY = ty - 124;
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.rect(tx - 24, deskTopY, 7, ty - deskTopY);
    ctx.rect(tx + 17, deskTopY - 14, 7, ty - (deskTopY - 14));
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.moveTo(tx - 36, deskTopY);
    ctx.lineTo(tx + 36, deskTopY - 16);
    ctx.lineTo(tx + 36, deskTopY - 6);
    ctx.lineTo(tx - 36, deskTopY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + study01 * 68;
    const sg = ctx.createRadialGradient(tx, deskTopY - 12, 6, tx, deskTopY - 12, glowR);
    sg.addColorStop(0, `rgba(253, 224, 138, ${(0.32 + study01 * 0.36).toFixed(3)})`);
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(tx, deskTopY - 12, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "turn_sanctuary_sand_clepsydra") {
    const flow01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const hx = (actor ? actor.x : cx) + 88;
    const hy = groundY;
    const midY = hy - 134;
    const shimmer = 0.78 + 0.22 * Math.sin(tSec * 3.0);
    ctx.save();
    // Carved cedar pedestal grounded at groundY
    ctx.fillStyle = "#6B3A1E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(hx - 20, hy);
    ctx.lineTo(hx - 12, midY + 38);
    ctx.lineTo(hx + 12, midY + 38);
    ctx.lineTo(hx + 20, hy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass frame caps + twin pillars
    ctx.fillStyle = "#D97706";
    ctx.fillRect(hx - 22, midY - 34, 44, 7);
    ctx.strokeRect(hx - 22, midY - 34, 44, 7);
    ctx.fillRect(hx - 22, midY + 30, 44, 7);
    ctx.strokeRect(hx - 22, midY + 30, 44, 7);

    // Golden hourglass glass chambers
    ctx.fillStyle = "rgba(254, 240, 138, 0.86)";
    ctx.beginPath();
    ctx.moveTo(hx - 15, midY - 27);
    ctx.lineTo(hx + 15, midY - 27);
    ctx.lineTo(hx + 3, midY);
    ctx.lineTo(hx + 15, midY + 30);
    ctx.lineTo(hx - 15, midY + 30);
    ctx.lineTo(hx - 3, midY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + flow01 * 64;
    const g = ctx.createRadialGradient(hx, midY, 6, hx, midY, glowR);
    g.addColorStop(0, `rgba(253, 224, 71, ${(0.34 + flow01 * 0.30) * shimmer})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, midY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "kindle_turquoise_mosaic_fanous") {
    const ignite01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const fx = (actor ? actor.x : cx) + 92;
    const fy = groundY;
    const lampY = fy - 146;
    const pulse = 0.80 + 0.20 * Math.sin(tSec * 3.2);
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(fx - 18, fy - 110, 36, 110);
    ctx.strokeRect(fx - 18, fy - 110, 36, 110);

    ctx.fillStyle = "#0F766E";
    ctx.beginPath();
    ctx.moveTo(fx - 16, fy - 110);
    ctx.lineTo(fx - 20, lampY - 22);
    ctx.lineTo(fx + 20, lampY - 22);
    ctx.lineTo(fx + 16, fy - 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5EEAD4";
    ctx.fillRect(fx - 10, lampY - 14, 20, 30);

    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.moveTo(fx - 22, lampY - 22);
    ctx.quadraticCurveTo(fx, lampY - 48, fx + 22, lampY - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (ignite01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const fg = ctx.createRadialGradient(fx, lampY, 8, fx, lampY, 128 * ignite01);
      fg.addColorStop(0, `rgba(94, 234, 212, ${(0.52 * ignite01 * pulse).toFixed(3)})`);
      fg.addColorStop(0.55, `rgba(254, 240, 138, ${(0.24 * ignite01 * pulse).toFixed(3)})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, lampY, 128 * ignite01, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "dust_walnut_sanctuary_rahle") {
    const clean01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const rx = (actor ? actor.x : cx) + 88;
    const ry = groundY;
    const topY = ry - 144;
    const shimmer = 0.76 + 0.24 * Math.sin(tSec * 3.1);
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(rx - 26, ry);
    ctx.lineTo(rx + 24, topY);
    ctx.lineTo(rx + 16, topY - 4);
    ctx.lineTo(rx - 32, ry);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rx + 26, ry);
    ctx.lineTo(rx - 24, topY);
    ctx.lineTo(rx - 16, topY - 4);
    ctx.lineTo(rx + 32, ry);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (actor) {
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(actor.sk.rHand.x, actor.sk.rHand.y);
      ctx.lineTo(rx - 4, topY + 12);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "screen";
    const glowR = 44 + clean01 * 62;
    const g = ctx.createRadialGradient(rx, topY + 26, 6, rx, topY + 26, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${(0.34 + clean01 * 0.30) * shimmer})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(rx, topY + 26, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_shamsa_folio_lectern") {
    const gild01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const lx = (actor ? actor.x : cx) + 92;
    const ly = groundY;
    const deskY = ly - 178;
    const shimmer = 0.5 + 0.5 * Math.sin(tSec * 2.5);
    ctx.save();
    // Grounded inlaid cedar lectern flush on groundY
    ctx.fillStyle = "#5E371E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 15, deskY + 14, 30, ly - (deskY + 14));
    ctx.strokeRect(lx - 15, deskY + 14, 30, ly - (deskY + 14));
    ctx.fillRect(lx - 28, ly - 16, 56, 16);
    ctx.strokeRect(lx - 28, ly - 16, 56, 16);

    ctx.fillStyle = "#FAF3DF";
    ctx.beginPath();
    ctx.roundRect(lx - 28, deskY - 58, 56, 66, 4);
    ctx.fill();
    ctx.stroke();

    // Octagonal Andalusian golden Shamsa medallion illuminating with gild01
    const mx = lx;
    const my = deskY - 25;
    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#1E3A8A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + tSec * 0.26;
      const rr = (i % 2 === 0 ? 19 : 11) * (0.75 + 0.28 * gild01);
      const px = mx + Math.cos(a) * rr;
      const py = my + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const mu = (((tSec * 0.68 + i * 0.25) % 1) + 1) % 1;
      const mSin = Math.sin(mu * Math.PI);
      ctx.fillStyle = `rgba(255, 242, 178, ${(mSin * mSin * (0.42 + 0.48 * gild01) * (0.78 + 0.22 * shimmer)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx + Math.sin(tSec * 2.0 + i * 1.4) * 20, my - 12 - mu * 68, 2.2 + mSin * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "suspend_amber_mishkat_globe") {
    const glow01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 102;
    const py = groundY;
    const sway = Math.sin(tSec * 2.1) * 5.2;
    const gx = px - 18 + sway;
    const gy = py - 246;
    ctx.save();
    // Carved stone base & arched brass colonnade crane flush on groundY
    ctx.fillStyle = "#9C8F7A";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, py - 18, 44, 18);
    ctx.strokeRect(px - 22, py - 18, 44, 18);

    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(px + 8, py - 18);
    ctx.lineTo(px + 8, py - 294);
    ctx.quadraticCurveTo(px + 8, py - 314, px - 18, py - 300);
    ctx.stroke();

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px - 18, py - 300);
    ctx.lineTo(gx, gy - 20);
    ctx.stroke();

    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(gx, gy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 248, 214, ${(0.52 + 0.46 * glow01).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(gx, gy - 1, 9.5, 0, Math.PI * 2);
    ctx.fill();

    if (glow01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const lg = ctx.createRadialGradient(gx, gy, 8, gx, gy, 98 * glow01 + 26);
      lg.addColorStop(0, `rgba(255, 232, 150, ${(0.46 * glow01).toFixed(3)})`);
      lg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.24 * glow01).toFixed(3)})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(gx, gy, 98 * glow01 + 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (choreography === "align_brass_astrolabe_plinth") {
    const align01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const ax = (actor ? actor.x : cx) + 94;
    const ay = groundY;
    const cy = ay - 190;
    const rot = tSec * 0.58 + align01 * 0.9;
    ctx.save();
    // Carved walnut column plinth flush on groundY
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(ax - 16, cy + 28, 32, ay - (cy + 28));
    ctx.strokeRect(ax - 16, cy + 28, 32, ay - (cy + 28));
    ctx.fillRect(ax - 28, ay - 16, 56, 16);
    ctx.strokeRect(ax - 28, ay - 16, 56, 16);

    // Gleaming brass celestial astrolabe rings & rotating alidade
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(ax, cy, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(ax, cy, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(ax - Math.cos(rot) * 25, cy - Math.sin(rot) * 25);
    ctx.lineTo(ax + Math.cos(rot) * 25, cy + Math.sin(rot) * 25);
    ctx.stroke();

    if (align01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const bg = ctx.createLinearGradient(ax, cy - 24, ax, cy - 126);
      bg.addColorStop(0, `rgba(255, 246, 200, ${(0.52 * align01).toFixed(3)})`);
      bg.addColorStop(1, "rgba(255, 246, 200, 0)");
      ctx.strokeStyle = bg;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(ax, cy - 26);
      ctx.lineTo(ax, cy - 126);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (choreography === "calibrate_sanctuary_brass_orrery") {
    const turn01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const ox = (actor ? actor.x : cx) + 88;
    const oy = groundY;
    const orbY = oy - 168;
    const spin = Math.sin(tSec * 1.5) * 0.48 + turn01 * 0.7;
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(ox - 18, oy - 122, 36, 122);
    ctx.strokeRect(ox - 18, oy - 122, 36, 122);

    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(ox, orbY, 30, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(ox, orbY);
    ctx.rotate(spin);
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 12, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 28, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(ox, orbY, 6, ox, orbY, 54 + turn01 * 64);
    g.addColorStop(0, `rgba(254, 240, 138, ${(0.36 + turn01 * 0.28).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ox, orbY, 54 + turn01 * 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "kindle_sapphire_mihrab_qandil") {
    const ignite01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const qx = (actor ? actor.x : cx) + 92;
    const qy = groundY;
    const lampY = qy - 166;
    const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.1);
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(qx - 17, qy - 124, 34, 124);
    ctx.strokeRect(qx - 17, qy - 124, 34, 124);

    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.moveTo(qx - 16, qy - 124);
    ctx.lineTo(qx - 22, lampY - 26);
    ctx.lineTo(qx + 22, lampY - 26);
    ctx.lineTo(qx + 16, qy - 124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#93C5FD";
    ctx.beginPath();
    ctx.roundRect(qx - 10, lampY - 16, 20, 32, 4);
    ctx.fill();

    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.moveTo(qx - 24, lampY - 26);
    ctx.quadraticCurveTo(qx, lampY - 52, qx + 24, lampY - 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (actor) {
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(actor.sk.rHand.x, actor.sk.rHand.y);
      ctx.lineTo(qx - 8, lampY);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "screen";
    const rGlow = 52 + ignite01 * 88;
    const g = ctx.createRadialGradient(qx, lampY, 6, qx, lampY, rGlow);
    g.addColorStop(0, `rgba(96, 165, 250, ${((0.36 + ignite01 * 0.36) * pulse).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(254, 240, 138, ${((0.18 + ignite01 * 0.22) * pulse).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, lampY, rGlow, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "inscribe_walnut_naskh_desk") {
    const write01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const dx = (actor ? actor.x : cx) + 86;
    const dy = groundY;
    const topY = dy - 132;
    const shimmer = 0.78 + 0.22 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(dx - 24, topY + 12, 8, dy - (topY + 12));
    ctx.strokeRect(dx - 24, topY + 12, 8, dy - (topY + 12));
    ctx.fillRect(dx + 16, topY + 12, 8, dy - (topY + 12));
    ctx.strokeRect(dx + 16, topY + 12, 8, dy - (topY + 12));

    ctx.beginPath();
    ctx.moveTo(dx - 32, topY + 16);
    ctx.lineTo(dx + 32, topY - 4);
    ctx.lineTo(dx + 32, topY + 8);
    ctx.lineTo(dx - 32, topY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(dx - 20, topY + 12);
    ctx.lineTo(dx + 18, topY);
    ctx.lineTo(dx + 18, topY + 6);
    ctx.lineTo(dx - 20, topY + 18);
    ctx.closePath();
    ctx.fill();

    if (actor) {
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(actor.sk.rHand.x, actor.sk.rHand.y);
      ctx.lineTo(dx + 2, topY + 8);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + write01 * 64;
    const g = ctx.createRadialGradient(dx, topY + 8, 6, dx, topY + 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.34 + write01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, topY + 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "weave_amber_tasbih_sanctuary") {
    const weave01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const tx = (actor ? actor.x : cx) + 84;
    const ty = groundY;
    const topY = ty - 126;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#78421B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(tx - 26, topY, 52, 10);
    ctx.strokeRect(tx - 26, topY, 52, 10);
    ctx.fillRect(tx - 20, topY + 10, 7, ty - (topY + 10));
    ctx.strokeRect(tx - 20, topY + 10, 7, ty - (topY + 10));
    ctx.fillRect(tx + 13, topY + 10, 7, ty - (topY + 10));
    ctx.strokeRect(tx + 13, topY + 10, 7, ty - (topY + 10));

    if (actor) {
      const bHx = actor.sk.lHand.x;
      const bHy = actor.sk.lHand.y;
      const fHx = actor.sk.rHand.x;
      const fHy = actor.sk.rHand.y;
      const midX = (bHx + fHx) * 0.5 + 10;
      const midY = Math.max(bHy, fHy) + 28;
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bHx, bHy);
      ctx.quadraticCurveTo(midX, midY, fHx, fHy);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const u = (i + 0.5) / 7;
        const inv = 1 - u;
        const bx = inv * inv * bHx + 2 * inv * u * midX + u * u * fHx;
        const by = inv * inv * bHy + 2 * inv * u * midY + u * u * fHy;
        ctx.fillStyle = i === 3 ? "#FEF08A" : "#F59E0B";
        ctx.beginPath();
        ctx.arc(bx, by, i === 3 ? 4.8 : 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + weave01 * 62;
    const g = ctx.createRadialGradient(tx, topY - 22, 6, tx, topY - 22, glowR);
    g.addColorStop(0, `rgba(253, 224, 71, ${((0.32 + weave01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, topY - 22, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "kindle_jade_courtyard_mishkat") {
    const glow01 = smoothstep(clamp01((p - 0.30) / 0.52));
    const actor = instances[0];
    const ax = (actor ? actor.x : cx) + 92;
    const ay = groundY;
    const archTopY = ay - 260;
    const lampY = ay - 204;
    const sway = Math.sin(tSec * 1.9) * 4;
    const pulse = 0.84 + 0.16 * Math.sin(tSec * 3.1);
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(ax - 22, ay - 20, 44, 20);
    ctx.strokeRect(ax - 22, ay - 20, 44, 20);

    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(ax + 10, ay - 20);
    ctx.lineTo(ax + 10, archTopY + 14);
    ctx.quadraticCurveTo(ax + 10, archTopY - 12, ax - 10, archTopY + 6);
    ctx.stroke();

    const lx = ax - 10 + sway;
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(ax - 10, archTopY + 6);
    ctx.lineTo(lx, lampY - 16);
    ctx.stroke();

    ctx.fillStyle = "#10B981";
    ctx.beginPath();
    ctx.moveTo(lx - 13, lampY - 16);
    ctx.lineTo(lx + 13, lampY - 16);
    ctx.lineTo(lx + 16, lampY + 8);
    ctx.lineTo(lx, lampY + 22);
    ctx.lineTo(lx - 16, lampY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.arc(lx, lampY - 2, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "screen";
    const rGlow = 56 + glow01 * 96;
    const g = ctx.createRadialGradient(lx, lampY, 6, lx, lampY, rGlow);
    g.addColorStop(0, `rgba(167, 243, 208, ${((0.36 + glow01 * 0.42) * pulse).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(16, 185, 129, ${(0.22 * glow01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, lampY, rGlow, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_lapis_muhaqqaq_folio") {
    const gild01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const dx = (actor ? actor.x : cx) + 86;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.78 + 0.22 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#4A2C16";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(dx - 30, topY + 14);
    ctx.lineTo(dx + 30, topY - 4);
    ctx.lineTo(dx + 28, dy);
    ctx.lineTo(dx - 28, dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.moveTo(dx - 22, topY + 10);
    ctx.lineTo(dx + 22, topY - 5);
    ctx.lineTo(dx + 24, topY + 5);
    ctx.lineTo(dx - 20, topY + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(dx - 16, topY + 10);
    ctx.lineTo(dx + 16, topY - 2);
    ctx.lineTo(dx + 18, topY + 4);
    ctx.lineTo(dx - 14, topY + 16);
    ctx.closePath();
    ctx.fill();

    if (actor) {
      ctx.strokeStyle = "#F5C76B";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(actor.sk.rHand.x, actor.sk.rHand.y);
      ctx.lineTo(dx + 2, topY + 8);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + gild01 * 68;
    const g = ctx.createRadialGradient(dx, topY + 6, 6, dx, topY + 6, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.34 + gild01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(59, 130, 246, ${(0.20 * gild01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, topY + 6, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pass 41: Samarkand octagonal lapis-and-gold mosaic tile easel
  if (choreography === "gild_lapis_mosaic_easel") {
    const gild01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const ex = (actor ? actor.x : cx) + 92;
    const ty = groundY - 192;
    ctx.save();
    ctx.strokeStyle = "#5C3A21";
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(ex - 26, groundY);
    ctx.lineTo(ex - 4, ty - 34);
    ctx.moveTo(ex + 28, groundY);
    ctx.lineTo(ex + 6, ty - 34);
    ctx.stroke();

    ctx.fillStyle = "#1D4ED8";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = ex + Math.cos(a) * 32;
      const py = ty + Math.sin(a) * 32;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    const r = 10 + 16 * gild01;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + tSec * 0.2;
      const rr = i % 2 === 0 ? r : r * 0.48;
      const px = ex + Math.cos(a) * rr;
      const py = ty + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Pass 41: Qayrawan multi-tier brass chandelier hoist frame
  if (choreography === "hoist_qayrawan_sanctuary_lamp") {
    const hoist01 = smoothstep(clamp01((p - 0.22) / 0.58));
    const actor = instances[0];
    const wx = (actor ? actor.x : cx) + 96;
    const lx = wx + 22;
    const ly = lerp(groundY - 156, groundY - 238, hoist01);
    const sway = Math.sin(tSec * 2.1) * 4.5;
    ctx.save();
    ctx.fillStyle = "#9C8F7A";
    ctx.fillRect(wx - 20, groundY - 18, 40, 18);
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(wx, groundY - 18);
    ctx.lineTo(wx, groundY - 296);
    ctx.quadraticCurveTo(wx, groundY - 314, lx, groundY - 306);
    ctx.stroke();

    ctx.strokeStyle = "#F5E1B0";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, groundY - 306);
    ctx.lineTo(lx + sway, ly - 18);
    ctx.stroke();

    ctx.fillStyle = "#D9A441";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(lx + sway, ly - 4, 22, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(lx + sway, ly + 10, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (hoist01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const lg = ctx.createRadialGradient(lx + sway, ly, 6, lx + sway, ly, 84 * hoist01 + 28);
      lg.addColorStop(0, `rgba(255, 240, 178, ${(0.48 * hoist01).toFixed(3)})`);
      lg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.24 * hoist01).toFixed(3)})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx + sway, ly, 84 * hoist01 + 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Pass 41: Turned walnut celestial armillary sphere pedestal
  if (choreography === "align_walnut_armillary_meridian") {
    const align01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const actor = instances[0];
    const ax = (actor ? actor.x : cx) + 94;
    const cy = groundY - 190;
    const rot = tSec * 0.55 + align01 * 1.1;
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(ax - 16, cy + 30, 32, groundY - (cy + 30));
    ctx.strokeRect(ax - 16, cy + 30, 32, groundY - (cy + 30));
    ctx.fillRect(ax - 28, groundY - 16, 56, 16);
    ctx.strokeRect(ax - 28, groundY - 16, 56, 16);

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ax, cy, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ax, cy, 28, Math.max(5, Math.abs(Math.cos(rot)) * 24), 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ax, cy, Math.max(5, Math.abs(Math.sin(rot)) * 24), 28, -0.32, 0, Math.PI * 2);
    ctx.stroke();

    if (align01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const bg = ctx.createLinearGradient(ax, cy - 26, ax, cy - 130);
      bg.addColorStop(0, `rgba(255, 246, 200, ${(0.54 * align01).toFixed(3)})`);
      bg.addColorStop(1, "rgba(255, 246, 200, 0)");
      ctx.strokeStyle = bg;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(ax, cy - 28);
      ctx.lineTo(ax, cy - 130);
      ctx.stroke();
    }
    ctx.restore();
  }


  // Pass 44: Bukhara turquoise-inlaid crescent dome finial on fluted sandstone pedestal
  if (choreography === "polish_bukhara_turquoise_finial_sanctuary") {
    const polish01 = smoothstep(clamp01((p - 0.18) / 0.62));
    const actor = instances[0];
    const ax = (actor ? actor.x : cx) + 96;
    const cy = groundY - 178;
    ctx.save();
    ctx.fillStyle = "#C9B79C";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(ax - 22, cy + 28, 44, groundY - (cy + 28));
    ctx.strokeRect(ax - 22, cy + 28, 44, groundY - (cy + 28));
    ctx.fillRect(ax - 32, cy + 16, 64, 12);
    ctx.strokeRect(ax - 32, cy + 16, 64, 12);

    ctx.fillStyle = "#0D9488";
    ctx.beginPath();
    ctx.arc(ax, cy - 4, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(ax, cy - 36, 17, 0.25 * Math.PI, 1.75 * Math.PI, false);
    ctx.stroke();

    if (polish01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(ax, cy - 10, 6, ax, cy - 10, 92 * polish01 + 26);
      g.addColorStop(0, `rgba(94, 234, 212, ${(0.52 * polish01).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(253, 224, 132, ${(0.24 * polish01).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ax, cy - 10, 92 * polish01 + 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Pass 44: Tall arched walnut hoist stand & ascending Damascus amber qandil
  if (choreography === "hoist_damascus_amber_qandil_arch") {
    const hoist01 = smoothstep(clamp01((p - 0.16) / 0.64));
    const actor = instances[0];
    const wx = (actor ? actor.x : cx) + 106;
    const lx = wx - 42;
    const ly = lerp(groundY - 134, groundY - 246, hoist01);
    const sway = Math.sin(tSec * 2.5) * 4;
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(wx - 20, groundY - 18, 40, 18);
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(wx, groundY - 18);
    ctx.lineTo(wx, groundY - 300);
    ctx.quadraticCurveTo(wx, groundY - 318, lx, groundY - 308);
    ctx.stroke();

    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, groundY - 308);
    ctx.lineTo(lx + sway, ly - 18);
    ctx.stroke();

    ctx.fillStyle = "#F59E0B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(lx + sway, ly, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.moveTo(lx + sway - 14, ly - 18);
    ctx.lineTo(lx + sway, ly - 32);
    ctx.lineTo(lx + sway + 14, ly - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (hoist01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const lg = ctx.createRadialGradient(lx + sway, ly, 6, lx + sway, ly, 88 * hoist01 + 28);
      lg.addColorStop(0, `rgba(255, 240, 178, ${(0.52 * hoist01).toFixed(3)})`);
      lg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.26 * hoist01).toFixed(3)})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx + sway, ly, 88 * hoist01 + 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Pass 44: Tilted cedar easel & gilded Cordoba Thuluth calligraphy panel
  if (choreography === "inscribe_cordoba_thuluth_sanctuary") {
    const gild01 = smoothstep(clamp01((p - 0.18) / 0.62));
    const actor = instances[0];
    const ex = (actor ? actor.x : cx) + 98;
    const ey = groundY - 196;
    ctx.save();
    ctx.strokeStyle = "#6B3E26";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(ex - 28, groundY);
    ctx.lineTo(ex, groundY - 266);
    ctx.moveTo(ex + 28, groundY);
    ctx.lineTo(ex, groundY - 266);
    ctx.stroke();

    ctx.fillStyle = "#15263F";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.6;
    ctx.fillRect(ex - 36, ey - 48, 72, 96);
    ctx.strokeRect(ex - 36, ey - 48, 72, 96);

    ctx.strokeStyle = `rgba(253, 224, 132, ${(0.56 + 0.42 * gild01).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(ex - 22, ey - 16);
    ctx.bezierCurveTo(ex - 6, ey - 30, ex + 8, ey - 4, ex + 22, ey - 18);
    ctx.moveTo(ex - 20, ey + 10);
    ctx.quadraticCurveTo(ex, ey + 26, ex + 20, ey + 8);
    ctx.stroke();

    if (gild01 > 0.04) {
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(ex, ey, 8, ex, ey, 86 * gild01 + 24);
      sg.addColorStop(0, `rgba(254, 240, 138, ${(0.44 * gild01).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(ex, ey, 86 * gild01 + 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  if (choreography === "align_sanctuary_qibla_armillary") {
    const dial01 = smoothstep(clamp01((p - 0.28) / 0.56));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 86;
    const py = groundY;
    const sphereY = py - 154;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, py - 14, 44, 14);
    ctx.strokeRect(px - 22, py - 14, 44, 14);
    ctx.fillRect(px - 13, sphereY + 34, 26, py - 14 - (sphereY + 34));
    ctx.strokeRect(px - 13, sphereY + 34, 26, py - 14 - (sphereY + 34));

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(px, sphereY, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(px, sphereY, 24, 10, 0.26 + dial01 * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(px, sphereY, 10, 24, -0.30 - dial01 * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px - 18, sphereY + 8);
    ctx.lineTo(px + 18, sphereY - 8);
    ctx.stroke();

    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + dial01 * 72;
    const g = ctx.createRadialGradient(px, sphereY, 6, px, sphereY, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.38 + dial01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(52, 211, 153, ${(0.20 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, sphereY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "raise_emerald_fanous_courtyard_post") {
    const hoist01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const postX = (actor ? actor.x : cx) + 96;
    const py = groundY;
    const hookY = py - 228;
    const fanousX = postX - 24;
    const fanousY = lerp(py - 146, hookY + 28, hoist01);
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 3.0);
    ctx.save();
    ctx.fillStyle = "#94A3B8";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 16, py - 14, 32, 14);
    ctx.strokeRect(postX - 16, py - 14, 32, 14);
    ctx.fillRect(postX - 8, hookY, 16, py - 14 - hookY);
    ctx.strokeRect(postX - 8, hookY, 16, py - 14 - hookY);

    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(postX, hookY + 6);
    ctx.quadraticCurveTo(postX - 14, hookY - 12, fanousX, hookY + 4);
    ctx.stroke();

    ctx.fillStyle = "#10B981";
    ctx.beginPath();
    ctx.moveTo(fanousX - 12, fanousY - 14);
    ctx.lineTo(fanousX + 12, fanousY - 14);
    ctx.lineTo(fanousX + 16, fanousY + 4);
    ctx.lineTo(fanousX + 9, fanousY + 18);
    ctx.lineTo(fanousX - 9, fanousY + 18);
    ctx.lineTo(fanousX - 16, fanousY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(fanousX, fanousY + 1, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "screen";
    const glowR = 58 + hoist01 * 88;
    const g = ctx.createRadialGradient(fanousX, fanousY, 8, fanousX, fanousY, glowR);
    g.addColorStop(0, `rgba(110, 231, 183, ${((0.40 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(254, 240, 138, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fanousX, fanousY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "bind_walnut_hadith_codex_press") {
    const press01 = smoothstep(clamp01((p - 0.28) / 0.54));
    const actor = instances[0];
    const dx = (actor ? actor.x : cx) + 86;
    const dy = groundY;
    const topY = dy - 130;
    const shimmer = 0.78 + 0.22 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#4A2E19";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(dx - 26, topY + 10, 8, dy - (topY + 10));
    ctx.strokeRect(dx - 26, topY + 10, 8, dy - (topY + 10));
    ctx.fillRect(dx + 18, topY + 10, 8, dy - (topY + 10));
    ctx.strokeRect(dx + 18, topY + 10, 8, dy - (topY + 10));
    ctx.fillRect(dx - 34, topY, 68, 11);
    ctx.strokeRect(dx - 34, topY, 68, 11);

    ctx.fillStyle = "#065F46";
    ctx.fillRect(dx - 20, topY - 12, 40, 12);
    ctx.strokeRect(dx - 20, topY - 12, 40, 12);

    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(dx - 18, topY - 12);
    ctx.lineTo(dx - 18, topY - 34);
    ctx.moveTo(dx + 18, topY - 12);
    ctx.lineTo(dx + 18, topY - 34);
    ctx.moveTo(dx - 24, topY - 26 + press01 * 5);
    ctx.lineTo(dx + 24, topY - 26 + press01 * 5);
    ctx.stroke();

    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + press01 * 64;
    const g = ctx.createRadialGradient(dx, topY - 10, 6, dx, topY - 10, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.34 + press01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, topY - 10, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_sanctuary_cordoba_sundial") {
    const dial01 = smoothstep(clamp01((p - 0.26) / 0.54));
    const actor = instances[0];
    const px = (actor ? actor.x : cx) + 86;
    const py = groundY;
    const topY = py - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.6);
    ctx.save();
    ctx.fillStyle = "#D6C7B2";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 26, py - 14, 52, 14);
    ctx.strokeRect(px - 26, py - 14, 52, 14);
    ctx.fillRect(px - 14, topY + 12, 28, py - 14 - (topY + 12));
    ctx.strokeRect(px - 14, topY + 12, 28, py - 14 - (topY + 12));
    ctx.fillRect(px - 28, topY, 56, 12);
    ctx.strokeRect(px - 28, topY, 56, 12);

    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(px, topY - 3, 24, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const gSweep = -8 + dial01 * 16;
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.moveTo(px - 10, topY - 3);
    ctx.lineTo(px + gSweep, topY - 28);
    ctx.lineTo(px + 10, topY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + dial01 * 72;
    const g = ctx.createRadialGradient(px, topY - 12, 6, px, topY - 12, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.36 + dial01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, topY - 12, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_cordoba_crescent_qandil_crane") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const postX = (actor ? actor.x : cx) + 102;
    const hookY = groundY - 224;
    const qx = postX - 28;
    const qy = lerp(groundY - 142, hookY + 28, hoist01);
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 3.0);
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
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
    ctx.arc(qx, qy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.arc(qx, qy, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "screen";
    const glowR = 60 + hoist01 * 90;
    const g = ctx.createRadialGradient(qx, qy, 8, qx, qy, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.42 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 158, 11, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "unfurl_cedar_kufic_scroll_lectern") {
    const unfurl01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const actor = instances[0];
    const lx = (actor ? actor.x : cx) + 86;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.78 + 0.22 * Math.sin(tSec * 2.7);
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);

    const scrollW = 24 + unfurl01 * 28;
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(lx - scrollW * 0.5, topY - 16, scrollW, 16);
    ctx.strokeRect(lx - scrollW * 0.5, topY - 16, scrollW, 16);
    ctx.fillStyle = "#D97706";
    ctx.fillRect(lx - scrollW * 0.5 - 5, topY - 19, 6, 22);
    ctx.fillRect(lx + scrollW * 0.5 - 1, topY - 19, 6, 22);

    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + unfurl01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.34 + unfurl01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_fez_water_astrolabe") {
    const sweep01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 68;
    const dy = groundY;
    const topY = dy - 132;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.6);
    ctx.save();
    // Zero-slide carved Fez cedar pedestal grounded flush on groundY
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, dy - 12, 44, 12);
    ctx.strokeRect(px - 22, dy - 12, 44, 12);
    ctx.fillRect(px - 9, topY + 12, 18, dy - 12 - (topY + 12));
    ctx.strokeRect(px - 9, topY + 12, 18, dy - 12 - (topY + 12));
    ctx.fillRect(px - 28, topY, 56, 12);
    ctx.strokeRect(px - 28, topY, 56, 12);
    // Turquoise water basin + brass astrolabe ring & rotating alidade
    ctx.fillStyle = "#0F766E";
    ctx.beginPath();
    ctx.ellipse(px, topY - 2, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const ringY = topY - 34;
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(px, ringY, 22, 0, Math.PI * 2);
    ctx.stroke();
    const ang = -0.6 + sweep01 * 1.15;
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(ang) * 24, ringY - Math.sin(ang) * 24);
    ctx.lineTo(px + Math.cos(ang) * 24, ringY + Math.sin(ang) * 24);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + sweep01 * 62;
    const g = ctx.createRadialGradient(px, ringY, 6, px, ringY, glowR);
    g.addColorStop(0, `rgba(45, 212, 191, ${((0.36 + sweep01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, ringY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_qarawiyyin_bronze_fanous_winch") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const postX = cx + 88;
    const dy = groundY;
    const hookY = dy - 266;
    const qx = postX - 38;
    const qy = lerp(dy - 122, hookY + 56, hoist01);
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#D6C7B2";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 16, dy - 14, 32, 14);
    ctx.strokeRect(postX - 16, dy - 14, 32, 14);
    ctx.fillRect(postX - 7, hookY, 14, dy - 14 - hookY);
    ctx.strokeRect(postX - 7, hookY, 14, dy - 14 - hookY);
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(postX, hookY + 8);
    ctx.quadraticCurveTo(postX - 18, hookY - 12, qx, hookY + 4);
    ctx.lineTo(qx, qy - 18);
    ctx.stroke();
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(qx, qy - 18);
    ctx.lineTo(qx + 14, qy - 7);
    ctx.lineTo(qx + 14, qy + 9);
    ctx.lineTo(qx, qy + 18);
    ctx.lineTo(qx - 14, qy + 9);
    ctx.lineTo(qx - 14, qy - 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2DD4BF";
    ctx.beginPath();
    ctx.arc(qx, qy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 8, qx, qy, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.42 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(45, 212, 191, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_maghribi_mushaf_scriptorium") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    // Open Maghribi Mushaf folio with gold leaf illumination sweep
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(lx - 26, topY - 14, 24, 14);
    ctx.strokeRect(lx - 26, topY - 14, 24, 14);
    ctx.fillRect(lx + 2, topY - 14, 24, 14);
    ctx.strokeRect(lx + 2, topY - 14, 24, 14);
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(lx - 22, topY - 8);
    ctx.lineTo(lx - 22 + stroke01 * 42, topY - 8);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "inlay_alhambra_muqarnas_workshop") {
    const inst = instances[0];
    const bx = inst.x + 88 * inst.effScale;
    const topY = groundY - 122 * inst.effScale;
    const craft01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const shimmer = 0.86 + 0.14 * Math.sin(tSec * 2.5);
    ctx.save();
    // Floor-grounded walnut marquetry bench
    ctx.fillStyle = "#5E381E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(bx - 30, topY, 60, 10);
    ctx.strokeRect(bx - 30, topY, 60, 10);
    ctx.fillRect(bx - 24, topY + 10, 8, groundY - (topY + 10));
    ctx.strokeRect(bx - 24, topY + 10, 8, groundY - (topY + 10));
    ctx.fillRect(bx + 16, topY + 10, 8, groundY - (topY + 10));
    ctx.strokeRect(bx + 16, topY + 10, 8, groundY - (topY + 10));
    // Carved Alhambra cedar muqarnas star plaque
    ctx.fillStyle = "#7C4A24";
    ctx.fillRect(bx - 24, topY - 46, 48, 46);
    ctx.strokeRect(bx - 24, topY - 46, 48, 46);
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 15 : 8.5;
      const px = bx + Math.cos(a) * r;
      const py = topY - 23 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + craft01 * 58;
    const g = ctx.createRadialGradient(bx, topY - 23, 6, bx, topY - 23, glowR);
    g.addColorStop(0, `rgba(254, 243, 199, ${((0.34 + craft01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, topY - 23, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "align_granada_qibla_quadrant_courtyard") {
    const inst = instances[0];
    const px = inst.x + 86 * inst.effScale;
    const topY = groundY - 128 * inst.effScale;
    const sight01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.4);
    ctx.save();
    // Floor-grounded Granada marble plinth
    ctx.fillStyle = "#E7E2D8";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, groundY - 14, 44, 14);
    ctx.strokeRect(px - 22, groundY - 14, 44, 14);
    ctx.fillRect(px - 12, topY + 8, 24, groundY - 14 - (topY + 8));
    ctx.strokeRect(px - 12, topY + 8, 24, groundY - 14 - (topY + 8));
    ctx.fillRect(px - 20, topY, 40, 8);
    ctx.strokeRect(px - 20, topY, 40, 8);
    // Brass Qibla quadrant arc
    ctx.save();
    ctx.translate(px, topY - 24);
    ctx.rotate(-0.18 + sight01 * 0.34);
    ctx.fillStyle = "#D99B2B";
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.arc(0, -14, 24, 0, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + sight01 * 62;
    const g = ctx.createRadialGradient(px, topY - 20, 6, px, topY - 20, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.36 + sight01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, topY - 20, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_alhambra_amber_qandil_arch") {
    const inst = instances[0];
    const hx = inst.x + 90 * inst.effScale;
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const archTopY = groundY - 236 * inst.effScale;
    const qx = hx - 12;
    const qy = lerp(groundY - 134 * inst.effScale, groundY - 190 * inst.effScale, hoist01);
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.8);
    ctx.save();
    // Floor-grounded Granada marble hoist stand + bronze crane
    ctx.fillStyle = "#D6C7B2";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(hx - 18, groundY - 14, 36, 14);
    ctx.strokeRect(hx - 18, groundY - 14, 36, 14);
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(hx, groundY - 14);
    ctx.lineTo(hx, archTopY + 14);
    ctx.quadraticCurveTo(hx, archTopY, qx, archTopY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, archTopY + 8);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(qx, qy - 16);
    ctx.lineTo(qx + 12, qy - 5);
    ctx.lineTo(qx + 10, qy + 10);
    ctx.lineTo(qx, qy + 16);
    ctx.lineTo(qx - 10, qy + 10);
    ctx.lineTo(qx - 12, qy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(255, 247, 204, ${((0.46 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(245, 158, 11, ${((0.24 + hoist01 * 0.22) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_granada_celestial_globe") {
    const turn01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const cyGlobe = topY - 30;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.6);
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, dy - 12, 44, 12);
    ctx.strokeRect(px - 22, dy - 12, 44, 12);
    ctx.fillRect(px - 9, topY + 10, 18, dy - 12 - (topY + 10));
    ctx.strokeRect(px - 9, topY + 10, 18, dy - 12 - (topY + 10));
    ctx.fillRect(px - 26, topY, 52, 10);
    ctx.strokeRect(px - 26, topY, 52, 10);
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(px, cyGlobe, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.arc(px, cyGlobe, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(px, cyGlobe);
    ctx.rotate(-0.5 + turn01 * 1.15);
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 50 + turn01 * 62;
    const g = ctx.createRadialGradient(px, cyGlobe, 6, px, cyGlobe, glowR);
    g.addColorStop(0, `rgba(147, 197, 253, ${((0.36 + turn01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, cyGlobe, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_alhambra_cobalt_qandil_winch") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const postX = cx + 88;
    const dy = groundY;
    const topY = dy - 266;
    const qx = postX - 28;
    const qy = lerp(dy - 144, topY + 48, hoist01);
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#E2E8F0";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 18, dy - 14, 36, 14);
    ctx.strokeRect(postX - 18, dy - 14, 36, 14);
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(postX, dy - 14);
    ctx.lineTo(postX, topY + 18);
    ctx.quadraticCurveTo(postX, topY, qx, topY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 8);
    ctx.lineTo(qx, qy - 18);
    ctx.stroke();
    ctx.fillStyle = "#1D4ED8";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(qx, qy - 18);
    ctx.lineTo(qx + 13, qy - 5);
    ctx.lineTo(qx + 11, qy + 12);
    ctx.lineTo(qx, qy + 19);
    ctx.lineTo(qx - 11, qy + 12);
    ctx.lineTo(qx - 13, qy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 8, qx, qy, glowR);
    g.addColorStop(0, `rgba(147, 197, 253, ${((0.42 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "bind_andalusi_codex_scriptorium") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#5C3A21";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#1E3A8A";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(lx - 20, topY - 10, Math.max(8, 40 * stroke01), 4.5);
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "sight_samarkand_meridian_sextant") {
    const sweep01 = smoothstep(clamp01((p - 0.22) / 0.58));
    const sx = cx + 88;
    const dy = groundY;
    const arcCy = dy - 168;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#1E3A8A";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(sx - 24, dy - 14, 48, 14);
    ctx.strokeRect(sx - 24, dy - 14, 48, 14);
    ctx.fillRect(sx - 12, dy - 126, 24, 112);
    ctx.strokeRect(sx - 12, dy - 126, 24, 112);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.arc(sx, arcCy, 42, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();
    const ang = lerp(Math.PI * 0.72, Math.PI * 1.28, sweep01);
    ctx.strokeStyle = "#FEF9C3";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, arcCy);
    ctx.lineTo(sx + Math.cos(ang) * 42, arcCy + Math.sin(ang) * 42);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + sweep01 * 68;
    const g = ctx.createRadialGradient(sx, arcCy, 6, sx, arcCy, glowR);
    g.addColorStop(0, `rgba(147, 197, 253, ${((0.38 + sweep01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(253, 224, 132, ${(0.22 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, arcCy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_sultan_hassan_qandil_winch") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.58));
    const postX = cx + 82;
    const dy = groundY;
    const topY = dy - 264;
    const qx = postX - 24;
    const qy = lerp(dy - 144, topY + 46, hoist01);
    const shimmer = 0.84 + 0.16 * Math.sin(tSec * 3.2);
    ctx.save();
    ctx.fillStyle = "#D6C5A5";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 9, topY, 18, dy - topY);
    ctx.strokeRect(postX - 9, topY, 18, dy - topY);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(postX, topY + 12);
    ctx.quadraticCurveTo(postX - 18, topY - 6, qx, topY + 12);
    ctx.stroke();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 12);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(qx - 12, qy - 16);
    ctx.lineTo(qx + 12, qy - 16);
    ctx.quadraticCurveTo(qx + 17, qy + 2, qx + 10, qy + 18);
    ctx.lineTo(qx - 10, qy + 18);
    ctx.quadraticCurveTo(qx - 17, qy + 2, qx - 12, qy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 76;
    const g = ctx.createRadialGradient(qx, qy, 8, qx, qy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.44 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 158, 11, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "gild_cairo_mamluk_codex_desk") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#56321B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#78350F";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 5.5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "sight_qayrawan_equatorial_ring") {
    const turn01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 70;
    const dy = groundY;
    const topY = dy - 140;
    const cyRing = topY - 36;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#C9B79C";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 24, dy - 14, 48, 14);
    ctx.strokeRect(px - 24, dy - 14, 48, 14);
    ctx.fillRect(px - 12, topY + 12, 24, dy - 26 - topY);
    ctx.strokeRect(px - 12, topY + 12, 24, dy - 26 - topY);
    ctx.fillRect(px - 26, topY, 52, 12);
    ctx.strokeRect(px - 26, topY, 52, 12);
    ctx.strokeStyle = "#EAB308";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(px, cyRing, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(px, cyRing);
    ctx.rotate(-0.45 + turn01 * 1.1);
    ctx.strokeStyle = "#5EEAD4";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 8.5, 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + turn01 * 64;
    const g = ctx.createRadialGradient(px, cyRing, 6, px, cyRing, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.38 + turn01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(45, 212, 191, ${(0.20 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, cyRing, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_qayrawan_amber_qandil_pulley") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const postX = cx + 88;
    const dy = groundY;
    const topY = dy - 266;
    const qx = postX - 28;
    const qy = lerp(dy - 144, topY + 48, hoist01);
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#C7B69B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 18, dy - 14, 36, 14);
    ctx.strokeRect(postX - 18, dy - 14, 36, 14);
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(postX, dy - 14);
    ctx.lineTo(postX, topY + 18);
    ctx.quadraticCurveTo(postX, topY, qx, topY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 8);
    ctx.lineTo(qx, qy - 18);
    ctx.stroke();
    ctx.fillStyle = "#F59E0B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(qx, qy - 18);
    ctx.lineTo(qx + 13, qy - 5);
    ctx.lineTo(qx + 11, qy + 12);
    ctx.lineTo(qx, qy + 19);
    ctx.lineTo(qx - 11, qy + 12);
    ctx.lineTo(qx - 13, qy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 8, qx, qy, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.44 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(45, 212, 191, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_samarkand_lapis_codex") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#543219";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(lx - 24, topY - 14, 48, 14);
    ctx.strokeRect(lx - 24, topY - 14, 48, 14);
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.arc(lx, topY - 7, 5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(96, 165, 250, ${((0.36 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(254, 240, 138, ${(0.22 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (choreography === "carve_qayrawan_minbar_workshop") {
    const inst = instances[0];
    const bx = inst.x + 86 * inst.effScale;
    const benchY = groundY - 96 * inst.effScale;
    const craft01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.7);
    ctx.save();
    // Carved teak Qayrawan minbar workbench + octagram rosette panel
    ctx.fillStyle = "#5C371E";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(bx - 34, benchY, 68, 10);
    ctx.strokeRect(bx - 34, benchY, 68, 10);
    ctx.fillRect(bx - 26, benchY + 10, 7, groundY - (benchY + 10));
    ctx.fillRect(bx + 19, benchY + 10, 7, groundY - (benchY + 10));
    ctx.fillStyle = "#7A4A27";
    ctx.fillRect(bx - 24, benchY - 54, 48, 54);
    ctx.strokeRect(bx - 24, benchY - 54, 48, 54);
    const starY = benchY - 27;
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.2;
    for (let rot = 0; rot < 2; rot++) {
      ctx.save();
      ctx.translate(bx, starY);
      ctx.rotate((rot * Math.PI) / 4);
      ctx.strokeRect(-11, -11, 22, 22);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + craft01 * 58;
    const g = ctx.createRadialGradient(bx, starY, 5, bx, starY, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.40 + craft01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, starY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_samarkand_sextant_observatory") {
    const inst = instances[0];
    const px = inst.x + 88 * inst.effScale;
    const plinthY = groundY - 114 * inst.effScale;
    const sweep01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const alidadeAngle = -0.68 + sweep01 * 1.15;
    const shimmer = 0.84 + 0.16 * Math.sin(tSec * 2.9);
    ctx.save();
    // Carved Samarkand marble plinth with turquoise inlay band
    ctx.fillStyle = "#D8CFC2";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, plinthY, 44, groundY - plinthY);
    ctx.strokeRect(px - 22, plinthY, 44, groundY - plinthY);
    ctx.fillStyle = "#0F766E";
    ctx.fillRect(px - 18, plinthY + 14, 36, 9);
    // Graduated brass meridian sextant arc & sweeping alidade
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.arc(px, plinthY - 4, 42, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    const ax = px + Math.cos(Math.PI * 1.5 + alidadeAngle) * 48;
    const ay = plinthY - 4 + Math.sin(Math.PI * 1.5 + alidadeAngle) * 48;
    ctx.strokeStyle = "#FEF9C3";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px, plinthY - 4);
    ctx.lineTo(ax, ay);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 44 + sweep01 * 62;
    const g = ctx.createRadialGradient(ax, ay, 4, ax, ay, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.46 + sweep01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(45, 212, 191, ${(0.20 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ax, ay, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_qayrawan_chandelier_sanctuary") {
    const inst = instances[0];
    const hx = inst.x + 92 * inst.effScale;
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const archTopY = groundY - 242 * inst.effScale;
    const qx = hx - 16;
    const qy = lerp(groundY - 134 * inst.effScale, groundY - 196 * inst.effScale, hoist01);
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.8);
    ctx.save();
    // Floor-grounded sandstone Qayrawan winch stanchion + bronze jib
    ctx.fillStyle = "#B99972";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(hx - 14, groundY - 14, 28, 14);
    ctx.strokeRect(hx - 14, groundY - 14, 28, 14);
    ctx.strokeStyle = "#B47B22";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(hx, groundY - 14);
    ctx.lineTo(hx, archTopY + 14);
    ctx.quadraticCurveTo(hx, archTopY, qx, archTopY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, archTopY + 8);
    ctx.lineTo(qx, qy - 12);
    ctx.stroke();
    // Two-tier pierced-bronze Qayrawan chandelier rings
    ctx.fillStyle = "#B47B22";
    ctx.beginPath();
    ctx.ellipse(qx, qy - 2, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(qx, qy + 9, 22, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 76;
    const g = ctx.createRadialGradient(qx, qy + 4, 6, qx, qy + 4, glowR);
    g.addColorStop(0, `rgba(255, 247, 204, ${((0.48 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(245, 158, 11, ${((0.24 + hoist01 * 0.22) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy + 4, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "carve_konya_turquoise_star_workshop") {
    const inst = instances[0];
    const bx = inst.x + 86 * inst.effScale;
    const work01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const topY = groundY - 84 * inst.effScale;
    const starY = topY - 26 * inst.effScale;
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.6);
    ctx.save();
    ctx.fillStyle = "#5E371E";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(bx - 30, topY, 60, 8);
    ctx.strokeRect(bx - 30, topY, 60, 8);
    ctx.fillRect(bx - 24, topY + 8, 7, groundY - topY - 8);
    ctx.fillRect(bx + 17, topY + 8, 7, groundY - topY - 8);
    ctx.fillStyle = "#0F766E";
    ctx.fillRect(bx - 22, topY - 46, 44, 46);
    ctx.strokeRect(bx - 22, topY - 46, 44, 46);
    ctx.save();
    ctx.translate(bx, starY);
    ctx.rotate(work01 * 0.45);
    ctx.strokeStyle = "#99F6E4";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-12, -12, 24, 24);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = "#FEF08A";
    ctx.strokeRect(-12, -12, 24, 24);
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + work01 * 62;
    const g = ctx.createRadialGradient(bx, starY, 5, bx, starY, glowR);
    g.addColorStop(0, `rgba(153, 246, 228, ${((0.44 + work01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, starY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "align_baghdad_armillary_observatory") {
    const inst = instances[0];
    const px = inst.x + 90 * inst.effScale;
    const align01 = smoothstep(clamp01((p - 0.22) / 0.58));
    const topY = groundY - 92 * inst.effScale;
    const sy = topY - 30 * inst.effScale;
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.5);
    ctx.save();
    ctx.fillStyle = "#D8CFC2";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 20, groundY - 12, 40, 12);
    ctx.fillRect(px - 13, topY, 26, groundY - topY - 12);
    ctx.strokeRect(px - 13, topY, 26, groundY - topY - 12);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(px, sy, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(px, sy);
    ctx.rotate(-0.3 + align01 * 0.72);
    ctx.strokeStyle = "#5EEAD4";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 8, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 8, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + align01 * 68;
    const g = ctx.createRadialGradient(px, sy, 5, px, sy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.42 + align01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, sy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_medina_crescent_qandil_sanctuary") {
    const inst = instances[0];
    const hx = inst.x + 92 * inst.effScale;
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const archTopY = groundY - 244 * inst.effScale;
    const qx = hx - 16;
    const qy = lerp(groundY - 134 * inst.effScale, groundY - 198 * inst.effScale, hoist01);
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#C2A37A";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(hx - 14, groundY - 14, 28, 14);
    ctx.strokeRect(hx - 14, groundY - 14, 28, 14);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(hx, groundY - 14);
    ctx.lineTo(hx, archTopY + 14);
    ctx.quadraticCurveTo(hx, archTopY, qx, archTopY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, archTopY + 8);
    ctx.lineTo(qx, qy - 12);
    ctx.stroke();
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(qx - 11, qy - 8);
    ctx.lineTo(qx + 11, qy - 8);
    ctx.lineTo(qx + 7, qy + 12);
    ctx.lineTo(qx - 7, qy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 56 + hoist01 * 78;
    const g = ctx.createRadialGradient(qx, qy + 4, 6, qx, qy + 4, glowR);
    g.addColorStop(0, `rgba(255, 247, 204, ${((0.50 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(45, 212, 191, ${((0.24 + hoist01 * 0.20) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy + 4, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_nishapur_torquetum_observatory") {
    const inst = instances[0];
    const px = inst.x + 86 * inst.effScale;
    const sweep01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const topY = groundY - 166 * inst.effScale;
    const tx = px;
    const ty = topY - 34;
    const tilt = -0.34 + sweep01 * 0.48 + Math.sin(tSec * 1.4) * 0.04;
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.6);
    ctx.save();
    ctx.fillStyle = "#D9D2C5";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, groundY - 14, 44, 14);
    ctx.strokeRect(px - 22, groundY - 14, 44, 14);
    ctx.fillRect(px - 14, topY, 28, groundY - 14 - topY);
    ctx.strokeRect(px - 14, topY, 28, groundY - 14 - topY);
    ctx.fillStyle = "#0D9488";
    ctx.fillRect(px - 12, topY + 28, 24, 16);
    ctx.translate(tx, ty);
    ctx.rotate(tilt);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 26, 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#5EEAD4";
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + sweep01 * 62;
    const g = ctx.createRadialGradient(tx, ty, 5, tx, ty, glowR);
    g.addColorStop(0, `rgba(94, 234, 212, ${((0.46 + sweep01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(253, 224, 132, ${(0.20 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_istanbul_iznik_qandil_sanctuary") {
    const inst = instances[0];
    const hx = inst.x + 92 * inst.effScale;
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const archTopY = groundY - 244 * inst.effScale;
    const qx = hx - 16;
    const qy = lerp(groundY - 134 * inst.effScale, groundY - 198 * inst.effScale, hoist01);
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#E2DDD2";
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.0;
    ctx.fillRect(hx - 14, groundY - 14, 28, 14);
    ctx.strokeRect(hx - 14, groundY - 14, 28, 14);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(hx, groundY - 14);
    ctx.lineTo(hx, archTopY + 14);
    ctx.quadraticCurveTo(hx, archTopY, qx, archTopY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, archTopY + 8);
    ctx.lineTo(qx, qy - 12);
    ctx.stroke();
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 14, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2DD4BF";
    ctx.fillRect(qx - 11, qy - 3, 22, 5);
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 76;
    const g = ctx.createRadialGradient(qx, qy + 2, 6, qx, qy + 2, glowR);
    g.addColorStop(0, `rgba(254, 249, 195, ${((0.48 + hoist01 * 0.34) * shimmer).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(45, 212, 191, ${((0.26 + hoist01 * 0.22) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy + 2, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_herat_shamsa_scriptorium") {
    const inst = instances[0];
    const dx = inst.x + 84 * inst.effScale;
    const deskY = groundY - 134 * inst.effScale;
    const gild01 = smoothstep(clamp01((p - 0.24) / 0.58));
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 2.5);
    ctx.save();
    ctx.fillStyle = "#2D2430";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.0;
    ctx.fillRect(dx - 30, deskY, 60, 10);
    ctx.strokeRect(dx - 30, deskY, 60, 10);
    ctx.fillRect(dx - 22, deskY + 10, 7, groundY - deskY - 10);
    ctx.fillRect(dx + 15, deskY + 10, 7, groundY - deskY - 10);
    ctx.fillStyle = "#F8EED6";
    ctx.beginPath();
    ctx.moveTo(dx - 24, deskY);
    ctx.lineTo(dx + 22, deskY - 18);
    ctx.lineTo(dx + 26, deskY - 8);
    ctx.lineTo(dx - 20, deskY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.ellipse(dx + 1, deskY - 8, 10, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 44 + gild01 * 56;
    const g = ctx.createRadialGradient(dx + 1, deskY - 8, 4, dx + 1, deskY - 8, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.46 + gild01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(59, 130, 246, ${(0.22 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx + 1, deskY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (choreography === "align_damascus_equatorial_sundial") {
    const align01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const sx = cx + 74;
    const dy = groundY;
    const topY = dy - 146;
    const shimmer = 0.84 + 0.16 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#E7E2D2";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(sx - 24, dy - 14, 48, 14);
    ctx.strokeRect(sx - 24, dy - 14, 48, 14);
    ctx.fillRect(sx - 13, topY, 26, dy - 14 - topY);
    ctx.strokeRect(sx - 13, topY, 26, dy - 14 - topY);
    ctx.fillStyle = "#047857";
    ctx.fillRect(sx - 13, topY + 26, 26, 16);
    const rcy = topY - 24;
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(sx, rcy, 22, 0, Math.PI * 2);
    ctx.stroke();
    const ang = lerp(-0.55, 0.55, align01);
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(ang) * 22, rcy - Math.sin(ang) * 22);
    ctx.lineTo(sx + Math.cos(ang) * 22, rcy + Math.sin(ang) * 22);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + align01 * 56;
    const g = ctx.createRadialGradient(sx, rcy, 6, sx, rcy, glowR);
    g.addColorStop(0, `rgba(16, 185, 129, ${((0.36 + align01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, rcy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_cordoba_mezquita_bronze_winch") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 88;
    const dy = groundY;
    const topY = dy - 266;
    const qx = px - 26;
    const qy = lerp(dy - 126, dy - 222, hoist01);
    const shimmer = 0.86 + 0.14 * Math.sin(tSec * 3.1);
    ctx.save();
    ctx.fillStyle = "#E7DCC6";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 8, topY, 16, dy - topY);
    ctx.strokeRect(px - 8, topY, 16, dy - topY);
    ctx.fillStyle = "#991B1B";
    for (let bi = 0; bi < 4; bi++) {
      ctx.fillRect(px - 8, dy - (48 + bi * 54), 16, 14);
    }
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px, topY + 10);
    ctx.quadraticCurveTo(px - 18, topY - 8, qx, topY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 8);
    ctx.lineTo(qx, qy - 10);
    ctx.stroke();
    ctx.fillStyle = "#B45309";
    ctx.beginPath();
    ctx.ellipse(qx, qy + 4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const dx of [-13, 0, 13]) {
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(qx + dx, qy - 2, 4.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.40 + hoist01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_damascus_emerald_lectern") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#5A341C";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#FEF9E7";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 5.5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(52, 211, 153, ${((0.36 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "align_maragheh_quadrant_observatory") {
    const align01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const qx = cx + 74;
    const dy = groundY;
    const topY = dy - 146;
    const shimmer = 0.84 + 0.16 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#283244";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(qx - 24, dy - 14, 48, 14);
    ctx.strokeRect(qx - 24, dy - 14, 48, 14);
    ctx.fillRect(qx - 13, topY, 26, dy - 14 - topY);
    ctx.strokeRect(qx - 13, topY, 26, dy - 14 - topY);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(qx - 6, topY - 4, 34, -Math.PI * 0.52, 0.04);
    ctx.stroke();
    const ang = lerp(-Math.PI * 0.45, -0.08, align01);
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(qx - 6, topY - 4);
    ctx.lineTo(qx - 6 + Math.cos(ang) * 40, topY - 4 + Math.sin(ang) * 40);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + align01 * 56;
    const g = ctx.createRadialGradient(qx - 6, topY - 4, 6, qx - 6, topY - 4, glowR);
    g.addColorStop(0, `rgba(129, 140, 248, ${((0.36 + align01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx - 6, topY - 4, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_alquds_olive_qandil_sanctuary") {
    const hoist01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 88;
    const dy = groundY;
    const topY = dy - 266;
    const qx = px - 26;
    const qy = lerp(dy - 126, dy - 222, hoist01);
    const shimmer = 0.86 + 0.14 * Math.sin(tSec * 3.1);
    ctx.save();
    ctx.fillStyle = "#C7A670";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 8, topY, 16, dy - topY);
    ctx.strokeRect(px - 8, topY, 16, dy - topY);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px, topY + 10);
    ctx.quadraticCurveTo(px - 18, topY - 8, qx, topY + 8);
    ctx.stroke();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 8);
    ctx.lineTo(qx, qy - 12);
    ctx.stroke();
    ctx.fillStyle = "#65A30D";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.40 + hoist01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(132, 204, 22, ${(0.22 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_kufa_gold_scriptorium") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#5E3219";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#FEF6E4";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 5.5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(251, 191, 36, ${((0.38 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_toledo_astrolabe_observatory") {
    const sweep01 = smoothstep(clamp01((p - 0.24) / 0.54));
    const px = cx + 76;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.5);
    const alidadeAng = lerp(-0.55, 0.58, sweep01);
    ctx.save();
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 26, dy - 14, 52, 14);
    ctx.strokeRect(px - 26, dy - 14, 52, 14);
    ctx.fillRect(px - 15, topY, 30, dy - 14 - topY);
    ctx.strokeRect(px - 15, topY, 30, dy - 14 - topY);
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(px - 15, topY + 28, 30, 14);
    ctx.fillStyle = "#C9963B";
    ctx.beginPath();
    ctx.arc(px, topY - 34, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1E3A5F";
    ctx.beginPath();
    ctx.arc(px, topY - 34, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(alidadeAng) * 24, topY - 34 - Math.sin(alidadeAng) * 24);
    ctx.lineTo(px + Math.cos(alidadeAng) * 24, topY - 34 + Math.sin(alidadeAng) * 24);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + sweep01 * 72;
    const g = ctx.createRadialGradient(px, topY - 34, 6, px, topY - 34, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + sweep01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(56, 189, 248, ${((0.20 + sweep01 * 0.20) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, topY - 34, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_tlemcen_bronze_qandil_sanctuary") {
    const hoist01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const ax = cx + 92;
    const topY = groundY - 294;
    const qx = ax - 24 + Math.sin(tSec * 2.1) * 5;
    const qy = lerp(groundY - 144, topY + 76, hoist01);
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#D6BC92";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(ax - 10, topY, 20, groundY - topY);
    ctx.strokeRect(ax - 10, topY, 20, groundY - topY);
    ctx.fillStyle = "#0D9488";
    ctx.fillRect(ax - 10, topY + 60, 20, 16);
    ctx.fillStyle = "#DEC294";
    ctx.fillRect(ax - 48, topY, 58, 12);
    ctx.strokeRect(ax - 48, topY, 58, 12);
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ax - 24, topY + 12);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#0D9488";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 5.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 76;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.40 + hoist01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(20, 184, 166, ${((0.22 + hoist01 * 0.22) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_shiraz_rose_scriptorium") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#4E2A1E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillStyle = "#0D9488";
    ctx.fillRect(lx - 8, topY + 42, 16, 14);
    ctx.fillStyle = "#6B3826";
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#FEF6E4";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#E11D48";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 5.5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F5C76B";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + stroke01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(244, 63, 94, ${((0.18 + stroke01 * 0.20) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_palermo_astrolabe_observatory") {
    const dial01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 70;
    const py = groundY;
    const topY = py - 154;
    const hubY = topY - 34;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.6);
    ctx.save();
    ctx.fillStyle = "#1E3A8A";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 22, py - 14, 44, 14);
    ctx.strokeRect(px - 22, py - 14, 44, 14);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(px - 12, topY, 24, py - 14 - topY);
    ctx.strokeRect(px - 12, topY, 24, py - 14 - topY);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(px - 12, topY + 14, 24, 6);
    ctx.fillStyle = "#D9A441";
    ctx.beginPath();
    ctx.arc(px, hubY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0F2248";
    ctx.beginPath();
    ctx.arc(px, hubY, 17, 0, Math.PI * 2);
    ctx.fill();
    const ang = lerp(-Math.PI * 0.42, Math.PI * 0.18, dial01);
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(ang) * 23, hubY - Math.sin(ang) * 23);
    ctx.lineTo(px + Math.cos(ang) * 23, hubY + Math.sin(ang) * 23);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + dial01 * 62;
    const g = ctx.createRadialGradient(px, hubY, 6, px, hubY, glowR);
    g.addColorStop(0, `rgba(245, 199, 107, ${((0.36 + dial01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(56, 189, 248, ${(0.20 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, hubY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_edirne_tulip_qandil_sanctuary") {
    const hoist01 = smoothstep(clamp01((p - 0.22) / 0.56));
    const postX = cx + 82;
    const topY = groundY - 238;
    const qx = postX - 24;
    const qy = lerp(groundY - 134, topY + 42, hoist01);
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#E2E8F0";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 8, topY, 16, groundY - topY);
    ctx.strokeRect(postX - 8, topY, 16, groundY - topY);
    ctx.fillStyle = "#14B8A6";
    ctx.fillRect(postX - 8, topY + 26, 16, 10);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(postX - 34, topY, 44, 10);
    ctx.strokeRect(postX - 34, topY, 44, 10);
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 10);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#0D9488";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.40 + hoist01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(45, 212, 191, ${(0.24 * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_timbuktu_sankore_scriptorium") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#1E3A8A";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 5.5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(253, 224, 132, ${((0.38 + stroke01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_fustat_astrolabe_observatory") {
    const rot01 = smoothstep(clamp01((p - 0.22) / 0.58));
    const px = cx + 74;
    const dy = groundY;
    const plinthTop = dy - 134;
    const dialY = plinthTop - 36;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.7);
    ctx.save();
    ctx.fillStyle = "#C2AB84";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 20, dy - 14, 40, 14);
    ctx.strokeRect(px - 20, dy - 14, 40, 14);
    ctx.fillRect(px - 11, plinthTop, 22, dy - 14 - plinthTop);
    ctx.strokeRect(px - 11, plinthTop, 22, dy - 14 - plinthTop);
    ctx.fillStyle = "#15325B";
    ctx.strokeStyle = "#F7CE68";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(px, dialY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(px, dialY);
    ctx.rotate(rot01 * 1.15);
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + rot01 * 68;
    const g = ctx.createRadialGradient(px, dialY, 6, px, dialY, glowR);
    g.addColorStop(0, `rgba(56, 189, 248, ${((0.36 + rot01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, dialY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_tlemcen_amber_qandil_arch") {
    const hoist01 = smoothstep(clamp01((p - 0.18) / 0.62));
    const postX = cx + 88;
    const dy = groundY;
    const topY = dy - 278;
    const qx = postX - 30;
    const qy = lerp(dy - 144, topY + 52, hoist01);
    const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#7C4D25";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 9, topY, 18, dy - topY);
    ctx.strokeRect(postX - 9, topY, 18, dy - topY);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(postX, topY + 14);
    ctx.quadraticCurveTo(postX - 18, topY - 12, qx, topY + 10);
    ctx.stroke();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 10);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#D97706";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 56 + hoist01 * 78;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(251, 191, 36, ${((0.38 + hoist01 * 0.34) * pulse).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "inlay_kashan_lusterware_studio") {
    const glint01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const bx = cx + 70;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#5C3D22";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(bx - 22, dy - 12, 44, 12);
    ctx.strokeRect(bx - 22, dy - 12, 44, 12);
    ctx.fillRect(bx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(bx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(bx - 32, topY, 64, 12);
    ctx.strokeRect(bx - 32, topY, 64, 12);
    ctx.fillStyle = "#1E3A8A";
    ctx.strokeStyle = "#FCD34D";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const tx = bx + Math.cos(a) * 18;
      const ty = topY - 18 + Math.sin(a) * 18;
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.arc(bx, topY - 18, 5.5 + glint01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + glint01 * 64;
    const g = ctx.createRadialGradient(bx, topY - 18, 6, bx, topY - 18, glowR);
    g.addColorStop(0, `rgba(96, 165, 250, ${((0.36 + glint01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, topY - 18, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "calibrate_merv_armillary_observatory") {
    const rot01 = smoothstep(clamp01((p - 0.18) / 0.66));
    const px = cx + 76;
    const dy = groundY;
    const plinthTop = dy - 134;
    const sphereY = plinthTop - 36;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.7);
    ctx.save();
    ctx.fillStyle = "#C6A477";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 20, dy - 14, 40, 14);
    ctx.strokeRect(px - 20, dy - 14, 40, 14);
    ctx.fillStyle = "#0F766E";
    ctx.fillRect(px - 11, plinthTop, 22, dy - 14 - plinthTop);
    ctx.strokeRect(px - 11, plinthTop, 22, dy - 14 - plinthTop);
    ctx.fillStyle = "rgba(10, 42, 54, 0.72)";
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(px, sphereY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(px, sphereY);
    ctx.rotate(rot01 * 1.18);
    ctx.strokeStyle = "#2DD4BF";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 25, 10, 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.moveTo(-24, -6);
    ctx.lineTo(24, 6);
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "screen";
    const glowR = 52 + rot01 * 68;
    const g = ctx.createRadialGradient(px, sphereY, 6, px, sphereY, glowR);
    g.addColorStop(0, `rgba(45, 212, 191, ${((0.36 + rot01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, sphereY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_marrakech_koutoubia_qandil_arch") {
    const hoist01 = smoothstep(clamp01((p - 0.18) / 0.62));
    const postX = cx + 88;
    const dy = groundY;
    const topY = dy - 278;
    const qx = postX - 30;
    const qy = lerp(dy - 144, topY + 52, hoist01);
    const pulse = 0.84 + 0.16 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#9A4E27";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 9, topY, 18, dy - topY);
    ctx.strokeRect(postX - 9, topY, 18, dy - topY);
    ctx.strokeStyle = "#D9A441";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(postX, topY + 14);
    ctx.quadraticCurveTo(postX - 18, topY - 12, qx, topY + 10);
    ctx.stroke();
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, topY + 10);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#EA580C";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 56 + hoist01 * 78;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(234, 88, 12, ${((0.38 + hoist01 * 0.34) * pulse).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "carve_marrakech_zellij_studio") {
    const glint01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const bx = cx + 70;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#6E3B1E";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(bx - 22, dy - 12, 44, 12);
    ctx.strokeRect(bx - 22, dy - 12, 44, 12);
    ctx.fillRect(bx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(bx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillRect(bx - 32, topY, 64, 12);
    ctx.strokeRect(bx - 32, topY, 64, 12);
    ctx.fillStyle = "#047857";
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const tx = bx + Math.cos(a) * 18;
      const ty = topY - 18 + Math.sin(a) * 18;
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FBBF24";
    ctx.beginPath();
    ctx.arc(bx, topY - 18, 5.5 + glint01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 48 + glint01 * 64;
    const g = ctx.createRadialGradient(bx, topY - 18, 6, bx, topY - 18, glowR);
    g.addColorStop(0, `rgba(16, 185, 129, ${((0.36 + glint01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, topY - 18, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "align_merv_armillary_observatory") {
    const dial01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const px = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const hubY = topY - 34;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 2.6);
    ctx.save();
    ctx.fillStyle = "#D8CFC0";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 24, dy - 16, 48, 16);
    ctx.strokeRect(px - 24, dy - 16, 48, 16);
    ctx.fillStyle = "#1E3A8A";
    ctx.fillRect(px - 14, topY, 28, dy - 16 - topY);
    ctx.strokeRect(px - 14, topY, 28, dy - 16 - topY);
    ctx.fillStyle = "#2DD4BF";
    ctx.fillRect(px - 14, topY + 28, 28, 12);
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(px, hubY, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(px, hubY, 22, 10, 0.30 + dial01 * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(px, hubY, 22, 8.5, -(0.30 + dial01 * 0.55), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalCompositeOperation = "screen";
    const glowR = 50 + dial01 * 64;
    const g = ctx.createRadialGradient(px, hubY, 6, px, hubY, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + dial01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(56, 189, 248, ${((0.18 + dial01 * 0.22) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, hubY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "hoist_tabriz_cobalt_qandil_sanctuary") {
    const hoist01 = smoothstep(clamp01((p - 0.20) / 0.60));
    const postX = cx + 82;
    const dy = groundY;
    const archY = dy - 242;
    const qx = postX - 28;
    const qy = lerp(dy - 134, archY + 38, hoist01);
    const shimmer = 0.84 + 0.16 * Math.sin(tSec * 2.9);
    ctx.save();
    ctx.fillStyle = "#D2C3A6";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(postX - 18, dy - 16, 36, 16);
    ctx.strokeRect(postX - 18, dy - 16, 36, 16);
    ctx.fillRect(postX - 9, archY, 18, dy - 16 - archY);
    ctx.strokeRect(postX - 9, archY, 18, dy - 16 - archY);
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(postX - 9, archY + 46, 18, 22);
    ctx.fillStyle = "#2DD4BF";
    ctx.fillRect(postX - 9, archY + 53, 18, 8);
    ctx.strokeStyle = "#C9963B";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(postX, archY + 8);
    ctx.quadraticCurveTo(postX - 14, archY - 12, qx, archY + 6);
    ctx.lineTo(qx, qy - 16);
    ctx.stroke();
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.ellipse(qx, qy, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 54 + hoist01 * 72;
    const g = ctx.createRadialGradient(qx, qy, 6, qx, qy, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + hoist01 * 0.30) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(29, 78, 216, ${((0.20 + hoist01 * 0.24) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(qx, qy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (choreography === "illuminate_tabriz_cobalt_scriptorium") {
    const stroke01 = smoothstep(clamp01((p - 0.24) / 0.56));
    const lx = cx + 68;
    const dy = groundY;
    const topY = dy - 134;
    const shimmer = 0.80 + 0.20 * Math.sin(tSec * 2.8);
    ctx.save();
    ctx.fillStyle = "#4E2E19";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.0;
    ctx.fillRect(lx - 22, dy - 12, 44, 12);
    ctx.strokeRect(lx - 22, dy - 12, 44, 12);
    ctx.fillRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.strokeRect(lx - 8, topY + 12, 16, dy - 12 - (topY + 12));
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(lx - 8, topY + 40, 16, 16);
    ctx.fillStyle = "#683C1E";
    ctx.fillRect(lx - 32, topY, 64, 12);
    ctx.strokeRect(lx - 32, topY, 64, 12);
    ctx.fillStyle = "#FEF9E7";
    ctx.fillRect(lx - 24, topY - 15, 48, 15);
    ctx.strokeRect(lx - 24, topY - 15, 48, 15);
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 5.5 + stroke01 * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F5C76B";
    ctx.beginPath();
    ctx.arc(lx, topY - 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "screen";
    const glowR = 46 + stroke01 * 64;
    const g = ctx.createRadialGradient(lx, topY - 8, 6, lx, topY - 8, glowR);
    g.addColorStop(0, `rgba(254, 240, 138, ${((0.36 + stroke01 * 0.28) * shimmer).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(37, 99, 235, ${((0.18 + stroke01 * 0.22) * shimmer).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, topY - 8, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
